// ---------- 白居易《赋得古原草送别》: today a big city where rent eats half the pay (居大不易); then the teenage 白居易 arriving in 长安,
// 顾况 joking on his name and sitting up at 野火烧不尽，春风吹又生; the plain burned and greening again; the old road, the ruined city,
// a friend seen off; an exam exercise recited for 1200 years; and a sprout in a crack of today's pavement.
// Scenes are drawn for a 320x180 window shown doubled. Shared helpers below come from the earlier episodes. ----------
const K = {
  ink: hex('#0e0c12'), ink2: hex('#2a2630'), hair: hex('#16131a'), cap: hex('#1c1a24'), capHi: hex('#3e3a4c'),
  skin: hex('#d8a078'), skinHi: hex('#f2c696'), skin2: hex('#a8704c'), skin3: hex('#74482e'),
  white: hex('#e8e4da'), grey: hex('#9c968e'), greyHi: hex('#c8c2b8'), greyLo: hex('#6a665e'), red: hex('#b8281c'), redHi: hex('#e04a2c'),
  flame: hex('#ffd27a'), flameHi: hex('#fff3c4'), amber: hex('#ffb347'), ember: hex('#e0602a'), gold: hex('#e0b050'), goldHi: hex('#ffe08a'),
  paper: hex('#ecdcb4'), paperLo: hex('#b89a70'), wood0: hex('#1c100a'), wood1: hex('#2e1a10'), wood2: hex('#4a2c1a'), wood3: hex('#7a4a28'), wood4: hex('#a86a3a'),
  stone: hex('#8a8478'), stoneHi: hex('#b4ae9e'), stoneLo: hex('#5a5650'),
  pillar: hex('#9a3022'), pillarHi: hex('#c8503a'), pillarLo: hex('#5e1a14'), tile: hex('#2e3440'), tileHi: hex('#56606e'),
  water: hex('#3a6a8a'), waterHi: hex('#8ab8d0'), waterLo: hex('#24465e'),
  peach: hex('#f49ab4'), peachHi: hex('#ffd6e0'), peachLo: hex('#c8607a'),
  night: [16, 18, 34],
};
// robes: 杜甫 as a boy (pale blue), in the war years (blue-grey), old (a patched grey-brown); 李龟年 young (crimson silk, gold), old (faded indigo)
const ROBE = {
  duBoy: [hex('#b8cad8'), hex('#e0eaf0'), hex('#7a90a4'), hex('#4a6a9a')],
  duMid: [hex('#5a6878'), hex('#7a8a9a'), hex('#3a4654'), hex('#3a4654')],
  duOld: [hex('#7a7060'), hex('#9a9080'), hex('#4e463a'), hex('#5a5244')],
  liYoung: [hex('#9a2a3a'), hex('#c84a5a'), hex('#5e1424'), hex('#e0b050')],
  liOld: [hex('#3e4a6a'), hex('#5e6a8a'), hex('#262e44'), hex('#262e44')],
};
const SKY_SPRING = ['#2e62b0', '#4a86cc', '#78acdc', '#a8cce6', '#d4e6ea', '#f4f0d8'].map(hex);
const SKY_AUTUMN = ['#4a4656', '#6a6070', '#8e7c80', '#b49a86', '#d6b88a', '#ecd6a4'].map(hex);
const SKY_NIGHT = ['#06070f', '#0c1022', '#141c36', '#1e2a4a', '#2a3a5e', '#3a4c6e'].map(hex);
const SKY_DUSK = ['#2a2440', '#4a3456', '#7a4a5a', '#b06a58', '#d89a62', '#ecc480'].map(hex);
function dimTo(x, y, c, k) {
  x -= VX; y -= VY; if (x < 0 || y < 0 || x >= BW || y >= BH) return;
  const i = ((y | 0) * BW + (x | 0)) * 3; B[i] += (c[0] - B[i]) * k; B[i + 1] += (c[1] - B[i + 1]) * k; B[i + 2] += (c[2] - B[i + 2]) * k;
}
function nightfall(k, lightX, lightY, r) {
  for (let y = YT; y < YB; y++) for (let x = XL; x < XR; x++) { const d = Math.hypot(x - lightX, (y - lightY) * 1.15) / r, a = clamp(d * d * 0.8, 0, 0.86) * k; const q = Math.floor(a * 7 + bay(x, y) * 0.9) / 7; if (q > 0) dimTo(x, y, K.night, Math.min(0.9, q)); }
}
// a made-up written character (never a real word)
function glyph(x, y, s, seed, col) {
  const n = 2 + Math.floor(hash(seed) * 3);
  for (let i = 0; i < n; i++) { const r = hash(seed * 3.1 + i * 7.7), yy = y + 1 + Math.floor(hash(seed + i * 1.9) * (s - 2)), x0 = x + Math.floor(r * (s * 0.35)); R(x0, yy, Math.max(2, Math.round(s * (0.45 + r * 0.4))), 1, col); }
  const vx = x + 1 + Math.floor(hash(seed * 5.3) * (s - 3)); R(vx, y, 1, s, col);
  if (hash(seed * 9.7) > 0.4) { const dx = x + Math.floor(hash(seed * 2.3) * (s - 2)); P(dx, y + s - 2, col); P(dx + 1, y + s - 1, col); }
}
// a column of made-up characters written top to bottom; k 0..1 how much is written so far
function column(x, y, s, n, seed, col, k) { const m = Math.floor(n * (k == null ? 1 : k) + 1e-6); for (let i = 0; i < m; i++) glyph(x, y + i * (s + 2), s, seed + i * 13.1, col); }
// distant hills in three layers; pal = [far, mid, near]
function hills(ts, base, pal, drift) {
  const f = [(x) => base - 40 - 18 * (1 - Math.abs(Math.sin(x * 0.011 + 0.4))) - 6 * Math.sin(x * 0.05), (x) => base - 24 - 12 * (1 - Math.abs(Math.sin(x * 0.019 + 2))) - 4 * Math.sin(x * 0.09), (x) => base - 8 - 8 * Math.sin(x * 0.03 + 1)];
  for (let L = 0; L < 3; L++) for (let x = XL; x < XR; x++) { const sx = x + (drift || 0) * (L + 1) * 0.3, tp = Math.round(f[L](sx)); for (let y = Math.max(YT, tp); y < base + 4; y++) { const d = y - tp; P(x, y, d < 1 ? mixc(pal[L], K.white, 0.25) : d / 30 > bay(x, y) * (1.6 - L * 0.3) ? mixc(pal[L], K.ink, 0.12) : pal[L]); } }
}
// a tree: trunk and a dithered crown; col = [dark, mid, light]; blossom adds pink dots
function tree(x, base, h, r, col, ts, sway, blossom) {
  for (let j = 0; j < h; j++) R(x - 1 + Math.round(Math.sin(j * 0.3) * 0.6), base - j, j < h * 0.3 ? 4 : 3, 1, j % 5 ? K.wood1 : K.wood2);
  line(x, base - h * 0.7, x - r * 0.6, base - h - r * 0.2, K.wood1, 2); line(x + 1, base - h * 0.6, x + r * 0.7, base - h - r * 0.1, K.wood1, 2);
  const cy = base - h - r * 0.3, sw = Math.round(Math.sin(ts * 1.3 + x) * (sway || 0));
  for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - j * j)) * 1.3); for (let q = -w; q <= w; q++) { const xx = x + q + (j < 0 ? sw : 0), yy = Math.round(cy + j * 0.8), n = h2(xx >> 1, yy >> 1), lit = (q - j) / (r * 2); P(xx, yy, n > 0.82 ? col[2] : lit > 0.2 + n * 0.2 ? col[2] : lit < -0.3 + n * 0.2 ? col[0] : col[1]); if (blossom && h2(xx, yy) > 0.9) P(xx, yy, h2(yy, xx) > 0.5 ? hex('#ffd6e0') : hex('#f49ab4')); } }
}
// falling things: petals in spring, leaves in autumn; wind pushes them sideways
function falling(ts, n, cols, wind, sz) {
  for (let i = 0; i < n; i++) {
    const life = (hash(i * 3.3) + ts * (0.08 + hash(i) * 0.06)) % 1, x0 = XL + hash(i * 9.1) * (BW + 120) - 60, x = Math.round(x0 + life * wind * 200 + Math.sin(ts * 2 + i) * 6), y = Math.round(YT - 6 + life * (BH + 12));
    const c = cols[i % cols.length], f = Math.floor(ts * 6 + i) % 3;
    if ((sz || 1) > 1) { R(x, y, f === 1 ? 1 : 3, f === 1 ? 3 : 2, c); P(x + 1, y + 1, mixc(c, K.ink, 0.3)); } else { P(x, y, c); if (f) P(x + 1, y, c); }
  }
}
// geese in a line crossing the sky
function geese(ts, x0, y0, n, col, speed) {
  for (let i = 0; i < n; i++) { const gx = Math.round(((x0 + ts * (speed || 10) - i * 9) % 440 + 440) % 440 - 60 + XL), gy = y0 + i * 3 + Math.round(Math.sin(ts * 2 + i) * 1), up = Math.floor(ts * 4 + i) % 2; R(gx - 3, gy - up, 3, 1, col); R(gx + 1, gy - up, 3, 1, col); P(gx, gy, col); }
}


