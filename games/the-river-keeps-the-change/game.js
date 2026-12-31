/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM */
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mixn=(a,b,t)=>a+(b-a)*t;
const rng=s=>{let r=(s*2654435761)|0;return()=>{r=(r+0x6D2B79F5)|0;let t=Math.imul(r^r>>>15,1|r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// what can lie in a pan. w: how heavy, r: how big, v: what it is worth, l: 1 when it should be washed away
const SAND=0,GRIT=1,PEB=2,BLACK=3,GARNET=4,FOOL=5,CLAY=6,FLOUR=7,FLAKE=8,PICK=9,NUG=10,ITEM=11,SHELL=12,ICE=13;
const KIND=[{w:1,r:.06,l:1},{w:1.12,r:.074,l:1},{w:1.2,r:.11,l:1},{w:2.5,r:.044,l:.5},{w:2.1,r:.058,l:.5,v:0},{w:1.75,r:.062,l:1},{w:1.35,r:.15,l:1},{w:5,r:.036,v:1},{w:6,r:.052,v:3},{w:7.5,r:.075,v:11},{w:9,r:.13,v:55},{w:9,r:.17,v:0},{w:1.05,r:.085,l:1},{w:1.1,r:.15,l:1}];
const isGold=k=>k>=FLOUR&&k<=ITEM;
/* the pans. cap: how much fits in, gold as well as sand, lip: how high the rim is, om: how quickly the water swings, rif: ridges that hold heavy things, kn: how well a knock settles, hold: how calm it stays */
const PANS=[
 {n:'A saucepan lid',t:'Borrowed.',c:0,cap:330,lip:0.62,om:7.4,rif:0,kn:1,hold:1},
 {n:'The pie tin',t:'Holds more gold. Smells of apple.',c:70,cap:420,lip:0.62,om:7.4,rif:0,kn:1,hold:1},
 {n:'The ridged pan',t:'Ridges on the right hold gold.',c:600,cap:480,lip:0.62,om:7.3,rif:1,kn:1,hold:1},
 {n:'The old cymbal',t:'One knock settles nearly everything.',c:4000,cap:540,lip:0.6,om:7.4,rif:0,kn:2.3,hold:1},
 {n:'The copper wok',t:'Deep. Big waves stay kind.',c:22000,cap:620,lip:0.62,om:7.2,rif:.4,kn:1.2,hold:1.05},
 {n:'The font',t:'From a church with a leak. Ridges, and very calm.',c:130000,cap:700,lip:0.61,om:7.1,rif:1,kn:1.6,hold:1.1}];
const SHOVELS=[
 {n:'A soup spoon',t:'It is a large spoon.',c:0,s:1,sp:1},
 {n:'The coal shovel',t:'Brings up more gold.',c:110,s:1.35,sp:1},
 {n:'The garden spade',t:'More again, and a wider safe part.',c:1100,s:1.75,sp:.9},
 {n:'The bread peel',t:'Long. Reaches cracks in the rock.',c:8000,s:2.3,sp:.85},
 {n:'The blue spade',t:'It hums when it is close to the rock.',c:48000,s:3.1,sp:.7}];
/* seven stretches of the river, going up. m: what gold is worth here, k: how many pans until the lost thing can turn up */
const PLACES=[
 {id:'ford',n:'Lower Ford',m:1,k:4,mix:{b:.07,g:0,f:0,c:0,p:.1},gold:15},
 {id:'bend',n:'Clay Bend',m:2.6,k:5,mix:{b:.08,g:.03,f:0,c:7,p:.08},gold:16},
 {id:'mill',n:'The Mill',m:7,k:5,mix:{b:.1,g:.04,f:0,c:1,p:.08},gold:17},
 {id:'fool',n:'Rich Reach',m:18,k:5,mix:{b:.09,g:.03,f:.2,c:1,p:.06},gold:18},
 {id:'night',n:'Lantern Pools',m:46,k:5,mix:{b:.12,g:.08,f:.05,c:1,p:.06},gold:19},
 {id:'snow',n:'Snowmelt Steps',m:115,k:5,mix:{b:.09,g:.05,f:.05,c:0,p:.08,i:4,fl:.6},gold:21},
 {id:'spring',n:'The Spring',m:200,k:1,mix:{b:.05,g:.1,f:0,c:0,p:.05},gold:24}];
const LOW=.7,SOFT=.65,DAMP=4.4,HOT=.45,RATE=.32,W0=4.5,W1=6,CAP=.25,EX=-.5,CX=12,CY=10,CELLS=CX*CY;
const cellOf=(x,y)=>clamp((x+1)*CX/2|0,0,CX-1)+CX*clamp((y+1)*CY/2|0,0,CY-1);
// a pan full of river. o: {place,pan,seed,rich,item,nug,odd,safe,rev}
const makePan=o=>{const R=rng(o.seed),P=PANS[o.pan],L=PLACES[o.place],M=L.mix,g=[];let n=Math.round(P.cap*(o.full||1));
 const put=(k,q={})=>{const a=R()*TAU,r=Math.sqrt(R())*.86;g.push({k,x:q.x??Math.cos(a)*r,y:q.y??Math.sin(a)*r,z:q.z??R()*7,vx:0,vy:0,a:R()*TAU,s:.85+R()*.3,c:R(),d:0,f:q.f||0,h:q.h||0,item:q.item})};
 const odd=o.odd||'';let gold=Math.round(L.gold*(o.rich||1)*P.cap/PANS[0].cap);
 for(let i=0;i<n;i++){const u=R();put(u<M.b?BLACK:u<M.b+M.g+(odd==='garnet'?.3:0)?GARNET:u<M.b+M.g+M.f+(odd==='garnet'?.3:0)?FOOL:odd==='shell'&&R()<.4?SHELL:R()<M.p?PEB:R()<.35?GRIT:SAND)}
 if(odd==='bright')gold=Math.round(gold*3.2);
 // gold lies low from the start when the shovel went deep
 const fl=M.fl||0;for(let i=0;i<gold;i++){const u=R(),k=u<.5?FLOUR:u<.88?FLAKE:PICK;put(k,k===FLOUR&&R()<fl?{f:1,z:9}:{z:R()*R()*7})}
 for(let i=0;i<(o.nug||0);i++)put(NUG,{z:1+R()*2});
 const cl=odd==='clay'?6:M.c>1?M.c-2+Math.floor(R()*4):M.c&&R()<.35?1:0;for(let i=0;i<cl;i++)put(CLAY,{h:2,z:6+R()});
 for(let i=0;i<(M.i?M.i-1+Math.floor(R()*3):0);i++)put(ICE,{h:2,z:9});
 if(o.item)put(ITEM,{item:o.item,z:.5,x:(R()-.5)*.9,y:(R()-.5)*.6});
 if(o.find)put(ITEM,{item:o.find,z:1,x:(R()-.5)*.9,y:(R()-.5)*.8});
 const p={o,g,R,t:0,tilt:0,aim:0,s:0,w:0,mud:o.safe?.6:.9,out:[],ev:[],lost:0,lostN:0,kn:0,wave:0,over:0,light0:0,light:0,gold0:0,safe:!!o.safe,frog:odd==='frog'?{x:.1,y:-.1,on:1,t:0}:null,calm:0,quiet:0,rev:!!o.rev};
 for(const q of g){if(KIND[q.k].l===1)p.light0++;if(isGold(q.k))p.gold0++}p.light=p.light0;layer(p,1);return p};
const CL=Array.from({length:CELLS},()=>[]);
const layer=(p,hard)=>{for(const c of CL)c.length=0;for(const q of p.g){if(q.f)continue;CL[cellOf(q.x,q.y)].push(q)}
 for(const c of CL){for(let i=1;i<c.length;i++){const q=c[i];let j=i-1;while(j>=0&&c[j].z>q.z){c[j+1]=c[j];j--}c[j+1]=q}const n=c.length;for(let i=0;i<n;i++){const q=c[i];q.z=hard?i:q.z+(i-q.z)*.25;q.d=n-1-i;q.n=n}}};
// one step of 1/60 of a second. p.aim is how far the hand has tipped the pan, from -1 to 1
const stepPan=p=>{const P=PANS[p.o.pan],dt=1/60,L=PLACES[p.o.place];p.t+=dt;const am=Math.sign(p.aim)*Math.pow(Math.abs(p.aim),SOFT);p.tilt+=clamp(am-p.tilt,-6*dt*(p.rr||1),6*dt*(p.rr||1));let push=0;
 // the water keeps step with the hand: it swings a little slower or quicker than it would by itself
 const da=p.aim-(p.la||0);p.la=p.aim;p.rt=(p.rt||0)+dt;if(da*(p.dir||0)<0&&Math.abs(p.aim-p.ra)>.12){p.amp=Math.abs(p.aim-p.ra)/2;p.half=p.rt;p.rt=0;p.ra=p.aim}if(da)p.dir=da;if(p.ra===undefined)p.ra=p.aim;if(p.rt>.45)p.half=0;p.rr=(p.rr||1)+((p.half?clamp(Math.PI/P.om/p.half*.97,LOW,2.6):1)-(p.rr||1))*dt*4;
 if(L.id==='mill'&&!p.rev){const u=p.t%4.4;push=u>3.3?Math.sin((u-3.3)/1.1*Math.PI)*15:0;p.mill=u;if(u>3.3&&u-dt<=3.3)p.ev.push({k:'mill'})}
 const om=P.om,damp=DAMP+Math.max(0,Math.abs(p.s)-.9)*7+p.kn*9;const wt_=dt*p.rr;p.w+=(-om*om*(p.s-p.tilt)-damp*p.w+push*(om/7))*wt_;p.s=clamp(p.s+p.w*wt_,-1.7,1.7);p.kn=Math.max(0,p.kn-dt*3.2);p.set=Math.max(0,(p.set||0)-dt/(2.4*P.kn));
 const quick=Math.max(1,p.rr),aw=Math.abs(p.w)/P.hold*(1+(quick-1)*HOT),env=p.env=Math.max(aw,(p.env||0)-dt*7),wild=clamp((env-W0)/W1)*(1-(p.set||0)*.75),D=.25+aw*.36,ex=mixn(1.15,.3,wild),sl=p.s*.42,ag=clamp(env/5,0,1.3);p.wild=wild;p.wave=Math.abs(p.s);
 p.mud=Math.max(0,p.mud-dt*(.02+aw*.026));
 layer(p);
 // heavy things sink between light ones while the pan is moving, and all at once after a knock
 const sink=(ag*(1-wild*.75)*2.6+p.kn*P.kn*9)*dt,stir=wild*2.2*dt;
 for(const c of CL)for(let i=c.length-1;i>0;i--){const a=c[i],b=c[i-1],dw=KIND[a.k].w-KIND[b.k].w,u=p.R();if(dw>0?u<sink*Math.min(2.4,.5+dw):u<stir){const z=a.z;a.z=b.z;b.z=z;c[i]=b;c[i-1]=a}}
 const lip=P.lip;let light=0;
 for(let i=p.g.length-1;i>=0;i--){const q=p.g[i],K=KIND[q.k];
  if(K.l===1)light++;let m=q.f?1.25:clamp(D-q.d*.8,0,1.6),wt=q.f?.9:p.rev?1.3:Math.pow(K.w,ex)*(q.k===ITEM||q.k===NUG?1.5:1);
  if(P.rif&&!p.rev&&!q.f&&K.w>2&&q.x>.12&&q.x<.86)m*=1-P.rif*.75*(1-wild);
  m/=wt;const tx=m*(p.w*.2+sl*1.15),r2=q.x*q.x+q.y*q.y,ty=m*(p.w*q.x*.09*(q.y>0?1:-1)+(p.R()-.5)*aw*.5)-q.y*m*.03;
  const k=Math.min(1,dt*13*quick);q.vx+=(tx-q.vx)*k;q.vy+=(ty-q.vy)*k;q.x+=q.vx*dt*2.3*quick;q.y+=q.vy*dt*2.3*quick;q.a+=q.vx*dt*3;
  // the bowl: what lies near the rim slides back a little. In the last pan the gold wants out, more and more
  if(p.rev){const b=dt*clamp((p.t-5)/8)*Math.min(1,aw)*.45;q.x+=q.x*b+Math.sign(q.x)*b*.1;q.y+=q.y*b*.3}else if(r2>.4&&!q.f){const b=dt*(.04+m*.14)*(r2-.4);q.x-=q.x*b;q.y-=q.y*b}
  const r=Math.sqrt(q.x*q.x+q.y*q.y),lim=.985-K.r*.5;if(r>lim){const side=q.x>0?1:-1,lev=p.s*side*(.45+.55*Math.abs(q.x)/r),need=(p.rev?lip*.55*clamp(1.4-p.t/15,.1):lip)+(q.f?-.12:0)+(K.w>3?.12*(1-wild):0)-(1-clamp(light/40))*.0,top=q.f||q.d<1.6+aw*.3;
   if(lev>need&&top&&m>.02&&p.R()<(Math.min(lev-need,CAP)+.05)*RATE*(isGold(q.k)&&!p.rev?1:P.cap/340)/(p.rev?.55:Math.pow(K.w,mixn(2.4,EX,wild)))&&!(p.safe&&isGold(q.k)&&!p.rev)&&!(q.k===CLAY&&0)){if(isGold(q.k)){p.lostN++;p.ev.push({k:'lost',q})}else p.over++;p.out.push(q);p.g[i]=p.g[p.g.length-1];p.g.pop();continue}
   const f=lim/r;q.x*=f;q.y*=f;if(q.vx*side>0)q.vx*=-.15}}
 p.light=light;p.calm=aw<.8?p.calm+dt:0;
 if(p.frog&&p.frog.on){p.frog.t+=dt;p.frog.x=clamp(p.frog.x+p.s*dt*.25,-.5,.5)}
 if(p.ev.length>60)p.ev.splice(0,p.ev.length-60)};
const knockPan=p=>{p.kn=1;p.set=1;p.ev.push({k:'knock'});for(let i=p.g.length-1;i>=0;i--){const q=p.g[i];if(q.f&&q.k!==ICE&&p.R()<.75){q.f=0;q.z=4;p.ev.push({k:'sunk',q})}
  if((q.k===CLAY||q.k===ICE)&&--q.h<=0){p.ev.push({k:'crack',q});p.g.splice(i,1);const n=q.k===CLAY?9:4;for(let j=0;j<n;j++){const u=p.R(),k=q.k===ICE?(j<1?FLAKE:SAND):j<2?(u<.3?PICK:FLAKE):u<.6?SAND:GRIT;p.g.push({k,x:clamp(q.x+(p.R()-.5)*.22,-.8,.8),y:clamp(q.y+(p.R()-.5)*.22,-.7,.7),z:6+p.R(),vx:0,vy:0,a:p.R()*TAU,s:.85+p.R()*.3,c:p.R(),d:0,f:0,h:0});if(isGold(k))p.gold0++;else p.light0++}}}
 if(p.frog&&p.frog.on){p.frog.on=0;p.ev.push({k:'hop'})}};
const cleanAt=p=>Math.max(5,p.light0*.05*(1+clamp((p.t-14)/12)*1.4));/* the last few grains never drag on */
const washed=p=>p.rev?!p.g.some(q=>isGold(q.k)):p.light<=cleanAt(p)&&p.mud<.12;
const worth=(p,list)=>{const m=PLACES[p.o.place].m*SHOVELS[p.o.shovel||0].s;let v=0;for(const q of list)if(KIND[q.k].v)v+=KIND[q.k].v;return Math.round(v*m)};
/* END SIM */

/* ---------- enamel: glossy cells of colour between thin wires */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const hexs={},hex=c=>typeof c!=='string'?c:hexs[c]||(hexs[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))),rgb=(c,a=1)=>{const h=hex(c);return`rgba(${h[0]|0},${h[1]|0},${h[2]|0},${a})`},mix=(a,b,t)=>{a=hex(a);b=hex(b);return[0,1,2].map(i=>a[i]+(b[i]-a[i])*t)},lit=(c,t)=>mix(c,t>0?'#fffbe8':'#06121f',Math.abs(t));
const COPPER={m:'#8a5a3c',h:'#c99a72',s:'#24140e'},GOLD={m:'#e0a52a',h:'#fff0a8',s:'#4a2808'};
// a path through points. o: open, st: straight
const way=(p,o,st)=>{const q=new Path2D(),n=p.length;if(st){p.forEach((a,i)=>i?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));if(!o)q.closePath();return q}
 if(o){q.moveTo(p[0][0],p[0][1]);for(let i=1;i<n-1;i++)q.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);q.lineTo(p[n-1][0],p[n-1][1]);return q}
 q.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const b=p[(i+1)%n];q.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+b[0])/2,(p[i][1]+b[1])/2)}q.closePath();return q};
const oval=(x,y,a,b=a,r=0)=>{const q=new Path2D();q.ellipse(x,y,a,b,r,0,TAU);return q};
let AUX=null,ink=null,METAL=COPPER;// ink: the canvas being painted on. AUX: a second one that gets the same wires in gold
const wire=(p,w=2)=>{wires(ink,[[p,w]],METAL);if(AUX)wires(AUX,[[p,w]],GOLD)};
const wires=(x,l,m)=>{x.lineJoin=x.lineCap='round';for(const[p,w]of l){x.lineWidth=w+1.6;x.strokeStyle=rgb(m.s,.55);x.stroke(p)}for(const[p,w]of l){x.lineWidth=w;x.strokeStyle=m.m;x.stroke(p)}x.save();x.translate(-.35,-.45);for(const[p,w]of l){x.lineWidth=w*.38;x.strokeStyle=m.h;x.stroke(p)}x.restore()};
// one cell. y0..y1 is where its colour runs from light to deep
const cell=(p,c,y0,y1,o={})=>{const x=ink,G=x.createLinearGradient(0,y0,0,y1);G.addColorStop(0,rgb(lit(c,o.a??.2)));G.addColorStop(.55,rgb(c));G.addColorStop(1,rgb(lit(c,o.b??-.22)));x.fillStyle=G;x.fill(p);if(AUX){AUX.globalCompositeOperation='destination-out';AUX.fill(p);AUX.globalCompositeOperation='source-over'}if(!o.flat){x.save();x.clip(p);const e=o.e||9;x.lineJoin='round';x.strokeStyle=rgb(lit(c,-.6),.16);x.lineWidth=e;x.stroke(p);x.lineWidth=e*.5;x.stroke(p);x.translate(1.2,2.2);x.strokeStyle='rgba(255,252,235,.22)';x.lineWidth=1.6;x.stroke(p);x.restore()}if(o.w!==0)wire(p,o.w||2)};
const spiral=(x,y,r,n=1.6,d=1,a0=0)=>{const p=[];for(let i=0;i<=18;i++){const t=i/18,a=a0+d*t*n*TAU,q=r*(1-t*.86);p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}return way(p,1)};

