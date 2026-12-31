// Fingers, wheel and keys for moving between games. It watches every touch before the game does and decides whose it is.
//   still screen (nothing to aim at)   a drag up or down anywhere moves the feed. Taps and sideways drags stay with the game, and a list scrolls first
//   while playing                      only a drag up from the edge (the strip just above Claude's box) is ours. It calls the bar
//   a finger that has rested in a game   (a hold, in a game where a flick anywhere changes games) may drift without losing its hold. A quick flick straight from the rest is the swipe.
//                                      Once it has slid or drifted it is the game's until it is lifted, however fast it goes. The next touch is a new one
//   while the bar shows                a drag up or down anywhere moves the feed
// In the strip the game is told nothing until we know. A finger that rests or goes sideways there is handed over, so it can still aim.
const Swipe=f=>{
const SLOP=8,REST=280,HELD=250,FLICK=24,WINDOW=90;let t=null,last=0;const ours=new Set();
const lists=e=>e.composedPath().filter(n=>n instanceof Element&&n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY));
const canScroll=(l,dy)=>l.some(n=>dy>0?n.scrollTop>1:n.scrollTop<n.scrollHeight-n.clientHeight-1);
const say=(type,at,e,x=e.clientX,y=e.clientY)=>at.dispatchEvent(new PointerEvent(type,{bubbles:true,composed:true,cancelable:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:true,button:type==='pointermove'?-1:0,buttons:type==='pointerdown'||type==='pointermove'?1:0,clientX:x,clientY:y,pressure:.5}));
/* the game never saw this touch begin, so it is told now, from where the finger first came down */
const give=e=>{clearTimeout(t.rest);const {at,x,y}=t,moved=e.clientX!==x||e.clientY!==y;ours.delete(t.id);t=null;say('pointerdown',at,e,x,y);if(moved&&e.type!=='pointerup')say('pointermove',at,e)};
const speed=()=>{const l=t.path,z=l.at(-1),a=l.find(p=>z.t-p.t<90)||l[0];return z.t-a.t>8?(z.y-a.y)/(z.t-a.t):0};
/* how far the finger went in the last moment. It says nothing while it lies still, so the last place from before that moment is where it was */
const lately=()=>{const l=t.path,z=l.at(-1),a=l.filter(p=>z.t-p.t>=WINDOW).at(-1)||l[0];return {a,dx:z.x-a.x,dy:z.y-a.y}};
/* it rested before it left its place: it is holding something. On a busy phone many small steps come as one, so each is looked at */
const holding=e=>{const l=e.getCoalescedEvents?.()||[];for(const c of l.length?l:[e]){t.path.push({t:c.timeStamp,x:c.clientX,y:c.clientY});if(!t.out&&Math.max(Math.abs(c.clientX-t.x),Math.abs(c.clientY-t.y))>=SLOP){t.out=c.timeStamp;t.held=c.timeStamp-t.t0>=HELD}}};
const mine=e=>{e.stopImmediatePropagation();if(e.cancelable&&e.type!=='pointerdown')e.preventDefault()};
const down=e=>{if(!e.isTrusted||e.pointerType==='mouse')return;
 /* a finger that holds and steers sideways is the game's. Another one can still swipe */if(t?.side||t?.kept)t=null;
 if(t){/* a second finger: not a swipe */if(ours.has(t.id))mine(e);return}
 const mode=f.mode(e);if(mode==='off')return;const caught=f.hold();
 t={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.composedPath()[0],kind:'maybe',lists:mode==='still'?lists(e):[],keep:mode==='keep',holds:!caught&&(mode==='still'||mode==='quick')&&f.holds(),t0:e.timeStamp,path:[{t:e.timeStamp,x:e.clientX,y:e.clientY}]};
 if(caught){t.kind='move';t.caught=true;ours.add(t.id);mine(e);return}
 if(mode==='bar'){t.kind='maybe';t.tap=true;ours.add(t.id);mine(e);return}
 if(mode==='edge'){t.kind='edge';ours.add(t.id);mine(e);const first=e;/* on a busy phone the clock can run ahead of the finger. Two frames later every move there has been has arrived */const me=t,soon=f=>requestAnimationFrame(()=>requestAnimationFrame(f));t.rest=setTimeout(()=>soon(()=>{if(t===me&&t.kind==='edge')give({...point(first),type:'rest'})}),REST);return}
 if(mode==='pull'){t.pull=true}
 /* a game played to a beat hears the finger at once. If it turns out to be the swipe up, the touch is taken back */if(mode==='quick')t.pull=t.quick=true;
 if(mode==='play'||mode==='keep')t=null};
