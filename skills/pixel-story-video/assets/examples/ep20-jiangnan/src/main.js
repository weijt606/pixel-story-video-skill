// ---------- cut list: every shot starts on a narration cue ----------
const N = window.NARR, CUE = N.cue, END = N.end, CARD = N.card;
const S = (id) => CUE[id][0], D = (id) => CUE[id][1];
const cv = document.getElementById('px'), ctx = cv.getContext('2d'), IMG = ctx.createImageData(W, H);
const ip = (a, b, k) => Math.round(lerp(a, b, clamp(k, 0, 1)));
const blinkAt = (lt, times) => times.some((b) => lt > b && lt < b + 0.14);
const F = (id, k) => S(id) + D(id) * k;
const G = (t) => t * 3.2;
const SHOTS = [
  // hook: two old men on a spring bank, far apart; their faces; the boat; the brush
  [0, (lt, t) => view(ip(0, 20, lt / 4), 0, 2, () => drawMeet(t, { du: 120, li: 250 - Math.min(lt, 3.6) * 9, liGait: lt < 3.6 ? G(t) * 2.5 : null }))],
  [S('h2'), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { who: 'du', age: 1, bg: 'spring', look: [2, 0], open: blinkAt(lt, [1.1]) ? 0 : 0.9, sad: 1 }))],
  [F('h2', 0.55), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { who: 'li', age: 1, bg: 'spring', look: [-2, 0], open: 0.9, sad: 1 }))],
  [S('h3'), (lt, t) => view(ip(30, 10, lt / 3), 0, 2, () => drawBoat(t, { season: 'dusk', pose: 'kneel', lamp: 0.6 }))],
  [S('h4'), (lt, t) => view(ip(60, 40, lt / D('h4')), ip(20, 10, lt / D('h4')), 2, () => drawWrite(t, { k: lt / (D('h4') * 0.9) }))],
  // the golden age: the singer, the emperor, the boy at the banquets
  [S('a1'), (lt, t) => view(0, ip(6, 0, lt / 2), 2, () => drawFace(t, { who: 'li', age: 0, bg: 'hall', mouth: 'sing', look: [1, -1], open: 0.8 }))],
  [S('a2'), (lt, t) => view(ip(0, 20, lt / D('a2')), 0, 2, () => drawHall(t, { palace: 1 }))],
  [S('a3'), (lt, t) => view(0, ip(6, 0, lt / 2), 2, () => drawFace(t, { who: 'du', age: 0, bg: 'hall', mouth: 'smile', look: [-2, -1], open: blinkAt(lt, [1.4]) ? 0 : 1 }))],
  [S('a4'), (lt, t) => view(ip(0, 40, lt / D('a4')), ip(10, 0, lt / D('a4')), 2, () => drawHall(t, {}))],
  [S('p1'), (lt, t) => view4(ip(110, 100, lt / 3), ip(60, 54, lt / 3), () => drawHall(t, {}))],
  [S('p2'), (lt, t) => view(ip(20, 0, lt / 3), 0, 2, () => drawHall(t, { cui: 1, bx: 280 }))],
  [S('b1'), (lt, t) => view(ip(0, 30, lt / D('b1')), ip(-10, 0, lt / D('b1')), 2, () => drawCity(t, { k: 0 }))],
  // the war
  [S('c1'), (lt, t) => view(ip(30, 30, 0), ip(0, 6, lt / 2), 2, () => drawCity(t, { k: 0.15 + sstep(0.3, D('c1') + 0.2, lt) * 0.4 }))],
  [S('c2'), (lt, t) => view(ip(30, 10, lt / D('c2')), 0, 2, () => drawCity(t, { k: 0.6 + lt / D('c2') * 0.4 }))],
  [S('c3'), (lt, t) => view(ip(0, 20, lt / 3), 0, 2, () => drawFlight(t, { sx: 110 + lt * 8 }))],
  [F('c3', 0.62), (lt, t) => view(ip(0, 14, lt / 3), 0, 2, () => drawHome(t, {}))],
  [S('c4'), (lt, t) => view(ip(10, -10, lt / 3), 0, 2, () => drawFeast(t, { weep: 0 }))],
  [S('c5'), (lt, t) => view4(ip(80, 80, 0), ip(70, 64, lt / 3), () => drawFeast(t, { weep: sstep(0.3, D('c5') * 0.8, lt) }))],
  [F('c5', 0.6), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { who: 'li', age: 1, bg: 'hall', mouth: 'sing', open: 0.3, sad: 1, tear: sstep(0, 1.2, lt) }))],
  // forty years: the boat; the meeting
  [S('d1'), (lt, t) => view(ip(50, 30, lt / D('d1')), ip(10, 0, lt / D('d1')), 2, () => drawBoat(t, { season: 'spring', pose: lt > D('d1') * 0.55 ? 'cough' : 'kneel' }))],
  [S('d2'), (lt, t) => view(ip(0, 10, lt / D('d2')), 0, 2, () => drawMeet(t, { du: 120, li: 260 - Math.min(lt, D('d2')) * 18, liGait: G(t) * 2.5 }))],
  [S('p3'), (lt, t) => view(ip(-20, 40, lt / D('p3')), ip(-10, 0, lt / D('p3')), 2, () => drawMeet(t, { du: 150, li: 196 }))],
  [S('e1'), (lt, t) => view(ip(40, 0, lt / D('e1')), -10, 2, () => drawMeet(t, { du: 150, li: 196, petals: 1.3 }))],
  [S('p4'), (lt, t) => view4(ip(96, 92, lt / 3), ip(78, 80, lt / 3), () => drawMeet(t, { du: 150, li: 192, bow: sstep(0.6, 2.2, lt), petals: 1.5 }))],
  [S('e2'), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { who: 'du', age: 1, bg: 'spring', look: [2, 0], open: 0.8, sad: 1, mouth: 'tremble', tear: sstep(0.2, 1.6, lt) }))],
  [F('e2', 0.5), (lt, t) => view(0, ip(4, 0, lt / 2), 2, () => drawFace(t, { who: 'li', age: 1, bg: 'spring', look: [-2, 0], open: 0.8, sad: 1, mouth: 'smile', tear: 0.5 + sstep(0, 1.2, lt) * 0.5 }))],
  [S('f1'), (lt, t) => view(ip(20, 50, lt / D('f1')), 0, 2, () => drawMeet(t, { du: 150, li: 190, duPose: 'stand', petals: 0.8, dusk: 0 }))],
  [S('f2'), (lt, t) => view(ip(20, 30, lt / D('f2')), 0, 2, () => drawWinter(t, { lamp: 1 - sstep(D('f2') * 0.4, D('f2') + 0.6, lt) }))],
  // 感悟: petals over the river at dusk, nobody left on the bank
  [S('g1'), (lt, t) => { view(ip(0, 40, lt / 14), 0, 2, () => drawMeet(t, { dusk: 1, nofig: 1, boat: 0, petals: 0.8 })); shade(hex('#141228'), 0.5); }],
  [CARD, (lt, t) => { const u = t - S('g1'); view(ip(0, 40, u / 14), 0, 2, () => drawMeet(t, { dusk: 1, nofig: 1, boat: 0, petals: 0.8 })); shade(hex('#141228'), 0.5 + clamp(lt / 0.5, 0, 1) * 0.2); }],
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
const flash = (at, a) => { tl.set('#flash', { opacity: a }, at); tl.set('#flash', { opacity: a * 0.4 }, at + 0.067); tl.set('#flash', { opacity: 0 }, at + 0.134); };
flash(S('c1'), 0.5); flash(S('c2') + 0.3, 0.35);
window.__timelines['main'] = tl;
renderAt(0);
