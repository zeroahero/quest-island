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
for (const n of ['save', 'pause', 'resume', 'setMute']) if (!new RegExp(`const ${n}=`).test(s)) bad.push('no ' + n + '()');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else {
  // the rules alone, with a simple player who taps on time: three short matches, then a training game
  const R = new Function(s.slice(a, b) + ';return {newMatch,newDrill,step,option,kit,FOES,odds,rummage,SOCKS,rng,DT}')();
  const play = (M, late) => {
    let n = 0, key = '';
    while (M.phase !== 'over' && n++ < 120 * 900) {
      const o = R.option(M), i = { x: null, press: 0 };
      if (M.phase === 'ready' && M.serve === 0 && M.pt > .7) i.press = 1;
      else if (M.phase === 'toss' && M.serve === 0 && M.pt >= .4 && !M.tapped) i.press = 1;
      else if (o) { const k = M.P.t0 + o.k; if (o.k !== 'block' && M.who === M.me) i.x = o.x - 6; if (o.e >= late && k !== key) { key = k; i.press = 1; } }
      R.step(M, i); M.ev.length = 0;
      if (!isFinite(M.b.x + M.b.y)) { bad.push('the sock flew to nowhere'); break; }
    }
    return M;
  };
  const at = i => { const f = R.FOES[i]; return play(R.newMatch({ seed: 7 + i, me: R.kit('toad'), mate: R.kit('hedgehog'), foe: f, D: f.D, garden: f.g, to: f.to, pegs: [], tactic: 'share' }), 0); };
  for (const i of [0, 1, 20]) { const M = at(i); if (M.phase !== 'over') bad.push('a match never ended: ' + R.FOES[i].n); else if (i < 2 && !M.won) bad.push('good timing should beat ' + R.FOES[i].n); }
  const J = play(R.newDrill('juggle', { me: R.kit('toad'), pegs: [], seed: 3 }), 0); if (J.pts < 10) bad.push('training: only ' + J.pts);
  // the basket: a rare sock within seven goes, and never one twice
  for (let k = 0; k < 200; k++) { const r = R.rng(k), have = ['odd']; let since = 0; while (have.length < R.SOCKS.length) { const x = R.rummage(have, since, r); if (!x || have.includes(x.id)) { bad.push('the basket gave nothing new'); break; } const left = R.SOCKS.some(q => q.r === 2 && !have.includes(q.id)); have.push(x.id); since = x.r === 2 ? 0 : since + 1; if (left && since > 6) { bad.push('no rare sock in seven goes'); break; } } }
}
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
