/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page in here. Seeded chance, steps of 1/60 s, so it runs alone in Node.
   Every thing taken off sends out one ripple. What the ripple touches is "lit": it comes off easily and carries the breath on.
   Only the last ripple counts, so the order matters: a whole patch can always be done in one breath. */
const DT=1/60,FW=340,FH=360,LAST=9;
const rng=s=>{let a=(s*2654435761)>>>0||1;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* r: half its size. R: how far its ripple goes. how: the way it comes off. at: the sitting in which it first turns up */
const SORT={
 barn:{r:21,R:92,how:'hold',at:0,w:9},weed:{r:14,R:72,how:'peel',at:0,w:3,long:[62,92]},limp:{r:20,R:88,how:'wait',at:1,w:4},muss:{r:23,R:94,how:'taps',at:2,w:3},
 cork:{r:18,R:108,how:'pull',at:3,w:3},rope:{r:15,R:74,how:'knots',at:5,w:2,long:[66,88]},star:{r:25,R:94,how:'turn',at:7,w:3},cup:{r:28,R:102,how:'round',at:9,w:2},
 crab:{r:20,R:96,how:'tap',at:11,w:2},net:{r:26,R:80,how:'harp',at:13,w:1.6,long:[44,58]},label:{r:22,R:80,how:'peel',at:15,w:2,long:[30,38]},bott:{r:26,R:98,how:'rock',at:17,w:2},
 oyst:{r:23,R:92,how:'wait',at:20,w:2},bell:{r:23,R:132,how:'ring',at:23,w:1.6},crown:{r:29,R:122,how:'hold',at:27,w:1.6},lodg:{r:22,R:104,how:'move',at:99,w:0}
};
const SORTS=Object.keys(SORT),Z=1.22;
for(const k of SORTS){const o=SORT[k];if(!o.long)o.r*=Z;o.R*=o.long?1.16:1.1}
/* the guests. way: how sound travels through this one */
const GUEST=[{id:'agnes',way:''},{id:'bo',way:'giggle'},{id:'under',way:'sleep'},{id:'dolores',way:'garden'},{id:'tusk',way:'wide'},{id:'ivan',way:'iron'},{id:'twins',way:'mirror'},{id:'post',way:'echo'},{id:'nine',way:'sonar'},{id:'fathom',way:'long'},{id:'rock',way:'garden'}];
const TOOL=[{id:'hand',at:0},{id:'comb',at:5},{id:'butter',at:11},{id:'spoon',at:18},{id:'fork',at:26},{id:'towel',at:35},{id:'kettle',at:45},{id:'feather',at:56},{id:'glass',at:68}];
const HELP=[3,10,20]; // sittings after which a shrimp joins

const pts=o=>o.L?[-1,-.5,0,.5,1].map(f=>[o.x+Math.cos(o.a)*o.L*f,o.y+Math.sin(o.a)*o.L*f]):[[o.x,o.y]];
const toSeg=(x,y,o,kx=1,ky=1)=>{if(!o.L)return Math.hypot((x-o.x)*kx,(y-o.y)*ky);const c=Math.cos(o.a)*kx,s=Math.sin(o.a)*ky,X=(x-o.x)*kx,Y=(y-o.y)*ky,l=c*c+s*s;let t=(X*c+Y*s)/l;t=Math.max(-o.L,Math.min(o.L,t));return Math.hypot(X-c*t,Y-s*t)};
const gap=(a,b,kx,ky)=>{let m=1e9;for(const p of pts(b))m=Math.min(m,toSeg(p[0],p[1],a,kx,ky));if(a.L&&b.L)for(const p of pts(a))m=Math.min(m,toSeg(p[0],p[1],b,kx,ky));return m};
const reach=(S,a,q=1)=>{let R=SORT[a.k].R*q;if(S.tool==='comb'&&/peel|harp/.test(SORT[a.k].how))R*=1.3;if(S.tool==='spoon'&&SORT[a.k].r<27)R*=1.2;return R};
const near=(S,a,b,q=1)=>S.way==='wide'?gap(a,b,.62,1.12)<=reach(S,a,q):gap(a,b)<=reach(S,a,q);
const isOpen=(S,o)=>!o.gone&&o.by.every(i=>S.it[i].gone);
/* everything a ripple from a touches now */
const hears=(S,a,q=1)=>{const out=new Set(),left=S.it.filter(o=>!o.gone&&o!==a);for(const o of left)if(near(S,a,o,q))out.add(o.id);
 if(S.keep.length){const on=S.keep.map(f=>gap(a,f)<=reach(S,a,q));for(let n=0;n<S.keep.length;n++)S.keep.forEach((f,i)=>{if(!on[i])on[i]=S.keep.some((h,j)=>on[j]&&Math.hypot(h.x-f.x,h.y-f.y)<84)});S.keep.forEach((f,i)=>{if(on[i])for(const o of left)if(gap(f,o)<70)out.add(o.id)})}
 if(S.way==='iron'&&Math.abs(a.x-170)<38)for(const o of left)if(Math.abs(o.x-170)<38)out.add(o.id);
 if(S.way==='mirror'){let b=null,d=1e9;for(const o of left){const e=toSeg(FW-a.x,FH-a.y,o);if(e<d){d=e;b=o}}if(b&&d<62)out.add(b.id)}
 if(S.way==='sonar')for(const[ux,uy]of[[1,0],[-1,0],[0,1],[0,-1]]){let b=null,d=1e9;for(const o of left){const X=o.x-a.x,Y=o.y-a.y,f=X*ux+Y*uy,s=Math.abs(X*uy)+Math.abs(Y*ux);if(f>0&&s<Math.max(18,f*.36)&&f<d){d=f;b=o}}if(b)out.add(b.id)}
 return[...out]};

/* ---- laying out a patch: one good way through is walked first, so there always is one */
const eyeAt=S=>S.g===6?[[56,20],[288,214]]:S.g===5?[[54,20],[286,20]]:[[S.flip?286:54,20]];
const inField=(o,eyes)=>pts(o).every(([x,y])=>{const r=Math.min(SORT[o.k].r,28);if(x<r+2||x>FW-r-2||y<r||y>FH-r-2)return false;if(y>FH-60&&(x<44||x>FW-44))return false;if(y>FH-66&&x>176&&x<292)return false;return eyes.every(e=>Math.hypot(x-e[0],y-e[1])>r+36)});
const lay=(S,list,R)=>{const it=[],eyes=eyeAt(S);
 for(let i=0;i<list.length;i++){const k=list[i],D=SORT[k],p=it[i-1];let ok=null;
  for(let n=0;n<90&&!ok;n++){const o={id:i,k,x:0,y:0,by:[],s:Math.floor(R()*1e6),p:0,lit:0};if(D.long){o.L=D.long[0]+R()*(D.long[1]-D.long[0]);o.a=(R()-.5)*(k==='net'?.12:.5)}
   let under=null,pin=null;const roof=!D.long&&R()<.4&&it.filter(a=>a.L&&a.k!=='label'&&!it.some(b=>b.by.includes(a.id)))[0];
   if(roof){const f=(R()-.5)*.9;o.x=roof.x+Math.cos(roof.a)*roof.L*f;o.y=roof.y+Math.sin(roof.a)*roof.L*f;o.by=[roof.id];under=roof}
   else if(D.long&&p&&!p.L&&!p.by.length&&k!=='net'&&k!=='label'&&R()<.45){const e=R()<.5?-1:1;o.x=p.x-Math.cos(o.a)*(o.L-6)*e;o.y=p.y-Math.sin(o.a)*(o.L-6)*e;o.by=[p.id];pin=p}
   else if(!p){o.x=30+R()*(FW-60);o.y=30+R()*(FH-60)}
   else{const q=pts(p)[Math.floor(R()*pts(p).length)],a=R()*6.283,d=SORT[p.k].r+D.r+4+R()*(SORT[p.k].R*1.2-D.r);o.x=q[0]+Math.cos(a)*d*(S.way==='wide'?1.5:1)+(o.L||0)*Math.sign(Math.cos(a));o.y=q[1]+Math.sin(a)*d}
   if(!inField(o,eyes))continue;if(p&&!near(S,p,o,.97))continue;
   if(it.some(b=>b!==under&&b!==pin&&gap(b,o)<SORT[b.k].r+D.r+5))continue;ok=o}
  if(!ok)return null;it.push(ok)}
 return it};
/* how often somebody who just takes any lit thing gets through in one breath */
const ease=(S,R,tries=40)=>{let w=0;for(let t=0;t<tries;t++){for(const o of S.it)o.gone=0;let c=null,left=S.it.length;while(left){const A=(c?hears(S,c).map(i=>S.it[i]):S.it).filter(o=>isOpen(S,o));if(!A.length)break;c=A[Math.floor(R()*A.length)];c.gone=1;left--}if(!left)w++}for(const o of S.it)o.gone=0;return w/tries};
const isNew=n=>SORTS.find(k=>SORT[k].at===n);
const pick=(S,R,N)=>{const n=S.n,av=SORTS.filter(k=>SORT[k].at<=n&&SORT[k].w),out=[],cnt={},put=k=>{out.push(k);cnt[k]=(cnt[k]||0)+1};
 if(S.g===0&&S.s===0&&!S.hard&&!S.night)return S.part?['barn','barn','weed','barn','barn','weed','barn']:['barn','barn','barn','barn','barn'];
 const fresh=isNew(n);if(fresh&&!S.night&&!S.hard){put(fresh);if(!SORT[fresh].long)put(fresh)}if(S.g===7&&n>=15&&!cnt.label)put('label');if(S.g===4&&n>=7&&!cnt.star)put('star');
 if(!cnt.weed&&R()<.8)put('weed');
 while(out.length<N){let W=0;const w=av.map(k=>{let v=SORT[k].w/(1+(cnt[k]||0)*(k==='barn'?.35:1.6));if(SORT[k].long&&(cnt[k]||0)>=(k==='weed'?2:1))v=0;if(SORT[k].long&&out.filter(x=>SORT[x].long).length>=4)v=0;W+=v;return v});let r=R()*W,i=0;while((r-=w[i])>0&&i<w.length-1)i++;put(av[i])}
 if(S.s===2&&S.part===1&&!S.again&&!S.hard&&!S.night&&S.g<10)out[Math.floor(R()*out.length)]='lodg';
 for(let i=out.length;i-->1;){const j=Math.floor(R()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
/* The next stretch of a guest is worked out a little at a time while the one before is being played, so nothing stutters. */
const plan=(S,part)=>{const T={...S,part,tool:'hand',it:[],keep:[]},R=rng(S.seed*31+S.n*7+5+part*977),first=S.g===0&&S.s===0&&!S.hard&&!S.night,warm=S.parts>1&&part===0?.8:1;
 let N=S.night?10+Math.floor(R()*5):Math.min(14,Math.round((6.6+S.n*.2)*warm))+(S.hard?1:0);if(S.g===10)N=12+part;if(first)N=part?7:5;N=Math.max(5,N);
 const want=S.hard?.02:first?1:Math.max(.05,.62-S.n*.02-part*.05),need=S.hard?16:8;let best=null,score=9,ok=0,c=0;
 const tick=()=>{if(c<900&&ok<need){c++;const it=lay(T,pick(T,R,Math.max(5,N-(c>400?2:0)-(c>700?2:0))),R);if(!it)return false;ok++;T.it=it;const e=Math.abs(ease(T,R,22)-want);if(e<score){score=e;best=it}return false}return true};
 return{part,tick,end(){while(!tick());if(!best){const l=['barn','barn','barn','barn','barn'];for(let k=0;k<4000&&!best;k++)best=lay(T,l,R)}T.it=best;
  if(S.way==='garden'){const L=S.g===10?6:4;for(let n=0;n<400&&T.keep.length<L;n++){const f={x:26+R()*(FW-52),y:30+R()*(FH-60),k:'keep',v:T.keep.length};if(eyeAt(T).every(e=>Math.hypot(e[0]-f.x,e[1]-f.y)>52)&&T.it.every(b=>gap(b,f)>SORT[b.k].r+21)&&T.keep.every(b=>Math.hypot(b.x-f.x,b.y-f.y)>50))T.keep.push(f)}}
  /* now and then the guest asks for an order. The walk that was laid first begins with the first thing and ends with the last, so a wish can always be met in one breath */
  let ask=null;if(S.n>3&&S.g!==10&&part===1+S.seed%(S.parts-1)){const L=T.it.length,v=((S.seed>>1)+S.s*3+S.g*7)%10,/* two in a row only where neither lies under a third */duo=T.it.map((a,n)=>n).filter(n=>n&&n<L-1&&!T.it[n].by.length&&T.it[n].k!=='lodg'&&T.it[n+1].k!=='lodg'&&T.it[n+1].by.every(c=>c===n)),end=v<5||v<8&&!duo.length?1:v<8?2:0,i=end===1?L-1:end?duo[S.seed%duo.length]:0,o=T.it[i],b=T.it[i+1];if(o.k!=='lodg'&&(end!==2||b.k!=='lodg'))ask={i:o.id,j:end===2?b.id:-1,end,half:0,ok:0}}
  return{it:T.it,keep:T.keep,ask,
   /* something small is hidden under one of them */
   hid:(S.s===1||S.s===3)&&!S.again&&!S.hard&&!S.night&&S.g<10&&part===S.parts-1?Math.floor(T.it.length*(.35+R()*.5)):-1}}}};
let AHEAD=null;const ahead=S=>{if(S.part+1>=S.parts)return true;if(!AHEAD||AHEAD.S!==S.seed||AHEAD.part!==S.part+1)AHEAD={...plan(S,S.part+1),S:S.seed};return AHEAD.tick()};
/* o: {g, s, n, tool, hard, night, seed} */
const begin=o=>{const S={g:o.g,s:o.s||0,n:o.n||0,tool:o.tool||'hand',hard:o.hard?1:0,night:o.night?1:0,seed:o.seed||(o.g*100+(o.s||0)*7+(o.hard?50:0)+11),help:o.help||0,way:GUEST[o.g].way,it:[],keep:[],hand:null,carry:-1,br:0,run:0,top:0,t:0,phase:'work',fill:0,wait:0,ev:[],echo:null,saved:0,slip:0,idle:0,rough:0,part:0,took:0,oy:0,wish:0,big:0,nib:null,nibs:0,again:o.again?1:0};
 S.parts=S.night||S.hard?2:S.g===0&&S.s===0?2:3;S.flip=(S.s%2)^(S.g%2)&&S.g!==6&&S.g!==5?1:0;S.first=S.g===0&&S.s===0&&!S.hard&&!S.night&&!o.again?1:0;Object.assign(S,plan(S,0).end());return S};
const onward=S=>{const P=AHEAD&&AHEAD.S===S.seed&&AHEAD.part===S.part+1?AHEAD:plan(S,S.part+1);AHEAD=null;S.part++;S.nib=null;Object.assign(S,P.end());S.phase='work';S.run=0;S.dead=1;S.idle=0;S.carry=-1;say(S,'patch')};
/* the best way on from here: a list of ids, as long as it can be found quickly */
const path=(S,from,cap=9000)=>{let best=[],n=0;const T={...S,it:S.it.map(o=>({...o}))},total=T.it.filter(o=>!o.gone).length,go=(c,l)=>{if(l.length>best.length)best=l.slice();if(best.length===total||n++>cap)return;const A=(c?hears(T,c).map(i=>T.it[i]):from).filter(o=>isOpen(T,o));const sc=new Map(A.map(o=>[o,hears(T,o).length]));A.sort((a,b)=>sc.get(a)-sc.get(b));for(const o of A){o.gone=1;l.push(o.id);go(o,l);l.pop();o.gone=0;if(best.length===total||n>cap)return}};
 from=(from||T.it.filter(o=>!o.gone)).map(o=>T.it[o.id]);go(null,[]);return best};

/* ---- hands on */
const anyLit=S=>S.it.some(o=>!o.gone&&o.lit>0);
const easy=(S,o)=>o.lit>0||S.tool==='towel'&&!anyLit(S);
const upNow=(S,o)=>easy(S,o)||!(o.shut>S.t)&&((S.t+o.s%7)%(o.k==='oyst'?2.8:2.4))<(S.way==='sleep'?1.7:1.15);
const span=(S,o)=>{const a=S.first&&!S.run?.1:easy(S,o)?.2:.5;return[a,a+(S.first?9:S.tool==='butter'?1.5:.75)]};
const swing=(S,o)=>o.p?Math.sin((S.t-o.t0)*5.2):0;
const LUGS=4,KNOTS=o=>2+(o.s%3>0)+(o.L>76&&o.s%2);
const knotAt=(o,i)=>{const n=KNOTS(o),e=o.s%2?1:-1,f=(-.72+1.44*(n<2?.5:i/(n-1)))*e;return[o.x+Math.cos(o.a)*o.L*f,o.y+Math.sin(o.a)*o.L*f]};
const lugAt=(o,i)=>{const a=-.785+i*1.571+(o.s%10)*.03;return[o.x+Math.cos(a)*24*Z,o.y+Math.sin(a)*24*Z]};
const strAt=(o,i)=>o.x-o.L+(i+.5)*o.L*2/5;
const crabAt=(S,o)=>{if(o.lit>0||o.gone)return[o.x,o.y];const n=Math.floor((S.t+o.s%5)/1.5),f=((S.t+o.s%5)/1.5)%1,p=i=>[o.x+[-11,10,-2,12][i%4],o.y+[4,-6,7,2][i%4]],a=p(n),b=p(n+1),e=f<.8?0:(f-.8)*5;return[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]};
const say=(S,k,o,x)=>S.ev.push({k,i:o?o.id:-1,...x});
const light=(S,a,q)=>{const l=hears(S,a,q);for(const o of S.it)o.lit=0;for(const i of l)S.it[i].lit=LAST;return l};
const hush=S=>{for(const o of S.it)o.lit=0;const left=S.it.filter(o=>isOpen(S,o));
 if(S.big&&S.run&&left.length){S.big=0;const l=S.it.filter(o=>!o.gone);for(const o of l)o.lit=LAST;say(S,'mend',left[0],{l:l.map(o=>o.id)})}
 else if(S.help>1&&!S.saved&&S.run>=3&&left.length){const a=S.it[S.lastFree];left.sort((b,c)=>gap(a,b)-gap(a,c));left[0].lit=LAST;S.saved=1;say(S,'colonel',left[0])}else{say(S,'hush',null,{run:S.run});S.dead=1}};
const free=(S,o,q=1)=>{const A=S.ask;if(A&&!A.ok){const gone=S.it.filter(b=>b.gone).length,two=A.end===2,its=o.id===A.i||o.id===A.j;if(two&&its&&!A.half)A.half=1;else if(two?A.half:A.end?its:!gone){const ok=two?its:A.end?gone===S.it.length-1:its;A.ok=ok?1:-1;if(ok)S.wish=(S.wish||0)+1;say(S,ok?'wish':'unwish',o)}}const on=o.lit>0&&!S.dead;if(!on){S.br++;S.run=0;S.dead=0}S.run++;S.top=Math.max(S.top,S.run);o.gone=1;o.lit=0;S.hand=null;S.first=0;S.lastFree=o.id;if(q>1)q=S.tool==='kettle'?1.45:q;
 const left=S.it.filter(b=>!b.gone).length,l=light(S,o,q);say(S,'free',o,{run:S.run,on,q,l,left,find:S.hid===S.it.length-left-1});S.echo=S.way==='echo'?{i:o.id,t:1.5,q:q*1.45}:null;
 S.took++;if(o.k==='oyst')S.oy++;if(!left){S.echo=null;if(S.part<S.parts-1){S.phase='swim';S.wait=0;say(S,'swim',null,{clean:S.run===S.it.length})}else{S.phase='full';S.wait=0;say(S,'full',null,{clean:S.run===S.it.length})}return}
 if(S.way==='giggle'&&S.run%5===0||S.tool==='feather'&&S.run%7===0){for(const b of S.it)if(!b.gone)b.lit=LAST;say(S,'shiver')}
 if(!S.echo&&!S.it.some(b=>b.lit>0&&isOpen(S,b)))hush(S)};
const hit=(S,x,y,pad=13)=>{let b=null,d=1;for(const o of S.it){if(!isOpen(S,o)||S.carry===o.id)continue;const c=o.k==='crab'?crabAt(S,o):null,r=SORT[o.k].r+pad,e=(c?Math.hypot(x-c[0],y-c[1]):toSeg(x,y,o))/r*(o.lit>0?.9:1);if(e<d){d=e;b=o}}return b};
const touch=(S,x,y,home)=>{S.idle=0;if(S.hand)return null;
 if(S.phase==='full'){S.hand={blow:1};return'blow'}
 if(S.phase!=='work')return null;
 if(S.carry>=0){const o=S.it[S.carry];S.carry=-1;if(home||y>FH-24){free(S,o,1);say(S,'home',o)}else say(S,'back',o);return'home'}
 const o=hit(S,x,y);if(S.nib){const d=Math.hypot(x-S.nib.x,y-S.nib.y);if(d<34&&(!o||d<Math.hypot(x-o.x,y-o.y)||d<12)){S.nib=null;S.big=1;say(S,'nib',null,{x,y});return null}}
 if(!o){const u=S.it.find(b=>!b.gone&&toSeg(x,y,b)<SORT[b.k].r+8);if(u)say(S,'under',u,{by:u.by.filter(i=>!S.it[i].gone)});else{const f=S.keep.findIndex(f=>Math.hypot(f.x-x,f.y-y)<24);say(S,f>=0?'keep':'skin',null,{x,y,f})}return null}
 const D=SORT[o.k],e=easy(S,o);
 switch(D.how){
  case'hold':case'pull':S.hand={i:o.id,h:0};say(S,'grip',o);break;
  case'wait':if(upNow(S,o))free(S,o,1);else{o.shut=S.t+.7;S.rough++;say(S,'clamp',o)}break;
  case'taps':if(++o.p>=3)free(S,o,1);else say(S,'bit',o,{n:o.p});break;
  case'tap':free(S,o,1);break;
  case'round':{let b=0,d=1e9;for(let i=0;i<LUGS;i++){const p=lugAt(o,i),z=Math.hypot(p[0]-x,p[1]-y)+((o.p>>i&1)?9:0);if(z<d){d=z;b=i}}if(o.p>>b&1){say(S,'bit',o,{n:0,same:1});break}
   const nb=(o.p>>((b+1)%4)&1)||(o.p>>((b+3)%4)&1);if(o.p&&!nb&&!e){o.p=0;S.rough++;say(S,'suck',o)}else{o.p|=1<<b;if(o.p===15)free(S,o,1);else say(S,'bit',o,{n:[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4][o.p]})}break}
  case'knots':{const n=KNOTS(o);let b=0,d=1e9;for(let i=o.p;i<n;i++){const p=knotAt(o,i),z=Math.hypot(p[0]-x,p[1]-y);if(z<d){d=z;b=i}}if(b===o.p){if(++o.p>=n)free(S,o,1);else say(S,'bit',o,{n:o.p})}else{S.rough++;say(S,'tight',o,{n:b})}break}
  case'ring':{const w=swing(S,o);if(!o.p||e||Math.abs(w)>.42){o.p++;if(o.p===1)o.t0=S.t;if(o.p>=3)free(S,o,1);else say(S,'bit',o,{n:o.p})}else{S.rough++;say(S,'dull',o)}break}
  case'move':S.carry=o.id;say(S,'lift',o);break;
  default:S.hand={i:o.id,x,v:0,turn:0,far:0};say(S,'grip',o)}
 return o};
/* x only: up and down means nothing here */
const slide=(S,x)=>{const h=S.hand;if(!h||h.x===undefined)return;const o=S.it[h.i],D=SORT[o.k],dx=x-h.x,e=easy(S,o);if(!dx)return;h.v+=Math.abs(dx);const x0=h.x;h.x=x;
 if(D.how==='peel'){if(!h.d){h.far+=dx;if(Math.abs(h.far)<5)return;h.d=Math.sign(h.far);if(!o.p)o.d=h.d}
  if(h.v>165&&S.tool!=='comb'&&S.n>2&&!e){S.hand=null;S.rough++;S.slip++;say(S,'slip',o);return}
  o.p=Math.max(0,Math.min(1,o.p+dx*o.d/(o.L*(e?1.05:1.35))));say(S,'peel',o,{v:h.v});if(o.p>=1)free(S,o,1)}
 else if(D.how==='turn'){o.p+=Math.abs(dx)/(e?120:200);o.rot=(o.rot||0)+dx/46;say(S,'peel',o,{v:h.v});if(o.p>=1)free(S,o,1)}
 else if(D.how==='rock'){const d=Math.sign(dx);if(d!==h.d){h.d=d;h.far=0;h.did=0}h.far+=Math.abs(dx);o.rot=Math.max(-.6,Math.min(.6,(o.rot||0)+dx/60));if(h.far>20&&!h.did){h.did=1;o.p++;if(o.p>=(e?3:4))free(S,o,1);else say(S,'bit',o,{n:o.p})}}
 else if(D.how==='harp'){for(let i=0;i<5;i++){const X=strAt(o,i);if(!(o.p>>i&1)&&(x0<=X&&x>=X||x0>=X&&x<=X)){o.p|=1<<i;if(o.p===31){free(S,o,1);return}say(S,'string',o,{n:i})}}}};
const letGo=S=>{const h=S.hand;S.hand=null;S.idle=0;if(!h)return;if(h.blow){if(S.fill>.3)blow(S);return}
 const o=S.it[h.i],D=SORT[o.k];if(D.how==='hold'){const[a,b]=span(S,o),e=easy(S,o),ok=h.h>=a&&h.h<=b;
  if(ok||e||S.first){if(o.k==='crown'&&++o.p<3){say(S,'bit',o,{n:o.p,sweet:ok});return}free(S,o,ok&&h.h>.15?1.2:1);return}
  o.w=(o.w||0)+1;if(o.w>=3){o.w=0;if(o.k==='crown'&&++o.p<3)say(S,'bit',o,{n:o.p});else free(S,o,1)}else say(S,'early',o)}};
const blow=S=>{if(S.phase!=='full')return;S.phase='blow';S.hand=null;S.wait=0;say(S,'blow',null,{br:breaths(S)})};
/* the finger was taken away, not lifted: what a hold had begun is dropped, what a slide has done stays */
const dropHand=S=>{S.hand=null};
/* one breath for each stretch is the best there is */
const breaths=S=>Math.max(S.parts,S.br-(S.way==='long'?1:0));
const pearls=(b,parts)=>b<=parts?3:b<=parts*2?2:1;
const step=S=>{S.t+=DT;const h=S.hand;
 if(S.phase==='full'){if(h){S.fill=Math.min(1,S.fill+DT/1.25)}else{S.fill=Math.max(0,S.fill-DT*.5);S.wait+=DT;if(S.wait>6)blow(S)}return}
 if(S.phase==='swim'){S.wait+=DT;if(S.wait>1.25)onward(S);return}
 if(S.phase!=='work')return;
 if(h&&h.i!==undefined){const o=S.it[h.i];if(h.h!==undefined){h.h+=DT;if(SORT[o.k].how==='pull'){if(h.h>=(easy(S,o)?.42:.95))free(S,o,1)}else{const[a,b]=span(S,o);if(h.h>=a&&!h.rdy){h.rdy=1;say(S,'ready',o)}if(h.h>b){S.hand=null;S.rough++;say(S,'late',o)}}}else h.v*=.86}
 else{S.idle+=DT;if(S.carry<0&&!S.echo&&S.way!=='sleep'&&S.tool!=='glass'&&S.n>1){let had=0,has=0;for(const o of S.it)if(o.lit>0){had=1;o.lit-=DT;if(o.lit>0&&!o.gone)has=1}if(had&&!has){hush(S)}}}
 if(S.echo&&!h&&(S.echo.t-=DT)<=0){const E=S.echo,a=S.it[E.i],l=hears(S,a,E.q);S.echo=null;for(const i of l)S.it[i].lit=LAST;say(S,'echo',a,{l,q:E.q});if(!S.it.some(b=>b.lit>0&&isOpen(S,b)))hush(S)}
 for(const o of S.it)if(o.k==='bott'&&o.rot&&!h)o.rot*=.9;
  /* one comes by in most sittings, once the work is under way, and takes his time */
  const N=S.nib;if(N){N.t+=DT;const u=N.t/8;N.x=N.d>0?-30+u*(FW+60):FW+30-u*(FW+60);N.y=N.y0+Math.sin(N.t*1.7)*26;if(u>=1)S.nib=null}
  else if(S.n>2&&!S.nibs&&S.part===(S.seed+1)%S.parts&&S.it.filter(o=>o.gone).length===2){S.nibs=1;S.nib={t:0,d:S.seed%2?1:-1,x:-40,y:0,y0:90+S.seed*37%170};say(S,'nibin')}};

/* ---- what is kept */
const freshBook=()=>({v:1,mute:0,pearls:0,sit:GUEST.map(()=>[0,0,0,0]),at:{},hard:GUEST.map(()=>0),tool:'hand',seen:{},finds:[],lodg:[],end:0,saw:0,nights:0,bestN:0,met:[],look:GUEST.map(()=>[-1,-1,-1,-1]),due:null,more:[],cur:null});
const count=B=>B.sit.slice(0,10).reduce((n,a)=>n+a.filter(x=>x).length,0);
const doneG=(B,g)=>B.sit[g].slice(0,g===10?3:4).every(x=>x);
const nextS=(B,g)=>B.sit[g].findIndex(x=>!x);
const waiting=B=>{if(count(B)<1)return[0];const a=[];for(let g=0;g<10&&a.length<3;g++)if(!doneG(B,g))a.push(g);return a.length?a:doneG(B,10)?[]:[10]};
const helpers=B=>HELP.filter(x=>count(B)>=x).length;
const ownTool=(B,i)=>B.pearls>=TOOL[i].at;
/* when every tool is in the box, pearls go into the shop itself */
const PROP=[80,96,114,134,156,180];
const nextTool=B=>TOOL.find(t=>t.at>B.pearls)||null;
const seat=(B,g,o={})=>{const s=o.s??Math.max(0,nextS(B,g)),key=g+'.'+s,n=o.night||o.hard?Math.max(28,count(B)):g===10?40:B.at[key]??count(B);if(!o.night&&!o.hard)B.at[key]=n;
 return begin({g,s,n,hard:o.hard,night:o.night,tool:B.tool,help:helpers(B),again:B.sit[g][s]>0,seed:o.night?1000+B.nights*13:0})};
/* pays for a finished sitting. Everything it says happened really did */
const settle=(B,S)=>{const b=breaths(S),p=pearls(b,S.parts),r={b,p,first:0,find:-1,lodger:-1,tools:[],song:0,help:-1,best:0},was=B.pearls,h0=helpers(B),oy=S.oy;r.oy=oy;const w=S.wish||0;r.wish=w;r.nib=S.big?1:0;B.pearls+=w+r.nib;
 if(S.night){B.nights++;B.bestN=Math.max(B.bestN,S.top);B.pearls+=p+oy}
 else if(S.hard){r.first=!B.hard[S.g];r.best=p>B.hard[S.g];B.hard[S.g]=Math.max(B.hard[S.g],p);B.pearls+=p+oy}
 else{const o=B.sit[S.g][S.s];r.first=!o;r.best=p>o;B.sit[S.g][S.s]=Math.max(o,p);B.pearls+=(o?Math.max(1,p-o):p)+oy;
  if(r.first&&S.g<10){if(S.s===1||S.s===3){r.find=S.g*2+(S.s>1);if(!B.finds.includes(r.find))B.finds.push(r.find)}if(S.s===2){r.lodger=S.g;if(!B.lodg.includes(S.g))B.lodg.push(S.g)}r.song=doneG(B,S.g)?1:0}
  if(S.g===10&&doneG(B,10)&&!B.end){B.end=1;r.end=1}}
 r.got=B.pearls-was;r.tools=TOOL.filter(t=>t.at>was&&t.at<=B.pearls).map(t=>t.id);r.props=PROP.map((_,i)=>i).filter(i=>PROP[i]>was&&PROP[i]<=B.pearls);if(helpers(B)>h0)r.help=h0;B.cur=null;return r};
const mend=o=>{const B=freshBook(),num=(x,a,b)=>typeof x==='number'&&isFinite(x)?Math.max(a,Math.min(b,Math.floor(x))):a;if(!o||typeof o!=='object'||o.v!==1)return B;
 B.mute=o.mute?1:0;B.pearls=num(o.pearls,0,1e6);B.end=o.end?1:0;B.saw=o.saw?1:0;B.nights=num(o.nights,0,1e6);B.bestN=num(o.bestN,0,99);
 if(Array.isArray(o.sit))B.sit=B.sit.map((a,g)=>a.map((_,s)=>num(o.sit[g]&&o.sit[g][s],0,3)));if(Array.isArray(o.hard))B.hard=B.hard.map((_,g)=>num(o.hard[g],0,3));
 if(o.at&&typeof o.at==='object')for(const k in o.at)if(/^\d+\.\d$/.test(k))B.at[k]=num(o.at[k],0,40);
 if(o.seen&&typeof o.seen==='object')for(const k of Object.keys(o.seen).slice(0,80))B.seen[k]=num(o.seen[k],0,99);
 for(const[k,m]of[['finds',20],['lodg',10],['met',11]])if(Array.isArray(o[k]))B[k]=[...new Set(o[k].filter(x=>Number.isInteger(x)&&x>=0&&x<m))];
 if(Array.isArray(o.look))B.look=B.look.map((a,g)=>a.map((_,s)=>{const v=Array.isArray(o.look[g])?o.look[g][s]:-1;return Number.isInteger(v)&&v>=0&&v<6?v:-1}));
 if(Array.isArray(o.due)&&Number.isInteger(o.due[0])&&Number.isInteger(o.due[1])&&o.due[0]>=0&&o.due[0]<11&&o.due[1]>=0&&o.due[1]<4&&B.sit[o.due[0]][o.due[1]])B.due=[o.due[0],o.due[1]];
 const N={find:20,lodg:10,song:10,tool:9,prop:6,help:3};if(Array.isArray(o.more))B.more=o.more.filter(x=>x&&typeof x==='object'&&Object.hasOwn(N,x.pic)&&Number.isInteger(x.i)&&x.i>=0&&x.i<N[x.pic]).slice(0,20).map(x=>({pic:x.pic,i:x.i}));
  const i=TOOL.findIndex(t=>t.id===o.tool);if(i>0&&ownTool(B,i))B.tool=o.tool;
 if(o.cur&&good(o.cur))B.cur=o.cur;return B};
/* a sitting that was going on is only taken back if every part of it makes sense */
const good=S=>{try{const whole=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<b,L=S.it.length;return whole(S.g,0,11)&&whole(S.s,0,S.g===10?3:4)&&whole(S.part,0,S.parts)&&whole(S.parts,1,4)&&whole(S.carry,-1,L)&&(S.carry<0||!S.it[S.carry].gone)&&(!S.run||S.dead||whole(S.lastFree,0,L))&&(!S.echo||whole(S.echo.i,0,L)&&isFinite(S.echo.t+S.echo.q))&&(!S.clean||Array.isArray(S.clean))&&(S.phase!=='work'||S.it.some(o=>!o.gone))&&TOOL.some(t=>t.id===S.tool)&&['work','full','swim'].includes(S.phase)&&S.part>=0&&S.part<S.parts&&S.parts<4&&S.way===GUEST[S.g].way&&S.s>=0&&S.s<4&&Array.isArray(S.it)&&S.it.length>3&&S.it.length<24&&Array.isArray(S.keep)&&S.keep.every(f=>isFinite(f.x+f.y)&&f.x!==null)&&[S.took,S.oy,S.n,S.t,S.br,S.run,S.top,S.fill,S.wait,S.idle,S.seed,S.hid,S.carry].every(x=>typeof x==='number'&&isFinite(x))&&S.it.every((o,i)=>o.id===i&&SORT[o.k]&&[o.x,o.y,o.s,o.p,o.lit].every(x=>typeof x==='number'&&isFinite(x))&&(!SORT[o.k].long||o.L>0&&typeof o.a==='number')&&(!S.ask||whole(S.ask.i,0,L)&&whole(S.ask.end,0,3)&&(S.ask.end!==2||whole(S.ask.j,0,L))&&whole(S.ask.ok,-1,2))&&whole(S.wish||0,0,9)&&(!S.nib||[S.nib.t,S.nib.d,S.nib.x,S.nib.y,S.nib.y0].every(x=>isFinite(x)&&x!==null))&&Array.isArray(o.by)&&o.by.every(j=>S.it[j]&&j!==i))}catch(e){return false}};
/* END SIM */

/* ---------- words. Short, and mostly jokes: nothing here has to be read to play */
/* name, about; hi: said on arrival at each sitting; mid: while you work; by: said at the end of each; itch: the hard spot */
const W_=[
{n:'Agnes',a:'Humpback. Has never been to a barber.',hi:['Oh! Hello. Is this where one gets done?','I told everybody. They want to see it.','A little off the top. Is that what one says?','Today I would like to look like myself.'],mid:['Is that all me?','I had one there? For how long?','Ooh. That is a draft.','You have small hands. I like that.'],by:['I can feel the water again.','I am going to swim past some people I know.','It tickled, and I was very brave.','I leaned on a ship once, freshly painted. That was her name. I kept it.']},
{n:'Bo',a:'Blue whale. Four years old. Eighteen metres.',hi:['Mum said sit still. I AM still.','I grew! Did you see? I grew!','Do the tickly bit first. No, last. No, first.','Can I keep one? The round one?'],mid:['Hee.','Hee hee. HEE.','Do it again!','I have to sneeze. No. Yes. No.'],by:['Look how fast I am now!','I am going to tell the others it hurts, so they are impressed.','Bye! Bye! Bye! Can you still hear me? Bye!','Mum marks how long I am. She ran out of whale.']},
{n:'Mr. Underwood',a:'Sperm whale. Retired. Asleep.',hi:['Mm? Yes. Do go on. I shall rest my eyes.','Where were we? I was somewhere deep.','Mind the left side. A game is going on there.','One more, then. Quietly.'],mid:['Zzz.','Mm. A squid once said that to me.','Zzz. Not on a Tuesday. Zzz.','I heard that. It was nice.'],by:['Finished? I had a dream about you. You were very small.','Good. I sink better without it.','I shall be back when I wake up. A year, about.','He has the crosses. A giant squid. Forty years, and it is still his turn.']},
{n:'Dolores',a:'Turtle. Keeps a garden.',hi:['Weeds only, dear. The flowers stay.','Mind the roses.','Somebody has been sleeping in my beans.','The big tidy, today. I have a visitor coming.'],mid:['Not that one, dear.','That one planted itself.','Lovely. Now they have light.','I water it by going down.'],by:['Now I can see the path again.','You may come by for soup. Bring a very long spoon.','He was a good tenant. Quiet. Paid in sand.','There is a small gate back there. I never put it in. I always close it, though.']},
{n:'Ptolemy',a:'Narwhal. It is a tooth. He does not discuss it.',hi:['Good day. You will want to begin with the tusk. Everybody does.','I have a portrait on Thursday.','Do you see it from there? From here, it is magnificent.','I may say something personal today. We shall see.'],mid:['It carries very far, on me. Sideways.','Careful. That is my good side. They both are.','Did it ring? It does ring.','Please. Not the word tooth.'],by:['I look like a drawing of myself.','I caught my reflection. We were both pleased.','I shall allow it to be admired.','I carved it myself. It took a winter. She said it was a nice tooth. I was so happy.']},
{n:'Ivan',a:'An anchor. Nobody has told him.',hi:['Good morning! I also am a whale.','We whales, eh? Always the barnacles.','I was at the bottom. A long dive. Eighty years.','Other whales move more. I think they are nervous.'],mid:['Bong!','You hear that? That is my heart.','We whales sing also. Bong.','I hold my breath very good.'],by:['So light! Soon I will even swim.','Tell nobody, but I am the heaviest in my family.','I made a friend. He sat on me. I did not move for him. I am good at that.','No. 4, it says. So somewhere there are three brothers! Three whales!']},
{n:'Left and Right',a:'Orcas. Sisters. One appointment.',hi:['Do her first. / No, her.','She is upside down again. / You are.','What happens to her happens to me. / Mostly the itching.','We are not talking. / We are not.'],mid:['I felt that. / So did I.','That was mine. / It was ours.','Is hers bigger? / Yes.','Stop humming. / You stop.'],by:['I look better. / We look the same. / Yes. Better.','Same time next week? / She means yes.','He can live on her. / He can live on the island.','We each got a half, when we were small. / I still say hers is the bigger half.']},
{n:'Pearl-Ann',a:'Beluga. Brings the mail.',hi:['Morning! Sign here. No? Then scratch here.','Three islands today, and all of them moved.','Everything sticks to me. It is the job.','One of these has been on me for years. I cannot read the address.'],mid:['Listen. It comes back. Comes back.','That one is only a bill.','Fragile! I mean me.','I whistle on the round. Can you tell?'],by:['Lighter! I may do the far reefs as well.','If you hear me twice, that is only the echo. Only the echo.','He was posted with too few stamps. Poor thing.','"To the Rock, Quiet Bay. Are you awake?" Hm. That is here. Well, there is only a rock here.']},
{n:'Number Nine',a:'Small submarine. Shy. Not a whale.',hi:['Ping. I am not a whale. I hope that is all right.','Ping. The anchor says hello, cousin. I did not know what to say.','Ping. I turned the radio down.','Ping. They waved at me yesterday. All of them.'],mid:['Ping!','That one goes straight across. Hear it?','I have a light. Would you like the light?','Sorry. That was my door.'],by:['No creaking at all. I went down one more metre than I dare.','Is it strange that I like the singing?','He lived in my lamp. I left it on for him.','Somebody painted that on my side in the night. "WHALE". I am not going to wash it off.']},
{n:'Old Fathom',a:'Bowhead. Two hundred and eleven.',hi:['Sit down, child. Oh, you are.','Slowly. I have a long breath. Two of yours.','I knew this bay when it was deeper.','Last one. Then I have something to show you.'],mid:['That one was there before the lighthouse.','Mm. I had forgotten that itch.','I knew his grandmother. The barnacle.','No hurry. There never was.'],by:['You do it like the one before you. And the one before that.','I remember this tune. I did not teach it to you.','He asks if your island is warm. I said yes. It is, you know.','That is the bay, the year I was born. Look for your island. No. It is not on it.']},
{n:'The Rock',a:'You have been sitting on her.',hi:['Good evening. I did not want to interrupt.','They all looked so happy. I thought, maybe, if there is time.','Only the back, now. I have never been able to reach.','Go on.'],mid:['The small ones may stay. I like their feet.','Two hundred years I have wanted that.','You sit very lightly. I meant to say.','I heard every tune.'],by:['Oh. There is wind.','Hold on to something. No. Hold on to me.','I am still light. I checked this morning.']}
];
const HUH=['Ow. No, not ow. Just surprised.','Hm. It is holding on.','That one likes me.','Slower. It has all day.','It heard you coming.'],SWEET=['Oh, that was a good one.','Mmm.','Again. Exactly that.','I felt that in my tail.'];
const FIND_=[['A ship’s biscuit','Older than you. Still not soft.'],['One boot, left','Somebody is walking in circles.'],['A tin whistle','It only knows one note. It is proud of it.'],['A school prize','For sitting still. Not his.'],['A chess knight','The squid will be furious.'],['A sleeping cap','Size: whale.'],['A tiny watering can','For very dry weather.'],['A seed packet','“Will grow anywhere.” It did.'],['A hand mirror','Worn smooth in the middle.'],['A love letter','“Dear Tusk,” it begins.'],['A birth certificate','“One anchor, iron.” Best put it away.'],['Three links of chain','He calls it his necklace.'],['Half a biscuit','The other half is on her sister.'],['A pair of glasses','They share. One eye each.'],['A stamp','From a country that sank.'],['A postcard','“Wish you were here.” It is a picture of here.'],['A fuse','Not important. Probably.'],['A radio knob','It turns. Far away, something gets louder.'],['A lamp from a ship','Lit the last time in 1838.'],['A brass key','It is warm. It fits nothing you own.']];
const LODG_=[['Anemone','wants no trouble, only everything'],['Hermit crab','has moved eleven times this week'],['Snail','packed in a hurry, on Monday'],['Seahorse','rides nothing, on principle'],['Very small octopus','is holding eight things'],['Sea slug','dressed for something better'],['Urchin','is not good with hugs'],['Limpet with luggage','stays two nights, maybe forty years'],['Lamp fish','misses the lamp'],['Old barnacle','knew your grandmother']];
const PROP_=[['A string of lanterns','so that nobody swims past the shop'],['A bench','for whoever is early. They are all early'],['A gramophone','knows one song, and is proud of it'],['A proper sign','somebody asked if this was a library'],['A red carpet','it goes all the way down. Nobody has asked where'],['A fountain','under water. It took some explaining']];
const NAME={barn:'barnacle',weed:'weed',limp:'limpet',muss:'mussel',cork:'cork',rope:'rope',star:'starfish',cup:'big sucker',crab:'crab',net:'net',label:'label',bott:'bottle',oyst:'oyster',bell:'bell',crown:'big barnacle'};
const ASK=[[t=>`Begin with that ${t}, please.`,t=>`The ${t} first. It has been staring.`,t=>`Could the ${t} go first? I promised.`],[t=>`Could the ${t} wait until last?`,t=>`Leave that ${t} till the end. We are close.`,t=>`The ${t} last, please. I want to say goodbye.`],[()=>'Those two, one right after the other.',()=>'Keep those two together. They are friends.',()=>'Take those two in one go. They would miss each other.']],KIND_=['Just as I asked!','You remembered!','You do listen.'],NEVER=['Oh. Never mind.','Ah well. Next time.'];
const TOOL_=[['Your own two hands','They have done all right so far.'],['The long comb','Weed never slips, and its ripple goes further.'],['Butter','What wants holding stays ready twice as long.'],['A small spoon','Small things send bigger ripples.'],['The tuning fork','Shows who can hear whom.'],['A warm towel','Every breath begins easily.'],['The kettle','A perfect pop reaches much further.'],['A feather','Seven in a row, and the guest shivers: all of it comes loose.'],['The hourglass','The hum waits for you. For ever, if need be.']];
const HELP_=[['Dot','has joined you. She points at good places to start.'],['The Colonel','has joined you. Once a sitting he carries a dying hum on to the next one.'],['Mim','has joined you. She does nothing. She is very good at it.']];

/* ---------- drawing. A blueprint photogram: things laid on blue paper in the sun, so they are white, soft at the edge and a little see-through. One red. */
const DEEP='#08204a',INK='#0f3a78',PALE='#edf6ff',RED='#ff6a55',TAU=6.2832;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},hash=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const mk=(w,h,s)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*s));c.height=Math.max(1,Math.ceil(h*s));const q=c.getContext('2d');q.scale(s,s);q.lineCap=q.lineJoin='round';return[c,q]};
const dot=(q,x,y,r,c)=>{if(c)q.fillStyle=c;q.beginPath();q.arc(x,y,Math.max(0,r),0,TAU);q.fill()};
const oval=(q,x,y,a,b,r=0)=>{q.beginPath();q.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,TAU)};
const line=(q,p,w,c)=>{if(c)q.strokeStyle=c;q.lineWidth=w;q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()};
const P2=d=>new Path2D(d),glow=(q,b,c='rgba(214,234,255,.75)')=>{q.shadowColor=c;q.shadowBlur=b};
const sun=(q,p,o=.86,b=7)=>{q.save();glow(q,b);q.globalAlpha*=o;q.fillStyle=PALE;q.fill(p);q.restore();q.save();q.strokeStyle='#fff';q.lineWidth=1.3;q.stroke(p);q.restore()};
const ln=(q,d,w,c,a=1)=>{q.save();q.globalAlpha*=a;q.strokeStyle=c;q.lineWidth=w;q.stroke(typeof d==='string'?P2(d):d);q.restore()};

