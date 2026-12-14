# -*- coding: utf-8 -*-
"""Assemble index.html from src/ and episode.json: place the narration on a time grid, cut subtitles, type the 原文 lines,
the hook text, the place tags, the closing 感悟 card and the end card.
With --audio it also writes the score (scripts/make_music.py) and the mix (scripts/make_sound.py) into assets/mix.wav;
run it with the TTS venv python then, because make_sound needs soundfile.
Until voice/timings.json exists the phrase lengths are estimated, so the picture can be worked on before the voice."""
import json, os, sys, math, subprocess, re
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(HERE, '..'))
E = json.load(open('episode.json', encoding='utf-8'))
SER = json.load(open('../series.json', encoding='utf-8')) if os.path.exists('../series.json') else {'name': '像素故事', 'seal': '像素<br />故事'}
LINES = json.load(open('scripts/narration.json', encoding='utf-8'))
tim = {x['id']: x for x in json.load(open('voice/timings.json', encoding='utf-8'))} if os.path.exists('voice/timings.json') else {}
GRID = 0.1
cue = {}; subs = []; t = 0.2
for pid, text, gap, kind, *_ in LINES:
    n = sum(1 for ch in text if '一' <= ch <= '鿿')
    dur = tim[pid]['dur'] if pid in tim else round(n * (0.36 if kind == 'p' else 0.24 if kind == 'g' else 0.2) + 0.25, 2)
    if not (pid in tim and tim[pid].get('join')): t = math.ceil(t / GRID - 1e-6) * GRID      # phrases cut from one spoken sentence stay glued together
    cue[pid] = [round(t, 3), dur]
    if kind == 'n': subs.append([round(t, 2), round(t + dur + 0.15, 2), text.rstrip('。，！：')])
    nxt = LINES[[x[0] for x in LINES].index(pid) + 1][0] if pid != LINES[-1][0] else None
    t += dur + (0 if nxt in tim and tim[nxt].get('join') else gap)
