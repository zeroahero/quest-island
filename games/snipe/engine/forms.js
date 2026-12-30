// The mystery animal, everything it turns into before the last form, and the things the dart meets on its way.
// Every form stands on y = 0, looks down +z, and is our own design. p is { shock, look, sit } where it makes sense.
window.Forms = (() => {
  const { sin, cos, PI, max, min, abs } = Math, { add, tube, dot, at, point, ID } = Clay, { hold, mixn, rnd } = Cast;
  const BRASS = { metal: 1, gloss: .85 }, SHINY = { gloss: 1 }, SOFT = { gloss: .12 }, CREAM = 0xe2bd86, PALE = 0xf6e3c2, WINE = 0x9c1238, GOLD = 0xe9b949, SHELL = 0xfff0cf;

  function eye(M, x, y, z, r, { shock = 0, lid = 0, px = 0, py = 0, turn = 0, skin = CREAM } = {}) {
    const E = at(M, x, y, z, 0, turn, 0, r * (1 + shock * .3)), q = mixn(.56, .32, shock); add('ball', E, 0xfffdf5, SHINY); add('ball', at(E, px, py, .72, 0, 0, 0, q, q, .32), 0x241038, SHINY); add('bead', at(E, px + .18, py + .24, 1.0, 0, 0, 0, .15), 0xffffff, { glow: 1 });
    if (lid > 0) add('ball', at(E, 0, 0, 0, mixn(-1.2, .5, lid), 0, 0, 1.1), skin, { clip: 0, gloss: .2 });
  }
  const blinks = (t, n = 0) => (t * .37 + n) % 1 > .95 ? 1 : 0;

  // Nobody knows what it is. A walking heap of hair with a question mark for a tail.
  function mystery(M, p, t) {
    const { shock = 0, look = 0, squash = 0, dance = 0 } = p, hop = dance ? abs(sin(t * 8)) * .5 : abs(sin(t * 2.2)) * .05, R = at(M, 0, hop, 0, 0, 0, dance ? sin(t * 8) * .22 : sin(t * 1.1) * .03, 1 + squash * .3, 1 - squash * .4, 1 + squash * .3), hair = [0x6b2f9a, 0x8a3fb8, 0xa552c8];
    for (const e of [-1, 1]) { const up = dance ? max(0, sin(t * 8 + (e > 0 ? PI : 0))) * .3 : 0; tube(R, [[e * .45, 1.1, 0], [e * .75, .7 + up, .1], [e * .5, .4 + up, .05], [e * .55, .1 + up, .05]], .09, .08, 0xffb02e, { gloss: .5 }); for (const k of [-.18, 0, .18]) tube(R, [[e * .55, .08 + up, .05], [e * .55 + k, .05 + up, .38]], .07, .05, 0xffb02e, { gloss: .5 }); }
    add('ball', at(R, 0, 2.0, 0, 0, 0, 0, 1.22, 1.3, 1.1), hair[0], SOFT);
    for (let k = 0; k < 6; k++) for (let i = 0; i < 15; i++) { const a = (i + k * .5) / 15 * 2 * PI, y = 3.15 - k * .37, r = 1.18 * Math.sqrt(max(.05, 1 - ((y - 2) / 1.35) ** 2)), sw = sin(t * 2.6 + i + k) * .07, len = .75 + rnd(i + k * 17) * .3; if (sin(a) > .55 && k > 0 && k < 3) continue; tube(R, [[cos(a) * r * .8, y + .1, sin(a) * r * .75], [cos(a) * r * 1.15, y, sin(a) * r * 1.1], [cos(a) * r * 1.25 + sw, y - len * .6, sin(a) * r * 1.2], [cos(a) * r * 1.16 + sw * 2, y - len, sin(a) * r * 1.12]], .17, .02, hair[(i + k) % 3], SOFT); }
    for (const e of [-1, 1]) eye(R, e * .36, 2.35, .92, .33 + (e > 0 ? .05 : 0), { shock, lid: dance ? .55 : blinks(t), px: hold(look, -1, 1) * .35 - e * .08, skin: 0x5a2585 });
    add('ball', at(R, 0, 1.92, 1.12, 0, 0, 0, .16, .13, .14), 0xffb02e, SHINY); add('ball', at(R, 0, 1.6, 1.02, 0, 0, 0, dance ? .3 : .12, .05 + shock * .2 + dance * .13, .1), 0x3a0e30);
    const w = sin(t * 2) * .08; tube(R, [[0, 3.1, -.2], [.1 + w, 3.6, -.2], [.75 + w, 3.75, -.2], [.55 + w, 4.25, -.2]], .1, .11, 0xffd84d, { glow: .35, gloss: .6 }); tube(R, [[.55 + w, 4.25, -.2], [.35 + w, 4.8, -.2], [-.35 + w, 4.75, -.2], [-.35 + w, 4.3, -.2]], .11, .12, 0xffd84d, { glow: .35, gloss: .6 });
    return { top: 3.4 };
  }

  const cracks = (E, amount, glow) => { for (let k = 0; k < 7; k++) { const on = hold(amount * 7 - k); if (!on) continue; const a0 = PI / 2 + (k % 2 ? 1 : -1) * k * .33; let last = null; for (let i = 0; i < 6; i++) { const q = i / 5; if (q > on) break; const y = .72 - q * 1.15 - (k % 3) * .12, a = a0 + (i % 2 ? .13 : -.1) + q * (k % 2 ? .3 : -.3), r = Math.sqrt(max(0, 1 - y * y)) * (.8 - .1 * y) + .012, now = [cos(a) * r, y, sin(a) * r]; if (last) tube(E, [last, now], .024, .02, 0xffd35a, { glow }); last = now; } } };
  const spots = (E, name = 'egg') => { for (let i = 0; i < 16; i++) { const y = rnd(i + 3) * 1.6 - .8, a = i * 2.4, r = Math.sqrt(1 - y * y) * (.8 - .1 * y) * .985; if (name === 'cup' && y > -.1 || name === 'cap' && y < .2) continue; add('bead', at(E, cos(a) * r, y, sin(a) * r, 0, -a, 0, .05, .1 + rnd(i) * .06, .1 + rnd(i) * .06), [0xff8fc2, 0x5fd3bd, 0xffc24a][i % 3], SOFT); } };

  function egg(M, p, t) { const { crack = 0, heat = 0 } = p, shake = crack > .05 ? sin(t * 38) * .05 * crack : 0, E = at(M, shake, 1, 0, 0, 0, shake); add('egg', E, SHELL, { gloss: .6, glow: .12 + heat * .5 }); spots(E); cracks(E, crack, 5); return { top: 2 }; }

  function legs(M, p, t) { // it has decided to leave, and cannot see
    const run = t * 11, y = 1.65 + abs(sin(run)) * .16, E = at(M, sin(run * .5) * .12, y, 0, .1, sin(t * 2) * .3, sin(run) * .13);
    for (const e of [-1, 1]) { const q = run + (e > 0 ? PI : 0), foot = [e * .36, max(0, sin(q)) * .5 + .08, cos(q) * .55]; tube(M, [[e * .3, y - .75, 0], [e * .55, y * .55, .35], [e * .4, foot[1] + .4, foot[2] - .1], foot], .1, .08, 0xff9a2e, { gloss: .6 }); add('ball', at(M, foot[0], foot[1], foot[2] + .14, 0, 0, 0, .17, .09, .28), 0xff7a1a, SHINY); }
    const lift = .16 + abs(sin(run)) * .16; add('ball', at(E, 0, .02, 0, 0, 0, 0, .68, .62, .68), 0x3b1850); add('cup', E, SHELL, { gloss: .6, glow: .15 }); spots(E, 'cup'); const C = at(E, 0, lift, -.04, -.14, 0, sin(run + 1) * .08); add('cap', C, SHELL, { gloss: .6, glow: .15 }); spots(C, 'cap'); for (const e of [-1, 1]) eye(E, e * .24, .16, .55, .23, { shock: .4, px: sin(t * 7) * .35 }); return { top: 3 };
  }

  function blob(M, p, t) {
    const s = sin(t * 7), jelly = 0x3fe0a8, B = at(M, 0, 1.08 + s * .12, 0, 0, sin(t * 3) * .25, sin(t * 3.5) * .1, 1.22 - s * .13, 1.02 + s * .15, 1.16 - s * .13), G = { gloss: 1, glow: .35 };
    add('ball', B, jelly, G); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + t * .6, q = .8 + sin(t * 5 + i * 2) * .1; add('ball', at(B, cos(a) * q, -.62 + sin(t * 4 + i) * .05, sin(a) * q, 0, 0, 0, .36, .3, .36), i % 2 ? jelly : 0x6af0c4, G); } for (let i = 0; i < 6; i++) { const y = ((t * .5 + rnd(i)) % 1) * 1.4 - .7; add('ball', at(B, cos(i * 2.4) * .66, y, .62 + sin(i) * .12, 0, 0, 0, .06 + rnd(i + 4) * .05), 0xd0fff0, G); }
    for (const e of [-1, 1]) { const top = [e * .55 + sin(t * 6 + e) * .08, 1.35 + e * .12, .35]; tube(B, [[e * .3, .6, .3], [e * .35, .95, .4], top], .16, .13, jelly, G); eye(B, ...top, .27, { px: e * -.2, py: sin(t * 5 + e) * .3, shock: p.sit ? .8 : .1 }); }
    add('ball', at(B, 0, .12, .93, 0, 0, 0, .34, .17 + s * .07, .14), 0x0f5a48); add('ball', at(B, .02, .02, .99, 0, 0, 0, .2, .09, .1), 0xff6fa0, SHINY); add('cap', at(B, -.12, .72, -.1, -.2, 0, .3 + s * .06, .78), SHELL, { gloss: .6, glow: .1 }); return { top: 2.9 };
  }

  const candle = (M, x, y, z, k, on, t, n = 0) => { const T = at(M, x, y, z, 0, 0, 0, k); add('dish', T, GOLD, BRASS); add('peg', at(T, 0, .16, 0, 0, 0, 0, .36, 1.6, .36), 0xfff6e2, { gloss: .4, glow: on * .5 }); if (on) { const f = point(T, [0, 2.4, 0]); add('drop', at(T, 0, 1.9, 0, 0, 0, sin(t * 6 + n) * .12, .4 * on, (1.4 + sin(t * 14 + n) * .15) * on, .4 * on), 0xffb52e, { glow: 9 }); dot(...f, 3.2 * k * on, 0xff9a3a, .5); } };

  function face(H, t, { shock = 0, cross = 0, lid = .1, tongue = 0 } = {}) { // the droopy face they all grow into
    tube(H, [[0, .02, .3], [0, -.04, .55], [0, -.1, .75]], .33, .28, CREAM, SOFT); add('ball', at(H, 0, -.14, .82, 0, 0, 0, .32, .27, .24), PALE, SOFT); add('ball', at(H, 0, .02, 1.02, 0, 0, 0, .17, .12, .1), 0x6b2348, SHINY); tube(H, [[-.18, -.26, .98], [-.06, -.32, 1.05], [.06, -.32, 1.05], [.18, -.24, .98]], .02, .02, 0x6b2348);
    if (tongue) tube(H, [[.08, -.28, 1.0], [.12, -.36, 1.2], [.16, -.6, 1.2], [.18 + sin(t * 9) * .06, -.72, 1.12]], .085, .1, 0xff6fa0, SHINY); for (const e of [-1, 1]) eye(H, e * .29, .24, .42, .24, { shock, lid: max(lid, blinks(t)), px: cross ? -e * .42 : 0, py: cross * -.1, turn: e * .2, skin: 0xc08a55 });
  }
  const ears = (H, t, k = 1) => { for (const e of [-1, 1]) { tube(H, [[e * .4, .3, -.1], [e * .75, .5, -.1], [e * 1.0 * k, .2, -.05], [e * 1.05 * k, -.25 + sin(t * 4 + e) * .06, .05]], .15, .08, CREAM, SOFT); tube(H, [[e * .5, .32, 0], [e * .75, .4, 0], [e * .92 * k, .15, .05], [e * .97 * k, -.12, .1]], .08, .04, 0xe79a96, SOFT); } };

  function cub(M, p, t) {
    const sit = p.sit || 0, hop = (1 - sit) * abs(sin(t * 5)) * .22, R = at(M, 0, hop, 0, 0, sin(t * 2.5) * .15, sin(t * 5) * .05 * (1 - sit));
    add('ball', at(R, 0, .95, -.1, 0, 0, 0, .7, .66, .8), CREAM, SOFT); add('ball', at(R, 0, .82, .22, 0, 0, 0, .52, .5, .56), PALE, SOFT); for (const [x, z] of [[-.4, .4], [.4, .4], [-.42, -.5], [.42, -.5]]) { tube(R, [[x, .8, z], [x * 1.1, .2, z + .04]], .2, .17, CREAM, SOFT); add('ball', at(R, x * 1.1, .1, z + .1, 0, 0, 0, .2, .12, .24), 0x9c5a34, SOFT); }
    tube(R, [[0, 1.1, -.8], [0, 1.5, -1.05], [sin(t * 9) * .25, 1.55, -1.2], [sin(t * 9) * .35, 1.25, -1.25]], .05, .05, GOLD, BRASS); add('tassel', at(R, sin(t * 9) * .35, .85, -1.25, 0, 0, 0, .18, .42, .18), WINE, SOFT);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI; tube(R, [[cos(a) * .4, 1.5, .25 + sin(a) * .36], [cos(a) * .62, 1.35, .3 + sin(a) * .55], [cos(a) * .66, 1.05, .32 + sin(a) * .6]], .14, .02, i % 2 ? 0x9c5a34 : 0xc07a45, SOFT); }
    const H = at(R, 0, 1.95, .3, .06 - (p.look || 0) * .3, sin(t * 1.7) * .15, sin(t * 2.5) * .1); add('ball', at(H, 0, .1, 0, 0, 0, 0, .66, .6, .6), CREAM, SOFT); ears(H, t); face(H, t, { shock: .35, lid: 0 }); candle(H, 0, .64, 0, .22, sit ? .35 : 1, t); return { top: 3.2 };
  }

  function half(M, p, t) { // everything has started growing, none of it at the same time
    const w = sin(t * 4), W = cos(t * 3.1), body = 1.75, R = at(M, 0, abs(w) * .08, 0, 0, W * .12, w * .07);
    add('ball', at(R, 0, body, -.1, .16, 0, 0, .6, .56, .8), CREAM, SOFT); add('ball', at(R, 0, body + .05, -.2, .16, 0, 0, .65, .58, .5), WINE, { clip: -.1, gloss: .5 });
    for (const [x, z, long, i] of [[-.38, .45, 1, 0], [.38, .45, 0, 1], [-.38, -.6, 0, 2], [.38, -.6, 1, 3]]) { const y = long ? 0 : .62 + sin(t * 9 + i) * .12, k = long ? .5 : .05; tube(R, [[x, body - .2, z], [x * (1.3 + k), body - .6, z + (z > 0 ? k : -k) + w * .1], [x * (1.1 - k), y + .5, z - .1], [x * 1.4, y + .12, z + .05]], .17, .1, CREAM, SOFT); add(long ? 'hoop' : 'ball', at(R, x * 1.4, y + .1, z + .05, 0, 0, long ? PI / 2 : 0, long ? .13 : .16, long ? .2 : .1, long ? .13 : .2), long ? GOLD : 0x9c5a34, long ? BRASS : SOFT); }
    const head = [w * .5, body + 2.35 + W * .15, .75 + W * .2]; tube(R, [[0, body + .1, .45], [-w * .9, body + .9, 1.1], [w * 1.1, body + 1.5, -.2], head], .3, .2, CREAM, SOFT); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; tube(R, [[cos(a) * .3, body + .5, .5 + sin(a) * .3], [cos(a) * .5, body + .4, .55 + sin(a) * .5], [cos(a) * .52, body + .1, .55 + sin(a) * .52]], .13, .02, i % 2 ? 0x9c5a34 : 0xc07a45, SOFT); }
    const H = at(R, ...head, .15, -w * .3, -w * .25); add('ball', at(H, 0, .12, .05, 0, 0, 0, .46, .45, .45), CREAM, SOFT); ears(H, t, .8); face(H, t, { shock: .5, cross: 1, tongue: 1, lid: 0 });
    // One grown-up antler, one twig, and a lampshade that was not asked for
    tube(H, [[.15, .5, 0], [.8, .4, 0], [1.5, .6, 0], [1.6, 1.35, 0]], .08, .05, GOLD, BRASS); tube(H, [[.6, .47, 0], [1.0, .7, 0], [1.05, 1.0, 0], [1.0, 1.6, 0]], .06, .045, GOLD, BRASS); candle(H, 1.6, 1.35, 0, .17, 1, t, 1); candle(H, 1.0, 1.6, 0, .17, 1, t, 2); tube(H, [[-.2, .5, 0], [-.4, .7, 0], [-.35, .95, 0]], .05, .025, 0x8a4b22); tube(H, [[-.38, .7, 0], [-.55, .8, 0]], .03, .02, 0x8a4b22);
    add('cone', at(H, -.12, .5, 0, -.12, 0, .38 + w * .1, .5, .62, .5), 0xff8fc2, { glow: .5 }); add('hoop', at(H, -.12, .53, 0, -.12, 0, .38 + w * .1, .47, .16, .47), GOLD, BRASS); return { top: 5.6 };
  }

  /* ---- What the dart meets ---- */
  function dart(M, gold) { const pink = gold ? 0xffc93a : 0xff5fa8, look = gold ? { metal: .8, gloss: .9, glow: .5 } : { gloss: .4, glow: .15 }; tube(M, [[0, 0, -.55], [0, 0, .3]], .16, .16, pink, look); add('ball', at(M, 0, 0, .36, 0, 0, 0, .2, .2, .24), 0xffd84d, { gloss: .5, glow: .2 }); add('ring', at(M, 0, 0, .1, PI / 2, 0, 0, .165, .3, .165), 0xffffff, SOFT); for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3; add('ball', at(M, cos(a) * .22, sin(a) * .22, -.52, 0, 0, a, .2, .03, .2), 0x24b7a6, SOFT); } }
  function sock(M, t, spun) { // the pole goes a long way down
    tube(M, [[0, -14, 0], [0, .2, 0]], .12, .09, 0xfffaf0, SOFT); add('ball', at(M, 0, .3, 0, 0, 0, 0, .16), GOLD, BRASS); const S = at(M, 0, 0, 0, 0, PI + sin(t * .7) * .25 + spun, 0); for (let i = 0; i < 6; i++) { const y = k => -k * k * .028 + sin(t * 3 - k * .8) * .05 * k, r = .4 - i * .04; tube(S, [[.15 + i * .42, y(i), 0], [.15 + i * .42 + .36, y(i + 1), 0]], r, r - .05, i % 2 ? 0xfffaf0 : 0xf2641c, SOFT); }
  }
  function bird(M, t, n) { const f = sin(t * 16 + n * 2); add('ball', at(M, 0, 0, 0, 0, 0, 0, .42, .38, .46), [0x3fb8e0, 0xffd84d, 0xff7a6a][n % 3], SOFT); for (const e of [-1, 1]) { tube(M, [[e * .3, .08, 0], [e * .5, .2 + f * .2, -.03], [e * .75, .2 + f * .4, -.08], [e * .95, .1 + f * .55, -.15]], .13, .05, [0x2a90b8, 0xf0b020, 0xe05a4a][n % 3], SOFT); eye(M, e * .17, .15, .33, .13, { shock: 1 }); } add('cone', at(M, 0, .0, .42, PI / 2, 0, 0, .1, .26, .1), 0xff9a2e, SHINY); }

  return { mystery, egg, legs, blob, cub, half, dart, sock, bird };
})();
