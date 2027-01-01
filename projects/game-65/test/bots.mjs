// node test/bots.mjs [games] [page]   Whole careers with simulated players, by the rules alone. They see the shine as a person would: late, and not always right.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
export const load = file => { const s = readFileSync(file || fileURLToPath(new URL('../game/index.html', import.meta.url)), 'utf8'), c = vm.createContext({}); vm.runInContext(s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */')) + ';globalThis.X={FOES,MITTS,HABITS,GIFTS,PLACE,SHINE,fresh,mend,bout,step,hold,letGo,lean,drop,settle,take' + (s.includes('function batch(') ? ',batch,RECIPE,TOPPING,TRACK,learned,total,shiftOn,shiftTake,grant,slots,mods' : '') + '}', c); return c.X };
// react: when they answer before the blow lands, off: how much that wanders, blind: how often they miss it, wrong: how often they do the wrong thing, tap: seconds between taps, knead: how often they change hands
export const KIND = { skilled: { react: .15, off: .03, blind: .01, wrong: .01, tap: .17, knead: .98, guts: .8 }, average: { react: .2, off: .085, blind: .06, wrong: .05, tap: .22, knead: .8, guts: .45 }, careless: { react: .24, off: .15, blind: .17, wrong: .15, tap: .27, knead: .5, guts: .2 } };
export const play = (X, S, K, r) => {
  let up = 0, wait = 0, seen = null, plan = null, last = 1, g = () => (r() + r() + r() - 1.5) / .5 * .58;
  for (let i = 0; S.ph !== 'over' && i < 60 * 420; i++) {
    const p = S.p, f = S.f, t = i / 60, w = S.wait, press = d => { X.hold(S); up = t + d };
    if (f.st !== 'wind' || f.fake || f.t < .03) seen = null;
    if (p.held) { if (t >= up && !(w && w.want === 'heavy' && !p.ready)) { const s = w && w.side || (plan && plan.side) || (f.st === 'open' ? (r() < K.knead ? -last : last) : f.shut === 1 ? -1 : 1); X.letGo(S, s); last = s; wait = t + K.tap * (.85 + r() * .4) } }
    else if (S.batch) { const b = S.batch.buns.find(b => !b.gone && !(b.k === 'burnt' && (b.skip ??= r() >= K.wrong * .5)) && t >= (b.see ??= t + .2 + Math.abs(g()) * K.off * 2)); if (t >= wait && b && true) { plan = { side: b.side || 1 }; press(b.k === 'big' ? .62 : .06); if (b.k === 'burnt') b.see = 1e9 } }
    else if (t >= wait) {
      if (p.need) { X.letGo(S, 1); wait = t + K.tap * .8 }
      else if (w) { plan = null; if (w.want === 'lean') { X.hold(S); X.lean(S, w.side ? -w.side : 1); wait = t + .25 } else { plan = { side: w.side }; press(w.want === 'guard' ? .5 : w.want === 'heavy' ? .9 : .07) } }
      else if (f.st === 'wind' && !f.fake) {
        if (!seen) { seen = 1; plan = { at: Math.max(.03, K.react + g() * K.off), blind: r() < K.blind, wrong: r() < K.wrong, guts: r() < K.guts } }
        if (plan && !plan.blind && plan.at != null && f.T - f.t <= (f.k === 'rattle' ? .4 : plan.at + (plan.guts && f.k === 'hug' ? .08 : 0))) { if (f.k === 'rattle') { plan = null; press(1.1) } else if (f.k === 'hug') { const s = 1; plan = null; X.hold(S); X.letGo(S, s); wait = t + .25 } else { const d = f.side * (plan.wrong ? 1 : -1); plan = null; X.hold(S); X.lean(S, d); wait = t + .25 } }
      }
      else if (f.st === 'open') { plan = null; if (p.breath > 16) press(p.heat >= 100 && f.T - f.t > .7 ? .62 : r() < .12 && f.T - f.t > .8 ? .62 : .06) }
      else if (f.st === 'puff') { plan = null; press(.62) }
      else if (f.st === 'idle' && f.shut !== 2 && p.breath > 55 && r() < .012 && f.T - f.t > .3 && !f.fakeOpen) { plan = null; press(.06) }
    }
    X.step(S); S.ev.length = 0;
  }
  return S.t;
};
export const career = (X, kind, seed, o = {}) => {
  const K = KIND[kind], r = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 })(seed * 77 + 5), B = X.fresh(), out = { lost: 0, sec: 0, each: [], marks: 0, bouts: 0 };
  while (B.at < 24 && out.bouts < 300) { const i = B.at, S = X.bout(B, { seed: seed * 1000 + out.bouts }); const t = play(X, S, K, r), q = X.settle(B, S); out.bouts++; out.sec += t + 14; (out.each[i] ??= []).push((q.won ? '' : 'L') + Math.round(t)); if (!q.won) out.lost++; if (q.gift) X.take(B, q.gift[r() < .5 || !q.gift[1] ? 0 : 1]);
    if (X.grant) { X.grant(B); const L = X.learned(B); if (L.length) B.rec = L[L.length - 1 - (r() * Math.min(3, L.length) | 0)]; const own = Object.keys(X.HABITS).filter(k => B.own.includes(k)); while (B.on.length < X.slots(B) && B.on.length < own.length) B.on.push(own.find(k => !B.on.includes(k)));
      if (q.place && o.breaks !== 0) { const Q = X.batch(B, { seed, p: X.FOES[B.at].p - 1 }); out.sec += play(X, Q, K, r) + 8; (out.buns ??= []).push(X.settle(B, Q).stars) } } }
  out.B = B; return out };
/* one night shift, with somebody who has beaten `at` of them already */
export const night = (X, kind, seed, at = 12, got = 2) => {
  const K = KIND[kind], r = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 })(seed * 77 + 5), B = X.fresh(); B.at = at; B.got = got; B.own = ['plain', ...X.GIFTS.slice(0, Math.min(at, 19))]; B.on = ['slippers', 'tea', 'salt'].filter(k => B.own.includes(k)).slice(0, X.slots(B)); B.rec = X.learned(B).at(-1); for (const k of ['light', 'lean', 'heavy', 'jab', 'swing', 'slam', 'hug', 'rattle', 'puff', 'knead', 'bun', 'bigbun']) B.know[k] = 1;
  X.shiftOn(B, seed * 991); let sec = 0, n = 0, each = []; while (B.run && n < 99) { if (B.run.buns) { const Q = X.batch(B, { seed: seed + n, shift: 1 }); sec += play(X, Q, K, r) + 5; X.settle(B, Q) } if (B.run.pick) X.shiftTake(B, B.run.pick[r() * B.run.pick.length | 0]); const S = X.bout(B, { shift: 1 }), t = play(X, S, K, r); each.push(Math.round(t)); sec += t + 6; n = X.settle(B, S).n ?? B.run.n } return { n, sec, each, B } };
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const X = load(process.argv[3]), n = +process.argv[2] || 6;
  for (const k in KIND) { const R = Array.from({ length: n }, (_, i) => career(X, k, i + 1)), m = R.map(q => q.sec / 60).sort((a, b) => a - b), tot = R.map(q => X.total ? X.total(q.B) : q.B.st.reduce((a, s) => a + (s & 1) + (s >> 1 & 1) + (s >> 2 & 1), 0));
    console.log(k.padEnd(9), 'minutes', m[0].toFixed(0), m[n >> 1].toFixed(0), m[n - 1].toFixed(0), ' lost', (R.reduce((a, q) => a + q.lost, 0) / n).toFixed(1), ' loaves', Math.round(tot.reduce((a, b) => a + b) / n), R[0].buns ? 'buns ' + R[0].buns.join(' ') : '');
    console.log('   lost at', X.FOES.map((F, i) => F.id + ':' + R.reduce((a, q) => a + (q.each[i] || []).filter(x => x[0] === 'L').length, 0)).filter(s => !s.endsWith(':0')).join(' '), '\n   seconds', X.FOES.map((F, i) => { const v = R.flatMap(q => (q.each[i] || []).filter(x => x[0] !== 'L').map(Number)); return Math.round(v.reduce((a, b) => a + b, 0) / v.length) }).join(' ')) }
  if (X.shiftOn) for (const at of [4, 12, 23]) for (const k in KIND) { const R = Array.from({ length: 24 }, (_, i) => night(X, k, i + 1, at, at / 4 | 0)), m = R.map(q => q.n).sort((a, b) => a - b); console.log('night', at, k.padEnd(9), 'breads', m[2], m[12], m[21], ' minutes', (R.reduce((a, q) => a + q.sec, 0) / 24 / 60).toFixed(1), ' a bread', R[0].each.slice(0, 14).join(' ')) } }