/* ---- the guests. Drawn once for each sitting, all looking left; u is the unit of the rules, 0,0 the corner of the patch */
const WHALE='M-44,8C-40,-42 40,-118 170,-132C330,-150 480,-118 600,-60C680,-22 730,16 790,26C822,14 846,-34 892,-52C886,-6 874,26 852,48C882,74 890,110 884,146C852,112 820,86 780,80C700,124 600,250 470,350C380,410 230,440 130,412C40,384 -20,250 -38,120C-50,90 -50,40 -44,8Z';
const BODY=[WHALE,
 'M-48,24C-40,-30 60,-116 190,-128C340,-142 500,-104 620,-44C690,-10 740,20 790,30C826,16 850,-18 884,-30C882,4 868,34 850,50C872,72 884,96 878,124C850,104 820,84 780,78C690,120 590,250 460,346C370,404 230,436 130,410C40,384 -26,260 -40,130C-52,96 -54,56 -48,24Z',
 'M-62,-40C-62,-104 -30,-136 60,-138C250,-146 470,-128 600,-66C690,-24 730,14 790,26C822,10 850,-38 896,-52C888,-6 874,26 852,48C882,74 890,110 884,146C852,112 820,86 780,80C700,124 600,250 470,350C380,410 230,436 130,410C40,390 -46,300 -56,170C-62,100 -62,30 -62,-40Z',
 'M-38,336C-72,60 40,-122 200,-130C380,-134 540,50 566,336C470,400 330,424 250,424C130,424 20,400 -38,336Z',
 'M-44,20C-40,-34 50,-112 180,-126C330,-142 480,-112 600,-56C680,-20 730,18 790,28C818,12 836,-20 872,-24C880,6 868,30 850,50C868,72 878,100 866,126C842,108 820,86 780,80C700,124 600,250 470,350C380,410 230,440 130,412C40,384 -20,260 -38,126C-48,94 -50,50 -44,20Z',
 'M126,-420L214,-420L222,-84C250,-34 326,-58 366,-126C378,-96 420,-80 446,-84C452,80 440,190 390,280C332,388 240,422 170,428C100,422 8,388 -50,280C-100,190 -112,80 -106,-84C-80,-80 -38,-96 -26,-126C14,-58 90,-34 118,-84Z',
 'M-46,30C-42,-50 60,-128 190,-130C400,-134 560,-50 690,0C730,-6 760,-50 796,-60C798,-20 784,6 766,22C788,40 800,70 794,98C764,76 730,50 690,46C600,120 420,196 200,204C60,206 -44,150 -46,30Z',
 'M-40,40C-56,0 -30,-60 30,-90C60,-124 120,-136 190,-132C340,-138 490,-104 610,-46C690,-10 730,20 790,30C818,16 840,-14 872,-22C876,6 866,32 850,50C866,70 876,96 866,122C842,106 820,86 780,80C700,124 600,250 470,350C380,410 230,440 130,412C40,384 -20,260 -34,130C-46,104 -40,70 -40,40Z',
 'M-62,110C-62,-30 30,-112 160,-114L560,-114C680,-104 752,40 760,120C752,220 680,384 520,394L160,394C30,384 -62,260 -62,110Z',
 'M-46,-10C-30,-90 70,-140 190,-132C250,-150 480,-124 600,-62C680,-22 730,16 790,26C822,14 846,-34 892,-52C886,-6 874,26 852,48C882,74 890,110 884,146C852,112 820,86 780,80C700,124 600,256 470,356C380,416 230,446 130,418C30,390 -40,270 -50,130C-56,84 -54,30 -46,-10Z',
 'M-50,-10C-60,-60 0,-110 60,-104C90,-146 170,-134 200,-140C250,-160 330,-128 380,-132C440,-134 540,-100 600,-62C680,-22 730,16 790,26C822,14 846,-34 892,-52C886,-6 874,26 852,48C882,74 890,110 884,146C852,112 820,86 780,80C700,124 600,256 470,356C380,416 230,446 130,418C30,390 -40,270 -50,130C-56,84 -54,30 -50,-10Z'];
