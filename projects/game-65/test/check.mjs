// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
for (const m of s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) try { new Function(m[1]); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/stopPropagation/.test(s)) bad.push('keeps touches from the feed');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={FOES,MITTS,HABITS,GIFTS,PLACE,SHINE,fresh,mend,bout,step,hold,letGo,lean,drop,settle,take}', c);
  const X = c.X, know = ['light', 'lean', 'heavy', 'jab', 'swing', 'slam', 'hug', 'rattle', 'puff'];
  if (X.FOES.length !== 24 || X.PLACE.length !== 7 || X.GIFTS.length !== 19 || Object.keys(X.MITTS).length !== 8 || Object.keys(X.HABITS).length !== 11 + 1) bad.push('a table has changed size');
  // a steady player: sees the shine, answers each blow the right way, and hits whoever is open
  const play = (S, idle) => {
    let up = 0, wait = 0;
    for (let i = 0; S.ph !== 'over' && i < 60 * 400; i++) {
      const p = S.p, f = S.f, t = i / 60, w = S.wait;
      if (!idle) {
        if (p.held) { if (t >= up && !(w && w.want === 'heavy' && !p.ready)) { X.letGo(S, w && w.side || -f.shut || 1); wait = t + .2; } }
        else if (t >= wait) {
          const press = d => { X.hold(S); up = t + d; };
          if (p.need) press(.07);
          else if (w) { if (w.want === 'lean') { X.hold(S); X.lean(S, w.side ? -w.side : 1); wait = t + .2; } else press(w.want === 'guard' ? .5 : w.want === 'heavy' ? .9 : .07); }
          else if (f.st === 'wind' && !f.fake && f.T - f.t < .17) { if (f.k === 'rattle') press(1.1); else if (f.k === 'hug') { X.hold(S); X.letGo(S, 1); wait = t + .2; } else { X.hold(S); X.lean(S, -f.side); wait = t + .2; } }
          else if (f.st === 'open' && p.breath > 20) press(.07);
          else if (f.st === 'puff') press(.6);
        }
      }
      X.step(S); S.ev.length = 0;
      if (!Number.isFinite(f.hp + p.hp + p.breath + p.guard)) { bad.push('a number is lost'); return S; }
    }
    if (S.ph !== 'over') bad.push('a bout never ends: ' + S.F.id);
    return S;
  };
  const B = X.fresh(); let tries = 0, end = false;
  while (!end && tries++ < 60) { const r = X.settle(B, play(X.bout(B, { seed: tries }))); if (r.gift) X.take(B, r.gift[0]); end = r.end; }
  if (!end || B.at !== 24) bad.push('the last one is not reached');
  if (B.own.length !== 20) bad.push('not every gift was given: ' + B.own.length);
  // doing nothing loses, and pressing without looking loses against the later ones
  const K = X.fresh(); for (const k of know) K.know[k] = 1; K.at = 12;
  if (play(X.bout(K, { seed: 5 }), true).over !== 'lost') bad.push('doing nothing wins');
  // a touch taken away throws nothing and costs nothing
  const S = X.bout(K, { seed: 2 }); S.ph = 'fight'; X.hold(S); for (let i = 0; i < 40; i++) X.step(S); const hp = S.f.hp; X.drop(S); for (let i = 0; i < 10; i++) X.step(S); if (S.f.hp !== hp || S.p.breath < 100) bad.push('a touch taken away does something');
  // leaning towards a swing is wrong, away from it is right, and nobody can lean out of a hug
  for (const [k, c2, d, want] of [['swing', 'h', -1, 'snap'], ['swing', 'h', 1, 'hit'], ['jab', 'j', 1, 'snap'], ['hug', 's', 1, 'hit']]) { const Q = X.bout(K, { seed: 3 }), f = Q.f; Q.ph = 'fight'; Object.assign(f, { st: 'wind', k, c: c2, side: 1, from: 1, T: 1, t: .9, q: [] }); X.hold(Q); X.lean(Q, d); let res = ''; for (let i = 0; i < 20 && !res; i++) { X.step(Q); for (const e of Q.ev) if (e.e === 'strike') res = e.res; Q.ev.length = 0; } if (res !== want) bad.push(k + ' and leaning ' + d + ' gives ' + res); }
  // nights after the ending
  B.end = 1; for (let i = 0; i < 12; i++) X.settle(B, play(X.bout(B, { extra: i + 1, seed: i })));
  if (!B.n) bad.push('no night after the ending is won');
  for (const o of [null, 3, {}, { v: 1, at: 'x', on: 'tea', due: [4] }, { v: 1, at: 99, own: ['a', 77, 'tea'], mitt: 'gold', on: ['tea', 'tea', 'salt'] }]) { const M = X.mend(o); X.bout(M, { seed: 1 }); if (M.on.length > 1 || M.mitt !== 'plain') bad.push('a damaged save is believed'); }
} catch (e) { bad.push('rules: ' + e.stack); }
console.log(bad.length ? bad.join('\n') : 'ok'); process.exit(bad.length ? 1 : 0);
