/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access, chance from a seed, steps of 1/60 s. */
const DT=1/60,N=30,RP=6.5,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* how softly glass gives at a heat: nothing when it is dull, honey when orange, water when white */
const softAt=T=>{const a=clamp((T-.3)/.4,0,2);return Math.min(2.3,a*a*1.35)};
const volume=(r,y)=>{let v=0;for(let i=0;i<N;i++)v+=(y[i+1]-y[i])*(r[i]*r[i]+r[i]*r[i+1]+r[i+1]*r[i+1]);return v*Math.PI/3};
const blob=(R)=>{const r=[],y=[],a0=Math.asin(RP/R),c=R*Math.cos(a0);for(let i=0;i<=N;i++){const a=a0+(Math.PI-a0)*i/N;r.push(i===N?0:R*Math.sin(a));y.push(c-R*Math.cos(a))}return[r,y]};
/* a drop of glass on the pipe: rings from the pipe (0) to the tip (N). r and y are its outline, m the glass in each ring, T its heat */
const newGlass=(sand,R=19)=>{const[r,y]=blob(R),m=[],T=[],c=[];for(let i=0;i<=N;i++){const a=i<N?(r[i]+(r[i+1]||0))/2:1;m.push(Math.max(.25,a/12));T.push(.86);c.push(0)}
 return{r,y,m,T,c,V:volume(r,y),w:0,ph:0,tw:0,sand,t:0,air:1,out:0,dip:0,hy:[],inner:null,jack:0,pin:0,pot:0,potY:0,mould:0,rip:0,rib:0,beat:0,sing:0,pal:0,palB:0,knock:0,fires:0,ev:[],need:0}};
const tri=(a,k,fix0,end)=>{/* (1-k d2) x = a, first point held */const n=a.length,cp=new Array(n),dp=new Array(n);cp[0]=0;dp[0]=fix0;for(let i=1;i<n;i++){const last=i===n-1,A=last?-2*k[i]:-k[i],C=last?0:-k[i],B=1+2*k[i];if(last&&end===0){cp[i]=0;dp[i]=0;continue}const q=B-A*cp[i-1];cp[i]=C/q;dp[i]=(a[i]-A*dp[i-1])/q}for(let i=n-2;i>=0;i--)dp[i]-=cp[i]*dp[i+1];return dp};
const lenOf=G=>G.y[N];
const heat=G=>{let s=0;for(let i=4;i<=N;i++)s+=G.T[i];return s/(N-3)};
const TUNE={g:.00125,spin:.0056,sig:130,cool:.052,blow:44000,fire:.42};
/* one step of the glass by itself. blow 0..2, what comes down the pipe */
const flow=(G,blow)=>{const S=SAND[G.sand],{r,y,m,T}=G,sf=[],h=[],K=TUNE;let i;
 for(i=0;i<=N;i++){sf[i]=softAt(T[i])*S.soft*(i<6?.25+.125*i:1)}
 const ds=[];for(i=0;i<N;i++)ds[i]=Math.max(.4,Math.hypot(r[i+1]-r[i],y[i+1]-y[i]));
 for(i=0;i<=N;i++){const l=((ds[i-1]||ds[i])+(ds[i]||ds[i-1]))/2;h[i]=clamp(m[i]*26/(Math.max(4,r[i])*l),.12,4)}
 G.h=h;
 /* weight: every ring carries what hangs below it */
 let W=0;const wb=[];for(i=N;i>=0;i--){wb[i]=W;W+=m[i]}
 let sh=0;const hold=G.pin?0:1,w0=G.w*G.w*.0042;/* and turning lifts a thin neck back up */for(i=0;i<N;i++){const s=(sf[i]+sf[i+1])/2,dy=Math.max(0,y[i+1]-y[i]),st=Math.min(.9,K.g*S.sag*wb[i]*s*26/(Math.max(6,(r[i]+r[i+1])/2)*(h[i]+h[i+1])/2))*hold*clamp(((r[i]+r[i+1])/2-4)/9,0,1)*clamp((235-y[N])/70,0,1),up=Math.min(.9,w0*s)*clamp((38-(r[i]+r[i+1])/2)/24,0,1)*hold;sh+=(st-up)*dy*DT;y[i+1]+=sh;if(i)r[i]*=1-.22*st*DT}
 /* turning throws it outwards */
 const w2=Math.min(150,G.w*G.w)*K.spin*S.wide*(G.pin?.15:1);for(i=1;i<N;i++)r[i]*=1+w2*sf[i]*DT*clamp((104-r[i])/40,0,1);
 /* its own skin pulls it round */
 const kk=[],sg=K.sig*S.round;for(i=0;i<=N;i++){const d=((ds[i-1]||ds[i])+(ds[i]||ds[i-1]))/2;kk[i]=sg*sf[i]*DT/(d*d)}
 const r0=r.slice(),y0=y.slice();const rn=tri(r,kk,RP,0),yn=tri(y,kk,0,1);
 for(i=1;i<=N;i++){r[i]=rn[i];y[i]=yn[i]}
 for(i=1;i<N;i++){const a=r0[i+1]-r0[i-1],b=y0[i+1]-y0[i-1],l=Math.hypot(a,b)||1,q=sg*sf[i]*DT*(b/l)/Math.max(9,r0[i]);const e=Math.min(.5,q);r[i]-=e*b/l;y[i]+=e*a/l}
 /* breath */
 let s=0;for(i=3;i<=N;i++)s+=sf[i];s/=N-2;const g=Math.min(1.5,s);
 if(blow>0)G.V+=blow*K.blow*g*DT*(.35+.65*clamp(G.V/90000,0,1));else if(s>1.2)G.V-=Math.max(0,G.V-30000)*.02*(s-1.2)*S.back*DT;
 G.give=g;
 if(G.jack)squeeze(G,sf);if(G.pin){const d=G.pinY-y[N];y[N]=G.pinY;for(i=1;i<N;i++)y[i]+=d*Math.pow(i/N,3)}
 fit(G,sf);if(G.inner)keepOff(G);
 G.ph+=G.w*DT;G.w*=Math.exp(-DT*.24);
 /* it cools, thin places first */
 for(i=0;i<=N;i++)T[i]=Math.max(0,T[i]-K.cool*S.cool*(.25+T[i])*(.55+.3/Math.max(.35,h[i]))*DT);
 const Tn=T.slice();for(i=1;i<N;i++)T[i]=mix(Tn[i],(Tn[i-1]+Tn[i+1])/2,.05);
 G.t+=DT};
/* the air inside keeps its amount: thin and hot places give first */
const fit=(G,sf)=>{const{r,y}=G,M=G.mould?G.mouldOf:null;for(let it=0;it<3;it++){const dV=G.V-volume(r,y);if(Math.abs(dV)<2)break;const nx=[],ny=[],w=[];let A=0;for(let i=1;i<=N;i++){let a,b;if(i===N){a=-1;b=0}else{a=r[i+1]-r[i-1];b=y[i+1]-y[i-1]}const l=Math.hypot(a,b)||1;nx[i]=b/l;ny[i]=-a/l;if(i===N){nx[i]=0;ny[i]=1}const s=(sf[i]+.02)/Math.pow(clamp(G.h[i],.3,3),.35)*Math.min(1,i/3);const stop=M&&r[i]>=mouldR(M,y[i])-.3&&dV>0;w[i]=stop?.02:s;const area=Math.PI*(r[i]+.5)*Math.hypot(a,b);A+=area*w[i]}
  const la=clamp(dV/Math.max(1,A),-6,6);for(let i=1;i<=N;i++){const d=clamp(la*w[i],-1.2,1.2);if(i<N)r[i]=Math.max(1.5,r[i]+d*nx[i]);y[i]+=d*ny[i]}if(M)press(G,M)}
 for(let i=1;i<=N;i++){const lo=Math.max((r[i]-RP)*.3,i<4?i*.8:0);if(i<N&&y[i]<lo)y[i]=lo;if(i<N-4&&r[i]<5)r[i]=5}
 if(M){const v=volume(r,y);if(G.V>v*1.02)G.V=v*1.02}};
const mouldR=(M,y)=>{if(y<=M[0][0])return M[0][1];for(let i=1;i<M.length;i++)if(y<=M[i][0])return mix(M[i-1][1],M[i][1],(y-M[i-1][0])/(M[i][0]-M[i-1][0]||1));return 0};
const press=(G,M)=>{const L=M[M.length-1][0];for(let i=1;i<=N;i++){if(G.y[i]>L)G.y[i]=L;const q=mouldR(M,G.y[i]);if(i<N&&G.r[i]>q)G.r[i]=Math.max(1.5,q)}};
/* radius of an outline at a height, the widest if it folds */
const radiusAt=(r,y,q)=>{let b=0;for(let i=0;i<N;i++){const a=y[i],c=y[i+1];if((q>=a&&q<=c)||(q<=a&&q>=c)){const t=c===a?0:(q-a)/(c-a);b=Math.max(b,mix(r[i],r[i+1],t))}}return b};
const Q=48,YM=228;const outline=(r,y)=>{const o=[];for(let i=0;i<Q;i++)o.push(+radiusAt(r,y,(i+.5)*YM/Q).toFixed(1));return o};
const alike=(a,b)=>{let p=0,q=0;for(let i=0;i<Q;i++){p+=Math.min(a[i],b[i]);q+=Math.max(a[i],b[i])}return q?p/q:0};
/* the lamp may stand a little higher or lower: the best place for the shadow, and how alike the two are there */
const SH=YM/Q;const bestFit=(a,b)=>{let s=-1,at=0;for(let d=-4;d<=4;d++){let p=0,q=0;for(let i=0;i<Q;i++){const u=b[i-d]||0;p+=Math.min(a[i],u);q+=Math.max(a[i],u)}const v=(q?p/q:0)-Math.abs(d)*.006;if(v>s){s=v;at=d}}return[s,at*SH]};

/* the tongs close on one height; turning in them makes the neck */
const squeeze=(G,sf)=>{for(let i=1;i<N;i++){const d=Math.abs(G.y[i]-G.jackY)/11;if(d<1.6){const e=Math.exp(-d*d*1.6);G.r[i]+=(7-G.r[i])*Math.min(.12,e*(sf[i]*.5+.1)*(.25+Math.min(9,Math.abs(G.w))*.32)*DT*(G.r[i]>7?1:0))}}G.w*=Math.exp(-DT*.2)};
/* a bubble inside keeps the outer one from falling in on it */
const keepOff=G=>{const I=G.inner,L=I.y[N]+5;for(let i=1;i<=N;i++){if(i<N){const q=radiusAt(I.r,I.y,G.y[i]);if(q&&G.r[i]<q+4)G.r[i]=q+4}}if(G.y[N]<L)G.y[N]=L};

/* twelve kinds of sand. soft: how easily it gives, sag: how much it hangs, wide: how far turning throws it, round: how hard its skin pulls, cool: how fast it goes dull, back: how much it shrinks when it runs */
const SD=(id,name,say,tint,o)=>({id,name,say,tint,soft:1,sag:1,wide:1,round:1,cool:1,back:1,warm:1,...o});
const SAND=Object.fromEntries([
 SD('beach','Beach sand','From just outside. Honest.',[168,205,176],{}),
 SD('night','Night sand','Keeps its heat a long time.',[92,128,214],{cool:.62,warm:.85}),
 SD('rust','Rust sand','Gets hot at once, and shows off.',[222,140,62],{soft:1.3,warm:1.4,cool:1.12}),
 SD('bath','Bath sand','Light. Hardly hangs at all.',[104,206,208],{sag:.45}),
 SD('rose','Rose sand','Its skin pulls it round.',[234,140,160],{round:1.8}),
 SD('storm','Storm sand','Sets fast. No second thoughts.',[150,140,186],{cool:1.6,warm:1.5}),
 SD('honey','Honey sand','Slow. Forgives nearly everything.',[238,190,80],{soft:.62,cool:.8}),
 SD('moss','Moss sand','Loves to grow long.',[104,166,86],{sag:1.8}),
 SD('milk','Milk sand','Calm, and a little cloudy.',[236,228,212],{soft:.85,round:1.3,sag:.8}),
 SD('dune','Dune sand','Throws itself wide.',[236,112,78],{wide:1.7}),
 SD('ash','Ash sand','What was left of a good fire.',[150,152,150],{cool:.75,wide:.7}),
 SD('star','Star sand','Swept from under the lighthouse.',[244,236,190],{cool:.6,warm:1.2,round:1.15})
].map(s=>[s.id,s]));
const SANDS=Object.keys(SAND);
/* eight benches, one new thing each */
const BENCH=[
 {id:'jack',name:'The tongs',sand:'night'},{id:'hand',name:'The hot rod',sand:'bath'},{id:'pot',name:'The colour pot',sand:'rust'},{id:'pin',name:'The pincers',sand:'rose'},
 {id:'dip',name:'The second skin',sand:'honey'},{id:'mould',name:'The pear wood mould',sand:'moss'},{id:'sing',name:'Sand that sings',sand:'milk'},{id:'pal',name:'Two pipes, one breath',sand:'dune'}];
/* moulds, as [height, radius] */
const MOULD={square:[[0,9],[26,10],[34,52],[128,52],[132,40]],tower:[[0,9],[22,12],[40,34],[150,42],[154,30]],pond:[[0,9],[20,10],[30,78],[82,78],[88,60]],hive:[[0,9],[18,16],[24,40],[50,40],[52,54],[82,54],[84,60],[116,60],[120,46]],ring:[[0,9],[24,12],[30,66],[60,82],[92,66],[96,50]]};
/* what an order's outline is: the glass a steady hand gets by doing this. b blow to a size (thousands) while turning at a speed, r rest hot for seconds at a speed, j tongs at a height for seconds, p colour up to a height, k twist by turns, d second skin, m mould and blow */
const bakeAll={};
const bake=o=>{const key=JSON.stringify([o.do,o.tools]);if(bakeAll[key])return bakeAll[key];const G=newGlass('beach');const out={};const warm=()=>{const h=heat(G);if(h<.56)G.go=1;if(h>.78)G.go=0;if(G.go)for(let i=0;i<=N;i++)G.T[i]=Math.min(1,G.T[i]+.4*DT)};const hy=[];
 for(let[op,a,b,c]of o.do){if(op==='b'){for(let k=0;k<2400&&G.V<a*1e3;k++){G.w=b;warm();flow(G,1)}}
  else if(op==='r')for(let k=0;k<a*60;k++){G.w=b;warm();flow(G,0)}
  else if(op==='j'){G.jack=1;G.jackY=out.jack=a;for(let k=0;k<b*60;k++){G.w=c||6;warm();flow(G,0)}G.jack=0}
  else if(op==='p'){a=Math.min(a,G.y[N]*.7);/* never lower than the glass itself */for(let i=0;i<=N;i++)if(G.y[i]>a)G.c[i]=1;out.pot=a}
  else if(op==='k'){out.pin=a*TAU}
  else if(op==='h')hy.push([Math.min(a,G.y[N]*.66),b]);
  else if(op==='d'){out.inner={r:G.r.slice(),y:G.y.slice()};out.innerO=outline(G.r,G.y);dipIn(G)}
  else if(op==='m'){G.mould=1;G.mouldOf=MOULD[a];out.mould=a;for(let k=0;k<60*14;k++){G.w=3;warm();flow(G,k<60*11?1:0)}G.mould=0}}
 out.hand=hy;if(out.pot)out.pot=edge(G);out.r=G.r.map(v=>+v.toFixed(1));out.y=G.y.map(v=>+v.toFixed(1));out.o=outline(G.r,G.y);out.L=G.y[N];out.V=G.V;out.W=Math.max(...G.r);if(out.jack){let k=1,b=1e9;for(let i=1;i<N/2;i++)if(G.r[i]<=b){b=G.r[i];k=i}out.neck=G.y[k]}return bakeAll[key]=out};
/* how high the colour reaches, by the ring where it begins */
const edge=G=>{let i=G.c.findIndex(c=>c>.5);return i<0?999:i?(G.y[i]+G.y[i-1])/2:0};
const dipIn=G=>{G.inner={r:G.r.slice(),y:G.y.slice(),c:G.c.slice()};const L=G.y[N];for(let i=1;i<=N;i++){G.r[i]=i<N?G.r[i]+7:0;G.y[i]+=6*i/N;G.m[i]=G.m[i]*.6+ (i<N?G.r[i]/14:.6);G.T[i]=.9}G.c.fill(0);G.V=volume(G.r,G.y)};

/* the order while it is on the pipe */
const startBlow=(o,sand)=>{const G=newGlass(sand);G.o=o;G.aim=o.do?bake(o):null;G.tools=o.tools||[];G.sing=o.sing?1:0;G.need=o.pal?1:0;G.jackY=G.aim&&G.aim.jack||38;G.blow=0;G.pant=0;G.lung=1;if(o.old){/* somebody else's glass, begun long ago and gone cold */const A=bake(o.old);G.r=A.r.slice();G.y=A.y.slice();G.V=A.V;G.T.fill(.12);G.m=G.m.map((m,i)=>i<N?1.2+A.r[i]/9:1);G.old=1}G.near=0;return G};
const say=(G,k,o)=>G.ev.push({k,...o});
const spinBy=(G,d)=>{if(!G.out)G.w=clamp(G.w+d,-13,13)};
const fire=G=>{if(G.out)return;G.dip=Math.min(2.1,G.dip+.95);G.fires++;say(G,'fire')};
/* the rod goes up and down along the glass by itself */
const rodY=G=>{const L=G.y[N];return clamp(L*(.5+.34*Math.sin(G.t*1.55)),16,L-8)};
const beatOf=G=>Math.sin(G.t*TAU/1.7),palOf=G=>{const q=G.t%4.2;return q<1.9?Math.min(1,q*4,(1.9-q)*4):0};
const useTool=(G,k)=>{if(G.out||!G.tools.includes(k))return;const L=G.y[N];
 if(k==='jack'){G.jack=G.jack?0:1;say(G,'jack',{on:G.jack})}
 else if(k==='pin'){G.pin=G.pin?0:1;G.pinY=L;say(G,'pin',{on:G.pin})}
 else if(k==='pot'){if(G.pot){G.pot=0;say(G,'potstop')}else{G.pot=1;G.potY=L+12;G.c.fill(0);say(G,'pot')}}
 else if(k==='mould'){const M=MOULD[G.aim&&G.aim.mould||G.mouldPick||'square'];G.mould=G.mould?0:1;G.mouldOf=M;if(G.mould){G.jack=0;G.pin=0;press(G,M);G.V=Math.min(G.V,volume(G.r,G.y)*1.02)}else if(volume(G.r,G.y)>150e3)G.rib=1;say(G,'mould',{on:G.mould})}
 else if(k==='dip'){if(G.inner||G.V<60e3){say(G,'nodip');return}dipIn(G);G.jack=0;say(G,'dip')}
 else if(k==='hand'){const y=rodY(G),max=G.aim?G.aim.hand.length:2;let b=0;for(let i=1;i<N;i++)if(Math.abs(G.y[i]-y)<Math.abs(G.y[b]-y))b=i;if(G.T[b]<.34){say(G,'cold');return}if(G.hy.length>=max)G.hy=[];G.hy.push({i:b,side:G.hy.length%2?-1:1});say(G,'hand',{y})}};
const step=G=>{if(G.out)return;const S=SAND[G.sand];let b=0;
 if(!G.blow)G.pant=0;/* out of breath: nothing more until the finger lets go */if(G.blow&&G.lung>0&&!G.pant){b=1;G.lung=Math.max(0,G.lung-DT/5.5);if(!G.lung){G.pant=1;say(G,'puffed')}}else G.lung=Math.min(1,G.lung+DT/(G.blow?9:1.6));
 G.puff=b;
 if(G.sing){const q=beatOf(G);if(b){if(q>-.15){b*=1.35;G.rip=Math.max(0,G.rip-.1*DT)}else{b*=.55;G.rip=Math.min(1,G.rip+.55*DT)}}}
 G.palB=0;if(G.need){const q=palOf(G);G.palB=q;b=b&&q>.3?1.7:b||q>.3?.13:0}
 if(G.dip>0){G.dip-=DT;const L=G.y[N];for(let i=0;i<=N;i++)G.T[i]=Math.min(.96,G.T[i]+TUNE.fire*S.warm*(.6+.5*G.y[i]/L)*DT);if(G.sing)G.rip=Math.max(0,G.rip-.12*DT)}
 if(G.mould)for(let i=0;i<=N;i++)G.T[i]=Math.max(0,G.T[i]-.012*DT);
 flow(G,b);
 if(G.pin)G.tw+=G.w*Math.min(1.2,G.give)*DT*.7;
 if(G.pot){G.potY-=30*DT;for(let i=0;i<=N;i++)if(G.y[i]>G.potY)G.c[i]=1;if(G.potY<20){G.pot=0;say(G,'potstop')}}
};
/* how near: the outline is most of it, the new thing is the rest */
const judge=G=>{const A=G.aim;if(!A)return{s:1,ex:{},sh:0};const o=outline(G.r,G.y),ex={},[s0,sh]=bestFit(o,A.o);if(A.jack){const y=A.neck,a=Math.max(4,radiusAt(G.r,G.y,y+sh)),b=Math.max(4,radiusAt(A.r,A.y,y));ex.jack=clamp(1.12-Math.abs(a-b)/18,0,1)}
 if(A.hand.length){let q=0;A.hand.forEach(([y],n)=>{const h=G.hy[n];if(h)q+=clamp(1.15-Math.abs(G.y[h.i]-y-sh)/26,0,1)});ex.hand=q/A.hand.length}
 if(A.pot)ex.pot=G.c.some(c=>c)?clamp(1.12-Math.abs(edge(G)-A.pot-sh)/34,0,1):0;
 if(A.pin)ex.pin=clamp(1.12-Math.abs(Math.abs(G.tw)-A.pin)/(A.pin*.8),0,1);
 if(A.inner)ex.dip=G.inner?clamp(alike(outline(G.inner.r,G.inner.y),A.innerO)*1.06,0,1):0;
 if(G.sing)ex.sing=clamp(1.05-G.rip,0,1);
 const k=Object.values(ex);let s=clamp(s0*1.035,0,1);if(k.length)s=s*.68+k.reduce((a,b)=>a+b,0)/k.length*.32;return{s,s0,ex,sh}};
const tierOf=s=>s>=.94?3:s>=.86?2:s>=.72?1:0;
const knock=G=>{if(G.out)return;G.out=1;G.pot=G.jack=G.pin=0;const j=judge(G);G.score=j.s;G.tier=tierOf(j.s);G.ex=j.ex;say(G,'knock');return j};
/* what is kept of a finished glass: enough to draw it again */
const keep=(G,o)=>({n:o.n,t:G.o.free?3:G.tier,s:G.sand,p:G.r.map(v=>Math.round(v)),q:G.y.map(v=>Math.round(v)),...(G.c.some(c=>c)?{e:G.c.findIndex(c=>c>.5)}:{}),...(G.hy.length?{h:G.hy.map(h=>[h.i,h.side])}:{}),...(Math.abs(G.tw)>.5?{w:+G.tw.toFixed(1)}:{}),...(G.inner?{i:[G.inner.r.map(v=>Math.round(v)),G.inner.y.map(v=>Math.round(v))]}:{}),...(G.rib?{b:1}:{}),...(G.rip>.3?{r:+G.rip.toFixed(1)}:{}),...o});

