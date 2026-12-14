// ---------- scenes: the face, the brush writing 28 characters, the prince's hall, 长安 (golden, then burning), the flight in the rain,
// the empty bed, the southern banquet, the boat, the meeting on the spring bank, the winter river ----------
const SKY_GOLD = ['#3a2a4a', '#6a3a4a', '#a8584a', '#d8884a', '#f0b860', '#ffe0a0'].map(hex);
const SKY_WAR = ['#0e0608', '#2a0c0c', '#4a1410', '#7a2210', '#a8401a', '#d06a2a'].map(hex);
const SKY_SOFT = ['#6a8ac0', '#8aa8d4', '#aac4e0', '#cadcea', '#e8eee8', '#fff4e4'].map(hex);
const SKY_WINTER = ['#3a4250', '#525a68', '#6e7682', '#8a929c', '#a8aeb4', '#c4c8cc'].map(hex);
const lerpPal = (a, b, k) => a.map((c, i) => mixc(c, b[i], k));
// a curved roof: eaves from x0 to x1 at y (the lower edge), h tall, the ends turned up
function roof(x0, x1, y, h, ts, col, hi) {
  const w = x1 - x0; col = col || K.tile; hi = hi || K.tileHi;
  for (let j = 0; j < h; j++) { const u = j / h, in0 = Math.round(x0 + w * 0.12 * u), in1 = Math.round(x1 - w * 0.12 * u); for (let x = in0; x < in1; x++) { const e = Math.min(x - x0, x1 - x), up = e < 12 ? Math.round((12 - e) * (12 - e) / 30) : 0; P(x, y - j - up, j === 0 ? hi : (x % 4 === 0 ? mixc(col, K.ink, 0.4) : j % 3 === 0 ? hi : col)); } }
  R(Math.round(x0 + w * 0.12), y - h - 1, Math.round(w * 0.76), 2, mixc(col, K.ink, 0.4));
}
function petals(ts, n, wind, k) { falling(ts, Math.round(n * (k == null ? 1 : k)), [K.peachHi, K.peach, hex('#ffffff'), K.peachLo], wind == null ? 0.35 : wind, 2); }