const EYES=[[54,20,17],[54,20,21],[54,20,12],[36,20,13],[54,20,15],[54,20,15],[54,20,15],[54,20,16],[54,20,22],[54,20,16],[54,20,20]];
const skin=(q,p,hi,lo)=>{q.save();glow(q,14,'rgba(190,222,255,.8)');const G=q.createLinearGradient(0,-140,0,430);G.addColorStop(0,hi);G.addColorStop(.45,lo);G.addColorStop(1,'#1b4a8c');q.fillStyle=G;q.fill(p);q.restore()};
const rim=(q,p)=>{q.save();q.strokeStyle='#dcecff';for(const[w,a]of[[10,.08],[5,.16],[1.8,.75]]){q.lineWidth=w;q.globalAlpha=a;q.stroke(p)}q.restore()};
const fins=(q,g)=>{const f=g===0?'M150,360C120,430 150,520 260,600C290,560 280,450 250,372Z':g===2?'M190,380C180,430 220,470 270,480C290,450 280,410 260,380Z':'M170,372C150,430 190,490 270,520C292,480 282,420 258,372Z';skin(q,P2(f),g===0?'#a9cdf0':'#3f7dbf',g===0?'#8fbbe6':'#2f69aa');rim(q,P2(f))};
const spots=(q,n,s,x0,x1,y0,y1,r0,r1,c,a)=>{q.save();q.fillStyle=c;for(let i=0;i<n;i++){q.globalAlpha=a*(.4+hash(s+i*7)*.6);oval(q,mix(x0,x1,hash(s+i*3)),mix(y0,y1,hash(s+i*5+1)),mix(r0,r1,hash(s+i*11)),mix(r0,r1,hash(s+i*13))*.7,hash(s+i)*3);q.fill()}q.restore()};
const guest=(q,g,part=0,o={})=>{q.save();q.lineCap=q.lineJoin='round';const p=P2(BODY[g]);
 if(g===6){for(const b of[1,0]){q.save();if(b){q.translate(342,194);q.scale(-1,1)}orca(q,p,b);q.restore()}q.restore();return}
 if(g===4){const t='M-40,-6L-330,-150L-34,-30Z';sun(q,P2(t),.92,9);q.save();q.clip(P2(t));for(let i=0;i<20;i++)ln(q,`M${-38-i*15},${-40-i*7}l9,34`,3,INK,.45);q.restore()}
 if(g===8){const t='M196,-110L206,-176C210,-190 316,-190 322,-176L336,-110Z';skin(q,P2(t),'#6ea6da','#4a86c4');rim(q,P2(t));ln(q,'M262,-186V-260H236',9,'#cfe4fa');for(const a of[-60,0,60]){q.save();q.translate(770,130);q.rotate(a/57);skin(q,P2('M0,-8C30,-60 60,-60 60,-20C50,0 20,8 0,8Z'),'#cfe4fa','#9cc3e8');q.restore()}}
 if(g!==3&&g!==5&&g!==8&&!o.small)fins(q,g);
 if(g===3){for(const f of['M60,370C20,420 -60,470 -130,450C-120,400 -40,350 20,330Z','M470,370C520,430 590,450 640,420C610,380 560,350 520,330Z']){skin(q,P2(f),'#6ea6da','#3f7dbf');rim(q,P2(f))}garden(q)}
 const C=[['#5e9bd6','#3573b6'],['#79b2e6','#4384c6'],['#4c84bd','#2f669f'],['#4f8cc6','#2f6cab'],['#6aa3d8','#3f7dbd'],['#567fae','#345f92'],0,['#b5d5f2','#6fa6da'],['#5c95cb','#38719f'],['#3f78b4','#285c98'],['#4a7fb4','#2c5d95']][g];skin(q,p,C[0],C[1]);
 q.save();q.clip(p);const S=g*41+part*17;
 q.save();const L=q.createRadialGradient(170,60,20,200,120,430);L.addColorStop(0,'rgba(220,238,255,.3)');L.addColorStop(1,'rgba(220,238,255,0)');q.fillStyle=L;q.fillRect(-300,-300,1300,900);q.restore();
 const grooves=(n,y0)=>{for(let i=0;i<n;i++){const y=y0+i*20;ln(q,`M-60,${y}C20,${y+70} 120,${y+118+i*3} 420,${y+110+i*9}`,3,DEEP,.2);ln(q,`M-60,${y+4}C20,${y+74} 120,${y+122+i*3} 420,${y+114+i*9}`,1.4,'#d8eaff',.2)}};
 if(g===0){grooves(11,120);ln(q,'M-48,74C-10,92 40,80 92,62',4,DEEP,.55);for(let i=0;i<13;i++)dot(q,-24+i*17,2-Math.sin(i/12*2.4)*70+hash(i)*14,4+hash(i+4)*3,'rgba(214,234,255,.5)')}
 if(g===1){grooves(11,130);spots(q,70,S,-20,700,-120,330,5,20,'#d8eaff',.22);ln(q,'M-50,84C-10,96 50,96 100,58',4,DEEP,.5);spots(q,3,2,60,86,52,60,7,9,'#ff9c8c',.3)}
 if(g===2){for(let i=0;i<26;i++){const y=-90+i*20;ln(q,`M${120+hash(i)*60},${y}q60,${10+hash(i+3)*14} 140,2t150,${hash(i)*10}t200,6`,3,DEEP,.17)}ln(q,'M-60,150C-20,164 60,170 118,150',4.5,DEEP,.6);ln(q,'M-60,163C-20,176 50,180 110,164',2,'#d8eaff',.4);for(let i=0;i<5;i++){oval(q,-20+hash(i+S)*70,-90+i*22,9,9);q.strokeStyle='#d8eaff';q.globalAlpha=.35;q.lineWidth=2;q.stroke();q.globalAlpha=1}}
 if(g===3){for(let r=-1;r<5;r++)for(let c=-1;c<8;c++){const x=c*92+(r%2?46:0),y=r*82-20,h=P2(`M${x},${y-50}L${x+42},${y-26}V${y+24}L${x},${y+48}L${x-42},${y+24}V${y-26}Z`);q.save();q.globalAlpha=.1+hash(r*9+c)*.1;q.fillStyle='#d8eaff';q.fill(h);q.restore();ln(q,h,3.5,DEEP,.3);ln(q,`M${x-26},${y-18}V${y+16}L${x},${y+32}L${x+26},${y+16}`,1.3,'#d8eaff',.25)}}
 if(g===4){spots(q,120,S,-20,760,-130,250,4,13,DEEP,.32);ln(q,'M-48,72C-20,90 30,88 78,60',4,DEEP,.55)}
 if(g===5){spots(q,90,S,-100,440,-120,420,3,16,DEEP,.2);for(const[x,y]of[[-60,-40],[400,-40],[170,-50],[-60,180],[400,180],[60,370],[280,370]]){dot(q,x,y,9,'rgba(214,234,255,.5)');dot(q,x-2,y-2,4,'rgba(255,255,255,.5)')}ln(q,'M126,-90C140,-60 200,-60 216,-90',4,DEEP,.35)}
 if(g===7){ln(q,'M-44,66C-10,100 40,96 84,56',4,DEEP,.5);ln(q,'M78,50q8,4 10,12',3,DEEP,.4);grooves(4,230)}
 if(g===8){for(const y of[-70,140,330])for(let x=-50;x<760;x+=22)dot(q,x,y,2.6,'rgba(230,242,255,.55)');for(const x of[-10,110,340,560])ln(q,`M${x},-120V400`,2.5,DEEP,.35);ln(q,'M-70,-70H780M-70,140H780M-70,330H780',2,DEEP,.25)}
 if(g===9){q.save();q.globalAlpha=.55;q.fillStyle='#cfe4fa';q.fill(P2('M-60,150C0,230 70,330 200,440L-80,460Z'));q.restore();ln(q,'M-60,96C-20,-20 40,-36 100,40C120,80 150,150 210,190',6,DEEP,.5);ln(q,'M-60,104C-20,-10 40,-26 96,46',2,'#d8eaff',.4);for(let i=0;i<22;i++)ln(q,`M${120+i*26},${-90+hash(i)*20}q${20+hash(i)*20},120 ${-10+hash(i+2)*30},${240+hash(i)*60}`,2,'#d8eaff',.12)}
 if(g===10){spots(q,130,S,-60,760,-140,420,5,26,DEEP,.22);spots(q,80,S+3,-60,760,-140,420,3,14,'#d8eaff',.2);ln(q,'M-52,80C-10,104 50,100 100,64',5,DEEP,.6);grooves(6,200)}
 /* old scratches, different on every stretch */
 if(g!==8)for(let i=0;i<9;i++){const x=hash(S+i*3+1)*420,y=hash(S+i*5)*380,a=hash(S+i*7)*3,l=18+hash(S+i)*44;ln(q,`M${x},${y}q${Math.cos(a)*l*.5+6},${Math.sin(a)*l*.5-6} ${Math.cos(a)*l},${Math.sin(a)*l}`,1.6,'#e6f2ff',.35)}
 if(o.mark)mark(q,g,o.mark);
 q.restore();rim(q,p);
 if(g===3){const h=P2('M-66,30C-74,4 -44,-34 -2,-38C40,-42 82,-20 86,18C88,52 50,74 14,72C-10,72 -30,62 -44,58C-56,54 -64,42 -66,30Z');skin(q,h,'#7fb2e2','#4d8bc8');rim(q,h);ln(q,'M-62,36C-44,44 -20,42 -4,34',3,DEEP,.55);spots(q,9,5,-10,76,-26,60,4,9,DEEP,.2)}
 q.restore()};
const orca=(q,p,b)=>{skin(q,p,b?'#2c5f9c':'#34699f',b?'#1f4f8c':'#255790');q.save();q.clip(p);q.save();q.globalAlpha=.78;q.fillStyle='#d9eafc';q.fill(P2('M-60,70C0,96 60,108 130,150C190,190 260,170 330,200L300,260L-70,240Z'));q.fill(P2('M76,-6C110,-26 150,-18 166,2C140,16 100,18 76,-6Z'));q.restore();ln(q,'M-50,66C-10,84 30,78 72,56',3.5,DEEP,.6);for(let i=0;i<7;i++){const x=hash(i*3+b*9)*330,y=-60+hash(i*5+b)*220;ln(q,`M${x},${y}q14,-8 ${26+hash(i)*20},2`,1.5,'#e6f2ff',.35)}q.restore();rim(q,p);const f=P2('M300,-122C320,-190 350,-226 384,-236C380,-190 384,-150 400,-112Z');if(!b){skin(q,f,'#34699f','#34699f');rim(q,f)}};
const garden=q=>{for(let i=0;i<26;i++){const t=i/25,x=20+t*470,y=-126+Math.pow((x-215)/250,2)*100+6,h=16+hash(i)*34,k=i%4;q.save();q.translate(x,y);q.rotate((x-215)/620);if(k===0){ln(q,`M0,0V${-h}`,2.5,PALE,.9);for(let j=0;j<5;j++)dot(q,Math.cos(j*1.26)*6,-h+Math.sin(j*1.26)*6,4.4,'rgba(237,246,255,.85)');dot(q,0,-h,3.4,RED)}else if(k===1){ln(q,`M0,0V${-h-14}`,3,PALE,.9);for(let j=0;j<4;j++)oval(q,0,-h-20+j*11,7+j*4,9),q.fillStyle='rgba(237,246,255,.62)',q.fill()}else if(k===2)for(let j=-2;j<3;j++)ln(q,`M0,0q${j*3},${-h*.6} ${j*8},${-h}`,2,PALE,.7);else{ln(q,'M-9,0V-15M0,0V-17M9,0V-15M-13,-9H13',2.6,PALE,.9)}q.restore()}};

/* ---- what is under it all: one picture for each guest, a quarter more of it every time */
const script=(q,t,x,y,s,a=0)=>{q.save();q.translate(x,y);q.rotate(a);q.font=`italic 600 ${s}px "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif`;q.textAlign='center';q.fillStyle='#f4faff';q.fillText(t,0,0);q.restore()};
const mark=(q,g,n)=>{q.save();q.translate(170,156);q.scale(.92,.92);q.translate(-170,-180);q.globalAlpha=.92;glow(q,6);q.strokeStyle='#f4faff';q.fillStyle='#f4faff';q.lineWidth=3.4;const s=(k,d)=>{if(n>k)q.stroke(P2(d))};
 if(g===0){s(0,'M50,250C100,230 220,230 300,252');s(1,'M60,252C80,300 260,300 288,254M100,232V190H220V232');s(2,'M130,190V150H160V190M180,190V160H206V190M146,150C140,130 160,124 152,104');if(n>3)script(q,'AGNES',178,284,38)}
 if(g===1){for(let i=0;i<n*3;i++){const y=320-i*24;q.stroke(P2(`M90,${y}H${180+i%3*16}`));script(q,['3','','3½','','4','','4!'][i%7]||'',235,y+8,22)}s(0,'M90,330V30')}
 if(g===2){s(0,'M130,80V290M210,80V290M60,150H280M60,220H280');s(1,'M78,96L114,134M114,96L78,134M232,238L268,276M268,238L232,276');if(n>2){for(const[x,y]of[[170,186],[96,254]]){oval(q,x,y,20,20);q.stroke()}}s(3,'M150,96L190,136M190,96L150,136')}
 if(g===3){s(0,'M70,290V170M110,290V170M230,290V170M270,290V170M60,200H120M220,200H280M60,262H120M220,262H280');s(1,'M120,290V150C120,110 220,110 220,150V290');s(2,'M120,180H220M120,270H220M140,290V132M160,290V122M180,290V122M200,290V132');if(n>3){dot(q,208,226,6);script(q,'please close',170,330,24)}}
 if(g===4){s(0,'M170,300C80,230 50,170 80,120C104,84 156,96 170,140');s(1,'M170,300C260,230 290,170 260,120C236,84 184,96 170,140');if(n>2)script(q,'P',130,206,54,-.1);if(n>3){script(q,'&',170,214,30);script(q,'M',212,206,54,.1)}}
 if(g===5){if(n>0){oval(q,170,190,110,110);q.stroke()}if(n>1){oval(q,170,190,94,94);q.stroke()}if(n>2)script(q,'IRON WORKS',170,146,22);if(n>3)script(q,'No. 4',170,214,58)}
 if(g===6){s(0,'M166,160C100,110 80,70 104,44C130,20 160,40 166,70');s(1,'M166,70L152,92L172,112L156,134L166,160');s(2,'M178,196L192,218L174,240L190,262L178,290');s(3,'M178,196C190,180 220,190 226,216C232,250 210,270 178,290')}
 if(g===7){s(0,'M50,110H290V270H50Z');s(1,'M50,110L170,200L290,110M246,122H278V158H246Z');if(n>2){script(q,'To the Rock,',150,236,24);script(q,'Quiet Bay',156,260,20)}if(n>3)script(q,'are you awake?',170,312,26,-.04)}
 if(g===8){const w='WHALE';q.font='700 64px "Trebuchet MS",sans-serif';for(let i=0;i<5;i++)if(n>i*.8){q.save();q.translate(52+i*54,214+Math.sin(i*2)*8);q.rotate((hash(i)-.5)*.3);q.fillText(w[i],0,0);q.restore()}}
 if(g===9){s(0,'M40,90C70,60 90,110 120,84C140,60 160,70 170,50M300,60C280,110 310,130 290,170C270,220 300,250 270,300');s(1,'M50,300C70,270 40,230 60,190C70,160 44,140 40,90M50,300C110,330 200,300 270,300');s(2,'M84,250l8,8M100,230l8,8M230,110l8,8M246,130l8,8M212,250V280M200,268C204,284 220,284 224,268');if(n>3){script(q,'Quiet Bay, 1815',170,346,20);q.lineWidth=2;q.setLineDash([3,7]);oval(q,164,180,38,30);q.stroke();q.setLineDash([]);script(q,'nothing here',164,186,14)}}
 q.restore()};

/* ---- faces */
const eye=(q,g,mood,lx,ly,blink,t)=>{const r=EYES[g][2];q.save();q.lineCap='round';
 if(g===8){dot(q,0,0,r+7,'#dcecff');dot(q,0,0,r+2,DEEP)}
 if(blink>.85||mood==='bliss'){q.strokeStyle=PALE;q.lineWidth=3;q.beginPath();q.arc(0,mood==='bliss'?r*.45:-r*.3,r*.95,mood==='bliss'?3.5:.45,mood==='bliss'?5.92:2.7);q.stroke();ln(q,`M${-r-7},${-r*.2}q-5,2 -8,7`,2,PALE,.5);q.restore();return}
 const wide=mood==='oh'?1.12:1;q.save();oval(q,0,0,r*1.12*wide,r*.92*wide);q.fillStyle='#f6fbff';glow(q,0);q.fill();q.clip();dot(q,lx*r*.32,ly*r*.26,r*.68,DEEP);dot(q,lx*r*.32,ly*r*.26,r*.5,'#143f82');dot(q,lx*r*.36,ly*r*.3,r*.3,'#041230');dot(q,lx*r*.32-r*.2,ly*r*.26-r*.24,r*.19,'#fff');dot(q,lx*r*.32+r*.2,ly*r*.26+r*.2,r*.09,'#fff');
 const lid=mood==='doze'?.92:mood==='calm'?.42:mood==='huh'?.5:.12,L=-r+Math.max(lid,blink)*r*1.5;q.fillStyle=g===7?'#9cc6ec':g===6?'#28598f':g===5?'#466f9e':'#4a87c4';q.beginPath();q.moveTo(-r*1.6,-r*1.6);q.lineTo(r*1.6,-r*1.6);q.lineTo(r*1.6,L+(mood==='huh'?-r*.3:0));q.quadraticCurveTo(0,L-r*.2,-r*1.6,L+(mood==='huh'?r*.35:r*.1));q.fill();q.restore();
 q.strokeStyle=DEEP;q.globalAlpha=.6;q.lineWidth=2.2;oval(q,0,0,r*1.12*wide,r*.92*wide);q.stroke();q.globalAlpha=.55;ln(q,`M${-r*1.3},${-r*(mood==='oh'?1.55:1.15)}Q0,${-r*(mood==='oh'?2.1:1.6)} ${r*1.4},${-r*(mood==='huh'?.8:1.1)}`,2.4,PALE);if(mood==='huh')ln(q,`M${-r},${r*1.25}q${r},${r*.35} ${r*1.9},0`,2,PALE,.6);q.restore()};

