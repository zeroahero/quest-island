// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [], say = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be exactly one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/(?!www\.w3\.org)|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
for (const n of ['save', 'pause', 'resume']) if (!new RegExp('function ' + n + '\\(').test(s)) bad.push('no function ' + n + '()');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const G = new Function(s.slice(a, b) + ';return{SHOW,CAST,START,evening,yours,theirs,think,pick,setBeat,depthFor,legal,rng,PUZ,setup,make,gen,landing,WIN}')();
  /* no small position comes twice in one scene, and none is asked for that isn't there */
  G.SHOW.forEach((sc, i) => { if (!sc.b) return; const n = sc.b.map(e => typeof e[0] === 'string' ? e.join() : e[1]); if (new Set(n).size < n.length || sc.b.some(e => typeof e[0] === 'string' && e[1] >= G.PUZ[e[0]].length)) bad.push('scene ' + i + ' repeats a position'); });
  /* the warning looks at where somebody stands once the stage has moved too */
  const door = G.setup(['..l..', '.....', '..R..', '.....', '..L..'], { doors: [10], n: 3 }), tide = G.setup(['..l..', '.....', '..R..', '.....', '..L..'], { wave: [2], n: 3 });
  if (G.landing(door, 12 * 64 + 10) !== -1) bad.push('no warning before a trapdoor'); if (G.landing(tide, 12 * 64 + 11) === 11) bad.push('the warning forgets the wave');
  /* a bear may run through both rival Leads at once */
  if (!G.gen(G.setup(['l.l.E', '.....', '..L..']), 1).some(m => m & G.WIN)) bad.push('the bear can not take two Leads');
  // every small position has one answer and no other
  let n = 0;
  G.SHOW.forEach((sc, i) => sc.b && sc.b.forEach((_, j) => {
    const P = G.evening(sc, {}); G.setBeat(P, j);
    const T = G.think(P.s, P.need === 1 ? 2 : 4, -1); T.work(); n++;
    if (T.L.filter(o => o.v > 9000).length !== 1) bad.push(`scene ${i}, position ${j}: not exactly one answer`);
  }));
  say.push(n + ' small positions have one answer each');
  // the first fights, played by the rules alone
  let won = 0, moves = 0; const r = G.rng(4);
  for (const i of [1, 3, 7, 10, 13]) {
    let P; for (let t = 0; t < 6; t++) {
      P = G.evening(G.SHOW[i], { have: G.CAST, seed: i + t, ease: t });
      for (let k = 0; k < 300 && !P.over; k++) {
        const T = G.think(P.s, P.s.t > 0 ? 3 : G.depthFor(P), -1); T.work();
        const o = P.s.t > 0 ? T.L.reduce((x, y) => y.v + r() * 30 > x.v ? y : x) : G.pick(P.s, T, P.by, P.r, P.ease, P.seen);
        if (!o) throw new Error('nobody can move, and the scene goes on');
        P.s.t > 0 ? G.yours(P, o.m, T) : G.theirs(P, o.m); moves++;
      }
      if (!P.over) throw new Error('scene ' + i + ' never ended');
      if (P.over.w > 0) { won++; break; }
    }
  }
  if (won < 5) bad.push('only ' + won + ' of 5 fights were won');
  say.push(`${won} fights won in ${moves} moves`);
} catch (e) { bad.push('rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters. ' + say.join('. '));
process.exit(bad.length ? 1 : 0);