// the face, close. o: {who 'du'|'li', age 0 young / 1 old, bg 'hall'|'spring'|'boat'|'winter'|'war'|'dusk', open, look [x,y], mouth 'closed'|'open'|'sing'|'smile'|'tremble', talk, tear 0..1, sad, petals}
function drawFace(t, o) {
  const ts = step(t, 12), x = 160, y = 86, who = o.who || 'du', age = o.age || 0, bg = o.bg || 'spring';
  // what is behind
  if (bg === 'hall') { vgrad(-80, 180, ['#1a0c0a', '#2e1610', '#4a2416', '#6a3418', '#8a4a1e'].map(hex), 40, 240); for (let i = 0; i < 5; i++) { const lx = 20 + i * 70, ly = 30 + (i % 2) * 24; glow(lx, ly, 40, [150, 70, 20], 0.6, 5); ell(lx, ly, 5, 6, K.red); } for (let yy = YT; yy < YB; yy++) for (let xx = XL; xx < XR; xx++) if ((xx + yy) % 2) dimTo(xx, yy, hex('#2e1610'), 0.25); }
  else if (bg === 'war') { vgrad(-80, 180, SKY_WAR, 40, 240); for (let i = 0; i < 30; i++) { const life = (hash(i * 3.1) + ts * 0.3) % 1; PD(Math.round(hash(i * 7) * 320 + Math.sin(ts + i) * 6), Math.round(180 - life * 190), K.amber, 0.8 * (1 - life)); } }
  else if (bg === 'winter') { vgrad(-80, 180, SKY_WINTER, 40, 240); }
  else if (bg === 'boat') { vgrad(-80, 180, ['#141a2a', '#1e2a40', '#2e3e58', '#3e5070', '#56688a'].map(hex), 40, 240); river(ts, 150, [K.waterLo, hex('#2e4a64'), K.waterHi]); }
  else if (bg === 'dusk') { vgrad(-80, 180, SKY_DUSK, 40, 240); river(ts, 160, [hex('#4a3456'), hex('#7a4a5a'), hex('#ecc480')]); }
  else { vgrad(-80, 180, SKY_SOFT, 40, 240); hills(ts, 150, ['#9ab0c8', '#86a4b4', '#7a9a8a'].map(hex), 0); river(ts, 146, [hex('#6a94b4'), hex('#86aec8'), hex('#e8f4f8')]); for (let i = 0; i < 3; i++) tree(30 + i * 130, 200, 40, 30, [hex('#c8607a'), hex('#f49ab4'), hex('#ffd6e0')], ts, 2, 1); for (let yy = YT; yy < YB; yy++) for (let xx = XL; xx < XR; xx++) if ((xx + yy) % 2) dimTo(xx, yy, SKY_SOFT[3], 0.35); }
  // shoulders
  const key = who === 'du' ? (age ? 'duOld' : 'duBoy') : (age ? 'liOld' : 'liYoung'), [robe, robeHi, robeLo, trim] = ROBE[key];
  const thin = key === 'duOld', boy = key === 'duBoy';
  for (let j = 0; j < 260; j++) { const w = Math.round(Math.min(thin ? 96 : 110, (boy ? 22 : 28) + Math.sqrt(j * (thin ? 200 : 260)))), yy = y + 42 + j; if (yy >= YB) break; for (let q = -w; q <= w; q++) P(x + q, yy, Math.abs(q) > w - 4 ? robeLo : q < -w + 12 ? robeHi : (q + j * 2 + 400) % 23 === 0 ? robeLo : robe); if (thin && (j === 30 || j === 31)) R(x + 34, yy, 12, 1, hex('#5e5446')); }
  for (let j = 0; j < 22; j++) { R(x - 22 + j, y + 36 + j, 4, 2, key === 'liYoung' ? K.gold : robeLo); R(x + 18 - j, y + 36 + j, 4, 2, key === 'liYoung' ? K.gold : robeLo); }
  if (thin) for (let j = 30; j < 60; j += 8) R(x + 30, y + 50 + j, 10, 6, hex('#5e5446'));
  // head
  const sk = age ? mixc(K.skin, hex('#b89070'), 0.3) : K.skin, sk2 = K.skin2, rx = thin ? 25 : boy ? 27 : 29, ry = thin ? 32 : boy ? 28 : 30;
  R(x - rx - 4, y - 2, 5, 14, sk2); R(x + rx, y - 2, 5, 14, K.skin3);
  ell(x, y + 4, rx, ry, sk); ell(x, y - 10, rx - 1, 22, sk);
  for (let j = -32; j < 36; j++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 200)))); for (let q = -w; q <= -rx + 8; q++) P(x + q, y + 2 + j, sk2); for (let q = rx - 9; q <= w; q++) P(x + q, y + 2 + j, K.skinHi); }
  if (thin) { for (let j = 0; j < 14; j++) { P(x - 16, y + 8 + j, sk2); P(x + 15, y + 8 + j, sk2); P(x - 15, y + 9 + j, mixc(sk, sk2, 0.5)); } }   // hollow cheeks
  if (age) { R(x - 16, y - 20, 12, 1, sk2); R(x + 4, y - 22, 12, 1, sk2); R(x - 12, y - 25, 24, 1, sk2); line(x - 24, y + 4, x - 17, y + 10, sk2); line(x + 23, y + 4, x + 16, y + 10, K.skin3); R(x - 20, y + 5, 10, 1, sk2); R(x + 8, y + 5, 10, 1, sk2); }
  // hair / headwear
  if (key === 'duOld') { R(x - rx - 1, y - 34, rx * 2 + 2, 12, hex('#4a3e30')); ell(x, y - 38, rx - 3, 9, hex('#5a4e3e')); for (let xx = x - rx; xx < x + rx; xx += 3) P(xx, y - 30 + (xx % 2), hex('#3a3024')); R(x - rx - 1, y - 24, 4, 14, K.grey); R(x + rx - 3, y - 24, 4, 14, K.greyHi); line(x + rx, y - 30, x + rx + 10, y - 12, hex('#4a3e30'), 3); }
  else if (key === 'duBoy') { R(x - rx, y - 32, rx * 2, 12, K.hair); ell(x, y - 30, rx - 2, 8, K.hair); disc(x, y - 44, 8, K.hair); R(x - 7, y - 42, 14, 3, hex('#4a6a9a')); R(x + 5, y - 41, 3, 10, hex('#4a6a9a')); R(x - rx, y - 22, 3, 14, K.hair); R(x + rx - 3, y - 22, 3, 14, K.hair); for (let i = 0; i < 6; i++) R(x - 18 + i * 6, y - 22, 4, 2 + (i % 2), K.hair); }
  else if (key === 'liOld') { R(x - rx, y - 32, rx * 2, 10, K.white); ell(x, y - 30, rx - 2, 8, K.white); disc(x, y - 42, 8, K.white); R(x - 12, y - 42, 24, 2, K.wood3); for (let xx = x - rx; xx < x + rx; xx += 4) P(xx, y - 28, K.greyHi); R(x - rx, y - 22, 3, 16, K.greyHi); R(x + rx - 3, y - 22, 3, 16, K.white); }
  else { R(x - 30, y - 34, 60, 9, K.cap); R(x - 30, y - 34, 60, 1, K.capHi); ell(x, y - 46, 24, 13, K.cap); R(x - 20, y - 56, 6, 2, K.capHi); line(x + 32, y - 30, x + 44, y + 4, K.cap, 4); line(x - 32, y - 30, x - 42, y + 2, K.cap, 4); }
  // eyes and brows
  const op = o.open == null ? 1 : o.open, lk = o.look || [0, 0], ey = y - 3, WHe = hex('#f2ece0'), brow = key === 'liOld' ? K.white : key === 'duOld' ? K.grey : K.hair, sad = o.sad ? 1 : 0;
  for (const ex of [-20, 7]) {
    if (op < 0.15) { R(x + ex, ey + 3, 13, 2, K.ink2); R(x + ex + 1, ey + 5, 11, 1, sk2); }
    else { const eh = Math.max(2, Math.round((boy ? 7 : 6) * op)), top = ey + (6 - eh);
      R(x + ex, top, 13, eh, WHe); R(x + ex + 4 + lk[0], top + (eh > 3 ? 1 : 0) + lk[1], 6, Math.min(5, eh), K.ink); R(x + ex + 5 + lk[0], top + 1 + lk[1], 2, 2, hex('#f8f0e0'));
      if (age) { R(x + ex, top, 13, 1, sk2); R(x + ex + 1, ey + 8, 11, 1, sk2); R(x + ex + 2, ey + 9, 9, 1, mixc(sk, sk2, 0.5)); } else R(x + ex + 1, ey + 8, 11, 1, sk2); }
  }
  if (sad) { line(x - 25, y - 10, x - 8, y - 15, brow, 3); line(x + 25, y - 10, x + 8, y - 15, brow, 3); } else { line(x - 25, y - 12, x - 8, y - 13, brow, boy ? 3 : 3); line(x + 25, y - 12, x + 8, y - 13, brow, 3); }
  R(x - 3, y + 3, 6, 10, sk2); R(x - 6, y + 12, 12, 2, K.skin3);
  // beards
  const wnd = Math.floor(ts * 2) % 2;
  if (key === 'duOld') { for (let j = 0; j < 46; j++) { const w = Math.round(10 * (1 - j / 50) + 1); for (let q = -w; q <= w; q++) P(x + q + (j > 30 && wnd ? 1 : 0), y + 24 + j, (q * 3 + j * 5) % 7 === 0 ? K.white : (q + j) % 3 === 0 ? K.grey : K.greyHi); } line(x - 3, y + 17, x - 16, y + 26, K.greyHi, 2); line(x + 3, y + 17, x + 16, y + 26, K.greyHi, 2); }
  if (key === 'liOld') { for (let j = 0; j < 40; j++) { const w = Math.round(15 * (1 - j / 44) + 2); for (let q = -w; q <= w; q++) P(x + q, y + 22 + j, (q * 3 + j * 5) % 7 === 0 ? K.greyHi : K.white); } line(x - 3, y + 17, x - 20, y + 23, K.white, 3); line(x + 3, y + 17, x + 20, y + 23, K.white, 3); }
  if (key === 'liYoung') { line(x - 3, y + 16, x - 14, y + 20, K.hair, 2); line(x + 3, y + 16, x + 14, y + 20, K.hair, 2); R(x - 2, y + 28, 4, 5, K.hair); }
  const m = o.talk && Math.floor(ts * 6) % 2 ? 'open' : (o.mouth || 'closed'), mo = hex('#4a1410');
  if (m === 'sing') { const s = Math.floor(ts * 3) % 2; ell(x, y + 23, 6, 3 + s, mo); }
  else if (m === 'open') R(x - 5, y + 20, 10, 5, mo);
  else if (m === 'smile') { R(x - 9, y + 21, 18, 2, K.skin3); R(x - 11, y + 19, 3, 2, K.skin3); R(x + 8, y + 19, 3, 2, K.skin3); if (!age) { R(x - 24, y + 9, 6, 2, hex('#e88a6a')); R(x + 18, y + 9, 6, 2, hex('#e88a6a')); } }
  else if (m === 'tremble') { const q = Math.floor(ts * 8) % 2; R(x - 7, y + 22 + q, 14, 2, K.skin3); R(x - 9, y + 23, 3, 1, K.skin3); }
  else R(x - 7, y + 22, 14, 2, K.skin3);
  if ((key === 'liOld') && m !== 'sing' && m !== 'open') for (let q = -12; q <= 12; q++) if (Math.abs(q) > 6) P(x + q, y + 19, K.white);
  // tears
  const tr = clamp(o.tear || 0, 0, 1);
  if (tr > 0) for (const ex of [-14, 13]) { const len = Math.round(tr * 24); for (let j = 0; j < len; j++) R(x + ex + Math.round(j * (ex < 0 ? -0.08 : 0.08)), ey + 8 + j, 2, 1, j === len - 1 ? hex('#ffffff') : hex('#a8d4f0')); R(x + ex, ey + 6, 3, 2, hex('#cfe8f8')); }
  if (bg === 'spring' || o.petals) petals(ts, 26, 0.4);
  if (bg === 'winter') falling(ts, 60, [K.white, hex('#dde6ee')], 0.2, 1);
}

