# -*- coding: utf-8 -*-
"""Mix for the episode: narration, plus sound design synthesised here (nothing sampled, nothing licensed):
birds and a breeze on the spring bank, water against the boat, the murmur and cups of the prince's banquets, the war
(a gong, far drums, fire), rain and footsteps on the road south, the quiet room, the southern feast, the winter wind;
plus the score from make_music.py.  Run with the tts venv (needs soundfile):  ../tts/.venv/bin/python scripts/make_sound.py"""
import json, os, sys, wave
import numpy as np, soundfile as sf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P = json.load(open('voice/placed.json', encoding='utf-8')); cue = P['cue']; END = P['end']; SR = 44100; N = int(END * SR)
rng = np.random.default_rng(20)
t = np.arange(N) / SR

def fft_band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))

voice = np.zeros(N)
for ln in json.load(open('voice/timings.json', encoding='utf-8')):
    a, vsr = sf.read('voice/%s.wav' % ln['id'])
    x = np.interp(np.arange(int(len(a) * SR / vsr)) * vsr / SR, np.arange(len(a)), a)
    i = int(cue[ln['id']][0] * SR); x = x[:max(0, N - i)]; voice[i:i + len(x)] += x
voice = voice / (np.abs(voice).max() + 1e-9) * 0.86

fx = np.zeros((N, 2))
def put(x, at, pan=0.5):
    i = int(at * SR)
    if i < 0 or i >= N: return
    x = x[:N - i]; fx[i:i + len(x), 0] += x * (1 - pan) * 2; fx[i:i + len(x), 1] += x * pan * 2
def span(a, b, fade=0.4): return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)
c = lambda k: cue[k][0]
dur = lambda k: cue[k][1]
F = lambda k, f: c(k) + dur(k) * f
def norm(x): return x / (np.abs(x).max() + 1e-9)
def noise(lo, hi): return norm(fft_band(rng.standard_normal(N), lo, hi))

# spring birds on the bank (the hook, and the meeting in 长沙)
birds = np.zeros(N)
def chirps(a, b, rate=(0.5, 1.3)):
    at = a + 0.2
    while at < b - 0.3:
        f0 = rng.uniform(2800, 4600)
        for k in range(int(rng.integers(2, 5))):
            n = int(0.07 * SR); tt = np.arange(n) / SR; j = int((at + k * 0.09) * SR)
            if j + n < N: birds[j:j + n] += np.sin(2 * np.pi * (f0 * tt + 6000 * tt * tt)) * np.sin(np.pi * tt / 0.07) ** 2 * rng.uniform(0.4, 0.9)
        at += rng.uniform(*rate)
chirps(0, c('h3')); chirps(c('d2'), c('f2'), (0.7, 1.6))
breeze = noise(300, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t) * np.sin(2 * np.pi * 0.31 * t + 1))
breeze_k = span(0, c('h2') + 0.6, 0.6) + span(c('d2'), c('f2'), 0.8) + 0.6 * span(c('g1') - 0.3, END, 1.0)
# water against the boat: slow low laps
lap = noise(150, 1100) * np.clip(np.sin(2 * np.pi * 0.42 * t) * np.sin(2 * np.pi * 0.17 * t + 0.7), 0, 1)
lap_k = span(c('h3'), c('h4'), 0.4) + span(c('d1'), c('d2'), 0.4) + 0.7 * span(c('g1') - 0.3, END, 1.0)
# the banquets: a warm murmur of voices and laughter, cups touching
murmur = noise(180, 900) * (0.55 + 0.45 * np.clip(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.1 * t + 1) * 2, 0, 1))
murmur_k = span(c('a2'), c('c1'), 0.5) * (1 - 0.6 * span(c('a3'), c('a4'), 0.2)) + 0.5 * span(c('c4'), F('c5', 0.4), 0.5)
def clink(at, g=0.25):
    n = int(0.5 * SR); tt = np.arange(n) / SR; f0 = rng.uniform(2200, 3400)
    put((np.sin(2 * np.pi * f0 * tt) + 0.5 * np.sin(2 * np.pi * f0 * 2.76 * tt)) * np.exp(-tt / 0.09) * g, at, rng.uniform(0.25, 0.75))
for a, b, rate in [(c('a2'), c('a3'), 1.1), (c('a4'), c('c1'), 0.9), (c('c4'), c('c5'), 1.6)]:
    at = a + 0.3
    while at < b - 0.4: clink(at, rng.uniform(0.12, 0.28)); at += rng.uniform(rate * 0.5, rate * 1.4)
