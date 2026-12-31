// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/stopPropagation/.test(s)) bad.push('something keeps a touch from the feed');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
let played = 0;
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else {
  const G = new Function(s.slice(a, b) + ';return{DEB,FOLK,IDEAS,SELVES,debate,step,press,release,coming,windowOf,fresh,award,takeIdea,nextOf,optsFor,pieces,mend}')();
  // a perfect player plays every debate in order, with the rules alone, to the last one
  const D = G.fresh();
  for (let n = 0; G.nextOf(D) >= 0 && n < 90; n++) {
    const i = G.nextOf(D), d = G.debate(G.DEB[i], G.optsFor(D, i), 991 * (n + 1)); let k = 0;
    while (d.ph !== 'over' && k++ < 120 * 900) {
      const y = G.coming(d); if (y && y.D - y.u < G.windowOf(d, y) * (y.wait ? .75 : .5)) G.press(d);
      if (d.y.some(y => y.st === 'held' && y.ht > .05)) G.release(d);
      G.step(d); d.ev.length = 0;
    }
    if (d.ph !== 'over') { bad.push('debate ' + (i + 1) + ' never ends'); break; }
    G.award(D, d, i); played++; if (D.offer) G.takeIdea(D, D.offer[0]);
    if (JSON.stringify(G.mend(JSON.parse(JSON.stringify(D))).won) !== JSON.stringify(D.won)) bad.push('a save does not come back the same');
  }
  if (G.nextOf(D) >= 0) bad.push('the last debate was not reached');
  if (G.pieces(D) !== 6 || D.ideas.length !== 16 || D.selves.length !== 10) bad.push('not everything was handed out: ' + [G.pieces(D), D.ideas.length, D.selves.length]);
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters, ' + played + ' debates played to the last one');
process.exit(bad.length ? 1 : 0);
