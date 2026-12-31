// The desk: the pile, the books that are open, and the two hands. One clock drives all of it, so the hand is always where the book is.
const Desk=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let books={},g,cv,V={x:0,y:0,k:1,h:600},dpr=1,pile=[],shelf=[],front=[],air=[],pose={},want=null,busy=null,last=0,raf=0,awake=0,lit=0,night=0,ver=0,rush=1,side=0,f,fv,flown=0;
const L={x:128,y:592,a:0},R={x:240,y:594,up:0},W={ids:[],i:0,t:0,n:0,on:0,gap:0},HOME={L:[192,592],R:[234,603]};
const lerp=(a,b,t)=>a+(b-a)*t,io=t=>t<.5?2*t*t:1-(2-2*t)**2/2,out=t=>1-(1-t)**3,back=t=>1+2.2*(t-1)**3+1.2*(t-1)**2,r0=(id,k,m)=>((Ink.hash(id+k)%1000)/500-1)*m;
const jobs=new Set(),tw=(ms,f,e=io)=>new Promise(r=>{const j={t:0,ms:calm?1:ms*rush,f:t=>f(e(t)),r};jobs.add(j);wake()});
const edge=()=>[V.x,V.x+V.w],stackX=()=>Math.max(6,edge()[0]+74),room=5;
const slot=(ids,i)=>ids.length>1?{x:i?293:138,y:593,s:.8,yaw:0,pitch:0,open:1}:{x:215,y:596,s:1,yaw:0,pitch:0,open:1};
const rest=i=>{let y=594;for(let j=0;j<i;j++)y-=Book.flat(books[pile[j]]);const id=pile[i];return{x:stackX()+r0(id,'x',4),y,s:1,yaw:90+r0(id,'r',4),pitch:0,open:0}};
const set=(id,o)=>Object.assign(pose[id]||(pose[id]={}),o);
/* o.order: who lies where, the top of the pile last. o.front: whose books are open */
const put=(bk,o={})=>{books=bk;ver++;jobs.forEach(j=>j.r());jobs.clear();busy=null;want=null;air=[];flying=[];hide.clear();const ids=o.order||Object.keys(bk).filter(i=>i!=='me'),n=Math.max(0,ids.length-(room-1));shelf=ids.slice(0,n).reverse();pile=ids.slice(n);front=(o.front||[]).filter(i=>bk[i]).slice(0,2);if(!front.length)front=['me'];if(!front.includes('me'))pile.unshift('me');pile=pile.filter(i=>!front.includes(i));pose={};pile.forEach((id,i)=>set(id,rest(i)));front.forEach((id,i)=>set(id,slot(front,i)));home();begin(front);wake()};
/* the same desk with newer books on it: nothing moves unless a book has gone */
const renew=(bk,not=[])=>{books=bk;const has=i=>!!bk[i];pile=pile.filter(has);shelf=shelf.filter(has);front=front.filter(has);W.ids=W.ids.filter(has);W.i=Math.min(W.i,Math.max(0,W.ids.length-1));for(const id in pose)if(!has(id))delete pose[id];for(const id in bk)if(![...pile,...shelf,...front,...not].includes(id)){if(id==='me')pile.unshift(id);else if(pile.length<room)pile.push(id);else shelf.unshift(id)}if(!front.length&&!busy&&bk.me){pile=pile.filter(i=>i!=='me');front=['me'];set('me',slot(front,0));begin(front)}wake()};
const leftHome=()=>{const p=Book.leafEdge(books[front[0]],pose[front[0]],.62);return{x:p[0]+3,y:p[1],a:0}};
const home=()=>{L.x=HOME.L[0];L.y=HOME.L[1];L.a=0;R.x=HOME.R[0];R.y=HOME.R[1]};
const ink=n=>'#17133d'+Math.round(n*255).toString(16).padStart(2,'0');

