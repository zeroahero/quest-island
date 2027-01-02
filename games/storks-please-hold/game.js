/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access, seeded chance, steps of 1/60 s. */
const DT = 1 / 60, TEA = 9, FUSE = 5.5, LATE = [6, 12, 19, 29], MELT = 2.6;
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
  /* three in the evenings and in new skies: two lanes that cross, houses on a slope, one narrow neck with a lamp to wait at */
  braid: { at: { e1: [2.3, -1.4], h1: [2.3, 1.5], e2: [7.7, -1.4], h2: [7.7, 1.5], h3: [2.3, 4.7], h4: [7.7, 4.7], m1: [2.3, 6.4], m2: [7.7, 6.4], m3: [5, 6.6], p1: [2.3, 8.9], p2: [7.7, 8.9], p3: [5, 8.9] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['h1', 'h3', 'L H3'], ['h2', 'h4', 'K H4'], ['h1', 'h4', 'X:.75 H4', [[2.3, 2.3], [7.7, 3.9]]], ['h2', 'h3', 'X:.75 H3', [[7.7, 2.3], [2.3, 3.9]]], ['h3', 'm1', 'N1'], ['h4', 'm2', 'N2'], ['h3', 'm3', 'Y N3', [[2.3, 5.5], [5, 5.5]]], ['h4', 'm3', 'Y N3', [[7.7, 5.5], [5, 5.5]]], ['m1', 'p1', 'P1'], ['m2', 'p2', 'P2'], ['m3', 'p3', 'P3']] },
  slope: { at: { e1: [-1.4, 1], h1: [1.2, 1], e2: [11.4, 2], h2: [8.9, 2], h3: [5, 3.7], m1: [1.7, 3.6], m2: [5, 5.3], m3: [8.3, 6.6], p1: [1.7, 5.6], p2: [5, 7.3], p3: [8.3, 9] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['h1', 'm1', 'N1', [[1.7, 1.6]]], ['h1', 'h3', 'X H3', [[5, 1]]], ['h2', 'h3', 'X H3', [[5, 2]]], ['h2', 'm3', 'N3', [[8.3, 3]]], ['h2', 'm1', 'X:.8 N1', [[1.7, 2]]], ['h3', 'm2', 'N2'], ['h3', 'm3', 'Y:.9 N3', [[8.3, 3.7]]], ['m1', 'p1', 'P1'], ['m2', 'p2', 'P2'], ['m3', 'p3', 'P3']] },
  neck: { at: { e1: [-1.4, 2.2], h1: [1.5, 2.2], e2: [5, -1.4], h2: [5, .9], e3: [11.4, 2.2], h3: [8.5, 2.2], h4: [5, 4.7], m1: [1.7, 7], m2: [5, 7], m3: [8.3, 7], p1: [1.7, 9], p2: [5, 9], p3: [8.3, 9] },
    ways: [['e1', 'h1', 'I1'], ['e2', 'h2', 'I2'], ['e3', 'h3', 'I3'], ['h1', 'h4', 'X H4', [[5, 3.3]]], ['h2', 'h4', 'X H4'], ['h3', 'h4', 'X H4', [[5, 3.3]]], ['h4', 'm1', 'Y:.4 N1', [[5, 5.6], [1.7, 5.9]]], ['h4', 'm2', 'Y:.5 N2'], ['h4', 'm3', 'Y:.4 N3', [[5, 5.6], [8.3, 5.9]]], ['m1', 'p1', 'P1'], ['m2', 'p2', 'P2'], ['m3', 'p3', 'P3']] },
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
/* the evenings: three more in every tower once all its shifts are done. Three golden parcels, double stamps.
   tower, name, sky, who comes, how many, rule (- for none), paint, and the gap and seed that were searched for */
const EVES = [
  [0, 'lamps on', 'braid', 'stork*3 sparrow swift', 16, '-', 7], [0, 'houses on a slope', 'slope', 'stork*2 sparrow*2 swift', 17, '-', 8], [0, 'the last post', 'neck', 'stork*2 sparrow*2 swift', 18, '-', 9],
  [1, 'frogs are singing', 'pond', 'stork sparrow umbrella balloon', 13, '-', 8], [1, 'rain on the slope', 'slope', 'cloud stork sparrow pigeon swift', 18, '-', 9], [1, 'two moons, one pond', 'pond', 'stork owl geese sparrow', 13, 'night', 7],
  [2, 'plaits', 'braid', 'stork sparrow broom pigeon swift', 20, '-', 9], [2, 'socks after dark', 'line', 'moth stork broom sparrow', 14, '-', 7], [2, 'somebody brought a rocket', 'loom', 'stork*2 sparrow broom geese', 20, 'rockets', 8],
  [3, 'bells only', 'neck', 'stork*2 sparrow carpet swift', 18, 'fog', 9], [3, 'fog with crumbs', 'slope', 'sparrow*3 cloud pigeon', 20, 'fog', 7], [3, 'round in the grey', 'ring', 'stork*2 cloud geese sparrow', 18, 'fog', 8],
  [4, 'kites, mostly', 'slope', 'kite*3 stork sparrow', 20, 'wind', 7], [4, 'paper storm', 'braid', 'paper*2 stork*2 umbrella', 18, 'wind', 9], [4, 'hold on to your hat', 'neck', 'kite stork*2 broom swift', 18, 'wind', 8],
  [5, 'two lamps, three houses', 'slope', 'owl stork*2 moth sparrow', 20, 'night', 8], [5, 'the owls have a meeting', 'braid', 'owl*3 rooster stork', 20, 'night', 7], [5, 'moths at the neck', 'neck', 'moth*2 owl stork swift', 18, 'night', 9],
  [6, 'the second order of fireworks', 'braid', 'stork geese swift sparrow zep', 22, 'rockets', 8], [6, 'who let the band in', 'neck', 'zep rooster stork sparrow', 18, 'rockets', 7], [6, 'everybody, once more', 'slope', KINDS.join(' '), 26, 'rockets', 9]
].map(([tw, n, map, mix, c, rule, th], k) => ({ i: 200 + k, ev: k + 1, tw, n, map, mix, c: map === 'pond' || map === 'line' ? c : Math.round(c * 1.25), rule, th, gold: 3, pay: 2, gap: 3, seed: 1 }));
const TE = [[2, 1], [2, 1], [2.5, 1], [5, 4], [2, 1], [5, 6], [2, 1], [3.2, 3], [2, 1], [2.5, 1], [2, 1], [2.68, 3], [2.38, 7], [2.38, 2], [2.5, 5], [2, 5], [2, 1], [2.5, 1], [2.25, 2], [4.75, 5], [4.52, 1]];
for (const s of EVES) if (TE[s.ev - 1]) [s.gap, s.seed] = TE[s.ev - 1];

/* who drifts past once in a while. A tap, or nothing at all */
const PASS = { snail: ['a snail on tour', 'three stamps, if you say hello.'], pot: ['a loose teapot', 'pours one sip back, or leaves three stamps.'], star: ['a star, off duty', 'everybody who waits feels less late.'], hat: ['somebody’s hat', 'keep it in the air. three taps.'], band: ['an accordion', 'twelve seconds of double stamps.'],
  piano: ['a piano, moving house', 'five taps make a tune.'], door: ['a door', 'somebody always comes through it.'], fish: ['a fish with a gift', 'turns the nearest parcel to gold.'], sheep: ['a sheep', 'nobody gets late while it is counted.'] };
