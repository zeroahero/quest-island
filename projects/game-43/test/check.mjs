// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */'), t0 = s.indexOf('const TOWN='), t1 = s.indexOf('\n', s.indexOf('}]}]', t0) < 0 ? t0 : s.indexOf('}]}]', t0));
if (a < 0 || b < a || t0 < 0) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';' + s.slice(t0, t1) + ';globalThis.X={TOWN,readWindow,openWindow,holdKept,prove,run,turn,cutPane,placeFor,put,turned,shift,midOf:c=>c.map(t=>[cx(t)+MID[ct(t)][0],cy(t)+MID[ct(t)][1]]),missing,undo,spares}', c);
  const X = c.X; let n = 0;
  if (X.TOWN.length !== 8 || X.TOWN.some(h => h.w.length !== 8)) bad.push('the town is not 8 houses of 8 windows');
  X.TOWN.forEach((H, h) => H.w.forEach((lv, i) => { // prove the fewest cuts again, then play the window that way
    const name = h + '-' + i + ' ' + lv.n, W = X.readWindow(lv.r, H.o), G = X.openWindow(W, lv);
    X.holdKept(G);
    const r = X.run(X.prove(W, G.panes.map(p => ({ s: p.s, c: p.c, crack: p.crack })), lv.cuts));
    if (!r || r.cuts !== lv.cuts) return bad.push(name + ': the fewest cuts are not ' + lv.cuts);
    for (const q of r.steps) { const p = G.panes.find(p => p.s === q.s && !!p.crack === q.crack && p.c.join() === q.c.join()); while ((p.ang & 3) !== q.d) X.turn(G, p); X.cutPane(G, p, q.k); }
    for (const q of r.places) {
      const p = X.spares(G).find(p => p.s === q.s && p.c.join() === q.c.join()), want = [...X.shift(X.turned(q.c, q.q, W.back), q.x, q.y)].sort().join();
      let f = null; for (const [x, y] of X.midOf(X.shift(X.turned(q.c, q.q, W.back), q.x, q.y))) { p.ang = q.q * 2; const g = X.placeFor(G, p, x, y); if (g && [...g.c].sort().join() === want) { f = g; break; } }
      if (!f) return bad.push(name + ': a pane cannot be tapped into its place'); X.put(G, p, f);
    }
    if (X.missing(G)) bad.push(name + ': a hole is left'); else n++;
    while (X.undo(G)); if (G.cuts) bad.push(name + ': taking back leaves cuts');
  }));
  console.log(n + ' windows proved and played');
} catch (e) { bad.push('the rules do not run: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