/* ---------- the pieces a place is made of */
let J=Math.random;const jit=(a,b)=>a+J()*(b-a);
const cloud=(x,y,w,c,h=w*.24)=>{const n=Math.max(3,Math.round(w/26)),p=new Path2D();p.moveTo(x-w/2,y);for(let i=0;i<n;i++){const a=x-w/2+w*i/n,b=x-w/2+w*(i+1)/n,k=h*(.42+Math.sin((i+.5)/n*Math.PI)*.62);p.bezierCurveTo(a-w*.02,y-k*1.5,b+w*.02,y-k*1.5,b,y-(i<n-1?h*.25:0))}p.quadraticCurveTo(x,y+h*.32,x-w/2,y);cell(p,c,y-h*1.2,y+h*.3,{w:1.7});for(let i=0;i<n;i++){const m=x-w/2+w*(i+.5)/n,k=h*(.42+Math.sin((i+.5)/n*Math.PI)*.62);wire(spiral(m,y-k*.62,Math.min(k*.36,w/n*.36),1.4,i%2?1:-1,i%2?Math.PI:0),1.2)}};
const ridge=(y,amp,f,ph,n=26)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return[-20+u*(W+40),y-amp*(.5+.5*Math.sin(u*f+ph))-amp*.35*Math.sin(u*f*2.7+ph*2)]});
const hill=(y,bot,amp,f,ph,c,o={})=>{f*=Math.max(1,W/620);const p=ridge(y,amp,f,ph);const q=way(p,1);q.lineTo(W+20,bot);q.lineTo(-20,bot);q.closePath();cell(q,c,y-amp*1.3,bot,{e:12,...o});const k=o.k??3;for(let i=1;i<=k;i++){const d=(bot-y+amp)*i/(k+1.2);wire(way(p.map((a,j)=>[a[0],a[1]+d+Math.sin(j*1.3+i)*3]),1),1.1)}if(o.dots)for(let i=0;i<W/34;i++){const a=p[Math.floor(J()*p.length)];const cx=a[0]+jit(-9,9),cy=a[1]+jit(14,(bot-y)*.8+14);if(cy<bot-4)cell(oval(cx,cy,3.6),o.dots[i%o.dots.length],cy-4,cy+4,{w:1,flat:1})}return p};
const tree=(x,y,s,c,kind=0)=>{cell(way([[x-3*s,y],[x-2*s,y-26*s],[x+2*s,y-26*s],[x+3*s,y]],0,1),'#6b3f2c',y-26*s,y,{w:1.4,e:3});if(kind===1){for(let i=0;i<3;i++){const b=y-14*s-i*15*s,w=(19-i*4.5)*s;cell(way([[x-w,b],[x,b-26*s],[x+w,b],[x+w*.5,b+3*s],[x,b+1*s],[x-w*.5,b+3*s]],0,1),lit(c,i*.09),b-24*s,b,{w:1.6,e:5})}}else if(kind===2){cell(way([[x-26*s,y-8*s],[x-30*s,y-42*s],[x-10*s,y-62*s],[x+14*s,y-60*s],[x+31*s,y-38*s],[x+27*s,y-6*s],[x+14*s,y-26*s],[x,y-14*s],[x-13*s,y-26*s]]),c,y-62*s,y,{w:1.7});for(let i=-2;i<=2;i++)wire(way([[x+i*5*s,y-54*s],[x+i*10*s,y-40*s],[x+i*11.5*s,y-20*s]],1),1.1)}
 else{for(const[a,b,r]of[[-12,-34,14],[12,-36,14],[0,-50,16],[0,-32,12]]){cell(oval(x+a*s,y+b*s,r*s),lit(c,b<-45?.1:0),y+(b-r)*s,y+(b+r)*s,{w:1.7,e:6});wire(spiral(x+a*s,y+b*s,r*s*.55,1.2,a<0?-1:1),1)}}};
const box=(x,y,w,h,c,o)=>cell(way([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],0,1),c,y,y+h,{e:5,w:1.7,...o});
const house=(x,y,s,wall,roof,o={})=>{const w=52*s,h=34*s;box(x-w/2,y-h,w,h,wall);cell(way([[x-w*.62,y-h],[x-w*.36,y-h-26*s],[x+w*.36,y-h-26*s],[x+w*.62,y-h]],0,1),roof,y-h-26*s,y-h,{w:1.8,e:5});for(let i=1;i<6;i++)wire(way([[x-w*.62+i*w*.207,y-h],[x-w*.36+i*w*.12,y-h-26*s]],1,1),1);box(x-6*s,y-20*s,12*s,20*s,o.door||'#9b3a2f');for(const d of[-18,18]){box(x+d*s-5*s,y-26*s,10*s,11*s,o.glow||'#f6d77c',{w:1.3})}if(o.chim)box(x+w*.2,y-h-34*s,8*s,14*s,'#a8574a')};
const flowers=(y0,y1,cs,n)=>{for(let i=0;i<n;i++){const x=J()*W,y=jit(y0,y1),s=jit(.8,1.3),c=cs[i%cs.length];wire(way([[x,y],[x+2,y+9*s]],1),1);for(let k=0;k<5;k++){const a=k/5*TAU;cell(oval(x+Math.cos(a)*3.4*s,y+Math.sin(a)*3.4*s,2.5*s),c,y-6,y+6,{w:.7,flat:1})}cell(oval(x,y,1.9*s),'#f6d77c',y-2,y+2,{w:.7,flat:1})}};
// rows of water, every row a chain of curling waves
const water=(y0,c)=>{const x=ink;x.fillStyle=rgb(c[0]);x.fillRect(-5,y0,W+10,H-y0+5);let y=y0,i=0;while(y<H+30){const h=15+(y-y0)*.075,n=Math.ceil(W/(h*5.4))+1,o=J()*h*5,p=new Path2D();p.moveTo(-30,y+h*1.6);p.lineTo(-30,y);for(let k=-1;k<=n;k++){const a=k*h*5.4+o-h*5.4;p.bezierCurveTo(a+h*1.6,y-h*.42,a+h*3.4,y-h*.42,a+h*4.3,y+h*.2);p.quadraticCurveTo(a+h*4.9,y+h*.34,a+h*5.4,y)}p.lineTo(W+40,y+h*1.6);p.closePath();cell(p,c[i%c.length],y-h*.3,y+h*1.5,{w:0,e:6});wire(p,Math.min(2,.8+h*.035));for(let k=-1;k<=n;k++)if(J()<.5){const a=k*h*5.4+o-h*5.4;wire(way([[a+h*1.1,y+h*.5],[a+h*2.4,y+h*.22],[a+h*3.7,y+h*.56]],1),1)}y+=h;i++}};
const sun=(x,y,r,c,d)=>{for(let i=0;i<12;i++){const a=i/12*TAU,b=a+TAU/12;cell(way([[x+Math.cos(a)*r*1.12,y+Math.sin(a)*r*1.12],[x+Math.cos((a+b)/2)*r*1.62,y+Math.sin((a+b)/2)*r*1.62],[x+Math.cos(b)*r*1.12,y+Math.sin(b)*r*1.12]],0,1),d,y-r*1.6,y+r*1.6,{w:1.4,e:4})}cell(oval(x,y,r),c,y-r,y+r,{w:2});wire(spiral(x,y,r*.62,1.7),1.2)};
const stone=(x,y,a,b,c)=>{const p=[],n=8;for(let i=0;i<n;i++){const u=i/n*TAU;p.push([x+Math.cos(u)*a*jit(.95,1.2),y+Math.sin(u)*b*jit(.95,1.2)])}cell(way(p),c,y-b,y+b,{w:1.7})};

/* ---------- the seven places. L: where things are. Each returns the middle of what its person owns */
const PAL=[
 {sky:['#8fd0d8','#b9e2d6'],cl:'#f4efdc',hl:['#7fb79a','#4f9f7c','#2f8468'],w:['#1f8f9c','#2aa3aa','#1b7f93'],sand:['#e2b878','#c98f5a','#f0d9a6','#b87848'],bank:'#4f9f58'},
 {sky:['#f0b98c','#f6dcae'],cl:'#fff1dc',hl:['#c98a62','#b56a4a','#8f4f3c'],w:['#2b8a86','#3a9d90','#227a7c'],sand:['#d9825a','#b85f42','#edb58c','#9a4c38'],bank:'#a9643f'},
 {sky:['#a9cbe8','#dbe8ec'],cl:'#ffffff',hl:['#9dbb6c','#d9b44a','#7a9a48'],w:['#2470a4','#2f86b8','#1d6192'],sand:['#d8c08a','#b89a62','#f0e2b8','#8f7a52'],bank:'#7a9a48'},
 {sky:['#c8b2e0','#f3cfd8'],cl:'#fbe9f0',hl:['#a884b8','#7f63a4','#5c4a8a'],w:['#3a5fae','#4a78c0','#30509c'],sand:['#b89ac0','#9a78a8','#dcc6e0','#6f5688'],bank:'#6f5aa0'},
 {sky:['#14224e','#26407a'],cl:'#3b5794',hl:['#1c3a5e','#17405a','#123448'],w:['#123c5e','#184a70','#0f3252'],sand:['#6f86a8','#54698c','#93a8c4','#3e5070'],bank:'#1c4a50'},
 {sky:['#bfe0ec','#eef6f6'],cl:'#ffffff',hl:['#dfeef4','#a8cddc','#6fa6c0'],w:['#3fa7c4','#5cbcd2','#3296b6'],sand:['#c8d8dc','#a4bcc6','#eef4f2','#7d9aa8'],bank:'#7fb0b8'},
 {sky:['#f7c9a0','#fbe7c0'],cl:'#fff6e2',hl:['#6fae8a','#3f8f78','#27735f'],w:['#1f9c94','#33b3a4','#188a88'],sand:['#e8c88a','#d0a464','#f8e6b8','#b4844c'],bank:'#3f8f58'}];
const SCENE=[
 // Lower Ford: a cottage, washing on a line
 L=>{const{y,s,mx,k}=L;hill(y-54*k,y,30*k,7,.4,PAL[0].hl[0],{k:2});hill(y-24*k,y+6,26*k,5,2.2,PAL[0].hl[1],{dots:['#f4efdc','#e8705a']});tree(mx+70*s,y-6,1.05*s,'#3f9a5c');tree(mx+108*s,y+2,.8*s,'#58ab5a');house(mx,y-4,1.25*s,'#f3e4c4','#c9503c',{chim:1,door:'#2f7f8c'});if(W>700){tree(mx+250*s,y-4,1.1*s,'#3f9a5c');tree(mx-310*s,y,1.2*s,'#58ab5a');house(mx-430*s,y-10,.9*s,'#f0d0b0','#4f7fa8')}const x0=mx-104*s;wire(way([[x0,y+2],[x0,y-40*s]],1,1),2.2);wire(way([[x0,y-38*s],[x0+30*s,y-32*s],[mx-32*s,y-38*s]],1),1.2);['#e8705a','#f4efdc','#4f9fc0'].forEach((c,i)=>box(x0+(7+i*19)*s,y-34*s,14*s,17*s,c,{w:1.3}));hill(y+4,y+20,8*k,9,1,'#3f8f58',{k:0})},
 // Clay Bend: a kiln like a beehive, pots
 L=>{const{y,s,mx,k}=L;hill(y-50*k,y,44*k,6,1.4,PAL[1].hl[0],{k:4});hill(y-20*k,y+6,26*k,4.4,3.4,PAL[1].hl[1],{k:3});tree(mx-96*s,y+2,1*s,'#7f9a4a',1);tree(mx-124*s,y+4,.8*s,'#6d8a48',1);const w=44*s;cell(way([[mx-w,y+2],[mx-w*.96,y-44*s],[mx-w*.5,y-78*s],[mx-7*s,y-90*s],[mx+7*s,y-90*s],[mx+w*.5,y-78*s],[mx+w*.96,y-44*s],[mx+w,y+2]]),'#c4694a',y-90*s,y,{w:2});for(let i=1;i<5;i++)wire(way([[mx-w*(1-i*.07),y-i*16*s],[mx,y-i*16*s+6*s],[mx+w*(1-i*.07),y-i*16*s]],1),1.1);cell(way([[mx-13*s,y+2],[mx-13*s,y-22*s],[mx,y-34*s],[mx+13*s,y-22*s],[mx+13*s,y+2]]),'#f2a03c',y-34*s,y,{w:1.8});box(mx-7*s,y-102*s,14*s,14*s,'#9a4c38');for(const[a,b,c]of[[66,1,'#2f8f96'],[88,.8,'#f0d9a6'],[106,1.15,'#d6533f']]){const x=mx+a*s,q=b*s;cell(way([[x-6*q,y+4],[x-13*q,y-10*q],[x-6*q,y-22*q],[x-7*q,y-27*q],[x+7*q,y-27*q],[x+6*q,y-22*q],[x+13*q,y-10*q],[x+6*q,y+4]]),c,y-27*q,y,{w:1.7,e:5});wire(way([[x-11*q,y-13*q],[x,y-9*q],[x+11*q,y-13*q]],1),1)}if(W>700){tree(mx+230*s,y,1.2*s,'#7f9a4a',1);tree(mx-330*s,y+3,1.3*s,'#6d8a48',1);tree(mx-370*s,y+3,1*s,'#7f9a4a',1)}hill(y+4,y+20,8*k,8,2,'#a9643f',{k:0})},
 // The Mill. The wheel itself turns, so it is drawn each time
 L=>{const{y,s,mx,k}=L;hill(y-46*k,y,24*k,5,1,PAL[2].hl[0],{k:3,dots:['#f6d77c']});hill(y-20*k,y+6,18*k,6.4,3,PAL[2].hl[1],{k:5});tree(mx+100*s,y,.95*s,'#5f9a4a');const w=38*s;cell(way([[mx-w*.8,y+2],[mx-w*.62,y-70*s],[mx+w*.62,y-70*s],[mx+w*.8,y+2]],0,1),'#f1ead6',y-70*s,y,{w:2});for(let i=0;i<4;i++)wire(way([[mx-w*(.76-i*.04),y-14*s-i*15*s],[mx+w*(.76-i*.04),y-14*s-i*15*s]],1,1),1);cell(way([[mx-w*.8,y-68*s],[mx-w*.36,y-96*s],[mx,y-108*s],[mx+w*.36,y-96*s],[mx+w*.8,y-68*s]]),'#2f6fa4',y-108*s,y-68*s,{w:2});box(mx+4*s,y-22*s,13*s,24*s,'#b8432f');box(mx-9*s,y-56*s,14*s,14*s,'#f6d77c',{w:1.4});wire(way([[mx,y-104*s],[mx,y-124*s]],1,1),2.2);if(W>700){house(mx-340*s,y,.9*s,'#f1ead6','#b8432f');tree(mx-400*s,y,1*s,'#5f9a4a');tree(mx+260*s,y+2,1.2*s,'#5f9a4a')}hill(y+4,y+20,8*k,7,0,'#6f9446',{k:0})},
 // Rich Reach: a tower covered in cubes that glitter
 L=>{const{y,s,mx,k}=L;hill(y-50*k,y,50*k,8,.2,PAL[3].hl[0],{k:3});hill(y-22*k,y+6,26*k,5,2.6,PAL[3].hl[1],{k:2});for(const[a,h,w]of[[-26,66,24],[26,58,22],[0,98,30]]){const x=mx+a*s;box(x-w*s/2,y-h*s,w*s,h*s+2,'#d8c8e4');cell(way([[x-w*.66*s,y-h*s],[x,y-(h+34)*s],[x+w*.66*s,y-h*s]],0,1),'#c7427a',y-(h+34)*s,y-h*s,{w:1.9,e:5});box(x-4*s,y-h*s+12*s,8*s,13*s,'#5c4a8a',{w:1.3})}box(mx-7*s,y-20*s,14*s,22*s,'#5c4a8a');for(let i=0;i<16;i++){const a=(i<8?-1:1)*(52+(i%8)*9)*s+mx,h=(8+J()*12)*s;box(a,y-h+4,9*s,h,i%3?'#ece08a':'#d6c860',{w:1.4,e:3})}if(W>700)for(let i=0;i<14;i++){const h=(12+J()*26)*s;box(mx-(300+i*13)*s,y-h+4,12*s,h,i%3?'#ece08a':'#d6c860',{w:1.5,e:3})}hill(y+4,y+20,8*k,6,1,'#6a56a0',{k:0})},
 // Lantern Pools: willows and lamps at night
 L=>{const{y,s,mx,k}=L;hill(y-46*k,y,30*k,6,.8,PAL[4].hl[0],{k:2});hill(y-18*k,y+6,20*k,5,3,PAL[4].hl[1],{k:1});tree(mx-6*s,y+4,1.7*s,'#2c7a66',2);tree(mx+92*s,y+4,1.15*s,'#256a5e',2);for(const a of W>700?[-150,-86,50,150,240,-330,-430]:[-86,50]){const x=mx+a*s;wire(way([[x,y+6],[x,y-40*s],[x+9*s,y-46*s],[x+14*s,y-40*s]],1),2.4);cell(oval(x+14*s,y-31*s,7*s,9*s),'#ffc95a',y-40*s,y-22*s,{w:1.7,flat:1});cell(oval(x+14*s,y-31*s,3*s,5*s),'#fff3c0',y-40*s,y-22*s,{w:0,flat:1})}if(W>700)tree(mx-280*s,y+4,1.8*s,'#2c7a66',2);hill(y+4,y+20,8*k,9,2,'#1d4f4c',{k:0});for(let i=0;i<W/46;i++){const x=J()*W,h=jit(16,32);wire(way([[x,y+16],[x+3,y+16-h]],1),1.5);cell(oval(x+3,y+12-h,2.4,6),'#8a5a3c',y-h,y+18-h,{w:1,flat:1})}},
 // Snowmelt Steps: peaks, falls, a clock in a hut
 L=>{const{y,s,mx,k}=L;const pk=(x,w,h)=>{cell(way([[x-w,y+4],[x-w*.4,y-h*.62],[x,y-h],[x+w*.36,y-h*.58],[x+w,y+4]],0,1),'#7fb0c8',y-h,y,{w:2,e:12});cell(way([[x-w*.4,y-h*.62],[x,y-h],[x+w*.36,y-h*.58],[x+w*.16,y-h*.66],[x,y-h*.5],[x-w*.18,y-h*.68]],0,1),'#fbfdfb',y-h,y-h*.5,{w:1.8});wire(way([[x,y-h*.5],[x+w*.08,y-h*.2],[x-w*.02,y]],1),1.2)};const n=Math.max(3,Math.round(W/170));for(let i=0;i<n;i++)pk(W*(i+.5)/n+jit(-20,20),jit(84,110)*k,jit(96,150)*k);hill(y-14*k,y+6,20*k,5,1,PAL[5].hl[1],{k:2});for(const a of W>700?[-150,-190,240]:[-112])for(let i=0;i<4;i++)box(mx+(a+i*3)*s,y-(62-i*17)*s,(20+i*5)*s,18*s,i%2?'#dff2f6':'#8fd0e0',{w:1.4,e:4});house(mx,y+2,1.2*s,'#c98a5a','#f4f8f6',{door:'#2f5f8c'});cell(oval(mx,y-54*s,11*s),'#fbf6e6',y-65*s,y-43*s,{w:2});tree(mx+66*s,y+3,1*s,'#3f8a86',1);tree(mx+92*s,y+5,.75*s,'#4f9a92',1);hill(y+4,y+20,8*k,7,1.4,'#dff0f2',{k:0})},
 // The Spring: one great tree, water coming out between its roots
 L=>{const{y,s,mx,k}=L;hill(y-46*k,y,36*k,6,2,PAL[6].hl[0],{k:3});hill(y-18*k,y+6,20*k,5,.6,PAL[6].hl[1],{dots:['#f4efdc','#e8705a','#f6d77c'],k:2});const x=mx-(W>700?170:96)*s;cell(way([[x-40*s,y+10],[x-20*s,y-16*s],[x-17*s,y-60*s],[x-34*s,y-92*s],[x,y-84*s],[x+34*s,y-92*s],[x+17*s,y-60*s],[x+20*s,y-16*s],[x+40*s,y+10],[x+12*s,y],[x,y-12*s],[x-12*s,y]]),'#8a5a44',y-92*s,y,{w:2});for(const[a,b,r]of[[-46,-96,27],[46,-98,27],[-22,-122,30],[24,-124,30],[0,-98,26]]){cell(oval(x+a*s,y+b*s,r*s),b<-110?'#58ab6a':'#3f9a62',y+(b-r)*s,y+(b+r)*s,{w:1.9});wire(spiral(x+a*s,y+b*s,r*s*.6,1.5,a<0?1:-1),1.2)}if(W>700){tree(mx+260*s,y+2,1.3*s,'#3f9a62');tree(mx+330*s,y+4,1*s,'#58ab6a');tree(mx-430*s,y+4,1.2*s,'#58ab6a')}hill(y+4,y+20,8*k,8,2.4,'#3f8f58',{k:0})}];
