// For a game that was made as a page of its own (games/bring.mjs). It runs just before the game's code, in the same place, and gives it back what a page has:
// a body, a window with a size, sound, and listeners that hear what they expect. Then the game's own.js calls Page.own({…}) and that is all the feed needs.
//   save()     writes the game's save                         needed
//   button     where the game's own sound button is           needed, '#mute' for example
//   mute()     turns the game's own sound on or off           when a press on that button doesn't always do it
//   muted()    is the game's own sound off?                   needed
//   still      what has to be on screen for a flick anywhere to change games: '#sheet, #menu', or a function
//   quick      true for a game played to a beat: a touch just above Claude's box counts at once, not when the finger lifts
//   mirror     true when a wide screen should show the mirror image beside the picture, not its edge drawn on
//   back()     they are back after being away: a breath before it goes on
//   rest()     how many thousandths of a second a frame may take now: 100 behind an open menu, 0 or nothing while anything moves that matters
//   show       how the game plays itself until the first press: {start(), step(), end()}. See "A game plays itself" in games/README.md
//   play()     the big play button was tapped                 if the game waits for something
//   tell()     one or two lines for Claude on how it is going
const Page=(()=>{
const w=window,d=document,root=d.getElementById('page-of-the-game'),shell=d.body,ears={},calls=new Map(),songs=new Set();let host,own={},off=true,away=false,late=false,W=0,H=0,top=0,low=0;
const now=k=>{for(const f of [...ears[k]||[]])try{f.call(w,new Event(k))}catch(e){console.error(e)}};
/* the size the game thinks its window has: the whole screen, or with "clear" in own.json only the part Claude leaves free. It keeps that while it is paused,
   so a keyboard coming up squeezes nothing */
const px=k=>parseFloat(getComputedStyle(root).getPropertyValue(k))||0,clear=root.dataset.clear;/* 'both' or 'bottom' */
const measure=()=>{const b=shell.getBoundingClientRect(),was=W+'x'+H,gap=clear==='both'?px('--st'):0;W=Math.round(b.width);H=Math.max(200,Math.round(b.height-(clear?gap+px('--sb'):0)));root.style.top=gap+'px';top=clear==='both'?0:px('--st');low=(clear?0:px('--sb'))+46;root.style.width=W+'px';root.style.height=H+'px';return was!==W+'x'+H};

/* Where the game's picture doesn't reach (beside it on an open foldable, behind Claude's box with "clear"), its outermost dots are drawn on to the edge of the screen.
   Small and soft, a few times a second. It costs next to nothing, and nothing at all where the picture fills the screen */
const back=d.createElement('canvas'),bx=back.getContext('2d'),K=1/5;back.className='page-back';back.setAttribute('aria-hidden','true');back.style.background=getComputedStyle(root).backgroundColor;root.after(back);root.classList.add('page-on');/* the game can see that it is in the feed, which shows its name and a play button already */root.dataset.feed='';
let tick=0;const spread=()=>{const c=root.querySelector(':scope>*>canvas:first-child')||root.querySelector('canvas');/* not a picture the game itself puts beside it */if(!c?.width||!c.height)return;const s=shell.getBoundingClientRect(),b=c.getBoundingClientRect(),X=[0,b.left-s.left,b.right-s.left,s.width],Y=[0,b.top-s.top,b.bottom-s.top,s.height],on=X[1]>1||Y[1]>1||X[2]<X[3]-1||Y[2]<Y[3]-1;back.hidden=!on;if(!on||!b.width)return;
 const w=Math.ceil(s.width*K),h=Math.ceil(s.height*K);if(back.width!==w||back.height!==h){back.width=w;back.height=h}const U=[[0,2],[0,c.width],[c.width-2,2]],V=[[0,2],[0,c.height],[c.height-2,2]];
 try{for(let i=0;i<3;i++)for(let j=0;j<3;j++){const A=X[i+1]-X[i],B=Y[j+1]-Y[j];if(i===1&&j===1||A<=0||B<=0)continue;const y=Y[j]*K-(j>1);
  /* a picture full of small things would turn into stripes beside itself: there lies its mirror image instead */if(own.mirror&&i!==1){const n=Math.min(c.width,A*c.width/b.width);bx.save();bx.translate(X[i]*K+(i?0:A*K),y);bx.scale(-1,1);bx.drawImage(c,i?c.width-n:0,V[j][0],n,V[j][1],i?-A*K-1:-1,0,A*K+2,B*K+1);bx.restore()}
  else bx.drawImage(c,U[i][0],V[j][0],U[i][1],V[j][1],X[i]*K-(i>1),y,A*K+1,B*K+1)}}catch{}};

/* ---- What the page sees ---- */
for(const k of ['body','documentElement'])Object.defineProperty(d,k,{get:()=>root,configurable:true});
Object.defineProperty(d,'activeElement',{get:()=>root.getRootNode().activeElement||root,configurable:true});
/* the feed does the pausing: the game is never told that it is hidden, or it would put its own pause screen in the way */
Object.defineProperty(d,'hidden',{get:()=>false,configurable:true});Object.defineProperty(d,'visibilityState',{get:()=>'visible',configurable:true});
/* outside the game a touch seems to land on the whole game, not on the button inside it. Here it lands where it did. What happens outside the game is not told */
const listen=(o,add,drop)=>{const kept=new Map();return [(k,f,x)=>{if(!f)return;if(k==='blur'||k==='pagehide'||k==='resize')(ears[k]??=new Set()).add(f);if(k==='visibilitychange'||k==='pagehide')return;
  const g=e=>{const p=e.composedPath?.()||[],mine=p.includes(root);if(!mine&&/^(pointer|mouse|touch|click|wheel|contextmenu)/.test(k))return;if(!mine&&/^key/.test(k)&&![shell.ownerDocument.body,shell.ownerDocument.documentElement].includes(p[0]))return;
   if(mine)Object.defineProperty(e,'target',{value:p[0],configurable:true});try{f.handleEvent?f.handleEvent(e):f.call(o,e)}finally{if(mine)delete e.target}};
  if(!kept.has(f))kept.set(f,{});kept.get(f)[k]=g;add(k,g,x)},(k,f,x)=>{ears[k]?.delete(f);const g=kept.get(f)?.[k];if(g)drop(k,g,x)}]};
[w.addEventListener,w.removeEventListener]=listen(w,w.addEventListener,w.removeEventListener);[d.addEventListener,d.removeEventListener]=listen(d,d.addEventListener,d.removeEventListener);
addEventListener=w.addEventListener;removeEventListener=w.removeEventListener;
/* the frame it waits for is remembered, so a paused game can draw itself once more when the phone turns.
   While a menu lies over the picture and nobody touches anything (rest() in own.js), frames come a few times a second instead of sixty: a phone stays cool. A touch or a key ends that at once */
const raf=w.requestAnimationFrame,unraf=w.cancelAnimationFrame,wait=w.setTimeout,unwait=w.clearTimeout;let nth=0,ran=0,touched=0,resting=0;
const turn=k=>{const c=calls.get(k);if(!c)return;c.r=raf(t=>{const c=calls.get(k);if(!c)return;if(t!==ran){resting=t-touched>1500&&+own.rest?.()||0;const left=resting-(t-ran)-8;if(left>0){c.z=wait(()=>{c.z=0;turn(k)},left);return}}calls.delete(k);ran=t;c.f(t);if(!(++tick%(resting?3:6)))spread()})};
requestAnimationFrame=w.requestAnimationFrame=f=>{const k=++nth;calls.set(k,{f});turn(k);return k};cancelAnimationFrame=w.cancelAnimationFrame=k=>{const c=calls.get(k);if(c){unraf(c.r);unwait(c.z);calls.delete(k)}};
for(const k of ['pointerdown','pointermove','keydown'])w.addEventListener(k,()=>{touched=performance.now();if(resting)for(const [k,c] of calls)if(c.z){unwait(c.z);c.z=0;turn(k)}},{capture:true,passive:true});
const redraw=()=>{for(const [k,c] of [...calls]){cancelAnimationFrame(k);try{c.f(performance.now())}catch(e){console.error(e)}}spread()};
/* all its sound goes through one tap. While sound is off it is shut, and asleep */
const Real=w.AudioContext;if(Real)AudioContext=webkitAudioContext=w.AudioContext=w.webkitAudioContext=class extends Real{
 constructor(...a){super(...a);this.tap=this.createGain();this.tap.gain.value=off?0:1;this.tap.connect(super.destination);songs.add(this);if(off)super.suspend().catch(()=>{})}
 get destination(){return this.tap||super.destination}
 resume(){return off?Promise.resolve():super.resume()}};
const hush=v=>{off=v;for(const s of songs){if(s.state==='closed')continue;s.tap.gain.value=v?0:1;if(v)s.suspend().catch(()=>{});else if(!away)s.resume().catch(()=>{})}};

/* ---- One sound switch for every game: the game's own button shows it and works it ---- */
const button=()=>typeof own.button==='function'?own.button():root.querySelector(own.button);
/* only a change made inside the game counts. A game that couldn't follow just now is asked again later */
let was;const follow=()=>{if(!!own.muted()!==off){own.mute?own.mute():button().click()}was=!!own.muted()};
const agree=()=>setTimeout(()=>{if(away||!host)return;if(!!own.muted()!==was)host.sound(!own.muted());else if(was!==off)follow()},0);
/* heard on the way in: a game may keep its clicks to itself */root.addEventListener('click',agree,true);root.addEventListener('pointerup',agree,true);addEventListener('keyup',agree);

/* ---- What Claude says: a small bubble. Its words are only ever shown as words ---- */
const say=d.createElement('div');say.className='page-says';say.hidden=true;say.setAttribute('role','log');say.innerHTML='<button aria-label="Close what Claude said">×</button><div></div>';root.after(say);say.firstChild.onclick=()=>{say.hidden=true};
const hear=m=>{const o=say.lastChild;o.replaceChildren(...String(m.text).split(/\n{2,}/).map(t=>{const p=d.createElement('p');for(const [i,s] of t.replace(/\[([^\]]+)\]\(https?:[^)]+\)/g,'$1').split(/\*\*([^*]+)\*\*/).entries())p.append(i%2?Object.assign(d.createElement('strong'),{textContent:s}):s);return p}));o.scrollTop=0;say.hidden=false};

