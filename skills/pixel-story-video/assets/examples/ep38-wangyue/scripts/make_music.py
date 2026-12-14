# -*- coding: utf-8 -*-
"""Original score for 杜甫《望岳》 (no samples, no existing tune), built with ../_score.py. Soft, lilting, rising; no drums anywhere.
One theme, 'the mountain', in D major pentatonic, its head a climbing figure. The night climb (the hook): a music box over a slow
climbing arpeggio in B minor, a high pad like cold air. The sun jumps out: a rising glissando and strings opening into D major; the
photo and the line: the piano takes the theme. The match cut to 736: a falling zither glissando and the xiao. 洛阳's list: a hush,
the erhu, short and low. The road across 齐鲁: a walking zither and the xiao, light. At the foot, looking up: a held chord, one bell.
岱宗夫如何，齐鲁青未了: the theme broad on the xiao over open strings. 阴阳割昏晓: the chords alternate light and shade (G and E minor).
荡胸生曾云，决眦入归鸟: rising arpeggios like clouds, bell sparkles for the birds. 会当凌绝顶: the gentle swell of the piece, the theme
on erhu and piano an octave up, the zither sparkling. 望岳 (he never went up): the piano alone. The hard years: the erhu, tender, in
B minor. The poem climbing without him: the theme returns on the music box, then strings. Today again: the night's music box. The
感悟: the theme in major on piano and xiao, resolving on D. Writes assets/bgm.wav; scripts/make_sound.py sets its level under the voice."""
import json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, '..')
import numpy as np
from _score import Score
P = json.load(open('voice/placed.json', encoding='utf-8')); sc = Score(P['cue'], P['end'], seed=38); END = P['end']; CARD = P['card']
c, d, e = sc.c, sc.d, sc.e
F_ = lambda k, f: c(k) + d(k) * f
D, G, Bm, A, Em, Fm, Gs = ('D3', ['A3', 'D4', 'F#4']), ('G2', ['G3', 'B3', 'D4']), ('B2', ['B3', 'D4', 'F#4']), ('A2', ['A3', 'C#4', 'E4']), ('E3', ['E3', 'G3', 'B3']), ('F#2', ['F#3', 'A3', 'C#4']), ('G2', ['G3', 'A3', 'D4'])
oct_ = lambda ph, o: [(n[:-1] + str(int(n[-1]) + o) if n else None, b) for n, b in ph]
# the theme climbs (D E F# A B), rests on the top, comes down a little: a mountain in a phrase
TH = [('D4', 1), ('E4', 1), ('F#4', 1), ('A4', 1), ('B4', 2), ('A4', 1), ('B4', 1), ('D5', 1), ('E5', 1), ('F#5', 2), ('E5', 1), ('D5', 3)]
TM = [('B3', 1), ('C#4', 1), ('D4', 1), ('F#4', 1), ('G4', 2), ('F#4', 1), ('E4', 1), ('D4', 1), ('C#4', 1), ('D4', 2), ('C#4', 1), ('B3', 3)]
rng = np.random.default_rng(38)
def zither(t0, t1, notes, step, vel=0.24):
    bt, k = t0, 0
    while bt < t1 - 0.05:
        sc.put(sc.pluck_note(notes[k % len(notes)], 2.2, vel * (1.0 if k % len(notes) == 0 else 0.7), 0, 0.17), bt, 0.3 + 0.1 * (k % 5)); bt += step; k += 1
def sparkle(t0, t1, rate=0.5, vel=0.14, notes=('D6', 'E6', 'F#6', 'A6', 'B5', 'A5')):
    at = t0 + rng.uniform(0.1, 0.3)
    while at < t1 - 0.2:
        sc.put(sc.bell_note(str(rng.choice(notes)), 2.0, vel * rng.uniform(0.6, 1.0)), at, rng.uniform(0.25, 0.75)); at += rng.uniform(rate * 0.6, rate * 1.4)

