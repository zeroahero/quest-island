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
  vm.runInContext(s.slice(a, b) + ';globalThis.X={TH,THINGS,NIGHTS,HOUSES,RIV,DARES,daresOf,start,step,setup,settle,take,toggle,gild,upCost,fresh,mend,think,count,options,build,order,joined,slotsOf}', c);
  const { TH, THINGS, NIGHTS, HOUSES, RIV, daresOf, start, step, setup, settle, take, gild, upCost, fresh, mend, think, count, build, joined } = c.X;
  if (NIGHTS.length !== 22 || HOUSES.length !== 8 || THINGS.length !== 19 || Object.keys(RIV).length !== 8) bad.push('a table has changed size');
  const night = (o, sk) => {
    const S = start(o), br = { sk, hab: 'answer', t: 1 }; let n = 0;
    while (!S.over && n++ < 30 * 200) {
      if (sk) think(S, 0, br); step(S); S.ev.length = 0;
      for (const q of S.sd) if (!(q.f >= 0 && q.f <= 400)) { bad.push('stones out of range'); return S; }
      for (const u of S.u) if (!Number.isFinite(u.x + u.y) || u.x < 0 || u.y < 0 || u.x > S.C || u.y > S.R) { bad.push('somebody is nowhere: ' + u.k); return S; }
      if (n % 60 === 0 && !joined(S, -1)) { bad.push('the floor has fallen in two'); return S; }
    }
    if (!S.over) bad.push('a night never ends');
    return S;
  };
  // every floor is fair: the same fountains, holes and gates from both ends
  for (let i = 0; i < 22; i++) { const S = start(setup(fresh(), i)), N = S.own.length, two = S.rule === 'two', m = j => two ? (S.R - 1 - Math.floor(j / S.C)) * S.C + j % S.C : N - 1 - j; for (let j = 0; j < N; j++) if (S.fo[j] !== S.fo[m(j)] || S.hole[j] !== S.hole[m(j)] || S.gate[j] !== S.gate[m(j)]) { bad.push('an unfair floor: night ' + (i + 1)); break; } if (new Set(daresOf(i)).size !== (i ? 2 : 0)) bad.push('the first night has no dares, every other has two'); }
  // somebody who plays gets to the ending
  const B = fresh(); B.seed = 5; let k = 0;
  while (B.night < 22 && k++ < 120) { const i = B.night, S = night(setup(B, i), .9); settle(B, S, i); if (B.offer) take(B, B.offer[0]); for (const q of B.box) if (B.gold >= upCost(q)) gild(B, q); }
  if (B.night < 22) bad.push('the ending was not reached in 120 nights');
  if (B.own.length !== 19) bad.push('not everything was offered: ' + B.own.length);
  // whoever does nothing does not win
  for (let i = 1; i < 22; i += 4) if (night(setup(fresh(), i), 0).win === 0) bad.push('won by doing nothing: night ' + (i + 1));
  for (let i = 0; i < 6; i++) night(setup(B, 0, true), .7);
  for (const x of [null, 3, {}, { v: 1, own: 'x', box: [4], won: [99, -1, 'a'], night: 1e9, gold: 'z', dares: 7, seen: 3 }, { v: 1, own: ['nope'], offer: ['goose'] }]) { const m = mend(x); if (m.night !== 0 || m.box[0] !== 'goose' || m.offer) bad.push('a broken save is not repaired'); }
  const j = o => JSON.stringify(Object.entries(o).sort());
  if (j(mend(JSON.parse(JSON.stringify(B)))) !== j(B)) bad.push('a good save changes when it is read');
} catch (e) { bad.push('the rules do not run: ' + e.stack); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
