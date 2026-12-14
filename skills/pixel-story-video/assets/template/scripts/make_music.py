# -*- coding: utf-8 -*-
"""Original score for the episode (no samples, no existing tune), built with ../_score.py. Soft and lilting; no drums.
This template is a working default: it walks the narration sections (h hook, a/b/c... story, p 原文, g 感悟), picks chords
from the emotion of each section and lays one theme over them on a rotating instrument:
  hook: music box over a high string pad (curious, quiet)      match cut (first story phrase): a falling zither glissando
  story: strings + piano arpeggio, theme on xiao / piano        sad stretches: relative minor, the erhu
  原文 lines: broad theme on the xiao                            the swell: episode.json music.swell (default: the last 原文 line)
  感悟: the theme in major on piano and xiao, resolving on the tonic
Rewrite it per episode once the cut is settled: score the actual scenes (a cheer, a crowd, a lamp going out) the way the
example episodes do. Writes assets/bgm.wav; make_sound.py sets its level under the voice."""
import json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, '..')
import numpy as np
from _score import Score
P = json.load(open('voice/placed.json', encoding='utf-8')); END = P['end']; CARD = P['card']
E = json.load(open('episode.json', encoding='utf-8')); MU = E.get('music', {})
sc = Score(P['cue'], END, seed=E.get('n', 1)); c, d, e = sc.c, sc.d, sc.e
EMO = {x[0]: x[2] for x in E['lines']}
IDS = [x[0] for x in json.load(open('scripts/narration.json', encoding='utf-8'))]
# key: D major pentatonic by default; music.key may name another major key's tonic letter (C D E F G A)
SHIFT = {'C': -2, 'D': 0, 'E': 2, 'F': 3, 'G': -7, 'A': -5}[MU.get('key', 'D')]
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def tr(n):
    if n is None: return None
    i = NAMES.index(n[:-1]) + int(n[-1]) * 12 + SHIFT; return NAMES[i % 12] + str(i // 12)
T = lambda ch: (tr(ch[0]), [tr(x) for x in ch[1]])
I, IV, V, vi, ii, iii = [T(x) for x in [('D3', ['A3', 'D4', 'F#4']), ('G2', ['G3', 'B3', 'D4']), ('A2', ['A3', 'C#4', 'E4']),
                                         ('B2', ['B3', 'D4', 'F#4']), ('E3', ['E3', 'G3', 'B3']), ('F#2', ['F#3', 'A3', 'C#4'])]]
BRIGHT, WARM, SAD = [I, IV, V, I], [I, vi, IV, V], [vi, IV, ii, iii]
TH = [(tr(n), b) for n, b in [('D4', 1), ('E4', 1), ('F#4', 1), ('A4', 1), ('B4', 2), ('A4', 1), ('F#4', 1), ('E4', 1), ('D4', 1), ('E4', 2), ('D4', 3)]]
TM = [(tr(n), b) for n, b in [('B3', 1), ('D4', 1), ('E4', 1), ('F#4', 1), ('E4', 2), ('D4', 1), ('B3', 1), ('A3', 1), ('B3', 3)]]
up = lambda ph, o: [(n[:-1] + str(int(n[-1]) + o) if n else None, b) for n, b in ph]

# sections: runs of ids sharing a first letter
secs = []
for i in IDS:
    if secs and secs[-1][0] == i[0]: secs[-1][1].append(i)
    else: secs.append((i[0], [i]))
swell = MU.get('swell') or ([i for i in IDS if i.startswith('p')] or [IDS[-1]])[-1]
first_story = next((ids[0] for L, ids in secs if L not in 'hg'), None)
inst_cycle = ['xiao', 'piano', 'xiao', 'erhu']
for k, (L, ids) in enumerate(secs):
    t0 = c(ids[0]); t1 = c(secs[k + 1][1][0]) if k + 1 < len(secs) else CARD + 4.5
    moods = [EMO.get(i, 'n') for i in ids]
    sad = sum(m in ('l', 'd', 'pl', 'pd') for m in moods) > len(moods) / 2
    bright = sum(m in ('j', 'h', 'ph', 'pj') for m in moods) > len(moods) / 2
    if L == 'h':      # the hook: a music box over a high pad
        sc.strings(t0 + 0.2, [tr('A4'), tr('D5'), tr('F#5')], t1 - t0, 0.16, attack=2.0, bright=0.3)
        sc.arp(t0 + 0.4, t1 - 0.2, [tr('D4'), tr('F#4'), tr('A4'), tr('D5')], 0.4, 0.16)
        sc.melody(t0 + 1.0, up(TH, 1), sc.fit(t0 + 1.0, t1 - 0.3, TH), 'bell', 0.24, 0.6)
        continue
    if L == 'g':      # 感悟: the theme in major, piano and xiao, resolving on the tonic
        sc.prog(t0, CARD + 3.5, [I, IV, vi, V, IV, I], vel=0.34, arp_step=0.5, arp_vel=0.18, bright=0.4)
        sc.melody(t0 + 0.3, TH, sc.fit(t0 + 0.3, CARD, TH), 'piano', 0.36, 0.55)
        sc.melody(CARD + 0.2, TH[-3:], 0.7, 'xiao', 0.32, 0.45)
        sc.piano(CARD + 3.0, [tr('D3'), tr('A3'), tr('D4'), tr('F#4')], 3.0, 0.3, spread=0.05)
        continue
    if ids[0] == first_story:   # the match cut out of today: a falling glissando
        sc.gliss(t0 + 0.05, [tr(n) for n in ['D6', 'B5', 'A5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'F#4', 'D4']], 0.05, 0.28)
    chords = SAD if sad else BRIGHT if bright else WARM
    reps = max(1, round((t1 - t0) / 6))
    hot = swell in ids
    sc.prog(t0, t1, chords * reps, vel=0.42 if hot else 0.3 if sad else 0.34, arp_step=None if sad else 0.36, arp_vel=0.2, bright=0.5 if hot else 0.4)
    ph = TM if sad else TH
    inst = 'erhu' if sad else 'xiao' if L == 'p' else inst_cycle[k % len(inst_cycle)]
    sc.melody(t0 + 0.2, ph, sc.fit(t0 + 0.2, t1 - 0.2, ph), inst, 0.44 if hot else 0.38, 0.45 if inst == 'erhu' else 0.58)
    if hot:     # the gentle swell: the theme doubled an octave up on piano
        sc.melody(t0 + 0.2, up(ph, 1), sc.fit(t0 + 0.2, t1 - 0.2, ph), 'piano', 0.3, 0.6)
sc.write('assets/bgm.wav')