# the war: one big gong as it breaks out, far drums, the city burning
def gong(at, g=0.6):
    n = int(6 * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for f0, a_, d in [(96, 1.0, 2.6), (151, 0.7, 2.0), (233, 0.5, 1.4), (347, 0.35, 1.0), (512, 0.2, 0.7)]: x += a_ * np.sin(2 * np.pi * f0 * tt * (1 + 0.002 * np.exp(-tt / 0.3))) * np.exp(-tt / d)
    put(x * np.minimum(1, tt / 0.004) * g * 0.35, at, 0.5)
gong(c('c1'))
def thud(at, g):
    n = int(0.9 * SR); tt = np.arange(n) / SR
    put((np.sin(2 * np.pi * (52 * tt + 10 * (1 - np.exp(-tt / 0.04)) * 0.04)) * np.exp(-tt / 0.22) + rng.standard_normal(n) * np.exp(-tt / 0.015) * 0.2) * g, at, rng.uniform(0.4, 0.6))
at = c('c1') + 0.4
while at < c('c3') - 0.2: thud(at, 0.35 + 0.25 * (at - c('c1')) / (c('c3') - c('c1'))); at += 0.62
crack = np.zeros(N)
for j in rng.integers(int(c('c1') * SR), int(c('c3') * SR), 2600):
    n = int(rng.uniform(0.001, 0.004) * SR)
    if j + n < N: crack[j:j + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / (0.0015 * SR)) * rng.uniform(0.2, 1.0)
crack = norm(fft_band(crack, 900, 6000)) * span(c('c1') + 0.6, c('c3'), 0.6)
roar = noise(60, 400) * span(c('c1') + 1.0, c('c3'), 0.8)
# the road south: rain, footsteps in mud; then the still room
rain = noise(1200, 7500) * span(c('c3'), F('c3', 0.62) + 0.2, 0.3)
for k in range(int(dur('c3') * 0.62 / 0.55)):
    at = c('c3') + 0.2 + k * 0.55; n = int(0.14 * SR); tt = np.arange(n) / SR
    put((fft_band(rng.standard_normal(n), 120, 900) / 3 * np.exp(-tt / 0.04) + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / 0.05) * 0.4) * 0.4, at, 0.45 + 0.1 * (k % 2))
room = noise(120, 500) * span(F('c3', 0.62), c('c4'), 0.5)
# the winter river
wind = noise(90, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.09 * t) * np.sin(2 * np.pi * 0.23 * t + 1)) * span(c('f2') - 0.2, c('g1') + 0.5, 0.8)
def chan(roll):
    r = lambda x, k: np.roll(x, k * roll)
    return (birds * 0.03 + r(breeze, 5000) * breeze_k * 0.035 + r(lap, 3000) * lap_k * 0.07 + r(murmur, 4000) * murmur_k * 0.05
            + r(crack, 500) * 0.045 + r(roar, 2000) * 0.06 + r(rain, 2500) * 0.05 + room * 0.03 + r(wind, 7000) * 0.08)
bed = np.stack([chan(0), chan(1)], 1)
# the voice always wins: everything else dips under it
env = np.abs(voice); k = int(0.25 * SR); env = np.convolve(np.minimum(np.convolve(env, np.ones(k) / k, mode='same') / 0.04, 1.0), np.ones(k) / k, mode='same')
duck = (1 - 0.5 * env)[:, None]
# music: level is set against the measured loudness of the speech (raised 2026-11-30: was 14 / 21 dB under)
music = 0.0
if os.path.exists('assets/bgm.wav') and '--nomusic' not in sys.argv:
    w = wave.open('assets/bgm.wav'); m = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float64) / 32768
    m = np.pad(m, ((0, max(0, N - len(m))), (0, 0)))[:N]
    rms = lambda x: float(np.sqrt(np.mean(x ** 2)))
    v_rms = rms(voice[env > 0.6]); m_rms = rms(m[np.abs(m).max(axis=1) > 0.01])
    GAP_DB, DUCK_DB, CARVE_DB = 8, 5, 4      # music 8 dB under speech between lines, 13 dB under it while he speaks, plus a 4 dB dip in the voice band
    g = v_rms * 10 ** (-GAP_DB / 20) / m_rms
    # slow release: the music holds its dip across short pauses between phrases instead of pumping up and down
    rel = int(0.7 * SR); menv = np.maximum.accumulate(np.where(env > 0.5, np.arange(N), 0))
    hold = np.clip(1 - (np.arange(N) - menv) / rel, 0, 1) * (menv > 0); mduck = np.maximum(env, hold * (hold > 0) * 0.85)
    mduck = np.convolve(mduck, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode='same')
    # voice-band carve: lower 300-3400 Hz of the score while he speaks, so it can sit louder without masking him
    mid = np.stack([fft_band(m[:, 0], 300, 3400), fft_band(m[:, 1], 300, 3400)], 1)
    m = m - mid * (1 - 10 ** (-CARVE_DB / 20)) * mduck[:, None]
    music = m * g * (1 - (1 - 10 ** (-DUCK_DB / 20)) * mduck)[:, None]
    print('music gain %.3f: %d dB under speech in gaps, %d dB under it during lines (+%d dB carve in the voice band)' % (g, GAP_DB, GAP_DB + DUCK_DB, CARVE_DB))
out = (fx + bed * 0.7) * duck + music + np.repeat(voice[:, None], 2, 1)
out = np.tanh(out * 1.05); out = out / np.abs(out).max() * 0.92
os.makedirs('assets', exist_ok=True)
with wave.open('assets/mix.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out * 32767).astype(np.int16).tobytes())
print('wrote assets/mix.wav %.1fs' % END)