/* who comes in */
const WHO={pell:'Mrs Pell',sunday:'Old Tom Sunday',nell:'Nell',bram:'Bram the ferryman',wick:'Wick',mado:'Mado the baker',finn:'Finn',greta:'Captain Greta',judge:'Judge Oskar',quill:'Dr Quill',ivo:'Ivo',tilda:'Tilda',stilt:'Mr Stilt',loom:'Miss Loom'};
/* an order: who, its name, what they ask, how it comes out (three lights, one or two), and what somebody does with it when it comes out as something else. fx is what lives in it */
const O=(who,name,ask,good,ok,odd,fx,doing,more)=>({who,name,ask,good,ok,odd,fx,do:doing,...more});
const ORDERS=[[
 O('pell','A bottle for a shout','A bottle for a shout. A small one. I am saving it.','HEY! Oh, that is loud. Oh, that is good.','It shouts, but politely.',['A bottle for a cough','The doctor next door is delighted.'],'shout',[['b',330,4.5]],{tools:[]}),
 O('sunday','A jar for a Sunday','I want to keep a Sunday. They go off so fast.','Listen. Bacon, and nobody in a hurry.','It keeps until about four o\'clock.',['A jar for a Tuesday','Nobody minds if a Tuesday leaks.'],'sun',[['b',420,2],['r',5,0]],{tools:[]}),
 O('nell','A bed for a tooth','My tooth needs somewhere flat to wait.','It is lying down! It looks comfy.','It rolls a bit. It is only a tooth.',['A bed for a pea','A princess took it. She slept badly.'],'tooth',[['b',330,8],['r',2.5,8]],{tools:[]}),
 O('bram','A bottle for fog','Fog. But give it a neck, or it gets out.','In it goes. I can see the other side!','Most of it stays in.',['A bottle for steam','The laundry wanted one just like it.'],'fog',[['b',470,3.5],['r',3,0],['j',36,3.5]],{tools:['jack']}),
 O('wick','The first ring','I keep the lighthouse. It has been dark for years. It needs eight rings of glass.','One ring. She would have liked it.','It fits, if I lean on it.',['A very serious paperweight','Holds down the tide tables.'],'ring',[['b',560,6],['j',26,3,7]],{tools:['jack'],lens:1})
],[
 O('mado','A jug for the smell of bread','A jug, please. The smell of bread keeps leaving with the customers.','Mmm. Pour me a slice.','It smells of toast. Close.',['A jug for the smell of rain','The garden people fought over it.'],'steam',[['b',430,3],['r',5,1],['h',66,1]],{tools:['hand']}),
 O('finn','A mug for one fish','I am a fisherman who is afraid of fish. I would like to start with a small one.','He waved. I think he waved.','We are looking at each other.',['A mug for no fish','Finn says that is also a start.'],'fish',[['b',500,5],['h',50,1]],{tools:['hand']}),
 O('greta','A cup for the last sip','There is always one last sip. I never know where to put it.','Still one left. Still one left. Ha!','It lasts nearly all evening.',['A cup for the first sip','The café bought it on the spot.'],'sip',[['b',290,1],['r',9,0],['h',84,1]],{tools:['hand']}),
 O('judge','A cup with two sides','Two handles. I like both sides to hold it.','Agreed. And agreed.','One side has a better grip. I shall allow it.',['A cup for one side','Sold to somebody who is always right.'],'scale',[['b',470,4],['h',54,1],['h',54,-1]],{tools:['hand']}),
 O('wick','The second ring','Ottilie made the old lamp glass. She never finished the last piece.','Two. It nearly hums.','Two. It rattles, like me.',['A doorknob for a giant','No giant has complained.'],'ring',[['b',640,6.5],['h',46,1],['h',46,-1]],{tools:['hand'],lens:1})
],[
 O('quill','Half a sunset','I collect weather. A sunset, please, but only the bottom half.','There it goes. And there it goes again.','More of a pink evening. I will take it.',['Half a sunrise','You only have to turn it round.'],'sunset',[['b',460,3],['p',52],['r',1.5,3]],{tools:['pot']}),
 O('ivo','A jar for honey to come','I keep bees. I have no bees yet. The jar should be hopeful.','Bzz. Did you hear that? Bzz!','One bee came to look. She said maybe.',['A jar for pickles','Pickles need no hope at all.'],'bee',[['b',560,1.5],['r',2.5,0],['p',62],['r',1,1]],{tools:['pot']}),
 O('tilda','Ink for a letter','Blue at the bottom, clear on top. For a letter I have not dared to write.','Dear... there. I have begun.','It writes. It blots when I am nervous.',['Ink for a shopping list','Eggs. Eggs. Eggs. It is very sure.'],'ink',[['b',340,7],['p',28],['j',22,2.5,7]],{tools:['pot','jack']}),
 O('stilt','A puddle with a sky','I am a heron. I require a puddle. With its own sky, naturally.','Clouds. In MY puddle. Excellent.','The sky is a bit low, but so am I.',['A puddle for boots','A child stood in it all morning.'],'cloud',[['b',520,8],['p',26],['r',1,8]],{tools:['pot']}),
 O('wick','The third ring','Ships used to turn here at night. Now they just stop, and wait for morning.','Three. A boat hooted!','Three. A boat coughed.',['A lamp for a cellar','The potatoes can see now.'],'ring',[['b',660,4.5],['p',60],['r',1,4.5]],{tools:['pot'],lens:1})
],[
 O('nell','The last of the bath','You know when the bath goes round and round? That. To keep.','Glug glug glug glug GLUG!','It goes round. It does not glug.',['The last of the soup','Goes round just as well.'],'whirl',[['b',360,3],['k',2]],{tools:['pin']}),
 O('loom','A stair for a small ghost','I haunt the pier. I miss stairs. A small one would do.','Up... and down... and up. Thank you.','One step creaks. That is the best one.',['A stair for a mouse','Three mice and a piano went up it.'],'ghost',[['b',330,1],['r',9,0],['k',2.5]],{tools:['pin']}),
 O('quill','A wind from the west','One west wind. Do not shake it.','Hold on to your hat. Oh. Too late.','A breeze. It has plans.',['A draught','Fits under any door.'],'wind',[['b',480,5.5],['k',2.5]],{tools:['pin']}),
 O('judge','The long way round','In my work everybody wants it short. I would like the long way round.','And furthermore... and furthermore...','Quite long. I skipped a bit.',['A short cut','The postman cried with joy.'],'scale',[['b',400,1.5],['r',8,0],['j',44,3],['k',3]],{tools:['pin','jack']}),
 O('wick','The fourth ring','Half way. Ottilie said twisted glass throws light further. Round corners, even.','Four. I saw my own kitchen from here.','Four. I saw most of my kitchen.',['A very bright doorstop','The door is proud of it.'],'ring',[['b',640,5.5],['k',2.5]],{tools:['pin'],lens:1})
],[
 O('sunday','A Sunday inside a Monday','A Sunday, with a Monday round it. So I have something to look forward to.','There it is, right in the middle!','I can just make it out by lunch.',['A Monday inside a Monday','Bought by an office.'],'sun',[['b',170,3],['d'],['b',520,3]],{tools:['dip']}),
 O('bram','A sea in a sea','A small sea inside a big one. In case I run out.','Both have waves. The little one is trying so hard.','They splash each other.',['A pond in a pond','The frogs find it confusing.'],'waves',[['b',150,7],['d'],['b',560,6.5]],{tools:['dip']}),
 O('tilda','A secret','I have a secret. Put something round it. Then something round that.','I shall never tell. Look how well it does not tell!','It whispers a little at night.',['A rumour','All over town by noon.'],'heart',[['b',130,1],['r',3,0],['d'],['b',480,1.5],['r',4,0]],{tools:['dip']}),
 O('pell','An echo','You kept my shout so nicely. Now I would like the echo.','HEY! ...hey! ...hey! ...hey!','HEY! ...pardon?',['An answer','It says "Fine, thanks" to everything.'],'shout',[['b',200,3],['d'],['b',600,4],['j',30,3]],{tools:['dip','jack']}),
 O('wick','The fifth ring','She left one breath in the old glass and went out to look at the sea. That was all.','Five. Warm as a hand.','Five. Lukewarm as a hand.',['A lamp in a lamp','For people who lose lamps.'],'ring',[['b',240,5],['d'],['b',700,6]],{tools:['dip'],lens:1})
],[
 O('mado','Something square','Everything I own is round. Buns. Pans. Me. Make me something square.','Corners! Real corners! Oh, feel them!','Square-ish. Like a tired bun.',['Something round','I have a place for that. Everywhere.'],'steam',[['m','square']],{tools:['mould']}),
 O('greta','A bottle for a ship','My ship never leaves. Perhaps it would, if it were small.','She has set sail! Come back! No, go on!','She is thinking about it.',['A bottle for a rowing boat','It rowed off without a word.'],'ship',[['m','tower']],{tools:['mould']}),
 O('stilt','A pond with shoulders','My puddle was a success. I now require a pond. With shoulders.','I stand in it. People stare. Good.','One shoulder is shy.',['A foot bath','I am a heron. It is the same thing.'],'cloud',[['m','pond']],{tools:['mould']}),
 O('ivo','A house for one bee','She said yes! She wants three floors.','She has hung up curtains.','She lives on the ground floor and is happy.',['A house for one wasp','He is very sorry about everything.'],'bee',[['m','hive']],{tools:['mould']}),
 O('wick','The sixth ring','This one has edges. The light should know where to go.','Six! It threw a rainbow at the cat.','Six. It threw something at the cat.',['A cake stand','Mado has put a square cake on it.'],'ring',[['m','ring']],{tools:['mould'],lens:1})
],[
 O('pell','A low note','They say this sand sings. I would like a low note. I used to have one.','Mmmmmmm. There you are, old friend.','A little high. So was I, at first.',['A sneeze','In B flat.'],'note',[['b',640,2.5],['r',3,1]],{tools:[],sing:1}),
 O('loom','A song for the pier','Something to hum to the pier at night. It worries.','It is asleep. Listen, not a creak.','It is dozing.',['A song for a shed','Sheds are not fussy.'],'note',[['b',430,1],['r',7,0],['j',48,3]],{tools:['jack'],sing:1}),
 O('finn','The sound of the sea','The sound of the sea, please. Without the sea in it.','Shhhh. Shhhh. No fish at all!','Shhhh. And one small blub.',['The sound of a tap','Dripping, too. Remarkable.'],'waves',[['b',540,8]],{tools:[],sing:1}),
 O('nell','My laugh, for later','I want to keep my laugh. Grown-ups lose theirs.','Hahaha! It got me! Hahaha!','Hihi. It is a bit shy.',['A hiccup','For later. Hic.'],'laugh',[['b',450,5],['p',46]],{tools:['pot'],sing:1}),
 O('wick','The seventh ring','I hum when I polish the lamp. Ottilie hummed too. I never asked what.','Seven. That is it. That is the tune.','Seven. That is nearly the tune.',['A dinner bell','The gulls come at once.'],'ring',[['b',690,6],['h',44,1],['h',44,-1]],{tools:['hand'],sing:1,lens:1})
],[
 O('judge','A very big yes','I have said no for forty years. I want one yes. A big one. My clerk will help you blow.','YES! Good heavens. YES!','Yes, on the whole.',['A very big perhaps','Framed, and hung in the court.'],'heart',[['b',780,3]],{tools:[],pal:1}),
 O('quill','A thunderstorm','A whole one. It takes two to fill it. I brought my own lungs.','BOOM! My eyebrows! Wonderful!','A rumble. My tea shook.',['A light shower','For the ferns. The ferns wept.'],'storm',[['b',760,5.5],['p',56]],{tools:['pot'],pal:1}),
 O('greta','A wind to leave by','The ship is ready. I am ready. We only need the wind.','Cast off! CAST OFF! Oh, we are really going!','We got as far as the café.',['A wind to stay by','It blows gently towards home.'],'wind',[['b',740,2],['r',1,0],['k',2]],{tools:['pin'],pal:1}),
 O('sunday','All the Sundays','Every one I ever had. There were a lot. I counted wrong, so make it big.','They are all here. Even the rainy ones.','Most of them. The best ones came.',['A bank holiday','Unexpected. Everyone went to the beach.'],'sun',[['b',820,4],['j',30,3.5]],{tools:['jack'],pal:1}),
 O('wick','The eighth ring','The last ring. After this there is only her piece left. I have kept it in a drawer.','Eight. My hands are shaking. Look.','Eight. It fits. Everything fits.',['A crown for a snowman','He wore it until March.'],'ring',[['b',800,7]],{tools:[],pal:1,lens:1})
]];
ORDERS.forEach((b,i)=>b.forEach((o,k)=>{o.n=i*5+k;o.bench=i}));
const LAST=O('wick','Ottilie\'s glass','Here it is. She blew once, and then she looked at the sea. Her breath is still in it. Breathe with her.','','',['',''],'lamp',[['b',860,4.5],['r',1.5,3]],{tools:[],pal:1,n:40,old:{do:[['b',210,2]]},last:1});
const orderOf=n=>n===40?LAST:ORDERS[Math.floor(n/5)][n%5];
/* strange orders, without end */
const ODD_A=['A bottle for','A jar for','A bowl for','Somewhere to keep','A home for','A glass for'],ODD_B=[['a yawn','fog'],['the smell of snow','cloud'],['a lost button','heart'],['the end of a story','ghost'],['a cat\'s opinion','laugh'],['a door that slammed','shout'],['a good idea','sun'],['a wave goodbye','waves'],['the word "nearly"','ink'],['a birthday','heart'],['a long look','sunset'],['a short nap','note'],['somebody\'s courage','ring'],['a rumble','storm'],['a kite\'s memory','wind'],['the first frog','bee'],['a thank you','sun'],['a joke nobody got','laugh'],['a very small moon','ring'],['four o\'clock','sun'],['an old promise','heart'],['the inside of a drum','note'],['one more minute','whirl'],['a hello','shout']],
 ODD_C=['Do not ask.','It is for a friend.','It has to be this one.','I will know it when I see it.','I walked all night.','It is urgent, in a slow way.','You are the only one I asked.','The last one broke. It was not my fault.','I have wanted one since I was four.','Can you do it before the tide?'],
 ODD_G=['Perfect. I have no more questions.','It works! Of course it works.','I will tell the others. There are others.','Oh! It is looking at me.','That is the one. How did you know?'],ODD_O=['It nearly does what it should. So do I.','I can work with this.','It has a mind of its own. Good.'],ODD_X=['Something else entirely','Three people want it.'];
const strange=(n)=>{const R=rng(n*7919+13),pick=a=>a[Math.floor(R()*a.length)],b=pick(ODD_B),W=Object.keys(WHO),t=[],V=Math.round(280+R()*520),w=+(R()*8).toFixed(1),d=[];const kind=Math.floor(R()*8),sing=R()<.25?1:0,pal=!sing&&V>600&&R()<.5?1:0;
 if(kind===5){d.push(['m',pick(Object.keys(MOULD))]);t.push('mould')}else{if(kind===4){d.push(['b',Math.round(V*.3),w],['d']);t.push('dip')}d.push(['b',V,w]);if(w<2)d.push(['r',Math.round(R()*5),0]);if(kind===0||kind===6){d.push(['j',28+Math.round(R()*12),3]);t.push('jack')}if(kind===2||kind===6){d.push(['p',34+Math.round(R()*24)]);t.push('pot')}if(kind===3){d.push(['k',+(1.5+R()*2.5).toFixed(1)]);t.push('pin')}if(kind===1){const y=44+Math.round(R()*14);d.push(['h',y,1]);if(R()<.5)d.push(['h',y,-1]);t.push('hand')}}
 return O(pick(W.filter(w=>w!=='wick'||1)),pick(ODD_A)+' '+b[0],pick(ODD_C),pick(ODD_G),pick(ODD_O),ODD_X,b[1],d,{tools:t,sing,pal,n:100+n,strange:1})};

/* what is saved. done: lights per order. at: the benches that are open */
const freshBook=()=>({v:1,done:{},tries:{},sand:'beach',own:['beach'],shelf:[],seen:{},end:0,odd:0,made:0,mute:0,seed:0});
const mend=o=>{const b=freshBook();if(!o||typeof o!=='object'||o.v!==1)return b;const num=(v,a,z)=>typeof v==='number'&&v>=a&&v<=z&&isFinite(v);
 for(const k of['done','tries'])if(o[k]&&typeof o[k]==='object')for(const n in o[k])if(/^\d+$/.test(n)&&+n<=40&&num(o[k][n],0,99))b[k][n]=k==='done'?Math.min(3,Math.floor(o[k][n])):Math.floor(o[k][n]);
 if(Array.isArray(o.own))b.own=[...new Set(['beach',...o.own.filter(s=>SANDS.includes(s))])];if(b.own.includes(o.sand))b.sand=o.sand;
 if(Array.isArray(o.shelf))b.shelf=o.shelf.filter(g=>{const arr=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>num(v,-20,400));const whole=(v,a,z)=>Number.isInteger(v)&&v>=a&&v<=z,opt=(v,f)=>v===undefined||f(v),str=s=>typeof s==='string',glass=(p,q)=>arr(p,N+1)&&arr(q,N+1)&&p.every(v=>v>=0)&&Math.max(...p)>1&&q[N]>1;
  return g&&typeof g==='object'&&glass(g.p,g.q)&&SANDS.includes(g.s)&&whole(g.n,-1,1e9)&&(g.n>=0&&g.n<=40||str(g.a)&&!!g.a)&&whole(g.t,0,3)&&opt(g.i,i=>Array.isArray(i)&&glass(i[0],i[1]))&&opt(g.h,h=>Array.isArray(h)&&h.every(k=>Array.isArray(k)&&whole(k[0],0,N)&&(k[1]===1||k[1]===-1)))&&opt(g.e,v=>whole(v,0,N))&&opt(g.w,v=>num(v,-1e4,1e4))&&opt(g.r,v=>num(v,0,1))&&opt(g.a,str)&&opt(g.u,str)&&opt(g.f,str)}).slice(-90);
 if(o.seen&&typeof o.seen==='object')for(const k in o.seen)if(/^[a-z]{1,8}$/.test(k)&&num(o.seen[k],0,1e6))b.seen[k]=o.seen[k];
 for(const k of['end','odd','made','mute','seed'])if(num(o[k],0,2e9))b[k]=Math.floor(o[k]);return b};
/* a bench opens when the ring of the one before it is in the lamp */
const rings=B=>ORDERS.filter(b=>B.done[b[4].n]).length;
const openBench=B=>{let b=0;while(b<7&&B.done[ORDERS[b][4].n])b++;return b};
/* who is waiting: up to three. The ring comes once three others of its bench are served */
const waiting=B=>{const b=openBench(B),l=[];if(rings(B)>=8&&!B.end)l.push(LAST);const now=ORDERS[b].filter(o=>!B.done[o.n]);const ring=now.find(o=>o.lens),rest=now.filter(o=>!o.lens);if(ring&&rest.length<=1)l.push(ring);l.push(...rest);if(l.length<3)for(let k=0;k<b&&l.length<3;k++)for(const o of ORDERS[k])if(!B.done[o.n]&&l.length<3)l.push(o);if(B.end)for(let i=0;l.length<3;i++)l.push(strange(B.odd*3+i));return l.slice(0,3)};
const lights=B=>Object.values(B.done).reduce((a,b)=>a+b,0);
/* hand it over. After two that came out as something else, a third is always taken as it is */
const LIGHTGIFT=[[20,'ash'],[40,'storm']];
const serve=(B,G)=>{const o=G.o,res={tier:G.tier,gifts:[]};B.made++;if(o.free)return res;const n=o.n,had=B.done[n]||0;
 if(o.strange){if(G.tier)B.odd++;else{B.odd++}}else{B.tries[n]=(B.tries[n]||0)+1;let t=G.tier;if(!t&&B.tries[n]>=3)t=res.mercy=1;if(o.last&&!t)t=1;if(t>had)B.done[n]=t;res.tier=t;if(o.last){B.end=1;res.gifts.push('star')}
  if(o.lens&&t&&!had)res.gifts.push(BENCH[o.bench].sand);for(const[l,s]of LIGHTGIFT)if(lights(B)>=l)res.gifts.push(s)}
 res.gifts=res.gifts.filter(s=>!B.own.includes(s));B.own.push(...res.gifts);return res};
/* END SIM */

/* ---------- oil paint. Everything that stands still is drawn plainly once and then painted over, stroke by stroke */
const rgb=(c,a)=>a===undefined?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,mixc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const mk=(w,h,d=1)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));const q=c.getContext('2d');q.scale(d,d);q.lineCap=q.lineJoin='round';return[c,q]};
const oil=(c,sizes,seed,o={})=>{const w=c.width,h=c.height,src=c.getContext('2d').getImageData(0,0,w,h).data,out=document.createElement('canvas');out.width=w;out.height=h;const q=out.getContext('2d'),R=rng(seed);q.lineCap='round';if(o.under)q.drawImage(c,0,0);
 const at=(x,y)=>((y<0?0:y>=h?h-1:y|0)*w+(x<0?0:x>=w?w-1:x|0))*4,lum=(x,y)=>{const i=at(x,y);return src[i+3]<60?-1:src[i]*.4+src[i+1]*.45+src[i+2]*.15};
 sizes.forEach((s,l)=>{const st=s*.62,thr=l?o.thr||13:0;for(let gy=-st/2;gy<h+st;gy+=st)for(let gx=-st/2;gx<w+st;gx+=st){const x=gx+(R()-.5)*st*1.3,y=gy+(R()-.5)*st*1.3;const i=at(x,y);if(src[i+3]<110||x<-s||y<-s||x>w+s||y>h+s)continue;
  const L=lum(x,y),r=lum(x+s,y),k=lum(x-s,y),d=lum(x,y+s),u=lum(x,y-s),dx=r<0||k<0?0:r-k,dy=d<0||u<0?0:d-u,e=Math.abs(dx)+Math.abs(dy);if(l&&e<thr&&R()>.07)continue;
  let a=e>5?Math.atan2(dy,dx)+Math.PI/2:Math.sin(x*.006/(o.k||1)+seed)*1.3+Math.cos(y*.007/(o.k||1))*1.1;a+=(R()-.5)*.5;
  const j=(R()-.5)*(o.j||20),b=(R()-.5)*8;const len=s*(1.1+R()*1.5)*(e>40?.7:1),cx=Math.cos(a)*len/2,cy=Math.sin(a)*len/2,bend=(R()-.5)*s*.8;
  const col=v=>`rgb(${clamp(src[i]+j+v+b,0,255)|0},${clamp(src[i+1]+j+v,0,255)|0},${clamp(src[i+2]+j*.8+v-b,0,255)|0})`;
  q.strokeStyle=col(0);q.lineWidth=s*(.7+R()*.5);q.beginPath();q.moveTo(x-cx,y-cy);q.quadraticCurveTo(x-cy/len*bend*2,y+cx/len*bend*2,x+cx,y+cy);q.stroke();
  if(s>4){for(let n=0;n<2;n++){const f=(R()-.5)*s*.7,nx=-cy/len*2*f,ny=cx/len*2*f;q.strokeStyle=col(n?16:-14);q.lineWidth=Math.max(.7,s*.1);q.beginPath();q.moveTo(x-cx*.8+nx,y-cy*.8+ny);q.quadraticCurveTo(x-cy/len*bend*2+nx,y+cx/len*bend*2+ny,x+cx*.9+nx,y+cy*.9+ny);q.stroke()}}}});return out};
/* light from one side, dark on the other, only where something is drawn */
const lit=(q,w,h,side,k=1)=>{const c=q.canvas,m=document.createElement('canvas');m.width=c.width;m.height=c.height;m.getContext('2d').drawImage(c,0,0);q.save();q.globalCompositeOperation='multiply';let g=side==='up'?q.createLinearGradient(0,h,0,0):q.createLinearGradient(side<0?w*.12:w*.88,h*.55,side<0?w*.86:w*.14,h*.35);g.addColorStop(0,'rgb(255,226,176)');g.addColorStop(.42,`rgb(${mix(255,232,k)|0},${mix(255,170,k)|0},${mix(255,120,k)|0})`);g.addColorStop(1,`rgb(${mix(255,52,k)|0},${mix(255,26,k)|0},${mix(255,24,k)|0})`);q.fillStyle=g;q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-in';q.setTransform(1,0,0,1,0,0);q.drawImage(m,0,0);q.restore()};
const el=(q,x,y,a,b,c,r=0)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,TAU);q.fill()};
const sh=(q,d,c)=>{q.fillStyle=c;q.fill(new Path2D(d))},st=(q,d,c,w)=>{q.strokeStyle=c;q.lineWidth=w;q.stroke(new Path2D(d))};
const ball=(q,x,y,a,b,c,l=-.35)=>{const g=q.createRadialGradient(x+a*l,y-b*.2,a*.1,x,y,Math.max(a,b)*1.15);g.addColorStop(0,rgb(mixc(c,[255,236,200],.28)));g.addColorStop(.55,rgb(c));g.addColorStop(1,rgb(mixc(c,[60,20,14],.5)));el(q,x,y,a,b,g)};