// bakes one place: enamel with copper wires, and the same wires in gold on their own
const bakePlace=(i,dp)=>{const q=Math.min(dp,2),c=canvas(W*q,H*q),x=c.getContext('2d'),P=PAL[i],y=RY,L={y:y-10,s:clamp((RY-it)/210,.6,1.5),k:clamp((RY-it)/230,.5,1.5),mx:LX};x.scale(q,q);J=rng(i*91+5);ink=x;const au=canvas(W*q,H*q),z=au.getContext('2d');z.scale(q,q);AUX=z;
 x.fillStyle=P.sky[1];x.fillRect(0,0,W,H);const top=way([[-20,-20],[W+20,-20],[W+20,y],[-20,y]],0,1);cell(top,P.sky[0],0,y,{w:0,a:0,b:i===4?.12:.45,flat:1});
 for(let b=0;b<3;b++){const yy=it+(y-it)*(.16+b*.2);wire(way(Array.from({length:14},(_,j)=>[-20+j*(W+40)/13,yy+Math.sin(j*1.1+b*2+i)*7]),1),.9)}
 const sx=W*(W>700?.24:.24),sy=it+(y-it)*.3,r=clamp((y-it)*.095,13,40);if(i===4){cell(oval(sx,sy,r*1.3),'#f3ecd0',sy-r,sy+r*1.3,{w:2});cell(oval(sx+r*.45,sy-r*.2,r),'#2a4480',sy-r,sy+r,{w:1.5});for(let k=0;k<W/22;k++){const a=J()*W,b=jit(it*.4,y-90),z=jit(1.2,2.6);cell(oval(a,b,z),'#f8edc0',b-z,b+z,{w:.8,flat:1})}}else sun(sx,sy,r,i===6?'#f29a4a':'#f7c95a',i===1?'#f3e0a8':'#f6dca0');
 const n=Math.max(3,Math.round(W/150));for(let k=0;k<n;k++)cloud(W*(k+.5)/n+jit(-30,30),it+(y-it)*jit(.2,.56),jit(70,130)*L.k*1.1,k%2?P.cl:lit(P.cl,i===4?.12:-.08));
 SCENE[i](L);water(y+6,P.w);
 // stones along the water's edge
 for(let k=0;k<W/70;k++){const a=J()*W;stone(a,y+jit(9,15),jit(6,15),jit(4,7),['#8f9aa0','#b9a68c','#6f7f8c'][k%3])}
 // little pits and a sheen, as fired glass has
 for(let k=0;k<W*H/900;k++){x.fillStyle=k%3?'rgba(10,20,30,.10)':'rgba(255,255,245,.16)';x.beginPath();x.arc(J()*W,J()*H,J()*.9+.3,0,TAU);x.fill()}const G=x.createLinearGradient(0,0,W,H);G.addColorStop(.1,'rgba(255,255,245,0)');G.addColorStop(.3,'rgba(255,255,245,.09)');G.addColorStop(.42,'rgba(255,255,245,0)');G.addColorStop(.7,'rgba(255,255,245,.05)');G.addColorStop(.8,'rgba(255,255,245,0)');x.fillStyle=G;x.fillRect(0,0,W,H);
 AUX=null;
 // only what belongs to the person here, for after they have it back
 const own=canvas(W*q,H*q),v=own.getContext('2d');v.drawImage(au,0,0);v.globalCompositeOperation='destination-in';v.scale(q,q);const R=v.createRadialGradient(LX,y-50*L.s,50*L.s,LX,y-50*L.s,125*L.s);R.addColorStop(0,'#000');R.addColorStop(1,'rgba(0,0,0,0)');v.fillStyle=R;v.fillRect(0,0,W,H);
 return{c,au,own,L}};

/* ---------- the pans, seen from above. 1 is the radius of the inside */
const PANLOOK=[{in:'#24566e',rim:'#f3eee0',edge:'#2f6fa4'},{in:'#3a4a60',rim:'#b9c6cc',edge:'#7d8f9c'},{in:'#17564a',rim:'#3aa07c',edge:'#1f6f58'},{in:'#3c2c40',rim:'#b8863c',edge:'#7a5426'},{in:'#43242a',rim:'#c9683f',edge:'#8a3f28'},{in:'#1f3f7a',rim:'#e6e2da',edge:'#a8a49c'}];
const bakePan=(i,R,dp)=>{const S=R*2.7,c=canvas(S*dp,S*dp),x=c.getContext('2d'),L=PANLOOK[i];x.scale(dp,dp);x.translate(S/2,S/2);ink=x;METAL=i===3?GOLD:{m:'#a8764e',h:'#e8c49c',s:'#24140e'};
 x.fillStyle='rgba(4,20,30,.28)';x.beginPath();x.ellipse(R*.03,R*.12,R*1.17,R*1.14,0,0,TAU);x.fill();
 if(i===0||i===4){for(const d of i?[-1]:[]){cell(way([[d*R*1.02,-R*.09],[d*R*1.32,-R*.07],[d*R*1.33,R*.07],[d*R*1.02,R*.09]],0,1),'#8a5a3c',-R*.1,R*.1,{w:2})}}
 if(i===5){const p=[];for(let k=0;k<8;k++){const a=(k+.5)/8*TAU;p.push([Math.cos(a)*R*1.24,Math.sin(a)*R*1.24])}cell(way(p,0,1),L.rim,-R*1.2,R*1.2,{w:2.4,e:14});for(let k=0;k<8;k++){const a=k/8*TAU;cell(oval(Math.cos(a)*R*1.08,Math.sin(a)*R*1.08,R*.035),'#2f6fa4',-R,R,{w:1.4,flat:1})}}
 else if(i===1){const p=[];for(let k=0;k<72;k++){const a=k/72*TAU,r=R*(k%2?1.09:1.16);p.push([Math.cos(a)*r,Math.sin(a)*r])}cell(way(p),L.rim,-R*1.1,R*1.1,{w:2,e:10})}
 else{cell(oval(0,0,R*1.13),L.rim,-R*1.1,R*1.1,{w:2.4,e:10});if(i===0)cell(oval(0,0,R*1.06),L.edge,-R,R,{w:1.4});if(i===2)for(let k=0;k<24;k++){const a=k/24*TAU;cell(oval(Math.cos(a)*R*1.07,Math.sin(a)*R*1.07,R*.026),'#f0d9a6',-R,R,{w:1.2,flat:1})}if(i===4){wire(oval(0,0,R*1.07),1.4)}}
 const G=x.createRadialGradient(-R*.15,-R*.2,R*.1,0,0,R);G.addColorStop(0,rgb(lit(L.in,.16)));G.addColorStop(.7,rgb(L.in));G.addColorStop(1,rgb(lit(L.in,-.45)));x.fillStyle=G;x.beginPath();x.arc(0,0,R,0,TAU);x.fill();wire(oval(0,0,R),2.2);
 if(i===3)for(let k=1;k<8;k++){x.strokeStyle='rgba(232,180,110,.3)';x.lineWidth=1.3;x.beginPath();x.arc(0,0,R*k/8,0,TAU);x.stroke()}else{wire(oval(0,0,R*.62),1.2);if(i!==2&&i!==5)for(let k=0;k<6;k++){const a=k/6*TAU;wire(spiral(Math.cos(a)*R*.34,Math.sin(a)*R*.34,R*.13,1.4,1,a),1)}}
 if(PANS[i].rif){const n=PANS[i].rif<1?2:4;for(let k=0;k<n;k++){const r=R*(.36+k*.16),q=new Path2D();q.arc(-R*.12,0,r,-.95,.95);x.lineWidth=R*.05;x.lineCap='round';x.strokeStyle=rgb(lit(L.in,-.5),.8);x.stroke(q);wire(q,2.4)}}
 METAL=COPPER;return{c,S}};
/* ---------- grains: beads of glass, sprites for each kind */
let BEADS={},SHEET=null,SX=0,SY=0,SR=0;/* all of them on one sheet, so that hundreds go out in one go */const bead=(k,v,pl)=>{const id=k*100+v*10+pl;if(BEADS[id])return BEADS[id];const S=clamp(Math.ceil(2.8*KIND[k].r*R*dpr),16,128),c=canvas(S,S),x=c.getContext('2d'),r=26;x.scale(S/64,S/64);x.translate(32,32);J=rng(id*7+3);let col,m=['#5a3a28','#8a5a3c'];const P=PAL[pl];
 const ball=(p,co)=>{const G=x.createRadialGradient(-9,-11,3,0,0,r*1.15);G.addColorStop(0,rgb(lit(co,.5)));G.addColorStop(.45,rgb(co));G.addColorStop(1,rgb(lit(co,-.42)));x.fillStyle=G;x.fill(p);x.lineWidth=4;x.strokeStyle=rgb(lit(co,-.6),.85);x.stroke(p);x.lineWidth=1.6;x.strokeStyle=rgb(lit(co,.12),.8);x.stroke(p)};
 const lump=(n,j)=>way(Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=r*(1+j*(J()-.6));return[Math.cos(a)*q*1.12,Math.sin(a)*q*1.02]}));
 if(k===SAND)ball(lump(7,.3),P.sand[v%4]);else if(k===GRIT)ball(lump(6,.4),mix(P.sand[v%4],['#6f7a80','#8f6a50'][v%2],.55));else if(k===PEB){const co=['#8fb0a4','#c9a0a0','#a8aeb8','#d8cfc0'][v%4],p=lump(9,.22);ball(p,co);x.save();x.clip(p);x.lineWidth=4;x.strokeStyle=rgb(lit(co,.55),.8);x.stroke(way([[-34,-4],[-6,6],[10,-8],[34,2]],1));x.restore()}
 else if(k===BLACK)ball(lump(6,.3),['#1c1c26','#2a2430','#15202c'][v%3]);else if(k===GARNET){ball(lump(6,.1),'#b3163c');x.fillStyle='rgba(255,190,190,.85)';x.beginPath();x.ellipse(-8,-9,6,4,-.6,0,TAU);x.fill()}
 else if(k===FOOL){const p=way([[-22,-22],[22,-22],[22,22],[-22,22]],0,1);const G=x.createLinearGradient(-22,-22,22,22);G.addColorStop(0,'#fffde0');G.addColorStop(.5,'#e6e08c');G.addColorStop(.51,'#bdb45a');G.addColorStop(1,'#d8d080');x.fillStyle=G;x.fill(p);x.lineWidth=4;x.strokeStyle='#5f5a2c';x.stroke(p);x.lineWidth=2;x.strokeStyle='#fffff0';x.stroke(way([[-17,16],[-17,-17],[16,-17]],1,1))}
 else if(k===CLAY){const p=lump(10,.24);ball(p,mix(P.bank,'#8a5a48',.6));x.save();x.clip(p);x.fillStyle='rgba(60,30,24,.35)';for(let i=0;i<9;i++){x.beginPath();x.arc((J()-.5)*46,(J()-.5)*46,2+J()*3,0,TAU);x.fill()}x.fillStyle='#ffd45a';for(let i=0;i<3;i++){x.beginPath();x.arc((J()-.5)*34,(J()-.5)*34,2.4,0,TAU);x.fill()}if(v)x.lineWidth=3,x.strokeStyle='#2c1610',x.stroke(way([[-28,-10],[-8,-4],[-2,10],[12,4],[28,16]],1,1));x.restore()}
 else if(k===ICE){const p=way([[-26,-14],[-6,-27],[22,-20],[28,6],[10,27],[-20,20]],0,1);x.fillStyle='rgba(205,238,248,.82)';x.fill(p);x.lineWidth=3;x.strokeStyle='#ffffff';x.stroke(p);x.lineWidth=2;x.stroke(way([[-6,-27],[2,-2],[28,6]],1,1));x.stroke(way([[2,-2],[-20,20]],1,1));if(v){x.strokeStyle='#4f8fb0';x.lineWidth=2.4;x.stroke(way([[-24,-4],[-6,2],[4,16],[14,8]],1,1))}}
 else if(k===SHELL){const p=new Path2D();p.moveTo(0,22);p.bezierCurveTo(-34,10,-26,-24,0,-24);p.bezierCurveTo(26,-24,34,10,0,22);ball(p,['#f4c8b8','#f6e6cc','#d8b8d8'][v%3]);x.lineWidth=2;x.strokeStyle='rgba(120,60,60,.5)';for(let i=-2;i<=2;i++)x.stroke(way([[0,20],[i*5,0],[i*8,-18]],1))}
 else{const p=k===FLOUR?lump(5,.35):k===FLAKE?lump(6,.55):lump(8,.42),G=x.createRadialGradient(-10,-12,2,0,0,r*1.2);G.addColorStop(0,'#fffbd8');G.addColorStop(.35,'#ffd24a');G.addColorStop(.75,'#e8951a');G.addColorStop(1,'#a85c0c');x.fillStyle=G;x.fill(p);x.lineWidth=4;x.strokeStyle='#6a3206';x.stroke(p);x.lineWidth=2;x.strokeStyle='rgba(255,246,190,.95)';x.save();x.clip(p);x.translate(3,4);x.stroke(p);x.restore();if(k>=PICK){x.fillStyle='rgba(255,252,225,.9)';x.beginPath();x.ellipse(-9,-10,6,3.4,-.6,0,TAU);x.fill();x.fillStyle='rgba(140,74,8,.5)';x.beginPath();x.ellipse(9,8,5,3,.5,0,TAU);x.fill()}}
 if(!SHEET||SY+S+2>1024&&SX+S+2>1024){SHEET=canvas(1024,1024);SX=SY=SR=0}if(SX+S+2>1024){SX=0;SY+=SR+2;SR=0}if(SY+S>1024){SHEET=canvas(1024,1024);SX=SY=SR=0}SHEET.getContext('2d').drawImage(c,SX,SY);const o={c:SHEET,x:SX,y:SY,S};SX+=S+2;SR=Math.max(SR,S);return BEADS[id]=o};
const bd=(x,b,a,o,s)=>x.drawImage(b.c,b.x,b.y,b.S,b.S,a,o,s,s);
let GLOW=null,PUFF=null,STAR=null;const soft=(c0,c1)=>{const c=canvas(64,64),x=c.getContext('2d'),G=x.createRadialGradient(32,32,2,32,32,32);G.addColorStop(0,c0);G.addColorStop(1,c1);x.fillStyle=G;x.fillRect(0,0,64,64);return c};
const starry=()=>{const c=canvas(48,48),x=c.getContext('2d');x.translate(24,24);x.fillStyle='#fffbe0';for(let i=0;i<2;i++){x.rotate(i*Math.PI/4);const a=i?9:22;x.beginPath();for(let k=0;k<8;k++){const r=k%2?3:a,u=k/8*TAU;x.lineTo(Math.cos(u)*r,Math.sin(u)*r)}x.fill()}return c};