/* ---- the things. Still parts are drawn once and kept; what moves is drawn on top */
const wedge=(q,n,r0,r1,s,f)=>{for(let i=0;i<n;i++){const a=i/n*TAU+s,b=a+TAU/n*.92,R=r1*(.9+hash(s*9+i)*.16);q.beginPath();q.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);q.lineTo(Math.cos(a)*R*.96,Math.sin(a)*R*.96);q.quadraticCurveTo(Math.cos((a+b)/2)*R*1.12,Math.sin((a+b)/2)*R*1.12,Math.cos(b)*R*.96,Math.sin(b)*R*.96);q.lineTo(Math.cos(b)*r0,Math.sin(b)*r0);q.closePath();f(i,(a+b)/2,R)}};
const ART={
 barn(q,v){const r=19;q.save();glow(q,8);wedge(q,6+v%2,8,r,v,(i,a,R)=>{const G=q.createRadialGradient(0,0,6,0,0,r);G.addColorStop(0,'rgba(170,205,240,.95)');G.addColorStop(.5,'rgba(222,238,255,.96)');G.addColorStop(1,'rgba(255,255,255,.98)');q.fillStyle=G;q.fill()});q.restore();wedge(q,6+v%2,8,r,v,(i,a,R)=>{for(let j=-2;j<3;j++){const b=a+j*.13;ln(q,`M${Math.cos(b)*9},${Math.sin(b)*9}L${Math.cos(b)*R*.93},${Math.sin(b)*R*.93}`,.9,INK,.4)}});dot(q,0,0,8.6,DEEP);q.strokeStyle='#fff';q.lineWidth=1.6;q.beginPath();for(let i=0;i<=12;i++){const a=i/12*TAU+v,R=i%2?7.4:9.4;q.lineTo(Math.cos(a)*R,Math.sin(a)*R)}q.stroke()},
 crown(q,v){const r=28;q.save();glow(q,10);wedge(q,9,11,r,v,()=>{q.fillStyle='rgba(236,246,255,.97)';q.fill()});q.restore();wedge(q,9,11,r,v,(i,a,R)=>{for(let j=-3;j<4;j++){const b=a+j*.08;ln(q,`M${Math.cos(b)*13},${Math.sin(b)*13}L${Math.cos(b)*R*.95},${Math.sin(b)*R*.95}`,1,INK,.42)}});q.save();glow(q,4);wedge(q,7,9,17,v+.5,()=>{q.fillStyle='rgba(255,255,255,.95)';q.fill();q.strokeStyle=INK;q.lineWidth=1;q.stroke()});q.restore();dot(q,0,0,10,DEEP);dot(q,-4,-1,2.2,PALE);dot(q,4,-1,2.2,PALE);ln(q,'M-4,4q4,-2 8,0',1.4,PALE)},
 limp(q,v){const p=new Path2D();for(let i=0;i<=40;i++){const a=i/40*TAU,R=18.5+Math.sin(i*2.2)*1.3+Math.cos(a)*1.5;p.lineTo(Math.cos(a)*R,Math.sin(a)*R*.94)}p.closePath();sun(q,p,.9,8);for(let i=0;i<20;i++){const a=i/20*TAU+v;ln(q,`M3,-3L${Math.cos(a)*17},${Math.sin(a)*16}`,i%2?1.8:.8,INK,.38)}for(const r of[13,8.5,4.5]){q.save();q.globalAlpha=.5;q.strokeStyle=INK;q.lineWidth=1.3;oval(q,3*(1-r/18),-3*(1-r/18),r,r*.92);q.stroke();q.restore()}dot(q,3,-3,2.6,'#fff')},
 cork(q,v){const p=P2('M-12,-15C-12,-20 12,-20 12,-15L10,15C10,19 -10,19 -10,15Z');sun(q,p,.88,7);for(let i=0;i<22;i++)dot(q,-9+hash(i+v)*18,-13+hash(i*3+v)*27,.8+hash(i*5)*1.4,'rgba(15,58,120,.5)');oval(q,0,-15.5,11.5,3.8);q.fillStyle='#fff';q.fill();ln(q,'M-5,-16q5,-2 10,0',1.2,INK,.6)},
 star(q,v){const p=new Path2D();for(let i=0;i<5;i++){const a=i/5*TAU-1.57,b=a+TAU/10,x=Math.cos(a)*25,y=Math.sin(a)*25,c=a+TAU/5;p[i?'lineTo':'moveTo'](Math.cos(a-.17)*21,Math.sin(a-.17)*21);p.quadraticCurveTo(x*1.06,y*1.06,Math.cos(a+.17)*21,Math.sin(a+.17)*21);p.quadraticCurveTo(Math.cos(b)*7.5,Math.sin(b)*7.5,Math.cos(c-.17)*21,Math.sin(c-.17)*21)}p.closePath();sun(q,p,.86,8);for(let i=0;i<5;i++){const a=i/5*TAU-1.57;for(let j=1;j<6;j++)dot(q,Math.cos(a)*j*4,Math.sin(a)*j*4,1.7-j*.15,INK)}dot(q,-3.5,-1,1.8,DEEP);dot(q,3.5,-1,1.8,DEEP);ln(q,'M-3,4q3,2 6,0',1.3,DEEP)},
 muss(q,v,n){const p=P2('M0,14C-9,8 -11,-8 0,-17C11,-8 9,8 0,14Z');sun(q,p,.7,6);for(let i=1;i<5;i++)ln(q,`M0,14C${-9+i*1.6},8 ${-11+i*2},${-8+i*4} 0,${-17+i*5}C${11-i*2},${-8+i*4} ${9-i*1.6},8 0,14`,1,INK,.5);ln(q,'M0,14C-3,4 -3,-8 0,-17',1.5,'#fff')},
 cup(q,v){q.save();glow(q,8);oval(q,0,0,21,21);q.fillStyle='rgba(226,240,255,.6)';q.fill();q.restore();for(const r of[21,16,9]){q.strokeStyle=r===21?'#fff':INK;q.globalAlpha=r===21?1:.5;q.lineWidth=r===21?2.4:1.6;oval(q,0,0,r,r);q.stroke()}q.globalAlpha=1;dot(q,0,0,5,'#fff');ln(q,'M-15,-7C-12,-14 -6,-17 0,-17',3,'#fff',.9)},
 bott(q,v){q.rotate(-1.05);const p=P2('M-7,-26H7V-15C13,-10 13,-4 13,2V22C13,27 -13,27 -13,22V2C-13,-4 -13,-10 -7,-15Z');sun(q,p,.5,8);q.save();q.fillStyle='rgba(255,255,255,.95)';q.fillRect(-6,-2,12,22);q.restore();for(let i=0;i<4;i++)ln(q,`M-4,${3+i*4.5}h${8-i%2*3}`,1,INK,.7);ln(q,'M-6,-2h12M-6,20h12',1.4,INK,.5);ln(q,'M-10,0V20',2.4,'#fff',.9);q.fillStyle='#cfe2f6';q.fillRect(-6,-31,12,8)},
 oyst(q,v){const p=P2('M-22,4C-24,-12 -8,-22 6,-21C20,-19 26,-6 22,5C16,20 -2,23 -12,19C-18,16 -21,11 -22,4Z');sun(q,p,.88,8);for(let i=1;i<5;i++){q.save();q.scale(1-i*.17,1-i*.17);q.translate(i*1.2,i*2.4);ln(q,p,1.6,INK,.4);q.restore()}},
 bell(q,v){const p=P2('M-5,-19C-5,-24 5,-24 5,-19C14,-15 13,-2 15,8C16,13 20,15 20,18H-20C-20,15 -16,13 -15,8C-13,-2 -14,-15 -5,-19Z');sun(q,p,.86,8);ln(q,'M-14.5,9H14.5M-12,-8H12',1.5,INK,.5);ln(q,'M-8,-12C-9,-4 -10,4 -11,8',2.6,'#fff',1);q.fillStyle=INK;q.globalAlpha=.65;q.font='700 7px Georgia,serif';q.textAlign='center';q.fillText('1838',0,3)},
 crab(q,v){sun(q,P2('M-15,2C-15,-9 15,-9 15,2C15,11 -15,11 -15,2Z'),.92,8);dot(q,-5,4,1.2,INK);dot(q,5,4,1.2,INK);ln(q,'M-4,7q4,2 8,0',1.2,INK)}
};
const SPR=new Map();let SS=2;
const spr=(k,v)=>{const key=k+v;let c=SPR.get(key);if(!c){const m=mk(84,84,SS*Z);m[1].translate(42,42);ART[k](m[1],v);c=m[0];SPR.set(key,c)}return c};
const put=(q,k,v)=>q.drawImage(spr(k,v),-42,-42,84,84);
const HALO={};const halo=(q,x,y,r,a,c='red')=>{let h=HALO[c];if(!h){const m=mk(64,64,1),G=m[1].createRadialGradient(32,32,2,32,32,32),v=c==='red'?'255,106,85':'226,241,255';G.addColorStop(0,`rgba(${v},.95)`);G.addColorStop(.45,`rgba(${v},.5)`);G.addColorStop(1,`rgba(${v},0)`);m[1].fillStyle=G;m[1].fillRect(0,0,64,64);h=HALO[c]=m[0]}q.save();q.globalAlpha*=a;q.drawImage(h,x-r,y-r,r*2,r*2);q.restore()};
/* feathers of something alive that wants attention */
const feathers=(q,r,e,t,n=7)=>{if(e<=0)return;q.save();q.lineCap='round';for(let i=0;i<n;i++){const a=-1.57+(i-(n-1)/2)*.36+Math.sin(t*3+i)*.09,l=r*e*(1-Math.abs(i-(n-1)/2)*.07);q.strokeStyle=RED;q.lineWidth=2.3;q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(Math.cos(a)*l*.6,Math.sin(a)*l*.6-2,Math.cos(a-.22)*l,Math.sin(a-.22)*l);q.stroke()}q.restore()};
const along=(o,s)=>[o.x+Math.cos(o.a)*o.L*s-Math.sin(o.a)*Math.sin(s*2.2+o.s%6)*7,o.y+Math.sin(o.a)*o.L*s+Math.cos(o.a)*Math.sin(s*2.2+o.s%6)*7];
/* a strip that peels from one end and folds over itself */
const strip=(q,o,f,n)=>{const d=o.d||1,p=o.p,P=[];for(let i=0;i<=n;i++){let s=-1+2*i/n;const t=d>0?(s+1)/2:(1-s)/2;let lift=0;if(t<p){const e=p-t;s=d>0?-1+2*(p+e*.9):1-2*(p+e*.9);lift=Math.sin(Math.min(1,e*2.4)*1.57)*(20+e*16)}const[x,y]=along(o,s);P.push([x,y-lift,t<p,t])}f(P)};
const thing=(q,o,S,t)=>{const D=SORT[o.k],lit=o.lit>0,h=S.hand&&S.hand.i===o.id?S.hand:null,v=o.s%3,e=easy(S,o);
 const fade=lit&&S.way!=='sleep'&&S.tool!=='glass'?clamp(o.lit/2.5,.35,1):1,beat=lit?1+Math.sin(t*7+o.id)*.035:1;
 q.save();
 if(o.L&&o.k!=='label'&&o.k!=='net'){if(lit)for(let i=-2;i<3;i++){const[x,y]=along(o,i/2.3);halo(q,x,y,32,.6*fade)}}
 else if(lit)halo(q,o.x,o.y,D.r*2.1,.85*fade);
 if(o.k==='weed'){const wob=lit?1.6:0;strip(q,o,P=>{q.save();for(const back of[0,1]){const A=P.filter(p=>back?p[2]:!p[2]);if(A.length<2)continue;if(back){q.save();q.translate(3,9);q.globalAlpha=.3;line(q,A,11,DEEP);q.restore()}
    for(let i=1;i<A.length;i++){const[x,y,,T]=A[i],a=Math.atan2(y-A[i-1][1],x-A[i-1][0]),z=(11+hash(o.s+i)*8)*(T<.06||T>.94?.6:1);if(i%2===0)for(const m of[-1,1]){const b=a+m*(1.05+Math.sin(t*2+i)*.1*(1+wob));q.save();q.translate(x,y);q.rotate(b);q.globalAlpha=back?.95:.8;q.fillStyle=lit&&i%4===0?'#ffb3a6':PALE;q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(z*.6,-5,z*1.5,0);q.quadraticCurveTo(z*.6,5,0,0);q.fill();q.restore()}else if(i%5===0){q.globalAlpha=.95;dot(q,x+(i%2?5:-5),y+4,3.6,lit?RED:'#fff')}}
    q.globalAlpha=.95;line(q,A,back?7.5:6.5,PALE);q.globalAlpha=.4;line(q,A,1.4,INK)}q.restore()},22)}
 else if(o.k==='rope'){const n=KNOTS(o),sg=o.s%2?-1:1,A=[];for(let i=0;i<=20;i++)A.push(along({...o,L:o.L},-1+i/10));q.globalAlpha=.3;q.save();q.translate(2,5);line(q,A,9,DEEP);q.restore();q.globalAlpha=1;line(q,A,8.5,PALE);q.save();q.globalAlpha=.6;for(let i=0;i<40;i++){const[x,y]=along(o,-.98+i*.05),a=o.a+.9;line(q,[[x-Math.cos(a)*3.6,y-Math.sin(a)*3.6],[x+Math.cos(a)*3.6,y+Math.sin(a)*3.6]],1.4,INK)}q.restore();
  for(let i=0;i<n;i++){const[x,y]=knotAt(o,i),next=i===o.p;q.save();q.translate(x,y);if(i<o.p){ln(q,`M${-7*sg},-5q${4*sg},14 ${10*sg},9`,4,PALE,.8);q.restore();continue}if(next){const w=Math.sin(t*5)*3;ln(q,`M0,0C${12*sg},-10 ${14*sg},${-22+w} ${24*sg},${-20+w}`,4,RED);dot(q,24*sg,-20+w,3.5,RED)}q.save();glow(q,5);dot(q,0,0,11.5,PALE);q.restore();q.rotate(o.a);ln(q,'M-8,-6C0,-12 8,-2 7,6M-9,2C-4,10 6,10 9,-2M-5,-9L6,9',1.7,INK,.65);q.restore()}
  if(o.p===0||1){const[x,y]=along(o,sg>0?-1:1);dot(q,x,y,4,'#fff')}}
 else if(o.k==='net'){const Y=26;ln(q,`M${o.x-o.L-6},${o.y-Y}H${o.x+o.L+6}M${o.x-o.L-6},${o.y+Y}H${o.x+o.L+6}`,4,PALE);for(let i=0;i<5;i++){const x=strAt(o,i),cut=o.p>>i&1,b=cut?0:(o.tw&&o.tw[i]?o.tw[i]:0);if(cut){ln(q,`M${x},${o.y-Y}q${6+Math.sin(t*2+i)*3},10 -2,17M${x},${o.y+Y}q5,-5 0,-11`,2,PALE,.7)}else{ln(q,`M${x},${o.y-Y}Q${x+b+(lit?Math.sin(t*20+i)*1.6:0)},${o.y} ${x},${o.y+Y}`,3,lit?'#ffc0b5':'#fff');dot(q,x,o.y-Y,3.4,RED);dot(q,x,o.y+Y,3.4,PALE)}}for(let i=0;i<2;i++){dot(q,o.x+(i?1:-1)*(o.L+7),o.y-Y,5.5,'#fff');dot(q,o.x+(i?1:-1)*(o.L+7),o.y+Y,5.5,'#fff')}}
 else if(o.k==='label'){const w=o.L,d=o.d||1,p=o.p;q.translate(o.x,o.y);q.rotate(o.a);q.save();q.beginPath();const cut=d>0?-w+2*w*p:-w,cut2=d>0?w:w-2*w*p;q.rect(cut,-22,cut2-cut,44);q.clip();q.save();glow(q,5);q.fillStyle='rgba(240,248,255,.93)';q.fillRect(-w,-20,2*w,40);q.restore();q.strokeStyle=INK;q.lineWidth=1.3;q.globalAlpha=.7;q.strokeRect(-w+4,-16,2*w-8,32);q.globalAlpha=.85;q.fillStyle=INK;q.font='italic 700 11px Georgia,serif';q.textAlign='center';q.fillText(['BY SEA','FRAGILE','WET','EXPRESS'][o.s%4],0,-2);ln(q,`M${-w+12},7h${2*w-24}`,1.4,INK,.6);q.restore();const cx=d>0?-w+2*w*p:w-2*w*p,cw=Math.max(5,Math.min(w,w*p*1.7));q.save();q.fillStyle='#fff';q.globalAlpha=.95;q.beginPath();q.moveTo(cx,-20);q.quadraticCurveTo(cx+d*cw*.5,-28-p*10,cx+d*cw,-24-p*8);q.lineTo(cx+d*cw,16-p*8);q.quadraticCurveTo(cx+d*cw*.5,12,cx,20);q.fill();q.globalAlpha=.3;q.strokeStyle=INK;q.lineWidth=1.2;q.stroke();if(lit||p>0){q.globalAlpha=.9;dot(q,cx+d*cw*.8,-14-p*6,3,RED)}q.restore()}
 else{let x=o.x,y=o.y,s=beat,r=0;if(o.shake>0){x+=Math.sin(t*60)*3*o.shake}
  if(o.k==='crab'){[x,y]=crabAt(S,o)}
  if(h&&h.h!==undefined&&o.k!=='cork'){const[a,b]=span(S,o),f=clamp(h.h/a,0,1);s*=1+f*.2;if(h.rdy){x+=Math.sin(t*75)*2.2;y+=Math.cos(t*63)*1.6}else x+=Math.sin(t*50)*f*.7}
  q.translate(x,y);q.scale(Z,Z);
  if(o.k==='barn'||o.k==='crown'){q.save();q.globalAlpha=.35;oval(q,3,6,D.r*.78,D.r*.7);q.fillStyle=DEEP;q.fill();q.restore();q.scale(s,s);const f=h?h.rdy?1.25:clamp(h.h*1.6,0,.8):lit?.85:.32;if(o.k==='crown'){q.save();q.rotate(o.p*.35);put(q,'crown',v);q.restore();for(let i=0;i<o.p;i++)ln(q,i?'M8,-8L14,-16L12,-22L20,-28':'M-9,4L-17,8L-18,15L-27,18',2.6,DEEP);if(lit||h)feathers(q,20,f,t,5)}else{put(q,'barn',v);feathers(q,17,f,t)}}
  else if(o.k==='limp'){const u=upNow(S,o)?1:0;o.u=mix(o.u||0,u,.25);if(o.u>.05){q.save();q.globalAlpha=.4*o.u;oval(q,3,9*o.u,19,17);q.fillStyle=DEEP;q.fill();q.restore();q.save();q.globalAlpha=o.u;for(let i=0;i<12;i++){const a=i/12*TAU+Math.sin(t*4+i)*.05;dot(q,Math.cos(a)*18.5,Math.sin(a)*17+2,3.2,RED)}q.restore()}q.translate(0,-5*o.u);q.scale(s*(1+o.u*.06),s*(1+o.u*.06)*(o.shut>S.t?.88:1));put(q,'limp',v)}
  else if(o.k==='oyst'){const u=upNow(S,o)?1:0;o.u=mix(o.u||0,u,.2);q.save();q.scale(s,s);put(q,'oyst',v);if(o.u>.04){oval(q,1,4,17,13*o.u);q.fillStyle=DEEP;q.fill();oval(q,1,6,14,9*o.u);q.fillStyle=RED;q.globalAlpha=.8;q.fill();q.globalAlpha=1;dot(q,1,4,6*o.u,'#fff')}q.translate(0,-13*o.u);q.scale(1,1-.45*o.u);q.save();q.beginPath();q.rect(-42,-42,84,o.u>.04?48:84);q.clip();put(q,'oyst',v);q.restore();q.restore()}
  else if(o.k==='cork'){const f=h?clamp(h.h/(e?.42:.95),0,1):(o.back||0);o.back=h?f:(o.back||0)*.85;oval(q,0,14,14,6);q.fillStyle=DEEP;q.globalAlpha=.75;q.fill();q.globalAlpha=1;q.save();q.beginPath();q.rect(-40,-80,80,94+Math.min(1,1)*2);q.clip();q.rotate(Math.sin(t*26)*.09*f);q.translate(0,8-f*17);q.scale((1-f*.12)*beat,(1+f*.16)*beat);put(q,'cork',v);q.restore();if(f>.05)ln(q,`M-15,12q-4,-3 -3,-7M15,12q4,-3 3,-7`,2,RED,f)}
  else if(o.k==='star'){q.rotate((o.rot||0)+v);q.scale(s*(1+o.p*.12),s*(1+o.p*.12));put(q,'star',v);const n=Math.floor(o.p*5+.01);for(let i=0;i<5;i++){const a=i/5*TAU-1.57;if(i<n||lit)dot(q,Math.cos(a)*22,Math.sin(a)*22,3.4,RED)}if(!o.p&&!h){q.rotate(-(o.rot||0)-v)}}
  else if(o.k==='muss'){q.scale(s,s);for(let i=0;i<3;i++){if(i<o.p)continue;q.save();const a=-.85+i*.85;q.rotate(a);q.translate(0,-6);if(lit||i===o.p)q.rotate(Math.sin(t*6+i)*.07);put(q,'muss',v);if(i===o.p)ln(q,'M-2.6,-9L2.6,9',2.4,RED);q.restore()}dot(q,0,8,5,PALE)}
  else if(o.k==='cup'){const n=[0,1,2,3].filter(i=>o.p>>i&1).length;q.save();q.scale(s*(1+n*.03),s*(1+n*.03));put(q,'cup',v);q.restore();for(let i=0;i<4;i++){const[lx,ly]=lugAt(o,i),on=o.p>>i&1,nb=!o.p||(o.p>>((i+1)%4)&1)||(o.p>>((i+3)%4)&1);q.save();q.translate((lx-o.x)/Z,(ly-o.y)/Z);q.rotate(Math.atan2(ly-o.y,lx-o.x));if(on){ln(q,'M-6,0C-2,-10 4,-12 6,-6',4,RED)}else{const w=nb?Math.sin(t*6)*1.4:0;sun(q,P2('M-6,-7H5C10,-7 10,7 5,7H-6Z'),.95,4);if(nb)dot(q,2+w,0,3.2,RED)}q.restore()}}
  else if(o.k==='bott'){q.rotate((o.rot||0));q.scale(s,s);put(q,'bott',v);const n=o.p;for(let i=0;i<n;i++)dot(q,-14+i*9,22,2.6,RED);if(!n&&!h){ln(q,'M-20,20q-7,-5 -7,-12M20,20q7,-5 7,-12',2,RED,.8)}}
  else if(o.k==='bell'){const w=swing(S,o);ln(q,'M-14,-25H14',5,PALE);q.translate(0,-22);q.rotate(w*.5);q.translate(0,22);q.scale(s,s);dot(q,-w*7,20,5,Math.abs(w)>.42||!o.p||lit?RED:PALE);put(q,'bell',v);for(let i=0;i<o.p;i++)dot(q,-5+i*10,12,2.4,RED)}
  else if(o.k==='crab'){const j=lit?Math.sin(t*12)*3:Math.sin(t*5)*1.2;q.translate(0,lit?-Math.abs(j):0);q.scale(s,s);for(const m of[-1,1]){for(let i=0;i<3;i++)ln(q,`M${m*11},${3+i*2}q${m*8},${-3+i*3} ${m*12},${4+i*4+Math.sin(t*9+i+m)*1.4}`,2.4,PALE);ln(q,`M${m*12},-2q${m*8},-4 ${m*8},${-11+j}`,3.4,PALE);q.save();q.translate(m*20,-15+j);q.scale(m,1);q.fillStyle=RED;q.fill(P2('M-5,4C-8,-6 2,-12 6,-6L0,-3L7,-1C6,6 -2,7 -5,4Z'));q.restore();ln(q,`M${m*5},-5V-12`,2,PALE);dot(q,m*5,-13,3.2,'#fff');dot(q,m*5,-13,1.5,DEEP)}put(q,'crab',v)}
  else if(o.k==='lodg'){q.scale(s,s);lodger(q,S.g%10,t)}
 }
 q.restore();
 if(h&&h.h!==undefined&&o.k!=='cork'){const[a]=span(S,o),f=clamp(h.h/a,0,1);q.save();q.strokeStyle=h.rdy?RED:'#fff';q.lineWidth=h.rdy?4.5:3;q.globalAlpha=.95;q.beginPath();q.arc(o.x,o.y,D.r+11+(h.rdy?Math.sin(t*20)*1.6:0),-1.57,-1.57+TAU*f);q.stroke();q.restore()}};
const flowerAt=(q,f,t,on)=>{q.save();q.translate(f.x,f.y);q.rotate(Math.sin(t*1.4+f.v)*.08);ln(q,'M0,14C-2,6 0,2 0,-3',3,PALE,.9);ln(q,'M0,10q-8,-1 -10,-7M0,8q8,0 10,-6',2.4,PALE,.8);const n=6+f.v%3,r=7+on*3;for(let i=0;i<n;i++){const a=i/n*TAU+f.v;oval(q,Math.cos(a)*r,-7+Math.sin(a)*r,5.2,3.4,a);q.fillStyle=on>.05?'#fff':'rgba(237,246,255,.8)';q.fill()}dot(q,0,-7,4,on>.05?RED:INK);q.restore()};
/* ten who need a new place. About 20 high, standing on 0,14 */
const lodger=(q,i,t)=>{const w=Math.sin(t*2.4+i),R=RED;q.save();q.lineCap='round';const eyes=(x,y,d=4)=>{dot(q,x-d,y,2.6,'#fff');dot(q,x+d,y,2.6,'#fff');dot(q,x-d,y,1.3,DEEP);dot(q,x+d,y,1.3,DEEP)};
 if(i===0){for(let j=0;j<9;j++){const a=-1.57+(j-4)*.3;ln(q,`M${(j-4)*1.6},2Q${Math.cos(a)*9},${-4+Math.sin(a)*9} ${Math.cos(a+w*.12)*17},${Math.sin(a+w*.12)*17}`,3.4,R)}sun(q,P2('M-9,14L-8,1H8L9,14Z'),.95,4);eyes(0,7,3.5)}
 if(i===1){sun(q,P2('M-4,10C-18,8 -16,-14 0,-14C14,-14 16,2 6,8Z'),.95,5);ln(q,'M0,6C-10,4 -9,-8 0,-8C8,-8 8,1 2,2',1.6,INK,.6);for(let j=0;j<3;j++)ln(q,`M${4+j*4},9l${3+j*2},6`,2.4,R);dot(q,11,5,5,R);eyes(12,-1,3)}
 if(i===2){ln(q,'M-14,14H16',6,R);ln(q,`M14,12C18,6 16,2 ${18+w},-3M10,12C12,6 10,2 ${10+w},-2`,2.4,R);oval(q,-2,2,12,12);q.fillStyle=PALE;q.fill();ln(q,'M-2,2C2,-2 6,4 1,8C-6,11 -12,3 -6,-4C0,-9 9,-5 8,4',1.8,INK,.6);dot(q,18+w,-4,2,'#fff');dot(q,10+w,-3,2,'#fff')}
 if(i===3){ln(q,'M2,-10C-10,-4 8,2 0,9C-4,13 -8,10 -5,7',6.5,PALE);dot(q,3,-12,6,PALE);ln(q,'M6,-11L15,-8',4,PALE);ln(q,'M-3,-17l3,3M2,-20v4M7,-18l-2,3M-4,-3l-6,-3l1,8',2.4,R);dot(q,5,-13,1.5,DEEP)}
 if(i===4){for(let j=0;j<6;j++)ln(q,`M${-7+j*2.8},4q${(j-2.5)*3},8 ${(j-2.5)*5+w},10`,3.4,R);oval(q,0,-4,11,12);q.fillStyle=R;q.fill();eyes(0,-1,4);ln(q,'M-14,12v-6M14,12v-6',2.5,PALE)}
 if(i===5){sun(q,P2('M-18,14C-14,2 10,-2 18,8L18,14Z'),.95,4);for(let j=0;j<6;j++)ln(q,`M${-10+j*4.5},${6-j*.6}q${w},-6 ${-2+w},-12`,3,R);ln(q,'M15,8q1,-6 4,-9',2.2,PALE);dot(q,14,10,1.3,DEEP)}
 if(i===6){for(let j=0;j<17;j++){const a=j/17*TAU;ln(q,`M0,2L${Math.cos(a)*(16+w)},${2+Math.sin(a)*(14+w)}`,2,PALE)}dot(q,0,2,9,R);eyes(0,1,3.4)}
 if(i===7){sun(q,P2('M-13,12L-2,-9H3L13,12Z'),.95,4);ln(q,'M0,-6L-7,10M1,-6V10M3,-6L8,10',1.4,INK,.5);q.fillStyle=R;q.fillRect(11,3,10,9);ln(q,'M13,3q3,-5 6,0',1.8,R);eyes(0,5,3.4)}
 if(i===8){halo(q,14,-14,12,.8,'pale');sun(q,P2('M-14,2C-10,-10 8,-8 12,2C8,12 -8,12 -14,2L-21,8V-5Z'),.95,4);ln(q,'M4,-6C4,-16 10,-18 14,-14',1.8,PALE);dot(q,14,-14,3.2,R);dot(q,6,0,2,DEEP);ln(q,'M5,5q3,1 5,-1',1.3,DEEP)}
 if(i===9){q.scale(.8,.8);put(q,'barn',1);ln(q,'M-7,10q7,9 14,0',4,'#fff');dot(q,-4,-1,2.4,PALE);dot(q,4,-1,2.4,PALE);ln(q,'M-14,-14L0,-24L14,-14Z',3,R)}
 q.restore()};
const SHR=[[0,'dot'],[1,'col'],[2,'mim']];
const shrimp=(q,i,t,act=0)=>{const w=Math.sin(t*3+i*2);q.save();q.lineCap='round';if(act)q.translate(0,-Math.abs(Math.sin(t*9))*5);ln(q,'M-9,6C-12,-4 -2,-10 6,-7',7,PALE);ln(q,'M-9,6l-6,5M-9,6l-1,7',2.6,PALE);ln(q,'M-7,0l4,3M-4,-5l4,4M1,-8l2,5',1.4,INK,.7);dot(q,7,-6,4.6,PALE);dot(q,9,-7.4,1.4,DEEP);ln(q,`M10,-9q8,-6 ${14+w},${-2+w}M9,-10q5,-9 ${13+w},-10`,1.3,RED);for(let j=0;j<4;j++)ln(q,`M${-6+j*3.4},${1-j*1.6}l${1+w*.6},7`,1.5,PALE);if(i===0)dot(q,-2,-7,2.4,RED);if(i===1)ln(q,'M2,-12H12M4,-13C4,-18 10,-18 10,-13',2.6,RED);if(i===2)ln(q,'M7,-7h4',2.4,PALE);if(act)ln(q,'M6,-2L17,-14',2.6,RED);q.restore()};
/* finds, 40 wide, thin white lines like everything that was lying on the paper */
const ICON=['M-14,-8H14L16,8H-16ZM-8,-2v.1M0,-2v.1M8,-2v.1M-4,3v.1M4,3v.1','M-8,-16H4V4L16,8V16H-8ZM-8,12H16M-4,-10H4M-4,-4H4','M-16,4L14,-8L16,-2L-14,10ZM-4,1v.1M2,-1v.1M8,-4v.1','M0,-14A9,9 0 1 0 .1,-14M-5,2L-9,16L0,11L9,16L5,2M-3,-5l2,3l4,-5','M-10,16H10V12H-10ZM-7,12C-8,2 -2,2 0,-2L-8,2L-11,-3L-2,-13L-1,-17L3,-13C12,-10 10,4 7,12M-2,-9v.1','M-12,8C-14,-10 6,-20 16,-6L12,-2C6,-8 12,6 12,8ZM-14,8H14V14H-14ZM15,-4v5','M-8,-4H8V14H-8ZM8,8L18,-6M15,-9l6,5M-8,0C-18,-2 -18,10 -8,10M-4,-4C-4,-14 6,-14 6,-4','M-10,-16H10V16H-10ZM-10,-10H10M0,10V-2M0,4C-8,4 -7,-3 0,-1C7,-6 9,2 0,4','M0,-16A11,13 0 1 0 .1,-16M0,10V18M-6,-8L2,-12M-7,-2L6,-9','M-16,-10H16V12H-16ZM-16,-10L0,3L16,-10M0,10C-6,5 -3,2 0,5C3,2 6,5 0,10','M-12,-16H12V16H-12ZM-7,-9H7M-7,-3H7M-7,3H2M7,9A3,3 0 1 0 7.1,9','M-14,-6a7,5 0 1 0 14,0a7,5 0 1 0 -14,0M-4,1a7,5 0 1 0 14,0a7,5 0 1 0 -14,0M4,9a6,4 0 1 0 12,0a6,4 0 1 0 -12,0','M-2,-14C-16,-14 -16,14 -2,14L2,8L-3,3L3,-2L-2,-7ZM-8,-5v.1M-9,4v.1M-5,9v.1','M-16,0a7,7 0 1 0 14,0a7,7 0 1 0 -14,0M2,0a7,7 0 1 0 14,0a7,7 0 1 0 -14,0M-2,-1q2,-2 4,0M-16,-1L-19,-6M16,-1L19,-6','M-12,-14l3,2l3,-2l3,2l3,-2l3,2l3,-2l3,2l3,-2V14l-3,-2l-3,2l-3,-2l-3,2l-3,-2l-3,2l-3,-2l-3,2ZM-6,6L0,-6L6,6Z','M-17,-11H17V11H-17ZM-12,5C-6,-4 0,-4 4,5ZM8,-11V11M11,-4H15M11,0H15','M-16,-5H-9V5H-16ZM9,-5H16V5H9ZM-9,-4H9V4H-9ZM-7,0Q-3,-4 0,0T7,0','M0,-13A13,13 0 1 0 .1,-13M0,-8A8,8 0 1 0 .1,-8M0,-8V-2M-14,-9l-3,-2M14,-9l3,-2M0,-16v-3','M-7,-8H7L9,10H-9ZM-10,10H10V15H-10ZM-6,-8L-4,-13H4L6,-8M-5,-13C-5,-20 5,-20 5,-13M0,6C-5,2 0,0 0,-5C4,0 4,4 0,6','M-10,-2A7,7 0 1 0 -10,-1.9M-3,-2H17V5M11,-2V4M-10,-4v4'];
const icon=(q,i,c=PALE)=>{q.save();q.lineCap=q.lineJoin='round';glow(q,5);q.strokeStyle=c;q.lineWidth=2.2;q.fillStyle='rgba(237,246,255,.2)';const p=P2(ICON[i]);q.fill(p,'evenodd');q.stroke(p);q.restore()};
const TICON=['M-12,16C-14,4 -12,-2 -8,0L-6,4V-12q3,-4 5,0V-2V-15q3,-4 5,0V-2V-12q3,-3 5,0V0V-6q4,-3 5,1C6,6 4,14 2,16Z','M-18,-4H18V-10H-18ZM-15,-4V14M-10,-4V12M-5,-4V14M0,-4V12M5,-4V14M10,-4V12M15,-4V14','M-16,10H16M-13,10V0C-13,-4 13,-4 13,0V10M-3,-3C-3,-8 6,-7 5,-2','M8,-16C16,-14 14,-2 6,-2C0,-4 2,-16 8,-16M4,-2L-14,16','M-6,-16V-2C-6,4 6,4 6,-2V-16M0,3V17','M-15,-12H15V12H-15ZM-15,6H15M-15,9H15M-9,-12V-16M0,-12V-16M9,-12V-16','M-10,-6H8C14,2 12,14 8,14H-10C-14,12 -14,0 -10,-6ZM10,0L18,-8M-6,-6C-6,-16 6,-16 6,-6M-1,-14v-3','M-14,16L-4,4M-6,6C-14,-8 6,-18 15,-16C16,-4 6,8 -4,4M-4,4L10,-10M0,0L-4,-8M4,-4L12,-3','M-10,-16H10M-10,16H10M-8,-16C-8,-4 0,-2 0,0C0,2 -8,4 -8,16M8,-16C8,-4 0,-2 0,0C0,2 8,4 8,16M-4,12H4'];
const ticon=(q,i,c=PALE)=>{q.save();q.lineCap=q.lineJoin='round';q.strokeStyle=c;q.lineWidth=2.4;q.stroke(P2(TICON[i]));q.restore()};
const pearl=(q,x,y,r)=>{q.save();const G=q.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);G.addColorStop(0,'#fff');G.addColorStop(.6,'#d3e6fa');G.addColorStop(1,'#7eaede');dot(q,x,y,r,G);q.restore()};

/* ---------- sound: made here, nothing recorded. The next thing you free is the next note of the guest's tune */
const SCALE=[[0,2,4,7,9],[0,2,4,5,7,9,11],[0,3,5,7,10],[0,2,4,7,9],[0,2,4,6,7,9,11],[0,2,3,5,7,8,10],[0,2,3,5,7,9,10],[0,2,4,5,7,9,10],[0,2,4,7,9],[0,2,3,7,8],[0,2,4,7,9]];
const ROOT=[220,261.6,146.8,196,246.9,130.8,185,233.1,207.7,155.6,174.6];
/* one line for each stretch, in steps of the guest's scale */
const TUNE=['0121345434212100 2345654342345765 5764534231203450','0240246424013575 7654246453234210 0407264534231200','0010203021003430 3354322102103430 5434321021001210','0213243546342312 4364534231234210 0243546576453120','4567876545678765 7654567432345678 4746454342321010','0042420424200424 7575424275754242 0404242075754420','0415263748273645 4736251403142536 0123434543212340','2024546425243120 4246768647465342 7656454342324120','0300530050030500 5303503053057530 0305350753035300','0101232123434321 4345434321232121 5434323212101010','0243546576879876 5476354234567898 0245797542457900'].map(s=>s.split(' ').map(x=>[...x].map(Number)));
const degHz=(g,d)=>{const s=SCALE[g],n=s.length,o=Math.floor(d/n);return ROOT[g]*2**((s[((d%n)+n)%n]+12*o)/12)};
const noteOf=(n,p=S.part)=>TUNE[S.g][p%3][n%16];
let AC=null,SONG=null,TO=null,OUT,WET,NOISE,HUM=[],RUB=null;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-15;OUT=AC.createGain();OUT.gain.value=.75;OUT.connect(c);c.connect(AC.destination);
  WET=AC.createGain();WET.gain.value=.34;const d=AC.createDelay(1),f=AC.createBiquadFilter(),b=AC.createGain();d.delayTime.value=.31;f.type='lowpass';f.frequency.value=1500;b.gain.value=.46;WET.connect(d);d.connect(f);f.connect(b);b.connect(d);f.connect(OUT);
  NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const a=NOISE.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const n=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;n.loop=true;q.type='bandpass';q.Q.value=1.4;g.gain.value=0;n.connect(q);q.connect(g);g.connect(OUT);n.start();RUB={q,g};
  for(const k of[1,1.5,2,3]){const o=AC.createOscillator(),v=AC.createGain(),l=AC.createOscillator(),m=AC.createGain();o.type=k>1.9?'sine':'triangle';l.frequency.value=.21+k*.13;m.gain.value=2.2*k;l.connect(m);m.connect(o.detune||o.frequency);v.gain.value=0;o.connect(v);v.connect(OUT);v.connect(WET);o.start();l.start();HUM.push({o,v,k})}}
  if(AC.state!=='running'&&on)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type='sine',at=0,to=0,wet=1)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d*.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(TO||OUT);if(wet&&!TO)g.connect(WET);o.start(t);o.stop(t+d+.02)};
