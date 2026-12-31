// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={RIDE,HORSE,FINDS,ENDING,start,step,press,letGo,slide,takeBack,freshBook,mend,herdOf,handsOf,foal,canFoal,trustOf}', c);
  const { RIDE, HORSE, FINDS, ENDING, start, step, press, letGo, slide, takeBack, freshBook, mend, handsOf, foal } = c.X;
  if (RIDE.length !== 34 || HORSE.length !== 14) bad.push('a table has changed size');
  // whoever drums on the beat gets to the end of every ride, with all three hands
  const play = S => {
    for (let n = 0; n < 120 * 300 && S.phase !== 'done'; n++) {
      step(S); S.ev.length = 0;
      if (S.phase === 'sleep') { if (S.t >= .6 * (S.rise + 1)) { press(S); letGo(S); } continue; }
      if (S.phase === 'wait' || S.phase === 'stand') { press(S); letGo(S); continue; }
      if (S.phase === 'hush') { const q = S.hushed; if (q.kind === 'turn') { press(S); slide(S, -S.dir); letGo(S); } else if (q.st === 0) press(S); else letGo(S); continue; }
      if (S.phase !== 'ride') continue;
      if (S.down && S.down.b && S.down.b.kind === 'hold') { const q = S.down.b; if (q.st !== 2 || S.p >= q.i + q.len) letGo(S); continue; }
      for (let j = S.nb; j < S.T.beat.length; j++) { const q = S.T.beat[j]; if (q.i > S.p) break; if (q.st || q.call) continue; press(S); if (q.kind === 'turn') { slide(S, -S.dir); letGo(S); } else if (q.kind === 'tap') letGo(S); break; }
    }
    return S.phase === 'done';
  };
  let B = freshBook(); B.seed = 5;
  for (let i = 0; i < ENDING; i++) { if (B.at !== i) { bad.push('ride ' + i + ' does not open'); break; } if (!play(start(B))) bad.push('ride ' + i + ' never ends'); if (B.hands[i] !== 7) bad.push('ride ' + i + ' withholds a hand from a perfect drummer: ' + B.hands[i]); B = mend(JSON.parse(JSON.stringify(B))); }
  if (B.at !== ENDING) bad.push('the last wall is not reached');
  if (B.own.length !== FINDS.length) bad.push('not everything was found: ' + B.own.length + ' of ' + FINDS.length);
  if (Object.keys(B.horses).length !== 13) bad.push('horses missing: ' + Object.keys(B.horses).length);
  const f = foal(B, 'soot', 'rust'); if (!['ochre', 'rust'].includes(f.coat)) bad.push('a foal takes after nobody');
  if (!play(start(B, { night: 3 }))) bad.push('a long night never ends');
  // a touch taken away gives back what it began, and the ride stands still
  const S = start(B, { ride: 3 }); press(S); letGo(S); while (S.phase !== 'ride' || S.p < S.T.beat[2].i) { step(S); S.ev.length = 0; }
  const was = [S.hit, S.row, S.herd.length]; press(S); takeBack(S, true); if (S.phase !== 'stand' || was.join() !== [S.hit, S.row, S.herd.length].join()) bad.push('a swipe costs something');
  for (const junk of [null, 5, {}, { v: 1 }, { v: 1, done: 'x', horses: [], foals: [{}, null, { id: 'f1' }], own: 3 }]) { const M = mend(junk); if (!play(start(M))) bad.push('a damaged save breaks the game'); }
}
console.log(bad.length ? bad.join('\n') : 'ok');
process.exit(bad.length ? 1 : 0);
