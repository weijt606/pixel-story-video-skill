# -*- coding: utf-8 -*-
"""Cover stills for an episode: one drawn frame (usually drawFace) plus the title, the author and the seal. Nothing else.
Reuses the episode's built index.html (same engine, sprites and font), swaps the timeline for one draw call and photographs it
with headless Chrome. Writes three files into <episode>/output/:
  cover-<epNN>-landscape.png    1920x1080, title as a vertical column on the right
  cover-<epNN>-douyin-9x16.png  1080x1920, title across the top
  cover-<epNN>-douyin-3x4.png   the centre 1080x1440 of the 9:16 (the profile-grid crop)
The draw calls and the title size come from the "cover" block of episode.json:
  "cover": {"size": 240, "tx": 1330, "thin": 0,
            "draw":  "view(70, 0, 2, () => drawFace(40.2, { look: [-2, -2], open: 1 })); target(MAIN, W, H);",
            "vdraw": "VX = 70; VY = -110; sync(); drawFace(40.2, { look: [-2, -2], open: 1 });"}
Title size by length: 1 char 360, 2 chars 300, 3 chars 300, 4 chars 240, 5-6 chars 192, 7+ chars 130-150 with thin: 1.
Run from the series folder:  python3 covers.py ep41-slug   (then look at the three PNGs)"""
import os, re, sys, glob, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
SER = json.load(open(os.path.join(HERE, 'series.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'series.json')) else {}
SEAL = SER.get('seal', '像素<br />故事').replace('<br />', '<br>')
def find_chrome():
    pats = ['~/.cache/puppeteer/chrome-headless-shell/*/*/chrome-headless-shell', '~/.cache/hyperframes/chrome/chrome-headless-shell/*/*/chrome-headless-shell']
    for p in pats:
        hits = sorted(glob.glob(os.path.expanduser(p)))
        if hits: return hits[-1]
    for p in ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']:
        if os.path.exists(p): return p
    sys.exit('no headless Chrome found: run one hyperframes render first (it downloads chrome-headless-shell)')
CHROME = find_chrome()
CSS = """
#root > section, #root > audio { display: none !important; } #root > section:first-of-type { display: block !important; }
#cov { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
#cov .t { position: absolute; top: 60px; text-align: center; color: #ffe08a;
  text-shadow: 12px 0 #05060c, -12px 0 #05060c, 0 12px #05060c, 0 -12px #05060c, 12px 12px #05060c, -12px 12px #05060c, 12px -12px #05060c, -12px -12px #05060c, 0 24px #05060c, 12px 24px #05060c, -12px 24px #05060c; }
#cov .b { position: absolute; width: 72px; font-size: 72px; line-height: 84px; text-align: center; color: #f4ecd0; }
#cov .s { position: absolute; width: 120px; height: 120px; background: #b8281c; color: #ffe9b0; font-size: 54px; line-height: 60px; text-align: center; box-shadow: 6px 6px 0 #05060c; }
"""
VCSS = """
html, body, #root, .clip, #cov { width: 1080px !important; height: 1920px !important; } #px { width: 1080px !important; height: 1920px !important; }
#cov .vt { position: absolute; left: 0; width: 1080px; top: 300px; text-align: center; color: #ffe08a; white-space: nowrap;
  text-shadow: 12px 0 #05060c, -12px 0 #05060c, 0 12px #05060c, 0 -12px #05060c, 12px 12px #05060c, -12px 12px #05060c, 12px -12px #05060c, -12px -12px #05060c, 0 24px #05060c, 12px 24px #05060c, -12px 24px #05060c; }
#cov .vb { position: absolute; left: 0; width: 1080px; text-align: center; font-size: 72px; line-height: 72px; letter-spacing: 12px; color: #f4ecd0; }
"""
PUT = " const d = IMG.data; for (let i = 0, j = 0; i < BW * BH * 3; i += 3, j += 4) { d[j] = B[i]; d[j + 1] = B[i + 1]; d[j + 2] = B[i + 2]; d[j + 3] = 255; } ctx.putImageData(IMG, 0, 0); }; DRAW();"
TL = r"window\.__timelines = window\.__timelines \|\| \{\};.*?renderAt\(0\);"
THIN = '<style>#cov .t, #cov .vt { text-shadow: 6px 0 #05060c, -6px 0 #05060c, 0 6px #05060c, 0 -6px #05060c, 6px 6px #05060c, -6px 6px #05060c, 6px -6px #05060c, -6px -6px #05060c, 0 12px #05060c; }</style>'
FONT = '<div id="cov" style="z-index:9;font-family:\'Fusion Pixel\',monospace;-webkit-font-smoothing:none">'
def shoot(p, out, w, h):
    subprocess.run([CHROME, '--headless', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', f'--window-size={w},{h}',
                    '--virtual-time-budget=4000', f'--screenshot={out}', 'file://' + p], check=True, capture_output=True)
    print(out)
def load(d):
    E = json.load(open(os.path.join(d, 'episode.json'), encoding='utf-8')); cv = E.get('cover', {})
    n = len(E['title']); size = cv.get('size') or (360 if n == 1 else 300 if n <= 3 else 240 if n == 4 else 192 if n <= 6 else 140)
    face = "drawFace(40.2, { look: [-2, -2], open: 1 })"
    return dict(title=E['title'], by=E.get('by', ''), size=size, tx=cv.get('tx') or {360: 1290, 300: 1300, 240: 1330, 192: 1360}.get(size, 1385),
                thin=cv.get('thin', 1 if n >= 7 else 0), draw=cv.get('draw', f"view(70, 0, 2, () => {face}); target(MAIN, W, H);"),
                vdraw=cv.get('vdraw', f"VX = 70; VY = -110; sync(); {face};"))
def make_v(d, key, e):
    html = open(os.path.join(d, 'index.html'), encoding='utf-8').read(); s = e['size'] if len(e['title']) * e['size'] <= 960 else 960 // len(e['title'])
    over = (FONT + f'<div class="vt" style="font-size:{s}px;line-height:{s}px">{e["title"]}</div>'
            f'<div class="vb ol" style="top:{300 + s + 48}px">{e["by"]}</div><div class="s" style="left:900px;top:1500px">{SEAL}</div></div>')
    html = html.replace('</style>', CSS + VCSS + '</style>', 1)
    js = ("const VB = new MAIN.constructor(180 * 320 * 3); cv.width = 180; cv.height = 320; const IMG2 = ctx.createImageData(180, 320);"
          "const DRAW = () => { const IMG = IMG2; target(VB, 180, 320); " + e['vdraw'] + PUT)
    html = re.sub(TL, lambda m: js, html, flags=re.S).replace('</body>', over + (THIN if e['thin'] else '') + '</body>')
    p = os.path.join(d, 'cover-v.html'); open(p, 'w', encoding='utf-8').write(html)
    o9 = os.path.join(d, 'output', f'cover-{key}-douyin-9x16.png'); shoot(p, o9, 1080, 1920)
    o3 = os.path.join(d, 'output', f'cover-{key}-douyin-3x4.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', o9, '-vf', 'crop=1080:1440:0:240', o3], check=True); print(o3)
    os.remove(p)
def make(d, key, e):
    html = open(os.path.join(d, 'index.html'), encoding='utf-8').read()
    n = len(e['title']); s = e['size']; x = e['tx']
    over = (FONT + f'<div class="t" style="left:{x}px;width:{s}px;font-size:{s}px;line-height:{960 // n}px">{e["title"]}</div>'
            f'<div class="b ol" style="left:{x - 132}px;top:84px">{e["by"]}</div>'
            f'<div class="s" style="left:{x - 156}px;top:876px">{SEAL}</div></div>')
    html = html.replace('</style>', CSS + '</style>', 1)
    js = "const DRAW = () => { target(MAIN, W, H); " + e['draw'] + " const d = IMG.data; for (let i = 0, j = 0; i < W * H * 3; i += 3, j += 4) { d[j] = MAIN[i]; d[j + 1] = MAIN[i + 1]; d[j + 2] = MAIN[i + 2]; d[j + 3] = 255; } ctx.putImageData(IMG, 0, 0); }; DRAW();"
    html = re.sub(TL, lambda m: js, html, flags=re.S).replace('</body>', over + (THIN if e['thin'] else '') + '</body>')
    p = os.path.join(d, 'cover.html'); open(p, 'w', encoding='utf-8').write(html)
    shoot(p, os.path.join(d, 'output', f'cover-{key}-landscape.png'), 1920, 1080)
    os.remove(p)       # a cover page left in the episode makes hyperframes check fail
for arg in sys.argv[1:]:
    d = os.path.join(HERE, arg.rstrip('/')); key = os.path.basename(d).split('-')[0]; e = load(d)
    os.makedirs(os.path.join(d, 'output'), exist_ok=True); make(d, key, e); make_v(d, key, e)