// lamplight, paper, a brush writing four columns of seven (made-up) characters; k 0..1
function drawWrite(t, o) {
  const ts = step(t, 12), k = clamp(o.k || 0, 0, 1);
  for (let y = YT; y < YB; y++) for (let x = XL; x < XR; x++) P(x, y, (x * 3 + y * 7) % 41 === 0 ? K.wood2 : y % 9 === 0 ? K.wood1 : hex('#3a2214'));
  R(84, 24, 152, 136, K.paper); for (let y = 24; y < 160; y++) for (let x = 84; x < 236; x++) if (h2(x, y) > 0.94) P(x, y, K.paperLo); R(84, 158, 152, 2, K.paperLo);
  const n = Math.floor(k * 28 + 1e-6);
  for (let c = 0; c < 4; c++) column(206 - c * 30, 34, 12, 7, 500 + c * 41, K.ink, clamp((n - c * 7) / 7, 0, 1));
  const ci = Math.min(27, n), cx = 206 - Math.floor(ci / 7) * 30 + 8, cy = 34 + (ci % 7) * 14 + 4, wob = Math.floor(ts * 8) % 2;
  if (k < 1) { line(cx + 4, cy - 2 + wob, cx + 34, cy - 40 + wob, K.wood3, 3); R(cx + 2, cy - 2 + wob, 4, 4, K.ink); R(cx + 30, cy - 46 + wob, 14, 16, ROBE.duOld[0]); R(cx + 30, cy - 40 + wob, 6, 6, K.skin); }
  R(260, 120, 12, 30, K.wood2); const fl = Math.floor(ts * 9) % 3; R(264, 112 - fl, 4, 8 + fl, K.flame); P(265, 110 - fl, K.flameHi); glow(266, 114, 200, [140, 90, 40], 0.75, 6);
  nightfall(0.5, 200, 90, 260);
}

