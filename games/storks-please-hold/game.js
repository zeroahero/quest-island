/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access, seeded chance, steps of 1/60 s. */
const DT = 1 / 60, TEA = 9, FUSE = 5.5, LATE = [6, 12, 19, 29];
const rng = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

/* who flies. sp speed, cl class (2 has a crown, 0 can wait), pa how fast waiting makes it late, dw seconds on the perch, tail how long it takes to leave a piece of sky */
const FLY = {
  stork: { n: 'stork', sp: 2, cl: 1, pa: 1, dw: 2, does: 'punctual. brings what was ordered.' },
  swift: { n: 'express swift', sp: 2.9, cl: 2, pa: 1.15, dw: 1.4, does: 'wears a crown, so it goes first.' },
  sparrow: { n: 'sparrow', sp: 2.5, cl: 1, pa: 1, dw: .8, does: 'in and out before you have said hello.' },
  pigeon: { n: 'very old pigeon', sp: 1.5, cl: 1, pa: .8, dw: 2.4, nap: 5, does: 'falls asleep if it circles too long. tap once more to wake it.' },
  broom: { n: 'broom', sp: 2.7, cl: 1, pa: 1.1, dw: 1.6, bolt: 7, does: 'waits seven seconds, then goes without asking.' },
  geese: { n: 'the geese', sp: 1.9, cl: 1, pa: 1, dw: 2.6, tail: 2.2, does: 'five who only come as one. the last one takes a while.' },
  balloon: { n: 'spare balloon', sp: 1.4, cl: 0, pa: .6, dw: 1.8, does: 'empty. everybody else goes first.' },
  carpet: { n: 'carpet without papers', sp: 2.1, cl: 1, pa: 1, dw: 1.2, sit: 1, does: 'lies down where it lands. tap it to make it leave.' },
  cloud: { n: 'small cloud', sp: 1.5, cl: 0, pa: 0, dw: 4, does: 'never late, because it never said when.' },
  paper: { n: 'paper plane', sp: 2.3, cl: 1, pa: 1, dw: 1.2, glide: 1, does: 'can not stop. open its lamp in time or it has to go round.' },
  umbrella: { n: 'late umbrella', sp: 2.1, cl: 1, pa: 1, dw: 1.8, w0: 8, does: 'is late before it gets here.' },
  moth: { n: 'moth', sp: 2.2, cl: 1, pa: .9, dw: 1.6, after: 1, does: 'follows whoever just left. nobody has to tell it.' },
  owl: { n: 'owl', sp: 1.8, cl: 1, pa: .5, dw: 2, dark: 1, does: 'patient, and needs no lamp oil.' },
  rooster: { n: 'rooster', sp: 1.7, cl: 1, pa: 1, dw: 2, crow: 1, does: 'complains while it circles. everyone near it gets late faster.' },
  kite: { n: 'runaway kite', sp: 1.9, cl: 1, pa: 1, dw: 1.5, wind: 2.1, does: 'does whatever the wind says, twice.' },
  zep: { n: 'airship', sp: 1.35, cl: 2, pa: .9, dw: 3, tail: 1.4, does: 'a crown, a brass band, and no hurry at all.' }
};
const KINDS = Object.keys(FLY);

/* the skies, 10 wide and about 10 high. e edge, h lamp, m passing point, p perch, q perch whose way out needs a lamp.
   ways: from, to, pieces of sky it takes ("X:.6" is given back after 60% of the way, "!" only if it can fly straight on), corners, 'c' for one round bend */
const MAPS = {
  row: { at: { e1: [-1.4, 2.4], h1: [2.7, 2.4], e2: [11.4, 2.4], h2: [7.3, 2.4], m1: [5, 5.7], p1: [5, 8.6] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['h1', 'm1', 'X', [[5, 2.4]]], ['h2', 'm1', 'X', [[5, 2.4]]], ['m1', 'p1', 'P1']] },
  cross: { at: { e1: [-1.4, 1.9], h1: [2.1, 1.9], e2: [11.4, 1.9], h2: [7.9, 1.9], m1: [7.5, 6.2], m2: [2.5, 6.2], p1: [7.5, 8.9], p2: [2.5, 8.9] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['h1', 'm1', 'X:.7 N1', [[3.2, 1.9], [7.5, 5.3]]], ['h2', 'm2', 'X:.7 N2', [[6.8, 1.9], [2.5, 5.3]]], ['h1', 'm2', 'N2', [[2.1, 3.2], [2.5, 4]]], ['h2', 'm1', 'N1', [[7.9, 3.2], [7.5, 4]]], ['m1', 'p1', 'P1'], ['m2', 'p2', 'P2']] },
  well: { fast: 1.4, at: { e1: [-1.4, 2.6], h1: [2.2, 2.6], e2: [11.4, 2.6], h2: [7.8, 2.6], m1: [5, 6], q1: [5, 8.9], o: [5, -1.4] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['h1', 'm1', 'A:.86!', [[5, 2.6]]], ['h2', 'm1', 'A:.86!', [[5, 2.6]]], ['m1', 'q1', 'P1'], ['q1', 'o', 'A:.68']] },
  pond: { fast: 1.4, at: { e1: [-1.4, 2.3], h1: [2.2, 2.3], e2: [11.4, 2.3], h2: [7.8, 2.3], m1: [5, 5.9], q1: [2.3, 8.9], q2: [7.7, 8.9], o: [5, -1.4] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['h1', 'm1', 'A:.86!', [[5, 2.3]]], ['h2', 'm1', 'A:.86!', [[5, 2.3]]], ['m1', 'q1', 'P1', [[2.3, 5.9]]], ['m1', 'q2', 'P2', [[7.7, 5.9]]], ['q1', 'o', 'A:.7', [[2.3, 5.9], [5, 5.9]]], ['q2', 'o', 'A:.7', [[7.7, 5.9], [5, 5.9]]]] },
  line: { at: { e1: [4, -1.4], h1: [4, 2], e2: [8.4, -1.4], h2: [8.4, 2], m1: [1, 6], p1: [3, 8.6], p2: [5.6, 8.6], p3: [8.2, 8.6], o: [11.6, 8.6] }, pegs: 1,
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['h1', 'm1', 'X', [[4, 4.4], [1, 4.4]]], ['h2', 'm1', 'X', [[8.4, 4.4], [1, 4.4]]], ['m1', 'p1', 'P1', [[1, 8.6]]], ['p1', 'p2', 'P2'], ['p2', 'p3', 'P3'], ['p3', 'o', 'O']] },
  loom: { at: { e1: [-1.4, 3.4], h1: [.7, 3.4], e2: [2.7, -1.4], h2: [2.7, 1], h3: [4.3, 3.4], e3: [6, -1.4], h4: [6, 1], m1: [8.7, 5.9], m2: [2.7, 6], m3: [6, 6], p1: [8.7, 8.8], p2: [2.7, 8.8], p3: [6, 8.8] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['e3', 'h4', 'I3'], ['h1', 'h3', 'X:.8 H3'], ['h1', 'm2', 'X:.6 N2', [[2.7, 3.4]]], ['h2', 'm2', 'X:.65 N2'], ['h3', 'm1', 'Y:.5 N1', [[8.7, 3.4]]], ['h3', 'm3', 'Y:.6 N3', [[6, 3.4]]], ['h4', 'm3', 'Y:.65 N3'], ['m1', 'p1', 'P1'], ['m2', 'p2', 'P2'], ['m3', 'p3', 'P3']] },
  ring: { at: { e1: [-1.4, 1.3], h1: [1.3, 1.3], e2: [11.4, 1.3], h2: [8.7, 1.3], e3: [11.4, 4.9], h3: [8.6, 4.9], m1: [3, 3], m2: [7, 3], m3: [7, 6.6], m4: [3, 6.6], p1: [8.1, 9.2], p2: [5, 9.2], p3: [1.8, 9.2] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['e3', 'h3', 'I3'], ['h1', 'm1', 'R1'], ['h2', 'm2', 'R2'], ['h3', 'm3', 'R3'], ['m1', 'm2', 'R2', [[5, 1.5]], 'c'], ['m2', 'm3', 'R3', [[8.2, 4.8]], 'c'], ['m3', 'm4', 'R4', [[5, 8.1]], 'c'], ['m4', 'm1', 'R1', [[1.8, 4.8]], 'c'], ['m3', 'p1', 'P1'], ['m4', 'p2', 'P2'], ['m4', 'p3', 'P3']] },
  fan: { at: { e1: [-1.4, 2.6], h1: [1.5, 2.6], e2: [5, -1.4], h2: [5, 1], e3: [11.4, 2.6], h3: [8.5, 2.6], m1: [1.7, 6.4], m2: [5, 6.4], m3: [8.3, 6.4], p1: [1.7, 9], p2: [5, 9], p3: [8.3, 9] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['e3', 'h3', 'I3'], ['h1', 'm1', 'N1'], ['h3', 'm3', 'N3'], ['h2', 'm2', 'X:.7 N2'], ['h1', 'm2', 'X:.7 N2', [[5, 2.6]]], ['h3', 'm2', 'X:.7 N2', [[5, 2.6]]], ['h1', 'm3', 'X:.7 N3', [[2.9, 2.6], [8.3, 5.4]]], ['h3', 'm1', 'X:.7 N1', [[7.1, 2.6], [1.7, 5.4]]], ['h2', 'm1', 'X:.6 N1', [[5, 3], [1.7, 5.4]]], ['h2', 'm3', 'X:.6 N3', [[5, 3], [8.3, 5.4]]], ['m1', 'p1', 'P1'], ['m2', 'p2', 'P2'], ['m3', 'p3', 'P3']] }
};
for (const k in MAPS) {
  const M = MAPS[k]; M.id = k; M.zones = [];
  M.ways = M.ways.map(([a, b, z, via, c], i) => {
    const pts = [M.at[a], ...(via || []), M.at[b]]; let len = 0;
    if (c) { let q = pts[0]; for (let j = 1; j <= 12; j++) { const t = j / 12, r = [0, 1].map(d => (1 - t) ** 2 * pts[0][d] + 2 * t * (1 - t) * pts[1][d] + t * t * pts[2][d]); len += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; } }
    else for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
    const zs = z.split(' ').map(s => { const [n, r] = s.split(':'); if (!M.zones.includes(n)) M.zones.push(n); return { n, r: r ? +r.replace('!', '') : 1, go: /!/.test(s) }; });
    return { i, a, b, zs, pts, bend: !!c, len, man: a[0] === 'h' || a[0] === 'q', wx: (pts[pts.length - 1][0] - pts[0][0]) / len };
  });
  M.edges = Object.keys(M.at).filter(n => n[0] === 'e'); M.perches = Object.keys(M.at).filter(n => n[0] === 'p' || n[0] === 'q');
  M.route = {};
  for (const e of M.edges) for (const p of M.perches) { const q = [[e, []]], seen = { [e]: 1 }; while (q.length) { const [n, r] = q.shift(); if (n === p) { M.route[e + p] = r; break; } for (const w of M.ways) if (w.a === n && !seen[w.b] && (w.a[0] !== 'q')) { seen[w.b] = 1; q.push([w.b, [...r, w.i]]); } } }
  M.out = {}; for (const p of M.perches) { const r = []; let n = p, w; while ((w = M.ways.find(w => w.a === n && (w.b === 'o' || w.b[0] === 'p')))) { r.push(w.i); n = w.b; } M.out[p] = r; }
}

/* towers, each with a rule of its own */
const TOWERS = [
  { id: 'row', n: 'chimney row', rule: '', says: 'your first tower. it has a kettle.' },
  { id: 'pond', n: 'the roof ponds', rule: '', says: 'one way in, and the same way out.' },
  { id: 'wash', n: 'the washing line', rule: '', says: 'whoever goes to the far end goes first.' },
  { id: 'fog', n: 'fog bank', rule: 'fog', says: 'they are out there. listen for the bells.' },
  { id: 'cock', n: 'weathercock hill', rule: 'wind', says: 'tap the weathercock and the wind turns.' },
  { id: 'night', n: 'night shift', rule: 'night', says: 'oil for two lamps at a time.' },
  { id: 'fair', n: 'the big migration', rule: 'rockets', says: 'everyone at once, and somebody has fireworks.' }
];
/* shifts: tower, name, sky, who comes (letters and how often), how many, seconds between, extras */
const SHIFTS = [
  [0, 'good morning, tower', 'row', 'stork', 5, 5.6, { one: 1, soft: 1 }],
  [0, 'a second stork', 'row', 'stork', 8, 4.6, { soft: 1 }],
  [0, 'sparrows count as traffic', 'row', 'stork*2 sparrow*2', 11, 3.9],
  [0, 'two chimneys', 'cross', 'stork*3 sparrow', 13, 3.4],
  [0, 'make way for the crown', 'cross', 'stork*3 sparrow swift*2', 16, 3.1],
  [1, 'one way in', 'well', 'stork', 7, 7.2],
  [1, 'after you', 'pond', 'stork*3 sparrow', 11, 5.6],
  [1, 'the very old pigeon', 'pond', 'stork*2 sparrow pigeon*2', 12, 5.4],
  [1, 'crowns at the pond', 'pond', 'stork*2 sparrow pigeon swift*2', 14, 4.9],
  [1, 'a balloon with no plans', 'pond', 'stork*2 sparrow*2 pigeon swift balloon*2', 15, 4.7],
  [2, 'three pegs', 'line', 'stork*2 sparrow', 12, 4.2],
  [2, 'the broom does not ask', 'line', 'stork*2 sparrow broom*2', 14, 3.8],
  [2, 'far end first', 'line', 'stork sparrow broom swift pigeon', 16, 3.6],
  [2, 'the loom', 'loom', 'stork*3 sparrow broom', 16, 3],
  [2, 'five geese, one ticket', 'loom', 'stork*2 sparrow broom swift geese*2', 18, 3],
  [3, 'who is there', 'cross', 'stork*2 sparrow pigeon', 15, 3.3],
  [3, 'a cloud wants to land', 'cross', 'stork*2 sparrow swift cloud*2', 17, 3.2],
  [3, 'no papers', 'loom', 'stork*2 sparrow carpet*2 broom', 18, 3],
  [3, 'pond, probably', 'pond', 'stork sparrow swift geese cloud', 15, 4.8],
  [3, 'thick as soup', 'loom', 'stork sparrow swift broom carpet geese cloud', 21, 2.8],
  [4, 'mind the weathercock', 'cross', 'stork*2 sparrow kite*2', 17, 3],
  [4, 'paper planes can not stop', 'cross', 'stork*3 kite*2 sparrow paper*2', 17, 3],
  [4, 'washing in the wind', 'line', 'stork sparrow kite umbrella*2 broom', 13, 3.5],
  [4, 'already late', 'loom', 'stork umbrella*2 paper swift kite', 20, 2.8],
  [4, 'a stiff breeze', 'fan', 'stork*2 paper umbrella kite geese', 22, 2.6],
  [5, 'round and round', 'ring', 'stork*3 sparrow moth', 16, 3.5],
  [5, 'the owl needs no lamp', 'ring', 'stork*2 owl*2 moth', 18, 3.2],
  [5, 'who woke the rooster', 'fan', 'stork owl moth rooster*2', 20, 2.7],
  [5, 'everyone is somewhere', 'ring', 'owl moth rooster swift geese stork', 20, 3.1],
  [5, 'last lamp before morning', 'loom', 'owl moth rooster pigeon broom swift', 22, 2.7],
  [6, 'fireworks were ordered', 'fan', 'stork*2 geese*2 sparrow', 20, 2.6],
  [6, 'the airship has a band', 'fan', 'stork geese zep swift sparrow', 22, 2.6],
  [6, 'geese, geese, geese', 'cross', 'geese*4 stork sparrow', 20, 3],
  [6, 'the ring road', 'ring', 'geese zep broom moth sparrow stork', 20, 2.9],
  [6, 'all sixteen', 'loom', KINDS.join(' '), 26, 2.6],
  [6, 'the last timetable', 'fan', KINDS.join(' ') + ' swift geese', 24, 2.35, { last: 1 }]
].map(([tw, n, map, mix, c, gap, o], i) => ({ i, tw, n, map, mix, c: i < 3 ? c : map === 'pond' || map === 'well' || map === 'line' ? c : Math.round(c * 1.25), gap, seed: 1, ...o }));
/* seconds between two flyers, and the seed: found by tune.mjs, so that every timetable can be flown without a spill */
const TT = [0, 0, [3.56, 1], [2.22, 1], [2.21, 1], [6.79, 6], [5.06, 4], [6.71, 9], [6.08, 7], [6.06, 8], [3.82, 4], [3.46, 8], [4.18, 5], [2.1, 1], [2.09, 3], [2.14, 8], [2.26, 4], [2.07, 1], [7.79, 3], [2.06, 7], [2.1, 9], [2.31, 2], [5.35, 6], [2.03, 9], [2.51, 3], [2.28, 9], [2.49, 5], [2.05, 9], [2.48, 14], [1.99, 1], [3.32, 4], [3.24, 5], [2.44, 4], [2.95, 10], [3.52, 18], [3.3, 4]];
for (const s of SHIFTS) if (TT[s.i]) [s.gap, s.seed] = TT[s.i];

/* things for the window sill. They work by themselves */
const TOOLS = {
  biscuits: { n: 'biscuit tin', does: 'waiting makes everyone late a fifth slower' },
  cushion: { n: 'soft cushions', does: 'nobody stays long on a perch' },
  tailwind: { n: 'open window', does: 'everybody flies a little faster' },
  hat: { n: 'best hat', does: 'the first mistake of a shift spills nothing' },
  kettle: { n: 'second kettle', does: 'six good landings in a row pour one sip back' },
  arm: { n: 'long arm', does: 'promise a piece of sky to two, one after the other' },
  glass: { n: 'telescope', does: 'see who is coming much sooner' },
  bell: { n: 'loud bell', does: 'nobody falls asleep' },
  string: { n: 'ball of string', does: 'whoever sails through a lamp flies faster for a while' },
  broomrack: { n: 'broom rack', does: 'impatient ones wait twice as long' },
  mint: { n: 'peppermints', does: 'every third one arrives in a very good mood' },
  napkin: { n: 'large napkin', does: 'a tangle spills two sips, not three' }
};
const FINDS = [
  ['one left glove', 'it has been waving'], ['a letter to nobody', 'answered twice'], ['half a sandwich', 'the better half'], ['a feather, signed', 'by the feather'], ['the key to a cloud', 'it was open'],
  ['a very small bell', 'for very small news'], ['somebody’s monday', 'they do not want it back'], ['a map of here', 'you are on it, looking up'], ['an egg, probably', 'it says it is not'], ['a sock with an address', 'the address is another sock'],
  ['a timetable for naps', 'running late'], ['a spare moon', 'slightly scratched'], ['a button that rings', 'nobody answers'], ['a goose’s passport', 'five photos'], ['instructions', 'for something else'],
  ['a quiet whistle', 'dogs shrug'], ['a jar of north wind', 'do not shake'], ['a crown, size sparrow', 'he denies it'], ['last year’s fog', 'folded'], ['a ticket for the edge', 'one way, for two']
];