/* ---------- what was lost. d draws it 100 wide, in gold cells */
const au=(p,c='#f2b632',o={})=>cell(p,c,-40,40,{w:3,e:9,a:.45,...o});
const FINDS={
 ring:{n:'A wedding ring',d:()=>{au(oval(0,8,34));ink.globalCompositeOperation='destination-out';ink.fill(oval(0,8,21));ink.globalCompositeOperation='source-over';wire(oval(0,8,21),3);au(way([[-12,-26],[0,-42],[12,-26],[0,-16]],0,1),'#6fd0dc')}},
 tooth:{n:'A gold tooth',d:()=>au(way([[-26,-30],[0,-20],[26,-30],[30,0],[18,38],[8,8],[-8,8],[-18,38],[-30,0]]))},
 tail:{n:'A weathercock\'s tail',d:()=>{for(let i=0;i<5;i++){const a=-1.9+i*.42;au(way([[-26,26],[-26+Math.cos(a-.2)*44,26+Math.sin(a-.2)*44],[-26+Math.cos(a)*74,26+Math.sin(a)*74],[-26+Math.cos(a+.2)*44,26+Math.sin(a+.2)*44]]),i%2?'#f7d05a':'#e89a2a')}}},
 coin:{n:'The one real coin',d:()=>{au(oval(0,0,36));wire(oval(0,0,27),2);au(way([[-14,14],[-18,-10],[-7,0],[0,-16],[7,0],[18,-10],[14,14]],0,1),'#fff0a8')}},
 fork:{n:'A tuning fork',d:()=>{au(way([[-20,-42],[-10,-42],[-9,-6],[9,-6],[10,-42],[20,-42],[19,6],[5,12],[5,40],[-5,40],[-5,12],[-19,6]],0,1))}},
 hand:{n:'The minute hand',d:()=>{au(way([[-5,24],[-3,-22],[0,-46],[3,-22],[5,24]],0,1));au(oval(0,28,13));au(oval(0,-14,8,11),'#fff0a8')}},
 foot:{n:'A foot with claws',b:1,t:'The foot of something large. It has been standing in the wet.',d:()=>{au(way([[-12,-42],[14,-42],[10,-8],[26,16],[30,30],[-30,30],[-20,10],[-16,-14]]));for(const a of[-20,0,20])au(way([[a-9,34],[a-6,18],[a+6,18],[a+9,34]]),'#fff0a8')}},
 hot:{n:'A tap that says H',b:1,t:'H for Hot. Hot what?',d:()=>tap('#e8553c')},
 dish:{n:'A soap dish',b:1,t:'Still a little soap in it. Lavender.',d:()=>{au(way([[-42,-4],[42,-4],[30,24],[-30,24]]));au(way([[-22,-6],[-20,-22],[20,-22],[22,-6]]),'#cfa6e8')}},
 chain:{n:'A long thin chain',b:1,t:'For something that must not float away. Or drain away.',d:()=>{for(let i=0;i<7;i++){const u=i/6;au(oval(-34+u*68,-20+Math.sin(u*5)*22+u*10,8,6,u*4),i%2?'#fff0a8':'#f2b632',{w:2.4,e:4})}}},
 duck:{n:'A bath duck, in gold',b:1,t:'It sinks. Somebody had more money than sense.',d:()=>{au(way([[-38,6],[-30,-10],[-6,-4],[-2,-20],[14,-38],[32,-26],[28,-8],[36,8],[24,30],[-20,30]]));au(way([[30,-28],[46,-20],[30,-14]],0,1),'#e8553c');ink.fillStyle='#24140e';ink.fill(oval(17,-24,3.4));wire(spiral(-4,12,11,1.2),2)}},
 cold:{n:'A tap that says C',b:1,t:'Hot, cold, soap, a duck. You are starting to see it.',d:()=>tap('#3f8fd0')},
 plug:{n:'The plug',b:1,t:'The last of it.',d:()=>{au(way([[-28,-8],[28,-8],[20,26],[-20,26]]));au(oval(0,-8,28,9),'#fff0a8');wire(oval(0,-26,9),3.4)}},
 thimble:{n:'A thimble',t:'Fits a thumb, or a very small king.',d:()=>{au(way([[-20,-30],[20,-30],[26,30],[-26,30]]));for(let i=0;i<9;i++)wire(oval(-13+(i%3)*13,-16+(i/3|0)*12,2.6),1.6)}},
 button:{n:'A coat button',t:'Somebody has been cold since then.',d:()=>{au(oval(0,0,32));wire(oval(0,0,24),2);for(const[a,b]of[[-7,-7],[7,-7],[-7,7],[7,7]]){ink.fillStyle='#4a2808';ink.fill(oval(a,b,3.8))}}},
 key:{n:'A key',t:'It opens something. Not here.',d:()=>{au(oval(-22,-14,18));wire(oval(-22,-14,8),3);au(way([[-8,-6],[-4,-13],[38,20],[32,34],[24,28],[27,20]],0,1))}},
 spoon:{n:'A soup spoon',t:'For soup in a hurry.',d:()=>{au(oval(-16,-16,15,20,-.8));au(way([[-4,-8],[0,-12],[38,28],[30,36]]))}},
 bell:{n:'A bell',t:'Rings when it feels like it.',d:()=>{au(oval(0,26,8));au(way([[-32,22],[-20,4],[-16,-24],[0,-34],[16,-24],[20,4],[32,22]]));wire(way([[-22,8],[0,13],[22,8]],1),2)}},
 hook:{n:'A fish hook',t:'It has caught you.',d:()=>{const p=way([[10,-38],[10,10],[2,30],[-16,30],[-22,8]],1);wire(p,9);au(way([[-22,4],[-31,17],[-15,15]],0,1));au(oval(10,-38,8))}},
 nib:{n:'A pen nib',t:'Wrote one letter. Was sorry.',d:()=>{au(way([[0,40],[-20,2],[-13,-36],[13,-36],[20,2]]));wire(way([[0,40],[0,0]],1,1),2);wire(oval(0,-4,4),2)}},
 ear:{n:'One earring',t:'The other one is looking for it too.',d:()=>{wire(oval(0,-26,10),4);au(way([[0,-14],[19,16],[0,36],[-19,16]]));au(oval(0,16,7),'#e8553c')}},
 whistle:{n:'A dog whistle',t:'The dog would be ninety now.',d:()=>{au(way([[-38,-14],[8,-14],[34,-10],[36,18],[12,28],[-8,14],[-10,2],[-38,2]]));ink.fillStyle='#4a2808';ink.fill(way([[-14,-14],[-2,-14],[-8,-4]],0,1))}},
 medal:{n:'A medal',t:'For coming second, bravely.',d:()=>{cell(way([[-16,-42],[16,-42],[9,-6],[-9,-6]],0,1),'#d6533f',-42,-6,{w:2.6});au(oval(0,14,25));au(way(Array.from({length:10},(_,i)=>{const a=i/10*TAU-Math.PI/2,r=i%2?7:16;return[Math.cos(a)*r,14+Math.sin(a)*r]}),0,1),'#fff0a8',{w:2})}},
 bug:{n:'A ladybug brooch',t:'It was worn to a wedding, and flew off.',d:()=>{au(oval(0,-24,13));au(oval(0,6,29,27),'#d6433a');wire(way([[0,-20],[0,33]],1,1),2.6);for(const[a,b]of[[-13,-2],[13,-2],[-12,16],[12,16]])au(oval(a,b,5),'#24140e',{w:1.6,flat:1})}},
 comb:{n:'A comb',t:'Three teeth left. Same as its owner.',d:()=>{au(way([[-36,-26],[36,-26],[36,-6],[-36,-6]]));for(const a of[-26,-2,14])au(way([[a-4,-8],[a+4,-8],[a+2,30],[a-2,30]],0,1))}},
 queen:{n:'A chess queen',t:'She simply left the game.',d:()=>{au(way([[-24,36],[-10,10],[-10,-10],[-22,-32],[-8,-22],[0,-38],[8,-22],[22,-32],[10,-10],[10,10],[24,36]],0,1));wire(way([[-14,18],[14,18]],1,1),2)}},
 mono:{n:'A monocle',t:'For seeing half of everything.',d:()=>{cell(oval(-4,-8,25),'#bfe6ee',-30,20,{w:6});wire(way([[14,10],[26,20],[20,34],[34,40]],1),2.6)}},
 snail:{n:'A solid gold snail',t:'Still slow.',d:()=>{au(way([[-38,30],[-34,14],[10,18],[24,6],[24,-16],[34,-16],[38,8],[30,30]]));au(oval(-8,2,24),'#e89a2a');wire(spiral(-8,2,17,1.8),2.4);wire(way([[27,-16],[24,-30]],1),2);wire(way([[32,-16],[36,-29]],1),2)}},
 star:{n:'A star off a tree',t:'December was dark that year.',d:()=>au(way(Array.from({length:10},(_,i)=>{const a=i/10*TAU-Math.PI/2,r=i%2?16:40;return[Math.cos(a)*r,Math.sin(a)*r]}),0,1))},
 acorn:{n:'A golden acorn',t:'Some squirrel had plans.',d:()=>{au(way([[-20,-6],[20,-6],[17,18],[0,40],[-17,18]]));au(way([[-27,-4],[-22,-22],[0,-30],[22,-22],[27,-4]]),'#a8632a');wire(way([[0,-28],[5,-40]],1),4)}},
 crown:{n:'A crown for a mouse',t:'Nobody has complained. That is how you know.',d:()=>{au(way([[-28,24],[-34,-16],[-16,2],[0,-28],[16,2],[34,-16],[28,24]],0,1));for(const a of[-16,0,16])au(oval(a,15,4),['#e8553c','#3f8fd0','#58ab6a'][(a+16)/16],{w:1.6,flat:1})}}};
const tap=c=>{au(way([[-36,-4],[10,-6],[28,2],[28,30],[12,30],[12,14],[-36,14]]));au(way([[-12,-6],[-8,-24],[0,-24],[4,-6]],0,1));au(way([[-28,-24],[20,-24],[20,-34],[-28,-34]]));au(oval(-4,-30,9),c,{w:2})};
const CURIO=['thimble','button','key','spoon','bell','hook','nib','ear','whistle','medal','bug','comb','queen','mono','snail','star','acorn','crown'],LOST=['ring','tooth','tail','coin','fork','hand'],BATH=['foot','hot','dish','chain','duck','cold','plug'],ALLF=[...LOST,...BATH,...CURIO];
const PICS={};const pic=(id,s)=>{const k=id+'|'+Math.ceil(s/40)*40;if(PICS[k])return PICS[k];const S=Math.ceil(s/40)*40,c=canvas(S*dpr,S*dpr),x=c.getContext('2d');x.scale(S*dpr/110,S*dpr/110);x.translate(55,55);ink=x;METAL={m:'#7a4210',h:'#fff3b8',s:'#3a1c06'};FINDS[id].d();METAL=COPPER;return PICS[k]=c};
const thing=(id,x,y,s,a=1,r=0)=>{g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(r);g.drawImage(pic(id,s),-s/2,-s/2,s,s);g.restore()};

/* ---------- the people. Small dolls of enamel */
const FOLK=[
 {n:'Mrs. Tansy',lost:'ring',skin:'#e8b48c',hair:'#d8d4d0',a:'#c9503c',b:'#f4efdc',bun:1,
  hi:['"Sixty years married. The ring went in the river last week."','"He says it\'s fine. My finger says it isn\'t."'],clue:'"That river used to shine, you know. All of it."',yes:['"There you are, you silly thing."','"Funny, though. Your gold has file marks on it. Somebody upstream is making it."']},
 {n:'Oskar the potter',lost:'tooth',skin:'#a86a48',hair:'#3a2420',a:'#2f8f96',b:'#f0d9a6',beard:1,
  hi:['"I loft my tooth. The gold one. I can\'t fay my own name."','"Knock on the clay, and it opens."'],clue:'"Feet with clawf? Not one of my potf."',yes:['"Osssskar! Listen to that! Ssssplendid!"','"More comes down every morning. A pinch, at sunrise. Never more."']},
 {n:'Dot the miller',lost:'tail',skin:'#7a4a34',hair:'#1f1a24',a:'#2f6fa4',b:'#f6d77c',scarf:'#b8432f',
  hi:['"My weathercock lost his tail. Now he points at himself."','"Mind the wheel. It makes waves."'],clue:'"A soap dish? Up here people wash in the river, like normal people."',yes:['"Look at him. Unbearable again."','"There was a girl, when my gran was small. She cleaned this river out. Every grain."']},
 {n:'Baron Pym',lost:'coin',skin:'#f0c8a8',hair:'#c8782f',a:'#7f3f8a',b:'#f3cfd8',hat:'#3a2a5c',mono:1,
  hi:['"I am very rich. All of this is gold."','"Between us, I own one real coin. I dropped it."'],clue:'"The square ones? Those are my finest. Why are you laughing?"',yes:['"Shh. Yes. That is the one. The rest is... decoration."','"She was the rich one. She sold it all, and nobody knows what she bought."']},
 {n:'Juniper',lost:'fork',skin:'#c98f68',hair:'#e8e0f0',a:'#2c7a66',b:'#ffc95a',young:1,
  hi:['"I conduct the frogs. Without my fork they sing flat."','"You can\'t see gold here. Only where the wave catches the lamp."'],clue:'"A gold duck. The frogs have asked not to discuss it."',yes:['"Listen. That\'s an A. That is a perfect wet A."','"At night I hear her. Way up. Scrape, scrape, scrape."']},
 {n:'Halvard',lost:'hand',skin:'#e0a888',hair:'#f4f0e8',a:'#5c7f9c',b:'#d6533f',beard:1,hat:'#d6533f',
  hi:['"The clock lost a hand. It has been ten to something since May."','"The finest gold floats. It is proud. Give it a knock."'],clue:'"Hot, cold, and a duck. Oh, I know what that is. Go and ask her."',yes:['"Quarter past! I missed supper by seven months."','"She lives at the spring. Take a towel."']},
 {n:'Odile',skin:'#d8a07c',hair:'#fbf6ea',a:'#3f8f78',b:'#f7c95a',bun:1,old:1}];
const TALE=[['Odile','"Oh good. You brought the rest of it."'],['Odile','"I was nineteen. I took every grain out of this river. I bought a golden bathtub."'],['Odile','"I had one bath in it. It was freezing."'],['Odile','"And the whole valley had gone the color of old pennies."'],['Odile','"So I\'ve been filing it back. A pinch every morning, for sixty years."'],['Odile','"This is the last of it. My hands are tired. Would you?"']];
// x,y are the feet. m: 0 worried, 1 glad. mt: metal. tk: talking
const doll=(i,x,y,s,m,mt,tk=0,o={})=>{const F=FOLK[i],b=Math.sin(now*1.7+i)*.8,hop=o.hop||0,bl=(now*.23+i*.37)%1>.965;g.save();g.translate(x,y-hop);g.scale(s,s);ink=g;METAL=mt;const q={w:1.9,e:5};g.fillStyle='rgba(6,20,30,.22)';g.beginPath();g.ellipse(0,1+hop/s,26,5,0,0,TAU);g.fill();
 cell(way([[-25,0],[-23,-26],[-13,-50+b],[13,-50+b],[23,-26],[25,0]],0),F.a,-50,0,q);cell(way([[-7,-1],[-8,-46+b],[8,-46+b],[7,-1]],0,1),F.b,-46,0,{w:1.4,e:4});for(let k=0;k<3;k++)wire(oval(0,-36+k*12+b,2.2),1.1);
 const ar=m?-1:1,sw=m?Math.sin(now*5)*3:0;for(const d of[-1,1]){const up=o.wave&&d>0;cell(way([[d*13,-46+b],[d*22,-40+b],up?[d*32,-62+sw]:[d*25,-22+ar*3],up?[d*27,-68+sw]:[d*17,-20+ar*3]]),lit(F.a,-.12),-60,-18,{w:1.5,e:4});cell(oval(up?d*30:d*20,up?-68+sw:-20+ar*3,4.4),F.skin,-26,-14,{w:1.3,flat:1})}
 g.translate(0,b*1.3);if(F.bun)cell(oval(0,-91,9),F.hair,-100,-82,{w:1.6,e:4});cell(oval(0,-68,21,20),F.hair,-90,-50,q);if(F.young)for(const d of[-1,1]){cell(oval(d*22,-62,7,10),F.hair,-72,-52,{w:1.6,e:4})}
 cell(oval(0,-64,17,17.5),F.skin,-82,-46,{w:1.6,e:5});cell(way([[-17,-68],[-14,-84],[0,-88],[14,-84],[17,-68],[7,-77],[-5,-76]]),F.hair,-88,-68,{w:1.5,e:4});
 if(F.beard)cell(way([[-16,-60],[-13,-46],[0,-38],[13,-46],[16,-60],[6,-54],[-6,-54]]),F.hair,-60,-38,{w:1.5,e:4});
 g.fillStyle='rgba(214,83,63,.35)';for(const d of[-1,1]){g.beginPath();g.arc(d*10,-58,3.6,0,TAU);g.fill()}
 g.strokeStyle='#24140e';g.lineWidth=1.9;g.lineCap='round';for(const d of[-1,1]){g.beginPath();if(bl||m&&!tk&&!o.look){g.arc(d*6.5,-65,2.7,m?Math.PI:0,m?TAU:Math.PI);g.stroke()}else{g.fillStyle='#24140e';g.ellipse(d*6.5+(o.look||0),-65,2,2.6,0,0,TAU);g.fill()}g.beginPath();g.moveTo(d*3.6,-71.4-(m?1:.5));g.lineTo(d*9.6,-71.4+(m?0:-1.2)*(m?1:-1.6));g.stroke()}
 g.beginPath();if(tk&&Math.sin(now*16)>-.2){g.fillStyle='#7a2a24';g.ellipse(0,-54,3.4,2.6,0,0,TAU);g.fill()}else if(m)g.arc(0,-57,4.6,.35,Math.PI-.35),g.stroke();else g.arc(0,-51,3.6,Math.PI+.5,TAU-.5),g.stroke();
 if(i===1&&m){g.fillStyle='#ffd24a';g.fillRect(1,-54.6,3,3)}
 if(F.mono)wire(oval(6.5,-65,5.6),1.6);if(F.hat){if(i===3){cell(way([[-12,-82],[-11,-106],[11,-106],[12,-82]],0,1),F.hat,-106,-82,{w:1.7,e:4});cell(oval(0,-82,20,4),F.hat,-86,-78,{w:1.6,flat:1})}else{cell(way([[-18,-76],[-14,-94],[0,-101],[14,-94],[18,-76]]),F.hat,-101,-76,{w:1.7,e:4});cell(oval(0,-102,5),'#fbf6ea',-107,-97,{w:1.4,flat:1})}}if(F.scarf)cell(way([[-20,-68],[-15,-88],[0,-93],[15,-88],[20,-68],[8,-80],[-8,-80]]),F.scarf,-93,-68,{w:1.6,e:4});
 METAL=COPPER;g.restore()};

/* ---------- sound: all of it made here, none of it recorded */
let AC=null,OUT,NOISE,SL=null,HS=null,RV=null,nextNote=0,noteN=0;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.75;OUT.connect(c);c.connect(AC.destination);NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const loop=(f,q,type)=>{const n=AC.createBufferSource(),w=AC.createBiquadFilter(),v=AC.createGain();n.buffer=NOISE;n.loop=true;w.type=type;w.frequency.value=f;w.Q.value=q;v.gain.value=0;n.connect(w);w.connect(v);v.connect(OUT);n.start(0,Math.random());return{w,v}};SL=loop(500,1.1,'bandpass');HS=loop(3800,.8,'bandpass');RV=loop(620,.5,'bandpass')}if(AC.state!=='running'&&alive)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type='sine',at=0,to=0,soft=.005)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),q=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+soft);q.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(q);q.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(d,v,f,q=.8,at=0,to=0,soft=.006)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,n=AC.createBufferSource(),w=AC.createBiquadFilter(),e=AC.createGain();n.buffer=NOISE;n.loop=true;w.type='bandpass';w.frequency.setValueAtTime(f,t);if(to)w.frequency.exponentialRampToValueAtTime(to,t+d);w.Q.value=q;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+soft);e.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(w);w.connect(e);e.connect(OUT);n.start(t,Math.random()*1.5);n.stop(t+d+.03)};
const MODE=[0,2,4,7,9,11],hz=n=>196*Math.pow(2,(MODE[((n%6)+6)%6]+12*Math.floor(n/6))/12);
const ting=(n,v=.12,at=0,d=1.1)=>{const f=hz(n);tone(f,d,v,'sine',at,0,.002);tone(f*2.76,d*.35,v*.3,'sine',at,0,.002);tone(f*5.4,d*.12,v*.16,'sine',at,0,.001)};
const PANF=[620,540,410,300,240,190];
const SND={
 knock:p=>{const f=PANF[p]*(.97+Math.random()*.06),d=p===3?2.6:p===5?1.6:.45;tone(f,d,.26,'triangle',0,f*.97,.001);tone(f*2.41,d*.7,.12,'sine',0,0,.001);if(p>=3)tone(f*3.87,d*.6,.07);puff(.03,.3,1800)},
 plip:()=>tone(1400+Math.random()*700,.1,.07,'sine',0,500),sunk:i=>ting(12+i%4,.05,i*.03,.4),crack:()=>{puff(.12,.5,520,.9);puff(.07,.3,1500,1,.03);tone(150,.12,.3,'triangle',0,80)},icy:()=>{for(let i=0;i<4;i++)tone(1800+Math.random()*1800,.12,.08,'triangle',i*.03)},
 coin:(i,k)=>{ting(6+i%12,k>=PICK?.2:.11,0,k>=PICK?1.4:.7);if(k===NUG)[0,3,5,8].forEach((a,j)=>ting(a+6,.14,j*.07,1.6))},
 clean:()=>[0,2,4,6,8,10,12].forEach((a,i)=>ting(a+3,.12,i*.055,1.6)),find:()=>[0,4,7,11].forEach((a,i)=>ting(a+2,.17,i*.13,2.2)),big:()=>{[0,2,4,6,9,12,14].forEach((a,i)=>ting(a,.17,i*.12,2.8));tone(hz(-6),3,.16,'sine',0,0,.3)},
 dig:()=>puff(.09,.2,900+Math.random()*500,1),clang:()=>{tone(880,.5,.22,'square',0,860,.001);tone(1310,.4,.16,'triangle');puff(.05,.4,3000)},good:()=>{ting(9,.15);ting(13,.13,.08)},pour:()=>{puff(.7,.4,700,.6,0,300,.05);puff(.5,.24,2600,.7,.05,1100,.05)},
 tap:()=>{tone(520,.07,.12,'triangle',0,700)},no:()=>tone(200,.16,.16,'triangle',0,150),buy:()=>[4,8,11].forEach((a,i)=>ting(a+4,.15,i*.08)),talk:i=>{for(let k=0;k<4;k++)tone((230-i*12)*(1+Math.random()*.3),.07,.09,'triangle',k*.09,(230-i*12)*(1+Math.random()*.3))},ribbit:()=>{for(let i=0;i<2;i++){tone(140,.11,.2,'sawtooth',i*.16,220);tone(290,.1,.07,'square',i*.16,440)}},mill:()=>{puff(.6,.24,380,.7,0,900,.2);tone(90,.3,.2,'triangle',0,60)},lost:()=>{tone(1250,.35,.08,'sine',0,420)},page:()=>puff(.09,.16,1700,.6,0,900)};
const hum=()=>{if(!AC||!SL)return;const t=AC.currentTime,on=!B.mute&&P&&scr==='wash'&&!froze,aw=on?Math.abs(P.w):0;SL.v.gain.setTargetAtTime(Math.min(.42,aw*.04),t,.05);SL.w.frequency.setTargetAtTime(330+aw*85,t,.05);HS.v.gain.setTargetAtTime(on?Math.min(.2,aw*.018)*clamp(P.light/P.light0*1.4):0,t,.04);RV.v.gain.setTargetAtTime(B.mute?0:.022,t,.3)};
// a tune that has more notes in it the more has been given back
const music=()=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime;if(nextNote<t-.5)nextNote=t+.5;while(nextNote<t+.25){const bar=Math.floor(noteN/8),r=rng(bar%4*31+B.place*7+noteN%8),n=B.thanks.reduce((a,b)=>a+b,0),at=nextNote-t;if(noteN%8===0)tone(hz([-6,-4,-3,-6][bar%4]),2.6,.05,'triangle',at,0,.02);if(r()<.26+n*.06)ting(Math.floor(r()*7)+[0,2,3,0][bar%4],.032,at,1.3);nextNote+=.36;noteN++}};

