// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (/stopPropagation/.test(s)) bad.push('a touch is kept from the feed');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else {
  const G = new Function(s.slice(a, b) + ';return{fresh,mend,call,moonCall,anyCall,fits,give,finish,openCase,moonOpen,tale,CASES}')();
  for (let seed = 1; seed < 6; seed++) {
    let B = G.fresh(); B.seed = seed * 17;
    const visit = S => {
      const h = S.first ? [{ ill: S.C.ill, imp: -1 }] : G.fits(S.C);
      if (h.length !== 1) return bad.push(S.who[0] + ' has ' + h.length + ' explanations');
      for (const q of h[0].ill) G.give(S, q.p, q.id);
      if (h[0].imp >= 0) G.give(S, h[0].imp, 'hello');
      if (!S.over || S.tries) bad.push(S.who[0] + ' is not cured by its one explanation');
      if (G.tale(S).join(' ').includes('undefined')) bad.push(S.who[0] + ' has a hole in its story');
      G.finish(B, S); if (B.offer) { B.gifts.push(B.offer[0]); B.offer = null; }
      B = G.mend(JSON.parse(JSON.stringify(B)));
    };
    for (let k = 0; k < 35; k++) { const i = G.CASES.findIndex((c, j) => !B.won[j] && G.openCase(B, j)); if (i < 0) { bad.push('nobody left to visit after ' + k); break; } visit(G.call(B, i)); }
    if (!G.moonOpen(B)) bad.push('the moon stays shut'); else for (let k = 0; k < 3; k++) visit(G.moonCall(B));
    for (let k = 0; k < 20; k++) visit(G.anyCall(B, k % 2));
    if (B.finds.length !== 24) bad.push('only ' + B.finds.length + ' finds');
  }
  for (const x of [null, 7, 'x', [], {}, { v: 1, won: 'x', finds: [99, -1, 'a'], gifts: 4, cur: { C: {} } }, { v: 1, cur: 5, offer: [1] }]) try { G.mend(x); } catch (e) { bad.push('a damaged save breaks it: ' + JSON.stringify(x) + ' ' + e.message); }
}
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters, 5 whole games');
process.exit(bad.length ? 1 : 0);