const zfree = (S, f, w) => w.zs.every(z => !S.z[z.n] || S.z[z.n] === f.id) && !(S.rk && S.rk.on && w.zs.some(z => z.n === S.rk.z && S.z[z.n] !== f.id));
const nextWay = (S, f) => { const r = f.i + 1 < f.r.length ? f.r[f.i + 1] : -1; return r < 0 ? null : S.M.ways[r]; };
const way = (S, f) => S.M.ways[f.r[f.i]];
const lvl = f => f.w < LATE[0] ? 0 : f.w < LATE[1] ? 1 : f.w < LATE[2] ? 2 : 3;
const rank = f => FLY[f.k].cl * 10 + lvl(f) + (f.st === 'perch' ? 40 : 0);
const standing = f => f.st === 'hold' || (f.st === 'perch' && f.dw <= 0);
const lampOf = (S, f) => { if (f.st === 'edge' || f.st === 'gone') return null; const w = nextWay(S, f); return w && w.man ? w : null; };
const share = (a, b) => a.zs.some(z => b.zs.some(y => y.n === z.n));
/* its pond is taken, and there is only one way in and out: sending it now ends in a tangle */
const barred = (S, f) => f.st !== 'edge' && f.to[0] === 'q' && !f.done && f.i < 1 && S.fl.some(q => q !== f && q.to === f.to && (q.st === 'perch' || (!q.done && q.st !== 'edge' && (q.i > 0 || q.go === 1))));
/* who has right of way among those standing at lamps for the same piece of sky */
const flagged = S => { const out = []; for (const f of S.fl) { const w = lampOf(S, f); if (!w || !standing(f) || f.go || barred(S, f)) continue; let best = true, some = false; for (const o of S.fl) { if (o === f) continue; const v = lampOf(S, o); if (!v || !standing(o) || o.go || !share(w, v) || barred(S, o)) continue; if (rank(o) < rank(f)) some = true; else if (rank(o) > rank(f)) best = false; } if (best && some) out.push(f.id); } return out; };

function plan(sh, seed) {
  const R = rng(seed * 7919 + sh.i * 131 + 17), M = MAPS[sh.map], mix = sh.mix.split(' ').flatMap(s => { const [k, n] = s.split('*'); return Array(+n || 1).fill(k); }), out = []; let t = .1, bag = [], le = '', lp = '';
  for (let i = 0; i < sh.c; i++) {
    if (!bag.length) { bag = mix.slice(); for (let j = bag.length - 1; j > 0; j--) { const q = R() * (j + 1) | 0;[bag[j], bag[q]] = [bag[q], bag[j]]; } }
    const k = i ? bag.pop() : 'stork'; let e, p, n = 0;
    do e = M.edges[R() * M.edges.length | 0]; while (e === le && n++ < 2); n = 0;
    if (sh.one) e = 'e1'; const ps = M.perches.filter(p => M.route[e + p]);
    do p = ps[R() * ps.length | 0]; while (p === lp && n++ < 2);
    le = e; lp = p; out.push({ k, e, p, t, w: FLY[k].w0 || (FLY[k].pa && sh.i > 6 && R() < .12 ? 7 : 0) });
    const u = i / sh.c, wave = 1 + .42 * Math.sin(i * 1.15 + seed); t += sh.gap * wave * (1.18 - .32 * u);
  }
  return out;
}
function start(o) {
  const sh = o.sh, M = MAPS[sh.map], S = { sh, M, t: 0, n: 0, seed: o.seed, plan: plan(sh, o.seed), pi: 0, fl: [], z: {}, ids: 1, tea: TEA, tools: (o.tools || []).slice(), ease: o.ease || 0, rule: sh.rule || TOWERS[sh.tw].rule, wind: 1, down: 0, home: 0, worst: 0, spilt: 0, beads: 0, best: 0, last: -9, fine: 0, ev: [], log: [], over: 0, first: 1, rk: null, nr: 9, hat: 0, good: 0, sail: 0 };
  for (const z of M.zones) S.z[z] = 0;
  return S;
}
const has = (S, t) => S.tools.includes(t);
const say = (S, k, f, x) => S.ev.push({ k, id: f ? f.id : 0, f, x });
function spill(S, n, why, f) {
  if (S.sh.soft) return say(S, why, f, 0);
  if (has(S, 'hat') && !S.hat) { S.hat = 1; return say(S, why, f, 0); }
  S.tea = Math.max(0, S.tea - n); S.spilt += n; say(S, why, f, n);
  if (!S.tea && !S.over) { S.over = 2; say(S, 'dry'); }
}
const claim = (S, f, w) => { for (const z of w.zs) S.z[z.n] = f.id; };
const drop = (S, f, n) => { if (S.z[n] === f.id) S.z[n] = 0; };
const freeAll = (S, f) => { for (const z in S.z) drop(S, f, z); f.tail = []; };
function grant(S, f, w) { claim(S, f, w); f.go = 1; f.gt = S.t; }
function leave(S, f) { /* on to the next piece of sky */
  const w = nextWay(S, f), old = f.i >= 0 ? way(S, f) : null, K = FLY[f.k], had = [];
  if (old && f.st !== 'edge') for (const z of old.zs) if (!w.zs.some(y => y.n === z.n)) had.push(z.n);
  for (const n of had) { if (K.tail) f.tail.push({ n, at: K.tail }); else drop(S, f, n); }
  if (w.man) {
    const o = f.wrong && S.fl.find(q => q.id === f.wrong);
    if (o && standing(o) && !o.go && o.st !== 'gone') spill(S, 1, 'wrong', o);
    if (f.st === 'fly') { S.sail++; f.boost = has(S, 'string') ? 4 : 0; say(S, 'sail', f); } else say(S, 'off', f);
    for (const q of S.fl) if (FLY[q.k].after && q !== f && !q.go) { const v = lampOf(S, q); if (v && v.a[0] === 'h' && w.a[0] === 'h' && !barred(S, q)) { q.go = 2; q.qt = S.t; say(S, 'after', q); } }
  }
  f.wrong = 0; f.go = 0; f.i++; f.p = 0; f.st = 'fly'; f.hold = 0; f.nap = 0; claim(S, f, w);
}
/* everybody who has been promised a piece of sky gets it in the order of asking */
function serve(S) { const q = S.fl.filter(f => f.go === 2).sort((a, b) => a.qt - b.qt); for (const f of q) { const w = nextWay(S, f); if (w && zfree(S, f, w) && !f.nap && !barred(S, f)) grant(S, f, w); } }
const lit = S => S.fl.filter(f => f.go && lampOf(S, f) && !FLY[f.k].dark && !FLY[f.k].after);
function unask(S, f) { if (f.go === 1) { const w = nextWay(S, f), c = f.i >= 0 && f.st !== 'edge' ? way(S, f) : null; for (const z of w.zs) if (!c || !c.zs.some(y => y.n === z.n)) drop(S, f, z.n); } f.go = 0; f.wrong = 0; }
const left = (S, f) => way(S, f).len - f.p;
/* the one thing the player does */
function tap(S, id) {
  const f = S.fl.find(q => q.id === id); if (!f || S.over) return '';
  if (f.nap) { f.nap = 0; f.hold = 0; say(S, 'wake', f); return 'wake'; }
  const w = lampOf(S, f);
  if (!w) { if (f.st === 'perch' && FLY[f.k].sit && !f.told) { f.told = 1; say(S, 'told', f); return 'told'; } say(S, 'hi', f); return 'hi'; }
  if (f.go) {
    if (f.go === 1 && (f.st !== 'fly' || left(S, f) < 1.1)) { say(S, 'late', f); return 'late'; }
    if (S.t - f.at < .35) return '';
    unask(S, f); say(S, 'shut', f); return 'shut';
  }
  if (S.rule === 'night' && !FLY[f.k].dark && !FLY[f.k].after) { const l = lit(S).sort((a, b) => a.at - b.at); if (l.length >= 2) { const g = l.find(q => q.go === 2) || l.find(q => q.st === 'fly' && left(S, q) > 1.1); if (!g) { say(S, 'dark', f); return 'dark'; } unask(S, g); say(S, 'shut', g); } }
  f.told = 1; f.at = S.t; f.wrong = 0; let top = rank(f);
  if (S.sh.i > 1) for (const o of S.fl) { if (o === f || o.go || !standing(o) || o.hold < .7 || barred(S, o)) continue; const v = lampOf(S, o); if (!v || !share(v, w) || rank(o) <= top) continue; if (v.zs.every(z => !S.z[z.n] || w.zs.some(y => y.n === z.n))) { f.wrong = o.id; top = rank(o); } }
  if (zfree(S, f, w)) { grant(S, f, w); say(S, 'open', f); return 'open'; }
  const q = S.fl.filter(o => o.go === 2 && !FLY[o.k].after && lampOf(S, o) && share(lampOf(S, o), w)).sort((a, b) => a.qt - b.qt), cap = has(S, 'arm') ? 2 : 1;
  while (q.length >= cap) { const o = q.pop(); unask(S, o); say(S, 'shut', o); }
  f.go = 2; f.qt = S.t; say(S, 'promise', f); return 'promise';
}
function vane(S) { S.wind *= -1; say(S, 'vane'); }
function again(S, f, w) { freeAll(S, f); f.st = 'edge'; f.i = -1; f.p = 0; f.v = 0; f.go = 0; f.nap = 0; f.wrong = 0; f.et = S.t + 3; f.w = Math.min(f.w + w, LATE[2] - 1); f.r = S.M.route[f.e + f.to].slice(); }
function gone(S, f) { freeAll(S, f); f.st = 'gone'; }
/* does everybody wait for everybody? */
function knot(S, f) {
  const seen = []; let c = f;
  while (c) { if (!standing(c)) return null; if (seen.includes(c)) return seen.slice(seen.indexOf(c)); seen.push(c); const w = nextWay(S, c); if (!w) return null; const h = w.zs.map(z => S.z[z.n]).find(i => i && i !== c.id); c = h ? S.fl.find(q => q.id === h) : null; if (c && c.tail.length && c.st === 'fly') return null; }
  return null;
}
function step(S) {
  if (S.over) return; S.t += DT; S.n++;
  while (S.pi < S.plan.length && S.plan[S.pi].t <= S.t) { const q = S.plan[S.pi++]; S.fl.push({ id: S.ids++, k: q.k, e: q.e, to: q.p, r: S.M.route[q.e + q.p].slice(), i: -1, p: 0, v: FLY[q.k].sp, st: 'edge', w: has(S, 'mint') && S.pi % 3 === 0 ? -5 : q.w, go: 0, hold: 0, dw: 0, nap: 0, tail: [], et: S.t, at: -9, qt: 0, wrong: 0, boost: 0, told: 0, done: 0, tangle: 0, tries: 0 }); }
  if (S.rule === 'rockets') {
    if (!S.rk && S.t > S.nr) { const zs = S.M.zones.filter(z => /^[XYR]/.test(z)); S.rk = { z: zs[(S.t * 7 | 0) % zs.length], t: 0, on: false }; say(S, 'fuse', null, S.rk.z); }
    if (S.rk) { S.rk.t += DT; if (!S.rk.on && S.rk.t > FUSE) { S.rk.on = true; const f = S.fl.find(q => q.id === S.z[S.rk.z]); if (f && f.st === 'fly' && way(S, f).zs.some(z => z.n === S.rk.z)) { f.boost = 3; f.soot = 1; spill(S, 1, 'soot', f); } say(S, 'bang', null, S.rk.z); } if (S.rk.t > FUSE + 2.5) { S.rk = null; S.nr = S.t + 11; } }
  }
  serve(S);
  const crow = S.fl.some(f => FLY[f.k].crow && f.st === 'hold');
  for (const f of S.fl.slice()) {
    const K = FLY[f.k], pa = K.pa * (S.sh.soft ? 0 : .95 + S.sh.tw * .1) * (has(S, 'biscuits') ? .8 : 1) * (1 - S.ease) * (crow && !K.crow ? 1.5 : 1); f.boost = Math.max(0, f.boost - DT);
    if (f.st === 'edge') { const w = nextWay(S, f); if (S.t >= f.et && zfree(S, f, w)) { claim(S, f, w); leave(S, f); f.v = K.sp; say(S, 'in', f); } else if (S.t > f.et + 1) f.w += DT * pa * .5; }
    else if (f.st === 'fly') {
      const w = way(S, f), nx = nextWay(S, f), wd = S.rule === 'wind' ? 1 + (K.wind || 1) * .34 * S.wind * w.wx : 1, sp = K.sp * wd * (f.done ? 1.5 : 1) * (S.M.fast || 1) * (has(S, 'tailwind') ? 1.12 : 1) * (f.boost ? 1.35 : 1), rest = w.len - f.p;
      if (nx && !nx.man && !f.go && rest < 1.5 && !(w.b === f.to && !f.done) && zfree(S, f, nx)) grant(S, f, nx);
      const stop = (w.b === f.to && !f.done) || (nx && f.go !== 1), want = stop && !K.glide ? Math.min(sp, Math.sqrt(Math.max(.02, 2 * 3.4 * rest))) : sp;
      f.v += Math.max(-9 * DT, Math.min(4.5 * DT, want - f.v)); f.v = Math.max(f.v, .25); f.p += f.v * DT;
      for (const q of f.tail) { q.at -= f.v * DT; if (q.at <= 0) drop(S, f, q.n); } f.tail = f.tail.filter(q => q.at > 0);
      for (const z of w.zs) if (z.r < 1 && f.p - (K.tail || 0) * .6 > w.len * z.r && (!z.go || f.go === 1) && !(f.go === 1 && nx && nx.zs.some(y => y.n === z.n))) drop(S, f, z.n);
      if (f.p >= w.len) {
        if (w.b === f.to && !f.done) {
          f.p = w.len; f.st = 'perch'; f.v = 0; f.done = 1; f.dw = K.dw * (has(S, 'cushion') ? .65 : 1); f.told = 0; f.hold = 0; for (const q of f.tail) drop(S, f, q.n); f.tail = []; f.r.push(...S.M.out[f.to]); const L = lvl(f); S.down++; S.worst = Math.max(S.worst, L); f.L = L;
          if (L < 2) { S.good++; S.fine++; S.beads = S.t - S.last < 7.5 ? S.beads + 1 : 1; S.best = Math.max(S.best, S.beads); if (has(S, 'kettle') && S.fine >= 6 && S.tea < TEA) { S.fine = 0; S.tea++; say(S, 'pour'); } } else { S.beads = S.fine = 0; if (L > 2) spill(S, 1, 'cold', f); }
          S.last = S.t; S.log.push([KINDS.indexOf(f.k), S.M.perches.indexOf(f.to), L]); say(S, 'land', f, S.beads);
        } else if (!nx) gone(S, f);
        else if (f.go === 1) { const over = f.p - w.len; leave(S, f); f.p = over; }
        else if (K.glide && nx.man) { say(S, 'round', f); if (f.tries++) spill(S, 1, 'missed', f); else say(S, 'missed', f, 0); again(S, f, 4); }
        else { f.p = w.len; f.v = 0; f.st = 'hold'; f.hold = 0; say(S, 'hold', f); }
      }
    } else if (f.st === 'hold') {
      f.hold += DT; f.w += DT * pa; const nx = nextWay(S, f);
      if (!nx.man && !f.go && zfree(S, f, nx)) grant(S, f, nx);
      if (K.nap && nx.man && !f.go && !f.nap && f.hold > K.nap && !has(S, 'bell') && S.rule !== '~') { f.nap = 1; say(S, 'nap', f); }
      if (K.bolt && nx.man && !f.go && f.hold > K.bolt * (has(S, 'broomrack') ? 2 : 1) && zfree(S, f, nx) && !barred(S, f)) { grant(S, f, nx); say(S, 'bolt', f); }
      if (f.go === 1) leave(S, f);
      else if (f.w > LATE[3]) { say(S, 'huff', f); spill(S, 3, 'lost', f); S.worst = 3; S.home++; gone(S, f); }
    } else if (f.st === 'perch') {
      if (f.dw > 0) { f.dw -= DT; if (f.dw <= 0) { f.hold = 0; if (f.r.length > f.i + 1 || K.sit) say(S, 'ready', f); } }
      else {
        f.hold += DT; const nx = nextWay(S, f);
        if (!nx) { if (!K.sit || f.told || f.hold > 14) { say(S, 'lift', f); gone(S, f); } }
        else if (nx.man) { if (f.go === 1) leave(S, f); }
        else if ((!K.sit || f.told || f.hold > 14) && zfree(S, f, nx)) { grant(S, f, nx); leave(S, f); say(S, 'lift', f); }
      }
    }
  }
  S.fl = S.fl.filter(f => f.st !== 'gone');
  if (S.n % 6 === 0) for (const f of S.fl) { if (!standing(f)) { f.tangle = 0; continue; } const k = knot(S, f); if (!k || k.length < 2) { f.tangle = 0; continue; } f.tangle += .1; if (f.tangle > 2) { const g = k.filter(q => q.st === 'hold').sort((a, b) => a.hold - b.hold)[0] || k[0]; say(S, 'tangle', g, k.map(q => q.id)); spill(S, has(S, 'napkin') || S.ease > .2 ? 2 : 3, 'knot', g); again(S, g, 2); for (const q of k) q.tangle = 0; break; } }
  if (!S.over && S.pi >= S.plan.length && !S.fl.some(f => !f.done)) { S.over = 1; say(S, 'fin'); }
}
const goalsOf = S => S.over !== 1 ? 0 : 1 | (S.worst < 2 && !S.home ? 2 : 0) | (S.spilt === 0 ? 4 : 0);

