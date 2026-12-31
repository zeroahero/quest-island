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
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else {
  const G = new Function(s.slice(a, b) + ';return{GUESTS,THINGS,duel,press,release,step,room,think,duelFor,fresh,award,letter}')();
  // every guest can be played to an end, with a simple player who pours for a third of a second
  for (const g of G.GUESTS) for (let seed = 1; seed < 6; seed++) {
    const d = G.duel({ foe: g.id, tray: ['sugar', 'milk'] }, seed * 991); let n = 0, h = 0;
    while (d.ph !== 'over' && n++ < 60 * 900) { if (d.turn === 0 && d.ph === 'ready' && d.t > .3) { G.press(d); h = 28; } if (h && !--h) G.release(d); G.step(d); d.ev.length = 0; if (!Number.isFinite(d.v)) { bad.push(g.id + ': the cup holds ' + d.v); break; } }
    if (d.ph !== 'over') bad.push(g.id + ': the duel never ends');
  }
  // a guest knows only what can be seen: two cups with the same room left, but different in secret, give the same decision
  for (const g of G.GUESTS) { const mk = k => { const d = G.duel({ foe: g.id, with: 'damson' }, 77); d.turn = 1; d.B = 60 + k; d.v = 40 + k; d.q = 5; return JSON.stringify(G.think(d, 1)); }; if (mk(0) !== mk(25)) bad.push(g.id + ' knows more than is shown'); }
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters, 32 guests played');
process.exit(bad.length ? 1 : 0);
