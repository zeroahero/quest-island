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
/* the rules alone, without a page: a simple player, some days in every place */
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const R = new Function(s.slice(a, b) + '\nreturn{fresh,newDay,step,tapAt,charge,letGo,choose,PLACES,nearest}')();
  const m = R.fresh(5); let fell = 0, grew = 0, best = 0;
  for (const P of R.PLACES) for (let d = 0; d < 2; d++) {
    if (m.g < P.need) m.g = P.need;
    const day = R.newDay(m, P.id, {}); let t = 0, n = 0;
    while (!day.done && ++t < 60 * 400) {
      R.step(day); day.ev.length = 0;
      if (day.pick) { R.choose(day, day.pick[0]); grew++; continue; }
      if (day.b.hold) { if (day.b.ch > .6) R.letGo(day); continue; }
      if (day.b.act || day.b.go || day.moving > 1 || t % 20) continue;
      const q = R.nearest(day); if (!q) break;
      if (++n % 3 === 0) R.charge(day, Math.sign(q.x - day.b.x) || 1); else R.tapAt(day, q.x);
    }
    if (t >= 60 * 400) bad.push(P.id + ': a day that does not end');
    if (!(day.b.x >= 0) || !(day.sun >= 0) || day.ps.some(p => !isFinite(p.x + p.y))) bad.push(P.id + ': a number that is not a number');
    if (!day.day.fell) bad.push(P.id + ': nothing fell'); fell += day.day.fell; best = Math.max(best, day.day.best || 0); m.day++;
  }
  console.log(`played ${R.PLACES.length * 2} days: ${fell} things fell, grew ${grew} times, longest chain ${best}`);
} catch (e) { bad.push('the rules alone: ' + e.stack.slice(0, 400)); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
