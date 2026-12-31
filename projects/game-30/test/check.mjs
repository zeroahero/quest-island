// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/stopImmediatePropagation/.test(s)) bad.push('holds an event back from the feed');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else {
  // the rules, alone: every road is driven once by somebody who steers about at random
  const G = new Function(s.slice(a, b) + ';return{JOBS,LANDS,begin,step,mainS,room,rng,seals}')();
  let time = 0, gold = 0;
  for (const j of G.JOBS) for (const back of [0, 1]) {
    const g = G.begin(j, back ? { back, seed: 1000 + j.i } : {}), r = G.rng(j.i + 1); g.go = true; let n = 0;
    while (!g.done && n++ < 60 * 300) { if (n % 60 === 1) g.m.u = (r() * 2 - 1) * G.room(g.m); g.m.br = n % 400 < 60; G.step(g); g.ev.length = 0; }
    if (!g.done) bad.push('a road never ends: ' + j.i); if (![g.score, g.m.x, g.m.f].every(Number.isFinite)) bad.push('a number went wrong: ' + j.i);
    if (g.R.gold.length < 30) bad.push('too little gold on road ' + j.i); time += g.t; gold += g.score;
  }
  if (!bad.length) console.log(`rules: ${G.JOBS.length * 2} roads driven, ${time / 60 | 0} minutes, ${gold} gold`);
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