// one figure, feet at (x, fy), facing d. who: 'duBoy'|'duMid'|'duOld'|'liYoung'|'liOld'|'guest'.
// o: {gait, pose: 'stand'|'sing'|'listen'|'bow'|'staff'|'cough'|'weep'|'kneel'|'clasp', wind, col (guest robe), k (pose amount 0..1), head 'cap'|'bun'|'boy'|'wrap'}
function person(x, fy, d, who, o, ts) {
  o = o || {};
  const R4 = who === 'guest' ? [o.col, mixc(o.col, K.white, 0.3), mixc(o.col, K.ink, 0.45), mixc(o.col, K.gold, 0.5)] : ROBE[who];
  const [robe, robeHi, robeLo, trim] = R4;
  const boy = who === 'duBoy', old = who === 'duOld' || who === 'liOld' || who === 'gu', thin = who === 'duOld';
  const H_ = boy ? 28 : 36, w0 = boy ? 4 : thin ? 4 : 5, f = o.gait != null ? Math.floor(o.gait) % 4 : -1, pose = o.pose || 'stand', pk = clamp(o.k == null ? 1 : o.k, 0, 1);
  const stoop = (thin ? 2 : old ? 1 : 0) + (pose === 'bow' ? Math.round(5 * pk) : 0) + (pose === 'cough' ? 1 : 0);
  const kneel = pose === 'kneel';
  const top = fy - H_ - 2 + (kneel ? 10 : 0);
  // shoes
  if (!kneel) { const st = f < 0 ? [0, 0] : [[3, -2], [1, 0], [-2, 3], [0, 1]][f]; for (const [k, s] of [[-1, st[0]], [1, st[1]]]) { const fx = x + k * 2 + d * s; R(fx - 2, fy - 2, 5, 2, K.ink2); P(fx + d * 2, fy - 1, K.ink); } }
  // robe: the upper body leans forward with the stoop
  const rows = H_ - (kneel ? 10 : 0);
  for (let j = 0; j < rows; j++) {
    const u = j / H_, w = Math.round(w0 + u * (boy ? 3 : 4) + (kneel && j > rows - 6 ? 4 : 0)), lean = Math.round(d * stoop * Math.max(0, 1 - u * 1.6)), sh = f < 0 ? 0 : Math.round([1, 0, -1, 0][f] * u * u * 2), wind = o.wind ? Math.round(Math.sin(ts * 5 + j * 0.3) * u * 1.5) : 0;
    const xx = x - w + sh + lean, yy = top + j;
    R(xx, yy, w * 2 + wind, 1, j > rows - 3 ? robeLo : robe); P(xx, yy, d < 0 ? robeHi : robeLo); P(xx + w * 2 - 1 + wind, yy, d > 0 ? robeHi : robeLo);
    if (j > 6 && (j * 3 + x) % 11 === 0) P(x + Math.round(w * 0.3) + sh + lean, yy, robeLo);
    if (who === 'duOld' && (j === 14 || j === 25)) R(x - 3 + lean, yy, 4, 3, hex('#5e5446'));            // patches
    if (who === 'liYoung' && j > rows - 3) R(xx, yy, w * 2, 1, trim);
  }
  const sashY = top + Math.round(H_ * 0.42), lean0 = d * stoop;
  R(x - w0 - 1 + Math.round(lean0 * 0.5), sashY, w0 * 2 + 3, 2, who === 'liYoung' ? K.gold : robeLo);
  if (who === 'liYoung' || who === 'guest') for (let j = 0; j < 10; j++) P(x + lean0 + d * (2 - Math.round(j * 0.25)), top + j, trim);
  // arms
  const ax = x + lean0 + d * (w0 - 1), ay = top + 3, hand = (hx, hy, c) => R(hx - 1, hy - 1, 3, 3, c || K.skin);
  if (pose === 'sing') {          // one hand up, holding a wooden clapper (拍板) that taps
    const up = Math.floor(ts * 4) % 2; line(ax, ay, x + d * 12, top - 6 - up, robe, 3); hand(x + d * 12, top - 7 - up); R(x + d * 12 - 1, top - 14 - up, 2, 7, K.wood3); R(x + d * 12 + 1 - up, top - 13 - up, 2, 6, K.wood4);
    line(x + lean0 - d * 4, ay, x - d * 8, top + 14, robeLo, 3); hand(x - d * 8, top + 14, K.skin2);
  } else if (pose === 'listen' || pose === 'clasp' || pose === 'bow') {   // hands joined in front (a bow at full k)
    const hx = x + lean0 + d * (6 + (pose === 'bow' ? 2 : 0)), hy = top + 10 + (pose === 'bow' ? 3 : 0);
    line(ax, ay, hx, hy, robe, 3); line(x + lean0 - d * 3, ay + 1, hx - d, hy + 1, robeLo, 3); R(hx - 2, hy - 2, 4, 4, robeHi); hand(hx + d, hy - 1);
  } else if (pose === 'staff') {
    const sx = x + d * 9; line(ax, ay, sx, top + 14, robe, 3); hand(sx, top + 14); line(sx, top + 8, sx + d, fy, K.wood2); P(sx, top + 7, K.wood3);
    for (let j = 0; j < 12; j++) R(x + lean0 - d * (w0 + 1) - 1, top + 3 + j, 3, 1, robeLo);
  } else if (pose === 'cough') {
    const c2 = Math.floor(ts * 3) % 2; line(ax, ay, x + lean0 + d * 7, top - 3 + c2, robe, 3); hand(x + lean0 + d * 6, top - 4 + c2);
    for (let j = 0; j < 12; j++) R(x + lean0 - d * (w0 + 1) - 1, top + 3 + j, 3, 1, robeLo);
  } else if (pose === 'weep') {    // a sleeve raised to the eyes
    line(ax, ay, x + lean0 + d * 5, top - 6, robe, 4); R(x + lean0 + d * 3 - 2, top - 9, 6, 4, robeHi);
    line(x + lean0 - d * 3, ay, x - d * 2, top + 12, robeLo, 3);
  } else if (pose === 'kneel') {
    line(ax, ay, x + d * 8, top + 14, robe, 3); hand(x + d * 8, top + 14); line(x - d * 3, ay, x + d * 4, top + 15, robeLo, 3);
  } else {
    const sw = f < 0 ? 0 : [1, 0, -1, 0][f];
    line(ax, ay, x + lean0 + d * (7 + sw), top + 14, robe, 3); hand(x + lean0 + d * (7 + sw), top + 14);
    for (let j = 0; j < 12; j++) R(x + lean0 - d * (w0 + 1 + Math.round(j * 0.15)) - 1 - (f > -1 && j > 7 ? sw : 0), top + 3 + j, 3, 1, robeLo);
  }
  // head
  const hx = x + d * stoop + (pose === 'bow' ? d * Math.round(2 * pk) : 0), hy = top - 5 + Math.round(stoop * 0.6) + (pose === 'bow' ? Math.round(3 * pk) : 0), r = boy ? 4 : 5;
  const sk = old ? mixc(K.skin, hex('#b89070'), 0.3) : K.skin;
  disc(hx, hy, r, sk); R(hx - d * r, hy - 2, 2, 5, K.skin2);
  if (pose !== 'weep') { P(hx + d * 2, hy - 1, K.ink); if (pose === 'sing') R(hx + d * 2, hy + 2, 2, 2, hex('#4a1410')); }
  const head = o.head || (who === 'liYoung' || who === 'duMid' ? 'cap' : boy ? 'boy' : who === 'liOld' || who === 'gu' ? 'bun' : who === 'duOld' ? 'wrap' : who === 'bai' ? 'young' : 'cap');
  if (head === 'cap') { R(hx - 5, hy - 9, 11, 5, K.cap); R(hx - 4, hy - 11, 9, 2, K.cap); R(hx - 4, hy - 11, 9, 1, K.capHi); line(hx - d * 5, hy - 6, hx - d * 9, hy - 3 + Math.round(Math.sin(ts * 3)), K.cap, 2); }
  else if (head === 'boy') { R(hx - 4, hy - 6, 9, 3, K.hair); R(hx - d * 4, hy - 4, 2, 4, K.hair); disc(hx, hy - 8, 2, K.hair); R(hx - 1, hy - 7, 3, 1, hex('#4a6a9a')); }
  else if (head === 'bun') { R(hx - 5, hy - 6, 11, 3, K.white); R(hx - d * 5, hy - 4, 2, 4, K.greyHi); disc(hx - d, hy - 8, 2, K.white); P(hx - d, hy - 10, K.wood3); }
  else if (head === 'young') { R(hx - 5, hy - 6, 11, 3, K.hair); R(hx - d * 5, hy - 4, 2, 4, K.hair); disc(hx - d, hy - 8, 3, K.hair); R(hx - d - 2, hy - 8, 5, 1, hex('#5a7a5a')); }
  else if (head === 'wrap') { R(hx - 5, hy - 7, 11, 4, hex('#4a3e30')); R(hx - 4, hy - 9, 9, 2, hex('#5a4e3e')); R(hx - d * 5, hy - 3, 2, 3, K.grey); line(hx - d * 5, hy - 6, hx - d * 8, hy - 1, hex('#4a3e30'), 2); }
  // beards
  if (who === 'duOld') for (let j = 0; j < 7; j++) R(hx + d * 1 - 1, hy + 3 + j, 3 - Math.round(j * 0.3), 1, j % 3 === 2 ? K.grey : K.greyHi);
  if (who === 'liOld' || who === 'gu') for (let j = 0; j < 8; j++) R(hx + d * 1 - 2, hy + 3 + j, 5 - Math.round(j * 0.5), 1, j % 3 === 2 ? K.greyHi : K.white);
  if (who === 'duMid') for (let j = 0; j < 4; j++) R(hx + d * 1 - 1, hy + 3 + j, 3, 1, K.hair);
  if (who === 'liYoung') R(hx + d * 1 - 1, hy + 2, 4, 1, K.hair);
  if (who === 'guest') for (let j = 0; j < 3; j++) R(hx + d * 1 - 1, hy + 3 + j, 3, 1, (o.k || 0) > 0.5 ? K.greyHi : K.hair);
  if (pose === 'weep') { R(hx + d * 1 - 3, hy - 2, 6, 3, robeHi); }
}
// seated guest at a low table (cross-legged; the table hides the legs). o: {col, weep, cup, look}
function seated(x, fy, d, ts, k, o) {
  o = o || {}; const col = o.col || [hex('#6a4a7a'), hex('#4a6a5a'), hex('#7a5a3a'), hex('#5a5a7a'), hex('#7a3a3a')][k % 5], lo = mixc(col, K.ink, 0.45);
  for (let j = 0; j < 20; j++) { const w = Math.round(5 + j * 0.3 + (j > 14 ? (j - 14) * 1.2 : 0)); R(x - w, fy - 20 + j, w * 2, 1, j > 17 ? lo : col); P(x - w, fy - 20 + j, lo); }
  const hx = x + d, hy = fy - 25; disc(hx, hy, 5, K.skin); R(hx - d * 5, hy - 2, 2, 5, K.skin2); R(hx - 5, hy - 9, 11, 5, K.cap); R(hx - 4, hy - 11, 9, 2, K.cap); R(hx - 4, hy - 11, 9, 1, K.capHi);
  if (o.beard) for (let j = 0; j < 4; j++) R(hx + d - 1, hy + 3 + j, 3, 1, o.beard);
  if (o.weep) { line(x + d * 4, fy - 17, hx + d * 3, hy - 1, col, 4); R(hx + d * 2 - 3, hy - 3, 7, 4, mixc(col, K.white, 0.25)); const sob = Math.floor(ts * 3 + k) % 2; if (sob) R(x - 5, fy - 21, 10, 1, lo); }
  else { P(hx + d * 2, hy - 1, K.ink); if (o.cup) { const lift = Math.floor(ts * 1.5 + k * 0.7) % 3 === 0 ? 3 : 0; line(x + d * 4, fy - 16, x + d * 8, fy - 13 - lift, col, 3); R(x + d * 8 - 1, fy - 16 - lift, 3, 3, K.greyHi); } }
}
// a low lacquer table with cups and dishes
function table(x, y, w) { R(x, y, w, 3, hex('#5a1a14')); R(x, y, w, 1, hex('#8a2a1e')); R(x + 2, y + 3, 2, 5, K.wood0); R(x + w - 4, y + 3, 2, 5, K.wood0); for (let i = 0; i < w - 6; i += 7) { R(x + 3 + i, y - 2, 4, 2, i % 14 ? K.greyHi : K.gold); } }
// a hanging lantern (red silk, a candle glow)
function lantern(x, y, ts, s) { s = s || 1; const sw = Math.round(Math.sin(ts * 1.5 + x) * 1); line(x, y - 10, x + sw, y, K.ink2); glow(x + sw, y + 5, 26 * s, [150, 70, 20], 0.7, 5); ell(x + sw, y + 5, Math.round(4 * s), Math.round(5 * s), K.red); R(x + sw - Math.round(3 * s), y + 3, Math.round(6 * s), 1, K.redHi); R(x + sw - 1, y + 5 + Math.round(5 * s), 3, 2, K.gold); }
// the river (湘江): bands of water with glints; y0 top, pal [deep, mid, glint]
function river(ts, y0, pal, y1) {
  for (let y = Math.max(YT, y0); y < Math.min(YB, y1 || YB); y++) for (let x = XL; x < XR; x++) { const wv = Math.sin(x * 0.08 + y * 0.9 + Math.floor(ts * 3)) + Math.sin(x * 0.025 - y * 0.5 + ts * 0.5); P(x, y, wv > 1.45 ? pal[2] : (y - y0) / 50 > bay(x, y) ? pal[0] : pal[1]); }
}
// a small covered boat (篷船): hull, a woven-bamboo awning, a lamp. o: {lamp 0..1, snow}
function boat(x, y, ts, o) {
  o = o || {}; const bob = Math.round(Math.sin(ts * 1.6) * 1);
  for (let j = 0; j < 8; j++) { const w = 46 - j * 2; R(x - w, y + j + bob, w * 2, 1, j === 0 ? K.wood4 : j < 3 ? K.wood3 : K.wood2); }
  R(x - 50, y - 2 + bob, 6, 3, K.wood3); R(x + 44, y - 2 + bob, 6, 3, K.wood3);
  for (let j = 0; j < 16; j++) { const w = Math.round(22 * Math.sqrt(Math.max(0, 1 - ((j - 16) / 17) ** 2))); for (let q = -w; q <= w; q++) P(x - 6 + q, y - j + bob, o.snow && j > 12 ? K.white : (q + j * 2) % 4 === 0 ? hex('#6a5a3a') : j % 3 === 0 ? hex('#8a7448') : hex('#7a6640')); }
  R(x - 28, y - 1 + bob, 44, 1, K.wood1);
  if (o.lamp != null) { const L = clamp(o.lamp, 0, 1); R(x + 18, y - 10 + bob, 4, 6, K.wood1); if (L > 0.02) { const fl = Math.floor(ts * 8) % 2; glow(x + 20, y - 12 + bob, 30 * L + 8, [150, 90, 30], 0.8 * L, 5); R(x + 19, y - 14 - fl + bob, 2, 3 + fl, L > 0.4 ? K.flame : K.ember); } }
}
// flowering trees (peach) on a bank; k how many petals are left
function peachTree(x, base, h, r, ts, k) { tree(x, base, h, r, [hex('#3a5a2a'), hex('#c8607a'), hex('#f49ab4')], ts, 1, 1); }
const QUAD = new Uint8ClampedArray(160 * 90 * 3);
function view4(vx, vy, draw) { VX = Math.round(vx); VY = Math.round(vy); target(QUAD, 160, 90); draw(); VX = 0; VY = 0; target(MAIN, W, H); blitScaled(QUAD, 160, 90, 4); }

