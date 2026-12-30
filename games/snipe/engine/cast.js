// Who and what is in the scene: the hunter, the animals, the land. All of it is our own design.
// To add an animal later, give Cast.animals another entry with a name, its odds, and how to draw it.
window.Cast = (() => {
  const { sin, cos, PI, max, min, abs, atan2, hypot } = Math, { add, tube, dot, at, point, ID, keep, custom } = Clay;
  const mixn = (a, b, t) => a + (b - a) * t, mixp = (a, b, t) => a.map((v, i) => mixn(v, b[i], t)), hold = (v, a = 0, b = 1) => max(a, min(b, v));
  const rnd = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const BRASS = { metal: 1, gloss: .85 }, COPPER = { metal: 1, gloss: .6 }, SHINY = { gloss: 1 }, SOFT = { gloss: .12 };

  /* ---- The hunter: an onion-shaped somebody with a very serious moustache ---- */
  // p: aim, kick, wave, cheer, slump, nap (each 0 to 1), look (eyes left and right), squint, wide, reload
  function hunter(M, p, t) {
    const { aim = 0, kick = 0, wave = 0, cheer = 0, slump = 0, nap = 0, look = 0, squint = 0, wide = 0, kneel = 0 } = p, low = max(slump, nap), breathe = sin(t * (nap ? 1.4 : 2.3)) * .018, hop = cheer ? abs(sin(t * 7)) * .38 * cheer : 0, skin = 0xa884e8, dark = 0x8a63d2;
    const B = at(M, 0, .86 - low * .66 - kneel * .44 + hop, -kick * .16, aim * .07 + slump * .3 - kick * .16, sin(t * 7) * .16 * cheer, sin(t * 3.4) * .08 * wave + nap * .1, 1 - breathe, 1 + breathe * 1.6 + hop * .1, 1 - breathe);
    // Legs and wellies
    for (const s of [-1, 1]) { const out = low * .28, fy = hop * (s > 0 ? .7 : 1), fz = aim * s * -.2 + low * .62 + kneel * (s < 0 ? .5 : -.62), back = s > 0 ? kneel : 0, foot = [s * (.33 + out), fy + back * .16, fz]; tube(ID, [point(B, [s * .34, .16, 0]), point(M, [s * (.5 + out), .72 + fy - back * .56, .2 + fz * .6 + back * .3]), point(M, [s * (.36 + out), .45 + fy - back * .3, fz - .02 + back * .2]), point(M, [foot[0], .3 + fy, foot[2]])], .12, .1, 0x5f3fae); const F = at(M, ...foot, low * -.9 + back * 1.1, s * .18, 0); add('boot', F, 0xf2641c, SHINY); add('ball', at(F, 0, .1, .17, 0, 0, 0, .19, .13, .25), 0xf2641c, SHINY); add('ball', at(F, 0, .03, .1, 0, 0, 0, .23, .05, .32), 0x5a2a16); }
    add('bulb', B, skin, { gloss: .45 }); add('ball', at(B, 0, .56, .36, 0, 0, 0, .52, .5, .58), 0xc4a9f5, { gloss: .3 });
    for (const [x, y, z, r] of [[-.66, .75, .32, .07], [-.72, .6, .2, .045], [.7, .42, .3, .06], [.55, 1.02, .22, .04]]) add('ball', at(B, x, y, z, 0, 0, 0, r), dark);
    // Sash with spare foam balls
    const S = at(B, 0, .84, 0, .16, 0, .5, .74, .8, .74); add('hoop', at(S, 0, 0, 0, 0, 0, 0, 1, .42, 1), 0xb8431f, SOFT); for (let i = 0; i < 5; i++) { const a = PI * .28 + i * .27; add('ball', at(S, cos(a) * 1.22, .0, sin(a) * 1.22, 0, 0, 0, .125), i % 2 ? 0xffd84d : 0xff5fa8, { gloss: .5 }); }
    // Face
    const blink = nap || (t * .37 % 1 > .965) ? 1 : 0;
    for (const [s, r, y] of [[-1, .27, 1.54], [1, .21, 1.6]]) {
      const E = at(B, s * .225, y, .34, 0, s * .1, 0, r * (1 + wide * .18)); add('ball', E, 0xfffaf0, SHINY);
      const px = hold(look, -1, 1) * .34 + (aim && s < 0 ? .0 : 0) - s * .1, py = slump * -.3 + .02, pr = mixn(.5, .34, wide); add('ball', at(E, px, py, .72, 0, 0, 0, pr, pr, .34), 0x241038, SHINY); add('bead', at(E, px + .16, py + .2, 1.02, 0, 0, 0, .13), 0xffffff, { glow: 1 });
      const shut = blink || max(.14 - wide * .4 + slump * .35, squint * (s < 0 ? .62 : .8)); if (shut > 0) { const lid = at(E, 0, 0, 0, mixn(-1.15, .5, shut), 0, 0, 1.08); add('ball', lid, dark, { clip: .02 }); } if (blink || squint > .5) add('ball', at(E, 0, 0, 0, mixn(1.2, .55, blink ? 1 : squint * .7), 0, 0, 1.07), skin, { clip: -2 + 0 * s });
      tube(B, [[s * .06, y + .24 + wide * .1, .5], [s * .16, y + .33 + wide * .13 - squint * .06, .5], [s * .28, y + .33 + wide * .1, .46], [s * .4, y + .22 + wide * .12 + (slump ? -.08 : 0), .36]], .05, .03, 0xfdf6ea, SOFT);
    }
    add('ball', at(B, 0, 1.33, .52, .1, 0, 0, .2, .17, .22), 0xf0568c, { gloss: .7 });
    const puff = sin(t * 2.3) * .02 + kick * .12 + sin(t * 30) * .012 * squint; for (const s of [-1, 1]) { const d = slump * -.18; tube(B, [[s * .02, 1.2, .56], [s * .3, 1.24 + puff, .68], [s * .5, .92 + puff, .56], [s * .74, 1.17 + puff * 2 + d, .38]], .125, .03, 0xfdf6ea, SOFT); tube(B, [[s * .04, 1.17, .56], [s * .24, 1.1, .66], [s * .38, .84, .6], [s * .56, .93 + puff + d, .48]], .1, .03, 0xefe3d0, SOFT); }
    if (cheer || wide > .5) add('ball', at(B, 0, 1.0, .53, 0, 0, 0, .13, .12 * max(cheer, wide), .06), 0x4a1030);
    // Hat, flopping behind every move
    const H = at(B, 0, 1.86 + cheer * abs(cos(t * 7)) * .16 + kick * .12, -.02, -.24 - kick * .3 + nap * .32 + slump * .16, 0, .09 + sin(t * 2.1) * .015, .9); add('hat', H, 0xe0a526, SOFT); add('hoop', at(H, 0, .09, 0, 0, 0, 0, .36, .22, .36), 0x7a2350, SOFT); tube(H, [[.34, .1, .1], [.5, .45, .0], [.62, .7, -.2], [.42, .98, -.5]], .05, .02, 0x24b7a6, SOFT); for (let i = 0; i < 7; i++) { const q = .3 + i * .1; add('ball', at(H, .4 + sin(q * 3) * .16, .16 + q * .82, .08 - q * q * .58, -.6, .4, -.4, .035, .13 - i * .009, .09), i % 2 ? 0x24b7a6 : 0x4fe0c4, SOFT); }
    // The blaster: old plumbing, a bicycle bellows and a kitchen funnel
    const up = mixp([.5, 1.6, .5], [-.72, 1.12, .62], kneel), rest = [.3, .46, .86], away = [mixn(.86, 1.02, cheer), mixn(.5, 1.0, cheer), mixn(.3, .1, cheer)], gp = mixp(mixp(rest, up, aim), away, max(wave, cheer, low) * (1 - aim)), G = at(B, gp[0], gp[1], gp[2] - kick * .3, mixn(-.22, -.07 + kneel * .05, aim) - kick * mixn(.3, .08, kneel) + low * .5 - cheer * 1.05, mixn(-.75, -.02, aim) + cheer * 1.3 * (1 - aim), 0, 1 + kneel * .6);
    tube(G, [[0, 0, -.5], [0, 0, .62]], .1, .1, 0xd77a45, COPPER); for (const z of [-.42, -.05, .5]) add('hoop', at(G, 0, 0, z, PI / 2, 0, 0, .115, .1, .115), 0xf0c050, BRASS);
    if (kneel) { add('box', at(G, 0, -.13, -.05, 0, 0, 0, .3, .3, .9), 0x35c832, { gloss: .5 }); add('box', at(G, 0, -.3, -.62, 0, 0, 0, .22, .42, .4), 0x1f8f2a, { gloss: .5 }); add('box', at(G, 0, -.02, .36, 0, 0, 0, .24, .24, .3), 0x1f8f2a, { gloss: .5 }); }
    const squash = 1 + kick * .35; add('funnel', at(G, 0, 0, .55, PI / 2, 0, 0, squash, 1 - kick * .3, squash), 0xff7a1a, SHINY); if (!p.empty) { tube(G, [[0, 0, .6], [0, 0, 1.12]], .17, .17, 0xff5fa8, { gloss: .3 }); add('ball', at(G, 0, 0, 1.16, 0, 0, 0, .2, .2, .16), 0xffd84d, { gloss: .4 }); }
    for (let i = 0; i < 4; i++) add('hoop', at(G, 0, -.02, -.6 - i * .085 * (1 - kick * .6), PI / 2, 0, 0, .16 - i * .008, .12, .16 - i * .008), i % 2 ? 0x17877c : 0x24b7a6, SOFT); add('ball', at(G, 0, -.02, -1.0 + kick * .15, 0, 0, 0, .13, .15, .05), 0x8a4b22);
    tube(G, [[0, -.08, .1], [0, -.3, .06]], .05, .06, 0x8a4b22); tube(G, [[0, -.08, -.36], [0, -.34, -.42]], .055, .065, 0x8a4b22);
    tube(G, [[0, .22, -.3], [0, .22, .3]], .07, .095, 0xe9b949, BRASS); add('ring', at(G, 0, .22, .36, PI / 2, 0, 0, .11, .2, .11), 0xe9b949, BRASS); add('ball', at(G, 0, .22, .37, 0, 0, 0, .09, .09, .03), 0x8fe3ff, { gloss: 1, glow: .5 + (p.glint || 0) * 9 }); for (const z of [-.14, .14]) tube(G, [[0, .08, z], [0, .18, z]], .03, .03, 0xe9b949, BRASS);
    add('peg', at(G, -.13, .02, .22, 0, 0, PI / 2, .11, .05, .11), 0xe9b949, BRASS); add('peg', at(G, -.17, .02, .22, 0, 0, PI / 2, .085, .02, .085), 0xfffaf0); tube(G, [[-.195, .02, .22], [-.195, .02 + cos(kick * 5) * .07, .22 + sin(kick * 5) * .07]], .012, .008, 0xd0203a);
    // Arms and mittens
    const arm = (s, hand, bend) => { const from = [s * .5, 1.02, .16]; tube(ID, [point(B, from), point(B, [s * (.95 + bend), .95, .2]), hand.map((v, i) => i === 1 ? v - .12 : v), hand], .115, .09, skin, { gloss: .45 }); add('ball', [...at(ID, ...hand, 0, 0, 0, .16)], 0xffd84d, { gloss: .5 }); add('hoop', at(ID, hand[0], hand[1] - .06, hand[2], .3, 0, .2, .1, .1, .1), 0xfffaf0, SOFT); };
    const grip = point(G, [.02, -.3, -.4]), fore = point(G, [-.02, -.28, .06]), wavy = point(B, [-.95 + sin(t * 9) * .32, 1.95, .25]), sky = point(B, [-.85, 2.0 + sin(t * 14) * .12, .2]), lap = point(B, [-.62, .3, .62]); arm(1, mixp(grip, fore, kneel), 0); arm(-1, mixp(mixp(mixp(mixp(fore, grip, kneel), wavy, wave * (1 - aim)), sky, cheer), lap, low), .05);
    return { mouth: point(G, [0, 0, 1.05]), head: point(B, [0, 1.5, .2]), eye: point(G, [0, .22, -.3]), top: point(B, [0, 2.6, 0]) };
  }

  /* ---- The Chandelelk ---- */
  const CANDLES = [[-1.62, 1.0, .1], [1.62, 1.0, .1], [-1.18, 1.42, -.12], [1.18, 1.42, -.12], [-.82, .92, .38], [.82, .92, .38], [-.58, 1.72, .02], [.58, 1.72, .02], [0, 2.02, 0]];
  // s: lit (0 to 9 candles), shock, cross (eyes), squash, sway, chain (how far the chain reaches up), foam, float, still
  function chandelelk(M, s, t) {
    const { lit = 0, shock = 0, cross = 0, squash = 0, sway = 0, chain = 0, foam = 0, float: up = 0, proud = 0, look = 0 } = s, cream = 0xe2bd86, pale = 0xf6e3c2, brown = 0x9c5a34, wine = 0x9c1238;
    const R = at(M, 0, 0, 0, 0, 0, sway * .5, 1 + squash * .22, 1 - squash * .3, 1 + squash * .22), breathe = sin(t * 1.9) * .015;
    // Body with a velvet rug over it
    add('ball', at(R, 0, 1.62, -.05, 0, 0, 0, .58 + breathe, .6 + breathe, .98), cream, SOFT); add('ball', at(R, 0, 1.78, .55, 0, 0, 0, .56, .64, .56), cream, SOFT); add('ball', at(R, 0, 1.66, -.66, 0, 0, 0, .55, .58, .5), cream, SOFT); add('ball', at(R, 0, 1.42, .1, 0, 0, 0, .5, .5, .86), pale, SOFT);
    add('ball', at(R, 0, 1.68, -.22, 0, 0, 0, .66, .62, .62), wine, { clip: -.12, gloss: .5 }); for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, x = cos(a) * .655, z = sin(a) * .615; add('bead', at(R, x, 1.6, z - .22, 0, 0, 0, .04), 0xf0c050, BRASS); if (i % 2) add('tassel', at(R, x * 1.01, 1.4 + sin(t * 3 + i) * .004, z * 1.01 - .22, 0, 0, sway * .4, .075, .19, .075), 0xf0c050, { metal: .7, gloss: .5 }); }
    // Legs on furniture castors
    for (const [i, [x, z]] of [[-.34, .58], [.34, .58], [-.34, -.66], [.34, -.66]].entries()) {
      const swing = up * (.2 + sin(t * 2.2 + i * 1.7) * .16) * (z > 0 ? 1 : -1), fx = x * 1.12, fz = z + (z > 0 ? .06 : -.1) + swing, fy = .3 + up * .02; tube(R, [[x * .9, 1.4, z], [x * 1.05, 1.0, z + (z > 0 ? .1 : .16)], [x, .75, z + swing * .5 - .04], [fx, fy, fz]], .2, .095, cream, SOFT); add('ball', at(R, mixn(x, fx, .5), .83, z + swing * .3 + (z > 0 ? .04 : .0), 0, 0, 0, .135, .13, .135), cream, SOFT);
      const C = at(R, fx, fy, fz, swing * .5, 0, 0); add('dish', at(C, 0, -.02, 0, PI, 0, 0, .16, .26, .16), 0xe9b949, BRASS); add('hoop', at(C, 0, -.02, 0, 0, 0, 0, .1, .14, .1), 0xe9b949, BRASS); const W = at(C, 0, -.185, -.02, (s.roll || 0) + t * up * 5, 0, PI / 2); add('hoop', at(W, 0, 0, 0, 0, 0, 0, .1, .15, .1), 0x3a2030, SHINY); add('peg', at(W, 0, -.05, 0, 0, 0, 0, .07, .1, .07), 0xe9b949, BRASS); for (const e of [-.075, .075]) tube(C, [[e, -.06, 0], [e, -.18, -.02]], .018, .018, 0xe9b949, BRASS);
    }
    // A curtain tassel for a tail
    const tw = sin(t * 2.6) * .12 + sway; tube(R, [[0, 1.9, -1.08], [0, 2.1, -1.3], [tw * .5, 1.9, -1.5], [tw, 1.62, -1.5]], .035, .035, 0xf0c050, { metal: .6, gloss: .6 }); add('tassel', at(R, tw, 1.2, -1.5, 0, 0, tw * .5, .2, .46, .2), wine, SOFT); add('hoop', at(R, tw, 1.5, -1.5, 0, 0, 0, .07, .12, .07), 0xf0c050, BRASS);
    // Neck and ruff
    const N = at(R, 0, 1.95, .62, -proud * .1 + sin(t * 1.3) * .02 - shock * .1, look * .3, -sway * .3), tip = [0, .98, .42]; tube(N, [[0, -.25, -.2], [0, .3, .16], [0, .62, .2], tip], .42, .25, cream, SOFT);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 13; i++) { const a = (i + k * .5) / 13 * 2 * PI + .1, r = .47 - k * .065, y = .02 + k * .17, z = .02 + k * .075, w = 1 + max(0, sin(a)) * .35; tube(N, [[cos(a) * r * .75, y + .16, z + sin(a) * r * .75], [cos(a) * r * 1.05, y + .1, z + sin(a) * r * 1.05], [cos(a) * r * 1.2, y - .06, z + sin(a) * r * 1.2], [cos(a) * r * 1.12 + tw * .1, y - .26 * w, z + sin(a) * r * 1.16]], .12, .012, k % 2 ? 0xc07a45 : brown, SOFT); }
    // Head: long, droopy and very sure of itself
    const H = at(N, ...tip, .32 - proud * .04 - shock * .12, sin(t * .9) * .06, sin(t * 1.1) * .03); add('ball', at(H, 0, .08, .06, 0, 0, 0, .34, .36, .4), cream, SOFT); tube(H, [[0, .06, .2], [0, .04, .5], [0, -.02, .75], [0, -.16, .9]], .27, .235, cream, SOFT); add('ball', at(H, 0, -.17, .93, 0, 0, 0, .29, .25, .24), pale, SOFT); add('ball', at(H, 0, .0, 1.1, 0, 0, 0, .17, .125, .1), 0x6b2348, SHINY); for (const e of [-1, 1]) add('bead', at(H, e * .07, -.01, 1.18, 0, 0, 0, .032, .042, .025), 0x2a0a20);
    tube(H, [[-.17, -.27, 1.03], [-.07, -.33 + shock * .06, 1.13], [.07, -.33 + shock * .06, 1.13], [.17, -.25 + proud * .03, 1.03]], .018, .018, 0x6b2348); if (shock > .1) add('ball', at(H, 0, -.33, 1.06, 0, 0, 0, .1, .11 * shock, .08), 0x4a1030);
    for (const e of [-1, 1]) {
      const E = at(H, e * .235, .2, .3, 0, e * .3, 0, .185 * (1 + shock * .35)); add('ball', E, 0xfffdf5, SHINY); const pr = mixn(.56, .3, shock); add('ball', at(E, cross * -e * .42 + (1 - cross) * -e * .18, cross * -.12, .74, 0, 0, 0, pr, pr, .3), 0x2a1238, SHINY); add('bead', at(E, .22 - e * .1, .3, .98, 0, 0, 0, .15), 0xffffff, { glow: 1 });
      const lid = hold(.32 - shock * .7 + (t * .31 % 1 > .97 ? .6 : 0)); if (lid > 0) add('ball', at(E, 0, 0, 0, mixn(-1.2, .55, lid), 0, 0, 1.12), 0xc08a55, { clip: 0, gloss: .2 }); if (lid > .1) for (const q of [-.5, 0, .5]) tube(E, [[q, .62 - lid * .55, 1.02], [q * 1.5, .5 - lid * .5, 1.5]], .07, .02, 0x5a2a20);
      tube(H, [[e * .26, .24, -.06], [e * .5, .38 + shock * .15, -.08], [e * .74, .22 + shock * .3, -.06], [e * .86, -.06 + shock * .4 + sin(t * 2.4 + e) * .03, .0]], .11, .05, cream, SOFT); tube(H, [[e * .36, .26, .0], [e * .52, .32 + shock * .15, -.0], [e * .7, .2 + shock * .3, .02], [e * .8, .0 + shock * .4, .05]], .065, .03, 0xe79a96, SOFT);
    }
    add('ring', at(H, .29, .2, .46, PI / 2, 0, -.3, .225, .3, .225), 0xf0c050, BRASS); tube(H, [[.42, .12, .4], [.6, -.3, .3], [.5, -.6, .1], [.3, -.5, -.1]], .012, .012, 0xf0c050, BRASS);
    if (foam > 0) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 + rnd(i) * .2; add('ball', at(H, cos(a) * r, .0 + sin(a) * r * .8 - (1 - foam) * .3, 1.12 + rnd(i + 5) * .08, 0, 0, 0, (.07 + rnd(i + 9) * .08) * foam), 0xff5fa8, { gloss: .5 }); }
    // Antlers: a brass chandelier that takes itself seriously
    const A = at(H, 0, .4, -.04, -.2 + proud * .1, 0, -sway * .55), bend = (x, y) => y + sin(t * 1.7 + x * 2) * .012; add('dish', at(A, 0, -.06, 0, 0, 0, 0, .28, .2, .28), 0xe9b949, BRASS); tube(A, [[0, 0, 0], [0, 1.7, 0]], .055, .04, 0xe9b949, BRASS); for (const [y, r] of [[.22, .13], [.5, .09], [.85, .16], [1.25, .1], [1.55, .12]]) add('ball', at(A, 0, y, 0, 0, 0, 0, r, r * .75, r), 0xe9b949, BRASS);
    for (const e of [-1, 1]) { tube(A, [[0, .25, 0], [e * .7, -.2, .0], [e * 1.5, .1, .08], [e * 1.62, .86, .1]], .085, .045, 0xe9b949, BRASS); tube(A, [[e * .5, .06, 0], [e * .9, .2, -.1], [e * 1.2, .6, -.12], [e * 1.18, 1.28, -.12]], .06, .04, 0xe9b949, BRASS); tube(A, [[e * .4, .1, .02], [e * .6, .05, .3], [e * .86, .2, .4], [e * .82, .78, .38]], .055, .038, 0xe9b949, BRASS); tube(A, [[0, .85, 0], [e * .35, .65, .0], [e * .62, .95, .02], [e * .58, 1.58, .02]], .055, .038, 0xe9b949, BRASS); tube(A, [[e * 1.5, .3, .08], [e * 1.75, .2, .08], [e * 1.95, .35, .06], [e * 1.86, .58, .06]], .04, .02, 0xe9b949, BRASS); }
    const flames = []; CANDLES.forEach(([x, y0, z], i) => {
      const y = bend(x, y0), on = hold(lit - i), T = at(A, x, y - .18, z, 0, 0, sway * .5); add('dish', at(T, 0, 0, 0, 0, 0, 0, .18, .16, .18), 0xe9b949, BRASS); add('peg', at(T, 0, .06, 0, 0, 0, 0, .066, .3, .066), 0xfff6e2, { gloss: .4, glow: on * .5 }); add('ball', at(T, .055, .28, .02, 0, 0, 0, .025, .06, .025), 0xfff6e2, { glow: on * .4 }); tube(T, [[0, .35, 0], [.01, .4, 0]], .012, .01, 0x3a2030);
      const f = point(T, [0, .5, 0]); flames.push(f); if (on > 0) { const w = 1 + sin(t * 13 + i * 9) * .08 + sin(t * 21 + i * 4) * .05, big = on * (1 + max(0, 1 - abs(on - .6) * 3) * .7); add('drop', at(T, sin(t * 6 + i) * .01, .37, 0, 0, 0, sin(t * 5 + i * 2) * .1 - sway, .075 * big, .27 * w * big, .075 * big), 0xffb52e, { glow: 9 }); add('drop', at(T, 0, .38, .0, 0, 0, 0, .04 * big, .13 * w * big, .04 * big), 0xfff0b0, { glow: 12 }); }
      for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * PI, q = at(T, cos(a) * .16, .06, sin(a) * .16, 0, 0, sway * .8 + sin(t * 3 + i + k) * .05); add('bead', at(q, 0, -.04, 0, 0, 0, 0, .02), 0xeaf6ff, { metal: .6, gloss: 1 }); add('drop', at(q, 0, -.2, 0, 0, a, 0, .032, .14, .032), 0xcfeaff, { metal: .75, gloss: 1, glow: on * .35 }); }
    });
    // Strings of crystal from candle to candle
    const j = [0, 2, 6, 8, 7, 3, 1].map(i => CANDLES[i]); for (let i = 0; i < 6; i++) { const [a, b] = [j[i], j[i + 1]], n = 11; for (let k = 1; k < n; k++) { const q = k / n, sag = sin(q * PI) * (.34 + sin(t * 2 + i) * .02), p = [mixn(a[0], b[0], q) + sway * sag, mixn(a[1], b[1], q) - .16 - sag, mixn(a[2], b[2], q)]; add('bead', at(A, ...p, 0, 0, 0, k % 2 ? .034 : .024), k % 2 ? 0xdff2ff : 0xf0c050, { metal: .7, gloss: 1, glow: k % 2 ? hold(lit / 9) * .5 : 0 }); } }
    if (chain > 0) { const c = point(A, [0, 1.72, 0]); for (let i = 0; i < chain * 5; i++) add('ring', at(ID, c[0] + sin(t * 2) * .0, c[1] + .1 + i * .19, c[2], PI / 2, 0, 0, .075, .3, .12).map((v, k) => v), 0xe9b949, BRASS), i % 2 && add('ring', at(ID, c[0], c[1] + .1 + i * .19, c[2], PI / 2, PI / 2, 0, .075, .3, .12), 0xe9b949, BRASS); }
    return { flames, nose: point(H, [0, 0, 1.2]), face: point(H, [0, .05, .5]), lamp: point(A, [0, 1.0, .2]), crown: point(A, [0, 1.2, 0]) };
  }
  const animals = { chandelelk: { name: 'CHANDELELK', plain: 'Chandelelk', odds: 10000, draw: chandelelk, line: 'Lights up any room. Knows it.' } };

  /* ---- The land ---- */
  // A long canyon built out of toy bricks, open to the sky. The hunter stands at one end and the animal at the other.
  // s is how far along it something is, r how far to the right of the middle.
  const HOME = [-2.5, 0, .4], PLOT = [2.5, .3, -.4], TO = [.406, 0, -.914], RIGHT = [.914, 0, .406], RANGE = 95, FAR = [HOME[0] + TO[0] * RANGE, 0, HOME[2] + TO[2] * RANGE];
  const from = (p, r, u, f) => [p[0] + RIGHT[0] * r + TO[0] * f, p[1] + u, p[2] + RIGHT[2] * r + TO[2] * f];
  // Each stretch: its name, where it ends, then its floor, walls, tops, trunks and leaves
  const ZONES = [['Onion Patch', 16, 0x46c81e, 0x9c5f33, 0x55d822, 0x8a5230, 0x37b51c], ['Paddling Pool', 36, 0x1746ff, 0x2458ff, 0x1fd0c8, 0x25b8d8, 0xff5fc8], ['Custard Flats', 55, 0xffd010, 0xd9a03a, 0xa4e61e, 0x9a5a2a, 0x5ccf22], ['Bubblegum Gulch', 75, 0xff35b8, 0x21c3cf, 0xff8be0, 0x7a3bd0, 0xff62cc], ['Purple Yonder', 116, 0xc01ce8, 0x7d3cff, 0x3fd834, 0x5a24c0, 0x35d63a]];
  const WALL = 14.25, zone = s => ZONES.find(z => s < z[1]) || ZONES[4], TURN = -.418;
  const block = (r0, r1, y0, y1, s0, s1, hex, chequer = .3, more) => add('box', at(ID, ...from(HOME, (r0 + r1) / 2, y0, (s0 + s1) / 2), 0, TURN, 0, r1 - r0, y1 - y0, s1 - s0), hex, { metal: -1, gloss: chequer, ...more });
  function land() {
    keep(() => {
      const step = v => Math.round(v / .75) * .75;
      ZONES.forEach(([, end, floor], i) => block(-30, 30, -1.5, 0, i ? ZONES[i - 1][1] : -26, end, floor, .75));
      // Walls: blocks of different heights, a leafy top that hangs over in steps, and a second row behind
      const cliff = (n, put, z) => { const [, , , wall, top] = z, h = 7.5 + step(rnd(n) * 3), back = h + 3 + step(rnd(n + 40) * 3); put(0, 3, 0, h, 0, 3, wall, .55); put(-.75, 3, h, h + 1.5, 0, 3, top, .4); for (let j = 0; j < 2; j++) { const drop = .75 * (1 + Math.floor(rnd(n * 3 + j) * 3)); put(-.375, 0, h - drop, h, j * 1.5, j * 1.5 + 1.5, top, .4); } put(3, 7.5, 0, back, 0, 3, wall, .55); put(2.25, 7.5, back, back + 1.5, 0, 3, top, .4); return [h + 1.5, back + 1.5]; };
      const tree = (r, y, s, k, n, [, , , , , trunk, leaf]) => { const b = (x0, x1, y0, y1, z0, z1, hex) => block(r + x0 * k, r + x1 * k, y + y0 * k, y + y1 * k, s + z0 * k, s + z1 * k, hex, .3), l = rnd(n) > .5 ? 1 : -1; b(-.4, .4, 0, 2.2, -.4, .4, trunk); b(-.75, .75, 0, .4, -.75, .75, trunk); b(-1.5, 1.5, 2.2, 3, -1.5, 1.5, leaf); b(-1.1, 1.1, 3, 3.8, -1.1, 1.1, leaf); b(-.6, .6, 3.8, 4.4, -.6, .6, leaf); b(l * 1.5 - .7, l * 1.5 + .7, 1.7, 2.6, -.6, .8, leaf); };
      const cactus = (r, s, k, hex) => { const b = (x0, x1, y1, z0, z1) => block(r + x0 * k, r + x1 * k, 0, y1 * k, s + z0 * k, s + z1 * k, hex, .3); b(-.3, .3, 2.2, -.3, .3); b(-.9, -.4, 1.4, -.25, .25); b(.4, .9, 1.7, -.25, .25); b(-.25, .25, 1.1, .35, .8); b(-.6, .6, .5, -.8, .6); };
      for (const side of [-1, 1]) for (let s = -26, n = side * 50 + 60; s < 116; s += 3, n++) { const z = zone(s + 1.5), tops = cliff(n, (a, b, y0, y1, s0, s1, hex, q) => block(...(side > 0 ? [WALL + a, WALL + b] : [-WALL - b, -WALL - a]), y0, y1, s + s0, s + s1, hex, q), z); if (n % 2) tree(side * (WALL + 1.2), tops[0], s + 1.5, .7 + rnd(n) * .3, n, z); if (n % 3 === 0) tree(side * (WALL + 5), tops[1], s + 1.5, 1 + rnd(n) * .5, n + 9, z); }
      for (const [s, dir, z] of [[116, 1, ZONES[4]], [-26, -1, ZONES[0]]]) for (let r = -WALL, n = 200 + dir * 30; r < WALL; r += 3, n++) { const tops = cliff(n, (a, b, y0, y1, r0, r1, hex, q) => block(r + r0, r + r1, y0, y1, ...(dir > 0 ? [s + a, s + b] : [s - b, s - a]), hex, q), z); if (n % 2) tree(r + 1.5, tops[0], s + dir * 1.2, .8, n, z); }
      // Caves with pale block frames
      const cave = (r, s, side) => { const f = (s0, s1, y0, y1, out, hex = 0xa9c8ee) => { const a = side * (WALL - out), b = side * (WALL + .4); block(min(a, b), max(a, b), y0, y1, s + s0, s + s1, hex, .2); }; const a = side * (WALL - .06), b = side * WALL; add('box', at(ID, ...from(HOME, (a + b) / 2, 0, s), 0, TURN, 0, .12, 3.75, 3), 0x04050c, { gloss: 0 }); for (const e of [-1, 1]) { f(e * 1.875 - .375, e * 1.875 + .375, 0, 1.5, .5); f(e * 1.875 - .375, e * 1.875 + .375, 1.5, 3, .35, 0x8fb4e6); f(e * 1.5 - .375, e * 1.5 + .375, 3, 3.75, .5); } f(-1.5, 1.5, 3.75, 4.5, .4, 0x8fb4e6); };
      for (let s = 9, i = 0; s < 112; s += 9, i++) for (const side of [-1, 1]) cave(0, s + (side > 0 ? 3 : 0), side);
      // The firing line, with a bright edge
      block(-WALL, WALL, 0, .15, 5.25, 7.5, 0xffa51f, .5); add('box', at(ID, ...from(HOME, 0, 0, 7.6), 0, TURN, 0, WALL * 2, .2, .2), 0xffffff, { glow: 1.4 });
      // Trees, cacti and stacks of bricks down both sides, well clear of the shot
      for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, s = 11 + i * 2.2 + rnd(i) * 1.4, r = side * (9.4 + rnd(i + 20) * 2.6), z = zone(s); if (hypot(r, s - RANGE) < 13.2 && s < RANGE + 9) continue; if (i % 3 === 0) cactus(r, s, .8 + rnd(i + 5) * .5, z[4]); else tree(r, 0, s, .8 + rnd(i + 9) * .45, i, z); }
      for (const [r, s, k] of [[-9.5, -4, 1.1], [-11, 6, 1.2], [11.4, 9.5, 1.1], [-7, 11.5, .8], [12, -16, 1.2], [-6, -18, 1.1]]) tree(r, 0, s, k, r + 40, ZONES[0]);
      for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1, s = 12 + i * 3 + rnd(i + 60), r = side * (8 + rnd(i + 70) * 5), k = .375 * (1 + Math.floor(rnd(i + 80) * 2)); if (hypot(r, s - RANGE) < 13.4) continue; const hex = [0x7fe8ff, 0xffe04a, 0xffffff, 0xff7ad0][i % 4]; block(r, r + k * 2, 0, k, s, s + k * 2, hex, 0); block(r + k * .5, r + k * 1.5, k, k * 2.5, s, s + k, hex, 0); }
      for (let i = 0; i < 26; i++) { const r = (rnd(i + 50) - .5) * 22, s = rnd(i + 150) * 24 - 10; if (hypot(r - 4.25, s - 2.8) < 3.4 || hypot(r, s) < 1.6 || s > 4.5 && s < 8.5) continue; block(r, r + .19, 0, .4, s, s + .19, 0x2f9c1a, 0); block(r - .14, r + .33, .4, .6, s - .14, s + .33, [0xff7ab8, 0xffe27a, 0xffffff, 0xff8a4a][i % 4], 0); }
      // The plot: a round show stand with a rope at the back
      const P = at(ID, PLOT[0], 0, PLOT[2]); add('dais', at(P, 0, 0, 0, 0, 0, 0, 2.5, 1, 2.5), 0x8a2a4f, { gloss: .5 }); add('dais', at(P, 0, .02, 0, 0, 0, 0, 2.2, 1, 2.2), 0xf5e3c0, SOFT); add('hoop', at(P, 0, .31, 0, 0, 0, 0, 1.6, .05, 1.6), 0xe9b949, { gloss: .5 });
      const posts = [...Array(7)].map((_, i) => { const a = PI * (1.02 + i * .16); return [cos(a) * 2.36, sin(a) * 2.36]; }); posts.forEach(([x, z], i) => { tube(P, [[x, .2, z], [x, 1.0, z]], .045, .035, 0xe9b949, BRASS); add('ball', at(P, x, 1.08, z, 0, 0, 0, .09), 0xe9b949, BRASS); const q = posts[i + 1]; if (q) tube(P, [[x, .95, z], [mixn(x, q[0], .3), .62, mixn(z, q[1], .3)], [mixn(x, q[0], .7), .62, mixn(z, q[1], .7)], [q[0], .95, q[1]]], .045, .045, 0xc2264f, SOFT); });
    });
  }
  return { hunter, animals, land, chandelelk, from, HOME, PLOT, FAR, RANGE, TO, RIGHT, ZONES, zone, rnd, hold, mixn, mixp };
})();
