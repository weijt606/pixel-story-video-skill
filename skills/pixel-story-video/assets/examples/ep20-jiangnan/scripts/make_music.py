# -*- coding: utf-8 -*-
"""Original score for 《江南逢李龟年》 (no samples, no existing tune), built with ../_score.py.
The theme is 'the song of the golden age', the kind of song 李龟年 sang: G gong (G A B D E). In the hook it is a slow felt
piano on a spring bank. In the 开元 years it is bright: quick pipa-like plucks, the xiao, a festive drum, the poem's first
two lines riding on it; the last chord of 'it would go on for ever' is left hanging. The rebellion breaks it: war drums and a
low cluster, then E minor and the strings in the dark. At the southern banquet the same song comes back in E minor on the
erhu, alone, and the strings rise as the room weeps. Forty years on, the piano, the water. The meeting in 长沙: the song on
the piano over 4-5-3-6 (C D Bm Em), the erhu taking 'falling petals, we meet again', a swell, and then nothing said.
His death that winter is one low plucked G. The 感悟 is the song once more, slowly, resolving on G.
Writes assets/bgm.wav; scripts/make_sound.py sets its level under the voice."""
import json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, '..')
from _score import Score
P = json.load(open('voice/placed.json', encoding='utf-8')); sc = Score(P['cue'], P['end'], seed=20); END = P['end']
c, d, e = sc.c, sc.d, sc.e
G_, C_, D_, Em, Bm, Am, Bmaj, Dsus = ('G2', ['G3', 'B3', 'D4']), ('C3', ['C4', 'E4', 'G4']), ('D3', ['A3', 'D4', 'F#4']), ('E2', ['E3', 'G3', 'B3']), ('B2', ['B3', 'D4', 'F#4']), ('A2', ['A3', 'C4', 'E4']), ('B2', ['B3', 'D#4', 'F#4']), ('D3', ['A3', 'D4', 'G4'])
oct_ = lambda ph, o: [(n[:-1] + str(int(n[-1]) + o) if n else None, b) for n, b in ph]
# the song of the golden age
S1 = [('D5', 1), ('E5', 1), ('G5', 2), ('A5', 1), ('G5', 1), ('E5', 2), ('D5', 1), ('E5', 1), ('B4', 1), ('A4', 1), ('G4', 4)]
S2 = [('B4', 1), ('D5', 1), ('E5', 2), ('G5', 1), ('E5', 1), ('D5', 2), ('B4', 1), ('A4', 1), ('B4', 1), ('D5', 1), ('E5', 4)]
# the same song in E minor, as he sings it in the south
SM = [('B4', 1), ('D5', 1), ('E5', 2), ('G5', 1), ('E5', 1), ('D5', 2), ('B4', 1), ('A4', 1), ('G4', 1), ('F#4', 1), ('E4', 4)]
def pipa(t0, t1, notes, step, vel=0.4):
    bt, k = t0, 0
    while bt < t1 - 0.05:
        nt = notes[k % len(notes)]; sc.put(sc.pluck_note(nt, 1.2, vel * (1.0 if k % 4 == 0 else 0.6), 0, 0.22), bt, 0.35 + 0.1 * (k % 3))
        if k % 8 == 0:
            for r in range(3): sc.put(sc.pluck_note(nt, 0.6, vel * 0.3, 0, 0.22), bt + 0.04 * (r + 1), 0.6)
        bt += step; k += 1