/* ---------- people. 180 by 230, the head at 90,84. Light comes from the left, where the glass is */
const LOOK={
 pell:{skin:[226,170,136],coat:[70,92,130],hair:[210,206,200],style:'bun',big:1.16,mouth:1.35,scarf:[196,60,48],age:1},
 sunday:{skin:[222,166,128],coat:[132,96,54],hair:[236,232,224],style:'bald',beard:'long',hat:'straw',age:1},
 nell:{skin:[196,134,96],coat:[214,170,54],hair:[52,30,24],style:'puffs',small:.82,kid:1},
 bram:{skin:[150,100,70],coat:[46,62,72],hair:[40,28,24],style:'short',beard:'full',hat:'knit',big:1.15},
 wick:{skin:[212,156,120],coat:[44,54,92],hair:[176,168,160],style:'thin',beard:'tash',hat:'cap',age:1,gold:1},
 mado:{skin:[232,176,146],coat:[236,226,206],hair:[150,70,36],style:'curl',hat:'baker',big:1.1,round:1},
 finn:{skin:[228,172,134],coat:[206,164,40],hair:[196,120,50],style:'short',hat:'south',worry:1,thin:1},
 greta:{skin:[170,112,78],coat:[120,30,34],hair:[70,66,74],style:'bob',hat:'tri',patch:1,gold:1,age:.6},
 judge:{skin:[226,168,140],coat:[150,28,30],hair:[232,226,212],style:'wig',brow:1.5,age:1,round:.6},
 quill:{skin:[110,72,52],coat:[70,110,104],hair:[34,24,26],style:'tall',specs:1,thin:1},
 ivo:{skin:[218,160,118],coat:[180,176,150],hair:[90,60,36],style:'short',hat:'net',beard:'stub'},
 tilda:{skin:[240,196,170],coat:[60,70,60],hair:[180,64,36],style:'long',hat:'post',thin:1,blush:1},
 stilt:{bird:1,coat:[92,58,96]},
 loom:{skin:[190,206,214],coat:[150,170,184],hair:[206,220,226],style:'long',ghost:1,thin:1},
 me:{skin:[206,142,102],coat:[104,84,64],hair:[56,32,24],style:'scarf',scarf:[164,58,40]}};
const HAIR={
 bun:(q,c,d)=>{ball(q,90,28,19,15,c);sh(q,'M50,86C44,38 70,30 90,30C112,30 136,40 130,86C124,64 112,54 90,54C68,54 56,64 50,86Z',rgb(d))},
 bald:(q,c,d)=>{el(q,54,82,9,16,rgb(c));el(q,126,82,9,16,rgb(d))},
 puffs:(q,c,d)=>{ball(q,46,48,19,19,c);ball(q,134,48,19,19,d);sh(q,'M54,78C52,42 72,34 90,34C108,34 128,42 126,78C118,60 106,54 90,54C74,54 62,60 54,78Z',rgb(c))},
 short:(q,c,d)=>sh(q,'M52,84C46,44 66,30 92,31C118,30 134,48 128,84C124,66 118,60 106,57C88,60 72,56 62,60C56,66 54,74 52,84Z',rgb(c)),
 thin:(q,c,d)=>{sh(q,'M51,92C46,70 50,58 58,54L60,88Z',rgb(c));sh(q,'M129,92C134,70 130,58 122,54L120,88Z',rgb(d))},
 curl:(q,c,d)=>{for(const[x,y,r]of[[54,58,13],[50,76,12],[52,94,11],[128,58,13],[131,76,12],[128,94,11],[70,44,14],[90,40,14],[110,44,14]])ball(q,x,y,r,r,c)},
 bob:(q,c,d)=>sh(q,'M48,116C38,60 58,32 90,32C122,32 142,60 132,116C126,118 122,114 122,104C124,80 118,62 90,60C62,62 56,80 58,104C58,114 54,118 48,116Z',rgb(c)),
 wig:(q,c,d)=>{sh(q,'M46,150C36,60 58,26 90,26C122,26 144,60 134,150L118,150C124,90 118,58 90,56C62,58 56,90 62,150Z',rgb(c));for(let i=0;i<5;i++)for(const s of[-1,1])ball(q,90+s*(40-i*.6),66+i*19,11,9,mixc(c,[150,130,110],.12*(i%2)))},
 tall:(q,c,d)=>sh(q,'M50,82C36,50 48,4 92,4C134,4 146,50 130,82C126,62 112,54 90,54C68,54 56,62 50,82Z',rgb(c)),
 long:(q,c,d)=>sh(q,'M44,176C34,70 52,30 90,30C128,30 146,70 136,176C124,170 122,130 124,100C124,74 112,58 88,58C68,58 56,74 56,100C58,130 56,170 44,176Z',rgb(c)),
 scarf:(q,c,d,L)=>{sh(q,'M58,80C58,66 70,58 90,60C110,58 122,66 122,80C112,68 100,66 90,68C80,66 68,68 58,80Z',rgb(c));ball(q,126,46,13,10,mixc(L.scarf,[0,0,0],.2));sh(q,'M50,74C46,38 66,24 90,24C114,24 134,38 130,74C118,58 104,54 90,54C76,54 62,58 50,74Z',rgb(L.scarf));st(q,'M60,56C72,44 106,42 122,58M70,40C84,32 104,34 114,42',rgb(mixc(L.scarf,[40,8,8],.4)),2)}};
const HAT={
 straw:q=>{el(q,90,46,62,13,'#b98f45');sh(q,'M58,46C58,16 68,8 90,8C112,8 122,16 122,46C104,52 76,52 58,46Z','#cfa556');st(q,'M58,40C76,47 104,47 122,40','#8a3a28',6)},
 knit:q=>{sh(q,'M50,62C46,20 66,8 90,8C114,8 134,20 130,62Z','#8e4a2c');sh(q,'M46,52C70,46 110,46 134,52L134,68C110,60 70,60 46,68Z','#a85c36');for(let i=0;i<8;i++)st(q,`M${54+i*10.5},52V64`,'#74361e',2)},
 cap:q=>{sh(q,'M44,52C40,24 62,14 90,14C118,14 140,24 136,52C116,46 64,46 44,52Z','#27315a');sh(q,'M50,50C74,44 106,44 130,50L128,60C106,53 74,53 52,60Z','#141a36');sh(q,'M54,58C74,52 106,52 126,58C122,70 104,66 90,66C76,66 58,70 54,58Z','#0e1226');ball(q,90,40,7,7,[214,170,70])},
 baker:q=>{for(const[x,y,r]of[[66,26,20],[90,18,22],[114,26,20]])ball(q,x,y,r,r,[240,232,216]);sh(q,'M56,36H124L122,58C104,52 76,52 58,58Z','#e6dcc6')},
 south:q=>{sh(q,'M34,74C44,56 60,50 90,50C120,50 138,58 148,82C128,66 112,62 90,62C68,62 52,64 34,74Z','#b98a22');sh(q,'M54,58C50,24 68,12 90,12C112,12 130,24 126,58C108,52 72,52 54,58Z','#d8a832')},
 tri:q=>{sh(q,'M26,48C44,56 62,34 90,34C118,34 136,56 154,48C150,20 122,10 90,10C58,10 30,20 26,48Z','#3a1618');st(q,'M27,47C44,55 62,34 90,34C118,34 136,55 153,47','#d0a048',4)},
 net:q=>{el(q,90,44,64,12,'#cdbb8a');sh(q,'M60,44C60,18 70,10 90,10C110,10 120,18 120,44Z','#dccb9c');q.globalAlpha=.16;sh(q,'M32,46C30,100 34,130 46,152H134C146,130 150,100 148,46Z','#f0ead0');q.globalAlpha=1},
 post:q=>{sh(q,'M50,54C48,26 64,16 92,16C122,16 134,30 130,54Z','#2e4438');sh(q,'M50,54C74,46 108,46 132,54L146,62C120,58 70,58 48,62Z','#1c2c24');ball(q,90,38,6,6,[210,168,72])}};
const bust=(q,who)=>{const L=LOOK[who],D=mixc,dk=[20,10,12];if(L.bird)return heron(q);const s=L.coat,w=L.thin?.86:L.big||1,sk=L.skin;
 if(L.style==='long'||L.style==='wig'||L.style==='bob')HAIR[L.style](q,L.hair,D(L.hair,dk,.4),L);
 q.save();q.translate(90,0);q.scale(w,1);q.translate(-90,0);
 sh(q,'M8,234C8,170 34,146 68,138C80,150 100,150 112,138C146,146 172,170 172,234Z',rgb(s));sh(q,'M68,138C62,164 78,190 90,206C102,190 118,164 112,138L104,134H76Z',rgb(who==='judge'||who==='loom'?[238,232,220]:D(s,[240,220,190],.35)));
 st(q,'M68,138C58,166 78,196 90,210C102,196 122,166 112,138',rgb(D(s,dk,.45)),4);st(q,'M36,234C38,200 40,190 34,176M144,234C142,200 140,190 146,176',rgb(D(s,dk,.4)),4);
 if(L.gold)for(let i=0;i<3;i++){ball(q,66,176+i*20,4.5,4.5,[222,176,76]);ball(q,114,176+i*20,4.5,4.5,[190,140,56])}
 if(who==='mado')sh(q,'M56,170C76,180 104,180 124,170L130,234H50Z','#f4ead2');q.restore();
 sh(q,'M74,110H106L110,146C98,158 82,158 70,146Z',rgb(D(sk,[110,40,24],.3)));
 if(L.scarf&&who!=='me'){sh(q,'M58,134C76,148 104,148 122,134L126,150C104,166 76,166 54,150Z',rgb(L.scarf));sh(q,'M64,150L58,196L78,192L80,156Z',rgb(D(L.scarf,dk,.2)))}
 const rx=(L.kid?36:L.thin?30:35)*(L.round?1+.14*L.round:1),ry=L.kid?37:L.thin?45:42;ball(q,90-rx-1,88,6.5,10,D(sk,[190,80,50],.2));ball(q,90+rx+1,88,6,10,D(sk,[120,40,30],.4));
 ball(q,90,86,rx,ry,sk);if(L.round)ball(q,90,102,rx*.96,24*L.round+8,sk);
 el(q,90-rx*.52,100,10,7,'rgba(214,84,54,.3)');el(q,90+rx*.52,100,10,7,'rgba(190,60,44,.3)');
 if(L.age){st(q,`M${90-rx*.75},76q6,3 5,9M${90+rx*.75},76q-6,3 -5,9M74,62q16,-4 32,0`,rgb(D(sk,[90,30,20],.35)),1.6)}
 if(L.beard==='long')sh(q,'M56,96C58,112 70,112 90,112C110,112 122,112 124,96C130,140 112,176 90,184C68,176 50,140 56,96Z',rgb(L.hair));
 if(L.beard==='full')sh(q,'M54,86C56,106 70,110 90,108C110,110 124,106 126,86C132,124 114,146 90,148C66,146 48,124 54,86Z',rgb(D(L.hair,[90,50,30],.2)));
 if(L.beard==='stub')el(q,90,114,22,12,'rgba(80,50,30,.3)');
 if(!['long','wig','bob'].includes(L.style))HAIR[L.style](q,L.hair,D(L.hair,dk,.4),L);else sh(q,`M${90-rx-2},80C${90-rx},50 72,42 90,42C108,42 ${90+rx},50 ${90+rx+2},80C116,60 100,58 84,58C70,60 62,66 ${90-rx-2},80Z`,rgb(D(L.hair,dk,.12)));
 if(L.hat)HAT[L.hat](q)};
/* the quick lines on top: eyes, brows, mouth. mood: ask, joy, meh, huh */
const face=(q,who,m)=>{const L=LOOK[who];if(L.bird)return heronFace(q,m);const sk=L.skin,dark=rgb(mixc(sk,[40,10,10],.72)),mid=rgb(mixc(sk,[120,36,24],.45)),d=L.thin?12.5:14,y=84,joy=m==='joy',huh=m==='huh',worry=L.worry&&!joy;
 const nose=L.kid?5:L.age?10:8;q.save();
 st(q,`M88,${y+2}C${84-nose*.5},${y+12} ${80},${y+17} ${86},${y+20}C90,${y+22} 95,${y+21} 97,${y+18}`,mid,2.4);el(q,86,y+15,3.4,4,'rgba(255,226,180,.35)');
 for(const s of[-1,1]){const x=90+s*d;if(L.patch&&s===1){st(q,'M54,62L128,100','#1a0c0c',2.4);el(q,x,y,10,9,'#1a0c0c');continue}
  if(joy&&!L.specs){st(q,`M${x-7},${y+2}q7,-8 14,0`,dark,3);st(q,`M${x-6},${y+6}q6,2 12,0`,mid,1.3)}
  else{el(q,x,y,7,L.kid?6.4:5.2,'#f6ead6');el(q,x-1.6,y+.4,3.6,4,'#2a1410');el(q,x-2.8,y-1,1.2,1.2,'#fff6e0');st(q,`M${x-7.5},${y-1}q7.5,-8 15,0`,dark,2.4);st(q,`M${x-6},${y+5}q6,2.5 12,0`,mid,1.3)}
  const bh=y-13-(joy?3:0)-(m==='ask'?1:0),tilt=worry||huh?s*3.5:joy?0:-s*.8,bw=(L.brow||1)*3;q.strokeStyle=rgb(mixc(L.hair,[60,30,20],L.age?.15:.3));q.lineWidth=bw;q.beginPath();q.moveTo(x-8,bh-(-1)*tilt*(1));q.quadraticCurveTo(x,bh-4-(huh&&s===1?4:0),x+8,bh-tilt);q.stroke()}
 if(L.specs){q.strokeStyle='#d8b060';q.lineWidth=2;for(const s of[-1,1]){q.beginPath();q.arc(90+s*d,y+1,11,0,TAU);q.stroke()}st(q,'M88,84h4','#d8b060',2);el(q,73,80,3,5,'rgba(255,240,200,.35)',.5)}
 const my=112,k=L.mouth||1;if(L.beard==='tash'||L.beard==='full'||L.beard==='long'){sh(q,`M90,${my-9}C80,${my-12} 66,${my-4} 60,${my+2}C74,${my+4} 86,${my-1} 90,${my-3}C94,${my-1} 106,${my+4} 120,${my+2}C114,${my-4} 100,${my-12} 90,${my-9}Z`,rgb(mixc(L.hair,[80,50,30],.18)))}
 if(joy){sh(q,`M${90-13*k},${my-3}C${90-8*k},${my+1} ${90+8*k},${my+1} ${90+13*k},${my-3}C${90+11*k},${my+13*k} ${90-11*k},${my+13*k} ${90-13*k},${my-3}Z`,'#4a120e');sh(q,`M${90-11*k},${my-1.5}C${90-6*k},${my+1.5} ${90+6*k},${my+1.5} ${90+11*k},${my-1.5}L${90+9*k},${my+3}H${90-9*k}Z`,'#f2e6d0');if(L.kid)el(q,87,my+1.6,2.6,2.6,'#4a120e');el(q,90,my+8*k,6*k,2.6*k,'#b8463a')}
 else if(huh)st(q,`M${90-8*k},${my+3}q8,-5 16,1`,dark,2.8);else if(m==='meh')st(q,`M${90-10*k},${my}q9,6 ${20*k},-2`,dark,2.8);else{st(q,`M${90-10*k},${my}q10,5 ${20*k},0`,dark,2.6);st(q,`M${90-4*k},${my+6}q4,2 ${8*k},0`,mid,1.6)}
 q.restore()};
const heron=q=>{sh(q,'M20,234C24,176 52,156 78,150H106C132,158 156,180 160,234Z','#5a3c60');sh(q,'M78,150L92,206L108,150Z','#e4dcca');for(let i=0;i<3;i++)ball(q,92,176+i*17,3.6,3.6,[222,176,76]);sh(q,'M80,160C70,130 104,118 98,92C96,78 84,74 86,60C92,42 124,44 124,70C124,96 116,104 116,122C116,140 112,152 106,162Z','#b9c4cc');sh(q,'M96,100C90,124 84,140 88,160L98,160C96,140 104,122 108,104Z','#eef0ea');ball(q,102,62,23,19,[214,220,222]);sh(q,'M86,50C104,36 130,44 158,66C140,62 126,62 118,64C108,54 96,50 86,50Z','#2c3440');sh(q,'M84,58L10,76C8,80 12,82 16,82L86,74Z','#d99a3a');st(q,'M14,79L84,66','#8a5420',1.6)};
const heronFace=(q,m)=>{el(q,96,60,5.4,5.4,'#f4d44a');el(q,95,60,2.8,2.8,'#1a0e0c');el(q,94,59,1,1,'#fff');if(m==='joy')st(q,'M89,55q7,-6 14,1','#2c3440',3);else if(m==='huh')st(q,'M89,51q7,-5 14,3','#2c3440',2.6);else st(q,'M89,56l14,-3','#2c3440',2.8)};
/* the glassblower, seen from the front, lit from below by what hangs on the pipe. n: 0 at rest, 1 and 2 blowing, 3 out of breath, 4 glad */
const blower=(q,n)=>{const L=LOOK.me,sk=L.skin;sh(q,'M4,234C6,176 34,150 68,140H112C146,150 174,176 176,234Z',rgb(L.coat));sh(q,'M52,150C60,190 72,220 74,234H106C108,220 120,190 128,150L112,140H68Z','#4a3428');sh(q,'M72,112H108L112,146C98,156 82,156 68,146Z',rgb(mixc(sk,[120,50,30],.25)));
 ball(q,90,86,35,41,sk);if(n===1||n===2){const p=n===1?13:19;ball(q,90-26,102,p+2,p,mixc(sk,[226,96,60],.12*n));ball(q,90+26,102,p+2,p,mixc(sk,[226,96,60],.12*n))}HAIR.scarf(q,L.hair,L.hair,L)};
const blowerFace=(q,n)=>{const dark='#3a1410',mid='#8a4630',y=84;st(q,`M86,${y+4}C82,${y+13} 84,${y+17} 90,${y+17}C96,${y+17} 98,${y+13} 94,${y+4}`,mid,2.2);
 for(const s of[-1,1]){const x=90+s*14;if(n===2||n===4)st(q,n===4?`M${x-7},${y+2}q7,-8 14,0`:`M${x-7},${y-2}q7,6 14,0`,dark,3);else{el(q,x,y,7,n===3?6:4.6,'#f6ead6');el(q,x-s*1,y+1.8,3.4,3.4,'#2a1410');st(q,`M${x-7.5},${y-1}q7.5,-${n===3?9:6} 15,0`,dark,2.4)}q.strokeStyle='#38201a';q.lineWidth=3.4;q.beginPath();q.moveTo(x-8,y-12-(n===2?-3*s:s*-1)-(n>2?3:0));q.quadraticCurveTo(x,y-17-(n>2?3:0),x+8,y-12+(n===2?-3*s:s*-1)-(n>2?3:0));q.stroke()}
 for(const[x,w]of[[70,95],[74,99],[108,98],[112,94],[80,97]])el(q,x,w,1.1,1.1,'#8a4630');
 if(n===4){sh(q,'M77,108C84,111 96,111 103,108C101,122 79,122 77,108Z','#4a120e');sh(q,'M79,109.500C86,112 94,112 101,109.500L99,113H81Z','#f2e6d0')}else if(n===3)el(q,90,112,6,5,'#4a120e');else el(q,90,112,n?6:7,n?5:3,'#a8503e')};
const fist=(q)=>{for(let i=0;i<4;i++)ball(q,14+(i%2),9+i*8.5,11,5.4,[206,142,102]);ball(q,24,14,6,9,[196,128,90]);sh(q,'M20,4C40,0 60,8 74,24V46C56,48 34,44 22,38Z','#7a6248')};
const PEOPLE={};const person=(who,m)=>{const k=who+m;if(PEOPLE[k])return PEOPLE[k];const d=2;let c,q;if(who==='me'){[c,q]=mk(180,234,d);blower(q,m);lit(q,180,234,'up',.9);c=oil(c,[9,5,2.6],7+m,{thr:9,j:14,under:1,k:.6});q=c.getContext('2d');q.scale(d,d);q.lineCap=q.lineJoin='round';blowerFace(q,m)}
 else{[c,q]=mk(180,234,d);bust(q,who);lit(q,180,234,-1);c=oil(c,[10,5,2.6],who.length*7+who.charCodeAt(1),{thr:9,j:15,under:1,k:.6});q=c.getContext('2d');q.scale(d,d);q.lineCap=q.lineJoin='round';face(q,who,m)}return PEOPLE[k]=c};
let FIST=null;const fistOf=()=>{if(!FIST){let[c,q]=mk(76,50,2);fist(q);lit(q,76,50,'up',.7);FIST=oil(c,[7,3.5],3,{thr:9,under:1,j:12,k:.5})}return FIST};

/* ---------- the picture */
const cv=document.getElementById('glass'),g=cv.getContext('2d');let W=390,H=844,D=1,cap=2,T0=0,B0=844,Z={},WALL=null,WEAVE=null,GLOW=null,reduced=false,clock=0,shake=0;
const FONT='Georgia,"Times New Roman",serif';
const layout=()=>{const top=T0+6,bot=B0-46,av=bot-top,wide=W>=740;const hh=clamp(av*.165,62,wide?140:128),pipe=clamp(av*.125,38,104),gy=top+hh+pipe,cx=W/2;const U=Math.min((bot-(av<460?58:78)-gy)/196,W/218,wide?Math.max(2.7,H/300):2.2);const pit=Math.min(wide?bot-22:bot-80,gy+206*U+26);return{top,bot,av,wide,hh,pipe,gy,cx,U,pit}};
/* daylight, from the real clock */
const DAY=[[0,[16,22,48],[34,44,78]],[5,[40,44,84],[120,84,96]],[7,[120,140,176],[244,176,120]],[10,[128,176,208],[212,222,214]],[16,[122,168,196],[232,208,160]],[18.5,[92,84,130],[242,140,80]],[20.5,[34,38,78],[96,70,100]],[24,[16,22,48],[34,44,78]]];
const dayLight=(h=new Date().getHours()+new Date().getMinutes()/60)=>{for(let i=1;i<DAY.length;i++)if(h<=DAY[i][0]){const a=DAY[i-1],b=DAY[i],t=(h-a[0])/(b[0]-a[0]);return[mixc(a[1],b[1],t),mixc(a[2],b[2],t),(h>6.5&&h<19)?1:0]}return[DAY[0][1],DAY[0][2],0]};
const sea=(q,x,y,w,h,on)=>{const[a,b]=dayLight();q.save();q.beginPath();q.rect(x,y,w,h);q.clip();const s=q.createLinearGradient(0,y,0,y+h*.62);s.addColorStop(0,rgb(mixc(a,[60,44,40],.3)));s.addColorStop(1,rgb(mixc(b,[110,80,60],.22)));q.fillStyle=s;q.fillRect(x,y,w,h);const w2=q.createLinearGradient(0,y+h*.6,0,y+h);w2.addColorStop(0,rgb(mixc(b,[30,60,80],.5)));w2.addColorStop(1,rgb(mixc(a,[10,26,44],.6)));q.fillStyle=w2;q.fillRect(x,y+h*.62,w,h*.4);
 for(let i=0;i<9;i++){q.strokeStyle=rgb(mixc(b,[255,255,255],.2),.5);q.lineWidth=1.4;q.beginPath();const yy=y+h*(.65+i*.04);q.moveTo(x+w*((i*.37)%1),yy);q.lineTo(x+w*((i*.37)%1)+w*.2,yy);q.stroke()}
 /* the lighthouse on its rock */
 const lx=x+w*.62,ly=y+h*.7,k=h/160;q.fillStyle='#1c1a20';q.beginPath();q.moveTo(lx-34*k,ly+6*k);q.quadraticCurveTo(lx-14*k,ly-14*k,lx+4*k,ly-10*k);q.quadraticCurveTo(lx+30*k,ly-8*k,lx+44*k,ly+6*k);q.fill();q.fillStyle='#d8cbb4';q.beginPath();q.moveTo(lx-9*k,ly-8*k);q.lineTo(lx-6*k,ly-70*k);q.lineTo(lx+6*k,ly-70*k);q.lineTo(lx+9*k,ly-8*k);q.fill();q.fillStyle='#a8402e';q.fillRect(lx-8*k,ly-34*k,16*k,11*k);q.fillRect(lx-7*k,ly-58*k,14*k,10*k);q.fillStyle='#20181a';q.fillRect(lx-9*k,ly-73*k,18*k,4*k);q.fillStyle=on?'#fff0b0':'#30282c';q.fillRect(lx-5.5*k,ly-85*k,11*k,12*k);q.fillStyle='#7a2c22';q.beginPath();q.moveTo(lx-8*k,ly-84*k);q.quadraticCurveTo(lx,ly-99*k,lx+8*k,ly-84*k);q.fill();q.restore();return[lx,ly-79*k,k]};
