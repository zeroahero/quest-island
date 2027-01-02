/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{'use strict';
/* SIM: the rules. No page in here: runs alone in Node. */
/* The coats' outlines, in units: a coat is about 100 wide and 112 tall, its middle at 0,0. The rules and the drawing use the same ones. */
/* sh shoulder, wa waist, he hem (half widths), len hem line, sl sleeve length, sw sleeve width, sa sleeve lean, top neck line, c collar, b buttons, x extras */
const SH={
over:{sh:31,wa:31,he:36,len:55,top:-50,sl:66,sw:17,sa:.2,c:'notch',b:'two',x:'pocket'},
pea:{sh:34,wa:33,he:37,len:40,top:-44,sl:58,sw:18,sa:.22,c:'wide',b:'four',x:'pocket'},
gown:{sh:27,wa:22,he:44,len:53,top:-50,sl:54,sw:14,sa:.34,c:'round',b:'three',x:'waist'},
cloak:{sh:27,wa:46,he:62,len:60,top:-56,sl:0,c:'cape',b:'clasp',x:''},
parka:{sh:33,wa:33,he:37,len:46,top:-34,sl:58,sw:19,sa:.22,c:'hood',b:'zip',x:'pocket'},
trench:{sh:31,wa:26,he:39,len:55,top:-50,sl:62,sw:16,sa:.25,c:'storm',b:'four',x:'belt'},
child:{sh:27,wa:28,he:36,len:40,top:-24,sl:46,sw:16,sa:.3,c:'hood',b:'toggle',x:''},
puff:{sh:35,wa:37,he:36,len:38,top:-42,sl:54,sw:22,sa:.22,c:'stand',b:'zip',x:'puff'},
tails:{sh:31,wa:27,he:32,len:55,top:-50,sl:64,sw:15,sa:.22,c:'peak',b:'two',x:'tails'},
robe:{sh:32,wa:31,he:38,len:53,top:-50,sl:54,sw:21,sa:.28,c:'shawl',b:'none',x:'sash'},
fur:{sh:35,wa:36,he:41,len:48,top:-48,sl:56,sw:21,sa:.24,c:'fur',b:'clasp',x:'fur'},
cape:{sh:27,wa:38,he:49,len:38,top:-46,sl:0,c:'cape',b:'three',x:'slits'}
};
const SHAPES=Object.keys(SH),outline={};
/* the pieces of a coat as corner points: body, left sleeve, right sleeve, and the hood if there is one */
const parts=k=>outline[k]||(outline[k]=(()=>{const q=SH[k],t=q.top,r=[[8,t],[q.sh*.6,t+2],[q.sh,t+7],[q.sh+(q.sl?-1:6),t+30],[q.wa,t+(q.len-t)*.55],[q.he,q.len-3],[q.he*.5,q.len+2]];
 const body=r.concat([[0,q.len+1]],r.slice().reverse().map(p=>[-p[0],p[1]])),out=[body];
 if(q.sl){const s=Math.sin(q.sa),c=Math.cos(q.sa),o=[q.sh-5,t+12],w=q.sw/2,e=[o[0]+s*q.sl,o[1]+c*q.sl-6],R=[[o[0]-w*.9,o[1]-9],[o[0]+w*.55,o[1]-6],[o[0]+w+3,o[1]+4],[e[0]+c*w*.86,e[1]-s*w*.86],[e[0]-c*w*.86,e[1]+s*w*.86],[o[0]-w,o[1]+10]];out.push(R.map(p=>[-p[0],p[1]]).reverse(),R)}
 if(q.c==='hood'){const h=q.sh*.74;out.push([[-h*.75,t+6],[-h,t-6],[-h*.72,t-19],[0,t-24],[h*.72,t-19],[h,t-6],[h*.75,t+6]])}
 return out})());
const inPoly=(P,x,y)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
const hitShape=(k,x,y)=>parts(k).some(p=>inPoly(p,x,y));
/* ---------- the rules: what lies on what, which coats belong together ---------- */
const rnd=seed=>{let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
const shuf=(a,R)=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* things that are not coats */
Object.assign(outline,{
dog:[[[-44,8],[-36,-16],[-14,-27],[16,-28],[38,-14],[47,10],[36,27],[6,32],[-30,29]]],
glove:[[[-17,26],[-20,-4],[-27,-12],[-19,-19],[-10,-12],[-9,-34],[14,-34],[19,-8],[16,26]]],
hat:[[[-38,16],[-40,8],[-22,3],[-21,-26],[21,-26],[22,3],[40,8],[38,16],[0,23]]],
brolly:[[[-7,-54],[7,-54],[12,-30],[11,22],[14,38],[6,50],[-6,46],[-11,22],[-12,-30]]]});
const BOX={},boxOf=k=>BOX[k]||(BOX[k]=(()=>{let a=99,b=99,c=-99,d=-99;for(const p of parts(k))for(const [x,y] of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}const pts=[],nx=11,ny=13;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=a+(i+.5)*(c-a)/nx,y=b+(j+.5)*(d-b)/ny;if(hitShape(k,x,y))pts.push([x,y])}return {a,b,c,d,pts,r:Math.max(Math.hypot(a,b),Math.hypot(c,d),Math.hypot(c,b),Math.hypot(a,d))}})());
/* the same outline as a grid of 2-unit squares: quick to ask */
const GRID={},gridOf=k=>GRID[k]||(GRID[k]=(()=>{const g=new Uint8Array(4900);for(let j=0;j<70;j++)for(let i=0;i<70;i++)if(hitShape(k,i*2-69,j*2-69))g[j*70+i]=1;return g})());
/* how much of b lies under a, 0 to 1 */
const over=(a,b)=>{const A=boxOf(a.s),B=boxOf(b.s),dx=b.x-a.x,dy=b.y-a.y;if(dx*dx+dy*dy>(A.r+B.r)**2)return 0;const cb=Math.cos(b.a),sb=Math.sin(b.a),ca=Math.cos(a.a),sa=Math.sin(a.a);const G=gridOf(a.s);let n=0;for(const [x,y] of B.pts){const X=dx+x*cb-y*sb,Y=dy+x*sb+y*cb,u=X*ca+Y*sa,v=-X*sa+Y*ca;if(u>-70&&u<70&&v>-70&&v<70&&G[(v+70>>1)*70+(u+70>>1)])n++}return n/B.pts.length};
const LIES=.035,CLEAR=.07;/* less than LIES doesn't count; the layout stays away from what is between 0 and CLEAR, where eyes would doubt */
/* who lies on whom: c.up = the coats on top of c */
const pileUp=C=>{const S=C.filter(c=>!c.out).sort((a,b)=>a.z-b.z);for(const c of S)c.up=[];for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)if(over(S[j],S[i])>=LIES)S[i].up.push(S[j].id);return C};
/* how far a coat reaches from its middle, as it lies */
const HULL={},reach=c=>{const s=Math.sin(c.a),k=Math.cos(c.a);let l=0,t=0,r=0,b=0;for(const [x,y] of HULL[c.s]||(HULL[c.s]=parts(c.s).flat())){const X=x*k-y*s,Y=x*s+y*k;l=Math.min(l,X);r=Math.max(r,X);t=Math.min(t,Y);b=Math.max(b,Y)}return [l-3,t-3,r+3,b+3]};
/* nudge apart what only just touches */
const settle=(C,W,H)=>{for(let n=0;n<11;n++){let any=0;for(const c of C)c.still=c.sx===c.x&&c.sy===c.y;for(const c of C){c.sx=c.x;c.sy=c.y}for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i],b=C[j];if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>200||a.still&&b.still)continue;let f=over(b,a);if(f<CLEAR)f=Math.max(f,over(a,b));if(f>0&&f<CLEAR){any++;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=b.fix?0:4.5;b.x+=dx/d*m;b.y+=dy/d*m;if(!a.fix){a.x-=dx/d*3;a.y-=dy/d*3}}}for(const c of C){const [l,t,r,b]=reach(c);c.x=Math.max(-W/2-l,Math.min(W/2-r,c.x));c.y=Math.max(-H/2-t,Math.min(H/2-b,c.y))}if(!any&&n)break}for(const c of C){delete c.still;delete c.sx;delete c.sy}};
const doubts=C=>{let n=0;const S=C.filter(c=>!c.out);for(let i=0;i<S.length;i++)for(let j=0;j<S.length;j++)if(S[j].z>S[i].z){const f=over(S[j],S[i]);if(f>0&&f<LIES||f>=LIES&&f<.05)n++}return n};
/* the size of the bed for n things, for a screen that is r times as wide as high */
const field=(n,r)=>{const L=n<=16?2:n<=30?3:n<=44?4:5,w=[1,.84,.66,.5,.34].slice(0,L),m=Math.ceil(n/w.reduce((a,b)=>a+b)),cw=101,ch=113;let best;for(let co=2;co<12;co++){const ro=Math.ceil(m/co),W=co*cw+14,H=ro*ch+10,k=Math.min(r/W,1/H);if(!best||k>best.k)best={co,ro,W,H,k}}let {co,ro,W,H}=best;if(W/H<r)W=Math.min(H*r,W*1.35);else H=Math.min(W/r,H*1.35);return {L,w,m,co,ro,W,H}};
const layout=(n,F,R)=>{const {L,w,co,ro,W,H}=F,S=[],sum=w.reduce((a,b)=>a+b);let left=n;const cx=(W-14)/co,cy=(H-8)/ro;
 for(let k=0;k<L;k++){let take=k===L-1?left:Math.min(left,Math.round(n*w[k]/sum));const cells=[],ox=k%2?.5:0,oy=(k>>1)%2?.5:k%2?.28:0;
  for(let i=0;i<co-(ox?1:0);i++)for(let j=0;j<ro-(oy?1:0)+(oy===.28?1:0);j++)cells.push([(i+.5+ox-co/2)*cx,Math.min(ro-.5,j+.5+oy)*cy-ro*cy/2]);
  const far=c=>Math.hypot(c[0]/W,c[1]/H);cells.sort((a,b)=>far(a)-far(b)+(R()-.5)*(k?.16:.3));if(take>cells.length&&k<L-1)take=cells.length;
  for(let i=0;i<take;i++){const c=cells[i%cells.length];S.push({x:c[0]+(R()-.5)*15+(i>=cells.length?cx*.3:0),y:c[1]+(R()-.5)*13,a:(R()-.5)*(R()<.3?1.35:.75),z:S.length})}left-=take}
 return S};

/* what can be done now. nocat: as if the cat were somewhere else */
const byId=P=>P.map||(P.map=Object.fromEntries(P.c.map(c=>[c.id,c])));
const free=(P,c,nocat)=>{if(c.out)return false;const M=byId(P);for(const u of c.up)if(!M[u].out)return false;if(c.tie!=null&&!M[c.tie].out)return false;return nocat||P.cat!==c.id};
const moves=(P,nocat)=>{const g={},o=[];for(const c of P.c)if(!c.out&&free(P,c,nocat)){if(c.k!=='c'){if(c.k!=='mine')o.push([c.id]);continue}(g[c.l]||(g[c.l]=[])).push(c)}for(const l in g){const a=g[l];if(a[0].n===3){if(a.length>=3)o.push(a.slice(0,3).map(c=>c.id))}else for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)o.push([a[i].id,a[j].id])}return o};
const left=P=>P.c.filter(c=>!c.out&&c.k!=='mine').length;
/* plays a pile to its end: pairs that are the last of their lining are always safe, the rest is tried. Gives the moves back, or null */
const solve=(P,R,tries=60,plain)=>{const C=P.c,ix=Object.fromEntries(C.map((c,i)=>[c.id,i])),n=C.length,UP=C.map(c=>c.up.map(u=>ix[u]).concat(c.tie!=null?[ix[c.tie]]:[])),DOWN=C.map(()=>[]);UP.forEach((u,i)=>u.forEach(j=>DOWN[j].push(i)));const total=left(P);
 for(let t=0;t<tries;t++){const cnt=UP.map(u=>u.filter(j=>!C[j].out).length),gone=C.map(c=>!!c.out),fam={},path=[];C.forEach((c,i)=>{if(!gone[i]&&c.k==='c')fam[c.l]=(fam[c.l]||0)+1});let rest=total;const av=new Set();C.forEach((c,i)=>{if(!gone[i]&&!cnt[i]&&c.k!=='mine')av.add(i)});
  while(rest){let mv=null;const g={},opts=[];for(const i of av){const c=C[i];if(c.k!=='c'){mv=[i];break}(g[c.l]||(g[c.l]=[])).push(i)}
   if(!mv)for(const l in g){const a=g[l],k=C[a[0]].n===3?3:2;if(a.length<k)continue;if(a.length===fam[l]&&a.length<=3||fam[l]===k){if(!plain){mv=a.slice(0,k);break}}opts.push(a)}
   if(!mv){if(!opts.length)break;const a=shuf(opts[R()*opts.length|0].slice(),R);mv=a.slice(0,C[a[0]].n===3?3:2)}
   for(const i of mv){gone[i]=true;av.delete(i);rest--;if(C[i].k==='c')fam[C[i].l]--;for(const j of DOWN[i])if(!gone[j]&&!--cnt[j]&&C[j].k!=='mine')av.add(j)}path.push(mv.map(i=>C[i].id))}
  if(!rest)return path}return null};

/* lays things (families of coats and single things) on the bed so that they can all be taken away again */
const deal=(fams,ones,mine,F,R,o={})=>{const n=fams.reduce((a,f)=>a+f.m.length,0)+ones.length+(mine?1:0);
 for(let t=0;t<60;t++){const S=layout(n,F,R);let id=0;S.forEach(s=>{s.id=id++;s.s='over'});
  if(mine){const s=S[0];s.k='mine';s.s='over';s.x=s.y=0;s.a=.06;s.fix=1}
  settle(S,F.W,F.H);pileUp(S);const M=Object.fromEntries(S.map(s=>[s.id,s]));
  /* caught sleeves: a neighbour lies on the end of this one's sleeve */
  let ties=o.ties||0;const under=(a,b,seen={})=>{if(a===b)return true;if(seen[a])return false;seen[a]=1;const s=M[a];return s.up.concat(s.tie!=null?[s.tie]:[]).some(u=>under(u,b,seen))};
  for(const a of shuf(S.filter(s=>!s.k),R)){if(!ties)break;const b=shuf(S.filter(q=>{const d=Math.hypot(q.x-a.x,q.y-a.y);return q!==a&&!q.k&&q.z>a.z&&q.tie==null&&d>84&&d<128&&Math.abs(q.x-a.x)>55&&!a.up.includes(q.id)}),R).find(q=>!under(q.id,a.id));if(b){a.tie=b.id;ties--}}
  /* take it apart once, and give each pair that goes a family. A single thing takes a place somewhere in the middle */
  const gone={},todo=shuf(fams.slice(),R),lone=ones.slice(),is=s=>!gone[s.id]&&s.k!=='mine'&&s.up.every(u=>gone[u])&&(s.tie==null||gone[s.tie]);let ok=true,step=0;const every=Math.max(2,Math.floor(todo.length/(lone.length+1)));
  while(todo.length||lone.length){const f=S.filter(is);if(lone.length&&(++step%every===0||!todo.length)){const s=f.filter(s=>s.tie==null&&!S.some(q=>q.tie===s.id)).sort((a,b)=>a.z-b.z)[0]||f[0];if(!s){ok=false;break}const k=lone.pop();s.k=s.s=k;gone[s.id]=1;continue}
   let i=todo.findIndex(q=>q.m.length<=f.length);if(i<0||!todo.length){ok=false;break}const q=todo.splice(i,1)[0];
   /* one from high up and one from deep down, so that partners lie far apart */
   const g=f.slice().sort((a,b)=>b.z-a.z+(R()-.5)*n*(o.near?2:.7)),p=q.m.length===2?[g[0],g[g.length-1]]:shuf(g,R).slice(0,q.m.length);q.m.forEach((c,j)=>{Object.assign(p[j],c,{k:'c',l:q.l,n:q.m.length});gone[p[j].id]=1})}
  if(!ok)continue;
  settle(S,F.W,F.H);pileUp(S);for(const s of S)if(s.tie!=null){const b=M[s.tie];if(s.up.includes(b.id)||b.up.includes(s.id)||under(b.id,s.id)||b.k!=='c'||s.k!=='c'||s.s==='cloak'||s.s==='cape')delete s.tie}
  const P={c:S,cat:null};if(solve(P,R,30))return P}
 return null};

/* a pile: o = {n coats, four: how many linings come four times, three: families of three, kin: how unlike partners are 0..2, ties, down, big, ones, mine, roll, cat, black, hard, lin, cuts, weaves, dyes} */
const makePile=(o,r,seed)=>{const R=rnd(seed),pick=a=>a[R()*a.length|0],n=o.n,ones=o.ones||[];let best=null;const F=field(n+ones.length+(o.mine?1:0),r),target=o.hard||0;
 for(let t=0;t<(target>0?6:3);t++){/* linings: never two that look alike */
  const used={},L=[];const Lo=shuf(o.lin.slice(),R);if(o.first)Lo.sort((a,b)=>o.first.includes(b[0])-o.first.includes(a[0]));for(const l of Lo)if(!used[l[1]]){used[l[1]]=1;L.push(l[0])}
  let three=o.three||0,pairs=(n-three*3)/2;if(pairs%1){three++;pairs=(n-three*3)/2}let kinds=pairs,four=o.four||0;if(pairs-four+three>L.length)four=pairs+three-L.length;kinds=pairs-four;const fams=[],cuts=o.cuts;
  const one=()=>({s:pick(cuts),w:pick(o.weaves),d:pick(o.dyes)}),couple=()=>{const a=one(),k=R()*2<(o.kin||0)?(o.kin>1&&R()<o.kin-.9?2:1):0,b=k===0?{...a}:k===1?{...a,s:pick(cuts.filter(x=>x!==a.s))}:one();if(k===2&&b.s===a.s)b.s=pick(cuts.filter(x=>x!==a.s));return [a,b]};
  let i=0;for(;i<kinds;i++){const m=couple();fams.push({l:L[i],m});if(i<four)fams.push({l:L[i],m:R()<.6&&!(o.kin>1)?m.map(c=>({...c})):couple()})}
  for(let k=0;k<three;k++,i++){const m=couple();fams.push({l:L[i],m:[...m,{s:'child',w:m[0].w,d:m[1].d}]})}
  let big=o.big||0;for(const f of shuf(fams.slice(),R))if(big>0&&f.m.length===2){f.m[R()*2|0].s='cloak';big--}
  const P=deal(fams,ones,o.mine,F,R,{ties:o.ties,near:o.near});if(!P)continue;
  /* how often does somebody who never thinks get stuck? */
  let bad=0;const N=target>0?24:0;for(let k=0;k<N;k++)if(!solve(P,R,1,true))bad++;const gap=Math.abs((N?bad/N:0)-target)+doubts(P.c)*.04;if(!best||gap<best.gap)best={P,gap};if(gap<.06)break}
 if(!best)return null;const P=best.P;P.W=F.W;P.H=F.H;P.seed=seed;P.hist=[];P.n=0;P.help=0;P.roll=o.roll||0;P.map=null;
 for(const c of P.c){if(o.down&&c.k==='c'&&c.up.length&&R()<o.down)c.down=1}
 if(o.pocket){const q=shuf(P.c.filter(c=>c.k==='c'),R)[0];if(q)q.pk=1}
 if(o.cat){P.cats=1;P.cat=null;const f=P.c.filter(c=>c.k==='c'&&free(P,c));P.cat=f.length?pick(f).id:null;if(!moves(P).length)P.cat=null}
 return P};

/* ---- playing ---- */
const shot=P=>({cat:P.cat,c:P.c.map(c=>[c.x,c.y,c.a,c.z])}),back=(P,h)=>{P.cat=h.cat;if(h.c)P.c.forEach((c,i)=>{[c.x,c.y,c.a,c.z]=h.c[i]})};
/* the cat moves every second time, and at once when nothing else is left to do */
const catMoves=(P,R,must)=>{const f=P.c.filter(c=>c.k==='c'&&c.id!==P.cat&&free(P,c,1));if(left(P)<7||!f.length){P.cat=null;return}const safe=f.filter(c=>{const was=P.cat;P.cat=c.id;const ok=moves(P).length>0;P.cat=was;return ok});P.cat=safe.length?safe[R()*safe.length|0].id:null};
/* the ship rolls: coats on top change places, if the pile can still be finished */
const rolls=(P,R)=>{const f=P.c.filter(c=>c.k==='c'&&free(P,c,1)&&!P.c.some(q=>q.tie===c.id)&&c.tie==null&&c.s!=='cloak');if(f.length<4||left(P)<8)return false;
 for(let t=0;t<14;t++){const g=shuf(f.slice(),R).slice(0,4),keep=g.map(c=>[c.x,c.y,c.a]);g.forEach((c,i)=>{[c.x,c.y,c.a]=keep[(i+1)%4]});pileUp(P.c);if(g.every(c=>free(P,c,1))&&!doubts(g)&&solve(P,R,20))return true;g.forEach((c,i)=>{[c.x,c.y,c.a]=keep[i]})}
 pileUp(P.c);return false};
/* take these away. Gives back what else happened */
const take=(P,ids)=>{const M=byId(P),h={g:ids,cat:P.cat},R=rnd(P.seed*31+P.hist.length*7+ids[0]),did={};if(!ids.every(i=>free(P,M[i])))return null;for(const i of ids)M[i].out=1;if(ids.length>1)P.n++;
 if(P.roll&&ids.length>1&&P.n%P.roll===0){const s=shot(P);if(rolls(P,R)){h.c=s.c;did.roll=1}}
 if(P.cats){const was=P.cat;if(ids.length>1&&P.n%2===0||was!=null&&!moves(P).length)catMoves(P,R);if(was!==P.cat)did.cat=1}
 P.hist.push(h);return did};
const undo=P=>{const h=P.hist.pop();if(!h)return null;const M=byId(P);for(const i of h.g)M[i].out=0;if(h.g.length>1)P.n--;back(P,h);if(P.roll)pileUp(P.c);return h.g};
const stuck=P=>left(P)>0&&!moves(P,1).length;
/* shaking the bed: what is left is laid out afresh, flatter, and can be finished again */
const shake=(P,seed,r)=>{const was=[P.W,P.H];if(r&&Math.abs(Math.log(P.W/P.H/r))>.3){/* the screen has another shape now */const A=P.W*P.H;P.W=Math.sqrt(A*r);P.H=P.W/r}const R=rnd(seed),f={},ones=[];let mine=null;for(const c of P.c)if(!c.out){if(c.k==='mine')mine=c;else if(c.k!=='c')ones.push(c);else (f[c.l]||(f[c.l]=[])).push(c)}const fams=[];for(const l in f)for(let i=0,k=f[l][0].n;i<f[l].length;i+=k)fams.push({l,m:f[l].slice(i,i+k)});
 const N=left(P)+(mine?1:0),F=field(Math.max(6,N),P.W/P.H);F.W=P.W;F.H=P.H;F.co=Math.max(2,Math.round(P.W/104));F.ro=Math.max(2,Math.round(P.H/114));F.L=Math.max(1,Math.ceil(N/(F.co*F.ro)-.2));F.L=Math.min(5,F.L+(N>6?1:0));F.w=[1,.84,.66,.5,.34].slice(0,F.L);
 const Q=deal(fams.map(q=>({l:q.l,m:q.m.map(c=>({s:c.s,w:c.w,d:c.d,was:c.id,pk:c.pk}))})),ones.map(c=>c.k),!!mine,F,R);if(!Q){[P.W,P.H]=was;return false}
 const M=byId(P),lone=ones.slice(),ren={};for(const s of Q.c){const c=s.k==='mine'?mine:s.k==='c'?M[s.was]:lone.splice(lone.findIndex(q=>q.k===s.k),1)[0];ren[s.id]=c.id}
 for(const s of Q.c){const c=M[ren[s.id]];Object.assign(c,{x:s.x,y:s.y,a:s.a,z:s.z,down:0,tie:null});c.up=s.up.map(u=>ren[u])}for(const c of P.c)if(c.out)c.up=[];
 P.hist=[];P.help++;P.cat=null;if(P.cats&&left(P)>8)catMoves(P,R);return true};
