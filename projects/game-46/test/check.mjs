// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
// the rules by themselves: every evening, four ways. All the cards together must leave exactly one guest who can have eaten it
let n = 0;
try {
  const a = code[0].indexOf('/* SIM'), b = code[0].indexOf('/* END SIM */');
  if (a < 0 || b < a) throw Error('no longer kept apart from the drawing');
  const S = new Function(code[0].slice(a, b) + ';return {EVENINGS, make, another, suspects}')();
  const look = (E, name) => {
    n++; const who = [...S.suspects(E, E.cards)];
    if (who.length !== 1 || who[0] !== E.cul) bad.push(name + ': the cards leave ' + JSON.stringify(who) + ', and it was ' + E.cul);
  };
  for (let e = 0; e < 28; e++) for (let seed = 1; seed < 5; seed++) look(S.make(e, seed * 7919), 'evening ' + e + ' seed ' + seed);
  for (let p = 0; p < 7; p++) for (let level = 0; level < 5; level++) look(S.make(S.another(p, level), 31 + level * 577), 'endless ' + p + '.' + level);
  if (S.EVENINGS.length !== 29) bad.push('there should be 29 evenings');
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters, ' + n + ' evenings with one answer each');
process.exit(bad.length ? 1 : 0);
