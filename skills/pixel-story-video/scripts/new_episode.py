# -*- coding: utf-8 -*-
"""Scaffold one episode from a spec, inside a series folder made by init_series.py.
  python3 new_episode.py <series_dir> <spec.json> [--force]
The spec (see references/spec.md for every field):
  {"n": 41, "slug": "wangyue", "title": "望岳", "by": "唐·杜甫", "hook": ["半夜爬泰山", "只为看日出"],
   "fix": [["扶", "夫"]], "tags": [["a2", "a3", "洛阳", 300, 200]],
   "poem": [["岱宗夫如何", "岱宗，扶如何？", "？"], ...],          # 原文 lines: [shown, spoken, end punctuation]; may be []
   "lines": [["h1", "每年夏天的夜里……", "n"], ["p1", "", "pw"], ..., ["g1", "……", "g"], ["g2", "……", "g"]]}
It validates the script, writes <series>/epNN-slug/ from the template (engine, shell, build, voice, sound and music scripts,
placeholder scenes), episode.json, scripts/narration.json (phrases + gaps) and scripts/groups.json (sentence groups for the
voice, with emotion, strength and speed). Then build once with estimated timings so the folder is immediately previewable."""
import os, re, sys, json, shutil, subprocess
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TPL = os.path.join(SK, 'assets', 'template')
# emotion presets: (IndexTTS-2 emotion mix, strength, speed). n neutral, w warm, j joyful, s surprised, l low, d sad, a stern,
# h heroic, g the 感悟 (slow, calm); p* are for 原文 lines, recited slower.
EMO = {
    'n': ('calm:0.8,melancholic:0.2', 0.5, 1.0), 'w': ('calm:0.6,happy:0.4', 0.5, 1.0), 'j': ('happy:0.6,calm:0.4', 0.6, 1.0),
    's': ('calm:0.6,surprised:0.4', 0.55, 1.0), 'l': ('melancholic:0.6,calm:0.4', 0.55, 0.96), 'd': ('sad:0.5,melancholic:0.5', 0.65, 0.94),
    'a': ('angry:0.4,calm:0.6', 0.6, 0.98), 'h': ('happy:0.45,angry:0.2,calm:0.35', 0.6, 1.0),
    'g': ('calm:0.7,melancholic:0.2,happy:0.1', 0.55, 0.9),
    'pl': ('melancholic:0.6,calm:0.4', 0.65, 0.82), 'pd': ('sad:0.6,melancholic:0.4', 0.8, 0.78), 'pw': ('calm:0.6,happy:0.2,melancholic:0.2', 0.65, 0.82),
    'pj': ('happy:0.5,calm:0.5', 0.65, 0.82), 'ph': ('happy:0.45,calm:0.4,surprised:0.15', 0.7, 0.84),
}
args = [x for x in sys.argv[1:] if not x.startswith('--')]
if len(args) != 2: sys.exit(__doc__)
SER, SPEC = os.path.abspath(args[0]), args[1]
E = json.load(open(SPEC, encoding='utf-8'))
han = lambda s: re.sub(r'[^一-鿿]', '', s)
# ---------- validate: everything here was a real mistake once ----------
errs = []
L = [list(x) for x in E['lines']]; ids = [x[0] for x in L]
if len(set(ids)) != len(ids): errs.append('duplicate ids')
poem = E.get('poem', [])
pids = [i for i in ids if re.fullmatch(r'p\d+', i)]
if pids != ['p%d' % (k + 1) for k in range(len(poem))]: errs.append('原文 ids must be p1..p%d in order, one per poem line (got %s)' % (len(poem), pids))
if not ids or ids[0][0] != 'h': errs.append('the first phrase should be the hook (h1)')
G = [i for i in ids if i[0] == 'g']
if len(G) < 1 or ids[-len(G):] != G: errs.append('the 感悟 lines (g1, g2) must come last')
for pid, text, emo in L:
    if emo not in EMO: errs.append('%s: unknown emotion %r (use %s)' % (pid, emo, ', '.join(EMO)))
    shown = text.rstrip('。，！：')      # the subtitle drops the final mark
    if pid[0] != 'p' and len(shown) > 34: errs.append('%s is %d characters on screen: split it into two ids (a4, a4b) so the subtitle fits one line' % (pid, len(shown)))
    if pid[0] != 'p' and not text: errs.append('%s has no text' % pid)
    for a, b in E.get('fix', []):
        if pid[0] != 'p' and a in text: errs.append('%s contains the stand-in %r: the voice check maps %r back to %r everywhere, so reword it' % (pid, a, a, b))
    if re.search(r'第[一二三四五六七八九十百\d]+(首|期|集)', text): errs.append('%s mentions an episode number: episodes are published out of order' % pid)
