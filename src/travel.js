// Going through a door: the player leaps, the door swings, and the camera dives in after them.
// The next room can be seen through the doorway the whole time, so nothing ever fades.
const Travel=(()=>{
const box=()=>document.getElementById('art'),live=()=>box().querySelector('svg');
const exp=(a,b,t)=>a*(b/a)**t,ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
const frames=(n,f)=>[...Array(n+1)].map((_,i)=>f(ease(i/n)));
const ctm=e=>{const m=e.getScreenCTM();return new DOMMatrix([m.a,m.b,m.c,m.d,m.e,m.f])};
const mid=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
const pt=(m,p)=>{const v=new DOMPoint(...p).matrixTransform(m);return [v.x,v.y]};
// how far to zoom before the doorway is bigger than the screen
const fill=(poly,c)=>{let k=1;const n=poly.length;for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];let x=b[1]-a[1],y=a[0]-b[0];const h=(a[0]-c[0])*x+(a[1]-c[1])*y,s=h<0?-1:1;
 for(const e of [[0,0],[innerWidth,0],[0,innerHeight],[innerWidth,innerHeight]])k=Math.max(k,((e[0]-c[0])*x+(e[1]-c[1])*y)*s/Math.max(1,Math.abs(h)))}return Math.min(45,k*1.04)};
let now=null;

// o: room, id, trick, quick, fx, and swap(), which puts the next room on the page
const go=async o=>{
 const old=live(),g=old.querySelector(`[data-door="${o.id}"]`),d=Doors.at(o.room,o.id),M=ctm(old),r=old.getBoundingClientRect(),c=pt(M,d.mid),poly=d.hole.split(' ').map(p=>pt(M,p.split(',').map(Number)));
 const over=document.createElement('div'),sky=getComputedStyle(document.body),[top,low]=['--top','--low'].map(v=>sky.getPropertyValue(v));
 over.className='trip';over.style.background=`linear-gradient(${top},${low})`;old.style.cssText=`position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:visible`;

 const sc=document.getElementById('scene'),sr=sc.getBoundingClientRect(),beside=document.createElement('div');beside.className='beside';beside.style.cssText=`position:absolute;left:${sr.left}px;top:${sr.top}px;width:${sr.width}px;height:${sr.height}px;--step:${sc.style.getPropertyValue('--step')}`;beside.append(...document.getElementById('sides').children);
 over.append(beside,old);beside.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});document.body.append(over);document.body.classList.add('going');
 let walk,anims=[],hurry=false;const skip=()=>{hurry=true;walk?.skip();anims.forEach(a=>a.finish())};over.addEventListener('pointerdown',skip);now=skip;
 old.querySelectorAll('[data-door]').forEach((e,i)=>{if(e!==g&&+e.querySelector(':scope>.slab').dataset.t>.02)setTimeout(()=>{if(!hurry){o.fx('slam');Doors.slam(e)}},i*55)});
 if(+g.querySelector(':scope>.slab').dataset.t<Doors.OPEN)Doors.swing(g,Doors.OPEN,160);
 try{
  o.swap();                                                // the real page is ready underneath from here on
  const art=box(),next=live(),a=art.getBoundingClientRect(),m=mid(art),tall=Math.hypot(poly[3][0]-poly[0][0],poly[3][1]-poly[0][1]),s0=Math.max(tall*1.12/a.height,(Math.abs(poly[1][0]-poly[0][0])*1.1)/a.width);
  const put=(s,k)=>[c[0]+(m[0]-c[0])*k-a.left+s*(a.left-m[0]),c[1]+(m[1]-c[1])*k-a.top+s*(a.top-m[1])];
  const css=(s,k)=>{const [x,y]=put(s,k);return `matrix(${s},0,0,${s},${x},${y})`};
  const N=M.inverse().multiply(new DOMMatrix([s0,0,0,s0,c[0]-s0*m[0],c[1]-s0*m[1]])).multiply(ctm(next));
  old.querySelector('[data-you]')?.style.setProperty('visibility','hidden');
  g.querySelector('.inside').innerHTML=`<rect x="-200" y="0" width="900" height="900" fill="${low}"/><g transform="matrix(${[N.a,N.b,N.c,N.d,N.e,N.f]})">${next.innerHTML}</g>`;
   const layer=document.createElementNS('http://www.w3.org/2000/svg','g');old.append(layer);
  await new Promise(done=>{let was=false;const go=()=>{if(!was){was=true;done()}};
   walk=window.Walk?Walk(layer,{seat:[152.6,517],foot:d.foot,side:d.side,hole:d.hole,trick:o.trick,quick:o.quick,fx:o.fx,open:()=>{o.fx('door');Doors.swing(g,Doors.WIDE,hurry?0:260)},through:go}):null;
   if(!walk){Doors.swing(g,Doors.WIDE,260);setTimeout(go,300)}else walk.done.then(go,go);if(hurry)walk?.skip()});
  if(!hurry){
   const Z=fill(poly,c),near=over.cloneNode(true),ms=o.quick?330:430;
   near.style.background='none';near.querySelectorAll('.far,svg>ellipse,.beside').forEach(e=>e.style.visibility='hidden');near.querySelector('svg').lastElementChild.remove();near.style.pointerEvents='none';old.querySelector(':scope>.near')?.remove();
   over.after(near);over.style.clipPath=`path(evenodd,"M-20 -20H${innerWidth+20}V${innerHeight+20}H-20ZM${poly.map(p=>p.join(' ')).join('L')}Z")`;
   over.style.transformOrigin=near.style.transformOrigin=`${c[0]}px ${c[1]}px`;art.style.transformOrigin='0 0';
   const t={duration:ms,fill:'both'},zoom=frames(16,e=>({transform:`scale(${exp(1,Z,e)})`}));
   anims=[over.animate(zoom,t),near.animate(zoom,t),near.animate([{opacity:1},{opacity:1,offset:.42},{opacity:0,offset:.62},{opacity:0}],t),art.animate(frames(16,e=>{const s=exp(s0,1,e);return {transform:css(s,(s-s0)/(1-s0||1))}}),t)];
   await Promise.all(anims.map(a=>a.finished.catch(()=>{})));near.remove();anims[3].cancel();art.style.transformOrigin='';
  }
 }finally{walk?.skip();over.remove();document.body.classList.remove('going');now=null}};