/* ---------- the picture */
const cv=document.getElementById('river'),g=cv.getContext('2d'),calmQ=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
let W=390,H=844,Z=1,dpr=1,it=0,ib=0,Hb=800,RY=300,LX=200,FX=80,FS=1,PX=195,PY=520,R=160,wide=false,now=0,buttons=[],BANK=null,pl={};
const calm=()=>calmQ&&calmQ.matches,SQ=.86,FONT='"Gill Sans","Gill Sans MT",Optima,Candara,"Trebuchet MS",sans-serif',NUMF='ui-rounded,"SF Pro Rounded",system-ui,"Segoe UI",Roboto,sans-serif';
const text=(t,x,y,s,o={})=>{g.font=`${o.i?'italic ':''}${o.w||700} ${s}px ${o.f||FONT}`;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.o!==0){g.lineJoin='round';g.lineWidth=o.o||4;g.strokeStyle=o.oc||'rgba(8,28,40,.75)';g.strokeText(t,x,y)}g.fillStyle=o.c||'#fdf3dc';g.fillText(t,x,y)};
const wrap=(t,w,s,wt=700)=>{g.font=`${wt} ${s}px ${FONT}`;const out=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(l&&g.measureText(n).width>w){out.push(l);l=q}else l=n}out.push(l);return out};
// the same number of lines, but no short one left at the end
const even=(t,w,s)=>{const n=wrap(t,w,s).length;while(w>60&&wrap(t,w-8,s).length===n)w-=8;return wrap(t,w,s)};
const fit=(t,w,s,min=13)=>{while(s>min){g.font=`700 ${s}px ${FONT}`;if(g.measureText(t).width<=w)break;s--}return s};
const plate=(x,y,w,h,c,r=14,m=COPPER,o={})=>{ink=g;METAL=m;const p=new Path2D();p.roundRect(x,y,w,h,r);g.fillStyle='rgba(4,18,28,.35)';g.save();g.translate(0,4);g.fill(p);g.restore();cell(p,c,y,y+h,{w:2.6,e:10,a:.12,b:-.18,...o});METAL=COPPER};
const put=(c,x,y,s,a=1)=>{if(a!==1)g.globalAlpha=a;if(c.S)bd(g,c,x-s/2,y-s/2,s);else g.drawImage(c,x-s/2,y-s/2,s,s);if(a!==1)g.globalAlpha=1};
const place=i=>{if(!pl[i]){const k=Object.keys(pl);if(k.length>1)delete pl[k.find(q=>+q!==B.place)??k[0]];pl[i]=bakePlace(i,dpr)}return pl[i]};
const panPic={};const panOf=(i,r)=>{const k=i+'|'+Math.round(r);return panPic[k]||(panPic[k]=bakePan(i,r,dpr))};
const grain=(x,y,s,k=FLAKE)=>put(bead(k,0,0),x,y,s);
const hand=(x,y,down,a=1)=>{g.save();g.globalAlpha=a;g.translate(x,y);const s=down?.92:1.04;g.scale(s,s);g.rotate(-.22);if(down){g.strokeStyle='rgba(255,240,170,.95)';g.lineWidth=3;g.beginPath();g.arc(0,0,13+(now*20)%10,0,TAU);g.stroke()}g.fillStyle='#fff6e2';g.strokeStyle='#24140e';g.lineWidth=2.4;g.lineJoin='round';g.beginPath();g.moveTo(-6,2);g.quadraticCurveTo(-6,-5,0,-5);g.quadraticCurveTo(6,-5,6,2);g.lineTo(6,19);g.quadraticCurveTo(18,19,25,25);g.quadraticCurveTo(31,34,25,52);g.lineTo(0,52);g.quadraticCurveTo(-11,41,-18,32);g.quadraticCurveTo(-19,24,-11,25);g.lineTo(-6,30);g.closePath();g.fill();g.stroke();g.restore()};

/* the mill wheel, the bath, the lamps: what moves in a place */
const wheel=(x,y,r)=>{const a0=scr==='wash'&&P&&!froze?P.t*1.43:now*.35;ink=g;METAL=B.thanks[2]?GOLD:COPPER;for(let i=0;i<8;i++){const a=a0+i/8*TAU;g.save();g.translate(x,y);g.rotate(a);cell(way([[-3,0],[-3,-r],[3,-r],[3,0]],0,1),'#8a5a3c',-r,0,{w:1.2,e:3});cell(way([[-8,-r*1.12],[8,-r*1.12],[8,-r*.94],[-8,-r*.94]],0,1),'#b87a4a',-r*1.1,-r*.9,{w:1.5,e:3});g.restore()}for(const q of[r*.96,r*.7])wire(oval(x,y,q),2.6);cell(oval(x,y,r*.16),'#d6533f',y-6,y+6,{w:1.6});METAL=COPPER};
const bath=(x,y,s,k,feet)=>{g.save();g.translate(x,y);g.scale(s,s);ink=g;METAL=GOLD;if(feet)for(const d of[-30,30])cell(way([[d-8,-16],[d+8,-16],[d+7,-2],[d+10,2],[d-10,2],[d-7,-2]]),'#e89a2a',-16,2,{w:1.6,e:4});else for(const d of[-30,30])box(d-9+(d>0?18:0)*0,-12,18,12,'#8f9aa0',{w:1.4});const f=t=>-58+118*t,bx=f(k);if(k<.95){g.setLineDash([4,5]);g.strokeStyle='rgba(255,226,138,.75)';g.lineWidth=1.6;g.stroke(way([[bx,-50],[60,-52],[54,-26],[40,-12],[bx,-11]],1));g.setLineDash([])}const cut=[[bx,-50],[bx-5,-41],[bx+2,-33],[bx-5,-24],[bx,-11]];cell(way([[-54,-51],...cut,[-34,-11],[-47,-22]],0,1),'#f2b632',-52,-10,{w:2.2,a:.5});cell(way([[-60,-58],[bx+2,-56],[bx+2,-49],[-60,-50]],0,1),'#fff0a8',-58,-49,{w:1.8,e:4});if(B.tin.hot)thing('hot',-50,-66,20);if(B.tin.cold)thing('cold',-34,-66,20);METAL=COPPER;g.restore()};
const drawPlace=(i,o={})=>{const q=place(i);g.drawImage(q.c,0,0,W,H);const a=o.gold??(B.end?1:0);if(a>0){if(o.wipe!==undefined){g.save();g.beginPath();g.rect(0,0,W,H*o.wipe*1.15);g.clip();g.drawImage(q.au,0,0,W,H);g.restore();if(o.wipe<1){const y=H*o.wipe*1.15,G=g.createLinearGradient(0,y-90,0,y+20);G.addColorStop(0,'rgba(255,214,90,0)');G.addColorStop(.8,'rgba(255,236,160,.55)');G.addColorStop(1,'rgba(255,236,160,0)');g.fillStyle=G;g.fillRect(0,y-90,W,110)}}else{g.globalAlpha=a;g.drawImage(q.au,0,0,W,H);g.globalAlpha=1}}else if(B.thanks[i]){g.globalAlpha=clamp(litT);g.drawImage(q.own,0,0,W,H);g.globalAlpha=1}
 const s=q.L.s,y=q.L.y;if(i===2){wheel(LX+48*s,y-14*s,29*s);if(B.thanks[2])thing('tail',LX-12*s,y-128*s,28*s);else{ink=g;METAL=COPPER;cell(way([[LX+16*s,y-134*s],[LX+4*s,y-140*s],[LX-2*s,y-130*s],[LX-8*s,y-128*s],[LX,y-122*s],[LX+8*s,y-126*s]]),'#d6533f',y-140*s,y-120*s,{w:1.6,e:3})}if(B.thanks[2]){ink=g;METAL=GOLD;cell(way([[LX+18*s,y-134*s],[LX+6*s,y-140*s],[LX,y-130*s],[LX-4*s,y-126*s],[LX+2*s,y-122*s],[LX+10*s,y-126*s]]),'#d6533f',y-140*s,y-120*s,{w:1.6,e:3});METAL=COPPER}}
 if(i===5){const X=LX,Y=y-54*s;g.lineCap='round';g.strokeStyle='#24140e';g.lineWidth=2;g.beginPath();g.moveTo(X,Y);g.lineTo(X-5*s,Y-3*s);g.stroke();if(B.thanks[5]){g.strokeStyle='#d8921a';g.lineWidth=2.4;const a=now*.3;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.sin(a)*8*s,Y-Math.cos(a)*8*s);g.stroke()}}
 if(i===4&&!calm())for(let k=0;k<9;k++){const x=(k*137+Math.sin(now*.6+k)*26+now*5)%W,yy=RY-20-(k*53%110)+Math.cos(now*.8+k*2)*9;g.globalAlpha=.45+.45*Math.sin(now*2.2+k*1.7);put(GLOW,x,yy,20)}g.globalAlpha=1;
 if(i===6&&!o.nobath)bath(LX+(wide?70:6)*s,y+4,(wide?1.15:.9)*s,B.end?.14:.6,B.given||B.end);
 // light on the water, always moving a little
 const n=Math.round(W/60);g.lineCap='round';for(let k=0;k<n;k++){const u=(k*.618+now*.03*(1+k%3*.4))%1,yy=RY+14+(k*97%100)/100*(H-RY-20),x=((k*173+now*(9+k%4*4))%(W+80))-40,w=(8+(yy-RY)*.09);g.globalAlpha=Math.sin(u*Math.PI)*.5;g.strokeStyle=B.end?'#ffe48a':'#e8fbf4';g.lineWidth=1.6+(yy-RY)*.004;g.beginPath();g.moveTo(x-w,yy);g.quadraticCurveTo(x,yy-w*.22,x+w,yy);g.stroke()}g.globalAlpha=1};

/* ---------- the pan */
const LOOKUP=[[],[],[]];
const drawPan=(p,o={})=>{const i=p.o.pan,pic=panOf(i,R),a=o.a??1,px=PX+p.tilt*R*.075+(o.dx||0),py=PY+(o.dy||0)-Math.abs(p.tilt)*R*.02;g.save();g.globalAlpha=a;g.translate(px,py);g.rotate(p.tilt*.075);g.scale(1-Math.abs(p.tilt)*.03,SQ);g.drawImage(pic.c,-pic.S/2,-pic.S/2,pic.S,pic.S);
 g.save();g.beginPath();g.arc(0,0,R*.995,0,TAU);g.clip();const T=p.o.place,A=LOOKUP[0],C=LOOKUP[1],D=LOOKUP[2];A.length=C.length=D.length=0;for(const q of p.g){if(q.f)continue;if(q.d<1)D.push(q);else if(q.d<2)C.push(q);else if(q.d<3||q.k>=PICK)A.push(q)}
 const fade=o.sweep===undefined?1:clamp(1-o.sweep*1.6);const one=q=>{const K=KIND[q.k],s=2.5*K.r*R*q.s,v=q.k===CLAY||q.k===ICE?(q.h<2?1:0):(q.c*4|0),gold=isGold(q.k);if(o.sweep!==undefined&&gold&&q.fly)return;if(q.item){thing(q.item,q.x*R,q.y*R,R*.42,a*(q.d<2?1:.55),q.c-.5);return}if(!gold&&fade<1)g.globalAlpha=a*fade;bd(g,bead(q.k,v,T),q.x*R-s/2,q.y*R-s/2,s);if(!gold&&fade<1)g.globalAlpha=a};
 for(const q of A)one(q);
 if(p.light>cleanAt(p)&&fade===1){const s=R*.42;for(let c=0;c<CELLS;c++){const n=CNT[c];if(n>3){g.globalAlpha=a*Math.min(.9,(n-3)*.2);g.drawImage(silt(T),((c%CX+.5)/CX*2-1)*R-s/2,((Math.floor(c/CX)+.5)/CY*2-1)*R-s/2,s,s)}}g.globalAlpha=a}
 for(const q of C)one(q);for(const q of D)one(q);
 // water: its color, the mud in it, light on it
 const sx=p.s*R;const m=p.mud;g.fillStyle=`rgba(90,200,205,${.13*(1-m*.6)})`;g.fillRect(-R,-R,2*R,2*R);if(m>.02&&fade>0){const mc=mix(PAL[T].sand[1],'#6a4a34',.45);g.fillStyle=rgb(mc,Math.min(.72,m*.8)*fade);g.fillRect(-R,-R,2*R,2*R);for(let k=0;k<9;k++){const u=k*2.4+p.t*.25,r=R*(.3+k%3*.24);g.globalAlpha=a*Math.min(1,m*1.5)*.5*fade;const s=R*(.9+k%4*.2);g.drawImage(PUFF[k%2],Math.cos(u)*r+sx*.35-s/2,Math.sin(u)*r-s/2,s,s)}g.globalAlpha=a}
 if(T===4&&fade===1&&!p.rev&&!B.end){const lx=clamp(p.s*.72,-1.05,1.05)*R,G=g.createRadialGradient(lx,-R*.1,R*.16,lx,-R*.1,R*.95);G.addColorStop(0,'rgba(255,214,120,.16)');G.addColorStop(.42,'rgba(22,36,86,.42)');G.addColorStop(1,'rgba(12,22,62,.8)');g.fillStyle=G;g.fillRect(-R,-R,2*R,2*R)}
 // gold that floats lies on top of the water
 for(const q of p.g)if(q.f){const K=KIND[q.k],b=Math.sin(now*4+q.c*9),s=2.5*K.r*R*q.s*(q.k===ICE?1:1.35);if(q.k!==ICE){g.strokeStyle='rgba(235,255,255,.6)';g.lineWidth=1.3;g.beginPath();g.ellipse(q.x*R,q.y*R,s*.62+b,s*.5+b,0,0,TAU);g.stroke()}bd(g,bead(q.k,q.k===ICE?(q.h<2?1:0):0,T),q.x*R-s/2,q.y*R-s/2+b,s)}
 g.strokeStyle='rgba(240,255,252,.34)';g.lineWidth=1.5;for(let k=0;k<4;k++){const y=(-.6+k*.36)*R,h=p.w*R*.012;g.beginPath();g.moveTo(-R,y+p.s*R*.05);g.bezierCurveTo(-R*.4,y-R*.07-h,R*.3,y+R*.07+h,R,y-p.s*R*.05);g.stroke()}
 // the wave climbs the side it runs to
 const wv=Math.min(1.5,Math.abs(p.s));if(wv>.08){const over=wv>PANS[i].lip,q=R*(1-wv*.36);g.save();g.scale(p.s>0?1:-1,1);g.beginPath();g.arc(0,0,R*1.01,-1.15,1.15);const c0=R*.42+(q-R*.42)*.75;g.bezierCurveTo(c0,R*.64,q*.99,R*.42,q*.99,0);g.bezierCurveTo(q*.99,-R*.42,c0,-R*.64,R*.41,-R*.92);g.fillStyle=`rgba(200,246,244,${.08+wv*.12})`;g.fill();g.beginPath();g.moveTo(R*.44,R*.86);const c1=R*.44+(q-R*.44)*.75;g.bezierCurveTo(c1,R*.62,q,R*.42,q,0);g.bezierCurveTo(q,-R*.42,c1,-R*.62,R*.44,-R*.86);const hot=p.rev?0:clamp(((p.wild||0)-.25)*2);g.strokeStyle=over?`rgba(255,${255-hot*95|0},${255-hot*175|0},.95)`:'rgba(240,255,252,.7)';g.lineWidth=over?3.4:2;g.stroke();g.restore()}
 g.restore();
 if(p.kn>.02){g.strokeStyle=`rgba(255,246,200,${p.kn*.9})`;g.lineWidth=2.4;for(let k=1;k<4;k++){g.beginPath();g.arc(0,0,R*(1-p.kn)*k*.36+4,0,TAU);g.stroke()}}
 // glints of gold that can be seen now
 if(!calm()||1)for(const q of p.g)if(q.d<2&&isGold(q.k)&&!q.fly&&q.k!==ITEM){const u=(now*.8+q.c*7)%1;if(u<.22&&m<.95&&(T!==4||B.end||Math.abs(q.x-p.s*.72)<.45)){const s=R*(q.k===FLOUR?.1:.17)*Math.sin(u/.22*Math.PI);put(STAR,q.x*R,q.y*R,s*2,a)}}
 if(p.frog&&p.frog.on){const x=p.frog.x*R,y=p.frog.y*R,s=R/150;g.translate(x,y);g.scale(s,s/SQ);ink=g;METAL=COPPER;for(const d of[-1,1])cell(way([[d*14,16],[d*36,4],[d*34,24],[d*18,28]]),'#3f9a4a',0,28,{w:1.8,e:4});cell(oval(0,8,27,22),'#58b84a',-14,30,{w:2});for(const d of[-1,1]){cell(oval(d*13,-13,9),'#58b84a',-22,-4,{w:1.8,e:3});g.fillStyle='#fffbe0';g.beginPath();g.arc(d*13,-14,5.4,0,TAU);g.fill();g.fillStyle='#24140e';g.beginPath();g.arc(d*13+clamp(p.s)*2,-14,2.7,0,TAU);g.fill()}g.strokeStyle='#24140e';g.lineWidth=2;g.beginPath();g.arc(0,2,12,.3,Math.PI-.3);g.stroke()}
 g.restore();
 // water running over the rim
 if(wv>PANS[i].lip&&a===1&&!froze){const sd=p.s>0?1:-1,k=clamp((wv-PANS[i].lip)*1.8,.15,1);g.save();g.translate(px,py);for(let j=0;j<5;j++){const u=(j-2)*.23,x=sd*Math.cos(u)*R*1.12,y=Math.sin(u)*R*SQ*1.1,l=R*(.12+.2*k)*(1-Math.abs(j-2)*.2);g.strokeStyle=`rgba(226,250,248,${.35+k*.4})`;g.lineWidth=R*.055*k+2;g.lineCap='round';g.beginPath();g.moveTo(x-sd*R*.06,y);g.quadraticCurveTo(x+sd*l*.6,y-l*.1,x+sd*l,y+l*.7);g.stroke()}g.restore()}};
const CNT=new Array(CELLS).fill(0),count=p=>{CNT.fill(0);for(const q of p.g)if(!q.f)CNT[cellOf(q.x,q.y)]++};
const SILT={},silt=i=>SILT[i]||(SILT[i]=soft(rgb(mix(PAL[i].sand[1],PAL[i].sand[3],.5),1),rgb(mix(PAL[i].sand[1],PAL[i].sand[3],.5),0)));

