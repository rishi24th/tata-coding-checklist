#!/usr/bin/env python3
"""Narrate voice/lines.json with Gemini TTS (Learn Fast voice = Fenrir), chunked by paragraph-sized groups,
Whisper-verified, then word-aligned via align_voice.py. PAID: bills Rishi's Gemini key — quote first.
--free uses the no-billing key in ~/.config/gemini-free/key instead (₹0, small daily cap, never falls back to the paid key).

usage: ~/Documents/Vibe\\ code/omnivoice-local/venv/bin/python gemini_tts.py <project> [--voice Fenrir]
         [--model gemini-3.8-flash-tts] [--cap-rs 25] [--max-chars 420] [--free] [--lang hi]
  -> voice/gemini/chunkNN.wav, voice/gemini/narration.wav, public/audio/voice.wav + public/timing.json, spend logged.
Rate limit is 10 requests/min per model: calls are sequential with a 6.5 s gap (~35 chunks ≈ 4 min for 10 min of video).
Free tier: when the daily request cap is hit it stops with exit code 3; finished chunks are kept, re-run after the reset.
"""
import argparse, base64, glob, http.client, json, os, re, ssl, subprocess, sys, time, urllib.request, wave

a = argparse.ArgumentParser(); a.add_argument("project"); a.add_argument("--voice", default="Fenrir")
a.add_argument("--model", default="gemini-3.8-flash-tts"); a.add_argument("--cap-rs", type=float, default=25.0)
a.add_argument("--max-chars", type=int, default=None); a.add_argument("--delay", type=float, default=None)
a.add_argument("--style", default="")   # keep EMPTY: Fenrir reads English instructions aloud (seen 2026-10-09)
a.add_argument("--only", default="")    # comma list of chunk indexes to (re)generate, e.g. 13,15
a.add_argument("--no-align", action="store_true")
a.add_argument("--free", action="store_true")   # no-billing key, ₹0
a.add_argument("--lang", default="hi")          # Whisper check language
a.add_argument("--cer-max", type=float, default=0.35)   # re-take above this Whisper CER (use ~0.75 for 1500-char chunks)
o = a.parse_args()
# free tier: bigger chunks = fewer requests against the daily cap; slower pacing for its lower per-minute limit
if o.max_chars is None: o.max_chars = 600 if o.free else 420
if o.delay is None: o.delay = 12.0 if o.free else 6.5
P = os.path.abspath(o.project); G = f"{P}/voice/gemini"; os.makedirs(G, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
PRICE = {"gemini-3.8-flash-tts": 9.0, "gemini-3.8-flash-lite-tts": 6.0, "gemini-2.5-flash-preview-tts": 10.0}
RS = 88.0
PAID_KEY_FILE = os.path.expanduser("~/Downloads/GEMNI .txt")
FREE_KEY_FILES = sorted(glob.glob(os.path.expanduser("~/.config/gemini-free/key*")))   # key, key2, ... used in order
read_key = lambda f: open(f).read().strip().splitlines()[-1].strip()
if o.free:
    if not FREE_KEY_FILES: sys.exit("--free needs a no-billing key saved in ~/.config/gemini-free/key")
    KEYS = [read_key(f) for f in FREE_KEY_FILES]
    if os.path.exists(PAID_KEY_FILE) and read_key(PAID_KEY_FILE) in KEYS: sys.exit("a free key file holds the PAID key — refusing")
    PRICE = {k: 0.0 for k in PRICE}
else:
    KEYS = [read_key(PAID_KEY_FILE)]
ki = 0   # index of the key in use; moves to the next free key when one hits its daily cap
CTX = ssl.create_default_context(cafile="/etc/ssl/cert.pem")

class DailyQuota(Exception): pass
STYLE = ""

lines = json.load(open(f"{P}/voice/lines.json"))
# chunk consecutive lines; a title line always starts a new chunk
chunks, cur = [], []
for l in lines:
    if cur and (l.get("tag") == "title" or sum(len(x["text"]) + 1 for x in cur) + len(l["text"]) > o.max_chars):
        chunks.append(cur); cur = []
    cur.append(l)
if cur: chunks.append(cur)
secs_est = sum(len(l["text"].split()) for l in lines) / 2.3
est_rs = secs_est * 25 / 1e6 * PRICE[o.model] * RS * 1.3
print(f"{len(lines)} lines -> {len(chunks)} chunks, ~{secs_est / 60:.1f} min audio, estimate Rs {est_rs:.1f} (cap Rs {o.cap_rs})")
if est_rs > o.cap_rs: sys.exit("estimate exceeds cap — refusing")

def tts(text):
    global ki
    body = {"contents": [{"parts": [{"text": (o.style + "\n\n" if o.style else "") + text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": o.voice}}}}}
    attempt = 0
    while True:
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{o.model}:generateContent",
                                     data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": KEYS[ki]})
        try:
            r = json.loads(urllib.request.urlopen(req, timeout=180, context=CTX).read())
            part = r["candidates"][0]["content"]["parts"][0]["inlineData"]
            mime = part.get("mimeType", ""); data = base64.b64decode(part["data"])
            rate = int(mime.split("rate=")[1].split(";")[0]) if "rate=" in mime else 24000
            if data[:4] == b"RIFF":                      # wav container instead of raw L16 PCM
                import io
                with wave.open(io.BytesIO(data)) as wv: rate = wv.getframerate(); data = wv.readframes(wv.getnframes())
            return data, rate, r.get("usageMetadata", {})
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")
            if e.code == 429 and "PerDay" in msg:            # per-day cap: retrying the same key won't help
                if ki + 1 < len(KEYS):
                    ki += 1; print(f"free key {ki} hit its daily cap on {o.model} -> switching to free key {ki + 1}", flush=True); continue
                raise DailyQuota(msg[:300])
            if e.code in (429, 500, 503) and attempt < 3: attempt += 1; time.sleep(20 * attempt); continue
            raise RuntimeError(f"HTTP {e.code} {msg[:200]}")
        except (OSError, http.client.HTTPException) as e:   # connection reset / timeout / dropped read: retry
            if attempt < 4: attempt += 1; print(f"network error ({e!r}), retrying in {15 * attempt}s", flush=True); time.sleep(15 * attempt); continue
            raise
        except (KeyError, IndexError) as e:
            print('unexpected response shape:', json.dumps(r)[:300] if 'r' in dir() else e, flush=True)
            if attempt < 1: attempt += 1; time.sleep(3); continue
            raise

spend = {"usd": 0.0}
def gen(i, text):
    time.sleep(o.delay)
    pcm, rate, usage = tts(text)
    with wave.open(f"{G}/chunk{i:02d}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
    tok = usage.get("candidatesTokenCount") or int(len(pcm) / 2 / rate * 25)
    spend["usd"] += tok / 1e6 * PRICE[o.model] + usage.get("promptTokenCount", 200) / 1e6 * (0.0 if o.free else 0.5)
    return len(pcm) / 2 / rate

texts = [" ".join(l["text"] for l in c) for c in chunks]
only = {int(x) for x in o.only.split(",") if x}
for i in only:
    if os.path.exists(f"{G}/chunk{i:02d}.wav"): os.remove(f"{G}/chunk{i:02d}.wav")
for i, t in enumerate(texts):
    if only and i not in only: continue
    if os.path.exists(f"{G}/chunk{i:02d}.wav"): continue
    try:
        d = gen(i, t)
    except DailyQuota as e:
        done = sum(os.path.exists(f"{G}/chunk{j:02d}.wav") for j in range(len(texts)))
        print(f"DAILY_QUOTA {o.model}: {done}/{len(texts)} chunks done, finished chunks kept — re-run the same command after the reset\n{e}", flush=True)
        sys.exit(3)
    print(f"chunk{i:02d}: {d:5.1f}s  (Rs {spend['usd'] * RS:.1f} so far)", flush=True)
    if spend["usd"] * RS > o.cap_rs: sys.exit("cap reached — stopping")

# verify each chunk with Whisper; regenerate once if it drifted (read the instruction aloud, skipped text, etc.)
import numpy as np, soundfile as sf, torch
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="mps" if torch.backends.mps.is_available() else "cpu", torch_dtype=torch.float32)
norm = lambda s: re.sub(r"\s+", "", re.sub(r"[।,.!?\"'\-()]", "", s).replace("़", "").replace("ँ", "ं"))
def lev(x, y):
    prev = list(range(len(y) + 1))
    for i, cx in enumerate(x, 1):
        cur = [i]
        for j, cy in enumerate(y, 1): cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (cx != cy)))
        prev = cur
    return prev[-1]
def cer(i):
    y, sr = sf.read(f"{G}/chunk{i:02d}.wav", dtype="float32"); n = int(len(y) * 16000 / sr)
    y16 = np.interp(np.linspace(0, len(y), n, endpoint=False), np.arange(len(y)), y).astype("float32")
    t = asr({"raw": y16, "sampling_rate": 16000}, chunk_length_s=30, generate_kwargs={"language": o.lang, "task": "transcribe"})["text"]
    ref = norm(texts[i]); return lev(norm(t), ref) / max(1, len(ref))
# speaking rate catches skipped text or loops; Whisper-small CER is noisy on ~100 s chunks, so long chunks pass a higher --cer-max
wps = lambda i: len(texts[i].split()) / sf.info(f"{G}/chunk{i:02d}.wav").duration
med = float(np.median([wps(i) for i in range(len(texts))]))
odd = lambda i: not (0.75 * med <= wps(i) <= 1.33 * med)
report, flagged, quota_hit = [], [], False
for i in (sorted(only) if only else range(len(texts))):
    c = cer(i); bad = c > o.cer_max or odd(i)
    if bad and quota_hit:
        flagged.append(i)
    elif bad:
        print(f"chunk{i:02d}: CER {c:.2f}, {wps(i):.2f} words/s (median {med:.2f}) -> regenerating", flush=True)
        first = (odd(i), c)
        os.replace(f"{G}/chunk{i:02d}.wav", f"{G}/chunk{i:02d}.first.wav")
        try:
            gen(i, texts[i]); c2 = cer(i)
            if (odd(i), c2) > first:   # the re-take scored worse: keep the first take
                os.replace(f"{G}/chunk{i:02d}.first.wav", f"{G}/chunk{i:02d}.wav"); report.append((i, c, c2, "kept first"))
            else:
                os.remove(f"{G}/chunk{i:02d}.first.wav"); report.append((i, c, c2)); c = c2
        except DailyQuota:   # keep the first take; re-take later with --only
            os.replace(f"{G}/chunk{i:02d}.first.wav", f"{G}/chunk{i:02d}.wav"); quota_hit = True; flagged.append(i)
    print(f"chunk{i:02d}: CER {c:.2f}", flush=True)
if flagged: print(f"FLAGGED (daily quota hit, first take kept): re-take later with --only {','.join(map(str, flagged))}", flush=True)
tier = "free tier" if o.free else "paid"
json.dump({"voice": o.voice, "model": o.model, "tier": tier, "chunks": len(texts), "usd": round(spend["usd"], 4), "rs": round(spend["usd"] * RS, 2),
           "regenerated": report, "flagged": flagged}, open(f"{G}/spend.json", "w"), indent=1)
subprocess.run(["python3", f"{HERE}/cost.py", P, "add", f"{o.model} {o.voice} ({tier}): {len(texts)} chunks", f"{spend['usd']:.4f}"], check=False)

# stitch with 0.35 s gaps and align words to the narration
FD = os.path.expanduser("~/.claude/skills/shorts-maker/engine/node_modules/@remotion/compositor-darwin-arm64")
with wave.open(f"{G}/_gap.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b"\0" * int(0.35 * 24000) * 2)
open(f"{G}/_concat.txt", "w").write("\n".join(f"file '{G}/chunk{i:02d}.wav'\nfile '{G}/_gap.wav'" for i in range(len(texts))))
subprocess.run([f"{FD}/ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{G}/_concat.txt", "-ar", "24000", "-ac", "1", f"{G}/narration.wav"],
               env=dict(os.environ, DYLD_LIBRARY_PATH=FD), check=True)
if not o.no_align:
    subprocess.run([sys.executable, f"{HERE}/timing_from_chunks.py", P, "--max-chars", str(o.max_chars)], check=True)
print(f"GEMINI_TTS_DONE voice={o.voice} chunks={len(texts)} {tier} Rs {spend['usd'] * RS:.1f} (${spend['usd']:.3f})")
