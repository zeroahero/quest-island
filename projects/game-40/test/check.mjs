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
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
