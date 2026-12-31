// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there should be exactly one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the feed does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const sim = /\/\* SIM[\s\S]*?\/\* END SIM \*\//.exec(s)?.[0];
let told = '';
if (!sim) bad.push('the rules are no longer kept apart from the drawing');
else try {
  // The rules alone: a simple player catches cases, carries them home and scoops brass for four minutes.
  told = new Function(sim + `
    const ids = IDS.length, s = start(fresh(7), { first: true }), n = {};
    for (let i = 0; i < 60 * 240; i++) {
      const w = s.w, p = w.p, home = w.bays[0];
      const thief = w.rs.find(r => r.hold && r.hold.own === 0 || r.st === 'raid' && r.goal && r.goal.own === 0);
      const full = mineSat(w).find(c => c.pile > 3);
      const buy = w.cs.find(c => c.at === 'ring' && c.drop <= 0 && priceOf(s, c) <= s.m.brass);
      const t = thief || (trail(w).length ? home : full || (mineSat(w).length < roomOf(s) && buy) || home);
      const q = way(w, p, t.x, t.y), dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy);
      step(s, l > 5 ? dx / l : 0, l > 5 ? dy / l : 0, 1 / 60);
      for (const e of s.ev) n[e.k] = (n[e.k] || 0) + 1; s.ev.length = 0;
    }
    const m = mend(JSON.parse(JSON.stringify(store(s))));
    if (ids !== 42) throw Error('there should be 42 cases');
    if (!(s.m.job > 2)) throw Error('the simple player gets nowhere');
    if (!m || m.job !== s.m.job || m.bay.length !== s.m.bay.length) throw Error('a save does not come back the same');
    if (mend({ v: 1, bay: 'x', hall: 99, up: null, led: [], stubs: [3], brass: NaN }).hall !== 5) throw Error('a damaged save is not mended');
    for (const two of [false, true]) if (Math.abs(stickOdds(two).reduce((a, b) => a + b, 0) - 1) > 1e-9) throw Error('the odds shown do not add up');
    // the odds shown are the odds drawn (without the guarantee)
    const c = [0, 0, 0, 0, 0], z = start(fresh(3)); for (let i = 0; i < 40000; i++) { z.m.dry = 0; c[sticker(z)]++; }
    stickOdds(false).forEach((o, i) => { if (Math.abs(c[i] / 40000 - o) > .012) throw Error('sticker odds are not the ones shown'); });
    return s.m.job + ' jobs, ' + mineSat(s.w).length + ' cases and ' + Math.round(s.m.brass) + ' brass after four minutes';`)();
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters; ' + told);
process.exit(bad.length ? 1 : 0);
