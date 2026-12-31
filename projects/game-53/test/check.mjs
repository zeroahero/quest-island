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
  vm.runInContext(s.slice(a, b) + ';globalThis.X={PLACE,WOOD,GUEST,MAKE,LAST,freshBook,morning,solve,stand,good,close,act,cut,copy,isUp,mend}', c);
  const { PLACE, WOOD, GUEST, MAKE, LAST, freshBook, morning, solve, stand, good, close, act, cut, copy, isUp, mend } = c.X;
  if (PLACE.length !== 8 || WOOD.length !== 9 || GUEST.length !== 12 || MAKE.length !== 16) bad.push('a table has changed size');
  // the whole game: no morning begins finished, and following the solver reaches the ending
  const B = freshBook(); B.seed = 4242; let n = 0, blank = 0, bare = 0;
  while (!B.end && n++ < 60) {
    const up = PLACE.map((_, i) => i).filter(i => i <= LAST && isUp(B, i) && B.days[i] < PLACE[i].days), p = up.includes(LAST) ? LAST : up[n % up.length], M = morning(B, p);
    if (good(M)) bad.push('a morning with nothing to do: ' + p + '.' + M.n);
    const T = copy(M.T); T.br = []; T.th = []; if (good(M, stand(M, T))) bare++;
    const w = solve(M); if (!w) blank++; else { for (const m of w) act(M.T, m, p); if (!good(M)) bad.push('a solution that does not solve'); }
    close(B, M);
  }
  if (!B.end) bad.push('no ending');
  if (blank > 4) bad.push(blank + ' mornings without a known way');
  if (bare > 6) bad.push(bare + ' mornings that a bare trunk would please');
  for (const x of [null, 3, {}, { v: 1, days: 4, tree: [{ br: [{}] }], cur: { pl: 99 } }, { v: 1, days: [1], cur: { pl: 0, n: 1, T: { id: 1, br: [], th: [] }, cast: [{ w: 'x' }] } }]) if (mend(x).cur) bad.push('a broken save is not repaired');
  if (JSON.stringify(mend(JSON.parse(JSON.stringify(B)))) !== JSON.stringify(B)) bad.push('a good save changes when it is read');
} catch (e) { bad.push('the rules do not run: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + [...new Set(bad)].join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
