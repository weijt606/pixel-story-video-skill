# -*- coding: utf-8 -*-
"""Mix for 望岳: narration, plus sound design synthesised here (nothing sampled, nothing licensed):
the night climb (cold mountain wind, footsteps on stone steps, a murmur of climbers), the summit before dawn (breath, a low crowd),
the cheer as the sun comes up, a phone's shutter; the match cut's rush of air; the crowd at 洛阳's list; footsteps on the road and
larks over 齐鲁; birds going home, clouds; the hard years (a candle room, flight by night with distant fire, the autumn wind
tearing the thatch, water against a boat); the night climbers again; plus the score from make_music.py.
Run with the tts venv (needs soundfile):  ../tts/.venv/bin/python scripts/make_sound.py"""
import json, os, sys, wave
import numpy as np, soundfile as sf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P = json.load(open('voice/placed.json', encoding='utf-8')); cue = P['cue']; END = P['end']; SR = 44100; N = int(END * SR)
rng = np.random.default_rng(38)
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

# ---------- 望岳 ----------
night_k = span(0, c('h3') + 0.3, 0.5) + span(c('f1'), c('g2') + 1.0, 0.6)
# cold wind on the mountain, gusting slowly
wind = noise(90, 1100) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.09 * t) * np.sin(2 * np.pi * 0.23 * t + 1))
wind_k = night_k * 0.9 + span(c('a4'), c('d1'), 0.6) * 0.6 + span(c('d1'), c('d2'), 0.4) * 0.6 + span(F('d2', 0.42), F('d2', 0.62), 0.2) * 1.6 + span(c('d3'), c('e1'), 0.4) * 0.5 + 0.5 * span(P['card'], END, 0.8)
# footsteps on stone steps: many people, slow
def foot(at, g, lo=150, hi=1800):
    n2 = int(0.09 * SR); tt2 = np.arange(n2) / SR; put((fft_band(rng.standard_normal(n2), lo, hi) / 3 * np.exp(-tt2 / 0.02) + np.sin(2 * np.pi * 90 * tt2) * np.exp(-tt2 / 0.03) * 0.3) * g, at, rng.uniform(0.25, 0.75))
for a_, b_ in [(0.3, F('h2', 0.45)), (c('f1'), F('f1', 0.5))]:
    at = a_
    while at < b_ - 0.2: foot(at, rng.uniform(0.05, 0.12)); at += rng.uniform(0.18, 0.4)
# murmur of climbers, a low crowd at the top; the cheer when the sun jumps out
murmur = noise(180, 900) * (0.55 + 0.45 * np.clip(np.sin(2 * np.pi * 2.7 * t) * np.sin(2 * np.pi * 0.9 * t + 1) * 2, 0, 1))
murmur_k = 0.6 * span(0, c('h3'), 0.5) + span(c('h3'), c('h4') + 1.0, 0.4) * 0.7 + 0.5 * span(c('e1'), c('f1'), 0.4) + 0.4 * span(c('a2'), c('a3'), 0.3)
cheer = np.zeros(N)
for v in range(14):
    f0 = rng.uniform(220, 520); ph = np.cumsum(f0 * (1 + 0.08 * np.sin(2 * np.pi * rng.uniform(3, 6) * t) + 0.15 * np.clip((t - F('h3', 0.5)) / 0.4, 0, 1))) / SR
    cheer += np.sin(2 * np.pi * ph) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(0.5, 1.5) * t + v))
