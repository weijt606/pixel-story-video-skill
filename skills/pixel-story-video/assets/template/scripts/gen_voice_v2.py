# -*- coding: utf-8 -*-
"""Narration with IndexTTS-2 on MLX, with emotion control. Two things make it sound less like a machine:
  * whole sentences are spoken in one breath and only then cut at the pause into the phrases the picture is cut on;
  * every sentence gets its own emotion mix, and the 原文 lines are recited slower, with their pauses.
The reference timbre is a synthetic clip (<series>/tts/refs): no real person's voice is cloned.
Each sentence is transcribed back with Whisper and compared by pinyin; a misread one is redone with another seed (up to 6 tries).
Sentence groups and emotions come from scripts/groups.json, polyphone stand-ins from episode.json "fix".
Run from the episode folder (through the gpu lock when several episodes are built at once):
  python3 ../locked.py gpu ../tts/.venv/bin/python scripts/gen_voice_v2.py [ref_name] [only_first_id,...]"""
import os, sys, json, re, subprocess
os.environ.setdefault('HF_HUB_OFFLINE', '1')
import numpy as np, soundfile as sf
from pypinyin import lazy_pinyin
from mlx_indextts.generate_v2 import IndexTTSv2
HERE = os.path.dirname(os.path.abspath(__file__)); EP = os.path.abspath(os.path.join(HERE, '..'))
TTS = os.environ.get('PIXEL_TTS_DIR', os.path.abspath(os.path.join(EP, '..', 'tts')))
E = json.load(open(os.path.join(EP, 'episode.json'), encoding='utf-8'))
REF = os.path.join(TTS, 'refs', (sys.argv[1] if len(sys.argv) > 1 else E.get('voice', 'zm_yunjian')) + '.wav')
ONLY = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
OUT = os.path.join(EP, os.environ.get('VOICE_DIR', 'voice')); os.makedirs(OUT, exist_ok=True); TMP = os.path.join(OUT, '_chk.wav'); RAW = os.path.join(OUT, '_raw.wav')
NARR = json.load(open(os.path.join(HERE, 'narration.json'), encoding='utf-8'))
LINES = {x[0]: x for x in NARR}; ORDER = [x[0] for x in NARR]
GROUPS = [tuple(g) for g in json.load(open(os.path.join(HERE, 'groups.json'), encoding='utf-8'))]     # [ids, emotion mix, strength, speed]
assert [i for g in GROUPS for i in g[0]] == ORDER, 'groups.json does not cover narration.json in order'
FIX = [tuple(x) for x in E.get('fix', [])]          # (stand-in spoken, original written): the check maps what Whisper hears back
def _whisper_model():
    """WHISPER_MODEL wins; otherwise the usual places a large-v3-turbo ggml model ends up"""
    import glob
    if os.environ.get('WHISPER_MODEL'): return os.path.expanduser(os.environ['WHISPER_MODEL'])
    for pat in ['~/.cache/whisper.cpp/*large-v3-turbo*.bin', '~/models/*large-v3-turbo*.bin', '/opt/homebrew/share/whisper-cpp/models/*large-v3-turbo*.bin',
                '~/.*/models/*large-v3-turbo*.bin', '~/Library/Application Support/*/models/*large-v3-turbo*.bin']:
        hits = sorted(glob.glob(os.path.expanduser(pat)))
        if hits: return hits[0]
    return os.path.expanduser('~/.cache/whisper.cpp/ggml-large-v3-turbo-q5_0.bin')
WH = ['whisper-cli', '-m', _whisper_model(), '-l', 'zh', '-np', '-nt', '-f']
han = lambda s: re.sub(r'[^一-鿿]', '', s)
def num2han(m):
    n = int(m.group(0)); D = '零一二三四五六七八九'
    if n < 10: return D[n]
    if n >= 10000 or len(m.group(0)) == 4 and 1000 <= n <= 2100: return ''.join(D[int(ch)] for ch in m.group(0))   # years are read digit by digit
    out = ''
    for v, u in ((1000, '千'), (100, '百'), (10, '十')):
        q = n // v % 10
        if q: out += ('' if (v == 10 and n < 20 and not out) else D[q]) + u
        elif out and n % v: out += '零'
    if n % 10: out += D[n % 10]
    return re.sub('零+', '零', out).rstrip('零')