const point=e=>({clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,pointerType:e.pointerType});
const move=e=>{if(!e.isTrusted||!t||e.pointerId!==t.id){if(e.isTrusted&&ours.has(e.pointerId))mine(e);return}
 if(t.holds&&t.kind==='maybe')holding(e);else t.path.push({t:e.timeStamp,x:e.clientX,y:e.clientY});while(t.path.length>40)t.path.shift();
 if(t.held&&t.kind==='maybe'){const {a,dx,dy}=lately();if(Math.abs(e.clientX-t.x)>Math.max(SLOP,Math.abs(e.clientY-t.y)))t.side=true;/* it was already on its way before this moment: one long movement, so the game keeps it until it is lifted */if(t.side||a.t>=t.out)t.kept=true;if(t.kept||Math.abs(dy)<FLICK)return;/* a flick: it is measured from where it began, not from where the finger first came down */if(Math.abs(dy)>=Math.abs(dx)*.95&&!(t.quick&&dy>0)&&!canScroll(t.lists,dy)){t.x=a.x;t.y=a.y}else return}
 const dx=e.clientX-t.x,dy=e.clientY-t.y,flat=Math.abs(dx),up=Math.abs(dy);
 if(t.kind==='edge'){mine(e);if(-dy>SLOP&&-dy>=flat*.7){clearTimeout(t.rest);t.kind='pull';/* on a busy phone the whole swipe can come as one step, so it is measured from where it began */t.y-=SLOP;f.pull(0,'start')}else if(flat>SLOP||dy>SLOP)return give(e);else return}
 else if(t.kind==='maybe'){if(Math.max(flat,up)<SLOP){if(ours.has(t.id))mine(e);return}
  /* sideways, or a list that still has somewhere to go: leave it to the game */
  if(up<flat*.95||t.quick&&dy>0||canScroll(t.lists,dy)){if(ours.has(t.id)){mine(e);t.kind='dead';return}t=null;if(up<flat)f.side();return}
  if(!ours.has(t.id)){ours.add(t.id);say('pointercancel',t.at,e)}
  mine(e);t.y+=Math.sign(dy)*SLOP;t.moved=true;if(t.pull&&dy<0){t.kind='pull';f.pull(0,'start')}else{t.kind='move';f.move(0,'start')}}
 else mine(e);
 /* in the room a long pull from the edge is just a swipe that began low */
 if(t.kind==='pull'&&t.pull&&!t.quick&&t.y-e.clientY>92){t.kind='move';t.y=e.clientY;f.move(0,'start')}
 if(t.kind==='move')f.move(e.clientY-t.y);else if(t.kind==='pull')f.pull(t.y-e.clientY)};
const up=e=>{if(!e.isTrusted)return;if(!t||e.pointerId!==t.id){if(ours.delete(e.pointerId))mine(e);return}
 const s=t,done=e.type==='pointerup';if(s.kind==='edge'){mine(e);if(!done){clearTimeout(s.rest);ours.delete(s.id);t=null;return}give(e);return void say('pointerup',s.at,e)}
 const v=speed();s.path.push({t:e.timeStamp,x:e.clientX,y:e.clientY});if(ours.delete(s.id))mine(e);t=null;
 if(s.kind==='move')last=performance.now(),f.drop(done?e.clientY-s.y:0,done?v:0,s.caught&&Math.abs(e.clientY-s.y)<SLOP);else if(s.kind==='pull')f.pull(done?s.y-e.clientY:0,'end',done?-v:0);else if(s.tap&&s.kind==='maybe'&&done)f.tap(e)};