cheer = fft_band(cheer, 200, 2400) + noise(400, 3000) * 3
cheer = cheer * (span(F('h3', 0.5), c('h4') + 0.6, 0.35) * np.clip(1 - (t - F('h3', 0.5)) / 4, 0.3, 1))
# breath in the cold: a soft hiss now and then
for at in np.arange(F('h2', 0.5), c('h3'), 1.3): n2 = int(0.5 * SR); tt2 = np.arange(n2) / SR; put(fft_band(rng.standard_normal(n2), 800, 5000) / 3 * np.sin(np.pi * tt2 / 0.5) ** 2 * 0.05, at, rng.uniform(0.3, 0.7))
# the phone's shutter
n2 = int(0.08 * SR); tt2 = np.arange(n2) / SR
for q in range(2): put(fft_band(rng.standard_normal(n2), 1500, 7000) / 3 * np.exp(-tt2 / 0.012) * 0.25, c('h4') + 0.05 + q * 0.07, 0.5)
# the match cut: a soft rush of air as 1300 years fall away
n2 = int(2.2 * SR); tt2 = np.arange(n2) / SR
put(fft_band(rng.standard_normal(n2), 300, 5000) / 3 * np.sin(np.pi * tt2 / 2.2) ** 2 * 0.2, c('a1') - 0.2, 0.5)
# birds: larks over 齐鲁, birds going home into the mountain
birds = np.zeros(N)
def chirps(a, b, rate=(0.5, 1.3), g=1.0):
    at = a
    while at < b:
        f0 = rng.uniform(2600, 4200)
        for k_ in range(int(rng.integers(2, 5))):
            n2 = int(0.07 * SR); tt2 = np.arange(n2) / SR; j = int((at + k_ * 0.09) * SR)
            if j + n2 < N: birds[j:j + n2] += np.sin(2 * np.pi * (f0 * tt2 + 6000 * tt2 * tt2)) * np.sin(np.pi * tt2 / 0.07) ** 2 * rng.uniform(0.4, 0.9) * g
        at += rng.uniform(*rate)
chirps(c('a1') + 1.0, c('a2'), (1.0, 2.0), 0.6); chirps(c('a3'), c('a4') + 1.0, (0.5, 1.1)); chirps(c('p1'), c('p3'), (1.2, 2.4), 0.5); chirps(c('p6'), c('p7'), (0.4, 0.9)); chirps(c('d3'), c('e1'), (1.0, 2.0), 0.5)
# footsteps on the road (a3) and at the foot (a4)
at = c('a3') + 0.2
while at < F('a4', 0.5): foot(at, 0.08, 200, 2500); at += 0.42
# the clouds welling up: a long soft swell; the 阴阳 light: a held air tone
for at, dd, g in [(c('p5') - 0.2, 3.5, 0.14), (c('b3'), 3.0, 0.1)]:
    n2 = int(dd * SR); tt2 = np.arange(n2) / SR; put(fft_band(rng.standard_normal(n2), 300, 2500) / 3 * np.sin(np.pi * tt2 / dd) ** 2 * g, at, 0.5)
# the hard years: a candle room (quiet, a brush); flight by night (far fire, hurried feet); the autumn wind tearing the thatch; water against a boat
room = noise(120, 500) * span(c('d2'), F('d2', 0.22), 0.2)
fire_k = span(F('d2', 0.22), F('d2', 0.42), 0.2)
crack = np.zeros(N)
for j in rng.integers(int(F('d2', 0.22) * SR), int(F('d2', 0.42) * SR), 900):
    n2 = int(rng.uniform(0.001, 0.004) * SR)
    if j + n2 < N: crack[j:j + n2] += rng.standard_normal(n2) * np.exp(-np.arange(n2) / (0.0015 * SR)) * rng.uniform(0.2, 1.0)
crack = norm(fft_band(crack, 900, 6000)) * fire_k
roar = noise(60, 400) * fire_k
at = F('d2', 0.22) + 0.1
while at < F('d2', 0.42): foot(at, 0.07, 150, 1500); at += 0.24
lap = noise(150, 1100) * np.clip(np.sin(2 * np.pi * 0.42 * t) * np.sin(2 * np.pi * 0.17 * t + 0.7), 0, 1) * span(F('d2', 0.62), c('d3'), 0.3)
def chan(roll):
    r = lambda x, k: np.roll(x, k * roll)
    return (r(wind, 7000) * wind_k * 0.07 + r(murmur, 4000) * murmur_k * 0.04 + cheer * 0.012 + birds * 0.03 + room * 0.03
            + r(crack, 500) * 0.04 + r(roar, 2000) * 0.05 + r(lap, 3000) * 0.07)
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