/* ---- the book that is kept ---- */
const SKY = SHIFTS.length, fresh = () => ({ v: 1, at: 0, got: {}, tools: [], on: [], offer: null, finds: [], dry: 0, art: {}, seen: {}, seed: 1, plays: 0, mute: false, end: 0, skies: 0, sky: 1, beads: 0, downs: 0, lost: 0 });
function mend(o) {
  const B = fresh(); if (!o || typeof o !== 'object' || o.v !== 1) return B; const int = (x, a, b, d) => Number.isInteger(x) && x >= a && x <= b ? x : d, arr = (x, ok, n) => Array.isArray(x) ? [...new Set(x.filter(ok))].slice(0, n) : [];
  B.at = int(o.at, 0, SKY, 0); if (o.got && typeof o.got === 'object') for (let i = 0; i < SKY; i++) { const g = int(o.got[i], 0, 7, 0); if (g) B.got[i] = g; }
  B.tools = arr(o.tools, t => Object.hasOwn(TOOLS, t), 12); B.on = arr(o.on, t => B.tools.includes(t), 3); B.offer = Array.isArray(o.offer) ? arr(o.offer, t => Object.hasOwn(TOOLS, t) && !B.tools.includes(t), 3) : null; if (B.offer && !B.offer.length) B.offer = null;
  B.finds = arr(o.finds, x => Number.isInteger(x) && x >= 0 && x < FINDS.length, FINDS.length); B.dry = int(o.dry, 0, 9, 0); if (o.art && typeof o.art === 'object') for (let i = 0; i < SKY; i++) if (typeof o.art[i] === 'string' && /^[a-p0-9]{3,120}$/.test(o.art[i])) B.art[i] = o.art[i];
  if (o.seen && typeof o.seen === 'object') for (const k of Object.keys(o.seen).slice(0, 60)) if (/^[a-z0-9]{1,12}$/.test(k)) B.seen[k] = 1;
  B.seed = int(o.seed, 1, 1e9, 1); B.plays = int(o.plays, 0, 1e9, 0); B.mute = o.mute === true; B.end = o.end === 1 ? 1 : 0; B.skies = int(o.skies, 0, 1e9, 0); B.sky = int(o.sky, 1, 1e9, 1); B.beads = int(o.beads, 0, 999, 0); B.downs = int(o.downs, 0, 1e9, 0); B.lost = int(o.lost, 0, 99, 0);
  if (B.at < SKY) B.end = 0; return B;
}
const shapes = B => Object.values(B.got).reduce((a, g) => a + (g & 1) + (g >> 1 & 1) + (g >> 2 & 1), 0), slots = B => { const n = shapes(B); return n >= 32 ? 3 : n >= 14 ? 2 : 1; };
const artOf = S => S.log.slice(0, 40).map(([k, p, l]) => String.fromCharCode(97 + k) + p + l).join('');
/* one new thing for the sill after each of these, however and whenever they were done */
const GIFTS = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 31, 33], owed = B => GIFTS.filter(i => B.got[i]).length - B.tools.length;
const offer = (B, R) => { if (B.offer || owed(B) < 1) return; const l = Object.keys(TOOLS).filter(t => !B.tools.includes(t)), o = []; while (o.length < 3 && l.length) o.push(l.splice(R() * l.length | 0, 1)[0]); if (o.length) B.offer = o; };
/* a sky nobody has seen: rolled until a careful program gets everybody down */
function newSky(n) {
  for (let k = 0; k < 40; k++) {
    const R = rng(n * 977 + k * 31 + 5), maps = Object.keys(MAPS).filter(m => m !== 'well' && m !== 'row'), map = maps[R() * maps.length | 0], rules = ['', 'fog', 'wind', 'night', 'rockets'], rule = map === 'pond' || map === 'line' ? rules[R() * 3 | 0] : rules[R() * 5 | 0], bag = KINDS.slice().sort(() => R() - .5).slice(0, 5), hard = Math.min(1, n / 25);
    const tw = rule === 'fog' ? 3 : rule === 'wind' ? 4 : rule === 'night' ? 5 : rule === 'rockets' ? 6 : map === 'pond' ? 1 : map === 'line' ? 2 : 0;
    const sh = { i: 100 + n, sky: n, tw, rule: rule || '-', n: 'new sky ' + n, map, mix: 'stork ' + bag.join(' '), c: 16 + (hard * 8 | 0), gap: ({ pond: 5, line: 3.8, ring: 3.3 }[map] || 3) * (1.1 - .16 * hard) }, seed = n * 13 + k;
    if (runBot(start({ sh, seed }), .97, seed).over === 1) return { sh, seed };
  }
  return { sh: { ...SHIFTS[13], i: 100 + n, sky: n, n: 'new sky ' + n }, seed: n };
}
/* somebody at the lamps who isn't the player: tries out new skies. sk 0 to 1 */
function helper(S, sk, m) {
  m.t = (m.t || 0) - DT; if (m.t > 0) return; m.t = .3 + (1 - sk) * 1.6 * (.6 + m.R() * .8);
  const c = S.fl.filter(f => { if (FLY[f.k].sit && f.st === 'perch' && !f.told && f.dw <= 0) return true; if (f.nap) return true; if (f.go) return false; const w = lampOf(S, f); if (!w || (f.st === 'perch' && f.dw > .8)) return false; return standing(f) || f.st === 'perch' || left(S, f) < (FLY[f.k].glide ? 4 : 1 + sk * 2); });
  if (!c.length) return; let f;
  if (m.R() > .25 + sk * .75) f = c[m.R() * c.length | 0];
  else {
    const ok = c.filter(f => { if (f.nap || !lampOf(S, f)) return true; const w = lampOf(S, f); if (sk > .5 && S.rk && S.rk.t > .8 && w.zs.some(z => z.n === S.rk.z)) return false; if (w.a[0] === 'q') return true; if (sk > .4 && S.M.out[f.to].length && f.to[0] === 'q') { const o = S.fl.find(q => q.id === S.z['P' + f.to[1]]); if (o && o !== f && !(o.go === 1)) return false; if (S.fl.some(q => q !== f && q.to === f.to && !q.done && (q.i > 0 || q.go))) return false; } if (sk > .4 && S.M.id === 'ring' && S.fl.filter(q => q !== f && !q.done && (q.i > 0 || q.go)).length > 2) return false; return true; });
    if (!ok.length) return; const v = f => (f.nap ? 60 : 0) + (lampOf(S, f) ? rank(f) : 40) + f.w / 40 + (FLY[f.k].glide ? 30 : 0) + (standing(f) ? .3 : 0); f = ok.sort((a, b) => v(b) - v(a))[0];
    const w = lampOf(S, f); if (w && !f.nap && !zfree(S, f, w) && sk > .4 && ok.some(o => o !== f && lampOf(S, o) && zfree(S, o, lampOf(S, o)) && !share(lampOf(S, o), w))) f = ok.find(o => o !== f && lampOf(S, o) && zfree(S, o, lampOf(S, o)) && !share(lampOf(S, o), w));
    if (w && f.go !== 1 && S.fl.some(o => o !== f && o.go === 2 && lampOf(S, o) && lampOf(S, f) && share(lampOf(S, o), lampOf(S, f)))) return;
  }
  tap(S, f.id);
}
function runBot(S, sk, seed) { const m = { R: rng(seed + 3) }; let n = 0; while (!S.over && n++ < 60 * 400) { step(S); S.ev.length = 0; helper(S, sk, m); } return S; }
/* END SIM */

/* ---- shapes ---- */
const RED = '#d63a2b', BLU = '#2355a8', YEL = '#f3b71e', INK = '#1c1a1a', PAP = '#f1e8d6', GRN = '#3f7d5b', ORA = '#e8772e', WHT = '#fffaf0', GRY = '#8d8a86', PNK = '#e9a7a0';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mixn = (a, b, t) => a + (b - a) * t;
const cv = document.getElementById('cv'); let g = cv.getContext('2d');
const FONT = "Futura,'Century Gothic','Avenir Next','Trebuchet MS',sans-serif";
const fillc = c => { g.fillStyle = c; };
const disc = (x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (c) { g.fillStyle = c; g.fill(); } };
const ring = (x, y, r, w, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const half = (x, y, r, a, c) => { g.beginPath(); g.arc(x, y, r, a, a + Math.PI); g.closePath(); g.fillStyle = c; g.fill(); };
const quart = (x, y, r, a, c) => { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a, a + Math.PI / 2); g.closePath(); g.fillStyle = c; g.fill(); };
const poly = (p, c) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } };
const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const line = (x, y, u, v, w, c) => { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const rbox = (x, y, w, h, r, c) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } };
const tri = (x, y, r, c) => poly([x, y - r, x + r * .95, y + r * .72, x - r * .95, y + r * .72], c);
const MARKC = [RED, BLU, YEL];
function mark(i, x, y, r, c) { c = c || MARKC[i]; i === 0 ? disc(x, y, r, c) : i === 1 ? tri(x, y + r * .1, r * 1.12, c) : box(x - r * .88, y - r * .88, r * 1.76, r * 1.76, c); }
/* small pictures written as text: c circle, t triangle, r bar, h half circle, q quarter, l line, o ring. The last word is the colour */
const COL = { r: RED, b: BLU, y: YEL, k: INK, w: WHT, g: GRN, o: ORA, p: PNK, s: GRY };
function glyph(s, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'butt'; for (const p of s.split(';')) { const a = p.trim().split(' '), n = a.slice(1, -1).map(Number), c = COL[a[a.length - 1]]; a[0] === 'c' ? disc(n[0], n[1], n[2], c) : a[0] === 't' ? tri(n[0], n[1], n[2], c) : a[0] === 'r' ? box(n[0], n[1], n[2], n[3], c) : a[0] === 'h' ? half(n[0], n[1], n[2], n[3] * Math.PI / 2, c) : a[0] === 'q' ? quart(n[0], n[1], n[2], n[3] * Math.PI / 2, c) : a[0] === 'o' ? ring(n[0], n[1], n[2], n[3], c) : line(n[0], n[1], n[2], n[3], n[4], c); } g.restore(); }
const TOOLART = {
  biscuits: 'r -8 -4 16 12 r;r -9 -7 18 3 k;c -3 2 2.500 y;c 4 4 2.500 y;c 3 -1 1.500 y', cushion: 'h 0 2 9 0 b;h 0 2 9 2 r;c 0 2 2 y', tailwind: 'r -9 -9 18 18 b;r -7 -7 6 14 w;r 1 -7 6 14 w;l -4 0 9 0 2 r', hat: 'r -10 4 20 3 k;r -6 -8 12 12 k;r -6 0 12 3 r',
  kettle: 'c 0 2 7 y;t 0 -6 3 k;l 6 0 11 -5 3 y;h -7 2 4 1 k;h 0 2 7 0 r', arm: 'r -10 -2 14 5 b;c 6 0 4 p;r -10 -4 4 9 r', glass: 'l -9 6 0 0 5 k;l -1 1 8 -6 8 b;c 8 -6 3 y', bell: 'h 0 3 8 2 y;r -9 3 18 3 k;c 0 8 2.500 r',
  string: 'c 0 0 8 r;l -6 -4 6 -4 1.500 w;l -8 0 8 0 1.500 w;l -6 4 6 4 1.500 w;l 5 6 11 9 1.500 r', broomrack: 'l -6 -9 -6 5 2 k;l 0 -9 0 5 2 k;l 6 -9 6 5 2 k;t -6 6 4 y;t 0 6 4 r;t 6 6 4 b;r -9 -6 18 2 k', mint: 'c 0 0 8 w;o 0 0 8 1.500 g;h 0 0 8 0 g;c 0 0 3 w', napkin: 't 0 0 10 w;t 0 1 6 r;l -9 7 9 7 2 b'
};
const FINDART = [
  'r -5 -2 10 10 r;c -4 -5 2 r;c 0 -7 2 r;c 4 -5 2 r;r -5 6 10 3 k', 'r -9 -6 18 12 w;l -9 -6 0 2 1.500 k;l 9 -6 0 2 1.500 k;c 0 2 2.500 r', 'h 0 0 8 2 y;r -8 0 16 2 g;r -8 2 16 2 r;h 0 4 8 0 y', 'h 0 0 9 1 b;h 0 0 9 3 w;l 0 -9 0 10 1.500 k', 'o -4 0 4 2.500 y;r 0 -1 10 2.500 y;r 6 0 2 5 y;c -4 0 1.500 b',
  'h 0 2 5 2 y;r -6 2 12 2 k;c 0 6 1.800 r', 'r -8 -8 16 16 w;r -8 -8 16 5 r;r -5 0 4 4 k', 'r -9 -7 18 14 y;l -3 -7 -3 7 1 k;l 3 -7 3 7 1 k;c 5 3 2 r', 'h 0 1 7 0 w;t 0 -3 6 w;c -2 2 1 k;c 2 2 1 k', 'r -3 -9 6 11 b;q -3 1 7 0 r;r -3 -9 6 3 y',
  'c 0 0 8 w;o 0 0 8 1.500 k;l 0 0 -5 0 2 r;l 0 0 0 5 2 b', 'c 0 0 8 y;c 3 -2 6 b;c -4 3 1.200 o', 'c 0 0 8 r;c -2.500 0 1.500 k;c 2.500 0 1.500 k;o 0 0 5.500 1 k', 'r -6 -8 12 16 b;c 0 -2 3 w;t 0 5 3 y', 'r -7 -9 14 18 w;l -5 -5 5 -5 1.500 k;l -5 -1 5 -1 1.500 k;l -5 3 1 3 1.500 r',
  'h -2 1 6 0 s;r -2 -3 11 4 s;c -2 1 2 k', 'r -5 -5 10 13 b;r -6 -8 12 3 k;l -3 0 3 0 1.500 w;l -2 3 4 3 1.500 w', 'r -5 1 10 4 y;t -4 -1 3 y;t 0 -2 4 y;t 4 -1 3 y', 'h -3 2 6 2 s;h 4 2 5 2 w;r -9 2 18 3 s', 'r -9 -5 18 10 r;c -9 0 2 w;c 9 0 2 w;l -3 0 4 0 2 w;l 4 0 1 -3 2 w'
];
/* ---- everybody who flies: a few plain shapes each. r is half its size, fl the wing (-1 to 1), s how it feels 0 to 3 ---- */
function eyes(x, y, r, s, blink, both) { const e = (u) => { if (blink) { line(u - r, y, u + r, y, r * .5, INK); return; } disc(u, y, r, WHT); g.lineWidth = r * .22; g.strokeStyle = INK; g.stroke(); disc(u + r * .3, y + (s > 1 ? .1 : 0) * r, r * .48, INK); if (s > 1) { g.save(); g.translate(u, y - r * .75); g.rotate(s > 2 ? .5 : .28); box(-r * 1.15, -r * .28, r * 2.3, r * .5, INK); g.restore(); } }; e(x); if (both) e(x + both); }
const crown = (x, y, r) => { poly([x - r, y, x - r, y - r * 1.1, x - r * .45, y - r * .5, x, y - r * 1.3, x + r * .45, y - r * .5, x + r, y - r * 1.1, x + r, y], YEL); g.lineWidth = r * .14; g.strokeStyle = INK; g.stroke(); };
const wing = (x, y, r, fl, c) => { g.save(); g.translate(x, y); g.scale(1, fl); poly([-r * .5, 0, r * .5, 0, -r * .35, -r * 1.25], c); g.restore(); };
const KCOL = { stork: RED, swift: BLU, sparrow: ORA, pigeon: GRY, broom: YEL, geese: BLU, balloon: PNK, carpet: RED, cloud: '#a9bdd2', paper: GRN, umbrella: BLU, moth: '#a98a5a', owl: '#8a5a3a', rooster: RED, kite: YEL, zep: GRN };
const DRAW = {
  stork(r, fl, s, b, sit) { if (sit) { g.translate(0, -r * .42); for (const x of [-.18, .14]) { line(x * r, r * .6, x * r, r * 1.16, r * .09, RED); line(x * r, r * 1.16, (x + .2) * r, r * 1.16, r * .09, RED); } } else { line(-r * .7, r * .1, -r * 1.35, r * .35, r * .09, RED); line(-r * .6, r * .2, -r * 1.25, r * .5, r * .09, RED); } wing(-r * .1, -r * .05, r * .95, fl * .8, INK); half(0, 0, r * .72, 0, WHT); g.lineWidth = r * .07; g.strokeStyle = INK; g.stroke(); quart(-r * .72, 0, r * .55, Math.PI * .5, INK); line(r * .5, r * .02, r * .82, -r * .5, r * .32, INK); disc(r * .85, -r * .6, r * .35, INK); disc(r * .85, -r * .6, r * .28, WHT); line(r * .48, r * .07, r * .82, -r * .5, r * .19, WHT); poly([r * 1.05, -r * .72, r * 1.85, -r * .45, r * 1.05, -r * .42], RED); eyes(r * .88, -r * .65, r * .13, s, b); wing(-r * .05, 0, r * .8, fl, INK); },
  swift(r, fl, s, b) { poly([-r * 1.3, -r * .28, r * .9, -r * .05, -r * 1.3, r * .3, -r * .75, 0], INK); wing(-r * .2, 0, r * 1.1, fl, BLU); wing(-r * .2, 0, r * 1.0, -fl * .6, BLU); disc(r * .62, -r * .05, r * .38, BLU); poly([r * .92, -r * .18, r * 1.4, 0, r * .92, r * .12], YEL); eyes(r * .7, -r * .12, r * .15, s, b); crown(r * .55, -r * .38, r * .27); },
  sparrow(r, fl, s, b) { r *= .8; poly([-r * .5, 0, -r * 1.35, -r * .35, -r * 1.2, r * .15], INK); disc(0, 0, r * .68, ORA); half(0, 0, r * .68, 0, WHT); wing(-r * .15, -r * .05, r * .8, fl, INK); poly([r * .6, -r * .22, r * 1.05, -r * .02, r * .6, r * .12], YEL); eyes(r * .35, -r * .2, r * .17, s, b); },
  pigeon(r, fl, s, b) { poly([-r * .6, r * .05, -r * 1.35, r * .1, -r * 1.2, r * .45], '#5b5a60'); g.save(); g.scale(1.15, .85); disc(0, r * .05, r * .75, GRY); g.restore(); disc(r * .72, -r * .42, r * .36, '#5f8a7a'); wing(-r * .1, 0, r * .85, fl * .7, '#5b5a60'); poly([r * 1.02, -r * .5, r * 1.35, -r * .32, r * 1.02, -r * .25], YEL); eyes(r * .78, -r * .48, r * .16, s, b); if (!b) ring(r * .8, -r * .48, r * .25, r * .06, INK); },
  broom(r, fl, s, b) { line(-r * .5, r * .12, r * 1.6, -r * .3, r * .15, '#8a5a3a'); g.save(); g.rotate(fl * .06); poly([-r * .35, r * .1, -r * 1.55, -r * .4, -r * 1.55, r * .75], YEL); for (let i = -1; i < 3; i++) line(-r * .5, r * .12, -r * 1.5, r * (.02 + i * .24), r * .05, INK); box(-r * .55, -r * .08, r * .2, r * .42, RED); g.restore(); eyes(r * .35, -r * .3, r * .17, s, b, r * .36); },
  geese(r, fl, s, b) { for (let i = 4; i >= 0; i--) { const x = [.75, .1, .02, -.62, -.72][i] * r, y = [-.02, -.5, .5, -.88, .92][i] * r, q = r * .42, f = Math.sin(Math.asin(clamp(fl, -1, 1)) + i * .7); half(x, y, q * .75, 0, WHT); g.lineWidth = q * .1; g.strokeStyle = INK; g.stroke(); wing(x - q * .1, y, q * .9, f, BLU); line(x + q * .5, y, x + q * 1.1, y - q * .3, q * .22, INK); disc(x + q * 1.15, y - q * .34, q * .26, INK); poly([x + q * 1.35, y - q * .48, x + q * 1.8, y - q * .28, x + q * 1.35, y - q * .18], ORA); if (!i) eyes(x + q * 1.18, y - q * .42, q * .15, s, b); } },
  balloon(r, fl, s, b) { line(0, r * .7, -r * .3 + fl * r * .08, r * 1.45, r * .06, INK); tri(0, r * .78, r * .18, PNK); disc(0, -r * .1, r * .85, PNK); half(0, -r * .1, r * .85, Math.PI * .5, '#e08a86'); eyes(r * .1, -r * .2, r * .15, s, b, r * .42); },
  carpet(r, fl, s, b) { g.beginPath(); for (let i = 0; i <= 12; i++) { const x = (i / 6 - 1) * r * 1.35, y = Math.sin(i * .55 + fl * 1.4) * r * .16; i ? g.lineTo(x, y - r * .22) : g.moveTo(x, y - r * .22); } for (let i = 12; i >= 0; i--) g.lineTo((i / 6 - 1) * r * 1.35, Math.sin(i * .55 + fl * 1.4) * r * .16 + r * .28); g.closePath(); g.fillStyle = RED; g.fill(); for (const x of [-1.1, -.62, .1]) { const y = Math.sin((x / 1.35 + 1) * 3.3 + fl * 1.4) * r * .16; mark(x < -1 ? 2 : x < -.3 ? 1 : 2, x * r, y + r * .03, r * .15, x < -1 ? YEL : x < -.3 ? BLU : YEL); } for (const x of [-1.42, 1.38]) for (let j = 0; j < 4; j++) box(x * r - r * .04, -r * .18 + j * r * .13 + Math.sin((x > 0 ? 6.6 : 0) + fl * 1.4) * r * .16, r * .12, r * .06, YEL); eyes(r * .62, -r * .2, r * .18, s, b, r * .38); },
  cloud(r, fl, s, b) { const c = '#a9bdd2'; disc(-r * .6, r * .15, r * .5, c); disc(r * .62, r * .15, r * .5, c); disc(0, -r * .2 + fl * r * .04, r * .72, c); box(-r * .62, r * .15, r * 1.25, r * .5, c); eyes(-r * .1, -r * .1, r * .16, 0, b, r * .45); g.beginPath(); g.arc(r * .12, r * .15, r * .14, .2, 2.9); g.lineWidth = r * .07; g.strokeStyle = INK; g.stroke(); for (let i = -1; i < 2; i++) line(i * r * .45, r * .78, i * r * .45 - r * .08, r * (1 + .1 * fl), r * .08, BLU); },
  paper(r, fl, s, b) { poly([r * 1.45, -r * .05, -r * 1.2, -r * .75, -r * .6, r * .05], WHT); g.lineWidth = r * .07; g.strokeStyle = INK; g.stroke(); poly([r * 1.45, -r * .05, -r * .6, r * .05, -r * .75, r * .7], GRN); g.stroke(); poly([r * 1.45, -r * .05, -r * .6, r * .05, -r * 1.1, r * .22], '#d8d2c0'); g.stroke(); eyes(r * .1, -r * .16, r * .14, s, b, r * .32); },
  umbrella(r, fl, s, b) { half(0, 0, r * 1.05, Math.PI, BLU); quart(0, 0, r * 1.05, Math.PI * 1.5, YEL); for (const x of [-.7, 0, .7]) half(x * r, 0, r * .35, Math.PI, INK), half(x * r, r * .02, r * .33, Math.PI, PAP); line(0, -r * 1.2, 0, r * .85, r * .1, INK); g.beginPath(); g.arc(r * .2, r * .85, r * .2, 0, Math.PI); g.lineWidth = r * .1; g.stroke(); eyes(-r * .3, -r * .5, r * .17, s, b, r * .55); },
  moth(r, fl, s, b) { for (const d of [-1, 1]) { g.save(); g.scale(1, d); g.translate(-r * .1, 0); g.scale(1, .55 + .45 * Math.abs(fl)); poly([r * .25, 0, -r * .15, -r * 1.05, -r * .95, -r * .7, -r * .5, 0], '#c9ab74'); disc(-r * .4, -r * .55, r * .2, INK); disc(-r * .4, -r * .55, r * .09, YEL); g.restore(); } g.save(); g.scale(1.5, .7); disc(0, 0, r * .4, '#6d5535'); g.restore(); line(r * .5, -r * .1, r * .95, -r * .5, r * .06, INK); line(r * .5, r * .1, r * .95, r * .3, r * .06, INK); eyes(r * .42, -r * .12, r * .17, s, b); },
  owl(r, fl, s, b) { wing(-r * .55, r * .05, r * .95, fl * .8, INK); wing(r * .55, r * .05, r * .95, fl * .8, INK); rbox(-r * .62, -r * .7, r * 1.24, r * 1.4, r * .55, '#8a5a3a'); tri(-r * .42, -r * .7, r * .26, '#8a5a3a'); tri(r * .42, -r * .7, r * .26, '#8a5a3a'); half(0, r * .15, r * .42, 0, YEL); disc(-r * .27, -r * .28, r * .31, YEL); disc(r * .27, -r * .28, r * .31, YEL); eyes(-r * .27, -r * .28, r * .22, s, b, r * .54); tri(0, -r * .02, -r * .16, RED); },
  rooster(r, fl, s, b) { quart(-r * .3, r * .1, r * 1.05, Math.PI, GRN); quart(-r * .35, r * .1, r * .7, Math.PI, YEL); half(0, 0, r * .75, 0, RED); wing(-r * .05, r * .05, r * .8, fl * .8, INK); poly([r * .15, 0, r * .75, 0, r * .95, -r * .7, r * .5, -r * .75], RED); disc(r * .72, -r * .75, r * .32, WHT); for (let i = 0; i < 3; i++) disc(r * (.52 + i * .19), -r * 1.1 + (i !== 1 ? r * .06 : 0), r * .15, RED); poly([r, -r * .9, r * 1.4, -r * .7, r, -r * .58], YEL); disc(r * .98, -r * .42, r * .13, RED); eyes(r * .77, -r * .8, r * .14, s, b); },
  kite(r, fl, s, b) { for (let i = 1; i < 5; i++) { const x = -r * (.6 + i * .24), y = r * (.55 + i * .16) + Math.sin(i * 1.4 + fl * 2) * r * .1; tri(x, y, r * .13, [RED, BLU, INK, RED][i - 1]); } g.save(); g.rotate(.5 + fl * .08); poly([0, -r * 1.05, r * .75, 0, 0, r * 1.1, -r * .75, 0], YEL); poly([0, -r * 1.05, r * .75, 0, 0, 0], RED); poly([0, r * 1.1, -r * .75, 0, 0, 0], BLU); g.restore(); eyes(-r * .08, -r * .1, r * .16, s, b, r * .36); },
  zep(r, fl, s, b) { poly([-r * 1.0, 0, -r * 1.7, -r * .5, -r * 1.7, r * .5], RED); g.save(); g.scale(1.75, .8); disc(0, 0, r * .8, GRN); half(0, 0, r * .8, 0, '#336a4c'); g.restore(); box(-r * .4, r * .58, r * .85, r * .3, INK); for (let i = 0; i < 3; i++) box(-r * .3 + i * r * .25, r * .64, r * .15, r * .13, YEL); line(-r * .55, r * .72, -r * .55, r * .72 + fl * r * .28, r * .08, INK); eyes(r * .55, -r * .12, r * .19, s, b, r * .42); crown(r * .3, -r * .58, r * .3); }
};
const SIZE = { sparrow: .95, geese: 1.12, zep: 1.02, cloud: 1, stork: 1 };
function flyer(k, x, y, r, dir, t, s, o) { /* o: tilt, blink, still */
  o = o || {}; g.save(); g.translate(x, y); if (o.tilt) g.rotate(o.tilt * (dir < 0 ? -1 : 1)); g.scale(dir < 0 ? -1 : 1, 1); if (o.sq) g.scale(1 + o.sq, 1 - o.sq); const hz = { sparrow: 5, swift: 4, moth: 4.5, stork: 1.9, geese: 1.7, owl: 1.4, pigeon: 2, rooster: 3.2 }[k] || .9;
  DRAW[k](r * (SIZE[k] || 1) * .82, o.still ? -.35 : Math.sin(t * TAU * hz), s, o.blink, o.still); if (o.soot) { g.globalAlpha = .4; disc(-r * .2, -r * .1, r * .3, INK); disc(r * .3, r * .1, r * .2, INK); g.globalAlpha = 1; } g.restore();
}

