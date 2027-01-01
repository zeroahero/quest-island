// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
for (const [r, w] of [[/prefers-reduced-motion/, 'reduced motion is gone'], [/pointercancel/, 'a finger that is taken away is not noticed'], [/<title>[^<]+<\/title>/, 'no title']]) if (!r.test(s)) bad.push(w);
/* the rules alone, without a page: a perfect player, from the first watch to the ending */
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const R = new Function(s.slice(a, b) + '\nreturn{fresh,start,step,act,steady,should,finishStory,LAST,WATCHES,CREW,TATS,MISHAPS}')();
  const M = R.fresh(5); let orders = 0, guard = 0;
  while (M.at <= R.LAST && guard++ < 60) {
    const W = R.start(M);
    for (let i = 0; i < 60000 && W.ph !== 'done' && W.ph !== 'end'; i++) {
      R.step(W, 1 / 30);
      for (const e of W.ev) if (e.e === 'order') { orders++; if (W.o.length > 1 && W.o.every(o => R.should(W, o))) bad.push('two orders that both count, in ' + W.d.n); }
      W.ev.length = 0; W.mates.forEach((m, k) => { if (m.r > .4 || m.nap > .4) R.steady(W, k); });
      if (W.ph === 'order' && W.good && (W.wait || W.left < W.win * .6)) R.act(W, W.good); else if (W.ph === 'final') R.act(W, 'right');
    }
    if (W.ph === 'end') { R.finishStory(M, W); break; }
    if (W.ph !== 'done' || !W.res.won) { bad.push('a perfect player did not finish ' + W.d.n); break; }
    if (W.mine) bad.push('a perfect player made a mistake in ' + W.d.n);
  }
  if (!M.ends.length) bad.push('no ending');
  console.log(`${R.WATCHES.length} watches, ${orders} orders, ending after ${(M.secs / 60).toFixed(1)} minutes of play, ${R.CREW.length} crew, ${R.TATS.length} tattoos, ${R.MISHAPS.length} mishaps`);
} catch (e) { bad.push('the rules alone: ' + e.stack.slice(0, 400)); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
