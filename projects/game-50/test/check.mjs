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
  vm.runInContext(s.slice(a, b) + ';globalThis.X={PIC,PLACES,DIS,WHO,BAG,MET,DARES,W0,start,step,setup,settle,take,pack,invite,guests,room,fresh,mend,safest,useful,act,N,HW}', c);
  const { PIC, PLACES, DIS, WHO, BAG, MET, DARES, W0, start, step, setup, settle, take, pack, guests, room, fresh, mend, safest, useful, act, N, HW } = c.X;
  const n = o => Object.keys(o).length;
  if (PIC.length !== 32 || PLACES.length !== 8 || n(DIS) !== 22 || n(WHO) !== 8 || n(BAG) !== 24 || n(MET) !== 40) bad.push('a table has changed size');
  for (const p of PIC) { if (!PLACES.some(q => q.id === p[1]) || !DARES[p[2]]) bad.push('a picnic without a place or a dare: ' + p[0]); for (const w of p.slice(3)) if (!DIS[w[0]] || !W0[w[0]]) bad.push('unknown weather: ' + w[0]); }
  const play = (o, move) => {
    const S = start(o); let k = 0;
    while (!S.over && k++ < 60 * 300) {
      if (move && k % 25 === 0) { const x = safest(S); if (Math.abs(x - S.b.x) > 4) S.b.tx = x; const i = [0, 1, 2, 3].find(j => useful(S, j)); if (i !== undefined) act(S, i); }
      step(S); S.ev.length = 0;
      if (!Number.isFinite(S.b.x) || S.b.x < HW - .01 || S.b.x > N - HW + .01 || !Number.isFinite(S.tr)) { bad.push('the blanket is nowhere: ' + o.place); return S; }
      if (k % 300 === 0 && [...S.h, ...S.w, ...S.l, ...S.f, ...S.sn, ...S.ice].some(v => !Number.isFinite(v) || v < -20 || v > 60)) { bad.push('the ground is broken: ' + o.place); return S; }
      if (S.E.length > 400) { bad.push('too many things at once'); return S; }
    }
    if (!S.over) bad.push('a picnic never ends: ' + o.place);
    return S;
  };
  // somebody who plays gets to the ending
  const B = fresh(); B.seed = 5; let k = 0;
  while (!B.end && k++ < 200) { const i = B.at, S = play(setup(B, i), true); settle(B, S, i); if (B.offer) take(B, B.offer[0]); while (B.bag.length < Math.min(room(B), B.own.length)) pack(B, B.own.find(q => !B.bag.includes(q))); }
  if (!B.end) bad.push('the ending was not reached in 200 picnics');
  if (guests(B).length !== 8 || B.own.length !== 24) bad.push('not everybody and everything turned up by the end');
  // whoever never moves does not win the later ones
  let idle = 0; for (let i = 12; i < 31; i += 3) if (play(setup(fresh(), i)).win) idle++;
  if (idle > 2) bad.push('picnics are won by doing nothing: ' + idle);
  // every weather, everywhere, with everybody
  for (const p of PLACES) for (const w in DIS) play({ place: p.id, sched: [[w, 1, 1.2]], dur: 30, who: ['uncle', 'aunt', 'baby', 'pell'], bag: ['spade', 'fork', 'honey', 'sausages'], seed: 9, mercy: 900 }, true);
  for (const x of [null, 3, {}, { v: 1, won: 'x', bag: [4], own: ['nope'], who: ['dad'], at: 1e9, offer: ['dome'] }, { v: 1, won: { 5: 15 }, who: ['pell', 'dad', 'gran', 'dog'] }]) { const m = mend(x); if (m.at !== 0 || m.who.length !== 4 || m.who.includes('pell') || m.bag.length || m.offer) bad.push('a broken save is not repaired'); }
  const j = o => JSON.stringify(Object.entries(o).sort());
  if (j(mend(JSON.parse(JSON.stringify(B)))) !== j(B)) bad.push('a good save changes when it is read');
} catch (e) { bad.push('the rules do not run: ' + e.stack); }
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