def key(s):
    """compare by pinyin without tones; inline pinyin in the spoken text (liao3) counts as that syllable"""
    s = re.sub(r'[0-9]+', num2han, s).replace('地', '的').replace('得', '的')
    for a, b in FIX: s = s.replace(a, b)
    out = []
    for tok in re.findall(r'[一-鿿]|[a-z]+[1-5]', s):
        out.append(tok[:-1] if tok[-1].isdigit() else lazy_pinyin(tok)[0])
    return ''.join(out)
def hear(a, sr):
    sf.write(RAW, a, sr); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', RAW, '-ar', '16000', '-ac', '1', TMP], check=True)
    return subprocess.run(WH + [TMP], capture_output=True, text=True).stdout.replace('\n', '').strip()
def cut_points(a, sr, texts):
    """find the pause between phrases: the quietest 60 ms near where the character count says the comma falls"""
    hop = int(0.01 * sr); env = np.array([np.sqrt(np.mean(a[i:i + hop * 6] ** 2)) for i in range(0, len(a) - hop * 6, hop)])
    n = [max(1, len(han(t))) for t in texts]; cuts = []; acc = 0
    for k in range(len(texts) - 1):
        acc += n[k]; mid = acc / sum(n) * len(env); lo = int(max(cuts[-1] / hop + 20 if cuts else 10, mid - 45)); hi = int(min(len(env) - 10, mid + 45))
        idx = np.arange(lo, hi); cuts.append((int(idx[np.argmin(env[lo:hi] / env.max() + 0.25 * np.abs(idx - mid) / 45)]) + 3) * hop)
    return cuts

tts = IndexTTSv2(os.path.join(TTS, 'models', 'mlx-indexTTS-2.0'))
tpath = os.path.join(OUT, 'timings.json')
old = {x['id']: x for x in json.load(open(tpath, encoding='utf-8'))} if ONLY and os.path.exists(tpath) else {}
rep = []
for gi, (ids, emo, alpha, speed) in enumerate(GROUPS):
    if ONLY and ids[0] not in ONLY:
        rep += [old[i] for i in ids if i in old]; continue
    said = [(LINES[i][4] if len(LINES[i]) > 4 else LINES[i][1]) for i in ids]; text = ''.join(said); best = None
    for attempt in range(6):
        tts.generate(text=text, reference_audio=REF, output_path=RAW, emotion=emo, emo_alpha=alpha, speed=speed, seed=300 + gi * 13 + attempt * 101)
        a, sr = sf.read(RAW)
        if a.ndim > 1: a = a.mean(axis=1)
        nz = np.where(np.abs(a) > 0.02 * np.abs(a).max())[0]; a = a[max(nz[0] - int(0.02 * sr), 0): nz[-1] + int(0.1 * sr)]
        a = a * min(0.11 / max(np.sqrt(np.mean(a ** 2)), 1e-6), 0.9 / max(np.abs(a).max(), 1e-6))
        fade = int(0.008 * sr); a[:fade] *= np.linspace(0, 1, fade); a[-fade:] *= np.linspace(1, 0, fade)
        heard = hear(a, sr); cps = len(han(text)) / (len(a) / sr)
        good = key(heard) == key(text) and 1.4 < cps < 7.5
        if best is None or good: best = (a.copy(), heard, good)
        if good: break
    a, heard, good = best; cuts = [0] + cut_points(a, sr, said) + [len(a)]
    for k, pid in enumerate(ids):
        seg = a[cuts[k]:cuts[k + 1]].copy(); f2 = int(0.004 * sr)
        if k > 0: seg[:f2] *= np.linspace(0, 1, f2)
        if k < len(ids) - 1: seg[-f2:] *= np.linspace(1, 0, f2)
        sf.write(os.path.join(OUT, pid + '.wav'), seg, sr)
        rep.append({'id': pid, 'text': LINES[pid][1], 'dur': round(len(seg) / sr, 3), 'gap': LINES[pid][2], 'join': k > 0, 'heard': heard if k == 0 else '', 'ok': good})
    print('+'.join(ids), [round((cuts[k + 1] - cuts[k]) / sr, 2) for k in range(len(ids))], 'OK ' if good else 'BAD', attempt, '|', text, '|', heard, flush=True)
for f in (TMP, RAW):
    if os.path.exists(f): os.remove(f)
if ONLY:   # keep the original order when only some lines were redone
    pos = {i: k for k, i in enumerate(ORDER)}; rep.sort(key=lambda x: pos[x['id']])
json.dump(rep, open(tpath, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('speech total', round(sum(x['dur'] for x in rep), 1), ' bad:', [x['id'] for x in rep if not x.get('ok', True)])
