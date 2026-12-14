# Picture: the pixel engine, scenes, the cut and the covers

## Contents
- How the page is put together
- Engine API (src/engine.js)
- Writing scenes
- The cut list (SHOTS in src/main.js)
- On-screen text
- Checking frames
- Covers

## How the page is put together

`scripts/build.py` concatenates `src/engine.js`, `src/world.js`, `src/scenes.js` and `src/main.js` into `index.html`, around
`src/shell.html`. The shell holds:
- the 1920x1080 canvas, which shows the 640x360 buffer at 3x with pixelated scaling;
- the subtitle, 原文, hook, tag and 感悟 overlays;
- the end card;
- the audio.

`window.NARR.cue[id] = [start, duration]` gives every phrase's timing; main.js reads it as `S(id)` and `D(id)`.
Edit `src/*`, never `index.html`; rebuild with `python3 scripts/build.py` after every change.

engine.js and shell.html are shared by every episode. Change them only for a reason that applies to all of them.

## Engine API (src/engine.js)

Drawing goes into the current buffer `B` (BW x BH) through the window (VX, VY): scene coordinates minus the window corner.
- **Pixels:**
  - `P(x,y,c)` sets one pixel;
  - `PA(x,y,c,a)` blends;
  - `PD(x,y,c,a)` is ordered-dither coverage: use it for soft edges, not alpha.
- **Shapes:**
  - `R(x,y,w,h,c)` and `RD(…,a)` for rectangles;
  - `disc(cx,cy,r,c)`, `ell(cx,cy,rx,ry,c)`, `line(x0,y0,x1,y1,c,th)`;
  - `ring(cx,cy,r,c,a,dash,ph)`, a dashed ellipse outline;
  - `sprite(map,x,y,pal,flip)` draws strings of palette keys, with '.' for transparent.
- **Light and colour:**
  - `vgrad(y0,y1,stops,yoff,span)` is a dithered vertical gradient across the whole window;
  - `glow(cx,cy,r,rgb,str,levels)` is additive light in clean bands, so lamps, moons and fire stay pixel art;
  - `shade(c,a)` grades the whole buffer toward a colour: dusk, memory, the end card.
- **Helpers:**
  - colour: `hex('#rrggbb')`, `mixc(a,b,k)`;
  - numbers: `clamp`, `lerp`, `sstep(a,b,v)`;
  - deterministic noise: `hash(n)`, `h2(x,y)`;
  - `bay(x,y)` is the Bayer threshold.
- **Framing:**
  - `view(vx,vy,2,draw)` shows a 320x180 window at 2x, the normal shot;
  - `view(vx,vy,1,draw)` shows 640x360 at 1x, a wide shot;
  - `view4(vx,vy,draw)` shows 160x90 at 4x, a close detail;
  - animating vx and vy is the camera move.
- **Timing:** `step(t,fps)` quantises time. Animate on twos with `ts = step(t, 12)`: smooth motion looks wrong in pixel
  art.

Determinism: never `Math.random()` or `Date.now()`. The renderer seeks frames in any order. Use `hash`, `h2` and seeds.

## Writing scenes

world.js holds the palette `K`, robes, sky stops and reusable pieces. The template has `sky()`, `stars()`, `moonDisc()`,
`hills()`, `waterBand()`, `tree()`, `glyph()` and `dimTo()`.

scenes.js holds one function per place or moment, `drawX(t, o)`, where `o` carries the state the shot animates.
Examples: `{ k: 0..1 progress, sun: 0..1, cheer, lamp, look: [x, y], open, mouth, tear }`. Patterns from good episodes:
- **The face close-up `drawFace(t, o)`** is the series' signature shot and the cover.
  - The face is centred at (160, 86) in a 320x180 world.
  - Options: `look` (eye direction), `open` (blink), `mouth` ('closed' | 'smile' | 'open' | 'sing' | 'tremble'),
    `sad` brows, `tear`, `wind`, age and hair variants, `bg`.
  - Its background must start `vgrad(-240, …)`, because the vertical cover draws up to y = -110.
  - Give each character a recognisable silhouette: hair, cap or 幞头, beard, robe colour by age and rank.
- **Characters with life:** a blink (`blinkAt(lt, [1.2])`), a breath bob, hair or sleeves moving in `wind`, lips while
  talking.
- **Places with weather:** drifting clouds, lapping water, falling petals or snow, lamps flickering in two-frame steps,
  smoke.
- **Modern hooks drawn in the same style:**
  - crowds as rows of heads with a few coloured coats;
  - screens and boards with `glyph()` text;
  - phones as small bright rectangles;
  - vehicles as simple side profiles.
  - No logos or real text.
- **The match cut** works by holding the composition and changing the era. Draw both scenes so a shared shape (moon,
  mountain line, window frame) sits at the same screen position, and cross between them on a dithered wipe or a
  hard cut.
