// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/stopImmediatePropagation/.test(s)) bad.push('holds an event back from the feed');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else {
  // the rules, alone: a simple player plays every scene, then feast days, then the Captain's hour
  const G = new Function(s.slice(a, b) + ';return{SCENES,FOLK,CREW,DUOS,SLEEVE,COATS,blank,mend,begin,step,press,release,steady,show,danger,warned,total,finish,takeCard,feast,capBegin,capStep,capTap,crew}')();
  const play = (m, sc) => { const g = G.begin(m, sc), dt = 1 / 60; let n = 0;
    while (!g.done && n++ < 60 * 400) { G.step(g, dt); g.ev.length = 0; if (g.over) continue;
      if (g.pose) { if (g.pose.w > .5) G.steady(g); continue; }
      const gran = g.w.find(w => w.k === 'gran')?.n || 0;
      if (g.hold >= 0) { if (G.danger(g, g.hold) || G.warned(g, g.hold) > .05 || g.slots[g.hold].st >= Math.min(g.cap, 3) || gran > .7) G.release(g); continue; }
      if (g.drill > 0) continue; const T = G.total(g);
      if (T.n >= 3 || T.v && g.t < 2) { G.show(g); continue; }
      const f = [0, 1, 3, 4].filter(i => !G.danger(g, i) && G.warned(g, i) < .05 && g.slots[i].st < Math.min(g.cap, 3)); if (f.length && gran < .3) G.press(g, f[n % f.length]); }
    if (!g.done) bad.push('a scene never ends: ' + sc.i); if (!Number.isFinite(g.mirth)) bad.push('a number went wrong: ' + sc.i); return g; };
  let m = G.blank(), tries = 0;
  while (m.open < 21 && tries++ < 80) { G.finish(play(m, G.SCENES[m.open])); if (m.offer) G.takeCard(m, m.offer[0]); m = G.mend(JSON.parse(JSON.stringify(m))); }
  if (m.open < 21) bad.push('the simple player got stuck at scene ' + m.open);
  m.fin = 1; let won = 0; for (let i = 0; i < 12; i++) won += G.finish(play(m, G.feast(m))).hearts > 0;
  const c = G.capBegin(m); for (let i = 0; i < 60 * 70; i++) { if (i % 40 === 0) { const g = c.g.findIndex(x => x.st > 1); G.capTap(c, g < 0 ? 0 : g); } G.capStep(c, 1 / 60); } if (!c.done || !(c.score > 0)) bad.push('the Captain’s hour');
  for (const x of [null, 5, 'x', {}, { v: 1, row: ['me', 'me'], tr: 7, worn: [9], best: null, open: 1e9 }, { v: 2 }]) { const q = G.mend(x); if (q.row.length !== 4 || q.row.includes('me')) bad.push('a damaged save'); }
  if (!bad.length) console.log(`rules: ${tries} scenes to the ending, ${won} of 12 feast days won`);
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
