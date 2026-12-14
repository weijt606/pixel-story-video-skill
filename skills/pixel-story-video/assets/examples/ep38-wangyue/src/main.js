// ---------- cut list: every shot starts on a narration cue ----------
const N = window.NARR, CUE = N.cue, END = N.end, CARD = N.card;
const S = (id) => CUE[id][0], D = (id) => CUE[id][1];
const cv = document.getElementById('px'), ctx = cv.getContext('2d'), IMG = ctx.createImageData(W, H);
const ip = (a, b, k) => Math.round(lerp(a, b, clamp(k, 0, 1)));
const blinkAt = (lt, times) => times.some((b) => lt > b && lt < b + 0.14);
const F = (id, k) => S(id) + D(id) * k;
const c_ = S;
const SHOTS = [
  // hook: today. 泰山 at night, a line of headlamps up the steps; the coats waiting on the rocks; the sun jumps out, the cheer; the photo
  [0, (lt, t) => view(ip(60, 40, lt / 6), ip(-20, 0, lt / 6), 2, () => drawTaishan(t, { sky: 'night', lamps: 1 }))],
  [S('h2'), (lt, t) => view4(ip(156, 150, lt / 2.5), ip(56, 40, lt / 2.5), () => drawTaishan(t, { sky: 'night', lamps: 1 }))],
  [F('h2', 0.45), (lt, t) => view(0, ip(6, 0, lt / 3), 2, () => drawCoats(t, { k: sstep(0, D('h2') * 0.6, lt) * 0.35 }))],
  [S('h3'), (lt, t) => view(0, ip(10, 0, lt / 2), 2, () => drawSummit(t, { sun: sstep(0, D('h3') * 0.55, lt), cheer: sstep(D('h3') * 0.5, D('h3') * 0.7, lt), phones: 1 }))],
  [S('h4'), (lt, t) => view(0, ip(4, 0, lt / D('h4')), 2, () => drawPhone(t, { k: sstep(0.4, D('h4') + 0.3, lt), flash: lt }))],
  // h5: the whole mountain at dawn from below; the people at the top. Then (a1) the match cut: the same silhouette, 1300 years earlier
  [S('h5'), (lt, t) => view(ip(20, 30, lt / 4), 0, 2, () => drawTaishan(t, { sky: 'dawn', sun: 0.6 + 0.2 * sstep(0, 3, lt), lamps: 0.3 }))],
  [S('a1'), (lt, t) => view(30, 0, 2, () => {
    const k = sstep(0.1, 1.4, lt);
    drawTaishan(t, { sky: 'dawn', sun: 0.8, lamps: 0.3 * (1 - k) });
    fadeDraw(k, () => drawTaishan(t, { sky: 'day', du: ip(60, 120, (lt - 0.6) / (D('a1') * 0.6)), duGait: lt < D('a1') * 0.6 + 0.6 ? t * 7 : null }));
  })],
  [F('a1', 0.68), (lt, t) => view(0, ip(4, 0, lt / 1.5), 2, () => drawFace(t, { look: [2, -2], open: blinkAt(lt, [0.9]) ? 0 : 1, wind: 1 }))],
  // 洛阳: the list; his name is not on it
  [S('a2'), (lt, t) => view(ip(0, 20, lt / D('a2')), 0, 2, () => drawList(t, { k: sstep(0.3, D('a2') * 0.8, lt), sad: sstep(D('a2') * 0.8, D('a2') + 0.2, lt) }))],
  // the road across 齐鲁
  [S('a3'), (lt, t) => view(ip(0, 30, lt / D('a3')), 0, 2, () => drawRoad(t, { x: ip(110, 190, lt / D('a3')), drift: lt * 8 }))],
  // at the foot: he looks up (tilt up the mountain)
  [S('a4'), (lt, t) => view(0, ip(30, 0, lt / D('a4')), 2, () => drawTaishan(t, { sky: 'day', du: ip(96, 120, lt / (D('a4') * 0.5)), duGait: lt < D('a4') * 0.5 ? t * 7 : null }))],
  [F('a4', 0.7), (lt, t) => view(0, ip(6, 0, lt / 1.5), 2, () => drawFace(t, { look: [-1, -4], open: 1, wind: 1 }))],
  // 岱宗夫如何？齐鲁青未了: the mountain, then the endless green ranges either side
  [S('p1'), (lt, t) => view(ip(40, 20, lt / 3), ip(0, -10, lt / 3), 2, () => drawTaishan(t, { sky: 'day' }))],
  [S('p2'), (lt, t) => view(ip(-60, 120, lt / (D('p2') + 0.6)), 0, 2, () => drawTaishan(t, { sky: 'day' }))],
  [S('b1'), (lt, t) => view(ip(120, 20, lt / D('b1')), ip(-6, 0, lt / D('b1')), 2, () => drawTaishan(t, { sky: 'day', du: 150 }))],
  // 造化钟神秀，阴阳割昏晓: the light gathers; one side gold, the other in shadow
  [S('p3'), (lt, t) => view(ip(40, 40, 1), ip(-10, 0, lt / 3), 2, () => drawTaishan(t, { sky: 'day', split: sstep(0, 2.5, lt) * 0.5 }))],
  [S('p4'), (lt, t) => view(40, 0, 2, () => drawTaishan(t, { sky: 'day', split: 0.5 + sstep(0, D('p4'), lt) * 0.5 }))],
  [S('b2'), (lt, t) => view(ip(40, 20, lt / D('b2')), 0, 2, () => drawTaishan(t, { sky: 'day', split: 1 - sstep(D('b2') * 0.7, D('b2'), lt) * 0.4 }))],
  // 荡胸生曾云，决眦入归鸟: clouds welling up the slopes; the birds flying home into the mountain; his eyes wide
  [S('p5'), (lt, t) => view(ip(40, 30, lt / 3), 0, 2, () => drawTaishan(t, { sky: 'day', clouds: sstep(0, D('p5') + 0.6, lt) }))],
  [S('p6'), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { look: [ip(3, -2, lt / D('p6')), -3], wide: 1, open: 1, wind: 1, birds: sstep(0, D('p6') + 0.4, lt) }))],
  [S('b3'), (lt, t) => view(ip(30, 40, lt / D('b3')), 0, 2, () => drawTaishan(t, { sky: 'dusk', clouds: 1, birds: sstep(D('b3') * 0.3, D('b3'), lt) }))],
  // 会当凌绝顶，一览众山小: the imagined summit (the same summit the hook showed), and him on it
  [S('p7'), (lt, t) => view(0, ip(-10, 0, lt / 3), 2, () => drawSummit(t, { sun: 1, era: 'du', ghost: sstep(0.2, 1.6, lt) }))],
  [S('p8'), (lt, t) => view(ip(0, 20, lt / 3), ip(0, 10, lt / 3), 2, () => drawSummit(t, { sun: 1, era: 'du' }))],
  [S('c1'), (lt, t) => view(0, ip(6, 0, lt / 2), 2, () => drawFace(t, { look: [0, -4], open: 1, mouth: 'smile', brows: 1, wind: 1 }))],
  // the title: 望岳. He never went up; he stood at the foot, looking. The close shot pulls back to show how small he is
  [S('c2'), (lt, t) => view4(ip(96, 60, lt / (D('c2') * 0.5)), ip(92, 60, lt / (D('c2') * 0.5)), () => drawTaishan(t, { sky: 'day', du: 120 }))],
  [F('c2', 0.5), (lt, t) => view(ip(10, 0, lt / 3), 0, 2, () => drawTaishan(t, { sky: 'day', du: 120 }))],
  [S('c3'), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { look: [1, -3], open: blinkAt(lt, [2.4]) ? 0 : 1, mouth: 'smile', wind: 1 }))],
  // later: the old 杜甫 at the foot of the mountain at dusk; the hard years one by one
  [S('d1'), (lt, t) => view(ip(0, 10, lt / D('d1')), ip(10, 0, lt / D('d1')), 2, () => drawTaishan(t, { sky: 'dusk', old: 110 }))],
  [F('d1', 0.55), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { who: 'old', bg: 'dusk', look: [-1, -3], open: 0.8, sad: 1 }))],
  [S('d2'), (lt, t) => view(0, 0, 2, () => drawLife(t, { k: 0 }))],
  [F('d2', 0.22), (lt, t) => view(0, 0, 2, () => drawLife(t, { k: 1 }))],
  [F('d2', 0.42), (lt, t) => view(0, 0, 2, () => drawLife(t, { k: 2 }))],
  [F('d2', 0.62), (lt, t) => view(ip(0, 20, lt / 3), 0, 2, () => drawLife(t, { k: 3 }))],
  // the poem goes up the steps without him
  [S('d3'), (lt, t) => view(ip(40, 40, 1), ip(10, -6, lt / D('d3')), 2, () => drawTaishan(t, { sky: 'day', scroll: sstep(0.2, D('d3') + 0.2, lt) }))],
  // the summit through the centuries: robes and army coats side by side
  [S('e1'), (lt, t) => view(ip(0, 10, lt / D('e1')), 0, 2, () => drawSummit(t, { sun: 1, era: 'all', cheer: 0.2 }))],
  // today again: the night climbers
  [S('f1'), (lt, t) => view(ip(40, 30, lt / D('f1')), ip(0, -10, lt / D('f1')), 2, () => drawTaishan(t, { sky: 'night', lamps: 1 }))],
  [F('f1', 0.5), (lt, t) => view(0, 0, 2, () => drawCoats(t, { k: 0.2 + sstep(0, 3, lt) * 0.2 }))],
  // 感悟: before the top: the line of lamps, and the sun coming up over the peak
  [S('g1'), (lt, t) => view(40, ip(0, -6, lt / D('g1')), 2, () => drawTaishan(t, { sky: 'predawn', lamps: 1 }))],
  [S('g2'), (lt, t) => view(40, ip(-6, 0, lt / D('g2')), 2, () => drawTaishan(t, { sky: 'predawn', lamps: 1 - 0.5 * sstep(0, D('g2'), lt), sun: sstep(0, D('g2') + 1, lt) }))],
  [CARD, (lt, t) => { view(40, 0, 2, () => drawTaishan(t, { sky: 'dawn', sun: 1, lamps: 0.2 })); shade(hex('#141228'), 0.35 + clamp(lt / 0.5, 0, 1) * 0.25); }],
].sort((a, b) => a[0] - b[0]);
function renderAt(t) {
  t = clamp(t, 0, END - 0.001);
  let k = 0; while (k + 1 < SHOTS.length && SHOTS[k + 1][0] <= t + 1e-6) k++;
  target(MAIN, W, H); SHOTS[k][1](t - SHOTS[k][0], t); target(MAIN, W, H);
  const d = IMG.data; for (let i = 0, j = 0; i < W * H * 3; i += 3, j += 4) { d[j] = MAIN[i]; d[j + 1] = MAIN[i + 1]; d[j + 2] = MAIN[i + 2]; d[j + 3] = 255; }
  ctx.putImageData(IMG, 0, 0);
}

