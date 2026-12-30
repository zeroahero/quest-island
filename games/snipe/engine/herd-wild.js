// The wild family: real animals in our own clay, from a mole you meet all the time to showpieces that glow. Loaded after herd.js.
// Every movement is worked out from the time and the distance walked, so nothing is remembered between frames.
//   act    moves the whole animal: hops, dives, flips. It gives back one shared list, so it makes no garbage.
//   shape  draws it, reading now.prop, whatever act wanted to pass on.
// idle and shock are amounts, 0 to 1. caught is seconds since the reveal; each victory moment plays, rests, and plays again.
(() => {
  const { now, put, ball, tube, both, cycle, trunk, leg, head, eyes, smile, dot, at, point, ID, hold, mixn, rnd, blend, hue, TAU, SHINY, SOFT, MID, INK, WHITE, PINK } = Herd.kit;
  const { sin, cos, PI, max, min, abs, floor } = Math;

  /* ---- Timing ---- */
  const ease = (a, b, x) => { const q = hold((x - a) / (b - a)); return q * q * (3 - 2 * q); };
  const bump = (a, d, x) => { const q = (x - a) / d; return q > 0 && q < 1 ? sin(q * PI) : 0; };
  const span = (a, b, x, soft = .25) => ease(a, a + soft, x) * (1 - ease(b - soft, b, x));
  // Seconds into the victory moment; -9 when there isn't one, or long after
  const won = (every = 7) => now.caught > 0 && now.caught < every * 6 ? now.caught % every : -9;
  // One jump at second a, d long and h high: a crouch first, a stretch on the way, a squash on landing
  const J = { y: 0, sq: 0, q: 0 }, J2 = { y: 0, sq: 0, q: 0 }; // J2 is for a second jump in the same moment
  function jump(x, a, d, h, J_ = J) { const J = J_; const q = hold((x - a) / d); J.q = q; J.y = 4 * q * (1 - q) * h; J.sq = bump(a - .34, .4, x) * 1.1 - (q > 0 && q < 1 ? abs(cos(q * PI)) * .7 : 0) + bump(a + d - .04, .3, x) * 1.2; return J; }
  // Hopping along: the feet really stay put on the ground, and the body makes up the distance in the air
  const HOP = { y: 0, q: 0, air: 0, fwd: 0, sq: 0, p: 0, lag: 0 };
  function hop(L, ground, h) {
    const p = cycle(L), air = p > ground, q = air ? (p - ground) / (1 - ground) : 0, g = p / ground, w = now.walk; HOP.p = p; HOP.q = q; HOP.air = air ? sin(q * PI) * w : 0; HOP.y = 4 * q * (1 - q) * h * w;
    HOP.fwd = (air ? L * ground * (q - .5) : L * (ground / 2 - p)) * w; HOP.sq = (air ? -.6 * cos(q * PI) ** 2 * sin(min(1, q * 6, (1 - q) * 6) * PI / 2) : sin(g * PI) * .9) * w; HOP.lag = air ? cos(q * PI) * sin(min(1, q * 4, (1 - q) * 4) * PI / 2) * w : 0; return HOP;
  }
  const out = [0, 0, 0, 0, 0, 0, 0], move = (lift = 0, pitch = 0, turn = 0, roll = 0, squash = 0, prop = 0, fwd = 0) => { out[0] = lift; out[1] = pitch; out[2] = turn; out[3] = roll; out[4] = hold(squash, -1, 1.15); out[5] = prop; out[6] = fwd; return out; };

  /* ---- Parts ---- */
  // Small shiny black eyes that blink
  const bead = (H, x, y, z, r, k = 0) => both(e => {
    const b = 1 - max(k, (now.t * .29 + (now.K * 5) % 1) % 1 > .96 ? .9 : 0), R = r * (1 + now.shock * .35), Y = R * max(.12, b); ball(H, e * x, y, z, R, Y, R * .7, INK, SHINY);
    if (!now.low && b > .5) { put('bead', H, e * x + R * .32, y + Y * .42, z + R * .55, 0, 0, 0, R * .32, R * .32, R * .2, 0xffffff, { glow: 1 }); }
  });
  const arm = (R, x, y, z, hx, hy, hz, r, r1, c, drop = .15, l = SOFT) => tube(R, [[x, y, z], [mixn(x, hx, .4) + (x < 0 ? -1 : 1) * drop * .7, mixn(y, hy, .4) - drop, mixn(z, hz, .4)], [mixn(x, hx, .8) + (x < 0 ? -1 : 1) * drop * .4, mixn(y, hy, .8) - drop * .5, mixn(z, hz, .8)], [hx, hy, hz]], r, r1, c, l);
  // Four legs, front left, front right, back left, back right; when says when each one steps
  const PROWL = [.75, .25, .5, 0], TROT = [0, .5, .5, 0];
  const HIP = [0, 0, 0], cuff = [[0, 0, 0], [0, 0, 0]];
  function quad(R, x, yf, zf, yb, zb, wide, c, o, when, foot) { for (let i = 0; i < 4; i++) { const e = i % 2 ? 1 : -1, f = i < 2, z = f ? zf : zb; HIP[0] = e * x; HIP[1] = f ? yf : yb; HIP[2] = z; const F = leg(R, HIP, [e * x * wide, (o.y ?? .12) + (f ? o.up || 0 : 0), z + (f ? o.front || 0 : 0)], when[i], c, o); if (foot) foot(F, e, f ? 1 : -1, cycle(o.L, when[i])); } }
  // A band round the leg just drawn, q of the way down it, following its bend
  function band(R, F, q, bend, r, c, l) {
    const p = point(R, HIP), g = now.G; for (let j = 0; j < 2; j++) { const k = q + (j ? .04 : -.04), u = 1 - k, a = u ** 3 + 3 * u * u * k * .64 + 3 * u * k * k * .3, b = (3 * u * u * k + 3 * u * k * k) * bend; for (let i = 0; i < 3; i++) cuff[j][i] = p[i] * a + F[9 + i] * (1 - a) + g[6 + i] * b; }
    tube(ID, cuff, r * now.K * 1.26, r * now.K * 1.22, c, l);
  }
  // A big cat's eye: a coloured gem with a dark pupil, a heavy lid, and a blink
  const gem = (H, x, y, z, r, c, slit, skin) => both(e => { const E = at(H, e * x, y, z, 0, e * .3, -e * .18, r * (1 + now.shock * .25)), shut = (now.t * .23 + now.K * 3) % 1 > .965; ball(E, 0, 0, 0, 1, .9, .7, c, { gloss: 1, glow: .6 }); ball(E, -e * .06, 0, .56, slit, .66, .22, INK, SHINY); if (!now.low) put('bead', E, .26, .34, .7, 0, 0, 0, .19, .19, .1, 0xffffff, { glow: 1 }); put('ball', E, 0, shut ? .05 : .46 + now.shock * .2, .03, -.3, 0, 0, 1.12, shut ? .95 : .6, .86, skin, MID); });
  const clods = (x, y, z, n, much, k = 1) => { if (much > .02) for (let i = 0, m = now.low ? 2 : n; i < m; i++) { const q = (now.t * 1.5 + rnd(i + 2)) % 1, a = i * 2.4, r = q * (.5 + rnd(i) * .6), b = .13 * k * min(1, much * 2) * sin(q * PI); put('bead', now.G, x + cos(a) * r, y + 4 * q * (1 - q) * (.5 + rnd(i + 6) * .7) * much, z + sin(a) * r, 0, 0, 0, b, b, b, i % 2 ? 0x7a4e2c : 0x5c3820, SOFT); } };
  // A light that belongs to the animal, given in its own places
  const star = (M, x, y, z, size, c, power = 1, kind = 0, turn = 0) => { const p = point(M, [x, y, z]); dot(p[0], p[1], p[2], size * now.K, c, power, kind, 0, turn); };

  // The shiny extras: a jewel whose colour drifts slowly, and glints that slide from nose to tail along the back, P(q)
  const CUT = [0xff4fb0, 0x39d8ff, 0xffc440], jewel = i => { const x = now.t * .22 + i, n = floor(x), f = x - n; return blend(CUT[n % 3], CUT[(n + 1) % 3], f * f * (3 - 2 * f)); }, GEM = { gloss: 1, glow: 1.55 };
  const glide = (M, P, n, size) => { if (now.shiny) for (let i = 0; i < n; i++) { const q = (now.t * .24 + i / n) % 1, p = P(q); star(M, p[0], p[1], p[2], size * sin(q * PI), i % 2 ? jewel(i) : 0xffffff, 1.4, 4, now.t * .4 + i); } };

  const HERD = [
    /* ---- Common: small, round and earthy ---- */
    {
      id: 'mole', plain: 'Mole', tier: 0, one: 100, size: .55, tall: 1.75, speed: .8, line: 'Has a wonderful view of the inside of things.',
      // prop: how far down the hole it is
      act({ S, t, walk, shock, idle }) {
        const c = won(), p = S / 6.5 % 1, along = span(.62, .92, p, .1) * walk * .72, peek = idle * (.5 + .28 * sin(t * 1.3)), up = c > -1 ? span(.15, 1.0, c, .3) * .9 : 0, d = max(along, shock * .86, peek, up), j = jump(c, .95, .75, .7), pop = bump(.9, .1, p) * walk;
        const jig = span(1.95, 4.5, c, .35), clap = abs(sin((c - 2) * 5)) * jig * .16; return move(j.y + clap + pop * .5 - d * 1.05, -span(4.7, 6.3, c, .4) * .2, ease(0, 1, j.q) * TAU * (c > -1 ? 1 : 0) + sin((c - 2) * 2.5) * .7 * jig, sin((c - 2) * 5) * .24 * jig, (d > .05 ? 0 : j.sq) - pop * .5 - clap, d);
      },
      shape({ G, S, t, low, walk, shock, idle, joy, prop: d }) {
        const c = 0x6e4c3c, c2 = 0x8d6650, pink = 0xff9d93, dig = max(d > .1 ? .35 : 0, idle), hole = at(G, 0, d * 1.05, 0), breathe = sin(t * 2.2) * .02;
        if (d > .03) { const q = min(1, d * 1.8); put('hoop', hole, 0, .02, .1, 0, 0, 0, 1.02 * q, .8 * q, 1.15 * q, 0x6b4426, SOFT); for (let i = 0, n = low ? 4 : 10; i < n; i++) { const a = i / n * TAU + .3, r = 1.12 * q + rnd(i) * .2; put('bead', hole, cos(a) * r, .1, sin(a) * r + .1, i, i, 0, .2 * q, (.16 + rnd(i + 4) * .1) * q, .2 * q, i % 2 ? 0x7a4e2c : 0x5c3820, SOFT); } }
        const L = 1.3, W = walk * (1 - d), R = at(G, 0, abs(sin(S / L * TAU)) * .06 * W, 0, sin(S / L * TAU * 2 + 1) * .05 * W, sin(S / L * TAU) * .1 * W, sin(S / L * TAU) * .12 * W); ball(R, 0, .78, -.14, .9 + breathe, .78 - breathe, .86, c, SOFT); ball(R, 0, .52, .32, .62, .5, .56, c2, SOFT); if (!low) tube(R, [[0, .25, -.85], [0, .3, -1.2 + sin(t * 3) * .02]], .08, .05, pink, SOFT);
        both(e => ball(leg(R, [e * .36, .4, -.2], [e * .42, .1, -.1], e > 0 ? .5 : 0, c2, { L, r: .16, r1: .1, lift: .16 }), 0, 0, .08, .2, .11, .27, pink, SOFT));
        const cw = won(), feast = span(4.6, 6.5, cw, .4), H = head(R, 0, 1.12, .28, -feast * .45 - idle * .3 * sin(t * 1.9), 1); { const q = feast > .02 ? hold((cw - 4.8) / 1.5) : t * .55 % 1, k = feast > .02 ? feast : idle; const len = (1 - q) * k * ease(0, .14, q); if (len > .03) { const y = -.2 - len, w = len * .28; tube(H, [[0, -.24, .6], [sin(t * 8) * w, mixn(-.2, y, .4), .86], [sin(t * 8 + 2) * w, mixn(-.2, y, .75), .8], [sin(t * 8 + 4) * w, y, .84]], .07, .055, 0xff7a9a, SHINY); } }
        ball(H, 0, 0, 0, .62, .56, .56, c, SOFT); put('cone', H, 0, -.08, .34, PI / 2 - .1, 0, 0, .34, .58, .29, c2, SOFT); const sniff = sin(t * 11) * .02 * (sin(t * .9) > .2 ? 1 : 0); ball(H, 0, -.0 + sniff, .92, .19, .16, .15, 0xff7f8c, SHINY);
        bead(H, .25, .17, .46, .115, feast * .85); if (!low) { both(e => { ball(H, e * .38, -.06, .4, .1, .07, .06, PINK, SOFT); for (const y of [-.05, .06]) tube(H, [[e * .16, y - .08, .72], [e * .52, y * 2 - .06 + sniff, .74]], .012, .006, 0xf6e4d8); ball(H, e * .46, .3, -.08, .11, .12, .07, c2, SOFT); }); smile(H, -.26, .56, .11); ball(H, 0, -.27, .62, .06, .06, .03, WHITE, SHINY); }
        // Big pink digging hands: they row along, shovel, hold on to the edge, or clap
        both(e => {
          const a = t * 8 + (e > 0 ? PI : 0), row = idle * .8, k = cycle(L, e > 0 ? 0 : .5), up = k > .5, q = up ? k * 2 - 1 : k * 2, pull = W * (1 - joy), grip = d * (1 - idle), cheer = joy * (1 - d), clap = abs(sin(t * 6)) * .3 * cheer; let x = .82 - cheer * .1 - clap, y = .74 + sin(a) * .2 * row + dig * .24 + cheer * .72, z = .5 + cos(a) * .24 * row; x += grip * .08; z += grip * .2;
          // Walking: one great hand is planted and pulls the ground past while the other swings over
          y = mixn(y, .2 + (up ? sin(q * PI) * .75 : 0), pull); z = mixn(z, .72 + (up ? mixn(-.325, .325, ease(0, 1, q)) : mixn(.325, -.325, q)), pull);
          arm(R, e * .6, .82, .1, e * x, y, z, .2, .16, c, .06); const P = at(R, e * x, y, z, mixn(-.3 - cheer * .5 + sin(a) * .4 * row, up ? 1.2 - sin(q * PI) * 1.5 : 1.2, pull), e * (.35 - cheer * .5), -e * (.5 - cheer * .5), 1.1); ball(P, 0, .1, .06, .24, .27, .11, pink, SOFT); if (!low) for (let i = -1.5; i < 2; i++) put('cone', P, i * .115, .27 - abs(i) * .03, .08, .25, 0, -i * .2, .055, .2, .05, 0xfff0e0, MID);
        });
        clods(0, d * 1.05, .5, 8, max(idle, bump(.02, .98, d) * .9)); return [H, .58, 1.05];
      },
    },
    {
      id: 'dormouse', plain: 'Dormouse', tier: 0, one: 200, size: .52, tall: 1.9, speed: 1.3, line: 'Awake for five minutes a day, and this is one of them.',
      act({ S, t, walk, idle }) { const c = won(), j = jump(c, .5, .55, .55), k = jump(c, 1.35, .55, .7, J2), y = j.y + k.y, sq = j.sq + k.sq; return move(y, 0, ease(1.35, 1.9, c) * TAU, sin(t * .9) * .1 * idle * (1 - walk), sq + idle * (.35 + sin(t * 1.4) * .12), 0); },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const c = 0xdb9a4c, belly = 0xffe6bf, w = 1 - max(shock, joy, idle * .6), sit = 1 - walk * .9, L = 1.2, st = S / L * TAU, R = at(G, 0, .62 + max(0, sin(st + .5)) * .2 * walk, 0, -.55 * sit * (1 - shock * .5) - sin(st - .4) * .26 * walk, 0, 0, 1 + cos(st * 2) * .05 * walk, 1 + cos(st * 2) * .08 * walk, 1 - cos(st * 2) * .13 * walk);
        both(e => { leg(R, [e * .28, -.1, -.3], [e * .38, .09, -.18], e > 0 ? .5 : .42, c, { L, r: .15, r1: .12, lift: .2, duty: .5 }); });
        ball(R, 0, 0, -.1, .56, .54, .68, c, SOFT); ball(R, 0, -.1, .12, .42, .42, .48, belly, SOFT);
        // The tail streams out behind, curls up when sitting, and comes over the head like an umbrella in a fright
        const lag = sin(st - 1.4) * .24 * walk, T = (a, b) => mixn(a, b, max(shock, idle * .5)), s2 = sin(t * 1.7) * .08, r = .24, tip = at(R, 0, 0, 0, .55 * sit); tube(tip, [[0, -.05, -.62], [s2, T(.1 + sit * .1, .9), -1.35], [s2 * 2, T(.45 + sit * .9 + lag, 2.0), -1.45], [s2 * 3, T(.7 + sit * .9 + lag * 2, 1.65), T(-1.55 + sit * .55, .55)]], .17, r + .1, 0xc07f38, SOFT); ball(tip, s2 * 3, T(.7 + sit * .9 + lag * 2, 1.65), T(-1.55 + sit * .55, .55), .32, .32, .32, 0xf0bd78, SOFT);
        const H = head(R, 0, .42, .46, .5 * sit + idle * (.35 + sin(t * 1.4) * .1), 1.08); ball(H, 0, 0, 0, .5, .46, .48, c, SOFT); ball(H, 0, -.12, .3, .3, .23, .26, belly, SOFT); ball(H, 0, -.03, .56, .075, .06, .06, 0xff7f8c, SHINY);
        both(e => { put('ball', H, e * .36, .36, -.08, .1, e * .3, -e * .35, .22, .24, .08, c, SOFT); if (!low) put('ball', H, e * .365, .36, -.03, .1, e * .3, -e * .35, .15, .17, .06, PINK, SOFT); }); bead(H, .23, .08, .38, .15, idle * .92); if (!low) { smile(H, -.17, .5, .08); both(e => { ball(H, e * .34, -.12, .32, .08, .055, .05, PINK, SOFT); tube(H, [[e * .12, -.06, .5], [e * .5, -.02, .5]], .01, .005, 0xfff3df); }); }
        // A hazelnut: held at the chest, or up high for everyone to see
        const show = joy, ny = mixn(-.02, 1.05, show) + sin(t * 5) * .03 * show, nz = mixn(.72, .3, show); if (sit > .4) { put('drop', R, 0, ny, nz, PI, 0, 0, .19, .3, .19, 0x9a5a24, MID); ball(R, 0, ny + .02, nz, .16, .1, .16, 0xd8b078, SOFT); }
        both(e => { if (sit > .4) arm(R, e * .32, .1, .3, e * mixn(.3, .16, sit), ny - .1, nz, .1, .085, c, .06 * (1 - show)); else leg(R, [e * .3, -.1, .36], [e * .26, .09, .48], e > 0 ? 0 : .08, c, { L, r: .11, r1: .1, lift: .24, duty: .5 }); }); return [H, .55, .62];
      },
    },
    {
      id: 'hare', plain: 'Brown Hare', tier: 0, one: 300, size: .6, tall: 2.6, speed: 2.4, line: 'Late for nothing. Runs anyway.',
      act({ t, walk, shock }) {
        const h = hop(3, .3, .75), c = won(), a = jump(c, .5, .8, .62), y = a.y, sq = a.sq, twist = bump(.55, .7, c), b = jump(c, 1.75, .6, .55), box = span(2.6, 4.7, c, .3), dizzy = span(5.2, 6.8, c, .3), spin = (ease(1.75, 2.35, c) + ease(4.6, 5.25, c)) * TAU;
        return move(h.y + y + b.y + shock * abs(sin(t * 9)) * .02 + abs(sin((c - 2.6) * 5)) * .13 * box, -h.lag * .32, twist * .9 + spin, twist * .75 + sin((c - 5.2) * 4.5) * .22 * dizzy, h.sq * .8 + sq + b.sq - shock * .55 + dizzy * .5, h.lag, h.fwd + sin((c - 2.6) * 2.5) * .28 * box);
      },
      shape({ G, S, t, low, walk, shock, idle, joy, prop: lag }) {
        const c = 0xb07a48, d = 0x8a5a32, w = WHITE, u = max(shock, joy * .8, idle * .55), R = at(G, 0, .82 + u * .12, -.1 + u * -.1, -u * .95 + sin(t * 2.2) * .015), h = HOP, q = h.q, air = h.air, reach = walk * (h.p > .3 ? cos(q * PI) * sin(min(1, q * 4, (1 - q) * 4) * PI / 2) : 0), cw = won(), leap = max(bump(.45, .9, cw), bump(1.7, .7, cw)), dizzy = span(5.2, 6.8, cw, .3), drum = idle * max(0, sin(t * 9)) * (sin(t * 1.4) > 0 ? sin(t * 1.4) : 0);
        ball(R, 0, 0, -.12, .5, .52, .82, c, SOFT); ball(R, 0, -.02, -.5, .52, .56, .5, c, SOFT); if (!low) ball(R, 0, -.2, .2, .36, .36, .5, 0xf3dcb8, SOFT); ball(R, 0, .22, -1.02, .22, .24, .2, w, SOFT);
        // Back legs push out behind on the way up and swing through to land first
        both(e => { const fz = -.35 - reach * .75, fy = .1 + air * .1 + (e > 0 ? drum * .34 : 0); tube(G, [[e * .34, .75, -.5], [e * .52, .75, .02 - reach * .3], [e * .46, .28, -.78 - reach * .5], [e * .4, fy, fz - .1]], .24, .11, c, SOFT); put('ball', G, e * .4, fy, fz + .16, reach * .9 - (e > 0 ? drum * .6 : 0), 0, 0, .13, .1, .34, d, SOFT); });
        const box = sin(t * 11) * joy * (1 - dizzy), groom = idle * (1 - joy) * .25;
        both(e => { const k = u, gx = e * mixn(.26, .3 - groom * .16, k), gy = mixn(-.7 + air * .22, .12 + e * box * .16 + groom * .85, k), gz = mixn(.5 + reach * .55, .72 + e * box * .3 - groom * .2, k); arm(R, e * .28, -.05, .42, gx, gy, gz, .13, .09, c, .05); ball(R, gx, gy, gz + .03, .11, .1, .14, d, SOFT); });
        const H = head(R, 0, .5, .72, u * .9 + lag * .2, 1); ball(H, 0, 0, 0, .38, .39, .46, c, SOFT); ball(H, 0, -.12, .3, .24, .2, .24, 0xf3dcb8, SOFT); ball(H, 0, -.02, .52, .07, .05, .05, 0x5a3324, SHINY);
        // Ears: flat back at speed, late on every bounce, and bolt upright in a fright
        both(e => { const back = (walk * .75 + lag * .5 + sin(t * 1.9 + e) * .04) * (1 - shock) + sin(t * 2.6 + (e > 0 ? 0 : PI)) * .85 * idle * (1 - joy) + leap * 1.25 + dizzy * (e > 0 ? 1.0 : -1.35), bend = lag * .35 * (1 - shock) + leap * .3 + dizzy * .3 * sin(cw * 4.5 - 1) + (e > 0 ? .1 : 0), E = at(H, e * .17, .3, -.1, -back, 0, -e * (.16 - shock * .06) ), L = 1.15 + shock * .18; tube(E, [[0, 0, 0], [0, L * .35, .02], [0, L * .7, -bend * .5], [0, L, -bend]], .12, .1, c, SOFT); if (!low) { tube(E, [[0, .12, .07], [0, L * .35, .1], [0, L * .65, .08 - bend * .5], [0, L * .88, .07 - bend * .8]], .07, .05, 0xffb79a, SOFT); } ball(E, 0, L, -bend, .1, .13, .09, 0x3c2a22, SOFT); });
        eyes(H, .29, .11, .2, .16, { turn: .75, cross: -.05, skin: c }); if (!low) { both(e => { for (const y of [-.02, .05]) tube(H, [[e * .1, -.1, .46], [e * .46, y - .1, .42]], .01, .005, w); }); ball(H, 0, -.22, .47, .07, .07, .04, w, SHINY); } return [H, 1.3, .58];
      },
    },
    {
      id: 'frog', plain: 'Puddle Frog', tier: 0, one: 300, size: .58, tall: 1.6, speed: 1.6, line: 'Mostly legs. The rest is opinions.',
      act({ t, shock, idle }) { const h = hop(3.2, .46, .5), c = won(), a = jump(c, .6, .9, .8), jig = span(1.7, 6.6, c, .4), s = sin((c - 1.7) * 4.5); return move(h.y + a.y + s * s * .2 * jig, -h.lag * .45 - ease(0, 1, a.q) * TAU * (c > -1 ? 1 : 0) * (a.q < 1 ? 1 : 0) - bump(.44, .2, t * .5 % 1) * .25 * idle, sin((c - 1.7) * 2.25) * .5 * jig, s * .3 * jig, h.sq * 1.1 + a.sq + shock * 1.3 + sin(t * 2.4) * .03 + idle * .1 + (.5 - s * s) * .5 * jig, h.lag, h.fwd); },
      shape({ G, t, low, walk, shock, idle, joy, caught }) {
        const c = 0x8f9a3c, d = 0x667024, b = 0xf5edb0, h = HOP, cw = won(), fly = max(h.air, cw > .6 && cw < 1.5 ? sin((cw - .6) / .9 * PI) : 0), R = at(G, 0, .56, 0, -.28 - fly * .1); ball(R, 0, 0, -.05, .74, .52, .82, c, SHINY); ball(R, 0, -.14, .12, .62, .42, .68, b, MID);
        // Long back legs: folded like springs, then straight out behind
        both(e => { const kx = mixn(1.12, .5, fly), kz = mixn(.32, -.95, fly), fz = mixn(-.02, -1.75, fly), fy = mixn(.1, .12, fly); tube(G, [[e * .5, .5, -.45], [e * mixn(.85, .55, fly), .85 - fly * .4, -.2 - fly * .5], [e * kx, .75 - fly * .45, kz], [e * mixn(.92, .46, fly), .32, mixn(-.32, -1.1, fly)]], .25, .15, c, SHINY); tube(G, [[e * mixn(.92, .46, fly), .32, mixn(-.32, -1.1, fly)], [e * mixn(.95, .46, fly), fy, fz + .3]], .14, .1, c, SHINY); for (const k of low ? [0] : [-1, 0, 1]) { const T = [e * mixn(.95, .46, fly) + k * .17, fy - .02, fz + .3 + mixn(.34, -.3, fly) - abs(k) * .06]; tube(G, [[e * mixn(.95, .46, fly), fy, fz + .3], T], .07, .05, d, SHINY); if (!low) ball(G, T[0], T[1], T[2], .085, .06, .085, 0xe0b040, SHINY); } });
        both(e => { const wv = joy * (cw < 0 ? 1 : ease(1.6, 2.1, cw) * (.5 + .5 * sin((cw - 1.7) * 4.5 + (e > 0 ? 0 : PI)))), hx = e * mixn(.56, .5, fly) + e * wv * .4, hy = mixn(-.52, .05, fly) + wv * 1.15 + wv * sin(t * 7 + e) * .1, hz = mixn(.62, .95, fly); arm(R, e * .46, -.05, .45, hx, hy, hz, .14, .1, c, .08, SHINY); if (!low) for (const k of [-1, 0, 1]) ball(R, hx + k * .1, hy, hz + .1 - abs(k) * .03 + fly * .04, .07, .06, .1, 0xe0b040, SHINY); });
        if (!low) for (const [x, y, z, r] of [[.2, .45, -.3, .13], [-.28, .42, -.12, .1], [.05, .46, .05, .08], [-.5, .24, -.4, .1], [.5, .26, -.05, .09]]) put('ball', R, x, y, z, 0, 0, 0, r, .05, r, d, SHINY);
        const H = head(R, 0, .3, .5, .24 - shock * .1); ball(H, 0, 0, 0, .66, .4, .5, c, SHINY); ball(H, 0, -.13, .06, .6, .32, .47, b, MID); const puff = max(idle * (.55 + .45 * sin(t * 4)), shock * .75, .16 + sin(t * 2.4) * .05); ball(H, 0, -.3 - puff * .1, .24, .22 + puff * .34, .16 + puff * .3, .2 + puff * .3, 0xffe28a, SHINY); if (idle > .1) { const q = t * .5 % 1, zip = sin(hold((q - .5) / .16) * PI), a = t * 5, X = sin(a) * .16 * (1 - zip), Y = .32 + cos(a * .7) * .14, Z = 1.35, got = q > .58 && q < .9; if (zip > .02) tube(H, [[0, -.12, .45], [X * zip, mixn(-.12, Y, zip * .6), mixn(.45, Z, zip * .5)], [X * zip, mixn(-.12, Y, zip), mixn(.45, Z, zip)]], .07, .09, 0xff6f92, SHINY); if (!got || zip > .1) ball(H, X * (got ? zip : 1), got ? mixn(-.12, Y, zip) : Y, got ? mixn(.45, Z, zip) : Z + (q > .9 ? (1 - q) * 6 : 0), .075 * idle * (q > .9 ? (q - .9) * 10 : 1), .06 * idle * (q > .9 ? (q - .9) * 10 : 1), .075 * idle * (q > .9 ? (q - .9) * 10 : 1), 0x33304a, SHINY); }
        if (shock > .2) both(e => ball(H, e * .5, -.12, .2, .2 * shock, .18 * shock, .18 * shock, 0xffe28a, SHINY));
        both(e => ball(H, e * .34, .3, .06, .25, .24, .24, c, SHINY)); eyes(H, .35, .36, .16, .2, { turn: .35, lid: .22, skin: c, cross: 0 }); if (!low) { tube(H, [[-.5, -.06, .3], [-.24, -.16, .54], [.24, -.16, .54], [.5, -.06, .3]], .025, .025, 0x4a4a18); both(e => { ball(H, e * .52, -.08, .28, .08, .05, .06, 0xffa07a); put('bead', H, e * .07, .08, .49, 0, 0, 0, .025, .025, .02, d); }); } return [H, .62, .6];
      },
    },
    {
      id: 'armadillo', plain: 'Armadillo', tier: 0, one: 500, size: .62, tall: 1.6, speed: 1.1, line: 'Door open, door closed. That is the whole trick.',
      // prop: how far it has rolled itself up
      act({ t, shock, idle }) { const c = won(), j = jump(c, .75, .7, .6), b = max(shock, ease(0, .5, idle), c > -1 ? span(.2, 2.35, c, .35) : 0); return move(j.y, 0, 0, shock * sin(t * 5) * .1, (j.sq) * .8 - bump(2.1, .4, c) * .6, b); },
      shape({ G, S, t, low, walk, shock, idle, joy, prop: b }) {
        const c = 0xc89468, d = 0x9a6644, skin = 0xf2bfa0, L = 1, cw = won(), st = S / L * TAU, tada = span(2.5, 4.7, cw, .3), wheel = ease(.5, .95, idle), roll = ease(.8, 2.1, cw) * TAU * 3 + wheel * (walk > .3 ? ((S / .84 + PI) % TAU) - PI : sin(t * 3.2) * .8), o = 1 - b, y = .84 + b * .02 + tada * .16 + abs(sin(st)) * .08 * walk * o; 
        const R = at(G, 0, y, 0, roll - tada * (.82 + sin(t * 6) * .1) + sin(st * 2) * .06 * walk * o, sin(st) * .07 * walk * o, sin(st) * .1 * walk * o), rx = mixn(.72, .8, b), ry = mixn(.62, .82, b), rz = mixn(1.02, .82, b); ball(R, 0, 0, 0, rx, ry, rz, c, MID); if (!low) ball(R, 0, -.14 * o, 0, rx * .9 * mixn(1, .8, b), ry * .9, rz * .9, skin, SOFT);
        const n = low ? 4 : 9; for (let i = 0; i < n; i++) { const z = ((i + .5) / n * 2 - 1) * .86, k = Math.sqrt(1 - z * z) * .985; put('hoop', R, 0, 0, z * rz, PI / 2, 0, 0, rx * k, .3, ry * k, i % 2 ? d : 0xe0b184, MID); }
        if (o > .05) quad(at(R, 0, -.14 + tada * .1, 0, tada * .9), .4, 0, .48, 0, -.5, 1.05, skin, { L, r: .13 * o + .01, r1: .1 * o + .01, lift: .22, y: .08, front: tada * .55, up: tada * 1.15 }, TROT);
        if (o > .05) { tube(R, [[0, -.1, -.85], [0, -.25, -1.25 * o - .3], [sin(t * 2) * .1 + sin(st - 1.2) * .22 * walk, -.35, -1.5 * o], [sin(t * 2 - .7) * .22 + sin(st - 2) * .4 * walk, -.25, -1.85 * o]], .16 * o, .05 * o, d, MID); }
        const nod = sin(st * 2 - .8) * .1 * walk * o + tada * .6, H = head(R, 0, mixn(.14, -.1, b), mixn(1.02, .3, b), nod, mixn(1, .35, b)); ball(H, 0, 0, 0, .36, .34, .42, skin, SOFT); put('cone', H, 0, -.08, .18, PI / 2 + .12, 0, 0, .25, .66, .22, skin, SOFT); ball(H, 0, -.16, .84, .09, .08, .07, 0xff7f8c, SHINY); put('ball', H, 0, .16, .04, .2, 0, 0, .32, .24, .36, c, MID);
        both(e => { const E = at(H, e * .2, .28, -.12, -.15 + sin(S / L * TAU - 1) * .1 * walk, 0, -e * (.25 + sin(t * 1.6) * .06)); put('ball', E, 0, .24, 0, 0, 0, 0, .13, .3, .07, skin, SOFT); if (!low) put('ball', E, 0, .23, .05, 0, 0, 0, .08, .22, .04, PINK, SOFT); }); bead(H, .23, .08, .3, .1); if (!low) { smile(H, -.24, .46, .09); both(e => ball(H, e * .26, -.06, .3, .08, .055, .05, PINK)); } return [H, .75, .9];
      },
    },
    {
      id: 'otter', plain: 'River Otter', tier: 0, one: 900, size: .68, tall: 2.5, speed: 1.7, line: 'Owns one pebble. Will show you the pebble.',
      act({ S, t, walk }) { const c = won(), h = hop(2.3, .36, .5), j = jump(c, .5, .65, .9); return move(h.y + j.y, -h.lag * .3, ease(.5, 1.15, c) * TAU, 0, h.sq * .4 + j.sq, h.lag, h.fwd); },
      shape({ G, S, t, low, walk, shock, idle, joy, prop: lag }) {
        const gem = now.shiny, c = gem ? 0xe6a878 : 0x84583a, d = gem ? 0xc98a5a : 0x68422a, b = 0xf0d6b2, u = max(shock, joy, idle), h = HOP, w = walk * (1 - u), air = h.p > .36 ? sin(h.q * PI) : 0, gather = h.p > .36 ? 0 : sin(h.p / .36 * PI), swing = h.p > .36 ? sin(h.q * TAU) * air : 0, arch = (.12 + gather * .34 - air * .16) * w, sway2 = sin(t * 1.7) * .07 * u;
        // One long bendy body, on all fours when loping, straight up when it has something to show
        const hip = [0, .5, mixn(-.75, -.25, u)], chest = [sway2, mixn(.62 + lag * .1, 1.42, u), mixn(.55, .08, u)]; tube(G, [hip, [0, mixn(.75 + arch * 1.6, .85, u), mixn(-.35, -.38, u)], [sway2 * .6, mixn(.85 + arch, 1.15, u), mixn(.12, -.02, u)], chest], .44, .36, c, SOFT); tube(G, [[0, .42, hip[2] + .12], [0, mixn(.6 + arch * 1.6, .8, u), mixn(-.3, -.12, u)], [sway2 * .6, mixn(.7 + arch, 1.1, u), mixn(.15, .16, u)], [chest[0], chest[1] - .06, chest[2] + .12]], .34, .27, b, SOFT);
        both(e => { const fz = hip[2] + .2 - swing * .5 * w, fy = .08 + air * .16 * w; tube(G, [[e * .28, .45, hip[2]], [e * .4, .36, mixn(hip[2] + .2, fz, .5)], [e * .37, fy + .02, fz - .08]], .2, .13, c, SOFT); put('ball', G, e * .38, fy, fz + .08, swing * .7 * w, 0, 0, .15, .07, .22, d, SOFT); });
        tube(G, [[0, .42, hip[2] - .25], [0, .25, hip[2] - .7], [sin(t * 1.5) * .15, .16 + max(0, lag) * .3, hip[2] - 1.15], [sin(t * 1.5 - .8) * .3, .16 + lag * .25 + joy * .2, hip[2] - 1.6]], .28, .07, d, SOFT);
        const H = head(G, chest[0], chest[1] + mixn(.3, .55, u), chest[2] + mixn(.45, .1, u), -.05, 1.06); ball(H, 0, 0, 0, .43, .38, .42, c, SOFT); ball(H, 0, -.1, .28, .3, .2, .2, b, SOFT); if (gem) put('spark', H, 0, .02, .5, 0, t * .8, 0, .13, .12, .1, jewel(0), GEM); else ball(H, 0, .02, .47, .12, .08, .06, 0x3a2420, SHINY); both(e => ball(H, e * .37, .22, -.08, .11, .11, .07, d, SOFT)); glide(G, q => [sway2, mixn(chest[1] + .5, hip[1] + .35 + arch * sin(q * PI) * 1.6, q) , mixn(chest[2] - u * .4, hip[2] - .4, q)], low ? 2 : 4, .7); bead(H, .21, .12, .35, .085, joy * .9); smile(H, -.15, .47, .11, 0x4a1030, .4);
        if (!low) both(e => { ball(H, e * .31, -.07, .3, .075, .05, .04, PINK); for (const y of [-.06, .02, .1]) tube(H, [[e * .16, -.08, .44], [e * .55, y - .1, .4]], .01, .005, WHITE); });
        // Pebbles go round and round; when it won, there are three
        const play = max(idle, joy), n = joy > .3 ? 3 : 1, cheek = shock * (1 - joy), P = i => { const q = (t * 1.1 + i / 3) % 1; return [cos(q * TAU) * .42 * play, 1.35 + play * (.55 + sin(q * TAU) * .5), .72]; };
        both(e => { const up2 = sin(t * 1.1 * TAU + (e > 0 ? 0 : PI)) * .12 * play, hx = e * mixn(.26, cheek > .1 ? .36 : .36, u), hy = u > .05 ? mixn(.1, mixn(1.22 + up2, chest[1] + .5, cheek), u) : .1 + air * .3 * walk, hz = mixn(.75 + air * .42 * walk, mixn(.66, .52, cheek), u); arm(G, e * .28, chest[1] - .02, chest[2] + .08, hx, hy, hz, .13, .1, c, .07); ball(G, hx, hy, hz + .04, .12, .1, .13, d, SOFT); });
        if (play > .05 || u < .1 && !low) for (let i = 0; i < (play > .05 ? n : 0); i++) { const p = P(i); if (gem) { put('spark', G, p[0], p[1], p[2], 0, t * 2 + i, 0, .19 * play, .22 * play, .19 * play, jewel(i), GEM); star(G, p[0], p[1] + .08, p[2] + .15, .55 * play, 0xffffff, 1.2, 4, t); } else ball(G, p[0], p[1], p[2], .13 * play, .11 * play, .13 * play, [0xbfd0da, 0x8fb6c4, 0xe6d6c0][i], SHINY); } return [H, .42, .55];
      },
    },

    /* ---- Uncommon: livelier, with one bright thing about them ---- */
    {
      id: 'redpanda', plain: 'Red Panda', tier: 1, one: 1000, size: .85, tall: 2.6, speed: 1.2, line: 'Puts both hands up. Surrenders nothing.',
      act({ S, t, walk, shock }) { const c = won(), j = jump(c, 2.3, .6, .7); return move(j.y, 0, ease(.7, 2.0, c) * TAU * 2, shock * sin(t * 6) * .04, j.sq + bump(.35, .4, c), 0); },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const c = 0xe0561f, k = 0x3a1c1c, w = 0xfff2e0, L = 1.3, step = S / L * TAU, u = max(shock, joy, idle * .85); now.yaw = sin(step) * .12 * walk; const R = at(trunk(L, .1, .15, .72 + u * .12), 0, 0, u * -.2, -u * 1.15 + sin(step * 2 - .6) * .05 * walk);
        both(e => leg(R, [e * .36, -.05, -.45], [e * .46, .1, -.45 + u * .3], e > 0 ? .5 : 0, k, { L, r: .24, r1: .19, lift: .18 })); both(e => { if (u < .5) leg(R, [e * .34, -.02, .5], [e * .4, .1, .52], e > 0 ? .0 : .5, k, { L, r: .2, r1: .17, lift: .18 }); });
        ball(R, 0, .08, -.05, .58, .55, .92, c, SOFT); ball(R, 0, -.12, .05, .48, .42, .78, k, SOFT);
        if (u >= .5) both(e => { const wv = sin(t * 5 + e * joy) * .08, hy = .1, hz = 1.75 + wv, hx = e * (.72 + joy * .12); tube(R, [[e * .36, .0, .55], [e * .8, -.1, .8], [e * .86, -.15, 1.2], [hx, -.25 + hy, hz]], .2, .17, k, SOFT); ball(R, hx, -.22 + hy, hz + .06, .2, .15, .2, k, SOFT); if (!low) for (const x of [-.09, 0, .09]) ball(R, hx + x, -.36 + hy, hz + .13, .04, .04, .05, PINK, SOFT); });
        // The ringed tail follows a beat late and flies out in a spin
        const cw = won(), fly = span(.7, 2.3, cw), sw = sin(t * 1.6) * .25 + sin(step - 1.3) * .35 * walk, T = at(R, 0, .1, -.85, u * 1.15), n = low ? 4 : 8, X = q => sin(q * 2.2) * sw * 1.4 + fly * q * 1.1, Y = q => .05 + q * q * (.95 - fly * .5) + sin(q * 3 - t * 1.6) * .06, Z = q => -q * (1.75 - q * .35); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, r = .2 + sin(min(1, a + .12) * PI * .8) * .16, r2 = .2 + sin(min(1, b + .12) * PI * .8) * .16; tube(T, [[X(a), Y(a), Z(a)], [X(b), Y(b), Z(b)]], r, r2, i === n - 1 ? k : i % 2 ? 0xffb070 : c, { gloss: .12, glow: .12 }); }
        const H = head(R, 0, mixn(.38, .1, u), mixn(.95, 1.15, u), u * 1.12, 1.05); ball(H, 0, 0, 0, .62, .52, .5, c, SOFT); both(e => { ball(H, e * .36, -.14, .22, .25, .2, .24, w, SOFT); ball(H, e * .22, .27, .32, .13, .08, .1, w, SOFT); const E = at(H, e * .46, .38, -.04, 0, 0, -e * (.5 + sin(t * 2 + e) * .05 - shock * .2)); put('cone', E, 0, -.06, 0, 0, 0, 0, .23, .46, .12, w, SOFT); if (!low) { put('cone', E, 0, -.02, .05, 0, 0, 0, .13, .3, .09, k, SOFT); tube(H, [[e * .25, 0, .42], [e * .34, -.28, .36]], .06, .09, c, SOFT); } });
        ball(H, 0, -.14, .4, .24, .18, .22, w, SOFT); ball(H, 0, -.06, .6, .09, .07, .06, INK, SHINY); bead(H, .23, .1, .42, .12); smile(H, -.17, .6, .1); if (shock > .3 && !low) both(e => ball(H, e * .42, -.12, .42, .08, .05, .05, PINK)); return [H, .62, .65];
      },
    },
    {
      id: 'puffin', plain: 'Puffin', tier: 1, one: 1500, size: .85, tall: 2.5, speed: .9, line: 'Dressed for the opera. Smells of fish.',
      act({ S, t, walk, shock, idle }) { const c = won(), f = span(.5, 2.6, c, .5); return move(shock * (.55 + sin(t * 5) * .08) + f * (1.1 + sin(c * 5) * .15), -f * .3, 0, ease(1.0, 2.0, c) * TAU, bump(.15, .4, c) + bump(2.55, .3, c) * 1.2 - f * .2, max(f, shock)); },
      shape({ G, S, t, low, walk, shock, idle, joy, prop: fly }) {
        const k = 0x22243c, w = WHITE, o = 0xff7a1f, L = 1, st = S / L * TAU, bow = max(ease(0, .8, idle), span(3.0, 5.2, won(), .35)) * (1 - fly) * (.8 + .2 * sin(t * 2)), R = at(G, sin(st) * -.1 * walk, .5 + abs(cos(st)) * .09 * walk, -bow * .3, .06 + sin(t * 2) * .01 + bow * .95, sin(st) * .22 * walk, sin(st) * .24 * walk);
        both(e => { const F = leg(R, [e * .26, .1, 0], [e * .3, .06, .08], e > 0 ? .5 : 0, o, { L, r: .09, r1: .08, lift: .24, bend: -.05, l: SHINY }); for (const x of low ? [0] : [-1, 0, 1]) tube(F, [[0, 0, 0], [x * .17, -.03, .28]], .07, .05, o, SHINY); });
        put('drop', R, 0, -.18, 0, 0, 0, 0, .74, 2.0, .7, k, SOFT); ball(R, 0, .46, .2, .58, .68, .54, w, SOFT); put('ball', R, 0, .05, -.62, .7, 0, 0, .24, .1, .38, k, SOFT);
        both(e => { const beat = sin(t * 13) * fly, open = max(fly, abs(sin(t * 6)) * joy * .5, bow * (e > 0 ? 1.15 : .1), (.2 + e * sin(st) * .2) * walk), W = at(R, e * .62, .95, -.02, 0, 0, e * (-1.35 + open * 1.5 + beat * .75)); put('ball', W, e * .52, 0, -.05, 0, e * .12, 0, .64, .1, .32, k, SOFT); if (!low) put('ball', W, e * .56, -.05, -.05, 0, e * .12, 0, .5, .07, .24, 0x8b93b8, SOFT); });
        // It takes a deep bow, one wing swept wide, whether or not anyone clapped
        const clack = max(shock * .5, joy * .3), H = head(R, 0, 1.38, .06, bow * .35 - sin(st * 2 - .8) * .08 * walk, 1.05); ball(H, 0, 0, 0, .48, .47, .47, k, SOFT); both(e => put('ball', H, e * .2, -.02, .1, 0, e * .4, 0, .31, .35, .35, w, SOFT));
        const B = at(H, 0, -.02, .4, -clack * .5); put('ball', B, 0, .03, .14, .1, 0, 0, .13, .25, .28, 0x5570b0, SHINY); put('ball', B, 0, .02, .28, .22, 0, 0, .125, .23, .3, 0xffd23f, SHINY); put('ball', B, 0, -.0, .4, .3, 0, 0, .12, .19, .3, 0xff4a1c, { gloss: 1, glow: .25 }); put('ball', H, 0, -.17, .58, .2 + clack, 0, 0, .1, .07, .27, 0xffa02a, SHINY);
        both(e => { put('cone', H, e * .36, .02, .3, 0, 0, 0, .1, .2, .05, o, MID); if (!low) ball(H, e * .3, -.16, .36, .07, .06, .05, 0xffc23f, SHINY); }); eyes(H, .29, .13, .3, .14, { turn: .7, cross: 0, skin: w }); if (!low) { const q = sin(t * 2) * .1; for (const x of [-1, 0, 1]) tube(H, [[x * .05, .44, -.02], [x * .12, .62, -.1], [x * .16, .7, -.2], [x * .2 + q * .2, .68, -.32]], .04, .015, k, SOFT); }
        if (joy > .1) { const y = -.12, z = .72; for (const e of low ? [1] : [-1, 1]) { const F = at(H, 0, y, z, 0, e * PI / 2, sin(t * 8 + e) * .18 * e, joy); ball(F, .3, 0, 0, .22, .07, .06, 0x9fe0ff, { metal: .5, gloss: 1 }); put('spark', F, .55, 0, 0, 0, 0, PI / 2, .1, .12, .03, 0x9fe0ff, { metal: .5, gloss: 1 }); } } return [H, .55, .75];
      },
    },
    {
      id: 'frillizard', plain: 'Frilled Lizard', tier: 1, one: 2000, size: .9, tall: 2.6, speed: 2.6, line: 'Opens its umbrella when it is upset.',
      act({ S, t, walk, idle }) { const c = won(), j = jump(c, .6, .5, .9); return move(j.y, 0, ease(2.0, 2.9, c) * TAU, 0, j.sq + idle * max(0, sin(t * 6)) * .5, 0); },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const c = 0xb98a52, d = 0x86602f, b = 0xffe7b8, L = 1.7, wag = sin(S / L * TAU), R = at(G, 0, .84 + abs(wag) * .16 * walk, 0, -.85 + walk * .38 + sin(S / L * TAU * 2 + .6) * .07 * walk, wag * .16 * walk, wag * .14 * walk), cw = won(), open = max(shock, joy * (.75 + sin(t * 2.6) * .25), idle * (.35 + .35 * sin(t * 2)), .08 + walk * .1);
        // Runs flat out on two legs, tail held out, like someone leaving without paying
        both(e => { const F = leg(R, [e * .24, -.05, -.25], [e * .4, .1, .05], e > 0 ? .5 : 0, c, { L, r: .18, r1: .1, lift: .6, duty: .42, bend: .3 }); for (const x of low ? [0] : [-1, 0, 1]) tube(F, [[0, 0, 0], [x * .14 + e * .06, -.03, .3]], .055, .03, d, SOFT); });
        tube(R, [[0, 0, -.35], [0, 0, .1], [0, .05, .45], [0, .05, .85]], .3, .22, c, SOFT); tube(R, [[0, -.12, -.3], [0, -.14, .1], [0, -.1, .45], [0, -.06, .8]], .24, .17, b, SOFT); const T = at(R, 0, 0, -.45, .85 - walk * .18); tube(T, [[0, 0, 0], [-wag * .25 * walk, -.25, -.6], [wag * .3 * walk + sin(t * 1.4) * .12, -.1 + walk * .2, -1.3], [wag * .6 * walk + sin(t * 1.4 - .8) * .25, .2 + walk * .2, -2.0]], .24, .04, c, SOFT);
        if (!low) for (let i = 0; i < 4; i++) put('hoop', T, -wag * .1 * walk * i * .5, -.1 - i * .02 + walk * i * .03, -.35 - i * .3, PI / 2, 0, 0, .2 - i * .03, .2, .2 - i * .03, d, SOFT);
        both(e => { const fl = sin(t * 10 + e) * .06 * walk; arm(R, e * .24, -.02, .62, e * (.52 + open * .3), -.18 + fl + joy * .3, .72 + joy * .45, .1, .07, c, .08); });
        const H = head(R, 0, .16, 1.12, .8 - walk * .15 + idle * sin(t * 6) * .1, 1.05);
        // The frill: a fan of petals round the neck that lies flat, then bursts open
        const n = low ? 8 : 16, F = at(H, 0, -.04, -.14, 0, 0, ease(2.0, 3.1, cw) * TAU), len = .55 + open * .95; for (let i = 0; i < n; i++) { const a = i / n * TAU + .2, rip = sin(t * 5 + i * 1.3) * .06 * open, P = at(F, sin(a) * .22, cos(a) * .22, 0, 0, 0, -a), Q = at(P, 0, 0, 0, -(1 - open) * 1.35 - .12 + rip); put('ball', Q, 0, len * .48, 0, 0, 0, 0, mixn(.13, .33, open) * (low ? 1.5 : 1), len * .55, .05, i % 2 ? 0xff5a1e : 0xffa51e, { gloss: .5, glow: .1 + open * .28 }); if (!low) ball(Q, 0, len * .98, .02, .09 * open + .02, .1 * open + .02, .05, 0xff2f6a, { gloss: .6, glow: .15 + open * .4 }); }
        ball(H, 0, 0, 0, .36, .3, .4, c, SOFT); ball(H, 0, -.06, .3, .25, .17, .32, c, SOFT); const gape = max(shock, joy * .6); put('ball', H, 0, -.17, .24, gape * .55, 0, 0, .24, .08, .36, b, SOFT); if (gape > .15) put('ball', H, 0, -.12 - gape * .04, .32, gape * .3, 0, 0, .18, .06 + gape * .08, .24, 0xff5f7e, SHINY); eyes(H, .27, .14, .16, .16, { turn: .5, cross: 0, lid: .15, skin: c }); if (!low) both(e => put('bead', H, e * .07, .0, .6, 0, 0, 0, .025, .025, .02, INK)); return [H, .4 + open * .8, .7];
      },
    },
    {
      id: 'chameleon', plain: 'Chameleon', tier: 1, one: 3000, size: .9, tall: 2.3, speed: .5, line: 'Hiding extremely well, it believes.',
      act({ t }) { const c = won(); return move(0, 0, ease(3.4, 4.4, c) * TAU, sin(t * 1.4) * .02, bump(3.2, .4, c) * .8, 0); },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const cw = won(), L = 1.1, party = max(shock, joy), dyeAt = (z, g) => { const h = hue(z * .16 - t * .16, 0x909090), base = z > .8 ? 0x8fe04a : 0x4fc24a; return party > .02 ? blend(g ? 0xd8f06a : base, h, party * .85) : g ? 0xd8f06a : base; }, rock = sin(S / .55 * TAU), R = at(G, 0, .98 + rock * .03 * walk, rock * .17 * walk, sin(t * 1.2) * .02 + rock * .06 * walk, 0, sin(S / L * TAU) * .07 * walk);
        quad(R, .26, -.1, .52, -.1, -.5, 1.5, dyeAt(0), { L, r: .13, r1: .1, lift: .32, bend: .2, duty: .72 }, PROWL, (F, e, f) => low || both(k => tube(F, [[0, 0, 0], [k * .12, -.04, .14 * f]], .07, .06, dyeAt(f, 1), SOFT)));
        const n = low ? 4 : 7; for (let i = 0; i < n; i++) { const z = -.78 + i / (n - 1) * 1.5, r = .3 + sin((i + .7) / (n + .4) * PI) * .3; put('ball', R, 0, .02, z, 0, 0, 0, r * .62, r * (1 + shock * .22), .3, dyeAt(z), { gloss: .5, glow: party * .22 }); if (!low) put('cone', R, 0, r * .86, z, -.2, 0, 0, .07, .2, .1, dyeAt(z, 1), MID); } if (!low) both(e => tube(R, [[e * .2, .12, -.75], [e * .36, .06, -.2], [e * .36, .06, .3], [e * .22, .12, .75]], .06, .06, dyeAt(.5, 1), { gloss: .5, glow: .15 }));
        // The tail is a spring that winds and unwinds
        const m = low ? 5 : 11, spring = cw > .55 ? 1 - Math.exp(-(cw - .55) * 2.2) * cos((cw - .55) * 9) : 0, turns = 1.9 + sin(t * 1.1) * .1 + rock * .06 * walk - shock * .7 - idle * .25 - (cw > .55 && cw < 5 ? spring * .85 : 0), step = turns * TAU / m, D = i => .74 * (1 - i / m * .8), Cy = -.1, Cz = -1.5 - (1.9 - turns) * .2, k = 4 / 3 * Math.tan(step / 4);
        for (let i = 0; i < m; i++) { const f = .2 + i * step, g = f + step, r0 = D(i), r1 = D(i + 1), sf = sin(f), cf = cos(f), sg = sin(g), cg = cos(g); tube(R, [[0, Cy + sf * r0, Cz + cf * r0], [0, Cy + (sf + cf * k) * r0, Cz + (cf - sf * k) * r0], [0, Cy + (sg - cg * k) * r1, Cz + (cg + sg * k) * r1], [0, Cy + sg * r1, Cz + cg * r1]], .21 * (1 - i / m * .68), .21 * (1 - (i + 1) / m * .68), dyeAt(-1 - i * .15, i % 2), { gloss: .5, glow: party * .22 }); }
        const H = head(R, 0, .3, .95, -.02, 1.05); ball(H, 0, 0, 0, .38, .36, .44, dyeAt(1.2), MID); put('cone', H, 0, .12, -.16, -.55, 0, 0, .24, .75, .32, dyeAt(1.5, 1), MID); ball(H, 0, -.05, .36, .23, .18, .26, dyeAt(1.4), MID);
        // Each eye looks wherever it likes
        both(e => { const a = sin(t * (e > 0 ? .9 : .7) + e * 2) * .9 * (1 - shock), b = sin(t * (e > 0 ? .6 : 1.1) + e) * .5 * (1 - shock), E = at(H, e * .3, .12, .16, -b, e * .95 + a, 0); ball(E, 0, 0, 0, .23, .23, .23, dyeAt(1.8, 1), MID); put('cone', E, 0, 0, .1, PI / 2, 0, 0, .19, .2, .19, dyeAt(1.8), MID); ball(E, 0, 0, .24, .1, .1, .07, INK, SHINY); if (!low) put('bead', E, .035, .04, .3, 0, 0, 0, .028, .028, .02, 0xffffff, { glow: 1 }); });
        const lick = max(idle * max(0, sin(t * 2.6)) ** 6, bump(.7, .5, cw), bump(1.9, .5, cw)); smile(H, -.16, .56, .15, 0x1f5a20, .3); if (lick > .01) { const z = .55 + lick * 1.9; tube(H, [[0, -.1, .5], [0, -.08 + lick * .1, .5 + lick * .6], [0, -.06 + lick * .12, .5 + lick * 1.2], [0, -.05, z]], .06, .05, 0xff5f8a, SHINY); ball(H, 0, -.05, z, .12, .12, .12, 0xff3f76, SHINY); } return [H, .75, .62];
      },
    },
    {
      id: 'bluefox', plain: 'Blue Fox', tier: 1, one: 4000, size: .98, tall: 2.6, speed: 1.9, line: 'Hears a snack from a mile away. Under snow. Asleep.',
      act({ S, t, walk, shock, idle }) { const c = won(), p = t * .35 % 1, a = idle > .01 ? jump(p * 2.86, 1.2, .8, 1.1) : J, iy = idle > .01 ? a.y * idle : 0, iq = idle > .01 ? a.q : 0, is = idle > .01 ? a.sq * idle : 0, j = jump(c, .6, .9, .95); return move(iy + j.y, (iq > 0 && iq < 1 ? -cos(iq * PI) * sin(iq * PI) * 1.4 * idle : 0) + (j.q > 0 && j.q < 1 ? -cos(j.q * PI) * sin(j.q * PI) * 1.5 : 0), ease(1.75, 2.6, c) * TAU, 0, is + j.sq - shock * .3, 0); },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const c = 0x6f8fc4, d = 0x34467a, w = 0xf2fbff, ice = 0x9ff0ff, L = 1.5, st = S / L * TAU, cw = won(), pb = span(2.8, 5, cw, .3), R = at(trunk(L, .11, .03, .98), 0, shock * .12 - pb * .16, 0, pb * .5 + shock * -.12 + sin(st * 2 + .5) * .05 * walk); quad(R, .24, -.1, .52, -.05, -.55, .85, d, { L, r: .14, r1: .1, lift: .32, bend: .16, front: pb * .35 }, TROT);
        ball(R, 0, 0, -.1, .4, .42, .84, c, SOFT); ball(R, 0, .06, .45, .4, .44, .42, c, SOFT); ball(R, 0, -.06, .66, .3, .4, .28, w, SOFT);
        // A great soft brush of a tail, always one beat behind
        const sw = sin(t * (pb > .5 ? 7 : 1.5)) * .3 + sin(st - 1.6) * .22 * walk, lift = .35 + shock * .9 + joy * .6 + sin(st * 2 - 1.4) * .08 * walk, T = at(R, 0, .12, -.82), tip = [sw, lift + .28, -1.75 + shock * .4]; tube(T, [[0, 0, 0], [0, .02, -.45], [sw * .3, lift * .4, -.8], [sw * .7, lift * .8, -1.25]], .14, .36 + shock * .12, c, SOFT); tube(T, [[sw * .7, lift * .8, -1.25], tip], .36 + shock * .12, .12, ice, { gloss: .3, glow: .35 }); if (!low) { ball(T, sw * .5, lift * .62, -1.05, .37 + shock * .1, .37 + shock * .1, .4, c, SOFT); star(T, tip[0], tip[1], tip[2], .5, ice, .5); }
        const H = head(R, 0, .58, .82, idle * .3 * sin(t * .9) - pb * .55, 1.05); ball(H, 0, 0, 0, .46, .4, .42, c, SOFT); both(e => { ball(H, e * .27, -.12, .16, .24, .2, .24, w, SOFT); const E = at(H, e * .28, .26, -.06, -.05 + sin(st * 2 - 1) * .07 * walk + (e > 0 ? idle * .3 * sin(t * 4) : 0), e * .3, -e * (.22 + shock * .5)); put('cone', E, 0, 0, 0, 0, 0, 0, .21, .62, .11, c, SOFT); if (!low) { put('cone', E, 0, .02, .05, 0, 0, 0, .13, .42, .07, 0x24325c, SOFT); ball(E, 0, .56, 0, .05, .09, .04, ice, { glow: .3 }); } });
        put('cone', H, 0, -.1, .24, PI / 2 + .08, 0, 0, .22, .56, .18, w, SOFT); ball(H, 0, -.1, .76, .085, .07, .07, INK, SHINY); eyes(H, .2, .1, .31, .135, { turn: .35, cross: .05, lid: .28, skin: c }); smile(H, -.2, .5, .1, 0x24325c, .5); if (!low) for (let i = 0; i < 3; i++) tube(H, [[(i - 1) * .1, .36, .1], [(i - 1) * .14, .56, -.05 + sin(t * 2 + i) * .02]], .07, .015, w, SOFT); if ((joy > .1 || idle > .3) && !low) for (let i = 0; i < 6; i++) { const q = (t * .8 + i / 6) % 1, a = i * 2.4; ball(G, cos(a) * q, .1 + 2 * q * (1 - q), .7 + sin(a) * q, .06 * (1 - q), .06 * (1 - q), .06 * (1 - q), w, { glow: .4 }); } return [H, .86, .85];
      },
    },

    /* ---- Rare: two bold colours, a swagger, and a small sparkle ---- */
    {
      id: 'cassowary', plain: 'Cassowary', tier: 2, one: 5000, size: 1.1, tall: 3.9, speed: 1.6, line: 'A bird by law. A dinosaur by choice.',
      act({ S, t, walk, shock }) { const c = won(), j = jump(c, .7, .7, 1.5), k = jump(c, 1.9, .7, 1.2, J2); return move(j.y + k.y + shock * (.35 + abs(sin(t * 4)) * .12), -shock * .22 - bump(.7, .7, c) * .3, ease(1.9, 2.6, c) * TAU, 0, j.sq + k.sq, max(shock, bump(.7, .75, c))); },
      shape({ G, S, t, low, walk, shock, idle, joy, prop: kick }) {
        const gem = now.shiny, k = gem ? 0x6f7cf0 : 0x17182c, k2 = gem ? 0xb48cff : 0x2c2f57, blue = 0x169cff, red = 0xff2f45, L = 1.9, st = S / L * TAU, cw = won(), kp = span(2.9, 4.9, cw, .28), R = at(trunk(L, .12, .08, 1.82), 0, 0, 0, -kp * .32);
        both(e => { const F = leg(R, [e * .36, -.15, -.1], [e * .32, .1 + (e > 0 ? kp * (1.75 + sin(t * 8) * .05) : 0), .02 + kick * (e > 0 ? 1.0 : .3) + (e > 0 ? kp * 1.75 : 0)], e > 0 ? .5 : 0, 0x8a94b0, { L, r: .2, r1: .1, lift: .55, bend: -.28, duty: .56, l: MID }); for (const x of low ? [0] : [-1, 0, 1]) tube(F, [[0, 0, 0], [x * .17, -.04, .38]], .085, .04, 0x8a94b0, MID); ball(R, e * .36, -.12, -.06, .3, .42, .36, k, SOFT); });
        ball(R, 0, .1, -.15, .78, .68, 1.05, k, MID);
        // Loose glossy feathers that swing a little after each step
        const n = low ? 7 : 22; for (let i = 0; i < n; i++) { const a = (i / n - .5) * 4.4, z = -.15 - rnd(i) * .85, r = .7, sw = sin(st * 2 - 1.2 - rnd(i)) * .1 * walk + sin(t * 1.5 + i) * .025 + shock * .5; tube(R, [[sin(a) * r * .8, .1 + cos(a) * r * .72, z + .3], [sin(a) * r * 1.08, .1 + cos(a) * r * .9, z - .15], [sin(a) * (r * 1.12 + sw), cos(a) * r * .8 - .1, z - .55], [sin(a) * (r * 1.05 + sw * 2), cos(a) * r * .65 - .36, z - .85]], .13, .025, i % 3 ? k : k2, MID); }
        // A bird walks with its head standing still, then catches it up
        const nod = (sin(st * 2) * .18 + sin(st * 4) * .05) * walk, dip = ease(.05, .85, idle), hy = 1.72 - dip * (1.95 + sin(t * 7) * .16) + shock * .2, hz = 1.0 + nod + dip * .75; tube(R, [[0, .3, .62], [0, .55, 1.15], [0, 1.0 - dip * .75, .72 + nod * .4 + dip * .72], [0, hy, hz - .05]], .38, .2, blue, { gloss: .6, glow: .16 }); ball(R, 0, .32, .62, .5, .48, .42, k, MID); if (!low) for (let i = 0; i < 4; i++) { const q = i / 3; tube(R, [[(i % 2 ? .12 : -.12), 1.15 - q * .5 - dip * .7, 1.02 + nod * .5 + q * .06], [(i % 2 ? .14 : -.14) + sin(st * 2 - 1) * .05 * walk, .82 - q * .42 - dip * .7, 1.12 + nod * .3]], .08, .12, gem ? jewel(1 + i * .25) : red, gem ? GEM : SHINY); } glide(R, q => [sin(q * 5) * .4, .95 - q * .6, .5 - q * 2.1], low ? 3 : 5, .8);
        const H = head(R, 0, hy, hz, dip * .55, 1.1); ball(H, 0, 0, 0, .32, .31, .38, blue, { gloss: .6, glow: .2 }); put(gem ? 'spark' : 'ball', H, 0, .42, -.06, -.35, 0, 0, gem ? .16 : .09, gem ? .5 : .42, .32, gem ? jewel(0) : 0xf0b63c, gem ? GEM : { gloss: .9, glow: .12 }); put('cone', H, 0, -.02, .24, PI / 2 + .12, 0, 0, .16, .66, .14, 0x262a40, SHINY); if (joy > .1 || shock > .1) put('cone', H, 0, -.12, .2, PI / 2 + .5 * max(joy, shock), 0, 0, .13, .5, .07, 0x3a4060, SHINY); eyes(H, .23, .1, .18, .15, { turn: .8, cross: 0, lid: .34, skin: 0x0f6fd0 }); both(e => ball(H, e * .2, -.18, .06, .12, .16, .12, 0x7d4bff, MID));
        if (!low) star(H, .02, .62, .1, .55 * (.6 + .4 * sin(t * 2.2)), 0xfff0b0, 1, 4, t * .4); return [H, .82, .9];
      },
    },
    {
      id: 'mandrill', plain: 'Mandrill', tier: 2, one: 9000, size: 1.1, tall: 3.2, speed: 1.2, line: 'Woke up like this. Has mentioned it twice.',
      act({ S, t, walk, shock }) { const c = won(), j = jump(c, .6, .6, .9), drum = span(1.5, 3.6, c); now.yaw = sin(S / 1.9 * TAU) * .14 * walk; return move(j.y, 0, 0, drum * sin(c * 9) * .05, j.sq + shock * .2, drum); },
      shape({ G, S, t, low, walk, shock, idle, joy, prop: drum }) {
        const c = 0x5b6440, d = 0x3c4430, gold = 0xffa928, blue = 0x2aa2ff, red = 0xff2b3f, L = 1.7, u = max(shock * .75, joy), hs = ease(.05, .75, idle) * (1 - u), R = at(trunk(L, .07, .13, 1.22 + hs * .72), 0, u * .12, -u * .2, -.24 - u * .75 + hs * (1.85 + sin(S / L * TAU * 2) * .06)), st = S / L * TAU;
        both(e => { leg(R, [e * .42, -.15, -.62], [e * (.55 + hs * .25), .14 + hs * (3.1 + sin(t * 5 + e) * .22), -.55 + hs * (.75 + sin(t * 5 + e * 1.5) * .45)], e > 0 ? .5 : 0, d, { L, r: .28, r1: .19, lift: .22, bend: .18 }); });
        ball(R, 0, 0, -.35, .62, .6, .78, c, SOFT); ball(R, 0, .12, .32, .82, .74, .66, c, SOFT); ball(R, 0, -.12, .5, .62, .6, .48, 0xe9d9b0, SOFT); both(e => ball(R, e * .26, -.02, -1.0, .3, .32, .24, e > 0 ? 0xb06bff : 0x4a9bff, { gloss: .7, glow: .15 })); tube(R, [[0, .3, -.95], [0, .55, -1.15], [sin(t * 2) * .1, .75, -1.15], [sin(t * 2 - .6) * .2, .9, -1.3]], .1, .07, c, SOFT);
        // Long arms: knuckles down for the swagger, fists on the chest for the drum solo
        both(e => { if (u < .4) { const F = leg(R, [e * .72, .2, .45], [e * .78, .14, .55 - hs * .3], e > 0 ? 0 : .5, c, { L, r: .25, r1: .19, lift: .34, bend: -.22 }); ball(F, 0, 0, .06, .21, .15, .22, d, SOFT); } else { const hit = max(0, sin(t * 12 + (e > 0 ? PI : 0))) * max(drum, shock * .9), wide = joy * (1 - drum), hx = e * (.34 + (1 - hit) * .22 + wide * .75), hy = -.52 - (1 - hit) * .34 + wide * .3, hz = .55 + wide * .95; tube(R, [[e * .72, .2, .4], [e * 1.25, -.02, .1 + wide * .5], [e * 1.2, -.42, .25 + wide * .6], [hx, hy, hz]], .25, .19, c, SOFT); ball(R, hx, hy, hz, .23, .2, .21, d, SOFT); } });
        const H = head(R, 0, .42, 1.02, .24 + u * .75 - hs * 1.75, 1.08), fluff = 1 + shock * .3 + joy * .12;
        const n = low ? 7 : 16; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 5.2, sw = sin(t * 1.8 + i * .7) * .04 + sin(st * 2 - 1.2) * .05 * walk; tube(H, [[sin(a) * .34, cos(a) * .32 + .03, -.02], [sin(a) * (.8 + (cos(a) < 0 ? .06 : .04) + sw) * fluff, cos(a) * .8 * fluff + .08 + sw, -.26]], .2, .06, i % 2 ? gold : 0xffd05c, { gloss: .2, glow: .12 }); }
        ball(H, 0, 0, 0, .5, .48, .44, c, SOFT); ball(H, 0, -.14, .36, .36, .32, .36, d, SOFT); ball(H, 0, .2, .32, .38, .1, .14, d, SOFT); both(e => { for (let i = 0; i < (low ? 1 : 3); i++) tube(H, [[e * (.15 + i * .075), .06 - i * .03, .52 - i * .07], [e * (.17 + i * .08), -.2, .72 - i * .1]], low ? .13 : .06, low ? .13 : .06, i % 2 ? 0x8fd8ff : blue, { gloss: .8, glow: .3 }); }); tube(H, [[0, .14, .46], [0, -.16, .76]], .095, .12, red, { gloss: .9, glow: .3 }); ball(H, 0, -.18, .78, .19, .11, .1, red, { gloss: 1, glow: .3 });
        eyes(H, .19, .12, .38, .12, { turn: .1, lid: .32, skin: d }); put('cone', H, 0, -.4, .32, PI, 0, 0, .22, .5, .16, gold, { gloss: .2, glow: .12 }); smile(H, -.34, .68, .17, 0x1a0a14, .2); if (max(shock, joy) > .2) { put('ball', H, 0, -.36, .6, .1, 0, 0, .19, .13, .1, 0x4a1030); if (!low) both(e => put('cone', H, e * .11, -.27, .68, PI, 0, 0, .035, .14, .035, WHITE, SHINY)); }
        if (!low) star(H, .34, .72, .1, .5 * (.6 + .4 * sin(t * 2)), 0xffe9a0, 1, 4, t * .3); return [H, 1.0, .9];
      },
    },
    {
      id: 'snowleopard', plain: 'Snow Leopard', tier: 2, one: 14000, size: 1.18, tall: 2.9, speed: 1.4, line: 'Owns the mountain. Chases own tail.',
      act({ S, t, walk, shock, idle }) { const c = won(), j = jump(c, .7, 1.0, .85), q = j.q > 0 && j.q < 1 ? -cos(j.q * PI) * sin(j.q * PI) : 0; return move(j.y + shock * (.75 + sin(t * 3) * .05), q * .8, ease(2.0, 3.2, c) * TAU, 0, j.sq - shock * .3, shock); },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const c = 0xf1f3ff, d = 0x3b3f8f, b = 0xffffff, L = 2.2, st = S / L * TAU, R = at(G, 0, 1.2 + sin(st * 2) * .035 * walk + sin(t * 1.8) * .012, 0, 0, 0, sin(st) * .02 * walk);
        quad(R, .36, .05, .72, .05, -.75, .85, c, { L, r: .24, r1: .19, lift: .28, bend: .14, duty: .66 }, PROWL, (F, e, f) => { ball(F, 0, -.01, .08, .22, .14, .26, c, SOFT); if (!low) band(R, F, .62, .14, .217, 0x8f97e0, SOFT); });
        // Shoulders and hips rise in turn, the way big cats go
        ball(R, 0, 0, -.1, .52, .5, 1.0, c, SOFT); both(e => { const s = sin(st + (e > 0 ? 0 : PI)) * .09 * walk; ball(R, e * .26, .1 + s, .62, .32, .44, .4, c, SOFT); ball(R, e * .26, .08 - s, -.72, .32, .44, .42, c, SOFT); }); ball(R, 0, -.16, .1, .42, .4, .9, b, SOFT);
        const n = low ? 6 : 22; for (let i = 0; i < n; i++) { const e = i % 2 ? 1 : -1, k = floor(i / 2), z = (low ? -.7 + k * .6 : -.95 + k * .175) + (rnd(i + 11) - .5) * .12, h = [.42, 1.2, .8][k % 3] + (rnd(i) - .5) * .4, big2 = z > .3 || z < -.42, w = big2 ? .6 : .53, r0 = .07 + rnd(i + 3) * .075; put('ball', R, sin(h) * e * w, .06 + cos(h) * (big2 ? .49 : .46), z, 0, (rnd(i + 5) - .5) * 1.4, -e * h, r0, .07, r0 * (1 + rnd(i + 7) * .9), i % 3 ? d : 0x5a62b8, SOFT); }
        const cw = won(), tuck = bump(.55, 1.4, cw), lash = sin(t * 1.3) * .5 + sin(st - 1.5) * .3 * walk, hug = max(ease(.05, .8, idle), span(3.1, 5.4, cw, .4)), T = at(R, 0, .15, -1.05), Q = q => [hug * sin(q * PI) ** .8 * 1.25 + (1 - hug) * (sin(q * 2.4 - t * 1.3 + .6) * .35 * q + lash * q * q * .6), mixn(-.35 * sin(q * PI) + q * q * (.85 + shock * .8 + joy * .7) * (1 - tuck * 1.1), .12 * q + sin(q * PI) * (.1 + sin(t * 3) * .05), hug), mixn(-1.85 * q, 2.85 * q * q * (3 - 2 * q) - sin(min(1, q * 2) * PI) * .35, hug)]; const m = low ? 6 : 11; let p = Q(0); for (let i = 1; i <= m; i++) { const q = Q(i / m), r = (.2 + sin(i / m * PI * .7) * .06) * (1 + shock * .4); tube(T, [p, q], r, r, i === m ? d : i % 2 ? c : 0xc9d2ff, { gloss: .12, glow: i === m ? .3 : .05 }); p = q; }
        const H = head(R, 0, .52, 1.2, -.02 + sin(st * 2 + .6) * .03 * walk - hug * .15, 1.06); ball(H, 0, 0, 0, .52, .46, .46, c, SOFT); both(e => { put('ball', H, e * .38, .36, -.05, 0, 0, -e * .4, .17, .17, .08, d, SOFT); ball(H, e * .15, -.16, .4, .18, .14, .15, b, SOFT); if (!low) { ball(H, e * .3, .06, -.28 + .5, .26, .3, .26, c, SOFT); for (const [x, y, z] of [[.34, .3, .24], [.14, .38, .24]]) ball(H, e * x, y, z, .06, .05, .05, d, SOFT); for (const y of [-.14, -.05]) tube(H, [[e * .2, -.15, .5], [e * .72, y - .08, .42]], .012, .005, b); } });
        ball(H, 0, -.05, .5, .1, .07, .06, 0xff8fb0, SHINY); gem(H, .23, .1, .36, .155, 0x4fdcff, .46, c); smile(H, -.27, .48, .12, d, .4); if (joy > .2) ball(H, 0, -.3, .42, .13, .1 * joy, .08, 0x4a1030);
        if (!low) for (let i = 0; i < 4; i++) { const q = (t * .3 + i / 4) % 1, a = i * 2.4; star(G, cos(a) * 1.1, 2.9 - q * 2.7, sin(a) * 1.3, .22 * sin(q * PI), 0xcfeeff, 1.3, 4, t * .5 + i); } return [H, .56, .62];
      },
    },
    {
      id: 'manta', plain: 'Manta Ray', tier: 2, one: 20000, size: 1.3, tall: 3.1, speed: 1.8, hover: 1.25, line: 'Took a wrong turn at the sea. Kept going.',
      act({ S, t, walk, shock, idle }) { const c = won(), loop = ease(.6, 2.2, c), b = sin(t * .9); return move(sin(loop * PI) * .5 + shock * .5, -.32 - loop * TAU - shock * .55 + sin(t * 1.4) * .05, 0, b * .16 + idle * sin(t * 1.2) * .5, 0, 0); },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const gem = now.shiny, c = gem ? 0x6d86ff : 0x1d2f8f, c2 = gem ? 0x9fd0ff : 0x2f55d8, b = 0xffffff, ice = 0x4ff0ff, w = t * 2.3 + S * .5, R = at(G, 0, .35 + sin(w - .6) * .1, 0); put('ball', R, 0, 0, 0, 0, 0, 0, .8, .3, 1.02, c, SHINY); put('ball', R, 0, -.07, .06, 0, 0, 0, .72, .27, .92, b, MID);
        // The wings: each piece bends a little after the one before, so a wave rolls out to the tip
        both(e => { let M = at(R, e * .42, 0, -.02); const n = low ? 3 : 6; for (let i = 0; i < n; i++) { const q = i / n, a = sin(w - q * 1.9) * (.13 + q * .14) * (1 + joy * .3) * (low ? 1.8 : 1) + shock * .16 + .035, len = 1.95 / n; M = at(M, i ? e * len : 0, 0, i ? -.07 * 6 / n : 0, 0, 0, e * a); const ch = .86 * (1 - q) ** .72 + .06; put('ball', M, e * len * .5, 0, 0, 0, e * .22, 0, len * .95, .16 * (1 - q * .7), ch, i % 2 && !low ? c2 : c, SHINY); put('ball', M, e * len * .5, -.045, .02, 0, e * .22, 0, len * .9, .13 * (1 - q * .7), ch * .92, b, MID); if (!low && i > 0) { if (gem) put('spark', M, e * len * .5, .16 * (1 - q * .7) + .02, .1 - q * .1, 0, .4, 0, .15 - q * .05, .09, .15 - q * .05, jewel(i * .3), GEM); else ball(M, e * len * .5, .16 * (1 - q * .7) - .01, .1 - q * .1, .075 - q * .03, .03, .075 - q * .03, ice, { gloss: 1, glow: .7 }); } if (gem) { const g = max(0, sin(t * 1.5 - q * 4)); star(M, e * len * .5, .24, .1, .95 * g * g, i % 2 ? jewel(i * .3) : 0xffffff, 1.4, 4, t * .3 + i); } if (i === n - 1) { put('cone', M, e * len, 0, -.02, 0, 0, -e * PI / 2, .09, .5, .16, ice, { gloss: 1, glow: .5 }); star(M, e * len * 2, 0, -.1, .55, ice, .5); } } });
        both(e => { tube(R, [[e * .34, .02, .82], [e * .5, .02, 1.15], [e * .46, -.06, 1.4], [e * (.3 + sin(t * 2 + e) * .04 + shock * .2), -.12, 1.55]], .15, .07, c, SHINY); if (!low) for (let i = 0; i < 3; i++) tube(R, [[e * .2, -.32 + i * .01, .3 - i * .22], [e * .48, -.27, .36 - i * .22]], .025, .025, 0x8aa0d8); }); put('cone', R, 0, .2, -.62, -.6, 0, 0, .06, .4, .24, c2, SHINY);
        const m = low ? 3 : 6, P = i => [sin(w * .8 - i * .8) * .05 * i, sin(w - .8 - i * .7) * .055 * i, -.95 - i * (low ? .75 : .4)]; for (let i = 0; i < m; i++) tube(R, [P(i), P(i + 1)], .09 * (1 - i / m * .7), .09 * (1 - (i + 1) / m * .7), blend(c2, ice, i / m), { gloss: 1, glow: i / m * .5 }); if (!low) for (const [x, z, r] of [[-.2, .1, .07], [.22, -.05, .06], [0, -.35, .08], [-.3, -.3, .05], [.28, .32, .05]]) put(gem ? 'spark' : 'ball', R, x, .285 - abs(x) * .12 - abs(z) * .08, z, 0, 0, 0, gem ? r * 1.6 : r, gem ? .09 : .03, gem ? r * 1.6 : r, gem ? jewel(x + z + 1) : ice, gem ? GEM : { gloss: 1, glow: .7 }); glide(R, q => [0, .42, .8 - q * 2.6], 3, .7);
        const H = head(R, 0, .06, .8, .04, 1); eyes(H, .5, .06, -.02, .17, { turn: .75, cross: 0, lid: .2, skin: c }); if (!low) { put('ball', H, 0, -.13, .22, .2, 0, 0, .3, .1 + joy * .03, .06, 0x18205c, MID); smile(H, -.16, .24, .24, 0x18205c, .3); both(e => ball(H, e * .4, -.12, .12, .08, .05, .05, PINK)); } return [H, .4, .5];
      },
    },

    /* ---- Epic: tall, vivid, lit from inside, and leaving light behind ---- */
    {
      id: 'glowstag', plain: 'Lantern Stag', tier: 3, one: 25000, size: 1.45, tall: 4.9, speed: 1.5, line: 'Never lost. Never needed a torch. A bit smug about both.',
      // prop: how far its lanterns have risen. When they go up, so does the stag
      act({ t, shock }) { const c = won(8), r = max(shock * .7, span(.55, 4.9, c, 1.1)); return move(r * (1.05 + sin(t * 1.6) * .1), -r * .1 + sin(t * 1.3) * .05 * r, ease(1.5, 4.1, c) * TAU, sin(t * 1.1) * .07 * r, bump(.12, .55, c) * .85 + bump(4.85, .45, c) * .9 - bump(.6, .7, c) * .45, r); },
      shape({ G, S, t, low, walk, shock, idle, joy, glo, prop: rise }) {
        const c = 0x1c4c86, d = 0x122a5c, pale = 0x9ff4e4, light = 0x5dffd8, warm = 0xffe28a, L = 2.6, st = S / L * TAU, B = trunk(L, .1, .035, 1.95), R = at(B, 0, 0, 0, sin(st * 2 + .6) * .025 * walk - rise * .12), ls = { L, r: .27, r1: .14, lift: .5, bend: .14, duty: .64, l: MID }, kick = (e, f) => sin(t * 3.2 + (e > 0 ? 0 : PI) + f) * .22 * rise;
        // Heavy slow legs, each hoof leaving a ring of light; they paddle when it is off the ground
        const hoof = (F, k) => { put('cone', F, 0, -.1, .04, 0, 0, 0, .23, .26, .25, light, { gloss: .8, glow: .5 }); if (!low && walk > .05) { const q = min(1, k * 1.7); star(F, 0, -.1, .05, .4 + q, light, .8 * (1 - q) * walk, 3); } };
        both(e => { hoof(leg(R, [e * .34, -.05, -.8], [e * .32, .13 + rise * .12, -.85 - rise * .3 + kick(e, 0)], e > 0 ? 0 : .5, c, ls), cycle(L, e > 0 ? 0 : .5)); hoof(leg(R, [e * .36, .05, .6], [e * .33, .13 + rise * .35, .66 + rise * .25 + kick(e, 2)], e > 0 ? .25 : .75, c, ls), cycle(L, e > 0 ? .25 : .75)); });
        // Built like a hill: a high hump over the shoulders, sloping down to the tail
        ball(R, 0, -.02, -.72, .54, .56, .6, c, MID); ball(R, 0, .08, -.1, .6, .64, .95, c, MID); ball(R, 0, .4, .5, .56, .74, .62, c, MID); ball(R, 0, -.16, .05, .5, .48, .9, d, MID); put('drop', R, 0, .1, -1.2, -2.6 - sin(t * 3) * .15, 0, 0, .13, .34, .11, pale, { gloss: .3, glow: .4 });
        if (!low) for (let i = 0; i < 12; i++) { const e = i % 2 ? 1 : -1, k = floor(i / 2), z = -.95 + k * .32; ball(R, e * (.34 + (k % 3) * .06), .42 - (k % 3) * .1 + max(0, z + .3) * .42, z, .06, .055, .06, light, { glow: .7 + .35 * sin(t * 1.2 - z * 2) }); }
        // The head hangs low and forward on a thick neck, and every shake of it reaches the lanterns late
        const shake = sin(t * 4.2) * idle, late = sin(t * 4.2 - 1.3) * idle, nodd = sin(st * 2 - .5) * .07 * walk, hy = .42 + nodd + rise * .45, hz = 1.5 - rise * .12; tube(R, [[0, .42, .5], [0, .55, .95], [0, hy + .16, hz - .35], [0, hy, hz]], .5, .33, c, MID);
        const n = low ? 4 : 13; for (let i = 0; i < n; i++) { const q = (i + .5) / n, x = ((i % 3) - 1) * .2, w1 = sin(t * 1.8 - i * .7) * .06 + sin(st * 2 - 1.6 - q) * .1 * walk + late * .12, y = mixn(hy - .12, -.02, q), z = mixn(hz + .06, .72, q), l = .95 - abs(q - .4) * .5; tube(R, [[x, y, z], [x * 1.4, y - l * .35, z + .06], [x * 1.5 + w1 * .5, y - l * .7, z + w1 * .5 - .04], [x * 1.2 + w1 * 1.3, y - l, z + w1 - .1]], low ? .24 : .17, .02, i % 2 ? pale : light, { gloss: .3, glow: .22 + .12 * sin(t * 1.3 - i) }); }
        const H = at(head(R, 0, hy, hz, .12 - rise * .5, 1.02), 0, 0, 0, 0, shake * .4, -shake * .22); ball(H, 0, 0, 0, .37, .37, .42, c, MID); put('ball', H, 0, -.14, .46, .3, 0, 0, .26, .25, .46, c, MID); ball(H, 0, -.26, .82, .25, .21, .2, d, SOFT); if (!low) both(e => ball(H, e * .1, -.24, 1.0, .05, .04, .03, INK, SHINY)); eyes(H, .3, .08, .2, .145, { turn: .7, cross: 0, lid: .3, skin: c }); both(e => { const E = at(H, e * .32, .1, -.14, -.2, e * .5, -e * (1.35 + sin(t * 2.1 + e) * .09 - shock * .6 + late * .3)); put('ball', E, 0, .28, 0, 0, 0, 0, .14, .32, .07, c, SOFT); if (!low) put('ball', E, 0, .27, .04, 0, 0, 0, .08, .23, .05, pale, SOFT); });
        // Antlers like two great open hands, wider than the stag is long, with lanterns on strings
        const run = i => .7 + .4 * sin(t * 1.5 - i * .8) + glo * .5 + joy * .4, TI = [[1.2, .42, .75, .7], [1.32, .3, .15, .95], [1.4, .42, -.5, 1.1], [1.36, .75, -1.1, .9]], HG = [[1.2, .5, .95, .8], [1.45, .6, -1.15, 1.0], [1.55, .3, -.1, .72]], N = i => ({ gloss: .8, glow: run(i) });
        both(e => {
          const A = at(H, e * .16, .28, -.06, rise * .15, 0, late * .1 + e * sin(st * 2 - 1) * .03 * walk, 1 + joy * .06); tube(A, [[0, 0, 0], [e * .35, .22, -.05], [e * .8, .12, -.1], [e * 1.25, .28, -.12]], .13, .15, light, N(0)); put('ball', A, e * 1.28, .34, -.15, 0, 0, e * .35, .1, .2, .75, light, N(1)); tube(A, [[e * 1.25, .28, 0], [e * 1.3, .22, .5], [e * 1.25, .4, 1.05], [e * 1.0, 1.0, 1.3]], .16, .05, light, N(1)); tube(A, [[e * 1.25, .28, -.2], [e * 1.4, .22, -.8], [e * 1.45, .6, -1.4], [e * 1.25, 1.35, -1.6]], .16, .05, light, N(2));
          TI.forEach(([x, y, z, u], i) => { if (low && i % 2 === 0) return; tube(A, [[e * x, y - .08, z], [e * (x + .12), y + u * .4, z - .06], [e * (x + .02), y + u, z - .1]], .11, .035, light, N(i + 1)); });
          HG.forEach(([x, y, z, l], i) => {
            if (low && i > 1) return; const turn = rise * PI, bx = sin(st * 2 - 1.5 - i * .4) * .16 * walk + sin(t * 1.4 + i * 2 + e) * .06, bz = sin(st * 2 - 1.9 - i * .5) * .26 * walk + sin(t * 1.1 + i) * .05, side = late * .75 + bx + e * sin(turn) * .9, dn = -cos(turn), px = e * x + side * l, py = y + dn * l * (1 - min(.3, side * side * .3)), pz = z + bz * l, r = .15 + joy * .02;
            tube(A, [[e * x, y, z], [e * x + side * l * .4, y + dn * l * .55, z + bz * l * .4], [px, py, pz]], .025, .025, pale, { gloss: .4, glow: .4 }); put('ball', A, px, py + dn * r, pz, 0, 0, side * .5, r, r * 1.35, r, warm, { gloss: 1, glow: 1 + .15 * sin(t * 1.7 + i * 2) }); if (!low) { put('ball', A, px, py, pz, 0, 0, side * .5, r * .75, .05, r * .75, d, MID); put('ball', A, px, py + dn * r * 2.1, pz, 0, 0, side * .5, r * .6, .045, r * .6, d, MID); } if (!low || i) star(A, px, py + dn * r, pz, .95, warm, .5);
          });
        });
        // Light drifts off behind it as it goes, and streams up past it when it floats
        for (let i = 0, m = low ? 2 : 10; i < m; i++) { const q = (t * .28 + i / m) % 1, a = i * 2.4; if (joy > .1) star(G, cos(a) * 1.7, q * 4.8 - rise, sin(a) * 1.7, .32 * sin(q * PI), i % 2 ? warm : light, 1.4, 4); else star(G, sin(a) * .6, 1 + rnd(i) * 2.4 + sin(q * 4 + i) * .2, -1 - q * 2.8, .28 * sin(q * PI) * (.35 + walk * .65), i % 3 ? light : warm, 1.1, i % 2 ? 4 : 0); } star(H, 0, .8, -.1, 2.4, light, .13 + joy * .08); return [H, 1.75, 1.2];
      },
    },
    {
      id: 'neontiger', plain: 'Neon Tiger', tier: 3, one: 50000, size: 1.6, tall: 3.8, speed: 1.7, line: 'Walks softly. Hums faintly. Runs on moonlight.',
      act({ S, t, walk, shock, idle }) { const c = won(8), j = jump(c, .8, 1.1, 1.7), q = j.q > 0 && j.q < 1 ? j.q - .48 : 0; return move(j.y, q * 1.25, 0, 0, j.sq * .9 + shock * .35, span(2.5, 4.6, c, .3)); },
      shape({ G, S, t, low, walk, shock, idle, joy, glo, prop: roar }) {
        const c = 0x32147c, d = 0x1c0a4c, L = 3, st = S / L * TAU, str = ease(.05, .8, idle) * (1 - roar), cy = 0x35f4ff, mg = 0xff3fd0, crouch = shock * .2, wave = z => .6 + (.4 + str * .3) * sin(t * 1.7 + z * 1.7) + glo * .5 + joy * .35 + roar * .3, col = z => blend(mg, cy, hold(.5 + .5 * sin(z * 1.1 + t * .6))), N = z => ({ gloss: .9, glow: wave(z) }), R = at(G, 0, 1.55 - crouch - str * .16 - roar * .3 + sin(st * 2) * .06 * walk + sin(t * 1.6) * .015, 0, shock * .1 + str * .34 - roar * .5, sin(t * 6) * .07 * str + sin(st) * .05 * walk, sin(st) * .06 * walk), mouth = max(roar, shock * .7, idle * (.55 + .35 * sin(t * 1.1)));
        quad(R, .45, .05, .88, .05, -.95, .86, c, { L, r: .32, r1: .22, lift: .36, bend: .2, duty: .66, l: MID, front: str * (1 - walk * .7) * .6 + str * sin(t * 4) * .06 * (1 - walk) }, PROWL, (F, e, f, k) => { ball(F, 0, .02, .12, .28, .18, .33, c, MID); if (!low) { for (const y of [.42, .8]) band(R, F, y, .2, mixn(.32, .22, y) * 1.05, col(f + y), N(f + y)); } star(F, 0, -.05, .1, .55, col(f), .4 * walk * (k < .66 ? 1 - k : 0)); });
        // The body rolls from shoulder to hip, with one long back line
        const sh = e => sin(st + (e > 0 ? 0 : PI)) * .12 * walk; ball(R, 0, 0, -.1, .62, .6, 1.3, c, MID); both(e => { ball(R, e * .32, .14 + sh(e), .82, .4, .56, .5, c, MID); ball(R, e * .32, .1 - sh(e), -.92, .4, .56, .52, c, MID); }); ball(R, 0, -.18, 0, .5, .5, 1.15, d, MID);
        for (const f of low ? [1] : [1, -1]) both(e => { const y0 = (f > 0 ? .14 : .1) + f * sh(e), z0 = f > 0 ? .82 : -.92; for (let i = low ? 0 : -1; i < (low ? 1 : 2); i++) { const a = i * .62, X = b => e * (.32 + .41 * cos(a) * cos(b)), Y0 = b => y0 + .575 * sin(b), Z = b => z0 + .52 * sin(a + (b - .3) * .25) * cos(b), P = (b, o) => [X(b) + e * o, Y0(b), Z(b)]; tube(R, [P(1.15, 0), P(.65, .1), P(.05, .09), P(-.5, 0)], .06, .014, col(z0 + i * .4), N(z0 + i * .4)); } });
        const m = low ? 2 : 5; for (let i = 0; i < m; i++) { const z = -.46 + i / (m - 1) * .84, r = .63 * Math.sqrt(1 - (z / 1.75) ** 2), k = z + .1; both(e => { const y0 = .05 + (z > .5 ? sh(e) : z < -.6 ? -sh(e) : 0); tube(R, [[e * .05, y0 + r * 1.02, z], [e * r * .85, y0 + r * 1.0, z + .1], [e * r * 1.34, y0 + r * .3, z - .06], [e * r * 1.0, y0 - r * .42, z + .12]], .062, .014, col(k), N(k)); if (!low && i % 2) tube(R, [[e * r * .78, y0 + r * .72, z + .22], [e * r * 1.08, y0 + r * .4, z + .2], [e * r * 1.13, y0 + r * .1, z + .16], [e * r * 1.06, y0 - r * .12, z + .2]], .04, .01, col(k + .4), N(k + .4)); }); }
        // The tail draws a line of light behind it
        const T = at(R, 0, .2, -1.35), Q = q => [sin(q * 2.6 - t * 1.5) * .5 * q + sin(st - 1.4 - q) * .25 * walk * q, -.45 * sin(q * PI) + q * q * (1.35 + roar * .9 + str * 1.0), -1.75 * q + q * q * (.15 + str * 1.3)], n = low ? 4 : 10; let p = Q(0); for (let i = 1; i <= n; i++) { const q = Q(i / n), l = i === n || i % 2 === 0; tube(T, [p, q], .17 - i / n * .05, .17 - i / n * .05, l ? col(-2 - i * .2) : c, l ? N(-2 - i * .2) : MID); p = q; } star(T, p[0], p[1], p[2], .9, cy, .7);
        for (let i = 1, w = low ? 3 : 11; i < w; i++) { const q = i / w, x = sin(2.6 - t * 1.5 + q * 1.7) * .5 * (1 + q * .4); star(T, x, p[1] - q * .15, p[2] - q * 2.6 * (.25 + walk * .75), .4 * (1 - q * .6), blend(cy, mg, q), .8 * (1 - q)); }
        const H = head(R, 0, .58 - crouch * .5 + sin(st * 2 + .7) * .03 * walk, 1.5, -.02 - roar * .05 + shock * .1 - str * .5, 1.08); ball(H, 0, 0, 0, .62, .54, .54, c, MID); both(e => { ball(H, e * .38, -.12, .1, .32, .32, .32, c, MID); put('ball', H, e * .44, .44, -.06, 0, 0, -e * (.4 + shock * .6), .2, .22, .09, c, SOFT); put('ball', H, e * .44, .44, -.0, 0, 0, -e * (.4 + shock * .6), .12, .14, .07, mg, { gloss: .5, glow: .6 }); ball(H, e * .17, -.16, .48, .21, .16, .18, 0x7a56d8, MID); });
        put('ball', H, 0, -.02, .48, .2, 0, 0, .15, .12, .26, c, MID); ball(H, 0, -.03, .7, .12, .085, .07, mg, { gloss: 1, glow: .5 }); put('ball', H, 0, -.31 - mouth * .16, .36, mouth * .55, 0, 0, .25, .11, .28, 0x7a56d8, MID); gem(H, .24, .12, .42, .15, 0xfff04a, .3, c); if (mouth > .1) { put('ball', H, 0, -.29 - mouth * .07, .42, mouth * .3, 0, 0, .2, .05 + mouth * .13, .22, 0x2a0618, SHINY); both(e => { put('cone', H, e * .13, -.2, .56, PI, 0, 0, .045, .2, .045, WHITE, { gloss: 1, glow: .25 }); if (!low) put('cone', H, e * .1, -.42 - mouth * .1, .56, 0, 0, 0, .035, .13, .035, WHITE, { gloss: 1, glow: .25 }); }); }
        both(e => { for (let i = 0; i < (low ? 1 : 3); i++) tube(H, [[e * .4, .1 - i * .17, .42 - i * .02], [e * .62, .16 - i * .2, .2]], .04, .012, col(2 + i * .3), N(2 + i * .3)); if (!low) { tube(H, [[e * .1, .32, .46], [e * .3, .44, .34]], .04, .012, col(2.2), N(2.2)); for (const y of [-.06, .04]) tube(H, [[e * .26, -.16, .58], [e * .86, y - .1, .46 + sin(t * 2 + y * 9) * .02]], .014, .005, cy, { glow: .7 }); } }); put('spark', H, 0, .42, .4, -.5, 0, 0, .06, .16, .05, cy, N(2.4));
        // The roar goes out as rings of light
        if (roar > .05) for (let i = 0; i < 3; i++) { const q = (t * .55 + i / 3) % 1; star(H, 0, -.2, .9 + q * 1.6, .5 + q * 1.9, i % 2 ? mg : cy, .5 * sin(q * PI) * roar, 3); } star(R, 0, .2, 0, 2.6, mg, .1 + joy * .06); return [H, .7, .82];
      },
    },
    {
      id: 'auroracrane', plain: 'Aurora Crane', tier: 3, one: 90000, size: 1.65, tall: 5.2, speed: 1.6, line: 'Dances when it is happy. Dances better when it is watched.',
      act({ t, shock, idle }) { const c = won(9), a = jump(c, 1.0, 1.5, 1.5), y = a.y, s1 = a.sq, sail = ease(.05, .95, idle) * .72, b = jump(c, 4.2, 1.3, 1.0); return move(y + b.y + shock * .3, 0, ease(1.1, 2.6, c) * TAU - ease(4.2, 5.5, c) * TAU, sin(t * .8) * .015, (s1 + b.sq) * .5, max(shock, sail, span(.6, 3.1, c, .5), span(3.9, 6.2, c, .5))); },
      shape({ G, S, t, low, walk, shock, idle, joy, glo, prop: fly }) {
        const c = 0x2437c9, d = 0x121a6b, w = 0xeaf4ff, gold = 0xffd24a, L = 2.4, st = S / L * TAU, cw = won(9), bow = span(3.0, 4.1, cw, .45), one = idle, lights = [0x36ffc6, 0x3fd8ff, 0x7d8bff, 0xc45cff, 0xff5fc8], lit = i => ({ gloss: .7, glow: .55 + .3 * sin(t * 1.4 - i * .55) + joy * .25 + glo * .4 }), R = at(trunk(L, .05, .012, 2.45), 0, 0, 0, -.12 - fly * .3 + bow * .55), aur = i => lights[((i % 5) + 5) % 5];
        // Long legs, folded up on landing and lifted high in between
        both(e => { const tuck = fly * hold(now.up * 2) + (e > 0 ? one * (1 - walk) : 0), F = leg(R, [e * .2, -.25, -.15], [e * .2, .08 + tuck * .75, -.05 - tuck * .15], e > 0 ? .5 : 0, d, { L, r: .15, r1: .06, lift: .8, bend: -.34 - tuck * .7, duty: .58, l: MID }); for (const x of low ? [0] : [-1, 0, 1]) tube(F, [[0, 0, 0], [x * .15, -.04 - tuck * .15, .34 - tuck * .1]], .05, .025, gold, MID); });
        put('ball', R, 0, 0, -.1, -.1, 0, 0, .5, .52, .92, c, MID); ball(R, 0, .02, .42, .38, .42, .46, w, SOFT);
        // Tail streamers: an aurora of its own, always arriving a moment later
        const n = low ? 4 : 11; for (let i = 0; i < n; i++) {
          const x = i / (n - 1) - .5, m2 = 1 - abs(x) * .7, a = t * 1.3 - abs(x) * 1.4 + i * .5, wv = q => sin(a - q * 2.2) * .24 * q + sin(st * 2 - 1.5 - q) * .1 * walk * q, up = fly * .9 + walk * .35, len = (3.4 - abs(x) * 1.2) * (1 + walk * .12), ex = x * 3.3 * (1 - fly * .25) + wv(1.3) * 1.4, ey = -1.75 + abs(x) * .5 + up * 1.6 + wv(1.4), ez = -.8 - len;
          tube(R, [[x * .5, .16, -.75], [x * 1.4 + wv(.5) * .5, 1.25 * m2 - up * .3 + wv(.4), -.9 - len * .3], [x * 2.8 + wv(.9), .95 * m2 + up * .3 + wv(1), -.8 - len * .8], [ex, ey, ez]], .13, .055, aur(i), lit(i)); put('ball', R, ex, ey, ez, .5, 0, 0, .15, .26, .1, i % 2 ? gold : aur(i + 2), lit(i + 1)); if (!low) star(R, ex, ey, ez, .7, aur(i), .55);
        }
        // Wings: folded along the back, or a fan of light feathers that beats from the shoulder and ripples to the ends
        const beat = sin(t * 3.4) * fly, m = low ? 5 : 11; both(e => { const W = at(R, e * .36, .24, .22, 0, 0, e * (fly * .55 + beat * .32)); tube(W, [[0, 0, 0], [e * .3 * fly, .16, -.05], [e * .85 * fly, .2, .02 - (1 - fly) * .4], [e * 1.35 * fly, .16, -.05 - (1 - fly) * .75]], .2, .1, c, MID); for (let i = 0; i < m; i++) { const q = i / (m - 1), F = at(W, e * (.15 + q * 1.2) * fly + e * (1 - fly) * .1, .1 + q * .05 - (1 - fly) * q * .3, -.05 - (1 - fly) * (.1 + q * .55), 0, 0, 0), a = mixn(.08, 1.62, q) * fly + .06, len = mixn(.95, 1.85, sin(q * 1.9)) * mixn(.62, 1, fly), rip = sin(t * 3.4 - .5 - q * 1.3) * .3 * fly * q; const tx = e * sin(a) * len, tz = -cos(a) * len, ty = -.12 * (1 - fly) - .1 + rip; tube(F, [[0, 0, 0], [tx * .35, .06, tz * .35], [tx * .7, .06 + rip * .4, tz * .7], [tx, ty, tz]], .13, .05, q < .35 ? c : i % 2 ? 0x3a62f0 : c, MID); if (!low || i % 2) { tube(F, [[tx * .72, .05 + rip * .45, tz * .72], [tx * 1.06, ty, tz * 1.06]], .095, .03, aur(i), lit(i + 2)); } } });
        // The neck: the head stays still while the body walks under it, then swings on
        const nod = (sin(st * 2) * .22 + sin(st * 4) * .06) * walk, song = span(2.6, 3.2, cw) + joy * .15, hy = 2.05 - bow * 1.5 + shock * .15 - idle * .25, hz = .95 + nod + bow * .85 - fly * .1 - idle * .15, sx = sin(t * .9) * .05; tube(R, [[0, .15, .55], [0, .5, 1.3], [sx, 1.2 - bow * .8, .35 + nod * .3 + bow * .8], [sx, hy, hz - .05]], .28, .13, w, SOFT); if (!low) for (let i = 0; i < 3; i++) tube(R, [[(i - 1) * .14, .42, .82], [(i - 1) * .2, .2, 1.02], [(i - 1) * .22 + sin(t * 1.6 + i) * .05, -.05, 1.0], [(i - 1) * .2 + sin(t * 1.6 + i - .6) * .1, -.35, .9]], .1, .015, aur(i + 1), lit(i));
        const H = head(R, sx, hy, hz, .16 + fly * .25 - bow * .3 - song * .35, 1.05); ball(H, 0, 0, 0, .25, .25, .31, c, MID); put('cone', H, 0, -.02, .2, PI / 2 + .06, 0, 0, .1, .92, .085, gold, { gloss: .8, glow: .15 }); put('ball', H, 0, .15, .04, .1, 0, 0, .17, .13, .24, 0xff3f6e, { gloss: .8, glow: .45 }); eyes(H, .19, .04, .13, .115, { turn: .8, cross: 0, lid: .3, skin: c });
        const k = low ? 3 : 7; for (let i = 0; i < k; i++) { const x = i / (k - 1) - .5, sw = sin(t * 1.7 - 1 + x * 2) * .08 + nod * -.3; tube(H, [[x * .08, .2, -.1], [x * .5, .65, -.12], [x * 1.0, 1.0, -.25 + sw], [x * 1.45, 1.12 - abs(x) * .5, -.55 + sw * 2]], .035, .02, gold, { gloss: .8, glow: .5 }); ball(H, x * 1.45, 1.12 - abs(x) * .5, -.55 + sw * 2, .09, .09, .09, aur(i), lit(i)); }
        for (let i = 0, p = low ? 3 : 12; i < p; i++) { const q = (t * .24 + i / p) % 1, a = i * 2.4; if (fly > .3) star(G, cos(a + q * 3) * (1 + q * 1.6), .4 + q * 4.4, sin(a + q * 3) * (1 + q * 1.6), .36 * sin(q * PI) * fly, aur(i), 1.4, 4); else star(R, sin(a) * .7, -.2 + sin(a * 2) * .5 - q * .7, -2 - q * 2.6, .3 * sin(q * PI) * (.4 + walk * .6), aur(i), 1.1, i % 2 ? 4 : 0); } star(R, 0, .2, -.6, 2.6, 0x3fd8ff, .1 + fly * .08); return [H, 1.2, 1.1];
      },
    },

    /* ---- Three more for the middle of the ladder ---- */
    {
      id: 'boxingshrimp', plain: 'Boxing Shrimp', tier: 2, one: 10000, size: 1.12, tall: 2.9, speed: 1.5, line: 'Undefeated. Mostly against rocks.',
      // prop: how much it has its guard up over its eyes
      act({ t, shock, idle, walk }) {
        const c = won(), j = jump(c, .55, .75, .85), fight = max(idle, span(1.75, 3.7, c)), lap = span(3.9, 6.4, c), b = abs(sin(t * 4));
        return move(j.y + b * .1 * fight + shock * .12, -bump(.5, .7, c) * .4 - shock * .22 - lap * .2, ease(.55, 1.3, c) * TAU + ease(3.9, 6.3, c) * TAU, sin(t * 4) * .09 * fight, j.sq + shock * .35 + (.5 - b) * .22 * fight, shock, sin(t * 2) * .16 * fight * (1 - walk) - shock * .45);
      },
      shape({ G, S, t, low, walk, shock, idle, joy }) {
        const teal = 0x0fb89c, blue = 0x1687e0, red = 0xff4a2a, gold = 0xffb52a, pink = 0xff5fb0, L = .95, st = S / L * TAU, cw = won(), lap = span(3.9, 6.4, cw), fan = .55 + max(lap, shock, joy * .5) * .6, R = trunk(L, .05, .04, .98), M2 = { gloss: .95, glow: .1 };
        // An arched back made of plates, and a ripple that runs from the head to the tail
        const n = low ? 5 : 8, P = q => [sin(st * .5 - q * 3) * .05 * walk + sin(t * 1.6 - q * 2) * .03, .1 + sin(q * PI) * .34 + (1 - q) ** 2 * .5 - q * q * .3 + sin(st - q * 4) * .035 * walk, .75 - q * 2.05];
        for (let i = 0; i < n; i++) { const q = i / (n - 1), p = P(q), w = .5 - q * .13; put('ball', R, p[0], p[1], p[2], -.5 + q * 1.1, 0, 0, w, .44 - q * .12, low ? .36 : .27, i % 2 ? blue : teal, M2); if (!low && i) put('hoop', R, p[0], p[1], p[2] + .1, PI / 2 - .5 + q * 1.1, 0, 0, w * .84, .07, (.44 - q * .12) * .86, i % 2 ? gold : red, SHINY); }
        const Tl = P(1), F = at(R, Tl[0], Tl[1], Tl[2] - .1, -.25 - lap * .7 - shock * .6 + sin(st - 4) * .12 * walk); for (let i = 0, m = low ? 3 : 5; i < m; i++) { const a = (i / (m - 1) - .5) * 2 * fan, x = sin(a) * .5, z = -cos(a) * .5; put('ball', F, x, 0, z, 0, PI + a, 0, .19, .07, .42, [pink, gold, blue, gold, pink][low ? i * 2 : i], M2); if (!low) ball(F, sin(a) * .78, .05, -cos(a) * .78, .09, .05, .09, 0xffffff, { gloss: 1, glow: .5 }); }
        // Six quick thin legs, three down at a time
        for (let i = 0; i < 6; i++) { const e = i % 2 ? 1 : -1, k = floor(i / 2) - 1; leg(R, [e * .34, 0, .1 - k * .38], [e * (.74 - abs(k) * .06), .06, .12 - k * .52], (k + (e > 0 ? 1 : 2)) % 2 ? .5 : 0, red, { L, r: .085, r1: .05, lift: .26, bend: -k * .12, l: SHINY }); }
        if (!low) for (let i = 0; i < 6; i++) { const e = i % 2 ? 1 : -1, q = .5 + floor(i / 2) * .16, p = P(q); put('ball', R, e * .2, p[1] - .34, p[2], sin(t * 4 - q * 9) * .7, 0, e * .3, .1, .22, .05, pink, SHINY); }
        const H = head(R, 0, .52, .92, -.08 + lap * -.2, 1); ball(H, 0, 0, 0, .44, .42, .46, teal, M2); ball(H, 0, -.14, .2, .34, .26, .32, gold, SHINY); smile(H, -.16, .52, .13, 0x4a1030, .6);
        // Eyes on stalks that never agree, except about a near miss
        both(e => {
          const calm = 1 - shock, E = at(H, e * .2, .26, .1, sin(t * 1.1 + e * 1.4) * .28 * calm + sin(st - 1) * .06 * walk, sin(t * .8 + e * 2) * .6 * calm, -e * (.32 + sin(t * 1.3 + e) * .14 - shock * .1)), y = .56 + shock * .2, shut = (t * .27 + (e > 0 ? .13 : 0)) % 1 > .96;
          tube(E, [[0, -.05, 0], [0, y - .1, 0]], .1, .08, blue, SHINY); ball(E, 0, y, 0, .23, .27, .22, 0x9a5cff, { gloss: 1, glow: .3 }); ball(E, 0, y, .13, .09, shut ? .03 : .19, .12, INK, SHINY); if (!low) put('bead', E, .06, y + .1, .24, 0, 0, 0, .05, .05, .03, 0xffffff, { glow: 1 });
          put('ball', H, e * .5, .02, .3, .2, e * (.8 + sin(t * 2.4 + e) * .12), -e * (.5 + shock * .5) + sin(st - 1.5) * .1 * walk, .3, .05, .2, pink, M2);
          const wv = sin(t * 1.9 + e) * .12 + sin(st - 2) * .1 * walk; tube(H, [[e * .12, .16, .38], [e * .3, .7, .9 - walk * .3], [e * .6, 1.05 + wv, .6 - walk * .7], [e * .85, .95 + wv * 2, -.1 - walk * .8]], .03, .012, gold, SHINY);
        });
        // The gloves: tucked in under the chin, thrown one at a time, or held up high
        const fight = max(idle, span(1.75, 3.7, cw)) * (1 - shock), upper = span(.5, 1.5, cw, .22); both(e => {
          const hit = max(0, sin(t * 7.5 + (e > 0 ? PI : 0))) ** 2 * fight, u = max(lap, e > 0 ? upper : 0), x = e * mixn(.36 - hit * .16, .5, u) * (1 - shock * .35), y = mixn(mixn(-.16 + sin(st + e) * .05 * walk, .1, hit), 1.42 + sin(t * 4 + e) * .06, u) + shock * .72, z = mixn(1.12 + hit * .85, .85, u) + shock * .1;
          tube(R, [[e * .3, .2, .7], [e * .62, -.28 + u * .5, .8 + hit * .3], [e * .6, -.36 + u * 1.0 + shock * .4, 1.0 + hit * .4], [x, y, z - .12]], .13, .11, blue, M2); ball(R, x, y, z, .25, .25, .3, red, { gloss: 1, glow: .18 }); if (!low) put('hoop', R, x, y, z - .19, PI / 2, 0, 0, .15, .09, .15, WHITE, SHINY);
          if (hit > .5) { star(R, x, y, z + .32, (hit - .5) * 2.1, 0xfff0b0, 1.3, 4); if (!low) star(R, x, y, z + .3, (hit - .5) * 1.5, 0x6fe8ff, .5, 3); }
        });
        if (!low) star(R, .1, .62, .2 + sin(t * .7) * .7, .5, 0xd8fff4, .9, 4, t * .3); return [H, 1.0, .75];
      },
    },
    {
      id: 'frostmammoth', plain: 'Frost Mammoth', tier: 3, one: 42000, size: 1.5, tall: 4.4, speed: 1.15, line: 'Brings its own weather. Forgets nothing, especially you.',
      act({ S, t, walk, shock }) { const c = won(), rear = span(.35, 1.45, c, .4), land = bump(1.4, .4, c), sway2 = span(2.1, 5.6, c, .5); now.yaw = sin(S / 3 * TAU) * .05 * walk; return move(rear * .5 + shock * .22, -rear * .52 - shock * .24, 0, sin(c * 2.6) * .07 * sway2, land * 1.0 - rear * .25 - shock * .15, max(rear, span(2.2, 5.4, c, .5))); },
      shape({ G, S, t, low, walk, shock, idle, joy, glo, prop: up }) {
        const c = 0x3a3796, d = 0x292668, pale = 0x7c86ee, ice = 0x9af2ff, L = 3, st = S / L * TAU, cw = won(), I = { gloss: 1, glow: .5 + glo * .3 }, late = sin(st * 2 - 1.3) * .09 * walk, R = trunk(L, .09, .05, 2.15), v = t * .36 % 1;
        quad(R, .56, -.3, .8, -.3, -.95, .95, d, { L, r: .42, r1: .36, lift: .42, bend: .08, duty: .68, y: .26 }, PROWL, (F, e) => { ball(F, 0, -.06, .06, .42, .2, .44, d, SOFT); for (const x of low ? [0] : [-1, 0, 1]) ball(F, x * .2, -.1, .42 - abs(x) * .06, low ? .3 : .11, .1, .1, ice, I); });
        ball(R, 0, .12, -.35, 1.0, .92, 1.25, c, SOFT); ball(R, 0, .52, .42, .82, .78, .78, c, SOFT); if (!low) ball(R, 0, .2, -1.0, .84, .84, .66, c, SOFT);
        // The coat: long locks that hang to the knees and swing after every step, each tipped with frost
        for (let i = 0, n = low ? 9 : 26; i < n; i++) { const a = i / n * TAU + .12, x = sin(a), z = cos(a), k = .85 + rnd(i) * .3, sw = late * (z > 0 ? 1 : -1) + sin(t * 1.3 + i) * .03, w = low ? .4 : .24; tube(R, [[x * .84, .2, z * 1.12 - .22], [x * 1.1, -.2, z * 1.38 - .24], [x * 1.12 + sw * .5, -.6 * k, z * 1.4 - .24 + sw], [x * 1.02 + sw, -1.08 * k, z * 1.3 - .24 + sw * 2.4]], w, .05, i % 3 === 0 ? pale : i % 3 === 1 ? c : 0x4d4fc0, { gloss: .2, glow: i % 3 === 0 ? .22 : .05 }); }
        if (!low) for (let i = 0; i < 9; i++) { const a = (rnd(i + 2) - .5) * 1.9, z = .75 - i * .22; put('spark', R, sin(a) * .92, .24 + cos(a) * (z > .1 ? 1.0 : .82), z, a * .3, i, -a, .08, .16, .08, ice, { gloss: 1, glow: .8 }); }
        tube(R, [[0, .3, -1.5], [0, .2, -1.85], [late * 2, -.2, -1.95], [late * 4 + sin(t * 1.4) * .12, -.6, -1.9]], .1, .06, d, SOFT); ball(R, late * 4 + sin(t * 1.4) * .12, -.68, -1.9, .13, .22, .13, pale, SOFT);
        const lift = max(up, shock * .8), H = head(R, 0, .82, 1.5, .04 + sin(st * 2 + .6) * .04 * walk - lift * .3 + idle * .1, 1); ball(H, 0, 0, 0, .64, .68, .6, c, SOFT); ball(H, 0, .56, -.1, .46, .46, .44, c, SOFT); ball(H, 0, -.26, .34, .4, .4, .34, 0x4d4fc0, SOFT);
        for (let i = 0, n = low ? 3 : 7; i < n; i++) { const x = i / (n - 1) - .5; tube(H, [[x * .3, .92, -.12], [x * .7, 1.12, .12], [x * 1.0, .72, .5 + late * .4], [x * 1.05 + sin(t * 1.5 + i) * .02, .4 + abs(x) * .1, .58 + late * .6]], low ? .24 : .15, .045, i % 2 ? pale : 0x4d4fc0, SOFT); }
        // Ears: one beat late when walking, spread like sails in a fright
        both(e => { const E = at(H, e * .54, .16, -.1, 0, e * (.95 - shock * .75 - up * .3 + sin(t * 1.6 + e * .4) * .1 + late * 1.6), -e * (.12 + shock * .2)); put('ball', E, e * .3, -.1, 0, 0, 0, 0, .4, .5, .09, d, SOFT); if (!low) put('ball', E, e * .3, -.12, .05, 0, 0, 0, .28, .36, .07, 0xb06ad8, SOFT); });
        eyes(H, .35, .1, .46, .15, { turn: .45, cross: .02, lid: .3, skin: c });
        // Tusks of clear ice, with a light that slides along them
        both(e => { const T = [[e * .32, -.34, .42], [e * .62, -1.12, 1.0], [e * 1.0, -.95, 1.95], [e * .42, .02, 2.05]]; tube(H, T, .16, .045, ice, I); if (!low) tube(H, [[e * .3, -.28, .34], [e * .37, -.46, .54]], .2, .19, 0x4d5fd0, SOFT); const q = t * .22 % 1, u = 1 - q, A = i => u ** 3 * T[0][i] + 3 * u * u * q * T[1][i] + 3 * u * q * q * T[2][i] + q ** 3 * T[3][i]; star(H, A(0) + e * .12, A(1) + .06, A(2) + .1, .85 * sin(q * PI), 0xffffff, 1.3, 4, t * .3); });
        // The trunk. Standing about, it scoops up snow, puts it on its own head, and looks pleased
        const dn = span(.0, .5, v, .2) * idle, hat = span(.36, .82, v, .16) * idle, T = lift * (1 - idle), sw = sin(t * 1.5) * .16 + late, x3 = sw * (1 - T), ex = [sw * .5, mixn(-1.0, .15, T) - dn * .1 + hat * .9, mixn(.75, 1.5, T) + hat * .7], tip = [x3 + sin(t * 3) * .08 * T, mixn(mixn(-1.72, -2.25, dn), 1.4, max(T, hat * .92)), mixn(mixn(.72, 1.0, dn), 1.3 - hat * .75, max(T, hat))];
        tube(H, [[0, -.12, .5], [0, -.5, 1.02 + T * .3], ex, tip], .27, .13, 0x4d4fc0, SOFT); if (!low) for (let i = 0; i < 3; i++) put('hoop', H, 0, -.26 - i * .13 + T * i * .06, .68 + i * .08, .65, 0, 0, .2 - i * .012, .05, .2 - i * .012, c, SOFT); ball(H, tip[0], tip[1], tip[2], .15, .13, .15, 0xb06ad8, SOFT);
        if (idle > .05) { const s = ease(.42, .56, v) * (1 - ease(.86, .98, v)) * idle; if (s > .02) ball(H, sin(t * 3) * .03, 1.02 + s * .08, 0, .42 * s, .26 * s, .4 * s, 0xf4fbff, { gloss: .3, glow: .2 }); }
        // The stamp: ice springs up in a ring, and stands there until the show is over
        const grow = cw > 1.4 && cw < 6.6; if (grow) for (let i = 0, n = low ? 6 : 13; i < n; i++) { const a = i / n * TAU + .2, r = 2.0 + rnd(i) * .5, h = (.75 + rnd(i + 5) * .9) * ease(1.45 + rnd(i) * .2, 1.85 + rnd(i) * .2, cw) * (1 - ease(5.7, 6.5, cw)); if (h > .02) put('cone', G, cos(a) * r, -.03, sin(a) * r, sin(a) * .3, 0, -cos(a) * .3, .2, h, .2, i % 3 ? ice : 0xc9a8ff, I); }
        const blow = span(2.2, 5.2, cw, .5); for (let i = 0, n = low ? 4 : 16; i < n; i++) { const q = (t * .28 + i / n) % 1, a = i * 2.4 + t * .15; if (blow > .02 && i % 2) star(H, tip[0] + sin(a) * q * 1.7, tip[1] + .2 + q * 1.3, tip[2] + cos(a) * q * 1.4, .5 * sin(q * PI) * blow, i % 4 === 1 ? 0xffffff : ice, 1.4, 4, a); else star(G, cos(a) * 1.9, 4 - q * 3.8, sin(a) * 2.1, .3 * sin(q * PI), i % 4 ? 0xd8f6ff : 0xc9a8ff, 1.2, 4, a); }
        star(R, 0, -.2, 0, 3.6, 0x5f8cff, .13 + glo * .05); return [H, 1.12, .75];
      },
    },
    {
      id: 'skyjelly', plain: 'Sky Jelly', tier: 3, one: 70000, size: 1.45, tall: 4.3, speed: 1.3, hover: .35, line: 'Has no bones, no brain and no worries.',
      // prop: how far the arms are flung out
      act({ S, t, walk, shock, idle }) {
        const c = won(), p = sin(t * 2.2 + S * .4), rise = span(.7, 4.9, c, .7), hic = idle > .01 ? bump(.42, .12, t * .36 % 1) * idle : 0;
        return move(p * .12 + rise * .75 + shock * .5 + hic * .28 - bump(.3, .5, c) * .15, .2 * walk + sin(t * .7) * .04, ease(.6, 5, c) * TAU * 2, sin(t * .9) * .06, bump(.3, .45, c) * .8 - hic * .8, span(.8, 4.9, c, .7));
      },
      shape({ G, S, t, low, walk, shock, idle, joy, glo, prop: fling }) {
        const deep = 0x5a2be0, vio = 0x8a4cff, pink = 0xff5fc4, cyan = 0x4ff0ff, gold = 0xffd36a, w = t * 2.2 + S * .4, pump = sin(w - .5), wide = 1 + pump * .1 + fling * .12 - shock * .22, high = 1 - pump * .09 + shock * .14, R = at(G, 0, 2.75, 0, 0, 0, 0), B = at(R, 0, 0, 0, 0, 0, 0, wide, high, wide), I = { gloss: 1, glow: .32 + glo * .2 }, HOT = { gloss: 1, glow: .85 }, tone = i => [cyan, pink, gold, vio][i % 4];
        // The bell: a glossy dome over a warm lamp, with lines of light running down it
        put('ball', B, 0, 0, 0, 0, 0, 0, 1.25, 1.28, 1.25, deep, { ...I, clip: -.12 }); ball(B, 0, -.08, 0, 1.13, .3, 1.13, pink, HOT); ball(B, 0, 1.2, 0, .24, .12, .24, gold, HOT);
        for (let i = 0, n = low ? 6 : 12; i < n; i++) { const a = (i + .5) / n * TAU, s = sin(a), c = cos(a); tube(B, [[s * .2, 1.25, c * .2], [s * .8, 1.18, c * .8], [s * 1.24, .62, c * 1.24], [s * 1.25, .0, c * 1.25]], .035, .075, tone(i), HOT); }
        for (let i = 0, n = low ? 8 : 18; i < n; i++) { const a = i / n * TAU, l = sin(w - 1.4) * .1 + sin(a * 3 + t * 1.5) * .05, r = 1.2 + l * .6 - shock * .1; ball(B, sin(a) * r, -.12 + l * .5, cos(a) * r, low ? .36 : .23, .19, low ? .36 : .23, i % 2 ? vio : 0xb27aff, I); }
        // Long thin arms, each a little later than the bell; they stream behind, bunch up in a fright, and fly out like a carousel
        for (let i = 0, n = low ? 7 : 14; i < n; i++) {
          const a = (i + .3) / n * TAU, s = sin(a), c = cos(a), k = 1 - shock * .5, long = (2.1 + rnd(i) * .45) * k, o = fling * (1.0 + rnd(i + 4) * .3), wv = j => sin(w - .8 - j * 1.1 + i * 1.7) * (.1 + j * .05) * (1 - shock * .5), back = -walk * (.9 + rnd(i) * .3) * (1 - fling), y = -.2 - long * (1 - fling * .72) + fling * wv(3);
          const x3 = s * (.85 + o * 1.05) + wv(3), z3 = c * (.85 + o * 1.05) + back + wv(2) * .5; tube(R, [[s * 1.08 * wide, -.15, c * 1.08 * wide], [s * (1.1 + o * .5) + wv(1), mixn(-.2, y, .33), c * (1.1 + o * .5) + back * .2], [s * (.95 + o * .8) + wv(2), mixn(-.2, y, .7), c * (.95 + o * .8) + back * .6], [x3, y, z3]], .075, .03, tone(i), I); if (!low) ball(R, x3, y, z3, .085, .085, .085, tone(i), { gloss: 1, glow: 1 });
        }
        for (let i = 0, n = low ? 3 : 4; i < n; i++) { const a = i / n * TAU + .6, s = sin(a), c = cos(a), wv = j => sin(w - 1.2 - j + i * 2) * .13; let p = [s * .3, -.1, c * .3]; for (let j = 1, m = low ? 2 : 4; j <= m; j++) { const q = j / m, z = [s * (.3 + fling * q * .7) + wv(q * 3), -.1 - q * 1.6 * (1 - fling * .4) * (1 - shock * .5), c * (.3 + fling * q * .7) - walk * q * q * .6]; tube(R, [p, z], .2 - q * .1 + .06, .2 - q * .13, j % 2 ? pink : 0xffa0dc, I); p = z; } }
        const H = at(B, 0, .42, .62, -.12 - shock * .1, now.look * .4, 0); eyes(H, .42, .06, .46, .22, { turn: .32, cross: .04, lid: .3 + idle * .1, skin: vio }); if (!low) both(e => ball(H, e * .66, -.17, .4, .11, .06, .05, pink, HOT)); smile(H, -.14, .62, .14, 0x2a0a50, .6);
        // Hiccups: out pops a baby one, which goes for a little float and bursts. Three of them come to the party
        const v = t * .36 % 1, many = joy > .1 && fling > .05 ? low ? 1 : 3 : idle > .05 ? 1 : 0; for (let i = 0; i < many; i++) {
          const party = fling > .05, q = party ? 1 : hold((v - .44) / .5), a = party ? -t * 1.4 + i / many * TAU : 1.2 + q * 1.6, k = party ? fling : sin(min(1, q * 5, (1 - q) * 9) * PI / 2) * idle, r = party ? 2.0 : .9 + q * .9; if (k < .03) continue;
          const M = at(R, sin(a) * r, party ? .5 + sin(t * 2 + i * 2) * .25 : -.3 + q * 1.5, cos(a) * r, 0, 0, sin(t * 3 + i) * .15, k * .34); put('ball', M, 0, 0, 0, 0, 0, 0, 1, 1.05, 1, tone(i), { ...I, clip: -.15 }); ball(M, 0, -.1, 0, .9, .25, .9, WHITE, I); for (let j = -1; j < 2; j++) tube(M, [[j * .5, -.2, 0], [j * .55 + sin(t * 3 + j) * .2, -1.5, -.2]], .14, .05, tone(i), I); if (!low) both(e => ball(M, e * .36, .28, .88, .13, .17, .08, INK, SHINY));
        }
        for (let i = 0, n = low ? 4 : 14; i < n; i++) { const q = (t * .2 + i / n) % 1, a = i * 2.4 + t * .2, r = 1 + q * .8 + fling * 1.2; star(R, sin(a) * r, .6 - q * 2.7, cos(a) * r - walk * q * 1.2, .34 * sin(q * PI), tone(i), 1.3, i % 3 ? 4 : 0, a); }
        if (fling > .02) for (let i = 0; i < (low ? 1 : 2); i++) { const q = (t * .4 + i / 2) % 1; star(R, 0, -.2, 0, 1.6 + q * 3.2, i ? pink : cyan, .5 * sin(q * PI) * fling, 3); }
        star(R, 0, .2, 0, 3.0, pink, .16 + glo * .05 + fling * .06); return [H, .95, .6];
      },
    },
  ];
  Herd.join(HERD);
})();