const barrel=(q,x,y,k,c)=>{q.save();q.translate(x,y);q.scale(k,k);const g1=q.createLinearGradient(-34,0,34,0);g1.addColorStop(0,'#4a2a16');g1.addColorStop(.4,'#9c6434');g1.addColorStop(1,'#3a1e10');q.fillStyle=g1;q.beginPath();q.moveTo(-30,0);q.quadraticCurveTo(-40,-38,-30,-76);q.lineTo(30,-76);q.quadraticCurveTo(40,-38,30,0);q.closePath();q.fill();q.strokeStyle='#2a1a12';q.lineWidth=5;q.beginPath();q.moveTo(-34,-16);q.quadraticCurveTo(0,-8,34,-16);q.moveTo(-34,-58);q.quadraticCurveTo(0,-50,34,-58);q.stroke();el(q,0,-76,30,8,'#2a1810');q.fillStyle=rgb(c);q.beginPath();q.moveTo(-27,-76);q.quadraticCurveTo(-6,-100,6,-94);q.quadraticCurveTo(20,-88,27,-76);q.quadraticCurveTo(0,-68,-27,-76);q.fill();q.restore()};
const bakeWall=()=>{const d=Math.min(D,1.5),[c,q]=mk(W,H,d),{cx,gy,U,pit,wide,top,hh}=Z;let r=q.createLinearGradient(0,0,0,H);r.addColorStop(0,'#5c3820');r.addColorStop(.5,'#7c4e2a');r.addColorStop(1,'#4a2a18');q.fillStyle=r;q.fillRect(0,0,W,H);const R=rng(5);
 /* bricks where the plaster is gone */
 for(let i=0;i<(wide?90:40);i++){const x=R()*W,y=R()*pit;const bw=26+R()*10;q.fillStyle=rgb(mixc([120,64,38],[150,96,56],R()),.55);q.fillRect(Math.round(x/34)*34,Math.round(y/16)*16,bw,12)}
 /* the lamp's round light, where the shadow stands */
 const ly=gy+84*U;r=q.createRadialGradient(cx,ly,20*U,cx,ly,142*U);r.addColorStop(0,'#e6b56a');r.addColorStop(.6,'#c98d48');r.addColorStop(.86,'rgba(150,96,48,.75)');r.addColorStop(1,'rgba(110,66,34,0)');q.fillStyle=r;q.fillRect(0,0,W,H);
 /* the window */
 const ww=wide?Math.min(270,W*.2):Math.min(84,W*.21),wh=wide?Math.min(300,H*.42):ww*1.28,wx=wide?W-ww-Math.max(30,W*.045):W-ww-12,wy=wide?top+54:top+56;Z.win=[wx,wy,ww,wh];q.fillStyle='#2c1a10';q.fillRect(wx-9,wy-9,ww+18,wh+20);Z.lamp=sea(q,wx,wy,ww,wh,B.end);q.fillStyle='#3a2416';q.fillRect(wx+ww*.32-2,wy,wide?7:4,wh);q.fillRect(wx,wy+wh*.44,ww,wide?7:4);q.fillStyle='#6a4426';q.fillRect(wx-15,wy+wh+8,ww+30,wide?14:9);
 /* the shelf */
 const sw=wide?Math.min(300,W*.24):Math.min(92,W*.235),sx=wide?Math.max(28,W*.04):10,n=wide?2:1;Z.shelf=[];for(let i=0;i<n;i++){const y=wide?top+150+i*Math.min(150,H*.19):top+hh*.42+62;q.fillStyle='#2a180e';q.fillRect(sx,y,sw,wide?12:8);q.fillStyle='#a56f3c';q.fillRect(sx,y-3,sw,4);Z.shelf.push([sx,y-3,sw])}
 /* the gallery the glassblower stands on, and the floor */
 const by=gy-Z.pipe*.5;Z.by=by;const gw=wide?250:W*.29;for(const s of[-1,1]){q.fillStyle='#4a2c18';q.fillRect(cx+s*(gw-12)-(wide?8:5),0,wide?16:10,by+4)}Z.gw=gw;
 const fy=pit-14;r=q.createLinearGradient(0,fy,0,H);r.addColorStop(0,'#6a4022');r.addColorStop(1,'#2c180e');q.fillStyle=r;q.fillRect(0,fy,W,H);for(let i=0;i<9;i++){q.strokeStyle='#2a170c';q.lineWidth=2;q.beginPath();const x=cx+(i-4)*W*.09;q.moveTo(x,fy);q.lineTo(cx+(i-4)*W*.3,H);q.stroke()}
 if(wide){const o=B.own;barrel(q,W*.085,H-Math.max(30,H-Z.bot-6),1.7,SAND[o[0]].tint);barrel(q,W*.19,H-Math.max(4,H-Z.bot-34),1.45,SAND[o[o.length-1]].tint)}
 /* the pit */
 const pr=wide?Math.min(190,W*.15):Math.min(112,W*.29);Z.pr=pr;el(q,cx,pit+6,pr*1.16,pr*.3,'#54301c');for(let i=0;i<18;i++){const a=i/18*TAU;el(q,cx+Math.cos(a)*pr*1.05,pit+6+Math.sin(a)*pr*.255,pr*.16,pr*.075,i%2?'#8a5434':'#6e4028',a*.1)}el(q,cx,pit+4,pr*.92,pr*.2,'#1a0804');el(q,cx,pit+8,pr*.84,pr*.15,'#8a260c');el(q,cx,pit+10,pr*.6,pr*.1,'#e0601c');
 const o=oil(c,wide?[19,9,4.2]:[15,7,3.4],11,{thr:12,under:1,j:22});WALL=o;{const[p,pq]=mk(gw*2,30,2),r2=pq.createLinearGradient(0,0,0,26);r2.addColorStop(0,'#b07840');r2.addColorStop(.25,'#7a4a26');r2.addColorStop(1,'#3a2012');pq.fillStyle=r2;pq.fillRect(2,3,gw*2-4,22);pq.fillStyle='#2a160c';for(const x of[12,gw*2-14])el(pq,x,14,3,3,'#2a160c');Z.rail=oil(p,[9,5,2.6],4,{thr:9,under:1,k:.4})}
 /* canvas and varnish over everything */
 const[t,tq]=mk(128,128,1);for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){const v=((x/2+y/2)%2?22:-22)+(R()-.5)*50;tq.fillStyle=v>0?`rgba(255,240,210,${v/1100})`:`rgba(20,6,0,${-v/900})`;tq.fillRect(x,y,2,2)}WEAVE=t;
 if(!GLOW){const[a,aq]=mk(256,256,1);const gr=aq.createRadialGradient(128,128,4,128,128,128);gr.addColorStop(0,'rgba(255,190,96,.9)');gr.addColorStop(.25,'rgba(255,140,50,.46)');gr.addColorStop(.6,'rgba(220,84,24,.13)');gr.addColorStop(1,'rgba(180,50,10,0)');aq.fillStyle=gr;aq.fillRect(0,0,256,256);GLOW=a}};
const size=()=>{const nw=Page.innerWidth,nh=Page.innerHeight,cs=getComputedStyle(document.getElementById('probe'));W=Math.max(200,nw);H=Math.max(300,nh);D=Math.min(cap,window.devicePixelRatio||1);T0=parseFloat(cs.paddingTop)||0;B0=H-(parseFloat(cs.paddingBottom)||0);cv.width=Math.round(W*D);cv.height=Math.round(H*D);Z=layout();bakeWall();Object.assign(document.getElementById('snd').style,{left:(W-54)+'px',top:(T0+6)+'px'})};

/* ---------- glass */
const HEATC=[[0,[90,16,10],0],[.14,[104,18,8],.12],[.3,[150,28,10],.62],[.46,[206,54,16],.86],[.62,[246,112,28],.93],[.78,[255,172,62],.96],[.9,[255,216,124],.98],[1,[255,246,208],1]];
const heatC=(T,a=1)=>{for(let i=1;i<HEATC.length;i++)if(T<=HEATC[i][0]){const A=HEATC[i-1],C=HEATC[i],t=(T-A[0])/(C[0]-A[0]);return rgb(mixc(A[1],C[1],t),mix(A[2],C[2],t)*a)}return rgb(HEATC[7][1],a)};
const wave=(rip,i,t)=>rip>.05?Math.sin(i*2.1+t*3)*rip*3.4:0;
const shape=(q,r,y,x0,y0,u,rip=0,add=0)=>{const n=r.length-1,X=i=>i>=n?0:Math.max(0,r[i]+add+wave(rip,i,clock)),P=[];for(let i=0;i<=n;i++)P.push([X(i)*u,y0+(y[i]+(i===n?add:0))*u]);q.moveTo(x0+P[0][0],P[0][1]);for(let i=1;i<n;i++)q.quadraticCurveTo(x0+P[i][0],P[i][1],x0+(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);q.quadraticCurveTo(x0+P[n-1][0]*.5,P[n][1],x0,P[n][1]);q.quadraticCurveTo(x0-P[n-1][0]*.5,P[n][1],x0-(P[n-1][0]+P[n][0])/2,(P[n-1][1]+P[n][1])/2);for(let i=n-1;i>0;i--)q.quadraticCurveTo(x0-P[i][0],P[i][1],x0-(P[i][0]+P[i-1][0])/2,(P[i][1]+P[i-1][1])/2);q.lineTo(x0-P[0][0],P[0][1]);q.closePath()};
const handleAt=(q,x,y,side,u,r)=>{q.moveTo(x-side*3*u,y-15*u);q.bezierCurveTo(x+side*30*u,y-22*u,x+side*30*u,y+20*u,x-side*2*u,y+15*u)};
const POTC={beach:[214,92,70],night:[240,190,90],rust:[60,130,150],bath:[230,110,90],rose:[90,70,150],storm:[230,170,60],honey:[150,50,60],moss:[230,150,170],milk:[70,110,190],dune:[60,70,140],ash:[220,80,50],star:[80,90,190]};
/* o: r,y,T (heat of each ring), sand, ph (turn), tw, c0 (ring where the colour begins), hy, inner, rib, rip, hot (extra), bare */
const drawGlass=(q,o,x0,y0,u)=>{const{r,y}=o,n=r.length-1,S=SAND[o.sand].tint,L=y[n];let Rm=0,ym=0;for(let i=0;i<n;i++)if(r[i]>Rm){Rm=r[i];ym=y[i]}const T=o.T,mean=T?T.reduce((a,b)=>a+b,0)/T.length:0,clear=clamp(1-(mean-.12)/.4,0,1),K=Rm*u;
 q.save();
 /* the handles, behind */
 for(const h of o.hy||[]){const x=x0+h.side*r[h.i]*u,yy=y0+y[h.i]*u;q.beginPath();handleAt(q,x,yy,h.side,u);q.lineWidth=8.5*u;q.strokeStyle=rgb(mixc(S,[40,20,10],.35),.8);q.stroke();q.lineWidth=5.5*u;q.strokeStyle=rgb(mixc(S,[255,250,230],.2),.85);q.stroke();if(T){q.strokeStyle=heatC(Math.max(T[h.i],h.T||0));q.lineWidth=7*u;q.stroke()}q.lineWidth=1.6*u;q.strokeStyle='rgba(255,250,230,.75)';q.beginPath();handleAt(q,x+h.side*u,yy-u,h.side,u);q.stroke()}
 /* clear glass: its colour gathers at the edge */
 const body=()=>{q.beginPath();shape(q,r,y,x0,y0,u,o.rip)};
 if(clear>.02){q.globalAlpha=clear;const a=q.createLinearGradient(x0-K,0,x0+K,0);a.addColorStop(0,rgb(mixc(S,[20,30,30],.35),.85));a.addColorStop(.14,rgb(S,.46));a.addColorStop(.42,rgb(mixc(S,[255,250,235],.5),.2));a.addColorStop(.7,rgb(S,.3));a.addColorStop(.9,rgb(S,.55));a.addColorStop(1,rgb(mixc(S,[20,30,30],.35),.85));body();q.fillStyle=a;q.fill();q.globalAlpha=1}
 q.save();body();q.clip();
 const pc=POTC[o.sand];if(o.c0>=0&&o.c0<n){const yb=y0+(o.c0?(y[o.c0]+y[o.c0-1])/2:0)*u,rb=r[Math.max(0,o.c0)]*u;q.fillStyle=rgb(pc,.3+.45*clear);q.beginPath();q.ellipse(x0,yb,rb*1.1,rb*.16+1,0,0,Math.PI);q.lineTo(x0-K*1.2,y0+L*u+9);q.lineTo(x0+K*1.2,y0+L*u+9);q.closePath();q.fill()}
 if(o.inner){const I=o.inner;q.beginPath();shape(q,I.r,I.y,x0,y0,u);q.fillStyle=rgb(mixc(pc,[255,240,210],.25),.34+.2*clear);q.fill();q.lineWidth=2.4*u*.6;q.strokeStyle=rgb(mixc(pc,[255,250,230],.5),.8);q.stroke();q.beginPath();q.lineWidth=2*u;q.strokeStyle='rgba(255,252,236,.55)';I.r.forEach((v,i)=>{if(i>5&&i<17)q[i===6?'moveTo':'lineTo'](x0-v*.72*u,y0+I.y[i]*u)});q.stroke()}
 if(T&&mean>.05){const b=q.createLinearGradient(0,y0,0,y0+L*u);let last=-1;for(let i=0;i<=n;i+=3){const p=clamp(y[i]/L,0,1);if(p>=last)b.addColorStop(p,heatC(T[i],o.inner?.8:1));last=Math.max(last,p)}body();q.fillStyle=b;q.fill();
  const h=clamp((mean-.2)*1.8,0,1);const e=q.createLinearGradient(x0-K,0,x0+K,0);e.addColorStop(0,`rgba(96,8,0,${.75*h})`);e.addColorStop(.2,`rgba(170,30,0,${.28*h})`);e.addColorStop(.45,'rgba(255,200,90,0)');e.addColorStop(.78,`rgba(170,30,0,${.2*h})`);e.addColorStop(1,`rgba(96,8,0,${.75*h})`);q.fillStyle=e;q.fill();
  q.globalCompositeOperation='lighter';const cr=q.createRadialGradient(x0-K*.12,y0+mix(ym,L,.35)*u,1,x0,y0+ym*u,K*1.02);cr.addColorStop(0,`rgba(255,220,130,${.6*h*mean})`);cr.addColorStop(.6,`rgba(255,130,30,${.2*h})`);cr.addColorStop(1,'rgba(255,90,0,0)');q.fillStyle=cr;q.fill();q.globalCompositeOperation='source-over'}
 /* strokes of paint on its skin, going round with it; twisting winds them */
 const tw=o.tw||0,many=Math.abs(tw)>.4||o.rib,cnt=many?10:7;for(let k=0;k<cnt;k++){const a0=(o.ph||0)+k*TAU/cnt+(many?0:Math.sin(k*5)*.4);let on=false;q.beginPath();const from=many?1:3+(k*7)%6,to=many?n:n-3-(k*5)%8;let vis=0,cn=0;for(let i=from;i<=to;i++){const a=a0+tw*(y[i]/L),z=Math.cos(a);cn++;if(z<.02){on=false;continue}vis+=z;const X=x0+Math.sin(a)*r[i]*.97*u,Y=y0+y[i]*u+z*r[i]*.1*u;q[on?'lineTo':'moveTo'](X,Y);on=true}const al=vis/Math.max(1,cn);if(al<.02)continue;q.lineWidth=(many?3.4:1.6+(k%3)*1.5)*u*.8;q.strokeStyle=many?(clear>.5?rgb(k%2?mixc(pc,[255,240,220],.15):[255,250,236],.3+al*.5):`rgba(${k%2?'150,30,6':'255,240,190'},${.2+al*.5})`):clear>.5?`rgba(255,252,240,${.05+al*.2})`:k%2?`rgba(255,246,200,${.1+al*.32})`:`rgba(150,34,4,${.08+al*.26})`;q.stroke()}
 q.restore();
 /* rims and the light it catches */
 body();q.lineWidth=1.5*u*.8;q.strokeStyle=clear>.4?rgb(mixc(S,[255,255,244],.62),.75):`rgba(255,${120+mean*110|0},${40+mean*90|0},.75)`;q.stroke();
 const sp=(side,a,b,w,al)=>{q.beginPath();let f=true;for(let i=0;i<=n;i++)if(y[i]>L*a&&y[i]<L*b&&r[i]>9){q[f?'moveTo':'lineTo'](x0+side*r[i]*u*.76,y0+y[i]*u);f=false}q.lineWidth=w*u;q.strokeStyle=`rgba(255,253,240,${al})`;q.stroke()};sp(-1,.24,.62,4.6,.24+.5*clear);sp(-1,.27,.5,2.2,.35+.5*clear);sp(1,.62,.86,2.6,.12+.34*clear);
 q.restore();return{Rm,ym,L,mean,clear}};
/* light that comes through finished glass and lies on the wall */
const caustic=(q,x,y,R,S,a,ph)=>{q.save();q.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const k=.7+i*.27,t=ph+i*1.7;q.strokeStyle=rgb(mixc(S,[255,220,150],.55),a*(.3-i*.036));q.lineWidth=R*(.12-i*.012);q.beginPath();q.ellipse(x+Math.sin(t)*R*.14,y+Math.cos(t*.8)*R*.1,R*k*(1+.05*Math.sin(t*1.3)),R*k*.8*(1+.05*Math.cos(t)),Math.sin(t*.5)*.3,i*.6+ph*.3,i*.6+ph*.3+3.4+Math.sin(t))
  ;q.stroke()}q.restore()};
const unpack=k=>({r:k.p,y:k.q,sand:k.s,c0:k.e===undefined?-1:k.e,hy:(k.h||[]).map(h=>({i:h[0],side:h[1]})),tw:k.w||0,inner:k.i?{r:k.i[0],y:k.i[1]}:null,rib:k.b,rip:k.r||0});
const view=G=>({r:G.r,y:G.y,T:G.T,sand:G.sand,ph:G.ph,tw:G.tw,c0:G.c.findIndex(c=>c>.5),hy:G.hy,inner:G.inner,rib:G.rib,rip:G.rip});

