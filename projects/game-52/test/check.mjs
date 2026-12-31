// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import { make } from './player.mjs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!s.includes('/* END SIM */')) bad.push('the rules are no longer kept apart from the drawing');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
// the whole day, with the rules alone: a player with human pauses has to reach the ending
try {
  const G = new Function(s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */')) + ';return{fresh,setup,deal,advance,press,move,drag,lift,again,settle,told,stars,mend,SPOT}')();
  const { brain, KINDS } = make(G.SPOT), k = KINDS.average, B = G.fresh(); let z = 5, t = 0, up = -1, rests = 0;
  const R = () => (z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; k.ready = () => t - up >= .3; B.seed = 7;
  while (!B.end && t < 7200) {
    const X = B.run = G.setup(B, B.at); G.deal(X, B);
    while (X.over !== 1 && t < 7200) {
      if (X.over < 0) { rests++; G.again(X, B); }
      if (X.fold >= .34) for (const c of X.cur) { const a = brain(c, k, R), o = c.out; if (!a) continue;
        if (a.tap) { G.press(c, ...a.tap); if (!c.out) G.lift(c); up = t; }
        else { if (a.down && !c.dn) G.press(c, ...a.down); if (a.x !== undefined) G.move(c, a.x); if (a.dx) G.drag(c, a.dx); if (a.up && c.dn) { G.lift(c); up = t; } }
        if (!o && c.out) G.told(X, B, c, X.list[X.i]); }
      G.advance(X, B, 1 / 60); X.ev = []; t += 1 / 60;
    }
    if (X.over === 1) G.settle(B, X);
  }
  if (!B.end) bad.push('the ending was not reached'); else console.log('the ending after ' + Math.round(t / 60) + ' minutes of play, ' + rests + ' sit-downs, ' + G.stars(B) + ' stars');
  for (const o of [null, 7, 'x', [], { v: 1, won: 'a', run: { list: [5] } }]) if (G.mend(o).at !== 0) bad.push('a damaged save is not repaired');
} catch (e) { bad.push('rules: ' + e.stack); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