# 1. the night climb (h1-h2): a slow climbing arpeggio in B minor, a cold high pad, a music box like the lamps on the steps
t0, t1 = 0.0, c('h3')
sc.strings(0.3, ['B2', 'F#3', 'D4', 'F#4'], t1 - 0.2, 0.2, attack=2.5, bright=0.3)
sc.arp(0.4, t1 - 0.3, ['B3', 'D4', 'F#4', 'A4', 'B4', 'D5'], 0.36, 0.2, 0.45)
sc.melody(1.0, oct_(TM[:7], 1), sc.fit(1.0, c('h2'), TM[:7] + [(None, 1)]), 'bell', 0.26, 0.6)
sc.melody(c('h2') + 0.2, oct_(TM[7:], 1), sc.fit(c('h2') + 0.2, t1 - 0.3, TM[7:]), 'bell', 0.24, 0.4)
# 2. the sun jumps out (h3): a rising glissando, strings open into D; the cheer
sc.gliss(c('h3') + 0.5, ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6'], 0.04, 0.34)
t0, t1 = c('h3'), c('h4')
sc.prog(t0, t1, [G, A, D], vel=0.42, arp_step=0.3, arp_vel=0.26, bright=0.6)
sc.melody(t0 + 0.8, oct_(TH[:5], 1), sc.fit(t0 + 0.8, t1, TH[:5] + [(None, 1)]), 'piano', 0.4, 0.6)
# the photo and the line (h4-h5): the piano takes the theme
t0, t1 = c('h4'), c('a1')
sc.prog(t0, t1, [D, Bm, G, A], vel=0.32, strings=True, arp_step=0.42, arp_vel=0.2, bright=0.45)
sc.melody(t0 + 0.2, TH, sc.fit(t0 + 0.2, t1 - 0.2, TH), 'piano', 0.4, 0.58)
# 3. the match cut (a1): a falling zither glissando, the xiao in the open air of 736
sc.gliss(c('a1') + 0.1, ['D6', 'B5', 'A5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'F#4', 'D4'], 0.05, 0.3)
t0, t1 = c('a1'), c('a2')
sc.strings(t0, ['D3', 'A3', 'D4', 'F#4'], t1 - t0 + 0.3, 0.24, attack=1.2, bright=0.4)
sc.melody(t0 + 0.8, TH[:5], sc.fit(t0 + 0.8, t1 - 0.1, TH[:5] + [(None, 1)]), 'xiao', 0.4, 0.62)
# 4. 洛阳's list (a2): a hush, the erhu short and low
t0, t1 = c('a2'), c('a3')
sc.prog(t0, t1, [Bm, G, Em, Fm], vel=0.28, arp_step=None, bright=0.3)
sc.melody(F_('a2', 0.5), [('F#4', 1), ('E4', 1), ('D4', 1), ('C#4', 2)], sc.fit(F_('a2', 0.5), t1, [(None, 5)]), 'erhu', 0.38, 0.42)
# 5. the road across 齐鲁 (a3): a walking zither, the xiao light
t0, t1 = c('a3'), c('a4')
zither(t0, t1, ['D4', 'A4', 'F#4', 'A4', 'B4', 'A4', 'E4', 'A4'], 0.3, 0.22)
sc.prog(t0, t1, [D, G, A, D], vel=0.3, bright=0.45)
sc.melody(t0 + 0.2, TH, sc.fit(t0 + 0.2, t1 - 0.1, TH), 'xiao', 0.42, 0.6)
# 6. at the foot, looking up (a4): a held chord, one bell high up
t0, t1 = c('a4'), c('p1')
sc.strings(t0, ['G2', 'D3', 'A3', 'B3', 'E4'], t1 - t0 + 0.4, 0.26, attack=1.0, bright=0.35)
sc.melody(F_('a4', 0.6), [('A5', 1), ('D6', 2)], 0.5, 'bell', 0.3)
# 7. 岱宗夫如何，齐鲁青未了 (p1-b1): the theme broad on the xiao over open strings and flowing piano
t0, t1 = c('p1'), c('p3')
sc.prog(t0, t1, [D, G, D, A, D, Bm, G, A], vel=0.4, arp_step=0.34, arp_vel=0.22, bright=0.5)
sc.strings(t0, ['D2', 'A2'], t1 - t0, 0.2, attack=1.5, bright=0.3)
sc.melody(t0 + 0.05, TH, sc.fit(t0 + 0.05, c('b1') + 0.5, TH), 'xiao', 0.46, 0.6)
sc.melody(c('b1') + 0.6, oct_(TH[6:], -1), sc.fit(c('b1') + 0.6, t1 - 0.2, TH[6:]), 'piano', 0.34, 0.5)
# 8. 造化钟神秀，阴阳割昏晓 (p3-b2): light and shade: the chords alternate G and E minor; the piano answers the erhu
t0, t1 = c('p3'), c('p5')
sc.prog(t0, t1, [G, Em, G, Em, D, Bm, G, A], vel=0.38, arp_step=0.4, arp_vel=0.2, bright=0.45)
sc.melody(t0 + 0.1, TH[:6], sc.fit(t0 + 0.1, c('b2'), TH[:6]), 'erhu', 0.42, 0.42)
sc.melody(c('b2') + 0.2, oct_(TH[6:], 0), sc.fit(c('b2') + 0.2, t1 - 0.2, TH[6:]), 'piano', 0.36, 0.6)
# 9. 荡胸生曾云，决眦入归鸟 (p5-b3): rising arpeggios like clouds welling up; bells for the birds
t0, t1 = c('p5'), c('p7')
sc.prog(t0, t1, [D, G, Bm, A, G, D, A, A], vel=0.36, arp_step=0.24, arp_vel=0.2, bright=0.5)
sparkle(c('p6'), t1 - 0.4, 0.5, 0.13)
sc.melody(t0 + 0.1, TH[:6], sc.fit(t0 + 0.1, c('b3'), TH[:6]), 'xiao', 0.42, 0.6)
# 10. 会当凌绝顶，一览众山小 (p7-c1): a rising glissando and the gentle swell: the theme on erhu and piano an octave up, the zither sparkling
sc.gliss(c('p7') - 0.4, ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6'], 0.035, 0.36)
t0, t1 = c('p7'), c('c2')
sc.prog(t0, t1, [G, A, D, Bm, G, A, D, D], vel=0.5, arp_step=0.28, arp_vel=0.3, bright=0.6)
sc.melody(t0 + 0.05, TH, sc.fit(t0 + 0.05, t1 - 0.2, TH), 'erhu', 0.48, 0.42)
sc.melody(t0 + 0.05, oct_(TH, 1), sc.fit(t0 + 0.05, t1 - 0.2, TH), 'piano', 0.4, 0.6)
zither(t0 + 0.3, t1, ['D5', 'A5', 'F#5', 'A5'], 0.22, 0.13)
# 11. 望岳: he never went up (c2-c3): the piano alone, then the xiao's head of the theme, unfinished
t0, t1 = c('c2'), c('d1')
sc.strings(t0, ['D3', 'A3', 'F#4'], t1 - t0 + 0.3, 0.2, attack=1.2)
sc.melody(t0 + 0.3, TH[:6], sc.fit(t0 + 0.3, c('c3'), TH[:6] + [(None, 2)]), 'piano', 0.38, 0.6)
sc.melody(c('c3') + 0.2, TH[:4] + [('B4', 3)], sc.fit(c('c3') + 0.2, t1 - 0.2, TH[:4] + [('B4', 3)]), 'xiao', 0.4, 0.6)
# 12. the hard years (d1-d2): the erhu, tender, in B minor; a low cello under the flight
t0, t1 = c('d1'), c('d3')
sc.prog(t0, t1, [Bm, G, D, A, Bm, G, Em, Fm], vel=0.32, arp_step=0.48, arp_vel=0.18, bright=0.35)
sc.melody(t0 + 0.1, TM, sc.fit(t0 + 0.1, t1 - 0.2, TM), 'erhu', 0.46, 0.42)
for k in range(int(d('d2') * 0.2 / 0.6)): sc.put(sc.cello_note('B1' if k % 2 == 0 else 'F#2', 0.6, 0.3), F_('d2', 0.22) + k * 0.6, 0.5, dry=True)
# 13. the poem climbs without him (d3), the summit through the centuries (e1): the theme on the music box, then strings and xiao
t0, t1 = c('d3'), c('e1')
sc.strings(t0, ['D3', 'A3', 'D4', 'F#4'], t1 - t0 + 0.2, 0.24, attack=1.0)
sc.melody(t0 + 0.2, oct_(TH, 1), sc.fit(t0 + 0.2, t1, TH), 'bell', 0.3, 0.6)
t0, t1 = c('e1'), c('f1')
sc.prog(t0, t1, [G, A, D, D], vel=0.4, arp_step=0.32, arp_vel=0.22, bright=0.55)
sc.melody(t0 + 0.1, TH[6:], sc.fit(t0 + 0.1, t1 - 0.1, TH[6:]), 'xiao', 0.44, 0.6)
# 14. today again (f1): the night's music box over the climbing arpeggio
t0, t1 = c('f1'), c('g1')
sc.strings(t0, ['B2', 'F#3', 'D4'], t1 - t0 + 0.2, 0.18, attack=1.5, bright=0.3)
sc.arp(t0 + 0.1, t1 - 0.2, ['B3', 'D4', 'F#4', 'A4', 'B4', 'D5'], 0.36, 0.18, 0.45)
sc.melody(t0 + 0.4, oct_(TM[:7], 1), sc.fit(t0 + 0.4, t1 - 0.2, TM[:7]), 'bell', 0.24, 0.6)
# 15. 感悟 (g1-end): the theme in major on the piano, the xiao answering; sparkle as the sun comes up; resolving on D
t0 = c('g1')
sc.prog(t0 - 0.3, CARD + 0.4, [G, A, D, Bm, G, A, D], vel=0.4, arp_step=0.4, arp_vel=0.22, bright=0.5)
sc.melody(t0, TH, sc.fit(t0, CARD + 0.4, TH), 'piano', 0.46)
sc.melody(c('g2') + 0.3, oct_(TH[6:], -1), sc.fit(c('g2') + 0.3, CARD + 0.4, TH[6:]), 'xiao', 0.34, 0.5)
sparkle(c('g2') + 1.0, CARD + 0.5, 0.55, 0.12)
sc.strings(CARD + 0.3, ['D3', 'A3', 'D4', 'F#4'], END - CARD, 0.34, attack=1.0, release=2.5)
sc.piano(CARD + 0.35, ['D2', 'D3', 'A3', 'F#4', 'D5'], 4.0, 0.38, spread=0.07)
sc.melody(CARD + 1.4, [('A5', 1), ('F#5', 1), ('E5', 1), ('D5', 2)], 0.55, 'bell', 0.32)
sc.write('assets/bgm.wav')