/* ---------- what lives in a finished glass. x,y its middle, R its half width, a how strongly, t time */
const FX={
 shout(q,x,y,R,a,t){for(let i=0;i<3;i++){const p=(t*.9+i/3)%1;q.strokeStyle=`rgba(255,226,150,${(1-p)*a})`;q.lineWidth=R*.07;for(const s of[-1,1]){q.beginPath();q.arc(x,y,R*(.35+p*1.5),s>0?-.6:Math.PI-.6,s>0?.6:Math.PI+.6);q.stroke()}}},
 sun(q,x,y,R,a,t){const p=q.createRadialGradient(x,y,1,x,y,R*.8);p.addColorStop(0,`rgba(255,240,170,${a})`);p.addColorStop(1,'rgba(255,190,70,0)');q.fillStyle=p;q.fillRect(x-R,y-R,R*2,R*2);el(q,x,y,R*.2,R*.2,`rgba(255,248,206,${a})`);q.strokeStyle=`rgba(255,230,140,${a*.8})`;q.lineWidth=R*.045;for(let i=0;i<9;i++){const b=i/9*TAU+t*.3,l=R*(.42+.06*Math.sin(t*2+i));q.beginPath();q.moveTo(x+Math.cos(b)*R*.29,y+Math.sin(b)*R*.29);q.lineTo(x+Math.cos(b)*l,y+Math.sin(b)*l);q.stroke()}},
 tooth(q,x,y,R,a,t){const b=Math.sin(t*1.6)*R*.02;q.globalAlpha=a;q.save();q.translate(x,y+b);q.scale(R/90,R/90);sh(q,'M-16,-14C-8,-20 -4,-14 0,-14C4,-14 8,-20 16,-14C22,-4 14,8 12,18C9,24 5,20 4,10C2,6 -2,6 -4,10C-5,20 -9,24 -12,18C-14,8 -22,-4 -16,-14Z','#fff8e6');st(q,'M-8,-3q3,2 5,0M3,-3q3,2 5,0','#6a3a2a',1.6);q.restore();q.globalAlpha=1;q.fillStyle=`rgba(255,240,210,${a*.8})`;q.font=`italic ${R*.2}px ${FONT}`;for(let i=0;i<3;i++){const p=(t*.35+i/3)%1;q.globalAlpha=(1-p)*a;q.fillText('z',x+R*(.2+p*.3),y-R*(.1+p*.4))}q.globalAlpha=1},
 fog(q,x,y,R,a,t){for(let i=0;i<7;i++){const X=x+Math.sin(t*.4+i*2)*R*.34,Y=y+Math.cos(t*.3+i*1.4)*R*.26,p=q.createRadialGradient(X,Y,1,X,Y,R*.4);p.addColorStop(0,`rgba(232,236,240,${.34*a})`);p.addColorStop(1,'rgba(232,236,240,0)');q.fillStyle=p;q.fillRect(X-R*.4,Y-R*.4,R*.8,R*.8)}},
 ring(q,x,y,R,a,t){q.save();q.translate(x,y);q.globalCompositeOperation='lighter';for(let i=0;i<2;i++){const b=Math.sin(t*.5)*.5+(i?Math.PI:0),p=q.createLinearGradient(0,0,Math.cos(b)*R*3,Math.sin(b)*R*3);p.addColorStop(0,`rgba(255,236,170,${.7*a})`);p.addColorStop(1,'rgba(255,220,130,0)');q.fillStyle=p;q.beginPath();q.moveTo(0,0);q.lineTo(Math.cos(b-.16)*R*3,Math.sin(b-.16)*R*3);q.lineTo(Math.cos(b+.16)*R*3,Math.sin(b+.16)*R*3);q.fill()}for(let i=1;i<5;i++){q.strokeStyle=`rgba(255,240,190,${.5*a})`;q.lineWidth=R*.03;q.beginPath();q.ellipse(0,0,R*.18*i,R*.13*i,0,0,TAU);q.stroke()}q.restore()},
 steam(q,x,y,R,a,t){q.lineWidth=R*.08;for(let i=0;i<4;i++){const p=(t*.35+i/4)%1,X=x+(i-1.5)*R*.26;q.strokeStyle=`rgba(255,236,206,${a*.7*Math.sin(p*Math.PI)})`;q.beginPath();for(let k=0;k<9;k++){const Y=y+R*.4-p*R*1.1-k*R*.07;q[k?'lineTo':'moveTo'](X+Math.sin(k*.8+t*2+i)*R*.07,Y)}q.stroke()}},
 fish(q,x,y,R,a,t){const d=Math.sin(t*.7),s=Math.cos(t*.7)>0?1:-1,X=x+d*R*.36,Y=y+Math.sin(t*1.7)*R*.07;q.globalAlpha=a;q.fillStyle='rgba(110,180,200,.4)';q.beginPath();q.ellipse(x,y+R*.12,R*.84,R*.42,0,0,TAU);q.fill();q.save();q.translate(X,Y);q.scale(s*R/80,R/80);sh(q,'M-18,0L-34,-11L-30,0L-34,11Z','#e0662c');sh(q,'M-22,0C-12,-17 14,-15 22,0C14,15 -12,17 -22,0Z','#f28a3c');el(q,12,-3,4,4,'#fff');el(q,13,-3,2,2,'#1a0e0c');st(q,'M15,4q4,1 5,-1','#7a2c12',1.6);q.restore();q.globalAlpha=1;for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;q.strokeStyle=`rgba(230,250,255,${a*(1-p)})`;q.lineWidth=1.3;q.beginPath();q.arc(X+s*R*.3+Math.sin(p*9)*3,Y-p*R*.4,R*.03+p*2,0,TAU);q.stroke()}},
 sip(q,x,y,R,a,t){q.fillStyle=`rgba(170,60,40,${.75*a})`;const h=R*(.16+.05*Math.sin(t*1.1));q.beginPath();q.ellipse(x,y+R*.5,R*.6,h*1.4,0,0,TAU);q.fill();el(q,x,y+R*.5-h,R*.52,h*.5,`rgba(230,120,80,${.7*a})`)},
 scale(q,x,y,R,a,t){const b=Math.sin(t*.8)*.22;q.globalAlpha=a;q.save();q.translate(x,y-R*.1);q.strokeStyle='#ffe0a0';q.lineWidth=R*.05;q.beginPath();q.moveTo(0,-R*.28);q.lineTo(0,R*.42);q.moveTo(-R*.2,R*.44);q.lineTo(R*.2,R*.44);q.stroke();q.rotate(b);q.beginPath();q.moveTo(-R*.45,-R*.22);q.lineTo(R*.45,-R*.22);q.stroke();for(const s of[-1,1]){q.save();q.translate(s*R*.45,-R*.22);q.rotate(-b);q.beginPath();q.moveTo(0,0);q.lineTo(-R*.13,R*.3);q.moveTo(0,0);q.lineTo(R*.13,R*.3);q.lineWidth=R*.02;q.stroke();q.fillStyle='#ffe0a0';q.beginPath();q.arc(0,R*.3,R*.15,0,Math.PI);q.fill();q.restore()}q.restore();q.globalAlpha=1},
 sunset(q,x,y,R,a,t){const p=q.createLinearGradient(0,y-R*.2,0,y+R*.6);p.addColorStop(0,`rgba(255,120,80,${.1*a})`);p.addColorStop(.6,`rgba(255,120,60,${.8*a})`);p.addColorStop(1,`rgba(150,50,90,${.7*a})`);q.fillStyle=p;q.fillRect(x-R,y-R*.2,R*2,R);const d=(t*.12)%1;q.save();q.beginPath();q.rect(x-R,y-R,R*2,R*1.3);q.clip();el(q,x,y+R*(.1+d*.45),R*.26,R*.26,`rgba(255,226,130,${a})`);q.restore();q.strokeStyle=`rgba(255,220,150,${.7*a})`;q.lineWidth=R*.03;for(let i=0;i<4;i++){q.beginPath();const w=R*(.36-i*.07)+Math.sin(t*2+i)*4;q.moveTo(x-w,y+R*(.36+i*.08));q.lineTo(x+w,y+R*(.36+i*.08));q.stroke()}},
 bee(q,x,y,R,a,t){q.globalAlpha=a;const X=x+Math.sin(t*1.3)*R*.42,Y=y+Math.sin(t*2.6)*R*.2,s=Math.cos(t*1.3)>0?1:-1;q.setLineDash([2,5]);q.strokeStyle='rgba(255,240,190,.6)';q.lineWidth=1.4;q.beginPath();for(let i=0;i<16;i++){const u=t-i*.09;q[i?'lineTo':'moveTo'](x+Math.sin(u*1.3)*R*.42,y+Math.sin(u*2.6)*R*.2)}q.stroke();q.setLineDash([]);q.save();q.translate(X,Y);q.scale(s*R/90,R/90);const f=Math.sin(t*50)*.4;el(q,-3,-13,7,11,'rgba(240,250,255,.75)',-.4+f);el(q,5,-13,7,11,'rgba(240,250,255,.75)',.4-f);el(q,0,0,16,11,'#f2b930');q.fillStyle='#2a1608';q.fillRect(-6,-10,4.5,20);q.fillRect(2,-10.5,4.5,21);el(q,14,-1,7,7,'#2a1608');el(q,16,-2.5,1.8,1.8,'#fff');q.restore();q.globalAlpha=1},
 ink(q,x,y,R,a,t){q.strokeStyle=`rgba(40,60,130,${a})`;q.lineWidth=R*.05;const n=Math.min(1,(t%6)/3);for(let l=0;l<2;l++){q.beginPath();for(let i=0;i<=40*clamp(n*2-l,0,1);i++){const X=x-R*.5+i*R*.025;q[i?'lineTo':'moveTo'](X,y-R*.02+l*R*.24+Math.sin(i*.9)*R*.07*Math.sin(i*.31+l))}q.stroke()}},
 cloud(q,x,y,R,a,t){for(let k=0;k<2;k++){const X=x+Math.sin(t*.3+k*3)*R*.34,Y=y-R*.12+k*R*.22;for(const[u,v,s]of[[-.16,.02,.12],[0,-.05,.17],[.17,.02,.12],[0,.05,.14]])el(q,X+u*R,Y+v*R,s*R*1.3,s*R,`rgba(255,252,244,${.8*a})`)}q.strokeStyle=`rgba(190,226,240,${.8*a})`;q.lineWidth=R*.03;for(let i=0;i<3;i++){q.beginPath();q.ellipse(x,y+R*.42,R*(.2+((t*.3+i/3)%1)*.4),R*(.04+((t*.3+i/3)%1)*.06),0,0,TAU);q.stroke()}},
 whirl(q,x,y,R,a,t){q.lineWidth=R*.055;for(let k=0;k<3;k++){q.strokeStyle=`rgba(190,236,250,${a*(.9-k*.2)})`;q.beginPath();for(let i=0;i<46;i++){const b=i*.32+t*5+k*2.1,w=R*(.66-i*.0135);q[i?'lineTo':'moveTo'](x+Math.cos(b)*w,y-R*.4+i*R*.022+Math.sin(b)*w*.24)}q.stroke()}},
 ghost(q,x,y,R,a,t){q.globalAlpha=a;q.strokeStyle='rgba(255,236,200,.9)';q.lineWidth=R*.06;q.beginPath();for(let i=0;i<7;i++){q.lineTo(x-R*.42+i*R*.14,y+R*.5-i*R*.17);q.lineTo(x-R*.42+(i+1)*R*.14,y+R*.5-i*R*.17)}q.stroke();const p=Math.abs((t*.18)%2-1),X=x-R*.38+p*R*.84,Y=y+R*.4-p*R*1.0-Math.abs(Math.sin(t*4))*R*.05;q.save();q.translate(X,Y);q.scale(R/90,R/90);sh(q,'M-13,14C-15,-22 15,-22 13,14L8,9L4,15L0,9L-4,15L-8,9Z','rgba(240,250,255,.92)');el(q,-4,-5,2,2.8,'#2a3440');el(q,5,-5,2,2.8,'#2a3440');q.restore();q.globalAlpha=1},
 wind(q,x,y,R,a,t){q.lineWidth=R*.05;for(let i=0;i<5;i++){const p=(t*.5+i*.2)%1,Y=y+(i-2)*R*.24;q.strokeStyle=`rgba(226,244,250,${a*Math.sin(p*Math.PI)})`;q.beginPath();for(let k=0;k<14;k++){const X=x-R*1.1+(p*1.2+k*.06)*R*1.4;q[k?'lineTo':'moveTo'](X,Y+Math.sin(k*.5+i)*R*.05)}q.stroke()}const p=(t*.4)%1;q.save();q.translate(x-R+p*R*2,y+Math.sin(t*3)*R*.2);q.rotate(t*3);el(q,0,0,R*.08,R*.035,`rgba(230,150,60,${a*Math.sin(p*Math.PI)})`);q.restore()},
 waves(q,x,y,R,a,t){for(let k=0;k<3;k++){q.fillStyle=`rgba(${60+k*30},${140+k*26},${170+k*20},${.5*a})`;q.beginPath();q.moveTo(x-R,y+R*.7);for(let i=0;i<=24;i++)q.lineTo(x-R+i*R/12,y+R*(.02+k*.14)+Math.sin(i*.7+t*(1.6+k*.4)+k*2)*R*.07);q.lineTo(x+R,y+R*.7);q.fill()}},
 heart(q,x,y,R,a,t){const b=1+.1*Math.max(0,Math.sin(t*4))+.06*Math.max(0,Math.sin(t*4-.9));q.save();q.translate(x,y);q.scale(b*R/76,b*R/76);q.globalAlpha=a;sh(q,'M0,24C-34,2 -26,-24 -10,-22C-4,-21 0,-15 0,-12C0,-15 4,-21 10,-22C26,-24 34,2 0,24Z','#f0644a');el(q,-10,-11,4,5,'rgba(255,230,210,.8)',-.5);q.restore();q.globalAlpha=1},
 ship(q,x,y,R,a,t){q.globalAlpha=a;FX.waves(q,x,y+R*.3,R*.8,a,t);q.globalAlpha=a;q.save();q.translate(x+Math.sin(t*.4)*R*.2,y+R*.2+Math.sin(t*1.6)*R*.04);q.rotate(Math.sin(t*1.6)*.07);q.scale(R/64,R/64);sh(q,'M-26,0H28L20,14H-18Z','#7a3a20');st(q,'M0,0V-46M-16,0V-32','#5a3018',2.6);sh(q,'M3,-44C20,-34 22,-18 20,-6H3Z','#fff2d6');sh(q,'M-14,-30C-4,-24 -3,-12 -4,-5H-14Z','#f4d8b0');sh(q,'M0,-46L12,-50L0,-54Z','#d0482e');q.restore();q.globalAlpha=1},
 note(q,x,y,R,a,t){for(let i=0;i<4;i++){const p=(t*.32+i/4)%1,X=x+Math.sin(p*6+i*2)*R*.3,Y=y+R*.5-p*R*1.3;q.globalAlpha=a*Math.sin(p*Math.PI);q.save();q.translate(X,Y);q.scale(R/80,R/80);el(q,-5,6,7,5.4,'#fff0c4',-.35);q.fillStyle='#fff0c4';q.fillRect(0,-22,3,28);if(i%2)sh(q,'M0,-22C12,-18 14,-10 10,-2C10,-10 6,-13 0,-13Z','#fff0c4');q.restore()}q.globalAlpha=1},
 laugh(q,x,y,R,a,t){q.globalAlpha=a;const b=Math.abs(Math.sin(t*6))*R*.05;q.fillStyle='#fff2cc';for(let i=0;i<5;i++){const p=(t*.5+i/5)%1;q.globalAlpha=a*(1-p);q.font=`italic bold ${R*(.2+p*.16)}px ${FONT}`;q.textAlign='center';q.fillText('ha',x+Math.sin(i*2.4)*R*.5*(.4+p),y+R*.3-p*R*.9)}q.globalAlpha=a;st(q,`M${x-R*.2},${y+b}q${R*.2},${R*.24} ${R*.4},0`,'#fff2cc',R*.05);q.globalAlpha=1},
 storm(q,x,y,R,a,t){for(const[u,v,s]of[[-.3,-.2,.24],[0,-.28,.32],[.3,-.18,.24],[.04,-.12,.3]])el(q,x+u*R,y+v*R,s*R*1.2,s*R*.8,`rgba(70,72,100,${.8*a})`);q.strokeStyle=`rgba(180,210,240,${.7*a})`;q.lineWidth=1.6;for(let i=0;i<9;i++){const p=(t*1.6+i*.31)%1,X=x+(i-4)*R*.13;q.beginPath();q.moveTo(X,y+p*R*.6);q.lineTo(X-3,y+p*R*.6+R*.09);q.stroke()}if((t*.7)%1<.16){q.globalAlpha=a;sh(q,`M${x-R*.02},${y-R*.05}L${x-R*.2},${y+R*.3}H${x-R*.04}L${x-R*.12},${y+R*.62}L${x+R*.18},${y+R*.18}H${x+R*.02}L${x+R*.14},${y-R*.05}Z`,'#fff2a0');q.globalAlpha=1}},
 lamp(q,x,y,R,a,t){FX.ring(q,x,y,R,a,t);FX.sun(q,x,y,R,a*.8,t)}
};

/* ---------- sound: all of it made here, none of it recorded */
let AC=null,OUT,NOISE,BR,FI,HM,nextPop=0,nextPad=0,padN=0;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-17;OUT=AC.createGain();OUT.gain.value=.7;OUT.connect(c);c.connect(AC.destination);NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const loop=(type,f,Q)=>{const n=AC.createBufferSource(),b=AC.createBiquadFilter(),q=AC.createGain();n.buffer=NOISE;n.loop=true;b.type=type;b.frequency.value=f;b.Q.value=Q;q.gain.value=0;n.connect(b);b.connect(q);q.connect(OUT);n.start(0,Math.random());return{b,q}};BR=loop('bandpass',700,1.1);FI=loop('lowpass',420,.4);
  HM=[1,2.01,3.02].map((k,i)=>{const o=AC.createOscillator(),q=AC.createGain();o.type=i?'sine':'triangle';o.frequency.value=220*k;q.gain.value=0;o.connect(q);q.connect(OUT);o.start();return{o,q,k}})}
  if(AC.state!=='running'&&on)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type,at,to)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),o=AC.createOscillator(),q=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.006);q.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(q);q.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(f,d,v,to,Q,at)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),n=AC.createBufferSource(),b=AC.createBiquadFilter(),q=AC.createGain();n.buffer=NOISE;b.type='bandpass';b.Q.value=Q||1;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.02);q.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(b);b.connect(q);q.connect(OUT);n.start(t,Math.random());n.stop(t+d+.03)};
/* a glass note: a few partials that don't quite agree */
const chime=(f,v,at=0,d=1.6)=>{tone(f,d,v,'sine',at);tone(f*2.76,d*.5,v*.32,'sine',at);tone(f*5.4,d*.22,v*.16,'sine',at)};
const PEN=[0,2,4,7,9,12,14,16,19,21,24],nt=(n,b=392)=>b*Math.pow(2,n/12);
const SND={
 fire(){puff(260,.9,.5,900,.6);tone(90,.5,.2,'triangle',0,60)},tool(){puff(2400,.06,.22,1200,2);tone(420,.12,.13,'triangle',0,300)},tap(){tone(620,.09,.12,'triangle',0,520)},no(){tone(190,.16,.16,'triangle',0,150)},
 stick(){puff(900,.25,.4,300,1);tone(300,.3,.16,'sine',0,440)},dip(){puff(300,.7,.5,120,.8);tone(150,.6,.24,'sine',0,90)},
 near(n){chime(nt([0,7,12][n-1]),.13);if(n>2)chime(nt(16),.1,.12)},
 knock(){tone(1500,.05,.3,'square',0,900);puff(3200,.07,.35,1500,2);chime(nt(12),.16,.03,1)},land(){puff(240,.28,.4,90,1);chime(nt(7),.1,.02,.8)},
 light(i){chime(nt(PEN[2+i*2]),.17,0,1.8)},odd(){tone(nt(4,196),.25,.17,'triangle');tone(nt(1,196),.45,.17,'triangle',.22)},gift(){[0,4,7,12].forEach((n,i)=>chime(nt(n,523),.1,i*.09,1))},
 grand(){[0,4,7,12,16,19].forEach((n,i)=>chime(nt(n,262),.13,i*.16,3));tone(65.4,3.4,.3,'triangle')},horn(){tone(98,1.7,.3,'sawtooth');tone(98.7,1.7,.2,'sawtooth')},puffed(){puff(1200,.35,.3,500,1)},
 fx(k){const f={shout:()=>{for(let i=0;i<3;i++){tone(300,.3,.2/(i+1),'sawtooth',i*.42,520)}},sun:()=>[0,4,7].forEach((n,i)=>chime(nt(n),.1,i*.2)),fish:()=>{for(let i=0;i<4;i++)tone(420+i*90,.12,.12,'sine',i*.17,900)},bee:()=>{tone(210,1.1,.07,'sawtooth',0,240);tone(214,1.1,.06,'sawtooth',0,232)},whirl:()=>{for(let i=0;i<7;i++)tone(380-i*34,.13,.13,'sine',i*.14,240-i*20)},wind:()=>puff(500,1.8,.4,1100,3),fog:()=>SND.horn(),waves:()=>{puff(500,1.3,.35,260,.8);puff(700,1.4,.3,300,.8,1.1)},note:()=>[0,7,4,9].forEach((n,i)=>tone(nt(n,196),.7,.14,'triangle',i*.3)),laugh:()=>{for(let i=0;i<6;i++)tone(620-i*26,.1,.13,'triangle',i*.12,760-i*26)},storm:()=>{puff(120,2,.7,60,.7);puff(2500,.12,.4,900,1)},heart:()=>{for(let i=0;i<4;i++)tone(80,.16,.4,'sine',[0,.2,.9,1.1][i],52)},ring:()=>[0,7,12,19].forEach((n,i)=>chime(nt(n,330),.1,i*.14,2)),ghost:()=>tone(520,1.1,.1,'sine',0,760),steam:()=>puff(3000,1,.18,5000,1),scale:()=>{chime(nt(5),.1);chime(nt(9),.1,.35)},ship:()=>{puff(500,1.3,.3,260,.8);chime(nt(12),.1,.3);chime(nt(12),.1,.6)},ink:()=>puff(4200,.7,.12,5200,3),cloud:()=>chime(nt(9),.1),sip:()=>tone(500,.3,.12,'sine',0,900),tooth:()=>chime(nt(19),.08),sunset:()=>[7,4,0].forEach((n,i)=>chime(nt(n),.1,i*.3)),lamp:()=>SND.grand()}[k];if(f)f()}};
/* what goes on all the time: breath, fire, the hum of the glass, a slow chord now and then */
const hum=()=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime,play=G&&!G.out&&!panel&&!still&&!fin,set=(p,v,k=.06)=>p.setTargetAtTime(v,t,k);const b=play&&G.puff?1:0,c=play?clamp(G.give||0,0,1):0;set(BR.q.gain,b*(.1+.12*c));set(BR.b.frequency,c<.1?1500:520+c*380);set(FI.q.gain,.05+(play&&G.dip>0?.3:0),.15);
 const V=play?G.V:3e4,f=G&&G.sing?nt(-5-Math.round(clamp(V/7e4,0,12)),392):clamp(620-V/2100,150,620);HM.forEach((h,i)=>{set(h.o.frequency,f*h.k,.08);const s=play&&G.sing?(.05+.06*Math.max(0,beatOf(G))):b*c*.035;set(h.q.gain,s*[1,.4,.2][i]*(i&&G&&G.sing?.8:1))});
 if(t>nextPop){nextPop=t+.08+Math.random()*.5;puff(1500+Math.random()*2600,.03,.03+Math.random()*.07,900,3)}
 if(t>nextPad){nextPad=t+7.5;const ch=[[0,7,16],[5,12,21],[-3,4,12],[7,11,14]][padN++%4];ch.forEach((n,i)=>{const o=AC.createOscillator(),q=AC.createGain();o.type='triangle';o.frequency.value=nt(n,130.8);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.034,t+2.4+i*.4);q.gain.linearRampToValueAtTime(0,t+7.9);o.connect(q);q.connect(OUT);o.start(t);o.stop(t+8)})}};

