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
  vm.runInContext(s.slice(a, b) + ';globalThis.X={RIDE,HORSE,FINDS,ENDING,start,step,press,letGo,slide,takeBack,freshBook,mend,herdOf,handsOf,foal,canFoal,trustOf,makeFirst,horseOf}', c);
  const { RIDE, HORSE, FINDS, ENDING, start, step, press, letGo, slide, takeBack, freshBook, mend, handsOf, foal, makeFirst, horseOf } = c.X;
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
  if (B.own.length < 20) bad.push('too little was found: ' + B.own.length + ' of ' + FINDS.length);
  if (Object.keys(B.horses).length !== 13) bad.push('horses missing: ' + Object.keys(B.horses).length);
  const f = foal(B, 'soot', 'rust'); if (!['ochre', 'rust'].includes(f.coat)) bad.push('a foal takes after nobody');
  if (!play(start(B, { night: 3 }))) bad.push('a long night never ends');
  // a touch taken away gives back what it began, and the ride stands still
  const S = start(B, { ride: 3 }); press(S); letGo(S); while (S.phase !== 'ride' || S.p < S.T.beat[2].i) { step(S); S.ev.length = 0; }
  const was = [S.hit, S.row, S.herd.length]; press(S); takeBack(S, true); if (S.phase !== 'stand' || was.join() !== [S.hit, S.row, S.herd.length].join()) bad.push('a swipe costs something');
  // the same for a slide: the turn comes again, and a slide then still makes it
  for (const late of [false, true]) {
    const U = start(B, { ride: 4 }), t = U.T.beat.find(b => b.kind === 'turn'); let undone = 0; U.teach.turn = U.teach.hold = false;
    for (const b of U.T.beat) if (b.i < t.i) b.st = 1;
    U.phase = 'ride'; U.p = late ? t.i - .05 : t.i - 1; U.rate = 2.4; const dir = U.dir; press(U); slide(U, -U.dir); step(U); if (late && !t.up) bad.push('a turn did not come'); takeBack(U, true);
    if (U.dir !== dir || t.st || t.go || t.up) bad.push('a turn taken back is not undone');
    press(U); letGo(U); while (U.phase !== 'ride' || U.p < t.i - .5) { step(U); if (undone++ > 5000) break; } press(U); slide(U, -U.dir); letGo(U); while (U.p < t.i + 1.5) step(U);
    if (t.st !== 1 || U.dir === dir) bad.push('a turn taken back cannot be made again');
  }
  // a horse that stays shy: the hand is kept, also after a reload, and the ride stays open
  { let Q = freshBook(); Q.seed = 9; Q.done = [0, 1, 2]; Q.hands = { 0: 1, 1: 1, 2: 1 }; Q.at = 3; const Z = start(Q); Z.phase = 'ride'; Z.p = Z.T.end - .01; for (const q of Z.T.secs) q.on = 2; Z.met = null; Z.teach = {}; for (const b of Z.T.beat) if (!b.st) b.st = -1; for (let i = 0; i < 99 && Z.phase !== 'done'; i++) step(Z);
    const h = handsOf(Q); if (!Z.res.shy) bad.push('nobody was shy'); Q = mend(JSON.parse(JSON.stringify(Q))); if (Q.at !== 3 || handsOf(Q) !== h || h < 4) bad.push('a hand is lost on reload'); }
  // the last horse goes the way you drummed most
  { const Q = mend(JSON.parse(JSON.stringify(B))); Q.sum = { w: 10, t: 10, c: 90, g: 10 }; makeFirst(Q); if (horseOf(mend(JSON.parse(JSON.stringify(Q))), 'first').like !== 'c') bad.push('the last horse forgets how you drummed'); }
  for (let n = 0; n < 400; n++) if (start(B, { night: n }).T.secs.filter(s => s.kind === 'niche').length > 1) { bad.push('two holes in one night'); break; }
  for (const junk of [null, 5, {}, { v: 1 }, { v: 1, done: 'x', horses: [], foals: [{}, null, { id: 'f1' }], own: 3 }]) { const M = mend(junk); if (!play(start(M))) bad.push('a damaged save breaks the game'); }
}
console.log(bad.length ? bad.join('\n') : 'ok');
process.exit(bad.length ? 1 : 0);
