// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import { load } from './sim.mjs';
import { mkBot, play } from './bots.mjs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('not exactly one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something not allowed');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
for (const [re, t] of [[/prefers-reduced-motion/, 'reduced motion'], [/<title>[^<]+<\/title>/, 'the title'], [/safe-area-inset-bottom/, 'the bottom edge'], [/const save=/, 'save()'], [/const pause=/, 'pause()'], [/const resume=/, 'resume()']]) if (!re.test(s)) bad.push('gone: ' + t);
try {
  const S = load(), m = S.fresh(3), R = S.rng(9), run = (k, sk, lv) => { const t = S.newTask(k, sk, lv, R() * 1e9), r = play(S, t, mkBot(S, .8, R)); if (!r.done) bad.push('a small game never ended: ' + k); return [S.quality(m, t), t]; };
  let n = 0; m.kid.n = 'Fig';
  for (const k of [...Object.keys(S.TK).filter(k => k !== 'belt'), 'chop', 'stamp']) for (const lv of [0, 2, 4]) { run(k, k, lv); n++; }
  while (m.hr < 12 && m.day < 60) {
    while (m.left > 0) {
      if (!S.canMend(m)) { const t = S.mendTask(m); S.mendDone(m, run(t.k, t.sk, t.lv)[0]); n++; if (m.hr > 11) break; continue; }
      if (m.left >= 3) { const js = S.jobsOpen(m), p = S.shiftPlan(m, js[m.sh % js.length], S.orders(m, js[m.sh % js.length])[0]); S.endShift(m, p, p.list.map(t => (n++, run(t.k, t.sk, t.lv)[0]))); continue; }
      const x = S.offers(m)[0], [q, t] = run(x[2], x[3] || x[2], S.momLv(m)); S.momentDone(m, x, q, t.ch); n++;
    }
    if (m.hr > 11) break;
    S.supper(m); const x = S.offers(m)[0], [q, t] = run(x[2], x[3] || x[2], S.momLv(m)); S.momentDone(m, x, q, t.ch, 1); S.bedDone(m); S.nextDay(m);
    if (JSON.stringify(S.repair(JSON.parse(JSON.stringify(m)))).length < 200) bad.push('a save does not survive');
  }
  if (m.hr < 12) bad.push('the ending was not reached'); else console.log(`a whole game in the rules: ${m.day} days, ${n} small games, ${S.topTraits(m.kid)[0]}`);
  const m2 = S.nextFam(m, 1); if (m2.hr || m2.gen !== 2 || S.floors(m2) !== 8) bad.push('the next family is wrong');
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters'); process.exit(bad.length ? 1 : 0);
