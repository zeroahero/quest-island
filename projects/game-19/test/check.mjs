// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={KIND,ORDER,fresh,step,plant,pour,stop,pick,mend,deep}', c);
  const { KIND, ORDER, fresh, step, plant, pour, stop, pick, mend, deep } = c.X;
  if (ORDER.length !== 65) bad.push('65 plants expected, found ' + ORDER.length);
  for (const k of ORDER) for (const o of KIND[k].of || []) if (!KIND[o]) bad.push(k + ' has a parent that does not exist: ' + o);
  // bury the first teaspoon, water it to the right depth, wait, pick it
  const S = fresh(7), run = (until, max) => { for (let n = 0; n < max * 60; n++) { if (until()) return true; step(S); S.ev = []; } return false; };
  plant(S, 2);
  const p = S.spot[2];
  if (!p) bad.push('nothing can be buried');
  else for (let q = 0; q < 6 && p.ph !== 'ripe'; q++) {
    if (!run(() => p.ph === 'thirst' || p.ph === 'ripe', 60)) { bad.push('a teaspoon never gets thirsty or ripe'); break; }
    if (p.ph === 'ripe') break;
    pour(S, 2); if (!run(() => p.wet >= deep(p.k, p.n) - .02, 10)) bad.push('water never reaches it'); stop(S, 2);
  }
  run(() => p && p.ph === 'ripe', 60); const cash = S.cash; pick(S, 2);
  if (S.cash <= cash || !S.known.spoon) bad.push('picking a teaspoon gives nothing');
  if (mend(null) || mend({ v: 1, r: 'x' }) && !mend({ v: 1, r: 'x' }).spot) bad.push('a broken save is not repaired');
  if (!mend(JSON.parse(JSON.stringify(S)))) bad.push('a good save is refused');
} catch (e) { bad.push('the rules do not run: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
