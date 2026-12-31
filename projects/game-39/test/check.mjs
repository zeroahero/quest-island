// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const R = new Function(s.slice(a, b) + ';return { start, step, press, release, dump, canDig, choose, mend, CELLS, isRoom };')(), S = R.start(7);
  for (let n = 0; n < 60 * 240 && S.phase === 'eve'; n++) {
    if (S.pick) R.choose(S, S.pick.o[0]);
    if (n % 12 === 0) { R.release(S); if (S.sack > 9) R.dump(S, -1); for (let i = 0; i < R.CELLS; i++) if (R.canDig(S, i)) { R.press(S, i); break; } }
    R.step(S, 1 / 60); S.ev.length = 0;
  }
  const rooms = S.cells.filter(R.isRoom).length;
  if (S.phase !== 'sum') bad.push('the first evening did not end');
  if (rooms < 4) bad.push('only ' + rooms + ' rooms in an evening');
  /* The Drip, dug as a person does it: hold to the stone, lift, wait a third of a second, tap. Without the wait this proves nothing */
  const D = R.start(3); D.cells.forEach((q, i) => { if (i < 30 && q.s === 'e') { q.s = 'r'; q.k = i === 1 ? 'lobby' : 'tea'; } }); D.stars = 5; D.w = []; D.prog = []; D.arr = 1e9;
  const wait = t => { for (let i = 0; i < t * 60; i++) { D.sack = 0; R.step(D, 1 / 60); D.ev.length = 0; } }, q = D.cells[30], stone = q.tr[0];
  for (let n = 0; n < 4000 && q.n < stone.a * q.N - 1e-6; n++) { if (!D.dig) R.press(D, 30); wait(.1); }
  R.release(D); wait(.35); for (let n = 0; n < 5; n++) { R.press(D, 30); wait(.05); R.release(D); wait(.3); }
  if (!stone.d) bad.push('a stone on the sixth floor cannot be cleared by tapping');
  if (!R.mend(JSON.parse(JSON.stringify(S)))) bad.push('a good save was refused');
} catch (e) { bad.push('rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
