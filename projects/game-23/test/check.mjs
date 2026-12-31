// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/(?!www\.w3\.org)|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
/* the rules alone: a simple player steers for the next good thing, from the first flight on */
try {
  const sim = s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */'));
  const A = new Function(sim + ';return{fresh,newGame,step,strike,flap,openBox,oddsOf,rollBox,mods,rng,buy,gateSpots,FLEAS,FL,TRICKS,GEAR,DECO,DARES,GATES,SKIES,TOURS,PLANKS,GOLDBY}')();
  const n = ['FLEAS', 'TRICKS', 'GEAR', 'DECO', 'DARES', 'GATES', 'SKIES', 'TOURS', 'PLANKS'].map(k => A[k].length).join();
  if (n !== '50,12,22,8,40,8,9,6,8') bad.push('counts changed: ' + n);
  const play = (seed, flights) => {
    const g = A.newGame(A.fresh(), seed); let guard = 0;
    while (g.m.flights < flights && guard++ < 1e6) {
      if (g.ph === 'pad') { while (g.m.boxes.length) A.openBox(g); for (const q of A.GEAR) if (!g.m.own[q.id]) A.buy(g, q.id); A.strike(g, { q: .9, perfect: 0, p: 0 }); }
      if (g.ph === 'fly') { const p = g.G && g.G.y - g.y < 330 && A.gateSpots(g.G, g)[0], o = p || g.ob.filter(o => !o.dead && o.y > g.y && o.y < g.y + 380 && /^(hoop|bal|box|line|lamp|star|kite)$/.test(o.k)).sort((a, b) => a.y - b.y)[0]; if (o) g.tx = o.x; if (g.v < 10 && g.fl.flaps) A.flap(g); }
      if (g.ph === 'rain') { const o = g.fall.filter(o => !o.done && g.rt >= o.t0).sort((a, b) => a.y - b.y)[0]; if (o) g.tx = o.x; }
      A.step(g); g.ev.length = 0;
      if (!isFinite(g.x + g.y + g.v)) { bad.push('the flea got lost'); break; }
    }
    if (g.m.flights < flights) bad.push('a flight never ended');
    return [g.m.best, g.m.open, g.m.tix, Object.keys(g.m.fleas).length].join();
  };
  const a = play(3, 25), b = play(3, 25); if (a !== b) bad.push('the same seed gave two different games');
  if (+a.split(',')[1] < 2) bad.push('25 flights should clear two things in the way');
  console.log('25 flights: best, skies opened, tickets, fleas: ' + a);
  /* the odds shown are the odds used, and gold comes by the box promised */
  const m = A.fresh(), R = A.rng(9), T = 40000, c = [0, 0, 0]; for (const f of A.FLEAS) if (f.sky >= 0 && f.sky < 9) m.fleas[f.id] = 1; const want = A.oddsOf(m); for (let i = 0; i < T; i++) c[A.rollBox(m, { sky: 4, met: {} }, R).r]++;
  want.forEach((w, i) => { if (Math.abs(c[i] / T - w) > .012) bad.push('box odds are not the ones shown: ' + c.map(v => v / T) + ' for ' + want) });
  const k = A.fresh(); k.gold = A.GOLDBY - 1; k.dull = 9; k.fleas.goldie = 1; for (let i = 0; i < 200; i++) if (A.rollBox(k, { sky: 0, met: {} }, R).r !== 2) { bad.push('a promised gold box was not gold'); break; }
} catch (e) { bad.push('the rules do not run alone: ' + e.message) }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
