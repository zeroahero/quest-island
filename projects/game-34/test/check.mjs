// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={LAND,THING,DARE,TRICK,start,step,go,flip,pilot,freshBook,mend,buy,ready,band,need}', c);
  const { LAND, THING, DARE, TRICK, start, step, go, flip, pilot, freshBook, mend, buy, ready, band, need } = c.X;
  if (LAND.length !== 8 || THING.length !== 15 || DARE.some(d => d.length !== 8) || DARE.length !== 7 || Object.keys(TRICK).length !== 15) bad.push('a table has changed size');
  // ride: whoever steers well gets to the end of the ride, and lands clean at least once
  const play = (S, touch) => {
    go(S);
    for (let n = 0; n < 60 * 400 && S.phase !== 'done'; n++) {
      if (S.phase === 'top') { S.phase = 'ride'; S.me.u += 80; S.me.v = 400; }
      if (touch) S.me.hold = S.tube ? (S.tube.y + S.tube.v * .28 > band(S, S.tube)[0] ? 1 : 0) : pilot(S, S.me, .9);
      if (touch && S.me.air > .1 && S.me.air < .12 && S.me.eta > .9) flip(S, 1);
      step(S); S.ev.length = 0;
      if (!Number.isFinite(S.me.u + S.me.y)) { bad.push('the rider is nowhere'); return; }
    }
    if (S.phase !== 'done') bad.push('a ride never ends: ' + S.land + ' ' + S.mode);
  };
  const B = freshBook(); B.seed = 5;
  play(start(B), true);
  if (B.rides !== 1 || B.d < 20) bad.push('a good ride gives nothing');
  play(start(B), false); // nobody touches it: it must still end
  for (let l = 0; l < 7; l++) { // every hill with a name can be ridden, and then the mountain
    B.dares[l] = [0, 1, 2, 3]; if (!ready(B, l)) bad.push('hill ' + l + ' does not wake');
    play(start(B, { land: l, mode: 'big' }), true);
    if (!B.big.includes(l) || B.land !== l + 1) bad.push('hill ' + l + ' was not ridden');
  }
  play(start(B, { land: 7, mode: 'big' }), true);
  if (!B.end) bad.push('the mountain does not end the game');
  if (B.own.length < 8) bad.push('the named hills left nothing behind');
  if (B.thing !== 'horse') bad.push('the horse does not come along after the ending');
  for (const who of ['tolly', 'plum', 'oram', 'fen', 'meg', 'odd', 'cord']) { // everybody can be raced, and it ends
    const S = start(B, { land: 2, mode: 'race', who }); play(S, true); if (S.race.won === undefined) bad.push('a race without an end: ' + who);
  }
  if (buy({ ...freshBook(), d: 0 }, 'tray')) bad.push('something was bought for nothing');
  for (const x of [null, 3, {}, { v: 1, d: 'x', big: [9, -1, 'a'], own: 4, dares: {}, best: [] }, { v: 1, land: 7, big: [6], thing: 'nope' }]) if (mend(x).thing !== 'door') bad.push('a broken save is not repaired');
  if (JSON.stringify(mend(JSON.parse(JSON.stringify(B)))) !== JSON.stringify(B)) bad.push('a good save changes when it is read');
} catch (e) { bad.push('the rules do not run: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
