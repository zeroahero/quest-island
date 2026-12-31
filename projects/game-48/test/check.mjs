// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('not one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker|sessionStorage/.test(s)) bad.push('reaches outside the page, or uses something the app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const sim = /\/\* SIM[\s\S]*?\/\* END SIM \*\//.exec(s);
if (!sim) bad.push('the rules are no longer kept apart from the drawing');
else {
  const X = new Function(sim[0] + ';return{freshBook,mend,start,go,step,sell,FIND,MARK,PLUG}')();
  // one tide: the first shell and the spoon, then home
  const B = X.freshBook(); B.seed = 7; let S = X.start(B); X.go(S);
  const run = (S, max) => { for (let i = 0; i < max && S.phase !== 'done'; i++) { X.step(S); S.ev.length = 0; } };
  for (const id of ['hum', 'spoon']) { const q = S.things.find(q => q.id === id); S.goal = { k: 'thing', u: q.u, x: q.x }; run(S, 240); }
  S.goal = { k: 'x', x: -20 }; run(S, 60 * 200);
  if (S.phase !== 'done' || !B.shell || B.sale.join() !== 'spoon') bad.push('the first tide does not come home with a shell and a spoon');
  if (X.sell(B, []) !== 5) bad.push('a spoon is not five pennies');
  // staying out: the sea takes what is carried, and nothing else
  S = X.start(B); X.go(S); const q = S.things[0]; S.goal = { k: 'thing', u: q.u, x: q.x }; run(S, 60 * 200);
  if (S.phase !== 'done' || B.sale.length || !B.left.length) bad.push('a washed tide does not end as it should');
  // the ending
  const E = X.mend({ ...X.freshBook(), n: 7, tide: 30, shell: 1, take: [-1] }); S = X.start(E); X.go(S); S.me.x = X.PLUG - 60; S.goal = { k: 'plug', x: X.PLUG }; run(S, 60 * 40);
  if (!E.end) bad.push('the ending is not reached');
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
