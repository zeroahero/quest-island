// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the feed does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (/overflow(-y)?:\s*(auto|scroll)|pan-y|ArrowUp|ArrowDown/.test(s)) bad.push('something scrolls or moves up and down: that belongs to the feed');
for (const n of ['save', 'pause', 'resume', 'setMute']) if (!new RegExp(`const ${n}=`).test(s)) bad.push('no ' + n + '()');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else {
  const R = new Function(s.slice(a, b) + ';return {newWorld,pull,place,tuck,choose,worth,dusk,step,tapFoe,tapAt,odds,maxH,P,M,MADE,PULLED,HOME,famOf,GW,GH}')();
  // every made patch can be reached from what the ball gives, in the yarn it belongs to
  for (const m of R.MADE) { const r = R.M[m][6]; for (const w of r.sq ? [r.sq] : [r.a, ...r.n.map(x => x[0])]) if (w.length > 1 && !(R.P[w]?.[1] <= R.M[m][1])) bad.push(m + ' needs ' + w + ', which comes too late'); }
  // four worlds, a simple player who takes the best place and shakes one thing every 0.7 seconds
  for (let seed = 1; seed < 5; seed++) {
    const S = R.newWorld(seed * 77, seed - 1); let since = {}, shown = 0;
    while (S.night < 9) {
      let guard = 0;
      while (S.ph === 'day' && guard++ < 40) {
        const o = R.odds(S), sum = o.reduce((n, x) => n + x[1], 0); if (Math.abs(sum - 1) > 1e-9) bad.push('the odds do not add up');
        R.pull(S); let best = null;
        S.hand.o.forEach((it, i) => { for (let k = 0; k < S.c.length; k++) { const w = R.worth(S, it, k); if (w && (!best || w.v > best[0])) best = [w.v, i, k]; } });
        if (!best) R.tuck(S); else { R.choose(S, best[1]); const was = S.loops; if (!R.place(S, best[2])) bad.push('a place that was offered was refused'); if (S.loops - was < best[0]) bad.push('a place paid less than it showed'); shown++; }
      }
      R.dusk(S); let t = 0, n = 0;
      while (S.ph === 'night' && n++ < 60 * 90) { R.step(S); if ((t += 1 / 60) > .7) { t = 0; const f = S.foes.find(f => f.st !== 'off' && f.st !== 'lure' && f.k !== 'thread' && f.k !== 'drop' && f.k !== 'gust'); if (f) R.tapFoe(S, f.id); } S.ev.length = 0; }
      if (S.ph === 'night') { bad.push('a night never ended'); break; }
      if (!S.c[R.HOME]) bad.push('the first square was lost');
      for (const c of S.c) if (c && c.h !== R.maxH(S, c)) bad.push('something was not mended in the morning');
    }
    if (JSON.stringify(JSON.parse(JSON.stringify(S))) !== JSON.stringify(S)) bad.push('a world does not survive being saved');
  }
}
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