// ---------- added for this episode ----------
const lerpPal = (a, b, k) => a.map((c, i) => mixc(c, b[i], k));
const SKY_SOFT = ['#6a8ac0', '#8aa8d4', '#aac4e0', '#cadcea', '#e8eee8', '#fff4e4'].map(hex);
const SKY_RAIN = ['#0a0c16', '#10142a', '#161c36', '#1c2440', '#222c4a', '#2a3452'].map(hex);
const SKY_DAWN = ['#5a6a9a', '#8a86b0', '#c494a8', '#eaaa98', '#f8c890', '#fff0c8'].map(hex);
const SKY_GREY = ['#4a4e58', '#5a5e68', '#6e727a', '#82868c', '#969a9e', '#aaaeb0'].map(hex);
const SKY_STORM = ['#2a2a30', '#3a3a40', '#4e4c4e', '#64605c', '#7a746a', '#8e8676'].map(hex);
// slanting rain: n streaks, alpha a; slant px sideways per px down
function rain(ts, n, col, a, slant, len, sp) {
  slant = slant == null ? 0.25 : slant; len = len || 4; sp = sp || 1;
  for (let i = 0; i < n; i++) {
    const life = (hash(i * 3.7) + ts * (0.9 + hash(i) * 0.5) * sp) % 1, x0 = XL + hash(i * 9.1) * (BW + 60) - 10 + slant * BH * 0.5, y = YT - 8 + life * (BH + 16), x = x0 - life * BH * slant;
    for (let j = 0; j < len; j++) PA(Math.round(x + j * slant), Math.round(y - j), col, a * (1 - j / len));
  }
}
// rings spreading where drops land on water or a puddle
function ripples(ts, x0, x1, y0, y1, n, col, a) {
  for (let i = 0; i < n; i++) {
    const life = (hash(i * 5.3) + ts * (0.8 + hash(i) * 0.5)) % 1, x = Math.round(x0 + hash(i * 2.1) * (x1 - x0)), y = Math.round(y0 + hash(i * 7.7) * (y1 - y0)), r = 1 + Math.floor(life * 5);
    for (let q = -r; q <= r; q++) { const dy = Math.round(Math.sqrt(Math.max(0, r * r - q * q)) * 0.3); PA(x + q, y + dy, col, a * (1 - life)); PA(x + q, y - dy, col, a * (1 - life) * 0.6); }
  }
}
// a bamboo stalk with nodes and leaves; sway in px at the top
function bamboo(x, base, h, ts, sway, dark) {
  const st = dark ? [hex('#0e1c18'), hex('#16281e'), hex('#22382a')] : [hex('#2e5a2e'), hex('#4a7a3e'), hex('#7aa85a')];
  let px = x;
  for (let j = 0; j < h; j++) {
    const u = j / h, xx = Math.round(x + Math.sin(ts * 1.3 + x * 0.13) * sway * u * u); px = xx;
    R(xx, base - j, 2, 1, j % 13 === 0 ? st[0] : st[1]); if (!dark) P(xx, base - j, st[2]);
    if (j > h * 0.3 && j % 11 === 5) { const dd = ((j / 11) | 0) % 2 ? 1 : -1; for (let q = 0; q < 8; q++) { P(xx + dd * (2 + q), base - j + Math.round(q * 0.5), st[q < 4 ? 2 : 1]); P(xx + dd * (2 + q), base - j + Math.round(q * 0.5) + 1, st[0]); } }
  }
  return px;
}
// a little modern person. o: {pose 'stand'|'walk'|'umbrella'|'slump', gait, col (jacket), um (umbrella colour), umx (umbrella centre offset)}
function modern(x, fy, d, o, ts) {
  o = o || {}; const col = o.col || hex('#4a6a8a'), lo = mixc(col, K.ink, 0.4), hi = mixc(col, K.white, 0.25), pants = hex('#2a2e3a');
  const f = o.gait != null ? Math.floor(o.gait) % 4 : -1, st = f < 0 ? [0, 0] : [[2, -2], [1, 0], [-2, 2], [0, 1]][f], slump = o.pose === 'slump' ? 1 : 0;
  for (const [k, s] of [[-1, st[0]], [1, st[1]]]) { R(x + k * 2 - 1 + d * s, fy - 12, 3, 11, pants); R(x + k * 2 - 1 + d * s, fy - 2, 4, 2, K.ink2); }
  for (let j = 0; j < 14; j++) { const w = 4 + (j > 10 ? 1 : 0); R(x - w + d * slump, fy - 26 + j, w * 2, 1, col); P(x - w + d * slump, fy - 26 + j, d < 0 ? hi : lo); }
  const hx = x + d * (1 + slump), hy = fy - 31 + slump;
  disc(hx, hy, 4, K.skin); R(hx - 4, hy - 4, 9, 3, K.hair); R(hx - d * 4, hy - 2, 2, 3, K.hair); if (o.pose !== 'slump') P(hx + d * 2, hy, K.ink);
  if (o.pose === 'umbrella') {
    const ux = x + (o.umx == null ? d * 4 : o.umx), uy = fy - 46, uc = o.um || hex('#c84a3a');
    line(x + d * 3, fy - 22, x + d * 4, fy - 16, col, 2); line(x + d * 4, fy - 18, ux, uy, K.ink2); R(x + d * 3, fy - 19, 3, 3, K.skin);
    for (let j = 0; j < 7; j++) { const w = Math.round(16 * Math.sqrt(j / 7)) + 1; R(ux - w, uy - 6 + j, w * 2, 1, j === 6 ? mixc(uc, K.ink, 0.3) : uc); }
    for (let q = -16; q <= 16; q += 8) P(ux + q, uy + 1, mixc(uc, K.ink, 0.4)); R(ux, uy - 8, 1, 2, K.ink2);
  } else { const sw = f < 0 ? 0 : [1, 0, -1, 0][f]; line(x + d * 3, fy - 24, x + d * (3 + sw), fy - 15, lo, 2); R(x + d * (3 + sw), fy - 15, 2, 2, K.skin); }
}
// a simple ancient figure for 杜甫's family: wife ('woman') and children ('kid'). o: {pose 'stand'|'dig'|'pick'|'carry'|'sleep', gait, col}
function folk(x, fy, d, kind, o, ts) {
  o = o || {}; const kid = kind === 'kid', h = kid ? 16 : 30, col = o.col || (kid ? hex('#8a6a4a') : hex('#7a5a6a')), lo = mixc(col, K.ink, 0.4), pose = o.pose || 'stand', bend = pose === 'pick' || pose === 'dig' ? (kid ? 3 : 4) : 0;
  const f = o.gait != null ? Math.floor(o.gait) % 4 : -1, top = fy - h;
  for (let j = 0; j < h; j++) { const u = j / h, w = Math.round((kid ? 3 : 4) + u * (kid ? 2 : 4)), lean = Math.round(d * bend * Math.max(0, 1 - u * 1.5)), sh = f < 0 ? 0 : Math.round([1, 0, -1, 0][f] * u * u * 2); R(x - w + lean + sh, top + j, w * 2, 1, j > h - 2 ? lo : col); P(x - w + lean + sh, top + j, lo); }
  const hx = x + d * bend, hy = top - (kid ? 3 : 4) + (bend ? 2 : 0);
  disc(hx, hy, kid ? 3 : 4, K.skin); R(hx - (kid ? 3 : 4), hy - (kid ? 3 : 4), kid ? 7 : 9, 2, K.hair); R(hx - d * (kid ? 3 : 4), hy - 2, 2, 3, K.hair);
  if (kind === 'woman') { disc(hx - d * 2, hy - 5, 3, K.hair); P(hx - d * 2, hy - 8, K.wood4); } else { disc(hx, hy - 5, 2, K.hair); }
  P(hx + d * 2, hy, K.ink);
  if (pose === 'pick') { line(x + d * 2, top + 4, x + d * 7, fy - 2, col, 2); R(x + d * 7, fy - 2, 2, 2, K.skin); }
  if (pose === 'carry') { R(x - d * 6 - 3, top + 2, 7, 7, hex('#7a6a4a')); R(x - d * 6 - 3, top + 2, 7, 1, hex('#9a8a6a')); }
  if (o.basket) { R(x + d * 6 - 3, fy - 6, 7, 5, hex('#8a6a3a')); R(x + d * 6 - 3, fy - 6, 7, 1, hex('#a88a4a')); for (let q = 0; q < 3; q++) P(x + d * 6 - 2 + q * 2, fy - 7, hex('#5a3a1a')); }
}