// the prince's hall at night: lanterns, guests at low tables, 李龟年 singing on the rug, the boy behind the grown-ups.
// o: {cui (崔九's hall: green screens, a moon window), palace (the emperor's dais), boy, sing, nobody}
function drawHall(t, o) {
  const ts = step(t, 12);
  // back wall with lattice screens glowing gold
  for (let y = YT; y < 132; y++) for (let x = XL; x < XR; x++) P(x, y, y < 22 ? (y % 5 === 0 ? K.wood1 : K.wood2) : (x % 40 < 3 ? K.wood1 : y % 6 === 0 ? hex('#4a2416') : hex('#5a2c18')));
  for (let q = 0; q < 8; q++) { const sx = 4 + q * 40; for (let y = 34; y < 118; y++) for (let x = sx + 4; x < sx + 36; x++) { const lat = (x - sx) % 8 < 1 || (y - 34) % 10 < 1; P(x, y, lat ? hex('#3a1c10') : o.cui ? (h2(x >> 1, y >> 1) > 0.9 ? hex('#a8c890') : hex('#8ab070')) : (h2(x >> 1, y >> 1) > 0.9 ? hex('#ffe8a8') : hex('#e8b860'))); } }
  if (o.cui) { disc(160, 72, 30, hex('#1a1424')); disc(160, 72, 27, hex('#26304a')); disc(172, 62, 8, hex('#f4ecc8')); for (let i = 0; i < 5; i++) line(136 + i * 4, 98, 140 + i * 6, 52 + i * 3, hex('#2e4a2a'), 2); }
  for (const px of [0, 120, 200, 300]) { R(px, 0, 14, 132, K.pillar); R(px + 2, 0, 3, 132, K.pillarHi); R(px + 11, 0, 3, 132, K.pillarLo); }
  // floor: polished boards with reflections of the lanterns
  for (let y = 132; y < YB; y++) for (let x = XL; x < XR; x++) P(x, y, (x + Math.floor((y - 132) / 7) * 17) % 34 === 0 ? K.wood1 : (y - 132) % 7 === 0 ? K.wood2 : K.wood3);
  for (const lx of [40, 100, 160, 220, 280]) { lantern(lx, 26 + (lx % 3) * 2, ts, 1.2); for (let j = 0; j < 14; j++) PD(lx, 138 + j * 2, hex('#ffb060'), 0.4 - j * 0.025); }
  if (o.palace) { R(206, 70, 110, 60, hex('#3a1a10')); for (let j = 0; j < 10; j++) R(214 - j, 70 + j, 96 + j * 2, 1, j % 3 ? hex('#e0b050') : hex('#b88a2a')); R(240, 104, 46, 26, hex('#c89a3a')); seated(263, 128, -1, ts, 0, { col: hex('#d8b030') }); R(248, 82, 30, 3, hex('#ffe08a')); for (let i = 0; i < 2; i++) { R(222 + i * 70, 80, 3, 50, K.gold); } }
  // the rug and the singer
  ell(o.palace ? 116 : 160, 146, 42, 7, hex('#7a1a2a')); ell(o.palace ? 116 : 160, 146, 36, 5, hex('#9a2a3a'));
  if (!o.nobody) person(o.palace ? 116 : 160, 146, o.palace ? 1 : -1, 'liYoung', { pose: o.sing === false ? 'stand' : 'sing' }, ts);
  if (!o.palace) {
    // a pipa player seated to his left
    seated(112, 150, 1, ts, 3, { col: hex('#4a5a7a') }); line(108, 138, 124, 128, K.wood4, 3); ell(108, 140, 5, 6, K.wood3);
    // guests at tables, left and right
    for (let i = 0; i < 3; i++) { seated(30 + i * 30, 168 - (i % 2) * 4, 1, ts, i, { cup: 1, beard: i === 1 ? K.hair : null }); table(14 + i * 30, 166 - (i % 2) * 4, 30); }
    for (let i = 0; i < 3; i++) { seated(232 + i * 30, 168 - ((i + 1) % 2) * 4, -1, ts, i + 2, { cup: 1, beard: i === 2 ? K.greyHi : null }); table(218 + i * 30, 166 - ((i + 1) % 2) * 4, 30); }
    if (o.boy !== 0) person(o.bx || 286, 140, -1, 'duBoy', { pose: 'listen' }, ts);
  }
  // warm air: drifting motes
  for (let i = 0; i < 30; i++) { const life = (hash(i * 3.3) + ts * 0.05) % 1; PD(Math.round(hash(i * 7) * 320 + Math.sin(ts + i) * 5), Math.round(130 - life * 120), hex('#ffe0a0'), 0.5 * (1 - life)); }
}