- **Maps** (routes of exile and travel) as an old paper texture with dotted paths and made-up glyph labels. Place real
  names in tags, not in the picture.

The two examples in `assets/examples/` show the expected depth:
- **ep20-jiangnan:** banquet hall, burning city, boat, river meeting, faces.
- **ep38-wangyue:** night 泰山 with headlamps, summit sunrise, phone post, match cut to 736.

Read their `scenes.js` for technique. Write the scenes your story needs; don't copy theirs.

## The cut list (SHOTS in src/main.js)

```js
const SHOTS = [
  [0,            (lt, t) => view(ip(60, 40, lt / 6), ip(-20, 0, lt / 6), 2, () => drawTaishan(t, { sky: 'night', lamps: 1 }))],
  [S('h2'),      (lt, t) => view4(ip(156, 150, lt / 2.5), ip(56, 40, lt / 2.5), () => drawTaishan(t, { sky: 'night', lamps: 1 }))],
  [F('h2', 0.45),(lt, t) => view(0, ip(6, 0, lt / 3), 2, () => drawCoats(t, { k: sstep(0, D('h2') * 0.6, lt) * 0.35 }))],
  …
  [CARD,         (lt, t) => { view(…, () => drawX(t, {…})); shade(hex('#141228'), 0.5 + clamp(lt / 0.5, 0, 1) * 0.2); }],
].sort((a, b) => a[0] - b[0]);
```

- Each entry is `[start, (lt, t) => draw]`, where `lt` is the time inside the shot and `t` the episode time.
- Start shots on narration cues: `S(id)`, or `F(id, k)` for a point inside a phrase. Change shot every 2–5 s.
  A phrase can hold two shots.
- Give every shot a slow integer camera move: `ip(a, b, lt / D(id))`. Push in on faces at emotional lines, with
  `view4` for an eye, a hand or a tear.
- The 原文 lines usually get the strongest images: the face listening, the landscape the line describes, or the
  imagined scene.
- The 感悟 runs under the card: a quiet wide shot, darkened with `shade`. The end card (`CARD` onward) holds a
  still, shaded image with room on the right half for the columns.
- `flash(at, a)` gives a white flash for a gong, a fall or a lightning strike. Use it rarely.

## On-screen text (made by build.py from episode.json)

| Text | Position | Behaviour |
|---|---|---|
| Hook | big, top | over the first shot |
| Subtitles | bottom | each narration phrase |
| 原文 lines | top, yellow | typed in character by character while recited |
| Tags | where the spec places them | — |
| 感悟 | a label, then two lines typed in | stays until the end card |
| End card | 原文 as vertical columns right to left, title and author column, red seal, series name | 12 or fewer lines: one row; more: two rows |

Keep faces and key action out of the top 260 px during 原文 lines, and out of the bottom 120 px (subtitles). If a long
text needs a hand-made end-card layout, adjust it in build.py for that episode.

## Checking frames

- `node ../_jstest.js <ep>` runs the picture code every 0.25 s headless and prints JS exceptions. Run it after every
  edit.
- To look at frames: `python3 ../locked.py render npx --yes hyperframes@0.8.168 snapshot --at 2,8,30,60,90 --no-end`.
  It writes PNGs in the episode folder; read them. Check:
  - the hook frame reads as a thumbnail;
  - the match cut lines up;
  - no text sits over a face;
  - shots aren't empty or black.
- After the render: `./finish.sh` makes `snap/acc/sheet.png`, 16 frames across the episode.

## Covers

Add to `episode.json`:

```json
"cover": {"size": 240, "tx": 1330, "thin": 0,
  "draw":  "view(70, 0, 2, () => drawFace(40.2, { look: [-2, -2], open: 1, mouth: 'smile' })); target(MAIN, W, H);",
  "vdraw": "VX = 70; VY = -110; sync(); drawFace(40.2, { look: [-2, -2], open: 1, mouth: 'smile' });"}
```

Then run `python3 covers.py epNN-slug` from the series folder.

- **draw** (landscape): the face at about x 540 px of 1920. Keep everything that matters left of about x 1150, because
  the title column sits on the right and the author line left of it.
- **vdraw** (9:16): the same face in a 180x320 window drawn from y = -110. The title spans the top; the 3:4 cover is
  the centre crop of this image. Put the moon (`mx`, `my`) or the key prop where the title isn't.
- **size and tx by title length:**

  | Title length | size | tx |
  |---|---|---|
  | 1 character | 360 | 1290 |
  | 2–3 characters | 300 | 1300 |
  | 4 characters | 240 | 1330 |
  | 5–6 characters | 192 | 1360 |
  | 7+ characters | 130–150 | 1380–1390, with `thin: 1` |

  The vertical cover shrinks the title to fit automatically.
- Look at both images. Common fixes:
  - a black band at the top: the face background's vgrad must start at -240;
  - the moon behind the title: move `mx`/`my`;
  - the face too low or high: shift `VY` or the `view` y.
