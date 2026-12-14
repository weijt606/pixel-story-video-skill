// ---------- pixel engine: everything is drawn by hand into a 640x360 buffer, then shown at 3x (landscape) ----------
const W = 640, H = 360;
const MAIN = new Uint8ClampedArray(W * H * 3);
let B = MAIN, BW = W, BH = H;
// the view: scenes draw in their own coordinates, the window (VX, VY, BW, BH) decides what lands in the buffer
let VX = 0, VY = 0, XL = 0, XR = W, YT = 0, YB = H;
function sync() { XL = VX; XR = VX + BW; YT = VY; YB = VY + BH; }
function target(buf, w, h) { B = buf; BW = w; BH = h; sync(); }
const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
const h2 = (x, y) => hash(x * 17.31 + y * 91.7);
function P(x, y, c) {
  x -= VX; y -= VY;
  if (x < 0 || y < 0 || x >= BW || y >= BH) return;
  const i = ((y | 0) * BW + (x | 0)) * 3; B[i] = c[0]; B[i + 1] = c[1]; B[i + 2] = c[2];
}
function PA(x, y, c, a) {           // blend
  x -= VX; y -= VY;
  if (x < 0 || y < 0 || x >= BW || y >= BH) return;
  const i = ((y | 0) * BW + (x | 0)) * 3; B[i] += (c[0] - B[i]) * a; B[i + 1] += (c[1] - B[i + 1]) * a; B[i + 2] += (c[2] - B[i + 2]) * a;
}
function PD(x, y, c, a) { if (a > bay(x, y)) P(x, y, c); }        // ordered-dither coverage
function R(x, y, w, h, c) {
  x = Math.round(x) - VX; y = Math.round(y) - VY; w = Math.round(w); h = Math.round(h);
  const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(BW, x + w), y1 = Math.min(BH, y + h);
  for (let j = y0; j < y1; j++) { let i = (j * BW + x0) * 3; for (let k = x0; k < x1; k++) { B[i++] = c[0]; B[i++] = c[1]; B[i++] = c[2]; } }
}
function RD(x, y, w, h, c, a) { for (let j = y; j < y + h; j++) for (let k = x; k < x + w; k++) PD(k, j, c, a); }
function disc(cx, cy, r, c) {
  for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.8)); R(cx - w, cy + j, w * 2 + 1, 1, c); }
}
function ell(cx, cy, rx, ry, c) {
  for (let j = -ry; j <= ry; j++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + ry * 0.6)))); R(cx - w, cy + j, w * 2 + 1, 1, c); }
}
function line(x0, y0, x1, y1, c, th) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy;
  for (let n = 0; n < 2000; n++) {
    if (th && th > 1) R(x0 - (th >> 1), y0 - (th >> 1), th, th, c); else P(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; }
  }
}
// soft light quantised into bands and dithered, so glows stay pixel art instead of turning into a blur
function glow(cx, cy, r, c, str, lv) {
  lv = lv || 5; cx -= VX; cy -= VY;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(BW - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(BH - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot(x - cx, y - cy) / r; if (d >= 1) continue;
    let a = (1 - d) * (1 - d) * str; a = Math.floor(a * lv + 0.5 + (bay(x, y) - 0.5) * 0.45) / lv; if (a <= 0) continue;   // clean bands, dithered only where two bands meet
    const i = (y * BW + x) * 3; B[i] += c[0] * a; B[i + 1] += c[1] * a; B[i + 2] += c[2] * a;
  }
}
// multiply the whole buffer toward a colour (scene grading), banded like the glows
function shade(c, a) { for (let i = 0; i < BW * BH * 3; i += 3) { B[i] += (c[0] - B[i]) * a; B[i + 1] += (c[1] - B[i + 1]) * a; B[i + 2] += (c[2] - B[i + 2]) * a; } }
function sprite(map, x, y, pal, flip) {
  for (let j = 0; j < map.length; j++) { const row = map[j]; for (let k = 0; k < row.length; k++) { const ch = row[flip ? row.length - 1 - k : k]; if (ch !== '.') P(x + k, y + j, pal[ch]); } }
}
// vertical gradient through colour stops with ordered dithering between neighbours
function vgrad(y0, y1, stops, yoff, span) {
  for (let y = Math.max(YT, y0); y < Math.min(YB, y1); y++) {
    const f = clamp((y + yoff) / span, 0, 0.9999) * (stops.length - 1), i = Math.floor(f), k = f - i;
    for (let x = XL; x < XR; x++) P(x, y, k > bay(x, y) ? stops[i + 1] : stops[i]);
  }
}
function ring(cx, cy, r, c, a, dash, ph) {     // dashed circle outline
  const n = Math.max(8, Math.floor(r * 6.3));
  for (let i = 0; i < n; i++) {
    if (dash && ((i + (ph | 0)) % dash) >= dash * 0.55) continue;
    const an = (i / n) * Math.PI * 2; PA(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r * 0.62), c, a);
  }
}
function blitScaled(src, sw, sh, z) {          // nearest-neighbour upscale of a viewport into MAIN
  for (let y = 0; y < H; y++) { const sy = Math.min(sh - 1, (y / z) | 0); for (let x = 0; x < W; x++) { const sx = Math.min(sw - 1, (x / z) | 0), i = (y * W + x) * 3, j = (sy * sw + sx) * 3; MAIN[i] = src[j]; MAIN[i + 1] = src[j + 1]; MAIN[i + 2] = src[j + 2]; } }
}
const HALF = new Uint8ClampedArray(320 * 180 * 3);
// run a scene either at 1x, or inside a 320x180 viewport shown at 2x (a pixel-art push-in)
function withZoom(z, draw) {
  VX = 0; VY = 0;
  if (z === 2) { target(HALF, 320, 180); draw(); target(MAIN, W, H); blitScaled(HALF, 320, 180, 2); } else { target(MAIN, W, H); draw(); }
}
// frame a scene drawn in its own coordinates: the window's corner sits at (vx, vy); z = 2 shows a 320x180 window doubled
function view(vx, vy, z, draw) {
  VX = Math.round(vx); VY = Math.round(vy);
  if (z === 2) { target(HALF, 320, 180); draw(); VX = 0; VY = 0; target(MAIN, W, H); blitScaled(HALF, 320, 180, 2); } else { target(MAIN, W, H); draw(); VX = 0; VY = 0; sync(); }
}
const step = (t, fps) => Math.floor(t * fps) / fps;       // animate "on twos": pixel art moves in steps
const QUAD = new Uint8ClampedArray(160 * 90 * 3);
// a 160x90 window shown at 4x: the tightest push-in (an eye, a hand, a cup)
function view4(vx, vy, draw) { VX = Math.round(vx); VY = Math.round(vy); target(QUAD, 160, 90); draw(); VX = 0; VY = 0; target(MAIN, W, H); blitScaled(QUAD, 160, 90, 4); }