const puff=(f,d,v,to=0,q=1,at=0)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.12);g.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(b);b.connect(g);g.connect(OUT);n.start(t,Math.random());n.stop(t+d+.02)};
/* the pop: a drop falling upward, and a wooden bar behind it */
const pop=(f,v=.2,at=0)=>{tone(f*.5,.09,v*.9,'sine',at,f*1.5,0);tone(f,.75,v,'sine',at+.015);tone(f*2.76,.2,v*.22,'sine',at+.015);tone(f*2,.4,v*.28,'triangle',at+.015)};
const sing=(f,d,v,at=0)=>{if(!AC||B.mute)return;const t=AC.currentTime+at;for(const[k,a]of[[.5,1],[1,.5],[1.503,.16]]){const o=AC.createOscillator(),g=AC.createGain();o.type=k<1?'triangle':'sine';o.frequency.setValueAtTime(f*k*.94,t);o.frequency.exponentialRampToValueAtTime(f*k,t+Math.min(.12,d*.4));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+Math.min(.09,d*.3));g.gain.setTargetAtTime(0,t+d*.72,d*.16);o.connect(g);g.connect(TO||OUT);if(!TO)g.connect(WET);o.start(t);o.stop(t+d*1.6)}};
const SND={
 free(o,n,q){const f=degHz(S.g,noteOf(n))*2,k=o.k;pop(f,q>1?.25:.2);if(q>1)tone(f*3,.9,.05,'sine',.05);if(S.s>0)tone(f/2,.6,.07,'triangle',.02);if(S.s>1&&n%4===0)tone(f/4,1.1,.12,'triangle',.02);if(S.s>2)tone(degHz(S.g,noteOf(n)+2)*2,.6,.07,'sine',.04);
  if(k==='cork'){puff(700,.12,.35,260,.8);tone(190,.12,.3,'sine',0,90)}if(k==='weed'||k==='label')puff(2400,.2,.12,900);if(k==='bell')SND.bell(f/2,.16);if(k==='bott')tone(f*3.1,.5,.09,'sine',.02);if(k==='crown'){puff(300,.3,.3,90,.7);tone(f/4,.6,.2,'triangle')}if(k==='rope')puff(500,.22,.2,220);if(k==='cup'){puff(900,.1,.35,300,2);tone(300,.1,.2,'sine',0,700,0)}},
 bit(o,n,k){const f=degHz(S.g,noteOf(S.run)+n-1);if(o.k==='bell')return SND.bell(f,.14);if(o.k==='rope')puff(420+n*80,.1,.16,260);if(o.k==='bott')tone(f*4,.16,.07,'sine');if(o.k==='crown')puff(500,.16,.3,120,.8);tone(f*2,.22,.12,'triangle');if(o.k==='cup')puff(800,.07,.16,1300,3)},
 string(i){const f=degHz(S.g,i);tone(f*2,.7,.13,'triangle');tone(f*4,.3,.05,'sawtooth',0,0,0)},
 bell(f,v){for(const[k,a,d]of[[1,1,1.8],[2.01,.6,1.3],[2.76,.5,.9],[5.4,.2,.4]])tone(f*k,d,v*a,'sine')},
 tick(){tone(1200,.03,.03,'sine',0,0,0)},ready(){tone(degHz(S.g,noteOf(S.run))*2,.16,.07,'triangle')},
 clamp(){puff(300,.09,.3,160,.8);tone(140,.1,.18,'sine',0,90,0)},slip(){puff(1500,.12,.14,600,2)},late(){tone(300,.24,.12,'triangle',0,170);puff(400,.1,.1,200)},
 hush(){sing(degHz(S.g,1),.7,.12);sing(degHz(S.g,-1),1,.1,.4)},shiver(){for(let i=0;i<8;i++)tone(degHz(S.g,i+3)*2,.24,.05,'sine',i*.045)},echo(){sing(degHz(S.g,4),.5,.1)},
 line(p,v=.17,gap=.15){TUNE[S.g][p%3].slice(0,S.it.length).forEach((d,i)=>sing(degHz(S.g,d),gap*1.5,v,.25+i*gap))},
 blow(){puff(700,2.4,.55,1800,.5);puff(240,1.4,.4,500,.6);[0,2,4,7].forEach((d,i)=>sing(degHz(S.g,d),2.6,.1,i*.07))},
 card(){tone(degHz(B.last||0,4),.5,.09,'triangle');tone(degHz(B.last||0,7),.7,.07,'sine',.08)},tap(){tone(520,.07,.1,'sine',0,760,0)},no(){tone(200,.12,.1,'triangle',0,150,0)},pearl(i){tone(degHz(0,4+i*2)*2,.6,.11,'sine')},
 song(g){stopSong();if(!AC||B.mute)return;TO=SONG=AC.createGain();SONG.connect(OUT);SONG.connect(WET);TUNE[g].forEach((l,p)=>l.slice(0,12).forEach((d,i)=>{const at=(p*12+i)*.2;sing(degHz(g,d),.3,.13,at);if(i%4===0)tone(degHz(g,SCALE[g].length*-1+(i%8?3:0)),.8,.1,'triangle',at);if(i%2===0)tone(degHz(g,d)*2,.4,.04,'sine',at)}));TO=null}
};
/* a song ends when you walk away from it */
const stopSong=()=>{if(SONG){SONG.gain.setTargetAtTime(0,AC.currentTime,.12);SONG=null}};
/* the guest hums underneath, and more of it joins the longer the breath is */
const hum=dt=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime,live=mode==='sit'&&S.phase!=='blow',r=live?S.run*(S.dead?.3:1):0,full=S&&S.phase==='full'?S.fill:0,b=ROOT[live?S.g:0]/2,ch=[1,1.335,1.5,1][Math.floor(r/4)%4];
 HUM.forEach((h,i)=>{h.o.frequency.setTargetAtTime(b*h.k*ch*(1+full*.5),t,.18);h.v.gain.setTargetAtTime(live?(i===0?.03:0)+clamp(r-i*2.4,0,5)*.0062+full*.05:0.012*(i<2),t,.25)});
 const h=S&&S.hand,o=h&&h.i!==undefined?S.it[h.i]:null;let v=0,f=600;if(o){if(h.h!==undefined){const p=h.h/span(S,o)[0];v=o.k==='cork'?.05+.05*(Math.sin(h.h*60)>0):.02+.02*Math.min(1,p);f=o.k==='cork'?500+h.h*900:300+p*340}else{v=Math.min(.16,h.v/520);f=700+h.v*9+(o.p||0)*700}}
 RUB.g.gain.setTargetAtTime(live?v:0,t,.03);RUB.q.frequency.setTargetAtTime(f,t,.03)};

/* ---------- the picture */
const cv=document.getElementById('sea'),g0=cv.getContext('2d',{alpha:false}),probe=document.getElementById('probe');let q0=g0,W=390,H=844,D=1,T0=0,B0=844,k=1,fx=0,fy=0,rockY=0,rockH=100,cap=2,clock=0,slowF=0;
let BG,ROCK,GUESTC,FILM,filmQ,filmKey='',PADX=0,PADT=0,reduced=false,dip=0,dipTo=0,sink=0,sinkV=0,shiverT=0,shakeT=0;
const bub=[],fly=[],rings=[],gulls=[];let speech=null,mood='calm',moodT=0,blink=0,blinkIn=2,look=[0,0],lastXY=[170,180],arm=0,bestRun=0,cleanParts=[];
const size=()=>{W=Math.max(200,Page.innerWidth);H=Math.max(300,Page.innerHeight);D=Math.min(cap,window.devicePixelRatio||1);cv.width=Math.round(W*D);cv.height=Math.round(H*D);const s=getComputedStyle(probe);T0=parseFloat(s.paddingTop)||0;B0=H-(parseFloat(s.paddingBottom)||0);
 const a=B0-T0;rockH=clamp(a*.17,66,150);k=Math.min(W/352,(a-60-rockH*.8)/FH,1.55);fx=(W-FW*k)/2;fy=B0-rockH*.8-FH*k;rockY=B0-rockH;SS=Math.max(1,k*D);SPR.clear();ground();rock();if(S)bake();const b=document.getElementById('snd').style;b.left=W-54+'px';b.top=T0+6+'px';cardPlace()};
/* the paper: brushed on by hand, darker where the brush went twice */
const fern=(q,x,y,h,a,s)=>{q.save();q.translate(x,y);q.rotate(a);q.globalAlpha=.3;glow(q,8);ln(q,`M0,0Q${h*.12},${-h*.5} 0,${-h}`,3,PALE);for(let i=1;i<17;i++){const t=i/17,l=h*.26*Math.sin(t*2.7+.3)*(1-t*.4);for(const m of[-1,1]){q.save();q.translate(Math.sin(t*3.1)*h*.055,-h*t);q.rotate(m*(1.1-t*.3)+(hash(s+i)-.5)*.2);q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(l*.15,-l*.6,0,-l);q.quadraticCurveTo(-l*.15,-l*.5,0,0);q.fillStyle=PALE;q.fill();q.restore()}}q.restore()};
const ground=()=>{const[c,q]=mk(W,H,Math.min(D,1.5));BG=c;const nt=S&&S.night||mode==='bay'&&B.end;const G=q.createLinearGradient(0,0,0,H);G.addColorStop(0,nt?'#0d2b60':'#2a66ab');G.addColorStop(.3,nt?'#081f4c':'#174a8d');G.addColorStop(1,'#061a40');q.fillStyle=G;q.fillRect(0,0,W,H);
 for(let i=0;i<60;i++){const y=hash(i*3)*H;q.globalAlpha=.05;q.strokeStyle=i%2?'#fff':'#031333';q.lineWidth=6+hash(i)*26;q.beginPath();q.moveTo(-20,y);q.quadraticCurveTo(W/2,y-14+hash(i*7)*28,W+20,y+hash(i*5)*20-10);q.stroke()}
 q.globalAlpha=1;for(let i=0;i<7;i++){const x=hash(i*9+2)*W*1.2-W*.1,w=20+hash(i)*70,L=q.createLinearGradient(0,0,0,H*.7);L.addColorStop(0,'rgba(220,238,255,.17)');L.addColorStop(1,'rgba(220,238,255,0)');q.fillStyle=L;q.beginPath();q.moveTo(x,0);q.lineTo(x+w,0);q.lineTo(x+w*2-50,H*.7);q.lineTo(x-90,H*.7);q.fill()}
 for(let i=0;i<Math.ceil(W/150)+2;i++){const x=(i+.3*hash(i))*150-40;fern(q,x,H+20,H*(.22+hash(i*3)*.2),(hash(i*7)-.5)*.4,i*9)}
 for(let i=0;i<120*W/390;i++){q.globalAlpha=.1+hash(i*5)*.4;dot(q,hash(i*11)*W,hash(i*13)*H,.5+hash(i*17)*1.4,PALE)}q.globalAlpha=1;if(S&&mode==='sit')tint(c,q,S.g)};
const rockW=()=>Math.min(W*1.16,660);
const rock=()=>{const w=rockW(),h=H-rockY+50,[c,q]=mk(w,h+20,D);ROCK=c;const p=P2(`M0,${h+30}C${w*.02},70 ${w*.1},36 ${w*.2},34C${w*.27},16 ${w*.36},22 ${w*.42},20C${w*.55},10 ${w*.66},18 ${w*.74},26C${w*.88},28 ${w*.98},70 ${w},${h+30}Z`);q.save();glow(q,12);const G=q.createLinearGradient(0,10,0,h);G.addColorStop(0,'#6f9fcf');G.addColorStop(.35,'#3a6da6');G.addColorStop(1,'#12396f');q.fillStyle=G;q.fill(p);q.restore();q.save();q.clip(p);spots(q,70,3,0,w,20,h,4,22,DEEP,.3);spots(q,60,9,0,w,20,h*.6,2,9,'#e2f0ff',.3);for(let i=0;i<16;i++){const x=hash(i*3)*w;ln(q,`M${x},${30+hash(i)*20}q${hash(i*5)*24-12},20 ${hash(i*7)*30-15},${50+hash(i)*30}`,2,DEEP,.35)}
 /* if you look closely */
 const ex=w*.24,ey=62;q.globalAlpha=.5;if(!B.end){ln(q,`M${ex-15},${ey}q15,11 30,-1`,3,DEEP);ln(q,`M${ex-18},${ey-9}q18,-10 36,-2`,2,PALE,.55);ln(q,`M${ex-9},${ey+14}q12,4 22,-2`,1.6,DEEP,.6)}ln(q,`M${w*.07},${ey+30}C${w*.14},${ey+42} ${w*.22},${ey+38} ${w*.28},${ey+22}`,2.4,DEEP,.5);q.restore();q.globalAlpha=1;rim(q,p)};
const rockTop=f=>{const w=rockW();return[(W-w)/2+w*f,rockY+[34,26,21,19,17,17,19,24,27,30][clamp(Math.round((f-.18)*14),0,9)]]};
const HOMES=[[.2,0],[.29,0],[.38,0],[.47,0],[.9,8],[.8,0],[.855,36],[.36,34],[.45,34],[.53,34]];
/* a paper tag for a wish, and the cleaner fish */
const tag=(q,x,y,s,t)=>{q.save();q.translate(x,y);q.rotate(Math.sin(t*2.4)*.07-.06);glow(q,6);q.fillStyle=RED;q.beginPath();rr(q,-23,-12,46,23,7);q.fill();q.shadowBlur=0;q.fillStyle='#1c0b14';q.font='italic 700 15px Georgia,serif';q.textAlign='center';q.textBaseline='middle';q.fillText(s,0,0);q.restore()};
const nibbler=(q,x,y,d,t,s=1)=>{q.save();q.translate(x,y);q.scale(d*s,s);const w=Math.sin(t*11)*5;halo(q,0,0,34,.5,'pale');sun(q,P2(`M-14,0L-30,${-11+w}Q-25,${w*.5} -30,${11+w}Z`),1,5);sun(q,P2('M22,0C14,-15 -6,-15 -17,0C-6,14 14,14 22,0Z'),1,6);ln(q,'M20,1C8,-3 -6,-3 -16,0',5,RED);dot(q,12,-4,2.6,DEEP);q.restore()};
/* the barber. Small, round hat, striped apron, never in a hurry */
const barber=(q,x,y,s,t,to,hi=0)=>{q.save();q.translate(x,y);q.scale(s,s);q.lineCap=q.lineJoin='round';const b=Math.sin(t*2)*.8;ln(q,'M-10,0V-15M10,0V-15M-14,-16H14',3,PALE);const f=to?clamp((to[0]-x)/160,-1,1):0;
 ln(q,'M-5,-16L-8,-2M5,-16L9,-2',5,PALE);q.save();glow(q,5);q.fillStyle=PALE;q.fill(P2(`M-9,-16C-12,-30 -8,${-38+b} 0,${-38+b}C8,${-38+b} 12,-30 9,-16Z`));q.restore();for(let i=-1;i<2;i++)ln(q,`M${i*4.4},${-35+b}V-17`,1.8,RED);dot(q,f*2,-45+b,7.6,PALE);dot(q,f*4-2.6,-45+b,1.2,DEEP);dot(q,f*4+2.8,-45+b,1.2,DEEP);ln(q,`M${f*4-2.4},${-41.6+b}q2.4,1.7 4.8,0`,1.2,DEEP);if(hi>0){ln(q,`M9,${-30+b}Q22,${-38+b} 15,${-52+b-hi*10}`,3.6,PALE);q.translate(hi*5,-hi*11);q.rotate(hi*.16)}q.fillStyle='#fff';oval(q,f,-50+b,13,3.4);q.fill();q.fill(P2(`M-7,${-50+b}C-7,-62 7,-62 7,${-50+b}Z`));ln(q,`M-7,${-52+b}H7`,2.6,RED);q.restore();return[x,y-30*s]};
const pole=(q,x,y,h,t)=>{q.save();q.translate(x,y);q.save();glow(q,5);q.fillStyle=PALE;q.fillRect(-5,-h,10,h);q.restore();q.save();q.beginPath();q.rect(-5,-h,10,h);q.clip();q.strokeStyle=RED;q.lineWidth=5;const o=t*7%16;for(let i=-2;i<h/16+2;i++){q.beginPath();q.moveTo(-9,-i*16+o);q.lineTo(9,-i*16-9+o);q.stroke()}q.restore();dot(q,0,-h-4,6.5,PALE);ln(q,'M-8,0H8',5,PALE);q.restore()};
/* what the shop is furnished with, each drawn on its own 0,0. They stay low or near the barber, where nothing ever grows on a guest */
const PROPD=[q=>{ln(q,'M-44,-16Q-22,6 0,-10Q22,6 44,-16',2.4,PALE);for(const[x,y,r]of[[-33,-3,1],[-14,-1,0],[10,-2,1],[30,-3,0]]){halo(q,x,y+7,13,.7,'pale');oval(q,x,y+7,5.5,7);q.fillStyle=r?RED:PALE;q.fill()}},
 q=>{ln(q,'M-20,0V-12M20,0V-12',4,PALE);ln(q,'M-26,-13H26',5,RED);ln(q,'M-24,-22H24',4,PALE);ln(q,'M-20,-13V-24M20,-13V-24',3,PALE)},
 (q,t)=>{q.fillStyle=PALE;q.beginPath();rr(q,-13,-13,26,13,3);q.fill();ln(q,'M-8,-5H8',2.4,RED);ln(q,'M2,-13C2,-22 -2,-24 -6,-26',3,PALE);q.save();q.translate(-6,-26);q.rotate(-.5+Math.sin(t*3)*.05);q.fillStyle=RED;q.fill(P2('M2,3C-6,2 -14,-4 -18,-14C-8,-20 4,-18 12,-12C8,-6 6,0 2,3Z'));q.restore()},
 q=>{ln(q,'M0,0V-44',4,PALE);ln(q,'M-2,-42H30',3.4,PALE);ln(q,'M4,-42V-36M26,-42V-36',2,PALE);q.fillStyle=PALE;q.beginPath();rr(q,-3,-36,37,17,4);q.fill();q.fillStyle='#d8432f';q.font='italic 700 11px Georgia,serif';q.textAlign='center';q.textBaseline='middle';q.fillText('Barber',15.5,-27)},
 q=>{q.fillStyle=RED;q.fill(P2('M-15,-22H15L24,26H-24Z'));ln(q,'M-11,-20L-17,26M11,-20L17,26',2.2,PALE)},
 (q,t)=>{ln(q,'M0,0V-12',6,PALE);oval(q,0,-13,19,5);q.fillStyle=PALE;q.fill();oval(q,0,1,11,3);q.fill();for(let i=0;i<9;i++){const u=(i/9+t*.55)%1,d=i%2?1:-1;q.globalAlpha=1-u*.6;dot(q,d*u*16,-16-Math.sin(u*3.1)*20,1.9,i%3?'#fff':RED)}q.globalAlpha=1}];
const AT=[0,[.33,1.05],[.475,.8],[.1,1],[.63,1],[.775,1]];
const props=(q,t)=>{const low=clamp(rockH-32,62,110);for(const i of[4,0,1,2,3,5]){if(B.pearls<PROP[i])continue;if(!i){for(let j=0;j<4;j++){const[x]=rockTop(.2+j*.2);q.save();q.translate(x,rockY+low+44+(j===0||j===3?5:0));const z=rockW()*.2/88;q.scale(z,Math.max(.8,Math.min(1.15,z)));PROPD[0](q,t);q.restore()}continue}const[f,z]=AT[i],[x]=rockTop(f);q.save();q.translate(x,rockY+low+(i===4?-2:22));q.scale(z,z);PROPD[i](q,t);q.restore()}};
const onRock=(q,t,lift)=>{const n=B.lodg.length;q.save();props(q,t);const[px,py]=rockTop(.71);pole(q,px,py+38,clamp(rockH*.5,40,62),t);for(let i=0;i<10;i++)if(B.lodg.includes(i)){const[x,y]=rockTop(HOMES[i][0]);q.save();q.translate(x,y-7+HOMES[i][1]);q.scale(.78,.78);lodger(q,i,t);q.restore()}
 const h=helpers(B);for(let i=0;i<h;i++){if(i===0&&dotAt)continue;const full=B.pearls>=PROP[1],[x,y]=rockTop(full?[.42,.553,.712][i]:.4+i*.085);q.save();q.translate(x,full?rockY+clamp(rockH-32,62,110)+14:y+clamp(rockH-20,46,66));q.scale(.8,.8);shrimp(q,i,t);q.restore()}q.restore()};

/* ---- the patch: what the guest looks like underneath, and what grows over it */
const flipIt=(q)=>{if(S.flip){q.translate(FW,0);q.scale(-1,1)}};
/* TOPS is how far a guest reaches above the patch: painted even where it is off the window, because it comes into view when the guest sinks */
const TOPS=g=>g===5?440:280;let baking=null;const bake=()=>{baking=null;for(const _ of bakes());},bakes=function*(){PADX=20;PADT=Math.max(0,Math.ceil(TOPS(S.g)*k-fy));const[c,q]=mk(W+PADX*2,H+60+PADT,D);GUESTC=c;q.translate(PADX+fx,PADT+fy);q.scale(k,k);q.save();flipIt(q);guest(q,S.g,S.part);q.restore();yield;tint(c,q,S.g);yield;q.save();flipIt(q);wears(q,S.g,1);q.restore();const n=S.hard||S.night?4:S.part===S.parts-1&&S.g<10?S.s+1:0;if(n)mark(q,S.g,n);yield;
 const f=mk(FW+120,FH+120,Math.min(k*D,2));FILM=f[0];filmQ=f[1];film()};
const film=()=>{const q=filmQ,R=rng(S.seed+S.part*7+3);q.save();q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FILM.width,FILM.height);q.restore();q.globalCompositeOperation='source-over';const w=FW+120,h=FH+120;
 for(let i=0;i<150;i++){const x=56+R()*(w-112),y=56+R()*(h-112),r=28+R()*26,G=q.createRadialGradient(x,y,r*.2,x,y,r);G.addColorStop(0,'rgba(20,66,124,.6)');G.addColorStop(1,'rgba(20,66,124,0)');q.fillStyle=G;q.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<360;i++){const x=34+R()*(w-68),y=34+R()*(h-68),t=R();q.globalAlpha=.16+R()*.32;if(t<.5)dot(q,x,y,.7+R()*1.8,'#cfe4fa');else if(t<.8){const a=R()*6;ln(q,`M${x},${y}q${Math.cos(a)*8},${Math.sin(a)*8} ${Math.cos(a+.7)*(8+R()*14)},${Math.sin(a+.7)*(8+R()*14)}`,1,'#cfe4fa')}else{oval(q,x,y,2+R()*4,1.4+R()*2,R()*3);q.strokeStyle='#cfe4fa';q.lineWidth=.9;q.stroke()}}
 q.globalAlpha=1;tint(FILM,q,S.g);for(const o of S.it)if(o.gone)wipe(o,1)};
const wipe=(o,f)=>{const q=filmQ;q.save();q.globalCompositeOperation='destination-out';const n=S.it.length,r=SORT[o.k].r+(o.L?26:34)+(14-n)*2;for(const[x,y]of pts(o)){const G=q.createRadialGradient(x+60,y+60,r*.45,x+60,y+60,r);G.addColorStop(0,`rgba(0,0,0,${f})`);G.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=G;q.fillRect(x+60-r,y+60-r,r*2,r*2)}q.restore()};
const wiping=[];let allClean=0;
const bubble=(x,y,n,v=60,s=1)=>{if(bub.length>150)return;for(let i=0;i<n;i++)bub.push({x:x+(Math.random()-.5)*20,y:y+(Math.random()-.5)*16,vx:(Math.random()-.5)*v,vy:-20-Math.random()*v,r:(1.5+Math.random()*4)*s,t:0,d:.8+Math.random()*1.2})};
const shapeRing=(q,r,a)=>{const o=r.o;q.save();const wide=S.way==='wide';q.beginPath();if(o.L){const c=Math.cos(o.a)*o.L,s=Math.sin(o.a)*o.L;q.lineCap='round';const A=o.a+1.5708;q.arc(o.x+c,o.y+s,a,A-Math.PI,A);q.arc(o.x-c,o.y-s,a,A,A+Math.PI);q.closePath()}else q.ellipse(o.x,o.y,wide?a/.62:a,wide?a/1.12:a,0,0,TAU);q.stroke();q.restore()};
const words=(q,t,x,y,w,s)=>{q.font=`italic 600 ${s}px "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif`;const L=[];let l='';for(const a of t.split(' ')){const n=l?l+' '+a:a;if(q.measureText(n).width>w&&l){L.push(l);l=a}else l=n}L.push(l);return L};
const speak=(t,d)=>{speech={t,at:0,d:d||2.2+t.length*.055}};
const drawSpeech=q=>{if(!speech||panel)return;const s=clamp(W/390*17,16,21),w=Math.min(W-56,350*Math.max(1,k*.8)),L=words(q,speech.t,0,0,w-24,s),h=L.length*s*1.22+14,room=fy-60*k-(T0+56),x=W/2,y=room>h?mix(T0+58,fy-34*k-h,.75):T0+(L.length<2?67:54);const a=clamp(speech.at*4,0,1)*clamp((speech.d-speech.at)*2,0,1);let mw=0;for(const l of L)mw=Math.max(mw,q.measureText(l).width);q.save();q.globalAlpha=a*.66;q.fillStyle=DEEP;q.beginPath();rr(q,x-mw/2-14,y,mw+28,h,16);q.fill();q.globalAlpha=a;q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';L.forEach((l,i)=>q.fillText(l,x,y+8+s*.6+i*s*1.22));q.restore()};
const rr=(q,x,y,w,h,r)=>{q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r)};
/* the tune, as it stands on the paper: a dot for each thing, filled for as long as one breath lasts */
const tuneLine=q=>{const n=S.it.length,x0=20,x1=Math.min(W-74,x0+440),y=T0+30,px=i=>x0+(x1-x0)*(n<2?0:i/(n-1)),py=i=>y+7-noteOf(i)*2.1;q.save();q.globalAlpha=.36;q.fillStyle=DEEP;q.beginPath();rr(q,x0-14,T0+6,x1-x0+28,58,20);q.fill();q.globalAlpha=1;q.lineCap='round';q.globalAlpha=.55;q.strokeStyle=PALE;q.lineWidth=1.5;q.beginPath();for(let i=0;i<n;i++)i?q.lineTo(px(i),py(i)):q.moveTo(px(i),py(i));q.stroke();q.globalAlpha=1;
 if(S.run>1){q.strokeStyle=S.dead?PALE:RED;q.lineWidth=3.4;q.beginPath();for(let i=0;i<S.run;i++)i?q.lineTo(px(i),py(i)):q.moveTo(px(i),py(i));q.stroke()}
 for(let i=0;i<n;i++){const on=i<S.run,now=i===S.run-1&&!S.dead,r=on?5.4+(now?Math.max(0,.3-(clock-(freeAt||-9)))*16:0):3.6;dot(q,px(i),py(i),r+1.6,DEEP);dot(q,px(i),py(i),r,on?S.dead?'#bcd6f2':RED:'#7fa9d6');if(on)dot(q,px(i)-1.4,py(i)-1.6,1.5,'#fff')}
 for(let i=0;i<S.parts;i++){const x=x0+i*22,yy=T0+53,c=cleanParts[i];q.globalAlpha=1;if(i<S.part||S.phase!=='work'&&i===S.part){if(c)star5(q,x,yy,8,RED);else{dot(q,x,yy,5,PALE)}}else{q.strokeStyle=PALE;q.globalAlpha=i===S.part?1:.5;q.lineWidth=2;oval(q,x,yy,4.6,4.6);q.stroke()}}q.restore()};
