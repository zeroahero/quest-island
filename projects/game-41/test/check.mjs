// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something the app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
if (!/<title>[^<]+<\/title>/.test(s)) bad.push('no title');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={SORT,GUEST,TOOL,freshBook,seat,settle,waiting,path,free,step,isOpen,hears,count,mend,breaths,touch}', c);
  const { SORT, GUEST, TOOL, freshBook, seat, settle, waiting, path, free, step, isOpen, hears, count, mend, breaths } = c.X;
  if (Object.keys(SORT).length !== 16 || GUEST.length !== 11 || TOOL.length !== 9) bad.push('a table has changed size');
  // the whole game, always along the best way: it ends, and every stretch can be done in one breath
  const B = freshBook(), kinds = new Set(); let n = 0, over = 0;
  while (!B.end && n++ < 60) {
    const w = waiting(B), S = seat(B, w[n % w.length]);
    for (let g = 0; g < 4000 && S.phase !== 'full'; g++) {
      if (S.phase === 'swim') { step(S); continue; }
      const p = path(S, null, 60000); if (p.length !== S.it.length) { bad.push('a stretch that cannot be done in one breath: ' + S.g + '.' + S.s); }
      for (const i of p) { const o = S.it[i]; kinds.add(o.k); if (!isOpen(S, o)) { bad.push('covered'); break; } free(S, o, 1); }
      if (S.phase === 'work') { bad.push('stuck'); break; }
    }
    if (breaths(S) > S.parts) over++;
    settle(B, S);
  }
  if (!B.end) bad.push('no ending');
  if (count(B) !== 40 || B.finds.length !== 20 || B.lodg.length !== 10) bad.push('something was never found');
  if (over) bad.push(over + ' sittings were not done in one breath each');
  if (kinds.size !== 16) bad.push('a sort of thing never turned up');
  for (const x of [null, 3, {}, { v: 1, sit: 4, pearls: 'x', cur: { g: 99 }, tool: 'glass' }, { v: 1, cur: { g: 1, phase: 'work', it: [1, 2, 3, 4] } }]) { const m = mend(x); if (m.cur || m.tool !== 'hand' || m.sit.length !== 11) bad.push('a broken save is not repaired'); }
  if (JSON.stringify(mend(JSON.parse(JSON.stringify(B)))) !== JSON.stringify(B)) bad.push('a good save changes when it is read');
} catch (e) { bad.push('the rules do not run: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
