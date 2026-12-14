// run an episode's picture code in node every 0.25 s and report exceptions (fast, no browser):  node _jstest.js ep41-slug
const fs = require('fs'), path = require('path'), d = path.resolve(process.argv[2]);
const html = fs.readFileSync(path.join(d, 'index.html'), 'utf8');
const narr = html.match(/window\.NARR = (.*?);\n/)[1];
const js = ['engine.js', 'world.js', 'scenes.js', 'main.js'].map((f) => fs.readFileSync(path.join(d, 'src', f), 'utf8')).join('\n');
const stub = `const window = { NARR: ${narr}, __timelines: {} };
const document = { getElementById: () => ({ getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }) }), querySelectorAll: () => [] };
const gsap = { timeline: () => ({ to() { return this; }, set() { return this; }, time: () => 0 }) };`;
const errs = {};
new Function(stub + js + `
for (let t = 0; t < END; t += 0.25) { try { renderAt(t); } catch (e) { const k = e.message; if (!this.e[k]) this.e[k] = t.toFixed(2); } }`).call({ e: errs });
console.log(Object.keys(errs).length ? errs : 'no errors');