const star5=(q,x,y,r,c)=>{q.fillStyle=c;q.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.57,R=i%2?r*.5:r;q.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}q.fill()};
/* the hand that shows a move, once */
const hand=(q,x,y,down,a)=>{q.save();q.globalAlpha=a;q.translate(x,y+(down?0:-9)+0);q.rotate(-.3);const s=down?1:1.09;q.scale(s*1.1,s*1.1);if(down){q.strokeStyle='#fff';q.lineWidth=2.5;q.globalAlpha=a*.8;oval(q,0,0,15,15);q.stroke();q.globalAlpha=a}const p=P2('M-5,2C-6,-6 5,-6 5,2V18C8,15 13,16 13,20C17,18 21,21 20,25C24,25 25,28 24,33C23,42 20,50 12,51H3C-4,51 -7,45 -11,38L-17,28C-19,23 -13,20 -9,25L-5,30Z');glow(q,8,'rgba(4,18,48,.9)');q.fillStyle='#fff';q.fill(p);q.shadowBlur=0;q.strokeStyle=INK;q.lineWidth=2;q.stroke(p);q.restore()};

const draw=()=>{const q=q0=g0;q.setTransform(D,0,0,D,0,0);q.globalAlpha=1;q.drawImage(BG,0,0,W,H);if(mode==='end')return endScene(q);
 const t=clock;
 if(mode==='sit'&&S){const down=smooth(dip)*(H*.95),bob=reduced?0:Math.sin(t*1.1)*2.4,oy=down+bob+sink,ox=reduced?0:(shiverT>0?Math.sin(t*70)*4*shiverT:0)+(shakeT>0?Math.sin(t*50)*3*shakeT:0),puffed=S.phase==='full'?S.fill*.035:0;
  q.save();q.translate(W/2+ox,fy+FH*k*.5+oy);q.scale(1+puffed,1+puffed);q.translate(-W/2,-(fy+FH*k*.5));q.drawImage(GUESTC,-PADX,-PADT,W+PADX*2,H+60+PADT);
  q.save();q.translate(fx,fy);q.scale(k,k);
  if(allClean<1){q.globalAlpha=1-allClean;q.drawImage(FILM,-60,-60,FW+120,FH+120);q.globalAlpha=1}
  if(S.night){q.globalAlpha=.5;for(let i=0;i<26;i++)halo(q,hash(i*3+S.seed)*FW,hash(i*5+S.seed)*FH,8+hash(i)*8,.4+.4*Math.sin(t*2+i),'pale');q.globalAlpha=1}
  /* face */
  EYE();
  for(const f of S.keep){const on=f.on>0?f.on:0;if(S.g===10&&B.lodg[f.v]!==undefined){q.save();q.translate(f.x,f.y-on*6);lodger(q,B.lodg[f.v],t);q.restore()}else flowerAt(q,f,t,on)}
  /* who can hear whom, while something is held (or always, with the fork) */
  const h=S.hand&&S.hand.i!==undefined?S.it[S.hand.i]:null;
  if(h){q.strokeStyle='#fff';q.lineWidth=1.8;q.globalAlpha=.6;q.setLineDash([3,7]);q.lineDashOffset=-t*14;shapeRing(q,{o:h},reach(S,h));q.setLineDash([]);if(!ripe||ripe.o!==h||ripe.n!==S.took)ripe={o:h,n:S.took,l:hears(S,h)};for(const i of ripe.l)if(!S.it[i].gone){const b=S.it[i];q.globalAlpha=.8;q.beginPath();q.arc(b.x,b.y,SORT[b.k].r+5,0,TAU);q.stroke()}q.globalAlpha=1}else ripe=null;
  if(S.tool==='fork'&&S.phase==='work'){if(!web||web.n!==S.took||web.p!==S.part)web={n:S.took,p:S.part,l:S.it.filter(o=>!o.gone).flatMap(o=>hears(S,o).map(i=>[o,S.it[i]]))};q.globalAlpha=.4;q.lineWidth=1.6;q.strokeStyle=PALE;q.beginPath();for(const[a,b]of web.l){q.moveTo(a.x,a.y);q.lineTo(b.x,b.y)}q.stroke();q.globalAlpha=1}
  const L=S.it.filter(o=>!o.gone&&S.carry!==o.id);for(let z=2;z>=0;z--)for(const o of L){const d=o.by.some(i=>!S.it[i].gone)?(o.L?1:2):S.it.some(b=>!b.gone&&b.by.includes(o.id)&&b.L)?0:1;if(d===z){if(z===2){q.globalAlpha=.8}thing(q,o,S,t);q.globalAlpha=1}}
  if(S.ask&&!S.ask.ok&&S.ask.end===2&&!S.ask.half&&S.phase==='work'){const a=S.it[S.ask.i],b=S.it[S.ask.j],d=Math.hypot(b.x-a.x,b.y-a.y)||1,u=(b.x-a.x)/d,v=(b.y-a.y)/d,m=SORT[a.k].r+7,n=SORT[b.k].r+7;if(d>m+n+4){q.save();q.globalAlpha=.9;q.strokeStyle=RED;q.lineWidth=3.4;q.lineCap='round';q.setLineDash([2,8]);q.lineDashOffset=-t*12;q.beginPath();q.moveTo(a.x+u*m,a.y+v*m);q.lineTo(b.x-u*n,b.y-v*n);q.stroke();q.restore()}}
  if(S.ask&&!S.ask.ok&&S.phase==='work')for(const i of S.ask.end===2?[S.ask.i,S.ask.j]:[S.ask.i]){const o=S.it[i];if(!o.gone){q.save();q.strokeStyle=RED;q.lineWidth=2.6;q.setLineDash([7,5]);shapeRing(q,{o},SORT[o.k].r+6);q.restore();tag(q,clamp(o.x+(o.x>FW-70?-1:1)*(SORT[o.k].r+4),24,FW-24),o.y-SORT[o.k].r-4,['first','last',S.ask.half?'now':'pair'][S.ask.end],t)}}
  if(rush){const u=Math.min(.999,rush.t/.9)*rush.l.length,i=Math.floor(u),b=rush.l[i],a=i?rush.l[i-1]:{x:220,y:FH},f=smooth(u-i);nibbler(q,mix(a.x,b.x,f),mix(a.y,b.y,f),b.x>a.x?1:-1,t*2,1.3)}
  if(S.nib&&S.phase==='work')nibbler(q,S.nib.x,S.nib.y,S.nib.d,t,1.15);
  for(const r of rings){const f=1-Math.pow(1-r.t/r.d,2.2);q.strokeStyle=r.c||'#fff';q.globalAlpha=(1-r.t/r.d)*.95;q.lineWidth=(r.w||5)*(1-r.t/r.d*.7);shapeRing(q,r,Math.max(1,r.R*f));if(r.t>.08&&!r.w){q.globalAlpha*=.45;shapeRing(q,r,Math.max(1,r.R*f*.72))}}q.globalAlpha=1;
  if(dotAt&&S.it[dotAt.i]&&!S.it[dotAt.i].gone){const o=S.it[dotAt.i];q.save();q.translate(clamp(o.x-24,18,FW-18),o.y-SORT[o.k].r-4<14?o.y+34:o.y+10);shrimp(q,0,t,1);q.restore()}
  if(colAt.t>0&&S.it[colAt.i]){const o=S.it[colAt.i];q.save();q.translate(o.x-24,o.y+8);shrimp(q,1,t,1);q.restore()}
  q.restore();q.restore()}
 /* the rock you work on */
 if(mode==='off'&&off){drawOff(q);drawSpeech(q)}
 const w=rockW(),breath=reduced?0:Math.sin(t*.55)*1.3;q.save();q.translate(0,breath);q.drawImage(ROCK,(W-w)/2,rockY-0,w,H-rockY+70);const folk=panel&&!roomy()?0:1;if(B.end){q.save();q.translate((W-w)/2+w*.24,rockY+60);q.scale(.62,.62);eye(q,10,'calm',look[0],look[1],blink,t);q.restore()}if(folk)onRock(q,t);
 const[bx,by0]=rockTop(.63),by=by0+32,bs=clamp(rockH/92,.8,1.25);let tip=null;if(mode==='sit'&&arm>.02){tip=[mix(bx,fx+lastXY[0]*k,smooth(arm)),mix(by-30,fy+lastXY[1]*k,smooth(arm))]}
 if(tip){const mx=(bx+tip[0])/2+(tip[0]<bx?-26:26),my=(by-30*bs+tip[1])/2+16;q.save();q.lineCap='round';glow(q,0);ln(q,`M${bx},${by-28*bs}Q${mx},${my} ${tip[0]},${tip[1]}`,6,DEEP,.35);ln(q,`M${bx},${by-28*bs}Q${mx},${my} ${tip[0]},${tip[1]}`,3.4,PALE,.95);const i=TOOL.findIndex(x=>x.id===S.tool);if(i>0){q.translate(tip[0]+16,tip[1]+18);q.scale(.8,.8);ticon(q,i,'#fff')}q.restore()}
 if(mode==='sit'&&S&&S.big&&spout>0){const u=clamp(spout/1.5,0,1),X=fx+(S.flip?FW-200:200)*k,f=smooth(Math.min(1,u*1.8)),v=clamp(u*1.8-1,0,1);q.globalAlpha=clamp((1.9-spout)*4,0,1);nibbler(q,mix(bx,X,f),mix(by-70*bs,fy-50*k,f)-Math.sin(v*2)*fy*.8,X>bx?1:-1,t*2,1.1);q.globalAlpha=1}
 else if(mode==='sit'&&S&&S.big)nibbler(q,bx+Math.cos(t*2.6)*40*bs,by-70*bs+Math.sin(t*2.6)*10,Math.sin(t*2.6)>0?-1:1,t,.95);
 if(folk)barber(q,bx,by+3,bs,t,tip||(mode==='sit'?[fx+lastXY[0]*k,0]:mode==='off'&&off?[offX,0]:null),mode==='off'&&off?clamp(Math.sin(clamp(off.t/off.d*1.25-.1,0,1)*3.14)*1.8,0,1):0);
 if(mode==='sit'&&S&&S.carry>=0){const[hx,hy]=rockTop(.36);q.save();q.strokeStyle=RED;q.lineWidth=3;q.globalAlpha=.9;const r=20+Math.sin(t*5)*3;oval(q,hx,hy,r*1.5,r*.6);q.stroke();q.globalAlpha=1;q.translate(tip?tip[0]:bx,(tip?tip[1]:by)-14);q.rotate(Math.sin(t*6)*.14);q.scale(1.15,1.15);lodger(q,S.g%10,t);q.restore()}
 q.restore();
 if(mode==='sit'&&S){q.save();q.translate(fx,fy);q.scale(k,k);for(const f of fly){q.save();q.globalAlpha=clamp((f.d-f.t)*2.5,0,1);q.translate(f.o.x+f.x,f.o.y+f.y);q.rotate(f.a);q.scale(f.s,f.s);q.translate(-f.o.x,-f.o.y);thing(q,f.o,{...S,hand:null},t);q.restore()}for(const f of gulls){const e=smooth(f.t/.9);q.save();q.globalAlpha=clamp((f.d-f.t)*2,0,1);q.translate(mix(f.x,170,e),mix(f.y,130,e));q.scale(1+e*1.5,1+e*1.5);halo(q,0,0,34,.8,'pale');halo(q,0,0,20,.7);icon(q,f.i,'#fff');q.restore()}
  q.restore()}
 q.strokeStyle='#fff';for(const b of bub){q.globalAlpha=clamp((b.d-b.t)*2,0,.9);q.lineWidth=1.3;oval(q,b.x,b.y,b.r,b.r);q.stroke();dot(q,b.x-b.r*.35,b.y-b.r*.35,b.r*.25,'#fff')}q.globalAlpha=1;
 if(mode==='sit'&&S){if(S.phase==='full'&&S.fill>0){const x=fx+(S.flip?FW-200:200)*k,y=Math.max(T0+70,fy-60*k);halo(q,x,y,60+S.fill*90,S.fill*.8,'pale')}
  if(spout>0)spoutDraw(q);tuneLine(q);drawSpeech(q);if(still){q.fillStyle='rgba(6,20,52,.35)';q.fillRect(0,0,W,H)}drawHint(q)}
 };
let rush=null,ripe=null,web=null,dotAt=null,colAt={t:0,i:0},spout=0,freeAt=-9;
const EYE=()=>{const q=q0,e=EYES[S.g],one=(x,y,m)=>{q.save();q.translate(x,y);if(m)q.scale(-1,1);eye(q,S.g,mood,look[0]*(m?-1:1),look[1],blink,clock);q.restore()};one(S.flip?FW-e[0]:e[0],e[1],S.flip);if(S.g===6)one(288,214,1);if(S.g===5)one(286,20,1)};
const spoutDraw=q=>{const t=spout,x=fx+(S.flip?FW-200:200)*k,base=Math.max(T0+60,fy-110*k),h=Math.min(1,t*3)*(base+60);q.save();const f=clamp((2.6-t)*1.2,0,1);q.globalAlpha=f*.9;const G=q.createLinearGradient(0,base,0,base-h);G.addColorStop(0,'rgba(255,255,255,.9)');G.addColorStop(1,'rgba(255,255,255,.1)');q.fillStyle=G;q.beginPath();q.moveTo(x-8,base+30);q.quadraticCurveTo(x-10,base-h*.6,x-80-t*20,base-h);q.lineTo(x+80+t*20,base-h);q.quadraticCurveTo(x+10,base-h*.6,x+8,base+30);q.fill();for(let i=0;i<46;i++){const u=(hash(i)+t*.9)%1,a=(hash(i*3)-.5)*2;dot(q,x+a*u*(110+W*.2),base-Math.sin(u*2.6)*(120+hash(i*7)*130)*Math.min(1,t*2)+u*u*160,2+hash(i*5)*5,'rgba(255,255,255,.85)')}q.restore()};
const sndIcon=()=>{const b=document.getElementById('snd'),[c,q]=mk(46,46,2);c.style.cssText='width:46px;height:46px;display:block;pointer-events:none';b.replaceChildren(c);q.save();q.translate(23,23);dot(q,0,0,18,'rgba(8,32,74,.55)');q.fillStyle='#fff';q.fill(P2('M-10,-4H-5L1,-9V9L-5,4H-10Z'));if(B.mute)ln(q,'M5,-5L12,5M12,-5L5,5',2.4,'#fff');else ln(q,'M5,-4q4,4 0,8M9,-7q7,7 0,14',2.2,'#fff');q.restore()};

/* ---- finishing touches. One after every visit, and the guest keeps it: 0 on the head, 1 at the mouth, 2 on the back, 3 at the tail. Each stands on 0,0 */
const TOUCH=[
 [['A straw hat',q=>{sun(q,P2('M-42,-12C-42,-66 42,-66 42,-12Z'),1,8);ln(q,'M-43,-22H43',13,RED);oval(q,0,-8,82,15);glow(q,8);q.fillStyle=PALE;q.fill()}],
  ['A paper boat',q=>{sun(q,P2('M-78,-46L-46,0H46L78,-46L30,-40L0,-96L-30,-40Z'),1,8);ln(q,'M-30,-40H30M0,-96V-40',4,INK,.55);ln(q,'M0,-96V-128',5,PALE);q.fillStyle=RED;q.fill(P2('M2,-128L34,-117L2,-106Z'))}],
  ['A bobble hat',q=>{sun(q,P2('M-56,-8C-58,-90 58,-90 56,-8Z'),1,8);for(let i=-2;i<3;i++)ln(q,`M${i*22},-22Q${i*17},-62 ${i*7},-74`,4,INK,.4);ln(q,'M-54,-10H54',19,RED);ln(q,'M-44,-10h1M-22,-10h1M0,-10h1M22,-10h1M44,-10h1',5,PALE,.7);dot(q,0,-86,19,RED)}],
  ['A kelp fringe',q=>{for(let i=0;i<11;i++){const x=-72+i*14;ln(q,`M${x*.45},${-34+Math.abs(x)*.16}C${x*.9},-52 ${x*1.35},-20 ${x*1.3+(i%2?8:-8)},${26+hash(i)*22}`,11,i%3?PALE:RED,.95)}oval(q,0,-34,26,9);q.fillStyle=PALE;q.fill()}],
  ['A teapot lid',q=>{sun(q,P2('M-66,-4C-60,-56 60,-56 66,-4Z'),1,8);ln(q,'M-74,-5H74',11,PALE);dot(q,0,-58,14,RED);for(let i=-1;i<2;i++){ln(q,`M${i*30},-22q8,-12 16,0q-8,12 -16,0`,4,INK,.6)}}],
  ['A crown of shells',q=>{sun(q,P2('M-60,0L-70,-56L-36,-28L-22,-74L0,-34L22,-74L36,-28L70,-56L60,0Z'),1,8);for(const[x,y]of[[-70,-58],[-22,-78],[22,-78],[70,-58]])dot(q,x,y,10,RED);ln(q,'M-54,-12H54',6,INK,.45)}]],
 [['A moustache',q=>{sun(q,P2('M4,-8C-20,-32 -52,-22 -64,4C-54,-4 -46,2 -30,8C-14,12 0,6 4,0C8,6 24,12 42,8C58,2 66,-4 78,4C64,-22 28,-32 4,-8Z'),1,7)}],
  ['A bubble pipe',q=>{ln(q,'M6,6C-26,20 -50,24 -66,10',9,PALE);sun(q,P2('M-92,-16H-54C-52,14 -60,26 -73,26C-88,26 -94,14 -92,-16Z'),1,7);ln(q,'M-92,-15H-54',7,RED);for(const[x,y,r]of[[-76,-36,10],[-58,-62,14],[-92,-84,8]]){oval(q,x,y,r,r);q.strokeStyle='#fff';q.lineWidth=4;q.stroke()}}],
  ['A rose',q=>{ln(q,'M34,16C4,20 -22,14 -50,-4',7,PALE);ln(q,'M-10,13l-6,18M8,17l10,-16',6,PALE);for(const[x,y,r]of[[-66,-12,24],[-76,-22,15],[-54,-24,14]])dot(q,x,y,r,RED);ln(q,'M-78,-12C-74,-30 -52,-28 -54,-12C-56,0 -70,-2 -66,-12',4,PALE,.9)}],
  ['A weed beard',q=>{for(let i=0;i<9;i++){const x=-34+i*15;ln(q,`M${x},${8-Math.abs(i-4)*3}q${(i%2?9:-9)},34 ${(i-4)*2},${78-Math.abs(i-4)*10}`,12,i%4===2?RED:PALE,.92)}}],
  ['A tin whistle',q=>{q.rotate(.22);sun(q,P2('M-104,-9H24V11H-104Z'),1,7);for(let i=0;i<5;i++)dot(q,-88+i*18,1,4.5,DEEP);ln(q,'M10,-9V11',9,RED);ln(q,'M-118,-26q-14,-8 -6,-24M-134,-4q-18,0 -22,-16',5,PALE,.8)}],
  ['A monocle',q=>{q.translate(27,-35);oval(q,0,0,33,33);q.fillStyle='rgba(255,255,255,.16)';q.fill();q.strokeStyle=PALE;q.lineWidth=8;q.stroke();ln(q,'M34,12C60,50 50,110 78,140',4.5,PALE);dot(q,79,144,8,RED)}]],
 [['A lighthouse',q=>{sun(q,P2('M-26,0L-18,-96H18L26,0Z'),1,8);ln(q,'M-24,-24H24',16,RED);ln(q,'M-20,-64H20',16,RED);sun(q,P2('M-20,-98H20V-126H-20Z'),.7,14);q.fillStyle=RED;q.fill(P2('M-26,-124L0,-148L26,-124Z'));q.fillStyle='rgba(255,255,255,.3)';q.fill(P2('M20,-112L120,-140V-84Z'))}],
  ['A deck chair',q=>{ln(q,'M-44,0L26,-62M34,0L-30,-56M-46,0H44',7,PALE);q.save();glow(q,6);q.strokeStyle=RED;q.lineWidth=15;q.stroke(P2('M26,-60Q2,-14 -30,-30'));q.restore();ln(q,'M62,0V-112',6,PALE);sun(q,P2('M4,-104C16,-152 108,-152 120,-104Z'),1,7);ln(q,'M46,-140L36,-105M78,-140L90,-105',9,RED)}],
  ['A small palm',q=>{sun(q,P2('M-26,0L-32,-30H32L26,0Z'),1,7);ln(q,'M-31,-28H31',8,RED);ln(q,'M0,-30C10,-66 -2,-90 6,-118',10,PALE);for(const[a,b]of[[-62,-104],[-50,-142],[4,-160],[60,-142],[72,-100]])ln(q,`M6,-118Q${a*.55+6},${b-14} ${a},${b+16}`,9,PALE,.95);dot(q,0,-112,8,RED);dot(q,14,-110,8,RED)}],
  ['A weather vane',q=>{ln(q,'M0,0V-100',7,PALE);ln(q,'M-40,-62H40',5,PALE);ln(q,'M-52,-102H40',7,PALE);q.fillStyle=RED;q.fill(P2('M-72,-102L-46,-118V-86Z'));sun(q,P2('M-28,-106C-22,-130 2,-120 12,-134C18,-148 36,-144 34,-130L46,-126L34,-120C32,-104 10,-102 -10,-104L-34,-128Z'),1,6)}],
  ['A tiny circus',q=>{sun(q,P2('M-60,0V-44L0,-104L60,-44V0Z'),1,8);q.fillStyle=RED;q.fill(P2('M-60,-44L0,-104L-28,-44V0H-60ZM60,-44L0,-104L28,-44V0H60Z'));q.fillStyle=DEEP;q.fill(P2('M-14,0C-12,-26 12,-26 14,0Z'));ln(q,'M0,-104V-134',5,PALE);q.fillStyle=PALE;q.fill(P2('M2,-134L30,-124L2,-114Z'))}],
  ['A clothes line',q=>{ln(q,'M-84,0V-92M84,0V-92',7,PALE);ln(q,'M-84,-88Q0,-66 84,-88',4,PALE);sun(q,P2('M-62,-82h34v40h-34Z'),1,5);q.fillStyle=RED;q.fill(P2('M-16,-76H16L24,-58L14,-54V-26H-14V-54L-24,-58Z'));sun(q,P2('M34,-78h12v26l16,10v12h-28Z'),1,5)}]],
 [['A ribbon',q=>{q.fillStyle=RED;q.save();glow(q,7);q.fill(P2('M0,0C-26,-40 -66,-36 -62,-4C-60,26 -24,24 0,0C24,24 62,26 64,-4C66,-36 26,-40 0,0Z'));q.restore();ln(q,'M-4,4L-26,56M6,4L24,58',13,RED);dot(q,0,0,13,PALE)}],
  ['A bell',q=>{ln(q,'M0,-30V-6',7,PALE);sun(q,P2('M-36,46C-30,34 -30,-10 0,-12C30,-10 30,34 36,46Z'),1,8);dot(q,0,54,10,RED)}],
  ['A barber’s sock',q=>{q.rotate(.28);q.save();const p=P2('M-44,-36H40V36H-44Z');sun(q,p,1,7);q.clip(p);for(let i=-3;i<5;i++)ln(q,`M${i*26-20},44L${i*26+18},-44`,12,RED);q.restore()}],
  ['Two balloons',q=>{ln(q,'M0,0C-6,-40 -30,-50 -26,-84M0,0C10,-36 26,-60 24,-112',4,PALE);sun(q,P2('M-28,-82C-60,-96 -56,-146 -28,-146C0,-146 4,-96 -28,-82Z'),1,8);q.save();glow(q,7);q.fillStyle=RED;q.fill(P2('M24,-110C-8,-124 -4,-174 24,-174C52,-174 56,-124 24,-110Z'));q.restore();ln(q,'M34,-160q8,8 6,18',4,PALE,.8)}],
  ['A lantern',q=>{ln(q,'M0,-34V-8',6,PALE);halo(q,0,26,70,.8,'pale');sun(q,P2('M-24,-4H24L30,50H-30Z'),.75,14);dot(q,0,26,13,RED);ln(q,'M-30,-5H30M-34,52H34',8,PALE)}],
  ['“Just washed”',q=>{ln(q,'M-40,-34L-52,6M40,-34L52,6',4,PALE);sun(q,P2('M-76,2H76V56H-76Z'),1,7);q.fillStyle=DEEP;q.font='italic 700 25px Georgia,serif';q.textAlign='center';q.textBaseline='middle';q.fillText('just',-34,29);q.fillStyle='#d8432f';q.fillText('washed',26,29)}]]
];
const TSAY=[['For the sun. There is a good deal of sun up there.','It has never sunk. It has never needed to.','Knitted by nine aunts, starting at both ends.','A little shorter than last time. There was no last time.','Somewhere there is a very cold pot of tea.','Heavy is the head. It was heavy before.'],['Now every remark sounds like an opinion.','Nothing but bubbles. It is mostly for thinking.','Held gently. Nobody has promised a tango.','It was going to come off. Then it was left on.','Only to be blown at boats.','The better to read the small fish.'],['Ships keep well away now. Very restful.','Free, mostly for gulls.','Now it counts as an island. There are forms for that.','It points at the wind. The wind has asked why.','Two shows a day. The fleas are professionals.','It never gets dry. That is not the point.'],['Wrapped. Not to be opened.','So that nobody is surprised.','One tail, one sock. It works out.','Diving takes a little longer now.','For whoever swims behind.','Already a little bit untrue.']],TASK=['And something for the top?','And for the face?','There is room on the back.','The tail should not go without.'];
/* where they sit on each guest: x, y, how large, turned */
const SITS=(()=>{const w=[[150,-126,1.15,-.14],[16,70,1.1,0],[430,-116,1.1,.16],[796,42,1,.1]],l=(...o)=>w.map((a,i)=>o[i]||a);return[l(),l([150,-122,1.15,-.12],0,[440,-112,1.1,.2]),l([70,-134,1.2,0],[10,148,1.3,0],[430,-120,1.1,.14]),l([14,-32,.85,0],[-46,34,.7,0],[250,-128,.95,0],[606,372,.9,.3]),l([170,-122,1.1,-.06]),l([170,-414,1.2,0],[170,-66,1,0],[420,-94,.8,.3],[170,404,1.1,0]),l([150,-122,1,-.06],[8,66,.9,0],[560,-50,.9,.24],[752,20,.9,.1]),l([150,-128,1.1,-.06]),l([262,-184,.95,0],[-30,128,1,0],[540,-110,1.1,0],[768,130,1,0]),l([190,-128,1.15,-.03]),l([180,-132,1.15,-.06])]})();
/* each guest is offered three of the six, always the same three */
const offers=(g,s)=>[0,1,2].map(i=>(g*2+s+i*(g%2?1:2)+(i>1&&g%2?1:0))%6).filter((x,i,a)=>a.indexOf(x)===i);
const wears=(q,g,sit)=>{const L=B.look[g];for(let m=0;m<(g===6?2:1);m++){q.save();if(m){q.translate(342,194);q.scale(-1,1)}for(let s=0;s<4;s++){if(L[s]<0||sit&&s===1&&g!==5||m&&!s/* they share the hat */)continue;const[x,y,z,a]=SITS[g][s];q.save();q.translate(x,y);q.rotate(a);const Z1=sit?z:z*1.3;q.scale(Z1,Z1);if(m&&s===3)q.scale(-1,1);TOUCH[s][L[s]][1](q);q.restore()}q.restore()}};
/* every guest is printed on a paper of its own: the same blue, left in the sun for longer or shorter, or washed in tea */
const PAPER=[0,['#1f8fb8',.5],['#3a3f9a',.5],['#1d8a72',.55],['#6a4bb0',.5],['#5d6f86',.62],['#1a6a9c',.3],['#2aa0a8',.5],['#1b7f8c',.55],['#7a5a3c',.55],['#5a4596',.5]];
const tint=(c,q,g)=>{const p=PAPER[g];if(!p)return;const[d,e]=mk(c.width,c.height,1);e.drawImage(c,0,0);q.save();q.setTransform(1,0,0,1,0,0);q.globalAlpha=p[1];q.globalCompositeOperation='color';q.fillStyle=p[0];q.fillRect(0,0,c.width,c.height);q.globalAlpha=1;q.globalCompositeOperation='destination-in';q.drawImage(d,0,0);q.restore()};