/* the lamp: a pair from a real way to the end, or null when there is none any more */
const hint=P=>{const s=solve(P,rnd(P.hist.length*13+5),150);if(!s)return null;const M=byId(P),ok=s.find(m=>m.every(i=>free(P,M[i])));if(ok)return ok;/* only the cat is in the way: the light bothers her */P.cat=null;return s[0]};
/* ---------- ten parties ---------- */
/* linings in the order they are met: [id, family that looks alike] */
const LADDER=[['star','s'],['cherry','r'],['stripe','w'],['moon','m'],['fish','f'],['heart','h'],['ging','g'],['leaf','l'],['anchor','k'],['bolt','b'],['toad','u'],['spot','o'],
['cup','c'],['swal','v'],['lemon','r'],['cat','a'],['ring','o'],['eye','e'],['flake','s'],['bow','i'],['wave','w'],['ball','u'],['bee','z'],['spin','o'],['argyle','g'],['umb','j'],['cross','b'],['key','k'],['pear','r'],['boat','t'],['sun','s'],['zig','w'],['daisy','s'],['cactus','k']],KNOWN=[12,15,18,21,23,25,27,29,31,34];
const ALLCUTS=['over','pea','gown','parka','trench','puff','tails','robe','fur','cape'];
/* look: wall, second wall, paper, bed cover, quilt colours, what is outside, tune */
const PARTY=[
{name:'Grandma Pell Is Eighty',line:'Everybody came. Nobody brought a hook.',n:[24,20,24,26,28,28,30,32],cuts:['over','pea','gown','trench','parka'],weaves:['felt','herring','tweed','pane','cord'],dyes:['moss','camel','navy','wine','must','slate','plum','rust'],
 look:{wall:'#3e5a5c',wall2:'#486769',paper:'sprig',bed:'#8d86a6',quilt:['#c9826a','#e0c58e','#6f8f86','#a86a7d'],out:'snow',tune:[0,112]},
 piles:['First Ones Home','The Neighbors','Cousins','More Cousins','The Choir','People From the Bus','Everybody Called Jean','Grandma’s Old Flames'],
 say:['Lovely cake.','Was that a real parrot?','She beat me at arm wrestling.','Eighty! And those cartwheels!','Who was the man in the curtains?','I ate the candle.','Same again next year, she says.','She kept my spoon.','We sang it in four keys.','I’m taking the balloon.'],
 pocket:[['ticket','A train ticket, one way. On the back: “Talk to somebody tonight.”'],['note','“Tall one, by the cake. Find out name.”'],['candle','A birthday candle, a little chewed.'],['note','“He asked me the name of the cake. I said Victoria. So did I.”']]},
{name:'The Tall People’s Wedding',line:'His and hers. The linings know.',n:[24,26,28,28,30,32,34,36],kin:1.3,cuts:['over','gown','tails','cape','pea'],weaves:['felt','pin','herring','velvet','pane'],dyes:['coal','cream','rose','navy','slate','plum','moss','snow'],
 look:{wall:'#6b4f63',wall2:'#785a6f',paper:'stripe',bed:'#93a0a8',quilt:['#f0dfe0','#d79aa6','#f7f1e6','#b9747f'],out:'stars',tune:[5,96]},
 piles:['Left Before the Speech','Left During the Speech','Made the Speech','The Groom’s Side','The Bride’s Side','No Side, Just Hungry','The Band','The Tall People'],
 say:['I cried at the soup.','They needed a taller arch.','Who caught the bouquet? The dog.','Forty minutes on badgers. Bravo.','I danced with a coat stand.','We are next. He doesn’t know yet.','The cake had stairs.','My feet have left already.','Best wedding I ever walked in on.','He said “I do” twice. To be safe.'],
 pocket:[['petal','One white petal and some rice.'],['note','“Dear Cake, I seem to have your gloves. Ned.”'],['glove','Two small gloves, folded very neatly.'],['note','“Dear Ned, I seem to have your coat. It is nicer than mine. V.”']]},
{name:'After the Opera',line:'Big cloaks. One of these is not a coat.',n:[24,28,28,30,32,34,34,38],kin:.9,big:[3,3,4,4,5,5,5,6],cuts:['tails','gown','fur','over','cape'],weaves:['velvet','felt','sequin','pin','spot'],dyes:['black','wine','plum','navy','moss','coal','teal','must'],ones:[['dog'],['hat'],['dog'],['hat'],['dog','hat'],['glove'],['dog'],['hat','dog']],
 look:{wall:'#5a2a38',wall2:'#673342',paper:'damask',bed:'#7f7a95',quilt:['#8a2c3f','#d9a94c','#4b2240','#c8665f'],out:'rain',tune:[2,84]},
 piles:['Act One Was Enough','The Snorers','The Hummers','Row F','The Understudies','The Other Row F','Critics','The Soprano and Friends'],
 say:['Four hours. She died for three.','I only clapped to stay awake.','My cloak has its own cloak.','He sang it at me. Personally.','Was that the end, or a pause?','I hummed. I was asked not to.','The horse was the best actor.','Somebody threw a rose. I threw a plum.','I wept into a stranger.','The ghost owes me an umbrella.'],
 pocket:[['program','A program. In the margin: “Row F, seat 9. Camel coat. It IS him.”'],['sweet','A cough drop, offered and accepted.'],['note','“You snored in B flat. I didn’t mind. V.”'],['ticket','Two tickets for next month. Seats 9 and 10.']]},
{name:'Snowed In at the Lodge',line:'Mind the scarves. Some are caught.',n:[24,28,30,32,34,34,36,40],kin:.8,ties:[2,3,3,4,4,5,5,6],cuts:['puff','parka','pea','over','fur'],weaves:['quilt','tartan','cord','tweed','block'],dyes:['rust','teal','snow','must','wine','navy','moss','slate'],ones:[[],['glove'],[],['hat'],['glove'],[],['glove','hat'],['dog']],
 look:{wall:'#6a4a35',wall2:'#5c3f2c',paper:'plank',bed:'#7d8ea3',quilt:['#b5402f','#f2ead8','#2f5d50','#d99a3c'],out:'snow',tune:[7,104]},
 piles:['The Sensible Ones','Ski School','Night Skiers','Lost Glove Club','People With Maps','People Without Maps','The Rescue Party','The People They Rescued'],
 say:['I fell down all of it.','That was the easy slope?','My eyebrows are still frozen.','The moose was very polite.','I came by chair. Ski chair.','We had fondue for nine hours.','He skis like a wardrobe.','Somebody kept the fire company.','I can’t feel my hat.','Down is easy. It’s the stopping.'],
 pocket:[['map','A map with one path drawn in pencil: “Longer. Prettier.”'],['glove','A small glove inside a big glove.'],['note','“Snowed in two days. Could have been three. N.”'],['photo','A photo of a snowman in a familiar camel coat.']]},
{name:'The Baby’s First Party',line:'Whole families. Three go home together.',n:[24,27,30,31,34,35,38,42],kin:.8,three:[2,3,4,5,4,5,6,6],ties:[0,0,0,2,0,2,2,3],cuts:['over','gown','parka','trench','puff','robe'],weaves:['felt','pane','quilt','tartan','cord'],dyes:['camel','teal','rose','must','slate','moss','wine','cream'],ones:[[],[],['hat'],[],['glove'],['dog'],[],['glove']],
 look:{wall:'#4d6a86',wall2:'#587692',paper:'dots',bed:'#9a8f9c',quilt:['#f2c14e','#7fb7be','#f4ede0','#e07a5f'],out:'stars',tune:[0,120]},
 piles:['Nap Time','The Twins’ Lot','Three Under Three','The Ones With Drums','Grandparents, Armed','The Biters','The Bitten','The Guest of Honor'],
 say:['He ate the card. Loved it.','Shoes? We came with shoes?','She said her first word. It was “no.”','The balloon is coming with us.','I won musical chairs. I’m forty.','There is jelly in my ear.','Carry me. No, you carry me.','The clown cried first.','Nobody slept. Wonderful party.','Whose baby is this? Ah. Ours.'],
 pocket:[['rattle','A rattle. Nobody in this coat has a baby.'],['note','“You held that baby for an hour. He is not even ours. V.”'],['sweet','Half a cookie, saved for somebody.'],['note','“Ours. I noticed you wrote ours. N.”']]},
{name:'Come As Something Else',line:'Some lie face down. They turn over when they can.',n:[26,30,32,34,36,36,38,42],kin:1.2,down:[.5,.5,.6,.6,.7,.7,.8,.8],ties:[0,0,2,0,3,0,3,3],big:[1,0,2,0,2,3,0,3],cuts:['cape','fur','robe','tails','gown','puff'],weaves:['spot','sequin','block','velvet','hound','tartan'],dyes:['must','plum','rust','teal','wine','moss','rose','black'],ones:[['hat'],[],['brolly'],['dog'],[],['hat','brolly'],['dog'],['hat']],
 look:{wall:'#3d3a66',wall2:'#494675',paper:'damask',bed:'#8a7d92',quilt:['#e5843a','#35705f','#f3c23b','#7c3f8c'],out:'clear',tune:[9,132]},
 piles:['Six Pirates','Too Many Pirates','Vegetables','Half a Horse','The Other Half','Ghosts, Mostly','Came As Each Other','Came As Themselves'],
 say:['I came as a lamp. People leaned.','Nobody guessed. I’m a Tuesday.','The back of the horse left early.','I was the pirate. No, the other one.','Is it over? I can’t see out.','I won worst costume. It’s my suit.','Boo. Good night.','He came as me. Better than me.','My tail is in the punch.','I’ll be a carrot till Monday.'],
 pocket:[['mask','Half a mask: the left side of a fox.'],['mask','The other half. It was in the other coat.'],['note','“I knew you at once. You stand like a question. V.”'],['note','“Then answer it some time. N.”']]},
{name:'A Good Wake for Uncle Dom',line:'Black coats, all of them. Look inside.',n:[26,30,32,34,36,38,40,44],kin:1,cheer:1,ties:[0,2,0,3,0,3,3,4],big:[0,0,2,0,3,0,2,3],cuts:['over','trench','gown','pea','cape','tails'],weaves:['felt','herring','pin','velvet','wax','pane'],dyes:['black','coal'],ones:[['brolly'],[],['hat'],['brolly'],['dog'],[],['brolly','hat'],['glove']],
 look:{wall:'#3b4048',wall2:'#444a53',paper:'stripe',bed:'#8b8a93',quilt:['#e24a3b','#ffd95a','#3aa0a8','#f0a8c0'],out:'rain',tune:[2,88]},
 piles:['Very Sorry','Quite Sorry','Sorry, Is That Ham?','The One About the Goat','The Other One About the Goat','Uncle Dom’s Dentist','Who Brought a Trumpet','The Conga Line'],
 say:['He’d have hated the flowers. Good.','He owed me a boat.','I never laughed so much in black.','That story is not even half true.','He left me the goat.','He’d have stayed till breakfast.','To Dom. And to the ham.','I only knew his hat. Great hat.','He told everybody I was his favorite.','We danced. He said we had to.'],
 pocket:[['hanky','A big clean handkerchief. Used. Returned. Ironed.'],['note','“Dom told me once: don’t wait for a good moment. N.”'],['key','A key with a label: “the boat, if you can find it”.'],['note','“He told me that too. He told everybody. Still. V.”']]},
{name:'The Cat’s House',line:'She moves when she wants to.',n:[28,32,34,36,38,38,42,46],kin:1.2,cat:1,ties:[0,2,2,3,3,4,4,4],big:[0,0,2,0,2,0,3,3],down:[0,0,0,.4,0,.5,0,.4],cuts:ALLCUTS,weaves:['tweed','cord','felt','hound','velvet','quilt','herring'],dyes:['camel','cream','slate','rose','olive','cocoa','teal','plum'],ones:[[],['hat'],[],['glove'],['hat'],['brolly'],[],['dog']],
 look:{wall:'#566b4b',wall2:'#617757',paper:'sprig',bed:'#8c8496',quilt:['#e7b66b','#56788a','#f0e4cf','#9c5a54'],out:'clear',tune:[5,100]},
 piles:['She Allowed It','She Was Counting','Allergic, Came Anyway','The Lap People','Brought a Fish','The Wrong Chair','Talked Like This To Her','Her Favorites, Both'],
 say:['She looked at me. I apologized.','I gave her the chair. And the salmon.','Eleven people, one lap each.','I am mostly fur now.','She opened the door for us. Out.','I think we were the mouse.','She let me touch one ear.','It was her party? It’s always hers.','She sat on my speech.','She kept the good cushion. And my hat.'],
 pocket:[['feather','A feather on a string. Well used.'],['note','“The cat picked your coat. She is never wrong. V.”'],['photo','A photo: two people on one sofa end. A cat has the rest.'],['note','“There is room for a cat at mine. And for a person. N.”']]},
{name:'A Rough Crossing',line:'When the ship leans, the top coats slide.',n:[28,32,34,36,38,40,44,48],kin:1.3,roll:4,ties:[0,0,2,2,3,3,4,4],three:[0,0,2,0,0,2,0,2],down:[0,0,0,0,.5,0,.5,.4],cuts:['trench','parka','pea','puff','over','cape'],weaves:['wax','cord','tweed','block','herring','felt'],dyes:['must','navy','slate','olive','rust','snow','teal','wine'],ones:[['brolly'],[],['hat'],['glove'],['brolly'],['dog'],[],['brolly']],
 look:{wall:'#3c5566',wall2:'#46606f',paper:'rivet',bed:'#8893a5',quilt:['#1f6fa8','#f4efe2','#d8412f','#7ec8cf'],out:'sea',tune:[7,126]},
 piles:['Green in the Face','The Card Players','Cabin Nine','Brave Until Lunch','The Captain’s Table','Under the Captain’s Table','Saw a Whale','Was Told About the Whale'],
 say:['Is it us moving, or the sea?','I had the soup. Then I didn’t.','My cabin has a fish in it.','We waltzed uphill.','The captain asked me the way.','I’ve only packed hats.','That was the anchor? I sat on it.','Land! No. A big cloud.','I won a deck chair.','Walk like this. It helps.'],
 pocket:[['shell','A shell, and a great deal of sand.'],['note','“Sick as a dog and you read me the whole menu. V.”'],['ticket','Two boat tickets. One way. Together.'],['note','“Ask me on dry land. N.” Under it: “Ask me anywhere. V.”']]},
{name:'The Last Party of the Year',line:'Everybody is here. Even you.',n:[30,34,36,38,42,44,48,54],kin:1.5,ties:[2,2,3,3,4,4,5,5],big:[2,2,2,3,3,3,4,4],three:[0,2,0,2,2,0,4,2],down:[0,0,.5,0,.5,.5,0,.5],cats:[0,1,0,1,0,1,0,1],cuts:ALLCUTS,weaves:['herring','tweed','hound','pane','tartan','velvet','quilt','spot','sequin','block'],dyes:['camel','navy','moss','wine','must','plum','slate','rust','cream','teal','rose','coal'],ones:[['hat'],['dog'],['brolly'],['glove'],['dog'],['hat','brolly'],['glove'],['dog','hat']],
 look:{wall:'#2f4a5e',wall2:'#39566b',paper:'damask',bed:'#8f88a2',quilt:['#ffd95a','#c8322b','#3f8f58','#f6efe0'],out:'fire',tune:[0,108]},
 piles:['Early Night, They Said','The Neighbors, Again','The Opera Lot','The Pirates Came Back','Everybody Called Jean, Again','Dom’s Side','Ten, Nine, Eight','Until One Is Left'],
 say:['Happy new one!','Best pile of coats I ever saw.','Same bed next year?','I kissed a hat stand at midnight.','That was the year? Quick.','We’ll walk. It’s only snowing.','Is somebody still in there?','Thanks for finding it. Again.','You always know which is mine.','See you outside!'],
 pocket:[['ring','A small box. Empty. Good.'],['note','“Said yes before he asked. Told him to ask anyway. V.”'],['key','Two keys on one ring.'],['note','“To whoever sorts the coats: it was you. Every time. Come outside. N. and V.”']]}];
const TITLES=PARTY.flatMap(p=>p.piles),at=(v,i)=>Array.isArray(v)?v[i]:v;
/* pile number 0 to 79 */
const pileSpec=p=>{const q=p/8|0,i=p%8,A=PARTY[q],k=Math.min(1,p/70);return {n:at(A.n,i)-(0),four:p<2?0:Math.min(9,Math.round(at(A.n,i)*(.06+.15*k))),three:at(A.three,i)||0,kin:A.kin||0,ties:at(A.ties,i)||0,down:at(A.down,i)||0,big:at(A.big,i)||0,ones:at(A.ones,i)||[],mine:i===7,roll:A.roll||0,cat:A.cat||at(A.cats,i)||0,hard:p<3?0:.12+.45*k*(.6+.4*(i/7)),near:p<2,lin:LADDER.slice(0,KNOWN[q]),first:LADDER.slice(q?KNOWN[q-1]:0,KNOWN[q]).map(l=>l[0]),cuts:A.cuts,weaves:A.weaves,dyes:A.dyes,pocket:i%2}};
/* after the ending: fresh piles for ever, easy or hard, in any of the ten houses */
const freshSpec=(hard,party,seed)=>{const A=PARTY[party],R=rnd(seed);return {n:hard?50:28,four:hard?9:3,three:hard&&R()<.4?2:0,kin:hard?1.5:.7,ties:hard?4:1,down:hard&&R()<.5?.5:0,big:hard?3:1,ones:R()<.5?['dog']:['hat'],roll:A.roll||0,cat:A.cat||0,hard:hard?.55:.1,lin:LADDER,cuts:A.cuts,weaves:A.weaves,dyes:A.dyes}};
/* END SIM */
/* ---------- cloth, linings and coats ---------- */
const TAU=Math.PI*2,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')},dk=(h,t)=>mix(h,'#120d1c',t),lt=(h,t)=>mix(h,'#fff6e4',t),rgba=(h,a)=>`rgba(${hx(h)},${a})`;
const poly=(c,P,r=3)=>{const n=P.length,m=i=>{const a=P[i%n],b=P[(i+1)%n];return [(a[0]+b[0])/2,(a[1]+b[1])/2]};c.beginPath();c.moveTo(...m(0));for(let i=1;i<=n;i++){const p=P[i%n],q=m(i),d=Math.hypot(q[0]-p[0],q[1]-p[1]);c.arcTo(p[0],p[1],q[0],q[1],Math.min(r,d*.9));c.lineTo(...q)}c.closePath()};
const rough=seed=>{let a=seed*2654435761>>>0||7;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};