window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const clock = { t: 0 };
tl.to(clock, { t: END, duration: END, ease: 'none', onUpdate: () => renderAt(tl.time()) }, 0);
// overlays move in steps, never in fades: pixel art has no half-transparent in-betweens
document.querySelectorAll('.poem').forEach((el) => {
  const id = el.dataset.id, cs = el.querySelectorAll('i'), a = S(id), d = D(id);
  cs.forEach((c, i) => tl.set(c, { opacity: 1 }, a + 0.05 + (d * 0.86 * i) / cs.length));
});
document.querySelectorAll('.big i').forEach((c) => { const sec = c.closest('section'); tl.set(c, { opacity: 1 }, parseFloat(sec.dataset.start) + parseFloat(c.parentNode.dataset.d || 0.3) + [...c.parentNode.children].indexOf(c) * 0.07); });
document.querySelectorAll('.wis .ln').forEach((el) => { const id = el.dataset.id, cs = el.querySelectorAll('i'); cs.forEach((ch, i) => tl.set(ch, { opacity: 1 }, S(id) + 0.05 + (D(id) * 0.9 * i) / cs.length)); });
document.querySelectorAll('#card .col i').forEach((c, i) => tl.set(c, { opacity: 1 }, CARD + 0.25 + i * 0.03));
window.__timelines['main'] = tl;
renderAt(0);