/* ---- Before the first press the game plays itself ----
   Nothing counts then: what it saves goes into a drawer of its own that is thrown away, and it makes no sound */
let drawer=null,clock=0;const real=localStorage,{getItem:take,setItem:lay,removeItem:lose,clear:empty}=real;
real.getItem=k=>drawer?.has(k)?drawer.get(k):take(k);real.setItem=(k,v)=>drawer?void drawer.set(k,String(v)):lay(k,v);real.removeItem=k=>drawer?void drawer.set(k,null):lose(k);real.clear=()=>{if(!drawer)empty()};
/* nor does it buzz the phone: no buzz within a moment of a step. Games share the phone, and only the one on screen steps */const buzz=at=>{const n=navigator,was=n.vibrate;if(!was)return;try{if(!was.calm)Object.defineProperty(n,'vibrate',{configurable:true,writable:true,value:Object.assign(v=>performance.now()-n.vibrate.calm.at<200?false:was.call(n,v),{calm:{at:-1e9}})});n.vibrate.calm.at=at}catch{/* then it may buzz */}};
const show=on=>{if(on===!!drawer)return;if(on){drawer=new Map();buzz(performance.now());try{own.show.start();clock=w.setInterval(()=>{buzz(performance.now());try{own.show.step()}catch(e){console.error(e);show(false)}},50)}catch(e){console.error(e);show(false)}}
 else{w.clearInterval(clock);drawer=null;buzz(-1e9);try{own.show.end()}catch(e){console.error(e)}}};

