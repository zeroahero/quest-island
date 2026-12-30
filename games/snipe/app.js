// Snipe's page: the words over the shooting range, aiming, the zoo and the bubble where Claude answers.
// The range itself is the 3D game in engine/ (clay, cast, herd, luck, zoo, snipe, noise). It fills the screen and this lies on top.
// window.Game at the end is how the feed talks to it: see games/README.md. There is no text box here: Claude's own is just below.
(() => {
const $ = id => document.getElementById(id), app = $('app'), slow = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)');
const el = (tag, cls, ...inside) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside); return e; }, put = (e, text) => { if (e.textContent !== text) e.textContent = text; };
let clock = 0, flat = false, host = {};
/* ---- The shot ---- */
const { SHOW, CALM, FORMS } = Snipe, { TIERS } = Herd, stage = $('stage'), hunt = Snipe.now, parts = {}, part = (id, tag) => parts[id + tag] ||= $(id).querySelector(tag);
const kinds = () => `${Luck.zoo.kinds.size} of ${Herd.list.length} kinds`, times = n => n === 1 ? '1 animal' : `${n.toLocaleString('en')} animals`, hexOf = k => `color-mix(in srgb,${'#' + (typeof TIERS[k].hex === 'number' ? TIERS[k].hex.toString(16).padStart(6, '0') : TIERS[k].hex.replace('#', ''))} 60%,#fff)`;
let named = null; // the catch whose name is written up
function nameIt(c) {
  if (!c || named === c) return; named = c; stage.toggleAttribute('data-big', Snipe.isGrand()); let i = 0; const h = part('name', 'h2'), list = c.name.split(' '), many = Luck.zoo.count(c.id); h.replaceChildren(...list.flatMap(w => { const b = el('i'); for (const x of w) { const s = el('span', '', x); s.style.setProperty('--i', i++); b.append(s); } return [b, ' ']; }));
  h.style.setProperty('--len', Math.max(8, c.name.length > 13 ? Math.max(c.name.length / 1.8, ...list.map(w => w.length)) : c.name.length)); $('name').style.setProperty('--tier', hexOf(c.tier));
  put(part('name', 'p'), c.luck); put(part('name', 'b'), `${TIERS[c.tier].name}${c.jumped ? '. Lucky switch' : ''}${c.firstShiny ? '. Your first shiny one' : ''}${c.fresh ? '. New to your zoo!' : many > 1 ? `. Number ${many} in your zoo` : ''}`); put($('plate').firstChild, c.name); put($('plate').lastChild, c.luck);
}
nameIt(Luck.zoo.all[Luck.zoo.all.length - 1]); for (let n = 1; n < 7; n++) { const s = el('span'); s.style.left = `${n / 7 * 100}%`; $('bar').append(s); } $('bar').append(el('b'));
let practice = true, watched = false; const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* a private window remembers nothing */ } } }; watched = store.get('slop-safari-watched') === 'yes';
// The odds at each moment. They climb with every form, and twice they pretend to stop.
const STEPS = [[SHOW.egg, 0], [SHOW.legs, .1], [SHOW.blob, .24], [SHOW.cub, .34], [SHOW.stall, .4], [SHOW.half - .01, .4], [SHOW.half + .12, .56], [SHOW.stall2, .72], [SHOW.shape, .72], [SHOW.hush - .15, 1], [99, 1]];
function climb(s) { if (hunt.grand !== null) return hunt.rise; const e = Snipe.stop(); return e > SHOW.hush ? rise(s) : s >= e ? 1 : Math.min(1, rise(s) / rise(e - .02)); }
function rise(s) { if (hunt.calm) return [0, .1, .25, .4, .6, .8, 1][max0(Snipe.index(s))]; const i = Math.max(1, STEPS.findIndex(x => s < x[0])), [a, u] = STEPS[i - 1], [b, v] = STEPS[i]; return u + (v - u) * Math.min(1, Math.max(0, (s - a) / (b - a))); }
const max0 = v => Math.max(0, v), glass = (id, on) => { const v = on.toFixed(2); if ($(id).style.opacity !== v) $(id).style.opacity = v; };
function saying(p, s) { // which words are up at this moment
  if (hunt.zoo) return 'zoo'; if (hunt.wait !== null) return 'wait'; if (hunt.grand !== null) return hunt.rise > 0 ? 'climb' : 'hush'; if (p === 'idle') return 'idle'; if (p === 'aim') return s < 1 ? 'idle' : 'aim'; if (p === 'miss') return 'miss'; if (p === 'fly') return 'fly';
  if (hunt.calm) return s < .1 ? 'fly' : s < CALM.reveal ? 'climb' : s < CALM.plot - .4 ? 'name' : 'after';
  return s < .04 ? 'fly' : s < 1.25 ? 'hit' : s < SHOW.stall ? 'climb' : s < SHOW.half ? 'stall' : s < SHOW.stall2 ? 'climb' : s < SHOW.shape ? 'stall' : s < SHOW.hush ? 'climb' : s < SHOW.reveal ? 'hush' : Snipe.isGrand() ? s < SHOW.reveal + 2.5 ? 'roar' : s < SHOW.land + .5 ? 'name' : 'after' : s < SHOW.chain ? 'name' : s < SHOW.land + .5 ? 'drop' : 'after';
}
let ticked = 0;
function words() {
  const { phase: p, s, scope } = hunt, say = saying(p, s), aim = p === 'aim' && s > 1;
  if (say === 'miss' && stage.dataset.now !== say) { put(part('word', 'b'), hunt.gone ? 'It ducked!' : hunt.close ? 'SO close!' : 'Missed!'); put(part('word', 'span'), hunt.gone ? 'A split second late. Press to go again' : `Just ${hunt.side}. Press to go again`); } if (say === 'wait' && stage.dataset.now !== say) { put(part('word', 'b'), 'WAIT…'); put(part('word', 'span'), ''); } if (say === 'hit' && stage.dataset.now !== say) { put(part('word', 'b'), hunt.perfect ? 'PERFECT!' : 'SPLOOMP!'); put(part('word', 'span'), hunt.perfect ? 'Golden dart: double luck' : ''); } if (say === 'name' || say === 'after') nameIt(hunt.prize);
  // The white cross that snaps onto the animal when the shot lands, and the name of the stretch the shot is flying over
  const x = hunt.tag, big = x ? 1 + .7 * Math.exp(-s * 16) : 1; glass('tag', x ? Math.min(1, max0(.8 - s) * 5) : 0); if (x) $('tag').style.transform = `translate(${(x[0] * size[0]).toFixed(1)}px,${(x[1] * size[1]).toFixed(1)}px) translate(-50%,-50%) scale(${big.toFixed(3)})`;
  glass('zone', hunt.zone ? 1 : 0); if (hunt.zone) put($('zone'), hunt.zone);
  if (stage.dataset.now !== say) stage.dataset.now = say; stage.classList.toggle('live', p === 'aim' || p === 'miss');
  glass('scope', p === 'aim' ? max0(scope * 2 - 1) : 0); glass('dotty', aim ? max0(1 - scope * 2) : 0); glass('air', p === 'aim' && scope > .7 && !hunt.taker ? 1 : 0); part('air', 'i').style.transform = `scaleX(${hunt.breath.toFixed(3)})`;
  const m = hunt.mark, wide = m ? (m[0] - .5) * size[0] : 0, tall = m ? (m[1] - .5) * size[1] : 0, off = Math.hypot(wide, tall), ring = Math.min(...size) * .4, lost = aim && m && scope > .5 && !hunt.taker && off > ring; glass('mark', aim && m && scope < .5 || lost ? 1 : 0);
  // Through the scope the target can be out of sight, so the label sits at the rim and points the way
  const best = m ? `Rarest: ${TIERS[m.tier].name}` : ''; put($('mark'), !lost ? best : Math.abs(wide) > Math.abs(tall) ? wide < 0 ? `← ${best}` : `${best} →` : `${tall < 0 ? '↑' : '↓'} ${best}`); $('mark').classList.toggle('rim', !!lost);
  if (m) { const [w, h] = size, half = $('mark').offsetWidth / 2 + 6, x = lost ? Math.min(w - half, Math.max(half, w / 2 + wide / off * ring * .74)) : Math.min(w - 90, Math.max(90, m[0] * w)), y = lost ? Math.min(h * .74 - 8, h / 2 + tall / off * ring * .8 + 15) : Math.min(h - 90, Math.max(46, (m[1] - m[2]) * h - 14)); $('mark').style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }
  if (p === 'aim') { put(part('hint', 'b'), hunt.taker ? 'The hunter is taking this one' : hunt.steady ? 'Steady… let go to shoot' : scope > .5 ? 'Hold to steady, let go to shoot' : 'Hold to aim, let go to shoot'); put(part('hint', 'span'), hunt.taker ? 'Press to take it back' : hunt.omen && !hunt.over ? 'Something enormous is out there…' : hunt.over ? `${TIERS[hunt.over.tier].name}. ${Luck.zoo.kinds.has(hunt.over.id) ? Herd.by[hunt.over.id].plain : 'Not in your zoo yet!'}` : scope > .5 ? 'Find an animal' : Luck.zoo.total ? `Your luck: ×${Math.round(Luck.zoo.power).toLocaleString('en')}, climbing every catch` : touch.matches ? 'Drag anywhere to aim' : 'Move the mouse or use the arrow keys'); }
  if (say === 'climb' || say === 'stall') { const big = hunt.grand !== null, k = max0(Snipe.index(s)), from = hunt.turned, r = from && !big ? rise(hunt.calm ? CALM.cub : Snipe.STOPS[from.tier]) : 0, n = from ? from.p + (hunt.prize.p - from.p) * Math.min(1, max0(climb(s) - r) / (1 - r)) : climb(s) * hunt.prize.p, text = n < .05 ? '1 IN 1' : Luck.silly(n), step = Luck.rung(n), hex = big ? TIERS[Math.min(hunt.prize.tier, Math.floor(step))].hex : '#' + FORMS[k][2].toString(16).padStart(6, '0'), beat = big ? 'g' + Math.round(hunt.rise * 60) : `${k}`; put(part('rare', 'p'), big ? hunt.rise < .34 ? 'Something is in there…' : hunt.rise < .7 ? 'It’s getting bigger…' : 'It’s HUGE!' : say === 'stall' ? 'Is that it?' : `Form ${k + 1} of ${FORMS.length}: ${FORMS[k][3]}`); put($('odds'), text); const len = `${Math.max(12, text.length)}`; if ($('odds').dataset.n !== len) { $('odds').dataset.n = len; $('odds').style.setProperty('--len', len); } part('bar', 'i').style.transform = `scaleX(${(step / 7).toFixed(3)})`; put(part('bar', 'b'), `${TIERS[Math.min(hunt.prize.tier, Math.floor(step))].name} so far`); if ($('rare').dataset.k !== beat && !(big && hunt.grand - ticked < .3 && hunt.grand >= ticked)) { ticked = big ? hunt.grand : 0; $('rare').dataset.k = beat; $('rare').style.setProperty('--form', hex); $('odds').classList.remove('tick'); void $('odds').offsetWidth; $('odds').classList.add('tick'); } }
  const run = p === 'show' && s < (hunt.calm ? CALM.plot : SHOW.drop); $('skip').hidden = !(run && (hunt.grand !== null ? Snipe.known : watched) && s > .5 || run && (s > 6 || hunt.grand > 5)); if (p === 'show' && !run && !watched) { watched = true; try { localStorage.setItem('slop-safari-watched', 'yes'); } catch { /* fine */ } }
  if (hunt.zoo) yard(); glass('veil', hunt.veil);
}
/* ---- The zoo ---- */
let chosen = null, names = [];
function yard() {
  const k = Zoo.at, z = Luck.zoo, inside = k < 0 ? null : Herd.list.filter(a => a.tier === k), c = chosen, y = $('yard'), head = part('yard', 'h2'), tier = c ? c.tier : k; y.style.setProperty('--tier', tier < 0 ? '#fff' : hexOf(tier));
  put(head, c ? c.name : inside ? TIERS[k].name : 'Your zoo'); put(part('yard', 'p'), c ? `${c.luck}. ${Herd.by[c.id].line}` : inside ? `${inside.filter(a => z.kinds.has(a.id)).length} of ${inside.length} kinds found` : `${times(z.total)}, ${kinds()}`);
  const put2 = [], [w, h] = size; if (k >= 0) for (const g of hunt.tags.slice().sort((a, b) => a.d - b.d)) { const x = g.x * w, q = g.y * h; if (put2.length < 12 && x > 60 && x < w - 60 && q > 90 && q < h - 80 && !put2.some(o => Math.abs(o[0] - x) < 130 && Math.abs(o[1] - q) < 30)) put2.push([x, q, g.got.name]); }
  while (names.length < put2.length) { const s = el('span'); names.push(s); $('tags').append(s); } names.forEach((s, i) => { const v = put2[i], o = v ? '1' : '0'; if (s.style.opacity !== o) s.style.opacity = o; if (v) { put(s, v[2]); s.style.transform = `translate(${v[0].toFixed(1)}px,${v[1].toFixed(1)}px) translate(-50%,-100%)`; } });
}
const visit = c => { if (hunt.phase !== 'aim' && hunt.phase !== 'idle' && hunt.phase !== 'miss') return; Snipe.home(); if (Snipe.visit(c)) { chosen = null; layout(); stage.focus({ preventScroll: true }); } }, leave = () => { if (!hunt.zoo) return; Snipe.shut(); chosen = null; layout(); stage.focus({ preventScroll: true }); }, walk = d => { chosen = null; Zoo.go(d); };
$('leave').onclick = leave; $('prev').onclick = () => walk(-1); $('next').onclick = () => walk(1); $('skip').onclick = () => { skipped = true; Snipe.skip(); stage.focus({ preventScroll: true }); };

