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
// the rules by themselves: twelve evenings, always finding it, with the whole room tappable
try {
  const sim = code[0].slice(code[0].indexOf('/* SIM */'), code[0].indexOf('/* END SIM */'));
  const S = new Function(sim + ';return {fresh, night, step, tap, follow, boxOf, under, openRooms, repair, hide, hstep}')();
  const m = S.fresh(5);
  for (let n = 0; n < 12; n++) {
    const s = S.night(m, n % S.openRooms(m));
    for (let i = 0; i < 60000 && !s.over; i++) {
      S.step(s, 1 / 60); s.ev.length = 0;
      if (s.ph === 'follow') S.follow(s, s.dir);
      if (s.ph === 'find' && s.t > 2) {
        const it = s.items.find(q => q.me), b = S.boxOf(it); let hit = 0;
        for (let k = 0; k < 81 && !hit; k++) { const x = b[0] + b[2] * (k % 9 + .5) / 9, y = b[1] + b[3] * ((k / 9 | 0) + .5) / 9; if (S.under(s, x, y) === it) { S.tap(s, x, y); hit = 1; } }
        if (!hit) { bad.push('something that cannot be tapped: ' + JSON.stringify(it)); break; }
      }
    }
    if (!s.over || !s.won) bad.push('an evening that does not end well');
  }
  if (m.bond < 100) bad.push('too few catches: ' + m.bond);
  if (S.repair({ v: 1, bond: 'x', book: 3 }).bond !== 0 || S.repair(null) !== null) bad.push('damaged saves are not mended');
  const h = S.hide(m.hide); for (let i = 0; i < 60000 && !h.over; i++) S.hstep(h, 1 / 60); if (!h.over) bad.push('hiding never ends');
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