/* ---- sound, all made here ---- */
let AC = null, OUT = null, MUS = null, nextBeat = 0, beat = 0;
function wake() { if (B.mute) return; try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); OUT = AC.createGain(); OUT.gain.value = .55; const c = AC.createDynamicsCompressor(); OUT.connect(c); c.connect(AC.destination); MUS = AC.createGain(); MUS.gain.value = .5; MUS.connect(OUT); } if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } }
const live = () => AC && !B.mute && AC.state === 'running';
function tone(f, d, v, type, at, to, dest) { if (!live()) return; const t = AC.currentTime + (at || 0), o = AC.createOscillator(), a = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(dest || OUT); o.start(t); o.stop(t + d + .03); }
let NOISE = null;
function puff(d, v, f, at, q, to) { if (!live()) return; if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const x = NOISE.getChannelData(0); let s = 1; for (let i = 0; i < x.length; i++) { s = s * 16807 % 2147483647; x[i] = s / 1073741824 - 1; } } const t = AC.currentTime + (at || 0), n = AC.createBufferSource(), b = AC.createBiquadFilter(), a = AC.createGain(); n.buffer = NOISE; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q || 1; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b); b.connect(a); a.connect(OUT); n.start(t, .1, d + .05); }
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28], KEYS = [262, 294, 233, 220, 277, 196, 247], hz = (n, tw) => KEYS[tw] * 2 ** (n / 12);
const SND = {
  open: () => { tone(620, .09, .16, 'triangle'); tone(930, .12, .1, 'triangle', .05); }, promise: () => tone(520, .12, .13, 'triangle'), shut: () => tone(420, .12, .12, 'triangle', 0, 300), late: () => { tone(700, .1, .1, 'square', 0, 500); tone(650, .12, .08, 'square', .1, 420); }, hi: () => tone(880, .07, .07, 'sine', 0, 1100), dark: () => puff(.15, .2, 500),
  off: () => puff(.25, .16, 700, 0, 1.2, 1600), sail: () => { puff(.35, .2, 900, 0, 1, 2600); tone(1175, .16, .06, 'sine', .03); }, wake: () => { tone(500, .08, .1, 'square'); tone(760, .1, .08, 'square', .09); }, told: () => tone(440, .14, .12, 'triangle', 0, 660),
  land: (n, tw) => { const i = Math.min(n - 1, 12); tone(hz(SCALE[Math.max(0, i)], tw) * 1, .55, .24, 'triangle'); tone(hz(SCALE[Math.max(0, i)], tw) * 2, .3, .08, 'sine', .01); if (n > 4) tone(hz(SCALE[Math.max(0, i - 2)], tw), .5, .1, 'triangle', .03); if (n % 5 === 0) for (let k = 0; k < 4; k++) tone(hz(SCALE[Math.min(12, i - 2 + k)], tw) * 2, .35, .08, 'triangle', .1 + k * .07); },
  cold: () => { tone(200, .25, .16, 'triangle', 0, 150); puff(.2, .16, 900, .05); }, wrong: () => { tone(330, .12, .12, 'square', 0, 280); tone(280, .2, .11, 'square', .13, 210); puff(.2, .14, 1200, .1); }, knot: () => { puff(.4, .35, 500, 0, .7); for (let i = 0; i < 4; i++) tone(500 - i * 60, .1, .11, 'sawtooth', i * .08, 330); }, lost: () => { tone(300, .5, .15, 'sawtooth', 0, 130); puff(.3, .2, 700, .2); }, missed: () => puff(.3, .2, 1500, 0, 1, 500), soot: () => puff(.4, .3, 300), nap: () => tone(180, .6, .08, 'sine', 0, 140), bolt: () => puff(.4, .22, 700, 0, 1, 2800),
  bell: i => { tone([784, 988, 659][i % 3], .9, .12, 'sine'); tone([784, 988, 659][i % 3] * 2.76, .5, .04, 'sine'); }, vane: () => { puff(.7, .22, 500, 0, 1.5, 1500); tone(1400, .08, .05, 'square', 0, 900); }, bang: () => { puff(.6, .4, 220, 0, .6); for (let i = 0; i < 6; i++) puff(.08, .12, 2500, .15 + i * .07, 3); }, fuse: () => puff(.8, .1, 4000, 0, 2),
  pour: () => { for (let i = 0; i < 4; i++) tone(500 + i * 90, .09, .08, 'sine', i * .07); }, tap: () => tone(560, .06, .1, 'triangle'), stamp: i => { puff(.12, .3, 240 + i * 60); tone([392, 494, 587][i], .4, .16, 'triangle', .02); }, fin: tw => { [0, 4, 7, 12, 16].forEach((n, i) => tone(hz(n, tw), .8, .13, 'triangle', i * .1)); }, dry: () => { [7, 5, 3, 0].forEach((n, i) => tone(196 * 2 ** (n / 12), .4, .13, 'triangle', i * .17)); }, find: () => [0, 7, 12, 19].forEach((n, i) => tone(523 * 2 ** (n / 12), .3, .1, 'sine', i * .08)), clink: () => { tone(2100, .5, .1, 'sine'); tone(3170, .35, .05, 'sine'); }
};
/* a small tune that never gets in the way */
const TUNES = [[0, -1, 7, -1, 4, -1, 9, 7], [0, 4, -1, 7, -1, 2, -1, 4], [0, 7, 4, -1, 0, 7, 9, -1], [0, -1, -1, 7, -1, -1, 2, -1], [0, 7, 12, 7, 4, 9, 7, -1], [0, -1, 3, -1, 7, -1, 10, -1], [0, 4, 7, 9, 12, 9, 7, 4]], BASS = [0, 0, -5, -3];
function music(tw) { if (!live()) return; const t = AC.currentTime; if (nextBeat < t - .5) nextBeat = t + .05; while (nextBeat < t + .15) { const at = nextBeat - t, bar = (beat >> 3) % 4, n = TUNES[tw][beat % 8]; if (beat % 8 === 0) tone(hz(BASS[bar], tw) / 2, .9, .13, 'triangle', at, 0, MUS); if (n >= 0 && (beat * 7 + bar) % 11) tone(hz(n + BASS[bar], tw), .28, .055, 'sine', at, 0, MUS); if (beat % 4 === 2) tone(hz(BASS[bar] + 7, tw), .16, .03, 'triangle', at, 0, MUS); beat++; nextBeat += tw === 3 ? .33 : tw === 5 ? .3 : .25; } }

