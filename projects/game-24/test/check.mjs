// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('not exactly one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
if (/stopPropagation|overflow:\s*(auto|scroll)/.test(s)) bad.push('something could keep a swipe from leaving');
const rules = /\/\* SIM([\s\S]*?)\/\* END SIM \*\//.exec(s);
if (!rules) bad.push('the rules are no longer kept apart from the drawing');
else {
  const G = new Function('/*' + rules[1] + ';return { LV, newRun, step, shelf, stars, LIST }')();
  if (G.LV.length !== 42 || G.LIST.length !== 24) bad.push('runs or list items are missing');
  // every run can be stacked, and goes on for five seconds with nobody steering
  for (let l = 0; l < 42; l++) { const R = G.newRun(l); for (let i = 0; i < 300 && !R.over; i++) G.step(R); if (!R.P.every(p => isFinite(p.x + p.z))) bad.push('run ' + (l + 1) + ' breaks'); }
  for (let n = 1; n < 40; n++) { const R = G.newRun(G.shelf(n)); for (let i = 0; i < 60; i++) G.step(R); if (!R.T.length) bad.push('stocktake shelf ' + n + ' is empty'); }
  // fewer than ten peas through a 10-for-1 label come back, even when no others are left
  for (const k of [1, 5]) { const Q = G.newRun(3, {}, 5); Q.P.length = k; Q.n = k; const wall = Q.T.find(o => o.t === 'wall'); Q.T = [{ ...Q.T[0], t: 'gate', z: 6, z0: 0, z1: 0, x0: -5, x1: 5, op: 's', n: 10, used: 0, gone: 0, bag: 0, last: null }, ...(wall ? [wall] : [])]; for (let i = 0; i < 180; i++) G.step(Q); if (Q.over || Q.n !== k) bad.push(k + ' peas were lost at a 10-for-1 label'); }
  // one golden tin on a shelf at most, so the odds in the toppings panel stay true
  for (let n = 1; n < 400; n++) if (G.shelf(n).b.filter(x => x === 'gold').length !== 1) bad.push('stocktake shelf ' + n + ' has the wrong number of golden tins');
  // the first label gives twelve peas, whatever the player does
  const R = G.newRun(0); for (let i = 0; i < 200; i++) G.step(R); if (R.n < 18) bad.push('the first label did not work');
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters, 42 runs stacked');
process.exit(bad.length ? 1 : 0);
