// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new vm.Script(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={FLY,MAPS,TOWERS,SHIFTS,TOOLS,FINDS,TEA,EVES,TOWN,PASS,greet,priceOf,start,step,tap,runBot,goalsOf,newSky,fresh,mend}', c);
  const { FLY, MAPS, TOWERS, SHIFTS, TOOLS, FINDS, TEA, EVES, TOWN, PASS, greet, priceOf, start, step, tap, runBot, goalsOf, newSky, fresh, mend } = c.X;
  if (Object.keys(FLY).length !== 16 || Object.keys(MAPS).length !== 11 || TOWERS.length !== 7 || SHIFTS.length !== 36 || Object.keys(TOOLS).length !== 12 || FINDS.length !== 20 || EVES.length !== 21 || TOWN.length !== 24 || Object.keys(PASS).length !== 9) bad.push('a table has changed size');
  // every timetable can be flown, and one piece of sky never holds two
  for (const sh of [...SHIFTS, ...EVES]) {
    let all = 0; for (let k = 0; k < 6; k++) all |= goalsOf(runBot(start({ sh, seed: sh.seed }), .97, k + 100));
    if (all !== 7) bad.push('not everything can be reached in: ' + sh.n);
    const S = start({ sh, seed: sh.seed }); let n = 0;
    while (!S.over && n++ < 60 * 300) {
      step(S); S.ev.length = 0; if (n % 20 === 0) for (const f of S.fl) tap(S, f.id);
      const hold = {}; for (const f of S.fl) if (f.i >= 0 && f.st !== 'edge') { const w = S.M.ways[f.r[f.i]]; if (!Number.isFinite(f.p) || f.p > w.len + .2) { bad.push('somebody is nowhere: ' + f.k); n = 1e9; } for (const z of w.zs) if (z.r === 1) { if (hold[z.n]) { bad.push('two in one piece of sky: ' + z.n + ', ' + sh.n); n = 1e9; } hold[z.n] = 1; } }
      if (S.tea < 0 || S.tea > TEA) { bad.push('tea out of range'); break; }
    }
    if (!S.over && n < 1e9) bad.push('a shift never ends: ' + sh.n);
  }
  // whoever does nothing gets nobody down
  if (goalsOf(runBot(start({ sh: SHIFTS[8], seed: 1 }), 0, 1)) === 7) bad.push('tapping at random is perfect');
  const Z = start({ sh: SHIFTS[4], seed: 1 }); let n = 0; while (!Z.over && n++ < 60 * 300) step(Z); if (goalsOf(Z)) bad.push('a shift is won by doing nothing');
  for (let k = 1; k <= 10; k++) for (const v of [0, 1]) if (runBot(start(newSky(k, v)), .97, newSky(k, v).seed).over !== 1) bad.push('a new sky can not be flown: ' + k + ' ' + v);
  // somebody who drifts past never makes it worse, and a golden parcel melts when it waits
  for (const k of Object.keys(PASS)) { const S = start({ sh: SHIFTS[9], seed: 8 }); for (let i = 0; i < 900; i++) step(S); S.tea = 5; S.ps = { k, t: 2, d: 1, y: 4, n: 0, off: 0 }; const a = S.st; for (let i = 0; i < 6; i++) greet(S); if (S.st <= a || S.tea < 5) bad.push('a passer-by takes something: ' + k); }
  if (TOWN.some((_, i) => i && priceOf(i) <= priceOf(i - 1))) bad.push('prices of the street');
  for (const x of [null, 3, {}, { v: 1, at: 'x', got: 4, tools: ['nope'], on: ['bell'], offer: ['zzz'], finds: [99], art: { 0: '<' } }]) { const m = mend(x); if (m.at !== 0 || m.tools.length || m.on.length || m.offer || m.finds.length || m.art[0]) bad.push('a broken save is not repaired'); }
  const B = fresh(); B.at = 7; B.got = { 0: 7, 6: 1 }; B.tools = ['bell', 'hat']; B.on = ['hat']; B.finds = [3, 1]; B.art = { 0: 'a00b11' }; B.seen = { tap: 1 }; B.st = 31; B.town = ['tree', 'cat']; B.eve = { 2: 7 }; B.eart = { 2: 'a00b11' }; B.met = { hat: 1 }; if (JSON.stringify(mend(JSON.parse(JSON.stringify(B)))) !== JSON.stringify(B)) bad.push('a good save changes when it is read');
  const old = { v: 1, at: 7, got: { 0: 7 }, downs: 80 }; if (mend(old).st !== 80 || mend(old).town.length) bad.push('a save from before the stamps');
} catch (e) { bad.push('the rules do not run: ' + e.stack); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
