// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the feed does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (/overflow(-y)?:\s*(auto|scroll)|pan-y|ArrowUp|ArrowDown/.test(s)) bad.push('something scrolls or moves up and down: that belongs to the feed');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
for (const n of ['save', 'pause', 'resume', 'setMute', 'back', 'told']) if (!new RegExp(`const ${n}=`).test(s)) bad.push('no ' + n + '()');
if (!/pointercancel/.test(s)) bad.push('the feed can no longer take the finger away');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else {
  const R = new Function(s.slice(a, b) + ';return {TRIPS,THINGS,CAST,TRICKS,DARES,fresh,mend,launch,settle,step,grab,move,drop,cancel,upto,drawn}')();
  // a simple captain: holds the wheel and steers round whatever is next; pumps when the water is high
  const sail = (m, q, steer) => {
    const S = R.launch(m, q); let n = 0;
    while (S.ph !== 'done' && n++ < 60 * 400) {
      if (S.ph === 'go' && steer) {
        const want = S.water > .45 && S.slots.includes('pump') ? 'pump' : 'wheel';
        if (S.held && S.held !== want) R.drop(S);
        if (!S.held) R.grab(S, want);
        if (S.held === 'wheel') {
          let x = 0; const o = S.ob.find(o => !o.hit && !['buoy', 'box', 'gate'].includes(o.k) && o.z > S.dist - .1 && o.z < S.dist + 4);
          if (o) x = o.x + (S.x >= o.x ? 1 : -1) * (o.w + .3);
          if (Math.abs(x) > .85) x = o.x - Math.sign(x) * (o.w + .3);
          R.move(S, Math.max(-1, Math.min(1, (x - S.x) * 3)));
        }
      }
      R.step(S); S.ev = [];
      if (![S.x, S.w, S.heel, S.water, S.dist].every(Number.isFinite)) { bad.push('a number went wrong on ' + q.n); break; }
    }
    if (S.ph !== 'done') bad.push('a trip never ended: ' + q.n);
    return R.settle(m, S);
  };
  const m = R.fresh(7);
  if (!sail(m, R.TRIPS[0], false).r.ok) bad.push('the first trip can be lost by doing nothing');
  let ok = 0; for (const i of [1, 2, 3, 6]) ok += sail(m, R.TRIPS[i], true).r.ok; if (ok < 3) bad.push('steering round things should be enough on the early trips');
  // the first trip can't be lost even by hitting every single thing
  { const S = R.launch(R.fresh(5), R.TRIPS[0]); let n = 0; while (S.ph !== 'done' && n++ < 24000) { const o = S.ob.find(o => !o.hit && !['buoy', 'box'].includes(o.k) && o.z > S.dist); if (o) S.x = o.x; R.step(S); S.ev = []; } if (S.st.bumps < 3 || S.water >= 1) bad.push('the first trip can be sunk'); }
  for (const q of R.TRIPS) if (!['colour', 'claw'].includes(q.prize) && !R.THINGS[q.prize]) bad.push('no such prize: ' + q.prize);
  { const f = R.fresh(5); for (let n = 1; n < 400; n++) { const q = R.drawn(f, n), i = q.i.split(' '); if (/spray/.test(q.ev) && !i.includes('wiper')) bad.push('spray and no wiper'); if (i.length > 4 || !i.includes('pump') || !i.includes('horn')) bad.push('a hat trip lacks a tool'); if (/gate/.test(q.ev) && !i.includes('horn') || /rival/.test(q.ev) && !i.includes('speed')) bad.push('a hat trip lacks a lever'); } }
  sail(m, R.TRIPS[R.TRIPS.length - 1], true);
  if (R.TRIPS.length !== 32) bad.push('there should be 32 trips');
  for (const x of [null, 5, [], {}, { v: 9 }, { v: 1, done: 7, kit: [1, 'no'], own: null, pos: { horn: 99 }, use: 77 }]) try { R.mend(x); } catch (e) { bad.push('a damaged save breaks it: ' + e.message); }
  // the hand takes nothing with it when the feed takes the finger
  const S = R.launch({ ...R.fresh(3), kit: ['sandwich'] }, R.TRIPS[3]); for (let i = 0; i < 300; i++) R.step(S); R.grab(S, 'wheel'); R.move(S, .5); R.cancel(S); if (S.held || S.w > .3) bad.push('a finger that was taken away still holds something');
  R.grab(S, 'sandwich'); const l = S.loose.find(l => l.id === 'sandwich'); if (l) { R.move(S, .5); R.drop(S); R.grab(S, 'wheel'); R.cancel(S); if (!S.wedge) bad.push('a swipe that began on the wheel cost the player the sandwich'); }
}
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
