// The dash to a door: Walk(layer, options) -> {done, skip()}. The player springs off the sofa and flips, wheels, twirls
// or tumbles through. A small 3D skeleton is posed by keyframes, seen from a low camera, and drawn as rounded shapes.
(()=>{
const D2=Math.PI/180,SE=.24,CE=.97,SKIN='#e6ab82',TOP='#ffd04a',HAIR='#5a3426',LEG='#46568f',SHOE='#e8674f';
// ---------- poses: [bend of the back, nod of the head, arm, leg, right arm, right leg] ----------
// arm: [forward swing, sideways, elbow, turn-in], leg: [forward swing, sideways, knee, foot]. 0 hangs down, 180 is overhead.
const POSE={
 sit:[0,0,[20,8,50],[97,8,14,40]],
 coil:[52,-26,[-62,16,22],[118,14,132,96]],
 reach:[-6,-10,[172,14,8],[-8,5,6,20]],
 tuck:[74,34,[72,10,62],[128,8,132,50]],
 open:[8,-6,[118,52,10],[38,12,24,70]],
 land:[46,-34,[-38,52,30],[92,16,118,112]],
 lunge:[22,-18,[70,12,70],[72,6,70,80],[-55,14,60],[-26,6,34,40]],
 lungeB:[22,-18,[-55,14,60],[-26,6,34,40],[70,12,70],[72,6,70,80]],
 star:[0,-24,[180,36,4],[0,40,2,30]],
 wheel:[0,-52,[178,14,0],[0,52,4,20]],
 passe:[-4,-24,[176,32,0,56],[74,52,128,20],[176,32,0,56],[-2,2,2,14]],
 split:[-10,-16,[150,34,12],[92,6,4,20],[-10,84,10],[-78,4,10,20]],
 pike:[96,10,[62,12,10],[118,6,6,20]],
 tada:[-14,-20,[164,36,6],[2,9,4,88]],
 trip:[34,-44,[150,40,30],[-62,8,20,30],[60,74,40],[40,8,60,60]],
 flail:[16,-50,[60,74,40],[-20,16,74,30],[165,36,30],[-66,8,12,30]],
 fly:[-10,-52,[176,7,2],[-6,3,4,10]],
 fly1:[-10,-50,[176,7,2],[-6,3,4,10],[-8,8,10],[14,5,70,20]],
 knees:[-16,-14,[160,62,14],[16,20,108,10]],
};
// ---------- moves ----------
// k: [ms, pose, pitch, roll, yaw, squash, twist]; way: [touch from, to, place, slides on to, height of the leap before it, lift while sliding]
// places: S sofa, M a stepping stone, N halfway (or on top of the other chair), D before the door, I inside. x: out of sight through the door
const MOVES=[
 {name:'front flip',x:960,main:1,way:[[0,215,'S'],[690,790,'D',,122],[960,1300,'I',,10]],
  k:[[0,'sit',0,0,0,1],[95,'coil',4,0,18,.84],[150,'coil',8,0,30,.8],[215,'reach',10,0,48,1.14],[295,'reach',34,0,60,1.08],[370,'tuck',110,0,62,1],[540,'tuck',300,0,60,1],[628,'open',340,0,52,1.04],[690,'open',356,0,48,1.05],[742,'land',364,0,45,.8],[800,'lungeB',376,0,45,1.08],[890,'lunge',378,0,45,1],[1000,'lungeB',378,0,45,1],[1160,'lunge',378,0,45,1]]},
 {name:'cartwheels',x:930,main:1,way:[[0,190,'S'],[340,740,'M','D',34,60],[741,930,'D','I']],
  k:[[0,'sit',0,0,0,1],[90,'coil',0,14,-14,.84],[135,'coil',0,18,-24,.82],[190,'star',0,6,-34,1.1],[270,'star',0,-70,-40,1],[340,'wheel',0,-160,-42,.96],[520,'star',0,-350,-42,1],[700,'wheel',0,-530,-42,.98],[800,'star',0,-590,-42,1],[960,'star',0,-730,-42,1],[1110,'star',0,-860,-42,1]]},
 {name:'pirouette',x:980,main:2,way:[[0,150,'S'],[260,350,'M',,16],[740,780,'D',,96],[980,1300,'I',,8]],
  k:[[0,'sit',0,0,0,1],[80,'coil',6,0,20,.84],[150,'lungeB',4,0,45,1.08],[255,'lunge',4,0,45,1],[305,'coil',0,0,45,.82],[350,'split',-4,0,50,1.12],[450,'split',0,0,75,1.05],[540,'passe',0,0,260,1.04],[740,'passe',0,0,640,1.04],[775,'passe',0,0,700,.93],[1010,'passe',0,0,1130,1.03],[1190,'passe',0,0,1300,1]]},
 {name:'sofa bounce, double somersault',x:1090,main:2,way:[[0,140,'S'],[315,390,'S',,44],[830,910,'D',,158],[1090,1400,'I',,16]],
  k:[[0,'sit',0,0,0,1],[80,'coil',0,0,10,.86],[140,'reach',0,0,14,1.1],[230,'star',0,0,20,1.03],[315,'open',-6,0,28,1.04],[355,'coil',4,0,36,.68],[395,'reach',8,0,46,1.2],[465,'pike',50,0,60,1.06],[590,'pike',290,0,64,1],[650,'tuck',420,0,62,1],[750,'tuck',650,0,56,1],[800,'open',705,0,50,1.04],[830,'open',716,0,48,1.05],[868,'land',724,0,45,.76],[915,'reach',722,0,70,1.12],[1030,'tada',716,0,200,1.02],[1110,'tada',714,0,225,1],[1290,'tada',712,0,232,1]]},
 {name:'trip and tumble',x:950,main:2,way:[[0,150,'S'],[255,330,'M',,16],[600,760,'N','D',54],[761,950,'D','I']],
  k:[[0,'sit',0,0,0,1],[80,'coil',6,0,20,.84],[150,'lungeB',4,0,45,1.08],[255,'lunge',6,0,45,1],[330,'trip',30,6,48,1.02],[400,'flail',62,-10,52,1.02],[470,'trip',78,10,56,1.02],[540,'flail',96,-6,58,1.02],[600,'open',138,0,60,.98],[670,'tuck',220,0,62,.92],[780,'tuck',380,0,60,1],[890,'tuck',560,10,58,.95],[1010,'tuck',740,14,54,1],[1130,'tuck',900,14,54,1]]},
 {name:'corkscrew dive',x:900,main:1,late:1.6,way:[[0,235,'S'],[900,1100,'I',,96]],
  k:[[0,'sit',0,0,0,1],[95,'coil',4,0,24,.8],[185,'coil',10,0,44,.68],[235,'fly',22,0,54,1.2],[320,'fly',44,0,58,1.12,-20],[430,'fly',66,0,60,1.04,-100],[740,'fly',98,0,58,1,-420],[880,'fly',114,0,52,1,-560],[1050,'fly',122,0,50,1,-680]]},
 {name:'knee slide',x:960,main:2,way:[[0,150,'S'],[250,335,'M',,16],[610,820,'N','D',74],[821,960,'D','I']],
  k:[[0,'sit',0,0,0,1],[80,'coil',6,0,20,.84],[150,'lungeB',4,0,45,1.08],[250,'lunge',4,0,45,1],[295,'coil',6,0,45,.8],[335,'reach',0,0,45,1.12],[430,'star',-8,0,30,1.04],[540,'knees',-10,0,50,1.03],[610,'knees',-6,0,50,1.02],[655,'knees',6,0,50,.8],[720,'knees',-12,0,48,1.02],[860,'knees',-16,-5,40,1],[1000,'knees',-14,4,45,1],[1170,'knees',-14,0,45,1]]},
];
// ---------- maths ----------
const lerp=(a,b,u)=>a+(b-a)*u,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const flat=k=>{const [t,n,pitch,roll,yaw,sq,tw=0]=k,[b,h,a,l,a2=a,l2=l]=POSE[n],f=(q,d)=>[0,1,2,3].map(i=>q[i]??d);
 return [t,n==='sit'?1:0,b,h,...f(a,0),...f(a2,0),...f(l,85),...f(l2,85),pitch,roll,yaw,sq,tw]};
// smooth through every key without overshooting (monotone cubic)
const pose=(K,t)=>{
 const n=K.length;if(t<=K[0][0])return K[0];if(t>=K[n-1][0])return K[n-1];
 let i=0;while(K[i+1][0]<t)i++;
 const sl=(j,c)=>(K[j+1][c]-K[j][c])/(K[j+1][0]-K[j][0]),m=(j,c)=>{if(j<=0||j>=n-1)return 0;const a=sl(j-1,c),b=sl(j,c);return a*b<=0?0:2*a*b/(a+b)};
 const h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,v=u*u,w=v*u;
 return K[i].map((a,c)=>c?(2*w-3*v+1)*a+(w-2*v+u)*h*m(i,c)+(3*v-2*w)*K[i+1][c]+(w-v)*h*m(i+1,c):t)};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const rx=(v,d)=>{const c=Math.cos(d*D2),s=Math.sin(d*D2);return [v[0],v[1]*c+v[2]*s,v[2]*c-v[1]*s]};     // tips forward
const turn=(v,p)=>{let [x,y,z]=v,c=Math.cos(p[24]*D2),s=Math.sin(p[24]*D2);[x,y]=[x*c-y*s,x*s+y*c];c=Math.cos(p[21]*D2);s=Math.sin(p[21]*D2);[x,z]=[x*c+z*s,z*c-x*s];
 [x,y,z]=rx([x,y,z],p[20]);c=Math.cos(p[22]*D2);s=Math.sin(p[22]*D2);return [x*c-y*s,x*s+y*c,z]};           // x right, y away, z up
// joints of the body for one pose, hips at 0
const rig=p=>{
 const T=v=>turn(v,p),B=v=>rx(v,p[2]),H=v=>rx(v,p[2]+p[3]),f=p[1],dir=(a,b,s)=>[s*Math.sin(b*D2),Math.cos(b*D2)*Math.sin(a*D2),-Math.cos(b*D2)*Math.cos(a*D2)],go=(o,d,n)=>add(o,d.map(v=>v*n));
 const neck=B([0,0,lerp(47,57.5,f)]),head=add(neck,H([1.5*f,0,16])),J={f,head,H:v=>T(H(v)),tip:T(add(head,H([0,-5,-17])))};
 J.arms=[-1,1].map((s,i)=>{const q=p.slice(4+i*4),a=B([s*17,0,33]),n=18+9*clamp(q[0]/90-1),e=go(a,B(dir(q[0],q[1],s)),n),h=go(e,B(dir(q[0]+q[2],q[1]-q[3],s)),n+1);return [a,e,h].map(T)});
 J.legs=[-1,1].map((s,i)=>{const q=p.slice(12+i*4),a=[s*9,0,-3],k=go(a,dir(q[0],q[1],s),24),n=go(k,dir(q[0]-q[2],q[1]*.6,s),23),t=go(n,dir(q[0]-q[2]+q[3],q[1]*.6,s),9);return [a,k,n,t].map(T)});
 J.body=[[-lerp(7,13,f),0,lerp(1,4,f),lerp(12,14,f)],[lerp(7,13,f),0,lerp(1,4,f),lerp(12,14,f)]].map(v=>[...T(v),v[3]]).concat([-1,1].map(s=>[...T(B([s*lerp(8.5,4,f),0,lerp(27,25.5,f)])),lerp(14,22,f)]));
 J.head=T(head);
 J.c=[0,1,2].map(i=>J.head[i]*.36+J.body.reduce((n,b)=>n+b[i],0)*.1+(J.legs[0][1][i]+J.legs[1][1][i])*.12);         // the balance point it all turns round
 // the lowest point rests on the ground
 J.low=-Math.min(...J.body.map(b=>b[2]-b[3]),J.head[2]-20,...J.arms.map(a=>a[2][2]-5),...J.legs.flatMap(l=>[l[1][2]-7,l[2][2]-6,l[3][2]-6]));
 return J};
const ring=(x,y,r,s=r)=>[...Array(16)].map((_,i)=>[x+r*Math.cos(i*Math.PI/8),y+s*Math.sin(i*Math.PI/8)]);
const n1=v=>v.toFixed(1),P2=v=>n1(v[0])+' '+n1(v[1]);
// a soft outline round a cloud of points
const hull=q=>{
 q=q.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const x=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const half=l=>{const h=[];for(const p of l){while(h.length>1&&x(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p)}h.pop();return h};
 const h=[...half(q),...half(q.reverse())],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 return 'M'+P2(mid(h.at(-1),h[0]))+h.map((p,i)=>`Q${P2(p)} ${P2(mid(p,h[(i+1)%h.length]))}`).join('')+'Z'};

window.Walk=(layer,o)=>{
 const mv=MOVES[((o.trick|0)%MOVES.length+MOVES.length)%MOVES.length],m=o.side==='R'?-1:1,[sx,sy]=o.seat,[fx,fy]=o.foot;
 const inner=Math.abs(fx-sx-62)<75,rate=o.quick?2:1,K=mv.k.map(flat),sit=rig(K[0]),id='walk'+(window.Walk.n=(window.Walk.n|0)+1);
 const at={S:[sx+m*.6,sy+sit.low*CE-sit.c[1]*SE],M:m>0?(inner?[sx+6,sy-20]:[sx-27,sy-40]):inner?[sx+38,sy-6]:[sx+95,sy-42],D:[fx+m*11,fy+6],I:[fx-m*52,fy-30]};
 at.N=m<0?inner?[sx+99,sy-30,82]:[(at.M[0]+at.D[0])/2,(at.M[1]+at.D[1])/2]:[fx+m*(inner?26:36),fy+(inner?15:21)];
 const way=mv.way.map(([a,b,p,q=p,h=0,l=0])=>({a,b,p:at[p],q:at[q],h,l:inner?l:0}));
 const near=g=>clamp(1-Math.hypot(g[0]-fx,g[1]-fy)/Math.hypot(at.S[0]-fx,at.S[1]-fy));
 if(mv.late)K.forEach(k=>k[22]*=m>0?inner?.35:.7:inner?.65:1);     // a long straight body has to line up with the doorway
 const past=g=>-m*(g[0]-fx)*.577-(g[1]-fy);                   // how far beyond the threshold
 const size=g=>1-.15*near(g)-(past(g)>0?past(g)*.0035:0);
 const cache=new Map(),stand=t=>{if(!cache.has(t)){const J=rig(pose(K,t));cache.set(t,J.low+J.c[2])}return cache.get(t)};
 // where the middle of the body is at time t: the spot on the ground and the height above it
 const place=(t,J)=>{
  const i=way.findIndex(w=>t<=w.b),w=i<0?way.at(-1):way[i];
  if(t>=w.a){const u=clamp((t-w.a)/(w.b-w.a||1));return {g:[lerp(w.p[0],w.q[0],u),lerp(w.p[1],w.q[1],u)],z:J.low+J.c[2]+4*w.l*u*(1-u)+lerp(w.p[2]||0,w.q[2]||0,u*u*u),up:0}}
  const v=way[i-1],u=(t-v.b)/(w.a-v.b),e=mv.late?u**mv.late:u;return {g:[lerp(v.q[0],w.p[0],e),lerp(v.q[1],w.p[1],e)],z:lerp(stand(v.b)+(v.q[2]||0),stand(w.a)+(w.p[2]||0),u)+4*w.h*u*(1-u),up:1,u,w}};
 const state=t=>{const p=pose(K,t),J=rig(p),l=place(t,J),k=size(l.g);return {p,J,...l,k,mid:[l.g[0],l.g[1]-l.z*CE*k]}};

 const draw=t=>{
  const s=state(t),{p,J,k}=s,old=rig(pose(K,t-42)),sq=p[23],kx=k/Math.sqrt(sq),ky=k*sq,floor=s.mid[1]+s.z*CE*k,gone=past(s.g);
  // to the screen: x and y, squashed towards the floor
  const flatten=v=>[m*v[0]*kx,-(v[1]*SE+v[2]*CE)*ky],V=v=>{const a=flatten([v[0]-J.c[0],v[1]-J.c[1],v[2]-J.c[2]]);return [s.mid[0]+a[0],floor-s.z*CE*ky+a[1]]};
  const deep=v=>v[2]*SE-v[1]*CE,hue=(c,d)=>d<-9?mix(c,-.16):c,parts=[];
  // anything past the wall is only seen through the doorway
  const part=(d,v,b)=>parts.push([d,`<g${gone+(v[1]-J.c[1]-v[0]+J.c[0])*.7*k>0?` clip-path="url(#${id}d)"`:''}>${b}</g>`]);
  const line=(q,w,c)=>{const d='M'+q.map(P2).join('L');return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n1((w+5.2)*k)}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(w*k)}"/>`};
  part(deep(J.c)*.5,J.c,`<path d="${hull(J.body.flatMap(b=>ring(...V(b),b[3]*kx,b[3]*ky)))}" fill="${TOP}"/>`);
  J.arms.forEach(a=>{const d=deep(a[1])*.5+deep(a[2])*.5,q=a.map(V);if(J.f<.6)part(d,a[1],line([q[1],q[2]],7,SKIN)+line([q[0],q[1],[lerp(q[1][0],q[2][0],.6),lerp(q[1][1],q[2][1],.6)]],9.5,hue(TOP,d)))});
  J.legs.forEach(l=>{const d=deep(l[1])*.6+deep(l[2])*.4,q=l.map(V);if(J.f<.8)part(d-2,l[1],line([q[2],q[3]],9,SHOE)+line(q.slice(0,3),10.5,hue(LEG,d)))});
  // the head: an egg of hair with a face on the front, and hair that swings a little late
  const on=(x,y,z)=>V(add(J.head,J.H([x,y,z])));
  const egg=(o,a,b,c)=>{const h=on(...o),A=[[a,0,0],[0,b,0],[0,0,c]].map(v=>flatten(J.H(v))),sum=(i,j)=>A.reduce((n,v)=>n+v[i]*v[j],0),r=Math.sqrt(sum(0,0)),q=sum(0,1)/r,z=Math.sqrt(Math.max(0,sum(1,1)-q*q));
   return ring(0,0,1).map(v=>{const [a,b]=v.map(n=>Math.sign(n)*Math.abs(n)**.84);return [h[0]+r*a,h[1]+q*a+z*b]})};
  const lag=V(add(J.head,add(old.tip,old.head.map(v=>-v)))),front=deep(J.H([0,1,0])),[ox,oy]=on(0,21,-11);
  const face=`<path d="${hull(egg([0,9,-4],14.5,12,19))}" fill="${SKIN}"/>`+(front>.2?`<path d="M${P2(on(-6,21,0))}h.1M${P2(on(6,21,0))}h.1" stroke-width="${n1(5*k)}"/><circle cx="${n1(ox)}" cy="${n1(oy)}" r="${n1(3*k)}" fill="#74283a" stroke-width="2"/>`:'');
  const hair=`<path d="${hull([...egg([0,0,0],19.5,18,27.5),...ring(...lag,9*kx,9*ky)])}" fill="${HAIR}"/>`;
  part(deep(J.head)*.7+(J.f>.5?9:0),J.head,front>-.15?hair+face:face+hair);
  return `<g ${ST}>${parts.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}</g>`};
 // dust where they push off and land, streaks behind them in the air
 const puff=([x,y,lift=0],a,big)=>{const e=1-(1-a)**3;return [-1.5,-1,-.5,.5,1,1.5].map((d,i)=>`<circle cx="${n1(x+d*(9+17*e*big))}" cy="${n1(y-1-lift-(i%3===1?10:3)*e*big)}" r="${n1((i%3===1?8:5.5)*big*(1-a*a)+.1)}"/>`).join('')};
 const extras=t=>{
  let b='';const burst=(q,g,big)=>{const a=(t-q)/300;if(a>0&&a<1&&past(g)<0)b+=puff(g,a,big)};
  way.forEach((w,i)=>{if(i)burst(w.a,w.p,w.h>50?1.1:.7);if(w.p===w.q)burst(w.b,w.q,.7);else if(!w.l&&!w.p[2])for(let c=w.a+60;c<w.b;c+=60)burst(c,[lerp(w.p[0],w.q[0],(c-w.a)/(w.b-w.a)),lerp(w.p[1],w.q[1],(c-w.a)/(w.b-w.a))],.6)});
  let q='';
  for(const [dx,dy,n] of [[-12,-6,130],[2,3,170],[14,12,120]]){const r=[0,.17,.33,.5,.67,.83,1].map(u=>state(Math.max(0,t-30-u*n))).filter(s=>s.up&&past(s.g)<-6).map(s=>[s.mid[0]+dx,s.mid[1]+dy]);
   if(r.length>3)q+=`<path d="M${P2(r[0])}${r.slice(1,-1).map((p,i)=>`Q${P2(p)} ${P2([(p[0]+r[i+2][0])/2,(p[1]+r[i+2][1])/2])}`).join('')}"/>`}
  return `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".7">${q}</g><g stroke="${INK}" stroke-width="4">${b}</g><g fill="#fffaf0">${b}</g>`};

 // cut-outs: the back of the sofa stays in front of them; so does the other chair once they are behind it
 const q=(a)=>a.map(([x,y])=>`${n1(sx+x)} ${n1(sy+y)}`).join('L'),all='M-90 -90H600V900H-90Z',cut=(n,d)=>`<clipPath id="${id+n}"><path clip-rule="evenodd" d="${d}"/></clipPath>`;
 layer.innerHTML=`<defs>${cut('s',all+'M'+q([[-56,-32],[-43.600,-39.500],[28.100,2],[28.100,11],[62.400,-8.800],[76,-1],[76,46],[28,74],[-56,25]])+'Z')}${cut('c',all+'M'+q([[7,-80],[45,-103],[45,-118],[54,-146],[72,-160],[92,-146],[99,-120],[135,-101],[135,-60],[146,-54],[146,20],[7,-20]])+'Z')}<clipPath id="${id}d"><polygon points="${o.hole}"/></clipPath></defs><g clip-path="url(#${id}s)"><g><g></g><g></g></g></g>`;
 const chair=layer.lastChild.firstChild,[back,man]=chair.children;

 const w=way.at(-2),behind=w.l?w.b-130:w.p[2]?w.b-40:w.a-130;                // when they drop behind the other chair
 let end,raf=0,t0=null,over=false,said={};const done=new Promise(r=>end=r);
 const once=(n,f,...a)=>{if(!said[n]){said[n]=1;try{f?.(...a)}catch(e){console.error(e)}}};
 const paint=t=>{
  const s=state(t);man.innerHTML=draw(t);back.innerHTML=extras(t);
  if(past(s.g)>-24)once('open',o.open);                                        // the rush of air swings the open door wider
  if(inner&&way[2]&&t>behind)chair.setAttribute('clip-path',`url(#${id}c)`);
  man.setAttribute('opacity',clamp((mv.x-t)/70).toFixed(2))};
 const stop=()=>{if(over)return;over=true;cancelAnimationFrame(raf);clearTimeout(late);once('open',o.open);once('through',o.through);layer.replaceChildren();end()};
 const [jump,land]=[way[mv.main-1].b,way[mv.main].a];
 const tick=now=>{
  if(over)return;t0??=now;const t=(now-t0)*rate;
  if(t>jump)once('jump',o.fx,'jump');if(t>jump+90)once('whoosh',o.fx,'whoosh');if(t>land)once('land',o.fx,'land');
  if(over)return;if(t>=mv.x||!layer.isConnected)return stop();                  // stop() also says they are through
  paint(t);raf=requestAnimationFrame(tick)};
 const late=setTimeout(stop,mv.x/rate+400);
 paint(0);raf=requestAnimationFrame(tick);
 return {done,skip:stop}};
window.Walk.moves=MOVES.map(m=>m.name);
})();
