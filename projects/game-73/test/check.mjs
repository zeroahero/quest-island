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

// the rules alone: a glacier nobody touches, and one that is helped, must both reach the sea
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const X = vm.runInNewContext(s.slice(a, b) + ';({fresh,step,tap,aim,answer,sane,THINGS,FOLK,HOUSES,PLACES})', { Math, Object, Set, Number, Array, JSON });
  const size = o => Array.isArray(o) ? o.length : Object.keys(o).length;
  console.log(size(X.THINGS) + ' things, ' + size(X.FOLK) + ' villagers, ' + size(X.HOUSES) + ' houses, ' + size(X.PLACES) + ' landscapes');
  for (const helped of [false, true]) {
    const S = X.fresh(77); let n = 0, rest = 0;
    for (; n < 2e5 && S.phase !== 'float'; n++) {
      X.step(S, [570, 960]); S.ev.length = 0;
      if (helped && (rest -= .1) < 0 && S.creaks.length) {
        rest = 2;
        for (const q of S.asks.slice()) X.answer(S, q.id, 0);
        const c = S.creaks[0], near = S.items.find(i => Math.hypot(i.x - c.x, i.y - c.y) < 200) || c;
        X.tap(S, near.x, near.y);
      }
      if (n % 5000 === 0 && !X.sane(JSON.parse(JSON.stringify(S)))) { bad.push('a good save was refused'); break; }
    }
    const min = S.T / 60;
    console.log((helped ? 'helped' : 'left alone') + ': the sea after ' + min.toFixed(0) + ' minutes, ' + S.built.length + ' houses, ' + S.folk.length + ' people');
    if (S.phase !== 'float') bad.push('the sea was never reached');
    else if (helped ? min < 25 || min > 60 : min < 60 || min > 90) bad.push('the way to the sea takes the wrong time: ' + min.toFixed(0) + ' minutes');
  }
} catch (e) { bad.push('the rules do not run alone: ' + e.message); }
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'ok: ' + s.length + ' characters');
process.exit(bad.length ? 1 : 0);