// ---- writing ----
const begin=(ids,fresh)=>{W.ids=ids;W.i=ids.length-1;W.t=0;W.n=0;W.on=0;W.gap=120;W.max=0;if(fresh)ids.forEach(i=>Book.turn(books[i]))};
const nibAt=()=>{const id=W.ids[W.i]||front[0],b=books[id];if(!b||!pose[id])return[240,594];const p=Book.page(b),[u,v]=Book.nib(b,Math.min(p.row,Book.rows-1),W.t);return Book.point(b,pose[id],u/Book.BW,v/Book.BL,.5)};
const scribble=lines=>{if(calm||!lines)return;W.max=W.n+lines;W.on=1;W.gap=60;wake()},still=()=>{W.on=0};
const pen=dt=>{if(busy||!front.length||!W.ids.length||front.some(i=>hide.has(i)))return;const n=nibAt(),id=W.ids[W.i],b=books[id],p=Book.page(b);let up=1;
 if(W.on&&W.gap<=0){const a=W.t;W.t=Math.min(1,W.t+dt/(p.row%3===2?430:640));Book.write(b,p.row,a,W.t);up=0;if(W.t>=1){p.row++;W.t=0;W.n++;W.gap=150;if(W.n>=W.max)W.on=0;if(p.row>=Book.rows){Book.turn(b);p.row=0;W.gap=420}if(W.ids.length>1&&W.n%2===0){W.i=(W.i+1)%W.ids.length;W.gap=300}}}
 else W.gap-=dt;
 const q=nibAt(),f=1-Math.exp(-dt/(up?70:14)),sway=up&&!W.on&&!calm?Math.sin(performance.now()/900)*2:0;R.x=lerp(R.x,q[0]+(up&&!W.on?7:0),f);R.y=lerp(R.y,q[1]-(up?W.on?5:11:0)+sway,f);R.up=up};

// ---- fetching ----
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
const grip=(id,u,v,n)=>Book.point(books[id],pose[id],u,v,n);
/* n: how many lines to write once the right books are open. 0 only opens them */
let lines=0,coming=0;const fetch=(ids,n=0)=>{if(coming)return busy.then(()=>fetch(ids,n));ids=ids.filter(i=>books[i]&&!hide.has(i)).slice(0,2);if(!ids.length)return Promise.resolve();lines=Math.max(lines,n);if(!busy&&same(front,ids)){const k=lines;lines=0;scribble(k);return Promise.resolve()}want=ids;if(busy)return busy;if(same(front,ids))return Promise.resolve();const v=ver;
 busy=(async()=>{while(v===ver&&want&&!same(front,want))await swap(want,v);if(v===ver){busy=null;begin(front,1);scribble(lines);lines=0}})();return busy};