const STAY = 3; // hellos until it moves into the street
const passAt = q => [q.d > 0 ? -1.2 + q.t * .95 : 11.2 - q.t * .95, q.y + Math.sin(q.t * 1.3) * .28 - (q.up || 0)];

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
/* the street that the stamps build. Row 0 is the hill at the back, 2 the front. The three cheapest that are missing can be had */
const TOWN = [
  ['tree', 'a tree', 'it was here first.', 0], ['lamp', 'a street lamp', 'on, out of habit.', 2], ['bench', 'a bench', 'for looking up.', 2], ['bakery', 'the bakery', 'opens before the birds.', 1], ['cat', 'the cat', 'belongs to nobody. everybody belongs to it.', 2], ['kiosk', 'a kiosk', 'yesterday’s news, half price.', 1],
  ['mill', 'the windmill', 'grinds mostly time.', 0], ['fountain', 'a fountain', 'full of wishes and one shoe.', 2], ['school', 'the school', 'today: how to fold a map.', 1], ['bike', 'a bicycle', 'somebody will be back for it.', 2], ['glass', 'the glass house', 'one tomato. it has a name.', 0], ['clock', 'the clock tower', 'right twice a day. nobody knows when.', 0],
  ['wash', 'the laundry', 'one of each pair.', 1], ['dome', 'the star house', 'they look at storks, mostly.', 0], ['statue', 'a statue', 'of a stork. it was asked to hold still.', 1], ['pond', 'a duck pond', 'two ducks, one opinion.', 2], ['wheel', 'the big wheel', 'goes round for a living.', 0], ['stage', 'the theater', 'tonight: somebody in a hat.', 1],
  ['tram', 'the tram', 'stops when it feels like it.', 2], ['sea', 'the lighthouse', 'the sea is two days away.', 0], ['stall', 'a balloon stall', 'please hold.', 2], ['band', 'the bandstand', 'loud on sundays.', 1], ['post', 'the post office', 'so this is where it all goes.', 1], ['nest', 'the tall nest', 'somebody moved in.', 0]
], priceOf = i => Math.round(8 + 4 * i + .25 * i * i), forSale = B => TOWN.map((_, i) => i).filter(i => !B.town.includes(TOWN[i][0])).slice(0, 3), LAN = 50, canBuy = B => (B.town.length === TOWN.length && B.st >= LAN) || forSale(B).some(i => priceOf(i) <= B.st);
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
  const sh = o.sh, M = MAPS[sh.map], S = { sh, M, t: 0, n: 0, seed: o.seed, plan: plan(sh, o.seed), pi: 0, fl: [], z: {}, ids: 1, tea: TEA, tools: (o.tools || []).slice(), ease: o.ease || 0, rule: sh.rule || TOWERS[sh.tw].rule, wind: 1, down: 0, home: 0, worst: 0, spilt: 0, beads: 0, best: 0, last: -9, fine: 0, ev: [], log: [], over: 0, first: 1, rk: null, nr: 9, hat: 0, good: 0, sail: 0, st: 0, non: 0, gold: 0, golds: 0, ps: null, pt: 1e9, calm: 0, dbl: 0, ch: 0, bk: 0 };
  for (const z of M.zones) S.z[z] = 0;
  /* golden parcels, and the first passer-by. A chance of their own, so the timetables stay as they were searched for */
  const Q = rng(o.seed * 131 + sh.i * 37 + 9), n = sh.i < 1 ? 0 : sh.gold || (sh.i < 5 ? 1 : 2), c = S.plan.length;
  for (let j = 0; j < n; j++) { let i = (j + .2 + .6 * Q()) / n * c | 0; while (i < c && (S.plan[i].w || S.plan[i].au)) i++; if (i < c) { S.plan[i].au = 1; S.golds++; } }
  if (sh.i > 2) S.pt = (sh.many ? 3 : 9) + Q() * 9; S.pq = Q;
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
function again(S, f, w) { freeAll(S, f); f.st = 'edge'; f.i = -1; f.p = 0; f.v = 0; f.go = 0; f.nap = 0; f.wrong = 0; f.stop = 1; f.et = S.t + 3; f.w = Math.min(f.w + w, LATE[2] - 1); f.r = S.M.route[f.e + f.to].slice(); }
function gone(S, f) { freeAll(S, f); f.st = 'gone'; }
/* somebody who drifts past has been tapped */
function greet(S) {
  const q = S.ps; if (!q || q.off || S.over) return ''; q.n++;
  if (q.k === 'hat' && q.n < 3) { q.up = (q.up || 0) + .7; say(S, 'toss', null, q.n); return 'toss'; }
  if (q.k === 'piano' && q.n < 5) { say(S, 'toss', null, q.n); return 'toss'; }
  q.off = .01; if (q.k === 'door') S.pt = S.t + 2; else if (q.k === 'sheep') S.calm = S.t + 10; else if (q.k === 'fish') { const f = S.fl.filter(f => !f.done && f.st !== 'edge' && f.au !== 1).sort((a, b) => (b.i < 1) - (a.i < 1) || b.i * 9 + b.p - a.i * 9 - a.p)[0]; if (f) { if (!f.au) S.golds++; f.au = 1; f.w = 0; q.to = f.id; } }
  const top = S.tea >= TEA; if (q.k === 'pot') S.tea = Math.min(TEA, S.tea + 1); else if (q.k === 'star') { for (const f of S.fl) if (f.w > 0) f.w = Math.max(0, f.w - 6); } else if (q.k === 'band') S.dbl = S.t + 12;
  const n = { snail: 3, hat: 6, piano: 8, door: 2, pot: top ? 3 : 1 }[q.k] || 1; S.st += n; say(S, 'greet', null, q.k); return q.k;
}
/* does everybody wait for everybody? */
function knot(S, f) {
  const seen = []; let c = f;
  while (c) { if (!standing(c)) return null; if (seen.includes(c)) return seen.slice(seen.indexOf(c)); seen.push(c); const w = nextWay(S, c); if (!w) return null; const h = w.zs.map(z => S.z[z.n]).find(i => i && i !== c.id); c = h ? S.fl.find(q => q.id === h) : null; if (c && c.tail.length && c.st === 'fly') return null; }
  return null;
}
function step(S) {
  if (S.over) return; S.t += DT; S.n++;
  while (S.pi < S.plan.length && S.plan[S.pi].t <= S.t) { const q = S.plan[S.pi++]; S.fl.push({ id: S.ids++, k: q.k, e: q.e, to: q.p, r: S.M.route[q.e + q.p].slice(), i: -1, p: 0, v: FLY[q.k].sp, st: 'edge', w: has(S, 'mint') && S.pi % 3 === 0 ? -5 : q.w, go: 0, hold: 0, dw: 0, nap: 0, tail: [], et: S.t, at: -9, qt: 0, wrong: 0, boost: 0, told: 0, done: 0, tangle: 0, tries: 0, au: q.au || 0, stop: 0 }); }
  if (S.ps) { const q = S.ps; q.t += DT; if (q.off) q.off += DT; if (q.t > 13.2 || q.off > .8) S.ps = null; }
  else if (S.t > S.pt) { const Q = S.pq, l = Object.keys(PASS).filter(k => k !== S.pl && (k !== 'fish' || S.fl.some(f => !f.done && f.st !== 'edge' && f.au !== 1)) && (k !== 'star' || S.fl.some(f => f.w > 4))), k = l[Q() * l.length | 0]; S.pl = k; S.ps = { k, t: 0, d: Q() < .5 ? 1 : -1, y: 2.9 + Q() * 3.6, n: 0, off: 0 }; S.pt = S.t + (S.sh.many ? 15 : 26) + Q() * 10; say(S, 'pass', null, k); }
  if (S.rule === 'rockets') {
    if (!S.rk && S.t > S.nr) { const zs = S.M.zones.filter(z => /^[XYR]/.test(z)); S.rk = { z: zs[(S.t * 7 | 0) % zs.length], t: 0, on: false }; say(S, 'fuse', null, S.rk.z); }
    if (S.rk) { S.rk.t += DT; if (!S.rk.on && S.rk.t > FUSE) { S.rk.on = true; const f = S.fl.find(q => q.id === S.z[S.rk.z]); if (f && f.st === 'fly' && way(S, f).zs.some(z => z.n === S.rk.z)) { f.boost = 3; f.soot = 1; spill(S, 1, 'soot', f); } say(S, 'bang', null, S.rk.z); } if (S.rk.t > FUSE + 2.5) { S.rk = null; S.nr = S.t + 11; } }
  }
  serve(S);
  const crow = S.fl.some(f => FLY[f.k].crow && f.st === 'hold');
  for (const f of S.fl.slice()) {
    const K = FLY[f.k], pa = K.pa * (S.sh.soft || S.calm > S.t ? 0 : .95 + S.sh.tw * .1) * (has(S, 'biscuits') ? .8 : 1) * (1 - S.ease) * (crow && !K.crow ? 1.5 : 1); f.boost = Math.max(0, f.boost - DT); if (f.au === 1 && !f.done && f.w >= MELT) { f.au = 2; say(S, 'dull', f); }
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
          S.last = S.t; S.log.push([KINDS.indexOf(f.k), S.M.perches.indexOf(f.to), L]); f.non = !f.stop && L < 1; S.ch = f.non ? Math.min(5, S.ch + 1) : 0; if (f.non) S.non++; if (f.au === 1) S.gold++; f.pay = (1 + S.ch + (f.au === 1 ? 5 : 0) + (S.beads && S.beads % 5 === 0 ? 2 : 0)) * (S.sh.pay || 1) * (S.dbl > S.t ? 2 : 1); S.st += f.pay; say(S, 'land', f, S.beads);
        } else if (!nx) gone(S, f);
        else if (f.go === 1) { const over = f.p - w.len; leave(S, f); f.p = over; }
        else if (K.glide && nx.man) { say(S, 'round', f); if (f.tries++) spill(S, 1, 'missed', f); else say(S, 'missed', f, 0); again(S, f, 4); }
        else { f.p = w.len; f.v = 0; f.st = 'hold'; f.hold = 0; f.stop = 1; say(S, 'hold', f); }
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
const SKY = SHIFTS.length, fresh = () => ({ v: 1, at: 0, got: {}, tools: [], on: [], offer: null, finds: [], dry: 0, art: {}, seen: {}, seed: 1, plays: 0, mute: false, end: 0, skies: 0, sky: 1, beads: 0, downs: 0, lost: 0, st: 0, town: [], eve: {}, eart: {}, met: {}, golds: 0, nons: 0, lan: 0 });
function mend(o) {
  const B = fresh(); if (!o || typeof o !== 'object' || o.v !== 1) return B; const int = (x, a, b, d) => Number.isInteger(x) && x >= a && x <= b ? x : d, arr = (x, ok, n) => Array.isArray(x) ? [...new Set(x.filter(ok))].slice(0, n) : [];
  B.at = int(o.at, 0, SKY, 0); if (o.got && typeof o.got === 'object') for (let i = 0; i < SKY; i++) { const g = int(o.got[i], 0, 7, 0); if (g) B.got[i] = g; }
  B.tools = arr(o.tools, t => Object.hasOwn(TOOLS, t), 12); B.on = arr(o.on, t => B.tools.includes(t), 3); B.offer = Array.isArray(o.offer) ? arr(o.offer, t => Object.hasOwn(TOOLS, t) && !B.tools.includes(t), 3) : null; if (B.offer && !B.offer.length) B.offer = null;
  B.finds = arr(o.finds, x => Number.isInteger(x) && x >= 0 && x < FINDS.length, FINDS.length); B.dry = int(o.dry, 0, 9, 0); if (o.art && typeof o.art === 'object') for (let i = 0; i < SKY; i++) if (typeof o.art[i] === 'string' && /^[a-p0-9]{3,120}$/.test(o.art[i])) B.art[i] = o.art[i];
  if (o.seen && typeof o.seen === 'object') for (const k of Object.keys(o.seen).slice(0, 60)) if (/^[a-z0-9]{1,12}$/.test(k)) B.seen[k] = 1;
  B.seed = int(o.seed, 1, 1e9, 1); B.plays = int(o.plays, 0, 1e9, 0); B.mute = o.mute === true; B.end = o.end === 1 ? 1 : 0; B.skies = int(o.skies, 0, 1e9, 0); B.sky = int(o.sky, 1, 1e9, 1); B.beads = int(o.beads, 0, 999, 0); B.downs = int(o.downs, 0, 1e9, 0); B.lost = int(o.lost, 0, 99, 0);
  /* from before there were stamps: everybody who ever came down has brought one */
  B.st = int(o.st, 0, 1e9, Math.min(B.downs, 400)); B.town = arr(o.town, t => TOWN.some(q => q[0] === t), TOWN.length); B.lan = int(o.lan, 0, 1e9, 0); B.golds = int(o.golds, 0, 1e9, 0); B.nons = int(o.nons, 0, 1e9, 0);
  if (o.eve && typeof o.eve === 'object') for (let i = 0; i < EVES.length; i++) { const g = int(o.eve[i], 0, 7, 0); if (g) B.eve[i] = g; } if (o.eart && typeof o.eart === 'object') for (let i = 0; i < EVES.length; i++) if (typeof o.eart[i] === 'string' && /^[a-p0-9]{3,120}$/.test(o.eart[i])) B.eart[i] = o.eart[i]; if (o.met && typeof o.met === 'object') for (const k in PASS) B.met[k] = int(+o.met[k], 1, 1e6, 0) || undefined; for (const k in B.met) if (!B.met[k]) delete B.met[k];
  if (B.at < SKY) B.end = 0; return B;
}
const shapes = B => Object.values(B.got).reduce((a, g) => a + (g & 1) + (g >> 1 & 1) + (g >> 2 & 1), 0), slots = B => { const n = shapes(B); return n >= 32 ? 3 : n >= 14 ? 2 : 1; };
const eveOpen = (B, tw) => SHIFTS.every(s => s.tw !== tw || B.got[s.i]);
const artOf = S => S.log.slice(0, 40).map(([k, p, l]) => String.fromCharCode(97 + k) + p + l).join('');
/* one new thing for the sill after each of these, however and whenever they were done */
const GIFTS = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 31, 33], owed = B => GIFTS.filter(i => B.got[i]).length - B.tools.length;
const offer = (B, R) => { if (B.offer || owed(B) < 1) return; const l = Object.keys(TOOLS).filter(t => !B.tools.includes(t)), o = []; while (o.length < 3 && l.length) o.push(l.splice(R() * l.length | 0, 1)[0]); if (o.length) B.offer = o; };
/* a sky nobody has seen: rolled until a careful program gets everybody down */
function newSky(n, v) { /* v: the wilder of the two. More guests, evening paint, double stamps */
  v = v ? 1 : 0; const sk = v ? { pay: 2, gold: 3, th: 7 + n % 3, v } : { many: 1 };
  for (let k = 0; k < 40; k++) {
    const R = rng(n * 977 + k * 31 + 5 + v * 50021), maps = Object.keys(MAPS).filter(m => m !== 'well' && m !== 'row'), map = maps[R() * maps.length | 0], rules = ['', 'fog', 'wind', 'night', 'rockets'], rule = map === 'pond' || map === 'line' ? rules[R() * 3 | 0] : rules[R() * 5 | 0], bag = KINDS.slice().sort(() => R() - .5).slice(0, 5 + v), hard = Math.min(1, n / 25 + v * .35);
    const tw = rule === 'fog' ? 3 : rule === 'wind' ? 4 : rule === 'night' ? 5 : rule === 'rockets' ? 6 : map === 'pond' ? 1 : map === 'line' ? 2 : 0;
    const sh = { ...sk, i: 100 + n + v * 1e6, sky: n, tw, rule: rule || '-', n: 'new sky ' + n, map, mix: 'stork ' + bag.join(' '), c: 16 + (hard * 8 | 0), gap: ({ pond: 5, line: 3.8, ring: 3.3, neck: 3.4 }[map] || 3) * (1.1 - .16 * hard) * (v ? .8 : 1) }, seed = n * 13 + k + v * 7;
    if (runBot(start({ sh, seed }), .97, seed).over === 1) return { sh, seed };
  }
  return { sh: { ...SHIFTS[13], ...sk, i: 100 + n + v * 1e6, sky: n, n: 'new sky ' + n }, seed: n };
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
const COL = { r: RED, b: BLU, y: YEL, k: INK, w: WHT, g: GRN, o: ORA, p: PNK, s: GRY, n: '#8a5a3a', l: '#8fc1d8', d: '#39446b', e: '#d9b27c' };
const GL = new Map(), parts = s => { let l = GL.get(s); if (!l) GL.set(s, l = s.split(';').map(p => { const a = p.trim().split(' '); return [a[0], a.slice(1, -1).map(Number), a[a.length - 1]]; })); return l; };
function glyph(s, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'butt'; for (const a of parts(s)) { const n = a[1], c = COL[a[2]]; a[0] === 'c' ? disc(n[0], n[1], n[2], c) : a[0] === 't' ? tri(n[0], n[1], n[2], c) : a[0] === 'r' ? box(n[0], n[1], n[2], n[3], c) : a[0] === 'h' ? half(n[0], n[1], n[2], n[3] * Math.PI / 2, c) : a[0] === 'q' ? quart(n[0], n[1], n[2], n[3] * Math.PI / 2, c) : a[0] === 'o' ? ring(n[0], n[1], n[2], n[3], c) : line(n[0], n[1], n[2], n[3], n[4], c); } g.restore(); }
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
/* what is in the parcels: it jumps out of the chimney once it has been delivered */
const LCOLS = [YEL, ORA, PNK, '#8fc1d8', '#9fd08a'];
const CONT = [
  'r -8 0 16 8 p;r -8 -3 16 4 w;r -1 -9 2 6 b;c 0 -10 1.800 o', 'l -9 3 5 3 2.500 y;l -9 6 5 6 2.500 y;t 7 4.500 5 y;l -9 3 -9 6 2.500 y', 'c 0 2 7 w;o 0 2 7 1.200 k;c -2.500 1 1 k;c 2.500 1 1 k;h 0 -2 5 2 b', 'r -2 -9 6 11 r;r -8 2 12 6 r;r -2 -6 6 2 w;r -8 6 12 2 k', 'h 0 2 9 2 y;r -9 2 18 3 o;c -4 -2 1.200 w;c 1 -4 1.200 w;c 5 -1 1.200 w',
  'c -2 0 6 o;t 7 1 4 o;c -4 -1 1.200 k', 'r -7 -8 14 16 b;r -7 -8 3 16 k;r -1 -4 6 2 w;r -1 0 6 2 w', 'c 0 -4 5 n;c -4 -8 2.200 n;c 4 -8 2.200 n;c 0 5 6 n;c -1.500 -5 .8 k;c 1.500 -5 .8 k;c 0 5 3 e', 'r -3 0 6 8 o;c 0 -4 6 g;c -5 -1 3.500 g;c 5 -1 3.500 g', 'h 0 0 9 2 r;r -8 0 16 6 w;r -2 1 4 5 k',
  'c -5 5 3.500 k;c 6 5 3.500 k;r -6 -3 12 6 r;l 4 -3 8 -8 2 k', 'l 0 -9 0 9 2 n;c 0 3 5 o;c 0 -2 3.500 o;c 0 3 1.500 k', 't 0 2 8 y;c -2 3 1.200 o;c 2 0 1.200 o;c 2 5 1.200 o', 'r -7 -2 14 9 l;r -7 -2 14 2 w;t -2 4 3 o;l -5 -7 0 -3 1.500 k', 'c 0 0 8 l;h 0 0 8 1 g;c 3 -3 2 g;o 0 0 8 1.200 k', 'r -6 -6 12 13 w;h 0 -6 6 2 w;c -2 -5 1.300 k;c 3 -5 1.300 k;t -4 8 2 w;t 4 8 2 w'
];
/* the street. 10 units to each side, standing on 10 */
const TOWNART = {
  tree: 'r -1.500 0 3 10 n;c 0 -5 8 g;c -5 0 4.500 g;c 5 0 4.500 g;c 3 -6 1.500 r;c -3 -3 1.500 r', lamp: 'r -1 -9 2 19 k;h 0 -9 4.500 2 k;c 0 -8 2.800 y;r -3 8.500 6 1.500 k', bench: 'r -9 1 18 2.500 r;r -9 -3 18 2 r;r -7 3 2 7 k;r 5 3 2 7 k', bakery: 'r -9 -4 18 14 w;r -10 -7 20 4 r;h -6 -3 2.500 0 w;h 0 -3 2.500 0 w;h 6 -3 2.500 0 w;r -7 1 7 5 l;r 2 1 5 9 n;h 0 -9 5 2 o;r -5 -9 10 1.500 n', cat: 'h 0 10 6 2 k;c 4 2 3.500 k;t 2 -1 1.800 k;t 6 -1 1.800 k;l -5 8 -9 1 1.600 k;c 3 2 .7 y;c 5.500 2 .7 y', kiosk: 'r -7 -3 14 13 b;t 0 -6 9 y;r -5 0 10 5 w;r -5 1 3 3 r;r -1 1 3 3 k',
  mill: 't 0 0 13 w;r -6 7 12 3 w;h 0 -9 4 2 r;r -1.500 4 3 6 n;c 0 -2 1.500 b', fountain: 'h 0 5 9 0 s;r -10 4 20 2 s;r -1 -3 2 8 s;c 0 -4 2 s;l 0 -5 -6 3 1.200 l;l 0 -5 6 3 1.200 l;l 0 -5 -3 3 1.200 l;l 0 -5 3 3 1.200 l', school: 'r -10 -1 20 11 e;t 0 -4 7 r;r -8 2 4 4 w;r 4 2 4 4 w;r -2 3 4 7 b;c 0 -4 1.800 w;r -.5 -14 1 5 k;r .5 -14 5 3 y', bike: 'o -5 5 4 1.300 k;o 5 5 4 1.300 k;l -5 5 0 5 1.300 r;l 0 5 3 -1 1.300 r;l -5 5 -3 -1 1.300 r;l -3 -1 3 -1 1.300 r;l 5 5 3 -3 1.300 r;l 1 -3 5 -3 1.300 k;l -5 -2 -1 -2 1.600 k', glass: 'r -9 -1 18 11 l;h 0 -1 9 2 l;l 0 -10 0 10 1 w;l -9 -1 9 -1 1 w;l -4.500 -8 -4.500 10 1 w;l 4.500 -8 4.500 10 1 w;c -2 6 2 r;c 2.500 7 1.500 g;c -6 8 1.500 g', clock: 'r -5 -12 10 22 e;r -5 -12 5 22 w;t 0 -16 7 b;c 0 -6 3.800 w;o 0 -6 3.800 1 k;l 0 -6 0 -8.500 1 k;l 0 -6 2 -5 1 r;r -1.500 4 3 6 k',
  wash: 'r -9 -2 18 12 p;r -10 -5 20 4 b;o -4 4 3 1.500 k;o 4 4 3 1.500 k;l -9 -9 9 -9 .8 k;r -7 -9 3 4 r;r -2 -9 4 3 w;r 4 -9 3 4 y', dome: 'r -8 1 16 9 w;h 0 1 9 2 d;l 1 -2 8 -11 3 y;r -2 4 4 6 k', statue: 'r -5 4 10 6 s;r -6 3 12 2 s;l 0 3 0 -3 1.200 s;h 0 -4 5 0 s;l 3 -4 5 -9 1.800 s;c 5 -10 2 s;l 6 -10 10 -9 1.200 s', pond: 'h 0 6 10 0 l;r -10 5 20 2 l;h -4 4 3 0 w;c -2 2 1.600 w;l -1 2 1 2.500 1 o;h 5 5 2.500 0 y;c 3.500 3 1.300 y;l 3 3 1 3.500 1 o', wheel: 'l 0 -4 -6 10 1.800 k;l 0 -4 6 10 1.800 k;o 0 -4 10 1.300 b', stage: 'r -10 -4 20 14 r;t 0 -7 9 y;r -6 -1 12 11 k;q -6 -1 6 0 o;q 6 -1 6 1 o;c 0 -7 2 w',
  tram: 'r -10 -3 20 10 y;r -10 3 20 2 r;r -8 -1 4 3.500 l;r -2 -1 4 3.500 l;r 4 -1 4 3.500 l;c -6 8 2 k;c 6 8 2 k;l 0 -3 3 -9 1 k;l -10 -9 10 -9 .6 k', sea: 'r -4 -12 8 22 w;r -4 -8 8 4 r;r -4 0 8 4 r;r -5 -13 10 1.500 k;r -2.500 -17 5 4 y;h 0 -17 3.500 2 k;r -8 8.500 16 1.500 s', stall: 'r -7 3 14 7 o;r -8 1 16 2.500 w;l -3 1 -6 -7 .7 k;l 0 1 0 -9 .7 k;l 3 1 6 -6 .7 k;c -6 -9 3.500 r;c 0 -12 3.500 b;c 6 -8 3.500 y', band: 'r -9 6 18 4 w;h 0 -3 10 2 g;r -8 -3 1.500 9 w;r 6.500 -3 1.500 9 w;r -3 -3 1 9 w;r 2 -3 1 9 w;c 0 -13 1.300 y;c -4 4 1.800 r;c 4 4 1.800 b', post: 'r -10 -3 20 13 y;r -10 -6 20 3.500 k;r -5 -12 10 6 y;r -3.500 -11 7 4.500 w;l -3.500 -11 0 -8.500 .8 k;l 3.500 -11 0 -8.500 .8 k;r -8 0 4 4 w;r 4 0 4 4 w;r -2 1 4 9 r', nest: 'r -3 -6 6 16 r;r -3 -6 3 16 o;h 0 -8 7 0 n;l -8 -8 8 -8 1.500 n;h -2 -9 4 2 w;c 2 -14 2 w;l 0 -11 2 -14 1.300 w;l 3.500 -14 7 -13 1.200 r;c 2.400 -14.300 .6 k;c -4 -10 1.300 y;c 5 -9.500 1.100 y'
};
const SAILS = (x, y, r, a, c, n) => { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(a + i * TAU / n); box(-r * .06, -r, r * .12, r, INK); box(r * .06, -r, r * .22, r * .72, c); g.restore(); } };
/* one thing of the street, standing at x, y. k is its size, t moves it (0 in the sky while it is played) */
function thing(id, x, y, k, t) {
  const Y0 = y - 10 * k; glyph(TOWNART[id], x, Y0, k);
  if (id === 'mill') SAILS(x, Y0 - 8 * k, 11 * k, t * .7, RED, 4); else if (id === 'wheel') for (let i = 0; i < 8; i++) { const a = t * .4 + i * TAU / 8, u = x + Math.cos(a) * 10 * k, v = Y0 - 4 * k + Math.sin(a) * 10 * k; line(x, Y0 - 4 * k, u, v, .6 * k, INK); box(u - 1.6 * k, v, 3.2 * k, 2.6 * k, [RED, YEL, GRN, ORA][i % 4]); }
  else if (!t) return; else if (id === 'sea') { g.save(); g.globalAlpha = .35; poly([x, Y0 - 15 * k, x + Math.cos(t) * 40 * k, Y0 - 22 * k, x + Math.cos(t) * 40 * k, Y0 - 8 * k], YEL); g.restore(); } else if (id === 'bakery') for (let i = 0; i < 2; i++) { const q = (t * .35 + i / 2) % 1; g.globalAlpha = .6 * (1 - q); disc(x + 6 * k + Math.sin(q * 5) * k, Y0 - (9 + q * 11) * k, (1 + q * 2) * k, WHT); g.globalAlpha = 1; } else if (id === 'cat') line(x - 5 * k, Y0 + 8 * k, x - 9 * k, Y0 + (1 + Math.sin(t * 2.4) * 2) * k, 1.6 * k, INK);
  else if (id === 'nest') flyer('stork', x + 9 * k, Y0 - (17 + Math.sin(t * .8) * 2) * k, 4 * k, -1, t, 0); else if (id === 'band') for (let i = 0; i < 2; i++) { const q = (t * .5 + i / 2) % 1; g.globalAlpha = 1 - q; disc(x + (i ? 5 : -5) * k, Y0 - (4 + q * 12) * k, 1.1 * k, INK); line(x + (i ? 6 : -4) * k, Y0 - (4 + q * 12) * k, x + (i ? 6 : -4) * k, Y0 - (8 + q * 12) * k, .7 * k, INK); g.globalAlpha = 1; }
}
/* who drifts past. s: how often it was tapped, o: seconds since it was done */
const PASSART = {
  snail: 'c 0 -11 6 r;c -2 -13 1.500 w;l 0 -5 0 2 .8 k;c -1 4 5 o;c -1 4 2.500 y;r -7 8 14 2.500 e;l 6 9 8 3 1.600 e;c 8 2 1.200 k', pot: 'c 0 2 7 b;t 0 -6 3 y;l 6 0 11 -5 3 b;o -7 2 3.500 1.600 b;h 0 2 7 0 d;c 2 0 1.400 w;c 2.500 0 .7 k;t -3 -9 4 w;t 3 -9 4 w', star: 'c 0 0 6 y;c -2 -1 1 k;c 2.500 -1 1 k;l -1.500 3 2 3 1 k', hat: 'r -9 3 18 3 k;r -6 -8 12 11 k;r -6 0 12 3 r;c 3 -4 1.500 y',
  band: 'r -9 -6 5 13 r;r 4 -6 5 13 r;r -4 -5 2 11 w;r -2 -6 2 13 k;r 0 -5 2 11 w;r 2 -6 2 13 k;c -6.500 -3 1 w;c -6.500 1 1 w;c 6.500 -3 1 w;c 6.500 1 1 w', piano: 'r -9 -7 18 15 k;r -9 0 18 4 w;r -7 0 1.500 2.500 k;r -3 0 1.500 2.500 k;r 1 0 1.500 2.500 k;r 5 0 1.500 2.500 k;r -8 8 2 3 k;r 6 8 2 3 k;l -9 -7 0 -16 .8 k;l 9 -7 0 -16 .8 k;c 0 -18 3.500 r', door: 'r -7 -10 14 21 w;r -5 -8 10 19 g;c 3 2 1.300 y;r -3 -6 6 6 l', fish: 'c -1 0 6.500 l;t 8 1 4.500 b;h -1 0 6.500 0 b;c -4 -1.500 1.300 w;c -4.300 -1.500 .7 k;r -5 7 7 6 y;r -2.500 7 2 6 r', sheep: 'c -4 0 4.500 w;c 1 -3 4.500 w;c 4 1 4.500 w;c -1 3 4.500 w;c 8 -2 3 k;c 9 -3 .8 w;r -4 6 1.600 5 k;r 2 6 1.600 5 k'
};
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
  non: (n, tw) => { const i = Math.min(n - 1, 10); tone(hz(SCALE[i + 2], tw) * 2, .4, .09, 'sine', .09); }, gold: () => [12, 16, 19, 24].forEach((n, i) => tone(392 * 2 ** (n / 12), .5, .09, 'triangle', .05 + i * .06)), dull: () => tone(700, .25, .06, 'sine', 0, 350), pass: () => { tone(1320, .18, .05, 'sine'); tone(1760, .25, .04, 'sine', .12); }, greet: () => [0, 4, 7].forEach((n, i) => tone(660 * 2 ** (n / 12), .25, .09, 'triangle', i * .07)), build: () => { puff(.15, .35, 180); tone(196, .25, .18, 'triangle'); [0, 7, 12, 16].forEach((n, i) => tone(392 * 2 ** (n / 12), .4, .1, 'triangle', .12 + i * .08)); }, no: () => tone(240, .12, .1, 'triangle', 0, 200),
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
  { p: '#1b2036', i: PAP, b: '#303857', big: ['#28304d', '#3a3355', '#22405a'], sky: '#121629', n: '#59618a' },
  { p: '#f3dfc6', i: INK, b: '#e2c6a4', big: ['#f0a98f', '#f4cb63', '#a9bfda'], sky: '#d9b994' },
  /* the evenings */
  { p: '#f4bd94', i: INK, b: '#e3a27d', big: ['#ee8266', '#f8d58c', '#c98aa6'], sky: '#b56d80', w: YEL },
  { p: '#143d47', i: PAP, b: '#285763', big: ['#1d4d59', '#2c6b66', '#57496d'], sky: '#0c2a32', n: '#6d97a0' },
  { p: '#3c2448', i: PAP, b: '#5a3d68', big: ['#522f60', '#85405c', '#343f75'], sky: '#281533', n: '#9a7bab' }
];
const VANE = { row: [1.4, 7.6], cross: [5, 8.3], well: [1.6, 7.6], pond: [5, 8.8], line: [6, 6.5], loom: [4.35, 7.9], ring: [5, 4.7], fan: [3.35, 8.1], braid: [5, 4.7], slope: [5, 9.3], neck: [3.3, 8.4] };
const themeOf = sh => sh.th === undefined ? sh.tw : sh.th;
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
function house(M, n, i, T) {
  const [x, y] = perchAt(M, n), w = R * 2.1, bot = H + 4, night = !!T.n, wall = ['#fffaf0', '#e9d6ab', '#d3dde2'][i % 3], w2 = night ? ['#4a5279', '#5b4f78', '#3d5f78'][i % 3] : wall;
  if (M.pegs) { box(x - R * .1, y, R * .2, bot - y, T.i); mark(i, x, y + R * 1.7, R * .62); g.lineWidth = 2; return; }
  if (n[0] === 'q') { box(x - R * .55, y + R * .5, R * 1.1, bot - y, w2); box(x, y + R * .5, R * .55, bot - y, 'rgba(0,0,0,.1)'); g.save(); g.translate(x, y); g.scale(1, .72); half(0, 0, R * 1.75, 0, MARKC[i % 3]); g.restore(); g.save(); g.translate(x, y); g.scale(1, .24); disc(0, 0, R * 1.75, '#7fb4cf'); disc(-R * .3, R * .3, R * .8, '#a5cfe2'); g.restore(); mark(i, x, y + R * .62, R * .36, WHT); return; }
  const by = y + R * .55; box(x - w * .72, by + R * .9, w * 1.44, bot - by, w2); box(x + w * .1, by + R * .9, w * .62, bot - by, 'rgba(0,0,0,.09)');
  if (i % 3 === 0) { half(x, by + R * .95, w * .72, Math.PI, RED); } else if (i % 3 === 1) poly([x - w * .82, by + R * .95, x, by - R * .1, x + w * .82, by + R * .95], BLU); else { box(x - w * .72, by + R * .15, w * 1.44, R * .85, YEL); box(x + w * .1, by + R * .15, w * .62, R * .85, 'rgba(0,0,0,.09)'); }
  box(x - R * .5, y, R, R * 1.05, INK); box(x - R * .64, y - R * .06, R * 1.28, R * .24, T.i === INK ? INK : '#59618a'); 
  mark(i, x, by + R * 1.75, R * .4); for (let k = 0; k < 9; k++) { const yy = by + R * (2.6 + k * .95); if (yy > H) break; for (const d of [-1, 1]) box(x + d * w * .36 - R * .2, yy, R * .4, R * .5, (k * 3 + i + d) % 4 ? (night ? YEL : T.w || INK) : (night ? '#2b3152' : '#c6b48f')); }
}
function bake(M, tw, k, th) {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const old = g; g = c.getContext('2d'); g.scale(PR, PR); const T = THEME[th], rr = rng(tw * 77 + k * 13 + M.id.length); box(0, 0, W, H, T.p);
  /* the poster behind it all */
  const D = Math.max(W, H * .8), S0 = Math.min(W, H), o = tw + k;
  disc(W * (.2 + (o % 3) * .28), H * .36, S0 * .36, T.big[0]); g.save(); g.translate(W * (.86 - (o % 2) * .7), H * .74); g.rotate((o % 4) * Math.PI / 2); half(0, 0, S0 * .4, 0, T.big[1]); g.restore(); quart(o % 2 ? 0 : W, 0, D * .34, o % 2 ? 0 : Math.PI / 2, T.big[2]); poly([W * .5, H * .16, W * .5 + S0 * .3, H * .62, W * .5 - S0 * .3, H * .62], T.big[2]); if (WIDE) { ring(W * .84, H * .32, S0 * .2, S0 * .05, T.big[1]); disc(W * .1, H * .66, S0 * .13, T.big[2]); }
  for (let i = 0; i < 5; i++) box(W * rr(), H * (.1 + .6 * rr()), S0 * .2, 3 * U, T.b);
  if (T.n) for (let i = 0; i < 46; i++) { const x = W * rr(), y = H * .75 * rr(); i % 6 ? disc(x, y, 1 + rr() * 1.3, '#8b93b8') : tri(x, y, 3.5 * U, YEL); }
  /* far roofs */
  let x = -20; while (x < W + 20) { const w = (34 + rr() * 58) * U * (WIDE ? 1.25 : 1), h = (BOT + 46) + (30 + rr() * 90) * U, y = H - h, q = rr() * 4 | 0; box(x, y, w, h + 4, T.sky); if (q === 0) half(x + w / 2, y + 1, w / 2, Math.PI, T.sky); else if (q === 1) poly([x, y + 1, x + w / 2, y - w * .5, x + w, y + 1], T.sky); else if (q === 2) quart(x + w, y + 1, w, Math.PI, T.sky); else box(x + w * .6, y - 14 * U, w * .2, 16 * U, T.sky); x += w + (rr() < .3 ? 10 * U : 0); }
  /* what the stamps have built stands among the far roofs */
  { const ts = TOWN.filter(q => B.town.includes(q[0])), ends = M.perches.map(n => perchAt(M, n)[0]).sort((p, q) => p - q); for (const w of [0, 1, 2]) { const r0 = ts.filter(q => q[3] === w), z = (w ? 1.5 : 1.4) * U * (WIDE ? 1.2 : 1), sw = 22 * z, at0 = []; if (!r0.length) continue;
    for (let j = 0; j <= ends.length; j++) { const l = j ? ends[j - 1] + R * 1.6 : 2, r = j < ends.length ? ends[j] - R * 1.6 : W - 2, n = (r - l) / sw | 0; if (n === 1 && ((j + k) % 3 === 0) !== (w === 1)) continue; /* like bricks: the middle row stands over the gaps */ const o = w === 1 && n > 1 ? 1 : 0; for (let i = 0; i < n - o; i++) at0.push(l + (i + .5 + o / 2) * (r - l) / n); } const st = Math.max(1, at0.length / r0.length); if (T.n) COL.k = '#aab0cc'; /* the newest two are always there, the rest take turns */ r0.sort((p, q) => B.town.indexOf(q[0]) - B.town.indexOf(p[0])); const rest = r0.splice(2); for (let i = 0; i < rest.length; i++) r0.push(rest[(i + k * 3) % rest.length]); g.globalAlpha = w ? 1 : .8; for (let i = 0; i < Math.min(at0.length, r0.length); i++) thing(r0[i][0], at0[Math.floor((i + .5) * st)], H - BOT - 46 - [72, 36, 0][w] * U, z, 0); COL.k = INK; g.globalAlpha = 1; } }
  for (let i = Math.max(0, B.lan - 14); i < B.lan; i++) { const u = W * ((i * .618 + .07) % 1), v = TOP + 100 * U + H * .4 * ((i * .37) % 1); rbox(u - 4 * U, v - 5 * U, 8 * U, 10 * U, 3 * U, LCOLS[(i / 10 | 0) % 5]); box(u - 3 * U, v + 5 * U, 6 * U, 2 * U, RED); }
  M.perches.forEach((n, i) => house(M, n, i, T));
  if (M.pegs) { const [a, y] = perchAt(M, 'p1'); line(0, y + 2, W, y + 2, 3 * U, T.i); for (let i = 0, q = a - R * 3; q < W; i++, q += R * 1.35) if (M.perches.every(n => Math.abs(perchAt(M, n)[0] - q) > R * 1.2)) { const c = [BLU, RED, YEL, WHT, GRN][i % 5]; i % 2 ? box(q - R * .4, y, R * .8, R * 1.1, c) : poly([q - R * .4, y, q + R * .4, y, q + R * .5, y + R * .9, q + R * .1, y + R * .5, q - R * .5, y + R * .9], c); } }
  /* the ways, a band and a thin line */
  g.lineCap = 'round'; g.lineJoin = 'round'; for (const w of M.ways) { if (w.b === 'o' && M.pegs) continue; trace(w.i, 0, 1); g.lineWidth = R * 1.15; g.strokeStyle = T.b; g.stroke(); } for (const w of M.ways) { trace(w.i, 0, 1); g.lineWidth = 1.6 * U; g.strokeStyle = T.n || (T.w ? '#9c5f4a' : '#9a8d74'); g.setLineDash([2 * U, 7 * U]); g.stroke(); g.setLineDash([]); }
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
/* each face of a lamp is painted once and kept */
let LP = {}, LPK = ''; function lampPic(x, y, st, T) { const k = [R, U, PR, T.i].join(), z = Math.ceil(Math.max(9, R * .44) + 3 * U + 2); if (k !== LPK) { LPK = k; LP = {}; } let c = LP[st]; if (!c) { c = LP[st] = document.createElement('canvas'); c.width = c.height = Math.ceil(z * 2 * PR); const m = g; g = c.getContext('2d'); g.scale(PR, PR); lamp(z, z, st, 0, T); g = m; } g.drawImage(c, Math.round((x - z) * PR) / PR, Math.round((y - z) * PR) / PR, c.width / PR, c.height / PR); }
const LCOL = ['#58b368', YEL, ORA, RED];
function clockOf(f, x, y, r) { const w = clamp(f.w, 0, LATE[3]); if (w < 2.5) return; const L = lvl(f), p = L > 2 ? 1 + .12 * Math.sin(now * 9) : 1; r *= p; disc(x, y, r + 2 * U, INK); disc(x, y, r, WHT); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * w / LATE[3]); g.closePath(); g.fillStyle = S.calm > S.t ? '#8fc1d8' : L ? LCOL[L] : '#cdbf9f'; g.fill(); }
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
  const M = S.M, tw = S.sh.tw, th = themeOf(S.sh), T = THEME[th], key = M.id + tw + W + 'x' + H + S.sh.i + '.' + B.town.length + '.' + B.lan; if (key !== bgKey) { lay(M); BG = bake(M, tw, S.sh.i % 7, th); bgKey = key; V = {}; } g.drawImage(BG, 0, 0, W, H);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (S.rule === 'wind') { g.globalAlpha = .55; for (let i = 0; i < (WIDE ? 26 : 13); i++) { const sp = 60 + i * 13 % 50, x = ((i * 97.3 + now * sp * S.wind) % (W + 120) + W + 120) % (W + 120) - 60, y = TOP + 60 + (i * 61.7) % (H * .72), l = 26 + i * 7 % 30; line(x, y, x - l * S.wind, y, 2.4 * U, WHT); half(x, y - 4 * U, 4 * U, S.wind > 0 ? -Math.PI / 2 : Math.PI / 2, WHT); } g.globalAlpha = 1; }
  /* whose piece of sky it is */
  for (const f of S.fl) { if (f.i < 0 || f.st === 'gone' || hidden(S, f)) continue; const w = way(S, f), c = KCOL[f.k], n = nextWay(S, f); if (f.st === 'fly') { trace(w.i, f.p / w.len, 1); g.globalAlpha = .62; g.lineWidth = R * .62; g.strokeStyle = c; g.stroke(); g.globalAlpha = 1; } if (n && f.go === 1) { trace(n.i, 0, n.b === f.to && !f.done ? .8 : 1); g.globalAlpha = .62; g.lineWidth = R * .62; g.strokeStyle = c; g.stroke(); g.globalAlpha = .9; g.lineWidth = 3 * U; g.strokeStyle = WHT; g.setLineDash([5 * U, 12 * U]); g.lineDashOffset = -now * 60; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } else if (n && f.go === 2) { trace(n.i, 0, 1); g.lineWidth = 4 * U; g.strokeStyle = c; g.setLineDash([1, 11 * U]); g.lineDashOffset = -now * 20; g.stroke(); g.setLineDash([]); } }
  if (S.rk) { const [x, y] = zoneSpot(M, S.rk.z), q = S.rk.t / FUSE; if (!S.rk.on) { ring(x, y, R * 1.5, 4 * U, RED); g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 1.5, -Math.PI / 2, -Math.PI / 2 + TAU * q); g.closePath(); g.globalAlpha = .4; g.fillStyle = RED; g.fill(); g.globalAlpha = 1; const h = (1 - q) * (H - y); poly([x - R * .25, y + h, x, y + h - R * .7, x + R * .25, y + h], RED); box(x - R * .18, y + h, R * .36, R * .8, YEL); disc(x, y + h + R * .95, R * .16 + Math.sin(now * 40) * 2, ORA); } else { const k = clamp((S.rk.t - FUSE) / 2.5, 0, 1); g.globalAlpha = 1 - k * k; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = R * (1 + 1.9 * Math.sqrt(k)); mark(i % 3, x + Math.cos(a) * d, y + Math.sin(a) * d, R * .26); } g.globalAlpha = 1; box(x - R * .75, y - R * .14, R * 1.5, R * .28, RED); } }
  /* lamps */
  for (const n in M.at) if (n[0] === 'h' || n[0] === 'q') { const [x, y] = lampAt(M, n), f = S.fl.find(f => { const w = lampOf(S, f); return w && w.a === n; }), ws = M.ways.filter(w => w.a === n), w = f ? lampOf(S, f) : null; let st = 'free'; if (f && f.go === 1) st = 'open'; else if (f && f.go === 2) st = 'wait'; else if (w ? !zfree(S, f, w) : ws.every(w => w.zs.some(z => S.z[z.n]))) st = 'shut'; if (st === 'free' && f && barred(S, f)) st = 'full'; if (n[0] === 'q' && !f) continue; if (st === 'free' && f && standing(f)) { const p = (now * .9) % 1; ring(x, y, R * (.5 + p * .75), 3 * U, T.i); } lampPic(x, y, st, T); }
  if (S.rule === 'wind') { const [a, b] = VANE[M.id], x = X(a), y = Y(b), q = vaneA; box(x - 2 * U, y, 4 * U, R * 1.3, T.i); disc(x, y, R * 1.15, WHT); ring(x, y, R * 1.15, 3 * U, T.i); g.save(); g.translate(x, y); g.scale(q, 1); box(-R * .75, -R * .1, R * 1.2, R * .2, INK); poly([R * .85, 0, R * .3, -R * .4, R * .3, R * .4], RED); half(-R * .35, -R * .1, R * .36, Math.PI, YEL); disc(-R * .02, -R * .42, R * .2, RED); g.restore(); }
  /* who is coming next */
  const see = has(S, 'glass') ? 7 : 2.2; for (const e of M.edges) { const q = S.plan.slice(S.pi).find(q => q.e === e); if (!q || q.t - S.t > see || S.rule === 'fog') continue; const w = M.ways.find(w => w.a === e), o = on(w.i, 0), a = on(w.i, .4), d = Math.sign(a.x - o.x), top = Math.abs(a.x - o.x) < 5, x = top ? o.x + R * 1.5 : d > 0 ? R * .8 : W - R * .8, y = top ? TOP + 62 * U : o.y - R * 1.5; g.globalAlpha = .5 + .3 * Math.sin(now * 6); flyer(q.k, x, y, R * .5, d || 1, 0, 0, { still: 1 }); g.globalAlpha = 1; }
  drawPass(S, T);
  /* everybody */
  const flags = flagged(S), order = S.fl.slice().sort((a, b) => (a.st === 'perch' ? 0 : 1) - (b.st === 'perch' ? 0 : 1)); for (const f of order) {
    const p = where(S, f); let v = V[f.id]; if (!v) v = V[f.id] = { x: p.x, y: p.y, d: p.d || 1, sq: 0, tilt: 0, s: 1 }; const k = 1 - Math.exp(-dt * 16), jump = Math.hypot(p.x - v.x, p.y - v.y) > R * 7; if (jump) { v.x = p.x; v.y = p.y; } v.x += (p.x - v.x) * k; v.y += (p.y - v.y) * k; v.tilt += ((p.tilt || 0) - v.tilt) * k; if (p.d) v.d = p.d; v.sq *= Math.exp(-dt * 7);
    if (hidden(S, f)) { if (f.st !== 'edge' || S.t > f.et) { const q = (now * 1.1 + f.id * .3) % 1; ring(v.x, v.y, R * (.3 + q * 1.1), 3 * U * (1 - q), T.i); half(v.x, v.y + R * .1, R * .34, Math.PI, YEL); box(v.x - R * .4, v.y + R * .1, R * .8, R * .12, INK); disc(v.x, v.y + R * .32, R * .1, RED); } continue; }
    if (T.n) { g.globalAlpha = .16; disc(v.x, v.y, R * 1.5, YEL); g.globalAlpha = 1; }
    if (aim === f.id) ring(v.x, v.y, R * 1.35, 3 * U, T.i);
    if (!f.done && f.st !== 'edge') { const hang = f.k === 'broom' || f.k === 'paper' ? 1.05 : 1.12, px = v.x - v.d * R * .1, py = v.y + R * hang; line(v.x, v.y + R * .3, px, py, 1.5 * U, T.i); if (f.au === 1) { const q = 1 - clamp(f.w / MELT, 0, 1), z = R * (.5 + .2 * q), a = now * .8; g.beginPath(); for (let i = 0; i < 16; i++) { const u = a + i * TAU / 16, d = i % 2 ? z * .68 : z; g.lineTo(px + Math.cos(u) * d, py + R * .12 + Math.sin(u) * d); } g.closePath(); g.fillStyle = YEL; g.fill(); g.lineWidth = 1.5 * U; g.strokeStyle = INK; g.stroke(); } mark(M.perches.indexOf(f.to), px, py + R * .12, R * .3); g.lineWidth = 1.5 * U; g.strokeStyle = T.i; g.stroke(); }
    /* never had to stop: it leaves sparks */
    if (!CALM && !f.stop && f.i > 0 && f.st === 'fly' && !f.done && now - (v.sp || 0) > .09 && bits.length < 120) { v.sp = now; bits.push({ x: v.x - v.d * R * .3, y: v.y, k: 13, c: f.au === 1 ? YEL : WHT, r: R * (.15 + .025 * S.ch), t: 0, d: .5 + S.ch * .07 }); }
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
/* whoever drifts past, with a ring while a tap would do something */
const passSpot = q => { const [x, y] = passAt(q); return [X(x), Y(y)]; };
function drawPass(S, T) { const q = S.ps; if (!q) return; const [x, y] = passSpot(q), k = R * .115 * (q.off ? 1 + q.off * .5 : 1), p = (now * .9) % 1; if (!q.off) { ring(x, y, R * (1.25 + p * .45), 2.5 * U * (1 - p) + .5, T.i); disc(x, y, R * 1.3, T.p); ring(x, y, R * 1.3, 2 * U, T.i); } g.save(); g.globalAlpha = clamp(1 - q.off / .8, 0, 1); g.translate(x, y); g.rotate(q.k === 'hat' || q.k === 'star' ? now * (q.up ? 3 : .6) : Math.sin(now * 2) * .1); g.scale(q.d < 0 && q.k !== 'band' ? -1 : 1, 1); glyph(PASSART[q.k], 0, q.k === 'piano' ? R * .25 : 0, k * (q.k === 'piano' || q.k === 'snail' ? .78 : .9)); g.restore(); }
/* the counter under the cups */
const stampIcon = (x, y, z) => { box(x - z, y - z * 1.15, z * 2, z * 2.3, WHT); g.lineWidth = Math.max(1, z * .16); g.strokeStyle = INK; g.strokeRect(x - z, y - z * 1.15, z * 2, z * 2.3); disc(x, y - z * .15, z * .6, RED); box(x - z * .62, y + z * .62, z * 1.24, z * .2, INK); };
const purse = S => [(S.rule === 'night' ? 82 : 20) * U, TOP + 62 * U];
let purseT = 0, purseN = 0;
const edgeOne = () => { const a = now * .55, x = WIDE ? W * .5 + W * .3 : W * .8, y = TOP + 74 * U; return { x: x + Math.cos(a) * 20 * U, y: y + Math.sin(a) * 9 * U, d: -Math.sin(a) > 0 ? 1 : -1 }; };
function drawBits(dt) { for (const b of bits) { b.t += dt; const q = clamp(b.t / b.d, 0, 1); if (b.k === 9) { g.globalAlpha = 1 - q; ring(b.x, b.y, b.r * (.4 + 1.5 * Math.sqrt(q)), 5 * U * (1 - q) + 1, b.c); } else if (b.k === 13) disc(b.x, b.y, b.r * (1 - q), b.c); else if (b.k === 10) { const e = 1 - (1 - q) ** 3; g.globalAlpha = clamp((1 - q) * 4, 0, 1); glyph(b.g, b.x, b.y - e * R * 2.9, b.r * Math.min(1, q * 7)); } else if (b.k === 12) { g.globalAlpha = clamp((1 - q) * 3, 0, 1); text(b.s, b.x, b.y - q * R, b.r, b.c, 'center', 1); } else if (b.k === 11) { if (b.t < 0) continue; const e = q * q * (3 - 2 * q), [u, v] = b.to; stampIcon(mixn(b.x, u, e), mixn(b.y, v, e) - Math.sin(q * Math.PI) * R, 5.5 * U); if (b.t + dt >= b.d) { purseT = now; purseN = Math.max(0, purseN - b.n); } } else { b.x += b.u * dt; b.y += b.v * dt; b.v += 260 * dt * U; b.a += b.s * dt; g.save(); g.globalAlpha = 1 - q * q; g.translate(b.x, b.y); g.rotate(b.a); b.k === 0 ? disc(0, 0, b.r, b.c) : b.k === 1 ? tri(0, 0, b.r, b.c) : b.k === 2 ? box(-b.r, -b.r * .4, b.r * 2, b.r * .8, b.c) : half(0, 0, b.r, 0, b.c); g.restore(); } g.globalAlpha = 1; } g.globalAlpha = 1; bits = bits.filter(b => b.t < b.d); }
function cup(x, y, r, n, T) { poly([x - r, y - r * .7, x + r, y - r * .7, x + r * .72, y + r * .75, x - r * .72, y + r * .75], WHT); if (n) { const t = y + r * .75 - r * 1.3 * n / 3, k = (y + r * .75 - t) / (r * 1.45), w = r * (.72 + .28 * k); poly([x - w, t, x + w, t, x + r * .72, y + r * .75, x - r * .72, y + r * .75], ORA); } g.beginPath(); g.moveTo(x - r, y - r * .7); g.lineTo(x - r * .72, y + r * .75); g.lineTo(x + r * .72, y + r * .75); g.lineTo(x + r, y - r * .7); g.lineWidth = 2.2 * U; g.strokeStyle = T.i; g.stroke(); g.beginPath(); g.arc(x + r * 1.02, y - r * .08, r * .36, -1.4, 1.5); g.stroke(); line(x - r * 1.15, y + r * .98, x + r * 1.15, y + r * .98, 2.2 * U, T.i); }
let shake = 0, beadC = null, beadK = '', cupC = null, cupK = '';
function hud(S, T) {
  const y = TOP + 28 * U, r = 11 * U, ck = [S.tea, W, H, PR, T.i].join(), cw = Math.ceil(100 * U), cy = Math.floor(y - 16 * U), chh = Math.ceil(32 * U); if (shake <= 0) { if (ck !== cupK) { cupK = ck; cupC = cupC || document.createElement('canvas'); cupC.width = cw * PR; cupC.height = chh * PR; const m = g; g = cupC.getContext('2d'); g.scale(PR, PR); g.translate(0, -cy); g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 3; i++) cup(20 * U + i * 30 * U, y, r, clamp(S.tea - i * 3, 0, 3), T); g = m; } g.drawImage(cupC, 0, cy, cw, chh); } else for (let i = 0; i < 3; i++) cup(20 * U + i * 30 * U + (shake > 0 ? Math.sin(now * 60) * 3 * shake : 0), y, r, clamp(S.tea - i * 3, 0, 3), T);
  /* one bead for everybody who should come down */
  const n = S.plan.length, x0 = 114 * U, x1 = W - 108, w = x1 - x0, two = w / n < 10 * U, rows = two ? 2 : 1, per = Math.ceil(n / rows), q = Math.min(w / per, 22 * U), z = Math.min(q * .4, 6 * U), sx = (x0 + x1) / 2 - q * (per - 1) / 2, still1 = S.t - S.last > .45, bx = Math.floor(sx - q), by = Math.floor(y - 20 * U), bw = Math.ceil(q * (per + 1.2)), bh = Math.ceil(40 * U), bk = [S.sh.i, S.log.length, W, H, PR, S.seed, S.last].join(); const main = g;
  /* the row of beads changes only when somebody lands: kept as a picture in between */
  if (still1 && bk !== beadK) { beadC = beadC || document.createElement('canvas'); beadC.width = bw * PR; beadC.height = bh * PR; g = beadC.getContext('2d'); g.scale(PR, PR); g.translate(-bx, -by); g.lineCap = g.lineJoin = 'round'; }
  if (!still1 || bk !== beadK) { g.globalAlpha = .88; rbox(sx - q * .9, y - (rows > 1 ? 18 : 12) * U, q * (per + .8), (rows > 1 ? 36 : 24) * U, 8 * U, T.p); g.globalAlpha = 1; for (let k = 0; k < rows; k++) line(sx - q * .6, y + (k - (rows - 1) / 2) * 15 * U, sx + q * (per - .4), y + (k - (rows - 1) / 2) * 15 * U, 1.6 * U, T.i);
  for (let i = 0; i < n; i++) { const k = i / per | 0, x = sx + (i % per) * q, yy = y + (k - (rows - 1) / 2) * 15 * U, l = S.log[i]; if (l) { const pop = i === S.log.length - 1 ? 1 + clamp(.4 - (S.t - S.last), 0, .4) * 2.4 : 1; disc(x, yy, z * pop + 1.2 * U, T.i); disc(x, yy, z * pop, l[2] > 1 ? GRY : MARKC[l[1]]); } else { disc(x, yy, z * .72, T.p); ring(x, yy, z * .72, 1.4 * U, T.i); } } }
  if (still1) { if (bk !== beadK) { beadK = bk; g = main; } g.drawImage(beadC, bx, by, bw, bh); } else beadK = '';
  { const [px, py] = purse(S), n = B.st + S.st - purseN, pop = 1 + clamp(.25 - (now - purseT), 0, .25) * 1.4, m = (S.sh.pay || 1) * (S.dbl > S.t ? 2 : 1), tl = Object.keys(S.M.at).some(k => k[0] === 'e' && S.M.at[k][1] < 0 && S.M.at[k][0] < 3.5), s = n + (m > 1 && !tl ? '  ×' + m : ''); if (m > 1 && tl) text('×' + m, px + 13 * U, py + 25 * U, 15 * U, T.i, 'left', 1); for (let i = 0; i < S.ch; i++) disc(px + (i * 11 - 2) * U, py + (m > 1 && tl ? 37 : 20) * U, 3.6 * U, YEL), ring(px + (i * 11 - 2) * U, py + (m > 1 && tl ? 37 : 20) * U, 3.6 * U, 1.2 * U, T.i); font(15 * U, 1); rbox(px - 11 * U, py - 12 * U, 32 * U + g.measureText(s).width, 24 * U, 7 * U, S.dbl > S.t && now % .6 < .3 ? YEL : T.p); stampIcon(px, py, 6.5 * U * pop); text(s, px + 13 * U, py + 5.5 * U, 15 * U, S.dbl > S.t && now % .6 < .3 ? INK : T.i, 'left', 1); }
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
let which = 0, skySet = null, skyTwo = null, eve = false, built = null, poke = null, kb = '';
/* what was earned stays earned, also when a shift is left halfway */
const bank = () => { if (S) { B.st += S.st; S.bk += S.st; S.st = 0; } };
/* is there a shift to go back to? A new sky where nobody has landed yet can still be changed for the other one */
const busy = () => S && !S.over && !S.idle && !(B.end && S.sh.sky && !S.down);
function begin(i) { bank(); which = i; let sh, seed; purseN = 0; if (i >= 200) { sh = EVES[i - 200]; seed = sh.seed; } else if (i >= SKY) { if (!skySet || skySet.n !== B.sky) skySet = { n: B.sky, ...newSky(B.sky) }; sh = skySet.sh; seed = skySet.seed; } else { sh = SHIFTS[i]; seed = sh.seed; } S = start({ sh, seed, tools: B.on, ease: Math.min(.45, B.lost * .12) }); panel = null; still = false; bits = []; bub = []; V = {}; finT = 0; hint = null; hw = 0; aim = 0; undo = null; vaneA = 1; sndB.classList.toggle('night', !!THEME[themeOf(sh)].n); }
const next = () => { if (B.offer) { show('offer'); return; } if (B.at >= SKY && !B.end) { show('end'); return; } if (B.at >= SKY) { show('skies'); return; } B.plays++; save(); begin(B.at); };
/* the next evening of the same tower that has not been flown yet */
const nextEve = () => S && S.sh.ev && !S.idle ? EVES.findIndex((s, i) => s.tw === S.sh.tw && !B.eve[i]) : -1;
function show(k) { kb = ''; panel = { k, t: now }; pressed = null; undo = null; }
function visit(k) { undo = null; if (S && S.over && !panel) { settle(); return; } /* over, but not written down yet */ bank(); save(); if (k === 'map') { page = panel && panel.k === 'map' ? page : S && !S.sh.sky ? S.sh.tw : 0; if (!panel || panel.k !== 'map') eve = !!(S && S.sh.ev); } pick = ''; show(k); }
const back = () => { if (busy()) { panel = null; still = true; } else next(); };

/* ---- what they say ---- */
const LINES = {
  hi: { stork: ['yes, tower?', 'still a stork'], swift: ['faster!'], sparrow: ['hi hi hi'], pigeon: ['who said that'], broom: ['what'], geese: ['hello ×5'], balloon: ['no hurry'], carpet: ['i was invited'], cloud: ['…'], paper: ['wheee'], umbrella: ['is it raining?'], moth: ['nice lamp'], owl: ['indeed.'], rooster: ['finally!'], kite: ['help'], zep: ['oom-pah'] },
  huff: ['i shall write a letter', 'goodbye, tower', 'never again'], wrong: ['ahem.', 'excuse me?', 'i was first'], cold: ['it’s cold now', 'at last'], knot: ['ow', 'mind the beak', 'your wing is in my eye'], missed: ['i can’t stop!', 'going round!'], soot: ['cough'], late: ['too late, i’m going', 'can’t stop now'], bolt: ['i’ll see myself in'], nap: ['zzz'], wake: ['i was listening'], told: ['fine, fine'], dark: ['no oil left'], again: ['round again'], after: ['wait for me']
};
/* where each of them lives in the street: across and down in the sky, or which gap by the road and 0 */
const LIVES = { snail: [0, 0], sheep: [1, 0], band: [2, 0], door: [3, 0], pot: [.1, .09], star: [.27, .17], piano: [.44, .1], hat: [.61, .07], fish: [.93, .1] };
const HOME = { snail: 'on tour, but only as far as the corner.', sheep: 'counts itself.', band: 'knows one song. both halves.', door: 'nobody has found the house.', pot: 'somebody is always just having tea.', star: 'on duty after dark.', piano: 'still moving house. slowly.', hat: 'waits for a head.', fish: 'says the air is fine.' };
const PASSED = { snail: ['at last, a greeting', 'no time to chat'], pot: ['tea?'], star: ['breathe'], hat: ['it fits nobody'], band: ['double!'], piano: ['bravo'], door: ['wrong floor', 'after me'], fish: ['gold, for you'], sheep: ['one …', 'one … again'] };
const oneOf = a => a[Math.random() * a.length | 0];
const EDGE = ['…', 'it nods', 'it goes on circling', 'it looks this way', 'it is in no hurry', 'it tips a wing', 'it is still there'];
/* what happened, seen and heard */
function heard(e) {
  const f = e.f, v = f && V[f.id], x = v ? v.x : W / 2, y = v ? v.y : H / 2, tw = S.sh.tw, k = e.k; if (v && !['in', 'hold'].includes(k)) v.sq = k === 'land' ? -.35 : .22;
  if (k === 'land') { const [a, b] = perchAt(S.M, f.to), i = S.M.perches.indexOf(f.to); SND.land(Math.max(1, e.x), tw); ringUp(a, b, R * (e.x > 4 ? 2 : 1.3), MARKC[i]); burst(a, b - R * .3, f.L > 1 ? 3 : e.x % 5 === 0 && e.x ? 18 : 6, [MARKC[i], WHT, INK], 90 * U, R * .2); bits.push({ x: a, y: b - R * .2, k: 10, g: CONT[Math.random() * CONT.length | 0], r: R * .125, t: 0, d: 1.35 }); { const n = Math.min(6, f.pay), to = purse(S); purseN += f.pay; for (let j = 0; j < n; j++) bits.push({ x: a, y: b - R, k: 11, to, n: Math.floor(f.pay * (j + 1) / n) - Math.floor(f.pay * j / n), t: -.35 - j * .07, d: .6 }); if (f.pay > (S.sh.pay || 1)) bits.push({ x: a + R * 1.5, y: b - R * .9, k: 12, s: '+' + f.pay, r: (f.au === 1 ? 24 : 17) * U, c: THEME[themeOf(S.sh)].i, t: 0, d: 1.1 }); }
    if (f.non) { ringUp(a, b, R * 2, YEL, .6); SND.non(S.ch * 2 - 1, tw); } if (f.au === 1) { SND.gold(); if (B.town.length) bits.push({ x: clamp(a, 80 * U, W - 80 * U), y: b - R * 2.9, k: 12, s: 'for ' + oneOf(TOWN.filter(q => B.town.includes(q[0])))[1].replace(/^an? /, 'the '), r: 15 * U, c: THEME[themeOf(S.sh)].i, t: 0, d: 1.9 }); burst(a, b - R * .3, 16, [YEL, WHT, ORA], 130 * U, R * .2); }
    if (e.x > 1 && e.x % 5 === 0) speak(f.id, e.x + ' in a row', 1.5, 1); else if (f.L > 1) speak(f.id, oneOf(LINES.cold)); if (S.down === 1 && S.sh.i === 0) speak(f.id, 'thank you, tower', 2.2); }
  else if (k === 'dull') { burst(x, y + R, 6, [YEL, GRY], 60 * U, R * .14); SND.dull(); }
  else if (k === 'pass') SND.pass(); else if (k === 'toss' || k === 'greet') { const q = S.ps, [a, b] = passSpot(q); ringUp(a, b, R * 1.3, YEL, .4); if (q.k === 'piano') tone(hz(SCALE[[0, 2, 4, 3, 7][q.n - 1]], tw) * 2, .6, .2, 'triangle'); else k === 'toss' ? SND.hi() : SND.greet(); if (k === 'greet') { B.met[q.k] = (B.met[q.k] || 0) + 1; burst(a, b, 14, [YEL, RED, BLU, WHT], 120 * U, R * .2); if (q.k === 'pot') SND.pour(); if (q.k === 'fish' && V[q.to]) { ringUp(V[q.to].x, V[q.to].y, R * 2, YEL, .7); burst(V[q.to].x, V[q.to].y, 8, [YEL], 90 * U, R * .15); } if (q.k === 'sheep' || q.k === 'star') for (const f of S.fl) if (V[f.id] && !f.done) ringUp(V[f.id].x, V[f.id].y, R * 1.2, '#8fc1d8', .7); bits.push({ x: a, y: b - R * 1.4, k: 12, s: B.met[q.k] === STAY ? 'i live in your street now' : oneOf(PASSED[q.k]), r: 16 * U, c: THEME[themeOf(S.sh)].i, t: 0, d: 1.6 }); } }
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
  const g0 = goalsOf(S), sh = S.sh, r = { g: g0, old: sh.sky ? 0 : sh.ev ? B.eve[sh.ev - 1] || 0 : B.got[sh.i] || 0, st: S.st, non: S.non, note: '', down: S.down, best: S.best, find: -1, first: false, lose: !g0, art: artOf(S), slot: 0 }; B.beads = Math.max(B.beads, S.best); B.downs += S.down; S.st += (g0 & 2 ? 5 : 0) + (g0 & 4 ? 10 : 0); bank(); r.st = S.bk; B.golds += S.gold; B.nons += S.non; purseN = 0; const s0 = slots(B), e0 = eveOpen(B, sh.tw);
  if (g0) {
    B.lost = 0; if (sh.sky) { B.skies++; B.sky++; skyTwo = null; } else if (sh.ev) { const k = sh.ev - 1; r.first = !(r.old & 1); B.eve[k] = r.old | g0; if (!B.eart[k] || pop(g0) >= pop(r.old)) B.eart[k] = r.art; } else { r.first = !(r.old & 1); B.got[sh.i] = r.old | g0; if (!B.art[sh.i] || pop(g0) >= pop(r.old)) B.art[sh.i] = r.art; if (B.at === sh.i) B.at++; }
    const free = FINDS.map((_, i) => i).filter(i => !B.finds.includes(i)); if (free.length && sh.i > 0 && (B.dry >= 2 || Math.random() < .5)) { r.find = free[Math.random() * free.length | 0]; B.finds.push(r.find); B.dry = 0; } else if (sh.i > 0) B.dry = Math.min(9, B.dry + 1);
    offer(B, Math.random);
  } else B.lost = Math.min(99, B.lost + 1);
  if (!e0 && !sh.sky && eveOpen(B, sh.tw)) { r.slot = 1; r.note = TOWERS[sh.tw].n + ' is open in the evenings now'; } else if (slots(B) > s0) { r.slot = 1; r.note = 'more room on the window sill: ' + slots(B); } res = r; save(); show('done');
}
const pop = n => (n & 1) + (n >> 1 & 1) + (n >> 2 & 1);

/* ---- pictures between the shifts ---- */
function hot(x, y, w, h, fn, name, quiet) { buttons.push({ x, y, w, h, fn, name, quiet }); }
function btn(x, y, w, h, s, fn, main) { const p = pressed && pressed.name === s; box(x + 4 * U, y + 4 * U, w, h, main ? 'rgba(0,0,0,.25)' : 'rgba(0,0,0,0)'); const o = p ? 3 * U : 0; box(x + o, y + o, w, h, main === 2 ? YEL : main ? RED : INK); if (main === 1) { half(x + o, y + o + h / 2, h * .32, -Math.PI / 2, YEL); } text(s, x + o + w / 2, y + o + h * .5 + (main === 1 ? 7 : 5.5) * U, (main === 1 ? 20 : 15.5) * U, main === 2 ? INK : WHT, 'center', 1, w - 26 * U); hot(x, y, w, h, fn, s); }
/* a shift as a poster: one shape for everyone who came down */
function poster(a, x, y, w, h, i, n) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const T = THEME[i >= 200 && EVES[i - 200] ? EVES[i - 200].th : (SHIFTS[i] || { tw: i % 7 }).tw]; box(x, y, w, h, T.p); const q = Math.min(w, h), r = rng(i * 91 + 7), m = (a || '').match(/[a-p]\d\d/g) || [], all = Math.max(m.length, 1), sh = Math.min(m.length, n === undefined ? 99 : n); quart(i % 2 ? x : x + w, i % 3 ? y : y + h, q * .7, [0, Math.PI / 2, Math.PI * 1.5, Math.PI][(i % 2 ? 0 : 1) + (i % 3 ? 0 : 2)], T.big[0]); g.globalCompositeOperation = T.i === INK ? 'multiply' : 'source-over'; let px = x + w * r(), py = y;
  for (let k = 0; k < sh; k++) { const c = m[k], kd = c.charCodeAt(0) - 97, p = +c[1], l = +c[2], z = q * (.05 + .13 * r() * (k % 4 ? 1 : 1.9)), cx = x + w * clamp((p + .5) / 3 + (r() - .5) * .42, .08, .92), cy = y + h * (.1 + .8 * (k + r() * .8) / all), col = [RED, BLU, YEL, INK, ORA][(kd + p) % 5], cl = T.i !== INK && col === INK ? PAP : col, rot = (r() * 4 | 0) * Math.PI / 2; line(px, py, cx, cy, Math.max(1, q * .006), T.i); px = cx; py = cy; if (l > 1) { ring(cx, cy, z * .8, Math.max(1, q * .008), T.i); continue; } kd % 5 === 0 ? disc(cx, cy, z, cl) : kd % 5 === 1 ? half(cx, cy, z * 1.2, rot, cl) : kd % 5 === 2 ? tri(cx, cy, z * 1.1, cl) : kd % 5 === 3 ? box(cx - z * 1.6, cy - z * .22, z * 3.2, z * .44, cl) : quart(cx, cy, z * 1.7, rot, cl); }
  g.restore();
}
const goalMarks = (g0, x, y, r, T, t, gap) => { for (let i = 0; i < 3; i++) { const has1 = g0 >> i & 1, cx = x + (i - 1) * r * (gap || 2.9), z = t === undefined ? 1 : clamp((t - .9 - i * .35) * 5, 0, 1); mark(i, cx, y, r, T.p); g.lineWidth = Math.max(1.4, r * .12); g.strokeStyle = T.i; i === 2 ? g.strokeRect(cx - r * .88, y - r * .88, r * 1.76, r * 1.76) : g.stroke(); if (has1 && z > 0) mark(i, cx, y, r * (1 + (1 - z) * 1.6)); } };
const sheet = (tw) => { const T = THEME[tw]; box(0, 0, W, H, T.p); const q = Math.min(W, H); quart(W, 0, Math.max(q * .5, W * .3), Math.PI / 2, T.big[0]); half(0, H * .62, Math.max(q * .3, W * .16), -Math.PI / 2, T.big[1]); return T; };
/* the screens share one frame: a wide one spreads out, a phone stacks */
const area = () => { const t = TOP + 54 * U, b = H - BOT - 50, w = WIDE ? Math.min(W * .9, 1500 * U) : W - 32 * U; return { x: (W - w) / 2, y: t, w, h: b - t, b }; };
const tall = h => Math.max(44, h * U);
function navRow(a, k) { const it = [['map', 'towers'], ['town', 'street'], ['sill', 'sill'], ['who', 'who'], ['shelf', 'finds']], h = tall(44), ws = [1.2, 1.1, .8, .8, 1.1]; let nx = a.x; it.forEach(([q, n], i) => { const w = ws[i] * (a.w - 32 * U) / 5, x = nx, y = a.b - h; nx += w + 8 * U; box(x, y, w, h, q === k ? YEL : INK); text(n, x + w / 2, y + h / 2 + 5 * U, 14 * U, q === k ? INK : WHT, 'center', 1, w - 8 * U); if (q === 'town' && k !== q && canBuy(B)) { disc(x + w - 5 * U, y + 5 * U, 7 * U, RED); stampIcon(x + w - 5 * U, y + 5 * U, 3.4 * U); } if (q === 'map' && k !== q && !B.seen.eve && TOWERS.some((_, i) => eveOpen(B, i))) { disc(x + w - 6 * U, y + 6 * U, 8 * U, '#1b2036'); disc(x + w - 6 * U, y + 6 * U, 5 * U, YEL); disc(x + w - 3.5 * U, y + 4.5 * U, 4.2 * U, '#1b2036'); } hot(x, y, w, h, () => { SND.tap(); visit(q); }, n); }); return h + 10 * U; }
const goBtn = (x, y, w, h) => btn(x, y, w, h, busy() ? 'back to the lamps' : B.offer ? 'something for the sill' : B.at >= SKY ? 'a new sky' : 'next shift', back, 1);
const fly2 = i => { SND.tap(); B.plays++; begin(i); };
const CARD = {
  done(t) {
    const sh = S.sh, T = sheet(themeOf(sh)), a = area(), r = res, wide = WIDE, bh = tall(54); let px, py, pw, ph, tx, tw, ty; if (wide) { ph = a.h; pw = Math.min(a.w * .55, ph * 1.5); px = a.x; py = a.y; tx = px + pw + 34 * U; tw = a.x + a.w - tx; ty = a.y + a.h * .06; } else { pw = a.w; ph = a.h - 174 * U - bh - tall(44) - (r.slot ? 18 * U : 0) - (r.find >= 0 ? 58 * U : 0); px = a.x; py = a.y; tx = a.x; tw = a.w; ty = py + ph + 8 * U; }
    box(px + 7 * U, py + 7 * U, pw, ph, 'rgba(0,0,0,.18)'); box(px, py, pw, ph, WHT); poster(r.art, px + 8 * U, py + 8 * U, pw - 16 * U, ph - 16 * U, sh.ev ? sh.i : sh.i % 100, CALM ? 99 : Math.floor(t * 22));
    { const z = 33 * U, cx = px + pw - z * .95, cy = py + z * .95, n = Math.round(r.st * clamp((t - .3) / .9, 0, 1)), p = 1 + clamp(.3 - Math.abs(t - 1.2), 0, .3); g.save(); g.translate(cx, cy); g.rotate(.14); g.scale(p, p); g.beginPath(); for (let i = 0; i < 32; i++) { const a = i * TAU / 32, d = i % 2 ? z * .9 : z; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fillStyle = YEL; g.fill(); g.lineWidth = 2 * U; g.strokeStyle = INK; g.stroke(); stampIcon(0, -z * .36, 6 * U); text('+' + n, 0, z * .42, 22 * U, INK, 'center', 1, z * 1.6); g.restore(); }
    text(r.lose ? 'the tea is gone' : sh.n, wide ? tx : W / 2, ty + 28 * U, 27 * U, T.i, wide ? 'left' : 'center', 1, tw); const sub = r.lose ? 'everybody will be a little more patient now.' : r.down + ' down' + (r.best > 2 ? ', ' + r.best + ' in a row' : '') + (r.non ? ', ' + r.non + ' non-stop' : ''); text(sub, wide ? tx : W / 2, ty + 50 * U, 15 * U, T.i, wide ? 'left' : 'center', 0, tw);
    const gy = ty + 84 * U, gr = 15 * U, gg = Math.max(4.6, 78 / gr), gx = wide ? tx + gr * gg + 26 * Math.max(1, U) : W / 2; goalMarks(r.g | r.old, gx, gy, gr, T, t, gg); font(13.5 * U); ['all down', 'on time', 'no spills'].forEach((s, i) => { text(s, gx + (i - 1) * gr * gg, gy + 34 * U, 13.5 * Math.max(1, U), T.i, 'center', 0); if (i && r.g >> i & 1) { const q = t - 1 - i * .35; if (q > 0) text('+' + i * 5, gx + (i - 1) * gr * gg + gr * 1.35, gy - gr * .4 - Math.min(1, q * 4) * 3 * U, 14 * U, T.i, 'left', 1); } });
    let y = gy + 44 * U; if (r.find >= 0) { const F = FINDS[r.find]; box(tx, y, tw, 50 * U, WHT); box(tx, y, 52 * U, 50 * U, '#cfdfe4'); glyph(FINDART[r.find], tx + 26 * U, y + 25 * U, 1.8 * U); text(F[0], tx + 64 * U, y + 21 * U, 16 * U, INK, 'left', 1, tw - 66 * U); text(F[1], tx + 64 * U, y + 39 * U, 13.5 * U, INK, 'left', 0, tw - 66 * U); y += 58 * U; } if (r.slot) text(r.note, wide ? tx : W / 2, y + 12 * U, 14 * U, T.i, wide ? 'left' : 'center', 1, tw), wide && (y += 22 * U);
    const h2 = tall(44), by = a.b - bh - h2 - 10 * U; if (B.offer && !r.lose) btn(tx, by, tw, bh, 'something for the sill', () => { SND.tap(); show('offer'); }, 1); else if (which === SKY - 1 && !r.lose && !B.end) btn(tx, by, tw, bh, 'look up', () => { show('end'); }, 1); else if (!r.lose && nextEve() >= 0) btn(tx, by, tw, bh, 'next evening', () => fly2(200 + nextEve()), 1); else btn(tx, by, tw, bh, r.lose ? 'again' : B.at >= SKY ? 'a new sky' : 'next shift', () => { SND.tap(); if (r.lose) { B.plays++; begin(which); } else next(); }, 1);
    const w2 = (tw - 8 * U) / 2; btn(tx, a.b - h2, w2, h2, r.lose || r.g === 7 || sh.sky ? 'towers' : 'once more', () => { SND.tap(); if (r.lose || r.g === 7 || sh.sky) visit('map'); else { B.plays++; begin(which); } }); if (canBuy(B)) btn(tx + w2 + 8 * U, a.b - h2, w2, h2, 'the street', () => { SND.tap(); visit('town'); }, 2); else btn(tx + w2 + 8 * U, a.b - h2, w2, h2, 'window sill', () => { SND.tap(); visit('sill'); });
  },
  offer(t) {
    const T = sheet(2), a = area(), n = B.offer ? B.offer.length : 0; text('one of these for the window sill', W / 2, a.y + 26 * U, 21 * U, T.i, 'center', 1, a.w); const top = a.y + 48 * U, H2 = a.b - top; (B.offer || []).forEach((k, i) => { const w = WIDE ? (a.w - 28 * U * (n - 1)) / n : a.w, h = WIDE ? Math.min(H2, 360 * U) : Math.min(150 * U, (H2 - 14 * U * (n - 1)) / n), x = WIDE ? a.x + i * (w + 28 * U) : a.x, y = WIDE ? top + (H2 - h) / 2 : top + i * (h + 14 * U), c = MARKC[i % 3]; box(x + 5 * U, y + 5 * U, w, h, 'rgba(0,0,0,.18)'); box(x, y, w, h, WHT); if (WIDE) { box(x, y, w, h * .55, c); disc(x + w / 2, y + h * .275, h * .2, WHT); glyph(TOOLART[k], x + w / 2, y + h * .275, h * .014); text(TOOLS[k].n, x + w / 2, y + h * .7, 21 * U, INK, 'center', 1, w - 20); para(TOOLS[k].does, x + w / 2, y + h * .8, 15.5 * U, INK, 'center', w - 36 * U); } else { box(x, y, h * .8, h, c); disc(x + h * .4, y + h / 2, h * .3, WHT); glyph(TOOLART[k], x + h * .4, y + h / 2, h * .021); text(TOOLS[k].n, x + h * .8 + 14 * U, y + h * .36, 19 * U, INK, 'left', 1, w - h * .8 - 24 * U); para(TOOLS[k].does, x + h * .8 + 14 * U, y + h * .36 + 23 * U, 15 * U, INK, 'left', w - h * .8 - 26 * U); } hot(x, y, w, h, () => { if (!B.offer) return; B.tools.push(k); if (B.on.length < slots(B)) B.on.push(k); B.offer = null; SND.find(); offer(B, Math.random); save(); if (B.offer) { show('offer'); return; } visit('sill'); pick = k; }, TOOLS[k].n); });
  },
  map() {
    const T = sheet(eve && eveOpen(B, page) ? EVES[page * 3].th : page), a = area(), tw = TOWERS[page], evs = eve && eveOpen(B, page), nh = navRow(a, 'map'), open = page === 0 || B.at >= SHIFTS.findIndex(s => s.tw === page), z = 26 * U; text(tw.n, W / 2, a.y + 24 * U, z, T.i, 'center', 1, a.w - 110 * U); text(evs ? 'in the evening. stamps count double.' : open ? tw.says : 'not yet', W / 2, a.y + 46 * U, 15 * U, T.i, 'center', 0, a.w); const ar = (d, x) => { const on1 = page + d >= 0 && page + d < 7; g.globalAlpha = on1 ? 1 : .2; poly(d < 0 ? [x + 10 * U, a.y + 4 * U, x + 10 * U, a.y + 30 * U, x - 9 * U, a.y + 17 * U] : [x - 10 * U, a.y + 4 * U, x - 10 * U, a.y + 30 * U, x + 9 * U, a.y + 17 * U], T.i); g.globalAlpha = 1; hot(x - 26 * U, a.y - 10 * U, 52 * U, 54 * U, () => turn(d), d < 0 ? 'tower before' : 'next tower'); }; ar(-1, a.x + 16 * U); ar(1, a.x + a.w - 16 * U);
    const bh = tall(50), L = (evs ? EVES : SHIFTS).filter(s => s.tw === page), cols = evs ? WIDE ? 4 : 2 : WIDE ? 3 : 2, rows = Math.ceil((L.length + 1) / cols), gy = a.y + 64 * U, gh = a.b - nh - bh - 14 * U - gy, gp = 10 * U, cw = (a.w - gp * (cols - 1)) / cols, ch = (gh - gp * (rows - 1)) / rows; L.forEach((s, i) => { const x = a.x + (i % cols) * (cw + gp), y = gy + (i / cols | 0) * (ch + gp), ok = evs || s.i <= B.at, gt = (evs ? B.eve[s.ev - 1] : B.got[s.i]) || 0, ph = ch - 44 * U; box(x, y, cw, ch, ok ? WHT : T.b); if (gt) poster(evs ? B.eart[s.ev - 1] : B.art[s.i], x + 4 * U, y + 4 * U, cw - 8 * U, ph - 4 * U, s.i); else if (ok) { box(x + 4 * U, y + 4 * U, cw - 8 * U, ph - 4 * U, evs ? THEME[s.th].big[1] : YEL); flyer(evs ? s.mix.split(' ')[s.ev % s.mix.split(' ').length].split('*')[0] : 'stork', x + cw / 2, y + ph * .52, Math.min(ph * .3, 30 * U), 1, now, 0); } else { mark(i % 3, x + cw / 2, y + ph / 2, Math.min(ph, cw) * .16, T.p); } text(ok ? s.n : '· · ·', x + 8 * U, y + ch - 25 * U, 14 * U, ok ? INK : T.i, 'left', 1, cw - 14 * U); if (ok) goalMarks(gt, x + 31.5 * U, y + ch - 13 * U, 6 * U, { p: WHT, i: INK }); if (ok) hot(x, y, cw, ch, () => { SND.tap(); B.plays++; begin(s.i); }, s.n); });
    { /* the last piece: day or evening */ const i = L.length, x = a.x + (i % cols) * (cw + gp), y = gy + (i / cols | 0) * (ch + gp), ok = eveOpen(B, page), q = Math.min(cw, ch), cx = x + cw / 2, cy = y + ch * .45; box(x, y, cw, ch, evs ? '#f3cf74' : ok ? '#1b2036' : T.b); if (evs) disc(cx, cy, q * .22, RED); else { disc(cx, cy, q * .22, ok ? YEL : T.p); disc(cx + q * .1, cy - q * .06, q * .19, ok ? '#1b2036' : T.b); } if (ok) { text(evs ? 'by day' : 'evenings', cx, y + ch - 12 * U, 14 * U, evs ? INK : WHT, 'center', 1, cw - 14 * U); hot(x, y, cw, ch, () => { SND.tap(); eve = !evs; B.seen.eve = 1; }, evs ? 'by day' : 'evenings'); if (!evs) for (let j = 0; j < 3; j++) disc(cx + (j - 1) * 13 * U, y + 14 * U, 4 * U, B.eve[page * 3 + j] ? YEL : '#4a5279'); } }
    goBtn(a.x, a.b - nh - bh, a.w, bh);
  },
  sill() {
    const T = sheet(4), a = area(), nh = navRow(a, 'sill'), sl = slots(B), ks = Object.keys(TOOLS); text('window sill', W / 2, a.y + 24 * U, 26 * U, T.i, 'center', 1); const nx = sl === 1 ? 14 : 32; text(B.on.length + ' of ' + sl + (sl < 3 ? '. one more at ' + nx + ' shapes, you have ' + shapes(B) : ''), W / 2, a.y + 46 * U, 14.5 * U, T.i, 'center', 0, a.w); const bh = tall(50), info = 58 * U, cols = WIDE ? 6 : 3, rows = 12 / cols, gy = a.y + 60 * U, gh = a.b - nh - bh - info - 8 * U - gy, gp = 9 * U, cw = (a.w - gp * (cols - 1)) / cols, ch = (gh - gp * (rows - 1)) / rows;
    ks.forEach((k, i) => { const x = a.x + (i % cols) * (cw + gp), y = gy + (i / cols | 0) * (ch + gp), own = B.tools.includes(k), o = B.on.includes(k); box(x, y, cw, ch, o ? '#8fbbd9' : own ? WHT : T.b); if (pick === k) { g.lineWidth = 3 * U; g.strokeStyle = INK; g.strokeRect(x + 1.5 * U, y + 1.5 * U, cw - 3 * U, ch - 3 * U); } if (own) { glyph(TOOLART[k], x + cw / 2, y + ch * (ch > 64 ? .42 : .5), Math.min(ch * (ch > 64 ? .03 : .038), cw * .03)); if (ch > 64) text(TOOLS[k].n, x + cw / 2, y + ch - 9 * U, 13.5 * U, INK, 'center', 1, cw - 8 * U); if (o) disc(x + 13 * U, y + 13 * U, 5 * U, RED); hot(x, y, cw, ch, () => { pick = k; if (o) B.on = B.on.filter(q => q !== k); else { if (B.on.length >= sl) B.on.shift(); B.on.push(k); } SND.clink(); save(); }, TOOLS[k].n); } else mark(i % 3, x + cw / 2, y + ch / 2, Math.min(cw, ch) * .13, T.p); });
    para(pick && TOOLS[pick] ? TOOLS[pick].n + ': ' + TOOLS[pick].does + (busy() ? '. from the next shift on.' : '.') : B.tools.length ? 'they work by themselves.' : 'still empty. there is nice light, though.', W / 2, a.b - nh - bh - info + 20 * U, 15 * U, T.i, 'center', a.w - 10 * U, 1, 1.2); goBtn(a.x, a.b - nh - bh, a.w, bh);
  },
  town(t) {
    const T = sheet(0), a = area(), nh = navRow(a, 'town'), bh = tall(50), ih = 54 * U, sale = forSale(B), full = B.town.length === TOWN.length; text('your street', W / 2, a.y + 24 * U, 26 * U, T.i, 'center', 1); const s = String(B.st); font(17 * U, 1); const sw = g.measureText(s).width; stampIcon(W / 2 - sw / 2 - 6 * U, a.y + 41 * U, 6.5 * U); text(s, W / 2 + 7 * U, a.y + 47 * U, 17 * U, T.i, 'center', 1);
    const x = a.x, y = a.y + 58 * U, w = a.w, h = a.b - nh - bh - ih - y; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); box(x, y, w, h, '#cfe0e4'); disc(x + w * .8, y + h * .17, Math.min(w, h) * .12, YEL); for (let i = 0; i < 3; i++) { const u = x + ((i * .37 + .1 + (CALM ? 0 : now * .006)) % 1.2 - .1) * w, v = y + h * (.09 + i * .05), z = 9 * U; disc(u, v, z, WHT); disc(u + z, v + z * .3, z * .8, WHT); disc(u - z, v + z * .3, z * .7, WHT); }
    const rows = h > w * .85 ? 4 : 3, cols = TOWN.length / rows, base = r => y + h * (rows > 3 ? [.37, .56, .75, .945] : [.4, .665, .945])[r]; g.fillStyle = '#b9cf9f'; g.beginPath(); g.ellipse(x + w * .5, y + h * .74, w * .72, h * .44, 0, 0, TAU); g.fill(); if (rows > 3) { g.fillStyle = '#aec795'; g.beginPath(); g.ellipse(x + w * .3, y + h * .86, w * .8, h * .4, 0, 0, TAU); g.fill(); } box(x, base(rows - 2) - h * .012, w, h * .045, '#d8c49c'); box(x, base(rows - 2) + h * .033, w, h, '#a3bf8d'); box(x, y + h * .955, w, h * .05, '#57534e'); for (let i = 0; i < 12; i++) box(x + w * i / 12, y + h * .973, w * .04, 2 * U, PAP);
    const k = Math.min(w / cols / 21.5, h * (rows > 3 ? .205 : .285) / 27), ln = B.lan; for (let i = Math.max(0, ln - 40); i < ln; i++) { const u = x + w * ((i * .618) % 1), v = y + h * (.06 + .3 * ((i * .37) % 1)) + (CALM ? 0 : Math.sin(now * .5 + i) * 4); rbox(u - 4 * U, v - 5 * U, 8 * U, 10 * U, 3 * U, LCOLS[(i / 10 | 0) % 5]); box(u - 3 * U, v + 5 * U, 6 * U, 2 * U, RED); }
    const cnt = [0, 0, 0]; TOWN.forEach(([id, n, says, r0], i) => { const j = r0 * 8 + cnt[r0]++, r = j / cols | 0, c = rows > 3 ? [2, 4, 0, 5, 1, 3][j % 6] : [3, 5, 1, 6, 2, 0, 4, 7][j % 8], u = x + w * (c + .5) / cols, v = base(r) + (r ? 0 : ((c + .5) / cols - .5) ** 2 * h * .34), own = B.town.includes(id), cw = w / cols, hh = Math.min(26 * k, h * .28), on1 = pick === id; if (on1 && own) { g.globalAlpha = .5; disc(u, v - 9 * k, 13 * k, WHT); g.globalAlpha = 1; } if (own) { const q = built && built.id === id ? clamp((now - built.t) * 2.2, 0, 1) : 1, e = q < 1 ? (1 - q) * (1 - q) * h * .5 : 0; const ho = poke && poke.id === id ? now - poke.t : 9; thing(id, u, v - e - (ho < .7 && !CALM ? Math.abs(Math.sin(ho * 9)) * (1 - ho / .7) * 9 * k : 0), k, CALM ? 0 : now + i + (ho < 2 ? ho * (2 - ho) * 9 : 0)); } else if (sale.includes(i)) { const pr = priceOf(i), can = pr <= B.st; g.globalAlpha = .3; glyph(TOWNART[id], u, v - 10 * k, k); g.globalAlpha = 1; const z = 12 * U, p = can && !CALM ? 1 + .07 * Math.sin(now * 5) : 1; rbox(u - z * 1.35 * p, v - 12 * k - z * p, z * 2.7 * p, z * 2 * p, 4 * U, can ? RED : INK); text(pr, u, v - 12 * k + 5 * U, 14 * U, WHT, 'center', 1); } else { disc(u, v - 3 * k, 2.4 * k, 'rgba(28,26,26,.16)'); return; } hot(u - Math.max(cw / 2, 20), v - Math.max(hh, 42), Math.max(cw, 40), Math.max(hh, 42) + 4, () => { pick = id; if (own) { poke = { id, t: now }; tone(hz(SCALE[i % 10], 0) * 1.5, .3, .14, 'triangle'); burst(u, v - 14 * k, 5, [YEL, WHT, RED], 70 * U, 3 * U); return; } if (priceOf(i) > B.st) { SND.no(); return; } B.st -= priceOf(i); B.town.push(id); built = { id, t: now }; SND.build(); burst(u, v - 10 * k, 18, [RED, YEL, BLU, WHT], 130 * U, 5 * U); save(); }, n); });
    /* whoever was greeted often enough lives here: in the sky, or down by the road between the others */
    for (const q in LIVES) if (B.met[q] >= STAY) { const [c, v] = LIVES[q], s = k * (v ? .62 : .58), ho = poke && poke.id === q ? now - poke.t : 9, u = x + w * (v ? c : (rows > 3 ? [1, 2, 4, 5] : [1, 3, 5, 7])[c] / cols), yy = (v ? y + h * v + Math.sin(now * (CALM ? 0 : .9) + c * 9) * 3 * U : y + h - 12 * s) - (ho < .7 && !CALM ? Math.abs(Math.sin(ho * 9)) * (1 - ho / .7) * 9 * k : 0); if (!v) disc(u, yy, 11.5 * s, 'rgba(255,250,240,.75)'); glyph(PASSART[q], u, yy, s); hot(u - 15 * U, yy - 15 * U, 30 * U, 30 * U, () => { pick = q; poke = { id: q, t: now }; SND.greet(); }, PASS[q][0]); }
    g.restore(); drawBits(.016);
    let p = ''; const q = TOWN.findIndex(q => q[0] === pick); if (q >= 0) p = B.town.includes(pick) ? TOWN[q][1] + ': ' + TOWN[q][2] : TOWN[q][1] + ', for ' + priceOf(q) + ' stamps.'; else if (PASS[pick]) p = PASS[pick][0] + ': ' + HOME[pick]; else if (!full) p = canBuy(B) ? 'what should be here?' : 'every landing brings a stamp.'; const iy = a.b - nh - bh - ih; if (full && !p) p = B.lan ? B.lan + (B.lan > 1 ? ' lanterns' : ' lantern') + ' up there.' : 'the street is full. it looks back at you.';
    if (full && B.st >= LAN) { p = ''; btn(W / 2 - 80 * U, iy + 5 * U, 160 * U, 44 * U, 'a lantern: ' + LAN, () => { B.st -= LAN; B.lan++; pick = ''; SND.find(); burst(x + w * ((B.lan - 1) * .618 % 1), y + h * .2, 10, [YEL, ORA], 80 * U, 4 * U); save(); }, 2); }
    para(p, W / 2, iy + 22 * U, 15 * U, T.i, 'center', a.w - 10 * U, 1, 1.2); goBtn(a.x, a.b - nh - bh, a.w, bh);
  },
  /* after the ending: two skies nobody has seen, a calm one and a wild one */
  skies(t) {
    if (!skyTwo || skyTwo.n !== B.sky) skyTwo = { n: B.sky, l: [0, 1].map(v => ({ n: B.sky, v, ...newSky(B.sky, v) })) }; const T = sheet(0), a = area(), nh = navRow(a, 'skies'), gp = 14 * U, top = a.y + 42 * U, h0 = a.b - nh - top, w = WIDE ? (a.w - gp) / 2 : a.w, h = WIDE ? h0 - 8 * U : (h0 - gp) / 2 - 2 * U; text('two new skies', W / 2, a.y + 24 * U, 26 * U, T.i, 'center', 1);
    skyTwo.l.forEach((q, i) => { const x = a.x + (WIDE ? i * (w + gp) : 0), y = top + (WIDE ? 0 : i * (h + gp)), th = THEME[themeOf(q.sh)], M = MAPS[q.sh.map], bar = Math.min(62 * U, h * .36), ph = h - bar, z = Math.min(w / 10.5, (ph - 6 * U) / 10.5), px = x + w * .5 - 5 * z * 1.5, zx = z * 1.5; box(x + 5 * U, y + 5 * U, w, h, 'rgba(0,0,0,.18)'); box(x, y, w, h, WHT); g.save(); g.beginPath(); g.rect(x, y, w, ph); g.clip(); box(x, y, w, ph, th.p); disc(x + w * .2, y + ph * .5, ph * .42, th.big[0]); quart(x + w, y, ph * .8, Math.PI / 2, th.big[1]); g.lineJoin = g.lineCap = 'round'; for (const pass of [0, 1]) for (const e of M.ways) { g.beginPath(); e.pts.forEach(([u, v], j) => e.bend && j === 1 ? g.quadraticCurveTo(px + u * zx, y + 6 * U + v * z, px + e.pts[2][0] * zx, y + 6 * U + e.pts[2][1] * z) : e.bend && j === 2 ? 0 : g.lineTo(px + u * zx, y + 6 * U + v * z)); g.lineWidth = pass ? 1.5 * U : z * .9; g.strokeStyle = pass ? th.i : th.b; g.stroke(); } for (const n in M.at) if (n[0] === 'h') { disc(px + M.at[n][0] * zx, y + 6 * U + M.at[n][1] * z, z * .55, th.i); disc(px + M.at[n][0] * zx, y + 6 * U + M.at[n][1] * z, z * .38, WHT); } M.perches.forEach((n, j) => mark(j, px + M.at[n][0] * zx, y + 6 * U + M.at[n][1] * z, z * .62)); g.restore();
      const r = { fog: 'fog', wind: 'wind', night: 'two lamps', rockets: 'fireworks' }[q.sh.rule] || 'clear', ks = [...new Set(q.sh.mix.split(' '))]; text(r, x + 12 * U, y + ph + bar * .44, 17 * U, INK, 'left', 1, w * .4); text(q.sh.c + ' to land', x + 12 * U, y + ph + bar * .8, 14 * U, INK, 'left', 0, w * .4); const kz = Math.min(bar * .3, w * .6 / ks.length * .36); ks.forEach((k, j) => flyer(k, x + w - (ks.length - j - .5) * kz * 2.7 - 6 * U, y + ph + bar * .52, kz, 1, 0, 0, { still: 1 }));
      if (!i) { disc(x + w - 26 * U, y + 26 * U, 21 * U, WHT); ring(x + w - 26 * U, y + 26 * U, 21 * U, 2 * U, INK); glyph(PASSART.snail, x + w - 27 * U, y + 28 * U, 1.35 * U); } if (i) { g.save(); g.translate(x + w - 26 * U, y + 26 * U); g.rotate(.14); disc(0, 0, 21 * U, YEL); ring(0, 0, 21 * U, 2 * U, INK); stampIcon(-7 * U, 0, 5 * U); text('×2', 8 * U, 6 * U, 16 * U, INK, 'center', 1); g.restore(); } hot(x, y, w, h, () => { SND.tap(); skySet = q; B.plays++; save(); begin(SKY); }, i ? 'the wild sky' : 'the calm sky'); });
  },
  who() { const PK = Object.keys(PASS), seen = KINDS.filter(k => SHIFTS.some(s => s.i <= Math.min(B.at, SKY - 1) && s.mix.split(' ').some(m => m.split('*')[0] === k))); grid('who', 'who flies', seen.length + PK.filter(k => B.met[k]).length + ' of ' + (KINDS.length + PK.length) + ' have been past', 1, KINDS.length + PK.length, WIDE ? 9 : 5, i => i < 16 ? seen.includes(KINDS[i]) : !!B.met[PK[i - 16]], (i, x, y, z) => i > 15 ? glyph(PASSART[PK[i - 16]], x, y + (PK[i - 16] === 'piano' ? z * .16 : PK[i - 16] === 'snail' ? z * .1 : 0), z * .05) : flyer(KINDS[i], KINDS[i] === 'stork' ? x - z * .11 : x, y, z * (KINDS[i] === 'stork' ? .43 : .54), 1, pick === KINDS[i] ? now : 0, 0, { still: pick !== KINDS[i] }), i => KINDS[i] || PK[i - 16], i => i > 15 ? [PASS[PK[i - 16]][0], PASS[PK[i - 16]][1] + (B.met[PK[i - 16]] >= STAY ? ' lives in your street.' : '')] : [FLY[KINDS[i]].n, FLY[KINDS[i]].does], 'tap one.'); },
  shelf() { grid('shelf', 'lost & found', B.finds.length + ' of ' + FINDS.length + ' came down the chimney', 0, FINDS.length, WIDE ? 10 : 4, i => B.finds.includes(i), (i, x, y, z) => glyph(FINDART[i], x, y, z * .068), i => 'f' + i, i => [FINDS[i][0], FINDS[i][1] + '.'], B.finds.length ? 'nobody has asked for any of it.' : 'things fall. give it a shift or two.'); },
  end(t) { ending(t); }
};
function grid(k, title, sub, th, n, cols, own, draw, id, info, none) { const T = sheet(th), a = area(), nh = navRow(a, k), bh = tall(50), ih = 62 * U, rows = Math.ceil(n / cols), gy = a.y + 60 * U, gp = 8 * U, gh = a.b - nh - bh - ih - gy, cw = (a.w - gp * (cols - 1)) / cols, ch = (gh - gp * (rows - 1)) / rows; text(title, W / 2, a.y + 24 * U, 26 * U, T.i, 'center', 1); text(sub, W / 2, a.y + 46 * U, 14.5 * U, T.i, 'center', 0, a.w); for (let i = 0; i < n; i++) { const x = a.x + (i % cols) * (cw + gp), y = gy + (i / cols | 0) * (ch + gp), o = own(i); box(x, y, cw, ch, o ? (k === 'shelf' || i > 15 ? '#bcd3dd' : WHT) : T.b); if (o && pick === id(i)) { g.lineWidth = 4 * U; g.strokeStyle = INK; g.strokeRect(x + 2 * U, y + 2 * U, cw - 4 * U, ch - 4 * U); } if (o) { draw(i, x + cw / 2, y + ch / 2, Math.min(cw, ch) * (k === 'who' ? .62 : .58)); hot(x, y, cw, ch, () => { pick = id(i); SND.tap(); }, info(i)[0]); } else mark(i % 3, x + cw / 2, y + ch / 2, Math.min(cw, ch) * .13, T.p); } let p = null; for (let i = 0; i < n; i++) if (pick === id(i) && own(i)) p = info(i); const iy = a.b - nh - bh - ih; if (p) { text(p[0], W / 2, iy + 21 * U, 17 * U, T.i, 'center', 1, a.w); para(p[1], W / 2, iy + 40 * U, 14 * U, T.i, 'center', a.w, 0, 1.15); } else text(none, W / 2, iy + 30 * U, 15 * U, T.i, 'center', 0, a.w); goBtn(a.x, a.b - nh - bh, a.w, bh); }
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
  if (!f && !B.seen.pass && S.ps && !S.ps.off && S.ps.t > 2.5) { const [x, y] = passSpot(S.ps); hint = { x, y, k: 'pass' }; return; }
  if (!f && !B.seen.vane && S.rule === 'wind' && S.t > 6) { const [a, b] = VANE[S.M.id]; hint = { x: X(a), y: Y(b), k: 'vane' }; return; }
  if (f && k) { hw += dt; if (k !== 'tap' || hw > (S.first && S.sh.i === 0 ? .25 : 1.2)) { const v = V[f.id]; if (v) hint = { x: v.x, y: v.y, k }; } } else hw = 0;
}
/* ---- touch: only taps. One that turns into a swipe is taken back ---- */
const copy = S => ({ ...S, ps: S.ps ? { ...S.ps } : null, ev: [], fl: S.fl.map(f => ({ ...f, r: f.r.slice(), tail: f.tail.map(q => ({ ...q })) })), z: { ...S.z }, log: S.log.map(l => l.slice()), rk: S.rk ? { ...S.rk } : null });
let P = null;
const at = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
/* a tap meant for the sky must not press what has only just appeared there */
const under = (x, y) => { if (panel && now - panel.t < .45 && (panel.k === 'done' || panel.k === 'end')) return null; for (let i = buttons.length - 1; i >= 0; i--) if (at(x, y, buttons[i])) return buttons[i]; return null; };
function aimed(x, y) {
  let best = null, bd = 54 * Math.max(1, U); for (const f of S.fl) { if (f.st === 'gone' || f.st === 'edge') continue; const v = V[f.id]; if (!v) continue; const can = lampOf(S, f) || f.nap || (FLY[f.k].sit && f.st === 'perch'), d = Math.hypot(v.x - x, v.y - y) + (can ? 0 : 16); if (d < bd) { bd = d; best = f; } const w = lampOf(S, f); if (w) { const [a, b] = lampAt(S.M, w.a), e = Math.hypot(a - x, b - y) + 3; if (e < bd) { bd = e; best = f; } } } return best;
}
const keep = () => ({ S: copy(S), seen: { ...B.seen }, met: { ...B.met }, bits: bits.slice(), purseN });
function act(f) { undo = keep(); const r = tap(S, f.id); if (r) { if (r === 'wake' || r === 'told') B.seen[r] = 1; else if (r === 'open' || r === 'promise') { B.seen.tap = 1; if (f.st === 'perch') B.seen.out = 1; if (FLY[f.k].glide) B.seen.paper = 1; } } drain(); }
function hello() { undo = keep(); greet(S); B.seen.pass = 1; drain(); }
function drain() { const l = S.ev; S.ev = []; for (const e of l) heard(e); }
cv.addEventListener('pointerdown', e => {
  if (P || (e.pointerType === 'mouse' && e.button)) return; wake(); began0 = true; const x = e.clientX, y = e.clientY; P = { id: e.pointerId, x, y, t: performance.now(), b: null, off: false, was: still }; try { cv.setPointerCapture(e.pointerId); } catch (q) { }
  if (panel) { P.b = pressed = under(x, y); return; } const b = under(x, y); if (b) { P.b = b; return; } still = false; if (!S || S.over) return;
  const p = edgeOne(); if (S.rule === 'wind') { const [a, c] = VANE[S.M.id]; if (Math.hypot(X(a) - x, Y(c) - y) < Math.max(40, R * 1.5)) { undo = keep(); vane(S); B.seen.vane = 1; drain(); return; } }
  const f = aimed(x, y); if (S.ps && !S.ps.off) { const [a, b] = passSpot(S.ps), d = Math.hypot(a - x, b - y), v = f && V[f.id], w = f && lampOf(S, f), l = w ? lampAt(S.M, w.a) : null, e = Math.min(v ? Math.hypot(v.x - x, v.y - y) : 1e9, l ? Math.hypot(l[0] - x, l[1] - y) : 1e9); if (d < Math.max(44, R * 1.7) && d < e) { hello(); return; } }
  if (f) act(f); else { if (!S.sh.sky && !B.end && Math.hypot(p.x - x, p.y - y) < 34 * U) { speak(-1, oneOf(EDGE), 1.8); SND.hi(); } else ringUp(x, y, 10 * U, THEME[themeOf(S.sh)].i, .3); }
});
const takeBack = stop => { if (!P || P.off) return; P.off = true; pressed = null; if (undo && !panel) { S = undo.S; B.seen = undo.seen; B.met = undo.met; bits = undo.bits; purseN = undo.purseN; bub = []; finT = 0; } undo = null; if (!panel && S && !S.over) still = P.was || (stop === 1 && began0); };
addEventListener('pointermove', e => { if (!P || e.pointerId !== P.id || P.off) return; const dx = Math.abs(e.clientX - P.x), dy = Math.abs(e.clientY - P.y); if (performance.now() - P.t < 250 && dy > 8 && dy > dx) takeBack(); else if (P.b && Math.max(dx, dy) > 14) pressed = null; });
addEventListener('pointerup', e => { if (!P || e.pointerId !== P.id) return; const p = P; P = null; undo = null; pressed = null; if (p.off) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (panel && panel.k === 'map' && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { turn(dx < 0 ? 1 : -1); return; } if (p.b && Math.abs(dx) < 20 && Math.abs(dy) < 20) { if (!panel) SND.tap(); p.b.fn(); } });
addEventListener('pointercancel', e => { if (!P || e.pointerId !== P.id) return; takeBack(1); P = null; });
/* keys, for a computer */
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (k === 'm' || k === 'M') { if (!e.repeat) sndB.click(); return; } if (document.activeElement === sndB && (k === ' ' || k === 'Enter')) return; wake();
  if (panel) { if (k === 'Escape') { if (panel.k !== 'end' && panel.k !== 'done' && panel.k !== 'offer') back(); return; } if (k === 'ArrowLeft' || k === 'ArrowRight') { const n = buttons.length, i = buttons.findIndex(b => b.name === kb); if (n) kb = buttons[i < 0 ? (k === 'ArrowLeft' ? n - 1 : 0) : (i + (k === 'ArrowLeft' ? -1 : 1) + n) % n].name; return; } if ((k === ' ' || k === 'Enter') && !e.repeat && kb && buttons.some(b => b.name === kb)) { e.preventDefault(); const b = buttons.find(b => b.name === kb), q = panel.k; b.fn(); if (panel && panel.k !== q) kb = ''; return; } if ((k === ' ' || k === 'Enter') && !e.repeat) { e.preventDefault(); const b = panel.k === 'offer' ? buttons[0] : panel.k === 'end' ? buttons[0] : buttons.find(b => ['next shift', 'next evening', 'the calm sky', 'again', 'a new sky', 'look up', 'something for the sill', 'back to the lamps'].includes(b.name)); if (b) b.fn(); } return; }
  if (k === 'Escape' || k === 't') { visit('map'); return; } if (!S || S.over) return; const can = S.fl.filter(f => f.st !== 'edge' && f.st !== 'gone' && (lampOf(S, f) || f.nap || (FLY[f.k].sit && f.st === 'perch' && !f.told)) && V[f.id]).sort((a, b) => V[a.id].x - V[b.id].x);
  if (k === 'ArrowLeft' || k === 'ArrowRight') { still = false; if (!can.length) return; let i = can.findIndex(f => f.id === aim); i = i < 0 ? 0 : (i + (k === 'ArrowLeft' ? -1 : 1) + can.length) % can.length; aim = can[i].id; } else if ((k === ' ' || k === 'Enter') && !e.repeat) { e.preventDefault(); still = false; const f = can.find(f => f.id === aim) || can.filter(f => !f.go).sort((a, b) => rank(b) - rank(a))[0]; if (f) { act(f); undo = null; } } else if (k === 'h' && S.ps && !S.ps.off) { still = false; hello(); undo = null; } else if ((k === 'v' || k === 'w') && S.rule === 'wind') { still = false; vane(S); B.seen.vane = 1; drain(); }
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
  const nt = panel ? (panel.k === 'end' ? !E || E.s < 4 : panel.k === 'map' ? !!THEME[eve && eveOpen(B, page) ? EVES[page * 3].th : page].n : panel.k === 'done' && !!S && !!THEME[themeOf(S.sh)].n) : !!S && !!THEME[themeOf(S.sh)].n; if (nt !== dark) { dark = nt; sndB.classList.toggle('night', nt); }
  g.setTransform(PR, 0, 0, PR, 0, 0); buttons = []; if (panel) { CARD[panel.k](now - panel.t); const b = kb && buttons.find(b => b.name === kb); if (b) { g.lineWidth = 7 * U; g.strokeStyle = WHT; g.strokeRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4); g.lineWidth = 3.5 * U; g.strokeStyle = BLU; g.strokeRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4); } } else if (S) { drawSky(S, dt || 0); findHint(dt || 0); if (hint) hand(hint.x, hint.y); if (still && !S.over) { const x = W / 2, y = Y(4.6), r = 34 * U; disc(x, y, r, INK); box(x - r * .36, y - r * .42, r * .24, r * .84, WHT); box(x + r * .12, y - r * .42, r * .24, r * .84, WHT); } }
}
let slowN = 0;
function frame(t) { if (!running) return; raf = requestAnimationFrame(frame); const d = (t - prev) / 1000; prev = t; const dt = clamp(d, 0, .05); if (d > .028 && d < .2) { if (++slowN > 90 && slow < 2) { slow = 2; slowN = 0; measure(); } } else slowN = Math.max(0, slowN - 1); tick(dt * speed); draw(dt); }
function pause() { if (P) { takeBack(); P = null; } if (S && S.over && !panel) settle(); bank(); save(); if (running) { running = false; cancelAnimationFrame(raf); } if (P) { takeBack(); P = null; } if (!panel && S && !S.over && began0) still = true; if (AC && AC.state === 'running') AC.suspend().catch(() => { }); }
function resume() { if (running) return; running = true; prev = performance.now(); if (AC && !B.mute) AC.resume().catch(() => { }); raf = requestAnimationFrame(frame); }
addEventListener('resize', () => { measure(); draw(0); }); addEventListener('pagehide', pause); addEventListener('pageshow', () => { if (!document.hidden) resume(); }); document.addEventListener('visibilitychange', () => { document.hidden ? pause() : resume(); }); addEventListener('blur', () => { if (P) { takeBack(); P = null; } });
const told = () => panel ? (panel.k === 'end' ? 'The last one is being asked to land.' : `Between shifts. ${Math.min(B.at, SKY)} of ${SKY} shifts done, ${shapes(B)} of ${SKY * 3} shapes, ${Object.keys(B.eve).length} of ${EVES.length} evenings. Their street has ${B.town.length} of ${TOWN.length} things, and ${B.st} stamps wait.`) : S ? `On duty at ${TOWERS[S.sh.tw].n}, shift “${S.sh.n}”: ${S.down} of ${S.plan.length} landed, ${S.tea} sips of tea left.` : '';
measure(); if (B.offer) { begin(B.at >= SKY ? SKY : B.at); S.idle = 1; show('offer'); } else if (B.at >= SKY && !B.end) { begin(SKY - 1); S.idle = 1; show('end'); } else if (B.at >= SKY) { begin(SKY); S.idle = 1; show('skies'); } else begin(B.at); resume();


