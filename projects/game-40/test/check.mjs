// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM */'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const G = new Function(s.slice(a, b) + ';return{fresh,next,choose,finish,vote,newTerm,ending,can,mend,FOLK}')();
  if (G.FOLK.length !== 41) bad.push('there are not forty-one people');
  for (let seed = 1; seed < 40; seed++) {
    let st = G.fresh(seed), n = 0;
    for (;;) {
      if (++n > 300) { bad.push('a reign that never ends'); break; }
      const q = G.next(st); st = G.mend(JSON.parse(JSON.stringify(st)));
      if (!st.now) { bad.push('a save lost what was on the desk: ' + q.k + ' ' + q.id); break; }
      if (q.k === 'S') { let side = (seed + n) % 2; if (!G.can(st, side ? q.R : q.L)) side ^= 1; if (!G.choose(st, side)) { bad.push('nothing can be chosen: ' + q.id); break; } }
      else if (q.k === 'V') { G.vote(st, {}); if (st.term === 5) break; G.newTerm(st); }
      else G.finish(st, q.k === 'P' ? [.3, .6] : q.k === 'W' ? q.line[0] : q.k === 'T' ? 3 : q.k === 'H' ? .5 : q.k === 'F' ? [0, 1, 2] : .6);
    }
    if (!['you', 'king', 'both', 'ducks'].includes(G.ending(st).e)) bad.push('no ending');
  }
} catch (e) { bad.push('the rules: ' + e.message); }
/* the night with the boats: somebody who keeps the lamp on the boats gets them all in, and nobody gets in by themselves. At the sizes it has inside the app too */
const ta = s.indexOf('\nT(q){') + 1, tb = s.indexOf('/* the queen of Slightly buys');
if (ta < 1 || tb < ta) bad.push('the night with the boats is gone');
else for (const [w, h, inT, inB] of [[390, 844, 10, 8], [390, 844, 54, 176], [360, 640, 24, 176], [738, 870, 54, 176], [1366, 768, 54, 130], [1280, 800, 10, 8]]) for (const term of [0, 3, 5]) for (const plays of [true, false]) {
  const U = Math.min(w > 700 ? 1.65 : 1.3, w / 390, (h - inT - inB) / 600), uiY = h - inB - 12 - U * 240, hz = inT + (uiY - inT) * .42, ly = uiY + U * 70;
  let got = -1; const quiet = new Proxy({}, { get: () => () => {} }), N = 5 + Math.min(3, term), B = [];
  const night = new Function('w', 'h', 'inT', 'uiY', 'U', 'S', 'SND', 'tut', 'done', 'endAff', 'min', 'max', 'abs', 'sin', 'cos', 'boats', `return ({${s.slice(ta, tb).trim().replace(/,$/, '').replace('Bt=[]', 'Bt=boats')}}).T({n:${N}})`)(w, h, inT, uiY, U, { term }, quiet, () => true, () => {}, v => { got = v; }, Math.min, Math.max, Math.abs, Math.sin, Math.cos, B);
  const way = b => { const x = b.x * (w * .5 - 26) * (1 - b.p * .72) * (.8 + b.p * .2), y = hz + 10 + (ly + 16 * U - hz) * b.p * .93; return Math.atan2(x / 1.3, -(y - 10 - (ly - 62 * U))) / 1.02; };
  for (let t = 0; t < 90 && got < 0; t += 1 / 60) {
    const b = B.find(b => b.st === 1);
    if (plays && b) { night.down(); night.move(0, Math.max(-.05, Math.min(.05, way(b) - night.aim)) * w * .36); }
    night.tick(1 / 60);
  }
  if (plays ? got !== N : got < 0 || got > N / 2) bad.push(`boats at ${w} x ${h}, term ${term + 1}, ${plays ? 'with' : 'without'} the lamp on them: ${got} of ${N} came in`);
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
