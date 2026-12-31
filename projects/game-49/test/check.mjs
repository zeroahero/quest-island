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
/* the rules alone: ten nights with the first card that works */
try {
  const rules = s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */'));
  const R = new Function(rules + ';return {fresh, startEve, act, settle, nextEve}')();
  const M = R.fresh(); let tries = 0, done = 0;
  while (done < 10 && tries++ < 200) {
    const G = R.startEve(M, R.nextEve(M), tries * 7919);
    while (!G.over) {
      const L = [0, 1, 2].filter(i => G.hand[i] && G.hand[i].legal), ok = L.filter(i => G.hand[i].ok);
      const want = ok.find(i => G.riders.some(q => q.k < q.w.length && (G.hand[i].feel + G.hand[i].tags).includes(q.w[q.k])));
      if (!L.length || !R.act(G, String(want ?? ok[0] ?? L[0]))) { bad.push('no move on night ' + (G.e + 1)); break; }
    }
    if (!G.over) break;
    if (R.settle(M, G).ok) done++;
  }
  if (done < 10) bad.push('only ' + done + ' nights could be won');
} catch (e) { bad.push('rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