// ---------- shared: robes, fades, glyph rows, seated figures ----------
ROBE.shang = [hex('#3e6a72'), hex('#5e8a90'), hex('#264a50'), hex('#264a50')];      // 李商隐 young: a teal scholar's robe
ROBE.shangMid = [hex('#4a5666'), hex('#6a7686'), hex('#2e3644'), hex('#2e3644')];   // the drifting years: slate grey-blue
const SKY_BASHAN = ['#05070e', '#080c18', '#0c1222', '#10182c', '#141e34', '#182238'].map(hex);
const WARM = { wall: hex('#3a2416'), wallHi: hex('#5a3a22'), wood: hex('#2a180c'), floor: hex('#4a2e1a'), floorHi: hex('#6a4426') };
// draw something at partial presence: ordered dither between what was there and the new drawing (pixel art has no alpha)
const FB = new Uint8ClampedArray(W * H * 3);
function fadeDraw(a, fn) {
  if (a <= 0.001) return; if (a >= 0.999) { fn(); return; }
  const n = BW * BH * 3; FB.set(B.subarray(0, n)); fn();
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (a <= bay(x + VX, y + VY)) { const i = (y * BW + x) * 3; B[i] = FB[i]; B[i + 1] = FB[i + 1]; B[i + 2] = FB[i + 2]; }
}
// a row of made-up characters (never real words)
function glyphRow(x, y, n, s, seed, col) { for (let i = 0; i < n; i++) glyph(x + i * (s + 1), y, s, seed + i * 7.3, col); }
// a figure sitting by a low table, drawn at medium size. kind 'man'|'woman'; o: {col, lit (side the candle is on: 1 right / -1 left), arm 0..1 (reaching forward), nod}
function sitFig(x, fy, d, ts, kind, o) {
  o = o || {}; const col = o.col || (kind === 'woman' ? hex('#8a4a5a') : hex('#4a5a6e')), lo = mixc(col, K.ink, 0.45), hi = mixc(col, hex('#ffd890'), 0.35), lit = o.lit || d;
  for (let j = 0; j < 26; j++) { const w = Math.round(6 + j * 0.35 + (j > 18 ? (j - 18) * 1.4 : 0)); for (let q = -w; q <= w; q++) P(x + q, fy - 26 + j, q * lit > w - 3 ? hi : q * lit < -w + 2 ? lo : col); }
  const nod = o.nod ? Math.round(o.nod) : 0, hx = x + d * 2, hy = fy - 32 + nod;
  disc(hx, hy, 6, K.skin); R(hx + lit * 3, hy - 3, 3, 7, K.skinHi); R(hx - lit * 6, hy - 2, 2, 6, K.skin2);
  if (kind === 'woman') { R(hx - 6, hy - 7, 13, 4, K.hair); R(hx - d * 6, hy - 4, 3, 8, K.hair); disc(hx - d * 3, hy - 9, 4, K.hair); R(hx - d * 6, hy - 11, 7, 1, K.gold); P(hx - d * 7, hy - 11, hex('#e05a5a')); }
  else { R(hx - 6, hy - 10, 13, 5, K.cap); R(hx - 5, hy - 13, 11, 3, K.cap); R(hx - 5, hy - 13, 11, 1, K.capHi); for (let j = 0; j < 3; j++) R(hx + d - 1, hy + 4 + j, 3, 1, K.hair); }
  P(hx + d * 3, hy - 1, K.ink);
  const ak = clamp(o.arm || 0, 0, 1), ax = x + d * 4, ay = fy - 22, tx = x + d * Math.round(10 + ak * 14), ty = fy - 14 - Math.round(ak * 6);
  line(ax, ay, tx, ty, col, 4); R(tx - 1, ty - 1, 3, 3, K.skin);
  return [tx, ty];
}
// a small skiff with a seated traveller, for the gorges
function skiff(x, y, ts, o) {
  o = o || {}; const bob = Math.round(Math.sin(ts * 1.4) * 1);
  for (let j = 0; j < 4; j++) R(x - 16 + j, y + j + bob, 32 - j * 2, 1, j === 0 ? K.wood4 : K.wood2);
  for (let j = 0; j < 7; j++) { const w = Math.round(8 * Math.sqrt(Math.max(0, 1 - ((j - 7) / 8) ** 2))); R(x + 2 - w, y - j + bob, w * 2, 1, j % 2 ? hex('#6a5a3a') : hex('#7a6a44')); }
  R(x - 10, y - 7 + bob, 5, 7, ROBE.shangMid[0]); disc(x - 8, y - 9 + bob, 2, K.skin); R(x - 10, y - 12 + bob, 5, 2, K.cap);
  line(x + 14, y - 6 + bob, x + 20, y + 6 + bob, K.wood2); // the pole
  if (o.lamp) { glow(x + 6, y - 9 + bob, 16, [150, 90, 30], 0.7, 4); P(x + 6, y - 9 + bob, K.flame); }
}