for i, p in enumerate(poem):
    if len(p) != 3 or han(p[0]) == '' or p[2] not in '，。？！；': errs.append('poem line %d should be [shown, spoken, end punctuation]' % (i + 1))
for t in E.get('tags', []):
    if t[0] not in ids or t[1] not in ids: errs.append('tag %s refers to an unknown id' % t)
if re.search(r'第.+首', E['title']): errs.append('no episode number in the title')
if errs: sys.exit('spec problems:\n  ' + '\n  '.join(errs))
# ---------- write the episode ----------
d = os.path.join(SER, 'ep%02d-%s' % (E['n'], E['slug']))
if os.path.exists(os.path.join(d, 'episode.json')) and '--force' not in sys.argv: sys.exit('exists (use --force to overwrite the scaffold, src/ is kept): ' + d)
fresh = not os.path.exists(os.path.join(d, 'src', 'scenes.js'))
for sub in ('src', 'scripts', 'voice', 'assets', 'output'): os.makedirs(os.path.join(d, sub), exist_ok=True)
for f in ('hyperframes.json', 'package.json'): shutil.copy(os.path.join(TPL, f), d)
shutil.copytree(os.path.join(TPL, 'assets', 'fonts'), os.path.join(d, 'assets', 'fonts'), dirs_exist_ok=True)
for f in ('engine.js', 'shell.html'): shutil.copy(os.path.join(TPL, 'src', f), os.path.join(d, 'src', f))
for f in ('build.py', 'gen_voice_v2.py'): shutil.copy(os.path.join(TPL, 'scripts', f), os.path.join(d, 'scripts', f))
for f in ('world.js', 'scenes.js', 'main.js'):          # authored per episode: never overwrite
    if not os.path.exists(os.path.join(d, 'src', f)): shutil.copy(os.path.join(TPL, 'src', f), os.path.join(d, 'src', f))
for f in ('make_music.py', 'make_sound.py'):
    if not os.path.exists(os.path.join(d, 'scripts', f)): shutil.copy(os.path.join(TPL, 'scripts', f), os.path.join(d, 'scripts', f))
S = json.load(open(os.path.join(SER, 'series.json'), encoding='utf-8')) if os.path.exists(os.path.join(SER, 'series.json')) else {}
pid_ = '%s-ep%02d' % (S.get('prefix', 'pixel-story'), E['n'])
json.dump({'id': pid_, 'name': pid_, 'createdAt': '2026-01-01T00:00:00.000Z'}, open(os.path.join(d, 'meta.json'), 'w'))
P = {'p%d' % (i + 1): x for i, x in enumerate(poem)}
narr = []
for k, (pid, text, emo) in enumerate(L):
    kind = 'p' if pid in P else 'g' if pid[0] == 'g' else 'n'
    if kind == 'p': text = P[pid][0] + P[pid][2]
    nxt = L[k + 1][0] if k + 1 < len(L) else None
    # pauses after a phrase: a comma glues it to the next one, a section change breathes, the 感悟 gets room
    gap = (0.6 if text[-1] in '。？！' else 0.4) if kind == 'p' else 0.6 if k == len(L) - 1 else 0.9 if kind == 'g' or (nxt or ' ')[0] == 'g' else \
        0.05 if text[-1] in '，：' else 0.3 if (nxt and nxt[0] != pid[0]) else 0.2
    row = [pid, text, gap, kind]
    if kind == 'p': row.append(P[pid][1])
    narr.append(row); L[k] = [pid, text, emo]
# voice groups: a phrase ending in a comma is spoken in one breath with the next (up to three phrases), then cut at the pause
groups = []; i = 0
while i < len(L):
    gi = [L[i][0]]; emo = L[i][2]
    while L[i][0][0] not in 'pg' and L[i][1][-1] in '，：' and i + 1 < len(L) and L[i + 1][0][0] not in 'pg' and len(gi) < 3: i += 1; gi.append(L[i][0]); emo = L[i][2]
    groups.append([gi, *EMO[emo]]); i += 1
E['lines'] = L
json.dump(E, open(os.path.join(d, 'episode.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(d, 'scripts', 'narration.json'), 'w', encoding='utf-8').write('[\n' + ',\n'.join(' ' + json.dumps(r, ensure_ascii=False) for r in narr) + '\n]\n')
open(os.path.join(d, 'scripts', 'groups.json'), 'w', encoding='utf-8').write('[\n' + ',\n'.join(' ' + json.dumps(g, ensure_ascii=False) for g in groups) + '\n]\n')
subprocess.run([sys.executable, os.path.join(d, 'scripts', 'build.py')], check=True)
print('scaffolded %s: %d phrases, %d voice groups, %d characters of narration%s' % (d, len(L), len(groups), sum(len(han(x[1])) for x in narr), '' if fresh else ' (src/ kept)'))