/* weaves: each fills a tile of 48 units that repeats. b base, d dark, l light, e second colour */
const line=(c,w,col,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]);c.stroke()};
const WEAVE={
felt(){},
herring(c,b,d,l){for(let x=0;x<48;x+=12)for(let y=-12;y<60;y+=4){const u=x/12%2;line(c,1.7,rgba(l,.55),x,y+(u?6:0),x+12,y+(u?0:6))}for(let x=0;x<48;x+=12)line(c,.8,rgba(d,.55),x,0,x,48)},
tweed(c,b,d,l,e,R){for(let i=0;i<330;i++){c.fillStyle=rgba([d,l,l,e][i%4],.5);c.fillRect(R()*48,R()*48,1.2+R()*1.6,1+R())}for(let y=0;y<48;y+=3)line(c,.5,rgba(d,.3),0,y,48,y)},
hound(c,b,d,l){c.fillStyle=l;for(let y=0;y<48;y+=12)for(let x=0;x<48;x+=12){c.beginPath();for(const [u,v] of [[0,0],[6,0],[6,3],[9,0],[12,0],[6,6],[6,9],[3,12],[0,12],[3,6],[0,6]])c.lineTo(x+u,y+v);c.fill()}},
pane(c,b,d,l){for(const k of [0,24]){line(c,1.8,rgba(l,.85),k+12,0,k+12,48);line(c,1.8,rgba(l,.85),0,k+12,48,k+12)}},
tartan(c,b,d,l,e){c.fillStyle=rgba(e,.62);c.fillRect(0,4,48,13);c.fillRect(4,0,13,48);c.fillStyle=rgba(d,.5);c.fillRect(0,28,48,8);c.fillRect(28,0,8,48);line(c,1.5,rgba(l,.9),0,23,48,23);line(c,1.5,rgba(l,.9),23,0,23,48);line(c,1,rgba(l,.6),0,41,48,41);line(c,1,rgba(l,.6),41,0,41,48)},
pin(c,b,d,l){for(let x=4;x<48;x+=8)line(c,1.3,rgba(l,.75),x,0,x,48)},
cord(c,b,d,l){for(let x=0;x<48;x+=6){line(c,2.4,rgba(d,.55),x+1,0,x+1,48);line(c,1.3,rgba(l,.42),x+4,0,x+4,48)}},
velvet(c,b,d,l,e,R){for(let i=0;i<150;i++){c.fillStyle=rgba(i%2?l:d,.1);const s=2+R()*5;c.fillRect(R()*48,R()*48,s,s*1.6)}},
wax(c,b,d,l){for(let y=0;y<48;y+=2)line(c,.5,rgba(d,.2),0,y,48,y)},
quilt(c,b,d,l){for(let k=-48;k<96;k+=16){line(c,1.5,rgba(d,.75),k,0,k+48,48);line(c,1.5,rgba(d,.75),k+48,0,k,48);line(c,.8,rgba(l,.45),k+1.5,0,k+49.5,48)}},
spot(c,b,d,l,e,R){for(let i=0;i<13;i++){const x=R()*48,y=R()*48,r=3+R()*2;for(const X of [x-48,x,x+48])for(const Y of [y-48,y,y+48]){c.fillStyle=rgba(e,.8);c.beginPath();c.ellipse(X,Y,r*.7,r*.6,i,0,TAU);c.fill();c.strokeStyle=d;c.lineWidth=1.9;c.beginPath();c.ellipse(X,Y,r,r*.85,i,.3,4.6);c.stroke()}}},
sequin(c,b,d,l){for(let y=0;y<48;y+=6)for(let x=0;x<48;x+=6){const X=x+(y/6%2)*3;c.fillStyle=(x*7+y*5)%11<4?rgba(l,.8):rgba(d,.35);c.beginPath();c.arc(X,y+3,2.6,0,TAU);c.fill()}},
block(c,b,d,l,e){c.fillStyle=rgba(e,.9);c.fillRect(0,0,48,24)}};
const DYE={coal:['#3f3f4c','#9aa0b5'],camel:['#b98a52','#7a4f2b'],navy:['#2c4370','#7d9ccb'],moss:['#3d6549','#b9a24e'],wine:['#7c2a3d','#d58a86'],must:['#c5952f','#6e4a1e'],plum:['#5f3a6b','#c79ad0'],slate:['#5f7f9c','#2d3f58'],rust:['#a8522e','#f0b36c'],cream:['#d9c8a4','#8a6a45'],olive:['#737a3f','#d8cf92'],cocoa:['#5c3f32','#c79b74'],rose:['#c07a88','#6d2f45'],teal:['#2a7476','#9fd6c6'],black:['#26242f','#6b6880'],snow:['#c9d3dc','#6f8299']};
const WEAVES=Object.keys(WEAVE),DYES=Object.keys(DYE),tiles={};
const cloth=(w,dye,s)=>{const k=w+dye+s;if(tiles[k])return tiles[k];const c=mk(48*s,48*s),x=c.getContext('2d'),[b,e]=DYE[dye];x.scale(c.width/48,c.height/48);x.fillStyle=b;x.fillRect(0,0,48,48);const R=rough(WEAVES.indexOf(w)*31+5);WEAVE[w](x,b,dk(b,.5),lt(b,.5),e,R);for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(255,245,225,.07)':'rgba(10,5,20,.1)';x.fillRect(R()*48,R()*48,1.6,.8)}return tiles[k]=c};

/* linings: [name, ground, colour, second colour, family that looks alike]. The picture fills a circle of 1 */
const P2=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()},O=(c,f,x,y,r,q=r,t=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,q,t,0,TAU);c.fill()},L=(c,f,w,...p)=>{c.lineCap=c.lineJoin='round';line(c,w,f,...p)},Q=(c,f,d)=>{c.fillStyle=f;c.fill(new Path2D(d))},SS=(c,f,w,d)=>{c.lineCap=c.lineJoin='round';c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))};
const LIN={
star:['Stars','#24316b','#ffd95a','#fff3c0','s',(c,a)=>{c.fillStyle=a;c.beginPath();for(let i=0;i<10;i++){const r=i%2?.45:1.04,t=i*TAU/10-TAU/4;c.lineTo(Math.cos(t)*r,Math.sin(t)*r)}c.closePath();c.fill()}],
cherry:['Cherries','#fbe7d0','#cf2038','#2f7a3c','r',(c,a,b)=>{SS(c,b,.14,'M-.45 .3Q-.3-.5 .35-.9Q.45-.3 .5 .35');Q(c,b,'M.35-.9Q-.1-1.1-.5-.75Q-.1-.5 .35-.9');O(c,a,-.47,.45,.46);O(c,a,.5,.52,.46);O(c,'#fff',-.62,.3,.12);O(c,'#fff',.36,.37,.12)}],
stripe:['Deck chairs','#f6efe0','#d8412f','','w',0],
moon:['Moons','#3c2a63','#f4eaff','#b79be8','m',(c,a)=>Q(c,a,'M.35-.95A1 1 0 1 0 .35 .95A.82 .82 0 1 1 .35-.95')],
fish:['Herrings','#1c6f86','#e9f6f2','#1b3f52','f',(c,a,b)=>{Q(c,a,'M-1 0Q-.4-.75 .45-.1L1-.5V.5L.45 .1Q-.4 .75-1 0');O(c,b,-.55,-.1,.1);SS(c,b,.09,'M-.2-.3Q0 0-.2 .3')}],
heart:['Hearts','#f7c6cf','#b3173f','#fff','h',(c,a)=>Q(c,a,'M0 .95C-1.5-.1-.8-1.1 0-.4C.8-1.1 1.5-.1 0 .95')],
zig:['Zigzags','#f3c23b','#3a2b28','','w',0],
ging:['Kitchen check','#fffaf0','#3f8f58','','g',0],
leaf:['Leaves','#f2ead2','#3c7a3d','#244f2b','l',(c,a,b)=>{Q(c,a,'M-.75 .85Q-1-.6 .8-1Q.9 .7-.75 .85');SS(c,b,.12,'M-.85 .95L.45-.6M-.25 .25L-.3-.3M.1-.15L.5 0')}],
key:['Keys','#8c2f2b','#ffe0a1','','k',(c,a)=>{SS(c,a,.24,'M0-.15V.95M0 .45H.42M0 .85H.5');c.strokeStyle=a;c.lineWidth=.26;c.beginPath();c.arc(0,-.52,.38,0,TAU);c.stroke()}],
anchor:['Anchors','#eef1ef','#1d3a72','','k',(c,a)=>{SS(c,a,.22,'M0-.5V.9M-.45-.2H.45M-.85 .2Q-.7 .95 0 .9Q.7 .95 .85 .2');c.strokeStyle=a;c.lineWidth=.2;c.beginPath();c.arc(0,-.75,.22,0,TAU);c.stroke()}],
daisy:['Daisies','#4f9a62','#fffdf2','#f4b62c','s',(c,a,b)=>{for(let i=0;i<7;i++){const t=i*TAU/7;O(c,a,Math.cos(t)*.62,Math.sin(t)*.62,.42,.24,t)}O(c,b,0,0,.3)}],
bolt:['Lightning','#4a4d5c','#ffe34d','','b',(c,a)=>P2(c,a,.25,-1,-.62,.15,-.05,.15,-.3,1,.65,-.25,.08,-.25)],
wave:['Waves','#dff0f2','#1f6fa8','','w',0],
toad:['Mushrooms','#e9dcc0','#c8322b','#fff8ea','u',(c,a,b)=>{Q(c,'#8d7350','M-.3 0H.3L.38 .95H-.38Z');Q(c,a,'M-1 .12Q-.85-.95 0-.95T1 .12Z');O(c,b,-.45,-.3,.17);O(c,b,.12,-.58,.17);O(c,b,.5,-.2,.17)}],
bee:['Bees','#f6e3a1','#2d2630','#f2a71e','z',(c,a,b)=>{O(c,'#fff',-.25,-.6,.28,.48,-.5);O(c,'#fff',.3,-.6,.28,.48,.5);O(c,b,0,.15,.85,.52);SS(c,a,.2,'M-.3-.28V.55M.1-.32V.62M.48-.2V.5');O(c,a,-.72,.05,.2)}],
argyle:['Argyle','#6b2f63','#f0a8c0','#ffe9ef','g',0],
ring:['Hoops','#111b33','#67d6e8','#67d6e8','o',(c,a)=>{c.strokeStyle=a;c.lineWidth=.24;c.beginPath();c.arc(0,0,.8,0,TAU);c.stroke();c.beginPath();c.arc(0,0,.32,0,TAU);c.stroke()}],
swal:['Swallows','#f4d9c8','#23264d','','v',(c,a)=>Q(c,a,'M0-.35Q-.5-.85-1.1-.5Q-.55-.4-.25 .15L-.5 1L0 .5L.5 1L.25 .15Q.55-.4 1.1-.5Q.5-.85 0-.35')],
lemon:['Lemons','#245f8a','#ffe04a','#9fd07c','r',(c,a,b)=>{c.save();c.rotate(-.5);Q(c,a,'M-1.05 0Q-.8-.1-.7-.3Q0-1 .7-.3Q.8-.1 1.05 0Q.8 .1 .7 .3Q0 1-.7 .3Q-.8 .1-1.05 0');c.restore();Q(c,b,'M.5-.75Q.9-1.15 1.1-.75Q.8-.5 .5-.75')}],
flake:['Snowflakes','#a92f3e','#fff','','s',(c,a)=>{for(let i=0;i<3;i++){c.save();c.rotate(i*TAU/6);SS(c,a,.17,'M0-1V1M-.28-.85L0-.55L.28-.85M-.28 .85L0 .55L.28 .85');c.restore()}}],
cup:['Teacups','#cfe3cf','#8a3a6c','#fff','c',(c,a,b)=>{Q(c,a,'M-.8-.3H.55Q.5 .6-.12 .62Q-.75 .6-.8-.3');SS(c,a,.17,'M.5-.15Q1.05-.2 .9 .15Q.75 .4 .4 .3M-.85 .85H.6');SS(c,a,.12,'M-.35-.5Q-.55-.75-.35-.98M.1-.5Q-.1-.75 .1-.98')}],
spin:['Swirls','#f2e3ea','#c03a86','','o',(c,a)=>{c.strokeStyle=a;c.lineCap='round';c.lineWidth=.25;c.beginPath();for(let t=0;t<11.4;t+=.2){const r=.05+t*.082;c.lineTo(Math.cos(t)*r,Math.sin(t)*r)}c.stroke()}],
cross:['Plus signs','#e9e4da','#26343b','','b',(c,a)=>SS(c,a,.52,'M0-.62V.62M-.62 0H.62')],
ball:['Balloons','#bfe3f4','#e24a3b','#5b4a44','u',(c,a,b)=>{SS(c,b,.09,'M0 .5Q.25 .7 0 1.05');O(c,a,0,-.25,.66,.76);P2(c,a,-.15,.62,.15,.62,0,.42);O(c,'rgba(255,255,255,.75)',-.25,-.52,.12,.2,.5)}],
cat:['Cats','#e5843a','#221a25','#ffe28a','a',(c,a,b)=>{Q(c,a,'M-.85-1L-.35-.6Q0-.7 .35-.6L.85-1Q1.1 .9 0 .9T-.85-1');O(c,b,-.36,.02,.19,.16);O(c,b,.36,.02,.19,.16);P2(c,'#f5a3a8',-.1,.32,.1,.32,0,.46)}],
sun:['Suns','#7ec8cf','#f8f3d8','#e5772a','s',(c,a,b)=>{for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);P2(c,b,-.2,-.62,.2,-.62,0,-1.08);c.restore()}O(c,b,0,0,.56)}],
boat:['Little boats','#2f5aa6','#fff','#f06b4f','t',(c,a,b)=>{Q(c,b,'M-.95 .35H.95Q.7 .9 .4 .9H-.5Q-.8 .8-.95 .35');P2(c,a,-.05,-1,-.05,.2,-.8,.2);P2(c,a,.12,-.75,.12,.2,.72,.2)}],
bow:['Bow ties','#f0eee6','#5d3fa0','#3b2570','i',(c,a,b)=>{P2(c,a,-1.05,-.62,0,-.05,0,.05,-1.05,.62);P2(c,a,1.05,-.62,0,-.05,0,.05,1.05,.62);O(c,b,0,0,.24,.3)}],
pear:['Pears','#5b2038','#b9d455','#6a4a2c','r',(c,a,b)=>{Q(c,a,'M0-.75Q.35-.75 .36-.25Q.38 0 .62 .25Q.85 .95 0 .97Q-.85 .95-.62 .25Q-.38 0-.36-.25Q-.35-.75 0-.75');SS(c,'#e7c98b',.13,'M0-.75Q.05-1 .25-1.08')}],
spot:['Big spots','#f5ead6','#1f1c29','','o',(c,a)=>O(c,a,0,0,.72)],
umb:['Umbrellas','#f4cf63','#1f5b66','#1f5b66','j',(c,a)=>{Q(c,a,'M-1 .05Q-.9-.9 0-.95Q.9-.9 1 .05Q.75-.2 .5 .05Q.25-.2 0 .05Q-.25-.2-.5 .05Q-.75-.2-1 .05');SS(c,a,.15,'M0-.95V.75Q0 1.02 .25 .98Q.42 .92 .4 .72')}],
cactus:['Cactuses','#f3b79a','#2c6b4b','','k',(c,a)=>SS(c,a,.42,'M0-.75V.9M-.66-.25V.05Q-.66 .3 0 .3M.66-.5V-.1Q.66 .1 0 .1')],
eye:['Wide eyes','#35705f','#fff','#1a1a25','e',(c,a,b)=>{Q(c,a,'M-1.05 0Q0-1.15 1.05 0Q0 1.15-1.05 0');O(c,b,0,0,.38);O(c,a,-.12,-.14,.11)}]
};
const LINS=Object.keys(LIN);
/* a lining laid over the whole coat; what may show is clipped by the coat */
const lay=(c,id)=>{if(id==='patch')return patchwork(c,foundList());const [,g,a,b,,f]=LIN[id];c.fillStyle=g;c.fillRect(-70,-90,140,170);
 if(id==='stripe'){c.fillStyle=a;for(let x=-70;x<70;x+=18)c.fillRect(x-4.5,-90,9,170)}
 else if(id==='zig'||id==='wave')for(let y=-84;y<80;y+=17){c.strokeStyle=a;c.lineWidth=6.5;c.lineJoin=id==='zig'?'miter':'round';c.beginPath();for(let x=-72;x<=72;x+=id==='zig'?12:2)c.lineTo(x,id==='zig'?y+(x/12%2?6:-6):y+Math.sin(x/5)*4.2);c.stroke()}
 else if(id==='ging'){c.fillStyle=rgba(a,.55);for(let x=-77;x<70;x+=22)c.fillRect(x+5.5,-90,11,170);for(let y=-88;y<80;y+=22)c.fillRect(-70,y,140,11)}
 else if(id==='argyle'){c.fillStyle=a;for(let y=-96;y<90;y+=34)for(let x=-72;x<=72;x+=24){c.beginPath();c.moveTo(x,y-17);c.lineTo(x+12,y);c.lineTo(x,y+17);c.lineTo(x-12,y);c.fill()}c.strokeStyle=b;c.lineWidth=1.6;for(let k=-10;k<11;k++){c.beginPath();c.moveTo(k*24-84,-130);c.lineTo(k*24+156,210);c.moveTo(k*24+84,-130);c.lineTo(k*24-156,210);c.stroke()}}
 else for(let i=-4;i<5;i++)for(let j=-3;j<4;j++){c.save();c.translate(i*25,j*33+(i&1?16.5:0)+2);c.scale(12.6,12.6);f(c,a,b);c.restore()}};

/* soft line: the blurred shadow of a stroke that is drawn far outside the picture */
const soft=(c,col,w,blur,s,...p)=>{c.save();c.shadowColor=col;c.shadowBlur=blur*s;c.shadowOffsetX=4000;c.lineCap='round';c.strokeStyle='#000';c.lineWidth=w;const T=c.getTransform();c.setTransform(T.a,T.b,T.c,T.d,T.e-4000,T.f);c.beginPath();c.moveTo(p[0],p[1]);if(p.length===4)c.lineTo(p[2],p[3]);else c.quadraticCurveTo(p[2],p[3],p[4],p[5]);c.stroke();c.restore()};
const fuzz=(c,P,col,n,len,R)=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(d/n);for(let k=0;k<m;k++){const t=(k+R())/m,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,q=Math.atan2(y,x)+(R()-.5)*1.2;line(c,1.3,col[(R()*col.length)|0],x-Math.cos(q)*len*.6,y-Math.sin(q)*len*.6,x+Math.cos(q)*len*.6,y+Math.sin(q)*len*.6+1)}}};
const knob=(c,x,y,r,col)=>{O(c,'rgba(10,5,20,.45)',x+.7,y+1.1,r);O(c,dk(col,.35),x,y,r);O(c,col,x-.2,y-.3,r*.86);O(c,lt(col,.45),x-r*.25,y-r*.35,r*.35,r*.2,-.6);if(r>2.2)for(const [u,v] of [[-.28,0],[.28,0]])O(c,dk(col,.7),x+u*r,y+v*r,r*.15)};
/* one coat. o: how far it lies open, 0 to 1 */
const drawCoat=(c,q,s,o=0)=>{const g=SH[q.s],A=parts(q.s),B=A[0],[base,sec]=DYE[q.d],pat=c.createPattern(cloth(q.w,q.d,Math.max(1,Math.round(s*2)/2)),'repeat'),R=rough(SHAPES.indexOf(q.s)*9+3),ts=1/Math.max(1,Math.round(s*2)/2),t=g.top,H=g.len-t,edge=dk(base,.62),fur=g.x==='fur',metal=q.b||'#e2b64f';
 const paint=(P,r,turn=0,tone=0)=>{c.save();poly(c,P,r);c.clip();c.save();c.rotate(turn);c.scale(ts,ts);c.fillStyle=pat;c.fillRect(-120/ts,-120/ts,240/ts,240/ts);c.restore();if(tone){c.fillStyle=tone>0?`rgba(255,240,215,${tone})`:`rgba(14,6,26,${-tone})`;c.fillRect(-120,-120,240,240)}return ()=>{c.restore();poly(c,P,r);c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}};
 c.lineJoin='round';
 /* hood behind */
 if(g.c==='hood'){const P=A[3],e=paint(P,8,0,-.08);soft(c,'rgba(255,240,210,.5)',4,5,s,-12,t-20,0,t-24,10,t-20);e();c.save();c.translate(0,t-5);c.scale(.66,.72);c.translate(0,-(t-5));poly(c,P,9);c.clip();c.fillStyle=LIN[q.l][1];c.fillRect(-60,t-40,120,80);c.fillStyle='rgba(14,6,26,.3)';c.fillRect(-60,t-40,120,80);c.restore();if(q.s==='parka')fuzz(c,P.slice(0,7).concat([[0,t+2]]),[lt(sec,.55),lt(sec,.3),'#fff3dd'],1.3,7,R)}
 /* sleeves */
 if(g.sl)for(const k of [1,2]){const P=A[k],m=k===1?-1:1,e=paint(P,4,-m*g.sa,k===2?-.12:.03),a=P[k===1?2:3],b=P[k===1?1:4];
  soft(c,'rgba(8,3,18,.6)',5,6,s,m*(g.sh-11),t+18,m*(g.sh-4),t+40,(a[0]+b[0])/2-m*6,(a[1]+b[1])/2);soft(c,'rgba(255,240,212,.45)',3,4,s,m*(g.sh+2),t+16,(a[0]+m*(g.sh+4))/2,(a[1]+t+16)/2,a[0]-m*3,a[1]-4);
  soft(c,'rgba(8,3,18,.4)',2,2.5,s,m*(g.sh-4),t+34,m*(g.sh+4),t+31,m*(g.sh+9),t+33);soft(c,'rgba(8,3,18,.35)',2,2.5,s,m*(g.sh),t+42,m*(g.sh+6),t+39,m*(g.sh+12),t+42);
  if(g.x==='puff')for(let i=1;i<5;i++){const u=i/5,X=(P[k===1?4:1][0])+((a[0]+b[0])/2-P[k===1?4:1][0])*u,Y=t+6+((a[1]+b[1])/2-t-6)*u;soft(c,'rgba(8,3,18,.75)',2,2,s,X-m*13,Y+3,X+m*13,Y-1)}e();
  /* cuff with a lick of lining */
  const ux=a[0]-b[0],uy=a[1]-b[1],L0=Math.hypot(ux,uy),nx=-uy/L0*(m>0?-1:1)*1,ny=ux/L0*(m>0?-1:1);const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;c.save();c.translate(cx,cy);c.rotate(Math.atan2(uy,ux));c.fillStyle=LIN[q.l][1];c.strokeStyle=edge;c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,L0/2+.6,3.3,0,0,TAU);c.fill();c.stroke();c.fillStyle='rgba(10,4,20,.35)';c.beginPath();c.ellipse(0,0,L0/2-1.5,1.7,0,0,TAU);c.fill();c.restore();
  if(fur)fuzz(c,P,[lt(base,.35),base,dk(base,.3)],1.1,7,R)}
 /* the inside */
 c.save();poly(c,B,4);c.clip();c.save();c.translate(0,t+H*(g.len<40?.66:.7)-2-(g.len<40?0:16.5));if(g.len<40)c.scale(.94,.94);lay(c,q.l);c.restore();soft(c,'rgba(10,4,24,.34)',7,9,s,0,t+4,2,t+H*.5,-3,g.len);soft(c,'rgba(255,255,255,.3)',4,6,s,10,t+H*.45,12,t+H*.7,15,g.len);
 const gr=c.createLinearGradient(0,t,0,t+24);gr.addColorStop(0,'rgba(10,4,24,.6)');gr.addColorStop(1,'rgba(10,4,24,0)');c.fillStyle=gr;c.fillRect(-60,t,120,24);c.restore();poly(c,B,4);c.strokeStyle=edge;c.lineWidth=1.5;c.stroke();
 /* the two fronts, lying open */
 const wide=g.c==='cape'?1.15:1,ci=(10.5+10*o)*wide,hi=Math.min(g.he-6.5,g.he*(.67+.14*o)),mid=t+H*.42,wi=(ci+hi)/2+2;
 for(const m of [-1,1]){const shift=m<0?-1.5:1.5,P=[[m*5,t-1],[m*g.sh*.6,t+2],[m*g.sh,t+7],[m*(g.sh+(g.sl?-1:6)),t+30],[m*g.wa,t+H*.55],[m*g.he,g.len-3],[m*(g.he*.5+hi*.5),g.len+1.5],[m*hi+shift,g.len-1],[m*wi+shift,t+H*.68],[m*ci,mid-4],[m*(4+ci*.35),t+12]];
  if(g.x==='tails'){P[5]=[m*(g.he-1),g.len];P[6]=[m*(g.he-5),g.len+1];P[7]=[m*(g.he-9),g.len-3];P[8]=[m*(g.wa-5),t+H*.56];P.splice(9,0,[m*(ci+3),t+H*.53])}
  c.save();poly(c,B,4);c.clip();c.shadowColor='rgba(8,2,20,.85)';c.shadowBlur=6*s;c.shadowOffsetX=-m*1.5*s;c.shadowOffsetY=1.5*s;poly(c,P,4);c.fillStyle=base;c.fill();c.restore();
  const e=paint(P,4,m*.05,m>0?-.1:.04);
  if(q.w==='velvet'||q.w==='wax'){soft(c,`rgba(255,240,220,${q.w==='wax'?.8:.5})`,q.w==='wax'?2:4,q.w==='wax'?2:6,s,m*(g.sh-9),t+14,m*(g.wa-3),t+H*.5,m*(g.he-9),g.len-6)}
  soft(c,'rgba(8,3,18,.5)',4,6,s,m*(g.sh-5),t+26,m*(g.wa-9),t+H*.55,m*(g.he-13),g.len);soft(c,'rgba(8,3,18,.35)',3,4,s,m*(g.wa-1),t+H*.5,m*(g.he-2),t+H*.8,m*(g.he-2),g.len);soft(c,'rgba(255,240,212,.4)',3,5,s,m*(ci+5),mid+4,m*(wi+5),t+H*.7,m*(hi+5),g.len-4);soft(c,'rgba(255,240,212,.35)',3,5,s,m*9,t+5,m*g.sh*.7,t+6,m*(g.sh-3),t+12);
  if(g.x==='puff')for(let y=t+14;y<g.len;y+=11){soft(c,'rgba(8,3,18,.8)',2,2.2,s,0,y+1,m*18,y+3,m*40,y);soft(c,'rgba(255,244,225,.5)',2.5,3,s,m*6,y+5.5,m*18,y+7,m*36,y+5)}
  if(g.x==='fur'){for(let i=0;i<150;i++){const x=m*R()*g.he,y=t+R()*H;line(c,1.2,rgba([lt(base,.45),dk(base,.45),base][i%3],.75),x,y,x+(R()-.5)*3,y+5)}}
  e();
  c.strokeStyle=rgba(lt(base,.55),.75);c.lineWidth=.8;c.setLineDash([2.2,1.8]);c.beginPath();c.moveTo(m*(ci+3),mid);c.lineTo(m*(wi+3),t+H*.68);if(g.x!=='tails')c.lineTo(m*(hi+3)+shift,g.len-4);c.stroke();c.setLineDash([]);
  if(g.x==='pocket'||g.x==='belt'){const y=t+H*.64,x=m*(g.wa+wi)/2+m*1.5;c.save();c.translate(x,y);c.rotate(m*.12);c.fillStyle=dk(base,.3);c.fillRect(-6.5,-1.8,13,4.4);c.strokeStyle=edge;c.lineWidth=.9;c.strokeRect(-6.5,-1.8,13,4.4);c.restore()}
  if(g.x==='slits'){c.strokeStyle=edge;c.lineWidth=1.8;c.beginPath();c.moveTo(m*26,t+34);c.lineTo(m*29,t+54);c.stroke()}
  if(fur)fuzz(c,[[m*(ci),mid-4],[m*wi,t+H*.68],[m*hi,g.len-1],[m*g.he,g.len-3],[m*g.wa,t+H*.55],[m*g.sh,t+7]],[lt(base,.4),base,dk(base,.25)],1.2,7,R)}
 if(g.x==='belt'||g.x==='sash'){const y=t+H*.5;for(const m of [-1,1]){c.strokeStyle=edge;c.lineCap='round';c.lineWidth=6.6;c.beginPath();c.moveTo(m*(g.wa-1),y);c.quadraticCurveTo(m*(g.wa-8),y+2,m*(wi-1),y+4);if(g.x==='sash')c.quadraticCurveTo(m*(wi-3),y+16,m*(wi+3),y+25);c.stroke();c.strokeStyle=g.x==='sash'?sec:dk(base,.22);c.lineWidth=4.4;c.stroke()}}
 /* collar */
 const col=(P,r=2.5,tone=.1,use)=>{for(const m of [-1,1]){const X=P.map(p=>[m*p[0],p[1]]);c.save();c.shadowColor='rgba(8,2,20,.7)';c.shadowBlur=4*s;c.shadowOffsetY=1.4*s;poly(c,X,r);c.fillStyle=base;c.fill();c.restore();if(use){poly(c,X,r);c.fillStyle=use;c.fill();c.strokeStyle=dk(use,.55);c.lineWidth=1.3;c.stroke()}else paint(X,r,m*.7,m>0?tone-.12:tone)()}};
 const nk=()=>{c.fillStyle='rgba(12,5,22,.55)';c.beginPath();c.ellipse(0,t+3,9,4.5,0,0,TAU);c.fill();c.fillStyle='#f3e7cb';c.fillRect(-4.5,t+6,9,4.5);c.fillStyle='#8a3b3b';c.fillRect(-2.8,t+7.6,5.6,1.2)};nk();
 if(g.c==='notch')col([[2,t-4],[12,t-2],[19,t+9],[15,t+12],[21,t+14],[ci+2,mid+1],[ci-3,mid-8],[5,t+9]]);
 if(g.c==='wide')col([[2,t-4],[14,t-3],[25,t+10],[18,t+13],[25,t+16],[ci+3,mid],[ci-3,mid-6],[5,t+8]],2.5,.12);
 if(g.c==='peak')col([[2,t-4],[11,t-2],[17,t+10],[26,t+7],[19,t+20],[ci+2,mid+5],[ci-3,mid-4],[4,t+8]],1.6,.1,q.d==='black'||q.d==='coal'?'#4a4658':dk(base,.35));
 if(g.c==='storm')col([[2,t-5],[15,t-3],[23,t+8],[20,t+13],[27,t+17],[ci+3,mid-2],[ci-3,mid-8],[5,t+8]],2,.06);
 if(g.c==='round')col([[1,t-4],[12,t-3],[19,t+5],[16,t+14],[8,t+15],[4,t+6]],5,.2,lt(sec,.4));
 if(g.c==='cape')col([[1,t-5],[12,t-4],[21,t+6],[16,t+15],[7,t+14],[3,t+6]],4,.1,sec);
 if(g.c==='stand')col([[1,t-7],[11,t-6],[16,t+2],[13,t+11],[6,t+11],[3,t+3]],4,.2);
 if(g.c==='hood')col([[3,t+1],[14,t],[18,t+8],[11,t+15],[6,t+12]],4,.12);
 if(g.c==='shawl')col([[2,t-4],[11,t-3],[19,t+12],[ci+7,mid+4],[wi+5,t+H*.52],[wi-2,t+H*.52],[ci-3,mid-4],[5,t+8]],5,.1,sec);
 if(g.c==='fur'){const f=[lt(sec,.5),lt(sec,.25),sec,'#fff4df'];for(const m of [-1,1])for(let i=0;i<46;i++){const u=i/45,x=m*(6+Math.sin(u*2.6)*13),y=t-2+u*26;O(c,f[i%4],x+(R()-.5)*7,y,3.1,2.3,R()*3)}fuzz(c,[[-20,t+8],[-9,t-4],[0,t-3],[9,t-4],[20,t+8],[12,t+24],[6,t+10],[-6,t+10],[-12,t+24]],f,1,7,R)}
 /* buttons */
 const y0=mid+6,y1=t+H*.82,ex=u=>{const f=(y0+u*(y1-y0)-mid)/(t+H*.68-mid);return ci+(wi-ci)*Math.min(1,f)+(hi-wi)*Math.max(0,(f-1)*.7)};
 if(g.b==='two'||g.b==='three'){const n=g.b==='two'?2:3,a=g.b==='two'?.0:0;for(let i=0;i<n;i++){const u=g.x==='tails'?i*.18-.1:a+i*(n===2?.45:.4);knob(c,-ex(u)-6.5,y0+u*(y1-y0),3.1,metal)}}
 if(g.b==='four')for(const u of [.02,.55])for(const k of [6,13.5])knob(c,-ex(u)-k,y0+u*(y1-y0)+(g.x==='belt'&&u>.1?5:0),2.9,metal);
 if(g.b==='toggle')for(const u of [0,.45]){const x=-ex(u)-5,y=y0+u*(y1-y0);L(c,dk(base,.6),1.6,x-4,y,x+5,y);c.save();c.translate(x,y);c.rotate(.2);c.fillStyle='#3b2416';c.fillRect(-4.6,-2.4,9.2,4.8);c.fillStyle='#e9c48a';c.fillRect(-4,-1.9,8,3.6);c.restore()}
 if(g.b==='zip')for(const m of [-1,1]){c.strokeStyle='#e8e2d2';c.lineWidth=1.8;c.setLineDash([1.3,1.2]);c.beginPath();c.moveTo(m*(ci+.4),mid-2);c.lineTo(m*(wi+.4)+m*1.5,t+H*.68);c.lineTo(m*(hi+.4)+m*1.5,g.len-3);c.stroke();c.setLineDash([])}
 if(g.b==='clasp'){const y=t+15;knob(c,-8,y,3.3,metal);knob(c,8,y,3.3,metal);c.strokeStyle=metal;c.lineWidth=1.4;c.beginPath();c.moveTo(-7,y+1);c.quadraticCurveTo(0,y+8,7,y+1);c.stroke()}
};
/* baked pictures. Each coat has one lit, one in the shade, one lying open, and its shadow */
const PX=68,PY=70,bakeCoat=(q,s,o)=>{const c=mk(PX*2*s,PY*2*s),x=c.getContext('2d');x.scale(s,s);x.translate(PX,PY);drawCoat(x,q,s,o);
 x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(-50,-60,45,60);g.addColorStop(0,'rgba(255,226,160,.22)');g.addColorStop(.45,'rgba(255,226,160,0)');g.addColorStop(1,'rgba(20,8,40,.3)');x.fillStyle=g;x.fillRect(-PX,-PY,PX*2,PY*2);x.globalCompositeOperation='source-over';return c};