// 长安 from a hill: k 0 a golden evening, lanterns in every street; k 1 burning, smoke, people running
function drawCity(t, o) {
  const ts = step(t, 12), k = clamp(o.k || 0, 0, 1), fire = sstep(0.25, 0.8, k);
  vgrad(-80, 120, lerpPal(SKY_GOLD, SKY_WAR, sstep(0.1, 0.7, k)), 80, 200);
  if (k < 0.5) { glow(250, 96, 120, [150, 80, 30], 0.8 * (1 - k * 2), 6); disc(250, 100, 12, mixc(hex('#ffdc9a'), hex('#c84a1a'), k * 2)); }
  hills(ts, 96, [mixc(hex('#8a6a7a'), hex('#4a1a1a'), k), mixc(hex('#6a4a5a'), hex('#3a1414'), k), mixc(hex('#4a3a4a'), hex('#2a0e0e'), k)], 0);
  // the pagoda
  const pg = mixc(hex('#3a2a34'), hex('#1a0a0a'), k); for (let f = 0; f < 7; f++) { const w = 14 - f, y0 = 92 - f * 9; R(64 - w, y0 - 7, w * 2, 7, pg); R(64 - w - 3, y0 - 8, w * 2 + 6, 2, mixc(pg, K.ink, 0.3)); if (f % 2 === 0) P(64, y0 - 4, k < 0.4 ? K.flame : pg); } R(63, 22, 2, 8, pg);
  // the city wall and rows of roofs
  for (let y = 98; y < YB; y++) for (let x = XL; x < XR; x++) P(x, y, mixc((y + x) % 7 === 0 ? hex('#3a2a2a') : hex('#4a3630'), hex('#1a0e0c'), k));
  const wl = mixc(hex('#6a5a5a'), hex('#2a1a1a'), k); R(XL, 98, BW, 10, wl); for (let x = XL - (XL % 10); x < XR; x += 10) R(x, 95, 6, 3, wl);
  for (let r = 0; r < 5; r++) { const yy = 112 + r * 14; for (let i = -1; i < 10; i++) { const x0 = i * 40 + (r % 2) * 20 - 10, id = r * 20 + i; roof(x0, x0 + 34, yy, 6, ts, mixc(K.tile, hex('#2a1414'), k), mixc(K.tileHi, hex('#6a2a1a'), k)); R(x0 + 6, yy + 1, 22, 7, mixc(hex('#8a5a3a'), hex('#2a1410'), k));
      if (k < 0.4 && hash(id) > 0.4) { glow(x0 + 17, yy + 4, 12, [150, 90, 30], 0.6, 4); R(x0 + 14, yy + 3, 2, 2, K.flame); R(x0 + 22, yy + 3, 2, 2, K.flame); }
      if (fire > 0 && hash(id * 3) < fire * 0.7) { const fl = Math.floor(ts * 9 + id) % 3; glow(x0 + 17, yy - 4, 26, [180, 70, 10], 0.9, 5); for (let q = 0; q < 4; q++) R(x0 + 8 + q * 5, yy - 6 - fl - (q % 2) * 3, 3, 6 + fl, q % 2 ? K.flame : K.ember); } } }
  // smoke columns
  if (fire > 0) for (let i = 0; i < 6; i++) { const sx = 30 + i * 56; for (let j = 0; j < 120; j++) { const life = (j / 120 + ts * 0.15) % 1, yy = 110 - j, xx = Math.round(sx + Math.sin(j * 0.08 + ts + i) * (4 + j * 0.15) + j * 0.3); for (let q = -Math.round(4 + j * 0.12); q <= Math.round(4 + j * 0.12); q++) PD(xx + q, yy, hex('#1a1010'), fire * 0.55 * (1 - j / 140)); } }
  // embers
  if (fire > 0) for (let i = 0; i < 50; i++) { const life = (hash(i * 3.7) + ts * (0.2 + hash(i) * 0.2)) % 1; P(Math.round(hash(i * 9.1) * 330 + Math.sin(ts * 2 + i) * 8), Math.round(170 - life * 170), life < 0.6 ? K.amber : K.ember); }
  // people on the road below: strolling (k 0) or running with bundles (k 1)
  for (let y = 168; y < YB; y++) for (let x = XL; x < XR; x++) P(x, y, mixc(hex('#5a4a3a'), hex('#2a1a14'), k));
  for (let i = 0; i < 9; i++) { const run = k > 0.6, sp = run ? 40 : 6, px = Math.round(((hash(i) * 400 + (run ? -1 : 1) * ts * sp * (0.7 + hash(i * 2) * 0.6)) % 400 + 400) % 400 - 40), py = 176 - (i % 3); R(px - 2, py - 10, 4, 8, [hex('#6a5a7a'), hex('#7a4a3a'), hex('#4a6a5a')][i % 3]); disc(px, py - 12, 2, K.skin2); if (run) { R(px + 2, py - 11, 4, 4, K.paperLo); if (Math.floor(ts * 8 + i) % 2) P(px - 2, py - 1, K.ink); } }
}

