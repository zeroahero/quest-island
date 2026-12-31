// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (code.length !== 1) bad.push('there must be one script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM */'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const G = new Function(s.slice(a, b) + ';return{S,REG,REGS,MIX,BASE,HOME,Q,GATE,NEED,maxQ,fresh,newCatch,stepCatch,endCatch,offer,sell,sleep,mend,here,stops,over}')();
  for (const k of G.MIX) if (G.S[k].of.some(x => !G.S[x])) bad.push('a blend of nothing: ' + k);
  for (const k of G.REGS) for (const w of G.REG[k].w) if (!G.S[w.id]) bad.push('a wish for nothing: ' + k);
  for (let q = 0; q < 7; q++) if (G.REGS.filter(r => G.REG[r].q === q).length * 4 < G.NEED) bad.push('too few wishes in quarter ' + q);
  const m = G.fresh(5); let caught = 0, sold = 0;
  for (let day = 0; day < 6; day++) { G.stops(m).forEach((st, i) => { if (G.over(m)) return; m.at = i;
      if (st.t === 's' && m.jars.length < m.slots) { const c = G.newCatch(m); let n = 0; while (!c.done && n++ < 9000) { const x = c.seg.find(y => c.d >= y.a - .02 && c.d < y.b); G.stepCatch(m, c, !!x && x.t !== 'b'); } if (!c.done) bad.push('a jar that never fills'); G.endCatch(m, c); caught++; }
      else if (m.jars.length && 'prg'.includes(st.t)) { const o = G.offer(m, 0); if (o && o.kind !== 'no') { const r = G.sell(m, 0, o, Math.max(1, Math.floor(o.limit * .8))); if (!r.ok) bad.push('a fair price was refused'); sold++; } } });
    G.sleep(m); if (!G.mend(JSON.parse(JSON.stringify(m)))) bad.push('a good save was thrown away'); }
  if (!caught || !sold) bad.push('nothing caught or nothing sold');
} catch (e) { bad.push('the rules do not run alone: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