const swap=async(to,v)=>{const ok=()=>v===ver,gone=front.filter(i=>!to.includes(i)),inn=to.filter(i=>!front.includes(i)),keep=front.filter(i=>to.includes(i)),next=[...inn,...keep],from={...R};rush=1;
 const lift=t=>{R.x=lerp(from.x,330,t);R.y=lerp(from.y,566,t);R.up=1};
 keep.forEach(id=>{const a={...pose[id]},z=slot(next,next.indexOf(id));if(gone.length||inn.length)tw(420,t=>['x','y','s'].forEach(k=>pose[id][k]=lerp(a[k],z[k],t)))});
 if(gone.length){const h={...L};await tw(130,t=>{gone.forEach(id=>pose[id].open=Math.max(0,1-t));lift(t*.6);const p=Book.leafEdge(books[gone[0]],pose[gone[0]],.62);L.x=lerp(h.x,p[0],Math.min(1,t*3));L.y=lerp(h.y,p[1],Math.min(1,t*3));L.a=20*t});if(!ok())return;
  gone.forEach(id=>pose[id].open=0);front=front.filter(i=>!gone.includes(i));
  const order=[...gone].sort((a,b)=>a==='me'?-1:b==='me'?1:0);order.forEach(id=>{id==='me'?pile.unshift(id):pile.push(id)});let spill=0;while(pile.length>room-0&&spill<9){spill++;const k=pile.findIndex(i=>i!=='me');shelf.unshift(pile.splice(k,1)[0])}
  air=order;const a=order.map(id=>({...pose[id]}));await tw(230,t=>{order.forEach((id,i)=>{const z=rest(pile.indexOf(id)),p=a[i],low=id==='me'&&pile.length>1?26*Math.sin(Math.PI*t):0;for(const k of['x','y','s','yaw'])pose[id][k]=lerp(p[k],z[k],t);pose[id].y-=Math.sin(Math.PI*t)*(id==='me'?6:34);pose[id].y+=low});if(t>.5)air=air.filter(i=>i!=='me');const p=grip(order.at(-1),lerp(1,.5,t),lerp(.62,.98,t),.6);L.x=p[0];L.y=p[1];L.a=lerp(20,168,t);R.x=lerp(R.x,330,.2)});if(!ok())return;air=[]}
 else lift(.5);
 if(inn.length){const main=inn[0],h={...L},r={...R};let wasShelf=shelf.includes(main);
  /* a book on the shelf behind is out of reach, so it hops down to the pile first */
  for(const id of inn)if(shelf.includes(id)){shelf.splice(shelf.indexOf(id),1);const n=edge()[1];set(id,{x:shelfX()+20,y:478,s:.7,yaw:60,pitch:50,open:0});pile.push(id);const a={...pose[id]},z=rest(pile.length-1);air=[id];await tw(260,t=>{for(const k of['x','y','s','yaw','pitch'])pose[id][k]=lerp(a[k],z[k],t);pose[id].y-=Math.sin(Math.PI*t)*90});if(!ok())return;air=[];const over=pile.findIndex(i=>i!=='me');if(pile.length>room){shelf.unshift(pile.splice(over,1)[0])}}
  const g0=()=>grip(main,.5,.97,.6);
  await tw(120,t=>{const p=g0();L.x=lerp(h.x,p[0],t);L.y=lerp(h.y,p[1],t)-Math.sin(Math.PI*t)*8;L.a=lerp(h.a,168,t);R.x=lerp(r.x,336,t);R.y=lerp(r.y,566,t);R.up=1});if(!ok())return;
  pile=pile.filter(i=>!inn.includes(i));front=[...inn,...keep];air=[...inn].reverse();
  const a=inn.map(id=>({...pose[id]})),two=inn.length>1;
  await tw(two?250:280,t=>{inn.forEach((id,i)=>{const z=slot(next,next.indexOf(id)),p=a[i],e=Math.max(0,Math.min(1,t*1.12-i*.12)),tx=two?186+i*10:z.x,ty=two?z.y-(i?0:Book.flat(books[inn[1]])*.8):z.y;pose[id].x=lerp(p.x,tx,e)+Math.sin(Math.PI*e)*8;pose[id].y=lerp(p.y,ty,e)-Math.sin(Math.PI*e)*(26+i*-6);pose[id].s=lerp(p.s,z.s,e);pose[id].yaw=lerp(p.yaw,0,io(Math.max(0,Math.min(1,e*1.25-.2))))});const p=grip(main,lerp(.5,1,t),lerp(.97,.62,t),.6);L.x=p[0];L.y=p[1];L.a=lerp(168,26,t)});if(!ok())return;
  if(two){const b=inn.map(id=>({...pose[id]}));await tw(130,t=>{inn.forEach((id,i)=>{const z=slot(next,i);pose[id].x=lerp(b[i].x,z.x,t);pose[id].y=lerp(b[i].y,z.y,t)});const p=grip(main,1,.62,.6);L.x=p[0];L.y=p[1];const q=grip(inn[1],1,.5,.6);R.x=lerp(336,q[0]-6,Math.min(1,t*2));R.y=q[1]-12});if(!ok())return}
  await tw(190,t=>{inn.forEach(id=>pose[id].open=Math.min(1,t));const p=Book.leafEdge(books[main],pose[main],.62);L.x=p[0]+3*t;L.y=p[1];L.a=lerp(26,0,t)},x=>x<.5?2*x*x:1-(2-2*x)**2/2);if(!ok())return;inn.forEach(id=>set(id,{...slot(next,next.indexOf(id))}));air=[]}
 front=next;W.ids=front;W.i=front.length-1;W.t=0};

// ---- a book for someone new ----
/* it slips onto the pile from the side, without a word */
const arrive=async(ids)=>{const v=ver,ok=()=>v===ver;while(busy)await busy;if(!ok())return;for(const id of ids){if(!books[id]||front.includes(id))continue;pile=pile.filter(i=>i!==id);shelf=shelf.filter(i=>i!==id);
  busy=(async()=>{pile.push(id);const z=rest(pile.length-1);set(id,{...z,x:edge()[0]-90,y:z.y-6,yaw:104});air=[id];const a={...pose[id]};await tw(420,t=>{pose[id].x=lerp(a.x,z.x,t);pose[id].yaw=lerp(a.yaw,z.yaw,t);pose[id].y=lerp(a.y,z.y,t*t*t)},out);if(!ok())return;air=[];if(pile.length>room)shelf.unshift(pile.splice(pile.findIndex(i=>i!=='me'),1)[0])})();coming=1;await busy;coming=0;if(!ok())return;busy=null}};