/* ---- where everything goes ---- */
let W = 1, H = 1, PR = 1, TOP = 0, BOT = 0, U = 1, WIDE = false, SX = 1, SY = 1, OX = 0, OY = 0, R = 20, BG = null, GEO = [], bgKey = '', slow = 0;
const X = x => OX + x * SX, Y = y => OY + y * SY;
const THEME = [
  { p: PAP, i: INK, b: '#e0d3b9', big: ['#f0c9b0', '#e9d9a8', '#c9d3dc'], sky: '#d9cbb0' },
  { p: '#e4ebe6', i: INK, b: '#c9d6d1', big: ['#b9d0dc', '#f0dba4', '#d4dfcf'], sky: '#c3d0cb' },
  { p: '#f4ead2', i: INK, b: '#e4d5b0', big: ['#f3cf74', '#efc0ac', '#e2dcc4'], sky: '#dccda8' },
  { p: '#e6e4df', i: INK, b: '#d0cdc6', big: ['#d6d6d4', '#dcd2c6', '#cdd2d6'], sky: '#cbc8c1' },
  { p: '#dfe9ee', i: INK, b: '#c2d3dc', big: ['#b5d0e0', '#f3d9a0', '#eebfb0'], sky: '#bccdd6' },
  { p: '#1b2036', i: PAP, b: '#303857', big: ['#28304d', '#3a3355', '#22405a'], sky: '#121629' },
  { p: '#f3dfc6', i: INK, b: '#e2c6a4', big: ['#f0a98f', '#f4cb63', '#a9bfda'], sky: '#d9b994' }
];
const VANE = { row: [1.4, 7.6], cross: [5, 8.3], well: [1.6, 7.6], pond: [5, 8.8], line: [6, 6.5], loom: [4.35, 7.9], ring: [5, 4.7], fan: [3.35, 8.1] };
function measure() {
  const p = getComputedStyle(document.getElementById('probe')); TOP = parseFloat(p.paddingTop) || 0; BOT = parseFloat(p.paddingBottom) || 0; W = Page.innerWidth; H = Page.innerHeight; WIDE = W > H * 1.05;
  PR = Math.min(2, window.devicePixelRatio || 1) * (slow > 1 ? .7 : 1); cv.width = Math.round(W * PR); cv.height = Math.round(H * PR); U = WIDE ? clamp((H - TOP - BOT) / 700, .72, 1.9) : clamp(Math.min(W / 390, (H - TOP - BOT) / 660), .74, 1.7); document.getElementById('snd').style.top = Math.max(TOP, TOP + 28 * U - 22) + 'px';
  const mx = WIDE ? Math.max(20, W * .05) : W * .025; OX = mx; SX = (W - 2 * mx) / 10; OY = TOP + 56 * U; SY = (H - BOT - 52 - (WIDE && H > 600 ? 74 * U : 0) - OY) / 10.1; R = clamp(Math.min(SX * .62, SY * .68), 13, 46); BG = null; bgKey = '';
}
/* the ways, in points on the screen */
function lay(M) {
  GEO = M.ways.map(w => {
    const p = w.pts.map(([x, y]) => [X(x), Y(y)]), out = [];
    if (w.bend) for (let j = 0; j <= 24; j++) { const t = j / 24; out.push([0, 1].map(d => (1 - t) ** 2 * p[0][d] + 2 * t * (1 - t) * p[1][d] + t * t * p[2][d])); }
    else { out.push(p[0]); for (let j = 1; j < p.length - 1; j++) { const [a, b, c] = [p[j - 1], p[j], p[j + 1]], d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(d1 * .5, d2 * .5, R * 2.6), s = [b[0] + (a[0] - b[0]) * r / d1, b[1] + (a[1] - b[1]) * r / d1], e = [b[0] + (c[0] - b[0]) * r / d2, b[1] + (c[1] - b[1]) * r / d2]; for (let k = 0; k <= 10; k++) { const t = k / 10; out.push([0, 1].map(d => (1 - t) ** 2 * s[d] + 2 * t * (1 - t) * b[d] + t * t * e[d])); } } out.push(p[p.length - 1]); }
    let L = 0; const c = [0]; for (let j = 1; j < out.length; j++) { L += Math.hypot(out[j][0] - out[j - 1][0], out[j][1] - out[j - 1][1]); c.push(L); } return { p: out, c, L };
  });
}
function on(i, f) { const G = GEO[i], d = clamp(f, 0, 1) * G.L; let j = 1; while (j < G.c.length - 1 && G.c[j] < d) j++; const a = G.p[j - 1], b = G.p[j], s = G.c[j] - G.c[j - 1] || 1, t = (d - G.c[j - 1]) / s; return { x: mixn(a[0], b[0], t), y: mixn(a[1], b[1], t), dx: (b[0] - a[0]) / s, dy: (b[1] - a[1]) / s }; }
function trace(i, f0, f1) { const G = GEO[i], a = on(i, f0), b = on(i, f1); g.beginPath(); g.moveTo(a.x, a.y); for (let j = 0; j < G.p.length; j++) if (G.c[j] > f0 * G.L && G.c[j] < f1 * G.L) g.lineTo(G.p[j][0], G.p[j][1]); g.lineTo(b.x, b.y); }
const NODE = (M, n) => [X(M.at[n][0]), Y(M.at[n][1])];
const lampAt = (M, n) => { if (n[0] !== 'q') return NODE(M, n); const [x, y] = perchAt(M, n); return [x + R * 1.5, y - R * .75]; };
const perchAt = (M, n) => { const [x, y] = NODE(M, n); return [x, y + R * .75]; };
/* a house under every perch, standing on the ground far below */
function house(M, n, i, T, tw) {
  const [x, y] = perchAt(M, n), w = R * 2.1, bot = H + 4, night = tw === 5, wall = ['#fffaf0', '#e9d6ab', '#d3dde2'][i % 3], w2 = night ? ['#4a5279', '#5b4f78', '#3d5f78'][i % 3] : wall;
  if (M.pegs) { box(x - R * .1, y, R * .2, bot - y, T.i); mark(i, x, y + R * 1.7, R * .62); g.lineWidth = 2; return; }
  if (n[0] === 'q') { box(x - R * .55, y + R * .5, R * 1.1, bot - y, w2); box(x, y + R * .5, R * .55, bot - y, 'rgba(0,0,0,.1)'); g.save(); g.translate(x, y); g.scale(1, .72); half(0, 0, R * 1.75, 0, MARKC[i % 3]); g.restore(); g.save(); g.translate(x, y); g.scale(1, .24); disc(0, 0, R * 1.75, '#7fb4cf'); disc(-R * .3, R * .3, R * .8, '#a5cfe2'); g.restore(); mark(i, x, y + R * .62, R * .36, WHT); return; }
  const by = y + R * .55; box(x - w * .72, by + R * .9, w * 1.44, bot - by, w2); box(x + w * .1, by + R * .9, w * .62, bot - by, 'rgba(0,0,0,.09)');
  if (i % 3 === 0) { half(x, by + R * .95, w * .72, Math.PI, RED); } else if (i % 3 === 1) poly([x - w * .82, by + R * .95, x, by - R * .1, x + w * .82, by + R * .95], BLU); else { box(x - w * .72, by + R * .15, w * 1.44, R * .85, YEL); box(x + w * .1, by + R * .15, w * .62, R * .85, 'rgba(0,0,0,.09)'); }
  box(x - R * .5, y, R, R * 1.05, INK); box(x - R * .64, y - R * .06, R * 1.28, R * .24, T.i === INK ? INK : '#59618a'); 
  mark(i, x, by + R * 1.75, R * .4); for (let k = 0; k < 9; k++) { const yy = by + R * (2.6 + k * .95); if (yy > H) break; for (const d of [-1, 1]) box(x + d * w * .36 - R * .2, yy, R * .4, R * .5, (k * 3 + i + d) % 4 ? (night ? YEL : INK) : (night ? '#2b3152' : '#c6b48f')); }
}
function bake(M, tw, k) {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const old = g; g = c.getContext('2d'); g.scale(PR, PR); const T = THEME[tw], rr = rng(tw * 77 + k * 13 + M.id.length); box(0, 0, W, H, T.p);
  /* the poster behind it all */
  const D = Math.max(W, H * .8), S0 = Math.min(W, H), o = tw + k;
  disc(W * (.2 + (o % 3) * .28), H * .36, S0 * .36, T.big[0]); g.save(); g.translate(W * (.86 - (o % 2) * .7), H * .74); g.rotate((o % 4) * Math.PI / 2); half(0, 0, S0 * .4, 0, T.big[1]); g.restore(); quart(o % 2 ? 0 : W, 0, D * .34, o % 2 ? 0 : Math.PI / 2, T.big[2]); poly([W * .5, H * .16, W * .5 + S0 * .3, H * .62, W * .5 - S0 * .3, H * .62], T.big[2]); if (WIDE) { ring(W * .84, H * .32, S0 * .2, S0 * .05, T.big[1]); disc(W * .1, H * .66, S0 * .13, T.big[2]); }
  for (let i = 0; i < 5; i++) box(W * rr(), H * (.1 + .6 * rr()), S0 * .2, 3 * U, T.b);
  if (tw === 5) for (let i = 0; i < 46; i++) { const x = W * rr(), y = H * .75 * rr(); i % 6 ? disc(x, y, 1 + rr() * 1.3, '#8b93b8') : tri(x, y, 3.5 * U, YEL); }
  /* far roofs */
  let x = -20; while (x < W + 20) { const w = (34 + rr() * 58) * U * (WIDE ? 1.25 : 1), h = (BOT + 46) + (30 + rr() * 90) * U, y = H - h, q = rr() * 4 | 0; box(x, y, w, h + 4, T.sky); if (q === 0) half(x + w / 2, y + 1, w / 2, Math.PI, T.sky); else if (q === 1) poly([x, y + 1, x + w / 2, y - w * .5, x + w, y + 1], T.sky); else if (q === 2) quart(x + w, y + 1, w, Math.PI, T.sky); else box(x + w * .6, y - 14 * U, w * .2, 16 * U, T.sky); x += w + (rr() < .3 ? 10 * U : 0); }
  M.perches.forEach((n, i) => house(M, n, i, T, tw));
  if (M.pegs) { const [a, y] = perchAt(M, 'p1'); line(0, y + 2, W, y + 2, 3 * U, T.i); for (let i = 0, q = a - R * 3; q < W; i++, q += R * 1.35) if (M.perches.every(n => Math.abs(perchAt(M, n)[0] - q) > R * 1.2)) { const c = [BLU, RED, YEL, WHT, GRN][i % 5]; i % 2 ? box(q - R * .4, y, R * .8, R * 1.1, c) : poly([q - R * .4, y, q + R * .4, y, q + R * .5, y + R * .9, q + R * .1, y + R * .5, q - R * .5, y + R * .9], c); } }
  /* the ways, a band and a thin line */
  g.lineCap = 'round'; g.lineJoin = 'round'; for (const w of M.ways) { if (w.b === 'o' && M.pegs) continue; trace(w.i, 0, 1); g.lineWidth = R * 1.15; g.strokeStyle = T.b; g.stroke(); } for (const w of M.ways) { trace(w.i, 0, 1); g.lineWidth = 1.6 * U; g.strokeStyle = tw === 5 ? '#59618a' : '#9a8d74'; g.setLineDash([2 * U, 7 * U]); g.stroke(); g.setLineDash([]); }
  /* paper */
  g.globalAlpha = .05; for (let i = 0; i < W * H / 420; i++) box(rr() * W, rr() * H, 1 + rr() * 1.5, 1, i % 2 ? INK : WHT); g.globalAlpha = 1; g = old; return c;
}
/* ---- words ---- */
const font = (z, b) => { g.font = `${b ? '700' : '500'} ${z}px ${FONT}`; };
function text(s, x, y, z, c, al, b, max) { z = Math.max(13, z); font(z, b); if (max) { const w = g.measureText(s).width; if (w > max) font(z * max / w, b); } g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(s, x, y); }
function para(s, x, y, z, c, al, w, b, lh) { z = Math.max(13, z); font(z, b); const out = []; let l = ''; for (const q of s.split(' ')) { const t = l ? l + ' ' + q : q; if (g.measureText(t).width > w && l) { out.push(l); l = q; } else l = t; } out.push(l); g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = c; out.forEach((q, i) => g.fillText(q, x, y + i * z * (lh || 1.28))); return out.length * z * (lh || 1.28); }

/* ---- things that fly about for a moment ---- */
let bits = [], bub = [], V = {};
function burst(x, y, n, cs, sp, z) { if (CALM) n = Math.min(n, 4); for (let i = 0; i < n && bits.length < 160; i++) { const a = Math.random() * TAU, v = (.4 + Math.random()) * sp; bits.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v - sp * .4, k: i % 4, c: cs[i % cs.length], r: z * (.6 + Math.random() * .7), a: Math.random() * TAU, s: (Math.random() - .5) * 8, t: 0, d: .7 + Math.random() * .5 }); } }
const ringUp = (x, y, r, c, d) => bits.push({ x, y, k: 9, c, r, t: 0, d: d || .5 });
function speak(id, s, d, up) { bub = bub.filter(b => b.id !== id); bub.push({ id, s, up: up ? 1 : 0, t: 0, d: d || 1.7 }); if (bub.length > 3) bub.shift(); }

/* ---- the lamps ---- */
function lamp(x, y, st, t, T) { const r = Math.max(9, R * .44); disc(x, y, r + 3 * U, T.i); if (st === 'free') { disc(x, y, r, WHT); ring(x, y, r * .5, r * .28, T.i === INK ? INK : '#1b2036'); } else if (st === 'open') { disc(x, y, r, '#58b368'); poly([x, y - r * .62, x + r * .6, y + r * .1, x - r * .6, y + r * .1], WHT); box(x - r * .17, y, r * .34, r * .6, WHT); } else if (st === 'full') { disc(x, y, r, YEL); box(x - r * .16, y - r * .66, r * .32, r * .8, INK); disc(x, y + r * .46, r * .19, INK); } else if (st === 'wait') { disc(x, y, r, WHT); half(x, y, r, Math.PI, YEL); box(x - r, y - r * .1, r * 2, r * .2, INK); } else { disc(x, y, r, RED); box(x - r * .62, y - r * .17, r * 1.24, r * .34, WHT); } }
const LCOL = ['#58b368', YEL, ORA, RED];
function clockOf(f, x, y, r) { const w = clamp(f.w, 0, LATE[3]); if (w < 2.5) return; const L = lvl(f), p = L > 2 ? 1 + .12 * Math.sin(now * 9) : 1; r *= p; disc(x, y, r + 2 * U, INK); disc(x, y, r, WHT); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * w / LATE[3]); g.closePath(); g.fillStyle = L ? LCOL[L] : '#cdbf9f'; g.fill(); }
function where(S, f) {
  if (f.st === 'edge') { const q = on(f.r[0], 0), a = on(f.r[0], .3), ix = clamp(q.x, R * .5, W - R * .5), iy = Math.max(q.y, TOP + 50 * U); return { x: ix, y: iy, d: Math.sign(a.x - q.x) || 1, tilt: 0 }; }
  const w = S.M.ways[f.r[f.i]], p = on(w.i, f.p / w.len);
  if (f.st === 'perch') { const [x, y] = perchAt(S.M, f.to); return { x, y: y - R * .62, d: 0, tilt: 0 }; }
  if (f.st === 'hold') { const a = f.hold * 2.6 + f.id, k = Math.min(1, f.hold * 2) * R * .5; return { x: p.x - p.dx * R * .7 + Math.cos(a) * k, y: p.y - p.dy * R * .7 + Math.sin(a) * k * .7, d: -Math.sin(a) * k > .4 ? 1 : -1, tilt: 0 }; }
  const b = w.b === f.to && !f.done ? -R * .62 * clamp((f.p / w.len - .5) * 2, 0, 1) + R * .75 * clamp((f.p / w.len - .5) * 2, 0, 1) : 0; return { x: p.x, y: p.y + b, d: Math.abs(p.dx) > .25 ? Math.sign(p.dx) : 0, tilt: clamp(p.dy, -1, 1) * .55 };
}
const hidden = (S, f) => S.rule === 'fog' && f.st !== 'gone' && (f.st === 'edge' || (f.i === 0 && f.st === 'fly' && f.p / S.M.ways[f.r[0]].len < .62));
function zoneSpot(M, z) { let x = 0, y = 0, n = 0; for (const w of M.ways) for (const q of w.zs) if (q.n === z && w.a[0] !== 'e' && w.b !== 'o') { const p = on(w.i, q.r < 1 ? q.r * .8 : .5); x += p.x; y += p.y; n++; } return n ? [x / n, y / n] : [W / 2, H / 2]; }

