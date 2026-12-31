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
  vm.runInContext(s.slice(a, b) + ';globalThis.X={TH,KID,ROOMS,LEAD,NIGHTS,THINGS,FINDS,CAP,daresOf,start,step,setup,settle,take,toggle,patch,patchCost,fresh,mend,bagSize,play,valid}', c);
  const { TH, KID, ROOMS, LEAD, NIGHTS, THINGS, FINDS, CAP, daresOf, start, step, setup, settle, take, toggle, patch, patchCost, fresh, mend, bagSize, play, valid } = c.X;
  if (NIGHTS.length !== 28 || ROOMS.length !== 7 || THINGS.length !== 28 || Object.keys(KID).length !== 10 || Object.keys(LEAD).length !== 8 || FINDS.length !== 20) bad.push('a table has changed size');
  const night = (o, sk) => {
    const S = start(o); if (sk) S.brain[0] = { sk, like: {}, save: 0, t: 1 };
    let n = 0;
    while (!S.over && n++ < 60 * 400) {
      step(S); S.ev.length = 0;
      for (const q of S.sd) if (!(q.f >= 0 && q.f <= CAP) || q.got > 3) { bad.push('feathers or things out of range'); return S; }
      for (const k of S.kids) if (!Number.isFinite(k.x) || k.x < -1.6 || k.x > S.N + .6) { bad.push('somebody is nowhere: ' + k.k); return S; }
    }
    if (!S.over) bad.push('a night never ends: ' + o.room);
    return S;
  };
  // somebody who plays gets to the ending, whatever the other side does
  const B = fresh(); B.seed = 5; let k = 0;
  while (!B.end && k++ < 200) {
    const i = B.night, S = night(setup(B, i), .8); settle(B, S, i);
    if (B.offer) take(B, B.offer[0]);
    while (B.bag.length < bagSize(B) && B.own.some(q => !B.bag.includes(q))) toggle(B, B.own.filter(q => !B.bag.includes(q)).pop());
    for (const q of B.bag) if (B.mm >= patchCost(q)) patch(B, q);
  }
  if (!B.end) bad.push('the ending was not reached in 200 nights');
  // whoever does nothing does not win
  let idle = 0; for (let i = 1; i < 28; i += 3) { const q = night(setup({ ...fresh(), bag: ['fitz', 'blanket'] }, i)); if (q.win === 0) idle++; }
  if (idle) bad.push('nights are won by doing nothing: ' + idle);
  // every thing can be played by both sides, and costs what it says
  for (const id of THINGS) for (const side of [0, 1]) {
    const S = start({ room: 'home', seed: 3, bag: ['fitz'], foe: { lead: 'tilda', bag: ['fitz'], sk: 0 } }); S.brain = [null, null];
    S.sd[side].hand = ['cushion', id]; S.sd[side].f = 20; play(S, side, 0, 0, side ? 3 : 1); play(S, side, 1, 0, 2);
    if (TH[id].aim !== 'mine' && S.sd[side].used < 2) bad.push('cannot be played: ' + id);
  }
  for (let i = 0; i < 28; i++) if (new Set(daresOf(i)).size !== 2) bad.push('a night without two dares: ' + i);
  // nights with hands drawn at random
  for (let i = 0; i < 8; i++) { B.plays++; night(setup(B, 0, true), .7); }
  for (const x of [null, 3, {}, { v: 1, own: 'x', bag: [4], won: [99, -1, 'a'], night: 1e9, mm: 'z', dares: 7 }, { v: 1, own: ['nope'], offer: ['cushion'] }]) { const m = mend(x); if (m.night !== 0 || m.bag[0] !== 'fitz' || m.offer) bad.push('a broken save is not repaired'); }
  const j = o => JSON.stringify(Object.entries(o).sort());
  if (j(mend(JSON.parse(JSON.stringify(B)))) !== j(B)) bad.push('a good save changes when it is read');
} catch (e) { bad.push('the rules do not run: ' + e.stack); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