// ---------- added for 赋得古原草送别 ----------
ROBE.bai = [hex('#cfd8c4'), hex('#eef2e4'), hex('#8e9c86'), hex('#5a7a5a')];        // 白居易 at sixteen: an undyed hemp-white robe, green trim
ROBE.gu = [hex('#5a3e5e'), hex('#7a5e7e'), hex('#3a2640'), hex('#c8a050')];         // 顾况: an old official's plum robe
const SKY_NIGHTCITY = ['#05060e', '#0a0c1e', '#121530', '#1c1d40', '#2a254c', '#3e2e56'].map(hex);
const SKY_DUSKCITY = ['#1e1c3a', '#3a2c52', '#6a3e5e', '#a85a5e', '#e0885e', '#f8c070'].map(hex);
const SKY_DAY = ['#3a72c0', '#5a92d4', '#80b2e2', '#a8cce8', '#d0e2ea', '#f0f0e0'].map(hex);
const SKY_DAWNG = ['#3a4a7a', '#6a6a96', '#a6869e', '#e0a090', '#f8c88a', '#fff0c0'].map(hex);
// the skyline: the same silhouettes become 长安's gate towers in the match cut. [x, width, height]
const TOWERS = [[8, 22, 62], [34, 16, 92], [54, 26, 70], [86, 18, 112], [108, 30, 80], [144, 20, 124], [168, 26, 96], [200, 18, 76], [222, 30, 104], [258, 16, 66], [278, 26, 88], [308, 22, 58]];
