// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!s.includes('/* END SIM */')) bad.push('the rules are no longer kept apart from the drawing');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
/* the rules by themselves: each round is run for a while by somebody who presses at random. Nothing may break or go on for ever. */
const from = s.indexOf('/* SIM'), to = s.indexOf('/* END SIM */');
if (from < 0) bad.push('the rules have no start mark');
else if (to > 0) try {
  const T = new Function(s.slice(from, to) + ';return {makeRound,step,STAGES,rng,nightStage}')();
  if (T.STAGES.length !== 24) bad.push('there should be 24 rounds, not ' + T.STAGES.length);
  const all = [...T.STAGES, ...[0, 3, 4, 9, 24].map(T.nightStage)];
  all.forEach((st, k) => {
    const r = T.makeRound(st, { seed: k * 31 + 5, first: k === 0, gear: ['spring', 'satchel', 'bell'] }), R = T.rng(k + 77);
    let duck = 0, n = 0;
    while (!r.over && n++ < 60 * 400) {
      if (duck > 0) duck--; else if (R() < .01) duck = 40;
      T.step(r, { dx: R() < .06 ? (R() - .5) * 5 : 0, leap: R() < .02, duck: duck > 0 });
      if (![r.p.x, r.p.y, r.p.v, r.pennies, r.saved].every(Number.isFinite)) { bad.push('round ' + k + ': a number broke'); break; }
      r.ev = [];
    }
    if (n >= 60 * 400) bad.push('round ' + k + ' never ends');
    if (r.saved > r.total) bad.push('round ' + k + ': more came out than went in');
  });
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
