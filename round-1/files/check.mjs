// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const sim = s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */'));
/* these can give different last digits on different machines, and then real friends would drift apart */
if (/Math\.(sin|cos|tan|atan|atan2|pow|exp|log|hypot|cbrt|random)|Date\b|performance/.test(sim)) bad.push('the rules use something that is not the same on every machine');
try {
  const G = new Function(sim + ';return{FID,UID,STREET,start,step,storm,replay,mark,settle,blank,mend,holder}')();
  const r = (() => { let a = 5; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
  /* every street, played by one person who presses at random; then the same presses again */
  const play = (o, people, max) => { const S = G.start(o), log = []; while (S.n < max && !(S.over && S.endT > 1)) { const P = []; for (let p = 0; p < people; p++) if (S.n % 240 === 0) P.push([p, 'v', 9]); else if (r() < .02) { const k = Math.floor(r() * 3); P.push([p, ['v', 'hold', 'to'][k], [10, +(r() < .3), Math.floor(r() * o.five.length)][k]]); } for (const q of P) log.push([S.n, ...q]); G.step(S, P); S.ev.length = 0; } return { S, log }; };
  const same = (name, o, people, max = 60 * 200) => { const { S, log } = play(o, people, max); if (!S.over) bad.push(name + ' never ends'); if (![S.cx, S.u.x, ...S.f.map(p => p.x + p.wet + p.y)].every(Number.isFinite)) bad.push(name + ' lost its numbers'); if (G.mark(G.replay(o, log, S.n)) !== G.mark(S)) bad.push(name + ' came out differently from the same presses'); };
  G.STREET.forEach((street, i) => { const five = G.FID.slice(i % 5, i % 5 + 5); same('street ' + (i + 1), { street, five, um: G.UID[i % 8], seed: i + 3 }, 1); same('street ' + (i + 1) + ' with five people', { street, five, um: 'plain', seed: i, seats: [0, 1, 2, 3, 4] }, 5); });
  for (let n = 1; n < 6; n++) same('storm ' + n, { street: G.storm(n, n * 91), five: G.FID, um: 'plain', seed: n }, 1, 60 * 260);
  for (const junk of [null, 5, {}, { v: 1, at: 'x', five: 3, ums: ['nope'], best: { 99: 4 }, mom: [] }, { v: 1, at: 1e9, but: -4, five: ['bo', 'bo', 'bo', 'bo', 'bo'] }]) { const B = G.mend(junk); if (B.five.length !== 5 || new Set(B.five).size !== 5) bad.push('a damaged save leaves fewer than five friends'); }
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
