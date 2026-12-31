// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
for (const m of s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) try { new Function(m[1]); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/stopPropagation/.test(s)) bad.push('keeps touches from the feed');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={TEN,WING,KIND,FOOD,NIGHTS,fresh,mend,evening,press,release,cancel,step,pred,mid,settle,feed,mendHouse,next,flight,fly,landed,theEnd,newEgg,kindOf,candles,golden}', c);
  const X = c.X;
  if (X.TEN.length !== 24 || X.KIND.length !== 5 || X.WING.reduce((n, w) => n + w.len, 0) !== X.NIGHTS) bad.push('a table has changed size');
  // a steady player gets through every evening to the last
  const play = (B, blind) => {
    const S = X.evening(B); S.phase = 'play'; let aim = 0, w = 0;
    for (let i = 0; S.phase === 'play' && i < 60 * 300; i++) {
      if (S.on >= 0) { const p = X.pred(S); if ((S.summer ? p <= aim : p >= aim) || S.full) { X.release(S); w = .4; } }
      else if ((w -= 1 / 60) < 0 && !blind) {
        const o = S.rooms.filter(o => o.who && !S.balls.some(b => b.r === o.r) && (o.who.state === 'home' || o.who.stir) && (X.mid(o.who) - o.T - o.add) * (S.summer ? -1 : 1) > 7).sort((p, q) => q.who.cosy - p.who.cosy)[0];
        for (const o of S.rooms) o.win = 0;
        if (o && S.breath > 30 && X.press(S, o.r)) aim = X.mid(o.who);
      }
      X.step(S); S.ev.length = 0;
      if (!Number.isFinite(S.breath + S.rooms[0].T)) { bad.push('a number is lost'); return S; }
    }
    if (S.phase !== 'done') bad.push('an evening never ends: ' + B.n);
    return S;
  };
  const B = X.fresh(); let tries = 0;
  while (B.n < X.NIGHTS && tries++ < 90) {
    if (!X.settle(B, play(B))) continue;
    X.feed(B, B.due.foods[0]); if (B.due && B.due.k === 'rep') X.mendHouse(B, B.due.rep[0]); if (B.due && B.due.k === 'fly') X.next(B);
  }
  if (B.n !== X.NIGHTS || !B.due || B.due.k !== 'end') bad.push('the last evening is not reached');
  if (play(X.fresh(), true).ok) bad.push('doing nothing wins');
  // holding and having it taken away costs nothing
  const S = X.evening(X.fresh()); X.press(S, 0); for (let i = 0; i < 40; i++) X.step(S); X.cancel(S); if (S.breath < S.st.max - .01 || S.balls.length) bad.push('a touch taken away costs breath');
  const F = X.flight(X.fresh()); F.phase = 'play'; for (let i = 0; i < 60 * 60 && F.phase !== 'done'; i++) X.fly(F); if (F.phase !== 'done') bad.push('a flight never ends');
  // he becomes somebody by eating his eighth supper, not before
  const K = X.fresh(); while (K.n < 8) { if (!X.settle(K, play(K))) continue; if (K.n < 8) { X.feed(K, K.due.foods[0]); K.due = null; } }
  const was = X.kindOf(K); X.feed(K, K.due.foods[0]); if (was || !X.kindOf(K)) bad.push('the eighth supper does not show what he is');
  // evenings after the ending still light candles, and never past three each
  const M = X.fresh(); M.n = X.NIGHTS + 1; M.end = 1; M.cand = Array(X.NIGHTS).fill(1); const E = X.evening(M); E.phase = 'done'; E.ok = true; E.done = E.all; E.c = 3; const c0 = X.candles(M); X.settle(M, E);
  if (X.candles(M) !== c0 + 3 || M.cand.some(c => c > 3)) bad.push('later evenings light no candles');
  // a repair card with nothing on it is passed over
  if (X.mend({ v: 1, n: 5, due: { k: 'rep', foods: ['tea'], lines: [], rep: ['nothing'] } }).due) bad.push('an empty repair card stays');
  for (const o of [null, 3, {}, { v: 1, n: 'x', pts: 7, due: { k: 'rep' } }, { v: 1, n: 99, ten: { olm: 9 }, find: ['a', 77] }]) X.evening(X.mend(o));
} catch (e) { bad.push('rules: ' + e.stack); }
console.log(bad.length ? bad.join('\n') : 'ok'); process.exit(bad.length ? 1 : 0);
