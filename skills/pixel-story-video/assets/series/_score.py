# -*- coding: utf-8 -*-
"""Shared toolkit for the episode scores (from ep19 on). Everything is synthesised note by note: no samples, no existing tunes.
Over the ep14-18 scores it adds a felt piano, a string section (detuned, slowly bowed, stereo), an erhu-like solo with
expressive swells, a music-box bell for memories, real chord progressions instead of drones, a stereo hall (pre-delay,
early reflections, a dark tail) and gentle bus compression.
Use:  from _score import *;  sc = Score(cue, END); ... sc.piano(...); sc.write('assets/bgm.wav')"""
import os, wave
import numpy as np
SR = 44100
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
FLAT = {'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'}
def hz(n):
    nm, o = n[:-1], int(n[-1]); nm = FLAT.get(nm, nm)
    return 440.0 * 2 ** ((o * 12 + NAMES.index(nm) - 57) / 12)

class Score:
    def __init__(self, cue, end, seed=19):
        self.cue, self.END = cue, end; self.N = int((end + 6) * SR)
        self.L = np.zeros(self.N); self.R = np.zeros(self.N); self.rng = np.random.default_rng(seed)
        self.dryL = np.zeros(self.N); self.dryR = np.zeros(self.N)      # sent less to the hall (bass, drums)
    def c(self, k): return self.cue[k][0]
    def d(self, k): return self.cue[k][1]
    def e(self, k): return self.cue[k][0] + self.cue[k][1]
    def put(self, x, at, pan=0.5, g=1.0, dry=False):
        i = int(at * SR)
        if i >= self.N: return
        if i < 0: x = x[-i:]; i = 0
        x = x[:self.N - i]; L, R = (self.dryL, self.dryR) if dry else (self.L, self.R)
        pan = min(1.0, max(0.0, pan)); a, b = np.cos(pan * np.pi / 2) * 1.41, np.sin(pan * np.pi / 2) * 1.41
        L[i:i + len(x)] += x * g * a; R[i:i + len(x)] += x * g * b

    # ---------- instruments (mono signals; put() places them) ----------
    def piano_note(self, note, dur, vel=0.7):
        """felt piano: stretched partials, two-stage decay, a soft hammer; quieter notes are darker"""
        f = hz(note); rel = 0.6 + 0.5 * (f < 200); n = int((dur + rel + 0.1) * SR); t = np.arange(n) / SR; x = np.zeros(n)
        Bc = 0.00028 * (f / 261.6) ** 0.5; bright = 0.25 + 0.55 * vel
        for k in range(1, 13):
            fk = f * k * np.sqrt(1 + Bc * k * k)
            if fk > 7500: break
            amp = (1 / k ** 1.15) * np.exp(-(k - 1) * (1.05 - bright) * 0.55)
            dk = 0.35 + 0.18 * k + f / 900
            env = 0.62 * np.exp(-t * dk * 2.2) + 0.38 * np.exp(-t * dk * 0.32)
            ph = self.rng.uniform(0, 6.28)
            x += amp * env * (np.sin(2 * np.pi * fk * t + ph) + (0.6 * np.sin(2 * np.pi * fk * 1.0007 * t + ph) if k < 4 else 0))
        ham = self.rng.standard_normal(n) * np.exp(-t / 0.004) * 0.08 * vel
        rl = np.where(t > dur, np.exp(-(t - dur) / (0.22 + 0.25 * (f < 200))), 1.0)
        return (x * 0.42 + ham) * np.minimum(1, t / 0.0025) * rl * vel
    def piano(self, at, notes, dur=2.0, vel=0.6, pan=0.5, spread=0.0):
        if isinstance(notes, str): notes = [notes]
        for i, nt in enumerate(notes): self.put(self.piano_note(nt, dur, vel), at + i * spread, pan + (i - len(notes) / 2) * 0.04)
    def string_note(self, note, dur, vel=0.5, attack=1.0, release=1.6, bright=0.45, voices=5):
        """one section note: detuned bowed voices, slow attack, warm top end; returns (L, R)"""
        f = hz(note); n = int((dur + release) * SR); t = np.arange(n) / SR; L = np.zeros(n); R = np.zeros(n)
        env = np.clip(t / attack, 0, 1) ** 1.6 * np.where(t > dur, np.clip(1 - (t - dur) / release, 0, 1), 1.0)
        env *= 0.88 + 0.12 * np.sin(2 * np.pi * 0.23 * t + self.rng.uniform(0, 6))
        for v in range(voices):
            cents = (v - (voices - 1) / 2) * 5.5 + self.rng.uniform(-1.5, 1.5); fv = f * 2 ** (cents / 1200)
            vib = 1 + 0.0035 * np.sin(2 * np.pi * (4.8 + 0.4 * v) * t + self.rng.uniform(0, 6)) * np.clip((t - 0.4) / 0.8, 0, 1)
            ph = 2 * np.pi * np.cumsum(fv * vib) / SR + self.rng.uniform(0, 6); x = np.zeros(n)
            for k in range(1, 11):
                if fv * k > 6000: break
                x += np.sin(k * ph) / k * np.exp(-(k - 1) / (2.0 + bright * 6))
            p = v / max(1, voices - 1); L += x * (1 - p * 0.7); R += x * (0.3 + p * 0.7)
        g = vel * 0.16 / voices ** 0.5
        return L * env * g, R * env * g
    def strings(self, at, notes, dur, vel=0.5, attack=1.0, release=1.6, bright=0.45):
        for nt in notes:
            l, r = self.string_note(nt, dur, vel, attack, release, bright)
            i = int(at * SR)
            if i >= self.N: continue
            l, r = l[:self.N - i], r[:self.N - i]; self.L[i:i + len(l)] += l; self.R[i:i + len(r)] += r
    def bowed_note(self, note, d, vel=0.6, slide_from=None, swell=0.5):
        """erhu-like solo: nasal body resonances, a slide into the note, vibrato that widens, a swell through the note"""
        f = hz(note); n = int((d + 0.35) * SR); t = np.arange(n) / SR
        f0 = hz(slide_from) if slide_from else f * 0.985
        fr = f + (f0 - f) * np.exp(-t / 0.06)
        fr = fr * (1 + 0.012 * np.sin(2 * np.pi * 5.8 * t) * np.clip((t - 0.2) / 0.6, 0, 1) ** 1.5)
        ph = 2 * np.pi * np.cumsum(fr) / SR; x = np.zeros(n)
        for k in range(1, 16):
            if f * k > 7500: break
            x += np.sin(k * ph) / k ** 0.9 * (0.7 + 1.0 * np.exp(-((f * k - 950) / 450) ** 2) + 0.6 * np.exp(-((f * k - 2500) / 650) ** 2))
        u = np.clip(t / max(d, 0.2), 0, 1)
        env = np.clip(t / 0.09, 0, 1) ** 1.3 * np.clip((d + 0.3 - t) / 0.35, 0, 1) * (1 - swell * 0.45 + swell * 0.45 * np.sin(np.pi * u))
        return (x * 0.2 + self.rng.standard_normal(n) * 0.012) * env * vel
    def cello_note(self, note, d, vel=0.6):
        f = hz(note); n = int((d + 0.8) * SR); t = np.arange(n) / SR
        ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 5 * t) * np.clip((t - 0.3) / 0.6, 0, 1))) / SR; x = np.zeros(n)
        for k in range(1, 12): x += np.sin(k * ph) / k * np.exp(-(k - 1) / 3.5)
        env = np.clip(t / 0.35, 0, 1) ** 1.4 * np.clip((d + 0.8 - t) / 0.8, 0, 1)
        return x * env * vel * 0.3
    def pluck_note(self, note, dur=4.0, vel=0.7, slide=0.0, bright=0.19):
        """plucked silk string (guzheng / qin colour)"""
        f = hz(note); n = int(dur * SR); t = np.arange(n) / SR
        bend = 1 + slide * np.exp(-t / 0.09) + 0.004 * np.sin(2 * np.pi * 4.6 * t) * np.clip((t - 0.5) / 0.8, 0, 1)
        ph = 2 * np.pi * np.cumsum(f * bend) / SR; x = np.zeros(n)
        for k in range(1, 13):
            if f * k > 7000: break
            x += np.sin(k * np.pi * bright) / k ** 1.2 * np.sin(k * ph * (1 + 0.00012 * k * k)) * np.exp(-t * (0.5 + 0.35 * k + 0.02 * k * k))
        return (x + self.rng.standard_normal(n) * np.exp(-t / 0.005) * 0.2) * np.minimum(1, t / 0.003) * vel * 0.8
    def gliss(self, at, notes, step=0.035, vel=0.4, pan=0.5):
        for i, nt in enumerate(notes): self.put(self.pluck_note(nt, 3.0, vel * (0.6 + 0.4 * i / len(notes))), at + i * step, pan + 0.2 * (i / len(notes) - 0.5))
    def xiao_note(self, note, dur, vel=0.6):
        f = hz(note); n = int(dur * SR); t = np.arange(n) / SR
        ph = 2 * np.pi * np.cumsum(f * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.45) / 0.6, 0, 1))) / SR
        x = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.10 * np.sin(3 * ph)
        br = self.rng.standard_normal(n); X = np.fft.rfft(br); fq = np.fft.rfftfreq(n, 1 / SR); X[(fq < f * 1.5) | (fq > f * 6)] = 0; br = np.fft.irfft(X, n); br /= np.abs(br).max() + 1e-9
        env = np.clip(t / 0.2, 0, 1) ** 1.5 * np.clip((dur - t) / 0.4, 0, 1)
        return (x * 0.5 + br * 0.06) * env * vel
    def bell_note(self, note, dur=3.0, vel=0.5):
        """music box / celesta: a bright FM tine that fades, for memories"""
        f = hz(note); n = int(dur * SR); t = np.arange(n) / SR
        idx = 2.2 * np.exp(-t / 0.15); x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t / 0.9) + 0.3 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.4)
        return x * np.minimum(1, t / 0.002) * vel * 0.35
    def drum_note(self, vel=0.7, f0=55):
        n = int(1.6 * SR); t = np.arange(n) / SR
        body = np.sin(2 * np.pi * (f0 * t + 40 * (1 - np.exp(-t / 0.04)) * 0.04)) * np.exp(-t / 0.4)
        skin = self.rng.standard_normal(n) * np.exp(-t / 0.015) * 0.25
        return (body + skin) * vel
    def drum(self, at, vel=0.6, f0=55): self.put(self.drum_note(vel, f0), at, 0.5, dry=True)

    # ---------- phrases ----------
    def melody(self, at, phrase, beat, inst='piano', vel=0.6, pan=0.5, legato=1.0):
        """phrase: [(note or None, beats), ...]; returns the end time"""
        prev = None
        for nt, b in phrase:
            d = b * beat
            if nt:
                if inst == 'piano': self.put(self.piano_note(nt, d * legato + 0.3, vel), at, pan)
                elif inst == 'erhu': self.put(self.bowed_note(nt, d * legato + 0.1, vel, prev), at, pan)
                elif inst == 'xiao': self.put(self.xiao_note(nt, d * legato + 0.25, vel), at, pan)
                elif inst == 'bell': self.put(self.bell_note(nt, max(2.0, d + 1.5), vel), at, pan)
                elif inst == 'pluck': self.put(self.pluck_note(nt, max(1.5, d + 1.0), vel, 0.01), at, pan)
                elif inst == 'cello': self.put(self.cello_note(nt, d * legato + 0.2, vel), at, pan, dry=True)
            prev = nt or prev; at += d
        return at
    def fit(self, t0, t1, phrase):
        """the beat that makes phrase fill t0..t1"""
        return (t1 - t0) / sum(b for _, b in phrase)
    def arp(self, t0, t1, notes, step, vel=0.45, pan=0.5, pattern=None, ring=1.6):
        """a broken chord on the piano, repeating the pattern from t0 to t1"""
        pat = pattern or list(range(len(notes))) + list(range(len(notes) - 2, 0, -1)); bt = t0; k = 0
        while bt < t1 - step * 0.3:
            i = pat[k % len(pat)]; v = vel * (1.0 if k % len(pat) == 0 else 0.72)
            self.put(self.piano_note(notes[i], ring, v), bt, pan + 0.06 * (i - len(notes) / 2)); bt += step; k += 1
    def prog(self, t0, t1, chords, vel=0.45, strings=True, arp_step=None, bass=True, piano_block=False, bright=0.45, arp_vel=None):
        """chords: list of (bass note, [upper notes]) spread evenly over t0..t1"""
        span = (t1 - t0) / len(chords)
        for i, (b, up) in enumerate(chords):
            a = t0 + i * span
            if strings: self.strings(a, up, span + 0.15, vel, attack=min(1.2, span * 0.45), release=1.4, bright=bright)
            if bass and b: self.put(self.cello_note(b, span, vel * 0.9), a, 0.5, dry=True); self.put(self.piano_note(b, span, vel * 0.5), a, 0.48)
            if arp_step: self.arp(a, a + span, up, arp_step, arp_vel if arp_vel is not None else vel * 0.8)
            if piano_block: self.piano(a, up, span, vel * 0.6, spread=0.03)
    # ---------- the room and the bus ----------
    def _hall(self, x, seed):
        rng = np.random.default_rng(seed); n = int(3.6 * SR); t = np.arange(n) / SR
        ir = rng.standard_normal(n)
        X = np.fft.rfft(ir); fq = np.fft.rfftfreq(n, 1 / SR); dark = np.fft.irfft(X * (1 / (1 + (fq / 2200) ** 2)), n)
        ir = ir * np.exp(-t / 0.18) * 0.35 + dark * np.exp(-t / 0.75)
        pre = int(0.028 * SR); ir = np.concatenate([np.zeros(pre), ir])
        for dt, g in [(0.011, 0.5), (0.019, 0.38), (0.027, 0.3), (0.041, 0.22)]: ir[int(dt * SR)] += g * rng.choice([-1, 1]) * 4
        ir /= np.sqrt(np.sum(ir ** 2))
        m = 1 << int(np.ceil(np.log2(len(x) + len(ir)))); return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x)]
    def write(self, path, wet=0.32, fade=2.0):
        L, R = self.L, self.R
        wl, wr = self._hall(L + 0.3 * R, 3), self._hall(R + 0.3 * L, 5)
        k = wet * np.sqrt(np.mean(L ** 2) + np.mean(R ** 2)) / (np.sqrt(np.mean(wl ** 2) + np.mean(wr ** 2)) + 1e-12)
        dl, dr = self._hall(self.dryL, 7), self._hall(self.dryR, 9)
        out = np.stack([L + wl * k + self.dryL + dl * k * 0.4, R + wr * k + self.dryR + dr * k * 0.4], 1)
        # gentle bus compression: 2:1 above -14 dB of the peak, slow attack, slower release
        lv = np.sqrt(np.convolve((out ** 2).mean(1), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode='same')); pk = lv.max() + 1e-9
        th = pk * 10 ** (-14 / 20); gain = np.where(lv > th, (th / lv) ** 0.5, 1.0)
        g2 = np.empty_like(gain); acc = 1.0; a_att, a_rel = np.exp(-1 / (0.08 * SR / 64)), np.exp(-1 / (0.6 * SR / 64))
        for i in range(0, len(gain), 64):
            v = gain[i]; acc = a_att * acc + (1 - a_att) * v if v < acc else a_rel * acc + (1 - a_rel) * v; g2[i:i + 64] = acc
        out *= g2[:, None]
        # high-pass the rumble
        X = np.fft.rfft(out, axis=0); fq = np.fft.rfftfreq(len(out), 1 / SR); X *= (1 / np.sqrt(1 + (32 / np.maximum(fq, 1)) ** 4))[:, None]; out = np.fft.irfft(X, len(out), axis=0)
        out = out[:int(self.END * SR)]; fd = int(fade * SR); out[-fd:] *= np.linspace(1, 0, fd)[:, None]
        out = out / (np.abs(out).max() + 1e-9) * 0.9
        os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
        with wave.open(path, 'wb') as f:
            f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out * 32767).astype(np.int16).tobytes())
        print('wrote %s %.1fs' % (path, self.END))