/* ---------- the bank, cut open like a cake */
const bankBox=()=>{const w=Math.min(W-16,Math.max(400,(Hb-RY)*1.35)),gap=8,y=RY+(Hb-RY)*.1,h=Hb-64-y;return{x:(W-w)/2,y,w,h,gap,cw:(w-gap*2)/3}};
const newBank=()=>{const r=rng(B.seed*13+B.place*5+1),q=bankBox();BANK={cols:[0,1,2].map(i=>({rock:.64+r()*.32,seed:B.seed*3+i,rich:B.spots[i],top:Math.floor(r()*4)})),box:q};paintBank()};
const paintBank=()=>{const q=BANK.box=bankBox(),pad=30,c=canvas((q.w+pad*2)*dpr,(q.h+pad*2)*dpr),x=c.getContext('2d'),P=PAL[B.place];x.scale(dpr,dpr);x.translate(pad,pad);ink=x;METAL=B.end||B.thanks[B.place]?GOLD:COPPER;
 BANK.cols.forEach((o,i)=>{J=rng(o.seed+77);const X=i*(q.cw+q.gap),w=q.cw,h=q.h,ry=o.rock*(h-26)+10;x.save();const cl=new Path2D();cl.roundRect(X,0,w,h,12);x.save();x.clip(cl);
  const wav=(y,a)=>Array.from({length:7},(_,k)=>[X-6+k*(w+12)/6,y+Math.sin(k*1.3+o.seed+y)*a]);const lay=(y,c2,a=4)=>{const p=wav(y,a),z=way(p,1);z.lineTo(X+w+8,h+8);z.lineTo(X-8,h+8);z.closePath();cell(z,c2,y,y+h*.3,{w:1.8,e:8})};
  x.fillStyle=rgb(P.bank);x.fillRect(X,0,w,h);cell(way([[X-4,-4],[X+w+4,-4],[X+w+4,20],[X-4,20]],0,1),P.bank,0,20,{w:0});lay(16,mix(P.sand[3],'#5a3a2a',.4));lay(16+(ry-16)*.3,P.sand[1]);lay(16+(ry-16)*.58,P.sand[3]);lay(16+(ry-16)*.8,P.sand[0],3);
  for(let k=0;k<13;k++){const a=X+8+J()*(w-16),b=26+J()*(ry-44),r=3+J()*6;stone(a,b,r*1.3,r,['#8f9aa0','#b9a68c','#c98f7a','#6f7f8c'][k%4])}
  lay(ry,'#37506a',5);for(let k=0;k<4;k++){const a=X+J()*w;wire(way([[a,ry+8+J()*8],[a+12,ry+16+J()*10],[a+4,ry+30+J()*14]],1,1),1.2)}
  // the gold lies on the rock: as many specks as there will be
  const n=Math.round(8*o.rich+(i===BANK.best?Math.min(8,(B.keep[B.place]||0)):0));for(let k=0;k<n;k++){const a=X+10+J()*(w-20),b=ry-3-J()*J()*(ry*.22),s=7+J()*8;bd(x,bead(k%4?FLAKE:PICK,0,0),a-s/2,b-s/2,s)}x.restore();wire(cl,2.6);
  // what grows on top
  if(o.top===0)stone(X+w*.5,-2,w*.22,9,'#8f9aa0');else if(o.top===1)for(let k=0;k<6;k++){const a=X+12+k*(w-24)/5;wire(way([[a,4],[a+2,-6],[a+5,-14-J()*8]],1),2)}else if(o.top===2){for(const a of[.3,.7])cell(oval(X+w*a,-4,9,8),'#58ab5a',-12,4,{w:1.6,e:4})}else{for(let k=0;k<5;k++){const u=k/5*TAU;cell(oval(X+w*.5+Math.cos(u)*5,-9+Math.sin(u)*5,4),'#f4efdc',-16,-2,{w:1,flat:1})}cell(oval(X+w*.5,-9,3),'#f6c94a',-12,-6,{w:1,flat:1})}
  x.restore()});METAL=COPPER;BANK.c=c;BANK.pad=pad;BANK.k=dpr};
const drawBank=(a=1)=>{const q=BANK.box,p=BANK.pad;g.save();g.globalAlpha=a;const dy=(1-a)*40;g.translate(0,dy);g.fillStyle='rgba(4,18,28,.3)';g.beginPath();g.roundRect(q.x-4,q.y+4,q.w+8,q.h+6,16);g.fill();g.drawImage(BANK.c,q.x-p,q.y-p,q.w+p*2,q.h+p*2);
 BANK.cols.forEach((o,i)=>{const X=q.x+i*(q.cw+q.gap),ry=o.rock*(q.h-26)+10,n=2+Math.round(o.rich*4);for(let k=0;k<n;k++){const u=(now*.55+k*.37+i*.21)%1;if(u<.3)put(STAR,X+q.cw*(.14+((k*61+o.seed*17)%72)/100),q.y+ry-4-((k*37+o.seed*7)%26),(12+k%3*6)*Math.sin(u/.3*Math.PI),a)}});
 const D=dig;if(D){const o=BANK.cols[D.i],X=q.x+D.i*(q.cw+q.gap)+q.cw/2,ry=o.rock*(q.h-26)+10,d=Math.min(D.d,1)*(ry-2)+(D.clang?Math.sin(now*70)*2:0),w=q.cw*.3;if(D.d>.02){g.fillStyle='rgba(20,12,16,.72)';g.beginPath();g.roundRect(X-w*.62,q.y-3,w*1.24,Math.max(4,d),[0,0,w*.4,w*.4]);g.fill();g.strokeStyle='rgba(255,226,170,.4)';g.lineWidth=1.6;g.stroke()}shovel(B.sh,X,q.y+d,w,D.good)}
 g.restore()};
const SHC=['#c8d0d4','#3a3f4a','#8fa0a8','#e0b070','#3f8fd8'];
// x,y is the tip of the blade
const shovel=(i,x,y,w,glow)=>{ink=g;METAL=glow?GOLD:COPPER;g.save();g.translate(x,y);const h=w*1.25;cell(way([[-3.4,-h*3.1],[3.4,-h*3.1],[3.4,-h*.8],[-3.4,-h*.8]],0,1),i===4?'#2a5f9c':'#a8764a',-h*3,-h,{w:1.6,e:3});cell(way([[-w*.3,-h*3.1],[w*.3,-h*3.1],[w*.3,-h*3.1-8],[-w*.3,-h*3.1-8]]),'#a8764a',-h*3.2,-h*3,{w:1.6,e:3});const b=i===0?way([[0,2],[-w*.42,-h*.3],[-w*.38,-h*.85],[0,-h*1.02],[w*.38,-h*.85],[w*.42,-h*.3]]):i===3?way([[-w*.4,0],[-w*.44,-h*.9],[0,-h*1.1],[w*.44,-h*.9],[w*.4,0]],0,1):way([[0,3],[-w*.46,-h*.24],[-w*.46,-h*.92],[w*.46,-h*.92],[w*.46,-h*.24]],0,1);cell(b,SHC[i],-h,0,{w:2,e:6});wire(way([[0,-h*.24],[0,-h*.84]],1,1),1.4);METAL=COPPER;g.restore()};

/* ---------- what is going on */
const KEY='river-change-1',snd=document.getElementById('snd'),live=document.getElementById('live');
const fresh=()=>({v:1,seed:1+Math.floor(Math.random()*9e5),gold:0,shown:0,total:0,place:0,open:0,pan:0,pans:[1,0,0,0,0,0],sh:0,cnt:[0,0,0,0,0,0,0],clean:[0,0,0,0,0,0,0],keep:[0,0,0,0,0,0,0],thanks:[0,0,0,0,0,0,0],met:[0,0,0,0,0,0,0],tin:{},spots:[1,1.15,.9],dryN:0,dryB:0,dryC:0,washes:0,q:[],cur:null,given:0,end:0,seen:{},best:0,mute:0});
// a loaded save, repaired where it is damaged
const mend=o=>{const f=fresh();if(!o||typeof o!=='object'||o.v!==1)return f;const num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;for(const k of['seed','gold','total','washes','dryN','dryB','dryC','best'])f[k]=Math.floor(num(o[k],0,1e12,f[k]));for(const k of['cnt','clean','keep','thanks','met'])if(Array.isArray(o[k]))f[k]=f[k].map((v,i)=>Math.floor(num(o[k][i],0,1e6,0)));if(Array.isArray(o.pans))f.pans=f.pans.map((v,i)=>i===0||o.pans[i]?1:0);if(Array.isArray(o.spots))f.spots=f.spots.map((v,i)=>num(o.spots[i],.4,1.4,1));f.sh=Math.floor(num(o.sh,0,4,0));f.end=o.end?1:0;f.given=o.given?1:0;f.mute=o.mute?1:0;if(o.tin&&typeof o.tin==='object')for(const k of ALLF)if(o.tin[k])f.tin[k]=1;for(let i=0;i<6;i++)if(f.thanks[i])f.tin[LOST[i]]=1;else if(f.tin[LOST[i]]&&!(Array.isArray(o.q)&&o.q.slice(0,4).includes(LOST[i])))f.thanks[i]=1;f.open=0;for(let i=0;i<6;i++)if(f.thanks[i]&&f.open===i)f.open=i+1;if(f.end)f.open=6;f.place=Math.floor(num(o.place,0,f.open,0));f.pan=Math.floor(num(o.pan,0,5,0));if(!f.pans[f.pan])f.pan=0;if(o.seen&&typeof o.seen==='object')for(const k of['rock','dig','knock','shop','map'])if(o.seen[k])f.seen[k]=1;
 if(Array.isArray(o.q))f.q=o.q.filter(k=>FINDS[k]&&ALLF.includes(k)).slice(0,4);const c=o.cur;if(c&&typeof c==='object'&&c.place===f.place&&(c.place<6||f.end))f.cur={place:f.place,pan:Math.floor(num(c.pan,0,5,0)),shovel:Math.floor(num(c.shovel,0,4,0)),seed:Math.floor(num(c.seed,0,1e12,1)),rich:num(c.rich,.1,5,1),full:num(c.full,.2,1.2,1),nug:Math.floor(num(c.nug,0,3,0)),odd:typeof c.odd==='string'?c.odd:'',item:ALLF.includes(c.item)?c.item:'',find:ALLF.includes(c.find)?c.find:'',safe:!!c.safe};return f};
let B=fresh(),P=null,scr='wash',sT=0,panel=null,press=null,froze=true,dig=null,litT=1,fx=[],tally=null,talk=null,alive=true,raf=0,last=0,speed=1,idle=0,hintT=0,slow=0,low=1,told0='',flow=null,shopI=0,tinP=0,tinI='',kf=null,keyAim=0,keyT=0,keyDig=0,shake=0,pop=0,acc=0,moved=0,bubT=0,trip=0,coast=0,showDig=0;
try{B=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){B=fresh()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
const say=t=>{if(t!==told0){told0=t;live.textContent=t}},go=s=>{scr=s;sT=0;idle=0;hintT=0;buttons=[];kf=null},add=f=>{f.t=0;fx.push(f);if(fx.length>190)fx.shift()},num=n=>n<1e4?String(n):n<1e6?(n/1e3).toFixed(n<1e5?1:0).replace('.0','')+'K':(n/1e6).toFixed(1).replace('.0','')+'M';

/* ---------- one pan after another */
const startWash=()=>{P=makePan(B.cur);froze=true;count(P);go('wash');bubT=0;say(P.o.item||P.o.find?'A full pan. Something large is in it.':'A full pan.')};
const FIRST=()=>({place:0,pan:0,shovel:0,seed:8,rich:1.1,full:.62,nug:0,odd:'',item:'',find:'',safe:true});
// what the shovel brings up. f: how near the rock it came, 1 is on it
const scoop=(i,f,clang)=>{const L=B.place,n=B.cnt[L],o={place:L,pan:B.pan,shovel:B.sh,seed:B.seed*7+i,rich:0,full:clang?.62:.8+.2*f,nug:0,odd:'',item:'',find:'',safe:false},R=rng(B.seed*31+7),good=!clang&&f>=.86;B.seed++;
 let r=B.spots[i]*(.55+.6*Math.min(1,f))*(good?1.25:1)*(clang?.6:1);if(i===BANK.best&&B.keep[L]){const k=Math.min(B.keep[L],PLACES[L].gold);r+=k/PLACES[L].gold*.8;B.keep[L]-=k}if(B.end)r*=1.5;o.rich=Math.round(r*100)/100;
 if(L<6){const b=BATH[L],l=LOST[L];if(n>=1&&!B.tin[b])o.item=b;else if(n>=PLACES[L].k-1&&!B.tin[l]&&!(n<PLACES[L].k&&R()<.5))o.item=l}
 B.dryN++;B.dryB++;B.dryC++;if(B.washes>1){if(R()<.14||B.dryN>=7){o.nug=1;B.dryN=0}const left=CURIO.filter(k=>!B.tin[k]);if(left.length&&!o.item&&(R()<.34||B.dryC>=3)){o.find=left[Math.floor(R()*left.length)];B.dryC=0}
  if(R()<.13||B.dryB>=8){o.odd='bright';B.dryB=0}else if(R()<.42)o.odd=['frog','garnet','shell','frog',L?'clay':'shell'][Math.floor(R()*5)]}
 for(let k=0;k<3;k++)B.spots[k]=k===i?.62:Math.min(1.3,B.spots[k]+.22+R()*.16);B.cur=o;save();SND.pour();go('fill');P=makePan(o);count(P)};
const finish=()=>{const p=P,G=p.g.filter(q=>isGold(q.k)&&!q.item),kept=p.g.filter(q=>q.item).map(q=>q.item),clean=p.lostN===0,L=p.o.place;let v=worth(p,p.g);const gar=p.g.filter(q=>q.k===GARNET).length;if(p.o.odd==='garnet')v+=Math.round(gar*2*PLACES[L].m);if(clean&&!p.o.safe)v=Math.round(v*1.5);
 B.gold+=v;B.total+=v;B.washes++;B.cnt[L]++;B.best=Math.max(B.best,v);B.keep[L]=Math.min(99,B.keep[L]+p.lostN);if(clean&&!p.o.safe)B.clean[L]++;for(const k of kept)if(!B.tin[k]){B.tin[k]=1;B.q.push(k)}B.cur=null;save();
 G.sort((a,b)=>KIND[a.k].v-KIND[b.k].v);G.forEach((q,i)=>{q.f=0;const a=i*2.4,r=.075*Math.sqrt(i)+.03;q.tx=Math.cos(a)*r;q.ty=Math.sin(a)*r});tally={v,G,n:0,clean:clean&&!p.o.safe,lost:p.lostN,from:B.gold-v,gap:clamp(1.25/G.length,.022,.1),done:0,odd:p.o.odd};go('tally');say(`Clean. ${v} in gold.${clean?' Not a speck lost.':p.lostN?` The river keeps ${p.lostN}.`:''}`)};
const next=()=>{if(B.q.length){go('find');SND.find();const k=B.q[0];say(FINDS[k].n)}else toBank()};
const toBank=()=>{B.shown=B.gold;const L=B.place;if(L===6&&!B.end){talk={i:6,l:TALE.map(a=>a[1]),n:0,then:'plug'};go('talk');SND.talk(6);return}BANK=null;dig=null;const b=B.spots;newBank();BANK.best=b.indexOf(Math.max(...b));paintBank();go('bank')};
const took=()=>{const k=B.q.shift(),i=LOST.indexOf(k);SND.page();if(i>=0){B.thanks[i]=1;B.open=Math.max(B.open,i+1);litT=0;talk={i,l:FOLK[i].yes,n:0,then:'bank'};go('talk');SND.big();SND.talk(i);say(FOLK[i].n+': '+FOLK[i].yes[0]);for(let j=0;j<26;j++)add({k:'spark',x:LX+(Math.random()-.5)*150,y:RY-20-Math.random()*110,d:1+Math.random()*1.4,at:Math.random()})}else{next()}save()};
const lastPan=()=>{B.given=1;save();P=makePan({place:6,pan:B.pan,shovel:0,seed:5,rich:0,full:.02,rev:true});P.g=[];const R=rng(4);for(let i=0;i<150;i++){const a=R()*TAU,r=Math.sqrt(R())*.8;P.g.push({k:i%9===0?PICK:i%3?FLOUR:FLAKE,x:Math.cos(a)*r,y:Math.sin(a)*r,z:R()*3,vx:0,vy:0,a:0,s:1,c:R(),d:0,f:0,h:0})}P.gold0=150;P.light0=1;P.light=0;P.mud=0;P.rev=true;count(P);froze=true;go('wash')};
const advance=()=>{if(!talk)return;talk.n++;SND.tap();if(talk.n>=talk.l.length){const t=talk.then;talk=null;if(t==='plug')lastPan();else next()}else{sT=0;SND.talk(talk.i);say(FOLK[talk.i].n+': '+talk.l[talk.n])}};
const travel=i=>{panel=null;B.place=i;B.cur=null;B.spots=[1,1.15,.9];B.seen.map=1;save();litT=1;trip=1;SND.big&&SND.page();toBank()};
const buyPan=i=>{if(B.pans[i]){B.pan=i;SND.tap()}else if(B.gold>=PANS[i].c){B.gold-=PANS[i].c;B.shown=B.gold;B.pans[i]=1;B.pan=i;SND.buy();pop=1}else{SND.no();return}B.seen.shop=1;save()};
const buyShovel=()=>{const i=B.sh+1;if(i<5&&B.gold>=SHOVELS[i].c){B.gold-=SHOVELS[i].c;B.shown=B.gold;B.sh=i;SND.buy();pop=1;B.seen.shop=1;save()}else SND.no()};
const canBuy=()=>PANS.some((p,i)=>!B.pans[i]&&B.gold>=p.c)||B.sh<4&&B.gold>=SHOVELS[B.sh+1].c;
const open=k=>{panel=k;buttons=[];kf=null;SND.page();if(k==='shop'){const n=PANS.findIndex((p,i)=>!B.pans[i]);shopI=n<0?B.pan:n}if(k==='tin'){tinI='';}};

/* ---------- touch, mouse and keys */
const setMute=m=>{B.mute=m?1:0;if(B.mute){if(AC)AC.suspend()}else wake();save()};
snd.addEventListener('click',()=>setMute(!B.mute));
const hit=(x,y)=>{for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];if(x>=b.x-2&&x<=b.x+b.w+2&&y>=b.y-2&&y<=b.y+b.h+2)return b}return null};
const colAt=(x,y)=>{if(!BANK)return-1;const q=BANK.box;if(y<q.y-24||y>q.y+q.h+4||x<q.x||x>q.x+q.w)return-1;return clamp(Math.floor((x-q.x)/(q.cw+q.gap)),0,2)};
const reach=()=>clamp(W*.17,56,120);
const down=e=>{if(e.button)return;wake();if(press){if(!e.isPrimary)return;letGo();press=null}const x=e.clientX/Z,y=e.clientY/Z;idle=0;kf=null;press={id:e.pointerId,x,y,sx:x,sy:y,ax:x,t:0,moved:0,b:hit(x,y)};if(e.pointerId!==undefined)try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(press.b||panel)return;coast=0;if(scr==='wash'){press.rock=1;froze=false;if(P)press.ax=x-P.aim*reach()}else if(scr==='bank'&&!dig){const i=colAt(x,y);if(i>=0){dig={i,d:0,id:e.pointerId};press.dig=1;SND.dig()}}};
const move=e=>{if(!press||e.pointerId!==press.id||press.off)return;const x=e.clientX/Z,y=e.clientY/Z,dx=x-press.sx,dy=y-press.sy;if(press.t<.25&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(dx)){letGo();return}
 press.moved=Math.max(press.moved,Math.abs(dx));press.rise=Math.max(press.rise||0,Math.abs(dy));press.x=x;idle=0;if(press.rock&&P){const r=reach();if(x-press.ax>r)press.ax=x-r;if(press.ax-x>r)press.ax=x+r;P.aim=clamp((x-press.ax)/r,-1,1);if(press.moved>24&&!B.seen.rock){B.seen.rock=1}}};
