// Going in to talk, and coming back out: the two of you get up and walk. This fits the walk (together.js) to the pictures on the screen.
// Stroll.go({id, who, long, fx, enter, draw}) and Stroll.back({id, from, fx, ready, draw}) end when you have arrived. Stroll.skip() ends either at once.
// enter() moves the game on and draw() puts the next picture on the page. The picture you are leaving lies over everything while that is made, a piece at a
// time with a breath in between (Travel.breath), so the phone never stands still for long. An early end does what is left at once.
const Stroll=(()=>{
const art=()=>document.getElementById('art'),root=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)');
let now=null,trip=null,size='';
const sized=()=>innerWidth+'x'+innerHeight;
// where the room is on the screen
const place=svg=>{const m=svg.getScreenCTM();return {w:innerWidth,h:innerHeight,k:m.a,ox:m.e,oy:m.f,head:0,all:innerHeight}};
// the books on the desk are painted, not drawn as shapes, and a new desk is painted a moment later, book by book: so its copy is taken again, once with the plain covers and once when all is done
const copy=c=>{const n=c.cloneNode(true);if(c.nodeName!=='CANVAS')return n;n.removeAttribute('id');const ink=()=>{if(!c.width||!c.isConnected)return;n.width=c.width;n.height=c.height;n.style.cssText=c.style.cssText;n.getContext('2d').drawImage(c,0,0)};let n0=0,seen=Desk.painted,plain=0;const again=()=>{if(seen!==Desk.painted&&(!Desk.cold||!plain++)){seen=Desk.painted;ink()}if(n0++<6||Desk.cold&&n0<400)requestAnimationFrame(again)};ink();requestAnimationFrame(again);return n};
// a copy of the talk picture, just where it is, frame and all
const picture=()=>{const a=art(),r=a.getBoundingClientRect(),s=getComputedStyle(a),e=document.createElement('div'),f=document.createElement('div'),b=parseFloat(s.borderTopWidth);e.className='far-side';f.className='frame';
 f.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border:${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor};border-radius:${s.borderTopLeftRadius}`;f.append(...[...a.children].filter(c=>c.id!=='fly').map(copy));e.append(f);
 // on a big screen the picture has a frame, with sky round it. Through the doorway there is only more room; the frame comes in as you arrive
 if(b){const w=document.createElement('div'),R=r.width,H=r.height,q=(parseFloat(s.borderTopLeftRadius)||0)-1,x=r.left+1,y=r.top+1,W=R-2,h=H-2;w.className='sky';w.style.clipPath=`path(evenodd,"M0 0H${innerWidth}V${innerHeight}H0ZM${x+q} ${y}h${W-2*q}a${q} ${q} 0 0 1 ${q} ${q}v${h-2*q}a${q} ${q} 0 0 1 ${-q} ${q}h${2*q-W}a${q} ${q} 0 0 1 ${-q} ${-q}v${2*q-h}a${q} ${q} 0 0 1 ${q} ${-q}Z")`;const l=f.cloneNode();l.className='rim';const g=document.createElement('div');g.className='edge';g.append(w,l);e.append(g)}f.style.borderColor='transparent';return e};
// the same room, drawn to fill the screen, so people can walk anywhere in it
const wide=(svg,V)=>{const s=svg.cloneNode(true);s.setAttribute('viewBox',[-V.ox/V.k,-V.oy/V.k,V.w/V.k,V.h/V.k].map(n=>n.toFixed(3)).join(' '));return s};
const skip=()=>now?.();
// a tap anywhere ends it, except on the sound button. So does anything that changes the screen under it, and so does putting the phone away
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('#sound'))skip()},true);
document.addEventListener('keydown',e=>{if(/^(Enter| |Escape|Tab)$/.test(e.key))skip()},true);
addEventListener('resize',()=>{if(size!==sized())skip()});document.addEventListener('visibilitychange',()=>{if(document.hidden)skip()});
const run=async(over,make,dir)=>{let done=false,wake,walk=null;const {turn,hurry}=Travel.breath();trip=null;now=()=>{done=true;hurry();walk?.skip()};size=sized();
 try{const next=await make(turn);if(done)return;walk=next();
  // on the way in everything is laid out and looked at once before anybody moves
  if(dir==='in'){over.classList.add('wait');await turn();over.querySelector(':scope>.hold')?.remove();over.classList.remove('wait');if(done)return}trip=walk;
  // if the phone never gets round to drawing it, it is over anyway
  wake=setTimeout(()=>{if(!trip?.plan?.hold)skip()},trip.time(dir)*1000+2500);await trip[dir==='in'?'go':'back']();
  root.classList.remove('strolling');over.style.display='none';if(!done)await turn()}
 finally{clearTimeout(wake);now=null;walk?.remove();trip=null;over.remove();root.classList.remove('strolling');document.body.classList.remove('going')}};
const sheet=talk=>{const e=document.createElement('div');e.className='stroll';e.append(talk);return e};
const door=(svg,id)=>svg.querySelector(`[data-door="${id}"]`),ajar=g=>+g.querySelector(':scope>.slab').dataset.t||0,host=svg=>svg.querySelector('[data-host]');

const go=o=>{const svg=art().querySelector('svg'),g=door(svg,o.id),V=place(svg),was=Together.clock(svg),sides=document.getElementById('sides'),r=sides.parentNode.getBoundingClientRect(),t=Math.max(ajar(g),Doors.OPEN);
 // the door gives a little at once, so you can feel the tap
 Doors.set(g,t);const room=wide(svg,V),over=document.createElement('div'),hold=document.createElement('div');over.className='stroll';hold.className='hold';
 // on a big screen the rooms next door fade as you get up
 const beside=document.createElement('div');beside.className='beside';beside.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--step:${sides.parentNode.style.getPropertyValue('--step')}`;beside.append(...sides.children);
 Travel.still(svg);svg.setAttribute('viewBox',room.getAttribute('viewBox'));hold.append(svg);over.append(hold);if(beside.children.length){over.append(beside);beside.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'})}
 document.body.append(over);root.classList.add('strolling');document.body.classList.add('going');
 return run(over,async turn=>{await turn();o.enter();await turn();o.draw();await turn();
  const talk=picture();over.prepend(talk);await turn();
  return ()=>Together(room,talk,{stage:over,V,door:+g.dataset.i,who:o.who,book:host(room).dataset.cover,long:o.long,ajar:t,was,edge:talk.querySelector('.edge'),fx:o.fx})},'in')};

const back=o=>{const over=sheet(o.from);document.body.append(over);root.classList.add('strolling');document.body.classList.add('going');
 // the talk picture is in the sheet already. The one left on the page would only be looked at once more
 art().replaceChildren();
 return run(over,async turn=>{Travel.softly(o.ready);await turn();o.draw();await turn();const svg=art().querySelector('svg'),g=door(svg,o.id),V=place(svg);Doors.swing(g,Doors.OPEN,0);
  return ()=>Together(wide(svg,V),o.from,{stage:over,V,door:+g.dataset.i,who:o.who,book:host(svg).dataset.cover,ajar:Doors.OPEN,edge:o.from.querySelector('.edge'),fx:o.fx})},'out')};

return {go,back,skip,picture,get busy(){return !!now},get trip(){return trip},ok:()=>!still.matches&&!document.hidden&&!root.classList.contains('keys'),
 // the people are drawn ahead of time, while nothing else is going on
 ready:who=>{if(!still.matches)Walker.warm(who)}}})();