/* ---- One frame. The animals are always out there: as soon as one shot is over the next dart is in. ---- */
let size = [0, 0], trouble = false, up = false, begun = false, drawing = false, gone = 0, caughtOne = null; Snipe.AIM.wait = Snipe.AIM.idle = 1e9; // nobody takes the shot for you here
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, ms / 1000 - clock); clock = ms / 1000; push(dt);
  if (flat || !drawing) return; const r = Snipe.ready(); if (r < 0) return noScene(); if (!r) return;
  try {
    const first = !up; if (first) { up = true; layout(); } const was = hunt.phase; Snipe.frame(ms); if (begun && hunt.phase === 'idle' && !hunt.zoo) Snipe.load();
    if (hunt.heavy && !calm) { hunt.heavy = false; setCalm(true); } if (was !== hunt.phase) phase(was); words(); if (first) host.ready();
  } catch (e) { if (!trouble) { trouble = true; noScene(); console.error(e); } }
}
// How the hunt stands is told to Claude after each catch, so "what did I just get?" makes sense to it
let after = 0, skipped = false; // a flick that lands just as the show ends by itself is still about the show
function phase(was) { if (was === 'show' && hunt.phase !== 'show') { if (!skipped) after = clock + .45; skipped = false; const c = hunt.prize; if (c && c !== caughtOne) { caughtOne = c; host.share(); } } }
function noScene() { if (flat) return; flat = true; $('world').hidden = stage.hidden = $('hud').hidden = true; $('flat').hidden = false; host.ready(); }

