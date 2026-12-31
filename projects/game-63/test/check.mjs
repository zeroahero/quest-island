// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!s.includes('/* END SIM */')) bad.push('the rules are no longer kept apart from the drawing');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
/* the rules alone: every evening is begun and played by somebody who only runs under what can be caught */
try {
  const G = new Function(s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */')) + ';return{K,ROUND,PID,KID,start,step,use,fresh,catchable,mend,settle,blank}')();
  for (let i = 0; i < G.ROUND.length + 8; i++) {
    const S = G.start({ round: i < G.ROUND.length ? G.ROUND[i] : G.fresh(i, i * 77), seed: i + 5, wide: i % 2 ? 10 : 18, tool: 'parasol' });
    for (let n = 0; !S.over && n < 60 * 120; n++) { const o = S.o.find(o => o.st === 'air' && G.catchable(o.k)); G.step(S, o ? o.x : null); if (n % 200 === 0) G.use(S); S.ev.length = 0; }
    if (!S.over) bad.push('evening ' + (i + 1) + ' never ends');
    if (!Number.isFinite(S.w.x) || S.o.some(o => !Number.isFinite(o.x + o.y))) bad.push('evening ' + (i + 1) + ' lost its numbers');
  }
  /* what a mattress throws back has to reach its window */
  for (const k of ['piano', 'clock']) {
    const S = G.start({ round: G.ROUND[3], seed: 4, wide: 10, tool: 'parasol' }), at = (k, y, st) => ({ id: k, k, x: 200, tx: 200, x0: 200, y, vx: 0, vy: 0, st, t: 17, sc: 1, w: G.K[k].w, h: G.K[k].h, wt: G.K[k].wt, v: G.K[k].v, a: 0, n: 0, free: 0 });
    S.q = []; S.w.x = 40; S.o = [at('mattress', 0, 'down'), at(k, 300, 'air')];
    for (let n = 0; n < 400 && !S.s.back; n++) { S.next = 99; G.step(S, null); }
    if (!S.s.back) bad.push('a mattress no longer sends back: ' + k);
  }
  for (const junk of [null, 5, {}, { v: 1, r: 'x', tools: 3, hab: ['nope'], st: { 2: 99 } }]) G.settle(G.mend(junk), G.start({ round: G.ROUND[0], seed: 1 }), 0);
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
