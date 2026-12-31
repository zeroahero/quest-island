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
/* the rules alone: a short story in Node, where a thinking player must win */
try {
  const sim = code[0].slice(code[0].indexOf('/* SIM'), code[0].indexOf('/* END SIM */'));
  const S = new Function(sim + ';return {MEET,NOISES,THINGS,QUIRKS,MINE,unit,begin,turn,come,best,bench}')();
  if (S.MINE.length !== 32 || Object.keys(S.QUIRKS).length !== 20) bad.push('noises or quirks are missing');
  for (const k in S.NOISES) for (const t of [...S.NOISES[k][6], ...S.NOISES[k][7].map(x => x[1])]) if (!S.THINGS[t]) bad.push(k + ' has an unknown thing: ' + t);
  let won = 0; const own = ['stair'];
  for (const m of S.MEET[0]) { const s = S.begin({ mine: own.slice(-3).map(k => S.unit(k)), foes: m.t.map(k => S.unit(k, null, m.s)), a: m.a, seed: 5 }); for (let i = 0; i < 90 && !s.over; i++) s.need >= 0 ? S.come(s, S.bench(s, 0)[0]) : S.turn(s, S.best(s)); if (s.over > 0) won++; if (m.give) own.push(m.give); }
  /* two that both mend must not go on for ever */
  { const s = S.begin({ mine: ['light', 'pipe'].map(k => S.unit(k)), foes: [S.unit('bed')], part: 3, a: 2, rule: 'carpet', seed: 7 }); let n = 0; while (!s.over && n++ < 120) { if (s.need >= 0) { S.come(s, S.bench(s, 0)[0]); continue; } const u = s.side[0].u[s.side[0].on[0]], h = u.mv.find(x => S.THINGS[x][4].h && S.THINGS[x][2] <= u.br); S.turn(s, [h && u.hp < u.mx - 3 ? { k: 'm', id: h, j: 0 } : S.best(s, 0)[0]]); } if (!s.over) bad.push('a meeting between menders never ends'); }
  if (won < 5) bad.push('a thinking player won only ' + won + ' of the first 6 meetings');
} catch (e) { bad.push('the rules do not run alone: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
