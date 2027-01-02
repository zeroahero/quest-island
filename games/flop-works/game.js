/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM  the rules: no page, no clock, no Math.random. step(s) moves the world on by 1/60 second */
const RW=400,RH=480,G0=900,SUB=8,DT=1/60,HH=DT/SUB,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=(a,b)=>Math.sqrt(a*a+b*b),sgn=v=>v<0?-1:1;
const rnd=s=>{s.seed=(s.seed+0x6D2B79F5)|0;let t=Math.imul(s.seed^s.seed>>>15,1|s.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)],rr=(s,a,b)=>a+(b-a)*rnd(s);
const ev=(s,k,o)=>{s.ev.length<400&&s.ev.push({k,...o})};

/* ---- the volunteers: sizes, weight and how they take a fall */
const DOLLS={
 bodkin:{n:'Bodkin',who:'Will try anything twice.',hr:17,sw:20,hw:15,tl:27,au:15,al:15,lu:17,ll:18,lr:6,br:13,m:1,e:.25,like:'boing',likes:'being launched'},
 dumpling:{n:'Dumpling',who:'Round, warm and hard to stop.',hr:16,sw:27,hw:23,tl:29,au:13,al:13,lu:13,ll:13,lr:7.5,br:22,m:2.1,e:.55,like:'bath',likes:'a big splash'},
 noodle:{n:'Noodle',who:'Mostly legs. Some of them knees.',hr:15,sw:17,hw:13,tl:36,au:23,al:23,lu:28,ll:29,lr:5.2,br:11,m:.95,e:.2,like:'spin',likes:'flips'},
 thimble:{n:'Granny Thimble',who:'Eighty-one. Asked to go first.',hr:17,sw:20,hw:19,tl:24,au:13,al:13,lu:13,ll:13,lr:6,br:15,m:1.05,e:.2,like:'soft',likes:'a neat landing'},
 sprig:{n:'Sprig',who:'Small, and full of straw.',hr:15,sw:14,hw:11,tl:18,au:11,al:11,lu:11,ll:11,lr:4.8,br:9,m:.55,e:.35,like:'high',likes:'going up high'},
 colonel:{n:'Colonel Twill',who:'Salutes on the way down.',hr:17,sw:25,hw:16,tl:31,au:16,al:16,lu:18,ll:19,lr:6.4,br:15,m:1.35,e:.2,like:'magnet',likes:'anything with a lever'},
 mop:{n:'Mop',who:'Lands on the hair. Every time.',hr:24,sw:17,hw:14,tl:23,au:14,al:14,lu:15,ll:15,lr:5.4,br:12,m:.9,e:.4,like:'mess',likes:'a proper mess'},
 purl:{n:'Purl',who:'Trained dancer. Untrained faller.',hr:16,sw:17,hw:14,tl:27,au:18,al:17,lu:21,ll:22,lr:5,br:11,m:.85,e:.25,like:'record',likes:'music'},
 pompom:{n:'Madame Pompom',who:'A judge. Has waited years for this.',hr:18,sw:19,hw:22,tl:27,au:14,al:14,lu:14,ll:15,lr:6,br:16,m:1.1,e:.4,like:'spin',likes:'flips, of course'},
 prof:{n:'Professor Loft',who:'A judge. Brought a tape measure.',hr:17,sw:18,hw:14,tl:33,au:18,al:18,lu:20,ll:21,lr:5.4,br:12,m:1,e:.2,like:'high',likes:'height, naturally'},
 dot:{n:'Dot',who:'A judge. The loud one.',hr:18,sw:15,hw:13,tl:19,au:11,al:11,lu:11,ll:11,lr:5.2,br:11,m:.7,e:.45,like:'mess',likes:'MESS'}
};
/* points of a body: 0 head 1,2 shoulders 3,4 hips 5 elbow 6 hand 7 elbow 8 hand 9 knee 10 foot 11 knee 12 foot 13 belly */
/* every point has every field from the start, so the engine can keep them fast */
class Pt{constructor(x,y,r,m){const o=.5;this.x=o;this.y=o;this.px=o;this.py=o;this.vx=o;this.vy=o;this.w=o;this.m=o;this.r=o;this.r0=o;this.mu=o;this.e=o;this.nx=o;this.ny=o;this.cv=o;this.ce=o;this.bx=o;this.by=o;this.hot=o;this.hit=o;this.w0=o;this.life=o;this.ang=o;this.L=o;this.ax=o;this.ay=o;
 this.x=this.px=x;this.y=this.py=y;this.vx=this.vy=0;this.w=1/m;this.m=m;this.r=this.r0=r;this.mu=.7;this.e=.1;this.nx=this.ny=this.cv=this.ce=this.bx=this.by=this.hot=this.hit=this.w0=this.life=this.ang=this.L=this.ax=this.ay=0;this.c=0;this.d=null;this.skip=null;this.ko=null;this.on=null;this.k='';this.it=null;this.hitD=null}}
const mk=(x,y,r,m)=>new Pt(x,y,r,m);
class St{constructor(a,b,l,k,lo,hi){this.l=.5;this.l0=.5;this.k=.5;this.lo=.5;this.hi=.5;this.a=a;this.b=b;this.l=this.l0=l;this.k=k;this.lo=lo;this.hi=hi}}
const stick=(a,b,l,k=0,lo=1,hi=1)=>new St(a,b,l,k,lo,hi);
const makeDoll=(s,id,x,y,sz=1)=>{
 const D=DOLLS[id],d={id,D,sz:1,p:[],st:[],mode:'up',tone:1,out:0,still:0,rt:0,gy:RH,feet:[{x:x-9,t:1,a:0,b:0},{x:x+9,t:1,a:0,b:0}],goal:null,think:rr(s,.5,2),held:false,face:1,pose:'idle',pt:0,ph:rnd(s)*6,
  air:0,ground:0,fl:null,fray:0,seam:0,patched:0,wet:0,cus:0,fizz:0,bals:[],bub:0,dance:0,laugh:0,sneeze:0,stuck:0,tele:0,grow:1,growT:0,look:0,mood:'ok',mt:0,say:null,ang:0,la:0,hit:0,sleep:0,mem:null,fails:0,ghost:0,bv:0,lastBy:null,cupT:0,hangT:0,hang:null,cx:x,cy:y,vx:0,vy:0,om:0};
 const leg=D.lu+D.ll+D.lr,hy=y-leg,m=D.m,add=(ax,ay,r,q)=>{const p=mk(x+ax,ay,r,q*m);p.d=d;p.e=D.e;d.p.push(p)};
 const sh=hy-D.tl;
 add(0,sh-D.hr*.95,D.hr,1.1);add(-D.sw/2,sh,D.lr+1,1);add(D.sw/2,sh,D.lr+1,1);add(-D.hw/2,hy,D.lr+1,1.1);add(D.hw/2,hy,D.lr+1,1.1);
 add(-D.sw/2-3,sh+D.au,D.lr*.9,.42);add(-D.sw/2-5,sh+D.au+D.al,D.lr,.4);add(D.sw/2+3,sh+D.au,D.lr*.9,.42);add(D.sw/2+5,sh+D.au+D.al,D.lr,.4);
 add(-D.hw/2-1,hy+D.lu,D.lr,.55);add(-D.hw/2-1,hy+D.lu+D.ll,D.lr,.6);add(D.hw/2+1,hy+D.lu,D.lr,.55);add(D.hw/2+1,hy+D.lu+D.ll,D.lr,.6);
 add(0,lerp(sh,hy,.58),D.br,2);
 const p=d.p,S=(a,b,k,lo,hi)=>d.st.push(stick(p[a],p[b],hyp(p[a].x-p[b].x,p[a].y-p[b].y),k,lo,hi)),L=(a,b,l,lo,hi)=>d.st.push(stick(p[a],p[b],l,0,lo,hi));
 S(1,2);S(3,4);S(1,3);S(2,4);S(1,4);S(2,3);S(13,1);S(13,2);S(13,3);S(13,4);
 S(0,1,2e-6);S(0,2,2e-6);L(0,13,D.hr+D.tl*.55,.82,1.12);
 L(1,5,D.au);L(5,6,D.al);L(2,7,D.au);L(7,8,D.al);L(3,9,D.lu);L(9,10,D.ll);L(4,11,D.lu);L(11,12,D.ll);
 /* limits: elbows and knees don't fold flat, legs don't pass through the belly or swap sides */
 L(1,6,D.au+D.al,.42,9);L(2,8,D.au+D.al,.42,9);L(3,10,D.lu+D.ll,.5,9);L(4,12,D.lu+D.ll,.5,9);
 L(1,9,D.tl+D.lu,.52,9);L(2,11,D.tl+D.lu,.52,9);L(4,9,D.lu,.8,9);L(3,11,D.lu,.8,9);L(13,9,D.lu+D.tl*.4,.62,9);L(13,11,D.lu+D.tl*.4,.62,9);
 for(const q of p)q.r0=q.r;for(const q of d.st)q.l0=q.l;
 d.leg=d.leg0=leg;d.tm=p.reduce((a,q)=>a+q.m,0);if(sz!==1)resize(d,sz);return d};
const resize=(d,k)=>{const r=k/d.sz;d.sz=k;for(const q of d.p){q.r=q.r0*k;}for(const q of d.st)q.l=q.l0*k;d.leg=d.leg0*k};

/* ---- moving a whole body at once: every invention uses these, so nothing ever explodes */
const com=d=>{let x=0,y=0,vx=0,vy=0;for(const p of d.p){x+=p.x*p.m;y+=p.y*p.m;vx+=p.vx*p.m;vy+=p.vy*p.m}const M=d.tm;d.cx=x/M;d.cy=y/M;d.vx=vx/M;d.vy=vy/M;let L=0,I=0;for(const p of d.p){const a=p.x-d.cx,b=p.y-d.cy;L+=p.m*(a*(p.vy-d.vy)-b*(p.vx-d.vx));I+=p.m*(a*a+b*b)}d.om=L/(I||1)};
const kick=(d,vx,vy,om=0,set=true)=>{com(d);for(const p of d.p){const a=p.x-d.cx,b=p.y-d.cy;if(set){p.vx=vx-om*b+(p.vx-d.vx)*.25;p.vy=vy+om*a+(p.vy-d.vy)*.25}else{p.vx+=vx-om*b;p.vy+=vy+om*a}}};
const shift=(d,x,y)=>{com(d);const a=x-d.cx,b=y-d.cy;for(const p of d.p){p.x+=a;p.y+=b;p.px=p.x;p.py=p.y}d.cx=x;d.cy=y};
const upDir=s=>s.g<0?-1:1;

/* ---- solid things. box: middle, half sizes, turn. mv = moved by a machine, so it may push */
class Bx{constructor(x,y,hw,hh){this.x=x;this.y=y;this.hw=hw;this.hh=hh;this.c=1;this.s=0;this.mu=.7;this.e=0;this.sv=0;this.mv=0;this.om=0;this.vx=0;this.vy=0;this.k='';this.it=null;this.shelf=0;this.nog=0;this.floor=0;this.ax=0;this.ay=0;this.bx=0;this.by=0}}
const box=(x,y,hw,hh,o)=>Object.assign(new Bx(x,y,hw,hh),o);
const turn=(b,a)=>{b.c=Math.cos(a);b.s=Math.sin(a);return b};
const hitBox=(p,b)=>{ /* gives the way out in out.n and how deep in out.d, or false */
 const dx=p.x-b.x,dy=p.y-b.y,lx=dx*b.c+dy*b.s,ly=-dx*b.s+dy*b.c,ax=Math.abs(lx)-b.hw,ay=Math.abs(ly)-b.hh;if(ax>p.r||ay>p.r)return false;let nx,ny,q;
 if(ax<=0&&ay<=0){if(ax>ay){nx=sgn(lx);ny=0;q=p.r-ax}else{nx=0;ny=sgn(ly);q=p.r-ay}}
 else{const ox=Math.max(ax,0),oy=Math.max(ay,0),l=hyp(ox,oy);if(l>=p.r)return false;nx=ox/l*sgn(lx);ny=oy/l*sgn(ly);q=p.r-l}
 out.nx=nx*b.c-ny*b.s;out.ny=nx*b.s+ny*b.c;out.q=q;return true};
const out={nx:.5,ny:.5,q:.5};
const push=(s,p,b)=>{
 const nx=out.nx,ny=out.ny;const q=out.q;const rx=p.x-b.x,ry=p.y-b.y,sx=b.vx-b.om*ry+b.sv*b.c,sy=b.vy+b.om*rx+b.sv*b.s;
 const cv=(p.vx-sx)*nx+(p.vy-sy)*ny;const q2=Math.min(q,3),was=(p.x-p.px)*nx+(p.y-p.py)*ny;p.x+=nx*q2;p.y+=ny*q2;
 /* a push may stop you, or move you as fast as the machine moves. It may never throw you out faster than that */
 const vn=(p.x-p.px)*nx+(p.y-p.py)*ny,top=Math.max(0,was,(sx*nx+sy*ny)*HH)+.01;if(vn>top){p.px+=nx*(vn-top);p.py+=ny*(vn-top)}
 const tx=-ny,ty=nx,sl=(p.x-p.px-sx*HH)*tx+(p.y-p.py-sy*HH)*ty,mx=p.mu*b.mu*(q+.0004)*1.6,f=clamp(sl,-mx,mx);p.x-=tx*f;p.y-=ty*f;
 if(!p.c||cv<p.cv){p.cv=cv;p.nx=nx;p.ny=ny;p.ce=Math.max(p.e*.5,b.e);p.bx=sx;p.by=sy}p.c=1;p.on=b;
 if(p.d&&b.it)b.it.feel=Math.max(b.it.feel||0,1),p.d.on=b.it};

/* ---- loose things: balls (one point) and boxes (four points, held square) */
const ball=(s,k,x,y,r,m,o)=>{const p=mk(x,y,r,m);p.k=k;Object.assign(p,{life:9,ang:0},o);s.balls.push(p);return p};
const crate=(s,k,x,y,w,h,m,o)=>{const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const q=mk(x+a*w/2,y+b*h/2,1.5,m/4);q.mu=.8;q.e=.05;return q}),st=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)st.push(stick(p[i],p[j],hyp(p[i].x-p[j].x,p[i].y-p[j].y)));const c={k,p,st,w,h,x,y,pin:null,...o};for(const q of p)q.ko=c;s.crates.push(c);return c};
const hitCrate=(p,c)=>{const P=c.p;let best=-1e9,bi=0,bn=0,bm=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)&3];let ex=b.x-a.x,ey=b.y-a.y;const l=hyp(ex,ey)||1,nx=ey/l,ny=-ex/l,sd=(p.x-a.x)*nx+(p.y-a.y)*ny;if(sd>p.r)return false;if(sd>best){best=sd;bi=i;bn=nx;bm=ny}}
 const a=P[bi],b=P[(bi+1)&3],ex=b.x-a.x,ey=b.y-a.y,u=clamp(((p.x-a.x)*ex+(p.y-a.y)*ey)/(ex*ex+ey*ey),0,1);
 if(best>0){const qx=p.x-(a.x+ex*u),qy=p.y-(a.y+ey*u),l=hyp(qx,qy);if(l>p.r)return false}
 const q=Math.min(p.r-best,2),wa=(1-u)*(1-u)*a.w,wb=u*u*b.w,W=p.w+wa+wb,k=q/W;
 const cv=(p.vx-lerp(a.vx,b.vx,u))*bn+(p.vy-lerp(a.vy,b.vy,u))*bm;
 const sl=((p.x-p.px)-lerp(a.x-a.px,b.x-b.px,u))*-bm+((p.y-p.py)-lerp(a.y-a.py,b.y-b.py,u))*bn,f=clamp(sl,-.6*q,.6*q)/W;
 p.x+=bn*k*p.w+bm*f*p.w;p.y+=bm*k*p.w-bn*f*p.w;
 a.x-=(bn*k+bm*f)*(1-u)*a.w;a.y-=(bm*k-bn*f)*(1-u)*a.w;b.x-=(bn*k+bm*f)*u*b.w;b.y-=(bm*k-bn*f)*u*b.w;
 if(!p.c||cv<p.cv){p.cv=cv;p.nx=bn;p.ny=bm;p.ce=.05;p.bx=lerp(a.vx,b.vx,u);p.by=lerp(a.vy,b.vy,u)}p.c=1;p.on=c;return cv};
const solve=(q)=>{const a=q.a,b=q.b;let dx=b.x-a.x,dy=b.y-a.y,l=hyp(dx,dy);if(l<1e-6){dx=.01;l=.01}let t=q.l;if(q.lo!==1||q.hi!==1){if(l<q.l*q.lo)t=q.l*q.lo;else if(l>q.l*q.hi)t=q.l*q.hi;else return}
 const W=a.w+b.w;if(!W)return;const f=(l-t)/l/(W+q.k/(HH*HH));a.x+=dx*f*a.w;a.y+=dy*f*a.w;b.x-=dx*f*b.w;b.y-=dy*f*b.w};

/* ---- how high is the ground under here? The legs ask this. It works upside down too */
const groundAt=(s,x,y,me)=>{const u=upDir(s);let g=u>0?RH:0;const better=v=>{if(u>0?(v>=y-4&&v<g):(v<=y+4&&v>g))g=v};
 for(const b of s.solid)if(b.c>.97&&!b.nog&&Math.abs(x-b.x)<b.hw+3)better(b.y-u*b.hh);
 for(const c of s.crates){let a=1e9,b=-1e9,t=u>0?1e9:-1e9;for(const q of c.p){if(q.x<a)a=q.x;if(q.x>b)b=q.x}if(x>a-2&&x<b+2){if(c.k==='plank'){const L=c.p[0],R=c.p[1];t=lerp(L.y,R.y,clamp((x-L.x)/(R.x-L.x||1),0,1))}else for(const q of c.p)t=u>0?Math.min(t,q.y):Math.max(t,q.y);better(t)}}
 return g};

/* ---- muscles. A doll that stands is held up by its own idea of standing, never stiffly: push it and it steps, sways, windmills or goes over */
const limp=(s,d,t,why)=>{if(d.mode!=='limp'&&!d.held)startFlop(s,d,why);d.mode='limp';d.out=Math.max(d.out,t);d.still=0;d.goal=null};
const think=(s,d)=>{
 com(d);const p=d.p,u=upDir(s),hx=(p[3].x+p[4].x)/2,hy=(p[3].y+p[4].y)/2,sx=(p[1].x+p[2].x)/2,sy=(p[1].y+p[2].y)/2;
 d.ang=Math.atan2((sx-hx),(hy-sy)*u); /* 0 is upright */
 let touch=0,feet=0,worst=0,on=null;for(let i=0;i<14;i++){const q=p[i];if(q.hot>0){touch++;if(i===10||i===12)feet++;on=on||q.on}if(q.hit>worst)worst=q.hit;q.hit=0;q.hot-=DT}
 d.touch=touch;d.hit=worst;d.sup=on;d.air=touch?0:d.air+DT;d.ground=touch?d.ground+DT:0;
 for(const k of ['wet','cus','dance','laugh','patched2','pt','mt','growT','bub','cupT','tele','quietT'])if(d[k]>0)d[k]=Math.max(0,d[k]-DT);
 if(d.say&&(d.say.t-=DT)<=0)d.say=null;
 if(d.held){d.mode='limp';d.out=.35;d.tone=.2;return}
 if(d.bub>0){d.mode='limp';d.tone=.15;d.out=.4;return}
 if(d.hang||d.stuck>0){d.mode='limp';d.tone=.1;d.out=.5;d.still=0;return}
 const base=d.leg*.96,gy=groundAt(s,hx,hy-(u>0?d.leg*.35:-d.leg*.35),d),reach=(gy-hy)*u,sp=hyp(d.vx,d.vy);d.gy=gy;
 const gv=d.sup&&d.sup.sv?d.sup.sv*(d.sup.c||1):0;
 if(d.bv>0){const v=d.bv;d.bv=0;if(d.mode==='up'){limp(s,d,rr(s,.5,.9),'bowl');const k=Math.min(260,v*.45)/Math.sqrt(d.D.m);kick(d,sgn(d.bx)*k,-90,sgn(d.bx)*2.2,false);ev(s,'bowl',{d})}}
 if(d.mode==='up'){
  d.tone=Math.min(1,d.tone+DT*4);
  if(worst>300||Math.abs(d.vx-gv)>210||Math.abs(d.ang)>1.05||d.fizz>0){limp(s,d,rr(s,.5,1),'hit');return}
  if(reach>d.leg*1.4||(d.air>.12&&reach>d.leg*1.15)){limp(s,d,.35,'fall');return}
  const F=d.feet,mid=(F[0].x+F[1].x)/2,want=d.goal!=null?clamp(d.goal-d.cx,-15,15):0,slip=(d.sup&&d.sup.mu<.3)?1:0,cp=d.cx+(d.vx-gv)*.24+want,off=cp-mid;
  d.off=off;
  for(const f of F){f.x+=gv*DT;if(f.t<1){f.t=Math.min(1,f.t+DT/(d.goal!=null?.2:.15));f.b+=gv*DT;f.a+=gv*DT}}
  if(slip&&rnd(s)<.02+Math.abs(d.vx)*.0004){const q=p[rnd(s)<.5?10:12];q.vx+=sgn(d.vx||rnd(s)-.5)*170;if(rnd(s)<.3){for(const i of[9,10,11,12])p[i].vx+=sgn(d.vx||1)*190;limp(s,d,.5,'slip')}}
  if(F[0].t>=1&&F[1].t>=1&&Math.abs(off)>(d.goal!=null?7:10)){const i=off>0?(F[0].x<F[1].x?0:1):(F[0].x>F[1].x?0:1),o=F[1-i].x,f=F[i],w=d.D.hw*.5*d.sz+5;let to=clamp(cp+sgn(off)*w*.8+(d.vx-gv)*.07,o-34*d.sz-w,o+34*d.sz+w);to=clamp(to,8,RW-8);f.a=f.x;f.b=to;f.t=0;d.steps=(d.steps||0)+1;ev(s,'step',{x:f.x,y:gy})}
  if(Math.abs(off)>75*d.sz)limp(s,d,.6,'trip');
  d.think-=DT;if(d.goal!=null&&Math.abs(d.goal-d.cx)<8){d.goal=null;d.think=rr(s,2,5)}
  if(d.think<=0)idea(s,d);
 }else if(d.mode==='limp'){
  d.tone=lerp(d.tone,d.air>.1?.16:.05,.2);
  d.out-=DT;const calm=sp<38&&Math.abs(d.om)<2.2;d.still=touch&&calm?d.still+DT:Math.max(0,d.still-DT*2);
  /* caught on the edge of something, or wedged: wriggle, then heave off it */
  if(touch&&sp<90&&(d.caught=(d.caught||0)+DT)>(reach>=d.leg*1.55?1.3:3.2))heave(s,d);else if(sp>140||d.air>.3)d.caught=0;
  if(d.still>.35&&d.out<=0&&d.fizz<=0&&reach<d.leg*1.6){if(d.still>.36&&astride(s,d)){if(d.still>.8){d.still=0;heave(s,d)}return}d.mode='rise';d.rt=0;d.r0=clamp(reach,4,d.leg);const w=d.D.hw*.5*d.sz+5;d.fy=[p[10].x,p[12].x];const a=u>0?0:1;d.feet[a]={x:clamp(hx-w,9,RW-9),t:1,a:0,b:0};d.feet[1-a]={x:clamp(hx+w,9,RW-9),t:1,a:0,b:0};ev(s,'rise',{d})}
 }else if(d.mode==='rise'){
  d.rt+=DT/.95;d.tone=clamp(d.rt*1.5,.1,1);if(worst>330||reach>d.leg*1.9||d.fizz>0){limp(s,d,.5,'hit');return}
  if(d.rt>=1){if(Math.abs(d.ang)<.6&&reach>d.leg*.6){d.mode='up';d.tone=1;d.fails=0;d.caught=0;d.think=rr(s,.4,1.6);endFlop(s,d);ev(s,'stood',{d})}else if(d.rt>1.7){d.mode='limp';d.out=.1;d.still=0;if(++d.fails>1)heave(s,d)}}
 }
};
const astride=(s,d)=>{for(const b of s.solid)if(b.shelf&&d.cy>b.y-26&&Math.abs(d.cx-b.x)<b.hw+34&&d.p.some(q=>q.y<b.y)&&d.p.some(q=>q.y>b.y+4))return b;return null};
const heave=(s,d)=>{d.caught=0;d.fails=0;const u=upDir(s);if(astride(s,d))d.ghost=.45;kick(d,(d.cx<RW/2?1:-1)*rr(s,60,130),(d.ghost>0?-60:-rr(s,240,310))*u,clamp(-d.ang*2.6,-7,7)*u,true);ev(s,'wriggle',{d})};
/* what a standing doll feels like doing */
const idea=(s,d)=>{const r=rnd(s);d.think=rr(s,1.6,4.5);
 if(s.calm)return;
 if(r<.5){let best=null;const c=s.items.filter(i=>ITEMS[i.k].stand&&Math.abs(i.y-d.gy)<30);if(c.length){const i=pick(s,c),K=ITEMS[i.k];d.goal=clamp(i.x+(typeof K.stand==='number'?K.stand*i.f:0),24,RW-24)}else d.goal=rr(s,40,RW-40);if(Math.abs(d.goal-d.cx)>170)d.goal=d.cx+clamp(d.goal-d.cx,-170,170);const y=groundAt(s,d.goal,d.gy-20);if(Math.abs(y-d.gy)>17)d.goal=null;else{const n=Math.ceil(Math.abs(d.goal-d.cx)/14);for(let i=1;i<n;i++)if(Math.abs(groundAt(s,lerp(d.cx,d.goal,i/n),d.gy-22)-d.gy)>17){d.goal=null;break}}}
 else if(r<.62){d.pose='wave';d.pt=1.3}else if(r<.72){d.pose='cheer';d.pt=1.1}else if(r<.82){d.pose='hips';d.pt=2.2}else if(r<.9){d.pose='scratch';d.pt=1.5}else{d.pose='hop';d.pt=.9;for(const p of d.p)p.vy-=170*upDir(s)}};
const limb=(p,q,tx,ty,k,c,bvx,bvy,T,lim)=>{let ax=k*(tx-q.x)-c*(q.vx-bvx),ay=k*(ty-q.y)-c*(q.vy-bvy);const l=hyp(ax,ay);if(l>lim){ax*=lim/l;ay*=lim/l}ax*=T*HH;ay*=T*HH;q.vx+=ax;q.vy+=ay;if(p){const m=q.m/p.m;p.vx-=ax*m;p.vy-=ay*m}};
const muscle=(s,d)=>{
 const p=d.p,D=d.D,z=d.sz,T=d.tone,u=upDir(s),t=s.t,A=(D.au+D.al)*z*.97;
 if(d.mode==='limp'){ /* in the air: arms windmill, legs kick, all from the inside so the spin stays honest */
  if((d.air>.08||d.held)&&!d.hang){const fast=s.tuck&&!d.held?1:0,cx=d.cx,cy=d.cy;
   if(fast){for(const i of[6,8,10,12,9,11])limb(p[13],p[i],p[13].x+(p[i].x-p[13].x)*.35,p[13].y+(p[i].y-p[13].y)*.35,420,14,d.vx-d.om*(p[i].y-cy),d.vy+d.om*(p[i].x-cx),1,7000)}
   else{const w=13+d.ph,a=t*w+d.ph,ca=Math.cos(d.ang),sa=Math.sin(d.ang)*1;for(const i of[6,8]){const S=p[i===6?1:2],g=i===6?a:-a+1.7;limb(S,p[i],S.x+Math.cos(g)*A*.9,S.y+Math.sin(g)*A*.9,260,7,S.vx,S.vy,d.laugh>0?1:.55,2600)}
    for(const i of[10,12]){const S=p[i===10?3:4],g=Math.sin(a*.8+(i===10?0:2.6))*.75+(i===10?-.35:.35),l=(D.lu+D.ll)*z*.9,ux=p[13].x-p[0].x,uy=p[13].y-p[0].y,ul=hyp(ux,uy)||1,cx2=ux/ul,cy2=uy/ul;limb(S,p[i],S.x+(cx2*Math.cos(g)+cy2*Math.sin(g))*l,S.y+(cy2*Math.cos(g)-cx2*Math.sin(g))*l,170,6,S.vx,S.vy,.5,2000)}}}
  return}
 const F=d.feet,rise=d.mode==='rise',e=rise?clamp(d.rt,0,1):1,ez=e*e*(3-2*e),bob=d.dance>0?Math.abs(Math.sin(t*7.5+d.ph*.1))*7*z:Math.sin(t*2.4+d.ph)*.7,stand=(d.leg*.955-bob);
 const hx=(p[3].x+p[4].x)/2,hy=(p[3].y+p[4].y)/2,hvx=(p[3].vx+p[4].vx)/2,hvy=(p[3].vy+p[4].vy)/2;
 let mid=(F[0].x+F[1].x)/2+(d.goal!=null?clamp(d.goal-d.cx,-8,8):0);if(d.dance>0)mid+=Math.sin(t*3.75)*6*z;
 const gy=d.gy,Ty=gy-u*(rise?lerp(d.r0,stand,ez):stand);
 const near=clamp(1.5-(gy-hy)*u/d.leg*.5,0,1);
 let ax=clamp(170*(mid-hx)-17*hvx,-1250,1250)*T,ay=clamp(420*(Ty-hy)-34*hvy,-5200,5200)*T-s.gy*T;
 if(d.air>.13&&!rise){ax=0;ay=0}
 for(let i=0;i<14;i++)if(i<9||i===13){p[i].vx+=ax*HH;p[i].vy+=ay*HH}
 const lean=clamp((d.off||0)*.006,-.35,.35)+(d.dance>0?Math.sin(t*7.5)*.12:0),lx=Math.sin(lean),ly=-Math.cos(lean)*u,Tk=T*(rise?ez:1);
 const K=rise?170:330,C=rise?20:26,tl=D.tl*z,flip=u<0?-1:1;
 for(let i=1;i<3;i++){const o=(i===1?-1:1)*D.sw*.5*z*flip,q=p[i],h=p[i+2];limb(null,q,hx+lx*tl+o,hy+ly*tl,K,C,hvx,hvy,Tk,5200);limb(null,h,hx+(i===1?-1:1)*D.hw*.5*z*flip,hy,K,C,hvx,hvy,Tk*.6,3000)}
 limb(null,p[0],hx+lx*(tl+D.hr*z)+Math.sin(t*1.7+d.ph)*1.2,hy+ly*(tl+D.hr*z*.95),K*.6,C*.8,hvx,hvy,Tk,4200);
 const l0=p[3].x<=p[4].x?0:1;
 for(let i=0;i<2;i++){const f=F[i],q=p[i?12:10],k=p[i?11:9],h=p[i?4:3],up=f.t<1?Math.sin(f.t*Math.PI)*(d.goal!=null?9:12)*z:0,x=f.t<1?lerp(f.a,f.b,f.t):f.x;let tx=x,ty=gy-u*(q.r-1.2+up);if(rise)tx=lerp(q.x,x,ez),ty=lerp(q.y,ty,Math.min(1,ez*1.6));
  limb(null,q,tx,ty,f.t<1?1100:800,f.t<1?50:42,0,0,T,9000);
  limb(null,k,(q.x+h.x)/2+(h.x<hx?-1:1)*4*z,(q.y+h.y)/2,130,12,hvx,hvy,T*.6,1500)}
 /* arms */
 const wob=clamp(Math.abs(d.off||0)/30,0,1),wm=wob>.45&&!rise;let P=d.pt>0?d.pose:'idle';if(d.dance>0)P='dance';if(d.laugh>0)P='laugh';
 for(const i of[6,8]){const L=i===6,S=p[L?1:2],E=p[L?5:7],q=p[i],side=(L?-1:1)*flip;let tx,ty,k=150,c=11;
  if(wm){const g=t*17*side+d.ph;tx=S.x+Math.cos(g)*A;ty=S.y+Math.sin(g)*A;k=260;c=7}
  else if(rise){tx=S.x+side*A*.8;ty=S.y+u*A*lerp(.9,.2,ez)}
  else if(P==='wave'&&!L){tx=S.x+side*A*(.55+Math.sin(t*14)*.35);ty=S.y-u*A*.85}
  else if(P==='cheer'||P==='hop'){tx=S.x+side*A*(.4+Math.sin(t*16)*.12);ty=S.y-u*A*.95}
  else if(P==='hips'){tx=S.x+side*4*z;ty=S.y+u*D.tl*z*.85;E.vx+=side*320*HH*T}
  else if(P==='scratch'&&L){tx=p[0].x-side*2+Math.sin(t*20)*3;ty=p[0].y-u*D.hr*z*.8}
  else if(P==='salute'&&!L){tx=p[0].x+side*D.hr*z*.7;ty=p[0].y-u*D.hr*z*.3}
  else if(P==='dance'){const g=Math.sin(t*7.5+(L?0:Math.PI));tx=S.x+side*A*.75;ty=S.y-u*g*A*.8;k=260}
  else if(P==='laugh'){tx=p[13].x+side*5;ty=p[13].y+Math.sin(t*26)*4;k=240}
  else{const sw=d.goal!=null?Math.sin(t*10+(L?0:Math.PI))*9*z:Math.sin(t*1.9+d.ph+(L?1:0))*1.5;tx=S.x+side*(6+D.br*.12)*z+sw;ty=S.y+u*A*.96}
  limb(null,q,tx,ty,k,c,S.vx,S.vy,T,3800)}
};
/* ---- the inventions. x,y is the foot (floor), the hook (ceiling) or the middle (wall). f is which way it faces */
const over=(s,x0,y0,x1,y1)=>s.dolls.filter(d=>!d.gone&&d.p.some(p=>p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1));
const flop=(s,d,why,it)=>{if(d.hang)drop(s,d);limp(s,d,.55,why);if(it)credit(s,d,it)};
const fling=(s,d,vx,vy,om,why,it)=>{flop(s,d,why,it);kick(d,vx,vy,om);d.launch=s.t};
const low=(d,u)=>{let m=-1e9;for(const p of d.p){const v=p.y*u+p.r;if(v>m)m=v}return m};
/* something springy: catch a body just before it lands and send it back */
const spring=(s,it,x,y,hw,min,keep,max,why)=>{for(const d of s.dolls){if(d.gone||d.held||d.hang)continue;const l=low(d,1);if(Math.abs(d.cx-x)<hw+6&&d.vy>min&&l>y-9-d.vy*DT&&l<y+16&&s.g>0&&d.cy<y){const v=clamp(d.vy*keep,min*.9,max),hard=d.vy;if(it)it.sq=1;fling(s,d,why==='tramp'?d.vx*.5+(x-d.cx)*.9:d.vx*.85+(d.cx-x)*.5,-v,d.om*.9+(d.cx-x)*.035,why,it);d.bnc=(d.bnc||0)+1;ev(s,'boing',{x:d.cx,y,v:hard});if(d.fl)d.fl.bnc++}}};
const inBox=(p,x0,y0,x1,y1)=>p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1;
const loose=(s)=>[...s.balls,...s.crates.filter(c=>c.k!=='plank').flatMap(c=>c.p)];
const pinTo=(s,d,k,t,list)=>{if(d.hang)return;d.hang={k,t,list:list.map(p=>({p,x:p.x,y:p.y}))};d.mode==='limp'||limp(s,d,.6,k);d.hangC=1.2};
const drop=(s,d)=>{if(!d.hang)return;d.hang=null;d.hangC=1.4;d.out=Math.max(d.out,.4);if(d.fl){d.fl.top=d.cy}ev(s,'letgo',{d})};
const near1=(s,x,y,max,f)=>{let b=null,m=max;for(const d of s.dolls){if(d.gone||f&&!f(d))continue;const l=hyp(d.cx-x,d.cy-y);if(l<m){m=l;b=d}}return b};
const send=(s,d,to,t,vx,vy,om,k)=>{if(s.grab&&s.grab.d===d)release(s);d.hang=null;d.gone={t,to,vx,vy,om,k}};

/* a low step reaches down under the floor, so the only way out of it is up */
const slab=(i,hw,h,o)=>box(i.x,i.y-h+(h+26)/2,hw,(h+26)/2,{it:i,...o});
const ITEMS={
 boing:{n:'Boing Plate',d:'Stand on it. Regret nothing.',c:0,m:'floor',w:66,h:16,stand:1,cd:.45,
  solids:i=>[slab(i,31,14,{mu:.9})],
  tap(s,i){i.sq=1;let n=0;for(const d of over(s,i.x-36,i.y-64,i.x+36,i.y+2)){const o=(d.cx-i.x);fling(s,d,s.m.shows?o*2.2+d.vx*.4+i.f*18:158,-735-rr(s,0,40),clamp(o*.16,-5,5)+i.f*rr(s,3.4,4.6),'boing',i);n++}for(const p of loose(s))if(inBox(p,i.x-36,i.y-50,i.x+36,i.y))p.vy=-640;ev(s,'spring',{x:i.x,y:i.y,n})}},
 pillow:{n:'Pillow Mountain',d:'A soft and quiet landing.',c:45,m:'floor',w:104,h:32,stand:1,cd:.5,soft:1,
  solids:i=>[slab(i,44,20,{mu:1.4})],
  step(s,i){for(const d of s.dolls){if(d.gone||d.held)continue;for(const p of d.p)if(Math.abs(p.x-i.x)<48&&p.y+p.r>i.y-34&&p.y<i.y){p.vx*=.9;if(p.vy>30){p.vy*=.8}if(d.mode==='limp'&&d.vy>160){i.sq=1;if(!(i.puff>0)){i.puff=.7;ev(s,'feathers',{x:d.cx,y:i.y-26,n:d.vy>420?14:7})}d.quietT=.35;credit(s,d,i)}}}i.puff=(i.puff||0)-DT},
  tap(s,i){i.sq=1;for(const d of over(s,i.x-46,i.y-60,i.x+46,i.y))fling(s,d,(d.cx-i.x)*2,-420,rr(s,-3,3),'pillow',i);ev(s,'feathers',{x:i.x,y:i.y-26,n:16})}},
 glove:{n:'Big Hello',d:'A very keen handshake.',c:60,m:'floor',w:58,h:74,stand:52,cd:.55,
  init(i){i.e=0},
  solids:i=>i.go?[]:[box(i.x+i.f*14,i.y-46,15,15,{it:i,mu:.9,nog:1})],
  step(s,i){const t=i.t;let e=0;if(i.go){const q=s.t-i.go;e=q<.1?q/.1:q<.22?1:q<.8?1-(q-.22)/.58:0;if(q>=.8)i.go=0}i.ev=(e-i.e)*116/DT;i.e=e;if(i.go&&i.ev>0){const hx=i.x+i.f*(14+e*116);for(const d of s.dolls)if(!d.gone&&i.done.indexOf(d)<0&&d.p.some(p=>Math.abs(p.y-(i.y-46))<20+p.r&&(p.x-i.x)*i.f>4&&(p.x-hx)*i.f<20+p.r)){i.done.push(d);fling(s,d,i.f*rr(s,430,500),-rr(s,330,400),i.f*rr(s,4,7),'glove',i);ev(s,'slap',{x:hx,y:i.y-46})}}},
  tap(s,i){i.go=s.t;i.done=[];ev(s,'whup',{x:i.x,y:i.y-46})}},
 fan:{n:'Giant Fan',d:'Turns volunteers into kites.',c:90,m:'floor',w:52,h:92,stand:86,cd:.3,
  solids:i=>[box(i.x-i.f*6,i.y-6,17,6,{it:i}),box(i.x-i.f*8,i.y-50,7,40,{it:i})],
  step(s,i){i.on=Math.max(0,(i.on||0)-DT);i.sp=lerp(i.sp||0,i.on>0?1:0,.06);i.a=(i.a||0)+i.sp*.7;if(i.sp>.1)blow(s,i,i.x,i.y-50,i.f,0,270,44,1750*i.sp)},
  tap(s,i){i.on=i.on>0?0:3.2;ev(s,i.on?'fan':'click',{x:i.x,y:i.y-50})}},
 tramp:{n:'Trampoline',d:'Down is just the start of up.',c:120,m:'floor',w:112,h:34,stand:1,cd:.4,
  solids:i=>[box(i.x,i.y-25,48,4,{it:i}),box(i.x-49,i.y-13,4,13,{it:i}),box(i.x+49,i.y-13,4,13,{it:i})],
  step(s,i){spring(s,i,i.x,i.y-29,46,170,.94,860,'tramp')},
  tap(s,i){i.sq=1;for(const d of over(s,i.x-50,i.y-90,i.x+50,i.y-20))fling(s,d,(d.cx-i.x)*1.4,-560,(d.cx-i.x)*.1+i.f*2,'tramp',i);ev(s,'boing',{x:i.x,y:i.y-26,v:400})}},
 custard:{n:'Custard Cannon',d:'Three scoops. No bowl.',c:140,m:'floor',w:62,h:56,stand:150,cd:.9,
  solids:i=>[box(i.x-i.f*4,i.y-13,22,13,{it:i})],
  tap(s,i){i.go=s.t;i.n=3;i.sq=1},
  step(s,i){if(i.n>0&&s.t>=i.go){i.go+=.11;i.n--;i.sq=1;const a=-.72+rr(s,-.1,.1),v=600;const b=ball(s,'custard',i.x+i.f*30,i.y-44,10,1.5,{life:3,it:i});b.vx=i.f*Math.cos(a)*v;b.vy=Math.sin(a)*v;ev(s,'cannon',{x:b.x,y:b.y})}}},
 wheel:{n:'Dizzy Wheel',d:'Round and round and off.',c:170,m:'wall',w:112,h:112,stand:0,cd:.3,
  init(i){i.a=.4},
  solids:i=>{const o=i.f*(i.sp||0)*7,A=i.a;return[0,1].map(k=>turn(box(i.x,i.y,50,4.5,{it:i,mv:1,om:o,nog:1,mu:1}),A+k*Math.PI/2))},
  step(s,i){i.on=Math.max(0,(i.on||0)-DT);i.sp=lerp(i.sp||0,i.on>0?1:0,.05);i.a+=i.f*i.sp*7*DT;if(i.sp>.4)for(const d of s.dolls)if(d.on===i)flop(s,d,'wheel',i)},
  tap(s,i){i.on=i.on>0?0:4;ev(s,'crank',{x:i.x,y:i.y})}},
 books:{n:'Stack of Boxes',d:'Neat. For now.',c:80,m:'floor',w:52,h:120,stand:0,cd:.6,max:1,
  init(i,s){i.mine=[0,1,2].map(k=>crate(s,'box',i.x+k%2*3,i.y-19-k*38,44-k*4,37,1.7,{hue:k,it:i}))},
  tap(s,i){for(const c of i.mine){s.crates=s.crates.filter(q=>q!==c)}for(const d of over(s,i.x-30,i.y-120,i.x+30,i.y))fling(s,d,i.f*150,-300,3,'books',i);ITEMS.books.init(i,s);ev(s,'stack',{x:i.x,y:i.y-60})},
  step(s,i){for(const d of s.dolls)if(d.mode==='limp'&&d.fl)for(const p of d.p)if(p.c&&p.on&&p.on.it===i&&p.on.p){credit(s,d,i);break}}},
 magnet:{n:'Hat Magnet',d:'Everybody gets a tin hat.',c:200,m:'ceil',w:64,h:58,stand:0,cd:.4,
  solids:i=>[box(i.x,i.y+25,26,18,{it:i,nog:1})],
  step(s,i){const was=i.on>0;i.on=Math.max(0,(i.on||0)-DT);if(i.on>0){for(const d of s.dolls){if(d.gone||d.held)continue;const h=d.p[0],dx=i.x-h.x,dy=i.y+44+h.r-h.y;d.hatT=.3;if(Math.abs(dx)<74+(-dy)*.25&&dy<10&&dy>-410&&!d.hang){const l=hyp(dx,dy)||1;if(d.mode!=='limp')flop(s,d,'magnet',i);for(const p of d.p){p.vy-=s.gy*DT*.8}h.vx+=dx/l*2900*DT*1.6-h.vx*.05;h.vy+=dy/l*3400*DT*1.6;const on=s.dolls.filter(q=>q.hang&&q.hang.it===i).length;if(l<(on?h.r+26:20)&&on<2){h.vx=h.vy=0;pinTo(s,d,'magnet',9,[h]);d.hang.it=i;credit(s,d,i);ev(s,'clank',{x:h.x,y:h.y})}}}}else if(was){for(const d of s.dolls)if(d.hang&&d.hang.it===i)drop(s,d);ev(s,'click',{x:i.x,y:i.y+20})}},
  tap(s,i){i.on=i.on>0?.001:3.4;ev(s,i.on>.1?'hum':'click',{x:i.x,y:i.y+20})}},
 bath:{n:'Bath on Wheels',d:'Warm, deep and full of ducks.',c:190,m:'floor',w:134,h:58,stand:0,cd:.8,soft:1,
  solids:i=>[slab(i,58,11,{nog:1,mu:.3}),box(i.x-61,i.y-26,5,24,{it:i,nog:1,mu:.4}),box(i.x+61,i.y-26,5,24,{it:i,nog:1,mu:.4})],
  step(s,i){water(s,i,i.x-57,i.x+57,i.y-44,i.y-8)},
  tap(s,i){for(const d of over(s,i.x-56,i.y-52,i.x+56,i.y))fling(s,d,(d.cx-i.x)*1.5,-610,rr(s,-4,4),'bath',i);ev(s,'geyser',{x:i.x,y:i.y-46})}},
 toaster:{n:'Toaster for One',d:'Drop in. Pop out.',c:230,m:'floor',w:92,h:66,stand:0,cd:.5,
  solids:i=>[box(i.x-38,i.y-32,6,32,{it:i,nog:1}),box(i.x+38,i.y-32,6,32,{it:i,nog:1}),slab(i,32,14-(i.dn||0)*4,{nog:1})],
  step(s,i){let has=0;for(const d of s.dolls)if(!d.gone&&!d.held&&Math.abs(d.cx-i.x)<33&&d.cy>i.y-74&&d.cy<i.y){has=1;d.quietT=.2}i.dn=lerp(i.dn||0,has,.2);if(has){i.hot=(i.hot||0)+DT;if(i.hot>1.15){i.hot=0;tapItem(s,i,1)}}else i.hot=0},
  tap(s,i){i.sq=1;i.hot=0;let n=0;for(const d of over(s,i.x-32,i.y-62,i.x+32,i.y))if(Math.abs(d.cx-i.x)<40){fling(s,d,i.f*rr(s,40,95),-850,i.f*rr(s,5,8),'toaster',i);n++}if(!n)for(const k of[-1,1]){const b=ball(s,'toast',i.x+k*12,i.y-50,9,.4,{life:5});b.vx=k*rr(s,30,90);b.vy=-600}ev(s,'pop',{x:i.x,y:i.y-60})}},
 seesaw:{n:'Rude Seesaw',d:'One down, one up. Way up.',c:210,m:'floor',w:156,h:44,stand:56,cd:.5,
  init(i,s){const c=crate(s,'plank',i.x,i.y-30,148,8,5,{it:i}),a=mk(i.x,i.y-30,1,1);a.w=0;for(const q of c.p)c.st.push(stick(q,a,hyp(q.x-a.x,q.y-a.y)));i.mine=[c];c.p[0].vy=60},
  step(s,i){const c=i.mine[0];for(const d of s.dolls){if(d.gone||d.held||d.vy<230||Math.abs(d.cx-i.x)>78||(d.saw||0)>s.t)continue;const l=low(d,1),py=lerp(c.p[0].y,c.p[1].y,clamp((d.cx-i.x)/148+.5,0,1));if(l>py-8-d.vy*DT&&l<py+16){d.saw=s.t+.4;saw(s,i,sgn(d.cx-i.x),d.vy*.95*Math.sqrt(d.D.m),d)}}},
  tap(s,i){let L=0,R=0;for(const d of over(s,i.x-78,i.y-120,i.x+78,i.y))d.cx<i.x?L++:R++;saw(s,i,L>R?1:R>L?-1:i.f,640,null)}},
 belt:{n:'Hurry-Up Belt',d:'A floor with somewhere to be.',c:180,m:'floor',w:140,h:16,stand:1,cd:.3,
  init(i){i.sp=1},
  solids:i=>[slab(i,68,14,{sv:i.f*(i.fast>0?330:75),mu:1.2})],
  step(s,i){i.fast=Math.max(0,(i.fast||0)-DT);i.a=(i.a||0)+i.f*(i.fast>0?330:75)*DT;if(i.fast>0)for(const d of s.dolls)if(d.mode==='limp'&&d.fl&&d.on===i)credit(s,d,i)},
  tap(s,i){i.fast=1.3;for(const d of over(s,i.x-68,i.y-30,i.x+68,i.y)){for(const k of[9,10,11,12])d.p[k].vx+=i.f*330;flop(s,d,'belt',i)}ev(s,'crank',{x:i.x,y:i.y})}},
 balloon:{n:'Balloon Pump',d:'Three balloons. One way: up.',c:160,m:'floor',w:44,h:62,stand:40,cd:.7,
  solids:i=>[box(i.x,i.y-20,13,20,{it:i})],
  tap(s,i){i.sq=1;const d=near1(s,i.x,i.y-40,170,q=>!q.bals.length);if(d){const h=d.p[pick(s,[6,8,10,12,1,2])];for(let k=0;k<3;k++)d.bals.push({p:h,t:4.4+k*.7,h:k,x:h.x+(k-1)*14,y:h.y-40});flop(s,d,'balloon',i);if(d.fl)d.fl.top=d.cy}ev(s,'inflate',{x:i.x,y:i.y-50,n:d?1:0})}},
 bubble:{n:'Bubble Trumpet',d:'Blows bubbles big enough to live in.',c:240,m:'floor',w:54,h:54,stand:70,cd:.8,
  solids:i=>[box(i.x-i.f*4,i.y-12,16,12,{it:i})],
  tap(s,i){i.sq=1;if(s.bubs.length<4)s.bubs.push({x:i.x+i.f*34,y:i.y-46,r:8,R:46,vx:i.f*75,vy:-20,t:7,d:null,it:i});ev(s,'blow',{x:i.x+i.f*24,y:i.y-46})}},
 fizz:{n:'Fizzy Trousers',d:'Shake well before wearing.',c:260,m:'floor',w:46,h:60,stand:34,cd:1,
  solids:i=>[box(i.x,i.y-14,14,14,{it:i})],
  tap(s,i){i.sq=1;const d=near1(s,i.x,i.y-40,180,q=>!(q.fizz>0));if(d){d.fizz=1.7;flop(s,d,'fizz',i);kick(d,0,-260,rr(s,-2,2),false)}ev(s,'fizz',{x:i.x,y:i.y-44,n:d?1:0})}},
 soap:{n:'Soapy Floor',d:'Walking is now optional.',c:100,m:'floor',w:130,h:8,stand:1,cd:.5,
  solids:i=>[slab(i,63,4,{mu:.02})],
  step(s,i){for(const d of s.dolls)if(d.on===i&&d.mode==='limp'&&d.fl)credit(s,d,i)},
  tap(s,i){for(const d of over(s,i.x-64,i.y-20,i.x+64,i.y)){const v=sgn(d.vx||i.f);for(const k of[9,10,11,12])d.p[k].vx+=v*300;flop(s,d,'slip',i)}ev(s,'suds',{x:i.x,y:i.y-6})}},
 jam:{n:'Jam Patch',d:'Strawberry. Holds a grown colonel.',c:150,m:'wall',w:76,h:30,stand:0,cd:.4,
  solids:i=>[box(i.x,i.y,36,12,{it:i,k:'jam',nog:1})],
  step(s,i){for(const d of s.dolls)if(d.on===i&&!d.hang&&!(d.hangC>0)&&!d.held&&d.mode==='limp'){const t=d.p.filter(p=>p.c&&p.on&&p.on.it===i).slice(0,2);if(t.length){pinTo(s,d,'jam',3,t);d.hang.it=i;credit(s,d,i);ev(s,'splat',{x:t[0].x,y:t[0].y,jam:1})}}},
  tap(s,i){i.sq=1;for(const d of s.dolls)if(d.hang&&d.hang.it===i)drop(s,d);ev(s,'splat',{x:i.x,y:i.y,jam:1})}},
 pom:{n:'Giant Pompom',d:'Pull it back. Let it go.',c:220,m:'ceil',w:70,h:70,stand:0,cd:.4,max:1,
  init(i,s){const L=RH-i.y-84;const p=ball(s,'pom',i.x,i.y+L,32,9,{life:1e9,it:i,L,ax:i.x,ay:i.y,e:.3});i.mine=[p]},
  step(s,i){const p=i.mine[0];if(hyp(p.vx,p.vy)>150)for(const d of s.dolls)if(!d.gone&&!d.held&&d.p.some(q=>hyp(q.x-p.x,q.y-p.y)<p.r+q.r+2)&&(d.pomT||0)<s.t){d.pomT=s.t+.5;const v=hyp(p.vx,p.vy);fling(s,d,p.vx*1.05,p.vy*.5-140-v*.25,sgn(p.vx)*rr(s,3,6),'pom',i);p.vx*=.72;p.vy*=.72;ev(s,'poof',{x:p.x,y:p.y})}},
  tap(s,i){const p=i.mine[0];p.vx+=(Math.abs(p.x-p.ax)>20?sgn(p.vx||1):i.f)*560;ev(s,'whup',{x:p.x,y:p.y})}},
 cuckoo:{n:'Cuckoo Clock',d:'Rings itself. Mind your head.',c:190,m:'wall',w:62,h:72,stand:0,cd:.6,
  init(i){i.e=0;i.due=6},
  solids:i=>i.e>.02?[box(i.x+i.f*(18+i.e*70),i.y,15,12,{it:i,mv:1,vx:i.f*(i.ev||0),nog:1})]:[],
  step(s,i){i.due-=DT;if(i.due<=0){i.due=7;tapItem(s,i,1)}let e=0;if(i.go){const q=s.t-i.go;e=q<.09?q/.09:q<.35?1:q<.7?1-(q-.35)/.35:0;if(q>=.7)i.go=0}i.ev=(e-i.e)*70/DT;i.e=e;if(i.go&&i.ev>0){const hx=i.x+i.f*(18+e*70);for(const d of s.dolls)if(!d.gone&&i.done.indexOf(d)<0&&d.p.some(p=>Math.abs(p.y-i.y)<14+p.r&&(p.x-i.x)*i.f>0&&(p.x-hx)*i.f<17+p.r)){i.done.push(d);fling(s,d,i.f*430,-190,i.f*rr(s,3,7),'cuckoo',i);ev(s,'slap',{x:hx,y:i.y})}}},
  tap(s,i){i.go=s.t;i.done=[];i.due=7;noise(s,6);ev(s,'cuckoo',{x:i.x,y:i.y})}},
 door:{n:'Pair of Cupboards',d:'In here. Out there. Nobody knows.',c:320,m:'floor',w:60,h:100,stand:0,cd:.4,pair:1,
  step(s,i){i.op=lerp(i.op||0,i.go>s.t?1:0,.25);for(const d of s.dolls)if(!d.gone&&!(d.teleC>0)&&!d.hang&&Math.abs(d.cx-i.x)<15&&d.cy>i.y-96&&d.cy<i.y&&(d.mode==='limp'||d.held)){const o=s.items.find(q=>q.k==='door'&&q!==i)||i;const v=clamp(hyp(d.vx,d.vy)*1.05,260,640);flop(s,d,'door',i);send(s,d,o,.55,o.f*v*.8,-v*.55,o.f*rr(s,3,6),'door');i.go=s.t+.25;ev(s,'door',{x:i.x,y:i.y-50})}},
  tap(s,i){i.go=s.t+.4;const d=near1(s,i.x,i.y-45,75,q=>!(q.teleC>0));if(d){const o=s.items.find(q=>q.k==='door'&&q!==i)||i;flop(s,d,'door',i);send(s,d,o,.55,o.f*330,-260,o.f*rr(s,3,6),'door')}ev(s,'door',{x:i.x,y:i.y-50})}},
 pipe:{n:'Sucky Pipe',d:'Hoovers up the brave.',c:300,m:'ceil',w:84,h:230,stand:0,cd:.4,
  solids:i=>[],
  step(s,i){i.on=Math.max(0,(i.on||0)-DT);if(i.on>0){const mx=i.x,my=i.y+232;for(const d of s.dolls){if(d.gone||d.held)continue;const dx=mx-d.cx,dy=my-d.cy,l=hyp(dx,dy)||1;if(l<185&&!(d.teleC>0)){if(d.mode!=='limp')flop(s,d,'pipe',i);const a=(1-l/210)*3300+700;for(const p of d.p){p.vx+=dx/l*a*DT;p.vy+=dy/l*a*DT-s.gy*DT*.9;p.vx*=.97;p.vy*=.97}if(l<34){credit(s,d,i);send(s,d,i,.75,i.f*430,70,i.f*7,'pipe');ev(s,'slurp',{x:mx,y:my})}}}for(const p of s.balls){if(p.k==='pom')continue;const dx=mx-p.x,dy=my-p.y,l=hyp(dx,dy)||1;if(l<150){p.vx+=dx/l*2200*DT;p.vy+=dy/l*2600*DT;if(l<20)p.life=0}}}},
  tap(s,i){i.on=i.on>0?0:2.4;ev(s,i.on?'suck':'click',{x:i.x,y:i.y+220})}},
 corn:{n:'Popcorn Pot',d:'Lid sold separately.',c:240,m:'floor',w:64,h:46,stand:1,cd:1.6,
  solids:i=>[box(i.x,i.y-17,27,17,{it:i})],
  tap(s,i){i.sq=1;for(const d of over(s,i.x-34,i.y-90,i.x+34,i.y-20))fling(s,d,(d.cx-i.x)*4+rr(s,-60,60),-600,rr(s,-7,7),'corn',i);while(s.balls.length>34){const k=s.balls.findIndex(b=>b.k!=='pom');if(k<0)break;s.balls.splice(k,1)}for(let k=0;k<13;k++){const b=ball(s,'corn',i.x+rr(s,-16,16),i.y-40,rr(s,6,8.5),.3,{life:rr(s,6,9),it:i,e:.55});b.vx=rr(s,-230,230);b.vy=rr(s,-720,-330)}ev(s,'corn',{x:i.x,y:i.y-40})}},
 jelly:{n:'Emergency Jelly',d:'Wobbles before, during and after.',c:280,m:'floor',w:118,h:62,stand:0,cd:.5,soft:1,
  step(s,i){i.wb=(i.wb||0)*.965;for(const d of s.dolls){if(d.gone||d.held||d.hang)continue;let deep=0;for(const p of d.p){const dx=(p.x-i.x)/56,dy=(p.y-i.y)/58,l=hyp(dx,dy);if(l<1&&p.y<i.y+2){const q=(1-l);deep=Math.max(deep,q);p.vx+=dx/(l||1)*q*5200*DT;p.vy+=(dy/(l||1)*q*6600-600*q)*DT;p.vx*=.985;p.vy*=.975}}if(deep>.08){d.quietT=.3;if(d.mode==='up')flop(s,d,'jelly',i);if(Math.abs(d.vy)>120){i.wb=1;credit(s,d,i);if(!(i.nt>s.t)){i.nt=s.t+.35;ev(s,'wobble',{x:i.x,y:i.y-40})}}}}},
  tap(s,i){i.wb=1.4;for(const d of over(s,i.x-56,i.y-80,i.x+56,i.y))fling(s,d,(d.cx-i.x)*3,-590,(d.cx-i.x)*.12,'jelly',i);ev(s,'wobble',{x:i.x,y:i.y-40})}},
 sneeze:{n:'Pepper Pot',d:'Bless you. And you. And you.',c:200,m:'floor',w:42,h:58,stand:46,cd:1.2,
  solids:i=>[box(i.x,i.y-16,13,16,{it:i})],
  tap(s,i){i.sq=1;let n=0;for(const d of s.dolls)if(!d.gone&&hyp(d.cx-i.x,d.cy-(i.y-40))<125&&!d.sneeze){d.sneeze=.55+n*.22;d.snz=i;n++}ev(s,'pepper',{x:i.x,y:i.y-60})}},
 tickle:{n:'Tickle Tree',d:'Nobody has lasted four seconds.',c:210,m:'floor',w:70,h:96,stand:12,cd:.3,
  step(s,i){i.on=Math.max(0,(i.on||0)-DT);i.a=(i.a||0)+(i.on>0?.4:.03);if(i.on>0)for(const d of s.dolls)if(!d.gone&&hyp(d.cx-i.x,(d.cy-(i.y-50))*.8)<64){d.laugh=.8;d.lt=(d.lt||0)+DT;if(d.mode==='up'&&d.lt>.5){d.lt=0;flop(s,d,'tickle',i);kick(d,rr(s,-190,190),-rr(s,230,380),rr(s,-6,6),false)}else if(d.mode==='limp'&&d.touch>2&&d.lt>.45){d.lt=0;credit(s,d,i);kick(d,rr(s,-150,150),-rr(s,200,330),rr(s,-5,5),false)}}},
  tap(s,i){i.on=i.on>0?0:3;ev(s,i.on?'giggle':'click',{x:i.x,y:i.y-60})}},
 record:{n:'Dance Machine',d:'Everybody. Now.',c:260,m:'floor',w:64,h:78,stand:56,cd:.4,
  solids:i=>[box(i.x,i.y-15,22,15,{it:i})],
  step(s,i){i.on=Math.max(0,(i.on||0)-DT);if(i.on>0){i.a=(i.a||0)+.1;for(const d of s.dolls)if(d.mode==='up'){d.dance=.2}else if(d.fl)credit(s,d,i)}},
  tap(s,i){i.on=i.on>0?0:7;ev(s,i.on?'music':'click',{x:i.x,y:i.y-50})}},
 knob:{n:'Gravity Knob',d:'Light, then wrong, then normal.',c:420,m:'wall',w:52,h:52,stand:0,cd:.5,max:1,
  step(s,i){if(s.gk>0){s.gt-=DT;if(s.gt<=0){s.gk=0;ev(s,'grav',{v:0})}}for(const d of s.dolls)if(s.gk&&d.fl)credit(s,d,i)},
  tap(s,i){s.gk=((s.gk||0)+1)%3;s.gt=6;ev(s,'grav',{v:s.gk,x:i.x,y:i.y})}},
 honey:{n:'Honey Clock',d:'Pours time out slowly.',c:300,m:'wall',w:56,h:66,stand:0,cd:.6,max:1,
  step(s,i){for(const d of s.dolls)if(s.slow>0&&d.fl)credit(s,d,i)},
  tap(s,i){s.slow=s.slow>0?0:1.7;ev(s,s.slow?'slow':'click',{x:i.x,y:i.y})}},
 teapot:{n:'Teapot of Sizes',d:'First pour big. Next pour small.',c:380,m:'ceil',w:80,h:74,stand:0,cd:1,
  step(s,i){i.on=Math.max(0,(i.on||0)-DT);if(i.on>0)for(const d of s.dolls)if(!d.gone&&Math.abs(d.cx-(i.x+i.f*26))<34&&d.cy>i.y&&d.szI!==i.sn){d.szI=i.sn;d.gt=i.big?1.5:.6;d.growT=12;if(d.mode!=='up')credit(s,d,i);d.grown=i;ev(s,'grow',{x:d.cx,y:d.cy,big:i.big})}},
  tap(s,i){i.big=!i.big;i.on=1.1;i.sn=s.t;ev(s,'pour',{x:i.x+i.f*26,y:i.y+50,big:i.big})}},
 stomp:{n:'Stomp Button',d:'Sets off whatever is nearest.',c:130,m:'floor',w:40,h:14,stand:1,cd:1,
  solids:i=>[slab(i,17,6,{})],
  step(s,i){const d=s.dolls.find(d=>!d.gone&&d.on===i);if(d&&!i.dwn){i.dwn=1;if(i.cdT<=0)tapItem(s,i,1),d.fl&&credit(s,d,i)}else if(!d)i.dwn=0},
  tap(s,i,by){i.sq=1;const o=linkOf(s,i);ev(s,'click',{x:i.x,y:i.y});if(o){s.later.push({t:.12,it:o});s.stompT=s.t;s.stompBy=by;if(s.show)stomped(s)}}},
 trap:{n:'Trapdoor Shelf',d:'Perfectly safe until you tap it.',c:110,m:'free',w:96,h:16,stand:0,cd:.3,
  solids:i=>i.open>0?[]:[box(i.x,i.y,45,5,{it:i,shelf:1})],
  step(s,i){i.open=Math.max(0,(i.open||0)-DT)},
  tap(s,i){i.open=1.3;for(const d of over(s,i.x-46,i.y-70,i.x+46,i.y+4))flop(s,d,'trap',i);ev(s,'trap',{x:i.x,y:i.y})}}
};
const KINDS=Object.keys(ITEMS);
/* whoever stands on the button may start the show with it: the show then remembers who pressed */
const stomped=s=>{const S=s.show;S.press=1;if(s.stompBy){S.stomp=1;S.hits.add('stomp')}};
const linkOf=(s,i)=>{let b=null,m=1e9;for(const o of s.items){if(o===i||o.k==='stomp'||ITEMS[o.k].soft&&o.k!=='bath')continue;const l=hyp(o.x-i.x,midY(o)-i.y);if(l<m){m=l;b=o}}return b};
const midY=i=>{const K=ITEMS[i.k];return K.m==='floor'?i.y-K.h/2:K.m==='ceil'?i.y+K.h/2:i.y};
const blow=(s,it,x,y,dx,dy,len,half,pw)=>{const f=q=>{const a=(q.x-x)*dx+(q.y-y)*dy,b=Math.abs((q.x-x)*dy-(q.y-y)*dx);return a>0&&a<len&&b<half+a*.16?(1-a/len*.72):0};for(const d of s.dolls){if(d.gone)continue;let n=0;for(const p of d.p){const k=f(p);if(k){n++;p.vx+=(dx*pw*k-p.vx*.35)*DT/Math.sqrt(d.D.m)*1.15;p.vy+=(dy*pw*k-(d.mode==='limp'?980:200)*k)*DT}}if(n>4&&it&&(d.mode!=='up')&&d.fl)credit(s,d,it);if(n>6&&it&&d.mode==='up'&&d.tone>.9){d.windT=(d.windT||0)+DT;if(d.windT>.45){d.windT=0;flop(s,d,'fan',it);kick(d,dx*170,-210,dx*rr(s,2,5),false)}}}for(const p of loose(s)){const k=f(p);if(k){p.vx+=dx*pw*k*DT*1.2;p.vy-=300*k*DT}}for(const b of s.bubs){if(f(b))b.vx+=dx*300*DT}};
const water=(s,it,x0,x1,y0,y1)=>{for(const d of s.dolls){if(d.gone)continue;let n=0,fast=0;for(const p of d.p)if(p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1+8){n++;fast=Math.max(fast,p.vy);const k=clamp((p.y-y0)/22,0,1);p.vy-=(G0*1.12*k)*DT*sgn(s.gy);p.vx*=.95;p.vy*=.93}
 if(n>3){d.wet=9;d.cus=0;d.quietT=.3;if(!d.swim&&d.mode!=='up'){d.swim=1;if(fast>150||d.vy>120){credit(s,d,it);ev(s,'splash',{x:d.cx,y:y0,v:Math.max(fast,d.vy)});if(d.fl)d.fl.splash=1}}if(d.mode==='up')flop(s,d,'bath',it);d.soak=(d.soak||0)+DT;if(d.soak>2.6&&!d.held){d.soak=0;d.swim=0;const u=sgn((x0+x1)/2-d.cx)||1;kick(d,(d.cx<RW/2?1:-1)*rr(s,170,220),-430,0);d.out=.2;if(d.fl)d.fl.hop=1;ev(s,'hopout',{d,x:d.cx,y:y0})}}else if(!n){d.swim=0;d.soak=0}}
 for(const p of loose(s))if(p.k!=='pom'&&inBox(p,x0,y0,x1,y1+8)){p.vy-=G0*1.5*DT;p.vx*=.96;p.vy*=.93}};
const saw=(s,i,side,v,by)=>{const c=i.mine[0],a=side<0?[0,3]:[1,2],b=side<0?[1,2]:[0,3];for(const k of a)c.p[k].vy=Math.min(620,v);for(const k of b)c.p[k].vy=-Math.min(620,v);for(const d of s.dolls)if(d!==by&&!d.gone&&!d.held&&(d.cx-i.x)*side<-6&&Math.abs(d.cx-i.x)<84&&low(d,1)>i.y-66&&d.cy<i.y)fling(s,d,-side*rr(s,20,70),-clamp(v*1.18/Math.sqrt(d.D.m),330,860),-side*rr(s,3,6),'seesaw',i);if(by)credit(s,by,i);ev(s,'thwack',{x:i.x+side*60,y:i.y-20})};
/* ---- rooms. shelf: [middle x, y, half width, name]. house: what stands there when you first come in */
const ROOMS=[
 {id:'shop',n:'Front Shop',rule:'Where every idea starts.',need:0,pay:1,mu:.8,shelf:[[334,168,64,'top'],[52,300,50,'low']],house:[['boing',150,480,1],['glove',44,480,1]],give:['boing','glove'],sell:['pillow','trap','books','stomp','tramp'],doll:null},
 {id:'bath',n:'Bath House',rule:'The tiles are wet. Everyone slips.',need:8,pay:1.15,mu:.3,slip:1,shelf:[[62,150,60,'top'],[368,268,32,'low']],house:[['bath',280,480,1],['soap',100,480,1]],give:['bath','soap'],sell:['custard','wheel'],doll:'noodle'},
 {id:'loft',n:'Mattress Loft',rule:'The whole floor is a bed. It bounces.',need:17,pay:1.3,mu:.9,bounce:.8,shelf:[[200,190,50,'top']],house:[['pom',128,0,1],['seesaw',282,480,1]],give:['pom','seesaw'],sell:['jam','bubble','magnet'],doll:'thimble'},
 {id:'nap',n:'Nap Room',rule:'Mr. Bolster is asleep. Keep it down.',need:26,pay:1.5,mu:.8,nap:1,shelf:[[60,160,58,'top'],[60,322,52,'low']],house:[['jelly',182,480,1],['cuckoo',350,190,-1]],give:['jelly','cuckoo'],sell:['tickle','sneeze'],doll:'sprig'},
 {id:'yard',n:'Laundry Yard',rule:'Gusts of wind, and a washing line to grab.',need:35,pay:1.7,mu:.8,wind:1,line:190,shelf:[[40,330,38,'low']],house:[['fan',46,480,1],['balloon',210,480,1]],give:['fan','balloon'],sell:['door','fizz'],doll:'colonel'},
 {id:'bake',n:'Bun Bakery',rule:'The floor is a belt. It never stops.',need:44,pay:1.9,mu:1,belt:44,shelf:[[58,205,56,'top'],[340,290,56,'low']],house:[['toaster',232,480,-1],['corn',128,480,1]],give:['toaster','corn'],sell:['honey','pipe'],doll:'mop'},
 {id:'parl',n:'Upside Parlour',rule:'Tap the chandelier. Up becomes down.',need:53,pay:2.2,mu:.8,chand:1,shelf:[[46,250,44,'low'],[354,250,44,'low']],house:[['teapot',92,0,1],['record',318,480,-1]],give:['teapot','record'],sell:['knob','belt'],doll:'purl'},
 {id:'hall',n:'Grand Hall',rule:'The big stage. Everybody is watching.',need:64,pay:2.5,mu:.8,hall:1,shelf:[[60,210,56,'top'],[340,210,56,'top']],house:[['boing',200,480,1]],give:[],sell:[],doll:null}
];
const COST={pillow:40,trap:80,books:90,stomp:70,tramp:110,custard:180,wheel:230,jam:240,bubble:390,magnet:370,tickle:480,sneeze:520,door:760,fizz:700,honey:950,pipe:1100,knob:1400,belt:950};
/* wallpaper: only for looks, any room */
const PAPER={shop:150,bath:200,loft:250,nap:350,yard:450,bake:550,parl:700,hall:900};
for(const k in COST)ITEMS[k].c=COST[k];
const roomOf=id=>ROOMS.find(r=>r.id===id),LIMIT=8,CREW=5;

/* ---- orders. go(S,s): looked at when a show ends. live(s): looked at all the time, true for .hold seconds.  st: stamps */
const O=(id,room,t,who,st,b,h,o)=>({id,room,t,who,st,b,h,...o});
const has=(S,k)=>S.hits.has(k),any=(S,f)=>S.fl.some(f);
const ORDERS=[
 O('s1','shop','Launch someone with the Boing Plate','bodkin',1,12,'Tap the plate while someone stands on it.',{go:S=>has(S,'boing')}),
 O('s2','shop','Throw a volunteer. Really throw them','dumpling',1,15,'Hold somebody and up they go. Swing sideways, let go. Fall at least 2 metres.',{go:S=>any(S,f=>f.thr&&f.drop>=200)}),
 O('s3','shop','One full flip in the air','bodkin',1,18,'Hold an empty spot while they fly. They tuck in and spin faster.',{go:S=>S.one>=1}),
 O('s4','shop','Two volunteers in one show','dumpling',1,20,'Throw one at the other. Or launch them together.',{go:S=>S.nd>=2}),
 O('s5','shop','Someone standing on the top shelf','bodkin',1,18,'Hold them until they are high enough. Slide across, wait, let go.',{live:s=>s.dolls.some(d=>d.carried&&!d.held&&d.mode==='up'&&where(s,d)==='top'),hold:1}),
 O('s6','shop','Boing Plate and Big Hello in one show','dumpling',2,30,'The hand reaches a long way. Time it.',{go:S=>has(S,'boing')&&has(S,'glove')}),
 O('s7','shop','Flip, then land on both feet','bodkin',2,34,'Tuck to spin, then let go before the floor so they open out.',{go:S=>any(S,f=>f.stuck&&f.rot>=.8)}),
 O('s8','shop','Two metres down, onto Pillow Mountain','dumpling',1,24,'Drop them from up high.',{nd:'pillow',go:S=>any(S,f=>f.hits.has('pillow')&&f.drop>=170)}),
 O('s9','shop','Let someone set off the Stomp Button','bodkin',1,26,'It fires whatever stands nearest to it. Build it next to something good.',{nd:'stomp',go:S=>S.stomp}),
 O('s10','shop','Two bounces on the Trampoline','dumpling',1,30,'Drop someone on it. Then leave them to it.',{nd:'tramp',go:S=>any(S,f=>f.hits.has('tramp')&&f.bnc>=2)}),
 O('b1','bath','Get someone into the bath','noodle',1,24,'Any way you like. The bath does not mind.',{go:S=>any(S,f=>f.splash)}),
 O('b2','bath','Into the bath from the top shelf','dumpling',1,30,'Stand them up there first. Or drop them from as high.',{go:S=>any(S,f=>f.splash&&f.drop>=225)}),
 O('b3','bath','A flip, then the bath','noodle',1,34,'Give them height, then tuck.',{go:S=>any(S,f=>f.splash&&f.rot>=1)}),
 O('b4','bath','Two in the bath at the same time','dumpling',1,34,'They climb out after a moment, so be quick.',{live:s=>s.dolls.filter(d=>d.swim).length>=2,hold:.25}),
 O('b5','bath','Soap two volunteers over in one show','bodkin',1,30,'Tap the Soapy Floor when it is crowded.',{go:S=>S.fl.filter(f=>f.hits.has('soap')).length>=2}),
 O('b6','bath','Into the bath with no hands','noodle',2,48,'Machines only. No throwing, no carrying.',{go:S=>any(S,f=>f.splash&&!f.thr)}),
 O('b7','bath','Two splashes and a flip in one show','dumpling',2,55,'Tap a full bath. It throws everybody out again.',{go:S=>S.fl.filter(f=>f.splash).length>=2&&S.F>=1}),
 O('b8','bath','Custard somebody, then wash them','noodle',2,55,'Aim the cannon across the bath.',{nd:'custard',go:S=>any(S,f=>f.hits.has('custard')&&f.splash)}),
 O('b9','bath','Off the Dizzy Wheel, 1.5 metres down','noodle',1,42,'Hang it high. Start it, then drop somebody on.',{nd:'wheel',go:S=>any(S,f=>f.hits.has('wheel')&&f.drop>=145)}),
 O('b10','bath','18 points from the judges','dumpling',1,45,'One spins, one flies, everything gets wet.',{go:S=>S.sum>=18}),
 O('l1','loft','Bounce four times in one flop','dumpling',1,36,'Round people bounce best.',{go:S=>any(S,f=>f.bnc>=4)}),
 O('l2','loft','Two flips in one flop','noodle',1,38,'Every bounce adds more spin.',{go:S=>S.one>=2}),
 O('l3','loft','Touch the ceiling','sprig',1,38,'Hard onto the seesaw, light on the other end.',{go:S=>any(S,f=>f.hi<=34),live:null}),
 O('l4','loft','Launch someone off the Rude Seesaw','thimble',1,36,'Someone stands on one end. Tap it, or drop a friend on the other.',{go:S=>has(S,'seesaw')}),
 O('l5','loft','Two volunteers with the Giant Pompom','bodkin',1,42,'Pull it to one side first, then let go.',{go:S=>S.fl.filter(f=>f.hits.has('pom')).length>=2}),
 O('l6','loft','Bounce, flip, and land on both feet','thimble',2,60,'Open out early. The bed gives you another try.',{go:S=>any(S,f=>f.stuck&&f.rot>=.8)}),
 O('l7','loft','Three flips between everyone','noodle',2,60,'All flips in one show are added up.',{go:S=>S.F>=3}),
 O('l8','loft','Stick someone to the Jam Patch','thimble',1,50,'Put it low, then throw.',{nd:'jam',live:s=>s.dolls.some(d=>d.hang&&d.hang.k==='jam'),hold:.4}),
 O('l9','loft','Two people on one Hat Magnet','bodkin',1,60,'They have to stand close together.',{nd:'magnet',live:s=>s.dolls.filter(d=>d.hang&&d.hang.k==='magnet').length>=2,hold:.3}),
 O('l10','loft','Out of a bubble, then three bounces','sprig',2,70,'Pop it with a tap when they are high.',{nd:'bubble',go:S=>any(S,f=>f.hits.has('bubble')&&f.bnc>=3)}),
 O('n1','nap','Someone into the jelly. Quietly','thimble',1,45,'Jelly makes no noise at all.',{go:S=>has(S,'jelly')&&!S.woke}),
 O('n2','nap','Fall 3 metres without waking him','sprig',1,50,'Aim for something soft.',{go:S=>any(S,f=>f.drop>=270)&&!S.woke}),
 O('n3','nap','A cuckoo hit without waking him','colonel',1,50,'Put something soft where they land.',{go:S=>has(S,'cuckoo')&&!S.woke}),
 O('n4','nap','Now wake him up. For science','dumpling',1,45,'Just be yourself.',{go:S=>S.woke}),
 O('n5','nap','Half a flip without waking him','noodle',1,55,'Tap the jelly while someone is in it, then tuck.',{go:S=>S.one>=.5&&!S.woke}),
 O('n6','nap','Two people sharing the top shelf','sprig',1,45,'One at a time, gently.',{live:s=>s.dolls.filter(d=>!d.held&&d.touch&&where(s,d)==='top').length>=2,hold:.8}),
 O('n7','nap','Three volunteers, and he sleeps on','thimble',2,80,'Pile them in the jelly, then tap it.',{go:S=>S.nd>=3&&!S.woke}),
 O('n8','nap','Tickle someone. Quietly','sprig',1,60,'Laughing is fine. Falling is loud.',{nd:'tickle',go:S=>has(S,'tickle')&&!S.woke}),
 O('n9','nap','Two sneezes, and nobody wakes','thimble',1,65,'Pepper next to the jelly.',{nd:'sneeze',go:S=>S.fl.filter(f=>f.hits.has('sneeze')).length>=2&&!S.woke}),
 O('n10','nap','13 points while he sleeps','noodle',2,85,'High and spinning, with a soft end.',{go:S=>S.sum>=13&&!S.woke}),
 O('y1','yard','Hang someone on the washing line','sprig',1,55,'Drop them across it. They grab it by themselves.',{live:s=>s.dolls.some(d=>d.hang&&d.hang.k==='line'),hold:.3}),
 O('y2','yard','Two on the line at once','noodle',1,62,'They hold on for six seconds.',{live:s=>s.dolls.filter(d=>d.hang&&d.hang.k==='line').length>=2,hold:.3}),
 O('y3','yard','Blow someone from wall to wall','sprig',1,62,'Fan first, then wait for the wind to agree.',{go:S=>any(S,f=>f.x1-f.x0>=270&&(f.hits.has('fan')||!f.thr))}),
 O('y4','yard','Float someone up to the sky','thimble',1,58,'Three balloons will do it. Not under the line.',{go:S=>any(S,f=>f.hits.has('balloon')&&f.hi<=60)}),
 O('y5','yard','Two and a half seconds in the air','noodle',1,62,'Balloons, bubbles or a very good throw.',{go:S=>S.air>=2.5}),
 O('y6','yard','Let go of the line, land on your feet','colonel',2,90,'Tap someone who is hanging.',{go:S=>any(S,f=>f.stuck&&f.hung)}),
 O('y7','yard','Four different things in one show','bodkin',2,95,'Dot counts every invention that joins in.',{go:S=>S.things>=4}),
 O('y8','yard','In one cupboard, out of the other','bodkin',1,80,'Drop somebody in front of the doors.',{nd:'door',go:S=>has(S,'door')}),
 O('y9','yard','Fizzy Trousers, right up to the clouds','sprig',1,85,'Light people fizz best.',{nd:'fizz',go:S=>any(S,f=>f.hits.has('fizz')&&f.hi<=110)}),
 O('y10','yard','21 points from the judges','colonel',1,95,'Wind, fan, balloons. Use them all.',{go:S=>S.sum>=21}),
 O('k1','bake','Toast someone','mop',1,70,'Drop them in the slot.',{go:S=>has(S,'toaster')}),
 O('k2','bake','Popcorn, from underneath','dumpling',1,70,'Wait until someone rides over the pot.',{go:S=>has(S,'corn')}),
 O('k3','bake','Toast two people in one show','bodkin',1,85,'It takes two at a squeeze.',{go:S=>S.fl.filter(f=>f.hits.has('toaster')).length>=2}),
 O('k4','bake','Out of the toaster, two flips','noodle',1,85,'The toaster gives a good spin. Tuck!',{go:S=>any(S,f=>f.hits.has('toaster')&&f.rot>=2)}),
 O('k5','bake','Into the toaster with no hands','mop',1,90,'Someone has to be launched into it.',{go:S=>any(S,f=>f.hits.has('toaster')&&!f.thr)}),
 O('k6','bake','Toasted, then land on both feet','colonel',2,120,'Tuck once around, then open out.',{go:S=>any(S,f=>f.stuck&&f.hits.has('toaster'))}),
 O('k7','bake','22 points from the judges','mop',2,130,'High, spinning and messy, all at once.',{go:S=>S.sum>=22}),
 O('k8','bake','More than a second in the air, in honey time','thimble',1,110,'Start the Honey Clock while they fly.',{nd:'honey',go:S=>has(S,'honey')&&S.air>=1.1}),
 O('k9','bake','Out of the pipe, into the baking','mop',2,125,'The pipe, then the toaster or the popcorn, in one show.',{nd:'pipe',go:S=>has(S,'pipe')&&(has(S,'toaster')||has(S,'corn'))}),
 O('k10','bake','Five different things in one show','dumpling',1,120,'A long machine. Or very quick fingers.',{go:S=>S.things>=5}),
 O('p1','parl','Three people standing on the ceiling','purl',1,95,'Flip the room and give them a moment.',{live:s=>s.g<0&&s.dolls.filter(d=>d.mode==='up').length>=3,hold:.4}),
 O('p2','parl','Make a giant','sprig',1,90,'Stand someone under the spout.',{live:s=>s.dolls.some(d=>d.sz>1.35),hold:.2}),
 O('p3','parl','A tiny person, a long way down','colonel',1,100,'The second pour makes them small.',{go:S=>any(S,f=>f.tiny&&f.drop>=220)}),
 O('p4','parl','Turn the room over twice in one flop','purl',1,105,'Tap the chandelier while they are still falling.',{go:S=>any(S,f=>f.gf>=2)}),
 O('p5','parl','Dance on the ceiling','purl',1,105,'Music first, then the chandelier. Or the other way.',{live:s=>s.g<0&&s.dolls.some(d=>d.mode==='up'&&d.dance>0),hold:.5}),
 O('p6','parl','Three flips in one flop','noodle',2,150,'If down keeps moving, nobody ever lands.',{go:S=>S.one>=3}),
 O('p7','parl','24 points from the judges','bodkin',2,160,'You know all three of them by now.',{go:S=>S.sum>=24}),
 O('p8','parl','Gravity Knob and chandelier in one flop','colonel',1,140,'Two wrongs. Which way is down now?',{nd:'knob',go:S=>any(S,f=>f.hits.has('knob')&&f.gf>=2)}),
 O('p9','parl','A giant on the Hurry-Up Belt','mop',1,140,'Pour first, then press.',{nd:'belt',go:S=>any(S,f=>f.big&&f.hits.has('belt'))}),
 O('p10','parl','Six different things in one show','purl',2,180,'Fill the room. Then start at one end.',{go:S=>S.things>=6})
];
/* three orders hang on the board at a time. Anyone stuck can put one at the back of the queue */
const board=s=>ORDERS.filter(o=>o.room===s.R.id&&!s.m.done[o.id]).sort((a,b)=>(s.m.later[a.id]||0)-(s.m.later[b.id]||0)).slice(0,3);
const later=(s,id)=>{let n=0;for(const k in s.m.later)n=Math.max(n,s.m.later[k]);s.m.later[id]=n+1};
/* ---- the flop book: things nobody asks for */
const T=(id,n,h,go)=>({id,n,h,go});
const TRICKS=[
 T('flat','The Pancake','Fall 3 metres and land on nothing but the floor.',S=>any(S,f=>f.drop>=280&&!f.hits.size)),
 T('hat','The Hat-Trick','Three volunteers in one show.',S=>S.nd>=3),
 T('crowd','Standing Room Only','Five volunteers in one show.',S=>S.nd>=5),
 T('half','The Upside Hello','Exactly half a flip.',S=>any(S,f=>f.rot>=.42&&f.rot<=.62&&f.drop>=100)),
 T('triple','The Triple','Three flips in one flop.',S=>S.one>=3),
 T('six','The Washing Machine','Six flips in one flop.',S=>S.one>=6),
 T('neat','Not a Hair Moved','Fall 2 metres, land on both feet, no flips.',S=>any(S,f=>f.stuck&&f.rot<.4&&f.drop>=200)),
 T('gym','Ten Out of Ten','Two flips and a two-foot landing.',S=>any(S,f=>f.stuck&&f.rot>=2)),
 T('float','The Lost Balloon','Four seconds in the air.',S=>S.air>=4),
 T('basement','Down the Hatch','Trapdoor Shelf, then a soft landing.',S=>has(S,'trap')&&(has(S,'pillow')||has(S,'jelly')||has(S,'bath'))),
 T('sandwich','Bread and Jam','Toaster and Jam Patch together.',S=>has(S,'toaster')&&has(S,'jam')),
 T('trifle','The Trifle','Custard and jelly. No fruit.',S=>has(S,'custard')&&has(S,'jelly')),
 T('soup','Custard Soup','Custard, then the bath.',S=>has(S,'custard')&&any(S,f=>f.splash)),
 T('post','First Class Post','Through the cupboards, into the bath.',S=>any(S,f=>f.hits.has('door')&&f.splash)),
 T('twice','In and In Again','Through the cupboards twice in one flop.',S=>any(S,f=>f.doors>=2)),
 T('kite','The Kite','Fan and balloons on the same person.',S=>any(S,f=>f.hits.has('fan')&&f.hits.has('balloon'))),
 T('duet','The Duet','Two people hit by the same Big Hello.',S=>S.fl.filter(f=>f.hits.has('glove')).length>=2),
 T('high5','Hello, Goodbye','Big Hello, then the fan.',S=>has(S,'glove')&&has(S,'fan')),
 T('ping','Ping Pong','Trampoline and Boing Plate in one flop.',S=>any(S,f=>f.hits.has('tramp')&&f.hits.has('boing'))),
 T('dozen','Bouncy Castle','Seven bounces in one flop.',S=>any(S,f=>f.bnc>=7)),
 T('library','Do Not Stack','Two people into the boxes.',S=>S.fl.filter(f=>f.hits.has('books')).length>=2),
 T('sneezy','Bless You All','Three people sneeze in one show.',S=>S.fl.filter(f=>f.hits.has('sneeze')).length>=3),
 T('popstar','Snack Break','Popcorn during a dance.',S=>has(S,'corn')&&has(S,'record')),
 T('disco','Disco Elbow','Tickled while the music plays.',S=>has(S,'tickle')&&has(S,'record')),
 T('slowmo','The Long Goodbye','Honey Clock and three flips.',S=>has(S,'honey')&&S.F>=3),
 T('comet','The Comet','Fizzy Trousers and two flips.',S=>any(S,f=>f.hits.has('fizz')&&f.rot>=2)),
 T('bubbath','Bubble Bath','A bubble and the bath.',S=>any(S,f=>f.hits.has('bubble')&&f.splash)),
 T('hoover','Spring Clean','Pipe and soap in one show.',S=>has(S,'pipe')&&has(S,'soap')),
 T('ringer','Dinner Bell','Cuckoo Clock and Giant Pompom.',S=>has(S,'cuckoo')&&has(S,'pom')),
 T('hanger','Hang About','Hat Magnet and Jam Patch.',S=>has(S,'magnet')&&has(S,'jam')),
 T('wheelie','Off You Go','Dizzy Wheel, then a two-foot landing.',S=>any(S,f=>f.hits.has('wheel')&&f.stuck)),
 T('domino','One Tap Wonder','The Stomp Button and three other things.',S=>S.press&&S.things-(has(S,'stomp')?1:0)>=3),
 T('whisper','Library Voices','20 points without waking Mr. Bolster.',(S,s)=>s.R.nap&&!S.woke&&S.sum>=20),
 T('giant','Big Baby','A giant falls 2 metres.',S=>any(S,f=>f.big&&f.drop>=200)),
 T('moonless','Not My Ceiling','Gravity turns over and someone dances.',S=>any(S,f=>f.gf>=1)&&has(S,'record')),
 T('all','Kitchen Sink','Seven different things in one show.',S=>S.things>=7),
 T('perfect','Full Marks','30 points. All three tens.',S=>S.a+S.b+S.c>=30)
];
/* ---- hats. w is the weight in the draw; the odds on the page are worked out from the same numbers */
const HATS=[['cap','Paper Cap',8],['egg','Egg Cosy',8],['bow','Big Bow',8],['cone','Party Cone',8],['pan','Saucepan',8],['leaf','Single Leaf',8],['tea','Tea Towel',8],['spool','Cotton Spool',8],['flower','Daisy',8],['prop','Propeller',3],['top','Top Hat',3],['cake','Slice of Cake',3],['duck','Bath Duck',3],['plunger','Plunger',3],['crown','Button Crown',1],['halo','Bent Halo',1],['ship','Small Ship',1]];
const PARCEL={p:.2,max:7,min:12};
const hatOdds=m=>{const L=HATS.filter(h=>!m.hats[h[0]]),W=L.reduce((a,h)=>a+h[2],0);return L.map(h=>({id:h[0],n:h[1],p:h[2]/W}))};

const freshMeta=()=>({v:1,btn:0,own:{boing:1,glove:1},done:{},later:{},tricks:{},lay:{},alt:{},crew:['bodkin','dumpling'],met:{bodkin:1,dumpling:1},dolls:{},hats:{},room:'shop',seen:{},since:0,sigs:[],shows:0,best:{},act:0,fin:0,com:null,coms:0,flips:0,high:0,pats:0,since2:0,evN:0,papers:{},paper:{},open:{shop:1}});
const mem=(s,id)=>s.m.dolls[id]||(s.m.dolls[id]={fl:0,best:0,by:{},pats:0,love:0,hat:'',last:''});
const stamps=m=>ORDERS.reduce((a,o)=>a+(m.done[o.id]?o.st:0),0);
const where=(s,d)=>{for(const h of s.R.shelf)if(Math.abs(d.cx-h[0])<h[2]+8&&d.cy<h[1]+2&&d.cy>h[1]-d.leg-d.D.tl*1.3*d.sz-14)return h[3];return''};
const LOVE=[3,9,18],heart=v=>v>=18?3:v>=9?2:v>=3?1:0;

/* ---- starting, and going into a room */
const newWorld=(meta,seed=7)=>{const s={t:0,seed,m:meta||freshMeta(),ev:[],dolls:[],balls:[],crates:[],bubs:[],items:[],solid:[],later:[],pud:[],g:1,gy:G0,gk:0,gt:0,slow:0,grab:null,tuck:false,show:null,hands:0,noise:0,nap:0,wind:0,R:ROOMS[0],build:false,evt:null,evWait:70,hold:{},demo:null,uid:1,chatT:3};enter(s,s.m.room);return s};
const baseSolid=s=>{const R=s.R,b=[box(200,RH+30,260,30,{floor:1,mu:R.mu,sv:R.belt||0}),box(200,-30,260,30,{mu:R.mu}),box(-30,240,30,400,{mu:.3,nog:1}),box(430,240,30,400,{mu:.3,nog:1})];for(const h of R.shelf)b.push(box(h[0],h[1]+5,h[2],5,{shelf:1,mu:.8}));return b};
const place=(s,k,x,y,f)=>{const i={k,x,y,f,id:s.uid++,t:0,cdT:0,sq:0,op:0,mine:[]};s.items.push(i);ITEMS[k].init&&ITEMS[k].init(i,s);return i};
const unplace=(s,i)=>{for(const d of s.dolls){if(d.hang&&d.hang.it===i)drop(s,d);if(d.gone&&d.gone.to===i)backFrom(s,d)}s.balls=s.balls.filter(b=>!i.mine.includes(b));s.crates=s.crates.filter(b=>!i.mine.includes(b));s.items=s.items.filter(q=>q!==i);s.later=s.later.filter(l=>l.it!==i)};
const layout=s=>s.m.lay[s.R.id]||s.R.house;
const keepLay=s=>{if(s.demo&&s.demo.act!==4)return;s.m.lay[s.R.id]=s.items.map(i=>[i.k,Math.round(i.x),Math.round(i.y),i.f])};
const addDoll=(s,id,x,y)=>{const d=makeDoll(s,id,x,y);d.mem=mem(s,id);s.dolls.push(d);return d};
const spots=n=>{const o=[];for(let i=0;i<n;i++)o.push(46+(i+.5)*308/n);return o};
const enter=(s,id,lay)=>{const R=roomOf(id);Object.assign(s,{R,dolls:[],balls:[],crates:[],bubs:[],items:[],later:[],pud:[],g:1,gy:G0,gk:0,gt:0,slow:0,grab:null,tuck:false,show:null,noise:0,nap:0,wind:0,windT:0,evt:null,build:false,hold:{},flipG:0,hands:s.t});s.m.room=id;
 for(const [k,x,y,f] of lay||layout(s))if(ITEMS[k])place(s,k,x,y,f);
 s.solid=baseSolid(s);for(const i of s.items)for(const b of (ITEMS[i.k].solids?ITEMS[i.k].solids(i,s):[]))s.solid.push(b);const first=!s.m.seen[id];crew(s);if(id==='shop'&&first){s.calm=1;put(s,s.dolls[0],150,466);if(s.dolls[1])put(s,s.dolls[1],298,168)}s.m.seen[id]=1};
const put=(s,d,x,y)=>{com(d);shift(d,x,d.cy+y-low(d,1)-.3);const w=d.D.hw*.5*d.sz+4;d.feet=[{x:x-w,t:1,a:0,b:0},{x:x+w,t:1,a:0,b:0}];d.mode='up';d.tone=1};
const crew=s=>{const L=s.m.crew,xs=spots(L.length);L.forEach((id,i)=>{if(!s.dolls.some(d=>d.id===id)){const x=xs[i];addDoll(s,id,x,groundAt(s,x,RH-70)-.5)}});s.dolls=s.dolls.filter(d=>L.includes(d.id)||s.demo&&s.demo.act!==4)};

/* ---- shows: from the first tumble until everybody is still */
const startFlop=(s,d,why)=>{if(s.build)return;if(!s.show)s.show={t0:s.t,fl:[],hits:new Set(),seq:[],woke:false,hands:s.t-s.hands<15,quiet:0},s.t-s.stompT<.7&&stomped(s);const S=s.show;if(d.fl&&S.fl.includes(d.fl)){if(d.fl.end){d.fl.end=0;d.fl.top=d.cy}if(why==='throw')d.fl.thr=1;return}
 com(d);d.bnc=0;d.fl={d,id:d.id,why,thr:why==='throw'?1:0,rot:0,ph:0,top:d.cy,drop:0,air:0,bnc:0,hits:new Set(),x0:d.cx,x1:d.cx,hi:d.cy,t0:s.t,end:0,stuck:0,splash:0,gf:0,doors:0,from:where(s,d),y0:d.cy,big:d.sz>1.3,tiny:d.sz<.75};S.fl.push(d.fl)};
const endFlop=(s,d)=>{const f=d.fl;if(!f||f.end)return;f.rot+=Math.abs(f.ph)/TAU;f.ph=0;f.end=s.t};
const credit=(s,d,it)=>{const k=it.k,S=s.show;if(!d.fl||!S)return;if(k==='door'&&it!==d.fl.ld){d.fl.doors++;d.fl.ld=it}else if(k==='door')d.fl.doors++;if(d.fl.hits.has(k)&&S.hits.has(k))return;const nu=!S.hits.has(k);d.fl.hits.add(k);S.hits.add(k);if(nu){S.seq.push(k);ev(s,'link',{n:S.seq.length,x:d.cx,y:d.cy,it:k})}d.lastBy=k};
const track=(s,d)=>{const f=d.fl;if(!f)return;const u=upDir(s);let da=d.ang-d.la;if(da>Math.PI)da-=TAU;if(da<-Math.PI)da+=TAU;d.la=d.ang;if(f.end||d.gone)return;
 f.x0=Math.min(f.x0,d.cx);f.x1=Math.max(f.x1,d.cx);let hi=1e9;for(const p of d.p)hi=Math.min(hi,p.y-p.r);if(f.y0-d.cy>14)f.hi=Math.min(f.hi,hi);if(d.sz<.75)f.tiny=true;if(d.sz>1.3)f.big=true;
 if(s.g!==f.lg){if(f.lg)f.gf++;f.lg=s.g;f.top=d.cy}
 if(d.air>0&&!d.held){const b=Math.floor((f.rot+Math.abs(f.ph)/TAU)*1+.02);f.ph+=da;const a=Math.floor((f.rot+Math.abs(f.ph)/TAU)+.02);if(a>b&&d.air>.1)ev(s,'flip',{d,n:a});f.air=Math.max(f.air,d.air);if((f.top-d.cy)*u>0)f.top=d.cy}
 else if(f.ph){f.rot+=Math.abs(f.ph)/TAU;f.ph=0}
 if(!d.held){const dr=(d.cy-f.top)*u;if(dr>f.drop)f.drop=dr}else f.top=d.cy;
 if(d.touch&&d.air===0&&(f.top-d.cy)*u<-10&&d.ground>.05&&d.ground<.08)f.top=d.cy;
 if(d.mode==='limp'&&d.still>.28)endFlop(s,d)};
/* the three judges. Each looks at one thing only, and these tables are all there is to it */
const SPIN=[.35,.7,1,1.5,2,3,4,5.5,7.5],HIGH=[30,70,115,165,220,280,335,385,430],MESS=[1,1.5,2,3,3.5,4,5,6,7];
const mark=(v,T)=>{let n=1;for(const t of T)if(v>=t)n++;return n};
const FRESH=[1,.85,.65,.5,.4,.3];
const sumUp=s=>{const S=s.show;let F=0,one=0,drop=0,air=0;for(const f of S.fl){endFlop(s,f.d);F+=f.rot;one=Math.max(one,f.rot);drop=Math.max(drop,f.drop);air=Math.max(air,f.air)}
 S.F=F;S.one=one;S.drop=drop;S.air=air;S.nd=S.fl.length;S.things=S.hits.size;S.a=mark(F,SPIN);S.b=mark(drop+Math.max(0,air-1)*70,HIGH);S.c=mark(S.things+(S.nd-1)*.5+(S.things?0:.0),MESS);S.sum=S.a+S.b+S.c;S.stuck=any(S,f=>f.stuck&&f.rot>=.4&&f.drop>=60);return S};
const judge=s=>{const S=sumUp(s),m=s.m;s.show=null;for(const f of S.fl)f.d.fl=null;
 if(S.sum<=4&&!S.hits.size&&!any(S,f=>f.thr&&f.drop>40))return;
 if(!S.hands&&s.hands<S.t0){ev(s,'zzz');return}
 const sig=[...S.hits].sort().join('+')+'|'+Math.min(3,S.nd)+'|'+Math.floor(S.one)+'|'+(any(S,f=>f.thr)?'t':''),seen=m.sigs.filter(q=>q===sig).length;m.sigs.push(sig);if(m.sigs.length>8)m.sigs.shift();
 const fr=FRESH[Math.min(seen,5)];let mult=s.R.pay*fr;const why=[];if(seen)why.push('Seen it x'+fr);if(S.stuck){mult*=1.25;why.push('Two feet x1.25')}
 if(S.fl.some(f=>f.d.patched)){mult*=1.3;why.push('Patched up x1.3')}for(const f of S.fl)f.d.patched=0;
 const h=Math.max(...S.fl.map(f=>heart(mem(s,f.id).love)));if(h){mult*=1+h*.1;why.push('Friends x'+(1+h*.1).toFixed(1))}
 if(s.evt){const e=s.evt;if(e.k==='dark'){mult*=1.5;why.push('In the dark x1.5')}if(e.k==='gold'&&S.fl.some(f=>f.d===e.d)){mult*=2;why.push('Gold button x2')}if(e.k==='kids'){const v=[S.a,S.b,S.c][e.j];S.sum+=v;why.push('The class loves '+['spins','heights','messes'][e.j]+' +'+v)}
  if(e.k==='insp'){if(e.go(S)){const r=Math.round(40*s.R.pay);m.btn+=r;ev(s,'evdone',{k:'insp',b:r});s.evt=null}}if(s.evt&&e.n&&--e.n<=0){ev(s,'evend',{k:e.k});s.evt=null}}
 const pay=Math.max(1,Math.round(S.sum*mult));m.btn+=pay;m.shows++;m.flips+=S.F;m.high=Math.max(m.high,Math.round(S.drop));const best=S.sum>(m.best[s.R.id]||0)&&S.sum>=15;m.best[s.R.id]=Math.max(m.best[s.R.id]||0,Math.min(30,S.sum));
 for(const f of S.fl){const M=mem(s,f.id),D=f.d.D;M.fl++;M.best=Math.max(M.best,S.sum);for(const k of f.hits){M.by[k]=(M.by[k]||0)+1;M.last=k}
  const L=D.like,ok=L==='boing'?['boing','tramp','toaster','seesaw','corn'].some(k=>f.hits.has(k)):L==='bath'?f.splash:L==='spin'?f.rot>=1.5:L==='soft'?(f.stuck||['pillow','jelly','bath'].some(k=>f.hits.has(k))):L==='high'?f.drop>=250:L==='magnet'?['magnet','stomp','wheel','cuckoo','glove','pipe','trap'].some(k=>f.hits.has(k)):L==='mess'?S.things>=3:has(S,'record')||has(S,'honey')||f.rot>=2;
  if(ok){const a=heart(M.love);M.love++;const b=heart(M.love);ev(s,'love',{d:f.d,up:b>a?b:0})}}
 const got=[],tr=[];if(!s.demo)for(const o of board(s))if(o.go&&o.go(S,s))got.push(o);for(const t of TRICKS)if(!m.tricks[t.id]&&t.go(S,s))tr.push(t);
 ev(s,'judge',{a:S.a,b:S.b,c:S.c,sum:S.sum,pay,why,best,S,fr});
 for(const o of got)fill(s,o);for(const t of tr){m.tricks[t.id]=1;const b=Math.round(20*s.R.pay);m.btn+=b;ev(s,'trick',{t,b})}
 if(S.sum>=PARCEL.min){m.since++;if(!s.parcel&&(rnd(s)<PARCEL.p||m.since>=PARCEL.max)){m.since=0;s.parcel={x:rr(s,70,330),y:-30,t:0};ev(s,'parcel')}}
 if(m.com&&!s.demo&&m.com.room===s.R.id){const c=COMS.find(q=>q.id===m.com.id);if(c&&c.go(S,m.com.n,s)){const b=m.com.b;m.btn+=b;m.coms++;m.com=null;ev(s,'comdone',{b})}}
 if(s.demo)demoShow(s,S);chatter(s,S)};
const fill=(s,o)=>{if(s.m.done[o.id])return;const b=stamps(s.m);s.m.done[o.id]=1;s.m.btn+=o.b;const a=stamps(s.m);ev(s,'order',{o});for(const r of ROOMS)if(r.need>b&&r.need<=a)ev(s,'unlock',{r})};
/* going to a new room for the first time: what is there becomes yours */
const arrive=(s,id)=>{const R=roomOf(id),m=s.m,first=!m.open[id],got=[];if(stamps(m)<R.need)return null;if(first){m.open[id]=1;for(const k of R.give)if(!m.own[k]){m.own[k]=1;got.push(k)}if(R.doll&&!m.met[R.doll]){m.met[R.doll]=1;mem(s,R.doll);if(m.crew.length>=CREW)m.crew.shift();m.crew.push(R.doll)}}if(!s.kept)keepLay(s);s.kept=0;s.demo=null;enter(s,id);return{first,got,doll:first?R.doll:null}};
const COMS=[
 {id:'spin',t:n=>n+' flips in one show',lo:3,hi:9,go:(S,n)=>S.F>=n},
 {id:'one',t:n=>n+' flips by one volunteer',lo:2,hi:6,go:(S,n)=>S.one>=n},
 {id:'mess',t:n=>n+' different things in one show',lo:3,hi:7,go:(S,n)=>S.things>=n},
 {id:'many',t:n=>n+' volunteers in one show',lo:3,hi:5,go:(S,n)=>S.nd>=n},
 {id:'sum',t:n=>n+' points from the judges',lo:20,hi:28,go:(S,n)=>S.sum>=n},
 {id:'air',t:n=>n+' seconds in the air',lo:2,hi:4,go:(S,n)=>S.air>=n},
 {id:'feet',t:n=>n+' flips and a two-foot landing',lo:1,hi:3,go:(S,n)=>any(S,f=>f.stuck&&f.rot>=n-.1)}];
const newCom=s=>{const c=pick(s,COMS),R=pick(s,ROOMS.filter(r=>s.m.open[r.id])),q=rnd(s),n=Math.round(lerp(c.lo,c.hi,q));s.m.com={id:c.id,n,room:R.id,b:Math.round((60+q*90)*R.pay/2)};return s.m.com};

/* ---- the grand demonstration: five acts, each with a set number of goes. Run out and the crowd simply asks to see it again */
const ACTS=[
 {n:'The Warm-Up',t:'Win 40 points in 3 shows',goes:3,lay:[['boing',120,480,1],['tramp',290,480,-1],['glove',36,480,1]],crew:['bodkin','dumpling','noodle'],pts:40},
 {n:'The Quiet Bit',t:'A 2 metre fall. The front row has a baby asleep',goes:3,nap:1,lay:[['jelly',200,480,1],['pillow',70,480,1],['balloon',340,480,-1]],crew:['thimble','sprig','noodle'],go:S=>any(S,f=>f.drop>=200)&&!S.woke},
 {n:'Hung Out to Dry',t:'Hang two people on the line together',goes:4,wind:1,line:230,noshelf:1,lay:[['fan',42,480,1],['boing',210,480,1],['bubble',340,480,-1]],crew:['sprig','colonel','noodle'],live:s=>s.dolls.filter(d=>d.hang&&d.hang.k==='line').length>=2},
 {n:'The Wrong Way Up',t:'Three flips in one flop, with a chandelier',goes:4,chand:1,noshelf:1,lay:[['toaster',330,480,-1],['record',50,480,1]],crew:['purl','mop','noodle'],go:S=>S.one>=3},
 {n:'Everything at Once',t:'Your own machine. One pull of the lever: 5 things, 3 people',goes:99,lever:1,own:1,go:S=>S.things>=5&&S.nd>=3&&S.lever}
];
const startDemo=(s,a)=>{const A=ACTS[a];s.demo={act:a,left:A.goes,pts:0,won:0};const R={...roomOf('hall'),...A};R.id='hall';R.n='Grand Hall';if(A.noshelf)R.shelf=[];const c=s.m.crew;if(!A.own)s.m.crew=A.crew;else if(c.length<4)s.m.crew=Object.keys(s.m.met).slice(0,CREW);const mu=R.mu;
 const base=roomOf('hall'),keep=ROOMS.indexOf(base);ROOMS[keep]=R;enter(s,'hall',A.own?(s.m.lay.hall||null):A.lay);ROOMS[keep]=base;if(!A.own)s.m.crew=c;s.show=null;ev(s,'act',{a,A})};
const demoWin=s=>{const D=s.demo;if(D.won)return;D.won=1;s.m.act=Math.max(s.m.act,D.act+1);const b=[80,100,120,150,400][D.act];s.m.btn+=b;if(D.act===4){s.m.fin=1;for(const j of['pompom','prof','dot'])s.m.met[j]=1}ev(s,'actwon',{a:D.act,b})};
const demoShow=(s,S)=>{const D=s.demo,A=ACTS[D.act];if(D.won)return;D.pts+=S.sum;if(A.pts?D.pts>=A.pts:A.go&&A.go(S)){demoWin(s);return}D.left--;if(D.left<=0){D.left=A.goes;D.pts=0;ev(s,'again',{a:D.act})}else ev(s,'actgo',{left:D.left,pts:D.pts})};
const pullLever=s=>{if(!s.demo||s.demo.act!==4||s.leverT>s.t)return false;s.leverT=s.t+4;s.hands=s.t;const L=s.items.filter(i=>i.k!=='stomp').sort((a,b)=>a.x-b.x);L.forEach((it,k)=>s.later.push({t:.15+k*.22,it,lev:1}));s.lev=s.t+6;ev(s,'lever');return true};

/* ---- talk. They remember who did what to them */
const say=(s,d,t,sec=2.2)=>{if(!d)return;for(const q of s.dolls)if(q!==d&&q.say&&q.say.t<1.2)q.say=null;d.say={t:sec,w:t};ev(s,'say',{d,w:t})};
const NM=k=>ITEMS[k].n;
const LINES={
 good:['Again! Again!','Did you see my legs?','I counted the ceiling twice.','That was me! I did that!','Write that one down.','I felt like a scarf.','My left foot is thrilled.','Ten. I give it ten.'],
 mid:['A solid six.','Nice. Rounder next time.','I have fallen off better beds.','More wobble, please.','I liked the middle part.','Good floor, this.','Seven, for effort.'],
 low:['Was that it?','I have sat down harder.','Two. Two and a half.','My gran falls further.','Did we start?'],
 throwx:['Wheee!','I can see my house!','Higher!','Mind the lamp!','Goodbye!','Hello up there!'],
 pat:['Ooh. Good as new.','Tickles!','Thank you, boss.','You fixed my squeak.','Again? Yes please.','Best hands in the shop.'],
 idle:['Is it my turn?','What does this one do?','I had porridge. I am ready.','Pick me!','I tied my shoes for this.','Boss? Boss. Boss!','I brought spare stuffing.','Is that thing on?']};
const VOICE={bodkin:['I was born for this. Well, sewn.','Twice more, then lunch.'],dumpling:['I am the soft landing.','Make way. Wide way.'],noodle:['Which way are my knees?','I think I tied a knot.'],thimble:['In my day we had stairs.','Lovely. Now a bigger one.'],sprig:['UP! UP! UP!','I weigh as much as toast!'],colonel:['Formation: heap!','Permission to flop!'],mop:['Hair first. Always.','I cleaned the floor with me.'],purl:['And five, six, seven, whoops.','That was a pirouette. Ish.'],pompom:['More spin, darling!','I gave myself a nine.'],prof:['By my tape, that was high.','Fascinating. Ow-less, too.'],dot:['MESS! MESS! MESS!','I give the floor a ten!']};
const chatter=(s,S)=>{const f=pick(s,S.fl),d=f.d,M=mem(s,f.id),k=[...f.hits][0];if(rnd(s)<.25&&S.sum<22)return;let t;const r=rnd(s);if(S.woke)t='Shh! Sorry, Mr. Bolster.';else if(S.stuck&&r<.6)t='Ta-daa!';else if(k&&r<.5){const n=M.by[k]||1;t=n===1?'So that is a '+NM(k)+'!':n===3?NM(k)+' again! My third.':n===10?'Ten times, '+NM(k)+'. We are friends now.':n>4&&n%5===0?NM(k)+', number '+n+'. Still good.':null}if(!t)t=r<.75?pick(s,VOICE[f.id]):pick(s,S.sum>=18?LINES.good:S.sum>=10?LINES.mid:LINES.low);say(s,d,t)};
const noise=(s,v)=>{if(!s.R.nap||s.nap>0)return;s.noise=Math.min(110,s.noise+v);if(s.noise>=100){s.nap=4.5;s.noise=100;if(s.show)s.show.woke=true;ev(s,'woke')}};

/* ---- visitors and accidents. One at a time, never while there is a demonstration */
const EVENTS=['pigeon','dark','insp','kids','leak','gold'];
const happen=(s,k)=>{const e=s.evt={k,t:k==='dark'?28:k==='leak'?26:90};if(k==='pigeon'){e.t=14;e.x=-30;e.y=rr(s,60,170);e.vx=1}if(k==='dark')e.n=0;if(k==='insp'){const W=[['a two-foot landing',S=>any(S,f=>f.stuck)],['two flips',S=>S.F>=2],['three volunteers',S=>S.nd>=3||S.nd>=s.dolls.length],['a 3 metre fall',S=>S.drop>=280],['three things in one show',S=>S.things>=3]];const w=pick(s,W);e.w=w[0];e.go=w[1];e.n=4}if(k==='kids'){e.j=Math.floor(rnd(s)*3);e.n=3}if(k==='gold'){e.d=pick(s,s.dolls);e.n=4}if(k==='leak')e.x=rr(s,80,320);ev(s,'event',{k,e})};
const eventStep=s=>{if(s.demo){s.evt=null;return}if(s.evt){const e=s.evt;e.t-=DT;if(e.k==='gold'&&!s.dolls.includes(e.d)){s.evt=null;return}
  if(e.k==='pigeon'){e.x+=(e.hit?220:52)*DT;e.y+=(e.hit?-160:Math.sin(e.t*5)*18)*DT;if(!e.hit)for(const p of [...s.dolls.filter(d=>d.mode==='limp'&&!d.gone&&!d.held).flatMap(d=>d.p),...s.balls])if(hyp(p.x-e.x,p.y-e.y)<20+p.r){popPigeon(s);break}if(e.x>440||e.y<-60){s.evt=null;return}}
  if(e.k==='leak'){e.y2=(e.y2||0)+DT}
  if(e.t<=0){ev(s,'evend',{k:e.k});s.evt=null}return}
 if(s.m.shows<8||s.t-s.hands>12)return;s.evWait-=DT;if(s.evWait<=0&&!s.show){s.evWait=rr(s,75,110);const k=EVENTS[s.m.evN%EVENTS.length];s.m.evN++;happen(s,k)}};
const popPigeon=s=>{const e=s.evt;if(!e||e.k!=='pigeon'||e.hit)return;e.hit=1;const b=Math.round(rr(s,12,34)*s.R.pay);s.m.btn+=b;ev(s,'pigeon',{b,x:e.x,y:e.y})};
const openParcel=s=>{const p=s.parcel;if(!p)return;s.parcel=null;const L=hatOdds(s.m);if(!L.length){const b=Math.round(45*s.R.pay);s.m.btn+=b;ev(s,'hat',{b,x:p.x,y:p.y});return}let r=rnd(s),h=L[0];for(const q of L){h=q;if((r-=q.p)<=0)break}s.m.hats[h.id]=1;ev(s,'hat',{h,x:p.x,y:p.y})};

/* ---- hands */
const tapItem=(s,i,auto)=>{if(i.cdT>0||s.build)return false;i.cdT=ITEMS[i.k].cd;if(!auto)s.hands=s.t;ITEMS[i.k].tap(s,i,auto);return true};
const itemBox=i=>{const K=ITEMS[i.k];return K.m==='floor'?[i.x-K.w/2,i.y-K.h,i.x+K.w/2,i.y]:K.m==='ceil'?[i.x-K.w/2,i.y,i.x+K.w/2,i.y+K.h]:[i.x-K.w/2,i.y-K.h/2,i.x+K.w/2,i.y+K.h/2]};
const itemAt=(s,x,y,pad=8)=>{let b=null,m=1e9;for(const i of s.items){const q=itemBox(i),Y1=i.k==='pipe'?i.y+K_PIPE:q[3];if(x>q[0]-pad&&x<q[2]+pad&&y>q[1]-pad&&y<Math.max(q[3],Y1)+pad){const l=hyp(x-(q[0]+q[2])/2,(y-(q[1]+q[3])/2)*.7);if(l<m){m=l;b=i}}}return b};
const K_PIPE=236;
const dollAt=(s,x,y,pad)=>{let b=null,m=pad;for(const d of s.dolls){if(d.gone)continue;for(let k=0;k<14;k++){const p=d.p[k],l=hyp(p.x-x,p.y-y)-p.r;if(l<m){m=l;b={d,i:k,l}}}for(const [a,c] of BONES){const A=d.p[a],B=d.p[c],l=hyp((A.x+B.x)/2-x,(A.y+B.y)/2-y)-5;if(l<m){m=l;b={d,i:c,l}}}}return b};
const BONES=[[1,5],[5,6],[2,7],[7,8],[3,9],[9,10],[4,11],[11,12]];
const grab=(s,x,y)=>{const q=dollAt(s,x,y,15);if(q){const d=q.d;s.grab={d,p:d.p[q.i],i:q.i,x,y,t:0,sx:x,sy:y,lx:x,mv:0,rest:0,up:0,wasHang:!!d.hang};s.hands=s.t;d.held=true;d.goal=null;d.windT=0;return s.grab}
 for(const b of s.balls)if(b.k!=='custard'&&hyp(b.x-x,b.y-y)<b.r+10){s.grab={p:b,b,x,y,t:0,lx:x,mv:0,rest:0,up:0};s.hands=s.t;return s.grab}
 for(const c of s.crates)if(c.k!=='plank'){const mx=(c.p[0].x+c.p[2].x)/2,my=(c.p[0].y+c.p[2].y)/2;if(hyp(mx-x,my-y)<c.w*.62){s.grab={p:c.p[0],c,x,y,t:0,lx:x,mv:0,rest:0,up:0};s.hands=s.t;return s.grab}}return null};
/* hands only ever go sideways: a swipe up or down belongs to whatever this game is shown in. Whoever is held goes up by themselves, and waits while the hand slides */
const LIFT={first:22,wait:.26,slid:.6,v:330};
const moveGrab=(s,x)=>{const g=s.grab;if(g)g.x=clamp(x,4,RW-4)};
const liftStep=(s,g)=>{if(g.b&&g.b.k==='pom')return;const u=upDir(s),dx=Math.abs(g.x-g.lx);g.lx=g.x;g.mv=g.mv*.8+dx/DT*.2;if(g.mv>45){g.rest=0;g.slid=1}else g.rest+=DT;
 const v=g.t>.13&&g.up<LIFT.first?170:g.rest>(g.slid?LIFT.slid:LIFT.wait)?LIFT.v:0;if(v){g.y-=u*v*DT;g.up+=v*DT}
 let e=16;if(g.d)for(const p of g.d.p)e=Math.max(e,u>0?g.p.y-p.y+p.r:p.y+p.r-g.p.y);e=Math.min(e,150)+7;g.y=clamp(g.y,u>0?e:12,u>0?RH-12:RH-e)};
/* let go without a throw: the touch turned out to be a swipe, or the game was put away */
const letGo=s=>{const g=s.grab;s.grab=null;if(!g)return;if(g.b){g.b.vx=g.b.vy=0}if(g.c)for(const p of g.c.p)p.vx=p.vy=0;if(!g.d)return;g.d.held=false;for(const p of g.d.p){p.vx*=.1;p.vy*=.1}};
const release=(s)=>{const g=s.grab;s.grab=null;if(!g||!g.d)return;const d=g.d;d.held=false;d.carried=1;s.hands=s.t;com(d);for(const p of d.p){const sp=hyp(p.vx,p.vy);if(sp>1050){p.vx*=1050/sp;p.vy*=1050/sp}}
 /* a swing goes up a little as well as along */const U=upDir(s),hv=Math.abs(d.vx);if(hv>150){const k=Math.min(330,hv*.5);for(const p of d.p)p.vy-=U*k;com(d)}
 const v=hyp(d.vx,d.vy);
 /* feet just below a shelf, body above it: they step onto it */if(v<140&&U>0){const l=low(d,1);for(const h of s.R.shelf)if(Math.abs(d.cx-h[0])<h[2]+4&&h[1]>d.cy+4&&l>h[1]&&l-h[1]<46){shift(d,d.cx,d.cy-(l-h[1])-.5);break}com(d)}
 for(const p of d.p)for(const b of s.solid)if(b.shelf&&hitBox(p,b))p.skip=b;
 const gy=groundAt(s,d.cx,d.cy,d);if(v<140&&Math.abs(d.ang)<.6&&(gy-d.cy)*U<d.leg+d.D.tl*d.sz+30){d.mode='rise';d.rt=.45;d.r0=d.leg*.8;d.fy=[];const w=d.D.hw*.5*d.sz+5;d.feet=[{x:d.cx-w,t:1,a:0,b:0},{x:d.cx+w,t:1,a:0,b:0}];d.out=0;return}
 d.mode='x';limp(s,d,.3,'throw');if(d.fl){d.fl.top=d.cy;d.fl.ph=0;d.fl.air=0;d.fl.y0=d.fl.hi=d.cy}d.air=.01;ev(s,'throw',{d,v})};
/* a pat: mends a seam, wakes up the lazy, lets go of the line */
const pat=(s,d)=>{s.hands=s.t;const M=mem(s,d.id);if(d.hang){drop(s,d);return'drop'}s.m.pats++;M.pats++;if(d.seam>0){d.seam--;if(!d.seam){d.patched=1;const b=Math.round(3*s.R.pay);s.m.btn+=b;ev(s,'mend',{d,b});say(s,d,pick(s,LINES.pat))}else ev(s,'stitch',{d});return'mend'}if(d.mode==='limp'){d.out=0;d.still=Math.max(d.still,.36)}else if(d.mode==='up'){d.pose='cheer';d.pt=.7;for(const p of d.p)p.vy-=120*upDir(s)}ev(s,'pat',{d});return'pat'};
const flipRoom=s=>{if(!s.R.chand||s.flipT>s.t)return false;s.flipT=s.t+.35;s.hands=s.t;s.flipG=s.flipG?0:1;ev(s,'grav',{v:s.flipG?2:0,chand:1});return true};
const backFrom=(s,d)=>{const g=d.gone;d.gone=null;const o=g.to;let x=o.x+o.f*34,y=o.y-52;if(g.k==='pipe'){x=o.x+o.f*66;y=o.y+42}shift(d,clamp(x,36,RW-36),clamp(y,50,RH-60));kick(d,g.vx,g.vy,g.om);d.mode='limp';d.out=.4;d.teleC=.9;if(d.fl)d.fl.top=d.cy;ev(s,g.k==='pipe'?'plop':'door',{x,y,out:1})};

/* ---- one sixtieth of a second */
const pairs=(s,D)=>{for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){const a=D[i],b=D[j];if(a.x1<b.x0||b.x1<a.x0||a.y1<b.y0||b.y1<a.y0)continue;for(const p of a.p)for(const q of b.p){const dx=q.x-p.x,dy=q.y-p.y,R=p.r+q.r,l2=dx*dx+dy*dy;if(l2<R*R&&l2>1e-6)bump(p,q,dx,dy,R,l2)}}};
const bump=(p,q,dx,dy,R,l2)=>{const l=Math.sqrt(l2),nx=dx/l,ny=dy/l,k=Math.min((R-l)*.6,1.2)/(p.w+q.w);const cv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;p.x-=nx*k*p.w;p.y-=ny*k*p.w;q.x+=nx*k*q.w;q.y+=ny*k*q.w;
 const a=q.w/(p.w+q.w),b=1-a;if(!p.c||cv*b<p.cv){p.cv=cv*b*.8;p.nx=-nx;p.ny=-ny;p.ce=.1;p.bx=q.vx;p.by=q.vy}if(!q.c||cv*a<q.cv){q.cv=cv*a*.8;q.nx=nx;q.ny=ny;q.ce=.1;q.bx=p.vx;q.by=p.vy}p.c=q.c=1;p.on=q.d||q;q.on=p.d||p;if(p.d&&q.d&&-cv>130){const v=-cv;if(p.d.mode==='up'&&q.d.mode==='limp'&&v>(p.d.bv||0)){p.d.bv=v;p.d.bx=-nx;p.d.by=-ny}if(q.d.mode==='up'&&p.d.mode==='limp'&&v>(q.d.bv||0)){q.d.bv=v;q.d.bx=nx;q.d.by=ny}}};
const bounds=o=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of o.p){if(p.x-p.r<a)a=p.x-p.r;if(p.x+p.r>c)c=p.x+p.r;if(p.y-p.r<b)b=p.y-p.r;if(p.y+p.r>d)d=p.y+p.r}o.x0=a-2;o.y0=b-2;o.x1=c+2;o.y1=d+2};
const step=s=>{
 s.t+=DT;const R=s.R;
 for(const i of s.items){if(i.cdT>0)i.cdT-=DT;i.sq*=.86;i.t+=DT}
 if(s.build)return;
 for(let k=s.later.length;k--;){const l=s.later[k];l.t-=DT;if(l.t<=0){s.later.splice(k,1);if(s.items.includes(l.it)){l.it.cdT=0;tapItem(s,l.it,1)}}}
 if(s.slow>0)s.slow=Math.max(0,s.slow-DT);
 let g=R.wind?1:1;if(s.gk===1)g=.3;if(s.gk===2)g=-1;if(s.flipG)g=-g;s.g=g<0?-1:1;s.gy=lerp(s.gy,G0*g,.25);
 s.noise=Math.max(0,s.noise-DT*20);if(s.nap>0&&(s.nap-=DT)<=0){s.nap=0;s.noise=0;ev(s,'asleep')}
 if(R.wind){s.windT+=DT;const c=s.windT%11;s.wind=lerp(s.wind,c<2.5?0:c<5.5?1:c<8?0:-1,.04)}
 s.solid=baseSolid(s);for(const i of s.items){const K=ITEMS[i.k];if(K.solids)for(const b of K.solids(i,s)){if(K.m==='floor'&&!b.mv&&i.y===RH&&b.s===0&&b.y+b.hh>=RH-1&&b.y+b.hh<RH+20){b.y+=13;b.hh+=13}s.solid.push(b)}}
 if(s.evt&&s.evt.k==='leak')s.solid.push(box(s.evt.x,RH+24,46,26,{mu:.02}));
 for(const q of s.pud){q.t-=DT;s.solid.push(box(q.x,q.y+3,24,4.6,{mu:.03}))}if(s.pud.length&&s.pud[0].t<=0)s.pud.shift();
 for(const d of s.dolls)if(d.gone){d.gone.t-=DT;d.air=.05;if(d.gone.t<=0){if(!s.items.includes(d.gone.to))d.gone.to={x:200,y:300,f:1};backFrom(s,d)}}
 const D=s.dolls.filter(d=>!d.gone);
 for(const d of D){d.on=null;for(const p of d.p)if(p.hot>.03&&p.on&&p.on.it){d.on=p.on.it;break}
  if(d.ghost>0&&(d.ghost-=DT)<=0)for(const p of d.p)for(const b of s.solid)if(b.shelf&&hitBox(p,b))p.skip=b;
  if(d.teleC>0)d.teleC-=DT;if(d.hangC>0)d.hangC-=DT;
  if(d.gt&&Math.abs(d.gt-d.sz)>.004)resize(d,lerp(d.sz,d.gt,.09));if(d.gt&&d.growT<=0&&d.gt!==1){d.gt=1;ev(s,'grow',{x:d.cx,y:d.cy,big:0})}
  const wasAir=d.air;think(s,d);
  /* two feet first and upright: they stick it */
  if(d.mode==='limp'&&!d.held&&wasAir>.22&&d.touch&&d.touch<=4&&!d.hang&&!(d.bub>0)&&d.fizz<=0){let only=true;for(let i=0;i<14;i++)if(d.p[i].hot>0&&i<9||i===13&&d.p[i].hot>0)only=false;if(only&&Math.abs(d.ang)<.62&&Math.abs(d.om)<7&&!s.tuck&&Math.abs(d.vx)<230&&!R.bounce&&!(d.on&&(d.on.k==='tramp'||d.on.k==='jelly'))||only&&R.bounce&&Math.abs(d.ang)<.66&&Math.abs(d.om)<8&&!s.tuck&&wasAir>.25&&d.vy<560){d.mode='rise';d.rt=.42;d.r0=d.leg*.8;const w=d.D.hw*.5*d.sz+6,a=s.g>0?0:1;d.feet[a]={x:d.cx-w+d.vx*.1,t:1,a:0,b:0};d.feet[1-a]={x:d.cx+w+d.vx*.1,t:1,a:0,b:0};for(const p of d.p){p.vx*=.45;p.vy*=.5;p.hit=0}d.grace=.35;if(d.fl&&!d.fl.end){d.fl.stuck=1;endFlop(s,d);d.pose='cheer';d.pt=1.6;if(d.fl.rot>=.4)ev(s,'stick',{d})}}}
  if(d.grace>0){d.grace-=DT}
  if(d.mode==='limp'&&!d.fl&&!d.held&&d.air>.18)startFlop(s,d,'more');
  track(s,d);
  if(d.sneeze>0&&(d.sneeze-=DT)<=0){d.sneeze=0;const it=d.snz,dir=sgn(d.cx-(it?it.x:200));fling(s,d,dir*rr(s,210,310),-rr(s,430,540),dir*rr(s,3,7),'sneeze',it&&s.items.includes(it)?it:{k:'sneeze'});ev(s,'achoo',{d})}
  if(d.fizz>0){d.fizz-=DT;const a=d.ang+Math.sin(s.t*9+d.ph)*.7,u=upDir(s);for(const p of d.p){p.vx+=Math.sin(a)*2700*DT;p.vy-=(Math.cos(a)*2700*u-s.gy*.35)*DT}d.p[0].vx+=Math.cos(s.t*11)*900*DT*4;if(rnd(s)<.7)ev(s,'spray',{x:(d.p[3].x+d.p[4].x)/2,y:(d.p[3].y+d.p[4].y)/2,a})}
  for(let k=d.bals.length;k--;){const b=d.bals[k];b.t-=DT;const tx=b.p.x+(b.h-1)*17,ty=b.p.y-46;b.x=lerp(b.x,tx,.16);b.y=lerp(b.y,ty,.2);if(b.t<=0||b.y<16){ev(s,'popb',{x:b.x,y:b.y,h:b.h});d.bals.splice(k,1)}}
  if(d.bals.length&&!d.held){const L=G0*.43*d.bals.length*sgn(s.gy||1),h=d.bals[0].p;for(const p of d.p){p.vy-=L*DT;p.vy*=.985;p.vx*=.99}h.vy-=L*DT*1.6}
  if(R.wind&&Math.abs(s.wind)>.05){const k=d.mode==='limp'?(d.touch?160:560):95;for(const p of d.p)p.vx+=s.wind*k*DT}
  if(R.slip&&d.mode==='up'&&!d.wet&&Math.abs(d.vx)>62&&rnd(s)<.006){for(const i of[9,10,11,12])d.p[i].vx+=sgn(d.vx)*240;limp(s,d,.5,'slip')}
  if(R.slip&&d.mode==='limp'&&d.touch)for(const p of d.p)if(p.hot>0)p.vx*=1.003;
  if(R.bounce&&d.mode==='limp'&&!d.held&&!d.hang&&d.vy>190){const l=low(d,1);if(l>RH-7-d.vy*DT&&d.cy<RH){ev(s,'boing',{x:d.cx,y:RH,v:d.vy,bed:1});if(d.fl)d.fl.bnc++;kick(d,d.vx*.9+rr(s,-18,18),-Math.min(690,d.vy*Math.min(.9,R.bounce*(.86+d.D.e*.35))),d.om*.95+rr(s,-.7,.7));d.bs=s.t}}
  if(R.line&&d.mode==='limp'&&!d.held&&!d.hang&&!(d.hangC>0)&&!d.bals.length){for(const i of[6,8]){const p=d.p[i],ly=lineY(R,p.x);if(p.x>26&&p.x<RW-26&&p.vy>-60&&Math.abs(p.y-ly)<9+Math.abs(p.vy)*DT){p.y=ly;p.px=p.x;p.py=p.y;const o=d.p[i===6?8:6],L=[p];if(Math.abs(o.y-ly)<26&&Math.abs(o.x-p.x)>5)o.y=o.py=lineY(R,o.x),L.push(o);pinTo(s,d,'line',6,L);if(d.fl)d.fl.hung=1;ev(s,'catch',{d});break}}}
  if(d.hang){d.hang.t-=DT;if(d.held)drop(s,d);else if(d.hang.t<=0)drop(s,d);if(d.hang&&d.hang.k==='line'&&d.fl)d.fl.top=d.cy}
  if(R.nap&&d.hit>250&&!(d.quietT>0)&&!d.held)noise(s,(d.hit-210)*.085*Math.min(1.5,d.D.m));
  if(d.hit>150&&!d.held){ev(s,'thud',{x:d.cx,y:d.cy,v:d.hit,d,q:d.quietT>0});if(d.mode==='limp'&&d.hit>430&&!(d.quietT>0)){d.fray+=(d.hit-380)/900;if(d.fray>1&&!d.seam){d.fray=0;d.seam=2;d.seamAt=pick(s,[1,2,13,3]);ev(s,'rip',{d})}}}
  d.quietT=Math.max(0,(d.quietT||0)-DT)}
 for(const i of s.items){const K=ITEMS[i.k];K.step&&K.step(s,i)}
 for(let k=s.bubs.length;k--;){const b=s.bubs[k];b.t-=DT;b.r=lerp(b.r,b.R*(b.d?b.d.sz*.35+.75:.75),.07);b.vx*=.985;b.vy=lerp(b.vy,b.d?-62:-16,.03);b.x+=(b.vx+Math.sin(s.t*2+k)*8)*DT;b.y+=b.vy*DT;if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)}if(b.x>RW-b.r){b.x=RW-b.r;b.vx=-Math.abs(b.vx)}if(!b.d)for(const d of D)if(!d.held&&!(d.bub>0)&&!d.hang&&hyp(d.cx-b.x,d.cy-b.y)<b.r+12){b.d=d;flop(s,d,'bubble',b.it);b.t=4.2;ev(s,'gulp',{x:b.x,y:b.y});break}
  if(b.d){const d=b.d;d.bub=.1;for(const p of d.p){p.vx+=((b.x-d.cx)*20+(b.x-p.x)*14-p.vx*5+b.vx*5)*DT;p.vy+=((b.y-d.cy)*20+(b.y-p.y)*14-p.vy*5+b.vy*5)*DT-s.gy*DT}if(d.fl&&d.cy<d.fl.top)d.fl.top=d.cy}
  if(b.t<=0||b.y<b.r+4||(b.d&&(b.d.held||b.d.gone)))popBub(s,b)}
 for(let k=s.balls.length;k--;){const b=s.balls[k];b.life-=DT;if(b.y>RH+80||b.life<=0)s.balls.splice(k,1)}
 if(s.parcel){const p=s.parcel;p.t+=DT;if(p.y<RH-22)p.y+=88*DT;p.x+=Math.sin(p.t*2)*.3}
 /* tuck: pulled in, so faster */
 if(s.tuck)for(const d of D)if(d.mode==='limp'&&d.air>.06&&!d.held&&!d.hang&&!(d.bub>0)&&d.fizz<=0){d.tk=Math.min(1,(d.tk||0)+DT*8);const w=Math.abs(d.om)<1.5?sgn(d.om||d.vx||1)*1.5:d.om,to=clamp(w*(1+DT*3.4),-15,15),k=to-d.om;for(const p of d.p){p.vx-=k*(p.y-d.cy);p.vy+=k*(p.x-d.cx)}}
 for(const d of s.dolls)if(!s.tuck||!d.air)d.tk=(d.tk||0)*.8;
 for(const d of D)bounds(d);
 const gr=s.grab;if(gr){gr.t+=DT;liftStep(s,gr);if(gr.d&&(gr.d.gone||!s.dolls.includes(gr.d))){s.grab=null}else if(gr.d){gr.d.held=true;if(gr.d.hang&&hyp(gr.x-gr.sx,gr.y-gr.sy)>14)drop(s,gr.d)}}
 for(const b of s.solid){const w=Math.abs(b.hw*b.c)+Math.abs(b.hh*b.s)+1,h=Math.abs(b.hw*b.s)+Math.abs(b.hh*b.c)+1;b.ax=b.x-w;b.bx=b.x+w;b.ay=b.y-h;b.by=b.y+h}
 /* only what a body could reach in this step is looked at. Anything faster than 1500 is slowed first */
 for(const d of D)d.near=s.solid.filter(b=>d.x1+28>b.ax&&d.x0-28<b.bx&&d.y1+28>b.ay&&d.y0-28<b.by);
 for(let n=0;n<SUB;n++)sub(s,D,gr);
 for(const d of D)for(const p of d.p)if(!(Math.abs(p.x)<1e4&&Math.abs(p.y)<1e4)){const i=s.dolls.indexOf(d);s.dolls[i]=addDollAt(s,d);ev(s,'nan');break}
 const S=s.show;if(S){if(s.lev>s.t)S.lever=1;const live=S.fl.some(f=>!f.end&&s.dolls.includes(f.d));if(!live)S.q=(S.q||0)+DT;else S.q=0;if((S.q>.22&&!(s.lev>s.t&&s.later.length))||s.t-S.t0>13)judge(s)}
 if(!s.demo){for(const o of board(s))if(o.live){s.hold[o.id]=o.live(s)?(s.hold[o.id]||0)+DT:0;if(s.hold[o.id]>=o.hold)fill(s,o)}}
 else if(ACTS[s.demo.act].live&&ACTS[s.demo.act].live(s))demoWin(s);
 eventStep(s);
 s.chatT-=DT;if(s.chatT<=0){s.chatT=rr(s,9,17);if(!s.show&&s.dolls.length&&!s.calm){const d=pick(s,s.dolls);if(d.mode==='up'){const M=mem(s,d.id),r=rnd(s);say(s,d,M.last&&r<.35?pick(s,['Is it '+NM(M.last)+' time?','I dreamed about the '+NM(M.last)+'.','Tell '+NM(M.last)+' I said hi.']):r<.6?pick(s,VOICE[d.id]):pick(s,LINES.idle));d.pose=pick(s,['wave','hips','scratch']);d.pt=1.4}}}
};
const addDollAt=(s,d)=>{const n=makeDoll(s,d.id,200,200);n.mem=d.mem;return n};
const lineY=(R,x)=>R.line+Math.sin((x-10)/380*Math.PI)*14;
const popBub=(s,b)=>{const i=s.bubs.indexOf(b);if(i<0)return;s.bubs.splice(i,1);if(b.d){b.d.bub=0;b.d.out=.3;if(b.d.fl)b.d.fl.top=b.d.cy}ev(s,'popbub',{x:b.x,y:b.y,r:b.r})};
const VMAX=1500;
const sub=(s,D,gr)=>{
 const g=s.gy*HH;
 for(const d of D){muscle(s,d);
  /* calm the small shaking inside a body, but keep how it moves and spins as a whole */
  com(d);const k=(d.mode==='limp'?(d.air>0?3.2:8):5)*HH*1.0,q=d.mode==='limp'&&d.touch>3&&hyp(d.vx,d.vy)<26?1-6*HH:1;
  for(const p of d.p){const rx=d.vx-d.om*(p.y-d.cy),ry=d.vy+d.om*(p.x-d.cx);p.vx=(p.vx+(rx-p.vx)*k)*q;p.vy=(p.vy+(ry-p.vy)*k)*q+g}}
 for(const p of s.balls){p.vy+=g*(p.k==='corn'?.8:1);p.vx*=1-.2*HH}for(const c of s.crates)for(const p of c.p)p.vy+=g;
 const all=[];for(const d of D)for(const p of d.p)all.push(p);for(const p of s.balls)all.push(p);for(const c of s.crates)for(const p of c.p)all.push(p);
 if(gr){const P=gr.c?gr.c.p:[gr.p],lim=gr.b?950:1250;let cx=gr.p.x,cy=gr.p.y;if(gr.c){cx=(P[0].x+P[2].x)/2;cy=(P[0].y+P[2].y)/2}let vx=(gr.x-cx)*24,vy=(gr.y-cy)*24;const l=hyp(vx,vy);if(l>lim){vx*=lim/l;vy*=lim/l}for(const p of P){p.vx+=(vx-p.vx)*.35;p.vy+=(vy-p.vy)*.35}if(gr.d){gr.p.w0=gr.p.w;gr.p.w*=.12;for(const p of gr.d.p)if(p!==gr.p){p.vy-=g*.35;p.vx*=1-1.1*HH;p.vy*=1-1.1*HH}}}
 for(const p of all){const v=hyp(p.vx,p.vy);if(v>VMAX){p.vx*=VMAX/v;p.vy*=VMAX/v}p.px=p.x;p.py=p.y;p.x+=p.vx*HH;p.y+=p.vy*HH;p.c=0;p.cv=0}
 for(const d of D)if(d.hang)for(const h of d.hang.list){h.w=h.p.w;h.p.w=1e-6;h.p.x=h.x;h.p.y=h.y}
 for(const d of D){for(let n=0;n<2;n++)for(const q of d.st)solve(q)}
 for(const c of s.crates)for(let n=0;n<3;n++)for(const q of c.st)solve(q);
 for(const p of s.balls)if(p.k==='pom'){const dx=p.x-p.ax,dy=p.y-p.ay,l=hyp(dx,dy);if(l>p.L){p.x=p.ax+dx/l*p.L;p.y=p.ay+dy/l*p.L}}
 pairs(s,D);
 for(const b of s.balls)for(const d of D){if(b.x+b.r<d.x0||b.x-b.r>d.x1||b.y+b.r<d.y0||b.y-b.r>d.y1)continue;for(const p of d.p){const dx=p.x-b.x,dy=p.y-b.y,R=p.r+b.r,l2=dx*dx+dy*dy;if(l2<R*R&&l2>1e-6){if(b.k==='custard'){b.hitD=d;break}bump(b,p,dx,dy,R,l2)}}}
 for(let i=0;i<s.balls.length;i++)for(let j=i+1;j<s.balls.length;j++){const a=s.balls[i],b=s.balls[j],dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r,l2=dx*dx+dy*dy;if(l2<R*R&&l2>1e-6)bump(a,b,dx,dy,R,l2)}
 for(const c of s.crates){bounds(c);for(const p of all){if(p.ko===c||p.x+p.r<c.x0||p.x-p.r>c.x1||p.y+p.r<c.y0||p.y-p.r>c.y1)continue;if(p.k==='pom'||p.k!=='custard')hitCrate(p,c)}}
 for(const p of all){const held=p.d&&(p.d.held||p.d.ghost>0);if(p.skip&&!hitBox(p,p.skip))p.skip=null;const S=p.d?p.d.near:s.solid;for(let i=0;i<S.length;i++){const b=S[i];if(p.x+p.r<b.ax||p.x-p.r>b.bx||p.y+p.r<b.ay||p.y-p.r>b.by)continue;if(b.shelf&&(held||p.skip&&p.skip.y===b.y&&p.skip.x===b.x))continue;if(p.ko&&b.it&&p.ko.it===b.it)continue;if(p.k==='pom'&&b.it&&b.it===p.it)continue;if(hitBox(p,b))push(s,p,b)}}
 for(const d of D)if(d.hang)for(const h of d.hang.list)h.p.w=h.w;
 if(gr&&gr.d&&gr.p.w0){gr.p.w=gr.p.w0;gr.p.w0=0}
 for(const p of all){p.vx=(p.x-p.px)/HH;p.vy=(p.y-p.py)/HH;if(p.c){p.hot=.05;const v=-p.cv;if(v>60){if(p.d&&v>p.hit&&!(p.d.grace>0))p.hit=v;const vn=(p.vx-p.bx)*p.nx+(p.vy-p.by)*p.ny,t=Math.min(p.ce*v,420);if(vn<t){p.vx+=p.nx*(t-vn);p.vy+=p.ny*(t-vn)}}}else if(!p.hot)p.hot=0}
 for(let k=s.balls.length;k--;){const b=s.balls[k];if(b.k!=='custard')continue;const d=b.hitD;if(d||b.c){if(d){flop(s,d,'custard',b.it);for(const p of d.p){p.vx+=b.vx*.36/Math.sqrt(d.D.m);p.vy+=(b.vy*.2-110)/Math.sqrt(d.D.m)}const o=sgn(b.vx)*2.2;for(const p of d.p){p.vx-=o*(p.y-d.cy);p.vy+=o*(p.x-d.cx)}d.cus=9}else if(b.ny<-.7&&s.pud.length<5)s.pud.push({x:b.x,y:b.y+b.r,t:9});ev(s,'splat',{x:b.x,y:b.y,v:hyp(b.vx,b.vy)});s.balls.splice(k,1)}}
};
/* END SIM */
/* ---------- drawing: everything is felt, cloth and thread */
const C={ink:'#3b2433',cream:'#fdf1dc',paper:'#fff8ea',tom:'#e2553d',must:'#f2b33d',teal:'#2f9a94',pink:'#f3a3a0',sky:'#8fcbdc',moss:'#7fa854',lil:'#a78dcb',navy:'#3a4f7d',brown:'#8a5a3c',tan:'#e9c08d',grey:'#b9b4ad',white:'#fffdf6',dark:'#5a3a4a'};
let g=null;
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>clamp(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255);return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
const path=(x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const SHD='rgba(45,18,32,.24)',thread=(c,w=1.3)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.setLineDash([3.6,3.4]);g.stroke();g.setLineDash([])};
/* a felt shape: soft shadow under it, a darker cut edge, a line of stitches just inside. st:0 leaves the stitches out */
const body=(draw,col,sh=2)=>{if(sh){g.save();g.translate(sh*.5,sh);draw();g.fillStyle=SHD;g.fill();g.restore()}draw();g.fillStyle=col;g.fill();g.strokeStyle=shade(col,-.2);g.lineWidth=1.1;g.stroke()};
const FR=(x,y,w,h,r,col,o={})=>{body(()=>path(x,y,w,h,r),col,o.sh);if(o.st!==0){const i=o.in||3.4;if(w>i*2+3&&h>i*2+3){path(x+i,y+i,w-i*2,h-i*2,Math.max(1,r-i));thread(o.st||shade(col,.45))}}};
const FC=(x,y,r,col,o={})=>FE(x,y,r,r,col,o);
const FE=(x,y,a,b,col,o={})=>{body(()=>{g.beginPath();g.ellipse(x,y,a,b,o.rot||0,0,TAU)},col,o.sh);if(o.st!==0&&Math.min(a,b)>6){const i=o.in||3.2;g.beginPath();g.ellipse(x,y,a-i,b-i,o.rot||0,0,TAU);thread(o.st||shade(col,.45))}};
const poly=(P,sm)=>{g.beginPath();const n=P.length;if(!sm){P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))}else for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;i?g.quadraticCurveTo(a[0],a[1],mx,my):g.moveTo((P[n-1][0]+a[0])/2,(P[n-1][1]+a[1])/2),i||g.quadraticCurveTo(a[0],a[1],mx,my)}g.closePath()};
const FP=(P,col,o={})=>{body(()=>poly(P,o.sm),col,o.sh);if(o.st!==0){const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length,i=o.in||3.6;poly(P.map(([x,y])=>{const l=hyp(x-cx,y-cy)||1;return[x-(x-cx)/l*i,y-(y-cy)/l*i]}),o.sm);thread(o.st||shade(col,.45))}};
const line=(P,c,w,dash)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';if(dash)g.setLineDash(dash);g.stroke();if(dash)g.setLineDash([])};
const curve=(P,c,w)=>{g.beginPath();g.moveTo(P[0][0],P[0][1]);g.quadraticCurveTo(P[1][0],P[1][1],P[2][0],P[2][1]);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()};
const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()};
const button=(x,y,r,c)=>{dot(x+.4,y+1,r,SHD);dot(x,y,r,c);g.beginPath();g.arc(x,y,r*.74,0,TAU);g.strokeStyle=shade(c,-.22);g.lineWidth=r*.16;g.stroke();for(const[a,b]of[[-.24,-.24],[.24,-.24],[-.24,.24],[.24,.24]])dot(x+a*r,y+b*r,r*.13,shade(c,-.5))};
const FONT='ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Baloo 2",Nunito,"Trebuchet MS",system-ui,sans-serif';
const word=(t,x,y,s,c,o={})=>{g.font='900 '+s+'px '+FONT;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.ln!==0){g.lineJoin='round';g.lineWidth=o.lw||s*.26;g.strokeStyle=o.ln||C.ink;g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)};
const at=(x,y,r,s,f)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==undefined&&s!==1)Array.isArray(s)?g.scale(s[0],s[1]):g.scale(s,s);f();g.restore()};

/* pictures are painted once, at the size they are shown, then only moved */
let PX=2,WEAVE=null;const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const weave=()=>{const c=canvas(8,8),x=c.getContext('2d');x.fillStyle='rgba(255,255,255,.10)';x.fillRect(0,0,8,1.6);x.fillRect(0,4,8,1.6);x.fillStyle='rgba(60,20,40,.07)';x.fillRect(0,0,1.6,8);x.fillRect(4,0,1.6,8);return c};
const bake=(x0,y0,x1,y1,f,tex=1)=>{const k=PX,c=canvas((x1-x0)*k,(y1-y0)*k),o=g;g=c.getContext('2d');g.scale(k,k);g.translate(-x0,-y0);f();if(tex){WEAVE=WEAVE||weave();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=g.createPattern(WEAVE,'repeat');g.fillRect(0,0,c.width,c.height)}g=o;return{c,x:x0,y:y0,w:x1-x0,h:y1-y0}};
const put2=b=>g.drawImage(b.c,b.x,b.y,b.w,b.h);

/* ---- the volunteers. skin, clothes and hair for each; heads and bodies are baked, arms, legs and faces are live */
const LOOK={
 bodkin:{sk:'#f0c998',arm:C.must,leg:C.navy,shoe:C.tom,v:1,torso(w,h,b){FR(-w,-h*.62,w*2,h*1.3,9,C.must);FR(-w*.82,-h*.12,w*1.64,h*.84,7,C.navy);FR(-w*.5,-h*.42,w,h*.4,4,C.navy);button(-w*.5,-h*.36,2.4,C.cream);button(w*.5,-h*.36,2.4,C.cream);at(w*.35,h*.35,.2,1,()=>FR(-5,-5,10,10,2,C.tom,{in:2}))},hair(r){for(let i=-3;i<4;i++)curve([[i*3,-r*.75],[i*5,-r*1.25],[i*6.4+(i%2)*2,-r*1.22-Math.abs(i%2)*5]],'#d9622b',5)}},
 dumpling:{sk:'#fbe6cf',arm:C.moss,leg:'#6b5a7e',shoe:C.brown,torso(w,h,b){FE(0,0,b*1.12,h*.72,C.moss);line([[-b*.95,h*.12],[b*.95,h*.12]],C.cream,4);line([[-b*.95,h*.3],[b*.95,h*.3]],C.tom,3);button(0,-h*.34,2.6,C.cream);button(0,-h*.08,2.6,C.cream)},hair(r){curve([[-r*.5,-r*.82],[0,-r*1.35],[r*.4,-r*.95]],'#7a4a30',6);curve([[0,-r],[r*.6,-r*1.7],[r*.1,-r*1.55]],'#7a4a30',4.5)}},
 noodle:{sk:'#f7dc7c',arm:C.cream,stripe:C.tom,leg:C.cream,shoe:C.teal,torso(w,h,b){FR(-w,-h*.6,w*2,h*1.2,8,C.teal);line([[0,-h*.55],[0,h*.55]],shade(C.teal,-.25),1.6);button(-3.5,-h*.3,2,C.must);button(-3.5,-h*.05,2,C.must);button(-3.5,h*.2,2,C.must);FR(w*.2,-h*.35,7,6,1.5,C.cream,{st:0,sh:0})},hair(r){for(let i=-4;i<5;i++)curve([[i*2,-r*.9],[i*4.4,-r*1.2],[i*4.2,-r*.35-Math.abs(i%2)*3]],i%2?'#e9b94b':'#f2cd6a',3.4)}},
 thimble:{sk:'#b97e58',arm:C.lil,leg:'#d9cfe6',shoe:'#6d4a6a',torso(w,h,b){FP([[-w*.75,-h*.6],[w*.75,-h*.6],[w*1.25,h*.72],[-w*1.25,h*.72]],C.lil,{sm:0});for(const[a,c]of[[-.5,.2],[.4,.05],[0,.5],[.7,.5],[-.8,.52]]){dot(a*w,c*h,2.3,C.cream);dot(a*w,c*h,1,C.must)}FP([[-w*1.05,-h*.62],[w*1.05,-h*.62],[0,h*.12]],C.pink,{in:4})},hair(r){FE(0,-r*.55,r*.98,r*.62,'#cfcad6');FC(0,-r*1.28,r*.42,'#cfcad6');line([[-r*.35,-r*1.02],[r*.35,-r*1.02]],C.tom,3.4)},spec:1},
 sprig:{sk:'#e6cf8d',arm:'#cbb26a',leg:'#a98f4e',shoe:'#7d6a3a',torso(w,h,b){FR(-w,-h*.6,w*2,h*1.24,6,'#c98f52');at(-w*.3,h*.2,-.15,1,()=>FR(-4.5,-4.5,9,9,1.5,C.teal,{in:2}));for(const i of[-1,-.4,.3,.9])line([[i*w,h*.6],[i*w*1.2,h*.82]],'#e8cf7e',2);FP([[-w*.9,-h*.68],[w*.9,-h*.68],[0,-h*.2]],C.tom,{in:3})},hair(r){for(let i=-4;i<5;i++)line([[i*2.2,-r*.8],[i*4.6,-r*1.3-(i%3)*2.5]],i%2?'#e8cf7e':'#d3b55c',2.6);at(r*.2,-r*1.35,.5,1,()=>FE(3,-3,6.5,3.2,C.moss,{st:0}))}},
 colonel:{sk:'#f0b3a0',arm:'#37466e',leg:C.cream,shoe:'#3b2f3a',torso(w,h,b){FR(-w,-h*.62,w*2,h*1.26,7,'#37466e');for(const y of[-.35,-.08,.19])for(const x of[-1,1])button(x*w*.32,h*y,2.2,C.must);line([[-w*.8,-h*.5],[w*.6,h*.5]],C.tom,4.5);for(const x of[-1,1])FE(x*w*.92,-h*.52,5.5,3.6,C.must,{st:0})},hair(r){FE(0,-r*.86,r*.98,r*.34,'#37466e',{st:0});FR(-r*.78,-r*1.5,r*1.56,r*.66,6,'#37466e');dot(0,-r*1.16,3,C.must);FE(0,-r*.72,r*.72,r*.16,C.ink,{st:0})},stache:1},
 mop:{sk:'#cfe0ea',arm:C.tom,leg:'#7b6aa8',shoe:C.must,torso(w,h,b){FR(-w,-h*.6,w*2,h*1.26,7,'#7b6aa8');line([[-w*.6,-h*.6],[-w*.6,-h*.05]],C.tom,4);line([[w*.6,-h*.6],[w*.6,-h*.05]],C.tom,4);FR(-w*.5,h*.02,w,h*.36,3,C.must,{in:2.4})},hair(r){for(let i=-6;i<7;i++){const a=i*.21;curve([[Math.sin(a)*r*.35,-r*.82],[Math.sin(a)*r*1.35,-r*.95],[Math.sin(a)*r*1.12,Math.abs(i)>3?r*.62:r*(-.12+(i&1)*.1)]],i&1?'#8fb0c4':'#a9c6d6',r*.27)}FC(0,-r*.86,r*.22,C.tom,{st:0})}},
 purl:{sk:'#8a5a44',arm:'#8a5a44',leg:C.pink,shoe:'#e88f9c',torso(w,h,b){FR(-w*.9,-h*.6,w*1.8,h*.9,7,'#e88f9c');for(let i=-3;i<4;i++)FE(i*w*.42,h*.34+Math.abs(i)*.8,w*.42,h*.24,i&1?'#f7c3c4':'#fbd9d6',{st:0,sh:1})},hair(r){FE(0,-r*.5,r*.98,r*.6,'#33222b',{st:0});FC(0,-r*1.32,r*.46,'#33222b',{st:'#6d4d5a'});line([[-r*.36,-r*1.02],[r*.36,-r*1.02]],C.must,3)}},
 pompom:{sk:'#fbd3c4',arm:'#7a3f73',leg:'#f3e6ef',shoe:C.must,torso(w,h,b){FP([[-w*.8,-h*.6],[w*.8,-h*.6],[w*1.15,h*.7],[-w*1.15,h*.7]],'#7a3f73');for(let i=-3;i<4;i++)dot(i*3.8,-h*.42+(9-i*i)*.7,2.3,C.cream)},hair(r){for(const[a,b,c]of[[-.75,-.5,.42],[.75,-.5,.42],[-.45,-1,.5],[.45,-1,.5],[0,-1.42,.55]])FC(a*r,b*r,c*r,'#f49ab0',{st:'#fbd0da'})},lash:1},
 prof:{sk:'#ecd3b2',arm:'#8d6b45',leg:'#5c6a5a',shoe:C.ink,torso(w,h,b){FR(-w,-h*.6,w*2,h*1.24,7,'#8d6b45');FP([[-w*.4,-h*.6],[w*.4,-h*.6],[0,-h*.05]],C.cream,{st:0});line([[0,-h*.5],[0,-h*.12]],C.tom,3.6);line([[-w*.7,-h*.6],[-w*.6,h*.3]],C.must,4);line([[w*.7,-h*.6],[w*.6,h*.1]],C.must,4)},hair(r){for(const x of[-1,1])for(let i=0;i<3;i++)FC(x*r*(.92+i*.08),-r*(.1+i*.33),r*.27,'#e7e3dd',{st:0})},spec:1},
 dot:{sk:'#f3c79f',arm:C.tom,leg:C.cream,shoe:C.tom,torso(w,h,b){FP([[-w*.8,-h*.6],[w*.8,-h*.6],[w*1.3,h*.75],[-w*1.3,h*.75]],C.tom);for(const[a,c]of[[-.5,-.2],[.4,-.1],[0,.3],[.8,.45],[-.8,.45]])dot(a*w,c*h,2.6,C.cream)},hair(r){FE(0,-r*.62,r*.95,r*.52,'#5a2f22',{st:0});for(const x of[-1,1]){FC(x*r*1.12,-r*.75,r*.42,'#5a2f22',{st:0});dot(x*r*.82,-r*.72,3,C.must)}}}
};
const HATART={
 cap:r=>{FP([[-r*.95,-r*.62],[r*.95,-r*.62],[r*.3,-r*1.5],[0,-r*1.25],[-r*.3,-r*1.5]],C.paper,{in:4})},egg:r=>{FE(0,-r*.95,r*.82,r*.62,C.tom);FC(0,-r*1.6,4.5,C.cream,{st:0});line([[-r*.8,-r*.72],[r*.8,-r*.72]],C.cream,4)},bow:r=>{FP([[0,-r*1.05],[-r*.9,-r*1.55],[-r*.9,-r*.6]],C.pink,{sm:0});FP([[0,-r*1.05],[r*.9,-r*1.55],[r*.9,-r*.6]],C.pink,{sm:0});FC(0,-r*1.05,4.5,C.tom,{st:0})},
 cone:r=>{FP([[-r*.62,-r*.72],[r*.62,-r*.72],[0,-r*2]],C.teal,{in:5});dot(-r*.12,-r*1.05,2.4,C.must);dot(r*.15,-r*1.3,2,C.pink);FC(0,-r*2,4.4,C.must,{st:0})},pan:r=>{FR(-r*.85,-r*1.45,r*1.7,r*.75,5,C.grey);line([[r*.85,-r*1.25],[r*1.75,-r*1.35]],C.ink,5)},leaf:r=>{at(0,-r*1.05,-.4,1,()=>{FE(0,-r*.35,r*.34,r*.62,C.moss);line([[0,r*.2],[0,-r*.8]],shade(C.moss,-.3),1.6)})},tea:r=>{FP([[-r*1.05,-r*.35],[-r*.7,-r*1.1],[r*.7,-r*1.1],[r*1.05,-r*.35],[r*.7,-r*.7],[-r*.7,-r*.7]],C.cream,{st:C.tom});line([[-r*.7,-r*.95],[r*.7,-r*.95]],C.tom,2.4)},
 spool:r=>{FR(-r*.6,-r*.95,r*1.2,r*.26,3,C.tan,{st:0});FR(-r*.45,-r*1.5,r*.9,r*.6,2,C.teal,{st:0});for(let i=1;i<4;i++)line([[-r*.45,-r*1.5+i*r*.14],[r*.45,-r*1.46+i*r*.14]],shade(C.teal,.3),1.2);FR(-r*.6,-r*1.7,r*1.2,r*.24,3,C.tan,{st:0})},flower:r=>{line([[0,-r*.8],[2,-r*1.3]],C.moss,3);for(let i=0;i<7;i++)FC(2+Math.cos(i*TAU/7)*6.5,-r*1.55+Math.sin(i*TAU/7)*6.5,4,C.paper,{st:0,sh:0});dot(2,-r*1.55,4,C.must)},
 prop:r=>{FE(0,-r*.78,r*.86,r*.5,C.must);FE(0,-r*.8,r*.3,r*.5,C.tom,{st:0,sh:0});line([[0,-r*1.2],[0,-r*1.5]],C.ink,2.4)},top:r=>{FE(0,-r*.8,r*1.1,r*.2,C.ink,{st:0});FR(-r*.68,-r*1.85,r*1.36,r*1.05,4,C.ink,{st:'#8a6f80'});line([[-r*.66,-r*1],[r*.66,-r*1]],C.tom,5)},cake:r=>{FP([[-r*.8,-r*.75],[r*.8,-r*.75],[r*.65,-r*1.4],[-r*.65,-r*1.4]],'#f3d59b',{st:0});line([[-r*.68,-r*1.08],[r*.68,-r*1.08]],C.tom,3);FR(-r*.75,-r*1.6,r*1.5,r*.32,5,C.pink,{st:0});FC(0,-r*1.72,4.4,C.tom,{st:0})},
 duck:r=>{FE(0,-r*1.05,r*.72,r*.42,C.must);FC(r*.45,-r*1.5,r*.36,C.must,{st:0});FP([[r*.75,-r*1.55],[r*1.15,-r*1.42],[r*.75,-r*1.32]],C.tom,{st:0});dot(r*.52,-r*1.58,1.7,C.ink)},plunger:r=>{FP([[-r*.66,-r*.72],[r*.66,-r*.72],[r*.4,-r*1.18],[-r*.4,-r*1.18]],C.tom,{st:0});line([[0,-r*1.2],[0,-r*2.2]],C.tan,5)},crown:r=>{FP([[-r*.8,-r*.7],[r*.8,-r*.7],[r*.95,-r*1.5],[r*.42,-r*1.12],[0,-r*1.65],[-r*.42,-r*1.12],[-r*.95,-r*1.5]],C.must,{in:5});button(-r*.42,-r*.92,2.6,C.tom);button(0,-r*.95,3,C.teal);button(r*.42,-r*.92,2.6,C.tom)},halo:r=>{line([[-r*.5,-r*.7],[-r*.3,-r*1.45]],C.grey,2);g.beginPath();g.ellipse(0,-r*1.55,r*.72,r*.24,-.18,0,TAU);g.strokeStyle='#c98a1c';g.lineWidth=6;g.stroke();g.strokeStyle='#ffd866';g.lineWidth=3.6;g.stroke()},
 ship:r=>{FP([[-r*.9,-r*1.1],[r*.9,-r*1.1],[r*.6,-r*.68],[-r*.6,-r*.68]],C.brown,{in:3});line([[0,-r*1.1],[0,-r*2.05]],C.ink,2.4);FP([[3,-r*2],[r*.8,-r*1.25],[3,-r*1.25]],C.paper,{in:3})}
};
const SPR={};
const lookOf=(id)=>{if(SPR[id])return SPR[id];const D=DOLLS[id],L=LOOK[id],w=Math.max(D.sw,D.hw)/2+D.lr*.75,h=D.tl+D.lr,r=D.hr;
 const o={torso:bake(-D.br*1.4-10,-h,D.br*1.4+12,h*1.1,()=>L.torso(w,h,D.br)),head:bake(-r*2,-r*2.2,r*2,r*1.4,()=>{FC(0,0,r,L.sk,{st:0});g.save();g.beginPath();g.arc(0,0,r,0,TAU);g.clip();const G=g.createRadialGradient(-r*.3,-r*.4,r*.2,0,0,r*1.15);G.addColorStop(0,'rgba(255,255,255,.28)');G.addColorStop(.6,'rgba(255,255,255,0)');G.addColorStop(1,'rgba(90,30,40,.2)');g.fillStyle=G;g.fillRect(-r,-r,r*2,r*2);line([[r*.62,-r*.8],[r*.86,0],[r*.62,r*.8]],shade(L.sk,-.22),1.2,[2.6,2.6]);g.restore();dot(-r*.55,r*.3,r*.2,'rgba(226,85,61,.34)');dot(r*.55,r*.3,r*.2,'rgba(226,85,61,.34)');}),hair:bake(-r*2,-r*2.2,r*2,r*1.4,()=>L.hair(r))};return SPR[id]=o};
const hatOf=id=>{const k='hat'+id;return SPR[k]||(SPR[k]=bake(-34,-42,38,12,()=>HATART[id](16)))};
const limbs=(P,col,w,L)=>{const p=()=>{g.beginPath();g.moveTo(P[0].x,P[0].y);const a=P[1],b=P[2];g.quadraticCurveTo(a.x*1.02-(P[0].x+b.x)*.01,a.y,(a.x+b.x)/2,(a.y+b.y)/2);g.lineTo(b.x,b.y)};g.lineCap=g.lineJoin='round';p();g.strokeStyle=shade(col,-.26);g.lineWidth=w*2+1.6;g.stroke();p();g.strokeStyle=col;g.lineWidth=w*2-.6;g.stroke();if(L){p();g.strokeStyle=L;g.lineWidth=w*2-1;g.lineCap='butt';g.setLineDash([4,5]);g.stroke();g.setLineDash([])}else{p();g.strokeStyle=shade(col,.35);g.lineWidth=1;g.setLineDash([3,3.4]);g.stroke();g.setLineDash([])}};
/* faces. e: how the eyes are, m: the mouth */
const face=(id,r,e,m,lx,ly,t)=>{const L=LOOK[id],y=-r*.02,x=r*.38,er=r*.19;g.lineCap='round';
 if(e==='shut'||e==='happy'){for(const s of[-1,1]){g.beginPath();g.arc(s*x,y+(e==='happy'?er*.8:-er*.4),er*1.15,e==='happy'?Math.PI*1.12:.12*Math.PI,e==='happy'?Math.PI*1.88:.88*Math.PI);g.strokeStyle=C.ink;g.lineWidth=r*.12;g.stroke()}}
 else if(e==='dizzy'){for(const s of[-1,1]){g.beginPath();for(let a=0;a<9;a+=.5){const q=er*1.3*a/9,b=a+t*6*s;a?g.lineTo(s*x+Math.cos(b)*q,y+Math.sin(b)*q):g.moveTo(s*x,y)}g.strokeStyle=C.ink;g.lineWidth=r*.085;g.stroke()}}
 else{const k=e==='wide'?1.55:1.12;for(const s of[-1,1]){if(e==='wide'){dot(s*x,y,er*k+r*.05,C.ink);dot(s*x,y,er*k,C.white);dot(s*x+lx*er*.5,y+ly*er*.5,er*.8,C.ink)}else{dot(s*x,y,er*k,C.ink);dot(s*x+lx*er*.4-er*.2,y+ly*er*.4-er*.35,er*.36,C.white)}}}
 if(L.lash)for(const s of[-1,1])line([[s*(x+er),y-er],[s*(x+er*2),y-er*1.8]],C.ink,1.6);
 if(L.spec){g.strokeStyle='#c98a1c';g.lineWidth=1.8;for(const s of[-1,1]){g.beginPath();g.arc(s*x,y,r*.34,0,TAU);g.stroke()}line([[-x+r*.34,y],[x-r*.34,y]],'#c98a1c',1.8)}
 const my=r*.46;if(L.stache){at(0,r*.3,0,1,()=>{FE(-r*.26,0,r*.32,r*.14,C.paper,{st:0,sh:1,rot:-.3});FE(r*.26,0,r*.32,r*.14,C.paper,{st:0,sh:1,rot:.3})})}else FC(0,r*.17,r*.1,shade(L.sk,-.18),{st:0,sh:0});
 if(m==='o'){g.beginPath();g.ellipse(0,my+r*.05,r*.2,r*.27,0,0,TAU);g.fillStyle='#6d1f2f';g.fill();g.beginPath();g.ellipse(0,my+r*.2,r*.13,r*.1,0,0,TAU);g.fillStyle=C.pink;g.fill()}
 else if(m==='grin'){g.beginPath();g.moveTo(-r*.36,my-r*.08);g.quadraticCurveTo(0,my+r*.62,r*.36,my-r*.08);g.closePath();g.fillStyle='#6d1f2f';g.fill();g.beginPath();g.ellipse(0,my+r*.19,r*.17,r*.08,0,0,TAU);g.fillStyle=C.pink;g.fill()}
 else if(m==='wob'){g.beginPath();for(let i=0;i<=8;i++){const a=-r*.3+i*r*.075,b=my+r*.06+(i&1?-1:1)*r*.06;i?g.lineTo(a,b):g.moveTo(a,b)}g.strokeStyle=C.ink;g.lineWidth=r*.1;g.lineJoin='round';g.stroke()}
 else{g.beginPath();g.arc(0,my-r*.22,r*.36,.2*Math.PI,.8*Math.PI);g.strokeStyle=C.ink;g.lineWidth=r*.1;g.stroke()}};
const moodOf=(d,s)=>{if(d.laugh>0||d.dance>0)return['happy','grin'];if(d.held)return['wide',hyp(d.vx,d.vy)>250?'o':'grin'];if(d.hang)return['wide','wob'];if(d.mode==='limp'){if(d.air>.05)return['wide',Math.abs(d.om)>9?'wob':'o'];return d.still>.1&&!(d.quietT>0)?['dizzy','wob']:['shut','wob']}if(d.mode==='rise')return d.rt<.5?['shut','smile']:['open','smile'];if(d.pt>0&&(d.pose==='cheer'||d.pose==='hop'))return['happy','grin'];if(d.off&&Math.abs(d.off)>14)return['wide','wob'];if(d.say)return['open',Math.sin(s.t*22)>0?'grin':'smile'];return[(s.t*.31+d.ph)%1<.035?'shut':'open','smile']};
const drawDoll=(s,d,t)=>{const p=d.p,D=d.D,L=LOOK[d.id],z=d.sz,sp=lookOf(d.id),glow=s.evt&&s.evt.k==='gold'&&s.evt.d===d;
 const up=[(p[1].x+p[2].x)/2-(p[3].x+p[4].x)/2,(p[1].y+p[2].y)/2-(p[3].y+p[4].y)/2],ta=Math.atan2(up[0],-up[1]),mir=(p[2].x-p[1].x)*Math.cos(ta)+(p[2].y-p[1].y)*Math.sin(ta)<0?-1:1,w=D.lr*z;
 for(const[a,b,c]of[[3,9,10],[4,11,12]]){limbs([p[a],p[b],p[c]],L.leg,w,L.stripe);const q=p[c],k=p[b],an=Math.atan2(q.y-k.y,q.x-k.x)-Math.PI/2,o=a===3?-1:1;at(q.x,q.y,an,1,()=>{FE(o*w*.45,w*.12,w*1.55,w*1.05,L.shoe,{st:0,sh:0})})}
 const arm=(a,b,c)=>{limbs([p[a],p[b],p[c]],L.arm,w*.88,L.stripe);FC(p[c].x,p[c].y,w*1.12,L.sk,{st:0,sh:0})};
 const front=p[6].y<p[1].y||p[8].y<p[2].y;if(!front){arm(1,5,6);arm(2,7,8)}
 at(p[13].x,p[13].y,ta,[z*mir,z],()=>{put2(sp.torso);if(d.patched){at(0,2,0,1,()=>{word('♥',0,0,13,C.tom,{ln:C.cream,lw:4})})}if(glow)button(0,-3,7,'#ffcf3f')});
 if(front){arm(1,5,6);arm(2,7,8)}
 const nx=(p[1].x+p[2].x)/2,ny=(p[1].y+p[2].y)/2,h=p[0],ha=Math.atan2(h.x-nx,ny-h.y),hz=h.r/D.hr,m=moodOf(d,s),c=Math.cos(-ha),q=Math.sin(-ha);let lx=0,ly=0;const T=s.look;if(T){const a=T.x-h.x,b=T.y-h.y,l=hyp(a,b)||1,X=a/l,Y=b/l;lx=X*c-Y*q;ly=X*q+Y*c}
 at(h.x,h.y,ha,hz,()=>{put2(sp.head);face(d.id,D.hr,m[0],m[1],lx,ly,t);put2(sp.hair);const hat=d.mem&&d.mem.hat;if(d.hatT>0||d.hang&&d.hang.k==='magnet')at(0,0,0,D.hr/16,()=>put2(hatOf('pan')));else if(hat)at(0,0,0,D.hr/16,()=>{put2(hatOf(hat));if(hat==='prop'){const w=Math.cos(t*(d.air>.05?40:5))*13;line([[-w,-24],[w,-24]],C.tom,3.6)}})});
 if(d.seam>0){const q=p[d.seamAt||13],a=t*3;g.fillStyle=C.white;for(let i=0;i<4;i++)dot(q.x+Math.cos(i*1.7+a*.2)*5,q.y+Math.sin(i*1.7+a*.2)*4,3.6+Math.sin(a*2+i)*.5,i&1?'#fffdf6':'#efe6d8');g.beginPath();g.arc(q.x,q.y,13+Math.sin(t*6)*1.5,0,TAU);thread(C.tom,2.2)}
 if(d.cus>0){g.globalAlpha=Math.min(1,d.cus/2);for(const[i,r]of[[0,7],[13,8],[1,5],[4,5]]){const q=p[i];dot(q.x+(i?3:-5),q.y-(i?2:h.r*.55),r*z,'#f7d154');dot(q.x+(i?1:-7),q.y-(i?4:h.r*.7),r*.35*z,'#fff0a8')}g.globalAlpha=1}
 if(d.wet>5)for(let i=0;i<3;i++){const u=(t*1.4+i*.33+d.ph)%1,q=p[[0,6,8][i]];g.globalAlpha=1-u;dot(q.x+(i-1)*4,q.y+q.r+u*26,2,'#9adbe8');g.globalAlpha=1}
 if(d.bals.length)for(const b of d.bals){line([[b.p.x,b.p.y],[b.x,b.y+13]],C.ink,1);const c=[C.tom,C.must,C.teal][b.h];at(b.x,b.y,Math.sin(t*2+b.h)*.1,1,()=>{FE(0,0,11.5,14,c,{sh:0});dot(-4,-5,2.6,'rgba(255,255,255,.6)');FP([[-3,16],[3,16],[0,12]],c,{st:0,sh:0})})}};
/* ---- the inventions, seen. b: still part behind the volunteers, d: moving part behind, f: still part in front, e: moving part in front. Facing right */
const spr=(x0,y0,x1,y1,n,c,amp)=>{const P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([lerp(x0,x1,u)+(y1!==y0?(i%2?amp:-amp)*(i>0&&i<n):0),lerp(y0,y1,u)+(y1===y0?(i%2?amp:-amp)*(i>0&&i<n):0)])}line(P,shade(c,-.35),4.6);line(P,c,2.8)};
const spoke=(r,n,a,c,w)=>{for(let i=0;i<n;i++)line([[0,0],[Math.cos(a+i*TAU/n)*r,Math.sin(a+i*TAU/n)*r]],c,w)};
const ART={
 boing:{d(i){const q=i.sq||0,h=14+q*34;if(q>.03)spr(0,0,0,-h+4,6,C.grey,9);FR(-31,-h,62,8,4,C.tom,{in:2.4});if(q<=.03){FR(-26,-7,52,7,3,C.teal,{st:0})}else FR(-26,-6,52,6,3,C.teal,{st:0});button(-22,-h+4,2.6,C.must);button(22,-h+4,2.6,C.must)}},
 pillow:{f(){FE(-24,-9,28,11,C.lil);FE(26,-9,27,11,C.pink)},d(i){const q=i.sq||0;at(0,0,0,[1+q*.1,1-q*.25],()=>{FE(-16,-19,33,13,C.cream,{st:C.tom});FE(20,-20,30,12,C.sky)})}},
 glove:{b(){FR(-20,-16,36,16,4,C.brown);FR(-9,-60,14,48,4,C.tan);FC(-2,-58,8,C.must)},d(i){const e=i.e||0,x=14+e*116,n=5;for(const s of[-1,1]){const P=[];for(let k=0;k<=n;k++)P.push([lerp(2,x-8,k/n),-46+(k%2?s:-s)*(11-e*5)]);line(P,shade(C.grey,-.35),5);line(P,C.grey,3)}at(x,-46,0,[1+(i.sq||0)*.1,1],()=>{FR(-10,-14,8,28,3,C.tom,{st:0});FE(8,1,15,14,C.must);for(let k=0;k<4;k++)FE(9-k*.8,-15-(k===1||k===2?3:0)+0,4,8,C.must,{st:0,rot:(k-1.5)*.24});for(let k=0;k<4;k++)at(8,-2,(k-1.6)*.36,1,()=>FE(0,-18,4.4,9,C.must,{st:0}));at(8,2,-1.35,1,()=>FE(0,-16,4.4,8,C.must,{st:0}));word('HI',8,2,10,C.tom,{ln:0})})}},
 fan:{b(){FR(-22,-12,36,12,4,C.tom);FR(-11,-56,9,46,4,C.brown,{st:0})},d(i){const a=i.a||0;at(-2,-52,0,[.62,1],()=>{for(let k=0;k<4;k++)at(0,0,a+k*TAU/4,1,()=>FE(17,0,18,9,k&1?C.must:C.sky,{rot:.3,st:0}));FC(0,0,6,C.tom,{st:0});g.beginPath();g.arc(0,0,40,0,TAU);g.strokeStyle=shade(C.teal,-.25);g.lineWidth=6;g.stroke();g.strokeStyle=C.teal;g.lineWidth=4;g.stroke();for(let k=0;k<6;k++)line([[Math.cos(k*TAU/6)*7,Math.sin(k*TAU/6)*7],[Math.cos(k*TAU/6)*38,Math.sin(k*TAU/6)*38]],'rgba(255,255,255,.5)',1.4)});if((i.sp||0)>.1)for(let k=0;k<6;k++){const u=((i.a*.12+k*.17)%1);g.globalAlpha=(1-u)*.6*i.sp;curve([[20+u*210,-80+k*12],[46+u*210,-84+k*12+Math.sin(u*9+k)*6],[70+u*210,-80+k*12]],C.white,3);g.globalAlpha=1}}},
 tramp:{b(){for(const s of[-1,1]){line([[s*50,-28],[s*44,0]],C.brown,6);line([[s*50,-28],[s*54,0]],C.brown,5)}},d(i){const q=(i.sq||0)*13;g.beginPath();g.moveTo(-46,-27);g.quadraticCurveTo(0,-27+q*2,46,-27);g.strokeStyle='#2b4a66';g.lineWidth=7;g.lineCap='round';g.stroke();g.strokeStyle=C.sky;g.lineWidth=1.4;g.setLineDash([4,4]);g.stroke();g.setLineDash([]);FR(-56,-32,14,9,4,C.must,{st:0});FR(42,-32,14,9,4,C.must,{st:0});FR(-56,-32,112,0.1,0,C.must,{st:0,sh:0})}},
 custard:{b(){FR(-26,-14,42,14,5,C.brown)},d(i){const q=i.sq||0;at(-4,-20,-.72-q*.1,1,()=>{FR(-16-q*7,-12,20,24,9,C.pink);FR(-4-q*7,-10,42,20,6,C.pink);FR(32-q*7,-13,9,26,4,C.tom,{st:0});dot(37-q*7,0,6,'#f7d154')});FC(-14,-6,9,C.must);FC(8,-6,9,C.must)}},
 wheel:{b(){FR(-7,-4,14,62,4,C.brown,{st:0});},d(i){at(0,0,i.a||0,1,()=>{for(const a of[0,Math.PI/2])at(0,0,a,1,()=>{FR(-50,-4.5,100,9,4,a?C.must:C.tom,{in:2.4});for(const x of[-44,44])FE(x,0,8,12,C.teal,{st:0})})});FC(0,0,14,C.cream);const t=i.a||0;for(const s of[-1,1]){g.beginPath();for(let a=0;a<8;a+=.5){const r=3.6*a/8,b=a*s+t;a?g.lineTo(s*5+Math.cos(b)*r,-1+Math.sin(b)*r):g.moveTo(s*5,-1)}g.strokeStyle=C.ink;g.lineWidth=1.1;g.stroke()}curve([[-4,6],[0,9],[4,6]],C.ink,1.6)}},
 books:{b(){line([[-24,-1],[24,-1]],shade(C.brown,-.2),3,[4,4])}},
 magnet:{b(){line([[0,0],[0,14]],C.ink,6);FR(-26,8,52,12,5,C.brown)},d(i){const on=i.on>0;g.beginPath();g.moveTo(-18,20);g.lineTo(-18,30);g.arc(0,22,0,0,0);at(0,20,0,1,()=>{g.beginPath();g.arc(0,2,17,Math.PI,0);g.lineTo(17,22);g.moveTo(-17,2);g.lineTo(-17,22);g.strokeStyle=shade(C.tom,-.25);g.lineWidth=13;g.lineCap='butt';g.stroke();g.strokeStyle=C.tom;g.lineWidth=11;g.stroke();for(const s of[-1,1])FR(s*17-6.5,15,13,9,2,C.grey,{st:0,sh:0})});if(on)for(let k=0;k<3;k++){const u=(i.t*1.3+k/3)%1;g.globalAlpha=(1-u)*.8;g.beginPath();g.ellipse(0,54+(1-u)*110,16+(1-u)*44,7+(1-u)*10,0,0,TAU);thread(C.white,2);g.globalAlpha=1}}},
 bath:{b(){path(-60,-48,120,42,16);g.fillStyle='#cfeaf0';g.fill();path(-58,-44,116,36,14);g.fillStyle='#6fbdd2';g.fill()},f(){g.save();g.beginPath();g.rect(-80,-34,160,60);g.clip();FP([[-64,-50],[64,-50],[58,-8],[44,-3],[-44,-3],[-58,-8]],C.white,{in:5,st:C.sky});g.restore();FR(-68,-37,136,8,4,C.white,{st:0});for(const s of[-1,1])FC(s*44,-4,6,C.must,{st:0});button(0,-19,6,C.tom)},e(i){const t=i.t;g.globalAlpha=.55;g.beginPath();g.moveTo(-57,-36);for(let x=-57;x<=57;x+=6)g.lineTo(x,-44+Math.sin(x*.12+t*3)*1.6);g.lineTo(57,-36);g.closePath();g.fillStyle='#8fd3e4';g.fill();g.globalAlpha=1;at(-34+Math.sin(t*.7)*9,-49+Math.sin(t*2.1)*1.6,Math.sin(t*1.7)*.12,.62,()=>{FE(0,0,11,7,C.must,{st:0,sh:0});FC(8,-9,6.4,C.must,{st:0,sh:0});FP([[13,-10],[20,-7],[13,-6]],C.tom,{st:0,sh:0});dot(9.5,-11,1.5,C.ink)});for(let k=0;k<5;k++)dot(20+k*8+Math.sin(t+k)*2,-46+Math.sin(t*1.6+k*2)*1.5,4+k%3,'rgba(255,255,255,.75)')}},
 toaster:{b(){path(-34,-62,68,58,8);g.fillStyle='#4a3038';g.fill();for(let k=0;k<4;k++)line([[-26,-14-k*11],[26,-14-k*11]],'#e2703d',2)},f(){FR(-46,-44,92,44,12,C.sky);FR(-46,-64,13,40,5,C.sky,{st:0});FR(33,-64,13,40,5,C.sky,{st:0});at(0,-22,0,1,()=>{dot(-11,-3,3,C.ink);dot(11,-3,3,C.ink);curve([[-7,5],[0,11],[7,5]],C.ink,2.4);dot(-18,4,4,'rgba(226,85,61,.4)');dot(18,4,4,'rgba(226,85,61,.4)')})},e(i){const y=-50+(i.dn||0)*18-(i.sq||0)*12;FR(44,y,12,8,3,C.tom,{st:0});if(i.dn>.3){g.globalAlpha=.6;for(let k=0;k<3;k++){const u=(i.t*1.2+k/3)%1;dot(-16+k*16+Math.sin(u*6)*3,-66-u*22,3+u*4,'rgba(255,255,255,'+(.6*(1-u))+')')}g.globalAlpha=1}}},
 seesaw:{b(){FP([[-22,0],[22,0],[0,-32]],C.tom,{in:6})}},
 belt:{b(){FR(-70,-15,140,15,7,C.ink,{st:0})},d(i){const a=(i.a||0)*1;g.save();path(-68,-14,136,13,6);g.clip();for(let x=-90;x<90;x+=18){const q=((x+a)%180+270)%180-90;FP([[q,-14],[q+9,-14],[q+4,-7],[q-5,-7]],C.must,{st:0,sh:0})}g.restore();for(let k=-2;k<3;k++)at(k*27,-5,a*.1,1,()=>button(0,0,5.4,C.grey))}},
 balloon:{b(){FR(-13,-42,26,42,9,C.teal);FR(-6,-52,12,12,3,C.must,{st:0});word('3',0,-20,14,C.cream,{ln:0})},d(i){const q=i.sq||0;for(let k=0;k<3;k++)at((k-1)*8,-58-q*6,(k-1)*.3,1,()=>FE(0,-6,7+q*4,9+q*5,[C.tom,C.must,C.pink][k],{st:0}))}},
 bubble:{b(){FR(-20,-14,30,14,5,C.lil)},d(i){const q=i.sq||0;at(-4,-18,-.62,1+q*.12,()=>{FR(-8,-5,26,10,4,C.must,{st:0});FP([[14,-6],[34,-16],[34,16],[14,6]],C.must,{in:4});FE(34,0,4,15,'#b97a1d',{st:0,sh:0})});for(let k=0;k<3;k++)dot(24+k*5+Math.sin(i.t*2+k)*2,-48-k*7+Math.sin(i.t*3+k)*2,3-k*.5,'rgba(255,255,255,.7)')}},
 fizz:{b(){FR(-20,-9,40,9,4,C.brown,{st:0})},d(i){const q=i.sq||0,w=Math.sin(i.t*24)*q*3;at(w,-9,0,1,()=>{FR(-14,-44,28,38,7,C.moss);FR(-7,-54,14,12,3,C.moss,{st:0});FR(-14,-34,28,15,1,C.cream,{st:C.tom});FE(0,-56,6,4,C.tom,{st:0});FP([[-5,-31],[5,-31],[6,-22],[1,-22],[0,-26],[-1,-22],[-6,-22]],C.navy,{st:0,sh:0})})}},
 soap:{b(){path(-64,-4.5,128,5,2.5);g.fillStyle='#bfe9ec';g.fill();g.strokeStyle='#8fcbdc';g.lineWidth=1;g.stroke()},d(i){for(let k=0;k<9;k++)dot(-56+k*14,-5+Math.sin(i.t*1.4+k*1.9)*1.1,3+(k*7%4),'rgba(255,255,255,.9)');at(44,-9,.12,1,()=>FR(-9,-5,18,9,4,C.pink,{in:2.2}))}},
 jam:{b(){FR(-36,-12,72,24,11,'#c2314a',{st:'#f08a98'});for(const[x,l]of[[-22,9],[-4,16],[14,7],[26,12]])FE(x,12,4.5,l*.6,'#c2314a',{st:0,sh:0});for(const[x,y]of[[-20,-3],[-2,3],[15,-4],[25,4],[-9,-6]])dot(x,y,1.3,'#ffd9a0')},d(i){const q=i.sq||0;if(q>.02)at(0,0,0,1+q*.12,()=>{path(-36,-12,72,24,11);g.strokeStyle='#ff9aa8';g.lineWidth=3;g.stroke()})}},
 pom:{b(){FR(-16,0,32,9,4,C.brown);FC(0,9,5,C.must,{st:0})}},
 cuckoo:{b(){FP([[-27,-14],[0,-38],[27,-14]],C.tom,{in:4});FR(-22,-16,44,46,5,C.brown);FC(0,-1,14,C.cream);for(let k=0;k<12;k++)dot(Math.cos(k*TAU/12)*11,-1+Math.sin(k*TAU/12)*11,.9,C.ink);FR(16,-10,9,20,2,C.ink,{st:0})},d(i){const t=i.t,e=i.e||0;at(0,30,Math.sin(t*3)*.25,1,()=>{line([[0,0],[0,12]],C.ink,2);FC(0,14,4,C.must,{st:0})});line([[0,-1],[Math.cos(t*.9)*8,-1+Math.sin(t*.9)*8]],C.ink,2.2);line([[0,-1],[Math.cos(t*.1)*5,-1+Math.sin(t*.1)*5]],C.tom,2.6);if(e>.02){const x=18+e*70;spr(18,0,x-10,0,7,C.grey,5);FE(x,0,14,12,C.sky);FC(x+7,-8,8,C.sky,{st:0});FP([[x+13,-10],[x+25,-6],[x+13,-3]],C.must,{st:0});dot(x+9,-10,1.9,C.ink)}}},
 door:{b(){FR(-30,-100,60,100,6,C.lil);path(-23,-92,46,88,4);g.fillStyle='#41284a';g.fill();for(let k=0;k<4;k++){g.beginPath();g.arc(0,-46,8+k*6,k,k+4);g.strokeStyle='rgba(255,255,255,'+(.28-k*.05)+')';g.lineWidth=2;g.stroke()}},e(i){const o=i.op||0,w=23*(1-o*.82);for(const s of[-1,1])at(s*23,-48,0,[1,1],()=>{const x=s<0?0:-w;FR(x,-44,w,88,3,'#b89bd8',{in:Math.min(3.4,w*.3)});if(w>8)button(s<0?w-4:-w+4,2,2.6,C.must)});FR(-34,-106,68,9,4,C.must,{st:0});for(const s of[-1,1])FC(s*22,-1,4,C.brown,{st:0,sh:0})}},
 pipe:{b(){},f(){FR(-14,-2,28,200,6,C.teal);line([[-6,8],[-6,190]],'rgba(255,255,255,.35)',4);FR(10,30,40,26,6,C.teal,{st:0});FR(46,25,10,36,4,C.must,{st:0});FP([[-15,192],[15,192],[28,226],[-28,226]],C.must,{in:5});FR(-17,86,34,8,3,C.must,{st:0})},e(i){if(i.on>0){for(let k=0;k<5;k++){const u=1-(i.t*1.7+k/5)%1;g.globalAlpha=(1-u)*.8;g.beginPath();g.ellipse(Math.sin(k*2)*6,232+u*62,10+u*38,4+u*7,0,0,TAU);thread(C.white,2.2)}g.globalAlpha=1}}},
 corn:{b(){},d(i){const q=i.sq||0;at(0,0,0,[1+q*.06,1-q*.08],()=>{FR(-27,-34,54,34,9,C.tom);for(const s of[-1,1])FR(s*30-5,-26,10,8,3,C.ink,{st:0});for(let k=0;k<4;k++)line([[-18+k*12,-29],[-18+k*12,-5]],C.cream,4)});for(let k=0;k<6;k++)corn(-19+k*7.6,-36-(k%2)*3,5);at(0,-40-q*34,q*1.4,1,()=>{FE(0,0,25,4.5,C.grey,{st:0});FC(0,-6,4,C.ink,{st:0})})}},
 jelly:{e(i){const w=i.wb||0,t=i.t,a=Math.sin(t*19)*w*.09,b=Math.sin(t*2)*.008;at(0,0,0,[1+a+b,1-a-b],()=>{g.globalAlpha=.86;const P=[];for(let k=0;k<=14;k++){const u=Math.PI+k/14*Math.PI,x=Math.cos(u)*57,y=Math.sin(u)*60;P.push([x*(1+(k%2?.0:.05)),y+Math.sin(t*17+k)*w*2])}poly(P);const G=g.createLinearGradient(0,-60,0,0);G.addColorStop(0,'#7fd889');G.addColorStop(1,'#2f9a5c');g.fillStyle=G;g.fill();g.globalAlpha=1;poly(P.map(([x,y])=>[x*.86,y*.86-2]));thread('#d8ffd9',1.8);curve([[-34,-28],[-28,-48],[-8,-53]],'rgba(255,255,255,.75)',5);dot(-13,-24,3.4,C.ink);dot(13,-24,3.4,C.ink);curve([[-7,-15],[0,-9-w*3],[7,-15]],C.ink,2.4)});FE(0,0,64,5,C.white,{st:0})}},
 sneeze:{d(i){const q=i.sq||0;at(0,0,Math.sin(i.t*30)*q*.12,1,()=>{FR(-14,-36,28,36,6,C.cream);FE(0,-37,14,9,C.grey);for(const[x,y]of[[-6,-39],[0,-41],[6,-39],[-3,-36],[4,-36]])dot(x,y,1.3,C.ink);word('P',0,-17,17,C.tom,{ln:0});FC(0,-49,4,C.tom,{st:0})})}},
 tickle:{b(){FR(-16,-10,32,10,4,C.brown,{st:0});FR(-4,-70,8,62,4,C.tan,{st:0})},d(i){const a=i.a||0,on=i.on>0;for(let k=0;k<5;k++){const s=k%2?1:-1,y=-22-k*13,r=Math.sin(a*2+k*1.3)*(on?.6:.1);at(0,y,r+(s>0?0:Math.PI),1,()=>{line([[0,0],[14,0]],C.tan,3);FE(28,0,17,6,[C.tom,C.must,C.teal,C.pink,C.lil][k],{in:2.2});line([[14,0],[42,0]],'rgba(255,255,255,.7)',1.2)})}FC(0,-76,7,C.must)}},
 record:{b(){FR(-23,-30,46,30,5,C.brown);button(-13,-14,4,C.must);line([[0,-20],[15,-20]],C.tan,2);line([[0,-13],[15,-13]],C.tan,2)},d(i){const on=i.on>0,q=on?Math.sin(i.t*15)*.05:0;at(0,-33,0,[1,.3],()=>{at(0,0,i.a||0,1,()=>{FC(0,0,20,C.ink,{st:'#8a6f80'});dot(0,0,6,C.tom);dot(3,0,2,C.cream)})});at(10,-38,-.5,1+q,()=>{FR(-3,-14,6,14,2,C.must,{st:0});FP([[-4,-12],[4,-12],[22,-38],[-22,-38]],C.must,{in:5});FE(0,-38,22,6,'#b97a1d',{st:0,sh:0})});if(on)for(let k=0;k<3;k++){const u=(i.t*.6+k/3)%1;g.globalAlpha=1-u;word('♪',34+Math.sin(u*7+k)*9,-60-u*50,17,[C.tom,C.teal,C.must][k],{ln:C.cream,lw:4});g.globalAlpha=1}}},
 knob:{b(){FC(0,0,26,C.cream,{st:C.teal});at(0,-17,0,1,()=>FP([[-5,3],[5,3],[0,-5]],C.tom,{st:0,sh:0}));at(16,9,0,1,()=>FP([[-5,-3],[5,-3],[0,5]],C.tom,{st:0,sh:0}));dot(-16,9,3,C.moss)},d(i,s){const v=s?s.gk||0:0;at(0,0,[-2.1,0,2.1][v===0?2:v===1?0:1]+Math.sin(i.t*30)*(i.sq||0)*.2,1,()=>{FC(0,0,14,C.must);FR(-3,-17,6,16,3,C.ink,{st:0})})}},
 honey:{b(){FR(-25,-30,50,60,14,C.must);FC(0,-4,19,C.cream);FR(-14,-38,28,9,4,C.brown,{st:0});for(const x of[-15,-4,10])FE(x,30,5,6+Math.abs(x)*.3,C.must,{st:0,sh:0})},d(i,s){const on=s&&s.slow>0,a=on?i.t*1.2:i.t*5;line([[0,-4],[Math.cos(a)*13,-4+Math.sin(a)*13]],C.ink,2.6);line([[0,-4],[Math.cos(a*.1)*8,-4+Math.sin(a*.1)*8]],C.tom,3);if(on){for(let k=0;k<3;k++){const u=(i.t*.5+k/3)%1;FE(-15+k*13,34+u*30,3.4,6*(1-u)+2,C.must,{st:0,sh:0})}}}},
 teapot:{b(){for(const x of[-14,14])line([[x,0],[x*1.4,22]],C.ink,2.4)},d(i){const on=i.on>0;at(0,40,on?.55:0,1,()=>{curve([[-24,-8],[-42,2],[-22,14]],C.pink,6);FP([[20,-2],[42,-16],[46,-10],[22,14]],C.pink,{st:0});FE(0,2,28,21,C.pink);FE(0,-17,14,5,C.tom,{st:0});FC(0,-23,4,C.must,{st:0});word(i.big?'S':'L',0,4,17,C.cream,{ln:C.tom,lw:5})});if(on){g.globalAlpha=.65;FP([[22,44],[32,44],[50,400],[6,400]],i.big?'#ffd97a':'#a7e3f0',{st:0,sh:0});g.globalAlpha=1}}},
 stomp:{b(){FR(-20,-4,40,4,2,C.ink,{st:0})},d(i){const q=Math.max(i.sq||0,i.dwn?.6:0);FR(-16,-8+q*4,32,7-q*4,3.4,C.tom,{st:0})}},
 trap:{d(i){const o=i.open>0?Math.min(1,(1.3-i.open)*9):0,z=o&&i.open<.2?i.open*5:o;for(const s of[-1,1])at(s*45,0,s*z*-1.45,1,()=>FR(s<0?0:-45,-5,45,10,3,C.tan,{in:2.6}));for(const s of[-1,1]){FC(s*46,0,5,C.must,{st:0})}}}
};
const corn=(x,y,r)=>{dot(x-r*.4,y+.8,r*.7,'#ecd9a6');dot(x+r*.45,y+.6,r*.66,'#fff3cf');dot(x,y-r*.4,r*.7,'#fffbea');dot(x+r*.1,y+r*.1,r*.26,'#e8b84a')};
const ARTBOX=k=>{const K=ITEMS[k];return K.m==='floor'?[-K.w/2-22,-K.h-22,K.w/2+30,14]:K.m==='ceil'?[-K.w/2-22,-8,K.w/2+30,K.h+22]:[-K.w/2-20,-K.h/2-24,K.w/2+24,K.h/2+36]};
const baked=(k,w)=>{const n=k+w;return SPR[n]||(SPR[n]=bake(...ARTBOX(k),()=>ART[k][w]&&ART[k][w]({})))};
const drawBack=(s,i)=>{const A=ART[i.k];at(i.x,i.y,0,[i.f,1],()=>{if(A.b)put2(baked(i.k,'b'));if(A.d)A.d(i,s);if(i.k==='pillow')put2(baked(i.k,'f'))});if(i.k==='glove'&&i.f<0){}};
const drawFront=(s,i)=>{const A=ART[i.k];if((A.f&&i.k!=='pillow')||A.e)at(i.x,i.y,0,[i.f,1],()=>{if(A.f&&i.k!=='pillow')put2(baked(i.k,'f'));if(A.e)A.e(i,s)});for(const c of i.mine)if(c.p){const P=c.p.map(q=>[q.x,q.y]);if(c.k==='plank'){FP(P,C.must,{in:2.4})}}};
const drawLoose=(s,t)=>{for(const c of s.crates){if(c.k==='plank')continue;const P=c.p.map(q=>[q.x,q.y]),a=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]),x=(P[0][0]+P[2][0])/2,y=(P[0][1]+P[2][1])/2;at(x,y,a,1,()=>{const w=c.w,h=c.h,o=[C.teal,C.must,C.tom][c.hue||0];FR(-w/2,-h/2,w,h,4,o);word(['UP','?','UP'][c.hue||0],0,1,15,C.cream,{ln:0});line([[-w/2+5,-h/2+5],[-w/2+5,h/2-5]],'rgba(255,255,255,.25)',3)})}
 for(const b of s.balls){if(b.k==='corn')corn(b.x,b.y,b.r);else if(b.k==='toast')at(b.x,b.y,b.x*.05,1,()=>{FR(-9,-9,18,18,5,'#d99a50',{in:2.6})});else if(b.k==='custard'){dot(b.x,b.y,b.r,'#e8b93c');dot(b.x-1,b.y-1.5,b.r*.82,'#f7d154');dot(b.x-3,b.y-4,b.r*.3,'#fff3b8')}
  else if(b.k==='pom'){line([[b.ax,b.ay+9],[b.x,b.y]],shade(C.lil,-.3),4);line([[b.ax,b.ay+9],[b.x,b.y]],C.lil,2.4,[5,3]);const a=Math.atan2(b.x-b.ax,b.y-b.ay);if(!SPR.pomball)SPR.pomball=bake(-42,-42,42,42,()=>{for(let k=0;k<46;k++){const u=k*2.4,r=8+(k*7%24);FC(Math.cos(u)*r,Math.sin(u)*r,8.5,[C.pink,C.tom,'#f6bdb6','#ea7f6a'][k%4],{st:0,sh:1})}});at(b.x,b.y,-a,1,()=>{put2(SPR.pomball);dot(-8,-2,3.4,C.ink);dot(8,-2,3.4,C.ink);curve([[-5,7],[0,11],[5,7]],C.ink,2.4)})}}};

/* ---- rooms: a cut-away of cloth walls. Painted once each */
const WALL={
 shop:{a:'#f4c877',b:'#f7d694',low:'#c9634a',trim:C.teal,pat:'ging'},bath:{a:'#8fd0d6',b:'#a9dee2',low:'#f3efe2',trim:C.tom,pat:'tile'},loft:{a:'#b9a3d6',b:'#c8b5e2',low:'#8a6fb0',trim:C.must,pat:'dia'},nap:{a:'#4a5a8c',b:'#55669b',low:'#34406b',trim:'#f0cf7a',pat:'star'},
 yard:{a:'#bfe3ee',b:'#d3eef5',low:'#8ebf6c',trim:C.white,pat:'cloud'},bake:{a:'#f2b9a4',b:'#f6c8b6',low:'#a85a3f',trim:C.cream,pat:'bun'},parl:{a:'#3f7f74',b:'#4a8d81',low:'#2f6259',trim:C.must,pat:'fleur'},hall:{a:'#8c2f45',b:'#9b3850',low:'#5a1f33',trim:C.must,pat:'stripe'}};
const PATS={ging(W){for(let x=0;x<RW;x+=28){g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x,0,14,RH)}for(let y=0;y<RH;y+=28){g.fillStyle='rgba(214,120,60,.13)';g.fillRect(0,y,RW,14)}},tile(W){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;for(let y=0,k=0;y<RH;y+=30,k++){line([[0,y],[RW,y]],'rgba(255,255,255,.5)',2);for(let x=(k%2)*22;x<RW;x+=44)line([[x,y],[x,y+30]],'rgba(255,255,255,.5)',2)}},dia(W){for(let y=-20;y<RH+40;y+=44)for(let x=-20;x<RW+40;x+=44){line([[x,y],[x+44,y+44]],'rgba(255,255,255,.3)',1.6,[4,4]);line([[x+44,y],[x,y+44]],'rgba(255,255,255,.3)',1.6,[4,4]);button(x,y,3.4,W.trim)}},star(W){for(let k=0;k<44;k++){const x=(k*97)%RW,y=(k*61)%330,r=2.5+k%3*1.6;poly([0,1,2,3,4,5,6,7,8,9].map(i=>{const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;return[x+Math.cos(a)*q*1.6,y+Math.sin(a)*q*1.6]}));g.fillStyle='rgba(246,214,130,.75)';g.fill()}},cloud(W){for(const[x,y,k]of[[70,70,1],[290,48,1.25],[190,140,.8],[345,190,.9],[40,215,.7]])at(x,y,0,k,()=>{for(const[a,b,r]of[[-24,4,15],[0,-5,21],[24,3,16],[6,8,15]])FC(a,b,r,C.white,{st:0,sh:3});for(const[a,b,r]of[[-24,4,13.6],[0,-5,19.6],[24,3,14.6],[6,8,14]])dot(a,b,r,C.white);line([[-28,8],[28,8]],'#b9d9e4',1.5,[4,4])})},bun(W){for(let y=26,k=0;y<RH;y+=58,k++)for(let x=(k%2)*34+16;x<RW+20;x+=68)at(x,y,.0,1,()=>{FE(0,0,13,8,'#e29b6a',{st:0,sh:0});for(const q of[-5,0,5])line([[q-2,-4],[q+2,1]],'#f8dcc0',1.8)})},fleur(W){for(let y=30,k=0;y<RH;y+=54,k++)for(let x=(k%2)*30+15;x<RW+20;x+=60){for(let i=0;i<5;i++)FE(x+Math.cos(i*TAU/5)*7,y+Math.sin(i*TAU/5)*7,5,5,'rgba(255,255,255,.13)',{st:0,sh:0});dot(x,y,3,'rgba(242,179,61,.7)')}},stripe(W){for(let x=0;x<RW;x+=40){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x,0,20,RH);line([[x,0],[x,RH]],'rgba(242,179,61,.4)',1.4,[5,5])}}};
const win=(x,y,w,h,sky,o)=>{FR(x-7,y-7,w+14,h+14,6,C.brown);path(x,y,w,h,3);g.fillStyle=sky;g.fill();g.save();path(x,y,w,h,3);g.clip();o&&o();g.restore();line([[x+w/2,y],[x+w/2,y+h]],C.brown,5);line([[x,y+h/2],[x+w,y+h/2]],C.brown,5);FR(x-13,y+h+5,w+26,8,3,C.tan,{st:0});FP([[x-14,y-12],[x+w*.34,y-12],[x+4,y+h*.7],[x-14,y+h*.86]],C.tom,{in:4});FP([[x+w+14,y-12],[x+w*.66,y-12],[x+w-4,y+h*.7],[x+w+14,y+h*.86]],C.tom,{in:4});FR(x-20,y-17,w+40,8,4,C.must,{st:0})};
const pinup=(x,y,r,f)=>at(x,y,r,1,()=>{FR(-22,-27,44,54,2,C.paper,{st:0});f();button(0,-23,3,C.tom)});
const sketch=c=>()=>{line([[-13,14],[13,14]],c,1.6);line([[0,14],[0,-4]],c,1.6);dot(0,-9,5,'rgba(0,0,0,0)');g.beginPath();g.arc(0,-9,5,0,TAU);g.strokeStyle=c;g.lineWidth=1.6;g.stroke();curve([[-10,2],[0,-8],[10,2]],c,1.6);curve([[-14,-6],[-6,-18],[6,-16]],c,1.2)};
const DECO={
 shop(){win(150,60,86,86,'#bfe6ef',()=>{dot(180,86,13,'#fff2b3');FE(178,150,60,24,C.moss,{st:0})});pinup(36,95,-.08,sketch(C.navy));pinup(92,120,.07,sketch(C.tom));at(275,60,0,1,()=>{for(let i=0;i<4;i++){FR(-24+i*17,-14,12,28,3,[C.tom,C.teal,C.lil,C.moss][i],{in:3});dot(-18+i*17,-14,4,C.tan)}line([[-32,16],[42,16]],C.brown,5)})},
 bath(){FC(280,92,38,'#d9eef0',{st:C.must});FC(280,92,31,'#bfe6ef',{st:0});curve([[262,80],[268,68],[282,66]],'#fff',4);at(180,250,0,1,()=>{line([[-34,0],[34,0]],C.must,5);FR(-26,0,34,46,3,C.pink)});for(let i=0;i<5;i++)dot(40+i*70,222+i%2*10,7,'rgba(255,255,255,.4)')},
 loft(){FP([[0,0],[130,0],[0,120]],'#6d5596',{st:C.must});FP([[RW,0],[RW-130,0],[RW,120]],'#6d5596',{st:C.must});FC(200,72,34,'#ffe9b0',{st:C.brown,in:-3});line([[200,38],[200,106]],C.brown,4);line([[166,72],[234,72]],C.brown,4);for(const x of[60,330])at(x,300,0,1,()=>{FR(-26,-10,52,26,9,C.pink);FR(-20,-26,42,20,9,C.cream)})},
 nap(){FC(316,74,30,'#ffe9a8',{st:'#d9b24f'});dot(304,66,4,'#ecd187');dot(324,86,6,'#ecd187');at(200,60,0,1,()=>{line([[0,-60],[0,-10]],C.must,2);for(const[x,c]of[[-34,C.tom],[0,C.teal],[34,C.pink]]){line([[x*.2,-10],[x,14]],C.must,1.6);FC(x,20,8,c)}})},
 yard(){FE(80,400,170,72,'#9ccb78',{in:5});FE(330,410,150,82,'#86ba62',{in:5});at(330,300,0,1,()=>{FR(-22,-18,44,46,3,C.tom);FP([[-30,-16],[30,-16],[0,-46]],C.brown);FR(-7,4,14,24,2,C.ink,{st:0})});for(let i=0;i<8;i++)FR(i*54-6,412,34,70,8,C.white,{st:C.sky});line([[0,436],[RW,436]],C.white,8)},
 bake(){win(166,74,80,76,'#ffe3b0',()=>{FE(206,160,60,30,C.must,{st:0})});at(330,110,0,1,()=>{line([[-46,14],[46,14]],C.brown,6);for(let i=0;i<3;i++)FE(-28+i*28,2,14,11,['#d98f50','#e6a866','#c97b3f'][i])});at(70,110,0,1,()=>{line([[-40,14],[40,14]],C.brown,6);FR(-30,-16,20,29,4,C.cream);word('FLOUR',-20,2,5.5,C.tom,{ln:0});FR(-2,-12,16,25,5,C.teal);FC(26,4,9,C.tom)})},
 parl(){for(const y of[118,362])at(120,y,y>240?Math.PI:0,1,()=>{FR(-34,-42,68,84,6,C.must,{in:4});path(-24,-32,48,64,3);g.fillStyle='#f3d9c0';g.fill();dot(0,-6,12,'#d9a070');curve([[-6,-2],[0,4],[6,-2]],C.ink,2);dot(-4,-8,1.6,C.ink);dot(4,-8,1.6,C.ink);FR(-14,8,28,24,8,C.navy,{st:0})});win(240,190,70,80,'#f7d9a0',()=>{dot(276,214,12,'#fff6d0')});FR(0,0,RW,16,0,C.brown,{st:C.must})},
 hall(){for(let i=0;i<9;i++)curve([[i*50-10,0],[i*50+16,52],[i*50+42,0]],C.must,3);FP([[0,0],[74,0],[52,170],[30,330],[0,RH]],'#c23b4f',{in:7,st:C.must});FP([[RW,0],[RW-74,0],[RW-52,170],[RW-30,330],[RW,RH]],'#c23b4f',{in:7,st:C.must});FR(-6,-6,RW+12,34,10,'#c23b4f',{st:C.must});at(200,120,0,1,()=>{for(let i=0;i<10;i++)at(0,0,i*TAU/10,1,()=>FP([[-7,-40],[7,-40],[0,-22]],i%2?C.must:C.cream,{st:0,sh:0}));FC(0,0,27,C.cream,{st:C.tom});button(0,0,14,C.tom)})}
};
const roomArt=(R)=>{const pp=s&&s.m.paper[R.id]||R.id,k='room'+R.id+pp+(R.noshelf?'n':'')+(R.line||'')+(R.n==='The Quiet Bit'?'q':'');if(SPR[k])return SPR[k];for(const q in SPR)if(q.startsWith('room'))delete SPR[q];const W=WALL[pp];
 return SPR[k]=bake(-14,-12,RW+14,RH+34,()=>{FR(-13,-11,RW+26,RH+44,14,C.brown,{in:4,st:'#d9a070'});g.save();g.beginPath();g.rect(0,0,RW,RH);g.clip();const G=g.createLinearGradient(0,0,0,RH);G.addColorStop(0,W.b);G.addColorStop(1,W.a);g.fillStyle=G;g.fillRect(0,0,RW,RH);PATS[W.pat](W);DECO[R.id]&&DECO[R.id]();
  if(R.id!=='yard'){FR(-8,388,RW+16,100,0,W.low,{st:0});for(let x=10;x<RW;x+=52)FR(x,404,40,62,6,shade(W.low,.1),{st:shade(W.low,.42)});FR(-8,384,RW+16,9,3,W.trim,{st:0})}
  /* tape measure up the wall: one metre is 100 */
  g.fillStyle='#ffe27a';g.fillRect(RW-13,0,11,RH);g.fillStyle=C.ink;for(let m=0;m<48;m++){const y=RH-m*10;g.fillRect(RW-13,y-.6,m%10===0?11:m%5===0?7:4,1.2);if(m%10===0&&m)word(''+m/10,RW-7.5,y-9,12.5,C.ink,{ln:0})}
  const V=g.createRadialGradient(200,190,130,200,240,360);V.addColorStop(0,'rgba(255,246,214,.22)');V.addColorStop(.55,'rgba(255,240,210,0)');V.addColorStop(1,'rgba(60,20,40,.34)');g.fillStyle=V;g.fillRect(0,0,RW,RH);
  g.restore();const F=R.bounce?C.pink:R.id==='yard'?'#6fa04d':R.id==='bath'?'#e9f6f4':R.belt?C.ink:'#b5774c';
  FR(-9,RH,RW+18,26,5,F,{in:4.4});if(R.bounce)for(let x=10;x<RW;x+=38)button(x,RH+13,4,C.must);else if(!R.belt)for(let x=30;x<RW;x+=66)line([[x,RH+3],[x,RH+23]],shade(F,-.25),1.6);
  for(const h of R.shelf){FR(h[0]-h[2],h[1],h[2]*2,10,4,C.tan,{in:2.8});for(const s of[-.62,.62])FP([[h[0]+h[2]*s-5,h[1]+10],[h[0]+h[2]*s+5,h[1]+10],[h[0]+h[2]*s,h[1]+22]],C.brown,{st:0})}},1)};
/* ---------- sound: made here, on from the first tap */
let AC=null,OUT=null,MUS=null,NB=null,muted=false,musT=0,musI=0,held=false;
const wake=()=>{if(!AC){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();OUT=AC.createGain();OUT.gain.value=muted?0:.85;const L=AC.createDynamicsCompressor();L.threshold.value=-14;L.ratio.value=5;OUT.connect(L);L.connect(AC.destination);MUS=AC.createGain();MUS.gain.value=.16;MUS.connect(OUT);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}else if(AC.state==='suspended'&&!held)AC.resume().catch(()=>{})};
const tone=(f,o={})=>{if(!AC||muted||held)return;const t=AC.currentTime+(o.at||0),d=o.d||.15,v=o.v||.2,a=AC.createOscillator(),b=AC.createGain();a.type=o.w||'triangle';a.frequency.setValueAtTime(Math.max(20,f),t);if(o.to)a.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d*(o.td||1));if(o.vib){const l=AC.createOscillator(),q=AC.createGain();l.frequency.value=o.vib;q.gain.value=f*(o.vd||.05);l.connect(q);q.connect(a.frequency);l.start(t);l.stop(t+d+.05)}b.gain.setValueAtTime(.0001,t);b.gain.linearRampToValueAtTime(v,t+(o.a||.006));b.gain.exponentialRampToValueAtTime(.0001,t+d);let n=a;if(o.lp){const q=AC.createBiquadFilter();q.type=o.bp?'bandpass':'lowpass';q.frequency.value=o.lp;q.Q.value=o.q||1;a.connect(q);n=q}n.connect(b);b.connect(o.mus?MUS:OUT);a.start(t);a.stop(t+d+.03)};
const hiss=(d,f,v,o={})=>{if(!AC||muted||held)return;const t=AC.currentTime+(o.at||0),a=AC.createBufferSource(),q=AC.createBiquadFilter(),b=AC.createGain();a.buffer=NB;a.loop=true;q.type=o.k||'bandpass';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);q.Q.value=o.q||1;b.gain.setValueAtTime(.0001,t);b.gain.linearRampToValueAtTime(v,t+(o.a||.004));b.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(q);q.connect(b);b.connect(o.mus?MUS:OUT);a.start(t,Math.random()*.8);a.stop(t+d+.03)};
const PITCH={bodkin:300,dumpling:190,noodle:260,thimble:390,sprig:540,colonel:165,mop:330,purl:420,pompom:450,prof:220,dot:600};
const voice=(id,n,up)=>{const f=PITCH[id]||300;for(let i=0;i<n;i++){const k=f*(1+(Math.random()-.4)*.35)*(up?1+i*.12:1);tone(k,{at:i*.085,d:.1,w:'sawtooth',v:.075,to:k*(.8+Math.random()*.5),lp:k*3,bp:1,q:1.4})}};
const whee=(id,v)=>{const f=(PITCH[id]||300)*1.5;tone(f,{d:.55,w:'sawtooth',v:.07,to:f*(1.3+v/1600),td:.4,vib:7,vd:.05,lp:f*2.4,bp:1,q:1.2})};
let lastS={};const lim=(k,ms)=>{const n=performance.now();if(n-(lastS[k]||0)<ms)return false;lastS[k]=n;return true};
const SND={
 thud(v,q){if(!lim('thud',55))return;const k=clamp(v/700,.12,1);tone(130-k*50,{d:.1+k*.1,to:46,v:.16+k*.34,w:'sine'});hiss(.05+k*.07,q?300:700,.05+k*.14,{k:'lowpass'});if(k>.45)tone(520+Math.random()*260,{d:.09,to:900,v:.05,w:'square',lp:1400})},
 boing(v=400){const k=clamp(v/700,.3,1);tone(140,{d:.34,to:420+k*320,v:.24*k+.06,w:'triangle',vib:24,vd:.13});tone(280,{d:.2,to:900,v:.06,w:'square',lp:1500})},
 spring(){tone(110,{d:.5,to:760,v:.3,w:'triangle',vib:28,vd:.16});hiss(.08,1500,.2)},
 squeak(id){const f=(PITCH[id]||300)*2.6;tone(f,{d:.09,to:f*1.5,v:.08,w:'square',lp:3000});tone(f*1.3,{at:.08,d:.07,to:f*1.05,v:.05,w:'square',lp:3000})},
 slap(){hiss(.09,1200,.5,{k:'lowpass'});tone(210,{d:.14,to:70,v:.36,w:'sine'})},whup(){hiss(.16,500,.2,{to:1800})},
 splash(v){hiss(.5,900,.32+clamp(v/2000,0,.2),{to:300,k:'lowpass'});for(let i=0;i<5;i++)tone(300+Math.random()*500,{at:.08+i*.05,d:.08,to:700+Math.random()*500,v:.07,w:'sine'})},
 splat(){hiss(.13,420,.4,{k:'lowpass'});tone(170,{d:.15,to:60,v:.2,w:'sine'})},cannon(){tone(95,{d:.22,to:40,v:.42,w:'sine'});hiss(.12,500,.3,{k:'lowpass'})},
 pop(){tone(500,{d:.09,to:1300,v:.2,w:'sine'});hiss(.05,2500,.16)},click(){tone(900,{d:.04,v:.12,w:'square',lp:2500})},clank(){for(const f of[620,933,1410])tone(f,{d:.24,v:.09,w:'square',lp:3500})},
 crank(){for(let i=0;i<4;i++)tone(260+i*40,{at:i*.05,d:.04,v:.1,w:'square',lp:1500})},fan(){hiss(2.8,420,.16,{a:.4,q:.6});tone(70,{d:2.6,v:.05,w:'sawtooth',lp:300,a:.4})},hum(){tone(92,{d:3.2,v:.13,w:'sawtooth',lp:420,vib:9,vd:.02,a:.1})},suck(){hiss(2.3,300,.22,{to:1500,a:.3,q:2})},slurp(){tone(160,{d:.5,to:950,v:.2,w:'sine',vib:18,vd:.12});hiss(.4,600,.2,{to:2600})},plop(){tone(700,{d:.12,to:170,v:.28,w:'sine'})},
 inflate(){hiss(.35,1900,.14,{to:3000});tone(200,{d:.35,to:480,v:.09,w:'square',lp:900})},blow(){tone(196,{d:.3,to:240,v:.13,w:'sawtooth',lp:900});tone(392,{d:.3,to:470,v:.05,w:'square',lp:1400})},fizz(){hiss(1.6,3200,.16,{to:1500})},
 cuckoo(){tone(660,{d:.17,v:.26,w:'sine'});tone(523,{at:.19,d:.26,v:.26,w:'sine'})},door(){tone(150,{d:.18,to:105,v:.18,w:'sawtooth',lp:600});tone(880,{at:.04,d:.35,to:1760,v:.05,w:'sine',vib:12})},corn(){for(let i=0;i<13;i++)tone(400+Math.random()*700,{at:Math.random()*.4,d:.04,to:1500,v:.13,w:'square',lp:2600})},
 wobble(){tone(180,{d:.6,to:130,v:.22,w:'triangle',vib:9,vd:.3})},pepper(){hiss(.2,4200,.16)},achoo(id){const f=(PITCH[id]||300);tone(f*1.4,{d:.16,to:f*2.1,v:.09,w:'sawtooth',lp:1800});hiss(.2,2600,.34,{at:.12,to:900});tone(f*2,{at:.12,d:.16,to:f*.7,v:.13,w:'sawtooth',lp:2200})},giggle(){for(let i=0;i<7;i++)tone(600+(i%2)*160+i*14,{at:i*.09,d:.07,v:.09,w:'triangle'})},
 grav(v){tone(v===2?700:v?300:200,{d:.6,to:v===2?120:v?900:500,v:.18,w:'sine',vib:5})},slow(){tone(520,{d:.9,to:110,v:.16,w:'triangle'})},pour(){hiss(.7,1100,.15,{to:600,q:4});tone(500,{d:.6,to:260,v:.05,w:'sine',vib:14,vd:.2})},grow(b){tone(b?200:500,{d:.5,to:b?90:1400,v:.18,w:'triangle',vib:11,vd:.1})},
 trap(){hiss(.08,700,.3,{k:'lowpass'});tone(320,{d:.5,to:70,v:.12,w:'sine'})},poof(){hiss(.2,500,.35,{k:'lowpass'});tone(150,{d:.2,to:60,v:.25,w:'sine'})},thwack(){hiss(.07,900,.4,{k:'lowpass'});tone(240,{d:.2,to:520,v:.16,w:'triangle'})},stack(){for(let i=0;i<3;i++)tone(160+i*40,{at:i*.07,d:.08,to:90,v:.22,w:'sine'})},geyser(){hiss(.6,700,.35,{to:1800,k:'lowpass'})},
 flip(n){const S=[0,2,4,7,9,12,14,16,19,21,24];tone(440*Math.pow(2,S[Math.min(n-1,10)]/12),{d:.16,v:.15,w:'triangle'})},link(n){const S=[0,4,7,12,16,19,24,28];tone(330*Math.pow(2,S[Math.min(n-1,7)]/12),{d:.13,v:.13,w:'square',lp:2200})},
 stitch(){tone(700,{d:.05,v:.12,w:'square',lp:2400});tone(1000,{at:.06,d:.05,v:.1,w:'square',lp:2400})},mend(){[523,659,784].forEach((f,i)=>tone(f,{at:i*.07,d:.16,v:.15}))},rip(){hiss(.14,2200,.14,{to:3500})},stick(){[659,880,1319].forEach((f,i)=>tone(f,{at:i*.06,d:.22,v:.15}))},
 card(n,i){tone(180+n*24,{d:.09,v:.17,w:'triangle'});hiss(.04,1800,.16);if(n>=9)tone(880+i*110,{at:.04,d:.22,v:.1})},pay(sum){const n=sum>=24?9:sum>=18?6:sum>=10?4:2;for(let i=0;i<n;i++)tone(900+i*90,{at:i*.05,d:.07,v:.07,w:'square',lp:3600})},
 clap(n){for(let i=0;i<n;i++)hiss(.03,1100+Math.random()*1300,.05+Math.random()*.06,{at:Math.random()*n*.018,q:2})},ooh(){for(const f of[220,277,330])tone(f,{d:.8,to:f*1.25,v:.05,w:'sawtooth',lp:700,a:.15})},
 fanfare(big){const S=big?[392,523,659,784,659,784,1047]:[523,659,784];S.forEach((f,i)=>{tone(f,{at:i*.11,d:i===S.length-1?.7:.13,v:.16,w:'sawtooth',lp:2200});tone(f/2,{at:i*.11,d:.14,v:.1,w:'square',lp:900})})},order(){[587,740,880,1175].forEach((f,i)=>tone(f,{at:i*.075,d:.2,v:.15}))},trick(){[659,622,659,988].forEach((f,i)=>tone(f,{at:i*.09,d:.2,v:.13,w:'square',lp:2000}))},woke(){tone(90,{d:.9,to:140,v:.3,w:'sawtooth',lp:500,vib:16,vd:.12})},snore(){tone(70,{d:.8,to:95,v:.06,w:'sawtooth',lp:260,a:.3});tone(700,{at:.9,d:.4,to:400,v:.018,w:'sine'})},tick(){tone(1300,{d:.03,v:.06,w:'square',lp:3000})},ui(){tone(420,{d:.06,to:620,v:.1})},no(){tone(200,{d:.12,to:150,v:.12,w:'square',lp:700})},buy(){[440,660,880].forEach((f,i)=>tone(f,{at:i*.06,d:.12,v:.13}));hiss(.2,3000,.1,{at:.1})},coo(){for(let i=0;i<3;i++)tone(330,{at:i*.13,d:.1,to:290,v:.09,w:'sine',vib:20,vd:.06})}
};
const snd=(k,...a)=>{if(AC&&!muted&&!held&&SND[k])SND[k](...a)};
/* a small wind-up band. Every room has its own tune: root, scale, speed and lilt */
const TUNES={shop:[196,[0,2,4,7,9],.17,3],bath:[220,[0,2,5,7,9],.21,3],loft:[175,[0,4,7,9,11],.24,3],nap:[165,[0,3,5,7,10],.34,4],yard:[233,[0,2,4,7,9],.165,4],bake:[208,[0,2,4,5,7],.15,4],parl:[185,[0,3,5,6,10],.2,3],hall:[196,[0,2,4,7,11],.15,4],disco:[220,[0,3,5,7,10],.135,4]};
const CH=[0,0,5,0,7,5,0,7];
const music=(room,on)=>{if(!AC||muted||held||AC.state!=='running')return;const T=TUNES[room]||TUNES.shop,[root,sc,sp,m]=T,now=AC.currentTime;if(musT<now-.5)musT=now+.05;while(musT<now+.14){const i=musI++,beat=i%m,bar=Math.floor(i/m),ch=CH[bar%8],a=musT-now,r=root*Math.pow(2,ch/12);if(beat===0)tone(r/2,{at:a,d:sp*1.7,v:.6,w:'triangle',mus:1});else if(m===3||beat%2===0)for(const q of[0,4,7])tone(r*Math.pow(2,(q===4&&sc[1]===3?3:q)/12),{at:a,d:sp*.6,v:.15,w:'square',lp:1000,mus:1});
 const h=((bar%16)*31+beat*17+((bar%8)*(beat+3)*7))%11;if(h<(bar%4===3?3:6)&&bar%16>1){const n=sc[h%5]+(h>3?12:0);tone(root*2*Math.pow(2,(n+(ch===7&&h%2?0:0))/12),{at:a,d:sp*1.5,v:.3,w:'triangle',mus:1})}if(on)hiss(.05,beat%2?5000:180,beat%2?.25:.9,{at:a,k:beat%2?'highpass':'lowpass',mus:1});musT+=sp}};
/* ---------- the page: save, size, hands */
const $=id=>document.getElementById(id),cv=$('c'),G2=cv.getContext('2d'),KEY='flop-works-save-1';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let calmFx=false;const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');if(RM){calmFx=RM.matches;RM.addEventListener&&RM.addEventListener('change',e=>{calmFx=e.matches})}
/* a save is checked piece by piece: anything odd falls back to a fresh start for that piece only */
const isO=o=>o&&typeof o==='object'&&!Array.isArray(o),num=(v,d=0,m=1e9)=>typeof v==='number'&&isFinite(v)?clamp(v,0,m):d;
for(const t of[ITEMS,DOLLS,PAPER])Object.setPrototypeOf(t,null); /* so a damaged save naming 'constructor' finds nothing */
const mend=r=>{const m=freshMeta();if(!isO(r)||r.v!==1)return m;const flags=(o,ok)=>{const q=Object.create(null);if(isO(o))for(const k in o)if(o[k]&&ok(k))q[k]=1;return q};
 for(const k of['btn','since','shows','flips','high','pats','coms','evN'])m[k]=num(r[k]);m.since=Math.min(m.since,PARCEL.max);m.act=Math.round(num(r.act,0,5));m.fin=r.fin?1:0;m.finSeen=r.finSeen?1:0;m.tut=num(r.tut,0,9);m.mute=r.mute?1:0;
 m.own={...m.own,...flags(r.own,k=>!!ITEMS[k])};m.done=flags(r.done,k=>ORDERS.some(o=>o.id===k));m.papers=flags(r.papers,k=>!!PAPER[k]);m.paper={};if(isO(r.paper))for(const k in r.paper)if(roomOf(k)&&m.papers[r.paper[k]])m.paper[k]=r.paper[k];m.later={};if(isO(r.later))for(const o of ORDERS)if(r.later[o.id])m.later[o.id]=num(r.later[o.id]);m.tricks=flags(r.tricks,k=>TRICKS.some(o=>o.id===k));m.hats=flags(r.hats,k=>HATS.some(h=>h[0]===k));m.met={...m.met,...flags(r.met,k=>!!DOLLS[k])};m.seen=flags(r.seen,k=>true);m.news=flags(r.news,k=>true);m.open={...m.open,...flags(r.open,k=>!!roomOf(k))};
 for(const R of ROOMS)if(m.open[R.id])for(const k of R.give)m.own[k]=1;
 for(const k in m.met){const q=isO(r.dolls)&&isO(r.dolls[k])?r.dolls[k]:{},by={};if(isO(q.by))for(const i in q.by)if(ITEMS[i])by[i]=num(q.by[i]);m.dolls[k]={fl:num(q.fl),best:num(q.best),by,pats:num(q.pats),love:num(q.love),hat:m.hats[q.hat]?q.hat:'',last:ITEMS[q.last]?q.last:''}}
 const lays=o=>{const q={};if(isO(o))for(const R of ROOMS)if(Array.isArray(o[R.id]))q[R.id]=o[R.id].filter(i=>Array.isArray(i)&&ITEMS[i[0]]&&m.own[i[0]]&&isFinite(i[1])&&isFinite(i[2])).slice(0,LIMIT).map(i=>[i[0],clamp(+i[1],10,RW-10),clamp(+i[2],0,RH),i[3]<0?-1:1]);for(const k in q)if(!q[k].length&&o[k].length)delete q[k];return q};m.lay=lays(r.lay);m.alt=lays(r.alt);
 if(Array.isArray(r.crew)){const c=[...new Set(r.crew.filter(k=>DOLLS[k]&&m.met[k]))].slice(0,CREW);if(c.length)m.crew=c}if(isO(r.best))for(const R of ROOMS)m.best[R.id]=num(r.best[R.id],0,30);if(roomOf(r.room)&&m.open[r.room])m.room=r.room;m.altOn={};if(isO(r.altOn))for(const R of ROOMS)if(r.altOn[R.id]&&m.alt[R.id])m.altOn[R.id]=1;if(Array.isArray(r.sigs))m.sigs=r.sigs.filter(q=>typeof q==='string').slice(-8);
 if(isO(r.com)&&COMS.some(c=>c.id===r.com.id)&&roomOf(r.com.room)&&m.open[r.com.room])m.com={id:r.com.id,n:num(r.com.n,2,20),room:r.com.room,b:num(r.com.b,50,9999)};return m};
let s=null,loaded=null;try{loaded=JSON.parse(localStorage.getItem(KEY))}catch(e){loaded=null}
const start=mend(loaded);if(!('tut'in start))start.tut=0;muted=!!start.mute;
const save=()=>{if(!s)return;try{const m=s.m;m.mute=muted?1:0;localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}};
s=newWorld(start,(Math.random()*1e9)|0);let inAct=null; /* the crew the player chose, kept while an act uses its own */

let VW=390,VH=844,TI=0,BI=0,CW=390,CX=0,K=1,RX=0,RY=0,DPR=1,JX=0,JY=0,JS=1,JW=50,wide=false,BACK=null,qual=2,ordY=0,trayY=0;
const px=(e,k,v)=>{e.style[k]=Math.round(v*100)/100+'px'};
const size=()=>{VW=Math.max(280,Page.innerWidth);VH=Math.max(360,Page.innerHeight);const cs=getComputedStyle($('probe'));TI=parseFloat(cs.paddingTop)||0;BI=parseFloat(cs.paddingBottom)||0;wide=VW>700||VW>VH;const guard=wide?18:46,j0=64,fix=TI+BI+guard+j0+48+74,av=VH-fix;
 K=Math.min(wide?9:(VW-6)/(RW+20),Math.max(120,av)/(RH+34));CW=wide?clamp(K*(RW+26),390,Math.min(VW,760)):VW;CX=(VW-CW)/2;const spare=Math.max(0,av-K*(RH+34)),jh=j0+Math.min(54,spare*.5);JW=Math.min(66,(CW-104-100)/3);JS=Math.min((jh-5)/61,JW/42);JX=CX+(104+CW-100)/2;JY=TI+4;ordY=TI+4+jh;RY=ordY+48+K*11;RX=CX+(CW-K*RW)/2;trayY=RY+K*(RH+26)+7;
 const want=Math.min(window.devicePixelRatio||1,qual);DPR=want;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);const np=Math.min(3,K*DPR);if(Math.abs(np-PX)>.02){PX=np;for(const k in SPR)delete SPR[k]}
 const U=(id,x,y,w,h)=>{const e=$(id);px(e,'left',x);px(e,'top',y);if(w)px(e,'width',w);if(h)px(e,'height',h)};U('purse',CX+7,TI+4);U('snd',CX+CW-51,TI+4);U('hlp',CX+CW-99,TI+4);U('ord',CX+8,ordY,CW-16,42);U('insp',CX+7,TI+4,CW-14,jh+42);U('tray',CX+8,trayY,CW-16);U('tip',CX,RY+K*(fin?232:66),CW);U('news',CX+10,RY+8,CW-20);U('shelf',CX+6,trayY-3,CW-12,76);
 U('sheet',CX+8,TI+8,CW-16,size.h=VH-TI-BI-guard-14);const c=$('card');px(c,'left',CX+16);px(c,'width',CW-32);c.style.maxHeight=(VH-TI-BI-guard-20)+'px';centre();if(sheetOn)fitPages();BACK=null};
const centre=()=>{const c=$('card');if(c.hidden)return;c.className='';for(const k of['t1','t2'])if(c.scrollHeight>c.clientHeight+1)c.className=k;const h=c.offsetHeight,lo=VH-BI-(wide?10:46);px(c,'top',Math.max(TI+8,(TI+lo)/2-h/2))};
const backdrop=()=>{const o=g,c=canvas(VW*DPR,VH*DPR);g=c.getContext('2d');g.scale(DPR,DPR);g.fillStyle='#23474d';g.fillRect(0,0,VW,VH);const q=54,CO=['#285158','#2d5a60','#234a51','#31636a'];for(let y=0,r=0;y<VH;y+=q,r++)for(let x=(VW/2)%q-q,c2=0;x<VW;x+=q,c2++){g.fillStyle=CO[(r*3+c2*5+(r*c2)%3)%4];g.fillRect(x,y,q,q);path(x+4,y+4,q-8,q-8,4);thread('rgba(255,255,255,.13)',1.2)}
 /* under the floor: pipes, spools and somebody small */
 const y0=RY+K*(RH+26);if(!wide){g.fillStyle='rgba(30,14,24,.5)';g.fillRect(CX,y0,CW,VH-y0)};const y1=trayY+74;if(VH-y1>60)at(CX,y1,0,1,()=>{line([[0,16],[CW*.3,16],[CW*.3,50],[CW*.72,50],[CW*.72,22],[CW,22]],'#1b373c',13);line([[0,14],[CW*.3,14],[CW*.3,48],[CW*.72,48],[CW*.72,20],[CW,20]],'#3f767c',7);at(CW*.5,37,0,1,()=>{FR(-24,-27,48,7,3,C.tan,{st:0});FR(-17,-21,34,20,2,C.tom,{st:0});for(let i=0;i<5;i++)line([[-17,-18+i*4],[17,-17+i*4]],shade(C.tom,.25),1.3);FR(-24,-2,48,7,3,C.tan,{st:0})});at(CW*.16,34,0,1,()=>{FE(0,0,13,9,C.grey,{st:0});FC(11,-5,6.5,C.grey,{st:0});FC(8,-11,4,C.pink,{st:0});dot(14,-6,1.4,C.ink);curve([[-12,3],[-26,8],[-28,-4]],C.pink,2.4)})});
 if(wide){for(const sd of[-1,1]){const x=sd<0?CX/2:VW-CX/2;if(CX<150)continue;for(let i=0;i<3;i++){const y=130+i*VH*.29;at(x+Math.sin(i*2+sd)*26,y,sd*.06,1.5,()=>{if((i+(sd>0?1:0))%3===0){FR(-36,-50,72,10,4,C.tan,{st:0});FR(-26,-42,52,62,4,[C.tom,C.must,C.lil][i],{st:0});for(let q=0;q<11;q++)line([[-26,-38+q*5.4],[26,-36+q*5.4]],'rgba(255,255,255,.22)',1.6);FR(-36,16,72,10,4,C.tan,{st:0})}else if((i+(sd>0?1:0))%3===1){button(0,0,34,C.teal);button(38,30,18,C.must)}else{FE(0,0,44,34,C.tom,{in:5});for(const q of[-.6,0,.6])curve([[q*40,-30],[q*66,0],[q*40,30]],'rgba(255,255,255,.4)',2);FC(0,-34,8,C.moss,{st:0})}})}}
  }
 g=o;return c};
const toRoom=e=>({x:(e.clientX-RX)/K,y:(e.clientY-RY)/K});

/* ---------- small effects. Sized to what happened */
let fx=[],pops=[],coins=[],cards=null,shake=0,purse=s.m.btn,clapT=0,flash=0;
const puff=(x,y,n,c,v=90,r=5)=>{if(calmFx)n=Math.ceil(n/3);for(let i=0;i<n&&fx.length<170;i++){const a=Math.random()*TAU,q=v*(.3+Math.random());fx.push({k:'p',x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.3,t:0,l:.35+Math.random()*.4,c:Array.isArray(c)?c[i%c.length]:c,r:r*(.5+Math.random()*.7),g:0})}};
const bits=(x,y,n,k,c,v=200,l=1.4)=>{if(calmFx)n=Math.ceil(n/4);for(let i=0;i<n&&fx.length<190;i++)fx.push({k,x,y,vx:(Math.random()-.5)*v*2,vy:-Math.random()*v*1.3-30,t:0,l:l*(.6+Math.random()*.7),c:c[i%c.length],r:3+Math.random()*3.4,g:k==='f'?90:k==='d'?900:380,a:Math.random()*6,w:(Math.random()-.5)*9})};
const ring=(x,y,r,c)=>fx.push({k:'r',x,y,vx:0,vy:0,t:0,l:.34,c,r,g:0});
const popw=(t,x,y,sz,c,l=1)=>{if(pops.length>7)pops.shift();pops.push({w:t,x:clamp(x,46,RW-46),y:clamp(y,26,RH-20),s:sz,c,t:0,l})};
const FLUFF=['#fffdf6','#f3eadb'],CONF=[C.tom,C.must,C.teal,C.pink,C.lil,C.cream];

/* ---------- words over the room */
let newsQ=[],newsN=0,tipT='',tipHold=0;
const news=(h,p,c='')=>{newsQ.push([h,p,c]);showNews()};
/* banners wait until the points have been read */
const showNews=()=>{if(cards)return;while(newsQ.length&&newsN<2){const[h,p,c]=newsQ.shift(),e=document.createElement('div');if(c)e.className=c;e.innerHTML='<strong>'+esc(h)+'</strong>'+esc(p||'');$('news').appendChild(e);newsN++;setTimeout(()=>{e.remove();newsN--;showNews()},2700)}};
const tip=t=>{if(t===tipT)return;tipT=t;$('tip').innerHTML=t?'<span>'+esc(t)+'</span>':''};
const tut=()=>{const m=s.m;if(sheetOn||cardOn||s.build||s.demo){tip('');return}if(tipHold>0)return;
 if(m.tut<9)tip(''); /* no words: a drawn hand shows what to do, see draw() */
 if(m.tut===1&&m.shows>=6)m.tut=2;
 if(m.tut===2&&m.shows>=4&&!s.dolls.some(d=>d.seam>0))m.tut=3;if(m.tut===3&&(m.done.s3||m.shows>14))m.tut=4};
const nextOrder=()=>board(s);
const comText=c=>COMS.find(q=>q.id===c.id).t(c.n);
let ordKey='';
/* a first visit starts with the room alone. The board comes after the first show, the buttons after the second */
const hud=()=>{const n=s.m.shows;$('ui').className=n<1?'n0':n<2?'n1':''};
const strip=(force)=>{const m=s.m;hud();let t,b='',c='';if(s.demo){const A=ACTS[s.demo.act];t='Act '+(s.demo.act+1)+': '+A.t;b=s.demo.won?'Done':A.lever?'':A.pts?s.demo.pts+'/'+A.pts:s.demo.left+' left'}
 else{const L=nextOrder(),o=L[0];if(o){t=o.t;b='<i class="stp"></i>'.repeat(o.st)}else if(newRooms())t='A new room is open. Have a look';else if(m.com)t=(m.com.room===s.R.id?'':roomOf(m.com.room).n+': ')+comText(m.com),b='<i class="bt"></i>'+m.com.b;else if(m.fin)t='Room finished. Ask for a job in Orders';else t=actNext()?'The town is waiting. Start act '+(m.act+1):'All orders done here. Try another room'}
 const k=t+b;if(k!==ordKey||force){ordKey=k;$('ord').innerHTML='<span>'+esc(t)+'</span><b>'+b+'</b>'}
 const bad=(n,v)=>{const e=document.querySelector('[data-go="'+n+'"] i');e.hidden=!v;e.textContent=v};bad('rooms',newRooms());const buy=KINDS.filter(k=>!m.own[k]&&canSell(k)&&ITEMS[k].c<=m.btn).length;bad('build',buy);bad('crew',Object.keys(m.hats).filter(h=>!(m.news||{})[h]).length)};
const actNext=()=>s.R.id==='hall'&&!s.demo&&s.m.act<5&&!nextOrder().length;
const newRooms=()=>{const n=stamps(s.m);return ROOMS.filter(r=>!s.m.open[r.id]&&r.need<=n).length};
const canSell=k=>ROOMS.some(r=>s.m.open[r.id]&&r.sell.includes(k));

/* ---------- what happened in the rules, turned into sight and sound */
const WOW=['Hm.','Hm.','Fair.','Nice!','Lovely!','Splendid!','Magnificent!','FULL MARKS!'];
const events=()=>{for(const e of s.ev){switch(e.k){
 case'thud':{snd('thud',e.v,e.q);const y=Math.min(RH-3,e.y+18);if(e.v>330)puff(e.x,y,Math.min(9,e.v/90),FLUFF,70+e.v*.12,4.5);if(e.v>620&&!calmFx)shake=Math.min(5,e.v/190);if(e.v>560)ring(e.x,y,26,C.cream);break}
 case'spring':snd('spring');puff(e.x,e.y-14,6,[C.must,C.cream],130,4);ring(e.x,e.y-14,38,C.must);break;
 case'boing':snd('boing',e.v);if(e.v>240)puff(e.x,e.y-2,4,e.bed?FLUFF:[C.sky],80,4);break;
 case'feathers':bits(e.x,e.y,e.n,'f',FLUFF,120,2.2);snd('poof');break;case'slap':snd('slap');puff(e.x,e.y,7,[C.must,C.cream],150,5);ring(e.x,e.y,30,C.cream);break;case'whup':snd('whup');break;
 case'splash':snd('splash',e.v);bits(e.x,e.y,Math.min(26,e.v/18),'d',['#8fd3e4','#d5f1f6'],190+e.v*.2,.9);break;case'geyser':snd('geyser');bits(e.x,e.y,24,'d',['#8fd3e4','#d5f1f6'],330,1);break;
 case'splat':snd('splat');bits(e.x,e.y,9,'d',e.jam?['#c2314a','#f08a98']:['#f7d154','#fff0a8'],150,.7);break;case'cannon':snd('cannon');puff(e.x,e.y,6,FLUFF,110,6);break;
 case'pop':snd('pop');puff(e.x,e.y,8,['#e8b98a',C.cream],120,5);break;case'clank':snd('clank');ring(e.x,e.y,22,C.grey);break;case'suds':snd('whup');bits(e.x,e.y,12,'b',['#fff'],80,1.5);break;
 case'corn':snd('corn');puff(e.x,e.y,6,FLUFF,120,6);break;case'poof':snd('poof');puff(e.x,e.y,7,[C.pink,C.cream],140,5);break;case'stack':snd('stack');puff(e.x,e.y+50,6,FLUFF,70,5);break;
 case'pepper':snd('pepper');puff(e.x,e.y,14,['#8d8178','#b9b4ad'],90,8);break;case'achoo':snd('achoo',e.d.id);bits(e.d.p[0].x,e.d.p[0].y,8,'d',['#d5f1f6'],160,.5);popw('ACHOO!',e.d.cx,e.d.cy-60,20,C.cream);break;
 case'spray':fx.length<150&&fx.push({k:'b',x:e.x,y:e.y,vx:-Math.sin(e.a)*170+(Math.random()-.5)*70,vy:Math.cos(e.a)*170+(Math.random()-.5)*70,t:0,l:.5,c:Math.random()<.5?'#d8f0c4':'#fff',r:3+Math.random()*4,g:0,a:0,w:0});break;
 case'popb':snd('pop');puff(e.x,e.y,6,[[C.tom,C.must,C.teal][e.h]],130,4);break;case'popbub':snd('plop');bits(e.x,e.y,12,'b',['#fff'],110,.6);ring(e.x,e.y,e.r,'#fff');break;case'gulp':snd('plop');break;
 case'cuckoo':snd('cuckoo');popw('CUCKOO',e.x,e.y-44,15,C.cream,.7);break;case'door':snd('door');puff(e.x,e.y,8,[C.lil,'#fff'],100,5);break;case'slurp':snd('slurp');break;case'plop':snd('plop');puff(e.x,e.y,7,[C.must,C.cream],130,5);break;
 case'grav':snd('grav',e.v);popw(e.v===2?'UP IS DOWN':e.v===1?'LIGHT AS LINT':'DOWN IS DOWN',200,150,22,C.must,1.1);break;case'pour':snd('pour');break;case'grow':snd('grow',e.big);puff(e.x,e.y,12,[C.pink,C.sky,C.cream],150,7);break;
 case'flip':if(s.m.tut===3&&s.tuck)s.m.tut=4;snd('flip',e.n);popw(e.n===1?'1 flip':e.n+' flips',e.d.cx,e.d.cy-58,15+Math.min(15,e.n*2.6),e.n>=3?C.must:C.cream,.75);break;
 case'link':snd('link',e.n);if(e.n>1)popw('x'+e.n,e.x+20,e.y-44,14+Math.min(14,e.n*2.5),C.pink,.7);break;
 case'stick':snd('stick');popw('Two feet!',e.d.cx,e.d.cy-62,20,'#bff0b4',1);ring(e.d.cx,RH-4,40,'#bff0b4');break;
 case'throw':if(e.v>330){snd('whee',e.d.id,e.v);if(Math.random()<.4&&!e.d.say)say(s,e.d,pick(s,LINES.throwx),1.1)}else snd('whup');if(s.m.tut===1&&e.v>200)s.m.tut=2;break;
 case'catch':snd('squeak',e.d.id);popw('Got it!',e.d.cx,e.d.cy-60,16,C.cream,.7);break;case'letgo':snd('click');break;case'rip':snd('rip');bits(e.d.cx,e.d.cy,7,'f',FLUFF,110,1.6);break;
 case'stitch':snd('stitch');break;case'mend':snd('mend');popw('+'+e.b,e.d.cx+18,e.d.cy-50,16,C.must,.8);for(let i=0;i<4;i++)fx.push({k:'h',x:e.d.cx+(i-1.5)*12,y:e.d.cy-20,vx:(i-1.5)*16,vy:-60,t:0,l:.9,c:C.tom,r:12,g:0,a:0,w:0});break;case'pat':snd('squeak',e.d.id);break;
 case'love':if(e.up){news((e.d.D.n)+': '+['','friend','good friend','best friend'][e.up],'Shows with '+e.d.D.n+' pay '+e.up*10+'% more');snd('fanfare')}else fx.push({k:'h',x:e.d.cx,y:e.d.p[0].y-24,vx:0,vy:-36,t:0,l:1,c:C.tom,r:15,g:0,a:0,w:0});break;
 case'say':voice(e.d.id,Math.min(6,1+Math.round(e.w.length/7)));break;case'step':break;case'opened':break;
 case'judge':score(e);break;case'zzz':break;
 case'order':news('Order done: '+'★'.repeat(e.o.st),e.o.t+'  +'+e.o.b,'o');snd('order');bits(200,60,e.o.st*12,'c',CONF,190,1.6);coinFly(e.o.b);$('ord').classList.add('done');setTimeout(()=>{$('ord').classList.remove('done');strip()},700);save();break;
 case'trick':news(e.t.n,'New page in the flop book  +'+e.b,'t');snd('trick');save();break;
 case'unlock':news('New room: '+e.r.n,e.r.rule);snd('fanfare',1);strip();break;
 case'parcel':snd('coo');if(!s.m.news)s.m.news={};if(!s.m.news.parcel){s.m.news.parcel=1}break;
 case'hat':if(e.h){news(e.h.n,'A new hat. Find it under Crew','t');bits(e.x,e.y,16,'c',CONF,170,1.4);snd('trick')}else{news('Buttons in a box','+'+e.b);snd('buy');coinFly(e.b)}save();break;
 case'pigeon':snd('coo');bits(e.x,e.y,9,'f',['#c9ced9'],130,1.6);popw('+'+e.b,e.x,e.y,20,C.must,1);coinFly(e.b);break;
 case'event':news(...eventText(e.e));snd(e.k==='dark'?'slow':'coo');break;case'evdone':news('Miss Plumb nods','That was '+(s.evt?s.evt.w:'just right')+'. +'+e.b);snd('fanfare');coinFly(e.b);break;case'evend':break;
 case'woke':snd('woke');popw('WHO IS THAT?',250,300,20,C.cream,1.6);if(!calmFx)shake=4;break;case'asleep':snd('snore');break;
 case'lever':snd('crank');if(!calmFx)shake=3;break;case'act':actQ=null;snd('fanfare');strip(1);break;
 case'actgo':news(e.left===1?'One go left':e.left+' goes left',ACTS[s.demo.act].pts?e.pts+' points so far':'The crowd leans in');break;case'again':news('The crowd wants to see it again','All goes are back. Take your time');snd('clap',20);break;
 case'actwon':snd('fanfare',1);snd('clap',44);clapT=3;bits(200,80,50,'c',CONF,260,2.4);save();actQ={t:1.7,a:e.a,b:e.b};break;
 case'comdone':news('Job done','+'+e.b,'o');snd('order');coinFly(e.b);strip();save();break;
 case'wriggle':snd('squeak',e.d.id);break;case'hopout':snd('plop');bits(e.x,e.y,8,'d',['#8fd3e4'],170,.7);break;case'nan':break;
 default:if(SND[e.k])snd(e.k)}}s.ev.length=0};
let actQ=null;
const eventText=e=>e.k==='pigeon'?['A pigeon!','It is carrying buttons. Tap it, or hit it with somebody']:e.k==='dark'?['The lights went out','Shows in the dark pay half as much again']:e.k==='insp'?['Miss Plumb, inspector','She would like to see '+e.w]:e.k==='kids'?['A school class looks in','For 3 shows they add '+['Madame Pompom’s','the Professor’s','Dot’s'][e.j]+' marks again']:e.k==='leak'?['The roof is leaking','Mind the puddle. Or do not']:['A gold button',e.d.D.n+' found it. Their shows pay double for a bit'];
const coinFly=n=>{const c=Math.min(9,2+Math.floor(n/12));for(let i=0;i<c;i++)coins.push({x:RX+K*200+(Math.random()-.5)*90,y:RY+K*100+(Math.random()-.5)*50,t:-i*.05})};
const score=e=>{cards={t:0,v:[e.a,e.b,e.c],sum:e.sum,pay:e.pay,why:e.why,best:e.best,n:0};if(s.m.tut===0)s.m.tut=1;const S=e.S;if(S.woke)cards.why=['He woke up',...e.why];saveIn=.5;strip()};
let saveIn=5;
/* the cards go up one, two, three; then the sum. Small sums are quiet */
const cardsStep=dt=>{const c=cards;if(!c){if(newsQ.length)showNews();return}c.t+=dt;if(newsQ.length&&c.t>1.9&&c.t<2.5)c.t=2.5;while(c.n<3&&c.t>c.n*.17+.02){snd('card',c.v[c.n],c.n);c.n++}if(c.n===3&&c.t>.6){c.n=4;c.y=newsN?62+newsN*62/K:62;const q=c.sum;snd('pay',q);coinFly(c.pay);if(q>=12){snd('clap',q>=24?46:q>=18?26:10);clapT=q>=24?2.4:1}if(q>=20){snd('ooh');bits(200,50,(q-16)*4,'c',CONF,160+q*5,1.8)}if(q>=27){snd('fanfare',1);if(!calmFx)flash=.5}if(c.best)news('Best show in this room','A new record: '+Math.min(30,c.sum)+' points')}if(c.t>2.9)cards=null};

/* ---------- hands on the room */
/* A swipe up or down is never the game's: the moment one shows, whatever was held is let go and the touch is forgotten. A mouse has the wheel for that.
   Once a finger has rested a moment it is holding something, and a thumb that drifts lets nothing go: from then on only pointercancel says it was a swipe */
const SLOP=8,RESTED=250,sideways=(q,e)=>{if(q.c)return true;const dx=Math.abs(e.clientX-q.x),dy=Math.abs(e.clientY-q.y);if(Math.max(dx,dy)<SLOP)return null;if(e.pointerType!=='mouse'&&dx*.95<=dy)return performance.now()-q.t<RESTED?false:dx>=SLOP?(q.c=1,true):null;q.c=1;return true};
const ptr=new Map();let pressed=false,tuckId=null,grabId=null,look=null,lastXY=null;
const chand=(p)=>s.R.chand&&hyp(p.x-200,p.y-34)<46,LEV={x:372,y:404},levHit=p=>s.demo&&ACTS[s.demo.act].lever&&hyp(p.x-LEV.x,p.y-LEV.y)<46;
const down=e=>{if(e.button>0||sheetOn||cardOn||fin)return;wake();e.preventDefault();const p=toRoom(e);lastXY=p;try{cv.setPointerCapture(e.pointerId)}catch(q){}
 if(s.build){buildDown(e,p);return}
 if(p.y<-20/K&&e.clientY<ordY&&Math.abs(e.clientX-JX)<JW*1.6){const j=clamp(Math.round((e.clientX-JX)/JW)+1,0,2);tip(['Madame Pompom marks flips. All of them, added up','The Professor marks the highest fall','Dot counts how many things and people join in'][j]);tipHold=3;snd('squeak',['pompom','prof','dot'][j]);return}
 const T={t:performance.now(),x:e.clientX,y:e.clientY},f=()=>hit(e,p,T);
 /* a finger on something waits a tenth of a second, or until it lifts or slides, so that a swipe up or down sets nothing off. Catching somebody in the air, and tucking, are at once */
 const q=dollAt(s,p.x,p.y,15);if(e.pointerType==='mouse'||q&&q.d.air>.1||!(q||itemAt(s,p.x,p.y,6)||special(p)||!pressed&&!s.m.shows)){f();return}
 T.k='p';T.f=f;ptr.set(e.pointerId,T)};
const landing=()=>{for(const[id,q]of ptr)if(q.k==='p'&&performance.now()-q.t>=100)land(id,q)};
const special=p=>s.parcel&&hyp(p.x-s.parcel.x,p.y-s.parcel.y)<34||s.evt&&s.evt.k==='pigeon'&&hyp(p.x-s.evt.x,p.y-s.evt.y)<34||levHit(p)||chand(p)||s.dolls.some(d=>d.bals.some(b=>hyp(p.x-b.x,p.y-b.y)<19))||s.bubs.some(b=>hyp(p.x-b.x,p.y-b.y)<b.r+4);
const land=(id,q)=>{ptr.delete(id);q.f()};
const hit=(e,p,T)=>{pressed=true;s.calm=0;
 if(s.parcel&&hyp(p.x-s.parcel.x,p.y-s.parcel.y)<34){openParcel(s);tipHold=0;return}
 if(s.evt&&s.evt.k==='pigeon'&&hyp(p.x-s.evt.x,p.y-s.evt.y)<34){popPigeon(s);return}
 if(levHit(p)){pullLever(s);return}if(chand(p)){flipRoom(s);return}
 for(const d of s.dolls)for(let k=d.bals.length;k--;){const b=d.bals[k];if(hyp(p.x-b.x,p.y-b.y)<19){b.t=0;return}}
 for(const b of s.bubs)if(hyp(p.x-b.x,p.y-b.y)<b.r+4){popBub(s,b);return}
 const q=dollAt(s,p.x,p.y,15),it=itemAt(s,p.x,p.y,6);
 if(s.m.tut===0&&!s.m.shows&&!s.show){const b=s.items.find(i=>i.k==='boing');if(b&&(!(q&&q.l<2)||hyp(p.x-b.x,(p.y-b.y+10)*1.6)<60)){tapItem(s,b);return}}
 if(q&&(q.l<3||!it)){if(!grabId){const gq=grab(s,p.x,p.y);if(gq){grabId=e.pointerId;ptr.set(e.pointerId,{k:'g',t:T.t,x:T.x,y:T.y,far:0,d:q.d});snd('squeak',q.d.id);return}}}
 if(it){tapItem(s,it);return}
 if(!grabId){const gq=grab(s,p.x,p.y);if(gq){grabId=e.pointerId;ptr.set(e.pointerId,{k:'g',t:T.t,x:T.x,y:T.y,far:0,d:gq.d||null});return}}
 if(p.y>-10&&p.y<RH+30){s.tuck=true;tuckId=e.pointerId;s.hands=s.t;ptr.set(e.pointerId,{k:'t',t:T.t,x:T.x,y:T.y})}};
const move=e=>{const p=toRoom(e);lastXY=p;if(s.build){buildMove(e,p);return}let q=ptr.get(e.pointerId);if(!q)return;const w=sideways(q,e);if(w===false){cancel(e);return}if(q.k==='p'){if(!w)return;land(e.pointerId,q);q=ptr.get(e.pointerId);if(!q)return;q.c=1}if(q.k==='g'&&w){q.far=Math.max(q.far,hyp(e.clientX-q.x,e.clientY-q.y));moveGrab(s,p.x)}};
const cancel=e=>{if(s.build){buildCancel(e);return}const q=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(tuckId===e.pointerId){s.tuck=false;tuckId=null}if(q&&q.k==='g'){grabId=null;letGo(s)}};
const up=e=>{if(s.build){buildUp(e);return}let q=ptr.get(e.pointerId);if(q&&q.k==='p'){land(e.pointerId,q);q=ptr.get(e.pointerId)}ptr.delete(e.pointerId);if(tuckId===e.pointerId){s.tuck=false;tuckId=null}if(!q||q.k!=='g')return;grabId=null;const quick=performance.now()-q.t<260&&q.far<10;if(quick&&q.d&&s.grab){const d=q.d,air=d.air>.1;s.grab=null;d.held=false;if(!air&&d.mode==='limp'&&d.ground>.02&&!d.hang&&Math.abs(d.ang)<.5&&!d.seam){d.mode='rise';d.rt=.5;d.r0=d.leg*.85}pat(s,d);if(s.m.tut===2&&d.patched)s.m.tut=3}else release(s)};
const letAll=()=>{letGo(s);s.tuck=false;tuckId=grabId=null;ptr.clear()};
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',cancel);cv.addEventListener('lostpointercapture',e=>{if(ptr.has(e.pointerId))cancel(e)});
const allUp=()=>{s.hands=s.t;for(const d of s.dolls){if(d.hang)drop(s,d);d.bals=[];if(d.bub>0){const b=s.bubs.find(q=>q.d===d);b&&popBub(s,b)}d.out=0;if(d.mode==='limp')d.still=Math.max(d.still,.36);if(d.mode==='up'){d.pose='cheer';d.pt=.8}}s.balls=s.balls.filter(b=>b.k==='pom');s.pud=[];for(const i of s.items)if(i.k==='books'){s.crates=s.crates.filter(c=>!i.mine.includes(c));ITEMS.books.init(i,s)}snd('stack')};
const onKey=(e,dn)=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='Escape'&&dn){if(sheetOn)closeSheet();else if(s.build)buildEnd();return}if(sheetOn&&dn&&(k==='ArrowRight'||k==='ArrowLeft')){pageBy(k==='ArrowRight'?1:-1);return}if(sheetOn||cardOn||fin)return;if(k===' '){if(e.target&&e.target.tagName==='BUTTON')return;e.preventDefault();wake();if(dn&&!e.repeat){pressed=true;s.calm=0;if(!s.m.shows&&s.m.tut===0&&!s.show){const b=s.items.find(i=>i.k==='boing');b&&tapItem(s,b);return}s.tuck=true;s.hands=s.t}else if(!dn)s.tuck=false;return}if(!dn||e.repeat)return;wake();const L=k.toLowerCase();if(k>='1'&&k<='8'&&!s.build){const i=[...s.items].sort((a,b)=>a.x-b.x)[+k-1];if(i){s.calm=0;pressed=true;tapItem(s,i)}}else if(L==='b')s.build?buildEnd():go('build');else if(L==='r')go('rooms');else if(L==='o')go('orders');else if(L==='c')go('crew');else if(L==='u')go('tidy');else if(L==='m')mute()};
/* a clicked button lets go of the keyboard, or the next Space would press it again */
addEventListener('click',e=>{const b=e.detail&&e.target&&e.target.closest&&e.target.closest('button');if(b)b.blur()});
const kd=e=>onKey(e,true),ku=e=>onKey(e,false);addEventListener('keydown',kd);addEventListener('keyup',ku);
/* ---------- panels */
let sheetOn='',cardOn=false,tab='orders';
const S0={seed:5,t:0,g:1,gy:G0,dolls:[],show:null,ev:[],evt:null,look:null};
const paint=(c,w,h,f)=>{const k=Math.min(2,window.devicePixelRatio||1);c.width=w*k;c.height=h*k;c.style.width=w+'px';c.style.height=h+'px';const o=g,p=PX;g=c.getContext('2d');g.scale(k,k);try{f()}finally{g=o;PX=p}};
const paintItem=(c,k,w,h)=>paint(c,w,h,()=>{const B=ARTBOX(k),q=k==='pipe'?[-34,-4,62,236]:k==='glove'?[-24,-78,46,6]:k==='tickle'?[-46,-88,46,6]:k==='tramp'?[-60,-44,60,8]:B,z=Math.min(w/(q[2]-q[0]),h/(q[3]-q[1]));at(w/2-(q[0]+q[2])/2*z,h/2-(q[1]+q[3])/2*z,0,z,()=>{const i={k,x:0,y:0,f:1,t:1.3,sq:0,a:.5,mine:[]},A=ART[k];if(k==='pom')at(0,0,0,1.0,()=>{FR(-16,0,32,8,3,C.brown);line([[0,8],[0,26]],C.lil,3);for(let q=0;q<30;q++){const u=q*2.4,r=5+q*7%16;FC(Math.cos(u)*r,46+Math.sin(u)*r,7,[C.pink,C.tom,'#f6bdb6'][q%3],{st:0,sh:0})}});else{A.b&&A.b(i);A.d&&A.d(i);A.f&&A.f(i);if(k!=='fan')A.e&&A.e(i)}if(k==='seesaw')at(0,-31,-.16,1,()=>FR(-74,-4,148,8,3,C.must));if(k==='books')for(let q=0;q<3;q++)FR(-21+q*3,-38-q*36,42-q*4,36,4,[C.teal,C.must,C.tom][q])})});
const paintDoll=(c,id,w,h,pose)=>paint(c,w,h,()=>{const d=makeDoll(S0,id,0,0);d.mem=s.m.dolls[id];d.pose=pose||'cheer';d.pt=1;const D=d.D,z=Math.min((h-10)/(d.leg+D.tl+D.hr*2.7),(w-6)/(D.br*2+30));const A=D.au+D.al;if(pose!=='idle'){for(const[a,b,q]of[[1,5,6],[2,7,8]]){const o=a===1?-1:1;d.p[b].x=d.p[a].x+o*D.au*.8;d.p[b].y=d.p[a].y-D.au*.2;d.p[q].x=d.p[a].x+o*A*.62;d.p[q].y=d.p[a].y-A*.72}}at(w/2,h-6,0,z,()=>{const o=PX;PX=z*2;const keep=SPR[id];delete SPR[id];drawDoll(S0,d,.4);if(keep)SPR[id]=keep;else delete SPR[id];PX=o})});
const paintHat=(c,id)=>paint(c,58,46,()=>at(29,48,0,.98,()=>{HATART[id](16)}));
const paintRoom=(c,R)=>paint(c,170,120,()=>{const o=PX,keep={};for(const k in SPR){if(k.startsWith('room')||SPR[k])keep[k]=SPR[k];delete SPR[k]}PX=1;const z=170/400;g.scale(z,z);g.translate(0,-(RH-282));put2(roomArt(R));const L=s.m.lay[R.id]||R.house;for(const[k,x,y,f]of L){if(!ITEMS[k])continue;const i={k,x,y,f,t:1,sq:0,a:.4,mine:[]};drawBack(s,i);if(k==='seesaw')at(x,y-31,-.15,1,()=>FR(-74,-4,148,8,3,C.must));if(k==='books')for(let q=0;q<3;q++)FR(x-21,y-38-q*37,42,36,4,[C.teal,C.must,C.tom][q]);if(k!=='jelly'||1)drawFront(s,i)}for(const k in SPR)delete SPR[k];Object.assign(SPR,keep);PX=o});
const fillPics=root=>{root.querySelectorAll('canvas[data-i]').forEach(c=>paintItem(c,c.dataset.i,+c.dataset.w||56,+c.dataset.h||46));root.querySelectorAll('canvas[data-d]').forEach(c=>paintDoll(c,c.dataset.d,+c.dataset.w||78,+c.dataset.h||100,c.dataset.p));root.querySelectorAll('canvas[data-hat]').forEach(c=>paintHat(c,c.dataset.hat));root.querySelectorAll('canvas[data-wall]').forEach(c=>paintWall(c,c.dataset.wall));root.querySelectorAll('canvas[data-r]').forEach(c=>paintRoom(c,roomOf(c.dataset.r)))};
const BT='<i class="bt"></i>',ST='<i class="stp"></i>',STO='<i class="stp off"></i>';
const act=(root,f)=>root.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{if(performance.now()-turned<350)return;wake();f(b.dataset.a,b.dataset.v,b)}));
/* lists have pages, turned with the arrows or a stroke sideways: nothing in this game scrolls up or down */
let pg=0,pgs=1,turned=-1e9;
const showPage=()=>{const e=$('sheet');for(const q of e.querySelectorAll('main>*'))q.style.display=+q.dataset.p===pg?'':'none';const n=e.querySelector('.pg');n.hidden=pgs<2;n.querySelector('b').textContent=(pg+1)+'/'+pgs;n.firstChild.disabled=!pg;n.lastChild.disabled=pg>=pgs-1};
const fitPages=()=>{const E=$('sheet');size.h&&px(E,'height',size.h);const M=E.querySelector('main'),L=[...M.children],H=M.clientHeight-18;for(const q of L)q.style.display='';const R=L.map(q=>[q.offsetTop,q.offsetTop+q.offsetHeight]);let p=0,a=0;for(let i=0;i<L.length;i++){if(R[i][1]-R[a][0]>H&&i>a){if(L[i-1].className==='h'&&i-1>a)i--;p++;a=i}L[i].dataset.p=p}let t=0;for(let i=0,b=0;i<L.length;i++){if(L[i].dataset.p!==L[b].dataset.p)b=i;t=Math.max(t,R[i][1]-R[b][0])}px(E,'height',Math.min(size.h,size.h-M.clientHeight+Math.max(t,150)+22));pgs=p+1;pg=clamp(pg,0,p);showPage()};
const pageBy=d=>{const n=clamp(pg+d,0,pgs-1);if(n===pg)return;pg=n;snd('ui');showPage()};
const rowsOf=M=>{for(const G of M.querySelectorAll('.rooms,.hats')){const n=G.className==='rooms'?2:Math.max(2,Math.floor((M.clientWidth-17)/89)),K=[...G.children];while(K.length){const r=document.createElement('div');r.className=G.className;r.style.gridTemplateColumns='repeat('+n+',1fr)';r.append(...K.splice(0,n));G.before(r)}G.remove()}};
{let a=null;const e=$('sheet');e.addEventListener('pointerdown',q=>{a=[q.clientX,q.clientY]});e.addEventListener('pointercancel',()=>{a=null});addEventListener('pointerup',q=>{if(!a||!sheetOn)return;const x=q.clientX-a[0],y=q.clientY-a[1];a=null;if(Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.2){turned=performance.now();pageBy(x<0?1:-1)}})}
const show=(title,html,f,tabs)=>{letAll();const e=$('sheet');const same=sheetOn===title+tab;e.innerHTML='<header><h2>'+title+'</h2><span class="pg"><button aria-label="Page before">‹</button><b></b><button aria-label="Next page">›</button></span><button class="x" aria-label="Close" data-a="close">✕</button></header>'+(tabs||'')+'<main>'+html+'</main>';e.hidden=false;sheetOn=title+tab;act(e,(a,v,b)=>a==='close'?closeSheet():f&&f(a,v,b));fillPics(e);if(!same)pg=0;const n=e.querySelector('.pg');n.firstChild.addEventListener('click',()=>pageBy(-1));n.lastChild.addEventListener('click',()=>pageBy(1));rowsOf(e.querySelector('main'));fitPages();tut()};
const closeSheet=()=>{snd('ui');$('sheet').hidden=true;$('sheet').innerHTML='';sheetOn='';strip();tut();save()};
const card=(html,btns)=>{letAll();const e=$('card');e.innerHTML=html+'<div class="btns">'+btns.map((b,i)=>'<button class="go '+(b[2]||'')+'" data-a="'+i+'">'+b[0]+'</button>').join('')+'</div>';e.hidden=false;cardOn=true;fillPics(e);act(e,a=>{e.hidden=true;e.innerHTML='';cardOn=false;snd('ui');btns[+a][1]&&btns[+a][1]();strip();tut()});centre();tut()};

const rooms=()=>{const m=s.m,n=stamps(m);show('Rooms','<p class="h">You have '+ST+' '+n+' stamp'+(n===1?'':'s')+'. Orders give stamps, stamps open rooms.</p><div class="rooms">'+ROOMS.map(R=>{const L=ORDERS.filter(o=>o.room===R.id),d=L.filter(o=>m.done[o.id]).length,ok=n>=R.need||m.open[R.id];return'<button class="room '+(ok?'':'lock ')+(s.R.id===R.id?'here':'')+'" data-a="'+(ok?'go':'no')+'" data-v="'+R.id+'"><canvas data-r="'+R.id+'"></canvas>'+(ok?'':'<em>'+R.need+' stamps</em>')+(ok&&!m.open[R.id]?'<i class="new">New</i>':'')+'<div><strong>'+R.n+'</strong>'+(m.open[R.id]&&L.length?d+' of '+L.length+' orders. Best '+(m.best[R.id]||0)+'/30':R.rule)+'</div></button>'}).join('')+'</div>',(a,v)=>{if(a==='no'){snd('no');return}closeSheet();goRoom(v)})};
const endAct=()=>{if(s.demo){s.demo=null;if(inAct){s.m.crew=inAct;inAct=null}}};
const goRoom=id=>{keepLay(s);s.kept=1;endAct();cards=null;fx=[];coins=[];pops=[];const r=arrive(s,id);if(!r)return;const R=roomOf(id);save();strip(1);if(r.first&&id!=='shop'){card('<h2>'+R.n+'</h2><p>'+R.rule+'</p>'+(r.doll?'<canvas class="who" data-d="'+r.doll+'" data-w="112" data-h="140"></canvas><p><b>'+DOLLS[r.doll].n+'</b> joins the crew.<br>'+DOLLS[r.doll].who+'</p>':'')+(r.got.length?'<p>Yours to keep:</p><div class="icons">'+r.got.map(k=>'<div><canvas data-i="'+k+'" data-w="88" data-h="64"></canvas><b>'+ITEMS[k].n+'</b></div>').join('')+'</div>':''),[['Let me in',id==='hall'?hallCard:null]]);snd('fanfare',1)}else if(id==='hall')hallCard();else popw(R.n,200,130,26,C.cream,1.4)};
const hallCard=()=>{const m=s.m,a=Math.min(4,m.act);card('<h2>The Grand Demonstration</h2><p>Five acts for the whole town. It uses everything you have learned. If the goes run out, the crowd just asks to see it again.</p>'+'<ol>'+ACTS.map((A,i)=>'<li class="'+(i<m.act?'ok':'')+'"><b>'+(i+1)+'. '+A.n+(i<m.act?' ✓':'')+'</b>'+(i===a?'<br>'+A.t:'')+'</li>').join('')+'</ol>',[[m.act>=5?'Play the last act again':'Start act '+(a+1),()=>beginAct(a)],['Just play in the hall',null,'c']])};
const beginAct=a=>{if(!inAct)inAct=[...s.m.crew];endWrap(()=>startDemo(s,a));strip(1);save();const A=ACTS[a];popw('Act '+(a+1),200,110,34,C.must,1.8);popw(A.n,200,148,22,C.cream,1.8);if(A.lever)card('<h2>'+A.n+'</h2><p>This one is yours. Press <b>Build</b> and set up at least 5 inventions, then stand your crew where it will hurt nobody and look wonderful.</p><p>Pull the big lever on the wall. It sets everything off, left to right. <b>5 different things and 3 people</b> must join in.</p>',[['Right then',null]])};
const endWrap=f=>{cards=null;fx=[];pops=[];f();if(ACTS[s.demo.act].own&&inAct){s.m.crew=[...inAct];if(s.m.crew.length<4)s.m.crew=Object.keys(s.m.met).slice(0,CREW);inAct=[...s.m.crew];crew(s)}else if(inAct)s.m.crew=[...inAct]};
const TABS=()=>'<div class="tabs">'+[['orders','Orders'],['book','Flop book'],['judges','Judges']].map(([k,n])=>'<button data-a="tab" data-v="'+k+'" class="'+(tab===k?'on':'')+'">'+n+'</button>').join('')+'</div>';
const orders=()=>{const m=s.m;let h='';
 if(tab==='orders'){if(m.fin){h+='<p class="h">Jobs from the town</p>';if(m.com)h+='<div class="row"><div><strong>'+comText(m.com)+'</strong><p>In: '+roomOf(m.com.room).n+'</p></div><b>'+BT+' '+m.com.b+'</b></div><button class="go c" data-a="job">Swap it for another</button>';else h+='<button class="go b" data-a="job" style="margin:0 0 10px">Ask for a job</button>';h+='<p class="h">Jobs done: '+m.coms+'</p>'}
  const row=(o,on)=>'<div class="row '+(m.done[o.id]?'ok':'')+'"><div><strong>'+esc(o.t)+'</strong><p>'+(m.done[o.id]?'Done':esc(o.h)+(o.nd&&!m.own[o.nd]?' <b>Needs: '+ITEMS[o.nd].n+', '+ITEMS[o.nd].c+' in Build.</b>':''))+'</p>'+(on&&nextAll.length>3?'<button class="later" data-a="later" data-v="'+o.id+'">Do this later</button>':'')+'</div><b>'+(m.done[o.id]?ST:STO).repeat(o.st)+'<br>'+BT+' '+o.b+'</b></div>';
  const mine=ORDERS.filter(o=>o.room===s.R.id),nextAll=mine.filter(o=>!m.done[o.id]);
  if(mine.length){const B=board(s);h+='<p class="h">On the board: '+roomOf(s.R.id).n+'</p>'+(B.length?B.map(o=>row(o,1)).join(''):'<div class="row ok"><div><strong>Everything here is done</strong></div></div>')+(nextAll.length>3?'<p class="h">'+(nextAll.length-3)+' more after these.</p>':'')}
  const ot=ROOMS.filter(r=>r.id!==s.R.id&&m.open[r.id]).map(r=>[r,ORDERS.filter(o=>o.room===r.id&&!m.done[o.id]).length]).filter(q=>q[1]);if(ot.length)h+='<p class="h">Still to do elsewhere</p>'+ot.map(([r,n])=>'<div class="row"><div><strong>'+r.n+'</strong></div><b>'+n+' left</b></div>').join('');
  const dn=mine.filter(o=>m.done[o.id]);if(dn.length)h+='<p class="h">Done here</p>'+dn.map(o=>row(o)).join('');
  const nx=ROOMS.find(r=>!m.open[r.id]);if(nx)h='<p class="h">Next: '+nx.n+', at '+nx.need+' stamps. You have '+stamps(m)+'.</p>'+h;}
 else if(tab==='book'){const n=TRICKS.filter(t=>m.tricks[t.id]).length;h='<p class="h">'+n+' of '+TRICKS.length+' found. Do one by accident and it still counts.</p>'+TRICKS.map(t=>'<div class="row '+(m.tricks[t.id]?'ok':'')+'"><div><strong>'+t.n+'</strong><p>'+t.h+'</p></div></div>').join('')}
 else{const row=(j,n,t,T,f)=>'<div class="row doll"><canvas data-d="'+j+'" data-w="78" data-h="100"></canvas><div><strong>'+n+'</strong><p>'+t+'</p><p>10 marks: '+f(T[8])+'. 7 marks: '+f(T[5])+'. 4 marks: '+f(T[2])+'.</p></div></div>';const L=hatOdds(m);h=row('pompom','Madame Pompom: spin','Flips by everybody, added up.',SPIN,v=>v+(v===1?' flip':' flips'))+row('prof','Professor Loft: high','The longest fall. After 1 second in the air, every second more counts as 0.7 m.',HIGH,v=>(v/100).toFixed(1)+' m')+row('dot','Dot: mess','Each different invention is 1. Each extra person is a half.',MESS,v=>v+'')+
  '<div class="row"><div><strong>Buttons</strong><p>The three marks, times what the room pays (here x'+s.R.pay+'). The same trick again within 8 shows pays less: x0.85, x0.65, x0.5, x0.4, then x0.3. Something new pays in full.</p></div></div><div class="row"><div><strong>Good to know</strong><p>Tap a loose seam to mend it: the next show pays x1.3. Land on both feet after about half a flip: x1.25. If nobody touches anything for 15 seconds, the judges nap and do not pay.</p></div></div><div class="row"><div><strong>Parcels</strong><p>A show with '+PARCEL.min+' points or more brings a parcel '+PARCEL.p*100+' times in 100, and always by the '+PARCEL.max+'th such show. '+(L.length?'Inside is a hat you do not have yet:</p><p>'+L.map(q=>esc(q.n)+' '+(q.p*100).toFixed(1)+'%').join(', ')+'.':'You have every hat, so there are buttons inside.')+'</p></div></div><div class="row"><div><strong>Who is playing?</strong><p>Just you. The judges, crowd and visitors are all part of the game.</p></div></div><div class="row"><div><strong>Your hands</strong><p>Hold somebody and they go up. Slide sideways to carry or swing them, then let go. Hold an empty spot while they fly and they spin.</p></div></div><div class="row"><div><strong>Keys on a laptop</strong><p>1 to 8: set off an invention, left to right. Space: tuck. B build, R rooms, O orders, C crew, U all up, M sound.</p></div></div>'}
 show('Orders',h,(a,v)=>{if(a==='tab'){tab=v;snd('ui');orders()}if(a==='later'){later(s,v);snd('ui');strip(1);save();orders()}if(a==='job'){newCom(s);snd('order');save();orders()}},TABS())};
let hatFor='';
const crewSheet=()=>{const m=s.m;m.news=m.news||{};if(hatFor){const L=HATS.filter(h=>m.hats[h[0]]);show('A hat for '+DOLLS[hatFor].n,'<button class="go b" data-a="back" style="margin:0 0 12px">Back to the crew</button><div class="hats"><button data-a="hat" data-v="" class="'+(m.dolls[hatFor].hat?'':'on')+'">No hat</button>'+HATS.map(h=>m.hats[h[0]]?'<button data-a="hat" data-v="'+h[0]+'" class="'+(m.dolls[hatFor].hat===h[0]?'on':'')+'"><canvas data-hat="'+h[0]+'"></canvas>'+h[1]+'</button>':'<div class="no"><br>?<br>In a parcel</div>').join('')+'</div>',(a,v)=>{if(a==='hat')mem(s,hatFor).hat=v;snd('ui');hatFor='';crewSheet()});for(const h of L)m.news[h[0]]=1;return}
 const any1=Object.keys(m.hats).length;show('Crew','<p class="h">'+m.crew.length+' of '+CREW+' on the floor. Everybody here wants a turn.</p>'+Object.keys(DOLLS).map(id=>{const D=DOLLS[id],M=m.dolls[id];if(!m.met[id]){const R=ROOMS.find(r=>r.doll===id);return'<div class="row"><div><strong>'+(R?'Somebody new':D.n)+'</strong><p>'+(R?'Waiting in the '+R.n:'Judging, until the Grand Demonstration is over')+'</p></div></div>'}const M2=M||mem(s,id),on=m.crew.includes(id),h=heart(M2.love),nx=LOVE[h],fv=Object.entries(M2.by).sort((a,b)=>b[1]-a[1])[0];return'<div class="row doll"><canvas data-d="'+id+'" data-w="78" data-h="100" data-p="'+(on?'cheer':'idle')+'"></canvas><div><strong>'+D.n+' '+'♥'.repeat(h)+'</strong><p>'+D.who+' Likes '+D.likes+'.</p><p>'+(M2.fl?M2.fl+' flop'+(M2.fl===1?'':'s')+', best '+M2.best+'.'+(fv?' Mostly the '+ITEMS[fv[0]].n+' ('+fv[1]+').':''):'No flops yet.')+(nx?' Friendship '+M2.love+'/'+nx+'.':' Best friends.')+'</p><button class="sm '+(on?'on':'')+'" data-a="in" data-v="'+id+'">'+(on?'On the floor ✓':'Resting')+'</button>'+(any1?'<button class="sm" data-a="hats" data-v="'+id+'">Hat</button>':'')+'</div></div>'}).join(''),(a,v)=>{if(a==='hats'){hatFor=v;snd('ui');crewSheet()}if(a==='in'){if(s.demo&&s.demo.act!==4){news('They are all on stage','Change the crew after this act');return}const i=m.crew.indexOf(v);if(i>=0){if(m.crew.length<2){snd('no');return}m.crew.splice(i,1)}else{if(m.crew.length>=CREW)m.crew.shift();m.crew.push(v)}if(inAct)inAct=[...m.crew];s.show=null;for(const d of s.dolls)d.fl=null;crew(s);snd('squeak',v);save();crewSheet()}})};
const mute=()=>{muted=!muted;if(OUT)OUT.gain.value=muted?0:.85;if(!muted)wake();drawMute();save()};
const drawMute=()=>{$('snd').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#3b2433" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="#f2b33d"/>'+(muted?'<path d="M16 9.500l5 5M21 9.500l-5 5" stroke="#c9402a" stroke-width="2.800"/>':'<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/>')+'</svg>';$('snd').setAttribute('aria-label',muted?'Sound is off':'Sound is on')};
const go=k=>{if(cardOn)return;wake();letAll();if(sheetOn)closeSheet();if(s.build)buildEnd();snd('ui');if(k==='rooms')rooms();else if(k==='orders'){orders()}else if(k==='crew'){hatFor='';crewSheet()}else if(k==='build'){if(s.demo&&s.demo.act!==4){news('The stage is set','You build your own in the last act');return}buildStart()}else if(k==='tidy')allUp()};
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));$('snd').addEventListener('click',()=>{wake();mute()});$('hlp').addEventListener('click',()=>{if(cardOn)return;wake();if(s.build)buildEnd();tab='judges';orders()});$('ord').addEventListener('click',()=>{if(cardOn)return;wake();if(actNext()){if(sheetOn)closeSheet();hallCard();return}if(newRooms()&&!nextOrder().length&&!s.demo)rooms();else{tab='orders';orders()}});

/* ---------- building: everything stops, and the inventions can be picked up */
let sure=false,sel=null,bdrag=null,wantK='',bad=false;
const buildStart=()=>{letAll();cards=null;s.show=null;for(const d of s.dolls){d.fl=null;if(d.hang)drop(s,d)}s.build=true;sel=null;sure=false;wantK='';$('tray').hidden=true;$('shelf').hidden=false;$('insp').hidden=false;$('ord').hidden=true;tiles();insp();tut();for(const id of['purse','snd','hlp'])$(id).hidden=true};
const buildEnd=()=>{s.build=false;bdrag=null;sel=null;keepLay(s);$('tray').hidden=false;$('shelf').hidden=true;$('insp').hidden=true;$('ord').hidden=false;$('purse').hidden=$('snd').hidden=$('hlp').hidden=false;for(const d of s.dolls){d.p.forEach(p=>{p.vx=p.vy=0});for(const i of s.items){const b=itemBox(i);if(ITEMS[i.k].m==='floor'&&!['door','jelly','bath','tickle','pillow'].includes(i.k)&&d.cx>b[0]+4&&d.cx<b[2]-4&&d.cy>b[1]&&d.cy<b[3]){shift(d,d.cx,b[1]-d.leg*.8);d.mode='limp';d.out=.3}}}s.hands=s.t;snd('ui');save();strip(1);tut()};
const maxOf=k=>ITEMS[k].max||2,count=k=>s.items.filter(i=>i.k===k).length;
const tiles=()=>{const m=s.m,own=KINDS.filter(k=>m.own[k]),buy=KINDS.filter(k=>!m.own[k]&&canSell(k)).sort((a,b)=>ITEMS[a].c-ITEMS[b].c),far=KINDS.filter(k=>!m.own[k]&&!canSell(k)),e=$('tiles'),x=e.scrollLeft;
 const T=(k,c,t)=>'<button class="tile '+c+(wantK===k?' sel':'')+'" data-k="'+k+'"><canvas data-i="'+k+'" data-w="48" data-h="34"></canvas>'+t+'</button>';
 e.innerHTML=own.map(k=>T(k,count(k)>=maxOf(k)||s.items.length>=LIMIT?'full':'',ITEMS[k].n)).join('')+buy.map(k=>T(k,'buy','<em>'+BT+ITEMS[k].c+'</em>'+ITEMS[k].n)).join('')+far.map(k=>{const R=ROOMS.find(r=>r.sell.includes(k)||r.give.includes(k));return T(k,'far',R?R.n:'')}).join('');fillPics(e);e.scrollLeft=x;
 e.querySelectorAll('.tile').forEach(b=>b.addEventListener('click',()=>tileTap(b.dataset.k)))};
const tileTap=k=>{sure=false;const m=s.m;wantK=k;sel=null;if(m.own[k]){if(s.items.length>=LIMIT||count(k)>=maxOf(k)){snd('no')}else{const i=addNew(k);if(i){sel=i;snd('stack');wantK=''}else snd('no')}}else snd('ui');$('tiles').querySelectorAll('.tile').forEach(b=>b.classList.toggle('sel',b.dataset.k===wantK));insp();if(sel)tiles()};
const box2=(k,x,y,f)=>itemBox({k,x,y,f});
const clash=(i)=>{const a=itemBox(i);return s.items.some(o=>{if(o===i)return false;const b=itemBox(o);return Math.min(a[2],b[2])-Math.max(a[0],b[0])>9&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>9})||s.R.shelf.some(h=>{const m=ITEMS[i.k].m;const ox=Math.min(a[2],h[0]+h[2])-Math.max(a[0],h[0]-h[2]),oy=Math.min(a[3],h[1]+10)-Math.max(a[1],h[1]);return ox>7&&oy>1&&!(m==='floor'&&Math.abs(i.y-h[1])<2)})};
const snap=(k,x,y,s2=s)=>{const K=ITEMS[k],w=K.w/2;x=clamp(x,w-4,RW-w+4);if(K.m==='ceil')return[x,0];if(K.m==='wall')return[x,clamp(y,K.h/2+4,RH-K.h/2-4)];if(K.m==='free')return[x,clamp(y,60,RH-60)];let b=RH,m=Math.abs(y+K.h*.45-RH);for(const h of s.R.shelf)if(Math.abs(x-h[0])<h[2]-Math.min(w,h[2])*.45&&h[1]>K.h){const l=Math.abs(y+K.h*.45-h[1]);if(l<m){m=l;b=h[1]}}return[Math.round(x),b]};
const addNew=k=>{const K=ITEMS[k],ys=K.m==='floor'?[RH]:K.m==='ceil'?[0]:[240,300,180,120,360,80];for(const y of ys)for(let n=0;n<40;n++){const x=200+(n%2?1:-1)*Math.ceil(n/2)*9;if(x<K.w/2-4||x>RW-K.w/2+4)continue;const t={k,x,y,f:x>230?-1:1};if(!clash(t))return place(s,k,x,y,t.f)}if(K.m==='floor')for(const h of s.R.shelf){const t={k,x:h[0],y:h[1],f:1};if(h[1]>K.h&&K.w<h[2]*2+20&&!clash(t))return place(s,k,h[0],h[1],h[0]>200?-1:1)}return null};
const insp=()=>{const e=$('insp'),n=s.items.length;let h;if(sel){const K=ITEMS[sel.k];h='<div><strong>'+K.n+'</strong>'+K.d+(sel.k==='stomp'?' Nearest now: '+(linkOf(s,sel)?ITEMS[linkOf(s,sel).k].n:'nothing')+'.':'')+'</div>'+(rungs(sel).length>1?'<button data-a="lift">Lift</button>':'')+'<button data-a="flip">Turn</button><button data-a="away">Away</button>'}
 else if(wantK){const K=ITEMS[wantK],o=s.m.own[wantK];h='<div><strong>'+K.n+'</strong>'+(o?(count(wantK)>=maxOf(wantK)?'Already here. One room takes '+maxOf(wantK)+'.':n>=LIMIT?'The room is full: '+LIMIT+' things. Put one away.':'No space. Move something first.'):canSell(wantK)?K.d+' You have '+s.m.btn+'.':'Comes from: '+(ROOMS.find(r=>r.sell.includes(wantK)||r.give.includes(wantK))||{n:''}).n+'.')+'</div>'+(!o&&canSell(wantK)?'<button class="p" data-a="buy" '+(s.m.btn<K.c?'disabled':'')+'>Buy '+K.c+'</button>':'')}
 else h='<div><strong>'+n+' of '+LIMIT+' here. '+BT+' '+s.m.btn+'</strong>Slide them sideways. Tap one below to add it.</div><button data-a="walls">Walls</button><button data-a="house">'+(sure?'Sure?':'Reset')+'</button><button data-a="swap">Set '+((s.m.altOn||{})[s.R.id]?'B':'A')+'</button>';
 e.innerHTML=h;act(e,a=>{const ask=a==='house'&&!sure;sure=ask;if(ask){snd('ui');insp();return}if(a==='flip'){moveItem(sel,sel.x,sel.y,-sel.f);snd('crank')}if(a==='lift'){liftItem(sel);snd('tick')}if(a==='away'){unplace(s,sel);sel=null;snd('pop');tiles()}if(a==='buy'){const K=ITEMS[wantK];if(s.m.btn>=K.c&&!s.m.own[wantK]){s.m.btn-=K.c;s.m.own[wantK]=1;snd('buy');bits(200,200,18,'c',CONF,200,1.4);if(s.items.length<LIMIT){const i=addNew(wantK);if(i)sel=i}wantK='';keepLay(s);save();tiles()}}
  if(a==='house'){for(const i of[...s.items])unplace(s,i);for(const[k,x,y,f]of roomOf(s.R.id).house)place(s,k,x,y,f);snd('stack');tiles()}
  if(a==='walls')walls();
  if(a==='swap'){const m=s.m,id=s.R.id;keepLay(s);m.altOn=m.altOn||{};const cur=m.lay[id],oth=m.alt[id]||roomOf(id).house.map(q=>[...q]);m.alt[id]=cur;m.lay[id]=oth;m.altOn[id]=m.altOn[id]?0:1;for(const i of[...s.items])unplace(s,i);for(const[k,x,y,f]of oth)if(m.own[k])place(s,k,x,y,f);snd('stack');save();tiles()}insp()})};
const walls=()=>{const m=s.m,id=s.R.id,cur=m.paper[id]||id;show('Walls for the '+roomOf(id).n,'<p class="h">Only for looks. You have '+BT+' '+m.btn+'.</p><div class="rooms">'+ROOMS.map(R=>{const own=m.papers[R.id]||R.id===id;return'<button class="room '+(cur===R.id?'here':'')+'" data-a="p" data-v="'+R.id+'"><canvas data-wall="'+R.id+'"></canvas><div style="min-height:0"><strong>'+PNAME[R.id]+'</strong>'+(cur===R.id?'On the wall':own?'Yours. Hang it':BT+' '+PAPER[R.id])+'</div></button>'}).join('')+'</div>',(a,v)=>{if(a!=='p')return;if(v!==id&&!m.papers[v]){if(m.btn<PAPER[v]){snd('no');return}m.btn-=PAPER[v];m.papers[v]=1;snd('buy')}else snd('stack');if(v===id)delete m.paper[id];else m.paper[id]=v;save();walls();insp()})};
const PNAME={shop:'Gingham',bath:'Tiles',loft:'Quilt',nap:'Night sky',yard:'Clouds',bake:'Buns',parl:'Flowers',hall:'Velvet stripe'};
const paintWall=(c,id)=>paint(c,170,84,()=>{const W=WALL[id];g.scale(.42,.42);g.fillStyle=W.a;g.fillRect(0,0,410,210);PATS[W.pat](W);FR(-8,150,430,70,0,W.low,{st:0});FR(-8,144,430,9,3,W.trim,{st:0})});
const moveItem=(i,x,y,f)=>{s.balls=s.balls.filter(b=>!i.mine.includes(b));s.crates=s.crates.filter(b=>!i.mine.includes(b));i.mine=[];i.x=x;i.y=y;i.f=f;if(ITEMS[i.k].init){const a=i.a;ITEMS[i.k].init(i,s);if(a!==undefined)i.a=a}};
/* the places up and down where a thing can hang or stand, lowest first. Lift takes the next free one */
const rungs=i=>{const K=ITEMS[i.k],o=[];if(K.m==='ceil')return o;if(K.m==='floor'){o.push(RH);for(const h of s.R.shelf)if(snap(i.k,i.x,h[1]-K.h*.45)[1]===h[1])o.push(h[1])}else for(let y=RH-60;y>=60;y-=42)o.push(snap(i.k,i.x,y)[1]);return[...new Set(o)].sort((a,b)=>b-a)};
const liftItem=i=>{const L=rungs(i),y0=i.y,n=L.findIndex(y=>y<y0-1);for(let q=0;q<L.length;q++){const y=L[((n<0?0:n)+q)%L.length];if(Math.abs(y-y0)<1)continue;moveItem(i,i.x,y,i.f);if(!clash(i))return}moveItem(i,i.x,y0,i.f);snd('no')};
const buildDown=(e,p)=>{sure=false;const sel0=sel,i=itemAt(s,p.x,p.y,8);wantK='';if(i){sel=i;bdrag={id:e.pointerId,i,dx:i.x-p.x,dy:i.y-p.y,x:i.x,y:i.y,moved:0,was:sel0,q:{t:performance.now(),x:e.clientX,y:e.clientY}};snd('ui')}else sel=null;insp()};
const buildMove=(e,p)=>{if(!bdrag||bdrag.id!==e.pointerId)return;const b=bdrag,i=b.i,K=ITEMS[i.k],w=sideways(b.q,e);if(w===false){cancel(e);return}if(!w)return;const Y=e.pointerType==='mouse'?p.y+b.dy:b.y,cy=K.m==='floor'?Y-K.h*.45:Y,[x,y]=snap(i.k,p.x+b.dx,cy);if(!b.moved&&hyp(p.x+b.dx-b.x,p.y+b.dy-b.y)<5)return;b.moved=1;if(x!==i.x||y!==i.y){if(y!==i.y)snd('tick');moveItem(i,x,y,i.f)}bad=clash(i)};
const buildCancel=e=>{if(!bdrag||bdrag.id!==e.pointerId)return;const b=bdrag;bdrag=null;bad=false;if(b.moved)moveItem(b.i,b.x,b.y,b.i.f);else sel=b.was;insp()};
const buildUp=e=>{if(!bdrag||bdrag.id!==e.pointerId)return;const b=bdrag;bdrag=null;if(b.moved){if(clash(b.i)){moveItem(b.i,b.x,b.y,b.i.f);snd('no')}else snd('thud',300)}bad=false;insp()};
$('fin').addEventListener('click',()=>{wake();buildEnd()});

/* ---------- the last scene: the volunteers grade the inventor */
let fin=null;
const FINAL=[['bodkin','10','I would do every one of them again.'],['dumpling','10','The bath alone was a ten.'],['noodle','10','I found my knees. Both of them.'],['thimble','9½','One half off, dear. To keep you trying.'],['sprig','11','I went UP.'],['colonel','10','Finest heap of my career.'],['mop','10','You always came back for my seams.'],['purl','10','You caught me. Mostly.']];
const finale=()=>{endAct();cards=null;fx=[];pops=[];const m2=freshMeta();m2.room='hall';m2.crew=[];m2.lay={hall:[]};for(const id in s.m.dolls)m2.dolls[id]=s.m.dolls[id];save();const w=newWorld(m2,3);FINAL.forEach(([id],i)=>{const d=addDoll(w,id,200,400);const X=[92,308,150,250,40,360,200,0][i];if(i<2){put(w,d,i?340:60,210)}else put(w,d,[0,0,45,97,149,201,257,330][i]+12,RH)});w.calm=1;fin={w,t:0,n:-2,cards:{}};$('tray').hidden=$('ord').hidden=true;size();snd('clap',50);tip('The hall goes quiet')};
const finNext=()=>{if(!fin||cardOn)return;fin.n++;fin.t=0;if(fin.n<0){tip('The volunteers want a word. All evening, they were graded. Now they would like to grade you.');return}if(fin.n<FINAL.length){const[id,c,w]=FINAL[fin.n],d=fin.w.dolls.find(q=>q.id===id);fin.cards[id]=c;d.pose='cheer';d.pt=1.2;tip(DOLLS[id].n+': “'+w+'”');snd('card',10,fin.n%3);voice(id,4);bits(d.cx,d.p[0].y-20,8,'c',CONF,120,1);return}
 if(fin.n===FINAL.length){tip('');for(const d of fin.w.dolls){d.pose='hop';d.pt=1.5;for(const p of d.p)p.vy-=240}snd('fanfare',1);snd('clap',60);clapT=6;bits(200,40,90,'c',CONF,330,3.4);return}
 const m=s.m;m.finSeen=1;save();card('<h2>Full marks, inventor</h2><p>Flop Works is open to the public.</p><p><b>'+m.shows+'</b> shows. <b>'+Math.round(m.flips)+'</b> flips. Longest fall <b>'+(m.high/100).toFixed(1)+' m</b>.<br><b>'+m.pats+'</b> pats and mended seams. '+TRICKS.filter(t=>m.tricks[t.id]).length+' of '+TRICKS.length+' pages in the flop book.</p><canvas class="who" data-d="dot" data-w="112" data-h="120"></canvas><p>The three judges have been waiting for this. <b>They sign up as volunteers.</b> Find them under Crew.</p><p>The town has jobs for you too, as many as you like. Ask under Orders.</p>',[['Back to work',finEnd]])};
const finEnd=()=>{fin=null;size();$('tray').hidden=$('ord').hidden=false;tip('');s.m.seen.finale=1;s.demo=null;enter(s,'hall');strip(1);save()};
cv.addEventListener('pointerdown',()=>{if(fin&&fin.t>.45)finNext()});
/* ---------- the picture */
const JUDGE=['pompom','prof','dot'],JN=['Spin','High','Mess'];
const bubble=(d,t)=>{const w=d.say.w,h=d.p[0];g.font='800 14px '+FONT;const L=[];let cur='';for(const q of w.split(' ')){const n=cur?cur+' '+q:q;if(g.measureText(n).width>138&&cur){L.push(cur);cur=q}else cur=n}L.push(cur);const W=Math.max(...L.map(l=>g.measureText(l).width))+20,H=L.length*17+12,up=h.y-h.r-H-16>4,x=clamp(h.x,W/2+4,RW-W/2-4),y=up?h.y-h.r-12-H:h.y+h.r+12,k=Math.min(1,Math.min(d.say.t,.16)/.16);at(x,y+H/2,0,.7+.3*k,()=>{g.globalAlpha=k;FP([[clamp(h.x-x,-W/2+12,W/2-12)-6,up?H/2-2:-H/2+2],[clamp(h.x-x,-W/2+12,W/2-12)+6,up?H/2-2:-H/2+2],[clamp(h.x-x,-W/2+8,W/2-8),up?H/2+9:-H/2-9]],C.paper,{st:0});FR(-W/2,-H/2,W,H,10,C.paper,{st:0});L.forEach((l,i)=>{g.font='800 14px '+FONT;g.fillStyle=C.ink;g.textAlign='center';g.textBaseline='middle';g.fillText(l,0,-H/2+15+i*17)});g.globalAlpha=1})};
const drawFx=(dt)=>{for(let i=fx.length;i--;){const p=fx[i];p.t+=dt;if(p.t>p.l){fx.splice(i,1);continue}p.vy+=p.g*dt;const dr=p.k==='f'||p.k==='c'?1-2.4*dt:p.k==='p'?1-3.4*dt:1;p.vx*=dr;if(p.k!=='d')p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;const u=p.t/p.l;
 if(p.k==='p'){g.globalAlpha=1-u*u;dot(p.x,p.y,p.r*(1+u*1.1),p.c)}else if(p.k==='r'){g.globalAlpha=1-u;g.beginPath();g.arc(p.x,p.y,p.r*(.4+u),0,TAU);thread(p.c,3)}
 else if(p.k==='f')at(p.x+Math.sin(p.t*4+p.a)*7,p.y,Math.sin(p.t*3+p.a),1,()=>{g.globalAlpha=1-u*u;g.beginPath();g.ellipse(0,0,p.r*1.7,p.r*.6,0,0,TAU);g.fillStyle=p.c;g.fill()});
 else if(p.k==='c')at(p.x,p.y,p.a+p.t*p.w,[1,Math.cos(p.t*9+p.a)],()=>{g.globalAlpha=1-u*u*u;g.fillStyle=p.c;g.fillRect(-p.r,-p.r,p.r*2,p.r*2)});
 else if(p.k==='d'){g.globalAlpha=1-u*u;dot(p.x,p.y,p.r*.8,p.c)}else if(p.k==='b'){g.globalAlpha=(1-u)*.8;g.beginPath();g.arc(p.x,p.y,p.r*(1+u),0,TAU);g.strokeStyle=p.c;g.lineWidth=1.6;g.stroke()}
 else if(p.k==='h'){g.globalAlpha=1-u*u;word('♥',p.x,p.y,p.r,p.c,{ln:C.cream,lw:4})}g.globalAlpha=1}
 for(let i=pops.length;i--;){const p=pops[i];p.t+=dt;if(p.t>p.l){pops.splice(i,1);continue}const u=p.t/p.l,z=u<.18?.5+u/.18*.7:u<.3?1.2-(u-.18)/.12*.2:1;g.globalAlpha=u>.7?(1-u)/.3:1;g.font='900 '+p.s+'px '+FONT;const hw=g.measureText(p.w).width/2+6;at(clamp(p.x,hw,RW-hw),p.y-u*16,0,calmFx?1:z,()=>word(p.w,0,0,p.s,p.c));g.globalAlpha=1}};
const judges=(t)=>{if(s.build&&!fin)return;const nap=s.t-s.hands>15&&!fin,busy=s.dolls.filter(d=>!d.gone).sort((a,b)=>hyp(b.vx,b.vy)-hyp(a.vx,a.vy))[0];const by=JY+60*JS-21,Y=by-11*JS,bw=JW*3+6;at(JX,0,0,1,()=>{FR(-bw/2,JY-1,bw,60*JS,10,'#7a2f40',{st:'#d98a97'})});
 JUDGE.forEach((id,j)=>{const D=DOLLS[id],sp=lookOf(id),z=JS*.98,x=JX+(j-1)*(JW-3),c=cards,got=c&&c.n>j,v=c?c.v[j]:0,wow=got&&v>=8,bob=calmFx?0:nap?Math.sin(t*1.6+j)*1.2:clapT>0?Math.abs(Math.sin(t*13+j))*-4:s.show?Math.sin(t*5+j*2)*1:Math.sin(t*2+j)*.6;let lx=0,ly=.5;if(busy){const a=RX+busy.cx*K-x,b=RY+busy.cy*K-Y,l=hyp(a,b)||1;lx=a/l;ly=b/l}
  g.save();g.beginPath();g.rect(x-JW/2-3,JY-40,JW+6,40+58*JS);g.clip();at(x,Y+bob-(D.hr-17)*z,nap?Math.sin(t*1.6+j)*.05+.12:0,z*17/D.hr*.9,()=>{put2(sp.head);face(id,D.hr,nap?'shut':wow?'happy':clapT>0?'happy':got&&v<=2?'open':s.show&&busy&&busy.air>.25?'wide':'open',nap?'smile':wow||clapT>0?'grin':s.show&&busy&&busy.air>.5?'o':got&&v<=2?'wob':'smile',lx,ly,t);put2(sp.hair)});g.restore();
  if(nap&&j===1)word('z z z',x+JW*.35,JY+9+Math.sin(t*2)*2,13,C.cream);
  FR(x-JW/2+2,by,JW-4,17,5,C.brown,{st:0});word(JN[j],x,by+9,13,C.cream,{ln:0});
  if(got){const a=clamp((c.t-j*.17)/.13,0,1),o=c.t>2.6?(2.9-c.t)/.3:1,q=a<1?a*1.18:1;at(x,by+8+(1-o)*20,(j-1)*.05,Math.max(.01,q*o)*(v>=9?1.12:1),()=>{FR(-19,-14,38,28,5,v>=9?C.must:C.paper,{in:3});word(''+v,0,1,v>9?19:21,C.ink,{ln:0})})}})};
const sumUpCard=()=>{const c=cards;if(!c||c.n<4)return;const u=c.t-.6,z=u<.12?.4+u/.12*.8:u<.2?1.2-(u-.12)*2.5:1,o=c.t>2.5?(2.9-c.t)/.4:1,q=c.sum,sz=22+Math.min(20,q*.7);g.globalAlpha=clamp(o,0,1);at(200,c.y,0,calmFx?1:z,()=>{word(q+' points',0,0,sz,q>=24?C.must:C.cream);word(WOW[Math.min(7,Math.floor(q/4.2))],0,sz*.5+14,17,q>=18?'#ffd9a0':C.cream);if(c.why.length)word(c.why.slice(0,2).join('   '),0,sz*.5+34,13.5,'#fff')});g.globalAlpha=1};
const extrasBack=(s,t)=>{const R=s.R;
 if(R.nap){if(R.id==='nap'){at(316,RH,0,1,()=>{const wk=s.nap>0,br=wk?0:Math.sin(t*1.5);if(!SPR.chair)SPR.chair=bake(-70,-130,66,6,()=>{FR(-56,-112,104,112,18,'#7d4b63',{in:5});FR(-64,-58,22,58,9,'#93597a');FR(34,-58,22,58,9,'#93597a');FE(-4,-34,36,34,'#b98a5a',{in:5});FR(-30,-30,52,28,8,'#5f7fa8')});put2(SPR.chair);at(-4,-84+br*1.4,wk?0:.1,1,()=>{for(const x of[-17,17])FC(x,-17,8,'#b98a5a',{st:0});FC(0,0,23,'#b98a5a',{st:0});FE(0,8,11,8,'#e2c08d',{st:0,sh:0});FE(0,4,4.5,3,C.ink,{st:0,sh:0});for(const x of[-8,8]){if(wk){dot(x,-5,5.5,'#fff');dot(x,-5,2.6,C.ink)}else{g.beginPath();g.arc(x,-6,4,.1*Math.PI,.9*Math.PI);g.strokeStyle=C.ink;g.lineWidth=2;g.stroke()}}if(wk){dot(0,13,3.6,'#6d1f2f')}else curve([[-4,12],[0,14+br],[4,12]],C.ink,1.8);FP([[-24,-13],[24,-13],[36,-40]],'#5f7fa8',{in:5});FC(37,-41,5,C.cream,{st:0})})});if(!(s.nap>0))for(let k=0;k<3;k++){const u=(t*.35+k/3)%1;g.globalAlpha=1-u;word('z',338+u*26,366-u*52,13+u*9,C.cream);g.globalAlpha=1}}
  const n=clamp(s.noise/100,0,1);FR(118,10,164,22,8,C.ink,{st:0});if(n>.01)FR(121,13,158*n,16,6,n>.7?C.tom:n>.4?C.must:C.moss,{st:0,sh:0});word(s.nap>0?'Awake!':n>.7?'Shhh!':'Noise',200,21.5,13,C.cream,{ln:C.ink,lw:4});if(s.demo)at(200,RH+12,0,1,()=>{})}
 if(R.line){g.beginPath();for(let x=10;x<=390;x+=20)x===10?g.moveTo(x,lineY(R,x)):g.lineTo(x,lineY(R,x));g.strokeStyle=C.ink;g.lineWidth=4;g.stroke();g.strokeStyle=C.cream;g.lineWidth=2.4;g.stroke();const W=s.wind||0;[[70,C.tom,0],[128,C.cream,1],[262,C.must,0],[330,C.sky,1]].forEach(([x,c,k],i)=>at(x,lineY(R,x),-W*.5+Math.sin(t*3+i)*.06*(1+Math.abs(W)*2),1,()=>{if(k)FR(-15,0,30,34,2,c);else{FP([[-13,0],[13,0],[20,14],[12,17],[12,34],[-12,34],[-12,17],[-20,14]],c,{in:3})}for(const q of[-9,9])FR(q-2,-5,4,10,1.5,C.tan,{st:0,sh:0})}))}
 if(R.belt){g.save();g.beginPath();g.rect(0,RH+3,RW,18);g.clip();for(let x=-40;x<RW+40;x+=34){const q=((x+t*R.belt)%(RW+68)+RW+68)%(RW+68)-34;FP([[q,RH+4],[q+12,RH+4],[q+20,RH+12],[q+12,RH+20],[q,RH+20],[q+8,RH+12]],C.must,{st:0,sh:0})}g.restore()}
 if(s.evt&&s.evt.k==='leak'){const x=s.evt.x,u=(t*1.6)%1;path(x-46,RH-3,92,5,2);g.fillStyle='#8fd3e4';g.fill();dot(x,8+u*u*(RH-14),3,'#8fd3e4');g.beginPath();g.ellipse(x,RH-2,10+u*24,2.4,0,0,TAU);g.strokeStyle='#e2f5f9';g.lineWidth=1.4;g.stroke()}
 for(const q of s.pud){g.globalAlpha=Math.min(1,q.t);g.beginPath();g.ellipse(q.x,q.y,24,4,0,0,TAU);g.fillStyle='#f7d154';g.fill();g.globalAlpha=1}
 if(s.evt&&s.evt.k==='kids')for(let i=0;i<4;i++)at(112+i*58,RH-94+Math.abs(Math.sin(t*4+i))*-5,0,.8,()=>{const c=[C.tom,C.teal,C.must,C.lil][i];FE(0,24,15,14,c,{st:0});FC(0,0,14,['#f0c998','#8a5a44','#fbe6cf','#b97e58'][i],{st:0});FE(0,-9,14,8,['#5a2f22','#33222b','#d9622b','#33222b'][i],{st:0,sh:0});dot(-5,1,2,C.ink);dot(5,1,2,C.ink);dot(0,7,2.6,'#6d1f2f')});
 if(s.evt&&s.evt.k==='insp')at(30,RH,0,1,()=>{const b=Math.sin(t*2);FP([[-17,-52],[17,-52],[22,0],[-22,0]],'#6b7a8f');FC(0,-70+b,17,'#f0b3a0',{st:0});FE(0,-82+b,18,9,'#5b3a33',{st:0});FC(0,-93+b,7,'#5b3a33',{st:0});for(const x of[-6,6]){g.beginPath();g.arc(x,-70+b,5,0,TAU);g.strokeStyle=C.ink;g.lineWidth=1.6;g.stroke();dot(x,-70+b,1.7,C.ink)}line([[-4,-60+b],[4,-60+b]],C.ink,2);at(18,-34,.15,1,()=>{FR(-11,-14,22,28,2,C.paper,{st:0});FR(-5,-17,10,5,1,C.must,{st:0});for(let i=0;i<3;i++)line([[-7,-6+i*6],[7,-6+i*6]],C.teal,1.8)})});
};
const extrasFront=(s,t)=>{const R=s.R;
 if(R.chand){const f=s.flipG;at(200,0,Math.sin(t*1.3)*.05,1,()=>{line([[0,0],[0,22]],C.must,4);FE(0,30,40,8,C.must,{st:0});for(let i=-2;i<3;i++){FR(i*17-3,14,6,14,2,C.cream,{st:0});FE(i*17,9+Math.sin(t*9+i)*.8,3,5,'#ffb84d',{st:0,sh:0});dot(i*17,40+Math.abs(i)*-1,3.6,C.sky)}FP([[-9,44],[9,44],[0,f?36:58]],f?C.tom:C.moss,{st:0})})}
 if(s.wind&&Math.abs(s.wind)>.12)for(let k=0;k<7;k++){const u=((t*.9+k*.143)%1),x=s.wind>0?u*470-40:430-u*470,y=40+k*58+Math.sin(k*3)*16;g.globalAlpha=Math.sin(u*Math.PI)*.6*Math.abs(s.wind);curve([[x-34,y],[x,y-7+Math.sin(u*9)*5],[x+34,y]],'#fff',3);g.globalAlpha=1}
 for(const b of s.bubs){at(b.x,b.y,0,[1+Math.sin(t*5)*.03,1-Math.sin(t*5)*.03],()=>{const G=g.createRadialGradient(-b.r*.3,-b.r*.35,b.r*.1,0,0,b.r);G.addColorStop(0,'rgba(255,255,255,.35)');G.addColorStop(.75,'rgba(190,230,255,.12)');G.addColorStop(1,'rgba(244,170,220,.55)');dot(0,0,b.r,G);g.beginPath();g.arc(0,0,b.r-1,0,TAU);thread('rgba(255,255,255,.95)',2);curve([[-b.r*.6,-b.r*.3],[-b.r*.5,-b.r*.62],[-b.r*.2,-b.r*.7]],'rgba(255,255,255,.9)',4)})}
 const e=s.evt;if(e&&e.k==='pigeon')at(e.x,e.y,e.hit?-.6:0,1,()=>{const w=Math.sin(t*(e.hit?40:16))*14;FE(0,0,17,11,'#aeb8c6');FC(13,-9,8,'#8d99ab',{st:0});FP([[20,-10],[27,-7],[20,-5]],C.must,{st:0});dot(15,-11,1.7,C.ink);FP([[-4,-3],[6,-3],[-6,-6-w],[-14,-4-w]],'#8d99ab',{st:0});FP([[-15,-2],[-27,-6],[-26,4]],'#8d99ab',{st:0});if(!e.hit){line([[2,10],[2,18]],C.ink,1.4);button(2,24,7,C.tom)}});
 if(s.parcel){const p=s.parcel,q=p.y<RH-23;at(p.x,p.y,q?Math.sin(t*2.4)*.12:0,1+Math.sin(t*6)*.03,()=>{if(q){for(const x of[-17,0,17])line([[x,-44],[x*.5,-13]],C.ink,1.2);FP([[-26,-42],[-20,-62],[0,-70],[20,-62],[26,-42],[13,-47],[0,-42],[-13,-47]],C.tom,{sm:0,in:5})}FR(-16,-15,32,30,4,C.tan);line([[0,-15],[0,15]],C.tom,4.4);line([[-16,0],[16,0]],C.tom,4.4);for(const x of[-1,1])FE(x*6,-18,6,4,C.tom,{st:0,rot:x*.4})})}
 if(s.demo&&ACTS[s.demo.act].lever)at(LEV.x,LEV.y,0,1,()=>{const on=s.leverT>s.t?clamp((s.leverT-s.t)/4,0,1):0;FR(-19,-22,38,60,7,C.ink,{st:C.must});at(0,8,lerp(-.75,.75,on>.8?(1-on)*5:on),1,()=>{line([[0,0],[0,-42]],C.grey,7);FC(0,-44,11,C.tom,{st:0})});FC(0,8,8,C.must,{st:0});if(!on)word('PULL',0,50,14,C.cream)});
 if(R.id==='hall'){const c=['#4a2133','#5a2a3f'];for(let i=0;i<13;i++){const x=i*34-4,b=clapT>0?Math.abs(Math.sin(t*12+i*1.7))*-7:Math.sin(t*1.4+i)*.8;FC(x,RH+27+b,13,c[i%2],{st:0,sh:0});if(i%3===0)FC(x,RH+13+b,5,c[i%2],{st:0,sh:0});if(clapT>0&&!calmFx)for(const o of[-1,1])dot(x+o*(9+Math.sin(t*24+i)*4),RH+10+b,4,c[(i+1)%2])}if(R.nap)at(200,RH+18,Math.sin(t*1.2)*.06,1,()=>{FC(0,0,11,'#f0c998',{st:0});FE(0,-6,11,6,C.sky,{st:0});g.strokeStyle=C.ink;g.lineWidth=1.6;for(const x of[-4,4]){g.beginPath();if(s.nap>0)g.arc(x,1,2,0,TAU);else g.arc(x,0,2.4,.1*Math.PI,.9*Math.PI);g.stroke()}if(s.nap>0)dot(0,6,3,'#6d1f2f')})}};
const buildOver=t=>{g.fillStyle='rgba(35,71,77,.34)';g.fillRect(0,0,RW,RH);for(let y=RH;y>0;y-=40)line([[0,y],[RW,y]],'rgba(255,255,255,.13)',1,[3,5])};
const buildMarks=t=>{for(const i of s.items){const b=itemBox(i),on=i===sel;path(b[0]-3,b[1]-3,b[2]-b[0]+6,b[3]-b[1]+6,8);if(on){g.fillStyle=bad&&bdrag?'rgba(226,85,61,.35)':'rgba(255,255,255,.2)';g.fill()}thread(on?(bad&&bdrag?C.tom:'#fff'):'rgba(255,255,255,.55)',on?3:1.8);if(i.k==='stomp'){const o=linkOf(s,i);if(o)line([[i.x,i.y-6],[o.x,midY(o)]],C.must,2.6,[2,7])}if(on&&bad&&bdrag)word('Not here',i.x,b[1]-12,15,C.cream)}};
let hand=0;
const draw=dt=>{g=G2;const w=fin?fin.w:s,t=w.t;if(!BACK)BACK=backdrop();g.setTransform(1,0,0,1,0,0);g.drawImage(BACK,0,0);g.setTransform(DPR,0,0,DPR,0,0);
 const sh=shake>.2?[(Math.random()-.5)*shake,(Math.random()-.5)*shake]:[0,0];g.save();g.translate(RX+sh[0],RY+sh[1]);g.scale(K,K);const A=roomArt(w.R);put2(A);
 g.save();g.beginPath();g.rect(-9,-9,RW+18,RH+42);g.clip();
 if(w.evt&&w.evt.k==='dark'){g.fillStyle='rgba(28,14,52,.72)';g.fillRect(0,0,RW,RH)}
 extrasBack(w,t);if(s.build&&!fin)buildOver(t);
 for(const i of w.items)drawBack(w,i);drawLoose(w,t);
 /* where the look goes: the finger, or whoever is flying */
 let L=null,m=150;for(const d of w.dolls){const v=hyp(d.vx,d.vy);if(v>m){m=v;L={x:d.cx,y:d.cy}}}w.look=L||(s.grab?{x:s.grab.x,y:s.grab.y}:lastXY&&s.t-s.hands<5?lastXY:null);
 if(!s.build||fin)for(const d of w.dolls){if(d.gone||d.air>.15)continue;const y=d.gy||RH;if(w.g>0&&y-d.cy<90){g.globalAlpha=.2;g.beginPath();g.ellipse(d.cx,y-1,20*d.sz,3.4,0,0,TAU);g.fillStyle='#2b0f1e';g.fill();g.globalAlpha=1}}
 if(s.build&&!fin)g.globalAlpha=.42;for(const d of w.dolls)if(!d.gone&&(!s.grab||s.grab.d!==d))drawDoll(w,d,t);if(s.grab&&s.grab.d&&!s.grab.d.gone)drawDoll(w,s.grab.d,t);g.globalAlpha=1;
 for(const i of w.items)drawFront(w,i);
 for(const d of w.dolls)if(d.gone&&d.gone.k==='pipe'){const i=d.gone.to,u=1-d.gone.t/.75;if(i.x)at(i.x,i.y+lerp(200,44,Math.min(1,u*1.2)),0,1,()=>{FE(0,0,19,24,C.teal,{st:0,sh:0})})}
 extrasFront(w,t);if(s.build&&!fin)buildMarks(t);
 if(fin)for(const id in fin.cards){const d=w.dolls.find(q=>q.id===id);at(d.p[0].x,d.p[0].y-d.D.hr-38,Math.sin(t*2+d.ph)*.08,1,()=>{FR(-19,-18,38,36,5,C.paper,{in:3});word(fin.cards[id],0,1,fin.cards[id].length>2?17:21,C.tom,{ln:0})})}
 drawFx(dt);for(const d of w.dolls)if(d.say&&!d.gone&&!s.build)bubble(d,t);
 if(!fin)sumUpCard();
 if(flash>0){g.fillStyle='rgba(255,244,200,'+flash*.6+')';g.fillRect(0,0,RW,RH)}
 /* the string between the finger and whoever is held */
 if(s.grab&&!fin&&lastXY&&hyp(s.grab.p.x-lastXY.x,s.grab.p.y-lastXY.y)>26&&!(s.grab.b&&s.grab.b.k==='pom')){const G=s.grab.p,x=lastXY.x,y=clamp(lastXY.y,0,RH+20);curve([[x,y],[(x+G.x)/2+(x-G.x)*.2,(y+G.y)/2],[G.x,G.y]],C.ink,5);curve([[x,y],[(x+G.x)/2+(x-G.x)*.2,(y+G.y)/2],[G.x,G.y]],C.must,2.4)}
 /* a drawn hand shows what can be done, and no words: tap, then hold and swing, mend, spin, open */
 if(!s.build&&!fin&&!sheetOn&&!cardOn&&!s.demo){const T=s.m.tut,b=s.items.find(i=>i.k==='boing');if(T===0&&!s.m.shows&&!s.show&&b){const q=Math.abs(Math.sin(t*3.4))*9;fingr(b.x+30+q*1.4,b.y-14-q*.6,-1.9);ringy(b.x,b.y-10,t)}
  else if(T===1&&!s.show&&!s.grab&&!cards){const d=s.dolls.find(q=>q.mode==='up');if(d){const u=(t*.5)%1.3,k=clamp((u-.4)/.5,0,1),e=k*k*(3-2*k),o=d.cx<200?1:-1,x=d.cx+o*e*120,y=d.cy;g.globalAlpha=u>1.1?1-(u-1.1)*5:1;if(u<.4){g.beginPath();g.arc(d.cx,y,17,-Math.PI/2,-Math.PI/2+TAU*u/.4);thread(C.white,4)}else for(let i=1;i<=3;i++){const q=e*120*i/3-9;if(q>0)line([[d.cx+o*(q-7),y-7],[d.cx+o*q,y],[d.cx+o*(q-7),y+7]],C.white,3.4)}fingr(x,y);g.globalAlpha=1}}
  else if(T===2&&s.dolls.some(d=>d.seam>0&&!d.held&&!d.gone&&d.air===0)){const d=s.dolls.find(d=>d.seam>0&&!d.held&&!d.gone);fingr(d.p[13].x+4,d.p[13].y+Math.abs(Math.sin(t*4))*8);ringy(d.p[13].x,d.p[13].y,t)}
  else if(T===3&&teach()){const d=flyer(),x=d.cx<200?300:100,y=330;at(x,y-34,t*5,1,()=>{g.beginPath();g.arc(0,0,20,0,4.6);thread(C.white,4);line([[-10,-22],[-1,-20],[-7,-12]],C.white,4)});fingr(x,y);ringy(x,y,t)}
  else if(s.parcel&&s.parcel.y>RH-60&&Object.keys(s.m.hats).length<1){fingr(s.parcel.x+4,s.parcel.y+4+Math.abs(Math.sin(t*4))*8)}}
 g.restore();g.restore();
 judges(t);
 for(let i=coins.length;i--;){const c=coins[i];c.t+=dt;if(c.t<0)continue;const u=Math.min(1,c.t/.55),e=u*u;button(lerp(c.x,CX+24,e),lerp(c.y,TI+26,e)-Math.sin(u*Math.PI)*30,8,C.tom);if(u>=1){coins.splice(i,1);snd('tick');const p=$('purse');p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')}}};
const fingr=(x,y,a=-.3)=>at(x,y,a,1.3,()=>{FR(-6,0,12,28,6,C.cream,{st:0});FR(-13,20,26,22,8,C.cream,{st:0});FR(-13,38,26,9,3,C.tom,{st:0})}),ringy=(x,y,t)=>{const u=(t*1.1)%1;g.globalAlpha=1-u;g.beginPath();g.ellipse(x,y,34+u*22,16+u*14,0,0,TAU);thread(C.white,3);g.globalAlpha=1};

/* ---------- the loop */
let raf=0,last=0,acc=0,slowN=0,frames=0,snoreT=2,stopped=false;
/* the first time somebody flies after the first throw, time slows for a moment so that the hand on the empty wall can be followed */
let teachT=0;const flyer=()=>s.dolls.find(d=>d.fl&&!d.fl.end&&!d.held&&!d.hang&&!d.gone&&d.air>.1&&d.mode==='limp');
const teach=()=>s.m.tut===3&&!s.tuck&&teachT<2.4&&!s.demo&&!!flyer();
const tick=dt=>{landing();if(teach())teachT+=dt;else if(!s.show)teachT=0; /* dt in seconds of real time */
 if(fin){fin.t+=dt;acc+=Math.min(dt,.05);while(acc>=DT){acc-=DT;step(fin.w);fin.w.ev.length=0}if(!cardOn&&fin.t>(fin.n<0?3.6:fin.n>=FINAL.length?4.4:3))finNext()}
 else{const hush=sheetOn||cardOn;acc+=Math.min(dt,.05)*(s.slow>0?.33:1)*(teach()?.3:1);let n=0;while(acc>=DT&&n++<4){acc-=DT;if(!hush)step(s)}if(n>=4)acc=0;if(s.ev.length)events()}
 cardsStep(dt);if(clapT>0)clapT-=dt;if(flash>0)flash-=dt;shake*=Math.pow(.004,dt);if(tipHold>0){tipHold-=dt}else if(!fin)tut();
 if(actQ&&(actQ.t-=dt)<=0){const q=actQ;actQ=null;const last=q.a===4,A=ACTS[q.a];if(last){if(!s.m.finSeen)finale();else card('<h2>The crowd goes wild</h2><p>Again. +'+q.b+' buttons.</p>',[['Take a bow',()=>goRoom('hall')]])}else card('<h2>Act '+(q.a+1)+' is done</h2><p>'+A.n+': the whole hall is on its feet. +'+q.b+' buttons.</p><p>Next: <b>'+ACTS[q.a+1].n+'</b>. '+ACTS[q.a+1].t+'.</p>',[['Start act '+(q.a+2),()=>beginAct(q.a+1)],['Take a break',()=>goRoom('hall'),'c']])}
 const m=s.m.btn;if(purse!==m){const d=m-purse;purse=coins.length||cards&&cards.n<4&&d>0?purse:Math.abs(d)<2?m:purse+Math.ceil(Math.abs(d)*.2)*Math.sign(d);$('pn').textContent=purse}
 saveIn-=dt;if(saveIn<=0){saveIn=5;save()}
 if(s.R.nap&&!s.build&&!(s.nap>0)&&!hushed()){snoreT-=dt;if(snoreT<=0){snoreT=3.8;snd('snore')}}
 music(s.items.some(i=>i.k==='record'&&i.on>0)?'disco':s.R.id,s.items.some(i=>i.k==='record'&&i.on>0))};
const hushed=()=>!!(sheetOn||cardOn||fin);
const frame=now=>{raf=0;if(stopped)return;raf=requestAnimationFrame(frame);const dt=clamp((now-last)/1000||.016,0,.1);last=now;tick(dt);draw(dt);
 /* a slow machine gets a coarser picture, never a slower game */
 frames++;if(dt>.024)slowN++;if(frames>=120){if(slowN>70&&qual>1){qual=Math.max(1,qual-.35);size()}frames=slowN=0}};
/* the feed calls these */
function pause(){stopped=true;held=true;if(raf)cancelAnimationFrame(raf);raf=0;letAll();save();if(AC&&AC.state==='running')AC.suspend().catch(()=>{})}
function resume(){if(!stopped&&raf)return;stopped=false;held=false;last=performance.now();acc=0;if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});if(!raf)raf=requestAnimationFrame(frame)}
const vis=()=>document.hidden?pause():resume();document.addEventListener('visibilitychange',vis);addEventListener('pagehide',save);addEventListener('resize',()=>size());addEventListener('blur',()=>letAll());
size();drawMute();$('pn').textContent=purse;strip(1);tut();
if(s.m.act>=5&&!s.m.finSeen)finale();
resume();

/* own.js */
// Flop Works: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 tell:()=>`In ${s.R.n}. ${stamps(s.m)} stamps, ${s.m.shows} shows.`,
 // a hand sets off whatever somebody stands on, makes them tuck in the air, and carries the next one over. A new room every quarter of a minute
 show:(()=>{let kept=null,end=null,tour=0,left=0,idle=0,wait=0,aim=0,pull=0,y0=0,last='';
  const TOUR=[['shop',[['glove',44,480,1],['boing',158,480,1],['books',318,480,-1]],['bodkin','dumpling','thimble']],
   ['bath',[['boing',86,480,1],['bath',262,480,1]],['noodle','dumpling','bodkin']],
   ['bake',[['toaster',246,480,-1],['corn',128,480,1]],['mop','bodkin','sprig']],
   ['loft',[['pom',128,0,1],['seesaw',282,480,1]],['thimble','noodle','dumpling']],
   ['yard',[['fan',46,480,1],['balloon',200,480,1],['tramp',316,480,-1]],['colonel','sprig','noodle']]],
   clean=()=>{letAll();fx=[];pops=[];coins=[];cards=null;newsQ=[];$('news').replaceChildren();clapT=flash=shake=acc=0;actQ=null;lastXY=null;purse=s.m.btn;$('pn').textContent=purse;ordKey='';strip(1);tut()},
   room=()=>{const[id,lay,who]=TOUR[tour++%TOUR.length];if(s!==kept)letAll();
    if(id==='shop'){const m=freshMeta();Object.assign(m,{shows:60,tut:9});for(const R of ROOMS)m.open[R.id]=m.seen[R.id]=1;for(const k of KINDS)m.own[k]=1;for(const k in DOLLS)m.met[k]=1;m.crew=who;s=newWorld(m,(Math.random()*1e9)|0)}
    s.m.crew=who;cards=null;enter(s,id,lay);s.hands=s.t;s.evWait=6;s.m.evN=0;left=tour%TOUR.length===1?300:250;idle=wait=0;last=''},
   /* is somebody where this one can do something to them? */
   ready=i=>{if(i.cdT>0)return false;const on=(w,h)=>s.dolls.some(d=>!d.gone&&!d.held&&Math.abs(d.cx-i.x)<w&&d.cy>i.y-h&&d.cy<i.y),k=i.k;
    return k==='glove'?s.dolls.some(d=>!d.gone&&!d.held&&(d.cx-i.x)*i.f>16&&(d.cx-i.x)*i.f<112&&d.cy>400):k==='boing'||k==='toaster'||k==='corn'?on(26,76):k==='bath'?on(50,40)&&rnd(s)<.08:k==='tramp'?on(44,84)&&rnd(s)<.1:k==='seesaw'?on(70,110)&&rnd(s)<.12:k==='pom'?s.dolls.some(d=>!d.gone&&!d.held&&Math.abs(d.cx-i.x)<110&&d.cy>330)&&rnd(s)<.1:k==='fan'?!(i.on>0)&&on(240,120)&&rnd(s)<.02:k==='balloon'?on(90,110)&&rnd(s)<.03:false};
  return{
   start(){kept=s;end=fin;fin=null;tour=0;room();size();clean()},
   step(){if(--left<0&&!s.show&&!s.grab&&!cards||left<-120){room();return}wait--;
    const g=s.grab;if(g){/* up, along, and let go over the next thing */const d=aim-g.x;moveGrab(s,g.x+clamp(d,-13,13));if(lastXY)lastXY={x:g.x,y:y0};s.hands=s.t;if(--pull<0||g.t>.75&&Math.abs(d)<8&&g.y<190)release(s),lastXY=null,wait=8;return}
    const f=s.dolls.find(d=>d.fl&&!d.fl.end&&!d.hang&&!d.gone&&d.air>.16&&d.mode==='limp');
    if(f){s.tuck=f.cy<330||f.vy<0;if(s.tuck)s.hands=s.t;idle=0}else{s.tuck=false;idle++}
    if(s.evt&&s.evt.k==='pigeon'&&!s.evt.hit&&s.evt.x>130){popPigeon(s);return}if(s.parcel&&s.parcel.y>RH-60&&rnd(s)<.05){openParcel(s);return}
    if(wait>0)return;
    for(const i of s.items)if(ready(i)){tapItem(s,i);wait=9;return}
    const torn=s.dolls.find(d=>d.seam>0&&d.mode==='up');if(torn&&idle>4){pat(s,torn);wait=6;return}
    if(idle>7){const up=s.dolls.filter(d=>!d.gone&&!d.hang&&(d.mode==='up'||idle>50)),d=up.find(d=>d.id!==last)||up[0];if(!d)return;const h=d.p[1];if(!grab(s,h.x,h.y)||!s.grab||!s.grab.d){letGo(s);wait=5;return}
     last=s.grab.d.id;y0=h.y;lastXY={x:h.x,y:y0};pull=60;const L=s.items.filter(i=>!['fan','glove','pom','balloon'].includes(i.k)&&Math.abs(i.x-h.x)>40);aim=clamp((L.length?pick(s,L).x:pick(s,[90,310]))+rr(s,-9,9),40,RW-40)}},
   // a clean floor for somebody new. Anybody else is back in their own room, just as it was
   end(){s=kept;kept=null;fin=end;end=null;size();clean();s.hands=s.t}}})()
});
// The shelf of inventions slides when it is dragged with a mouse too, as a finger does by itself
{const t=document.getElementById('tiles');let d=null;
 t.addEventListener('pointerdown',e=>{d=e.pointerType==='mouse'?{x:e.clientX,s:t.scrollLeft,m:false}:null});
 window.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x;if(Math.abs(x)>6)d.m=true;if(d.m)t.scrollLeft=d.s-x});
 window.addEventListener('pointerup',()=>{const m=d?.m;d=null;if(m){t.dataset.slid=1;setTimeout(()=>delete t.dataset.slid,30)}});
 t.addEventListener('click',e=>{if(t.dataset.slid){e.stopPropagation();e.preventDefault()}},true);
 t.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){t.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}

})();