// ---- the hands ----
/* the same painted arms as in the picture (Portrait.limbs), each piece painted once and then only moved. Everything is in the space of the
   right arm: the shoulder, the elbow where it lies on the table, the wrist. The left arm is the same, turned over */
const FINE=3,SHO=[92,256],ELB=[116,335],WR=[60,346],BOX={up:[56,222,110,160],fore:[-42,-42,84,206],foreL:[-42,-42,84,206],flat:[-18,300,112,84],pen:[-18,288,112,96]};let limbs=null,whose='';
/* paints a piece of the picture on a canvas: groups, paths, circles, ellipses, straight gradients and clips are all the arms are made of */
const paint=(c,el,st)=>{const at=n=>el.getAttribute(n),v={...st};for(const n of['fill','stroke','stroke-width'])if(at(n)!==null)v[n]=at(n);
 if(/^(defs|linearGradient|clipPath)$/.test(el.tagName))return;c.save();const m=el.transform?.baseVal.consolidate()?.matrix;if(m)c.transform(m.a,m.b,m.c,m.d,m.e,m.f);if(at('opacity'))c.globalAlpha*=+at('opacity');
 const by=u=>el.ownerSVGElement.getElementById(u.slice(5,-1)),clip=at('clip-path');if(clip)c.clip(new Path2D(by(clip).firstElementChild.getAttribute('d')));
 if(el.tagName==='g')for(const k of el.children)paint(c,k,v);
 else{let d;if(el.tagName==='path')d=new Path2D(at('d'));else{d=new Path2D();const rx=+(at('rx')||at('r')),ry=+(at('ry')||at('r'));d.ellipse(+at('cx')||0,+at('cy')||0,rx,ry,0,0,7)}
  const ink=u=>{if(!u.startsWith('url'))return u;const q=by(u),b=el.getBBox(),n=(k,z)=>+(q.getAttribute(k)??z),l=c.createLinearGradient(b.x+b.width*n('x1',0),b.y+b.height*n('y1',0),b.x+b.width*n('x2',1),b.y+b.height*n('y2',0));for(const o of q.children)l.addColorStop(+o.getAttribute('offset'),mist(o.getAttribute('stop-color'),o.getAttribute('stop-opacity')));return l};
  if(v.fill!=='none'){c.fillStyle=ink(v.fill);c.fill(d)}if(v.stroke!=='none'){c.strokeStyle=ink(v.stroke);c.lineWidth=+v['stroke-width'];c.stroke(d)}}
 c.restore()};
const mist=(h,o)=>o===null?h:h+Math.round(o*255).toString(16).padStart(2,'0');
const look=o=>{const id=o?.id||'robot';if(id===whose)return;const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),parts=Portrait.limbs(id);svg.setAttribute('style','position:fixed;left:0;top:0;width:1px;height:1px;visibility:hidden');document.body.append(svg);limbs={};
 for(const k in BOX){const[x,y,w,h]=BOX[k],c=document.createElement('canvas'),q=c.getContext('2d');svg.innerHTML='<g>'+parts[k]+'</g>';c.width=w*FINE;c.height=h*FINE;q.scale(FINE,FINE);q.translate(-x,-y);q.lineCap=q.lineJoin='round';paint(q,svg.firstElementChild,{fill:'none',stroke:INK,'stroke-width':'2.4'});limbs[k]=c}
 svg.remove();whose=id;wake()};
