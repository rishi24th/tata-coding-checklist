#!/usr/bin/env python3
"""Build public/audio/voice.wav + public/timing.json from Gemini TTS chunks (voice/gemini/chunkNN.wav).

Per chunk (≤ ~40 s, so Whisper word timestamps are reliable): transcribe, align the chunk's own script words,
offset by the chunk's start in the stitched narration. Gaps between chunks: 0.35 s (0.6 s before a title line).
usage: ~/Documents/Vibe\\ code/omnivoice-local/venv/bin/python timing_from_chunks.py <project> [--max-chars 420]
"""
import argparse, array, difflib, json, os, re, wave
import numpy as np, soundfile as sf, torch

a = argparse.ArgumentParser(); a.add_argument("project"); a.add_argument("--max-chars", type=int, default=420)
o = a.parse_args(); P = os.path.abspath(o.project); G = f"{P}/voice/gemini"; SR = 24000
lines = json.load(open(f"{P}/voice/lines.json"))
chunks, cur = [], []
for l in lines:
    if cur and (l.get("tag") == "title" or sum(len(x["text"]) + 1 for x in cur) + len(l["text"]) > o.max_chars):
        chunks.append(cur); cur = []
    cur.append(l)
if cur: chunks.append(cur)

from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="mps" if torch.backends.mps.is_available() else "cpu", torch_dtype=torch.float32)
norm = lambda s: re.sub(r"[।,.!?\"'\-()]", "", s).replace("़", "").replace("ँ", "ं").strip()

def align(words, heard):
    A = [norm(w) for w in words]; B = [norm(h[0]) for h in heard]; n, m = len(A), len(B)
    if not m: return {}
    sim = [[difflib.SequenceMatcher(None, A[i], B[j]).ratio() for j in range(m)] for i in range(n)]
    S = [[0.0] * (m + 1) for _ in range(n + 1)]; T = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1): S[i][0], T[i][0] = -0.25 * i, 1
    for j in range(1, m + 1): S[0][j], T[0][j] = -0.25 * j, 2
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            S[i][j], T[i][j] = max((S[i-1][j-1] + sim[i-1][j-1] - 0.35, 0), (S[i-1][j] - 0.25, 1), (S[i][j-1] - 0.25, 2))
    out, i, j = {}, n, m
    while i > 0 and j > 0:
        t = T[i][j]
        if t == 0:
            if sim[i-1][j-1] >= 0.34 and heard[j-1][1] is not None:
                out[i-1] = (heard[j-1][1], heard[j-1][2] if heard[j-1][2] is not None else heard[j-1][1] + 0.3)
            i, j = i-1, j-1
        elif t == 1: i -= 1
        else: j -= 1
    return out

