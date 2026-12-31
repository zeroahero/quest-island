// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (/overflow(-y)?:\s*(auto|scroll)|touch-action:\s*pan-y/.test(s)) bad.push('something scrolls up and down: that stroke belongs to the feed');
if (!/'pointercancel'[^;]*;?/.test(s)) bad.push('a finger that is taken away is not noticed');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const G = new Function(s.slice(a, b) + ';return{setSeed,fresh,mend,step,press,release,next,callLegend,LAPS,FISH,SKIES,FOLK,BR,KITES,totalKinds}')();
  if (new Set(G.FISH.map(f => f.id)).size !== 48) bad.push('there should be 48 different catches');
  for (const f of G.FISH) if (!G.BR[f.br]) bad.push(f.n + ' does not know how to move');
  for (const p of G.FOLK) for (const q of p.q) if (['fish', 'size'].includes(q[1]) && !G.FISH.some(f => f.id === q[2])) bad.push('a letter asks for ' + q[2] + ', which does not exist');
  // a short game: ten minutes with a simple hand on the hoop
  G.setSeed(7); const g = G.fresh(), D = 1 / 60;
  for (let i = 0; i < 60 * 600; i++) {
    if (g.ph === 'idle') G.press(g);
    else if (g.ph === 'charge' && g.c > g.sun.x - .02) G.release(g);
    else if (g.ph === 'bite' && g.t > .3) { g.hold = false; G.press(g); G.release(g); }
    else if (g.ph === 'fight') { const w = g.f.y + g.f.vy * .15 < g.f.hy + g.f.hv * .22; if (w !== g.hold) w ? G.press(g) : G.release(g); }
    else if ((g.ph === 'show' || g.ph === 'lost') && g.t > 1) { g.hold = false; G.next(g); }
    G.step(g, D); g.ev.length = 0;
    if (!isFinite(g.m.coins) || (g.f && !isFinite(g.f.y + g.f.hy))) { bad.push('a number went wrong'); break; }
  }
  if (g.m.st.got < 15) bad.push('ten minutes of play caught only ' + g.m.st.got);
  // saves: one that goes round, and some that are broken
  const r = G.mend(JSON.parse(JSON.stringify(g.m)));
  if (!r || r.st.got !== g.m.st.got || r.coins !== g.m.coins || G.totalKinds(r) !== G.totalKinds(g.m)) bad.push('a save does not come back the same');
  for (const q of [null, 5, {}, { v: 2 }, []]) if (G.mend(q) !== null) bad.push('takes a save it should refuse');
  for (const q of [{ v: 1 }, { v: 1, coins: 'x', fish: 7, rods: [99], req: 3, basket: [[999, 1], 4], sky: 50 }]) { const m = G.mend(q); G.fresh(m); if (m.coins !== 0 || m.sky !== 0) bad.push('a damaged save is not mended'); }
  if (!bad.length) console.log(`ten minutes in Node: ${g.m.st.got} caught, ${g.m.st.lost} lost, ${G.totalKinds(g.m)} kinds`);
} catch (e) { bad.push('the rules do not run alone: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
