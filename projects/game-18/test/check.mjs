// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [], say = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be exactly one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/(?!www\.w3\.org)|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
for (const n of ['save', 'pause', 'resume']) if (!new RegExp('function ' + n + '\\(').test(s)) bad.push('no function ' + n + '()');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  // the rules alone, without a page: play the first bouts of a night with a simple pair of hands
  const G = new Function(s.slice(a, b) + ';return{freshMeta,mend,cfgOf,start,step,settle,take,newNight,NIGHT,HERO,PERK,TOP}')();
  const play = (cfg, limit) => {
    const g = G.start(cfg);
    for (let n = 0; n < limit && !(g.over && g.overT > 60); n++) {
      const p = g.p, c = p.c; let t = null, m = 1e9;
      for (const f of g.f) if (f.team !== p.team && f.hp > 0 && f.st !== 'out') { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < m) { m = d; t = f; } }
      c.mx = c.my = 0;
      if (t && m > 55) { c.mx = (t.x - p.x) / m; c.my = (t.y - p.y) / m; }
      if (n % 12 === 0 && c.q.length < 2) c.q.push(t && t.st === 'air' && t.j > 0 ? { k: 'flick', x: t.x < 310 ? -1 : 1, y: 0, f: g.fr } : { k: 'tap', f: g.fr });
      G.step(g); g.ev.length = 0;
      for (const f of g.f) if (![f.x, f.y, f.z, f.hp].every(Number.isFinite)) throw new Error('a number went wrong for ' + f.k);
    }
    return g;
  };
  let m = G.freshMeta(); m.seed = 7; let bouts = 0;
  while (m.i < 5 && bouts < 20) {
    const g = play(G.cfgOf(m), 60 * 180); bouts++;
    if (!g.over) throw new Error('bout ' + (m.i + 1) + ' never ended');
    G.settle(m, g);
    if (m.pend && m.pend.pick.length) G.take(m, m.pend.pick[0]);
    m.pend = null;
    const again = G.mend(JSON.parse(JSON.stringify(m)));
    if (JSON.stringify(again) !== JSON.stringify(m)) throw new Error('a save does not come back the same');
    m = again;
  }
  if (m.i < 5) bad.push('simple hands did not win the first five bouts in 20 tries');
  say.push(bouts + ' bouts played, ' + m.wins + ' won, ' + m.have.length + ' statues');
  for (let i = 0; i < G.NIGHT.length; i++) play({ i, seed: i + 1, hero: Object.keys(G.HERO)[i % 10] }, 1200);
  play({ endless: 1, seed: 3 }, 1200);
  say.push(G.NIGHT.length + ' bouts and the endless one run without a fault');
  for (const x of [null, 5, [], {}, { v: 2 }, { v: 1, i: 'x', have: 3, perks: [1], pend: 7 }, { v: 1, i: 1e9, hero: '__proto__' }]) { const y = G.mend(x); if (!G.HERO[y.hero] || !G.NIGHT[y.i]) throw new Error('a damaged save gets through'); }
} catch (e) { bad.push('rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters. ' + say.join('. '));
process.exit(bad.length ? 1 : 0);