/* ---- the ending: how large she is */
let endT=0;const endLines=[[1.2,'You have been standing on her the whole time.'],[6,'She never said. You looked so busy.'],[10.5,'They all came to say thank you.'],[17,'“Nobody has ever asked how I was,” she says.'],[21.5,'“Light,” she says. “I am light.”']];
const endScene=q=>{const t=endT,z=mix(1.5,W>900?Math.min(W/1050,(B0-T0)/1570):Math.min(W/1050,.62),smooth(t/7)),cy=mix(B0+40,T0+(B0-T0)*(W<700?.42:W>900?.33:.4),smooth(t/7)),sea=cy-92*z;const G=q.createLinearGradient(0,0,0,H);G.addColorStop(0,'#061a40');G.addColorStop(.6,'#174a8d');G.addColorStop(1,'#061a40');q.fillStyle=G;q.fillRect(0,0,W,H);for(let i=0;i<90*W/390;i++){q.globalAlpha=clamp(t-2-hash(i)*5,0,1)*(.5+.5*Math.sin(t*2+i));dot(q,hash(i*11)*W,hash(i*13)*sea*.96,.7+hash(i*17)*1.6,'#fff')}q.globalAlpha=1;halo(q,Math.max(34,W*.09),T0+28,42,.8,'pale');dot(q,Math.max(34,W*.09),T0+28,15,'#fff');
 const cx=W/2-380*z;q.save();q.translate(cx,cy+Math.sin(t*.8)*4);q.scale(z,z);q.drawImage(BIG,-360,-300,1360,900);q.save();q.translate(54,20);eye(q,10,t>16?'bliss':t>4?'calm':'doze',.4,-.6,0,t);q.restore();
 const at=x=>-132+Math.pow((x-300)/300,2)*18;pole(q,470,at(470)+6,74,t);barber(q,410,at(410)+4,1.25,t,null);B.lodg.forEach((l,i)=>{q.save();q.translate(120+i*27,at(120+i*27)-10);lodger(q,l,t);q.restore()});for(let i=0;i<3;i++){q.save();q.translate(515+i*30,-104+i*8);shrimp(q,i,t,t>8);q.restore()}q.restore();
 if(t>7.5){const f=clamp((t-7.5)*1.5,0,1)*clamp((13-t)*.5,.25,1);q.save();q.globalAlpha=f*.9;for(let i=0;i<70;i++){const u=(hash(i)+t*.5)%1,a=(hash(i*3)-.5)*2,X=cx+230*z;dot(q,X+a*u*W*.4,sea-Math.sin(u*2.7)*Math.min(sea-T0-40,H*.42)*(.6+hash(i*7)*.4)+u*u*60,1.5+hash(i*5)*4.5,'#fff')}q.restore()}
 q.save();q.globalAlpha=.3;q.fillStyle='#0b2a5c';q.fillRect(0,sea+30*z,W,H);q.restore();q.save();q.strokeStyle='#dcecff';q.globalAlpha=.6;q.lineWidth=2;q.beginPath();for(let x=0;x<=W;x+=8)q.lineTo(x,sea+30*z+Math.sin(x*.03+t*1.6)*3);q.stroke();q.restore();
 const gu=grow(),ww=Math.min(W*.36,250)*gu,y0=cy+(W<700?330:250)*z,dy=Math.max(34,(B0-y0-ww*.2)/3.4);for(let i=0;i<10;i++){const a=clamp((t-10-i*.62)*1.1,0,1);if(a<=0)continue;const big=W>900,c=big?i%5/2:i===9?1:i%3,r=Math.floor(i/(big?5:3)),x=big?W*(.1+i%5*.2)+(r?40:-10):W*[.19,.5,.81][c]+(r%2?8:-8),yy=big?B0-(250-r*140-(i%2)*26)*gu:y0+r*dy+(c===1?dy*.3:0);q.save();q.globalAlpha=a;q.drawImage(pic(i),x-ww/2+(1-a)*(c-1||.6)*160,yy-ww*.2+Math.sin(t*1.3+i)*3,ww,ww*.5);q.restore()}
 for(const[a,s]of endLines){const b=clamp((t-a)*1.5,0,1)*clamp((a+4.2-t)*1.5,0,1);if(b>0){const S1=clamp(W/390*21,19,30),L=words(q,s,0,0,W-60,S1);q.save();q.globalAlpha=b;q.fillStyle='#fff';q.textAlign='center';L.forEach((l,i)=>q.fillText(l,W/2,T0+84+i*S1*1.25));q.restore()}}};
let BIG=null;const bigRock=()=>{const[c,q]=mk(1360,900,1);q.translate(360,300);guest(q,10,0);BIG=c};
/* small pictures of whole guests, kept once drawn */
const PIC={};const pic=g=>{if(!PIC[g]){const tusk=g===4,w=360,h=180,[c,q]=mk(w,h,2),s=g===5?.17:.222;q.translate(tusk?120:g===5?149:g===3?122:g===6?146:92,g===5?104:g===8?84:g===6?74:80);q.scale(s,s);guest(q,g,0,{small:1});const e=EYES[g];q.save();q.translate(e[0],e[1]);q.scale(1.5,1.5);eye(q,g,g===2?'bliss':'calm',.3,.1,0,0);q.restore();if(g===6||g===5){q.save();q.translate(g===6?288:286,g===6?214:20);q.scale(-1.5,1.5);eye(q,g,'calm',.3,.1,0,0);q.restore()}tint(c,q,g);wears(q,g);PIC[g]=c}return PIC[g]};