const tintOf=(k,col)=>{const c=mk(k.width,k.height),x=c.getContext('2d');x.drawImage(k,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c};
const shadowOf=(k,s)=>{const c=mk(k.width+24*s,k.height+24*s),x=c.getContext('2d');x.shadowColor='rgba(8,3,18,.85)';x.shadowBlur=7*s;x.shadowOffsetX=5000;x.drawImage(k,12*s-5000,12*s);return c};
/* ---------- what is not a coat, the back of a coat, and people ---------- */
/* the lining of the coat nobody came in: a patch for every lining found so far */
const patchwork=(c,found)=>{c.fillStyle='#efe4cb';c.fillRect(-70,-90,140,170);let i=0;for(let y=-58;y<62;y+=20)for(let x=-30;x<30;x+=20,i++){const l=found[i*7%Math.max(found.length,1)];if(i>=found.length||!l){c.strokeStyle='rgba(120,90,60,.35)';c.lineWidth=.8;c.strokeRect(x+1,y+1,18,18);continue}c.save();c.beginPath();c.rect(x,y,20,20);c.clip();c.translate(x+10,y+10);c.scale(.62,.62);lay(c,l);c.restore();c.strokeStyle='#fff6df';c.lineWidth=1;c.setLineDash([2.2,1.6]);c.strokeRect(x,y,20,20);c.setLineDash([])}};
/* a coat lying on its face */
const drawBack=(c,q,s)=>{const g=SH[q.s],A=parts(q.s),t=g.top,H=g.len-t,[base,sec]=DYE[q.d],pz=Math.max(1,Math.round(s*2)/2),pat=c.createPattern(cloth(q.w,q.d,pz),'repeat'),edge=dk(base,.62),R=rough(5);c.lineJoin='round';
 const P=(p,r,tone)=>{c.save();poly(c,p,r);c.clip();c.save();c.scale(1/pz,1/pz);c.fillStyle=pat;c.fillRect(-120*pz,-120*pz,240*pz,240*pz);c.restore();if(tone){c.fillStyle=`rgba(14,6,26,${tone})`;c.fillRect(-99,-99,198,198)}return ()=>{c.restore();poly(c,p,r);c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}};
 if(g.sl)for(const k of [1,2]){const e=P(A[k],4,.1),m=k===1?-1:1;soft(c,'rgba(8,3,18,.55)',4,5,s,m*(g.sh-8),t+20,m*(g.sh+3),t+44);e()}
 const e=P(A[0],4,0);soft(c,'rgba(8,3,18,.5)',2,2,s,0,t+6,0,g.len);soft(c,'rgba(8,3,18,.4)',5,7,s,-g.wa+10,t+H*.5,-g.he+14,g.len);soft(c,'rgba(8,3,18,.4)',5,7,s,g.wa-10,t+H*.5,g.he-14,g.len);soft(c,'rgba(255,240,212,.35)',5,8,s,-14,t+16,-18,g.len-8);e();
 if(A[3])P(A[3],8,.06)();c.fillStyle=dk(base,.25);c.strokeStyle=edge;c.lineWidth=1.2;c.beginPath();c.rect(-15,t+H*.46,30,7);c.fill();c.stroke();knob(c,-10,t+H*.46+3.5,2.6,'#e2b64f');knob(c,10,t+H*.46+3.5,2.6,'#e2b64f');if(!A[3]){poly(c,[[-13,t-3],[13,t-3],[17,t+8],[0,t+11],[-17,t+8]],3);c.fillStyle=g.c==='cape'||g.c==='shawl'||g.c==='round'||g.c==='fur'?sec:dk(base,.15);c.fill();c.stroke()}if(g.x==='fur')fuzz(c,A[0],[lt(base,.35),base,dk(base,.3)],1.1,7,R)};
const drawThing=(c,k,s)=>{const P=parts(k)[0],ink='#2a1a22';c.lineJoin=c.lineCap='round';
 if(k==='dog'){const R=rough(8),f=['#c98d4e','#a96e35','#e0ac6c','#8b5527'];c.fillStyle='#a96e35';poly(c,P,16);c.fill();for(let i=0;i<620;i++){const t=R()*TAU,r=Math.sqrt(R()),x=Math.cos(t)*r*42,y=2+Math.sin(t)*r*25;line(c,1.7,f[(R()*4)|0],x,y,x+3-R()*2,y+6)}fuzz(c,P,f,1.1,9,R);soft(c,'rgba(40,15,10,.5)',5,7,s,-20,4,6,16,34,2);
  /* an ear and the end of a tail: you can tell, if you look */
  Q(c,'#7a4520','M-38-6Q-50 4-43 20Q-30 22-26 6Q-28-6-38-6');SS(c,'rgba(40,15,10,.5)',1.2,'M-38-6Q-50 4-43 20Q-30 22-26 6');SS(c,'#7a4520',7,'M34 22Q48 20 46 6');SS(c,'#e0ac6c',3,'M36 21Q46 19 45 8')}
 if(k==='glove'){Q(c,'#b5402f','M-16 20Q-19 4-20-2Q-30-10-25-17Q-18-20-11-8Q-12-34 2-35Q17-34 18-8L16 20Z');SS(c,'#5f1b1b',1.6,'M-16 20Q-19 4-20-2Q-30-10-25-17Q-18-20-11-8Q-12-34 2-35Q17-34 18-8L16 20Z');c.fillStyle='#f3e6cc';c.beginPath();c.rect(-18,14,36,13);c.fill();c.strokeStyle='#5f1b1b';c.stroke();for(let x=-14;x<18;x+=5)line(c,1.2,'#c9ae86',x,16,x,25);O(c,'#f3e6cc',2,-14,6);P2(c,'#b5402f',0,-18,4,-14,2,-10,-1,-14)}
 if(k==='hat'){O(c,ink,0,13,41,10);O(c,'#3b3348',0,11,40,8.5);Q(c,'#3b3348','M-21-24H21L23 10Q0 17-23 10Z');c.fillStyle='#b3173f';c.beginPath();c.moveTo(-22.300,2);c.quadraticCurveTo(0,10,22.300,2);c.lineTo(23,10);c.quadraticCurveTo(0,17,-23,10);c.fill();O(c,'#544a66',0,-24,21,5.5);O(c,'#2b2436',0,-24,16,3.5);soft(c,'rgba(255,240,220,.6)',3,4,s,-13,-16,-14,0);SS(c,ink,1.5,'M-21-24L-23 10M21-24L23 10')}
 if(k==='brolly'){Q(c,'#1f6f86','M-6-52H6L12-28L11 24H-11L-12-28Z');for(const x of [-6,0,6])line(c,1.3,'#103e4d',x*.5,-50,x,24);SS(c,'#103e4d',1.6,'M-6-52H6L12-28L11 24H-11L-12-28Z');c.fillStyle='#f0c35a';c.fillRect(-11.500,-6,23,6);SS(c,'#5b3419',5.500,'M0 24V40Q0 50 8 48Q13 46 12 39');SS(c,'#a86a35',3,'M0 24V40Q0 50 8 48Q13 46 12 39')}};
const bakeIt=(q,s,o)=>{const c=mk(PX*2*s,PY*2*s),x=c.getContext('2d');x.scale(s,s);x.translate(PX,PY);if(q.back)drawBack(x,q,s);else if(q.k&&q.k!=='c'&&q.k!=='mine')drawThing(x,q.k,s);else return bakeCoat(q,s,o);return c};

/* the cat. pose: 0 asleep in a ball, 1 in the air */
const drawCat=(c,t,pose,look)=>{const br=1+Math.sin(t*1.7)*.018;c.save();c.lineCap=c.lineJoin='round';
 if(pose){Q(c,'#f1e6d6','M-34 4Q-20-16 8-12Q26-14 34-4Q30 10 8 10Q-20 14-34 4');Q(c,'#3a3038','M-20-8Q-4-18 8-11Q2 2-12 2Q-22 0-20-8');SS(c,'#f1e6d6',7,'M-24 6L-40 20M-14 8L-28 24M26 4L44 14M20 8L38 22');SS(c,'#3a3038',7,'M-32 0Q-52-6-54-24');O(c,'#f1e6d6',38,-12,13,11.500);P2(c,'#3a3038',28,-20,31,-32,38,-22);P2(c,'#c98145',40,-22,49,-31,49,-17);O(c,'#26202b',43,-13,2,2.600);c.restore();return}
 c.scale(1.02,br);O(c,'rgba(10,4,20,.4)',2,7,37,23);O(c,'#f1e6d6',0,0,35,23);Q(c,'#3a3038','M-8-22Q20-26 31-9Q24 6 8 0Q-6-8-8-22');Q(c,'#c98145','M33-4Q36 14 16 20Q10 10 20 3Q28-2 33-4');SS(c,'rgba(60,35,40,.35)',1.500,'M6 2Q20 6 22 17');SS(c,'#3a3038',9,'M30 10Q18 26-10 21');SS(c,'#564a52',3,'M28 9Q17 22-8 18');
 c.save();c.translate(-19,5);P2(c,'#3a3038',-13,-7,-13,-20,-3,-12);P2(c,'#c98145',4,-12,13,-19,13,-6);O(c,'#f1e6d6',0,0,15,12.500);Q(c,'#c98145','M2-12Q14-11 15-1Q7-3 2-12');SS(c,'#4b3a3f',1.500,look?'M-9-1H-5M5-1H9':'M-9-1Q-7 1.500-5-1M5-1Q7 1.500 9-1');if(look){O(c,'#e8c640',-7,-1.500,3.200,look>1?3.200:1.500);O(c,'#e8c640',7,-1.500,3.200,look>1?3.200:1.500);O(c,'#1b1520',-7,-1.500,1,look>1?2.700:1.400);O(c,'#1b1520',7,-1.500,1,look>1?2.700:1.400)}P2(c,'#e08f92',-1.800,3,1.800,3,0,5);SS(c,'#4b3a3f',1,'M0 5Q-2 8-4 6.500M0 5Q2 8 4 6.500');c.restore();c.restore()};
/* the dog, once it is awake */
const drawDog=(c,t)=>{const u=Math.sin(t*16);c.lineCap=c.lineJoin='round';SS(c,'#8b5527',8,`M-22 10L${-26+u*7} 30M-12 12L${-12-u*7} 31M18 10L${18+u*7} 31M26 8L${30-u*7} 30`);Q(c,'#c98d4e','M-32-4Q-28-18 0-16Q24-18 32-8Q34 14 20 16Q-10 20-26 15Q-36 10-32-4');SS(c,'#a96e35',9,`M-30-4Q-46-14 ${-46+u*5}-30`);for(let i=0;i<9;i++)SS(c,i%2?'#e0ac6c':'#a96e35',3,`M${-24+i*6} ${-10+i%3*5}l-5 9`);Q(c,'#c98d4e','M22-10Q20-36 40-36Q52-36 53-25Q66-24 64-15Q60-8 48-9Q40 2 28 2Z');Q(c,'#7a4520','M28-34Q16-30 18-10Q28-6 34-22Z');O(c,'#20151b',63,-22,4,3.400);O(c,'#20151b',46,-25,2.400,3);O(c,'#fff',45.300,-26,.8);Q(c,'#e8707a',`M50-10Q52 2 58 ${-1+u*2}Q60-6 57-11Z`)};

/* people: skin, hair, hair colour, hat, face. One made from a number */
const SKIN=['#f3cfae','#e2ab7f','#c58757','#9a6239','#6d4229','#f7dcc4'],HAIRC=['#3a2a2c','#7a4a2a','#c98d3e','#8a8790','#e6e0da','#a8452c','#1f1a24'];
const guest=n=>{const R=rough(n*13+1);return {skin:SKIN[R()*6|0],hair:R()*7|0,hc:HAIRC[R()*7|0],hat:R()<.34?1+(R()*5|0):0,beard:R()<.18,specs:R()<.22,h:.93+R()*.14,dress:DYE[DYES[R()*14|0]][R()*2|0],hatc:DYE[DYES[R()*14|0]][0],seed:n}};
/* 100 wide and 172 high, the feet at 0,0. coat: a baked coat or nothing */
const drawGuest=(c,g,coat,o={})=>{const ink='#2b1b26',sk=g.skin,kid=o.kid;c.save();c.lineCap=c.lineJoin='round';const y=-122;
 /* legs */
 const tr=dk(g.dress,.45);SS(c,tr,9,'M-8-36V-6M8-36V-6');Q(c,ink,'M-3-1Q-3-9-9-9Q-18-8-19-1ZM3-1Q3-9 9-9Q18-8 19-1Z');
 /* long hair behind */
 if(g.hair===2||g.hair===5)Q(c,g.hc,`M-19 ${y-4}Q-25 ${y+34}-14 ${y+36}H14Q25 ${y+34} 19 ${y-4}Z`);
 if(!coat){SS(c,g.dress,11,'M-17-92Q-28-76-24-56M17-92Q28-76 24-56');O(c,sk,-24,-52,5.500);O(c,sk,24,-52,5.500);Q(c,g.dress,'M-19-96Q0-104 19-96Q20-64 21-32H-21Q-20-64-19-96');SS(c,rgba('#ffffff',.4),2,'M-8-98L0-84L8-98')}
 SS(c,dk(sk,.15),10,`M0 ${y+12}V-98`);
 if(coat){const f=o.cs||.92;c.drawImage(coat,-PX*f,-66-PY*f,PX*2*f,PY*2*f);if(!o.noHands){O(c,sk,-37*f-1,-60+(o.hand||0),5);O(c,sk,37*f+1,-60+(o.hand||0),5)}}
 /* head */
 O(c,sk,-17,y+1,4,5);O(c,sk,17,y+1,4,5);O(c,sk,0,y,17,18.500);O(c,rgba('#e0605a',.28),-9,y+6,4.500,3);O(c,rgba('#e0605a',.28),9,y+6,4.500,3);
 const e=o.blink?.4:2.300;O(c,ink,-6.200,y-.5,1.900,e);O(c,ink,6.200,y-.5,1.900,e);SS(c,dk(g.hc,.2),1.800,`M-9.500 ${y-6.500}Q-6.500 ${y-8.500}-3.500 ${y-6.500}M9.500 ${y-6.500}Q6.500 ${y-8.500} 3.500 ${y-6.500}`);SS(c,dk(sk,.28),1.700,`M0 ${y+1}q2.500 3.500-.5 4`);
 if(g.beard&&!kid)Q(c,g.hc,`M-16.500 ${y+2}Q-16 ${y+24} 0 ${y+25}Q16 ${y+24} 16.500 ${y+2}Q10 ${y+7} 0 ${y+6.500}Q-10 ${y+7}-16.500 ${y+2}`);
 if(seedOdd(g))Q(c,'#7d2230',`M-6 ${y+8.500}Q0 ${y+17} 6 ${y+8.500}Z`);else SS(c,'#7d2230',1.900,`M-5.500 ${y+9.500}Q0 ${y+14} 5.500 ${y+9.500}`);
 if(g.specs){c.strokeStyle=ink;c.lineWidth=1.500;for(const x of [-6.500,6.500]){c.beginPath();c.arc(x,y-.5,5.200,0,TAU);c.stroke()}SS(c,ink,1.500,`M-1.300 ${y-1}H1.300`)}
 /* hair */
 const H=g.hc;if(g.hair===0)Q(c,H,`M-18 ${y}Q-20 ${y-22} 0 ${y-22}Q20 ${y-22} 18 ${y}Q14 ${y-12} 4 ${y-12}Q-12 ${y-11}-18 ${y}`);if(g.hair===1){O(c,H,0,y-24,9,8);Q(c,H,`M-18 ${y+2}Q-20 ${y-21} 0 ${y-21}Q20 ${y-21} 18 ${y+2}Q10 ${y-13} 0 ${y-13}Q-10 ${y-13}-18 ${y+2}`)}if(g.hair===2||g.hair===5)Q(c,H,`M-19 ${y+8}Q-23 ${y-22} 0 ${y-22}Q23 ${y-22} 19 ${y+8}Q16 ${y-10} ${g.hair===2?-6:0} ${y-13}Q-16 ${y-8}-19 ${y+8}`);if(g.hair===3)for(let i=0;i<9;i++){const t=Math.PI+i*Math.PI/8;O(c,H,Math.cos(t)*16,y-5+Math.sin(t)*14,7)}if(g.hair===4){O(c,H,-16,y-3,4,7);O(c,H,16,y-3,4,7)}if(g.hair===6)Q(c,H,`M-18 ${y-2}Q-16 ${y-20} 6 ${y-24}Q24 ${y-26} 20 ${y-10}Q12 ${y-14}-18 ${y-2}`);
 /* hat */
 const h=g.hat,k=g.hatc;if(h===1){Q(c,k,`M-18.500 ${y-7}Q-18 ${y-30} 0 ${y-30}Q18 ${y-30} 18.500 ${y-7}Z`);SS(c,lt(k,.5),6,`M-17 ${y-8}H17`);O(c,lt(k,.6),0,y-32,6)}if(h===2){Q(c,k,`M-15 ${y-10}Q-15 ${y-30} 0 ${y-30}Q15 ${y-30} 15 ${y-10}Z`);SS(c,dk(k,.3),4,`M-22 ${y-10}Q0 ${y-14} 22 ${y-10}`)}if(h===3){Q(c,'#2c2638',`M-13 ${y-11}L-14 ${y-40}H14L13 ${y-11}Z`);SS(c,'#2c2638',4.500,`M-23 ${y-11}H23`);SS(c,'#b3173f',4,`M-12.500 ${y-15}H12.500`)}if(h===4){Q(c,k,`M-23 ${y-12}Q-18 ${y-30} 6 ${y-27}Q24 ${y-24} 19 ${y-12}Q0 ${y-17}-23 ${y-12}`)}if(h===5){P2(c,k,-10,y-15,10,y-15,0,y-42);O(c,'#ffd95a',0,y-42,4);SS(c,lt(k,.6),2.500,`M-6 ${y-24}L7 ${y-20}`)}
 c.restore()};
const seedOdd=g=>g.seed%3===0;
/* ---------- the back room ---------- */
/* V: where everything is, in page points */
let V=null,BG=null,BGQ=null,EDGE=null;
const place=()=>{const W=Page.innerWidth,H=Page.innerHeight,cs=getComputedStyle(document.getElementById('pad')),top=parseFloat(cs.paddingTop)||0,low=(parseFloat(cs.paddingBottom)||0)+(inFeed()?4:50),wide=W>620,usable=H-top-low,st=Math.round(Math.max(88,Math.min(wide?190:158,usable*(wide?.24:.215)))),pt=top+st+(wide?6:3),ph=H-low-pt,pw=Math.min(W-(wide?90:8),ph*1.95,1250),cx=W/2;
 const dw=Math.round(Math.min(st*.86,wide?170:W-272)),dx=wide?Math.min(W-64-dw,cx+pw/2-dw-10):W-65-dw,by=top+st-Math.round(st*.1),dy=top+Math.max(5,st*.05);
 return {W,H,top,low,wide,st,cx,cy:pt+ph/2,pw,ph,pt,bx:wide?cx-pw/2-34:-6,bw:wide?pw+68:W+12,by,door:{x:dx,y:dy,w:dw,h:by-9-dy},dpr:Math.min(2,devicePixelRatio||1)*soften}};
let soften=1;
const inFeed=()=>document.documentElement.dataset.feed!==undefined||document.body.dataset.feed!==undefined;
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const paper=(c,L,W,h,u)=>{c.fillStyle=L.wall;c.fillRect(0,0,W,h);const R=rough(4),w2=L.wall2;
 if(L.paper==='stripe'){c.fillStyle=w2;for(let x=0;x<W;x+=u*1.300)c.fillRect(x,0,u*.65,h);c.strokeStyle=rgba(lt(L.wall,.4),.3);c.lineWidth=1;for(let x=0;x<W;x+=u*1.300){line(c,1,rgba(lt(L.wall,.5),.25),x,0,x,h)}}
 else if(L.paper==='plank'){for(let y=0,i=0;y<h;y+=u*.75,i++){c.fillStyle=i%2?w2:L.wall;c.fillRect(0,y,W,u*.75);line(c,2,rgba(dk(L.wall,.6),.7),0,y,W,y);for(let k=0;k<W/40;k++){const x=R()*W;line(c,1,rgba(dk(L.wall,.5),.35),x,y+R()*u*.7,x+30+R()*50,y+R()*u*.7)}}}
 else if(L.paper==='rivet'){for(let x=0;x<W;x+=u*3.400){c.fillStyle=(x/u/3.400|0)%2?w2:L.wall;c.fillRect(x,0,u*3.400,h);line(c,2,rgba(dk(L.wall,.6),.6),x,0,x,h);for(let y=u*.4;y<h;y+=u*.8){O(c,rgba(dk(L.wall,.5),.8),x+u*.28,y+1,u*.08);O(c,rgba(lt(L.wall,.3),.8),x+u*.27,y,u*.07)}}}
 else if(L.paper==='dots'){for(let y=0,i=0;y<h+u;y+=u*.8,i++)for(let x=(i%2)*u*.6;x<W+u;x+=u*1.200)O(c,rgba(lt(L.wall,.35),.42),x,y,u*.16)}
 else if(L.paper==='damask'){for(let y=0,i=0;y<h+u*2;y+=u*1.300,i++)for(let x=(i%2)*u*.9;x<W+u;x+=u*1.800){c.save();c.translate(x,y);c.scale(u*.55,u*.62);c.fillStyle=rgba(lt(L.wall,.3),.3);Q(c,c.fillStyle,'M0-1Q.7-.4 .25 .1Q1 0 .6 .6Q.3 1 0 .6Q-.3 1-.6 .6Q-1 0-.25 .1Q-.7-.4 0-1');c.restore()}}
 else for(let y=0,i=0;y<h+u;y+=u*1.100,i++)for(let x=(i%2)*u*.75;x<W+u;x+=u*1.500){c.save();c.translate(x,y);c.rotate(i%2?.3:-.3);c.scale(u*.36,u*.36);SS(c,rgba(lt(L.wall,.3),.6),.12,'M0 1Q.1 0 0-.8M0 .3L.6-.1M0 .3L-.6-.1');O(c,rgba(lt(L.wall,.45),.6),0,-.9,.22);O(c,rgba(L.quilt[1],.45),.65,-.2,.2);O(c,rgba(L.quilt[1],.45),-.65,-.2,.2);c.restore()}};
/* the patchwork cover */
const cover=(c,L,x,y,w,h,u,dim,kind)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=L.bed;c.fillRect(x,y,w,h);const C=L.quilt.map(q=>dim?mix(mix(q,L.bed,.74),'#2c2440',.14):q),n=Math.ceil(w/u)+1,m=Math.ceil(h/u)+1,ox=x+(w-n*u)/2;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const X=ox+i*u,Y=y+j*u,a=C[(i+j)%2?0:1],b=C[(i*3+j*5)%4===0?2:(i+j)%2?3:2];c.fillStyle=a;c.fillRect(X,Y,u,u);c.fillStyle=b;c.beginPath();
   if(kind===0){c.moveTo(X,Y);c.lineTo(X+u/2,Y+u/2);c.lineTo(X,Y+u);c.moveTo(X+u,Y);c.lineTo(X+u/2,Y+u/2);c.lineTo(X+u,Y+u)}
   else if(kind===1){c.moveTo(X+u/2,Y+u*.08);c.lineTo(X+u*.92,Y+u/2);c.lineTo(X+u/2,Y+u*.92);c.lineTo(X+u*.08,Y+u/2)}
   else if(kind===2){c.rect(X+u*.2,Y+u*.2,u*.6,u*.6)}else{for(let k=0;k<4;k++){const t=k*TAU/4;c.moveTo(X+u/2,Y+u/2);c.lineTo(X+u/2+Math.cos(t)*u*.5,Y+u/2+Math.sin(t)*u*.5);c.lineTo(X+u/2+Math.cos(t+.78)*u*.68,Y+u/2+Math.sin(t+.78)*u*.68)}}
   c.fill();if(kind===1||kind===2){c.fillStyle=C[(i+j*2)%4];c.beginPath();c.arc(X+u/2,Y+u/2,u*.16,0,TAU);c.fill()}
   c.strokeStyle=dim?'rgba(255,245,225,.16)':'rgba(255,248,230,.6)';c.lineWidth=1.200;c.setLineDash([4,3]);c.strokeRect(X+3,Y+3,u-6,u-6);c.setLineDash([]);c.strokeStyle='rgba(20,8,34,.3)';c.lineWidth=1.400;c.strokeRect(X,Y,u,u)}
 for(let i=0;i<9;i++){const R=rough(i+3),X=x+R()*w,Y=y+R()*h;soft(c,'rgba(15,5,30,.28)',14,16,1,X,Y,X+60*(R()-.5),Y+90,X+150*(R()-.5),Y+160);soft(c,'rgba(255,240,215,.16)',10,14,1,X+16,Y,X+16+60*(R()-.5),Y+90,X+20,Y+150)}c.restore()};