/* ---------- state */
const KEY='breathe-out-1';let B,G=null,ORD=null,wait=true,panel=null,buttons=[],page=0,pick=-1,last=null,still=false,on=true,raf=0,prev=0,speed=1,fin=null,near={s:0,sh:0,ex:{}},tier=0,shift=0,pose=0,outT=0,idle=0,mood='ask',nearN=0,flash=0,askA=1,jackA=0,pinA=0,mouldA=0,only=0,bits=[],bake1=[],resT=0,lit3=0,freeN=0,skip=null,pickT=0,coldT=0;
const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;reduced=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',e=>reduced=e.matches);
const load=()=>{try{return mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){return freshBook()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
B=load();
const live=t=>{document.getElementById('live').textContent=t};
const see=k=>B.seen[k]=(B.seen[k]||0)+1;
const FREE={free:1,name:'Just blowing',ask:'',who:'me',do:null,n:-1};
const begin=o=>{ORD=o;if(o.free)o={...FREE,tools:BENCH.slice(0,Math.min(6,openBench(B)+1)).map(b=>b.id)};G=startBlow(o,B.sand);wait=true;still=false;tier=0;near={s:0,sh:0,ex:{}};shift=0;pose=0;outT=0;idle=0;mood='ask';askA=1;coldT=0;last=null;panel=null;keysEl.textContent='';buttons=[];jackA=pinA=mouldA=0;bits=[];lit3=0;queue();live(o.free?'Blow whatever you like.':WHO[o.who]+': '+o.ask)};
/* faces are painted a little ahead of time, one at a time */
const queue=()=>{bake1=[];const add=(w,m)=>{if(w!=='me'&&!PEOPLE[w+m])bake1.push([w,m])};if(ORD&&!ORD.free)for(const m of['ask','joy','meh','huh'])add(ORD.who,m);for(const n of[1,2,0,3,4])if(!PEOPLE['me'+n])bake1.push(['me',n]);for(const o of waiting(B))add(o.who,'ask');const b=openBench(B);for(const o of ORDERS[b])add(o.who,'ask')};
const shelve=(o,k)=>{if(k.n>=0&&!k.a){const i=B.shelf.findIndex(s=>s.n===k.n&&!s.a);if(i>=0){if(B.shelf[i].t<=k.t)B.shelf.splice(i,1);else return}}B.shelf.push(k);while(B.shelf.length>84){const i=B.shelf.findIndex(s=>s.a||s.n<0||s.n>=100);B.shelf.splice(Math.max(0,i),1)}};
const FN=['A bottle for','A thing for','A hat for','A home for','A lamp for','A bell for'],FM=['one raindrop','a polite snail','Thursday','a lost sock','the moon, on loan','a very thin cat','nobody in particular','a big sneeze','two olives','a warm evening','an idea','a shy spoon'];
const finish=()=>{if(!G||G.out||wait)return;knock(G);SND.knock();outT=0;const o=G.o;if(G.pinA)G.pinA=0;
 if(o.free){const R=rng(B.made*31+7),nm=FN[Math.floor(R()*FN.length)]+' '+FM[Math.floor(R()*FM.length)];last={o,name:nm,line:'You made that up as you went. So does everybody.',tier:3,gifts:[],free:1,fx:null};serve(B,G);shelve(o,keep(G,{n:-1,a:nm,u:'Made for no reason. The best reason.'}));mood='ask'}
 else{const r=serve(B,G),odd=!r.tier;const nm=odd?o.odd[0]:o.name;let line=odd?o.odd[1]:r.tier===3?o.good:o.ok;last={o,name:nm,line,odd,mercy:r.mercy,tier:r.tier,gifts:r.gifts,fx:odd?null:o.fx};if(!o.last){G.tier=r.tier;shelve(o,keep(G,{n:o.n,...(odd||o.strange?{a:nm}:{}),...(odd?{u:o.odd[1]}:{}),...(o.strange?{f:o.fx}:{})}))}mood=odd?'huh':r.tier===3?'joy':r.tier===2?'joy':'meh'}
 see('knock');save();queue()};

/* ---------- words */
const font=(s,b,i)=>`${i?'italic ':''}${b?'bold ':''}${s}px ${FONT}`;
const lines=(q,t,w)=>{const o=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(q.measureText(n).width>w&&l){o.push(l);l=p}else l=n}if(l)o.push(l);return o};
const text=(q,t,x,y,s,c,o={})=>{q.font=font(s,o.b,o.i);q.textAlign=o.a||'left';q.textBaseline='alphabetic';q.fillStyle=c;const L=o.w?lines(q,t,o.w):[t];L.forEach((l,i)=>q.fillText(l,x,y+i*s*1.24));return L.length*s*1.24};
const fitS=(q,t,s,w,b)=>{q.font=font(s,b);const n=q.measureText(t).width;return n>w?Math.max(11,s*w/n):s};

/* ---------- things to press, and their pictures (60 by 60, middle at 0) */
const ICON={
 mallet(q){q.save();q.rotate(-.5);q.fillStyle='#7a4a24';q.fillRect(-3.5,-6,7,32);q.fillStyle='#c08a4c';q.beginPath();q.roundRect(-19,-19,38,17,5);q.fill();q.fillStyle='#8c5a2c';q.fillRect(-19,-7,38,4);q.fillStyle='#e8bc7c';q.fillRect(-15,-17,26,3);q.restore()},
 jack(q){q.lineWidth=4;q.strokeStyle='#d8d2c4';q.beginPath();q.moveTo(-4,22);q.quadraticCurveTo(-22,0,-6,-20);q.moveTo(4,22);q.quadraticCurveTo(22,0,6,-20);q.stroke();q.strokeStyle='#8a8478';q.lineWidth=6;q.beginPath();q.arc(0,21,5,0,Math.PI);q.stroke()},
 hand(q){q.lineWidth=4;q.strokeStyle='#8c8274';q.beginPath();q.moveTo(22,22);q.lineTo(-2,-2);q.stroke();q.lineWidth=8;q.strokeStyle='#ffb54a';q.beginPath();q.arc(-9,-6,11,.9,4.6);q.stroke();q.lineWidth=3;q.strokeStyle='#fff0b8';q.beginPath();q.arc(-9,-6,11,1.3,3.8);q.stroke()},
 pot(q){el(q,0,-8,20,6,'#2a1810');q.fillStyle='#8a5a38';q.beginPath();q.moveTo(-20,-8);q.quadraticCurveTo(-24,22,-10,23);q.lineTo(10,23);q.quadraticCurveTo(24,22,20,-8);q.quadraticCurveTo(0,1,-20,-8);q.fill();const c=POTC[B.sand];q.fillStyle=rgb(c);q.beginPath();q.moveTo(-17,-8);q.quadraticCurveTo(-2,-26,17,-8);q.quadraticCurveTo(0,-2,-17,-8);q.fill();for(let i=0;i<4;i++)el(q,-9+i*6,8+i%2*5,2,2,rgb(c))},
 pin(q){q.lineWidth=4;q.strokeStyle='#d8d2c4';q.beginPath();q.moveTo(-9,24);q.quadraticCurveTo(-13,2,-1,-7);q.moveTo(9,24);q.quadraticCurveTo(13,2,1,-7);q.stroke();q.lineWidth=3;q.strokeStyle='#ffc46a';q.beginPath();for(let i=0;i<22;i++)q.lineTo(Math.sin(i*.9)*8,-8-i*.75);q.stroke()},
 dip(q){q.fillStyle='rgba(255,170,70,.5)';q.beginPath();q.ellipse(0,2,22,23,0,0,TAU);q.fill();q.lineWidth=3;q.strokeStyle='#ffd88a';q.stroke();q.beginPath();q.ellipse(0,-1,12,13,0,0,TAU);q.fillStyle='#fff0c0';q.fill()},
 mould(q){q.fillStyle='#8c5a30';q.beginPath();q.roundRect(-23,-20,46,42,5);q.fill();q.fillStyle='#2a160c';q.beginPath();q.moveTo(-5,-20);q.lineTo(-5,-11);q.lineTo(-14,-5);q.lineTo(-14,15);q.lineTo(14,15);q.lineTo(14,-5);q.lineTo(5,-11);q.lineTo(5,-20);q.fill();q.fillStyle='#d8a86a';q.fillRect(-1,-20,2,42)},
 shelf(q){q.fillStyle='#b98048';q.fillRect(-22,13,44,5);for(const[x,h,c]of[[-13,20,'#a8d0b4'],[1,28,'#ec9a70'],[14,17,'#7a94dc']]){q.fillStyle=c;q.beginPath();q.roundRect(x-6,13-h*.7,12,h*.7,5);q.fill();q.fillRect(x-2,13-h,4,h*.4)}},
 sand(q){q.fillStyle=rgb(SAND[B.sand].tint);q.beginPath();q.moveTo(-23,16);q.quadraticCurveTo(-6,-20,2,-18);q.quadraticCurveTo(12,-16,23,16);q.quadraticCurveTo(0,22,-23,16);q.fill();for(let i=0;i<7;i++)el(q,-11+i*4,8-(i%3)*7,1.4,1.4,'rgba(60,30,10,.5)')},
 free(q){for(const[x,y,r]of[[-9,6,13],[9,-6,10],[12,13,6]]){q.lineWidth=2.6;q.strokeStyle='#ffd88a';q.fillStyle='rgba(255,190,90,.3)';q.beginPath();q.arc(x,y,r,0,TAU);q.fill();q.stroke();el(q,x-r*.35,y-r*.4,r*.2,r*.2,'#fff6da')}},
 again(q){q.lineWidth=4.5;q.strokeStyle='#ffd88a';q.beginPath();q.arc(0,2,14,-.6,4.2);q.stroke();q.fillStyle='#ffd88a';q.beginPath();q.moveTo(17,-14);q.lineTo(16,4);q.lineTo(2,-4);q.fill()}};
const TOOLN={jack:'Tongs',hand:'Hot rod',pot:'Colour',pin:'Pincers',dip:'Second skin',mould:'Mould'};
const playBtns=()=>{const o=[];if(!G||G.out||panel||fin)return o;const y=Z.bot-32,s=Z.wide?Z.pr+66:Z.cx-43,small=G.tools.length>2;o.push({id:'mallet',x:Z.cx+s,y,r:33,act:finish});G.tools.forEach((t,i)=>{const st=small?Math.min(58,(Z.bot-Z.gy-10)/3):70;o.push({id:t,x:Z.cx-s+(small&&i>2?st*1.02:0)-(small&&Z.wide?st*1.1:0),y:y-(small?i%3:i)*st,r:small?25:33,act:()=>tool(t)})});return o};
const tool=t=>{if(wait)return;if(t==='mould'&&!G.aim&&!G.mould){const k=Object.keys(MOULD);freeN++;G.mouldPick=k[freeN%k.length]}useTool(G,t);see('t'+t)};
const plaque=(q,b,on0,press)=>{const r=b.r*(press?.93:1);q.save();q.translate(b.x,b.y);el(q,1,4,r+1,r+1,'rgba(10,3,0,.55)');const p=q.createRadialGradient(-r*.3,-r*.4,2,0,0,r*1.2);p.addColorStop(0,on0?'#d88a3c':'#8a5a32');p.addColorStop(1,on0?'#8a3c14':'#3e2213');el(q,0,0,r,r,p);q.lineWidth=2.5;q.strokeStyle=on0?'#ffe0a0':'#c8925a';q.beginPath();q.arc(0,0,r-1.5,0,TAU);q.stroke();q.scale(r/33,r/33);ICON[b.id](q);q.restore()};
const flame=(q,x,y,s,a)=>{const w=Math.sin(clock*9+x)*s*.08;q.fillStyle=`rgba(255,140,40,${a})`;q.beginPath();q.moveTo(x-s*.36,y);q.quadraticCurveTo(x-s*.44,y-s*.5,x+w,y-s*1.15);q.quadraticCurveTo(x+s*.44,y-s*.5,x+s*.36,y);q.quadraticCurveTo(x,y+s*.3,x-s*.36,y);q.fill();el(q,x,y-s*.2,s*.18,s*.32,`rgba(255,240,180,${a})`)};
const candle=(q,x,y,on0,k=1,ink)=>{q.fillStyle=ink&&!on0?'#b98e58':'#e8d8b4';q.fillRect(x-3*k,y,6*k,9*k);if(ink){q.strokeStyle='#5a3018';q.lineWidth=1.5;q.strokeRect(x-3*k,y,6*k,9*k)}if(on0)flame(q,x,y-1,12*k,1);else{q.strokeStyle='#4a2a16';q.lineWidth=1.6;q.beginPath();q.moveTo(x,y);q.lineTo(x,y-4*k);q.stroke()}};

/* ---------- the scene while somebody blows */
const spot=()=>{ /* where the glass is: hanging, falling, or shown */
 const u=Z.U,x=Z.cx,y=Z.gy+(wait&&!reduced?Math.sin(clock*1.6)*2:0);if(!G||!G.out)return{x,y,u};const L=G.y[N],Rm=Math.max(...G.r),e=1-Math.pow(1-clamp((outT-.42)/.6,0,1),3),f=clamp(outT/.36,0,1),drop=(Z.pit-6-(Z.gy+L*u))*f*f;
 const P=panel||{x:0,y:Z.bot-250,w:0},room=W-P.x-P.w;const top=T0+(Z.wide?70:46),base=Z.wide?Z.bot-58:P.y-9,fh=base-top;const u1=Math.min(fh*.92/(L+4),(Z.wide?room<620?room*.2:W*.17:W*.25)/Math.max(30,Rm+(G.hy.length?16:0)),Z.U*1.15),x1=Z.wide&&room<620?P.x+P.w+room*.3:Z.wide?Math.max(Z.cx,(P.x+P.w+W)/2-60):W*.36,y1=base-L*u1;return{x:mix(x,x1,e),y:mix(y+drop,y1,e),u:mix(u,u1,e),e,base,room}};
const custAt=s=>{const hb=clamp(Z.av*.25,104,Z.wide?270:190),wb=hb*180/234;const p={x:Z.wide?Z.cx+Math.min(W*.35,Z.pr+76+wb):W-wb*(ORD&&ORD.who==='stilt'?.3:.4),y:Z.bot-(Z.wide?-8:62)-hb,h:hb};if(s.e){const slim=Z.wide&&s.room<620,h=Math.min(slim?Math.min(H*.46,s.room*.54):Z.wide?H*.46:190,(s.base-T0-40)*.98);const x=slim?W-h*.38:Z.wide?Math.min(W-h*.42,s.x+W*.22):W*.79,y=Z.wide?Z.bot+24-h:s.base+7-h;return{x:mix(p.x,x,s.e),y:mix(p.y,y,s.e),h:mix(p.h,h,s.e)}}return p};
const slab=(x,y,w,h)=>{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#a06a38');q.addColorStop(.12,'#7a4a26');q.addColorStop(1,'#2e190e');g.fillStyle=q;g.fillRect(x,y,w,h);g.fillStyle='rgba(255,210,140,.35)';g.fillRect(x,y,w,2);g.strokeStyle='rgba(30,14,6,.5)';g.lineWidth=1.5;for(let i=1;i<4;i++){g.beginPath();g.moveTo(x,y+i*h/4);g.quadraticCurveTo(x+w/2,y+i*h/4+4,x+w,y+i*h/4-2);g.stroke()}};
const shadowOf=()=>{const A=G.aim;if(!A)return;const x=Z.cx,y=Z.gy+shift*Z.U,u=Z.U;g.save();const a=G.out?clamp(1-outT*2.2,0,1):1;if(a<=0){g.restore();return}g.globalAlpha=a;
 g.lineCap='round';A.hand.forEach(([hy,s])=>{const r=radiusAt(A.r,A.y,hy);g.beginPath();handleAt(g,x+s*r*u,y+hy*u,s,u);g.lineWidth=10*u;g.strokeStyle='rgba(38,16,6,.9)';g.stroke()});
 g.beginPath();shape(g,A.r,A.y,x,y,u);g.fillStyle='rgba(38,16,6,.86)';g.fill();g.lineWidth=1.6;g.strokeStyle='rgba(255,226,170,.6)';g.stroke();
 g.save();g.beginPath();shape(g,A.r,A.y,x,y,u);g.clip();
 if(A.pot){const yb=y+A.pot*u,c=rgb(POTC[G.sand],.62);g.fillStyle=c;g.fillRect(x-110*u,yb,220*u,240*u);g.fillStyle='rgba(38,16,6,.6)';for(let r=0;r<12;r++)for(let k=-9;k<10;k++)el(g,x+(k+(r%2)/2)*12*u,yb+(8+r*11)*u,2.4*u,2.4*u,'rgba(38,16,6,.5)')}
 if(A.pin){const L=A.L;for(let k=0;k<6;k++){let f=false;g.beginPath();for(let i=1;i<=N;i++){const b=k*TAU/6+A.pin*A.y[i]/L,z=Math.cos(b);if(z<0){f=false;continue}g[f?'lineTo':'moveTo'](x+Math.sin(b)*A.r[i]*u,y+A.y[i]*u);f=true}g.lineWidth=2.6*u;g.strokeStyle='rgba(255,206,130,.42)';g.stroke()}}
 g.restore();
 if(A.inner){g.beginPath();shape(g,A.inner.r,A.inner.y,x,y,u);g.fillStyle=G.inner?'rgba(38,16,6,.2)':'rgba(255,190,110,.36)';g.fill();g.setLineDash([6*u,5*u]);g.lineWidth=2;g.strokeStyle='rgba(255,232,180,.85)';g.stroke();g.setLineDash([])}
 g.restore()};
/* the outline lights up wherever the glass has reached it */
const reached=()=>{const A=G.aim;if(!A||G.out)return;const first=A.inner&&!G.inner,T=first?A.inner:A,x=Z.cx,y=Z.gy,u=Z.U;const L=T.y[N];g.save();g.lineWidth=3.4;g.strokeStyle='#ffe58a';g.lineCap='round';for(const s of[-1,1]){let f=false;g.beginPath();for(let yy=5;yy<L-1;yy+=3){const a=radiusAt(T.r,T.y,yy),b=radiusAt(G.r,G.y,yy+shift);if(a>7.5&&b>3&&Math.abs(a-b)<4.2){g[f?'lineTo':'moveTo'](x+s*a*u,y+(yy+shift)*u);f=true}else f=false}g.stroke()}
 /* where the glass has grown past it, the outline shows through */
 g.lineWidth=2.2;g.strokeStyle='rgba(74,18,4,.8)';g.setLineDash([7,6]);if(G.V>(first?volume(T.r,T.y):A.V)*.4)for(const s of[-1,1]){let f=false;g.beginPath();for(let yy=4;yy<=L;yy+=2){const a=radiusAt(T.r,T.y,yy),b=radiusAt(G.r,G.y,yy+shift);if(b-a>=4.2){g[f?'lineTo':'moveTo'](x+s*a*u,y+(yy+shift)*u);f=true}else f=false}if(f)g.lineTo(x,y+(L+shift)*u);g.stroke()}g.setLineDash([]);g.lineWidth=3.4;g.strokeStyle='#ffe58a';
 if(Math.abs(G.y[N]-L-shift)<4.5){const q=radiusAt(T.r,T.y,L-4)*.6*u;g.beginPath();g.moveTo(x-q,y+(L+shift)*u-1);g.quadraticCurveTo(x,y+(L+shift)*u+2,x+q,y+(L+shift)*u-1);g.stroke()}g.restore()};
const gadgets=s=>{const{x,y,u}=s,L=G.y[N];if(G.out)return;
 const J=G.tools.includes('jack');if(J&&(jackA>.02||true)){const yy=y+G.jackY*u,r=radiusAt(G.r,G.y,G.jackY),off=mix(r+34,r+1,jackA)*u;g.globalAlpha=.3+.7*jackA;for(const d of[-1,1]){g.lineCap='round';g.strokeStyle='#3a342c';g.lineWidth=9*u*.7;g.beginPath();g.moveTo(x+d*off,yy);g.quadraticCurveTo(x+d*(off+40*u),yy+6*u,x+d*(off+(Z.wide?90:60)*u),yy+34*u);g.stroke();g.strokeStyle='#cfc6b4';g.lineWidth=3.4*u*.8;g.beginPath();g.moveTo(x+d*off,yy-1.5*u);g.quadraticCurveTo(x+d*(off+40*u),yy+4*u,x+d*(off+(Z.wide?90:60)*u),yy+31*u);g.stroke()}g.globalAlpha=1}
 if(pinA>.02){const yy=y+(L+mix(30,-3,pinA))*u;g.globalAlpha=pinA;for(const d of[-1,1]){g.strokeStyle='#3a342c';g.lineWidth=7*u;g.beginPath();g.moveTo(x+d*2*u,yy);g.quadraticCurveTo(x+d*20*u,yy+16*u,x+d*7*u,yy+50*u);g.stroke();g.strokeStyle='#cfc6b4';g.lineWidth=2.6*u;g.stroke()}g.globalAlpha=1}
 if(G.pot){const yy=y+G.potY*u,r=(radiusAt(G.r,G.y,G.potY)+7)*u,c=rgb(POTC[G.sand]);g.lineWidth=5*u*.7;g.strokeStyle=c;g.beginPath();g.ellipse(x,yy,r,r*.17+2,0,0,TAU);g.stroke();g.lineWidth=1.5;g.strokeStyle='rgba(255,246,214,.9)';g.stroke();for(let i=0;i<14;i++){const b=i*2.4+clock*2;el(g,x+Math.cos(b)*r,yy+((clock*70+i*9)%26)*u*.6,1.8*u,1.8*u,c)}}
 if(G.tools.includes('hand')&&!wait&&G.hy.length<(G.aim?G.aim.hand.length:2)){const ry=rodY(G),side=G.hy.length%2?-1:1,r=radiusAt(G.r,G.y,ry),X=x+side*(r+11+2*Math.sin(clock*3))*u,Y=y+ry*u;g.lineCap='round';g.strokeStyle='#4a4238';g.lineWidth=5*u*.8;g.beginPath();g.moveTo(X+side*16*u,Y+3*u);g.lineTo(X+side*90*u,Y+36*u);g.stroke();g.save();g.beginPath();handleAt(g,X,Y,side,u);g.lineWidth=8*u;g.strokeStyle='#ff9a34';g.stroke();g.lineWidth=3.4*u;g.strokeStyle='#fff0b8';g.stroke();g.restore()}
 if(mouldA>.02){const M=G.mouldOf,o=(1-mouldA)*70*u,bx=92*u,H2=(M[M.length-1][0]+13)*u;g.globalAlpha=Math.min(1,mouldA*1.5);for(const d of[-1,1]){const half=new Path2D();half.moveTo(x+d*(M[0][1]*u+o),y+M[0][0]*u+6*u);M.forEach(p=>half.lineTo(x+d*(p[1]*u+o),y+Math.max(6,p[0])*u));half.lineTo(x+d*o,y+M[M.length-1][0]*u);half.lineTo(x+d*o,y+H2);half.lineTo(x+d*(bx+o),y+H2);half.lineTo(x+d*(bx+o),y+6*u);half.closePath();const q=g.createLinearGradient(x+d*o,0,x+d*(bx+o),0);q.addColorStop(0,'#a8622a');q.addColorStop(.3,'#7c4820');q.addColorStop(1,'#3c200f');g.fillStyle=q;g.fill(half);g.save();g.clip(half);g.lineCap='round';/* the grain of the pear wood, in brush strokes */for(let i=0;i<54;i++){const X=x+d*(o+(i*.618034%1)*95*u),Y=y+(i*.754878%1)*H2,l=(26+(i*13)%34)*u;g.lineWidth=(2+(i%4)*1.7)*u;g.strokeStyle=['rgba(214,140,70,.2)','rgba(40,16,6,.24)','rgba(150,84,36,.34)','rgba(28,12,6,.2)'][i%4];g.beginPath();g.moveTo(X,Y-l/2);g.quadraticCurveTo(X+Math.sin(i*2.3)*6*u,Y,X+Math.sin(i)*3*u,Y+l/2);g.stroke()}const w=g.createRadialGradient(x,y+H2*.5,10*u,x,y+H2*.5,104*u);w.addColorStop(0,`rgba(255,170,70,${.5*heat(G)})`);w.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=w;g.fillRect(x-110*u,y,220*u,H2);/* iron bands */for(const f of[.2,.8]){const Y=y+H2*f;g.fillStyle='rgba(30,22,18,.85)';g.fillRect(d>0?x+68*u+o:x-94*u-o,Y-5*u,26*u,10*u);g.fillStyle='rgba(190,164,130,.4)';g.fillRect(d>0?x+68*u+o:x-94*u-o,Y-5*u,26*u,1.8*u)}g.restore();g.lineJoin='round';g.lineWidth=3.4;g.strokeStyle='rgba(38,16,6,.7)';g.stroke(half);g.lineWidth=1.3;g.strokeStyle='rgba(240,168,90,.6)';g.stroke(half)}g.globalAlpha=1}};
const pitFire=()=>{const pr=Z.pr||100,x=Z.cx,y=Z.pit+8,up=G&&G.dip>0&&!G.out?Math.min(1,G.dip*2):0,cold=G&&!G.out&&!wait&&heat(G)<.42?.35:0;g.save();g.globalCompositeOperation='lighter';const s=pr*(1.9+.12*Math.sin(clock*7)+up*2.3);g.globalAlpha=.42+up*.5;g.drawImage(GLOW,x-s,y-s*.7,s*2,s*1.4);g.globalAlpha=1;const n=11,h=.28+cold+up*2.2;for(let i=0;i<n;i++){const f=(i/(n-1)-.5)*1.5,w=pr*.17,t=clock*(5+i%3)+i*2,hh=pr*h*(1-Math.abs(f)*.8)*(.72+.28*Math.sin(t)),X=x+f*pr;g.fillStyle=`rgba(${230},${80+(i%3)*34},20,${.3+up*.12})`;g.beginPath();g.moveTo(X-w,y);g.quadraticCurveTo(X-w*.9,y-hh*.5,X+Math.sin(t*.7)*w*.6,y-hh);g.quadraticCurveTo(X+w*.9,y-hh*.5,X+w,y);g.fill()}g.restore()};
const scene=()=>{const s=spot(),e=s.e||0;g.drawImage(WALL,0,0,W,H);
 Z.shelf.forEach(([x,y,w],i)=>{const n=Z.wide?4:2,l=B.shelf.filter(k=>k.t>0&&!k.a).slice(-n*(i+1),i?-n*i:undefined);l.forEach((k,j)=>{const t=thumb(k,Z.wide?84:44);g.drawImage(t,x+(j+.5)*w/n-(Z.wide?42:22),y-(Z.wide?84:44),Z.wide?84:44,Z.wide?84:44)})});
 /* one spark in the lighthouse for every ring */
 if(Z.lamp){const[a,b,k]=Z.lamp,n=rings(B);for(let i=0;i<n;i++)el(g,a+(-14+i*4)*k,b-26*k-Math.sin(i/7*Math.PI)*7*k,1.7*k+.6,1.7*k+.6,'#ffe08a')}
 if(G)shadowOf();
 /* the glassblower */
 const bh=Z.hh*1.95,bw=bh*180/234,bf=1-e*(Z.wide?0:1);if(bf>.02){const n=G&&G.out?(mood==='joy'?4:0):G&&G.puff&&!wait?(G.lung<.35?2:1):G&&(G.lung<.25||G.pant)&&!wait?3:0,im=PEOPLE['me'+n]||PEOPLE.me0||person('me',0);const my=Z.gy-Z.pipe-bh*112/234+(n===1||n===2?1.5:0);g.globalAlpha=bf;g.save();g.beginPath();g.rect(0,-200,W,Z.by+200);g.clip();g.drawImage(im,Z.cx-bw/2,my,bw,bh);g.restore();g.drawImage(Z.rail,Z.cx-Z.gw,Z.by-10,Z.gw*2,30);
  const pw=5.6*clamp(Z.U,.9,2);const q=g.createLinearGradient(Z.cx-pw,0,Z.cx+pw,0);q.addColorStop(0,'#2c241c');q.addColorStop(.35,'#cdbb9c');q.addColorStop(1,'#3a3026');g.fillStyle=q;g.fillRect(Z.cx-pw*.8,Z.gy-Z.pipe-2,pw*1.6,Z.pipe+4);g.fillRect(Z.cx-pw*1.1,Z.gy-7,pw*2.2,8);const ph=G?G.ph:0;g.fillStyle='rgba(40,20,10,.6)';for(let i=0;i<3;i++){const a=ph+i*TAU/3;if(Math.cos(a)>0)g.fillRect(Z.cx+Math.sin(a)*pw*.7-1,Z.gy-Z.pipe,2,Z.pipe-8)}
  const f=fistOf(),fw=bh*.24,fh=fw*50/76,r=Math.sin(ph)*fw*.1;g.drawImage(f,Z.cx-fw*.26+r,Z.gy-Z.pipe*.2-fh*.5,fw,fh);g.save();g.translate(Z.cx,0);g.scale(-1,1);g.drawImage(f,-fw*.26+r,Z.gy-Z.pipe*.5-fh*.5,fw,fh);g.restore();g.globalAlpha=1}
 /* the dark, and the one light in it */
 const H1=G?heat(G):.5,E=G&&G.out?mix(H1,.8,clamp(outT/1.2,0,1)):clamp(.2+H1*.9,0,1.1),R=G?Math.max(...G.r):40,ly=s.y+(G?G.y[N]*.55:60)*s.u,r2=(150+R*1.05+165*E)*Math.max(1,Z.U*.82);const d=g.createRadialGradient(s.x,ly,r2*.18,s.x,ly,r2*1.45);d.addColorStop(0,'rgba(26,8,2,0)');d.addColorStop(.35,`rgba(24,8,2,${.3-.12*E})`);d.addColorStop(.7,`rgba(20,7,3,${.74-.12*E})`);d.addColorStop(1,`rgba(14,5,3,${.9-.08*E})`);g.fillStyle=d;g.fillRect(0,0,W,H);
 if(!e)pitFire();
 /* the one who is waiting */
 if(ORD&&!ORD.free&&!fin){const c=custAt(s),m=G&&G.need&&G.palB>.3&&!G.out?'huh':mood,w=c.h*180/234,b=reduced?0:Math.sin(clock*1.5)*1.5-(G&&G.out&&mood==='joy'&&outT>1?Math.abs(Math.sin(clock*6))*7:0);if(LOOK[ORD.who].ghost)g.globalAlpha=.72;const im=PEOPLE[ORD.who+m]||PEOPLE[ORD.who+'ask']||person(ORD.who,'ask');g.drawImage(im,c.x-w/2,c.y+b,w,c.h);g.globalAlpha=1;Z.cust=[c.x-w*.03,c.y+c.h*.48];if(!Z.wide||e<1){if(!e&&Z.wide)slab(c.x-w*.56,c.y+c.h-4,w*1.3+60,H-c.y-c.h+10)}}
 if(Z.wide&&e>0){g.globalAlpha=e;slab(-6,Z.bot-58,W+12,H-Z.bot+64);g.globalAlpha=1}
 if(!Z.wide&&!e&&G)slab(-6,Z.bot-66,W+12,H-Z.bot+72);
 if(!G)return;const V=view(G),S=SAND[G.sand].tint;
 if(G.out&&outT>.5){const a=clamp((outT-.5)/1,0,1);caustic(g,s.x+R*s.u*.2,s.y+G.y[N]*.42*s.u,R*s.u*1.02,S,a*.8,reduced?1:clock*.35)}
 g.save();g.globalCompositeOperation='lighter';const gs=(R*1.5+66)*s.u*(1.12+.03*Math.sin(clock*5))*(.6+.6*H1);g.globalAlpha=clamp(H1*1.05,0,.85);g.drawImage(GLOW,s.x-gs,ly-gs,gs*2,gs*2);if(G.sing&&!G.out&&!wait){const b=Math.max(0,beatOf(G)+.15);g.globalAlpha=b*.5;g.drawImage(GLOW,s.x-gs*1.3,ly-gs*1.3,gs*2.6,gs*2.6)}g.restore();
 if(G.sing&&!G.out&&!wait){const b=beatOf(G)+.15;for(let i=0;i<3;i++){const p=((G.t/1.7+.02+i/3)%1);g.strokeStyle=`rgba(255,232,170,${b>0?.5*(1-p):.14*(1-p)})`;g.lineWidth=2.4;g.beginPath();g.ellipse(s.x,ly,(R+8+p*34)*s.u,(G.y[N]*.5+8+p*30)*s.u,0,0,TAU);g.stroke()}}
 if(G.need&&!G.out)partner(s);
 const inf=drawGlass(g,V,s.x,s.y,s.u);
 if(G.need&&!G.out&&G.palB>0){g.save();g.beginPath();shape(g,G.r,G.y,s.x,s.y,s.u);g.clip();const p=g.createRadialGradient(s.x,ly,2,s.x,ly,R*s.u);p.addColorStop(0,`rgba(214,240,255,${.75*G.palB})`);p.addColorStop(1,'rgba(170,210,255,0)');g.fillStyle=p;g.fillRect(s.x-R*s.u,s.y,R*2*s.u,G.y[N]*s.u);g.restore()}
 if(last&&last.fx&&outT>1){g.save();g.beginPath();const a=clamp((outT-1)/.7,0,1)*(last.tier===3?1:last.tier===2?.75:.45);const k=last.fx,open0=/shout|ring|wind|laugh|steam|note|lamp/.test(k);if(!open0){shape(g,G.r,G.y,s.x,s.y,s.u);g.clip()}FX[k](g,s.x,s.y+inf.ym*s.u,inf.Rm*s.u*.94,a,reduced?1.3:clock);g.restore()}
 reached();gadgets(s);
 for(const b of bits){g.globalAlpha=1-b.t/b.d;el(g,b.x,b.y,b.r,b.r,b.c);g.globalAlpha=1}
 if(flash>0){g.fillStyle=`rgba(255,220,150,${flash*.35})`;g.fillRect(0,0,W,H)}};
/* the second breath comes down a second pipe */
const partner=s=>{const c=Z.cust||[W-50,Z.gy+160],k=clamp(Z.U*.62,.8,1.7),x=s.x+3,y=s.y-3,A=[c[0]-5*k,c[1]],C1=[c[0]-74*k,c[1]+10*k],C2=[c[0]-4*k,Math.min(y-20,c[1]-90)],E=[x,y];const at=u=>{const v=1-u,f=i=>v*v*v*A[i]+3*v*v*u*C1[i]+3*v*u*u*C2[i]+u*u*u*E[i];return[f(0),f(1)]};
 if(!G.old){g.lineCap='round';const way=()=>{g.beginPath();g.moveTo(...A);g.bezierCurveTo(...C1,...C2,...E)};for(const[w,l,o]of[[9,'#24170d',0],[6.4,'#8a5a2c',0],[3.4,'#c8924c',-.8],[1.2,'rgba(255,232,180,.75)',-1.7]]){g.save();g.translate(o*k*.7,o*k);way();g.lineWidth=w*k;g.strokeStyle=l;g.stroke();g.restore()}
  /* brass collars, and the end she blows into */
  for(const u of[.3,.62]){const[a,b]=at(u),[d,e]=at(u+.02);g.save();g.translate(a,b);g.rotate(Math.atan2(e-b,d-a));g.fillStyle='#4a2a12';g.fillRect(-4*k,-6*k,8*k,12*k);g.fillStyle='#dca75c';g.fillRect(-2.6*k,-5*k,5.2*k,7*k);g.restore()}el(g,A[0],A[1],6*k,4.6*k,'#24170d');el(g,A[0]-1*k,A[1]-.6*k,4.4*k,3*k,'#c8924c')}
 const p=(G.t%4.2)/1.9,ahead=(G.t%4.2-3.3)/.9;const dot=(u,a)=>{const[X,Y]=G.old?[s.x,s.y-20+u*20]:at(u),r=15*k,q=g.createRadialGradient(X,Y,1,X,Y,r);q.addColorStop(0,`rgba(232,248,255,${a})`);q.addColorStop(.35,`rgba(200,232,250,${a*.5})`);q.addColorStop(1,'rgba(190,226,250,0)');g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2)};if(ahead>0)dot(ahead,.35+.6*ahead);if(p<1&&!wait)for(let i=0;i<4;i++)dot((clock*1.6+i/4)%1,.9)};

/* small pictures of finished glasses */
const THUMB=new WeakMap();const thumb=(k,s)=>{let m=THUMB.get(k);if(!m)THUMB.set(k,m={});if(m[s])return m[s];const[c,q]=mk(s,s,2),v=unpack(k),L=v.y[v.y.length-1],R=Math.max(...v.r)+(v.hy.length?20:0),u=Math.min(s*.92/L,s*.47/R);drawGlass(q,v,s/2,s-L*u-1,u);return m[s]=c};

/* ---------- cards, written on old paper. Nothing scrolls: long lists are pages, turned sideways */
const keysEl=document.getElementById('keys');const INK='#3a1c0c',RED='#8e2c14';
const paper=(q,w,h)=>{const R=rng(w+h|0);q.fillStyle='rgba(12,4,0,.5)';q.beginPath();q.roundRect(3,5,w-4,h-5,12);q.fill();const p=q.createLinearGradient(0,0,w,h);p.addColorStop(0,'#f1dcae');p.addColorStop(.6,'#e6c88e');p.addColorStop(1,'#cfa568');q.fillStyle=p;q.beginPath();q.roundRect(1,1,w-4,h-6,11);q.fill();q.save();q.clip();for(let i=0;i<150;i++){q.strokeStyle=`rgba(${R()<.5?'255,240,200':'150,96,44'},${R()*.13})`;q.lineWidth=4+R()*10;const x=R()*w,y=R()*h;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+30,y+R()*14-7,x+40+R()*50,y+R()*20-10);q.stroke()}q.restore();q.lineWidth=1.6;q.strokeStyle='rgba(110,60,22,.55)';q.beginPath();q.roundRect(7,7,w-16,h-18,7);q.stroke()};
const box=(q,x,y,w,h,f,s,lw)=>{q.beginPath();q.roundRect(x,y,w,h,10);if(f){q.fillStyle=f;q.fill()}if(s){q.lineWidth=lw||2;q.strokeStyle=s;q.stroke()}};
const icon=(q,id,x,y,k)=>{q.save();q.translate(x,y);q.scale(k,k);ICON[id](q);q.restore()};
const btn=(x,y,w,h,label,act)=>buttons.push({x,y,w,h,label,act});
const heap=(q,x,y,k,t)=>{q.save();q.translate(x,y);q.scale(k,k);q.fillStyle='rgba(60,26,8,.3)';q.beginPath();q.ellipse(1,17,25,5,0,0,TAU);q.fill();const p=q.createLinearGradient(-20,-16,20,18);p.addColorStop(0,rgb(mixc(t,[255,250,230],.45)));p.addColorStop(1,rgb(mixc(t,[60,30,20],.35)));q.fillStyle=p;q.beginPath();q.moveTo(-24,16);q.quadraticCurveTo(-7,-20,2,-18);q.quadraticCurveTo(12,-16,24,16);q.quadraticCurveTo(0,22,-24,16);q.fill();q.restore()};
const sil=(q,o,x,y,s)=>{const A=bake(o),u=Math.min(s/A.L,s*.5/(A.W+(A.hand.length?18:0)));q.save();A.hand.forEach(([hy,d])=>{q.beginPath();handleAt(q,x+d*radiusAt(A.r,A.y,hy)*u,y-s/2+(s-A.L*u)/2+hy*u,d,u);q.lineWidth=9*u;q.strokeStyle=INK;q.stroke()});const yy=y-s/2+(s-A.L*u)/2;q.beginPath();shape(q,A.r,A.y,x,yy,u);q.fillStyle=INK;q.fill();q.clip();if(A.pot){q.fillStyle=rgb(POTC[B.sand]);q.fillRect(x-s,yy+A.pot*u,s*2,s)}if(A.inner){q.beginPath();shape(q,A.inner.r,A.inner.y,x,yy,u);q.fillStyle='#e8b878';q.fill()}if(A.pin){for(let k=0;k<5;k++){let f=false;q.beginPath();for(let i=1;i<=N;i++){const b=k*TAU/5+A.pin*A.y[i]/A.L;if(Math.cos(b)<0){f=false;continue}q[f?'lineTo':'moveTo'](x+Math.sin(b)*A.r[i]*u,yy+A.y[i]*u);f=true}q.lineWidth=2;q.strokeStyle='#e8b878';q.stroke()}}q.restore()};
const CARD={
 rest(q,w,room){const o=[];let y=14;const D2=f=>o.push(f),tight=room<430;
  if(last){const l=last,y1=y;q.font=font(15,0,1);const qs=l.odd||l.free?l.line:'“'+l.line+'”',L=lines(q,qs,w-40);const got=!l.free;D2(()=>{const s=fitS(q,l.name,19,w-40-(got?70:0),1);text(q,l.name,20,y1+20,s,l.odd?RED:INK,{b:1});if(got)for(let i=0;i<3;i++)candle(q,w-68+i*21,y1+12,i<lit3,1.2,1);L.forEach((t,i)=>text(q,t,20,y1+42+i*18,15,INK,{i:!l.odd&&!l.free}))});y+=46+L.length*18;
   for(const s of l.gifts){const y2=y;D2(()=>{heap(q,36,y2+12,.62,SAND[s].tint);text(q,'New: '+SAND[s].name,60,y2+12,15,RED,{b:1});text(q,SAND[s].say,60,y2+28,13,INK)});y+=38}}
  else{const y1=y,n=rings(B);D2(()=>text(q,B.end?'The light is on. The bench is yours.':n?n+' of 8 rings are in the lamp':'Somebody is waiting',20,y1+20,17,INK,{b:1}));y+=34}
  const A=waiting(B),tw=(w-28-8*(A.length-1))/A.length,th=tight?100:118,y1=y;A.forEach((a,i)=>{const x=14+i*(tw+8);btn(x,y1,tw,th,a.name+', for '+WHO[a.who],()=>{SND.tap();begin(a)});D2(()=>{const ring=a.lens||a.last;box(q,x,y1,tw,th,ring?'rgba(255,214,120,.75)':'rgba(255,246,220,.55)',ring?RED:'#8a5426',ring?2.6:1.8);const ph=th-38,im=PEOPLE[a.who+'ask']||person(a.who,'ask');q.save();q.beginPath();q.roundRect(x+3,y1+3,tw-6,ph,8);q.clip();q.fillStyle='#5a3018';q.fillRect(x,y1,tw,ph+3);const iw=ph*1.12;q.drawImage(im,24,a.who==='stilt'?40:10,312,340,x-(tw<150?tight?10:16:0),y1+4,iw*.92,iw);const gs=Math.min(ph*.56,tw*.36),gx=x+tw-gs*.66-6;el(q,gx,y1+ph*.52,gs*.66,gs*.66,'rgba(240,196,122,.95)');sil(q,a,gx,y1+ph*.52,gs*.92);q.restore();q.font=font(13);const L=lines(q,a.name,tw-8).slice(0,2);L.forEach((t,k)=>text(q,t,x+tw/2,y1+th-(L.length>1?19:12)+k*14,13,INK,{a:'center'}))})});y+=th+9;
  const R=[];if(last&&!last.free&&last.tier<3&&!last.o.last&&!last.o.strange)R.push(['again','Again',()=>begin(last.o)]);if(last&&last.free)R.push(['again','Again',()=>begin(FREE)]);R.push(['shelf','Shelf',()=>{page=Math.max(0,Math.ceil(B.shelf.length/6)-1);pick=-1;open('shelf')}],['sand','Sand',()=>open('sand')]);if(!(last&&last.free)&&B.made>1)R.push(['free','Just blow',()=>begin(FREE)]);
  const bw=(w-28-8*(R.length-1))/R.length,y3=y,bh=50;R.forEach(([ic,t,f],i)=>{const x=14+i*(bw+8);btn(x,y3,bw,bh,t,()=>{SND.tap();f()});D2(()=>{box(q,x,y3,bw,bh,'#5a3018','#8a5426',2);icon(q,ic,x+bw/2,y3+18,.56);text(q,t,x+bw/2,y3+44,13,'#ffe6b4',{a:'center'})})});y+=bh+18;return[y,()=>o.forEach(f=>f())]},
 sand(q,w,room){const cols=4,ch=Math.min(76,(room-150)/3),cw=(w-28)/cols;SANDS.forEach((s,i)=>{const x=14+(i%cols)*cw,y=44+Math.floor(i/cols)*ch,own=B.own.includes(s);if(own)btn(x+2,y,cw-4,ch-4,SAND[s].name,()=>{B.sand=s;SND.stick();save();open('sand')})});const y2=44+ch*3,h=y2+106;btn(w/2-60,h-64,120,46,'Back',back);
  return[h,()=>{text(q,'Which sand?',20,33,18,INK,{b:1});text(q,B.own.length+' of 12',w-22,33,14,INK,{a:'right'});SANDS.forEach((s,i)=>{const x=14+(i%cols)*cw,y=44+Math.floor(i/cols)*ch,own=B.own.includes(s),me=B.sand===s;box(q,x+2,y,cw-4,ch-4,me?'rgba(255,236,170,.9)':own?'rgba(255,246,220,.5)':'rgba(90,48,24,.16)',me?RED:'rgba(138,84,38,.6)',me?3:1.4);if(own)heap(q,x+cw/2,y+ch*.38,Math.min(1,ch/72),SAND[s].tint);else{q.globalAlpha=.3;heap(q,x+cw/2,y+ch*.38,Math.min(1,ch/72),[120,80,50]);q.globalAlpha=1}const nm=own?SAND[s].name.replace(' sand',''):s==='ash'?'20 lights':s==='storm'?'40 lights':s==='star'?'?':'ring '+(BENCH.findIndex(b=>b.sand===s)+1);text(q,nm,x+cw/2,y+ch-11,13,INK,{a:'center'})});const S=SAND[B.sand];text(q,S.name+'. '+S.say,w/2,y2+22,fitS(q,S.name+'. '+S.say,15,w-36),INK,{a:'center',i:1});box(q,w/2-60,h-64,120,46,'#5a3018','#8a5426',2);text(q,'Back',w/2,h-35,17,'#ffe6b4',{a:'center',b:1})}]},
 shelf(q,w,room){const n=6,P=Math.max(1,Math.ceil(B.shelf.length/n));page=clamp(page,0,P-1);const L=B.shelf.slice(page*n,page*n+n),rh=Math.min(136,(room-166)/2),cw=(w-28)/3,h=14+rh*2+150;L.forEach((k,i)=>btn(14+(i%3)*cw,14+Math.floor(i/3)*rh,cw,rh,nameOf(k),()=>{pick=page*n+i;const o=k.a?null:orderOf(k.n);SND.fx(k.f||(o&&!k.a?o.fx:'cloud'));open('shelf')}));pagesB(w,h-64,P);
  return[h,()=>{const[a,b,sun]=dayLight();q.save();q.beginPath();q.roundRect(10,10,w-22,rh*2+8,6);q.clip();const s=q.createLinearGradient(0,10,0,rh*2+10);s.addColorStop(0,rgb(a));s.addColorStop(1,rgb(b));q.fillStyle=s;q.fillRect(0,0,w,h);q.fillStyle=rgb(mixc(b,[20,60,84],.6));q.fillRect(0,14+rh*1.62,w,rh);q.fillStyle='#4a2c18';q.fillRect(w/2-3,0,6,rh*2+30);
    for(let r=0;r<2;r++){const y=14+(r+1)*rh-10;q.fillStyle='#8a5a32';q.fillRect(0,y,w,8);q.fillStyle='#e0b070';q.fillRect(0,y,w,2)}
    L.forEach((k,i)=>{const x=14+(i%3+.5)*cw,y=14+(Math.floor(i/3)+1)*rh-10,z=Math.min(cw-12,rh-20),S=SAND[k.s].tint;if(sun){q.save();q.globalCompositeOperation='lighter';q.fillStyle=rgb(S,.28);q.beginPath();q.ellipse(x+z*.3,y+5,z*.55,5,0,0,TAU);q.fill();q.restore()}if(page*n+i===pick){q.fillStyle='rgba(255,240,180,.4)';q.beginPath();q.ellipse(x,y-z*.45,z*.58,z*.6,0,0,TAU);q.fill()}q.drawImage(thumb(k,z|0),x-z/2,y-z+1,z,z)});q.restore();
    const k=B.shelf[pick],y=rh*2+42;if(k){text(q,nameOf(k),w/2,y,fitS(q,nameOf(k),17,w-40,1),k.u&&k.n>=0?RED:INK,{a:'center',b:1});const o=k.a?null:orderOf(k.n),t=k.u||(o?'For '+WHO[o.who]+'. '+['','Nearly.','It works.','It works beautifully.'][k.t]:'It went to somebody with a strange need.');text(q,t,w/2,y+20,fitS(q,t,14,w-36),INK,{a:'center',i:1})}else text(q,L.length?'Tap one to see what it was for':'Nothing here yet. It is a patient shelf.',w/2,y+8,15,INK,{a:'center',i:1});
    pagesD(q,w,h-64,P)}]}
};
const nameOf=k=>k.a||orderOf(k.n).name;
const back=()=>{SND.tap();open('rest')};
const pagesB=(w,y,n)=>{btn(14,y,60,46,'Page before',()=>turn(-1));btn(w-76,y,60,46,'Next page',()=>turn(1));btn(w/2-60,y,120,46,'Back',back)};
const pagesD=(q,w,y,n)=>{for(const s of[0,1]){const x=s?w-76:14;q.globalAlpha=(s?page>=n-1:page<=0)?.3:1;box(q,x,y,60,46,'#5a3018','#8a5426',2);q.fillStyle='#ffe6b4';q.beginPath();const c=x+30,d=s?1:-1;q.moveTo(c+9*d,y+23);q.lineTo(c-6*d,y+12);q.lineTo(c-6*d,y+34);q.fill();q.globalAlpha=1}box(q,w/2-60,y,120,46,'#5a3018','#8a5426',2);text(q,'Back',w/2,y+24,17,'#ffe6b4',{a:'center',b:1});text(q,(page+1)+' / '+n,w/2,y+40,13,'#ffe6b4',{a:'center'})};
const turn=d=>{const n=Math.max(1,Math.ceil(B.shelf.length/6)),p=clamp(page+d,0,n-1);if(p!==page){page=p;pick=-1;SND.tap();open('shelf')}};
const open=kind=>{buttons=[];const w=Math.min(W-16,400),room=Z.bot-(T0+(Z.wide?30:8));const dm=mk(1,1,1)[1];let[h]=CARD[kind](dm,w,room);buttons=[];h=Math.ceil(h);const k=Z.wide?clamp(Math.min(W*.36/w,(room-20)/h),1,clamp(H/700,1.3,2)):1;const[c,q]=mk(w,h,Math.min(D*k,2.6)),f=CARD[kind](q,w,room)[1];paper(q,w,h);f();const same=panel&&panel.kind===kind;panel={kind,k,w:w*k,h:h*k,x:Z.wide?Math.max(20,W*.045):Math.round((W-w)/2),y:Z.wide?Math.max(T0+20,Math.round((Z.bot-h*k)*.62)):Z.bot-h+4,c,t:same?1:0};
 const had=document.activeElement&&keysEl.contains(document.activeElement)?document.activeElement.textContent:'';keysEl.textContent='';for(const b of buttons){const e=document.createElement('button');e.textContent=b.label;e.style.cssText=`left:${panel.x+b.x*k}px;top:${panel.y+b.y*k}px;width:${b.w*k}px;height:${b.h*k}px`;e.addEventListener('click',()=>{wake();b.act()});keysEl.appendChild(e);if(had&&b.label===had)e.focus()}};

