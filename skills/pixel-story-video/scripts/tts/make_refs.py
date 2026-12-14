# synthetic reference clips (Kokoro, Apache-2.0): the cloned timbre belongs to no real person
import os, glob, soundfile as sf
from kokoro_onnx import Kokoro
from misaki import zh
base = os.path.expanduser('~/.cache/hyperframes/tts')
k = Kokoro(glob.glob(base + '/models/*.onnx')[0], glob.glob(base + '/voices/*.bin')[0])
g2p = zh.ZHG2P()
TEXT = '夜深了，江面上起了一层薄雾，远处的灯火一盏一盏地暗了下去。'
r = g2p(TEXT); ph = r[0] if isinstance(r, tuple) else r
for v in sorted(x for x in k.get_voices() if x.startswith('zm_') or x.startswith('zf_')):
    a, sr = k.create(ph, voice=v, speed=0.92, is_phonemes=True)
    sf.write(f'refs/{v}.wav', a, sr); print(v, round(len(a) / sr, 2))
open('refs/text.txt', 'w', encoding='utf-8').write(TEXT)