/* own.js */
// Storks, Please Hold: what the feed needs to know (see shared/page.js).
// Before the first press the game's own helper, who also tries out new skies, sits at the lamps. Good towers, one after the other
const DUTY=[24,200,13,206,30,4];let kept=null,duty=0,mate=null,hello2=0;
const shift=()=>{const i=DUTY[duty++%DUTY.length];E=null;mate={R:rng(duty*31+3)};begin(i);S.ease=.45;for(let n=0;n<60*11;n++){step(S);helper(S,.97,mate)}S.ev=[]};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // who has to wait waits, who can sail through sails through, and whoever drifts past gets a hello
 show:{
  start(){kept=B;B=fresh();B.mute=kept.mute;for(const k of ['tap','out','wake','told','paper','vane','pass','eve'])B.seen[k]=1;B.town=TOWN.filter((_,i)=>i%2===0).map(q=>q[0]);B.st=24;B.end=1;S=null;began0=true;duty=0;hello2=0;shift()},
  /* a new tower every half minute */
  step(){if(!S||S.over||panel||S.t>34){shift();return}still=false;S.tea=Math.max(S.tea,6);for(let i=0;i<3;i++)helper(S,.97,mate);
   if(S.ps&&!S.ps.off&&S.ps.t>2&&now>hello2){hello2=now+.45;greet(S)}drain()},
  // the real book again. Somebody new starts at the first tower, where the first stork waits as long as it likes
  end(){B=kept;kept=null;S=null;E=null;P=null;panel=null;began0=false;which=0;skySet=skyTwo=null;page=0;pick='';shake=0;purseT=0;
   if(B.offer){begin(B.at>=SKY?SKY:B.at);S.idle=1;show('offer')}else if(B.at>=SKY&&!B.end){begin(SKY-1);S.idle=1;show('end')}else if(B.at>=SKY){begin(SKY);S.idle=1;show('skies')}else begin(B.at)}
 }
});

})();
