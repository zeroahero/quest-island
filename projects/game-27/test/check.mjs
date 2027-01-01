// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker|sessionStorage/.test(s)) bad.push('reaches outside the page, or uses something the feed does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (/overflow(-y)?:\s*(auto|scroll)|pan-y|ArrowUp|ArrowDown|stopPropagation|stopImmediate/.test(s)) bad.push('something scrolls, moves up and down or swallows touches: those belong to the feed');
for (const n of ['save', 'pause', 'resume', 'setMute', 'told']) if (!new RegExp(`const ${n}=`).test(s)) bad.push('no ' + n + '()');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else {
  const R = new Function(s.slice(a, b) + ';return {newFlight,step,pay,course,parcel,rng,softX,mid,jetX,STAGES,DARES,DUCKS,LEADERS,V0,GAP,wide}')();
  if (R.STAGES.length !== 24 || R.DARES.length !== 24 || R.DUCKS.length !== 12) bad.push('a flight, a dare or a duck is missing');
  /* three players: one never touches it, one holds all the time, one rests behind others and goes late */
  const never = () => ({ hold: 0, dx: 0, steer: 0 }), always = () => ({ hold: 1, dx: 0, steer: 0 });
  const wise = S => {
    const p = S.B[0], left = S.L - p.y, go = left < p.br / .115 * R.V0 * 1.25 && left < 1800; let w = null, best = 1e9;
    for (const o of S.B) { const d = o.y - p.y; if (!o.i || o.m === 'off' || o.fin || d < 16 || d > 300) continue; for (const k of [-1, 1]) { const x = R.softX(o, k, R.GAP, p.lean || 0), c = Math.abs(x - p.x) + Math.abs(d - R.GAP) * .6; if (c < best) { best = c; w = { x, d }; } } }
    const x = go || !w ? R.jetX(S.C, p.y + 80) : w.x, far = Math.abs(x - p.tx) > 3, rest = p.sh > .5 && !go;
    return { hold: go || !rest && p.br > .25 && (w ? w.d > 62 : p.v < R.V0 * 1.04) ? 1 : 0, dx: rest || !far ? 0 : Math.max(-3, Math.min(3, x - p.tx)), steer: rest || !far ? 0 : 1 };
  };
  const fly = (n, f, seed) => { const S = R.newFlight(n, 0, { trio: ['pip', 'bertha', 'fenn'], seed, trust: .3 }); let k = 0; while (!S.end && k++ < 60 * 400) { R.step(S, f(S)); S.ev.length = 0; } if (!S.end) bad.push('flight ' + (n + 1) + ' never ended'); if (!isFinite(S.B[0].x + S.B[0].y + S.B[0].br)) bad.push('somebody flew to nowhere'); return S; };
  const sum = { never: 0, always: 0, wise: 0 }, N = [2, 7, 12, 17, 21];
  for (const n of N) for (const [k, f] of Object.entries({ never, always, wise })) for (let z = 0; z < 4; z++) sum[k] += fly(n, f, 3 + n + z * 50).place / 4;
  for (const k in sum) sum[k] /= N.length;
  console.log('average place', sum); if (!(sum.wise + 2.5 < sum.always && sum.always < sum.never + .1)) bad.push('resting and timing no longer beat holding all the time');
  /* the same flight twice is the same flight */
  const u = fly(4, wise, 9), v = fly(4, wise, 9); if (u.place !== v.place || u.t !== v.t) bad.push('the same seed gives two different flights');
  /* nobody has a bigger engine than you */
  for (let n = 0; n < 24; n++) for (const o of R.newFlight(n, 1, { trio: ['pip'] }).B) if (o.eng > 1) bad.push('a rival has a bigger engine');
  /* a postcard at the latest in the third parcel */
  for (let k = 0; k < 200; k++) { const r = R.rng(k); let dry = 0; for (let i = 0; i < 20; i++) { dry = R.parcel(r, dry, 1) === 'card' ? 0 : dry + 1; if (dry > 2) bad.push('three parcels without a postcard'); } }
}
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