for i in range(len(subs) - 1): subs[i][1] = min(subs[i][1], subs[i + 1][0] - 0.02)
CARD = math.ceil(t / 0.5) * 0.5; END = CARD + 5.0
c = lambda k: cue[k][0]
narr = {'cue': cue, 'card': CARD, 'end': END}
os.makedirs('voice', exist_ok=True)
json.dump({'subs': subs, **narr}, open('voice/placed.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

POEM = [p[0] for p in E.get('poem', [])]          # the 原文 lines (a poem, or the classical source text of a story); may be empty
NP = len(POEM)
sec = '      <section class="clip %s" %sdata-start="%s" data-duration="%s" data-track-index="%d">%s</section>'
subs_html = '\n'.join(sec % ('sub', '', a, round(b - a, 2), 3, '<span class="ol">%s</span>' % s) for a, b, s in subs)
poems_html = '\n'.join(sec % ('poem', 'data-id="p%d" ' % (i + 1), c('p%d' % (i + 1)), round(cue['p%d' % (i + 1)][1] + 0.4, 2), 2, '<div class="ol">%s</div>' % ''.join('<i>%s</i>' % ch for ch in POEM[i])) for i in range(NP))
def tag(a, b, text, x, y): return sec % ('tag', '', round(a, 2), round(b - a, 2), 2, '<span style="left:%dpx;top:%dpx">%s</span>' % (x, y, text))
# place / name tags: [from_id, to_id, text, x, y] in 1920x1080 coordinates
tags_html = '\n'.join(tag(c(a) + 0.3, c(b) - 0.05, text, x, y) for a, b, text, x, y in E.get('tags', []))
def big(a, b, text, top, size, color, d=0.3, now=False, ol=True): return '      <section class="clip big" data-start="%s" data-duration="%s" data-track-index="1"><div class="%s%s" data-d="%s" style="top:%dpx;font-size:%dpx;line-height:%dpx;color:%s;letter-spacing:%dpx">%s</div></section>' % (round(a, 2), round(b - a, 2), 'ol' if ol else 'plain', ' now' if now else '', d, top, size, size, color, size // 12, ''.join('<i>%s</i>' % ch for ch in text))
# the hook text: two short lines over the first shot, gone when the second narration phrase starts
HOOK = E.get('hook', [])
second = LINES[1][0] if len(LINES) > 1 else LINES[0][0]
big_html = '\n'.join([big(0, c(second) - 0.03, HOOK[0], 60, 120, '#ffe08a', now=True)] if HOOK else [])
if len(HOOK) > 1: big_html += '\n' + big(1.0, c(second) - 0.03, HOOK[1], 204, 120 if len(HOOK[1]) <= 14 else 96, '#f4ecd0', d=0)
def wrap(s):
    # a line longer than the screen breaks at the comma nearest its middle
    if len(s) <= 20: return ''.join('<i>%s</i>' % ch for ch in s)
    k = min((i for i, ch in enumerate(s) if ch in '，；。'), key=lambda i: abs(i - len(s) / 2), default=len(s) // 2)
    return ''.join('<i>%s</i>' % ch for ch in s[:k + 1]) + '<br>' + ''.join('<i>%s</i>' % ch for ch in s[k + 1:])
# the 感悟 card: a label, then the closing lines typed in as they are spoken; they stay up until the end card
G = [x for x in LINES if x[3] == 'g']
def wis_lines():
    out, top = [], 396 if all(len(g[1]) <= 21 for g in G) else 360       # a wrapped line takes two rows: stack by actual height
    for g in G:
        s = g[1].rstrip('。'); out.append('<div class="ln ol" data-id="%s" style="top:%dpx">%s</div>' % (g[0], top, wrap(s))); top += (84 if len(s) <= 20 else 168) + 72
    return ''.join(out)
wis_html = sec % ('wis', '', c(G[0][0]) - 0.3, round(CARD - c(G[0][0]) + 0.3, 2), 2, '<div class="lab ol">感悟</div>' + wis_lines()) if G else ''
# end card: the 原文 in vertical columns, right to left, one column per line, punctuation dropped.
# Up to 12 lines: one row. More (a long ci or fu): two rows of narrower columns.
COLS = [re.sub(r'[^一-鿿]', '', p) for p in POEM]
cols = ''
if NP:
    if NP <= 12:
        SP = 112 if NP <= 8 else 90
        CS = 64 if NP > 8 else 72 if max(map(len, COLS)) > 7 else 84
        place = [(1120 - i * SP, 132) for i in range(NP)]
    else:
        # two rows must fit between the top (96) and the series line (952): 2 rows of maxlen characters plus a 60 px gap
        per = math.ceil(NP / 2); SP = min(90, 1100 // per); ML = max(map(len, COLS))
        CS = max(32, min(60, SP - 20, (952 - 96 - 60 - 24) // (2 * ML) - 8))
        place = [(1120 - (i % per) * SP, 96 + (i // per) * (ML * (CS + 8) + 60)) for i in range(NP)]
    cols = '\n'.join('        <div class="col ol" style="left:%dpx;top:%dpx;width:%dpx;font-size:%dpx;line-height:%dpx">%s</div>' % (x, y, CS, CS, CS + 8, ''.join('<i>%s</i>' % ch for ch in COLS[i])) for i, (x, y) in enumerate(place))
# title and author on the end card: a vertical column right of the 原文; a long title gets smaller and the author moves left of it
TITLE, BY = E['title'], E.get('by', '')
n = len(TITLE)
if n <= 6:
    ttl_style = ''; by_style = 'top:%dpx' % (600 if n <= 4 else 132 + n * 84 + 36)
else:
    ttl_style = 'left:1290px;width:60px;font-size:60px;line-height:68px'
    by_style = 'left:1222px;top:%dpx' % max(132, 132 + n * 68 - 56 * len(BY))
js = ''.join(open('src/' + f, encoding='utf-8').read() + '\n' for f in ['engine.js', 'world.js', 'scenes.js', 'main.js'])
html = open('src/shell.html', encoding='utf-8').read()
for k, v in {'/*END*/': '%g' % END, '/*CARD*/': '%g' % CARD, '/*CARDD*/': '%g' % (END - CARD), '/*BIG*/': big_html + '\n' + wis_html, '/*POEMS*/': poems_html,
             '/*TAGS*/': tags_html, '/*SUBS*/': subs_html, '/*CARDCOLS*/': cols, '/*NARR*/': json.dumps(narr), '/*JS*/': js,
             '/*TITLE*/': TITLE, '/*BY*/': BY, '/*TTLSTYLE*/': ttl_style, '/*BYSTYLE*/': by_style, '/*SEAL*/': SER.get('seal', '像素<br />故事'), '/*SERIES*/': SER.get('name', '像素故事')}.items():
    html = html.replace(k, v)
_n = [0]
def _id(m):
    _n[0] += 1; return '<section id="c%d" class="clip %s"' % (_n[0], m.group(1))
html = re.sub(r'<section class="clip (sub|poem|tag|big|wis)"', _id, html).replace('<section class="clip" data-start="0"', '<section id="stage" class="clip" data-start="0"')
open('index.html', 'w', encoding='utf-8').write(html)
print('built index.html: end %.1f card %.1f, %d subtitles, voice %s' % (END, CARD, len(subs), 'real' if tim else 'ESTIMATED'))
if '--audio' in sys.argv:
    subprocess.run([sys.executable, 'scripts/make_music.py'], check=True)
    subprocess.run([sys.executable, 'scripts/make_sound.py'], check=True)
