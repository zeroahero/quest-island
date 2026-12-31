// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be exactly one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/stopPropagation/.test(s)) bad.push('a touch is kept from the feed');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const sim = (code[0] || '').split('/* SIM')[1]?.split('/* END SIM */')[0];
if (!sim) bad.push('the rules are no longer kept apart from the drawing');
else {
  const G = new Function('/* SIM' + sim + ';return {fresh,mend,start,step,settle,serve,waiting,left,cells,jars,ripe,offer,hatch,lead,leads,THINGS,HONEY,PEOPLE,BEES}')();
  if (Object.keys(G.THINGS).length !== 45 || Object.keys(G.HONEY).length !== 25 || Object.keys(G.PEOPLE).length !== 20 || Object.keys(G.BEES).length !== 20) bad.push('something is missing from the lists');
  for (const o of [null, 5, {}, { v: 1, q: 99, bees: 'x', stock: [1, 'a'], comb: [9] }, { v: 1, q: 6, done: true, lead: ['nobody'] }]) try { const B = G.mend(o); G.start(B); } catch (e) { bad.push('a damaged save breaks it: ' + e.message); }
  { // a hum with no neighbour in the comb is not used up, and one in a jar is
    const B = G.mend({ v: 1, q: 1, d: 3, days: 6, bees: ['maud'] }); B.stock = [300, 300, 0, 0, 0]; B.comb = Array(G.cells(B)).fill(-1); B.comb[0] = 0; G.serve(B); if (B.stock[0] !== 300) bad.push('keeping a hum for tomorrow uses it up');
    B.comb = Array(G.cells(B)).fill(-1); B.comb[0] = 0; B.comb[1] = 1; const n = G.jars(B.comb).length; G.serve(B); if (n && (B.stock[0] === 300 || B.stock[1] === 300)) bad.push('a jar costs nothing'); }
  { // sad honey for breakfast holds the rain back
    const wet = ate => { const B = G.mend({ v: 1, q: 1, d: 3, days: 6, bees: ['maud'] }); B.ate = ate; const S = G.start(B); S.wasp = S.wind = null; S.hold = true; S.tx = -400; let l = 0; for (let i = 0; i < 1500; i++) { S.rain.x = S.x; S.load[0] = 12; S.n = 12; G.step(S); l += S.ev.filter(e => e.e === 'wash').length; S.ev.length = 0; } return l; };
    if (!(wet('33') < wet(''))) bad.push('sad honey does nothing about the rain'); }
  if (!/B\.hints\.comb\)key\([^)]*'Keep it for tomorrow'/.test(s)) bad.push('an evening can no longer be skipped');
  // somebody plain plays the whole game with the rules alone: goes to what is loudest, comes home when full
  let a = 7; const R = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648, B = G.fresh(); B.seed = 3; let days = 0;
  while (!B.done && days++ < 90) {
    const S = G.start(B); let n = 0;
    while (!S.over && n++ < 60 * 400) {
      if (n % 24 === 0) {
        const h = S.things.find(t => t.id === 'house');
        if (S.dusk || S.n >= S.cap * .95 || S.rule === 'hush' && S.n > S.cap * .62) S.hold = false; else { let b = -9; S.hold = true; S.things.forEach(t => { if (t.k < 0 || !t.on) return; const v = [1, 2.6, 3.4, .2, .7][t.st] - Math.abs(t.x - S.x) / 600 + R() * .4; if (v > b) { b = v; S.tx = t.x; } }); }
        if (S.house && !S.dusk && S.n > S.cap * .5 && S.load.some((l, k) => l && S.house[k] < 110)) { S.hold = true; S.tx = h.x; }
      }
      G.step(S); S.ev.length = 0;
    }
    if (!S.over) { bad.push('a day never ends'); break; }
    G.settle(B, S);
    let best = [], top = -1; const want = G.waiting(B).map(w => w.w);
    for (let t = 0; t < 150; t++) { B.comb = Array(G.cells(B)).fill(-1); for (let i = 0; i < B.comb.length; i++) { const k = [0, 1, 2, 3, 4].filter(k => G.left(B, k) > 0); if (k.length) B.comb[i] = k[Math.floor(R() * k.length)]; } const J = G.jars(B.comb).map(j => j.h), v = want.filter(w => J.includes(w)).length + J.length * .01; if (v > top) { top = v; best = B.comb; } }
    B.comb = best; G.serve(B); while (G.ripe(B)) G.hatch(B, G.offer(B)[0]);
    B.lead = B.bees.slice(0, G.leads(B));
  }
  if (!B.done) bad.push('the ending was not reached in 90 days');
  else console.log('a whole game with the rules alone: ' + days + ' days');
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