// the finger was taken away: nothing it began counts
const letGo=()=>{if(!press)return;press.off=1;coast=0;if(P){P.aim=0;froze=true}if(press.dig&&dig&&!dig.go)dig={...dig,back:1}};
const up=e=>{if(!press||e.pointerId!==press.id)return;const q=press;press=null;if(q.off)return;const turn=Math.abs(q.x-q.sx)>50?(q.x<q.sx?1:-1):0;if(turn&&(panel==='tin'||panel==='shop')){panel==='tin'?tinTurn(turn):shopTurn(turn);return}if(q.b){const h=hit(e.clientX/Z,e.clientY/Z),b=buttons.find(b=>b.id===q.b.id);/* they are made afresh with every picture, so the name counts */if(b&&(h&&h.id===b.id||q.moved<14))b.f();return}
 if(panel)return;
 if(q.rock&&P&&scr==='wash'){/* a stroke quicker than the pan can follow still tips it */if(q.t<.18&&q.moved>30&&Math.abs(P.aim)>.3)coast=.36-q.t;else P.aim=0;if(q.t<.28&&q.moved<12&&!(q.rise>12))doKnock()}else if(q.dig)release();else if(q.t<1&&q.moved<14)poke()};
const cancel=e=>{if(!press||e.pointerId!==press.id)return;if(!press.off)letGo();press=null};
const poke=()=>{if(scr==='find'&&sT>.7)took();else if(scr==='talk'&&sT>.35)advance();else if(scr==='tally'&&tally&&tally.done&&sT>.4)next();else if(scr==='card'&&sT>2)home()};
const doKnock=()=>{if(!P)return;knockPan(P);SND.knock(P.o.pan);B.seen.knock=1;shake=.25;froze=false};
const release=()=>{const D=dig;if(!D||D.back||D.go)return;const f=D.d;if(f<.13){D.dip=1;showDig=3;return}D.go=1;D.gt=0;B.seen.dig=1;if(!D.clang&&f>=.86){D.good=1;SND.good()}else if(!D.clang)puff(.1,.2,900)};
const home=()=>{B.end=1;for(let i=0;i<7;i++)B.thanks[i]=1;B.open=6;save();next()};
cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const tinTurn=d=>{const n=tinPages();tinP=(tinP+d+n)%n;tinI='';SND.page()},shopTurn=d=>{shopI=(shopI+d+6)%6;SND.page()};
const keys={};
const keyOf=e=>e.key.length===1?e.key.toLowerCase():e.key;
window.addEventListener('keydown',e=>{const k=keyOf(e);if(e.ctrlKey||e.metaKey||e.altKey||document.activeElement===snd&&(k===' '||k==='Enter'))return;let u=1;const L=k==='ArrowLeft'||k==='a',Rr=k==='ArrowRight'||k==='d',ok=k===' '||k==='Enter';if(k==='m')setMute(!B.mute);
 else if(!panel&&scr==='wash'&&(L||Rr)){wake();keys[L?'l':'r']=1;froze=false;B.seen.rock=1}else if(!panel&&scr==='wash'&&ok){if(!e.repeat){wake();doKnock()}}
 else if(!panel&&scr==='bank'&&/^[123]$/.test(k)){if(!e.repeat&&!dig){wake();dig={i:+k-1,d:0};keyDig=k;SND.dig()}}
 else if(k==='Escape'&&panel)panel=null;else if((L||Rr)&&buttons.length){const o=order(),i=o.indexOf(kf&&buttons.find(b=>b.id===kf));kf=o[(i+(L?o.length-1:1)+(i<0&&L?1:0))%o.length].id;say(kf)}
 else if(ok&&!e.repeat){wake();const b=buttons.find(b=>b.id===kf)||buttons.find(b=>b.main);if(b)b.f();else if(!panel)poke()}else u=0;if(u){e.preventDefault();idle=0}});
const order=()=>buttons.slice().sort((a,b)=>a.y-b.y||a.x-b.x);
window.addEventListener('keyup',e=>{const k=keyOf(e);if(k==='ArrowLeft'||k==='a')keys.l=0;if(k==='ArrowRight'||k==='d')keys.r=0;if(P&&!press&&scr==='wash'&&!keys.l&&!keys.r)P.aim=0;if(k===keyDig){keyDig=0;release()}});
window.addEventListener('blur',()=>{keys.l=keys.r=0;if(keyDig){keyDig=0;if(dig)dig.back=1}});

/* ---------- time */
const spill=()=>{const px=PX+P.tilt*R*.075;for(const q of P.out){const sd=q.x>0?1:-1,G=isGold(q.k);add({k:'grain',q,x:px+q.x*R*1.08,y:PY+q.y*R*SQ,vx:sd*(40+Math.random()*70)*R/160+q.vx*12,vy:(-20+Math.random()*50)*R/160,d:G?1.5:.7+Math.random()*.5,g:G})}P.out.length=0;let nl=0;for(const e of P.ev){if(e.k==='lost'){if(P.rev){if(nl++<2)ting(4+Math.floor((1-P.g.length/150)*14)+nl,.09)}else{if(nl++<2)SND.lost();const sd=e.q.x>0?1:-1;add({k:'loss',sd,x:px+e.q.x*R*1.02,y:PY+e.q.y*R*SQ,d:.6})}}else if(e.k==='sunk')SND.sunk(nl++);else if(e.k==='crack')e.q.k===ICE?SND.icy():SND.crack();else if(e.k==='hop'){SND.ribbit();add({k:'frog',x:PX,y:PY,sd:Math.random()<.5?-1:1,d:1})}else if(e.k==='mill')SND.mill()}P.ev.length=0};
const tick=dt=>{now+=dt;sT+=dt;idle+=dt;bubT+=dt;showDig=Math.max(0,showDig-dt);litT=Math.min(1,litT+dt*.7);trip=Math.max(0,trip-dt*1.6);shake=Math.max(0,shake-dt);pop=Math.max(0,pop-dt*2);if(press&&!press.off)press.t+=dt;
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(f.at>0){f.at-=dt;continue}f.t+=dt;if(f.k==='grain'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=190*dt*R/160;f.vx*=1-dt*2.4;if(f.t>.34&&!f.w){f.w=1;f.vy=26+Math.random()*20;f.vx=(Math.random()-.35)*44;if(f.g||Math.random()<.12)SND.plip()}if(f.w)f.vy=Math.min(f.vy,46)}if(f.t>=f.d)fx.splice(i,1)}
 if(panel){hum();music();return}
 if(scr==='wash'&&P){if(keys.l||keys.r)P.aim=clamp(P.aim+(keys.r?1:-1)*dt*9,-1,1);if(coast>0&&(coast-=dt)<=0)P.aim=0;if(!press&&!keys.l&&!keys.r){keyT+=dt;if(keyT>1.1&&P.calm>.5)froze=true}else keyT=0;
  if(!froze){acc=Math.min(acc+dt,.1*Math.max(1,speed));let n=0;while(acc>=1/60){acc-=1/60;stepPan(P);n++}if(n){count(P);spill()}if(P.rev?P.g.length<=4:washed(P)){if(P.rev){P.g.length=0;flow={i:6,t:0};go('flow');SND.big()}else finish()}}}
 else if(scr==='fill'){if(sT>.75)startWash()}
 else if(scr==='tally'){const T=tally;for(const q of T.G)if(!q.fly){const k=Math.min(1,dt*7);q.x+=(q.tx-q.x)*k;q.y+=(q.ty-q.y)*k;q.d=0}for(const q of P.g)if(q.item){const k=Math.min(1,dt*6);q.x-=q.x*k;q.y+=(-.56-q.y)*k;q.d=0}P.tilt*=1-dt*8;P.s*=1-dt*6;P.w=0;P.mud*=1-dt*6;if(sT>.75&&!T.done){T.c=(T.c||0)+dt;while(T.c>T.gap&&T.n<T.G.length){T.c-=T.gap;const q=T.G[T.n];q.fly=1;SND.coin(T.n,q.k);add({k:'fly',q,x:PX+q.x*R,y:PY+q.y*R*SQ,d:.55});T.n++;B.shown=Math.round(T.from+T.v*T.n/T.G.length*(T.clean?2/3:1))}if(T.n>=T.G.length&&T.c>.4){T.done=1;sT=0;B.shown=B.gold;if(T.clean){SND.clean();pop=1;for(let i=0;i<22;i++)add({k:'spark',x:PX+Math.cos(i/22*TAU)*R*1.1,y:PY+Math.sin(i/22*TAU)*R*SQ*1.1,d:.6+Math.random()*.6})}}}if(T.done&&sT>(T.clean||T.lost?1.5:.7))next()}
 else if(scr==='bank'&&dig){const D=dig,sh=SHOVELS[B.sh],tol=1.02+B.sh*.012;if(D.dip&&!D.back){D.d+=dt*1.6;if(D.d>.17){D.back=1;SND.tap();puff&&puff(.05,.1,1200)}}else if(D.back){D.d-=dt*1.4;if(D.d<=0)dig=null}else if(D.go){D.gt+=dt;if(D.gt>.42){const f=D.d;dig=null;scoop(D.i,Math.min(1,f),!!D.clang)}}else{const o=D.d;D.d+=dt*.78*sh.sp*(o>.8?.8:1);if(Math.floor(o*7)!==Math.floor(D.d*7))SND.dig();if(B.sh===4&&D.d>.86&&o<=.86)ting(8,.08);if(D.d>=tol){D.d=1;D.clang=1;SND.clang();shake=.4;D.go=1;D.gt=-.25;B.seen.dig=1}}}
 else if(scr==='flow'){const F=flow;F.t+=dt;if(F.t>2.5){F.t=0;F.i--;if(F.i<0){B.end=1;for(let i=0;i<7;i++)B.thanks[i]=1;B.open=6;B.place=0;if(!B.tin.plug){B.tin.plug=1;B.q.push('plug')}save();flow=null;go('card');SND.big();say('The river keeps the change.')}else{[0,3,6].forEach((a,i)=>ting(a+(6-F.i),.13,i*.1,2));}}else if(F.i>0&&F.t>1.2&&!pl[F.i-1])place(F.i-1)}
 hum();music()};
const frame=t=>{raf=requestAnimationFrame(frame);if(!last)last=t;const ms=t-last;last=t;const dt=Math.min(.05,ms/1000)*speed;tick(dt);const a=performance.now();draw();const c=performance.now()-a;slow=c>17?slow+1:Math.max(0,slow-1);if(slow>60&&low>.6){low-=.25;slow=0;size()}};

/* ---------- drawing it all */
const btn=(id,x,y,w,h,f,o={})=>{const a=Math.max(0,44-w)/2,b=Math.max(0,44-h)/2;buttons.push({id,x:x-a,y:y-b,w:w+a*2,h:h+b*2,f,main:o.main})};
const pill=(id,x,y,w,h,t,f,o={})=>{plate(x,y,w,h,o.c||'#1f6f7c',h/2,o.gold||kf===id?GOLD:COPPER);const s=fit(t,w-(o.coin?44:18),o.size||18);if(o.coin){g.font=`700 ${s}px ${FONT}`;const tw=g.measureText(t).width;grain(x+w/2-tw/2-3,y+h/2,20);text(t,x+w/2+11,y+h/2+1,s,{c:o.tc})}else text(t,x+w/2,y+h/2+1,s,{c:o.tc});if(kf===id){g.strokeStyle='#fff6c8';g.lineWidth=2.5;g.beginPath();g.roundRect(x-4,y-4,w+8,h+8,h/2+4);g.stroke()}btn(id,x,y,w,h,f,o)};
const roundBtn=(id,x,y,r,draw,f,o={})=>{if(o.glow){const s=r*(3+Math.sin(now*4)*.3);put(GLOW,x,y,s)}ink=g;METAL=o.glow||kf===id?GOLD:COPPER;cell(oval(x,y,r),o.c||'#1f5f78',y-r,y+r,{w:2.6});METAL=COPPER;draw(x,y,r);if(kf===id){g.strokeStyle='#fff6c8';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r+4,0,TAU);g.stroke()}btn(id,x-r,y-r,r*2,r*2,f,o)};
const bubble=(i,t,x,y,mw,tap)=>{if(panel)return y;const s=wide?18:16.5,w=Math.min(mw,wide?380:mw),l=even(t,w-30,s),bw=Math.min(w,Math.max(...l.map(a=>g.measureText(a).width))+32),lh=s*1.22,h=l.length*lh+20+(tap?6:0),X=clamp(x-34,8,W-bw-8),Y=Math.max(it+50,y-h);ink=g;METAL=COPPER;g.fillStyle='rgba(6,24,34,.25)';g.beginPath();g.roundRect(X,Y+4,bw,h,16);g.fill();const p=new Path2D();p.roundRect(X,Y,bw,h,16);const q=new Path2D();q.moveTo(x-7,Y+h-2);q.lineTo(x-2,Y+h+13);q.lineTo(x+11,Y+h-2);q.closePath();cell(q,'#fbf1da',Y,Y+h+12,{w:2});cell(p,'#fbf1da',Y,Y+h,{w:2.2,b:-.05});g.fillStyle='#fbf1da';g.fillRect(x-4,Y+h-4,12,5);l.forEach((a,j)=>text(a,X+bw/2,Y+11+lh*(j+.5),s,{o:0,c:'#2a1a20',w:600}));if(tap){const b=Math.sin(now*5)*2;g.fillStyle='#c9503c';g.beginPath();g.moveTo(X+bw-22,Y+h-14+b);g.lineTo(X+bw-10,Y+h-14+b);g.lineTo(X+bw-16,Y+h-7+b);g.fill()}return Y};
const speaker=()=>{const y=RY-(wide?0:0)+3;return[FX,y]};
const icons={shop:(x,y,r)=>{g.save();g.translate(x,y+1);g.scale(r/25,r/25);ink=g;cell(oval(0,-2,14,9),PANLOOK[B.pan].rim,-11,7,{w:1.8,e:3});cell(oval(0,-2.6,10,6),PANLOOK[B.pan].in,-9,4,{w:1.4,flat:1});g.restore();grain(x+r*.34,y+r*.36,r*.7,PICK)},tin:(x,y,r)=>{g.save();g.translate(x,y);g.scale(r/25,r/25);ink=g;cell(way([[-14,-5],[14,-5],[14,12],[-14,12]],0,1),'#c9503c',-5,12,{w:1.8,e:3});cell(way([[-14,-5],[-10,-14],[18,-14],[14,-5]],0,1),'#e8956a',-14,-5,{w:1.8,e:3});g.restore();grain(x,y+r*.14,r*.4,PICK)},map:(x,y,r)=>{g.save();g.translate(x,y);g.scale(r/25,r/25);g.strokeStyle='#0c2a3a';g.lineWidth=8;g.lineCap='round';const p=way([[-10,15],[12,8],[-12,-3],[8,-14]],1);g.stroke(p);g.strokeStyle='#7fe0e0';g.lineWidth=5;g.stroke(p);g.restore()}};
const hud=()=>{const y=it+27,t=num(B.shown||0),s=24+pop*4;g.font=`700 ${s}px ${NUMF}`;const w=g.measureText(t).width;plate(10,y-19,w+50,38,'#123f54',19,B.end?GOLD:COPPER);grain(30,y,27+pop*8,PICK);text(t,46,y+1,s,{al:'left',o:0,c:'#ffe28a',f:NUMF});
 g.save();g.translate(W-29,y+1);ink=g;METAL=COPPER;cell(oval(0,0,20),'#123f54',-20,20,{w:2.4});g.fillStyle=g.strokeStyle=B.mute?'#8fa0a8':'#fdf3dc';g.beginPath();g.moveTo(-10,-4);g.lineTo(-5,-4);g.lineTo(1,-9);g.lineTo(1,9);g.lineTo(-5,4);g.lineTo(-10,4);g.fill();g.lineWidth=2.2;g.lineCap='round';if(B.mute){g.beginPath();g.moveTo(5,-4);g.lineTo(12,4);g.moveTo(12,-4);g.lineTo(5,4);g.stroke()}else for(const r of[5,10]){g.beginPath();g.arc(2,0,r,-.8,.8);g.stroke()}g.restore()};
const drawFx=()=>{for(const f of fx){if(f.at>0)continue;const u=f.t/f.d;if(f.k==='grain'){const s=2.5*KIND[f.q.k].r*R*f.q.s;if(f.w){g.globalAlpha=(1-u)*(f.g?1:.75)}if(f.w&&f.t<.62){g.strokeStyle='rgba(235,255,252,.7)';g.lineWidth=1.4;const r=(f.t-.34)*44;g.beginPath();g.ellipse(f.x,f.y,r+2,(r+2)*.5,0,0,TAU);g.stroke()}if(f.q.item)thing(f.q.item,f.x,f.y,R*.4,1-u);else put(bead(f.q.k,(f.q.c*4|0)%2,P?P.o.place:0),f.x,f.y,s,g.globalAlpha);if(f.g&&(!P||P.rev))put(STAR,f.x,f.y,s*1.6*Math.abs(Math.sin(f.t*9)),1-u);g.globalAlpha=1}
  else if(f.k==='fly'){const e=u*u*(3-2*u),x=mixn(f.x,30,e)+Math.sin(u*Math.PI)*50*(f.x>W/2?1:-.2),y=mixn(f.y,it+27,e),s=2.5*KIND[f.q.k].r*R*(1-e*.35);put(bead(f.q.k,0,0),x,y,Math.max(9,s));put(STAR,x,y,s*1.1,.7)}
  else if(f.k==='loss'){g.globalAlpha=1-u;g.strokeStyle='#ff8a3c';g.lineWidth=5*(1-u)+1;g.beginPath();g.ellipse(f.x,f.y,R*(.05+.17*u),R*(.045+.14*u),0,0,TAU);g.stroke();g.globalAlpha=1}
  else if(f.k==='spark')put(STAR,f.x,f.y-u*16,20*Math.sin(u*Math.PI));
  else if(f.k==='frog'){const x=f.x+f.sd*u*R*1.7,y=f.y-Math.sin(u*Math.PI)*R*1.1+u*R*.3;g.save();g.translate(x,y);g.rotate(f.sd*u*.8);g.scale(R/150,R/150);ink=g;for(const d of[-1,1])cell(way([[d*12,10],[d*30,20],[d*26,40],[d*14,26]]),'#3f9a4a',0,30,{w:1.8,e:4});cell(oval(0,8,24,20),'#58b84a',-14,30,{w:2});for(const d of[-1,1])cell(oval(d*12,-12,8),'#fffbe0',-22,-4,{w:1.8,flat:1});g.restore()}}};
const hints=()=>{if(panel||press)return;hintT+=1;const y=Math.min(PY+R*.36,Hb-58);
 if(scr==='wash'&&P&&!B.seen.rock&&sT>.5){const u=sT-.5,x=Math.sin(u*3.4)*R*.62;hand(PX+x,y,1,clamp(u*3))}
 else if(scr==='wash'&&P&&P.rev&&idle>1.2)hand(PX+Math.sin(sT*3.4)*R*.62,y,1);
 else if(scr==='wash'&&P&&!B.seen.knock&&P.g.some(q=>q.k===CLAY||q.k===ICE||q.f)&&sT>1.2&&(idle>.7||froze)){const q=P.g.find(q=>q.k===CLAY||q.k===ICE)||{x:0,y:.1};hand(PX+q.x*R*.7,PY+q.y*R*.6,(now*1.7)%1<.42,1)}
 else if(scr==='wash'&&froze&&idle>5&&B.seen.rock)hand(PX+Math.sin(sT*3.4)*R*.5,y,1,.85);
 else if(scr==='bank'&&!dig&&(!B.seen.dig&&sT>.9||idle>7&&!canBuy()||showDig>0)){const q=BANK.box,i=BANK.best,o=BANK.cols[i],u=(now*.62)%1.5,x=q.x+i*(q.cw+q.gap)+q.cw/2,d=clamp(u/.95),ry=o.rock*(q.h-26)+6;if(u<1.25){g.globalAlpha=.6;shovel(B.sh,x,q.y+d*ry*.93,q.cw*.3,u>.92);g.globalAlpha=1}hand(x+12,q.y+q.h*.42,u<.95,u>1.3?0:1)}
 else if(scr==='bank'&&!B.seen.shop&&canBuy()&&sT>1){const b=buttons.find(b=>b.id==='The barrow');if(b)hand(b.x+b.w*.82,b.y+b.h*.78,(now*1.4)%1<.4,1)}
 else if(scr==='bank'&&B.open>B.place&&!B.seen.map&&sT>.8){const b=buttons.find(b=>b.id==='The river');if(b)hand(b.x+b.w*.82,b.y+b.h*.78,(now*1.4)%1<.4,1)}};
