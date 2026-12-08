"""Per-frame (30 fps) talking envelope 0..1 from public/audio/voice.wav -> public/envelope.json (drives Buddy's mouth)."""
import json, sys, wave, numpy as np
P = sys.argv[1]; FPS = 30
try:
    w = wave.open(f"{P}/public/audio/voice.wav"); sr = w.getframerate()
    y = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = sr // FPS; n = len(y) // hop
    rms = np.sqrt((y[: n * hop].reshape(n, hop) ** 2).mean(1))
    ref = np.percentile(rms[rms > 0.01], 90) if (rms > 0.01).any() else 1
    env = np.clip((rms - 0.012) / (ref - 0.012), 0, 1) ** 0.7
    # quantise a little so the mouth flaps instead of shimmering
    env = np.round(env * 4) / 4
except FileNotFoundError:
    tl = json.load(open(f"{P}/public/timing.json")); n = int(tl["total"] * FPS) + 1; env = np.zeros(n)
    for l in tl["lines"]:
        for wd in l["words"]:
            a, b = int(wd[1] * FPS), int(wd[2] * FPS)
            for f in range(a, b + 1): env[min(f, n - 1)] = 0.5 + 0.5 * ((f - a) % 4 < 2)
json.dump([round(float(x), 2) for x in env], open(f"{P}/public/envelope.json", "w"))
print("envelope frames", len(env))
