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
const a = s.indexOf('/* SIM */'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else {
  // the rules alone: he starts knowing nothing, learns from examples, and a whole game can be walked to its ending
  const G = new Function(s.slice(a, b) + ';return{LE,NT,HOT,PINK,fresh,mind,learn,feel,begin,give,teach,ring,step,more,place,nextUp,verdict,mend,wish,byId}')();
  const L = G.LE[1], M = G.mind(), x = (...t) => { const v = Array(G.NT).fill(0); t.forEach(i => v[i] = 1); return v; };
  if (G.feel(M, L, x(G.PINK)) !== 0) bad.push('he knows something before he is taught');
  G.learn(M, L, x(G.PINK, G.HOT), 1); if (!(G.feel(M, L, x(G.PINK)) > 0)) bad.push('he does not blame everything he noticed');
  G.learn(M, L, x(G.PINK), 0); G.learn(M, L, x(G.HOT), 1); if (!(G.feel(M, L, x(G.PINK)) < 0 && G.feel(M, L, x(G.HOT)) > .5)) bad.push('good examples do not put him right');
  const m = G.fresh(7); let n;
  while ((n = G.nextUp(m)) && !n.fin) {
    const t = G.begin(m, n.id); let g = 0;
    while (t.ph !== 'done' && g++ < 90000 || t.ph === 'done' && !t.res.pass && g < 90000) {
      if (t.ph === 'done') G.more(t);
      if (t.ph === 'teach' && !(t.cur && t.cur.go)) {
        if (!t.cur && t.pips > 0 && n.id !== 'h1') { const w = i => t.hand[i] ? G.feel(t.M, t.L, t.hand[i].x) * (G.place(t.L, t.hand[i]) ? 1 : -1) : 9; G.give(t, [0, 1, 2].sort((p, q) => w(p) - w(q))[0]); }
        if (t.cur && t.pips > 0) G.teach(t, G.place(t.L, t.cur)); else if (!(t.script && t.script.length)) G.ring(t);
      }
      G.step(t, .05);
    }
    if (g >= 90000) { bad.push('stuck in ' + n.id); break; }
  }
  if (!n || !n.fin) bad.push('the ending is not reached'); else if (typeof G.verdict(m).yes !== 'boolean') bad.push('no answer at the end');
  // the evening in the Hall can be won by somebody who taught the first lesson fully
  const p = G.fresh(3), t1 = G.begin(p, 'h1'); let c = 0;
  while (t1.ph !== 'done' && c++ < 9000) { if (t1.ph === 'teach') { if (t1.cur && !t1.cur.go) G.teach(t1, G.place(t1.L, t1.cur)); else if (!t1.cur && !t1.script.length) G.ring(t1); } G.step(t1, .05); }
  const ev = G.begin(p, G.LE.find(l => l.eve).id), w1 = ev.minds.h1;
  for (const it of ev.row.filter(q => q.L.food)) if ((G.feel(w1, it.L, it.x) > 0 ? 1 : 0) !== G.place(it.L, it)) bad.push('the first evening holds something nobody can teach him');
  // every dare on the list is won somewhere
  const wrong = G.fresh(5); let zero = false;
  for (let i = 0; i < 60 && !zero; i++) { const t = G.begin(wrong, 'h2'); let g = 0; while (t.ph !== 'done' && g++ < 9000) { if (t.ph === 'teach' && !(t.cur && t.cur.go)) { if (t.cur) G.teach(t, 1 - G.place(t.L, t.cur)); else if (t.pips > 0) G.give(t, i % 3); else G.ring(t); } G.step(t, .05); } zero = !!wrong.dares.zero; }
  if (!zero) bad.push('the dare for getting everything wrong is never won');
  const k = G.mend(JSON.parse(JSON.stringify(m))); if (!k || Object.keys(m.les).some(i => ['sp', 'd', 'w', 'bl'].some(f => m.les[i][f] !== undefined && (k.les[i] || {})[f] === undefined || f !== 'bl' && JSON.stringify((k.les[i] || {})[f]) !== JSON.stringify(m.les[i][f])))) bad.push('a saved game does not come back the same');
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters, and a whole game played by the rules alone');
process.exit(bad.length ? 1 : 0);
