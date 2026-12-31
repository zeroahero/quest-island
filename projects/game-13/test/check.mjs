// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (/\(\?<[=!]/.test(s)) bad.push('a pattern that looks behind, which older iPhones cannot read');
if (/overflow(-y)?:\s*(auto|scroll)/.test(s)) bad.push('something scrolls: a swipe up must always be free for leaving');
if (!s.includes('/* END SIM */')) bad.push('the rules are no longer kept apart from the drawing');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');

// The rules by themselves: a player who only taps lights the first boiler, and a saved game comes back the same.
if (!bad.length) try {
  const sim = s.slice(s.indexOf('/* SIM'), s.indexOf('/* END SIM */'));
  const G = new Function(sim + ';return{newSave,mend,newRun,newFloor,step,order,steer,getUp,finish,bank,GUEST,BIG}')();
  const run = () => {
    const S = G.newSave(), f = G.newFloor(S, G.newRun(S, 0, 7)), b = f.boil[1];
    let lit = 0;
    for (let t = 0; t < 40 && !lit; t += 1 / 60) {
      if (f.over === 3) G.getUp(f);
      if (!f.way && f.at !== 1) G.order(f, b.x, b.y, false);
      const i = { mx: 0, my: 0, run: false, hit: Math.floor(t * 60) % 9 === 0, use: -1 };
      G.steer(f, i, 1 / 60); G.step(f, i, 1 / 60); f.ev.length = 0;
      lit = f.boil[1].on ? t : 0;
    }
    return [lit, f.p.x, f.p.y, S.tips].join();
  };
  const a = run();
  if (+a.split(',')[0] === 0) bad.push('the first boiler could not be lit by tapping');
  if (a !== run()) bad.push('the same start and the same taps gave two different games');
  const S = G.newSave(), T = JSON.stringify(S);
  if (JSON.stringify(G.mend(JSON.parse(T))) !== T) bad.push('a saved game does not come back the same');
  for (const x of [null, 3, 'x', [], {}, { v: 1 }, { v: 1, run: 5, star: 'x', own: null }]) G.mend(x);
  // what the first review found, so that it stays fixed
  { const S = G.newSave(), r = G.newRun(S, 0, 7); r.f = 1; r.cur = { seed: 9, mod: 'plain', g: ['nodd'], boss: '', case: 0 }; r.items = ['sheet']; G.newFloor(S, r); r.items = []; r.candles -= 1;
    const back = G.mend(JSON.parse(JSON.stringify(S))); G.newFloor(back, back.run);
    if (back.run.items.join() !== 'sheet' || back.run.candles !== r.candles) bad.push('a landing that starts again must give back what was used on it, but no candle'); }
  { const S = G.newSave(), r = G.newRun(S, 0, 7), f = G.newFloor(S, r); f.tips = 9; f.st = 1; G.finish(f); if (r.tips !== 9 || f.tips) bad.push('tips are counted twice after a landing'); }
  { const S = G.newSave(), r = G.newRun(S, 0, 7); r.tips = 10; G.bank(S, r, 1, true); if (S.fail[0]) bad.push('going home by choice must not count as a loss'); }
  { const S = G.newSave(), r = G.newRun(S, 0, 7); r.f = 4; r.help = 'mabel'; r.cur = { seed: 3, mod: 'plain', g: [], boss: 'duchess', case: 0 }; const f = G.newFloor(S, r), i = { mx: 0, my: 0, run: false, hit: false, use: -1 };
    for (let t = 0; t < 120; t += 1 / 60) { G.step(f, i, 1 / 60); f.ev.length = 0; } if (f.boil[1].on) bad.push('Mabel lit the boiler behind the crates'); if (!f.boil.some(b => b.got)) bad.push('Mabel does nothing with the Duchess'); }
  { const S = G.newSave(), r = G.newRun(S, 0, 7); r.f = 2; r.cur = { seed: 9, mod: 'plain', g: ['nodd'], boss: '', case: 1, cg: 1, lg: 1 }; const f = G.newFloor(S, r); if (f.case || f.lost || !f.ret) bad.push('a suitcase or a lost thing comes twice after a reload'); }
  for (const f of [0, 5]) G.mend({ v: 1, run: { ph: 'stop', f, last: null, who: 'wick', candles: 1 } });
  const n = [Object.keys(G.GUEST).length, Object.keys(G.BIG).length].join();
  if (n !== '10,5') bad.push('guests: ' + n);
} catch (e) { bad.push('rules: ' + (e.stack || e).toString().slice(0, 300)); }

console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
