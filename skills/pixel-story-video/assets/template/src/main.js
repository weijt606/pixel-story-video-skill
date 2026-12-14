// ---------- cut list: every shot starts on a narration cue ----------
const N = window.NARR, CUE = N.cue, END = N.end, CARD = N.card;
const S = (id) => CUE[id][0], D = (id) => CUE[id][1];
const cv = document.getElementById('px'), ctx = cv.getContext('2d'), IMG = ctx.createImageData(W, H);
const ip = (a, b, k) => Math.round(lerp(a, b, clamp(k, 0, 1)));          // integer camera moves: no sub-pixel shimmer
const blinkAt = (lt, times) => times.some((b) => lt > b && lt < b + 0.14);
const F = (id, k) => S(id) + D(id) * k;                                  // a point k of the way through a phrase
// SHOTS: [start time, (lt = time in shot, t = episode time) => draw]. Replace this placeholder cut (a slow push over the
// landscape, a face on each 原文 line and on the 感悟) with the episode's own shots, one or more per narration phrase.
const IDS = Object.keys(CUE).sort((a, b) => CUE[a][0] - CUE[b][0]);
const SHOTS = [
  ...IDS.map((id) => [S(id), id[0] === 'p'
    ? (lt, t) => view(0, ip(6, 0, lt / 2), 2, () => drawFace(t, { look: [1, -2], open: blinkAt(lt, [1.2]) ? 0 : 1 }))
    : (lt, t) => view(ip(0, 30, lt / Math.max(1, D(id))), 0, 2, () => drawLand(t, { sky: id[0] === 'h' ? 'night' : id[0] === 'g' ? 'dusk' : 'day' }))]),
  [CARD, (lt, t) => { view(20, 0, 2, () => drawLand(t, { sky: 'night' })); shade(hex('#141228'), 0.5 + clamp(lt / 0.5, 0, 1) * 0.2); }],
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
// a white flash on a hard moment (a city falls, a gong): flash(S('c1'), 0.5)
const flash = (at, a) => { tl.set('#flash', { opacity: a }, at); tl.set('#flash', { opacity: a * 0.4 }, at + 0.067); tl.set('#flash', { opacity: 0 }, at + 0.134); };
window.__timelines['main'] = tl;
renderAt(0);
