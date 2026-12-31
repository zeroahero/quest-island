// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker|sessionStorage/.test(s)) bad.push('reaches outside the page, or uses something the feed does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (/overflow(-y)?:\s*(auto|scroll)|pan-y|ArrowUp|ArrowDown/.test(s)) bad.push('something scrolls or moves up and down: that belongs to the feed');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
for (const n of ['save', 'pause', 'resume', 'setMute']) if (!new RegExp(`const ${n}=`).test(s)) bad.push('no ' + n + '()');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else {
  const R = new Function(s.slice(a, b) + ';return {POTS,PI,NIGHTS,SEASONS,seasonNight,ready,judge,newBowl,addTo,stirIt,mixLin,labOf,vec,rng,dig,FIND,starsOf}')();
  const hue = m => { const l = R.labOf(R.mixLin(R.vec(m))); return Math.atan2(l[2], l[1]) * 180 / Math.PI; };
  const g = hue({ sun: 3, sea: 1 }); if (g < 110 || g > 180) bad.push('blue and yellow no longer give green: ' + g);
  // every colour asked for can be mixed from the pots on the table, and then scores 100
  const nights = [...R.NIGHTS, ...R.SEASONS.flatMap(x => [0, 1, 2].map(y => R.seasonNight(x, y)))];
  for (const n of nights) for (const [i, j] of n.jobs.entries()) {
    const q = R.ready(j, i + 1), bowl = R.newBowl(), r = R.rng(1); if (j.free) continue;
    q.parts.forEach((p, k) => {
      if (!p) return;
      const w = R.newBowl(); p.c.forEach((v, x) => { if (v && !q.pots.includes(x)) bad.push(`${n.id}.${j.id}: a pot is missing`); if (v > (q.left[x] ?? 99)) bad.push(`${n.id}.${j.id}: too little in a pot`); for (let d = 0; d < v; d++) R.addTo(w, x, 1, r); });
      w.u = 0; w.g = j.glit || 0; const o = R.judge(q, k, w); if (o.n < 99.9) bad.push(`${n.id}.${j.id}: the right mix scores ${o.n}`);
      if (j.dare === 'few' && w.n > q.few) bad.push(`${n.id}.${j.id}: the dare can't be done`);
    });
  }
  // finds: one at the latest every fourth job, never twice
  const F = Array.from({ length: 24 }, (_, i) => ({ r: i > 15 }));
  for (let k = 0; k < 200; k++) { const r = R.rng(k), have = []; let since = 0; while (have.length < 24) { const i = R.dig(have, since, false, F, r); if (i < 0) { if (++since >= R.FIND.by) { bad.push('four jobs without a find'); break; } continue; } if (have.includes(i)) { bad.push('the same find twice'); break; } have.push(i); since = 0; } }
}
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