const piece=k=>{const[x,y,w,h]=BOX[k];g.drawImage(limbs[k],x,y,w,h)};
/* wx, wy: the wrist. turn: how far the hand has turned from pointing inwards. away: 0 to 1, the forearm swings out past the elbow */
const arm=(side,wx,wy,turn,away,hand)=>{g.save();g.translate(215,222);g.scale(1.08*side,1.08);const x=(wx-215)/1.08*side,y=(wy-222)/1.08;
 const ex=lerp(Math.min(168,Math.max(ELB[0],x+46)),Math.max(94,Math.min(ELB[0],x-46)),away),near=Math.max(0,1-Math.abs(ex-x)/46),ey=ELB[1]-near*26,len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),E=[ex,ey];
 g.save();g.translate(...SHO);g.rotate(dir(SHO,E));g.scale(len(SHO,E)/len(SHO,ELB),1);g.rotate(-dir(SHO,ELB));g.translate(-SHO[0],-SHO[1]);piece('up');g.restore();
 g.save();g.translate(ex,ey);g.rotate(dir(E,[x,y])-Math.PI/2);g.scale(1,Math.max(.12,len(E,[x,y])/150));piece(side<0?'foreL':'fore');g.restore();
 g.translate(x,y);g.rotate(turn);g.translate(-WR[0],-WR[1]);piece(hand);g.restore()};
const hands=()=>{if(armed<=.01||!limbs)return;g.save();g.globalAlpha=armed;const a=L.a*RAD0,t=Math.min(1,Math.max(0,(L.a-20)/140));
 arm(-1,L.x-Math.cos(a)*46,L.y-Math.sin(a)*20,-a,io(t),'flat');arm(1,R.x+60.5,R.y-11.9,0,0,'pen');g.restore()};
const RAD0=Math.PI/180;
/* only as many as there is room for beside them. The rest are there when the books are spread out */
const onShelf=()=>{const most=Math.min(edge()[1]-12,520)-338,l=[];let w=0;for(const i of shelf){w+=Book.thick(books[i])*.74;if(w>most)break;l.push(i)}return l};
const shelfX=()=>{let w=0;onShelf().forEach(i=>w+=Book.thick(books[i])*.74);return Math.min(edge()[1]-12-w,470)};
let hide=new Set(),armed=0,shownArms=false;
const paintAll=()=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);const k=V.k*dpr;g.setTransform(k,0,0,k,-V.x*k+side*dpr,-V.y*k);
 if(shelf.length){let x=shelfX();g.save();for(const id of onShelf())if(!hide.has(id))x+=Book.upright(g,books[id],x,477,cold);g.globalCompositeOperation='source-atop';if(night){g.fillStyle=ink(.13);g.fillRect(-500,-600,1600,2400)}g.restore()}
 const show=id=>books[id]&&pose[id]&&!hide.has(id),as=id=>cold?{...pose[id],plain:1}:pose[id];const pl=pile.filter(i=>show(i)&&!air.includes(i));if(pl.length)Book.shade(g,books[pl[0]],pose[pl[0]]);
 pl.forEach(id=>Book.draw(g,books[id],as(id)));front.filter(i=>show(i)&&!air.includes(i)).forEach(id=>{Book.shade(g,books[id],pose[id]);Book.draw(g,books[id],as(id))});
 const over=air.filter(show);over.forEach(id=>{if(!pose[id].pitch)Book.shade(g,books[id],{...pose[id],pitch:0},.14);Book.draw(g,books[id],as(id))});hands();
 /* books held up close have a sheet of their own, over the arms and the evening light */
 if(flying.length||flown){f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,fv.width,fv.height);f.setTransform(k,0,0,k,-V.x*k+side*dpr,-V.y*k);for(const id of flying)Book.draw(f,books[id],pose[id]);flown=flying.length}};
let flying=[],doing=null,cold=false,still2=0;
/* the first time, a book has to be painted. From the walk to the table on that is done a few thousandths of a second at a time, and goes on after
   they sit down if the phone is slow. Meanwhile every book lies there with what it has: a plain cover, then its pattern and name, then the face */