// the road in the rain at dusk: people fleeing, 杜甫 (middle years) with a bundle. o: {sx}
function drawFlight(t, o) {
  const ts = step(t, 12);
  vgrad(-80, 110, ['#1e2230', '#2a3040', '#3a4050', '#4a5060', '#5a6070'].map(hex), 80, 190);
  hills(ts, 104, ['#3a4050', '#2e3440', '#262a34'].map(hex), 0);
  for (let y = 100; y < YB; y++) for (let x = XL; x < XR; x++) { const road = Math.abs(x - (160 + (y - 100) * 0.4 - (180 - y) * 0.3)) < 6 + (y - 100) * 0.9; P(x, y, road ? ((x * 3 + y * 5) % 13 < 2 ? hex('#5a5048') : hex('#4a4038')) : (h2(x >> 1, y >> 1) > 0.85 ? hex('#3a4a34') : hex('#2e3a2a'))); if (road && (x + y * 3) % 23 === 0) P(x, y, hex('#8a92a0')); }
  // dead trees
  for (const [tx, th] of [[30, 60], [270, 50], [300, 40]]) { line(tx, 110, tx, 110 - th, K.ink2, 2); line(tx, 110 - th * 0.6, tx - 12, 110 - th, K.ink2); line(tx, 110 - th * 0.4, tx + 10, 110 - th * 0.8, K.ink2); }
  // refugees in the distance, small, walking away
  for (let i = 0; i < 10; i++) { const d = 0.3 + i * 0.07, py = Math.round(104 + i * 4), px = Math.round(160 - (i - 5) * 4 + (py - 100) * 0.4 - (180 - py) * 0.3 + Math.sin(i) * 6 - ((ts * 2) % 6)), s = Math.max(1, Math.round(d * 4)); R(px - s, py - s * 4, s * 2, s * 4, [hex('#3a3440'), hex('#4a3a34'), hex('#34403a')][i % 3]); R(px - s + 1, py - s * 5, s, s, hex('#6a4a3a')); }
  person(Math.round(o.sx == null ? 150 : o.sx), 170, 1, 'duMid', { gait: ts * 8, wind: 1 }, ts);
  const bx = Math.round(o.sx == null ? 150 : o.sx); R(bx - 10, 128, 9, 9, hex('#7a6a4a')); R(bx - 10, 128, 9, 1, hex('#9a8a6a')); line(bx - 6, 128, bx + 2, 134, hex('#5a4a2a'));
  // rain
  for (let i = 0; i < 220; i++) { const life = (hash(i * 3.7) + ts * (1.4 + hash(i) * 0.5)) % 1, x = Math.round(hash(i * 9.1) * 340 - 10 - life * 14), y = Math.round(life * 190 - 6); PA(x, y, hex('#a8b4c8'), 0.5); PA(x - 1, y + 2, hex('#a8b4c8'), 0.35); PA(x - 1, y + 3, hex('#a8b4c8'), 0.2); }
  shade(hex('#141828'), 0.2);
}