const bakeRoom=()=>{const {W,H,top,st,wide,bx,bw,by,door:D,dpr}=V,A=PARTY[room],L=A.look,mkc=()=>{const c=mk(W*dpr,H*dpr),x=c.getContext('2d');x.scale(dpr,dpr);return [c,x]},u=Math.max(22,st*.22),wood='#6e4630';
 const [a,c]=mkc();paper(c,L,W,by+20,u);
 /* picture rail, pictures on a wide wall */
 if(wide){const y=top+10;c.fillStyle=dk(wood,.1);c.fillRect(0,y-2,W,6);c.fillStyle=rgba('#fff0d0',.25);c.fillRect(0,y-2,W,1.500);const q=D.x-250,n=Math.max(0,Math.floor((q-250)/120));for(let i=0;i<n;i++){const x=270+i*(q-250)/n,h=st*(.44-(i%2)*.1),w=i%2?h*1.250:h*.82,Y=y+st*.17;line(c,1,'rgba(20,10,20,.6)',x+w/2,y,x+6,Y,x+w/2,y,x+w-6,Y);c.fillStyle='rgba(10,4,20,.35)';c.fillRect(x+4,Y+5,w,h);c.fillStyle='#b98a3d';c.fillRect(x,Y,w,h);c.fillStyle='#efe2c6';c.fillRect(x+6,Y+6,w-12,h-12);c.save();c.beginPath();c.rect(x+6,Y+6,w-12,h-12);c.clip();c.fillStyle=mix(L.quilt[i%4],'#efe2c6',.5);c.fillRect(x,Y+h*.55,w,h);drawGuestHead(c,x+w/2,Y+h*.62,h/110,room*7+i);c.restore()}}
 /* floor beside the bed */
 if(wide){const g=c.createLinearGradient(0,by,0,H);g.addColorStop(0,'#5d3e32');g.addColorStop(1,'#3c2830');c.fillStyle=g;c.fillRect(0,by+2,W,H);for(let x=-40;x<W;x+=46){line(c,1.500,'rgba(20,8,20,.45)',x+W*.0,by,x+(x-W/2)*.25,H);}c.fillStyle=dk(wood,.25);c.fillRect(0,by-8,W,12);c.fillStyle='rgba(255,235,200,.14)';c.fillRect(0,by-8,W,2);
  for(const s of [-1,1]){const x=s<0?bx*.5:bx+bw+(W-bx-bw)*.5,y=by+(H-by)*.55,w=Math.min(190,(W-bw)*.42);if(w<62)continue;for(const [k,col] of [[1,L.quilt[0]],[.86,L.quilt[1]],[.7,L.quilt[3]],[.45,L.quilt[2]]]){O(c,mix(col,'#3c2830',.35),x,y,w*k*.5,w*k*.8)}
   if(w>70){for(const k of [-1,1]){c.save();c.translate(x+k*13,y+w*.45);c.rotate(k*.14);O(c,'rgba(10,4,20,.4)',2,4,9,20);O(c,mix(L.quilt[s<0?0:3],'#3c2830',.1),0,0,9,20);O(c,'#f0e2c8',0,5,6,12);Q(c,L.quilt[s<0?0:3],'M-9-4Q0-26 9-4Q0 4-9-4');c.restore()}}}}
 /* the bed */
 c.fillStyle='rgba(12,4,24,.5)';if(wide){rr(c,bx-12,by+6,bw+24,H,16);c.fill()}
 const ku=wide?74:Math.max(48,W/6.5),cov=(x,dim)=>{const Y=by+8;cover(x,L,bx,Y,bw,H-Y,ku,dim,room%4);/* the turned-down sheet and pillows */const ph=Math.min(44,st*.3),n=wide?4:3,pw=bw/n;for(let i=0;i<n;i++){const X=bx+i*pw+4;x.fillStyle='rgba(20,8,34,.3)';rr(x,X+2,Y+1,pw-8,ph,13);x.fill();x.fillStyle=dim?'#b9b1bd':'#f4ecdf';rr(x,X,Y-4,pw-8,ph,13);x.fill();soft(x,'rgba(70,50,90,.5)',5,8,1,X+10,Y+ph-10,X+pw/2,Y+ph-4,X+pw-18,Y+ph-10)}
  x.fillStyle=dim?'#aaa3b3':'#ece3d8';x.fillRect(bx,Y+ph*.62,bw,ph*.5);for(let q=bx;q<bx+bw;q+=13){x.beginPath();x.arc(q+6.5,Y+ph*1.120,6.500,0,Math.PI);x.fill()}line(x,1.400,'rgba(110,80,130,.35)',bx,Y+ph*.9,bx+bw,Y+ph*.9)};
 const headb=x=>{/* a headboard with a shelf */x.fillStyle=dk(wood,.3);x.fillRect(bx-(wide?10:0),by-4,bw+(wide?20:0),15);const g=x.createLinearGradient(0,by-9,0,by+4);g.addColorStop(0,'#a8714a');g.addColorStop(1,'#70452e');x.fillStyle=g;rr(x,bx-(wide?16:2),by-9,bw+(wide?32:4),12,4);x.fill();x.fillStyle='rgba(255,236,200,.35)';x.fillRect(bx,by-8,bw,1.500)};
 const light=x=>{const lx=V.lx,ly=V.ly,g=x.createRadialGradient(lx,ly,6,lx,ly,Math.max(W,H)*.85);g.addColorStop(0,'rgba(255,214,130,.55)');g.addColorStop(.18,'rgba(255,200,120,.26)');g.addColorStop(.5,'rgba(255,190,120,.04)');g.addColorStop(1,'rgba(18,6,40,.34)');x.fillStyle=g;x.fillRect(0,0,W,H)};
 V.lx=wide?Math.max(bx+70,70):33;V.ly=by-st*(wide?.36:.27);
 cov(c,true);light(c);
 /* the door frame, and the front of the headboard over its foot */
 const f=Math.max(5,D.w*.07);c.fillStyle=dk(wood,.35);c.fillRect(D.x-f-2,D.y-f-2,D.w+f*2+4,D.h+f+6);c.fillStyle='#e6d3b0';c.fillRect(D.x-f,D.y-f,D.w+f*2,D.h+f+4);c.fillStyle='#b99d77';c.fillRect(D.x-2,D.y-2,D.w+4,D.h+4);c.fillStyle='#1c2547';c.fillRect(D.x,D.y,D.w,D.h);if(wide){/* the open leaf */c.fillStyle=mix(L.quilt[0],'#2b1b2b',.35);c.beginPath();c.moveTo(D.x-f,D.y-f);c.lineTo(D.x-f-D.w*.2,D.y-f+5);c.lineTo(D.x-f-D.w*.2,D.y+D.h+3);c.lineTo(D.x-f,D.y+D.h);c.fill();c.strokeStyle='rgba(10,4,20,.6)';c.lineWidth=1.500;c.stroke();O(c,'#f0c35a',D.x-f-D.w*.155,D.y+D.h*.55,2.600)}
 headb(c);
 /* on the shelf: the lamp, a clock, a book */
 {const lx=V.lx,y=by-9,h=st*(wide?.5:.4);{const q=c.createRadialGradient(lx,y-h*.62,2,lx,y-h*.62,h*1.5);q.addColorStop(0,'rgba(255,225,150,.55)');q.addColorStop(1,'rgba(255,225,150,0)');c.fillStyle=q;c.fillRect(lx-h*1.5,y-h*2.2,h*3,h*3)}c.fillStyle='#3e5c6b';c.beginPath();c.ellipse(lx,y-h*.2,h*.2,h*.2,0,0,TAU);c.fill();c.fillRect(lx-h*.18,y-4,h*.36,4);line(c,3,'#c9a24b',lx,y-h*.35,lx,y-h*.5);const g=c.createLinearGradient(0,y-h,0,y-h*.42);g.addColorStop(0,'#ffe9ae');g.addColorStop(1,'#ffc868');c.fillStyle=g;c.beginPath();c.moveTo(lx-h*.24,y-h);c.lineTo(lx+h*.24,y-h);c.lineTo(lx+h*.42,y-h*.42);c.lineTo(lx-h*.42,y-h*.42);c.fill();for(let i=-3;i<4;i++)line(c,1,'rgba(190,110,40,.35)',lx+i*h*.07,y-h,lx+i*h*.125,y-h*.42);
  let x=lx+h*.62;const s=wide?1.350:.8;for(const [q,w] of [[1,26],[3,22],[0,24]]){c.fillStyle=L.quilt[q];const hh=5*s;const i=[1,3,0].indexOf(q);c.fillRect(x+i*1.500,y-hh*(i+1),w*s,hh);c.fillStyle='rgba(20,8,30,.35)';c.fillRect(x+i*1.500,y-hh*i-1.200,w*s,1.200)}
  if(wide){x+=52;O(c,'#c9a24b',x+16,y-17,17);O(c,'#fff6e0',x+16,y-17,13);line(c,2,'#33243a',x+16,y-17,x+16,y-26);line(c,2,'#33243a',x+16,y-17,x+22,y-14)}}
 BG=a;
 /* the cover in full colour, for when the bed is empty */
 const [b,d]=mkc();cov(d,false);const g2=d.createRadialGradient(V.lx,V.ly,20,V.lx,V.ly,Math.max(W,H)*.9);g2.addColorStop(0,'rgba(255,220,140,.3)');g2.addColorStop(.5,'rgba(255,200,120,0)');g2.addColorStop(1,'rgba(18,6,40,.38)');d.globalCompositeOperation='source-atop';d.fillStyle=g2;d.fillRect(0,0,W,H);d.globalCompositeOperation='source-over';headb(d);d.clearRect(0,0,W,by+3);BGQ=b;
 const [e,z]=mkc(),gg=z.createRadialGradient(W*.42,by+(H-by)*.38,Math.min(W,H)*.34,W*.5,by+(H-by)*.45,Math.max(W,H)*.72);gg.addColorStop(0,'rgba(20,6,40,0)');gg.addColorStop(1,'rgba(20,6,40,.34)');z.fillStyle=gg;z.fillRect(0,by,W,H);EDGE=e};
const drawGuestHead=(c,x,y,s,n)=>{c.save();c.translate(x,y);c.scale(s,s);c.translate(0,122);drawGuest(c,guest(n),null);c.restore()};

/* what is outside the door */
const flakes=Array.from({length:26},(_,i)=>{const R=rough(i+50);return [R(),R(),.5+R(),R()*6]});
const night=(c,D,t)=>{const k=PARTY[room].look.out,{x,y,w,h}=D;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const g=c.createLinearGradient(0,y,0,y+h);if(k==='sea'){g.addColorStop(0,'#1b2c52');g.addColorStop(.55,'#35567f');g.addColorStop(1,'#16324f')}else if(k==='rain'){g.addColorStop(0,'#232a45');g.addColorStop(1,'#46506e')}else{g.addColorStop(0,'#16204a');g.addColorStop(1,'#3d4f86')}c.fillStyle=g;c.fillRect(x,y,w,h);
 const gy=y+h*.66;
 if(k!=='rain'){for(let i=0;i<16;i++){const f=flakes[i];c.globalAlpha=.5+.5*Math.sin(t*1.300+i*2);O(c,'#fff6d8',x+f[0]*w,y+f[1]*h*.5,.9)}c.globalAlpha=1;O(c,'#fdf0c4',x+w*.78,y+h*.17,w*.085);if(k==='clear')O(c,'#1d2955',x+w*.745,y+h*.15,w*.075)}
 if(k==='sea'){for(let i=0;i<4;i++){const Y=y+h*(.52+i*.12)+Math.sin(t*.9+i)*h*.02+tilt*h*.9;c.fillStyle=['#2f5b86','#274e77','#1f4267','#183555'][i];c.beginPath();c.moveTo(x-4,y+h+9);for(let q=-4;q<=w+6;q+=5)c.lineTo(x+q,Y+Math.sin(q*.13+t*1.500+i*2)*2.500+(q-w/2)*tilt*.8);c.lineTo(x+w+6,y+h+9);c.fill()}c.fillStyle='#8a6848';c.fillRect(x,y+h*.9,w,h)}
 else{/* hill, a lit house, a path, a street lamp */c.fillStyle=k==='snow'?'#8fa1c9':k==='rain'?'#2c3348':'#26335c';c.beginPath();c.moveTo(x,y+h);c.lineTo(x,gy-h*.02);c.quadraticCurveTo(x+w*.3,gy-h*.12,x+w*.62,gy-h*.01);c.quadraticCurveTo(x+w*.85,gy-h*.05,x+w,gy);c.lineTo(x+w,y+h);c.fill();c.fillStyle='#1c2344';c.fillRect(x+w*.12,gy-h*.17,w*.15,h*.13);P2(c,'#1c2344',x+w*.09,gy-h*.165,x+w*.3,gy-h*.165,x+w*.195,gy-h*.27);c.fillStyle='#ffd777';c.fillRect(x+w*.155,gy-h*.13,w*.035,h*.045);c.fillRect(x+w*.21,gy-h*.13,w*.035,h*.045);
  c.fillStyle=k==='snow'?'#dfe7f5':k==='rain'?'#3b435c':'#33426f';c.beginPath();c.moveTo(x-w*.1,y+h);c.quadraticCurveTo(x+w*.35,gy+h*.12,x+w*.5,gy-h*.02);c.lineTo(x+w*.56,gy-h*.02);c.quadraticCurveTo(x+w*.75,gy+h*.12,x+w*1.150,y+h);c.fill();line(c,2,'#12172f',x+w*.9,y+h,x+w*.9,y+h*.36);c.fillStyle='rgba(255,214,120,.22)';c.beginPath();c.arc(x+w*.9,y+h*.35,w*.2,0,TAU);c.fill();O(c,'#ffe29a',x+w*.9,y+h*.35,w*.045)}
 if(k==='fire')for(let i=0;i<3;i++){const u=(t*.45+i*.37)%1,n=Math.floor(t*.45+i*.37),f=flakes[(n*3+i)%26],X=x+w*(.15+f[0]*.7),Y=y+h*(.12+f[1]*.25),col=['#ff9a76','#ffe27a','#8fe0d6','#f5a3d0'][(n+i)%4];if(u>.25)for(let q=0;q<12;q++){const a=q*TAU/12,r=(u-.25)*w*.42;c.globalAlpha=Math.max(0,1.200-u*1.200);O(c,col,X+Math.cos(a)*r,Y+Math.sin(a)*r+(u-.25)**2*h*.2,1.400)}c.globalAlpha=1}
 return ()=>{if(k==='snow'||k==='fire')for(const f of flakes)O(c,'rgba(255,255,255,.9)',x+((f[0]+Math.sin(t*.5+f[3])*.05)*w+w)%w,y+((f[1]+t*.07*f[2])%1)*h,1+f[2]*.7);if(k==='rain')for(const f of flakes){const Y=y+((f[1]+t*1.300*f[2])%1)*h,X=x+f[0]*w;line(c,1,'rgba(200,215,245,.5)',X,Y,X-2,Y+8)}c.restore()}};
/* ---------- sound: cloth, a door, and the party through the wall ---------- */
let AC=null,out=null,wall=null,muted=false,beat=0,nextAt=0,noiseBuf=null,bars=0;
const sound=()=>{if(AC){if(AC.state!=='running')AC.resume?.();return}const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{AC=new K();out=AC.createGain();out.gain.value=muted?0:1.5;const cm=AC.createDynamicsCompressor();out.connect(cm);cm.connect(AC.destination);wall=AC.createBiquadFilter();wall.type='lowpass';wall.frequency.value=720;wall.Q.value=.4;const g=AC.createGain();g.gain.value=.34;wall.connect(g);g.connect(out);noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nextAt=AC.currentTime+.2;AC.resume?.()}catch(e){AC=null}};
const can=()=>AC&&!muted&&!demo&&AC.state==='running';
const tone=(f,t,d,v,type='sine',to=out,bend=0)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(bend)o.frequency.exponentialRampToValueAtTime(f*bend,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(to);o.start(t);o.stop(t+d+.05)};
const hiss=(f,t,d,v,q=1,f2=f,to=out)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(to);s.start(t,Math.random()*.5,d+.05)};
const midi=n=>440*2**((n-69)/12);
const SND={
lift(n=0){const t=AC.currentTime;hiss(900,t,.16,.22,.8,2600);tone(midi(67+n),t+.02,.5,.07,'triangle');tone(midi(79+n),t+.02,.3,.02)},
drop(){const t=AC.currentTime;hiss(1500,t,.2,.16,.8,500);tone(120,t+.06,.14,.14,'sine',out,.6)},
no(){const t=AC.currentTime;hiss(420,t,.12,.22,.9,260);tone(150,t,.13,.12,'sine',out,.75)},
pair(n=0){const t=AC.currentTime;hiss(700,t,.45,.2,.6,3200);[0,4,7,12].forEach((k,i)=>tone(midi(67+n+k),t+i*.055,.9,.075,'triangle'));door(t+.42)},
deal(){const t=AC.currentTime;hiss(700+Math.random()*700,t,.14,.09,.8,420)},
whoosh(){const t=AC.currentTime;hiss(2400,t,.4,.16,.7,500)},
flap(){const t=AC.currentTime;for(let i=0;i<3;i++){hiss(500,t+i*.17,.17,.34,.6,1400);tone(95,t+i*.17,.15,.2,'sine',out,.7)}},
lamp(){const t=AC.currentTime;hiss(3000,t,.03,.3,2);tone(midi(76),t+.05,1,.06);tone(midi(83),t+.16,1.100,.05)},
cat(){const t=AC.currentTime;tone(620,t,.28,.07,'triangle',out,1.35);for(let i=0;i<14;i++)hiss(170,t+.3+i*.055,.05,.1,2)},
dog(){const t=AC.currentTime;for(const d of [0,.2]){tone(330,t+d,.13,.17,'sawtooth',out,.55);hiss(800,t+d,.1,.16,1,400)}},
paper(){const t=AC.currentTime;hiss(3600,t,.1,.14,1.500,5200);hiss(4200,t+.12,.12,.1,1.500,3000)},
find(){const t=AC.currentTime;[0,7,12,16,19].forEach((k,i)=>tone(midi(72+k),t+i*.07,1,.045,'sine'))},
clear(){const t=AC.currentTime;[0,4,7,11,14,19].forEach((k,i)=>tone(midi(60+k),t+i*.11,2.400,.075,'triangle'));tone(midi(48),t,2.600,.12)},
roll(){const t=AC.currentTime;tone(70,t,1.300,.2,'sine',out,1.5);hiss(300,t,1.400,.2,.5,900);tone(230,t+.3,.7,.025,'sawtooth',out,1.2)},
tap(){const t=AC.currentTime;hiss(2200,t,.04,.16,2);tone(midi(74),t,.12,.05,'triangle')}};
const door=t=>{hiss(1800,t,.03,.2,2);tone(midi(88),t+.02,.7,.035);tone(midi(93),t+.07,.6,.025);hiss(500,t+.05,1,.07,.4,900);try{wall.frequency.cancelScheduledValues(t);wall.frequency.setValueAtTime(720,t);wall.frequency.linearRampToValueAtTime(2100,t+.15);wall.frequency.linearRampToValueAtTime(720,t+1.3)}catch(e){}};
const play=(k,...a)=>{if(can())try{SND[k](...a)}catch(e){}};
/* the band next door. The fewer coats, the fewer players */
const PROG=[[0,'M'],[9,'m'],[2,'m'],[7,'7'],[4,'m'],[9,'7'],[2,'m'],[7,'7']],SHAPE={M:[0,4,7,11],m:[0,3,7,10],7:[0,4,7,10]};
const band=()=>{if(!can()||scene==='out'&&false)return;const now=AC.currentTime;if(nextAt<now-.3)nextAt=now+.05;const A=PARTY[room],[key,bpm]=A.look.tune,sp=60/bpm/2,full=crowd();
 while(nextAt<now+.25){const e=beat%8,sw=e%2?sp*.22:0,t=nextAt+sw,[deg,q]=PROG[bars%8],r=48+key+deg,ch=SHAPE[q];
  if(e%4===0||e===6&&Math.random()<.4)tone(midi(r-(r>55?12:0)+(e===4?7:0)),t,sp*2.600,.3,'triangle',wall);
  if((e===2||e===5)&&full>.06)for(const k of ch)tone(midi(r+12+k-(k>6?12:0)),t,sp*2.200,.085,'triangle',wall);
  if(full>.32&&Math.random()<(e%2?.34:.5)){const k=ch[Math.random()*4|0]+(Math.random()<.18?2:0);tone(midi(r+24+k-(deg>6?12:0)),t,sp*(1.500+Math.random()*2),.13,'sine',wall);tone(midi(r+36+k-(deg>6?12:0)),t,sp,.02,'sine',wall)}
  if(full>.6){if(e%2===0)hiss(3000,t,.06,.16,.7,3000,wall);if(e===2||e===6)hiss(900,t,.1,.22,.7,700,wall)}
  nextAt+=sp;if(++beat%8===0)bars++}};