const draw=()=>{buttons=[];g.setTransform(dpr*Zs(),0,0,dpr*Zs(),0,0);const sk=shake>0&&!calm()?Math.sin(now*60)*shake*7:0;g.save();g.translate(sk,0);const L=B.place;
 if(scr==='flow'){const F=flow,w=clamp(F.t/1.7);drawPlace(F.i,{gold:1,wipe:w});const p=FX;doll(F.i,p,RY+3,FS,1,w>.45?GOLD:COPPER,0,{wave:1,hop:calm()?0:Math.abs(Math.sin(now*6))*7});for(let k=0;k<26;k++){const u=(k*.618+F.t*.7)%1;put(STAR,(k*97%W),RY+u*(H-RY),14*Math.sin(u*Math.PI))}if(F.t<.35){g.fillStyle=`rgba(255,240,180,${(1-F.t/.35)*.8})`;g.fillRect(-20,0,W+40,H)}text(PLACES[F.i].n,W/2,Math.min(Hb-40,PY+R*.5),wide?34:27,{c:'#ffe9a0'});g.restore();hud();return}
 drawPlace(L);
 const glad=B.thanks[L]||B.end?1:0,tk=scr==='talk'&&sT<1.6?1:0;if(scr!=='card')doll(L,FX,RY+3,FS,glad||L===6?1:0,B.end||B.thanks[L]?GOLD:COPPER,tk,{look:scr==='wash'?2:0,wave:B.end&&sT<3||scr==='talk'&&talk.then==='bank',hop:!calm()&&scr==='talk'&&talk.then==='bank'?Math.abs(Math.sin(now*7))*5:0});
 if(L<6&&B.thanks[L]&&LOST[L]!=='tail'&&LOST[L]!=='hand')thing(LOST[L],FX+30*FS,RY-22*FS,24*FS);
 if(scr==='wash'&&P){if(P.mill>2.5&&!froze){for(let k=0;k<3;k++){const u=clamp((P.mill-2.5-k*.12)/.9);if(u>0&&u<1){g.strokeStyle=`rgba(240,255,252,${.8*(1-u*.5)})`;g.lineWidth=4-k;const x0=LX+48*place(2).L.s,x=mixn(x0,PX-R*1.1,u),y=mixn(RY+8,PY,u);g.beginPath();g.ellipse(x,y,18+u*R*.5,6+u*R*.24,0,Math.PI*.1,Math.PI*.9);g.stroke()}}}drawPan(P,P.rev?{}:{});if(P.rev){text('',0,0,10)}}
 if(scr==='fill'){const u=clamp(sT/.7);drawPan(P,{a:clamp(u*2),dy:(1-u)*(1-u)*70});if(u<.8)for(let k=0;k<26;k++){const v=clamp(u*1.5-(k%7)*.06);put(bead([SAND,GRIT,PEB,FLAKE][k%9===0?3:k%3],k%4,L),PX+(k*53%100-50)/50*R*.6,PY-R*1.5*(1-v)+(k%5)*6,R*.14,v<1?1:0)}}
 if(scr==='tally'){drawPan(P,{sweep:clamp(sT/.5+(tally.done?9:0)),a:1});const T=tally,y=Math.max(PY-R*1.02,RY+6);if(T.n>0||T.done){text('+'+num(Math.round(T.v*(T.done?1:T.n/T.G.length*(T.clean?2/3:1)))),PX,PY-4,wide?48:42,{c:'#ffe28a',o:7})}if(T.done){const w=clamp(sT*5);g.globalAlpha=w;const l=T.clean?['Not a speck lost:','half as much again']:T.lost?[T.lost===1?'The river keeps one speck.':`The river keeps ${T.lost} specks.`,'For now.']:[],s=fit('The river keeps 22 specks.',R*1.6,20);l.forEach((a,i)=>text(a,PX,PY+36+i*s*1.2,s,{c:T.clean?'#fff':'#d8f4f4'}));g.globalAlpha=1}}
 if(scr==='talk'&&talk.then==='bank'||scr==='find'){const c=panOf(B.pan,R);g.save();g.translate(PX,PY);g.scale(1,SQ);g.drawImage(c.c,-c.S/2,-c.S/2,c.S,c.S);g.restore()}
 if(scr==='bank'&&BANK){drawBank(clamp(sT*4));const y=Hb-30,r=25,show=[['The barrow','shop',B.washes>0],['The tin','tin',Object.keys(B.tin).length>0],['The river','map',B.open>0]].filter(a=>a[2]),gp=wide?76:66;if(!dig)show.forEach((a,i)=>{const x=W/2+(i-(show.length-1)/2)*gp;roundBtn(a[0],x,y,r,icons[a[1]],()=>open(a[1]),{glow:a[1]==='shop'?canBuy():a[1]==='map'?B.open>L&&B.open===L+1&&!(B.end):false})})}
 // what people say
 const bw=Math.min(wide?380:W-24,W-16),by=Math.max(RY-116*FS,it+118);
 if(scr==='talk'){bubble(talk.i,talk.l[talk.n],FX+4,by,bw,1)}
 else if(scr==='wash'&&P&&!P.rev&&L<6&&!B.end&&B.cnt[L]<2&&sT>(B.washes?.3:3)){const t=FOLK[L].hi[B.cnt[L]];if(t&&sT<9+(B.washes?0:3))bubble(L,t,FX+4,by,bw)}
 else if(scr==='bank'&&L<6&&!B.thanks[L]&&B.tin[BATH[L]]&&sT<7&&sT>.3&&!dig)bubble(L,FOLK[L].clue,FX+4,by,bw);
 drawFx();
 if(scr==='find'){const k=B.q[0],F=FINDS[k],u=clamp(sT*2.6),e=1-Math.pow(1-u,3);g.fillStyle=`rgba(6,24,36,${.8*u})`;g.fillRect(-20,-20,W+40,H+40);const cy=it+(Hb-it)*.4,s=Math.min(W*.46,(Hb-it)*.38,250);if(!calm()){g.save();g.translate(W/2,cy);g.rotate(now*.16);for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle='rgba(255,222,120,.13)';g.beginPath();g.moveTo(0,0);g.lineTo(-s*.16,-s*1.1);g.lineTo(s*.16,-s*1.1);g.fill()}g.restore()}put(GLOW,W/2,cy,s*1.9*e);thing(k,W/2,cy+(1-e)*60,s*(.4+.6*e),1,Math.sin(now*1.3)*.06);text(F.n,W/2,cy+s*.66,wide?32:26,{c:'#ffe28a'});const i=LOST.indexOf(k),t=i>=0?`${FOLK[i].n} has been looking for this.`:F.t;even(t,Math.min(W-50,460),18).forEach((a,j)=>text(a,W/2,cy+s*.66+32+j*23,18,{w:600}));if(sT>.7)pill('Take it',W/2-80,Math.min(cy+s*.66+92,Hb-50),160,46,i>=0?'Give it back':'Keep it',()=>took(),{main:1,gold:1,c:'#c9503c'})}
 if(scr==='card'){const w=Math.min(W-28,430),h=236,x=(W-w)/2,y=clamp(it+(Hb-it)*.5-h/2,it+56,Hb-h-4);for(let i=0;i<7;i++)doll(i,W/2+(i-3)*Math.min(W/7.4,100),RY+4-(i%2)*7,FS*(wide?.8:.56),1,GOLD,0,{wave:1,hop:calm()?0:Math.abs(Math.sin(now*5+i))*7});if(sT>1.1){const Y=Math.max(y,RY+14);plate(x,Y,w,Math.min(h,Hb-Y),'#1a5a6c',20,GOLD);text('The river keeps the change',W/2,Y+36,fit('The river keeps the change',w-36,30),{c:'#ffe28a'});const l=['All of it. It shines from the spring to the ford.',`You washed ${B.washes} pans and found ${Object.keys(B.tin).length} of ${ALLF.length} lost things.`];let yy=Y+70;for(const t of l)for(const q of even(t,w-44,17)){text(q,W/2,yy,17,{w:600,o:0});yy+=22}pill('Go on washing',W/2-92,Math.min(Y+h-58,Hb-54),184,46,'Go on washing',()=>home(),{main:1,gold:1,c:'#c9503c'})}}
 g.restore();if(trip>0){g.fillStyle=`rgba(230,250,246,${trip*.9})`;g.fillRect(0,0,W,H);text(PLACES[L].n,W/2,it+(Hb-it)*.4,30,{c:'#fff'})}
 if(panel)PANELS[panel]();if(scr!=='find'||panel)hud();else hud();hints()};
const Zs=()=>Z;
/* cards. They hold still, and nothing in them scrolls */
const sheet=(t,mh=640)=>{buttons=[];g.fillStyle='rgba(6,24,36,.66)';g.fillRect(0,0,W,H);const w=Math.min(W-16,560),y0=it+54,h=Math.min(Hb-y0,mh),y=y0+(Hb-y0-h)/2,x=(W-w)/2;plate(x,y,w,h,'#174f63',20,GOLD);text(t,x+20,y+27,23,{al:'left',c:'#ffe28a'});roundBtn('Close',x+w-28,y+27,22,(a,b)=>{g.strokeStyle='#fdf3dc';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(a-7,b-7);g.lineTo(a+7,b+7);g.moveTo(a+7,b-7);g.lineTo(a-7,b+7);g.stroke()},()=>{panel=null;SND.page()},{c:'#a8432f'});return{x,y,w,h}};
const arrow=(id,x,y,d,f)=>roundBtn(id,x,y,22,(a,b)=>{g.strokeStyle='#fdf3dc';g.lineWidth=3.4;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(a-d*4,b-8);g.lineTo(a+d*5,b);g.lineTo(a-d*4,b+8);g.stroke()},f);
const tinPages=()=>Math.ceil(ALLF.length/12);
const PANELS={
 shop(){const q=sheet('The barrow',500),h=(q.h-62)/2,i=shopI,p=PANS[i],own=B.pans[i];const row=(y,pic,n,t,price,has,use,f,id)=>{ink=g;METAL=COPPER;const z=new Path2D();z.roundRect(q.x+10,y,q.w-20,h-6,14);cell(z,'#123f54',y,y+h,{w:1.8,e:6});const pw=Math.min(q.w*.43,220),r=Math.min(h*.36,pw*.36),cx=q.x+14+pw/2,cy=y+h/2-3;pic(cx,cy,r,y+h-38);const tx=q.x+22+pw,tw=q.w-pw-42;const ls=wrap(t,tw,16,600),bh=26+19*Math.max(ls.length,tw<190?3:2)+56;let yy=y+(h-6-bh)/2+12;const by=yy+bh-56;text(n,tx,yy,fit(n,tw,21),{al:'left',c:'#ffe28a',o:0});yy+=22;for(const l of ls){text(l,tx,yy,16,{al:'left',w:600,o:0});yy+=19}const bw=Math.min(tw,170);if(price===null)return;if(has)pill(id,tx,by,bw,44,use?'In use':'Use this',f,{c:use?'#2a5a5c':'#2f8f78',gold:!use});else pill(id,tx,by,bw,44,num(price),f,{coin:1,c:B.gold>=price?'#c9503c':'#3a5060',gold:B.gold>=price,tc:B.gold>=price?'#fff':'#b8c8cc'})};
  row(q.y+54,(x,y,r,ay)=>{y-=24;r*=.84;const c=panOf(i,Math.round(r));if(!own&&B.gold<p.c)g.globalAlpha=.55;g.save();g.translate(x,y);g.scale(1,SQ);g.drawImage(c.c,-c.S/2,-c.S/2,c.S,c.S);g.restore();g.globalAlpha=1;arrow('Pan before',x-32,ay,-1,()=>shopTurn(-1));arrow('Next pan',x+32,ay,1,()=>shopTurn(1))},p.n,p.t,p.c,own,i===B.pan,()=>buyPan(i),'Take this pan');
  const s=Math.min(4,B.sh+1),best=B.sh===4,S=SHOVELS[s];row(q.y+54+h,(x,y,r)=>{if(!best&&B.gold<S.c)g.globalAlpha=.55;shovel(s,x,y+h*.34,h*.17,0);g.globalAlpha=1},S.n,best?S.t+' There is no better one.':S.t,best?null:S.c,0,0,buyShovel,'Take this shovel')},
 tin(){const q=sheet('Lost and found',620),n=12,cols=4,rows=Math.ceil(n/cols),fh=78,top=q.y+54,ah=q.h-54-fh-52,cw=(q.w-24)/cols,ch=ah/rows,got=ALLF.filter(k=>B.tin[k]).length;text(`${got} of ${ALLF.length}`,q.x+q.w-62,q.y+28,17,{al:'right',o:0});
  ALLF.slice(tinP*n,tinP*n+n).forEach((k,i)=>{const x=q.x+12+(i%cols)*cw,y=top+Math.floor(i/cols)*ch,s=Math.min(cw,ch)-8;ink=g;METAL=tinI===k||kf===k?GOLD:COPPER;const z=new Path2D();z.roundRect(x+3,y+3,cw-6,ch-6,10);cell(z,B.tin[k]?'#1f6f7c':'#123446',y,y+ch,{w:tinI===k?2.6:1.5,e:5});METAL=COPPER;if(B.tin[k])thing(k,x+cw/2,y+ch/2,s);else text('?',x+cw/2,y+ch/2,Math.min(24,s*.5),{c:'#4f7f8f',o:0});btn(k,x+3,y+3,cw-6,ch-6,()=>{tinI=k;SND.tap()})});
  const fy=q.y+q.h-fh-46;const k=tinI;if(k){text(B.tin[k]?FINDS[k].n:'Still in the river',W/2,fy+12,19,{c:'#ffe28a',o:0});if(B.tin[k]){const j=LOST.indexOf(k);wrap(j>=0?'Back with '+FOLK[j].n+'.':FINDS[k].t,q.w-40,16,600).slice(0,2).forEach((a,i)=>text(a,W/2,fy+36+i*19,16,{w:600,o:0}))}}
  const y=q.y+q.h-28;arrow('Page before',W/2-62,y,-1,()=>tinTurn(-1));arrow('Next page',W/2+62,y,1,()=>tinTurn(1));text(`${tinP+1} / ${tinPages()}`,W/2,y+1,17,{o:0})},
 map(){const q=sheet('Up the river',640),top=q.y+58,rh=(q.h-66)/7,at=i=>[q.x+q.w*(i%2?.6:.4),top+rh*(6-i+.5)];const pts=[];for(let i=-1;i<8;i++){const a=at(clamp(i,0,6));pts.push([a[0]+(i<0?-40:i>6?0:0),a[1]+(i<0?rh*.4:0)])}const p=way(pts,1);g.save();g.lineCap='round';g.lineWidth=17;g.strokeStyle='#24140e';g.stroke(p);g.lineWidth=13;g.strokeStyle='#2aa3aa';g.stroke(p);g.lineWidth=2.4;g.setLineDash([12,16]);g.lineDashOffset=now*16;g.strokeStyle=B.end?'#ffe28a':'#bff0ee';g.stroke(p);g.restore();
  for(let i=0;i<7;i++){const[a,b]=at(i),on=i<=B.open,r=Math.min(24,rh*.46);roundBtn(PLACES[i].n,a,b,r,(x,y)=>{if(on&&i<6)thing(B.tin[BATH[i]]?BATH[i]:'thimble',x,y,B.tin[BATH[i]]?r*1.4:.01);if(!on)text('?',x,y+1,18,{c:'#6f9aa8',o:0});if(i===B.place)grain(x+r*.75,y-r*.75,17,PICK)},()=>{if(on){if(i===B.place){panel=null}else travel(i)}else SND.no()},{c:on?PAL[i].hl[1]:'#1a3a48',glow:on&&i===B.open&&i!==B.place&&!B.end});const lf=!(i%2),tx=a+(lf?-1:1)*(r+11),al=lf?'right':'left',tw=q.w*.4-r-20;text(on?PLACES[i].n:'Further up',tx,b-(on&&B.clean[i]?8:0),fit(on?PLACES[i].n:'Further up',tw,18),{al,c:i===B.place?'#ffe28a':on?'#fdf3dc':'#8fb0bc'});if(on&&B.clean[i])text(B.clean[i]===1?'1 perfect pan':B.clean[i]+' perfect pans',tx,b+11,14,{al,w:600,c:'#d8ecec'})}}};

const pause=()=>{alive=false;if(press){letGo();press=null}keys.l=keys.r=0;if(P)P.aim=0;froze=true;if(dig&&!dig.go)dig=null;save();if(raf)cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{if(alive&&raf)return;alive=true;last=0;if(AC&&!B.mute)AC.resume();if(!raf)raf=requestAnimationFrame(frame)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else resume()});window.addEventListener('pagehide',save);
const size=()=>{const e=getComputedStyle(document.getElementById('probe'));Z=clamp(Math.min(Page.innerWidth/1180,Page.innerHeight/760),1,2.6);it=(parseFloat(e.paddingTop)||0)/Z;ib=(parseFloat(e.paddingBottom)||0)/Z;W=Page.innerWidth/Z;H=Page.innerHeight/Z;const pr=Math.min(2,window.devicePixelRatio||1)*low;cv.width=Math.round(Page.innerWidth*pr);cv.height=Math.round(Page.innerHeight*pr);dpr=pr;wide=W>700;Hb=H-ib-46;if(ib<4)Hb=H-46;RY=Math.round(it+(Hb-it)*(wide?.44:.42));R=Math.min(W*.405,(Hb-RY)*.5);PX=W/2;PY=RY+(Hb-RY)*.54;FS=clamp((RY-it)/250,.72,1.35);LX=wide?W/2+20:W*.66;FX=wide?W/2-Math.min(270,W*.24):W*.17;for(const k in pl)delete pl[k];for(const k in panPic)delete panPic[k];for(const k in PICS)delete PICS[k];BEADS={};SHEET=null;snd.style.left=(W-51)*Z+'px';snd.style.top=(it+6)*Z+'px';snd.style.width=snd.style.height=44*Z+'px';if(!GLOW){GLOW=soft('rgba(255,226,130,.75)','rgba(255,226,130,0)');PUFF=[soft('rgba(120,84,56,.9)','rgba(120,84,56,0)'),soft('rgba(176,140,98,.8)','rgba(176,140,98,0)')];STAR=starry()}if(BANK)paintBank()};
let sizeT=0;window.addEventListener('resize',()=>{const same=Math.abs(Page.innerWidth/Z-W)<.5&&Math.abs(Page.innerHeight/Z-H)<.5;if(!same||1)size()});
const told=()=>`${PLACES[B.place].n}, ${B.gold} gold, ${B.washes} pans washed, ${Object.keys(B.tin).length} of ${ALLF.length} lost things. ${panel?'Looking at the '+panel:scr==='wash'&&P?`Washing: ${P.g.length} grains left, ${P.lostN} specks lost`:scr}`;
B.shown=B.gold;size();if(!B.washes&&!B.cur&&!B.q.length)B.cur=FIRST();if(B.q.length)go('find');else if(B.cur)startWash();else toBank();save();resume();


/* own.js */
// The River Keeps the Change: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told
});

})();