// a poor room at night: cold window light, a small empty bed with a folded quilt and a pair of tiny shoes; he kneels beside it. o: {kneel}
function drawHome(t, o) {
  const ts = step(t, 12);
  for (let y = YT; y < YB; y++) for (let x = XL; x < XR; x++) { const n = h2(x >> 2, y >> 2); P(x, y, y > 132 ? ((x + y * 2) % 17 === 0 ? hex('#2a2420') : hex('#3a322a')) : n > 0.85 ? hex('#4a443e') : hex('#3e3a36')); }
  for (let i = 0; i < 5; i++) line(30 + i * 60, 0, 34 + i * 60 + Math.round(hash(i) * 10), 30 + i * 6, hex('#2e2a26'));
  // the window and its moonlight on the floor
  R(200, 30, 50, 44, hex('#1a2234')); for (let q = 0; q < 4; q++) { R(200 + q * 16, 30, 2, 44, K.wood1); R(200, 30 + q * 14, 50, 2, K.wood1); } disc(230, 46, 5, hex('#dfe6f0'));
  for (let y = 74; y < YB; y++) { const x0 = Math.round(200 - (y - 74) * 0.9), x1 = x0 + 50; for (let x = x0; x < x1; x++) if (((x - x0) % 16) > 1) dimTo(x, y, hex('#9aaac8'), 0.18); }
  // the small bed: a low frame, a folded little quilt, the shoes
  R(110, 140, 90, 6, K.wood3); R(110, 140, 90, 1, K.wood4); R(112, 146, 4, 10, K.wood1); R(194, 146, 4, 10, K.wood1); R(112, 134, 86, 6, hex('#8a8070'));
  R(150, 126, 30, 8, hex('#6a7a9a')); R(150, 126, 30, 2, hex('#8a9aba')); R(150, 130, 30, 1, hex('#4a5a7a'));
  R(124, 152, 6, 3, hex('#7a2a2a')); R(132, 152, 6, 3, hex('#7a2a2a')); P(124, 152, hex('#a84a3a')); P(132, 152, hex('#a84a3a'));
  R(214, 150, 14, 4, hex('#5a5048')); R(216, 149, 10, 1, hex('#3a322a'));                       // an empty bowl
  if (o.kneel !== 0) person(78, 168, 1, 'duMid', { pose: 'kneel' }, ts);
  // dust in the moonlight
  for (let i = 0; i < 20; i++) { const life = (hash(i * 3.3) + ts * 0.03) % 1; PD(Math.round(170 + hash(i * 7) * 60 - life * 30), Math.round(70 + life * 100), hex('#dfe6f0'), 0.4 * (1 - life)); }
  shade(hex('#10141e'), 0.3);
}

// a banquet in the south, years later: a plain pavilion by the water, the old singer stands and sings; the guests weep (weep 0..1)
function drawFeast(t, o) {
  const ts = step(t, 12), wp = clamp(o.weep || 0, 0, 1);
  vgrad(-80, 120, ['#1a2030', '#2a3040', '#3e4656', '#565e6e', '#6e7684'].map(hex), 80, 200);
  river(ts, 96, [hex('#1e2a3a'), hex('#2a3a4e'), hex('#6a7a90')], 130);
  for (let i = 0; i < 6; i++) { const wx = 20 + i * 60; for (let j = 0; j < 30; j++) line(wx + j, 0, wx + j + Math.round(Math.sin(ts + i + j * 0.2) * 3), 20 + j * 2, hex('#2e4a34')); }
  // pavilion floor, posts, eave
  for (let y = 128; y < YB; y++) for (let x = XL; x < XR; x++) P(x, y, (y - 128) % 8 === 0 ? K.wood1 : (x + Math.floor((y - 128) / 8) * 11) % 31 === 0 ? K.wood1 : K.wood2);
  for (const px of [10, 296]) { R(px, 0, 12, 132, hex('#5a2a1e')); R(px + 2, 0, 2, 132, hex('#7a3a2a')); }
  for (let y = 0; y < 16; y++) for (let x = XL; x < XR; x++) P(x, y, y > 13 ? K.ink2 : (x % 6 === 0 ? K.wood0 : K.wood1));
  lantern(80, 22, ts, 1); lantern(240, 22, ts, 1);
  // guests
  const G = [[40, 166, 1], [74, 160, 1], [246, 160, -1], [280, 166, -1], [110, 172, 1], [212, 172, -1]];
  G.forEach(([gx, gy, d], i) => { seated(gx, gy, d, ts, i, { weep: hash(i * 5.1) < wp, cup: hash(i * 5.1) >= wp && i % 2, col: [hex('#5a5a6a'), hex('#6a5a4a'), hex('#4a5a5a'), hex('#5a4a5a'), hex('#6a6a5a'), hex('#4a4a5a')][i] }); table(gx - 14, gy - 2, 28); });
  person(160, 150, 1, 'liOld', { pose: 'sing' }, ts);
  nightfall(0.35, 160, 110, 230);
}

