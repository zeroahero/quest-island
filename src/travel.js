// Going through a door: the player leaps, the door swings, and the camera dives in after them. Coming out is the same film backwards.
// How it stays smooth: a room that is about to move is held still and becomes one flat picture, painted once at its normal size. After that only that picture
// is moved, grown and faded, so nothing is painted again on the way. The old wall has a real hole where the doorway is, and the other room is simply behind it:
// two pictures, never a copy. One camera moves both, so they read as one place.
// The work of making the next room is spread over a few frames (turn), and what can wait until the camera has landed waits (later).
const Travel=(()=>{
const box=()=>document.getElementById('art'),live=()=>box().querySelector('svg');
const exp=(a,b,t)=>a*(b/a)**t,ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2,clamp=t=>Math.min(1,Math.max(0,t));
const frames=(n,f)=>[...Array(n+1)].map((_,i)=>f(ease(i/n)));
const pt=(m,p)=>{const v=new DOMPoint(...p).matrixTransform(m);return [v.x,v.y]};
const corners=(d,M)=>d.hole.split(' ').map(p=>pt(M,p.split(',').map(Number)));
const OUT='M-20 -20H3000V3000H-20Z',path=p=>`${OUT}M${p.map(q=>q.join(' ')).join('L')}Z`;
let now=null,tail=null,uid=0;

/* ---- one trip at a time: a tap, a key or an answer from Claude ends it at once ---- */
let hurry=false,pace=null,ending=[];
const skip=()=>{hurry=true;pace.hurry();ending.forEach(f=>f())};
document.addEventListener('pointerdown',e=>{if(now&&!e.target.closest?.('#sound'))skip()},true);
document.addEventListener('keydown',e=>{if(now&&!e.repeat&&/^(Enter| |Escape|Tab)$/.test(e.key))skip()},true);
document.addEventListener('visibilitychange',()=>{if(now&&document.hidden)skip()});
const begin=()=>{tail?.();hurry=false;pace=breath();ending=[];now=skip;document.body.classList.add('going')};
/* lets the phone draw what is there before the next piece of work */
const breath=()=>{let quick=false,go=null;return {turn:()=>quick?0:new Promise(r=>{const t=setTimeout(r,150);go=()=>{clearTimeout(t);r()};requestAnimationFrame(()=>setTimeout(()=>go?.()))}).then(()=>{go=null}),hurry(){quick=true;go?.()}}};
const turn=()=>pace.turn();
const play=l=>{ending.push(()=>l.forEach(a=>a.finish()));if(hurry)l.forEach(a=>a.finish());return Promise.all(l.map(a=>a.finished.catch(()=>{})))};

/* ---- work that can wait: the rooms next door and the little door in the corner ---- */
let soft=0,todo=[];
const moving=()=>now||soft||document.body.classList.contains('going');
const drain=()=>requestAnimationFrame(()=>setTimeout(()=>{if(!todo.length)return;if(moving())return void setTimeout(drain,60);todo.shift()();if(todo.length)drain()}));
const later=(...l)=>{if(!moving()){todo=[];return l.forEach(f=>f())}if(!todo.length)drain();todo=l};
const softly=f=>{soft++;try{f()}finally{soft--}};
/* the next room as text, made one frame before it is put on the page */
const make=window.Room;let kept=null;window.Room=Object.assign((id,o)=>{const k=kept;kept=null;return k&&k.key===JSON.stringify([id,o])?k.text:make(id,o)},make);
const keep=(id,o)=>{const text=make(id,o);kept={key:JSON.stringify([id,o]),text}};

/* ---- the pictures ---- */
/* everything that sways or blinks stops where it is: each of those would be a picture of its own */
const still=e=>{const l=e.getAnimations({subtree:true}).map(a=>a.effect?.target).filter(Boolean).map(t=>{const s=getComputedStyle(t);return [t,s.transform,s.opacity]});for(const [t,m,o] of l){t.style.transform=m;t.style.opacity=o}};
/* a hole in the wall where the doorway is. What is drawn before the first door is wall and floor; the doors and the furniture stay whole */
const pierce=(svg,g,d)=>{const NS='http://www.w3.org/2000/svg',far=svg.querySelector('.far'),wall=document.createElementNS(NS,'g'),c=document.createElementNS(NS,'clipPath'),id='way'+uid++,shade=g.querySelector(':scope>polygon'),inside=g.querySelector('.inside');
 c.id=id;c.innerHTML=`<path clip-rule="evenodd" d="M-900 -900H1800V1800H-900ZM${d.hole.replace(/ /g,'L').replace(/,/g,' ')}Z"/>`;
 while(far.firstChild&&!far.firstChild.dataset?.door)wall.append(far.firstChild);far.prepend(wall);svg.prepend(c);for(const e of [wall,shade])e.setAttribute('clip-path',`url(#${id})`);
 return {see:k=>{inside.style.opacity=1-k},mend(){inside.style.opacity='';for(const e of [wall,shade])e.removeAttribute('clip-path');c.remove()}}};
const backdrop=(poly,css='inset:0')=>{const e=document.createElement('i');e.className='sky';e.style.cssText=css;e.style.clipPath=`path(evenodd,"${path(poly)}")`;return e};
/* how small the far room is when it just fills the doorway */
const tiny=(poly,w,h)=>Math.min(.9,Math.max(Math.hypot(poly[3][0]-poly[0][0],poly[3][1]-poly[0][1])*1.12/h,Math.abs(poly[1][0]-poly[0][0])*1.1/w));
/* the camera. s is the size of the far room: s0 seen through the door, 1 when you are in it. m is its middle, c the middle of the doorway */
const camera=(s0,m,c)=>{const at=s=>{const k=(s-s0)/(1-s0);return [(m[0]-c[0])*k,(m[1]-c[1])*k]};
 return {far:s=>{const [x,y]=at(s);return `translate(${c[0]-m[0]+x}px,${c[1]-m[1]+y}px) scale(${s})`},near:s=>{const [x,y]=at(s);return `translate(${x}px,${y}px) scale(${s/s0})`}}};
/* #art goes back to normal. It wakes up a frame later than the words, so it isn't all at once */
const rest=()=>{const a=box();a.classList.remove('held');a.style.transform=a.style.transformOrigin=a.style.opacity=''};

// o: room, id, trick, quick, fx. enter() moves the game to the next room, ready() makes it, draw() puts it on the page
const go=async o=>{
 begin();const old=live(),g=old.querySelector(`[data-door="${o.id}"]`),d=Doors.at(o.room,o.id),m0=old.getScreenCTM(),M=new DOMMatrix([m0.a,m0.b,m0.c,m0.d,m0.e,m0.f]),r=old.getBoundingClientRect(),c=pt(M,d.mid),poly=corners(d,M);
 const over=document.createElement('div'),stage=document.createElement('div'),sides=document.getElementById('sides'),art=box();let walk;ending.push(()=>walk?.skip());
 try{
  still(old);const way=pierce(old,g,d);old.style.cssText=`position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:visible`;over.className='trip';over.style.transformOrigin=`${c[0]}px ${c[1]}px`;
  const layer=old.cloneNode(false);stage.className='leap';stage.append(layer);over.append(backdrop(poly),old,stage);
  if(document.body.classList.contains('roomy')){const sc=document.getElementById('scene'),sr=sc.getBoundingClientRect(),beside=document.createElement('div');beside.className='beside';beside.style.cssText=`position:absolute;left:${sr.left}px;top:${sr.top}px;width:${sr.width}px;height:${sr.height}px;--step:${sc.style.getPropertyValue('--step')}`;beside.append(...sides.children);over.insertBefore(beside,old);beside.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'})}else sides.replaceChildren();
  art.classList.add('held');document.body.append(over);
  old.querySelectorAll('[data-door]').forEach((e,i)=>{if(e!==g&&+e.querySelector(':scope>.slab').dataset.t>.02)setTimeout(()=>{if(!hurry){o.fx('slam');Doors.slam(e)}},i*55)});
  if(+g.querySelector(':scope>.slab').dataset.t<Doors.OPEN)Doors.swing(g,Doors.OPEN,160);
  await turn();o.enter();o.ready();const a=art.getBoundingClientRect(),m=[a.left+a.width/2,a.top+a.height/2],s0=tiny(poly,a.width,a.height),cam=camera(s0,m,c);
  art.style.transformOrigin='50% 50%';art.style.transform=cam.far(s0);
  await turn();o.draw();way.see(1);
  await turn();
  if(!hurry){old.querySelector('[data-you]')?.style.setProperty('visibility','hidden');
   await new Promise(done=>{const wide=()=>Doors.swing(g,Doors.WIDE,hurry?0:260);
    walk=window.Walk?Walk(layer,{seat:[136,505],foot:d.foot,side:d.side,hole:d.hole,trick:o.trick,quick:o.quick,fx:o.fx,open:()=>{o.fx('door');wide()},through:done}):null;
    if(walk)walk.done.then(done,done);else{wide();setTimeout(done,300)}if(hurry)walk?.skip()})}
  stage.remove();
  if(!hurry){const t={duration:o.quick?330:430,fill:'both'},s=e=>exp(s0,1,e);
   await play([over.animate(frames(16,e=>({transform:cam.near(s(e)),opacity:1-clamp((e-.42)/.32)})),t),art.animate(frames(16,e=>({transform:cam.far(s(e))})),t)])}
 }finally{walk?.skip();over.remove();art.getAnimations().forEach(a=>a.cancel());art.style.transform='';now=null;document.body.classList.remove('going');tail=()=>{tail=null;rest()};const f=tail;requestAnimationFrame(()=>setTimeout(()=>tail===f&&f()))}};

// o: room, id (the door just come out of), was (the picture of the room just left), at (where that is on the screen: a finger may have pulled it aside), ready() and draw()
const back=async o=>{
 begin();const t0=performance.now();const art=box(),left=document.createElement('div'),pic=document.createElement('div'),wr=o.at,d=Doors.at(o.room,o.id);let way,sky,g;
 try{
  still(o.was);art.getAnimations().forEach(a=>a.cancel());left.className='left';pic.style.cssText=`left:${wr.left}px;top:${wr.top}px;width:${wr.width}px;height:${wr.height}px`;pic.append(o.was);left.append(pic);art.replaceChildren();art.before(left);document.getElementById('sides').replaceChildren();art.classList.add('held');
  await turn();o.ready();
  /* where the new room will be: the picture is 414 by 496 and sits in the middle */
  const a=art.getBoundingClientRect(),k=Math.min(a.width/414,a.height/496),M=new DOMMatrix([k,0,0,k,a.left+(a.width-414*k)/2-8*k,a.top+(a.height-496*k)/2-158*k]),c=pt(M,d.mid),poly=corners(d,M),m=[wr.left+wr.width/2,wr.top+wr.height/2],s0=tiny(poly,wr.width,wr.height),cam=camera(s0,m,c),/* a slow phone gets a little longer, so the next room is painted before the old one is small and alone. The speed is never changed on the way: that would be a jolt */long=440+Math.min(200,Math.max(0,performance.now()-t0-50)),t={duration:long,fill:'both'},s=e=>exp(1,s0,e);
  /* as good as invisible, but the phone paints it: all of it, at its normal size, before it is shown close up */art.style.opacity=.01;const away=hurry?null:pic.animate(frames(16,e=>({transform:cam.far(s(e))})),t);
  await turn();o.draw();const svg=live();g=svg.querySelector(`[data-door="${o.id}"]`);way=pierce(svg,g,d);way.see(1);Doors.swing(g,Doors.WIDE,0);sky=backdrop(poly,`left:${-a.left}px;top:${-a.top}px;width:${innerWidth}px;height:${innerHeight}px`);art.prepend(sky);
  if(!hurry){await turn();const p=clamp((away.currentTime||0)/long),q=Math.max(.24,p);/* on a slow phone the room can be late: then it comes in a little later, never all at once */
   art.style.transformOrigin=`${c[0]-a.left}px ${c[1]-a.top}px`;const b=art.animate(frames(16,e=>({transform:cam.near(s(e))})),t),f=art.animate([{opacity:.01},{opacity:1}],{duration:Math.max(120,long*(.6-q)),delay:Math.max(0,q-p)*long,fill:'both'});b.currentTime=away.currentTime;await play([away,b,f])}
 }finally{
  art.getAnimations().forEach(a=>a.cancel());art.style.opacity='';art.style.transform='';now=null;document.body.classList.remove('going');
  const end=tail=()=>{if(tail!==end)return;tail=null;left.remove();sky?.remove();way?.mend();rest()};
  if(hurry||!way){end();if(g)Doors.swing(g,Doors.OPEN,0)}
  else{/* the door swings to, and the room behind it goes dark */Doors.swing(g,Doors.OPEN,280);const t0=performance.now(),dim=()=>{if(tail!==end)return;const p=(performance.now()-t0)/260;if(p>=1||!g.isConnected)return end();way.see(1-p);requestAnimationFrame(dim)};dim()}}};
return {go,back,later,softly,keep,still,breath,get busy(){return !!now},skip:()=>now?.()}})();