/* the phone took the finger away without telling: the page went out of sight, or the touch was called off. Nothing may wait for it */
const lost=()=>{const s=t;if(s)up({isTrusted:true,type:'pointercancel',pointerId:s.id,pointerType:'touch',clientX:s.x,clientY:s.path.at(-1).y,timeStamp:performance.now(),stopImmediatePropagation(){},preventDefault(){}})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)lost()});
addEventListener('touchcancel',e=>{const s=t;if(s&&!e.touches.length)setTimeout(()=>{if(t===s)lost()})},{capture:true,passive:true});
/* the thing under the finger can be redrawn in the middle of a swipe, and then the browser tells nobody but the old one that the finger is up */
const seen=new WeakSet(),watch=n=>{if(seen.has(n))return;seen.add(n);const keep=v=>{if(v.cancelable&&t&&ours.has(t.id))v.preventDefault();const c=v.touches[0];if(!n.isConnected&&t&&c)move({isTrusted:true,pointerId:t.id,pointerType:'touch',clientX:c.clientX,clientY:c.clientY,timeStamp:v.timeStamp,stopImmediatePropagation(){},preventDefault(){}})},done=v=>{if(v.touches.length)return;seen.delete(n);n.removeEventListener('touchmove',keep);n.removeEventListener('touchend',done);n.removeEventListener('touchcancel',done);const s=t;if(s&&!n.isConnected)setTimeout(()=>{if(t===s){const l=s.path.at(-1);up({isTrusted:true,type:v.type==='touchend'?'pointerup':'pointercancel',pointerId:s.id,pointerType:'touch',clientX:s.x,clientY:l.y,timeStamp:v.timeStamp,stopImmediatePropagation(){},preventDefault(){}})}})};
 n.addEventListener('touchmove',keep,{passive:false});n.addEventListener('touchend',done);n.addEventListener('touchcancel',done)};
addEventListener('touchstart',e=>watch(e.composedPath()[0]),{capture:true,passive:true});
/* and it can be gone the moment it is touched: a walk to a door ends at a touch. So it is watched from the first sign of a finger */
addEventListener('pointerdown',e=>{if(e.isTrusted&&e.pointerType==='touch')watch(e.composedPath()[0])},{capture:true});
for(const [k,h] of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up]])addEventListener(k,h,{capture:true,passive:false});
/* the page never scrolls under a finger that is ours, and never starts to while we are still deciding. A list keeps its own scrolling */
addEventListener('touchmove',e=>{if(e.cancelable&&t&&(ours.has(t.id)||t.kind==='maybe'&&!t.side&&!t.lists.length))e.preventDefault()},{capture:true,passive:false});
/* a click that comes out of a swipe is not a tap */
addEventListener('click',e=>{if(e.isTrusted&&e.detail&&performance.now()-last<400&&f.moving()){e.stopImmediatePropagation();e.preventDefault()}},true);

/* the wheel: one step for each push, however long the wheel goes on turning */
let sum=0,was=0,rest=0;addEventListener('wheel',e=>{const mode=f.mode(e);if(e.ctrlKey||mode==='off'||!f.wheel()||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;if(canScroll(lists(e),-e.deltaY))return;e.preventDefault();
 const n=e.timeStamp,quiet=n-was>140;was=n;if(quiet)sum=0;if(n<rest&&(!quiet||n<rest-400))return;sum+=e.deltaMode?e.deltaY*30:e.deltaY;if(Math.abs(sum)<40)return;const d=Math.sign(sum);sum=0;rest=n+900;mode==='play'||mode==='edge'||mode==='quick'?f.call():f.step(d)},{passive:false,capture:true});
addEventListener('keydown',e=>{const d={PageDown:1,PageUp:-1}[e.key];if(!d||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!f.keys()||/INPUT|TEXTAREA/.test(e.composedPath()[0]?.tagName))return;e.preventDefault();f.step(d)},true)};