/* ---- The part of the screen that is free. The world fills the screen, the panels lie on top, and the camera frames everything for what is left. ----
   Measured without the size of the box on screen, because the feed makes the whole game a little smaller while its bar shows. */
function layout() {
  const W = app.clientWidth, H = app.clientHeight, foot = parseFloat(getComputedStyle($('foot')).height) || 0; if (!W || !H) return;
  $('grow').hidden = !app.classList.contains('tall') && $('talk').scrollHeight <= $('talk').clientHeight + 4;
  // Wide screens have room for the bubble beside the animals. On a phone the range starts under it
  const c = $('claude'), under = !c.hidden && W < 640 && !app.classList.contains('tall'), y = under ? c.offsetTop + c.offsetHeight + 6 : $('hud').offsetTop - 4, h = Math.max(120, H - foot - 6 - y);
  Object.assign(stage.style, { left: '0px', top: `${y}px`, width: `${W}px`, height: `${h}px` }); app.classList.toggle('squat', h < 430); size = [W, h]; Object.assign(Snipe.room, { x: 0, y, w: W, h, W, H });
}
new ResizeObserver(() => layout()).observe($('claude'));

/* ---- Aiming: mouse, finger or keys. Claude's frame can't hold the mouse for us, so at the edge it keeps turning the scope for a moment ---- */
const hold = id => { hand = id; try { stage.setPointerCapture(id); } catch { /* the finger is already up */ } };
let edge = null, edged = 0; const push = dt => { if (!edge || hunt.phase !== 'aim' || clock > edged) return void (edge = null); Snipe.nudge(edge[0] * dt * .45, edge[1] * dt * .45); };
const side = e => { const b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, at = v => v < .015 ? -1 : v > .985 ? 1 : 0; return [at(x), at(y)]; };
const ready = () => hunt.phase === 'aim' || hunt.phase === 'miss'; let spot = null, drag = null, hand = null; // the finger or mouse button that is down; a second one is ignored
stage.onpointerdown = e => {
  if (hand !== null) { if (hand !== e.pointerId && stage.hasPointerCapture(hand)) return; hand = drag = spot = null; Snipe.release(true); } if (e.target.closest('button') || e.button || flat) return;
  if (hunt.zoo || hunt.phase === 'idle') { hold(e.pointerId); drag = [e.clientX, e.clientY, 0]; return; } if (!ready()) return; hold(e.pointerId); spot = [e.clientX, e.clientY]; Snipe.press();
};
stage.onpointermove = e => {
  if (hand !== null && e.pointerId !== hand) return; if (drag && (hunt.zoo || hunt.phase === 'idle')) { const x = e.clientX - drag[0], y = e.clientY - drag[1]; if (hunt.zoo) Zoo.turn(x / size[0], y / size[1]); drag = [e.clientX, e.clientY, drag[2] + Math.hypot(x, y)]; return; }
  if (!ready()) return void (spot = null); if (e.pointerType === 'mouse') { const s = side(e); if (!s[0] && !s[1]) edge = null; else if (spot) { edge = s; edged = clock + 1.5; } }
  const at = [e.clientX, e.clientY]; if (spot && (e.pointerType === 'mouse' || e.buttons)) Snipe.nudge((at[0] - spot[0]) / size[0], (at[1] - spot[1]) / size[0]); spot = at;
};
stage.onpointerup = e => {
  if (e.pointerId !== hand) return; hand = null; if (drag) { if (hunt.zoo && drag[2] < 8) { const r = stage.getBoundingClientRect(); chosen = Zoo.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (chosen) Noise.play('call', Snipe.voice(chosen), hunt); } drag = null; return; }
  if (!e.button) Snipe.release(); if (e.pointerType !== 'mouse') spot = null;
};
const drop = () => { hand = drag = spot = edge = null; Snipe.release(true); }; // a touch that was taken away never fires
stage.onpointercancel = e => { if (e.pointerId === hand) drop(); }; stage.onlostpointercapture = e => { if (e.pointerId === hand) drop(); };
stage.onpointerleave = e => { if (hand === null || e.pointerId === hand) { if (e.pointerType === 'mouse' && spot && hunt.scope > .5) { edge = side(e); edged = clock + 1.5; } spot = null; } };
stage.oncontextmenu = e => { e.preventDefault(); if (ready()) Snipe.unscope(); };
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
addEventListener('keydown', e => { if (hunt.zoo && !!$('logp').hidden && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Escape')) { e.key === 'Escape' ? leave() : walk(e.key === 'ArrowLeft' ? -1 : 1); e.preventDefault(); return; } if (!ready() || !$('logp').hidden || ![document.body, stage].includes(document.activeElement) || e.ctrlKey || e.metaKey || e.altKey) return; if (KEYS[e.key]) Snipe.key(KEYS[e.key], true); else if (e.key === ' ') { if (!e.repeat) { seen(); Snipe.press(); } } else if (e.key === 'Escape') Snipe.unscope(); else return; e.preventDefault(); });
addEventListener('keyup', e => { if (KEYS[e.key]) Snipe.key(KEYS[e.key], false); else if (e.key === ' ') Snipe.release(); });
addEventListener('blur', () => { hand = drag = spot = edge = null; Snipe.release(true); for (const k of Object.values(KEYS)) Snipe.key(k, false); });

let calm = false; const setCalm = v => { calm = v; Snipe.calm(v); put($('calm'), `Calm mode: ${v ? 'on' : 'off'}`); $('calm').setAttribute('aria-pressed', v); }; $('calm').onclick = () => setCalm(!calm); slow.onchange = () => setCalm(slow.matches);

/* ---- Sound: one switch for every game. The feed keeps it, this only shows it ---- */
let loud = false, playing = false; hunt.hear = (name, i) => Noise.play(name, i, hunt); Noise.band(true);
function sound(on) { loud = on; if (playing !== on) playing = Noise.toggle(hunt); $('tune').classList.toggle('off', !on); $('tune').setAttribute('aria-pressed', on); $('tune').setAttribute('aria-label', on ? 'Turn the sound off' : 'Turn the sound on'); put($('mute'), `Music and sound: ${on ? 'on' : 'off'}`); }
$('mute').onclick = $('tune').onclick = () => host.sound(!loud);

const set3D = () => { try { up = false; drawing = Snipe.start($('world')); } catch (e) { drawing = false; trouble = true; console.error(e); } if (!drawing) noScene(); };
document.addEventListener('visibilitychange', Snipe.forget);
// A phone can take the 3D away at any time. Wait a while for it to come back, then say so
$('world').addEventListener('webglcontextlost', e => { e.preventDefault(); drawing = false; clearTimeout(gone); gone = setTimeout(noScene, 8000); });
$('world').addEventListener('webglcontextrestored', () => { clearTimeout(gone); if (flat && !trouble) { flat = up = false; $('world').hidden = stage.hidden = $('hud').hidden = false; $('flat').hidden = true; } if (!flat) set3D(); });

/* ---- What Claude says: a bubble that comes and goes. It is the player's own Claude, not somebody in the game ---- */
let open = false, readBy = 0;
// Claude's answer, shown as text only: nothing in it is ever read as page code
function inline(node, text) {
  for (const p of text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https:\/\/[^\s)]+\)|https:\/\/[^\s<>()]*[^\s<>().,;:!?'"*])/)) {
    const link = /^\[([^\]]+)\]\((https:.+)\)$/.exec(p) || /^(https:\/\/(.+))$/.exec(p); if (!p) continue;
    if (link) node.append(link[1]); // a link can't open from inside Claude's frame, so only its words are shown
    else if (/^`.+`$/.test(p)) node.append(el('code', '', p.slice(1, -1))); else if (/^\*\*.+\*\*$/.test(p)) node.append(el('strong', '', p.slice(2, -2))); else node.append(p.replace(/(^|\s)([*_])(?=\S)([^*_\n]*[^\s*_])\2(?=\W|$)/g, '$1$3'));
  } return node;
}
function rich(text) {
  const out = document.createDocumentFragment(), lines = text.split('\n'); let list = null, para = []; const flush = () => { if (para.length) { const p = el('p'); para.forEach((l, i) => { if (i) p.append(el('br')); inline(p, l); }); out.append(p); para = []; } };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], b = /^\s*([-*•]|\d+[.)])\s+(.*)$/.exec(l), h = /^#{1,6}\s+(.*)$/.exec(l);
    if (/^\s*```/.test(l)) { flush(); list = null; const code = []; while (++i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i]); out.append(el('pre', '', el('code', '', code.join('\n')))); }
    else if (b) { flush(); const tag = /\d/.test(b[1]) ? 'ol' : 'ul'; if (!list || list.localName !== tag) { list = el(tag); if (tag === 'ol') list.start = parseInt(b[1]) || 1; out.append(list); } list.append(inline(el('li'), b[2])); }
    else if (h) { flush(); list = null; out.append(inline(el('h3'), h[1])); } else if (!l.trim()) { flush(); if (!/^\s*([-*•]|\d+[.)])\s/.test(lines.slice(i + 1).find(x => x.trim()) || '')) list = null; } else if (list && /^\s{2,}/.test(l)) { list.lastChild.append(' '); inline(list.lastChild, l.trim()); } else { list = null; para.push(l); }
  } flush(); return out;
}
const tall = () => app.classList.contains('tall');
function show(on) { open = on; if (on) readBy = clock + Math.min(40, Math.max(6, $('msgs').textContent.length * .055)); else grow(false); $('claude').hidden = !on; $('talk').scrollTop = 0; layout(); }
function grow(on) { app.classList.toggle('tall', on); put($('grow'), on ? 'Read less' : 'Read more'); $('grow').setAttribute('aria-expanded', on); layout(); }
const seen = () => { if (open && !tall() && clock > readBy) show(false); }; stage.addEventListener('pointerdown', seen);
$('grow').onclick = () => grow(!tall()); $('shut').onclick = () => { show(false); stage.focus({ preventScroll: true }); };
function hear(m) { const d = el('div', 'm bot'); d.append(rich(m.text)); $('msgs').replaceChildren(d); Noise.play('ting', 4, hunt); shutLog(true); show(true); }
// What is on the screen, in words, so "what did I just catch?" makes sense to Claude
const scene = () => { const z = Luck.zoo, c = hunt.prize, last = z.all.slice(-5).reverse().map(a => `${a.name} (${TIERS[a.tier].name})`).join(', '); return `The game on screen: ${hunt.zoo ? 'the player is walking round their zoo' : 'the player is at the shooting range'}. Zoo: ${z.total} caught, ${z.kinds.size} of ${Herd.list.length} kinds. ${z.total ? `Newest first: ${last}. ` : ''}${c && z.total ? `About the newest: ${Herd.by[c.id].line} ` : ''}${z.best ? `Rarest ever: ${z.best.name}.` : ''}`; };

/* ---- The zoo button's panel ---- */
const shutLog = quiet => { if ($('logp').hidden) return; $('logp').hidden = true; if (quiet !== true) $('log').focus({ preventScroll: true }); };
$('log').onclick = () => { if (hunt.zoo) return leave(); const z = Luck.zoo; $('tally').replaceChildren(el('b', '', z.total ? `${times(z.total)}, ${kinds()}` : 'Nothing caught yet'), z.best ? `Your rarest: ${z.best.name}, ${TIERS[z.best.tier].name}` : 'Everything you hit comes to live here.'); $('logp').hidden = false; $('logx').focus(); };
$('logx').onclick = shutLog; $('logp').onclick = e => { if (e.target === $('logp')) shutLog(); }; $('walk').onclick = () => { shutLog(true); if (!flat) visit(hunt.prize && Luck.zoo.total ? hunt.prize : undefined); };
addEventListener('keydown', e => { if ($('logp').hidden) return; if (e.key === 'Escape') { e.preventDefault(); shutLog(); } if (e.key === 'Tab') { const f = [...$('logp').querySelectorAll('button')], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });

/* ---- What the feed can ask of it ---- */
window.Game = {
  start(h) { host = h; layout(); setTimeout(() => { set3D(); setCalm(slow.matches); requestAnimationFrame(frame); }); },
  // The hunter stands by the podium until somebody taps play. Then the range opens
  play() { begun = true; }, pause() { drop(); }, resume() { Snipe.forget(); layout(); stage.focus({ preventScroll: true }); }, sound,
  save() { /* every catch is written down the moment it happens (luck.js) */ }, stop() { drawing = false; if (playing) playing = Noise.toggle(hunt); },
  size: layout, hear, tell: scene,
  // Nothing to aim at: hatching, the zoo, the panel. A flick anywhere may change games then
  still: () => flat || !up || !!hunt.zoo || hunt.phase === 'show' || clock < after || !$('logp').hidden,
  get now() { return hunt; }
};
})();
