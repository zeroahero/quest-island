// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/stopPropagation|onwheel|scrollIntoView/.test(s)) bad.push('something that could hold up a swipe');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
/* the rules alone: whole games, from the first spoon to the last two houses and two houses down the street */
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < 0) bad.push('the rules are no longer kept apart from the drawing');
else {
  const G = new Function(s.slice(a, b) + ';return {CH,ODD,ROOM,KIN,MAX,fresh,draw,pair,put,back,snap,marry,onward,moves,free,mend,pack}')();
  for (let seed = 1; seed <= 12 && !bad.length; seed++) {
    let S = G.fresh(seed), n = 0, idle = 0;
    while (S.room < 11 && n++ < 30000) {
      S.ev.length = 0;
      if (n % 97 === 0) { const look = () => S.sh.map(t => t && t.k).join() + ' ' + (S.fin === 2 ? '' : S.bag.join()), k = look(); S = G.mend(JSON.parse(G.pack(S))); if (look() !== k) { bad.push('a reload changed the shelves or the drawer'); break; } }
      if (S.fin === 2) { S.fin = 3; S.done = 1; }
      if (S.done) { G.onward(S); continue; }
      if (S.vis.includes(10)) { G.marry(S); continue; }
      const M = G.moves(S), m = M.find(x => x[0] === 'put') || (n % 3 || !G.free(S).length || S.fin === 1 ? M[0] : null);
      if (m) { m[0] === 'put' ? G.put(S, m[1]) : G.pair(S, m[1], m[2]); idle = 0; } else { G.draw(S); idle = G.free(S).length ? 0 : idle + 1; }
      if (idle > 40) { bad.push('stuck: seed ' + seed + ', room ' + S.room); break; }
    }
    if (S.room < 11 && !bad.length) bad.push('seed ' + seed + ' did not reach the street: room ' + S.room);
    if (S.in.length !== 15 && !bad.length) bad.push('somebody is missing at dinner');
  }
  for (const junk of [null, 5, {}, { v: 1 }, { v: 1, sh: [] }, { v: 1, sh: [{ k: 999 }], room: -4, bag: 'x', in: [99], street: 7 }, { v: 1, sh: Array(12).fill({ k: 11 }), room: 40, fin: 1 }]) try { const S = G.mend(junk); G.draw(S); G.moves(S); } catch (e) { bad.push('a damaged save breaks it: ' + e.message); }
}
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