/* ---------- the game on the screen ---------- */
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d'),KEY='coats-on-the-bed-1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let S=null,P=null,room=0,demo=false,scene='bed',ups=[],hold=null,views={},fly=[],door_=[],drift=[],bubble=null,T=0,last=0,running=true,cacheC=null,stale=true,glow=null,tilt=0,tiltT=-9,quiet=0,clearT=null,bright=0,hand=null,handAt=0,focus=null,total=1,newL=0,saidAt=-9,pairs=0,catV=null,outT=0,walk=null,demoAt=0,demoN=0,raf_=0,slow=0,lastSay=-1;
const fresh=()=>({v:1,at:0,best:{},lin:{},pk:{},cur:null,mute:0,ended:0,easy:0,hard:0,gone:0,taught:0,told:0});
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<0?0:t>1?1:t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o),whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const good=s=>plain(s)&&s.v===1&&plain(s.best)&&plain(s.lin)&&plain(s.pk);
/* whatever is stored, something that can be played comes out; what is fine in it stays */
const load=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!good(s))return fresh();s={...fresh(),...s};s.at=clampN(s.at|0,0,79);for(const k of ['ended','easy','hard','gone','taught','told'])s[k]=Math.max(0,s[k]|0);for(const l in s.lin)if(!LIN[l])delete s.lin[l];for(const o of [s.best,s.pk])for(const k in o)if(!whole(+k,0,79)||!whole(o[k],1,2))delete o[k];const c=s.cur;if(c&&!(plain(c)&&whole(c.p,-1,79)&&(c.p>=0||whole(c.party,0,9)&&isFinite(c.seed))&&goodPile(c.P)))s.cur=null;return s};
const goodPile=p=>{try{if(!plain(p)||!(p.W>50&&p.H>50)||!isFinite(p.seed)||!p.c.length)return false;const ids=new Set(p.c.map(c=>c.id)),on=i=>ids.has(i);if(ids.size!==p.c.length||!(p.cat==null||on(p.cat)))return false;
 if(!p.c.every(c=>whole(c.id,0,999)&&isFinite(c.x+c.y+c.a+c.z)&&c.up.every(on)&&(c.tie==null||on(c.tie))&&outline_(c)))return false;for(const c of p.c)if(c.k!=='c')c.tie=null;
 if(!p.hist.every(h=>h.g.length&&h.g.every(on)&&(h.cat==null||on(h.cat))&&(!h.c||h.c.length===p.c.length&&h.c.every(q=>q.length===4&&q.every(isFinite)))))return false;return solve({...p,map:null},rnd(3),40)!==null||p.hist.length>0}catch(e){return false}};
