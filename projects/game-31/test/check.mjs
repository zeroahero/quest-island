// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/pointercancel/.test(s)) bad.push('a finger that is taken away is not noticed');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
/* the rules alone, without a page: a simple player, from the first stretch to Winter and home again */
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const R = new Function(s.slice(a, b) + '\nreturn{fresh,start,begin,step,send,grab,free,take,choices,choose,look,leave,hello,buy,setOut,next,wants,shoo,fix,tapAir,BOSS,tolls,goHome,townOn,STOPS,STOP,FITS,FL,PEOPLE}')();
  for (const q of R.STOPS) { if (q.k !== 's' && !q.ch) bad.push(q.id + ': nothing to choose'); if (q.k === 's' && (!q.spots || !q.find)) bad.push(q.id + ': nothing to find'); }
  for (const f of R.FITS) if (!f.n || !f.t || !(f.$ > 0)) bad.push(f.id + ': a fitting without words or price');
  const m = R.fresh(5), S = R.start(m); let steps = 0, won = 0, t = 0;
  while (++steps < 1.5e6) {
    S.ev.length = 0; const B = S.b;
    if (S.ph === 'drive' || S.ph === 'boss') {
      if (B && B.pay) { R.BOSS.bridge.toll(S, 0); continue; } if (B && B.ask) { R.BOSS.mirage.answer(S, B, B.real); continue; }
      if (B && B.k === 'hill') R.BOSS.hill.push(S, true); R.step(S, 1 / 30); if (!isFinite(S.cold + S.heat + S.x + S.v)) { bad.push('a number that is not a number'); break; }
      if (++t % 12) continue; R.fix(S); R.shoo(S); if (S.air[0]) R.tapAir(S, S.air[0].id);
      if (B && B.k === 'camel') { const c = B.c.find(c => !c.full && c.back <= 0); if (c) R.BOSS.camel.tap(S, B, c.i); } if (B && B.k === 'dust') for (let i = 0; i < 4; i++) R.BOSS.dust.tap(S, B, i); if (B && B.k === 'mirage') for (const p of S.crew) R.BOSS.mirage.tapWho(S, p.id);
      const w = R.wants(S); w[3] = 0; w[4] = B && B.k === 'sun' ? w[4] : 0; let i = w.indexOf(Math.max(...w)); if (w[i] < .15) i = 0; if (S.own.st !== i) R.grab(S, i);
    } else if (S.ph === 'fork') R.take(S, steps % 2); else if (S.ph === 'stop') { const Q = S.stop; if (Q.old) R.hello(S); else if (Q.spots) for (let i = 0; i < 3; i++) R.look(S, i); else { const c = R.choices(S).filter(c => c.can); if (c[0]) R.choose(S, c[0].i); } R.leave(S); }
    else if (S.ph === 'halt') { for (const f of S.halt.fits) R.buy(S, f); R.setOut(S); } else if (S.ph === 'tow') R.begin(S); else if (S.ph === 'card') R.next(S); else if (S.ph === 'end') { won = m.secs / 60; R.goHome(S); } else if (S.ph === 'town') R.townOn(S); else break;
  }
  if (S.ph !== 'end2') bad.push('did not get home: ' + S.ph + ' ' + m.l + '/' + m.k); console.log(`found Winter after ${won.toFixed(1)} minutes of driving, home after ${(m.secs / 60).toFixed(1)}; ${m.tows} tows, ${Object.keys(m.cards).length} stops, ${m.fit.length} fittings`);
} catch (e) { bad.push('the rules alone: ' + e.stack.slice(0, 400)); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
