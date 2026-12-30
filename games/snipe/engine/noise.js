// Every sound and the whole tune are made here from plain waves and hiss. There are no recordings, and the tune is our own.
// Nothing plays until someone presses a sound button.
//   Noise.toggle(now)          turns all sound on or off, and says which
//   Noise.band(on)             turns just the music on or off
//   Noise.play(name, i, now)   one of the sounds below
// call takes { tier, seed, size, shiny }; blaze takes how long the fire burns and omen how long it draws in, both in seconds; step and flap take the tier; size takes tiny, big, giant or colossal; tick takes 0 to 1.
// Plain flap, with nothing after it, is the startled flutter in mid-flight, and plain tick is the mark that says a shot hit.
window.Noise = (() => {
  // A slowed, heavy Brazilian phonk beat of our own: bent 808 bass, clipped kicks, a cowbell tune and a long dark echo.
  // It creeps in while someone scopes, swells as they hold their aim, and comes in at full volume with the shot.
  // 130 beats a minute, felt as 65 until the shot. The show's own times in snipe.js sit on this beat, so each form lands on a bar and the reveal is the drop.
  const STEP = 60 / 130 / 4, DROP = 15.4, LAND = 19.55, FLYING = 4, { pow, max, min, floor, tanh, random, PI } = Math;
  let ctx, out, fx, grit, room, hiss, drums, tune, rise, pump, lid, level, duck, echo, dirt, slab, canyon, on = false, playing = true, hunt = null, swell = 0;
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filter = (type, hz, q = .7, to) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; if (to) f.connect(to); return f; };
  // Rounding the tops off a low note adds the higher notes that let small speakers hint at bass they can't play
  const curves = {}, curve = k => curves[k] ||= Float32Array.from({ length: 1025 }, (_, i) => tanh((i / 512 - 1) * k + .18) - tanh(.18));
  const warm = (k, to) => { const s = ctx.createWaveShaper(); s.curve = curve(k); s.oversample = '2x'; if (to) s.connect(to); return s; };
  // The hiss and the echo of the big room are a lot of sums. They are worked out a little at a time while nothing else is happening, so the first press of a sound button doesn't stop the picture.
  const RATE = 48000, idly = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 60); let ready = null;
  function* sums(rate) {
    const n = floor(rate * 1.9), noise = new Float32Array(rate * 2), ring = [new Float32Array(n), new Float32Array(n)]; for (let i = 0; i < noise.length; i++) { noise[i] = random() * 2 - 1; if (i % 4000 === 0) yield; }
    // A big soft room, darker the longer it rings
    for (const r of ring) { let low = 0; for (let i = 0; i < n; i++) { const k = i / n; low += (random() * 2 - 1 - low) * (.5 - k * .42); r[i] = low * pow(1 - k, 2.6); if (i % 4000 === 0) yield; } }
    ready = { rate, noise, ring };
  }
  const work = sums(RATE), slice = () => { const t = performance.now(); while (performance.now() - t < 3) if (work.next().done) return idly(early); idly(slice); }; addEventListener('load', () => setTimeout(() => idly(slice), 1500));
  // The mixing desk is built early too, silent and switched off until someone presses a sound button
  const early = () => { if (ctx) return; if (document.hidden || window.Snipe && !Snipe.ready()) return void setTimeout(() => idly(early), 500); try { begin(idly); if (!on) ctx.suspend(); } catch { ctx = null; } };
  function begin(soon = f => setTimeout(f, 120)) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const last = gain(.86, ctx.destination), top = ctx.createDynamicsCompressor(), glue = ctx.createDynamicsCompressor(), soft = filter('highshelf', 5200, .7, glue), body = filter('lowshelf', 110, .7, soft), rumble = filter('highpass', 28, .7, body);
    soft.gain.value = -3; body.gain.value = -1.5; top.threshold.value = -4; top.knee.value = 0; top.ratio.value = 20; top.attack.value = .001; top.release.value = .09; glue.threshold.value = -15; glue.ratio.value = 3; glue.attack.value = .012; glue.release.value = .16; glue.connect(top); top.connect(last);
    out = gain(.62, rumble); fx = gain(1, out); grit = warm(3.4, filter('lowpass', 2400, .5, fx));
    if (ctx.sampleRate > RATE) for (const _ of sums(ctx.sampleRate)); else while (!work.next().done);
    hiss = ctx.createBuffer(1, ready.noise.length, ctx.sampleRate); hiss.copyToChannel(ready.noise, 0); const ring = ctx.createBuffer(2, ready.ring[0].length, ctx.sampleRate); ready.ring.forEach((r, i) => ring.copyToChannel(r, i)); ready = null;
    const hall = ctx.createConvolver(); soon(() => { hall.buffer = ring; }); room = gain(.5, hall); hall.connect(filter('highpass', 180, .7, out)); fx.connect(gain(.16, room));
    // Music: drums and tune, the tune dips under each kick, then a lid that opens as the show builds
    duck = gain(1, out); level = gain(0, duck); const clear = filter('peaking', 1500, .5, level), crisp = filter('highshelf', 4000, .7, clear); clear.gain.value = 5; crisp.gain.value = 3; lid = filter('lowpass', 900, .8, crisp); pump = gain(1, lid); level.connect(gain(.16, room));
    // The slowed-down echo: three steps late, darker each time round
    const late = ctx.createDelay(1), dark = filter('lowpass', 1500, .5, late), back = gain(.42, dark); late.delayTime.value = STEP * 3; late.connect(back); late.connect(gain(.5, level)); late.connect(gain(.3, room)); echo = gain(1, dark);
    // Big voices bounce off one wall of the canyon and then the other, duller each time
    const wall = (side, secs) => { const d = ctx.createDelay(1), p = ctx.createStereoPanner(); d.delayTime.value = secs; p.pan.value = side; d.connect(p); p.connect(fx); return d; }, left = wall(-.75, .31), right = wall(.75, .43), far = filter('lowpass', 850, .5, right), near = filter('lowpass', 1100, .5, left); left.connect(gain(.62, far)); right.connect(gain(.5, near)); canyon = gain(.5, near);
    band();
  }
  const band = () => { drums = gain(1, lid); tune = gain(1, pump); dirt = warm(7, filter('lowpass', 5200, .6, gain(.42, drums))); slab = warm(6, filter('lowpass', 1500, .6, gain(.8, tune))); rise = gain(1, fx); };
  // Notes already lined up belong to the old set, so stopping dead means a new set. The rising build-ups are effects, so they stay when the music is off
  function cut(len = .05) { const t = ctx.currentTime; for (const b of [drums, tune, rise]) { b.gain.setValueAtTime(1, t); b.gain.linearRampToValueAtTime(0, t + len); setTimeout(() => b.disconnect(), 3000); } band(); }
  const shape = (vol, len, t, soft) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(max(.0002, vol), t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + max(len, soft + .02)); return g; };
  // Notes that start later wait their turn and are made just before they are heard, so one big moment never has to build every sound in a single frame.
  let later = []; const lined = (when, make) => (...a) => { if (!document.hidden && a[when] - ctx.currentTime > .1) later.push([a[when], make, a]); else make(...a); };
  const hand = all => { if (!later.length) return; const by = ctx.currentTime + .1, due = later.filter(x => all || x[0] <= by); if (!due.length) return; later = later.filter(x => !due.includes(x)); for (const [, make, a] of due) make(...a); };
  document.addEventListener('visibilitychange', () => { if (ctx && document.hidden) hand(true); });
  const at = wait => ctx.currentTime + wait;
  const tone = lined(5, (from, to, len, type, vol, t, soft = .008, bus = fx, pass = 0, open = 0) => {
    const g = shape(vol, len, t, soft), o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(max(20, to), t + len);
    if (pass) { const f = filter('lowpass', pass, open ? 3 : .7, g); if (open) { f.frequency.setValueAtTime(open, t); f.frequency.exponentialRampToValueAtTime(pass, t + min(len, .22)); } o.connect(f); } else o.connect(g);
    g.connect(bus); o.start(t); o.stop(t + max(len, soft) + .05);
  });
  const air = lined(4, (from, to, len, vol, t, soft = .01, bus = fx, type = 'lowpass', q = .7) => {
    const g = shape(vol, len, t, soft), n = ctx.createBufferSource(), f = filter(type, from, q, g); n.buffer = hiss; n.loop = true; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); n.connect(f); g.connect(bus); n.start(t, random()); n.stop(t + len + .05);
  });
  // A drop in pitch that starts fast and settles low: the chest thump in every big moment
  const boom = lined(1, (vol, t, from = 150, to = 38, len = .7, bus = grit) => {
    const g = shape(vol, len, t, .003), o = ctx.createOscillator(); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to * 1.25, t + .07); o.frequency.exponentialRampToValueAtTime(to, t + len); o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + .05);
  });
  // Notes count up from a low F
  const note = n => 174.61 * pow(2, n / 12), MINOR = [0, 3, 7, 10, 12, 15, 19];
  const pluck = (n, vol, t, len = .35, bus = fx) => { vol *= 1.5; tone(note(n), note(n), len, 'triangle', vol, t, .005, bus, 2600); tone(note(n) * 2, note(n) * 2, len * .4, 'sine', vol * .3, t, .004, bus); };
  const sparkle = (n, base, wait = 0, gap = .06, vol = .1) => { for (let i = 0; i < n; i++) pluck(base + MINOR[i % 7], vol, at(wait + i * gap), .4, room); };
  const brass = (notes, vol, t, len = .3, bright = 2200, bus = tune) => { for (const n of notes) for (const off of [-.07, .07]) tone(note(n + off), note(n + off), len, 'sawtooth', vol, t, .012, bus, bright * .45, bright); };
  function choir(notes, len, vol, t, soft = .3, bus = tune) { for (const n of notes) for (const off of [-.1, .08]) { const g = shape(vol, len, t, soft), o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = note(n + off); for (const hz of [620, 1050]) o.connect(filter('bandpass', hz, 2.2, g)); g.connect(bus); g.connect(room); o.start(t); o.stop(t + len + .05); } }
  const riser = (len, vol) => { const t = at(0); air(250, 3800, len, vol, t, len * .92, rise, 'bandpass', 1.1); tone(note(-12), note(0), len, 'sawtooth', vol * .5, t, len * .9, rise, 1200); };

  /* ---- Animal voices ---- */
  // The same animal always sounds the same: its seed picks the numbers
  const dice = seed => { let n = floor((+seed || 0) * 977 + 1.5) >>> 0; return (lo = 0, hi = 1) => { n = n + 0x6D2B79F5 >>> 0; let x = Math.imul(n ^ n >>> 15, n | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return lo + ((x ^ x >>> 14) >>> 0) / 4294967296 * (hi - lo); }; };
  // One breath through one throat. `pitch` is a path of [how far through, note in hertz]; the mouth opens to `open` and closes again; `rough` is the rattle of a growl, `shake` a wobble in the note
  const throat = lined(0, (t, len, pitch, { type = 'sawtooth', vol = .4, soft = .03, open = 1200, q = 1, ring = 0, rough = 0, rate = 24, shake = 0, pair = 0, to = [fx] }) => {
    const g = ctx.createGain(), mouth = filter('lowpass', open * .4, q), end = t + len; let into = mouth; const v = g.gain, f = mouth.frequency;
    v.setValueAtTime(.0001, t); v.exponentialRampToValueAtTime(vol, t + soft); v.linearRampToValueAtTime(vol * .8, t + max(soft + .01, len * .55)); v.exponentialRampToValueAtTime(.0001, end);
    f.setValueAtTime(open * .4, t); f.exponentialRampToValueAtTime(open, t + len * .25); f.exponentialRampToValueAtTime(open * .3, end);
    if (ring) { into = filter('peaking', ring, 1.6, mouth); into.gain.value = 11; }
    const wave = (kind, hz, goes) => { const o = ctx.createOscillator(); o.type = kind; o.frequency.setValueAtTime(hz, t); o.connect(goes); o.start(t); o.stop(end + .05); return o; };
    if (rough) { const r = gain(1 - rough / 2, g), depth = gain(rough / 2, r.gain); mouth.connect(r); wave('sawtooth', rate, depth).frequency.linearRampToValueAtTime(rate * .6, end); } else mouth.connect(g);
    const wobble = shake ? gain(shake) : null; if (wobble) wave('sine', 6, wobble);
    for (const off of pair ? [-pair, pair] : [0]) { const o = wave(type, pitch[0][1], into); o.detune.value = off; if (wobble) wobble.connect(o.detune); for (const [k, hz] of pitch.slice(1)) o.frequency.exponentialRampToValueAtTime(max(24, hz), t + len * k); }
    for (const bus of to) g.connect(bus);
  });
  // Seven kinds of voice, one for each step of rarity, each lower, longer and rougher than the last. `f` is the note, `k` how drawn out it is, `d` the animal's own dice
  // The dragon's voice has its own way out, so its fire can cut the roar short instead of roaring twice
  // `roar` is the moment his fire hits: until it is over, his call keeps quiet and everything else that lands, lands with it
  let jaw = [], roar = { hit: 0, over: 0 }; const roaring = t => t < roar.over && t < roar.hit;
  const VOICE = [
    // A mole: two to four small squeaks
    (t, f, k, d) => { const n = floor(d(2, 5)), up = d() > .5; for (let i = 0; i < n; i++) { const hz = f * d(.85, 1.25), len = d(.06, .1) * k; tone(up ? hz * .75 : hz * 1.2, up ? hz * 1.25 : hz * .8, len, 'triangle', .95, t + i * d(.1, .13) * k, .008, fx, 5200); } },
    // Yips and chatter
    (t, f, k, d) => { const n = floor(d(2, 4)), bend = d(1.25, 1.7); for (let i = 0; i < n; i++) throat(t + i * .16 * k, d(.11, .15) * k, [[0, f], [.35, f * bend], [1, f * .8]], { type: 'square', vol: .3, soft: .012, open: 3200, ring: f * 2 }); },
    // Honks and barks
    (t, f, k, d) => { const n = floor(d(1, 4)), bark = d() > .5, len = (bark ? .19 : .3) * k; for (let i = 0; i < n; i++) { const hz = f * (i ? .9 : 1); throat(t + i * (len + .06), len, [[0, hz * .8], [.2, hz * (bark ? 1.3 : 1.05)], [1, hz * (bark ? .6 : .85)]], { vol: .72, soft: .015, open: 2300, ring: d(700, 1000), rough: bark ? .5 : .15, rate: 45, pair: 9 }); } },
    // A bugle that breaks upward and falls away across the canyon
    (t, f, k, d) => { const len = d(1, 1.25) * k, top = d(1.45, 1.6); throat(t, len, [[0, f * .85], [.1, f], [.24, f], [.3, f * top], [.7, f * top * 1.06], [1, f * .7]], { vol: .62, soft: .05, open: 2100, ring: d(520, 760), shake: 22, pair: 8, rough: .12, rate: 30, to: [fx, canyon] }); tone(f * .5, f * .45, len, 'sine', .4, t, .08, grit); air(500, 1300, len * .8, .12, t, .1, fx, 'bandpass', 1.2); },
    // A great beast: one full roar, then a short one that answers it
    (t, f, k, d) => { const len = d(1.35, 1.6) * k, ring = d(330, 460); boom(.75, t, 130, 40, .8 * k); throat(t, len, [[0, f * .75], [.16, f * 1.4], [.5, f * 1.2], [1, f * .62]], { vol: .75, soft: .06, open: 1500, ring, rough: .6, rate: d(24, 29), pair: 14, to: [grit, canyon] }); tone(f, f * .55, len, 'sine', .55, t, .05, grit); air(420, 900, len, .34, t, .09, fx, 'bandpass', .8); throat(t + len * .95, len * .5, [[0, f * .9], [.25, f * 1.1], [1, f * .55]], { vol: .55, soft: .04, open: 900, ring, rough: .7, rate: 21, pair: 14, to: [grit, canyon] }); },
    // The dragon: a chest, a throat and a scream at once, and a growl that rolls on after the echo
    (t, f, k, d) => {
      const [mouth, chest, walls] = jaw = [fx, grit, canyon].map(bus => gain(1, bus));
      const len = d(2.3, 2.6) * k, ring = d(210, 290), scream = d(3.4, 4.2); boom(1.1, t, 140, 31, 1.7 * k, chest); air(260, 700, len, .75, t, .16, mouth, 'bandpass', .7);
      throat(t, len, [[0, f * .7], [.14, f * 1.45], [.5, f * 1.25], [1, f * .6]], { vol: .95, soft: .07, open: 1400, ring, rough: .7, rate: d(19, 23), pair: 18, to: [chest, walls] }); tone(f * 1.1, f * .62, len, 'sine', .9, t, .06, chest);
      throat(t + .1, len * .75, [[0, f * scream * .6], [.2, f * scream], [.6, f * scream * .9], [1, f * scream * .4]], { vol: .5, soft: .12, open: 3200, ring: 1100, rough: .85, rate: 33, pair: 25, to: [mouth, walls] });
      throat(t + len * .92, len * .6, [[0, f * .95], [.3, f * 1.05], [1, f * .6]], { vol: .7, soft: .15, open: 480, ring: 160, rough: .9, rate: 14, pair: 12, to: [chest, walls] });
    },
    // Not of this earth: it breathes in first, then the ground hums, something sings in notes that don't belong together, and the voice bends up where an animal's would fall
    (t, f, k, d) => {
      const len = d(3.1, 3.5) * k, go = t + .42; air(180, 2600, .42, .5, t, .39, room, 'bandpass', 1.4); boom(1.25, go, 120, 29, 2.4 * k); boom(.9, go + len * .5, 90, 29, 1.6 * k);
      for (const off of [1, 1.045]) tone(f * off, f * .85 * off, len, 'sine', .72, go, .1, grit);
      throat(go, len, [[0, f * 1.5], [.3, f * .95], [.6, f], [1, f * 1.9]], { vol: .8, soft: .12, open: 1100, ring: d(170, 240), rough: .8, rate: 9, pair: 22, to: [grit, canyon] });
      throat(go + .2, len * .85, [[0, f * 6], [.5, f * 5.3], [1, f * 8.5]], { type: 'square', vol: .36, soft: .5, open: 2200, ring: 900, rough: 1, rate: d(61, 83), shake: 60, to: [fx, canyon] });
      [1, 1.414, 2.13].forEach((r, i) => tone(f * 12 * r, f * 12 * r * (i % 2 ? 1.12 : .9), len * .95, 'sine', .2, go + i * .13, .7, i ? canyon : fx));
    },
  ], PITCH = [1750, 780, 330, 168, 86, 52, 39];

  /* ---- The tune: sixteen steps to a bar, four bars round ---- */
  const ROOT = [0, 0, 1, -2], KICK = [[0, 3, 6, 10, 12], [0, 3, 6, 11, 14], [0, 3, 6, 10, 12], [0, 3, 6, 9, 12, 14]], SLOW = [[0, 6, 12], [0, 6, 10]], SNAP = [[4, 7, 12, 15], [4, 7, 12, 14]];
  // [step, notes above the root, how many steps it lasts, where it slides to]
  const BASS = [[[0, 0, 3], [3, 0, 3], [6, 0, 4, -2], [10, 0, 2], [12, 3, 4, 0]], [[0, 0, 3], [3, 0, 3], [6, 0, 5, 12], [11, 7, 3, 0], [14, 0, 2]]];
  const BELL = [[[0, 12], [2, 12], [5, 8], [7, 12], [10, 13], [13, 7]], [[0, 12], [3, 5], [5, 8], [8, 7], [11, 3], [14, 5]], [[0, 13], [2, 13], [5, 8], [7, 13], [10, 17], [13, 15]], [[0, 10], [3, 13], [6, 10], [8, 8], [10, 7], [12, 5], [14, 7]]];
  const CHANT = [[[4, 0], [7, 0], [14, 3]], [[4, 0], [10, 3], [12, 0]]];
  const kick = (t, v) => { boom(v * 1.1, t, 175, 45, .34, dirt); boom(v * .7, t, 150, 43, .38, drums); air(3400, 500, .025, v * .6, t, .001, drums); const g = pump.gain; g.setValueAtTime(.3, t); g.linearRampToValueAtTime(1, t + STEP * 2); };
  const clap = (t, v) => { for (const w of [0, .011, .024]) air(1700, 1000, w === .024 ? .2 : .03, v, t + w, .001, drums, 'bandpass', .9); tone(260, 170, .1, 'triangle', v * .6, t, .002, dirt); };
  const hat = (t, v, len = .035) => air(6800, 6000, len, v, t, .002, drums, 'bandpass', .8);
  // The 808: a round low note pushed hard until it growls, that bends into the next one
  function low(n, t, len, v, to = n) {
    const a = note(n - 24), b = note(to - 24), g = shape(v, len, t, .006), o = ctx.createOscillator(), f = o.frequency; f.setValueAtTime(a * 1.8, t); f.exponentialRampToValueAtTime(a, t + .045); f.setValueAtTime(a, t + len * .45); f.exponentialRampToValueAtTime(b, t + len * .95); o.connect(g); g.connect(slab); o.start(t); o.stop(t + len + .05);
  }
  const bell = (n, t, v) => { for (const off of [-.08, .06]) tone(note(n + off), note(n + off - .12), .3, 'square', v * .62, t, .002, tune, 1500, 3600); tone(note(n) * 1.48, note(n) * 1.47, .16, 'square', v * .5, t, .002, tune, 1700, 3000); tone(note(n), note(n - .3), .22, 'square', v * .4, t, .004, echo, 1300); };
  // A shouted "eh" made from two filtered buzzes; nobody's voice
  function chant(n, t, v) { const g = shape(v, .15, t, .012), o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(note(n - 5), t); o.frequency.exponentialRampToValueAtTime(note(n - 9), t + .15); for (const hz of [560, 1750, 2500]) o.connect(filter('bandpass', hz, 5, g)); g.connect(tune); g.connect(echo); o.start(t); o.stop(t + .2); }
  // What plays at this moment: how loud, how far the lid is open, and which parts. Nothing at all means silence.
  function part(s) {
    const { phase, scope = 0, calm } = hunt || {}, all = { kick: 1, clap: 1, bass: 1, bell: 1, hat: 1 };
    if (calm) return { v: .55, lid: 2600, bass: 1, bell: .5 };
    if (phase === 'fly') return hunt.s > FLYING - .16 ? null : { v: 1.12, lid: 15000, chant: 1, ...all };
    if (phase === 'miss') return hunt.s > 1.5 ? { v: .4, lid: 1200, slow: 1, bass: 1 } : null;
    // Scoped in: from a rumble behind a wall to nearly the whole tune, over about two and a half seconds
    if (phase === 'aim') return scope > .6 ? { v: .34 + swell * .5, lid: 420 * pow(16, swell), slow: 1, bass: 1, clap: swell > .3, bell: swell > .25 ? .5 + swell * .5 : 0, hat: swell > .45, rush: swell } : { v: .62, lid: 3400, slow: 1, clap: 1, bass: 1, bell: .8 };
    if (phase !== 'show') return grid.after > 0 ? { v: .8, lid: 7000, ...all } : { v: .4, lid: 1500, slow: 1, clap: 1, bass: 1, bell: .6 };
    if (hunt.tune != null) { if (hunt.wait != null || s >= 14.44) return null; const q = min(1, max(0, (s - 2.9) / 11.5)); return s > 11.6 ? { v: 1, lid: 11000, roll: 1, bell: 1, bass: 1 } : { v: .75 + .3 * q, lid: 1300 * pow(9, q), chant: s > 8.9, ...all }; } // the long climb to a rare one
    if (s < .6) return null; if (s < 4.3) return { v: .92, lid: 6000, ...all, bell: 0 }; if (s < 7.5) return { v: 1, lid: 9000, ...all };
    if (s < 8.9) return null; if (s < 10.75) return { v: 1.05, lid: 11000, chant: 1, ...all }; if (s < 11.68) return null; if (s < 14.44) return { v: .9, lid: 10000, roll: 1, bell: 1 };
    if (s < DROP - .03) return null; if (s < 18.4) return { v: 1.12, lid: 15000, chant: 1, stab: 1, ...all }; if (s < LAND - .03) return null; return { v: 1.12, lid: 15000, chant: 1, stab: 1, ...all };
  }
  const grid = { zero: 0, n: 0, show: false, after: 0 }, shown = () => !!hunt && (hunt.phase === 'show' || hunt.phase === 'fly') && !hunt.calm;
  function line(zero, first) { grid.zero = zero; grid.n = first; }
  // The show and the tune run on two clocks. If a slow computer pulls them apart, the tune jumps to the picture.
  function follow() { const zero = ctx.currentTime - (hunt.tune ?? hunt.s) + DROP + (hunt.phase === 'fly' ? FLYING : 0); if (!grid.show || Math.abs(zero - grid.zero) > .07) line(zero, Math.ceil((ctx.currentTime - zero) / STEP)); grid.show = true; }
  function tick() {
    if (!ctx || !on || !playing) return; const t = ctx.currentTime;
    if (grid.show && !shown()) { grid.show = false; if (hunt.phase === 'idle' && !hunt.calm) { grid.after = 64; line(grid.zero + 36 * STEP, grid.n - 36); } }
    if (grid.zero + grid.n * STEP < t - .05) { if (grid.show) grid.n = Math.ceil((t - grid.zero) / STEP); else line(t + .06, 0); }
    if (document.hidden) { level.gain.setTargetAtTime(0, t, .2); return; } // another tab is open: only "needs you" may sound
    for (; grid.zero + grid.n * STEP < t + .12; grid.n++) { const when = grid.zero + grid.n * STEP, s = DROP + grid.n * STEP; one(when, grid.show && s > LAND - .03 ? grid.n - 36 : grid.show && s < 0 ? grid.n + 8 : grid.n, part(s), s); if (!grid.show && grid.after > 0) grid.after--; }
  }
  function one(t, n, p, s) {
    if (!p) return; const bar = ((floor(n / 16) % 4) + 4) % 4, k = ((n % 16) + 16) % 16, c = ROOT[bar], b = bar % 2; if (k % 2) t += STEP * .1;
    level.gain.setTargetAtTime(p.v, t, .02); lid.frequency.setTargetAtTime(p.lid, t, .05);
    if (p.kick && KICK[bar].includes(k) || p.slow && SLOW[b].includes(k)) kick(t, k ? .6 : .72); if (p.clap && (p.slow ? k === 8 : SNAP[b].includes(k))) clap(t, k % 8 === 4 || p.slow ? 1.4 : .8); if (p.hat && (!p.slow || k % 2 === 0)) hat(t, k % 4 === 2 ? .6 : k % 2 ? .2 : .32, k % 4 === 2 ? .09 : .035);
    if (p.bass) for (const [i, up, len, to] of BASS[b]) if (i === k) low(c + up, t, len * STEP * 1.05, .5, to === undefined ? c + up : c + to); if (p.bell) for (const [i, up] of BELL[bar]) if (i === k) bell(up, t, .46 * p.bell);
    if (p.chant) for (const [i, up] of CHANT[b]) if (i === k) chant(c + up, t, 1.5); if (p.stab && (k === 0 || k === 6 && b)) brass([c - 12, c, c + 7, c + 12], .13, t, k ? .2 : .5, 3000);
    if (p.rush > .2 && k % (p.rush > .8 ? 1 : 2) === 0) { air(500 + p.rush * 3500, 400 + p.rush * 3000, .07, p.rush * .5, t, .004, rise, 'bandpass', 1.4); if (p.rush > .6) tone(note(-12 + p.rush * 12), note(-12 + p.rush * 12), .09, 'sawtooth', p.rush * .1, t, .004, rise, 1800); }
    if (p.roll) { const into = (s - 11.71) / STEP, gap = into < 7.5 ? 4 : into < 15.5 ? 2 : 1; if (k % 4 === 0) kick(t, .7); if (k % gap === 0) { clap(t, .2 + into * .012); tone(190 + into * 9, 170 + into * 9, .08, 'triangle', .3, t, .002, drums); } if (k % 2 === 0) low(0, t, STEP * 1.7, .5); }
  }

  /* ---- The effects ---- */
  // Many notes behind one lid: a wide chord that costs little
  const chord = lined(3, (notes, len, vol, t, bright = 2400, bus = fx) => { const g = shape(vol / pow(notes.length, .5), len, t, .008), f = filter('lowpass', bright, .8, g); f.frequency.setValueAtTime(bright * 1.6, t); f.frequency.exponentialRampToValueAtTime(bright * .2, t + len); for (const n of notes) for (const off of n < 0 ? [0] : [-.07, .07]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = note(n + off); o.connect(f); o.start(t); o.stop(t + len + .05); } g.connect(bus); g.connect(room); });
  // A jet of fire: a low roll and a bright hiss from one stream, both swaying slowly, that burns for most of its length and then dies down
  const jet = lined(0, (t, len, vol) => {
    const n = ctx.createBufferSource(), g = ctx.createGain(), sway = gain(.78, g), low = filter('lowpass', 500, .9, sway), high = filter('bandpass', 1800, .6, gain(.5, sway)), end = t + len; n.buffer = hiss; n.loop = true; n.connect(low); n.connect(high);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .07); g.gain.linearRampToValueAtTime(vol * 1.1, t + len * .64); g.gain.exponentialRampToValueAtTime(.0001, end);
    low.frequency.setValueAtTime(400, t); low.frequency.exponentialRampToValueAtTime(1500, t + .16); low.frequency.exponentialRampToValueAtTime(700, t + len * .64); low.frequency.exponentialRampToValueAtTime(130, end); high.frequency.setValueAtTime(2600, t); high.frequency.exponentialRampToValueAtTime(900, end);
    for (const [hz, much, to] of [[4.3, .2, sway.gain], [2.7, 500, low.detune]]) { const o = ctx.createOscillator(); o.frequency.value = hz; o.connect(gain(much, to)); o.start(t); o.stop(end + .05); }
    g.connect(fx); n.start(t, random()); n.stop(end + .05);
  });
  // A small electric snap
  const snap = (t, vol) => { const hz = 1800 + random() * 2600; air(hz * 1.6, hz, .03, vol, t, .001, fx, 'bandpass', 3); tone(hz, hz * .3, .035, 'square', vol * .16, t, .001, fx, 5200); };
  // The nearest step of the beat, when the tune is playing
  const beat = t => playing && grid.zero ? grid.zero + Math.round((t - grid.zero) / STEP) * STEP : t;
  /* The flight down the range to a rare one. Its sounds are timed in seconds from the cut to the far end, like the camera in snipe.js, and `trip` holds
     this one's own dice: the wind, the crystals flicking past and the path of the climb come out a little different every time. */
  let trip = null; const OPENS = 4.15, soaring = () => !!hunt && hunt.grand != null, PASS = [[1.52, 78], [2.4, 52], [3.3, 25], [4.1, 14.5]];
  const pack = () => { const bus = gain(1, fx), side = v => { const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(bus); return p; }; return { bus, sides: [side(-.8), side(.8)], bends: [1, 2, 3].map(() => random() * 2.4 - 1.2), k: 0 }; };
  function flight() {
    trip = pack(); const t = at(0), bus = trip.bus, end = t + 4.6, n = ctx.createBufferSource(), g = ctx.createGain(), wide = filter('bandpass', 260, .6, g), deep = filter('lowpass', 130, .8, gain(.9, g)), way = 1 + (random() - .5) * .3; n.buffer = hiss; n.loop = true; n.connect(wide); n.connect(deep); g.connect(bus);
    duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(1, t, .1); g.gain.setValueAtTime(.0001, t); wide.frequency.setValueAtTime(240, t); deep.frequency.setValueAtTime(120, t);
    for (const [w, v, hz, low] of [[.9, .22, 420, 160], [1.5, .6, 900 * way, 260], [2.4, 1.3, 1900 * way, 420], [3.2, 1.7, 2700 * way, 520], [3.7, .7, 800, 240], [4.1, .2, 320, 130], [4.55, .0001, 200, 90]]) { g.gain.exponentialRampToValueAtTime(v, t + w); wide.frequency.exponentialRampToValueAtTime(hz, t + w); deep.frequency.exponentialRampToValueAtTime(low, t + w); }
    n.start(t, random()); n.stop(end); tone(44, 118, 3.2, 'triangle', .5, t, 2.7, bus); tone(118, 40, .95, 'triangle', .5, t + 3.15, .03, bus);
    // Each pair of crystals flicks past, one side and then the other, at the moment the camera passes it
    for (let i = 0; i < 13; i++) { const z = 78 - i * 5.1, j = PASS.findIndex((q, k) => k && z >= q[1]), [a, from] = PASS[j - 1], [b, to] = PASS[j], w = t + a + (b - a) * (from - z) / (from - to), side = trip.sides[i % 2], hz = note(24 + MINOR[floor(random() * 7)]); air(4200 + random() * 1500, 700, .17, .75, w - .07, .07, side, 'bandpass', 1.3); tone(hz * 1.03, hz * .94, .22, 'sine', .13, w - .01, .004, side); }
  }
  // One beat of the climb. It slides up exactly as far as the luck number does, swells, and is snatched away for the next. The bends are nothing at either end, so every climb starts and finishes in tune
  const bent = k => -12 + 24 * k + trip.bends.reduce((a, v, i) => a + v * Math.sin(k * PI * (i + 1)), 0);
  function climb(k) {
    trip ||= pack(); const t = at(0), a = trip.k < k ? trip.k : 0, end = t + .47, g = ctx.createGain(), v = .16 + k * .26, lid = filter('lowpass', 500 * pow(12, a), 2.2, g); trip.k = k;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * .45, t + .03); g.gain.linearRampToValueAtTime(v, t + .42); g.gain.exponentialRampToValueAtTime(.0001, end); lid.frequency.setValueAtTime(500 * pow(12, a), t); lid.frequency.exponentialRampToValueAtTime(500 * pow(12, k), t + .4);
    for (const [up, type] of [[-.08, 'sawtooth'], [.08, 'sawtooth'], [7, 'triangle'], [-12, 'square']]) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(note(bent(a) + up), t); o.frequency.exponentialRampToValueAtTime(note(bent(k) + up), t + .25); o.connect(lid); o.start(t); o.stop(end + .03); }
    g.connect(rise); air(500 * pow(9, a), 500 * pow(9, k), .46, .25 + k * .5, t, .42, rise, 'bandpass', 1.6);
  }
  // One beat of huge wings, and one click of a number climbing (0 at the bottom, 1 at the top)
  const wing = i => { const t = at(0), k = min(2, max(0, i - 4 || 0)); air(160, 1100, .2, 1.2 + k * .2, t, .16, fx, 'bandpass', .8); air(1500 - k * 150, 110, .42 + k * .1, 1.3 + k * .15, t + .17, .02); boom(.7 + k * .15, t + .17, 105, 38 - k * 3, .4 + k * .1); air(2600, 900, .05, .8, t + .18, .002, fx, 'bandpass', 1.4); };
  const count = k => { k = min(1, max(0, +k || 0)); const t = at(0), hz = note(trip ? bent(k) + 24 : 12 + k * 24); tone(hz, hz * 1.02, .05, 'triangle', .42 + k * .16, t, .002, fx); if (k === 1) for (const n of [36, 43]) tone(note(n), note(n), .5, 'sine', .24, t + .01, .003); };
  const S = {
    spot() { pluck(7, .3, at(0), .3); pluck(12, .34, at(.11), .5); boom(.3, at(0), 150, 70, .2); boom(.4, at(.5), 210, 85, .14); air(1700, 500, .06, .25, at(.5), .002); },
    scope() { const t = at(0); for (const w of [0, .07, .19]) { boom(.34, t + w, 260, 110, .09); air(4200, 1400, .035, .5, t + w, .001, fx, 'bandpass', 2); tone(1900 - w * 3000, 900, .03, 'square', .06, t + w, .001); } air(300, 1900, .3, .35, t, .22, fx, 'bandpass', 1.2); boom(.5, t + .2, 120, 38, .6); }, beat(i = 0) { boom(.6 + i * .25, at(0), 95, 46, .2); boom(.42 + i * .2, at(.17), 85, 42, .18); },
    thoop() { cut(.03); const t = at(0); boom(1.25, t, 230, 34, 1.3); boom(.8, t, 460, 90, .16); air(5200, 180, .5, 1.1, t, .001); air(900, 70, .9, .8, t, .002); tone(170, 620, .1, 'sine', .4, t); for (const w of [.34, .43]) { air(3800, 1500, .03, .5, t + w, .001, fx, 'bandpass', 2); boom(.3, t + w, 300, 130, .07); } },
    // Each hoop rings a step higher than the last
    hoop(i = 0) { const t = at(0), n = MINOR[i % 7] + (i > 6 ? 12 : 0); air(500 + i * 90, 3600, .16, .42, t, .07, fx, 'bandpass', 1.5); pluck(n + 5, .17, t, .5); tone(note(n + 17), note(n + 17), .3, 'sine', .07, t, .003, room); if (i % 3 === 0) boom(.8, t, 170, 40, .4); },
    swivel() { const t = at(0); air(220, 2600, .7, .75, t, .4, fx, 'bandpass', 1); air(2600, 300, .6, .4, t + .4, .05, fx, 'bandpass', 1); boom(.7, t + .35, 140, 32, .9); },
    tick(k) { if (k !== undefined) { if (soaring()) climb(k); return count(k); } const t = at(0); for (const [w, hz] of [[0, 2300], [.075, 3100]]) { tone(hz, hz * .97, .07, 'square', .2, t + w, .001, fx, 6000); tone(hz * 1.51, hz * 1.5, .05, 'sine', .2, t + w, .001); air(5200, 3000, .02, .8, t + w, .001, fx, 'bandpass', 1.5); } boom(.5, t, 320, 110, .1); pluck(24, .16, t + .08, .5); },
    whoosh() { if (soaring()) return flight(); trip = null; const t = at(0); air(180, 1500, 2.6, .5, t, 2.3, fx, 'bandpass', .9); tone(52, 104, 2.7, 'triangle', .34, t, 2.3, grit); tone(note(-12), note(0), 2.7, 'sawtooth', .07, t, 2.4, fx, 800); }, pass() { air(1700, 160, .6, .8, at(0), .2, fx, 'bandpass', 1.1); tone(210, 80, .55, 'triangle', .35, at(.02), .18, grit); },
    flap(i) { if (i !== undefined) return wing(i); for (let i = 0; i < 6; i++) air(900, 300, .07, .5, at(i * .07), .012); for (const w of [0, .16, .3]) tone(620, 880, .09, 'triangle', .13, at(w), .01, fx, 1800); }, gasp() { tone(note(0), note(12), .42, 'triangle', .2, at(0), .06, fx, 1800); air(300, 1600, .5, .3, at(0), .42, fx, 'bandpass'); },
    hit() { cut(.02); const t = at(0); boom(1.15, t, 210, 32, 1.25); boom(.7, t + .012, 420, 90, .22); air(3600, 90, .75, 1, t, .002); air(700, 90, .9, .9, t, .003); brass([-12, -5, 0, 3], .3, t, .55, 2600, fx); tone(110, 330, .16, 'triangle', .4, at(.24), .01, grit); tone(330, 130, .3, 'triangle', .35, at(.38), .01, grit); sparkle(8, 7, .26, .05, .16); },
    miss() { cut(.1); tone(note(12), note(-9), .7, 'triangle', .26, at(0), .01, fx, 1600); boom(.6, at(.7), 200, 70, .2); boom(.5, at(.86), 170, 55, .28); }, tease() { [7, 6, 7, 3, 0].forEach((n, i) => { pluck(n, .26, at(i * .13), .16); boom(.2, at(i * .13), 120, 70, .1); }); },
    egg() { tone(note(-12), note(0), .35, 'triangle', .35, at(0), .02); boom(.5, at(0), 130, 55, .4); riser(2.1, .1); }, crack(i = 0) { for (let j = 0; j < 3 + i; j++) { boom(.3 + i * .08, at(j * .05), 380 - i * 40, 130, .07); air(1900, 500, .05, .45, at(j * .05), .002); } boom(.45 + i * .12, at(0), 150, 60, .25); },
    form(k = 1) { const t = at(0), r = [0, 0, 3, 7, 10, 12][k], big = k / 5; boom(.95 + big * .25, t, 180 + k * 10, 40 - k * 1.5, .7 + big * .5); air(2600 + k * 300, 110, .5 + big * .3, .7 + big * .3, t, .002); brass([r - 12, r - 5, r, r + 3 + (k === 2)], (.22 + big * .1), t, .5 + big * .2, 2000 + k * 260, fx); sparkle(4 + k, r + 5, .08, .055, .14); tone(note(r + 7), note(r + 12), .5, 'triangle', .3 + big * .12, t, .03, fx, 2600); riser([0, 1.8, 1.8, 1.35, 1.8, 2.7][k], .1 + big * .12); },
    stall() { cut(.05); tone(note(0), note(-26), .62, 'sawtooth', .28, at(0), .01, fx, 700); air(1200, 120, .55, .4, at(0), .02); pluck(3, .24, at(.62), .12); pluck(6, .26, at(.76), .3); }, hush() { cut(.04); for (const w of [2, 6]) boom(.24, at(w * STEP), 80, 42, .16); },
    reveal() {
      const t = at(0);
      // The end of the climb to a rare one: the whole canyon goes off
      if (trip) { trip.bus.gain.setTargetAtTime(0, t, .02); trip = null; chord([-24, -12, -5, 0, 7, 12], 2.4, .75, t, 3400); air(6500, 200, .35, 1.1, t, .001); boom(1.1, t, 120, 27, 2.4); boom(.8, t, 180, 52, .5, canyon); }
      boom(1.25, t, 200, 30, 2.1); boom(.8, t + .01, 420, 87, .3); air(4200, 120, 1.6, .9, t, .002); choir([-12, 0, 3, 7, 12, 15], 3, .4, t, .03, fx); sparkle(16, 12, .1, .115, .13); },
    // The crosshair slides onto an animal: the rarer it is, the more notes and the higher they go
    lock(i = 0) { for (let k = 0; k <= min(i, 4); k++) pluck(12 + MINOR[(i + k) % 7], .1 + i * .015, at(k * .05), .25); },
    // After the big reveal, a run up for each step of rarity, and a bell for something the zoo has never had
    // Something mighty comes down: a crack, a floor that drops away, two aftershocks and falling stones
    stomp() {
      const t = at(0); boom(1.5, t, 170, 29, 1.9); boom(1, t + .008, 420, 80, .3); air(3200, 90, .9, 1.2, t, .001); air(320, 60, 2.2, 1, t, .03); tone(41, 29, 2.3, 'sine', .8, t, .04, grit); boom(.55, t, 190, 60, .4, canyon);
      boom(.95, t + .46, 110, 30, .9); boom(.6, t + .92, 90, 30, .8); for (let i = 0; i < 9; i++) air(900 + random() * 1600, 400, .05, .3 - i * .025, t + .3 + i * .13 + random() * .07, .002, room, 'bandpass', 2);
    },
    // The air is sucked out of the canyon for 2.3 seconds, and the music shrinks back, just before something mighty lands
    omen(secs) {
      // In flight it is one short breath in, over just as the climb begins
      const t = at(0), g = duck.gain, len = soaring() ? max(.3, OPENS - hunt.grand) : min(2.3, max(.3, +secs || 2.3)), k = len / 2.3; g.cancelScheduledValues(t); g.setTargetAtTime(.35, t, .5 * k); g.setTargetAtTime(1, t + len + .08 * k, .02);
      air(140, 1500, len, .6, t, 2.2 * k, rise, 'bandpass', .8); air(900, 6500, len, .22, t, 2.24 * k, rise, 'bandpass', 1.2); tone(34, 68, len, 'triangle', .6, t, 2.1 * k, rise, 400); for (const n of [-12, -10.9]) tone(note(n), note(n + 7), len, 'sawtooth', .09, t, 2.2 * k, rise, 1300, 300);
      [0, .7, 1.25, 1.65, 1.93, 2.12].forEach((w, i) => { if (len > 1 || i % 2) boom(.3 + i * .07, t + w * k, 85, 40, .22, rise); });
    },
    step(i = 4) { const t = at(0), k = min(2, max(0, i - 4)); boom(.95 + k * .2, t, 125 - k * 10, 42 - k * 6, .4 + k * .2); boom(.7, t + .004, 330 - k * 50, 110 - k * 15, .1); air(1900, 160, .24 + k * .1, .9 + k * .15, t, .003); if (k > 1) boom(.3, t, 120, 45, .3, canyon); },
    call(kind) { const { tier = 0, seed = 0, size = 1, shiny } = kind || {}, i = min(6, max(0, floor(tier) || 0)), z = min(3.5, max(.4, +size || 1)), d = dice(seed + i * 31), f = PITCH[i] * d(.9, 1.1) * pow(z, -.42), t = at(0); if (i !== 5 || t >= roar.over) VOICE[i](t, i > 4 ? max(33, f) : f, pow(z, .3), d); if (shiny) [24, 31, 36].forEach((n, j) => tone(note(n), note(n), .7, 'sine', .14, t + .05 + j * .07, .004)); },
    // The crystal dragon breathes in for .535 seconds, then one roar and a jet of blue fire that burns for `burn` seconds. In the show the hit is set by the picture's own clock, so a late frame can't make it late
    blaze(burn = 1.215) {
      const t = at(0), late = hunt && hunt.phase === 'show' ? DROP + 1.385 - hunt.s : .535, h = t + (late > .3 && late < .7 ? late : .535), wind = h - t - .015, off = h + burn, g = duck.gain; burn = min(3, max(.2, burn)); roar = { hit: h, over: off + .6 };
      for (const v of jaw) { v.gain.cancelScheduledValues(t); v.gain.setValueAtTime(1, t); v.gain.linearRampToValueAtTime(0, t + wind * .8); } jaw = [];
      g.cancelScheduledValues(t); g.setTargetAtTime(.3, t, .1); g.setTargetAtTime(.5, h, .1); g.setTargetAtTime(1, off, .2); // the tune makes room for it
      air(260, 2600, wind, .8, t, wind * .92, fx, 'bandpass', 1.1); tone(58, 232, wind, 'sawtooth', .24, t, wind * .92, fx, 1500); tone(700, 3300, wind, 'triangle', .1, t, wind * .92);
      boom(1.5, h, 170, 29, 1.6); boom(.9, h + .006, 420, 85, .25); air(4200, 120, .5, 1, h, .002); tone(46, 30, burn + .4, 'sine', .75, h, .03, grit);
      throat(h, burn * 1.5 + .1, [[0, 64], [.09, 120], [.45, 98], [1, 46]], { vol: .95, soft: .03, open: 1800, ring: 270, rough: .7, rate: 22, pair: 20, to: [grit, canyon] }); jet(h, burn / .64, 1.6);
      for (let i = 0, n = Math.round(burn / .08); i < n; i++) snap(h + .08 + (i + random() * .7) * (burn - .08) / n, .85 - i / n * .25);
      air(700, 220, .5, .3, off + .06, .12, fx, 'bandpass', .8);
    },
    // The same fire for calm mode: a soft breath of warmth
    ember() { const t = at(0); air(320, 800, .6, .2, t, .2, fx, 'bandpass', .8); boom(.2, t + .1, 88, 50, .4); for (const w of [.16, .31]) air(3200, 2400, .02, .12, t + w, .002, fx, 'bandpass', 2); },
    // Light runs along a mirror-bright back and rings at the end of it
    shine() { const t = at(0); air(1800, 8200, .75, .6, t, .5, fx, 'bandpass', 2.5); [12, 19, 24, 27, 31, 36].forEach((n, i) => tone(note(n), note(n) * 1.004, .5, 'sine', .28, t + i * .07, .004)); tone(note(12), note(36), .5, 'triangle', .14, t, .3); for (const n of [36, 36.12, 43]) tone(note(n), note(n), 1.5, 'sine', .22, t + .5, .006); air(7200, 6200, .4, .5, t + .5, .004, fx, 'bandpass', 1.5); },
    size(i) {
      const t = at(0), lands = after => roaring(t) ? roar.hit : t + after;
      if (i === 'tiny') { tone(900, 2300, .09, 'triangle', .85, t, .008); tone(2500, 1700, .13, 'triangle', .85, t + .11, .008); tone(1500, 2900, .06, 'sine', .6, t + .27, .006); }
      else if (i === 'big') { const s = lands(.24); tone(240, 95, s - t + .06, 'sawtooth', .28, t, .02, grit, 900); boom(1, s, 150, 42, .65); air(1300, 150, .3, .55, s, .003); }
      else if (i === 'giant') { const s = lands(.35); tone(210, 55, s - t + .05, 'sawtooth', .35, t, .03, grit, 700); boom(1.2, s, 160, 34, 1.2); boom(.6, s + .01, 380, 90, .2); air(2000, 100, .7, .9, s, .002); boom(.4, s, 150, 55, .35, canyon); boom(.7, s + .46, 100, 34, .7); }
      else if (i === 'colossal') { const s = lands(.6); tone(260, 34, s - t + .02, 'sawtooth', .45, t, .04, grit, 800); air(1800, 140, s - t, .5, t, (s - t) * .83, fx, 'bandpass', 1); boom(1.5, s, 180, 29, 2.3); boom(1, s + .008, 440, 80, .32); air(3600, 80, 1.3, 1.25, s, .001); air(300, 55, 2.4, 1, s, .03); tone(40, 28, 2.6, 'sine', .9, s, .04, grit); chord([-24, -12, -5, 0], 1.9, .34, s, 1300); boom(.6, s, 170, 50, .5, canyon); boom(1, s + .55, 105, 29, 1.2); }
    },
    grand(i = 0) {
      if (i < 4) { for (let k = 0; k <= i; k++) { [0, 3, 7].forEach(n => pluck(n + MINOR[k % 7] + 12, .12, at(k * .115), .4, room)); if (k > 2) boom(.5, at(k * .115), 190, 60, .2); } return; }
      // From Legendary up it hits, climbs, and lands on the beat with the bass. Mythic climbs twice as far. Impossible lands, holds its breath, and lands again, harder
      const t = at(0), k = min(2, i - 4), run = k ? 8 : 4, land = roaring(t) ? roar.hit : beat(t + run * STEP), gap = (land - t) / run;
      boom(.7 + k * .1, t, 170, 48, .35); air(260, 3000 + k * 1500, land - t, .26 + k * .1, t, (land - t) * .94, fx, 'bandpass', 1.1); tone(note(-12), note(0), land - t, 'sawtooth', .12 + k * .03, t, (land - t) * .9, fx, 1500);
      for (let j = 0; j < run; j++) { const n = note(MINOR[j % 7] + (j > 6 ? 12 : 0) + 7); tone(n, n, .2, 'triangle', .3 + j * .02, t + j * gap, .005); if (j) boom(.3 + j / run * .3, t + j * gap, 150 + j * 14, 62, .12); }
      const glints = (n, base, when) => { for (let j = 0; j < n; j++) { const hz = note(base + MINOR[j % 7]); tone(hz, hz, .32, 'sine', .22, when + j * .075, .004); } };
      const hit = (when, notes, much, len) => { boom(1.1 + much * .2, when, 190, 38 - much * 4, 1 + much * .6); boom(.75, when + .006, 420, 88, .2); air(3600 + much * 600, 110, .7 + much * .4, .85 + much * .18, when, .002); chord(notes, len, .4 + much * .06, when, 2200 + much * 700); };
      if (!k) { hit(land, [-12, -5, 0, 7], 0, 1.3); glints(5, 12, land + .15); }
      else if (k === 1) { hit(land, [-24, -12, -5, 0, 7, 14], 1, 2.1); glints(9, 12, land + .15); boom(.9, land + STEP * 6, 120, 34, .8); }
      else { const again = beat(land + STEP * 6); hit(land, [-16, -4, 0, 3, 8], 1, (again - land) * .85); air(300, 5200, again - land - .06, .4, land, (again - land) * .9, fx, 'bandpass', 1.1); hit(again, [-24, -12, -5, 0, 7, 14, 19], 2, 3); tone(44, 30, 2.6, 'sine', .8, again, .03, grit); boom(.6, again, 170, 50, .5, canyon); glints(12, 19, again + .3); }
    },
    fresh() { [12, 19, 24, 31].forEach((n, k) => pluck(n, .16, at(k * .077), .8, room)); },
    chirp(i = 0) { for (let k = 0; k < 3; k++) { const n = 14 - i * 2 + (k % 2) * 4; tone(note(n), note(n + 5), .09, 'triangle', .2, at(k * .1), .01, room, 3000); } },
    rattle() { cut(.12); for (let i = 0; i < 8; i++) { tone(520 + random() * 500, 420, .09, 'triangle', .17, at(i * .08), .003, fx, 2000); air(1600, 700, .04, .22, at(i * .08), .002); } tone(note(12), note(-7), .72, 'triangle', .22, at(.38), .05, fx, 1500); air(300, 1400, .7, .25, at(.4), .6, fx, 'bandpass'); },
    thud() { const t = at(0); boom(1.2, t, 170, 30, 1.2); boom(.7, t + .01, 340, 95, .22); air(1700, 80, .6, 1, t, .003); [0, 3, 7, 12].forEach((n, i) => pluck(n + 12, .14, at(.05 + i * .035), .6)); },
    party() { for (let i = 0; i < 4; i++) { const w = .2 + i * STEP * 8; air(350, 1800, .28, .22, at(w), .22, fx, 'bandpass'); boom(.6, at(w + .3), 200, 60, .3); air(2800, 250, .4, .5, at(w + .3), .003); } sparkle(12, 12, .3, STEP, .13); choir([0, 3, 7, 12], 2.6, .1, at(.1), .3, fx); },
    skip() { cut(.05); air(250, 1900, .35, .5, at(0), .25, fx, 'bandpass'); boom(.4, at(0), 90, 55, .3); }, quiet() { cut(.1); }, ting(i = 0) { pluck(MINOR[i] + 5, .22, at(0), 1); }, softly() { choir([-12, 0, 3, 7], 3, .08, at(0), .6, fx); sparkle(7, 7, .2, .16, .12); },
    cheer() { [0, 3, 7].forEach((n, i) => pluck(n + 7, .24, at(i * .09), .28)); }, need() { quieter(); pluck(12, .5, at(0), .3); pluck(17, .5, at(.18), .5); }, stop() { quieter(); tone(note(7), note(-5), .5, 'triangle', .4, at(0), .01, fx, 1800); },
  };
  const quieter = () => { const t = ctx.currentTime, g = duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.25, t, .03); g.setTargetAtTime(1, t + .8, .25); };
  // The heartbeat follows the person's aim, faster while they hold their breath
  let last = 0, before = 0; setInterval(() => { const n = performance.now(), dt = Math.min(.2, (n - before) / 1000); before = n; if (on) hand(); swell = hunt && hunt.phase === 'aim' && hunt.scope > .6 ? min(1, swell + dt / 2.5) : 0; tick(); if (!on || !hunt || hunt.phase !== 'aim' || hunt.scope < .6 || document.hidden) return; const gap = hunt.steady ? 520 + hunt.breath * 330 : 820, t = performance.now(); if (t - last > gap) { last = t; S.beat(hunt.steady ? 1 - hunt.breath : 0); } }, 25);
  return {
    toggle(now) { if (!ctx) begin(); hunt = now || hunt; on = !on; if (on) { ctx.resume(); if (shown()) { grid.show = false; follow(); } } else { later = []; cut(.02); ctx.suspend(); } return on; },
    band(yes) { playing = yes; if (ctx && !yes) cut(.08); if (ctx && yes && on && shown()) { grid.show = false; follow(); } return playing; },
    play(name, i, now) { hunt = now || hunt; if (!on || !S[name] || (document.hidden && name !== 'need' && name !== 'stop')) return; try { if (shown()) follow(); S[name](i); } catch (e) { console.warn(`A sound could not play: ${e.message}`); } },
    tick, get names() { return Object.keys(S); }, get bus() { return out; },
  };
})();
