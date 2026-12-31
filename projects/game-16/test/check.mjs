// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!s.includes('/* END SIM */')) bad.push('the rules are no longer kept apart from the drawing');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
/* the rules alone: open the first room, tap everything and throw somebody about for a minute */
try {
  const sim = s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */'));
  const A = new Function(sim + ';return{newWorld,step,tapItem,grab,moveGrab,release,freshMeta,ITEMS,ORDERS,ROOMS,TRICKS,DOLLS,enter}')();
  const n = [Object.keys(A.ITEMS).length, A.ORDERS.length, A.ROOMS.length, A.TRICKS.length, Object.keys(A.DOLLS).length].join();
  if (n !== '32,70,8,37,11') bad.push('counts changed: ' + n);
  const play = seed => { const w = A.newWorld(A.freshMeta(), seed); for (const r of A.ROOMS) { w.m.open[r.id] = 1; A.enter(w, r.id); for (let t = 0; t < 900; t++) { if (t % 150 === 0) for (const i of w.items) A.tapItem(w, i); if (t % 300 === 100) { const d = w.dolls[0]; A.grab(w, d.cx, d.cy); A.moveGrab(w, 200, 60) } if (t % 300 === 130) { A.moveGrab(w, 330, 100); A.release(w) } A.step(w); w.ev.length = 0 } if (w.dolls.some(d => !isFinite(d.cx + d.cy) || d.cy < -60 || d.cy > 560)) bad.push('a doll left the room: ' + r.id) } return w.m.shows + ' shows, ' + w.m.btn + ' buttons' };
  const a = play(3), b = play(3); if (a !== b) bad.push('the same seed gave two different games'); if (!/^[1-9]/.test(a)) bad.push('no shows were judged'); console.log('a short game in all rooms: ' + a);
} catch (e) { bad.push('the rules do not run alone: ' + e.message) }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