# 1. hook (h1-h2): a spring bank, the felt piano, the song slow and far off; petals as bells
t0, t1 = 0.0, c('h3')
sc.prog(t0, t1, [C_, D_, Bm, Em], vel=0.4, strings=False, arp_step=0.45, arp_vel=0.28)
sc.melody(0.6, S1[:8], sc.fit(0.6, t1, S1[:8]), 'piano', 0.42, 0.56)
for k in range(5): sc.put(sc.bell_note(['G6', 'E6', 'D6', 'B5', 'A5'][k], 2.5, 0.2), 1.2 + k * 1.3, 0.3 + 0.1 * k)
# h3-h4: strings come in; the erhu takes the song's head, slow
t0, t1 = c('h3'), c('a1')
sc.prog(t0, t1, [Am, D_, G_], vel=0.45, arp_step=0.5, arp_vel=0.24)
sc.melody(t0 + 0.3, oct_(S1[:6], -1), sc.fit(t0 + 0.3, t1, S1[:6]), 'erhu', 0.45, 0.4)
# 2. the golden age (a1-b1): bright; a zither glissando opens it; pipa, xiao, a festive drum
t0, t1 = c('a1'), c('c1')
sc.gliss(t0 - 0.3, ['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6'], 0.035, 0.45)
sc.prog(t0, c('p1'), [G_, C_, G_, D_, Em, C_, D_, G_], vel=0.42, bright=0.6)
pipa(t0 + 0.1, c('b1'), ['G4', 'D5', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4'], 0.19, 0.38)
bt = t0 + 0.1
while bt < c('b1'):
    sc.drum(bt, 0.32, 70); sc.drum(bt + 0.57, 0.18, 80); bt += 1.14
sc.melody(c('a2') + 0.1, S1, sc.fit(c('a2') + 0.1, c('a4'), S1), 'xiao', 0.55, 0.62)
sc.melody(c('a4') + 0.1, S2, sc.fit(c('a4') + 0.1, c('p1'), S2), 'xiao', 0.52, 0.62)
# the poem's first two lines ride on the song, the piano doubling the xiao
sc.prog(c('p1'), c('b1'), [C_, D_, G_, G_], vel=0.48, arp_step=0.3, arp_vel=0.3, bright=0.6)
sc.melody(c('p1'), S1, sc.fit(c('p1'), c('b1'), S1), 'xiao', 0.55, 0.62)
sc.melody(c('p1'), oct_(S1, -1), sc.fit(c('p1'), c('b1'), S1), 'piano', 0.42, 0.45)
# 'it would go on for ever' (b1): the song once more, sweet, but the last chord hangs (Dsus) and is left there
sc.prog(c('b1'), t1 - 0.4, [C_, D_, Em, Dsus], vel=0.46, arp_step=0.36, arp_vel=0.26, bright=0.55)
sc.melody(c('b1') + 0.2, S2[:9], sc.fit(c('b1') + 0.2, t1 - 0.6, S2[:9]), 'piano', 0.48)
# 3. the rebellion (c1-c3): war drums and a low cluster; then E minor in the dark, a heartbeat
t0 = c('c1')
for k, (dt, v) in enumerate([(0, 1.0), (0.36, 0.7), (0.72, 0.9), (1.2, 0.6), (1.44, 0.8)]): sc.drum(t0 + dt, v, 48)
sc.strings(t0, ['E2', 'F2', 'B2', 'C3'], d('c1') + 0.6, 0.55, attack=0.25, bright=0.7)
t0, t1 = c('c2'), c('c4')
sc.prog(t0, c('c3'), [Em, C_, Am, Bmaj], vel=0.5, bright=0.35)
bt = t0
while bt < c('c3') - 0.3: sc.drum(bt, 0.5, 50); sc.drum(bt + 0.3, 0.3, 50); bt += 1.2
sc.melody(t0 + 0.4, [('B3', 2), ('C4', 1), ('B3', 1), ('E3', 4)], sc.fit(t0 + 0.4, c('c3'), [(1, 8)]), 'cello', 0.5)
sc.prog(c('c3'), t1, [Em, C_, Am, Em], vel=0.38, bright=0.25)
bt = c('c3') + 0.3
while bt < t1 - 0.3: sc.drum(bt, 0.22, 44); sc.drum(bt + 0.28, 0.14, 40); bt += 1.1
sc.melody(c('c3') + 0.6, oct_(SM[:6], -1), sc.fit(c('c3') + 0.6, t1, SM[:6]), 'erhu', 0.4, 0.4)
# 4. the banquet in the south (c4-c5): the same song in E minor on the erhu, almost alone; the strings rise as they weep
t0, t1 = c('c4'), c('d1')
for k, at in enumerate([0.1, 1.6, 3.1]): sc.put(sc.pluck_note(['E3', 'B3', 'E3'][k], 3.5, 0.35), t0 + at, 0.45)
sc.melody(t0 + 0.2, SM, sc.fit(t0 + 0.2, t1 - 0.6, SM), 'erhu', 0.58, 0.45)
sc.prog(c('c5'), t1 - 0.2, [C_, Am, Bmaj, Em], vel=0.5, bright=0.5)
# 5. forty years (d1-d2): the piano, slow; then G, the first light of the spring in 长沙
t0, t1 = c('d1'), c('p3')
sc.prog(t0, c('d2'), [Em, C_, Am, D_], vel=0.36, arp_step=0.55, arp_vel=0.24, bright=0.3)
sc.prog(c('d2'), t1, [G_, D_], vel=0.42, arp_step=0.42, arp_vel=0.26)
for k in range(4): sc.put(sc.bell_note(['D6', 'B5', 'G5', 'E5'][k], 2.5, 0.22), c('d2') + 0.4 + k * 0.7, 0.4 + 0.07 * k)
# 6. the meeting (p3-e2): the song on the piano over 4-5-3-6, the erhu on 'falling petals, we meet again', a swell
t0, t1 = c('p3'), c('p4')
sc.prog(t0, t1, [C_, D_, Bm, Em], vel=0.55, arp_step=0.32, arp_vel=0.32, bright=0.55)
sc.melody(t0, S1, sc.fit(t0, t1, S1), 'piano', 0.55)
t0, t1 = c('p4'), c('f1')
sc.prog(t0, t1 - 0.4, [Am, D_, G_, Em, C_, D_, G_, G_], vel=0.62, arp_step=0.3, arp_vel=0.34, bright=0.65)
sc.strings(c('e2'), ['G4', 'B4', 'D5'], e('e2') - c('e2'), 0.3, attack=1.0, bright=0.6)
sc.melody(t0, S2, sc.fit(t0, c('e2'), S2), 'erhu', 0.58, 0.4)
sc.melody(t0, S2, sc.fit(t0, c('e2'), S2), 'piano', 0.45, 0.6)
sc.melody(c('e2'), S1[6:], sc.fit(c('e2'), t1 - 0.4, S1[6:]), 'erhu', 0.55, 0.4)
for k in range(4): sc.drum(c('e2') + k * (t1 - c('e2')) / 4, 0.35, 50)
# 7. nothing said (f1): the strings hold, the piano barely moves; his death that winter (f2): one low plucked G and a bell
t0, t1 = c('f1'), c('f2')
sc.prog(t0, t1, [Em, C_], vel=0.4, bright=0.3)
for k, nt in enumerate(['B4', 'G4', 'E4']): sc.piano(t0 + 0.6 + k * 1.6, nt, 2.0, 0.32)
sc.put(sc.pluck_note('G2', 5.0, 0.6, 0.02), c('f2') + 0.1, 0.5)
sc.strings(c('f2') + 0.4, ['G3', 'D4'], d('f2'), 0.18, attack=1.5)
sc.put(sc.bell_note('D6', 3.0, 0.2), c('f2') + d('f2') - 0.3, 0.6)
# 8. 感悟 (g1-end): the song once more, slowly, on the piano; the erhu below it; resolve on G
t0 = c('g1')
sc.prog(t0 - 0.3, c('g2'), [C_, D_, Bm, Em], vel=0.45, arp_step=0.45, arp_vel=0.26)
sc.melody(t0, S1, sc.fit(t0, c('g2'), S1), 'piano', 0.5)
sc.prog(c('g2'), P['card'] + 0.4, [Am, D_, G_], vel=0.48, arp_step=0.45, arp_vel=0.26)
sc.melody(c('g2'), S2[6:] + [('D5', 2), ('G4', 4)], sc.fit(c('g2'), P['card'] + 0.4, S2[6:] + [('D5', 2), ('G4', 4)]), 'piano', 0.5)
sc.melody(t0, oct_(S1, -1), sc.fit(t0, c('g2'), S1), 'erhu', 0.3, 0.38)
sc.strings(P['card'] + 0.2, ['G2', 'D3', 'G3', 'B3'], END - P['card'], 0.4, attack=1.0, release=2.5)
sc.piano(P['card'] + 0.25, ['G1', 'G2', 'D3', 'B3', 'G4'], 4.0, 0.45, spread=0.06)
sc.melody(P['card'] + 1.4, [('D6', 1), ('B5', 1), ('A5', 1), ('G5', 2)], 0.55, 'bell', 0.4)
sc.write('assets/bgm.wav')