// the boat on the river (湘江). o: {season 'spring'|'dusk'|'night', pose, lamp}
function drawBoat(t, o) {
  const ts = step(t, 12), sea = o.season || 'dusk';
  const sky = sea === 'spring' ? SKY_SOFT : sea === 'night' ? SKY_NIGHT : SKY_DUSK;
  vgrad(-80, 110, sky, 80, 200);
  if (sea === 'dusk') { glow(250, 92, 120, [150, 80, 40], 0.8, 6); disc(250, 96, 11, hex('#ffd89a')); }
  if (sea === 'night') { disc(60, 30, 6, hex('#e8e4c8')); for (let i = 0; i < 40; i++) P(Math.round(hash(i * 7) * 330), Math.round(hash(i * 3) * 70), hex('#c8d0e8')); }
  hills(ts, 104, sea === 'spring' ? ['#9ab0c8', '#86a4b4', '#7a9a8a'].map(hex) : sea === 'night' ? ['#1e2a40', '#18223a', '#121a2e'].map(hex) : ['#6a5070', '#5a4058', '#3a2a3a'].map(hex), 0);
  const pal = sea === 'spring' ? [hex('#6a94b4'), hex('#86aec8'), hex('#e8f4f8')] : sea === 'night' ? [hex('#0c1424'), hex('#142034'), hex('#5a6a8a')] : [hex('#4a3456'), hex('#7a4a5a'), hex('#ecc480')];
  river(ts, 104, pal);
  // reeds at the bank
  for (let i = 0; i < 40; i++) { const rx = Math.round(hash(i * 3.1) * 340 - 10), rh = 8 + Math.round(hash(i * 7) * 14), sw = Math.round(Math.sin(ts * 2 + i) * 2); line(rx, 180, rx + sw, 180 - rh, sea === 'night' ? hex('#1a2228') : hex('#4a4a2a')); }
  boat(160, 140, ts, { lamp: o.lamp });
  person(186, 141, -1, 'duOld', { pose: o.pose || 'kneel' }, ts);
}

// spring by the river at 长沙: peach trees in bloom, petals falling, the boat moored; two old men. o: {du (x), li (x), liGait, bow 0..1, sit, petals, dusk, nofig, boat}
function drawMeet(t, o) {
  const ts = step(t, 12), dusk = o.dusk ? 1 : 0;
  vgrad(-80, 110, dusk ? SKY_DUSK : SKY_SOFT, 80, 200);
  if (dusk) { glow(220, 92, 130, [150, 80, 40], 0.8, 6); disc(220, 96, 12, hex('#ffd89a')); } else { glow(250, 20, 100, [70, 60, 30], 0.6, 5); }
  hills(ts, 100, dusk ? ['#6a5070', '#5a4058', '#4a3448'].map(hex) : ['#a8bccc', '#94acb8', '#86a28e'].map(hex), 0);
  river(ts, 100, dusk ? [hex('#4a3456'), hex('#7a4a5a'), hex('#ecc480')] : [hex('#6a94b4'), hex('#86aec8'), hex('#e8f4f8')], 132);
  if (o.boat !== 0) boat(60, 124, ts, {});
  // the bank: grass, a path, fallen petals on the ground
  for (let y = 132; y < YB; y++) for (let x = XL; x < XR; x++) { const n = h2(x >> 1, y >> 1); P(x, y, n > 0.975 ? (dusk ? hex('#d88a8a') : K.peachHi) : n > 0.92 ? (dusk ? hex('#6a5a3a') : hex('#72a44c')) : (y - 132) / 48 > bay(x, y) ? (dusk ? hex('#3a3428') : hex('#4a7a34')) : (dusk ? hex('#4a4030') : hex('#5e9440'))); }
  for (let x = XL; x < XR; x++) if (x % 3 === 0) P(x, 131, dusk ? hex('#4a4030') : hex('#86b45a'));
  for (const [tx, tb, th, tr] of [[118, 140, 30, 22], [262, 142, 34, 26], [-10, 150, 30, 24], [340, 150, 30, 22]]) tree(tx, tb, th, tr, dusk ? [hex('#6a3a4a'), hex('#a8607a'), hex('#d890a0')] : [hex('#c8607a'), hex('#f49ab4'), hex('#ffd6e0')], ts, 1, 1);
  if (!o.nofig) {
    const bow = clamp(o.bow || 0, 0, 1), dx = o.du == null ? 150 : o.du, lx = o.li == null ? 190 : o.li;
    person(Math.round(dx), 166, 1, 'duOld', { pose: bow > 0 ? 'bow' : (o.duPose || 'staff'), k: bow }, ts);
    person(Math.round(lx), 166, -1, 'liOld', { pose: bow > 0 ? 'bow' : 'stand', k: bow, gait: o.liGait }, ts);
  }
  petals(ts, 60, 0.35, o.petals == null ? 1 : o.petals);
}

// winter: the boat alone on the grey river, snow, the lamp going out (lamp 1..0)
function drawWinter(t, o) {
  const ts = step(t, 12);
  vgrad(-80, 110, SKY_WINTER, 80, 200);
  hills(ts, 100, ['#8a929c', '#727a86', '#5e6672'].map(hex), 0);
  river(ts, 100, [hex('#3a424e'), hex('#4a525e'), hex('#9aa2ac')]);
  for (let i = 0; i < 50; i++) { const rx = Math.round(hash(i * 3.1) * 340 - 10), rh = 6 + Math.round(hash(i * 7) * 16); line(rx, 180, rx + 1, 180 - rh, hex('#6a6050')); P(rx + 1, 180 - rh, K.white); }
  boat(170, 132, ts, { lamp: o.lamp, snow: 1 });
  falling(ts, 90, [K.white, hex('#dde6ee')], 0.15, 1);
  if (o.lamp != null && o.lamp < 0.5) shade(hex('#1a1e28'), (0.5 - o.lamp) * 0.6);
}
