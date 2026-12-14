// ---------- scenes for 杜甫《望岳》: 泰山 at night with a line of headlamps up the steps; the summit at dawn, young people in rented army coats,
// the sun jumping out and the cheer; the photo on a phone. The same mountain in 736: the young 杜甫 at its foot. 洛阳's list without his name,
// the road across 齐鲁; the mountain in all its moods (the endless green, the sunlit and the shadowed side, clouds welling up, birds going home);
// the imagined summit; the hard years (a small office, flight, a thatched hut, a boat); the poem climbing the steps without him; the summit
// crowded through the centuries; the night climbers again. Faces: the young 杜甫 (who 'du') and the old one (who 'old'). ----------

ROBE.duYoung = [hex('#5a7c9a'), hex('#80a2bc'), hex('#3a5670'), hex('#d8c890')];   // 杜甫 at twenty-four: a travelling scholar's blue robe
const SKY_DAYM = ['#3a6eb8', '#5a8ecc', '#7eaedc', '#a4c8e4', '#c8dce4', '#e4ecdc'].map(hex);
const SKY_PREDAWN = ['#0a0c1e', '#141a36', '#262a4e', '#46385e', '#7a4a62', '#b06a5e'].map(hex);
const SKY_SUNUP = ['#3a4a86', '#5e62a0', '#9a78a4', '#d8908a', '#f4b47a', '#ffdc96'].map(hex);
const SKY_DUSKM = ['#262242', '#463456', '#704660', '#a4605e', '#d08a62', '#e8b478'].map(hex);
const SKYS = { night: SKY_NIGHT, predawn: SKY_PREDAWN, dawn: SKY_SUNUP, day: SKY_DAYM, dusk: SKY_DUSKM };
const COAT = [hex('#4e5a2c'), hex('#6a7a3c'), hex('#343e1c'), hex('#d8ccaa')];          // the rented army coat: olive drab, a fake-fur collar