// stepping back out: the camera pulls back through the door it went in by. The room just left is only ever seen through that doorway
const back=async(room,id,was,wr)=>{const s=live(),g=s?.querySelector(`[data-door="${id}"]`),d=Doors.at(room,id);if(!g||!d)return;
 const M=ctm(s),c=pt(M,d.mid),poly=d.hole.split(' ').map(p=>pt(M,p.split(',').map(Number))),Z=Math.max(7,fill(poly,c)),r=box().getBoundingClientRect(),t={duration:440,fill:'both'};Doors.swing(g,Doors.WIDE,0);
 let left;if(was&&wr){left=document.createElement('div');left.className='left';const pic=document.createElement('div');pic.style.cssText=`left:${wr.left}px;top:${wr.top}px;width:${wr.width}px;height:${wr.height}px`;pic.append(was);left.append(pic);document.body.append(left);
  const mx=wr.left+wr.width/2,my=wr.top+wr.height/2,span=i=>Math.max(...poly.map(p=>p[i]))-Math.min(...poly.map(p=>p[i])),s1=Math.min(.9,Math.max(span(1)*1.04/wr.height,span(0)*1.08/wr.width));
  left.animate(frames(16,e=>({clipPath:`polygon(${poly.map(p=>[0,1].map(i=>c[i]+(p[i]-c[i])*exp(Z,1,e)+'px').join(' ')).join(',')})`})),t);
  pic.animate(frames(16,e=>{const k=Math.min(1,exp(Z,1,e)*s1),m=(1-k)/(1-s1);return {transform:`translate(${(c[0]-mx)*m}px,${(c[1]-my)*m}px) scale(${k})`}}),t);
  left.animate([{opacity:1},{opacity:0}],{duration:200,delay:440,fill:'forwards'}).finished.catch(()=>{}).then(()=>left.remove())}
 box().style.transformOrigin=`${c[0]-r.left}px ${c[1]-r.top}px`;
 const a=box().animate(frames(16,e=>({transform:`scale(${exp(Z,1,e)})`})),{duration:440});setTimeout(()=>Doors.swing(g,Doors.OPEN,280),440);
 await a.finished.catch(()=>{});box().style.transformOrigin=''};
return {go,back,skip:()=>now?.()}})();
