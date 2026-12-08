#!/usr/bin/env python3
"""Self-made music bed for the VetSmart VSL — numpy only, no samples, no library audio.

Warm, calm, unhurried: a slow C-major pad with a soft sub and an occasional bell.
Written from scratch so it can never carry a Content ID claim (see MUSIC-RULES.md).
usage: music.py [seconds]  ->  assets/audio/music.wav
"""
import os, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 900.0
N = int(DUR * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(11)

def note(f, a, phase=0.0):
    """Soft sine + a touch of 2nd/3rd harmonic, gently detuned for width."""
    v = (np.sin(2 * np.pi * f * t + phase) * 1.0
         + np.sin(2 * np.pi * f * 2 * t + phase * 1.3) * 0.17
         + np.sin(2 * np.pi * f * 3 * t + phase * 0.7) * 0.07
         + np.sin(2 * np.pi * f * 1.004 * t + phase * 2.1) * 0.5)
    return v * a

# I - vi - IV - V in C, 16 s a chord: calm, resolves, never urgent
CH = [[130.81, 164.81, 196.00, 261.63],      # C
      [110.00, 164.81, 220.00, 261.63],      # Am
      [174.61, 220.00, 261.63, 349.23],      # F
      [196.00, 246.94, 293.66, 392.00]]      # G
BAR = 16.0
left = np.zeros(N, np.float32); right = np.zeros(N, np.float32)
for i in range(int(np.ceil(DUR / BAR))):
    a0, a1 = i * BAR, min(DUR, (i + 1) * BAR)
    i0, i1 = int(a0 * SR), int(a1 * SR)
    if i1 - i0 < SR: continue
    seg = np.zeros(i1 - i0, np.float32); seg2 = np.zeros(i1 - i0, np.float32)
    for k, f in enumerate(CH[i % 4]):
        v = note(f, 0.22 / (1 + k * 0.33), phase=k * 1.7 + i)[: i1 - i0]
        pan = 0.5 + (k - 1.5) * 0.14
        seg += v * (1 - pan); seg2 += v * pan
    # 3 s crossfade either side so chords breathe into each other
    f = min(int(3.0 * SR), (i1 - i0) // 2)
    env = np.ones(i1 - i0, np.float32)
    env[:f] = np.linspace(0, 1, f) ** 1.5; env[-f:] = np.linspace(1, 0, f) ** 1.5
    left[i0:i1] += seg * env; right[i0:i1] += seg2 * env

# slow breathing swell, about one cycle every 11 s
swell = 0.80 + 0.20 * np.sin(2 * np.pi * t / 11.0)
left *= swell; right *= swell

# soft sub pulse on the bar, felt not heard
pulse = np.zeros(N, np.float32)
for i in range(int(DUR / (BAR / 2))):
    a = int(i * (BAR / 2) * SR)
    L = int(1.6 * SR)
    if a + L > N: break
    env = np.exp(-np.linspace(0, 7, L))
    pulse[a:a + L] += (np.sin(2 * np.pi * 55 * np.arange(L) / SR) * env * 0.16).astype(np.float32)

# occasional bell, high and sparse, on the 4th bar only
bell = np.zeros(N, np.float32)
for i in range(3, int(DUR / BAR), 4):
    a = int(i * BAR * SR); L = int(4.5 * SR)
    if a + L > N: break
    env = np.exp(-np.linspace(0, 5.5, L))
    x = np.arange(L) / SR
    bell[a:a + L] += ((np.sin(2 * np.pi * 1046.5 * x) * 0.5 + np.sin(2 * np.pi * 1568 * x) * 0.3)
                      * env * 0.06).astype(np.float32)

# synthetic air: filtered noise, very low, gives the pad a room
noise = rng.normal(0, 1, N).astype(np.float32)
k = np.hanning(2400).astype(np.float32); k /= k.sum()
air = np.convolve(noise, k, mode="same") * 0.012

L = left + pulse + bell + air
R = right + pulse + bell + np.roll(air, 977)
st = np.stack([L, R], axis=1)
st /= max(1e-6, np.abs(st).max() / 0.82)
# 4 s fade in / 6 s out
fi, fo = int(4 * SR), int(6 * SR)
st[:fi] *= np.linspace(0, 1, fi)[:, None]; st[-fo:] *= np.linspace(1, 0, fo)[:, None]

out = f"{ROOT}/public/audio/music.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2",
                "-i", "-", "-c:a", "pcm_s16le", out], input=st.astype(np.float32).tobytes(), check=True)
print(f"music.wav {DUR:.0f}s  peak {np.abs(st).max():.2f}  -> {out}")
