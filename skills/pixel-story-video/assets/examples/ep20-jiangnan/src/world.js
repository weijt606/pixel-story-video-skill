// ---------- 杜甫《江南逢李龟年》: a boy at the prince's banquets, the singer of the golden age, the fall of 长安,
// forty years of drifting, and the spring day in 长沙 when they met again. Every scene is drawn for a 320x180 window shown doubled. ----------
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

// 辛弃疾, full figure, feet at (x, fy), facing d. o: {age 0 young / 1 older, gait: phase or null, pose: 'stand'|'shout'|'write'|'tight'|'climb'|'cup'|'sword', beard}

// one figure, feet at (x, fy), facing d. who: 'duBoy'|'duMid'|'duOld'|'liYoung'|'liOld'|'guest'.
// o: {gait, pose: 'stand'|'sing'|'listen'|'bow'|'staff'|'cough'|'weep'|'kneel'|'clasp', wind, col (guest robe), k (pose amount 0..1), head 'cap'|'bun'|'boy'|'wrap'}
function person(x, fy, d, who, o, ts) {
  o = o || {};
  const R4 = who === 'guest' ? [o.col, mixc(o.col, K.white, 0.3), mixc(o.col, K.ink, 0.45), mixc(o.col, K.gold, 0.5)] : ROBE[who];
  const [robe, robeHi, robeLo, trim] = R4;
  const boy = who === 'duBoy', old = who === 'duOld' || who === 'liOld', thin = who === 'duOld';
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
  const head = o.head || (who === 'liYoung' || who === 'duMid' ? 'cap' : boy ? 'boy' : who === 'liOld' ? 'bun' : who === 'duOld' ? 'wrap' : 'cap');
  if (head === 'cap') { R(hx - 5, hy - 9, 11, 5, K.cap); R(hx - 4, hy - 11, 9, 2, K.cap); R(hx - 4, hy - 11, 9, 1, K.capHi); line(hx - d * 5, hy - 6, hx - d * 9, hy - 3 + Math.round(Math.sin(ts * 3)), K.cap, 2); }
  else if (head === 'boy') { R(hx - 4, hy - 6, 9, 3, K.hair); R(hx - d * 4, hy - 4, 2, 4, K.hair); disc(hx, hy - 8, 2, K.hair); R(hx - 1, hy - 7, 3, 1, hex('#4a6a9a')); }
  else if (head === 'bun') { R(hx - 5, hy - 6, 11, 3, K.white); R(hx - d * 5, hy - 4, 2, 4, K.greyHi); disc(hx - d, hy - 8, 2, K.white); P(hx - d, hy - 10, K.wood3); }
  else if (head === 'wrap') { R(hx - 5, hy - 7, 11, 4, hex('#4a3e30')); R(hx - 4, hy - 9, 9, 2, hex('#5a4e3e')); R(hx - d * 5, hy - 3, 2, 3, K.grey); line(hx - d * 5, hy - 6, hx - d * 8, hy - 1, hex('#4a3e30'), 2); }
  // beards
  if (who === 'duOld') for (let j = 0; j < 7; j++) R(hx + d * 1 - 1, hy + 3 + j, 3 - Math.round(j * 0.3), 1, j % 3 === 2 ? K.grey : K.greyHi);
  if (who === 'liOld') for (let j = 0; j < 8; j++) R(hx + d * 1 - 2, hy + 3 + j, 5 - Math.round(j * 0.5), 1, j % 3 === 2 ? K.greyHi : K.white);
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
