// The socket every game plugs into. A game's code is given its own window, document, clock, timers, sound and saves, so the feed can
// freeze it, silence it and take it out completely without the game knowing. Nothing here needs eval, blobs, workers or the network,
// because Claude's app frame forbids them.
//   Plug.open(id, pack, box, host)   puts a game into box and gives back {game, pause, resume, stop, paused}
//   Plug.codes[id]                   the game's code as one function. build.mjs writes it, and an inline script defines it
const Plug=(()=>{
const real=window,doc=document,Codes={};
const open=(id,pack,box,host)=>{
 if(!Codes[id]){const s=doc.createElement('script');s.textContent=pack.code;doc.head.append(s);s.remove()}
 if(!Codes[id])throw Error(id+' has no code');
 const shell=doc.createElement('div');shell.className='shell';box.append(shell);const root=shell.attachShadow({mode:'open'});root.innerHTML=`<style>${pack.css}\n:host(.still) *{animation-play-state:paused!important}</style>${pack.html}`;

 /* a clock that stands still while the game is paused */
 let paused=false,off=0,since=0;const now=()=>(paused?since:performance.now())-off;
 let n=1;const frames=new Map(),clocks=new Map(),gone=new AbortController(),songs=new Set();
 const guard=f=>(...a)=>{try{return f(...a)}catch(e){host.broke?.(e);throw e}};
 const beat=k=>{const j=frames.get(k);if(j)j.r=requestAnimationFrame(()=>{frames.delete(k);guard(j.f)(now())})};
 const raf=f=>{const k=n++;frames.set(k,{f});if(!paused)beat(k);return k},unraf=k=>{cancelAnimationFrame(frames.get(k)?.r);frames.delete(k)};
 const wind=k=>{const c=clocks.get(k);c.from=performance.now();c.r=setTimeout(()=>{if(c.every){c.left=c.ms;wind(k)}else clocks.delete(k);c.f(...c.a)},c.left)};
 const later=every=>(f,ms=0,...a)=>{const k=n++;ms=Math.max(every?4:0,+ms||0);clocks.set(k,{f,ms,left:ms,every,a});if(!paused)wind(k);return k},never=k=>{clearTimeout(clocks.get(k)?.r);clocks.delete(k)};
 /* listeners on the page: deaf while paused, and all gone when the game is taken out */
 const ears=t=>{const m=new Map(),cap=o=>!!(o===true||o?.capture);return {add:(k,f,o)=>{if(t===real&&k==='load')return void setTimeout(f,0);const w=e=>{if(!paused||k==='visibilitychange')f.handleEvent?f.handleEvent(e):f(e)};m.set(f,[...m.get(f)||[],[k,cap(o),w]]);t.addEventListener(k,w,{...typeof o==='object'?o:{capture:!!o},signal:gone.signal})},
  remove:(k,f,o)=>m.set(f,(m.get(f)||[]).filter(([a,c,w])=>!(a===k&&c===cap(o)&&(t.removeEventListener(k,w,c),1))))}};
 const we=ears(real),de=ears(doc);
 const Audio=real.AudioContext||real.webkitAudioContext,
 /* each song remembers whether the game wants it playing. While the game is paused, or the sound is off for all games, that is only written down */
  Song=Audio&&class extends Audio{constructor(...a){super(...a);this.want=true;songs.add(this);if(paused)this.rest()}
   rest(){return super.suspend().catch(()=>{})}wake(){return this.want&&!paused&&host.loud?.()!==false?super.resume().catch(()=>{}):Promise.resolve()}
   suspend(){this.want=false;return this.rest()}resume(){this.want=true;return this.wake()}};
 /* each game has its own drawer on the device. It can't see or empty anybody else's */
 const pre=`game-${id}:`,store={getItem:k=>localStorage.getItem(pre+k),setItem:(k,v)=>localStorage.setItem(pre+k,v),removeItem:k=>localStorage.removeItem(pre+k),clear:()=>Object.keys(localStorage).filter(k=>k.startsWith(pre)).forEach(k=>localStorage.removeItem(k))};
 const face=(t,own)=>{const kept=new Map();return new Proxy(own,{has:()=>true,get:(o,k)=>{if(k in o)return o[k];const v=t[k];if(typeof v!=='function'||/^[A-Z]/.test(String(k)))return v;if(!kept.has(k))kept.set(k,v.bind(t));return kept.get(k)},set:(o,k,v)=>{o[k]=v;return true}})};
 const d=face(doc,Object.create({get hidden(){return paused||doc.hidden},get activeElement(){return root.activeElement||shell},get body(){return shell}},{}));
 Object.assign(d,{getElementById:k=>root.getElementById(k),querySelector:k=>root.querySelector(k),querySelectorAll:k=>root.querySelectorAll(k),addEventListener:de.add,removeEventListener:de.remove});
 const w=face(real,{document:d,performance:{now},requestAnimationFrame:raf,cancelAnimationFrame:unraf,setTimeout:later(false),setInterval:later(true),clearTimeout:never,clearInterval:never,addEventListener:we.add,removeEventListener:we.remove,localStorage:store,AudioContext:Song,webkitAudioContext:Song,requestIdleCallback:undefined,
  /* these would keep the whole game in memory after it is taken out */
  matchMedia:q=>{const m=real.matchMedia(q),add=m.addEventListener?.bind(m);if(add)m.addEventListener=(k,f,o)=>add(k,f,{...typeof o==='object'?o:{},signal:gone.signal});gone.signal.addEventListener('abort',()=>{m.onchange=null});return m},
  ResizeObserver:real.ResizeObserver&&class extends real.ResizeObserver{constructor(f){super(f);gone.signal.addEventListener('abort',()=>this.disconnect())}}});
 w.window=w.self=w.globalThis=w;

 const tell=(k,...a)=>{try{return game?.[k]?.(...a)}catch(e){console.error(e)}};
 const P={get paused(){return paused},get root(){return root},shell,
  pause(){if(paused)return;tell('save');tell('pause');since=performance.now();paused=true;for(const j of frames.values())cancelAnimationFrame(j.r);for(const c of clocks.values()){clearTimeout(c.r);c.left=Math.max(0,c.left-(since-c.from))}for(const s of songs)s.rest();shell.classList.add('still')},
  sing(){if(!paused)for(const s of songs)if(s.state!=='running')s.wake()},
  resume(){if(!paused)return;off+=performance.now()-since;paused=false;for(const k of [...frames.keys()])beat(k);for(const k of [...clocks.keys()])wind(k);for(const s of songs)s.wake();shell.classList.remove('still');tell('resume')},
  stop(){P.pause();tell('stop');gone.abort();frames.clear();clocks.clear();for(const s of songs)s.close().catch(()=>{});for(const c of root.querySelectorAll('canvas')){for(const k of ['webgl2','webgl']){const g=c.getContext(k);if(g){g.getExtension('WEBGL_lose_context')?.loseContext();break}}c.width=c.height=1}root.replaceChildren();shell.remove();game=null}};
 let game;try{game=Codes[id](w);P.game=game;if(!game)throw Error(id+' did not say window.Game = {…}');game.start(host)}catch(e){try{P.stop()}catch{}throw e}
 return P};
return {open,codes:Codes}})();