/* ---- the sky while it is played ---- */
function drawSky(S, dt) {
  const M = S.M, tw = S.sh.tw, T = THEME[tw], key = M.id + tw + W + 'x' + H + S.sh.i; if (key !== bgKey) { lay(M); BG = bake(M, tw, S.sh.i % 7); bgKey = key; V = {}; } g.drawImage(BG, 0, 0, W, H);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (S.rule === 'wind') { g.globalAlpha = .55; for (let i = 0; i < (WIDE ? 26 : 13); i++) { const sp = 60 + i * 13 % 50, x = ((i * 97.3 + now * sp * S.wind) % (W + 120) + W + 120) % (W + 120) - 60, y = TOP + 60 + (i * 61.7) % (H * .72), l = 26 + i * 7 % 30; line(x, y, x - l * S.wind, y, 2.4 * U, WHT); half(x, y - 4 * U, 4 * U, S.wind > 0 ? -Math.PI / 2 : Math.PI / 2, WHT); } g.globalAlpha = 1; }
  /* whose piece of sky it is */
  for (const f of S.fl) { if (f.i < 0 || f.st === 'gone' || hidden(S, f)) continue; const w = way(S, f), c = KCOL[f.k], n = nextWay(S, f); if (f.st === 'fly') { trace(w.i, f.p / w.len, 1); g.globalAlpha = .62; g.lineWidth = R * .62; g.strokeStyle = c; g.stroke(); g.globalAlpha = 1; } if (n && f.go === 1) { trace(n.i, 0, n.b === f.to && !f.done ? .8 : 1); g.globalAlpha = .62; g.lineWidth = R * .62; g.strokeStyle = c; g.stroke(); g.globalAlpha = .9; g.lineWidth = 3 * U; g.strokeStyle = WHT; g.setLineDash([5 * U, 12 * U]); g.lineDashOffset = -now * 60; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } else if (n && f.go === 2) { trace(n.i, 0, 1); g.lineWidth = 4 * U; g.strokeStyle = c; g.setLineDash([1, 11 * U]); g.lineDashOffset = -now * 20; g.stroke(); g.setLineDash([]); } }
  if (S.rk) { const [x, y] = zoneSpot(M, S.rk.z), q = S.rk.t / FUSE; if (!S.rk.on) { ring(x, y, R * 1.5, 4 * U, RED); g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 1.5, -Math.PI / 2, -Math.PI / 2 + TAU * q); g.closePath(); g.globalAlpha = .4; g.fillStyle = RED; g.fill(); g.globalAlpha = 1; const h = (1 - q) * (H - y); poly([x - R * .25, y + h, x, y + h - R * .7, x + R * .25, y + h], RED); box(x - R * .18, y + h, R * .36, R * .8, YEL); disc(x, y + h + R * .95, R * .16 + Math.sin(now * 40) * 2, ORA); } else { const k = clamp((S.rk.t - FUSE) / 2.5, 0, 1); g.globalAlpha = 1 - k * k; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = R * (1 + 1.9 * Math.sqrt(k)); mark(i % 3, x + Math.cos(a) * d, y + Math.sin(a) * d, R * .26); } g.globalAlpha = 1; box(x - R * .75, y - R * .14, R * 1.5, R * .28, RED); } }
  /* lamps */
  for (const n in M.at) if (n[0] === 'h' || n[0] === 'q') { const [x, y] = lampAt(M, n), f = S.fl.find(f => { const w = lampOf(S, f); return w && w.a === n; }), ws = M.ways.filter(w => w.a === n), w = f ? lampOf(S, f) : null; let st = 'free'; if (f && f.go === 1) st = 'open'; else if (f && f.go === 2) st = 'wait'; else if (w ? !zfree(S, f, w) : ws.every(w => w.zs.some(z => S.z[z.n]))) st = 'shut'; if (st === 'free' && f && barred(S, f)) st = 'full'; if (n[0] === 'q' && !f) continue; if (st === 'free' && f && standing(f)) { const p = (now * .9) % 1; ring(x, y, R * (.5 + p * .75), 3 * U, T.i); } lamp(x, y, st, 0, T); }
  if (S.rule === 'wind') { const [a, b] = VANE[M.id], x = X(a), y = Y(b), q = vaneA; box(x - 2 * U, y, 4 * U, R * 1.3, T.i); disc(x, y, R * 1.15, WHT); ring(x, y, R * 1.15, 3 * U, T.i); g.save(); g.translate(x, y); g.scale(q, 1); box(-R * .75, -R * .1, R * 1.2, R * .2, INK); poly([R * .85, 0, R * .3, -R * .4, R * .3, R * .4], RED); half(-R * .35, -R * .1, R * .36, Math.PI, YEL); disc(-R * .02, -R * .42, R * .2, RED); g.restore(); }
  /* who is coming next */
  const see = has(S, 'glass') ? 7 : 2.2; for (const e of M.edges) { const q = S.plan.slice(S.pi).find(q => q.e === e); if (!q || q.t - S.t > see || S.rule === 'fog') continue; const w = M.ways.find(w => w.a === e), o = on(w.i, 0), a = on(w.i, .4), d = Math.sign(a.x - o.x), top = Math.abs(a.x - o.x) < 5, x = top ? o.x + R * 1.5 : d > 0 ? R * .8 : W - R * .8, y = top ? TOP + 62 * U : o.y - R * 1.5; g.globalAlpha = .5 + .3 * Math.sin(now * 6); flyer(q.k, x, y, R * .5, d || 1, 0, 0, { still: 1 }); g.globalAlpha = 1; }
  /* everybody */
  const flags = flagged(S), order = S.fl.slice().sort((a, b) => (a.st === 'perch' ? 0 : 1) - (b.st === 'perch' ? 0 : 1)); for (const f of order) {
    const p = where(S, f); let v = V[f.id]; if (!v) v = V[f.id] = { x: p.x, y: p.y, d: p.d || 1, sq: 0, tilt: 0, s: 1 }; const k = 1 - Math.exp(-dt * 16), jump = Math.hypot(p.x - v.x, p.y - v.y) > R * 7; if (jump) { v.x = p.x; v.y = p.y; } v.x += (p.x - v.x) * k; v.y += (p.y - v.y) * k; v.tilt += ((p.tilt || 0) - v.tilt) * k; if (p.d) v.d = p.d; v.sq *= Math.exp(-dt * 7);
    if (hidden(S, f)) { if (f.st !== 'edge' || S.t > f.et) { const q = (now * 1.1 + f.id * .3) % 1; ring(v.x, v.y, R * (.3 + q * 1.1), 3 * U * (1 - q), T.i); half(v.x, v.y + R * .1, R * .34, Math.PI, YEL); box(v.x - R * .4, v.y + R * .1, R * .8, R * .12, INK); disc(v.x, v.y + R * .32, R * .1, RED); } continue; }
    if (tw === 5) { g.globalAlpha = .16; disc(v.x, v.y, R * 1.5, YEL); g.globalAlpha = 1; }
    if (aim === f.id) ring(v.x, v.y, R * 1.35, 3 * U, T.i);
    if (!f.done && f.st !== 'edge') { const hang = f.k === 'broom' || f.k === 'paper' ? 1.05 : 1.12, px = v.x - v.d * R * .1, py = v.y + R * hang; line(v.x, v.y + R * .3, px, py, 1.5 * U, T.i); mark(M.perches.indexOf(f.to), px, py + R * .12, R * .3); g.lineWidth = 1.5 * U; g.strokeStyle = T.i; g.stroke(); }
    const sit = f.st === 'perch', shake = sit && f.dw > FLY[f.k].dw - .7 ? Math.sin(now * 38) * .13 : 0; flyer(f.k, v.x, v.y + (f.nap ? R * .1 : 0), R, v.d, f.nap ? 0 : now + f.id * .37, lvl(f), { tilt: f.nap ? .25 : v.tilt + shake, blink: f.nap || (now * .7 + f.id * .61) % 3 < .1, still: sit || f.nap, sq: v.sq, soot: f.soot });
    if (f.nap) { for (let i = 0; i < 3; i++) { const q = (now * .5 + i / 3) % 1; text('z', v.x + R * (.5 + q), v.y - R * (.5 + q * 1.1), (9 + q * 9) * U, T.i, 'center', 1); } }
    if (f.st !== 'perch' || S.M.out[f.to].length && f.dw <= 0) clockOf(f, clamp(v.x - v.d * R * .95, R * .5, W - R * .5), v.y - R * .85, R * .36);
    if (flags.includes(f.id)) { const x = v.x + v.d * R * .1, y = v.y - R * 1.15 - Math.abs(Math.sin(now * 5)) * R * .2; line(x, y, x, y - R * .85, 2.2 * U, T.i); poly([x, y - R * .85, x + R * .62, y - R * .6, x, y - R * .35], RED); }
    if (f.st === 'perch' && FLY[f.k].sit && !f.told && f.dw <= 0 && !lampOf(S, f)) { const q = (now * .9) % 1; ring(v.x, v.y, R * (.9 + q * .6), 3 * U, T.i); }
  }
  if (S.rule === 'fog') { for (let i = 0; i < 9; i++) { const side = i % 2 ? W : 0, x = side + Math.sin(now * .25 + i * 2) * W * .05 + (i % 2 ? -1 : 1) * (i % 3) * SX * .5, y = Y(.6 + (i >> 1) * 1.25) + Math.cos(now * .3 + i) * 6; g.globalAlpha = .34; disc(x, y, Math.min(SX * 1.7, SY * 2.4), i % 3 ? '#f4f2ee' : '#dcdad6'); } g.globalAlpha = .3; for (let i = 0; i < 5; i++) disc(W * (.12 + i * .2) + Math.sin(now * .2 + i) * 14, OY - SY * .6, SY * 1.4, '#f4f2ee'); g.globalAlpha = 1; }
  /* the one that never lands */
  if (!S.sh.sky && !B.end) { const p = edgeOne(); flyer('stork', p.x, p.y, 11 * U, p.d, now, 0); }
  drawBits(dt); for (const b of bub) { b.t += dt; const v = V[b.id] || (b.id === -1 ? edgeOne() : null); if (!v) continue; font(Math.max(13, 13.5 * U), 1); const w = g.measureText(b.s).width + 18 * U, h = 25 * Math.max(U, .95), x = clamp(v.x - w / 2, 6, W - w - 6), y = Math.max(TOP + 52 * U, v.y - R * (1.5 + b.up * 1.6) - h), a = clamp((b.d - b.t) * 5, 0, 1) * clamp(b.t * 12, 0, 1); g.globalAlpha = a; rbox(x, y, w, h, 4 * U, INK); if (!b.up) poly([clamp(v.x, x + 10, x + w - 10) - 5 * U, y + h - 1, clamp(v.x, x + 10, x + w - 10) + 5 * U, y + h - 1, clamp(v.x, x + 10, x + w - 10), y + h + 7 * U], INK); text(b.s, x + w / 2, y + h * .69, 13.5 * U, WHT, 'center', 1); g.globalAlpha = 1; } bub = bub.filter(b => b.t < b.d && (V[b.id] || b.id === -1));
  hud(S, T);
}
const edgeOne = () => { const a = now * .55, x = WIDE ? W * .5 + W * .3 : W * .8, y = TOP + 74 * U; return { x: x + Math.cos(a) * 20 * U, y: y + Math.sin(a) * 9 * U, d: -Math.sin(a) > 0 ? 1 : -1 }; };
function drawBits(dt) { for (const b of bits) { b.t += dt; const q = clamp(b.t / b.d, 0, 1); if (b.k === 9) { g.globalAlpha = 1 - q; ring(b.x, b.y, b.r * (.4 + 1.5 * Math.sqrt(q)), 5 * U * (1 - q) + 1, b.c); } else { b.x += b.u * dt; b.y += b.v * dt; b.v += 260 * dt * U; b.a += b.s * dt; g.save(); g.globalAlpha = 1 - q * q; g.translate(b.x, b.y); g.rotate(b.a); b.k === 0 ? disc(0, 0, b.r, b.c) : b.k === 1 ? tri(0, 0, b.r, b.c) : b.k === 2 ? box(-b.r, -b.r * .4, b.r * 2, b.r * .8, b.c) : half(0, 0, b.r, 0, b.c); g.restore(); } g.globalAlpha = 1; } bits = bits.filter(b => b.t < b.d); }
function cup(x, y, r, n, T) { poly([x - r, y - r * .7, x + r, y - r * .7, x + r * .72, y + r * .75, x - r * .72, y + r * .75], WHT); if (n) { const t = y + r * .75 - r * 1.3 * n / 3, k = (y + r * .75 - t) / (r * 1.45), w = r * (.72 + .28 * k); poly([x - w, t, x + w, t, x + r * .72, y + r * .75, x - r * .72, y + r * .75], ORA); } g.beginPath(); g.moveTo(x - r, y - r * .7); g.lineTo(x - r * .72, y + r * .75); g.lineTo(x + r * .72, y + r * .75); g.lineTo(x + r, y - r * .7); g.lineWidth = 2.2 * U; g.strokeStyle = T.i; g.stroke(); g.beginPath(); g.arc(x + r * 1.02, y - r * .08, r * .36, -1.4, 1.5); g.stroke(); line(x - r * 1.15, y + r * .98, x + r * 1.15, y + r * .98, 2.2 * U, T.i); }
let shake = 0;
function hud(S, T) {
  const y = TOP + 28 * U, r = 11 * U; for (let i = 0; i < 3; i++) cup(20 * U + i * 30 * U + (shake > 0 ? Math.sin(now * 60) * 3 * shake : 0), y, r, clamp(S.tea - i * 3, 0, 3), T);
  /* one bead for everybody who should come down */
  const n = S.plan.length, x0 = 114 * U, x1 = W - 108, w = x1 - x0, two = w / n < 10 * U, rows = two ? 2 : 1, per = Math.ceil(n / rows), q = Math.min(w / per, 22 * U), z = Math.min(q * .4, 6 * U), sx = (x0 + x1) / 2 - q * (per - 1) / 2; g.globalAlpha = .88; rbox(sx - q * .9, y - (rows > 1 ? 18 : 12) * U, q * (per + .8), (rows > 1 ? 36 : 24) * U, 8 * U, T.p); g.globalAlpha = 1; for (let k = 0; k < rows; k++) line(sx - q * .6, y + (k - (rows - 1) / 2) * 15 * U, sx + q * (per - .4), y + (k - (rows - 1) / 2) * 15 * U, 1.6 * U, T.i);
  for (let i = 0; i < n; i++) { const k = i / per | 0, x = sx + (i % per) * q, yy = y + (k - (rows - 1) / 2) * 15 * U, l = S.log[i]; if (l) { const pop = i === S.log.length - 1 ? 1 + clamp(.4 - (S.t - S.last), 0, .4) * 2.4 : 1; disc(x, yy, z * pop + 1.2 * U, T.i); disc(x, yy, z * pop, l[2] > 1 ? GRY : MARKC[l[1]]); } else { disc(x, yy, z * .72, T.p); ring(x, yy, z * .72, 1.4 * U, T.i); } }
  const mx = W - 74; for (let i = 0; i < 4; i++) box(mx - 9 + (i % 2) * 11, y - 9 + (i >> 1) * 11, 8, 8, T.i); hot(mx - 22, y - 22, 44, 44, () => visit('map'), 'towers', 1);
  if (S.rule === 'night') { const l = 2 - lit(S).length; for (let i = 0; i < 2; i++) { const x = 20 * U + i * 24 * U, yy = TOP + 60 * U; disc(x, yy + 3 * U, 7.5 * U, i < l ? YEL : '#8b93b8'); poly([x - 6 * U, yy, x, yy - 12 * U, x + 6 * U, yy], i < l ? YEL : '#8b93b8'); if (i >= l) { disc(x, yy + 3 * U, 5 * U, T.p); poly([x - 3.4 * U, yy, x, yy - 7.5 * U, x + 3.4 * U, yy], T.p); } } }
  if (S.t < 3.4 && S.sh.i > 0 && !still) { const a = clamp((3.4 - S.t) * 2, 0, 1) * clamp(S.t * 3, 0, 1), s = S.sh.n, z = 24 * U; g.globalAlpha = a; font(z, 1); const tx = Math.min(W - 40, g.measureText(s).width + 36 * U), yy = Y(4.35); box(W / 2 - tx / 2, yy - z * 1.15, tx, z * 1.75, INK); text(s, W / 2, yy + z * .02, z, WHT, 'center', 1, tx - 24 * U); g.globalAlpha = 1; }
}
/* a drawn hand that shows a new move once */
function hand(x, y) { const p = Math.abs(Math.sin(now * 3)), d = (1 - p) * R * .6; ring(x, y, R * (.7 + (1 - p) * .5), 3 * U, INK); g.save(); g.translate(x + R * .45 + d * .5, y + R * .75 + d); g.rotate(-.35); const u = Math.max(9, R * .42); g.lineJoin = 'round'; g.lineWidth = 3 * U; g.strokeStyle = INK; rbox(-u * .42, 0, u * .84, u * 3, u * .42, WHT); g.stroke(); rbox(-u * .42, u * 1.7, u * 2.5, u * 2, u * .55, WHT); g.stroke(); box(-u * .36, u * 1.5, u * .72, u * 1.2, WHT); for (let i = 0; i < 2; i++) line(u * (.75 + i * .65), u * 1.75, u * (.75 + i * .65), u * 2.5, 2.2 * U, INK); rbox(-u * .3, u * 3.6, u * 2.2, u * .8, 2, BLU); g.stroke(); g.restore(); }

/* ---- the state ---- */
const KEY = 'storks-1', CALMQ = matchMedia('(prefers-reduced-motion:reduce)'); let CALM = CALMQ.matches; CALMQ.addEventListener('change', () => { CALM = CALMQ.matches; });
let B = fresh(), S = null, panel = null, now = 0, aim = 0, still = false, vaneA = 1, buttons = [], began0 = false, res = null, finT = 0, hint = null, pressed = null, undo = null, page = 0, pick = '', running = false, raf = 0, prev = 0, lastTouch = 0, hw = 0;
try { B = mend(JSON.parse(localStorage.getItem(KEY))); } catch (e) { B = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(B)); } catch (e) { } };
const sndB = document.getElementById('snd'), setMute = m => { B.mute = !!m; sndB.classList.toggle('off', B.mute); sndB.setAttribute('aria-pressed', String(!B.mute)); if (B.mute) { if (AC) AC.suspend(); } else wake(); save(); };
sndB.classList.toggle('off', B.mute); sndB.addEventListener('click', () => { setMute(!B.mute); if (!B.mute) setTimeout(SND.tap, 60); });
const cur = () => Math.min(B.at, SKY - 1);
let which = 0, skySet = null;
function begin(i) { which = i; let sh, seed; if (i >= SKY) { if (!skySet || skySet.n !== B.sky) skySet = { n: B.sky, ...newSky(B.sky) }; sh = skySet.sh; seed = skySet.seed; } else { sh = SHIFTS[i]; seed = sh.seed; } S = start({ sh, seed, tools: B.on, ease: Math.min(.45, B.lost * .12) }); panel = null; still = false; bits = []; bub = []; V = {}; finT = 0; hint = null; hw = 0; aim = 0; undo = null; vaneA = 1; sndB.classList.toggle('night', sh.tw === 5); }
const next = () => { if (B.offer) { show('offer'); return; } if (B.at >= SKY && !B.end) { show('end'); return; } B.plays++; save(); begin(B.at >= SKY ? SKY : B.at); };
function show(k) { panel = { k, t: now }; pressed = null; undo = null; }
function visit(k) { if (k === 'map') page = panel && panel.k === 'map' ? page : S ? S.sh.tw : 0; pick = ''; show(k); }
const back = () => { if (S && !S.over) { panel = null; still = true; } else next(); };

/* ---- what they say ---- */
const LINES = {
  hi: { stork: ['yes, tower?', 'still a stork'], swift: ['faster!'], sparrow: ['hi hi hi'], pigeon: ['who said that'], broom: ['what'], geese: ['hello ×5'], balloon: ['no hurry'], carpet: ['i was invited'], cloud: ['…'], paper: ['wheee'], umbrella: ['is it raining?'], moth: ['nice lamp'], owl: ['indeed.'], rooster: ['finally!'], kite: ['help'], zep: ['oom-pah'] },
  huff: ['i shall write a letter', 'goodbye, tower', 'never again'], wrong: ['ahem.', 'excuse me?', 'i was first'], cold: ['it’s cold now', 'at last'], knot: ['ow', 'mind the beak', 'your wing is in my eye'], missed: ['i can’t stop!', 'going round!'], soot: ['cough'], late: ['too late, i’m going', 'can’t stop now'], bolt: ['i’ll see myself in'], nap: ['zzz'], wake: ['i was listening'], told: ['fine, fine'], dark: ['no oil left'], again: ['round again'], after: ['wait for me']
};
const oneOf = a => a[Math.random() * a.length | 0];
const EDGE = ['…', 'it nods', 'it goes on circling', 'it looks this way', 'it is in no hurry', 'it tips a wing', 'it is still there'];
/* what happened, seen and heard */
function heard(e) {
  const f = e.f, v = f && V[f.id], x = v ? v.x : W / 2, y = v ? v.y : H / 2, tw = S.sh.tw, k = e.k; if (v && !['in', 'hold'].includes(k)) v.sq = k === 'land' ? -.35 : .22;
  if (k === 'land') { const [a, b] = perchAt(S.M, f.to), i = S.M.perches.indexOf(f.to); SND.land(Math.max(1, e.x), tw); ringUp(a, b, R * (e.x > 4 ? 2 : 1.3), MARKC[i]); burst(a, b - R * .3, f.L > 1 ? 3 : e.x % 5 === 0 && e.x ? 18 : 6, [MARKC[i], WHT, INK], 90 * U, R * .2); if (e.x > 1 && e.x % 5 === 0) speak(f.id, e.x + ' in a row', 1.5, 1); else if (f.L > 1) speak(f.id, oneOf(LINES.cold)); if (S.down === 1 && S.sh.i === 0) speak(f.id, 'thank you, tower', 2.2); }
  else if (k === 'open' || k === 'promise' || k === 'shut' || k === 'off' || k === 'sail') { SND[k](); if (k === 'sail') ringUp(x, y, R, WHT, .35); }
  else if (k === 'late') { SND.late(); speak(f.id, oneOf(LINES.late), 1.1); } else if (k === 'hi') { SND.hi(); speak(f.id, oneOf(LINES.hi[f.k]), 1.1); } else if (['wake', 'told', 'bolt', 'dark', 'nap'].includes(k)) { SND[k](); if (k !== 'nap') speak(f.id, oneOf(LINES[k]), 1.2); }
  else if (['wrong', 'knot', 'lost', 'missed', 'soot', 'cold'].includes(k)) { if (e.x) { shake = 1; for (let i = 0; i < e.x; i++) burst(20 * U + 30 * U * clamp((S.tea + i) / 3 | 0, 0, 2), TOP + 34 * U, 3, [ORA], 70 * U, 3.5 * U); } if (k !== 'cold') SND[k](); else SND.cold(); if (LINES[k]) speak(f.id, oneOf(LINES[k]), 1.6); if (k === 'knot') burst(x, y, 22, [WHT, INK, KCOL[f.k], WHT], 150 * U, R * .24); if (k === 'lost') burst(x, y, 8, [KCOL[f.k], WHT], 110 * U, R * .2); }
  else if (k === 'after') speak(f.id, oneOf(LINES.after), 1); else if (k === 'huff') bits.push({ x, y, u: 0, v: -260 * U, k: 1, c: RED, r: R * .4, a: 0, s: 3, t: 0, d: 1 }); else if (k === 'in') { if (S.rule === 'fog') SND.bell(S.M.edges.indexOf(f.e)); }
  else if (k === 'lift') { ringUp(x, y + R * .5, R * .8, WHT, .4); bits.push({ x, y, u: (v ? v.d : 1) * 60 * U, v: -330 * U, k: 3, c: KCOL[f.k], r: R * .45, a: 0, s: 2, t: 0, d: .8 }); puff(.2, .1, 900, 0, 1, 1800); }
  else if (k === 'fuse') SND.fuse(); else if (k === 'bang') { SND.bang(); const [a, b] = zoneSpot(S.M, e.x); burst(a, b, 26, [RED, BLU, YEL, WHT], 200 * U, R * .25); } else if (k === 'vane') SND.vane(); else if (k === 'pour') SND.pour();
  else if (k === 'fin') { finT = .01; SND.fin(tw); } else if (k === 'dry') { finT = .01; SND.dry(); }
}
/* the shift is over: write it in the book */
function settle() {
  const g0 = goalsOf(S), sh = S.sh, r = { g: g0, old: sh.sky ? 0 : B.got[sh.i] || 0, down: S.down, best: S.best, find: -1, first: false, lose: !g0, art: artOf(S), slot: 0 }; B.beads = Math.max(B.beads, S.best); B.downs += S.down; const s0 = slots(B);
  if (g0) {
    B.lost = 0; if (sh.sky) { B.skies++; B.sky++; } else { r.first = !(r.old & 1); B.got[sh.i] = r.old | g0; if (!B.art[sh.i] || pop(g0) >= pop(r.old)) B.art[sh.i] = r.art; if (B.at === sh.i) B.at++; }
    const free = FINDS.map((_, i) => i).filter(i => !B.finds.includes(i)); if (free.length && sh.i > 0 && (B.dry >= 2 || Math.random() < .5)) { r.find = free[Math.random() * free.length | 0]; B.finds.push(r.find); B.dry = 0; } else if (sh.i > 0) B.dry = Math.min(9, B.dry + 1);
    offer(B, Math.random);
  } else B.lost = Math.min(99, B.lost + 1);
  if (slots(B) > s0) r.slot = slots(B); res = r; save(); show('done');
}
const pop = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1);