/* ---------- state */
const KEY='whales-barber-1';let S=null,B,mode='sit',on=false,raf=0,prev=0,acc=0,still=false,panel='',lastSave=0,blowT=0,gifts=[],only=0,speed=1;
try{B=mend(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){B=mend(null)}
const save=()=>{try{if(S&&mode==='sit'&&S.phase!=='blow'){const e=S.ev,h=S.hand;S.ev=[];S.hand=null;B.cur=JSON.parse(JSON.stringify(S));S.ev=e;S.hand=h;if(cleanParts)B.cur.clean=cleanParts}else B.cur=null;localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
const live=t=>{document.getElementById('live').textContent=t};
const wishes=s=>{const A=s.ask;if(!A||A.ok)return false;const L=ASK[A.end];speak(L[(s.seed+s.s)%3](NAME[s.it[A.i].k]),4.2);return true};
const sitDown=(s,back)=>{stopSong();S=s;mode='sit';B.last=s.g;still=false;panel='';cardEl.hidden=true;fly.length=rings.length=gulls.length=wiping.length=0;keyAt=-1;dipIn=0;allClean=allCleanTo=0;rush=null;spout=0;blowT=0;dip=reduced||back?0:1;dipTo=0;bestRun=0;cleanParts=s.clean||[];speech=null;dotAt=null;web=ripe=null;hintA=0;hint=null;mood='calm';ground();bake();if(!back){const w=W_[s.g];if(wishes(s))0;else if(s.n>0||s.night)speak(s.night?['It is late. Go on.','You are still up. Good.','Everything glows tonight. Do I?'][B.nights%3]:s.hard?'There is one spot. Nobody has ever reached it.':w.hi[s.s]);live(w.n+' is here.')}save()};

/* ---------- what happened */
const near0=o=>[fx+o.x*k,fy+o.y*k];
const feel=(m,t)=>{mood=m;moodT=t};
const talk=(a,p)=>{if(!speech&&Math.random()<p)speak(a[Math.floor(Math.random()*a.length)])};
const events=()=>{for(const e of S.ev.splice(0)){const o=e.i>=0?S.it[e.i]:null,w=W_[S.g];switch(e.k){
 case'free':{freeAt=clock;const[x,y]=near0(o);SND.free(o,e.run-1,e.q);if(navigator.vibrate&&!reduced)try{navigator.vibrate(e.q>1?14:7)}catch(z){}wiping.push({o,t:0});const R=reach(S,o,e.q);rings.push({o,R,t:0,d:.62});if(e.q>1)rings.push({o,R:SORT[o.k].r*2.1,t:0,d:.35,c:RED,w:7});bubble(x,y,e.q>1?12:6,70,k);
   if(o.k!=='lodg'){const a={...o,gone:0,lit:0,shake:0};fly.push({o:a,x:0,y:0,vx:(Math.random()-.5)*160,vy:-190-Math.random()*90-(o.k==='cork'?170:0),a:0,va:(Math.random()-.5)*7,s:1,t:0,d:1.25})}
   for(const i of e.l)S.it[i].hop=.25+gap(o,S.it[i])/500;for(const f of S.keep)if(gap(o,f)<=R)f.on=1.4;
   B.seen[o.k]=(B.seen[o.k]||0)+1;dotAt=null;if(e.find){const i=S.g*2+(S.s>1?1:0);gulls.push({x:o.x,y:o.y,i,t:0,d:2.6});SND.pearl(2);feel('oh',1.6)}
   if(e.q>1){feel('bliss',.9);if(S.n>0)talk(SWEET,.12)}else if(e.run%4===0)feel('bliss',.8);if(e.run>=5&&!speech&&S.n>0)talk(w.mid,.16);break}
 case'swim':case'full':cleanParts[S.part]=e.clean?1:0;allCleanTo=1;if(e.clean){SND.line(S.part);feel('bliss',2.2);for(const f of[[60,80],[280,90],[170,190],[80,280],[260,270]])rings.push({o:{x:f[0],y:f[1]},R:120,t:-hash(f[0])*.4,d:.9,w:4});bubble(W/2,fy+FH*k*.5,26,170,k*1.2)}else{SND.line(S.part,.09,.1);feel('calm',1)}if(e.k==='swim'){dipIn=.45}else if(e.clean||1)hintWait=.9;break;
 case'patch':keyAt=-1;allClean=allCleanTo=0;wiping.length=0;fly.length=0;dip=1;dipTo=0;baking=bakes();web=null;save();if(!wishes(S)&&S.n>0&&Math.random()<.5)speak(w.mid[S.part%4]);break;
 case'hush':SND.hush();if(e.run>1)feel('huh',1);if(S.n>1)talk(w.mid,.12);break;
 case'wish':speak(KIND_[S.seed%3],1.8);SND.pearl(3);SND.pearl(5);feel('bliss',1.6);for(let j=0;j<3;j++)rings.push({o,R:60+j*26,t:-j*.09,d:.7,c:RED,w:4});break;
  case'unwish':speak(NEVER[S.seed%2],1.6);feel('huh',.8);break;
  case'nibin':{SND.echo();if(!B.seen.nib&&S.n>2)speak('That is Nib. Give him a tap, he likes to help.',3.4);break}
  case'mend':{rush={t:0,l:e.l.map(i=>S.it[i])};SND.shiver();SND.pearl(2);feel('oh',1.2);for(const i of e.l){const b=S.it[i];b.hop=.3+Math.random()*.3;rings.push({o:b,R:SORT[b.k].r*2,t:-Math.random()*.4,d:.6,c:RED,w:5})}if((B.seen.mend=(B.seen.mend||0)+1)<4)speak('Nib! He has lit them all.',2.2);break}
  case'nib':{B.seen.nib=(B.seen.nib||0)+1;SND.pearl(1);SND.bit({k:'weed',s:1},2);const[x,y]=[fx+e.x*k,fy+e.y*k];bubble(x,y,10,80,k);if(B.seen.nib<4)speak('He waits here. If the breath breaks, he mends it.',3);break}
  case'colonel':colAt={i:e.i,t:1.7};SND.bit(o,2);B.seen.col=1;break;
 case'shiver':shiverT=.6;SND.shiver();feel('bliss',1.2);speak(S.g===1?'Hee hee HEE.':'Brrr. Oh, that is lovely.',1.6);sinkV+=60;break;
 case'echo':rings.push({o,R:reach(S,o,e.q),t:0,d:.9});SND.echo();break;
 case'bit':if(!e.same){SND.bit(o,e.n||1);o.shake=.25;const[x,y]=near0(o);bubble(x,y,2,40,k);if(e.sweet)rings.push({o,R:40,t:0,d:.3,c:RED,w:6})}break;
 case'string':SND.string(e.n);o.tw=o.tw||[];break;
 case'ready':SND.ready();break;case'grip':SND.tick();break;
 case'early':o.shake=.4;SND.clamp();break;
 case'late':o.shake=.6;SND.late();feel('huh',1);talk(HUH,.4);sinkV+=40;break;
 case'clamp':case'suck':case'tight':case'dull':o.shake=.5;SND.clamp();if(e.k!=='dull')feel('huh',.8);talk(HUH,.12);break;
 case'slip':o.shake=.5;SND.slip();feel('huh',.8);talk([HUH[3]],.6);break;
 case'under':for(const i of e.by)S.it[i].shake=.6;SND.clamp();break;
 case'keep':S.keep[e.f].on=1;SND.tick();if(S.g===3)talk(['Not that one, dear.','That one is a tulip, dear.'],.7);else speak(w.mid[0]);break;
 case'skin':{rings.push({o:{x:e.x,y:e.y},R:26,t:0,d:.4,w:2});if((e.y<70)&&Math.hypot(e.x-(S.flip?286:54),e.y-20)<44){blink=1;blinkT=.18;feel('huh',.5)}break}
 case'lift':SND.ready();feel('oh',1);break;case'back':SND.clamp();break;
 case'home':{const[x,y]=rockTop(HOMES[S.g%10][0]);bubble(x,y,14,60,1);if(!B.lodg.includes(S.g)&&S.g<10&&!S.hard&&!S.night)B.lodg.push(S.g);SND.pearl(1);break}
 case'blow':{spout=.01;SND.blow();feel('bliss',3);dotAt=null;const r=settle(B,S);blowT=2.5;B.cur=null;gifts=giftList(r);if(r.end)gifts=[{end:1}];else if(r.first&&!S.hard&&!S.night)B.due=[S.g,S.s];B.more=gifts.filter(x=>x.i>=0);try{localStorage.setItem(KEY,JSON.stringify(B))}catch(z){}break}
 }}};
let allCleanTo=0,dipIn=0,hintWait=0,blinkT=0;

/* ---------- cards. Few words, no scrolling, nothing starts by itself */
const cardEl=document.getElementById('card');
/* a card ends above the barber's hat when there is room; when there isn't, everybody on the rock steps aside */
const cardH=()=>{const a=rockY-36-T0-6;return Math.min(a>=420?a:B0-T0-54,720)},roomy=()=>wide()||rockY-42-T0>=420;
/* a computer window: menus lie side by side across it, single cards sit in the middle, and everything grows with it */
const wide=()=>W>=900&&B0-T0>=470,grow=()=>wide()?clamp(Math.min(W/1280,(B0-T0)/800),.8,1.7):1;
const cardPlace=()=>{const w=wide(),u='zoom' in cardEl.style?grow():1,mid=panel==='gift'||panel==='friend'||panel==='endcard',s=cardEl.style;cardEl.classList.toggle('wide',w);cardEl.classList.toggle('mid',w&&mid);s.zoom=u===1?'':u;s.top=(T0+6)/u+'px';s.height=(w?rockY-T0-(mid?20:42):cardH())/u+'px'};
const el=(tag,cls,txt,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;for(const x of kids)if(x)e.appendChild(x);return e};
const btn=(cls,txt,act,...kids)=>{const b=el('button',cls,txt,...kids);b.addEventListener('click',()=>{if(shut())return;wake();act()});return b};
/* a card that has only just come up takes no taps meant for the game */
let cardAt=0;const shut=()=>clock-cardAt<.25;
const pict=(w,h,f,css)=>{const[c,q]=mk(w,h,2);f(q);c.style.width=w+'px';c.style.height=h+'px';if(css)c.style.objectFit='contain';return c};
const show=(name,...kids)=>{if(name!=='gift'&&name!=='friend')stopSong();panel=name;cardAt=clock;cardEl.replaceChildren(...kids);cardEl.hidden=false;cardEl.classList.remove('in');void cardEl.offsetWidth;cardEl.classList.add('in');cardPlace();P=null};
const pearls3=n=>pict(120,34,q=>{for(let i=0;i<3;i++){if(i<n)pearl(q,24+i*36,17,13);else{q.strokeStyle=PALE;q.globalAlpha=.5;q.lineWidth=1.6;q.setLineDash([3,4]);oval(q,24+i*36,17,12,12);q.stroke();q.setLineDash([]);q.globalAlpha=1}}});
const head=()=>{let t=nextTool(B),i=t?TOOL.indexOf(t):0,from=t?TOOL[i-1].at:0,own=0;const a=el('div','top');if(!t){i=PROP.findIndex(x=>x>B.pearls);if(i>=0){own=1;t={at:PROP[i]};from=i?PROP[i-1]:TOOL[8].at}}a.append(pict(28,28,q=>pearl(q,14,14,12)),el('b','',String(B.pearls)));if(t){const b=el('div','bar'),f=el('i');f.style.width=clamp((B.pearls-from)/(t.at-from)*100,3,100)+'%';b.append(f);a.append(b,pict(36,40,q=>{if(own){q.lineCap=q.lineJoin='round';q.translate(...[[18,20],[18,30],[20,34],[9,36],[18,18],[18,30]][i]);const z=[.36,.6,.78,.78,.6,.8][i];q.scale(z,z);PROPD[i](q,1);return}q.translate(18,20);ticon(q,i)}),el('b','',String(t.at)))}return a};
/* what a sitting brought: a pearl for each good breath, and one for each thing besides */
const paid=r=>{const e=el('div','paid','',pearls3(r.p));if(r.wish)e.append(el('span','','+1 for the favor'));if(r.oy)e.append(el('span','','+'+r.oy+' out of an oyster'));if(r.nib)e.append(el('span','','+1 from Nib'));return e};
const giftList=r=>{const L=[r.first&&!S.hard&&!S.night?{pic:'touch',g:S.g,s:S.s,r}:{r}];if(r.find>=0)L.push({pic:'find',i:r.find});if(r.lodger>=0)L.push({pic:'lodg',i:r.lodger});if(r.song)L.push({pic:'song',i:S.g});for(const t of r.tools)L.push({pic:'tool',i:TOOL.findIndex(x=>x.id===t)});for(const i of r.props)L.push({pic:'prop',i});if(r.help>=0)L.push({pic:'help',i:r.help});return L};
/* after the card the whole guest swims past once, in everything it has on. A tap hurries it along */
let off=null,offX=0;const swimOff=(g,line)=>{off={g,t:0,d:clamp(2.5+line.length*.03,3.1,4.8)};speech={t:line,at:0,d:off.d-.1};mode='off';panel='';cardEl.hidden=true;cardAt=clock;if(S)SND.line(0,.12,.17);live(W_[g].n+': '+line)};
const drawOff=q=>{const u=off.t/off.d,w=Math.min(W*.92,(rockY-T0)*1.5,760),c=pic(off.g),e=reduced?.5:u<.4?smooth(u/.4)*.5:u<.62?.5+(u-.4)*.16:.535+Math.pow((u-.62)/.38,2)*.6,x=mix(W+w*.55,-w*.55,e),y=mix(T0+60,rockY-30,.5)+Math.sin(off.t*2.2)*8-(e>.53?(e-.53)*W*.16:0);offX=x;q.save();if(reduced)q.globalAlpha=clamp(u*5,0,1)*clamp((1-u)*5,0,1);q.translate(x,y);q.rotate(reduced?0:Math.sin(off.t*2.6)*.035+(e-.5)*.1);halo(q,0,0,w*.62,.35,'pale');q.drawImage(c,-w/2,-w/4,w,w/2);q.restore();if(!reduced&&Math.random()<.35)bubble(x+w*.28,y,1,50,k)};
const nextGift=()=>{const g=gifts.shift();B.more=(g?[g,...gifts]:[]).filter(x=>x.i>=0);if(!g){bay();return}save();if(g.end){S=null;mode='end';endT=0;panel='';cardEl.hidden=true;bigRock();for(let i=0;i<10;i++)pic(i);SND.song(0);return}
 if(g.pic==='touch'){if(g.r)for(let i=0;i<g.r.p;i++)setTimeout(()=>SND.pearl(i),250+i*170);dress(g.g,g.s,()=>{B.due=null;save();swimOff(g.g,W_[g.g].by[g.s])},offers(g.g,g.s),0,g.r);return}
 const box=el('div','gift'),more=btn('b red',g.r?'Goodbye!':gifts.length?'Next':'To the bay',g.r?()=>swimOff(S.g,S.night?'Good night. Mind the step. There is no step.':S.hard?(g.r.p===3?'You reached it. YOU reached it.':'Nearly nobody gets that far in.'):W_[S.g].by[S.s]):nextGift),av=cardH(),ph=clamp(av*.34,80,200);
 if(g.r){const r=g.r,w=W_[S.g];const c=el('canvas');c.width=720;c.height=360;c.getContext('2d').drawImage(pic(S.g),0,0);c.style.width=ph*2+'px';c.style.objectFit='contain';box.append(c,el('h2','',w.n),paid(r),el('div','s',r.b===S.parts?'One breath each time. Not a note missing.':'Done in '+r.b+' breaths.'));for(let i=0;i<r.p;i++)setTimeout(()=>SND.pearl(i),250+i*170)}
 else{SND.card();const P1={find:q=>{halo(q,60,60,58,.5,'pale');q.translate(60,60);q.scale(2.5,2.5);icon(q,g.i,'#fff')},lodg:q=>{q.translate(60,62);q.scale(2.4,2.4);lodger(q,g.i,1)},tool:q=>{halo(q,60,60,58,.4,'pale');q.translate(60,60);q.scale(2.3,2.3);ticon(q,g.i,'#fff')},prop:q=>{halo(q,60,60,58,.4,'pale');q.lineCap=q.lineJoin='round';q.translate(...[[60,62],[60,86],[62,96],[32,110],[60,56],[60,90]][g.i]);const z=[1.2,1.9,2.3,2.1,1.9,2.3][g.i];q.scale(z,z);PROPD[g.i](q,1)},help:q=>{q.translate(58,64);q.scale(3,3);shrimp(q,g.i,1)}}[g.pic];
  if(g.pic==='song'){const c=el('canvas');c.width=720;c.height=360;c.getContext('2d').drawImage(pic(g.i),0,0);c.style.width=ph*2+'px';c.style.objectFit='contain';box.append(c,el('h2','',W_[g.i].n),el('p','','is as clean as the day the sea was new. This is the whole song.'));SND.song(g.i)}
  else{const c=pict(120,120,P1);c.style.width=c.style.height=ph+'px';const X={find:FIND_,lodg:LODG_,tool:TOOL_,prop:PROP_,help:HELP_}[g.pic][g.i];box.append(c,el('h2','',X[0]),el('p','',X[1]));if(g.pic==='find')box.append(el('div','s','It was under there all along.'));if(g.pic==='lodg')box.append(el('div','s','Lives on your rock now.'));if(g.pic==='prop')box.append(el('div','s','For the shop. It stands on the rock.'));if(g.pic==='tool'){box.append(btn('b','Use it',()=>{B.tool=TOOL[g.i].id;save();nextGift()}))}}}
 show('gift',box,el('div','foot','',more));live(box.textContent)};
/* a small picture of a touch, as large as its cell lets it be: measured once by looking at what was painted */
const FITS={};const tpic=(s,i)=>{let f=FITS[s+'.'+i];const go=q=>{q.lineCap=q.lineJoin='round';TOUCH[s][i][1](q)};if(!f){const[c,q]=mk(340,340,1);q.translate(170,200);go(q);const d=q.getImageData(0,0,340,340).data;let a=340,b=340,x=0,y=0;for(let j=3,n=0;j<d.length;j+=4,n++)if(d[j]>90){const u=n%340,v=n/340|0;if(u<a)a=u;if(u>x)x=u;if(v<b)b=v;if(v>y)y=v}f=FITS[s+'.'+i]=[(a+x)/2-170,(b+y)/2-200,Math.min(76/(x-a+1),66/(y-b+1),.62)]}return pict(84,76,q=>{q.translate(42,38);q.scale(f[2],f[2]);q.translate(-f[0],-f[1]);go(q)})};
/* choosing a finishing touch: tap one and the guest tries it on. Tap it again and it comes off */
const portrait=(g,ph)=>{const c=el('canvas','bob');c.width=720;c.height=360;c.getContext('2d').drawImage(pic(g),0,0);c.style.width=ph*2+'px';c.style.objectFit='contain';return c};
const dress=(g,s,done,list,tabs,r)=>{const L=B.look[g];if(!tabs&&L[s]<0){L[s]=list[0];delete PIC[g];save()}const av=cardH(),box=el('div','gift dress'),h=portrait(g,clamp(av*(tabs?.25:.3),70,210)),G=el('div','grid'),line=el('p','',L[s]<0?TASK[s]:TSAY[s][L[s]]);let go1;
 const C=list.map(i=>{const T=TOUCH[s][i],b=btn('cell','',()=>{L[s]=L[s]===i?-1:i;delete PIC[g];save();const q=h.getContext('2d');q.clearRect(0,0,720,360);q.drawImage(pic(g),0,0);h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop');if(L[s]<0)SND.no();else{SND.pearl(i%4);SND.pearl(i%4+1)}mark1()},tpic(s,i),el('span','',T[0]));return b});
 const mark1=()=>{C.forEach((b,j)=>{b.classList.toggle('on',L[s]===list[j]);b.setAttribute('aria-pressed',L[s]===list[j])});line.textContent=L[s]<0?TASK[s]:TSAY[s][L[s]];go1.textContent=tabs?'Done':L[s]<0?'Just clean, then':'That is the one';live(line.textContent)};
 go1=btn('b red','',done);G.append(...C);box.append(h,el('h2','',W_[g].n),...r?[paid(r)]:[],line);if(r)line.className='ask';if(tabs){const t=el('div','foot');t.style.width='100%';['Top','Face','Back','Tail'].slice(0,g===10?3:4).forEach((n,i)=>t.append(btn('b'+(i===s?' sel':''),n,()=>dress(g,i,done,list,1))));box.append(t)}box.append(G);show('gift',box,el('div','foot','',tabs?null:btn('b small','Nothing',()=>{L[s]=-1;delete PIC[g];save();done()}),go1));mark1()};
const tides=(g)=>{const a=B.sit[g],e=el('em');for(let i=0;i<(g===10?3:4);i++){const u=el(a[i]===3?'u':'span','',a[i]?'●':'○');u.style.cssText='position:static;font-size:15px';e.append(u)}return e};
const row=(g,sub,act,em)=>{const b=btn('row','',act),c=el('canvas');c.width=720;c.height=360;c.getContext('2d').drawImage(pic(g),0,0);b.append(c,el('span','',W_[g].n),el('small','',sub),em||tides(g));b.setAttribute('aria-label',W_[g].n+'. '+sub);return b};
const go=(g,o)=>{B.seen.bay=1;if(!B.met.includes(g))B.met.push(g);sitDown(seat(B,g,o))};
const bay=()=>{mode='bay';S=null;ground();const w=waiting(B),rows=el('div','rows');
 if(w.length)for(const g of w)rows.append(g===10?row(10,B.sit[10][0]?'“If there is time.”':'“I did not want to interrupt.”',()=>go(10)):row(g,W_[g].a,()=>go(g)));
 else rows.classList.add('one'),rows.append(btn('row','',()=>{let g=Math.floor(hash(B.nights*3+1)*10);go(g,{night:1})}),el('div','say','Everybody has been. At night they come back, and everything glows.'));
 if(!w.length){const b=rows.firstChild,c=el('canvas');c.width=720;c.height=360;const q=c.getContext('2d');q.globalAlpha=.9;q.drawImage(pic(Math.floor(hash(B.nights*3+1)*10)),0,0);b.append(c,el('span','','The night bay'),el('small','',B.bestN?'Longest breath: '+B.bestN:'Somebody is out there'))}
 const foot=el('div','foot'),i=TOOL.findIndex(t=>t.id===B.tool);if(B.pearls>=5)foot.append(btn('b','',tools,pict(34,38,q=>{q.translate(17,19);q.scale(.85,.85);ticon(q,i)}),el('span','','Tool')));if(B.finds.length||B.lodg.length)foot.append(btn('b','Shelf',()=>shelf(0)));if(GUEST.some((_,g)=>g<10&&doneG(B,g)))foot.append(btn('b','Friends',()=>friends(0)));
 show('bay',head(),rows,foot);save()};
const tools=()=>{const G=el('div','grid'),line=el('div','say',TOOL_[TOOL.findIndex(t=>t.id===B.tool)][1]);TOOL.forEach((t,i)=>{const own=ownTool(B,i),c=btn('cell'+(B.tool===t.id?' on':''),'',()=>{if(!own){SND.no();line.textContent='At '+t.at+' pearls. You have '+B.pearls+'.';return}SND.tap();B.tool=t.id;save();tools()},pict(44,44,q=>{q.translate(22,22);q.globalAlpha=own?1:.35;ticon(q,i)}),el('span','',own?TOOL_[i][0]:t.at+' pearls'));G.append(c)});show('tools',head(),G,line,el('div','foot','',btn('b red','Back',bay)))};
const shelf=p=>{const G=el('div','grid four'),all=[...FIND_.map((x,i)=>['f',i,B.finds.includes(i)]),...LODG_.map((x,i)=>['l',i,B.lodg.includes(i)])],line=el('div','say','What was under it all.');for(let i=p*12;i<Math.min(all.length,p*12+12);i++){const[t,j,own]=all[i],X=(t==='f'?FIND_:LODG_)[j];G.append(btn('cell','',()=>{if(own){SND.pearl(j%4);line.textContent=X[0]+'. '+X[1]}else{SND.no();line.textContent='Still on somebody. '+(t==='f'?W_[j>>1].n+', perhaps.':W_[j].n+', perhaps.')}},pict(50,50,q=>{q.translate(25,25);if(!own){q.globalAlpha=.45;q.setLineDash([3,5]);q.strokeStyle=PALE;q.lineWidth=1.6;oval(q,0,0,15,15);q.stroke()}else if(t==='f'){q.scale(1.05,1.05);icon(q,j)}else lodger(q,j,1)})))}
 const n=Math.ceil(all.length/12);show('shelf',head(),G,line,el('div','foot','',btn('b','Page '+(p+1)+' of '+n,()=>shelf((p+1)%n)),btn('b red','Back',bay)))};
let turnPage=null;
const friends=p=>{const L=[];for(let g=0;g<10;g++)if(doneG(B,g))L.push(g);if(B.end)L.push(10);const n=Math.ceil(L.length/3),R=el('div','rows');for(const g of L.slice(p*3,p*3+3))R.append(row(g,'Sing it again, or one more visit',()=>friend(g)));show('friends',head(),R,el('div','foot','',n>1?btn('b','Page '+(p+1)+' of '+n,()=>friends((p+1)%n)):null,btn('b red','Back',bay)))};
const friend=g=>{const box=el('div','gift'),c=el('canvas'),ph=clamp((B0-T0)*.2,60,150);c.width=720;c.height=360;c.getContext('2d').drawImage(pic(g),0,0);c.style.width=ph*2+'px';c.style.objectFit='contain';SND.song(g);box.append(c,el('h2','',W_[g].n));const V=el('div','foot');V.style.width='100%';for(let s=0;s<(g===10?3:4);s++)V.append(btn('b','',()=>go(g,{s}),el('span','',B.sit[g][s]===3?'★':String(B.sit[g][s])),pict(20,20,q=>pearl(q,10,10,8))));box.append(el('div','s','Come again for more pearls'),V);if(g<10)box.append(btn('b','',()=>go(g,{s:3,hard:1}),el('span','','The itch nobody can reach'),B.hard[g]?pearls3(B.hard[g]):null));box.append(btn('b','A different hat, perhaps?',()=>dress(g,0,()=>friend(g),[0,1,2,3,4,5],1)));show('friend',box,el('div','foot','',btn('b red','Back',()=>friends(0))))};
const endCard=()=>{mode='bay';B.saw=1;save();S=null;ROCK=null;rock();const box=el('div','gift');box.append(el('h2','','The Whale’s Barber'),el('p','','She will stay where she is. She likes the company.'),el('p','s','The bay is open at night now. Things glow.'));show('endcard',box,el('div','foot','',btn('b red','To the bay',bay)))};

/* ---------- the drawn hand: each move once, when it is needed, without words */
let hint=null,hintA=0,hintT=0;
const heed=o=>{const A=S.ask;if(!A||A.ok)return true;if(A.end===1)return o.id!==A.i||S.it.filter(b=>!b.gone).length<2;if(A.end===2)return!A.half||o.id===A.i||o.id===A.j;return S.it.some(b=>b.gone)||o.id===A.i};
const teach=dt=>{let h=null;if(mode==='sit'&&S&&!P&&!still&&dip<.05){if(S.phase==='full'){if(!(B.seen.full>1)&&S.wait>hintWait+.3)h={k:'press',x:170,y:190,f:1}}else if(S.phase==='work'){if(S.carry>=0){const[x,y]=rockTop(.36);if(S.idle>1||!B.seen.lodg)h={k:'tap',x:(x-fx)/k,y:(y-fy)/k}}
  else if(S.idle>(S.first?.9:1.7)){const A=S.it.filter(o=>isOpen(S,o)&&!(B.seen[o.k]>(o.k==='barn'?1:0))&&heed(o));const o=A.find(o=>o.lit>0)||(!S.it.some(o=>o.lit>0&&isOpen(S,o))?A[0]:null);if(o){const how=SORT[o.k].how;let x=o.x,y=o.y,kk={hold:'press',pull:'press',peel:'slide',turn:'slide',harp:'slide',rock:'rock'}[how]||'tap';if(how==='wait'&&!upNow(S,o))kk='over';if(how==='round'){let i=0;for(const j of[0,1,2,3])if(!(o.p>>j&1)&&(!o.p||o.p>>((j+3)%4)&1)){i=j;break}[x,y]=lugAt(o,i)}if(how==='knots')[x,y]=knotAt(o,o.p);if(how==='ring'&&o.p&&Math.abs(swing(S,o))<.5)kk='over';if(how==='tap')[x,y]=crabAt(S,o);h={k:kk,x,y,o}}}}}
 if(h){if(!hint||hint.k!==h.k&&!(/tap|over/.test(hint.k)&&/tap|over/.test(h.k))||Math.hypot(hint.x-h.x,hint.y-h.y)>30)hintT=0;hint=h}hintA=clamp(hintA+(h?dt*5:-dt*9),0,1);hintT+=dt;
 /* Dot shows where to begin again */
 if(mode==='sit'&&S&&S.phase==='work'&&S.help>0&&!dotAt&&!S.hand&&S.idle>2.4&&!S.it.some(o=>o.lit>0&&isOpen(S,o))&&S.took>=0&&S.carry<0){const A=S.ask&&!S.ask.ok?S.ask:null,p=path(S,A?S.it.filter(o=>isOpen(S,o)&&heed(o)):null,700);if(p.length)dotAt={i:p[0]}}};
const drawHint=q=>{if(hintA<=0||!hint)return;const x=fx+hint.x*k,y=fy+hint.y*k,t=hintT,a=hintA;if(hint.k==='press'){const c=t%1.9;hand(q,x,y,c>.35&&c<1.35,a);if(c>.35&&c<1.35){q.save();q.strokeStyle='#fff';q.lineWidth=4;q.globalAlpha=a;q.beginPath();q.arc(x,y,28,-1.57,-1.57+TAU*clamp((c-.35)/.8,0,1));q.stroke();q.restore()}}else if(hint.k==='tap')hand(q,x,y,t%.8>.5,a);else if(hint.k==='over')hand(q,x,y,0,a);else{const u=hint.k==='rock'?Math.sin(t*5)*.5+.5:smooth((t%1.5)/1),dx=(-46+u*92);q.save();q.globalAlpha=a*.75;ln(q,`M${x-46},${y}H${x+dx-16}`,5,'#fff');q.restore();hand(q,x+dx,y,1,a*(hint.k==='rock'?1:clamp((1.5-t%1.5)*4,0,1)))}};

/* ---------- touch: tap, hold, sideways. Up and down is never ours */
let P=null,SNAP='';const now=()=>performance.now();
const F=(x,y)=>[(x-fx)/k,(y-fy)/k];
const begun=(x,y)=>{const[u,v]=F(x,y);lastXY=[clamp(u,-30,FW+30),clamp(v,-40,FH+20)];const e=S.ev,h=S.hand;S.ev=[];SNAP=JSON.stringify(S);S.ev=e;S.hand=h;const home=y>rockY-6;const o=touch(S,u,v,home);if(o&&o!=='blow'&&o!=='home')arm=Math.max(arm,.6);P&&(P.hit=o);events()};
const takeBack=()=>{const p=P;P=null;if(!p)return;if(mode==='sit'&&S&&S.phase!=='blow'){if(now()-p.t<250&&!p.slid&&p.game){const run=S.run;S=JSON.parse(SNAP);for(const a of[fly,rings,wiping,gulls])a.length=0;dipIn=0;dip=dipTo=0;allClean=0;allCleanTo=S.phase==='full'?1:0;film();dotAt=null;ripe=web=null}else dropHand(S);still=true}};
const down=e=>{if(P||e.button>0)return;wake();if(e.target.closest&&e.target.closest('#snd'))return;P={id:e.pointerId,x:e.clientX,y:e.clientY,t:now(),slid:0};if(mode==='end'){if(endT>3)P.end=1;return}if(mode==='off'){P.off=1;return}if(mode==='bay'||panel)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}still=false;if(dip>.35||blowT)return;P.game=1;begun(e.clientX,e.clientY)};
const move=e=>{if(!P||e.pointerId!==P.id)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;if(!P.slid&&now()-P.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){takeBack();return}if(!P.game||!S||!S.hand)return;if(S.hand.x!==undefined){if(Math.abs(dx)>4)P.slid=1;const[u]=F(e.clientX,0);lastXY=[clamp(u,-20,FW+20),lastXY[1]];slide(S,u);events()}};
const up=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;if(p.off){if(mode==='off'&&off.t>.35)off.t=Math.max(off.t,off.d*.66);return}if(p.end){if(mode==='end')endCard();return}if(p.game&&S&&mode==='sit'){if(S.phase==='full'&&S.fill>.3)B.seen.full=(B.seen.full||0)+1;letGo(S);events()}};
const cancel=e=>{if(P&&e.pointerId===P.id)takeBack()};
addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const setMute=v=>{B.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();document.getElementById('snd').setAttribute('aria-label',v?'Sound is off':'Sound is on');sndIcon();save()};
document.getElementById('snd').addEventListener('click',()=>setMute(!B.mute));
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if((e.key==='n'||e.key==='N')&&mode==='sit'&&S&&S.nib&&!S.hand&&!panel&&dip<.35&&S.phase==='work'){still=false;touch(S,S.nib.x,S.nib.y);events()}else if(e.key==='m'||e.key==='M'){if(!e.repeat)setMute(!B.mute)}else if(e.key==='Escape'&&mode==='bay'&&panel!=='bay'&&panel!=='gift'&&panel!=='endcard')bay();
 else if(mode==='off'&&/^(Enter| )$/.test(e.key)&&!e.repeat){e.preventDefault();off.t=Math.max(off.t,off.d*.62)}
 else if(mode==='sit'&&!panel&&S&&/^(Arrow|Enter| )/.test(e.key)&&!(document.activeElement&&document.activeElement.id==='snd')){e.preventDefault();wake();still=false;if(/Arrow/.test(e.key)){const h=S.hand;if(h&&h.x!==undefined&&/Left|Right/.test(e.key)){slide(S,h.x+(e.key==='ArrowLeft'?-13:13));events();return}if(h)return;keyMove(e.key)}else if(!e.repeat&&S.hand&&S.hand.x!==undefined){letGo(S);events()}else if(!e.repeat&&!P&&dip<=.35&&!blowT){P={id:-1,x:0,y:0,t:now(),slid:0,game:1,key:e.key};const o=S.it[keyAt];let x=170,y=190;if(S.carry>=0)y=FH+40;else if(o&&!o.gone){[x,y]=o.k==='rope'?knotAt(o,o.p):o.k==='crab'?crabAt(S,o):[o.x,o.y];if(o.k==='cup')for(let i=0;i<4;i++)if(!(o.p>>i&1)&&(!o.p||o.p>>((i+3)%4)&1||o.p>>((i+1)%4)&1)){[x,y]=lugAt(o,i);break}}begun(fx+x*k,fy+y*k);if(S.hand&&S.hand.x!==undefined)P=null}}});
addEventListener('keyup',e=>{if(P&&P.id===-1&&P.key===e.key){P=null;if(S&&mode==='sit'){letGo(S);events()}}});
let keyAt=-1;const keyMove=key=>{const A=S.it.filter(o=>isOpen(S,o)),c=S.it[keyAt]||{x:170,y:180};let b=null,d=1e9;const[ux,uy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];for(const o of A){if(o===c)continue;const X=o.x-c.x,Y=o.y-c.y,f=X*ux+Y*uy,s=Math.abs(X*uy)+Math.abs(Y*ux);if(f<4)continue;if(f+s*2<d){d=f+s*2;b=o}}if(!b)b=A.filter(o=>o!==c).sort((p,q)=>Math.hypot(p.x-c.x,p.y-c.y)-Math.hypot(q.x-c.x,q.y-c.y))[0];if(b){keyAt=b.id;rings.push({o:b,R:SORT[b.k].r+14,t:0,d:.9,w:4});lastXY=[b.x,b.y]}};
addEventListener('blur',()=>{P=null;if(S)dropHand(S)});

/* ---------- time */
const tick=dt=>{clock+=dt;if(mode==='off'&&speech)speech.at=off.t;if(mode==='off'&&(off.t+=dt)>off.d){off=null;speech=null;mode='bay';nextGift()}
 if(mode==='end'){endT+=dt;if(endT>27)endCard()}
 if(mode==='sit'&&S){if(!still&&!panel){acc+=dt*speed;let n=0;while(acc>=DT&&n++<8*Math.max(1,speed)){acc-=DT;if(dip<.35||S.phase!=='work')step(S);if(S.ev.length)events()}if(acc>DT*8)acc=0;if(S.phase==='work'&&S.idle>.12&&!P){const t0=now();while(now()-t0<2.5&&!ahead(S));}}
  if(baking&&baking.next().done)baking=null;if(dipIn>0&&(dipIn-=dt)<=0)dipTo=1;dip=baking?1:dipTo>dip?Math.min(1,dip+dt*1.7):Math.max(dipTo,dip-dt*(dip>.5?1.5:1.9));
  if(blowT>0){spout+=dt;if((blowT-=dt)<=0){blowT=0;spout=0;nextGift();if(!S)return}}
  allClean+=(allCleanTo-allClean)*Math.min(1,dt*5);
  for(let i=wiping.length;i--;){const w=wiping[i];w.t+=dt;wipe(w.o,.22);if(w.t>.35)wiping.splice(i,1)}
  for(const o of S.it){if(o.shake>0)o.shake=Math.max(0,o.shake-dt*2)}for(const f of S.keep)if(f.on>0)f.on-=dt;
  sinkV+=(-sink*60-sinkV*7)*dt;sink+=sinkV*dt;shiverT=Math.max(0,shiverT-dt);if(colAt.t>0)colAt.t-=dt;
  arm=clamp(arm+((P&&P.game||S.carry>=0)?dt*7:-dt*3),0,1);
  if(rush&&(rush.t+=dt)>.9)rush=null;if(speech&&(speech.at+=dt)>speech.d)speech=null;lastSave+=dt;if(lastSave>4){lastSave=0;save()}}
 if(moodT>0&&(moodT-=dt)<=0)mood=S&&S.g===2?'doze':'calm';else if(moodT<=0&&S&&S.g===2)mood='doze';if((blinkIn-=dt)<0){blinkIn=2+Math.random()*3.5;blinkT=.14}if(blinkT>0){blinkT-=dt;blink=1}else blink=Math.max(0,blink-dt*9);
 const L=mode==='sit'&&S?[clamp((lastXY[0]-54)/180,-1,1),clamp((lastXY[1]-20)/200,-1,1)]:[Math.sin(clock*.4),0];look[0]+=(L[0]-look[0])*Math.min(1,dt*6);look[1]+=(L[1]-look[1])*Math.min(1,dt*6);
 for(let i=bub.length;i--;){const b=bub[i];b.t+=dt;if(b.t>b.d){bub.splice(i,1);continue}b.x+=(b.vx+Math.sin(b.t*8+i)*14)*dt;b.vy-=70*dt;b.y+=b.vy*dt;b.vx*=.97}
 for(let i=fly.length;i--;){const f=fly[i];f.t+=dt;if(f.t>f.d){fly.splice(i,1);continue}f.vy+=430*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt*(f.o.L?.3:1);f.s=1+Math.sin(Math.min(1,f.t*2.4)*3.14)*.35}
 for(let i=rings.length;i--;){const r=rings[i];r.t+=dt;if(r.t>r.d)rings.splice(i,1)}for(let i=gulls.length;i--;){gulls[i].t+=dt;if(gulls[i].t>gulls[i].d)gulls.splice(i,1)}
 if(!reduced&&Math.random()<dt*1.2)bub.push({x:Math.random()*W,y:B0,vx:0,vy:-40,r:1+Math.random()*3,t:0,d:4});
 teach(dt);hum(dt)};
const frame=t=>{raf=requestAnimationFrame(frame);if(only)return;let dt=Math.min(.05,(t-prev)/1000||.016);prev=t;const a=performance.now();tick(dt);draw();slowF=mix(slowF,dt>.03?1:0,.02);if(slowF>.7&&cap>1){cap=Math.max(1,cap-.5);slowF=0;size()}};
const pause=()=>{takeBack();save();on=false;if(raf)cancelAnimationFrame(raf);raf=0;if(mode==='sit'&&S&&S.phase!=='blow')still=true;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{on=true;if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!B.mute)AC.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
const rm=window.matchMedia('(prefers-reduced-motion: reduce)');reduced=rm.matches;if(rm.addEventListener)rm.addEventListener('change',()=>{reduced=rm.matches});
addEventListener('resize',()=>{size();const again={bay,tools,shelf:()=>shelf(0),friends:()=>friends(0)}[panel];if(again)again()});
size();if(B.end&&!B.saw){gifts=[{end:1}];nextGift()}else if(B.cur){const s=B.cur;s.ev=[];s.hand=null;if(!s.echo||typeof s.echo.i!=='number')s.echo=null;sitDown(s,1)}else if(count(B)===0){sitDown(seat(B,0),1);speak(W_[0].hi[0],4)}else if(B.due||B.more.length){/* the page went away before everything was unwrapped */mode='bay';ground();gifts=[...B.due?[{pic:'touch',g:B.due[0],s:B.due[1]}]:[],...B.more];nextGift()}else bay();
document.getElementById('snd').setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');sndIcon();
if(!document.hidden)resume();
/* one line on how it is going, for whoever asks */
const told=()=>mode==='sit'&&S?`${W_[S.g].n} is being tidied: stretch ${S.part+1} of ${S.parts}, ${S.it.filter(o=>!o.gone).length} things left, ${S.br} breaths so far${S.ask&&!S.ask.ok?`, asked for ${S.ask.end===2?`the ${NAME[S.it[S.ask.i].k]} and the ${NAME[S.it[S.ask.j].k]} to come off one after the other`:`the ${NAME[S.it[S.ask.i].k]} to come off ${S.ask.end?'last':'first'}`}`:''}. ${count(B)} of 40 sittings done, ${B.pearls} pearls${B.end?', the Rock is awake':''}.`:`In the bay. ${count(B)} of 40 sittings done, ${B.pearls} pearls, ${B.lodg.length} lodgers on the rock${B.end?', and the Rock is awake':''}.${B.look.some(a=>a.some(v=>v>=0))?' Finishing touches: '+B.look.map((a,g)=>{const l=a.map((v,s)=>v<0?'':TOUCH[s][v][0].toLowerCase()).filter(Boolean);return l.length?W_[g].n+' has '+l.join(', '):''}).filter(Boolean).join('; ')+'.':''}`;


/* own.js */
// The Whale's Barber: what the feed needs to know (see shared/page.js).
/* before the first press: one guest after another is done in one breath, blows, and swims off in something new. The patch was laid out along one good way
   through, first thing to last, so that order never breaks the breath */
let kept=null,turnOf=0,rest=0;
const ROTA=[[1,1,7],[4,0,12],[3,2,16],[7,1,16],[0,2,10],[9,2,20],[8,0,14],[2,1,9]],THEIRS=()=>Object.fromEntries([...SORTS,'full','nib','mend','bay','col'].map(k=>[k,9]));
/* the phone must not buzz in a hand that only looks */
const still2=f=>{const n=navigator;try{Object.defineProperty(n,'vibrate',{value:undefined,configurable:true})}catch(e){}try{f()}finally{try{delete n.vibrate}catch(e){}}};
const guest1=()=>{const[g,s,n]=ROTA[turnOf++%ROTA.length],S1=begin({g,s,n,seed:turnOf<2?0:Math.floor(Math.random()*9e4)+1});S1.parts=turnOf%3?1:2;S1.ask=null;gifts=[];off=null;blowT=spout=0;B.look[g]=[-1,-1,-1,-1];delete PIC[g];sitDown(S1,turnOf<2);rest=.35};
const DEMO={
 start(){save();kept=B;B={...freshBook(),mute:kept.mute,seen:THEIRS(),pearls:120,lodg:[0,1,3,4,8],sit:GUEST.map(()=>[3,3,3,3])};turnOf=0;P=null;guest1()},
 step(){const T=.05;if(mode==='off'){if(!off||off.t>off.d-.12)guest1();return}
  if(mode!=='sit'||!S||panel){guest1();return}
  still=false;
  if(S.phase==='blow'){if(blowT<.5){const g=S.g,s=S.s;blowT=spout=0;gifts=[];B.due=null;const L=offers(g,s);B.look[g][s]=L[turnOf%L.length];if(s)B.look[g][0]=offers(g,0)[turnOf%2];delete PIC[g];swimOff(g,W_[g].by[s])}return}
  if(dip>.3)return;rest-=T;
  if(S.phase==='full'){if(S.hand){if(S.fill>.97){letGo(S);events()}}else if(S.wait>.7)begun(fx+170*k,fy+190*k);return}
  if(S.phase!=='work')return;arm=Math.max(arm,.9);
  const h=S.hand;
  if(h&&h.i!==undefined){const o=S.it[h.i],how=SORT[o.k].how,go=x=>{lastXY=[clamp(x,-20,FW+20),lastXY[1]];still2(()=>{slide(S,x);events()})};
   if(how==='hold'){if(h.h>=Math.max(.3,span(S,o)[0]+.06))still2(()=>{letGo(S);events()})}
   else if(how==='pull'){if(h.h>=(easy(S,o)?.32:.8))still2(()=>{S.hand=null;free(S,o,1);events()})}
   else if(how==='turn'){h.w=h.w||1;if(Math.abs(h.x+h.w*14-o.x)>34)h.w=-h.w;go(h.x+h.w*14)}
   else if(how==='rock'){h.w=h.w||1;if(h.did&&h.d===h.w)h.w=-h.w;go(h.x+h.w*13)}
   else if(how==='harp'){if(h.x>o.x+o.L+20)S.hand=null;else go(h.x+12)}
   else go(h.x+13);
   if(!S.hand)rest=.16+Math.random()*.16;return}
  if(rest>0)return;
  if(S.nib&&S.nib.t>1.6&&S.nib.x>20&&S.nib.x<FW-20){still2(()=>begun(fx+S.nib.x*k,fy+S.nib.y*k));rest=.3;return}
  if(S.carry>=0){const[x,y]=rockTop(HOMES[S.g%10][0]);still2(()=>begun(x,y));rest=.4;return}
  const o=S.it.find(o=>isOpen(S,o));if(!o)return;const how=SORT[o.k].how;let x=o.x,y=o.y;
  if(how==='wait'&&!upNow(S,o)||how==='ring'&&o.p&&!easy(S,o)&&Math.abs(swing(S,o))<.5)return;
  if(how==='peel'||how==='harp'){x-=Math.cos(o.a)*o.L*.85;y-=Math.sin(o.a)*o.L*.85}
  if(how==='knots')[x,y]=knotAt(o,o.p);if(how==='tap')[x,y]=crabAt(S,o);if(how==='round'){const i=[0,1,2,3].find(i=>!(o.p>>i&1));if(i>=0)[x,y]=lugAt(o,i)}
  still2(()=>begun(fx+x*k,fy+y*k));if(!S.hand)rest=o.gone?.2+Math.random()*.16:.14},
 end(){if(!kept)return;const first=!count(kept)&&!kept.pearls&&!(kept.cur&&(kept.cur.took||kept.cur.part)),here=mode==='sit'&&S&&S.phase==='work'&&!panel&&S.it.filter(o=>!o.gone).length>2&&S;
  P=null;if(S)dropHand(S);B=kept;kept=null;gifts=[];off=null;blowT=spout=0;speech=null;arm=0;for(const g in PIC)delete PIC[g];ROCK=null;rock();
  /* somebody new goes on with the guest on screen, as gently as with the very first one */
  if(first&&here){Object.assign(here,{br:0,run:0,top:0,wish:0,big:0,nib:null,nibs:1,oy:0,rough:0,slip:0,took:0,idle:0,carry:-1,first:1,dead:0,help:0});cleanParts=[];bestRun=0;B.last=here.g;B.at[here.g+'.'+here.s]=here.n;ground();bake();save();return}
  /* everybody else is where the game opens */
  S=null;if(B.end&&!B.saw){gifts=[{end:1}];nextGift()}else if(B.cur&&!first){const s=B.cur;s.ev=[];s.hand=null;if(!s.echo||typeof s.echo.i!=='number')s.echo=null;sitDown(s,1)}else if(count(B)===0){sitDown(seat(B,0),1);speak(W_[0].hi[0],4)}else if(B.due||B.more.length){mode='bay';ground();gifts=[...B.due?[{pic:'touch',g:B.due[0],s:B.due[1]}]:[],...B.more];nextGift()}else bay()}
};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 show:DEMO
});

})();
