// ---------- the world: palette, skies and the small things every scene is built from (write per episode) ----------
// Everything is drawn into a 320x180 window shown doubled (view(..., 2, ...)), or 160x90 at 4x (view4). Coordinates are
// scene coordinates; the window (VX, VY) decides what lands in the buffer, so a camera move is just a changing vx / vy.
const K = {
  ink: hex('#0e0c12'), ink2: hex('#2a2630'), hair: hex('#16131a'), cap: hex('#1c1a24'), capHi: hex('#3e3a4c'),
  skin: hex('#d8a078'), skinHi: hex('#f2c696'), skin2: hex('#a8704c'), skin3: hex('#74482e'),
  white: hex('#e8e4da'), grey: hex('#9c968e'), greyHi: hex('#c8c2b8'), greyLo: hex('#6a665e'), red: hex('#b8281c'), redHi: hex('#e04a2c'),
  flame: hex('#ffd27a'), flameHi: hex('#fff3c4'), amber: hex('#ffb347'), ember: hex('#e0602a'), gold: hex('#e0b050'), goldHi: hex('#ffe08a'),
  paper: hex('#ecdcb4'), paperLo: hex('#b89a70'), wood1: hex('#2e1a10'), wood2: hex('#4a2c1a'), wood3: hex('#7a4a28'),
  stone: hex('#8a8478'), stoneHi: hex('#b4ae9e'), stoneLo: hex('#5a5650'),
  water: hex('#3a6a8a'), waterHi: hex('#8ab8d0'), waterLo: hex('#24465e'),
  leaf: hex('#3a5a2a'), leafHi: hex('#6a8a3a'), moon: hex('#f4ecd0'), moonLo: hex('#c8c0a0'),
  night: [16, 18, 34],
};
// robes: [main, highlight, shadow, trim]
const ROBE = {
  blue: [hex('#4a6a8a'), hex('#6a8aaa'), hex('#2e4660'), hex('#c8b070')],
  grey: [hex('#7a7060'), hex('#9a9080'), hex('#4e463a'), hex('#5a5244')],
  green: [hex('#4a6a5a'), hex('#6a8a7a'), hex('#2e4638'), hex('#d0a850')],
  red: [hex('#8a2a3a'), hex('#b84a5a'), hex('#5e1424'), hex('#e0b050')],
};
// skies: colour stops top to bottom, drawn with vgrad. Start face / cover backgrounds at y = -240 (the 9:16 cover draws above 0).
const SKY_DAY = ['#2e62b0', '#4a86cc', '#78acdc', '#a8cce6', '#d4e6ea', '#f4f0d8'].map(hex);
const SKY_DUSK = ['#2a2440', '#4a3456', '#7a4a5a', '#b06a58', '#d89a62', '#ecc480'].map(hex);
const SKY_NIGHT = ['#06070f', '#0c1022', '#141c36', '#1e2a4a', '#2a3a5e', '#3a4c6e'].map(hex);
const SKY_AUTUMN = ['#4a4656', '#6a6070', '#8e7c80', '#b49a86', '#d6b88a', '#ecd6a4'].map(hex);
function sky(kind, y1) { vgrad(-240, y1 == null ? 180 : y1, { day: SKY_DAY, dusk: SKY_DUSK, night: SKY_NIGHT, autumn: SKY_AUTUMN }[kind] || SKY_DAY, 30, 160); }
function stars(ts, n, ymax) { for (let i = 0; i < n; i++) { const x = Math.floor(h2(i, 1) * 360) - 20, y = Math.floor(h2(i, 2) * ymax) - 60; if ((Math.floor(ts * 2 + i) % 7) !== 0) P(x, y, i % 5 ? hex('#8a94b8') : hex('#e8ecf8')); } }
function moonDisc(x, y, r, glowK) { if (glowK) glow(x, y, r * 3.2, [60, 60, 50], glowK, 5); disc(x, y, r, K.moon); disc(x - r * 0.3, y - r * 0.2, Math.max(1, r * 0.25 | 0), K.moonLo); disc(x + r * 0.35, y + r * 0.3, Math.max(1, r * 0.18 | 0), K.moonLo); }
// a ridge line of hills: base y, height, colour, roughness seed
function hills(base, hgt, col, seed, x0, x1) {
  x0 = x0 == null ? XL : x0; x1 = x1 == null ? XR : x1;
  for (let x = x0; x < x1; x++) { const y = base - hgt * (0.55 + 0.25 * Math.sin(x * 0.021 + seed) + 0.15 * Math.sin(x * 0.057 + seed * 2.3) + 0.05 * Math.sin(x * 0.19 + seed)); R(x, Math.round(y), 1, YB - Math.round(y), col); }
}
function waterBand(y0, y1, ts, c0, c1) { R(XL, y0, XR - XL, y1 - y0, c0); for (let i = 0; i < 40; i++) { const y = y0 + 2 + Math.floor(h2(i, 9) * (y1 - y0 - 3)), x = (Math.floor(h2(i, 3) * 400) + Math.floor(ts * 8)) % 400 - 40; R(x, y, 6 + (i % 5), 1, c1); } }
function tree(x, base, h, r, ts, cols) {
  cols = cols || [K.wood2, K.leaf, K.leafHi]; R(x - 1, base - h, 3, h, cols[0]);
  const sw = Math.round(Math.sin(ts * 1.3 + x) * 1); disc(x + sw, base - h - r * 0.3, r, cols[1]); disc(x - r * 0.3 + sw, base - h - r * 0.6, r * 0.6 | 0, cols[2]);
}
// a made-up written character (never a real word): use it for any writing on paper, signs, labels or screens in the picture
function glyph(x, y, s, seed, col) {
  const n = 2 + Math.floor(hash(seed) * 3);
  for (let i = 0; i < n; i++) { const r = hash(seed * 3.1 + i * 7.7), yy = y + 1 + Math.floor(hash(seed + i * 1.9) * (s - 2)), x0 = x + Math.floor(r * (s * 0.35)); R(x0, yy, Math.max(2, Math.round(s * (0.45 + r * 0.4))), 1, col); }
  const vx = x + 1 + Math.floor(hash(seed * 5.3) * (s - 3)); R(vx, y, 1, s, col);
}
function dimTo(x, y, c, k) {
  x -= VX; y -= VY; if (x < 0 || y < 0 || x >= BW || y >= BH) return;
  const i = ((y | 0) * BW + (x | 0)) * 3; B[i] += (c[0] - B[i]) * k; B[i + 1] += (c[1] - B[i + 1]) * k; B[i + 2] += (c[2] - B[i + 2]) * k;
}
