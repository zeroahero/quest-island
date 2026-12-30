// The shot, from the first twitch of the moustache to the animal landing on its stand.
//   Snipe.start(canvas)         false when this browser can't draw 3D
//   Snipe.load({ auto })        loads a dart and calls out a target; with auto the hunter takes the shot
//   press, release, nudge, key  the person's own aiming; one gesture everywhere: hold to scope in, let go to fire
//   Snipe.skip()                jumps from the transformation to the landing
//   Snipe.frame(ms, w, h)       draws, when there is something new to draw
//   Snipe.now                   phase is idle, aim, fly, miss or show, and s is the seconds into it
// Everything that flies about is worked out from the time alone. Which animals turn up is luck.js's business; how they look is herd.js's.
window.Snipe = (() => {
  const { sin, cos, PI, max, min, abs, atan2, exp, atan, hypot, sign } = Math, { add, dot, at, wash, point, ID } = Clay, { HOME, PLOT, FAR, RANGE, TO, zone, from, hold, mixn, mixp, rnd } = Cast;
  const ease = (a, b, x) => { const q = hold((x - a) / (b - a)); return q * q * (3 - 2 * q); }, shift = (a, b) => a.map((v, i) => v + b[i]);
  // A smooth line through [time, value] points that never overshoots them
  const curve = pts => { const n = pts.length, d = pts.map((p, i) => i ? (p[1] - pts[i - 1][1]) / (p[0] - pts[i - 1][0]) : 0), m = pts.map((p, i) => !i || i === n - 1 ? 0 : d[i] * d[i + 1] <= 0 ? 0 : 2 * d[i] * d[i + 1] / (d[i] + d[i + 1])); m[0] = d[1]; m[n - 1] = d[n - 1];
    return x => { if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1]; let i = 1; while (x > pts[i][0]) i++; const [a, u] = pts[i - 1], [b, v] = pts[i], h = b - a, q = (x - a) / h, q2 = q * q, q3 = q2 * q; return u * (2 * q3 - 3 * q2 + 1) + h * m[i - 1] * (q3 - 2 * q2 + q) + v * (3 * q2 - 2 * q3) + h * m[i] * (q3 - q2); }; };

  /* ---- The timetable ---- */
  const AIM = { ready: 1.4, wait: 10, idle: 15, hit: 2.35, perfect: .6 }, FLY = 4, MISS = 2.4;
  // These sit on the beat of the tune in noise.js (130 a minute): a new form each bar, silence, then the drop on the reveal
  const SHOW = { egg: .3, legs: 2.48, blob: 4.32, cub: 6.17, stall: 7.55, half: 8.94, stall2: 10.79, shape: 11.71, hush: 14.48, reveal: 15.4, chain: 18.6, drop: 19.1, land: 19.55, end: 23.25 };
  const CALM = { egg: .8, legs: 2.2, blob: 3.6, cub: 5, half: 6.4, shape: 7.8, reveal: 9.3, plot: 12.2, end: 14.6 };
  // The seven forms: how big, the colour of its light and what it is called
  const FORMS = [['egg', 1.15, 0xffe9b0, 'An egg'], ['legs', .95, 0x7dffc8, 'It has legs'], ['blob', 1.2, 0xff4fc4, 'Some sort of blob'], ['cub', 1.3, 0xffa02e, 'Aww, a cub'], ['half', .92, 0x3fa8ff, 'What is that?'], ['shape', 1.02, 0x9d5cff, 'Something big'], ['reveal', 1.16, 0xffc24a, 'Chandelelk']];
  // The rarer the animal, the more forms its egg goes through: a common one bursts early, on the beat, and anything Epic or better goes all the way
  const STOPS = [SHOW.cub, SHOW.stall, SHOW.stall2], stop = () => now.calm || !prize ? 99 : STOPS[prize.tier] || 99;
  const now = { phase: 'idle', s: 0, trophy: false, mood: 'nap', calm: false, veil: 0, hold: false, sharp: false, scope: 0, breath: 1, steady: false, left: 0, taker: null, perfect: false, side: '', mark: null, tag: null, zone: '', over: null, prize: null, wait: null, turned: null, grand: null, rise: 0, tune: null, gone: false, zoo: false, tags: [], hear() {} };
  // quarry is the animal in the sights, prize the one that comes out of the egg. On the stand sizes are pulled closer together so a mole can be seen and a dragon still fits, but rarer is always bigger.
  let quarry = null, prize = null; const kind = c => Herd.by[c.id], scale = c => 4.5 / kind(c).tall * [.72, .8, .9, 1, 1.12, 1.28, 1.36][c.tier] * ({ tiny: .7, big: 1.1, giant: 1.2, colossal: 1.32 }[c.bulk] || 1), high = c => c.tall || 3;
  const looks = (c, more) => ({ seed: c.seed, trait: c.trait, shiny: c.shiny ? 1 : 0, bulk: c.bulk ? Luck.SIZES[c.bulk][2] : 1, ...more }), pose = (M, c, more, t) => { const o = kind(c).draw(M, looks(c, more), t) || {}; o.flames ||= []; o.crown ||= point(M, [0, kind(c).tall, 0]); o.lamp ||= o.mid || point(M, [0, kind(c).tall * .6, .4]); return o; };
  let t = 0, before = 0, much = 1, up = false, drawn = '', had = false, shots = 0;
  /* ---- Keeping it smooth ----
     The page watches how long real frames take. When they are slow it steps down this list, giving up what costs most and shows least; the first line is the full picture.
     It steps up again one line at a time, only between hunts and only after a good stretch, and waits longer each time a step up turns out too much. */
  const LEVELS = [{ share: 1, sparks: 1 }, { share: .85, sparks: .75 }, { share: .72, sparks: .6, msaa: 2, shade: 1024 }, { share: .6, sparks: .5, msaa: 2, shade: 1024, low: true }, { share: .5, sparks: .4, msaa: 0, shade: 1024, every: 2, low: true, fast: true }, { share: .4, sparks: .33, msaa: 0, shade: 512, every: 2, low: true, fast: true }, { share: .3, sparks: .3, msaa: 0, shade: 512, every: 6, low: true, fast: true }];
  const KEY = 'slop-safari-speed', END = LEVELS.length - 1, pace = { level: 0, goal: 16.7, last: 0, n: 0, sum: 0, worst: 0, bad: 0, good: 0, wait: 8000, tried: false, crawl: 0, capped: 0 };
  const settle = to => { pace.level = max(0, min(END, to)); much = LEVELS[pace.level].sparks; pace.good = pace.bad = 0; try { localStorage.setItem(KEY, pace.level); } catch {} };
  const forget = () => { pace.last = pace.n = pace.sum = pace.worst = 0; };
  function judge(ms, playing) {
    const g = ms - pace.last; if (!pace.last || now.hold || now.sharp || document.hidden) { forget(); pace.last = ms; return; }
    pace.last = ms; pace.n++; pace.sum += min(g, 1500); pace.worst = max(pace.worst, min(g, 1500)); if (pace.sum < 450 || pace.n < 4) return;
    const long = pace.sum, mean = (pace.sum - pace.worst) / (pace.n - 1); pace.n = pace.sum = pace.worst = 0; if (now.calm && !playing) return; // one hiccup is not a slow computer
    if (mean > pace.goal * (pace.goal > 20 ? 1.1 : 1.2)) {
      pace.crawl = mean > 120 && pace.level === END ? pace.crawl + 1 : 0; if (pace.crawl > 1 && !now.calm) { pace.crawl = 0; now.heavy = true; }
      if (++pace.bad < 2 && mean < 40) return;
      if (pace.level < END) { if (pace.tried && pace.good < pace.wait) pace.wait = min(300000, pace.wait * 2); pace.tried = false; settle(pace.level + (mean > 90 ? 3 : mean > 45 ? 2 : 1)); }
      else if (pace.goal < 20 && mean > 28 && mean < 36.5 && ++pace.capped > 2) { pace.goal = 33.4; settle(2); } // steady at 30 whatever is given up: that is this screen's own speed, so aim for a good picture at 30
    } else { pace.bad = pace.crawl = 0; pace.good += long * (playing ? 1 : .25); if (pace.level && (!playing || now.phase === 'aim' && !now.scope) && pace.good > pace.wait) { pace.tried = true; settle(pace.level - 1); } }
  }
  const P = {}, FACING = -.418, AIMED = 2.723, showing = () => now.phase === 'show';
  const linear = hex => [16, 8, 0].map(k => ((hex >> k & 255) / 255) ** 2.2);

  /* ---- Aiming. Everything is in metres to the side of the target and above the ground where it stands. ---- */
  const A = { x: 0, y: 5, down: false, since: 0, zoomed: false, quiet: 0, keys: {}, touched: false, auto: false, gone: null, sx: 0, sy: 0, from: null };
  const go = (phase, s = 0) => { now.grand = now.tune = null; now.phase = phase; now.s = s; A.gone = null; };
  function load({ auto = false } = {}) {
    if (now.phase !== 'idle') return false; had = now.trophy; shots++; Object.assign(A, { x: (rnd(shots) > .5 ? 1 : -1) * (5 + rnd(shots + 7) * 4), y: 2 + rnd(shots + 3) * 2.5, auto }); shut(); truth = now.wait = now.turned = null; Luck.gather(now.calm ? 1 : t, now.calm); prey = null; aimAgain(0); now.perfect = false; return true;
  }
  function aimAgain(s, zoomed = false) { Object.assign(A, { down: false, zoomed, quiet: 0, moved: 0, touched: false, keys: {} }); now.left = AIM.wait; now.taker = null; now.breath = 1; go('aim', now.calm ? AIM.ready : s); if (!s) now.hear('spot'); }
  let prey = null, locked = null, truth = null; const PEEK = 1.846, WAIT = 1.846; // truth: what the animal really is, while the page still shows the plain one. Both are one bar of the tune
  const own = () => { if (truth) { now.turned = prize; prize = now.prize = truth; truth = null; } now.wait = now.tune = null; }; const clock = () => now.calm ? 1 : t, shut = () => { if (now.zoo) { now.zoo = false; Zoo.close(); drawn = ''; } };
  function visit(c) { if (now.phase !== 'idle') return false; now.zoo = true; Zoo.open(c); drawn = ''; return true; }
  const wanted = () => { const tt = clock(), all = Luck.field.all.filter(c => Luck.there(c, tt) && c.end - tt > 1); let n = Math.random() * all.reduce((a, c) => a + (c.tier + 1) ** 1.6, 0), one = all[0]; for (const c of all) if ((n -= (c.tier + 1) ** 1.6) <= 0) { one = c; break; } if (one) one.end = max(one.end, tt + 3.5); return one; };
  function press() {
    if (now.grand !== null && known) return bang(); if (now.phase === 'miss') return aimAgain(AIM.ready, true); if (now.phase !== 'aim' || A.down) return;
    if (now.s < AIM.ready) now.s = AIM.ready; Object.assign(A, { down: true, since: t, touched: true, quiet: 0, was: A.zoomed }); if (!A.zoomed) now.hear('scope'); A.zoomed = true; now.taker = null;
  }
  function release(cancel) { if (!A.down) return; A.down = false; if (now.phase !== 'aim') return; if (cancel) { A.zoomed = false; return; } if (A.was || t - A.since > .35) shoot(); }
  function unscope() { if (now.phase === 'aim') { A.down = A.zoomed = false; } }
  function nudge(dx, dy) { if (now.phase !== 'aim') return; if ((A.moved += hypot(dx, dy)) > .06) A.touched = true; else if (now.taker) return; const k = mixn(34, 11, now.scope); A.x = hold(A.x + dx * k, -12, 12); A.y = hold(A.y - dy * k, -1, 10); A.quiet = 0; now.taker = null; }
  function key(name, on) { if (now.phase === 'aim' && on) { A.touched = true; A.quiet = 0; now.taker = null; } A.keys[name] = on; }
  function shoot() {
    const X = A.x + A.sx, Y = A.y + A.sy, n = Luck.near(X, Y, clock()), x = X - n.x, y = Y - n.y, d = n.d, mid = high(n.c) / 2; quarry = n.c; now.steady = false; now.over = null; now.perfect = d < n.r * .3 && now.taker !== 'hunter'; now.gone = n.q <= 1 && Luck.leaving(n.c, clock()); now.missed = n.q > 1 || now.gone; now.close = n.q < 1.5;
    if (now.missed) { const k = max(n.r + .9, min(d, n.r + 2)) / max(d, .01); A.end = [x * k, max(.5, y * k + mid)]; now.side = abs(x) > abs(y) ? x < 0 ? 'to the left' : 'to the right' : y > 0 ? 'too high' : 'too low'; }
    else { A.end = [x * .3, mid + y * .3]; prize = now.prize = Luck.hatch(quarry, now.perfect); Luck.zoo.add(prize); if (prize.plain) { truth = prize; prize = now.prize = truth.plain; } } // it is in the zoo from this moment, so closing the page can't lose it
    if (now.calm) { now.hear('thoop'); go(now.missed ? 'miss' : 'show'); if (!now.missed) now.hear('hit'); } else { go('fly'); now.hear('thoop'); }
  }
  function aiming(dt) {
    const k = A.keys, sp = mixn(.55, .3, now.scope) * dt; if (k.left || k.right || k.up || k.down) nudge(((k.right || 0) - (k.left || 0)) * sp, ((k.down || 0) - (k.up || 0)) * sp);
    now.scope = now.calm ? +A.zoomed : hold(now.scope + (A.zoomed ? 1 : -1) * dt * 4.5); now.steady = A.down && now.breath > 0; now.breath = hold(now.breath + (A.down ? -dt / 3.2 : dt / 1.6));
    if (now.s < AIM.ready) return;
    const n = Luck.near(A.x, A.y, clock()); if (n.q < 1.7 && now.scope > .5 && !now.taker) { const pull = (1 - n.q / 1.7) * dt * 2.4; A.x += (n.x - A.x) * pull; A.y += (n.y - A.y) * pull; } // a gentle helping hand
    const size = now.calm ? 0 : now.taker ? .2 : A.down ? now.breath > 0 ? .12 : .75 : .5; A.sway = mixn(A.sway ?? .5, size, min(1, dt * 5)); A.sx = (sin(t * 1.35) + sin(t * 3.1) * .35) * A.sway; A.sy = (sin(t * 1.9 + 1) + cos(t * 2.7) * .35) * A.sway * .8;
    A.quiet += dt; now.waiting = !A.touched; if (!A.touched) now.left = max(0, now.left - dt); if (A.down) A.quiet = 0;
    if (!now.taker && (A.auto && !A.touched || now.left <= 0 && !A.touched || A.quiet > AIM.idle)) { prey = wanted(); if (prey) { now.taker = 'hunter'; A.gone = now.s; now.hear('scope'); } }
    if (now.taker) { A.zoomed = true; const a = now.s - A.gone, q = min(1, dt * 3.6), p = Luck.sight(prey, clock()); A.x += (p.x - A.x) * q; A.y += (p.y - A.y) * q; if (a > 2.5) shoot(); }
  }

  /* ---- Where the camera is. wide and tall say how much must fit, so a phone sees it all too. ---- */
  const blend = (a, b, q) => ({ eye: mixp(a.eye, b.eye, q), look: mixp(a.look, b.look, q), wide: mixn(a.wide, b.wide, q), tall: mixn(a.tall, b.tall, q), roll: mixn(a.roll || 0, b.roll || 0, q) });
  const resting = () => { const d = now.calm ? 0 : sin(t * .13) * .5, up = now.trophy || showing(); return { eye: [.4 + d, 2.7, 11.6], look: [.62, up ? 2.45 : 1.9, -.2], wide: .4, tall: up ? .275 : .24 }; };
  function aimCamera(s) {
    const p = from(FAR, A.x + A.sx, A.y + A.sy, 0), face = { eye: [-1.05, 1.95, 4.9], look: [-2.45, 1.72, .4], wide: .3, tall: .34 }, over = { eye: from(HOME, 1.35, 2.75, -3.4), look: p, wide: .42, tall: .36 }, field = { eye: from(FAR, 1.2, 6.2, -33), look: p, wide: .42, tall: .3 }, glass = { eye: from(HOME, 0, 2.1, 1.6), look: p, wide: .1, tall: .1 };
    const near = now.calm ? 1 : ease(AIM.ready, AIM.ready + .9, s), c = s < AIM.ready ? now.calm ? field : blend(blend(resting(), face, ease(0, .45, s)), over, ease(.7, 1.35, s)) : near < 1 ? blend(over, field, near) : field, z = ease(0, 1, now.scope); return z ? { ...blend(c, glass, z), tall: 1 / mixn(1 / c.tall, 1 / glass.tall, z), wide: 1 / mixn(1 / c.wide, 1 / glass.wide, z) } : c;
  }
  // The flight. It fires side-on from the yellow line, the camera runs along beside it through the gold hoops, swings
  // round behind it to look down the canyon, then slips in beside the animal.
  const LINE = from(HOME, 0, .15, 6.3), SWIVEL = 2.05, NEAR = 3.4;
  const flown = curve([[0, 0], [.12, .018], [.55, .034], [1, .15], [2.05, .45], [2.9, .7], [NEAR, .9], [3.62, .935], [FLY, 1]]);
  const path = q => { const p = mixp(from(LINE, .72, 1.0, 2.3), from(FAR, A.end[0], A.end[1], -1.1), q); p[1] += sin(q * PI) * 1.5; return p; };
  const HOOPS = Array.from({ length: 7 }, (_, i) => { const q = i < 3 ? .14 + i * .13 : .51 + (i - 3) * .11; let s = 0; while (flown(s) < q) s += .005; return [q, s]; });
  const besideIt = a => ({ eye: from(FAR, 5.4 - a * .5, 2.5, -4.9 + a * .4), look: from(FAR, .1, max(1.1, high(quarry) * .55), -.8), wide: max(.36, .1 + high(quarry) * .085), tall: max(.36, .1 + high(quarry) * .085) });
  function flyCamera(s, ball) {
    if (s >= NEAR) return besideIt(s - NEAR);
    const kick = exp(-s * 9) * .12, side = { eye: from(LINE, 8.4 - s * .6, 1.6, 1.8 + s * .4), look: from(LINE, 0, 1.45 + sin(s * 60) * kick, 1.8 + s * .5), wide: .46, tall: .36, roll: sin(s * 52) * kick * .25 };
    const q = ease(SWIVEL, 2.65, s), g = PI / 2 * (1 + q * .86), far = mixn(4.3, 5.4, q), run = { eye: from(ball, sin(g) * far, mixn(.35, 1.5, q), cos(g) * far + .6), look: from(ball, 0, mixn(.1, .5, q), mixn(.9, 6, q)), wide: .44, tall: .42, roll: mixn(.05, sin(s * 3) * .06, q) - sin(q * PI) * .2 };
    return s < .5 ? side : blend(side, run, ease(.5, .82, s));
  }
  // Round and round the animal: how far round, how far off and how high, second by second
  const turn = curve([[0, 1.0], [0.3, 1.05], [2.38, .35], [2.67, -.15], [4.22, -.75], [4.63, -1.4], [6.07, -1.95], [6.49, -2.6], [7.55, -2.9], [8.82, -3.0], [9.25, -4.0], [10.79, -4.6], [11.63, -4.75], [14.48, -8.4], [15.4, -8.6], [15.79, -9.2], [18.6, -10.3], [19.1, -10.35]]);
  const away = curve([[0, 7], [0.3, 7.2], [2.28, 5.4], [2.67, 7], [4.13, 6.2], [4.63, 8], [5.96, 7], [6.49, 9], [7.55, 8], [8.71, 6.6], [9.25, 10], [10.79, 9], [11.54, 7.6], [12.28, 12.5], [14.38, 11.6], [15.35, 7], [15.74, 12], [18.6, 10], [19.1, 10.5]]);
  const height = curve([[0, 2.4], [2.38, 3.2], [4.32, 1.6], [6.17, 3], [7.55, 2.4], [8.94, 1.5], [10.79, 3.6], [11.71, 1.7], [14.48, 4], [15.4, 2.8], [15.79, 1.7], [18.6, 3.2]]);
  const level = curve([[0, 2.2], [0.79, 3.1], [2.38, 2.9], [4.32, 2.6], [6.17, 2.7], [8.94, 2.9], [11.71, 3], [14.48, 3.6], [15.4, 3.8], [15.98, 3.9], [18.6, 3.8]]);
  const CHANGES = ['legs', 'blob', 'cub', 'half', 'shape', 'reveal'];
  const lift = s => s > SHOW.chain ? ((s - SHOW.chain) / .5) ** 2.4 * 13 : 0; // how far the chain has pulled it up. The view goes up with it, so it never leaves an empty jungle behind
  function showCamera(s) {
    if (now.calm) return s < CALM.plot ? { eye: from(FAR, 3.2, 2.8, -10.6), look: from(FAR, 0, 3.2, 0), wide: .4, tall: .42 } : resting();
    if (s < SHOW.drop) {
      const a = turn(s), d = away(s), c = { eye: from(FAR, sin(a) * d, height(s), -cos(a) * d), look: from(FAR, 0, level(s) - .45, 0), wide: .42, tall: .46, roll: sin(s * .9) * .06 };
      let kick = 0; for (const n of CHANGES) { const q = s - SHOW[n]; if (q > 0 && q < .9) { const big = n === 'reveal' ? 2 : 1; kick += exp(-q * 6) * big; } } if (s < .8) kick += exp(-max(0, s - .22) * 5) * 1.6; // each one lands with a jolt
      const buzz = .035 * ease(12.4, 14.4, s) * (s < SHOW.hush ? 1 : 0); c.tall *= 1 - kick * .07; c.wide *= 1 - kick * .07; c.eye[1] += sin(s * 47) * (kick * .1 + buzz); c.look[0] += sin(s * 39) * (kick * .09 + buzz); c.roll += sin(s * 31) * kick * .018; const up = lift(s); c.look[1] += up * .97; c.eye[1] += up * .8; return c;
    }
    const a = max(0, s - SHOW.land), jolt = s > SHOW.land ? exp(-a * 7) * .16 : 0, close = { eye: [1.2, 1.9, 9.4], look: [.75, 2.9, -.2], wide: .47, tall: .37 }, c = blend(close, resting(), ease(21.4, 23, s)); c.eye[1] += sin(a * 46) * jolt; c.look[1] += sin(a * 46) * jolt; return c;
  }

  /* ---- What the hunter is doing ---- */
  const MOODS = { look: { squint: .15 }, need: { wave: 1, wide: .5 }, stop: { slump: 1 }, nap: { nap: 1 }, done: { cheer: 1 } };
  function hunterAt(s, dt) {
    let y = 0, ry = .3, p = MOODS[now.mood] || {}, snap = false; const ph = now.phase, late = ph === 'show' && s >= (now.calm ? CALM.plot : SHOW.drop);
    if (late) { const a = now.calm ? 1 : s - SHOW.land; snap = a < 0; p = { wide: 1 - ease(.3, .6, a), cheer: now.calm ? 0 : ease(.03, .15, a), empty: true }; ry = mixn(1.0, .45, ease(.1, .5, a)); }
    else if (ph !== 'idle') { const i = ph === 'aim' ? s : 9, q = hold((i - .7) / .42); snap = i > .7; p = { wide: ph === 'aim' ? ease(.02, .15, i) * (1 - ease(.65, .8, i)) : 1, aim: ease(.76, 1.15, i), squint: ph === 'aim' ? ease(1.0, 1.3, i) : 0, kneel: ph === 'fly' ? 1 : 0, kick: ph === 'fly' ? exp(-s * 2.4) : 0, empty: ph !== 'aim' }; y = i > .06 && i < .44 ? sin((i - .06) / .38 * PI) * .55 : 0; ry = mixn(.3, AIMED - A.x / RANGE, q < 1 ? 1 - (1 - q) ** 3 * cos(q * 4) : 1); }
    else if (now.mood === 'look') { ry += now.calm ? 0 : sin(t * .55) * .4; p = { ...p, look: now.calm ? 0 : sin(t * .8) }; }
    else if (now.mood === 'done') p = { cheer: !now.calm && t % 7 < 1.7 ? 1 : 0, squint: .3 };
    const k = now.calm || snap ? 1 : min(1, dt * (ph !== 'idle' ? 20 : 9)); for (const n of ['aim', 'kick', 'wave', 'cheer', 'slump', 'nap', 'look', 'squint', 'wide', 'kneel']) { const v = P[n] || 0, w = p[n] || 0; P[n] = abs(w - v) < .004 ? w : v + (w - v) * k; } P.empty = p.empty; P.ry = P.ry === undefined || snap ? ry : P.ry + (ry - P.ry) * k;
    return ph === 'fly' ? at(ID, ...LINE, 0, AIMED, 0) : at(ID, HOME[0], y, HOME[2], 0, P.ry, 0);
  }

  /* ---- Bits that fly about ---- */
  const PARTY = [0xff5fa8, 0xffd84d, 0x24b7a6, 0xf2641c, 0xa884e8, 0xfffaf0];
  const spray = (n, seed, f) => { for (let i = 0; i < n; i++) f(rnd(seed + i * 5) * 2 * PI, rnd(seed + i * 5 + 1), rnd(seed + i * 5 + 2), i); }, some = n => Math.ceil(n * much);
  const puffs = (age, len, n, seed, p, spread, size, hex) => { if (age > 0 && age < len) spray(some(n), seed, (a, u, v) => { const q = age / len, far = (1 - (1 - q) ** 3) * spread * (.5 + u * .6); dot(p[0] + cos(a) * far, p[1] + v * spread * .35 * q + size * .3, p[2] + sin(a) * far, size * (.5 + q * .9) * (.6 + v * .6), hex, .85 * (1 - q) ** 1.2, 1, 1); }); };
  function chain(top, up, lift) { for (let i = 0; i < 56; i++) { const y = top[1] + lift + .08 + i * .19; add('ring', at(ID, top[0], y, top[2], PI / 2, i % 2 ? PI / 2 : 0, 0, .075, .3, .12), 0xe9b949, { metal: 1, gloss: .85 }); if (y > top[1] + up) break; } }
  function flames(out, lit, size) { out.flames.forEach((f, i) => { const on = hold(lit - i); if (on) { dot(f[0], f[1], f[2], .62 * size * on, 0xff9a3a, .5); dot(f[0], f[1], f[2], 1.7 * size * on, 0xff7a2a, .1); } }); }
  function flies(night) { if (night > .1) for (const [n, o, w] of [[16, [0, .4, 1], 8], [14, FAR, 9]]) spray(some(n), n * 13, (a, u, v, i) => dot(o[0] + cos(a + t * .06 * (v - .5)) * w * (.35 + u * .65), .6 + v * 2.6 + sin(t * .7 + i) * .3, o[2] + sin(a + t * .05) * w * (.35 + u * .65), .13, 0xd8ff7a, night * max(0, sin(t * 1.4 + i * 2.1)) * 1.3)); }
  // Solid sparks thrown out in every direction, each pointing the way it flies
  function burst(age, len, n, seed, c, fast, size, colours, drop = 5) {
    if (age <= 0 || age >= len) return; const q = age / len, e = 1 - (1 - q) ** 2.2;
    spray(some(n), seed, (a, u, v, i) => { const up = v * 1.9 - .75, flat = Math.sqrt(max(0, 1 - up * up * .7)), far = fast * (.45 + u * .75) * e, x = cos(a) * flat, z = sin(a) * flat, y = up - drop * age * age / max(.1, far) * .2, k = size * (.5 + u) * (1 - q) ** .7, py = c[1] + up * far - drop * age * age * .5; if (py < .03) return; add('spark', at(ID, c[0] + x * far, py, c[2] + z * far, atan2(hypot(x, z), y), atan2(x, z), 0, k * .22, k * (1.6 - q * .6), k * .22), colours[i % colours.length], { glow: 1.5 }); });
  }
  // The herd. While the shot is in the air everybody else is moved behind the one it is heading for, so the camera has a clear view.
  // How long ago the mighty one landed (minus while it is still coming), and how dark the sky has gone for it
  const voice = c => ({ tier: c.tier, seed: [...c.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7), size: c.size, shiny: !!c.shiny });
  const landed = () => Luck.field.star ? clock() - Luck.field.star.born - Luck.LAND : -9, omen = () => Luck.field.star ? .62 * ease(-2.4, .4, landed()) * min(1, Luck.up(Luck.field.star, clock())) : 0;
  function herd(s, back) {
    const tt = clock(), list = Luck.field.all; list.forEach((c, i) => {
      const rise = Luck.up(c, tt), age = tt - c.born, left = c.end - tt; if (back && c === quarry || !rise) return; const p = Luck.where(c, tt), z = back ? 4.5 + i * .55 : p.z, k = kind(c).size * c.size, x = back && abs(p.x) < 2 ? p.x + 3 * (i % 2 ? 1 : -1) : p.x, M = at(ID, ...from(FAR, x, (rise - 1) * c.tall * 1.05, z), 0, FACING + PI + p.turn, 0, k);
      if (!now.calm && c.tier < 4 && age < .9) puffs(age, .9, 10, 300 + c.lane, from(FAR, x, .2, z), 1.3 + c.tall * .3, .6, 0xf3dcc8); if (!now.calm && left < 0) puffs(-left, .5, 10, 340 + c.lane, from(FAR, x, .2, z), 1.3 + c.tall * .3, .6, 0xf3dcc8);
      const o = kind(c).draw(M, looks({ ...c, trait: '' }, { walk: now.calm ? 0 : 1, step: p.step, low: true, idle: back || now.calm ? 0 : max(0, sin(tt * .5 + c.phase * 3) * 3 - 2), shock: back && s > NEAR ? 1 : now.calm ? 0 : max(left < .9 ? .7 : 0, c === Luck.field.star ? 0 : Luck.scare(tt)), enter: c.tier > 3 && !now.calm ? ease(c.tier > 4 ? .8 : .4, Luck.LAND, age) : 1 }), tt); if (c === Luck.field.star && !now.calm) { const a = landed() + (c.id === 'dragon' ? 1.584 : 0), f = from(FAR, x, 0, z); if (a > 0 && a < 2.4) { puffs(a, 2.4, 40, 77, [f[0], .4, f[2]], 6, 2.2, 0xf3dcc8); burst(a, 1.8, 90, 78, [f[0], .6, f[2]], 9, .26, [0xffd84d, 0xffffff, 0xff8a4c]); } } if (rise > .6 && (now.scope > .3 || back)) Herd.aura(from(FAR, x, 0, z), c.tier, c.tall / 3, tt, much * .6); return o;
    });
  }
  const petals = (age, n, c, wide, seed) => { if (age > 0 && age < 3) spray(some(n), seed, (g, u, v, i) => { const y = c[1] + (5 + v * 6) * age - 5 * age * age, r = wide * (.3 + u) * min(age, 1.4), k = .13 * (1 - ease(2.4, 3, age)); if (y > .04) add('ball', at(ID, c[0] + cos(g) * r, y, c[2] + sin(g) * r, age * (5 + u * 6) + i, age * 4 + i, 0, k, k * .65, k * .14), PARTY[i % 6], { gloss: .5, glow: .3 }); }); };

  /* ---- The flight ---- */
  function flight(s, ball, passed) {
    const D = at(ID, ...ball, 0, 0, 0), q = passed ? 1 : flown(s), a = passed ? path(1) : path(max(0, q - .004)), dir = [ball[0] - a[0], ball[1] - a[1], ball[2] - a[2]], tip = path(0);
    Forms.dart(at(D, 0, 0, 0, -atan2(dir[1], hypot(dir[0], dir[2])) || 0, atan2(dir[0], dir[2]) || AIMED, s * 9, 1.05), now.perfect); if (passed) return;
    // One big white bloom out of the funnel
    const mouth = from(tip, 0, 0, .35); if (s < .75) { const o = 1 - ease(.1, .75, s), g = 1 - exp(-s * 14); dot(...from(mouth, 0, 0, 1.1 * g), 1 + g * 4.2, 0xffffff, 1.1 * o); dot(...from(mouth, 0, 0, .7), 1 + g * 7, 0xffe9a8, .75 * o, 2, 0, s * .8); dot(...from(mouth, 0, 0, .3), g * 6, 0xfff3c4, .9 * o, 4, 0, .4 + s); for (let i = 0; i < 5; i++) dot(...from(mouth, 0, 0, 1.6 * g), 3 + rnd(i + 3) * 4 * g, i % 2 ? 0xffd84d : 0xffffff, .5 * o, 5, 0, (i - 2) * .32, .06); }
    puffs(s, 1.1, 22, 7, from(mouth, 0, -.3, .6), 1.6, .8, 0xffffff); burst(s, .6, 26, 21, mouth, 4.5, .14, [0xffe27a, 0xffffff, 0xffa51f]);
    // Gold hoops hang along the way, and each opens up as the shot goes through it
    // Seen from behind, a hoop closes up as the shot takes it: flying through each one would flash the whole picture
    const yaw = atan2(dir[0], dir[2]) || AIMED; HOOPS.forEach(([hq, hs], i) => { const age = s - hs, late = hs > SWIVEL - .1, gone = hold(1 - age / (late ? .1 : .55)), k = age > 0 ? late ? gone : 1 + .7 * (1 - exp(-age * 7)) : hold((s - hs + 1.3) * 2); if (gone <= 0 || k <= 0) return; const p = path(hq), M = at(ID, ...p, PI / 2, yaw, 0), r = 1.05 * k; add('ring', at(M, 0, 0, 0, 0, 0, 0, r, .9 * gone, r), 0xffb21f, { glow: (late ? .5 : 1.5) * gone + .2, metal: 0 }); add('ring', at(M, 0, .07, 0, 0, 0, 0, r * .88, .5 * gone, r * .88), late ? 0xffd970 : 0xffffff, { glow: (late ? .4 : 1.6) * gone });
      for (let j = 0; j < 9; j++) { const a = j * .698 + rnd(i * 9 + j) * .5, l = (.2 + rnd(i + j * 3) * .45) * gone; add('spark', at(M, cos(a) * r * 1.13, (rnd(j + i) - .5) * .4, sin(a) * r * 1.13, 0, -a, PI / 2 + .9, .035, l, .035), 0x1a0f22); } });
    // The gold beam it leaves behind, and the bright tip with its dark scratches
    for (let i = 0; i < 12; i++) { const a = path(max(0, q - i * .011)), b = path(max(0, q - (i + 1) * .011)), v = b.map((x, j) => x - a[j]), l = hypot(...v); if (l < .05) break; const w = .13 * (1 - i / 14); add('box', at(at(ID, ...a, -atan2(v[1], hypot(v[0], v[2])), atan2(v[0], v[2]), 0), 0, -w / 2, l / 2, 0, 0, 0, w, w, l), i < 2 ? 0xfff0b0 : 0xe0a040, { glow: 1.1 * (1 - i / 13) }); }
    if (s > .3) { const on = ease(.3, .6, s); dot(...from(ball, 0, 0, .9), 1.1, 0xffffff, .75 * on, 0); dot(...from(ball, 0, 0, .8), 2.6, 0xffc84a, .55 * on, 2, 0, s * 5); dot(...from(ball, 0, 0, .9), 1.9, 0xfff0b0, .7 * on, 4, 0, s * 3); for (let i = 0; i < 14; i++) { const g = i * 2.4 + s * 2.2, r = .35 + rnd(i) * .75, z = .7 - rnd(i + 5) * 3.2, l = (.5 + rnd(i + 8) * .9) * on; add('spark', at(at(ID, ...from(ball, cos(g) * r, sin(g) * r, z), 0, yaw, 0), 0, 0, 0, PI / 2, 0, 0, .03, l, .03), i % 3 ? 0x1a0f22 : 0xffffff, i % 3 ? {} : { glow: 1.4 }); } }
    spray(some(40), 60, (g, u, v, i) => { const z = 6 - ((i * 1.7 + q * RANGE * 1.0) % 26), p = from(ball, cos(g) * (1.6 + u * 4), sin(g) * (1.6 + v * 3), z); dot(...p, .055, 0xfff2dc, .7 * hold(1 - abs(z + 6) / 13), 0, 0, g, 1); });
  }
  function props(s) {
    const fly = now.phase === 'fly', by = fly ? max(0, s - 1.95) : 0, calm = now.calm ? 1 : t; Forms.sock(at(ID, ...from(HOME, -4.3, 2.9, 44)), calm, fly && by ? 14 * (1 - exp(-by * 2.2)) : 0);
    if (fly && s > 2) for (let i = 0; i < 3; i++) { const e = ease(2.85, 3.6, s) * 7, p = from(HOME, [-1.7, 1.5, .4][i] + (i - 1) * e, [2.9, 3.3, 1.2][i] + e * 1.1 + sin(t * 3 + i) * .2, 76 + [0, 2, 3][i] + e * .5); Forms.bird(at(ID, ...p, 0, FACING + (i - 1) * e * .2, 0, .85), t, i); }
    // Leaves drifting across the valley
    if (!now.calm) spray(some(46), 900, (g, u, v, i) => { const s = 4 + u * 84, r = ((v * 40 + t * (1.2 + u)) % 40) - 20, y = 1 + ((i * .37) % 1) * 7 + sin(t * 1.1 + i) * .6; add('ball', at(ID, ...from(HOME, r, y, s), t * 2 + i, t * 1.3 + i, i, .16, .02, .1), [0xf07a4a, 0xffd06a, 0x5cc79a][i % 3], { gloss: .2 }); });
  }

  /* ---- The show: which form it is, how it sits, and the light it gives off ---- */
  const T = () => now.calm ? CALM : SHOW, index = s => { let k = -1; const w = T(); const e = stop(); if (s >= e && s < SHOW.reveal) s = e - .01; FORMS.forEach(([n], i) => { if (s >= w[n]) k = i; }); return k; };
  const drive = curve([[0, 0], [0.3, .5], [2.38, .75], [4.32, .85], [6.17, 1], [7.44, 1], [7.84, .1], [8.71, .12], [8.99, .95], [10.69, 1], [11, .15], [11.58, .2], [11.81, 1], [14.29, 1.7], [14.53, .12], [15.38, .12], [15.5, 2], [17.34, 1.4], [18.6, 1.1], [19.1, .6], [19.94, .2]]);
  function toneAt(s) { const k = index(s), w = T(); if (k < 0) return [1, .8, .5, 0]; const a = linear(FORMS[max(0, k - 1)][2]), b = linear(FORMS[k][2]), q = ease(0, .7, s - w[FORMS[k][0]]), on = (now.calm ? .16 : .42) * ease(0, .8, s - w.egg) * (1 - (now.calm ? ease(CALM.reveal, CALM.plot, s) * .6 : ease(18.4, 19.2, s) * .85)); return [...mixp(a, b, q), on]; }
  function creature(s, c) {
    const k = index(s), w = T(); if (k < 0) return null; const [name, size, hex] = FORMS[k], a = s - w[name], next = FORMS[k + 1] ? w[FORMS[k + 1][0]] - s : 99, calm = now.calm, shape = name === 'shape';
    // It hops off the ground when it is hit, and floats for the rest
    const rise = calm ? .9 : k === 0 ? 1.9 * sin(ease(0, .9, a) * PI / 2) + .3 : [0, 1.5, 1.2, .9, .8, 1.0, 1.1][k], hover = calm ? 0 : sin(s * 2.1) * .12, p = from(FAR, 0, rise + hover, 0);
    const near = calm ? 0 : ease(.45, 0, next) * (next < .45 ? 1 : 0), pop = calm ? 0 : exp(-a * 5) * cos(a * 17) * (name === 'reveal' ? .5 : .38), jit = near * .07 + (shape && !calm ? ease(12.4, 14.4, s) * .06 : 0); let z = size * (1 + pop * -.9) * (1 + near * .12), wide = 1 + near * .25 + pop * .5;
    if (calm) z *= ease(-.2, .5, a); else if (a < .16) z *= max(.05, a / .16); if (shape && !calm) z *= mixn(.72, 1.18, ease(0, 2.9, a)); if (!calm && s > SHOW.hush && s < SHOW.reveal) z *= max(.02, 1 - ease(SHOW.hush, SHOW.hush + .3, s));
    const spin = calm ? 0 : k === 0 ? (1 - ease(0, 2.1, a)) * 16 : exp(-a * 3.5) * (name === 'reveal' && isGrand() ? -.6 : -7), face = calm ? FACING : atan2(c.eye[0] - p[0], c.eye[2] - p[2]), pull = s > w.chain ? ((s - w.chain) / .5) ** 2.4 * 13 : 0;
    const turn = now.wait === null ? 0 : ease(.1, 1.6, now.wait); if (turn && !calm) p[0] += sin(t * 60) * .07 * turn; p[0] += sin(s * 71) * jit; p[2] += cos(s * 63) * jit; p[1] += pull; const M = at(ID, ...p, 0, face + spin, 0, z * wide, z / wide, z * wide), tt = calm ? 1 : t;
    const glow = shape ? 1 : max(calm ? 0 : near, calm ? 0 : hold(1 - a / .3)); if (glow > .01) wash(shape ? 0x2a0f52 : name === 'reveal' && isGrand() ? gems()[0] : hex, shape ? .97 : glow, shape ? .1 : 1.1 * glow); if (turn) wash(0x2a0f52, .97 * turn, .1 + .25 * turn);
    let out = null, lit = 0; const sits = !calm && (name === 'cub' && s > SHOW.stall || name === 'half' && s > SHOW.stall2), rest = sits ? ease(0, .25, s - (name === 'cub' ? SHOW.stall : SHOW.stall2)) : 0;
    const last = shape || name === 'reveal' || name === 'half' && prize.id !== 'chandelelk'; if (last) z *= scale(prize) * (name === 'half' ? .72 : name === 'reveal' && isGrand() ? 1.15 : 1); const B = last ? at(ID, ...p, 0, face + spin, 0, z * wide, z / wide, z * wide) : M;
    if (name === 'egg') Forms.egg(M, { crack: calm ? .2 : ease(.8, 2.45, a), heat: calm ? .2 : ease(.6, 2.2, a) }, tt); else if (k < 4) Forms[name](M, { sit: rest }, tt); else if (name === 'half' && last) pose(B, prize, { young: 1, trait: '', walk: sits || calm ? 0 : 1, step: s * 1.5, squash: rest * .5, float: .6 }, tt); else if (name === 'half') Forms.half(M, {}, calm ? 1 : sits ? s * .35 : s * 1.5);
    else { lit = shape ? 0 : isGrand() ? 9 : a / (calm ? 1.4 : .8) * 9; out = pose(B, prize, { lit, ...(shape && { trait: '' }), float: 1, caught: shape ? 0 : calm ? 9 : a, proud: shape ? 0 : ease(.3, .8, a) * (1 - ease(18.5, 18.8, s)), shock: calm ? 0 : ease(18.65, 18.8, s), sway: calm ? 0 : sin(s * 1.6) * .06 }, tt); }
    wash(0, 0); if (out && !shape) { flames(out, lit, z); if (!calm && s > SHOW.chain - .3) chain(out.crown, 11 * ease(SHOW.chain - .3, SHOW.chain, s), 0); }
    if (last) z = size; if (name === 'reveal') Herd.aura(p, prize.tier, 1.4, tt, much); return { p, mid: [p[0], p[1] + [1, 1.5, 1.5, 1.7, 2.3, 2.6, 2.6][k] * z, p[2]], k, a, name, hex, out, lit, z, near };
  }
  // A lamp in front of the animal, so it is never a dark shape against its own light. The dragon's fire turns it blue
  const front = (it, c) => { const m = it.mid, v = m.map((x, i) => c.eye[i] - x), l = hypot(...v) || 1, d = l * .55, b = it.out && it.out.breath || 0, to = it.out && it.out.mouth; return m.map((x, i) => { const p = x + v[i] / l * d + (i === 1 ? l * .22 : 0); return b && to ? mixn(p, to[i] + v[i] / l * 1.5, b * .7) : p; }); };
  function lights(s, it, c) { // everything that shines around it. Never a flash of the whole screen: it moves, turns and grows instead.
    const m = it.mid, calm = now.calm, shown = it.name === 'reveal', big = shown && isGrand(), power = calm ? (shown ? .6 : .22) * ease(0, 1, it.a) : drive(s) * (big ? .34 : shown ? .6 : 1), hex = big ? gems()[2] : it.hex, back = (d) => { const v = [m[0] - c.eye[0], m[1] - c.eye[1], m[2] - c.eye[2]], l = hypot(...v); return m.map((x, i) => x + v[i] / l * d); }, b = back(3), z = it.k;
    dot(...b, 6 + z * 1.1, hex, .3 * power); dot(...b, 7 + z * 1.5 * min(1.4, power + .3), hex, .34 * power, 2, 0, calm ? 0 : s * .35); if (calm) return;
    if (z > 1) dot(...b, 10 + z * 1.3, [0xff5fa8, 0x9a6bff, 0x3fd0ff][z % 3], .24 * power, 2, 0, -s * .22 + 1);
    // Beams through the middle, one more pair with every form
    const beams = s > SHOW.hush && s < SHOW.reveal ? 0 : 1 + z; for (let i = 0; i < beams; i++) dot(...b, (9 + z * 1.6) * (.75 + rnd(i + 4) * .5), i % 2 ? 0xfff0c8 : hex, .3 * min(1.3, power), 5, 0, i * PI / beams + s * (i % 2 ? .5 : -.36), .07 + .02 * z);
    if (it.name === 'shape') for (let i = 0; i < 9; i++) { const on = ease(12 + i * .24, 12.3 + i * .24, s) * (s < SHOW.hush ? 1 : 1 - ease(SHOW.hush, SHOW.hush + .3, s)); if (on) dot(...m, 9 * on, i % 2 ? 0xffffff : 0xffc24a, .42 * on, 5, 0, i * 2.4 + s * .15, .03); }
    // A hush: one point of light, every spark hanging still
    const still = s > SHOW.hush ? min(s, SHOW.hush + .25) : s, hush = s > SHOW.hush && s < SHOW.reveal;
    if (hush) { const q = ease(SHOW.hush + .2, SHOW.reveal, s); dot(...m, .5 + sin(s * 20) * .04 - q * .15, 0xffffff, 1.6, 4, 0, s); dot(...m, 1.6 - q, 0xffe6b0, .8); }
    const swirl = big ? .5 : hush ? .9 : min(1.5, power), n = some((34 + z * 20) * min(1.2, .3 + swirl)), clock = s < SHOW.reveal ? still : s; // a rising whirl of sparks
    spray(n, 300, (g, u, v, i) => { const life = (u + clock * (.22 + v * .2)) % 1, tight = s > SHOW.reveal ? 1.25 : 1, w = g + clock * (1.2 + v * 1.4), r = (1.8 + v * 2.6 + z * .16) * tight * (1.15 - life * .5), y = life * (5 + z * .5) - .4, k = sin(life * PI) * (.07 + u * .07) * (1 + z * .06); if (k > .01) add('spark', at(ID, m[0] + cos(w) * r, max(.06, y), m[2] + sin(w) * r, 1.1, -w, 0, k * .4, k * 2, k * .4), (big ? gems() : [hex, 0xfff3c4, PARTY[i % 6]])[i % 3], { glow: big ? .9 : 1.6 }); if (i % 3 === 0) dot(m[0] + cos(w + .3) * r * 1.1, max(.06, y + .4), m[2] + sin(w + .3) * r * 1.1, .24, 0xfff3c4, .9 * max(0, sin(clock * 5 + i * 1.7)) * swirl, 4); });
    if (z > 2 && !hush) for (let i = 0; i < z - 1; i++) for (let j = 0; j < 12; j++) { const w = s * (2.6 + i * .3) + i * 2.1 - j * .075, r = 3 + i * .45, tilt = i * 1.1; dot(m[0] + cos(w) * r, max(.1, m[1] + sin(w) * r * sin(tilt) * .55 + sin(w * 2 + i) * .3), m[2] + sin(w) * r, .32 * (1 - j / 12), j ? hex : 0xffffff, .8 * (1 - j / 12) * min(1, power), 0); }
    // Every change throws a ring and a load of sparks
    for (const [i, n] of CHANGES.entries()) { const q = s - SHOW[n], last = n === 'reveal'; if (q <= 0 || q > 2.6) continue; if (q < .9) { const e = 1 - (1 - q / .9) ** 2; dot(...m, 1 + e * (7 + i * 1.6), big ? hex : 0xfff0d0, (big ? .1 : .7) * (1 - q / .9), 3); dot(...m, .5 + e * (4.5 + i), hex, (big ? .12 : .6) * (1 - q / .9), 3); } burst(q, last ? 2.4 : 1.3, last ? (big ? 130 : 210) : 60 + i * 22, 1000 + i * 700, m, last ? 13 : 6.5 + i * .8, last ? .3 : .2 + i * .015, big ? gems() : [hex, 0xffffff, 0xffd84d, PARTY[i]], 3); }
    if (s > SHOW.reveal) { petals(s - SHOW.reveal, 130, [m[0], .5, m[2]], 5.5, 5000); for (let i = 0; i < 3; i++) { const q = s - SHOW.reveal - .5 - i * .75; if (q > 0 && q < 1.5) { const f = from(m, [-6, 6, 0][i], 1.5 + i, [2, 3, 5][i]); burst(q, 1.5, 44, 7000 + i * 300, f, 4.5, .2, [PARTY[i], 0xffffff], 3); if (q < .7) dot(...f, .5 + q * 6, PARTY[i], .5 * (1 - q / .7), 3); } } }
  }
  function impact(s) { // the first moment of it: comic, loud and pink
    const n = from(FAR, A.end[0], A.end[1], -1.3), r = max(0, s - .22), a = s < .22 ? s * .3 : .066 + r; if (s > 1.8) return;
    if (r < .7) { dot(...n, .8 + r * 13, 0xffb3d4, .9 * (1 - r / .7), 3); dot(...n, .4 + r * 8, 0xffe08a, .8 * (1 - r / .7), 3); dot(...n, 3.4 * (1 - r) + (s < .22 ? s * 5 : 1), 0xffd9ea, .75 * (1 - r / .7), 4, 0, s * 2); dot(...from(n, 0, 0, 1), 6, 0xff8fc2, .5 * (1 - r / .7), 2, 0, s); }
    if (r < .8) { const o = 1 - ease(.15, .8, r); dot(...n, 2 + r * 5, 0xffffff, .95 * o); dot(...n, 5 + r * 6, 0xffe9a8, .8 * o, 2, 0, .3 + s * .5); for (let i = 0; i < 12; i++) { const g = i * .524 + rnd(i + 31) * .3, f = 1.2 + r * 3 + rnd(i + 41) * .8; add('spark', at(ID, ...from(n, cos(g) * f, sin(g) * f, .2), 0, FACING, PI / 2 - g + PI, .09 * o, (1 + rnd(i + 51)) * o, .09 * o), 0x1a0f22); if (i % 2) dot(...n, 4 + rnd(i) * 5, 0xffffff, .5 * o, 5, 0, g, .05); } }
    burst(a, 1.6, 120, 90, n, 9, .24, [0xff5fa8, 0xffd84d, 0xffffff, 0x24b7a6], 5); puffs(r, 1.3, 26, 130, [FAR[0], 1.2, FAR[2]], 3.4, 1.3, 0xffc4dd); petals(r, 90, [n[0], .8, n[2]], 4, 2600);
    for (let i = 0; i < some(18); i++) { const g = rnd(i + 77) * 6.28, far = (1 - exp(-r * 3)) * (2 + rnd(i + 5) * 3), y = 2 + rnd(i + 9) * 2 + r * 2 - r * r * 5; if (r && y > .1) add('ball', at(ID, FAR[0] + cos(g) * far, y, FAR[2] + sin(g) * far, r * 9, i, 0, .05, .3, .05), 0x8a3fb8, { gloss: .1 }); } // the hair comes off
  }
  function landing(s) {
    const a = s - SHOW.land; if (a <= 0) return; puffs(a, 1, 26, 500, [PLOT[0], .3, PLOT[2]], 3.4, .75, 0xd8b8d8); if (a < .7) dot(PLOT[0], 1.9, PLOT[2] + 1.5, .8 + a * 5, 0xffd9a0, .5 * (1 - a / .7), 3);
    petals(a, 90, [PLOT[0] - 2.6, .4, PLOT[2]], 2.6, 700); petals(a - .15, 90, [PLOT[0] + 2.6, .4, PLOT[2]], 2.6, 1300); burst(a, 1.2, 70, 1900, [PLOT[0], 1.4, PLOT[2] + .4], 5.5, .14, [0xffd84d, 0xffffff, 0xff8fc2]);
    for (let i = 0; i < 6; i++) { const q = a - .25 - i * .42, f = [[-5, 7.4, -8], [5.4, 8, -9], [.6, 9, -11], [-7, 8.6, -11], [7.6, 6.8, -8], [-2.4, 8.2, -9]][i], hex = PARTY[i]; if (q > -.4 && q < 0) dot(f[0], f[1] + q * 9, f[2], .3, 0xffe6b0, .9, 4); if (q > 0 && q < 1.6) { burst(q, 1.6, 52, 8000 + i * 300, f, 3.6, .2, [hex, hex, 0xffffff], 2.4); if (q < .6) dot(...f, .4 + q * 4.4, hex, .45 * (1 - q / .6), 3); } }
  }
  function onStand(lit, s = 99) { const w = SHOW, a = s - w.land, q = hold((s - w.drop) / (w.land - w.drop)), on = a > 0 && a < 5 ? 1 : 0; return { p: [PLOT[0], PLOT[1] + (1 - q * q) * 9, PLOT[2]], ry: -.24, size: .8, pose: { lit, caught: a > .6 ? a - .6 : 0, idle: now.calm ? 0 : ease(6, 7, a), proud: a > .6 ? 1 : 0, shock: a > 0 ? 1 - ease(.3, .7, a) : 1, squash: on * exp(-a * 5) * cos(a * 19), sway: on * sin(a * 8) * exp(-a * 1.4) * .32 + (now.calm ? 0 : sin(t * .9) * .02), float: a > 0 ? 0 : 1 } }; }

  /* ---- The big reveal: one unbroken shot down the range to the rarest animals ----
     Legendary and better don't come out of an egg. The show stops just after the hit while the camera swings up to the hunter's end, flies back down the range and
     settles on a closed crystal bud. The luck climbs a step on every beat, and with each step the animal inside grows, the crystals open and its colours come back.
     Then they snap shut, everything holds its breath, and it bursts out. now.grand is the seconds into it and now.rise how far the luck has climbed, 0 to 1. */
  const BEAT = 60 / 130, CUT = 1.1, THERE = 4.1, HUSH = SHOW.reveal - SHOW.hush, GEMS = { dragon: [0xff1690, 0xc41cf0, 0x5a30ff, 0x0f86ff, 0x05c3ea] };
  const isGrand = () => !now.calm && !!prize && prize.tier >= 4, power = () => prize.id === 'dragon' ? 4 : prize.tier - 3, gems = () => GEMS[prize.id] || [parseInt(Herd.TIERS[prize.tier].hex.slice(1), 16), 0xff5fa8, 0xffd84d, 0x7de8ff];
  // How long it lasts: whole bars of the tune, so the burst always lands on the drop. A rarer animal gets a longer flight and a longer climb
  const lasts = () => [4, 5, 5, 6][power() - 1] * WAIT + SHOW.reveal - CUT - 7 * WAIT, steps = () => Math.floor((lasts() - HUSH - THERE) / BEAT), opens = () => lasts() - HUSH - steps() * BEAT;
  const beatsIn = g => max(0, (g - opens()) / BEAT), risen = g => { const n = steps(), b = min(n, beatsIn(g)), k = Math.floor(b); return min(1, (k + ease(0, .55, b - k)) / n); };
  let known = false, swing = null; try { known = localStorage.getItem('slop-safari-grand') === 'yes'; } catch {}
  function bang() { now.grand = now.tune = null; now.rise = 1; now.s = SHOW.reveal - .001; now.hear('stomp'); if (!known) { known = true; try { localStorage.setItem('slop-safari-grand', 'yes'); } catch {} } }
  const far = curve([[0, 84], [.9, 84], [1.5, 79], [2.4, 52], [3.3, 25], [4.1, 14.5], [4.9, 12.6]]), up1 = curve([[0, 10], [1, 9.5], [1.9, 4.6], [2.8, 2], [3.6, 1.7], [4.6, 2.4]]);
  function grandCamera(g) {
    const L = lasts(), q = ease(THERE - .6, L, g), pull = ease(L - HUSH, L, g), a = -2.317 * q + sin(g * 1.5) * .035 * (1 - q), d = mixn(mixn(far(g), 10.6, ease(4.6, L - HUSH, g)), 7, pull), h = mixn(mixn(up1(g), 3.1, ease(4.4, L - HUSH, g)), 2.8, pull);
    const beat = g > opens() && g < L - HUSH ? exp(-((g - opens()) % BEAT) * 9) * (.35 + now.rise * .65) : 0, tense = pull * .05, c = { eye: from(FAR, sin(a) * d, h, -cos(a) * d), look: from(FAR, 0, mixn(2.2, level(SHOW.reveal) - .45, q), 0), wide: .42 + .1 * ease(1.2, 2.2, g) * (1 - ease(3, 4.4, g)), tall: .46 + .1 * ease(1.2, 2.2, g) * (1 - ease(3, 4.4, g)), roll: sin((g - 1.2) * 1.9) * .1 * ease(1.2, 1.8, g) * (1 - ease(3.4, 4.6, g)) };
    c.tall *= 1 - beat * .035; c.wide *= 1 - beat * .035; c.eye[1] += sin(g * 47) * tense; c.look[0] += sin(g * 39) * tense;
    return swing && g < 1.5 ? blend(swing, c, ease(0, 1.5, g)) : c;
  }
  // One crystal: where its foot is, which way it points, how tall and how thick
  function shard(p, way, h, w, hex, more) { const l = hypot(...way), Y = way.map(v => v / l), s = abs(Y[1]) > .95 ? [1, 0, 0] : [Y[2], 0, -Y[0]], m = hypot(...s), X = s.map(v => v / m), Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; const M = new Float32Array(16); for (let i = 0; i < 3; i++) { M[i] = X[i] * w; M[4 + i] = Y[i] * h / 2; M[8 + i] = Z[i] * w; M[12 + i] = p[i] + Y[i] * h / 2; } M[15] = 1; add('spark', M, hex, { gloss: 1, metal: .1, glow: .35, ...more }); }
  function grandShow(g, c) {
    const L = lasts(), G = gems(), P = power(), r = now.rise, k = min(steps() - 1, Math.floor(beatsIn(g))), since = (g - opens()) - k * BEAT, thump = g > opens() && g < L - HUSH ? exp(-since * 7) : 0, shut = ease(L - HUSH, L - HUSH + .22, g), hush = g > L - HUSH ? (g - L + HUSH) / HUSH : 0, near = ease(.8, 2, g);
    const big = scale(prize) * mixn(.24, 1, r) * (1 + thump * .1 * (r < 1 ? 1 : 0)), tall = kind(prize).tall * big, jit = hush * hush * .08, p = from(FAR, sin(g * 67) * jit, .25 + .65 * r, cos(g * 59) * jit), mid = [p[0], p[1] + tall * .5, p[2]], hex = G[0];
    // The animal itself: a dark shape at first, with its colours coming back as the number climbs
    const dark = max(1 - ease(.12, .95, r), shut), face = atan2(c.eye[0] - p[0], c.eye[2] - p[2]); if (g > .9) { if (dark > .01) wash(0x1a0a38, .98 * dark, .06 + .2 * thump); const out = pose(at(ID, ...p, 0, mixn(FACING, face, r > 0 ? 1 : 0) + (1 - r) * sin(g) * .3, 0, big), prize, { lit: r * 9 * (1 - shut), trait: r < .5 ? '' : prize.trait, float: .6, proud: r * .6 * (1 - shut), sway: sin(g * 1.6) * .06, shock: thump * .25 }, t); wash(0, 0); if (r > .5 && !shut) flames(out, r * 9, big); }
    // The bud round it opens like a flower, then snaps shut
    const open = r * (1 - shut) + thump * .05, H = max(2.6, tall * 1.25 + 1), R = .55 + tall * .27, n = 9; for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) { const w = (i + ring * .5) / n * 2 * PI + g * .12 * (1 - r), lean = mixn(-.2 - ring * .02, 1.15 + ring * .3, open), rr = R * (1 + ring * .3) * mixn(1, 1.5, open), h = H * (ring ? .62 : 1) * mixn(1, .62, open), hot = .25 + thump * .5 + hush * 1.1; shard([FAR[0] + cos(w) * rr + sin(g * 61 + i) * jit, FAR[1], FAR[2] + sin(w) * rr], [cos(w) * lean, 1, sin(w) * lean], h, (.34 + tall * .075) * (ring ? .8 : 1), G[(i + ring) % G.length], { glow: hot }); }
    // Light inside it, a ring on the ground for every step, and sparks drawn in from all round
    const v = mid.map((x, i) => x - c.eye[i]), l = hypot(...v), back = mid.map((x, i) => x + v[i] / l * 3.5), on = .25 + r * .75 - shut * .55; dot(...back, 5 + 9 * r, hex, .45 * on * near, 0); dot(...back, 9 + 9 * r, G[2 % G.length], .5 * on * near, 2, 0, g * .3); if (P > 1) dot(...back, 12 + 8 * r, G[1], .32 * on, 2, 0, -g * .2);
    if (g < THERE + .6) dot(...mid, mixn(9, 3, ease(1, 4, g)), hex, .8 * near * (1 - ease(3.4, 4.7, g)), 4, 0, g * .6);
    for (let j = 0; j < 3; j++) { const q = since + j * BEAT; if (k - j >= 0 && r > 0 && q < 1.2) add('ring', at(ID, FAR[0], .08 + j * .02, FAR[2], 0, 0, 0, 1.5 + q * (5 + r * 7), 1.4, 1.5 + q * (5 + r * 7)), G[(k - j) % G.length], { glow: 1.5 * (1 - q / 1.2) }); }
    spray(some(40 + P * 16), 410, (w, u, z, i) => { const f = 1 - (u + g * (.35 + r * .5)) % 1, rr = (hush ? .4 + f * 3 * (1 - hush) : 1 + f * 7), y = z * (3 + r * 5) * (.4 + f * .6) + .2, a = w + g * (1 + z); add('spark', at(ID, FAR[0] + cos(a) * rr, y, FAR[2] + sin(a) * rr, 1.2, -a, 0, .045, .24 + r * .2, .045), G[i % G.length], { glow: 1.7 * sin(f * PI) }); });
    if (hush) { dot(...mid, .8 + hush * 2.2, 0xffffff, .5 + hush * .6, 4, 0, g * 1.5); for (let i = 0; i < 7; i++) dot(...mid, (3 + 6 * hush) * (.7 + rnd(i) * .5), G[i % G.length], .5 * hush, 5, 0, i * .9 + g * .4, .035); }
    // Crystals shoot up out of the ground either side, racing the camera down the range
    if (g < THERE + .8) for (let i = 0; i < 15; i++) for (const e of [1, -1]) { const z = 78 - i * 5.1, q = z - far(g) + 30, a = hold(q / 9), pop = a <= 0 ? 0 : 1 - exp(-a * 5) * cos(a * 9); if (pop > .01 && q < 34) for (let j = 0; j < 3; j++) shard(from(FAR, e * (3.6 + j * .75 + rnd(i * 3 + j) * .7), -.1, -z + j * .7), [e * (.15 + j * .28), 1, rnd(i + j * 7) * .5 - .25], (2.6 - j * .55 + rnd(i * 5 + j)) * pop, .3 - j * .05, G[(i + j) % G.length], { glow: .5 + .8 * exp(-a * 3) }); }
  }
  // The burst. Light, size and flying crystal, never a flash of the whole screen
  function boom(s) {
    const q = s - SHOW.reveal; if (q <= 0 || q > 3.6 || !isGrand()) return; const G = gems(), P = power(), fade = 1 - ease(2.7, 3.5, q), m = from(FAR, 0, 3.4, 0);
    for (let i = 0, n = some(18 + P * 14); i < n; i++) { const w = i * 2.4, u = rnd(i + 900), v = rnd(i + 930), k = 1 - exp(-q * 2.4), rr = 1 + k * (6 + u * 9), y = 2 + v * 3 + (4 + v * 7) * q - 6.5 * q * q; if (y > -.6) { const z = (.8 + u * 1.5) * (1 - ease(1.4, 2.4, q)); if (z > .02) { const a = q * (5 + u * 6) + i; shard([FAR[0] + cos(w) * rr, y, FAR[2] + sin(w) * rr], [cos(w) * cos(a), sin(a), sin(w) * cos(a)], z, .13 + u * .16, G[i % G.length], { glow: .7 }); } } }
    // Rings of crystal burst out of the ground, one after another, then sink
    for (let j = 0; j < 1 + P; j++) { const b = q - j * .16; if (b <= 0) continue; const n = 12 + j * 5, rr = 4.2 + j * 2.1, pop = (1 - exp(-b * 9) * cos(b * 15)) * (1 - ease(2.2, 3, q)); for (let i = 0; i < n; i++) { const w = (i + j * .5) / n * 2 * PI, cam = .5 + .5 * cos(w - atan2(-cos(-2.9), sin(-2.9))), h = (1.2 + rnd(i + j * 20) * 1.3 + j * .35) * pop * mixn(1, .45, cam); if (h > .03) shard([FAR[0] + cos(w) * rr, -.1, FAR[2] + sin(w) * rr], [cos(w) * .55, 1, sin(w) * .55], h, .2 + rnd(i) * .12, G[(i + j) % G.length], { glow: .35 + 1.2 * exp(-b * 3) }); } }
    for (let j = 0; j < 2 + P; j++) { const b = q - [0, .12, .3, 1.25, 1.45, 1.65][j]; if (b > 0 && b < 1.3) { const f = 1 - (1 - b / 1.3) ** 2; add('ring', at(ID, FAR[0], .1 + j * .05, FAR[2], 0, 0, 0, 1 + f * (15 + P * 3), 1.6, 1 + f * (15 + P * 3)), G[j % G.length], { glow: 1.8 * (1 - b / 1.3) }); dot(...m, 1 + f * (9 + P * 2), G[(j + 1) % G.length], .1 * (1 - b / 1.3), 3); } }
    for (let i = 0; i < 4 + P * 2; i++) dot(...m, (15 + P * 3) * ease(0, .35, q) * (.7 + rnd(i + 3) * .5), G[i % G.length], .2 * fade, 5, 0, i * PI / (4 + P * 2) + q * (i % 2 ? .3 : -.22), .05);
    // Fountains either side, and a slow fall of glitter
    for (let i = 0; i < 1 + P; i++) { const b = q - .35 - i * .33, e = i % 2 ? 1 : -1; if (b > 0 && b < 1.7) burst(b, 1.7, 40, 12000 + i * 300, from(FAR, e * (4.5 + i * .6), 1, 2.5), 7 + P, .24, [G[i % G.length], G[(i + 1) % G.length], G[(i + 2) % G.length]], 6); }
    spray(some(30 * P), 640, (w, u, v, i) => { const b = q - u * .8; if (b < 0) return; const rr = 2 + v * 8, y = 9.5 - b * (1.6 + u * 1.5) + sin(b * 3 + i) * .2; if (y > .1) dot(FAR[0] + cos(w + b * .3) * rr, y, FAR[2] + sin(w + b * .3) * rr, .2, G[i % G.length], fade * max(0, sin(b * 6 + i)), 4); });
  }

  /* ---- One picture ---- */
  // The canvas fills the whole window and the panels lie on top of it. room says which part of the window is free, and every picture is framed for that part.
  const room = { x: 0, y: 0, w: 1, h: 1, W: 1, H: 1 };
  const picture = c => Clay.draw({ ...c, fov: 2 * atan(Math.tan(c.fov / 2) * room.H / room.h), shift: [(room.x * 2 + room.w) / room.W - 1, 1 - (room.y * 2 + room.h) / room.H] });
  // Between shots: the island, with the newest catch on its stand and the hunter beside it
  function paintIsland(w, h, dt) {
    Clay.begin(); wash(0, 0); hunterAt(0, dt); const tt = now.calm ? 1 : t;
    picture(Island.paint({ t: tt, dt, wide: w / h, over: room.y / room.h, much, calm: now.calm, soft: Clay.soft, hunter: M => Cast.hunter(M, P, tt), prize: now.trophy ? prize : null, stand: (M, k) => { const out = pose(at(M, 0, 0, 0, 0, 0, 0, k * scale(prize)), prize, { lit: 9, idle: now.calm ? 0 : 1, proud: 1 }, tt); flames(out, 9, k); Herd.aura([M[9], M[10], M[11]], prize.tier, k, tt, much * .5); return out; } }));
  }
  function paintZoo(w, h, dt) {
    Clay.begin(); wash(0, 0); const c = Zoo.paint(clock(), dt, { calm: now.calm, soft: Clay.soft, much, wide: w / h }); picture(c);
    const f = norm(c.look.map((v, i) => v - c.eye[i])), rl = hypot(f[0], f[2]) || 1, R = [-f[2] / rl, 0, f[0] / rl], U = [-f[1] * R[2], f[0] * R[2] - f[2] * R[0], f[1] * R[0]], dd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], T = Math.tan(c.fov / 2);
    now.tags = Zoo.tags().map(({ p, catch: got }) => { const v = p.map((q, i) => q - c.eye[i]), d = dd(v, f); return d > .5 && { x: .5 + dd(v, R) / d / T / (w / h) / 2, y: .5 - dd(v, U) / d / T / 2, d, got }; }).filter(Boolean);
  }
  const norm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
  function paint(w, h, dt) {
    const ph = now.phase, s = now.s, show = showing(), W = T(), calm = now.calm; Clay.begin(); wash(0, 0);
    const home = !show || s >= (calm ? CALM.plot : SHOW.drop), shot = show && home, past = ph === 'miss' ? s : 0, ball = ph === 'fly' ? path(flown(s)) : past && !calm ? from(path(1), A.end[0] * past * 2, 0, past * 24 + 1.2) : [0, 0, 0];
    const c = ph === 'aim' ? aimCamera(s) : ph === 'fly' ? flyCamera(s, ball) : ph === 'miss' ? calm ? aimCamera(9) : besideIt(.6 + s * .4) : show ? now.grand !== null ? grandCamera(now.grand) : showCamera(s) : resting(); if (now.grand === null) swing = c;
    const M = hunterAt(s, dt); if (home && now.scope < .45 && (ph === 'idle' || shot || ph === 'aim' || ph === 'fly' && s < .95)) Cast.hunter(M, P, calm ? 1 : t);
    const gone = had && ph === 'aim' && s < .15, stood = ph === 'idle' ? now.trophy : shot || gone, night = ph === 'idle' ? now.trophy ? 1 : 0 : show ? calm ? ease(0, CALM.reveal, s) : now.grand !== null ? mixn(ease(.4, 2.6, s) * .62, 1, ease(.2, 2, now.grand)) : ease(.4, 2.6, s) * .62 + ease(3, 13, s) * .38 : max(had && !calm ? 1 - ease(.1, 1.2, ph === 'aim' ? s : 9) : 0, omen()); let out = null, it = null, lit = 9;
    if (stood) { const e = onStand(9, shot && !calm ? s : 99); const k = e.size * scale(prize); out = pose(at(ID, ...e.p, 0, e.ry, 0, k), prize, e.pose, calm ? 1 : t); flames(out, 9, e.size); Herd.aura(e.p, prize.tier, 1, calm ? 1 : t, much * .6); if (shot && !calm && s < 21) chain(out.crown, 12, max(0, s - 20) ** 2 * 26); }
    if (had && ph === 'aim' && !calm) puffs(s - .15, .8, 26, 40, [PLOT[0], .9, PLOT[2]], 2.6, 1.1, 0xf3dcc8);
    if (ph === 'aim' || ph === 'fly' || ph === 'miss' || show && s < .22 && !calm) { // the mystery, wandering about until it notices
      const go = ph === 'aim', seen = ph === 'fly' ? ease(NEAR, NEAR + .25, s) : 1, duck = ph === 'miss' && !calm ? ease(0, .08, s) * (1 - ease(.35, .6, s)) : 0, wiggle = ph === 'miss' && !calm ? ease(.5, .7, s) : 0, hit = show ? 1 : 0;
      if (go ? s > .7 : ph !== 'fly' || s > 1.9) herd(s, !go);
      if (!go && (ph !== 'fly' || s > 1.9)) { const k = kind(quarry).size * quarry.size, hop = now.gone && !calm && !show ? -1.1 * quarry.tall * (ph === 'fly' ? ease(NEAR, NEAR + .3, s) : 1) : wiggle * abs(sin(t * 8)) * .5; pose(at(ID, ...from(FAR, 0, hop, hit * .3), hit * .25, FACING + PI * wiggle * .12 * sin(t * 4), wiggle * sin(t * 8) * .16, k), { ...quarry, trait: '' }, { shock: seen * (1 - wiggle), squash: hit ? 1 : duck * 1.6, proud: wiggle, sway: wiggle * sin(t * 8) * .3 }, calm ? 1 : show ? 0 : t); Herd.aura(from(FAR, 0, 0, 0), quarry.tier, quarry.tall / 3, calm ? 1 : t, much); }
    }
    if (!show || s < .22 || now.grand !== null) props(s); if (ph === 'fly') flight(s, ball); if (past && !calm && past < 1.2) flight(s, ball, true);
    if (now.grand !== null) grandShow(now.grand, c); else if (show && !home) { it = creature(s, c); if (it) { lights(s, it, c); out = it.out; lit = it.lit; } if (!calm) { impact(s); boom(s); } } if (shot && !calm) landing(s); if (!calm) flies(night);
    const tall = max(c.tall, c.wide / (w / h)), glow = out ? hold(lit / 9) : 0, focus = show && !home ? from(FAR, 0, 1.5, 0) : ph === 'fly' && s < NEAR ? ball : ph === 'fly' || ph === 'miss' || now.scope > .5 ? from(FAR, 0, 1, 0) : [0, 1, 0], fire = show && !home;
    // The biggest animals need more room: the camera eases back as they burst out, so horns, wings and fire all fit
    if (fire && !calm && s > SHOW.reveal && isGrand()) { const q = ease(SHOW.reveal, SHOW.reveal + .7, s) * (1 - ease(18.4, 19.1, s)), slim = hold((1.2 - w / h) / .6), near = ease(SHOW.reveal, SHOW.reveal + .28, s) * (1 - ease(SHOW.reveal + .7, SHOW.reveal + 1.5, s)), k = (1 + mixn(.14, -.14, slim) * q) * (1 - .34 * near); c.eye = c.eye.map((x, i) => c.look[i] + (x - c.look[i]) * k); c.eye[1] = mixn(c.eye[1], .9, q); c.look[1] += .45 * q; const fx = c.look[0] - c.eye[0], fz = c.look[2] - c.eye[2], fl = Math.hypot(fx, fz) || 1, pan = mixn(.7, 1.3, slim) * ease(SHOW.reveal + .6, SHOW.reveal + 1.3, s) * (1 - ease(18.2, 19.1, s)); c.look[0] -= fz / fl * pan; c.look[2] += fx / fl * pan; }
    // The roar: its fire lights the floor blue, and its weight rocks the camera
    if (out && out.breath > .01 && out.lands) { const b = out.breath, g = out.lands; dot(g[0], .12, g[2], 5 + b * 3, 0x1f7dff, .55 * b, 0); dot(g[0], .1, g[2], 2.2 + b, 0x9fe4ff, .4 * b, 0); }
    if (out && out.kick && fire && !calm) { const j = out.kick * .16; c.eye = c.eye.map((x, i) => x + sin(s * [31, 37, 29][i] + i) * j); c.look = c.look.map((x, i) => x + sin(s * [27, 33, 35][i] + i * 2) * j * .6); }
    picture({ eye: c.eye, look: c.look, fov: 2 * atan(tall), roll: c.roll || 0, time: calm ? 1 : t, night: night * .94, blaze: show ? calm ? .3 : ease(SHOW.reveal, 16.2, s) * (1 - ease(20, 23, s) * .7) * (fire && isGrand() ? .12 * (1 - .8 * (out && out.breath || 0)) : 1) : .3, focus, reach: fire ? 11 : 11, lamp: now.grand !== null ? from(FAR, 0, 2, 0) : fire && it && it.lit && !calm ? front(it, c) : fire && it ? it.name === 'shape' ? it.mid : out ? out.lamp : it.mid : out ? out.lamp : [0, 0, 0], lampColour: now.grand !== null ? linear(gems()[0]) : fire && it && !it.lit ? linear(it.hex) : fire && it && !calm ? mixp([1, .93, .82], linear(0x2f8dff), it.out && it.out.breath || 0) : undefined, lampPower: now.grand !== null ? .6 + now.rise * 2.4 : fire && it ? it.lit ? calm ? glow * 3.6 : (1.1 + (it.out && it.out.breath || 0) * 1.6) * (1 + (hypot(...it.mid.map((x, i) => x - c.eye[i])) * .6) ** 2 * .16) : calm ? 1 : 1.4 + min(1.4, drive(s)) * 1.8 : glow * 3.2, bloom: fire ? s > SHOW.reveal && isGrand() ? .34 : .55 : .45, haze: ph === 'aim' ? mixn(1, .15, max(now.scope, ease(AIM.ready, AIM.ready + .9, s))) : 1, tone: now.grand !== null ? [...linear(gems()[1]), .12 + .3 * ease(1, 4, now.grand)] : fire ? s > SHOW.reveal && isGrand() ? [...mixp(linear(gems()[2]), linear(0x0b1450), out && out.breath || 0), .3 + .38 * (out && out.breath || 0)] : toneAt(s) : undefined });
    // Where things are on the screen, so the page can point at them: the rarest one out there, and whatever is under the crosshair
    const spot = p => { const v = p.map((q, i) => q - c.eye[i]), f = c.look.map((q, i) => q - c.eye[i]), l = hypot(...f), F = f.map(q => q / l), rl = hypot(F[0], F[2]), R = [-F[2] / rl, 0, F[0] / rl], U = [-F[1] * R[2], F[0] * R[2] - F[2] * R[0], F[1] * R[0]], dd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], d = dd(v, F); return [.5 + dd(v, R) / d / tall / (w / h) / 2, .5 - dd(v, U) / d / tall / 2, 1.9 / d / tall / 2]; };
    now.mark = now.over = null; if (ph === 'aim' && s > AIM.ready - .2) { const tt = clock(), top = Luck.field.all.reduce((a, b) => Luck.there(b, tt) && !Luck.leaving(b, tt) && (!a || b.p > a.p) ? b : a, null), p = top && Luck.where(top, tt), n = Luck.near(A.x + A.sx, A.y + A.sy, tt); if (top) { now.mark = spot(from(FAR, p.x, high(top) * .5, p.z)); now.mark.tier = top.tier; } if (now.scope > .6 && n.q < 1.25) now.over = n.c; if (now.over !== locked) { locked = now.over; if (locked) now.hear('lock', locked.tier); } } now.tag = show && s < .8 ? spot(from(FAR, A.end[0], A.end[1] - .5, .3)) : null; now.zone = ph === 'fly' && s > .8 && s < NEAR ? zone(6.3 + flown(s) * (RANGE - 6.3))[0] : '';
  }

  const CUES = { fly: [[.5, 'whoosh'], ...HOOPS.map(([, s], i) => [s, 'hoop', i]), [SWIVEL, 'swivel'], [2.9, 'flap'], [NEAR + .05, 'gasp']], miss: [[.02, 'miss'], [.6, 'tease']],
    show: [[0, 'hit'], [.07, 'tick'], [.3, 'egg'], [1.09, 'crack', 0], [1.55, 'crack', 1], [2.02, 'crack', 2], [SHOW.legs, 'form', 1], [SHOW.blob, 'form', 2], [SHOW.cub, 'form', 3], [SHOW.stall, 'stall'], [SHOW.half, 'form', 4], [SHOW.stall2, 'stall'], [SHOW.shape, 'form', 5], [SHOW.hush, 'hush'], [SHOW.reveal, 'reveal'], [18.4, 'rattle'], [SHOW.land, 'thud'], [19.7, 'party']] };
  const SOFT = { fly: [], miss: [[.02, 'miss']], show: [[CALM.egg, 'ting', 0], [CALM.legs, 'ting', 1], [CALM.blob, 'ting', 2], [CALM.cub, 'ting', 3], [CALM.half, 'ting', 4], [CALM.shape, 'ting', 5], [CALM.reveal, 'softly']] };
  function begin() { now.s = CUT; now.grand = 0; now.rise = 0; now.tune = SHOW.reveal - lasts(); now.hear('whoosh'); }
  const ALONG = [[1.35, 'swivel'], [1.7, 'hoop', 0], [2.15, 'hoop', 1], [2.6, 'hoop', 2], [3.05, 'hoop', 3], [3.6, 'omen']];
  function soar(adv) {
    const was = now.grand, g = now.grand += adv, L = lasts(), O = opens(); now.tune = SHOW.reveal - L + g; for (const [at, name, i] of ALONG) if (was < at && g >= at) now.hear(name, i); now.rise = risen(g);
    for (let k = 0; k < steps(); k++) { const at = O + k * BEAT; if (was < at && g >= at) { now.hear('tick', (k + 1) / steps()); if (k % 4 === 0) now.hear('stomp'); } } if (was < L - HUSH && g >= L - HUSH) now.hear('hush'); if (g >= L) bang();
  }
  function step(dt, gap) {
    const ph = now.phase; let was = now.s; if (ph === 'idle') return void (t += dt); const slowed = ph === 'fly' ? .55 : 1; t += dt * slowed; const adv = now.calm ? min(gap, .2) : dt; if (!now.calm) { if (ph === 'aim') Luck.turn(t); else Luck.pause(dt * slowed); }
    // The fake-out. The plain animal is out and named, then everything stops, it goes dark, and the egg carries on as if nothing had happened
    if (ph === 'show' && truth) { const at = T().reveal + PEEK; if (now.wait === null && now.s + adv >= at) { now.s = at; now.wait = 0; now.hear('stall'); } if (now.wait !== null) { const w = now.wait; now.wait += adv; if (w < .5 && now.wait >= .5) now.hear('omen'); now.tune = SHOW.hush + w * .4; if (now.wait >= WAIT) { own(); if (isGrand()) begin(); else now.s = (now.calm ? CALM.cub : STOPS[now.turned.tier]) - .001; now.hear('stomp'); } return; } }
    if (now.grand !== null) return void soar(adv); if (ph === 'show' && !truth && isGrand() && now.s < CUT && now.s + adv >= CUT) return void begin();
    now.s += adv; if (ph === 'show' && was < stop() && now.s >= stop()) { now.s = SHOW.hush + now.s - stop(); was = SHOW.hush - .001; } if (ph !== 'aim' && !(now.calm && ph === 'miss')) now.scope = 0;
    if (ph === 'aim') { const a = landed(), b = a - adv; const D = !now.calm && Luck.field.star && Luck.field.star.id === 'dragon', pre = D ? -3.19 : -2.4, hit = D ? -1.57 : 0; if (a > pre && b <= pre) { now.hear('omen', D ? 1.6 : undefined); now.hear('grand', 2); } if (a > hit && b <= hit) { if (D) now.hear('blaze', .45); now.hear('grand', Luck.field.star.tier); now.hear('stomp'); now.hear('call', voice(Luck.field.star)); } if (a > .8 && !now.calm) { const c = Luck.field.star, foot = t => Math.floor(Luck.where(c, t).step / (kind(c).size * c.size) / PI), t = clock(); if (foot(t) !== foot(t - adv)) now.hear('step', c.tier); } now.omen = a > -2.4 && a < 5; aiming(adv); return; } for (const [at, name, i] of (now.calm ? SOFT : CUES)[ph]) if ((was < at || !was && !at) && now.s >= at) now.hear(name, i); if (ph === 'show') { const at = (now.calm ? CALM.reveal : SHOW.reveal) + .92; if (prize.id === 'dragon' && was < at - .07 && now.s >= at - .07) now.hear(now.calm ? 'ember' : 'blaze'); if (was < at && now.s >= at) { now.hear('grand', prize.tier); now.hear('call', voice(prize)); if (prize.shiny) now.hear('shine'); if (prize.bulk) now.hear('size', prize.bulk); } if (prize.fresh && was < at + .92 && now.s >= at + .92) now.hear('fresh'); }
    if (ph === 'fly' && now.s >= FLY) go(now.missed ? 'miss' : 'show'); else if (ph === 'miss' && now.s > MISS) aimAgain(AIM.ready); else if (ph === 'show' && now.s >= T().end) { now.trophy = true; go('idle'); }
  }
  return { voice, room,
    now, isGrand, stop, STOPS, SHOW, CALM, AIM, FORMS, FLY, index, load, visit, shut, press, release, unscope, nudge, key,
    start(canvas) {
      up = false; drawn = ''; if (!Clay.start(canvas)) return false; if (!prize && Luck.zoo.all.length) { prize = now.prize = Luck.zoo.all[Luck.zoo.all.length - 1]; now.trophy = true; } Cast.land(); Zoo.land(); window.Island?.land(); let was = null; try { was = localStorage.getItem(KEY); } catch {}
      // A first guess: what worked last time, or a light picture where there is no graphics card, or a middling one on a phone
      const touch = matchMedia('(hover: none) and (pointer: coarse)').matches; settle(was === null ? Clay.soft ? 5 : touch ? 2 : 0 : Clay.soft ? max(3, +was || 0) : +was || 0); if (was === null && touch) pace.wait = 3000; forget(); return true;
    },
    // 1 when the scene can be drawn, 0 while it is being prepared, -1 when it can't be
    ready() { if (up) return 1; const r = Clay.ready(); up = r === 1; return r; }, forget,
    get known() { return known; }, skip() { if (!showing()) return; if (now.grand !== null) return bang(); own(); const to = now.calm ? CALM.plot : SHOW.drop; if (now.s < to) { now.s = to; now.hear('skip'); } },
    calm(on) { own(); now.calm = on; if (now.phase !== 'idle') { if (showing()) now.trophy = true; go('idle'); } now.scope = 0; now.veil = 0; drawn = ''; },
    get prize() { return prize; },
    home() { if (now.phase === 'aim' || now.phase === 'miss') { now.scope = 0; go('idle'); } }, // puts the rifle down
    send(tier) { if (!now.calm && now.phase === 'aim') Luck.send(tier, t); else Luck.send(tier); }, // someone this rare is the next to come out
    frame(ms) {
      const { w, h, W: ww, H: wh } = room; if (w < 2 || h < 2 || !up) return; const playing = now.phase !== 'idle'; judge(ms, playing); const gap = (ms - before) / 1000; if (gap < (now.calm ? playing ? now.phase === 'aim' ? 0 : .05 : .3 : playing || now.zoo ? 0 : .031)) return;
      before = ms; const dt = min(gap, .05); if (!now.hold) for (let left = min(gap, 1); left > .0005; left -= .05) step(min(left, .05), min(left, .05));
      const S = now.s; now.veil = now.calm && showing() ? max(ease(-.1, .3, S) * (1 - ease(.55, 1.2, S)), ease(CALM.plot - .7, CALM.plot, S) * (1 - ease(CALM.plot + .1, CALM.plot + .8, S))) : 0;
      const lv = LEVELS[now.sharp ? 0 : now.calm && !playing ? min(3, pace.level) : pace.level], full = min(devicePixelRatio || 1, 1.5), d = max(full * lv.share, min(full, 300 / ww)), W = Math.round(ww * d), H = Math.round(wh * d), island = !playing && !now.zoo && !!window.Island, k = `${W} ${H} ${room.x} ${room.y} ${w} ${h} ${island && Island.key} ${now.mood} ${now.trophy} ${prize && prize.seed} ${now.zoo && Zoo.at + ' ' + (Zoo.seen || 0)}`; if (now.calm && !playing && k === drawn) return; drawn = playing ? '' : k; Clay.quality(lv); Clay.size(W, H); (now.zoo ? paintZoo : island ? paintIsland : paint)(w, h, dt);
    },
    get sparks() { return much; }, get level() { return pace.level; },
  };
})();
