// node test/check.mjs   Quick checks that need nothing installed. Exit code 1 when something is wrong.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const s = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8'), bad = [];
const code = [...s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!code.length) bad.push('no script');
for (const c of code) try { new Function(c); } catch (e) { bad.push('syntax: ' + e.message); }
if (/https?:\/\/|XMLHttpRequest|\bfetch\(|\bimport\(|\beval\(|new Worker/.test(s)) bad.push('reaches outside the page, or uses something Claude\'s app does not allow');
if (/\b(alert|confirm|prompt)\(/.test(s)) bad.push('a browser dialog');
if (!/prefers-reduced-motion/.test(s)) bad.push('reduced motion is gone');
const a = s.indexOf('/* SIM'), b = s.indexOf('/* END SIM */');
if (a < 0 || b < a) bad.push('the rules are no longer kept apart from the drawing');
else try {
  const c = vm.createContext({});
  vm.runInContext(s.slice(a, b) + ';globalThis.X={LAND,THING,FOLK,PAIR,DARE,FORM,freshBook,mend,setup,step,lean,pilot,tie,places,untieAt,buyRope,newHouse,leaveHouse,forms,ropeUsed,ropeOf,ALL}', c);
  const X = c.X, plain = o => JSON.parse(JSON.stringify(o));
  if (X.LAND.length !== 8 || X.PAIR.length !== 24 || X.DARE.length !== 8) bad.push('a table has changed size');
  for (const p of X.PAIR) if (!X.ALL[p[0]] || !X.ALL[p[1]]) bad.push('a pair names a thing that is not there: ' + p[0] + ' ' + p[1]);
  // ride down the river and say how it ended
  const ride = (B, steer) => {
    const S = X.setup(B, 'ride');
    let n = 0;
    for (; n < 60 * 240 && S.phase !== 'done'; n++) {
      if (steer && n % 8 === 0) X.lean(S, X.pilot(S, .9));
      X.step(S); S.ev.length = 0;
      if (!Number.isFinite(S.x + S.y + S.a)) { bad.push('the raft is nowhere'); return S; }
    }
    if (S.phase !== 'done') bad.push('a ride never ends, land ' + S.land);
    return S;
  };
  const raft = B => { B.raft = []; for (const [id, x, y] of [['tub', 3, 0], ['door', 0, 0], ['barrel', 5, 0], ['mattress', 6, 0], ['bed', 3, 1]]) X.tie(B, id, x, y); };
  // the first ride: a plain raft gets there more often than not
  let home = 0;
  for (let i = 1; i <= 8; i++) { const B = X.freshBook(); B.seed = i * 97; raft(B); if (ride(B, true).end === 'home') home++; }
  if (home < 5) bad.push('the first ride is too hard: ' + home + ' of 8');
  // every stretch ends, steered or not, and what was won is kept by a save
  for (let l = 0; l < 8; l++) for (const steer of [true, false]) {
    const B = X.freshBook(); B.seed = 50 + l; B.land = l; B.rides = 5; B.rope = 6 + l; B.have.push('mattress'); raft(B);
    const S = ride(B, steer);
    if (B.rides !== 6 || !S.prizes.length) bad.push('a ride gives nothing, land ' + l);
    const M = X.mend(plain(B));
    for (const k of ['have', 'raft', 'rope', 'btn', 'land', 'rides', 'pairs', 'won']) if (JSON.stringify(M[k]) !== JSON.stringify(B[k])) bad.push('a save loses ' + k);
  }
  // a stretch gets kinder after wrecks
  const win = t => { let w = 0; for (let i = 1; i <= 12; i++) { const B = X.freshBook(); B.seed = i * 31; B.land = 5; B.rides = 9; B.rope = 10; B.have.push('mattress'); B.tries[5] = t; raft(B); if (ride(B, true).end === 'home') w++; } return w; };
  const w0 = win(0), w8 = win(8);
  if (w8 < w0) bad.push('more wrecks make it harder: ' + w0 + ' then ' + w8);
  // somebody else's house, and home again: your own raft is still there
  { const B = X.freshBook(); B.won = 1; B.land = 7; B.rope = 12; B.have.push('mattress'); raft(B); const was = JSON.stringify(B.raft); X.newHouse(B, 0); const M = X.mend(plain(B)); X.leaveHouse(M); if (JSON.stringify(M.raft) !== was) bad.push('your own raft is lost after another house'); }
  // the forms at the lock stay the same while more things are found
  { const B = X.freshBook(); B.seed = 5; const f = JSON.stringify(X.forms(B)); B.have.push(...Object.keys(X.THING).filter(k => !B.have.includes(k))); if (JSON.stringify(X.forms(B)) !== f) bad.push('the forms change'); }
  // a raft that can't float stays where a finger can reach it
  for (const id of Object.keys(X.ALL)) { const B = X.freshBook(); B.raft = [[id, 4, 0]]; const S = X.setup(B, 'calm'); for (let i = 0; i < 600; i++) X.step(S); const i = S.act[0]; if (S.y + (i.c + i.w / 2 - 4.5) * Math.sin(S.a) + i.h / 2 * Math.cos(S.a) < -1.2) bad.push(id + ' sinks out of reach'); }
  // damaged saves
  for (const o of [null, 5, 'x', [], {}, { v: 1 }, { v: 2, btn: 5 }, { v: 1, raft: 'no', have: [1, null, 'nothing'], far: [NaN], dares: [], album: [{}], house: {} }, { v: 1, raft: [['tub', 99, 0], ['tub', 0, 0], ['toString', 1, 1]], rope: -4, btn: '9', forms: [1, 1, 99], own: 7 }]) {
    try { const B = X.mend(o); if (!(B.rope >= 5) || !B.have.includes('tub') || !Number.isFinite(B.btn)) bad.push('a damaged save is not repaired'); X.setup(B, 'calm'); } catch (e) { bad.push('a damaged save stops the game: ' + e.message); }
  }
  console.log('first ride home', home + '/8', ' cold bend', w0 + '/12, after eight wrecks', w8 + '/12');
} catch (e) { bad.push('the rules stop: ' + e.stack.split('\n').slice(0, 3).join(' ')); }
console.log(bad.length ? 'WRONG\n' + bad.join('\n') : 'ok, ' + Math.round(s.length / 1024) + ' KB');
process.exit(bad.length ? 1 : 0);