/* ---- pictures between the shifts ---- */
function hot(x, y, w, h, fn, name, quiet) { buttons.push({ x, y, w, h, fn, name, quiet }); }
function btn(x, y, w, h, s, fn, main) { const p = pressed && pressed.name === s; box(x + 4 * U, y + 4 * U, w, h, main ? 'rgba(0,0,0,.25)' : 'rgba(0,0,0,0)'); const o = p ? 3 * U : 0; box(x + o, y + o, w, h, main ? RED : INK); if (main) { half(x + o, y + o + h / 2, h * .32, -Math.PI / 2, YEL); } text(s, x + o + w / 2, y + o + h * .5 + (main ? 7 : 5.5) * U, (main ? 20 : 15.5) * U, WHT, 'center', 1, w - 26 * U); hot(x, y, w, h, fn, s); }
/* a shift as a poster: one shape for everyone who came down */
function poster(a, x, y, w, h, i, n) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const T = THEME[(SHIFTS[i] || { tw: i % 7 }).tw]; box(x, y, w, h, T.p); const q = Math.min(w, h), r = rng(i * 91 + 7), m = (a || '').match(/[a-p]\d\d/g) || [], all = Math.max(m.length, 1), sh = Math.min(m.length, n === undefined ? 99 : n); quart(i % 2 ? x : x + w, i % 3 ? y : y + h, q * .7, [0, Math.PI / 2, Math.PI * 1.5, Math.PI][(i % 2 ? 0 : 1) + (i % 3 ? 0 : 2)], T.big[0]); g.globalCompositeOperation = T.i === INK ? 'multiply' : 'source-over'; let px = x + w * r(), py = y;
  for (let k = 0; k < sh; k++) { const c = m[k], kd = c.charCodeAt(0) - 97, p = +c[1], l = +c[2], z = q * (.05 + .13 * r() * (k % 4 ? 1 : 1.9)), cx = x + w * clamp((p + .5) / 3 + (r() - .5) * .42, .08, .92), cy = y + h * (.1 + .8 * (k + r() * .8) / all), col = [RED, BLU, YEL, INK, ORA][(kd + p) % 5], cl = T.i !== INK && col === INK ? PAP : col, rot = (r() * 4 | 0) * Math.PI / 2; line(px, py, cx, cy, Math.max(1, q * .006), T.i); px = cx; py = cy; if (l > 1) { ring(cx, cy, z * .8, Math.max(1, q * .008), T.i); continue; } kd % 5 === 0 ? disc(cx, cy, z, cl) : kd % 5 === 1 ? half(cx, cy, z * 1.2, rot, cl) : kd % 5 === 2 ? tri(cx, cy, z * 1.1, cl) : kd % 5 === 3 ? box(cx - z * 1.6, cy - z * .22, z * 3.2, z * .44, cl) : quart(cx, cy, z * 1.7, rot, cl); }
  g.restore();
}
const goalMarks = (g0, x, y, r, T, t, gap) => { for (let i = 0; i < 3; i++) { const has1 = g0 >> i & 1, cx = x + (i - 1) * r * (gap || 2.9), z = t === undefined ? 1 : clamp((t - .9 - i * .35) * 5, 0, 1); mark(i, cx, y, r, T.p); g.lineWidth = Math.max(1.4, r * .12); g.strokeStyle = T.i; i === 2 ? g.strokeRect(cx - r * .88, y - r * .88, r * 1.76, r * 1.76) : g.stroke(); if (has1 && z > 0) mark(i, cx, y, r * (1 + (1 - z) * 1.6)); } };
const sheet = (tw) => { const T = THEME[tw]; box(0, 0, W, H, T.p); const q = Math.min(W, H); quart(W, 0, Math.max(q * .5, W * .3), Math.PI / 2, T.big[0]); half(0, H * .62, Math.max(q * .3, W * .16), -Math.PI / 2, T.big[1]); return T; };
/* the screens share one frame: a wide one spreads out, a phone stacks */
const area = () => { const t = TOP + 54 * U, b = H - BOT - 50, w = WIDE ? Math.min(W * .9, 1500 * U) : W - 32 * U; return { x: (W - w) / 2, y: t, w, h: b - t, b }; };
const tall = h => Math.max(44, h * U);
function navRow(a, k) { const it = [['map', 'towers'], ['sill', 'window sill'], ['who', 'who flies'], ['shelf', 'lost & found']], h = tall(44), ws = [.86, 1.05, .93, 1.16]; let nx = a.x; it.forEach(([q, n], i) => { const w = ws[i] * (a.w - 24 * U) / 4, x = nx, y = a.b - h; nx += w + 8 * U; box(x, y, w, h, q === k ? YEL : INK); text(n, x + w / 2, y + h / 2 + 5 * U, 14 * U, q === k ? INK : WHT, 'center', 1, w - 8 * U); hot(x, y, w, h, () => { SND.tap(); visit(q); }, n); }); return h + 10 * U; }
const goBtn = (x, y, w, h) => btn(x, y, w, h, S && !S.over ? 'back to the lamps' : B.offer ? 'something for the sill' : B.at >= SKY ? 'a new sky' : 'next shift', back, 1);
const CARD = {
  done(t) {
    const sh = S.sh, T = sheet(sh.tw), a = area(), r = res, wide = WIDE, bh = tall(54); let px, py, pw, ph, tx, tw, ty; if (wide) { ph = a.h; pw = Math.min(a.w * .55, ph * 1.5); px = a.x; py = a.y; tx = px + pw + 34 * U; tw = a.x + a.w - tx; ty = a.y + a.h * .06; } else { pw = a.w; ph = a.h - 174 * U - bh - tall(44) - (r.slot ? 18 * U : 0) - (r.find >= 0 ? 58 * U : 0); px = a.x; py = a.y; tx = a.x; tw = a.w; ty = py + ph + 8 * U; }
    box(px + 7 * U, py + 7 * U, pw, ph, 'rgba(0,0,0,.18)'); box(px, py, pw, ph, WHT); poster(r.art, px + 8 * U, py + 8 * U, pw - 16 * U, ph - 16 * U, sh.i % 100, CALM ? 99 : Math.floor(t * 22));
    text(r.lose ? 'the tea is gone' : sh.n, wide ? tx : W / 2, ty + 28 * U, 27 * U, T.i, wide ? 'left' : 'center', 1, tw); const sub = r.lose ? 'everybody will be a little more patient now.' : r.down + ' down' + (r.best > 2 ? ', ' + r.best + ' in a row' : ''); text(sub, wide ? tx : W / 2, ty + 50 * U, 15 * U, T.i, wide ? 'left' : 'center', 0, tw);
    const gy = ty + 84 * U, gr = 15 * U, gg = Math.max(4.6, 78 / gr), gx = wide ? tx + gr * gg + 26 * Math.max(1, U) : W / 2; goalMarks(r.g | r.old, gx, gy, gr, T, t, gg); font(13.5 * U); ['all down', 'on time', 'no spills'].forEach((s, i) => text(s, gx + (i - 1) * gr * gg, gy + 34 * U, 13.5 * Math.max(1, U), T.i, 'center', 0));
    let y = gy + 44 * U; if (r.find >= 0) { const F = FINDS[r.find]; box(tx, y, tw, 50 * U, WHT); box(tx, y, 52 * U, 50 * U, '#cfdfe4'); glyph(FINDART[r.find], tx + 26 * U, y + 25 * U, 1.8 * U); text(F[0], tx + 64 * U, y + 21 * U, 16 * U, INK, 'left', 1, tw - 66 * U); text(F[1], tx + 64 * U, y + 39 * U, 13.5 * U, INK, 'left', 0, tw - 66 * U); y += 58 * U; } if (r.slot) text('more room on the window sill: ' + r.slot, wide ? tx : W / 2, y + 12 * U, 14 * U, T.i, wide ? 'left' : 'center', 1, tw), wide && (y += 22 * U);
    const h2 = tall(44), by = a.b - bh - h2 - 10 * U; if (B.offer && !r.lose) btn(tx, by, tw, bh, 'something for the sill', () => { SND.tap(); show('offer'); }, 1); else if (which === SKY - 1 && !r.lose && !B.end) btn(tx, by, tw, bh, 'look up', () => { show('end'); }, 1); else btn(tx, by, tw, bh, r.lose ? 'again' : B.at >= SKY ? 'a new sky' : 'next shift', () => { SND.tap(); if (r.lose) { B.plays++; begin(which); } else next(); }, 1);
    const w2 = (tw - 8 * U) / 2; btn(tx, a.b - h2, w2, h2, r.lose || r.g === 7 || sh.sky ? 'towers' : 'once more', () => { SND.tap(); if (r.lose || r.g === 7 || sh.sky) visit('map'); else { B.plays++; begin(which); } }); btn(tx + w2 + 8 * U, a.b - h2, w2, h2, 'window sill', () => { SND.tap(); visit('sill'); });
  },
  offer(t) {
    const T = sheet(2), a = area(), n = B.offer ? B.offer.length : 0; text('one of these for the window sill', W / 2, a.y + 26 * U, 21 * U, T.i, 'center', 1, a.w); const top = a.y + 48 * U, H2 = a.b - top; (B.offer || []).forEach((k, i) => { const w = WIDE ? (a.w - 28 * U * (n - 1)) / n : a.w, h = WIDE ? Math.min(H2, 360 * U) : Math.min(150 * U, (H2 - 14 * U * (n - 1)) / n), x = WIDE ? a.x + i * (w + 28 * U) : a.x, y = WIDE ? top + (H2 - h) / 2 : top + i * (h + 14 * U), c = MARKC[i % 3]; box(x + 5 * U, y + 5 * U, w, h, 'rgba(0,0,0,.18)'); box(x, y, w, h, WHT); if (WIDE) { box(x, y, w, h * .55, c); disc(x + w / 2, y + h * .275, h * .2, WHT); glyph(TOOLART[k], x + w / 2, y + h * .275, h * .014); text(TOOLS[k].n, x + w / 2, y + h * .7, 21 * U, INK, 'center', 1, w - 20); para(TOOLS[k].does, x + w / 2, y + h * .8, 15.5 * U, INK, 'center', w - 36 * U); } else { box(x, y, h * .8, h, c); disc(x + h * .4, y + h / 2, h * .3, WHT); glyph(TOOLART[k], x + h * .4, y + h / 2, h * .021); text(TOOLS[k].n, x + h * .8 + 14 * U, y + h * .36, 19 * U, INK, 'left', 1, w - h * .8 - 24 * U); para(TOOLS[k].does, x + h * .8 + 14 * U, y + h * .36 + 23 * U, 15 * U, INK, 'left', w - h * .8 - 26 * U); } hot(x, y, w, h, () => { if (!B.offer) return; B.tools.push(k); if (B.on.length < slots(B)) B.on.push(k); B.offer = null; SND.find(); offer(B, Math.random); save(); if (B.offer) { show('offer'); return; } visit('sill'); pick = k; }, TOOLS[k].n); });
  },
  map() {
    const T = sheet(page), a = area(), tw = TOWERS[page], nh = navRow(a, 'map'), open = page === 0 || B.at >= SHIFTS.findIndex(s => s.tw === page), z = 26 * U; text(tw.n, W / 2, a.y + 24 * U, z, T.i, 'center', 1, a.w - 110 * U); text(open ? tw.says : 'not yet', W / 2, a.y + 46 * U, 15 * U, T.i, 'center', 0, a.w); const ar = (d, x) => { const on1 = page + d >= 0 && page + d < 7; g.globalAlpha = on1 ? 1 : .2; poly(d < 0 ? [x + 10 * U, a.y + 4 * U, x + 10 * U, a.y + 30 * U, x - 9 * U, a.y + 17 * U] : [x - 10 * U, a.y + 4 * U, x - 10 * U, a.y + 30 * U, x + 9 * U, a.y + 17 * U], T.i); g.globalAlpha = 1; hot(x - 26 * U, a.y - 10 * U, 52 * U, 54 * U, () => turn(d), d < 0 ? 'tower before' : 'next tower'); }; ar(-1, a.x + 16 * U); ar(1, a.x + a.w - 16 * U);
    const bh = tall(50), L = SHIFTS.filter(s => s.tw === page), cols = WIDE ? 3 : 2, rows = Math.ceil(L.length / cols), gy = a.y + 64 * U, gh = a.b - nh - bh - 14 * U - gy, gp = 10 * U, cw = (a.w - gp * (cols - 1)) / cols, ch = (gh - gp * (rows - 1)) / rows; L.forEach((s, i) => { const x = a.x + (i % cols) * (cw + gp), y = gy + (i / cols | 0) * (ch + gp), ok = s.i <= B.at, gt = B.got[s.i] || 0, ph = ch - 44 * U; box(x, y, cw, ch, ok ? WHT : T.b); if (gt) poster(B.art[s.i], x + 4 * U, y + 4 * U, cw - 8 * U, ph - 4 * U, s.i); else if (ok) { box(x + 4 * U, y + 4 * U, cw - 8 * U, ph - 4 * U, YEL); flyer('stork', x + cw / 2, y + ph * .52, Math.min(ph * .3, 30 * U), 1, now, 0); } else { mark(i % 3, x + cw / 2, y + ph / 2, Math.min(ph, cw) * .16, T.p); } text(ok ? s.n : '· · ·', x + 8 * U, y + ch - 25 * U, 14 * U, ok ? INK : T.i, 'left', 1, cw - 14 * U); if (ok) goalMarks(gt, x + 31.5 * U, y + ch - 13 * U, 6 * U, { p: WHT, i: INK }); if (ok) hot(x, y, cw, ch, () => { SND.tap(); B.plays++; begin(s.i); }, s.n); });
    goBtn(a.x, a.b - nh - bh, a.w, bh);
  },
  sill() {
    const T = sheet(4), a = area(), nh = navRow(a, 'sill'), sl = slots(B), ks = Object.keys(TOOLS); text('window sill', W / 2, a.y + 24 * U, 26 * U, T.i, 'center', 1); const nx = sl === 1 ? 14 : 32; text(B.on.length + ' of ' + sl + (sl < 3 ? '. one more at ' + nx + ' shapes, you have ' + shapes(B) : ''), W / 2, a.y + 46 * U, 14.5 * U, T.i, 'center', 0, a.w); const bh = tall(50), info = 58 * U, cols = WIDE ? 6 : 3, rows = 12 / cols, gy = a.y + 60 * U, gh = a.b - nh - bh - info - 8 * U - gy, gp = 9 * U, cw = (a.w - gp * (cols - 1)) / cols, ch = (gh - gp * (rows - 1)) / rows;
    ks.forEach((k, i) => { const x = a.x + (i % cols) * (cw + gp), y = gy + (i / cols | 0) * (ch + gp), own = B.tools.includes(k), o = B.on.includes(k); box(x, y, cw, ch, o ? '#8fbbd9' : own ? WHT : T.b); if (pick === k) { g.lineWidth = 3 * U; g.strokeStyle = INK; g.strokeRect(x + 1.5 * U, y + 1.5 * U, cw - 3 * U, ch - 3 * U); } if (own) { glyph(TOOLART[k], x + cw / 2, y + ch * (ch > 64 ? .42 : .5), Math.min(ch * (ch > 64 ? .03 : .038), cw * .03)); if (ch > 64) text(TOOLS[k].n, x + cw / 2, y + ch - 9 * U, 13.5 * U, INK, 'center', 1, cw - 8 * U); if (o) disc(x + 13 * U, y + 13 * U, 5 * U, RED); hot(x, y, cw, ch, () => { pick = k; if (o) B.on = B.on.filter(q => q !== k); else { if (B.on.length >= sl) B.on.shift(); B.on.push(k); } SND.clink(); save(); }, TOOLS[k].n); } else mark(i % 3, x + cw / 2, y + ch / 2, Math.min(cw, ch) * .13, T.p); });
    para(pick && TOOLS[pick] ? TOOLS[pick].n + ': ' + TOOLS[pick].does + (S && !S.over ? '. from the next shift on.' : '.') : B.tools.length ? 'they work by themselves.' : 'still empty. there is nice light, though.', W / 2, a.b - nh - bh - info + 20 * U, 15 * U, T.i, 'center', a.w - 10 * U, 1, 1.2); goBtn(a.x, a.b - nh - bh, a.w, bh);
  },
  who() { const seen = KINDS.filter(k => SHIFTS.some(s => s.i <= Math.min(B.at, SKY - 1) && s.mix.split(' ').some(m => m.split('*')[0] === k))); grid('who', 'who flies', seen.length + ' of ' + KINDS.length + ' have been past', 1, KINDS.length, WIDE ? 8 : 4, i => seen.includes(KINDS[i]), (i, x, y, z) => flyer(KINDS[i], KINDS[i] === 'stork' ? x - z * .11 : x, y, z * (KINDS[i] === 'stork' ? .43 : .54), 1, pick === KINDS[i] ? now : 0, 0, { still: pick !== KINDS[i] }), i => KINDS[i], i => [FLY[KINDS[i]].n, FLY[KINDS[i]].does], 'tap one.'); },
  shelf() { grid('shelf', 'lost & found', B.finds.length + ' of ' + FINDS.length + ' came down the chimney', 0, FINDS.length, WIDE ? 10 : 4, i => B.finds.includes(i), (i, x, y, z) => glyph(FINDART[i], x, y, z * .068), i => 'f' + i, i => [FINDS[i][0], FINDS[i][1] + '.'], B.finds.length ? 'nobody has asked for any of it.' : 'things fall. give it a shift or two.'); },
  end(t) { ending(t); }
};
function grid(k, title, sub, th, n, cols, own, draw, id, info, none) { const T = sheet(th), a = area(), nh = navRow(a, k), bh = tall(50), ih = 62 * U, rows = Math.ceil(n / cols), gy = a.y + 60 * U, gp = 8 * U, gh = a.b - nh - bh - ih - gy, cw = (a.w - gp * (cols - 1)) / cols, ch = (gh - gp * (rows - 1)) / rows; text(title, W / 2, a.y + 24 * U, 26 * U, T.i, 'center', 1); text(sub, W / 2, a.y + 46 * U, 14.5 * U, T.i, 'center', 0, a.w); for (let i = 0; i < n; i++) { const x = a.x + (i % cols) * (cw + gp), y = gy + (i / cols | 0) * (ch + gp), o = own(i); box(x, y, cw, ch, o ? (k === 'shelf' ? '#cfdfe4' : WHT) : T.b); if (o && pick === id(i)) { g.lineWidth = 4 * U; g.strokeStyle = INK; g.strokeRect(x + 2 * U, y + 2 * U, cw - 4 * U, ch - 4 * U); } if (o) { draw(i, x + cw / 2, y + ch / 2, Math.min(cw, ch) * (k === 'who' ? .62 : .58)); hot(x, y, cw, ch, () => { pick = id(i); SND.tap(); }, info(i)[0]); } else mark(i % 3, x + cw / 2, y + ch / 2, Math.min(cw, ch) * .13, T.p); } let p = null; for (let i = 0; i < n; i++) if (pick === id(i) && own(i)) p = info(i); const iy = a.b - nh - bh - ih; if (p) { text(p[0], W / 2, iy + 21 * U, 17 * U, T.i, 'center', 1, a.w); para(p[1], W / 2, iy + 40 * U, 14 * U, T.i, 'center', a.w, 0, 1.15); } else text(none, W / 2, iy + 30 * U, 15 * U, T.i, 'center', 0, a.w); goBtn(a.x, a.b - nh - bh, a.w, bh); }
const turn = d => { const p = clamp(page + d, 0, 6); if (p !== page) { page = p; SND.tap(); } };