let fresh=false;const next=()=>{const l=[...pile,...onShelf()],b=i=>books[i]&&!hide.has(i);for(const [ids,open,cloth] of[[l,0,1],[front,1],[l]])for(const id of ids){const it=b(id)&&Book.cold(books[id],open,cloth);if(it)return it}return null};
const heat=()=>{const end=performance.now()+3;do{if(doing){if(doing.next().done){doing=null;fresh=true}}else if(!(doing=next()))return false}while(performance.now()<end);return true};
const tick=now=>{raf=0;const dt=Math.min(40,now-last||16);last=now;for(const j of[...jobs]){j.t+=dt;const t=Math.min(1,j.t/j.ms);j.f(t);if(t>=1){jobs.delete(j);j.r()}}
 let moving=jobs.size>0;pile.forEach((id,i)=>{if(air.includes(id)||hide.has(id)||flying.includes(id))return;const z=rest(i),p=pose[id]||(pose[id]={...z}),f=1-Math.exp(-dt/55);for(const q of['x','y','yaw','s'])if(Math.abs(z[q]-p[q])>.05){p[q]=lerp(p[q],z[q],f);moving=true}else p[q]=z[q]});
 const act=!calm&&!!(busy||W.on);if(!busy&&front.length&&!jobs.size){if(W.on){pen(dt);const h=leftHome();for(const q of['x','y','a'])L[q]=lerp(L[q],h[q],1-Math.exp(-dt/60))}}
 /* at rest the arms belong to the picture of the person. They are drawn here only while they do something */
 let home=true;if(!act){const f=1-Math.exp(-dt/70);for(const[o,q,z]of[[L,'x',HOME.L[0]],[L,'y',HOME.L[1]],[L,'a',0],[R,'x',HOME.R[0]],[R,'y',HOME.R[1]]]){o[q]=Math.abs(z-o[q])<1.2?z:lerp(o[q],z,f);if(o[q]!==z)home=false}if(armed>0)moving=true}
 const want1=act||!home?1:0;if(want1&&!shownArms||!want1&&shownArms){shownArms=!!want1;Desk.onarms?.(shownArms)}armed=Math.max(0,Math.min(1,armed+(want1?1:-1)*dt/130));
 if(W.on||busy)moving=true;if(moving)awake=now+400;const was=cold;fresh=false;cold=(Stroll.busy||cold)&&heat();if(cold||was)awake=now+400;/* nothing new to see: the same picture is not painted again and again */if(moving||fresh||was!==cold)still2=0;if(still2++<2){paintAll();Desk.painted++;Desk.onmove?.()}if(now<awake)raf=requestAnimationFrame(tick)};
const wake=()=>{still2=0;if(!cv)return;awake=performance.now()+400;if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
const view=(v,w,h,o)=>{V=v;night=o.night;side=Math.round(o.side||0);dpr=Math.min(2.5,devicePixelRatio||1);if(!cv){cv=document.getElementById('desk');g=cv.getContext('2d');fv=document.getElementById('fly');f=fv.getContext('2d')}for(const c of[cv,fv]){c.width=Math.round((w+side*2)*dpr);c.height=Math.round(h*dpr);c.style.width=w+side*2+'px';c.style.left=-side+'px';c.style.height=h+'px'}if(!busy){pile.forEach((id,i)=>pose[id]&&!hide.has(id)&&!flying.includes(id)&&Object.assign(pose[id],rest(i)));if(front.length&&!flying.length){front.forEach((id,i)=>hide.has(id)||set(id,slot(front,i)))}}wake()};
/* where things are, for fingers: boxes in picture pixels */
const box=pts=>{const x=pts.map(p=>(p[0]-V.x)*V.k),y=pts.map(p=>(p[1]-V.y)*V.k);return{x:Math.min(...x),y:Math.min(...y),r:Math.max(...x),b:Math.max(...y)}};
const outline=(id,p=pose[id])=>{/* just arrived from another device: it has no place yet, so it lies where it will */p||=front.includes(id)?slot(front,front.indexOf(id)):rest(Math.max(0,pile.indexOf(id)));const b=books[id],a=[];for(const u of p.open?[-1,1]:[0,1])for(const v of[0,1])for(const n of[0,1])a.push(Book.point(b,p,u,v,n));return box(a)};
const zones=()=>({pile:pile.length?pile.map(id=>({id,...outline(id)})):[],front:front.map(id=>({id,...outline(id)})),shelf:shelf.length?box([[shelfX(),395],[shelfX()+onShelf().reduce((a,i)=>a+Book.thick(books[i])*.74,0),478]]):null});
return{painted:0,get cold(){return cold},put,renew,still,look,fetch,arrive,scribble,view,zones,wake,tw,set,get pose(){return pose},get V(){return V},get pile(){return pile},get shelf(){return shelf},get front(){return front},get busy(){return busy},hide,rest,slot,fly:l=>{flying=l;Desk.onfly?.(l.length>0);wake()},get books(){return books},lerp,io,out,back,outline,finish:()=>busy||Promise.resolve(),W,settle:()=>{pile.forEach((id,i)=>set(id,rest(i)))}}})();
