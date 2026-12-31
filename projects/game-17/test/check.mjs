// node test/check.mjs   Quick checks that need nothing installed: the page, and a few duels played by the rules alone. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [], ok = (v, t) => { if (!v) bad.push(t); };
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
ok(code.length === 1, 'there should be one script');
try { new Function(code[0]); } catch (e) { bad.push('syntax: ' + e.message); }
ok(!/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s), 'reaches outside the page, or uses something Claude\'s app does not allow');
ok(!/\b(alert|confirm|prompt)\(/.test(s), 'a browser dialog');
ok(/prefers-reduced-motion/.test(s), 'reduced motion is gone');
ok(/<title>[^<]+<\/title>/.test(s), 'no title');
ok(!/overflow(-y)?:\s*(auto|scroll)|touch-action:\s*pan/.test(s), 'something scrolls: a swipe up would no longer leave the game at once');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else {
  const X = new Function(s.slice(a, b) + '\nreturn {T,G,RIV,RI,HATS,PAINT,DARES,fresh,mend,bout,match,stepMatch,note,settle,nextUp,rungOf,BOX}')();
  /* everyone can be fought to an end by a player who only runs to a few spots and stands still, and nothing turns into nonsense on the way */
  const duel = (m, o) => { const M = X.match(o); let n = 0; while (M.ph !== 'done' && n < 60 * 900) { const I = { hold: 0 }; if (M.ph === 'go' && n % 150 === 0) I.go = [60 + (n * 7) % 240, 260 + (n * 3) % 200]; X.stepMatch(M, I); for (const e of M.d.ev) X.note(m, M, e); M.d.ev = []; for (const t of M.d.toys) if (!Number.isFinite(t.x + t.y + t.hp + t.spr)) return bad.push('a number went wrong against ' + o.rid), null; n++; } if (M.ph !== 'done') return bad.push('a duel never ends: ' + o.rid), null; return M; };
  let m = X.fresh(7), won = 0;
  for (const r of X.RIV) { const M = duel(m, X.bout(m, r)); if (!M) continue; if (M.wins[0] > M.wins[1]) won++; M.wins = [M.o.need, 0]; const R = X.settle(m, M); ok(m.own[r.prize], r.id + ' gave no prize'); ok(R.box, 'no matchbox for beating ' + r.id); }
  ok(m.end === 1 && !X.nextUp(m), 'the ending is not reached by beating everyone');
  for (let n = 1; n <= 10; n++) { const q = X.rungOf(n); duel(m, X.bout(m, q.r, { ...q, rung: n })); }
  ok(JSON.stringify(X.rungOf(9)) === JSON.stringify(X.rungOf(9)), 'a rung is not the same twice');
  ok(X.mend(JSON.parse(JSON.stringify(m)))?.btn === m.btn, 'a good save does not come back the same');
  for (const x of [{}, { v: 1 }, { v: 1, beat: 3, own: null, kit: 'x', btn: NaN, st: [] }, { v: 1, act: [1, {}], hats: 'no' }]) try { const q = X.mend(x); if (q) duel(q, X.bout(q, X.RIV[0])); } catch (e) { bad.push('a damaged save breaks it: ' + e.message); }
  ok(Math.abs(X.BOX.odds.reduce((n, o) => n + o[1], 0) - 1) < 1e-9, 'the odds shown do not add up to all');
  if (!bad.length) console.log(`${X.RIV.length} rivals and 10 rungs played to an end; standing about won ${won} of ${X.RIV.length}`);
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