voice = array.array("h"); t = 0.5; voice += array.array("h", [0]) * int(0.5 * SR)
out_lines, total_hit, total_w = [], 0, 0
for ci, ch in enumerate(chunks):
    y, sr = sf.read(f"{G}/chunk{ci:02d}.wav", dtype="float32")
    if y.ndim > 1: y = y.mean(1)
    if sr != SR: y = np.interp(np.linspace(0, len(y), int(len(y) * SR / sr), endpoint=False), np.arange(len(y)), y).astype("float32"); sr = SR
    dur = len(y) / SR
    n16 = int(len(y) * 16000 / SR); y16 = np.interp(np.linspace(0, len(y), n16, endpoint=False), np.arange(len(y)), y).astype("float32")
    try:
        r = asr({"raw": y16, "sampling_rate": 16000}, return_timestamps="word", generate_kwargs={"language": "en", "task": "transcribe"})
        heard = [(c["text"].strip(), c["timestamp"][0], c["timestamp"][1]) for c in r.get("chunks", []) if c["text"].strip()]
    except Exception as e:
        print(f"chunk{ci:02d}: whisper failed ({str(e)[:60]}), proportional timing"); heard = []
    words = [w for l in ch for w in l["text"].split()]
    got = align(words, heard)
    # proportional fallback by character position
    clen = [len(norm(w)) + 1 for w in words]; tot = sum(clen); acc, prop = 0, []
    for c in clen: prop.append((acc / tot * dur, (acc + c) / tot * dur)); acc += c
    # keep only trustworthy anchors: near their proportional position and strictly increasing (longest chain);
    # one bad Whisper stamp (e.g. a word pinned to the chunk end) used to drag every later word with it.
    cand = sorted(k for k in got if abs(got[k][0] - prop[k][0]) < max(2.5, 0.25 * dur))
    best, prev = [], {}
    for k in cand:                                    # O(n^2) longest increasing chain on start times
        prev[k] = None; length = 1
        for j in cand:
            if j >= k: break
            if got[j][0] < got[k][0] and prev.get(("len", j), 1) + 1 > length:
                length = prev[("len", j)] + 1; prev[k] = j
        prev[("len", k)] = length
    if cand:
        k = max(cand, key=lambda c: prev[("len", c)]); chain = []
        while k is not None: chain.append(k); k = prev[k]
        anchors = sorted(chain)
    else:
        anchors = []
    # speech-rate sanity: between consecutive anchors the real/proportional time ratio must stay in [0.4, 2.5]
    # (a word Whisper pinned to the chunk end squeezes everything before it into ~0 s otherwise)
    changed = True
    while changed and anchors:
        changed = False
        pts = [(-1, 0.0, 0.0)] + [(k, got[k][0], prop[k][0]) for k in anchors] + [(len(words), dur, dur)]
        for (k0, a0, p0), (k1, a1, p1) in zip(pts, pts[1:]):
            if p1 - p0 < 0.6: continue
            r = (a1 - a0) / (p1 - p0)
            if not 0.4 <= r <= 2.5:
                drop = k1 if k1 < len(words) else k0
                if drop >= 0 and drop in anchors: anchors.remove(drop); changed = True; break
    A = [(-1, 0.0, 0.0)] + [(k, got[k][0], prop[k][0]) for k in anchors] + [(len(words), dur, dur)]
    def interp(k):                                    # map proportional time between the surrounding anchors
        for (k0, a0, p0), (k1, a1, p1) in zip(A, A[1:]):
            if k0 < k < k1:
                f = (prop[k][0] - p0) / max(1e-6, p1 - p0); s = a0 + f * (a1 - a0)
                e = a0 + ((prop[k][1] - p0) / max(1e-6, p1 - p0)) * (a1 - a0)
                return s, e
        return prop[k]
    keep = set(anchors)
    stamps = []
    for k, w in enumerate(words):
        s0, e0 = got[k] if k in keep else interp(k); s0 = max(0, min(dur, s0)); e0 = max(s0 + 0.08, min(dur, e0))
        stamps.append([w, round(t + s0, 3), round(t + e0, 3), k in keep])
    for k in range(1, len(stamps)):
        if stamps[k][1] < stamps[k-1][1]: stamps[k][1] = stamps[k-1][1] + 0.05
    for st in stamps: st[2] = max(st[2], st[1] + 0.08)
    p = 0
    for l in ch:
        nw = len(l["text"].split()); ws = stamps[p:p + nw]; p += nw
        out_lines.append({"id": l["id"], "text": l["text"], "start": ws[0][1], "end": ws[-1][2], "words": ws, "chunk": ci})
    total_hit += len(got); total_w += len(words)
    print(f"chunk{ci:02d}: {dur:5.1f}s  aligned {len(got)}/{len(words)}", flush=True)
    pcm = np.clip(y * 32767, -32767, 32767).astype(np.int16); voice += array.array("h", pcm.tobytes()[: len(pcm) * 2] and array.array("h", pcm.tobytes()))
    gap = 0.6 if ci + 1 < len(chunks) and chunks[ci + 1][0].get("tag") == "title" else 0.35
    voice += array.array("h", [0]) * int(gap * SR); t += dur + gap
voice += array.array("h", [0]) * int(1.5 * SR)
peak = max(1, max(abs(x) for x in voice)); g = 0.89 * 32767 / peak
if g < 1: voice = array.array("h", (int(x * g) for x in voice))
os.makedirs(f"{P}/public/audio", exist_ok=True)
with wave.open(f"{P}/public/audio/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(voice.tobytes())
json.dump({"total": round(len(voice) / SR, 3), "lines": out_lines, "source": "gemini chunks"}, open(f"{P}/public/timing.json", "w"), ensure_ascii=False, indent=1)
print(f"TIMING_DONE {len(voice) / SR / 60:.1f} min, words aligned {total_hit}/{total_w}")
