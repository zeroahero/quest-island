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
    const run = (s, n) => { for (let i = 0; i < n; i++) { step(s, 0, 0, 1 / 60); s.ev.length = 0; } };
    const sit = (s, d, x) => { const c = mk(d, 'sit', { own: 0, slot: freeSlot(s.w, s.w.bays[0]), rev: 1, ...x }); [c.x, c.y] = s.w.bays[0].slots[c.slot]; s.w.cs.push(c); return c; };
    { // a block of ice gets one roll, when it thaws, and a promised sticker is kept for it
      const s = start(fresh(5)), w = s.w; s.m.hall = 3; s.m.brass = 999; s.m.dry = PITY - 1; w.cs = w.cs.filter(c => c.own !== 0);
      const c = mk('jane', 'ring', { go: 0, ice: 14, drop: 0 }); place(w, c); w.cs.push(c); w.p.x = c.x; w.p.y = c.y; w.aim = { c }; w.tap = 1;
      for (let i = 0; i < 200 && c.at === 'ring'; i++) hands(s, 1 / 60);
      if (c.at !== 'follow' || s.m.dry !== PITY - 1 || c.st) throw Error('a block of ice uses up a sticker roll when it is claimed');
      c.at = 'sit'; c.slot = 0; c.ice = .01; run(s, 2); if (!c.st) throw Error('the promised sticker is lost in the ice');
    }
    { // through the gate with everybody behind you: they sit down again, so one can come along
      const s = start(fresh(6)); s.m.hall = 5; open(s); for (const d of ['jane', 'tess', 'box']) sit(s, d); finGo(s, 3); s.w.fin.t = 2;
      const h = s.w.bays[0], p = s.w.p; p.x = h.x; p.y = h.y; for (const r of s.w.rs) r.st = 'nap', r.t = 99; finStep(s, .01);
      if (trail(s.w).length < 3) throw Error('nobody joins the parade'); p.x = 210; p.y = 50; finStep(s, .01);
      if (s.m.pend !== 1 || mineSat(s.w).length < 3) throw Error('after the ending there is nobody to take along');
    }
    { // a case carried in while every spot is taken by somebody still walking: it stays in the arms, then sits
      const s = start(fresh(8)), w = s.w, h = w.bays[0], p = w.p; w.cs = w.cs.filter(c => c.own !== 0); while (freeSlot(w, h) >= 0) sit(s, 'jane', { at: 'seat' }).x -= 60;
      const c = mk('tess', 'held', { own: 1, from: 1, by: p, slot: -1 }); w.cs.push(c); p.hold = c; p.x = h.x; p.y = h.y; run(s, 1);
      if (p.hold !== c) throw Error('a case is stuck above your head'); run(s, 180); if (p.hold || c.own !== 0 || !['seat', 'sit'].includes(c.at)) throw Error('a carried case never sits down');
    }
    { // what a finger cannot take back waits for the finger to lift
      const s = start(fresh(9)), p = s.w.p, h = s.w.bays[0]; p.x = h.x; p.y = h.y; let f = null; tapAt(s, p.x, p.y * KY - 24, q => { f = q; });
      if (!f || h.down > 0) throw Error('the shutter falls before the finger lifts'); f(); if (!(h.down > 0)) throw Error('the shutter does not fall');
    }
    return s.m.job + ' jobs, ' + mineSat(s.w).length + ' cases and ' + Math.round(s.m.brass) + ' brass after four minutes';`)();
} catch (e) { bad.push('the rules: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters; ' + told);
process.exit(bad.length ? 1 : 0);