const seen=s=>[...root.querySelectorAll(s)].some(e=>e.checkVisibility?.({visibilityProperty:true})??e.offsetParent!==null);
measure();
return {/* frames are few now because nothing happens, not because the phone is slow */get resting(){return resting>0},get innerWidth(){return W},get innerHeight(){return H},/* how much of its top Claude's buttons cover, for words a game draws there itself */get top(){return top},/* is the game playing itself? */get showing(){return !!drawer},/* and how much of its bottom, the strip for the swipe included */get low(){return low},root,
 own(o){own=o;for(const k of ['save','muted'])if(typeof o[k]!=='function')throw Error('own.js needs '+k+'()');if(!button())throw Error('own.js: there is no sound button at '+o.button);was=!!o.muted();
  window.Game={
   start(h){host=h;let n=0;/* the second frame has everything in it */const f=()=>++n<3?raf(f):host.ready();raf(f)},
   show:own.show&&!w.matchMedia('(prefers-reduced-motion:reduce)').matches?show:undefined,
   play(){own.play?.()},
   /* a finger that was down is let go, as when somebody leaves a page */
   pause(){now('blur');away=true},resume(){away=false;if(!drawer)own.back?.();if(late){late=false;measure();now('resize')}hush(off)},
   save(){own.save()},sound(on){if(drawer)return;hush(!on);follow()},stop(){own.stop?.()},
   size(){if(shell.ownerDocument.documentElement.classList.contains('keys'))return void(late=true);if(!measure())return;now('resize');if(away)redraw()},
   still:()=>typeof own.still==='function'?!!own.still():!!own.still&&seen(own.still),
   /* what it does by itself is no news */tell:()=>drawer?'':own.tell?.()||'',hear,/* for the tests */get beats(){return tick},/* a touch low on the screen must count at once */get quick(){return !!own.quick},get own(){return own},get silent(){return off},get songs(){return [...songs].map(s=>s.state)}}}}})();
