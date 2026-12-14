# -*- coding: utf-8 -*-
"""Create (or refresh) a series folder: the shared tools every episode uses, series.json with the series name, and a check of
the machine. Episodes live inside it as epNN-slug/ and reach the tools as ../locked.py, ../_score.py and so on.
  python3 init_series.py <series_dir> [--name 像素诗词] [--seal 像素<br />诗词] [--prefix pixel-poems] [--tts /path/to/tts]
--tts points at an existing TTS folder (with .venv, models/mlx-indexTTS-2.0 and refs/); it is symlinked as <series>/tts.
Re-running on an existing series refreshes the tools and keeps series.json unless flags are given."""
import os, sys, json, shutil, subprocess, argparse, glob
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--name'); ap.add_argument('--seal'); ap.add_argument('--prefix'); ap.add_argument('--tts')
a = ap.parse_args(); D = os.path.abspath(a.dir); os.makedirs(D, exist_ok=True)
# shared tools: add the missing ones; a differing existing file is kept as <name>.bak before it is replaced
import filecmp
for f in os.listdir(os.path.join(SK, 'assets', 'series')):
    src, dst = os.path.join(SK, 'assets', 'series', f), os.path.join(D, f)
    if not os.path.isfile(src) or f.startswith('.'): continue        # skip __pycache__, .DS_Store
    if os.path.exists(dst) and not filecmp.cmp(src, dst, shallow=False):
        shutil.copy(dst, dst + '.bak'); print('  updated %s (old copy kept as %s.bak)' % (f, f))
    shutil.copy(src, dst)
for f in ('finish.sh', 'sheet.sh'): os.chmod(os.path.join(D, f), 0o755)
sp = os.path.join(D, 'series.json')
S = json.load(open(sp, encoding='utf-8')) if os.path.exists(sp) else {'name': '像素故事', 'seal': '像素<br />故事', 'prefix': 'pixel-story', 'hyperframes': 'hyperframes@0.8.168'}
for k in ('name', 'seal', 'prefix'):
    if getattr(a, k): S[k] = getattr(a, k)
json.dump(S, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if a.tts and not os.path.exists(os.path.join(D, 'tts')): os.symlink(os.path.abspath(a.tts), os.path.join(D, 'tts'))
print('series ready:', D, S)
# ---- machine check: report, don't fail ----
def ok(label, cond, hint=''): print(('  ok   ' if cond else '  MISSING ') + label + ('' if cond else '   -> ' + hint))
w = lambda c: shutil.which(c) is not None
T = os.path.join(D, 'tts')
ok('ffmpeg / ffprobe', w('ffmpeg') and w('ffprobe'), 'brew install ffmpeg')
ok('node / npx', w('node') and w('npx'), 'install Node 18+ (HyperFrames renders through npx)')
ok('whisper-cli', w('whisper-cli'), 'brew install whisper-cpp')
WM = [os.environ.get('WHISPER_MODEL', '')] + [h for p in ['~/.cache/whisper.cpp/*large-v3-turbo*.bin', '~/models/*large-v3-turbo*.bin', '/opt/homebrew/share/whisper-cpp/models/*large-v3-turbo*.bin', '~/.*/models/*large-v3-turbo*.bin', '~/Library/Application Support/*/models/*large-v3-turbo*.bin'] for h in glob.glob(os.path.expanduser(p))]
ok('whisper model', any(m and os.path.exists(os.path.expanduser(m)) for m in WM), 'download ggml-large-v3-turbo-q5_0.bin (huggingface.co/ggerganov/whisper.cpp) to ~/.cache/whisper.cpp/, or set WHISPER_MODEL')
ok('tts/.venv python', os.path.exists(os.path.join(T, '.venv', 'bin', 'python')), 'see references/setup.md (IndexTTS-2 on MLX)')
ok('tts/models/mlx-indexTTS-2.0', os.path.isdir(os.path.join(T, 'models', 'mlx-indexTTS-2.0')), 'see references/setup.md')
ok('tts/refs/*.wav (synthetic voices)', bool(glob.glob(os.path.join(T, 'refs', '*.wav'))), 'see references/setup.md')
ok('headless Chrome for covers', bool(glob.glob(os.path.expanduser('~/.cache/puppeteer/chrome-headless-shell/*/*/chrome-headless-shell')) or glob.glob(os.path.expanduser('~/.cache/hyperframes/chrome/*/*/*/chrome-headless-shell'))), 'appears after the first hyperframes render')
try:
    free = shutil.disk_usage(D).free / 1e9; ok('disk free %.1f GB' % free, free > 8, 'a render needs ~2-3 GB of frames; parallel episodes need more')
except Exception: pass