// ---- 泰山: one profile used everywhere, so the hook and the story share the same silhouette ----
// y of the ridge at x (scene coordinates); sh shifts the whole range sideways
function MT(x, sh) {
  x += sh || 0;
  return 152 - Math.max(118 * Math.exp(-(((x - 200) / 60) ** 2)), 72 * Math.exp(-(((x - 104) / 44) ** 2)), 58 * Math.exp(-(((x - 316) / 40) ** 2)), 18 + 8 * Math.sin(x * 0.045))
    + 2.2 * Math.sin(x * 0.31) + 1.4 * Math.sin(x * 0.77 + 1);
}
const MPAL = {
  night: { lit: hex('#182240'), shade: hex('#10162c'), deep: hex('#0a0e1e'), rim: hex('#34406a'), tree: hex('#0c1226') },
  predawn: { lit: hex('#2a2440'), shade: hex('#1c1830'), deep: hex('#120f22'), rim: hex('#9a5a6a'), tree: hex('#161226') },
  dawn: { lit: hex('#5a4a6a'), shade: hex('#3a3050'), deep: hex('#2a2240'), rim: hex('#ffc890'), tree: hex('#2e2640') },
  day: { lit: hex('#5e8e4c'), shade: hex('#3a6a48'), deep: hex('#2a5040'), rim: hex('#b8d890'), tree: hex('#2e5a34'), rock: hex('#9a9a88'), rockLo: hex('#6e6e62') },
  dusk: { lit: hex('#6a4a5a'), shade: hex('#44344c'), deep: hex('#2e2438'), rim: hex('#f0a070'), tree: hex('#3a2a40') },
};
// the switchback of stone steps up the front of the mountain (the 十八盘), base to summit
const PATH = [[150, 154], [178, 143], [156, 131], [186, 118], [164, 105], [192, 92], [176, 79], [198, 66], [188, 54], [201, 42]];
const PLEN = (() => { const L = [0]; for (let i = 1; i < PATH.length; i++) L.push(L[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1])); return L; })();
function pathAt(s) {
  const d = clamp(s, 0, 1) * PLEN[PLEN.length - 1]; let i = 1; while (i < PLEN.length - 1 && PLEN[i] < d) i++;
  const k = (d - PLEN[i - 1]) / (PLEN[i] - PLEN[i - 1]); return [lerp(PATH[i - 1][0], PATH[i][0], k), lerp(PATH[i - 1][1], PATH[i][1], k)];
}
function stars(ts, n, ymax, col) { for (let i = 0; i < n; i++) { const sx = Math.round(hash(i * 3.3) * 420) - 50, sy = Math.round(hash(i * 7.1) * (ymax + 60)) - 60; if (Math.floor(ts * 2 + i) % 11) P(sx, sy, col || hex('#9a9ac8')); } }
// a puff of cloud: rows of ellipses, lit on top
function puff(x, y, w, col, hi) { ell(x, y, w, Math.round(w * 0.32), col); ell(x - w * 0.35, y - 2, Math.round(w * 0.5), Math.round(w * 0.3), col); ell(x + w * 0.3, y - 3, Math.round(w * 0.45), Math.round(w * 0.32), col); R(x - w * 0.6, y - Math.round(w * 0.3) - 1, w * 0.5, 1, hi); R(x + w * 0.05, y - Math.round(w * 0.42) - 1, w * 0.45, 1, hi); }
// one bird, wings up or down
function bird(x, y, f, col) { x = Math.round(x); y = Math.round(y); if (f) { P(x - 2, y - 1, col); P(x - 1, y, col); P(x, y + 1, col); P(x + 1, y, col); P(x + 2, y - 1, col); } else { R(x - 2, y, 2, 1, col); P(x, y + 1, col); R(x + 1, y, 2, 1, col); } }
// the mountain itself. o: {sky, split (阴阳: the lit side gold, the other deep blue), sh}
function mountain(ts, o) {
  const pal = MPAL[o.sky] || MPAL.day, sh = o.sh || 0, sp = clamp(o.split || 0, 0, 1), day = o.sky === 'day';
  const goldL = hex('#d8b860'), blueS = hex('#1c2a4a');
  for (let x = XL; x < XR; x++) {
    const top = Math.round(MT(x, sh)), slope = MT(x + 5, sh) - MT(x - 5, sh);
    for (let y = Math.max(YT, top); y < YB; y++) {
      const dd = y - top, litSide = slope + (h2(Math.floor((x + sh) / 4), Math.floor(dd / 6)) - 0.5) * 6 < 0, n = h2(Math.floor((x + sh + dd * 0.6 * Math.sign(slope || 1)) / 4), Math.floor(dd / 8));
      let c = litSide ? pal.lit : pal.shade;
      if (dd > 34 && (dd - 34) / 40 > bay(x, y)) c = pal.deep;
      if (n > 0.9) c = litSide ? mixc(pal.lit, pal.shade, 0.5) : pal.deep;                     // gullies
      if (day && dd > 3 && n < 0.1 && dd < 50) c = dd % 3 ? pal.rock : pal.rockLo;             // bare rock
      if (h2(x + sh, y) > 0.93) c = pal.tree;                                                  // pines
      if (sp > 0) { const m = (litSide ? goldL : blueS); c = mixc(c, m, (litSide ? 0.45 : 0.6) * sp); }
      P(x, y, dd < 1 ? (litSide || o.sky !== 'dawn' ? pal.rim : mixc(pal.rim, pal.shade, 0.5)) : c);
    }
  }
  // the little temple on the summit (玉皇顶)
  const px = Math.round(201 - sh), py = Math.round(MT(201, 0)) - 1;
  const wall = o.sky === 'day' ? hex('#a83a2a') : mixc(pal.shade, hex('#a83a2a'), 0.3), roof = o.sky === 'day' ? hex('#3a4050') : pal.deep;
  R(px - 5, py - 5, 10, 5, wall); for (let j = 0; j < 3; j++) R(px - 7 + j, py - 7 - j, 14 - j * 2, 1, roof); P(px - 8, py - 6, roof); P(px + 7, py - 6, roof);
}
// the steps and the people on them. n lamps (headlamps) climbing; steps lit faintly
function steps(ts, o) {
  const sh = o.sh || 0, night = o.sky === 'night' || o.sky === 'predawn';
  for (let s = 0; s < 1; s += 0.004) { const [x, y] = pathAt(s); if (Math.floor(s * 250) % 3) P(Math.round(x - sh), Math.round(y), night ? hex('#2a3048') : o.sky === 'day' ? hex('#c8bea0') : hex('#6a5a6a')); }
  const n = Math.round((o.lamps || 0) * 70);
  for (let i = 0; i < n; i++) {
    const s = (hash(i * 3.1) + ts * (0.006 + hash(i * 1.7) * 0.004)) % 1, [x, y] = pathAt(s), xx = Math.round(x - sh + (hash(i * 5.3) - 0.5) * 3), yy = Math.round(y) - 1;
    if (night) glow(xx, yy, 5, [150, 130, 70], 0.6, 3);
    P(xx, yy, Math.floor(ts * 3 + i) % 7 ? hex('#fff4c0') : hex('#ffd27a'));
  }
  // the crowd of lights waiting at the top
  if (o.lamps && night) for (let i = 0; i < 18 * o.lamps; i++) { const x = Math.round(201 - sh + (hash(i * 2.7) - 0.5) * 26), y = Math.round(MT(x, sh)) - 1 - Math.floor(hash(i * 4.1) * 3); P(x, y, i % 3 ? hex('#fff0b0') : hex('#a8d0ff')); }
}
// the foreground: dark foothills, a few pines, the ground where a figure stands
function foothills(ts, o) {
  const pal = MPAL[o.sky] || MPAL.day;
  for (let x = XL; x < XR; x++) {
    const top = Math.round(160 - 6 * Math.sin(x * 0.04 + 1) - 3 * Math.sin(x * 0.13));
    for (let y = Math.max(YT, top); y < YB; y++) P(x, y, y - top < 1 ? mixc(pal.rim, pal.deep, 0.5) : (y - top) / 14 > bay(x, y) ? mixc(pal.deep, K.ink, 0.35) : pal.deep);
  }
  for (const [px, h] of [[22, 22], [40, 14], [286, 26], [304, 16]]) { const b = Math.round(160 - 6 * Math.sin(px * 0.04 + 1) - 3 * Math.sin(px * 0.13)); for (let j = 0; j < h; j++) { const w = Math.round((h - j) * 0.35) + 1; R(px - w, b - j, w * 2, 1, mixc(pal.tree, K.ink, 0.3)); } R(px, b, 1, 3, K.wood1); }
}
// o: {sky, lamps, split, clouds (0..1 welling up), birds (0..1 their flight in), sun (0..1, behind the right shoulder), sh,
//     du (x of the young 杜甫 in the foreground), duGait, old (x of the old 杜甫), scroll (0..1, the poem climbing the steps), from (sky to blend from), blend}
function drawTaishan(t, o) {
  const ts = step(t, 12), sky = o.sky || 'day';
  vgrad(-240, 180, SKYS[sky], 30, 160);
  if (sky === 'night' || sky === 'predawn') stars(ts, 70, 110);
  if (o.sun != null) { const sy = Math.round(lerp(120, 48, o.sun)), sx = 276; glow(sx, sy, 70, [170, 110, 50], 0.55, 5); disc(sx, sy, 9, hex('#fff0c0')); disc(sx, sy, 7, hex('#fff8e0')); }
  if (sky === 'day') for (let i = 0; i < 4; i++) { const cx = ((i * 97 + ts * 2.5) % 400) - 40, cy = 16 + i * 8; ell(cx, cy, 20, 3, hex('#eef4f8')); ell(cx + 7, cy - 2, 11, 3, hex('#ffffff')); }
  // far ranges of 齐鲁 on both sides, endless
  const far = sky === 'day' ? [hex('#8aaccc'), hex('#7a9cba')] : sky === 'dusk' ? [hex('#8a6a7e'), hex('#6e5468')] : sky === 'dawn' ? [hex('#8a7aa0'), hex('#6e6088')] : [hex('#1a2038'), hex('#141a30')];
  for (let L = 0; L < 2; L++) for (let x = XL; x < XR; x++) { const tp = Math.round(118 + L * 10 - 8 * Math.abs(Math.sin((x + (o.sh || 0)) * (0.017 + L * 0.01) + L)) - 3 * Math.sin(x * 0.07 + L)); for (let y = Math.max(YT, tp); y < 150; y++) P(x, y, far[L]); }
  mountain(ts, o);
  if (o.clouds) { const k = clamp(o.clouds, 0, 1), cc = sky === 'day' ? hex('#f4f6f4') : hex('#d8c8d8'), ch = hex('#ffffff'); for (let i = 0; i < 12; i++) { const life = (hash(i * 2.9) + ts * 0.02) % 1, cx = Math.round(hash(i * 6.1) * 380 - 30 + Math.sin(ts * 0.3 + i) * 6), cy = Math.round(150 - k * (30 + hash(i * 3.3) * 60) - life * 10); fadeDraw(clamp(k * 1.4 - hash(i) * 0.4, 0, 1), () => puff(cx, cy, 16 + Math.round(hash(i * 8.8) * 16), cc, ch)); } }
  steps(ts, o);
  if (o.birds != null) { const k = o.birds; for (let i = 0; i < 7; i++) { const u = clamp(k * 1.3 - i * 0.05, 0, 1), x = lerp(-20 - i * 14, 176 + i * 6, u), y = lerp(40 + i * 5, 74 + (i % 3) * 6, u) + Math.sin(ts * 3 + i) * 2; if (u < 0.98) bird(x, y, Math.floor(ts * 6 + i) % 2, sky === 'day' ? hex('#2a2a30') : hex('#1a1420')); } }
  if (o.scroll != null) {
    const [x, y] = pathAt(o.scroll), xx = Math.round(x - (o.sh || 0)), yy = Math.round(y) - 14;
    glow(xx, yy + 6, 26, [170, 140, 70], 0.7, 4); R(xx - 3, yy, 7, 15, K.paper); R(xx - 4, yy - 1, 9, 1, K.wood3); R(xx - 4, yy + 15, 9, 1, K.wood3); column(xx - 2, yy + 1, 4, 2, 838, K.ink2, 1);
    for (let i = 0; i < 6; i++) { const [sx, sy] = pathAt(clamp(o.scroll - i * 0.03, 0, 1)); P(Math.round(sx - (o.sh || 0)), Math.round(sy) - 6 - i, i % 2 ? K.goldHi : K.gold); }
  }
  foothills(ts, o);
  if (o.du != null) { person(o.du, 172, 1, 'duYoung', { head: 'young', gait: o.duGait, wind: 1 }, ts); if (o.duGait == null) { const hx = o.du + 1; R(hx - 4, 172 - 49, 9, 1, mixc(K.skin, K.ink, 0.2)); } }
  if (o.old != null) person(o.old, 172, 1, 'duOld', { pose: 'staff', wind: 1 }, ts);
  if (sky === 'night' || sky === 'predawn') nightfall(0.25, 200, 60, 260);
}
// ---- the summit at dawn: a sea of clouds, small peaks poking out, the sun; a crowd seen from behind ----
// one person from behind, at the summit: o: {coat, cheer 0..1, phone, ancient (robe colour), hair}
function backFig(x, fy, s, ts, o) {
  const coat = o.ancient ? [o.ancient, mixc(o.ancient, K.white, 0.25), mixc(o.ancient, K.ink, 0.45), mixc(o.ancient, K.ink, 0.45)] : COAT;
  const w = Math.round(9 * s), h = Math.round(22 * s), sw = Math.floor(ts * 2 + x) % 2;
  for (let j = 0; j < h; j++) { const ww = Math.round(w * (0.7 + 0.3 * Math.min(1, j / 5))); R(x - ww, fy - h + j, ww * 2, 1, j < 1 ? coat[1] : coat[0]); P(x - ww, fy - h + j, coat[2]); P(x + ww - 1, fy - h + j, coat[2]); }
  if (!o.ancient) { R(x - w + 1, fy - h, w * 2 - 2, Math.round(3 * s), COAT[3]); R(x - 1, fy - h + 3, 2, h - 4, coat[2]); }
  const hr = Math.round(5 * s), hy = fy - h - hr + 1; disc(x, hy, hr, o.ancient ? K.hair : (o.hair || K.hair));
  if (o.ancient) { R(x - hr, hy - hr, hr * 2 + 1, 2, K.cap); disc(x, hy - hr - 1, 2, K.cap); }
  const ck = clamp(o.cheer || 0, 0, 1);
  if (ck > 0) { const up = Math.round(14 * s * ck) + (ck > 0.9 ? sw : 0); line(x - w + 1, fy - h + 3, x - w - 3, fy - h - up, coat[0], Math.max(2, Math.round(3 * s))); line(x + w - 2, fy - h + 3, x + w + 2, fy - h - up, coat[0], Math.max(2, Math.round(3 * s))); R(x - w - 4, fy - h - up - 2, 3, 3, K.skin); R(x + w + 1, fy - h - up - 2, 3, 3, K.skin); }
  if (o.phone) { const px = x + w - 1, py = fy - h - Math.round(8 * s); line(x + w - 2, fy - h + 4, px, py + 4, coat[0], 2); R(px - 3, py - 4, 6, 9, hex('#101018')); R(px - 2, py - 3, 4, 7, hex('#ffd8a0')); glow(px, py, 10, [120, 90, 50], 0.5, 3); }
}
// o: {sun 0..1, cheer 0..1, era 'now'|'all'|'du'|'none', phones}
function drawSummit(t, o) {
  const ts = step(t, 12), k = clamp(o.sun == null ? 1 : o.sun, 0, 1);
  vgrad(-240, 180, lerpPal(SKY_PREDAWN, SKY_SUNUP, sstep(0, 0.6, k)), 20, 130);
  const sx = 176, sy = Math.round(lerp(122, 64, k));
  if (k > 0.05) { glow(sx, sy, 40 + 90 * k, [180, 110, 50], 0.35 + 0.4 * k, 6); disc(sx, sy, 12, hex('#ffe8b0')); disc(sx, sy, 10, hex('#fff6dc')); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + ts * 0.15, r0 = 18 + Math.floor(ts * 4 + i) % 3; if (k > 0.4) { PA(Math.round(sx + Math.cos(a) * r0), Math.round(sy + Math.sin(a) * r0), hex('#fff0c0'), 0.7); } } }
  // the sea of clouds and the small peaks in it (一览众山小)
  const cl = lerpPal([hex('#5a4a70'), hex('#7a6488'), hex('#a888a0')], [hex('#d8a898'), hex('#f4c8a8'), hex('#fff0dc')], k);
  for (const [px, ph, pw] of [[30, 16, 22], [80, 10, 16], [118, 7, 12], [238, 12, 18], [282, 18, 24], [330, 9, 14]]) for (let j = 0; j < ph; j++) { const w = Math.round(pw * j / ph) + 1; R(px - w, 112 - ph + j, w * 2, 1, mixc(hex('#3a2e4e'), hex('#6a4e5e'), k * 0.5)); }
  for (let y = 110; y < 150; y++) for (let x = XL; x < XR; x++) { const wv = Math.sin(x * 0.06 + y * 0.4 + ts * 0.4) + Math.sin(x * 0.021 - y * 0.2); P(x, y, wv > 1.2 ? cl[2] : (y - 110) / 40 > bay(x, y) ? cl[0] : cl[1]); }
  for (let i = 0; i < 8; i++) { const cx = Math.round(((hash(i * 5.1) * 380 + ts * 2) % 400) - 40), cy = 110 + (i % 3) * 3; puff(cx, cy, 18 + (i % 3) * 6, cl[1], cl[2]); }
  if (k > 0.2) for (let x = sx - 40; x < sx + 40; x++) if ((x + Math.floor(ts * 3)) % 3 === 0) P(x, 113 + Math.round(Math.abs(x - sx) * 0.05), hex('#fff0c8'));
  // the summit rock
  const rock = hex('#2a2234'), rockHi = mixc(hex('#2a2234'), hex('#e0a080'), 0.35 * k);
  for (let x = XL; x < XR; x++) { const tp = Math.round(146 - 8 * Math.sin(x * 0.02 + 0.5) - 3 * Math.sin(x * 0.11)); for (let y = Math.max(YT, tp); y < YB; y++) P(x, y, y - tp < 2 ? rockHi : (h2(x >> 2, y >> 2) > 0.85 ? mixc(rock, K.ink, 0.3) : rock)); }
  const era = o.era || 'now', ch = o.cheer || 0;
  if (era === 'now' || era === 'all') {
    const N_ = 11;
    for (let i = 0; i < N_; i++) {
      const x = 14 + i * 30 + Math.round(hash(i * 2.2) * 10), s = 1.1 + (i % 3) * 0.25, fy = 186 + (i % 3) * 6;
      const anc = era === 'all' && i % 2 === 0 ? [hex('#7a5a3a'), hex('#4a5a6e'), hex('#6a4a5a'), hex('#5a6a4a'), hex('#8a6a4a')][(i / 2) % 5 | 0] : null;
      const myCheer = clamp(ch * 1.6 - hash(i * 7.7) * 0.6, 0, 1);
      backFig(x, fy, s, ts, { ancient: anc, cheer: anc ? 0 : myCheer, phone: !anc && o.phones && hash(i * 3.9) > 0.45 && myCheer < 0.5, hair: i % 4 === 1 ? hex('#4a2a1a') : null });
    }
  } else if (era === 'du') {
    // the imagined 杜甫 alone on the rock, the wind in his robe, looking out
    fadeDraw(o.ghost == null ? 1 : o.ghost, () => person(232, 147, -1, 'duYoung', { head: 'young', wind: 1, pose: 'stand' }, ts));
  }
}
// ---- the coats: three young people wrapped in rented army coats on the rocks, waiting for the sun; headlamps, breath in the cold ----
function coatSit(x, fy, d, ts, o) {
  const [c0, c1, c2, fur] = COAT;
  for (let j = 0; j < 40; j++) { const w = Math.round(j < 7 ? 10 + j * 1.2 : 18 + (j > 28 ? (j - 28) * 1.1 : 0)); for (let q = -w; q <= w; q++) P(x + q, fy - 40 + j, q * d > w - 3 ? c1 : q * d < -w + 3 ? c2 : (q + j * 3) % 17 === 0 ? c2 : c0); }
  for (let q = -12; q <= 12; q++) R(x + q, fy - 42 + Math.round(Math.abs(q) * 0.2), 1, 6, (q + 20) % 3 ? fur : mixc(fur, K.ink, 0.15));
  for (let k_ = 0; k_ < 5; k_++) R(x + d * 2, fy - 34 + k_ * 7, 2, 2, hex('#c8b060'));                  // brass buttons
  R(x - 16, fy - 20, 32, 7, c1); R(x - 16, fy - 14, 32, 1, c2); R(x - 3, fy - 19, 6, 5, K.skin2);     // arms wrapped round the knees, hands tucked in
  const nod = o.nod ? Math.floor(ts * 0.8 + x) % 3 === 0 ? 1 : 0 : 0, hx = x + d * 3, hy = fy - 49 + nod;
  disc(hx, hy, 9, K.skin); R(hx - d * 8, hy - 3, 3, 8, K.skin2); R(hx - 8, hy - 9, 17, 6, o.hat ? o.hat : K.hair); if (o.hat) R(hx - 8, hy - 4, 17, 1, mixc(o.hat, K.white, 0.3));
  R(hx - d * 8, hy - 5, 3, 6, o.hat || K.hair);
  if (o.lamp) { R(hx - 8, hy - 6, 17, 2, hex('#2a2a30')); R(hx + d * 6, hy - 7, 3, 4, hex('#e8e8ec')); if (o.lampOn) { glow(hx + d * 12, hy - 4, 30, [140, 130, 80], 0.55, 4); P(hx + d * 7, hy - 6, hex('#fffbe0')); } }
  const op = o.open == null ? 1 : o.open; if (op > 0.2) { R(hx + d * 4, hy, 2, 2, K.ink); } else R(hx + d * 3, hy + 1, 3, 1, K.ink);
  if (o.smile) R(hx + d * 3, hy + 5, 3, 1, K.skin3);
  // breath in the cold
  const life = (ts * 0.6 + x * 0.01) % 1; if (o.breath !== false && life < 0.6) for (let i = 0; i < 5; i++) PA(hx + d * (10 + life * 18 + i * 2), hy + 3 - life * 6 + Math.sin(i) * 2, hex('#e8eef8'), 0.4 * (1 - life / 0.6));
  if (o.phone) { line(x + d * 8, fy - 28, x + d * 14, fy - 20, c0, 4); R(x + d * 14 - 3, fy - 26, 7, 10, hex('#101018')); R(x + d * 14 - 2, fy - 25, 5, 8, hex('#a8c8f8')); glow(x + d * 14, fy - 22, 14, [60, 80, 120], 0.6, 3); }
}
// o: {k dawn 0..1, cheer 0..1}
function drawCoats(t, o) {
  const ts = step(t, 12), k = clamp(o.k || 0, 0, 1);
  vgrad(-240, 180, lerpPal(SKY_PREDAWN, SKY_SUNUP, k * 0.7), 10, 120);
  stars(ts, Math.round(50 * (1 - k)), 80);
  glow(300, 120, 160, [170, 90, 50], 0.25 + 0.45 * k, 6);
  for (let x = XL; x < XR; x++) { const tp = Math.round(112 + 6 * Math.sin(x * 0.03) + 3 * Math.sin(x * 0.09)); for (let y = Math.max(YT, tp); y < 132; y++) P(x, y, mixc(hex('#4a3a5e'), hex('#d8a090'), k * 0.4)); }
  for (let x = XL; x < XR; x++) { const tp = Math.round(128 - 10 * Math.sin(x * 0.015 + 1) - 3 * Math.sin(x * 0.1)); for (let y = Math.max(YT, tp); y < YB; y++) P(x, y, y - tp < 2 ? mixc(hex('#2a2234'), hex('#e0a080'), 0.3 * k) : h2(x >> 2, y >> 2) > 0.86 ? hex('#1c1626') : hex('#241e30')); }
  const lampOn = k < 0.5, ch = o.cheer || 0;
  coatSit(70, 176, 1, ts, { lamp: 1, lampOn, nod: k < 0.3, hat: hex('#a83a3a'), open: k < 0.25 ? 0.1 : 1, smile: k > 0.6 });
  coatSit(156, 182, 1, ts, { lamp: 1, lampOn, phone: k > 0.3, open: 1, smile: k > 0.6 });
  coatSit(244, 178, 1, ts, { lamp: 0, hat: hex('#3a4a7a'), open: 1, smile: k > 0.6 });
  if (ch > 0) for (const x of [70, 244]) { const up = Math.round(20 * ch); line(x + 8, 150, x + 14, 136 - up, COAT[0], 5); R(x + 12, 132 - up, 4, 4, K.skin); }
}
// ---- the phone: the sunrise photo, a post with a line of (made-up) text, a heart ----
function drawPhone(t, o) {
  const ts = step(t, 12);
  vgrad(-240, 180, SKY_SUNUP, 10, 150); glow(220, 90, 140, [170, 110, 50], 0.5, 5);
  for (let x = XL; x < XR; x++) for (let y = 128; y < YB; y++) P(x, y, (y - 128) / 30 > bay(x, y) ? hex('#2a2234') : hex('#3a2e44'));
  const x0 = 116, y0 = 14, sx = x0 + 4, sy = y0 + 6, sw = 80, sh2 = 140;
  R(x0, y0, 88, 156, hex('#0c0c12')); R(x0 + 2, y0, 84, 1, hex('#3a3a46'));
  // the photo
  for (let y = sy; y < sy + 82; y++) for (let x = sx; x < sx + sw; x++) { const u = (y - sy) / 82; P(x, y, u < 0.6 ? mixc(hex('#f8c080'), hex('#6a6aa0'), 1 - u / 0.6) : (Math.sin(x * 0.3 + y) > 0.7 ? hex('#fff0dc') : hex('#f0c0a8'))); }
  disc(sx + 40, sy + 46, 6, hex('#fff6dc')); glow(sx + 40, sy + 46, 18, [120, 80, 30], 0.5, 3);
  for (const [px, ph] of [[sx + 10, 8], [sx + 66, 10]]) for (let j = 0; j < ph; j++) R(px - Math.round(j * 0.9), sy + 52 - ph + j, Math.round(j * 1.8) + 1, 1, hex('#4a3a5a'));
  for (let i = 0; i < 4; i++) { R(sx + 6 + i * 18, sy + 72 - (i % 2) * 2, 4, 10, COAT[0]); disc(sx + 8 + i * 18, sy + 69 - (i % 2) * 2, 2, K.hair); }
  // the post: a line of made-up glyphs, a heart that pops
  R(sx, sy + 82, sw, sh2 - 82, hex('#f4f2ee'));
  disc(sx + 7, sy + 92, 4, hex('#e0a050')); glyphRow(sx + 15, sy + 89, 4, 5, 402, hex('#2a2a30'));
  const k = clamp(o.k || 0, 0, 1); glyphRow(sx + 4, sy + 104, Math.round(9 * k), 7, 911, hex('#1a1a20'));
  const pop = sstep(0.8, 0.95, k); if (pop > 0) { const hx = sx + 70, hy = sy + 128; const s = pop > 0.99 ? 1 : 2; R(hx - 3 * s, hy - 2 * s, 3 * s, 2 * s, hex('#e84a5a')); R(hx, hy - 2 * s, 3 * s, 2 * s, hex('#e84a5a')); R(hx - 3 * s, hy, 6 * s, 2 * s, hex('#e84a5a')); R(hx - 2 * s, hy + 2 * s, 4 * s, s, hex('#e84a5a')); }
  if (o.flash) { const f = clamp(1 - o.flash / 0.25, 0, 1); if (f > 0) RD(sx, sy, sw, 82, hex('#ffffff'), f); }
  // the hands, in gloves
  for (const [hx, d] of [[x0 - 4, 1], [x0 + 82, -1]]) { R(hx, y0 + 96, 10, 40, hex('#3a3a46')); R(hx, y0 + 96, 10, 2, hex('#5a5a66')); for (let i = 0; i < 3; i++) R(hx + (d > 0 ? 6 : -2), y0 + 70 + i * 9, 6, 7, hex('#3a3a46')); }
  R(x0 - 14, y0 + 130, 116, 30, COAT[0]); R(x0 - 14, y0 + 130, 116, 2, COAT[1]);
}
// ---- 洛阳, 736: the list of the passed on the wall; others crowd in, one jumps for joy; his name is not there ----
function drawList(t, o) {
  const ts = step(t, 12), k = clamp(o.k || 0, 0, 1);
  vgrad(-240, 180, SKY_SOFT, 30, 140);
  for (let x = XL; x < XR; x++) for (let y = 24; y < 150; y++) P(x, y, (y - 24) % 9 === 0 ? hex('#7a7266') : h2(x >> 3, y >> 2) > 0.88 ? hex('#a49a8a') : hex('#948a7a'));
  for (let x = XL; x < XR; x += 2) R(x, 18, 1, 6, hex('#2e3440')); R(XL, 22, BW + 2, 3, hex('#3a4050'));
  // the list: red header, columns of names (made-up glyphs)
  const bx = 150, by = 36, bw = 150, bh = 86;
  R(bx - 2, by - 2, bw + 4, bh + 4, hex('#5a1a14')); R(bx, by, bw, bh, K.paper); R(bx, by, bw, 10, hex('#b8281c'));
  for (let i = 0; i < 13; i++) column(bx + bw - 12 - i * 11, by + 14, 6, 8, 300 + i * 17, K.ink2, 1);
  const scan = Math.floor(k * 13); if (k > 0 && k < 1) RD(bx + bw - 13 - scan * 11, by + 13, 9, 68, hex('#ffe08a'), 0.5);
  for (let x = XL; x < XR; x++) for (let y = 150; y < YB; y++) P(x, y, (x + y * 3) % 13 === 0 ? hex('#7a6a56') : hex('#8a7a62'));
  // the crowd: one jumps (he passed), the others peer
  const cols = [hex('#7a5a3a'), hex('#4a5a6e'), hex('#6a4a5a'), hex('#5a6a4a')];
  for (let i = 0; i < 4; i++) { const jump = i === 2 ? Math.abs(Math.round(Math.sin(ts * 6) * 5)) : 0; person(176 + i * 30, 176 - jump - (i % 2) * 3, -1 + 2 * (i % 2), 'guest', { col: cols[i], head: i % 2 ? 'wrap' : 'cap', pose: i === 2 ? 'sing' : 'stand' }, ts); }
  // 杜甫 in front, facing the list; at the end, his head drops
  person(100, 178, 1, 'duYoung', { head: 'young', pose: o.sad ? 'bow' : 'stand', k: o.sad ? clamp(o.sad, 0, 1) * 0.5 : 0, wind: 0 }, ts);
}
// ---- the road across 齐鲁: fields, a river, the far hills; he walks with his bundle; 泰山 far off on the right ----
function drawRoad(t, o) {
  const ts = step(t, 12);
  vgrad(-240, 180, SKY_DAYM, 30, 120);
  for (let i = 0; i < 5; i++) { const cx = ((i * 83 + ts * 3) % 420) - 40, cy = 14 + i * 7; ell(cx, cy, 22, 3, hex('#eef4f8')); ell(cx + 8, cy - 2, 12, 3, hex('#ffffff')); }
  // 泰山 on the horizon: the same profile, far and small
  for (let x = XL; x < XR; x++) { const m = MT((x - 250) * 3 + 200), tp = Math.round(88 + (m - 34) / 3); for (let y = Math.max(YT, tp); y < 100; y++) P(x, y, hex('#8aa4c0')); }
  hills(ts, 116, [hex('#9ab4c4'), hex('#7a9a8a'), hex('#5a8a4a')], (o.drift || 0));
  for (let y = 112; y < YB; y++) for (let x = XL; x < XR; x++) { const band = Math.floor((y - 112) / 6 + Math.sin(x * 0.02) * 1.5) % 3; P(x, y, band === 0 ? hex('#6aa04a') : band === 1 ? hex('#88b858') : hex('#c8b860')); }
  for (let y = 118; y < YB; y++) { const cx = 160 + Math.sin(y * 0.08) * 30 - (y - 118) * 0.4, hw = 3 + (y - 118) * 0.3; for (let x = Math.round(cx - hw); x < cx + hw; x++) P(x, y, (x + y) % 7 === 0 ? hex('#b49870') : hex('#d0b488')); }
  geese(ts, 40, 30, 5, hex('#3a3a40'), 9);
  const wx = o.x == null ? 150 : o.x;
  R(wx - 9, 148, 7, 9, hex('#a88a5a')); R(wx - 9, 148, 7, 1, hex('#c8a87a'));
  person(wx, 176, 1, 'duYoung', { head: 'young', gait: ts * 7, wind: 1, pose: 'staff' }, ts);
}
// ---- the hard years, one picture each: k 0 a small office, 1 flight by night, 2 the thatched hut in the autumn wind, 3 the boat ----
function drawLife(t, o) {
  const ts = step(t, 12), k = o.k || 0;
  if (k === 0) {
    for (let y = YT; y < YB; y++) for (let x = XL; x < XR; x++) P(x, y, y > 140 ? hex('#3a2a1e') : x % 40 < 2 ? hex('#2a1e14') : hex('#4a3828'));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) R(40 + i * 18, 30 + j * 16, 14, 4, j % 2 ? K.paper : K.paperLo);
    R(120, 132, 110, 4, K.wood2); R(124, 136, 3, 14, K.wood1); R(224, 136, 3, 14, K.wood1);
    for (let i = 0; i < 6; i++) R(190 + (i % 2), 126 - i * 3, 22, 3, i % 2 ? K.paper : K.paperLo);
    R(140, 124, 3, 8, K.white); glow(141, 122, 40, [150, 100, 40], 0.6, 5); P(141, 122, K.flame);
    sitFig(168, 150, -1, ts, 'man', { col: ROBE.duMid[0], lit: -1, arm: 0.5, nod: Math.floor(ts) % 2 });
    nightfall(0.5, 141, 122, 160);
  } else if (k === 1) {
    vgrad(-240, 180, SKY_NIGHT, 30, 160); stars(ts, 40, 70);
    glow(250, 120, 120, [180, 60, 20], 0.6, 5);
    for (let x = XL; x < XR; x++) { const tp = Math.round(118 + 6 * Math.sin(x * 0.04)); for (let y = tp; y < YB; y++) P(x, y, y < tp + 2 ? hex('#5a2a1a') : hex('#14101a')); }
    for (let i = 0; i < 6; i++) { const sx = 220 + i * 12, life = (ts * 0.3 + i * 0.17) % 1; for (let j = 0; j < 8; j++) PA(sx + Math.round(Math.sin(j * 0.6 + ts) * 3), Math.round(116 - life * 60 - j * 3), hex('#4a3a3a'), 0.5 * (1 - life)); }
    for (let y = 140; y < YB; y++) for (let x = XL; x < XR; x++) if ((x * 3 + y * 7) % 19 === 0) P(x, y, hex('#2a2220'));
    person(140 - Math.round((ts * 8) % 30), 172, -1, 'duMid', { gait: ts * 7, wind: 1 }, ts);
    folk(170 - Math.round((ts * 8) % 30), 172, -1, 'woman', { gait: ts * 7 + 2 }, ts); folk(186 - Math.round((ts * 8) % 30), 172, -1, 'kid', { gait: ts * 7 + 1 }, ts);
  } else if (k === 2) {
    vgrad(-240, 180, SKY_AUTUMN, 30, 150);
    for (let x = XL; x < XR; x++) for (let y = 140; y < YB; y++) P(x, y, (x + y) % 11 === 0 ? hex('#7a6a3a') : hex('#8a7a46'));
    R(110, 96, 100, 46, hex('#8a6a46')); R(110, 96, 100, 2, hex('#a88a5a')); R(150, 112, 18, 30, hex('#3a2a1e'));
    for (let j = 0; j < 24; j++) { const w = 64 - Math.round(j * 1.2); R(160 - w, 96 - j, w * 2, 1, j % 3 ? hex('#c8a860') : hex('#a88a48')); }
    // straw torn off by the wind, flying
    for (let i = 0; i < 22; i++) { const life = (hash(i * 3.7) + ts * 0.5) % 1, x = 120 + life * 220 + hash(i) * 40, y = 80 - life * 50 + Math.sin(ts * 4 + i) * 5; line(x, y, x + 4, y - 1, hex('#d8b870')); }
    for (let i = 0; i < 20; i++) { const life = (hash(i * 9.1) + ts * 0.4) % 1; P(Math.round(XL + life * 340), Math.round(30 + hash(i * 2.2) * 120 + Math.sin(ts + i) * 4), hex('#e0d0a0')); }
    person(234, 170, -1, 'duOld', { pose: 'staff', wind: 1 }, ts);
  } else {
    vgrad(-240, 180, SKY_DUSKM, 30, 120);
    glow(240, 70, 60, [170, 100, 50], 0.5, 5); disc(240, 70, 8, hex('#ffe0a8'));
    hills(ts, 112, [hex('#8a6a7e'), hex('#6e5468'), hex('#4e3a50')], 0);
    river(ts, 112, [hex('#3a3a5a'), hex('#4a4a6a'), hex('#e8b080')]);
    boat(170, 138, ts, { lamp: 1 });
    const bob = Math.round(Math.sin(ts * 1.6) * 1); R(178, 120 + bob, 8, 10, ROBE.duOld[0]); disc(182, 116 + bob, 3, mixc(K.skin, hex('#b89070'), 0.3)); R(179, 112 + bob, 7, 2, hex('#4a3e30'));
  }
}
// ---- faces: the young 杜甫 (who 'du') against 泰山 or the dawn; the old one (who 'old') ----
function faceBg(ts, bg, o) {
  if (bg === 'night') { vgrad(-240, 180, SKY_NIGHT, 30, 160); stars(ts, 60, 100); mountain(ts, { sky: 'night', sh: 108 }); steps(ts, { sky: 'night', sh: 108, lamps: 0.6 }); return; }
  if (bg === 'dusk') { vgrad(-240, 180, SKY_DUSKM, 30, 160); mountain(ts, { sky: 'dusk', sh: 108 }); return; }
  vgrad(-240, 180, SKY_DAYM, 30, 160);
  for (let i = 0; i < 3; i++) { const cx = ((i * 113 + ts * 2.5) % 400) - 40, cy = 14 + i * 10; ell(cx, cy, 22, 3, hex('#eef4f8')); ell(cx + 8, cy - 2, 12, 3, hex('#ffffff')); }
  mountain(ts, { sky: 'day', sh: 108, split: o.split || 0 });
  if (o.birds != null) for (let i = 0; i < 5; i++) { const u = clamp(o.birds * 1.2 - i * 0.06, 0, 1), x = lerp(330 + i * 12, 96, u), y = lerp(20 + i * 4, 70, u); if (u < 0.98) bird(x, y, Math.floor(ts * 6 + i) % 2, hex('#2a2a30')); }
}
// o: {who, bg, look [x,y], open 0..1, wide, mouth 'closed'|'smile'|'open', sad, brows, split, birds, wind}
function drawFace(t, o) {
  const ts = step(t, 12), x = 160, y = 86, who = o.who || 'du', old = who === 'old', [robe, robeHi, robeLo, trim] = old ? ROBE.duOld : ROBE.duYoung;
  faceBg(ts, o.bg || 'mount', o);
  for (let j = 0; j < 260; j++) { const w = Math.round(Math.min(104, 26 + Math.sqrt(j * 240))), yy = y + 42 + j; if (yy >= YB) break; for (let q = -w; q <= w; q++) P(x + q, yy, Math.abs(q) > w - 4 ? robeLo : q < -w + 12 ? robeHi : (q + j * 2 + 400) % 23 === 0 ? robeLo : robe); }
  for (let j = 0; j < 22; j++) { R(x - 22 + j, y + 36 + j, 4, 2, old ? robeLo : trim); R(x + 18 - j, y + 36 + j, 4, 2, old ? robeLo : trim); }
  if (old) { R(x - 40, y + 70, 12, 10, hex('#5e5446')); R(x + 30, y + 84, 10, 8, hex('#5e5446')); }
  const sk = old ? mixc(K.skin, hex('#b89070'), 0.35) : K.skin, sk2 = K.skin2, rx = old ? 25 : 26, ry = old ? 31 : 29;
  R(x - rx - 4, y - 2, 5, 14, sk2); R(x + rx, y - 2, 5, 14, K.skin3);
  ell(x, y + 4, rx, ry, sk); ell(x, y - 10, rx - 1, 22, sk);
  for (let j = -32; j < 36; j++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 200)))); for (let q = -w; q <= -rx + 8; q++) P(x + q, y + 2 + j, sk2); for (let q = rx - 9; q <= w; q++) P(x + q, y + 2 + j, K.skinHi); }
  const wnd = o.wind ? Math.round(Math.sin(ts * 4) * 1.5) : 0;
  if (old) {
    const g = K.greyHi; R(x - 27, y - 30, 54, 10, g); ell(x, y - 34, 25, 8, g); R(x - 27, y - 30, 3, 16, K.grey); R(x + 24, y - 30, 3, 16, K.grey);
    R(x - 28, y - 44, 56, 12, hex('#4a3e30')); R(x - 26, y - 48, 52, 4, hex('#5a4e3e')); line(x + 26, y - 40, x + 38, y - 28 + wnd, hex('#4a3e30'), 3);
    for (let q = 0; q < 3; q++) R(x - 18 + q * 4, y - 22 + q * 0, 10, 1, sk2);                                  // lines on the brow
    R(x - 20, y + 10, 1, 8, sk2); R(x + 19, y + 10, 1, 8, sk2);
  } else {
    const hairC = K.hair; R(x - 27, y - 30, 54, 10, hairC); ell(x, y - 34, 25, 8, hairC); disc(x, y - 47, 10, hairC); R(x - 10, y - 46, 20, 3, trim);
    R(x - 27, y - 30, 3, 18, hairC); R(x + 24, y - 30, 3, 18, hairC); line(x + 10, y - 46, x + 24, y - 40 + wnd, trim, 2); line(x + 10, y - 45, x + 22, y - 36 + wnd, trim, 2);
  }
  const op = o.open == null ? 1 : o.open, lk = o.look || [0, 0], ey = y - 3, WHe = hex('#f2ece0'), wide = o.wide ? 2 : 0;
  for (const ex of [-20, 7]) {
    if (op < 0.15) { R(x + ex, ey + 3, 13, 2, K.ink2); R(x + ex + 1, ey + 5, 11, 1, sk2); }
    else { const eh = Math.max(2, Math.round((6 + wide) * op)), top = ey + (6 - eh); R(x + ex, top, 13, eh, WHe); R(x + ex + 4 + lk[0], top + (eh > 3 ? 1 : 0) + lk[1] + (lk[1] < 0 ? 0 : 0), 6, Math.min(5 + wide, eh), K.ink); R(x + ex + 5 + lk[0], top + 1 + Math.max(0, lk[1]), 2, 2, hex('#f8f0e0')); R(x + ex + 1, ey + 8, 11, 1, sk2); }
  }
  const brow = old ? K.greyHi : K.hair, up = o.brows || o.wide ? 3 : 0;
  if (o.sad) { line(x - 25, y - 10, x - 8, y - 15, brow, 3); line(x + 25, y - 10, x + 8, y - 15, brow, 3); } else { line(x - 25, y - 12 - up, x - 8, y - 13 - up, brow, 3); line(x + 25, y - 12 - up, x + 8, y - 13 - up, brow, 3); }
  R(x - 3, y + 3, 6, 10, sk2); R(x - 6, y + 12, 12, 2, K.skin3);
  const m = o.mouth || 'closed';
  if (old) { for (let j = 0; j < 24; j++) { const w = Math.max(2, 11 - Math.round(j * 0.4)); R(x - w, y + 18 + j, w * 2, 1, j % 5 === 4 ? K.grey : K.greyHi); } line(x - 3, y + 15, x - 14, y + 20, K.greyHi, 3); line(x + 3, y + 15, x + 14, y + 20, K.greyHi, 3); }
  else { R(x - 9, y + 15, 7, 1, hex('#3a2a20')); R(x + 3, y + 15, 7, 1, hex('#3a2a20')); }
  if (!old) {
    if (m === 'smile') { R(x - 8, y + 21, 16, 2, K.skin3); R(x - 10, y + 19, 3, 2, K.skin3); R(x + 7, y + 19, 3, 2, K.skin3); }
    else if (m === 'open') { R(x - 5, y + 19, 10, 5, hex('#4a1410')); R(x - 4, y + 19, 8, 1, K.white); }
    else R(x - 6, y + 21, 12, 2, K.skin3);
  } else if (m === 'open') R(x - 5, y + 18, 10, 3, hex('#4a1410'));
}
