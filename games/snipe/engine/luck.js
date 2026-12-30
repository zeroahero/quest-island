// Luck: which animals turn up, their size and finish, the odds, your luck number, and the list of everything caught.
// THE LUCK IS WRONG ON PURPOSE. An animal shown as "1 in 1,000,000" really turns up about 1 time in 100: WRONG is how many times luckier you are than it says.
// Change WRONG and everything follows. It can't work for anything shown below 1 in 100,000 (a mole can't be likelier than certain), so EASY says how often those really come.
window.Luck = (() => {
  const { max, min, floor, sin, cos, PI, hypot, atan2 } = Math, { RANGE, rnd, hold } = Cast;
  const WRONG = 10000, EASY = [[100, 1], [1000, .6], [5000, .38], [25000, .22]], WAIT = .1, SURPRISE = 12, SHINY = 200, EGG = 3, START = 5000, TOP = 1e6; // WAIT: the least chance that a plain-looking animal is hiding something enormous (see fooled). SURPRISE: 1 other egg in 12 turns into something rarer. EGG: how much luckier finishes are
  const FROM = [100, 1000, 5000, 25000, 1e5, 1e6, 1e7]; // where each step of rarity starts
  const SIZES = { tiny: ['Tiny', 12, .55], big: ['Big', 10, 1.45], giant: ['Giant', 60, 2], colossal: ['Colossal', 400, 3] };
  const TRAITS = { golden: ['Golden', 40], glass: ['Glass', 40], sleepy: ['Sleepy', 20], disco: ['Disco', 60], upside: ['Upside-down', 30], ghost: ['Ghostly', 50], rainbow: ['Rainbow', 100] };
  const GRAND = { golden: TRAITS.golden, glass: TRAITS.glass }; // the rarest keep their own colours, and are never hung upside down
  const any = () => Math.random(), log = Math.log10, oneOf = a => a.one || FROM[a.tier];
  // One roll through a list of { id: [name, 1 in this many] }, with its own luck; '' when nothing came up
  const pick = (list, luck) => { let n = any(); for (const id of Object.keys(list).sort((a, b) => list[b][1] - list[a][1])) if ((n -= luck / list[id][1]) <= 0) return id; return ''; };

  /* ---- Very long numbers ---- */
  const BIG = ['', 'THOUSAND', 'MILLION', 'BILLION', 'TRILLION', 'QUADRILLION', 'QUINTILLION', 'SEXTILLION', 'SEPTILLION', 'OCTILLION', 'NONILLION', 'DECILLION', 'UNDECILLION', 'DUODECILLION', 'TREDECILLION', 'QUATTUORDECILLION', 'QUINDECILLION', 'SEXDECILLION', 'SEPTENDECILLION', 'OCTODECILLION', 'NOVEMDECILLION', 'VIGINTILLION'];
  // p is how many noughts: up to 15 it is written out in full, because long is funny; after that it needs a word
  function silly(p) { if (p < 15) return '1 IN ' + floor(10 ** p).toLocaleString('en-GB'); const g = floor(p / 3), n = floor(10 ** (p - g * 3)); return g < BIG.length ? `1 IN ${n} ${BIG[g]}` : `1 IN ${n} VIGINTILLION ${BIG[g - 21] || 'SQUILLION'}`; }

  // How far up the seven steps a number has climbed, 0 to 7
  const rung = p => { for (let i = 0; i < 7; i++) { const a = i ? log(FROM[i]) : 0, b = i < 6 ? log(FROM[i + 1]) : 14; if (p < b) return i + max(0, p - a) / (b - a); } return 7; };

  /* ---- Rolling ---- */
  const tierOf = id => Herd.by[id].tier;
  // The points between "shown as 1 in this" and "really this often", then a straight run at WRONG times luckier
  const ROAD = [...EASY, [WRONG * 10, .1], [1e30, WRONG / 1e30]], real = n => { let i = 1; while (i < ROAD.length - 1 && n > ROAD[i][0]) i++; const [a, u] = ROAD[i - 1], [b, v] = ROAD[i]; return min(1, u * (v / u) ** (log(n / a) / log(b / a))); };
  // One turn of the wheel: how often animals this rare or rarer really come is real(their number). least: nothing below that number
  function animal(least = 0, at = any()) {
    const u = max(1e-12, at) * (least ? real(least) : 1); let one = 0, set = []; for (const a of Herd.list) { const n = oneOf(a); if (n < one || n > 100 && real(n) < u) continue; if (n > one) { one = n; set = []; } set.push(a); }
    return set[floor(any() * set.length)] || Herd.list[0];
  }
  // The number shown for exactly this: animal, size, finish and shine multiplied together, kept as a count of noughts
  const odds = c => log(oneOf(Herd.by[c.id])) + (c.bulk ? log(SIZES[c.bulk][1]) : 0) + (c.trait ? log(TRAITS[c.trait][1]) : 0) + (c.shiny ? log(SHINY) : 0);
  // The mightiest grow a little less when they roll a size, or a colossal dragon would not fit in the canyon
  const grown = c => c.bulk ? SIZES[c.bulk][2] ** (c.tier > 4 ? .4 : c.tier > 2 ? .7 : 1) : 1;
  function made(at) {
    const kind = animal(0, at), c = { id: kind.id, tier: kind.tier, trait: '', bulk: pick(SIZES, 1), shiny: any() < EGG / SHINY, seed: floor(any() * 9999) };
    c.size = (.92 + any() * .16) * grown(c); c.p = odds(c); return c;
  }
  /* Who comes next is dealt from a shuffled pack instead of rolled. Each 100 cards hold every hundredth of the wheel once, so the odds stay exactly what they
     were, but a long dry spell can't happen. Anything else that makes the hunt livelier only changes the ORDER of the pack, never what is in it. */
  const PACK = 100, pack = []; let packs = 0;
  function fill() {
    const more = Array.from({ length: PACK }, (_, k) => made((k + any()) / PACK)); for (let i = PACK - 1; i > 0; i--) { const j = floor(any() * (i + 1)); [more[i], more[j]] = [more[j], more[i]]; }
    if (packs++) for (const c of more.filter(c => c.tier > 4)) { more.splice(more.indexOf(c), 1); more.splice(floor(PACK * (.25 + any() * .5)), 0, c); } // after the first pack the mighty ones keep some distance from each other
    pack.push(...more);
  }
  // The first card that fits, or simply the first. Cards passed over stay in front, so their turn comes soon
  function deal(...fits) { if (pack.length < 60) fill(); for (const fit of fits) { const i = pack.findIndex(fit); if (i >= 0) return pack.splice(i, 1)[0]; } return pack.shift(); }
  const roll = () => deal();
  // How likely a plain animal is to be hiding something. Your luck number is the memory: straight after a WAIT it is back at the start and the chance is nothing, then it is small, and it climbs steeply after a long wait. The same kind never does it twice running
  let fooler = ''; const fooled = c => { const n = log(zoo.power / START) / log(TOP / START); return n <= 0 || c.id === fooler ? 0 : WAIT + .7 * n ** 3; };
  // What the egg does: the animal that was hit, often with a finish, and now and then something rarer altogether
  function hatch(from, perfect) {
    const more = perfect ? 2 : 1, c = { id: from.id, tier: from.tier, trait: pick(from.tier > 3 ? GRAND : TRAITS, EGG * more), bulk: from.bulk, shiny: from.shiny || any() < EGG * more / SHINY, seed: from.seed, size: from.size }; let jumped = false, plain = null;
    // The fake-out: it looks like nothing much, it even comes out of the egg as nothing much, and then... Your luck number makes this likelier
    const full = (c, more) => { c.p = odds(c); return { ...c, luck: silly(c.p), jumped: false, name: title(c), fresh: !zoo.kinds.has(c.id), firstShiny: c.shiny && !zoo.shiny.has(c.id), ...more }; };
    if (c.tier < 2 && any() < fooled(c) * more ** .5) { fooler = c.id; plain = full({ ...c }, { fresh: false, firstShiny: false }); const n = animal(FROM[4]), size = c.size / grown(c); c.id = n.id; c.tier = n.tier; if (!GRAND[c.trait]) c.trait = ''; c.size = size * grown(c); zoo.power = START; return full(c, { jumped: true, plain }); }
    zoo.power = min(TOP, zoo.power * 1.6);
    if (c.tier < 6 && any() < more / SURPRISE) { const n = animal(FROM[c.tier + 1]), size = c.size / grown(c); c.id = n.id; c.tier = n.tier; if (c.tier > 3 && !GRAND[c.trait]) c.trait = ''; c.size = size * grown(c); jumped = true; }
    return full(c, { jumped });
  }
  const title = c => (c.bulk ? SIZES[c.bulk][0] + ' ' : '') + (c.shiny ? 'Shiny ' : '') + (c.trait ? TRAITS[c.trait][0] + ' ' : '') + Herd.by[c.id].plain;

  /* ---- The herd out on the field ----
     Animals pop up, wander about and leave again, and someone new comes up. The rarer it is, the less time it stays.
     Everyone walks a long flat loop in a lane of their own, small ones in front and big ones behind, so nobody walks through anybody.
     x is metres to the side of the middle and z metres beyond it; both come from the time alone. */
  const field = { all: [], at: 0, star: null }; let wave = 0, pal = false, last = ['', '']; // wave: when the next lot comes up. pal: someone Legendary should follow the mighty one. last: the two newest arrivals
  const STAY = [10, 8.2, 6.8, 5.8, 5, 4.6, 4], LAND = 3.2, LANES = 13, MANY = 10; // seconds, by tier. Legendary and up make an entrance first, LAND seconds long, which isn't counted
  const enters = c => c.tier > 3 ? LAND : 0, tallOf = c => Herd.by[c.id].tall * Herd.by[c.id].size * c.size;
  // Who steps up: one mighty one at a time, nobody three times running (out here or in your catches), no crowd of one kind, and always something better than plain about
  let sent = null; // somebody asked for by name of rarity: they are the next to come out
  function next() {
    if (sent && !(sent.tier > 4 && field.star)) { const c = sent; sent = null; return c; }
    const got = zoo.all, twice = got.length > 1 && got[got.length - 1].id === got[got.length - 2].id ? got[got.length - 1].id : '', out = {}; let good = false; for (const o of field.all) { out[o.id] = (out[o.id] || 0) + 1; good ||= o.tier > 1; }
    const ok = c => !(c.tier > 4 && field.star) && c.id !== twice && !(c.id === last[0] && c.id === last[1]) && (out[c.id] || 0) < (c.tier < 2 ? 2 : 1), wants = pal ? c => c.tier === 4 && ok(c) : good ? ok : c => c.tier > 1 && c.tier < 5 && ok(c);
    pal = false; return deal(wants, ok, c => !(c.tier > 4 && field.star));
  }
  function arrive(born, still) {
    const c = next(); last = [last[1], c.id];
    const tall = tallOf(c), want = hold(log(tall / .6) / log(15), 0, 1) * (LANES - 1); let lane = 0, best = 99; for (let i = 0; i < LANES; i++) if (!field.all.some(o => o.lane === i) && Math.abs(i - want) < best) { best = Math.abs(i - want); lane = i; } // small ones in front
    const vary = c.tier > 4 ? .85 + any() * .3 : .75 + any() * .5, end = still ? 1e12 : born + enters(c) + STAY[c.tier] * vary; // the mightiest are never gone in a blink
    const one = { ...c, card: c, seen: !!still, lane, z: -8.5 + 17 * lane / (LANES - 1), mid: (any() - .5) * 7, wide: 4 + any() * 3.4, phase: any() * 2 * PI, way: any() < .5 ? -1 : 1, tall, pace: Herd.by[c.id].speed || 1, born: still ? -99 : born, end, due: end };
    field.all.push(one); if (one.tier > 4) { field.star = one; pal = any() < .35 && !field.all.some(o => o.tier === 4); } return one;
  }
  // Something mighty is on its way: most of the plain ones dive for cover before it lands, and whoever was about to come up waits until it has. Someone the hunter is already aiming at (its end was moved) stays
  function scatter(star, t) {
    const lands = star.born + LAND; let stay = 4; wave = max(wave, lands + 1.2);
    for (const c of field.all) { if (c === star || c.tier > 3) continue; if (c.born > t + .6) { const d = max(0, lands + .8 + any() * 1.6 - c.born); c.born += d; c.end += d; c.due += d; } else if (c.end === c.due && (c.tier > 1 || stay-- <= 0)) c.end = c.due = min(c.end, max(c.born + 1.8, lands - 1.4 + any() * 1.1)); }
  }
  // still: the calm version, where nobody comes or goes. Whoever never got to show up last time goes back on top of the pack, so nothing is lost by a quick shot
  function gather(t, still) {
    pack.unshift(...field.all.filter(c => !c.seen).map(c => c.card)); field.star = null; field.all = []; field.at = t; wave = t + 4; pal = false;
    for (let i = 0; i < MANY; i++) arrive(i < 6 ? t + .3 + i * .13 : t + .8 + (i - 5) * (.8 + any()), still); if (field.star && !still) scatter(field.star, t);
  }
  // Called all the time while aiming. Whoever has gone is replaced by the next little wave, a few seconds of breath apart, or straight away when hardly anyone is left
  function turn(t) {
    let here = 0, gone = null; for (const c of field.all) { if (there(c, t)) { c.seen = true; if (c.end > t) here++; } if (t > c.end + .5) (gone ||= []).push(c); }
    if (t > wave) wave = t + 2 + any() * 3.5; if (!gone) { if (here < 4) hurry(t); return; }
    for (const c of gone) { field.all.splice(field.all.indexOf(c), 1); if (field.star === c) field.star = null; const had = field.star, one = arrive(pal && field.star ? max(t + .2, field.star.born + .5 + any()) : here++ < 4 ? t + .1 + any() * .4 : wave + any() * .8); if (field.star !== had) scatter(one, t); }
  }
  function send(tier, t) {
    const all = Herd.list.filter(a => a.tier === tier); if (!all.length) return; const c = { ...made(.5), id: all[floor(any() * all.length)].id, tier, trait: '', bulk: '' }; c.size = .92 + any() * .16; c.p = odds(c); sent = c;
    if (t === undefined || tier > 4 && field.star) return; // they come out with the next shot, or once the mighty one has left
    const out = field.all.filter(o => o !== field.star && o.end === o.due).sort((a, b) => a.tier - b.tier)[0]; if (!out) return; field.all.splice(field.all.indexOf(out), 1); const had = field.star, one = arrive(t + .3); one.end += 6; one.due = one.end; if (field.star !== had) scatter(one, t);
  }
  // Hardly anyone about: the next one due comes up now
  function hurry(t) { let one = null; for (const c of field.all) { if (c.born > t - .3 && c.born <= t + .3) return; if (c.born > t && (!one || c.born < one.born)) one = c; } if (one) { const d = one.born - t - .1; one.born -= d; one.end -= d; one.due -= d; } }
  const pause = dt => { for (const c of field.all) { c.born += dt; c.end += dt; c.due += dt; } wave += dt; }; // while the shot is in the air nobody's time runs out
  // How far out of its hole it is: 0 hidden, a bit over 1 as it springs up, 1 standing, back to 0 as it ducks away
  const up = (c, t) => { const a = t - c.born, z = t - c.end; if (a <= 0 || z >= .5) return 0; if (z > 0) return 1 - (z / .5) ** 2; if (enters(c) || a > .5) return 1; const q = a / .5 - 1; return 1 + 2.7 * q ** 3 + 1.7 * q * q; };
  const there = (c, t) => t > c.born + max(.2, enters(c) - .5) && t < c.end + .35, leaving = (c, t) => t > c.end;
  // When something mighty lands (LAND seconds in), everyone else runs from it, then wanders back
  const scare = t => { const a = field.star ? t - field.star.born - LAND + .5 : -1; return a < 0 || a > 6 ? 0 : a < .8 ? a / .8 : a < 2.6 ? 1 : 1 - (a - 2.6) / 3.4; };
  function where(c, t) { const w = c.pace / c.wide, a = c.phase + t * w * c.way, push = c === field.star ? 0 : scare(t), x = c.mid + cos(a) * c.wide + (push ? (c.lane % 2 ? 1 : -1) * push * push * (3 - 2 * push) * 3 : 0), z = c.z + sin(a) * .55, vx = -sin(a) * c.way, vz = cos(a) * .55 / c.wide * c.way; return { x, z, turn: atan2(vx, vz), step: t * c.pace }; }
  // Where the crosshair sees it: everything is squashed onto a sheet standing at the middle of the field
  function sight(c, t, high = 2) { const p = where(c, t), k = RANGE / (RANGE + p.z), y = c.tall * .5; return { x: p.x * k, y: high + (y - high) * k, r: max(.75, c.tall * .46) * k }; }
  function near(x, y, t) { let best = { c: field.all[0], q: 99, d: 99, x: 0, y: 2, r: 1 }; for (const c of field.all) { if (!there(c, t)) continue; const s = sight(c, t), d = hypot(x - s.x, y - s.y), q = d / s.r; if (q < best.q) best = { c, q, d, ...s }; } return best; }

  /* ---- The zoo's list ---- */
  const KEY = 'slop-safari-zoo', MOST = 20000, zoo = { all: [], total: 0, kinds: new Set(), shiny: new Set(), power: START, tally: {}, best: null };
  const note = c => { zoo.kinds.add(c.id); if (c.shiny) zoo.shiny.add(c.id); zoo.tally[c.id] = (zoo.tally[c.id] || 0) + 1; if (!zoo.best || c.p > zoo.best.p) zoo.best = c; };
  const whole = c => ({ ...c, name: title(c), luck: silly(c.p) });
  zoo.count = id => zoo.tally[id] || 0;
  zoo.add = c => {
    const k = { id: c.id, tier: c.tier, trait: c.trait, bulk: c.bulk, shiny: !!c.shiny, size: +c.size.toFixed(3), seed: c.seed, p: c.p }, full = whole(k); open(); zoo.all.push(full); zoo.total++; note(full);
    if (zoo.all.length > MOST) { const i = zoo.all.findIndex(a => !a.trait && zoo.tally[a.id] > 3); zoo.all.splice(max(0, i), 1); }
    save(); return full;
  };
  let known = null; // the list as this page last read or wrote it. Another tab may have added to it since
  function save() { try { localStorage.setItem(KEY, known = JSON.stringify({ v: 1, total: zoo.total, power: zoo.power, tally: zoo.tally, shiny: [...zoo.shiny], all: zoo.all.map(c => [c.id, c.trait, c.size, c.seed, c.bulk, +c.shiny]) })); } catch {} }
  // given: a list from somewhere else, such as the same person's other phone, to be added to this one
  function open(given) {
    try {
      const text = given || localStorage.getItem(KEY); if (text === known) return; const tag = c => c.id + c.seed + '/' + c.size, had = known === null && !given ? null : new Set(zoo.all.map(tag)); let more = 0; if (!given) known = text; const d = JSON.parse(text); if (!d || d.v !== 1 || !Array.isArray(d.all)) return;
      for (const one of d.all) { if (!Array.isArray(one)) continue; const [id, trait, raw, seed, bulk, shiny] = one, size = hold(raw, .2, 4), key = tag({ id, seed, size }); if (had?.has(key)) continue; had?.add(key); if (Object.hasOwn(Herd.by, id) && [size, seed].every(Number.isFinite)) { const c = { id, tier: tierOf(id), trait: Object.hasOwn(TRAITS, trait) ? trait : '', bulk: Object.hasOwn(SIZES, bulk) ? bulk : '', shiny: !!shiny, size, seed }; c.p = odds(c); zoo.all.push(whole(c)); note(whole(c)); more++; } }
      if (zoo.all.length > MOST) zoo.all.splice(0, zoo.all.length - MOST);
      for (const id of Array.isArray(d.shiny) ? d.shiny : []) if (Object.hasOwn(Herd.by, id)) zoo.shiny.add(id); if (!had) zoo.power = hold(+d.power || START, START, TOP);
      for (const id in d.tally) if (Object.hasOwn(Herd.by, id) && d.tally[id] > 0) { zoo.kinds.add(id); zoo.tally[id] = max(zoo.tally[id] || 0, floor(d.tally[id])); } zoo.total = max(zoo.all.length, had ? zoo.total + more : 0, +d.total || 0); if (given) { zoo.power = max(zoo.power, hold(+d.power || START, START, TOP)); save(); }
    } catch {}
  }
  open();
  zoo.take = open; zoo.text = () => JSON.stringify({ v: 1, total: zoo.total, power: zoo.power, tally: zoo.tally, shiny: [...zoo.shiny], all: zoo.all.slice(-1200).map(c => [c.id, c.trait, c.size, c.seed, c.bulk, +c.shiny]) });
  return { send, WRONG, real, STAY, turn, pause, up, there, leaving, TRAITS, SIZES, SURPRISE, SHINY, FROM, rung, oneOf, roll, hatch, silly, title, zoo, field, gather, LAND, scare, where, sight, near };
})();