/* ---------- the end: the lamp is lit */
let NIGHT=null;const FINT=['Wick put the last piece in.','Two breaths. One lamp.','And out at sea, everybody turned round.'];
const night=()=>{const d=Math.min(D,1.5),[c,q]=mk(W,H,d),hy=Math.min(H*.6,Z.bot-Z.av*.3);let s=q.createLinearGradient(0,0,0,hy);s.addColorStop(0,'#0c1230');s.addColorStop(.7,'#24305c');s.addColorStop(1,'#5a4a68');q.fillStyle=s;q.fillRect(0,0,W,H);const R=rng(9);for(let i=0;i<60;i++){const x=R()*W,y=R()*hy*.8,a=1+R()*1.4,b=1+R()*1.4;if(y>T0+128||y<T0+26)el(q,x,y,a,b,'#d8dcf0')};s=q.createLinearGradient(0,hy,0,H);s.addColorStop(0,'#34406c');s.addColorStop(1,'#0c1428');q.fillStyle=s;q.fillRect(0,hy,W,H);for(let i=0;i<40;i++){q.strokeStyle=`rgba(150,166,210,${.1+R()*.2})`;q.lineWidth=2;const x=R()*W,y=hy+8+R()*(H-hy);q.beginPath();q.moveTo(x,y);q.lineTo(x+20+R()*50,y);q.stroke()}
 const k=Math.min(H/844,W/390,(Z.bot-T0-Z.av*.3)/480)*(Z.wide?1.05:1),lx=W*(Z.wide?.66:.72),ly=Math.min(hy+20*k,Z.bot-Z.av*.26);NIGHT={lx,ly:ly-262*k,k,hy};q.fillStyle='#17131c';q.beginPath();q.moveTo(lx-190*k,ly+90*k);q.quadraticCurveTo(lx-90*k,ly-26*k,lx,ly-20*k);q.quadraticCurveTo(lx+110*k,ly-30*k,W+50,ly+10*k);q.lineTo(W+50,ly+110*k);q.fill();s=q.createLinearGradient(lx-30*k,0,lx+30*k,0);s.addColorStop(0,'#cfc0a4');s.addColorStop(1,'#5a5060');q.fillStyle=s;q.beginPath();q.moveTo(lx-32*k,ly-16*k);q.lineTo(lx-21*k,ly-226*k);q.lineTo(lx+21*k,ly-226*k);q.lineTo(lx+32*k,ly-16*k);q.fill();q.fillStyle='#8c3426';for(const[a,b,h]of[[29,25,40],[26,22,40]].map((v,i)=>[v[0],v[1],v[2],i])){}q.fillRect(lx-28*k,ly-96*k,56*k,34*k);q.fillRect(lx-24*k,ly-182*k,48*k,32*k);q.fillStyle='#1c141a';q.fillRect(lx-33*k,ly-234*k,66*k,10*k);q.fillStyle='#38303a';q.fillRect(lx-19*k,ly-282*k,38*k,50*k);q.fillStyle='#6a261e';q.beginPath();q.moveTo(lx-26*k,ly-280*k);q.quadraticCurveTo(lx,ly-326*k,lx+26*k,ly-280*k);q.fill();
 NIGHT.c=oil(c,Z.wide?[18,8,3.6]:[13,6,3],21,{thr:10,under:1,j:16})};
