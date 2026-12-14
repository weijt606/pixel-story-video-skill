// ---------- scenes: one draw function per place, each taking (t, options) (write per episode) ----------
// A scene draws its whole 320x180 world (plus margin for camera moves) every frame. Animate with ts = step(t, 12): pixel art
// moves on twos. Keep every option deterministic (no Math.random): the renderer seeks frames out of order.

// placeholder establishing shot: sky, hills, water, a moon. Replace with the episode's own places.
function drawLand(t, o) {
  o = o || {}; const ts = step(t, 12), kind = o.sky || 'dusk';
  sky(kind, 130);
  if (kind === 'night') stars(ts, 70, 120);
  if (o.moon !== false && kind !== 'day') moonDisc(o.mx || 250, o.my || 36, 12, 0.6);
  hills(120, 40, hex('#3a3a5a'), 1.3); hills(132, 30, hex('#2a2a44'), 2.7);
  waterBand(132, 200, ts, K.waterLo, K.water);
}

// the face, close: the series' signature shot and the cover. o: {bg, robe, hair 'bun'|'cap'|'grey', look [x,y], open 0..1,
// mouth 'closed'|'smile'|'open', sad, tear 0..1, mx/my (moon), wind}. The face sits at (160, 86); the cover frames it at view(70, 0, 2).
function faceBg(ts, o) {
  const bg = o.bg || 'night';
  sky(bg === 'day' ? 'day' : bg === 'dusk' ? 'dusk' : 'night', 180);
  if (bg === 'night') { stars(ts, 60, 100); moonDisc(o.mx == null ? 100 : o.mx, o.my == null ? 30 : o.my, 12, 0.6); }
  hills(150, 36, bg === 'day' ? hex('#4a7a4a') : hex('#262a44'), 1.7);
}
function drawFace(t, o) {
  o = o || {}; const ts = step(t, 12), x = 160, y = 86, [robe, robeHi, robeLo, trim] = ROBE[o.robe || 'blue'];
  faceBg(ts, o);
  for (let j = 0; j < 260; j++) { const w = Math.round(Math.min(104, 26 + Math.sqrt(j * 240))), yy = y + 42 + j; if (yy >= YB) break; for (let q = -w; q <= w; q++) P(x + q, yy, Math.abs(q) > w - 4 ? robeLo : q < -w + 12 ? robeHi : (q + j * 2 + 400) % 23 === 0 ? robeLo : robe); }
  for (let j = 0; j < 22; j++) { R(x - 22 + j, y + 36 + j, 4, 2, trim); R(x + 18 - j, y + 36 + j, 4, 2, trim); }
  const sk = K.skin, sk2 = K.skin2, rx = 26, ry = 29;
  R(x - rx - 4, y - 2, 5, 14, sk2); R(x + rx, y - 2, 5, 14, K.skin3);
  ell(x, y + 4, rx, ry, sk); ell(x, y - 10, rx - 1, 22, sk);
  for (let j = -32; j < 36; j++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + 200)))); for (let q = -w; q <= -rx + 8; q++) P(x + q, y + 2 + j, sk2); for (let q = rx - 9; q <= w; q++) P(x + q, y + 2 + j, K.skinHi); }
  const wnd = o.wind ? Math.round(Math.sin(ts * 4) * 1.5) : 0, hair = o.hair || 'bun', hc = hair === 'grey' ? K.greyHi : K.hair;
  R(x - 27, y - 30, 54, 10, hc); ell(x, y - 34, 25, 8, hc); R(x - 27, y - 30, 3, 18, hc); R(x + 24, y - 30, 3, 18, hc);
  if (hair === 'cap') { R(x - 28, y - 50, 56, 22, K.cap); R(x - 28, y - 50, 56, 3, K.capHi); line(x + 28, y - 40, x + 44, y - 44 + wnd, K.cap, 3); line(x - 28, y - 40, x - 44, y - 44 - wnd, K.cap, 3); }
  else { disc(x, y - 47, 10, hc); R(x - 10, y - 46, 20, 3, trim); line(x + 10, y - 46, x + 24, y - 40 + wnd, trim, 2); }
  const op = o.open == null ? 1 : o.open, lk = o.look || [0, 0], ey = y - 3, WHe = hex('#f2ece0');
  for (const ex of [-20, 7]) {
    if (op < 0.15) { R(x + ex, ey + 3, 13, 2, K.ink2); R(x + ex + 1, ey + 5, 11, 1, sk2); }
    else { const eh = Math.max(2, Math.round(6 * op)), top = ey + (6 - eh); R(x + ex, top, 13, eh, WHe); R(x + ex + 4 + lk[0], top + (eh > 3 ? 1 : 0) + lk[1], 6, Math.min(5, eh), K.ink); R(x + ex + 5 + lk[0], top + 1 + Math.max(0, lk[1]), 2, 2, hex('#f8f0e0')); R(x + ex + 1, ey + 8, 11, 1, sk2); }
  }
  const brow = hair === 'grey' ? K.greyHi : K.hair;
  if (o.sad) { line(x - 25, y - 10, x - 8, y - 15, brow, 3); line(x + 25, y - 10, x + 8, y - 15, brow, 3); } else { line(x - 25, y - 12, x - 8, y - 13, brow, 3); line(x + 25, y - 12, x + 8, y - 13, brow, 3); }
  R(x - 3, y + 3, 6, 10, sk2); R(x - 6, y + 12, 12, 2, K.skin3);
  const m = o.mouth || 'closed', mc = hex('#7a3a2a');
  if (m === 'smile') { R(x - 9, y + 20, 18, 2, mc); R(x - 11, y + 18, 3, 2, mc); R(x + 8, y + 18, 3, 2, mc); }
  else if (m === 'open') { R(x - 6, y + 18, 12, 6, hex('#3a1a14')); R(x - 6, y + 18, 12, 1, mc); }
  else R(x - 8, y + 20, 16, 2, mc);
  if (hair === 'grey') for (let j = 0; j < 20; j++) { const w = Math.max(2, 10 - Math.round(j * 0.4)); R(x - w, y + 24 + j, w * 2, 1, j % 5 === 4 ? K.grey : K.greyHi); }
  if (o.tear) { const k = clamp(o.tear, 0, 1); R(x - 16, ey + 9, 2, Math.round(2 + k * 14), hex('#a8d0f0')); }
}