/* ---- the ending: somebody finally asks ---- */
let E = null;
function ending() {
  if (!E) E = { s: 0, t: 0, x: 0, y: 0 }; const T = THEME[5], s = E.s, q = E.t, S0 = Math.min(W, H - BOT), gx = W / 2, ty = H - BOT - 50 - Math.max(108, 118 * U) - S0 * .14, ease = x => x * x * (3 - 2 * x), day = s >= 4 ? ease(clamp(q / 4, 0, 1)) : 0;
  box(0, 0, W, H, '#1b2036'); if (day) { g.globalAlpha = day; box(0, 0, W, H, '#f3cf9a'); g.globalAlpha = 1; } disc(gx, ty - S0 * (.05 + day * .42), S0 * .36, day ? `rgba(243,183,30,${.25 + .75 * day})` : '#28304d'); const rr = rng(4); if (day < 1) { g.globalAlpha = 1 - day; for (let i = 0; i < 60; i++) disc(rr() * W, rr() * H * .7, 1 + rr() * 1.4, '#8b93b8'); g.globalAlpha = 1; }
  let x = -10; const r2 = rng(9); while (x < W) { const w = (40 + r2() * 60) * U, h = BOT + 40 + (20 + r2() * 70) * U; box(x, H - h, w, h, day > .5 ? '#d9a878' : '#121629'); if (r2() < .5) half(x + w / 2, H - h + 1, w / 2, Math.PI, day > .5 ? '#d9a878' : '#121629'); x += w; }
  /* your tower */
  const tw = S0 * .3; box(gx - tw / 2, ty + S0 * .1, tw, H, WHT); box(gx, ty + S0 * .1, tw / 2, H, '#ded3bd'); box(gx - tw * .75, ty, tw * 1.5, S0 * .115, RED); box(gx - tw * .62, ty + S0 * .025, tw * 1.24, S0 * .065, day > .5 ? '#cfe3ea' : YEL); half(gx + tw * .32, ty + S0 * .09, S0 * .03, Math.PI, INK); box(gx - tw * .85, ty - S0 * .012, tw * 1.7, S0 * .02, INK);
  const lx = gx + tw * .62, ly = ty - S0 * .012, sx = gx - tw * .1, sy = ty - S0 * .085, br = S0 * .085; line(lx, ly, lx, ly - S0 * .11, 4 * U, day > .5 ? INK : PAP); lamp(lx, ly - S0 * .13, s ? 'open' : 'free', 0, day > .5 ? THEME[0] : T);
  /* cups */
  const cy = ty - S0 * .03; cup(gx - tw * .55, cy, S0 * .026, 3, day > .5 ? THEME[0] : T); if (s >= 4) { const k = clamp(q * 2, 0, 1); cup(gx - tw * .32, cy - (1 - k) * S0 * .05, S0 * .026, 3, THEME[0]); }
  const cx = W * .5, cyy = TOP + (H - BOT) * .2, a = now * .7; let bx = cx + Math.cos(a) * W * .27, by = cyy + Math.sin(a) * S0 * .07, dir = -Math.sin(a) > 0 ? 1 : -1, z = br * .5, tilt = 0, still1 = false;
  if (s === 1) { const k = ease(clamp(q / 4.5, 0, 1)), an = E.a + q * .7 * (1 - k); bx = mixn(cx + Math.cos(an) * W * .27 * (1 - k), sx, k); by = mixn(cyy + Math.sin(an) * S0 * .07, sy, k * k * (2 - k)); z = br * (.5 + .5 * k); dir = bx < sx + 2 ? 1 : -1; tilt = .3 * Math.sin(k * Math.PI); if (q > 4.6) { E.s = 2; E.t = 0; SND.land(1, 0); SND.clink(); burst(sx, sy + br, 10, [WHT, YEL], 90 * U, 4 * U); } } else if (s > 1) { bx = sx; by = sy; z = br; dir = 1; still1 = q > .7; tilt = s === 2 && q < .8 ? Math.sin(now * 38) * .13 : 0; }
  flyer('stork', bx, by, z, dir, now, 0, { tilt, still: still1, blink: (now % 3.4) < .1 }); if (s < 4) { const px = s >= 2 ? sx + br * 1.25 : bx, py = s >= 2 ? ty - S0 * .045 : by + z * 1.05, pr = z * .38; if (s < 2) line(bx, by + z * .3, px, py, 1.5 * U, PAP); if (s === 3) { const k = clamp(q * 1.5, 0, 1); box(px - pr, py - pr + pr * 2 * k * .2, pr * 2, pr * 2 * (1 - k * .8), YEL); } else { box(px - pr, py - pr, pr * 2, pr * 2, YEL); box(px - pr * .15, py - pr, pr * .3, pr * 2, RED); box(px - pr, py - pr * .15, pr * 2, pr * .3, RED); } E.px = px; E.py = py; }
  if (s === 3 && q > 1.2) { E.s = 4; E.t = 0; [0, 4, 7, 12, 16, 19].forEach((n, i) => tone(262 * 2 ** (n / 12), 1.4, .12, 'triangle', i * .16)); B.end = 1; save(); }
  const c = day > .5 ? INK : PAP, wy = TOP + 60 * U + S0 * .02, wd = Math.min(W - 40 * U, S0 * .5, 560 * U); const says = s === 0 ? (q > 1.4 ? 'everybody is down. almost.' : '') : s === 1 ? '' : s === 2 ? 'for whoever looks up' : s === 4 ? 'a second cup.' : '';
  const wz = Math.max(TOP + 34 * U, Math.min(wy + S0 * .13, ty - S0 * .2 - 62 * U)); if (says) { text(says, W / 2, s === 0 ? TOP + 60 * U : wz, 24 * U, c, 'center', 1, wd); } if (s === 4 && q > 1.6) para('it had been circling since your first day. nobody had ever asked it down.', W / 2, wz + 28 * U, 16 * U, c, 'center', wd);
  drawBits(0.016);
  if (s === 0) { hot(0, 0, W, H, () => { E.s = 1; E.t = 0; E.a = now * .7; wake(); SND.open(); SND.sail(); }, 'the one at the edge'); if (q > 2.4) hand(bx, by + z); }
  if (s === 2 && q > .8) { hot(0, 0, W, H, () => { E.s = 3; E.t = 0; SND.stamp(1); burst(E.px, E.py, 16, [YEL, RED, WHT], 130 * U, 5 * U); }, 'the parcel'); if (q > 2) hand(E.px, E.py); }
  if (s === 4 && q > 3.4) { const w = Math.min(W - 40 * U, 340 * U), h1 = tall(52), h2 = tall(44), y = H - BOT - 50 - h1 - h2 - 8 * U; btn(W / 2 - w / 2, y, w, h1, 'a new sky', () => { E = null; SND.tap(); next(); }, 1); btn(W / 2 - w / 2, y + h1 + 8 * U, w, h2, 'all the towers', () => { E = null; SND.tap(); page = 6; visit('map'); }); }
}

/* ---- first times: a drawn hand, no words ---- */
function findHint(dt) {
  hint = null; if (!S || S.over || panel || still) return; let f = null, k = ''; const st = S.fl.filter(f => lampOf(S, f) && !f.go);
  if (!B.seen.tap) { f = st.find(f => f.st === 'hold' || left(S, f) < 2.2); k = 'tap'; }
  if (!f && !B.seen.wake) { f = S.fl.find(f => f.nap); k = 'wake'; } if (!f && !B.seen.out) { f = st.find(f => f.st === 'perch' && f.dw <= 0); k = 'out'; } if (!f && !B.seen.told) { f = S.fl.find(f => FLY[f.k].sit && f.st === 'perch' && !f.told && f.dw <= 0 && !lampOf(S, f)); k = 'told'; } if (!f && !B.seen.paper) { f = st.find(f => FLY[f.k].glide && f.st === 'fly'); k = 'paper'; }
  if (!f && !B.seen.vane && S.rule === 'wind' && S.t > 6) { const [a, b] = VANE[S.M.id]; hint = { x: X(a), y: Y(b), k: 'vane' }; return; }
  if (f && k) { hw += dt; if (k !== 'tap' || hw > (S.first && S.sh.i === 0 ? .25 : 1.2)) { const v = V[f.id]; if (v) hint = { x: v.x, y: v.y, k }; } } else hw = 0;
}
/* ---- touch: only taps. One that turns into a swipe is taken back ---- */
const copy = S => ({ ...S, ev: [], fl: S.fl.map(f => ({ ...f, r: f.r.slice(), tail: f.tail.map(q => ({ ...q })) })), z: { ...S.z }, log: S.log.map(l => l.slice()), rk: S.rk ? { ...S.rk } : null });
let P = null;
const at = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
/* a tap meant for the sky must not press what has only just appeared there */
const under = (x, y) => { if (panel && now - panel.t < .45 && (panel.k === 'done' || panel.k === 'end')) return null; for (let i = buttons.length - 1; i >= 0; i--) if (at(x, y, buttons[i])) return buttons[i]; return null; };
function aimed(x, y) {
  let best = null, bd = 54 * Math.max(1, U); for (const f of S.fl) { if (f.st === 'gone' || f.st === 'edge') continue; const v = V[f.id]; if (!v) continue; const can = lampOf(S, f) || f.nap || (FLY[f.k].sit && f.st === 'perch'), d = Math.hypot(v.x - x, v.y - y) + (can ? 0 : 16); if (d < bd) { bd = d; best = f; } const w = lampOf(S, f); if (w) { const [a, b] = lampAt(S.M, w.a), e = Math.hypot(a - x, b - y) + 3; if (e < bd) { bd = e; best = f; } } } return best;
}
function act(f) { undo = { S: copy(S), seen: { ...B.seen } }; const r = tap(S, f.id); if (r) { if (r === 'wake' || r === 'told') B.seen[r] = 1; else if (r === 'open' || r === 'promise') { B.seen.tap = 1; if (f.st === 'perch') B.seen.out = 1; if (FLY[f.k].glide) B.seen.paper = 1; } } drain(); }
function drain() { const l = S.ev; S.ev = []; for (const e of l) heard(e); }
cv.addEventListener('pointerdown', e => {
  if (P || (e.pointerType === 'mouse' && e.button)) return; wake(); began0 = true; const x = e.clientX, y = e.clientY; P = { id: e.pointerId, x, y, t: performance.now(), b: null, off: false, was: still }; try { cv.setPointerCapture(e.pointerId); } catch (q) { }
  if (panel) { P.b = pressed = under(x, y); return; } const b = under(x, y); if (b) { P.b = b; return; } still = false; if (!S || S.over) return;
  const p = edgeOne(); if (S.rule === 'wind') { const [a, c] = VANE[S.M.id]; if (Math.hypot(X(a) - x, Y(c) - y) < Math.max(40, R * 1.5)) { undo = { S: copy(S), seen: { ...B.seen } }; vane(S); B.seen.vane = 1; drain(); return; } }
  const f = aimed(x, y); if (f) act(f); else { if (!S.sh.sky && !B.end && Math.hypot(p.x - x, p.y - y) < 34 * U) { speak(-1, oneOf(EDGE), 1.8); SND.hi(); } else ringUp(x, y, 10 * U, THEME[S.sh.tw].i, .3); }
});
const takeBack = stop => { if (!P || P.off) return; P.off = true; pressed = null; if (undo && !panel) { S = undo.S; B.seen = undo.seen; bub = []; finT = 0; } undo = null; if (!panel && S && !S.over) still = P.was || (stop === 1 && began0); };
addEventListener('pointermove', e => { if (!P || e.pointerId !== P.id || P.off) return; const dx = Math.abs(e.clientX - P.x), dy = Math.abs(e.clientY - P.y); if (performance.now() - P.t < 250 && dy > 8 && dy > dx) takeBack(); else if (P.b && Math.max(dx, dy) > 14) pressed = null; });
addEventListener('pointerup', e => { if (!P || e.pointerId !== P.id) return; const p = P; P = null; undo = null; pressed = null; if (p.off) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (panel && panel.k === 'map' && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { turn(dx < 0 ? 1 : -1); return; } if (p.b && Math.abs(dx) < 20 && Math.abs(dy) < 20) { if (!panel) SND.tap(); p.b.fn(); } });
addEventListener('pointercancel', e => { if (!P || e.pointerId !== P.id) return; takeBack(1); P = null; });
/* keys, for a computer */
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (k === 'm' || k === 'M') { if (!e.repeat) sndB.click(); return; } if (document.activeElement === sndB && (k === ' ' || k === 'Enter')) return; wake();
  if (panel) { if (k === 'Escape') { if (panel.k !== 'end' && panel.k !== 'done' && panel.k !== 'offer') back(); return; } if (panel.k === 'map' && (k === 'ArrowLeft' || k === 'ArrowRight')) { turn(k === 'ArrowLeft' ? -1 : 1); return; } if ((k === ' ' || k === 'Enter') && !e.repeat) { e.preventDefault(); const b = panel.k === 'offer' ? buttons[0] : panel.k === 'end' ? buttons[0] : buttons.find(b => ['next shift', 'again', 'a new sky', 'look up', 'something for the sill', 'back to the lamps'].includes(b.name)); if (b) b.fn(); } return; }
  if (k === 'Escape' || k === 't') { visit('map'); return; } if (!S || S.over) return; const can = S.fl.filter(f => f.st !== 'edge' && f.st !== 'gone' && (lampOf(S, f) || f.nap || (FLY[f.k].sit && f.st === 'perch' && !f.told)) && V[f.id]).sort((a, b) => V[a.id].x - V[b.id].x);
  if (k === 'ArrowLeft' || k === 'ArrowRight') { still = false; if (!can.length) return; let i = can.findIndex(f => f.id === aim); i = i < 0 ? 0 : (i + (k === 'ArrowLeft' ? -1 : 1) + can.length) % can.length; aim = can[i].id; } else if ((k === ' ' || k === 'Enter') && !e.repeat) { e.preventDefault(); still = false; const f = can.find(f => f.id === aim) || can.filter(f => !f.go).sort((a, b) => rank(b) - rank(a))[0]; if (f) { act(f); undo = null; } } else if ((k === 'v' || k === 'w') && S.rule === 'wind') { still = false; vane(S); B.seen.vane = 1; drain(); }
});

/* ---- the loop ---- */
let acc = 0, speed = 1;
function tick(dt) {
  now += dt; shake = Math.max(0, shake - dt * 2.5); if (panel) { if (panel.k === 'end' && E) E.t += dt; if (panel.k === 'done' && res) { const t = now - panel.t; for (let i = 0; i < 3; i++) if ((res.g >> i & 1) && t - dt < .95 + i * .35 && t >= .95 + i * .35) SND.stamp(i); if (res.find >= 0 && t - dt < 2.1 && t >= 2.1) SND.find(); } return; }
  if (!S) return; vaneA += (S.wind - vaneA) * Math.min(1, dt * 9); if (still) return;
  /* back after a while: the sky waits for the first touch, nobody gets late meanwhile */
  if (!began0 && B.at > 0 && S.fl.some(standing)) { still = true; return; }
  if (S.over) { finT += dt; if (finT > 1.5) settle(); return; }
  /* the very first stork waits as long as it likes */
  if (S.sh.i === 0 && !B.seen.tap && S.fl.some(f => f.st === 'hold')) { for (const f of S.fl) if (f.st === 'hold') f.hold += dt; return; }
  acc += dt; let n = 0; while (acc >= DT && n++ < 60) { acc -= DT; step(S); if (S.over) break; } if (n >= 60) acc = 0; drain(); if (began0) music(S.sh.tw); }
let dark = false;
function draw(dt) {
  const nt = panel ? (panel.k === 'end' ? !E || E.s < 4 : panel.k === 'map' ? page === 5 : panel.k === 'done' && !!S && S.sh.tw === 5) : !!S && S.sh.tw === 5; if (nt !== dark) { dark = nt; sndB.classList.toggle('night', nt); }
  g.setTransform(PR, 0, 0, PR, 0, 0); buttons = []; if (panel) CARD[panel.k](now - panel.t); else if (S) { drawSky(S, dt || 0); findHint(dt || 0); if (hint) hand(hint.x, hint.y); if (still && !S.over) { const x = W / 2, y = Y(4.6), r = 34 * U; disc(x, y, r, INK); box(x - r * .36, y - r * .42, r * .24, r * .84, WHT); box(x + r * .12, y - r * .42, r * .24, r * .84, WHT); } }
}
let slowN = 0;
function frame(t) { if (!running) return; raf = requestAnimationFrame(frame); const d = (t - prev) / 1000; prev = t; const dt = clamp(d, 0, .05); if (d > .028 && d < .2) { if (++slowN > 90 && slow < 2) { slow = 2; slowN = 0; measure(); } } else slowN = Math.max(0, slowN - 1); tick(dt * speed); draw(dt); }
function pause() { save(); if (running) { running = false; cancelAnimationFrame(raf); } if (P) { takeBack(); P = null; } if (!panel && S && !S.over && began0) still = true; if (AC && AC.state === 'running') AC.suspend().catch(() => { }); }
function resume() { if (running) return; running = true; prev = performance.now(); if (AC && !B.mute) AC.resume().catch(() => { }); raf = requestAnimationFrame(frame); }
addEventListener('resize', () => { measure(); draw(0); }); addEventListener('pagehide', pause); addEventListener('pageshow', () => { if (!document.hidden) resume(); }); document.addEventListener('visibilitychange', () => { document.hidden ? pause() : resume(); }); addEventListener('blur', () => { if (P) { takeBack(); P = null; } });
const told = () => panel ? (panel.k === 'end' ? 'The last one is being asked to land.' : `Between shifts. ${Math.min(B.at, SKY)} of ${SKY} shifts done, ${shapes(B)} of ${SKY * 3} shapes.`) : S ? `On duty at ${TOWERS[S.sh.tw].n}, shift “${S.sh.n}”: ${S.down} of ${S.plan.length} landed, ${S.tea} sips of tea left.` : '';
measure(); if (B.offer) { begin(B.at >= SKY ? SKY : B.at); show('offer'); } else if (B.at >= SKY && !B.end) { begin(SKY - 1); show('end'); } else begin(B.at >= SKY ? SKY : B.at); resume();


/* own.js */
// Storks, Please Hold: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told
});

})();