const outline_=c=>c.k==='c'?SH[c.s]&&LIN[c.l]&&WEAVE[c.w]&&DYE[c.d]&&(c.n===2||c.n===3):c.k==='mine'||outline[c.k];
function save(){if(demo||!S)return;try{S.cur=P&&cur?{...cur,P:{...P,map:undefined}}:null;localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let cur=null;/* {p} one of the 80, or {p:-1,hard,party,seed} */
const M=()=>byId(P),K=()=>Math.min(V.pw/P.W,V.ph/P.H),sx=x=>V.cx+x*K(),sy=y=>V.cy+y*K();
const crowd=()=>P?left(P)/total:0;
const tellAll=t=>{$('say').textContent=t};

/* ---- baked coats ---- */
let bank={},want=[];
const foundList=()=>LINS.filter(l=>S.lin[l]);
const look=c=>c.k==='mine'?{s:'over',w:'tweed',d:'slate',l:'patch'}:c.k==='c'?c:{k:c.k},keyOf=(c,o)=>(c.k==='c'?c.s+c.w+c.d+c.l:c.k)+(o||'');
const sprite=(c,o)=>{const k=keyOf(c,o);if(bank[k])return bank[k];const s=clampN(K()*V.dpr,.3,2.6),q=look(c);if(o==='open')return bank[k]=bakeIt(q,Math.min(3,s*1.22),1);if(o==='dim')return bank[k]=tintOf(sprite(c),'rgba(26,14,52,.56)');if(o==='gold')return bank[k]=tintOf(sprite(c),'#ffe08a');if(o==='white')return bank[k]=tintOf(sprite(c),'#ffffff');if(o==='shade')return bank[k]=shadowOf(sprite(c),s);if(o==='back')return bank[k]=tintOf(bakeIt({...q,back:1},s,0),'rgba(26,14,52,.4)');return bank[k]=bakeIt(q,s,0)};
LIN.patch=['Everybody','#efe4cb','#a33b3a','#a33b3a','-',0];

/* ---- starting a pile ---- */
const seeThings=(drop)=>{views={};const C=P.c.filter(c=>!c.out).sort((a,b)=>a.z-b.z);C.forEach((c,i)=>{const f=free(P,c,1);views[c.id]={x:c.x,y:c.y,a:c.a,k:1,lift:0,dim:f?0:1,wait:drop?i*(calm?.004:Math.min(.034,1.25/C.length)):0,fall:drop?1:0,wob:0,wt:0}});stale=true;want=C.slice();catV=null};
/* the next pile is laid while they read the card, so nobody waits for it */
let ahead=null;const shape=()=>clampN(V.pw/V.ph,.72,1.95),seedOf=p=>p*977+(S.best[p]?1+(S.gone%50):0)*31+5,wanted=c=>{const spec=c.p<0?freshSpec(c.hard,c.party,c.seed):pileSpec(c.p);if(!demo){const nu=spec.lin.map(l=>l[0]).filter(l=>!S.lin[l]);if(nu.length)spec.first=nu}return spec};
const begin=(c,o={})=>{cur=c;const spec=wanted(c);room=c.p<0?c.party:c.p/8|0;V=place();const r=shape(),sd=o.seed!=null?o.seed:c.p<0?c.seed:seedOf(c.p);P=o.P||null;if(!P&&ahead&&!demo&&ahead.p===c.p&&ahead.r===r)P=ahead.P;ahead=null;for(let i=0;!P&&i<9;i++)P=makePile(spec,r,sd+i*101);P.map=null;
 total=Math.max(1,P.c.filter(q=>q.k!=='mine').length);ups=[];hold=null;fly=[];door_=[];drift=[];glow=null;clearT=null;bright=0;bubble=null;focus=null;newL=o.P?c.newL||0:0;bank={};scene='bed';walk=null;quiet=0;pairs=0;tilt=0;tiltT=-9;
 $('end').hidden=true;bakeRoom();seeThings(!o.still);buttons();if(!o.P&&!demo){const A=PARTY[room];speak(c.p<0?(c.hard?'A hard pile':'An easy pile'):TITLES[c.p],c.p>=0&&c.p%8===0?A.name+'. '+A.line:'',4.2)}
 if(!left(P)&&!demo)clearT=T+.3;save()};
const speak=(a,b='',d=2.6,sw)=>{bubble={a,b,t:T,d,sw};tellAll(a+(b?'. '+b:''))};
const buttons=()=>{const b=scene!=='bed'||demo;for(const i of ['book','undo','lamp','shake'])$(i).hidden=scene!=='bed';$('undo').disabled=!P||!P.hist.length||!!clearT||!!walk||!left(P)&&cur.p!==79;$('lamp').disabled=$('shake').disabled=!P||!left(P);const dead=!!P&&!demo&&stuck(P);$('shake').classList.toggle('want',dead);$('undo').classList.toggle('want',dead&&!!P.hist.length);return b};

/* ---- finding a coat under a finger ---- */
const inside=(c,x,y,m=0)=>{const v=views[c.id];if(!v||v.wait>0)return false;const up=ups.includes(c.id)?1.2:1,dx=(x-sx(v.x))/K()/up,dy=(y-sy(v.y))/K()/up+(up>1?12:0),ca=Math.cos(v.a),sa=Math.sin(v.a),X=dx*ca+dy*sa,Y=-dx*sa+dy*ca,s=c.k==='mine'?'over':c.s;if(hitShape(s,X,Y))return true;if(!m)return false;for(let i=0;i<8;i++){const t=i*TAU/8;if(hitShape(s,X+Math.cos(t)*m,Y+Math.sin(t)*m))return true}return false};
const findAt=(x,y)=>{const C=P.c.filter(c=>!c.out).sort((a,b)=>(ups.includes(b.id)?999:b.z)-(ups.includes(a.id)?999:a.z)),hit=C.find(c=>inside(c,x,y)),near=11/K();if(hit&&free(P,hit,1))return hit;const n=C.find(c=>free(P,c,1)&&inside(c,x,y,near));return n||hit||null};
const catAt=(x,y)=>catV&&!catV.hop&&Math.hypot((x-sx(catV.x))/38,(y-sy(catV.y))/26)<K()*1.05;

/* ---- a press. It shows at once and counts when the finger leaves; a swipe takes it back ---- */
const press=c=>{quiet=0;hand=null;if(!c||hold||clearT||walk||scene!=='bed')return;const m=M(),v=views[c.id];hold={id:c.id,was:ups.slice()};focus=c.id;
 if(c.k==='mine'&&left(P)){hold.kind='no';nudge(c);return}
 if(!free(P,c,1)){hold.kind='no';nudge(c);return}
 if(P.cat===c.id){hold.kind='no';if(catV){catV.look=2;catV.lt=T}play('cat');return}
 if(c.k==='mine'){hold.kind='mine';ups=[c.id];play('lift',0);return}
 if(ups.includes(c.id)){hold.kind='down';v.wt=T;return}
 if(c.k!=='c'){hold.kind='one';ups=[];stale=true;v.wt=T;return}
 const a=ups.length?m[ups[0]]:null;if(a&&a.k==='c'&&a.l===c.l){ups=ups.concat(c.id);hold.kind=ups.length>=c.n?'pair':'up';play('lift',LINS.indexOf(c.l)%5+(ups.length-1)*4)}else{ups=[c.id];hold.kind='up';play('lift',LINS.indexOf(c.l)%5)}stale=true};
const nudge=c=>{play('no');const m=M();views[c.id].wt=T;for(const u of c.up)if(!m[u].out&&views[u]){views[u].wt=T;views[u].big=1}if(c.tie!=null&&!m[c.tie].out&&views[c.tie]){views[c.tie].wt=T;views[c.tie].big=1}stale=true};
const letGo=()=>{const h=hold;hold=null;if(!h||!P)return;const c=M()[h.id];if(!c||c.out)return;if(h.kind==='down'){ups=ups.filter(i=>i!==h.id);play('drop');stale=true}else if(h.kind==='pair'){const ids=ups.slice();ups=[];goHome(ids)}else if(h.kind==='one')single(c);else if(h.kind==='mine')mine();
 else if(h.kind==='up'&&ups.length===1&&c.k==='c')tellAll(LIN[c.l][0]+' lining')};
const calloff=()=>{const h=hold;hold=null;if(!h)return;ups=h.was.filter(i=>P&&M()[i]&&!M()[i].out);stale=true};
const doorAt=i=>{const D=V.door;return {x:D.x+D.w*(i===0?.3:i===1?.7:.5),y:D.y+D.h*.99}};
const gh=()=>V.door.h*.93;
const after=(did,ids)=>{stale=true;if(did.roll){tiltT=T;play('roll');if(Math.random()<.5)speak('The ship leans.','',1.800)}S.taught++;if(!left(P)){clearT=T+(calm?.5:1.5)}else if(stuck(P)&&!demo){const was=P;setTimeout(()=>{if(P===was&&stuck(P)){speak('Nothing fits now.','Undo, or shake the bed.',7);buttons()}},700)}buttons();save()};
const goHome=ids=>{const m=M(),cs=ids.map(i=>m[i]),did=take(P,ids);if(!did){stale=true;return}const l=cs[0].l,nu=!S.lin[l];pairs++;S.gone+=ids.length;if(nu){S.lin[l]=1;newL++}cur.newL=newL;
 play('pair',LINS.indexOf(l)%5);for(const d of door_)if(d.t<1.15)d.t=1.15;
 cs.sort((a,b)=>(a.s==='child')-(b.s==='child')).forEach((c,i)=>{const v=views[c.id],at=doorAt(i),g=guest((c.id*37+P.seed*11+i*5)%997),kid=c.s==='child',h=gh()*(kid?.62:g.h*(cs.length>2?.95:1)),d={g,c,kid,x:at.x,y:at.y,h,t:-i*.06,id:c.id,i,say:0};if(cs.length>2)d.x=V.door.x+V.door.w*(i===0?.25:i===1?.75:.5);door_.push(d);
  fly.push({c,x:sx(v.x),y:sy(v.y)-12*K(),a:v.a,k:1.2,tx:d.x,ty:d.y-h*.385,tk:h/172*.92/K(),t:-i*.05,d:calm?.25:.5,g:d});delete views[c.id]});
 if(cs.some(c=>c.pk)){const v=cs.find(c=>c.pk);S.pk[cur.p]=1;play('paper');const k=PARTY[room].pocket[(cur.p%8)>>1];if(k&&cur.p>0&&!demo){saidAt=T;speak('In the pocket:',k[1],6)}drift.push({k:'paper',x:sx(v.x),y:sy(v.y),t:0,d:1.600})}
 if(!demo&&!cs.some(c=>c.pk)&&(T-saidAt>7&&Math.random()<.45||pairs===1&&cur.p%8!==0||nu&&cur.p>0)){saidAt=T;if(nu&&cur.p>0){speak('A new lining:',LIN[l][0],2.600,l);setTimeout(()=>play('find'),350)}else if(!bubble||T-bubble.t>bubble.d){const A=PARTY[room].say;let i;do i=Math.random()*A.length|0;while(i===lastSay);lastSay=i;speak('“'+A[i]+'”','',2.800)}}
 else if(!demo)tellAll(LIN[l][0]+': home. '+left(P)+' left');
 after(did,ids)};
const single=c=>{const did=take(P,[c.id]);if(!did)return;const v=views[c.id];delete views[c.id];const o={k:c.k,c,x:sx(v.x),y:sy(v.y),a:v.a,t:0,d:1.500};drift.push(o);
 if(c.k==='dog'){play('dog');o.d=1.900;speak('That was not a coat.','That was the dog.',2.600)}
 if(c.k==='hat'){play('whoosh');speak(['A hat. Nobody under it.','Somebody’s hat. Nobody’s head.','The hat leaves by itself.'][c.id%3],'',2.400)}
 if(c.k==='brolly'){play('whoosh');speak(['An umbrella. It knows the way.','Umbrella! Off it goes.'][c.id%2],'',2.400)}
 if(c.k==='glove'){play('pair',2);for(const d of door_)if(d.t<1.150)d.t=1.150;const g=guest((c.id*7+P.seed)%997),at=doorAt(2);door_.push({g,c:null,x:at.x,y:at.y,h:gh()*g.h,t:-.05,id:c.id,i:0,glove:1});o.tx=at.x+gh()*.15;o.ty=at.y-gh()*.32;speak('“My glove! I came all the way back.”','',2.800)}
 after(did,[c.id])};
const doUndo=()=>{if($('undo').disabled||!P||!P.hist.length||clearT||walk||scene!=='bed'||demo)return;calloff();ups=[];bright=0;const ids=undo(P);if(!ids)return;play('whoosh');const m=M();for(const id of ids){const c=m[id],d=door_.find(d=>d.id===id),f=fly.find(f=>f.c.id===id);const at=d?[d.x,d.y-d.h*.4]:[V.door.x+V.door.w/2,V.door.y+V.door.h*.6];views[id]={x:((f?f.x:at[0])-V.cx)/K(),y:((f?f.y:at[1])-V.cy)/K(),a:0,k:.5,lift:0,dim:0,wait:0,fall:0,wob:0,wt:0};if(ids.length===1){views[id].x=c.x;views[id].y=c.y-60}else S.gone--}
 door_=door_.filter(d=>!ids.includes(d.id));fly=fly.filter(f=>!ids.includes(f.c.id));drift=drift.filter(f=>!f.c||!ids.includes(f.c.id));bubble=null;stale=true;buttons();save()};
/* the first press ever on the lamp or the shaking only tells what it does: nobody loses a brass button by being curious */
const told=(bit,a)=>{if(S.told&bit||P.help||stuck(P))return true;S.told|=bit;quiet=0;play('no');speak(a,'It costs the brass button. Press again.',6);save();return false};
const doHint=()=>{if(!P||!left(P)||clearT||walk||scene!=='bed'||demo||!told(1,'The lamp shows a pair.'))return;calloff();ups=[];const h=hint(P);stale=true;P.help++;play('lamp');quiet=0;if(!h){speak('No way through from here.','Undo a little, or shake the bed.',5);save();return}glow={ids:h,t:T,lamp:1};focus=h[0];tellAll('These belong together: '+(M()[h[0]].k==='c'?LIN[M()[h[0]].l][0]:'this one'));save()};
const doShake=()=>{if(!P||!left(P)||clearT||walk||scene!=='bed'||demo||!told(2,'Shaking lays the coats afresh.'))return;calloff();ups=[];glow=null;let ok=false;for(let i=0;i<6&&!ok;i++)ok=shake(P,P.seed+P.help*71+i*13+P.c.filter(c=>c.out).length,shape());if(!ok){speak('The pile won’t budge.','Undo a little.',4);return}play('flap');tiltT=T;for(const c of P.c)if(views[c.id]){const v=views[c.id];v.hop=T+Math.random()*.12;v.dim=Math.min(v.dim,.6)}bubble=null;stale=true;buttons();save()};

/* a button counts when the finger leaves it, on the spot where it came down; the click that follows a finger never counts, taken or not */
let upAt=-1e9;const tapped=(b,f)=>{let d=null;b.addEventListener('pointerdown',e=>{d=e.button>0?null:[e.pointerId,e.clientX,e.clientY]});b.addEventListener('pointercancel',()=>{d=null});b.addEventListener('pointerup',e=>{const s=d;d=null;if(s)upAt=performance.now();if(!s||s[0]!==e.pointerId||b.disabled||Math.hypot(e.clientX-s[1],e.clientY-s[2])>24)return;f()});b.addEventListener('click',e=>{if(e.detail&&performance.now()-upAt<700)return;if(!b.disabled)f()})};
/* ---- the end of a pile ---- */
const BTN=(best,n=54)=>{const c=mk(n*2,n*2),x=c.getContext('2d');c.style.width=c.style.height=n+'px';x.scale(n/27,n/27);O(x,'rgba(20,8,30,.35)',27,29.500,23);const g=x.createRadialGradient(20,17,3,27,27,25);for(const [a,b] of best?[[0,'#fff3bd'],[.55,'#e6b341'],[1,'#9c641a']]:[[0,'#e3ebf0'],[.55,'#8494a3'],[1,'#4a5766']])g.addColorStop(a,b);O(x,g,27,27,23);x.strokeStyle='rgba(40,20,20,.35)';x.lineWidth=2;x.beginPath();x.arc(27,27,16.500,0,TAU);x.stroke();for(const [a,b] of [[-5,-5],[5,-5],[-5,5],[5,5]])O(x,'rgba(40,16,26,.8)',27+a,27+b,2.600);SS(x,'#a33b3a',2.600,'M22 22L32 32M32 22L22 32');return c};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},butt=(x,f,c='go')=>{const b=el('button',c,x);b.type='button';tapped(b,()=>{sound();play('tap');f()});return b};
/* small pictures of what was left in the pockets */
const keepsake=(k,n=46)=>{const c=mk(n*2,n*2),x=c.getContext('2d'),i='#4a2a35';c.style.width=c.style.height=n+'px';x.scale(n/20,n/20);x.translate(20,20);x.lineJoin=x.lineCap='round';const card=(f,w,h,r)=>{x.rotate(r);x.fillStyle='rgba(20,8,30,.3)';x.fillRect(-w/2+1,-h/2+1.500,w,h);x.fillStyle=f;x.fillRect(-w/2,-h/2,w,h);x.strokeStyle=i;x.lineWidth=.9;x.strokeRect(-w/2,-h/2,w,h)};
 if(k==='note'){card('#fffdf3',24,28,-.1);for(let y=-8;y<10;y+=5)line(x,1.200,'#6f6a9a',-8,y,y>5?2:8,y-.5)}else if(k==='ticket'||k==='program'){card(k==='ticket'?'#f0c35a':'#e9b7bd',k==='ticket'?30:22,k==='ticket'?16:29,-.15);line(x,1.600,i,-6,-2,8,-2);line(x,1.600,i,-6,3,5,3);if(k==='ticket'){x.setLineDash([2,2]);line(x,1,i,-10,-8,-10,8);x.setLineDash([])}else SS(x,'#a33b3a',1.600,'M-5-11Q0-6 5-11')}
 else if(k==='candle'){x.rotate(.25);x.fillStyle='#f2a7b5';x.fillRect(-4,-6,8,22);SS(x,'#fff',2,'M-4 0L4-4M-4 7L4 3M-4 14L4 10');line(x,1.200,i,0,-6,0,-9);Q(x,'#ffb52e','M0-17Q5-10 0-8Q-5-10 0-17')}
 else if(k==='petal'){Q(x,'#fff7f3','M-10 8Q-14-10 4-14Q16-8 10 6Q0 14-10 8');SS(x,'#d9a3ab',1.200,'M-8 7Q0 0 5-11');for(const [a,b] of [[-13,-9],[12,12],[-5,15],[14,-12]])O(x,'#e8ddc2',a,b,2.400,1)}
 else if(k==='glove'){x.scale(.55,.55);drawThing(x,'glove',2)}
 else if(k==='sweet'){x.rotate(-.3);P2(x,'#e24a3b',-16,-6,-7,0,-16,7);P2(x,'#e24a3b',16,-6,7,0,16,7);O(x,'#ffd95a',0,0,9);SS(x,'#e24a3b',2,'M-3-8Q2 0-3 8M3-8Q8 0 3 8')}
 else if(k==='map'){card('#efe2bd',30,24,.08);line(x,1.200,'#8a7a55',-5,-12,-5,12);line(x,1.200,'#8a7a55',5,-12,5,12);x.setLineDash([2.500,2]);SS(x,'#a33b3a',1.700,'M-11 7Q-6-8 0 0T11-7');x.setLineDash([])}
 else if(k==='photo'){card('#fff',26,29,.1);x.fillStyle='#7fa3c4';x.fillRect(-10,-11.500,20,18);O(x,'#fff',0,2,5);O(x,'#fff',0,-5,3.400);Q(x,'#b98a52','M-5 0H5L6 6H-6Z')}
 else if(k==='rattle'){x.rotate(.5);line(x,3.500,'#7fb7be',0,0,0,16);O(x,'#e07a5f',0,-5,9);O(x,'#f4ede0',0,-5,9,3);O(x,'#7fb7be',0,16,3)}
 else if(k==='mask'){Q(x,'#d9713a','M0 12Q-16 6-15-15L-6-7Q0-8 0-8Z');P2(x,'#fff3df',0,12,-9,4,0,0);O(x,i,-6.500,-1,2.400,1.600);SS(x,i,1,'M0-8V12')}
 else if(k==='hanky'){card('#fff',26,26,.3);x.strokeStyle='#5f7fb0';x.lineWidth=1.500;x.strokeRect(-10,-10,20,20);x.fillStyle='#5f7fb0';x.font='bold 9px Georgia';x.fillText('D',2,8)}
 else if(k==='key'){x.rotate(.7);x.scale(13,13);LIN.key[5](x,'#c9922e')}
 else if(k==='feather'){x.rotate(.5);Q(x,'#e07a5f','M0 14Q-9 0 0-17Q9 0 0 14');line(x,1.300,i,0,-14,0,18)}
 else if(k==='shell'){Q(x,'#f2c6a0','M0 13Q-18 4-12-8Q0-18 12-8Q18 4 0 13');SS(x,'#a8643c',1.200,'M0 12L-9-9M0 12L-3-13M0 12L3-13M0 12L9-9')}
 else if(k==='ring'){x.fillStyle='#5d3fa0';x.fillRect(-12,0,24,12);P2(x,'#7a5cc0',-12,-1,12,-1,9,-14,-9,-14);x.fillStyle='#f4eaff';x.fillRect(-9,0,18,4);line(x,1.600,i,-2,2,2,2)}
 return c};
const showEnd=()=>{const E=$('end'),p=cur.p;E.textContent='';E.style.left=P.c.some(c=>c.k==='mine')?'':'50%';if(p===79)return;const own=P.c.find(c=>c.k==='mine');if(own&&!V.wide)own.y=-P.H*.24;/* clear of the card */const brass=!P.help,A=PARTY[room];
 if(p>=0){S.best[p]=Math.max(S.best[p]||0,brass?2:1);S.at=Math.min(79,p+1)}else if(!P.done)S[cur.hard?'hard':'easy']++;
 E.append(el('h2','',p<0?'Everybody is home':p%8===7?A.name.replace(/^The /,'The ')+': all home':TITLES[p]+': all home'));
 const r=el('div','row');r.append(BTN(brass),el('p','',brass?'A brass button. You needed no help at all.':'A button for the card. Brass if you need no help.'));E.append(r);
 if(S.pk[p]&&p>=0&&PARTY[room].pocket[(p%8)>>1]&&p%2){const [k,t]=PARTY[room].pocket[(p%8)>>1],q=el('div','row');q.append(keepsake(k),el('p','','Left in a pocket: '+t));E.append(q)}
 if(newL>1)E.append(el('p','',newL+' new linings for your book.'));
 if(p%8===7&&p<79)E.append(el('p','','One coat is still here. Nobody has asked for it.'));
 const w=el('div','two');if(p<0){w.append(butt('Another',()=>startFresh(cur.hard)),butt('The book',()=>openBook('fresh')))}else w.append(butt(p%8===7?'Next: '+PARTY[room+1].name:'Next pile',()=>begin({p:p+1})));E.append(w);E.hidden=false;cur.shown=1;P.done=1;save();if(p>=0&&p<79)setTimeout(()=>{if(cur&&cur.p===p&&cur.shown&&!demo)ahead={p:p+1,r:shape(),P:makePile(wanted({p:p+1}),shape(),seedOf(p+1))}},650);if(!calm)E.style.animation='';if(keys_)w.firstChild.focus()};
const startFresh=hard=>{const sd=(S.easy+S.hard*3+S.gone*7+Date.now())%99991;closeBook();begin({p:-1,hard:hard?1:0,party:sd%10,seed:sd})};
/* the last coat is yours */
const mine=()=>{const c=P.c.find(c=>c.k==='mine');if(cur.p!==79){ups=[];stale=true;speak('Nobody has asked for this one yet.','',3);return}if(!c.seen){c.seen=1;play('find');speak('This one is yours.','It has everybody in it.',60);stale=true;return}S.ended=1;S.best[79]=Math.max(S.best[79]||0,P.help?1:2);walk=T;bubble=null;play('clear');ups=[c.id];buttons();save()};

/* ---- the book ---- */
let tab='parties',leaf=0,bookOpen=false;
const canPlay=p=>p===0||S.ended||S.best[p]||S.best[p-1]||p%8===0&&p/8>0&&[0,1,2,3,4,5,6,7].filter(i=>S.best[p-8+i]).length>=5;
const openBook=(t,l)=>{calloff();hold=null;bookOpen=true;tab=t||'parties';leaf=l!=null?l:tab==='parties'||tab==='pockets'?room:0;$('veil').hidden=$('page').hidden=false;$('end').style.visibility='hidden';drawBook()};
const closeBook=()=>{bookOpen=false;$('veil').hidden=$('page').hidden=true;$('end').style.visibility='';quiet=0};
const drawBook=()=>{const G=$('page');G.textContent='';const low=V.H-V.low+(inFeed()?0:36);const high=Math.min(low-V.top-14,tab==='linings'?440:tab==='parties'?350:tab==='fresh'?310:400);G.style.height=high+'px';G.style.top=V.top+Math.max(7,(low-V.top-Math.min(low-V.top-14,440))/2)+'px';const tabs=el('div','tabs');for(const [k,n] of [['parties','Parties'],['linings','Linings'],['pockets','Pockets']].concat(S.ended?[['fresh','Fresh']]:[])){const b=butt(n,()=>{tab=k;leaf=k==='linings'?0:room;drawBook()},'');b.setAttribute('aria-selected',tab===k);tabs.append(b)}const x=butt('×',closeBook,'x');x.setAttribute('aria-label','Close');tabs.append(x);const I=el('div');I.id='in';G.append(tabs,I);let pages=10,say='';const room_=low-V.top-14-130;
 if(tab==='parties'){const A=PARTY[leaf];I.append(el('h2','',A.name),el('p','',canPlay(leaf*8)?A.line:'Opens after five piles of the party before.'));const g=el('div','eight');for(let i=0;i<8;i++){const p=leaf*8+i,b=S.best[p],o=canPlay(p),q=butt(i+1,()=>{if(!o)return;closeBook();if(cur.p===p&&left(P))return;begin({p})},b===2?'brass':b?'plain':o?'open':'');q.disabled=!o;q.setAttribute('aria-label','Pile '+(i+1)+', '+TITLES[p]+(b===2?', brass button':b?', button':o?'':', not open yet'));if(cur.p===p)q.classList.add('here');g.append(q)}I.append(g);const d=TITLES.slice(leaf*8,leaf*8+8).filter((t,i)=>S.best[leaf*8+i]===2).length;I.append(el('p','',d?d+' of 8 brass':'Brass: no lamp, no shaking'))}
 if(tab==='linings'){const per=room_<250?8:12;pages=Math.ceil(LINS.length/per);leaf=Math.min(leaf,pages-1);const g=el('div','sw'),f=LADDER.map(l=>l[0]);for(const l of f.slice(leaf*per,leaf*per+per)){const d=el('div'),n=clampN(room_/(per/4)-32,40,66)|0,c=mk(n*2,n*2),x=c.getContext('2d');c.style.width=c.style.height=n+'px';if(S.lin[l]&&l!=='patch'){x.scale(n/29,n/29);x.translate(29,29);x.save();x.translate(0,0);lay(x,l);x.restore();soft(x,'rgba(20,5,30,.3)',5,6,1,-16,-40,-6,40)}else{x.fillStyle='#e4d5b4';x.fillRect(0,0,n*2,n*2);x.strokeStyle='#b39a72';x.lineWidth=3;x.setLineDash([7,6]);x.strokeRect(6,6,n*2-12,n*2-12)}d.append(c,el('span','',S.lin[l]?LIN[l][0]:'not yet'));g.append(d)}I.append(g);say=foundList().length+' of '+LADDER.length+' found'}
 if(tab==='pockets'){const A=PARTY[leaf];I.append(el('h2','',A.name));A.pocket.forEach(([k,t],i)=>{const r=el('div','row'),has=S.pk[leaf*8+i*2+1];if(has)r.append(keepsake(k,room_<300?34:44),el('p','',t));else{r.append(el('p','','A pocket nobody has looked in yet.'));r.firstChild.style.color='#54404c';r.firstChild.style.fontStyle='italic'}I.append(r)})}
 if(tab==='fresh'){pages=1;I.append(el('h2','','Fresh piles, for ever'),el('p','','Somebody is always giving a party.'));const w=el('div','two');w.append(butt('Easy',()=>startFresh(0)),butt('Hard',()=>startFresh(1)));I.append(w,el('p','',S.easy+' easy and '+S.hard+' hard piles sent home'))}
 const t=el('div','turn'),a=butt('‹',()=>{leaf--;drawBook()},''),b=butt('›',()=>{leaf++;drawBook()},'');a.setAttribute('aria-label','Page before');b.setAttribute('aria-label','Next page');a.disabled=leaf<=0;b.disabled=leaf>=pages-1;if(pages>1)t.append(a,el('span','',say||(leaf+1)+' of '+pages),b);G.append(t)};

/* ---- each frame ---- */
const step=dt=>{const k=K(),m=M();let moving=false;if(want.length){const t0=performance.now();while(want.length&&performance.now()-t0<7){const c=want.shift();if(c.out)continue;sprite(c,'shade');if(!free(P,c,1))sprite(c,c.down?'back':'dim')}moving=true}
 for(const id in views){const v=views[id],c=m[id],up=ups.includes(c.id);if(v.wait>0){v.wait-=dt;moving=true;/* not before its pictures are painted */if(v.wait<=0&&!bank[keyOf(c,free(P,c,1)?'shade':c.down?'back':'dim')])v.wait=.001;if(v.wait<=0&&!demo&&c.z%3===0)play('deal');continue}if(v.fall>0){v.fall=Math.max(0,v.fall-dt*(calm?9:4.200));moving=true}
  const f=free(P,c,1),s=1-Math.exp(-dt*(v.hop?8:11));v.x+=(c.x-v.x)*s;v.y+=(c.y-v.y)*s;v.a+=(c.a-v.a)*s;v.k+=(1-v.k)*s;v.lift+=((up?1:0)-v.lift)*(1-Math.exp(-dt*17));v.dim+=((f?0:1)-v.dim)*(1-Math.exp(-dt*7));if(v.hop&&T-v.hop>.6)v.hop=0;
  if(f&&c.down&&!v.turn){v.turn=T}if(c.down&&v.turn&&T-v.turn>.5){c.down=0;stale=true}
  if(Math.abs(c.x-v.x)+Math.abs(c.y-v.y)>.3||Math.abs(c.a-v.a)>.004||Math.abs(1-v.k)>.004||v.hop||v.turn&&c.down||T-v.wt<.45||Math.abs((f?0:1)-v.dim)>.015||!up&&v.lift>.01)moving=true;else if(!up&&!moving){v.x=c.x;v.y=c.y;v.a=c.a;v.k=1;v.lift=0;v.dim=f?0:1}}
 /* the cat */
 if(P.cats){const t=P.cat!=null&&m[P.cat]&&!m[P.cat].out?{x:m[P.cat].x,y:m[P.cat].y-4}:{x:P.W*.36*(V.wide?1:.9),y:-P.H/2-(V.wide?-6:-10)};if(!catV)catV={x:t.x,y:t.y,look:0,lt:-9,hop:0};if(!catV.hop&&Math.hypot(t.x-catV.x,t.y-catV.y)>4){catV.hop=T;catV.fx=catV.x;catV.fy=catV.y;catV.tx=t.x;catV.ty=t.y}if(catV.hop){const u=(T-catV.hop)/(calm?.1:.62);if(u>=1){catV.x=catV.tx;catV.y=catV.ty;catV.hop=0;catV.look=1;catV.lt=T}else{catV.x=lerp(catV.fx,catV.tx,ease(u));catV.y=lerp(catV.fy,catV.ty,ease(u))-Math.sin(u*Math.PI)*46}}if(catV.look&&T-catV.lt>2)catV.look=0;if(!catV.look&&P.n%2===1)catV.look=1,catV.lt=T-1}
 for(const f of fly)f.t+=dt;for(const f of fly)if(f.t>=f.d){f.g.on=1;f.g.land=T}fly=fly.filter(f=>f.t<f.d);for(const d of door_)d.t+=dt;door_=door_.filter(d=>d.t<2.700);for(const d of drift)d.t+=dt;drift=drift.filter(d=>d.t<d.d);
 const tq=T-tiltT;tilt=tq<1.500&&!calm?Math.sin(tq*(P.roll?4.200:22))*(P.roll?.055:.014)*(1-tq/1.500):0;if(tilt)moving=true;
 if(clearT){if(T>clearT&&bright<1){if(!bright&&!demo){play('clear')}bright=Math.min(1,bright+dt*1.600);stale=true}if(T>clearT+(calm?.2:.8)&&!cur.shown&&$('end').hidden&&!demo&&cur.p!==79){showEnd()}if(cur.p===79&&T>clearT+.6&&!demo){clearT=null;bright=1;speak('One coat is left.','',60);buttons()}}
 if(glow&&T-glow.t>3.600)glow=null;if(bubble&&T-bubble.t>bubble.d)bubble=null;
 return moving};
/* a lifted coat is bigger: near the edge of the screen it moves in a little */
const keepIn=(C,x)=>{const k=K()*1.2,[l,,r]=reach({s:C.k==='mine'?'over':C.s,a:C.a*.45});return x+l*k<4?4-x-l*k:x+r*k>V.W-4?V.W-4-x-r*k:0};
const coatAt=(c,id,o={})=>{const C=P.map[id],v=views[id];if(!v||v.wait>0)return;const k=K(),L=ease(v.lift),hop=v.hop?Math.sin(clampN((T-v.hop)/.6,0,1)*Math.PI):0,fall=ease(v.fall),w=T-v.wt<.45?Math.sin((T-v.wt)*34)*(1-(T-v.wt)/.45)*(v.big?.07:.04):0,z=k*(v.k+L*(C.k==='mine'?.75:.2)+hop*.12+fall*.45)*(o.z||1),x=sx(v.x),y=sy(v.y)-(L*13+hop*30+fall*58)*k,inn=L>.02?lerp(0,keepIn(C,x),L):0,a=v.a*(1-L*.55)+w+(L>.2&&!calm?Math.sin(T*2.300+C.id)*.022*L:0);if(!w&&v.big&&T-v.wt>.45)v.big=0;
 let sq=1,sp;if(C.down){const u=v.turn?(T-v.turn)/.5:0;sp=sprite(C,'back');if(u>0)sq=Math.max(.06,1-ease(u))}
 const sh=sprite(C,'shade'),base=sprite(C),q=z/(base.width/(PX*2)),pw=base.width*q,ph=base.height*q,rs=q;c.save();c.globalAlpha=1-fall*.75;
 const off=(2.500+L*12+fall*20+hop*16)*k;c.translate(x+inn+off*.7,y+off*1.500+L*9*k);c.rotate(a);c.globalAlpha*=.72-L*.2;c.drawImage(sh,-sh.width*rs/2,-sh.height*rs/2,sh.width*rs,sh.height*rs);c.restore();
 c.save();c.globalAlpha=1-fall*.75;c.translate(x+inn,y);c.rotate(a);c.scale(sq,1);
 if(o.rim||L>.05){const g=sprite(C,o.white?'white':'gold'),w=o.rim||2.6*L;for(let i=0;i<10;i++){const t=i*TAU/10;c.drawImage(g,-pw/2+Math.cos(t)*w,-ph/2+Math.sin(t)*w,pw,ph)}}
 if(sp)c.drawImage(sp,-pw/2,-ph/2,pw,ph);else{c.drawImage(base,-pw/2,-ph/2,pw,ph);if(v.dim>.02){const ga=c.globalAlpha;c.globalAlpha=ga*v.dim;c.drawImage(sprite(C,'dim'),-pw/2,-ph/2,pw,ph);c.globalAlpha=ga}if(L>.05&&(C.k==='c'||C.k==='mine')){const ga=c.globalAlpha;c.globalAlpha=ga*L;c.drawImage(sprite(C,'open'),-pw/2,-ph/2,pw,ph);c.globalAlpha=ga}}
 c.scale(z,z);if(!C.down&&C.k==='c'){const g=SH[C.s];if(C.pk){c.save();c.translate(-g.wa+7,g.top+(g.len-g.top)*.58);c.rotate(-.25);const q=Math.max(1.55,.9/k);c.scale(q,q);c.fillStyle='rgba(20,5,30,.45)';c.fillRect(-4.5,-7,11,13);c.fillStyle='#fffdf0';c.strokeStyle='#54324f';c.lineWidth=1.300;c.beginPath();c.rect(-5.500,-8,11,12);c.fill();c.stroke();for(const y of [-5,-2,1])line(c,1.100,'#6f6a9a',-3.200,y,3.200,y);c.restore()}
  if(C.n===3&&v.dim<.7){const r=10.500/Math.max(.8,k);c.save();c.translate(-g.he*.9,g.len-7);c.rotate(-a);O(c,'rgba(20,5,30,.5)',1,2,r+1);O(c,'#54324f',0,0,r+1.400);O(c,'#fff4d6',0,0,r);c.fillStyle='#54324f';c.font=`bold ${r*1.550}px Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('3',0,r*.1);c.restore()}}
 c.restore()};
const scarf=(c,A,B)=>{if(!SH[A.s])return;const a=views[A.id],b=views[B.id];if(!a||!b||a.wait>0||b.wait>0)return;const k=K(),t=SH[A.s].top+14,x0=sx(a.x-Math.sin(a.a)*t),y0=sy(a.y+Math.cos(a.a)*t),d=Math.hypot(b.x-a.x,b.y-a.y),pull=T-a.wt<.45?Math.sin((T-a.wt)*30)*3:0,x1=sx(b.x+(a.x-b.x)*12/d)+pull,y1=sy(b.y+(a.y-b.y)*12/d),mx=(x0+x1)/2+(y1-y0)*.16,my=(y0+y1)/2+18*k-(x1-x0)*.04,cols=[['#f6e7c4','#c8322b'],['#f0c35a','#2c4370'],['#f3dfe6','#35705f'],['#fff','#a8522e']][A.id%4];c.save();c.lineCap='butt';const go=(w,s)=>{c.lineWidth=w*k;c.strokeStyle=s;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1,y1);c.stroke()};c.globalAlpha=.4;c.translate(2*k,4*k);go(15,'#12061f');c.translate(-2*k,-4*k);c.globalAlpha=1;go(15.500,dk(cols[1],.55));go(13,cols[0]);c.setLineDash([7*k,7*k]);go(13,cols[1]);c.setLineDash([]);O(c,dk(cols[1],.55),x0,y0,9.500*k);O(c,cols[1],x0,y0,8*k);O(c,cols[0],x0,y0,3.400*k);c.restore()};
const drawCoats=(c,skip)=>{const m=M(),L=P.c.filter(q=>!q.out&&views[q.id]).sort((a,b)=>a.z-b.z),T2={};for(const q of L)if(q.tie!=null&&!m[q.tie].out)(T2[q.tie]||(T2[q.tie]=[])).push(q);for(const q of L){if(T2[q.id])for(const a of T2[q.id])scarf(c,a,q);if(!skip||!ups.includes(q.id)&&!(views[q.id].lift>.02))coatAt(c,q.id)}};
const drawDoor=()=>{const D=V.door,done=night(cx,D,T),vx=D.x+D.w*.53,vy=D.y+D.h*.66;for(const d of door_.slice().sort((a,b)=>(b.t>1.150)-(a.t>1.150)||b.t-a.t)){if(d.t<0)continue;const inn=ease(d.t/.22),go=clampN((d.t-1.150)/1.450,0,1),e=go*go*.35+go*.65,q=lerp(1,.3,e),h=d.h*q,x=lerp(d.x,vx+(d.x-vx)*.2,e),y=lerp(d.y,vy+D.h*.03,e)+(1-inn)*d.h*.5-Math.abs(Math.sin(d.t*9))*(go>0?h*.025:0),land=d.land?clampN((T-d.land)/.22,0,1):1;cx.save();cx.globalAlpha=Math.min(inn,1-clampN((go-.75)*4,0,1));cx.translate(x,y);cx.scale(h/172*(1+(1-land)*.12),h/172*(1-(1-land)*.1));const s=d.on?sprite(d.c):null;drawGuest(cx,d.g,s,{kid:d.kid,blink:Math.sin(T*1.300+d.g.seed)>.97,hand:d.on&&go===0?Math.sin(T*14)*3-3:0});if(d.glove&&d.t>.55){cx.translate(24,-52);cx.scale(.32,.32);drawThing(cx,'glove',1)}if(go>0){cx.globalAlpha*=e*.5;cx.globalCompositeOperation='source-atop'}cx.restore()}done()};
const wrap=(c,t,w)=>{const o=[];let l='';for(const q of t.split(' ')){const n=l?l+' '+q:q;if(c.measureText(n).width>w&&l){o.push(l);l=q}else l=n}if(l)o.push(l);return o};
const FF='"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
const drawBubble=()=>{const b=bubble;if(!b||bookOpen)return;const u=clampN((T-b.t)/.18,0,1),o=clampN((b.d-(T-b.t))/.25,0,1),z=V.wide?17:15,x1=V.door.x-(V.wide?V.door.w*.3+6:22);let x0=V.wide?8:56,mw=Math.min(x1-x0-22-(b.sw?34:0),330);cx.save();cx.font=`bold ${z}px ${FF}`;let A=wrap(cx,b.a,mw);if(x0===56&&!b.sw&&A.length+(b.b?wrap(cx,b.b,mw).length:0)>4){x0=8;mw+=48;A=wrap(cx,b.a,mw)}let w=Math.max(...A.map(l=>cx.measureText(l).width));cx.font=`${z}px ${FF}`;const B=b.b?wrap(cx,b.b,mw):[];for(const l of B)w=Math.max(w,cx.measureText(l).width);const lh=z*1.180,bw=w+22+(b.sw?34:0),bh=(A.length+B.length)*lh+13,x=x1-bw,y=V.wide?V.top+V.st*.36:V.top+58;cx.globalAlpha=Math.min(u,o);cx.translate(x+bw,y+bh/2);cx.scale(.9+.1*u,.9+.1*u);cx.translate(-x-bw,-y-bh/2);cx.fillStyle='rgba(12,4,24,.4)';rr(cx,x+1,y+3,bw,bh,10);cx.fill();cx.fillStyle='#fff6e2';rr(cx,x,y,bw,bh,10);cx.fill();P2(cx,'#fff6e2',x+bw-3,y+10,x+bw+10,y+13,x+bw-3,y+24);cx.fillStyle='#33243a';cx.textBaseline='top';cx.textAlign='left';let Y=y+7;const X=x+11+(b.sw?34:0);cx.font=`bold ${z}px ${FF}`;for(const l of A){cx.fillText(l,X,Y);Y+=lh}cx.font=`${z}px ${FF}`;for(const l of B){cx.fillText(l,X,Y);Y+=lh}if(b.sw){cx.beginPath();cx.rect(x+8,y+bh/2-15,30,30);cx.clip();cx.translate(x+23,y+bh/2);cx.scale(.95,.95);lay(cx,b.sw)}cx.restore()};
const drawHand=(x,y,d)=>{cx.save();cx.translate(x,y+(d?0:9));cx.rotate(-.35);const s=V.wide?1.300:1.100;cx.scale(s,s);cx.lineJoin='round';if(d){cx.strokeStyle='rgba(255,240,190,.9)';cx.lineWidth=3;cx.beginPath();cx.arc(0,0,15+d*9,0,TAU);cx.globalAlpha=1-d;cx.stroke();cx.globalAlpha=1}const p='M-6 4Q-7-2 0-2Q6-2 6 4V22Q9 19 13 21Q16 22 16 25Q20 23 23 26Q25 28 24 31Q29 31 29 37V48Q28 62 14 64H4Q-5 63-10 54L-19 40Q-20 34-14 34Q-10 35-6 41Z';SS(cx,'rgba(20,6,30,.5)',6,p);Q(cx,'#fff4de',p);SS(cx,'#4a2a35',2.400,p);SS(cx,'#4a2a35',1.800,'M6 24V36M16 27V37M24 32V39');cx.restore()};
const draw=moving=>{const c=cx,{W,H,dpr}=V;if(scene==='out')return drawOut();
 c.setTransform(dpr,0,0,dpr,0,0);const lifted=ups.length||Object.values(views).some(v=>v.lift>.02);
 if(moving||stale){const k=moving?c:(()=>{if(!cacheC||cacheC.width!==cv.width||cacheC.height!==cv.height)cacheC=mk(cv.width,cv.height);const x=cacheC.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);return x})();
  k.drawImage(BG,0,0,W,H);if(bright){k.globalAlpha=ease(bright);k.drawImage(BGQ,0,0,W,H);k.globalAlpha=1}if(tilt){k.save();k.translate(V.cx,V.cy);k.rotate(tilt);k.translate(-V.cx,-V.cy);drawCoats(k,true);k.restore()}else drawCoats(k,true);k.drawImage(EDGE,0,0,W,H);if(!moving)stale=false;else stale=true}
 if(!moving)c.drawImage(cacheC,0,0,W,H);
 /* the lamp breathes */if(!calm||glow){const g=glow&&glow.lamp?Math.max(0,1-(T-glow.t)/1.200):0,r=V.st*(.5+g*1.600);c.globalCompositeOperation='lighter';const q=c.createRadialGradient(V.lx,V.ly,2,V.lx,V.ly,r);q.addColorStop(0,`rgba(255,196,96,${.13+.03*Math.sin(T*2.100)+g*.4})`);q.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=q;c.fillRect(V.lx-r,V.ly-r,r*2,r*2);c.globalCompositeOperation='source-over'}
 drawDoor();
 if(P.cats&&catV){c.save();c.translate(sx(catV.x),sy(catV.y));const k=K()*1.050;c.scale(catV.hop&&catV.tx<catV.fx?-k:k,k);if(!catV.hop)O(c,'rgba(10,4,24,.35)',3,9,38,22);drawCat(c,T,catV.hop?1:0,catV.look);c.restore()}
 for(const id of ups)if(views[id])coatAt(c,id);if(lifted)for(const id in views)if(views[id].lift>.02&&!ups.includes(+id))coatAt(c,id);
 if(glow)for(const id of glow.ids)if(views[id]){const u=T-glow.t;coatAt(c,id,{rim:3.400+Math.sin(u*6)*1.300,z:1.040+.03*Math.sin(u*6)})}
 if(focus!=null&&keys_&&views[focus]&&!ups.includes(focus))coatAt(c,focus,{rim:3.200,white:1});
 for(const f of fly){if(f.t<0){f.t0=1}const u=ease(clampN(f.t/f.d,0,1)),k=K()*lerp(f.k,f.tk,u),x=lerp(f.x,f.tx,u),y=lerp(f.y,f.ty,u)-Math.sin(u*Math.PI)*V.st*.28,s=sprite(f.c,'open'),s2=sprite(f.c);c.save();c.translate(x,y);c.rotate(f.a*(1-u)*.4+Math.sin(u*Math.PI)*.25*(f.tx>f.x?1:-1));c.scale(k,k);c.drawImage(u<.6?s:s2,-PX,-PY,PX*2,PY*2);c.restore()}
 for(const d of drift){const u=d.t/d.d,k=K();c.save();if(d.k==='paper'){c.globalAlpha=1-clampN(u*3-2,0,1);c.translate(d.x+Math.sin(u*9)*22,d.y+u*60);c.rotate(Math.sin(u*9)*.5);c.fillStyle='#fffdf0';c.fillRect(-9,-11,18,22);c.strokeStyle='#54404a';c.strokeRect(-9,-11,18,22);for(let y=-6;y<8;y+=4)line(c,1,'#6f6a9a',-5,y,5,y)}
  else if(d.k==='dog'){if(u<.28){c.translate(d.x,d.y-Math.sin(u*22)*4);c.rotate(d.a+Math.sin(d.t*40)*.06);c.scale(k,k);drawThing(c,'dog',1)}else{const q=(u-.28)/.72;c.translate(d.x+(V.W+80-d.x)*q*q,d.y+(V.pt+30-d.y)*q-Math.abs(Math.sin(q*14))*16*k);c.scale(k*1.150,k*1.150);drawDog(c,d.t)}}
  else if(d.k==='glove'){const q=ease(u*2.400);if(q<1){c.translate(lerp(d.x,d.tx,q),lerp(d.y,d.ty,q)-Math.sin(q*3.140)*40);c.rotate(d.a*(1-q));c.scale(k*lerp(1,.3,q),k*lerp(1,.3,q));drawThing(c,'glove',1)}}
  else if(d.k==='hat'){const q=ease(u);c.translate(lerp(d.x,V.door.x+V.door.w*.5,q),lerp(d.y,V.door.y+V.door.h*.6,q)-Math.abs(Math.sin(q*13))*34*k);c.rotate(Math.sin(q*13)*.25);c.scale(k*lerp(1,.25,q),k*lerp(1,.25,q));c.globalAlpha=1-clampN(u*6-5,0,1);drawThing(c,'hat',1)}
  else{const q=ease(u);c.translate(d.x+Math.sin(u*6)*26,d.y-(d.y+80)*q*q);c.scale(k,k);if(u<.15){c.rotate(d.a);drawThing(c,'brolly',1)}else{Q(c,'#1f6f86','M-46-14Q-44-52 0-54Q44-52 46-14Q36-24 24-14Q12-24 0-14Q-12-24-24-14Q-36-24-46-14');SS(c,'#f0c35a',3,'M-24-14Q-20-44 0-54Q20-44 24-14M0-54V-14');SS(c,'#103e4d',1.600,'M-46-14Q-44-52 0-54Q44-52 46-14Q36-24 24-14Q12-24 0-14Q-12-24-24-14Q-36-24-46-14');SS(c,'#a86a35',3.500,'M0-14V34Q0 44 9 42Q14 40 13 33')}}c.restore()}
 drawBubble();if(hand)drawHand(hand.x,hand.y,hand.d);
 if(walk){const u=clampN((T-walk)/1.600,0,1);c.fillStyle=`rgba(14,10,36,${ease(u)})`;c.fillRect(0,0,W,H);if(u>=1)goOut()}};

/* ---- outside ---- */
let outBG=null,outG=[];
const goOut=()=>{scene='out';outT=T;walk=null;P=null;cur=null;ups=[];save();buttons();bakeOut();play('clear');speakOut()};
const bakeOut=()=>{const {W,H,dpr,top,low}=V,c=mk(W*dpr,H*dpr),x=c.getContext('2d');x.scale(dpr,dpr);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#131b45');g.addColorStop(.5,'#3a4a86');g.addColorStop(1,'#6c7fb5');x.fillStyle=g;x.fillRect(0,0,W,H);const R=rough(2);for(let i=0;i<90;i++)O(x,`rgba(255,245,215,${.3+R()*.6})`,R()*W,R()*H*.4,.6+R());O(x,'rgba(255,240,200,.14)',W*.8,top+H*.1,46);O(x,'#fdf0c4',W*.8,top+H*.1,24);
 const gy=H*.44;for(let X=-20,i=0;X<W+20;i++){const w=54+R()*44,h=60+R()*H*.15;x.fillStyle=['#232a55','#2b2f5e','#1f2750'][i%3];x.fillRect(X,gy-h,w,h+40);P2(x,x.fillStyle,X-5,gy-h,X+w+5,gy-h,X+w/2,gy-h-30);x.fillStyle='#e6ecf7';P2(x,'#dfe6f5',X-5,gy-h,X+w/2,gy-h-31,X+w+5,gy-h,X+w-3,gy-h+1,X+w/2,gy-h-22,X+3,gy-h+1);for(let a=0;a<2;a++)for(let b=0;b<3;b++)if(R()<.75){x.fillStyle=R()<.8?'#ffd273':'#3b4580';x.fillRect(X+w*(.18+a*.4),gy-h+12+b*24,w*.2,13)}X+=w+3}
 const s=x.createLinearGradient(0,gy,0,H);s.addColorStop(0,'#aebbdd');s.addColorStop(1,'#e7edf8');x.fillStyle=s;x.beginPath();x.moveTo(0,H);x.lineTo(0,gy+8);x.quadraticCurveTo(W*.5,gy-12,W,gy+10);x.lineTo(W,H);x.fill();for(const q of [.12,.88]){const X=W*q;line(x,5,'#1a2048',X,gy+60,X,gy-70);const l=x.createRadialGradient(X,gy-76,3,X,gy-76,110);l.addColorStop(0,'rgba(255,214,120,.75)');l.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=l;x.fillRect(X-110,gy-186,220,220);O(x,'#ffe9b0',X,gy-76,10)}outBG=c;
 /* everybody you sent home */
 outG=[];const Fd=foundList().length?foundList():LINS.slice(0,12),rows=3,bot=H-low-(V.wide?96:112),base=clampN((bot-gy)*.62,80,210);for(let r=0;r<rows;r++){const h=base*(.74+r*.16),n=Math.max(4,Math.floor(W/(h*.37)));for(let i=0;i<n;i++){const k=r*40+i,Rk=rough(k+9),q={k:'c',s:ALLCUTS[(k*3+1)%10],w:WEAVES[(k*5+2)%(WEAVES.length-1)],d:DYES[(k*7+r)%16],l:Fd[k%Fd.length]},kid=Rk()<.14;if(kid)q.s='child';const hh=h*(kid?.64:.94+Rk()*.12),sc=hh/172*dpr,cc=bakeCoat(q,Math.max(.4,sc*.92),0),p=mk(120*sc,178*sc),y=p.getContext('2d');y.scale(sc,sc);y.translate(60,174);drawGuest(y,guest(k*7+3),cc,{kid});outG.push({p,x:(i+.5+(r%2?.25:-.1))*W/n,y:gy+20+(bot-gy-20)*((r+1)/rows)**1.100,w:120*hh/172,h:178*hh/172,f:Rk()*6})}}};
const speakOut=()=>{const E=$('end');E.textContent='';E.style.left='50%';const n=S.gone;E.append(el('h2','','There you are.'),el('p','',n+' coats went home tonight. Everybody waited for the last one.'));if(S.pk[79]){const [k,t]=PARTY[9].pocket[3],q=el('div','row');q.append(keepsake(k),el('p','','Left in a pocket: '+t));E.append(q)}E.append(butt('Go with them',()=>{E.hidden=true;begin({p:-1,hard:0,party:9,seed:7});openBook('fresh')}));setTimeout(()=>{if(scene==='out')E.hidden=false},calm?300:2600)};
const drawOut=()=>{const c=cx,{W,H,dpr}=V,t=T-outT;c.setTransform(dpr,0,0,dpr,0,0);c.drawImage(outBG,0,0,W,H);for(let i=0;i<4;i++){const u=(t*.38+i*.27)%1,n=Math.floor(t*.38+i*.27),f=flakes[(n*5+i*3)%26],X=W*(.08+f[0]*.84),Y=V.top+H*(.07+f[1]*.2),col=['#ff9a76','#ffe27a','#8fe0d6','#f5a3d0','#b9d455'][(n+i)%5];if(u>.2&&!calm)for(let q=0;q<18;q++){const a=q*TAU/18,r=(1-(1-(u-.2))**3)*70*(q%2?1:.6);c.globalAlpha=Math.max(0,1.150-u*1.200);O(c,col,X+Math.cos(a)*r,Y+Math.sin(a)*r+u*u*26,2.200)}c.globalAlpha=1}
 for(const g of outG){const b=calm?0:Math.max(0,Math.sin(t*3.200+g.f))*5;O(c,'rgba(60,70,120,.3)',g.x,g.y,g.w*.28,5);c.drawImage(g.p,g.x-g.w/2,g.y-g.h+4-b,g.w,g.h)}
 for(let i=0;i<70;i++){const f=flakes[i%26],X=((f[0]+i*.137+Math.sin(t*.4+f[3]+i)*.03)%1)*W,Y=((f[1]+i*.091+t*.045*f[2])%1)*H;O(c,'rgba(255,255,255,.9)',X,Y,1.200+f[2])}
 const u=1-clampN(t/1.500,0,1);if(u){c.fillStyle=`rgba(14,10,36,${u})`;c.fillRect(0,0,W,H)}};

/* ---- it plays itself until somebody presses ---- */
let kept=null;const demoStart=()=>{if(!demo){if(P&&cur)S.cur={...cur,P:{...P,map:undefined}};kept=S;S=fresh();S.mute=kept.mute}demo=true;closeBook();begin({p:0},{seed:5+977*(demoN++%7)});demoAt=T+.2;buttons()};
const demoStep=()=>{if(!demo||scene!=='bed'||fin)return;if(!P||left(P)<7&&!fly.length){if(!door_.length)demoStart();return}if(Object.values(views).some(v=>v.wait>0)){const o=hint(P);if(o)aim(M()[o[0]],.0);return}if(T<demoAt)return;const m=M();if(hold){letGo();demoAt=T+(ups.length?.42:.95);return}let t=null;if(ups.length){const l=m[ups[0]].l;t=P.c.find(c=>!c.out&&c.l===l&&!ups.includes(c.id)&&free(P,c,1))}if(!t){const h=hint(P);if(!h)return demoStart();t=m[h[0]]}if(!hand||Math.hypot(hand.gx-sx(t.x),hand.gy-sy(t.y)-8)>3){aim(t,.38);demoAt=T+.42;return}const h=hand;press(t);hand=h;hand.tap=T;demoAt=T+.1};
const aim=(c,d)=>{const x=sx(c.x),y=sy(c.y)+8;hand={x:hand?hand.x:V.cx,y:hand?hand.y:V.H*.8,sx:hand?hand.x:V.cx,sy:hand?hand.y:V.H*.8,gx:x,gy:y,t:T,d_:d||.38,tap:hand?hand.tap:-9,d:0}};
/* the first press. Somebody new goes on from here with everything at nothing */
const demoEnd=()=>{if(!demo)return;demo=false;hand=null;calloff();ups=[];fly=[];door_=[];S=kept||S;kept=null;S.mute=muted?1:0;if(S.cur||S.at||S.ended||Object.keys(S.best).length){wake();return}const m=S.mute;S=fresh();S.mute=m;/* what it took away comes back: the first pile is all theirs */while(P.hist.length)for(const id of undo(P)){const c=M()[id];views[id]={x:(V.door.x+V.door.w/2-V.cx)/K(),y:(V.door.y+V.door.h*.6-V.cy)/K(),a:0,k:.5,lift:0,dim:0,wait:0,fall:0,wob:0,wt:0}}P.hist=[];P.help=0;P.n=0;newL=0;cur={p:0};for(const id in views){const v=views[id];v.wait=0;v.fall=0}total=left(P);stale=true;buttons();save()};
const wake=()=>{if(S.cur&&S.cur.P){const c={...S.cur},p=c.P;delete c.P;delete c.shown;const at=p.done;begin(c,{P:p,still:1});if(at&&!left(P)){clearT=T-5;bright=1}}else if(S.ended)begin({p:-1,hard:0,party:9,seed:S.gone+1});else begin({p:S.at})};
const guide=()=>{if(demo||bookOpen||scene!=='bed'||!P||clearT||hold){if(!demo)hand=null;return}const first=cur.p===0&&S.taught<3,own=cur.p===79&&!left(P);if(!(first||own)||quiet<(ups.length?1.100:2)){hand=null;return}let c;if(own)c=P.c.find(c=>c.k==='mine');else if(ups.length){const m=M();c=P.c.find(c=>!c.out&&c.l===m[ups[0]].l&&!ups.includes(c.id)&&free(P,c))}if(!c){const h=hint(P);if(!h)return;c=M()[h[0]]}if(!hand||hand.gx!==sx(c.x)||hand.gy!==sy(c.y)+8)aim(c,.5);if(T-hand.t>.8&&T-hand.tap>1.300)hand.tap=T};
let keys_=false;
const frame=now=>{raf_=requestAnimationFrame(frame);if(!running){last=now;return}let dt=Math.max(0,(now-last)/1000);/* the first frame can be a little older than the start */last=now;if(dt>.25)dt=.016;dt=Math.min(dt,.05)*(window.coatsSpeed||1);T+=dt;quiet+=dt;
 if(!V)return;if(P){if(demo)demoStep();else guide();if(hand){const u=ease((T-hand.t)/hand.d_);hand.x=lerp(hand.sx,hand.gx,u);hand.y=lerp(hand.sy,hand.gy,u);hand.d=T-hand.tap<.35?(T-hand.tap)/.35:0}draw(step(dt))}else if(scene==='out')drawOut();band();
 if(dt>.030&&!(Page_resting()))slow++;else if(slow>0)slow-=.25;if(slow>70&&soften>.6){soften*=.75;slow=0;resize()}};
const Page_resting=()=>typeof Page!=="undefined"&&Page.resting;
function resize(){V=place();cv.width=Math.round(V.W*V.dpr);cv.height=Math.round(V.H*V.dpr);bank={};stale=true;if(scene==='out')bakeOut();else if(P){bakeRoom();want=P.c.filter(c=>!c.out)}if(bookOpen)drawBook();const E=$('end');E.style.bottom=(V.low-(inFeed()?0:30)+4)+'px'}
function pause(){running=false;calloff();save();try{AC&&AC.suspend&&AC.suspend()}catch(e){}}
function resume(){if(running)return;running=true;last=performance.now();try{AC&&!muted&&AC.resume&&AC.resume()}catch(e){}}
const setMute=v=>{muted=!!v;S.mute=v?1:0;if(kept)kept.mute=S.mute;$('mute').setAttribute('aria-pressed',muted);if(out)out.gain.value=muted?0:1.5;save()};
const story=()=>{if(demo||!S)return 'The pile is being sorted by itself.';const d=Object.keys(S.best).length,b=Object.values(S.best).filter(x=>x===2).length;return (cur&&P?(cur.p<0?'A fresh pile':'Pile '+(cur.p%8+1)+' at '+PARTY[room].name+', “'+TITLES[cur.p]+'”')+', '+left(P)+' things left on the bed. ':'')+d+' of 80 piles done, '+b+' without any help. '+foundList().length+' of '+LADDER.length+' linings found.'+(S.ended?' The ending has been reached.':'')};

/* ---- fingers, mouse and keys ---- */
let fin=null;
const pressAt=(x,y)=>{if(catAt(x,y)){const m=P.cat!=null?M()[P.cat]:null;if(m)press(m);else{catV.look=2;catV.lt=T;play('cat')}return}press(findAt(x,y))};
cv.addEventListener('pointerdown',e=>{if(fin||e.button>0)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;keys_=false;quiet=0;if(!demo){sound();if(!P||bookOpen||scene!=='bed')return}fin={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),demo};try{cv.setPointerCapture(e.pointerId)}catch(_){}/* while it plays itself a finger only makes it wait: a swipe must change nothing */if(demo){const c=P&&findAt(x,y);fin.c=c?c.id:null;return}pressAt(x,y)});
cv.addEventListener('pointermove',e=>{if(!fin||e.pointerId!==fin.id)return;const dx=Math.abs(e.clientX-fin.x),dy=Math.abs(e.clientY-fin.y);if(performance.now()-fin.t<250&&dy>dx+8||Math.hypot(dx,dy)>26){fin=null;calloff()}});
cv.addEventListener('pointerup',e=>{if(!fin||e.pointerId!==fin.id)return;const f=fin;fin=null;if(!f.demo)return letGo();if(!demo)return;sound();const was=P;demoEnd();if(P===was&&f.c!=null&&free(P,M()[f.c],1)){press(M()[f.c]);letGo()}});
for(const t of ['pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(!fin||e.pointerId!==fin.id)return;fin=null;calloff()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
/* a button acts when the finger leaves, so a swipe that starts on it does nothing */
const on=(id,f)=>tapped($(id),()=>{sound();quiet=0;if(demo)demoEnd();f()});
on('book',()=>{play('tap');bookOpen?closeBook():openBook()});on('undo',doUndo);on('lamp',doHint);on('shake',doShake);tapped($('mute'),()=>{sound();setMute(!muted)});tapped($('veil'),closeBook);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),onB=document.activeElement&&document.activeElement.tagName==='BUTTON';if(k==='m'){sound();setMute(!muted);return}if(demo){sound();demoEnd();return}if(k==='escape'){bookOpen?closeBook():scene==='bed'&&openBook();return}if(bookOpen){if(k==='arrowleft'||k==='arrowright'){const b=$('page').querySelector('.turn button:'+(k==='arrowleft'?'first-child':'last-child'));if(b&&!b.disabled)b.click()}return}if(scene!=='bed'||!P)return;
 if(k==='z'||k==='u')return doUndo();if(k==='h'||k==='l')return doHint();if(k==='s')return doShake();if(k==='b')return openBook();if((k==='enter'||k===' ')&&!$('end').hidden){if(!onB){e.preventDefault();$('end').querySelector('button').click()}return}
 const m=M(),F=P.c.filter(c=>!c.out&&free(P,c,1)&&views[c.id]);if(!F.length)return;if(k.startsWith('arrow')){e.preventDefault();if(onB)document.activeElement.blur();sound();keys_=true;quiet=0;const c=focus!=null&&m[focus]&&!m[focus].out?m[focus]:null;if(!c){focus=F[0].id;return}const [dx,dy]={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];let b=null,bs=1e9;for(const q of F){const X=q.x-c.x,Y=q.y-c.y,f=X*dx+Y*dy,s=Math.abs(X*dy)+Math.abs(Y*dx);if(q!==c&&f>8&&f+s*2.200<bs){bs=f+s*2.200;b=q}}if(b){focus=b.id;tellAll(b.k==='c'?LIN[b.l][0]+' lining':b.k)}}
 else if((k==='enter'||k===' ')&&!onB){e.preventDefault();sound();keys_=true;if(focus!=null&&m[focus]&&!m[focus].out){press(m[focus]);letGo()}else focus=F[0].id}});
addEventListener('resize',resize);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('blur',()=>{fin=null;calloff()});

S=load();muted=!!S.mute;$('mute').setAttribute('aria-pressed',muted);V=place();cv.width=Math.round(V.W*V.dpr);cv.height=Math.round(V.H*V.dpr);
if(S.cur||S.at||S.ended||Object.keys(S.best).length)wake();else if(calm)begin({p:0});else demoStart();resize();last=performance.now();raf_=requestAnimationFrame(frame);

/* own.js */
// The Coats Are on the Bed: what the feed needs to know (see shared/page.js). Taps only, so a flick anywhere may change games.
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true,
 rest:()=>bookOpen?100:0,
 tell:story,
 // it sorts a pile by itself: the game's own loop does the tapping while "demo" is on, and puts the real save aside and back
 show:{start(){demoStart()},step(){},end(){demoEnd()}}
});

})();