const finDraw=()=>{const F=fin,t=F.t;if(!NIGHT||NIGHT.w!==W||NIGHT.h!==H){night();NIGHT.w=W;NIGHT.h=H}const{lx,ly,k,hy}=NIGHT;g.drawImage(NIGHT.c,0,0,W,H);const on0=clamp((t-2.4)/1.2,0,1);
 if(on0){g.save();g.globalCompositeOperation='lighter';const a=reduced?2.6:t*.55;for(const o of[0,Math.PI]){const b=a+o,c=Math.cos(b),w=.09+.05*Math.abs(Math.sin(b)),len=Math.max(W,H)*(.3+.9*Math.abs(c)),dir=c>=0?1:-1,al=on0*(.25+.5*Math.abs(c));const p=g.createLinearGradient(lx,ly,lx+dir*len,ly);p.addColorStop(0,`rgba(255,232,160,${al})`);p.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=p;const til=Math.sin(b)*.22;g.beginPath();g.moveTo(lx,ly-5*k);g.lineTo(lx+dir*len,ly+(til-w)*len);g.lineTo(lx+dir*len,ly+(til+w)*len);g.lineTo(lx,ly+5*k);g.fill()}const s=150*k*on0;g.globalAlpha=1;g.drawImage(GLOW,lx-s,ly-s,s*2,s*2);el(g,lx,ly,12*k,16*k,`rgba(255,246,206,${on0})`);g.restore()}
 /* boats answer, one after the other */
 for(let i=0;i<9;i++){const a=clamp(t-5.2-i*.5,0,1);if(!a)continue;const x=W*((i*.37+.06)%1)*.62,y=hy+8+((i*53)%60)*k;el(g,x,y,2.6,2.6,`rgba(255,214,130,${a})`);g.strokeStyle=`rgba(255,214,130,${a*.4})`;g.lineWidth=2;g.beginPath();g.moveTo(x,y+4);g.lineTo(x+Math.sin(t*2+i)*2,y+18);g.stroke()}
 /* everybody came, and brought their glass */
 const all=Object.keys(WHO),rows=Z.wide?1:2,per=all.length/rows,s=Math.min(Z.wide?W/12:W/5,Z.av*.2),gy=Math.min(H*.86,Z.bot-4);for(let r=0;r<rows;r++)for(let i=0;i<per;i++){const w=all[r*per+i],im=PEOPLE[w+'joy']||PEOPLE[w+'ask'];if(!im)continue;const x=W*(.02+.96*(i+.5+(rows>1?(r?.18:-.18):0))/per),y=gy-s*(rows>1?r?1.2:1.7:1.26)+Math.sin(i*2+r)*s*.05-(t>5&&!reduced?Math.abs(Math.sin(t*3+i+r))*3:0);g.drawImage(im,x-s*.5,y,s,s*1.3);const c=SAND[SANDS[(i+r*7)%12]].tint,a=.3+.7*on0,Y=y+s*.98;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.55*a;g.drawImage(GLOW,x-s*.42,Y-s*.42,s*.84,s*.84);g.restore();if(r||rows<2){el(g,x,Y,s*.1,s*.12,rgb(mixc(c,[255,250,230],.45*a),.92));g.fillStyle=rgb(mixc(c,[255,250,230],.45*a),.92);g.fillRect(x-s*.03,Y-s*.19,s*.06,s*.09)}}
 g.fillStyle='#120d12';g.beginPath();g.moveTo(-5,H+5);g.lineTo(-5,gy-s*.03);for(let i=0;i<=24;i++)g.lineTo(W*i/24,gy+Math.sin(i*1.3)*s*.03+Math.sin(i*.4)*s*.04);g.lineTo(W+5,H+5);g.fill();
 const l=Math.min(2,Math.floor(t/3.6)),a=l<2?clamp(Math.min((t%3.6)*2,(3.6-t%3.6)*2),0,1):clamp((t-7.2)*2,0,1);g.globalAlpha=a;const S=W<500?21:28;g.font=font(S,0,1);const L=lines(g,FINT[l],W-60);L.forEach((s,i)=>{text(g,s,W/2+1.5,T0+64+i*S*1.25+1.5,S,'rgba(0,0,0,.6)',{a:'center',i:1});text(g,s,W/2,T0+64+i*S*1.25,S,'#ffeec4',{a:'center',i:1})});g.globalAlpha=1};

/* ---------- the hand that shows what to do, without a word */
let hint=null,hintA=0,handT=0;
const drawnHand=(x,y,down,a)=>{g.save();g.globalAlpha=a;g.translate(x,y+(down?0:-12));if(x>W-46)g.scale(-1,1);if(down){g.strokeStyle='rgba(255,240,190,.9)';g.lineWidth=3;g.beginPath();g.arc(0,0,15+3*Math.sin(clock*6),0,TAU);g.stroke()}g.rotate(-.22);const p=new Path2D('M-6,-2C-7,-9 6,-9 6,-2L7,22C10,18 17,19 17,25C21,22 27,24 26,30C31,29 34,33 33,39C33,56 30,66 14,67C-2,68 -8,60 -16,44C-20,37 -12,32 -7,38L-5,40Z');g.fillStyle='#f6d9b0';g.fill(p);g.lineWidth=2.6;g.strokeStyle='#4a2010';g.stroke(p);g.restore()};
const teach=dt=>{let h=null;const sn=B.seen,fresh=!ORD||ORD.n<3;if(!panel&&!fin&&G&&!G.out){const w=Math.max(...G.r),A=G.aim,asp=A?(G.y[N]/w)/(A.L/A.W):1,ht=heat(G),fing=P&&!P.btn;
  if(wait||still){idle+=dt;if(idle>(sn.hold?5:1.5))h={k:G.old&&wait?'tap':'hold'}}
  else if(G.old&&ht<.4&&!fing)h={k:'tap'};
  else if(!fing){idle+=dt;const T=G.tools.find(t=>!sn['t'+t]);
   if(tier>=2&&!sn.knock&&idle>.7||tier===3&&idle>5)h={k:'btn',id:'mallet'};
   else if(ht<.45&&(!sn.fire||idle>4)&&idle>.6&&tier<3)h={k:'tap'};
   else if(!sn.spin&&A&&G.V>A.V*.5&&idle>.35)h={k:'slide'};
   else if(T&&idle>.7&&A&&(T==='mould'?G.V>5e4:T==='dip'?G.V>volume(A.inner.r,A.inner.y)*.93:G.V>A.V*.85))h={k:'btn',id:T};
   else if(A&&G.V<A.V*.9&&ht>.45&&idle>(sn.hold>3?4:1.2))h={k:'hold'};
   else if(A&&G.V>A.V*.9&&asp>1.12&&idle>3)h={k:'slide'}}
  else idle=0}
 if(h&&(!hint||hint.k!==h.k||hint.id!==h.id))handT=0;if(h)hint=h;hintA=clamp(hintA+(h?dt*5:-dt*7),0,1);handT+=dt};
const drawHint=()=>{if(hintA<=0||!hint)return;let x=Z.cx+(Z.wide?90:34),y=Math.min(Z.bot-110,Z.gy+(Z.pit-Z.gy)*.72);const t=handT;if(hint.k==='btn'){const b=playBtns().find(b=>b.id===hint.id);if(b)drawnHand(b.x+4,b.y+4,t%1.1>.5,hintA)}else if(hint.k==='tap')drawnHand(x,y,t%1.1>.72,hintA);else if(hint.k==='hold')drawnHand(x,y,t%3>.45,hintA);else{const e=t%1.3,p=clamp(e/.75,0,1),q=1-Math.pow(1-p,2);g.save();g.globalAlpha=hintA*.6*(1-clamp((e-.8)*2.5,0,1));g.strokeStyle='#fff0c4';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x-90,y);g.lineTo(x-90+q*130,y);g.stroke();g.restore();drawnHand(x-90+q*130,y,1,hintA*(1-clamp((e-.8)*2.5,0,1)))}};

/* ---------- everything on the glass (the screen) */
const sndDraw=()=>{const x=W-31,y=T0+29;g.save();g.translate(x,y);el(g,0,0,19,19,'rgba(24,9,3,.6)');g.fillStyle='#ffe0a4';g.beginPath();g.moveTo(-10,-4);g.lineTo(-5,-4);g.lineTo(1,-9);g.lineTo(1,9);g.lineTo(-5,4);g.lineTo(-10,4);g.fill();g.strokeStyle='#ffe0a4';g.lineWidth=2.2;g.lineCap='round';g.beginPath();if(B.mute){g.moveTo(5,-4);g.lineTo(12,4);g.moveTo(12,-4);g.lineTo(5,4)}else{g.arc(2,0,6,-.8,.8);g.moveTo(9,-7);g.arc(1,0,11,-.72,.72)}g.stroke();g.restore()};
const draw=()=>{g.setTransform(D,0,0,D,0,0);g.save();if(shake>0&&!reduced)g.translate((Math.random()-.5)*shake*9,(Math.random()-.5)*shake*9);
 if(fin)finDraw();else scene();g.restore();
 if(WEAVE){g.fillStyle=g.createPattern(WEAVE,'repeat');g.fillRect(0,0,W,H)}
 if(!fin&&!panel&&G&&!G.out){
  for(const b of playBtns()){const lit0=b.id==='jack'&&G.jack||b.id==='pin'&&G.pin||b.id==='pot'&&G.pot||b.id==='mould'&&G.mould;plaque(g,b,lit0,P&&P.btn===b.id);if(b.id==='mallet'&&G.aim){g.fillStyle='rgba(26,10,3,.78)';g.beginPath();g.roundRect(b.x-31,b.y-b.r-31,62,29,9);g.fill();g.lineWidth=1.5;g.strokeStyle='rgba(200,146,90,.7)';g.stroke();for(let i=0;i<3;i++)candle(g,b.x-17+i*17,b.y-b.r-14,i<tier,.95)}}
  if(askA>0&&G.o.ask){const c=Z.wide?custAt({}):null,s=Z.wide?Math.round(clamp(H/42,19,28)):16,w0=Z.wide?clamp(W*.24,210,s*17.5):W-(G.tools.length?172:104);g.font=font(s,0,1);const L=lines(g,'“'+G.o.ask+'”',w0-26),h=L.length*s*1.24+16,w=Z.wide?Math.max(...L.map(l=>g.measureText(l).width))+30:w0,x=c?Math.min(W-w/2-14,c.x+26):Z.cx+(G.tools.length?0:-30),y=c?c.y-h-16:Z.bot-h;
   g.globalAlpha=askA;g.fillStyle=c?'rgba(22,8,2,.88)':'rgba(22,8,2,.8)';g.beginPath();g.roundRect(x-w/2,y,w,h,12);if(c){/* on a wide screen it is said above their head, clear of the fire */g.moveTo(c.x-9,y+h-1);g.lineTo(c.x+1,y+h+12);g.lineTo(c.x+11,y+h-1)}g.fill();L.forEach((l,i)=>text(g,l,x,y+s+7+i*s*1.24,s,'#ffecc4',{a:'center',i:1}));g.globalAlpha=1}}
 if(still&&!panel&&!fin){g.fillStyle='rgba(14,5,2,.38)';g.fillRect(0,0,W,H)}
 if(!panel)drawHint();
 if(panel){const e=1-Math.pow(1-panel.t,3);g.globalAlpha=e;g.drawImage(panel.c,panel.x+(P&&P.dx||0)*.4*(panel.kind==='shelf'),panel.y+(1-e)*30,panel.w,panel.h);if(P&&P.b&&!P.moved){g.fillStyle='rgba(90,40,10,.18)';g.beginPath();const k=panel.k;g.roundRect(panel.x+P.b.x*k,panel.y+P.b.y*k,P.b.w*k,P.b.h*k,10);g.fill()}g.globalAlpha=1}
 sndDraw()};

/* ---------- touch. Only: hold, tap, slide sideways. Up and down is never ours */
let P=null;const now=()=>performance.now();
const down=e=>{if(P||e.button>0)return;const t=e.target;if(t.closest&&t.closest('#snd'))return;wake();const x=e.clientX,y=e.clientY;P={id:e.pointerId,x,y,ox:x,t:now(),mt:0,dx:0};idle=0;try{cv.setPointerCapture(e.pointerId)}catch(z){}
 if(fin){P.fin=1;return}
 if(panel){const X=(x-panel.x)/panel.k,Y=(y-panel.y)/panel.k;P.b=buttons.find(b=>X>=b.x&&X<=b.x+b.w&&Y>=b.y&&Y<=b.y+b.h);if(!P.b)P.b=null;return}
 if(!G||G.out){P.out=1;return}
 const b=playBtns().find(b=>Math.hypot(b.x-x,b.y-y)<b.r+7);if(b&&!wait){P.btn=b.id;P.act=b.act;return}
 P.was={wait,still};if(wait||still)P.snap=copy(G);wait=false;still=false;G.blow=1};
/* the glass as it was, in case the touch turns out to be the feed's */const copy=G=>{const o={...G};for(const k in o)if(Array.isArray(o[k]))o[k]=o[k].slice();if(G.inner)o.inner={r:G.inner.r.slice(),y:G.inner.y.slice(),c:(G.inner.c||[]).slice()};return o};
const letGo=()=>{if(!P)return;if(P.was){if(P.snap&&!G.out&&now()-P.t<400)Object.assign(G,P.snap);G.blow=0;if(P.was.wait&&now()-P.t<400){wait=true}else if(!G.out)still=true}else if(P.btn&&!G.out)still=true;P=null};
const move=e=>{if(!P||e.pointerId!==P.id)return;const x=e.clientX,dx=x-P.x,dy=e.clientY-P.y,far=Math.hypot(dx,dy);if(!P.moved&&now()-P.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){if(panel||fin||P.out){P=null;return}return letGo()}
 if(far>10)P.moved=1;if(panel){P.dx=dx;if(panel.kind==='shelf'&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)&&!P.turned){P.turned=1;P.b=null;turn(dx<0?1:-1);P.dx=0}return}
 if(!P.was||!G||G.out)return;const d=x-P.ox;if(P.slid||Math.abs(dx)>9){if(!P.slid){P.slid=1;P.ox=x-Math.sign(dx)*2}const m=x-P.ox;P.ox=x;if(Math.abs(m)>.4){spinBy(G,m*.034*Math.min(1.25,390/Math.min(W,520)));P.mt=now();G.blow=0;if(!P.told&&Math.abs(dx)>40){P.told=1;see('spin')}}}};
const up=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;if(p.fin){if(fin.t>9.5||fin.t>3&&fin.t%3.6>.8){if(fin.t>=7.4){endFin()}else fin.t=Math.max(fin.t,(Math.floor(fin.t/3.6)+1)*3.6)}return}
 if(panel){if(p.b&&!p.moved&&panel.t>.5)p.b.act();return}if(p.out)return;
 if(p.btn){if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<30){still=false;p.act()}return}
 if(!G||G.out)return;G.blow=0;if(!p.slid&&!p.moved&&now()-p.t<200){if(p.was.wait&&!G.old&&!B.seen.fire&&ORD.n===0){/* the very first touch is always a breath */G.V+=9e3;SND.puffed()}else{fire(G);see('fire')}}else if(!p.slid)see('hold')};
const cancel=e=>{if(!P||e.pointerId!==P.id)return;if(panel||fin||P.out){P=null;return}letGo()};
addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const setMute=v=>{B.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();document.getElementById('snd').setAttribute('aria-label',v?'Sound is off':'Sound is on');save()};
document.getElementById('snd').addEventListener('click',e=>{setMute(!B.mute);if(e.detail)e.currentTarget.blur()/* so Space goes back to the glass */});
const held={};addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.length===1?e.key.toLowerCase():e.key,at=document.activeElement;if(k==='m'){if(!e.repeat)setMute(!B.mute);return}if(at&&(at.id==='snd'||keysEl.contains(at))&&(k===' '||k==='Enter'))return;
 if(fin){if((k===' '||k==='Enter')&&!e.repeat&&fin.t>7.4)endFin();return}
 if(panel){if(k==='Escape'&&panel.kind!=='rest')back();else if(panel.kind==='shelf'&&(k==='ArrowLeft'||k==='ArrowRight'))turn(k==='ArrowLeft'?-1:1);else if(panel.kind==='rest'&&/^[123]$/.test(k)){const a=waiting(B)[+k-1];if(a){wake();begin(a)}}return}
 if(!G||G.out||![' ','ArrowLeft','ArrowRight','a','d','f','Enter','ArrowDown','k','t','y','1','2','3','4','5','6'].includes(k))return;e.preventDefault();wake();idle=0;if(wait&&/^[kty1-6]$/.test(k))return;wait=still=false;
 if(k==='ArrowLeft'||k==='a')spinBy(G,-1.1),see('spin');else if(k==='ArrowRight'||k==='d')spinBy(G,1.1),see('spin');else if(!e.repeat){if(k===' '){held[k]=1;G.blow=1}else if(k==='k')finish();else if(k==='t'){if(G.tools[0])tool(G.tools[0])}else if(k==='y'){if(G.tools[1])tool(G.tools[1])}else if(/^[1-6]$/.test(k)){if(G.tools[k-1])tool(G.tools[k-1])}else{fire(G);see('fire')}}});
addEventListener('keyup',e=>{if(held[e.key]){delete held[e.key];if(G&&!P)G.blow=0;see('hold')}});
addEventListener('blur',()=>{for(const k in held)delete held[k];if(G&&!P)G.blow=0});

/* ---------- time */
const events=()=>{for(const e of G.ev)switch(e.k){case'fire':SND.fire();for(let i=0;i<14;i++)bits.push({x:Z.cx+(Math.random()-.5)*Z.pr*1.5,y:Z.pit,r:1+Math.random()*2,vx:(Math.random()-.5)*50,vy:-120-Math.random()*220,t:0,d:.7+Math.random()*.8,c:'#ffb050'});break;case'puffed':SND.puffed();break;case'jack':case'pin':case'mould':case'pot':case'potstop':SND.tool();break;case'hand':SND.stick();flash=.35;break;case'cold':case'nodip':SND.no();shake=.25;break;case'dip':SND.dip();flash=.7;break}G.ev.length=0};
const endFin=()=>{fin=null;last=null;G=null;ORD=null;B.seen.fin=1;save();size();open('rest')};
let acc=0;const tick=dt=>{clock+=dt;hum();if(shake>0)shake-=dt;if(flash>0)flash-=dt*2.2;if(P&&P.was&&P.slid&&G&&!G.out&&now()-P.mt>140)G.blow=1;
 for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.t>b.d)bits.splice(i,1)}
 if(bake1.length&&!P&&clock>pickT){pickT=clock+.22;const[w,m]=bake1.shift();person(w,m)}
 if(fin){fin.t+=dt;if(!fin.a&&fin.t>2.4){fin.a=1;SND.grand();if(!reduced)shake=.3}if(!fin.b&&fin.t>5.4){fin.b=1;SND.horn()}if(panel&&panel.t<1)panel.t=1;return}
 if(panel&&panel.t<1)panel.t=Math.min(1,panel.t+dt*3.6);
 if(!G)return;teach(dt);
 if(!wait&&!still&&!G.out&&!(panel)){acc+=dt*speed;let n=0;while(acc>=DT&&n++<6*Math.max(1,speed)){acc-=DT;step(G)}if(acc>DT*6)acc=0;askA=Math.max(0,askA-(G.t>3.4?dt*1.4:0));if(G.ev.length)events();
  if(++nearN%6===0&&G.aim){near=judge(G);const t=G.t<1?0:tierOf(near.s+(tier?.004:0));if(t>tier)SND.near(t);tier=t}
  if(G.puff&&!reduced&&(G.give||0)<.06&&(coldT+=dt)>.3)shake=.12;else if(!G.puff)coldT=0}
 shift+=((G.aim?near.sh:0)-shift)*Math.min(1,dt*3);jackA+=((G.jack?1:0)-jackA)*Math.min(1,dt*11);pinA+=((G.pin?1:0)-pinA)*Math.min(1,dt*11);mouldA+=((G.mould?1:0)-mouldA)*Math.min(1,dt*9);
 if(G.out){const a=outT;outT+=dt;if(a<.36&&outT>=.36){SND.land();if(!reduced)shake=.12;for(let i=0;i<16;i++)bits.push({x:Z.cx+(Math.random()-.5)*70,y:Z.pit,r:1.4+Math.random()*2,vx:(Math.random()-.5)*190,vy:-60-Math.random()*130,t:0,d:.5+Math.random()*.4,c:'#e8c890'})}
  for(let i=0;i<=N;i++)G.T[i]=Math.max(0,G.T[i]-dt*.85*(.4+G.T[i]));G.ph+=G.w*dt;G.w*=Math.exp(-dt*3);
  if(a<.42&&outT>=.42&&last&&!last.o.last){open('rest')}
  if(last){const n=last.free?0:last.tier;const want=Math.min(n,Math.floor((outT-1.1)/.32)+1);if(outT>1.1&&want>lit3){lit3=want;SND.light(lit3);if(panel&&panel.kind==='rest')open('rest')}if(a<1.05&&outT>=1.05){if(last.odd)SND.odd();live(last.name+'. '+last.line)}if(a<1.1+n*.32+.2&&outT>=1.1+n*.32+.2){if(last.fx)SND.fx(last.fx);if(last.gifts.length)setTimeout(()=>SND.gift(),700)}
   if(last.o.last&&outT>2.6&&!fin){for(const w in WHO)if(!PEOPLE[w+'joy']&&!PEOPLE[w+'ask'])person(w,'joy');fin={t:0};panel=null;live('The lighthouse is lit.')}}}};
let slowF=0;const frame=t=>{raf=requestAnimationFrame(frame);if(only)return;const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;tick(dt);draw();slowF=mix(slowF,dt>.03?1:0,.02);if(slowF>.75&&cap>1){cap=Math.max(1,cap-.5);slowF=0;size();if(panel)open(panel.kind)}};
const pause=()=>{save();on=false;if(raf)cancelAnimationFrame(raf);raf=0;P=null;if(G){G.blow=0;if(!wait&&!G.out)still=true}if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{on=true;if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!B.mute)AC.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
addEventListener('resize',()=>{size();if(panel)open(panel.kind)});
document.getElementById('snd').setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');
size();person('me',0);
/* straight to the pipe the first time; later, to whoever is waiting */
if(!B.made)begin(ORDERS[0][0]);else if(B.end&&!B.seen.fin){for(const w in WHO)person(w,'joy');fin={t:0}}else{queue();open('rest')}
if(!document.hidden)resume();
/* one line on how it is going, for whoever asks */
const told=()=>`${fin?'The ending':panel?'Between orders':G?'Blowing '+(G.o.name||'').toLowerCase()+(G.out?', off the pipe':wait?', not begun':`, ${G.t.toFixed(1)} s, ${Math.round(G.y[N])} long, ${Math.round(Math.max(...G.r)*2)} wide, heat ${heat(G).toFixed(2)}`):''}. ${rings(B)} of 8 lighthouse rings${B.end?', and the lamp is lit':''}. ${Object.keys(B.done).length} orders served, ${lights(B)} lights, ${B.own.length} of 12 sands, ${B.shelf.length} glasses on the shelf.`;


/* own.js */
let kept=null,turnN=0,job=null;const JOBS=[[0,'beach'],[20,'dune'],[15,'star'],[8,'dune'],[10,'rose'],[21,'beach'],[6,'milk'],[13,'beach'],[12,'bath'],[17,'night']];
// Breathe Out Slowly: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // hold, tap and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // one order after the other: it does what the order's own recipe says, knocks the glass off and looks at what lives in it
 show:{
  start(){kept=B;B=freshBook();B.mute=kept.mute;B.own=SANDS.slice();turnN=0;fin=null;this.next();
   // the first glass has been begun already, so that it is done in a few seconds
   for(let i=0;i<50;i++){this.blow();for(let k=0;k<3;k++)step(G)}G.ev.length=0;askA=1;G.t=0},
  next(){const[n,sand]=JOBS[turnN++%JOBS.length],o=JOBS[turnN%JOBS.length][0];B.sand=sand;last=null;begin(orderOf(n));wait=false;job={i:0,t:0,rest:0};bake1.push([orderOf(o).who,'ask'])},
  go(){job.i++;job.t=G.t},
  blow(){const A=G.aim,ht=heat(G),op=G.o.do[job.i],t=G.t-job.t,turn=w=>spinBy(G,clamp(w-G.w,-.9,.9));G.blow=0;if(ht<.5&&G.dip<=0&&!G.mould)fire(G);if(!op)return finish();const[k,a,b,c]=op;
   if(k==='b'){turn(b);if(G.lung<.06)job.rest=1;else if(G.lung>.5)job.rest=0;if(!job.rest&&ht>.42)G.blow=1;if(G.V>=a*1e3)this.go()}
   else if(k==='r'){turn(b);if(t>a||G.y[N]>=A.L*.99)this.go()}
   else if(k==='j'){turn(c||6);if(!G.jack)tool('jack');else if(t>.5&&judge(G).ex.jack>.98||t>6){tool('jack');this.go()}}
   else if(k==='p'){turn(1);if(!G.pot)tool('pot');else if(G.potY<=A.pot+3){tool('pot');this.go()}}
   else if(k==='k'){turn(7);if(!G.pin)tool('pin');else if(Math.abs(G.tw)>=A.pin*.97){tool('pin');this.go()}}
   else if(k==='h'){turn(1);if(Math.abs(rodY(G)-a)<4){const n=G.hy.length;tool('hand');if(G.hy.length>n)this.go()}}
   else if(k==='d'){tool('dip');this.go()}},
  step(){if(fin||panel||!G||!job)return this.next();idle=0;
   if(G.out){/* the card with the next orders stays away */if(last)last.o={...last.o,last:outT<.6?1:0};if(outT>4.4)this.next();return}
   wait=still=false;this.blow();if(G.out&&last)last.o={...last.o,last:1}},
  // as the game opens: a new glass on the pipe for somebody new, and where they were for anybody else
  end(){B=kept;kept=job=null;G=ORD=last=panel=fin=null;bits=[];shake=flash=0;still=false;P=null;
   if(!B.made)begin(ORDERS[0][0]);else if(B.end&&!B.seen.fin){for(const w in WHO)person(w,'joy');fin={t:0}}else{queue();open('rest')}wake()}
 }
});

})();
