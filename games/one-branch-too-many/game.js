/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access; bots play this part alone in Node. Everything is measured in a field 1 wide and 1 high, whatever the screen. */
const TAU=Math.PI*2,UP=-Math.PI/2,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const hash=n=>{let x=Math.imul((n|0)^0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);x^=x>>>16;return(x>>>0)/4294967296};
const rng=s=>{let a=s|0;return()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* nine sorts of wood. dens: how much light a tuft of its leaves keeps; re: how hard it grows back; stiff: against weight and wind; hard: slow to saw */
const WOOD=[
 {id:'maple',dens:.5,re:1,stiff:1,hard:1},{id:'willow',dens:.42,re:1,stiff:.62,hard:.8,bend:1},{id:'oak',dens:.55,re:.5,stiff:2.6,hard:1.5},
 {id:'cherry',dens:.3,re:.9,stiff:1,hard:1},{id:'ash',dens:.5,re:1.6,stiff:1.3,hard:1},{id:'walnut',dens:.8,re:.9,stiff:1.1,hard:1.2},
 {id:'birch',dens:.24,re:1,stiff:.9,hard:.8},{id:'pine',dens:.62,re:.8,stiff:1.4,hard:.9,green:1},{id:'moon',dens:-.45,re:.7,stiff:1.2,hard:1.2}];
/* twelve guests. keep: must stay on the tree; off: wants cutting away; at: what it wants where it sits; w: weight; hop: moves to the longest branch after every cut */
const GUEST=[
 {id:'wren',keep:1,w:.02},{id:'cater',off:1,w:.02,eats:1},{id:'swing',keep:1,w:.05},{id:'sloth',keep:1,w:.14},{id:'mistle',off:1,w:.05},{id:'bats',keep:1,at:'shade',w:.03},
 {id:'bees',keep:1,w:.09},{id:'lizard',keep:1,at:'sun',w:.03},{id:'ivy',off:1,w:.06,tough:1},{id:'squirrel',keep:1,w:.03,hop:1},{id:'pecker',off:1,w:.03,weak:1},{id:'moth',keep:1,w:.01,glow:1}];
const SUN=.55,DIM=.3,NEAR=.078,ROOMY=.075,TILT=.052;
/* seven heights, and the seed that comes after. homes: where people live and what each may ask for */
const PLACE=[
 {id:'fork',days:5,at:0,wood:[0],gift:1,homes:[[.13,.60,['shade','clear']],[.33,.87,['sun','clear']],[.69,.87,['sun','clear']],[.87,.62,['sun','shade']]],guests:[0,2,1]},
 {id:'under',days:5,at:2,wood:[5],gift:5,root:1,homes:[[.13,.64,['shade','clear']],[.33,.88,['sun','clear']],[.69,.88,['shade','sun']],[.87,.62,['sun','clear']]],guests:[8,3,1]},
 {id:'bloom',days:5,at:4,wood:[3,3,0],gift:3,homes:[[.13,.61,['sun','clear']],[.33,.88,['shade','clear']],[.69,.87,['level','shade']],[.87,.60,['sun','clear']]],guests:[6,0,4,2]},
 {id:'windy',days:5,at:8,wood:[4,4,0],gift:2,wind:.8,slant:-.32,homes:[[.13,.62,['clear','sun']],[.33,.88,['shade','clear']],[.69,.88,['sun','shade']],[.87,.62,['level','clear']]],guests:[9,10,0,7]},
 {id:'winter',days:5,at:12,wood:[6,6,7],gift:7,also:6,cold:1,homes:[[.13,.60,['shade','clear']],[.33,.88,['sun','clear']],[.69,.87,['shade','sun']],[.87,.61,['sun','clear']]],guests:[3,0,8]},
 {id:'owl',days:5,at:17,wood:[1,1,8],gift:8,night:1,sweep:.34,homes:[[.13,.62,['sun','clear']],[.36,.88,['shade','clear']],[.87,.62,['shade','sun']]],guests:[5,11,4,6]},
 {id:'crown',days:4,at:27,wood:[0,2,3,6],gift:4,wind:.5,sweep:.2,homes:[[.13,.62,['clear','sun']],[.36,.88,['sun','shade']],[.87,.64,['shade','level']]],guests:[7,9,6,5]},
 {id:'seed',days:1e9,at:1e9,wood:[0],homes:[[.13,.61,['sun','shade']],[.33,.88,['shade','sun']],[.69,.87,['sun','level']],[.87,.61,['clear','shade']]],guests:[0,1,2,3,4,5,6,7,8,9,10,11]}];
const LAST=6,SEED=7,DAYS=34;
const TX=y=>.5+Math.sin(y*4.4+.6)*.018,HW=.078;
/* sleeping buds in the trunk itself: side, height, which way it would grow */
const EYES=[[-1,.10,-2.62],[1,.13,-.50],[-1,.22,-2.75],[1,.25,-.42],[-1,.34,-2.85],[1,.37,-.30],[-1,.46,-2.95],[1,.49,-.22]];
const eyeOf=(pl,i)=>{const[s,y,a]=EYES[i],y2=PLACE[pl].root?y*.72+.0:y;return{x:TX(y2)+s*HW*.8,y:y2,a:PLACE[pl].root?(s>0?-a*.72:Math.PI-(Math.PI+a)*.72):a}};
/* a branch: p parent id or -1, eye when it comes from the trunk, t where on the parent, a angle, c curve, b bend that was tied, L length, th thickness 0 to 1, y young, lf leaf tufts, bd buds, sn snow */
const newId=T=>++T.id;
const twig=(T,o)=>{const b={i:newId(T),p:-1,eye:-1,t:0,a:0,c:0,b:0,L:.25,th:.5,y:0,w:0,dead:0,lf:[.42,.7,.97],bd:[],sn:0,g:1,nk:0,...o};if(!b.bd.length&&!b.dead){const s=hash(b.i*7+3)<.5?-1:1;if(b.L>.13)b.bd.push([.46,s]);if(b.L>.09)b.bd.push([.76,-s])}T.br.push(b);return b};
const find=(T,i)=>T.br.find(b=>b.i===i);
const N=7;/* points on a branch */
/* where everything is, weight and bending included */
const lay=(T,pl)=>{const P=PLACE[pl],G=new Map(),br=T.br;for(const b of br){const W=WOOD[b.w];let m=b.L*(.12+(P.cold&&!W.green?0:Math.abs(W.dens))*.28*b.lf.length/3)*(b.dead?.5:1)*b.g+b.sn*.05;G.set(b.i,{b,m,o:m*.55,P:null})}
 for(const x of T.th){const g=G.get(x.b);if(g){g.m+=GUEST[x.k].w;g.o+=GUEST[x.k].w*x.t}}
 for(let i=br.length;i--;){const b=br[i];if(b.p>=0){const g=G.get(b.p),h=G.get(b.i);if(g){g.m+=h.m;g.o+=h.m*b.t}}}
 for(const b of br){const g=G.get(b.i),W=WOOD[b.w];let x,y,a=b.a;if(b.p<0){const e=eyeOf(pl,b.eye);x=e.x;y=e.y}else{const q=G.get(b.p),f=b.t*(N-1),i=Math.min(N-2,f|0),u=f-i;x=mix(q.P[i*2],q.P[i*2+2],u);y=mix(q.P[i*2+1],q.P[i*2+3],u);a+=q.d*b.t+q.b.b*.34*b.t}
  const st=(.25+b.th)*(.25+b.th)*W.stiff;g.d=clamp(g.o*b.L*13/st,0,.75)*Math.cos(b.a);g.st=g.o*b.L*(1+(P.wind||0))*17/st*(T.th.some(x=>x.b===b.i&&GUEST[x.k].weak)?1.8:1);
  const L=b.L*(.12+.88*b.g)/(N-1),A=g.P=[x,y],turn=b.c+g.d+b.b*.34;g.a=a;for(let i=1;i<N;i++){const z=a+turn*((i-.5)/(N-1))*1.25;x+=Math.cos(z)*L;y+=Math.sin(z)*L;A.push(x,y)}}
 return G};
const at=(g,t)=>{const f=clamp(t,0,1)*(N-1),i=Math.min(N-2,f|0),u=f-i;return[mix(g.P[i*2],g.P[i*2+2],u),mix(g.P[i*2+1],g.P[i*2+3],u)]};
/* everything that keeps light: x, y, radius, how much */
const tufts=(T,G,pl)=>{const P=PLACE[pl],o=[];for(const b of T.br){const g=G.get(b.i),W=WOOD[b.w];if(P.cold&&!W.green){if(b.sn)for(let k=0;k<3;k++){const[x,y]=at(g,.3+k*.32);o.push([x,y,.056*Math.min(1,.55+b.L*1.6),.5,b,k])}continue}
  const eaten=T.th.some(x=>x.b===b.i&&GUEST[x.k].eats&&x.fed);for(let k=0;k<b.lf.length;k++){const[x,y]=at(g,b.lf[k]);o.push([x,y,(.034+b.L*.1)*(.3+.7*b.g),eaten?.08:W.dens*(b.dead?.9:1)*Math.min(1,.3+b.g),b,k])}}
 for(const x of T.th)if(GUEST[x.k].glow){const g=G.get(x.b);if(g){const[u,v]=at(g,x.t);o.push([u,v,.07,-.5,null,0])}}return o};
const slants=pl=>{const P=PLACE[pl];return P.sweep?[-P.sweep,0,P.sweep]:[P.slant||0]};
const lit=(F,x,y,pl,w=.036)=>{let s=0,n=0;const S=slants(pl),J=S.length>1?2:1;for(const k of S)for(let j=-2;j<=2;j+=J){let v=1;const px=x+j*w/2;for(const f of F){if(f[1]>=y)continue;const d=Math.abs(f[0]-px-(y-f[1])*k)/f[2];if(d<1)v*=1-f[3]*(d<.6?1:(1-d)/.4)}s+=v;n++}return clamp(s/n,0,1)};
const segD=(x,y,P)=>{let m=9;for(let i=0;i<N-1;i++){const ax=P[i*2],ay=P[i*2+1],dx=P[i*2+2]-ax,dy=P[i*2+3]-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy+1e-9),0,1);m=Math.min(m,Math.hypot(ax+dx*t-x,ay+dy*t-y))}return m};
const lean=(T,G)=>{let s=0;for(const b of T.br)if(b.p<0){const g=G.get(b.i);s+=g.m*(at(g,.6)[0]-.5)*2}return s};
/* how each wish stands: [granted, how near 0 to 1] */
const stand=(M,T=M.T,G=lay(T,M.pl))=>{const F=tufts(T,G,M.pl);return M.cast.map(c=>{switch(c.w){
 case'sun':{const v=lit(F,c.x,c.y,M.pl);return[v>=SUN,clamp(v/SUN,0,1),v]}
 case'shade':{const v=lit(F,c.x,c.y,M.pl);return[v<=DIM,clamp((1-v)/(1-DIM),0,1),v]}
 case'reach':{let d=9;for(const b of T.br)if(!b.dead){const P=G.get(b.i).P;d=Math.min(d,Math.hypot(P[N*2-2]-c.x,P[N*2-1]-c.y))}return[d<=NEAR,clamp(1-(d-NEAR)/.35,0,1),d]}
 case'clear':{let d=9;for(const b of T.br)d=Math.min(d,segD(c.x,c.y,G.get(b.i).P));return[d>=ROOMY,clamp(d/ROOMY,0,1),d]}
 case'level':{const v=lean(T,G);return[Math.abs(v)<=TILT,clamp(1-(Math.abs(v)-TILT)/.15,0,1),v]}
 case'firm':{let n=0;for(const b of T.br)if(G.get(b.i).st>1)n++;return[n===0,1/(1+n),n]}
 case'keep':case'off':{const x=T.th.find(x=>x.i===c.th);if(c.w==='off')return[!x,x?0:1,0];if(!x)return[false,0,0];const q=GUEST[x.k].at;if(!q)return[true,1,0];const[u,v]=at(G.get(x.b),x.t),l=lit(F,u,v+(q==='sun'?-.03:.055),M.pl);return q==='sun'?[l>=SUN,clamp(l/SUN,0,1),l]:[l<=DIM,clamp((1-l)/(1-DIM),0,1),l]}
 }return[true,1,0]})};
/* where a branch can be cut: at its foot, or just past one of its buds */
const cutsOf=b=>b.dead?[.05]:[.06,...b.bd.map(d=>d[0]+.06).filter(t=>t<.95)];
const bendy=b=>!b.dead&&(b.y>0||!!WOOD[b.w].bend)&&b.g>.4;
const copy=T=>({id:T.id,br:T.br.map(b=>({...b,lf:b.lf.slice(),bd:b.bd.map(d=>d.slice())})),th:T.th.map(x=>({...x}))});
const under=(T,i,t)=>{const s=new Set(),r=[];for(const b of T.br)if(b.p===i&&b.t>t||s.has(b.p)){s.add(b.i);r.push(b)}return r};
/* keep a new shoot inside the picture */
const fit=(T,b,pl)=>{const g=b.g;b.g=1;for(let k=0;k<9;k++){const P=lay(T,pl).get(b.i).P,x=P[N*2-2],y=P[N*2-1];if(x>.035&&x<.965&&y>.035&&y<.8)break;b.L*=.86}b.g=g;if(b.L<.1)b.bd=b.bd.slice(-1);return b};
/* where the strength of a cut goes: the bud just below it, or the nearest sleeping one */
const heir=(T,b,ci,pl)=>{if(PLACE[pl].cold||b.dead)return null;if(ci>0){const d=b.bd[ci-1];return{p:b.i,t:d[0],s:d[1],k:1}}
 if(b.p>=0){const q=find(T,b.p);let m=null,D=9;for(const d of q.bd){const u=Math.abs(d[0]-b.t);if(u<D&&!T.br.some(z=>z.p===q.i&&z!==b&&Math.abs(z.t-d[0])<.05)){D=u;m=d}}return m?{p:q.i,t:m[0],s:Math.abs(m[0]-b.t)<.03?-m[1]:m[1],k:.6}:null}
 let m=-1,D=.3;const y=eyeOf(pl,b.eye).y;for(let i=0;i<EYES.length;i++){if(i===b.eye||T.br.some(z=>z.p<0&&z.eye===i))continue;const u=Math.abs(eyeOf(pl,i).y-y)+(EYES[i][0]===EYES[b.eye][0]?0:.04);if(u<D){D=u;m=i}}return m<0?null:{p:-1,eye:m,k:.6}};
const sprout=(T,h,M,w,pl)=>{const re=WOOD[w].re,L=clamp((.09+M*1.25)*h.k*re,.08,.33);let a;if(h.p<0)a=eyeOf(pl,h.eye).a;else{const q=find(T,h.p);const dn=PLACE[pl].root?-UP:UP;a=q.a+q.c*h.t+h.s*.85;const z=Math.atan2(Math.sin(dn-a),Math.cos(dn-a));a+=z*.28}return fit(T,twig(T,{p:h.p,eye:h.p<0?h.eye:-1,t:h.p<0?0:h.t,a,L,th:.22+L*.5,y:2,w,g:1,c:(hash(T.id*5)-.5)*.5}),pl)};
/* one cut. Changes T; tells what fell */
const cut=(T,b,ci,clean,pl)=>{const ts=cutsOf(b),t=ts[ci],G=lay(T,pl),h=heir(T,b,ci,pl),gone=under(T,b.i,t),out={b:{...b,lf:b.lf.slice()},t,gone:gone.map(z=>({...z})),G,th:[],h,born:[],m:0};
 const ids=new Set(gone.map(z=>z.i));if(ci===0)ids.add(b.i);for(const x of T.th)if(ids.has(x.b)||x.b===b.i&&x.t>t)out.th.push(x);T.th=T.th.filter(x=>!out.th.includes(x));
 const W=G.get(b.i).m,low=b.L*(.12+Math.abs(WOOD[b.w].dens)*.28)*t;out.m=Math.max(.01,ci?W-low:W);T.br=T.br.filter(z=>!ids.has(z.i));
 if(h&&h.p<0)h.w=b.w;const w=b.w;
 if(ci>0){b.L*=t;b.c*=t;b.b*=t;b.lf=b.lf.filter(s=>s<t).map(s=>s/t);b.bd=b.bd.slice(0,ci).map(([s,d])=>[s/t,d]);if(h)h.t=b.bd[ci-1][0];b.stub=1;b.nk=0;for(const z of T.br)if(z.p===b.i)z.t/=t;for(const x of T.th)if(x.b===b.i)x.t/=t;if(h&&T.br.some(z=>z.p===b.i&&Math.abs(z.t-h.t)<.04))h.s=-h.s}
 if(h)out.born.push(sprout(T,h,out.m,w,pl));
 if(!clean&&h){const q=h.p<0?out.born[0]:find(T,h.p);if(q)out.born.push(fit(T,twig(T,{p:q.i,t:.55,a:PLACE[pl].root?-UP:UP+(hash(T.id)-.5)*.5,L:.13,th:.2,y:2,w,g:1}),pl))}
 for(const x of T.th){const Q=GUEST[x.k];if(Q.eats)x.fed=1;if(Q.hop){let m=null;for(const z of T.br)if(!z.dead&&(!m||z.L>m.L))m=z;if(m&&m.i!==x.b){out.hop=x.i;x.b=m.i;x.t=.6}}}
 return out};
/* every sensible move: [branch id, kind, number] */
const moves=(T,pl)=>{const r=[];for(const b of T.br){const c=cutsOf(b);for(let i=0;i<c.length;i++)r.push([b.i,'cut',i]);if(bendy(b))for(const k of b.y>0?[-2,-1,0,1,2]:[-2,0,2])if(k!==b.b&&Math.abs(b.b-Math.round(b.b))<.01)r.push([b.i,'bend',k]);if(b.sn)r.push([b.i,'shake',0])}return r};
const act=(T,m,pl)=>{const b=find(T,m[0]);if(!b)return null;if(m[1]==='cut')return cut(T,b,m[2],true,pl);if(m[1]==='bend')b.b=m[2];else b.sn=0;return{}};
const rate=s=>{let v=0;for(const x of s)v+=x[0]?1:x[1]*.6;return v};
/* looks for few cuts that please everybody. Gives the moves, or null */
let WORK=0;const solveG=function*(M,deep=4,wide=6){let L=[{T:copy(M.T),way:[],c:0,v:0}];const s0=stand(M,M.T);if(s0.every(x=>x[0]))return[];for(let d=0;d<deep;d++){const nx=[];let z=0;for(const q of L)for(const m of moves(q.T,M.pl)){if(++z%12===0){WORK++;yield}const T=copy(q.T);act(T,m,M.pl);const s=stand(M,T),c=q.c+(m[1]==='cut'&&!find(q.T,m[0]).dead?1:0);if(s.every(x=>x[0]))nx.push({T,way:[...q.way,m],c,v:1e3-c});else nx.push({T,way:[...q.way,m],c,v:rate(s)-c*.12})}
  nx.sort((a,b)=>b.v-a.v);if(nx[0]&&nx[0].v>500)return nx[0].way;const out=[],seen=new Set();for(const n of nx){const k=n.v.toFixed(3);if(seen.has(k))continue;seen.add(k);out.push(n);if(out.length>=wide)break}L=out}return null};
const run=g=>{let r;do r=g.next();while(!r.done);return r.value},solve=(M,d,w)=>run(solveG(M,d,w));
const cutsIn=(M,way)=>{const T=copy(M.T);let n=0;for(const m of way){const b=find(T,m[0]);if(m[1]==='cut'&&b&&!b.dead)n++;act(T,m,M.pl)}return n};

/* ---------- a night's growing, and what people want in the morning */
const firstTree=(pl,mw)=>{const T={id:0,br:[],th:[]},P=PLACE[pl],r=rng(pl*977+11);for(const i of[0,1,2,3,5,6]){if(r()<.12)continue;const e=eyeOf(pl,i),b=fit(T,twig(T,{eye:i,a:e.a+(r()-.5)*.3,L:.26+r()*.13,th:.6+r()*.35,w:mw>=0?mw:P.wood[Math.floor(r()*P.wood.length)],c:(r()-.5)*.6}),pl);if(r()<.7&&b.bd[0]){fit(T,twig(T,{p:b.i,t:b.bd[0][0],a:b.a+b.bd[0][1]*.8,L:.13+r()*.1,th:.45,w:b.w}),pl);b.bd.shift()}}return T};
/* a shoot that reaches over (or into) a given place */
const growTo=(T,pl,r,x,y,w)=>{let best=null,D=9;for(let k=0;k<14;k++){const i=Math.floor(r()*EYES.length);if(T.br.some(b=>b.p<0&&b.eye===i))continue;const e=eyeOf(pl,i);if((x<.5)!==(EYES[i][0]<0)||e.y>y-.02)continue;const a=Math.atan2(y-e.y,x-e.x)-(r()*.3)*(x<.5?-1:1),L=clamp(Math.hypot(y-e.y,x-e.x)*(.85+r()*.3),.14,.42),d=Math.abs(e.y-y);if(d<D){D=d;best={eye:i,a,L}}}
 if(best)return fit(T,twig(T,{...best,th:.35+r()*.35,y:2,w,c:(r()-.5)*.3}),pl);
 const B=T.br.filter(b=>b.bd.length&&!b.dead&&b.L>.16),G=lay(T,pl);let m=null;D=9;for(const b of B)for(const d of b.bd){if(T.br.some(z=>z.p===b.i&&Math.abs(z.t-d[0])<.05))continue;const[u,v]=at(G.get(b.i),d[0]),q=Math.hypot(u-x,v-y);if(v<y-.03&&q<D){D=q;m={p:b.i,t:d[0],a:Math.atan2(y-v,x-u),L:clamp(q,.12,.3)}}}return m?fit(T,twig(T,{...m,th:.3+r()*.2,y:2,w}),pl):null};
const night=(T,pl,r,mw)=>{const P=PLACE[pl];for(const b of T.br){b.c=clamp(b.c+b.b*.34,-1.2,1.2);b.b=0;b.y=Math.max(0,b.y-1);b.th=Math.min(1,b.th+.14);b.nk=0;b.g=1;b.sn=0;if(!b.dead){if(b.L<.36&&r()<.6){b.L*=1.08;fit(T,b,pl)}while(b.lf.length<3&&b.L>.1)b.lf.push(clamp((b.lf[b.lf.length-1]||.2)+.27,.3,.98));if(b.stub&&r()<.6&&!T.br.some(z=>z.p===b.i&&z.t>.8)){b.stub=0;b.L*=1.25;fit(T,b,pl);b.bd=[]}if(!b.bd.length&&b.L>.13){const s=r()<.5?-1:1;b.bd=[[.46,s],[.76,-s]]}}}
 T.br=T.br.filter(b=>!(b.dead&&r()<.7));const ids=new Set(T.br.map(b=>b.i));let n;do{n=T.br.length;T.br=T.br.filter(b=>b.p<0||ids.has(b.p));ids.clear();for(const b of T.br)ids.add(b.i)}while(T.br.length<n);T.br.sort((a,b)=>a.i-b.i);
 let deep=b=>b.p<0?0:1+deep(find(T,b.p));T.br=T.br.filter(b=>deep(b)<4||0);const ok=new Set(T.br.map(b=>b.i));T.br=T.br.filter(b=>b.p<0||ok.has(b.p));
 while(T.br.length>13){let m=null;for(const b of T.br)if(!T.br.some(z=>z.p===b.i)&&(!m||b.L<m.L))m=b;T.br=T.br.filter(b=>b!==m)}
 T.th=[];if(P.cold)for(const b of T.br)b.sn=r()<.62&&!WOOD[b.w].green?1:0;return T};
const woodAt=(pl,r,mw)=>mw>=0?mw:PLACE[pl].wood[Math.floor(r()*PLACE[pl].wood.length)];
/* what sort of morning it is, by its number in the place */
const kindOf=(pl,n)=>pl===LAST&&n===3?'last':pl<SEED&&n===PLACE[pl].days-1?'fest':n>0&&(PLACE[pl].wind&&n%2===0||n===3||pl===SEED&&n%5===4)?'storm':'day';
const hands={/* the first two mornings are made by hand */
 0:()=>{const T={id:0,br:[],th:[]};twig(T,{eye:0,a:-2.75,L:.37,th:.9,c:-.1,lf:[.7,.97]});twig(T,{eye:1,a:-.5,L:.38,th:.9,c:.3,lf:[.74,.98]});twig(T,{eye:4,a:3.02,L:.36,th:.8,c:.1,lf:[.72,1]});twig(T,{eye:6,a:2.95,L:.24,th:.4,dead:1,lf:[.3,.55,.85]});twig(T,{eye:5,a:-.3,L:.27,th:.5,lf:[.3,.5,.75]});twig(T,{eye:7,a:-.12,L:.22,th:.5,lf:[.95]});return[T,[[1,'sun'],[2,'sun']]]}};
/* found in small steps, so that a phone never has to stop for it */
const morningG=function*(B,pl,tries=90){const P=PLACE[pl],n=B.days[pl],mw=pl===SEED?(B.mine?B.mine.w[(n+1)%2]:0):-1,base=B.tree[pl]||firstTree(pl,mw),kind=kindOf(pl,n);
 const mk=(T,cast,r)=>({pl,n,kind,T,cast,par:0,cuts:0,wood:WOOD.map(()=>0),graft:0,torn:0,t:0,cl:0,s:Math.floor(r()*1e6)});
 const home=(h,w)=>({h,w,x:P.homes[h][0],y:P.homes[h][1]-(w==='clear'?.045:.06)});
 if(pl===0&&n===0&&!B.tree[0]){const[T,c]=hands[0](),M=mk(T,c.map(([h,w])=>home(h,w)),rng(1));const w=(yield*solveG(M))||[];M.par=Math.max(1,cutsIn(M,w));return M}
 const hard=clamp((n+(P.at||0)/5)/8,0,1),W0=WORK,lo=n===0&&pl<2?1:hard>.35?2:1,hi=lo+1+(hard>.5?1:0);let best=null;
 for(let k=0;k<tries;k++){if(WORK-W0>1100)break;const r=rng(B.seed+pl*7919+n*131+k*17),T=night(copy(base),pl,r,mw),cast=[],H=P.homes.map((_,i)=>i).sort((a,b)=>hash(a*31+n*7+k+B.seed)-hash(b*31+n*7+k+B.seed)),num=Math.min(H.length,n===0?2:kind==='day'?3:2);
  for(let i=0;i<num;i++){const h=H[i],q=P.homes[h][2];let w=q[r()<.62?0:1];cast.push(home(h,w))}
  /* growing where it does harm */
  const want=9+Math.floor(r()*3);for(const c of cast){if(T.br.length>13)break;if(c.w==='sun')growTo(T,pl,r,c.x+(r()-.5)*.05,c.y-.16-r()*.12,woodAt(pl,r,mw));else if(c.w==='clear')growTo(T,pl,r,c.x,c.y,woodAt(pl,r,mw))}
  while(T.br.length<want){const x=r()<.58?.6+r()*.36:.05+r()*.35;if(!growTo(T,pl,r,x,.12+r()*.42,woodAt(pl,r,mw)))break}
  if(P.cold)for(const b of T.br)if(b.y===2)b.sn=r()<.7&&!WOOD[b.w].green?1:0;
  if(r()<.4&&T.br.length<13&&!P.root){const f=EYES.map((_,i)=>i).filter(i=>!T.br.some(b=>b.p<0&&b.eye===i));if(f.length){const i=f[Math.floor(r()*f.length)];fit(T,twig(T,{eye:i,a:eyeOf(pl,i).a,L:.16+r()*.1,th:.35,dead:1,w:woodAt(pl,r,mw)}),pl)}}
  if(n>0&&kind!=='last'||pl===SEED){const g=P.guests[(n+P.guests.length-1+(pl===SEED?n>>1:0))%P.guests.length],c=T.br.filter(b=>!b.dead&&b.L>.15);if(c.length&&(kind==='day'||r()<.5)){const b=c[Math.floor(r()*c.length)],x={i:1,k:g,b:b.i,t:.55+r()*.3};T.th.push(x);cast.push({g,th:1,w:GUEST[g].keep?'keep':'off'})}}
  const M=mk(T,cast,r);if(kind==='storm'||kind==='last')cast.push({w:'firm',x:.5,y:.7});
  /* a reach is set where some shoot could really get to */
  const reach=kind==='fest'?3:kind==='last'?2:n>0&&r()<(P.cold?.0:.45)?1:0,far=copy(T);for(let i=0;i<reach;i++){for(let z=0;z<24;z++){const Q=copy(far),mv=moves(Q,pl).filter(m=>m[1]==='bend'||m[1]==='cut'&&r()<.5);if(!mv.length)break;const m=mv[Math.floor(r()*mv.length)],o=act(Q,m,pl);let b=o&&o.born&&o.born[0]||find(Q,m[0]);if(!b||b.dead)continue;if(o.born&&o.born[0]&&bendy(b)&&r()<.7)b.b=[-2,-1,1,2][Math.floor(r()*4)];const g=lay(Q,pl).get(b.i).P,x=g[N*2-2],y=g[N*2-1];if(x<.1||x>.9||y<.09||y>.52||Math.abs(x-TX(y))<HW+.06||cast.some(c=>c.w==='reach'&&Math.hypot(c.x-x,c.y-y)<.17))continue;if(kind==='last'&&x<.6)continue;cast.push({w:'reach',x,y,n:i});Object.assign(far,copy(Q));break}}
  const s=stand(M),bad=s.filter(x=>!x[0]).length,easy=(k>24||WORK-W0>600)&&!best;if(bad<(n===0||easy?1:Math.min(cast.length,2)))continue;if(n>0&&!easy&&!cast.some(c=>c.w==='shade'||c.w==='reach'||c.w==='keep'))continue;const w=yield*solveG(M,easy?3:hi+1,easy?3:4);if(!w)continue;const c=cutsIn(M,w),fitS=(c>=lo&&c<=hi?0:Math.abs(c-(c<lo?lo:hi)))+(kind==='fest'&&cast.filter(c=>c.w==='reach').length<2?1:0)+(w.length<2&&n>0?.5:0);if(!best||fitS<best.f)best={f:fitS,M,c};M.par=Math.max(1,c);if(best.f===0||k>16&&best.f<1.6||k>26||WORK-W0>800)break}
 if(best)return best.M;
 /* nothing neat was found: take two people who are really unhappy with the tree as it is */
 const r=rng(B.seed+n),T=night(copy(base),pl,r,mw);growTo(T,pl,r,P.homes[1][0],.5,woodAt(pl,r,mw));growTo(T,pl,r,P.homes[0][0],P.homes[0][1]-.05,woodAt(pl,r,mw));const all=P.homes.flatMap((h,i)=>['sun','clear','shade'].map(w=>home(i,w))).filter((c,i,a)=>P.homes[c.h][2].includes(c.w)),M=mk(T,all,r),s=stand(M),L=all.filter((_,i)=>!s[i][0]);M.cast=L.filter((c,i)=>L.findIndex(d=>d.h===c.h)===i).slice(0,2);if(!M.cast.length)M.cast=[home(0,P.homes[0][2][0])];M.par=2;return M};
const morning=(B,pl)=>run(morningG(B,pl));
/* the end of a morning */
const good=(M,s=stand(M))=>s.every(x=>x[0]);
/* nobody has to stay: after a while, or on a bare trunk, the bell can always be rung */
const half=(M,s=stand(M))=>s.filter(x=>x[0]).length>=(M.t>75||M.cuts>M.par+3||!M.T.br.length?0:Math.max(1,M.cast.length-1));
const total=B=>B.days.slice(0,SEED).reduce((a,b)=>a+b,0);
const isUp=(B,p)=>p===SEED?!!B.end&&!!B.mine:total(B)>=PLACE[p].at;
const freshBook=()=>({v:1,seed:Math.floor(Math.random()*1e6)+1,days:PLACE.map(()=>0),stars:PLACE.map(()=>[]),tree:PLACE.map(()=>null),wood:WOOD.map(()=>0),have:[0],made:[],met:[],seen:{},cur:null,mine:null,end:0,saw:0,mute:0,pick:0,nuts:0});
const close=(B,M)=>{const s=stand(M),all=s.every(x=>x[0]),st=all?(M.cuts<=M.par?3:2):1,p=M.pl,r={st,all,wood:M.wood.slice(),place:0,gifts:[],end:0,open:[]},up=PLACE.map((_,i)=>isUp(B,i));
 if(!all&&M.cast.some(c=>c.w==='firm')){const G=lay(M.T,p);for(const b of M.T.br.filter(b=>G.get(b.i)&&G.get(b.i).st>1))if(find(M.T,b.i))cut(M.T,b,0,true,p)}
 B.days[p]++;if(p<SEED)B.stars[p].push(st);B.nuts+=st;M.wood.forEach((n,i)=>B.wood[i]+=n);const T=copy(M.T);const tie=has(B,'tie');for(const b of T.br){b.g=1;b.nk=0;if(tie&&b.y===1&&!b.tied){b.y=2;b.tied=1}}T.th=[];B.tree[p]=T;
 for(const c of M.cast)if(c.g>=0&&!B.met.includes(c.g))B.met.push(c.g);
 if(p<SEED&&B.days[p]===PLACE[p].days){r.place=1;for(const g of[PLACE[p].gift,PLACE[p].also])if(g!==undefined&&!B.have.includes(g)){B.have.push(g);r.gifts.push(g)}}
 PLACE.forEach((_,i)=>{if(!up[i]&&isUp(B,i))r.open.push(i)});if(p===LAST&&B.days[p]===PLACE[p].days){B.end=1;r.end=1}B.cur=null;return r};
/* the workshop: what things are made of [wood, how many], and what a few of them do for you */
const MAKE=[{n:[[0,3]],does:'saw'},{n:[[0,4]]},{n:[[5,3]]},{n:[[5,2],[0,3]],does:'gold'},{n:[[3,3]]},{n:[[3,2],[5,2]]},{n:[[0,3],[3,2]],does:'tie'},{n:[[4,3]]},{n:[[4,3],[0,2]]},{n:[[6,3]]},{n:[[6,2],[7,1]]},{n:[[7,2],[4,2]]},{n:[[1,3]]},{n:[[1,2],[8,1]]},{n:[[8,2],[5,2]]},{n:[[2,1],[3,2],[6,2]]}];
const canMake=(B,i)=>!B.made.includes(i)&&MAKE[i].n.every(([w,n])=>B.wood[w]>=n);
const make=(B,i)=>{if(!canMake(B,i))return false;for(const[w,n]of MAKE[i].n)B.wood[w]-=n;B.made.push(i);return true};
const has=(B,d)=>B.made.some(i=>MAKE[i].does===d);
const sawTime=(B,b,ci)=>(.55+b.th*.75*(1-.3*(cutsOf(b)[ci]||0)))*WOOD[b.w].hard*(has(B,'saw')?.68:1);
const goldAt=B=>has(B,'gold')?.68:.78;
/* reads a save, whatever state it is in */
const num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const goodTree=T=>{if(!T||!Array.isArray(T.br)||!Array.isArray(T.th)||T.br.length>40||typeof T.id!=='number')return null;const ids=new Set();for(const b of T.br){if(!b||typeof b.i!=='number'||!(b.p===-1||ids.has(b.p))||!Array.isArray(b.lf)||!Array.isArray(b.bd)||!WOOD[b.w]||b.p===-1&&!EYES[b.eye])return null;for(const k of['t','a','c','b','L','th','y','g'])if(typeof b[k]!=='number'||!isFinite(b[k]))return null;if(b.bd.some(d=>!Array.isArray(d)||d.length!==2)||b.lf.some(x=>typeof x!=='number'))return null;ids.add(b.i)}if(T.th.some(x=>!x||!GUEST[x.k]||!ids.has(x.b)||typeof x.t!=='number'))return null;return T};
const goodDay=M=>{if(!M||!PLACE[M.pl]||!goodTree(M.T)||!Array.isArray(M.cast)||!M.cast.length||!Array.isArray(M.wood)||M.wood.length!==WOOD.length||M.wood.some(x=>typeof x!=='number'))return null;for(const k of['n','par','cuts','graft','torn','t','s'])if(typeof M[k]!=='number')return null;for(const c of M.cast)if(!c||!/^(sun|shade|reach|clear|level|firm|keep|off)$/.test(c.w)||c.h>=0&&!PLACE[M.pl].homes[c.h]||c.g>=0&&!GUEST[c.g]||!/keep|off/.test(c.w)&&(typeof c.x!=='number'||typeof c.y!=='number'))return null;return M};
const goodStep=s=>{try{const[t,c,w,n,g]=JSON.parse(s);return!!goodTree(t)&&[c,n,g].every(x=>typeof x==='number')&&Array.isArray(w)&&w.length===WOOD.length&&w.every(x=>typeof x==='number')}catch(e){return false}};
const mend=o=>{const B=freshBook();if(!o||typeof o!=='object'||o.v!==1)return B;const arr=(a,ok,n)=>Array.isArray(a)?[...new Set(a.filter(ok))].slice(0,n):[];
 B.seed=Math.floor(num(o.seed,1,1e7,B.seed));if(Array.isArray(o.days))B.days=PLACE.map((p,i)=>Math.floor(num(o.days[i],0,p.days,0)));if(Array.isArray(o.stars))B.stars=PLACE.map((p,i)=>Array.isArray(o.stars[i])?o.stars[i].filter(x=>x>=1&&x<=3).slice(0,p.days):[]);if(Array.isArray(o.tree))B.tree=PLACE.map((_,i)=>goodTree(o.tree[i]));if(Array.isArray(o.wood))B.wood=WOOD.map((_,i)=>Math.floor(num(o.wood[i],0,9999,0)));
 const w=x=>Number.isInteger(x)&&!!WOOD[x];B.have=arr(o.have,w,9);if(!B.have.includes(0))B.have.unshift(0);PLACE.forEach((p,i)=>{if(i<SEED&&B.days[i]>=p.days)for(const g of[p.gift,p.also])if(g!==undefined&&!B.have.includes(g))B.have.push(g)});B.made=arr(o.made,x=>Number.isInteger(x)&&!!MAKE[x],99);B.met=arr(o.met,x=>Number.isInteger(x)&&!!GUEST[x],99);B.nuts=Math.floor(num(o.nuts,0,1e6,0));B.pick=w(o.pick)?o.pick:0;B.end=B.days[LAST]>=PLACE[LAST].days?1:0;B.saw=o.saw?1:0;B.mute=o.mute?1:0;if(o.mine&&Array.isArray(o.mine.w)&&o.mine.w.length===2&&o.mine.w.every(w))B.mine={w:o.mine.w.slice()};if(o.seen&&typeof o.seen==='object'&&!Array.isArray(o.seen))for(const k in o.seen)if(typeof o.seen[k]==='number')B.seen[k]=o.seen[k];
 const c=goodDay(o.cur);if(c&&(c.pl===SEED?B.mine:isUp(B,c.pl))&&c.n===B.days[c.pl]){B.cur=c;for(const b of c.T.br)if(WOOD[b.w].green)b.sn=0;c.h=(Array.isArray(c.h)?c.h:[]).filter(goodStep).slice(-24)}return B};
/* END SIM */

/* ---------- words. For jokes, names and prices: the game is understood without them */
/* people: name, look [skin, clothes, hair, hair shape, hat], then what they say for each wish, then thanks */
const WHO=[[
 {n:'Tamsin Crook',k:[0,4,5,1,1],shade:'My owl works nights. He would like the sun put away, please.',clear:'There is a branch in my bedroom. It has started leaving its shoes out.',ok:'He is asleep. You can tell by the frown.'},
 {n:'Mrs. Oddy',k:[1,2,1,2,2],sun:'My kitchen is so dark I have been buttering the cat.',clear:'A branch came in through the window and will not try the soup.',ok:'Oh! That is what colour the walls are.'},
 {n:'Bean Pell',k:[2,1,3,0,3],sun:'My beans have never seen the sun. They ask about it.',clear:'The branch is leaning on the beans. The beans are being polite.',ok:'Look at them. Insufferable already.'},
 {n:'Wick',k:[0,3,4,3,0],shade:'I make candles. It is sunny. You can see my problem.',sun:'I sold every candle. Now I can’t find the door.',ok:'Everything is standing up straight again. Even me.'}],[
 {n:'Miss Vellum',k:[1,5,5,2,4],shade:'It is dripping on the library. The sea stories don’t mind. The rest do.',clear:'A root is reading over my shoulder. It turns pages too soon.',ok:'Dry as a dictionary. Lovely.'},
 {n:'Dr. Mould',k:[0,6,4,0,1],sun:'My mushrooms want rain. They never say it. They just go limp at me.',clear:'There is a root in bed three. It is not on my list.',ok:'They have perked up. That one winked.'},
 {n:'Uncle Socket',k:[2,3,4,4,5],shade:'It has rained on my nap since Tuesday. I am mostly soup.',sun:'My pond is down to one frog and he is sitting on the wet bit.',ok:'Mm? Oh. Yes. Best rain I ever slept through.'},
 {n:'Ferdy Marsh',k:[1,1,2,3,3],sun:'I am teaching frogs to swim. It would help to have some water.',clear:'The root goes right through the diving board.',ok:'Lesson one: splash. Everybody passed.'}],[
 {n:'Nan Tuppeny',k:[1,2,4,2,2],sun:'These sheets have been wet for a month. They are growing cress.',clear:'That branch is wearing my best sheet, and it suits it, and I am cross.',ok:'Dry! And they smell of up.'},
 {n:'Baby Moss',k:[0,1,3,4,0],shade:'(Baby Moss is not asleep. Baby Moss would like the light off.)',clear:'(Baby Moss has hold of a branch and is winning.)',ok:'(Baby Moss is asleep. Everybody whisper.)'},
 {n:'Mr. Lodge',k:[2,5,5,0,1],level:'The tree is lopsided. My soup is all at one end and I am at the other.',shade:'Ice cream. In the sun. I am only one man.',ok:'Level! I can sit down on both sides of myself.'},
 {n:'Postie Quill',k:[0,4,1,1,6],sun:'I can’t read the addresses. I have been giving letters to whoever looks sad.',clear:'A branch has grown through the letter box. It took the parcels.',ok:'Oh dear. I have made some terrible mistakes. Wonderful day.'}],[
 {n:'Captain Brisk',k:[1,4,4,3,6],clear:'There is a branch across my lookout. I have reported it as land.',sun:'My sundial says nothing at all. It is sulking.',ok:'Clear to the edge of the world. Still nothing there. Marvellous.'},
 {n:'Hattie Gale',k:[2,2,5,2,3],shade:'I make straw hats and they are fading into straw.',clear:'The branch keeps taking my hats. It only likes the nice ones.',ok:'Hold on to that. No, that. Too late. Never mind.'},
 {n:'Professor Vane',k:[0,5,4,1,4],sun:'My barometer runs on sunshine and says "ask again later".',shade:'My weather is melting. I keep it in the pantry.',ok:'I predict this. I predicted this just now.'},
 {n:'Old Nettie',k:[1,6,4,2,0],level:'Everything in my house rolls to one side. I eat over there now.',clear:'That branch knocks at the window all night and never comes in.',ok:'The marbles have stopped. I shall miss them.'}],[
 {n:'Humphrey',k:[0,3,4,3,5],shade:'I have been a snowman’s friend for nine years. Keep the sun off him.',clear:'A branch is holding my door shut. It means well. I am outside.',ok:'He says thank you. He says it very slowly.'},
 {n:'Lumi',k:[2,1,5,1,3],sun:'I would like to feel my nose again. Just the front of it.',clear:'I can’t skate through a branch. I have checked. Twice.',ok:'There it is! Hello, nose.'},
 {n:'The Icicle Tuner',k:[1,5,1,0,1],shade:'My icicles are going flat. That is what they do in the sun: B flat.',sun:'I have too many icicles and only two ears.',ok:'Listen to that. Middle sea.'},
 {n:'Granny Woolf',k:[0,2,4,2,0],sun:'The sheep are frozen to their knitting.',clear:'The branch has unravelled a whole sheep.',ok:'All thawed. One has finished a sleeve.'}],[
 {n:'Nia Farr',k:[2,4,5,1,0],sun:'The moon is out and I am looking at a leaf. It is a nice leaf.',clear:'There is a branch in my telescope. I named it before I noticed.',ok:'There she is. I forgot how round.'},
 {n:'Moth Baker',k:[1,3,2,0,2],shade:'I bake for moths. If they see the moon they leave without paying.',clear:'The branch is eating the buns. Slowly, but it is.',ok:'Full house. They have eaten the curtains.'},
 {n:'Lull',k:[0,6,3,4,5],shade:'I am the last one awake. If it were darker I wouldn’t know that.',sun:'I walk in my sleep. A bit of moon would help with the stairs.',ok:'Good night. Good night. Good n'}],[
 {n:'The Mayor',k:[1,2,4,3,4],clear:'I can see all my people from here, if a branch would kindly sit down.',sun:'My gold chain does not work in the dark.',ok:'I see everybody. Somebody is waving. It is me, in the window.'},
 {n:'Ida Penn',k:[2,5,1,1,0],sun:'I write down which way the tree grows. Always the same way. I need light for this page.',shade:'The page is too bright to read, and it is getting interesting.',ok:'East again. It is always, always east.'},
 {n:'Bell',k:[0,1,5,0,3],shade:'I ring the bell at noon. It is always noon up here. My arms.',level:'The bell rings by itself when the tree leans. People have had nine lunches.',ok:'One o’clock! I have never met it before.'}],[
 {n:'You, upstairs',k:[0,2,2,1,0],sun:'A little sun on the desk?',shade:'A little shade on the bed?',ok:'Perfect.'},{n:'A new neighbour',k:[1,4,5,2,3],shade:'I came for the quiet, and the dark.',sun:'Is this the sunny side? I was promised.',ok:'I am telling everybody.'},{n:'Somebody’s cousin',k:[2,3,3,0,1],sun:'I only came for lunch, in spring.',level:'My lunch is sliding.',ok:'I might stay for supper.'},{n:'The cat',k:[0,5,5,4,0],clear:'(The cat is looking at the branch. The branch should go.)',shade:'(The cat has had enough sun. The cat has had all of it.)',ok:'(The cat does not say thank you. The cat blinks.)'}]];
const PLACE_=[['The Kitchen Fork','Where the tree first thought: both'],['Underfoot','It rains up there. It drips down here'],['Blossom Street','Pink. Loud with bees'],['The Windy Side','Hold your hat. Hold his too'],['The Sleeping Side','This side sleeps until spring'],['The Owl Side','The moon goes up and down the street'],['The Crown','You can see the edge of things'],['Your seedling','All yours']];
const WOOD_=[['Maple','Grows, sits, is maple'],['Willow','Bends at any age, and hangs its head'],['Oak','Holds anything. In no hurry'],['Cherry','Lets half the light through, in pink'],['Ash','Cut it and it comes back twice as keen'],['Walnut','Very dark shade'],['Birch','Hardly any shade at all'],['Pine','Stays green in the snow'],['Moonwood','Shines on what is under it']];
const GUEST_=[['A wren','Sitting on four eggs and one marble'],['The caterpillar band','They eat what they play'],['A swing','Somebody small is on it'],['A sloth','Has been arriving since March'],['Mistletoe','Was not invited. Brought friends'],['The Bat family','They hang here for the dark'],['Bees','Busy. Ask any of them'],['A lizard','Is charging'],['Ivy','Holds on to everything. Even grudges'],['A squirrel','Has forgotten where. Has not forgotten what'],['A woodpecker','Looking for the way in'],['A moon moth','Brings its own light']];
const GSAY=['Mind the nest. She has names for all of them.','That is a brass band, eating. Off it goes, please.','Leave the swing. It is not her turn to stop.','The sloth stays. Nobody has the heart to tell him it is the wrong tree.','Mistletoe. Take it off before people start kissing.','The bats would like that spot kept dark.','Leave the bees where they are. They took a vote.','The lizard needs sun. He is on two percent.','Ivy. It has got hold of that branch and is telling it things.','That squirrel lives on the longest branch. Whichever it is.','That woodpecker makes the wood weak. He says it was like that.','A moth with its own lamp. Do keep it.'];
const SAYREACH=['Could a branch come just to here? It is for the bridge.','If a tip came to this ring, we could hang the lantern.','A kite is stuck in nothing at all. A branch would help.'];
const SAYFIRM='Wind tonight. Anything that shakes now will come down later.';
/* what the workshop makes */
const MAKE_=[['A better saw handle','The saw goes quicker'],['A stair for Mrs. Oddy','It goes up. It also goes down, at no extra charge'],['A shelf for sea stories','Slightly damp'],['A pencil line','The good moment to let go lasts longer'],['A cradle','Baby Moss has already bitten it'],['A fiddle','Plays the tune the branch used to creak'],['A garden bench','You may sit on it. Shoots stay bendy a day longer'],['Nine hat stands','For the hats that come back'],['A ladder with one step missing','He likes to be surprised'],['Skates for a snowman','He goes very fast, very straight, once'],['A sledge','Seats four, or one Humphrey'],['A cuckoo clock','The cuckoo has a small house inside the small house'],['A basket boat','For the frogs who passed'],['A night light','For somebody who won’t say who'],['A telescope stand','Now the moon stays put'],['A very small bridge','Nobody knows yet where it goes']];
const HMM=['That one was holding everything up.','It creaks. It is thinking.','Good cut.'];
const TEAR=['It tore. It will grow back cross.','Rrrip. Let go a little sooner.'];

/* ---------- drawing: pictures laid in thin pieces of wood */
const mk=(w,h,s=1)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));const q=c.getContext('2d');q.scale(s,s);return[c,q]};
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,tint=(c,k)=>k>0?c.map(v=>v+(255-v)*k):c.map(v=>v*(1+k));
/* veneers: colour, how strong the grain is, how many lines */
const VEN={maple:[[222,184,128],.09,5],honey:[[214,164,100],.11,4],cherry:[[160,80,52],.17,5],walnut:[[88,58,42],.3,6],oak:[[158,116,70],.2,9],ash:[[202,176,134],.16,7],birch:[[236,226,206],.08,5],pine:[[142,88,56],.2,4],willow:[[164,146,84],.14,6],pearl:[[214,224,226],.05,2],holly:[[244,241,230],.04,4],ebony:[[40,38,50],.28,6],pear:[[226,170,142],.1,5],grey:[[142,160,162],.12,5],silver:[[190,200,204],.09,5],umber:[[84,62,52],.2,5],dawn:[[236,180,116],.1,4],moss:[[182,194,146],.1,5],dead:[[134,112,94],.26,7],
 green:[[82,120,66],.16,5],deep:[[42,80,60],.2,5],lime:[[142,164,74],.14,5],red:[[178,62,44],.18,5],blue:[[62,104,128],.18,5],gold:[[226,172,64],.12,5],pink:[[232,160,158],.1,5],ink:[[52,40,44],.25,5],teal:[[76,132,128],.16,5],hill:[[120,134,92],.14,4]};
const TEX={},PAT={},TS=192;
const veneer=k=>{if(TEX[k])return TEX[k];const[c,amp,n]=VEN[k],[cv,q]=mk(TS,TS),d=q.createImageData(TS,TS),sd=[...k].reduce((a,x)=>a*31+x.charCodeAt(0)|0,7),r=rng(sd),ph=[r()*6,r()*6,r()*6,r()*6],row=[];
 for(let i=0;i<TS;i++)row.push(r());const nz=y=>{y=(y%TS+TS)%TS;const i=y|0,u=y-i;return mix(row[i],row[(i+1)%TS],u)};
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const X=x/TS*TAU,w=y+7*Math.sin(X+ph[0]+Math.sin(y/TS*TAU)*1.4)+3*Math.sin(2*X+ph[1]+y/TS*TAU),a=Math.sin(w/TS*TAU*n+ph[2]+1.6*Math.sin(w/TS*TAU*2+ph[3])),v=(a*.5+(nz(w)-.5)*.9+(nz(w*3+40)-.5)*.6+(r()-.5)*.16)*amp,i=(y*TS+x)*4;d.data[i]=c[0]*(1+v);d.data[i+1]=c[1]*(1+v*1.06);d.data[i+2]=c[2]*(1+v*1.12);d.data[i+3]=255}
 q.putImageData(d,0,0);q.strokeStyle=rgb(tint(c,-.35),.35);q.lineWidth=.6;for(let i=0;i<TS*.5;i++){const x=r()*TS,y=r()*TS;q.beginPath();q.moveTo(x,y);q.lineTo(x+3+r()*9,y+.4);q.stroke()}
 return TEX[k]=cv};
/* the wood as paint, its grain turned the way of the piece */
const ven=(q,k,a=0,s=1,x=0,y=0)=>{const p=PAT[k]||(PAT[k]=q.createPattern(veneer(k),'repeat'));p.setTransform(new DOMMatrix().translateSelf(x,y).rotateSelf(a*57.2958).scaleSelf(s*.7,s*.7));return p};
const SEAM='rgba(44,26,18,.78)';
const poly=(q,p)=>{q.beginPath();for(let i=0;i<p.length;i+=2)i?q.lineTo(p[i],p[i+1]):q.moveTo(p[0],p[1]);q.closePath()};
const inlay=(q,k,a=0,w=1.1,x=0,y=0,s=1)=>{q.fillStyle=ven(q,k,a,s,x,y);q.fill();if(w){q.strokeStyle=SEAM;q.lineWidth=w;q.stroke()}};
const PC=new Map(),P2=s=>{let p=PC.get(s);if(!p)PC.set(s,p=new Path2D(s));return p};
const pc=(q,d,k,a=0,w=1.1,s=.6)=>{const p=typeof d==='string'?P2(d):d;q.fillStyle=ven(q,k,a,s);q.fill(p);if(w){q.strokeStyle=SEAM;q.lineWidth=w;q.stroke(p)}};
const oval=(q,x,y,a,b=a,r=0)=>{q.beginPath();q.ellipse(x,y,Math.abs(a),Math.abs(b),r,0,TAU)};
const sand=(q,x0,y0,x1,y1,a=.4)=>{const g=q.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(40,20,10,${a})`);g.addColorStop(1,'rgba(40,20,10,0)');return g};
/* how each sort of leaf is cut: shape, veneers, length, how many to a tuft */
const LEAF=[['leaf',['green','lime','deep','green'],17,9],['thin',['lime','willow','green','lime'],23,8],['lobe',['green','oak','deep','lime'],18,8],['petal',['pink','holly','pink','green'],11,12],['leaf',['lime','gold','green','lime'],13,11],['leaf',['deep','deep','green','deep'],23,8],['round',['lime','gold','lime','green'],10,8],['needle',['deep','teal','deep','green'],19,9],['round',['pearl','holly','pearl','silver'],12,8],['hair',['teal','ash','teal','moss'],20,8],['leaf',['oak','walnut','pine','oak'],14,6]];
const LS=[];/* leaf pictures: [kind][n] */
const leaves=()=>{LEAF.forEach(([sh,vs,L],k)=>{LS[k]=vs.map((v,n)=>{const[c,q]=mk(64,40,2);q.translate(6,20);const l=L*1.75,w=sh==='thin'?l*.13:sh==='round'?l*.42:l*.3;if(sh==='needle'||sh==='hair'){for(let i=-3;i<=3;i++){q.strokeStyle=rgb(tint(VEN[v][0],i%2?.12:-.18));q.lineWidth=sh==='hair'?2:2.4;q.lineCap='round';q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(l*.5,i*(sh==='hair'?1.5:2),l*(1-Math.abs(i)*.09),i*(sh==='hair'?4.6:4));q.stroke()}return c}
   if(sh==='petal'&&n<3){q.translate(15,0);for(let i=0;i<5;i++){q.save();q.rotate(i*TAU/5);q.beginPath();q.moveTo(0,0);q.bezierCurveTo(4,-8,13,-7,12,0);q.bezierCurveTo(13,7,4,8,0,0);inlay(q,v,0,.9,0,0,.5);q.fillStyle=sand(q,0,0,8,0,.4);q.fill();q.restore()}oval(q,0,0,3);inlay(q,'gold',0,.8);return c}
   const half=s=>{q.beginPath();q.moveTo(0,0);if(sh==='lobe'){for(let i=0;i<4;i++){const x=l*(.14+i*.24);q.quadraticCurveTo(x+l*.02,s*w*(1.35-i*.12),x+l*.13,s*w*(.62-i*.08))}q.lineTo(l,0)}else if(sh==='round')q.bezierCurveTo(l*.1,s*w*1.35,l*.95,s*w*1.35,l,0);else q.bezierCurveTo(l*.25,s*w*1.35,l*.68,s*w*1.1,l,0);q.closePath()};
   half(-1);inlay(q,v,-.5,1,0,0,.5);q.fillStyle='rgba(255,244,200,.2)';q.fill();half(1);inlay(q,v,.5,1,0,0,.5);q.fillStyle=sand(q,0,w,l*.3,0,.5);q.fill();q.strokeStyle='rgba(40,26,16,.55)';q.lineWidth=1.1;q.beginPath();q.moveTo(-4,0);q.lineTo(l*.9,0);q.stroke();return c})})};
/* every height has its own woods */
const LOOK=[{sky:'honey',low:'maple',trunk:'walnut',hill:['hill','willow'],ray:[255,240,190],bark:'pine'},{sky:'umber',low:'walnut',trunk:'oak',hill:['walnut','ink'],ray:[150,214,226],bark:'oak'},{sky:'pear',low:'birch',trunk:'cherry',hill:['pink','moss'],ray:[255,246,220],bark:'cherry'},{sky:'grey',low:'silver',trunk:'walnut',hill:['blue','teal'],ray:[250,246,214],bark:'walnut'},{sky:'silver',low:'holly',trunk:'ink',hill:['holly','grey'],ray:[255,238,196],bark:'walnut'},{sky:'ebony',low:'ink',trunk:'pine',hill:['ink','deep'],ray:[214,230,244],bark:'pine'},{sky:'dawn',low:'gold',trunk:'walnut',hill:['pine','hill'],ray:[255,246,206],bark:'pine'},{sky:'moss',low:'birch',trunk:'cherry',hill:['green','lime'],ray:[255,246,206],bark:'cherry'}];
const BRW=['oak','willow','oak','cherry','ash','walnut','birch','pine','pearl'];
/* a stick of wood that gets thinner, through points */
const stick=(q,P,w0,w1,k,line=1.2)=>{const n=P.length/2,L=[],R=[],U=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=P[b*2]-P[a*2],dy=P[b*2+1]-P[a*2+1],d=Math.hypot(dx,dy)||1,w=mix(w0,w1,i/(n-1))/2,x=-dy/d*w,y=dx/d*w,z=y<0?.6:-.6;L.push(P[i*2]+x,P[i*2+1]+y);R.unshift(P[i*2]-x,P[i*2+1]-y);U.push(P[i*2]+x*z,P[i*2+1]+y*z)}
 const an=Math.atan2(P[n*2-1]-P[1],P[n*2-2]-P[0]);q.beginPath();for(let i=0;i<n;i++)q.lineTo(L[i*2],L[i*2+1]);q.lineTo(P[n*2-2]+Math.cos(an)*w1*.4,P[n*2-1]+Math.sin(an)*w1*.4);for(let i=0;i<n;i++)q.lineTo(R[i*2],R[i*2+1]);q.closePath();q.fillStyle=ven(q,k,an,.8,P[0],P[1]);q.fill();if(line){q.strokeStyle=SEAM;q.lineWidth=line;q.stroke();if(w0>40)return;
 q.strokeStyle='rgba(255,236,200,.3)';q.lineWidth=Math.max(.8,w0*.13);q.beginPath();for(let i=0;i<n;i++)q.lineTo(U[i*2],U[i*2+1]);q.stroke()}};
/* the checkered band around the whole picture */
const band=(q,W,H)=>{const s=5;q.fillStyle=ven(q,'walnut',0,1);q.fillRect(0,0,W,s*2.6);q.fillRect(0,H-s*2.6,W,s*2.6);q.fillStyle=ven(q,'walnut',1.57,1);q.fillRect(0,0,s*2.6,H);q.fillRect(W-s*2.6,0,s*2.6,H);q.fillStyle=ven(q,'holly',0,1);for(let x=0;x<W;x+=s*2){q.fillRect(x,s*.8,s,s);q.fillRect(x,H-s*1.8,s,s)}for(let y=s*2;y<H-s*2;y+=s*2){q.fillRect(s*.8,y,s,s);q.fillRect(W-s*1.8,y,s,s)}q.strokeStyle='rgba(30,16,10,.7)';q.lineWidth=1.2;q.strokeRect(s*2.6,s*2.6,W-s*5.2,H-s*5.2)};
/* the tree on the far hill. It is in every picture, always to the east, always a little nearer */
const farTree=(q,x,y,s,awake,near=1)=>{q.save();q.translate(x,y);q.scale(s,s);q.globalAlpha=near;const w=awake?'pine':'ink';stick(q,[0,0,-1,-14,1,-30,-2,-46],9,4,w,.8);for(const[a,b,c,d]of[[-1,-22,-20,-34],[-1,-30,-26,-50],[0,-28,20,-40],[-1,-40,14,-60],[-2,-44,-12,-66],[-20,-34,-34,-36],[-20,-34,-30,-44]])stick(q,[a,b,(a+c)/2,(b+d)/2-3,c,d],3,1,w,.6);if(awake)for(let i=0;i<16;i++){const a=i*2.4,r=Math.sqrt(i)*8;oval(q,-3+Math.cos(a)*r*1.1,-52+Math.sin(a)*r*.7,7,6);inlay(q,['green','lime','gold','deep'][i%4],i,.6)}q.restore()};
/* sheets cut from one piece and opened like a book, so that the grain meets at every seam */
const sheets=(q,k,n,s,w=W,h=H)=>{for(let i=0;i<n;i++){q.save();q.translate((i%2?i+1:i)*w/n,0);if(i%2)q.scale(-1,1);q.fillStyle=ven(q,k,-.1,s);q.fillRect(-.5,0,w/n+1,h);q.restore()}};
const skyBits=(q,pl,W,H,g)=>{const L=LOOK[pl],r=rng(pl*91+5),{fx,fy,fw,fh,u}=g,hz=fy+fh*.80;
 /* sky in matched sheets, their grain mirrored */
 const n=Math.max(2,Math.round(W/(170*u)));sheets(q,L.sky,n,1.7*u,W,H);
 const gr=q.createLinearGradient(0,0,0,H);if(pl===5){gr.addColorStop(0,'rgba(20,20,44,.5)');gr.addColorStop(1,'rgba(90,80,110,.35)')}else if(pl===1){gr.addColorStop(0,'rgba(30,16,10,.1)');gr.addColorStop(1,'rgba(10,20,30,.45)')}else{gr.addColorStop(0,'rgba(120,60,20,.16)');gr.addColorStop(.8,'rgba(255,244,214,.34)')}q.fillStyle=gr;q.fillRect(0,0,W,H);
 if(pl===1){for(let i=0;i<9;i++){const x=r()*W,y=fy+r()*fh*.9;oval(q,x,y,(10+r()*22)*u,(7+r()*12)*u,r());q.globalAlpha=.5;inlay(q,['grey','oak','walnut'][i%3],r()*3,1.2);q.globalAlpha=1}q.beginPath();q.rect(-5,-5,W+10,fy*.55+12);inlay(q,'green',0,1.4);for(let x=0;x<W;x+=14*u){q.beginPath();q.moveTo(x,fy*.55);q.lineTo(x+5*u,fy*.55-9*u);q.lineTo(x+9*u,fy*.55);inlay(q,'lime',1.4,.7)}for(let i=0;i<4;i++){const x=W*(.1+i*.27),y=fy+fh*(.2+r()*.5);oval(q,x,y,5*u);inlay(q,'pearl',0,1)}
  const y=fy+fh*.93;q.beginPath();q.moveTo(-9,y);for(let x=0;x<=W+20;x+=20)q.lineTo(x,y+Math.sin(x*.03)*4*u);q.lineTo(W+9,H+9);q.lineTo(-9,H+9);q.closePath();inlay(q,'blue',0,1.3,0,0,1.6);return}
 /* sun or moon */
 const sx=pl===5?W*.24:pl===3?W*.2:W*(pl===6?.72:.8),sy=fy+fh*(pl===6?.30:.085),sr=24*u;for(let i=0;i<(pl===5?0:16);i++){const a=i*TAU/16;poly(q,[sx+Math.cos(a-.07)*sr*1.2,sy+Math.sin(a-.07)*sr*1.2,sx+Math.cos(a)*sr*(i%2?1.75:2.1),sy+Math.sin(a)*sr*(i%2?1.75:2.1),sx+Math.cos(a+.07)*sr*1.2,sy+Math.sin(a+.07)*sr*1.2]);inlay(q,'gold',a,.8)}oval(q,sx,sy,sr);inlay(q,pl===5?'pearl':pl===4?'holly':'gold',0,1.3);if(pl===5){oval(q,sx+sr*.35,sy-sr*.2,sr*.2);inlay(q,'silver',0,.6);oval(q,sx-sr*.3,sy+sr*.3,sr*.27);inlay(q,'silver',1,.6);for(let i=0;i<46;i++){const x=r()*W,y=r()*hz*.9,s=(1.2+r()*2.6)*u;if(Math.hypot(x-sx,y-sy)<sr*1.4)continue;poly(q,[x,y-s,x+s*.3,y-s*.3,x+s,y,x+s*.3,y+s*.3,x,y+s,x-s*.3,y+s*.3,x-s,y,x-s*.3,y-s*.3]);q.fillStyle=ven(q,'pearl');q.fill()}}
 for(let i=0;i<4;i++){const x=W*(.05+i*.27+r()*.1),y=fy+fh*(.05+r()*.38),s=(18+r()*18)*u;q.beginPath();q.moveTo(x-s*1.5,y);q.bezierCurveTo(x-s*1.5,y-s*.6,x-s*.7,y-s*.7,x-s*.5,y-s*.45);q.bezierCurveTo(x-s*.3,y-s*1.1,x+s*.6,y-s,x+s*.6,y-s*.4);q.bezierCurveTo(x+s*1.4,y-s*.6,x+s*1.6,y,x+s*1.3,y);q.closePath();q.globalAlpha=pl===5?.25:.75;inlay(q,pl===5?'grey':L.low,0,1);q.globalAlpha=1}
 for(let k=0;k<2;k++){const y0=hz+k*fh*.07;q.beginPath();q.moveTo(-9,H+9);q.lineTo(-9,y0);for(let x=0;x<=W+30;x+=30)q.lineTo(x,y0-Math.sin(x/W*(5+k*3)+k*2+pl)*fh*.028-(k?0:Math.sin(x/W*13)*fh*.008));q.lineTo(W+30,H+9);q.closePath();q.globalAlpha=.9;inlay(q,L.hill[k],k?.2:-.15,1.2,0,0,1.5);q.globalAlpha=1;if(!k)farTree(q,W-26*u,y0+4*u-Math.sin((W-26*u)/W*5+pl)*fh*.028,(.42+pl*.07)*u,0,.8)}};
/* the trunk: bark laid in long strips */
const trunk=(q,pl,g,top=0,bot=1)=>{const L=LOOK[pl],{fx,fy,fw,fh,u}=g,Y=y=>fy+y*fh,hw=Math.max(HW*fw,24*u),y0=-.2,y1=2.2,n=44,at=y=>fx+TX(y)*fw,wd=y=>hw*(1+(pl===1?-.18:.1)*(y-.4)+Math.sin(y*9)*.03);
 for(let s=0;s<7;s++){const a=s/7*2-1,b=(s+1)/7*2-1,L1=[],R1=[];for(let i=0;i<=n;i++){const y=mix(y0,y1,i/n),w=wd(y),j=(e,k)=>k===-1||k===1?0:Math.sin(y*14+e*5)*.05;L1.push(at(y)+(a+j(s,a))*w,Y(y));R1.unshift(at(y)+(b+j(s+1,b))*w,Y(y))}q.beginPath();for(let i=0;i<L1.length;i+=2)q.lineTo(L1[i],L1[i+1]);for(let i=0;i<R1.length;i+=2)q.lineTo(R1[i],R1[i+1]);q.closePath();inlay(q,s%3===1?L.bark:L.trunk,1.57+(s%2?.04:-.04),1.2,s*31,s*17,1.2*u)}
 const gr=q.createLinearGradient(at(.5)-hw,0,at(.5)+hw,0);gr.addColorStop(0,'rgba(255,230,180,.22)');gr.addColorStop(.35,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,8,4,.42)');q.fillStyle=gr;q.beginPath();for(let i=0;i<=n;i++){const y=mix(y0,y1,i/n);q.lineTo(at(y)-wd(y),Y(y))}for(let i=n;i>=0;i--){const y=mix(y0,y1,i/n);q.lineTo(at(y)+wd(y),Y(y))}q.fill();
 for(let i=0;i<3;i++){const y=.14+i*.17+pl*.013,x=at(y)+Math.sin(i*4+pl)*hw*.4;oval(q,x,Y(y),7*u,10*u);inlay(q,'ink',1.57,1.1);oval(q,x,Y(y),4*u,6*u);inlay(q,'walnut',1.57,.8)}
 for(let i=0;i<EYES.length;i++){const e=eyeOf(pl,i),x=fx+e.x*fw+EYES[i][0]*(hw-HW*.8*fw)*.9,y=Y(e.y);oval(q,x,y,4.6*u,5.4*u);inlay(q,L.bark,0,1)}};
/* where people live: a shape of house for each home */
const house=(q,pl,h,lit,u,flip)=>{q.save();q.scale(u*(flip?-1:1),u);const win=lit?'gold':'ink',W=['maple','birch','honey','ash','pear'][(pl*2+h)%5],R=['red','teal','walnut','blue','green','gold','cherry'][(pl*3+h*2)%7],k=(pl+h*2)%6;
 const wind=(x,y,r)=>{oval(q,x,y,r);inlay(q,win,0,1.2);if(lit){q.fillStyle='rgba(255,246,190,.55)';q.fill()}q.strokeStyle=SEAM;q.lineWidth=1.3;q.beginPath();q.moveTo(x-r,y);q.lineTo(x+r,y);q.moveTo(x,y-r);q.lineTo(x,y+r);q.stroke()},door=(x)=>{pc(q,`M${x-7},0V-17Q${x},-26 ${x+7},-17V0Z`,'walnut',1.57);oval(q,x+4,-10,1.4);inlay(q,'gold',0,.5)};
 if(k===0){pc(q,'M-24,0V-34H24V0Z',W,1.57);pc(q,'M-31,-32L0,-60L31,-32Z',R,.6);pc(q,'M12,-62V-46L20,-39V-62Z','pine');door(-9);wind(11,-19,7.5)}
 else if(k===1){pc(q,'M-18,0C-22,-14 -20,-28 -14,-36H14C20,-28 22,-14 18,0Z',W,1.57);pc(q,'M-34,-30C-32,-56 -14,-66 0,-66C14,-66 32,-56 34,-30C20,-36 -20,-36 -34,-30Z',R,.1);for(const[x,y,r]of[[-16,-44,5],[3,-54,6],[18,-42,4]]){oval(q,x,y,r,r*.8);inlay(q,'holly',0,.8)}door(-6);wind(9,-20,6)}
 else if(k===2){pc(q,'M-28,-4C-34,-22 -30,-46 0,-50C30,-46 34,-22 28,-4Z',W,0);pc(q,'M-28,-4H28V0H-28Z','walnut');for(const x of[-17,17])pc(q,`M${x-2.5},-4C${x-4},-20 ${x-3},-38 ${x-1},-46H${x+2}C${x+4},-38 ${x+4},-20 ${x+2.5},-4Z`,R,1.57);pc(q,'M-10,-49C-8,-62 8,-62 10,-49Z',R);door(-3);wind(11,-32,5.5)}
 else if(k===3){pc(q,'M-20,0L-26,-40H26L20,0Z',W,1.57);pc(q,'M-32,-38C-20,-46 -8,-58 -2,-70C4,-58 20,-46 32,-38Z',R,1.2);oval(q,-2,-72,3);inlay(q,'gold');door(8);wind(-9,-22,7)}
 else if(k===4){pc(q,'M-30,-30C-26,-52 26,-52 30,-30L22,-4H-22Z',R,.1);pc(q,'M-24,-8H24V0H-24Z',W);pc(q,'M-20,-30H20L17,-8H-17Z',W,1.57);door(-6);wind(8,-20,5.6);pc(q,'M-3,-46V-60H-1V-46Z','walnut');pc(q,'M-1,-60L12,-56L-1,-52Z','gold')}
 else{pc(q,'M-15,0V-52H15V0Z',W,1.57);pc(q,'M-21,-50L0,-76L21,-50Z',R,1);pc(q,'M15,0V-24H32V0Z',W,1.57);pc(q,'M12,-22L23,-34L36,-22Z',R,.6);door(0);wind(0,-37,6);wind(24,-12,4.5)}
 q.restore()};
const SKIN=['birch','pear','pine'],CLO=['maple','green','red','gold','blue','grey','moss'],HAIR=['walnut','cherry','ink','oak','silver','gold'];
/* a person, a hand high. mood: 1 glad, 0 waiting, -1 cross */
const person=(q,k,mood,t,wave=0)=>{const[s,c,h,f,hat]=k,cl=CLO[c],hr=HAIR[h],hop=mood>0?Math.abs(Math.sin(t*5))*3:0;q.save();q.translate(0,-hop);
 for(const x of[-4,4])pc(q,`M${x-2.4},-1V-7H${x+2.4}V-1Q${x+3.5},1 ${x-1},1Z`,'walnut',1.57,.8);
 const arm=(x,a)=>{q.save();q.translate(x,-22);q.rotate(a);pc(q,'M-2.3,0H2.3L1.8,11H-1.8Z',cl,1.57,.8);oval(q,0,12.5,2.5);inlay(q,SKIN[s],0,.7);q.restore()};arm(-7,wave?2.5+Math.sin(t*9)*.4:mood>0?2.3:mood<0?-.9:.25);
 pc(q,'M-6,-24C-10,-14 -9.5,-8 -9,-5H9C9.5,-8 10,-14 6,-24Z',cl,1.57);arm(7,mood>0?-2.3:mood<0?.9:-.25);if(c%2)pc(q,'M-1.4,-24H1.4V-5H-1.4Z','holly',1.57,.6);
 if(f===2)pc(q,'M-10,-33C-13,-22 -9,-20 -7,-24H7C9,-20 13,-22 10,-33Z',hr,1.57,.8);
 oval(q,0,-32,8.6,8.8);inlay(q,SKIN[s],0,1);
 q.fillStyle='#22130d';const bl=(t*.37+c*.3)%1<.035?.2:1;if(mood>0){q.strokeStyle='#22130d';q.lineWidth=1.4;for(const x of[-3.4,3.4]){q.beginPath();q.arc(x,-31.4,1.9,3.4,6.0);q.stroke()}}else for(const x of[-3.4,3.4]){q.beginPath();q.ellipse(x,-32,1.35,1.7*bl,0,0,TAU);q.fill()}
 q.strokeStyle='#5a2418';q.lineWidth=1.3;q.lineCap='round';q.beginPath();if(mood>0){q.arc(0,-29,3,.3,2.84)}else if(mood<0){q.arc(0,-25.6,2.4,3.6,5.8)}else{q.moveTo(-1.8,-27.6);q.lineTo(1.8,-27.6)}q.stroke();q.fillStyle='rgba(200,80,60,.35)';for(const x of[-5.6,5.6]){q.beginPath();q.arc(x,-29.2,1.7,0,TAU);q.fill()}
 if(f===0)pc(q,'M-8.6,-33C-9,-43 9,-43 8.6,-33C5,-38 -5,-38 -8.6,-33Z',hr,0,.8);if(f===1){pc(q,'M-8.8,-31C-11,-45 11,-45 8.8,-31C7,-37 2,-38 -2,-38C-5,-38 -8,-36 -8.8,-31Z',hr,0,.8);oval(q,0,-43,3.6);inlay(q,hr,0,.8)}if(f===2)pc(q,'M-9,-31C-11,-44 11,-44 9,-31C7,-38 -7,-38 -9,-31Z',hr,0,.8);if(f===3)pc(q,'M-7,-28.5C-7,-20 7,-20 7,-28.5C4,-26.5 -4,-26.5 -7,-28.5Z',hr,1.57,.8);if(f===4)pc(q,'M-1,-41C1,-46 4,-44 2,-40Z',hr,0,.7);
 if(hat===1){pc(q,'M-13,-37H13Q12,-40 8,-40H-8Q-12,-40 -13,-37Z','honey',0,.8);pc(q,'M-7,-40C-7,-49 7,-49 7,-40Z','honey',0,.8);pc(q,'M-7,-40H7V-42H-7Z','red',0,.5)}if(hat===2)pc(q,'M-8,-37H8V-41C13,-44 9,-51 4,-48C2,-53 -4,-53 -5,-48C-11,-50 -12,-43 -8,-41Z','holly',0,.8);if(hat===3){pc(q,'M-9.4,-34C-9,-47 9,-47 9.4,-34Q0,-39 -9.4,-34Z','red',.1,.8);oval(q,0,-46,3);inlay(q,'holly',0,.8)}if(hat===4)pc(q,'M-9,-38H9V-40H6V-51H-6V-40H-9Z','ink',1.57,.8);if(hat===5){pc(q,'M-9,-35C-8,-46 2,-50 12,-40C8,-42 6,-39 9,-35Q0,-40 -9,-35Z','blue',.5,.8);oval(q,12,-39,2.4);inlay(q,'holly',0,.8)}if(hat===6)pc(q,'M-9,-36C-9,-46 9,-46 9,-38H15Q14,-35 8,-35Z','blue',0,.8);
 q.restore()};
/* the twelve guests, sitting on a branch at 0,0 */
const guest=(q,i,t,fed)=>{const b=Math.sin(t*3+i);q.save();switch(i){
 case 0:pc(q,'M-13,-3C-12,7 12,7 13,-3Z','ash',.3);pc(q,'M-10,-3H10L7,2H-7Z','oak');for(const x of[-5,1,6]){oval(q,x,-4,3,3.8);inlay(q,'pearl',0,.8)}q.translate(-1,-10+b*.6);pc(q,'M-9,3C-12,-6 -1,-10 4,-6C10,-8 12,-2 7,1C4,8 -6,8 -9,3Z','pine',.4);pc(q,'M-8,0L-18,-8L-9,-5Z','walnut');pc(q,'M9,-4L15,-2L9,-1Z','gold');oval(q,5,-3.6,1.3);q.fillStyle='#1a0e08';q.fill();break;
 case 1:for(let k=4;k>=0;k--){oval(q,-14+k*7,-6-Math.abs(Math.sin(t*4+k))*3,5.6);inlay(q,k%2?'lime':'gold',0,1)}q.translate(15,-9);oval(q,0,0,6);inlay(q,'lime',0,1);oval(q,2,-1.5,1.2);q.fillStyle='#1a0e08';q.fill();pc(q,'M5,1L14,-3V5Z','gold');break;
 case 2:{const a=Math.sin(t*2)*.24;q.rotate(a);q.strokeStyle='#e8d8b0';q.lineWidth=1.6;q.beginPath();q.moveTo(-8,0);q.lineTo(-8,36);q.moveTo(8,0);q.lineTo(8,36);q.stroke();pc(q,'M-12,35H12V39H-12Z','cherry');q.translate(0,36);q.scale(.62,.62);person(q,[1,3,1,1,0],1,0);break}
 case 3:for(const x of[-10,9])pc(q,`M${x-2},-2V12H${x+2}V-2Q${x},-5 ${x-2},-2Z`,'oak',1.57);oval(q,0,15+b*.5,15,8.5);inlay(q,'ash',.1);oval(q,13,17+b*.5,7);inlay(q,'maple');oval(q,13,17+b*.5,4.6,3);inlay(q,'walnut',0,.5);q.strokeStyle='#1a0e08';q.lineWidth=1;q.beginPath();q.moveTo(10,21);q.quadraticCurveTo(13,24,16,21);q.stroke();break;
 case 4:for(let k=0;k<9;k++){const a=k*.7;q.save();q.rotate(a);pc(q,'M2,0C8,-5 15,-3 17,0C15,3 8,5 2,0Z',k%2?'lime':'moss',0,.8);q.restore()}for(const[x,y]of[[0,0],[7,5],[-6,6],[3,-7]]){oval(q,x,y,3);inlay(q,'pearl',0,.8)}break;
 case 5:for(const[x,s]of[[-11,.8],[11,.8],[0,1.1]]){q.save();q.translate(x,3);q.scale(s,s);q.rotate(b*.05);pc(q,'M-7,0C-9,12 -5,20 0,22C5,20 9,12 7,0C4,4 -4,4 -7,0Z','ink',1.57);oval(q,0,21,4.6);inlay(q,'grey',0,.9);pc(q,'M-4,24L-3,29L-1,25Z','grey',0,.6);pc(q,'M4,24L3,29L1,25Z','grey',0,.6);q.strokeStyle='#1a0e08';q.lineWidth=1;for(const e of[-1.8,1.8]){q.beginPath();q.arc(e,20.5,1.2,0,3.1);q.stroke()}q.restore()}break;
 case 6:pc(q,'M-10,0C-17,8 -14,22 0,25C14,22 17,8 10,0Z','gold',0);for(const y of[7,13,19])pc(q,`M${-14+y*.12},${y}H${14-y*.12}V${y+2.2}H${-14+y*.12}Z`,'pine',0,.5);oval(q,0,18,3);inlay(q,'ink');for(let k=0;k<4;k++){const a=t*2.4+k*1.6,x=Math.cos(a)*(18+k*2),y=12+Math.sin(a*1.3)*13;oval(q,x,y,2.6,2);inlay(q,'gold',0,.7);oval(q,x-1,y-2.4,2,1.3);q.fillStyle='rgba(240,248,250,.8)';q.fill()}break;
 case 7:pc(q,'M-22,-2C-12,-10 6,-11 12,-8C20,-10 22,-3 16,-2C8,0 -10,0 -22,-2Z','teal',.1);pc(q,'M-22,-2C-32,-4 -34,-12 -28,-14C-30,-9 -26,-7 -18,-7Z','teal');for(const x of[-8,6])pc(q,`M${x},-2L${x-4},3H${x+1}L${x+4},-3Z`,'teal',0,.8);oval(q,15,-7,1.6);inlay(q,'gold',0,.8);break;
 case 8:q.strokeStyle='#33502c';q.lineWidth=2.4;q.beginPath();for(let k=-20;k<=20;k+=2)q.lineTo(k,Math.sin(k*.4)*7);q.stroke();for(let k=-3;k<=3;k++){q.save();q.translate(k*6.4,Math.sin(k*2.5)*7);q.rotate(k*1.2+b*.05);pc(q,'M0,0C-7,-3 -7,-9 -3,-8L0,-13L3,-8C7,-9 7,-3 0,0Z','deep',0,.8);q.restore()}break;
 case 9:pc(q,'M-8,0C-24,-4 -26,-26 -12,-27C-18,-20 -10,-14 -7,-8Z','cherry',1.2);pc(q,'M-9,0C-10,-13 2,-16 5,-10C7,-4 5,0 3,0Z','cherry',1.57);oval(q,6,-15,6);inlay(q,'cherry');pc(q,'M2,-20L3,-26L6,-21Z','cherry',0,.8);oval(q,8,-16,1.3);q.fillStyle='#1a0e08';q.fill();oval(q,10,-7,3,3.6);inlay(q,'oak',0,.8);break;
 case 10:{const k=Math.sin(t*22)*(Math.sin(t*1.7)>.3?1:0);q.rotate(k*.12);pc(q,'M-5,2C-12,-8 -6,-22 3,-23L6,-14C5,-6 1,2 -5,2Z','ink',1.4);pc(q,'M-1,-3C-3,-10 1,-16 4,-16L5,-10Z','holly',1.4,.8);oval(q,4,-22,5.6);inlay(q,'holly');pc(q,'M-1,-24C0,-33 8,-33 9,-26Z','red');pc(q,'M9,-23L22,-19L9,-19Z','gold');oval(q,6,-22,1.2);q.fillStyle='#1a0e08';q.fill();break}
 case 11:{const f=.6+Math.abs(Math.sin(t*2.3))*.4;q.translate(0,-10);for(const s of[-1,1]){q.save();q.scale(s*f,1);pc(q,'M0,0C6,-16 22,-16 21,-5C20,2 8,3 0,0Z','pearl',.3);pc(q,'M0,0C8,2 16,6 13,14C8,18 2,8 0,0Z','silver',.3);oval(q,13,-6,3);inlay(q,'gold',0,.7);q.restore()}pc(q,'M-2,-7C-2,-10 2,-10 2,-7L1.4,10H-1.4Z','walnut',1.57);break}}q.restore()};
/* small signs for what people want */
const sign=(q,w,s)=>{q.save();q.scale(s,s);switch(w){
 case'sun':for(let i=0;i<8;i++){q.save();q.rotate(i*TAU/8);pc(q,'M-1.8,-8L0,-13L1.8,-8Z','gold',0,.8);q.restore()}oval(q,0,0,6.2);inlay(q,'gold');break;
 case'wet':pc(q,'M0,-12C7,-3 8,1 8,4A8,8 0 0 1 -8,4C-8,1 -7,-3 0,-12Z','blue',1.57);pc(q,'M-4,3A5,5 0 0 0 0,8V6A4,4 0 0 1 -2,3Z','pearl',0,.4);break;
 case'dry':pc(q,'M-12,1C-12,-13 12,-13 12,1C9,-2 6,-2 4,1C2,-2 -2,-2 -4,1C-6,-2 -9,-2 -12,1Z','red',.2);q.strokeStyle='#22130d';q.lineWidth=1.8;q.beginPath();q.moveTo(0,-1);q.lineTo(0,8);q.arc(-2.6,8,2.6,0,2.8);q.stroke();break;
 case'moon':oval(q,0,0,10);inlay(q,'pearl');oval(q,3,-3,2);inlay(q,'silver',0,.5);break;
 case'shade':pc(q,'M3,-11A11,11 0 1 0 11,4A9,9 0 0 1 3,-11Z','blue',.6);break;
 case'reach':q.strokeStyle='#22130d';q.lineWidth=1.8;q.setLineDash([3.4,3]);oval(q,4,-3,7);q.stroke();q.setLineDash([]);stick(q,[-12,10,-5,5,2,-2],4.4,2,'oak',1);break;
 case'clear':pc(q,'M-9,-10H9V10H-9Z','holly');stick(q,[-14,7,0,2,13,-7],4.4,2.4,'oak',1);q.strokeStyle='#b02a1c';q.lineWidth=2.6;q.beginPath();q.moveTo(5,3);q.lineTo(12,10);q.moveTo(12,3);q.lineTo(5,10);q.stroke();break;
 case'level':pc(q,'M-11,-2H11C10,8 5,10 0,10C-5,10 -10,8 -11,-2Z','red',.1);pc(q,'M-10,-2H10V-4H-10Z','gold',0,.6);break;
 case'firm':q.strokeStyle='#22130d';q.lineWidth=2.2;q.lineCap='round';for(const[y,l]of[[-6,7],[0,11],[6,5]]){q.beginPath();q.moveTo(-12,y);q.lineTo(l-4,y);q.arc(l-4,y-3,3,1.57,-1.8,true);q.stroke()}break;
 case'off':q.strokeStyle='#b02a1c';q.lineWidth=2.8;q.lineCap='round';q.beginPath();q.moveTo(-7,-7);q.lineTo(7,7);q.moveTo(7,-7);q.lineTo(-7,7);q.stroke();break;
 case'keep':pc(q,'M0,10C-15,0 -11,-10 -5,-10C-2,-10 0,-7 0,-5C0,-7 2,-10 5,-10C11,-10 15,0 0,10Z','red',.3);break}q.restore()};
const signOf=(w,pl)=>pl===1?({sun:'wet',shade:'dry'}[w]||w):pl===5&&w==='sun'?'moon':w;
const acorn=(q,x,y,s,full=1)=>{q.save();q.translate(x,y);q.scale(s,s);if(!full){q.globalAlpha=.42}pc(q,'M-6,-2C-7,6 -2,11 0,12C2,11 7,6 6,-2Z',full?'honey':'grey',1.57);pc(q,'M-8,-2C-8,-9 8,-9 8,-2Q0,1 -8,-2Z',full?'pine':'grey',.4);pc(q,'M-1,-7L0,-12L2,-11L1,-7Z','walnut',0,.6);q.restore()};
/* what the workshop makes, about 60 wide */
const thing=(q,i)=>{const w=(d,k,a=0)=>pc(q,d,k,a,1.2,.7);switch(i){
 case 0:w('M-28,2C-26,-14 -8,-16 -2,-8L-4,8C-10,2 -20,2 -20,10C-26,12 -28,8 -28,2Z','oak');w('M-3,-8L30,-4V4L-4,8Z','silver');break;
 case 1:for(let k=0;k<5;k++)w(`M${-26+k*10},${20-k*9}h16v5h-16Z`,k%2?'maple':'honey');w('M-22,18L20,-20V-30L-22,8Z','oak',-.7);break;
 case 2:w('M-28,14H28V20H-28Z','walnut');['blue','teal','red','gold','green','blue'].forEach((c,k)=>w(`M${-24+k*8},14V${-10-(k*7%11)}h7V14Z`,c,1.57));break;
 case 3:q.rotate(-.5);w('M-24,-4H16V4H-24Z','gold');w('M16,-4L28,0L16,4Z','maple');w('M-28,-4H-24V4H-28Z','red');break;
 case 4:w('M-26,-12C-22,14 22,14 26,-12Z','cherry');w('M-26,-12C-26,-32 -4,-30 -4,-12Z','cherry',.4);w('M-22,16Q0,30 22,16L20,12Q0,24 -20,12Z','walnut');break;
 case 5:q.rotate(.5);w('M-4,-8V-34H4V-8Z','walnut',1.57);w('M0,-10C12,-10 12,0 8,4C16,8 14,26 0,26C-14,26 -16,8 -8,4C-12,0 -12,-10 0,-10Z','cherry',1.57);w('M-1,-30H1V18H-1Z','holly');break;
 case 6:w('M-28,0H28V6H-28Z','honey');w('M-26,-16H26V-9H-26Z','honey');for(const x of[-22,20])w(`M${x},-18h4V20h-4Z`,'cherry',1.57);break;
 case 7:for(const x of[-18,0,18]){w(`M${x-1.5},20V-14h3V20Z`,'ash',1.57);w(`M${x-9},22h18v-3h-18Z`,'walnut')}w('M-9,-14H9V-17H6V-27H-6V-17H-9Z','ink');w('M-28,-13H-8Q-12,-24 -18,-24Q-24,-24 -28,-13Z','red');break;
 case 8:for(const x of[-12,9])w(`M${x},26V-28h4V26Z`,'ash',1.57);for(const y of[-20,-9,13])w(`M-10,${y}H11v4H-10Z`,'maple');break;
 case 9:for(const x of[-14,12]){w(`M${x-11},8h22q3,5 -3,5h-19Z`,'silver');w(`M${x-9},8V-10h10v8q8,2 9,10Z`,'birch',1.57)}break;
 case 10:w('M-28,-4H20V2H-28Z','pine');w('M-26,12H18C28,12 28,-4 20,-8L18,-4C22,0 20,8 16,8H-26Z','birch');for(const x of[-18,8])w(`M${x},2h4v7h-4Z`,'pine',1.57);break;
 case 11:w('M-16,-4H16V22H-16Z','pine',1.57);w('M-22,-4L0,-26L22,-4Z','cherry',.6);oval(q,0,8,8.5);inlay(q,'holly');q.strokeStyle='#22130d';q.lineWidth=1.6;q.beginPath();q.moveTo(0,2);q.lineTo(0,8);q.lineTo(4,10);q.stroke();oval(q,0,-13,4);inlay(q,'ink');break;
 case 12:w('M-28,-4C-22,18 22,18 28,-4Z','willow',.2);for(let k=-2;k<3;k++)w(`M${k*10-1},-4V${13-k*k*2}h2V-4Z`,'oak',1.57);w('M-1,-4V-30H1V-4Z','walnut');w('M1,-28L18,-12H1Z','holly');break;
 case 13:w('M-12,18H12V23H-12Z','willow');w('M-2,18V-2H2V18Z','willow',1.57);oval(q,0,-12,13);inlay(q,'pearl');q.fillStyle='rgba(255,246,190,.5)';q.fill();break;
 case 14:q.save();q.rotate(-.5);w('M-24,-5L20,-9V7L-24,3Z','walnut');w('M20,-11H28V9H20Z','gold');q.restore();for(const a of[-14,0,14])w(`M-1.5,4L${a-2},28h4L1.5,4Z`,'pearl',1.57);break;
 default:w('M-30,12C-16,-10 16,-10 30,12H24C12,-2 -12,-2 -24,12Z','oak');for(let k=-3;k<4;k++)w(`M${k*7-1},${-2+k*k*1.2}V${-14+k*k*1.4}h2V${-2+k*k*1.2}Z`,'cherry',1.57);w('M-26,-2C-14,-20 14,-20 26,-2L24,-5C12,-22 -12,-22 -24,-5Z','birch')}};
const hand=(q,x,y,down,a)=>{q.save();q.translate(x,y);q.globalAlpha=a;q.scale(down?.94:1,down?.94:1);q.translate(0,down?0:9);q.rotate(-.35);const p=P2('M-5,2C-6,-2 5,-2 5,2L5.5,18C9,15 13,16 13,19C16,17 20,18 20,22C23,21 26,23 26,27L25,40C24,48 18,52 8,52C-2,52 -6,46 -11,38L-17,28C-19,24 -14,21 -11,24L-5,30Z');q.fillStyle='rgba(40,20,10,.35)';q.translate(2,3);q.fill(p);q.translate(-2,-3);q.fillStyle=ven(q,'birch',1.57,.8);q.fill(p);q.strokeStyle='#22130d';q.lineWidth=2.2;q.lineJoin='round';q.stroke(p);q.lineWidth=1.4;q.beginPath();q.moveTo(5.5,18);q.lineTo(6,28);q.moveTo(13,19);q.lineTo(13,28);q.moveTo(20,22);q.lineTo(19.5,29);q.stroke();q.restore()};

/* ---------- sound: wood, made here, nothing recorded */
const KEYS=[196,146.8,220,174.6,233.1,164.8,207.7,196],SC=[0,2,4,7,9];
const deg=(d,pl=M?M.pl:mapAt)=>{const o=Math.floor(d/5);return KEYS[pl]*2**((SC[((d%5)+5)%5]+12*o)/12)};
let AC=null,OUT,WET,NOISE,RUB=null;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(c);c.connect(AC.destination);WET=AC.createGain();WET.gain.value=.3;const d=AC.createDelay(1),f=AC.createBiquadFilter(),b=AC.createGain();d.delayTime.value=.27;f.type='lowpass';f.frequency.value=1700;b.gain.value=.4;WET.connect(d);d.connect(f);f.connect(b);b.connect(d);f.connect(OUT);
  NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const a=NOISE.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const n=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;n.loop=true;q.type='bandpass';q.Q.value=.9;g.gain.value=0;n.connect(q);q.connect(g);g.connect(OUT);n.start();RUB={q,g}}
  if(AC.state!=='running'&&on)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type='sine',at=0,to=0,wet=1)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d*.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(OUT);if(wet)g.connect(WET);o.start(t);o.stop(t+d+.02)};
const puff=(f,d,v,to=0,q=1,at=0)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.1);g.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(b);b.connect(g);g.connect(OUT);n.start(t,Math.random());n.stop(t+d+.02)};
/* a wooden bar, struck */
const bar=(f,v=.18,at=0)=>{tone(f,.7,v,'sine',at);tone(f*3.93,.12,v*.32,'sine',at);tone(f*9.2,.04,v*.12,'sine',at,0,0);tone(f/2,.35,v*.3,'triangle',at)};
/* a fiddle, for feasts */
const bow=(f,d,v,at=0)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,l=AC.createBiquadFilter(),g=AC.createGain(),vb=AC.createOscillator(),vg=AC.createGain();l.type='lowpass';l.frequency.value=2100;vb.frequency.value=5.6;vg.gain.value=f*.006;vb.connect(vg);for(const k of[1,1.004]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f*k;vg.connect(o.frequency);o.connect(l);o.start(t);o.stop(t+d+.1)}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d+.06);l.connect(g);g.connect(OUT);g.connect(WET);vb.start(t);vb.stop(t+d+.1)};
let nth=0,TUNE=[0,2,4,5,4,2,3,1,2,4,7,5,6,4,2,0];
const SND={
 snap(v=.3){puff(2600,.05,v,900,.8);puff(700,.12,v*.8,240,.9);tone(220,.08,v*.6,'triangle',0,90,0)},
 creak(k=0){if(!AC||B.mute)return;const f=70+k*60;for(let i=0;i<5;i++)tone(f*(1+i*.07)*(1+hash(i+nth)*.1),.035,.09,'sawtooth',i*.034,0,0)},
 stroke(p){puff(900+p*900,.13,.20,1500+p*1300,1.4)},
 crack(b){const w=.25+b.L*.8;puff(1800,.07,w,500,.7);puff(300,.3,w,90,.6,.03);tone(120,.3,w*.7,'triangle',.02,45,0);bar(deg(TUNE[nth++%16]),.2,.1)},
 land(k){puff(240,.18,.2+k*.3,80,.7);tone(150,.14,.2,'triangle',0,60,0);tone(420,.05,.08,'triangle')},
 rustle(){puff(4200,.35,.07,2400,.6)},grow(){for(let i=0;i<5;i++)tone(deg(3+i)*2,.2,.035,'sine',i*.13,deg(3+i)*2.06)},
 twang(k){tone(deg(2+k)*1,.3,.12,'triangle');puff(1300+k*200,.05,.07)},ribbon(){puff(2600,.16,.1,5200,1.5);bar(deg(5),.09,.08)},
 wish(n){bar(deg(4+n*2),.2);bar(deg(6+n*2),.16,.09);tone(deg(9+n*2),.8,.05,'sine',.16)},lose(){tone(deg(1),.22,.08,'triangle',0,deg(0))},
 all(){[0,2,4,5,7,9].forEach((d,i)=>bar(deg(d+2),.17,i*.085));bar(deg(0),.2,.5)},acorn(i){bar(deg(5+i*2)*2,.17);puff(3000,.04,.08)},
 tap(){tone(560,.06,.09,'triangle',0,800,0)},no(){tone(180,.12,.1,'triangle',0,140,0)},shake(){puff(5200,.5,.12,2600,.5);puff(400,.2,.1,120,.7,.2)},back(){puff(900,.2,.1,3200,1);bar(deg(3),.1,.12)},graft(){[0,4,7].forEach((d,i)=>tone(deg(d)*2,.7,.06,'sine',i*.1))},
 plane(k){puff(2200+k*300,.2,.16,3800,1.2)},gust(){puff(300,2.4,.35,900,.5)},thunder(){puff(120,1.8,.6,50,.5);puff(900,.15,.3,200,.5)},
 feast(){const m=[0,2,4,2,5,4,2,1,0,2,4,7,5,4,5,5];m.forEach((d,i)=>{bow(deg(d+5),.17,.05,i*.2);if(i%2===0)bar(deg(i%4?-3:-5),.13,i*.2)})},
 end(){[0,2,4,5,7,5,4,2,4,5,7,9,10,9,7,5].forEach((d,i)=>{bow(deg(d,6),.5,.05,i*.55);if(i%2===0)bar(deg(d-5,6),.13,i*.55);if(i%4===0)tone(deg(-5,6),2,.1,'triangle',i*.55)})}};
const rub=v=>{if(RUB&&AC){const t=AC.currentTime;RUB.g.gain.setTargetAtTime(B.mute?0:v,t,.05);RUB.q.frequency.setTargetAtTime(700+v*4000,t,.05)}};

/* ---------- the picture. The field stretches to whatever window there is: branches reach further on a wide one, houses and people keep their shape */
const cv=document.getElementById('tree'),cx=cv.getContext('2d'),probe=document.getElementById('probe'),cardEl=document.getElementById('card');
/* Z: a window larger than 1280 by 800 shows everything larger; W and H are measured in those larger pixels */
let Z=1,W=390,H=844,T0=0,B0=844,cap=2,g0={fx:0,fy:0,fw:390,fh:600,u:1},BG=null,TR=null,HOUSE=[],clock=0,reduced=false;
let M=null,mode='day',mapAt=0,look=null,P=null,V=new Map(),G=null,F=[],ST=[],falls=[],bits=[],rings=[],speech=null,gale=0,shine=0,hint=null,hintA=0,hintT=0,armed=-1,tray=0;
const geoFor=(x,y,w,h)=>{const u=Math.min(Math.sqrt(w/390*h/560),h/560*1.45,w/390*1.35);return{fx:x,fy:y,fw:w,fh:h,u}};
const X=x=>g0.fx+x*g0.fw,Y=y=>g0.fy+y*g0.fh;
const size=()=>{Z=Math.max(1,Math.min(Page.innerWidth/1280,Page.innerHeight/800));W=Page.innerWidth/Z;H=Page.innerHeight/Z;const cs=getComputedStyle(probe),t=parseFloat(cs.paddingTop)||0,b=parseFloat(cs.paddingBottom)||0;T0=t/Z;B0=H-b/Z;const d=Math.min(window.devicePixelRatio||1,cap)*Z;cv.width=Math.round(W*d);cv.height=Math.round(H*d);document.body.style.setProperty('--z',Z);const y=T0+(W>700?64:34),h=Math.max(260,B0-42-y),w=Math.min(W,h*2.5);g0=geoFor((W-w)/2,y,w,h);const s=document.getElementById('snd');s.style.top=T0+6+'px';s.style.right='8px';cardEl.style.top=T0+56+'px';cardEl.style.height=Math.max(200,B0-46-T0-56)+'px';V.clear();TUFT.clear();GH=null;MB=null;speech=null;if(M){bake();spring(.016)}sndIcon()};
const scale=()=>cv.width/W;
/* everything that stands still, painted once */
const bakeInto=(q,pl,g,w,h,homes,split)=>{skyBits(q,pl,w,h,g);const L=LOOK[pl],{fx,fy,fw,fh,u}=g,hw=Math.max(HW*fw,24*u);
 for(const[x,y]of homes){const s=x<.5?-1:1,x0=fx+TX(y)*fw+s*hw*.5,x1=fx+x*fw+s*-1*0,yy=fy+y*fh+5*u;stick(q,[x0,yy+24*u,mix(x0,x1,.35),yy+13*u,mix(x0,x1,.7),yy+7*u,x1+s*(y>.75?46:26)*u,yy+3*u],25*u,11*u,L.trunk,1.4)}
 if(!split)trunk(q,pl,g)};
const bake=()=>{const pl=M.pl,d=scale(),h=PLACE[pl].homes;const[c,q]=mk(W,H,d);bakeInto(q,pl,g0,W,H,h,1);band(q,W,H);BG=c;{const x0=Math.floor(X(.5)-Math.max(HW*g0.fw,24*g0.u)*1.5),w=Math.ceil(X(.5)-x0)*2,[c,q]=mk(w,H,d);q.translate(-x0,0);q.save();q.beginPath();q.rect(0,13,W,H-26);q.clip();trunk(q,pl,g0);q.restore();TR=[c,x0,w]}HOUSE=h.map((_,i)=>[0,1].map(l=>{const s=90*g0.u,[c,q]=mk(s,s,d);q.translate(s/2,s*.92);house(q,pl,i,l,g0.u*.95,h[i][0]>.5);return c}))};
/* sunlight, laid in strips between the leaves */
const rays=(q,F,pl,g,k,n)=>{const S=F.slice().sort((a,b)=>a[1]-b[1]),LV=8,pt=[];for(let i=0;i<LV;i++)pt.push(null);const{fx,fy,fw,fh}=g,put=(a,x,y0,y1,w)=>{const i=clamp(Math.round(a*LV)-1,-1,LV-1);if(i<0||y1<=y0)return;const p=pt[i]||(pt[i]=new Path2D());const A=fx+(x-k*y0)*fw,b=fx+(x-k*y1)*fw;p.moveTo(A,fy+y0*fh);p.lineTo(A+w,fy+y0*fh);p.lineTo(b+w,fy+y1*fh);p.lineTo(b,fy+y1*fh);p.closePath()};
 const m=Math.abs(k),w=fw*(1+2*m)/n;for(let i=0;i<n;i++){const x=-m+(i+.5)/n*(1+2*m);let I=1,y=-fy/fh-.02;for(const f of S){const d=Math.abs(f[0]-(x-k*f[1]))/f[2];if(d<1){put(I,x-w/fw/2,y,f[1],w+.4);y=f[1];I=clamp(I*(1-f[3]*(d<.6?1:(1-d)/.4)),0,1);if(I<.06)break}}put(I,x-w/fw/2,y,1.06,w+.4)}
 const c=LOOK[pl].ray,A=pl===5?.34:pl===1?.4:pl===4?.5:.46;for(let i=0;i<LV;i++)if(pt[i]){const z=q.createLinearGradient(0,fy+fh*.74,0,fy+fh*1.05);z.addColorStop(0,rgb(c,A*(i+1)/LV));z.addColorStop(1,rgb(c,0));q.fillStyle=z;q.fill(pt[i])}};
/* a branch with its leaves, given its points in pixels */
const wide=(b,u)=>(5+b.th*13)*u*(.55+.45*Math.min(1,b.L/.25));
const drawStick=(q,b,p,u)=>{const w=wide(b,u)*(.35+.65*b.g);stick(q,p,w,b.stub?w*.72:w*.3,b.dead?'dead':BRW[b.w],1.3);if(b.stub){const n=p.length;oval(q,p[n-2],p[n-1],w*.34);inlay(q,'maple',0,1)}};
const drawTuft=(q,x,y,rx,ry,kind,sd,u,sw,al=1,layer=-1)=>{const L=LEAF[kind],A=rx*ry/(23*20*u*u),n=Math.round(L[3]*clamp(A,.55,2.3)),d=.5*u*1.12,imgs=LS[kind],m=q.getTransform();q.globalAlpha=al;if(layer<1&&LEAF[kind][0]!=='hair'){q.strokeStyle='rgba(84,52,32,.9)';q.lineWidth=1.6*u;q.beginPath();for(let i=1;i<n;i+=2){const a=i*2.4+sd,r=Math.sqrt((i+.4)/n);q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(a)*r*rx*.5,y+Math.sin(a)*r*ry*.5-3*u,x+Math.cos(a)*r*rx,y+Math.sin(a)*r*ry)}q.stroke()}for(let i=n-1;i>=0;i--){if(layer>=0&&(i<n*.5?1:0)!==layer)continue;const a=i*2.4+sd,r=Math.sqrt((i+.4)/n),h=hash(sd*13+i),X=x+Math.cos(a)*r*rx,Y=y+Math.sin(a)*r*ry,rot=a+(h-.5)*1.1+sw*(.5+h)*.22,c=Math.cos(rot)*d,s=Math.sin(rot)*d;q.setTransform(m.a*c,m.a*s,-m.a*s,m.a*c,m.a*X+m.e,m.a*Y+m.f);q.drawImage(imgs[(i+(sd|0))%imgs.length],-10,-40)}q.setTransform(m);q.globalAlpha=1};
/* a tuft in two layers, painted once and then only moved: quick on a phone */
const TUFT=new Map();const tuftIn=(q,x,y,rx,ry,kind,sd,u,sw,al,sc=1)=>{const v=sd%5|0,s=scale(),k=[kind,v,Math.round(rx/3),Math.round(ry/3),u.toFixed(2)].join();let t=TUFT.get(k);const w=rx+36*u,h=ry+36*u;if(!t){if(TUFT.size>140)TUFT.clear();t=[0,1].map(l=>{const[c,z]=mk(w*2,h*2,s);z.translate(w,h);drawTuft(z,0,0,rx,ry,kind,v,u,0,1,l);return c});TUFT.set(k,t)}q.save();q.translate(x,y);q.scale(sc,sc);q.globalAlpha=al;for(let l=0;l<2;l++){q.save();q.rotate(sw*(l?.075:-.045));q.translate(sw*(l?1.2:-.7)*u,0);q.drawImage(t[l],-w,-h,w*2,h*2);q.restore()}q.restore()};
const leafKind=(b,pl)=>b.dead?10:PLACE[pl].root?9:b.w;
const snowTuft=(q,x,y,rx,u)=>{q.beginPath();q.moveTo(x-rx,y);q.bezierCurveTo(x-rx,y-12*u,x-rx*.4,y-9*u,x-rx*.3,y-11*u);q.bezierCurveTo(x,y-20*u,x+rx*.5,y-15*u,x+rx*.55,y-9*u);q.bezierCurveTo(x+rx,y-11*u,x+rx*1.1,y,x+rx,y+1);q.quadraticCurveTo(x,y+7*u,x-rx,y);inlay(q,'holly',0,1.1)};
const drawLeaves=(q,b,p,g,pl,sw,al=1)=>{const cold=PLACE[pl].cold&&!WOOD[b.w].green,n=p.length/2,pt=t=>{const f=clamp(t,0,1)*(n-1),i=Math.min(n-2,f|0),u=f-i;return[mix(p[i*2],p[i*2+2],u),mix(p[i*2+1],p[i*2+3],u)]};if(cold){if(b.sn)for(let k=0;k<3;k++){const[x,y]=pt(.3+k*.32),r=.056*Math.min(1,.55+b.L*1.6);snowTuft(q,x,y-3*g.u,Math.min(r*g.fw,30*g.u),g.u)}return}
 const eaten=M&&b.i&&M.T.th.some(x=>x.b===b.i&&x.fed);for(let k=0;k<b.lf.length;k++){const[x,y]=pt(b.lf[k]),r=.034+b.L*.1,D=g===g0?tuftIn:drawTuft,sc=g===g0?.25+.75*b.g:-1;if(eaten){D(q,x,y,r*g.fw*.5,r*g.fh*.3,leafKind(b,pl),b.i*3+k,g.u*.6,sw,al*.8,sc);continue}D(q,x,y,r*g.fw*.98,Math.max(r*g.fh*.62,9*g.u),leafKind(b,pl),b.i*3+k,g.u,sw,al,sc)}};
const px=(Q,g)=>{const o=[];for(let i=0;i<Q.length;i+=2)o.push(g.fx+Q[i]*g.fw,g.fy+Q[i+1]*g.fh);return o};
/* a whole height of the tree in small, as it stands today */
const portrait=(pl,s)=>{const[c,q]=mk(s,s,2),g=geoFor(-s*.12,s*.02,s*1.24,s*1.0);g.u=s/390*1.2;bakeInto(q,pl,g,s,s,PLACE[pl].homes);const T=B.tree[pl]||(B.cur&&B.cur.pl===pl?B.cur.T:firstTree(pl,pl===SEED&&B.mine?B.mine.w[0]:-1)),G=lay(T,pl);rays(q,tufts(T,G,pl),pl,g,PLACE[pl].slant||0,26);for(const b of T.br)drawStick(q,b,px(G.get(b.i).P,g),g.u);for(const b of T.br)drawLeaves(q,b,px(G.get(b.i).P,g),g,pl,0);PLACE[pl].homes.forEach(([x,y],i)=>{q.save();q.translate(g.fx+x*g.fw,g.fy+y*g.fh);house(q,pl,i,1,g.u,x>.5);q.restore()});return c};
/* the branches move like things that weigh something */
const spring=dt=>{if(!M)return;G=lay(M.T,M.pl);const seen=new Set();for(const b of M.T.br){seen.add(b.i);const t=G.get(b.i).P;let v=V.get(b.i);if(!v){const p=b.g<.5&&b.p>=0&&V.get(b.p)?null:t.slice();V.set(b.i,v={p:p||t.map((_,i)=>t[i%2]),v:t.map(()=>0)});continue}const k=reduced?400:170/(1+b.L*2),d=reduced?40:9;for(let i=0;i<t.length;i++){v.v[i]+=((t[i]-v.p[i])*k-v.v[i]*d)*dt;v.p[i]+=v.v[i]*dt}}for(const i of V.keys())if(!seen.has(i))V.delete(i)};
const branchPx=b=>{const v=V.get(b.i);if(!v)return null;const p=px(v.p,g0),st=G.get(b.i),wind=PLACE[M.pl].wind||0,A=(reduced?.3:1)*g0.u*(1.1+wind*2+gale*13)*(.4+b.L*3),sh=ST.firm&&st&&st.st>1?1.6*g0.u*(reduced?.3:1):0;for(let i=2;i<p.length;i+=2){const t=i/(p.length-2);p[i]+=Math.sin(clock*(1.1+gale*3)+b.i*1.7)*A*t*t*.6+(sh?Math.sin(clock*38+b.i)*sh*t:0);p[i+1]+=Math.sin(clock*(1.4+gale*4)+b.i*2.3+t)*A*t*t+(sh?Math.cos(clock*43)*sh*t:0)}return p};
const onPx=(p,t)=>{const n=p.length/2,f=clamp(t,0,1)*(n-1),i=Math.min(n-2,f|0),u=f-i;return[mix(p[i*2],p[i*2+2],u),mix(p[i*2+1],p[i*2+3],u),Math.atan2(p[i*2+3]-p[i*2+1],p[i*2+2]-p[i*2])]};
/* a plate of pale wood with words on it */
const wrap=(q,s,w)=>{const o=[];let l='';for(const x of s.split(' ')){const t=l?l+' '+x:x;if(q.measureText(t).width>w&&l){o.push(l);l=x}else l=t}o.push(l);return o};
const FONT='Optima,Candara,"Gill Sans","Trebuchet MS",sans-serif';
const plate=(q,x,y,w,h,k='holly',r=9)=>{q.beginPath();q.roundRect(x,y,w,h,r);q.fillStyle='rgba(30,14,6,.35)';q.save();q.translate(2,4);q.fill();q.restore();q.fillStyle=ven(q,k,0,1);q.fill();q.strokeStyle='#2a170e';q.lineWidth=1.6;q.stroke();q.beginPath();q.roundRect(x+3,y+3,w-6,h-6,r-2);q.strokeStyle='rgba(90,47,30,.5)';q.lineWidth=1;q.stroke()};
const say=(t,x,y,d)=>{speech={t,x,y,at:0,d:d||2.2+t.length*.045}};
const bubbleAt=i=>{const c=M.cast[i],u=g0.u;if(c.h>=0){const[x,y]=PLACE[M.pl].homes[c.h];return[clamp(X(x),26*u,W-26*u),Y(y)-(82)*u]}if(c.g>=0){const x=M.T.th.find(x=>x.i===c.th),b=x&&find(M.T,x.b),p=b&&branchPx(b);if(!p)return c.w==='keep'?[X(TX(.45)),Y(.45)]:null;const[a,e]=onPx(p,x.t);return[clamp(a+24*u,36*u,W-36*u),Math.max(e-30*u,T0+66)]}if(c.w==='firm')return[X(TX(.56)),Y(.56)];return[X(c.x),Y(c.y)]};
const medal=(q,x,y,r,v,ok,f)=>{q.save();q.translate(x,y);oval(q,2,3,r);q.fillStyle='rgba(30,14,6,.35)';q.fill();oval(q,0,0,r);inlay(q,ok?'holly':'birch',0,1.6);q.lineWidth=r*.2;q.strokeStyle='rgba(60,34,20,.35)';q.beginPath();q.arc(0,0,r*.82,0,TAU);q.stroke();if(v>0){q.strokeStyle=ok?'#2f7a3c':'#d08a1e';q.beginPath();q.arc(0,0,r*.82,-1.57,-1.57+TAU*clamp(v,0,1));q.stroke()}f&&f(r/22);if(ok){q.translate(r*.72,r*.62);oval(q,0,0,r*.4);q.fillStyle='#2f7a3c';q.fill();q.strokeStyle='#fff';q.lineWidth=r*.13;q.lineCap='round';q.lineJoin='round';q.beginPath();q.moveTo(-r*.17,0);q.lineTo(-r*.03,r*.15);q.lineTo(r*.2,-r*.15);q.stroke()}q.restore()};
/* the thing that waits for a branch: a lantern, a rope, a kite */
const waits=(q,c,ok,u)=>{const x=X(c.x),y=Y(c.y);q.save();q.lineWidth=5.4*u;q.strokeStyle='rgba(34,19,13,.85)';if(!ok)q.setLineDash([9*u,6*u]);q.lineDashOffset=-clock*12;for(const s of[1,0]){if(!s){q.strokeStyle=ok?'#8fe08a':'#fff3c4';q.lineWidth=3*u}q.beginPath();q.ellipse(x,y,NEAR*g0.fw,NEAR*g0.fh,0,0,TAU);q.stroke()}q.setLineDash([]);q.translate(x,y);q.scale(u,u);const k=M.kind==='fest'?1:(M.n+(c.n||0))%3;q.rotate(Math.sin(clock*1.7+c.x*9)*.1);
 if(k===1){q.strokeStyle='#3a2013';q.lineWidth=1.4;q.beginPath();q.moveTo(0,-8);q.lineTo(0,3);q.stroke();if(ok){oval(q,0,15,24);q.fillStyle='rgba(255,226,130,.35)';q.fill()}pc(q,'M-9,4C-14,12 -12,24 -7,28H7C12,24 14,12 9,4Z',ok?'gold':'grey');for(const a of[-4,4])pc(q,`M${a-1},4L${a*1.5-1},28H${a*1.5+1}L${a+1},4Z`,'red',1.57,.4);pc(q,'M-7,1H7V5H-7Z','walnut')}
 else if(k===2){pc(q,'M0,-16L12,0L0,20L-12,0Z','red',.8);pc(q,'M0,-16L12,0L0,20Z','gold',.8);q.strokeStyle='#3a2013';q.lineWidth=1.4;q.beginPath();q.moveTo(0,20);q.quadraticCurveTo(8,28,0,36);q.stroke();for(const y of[26,34])pc(q,`M0,${y}l-6,-3v6ZM0,${y}l6,-3v6Z`,'blue',0,.7)}
 else{q.strokeStyle='#e9d7b0';q.lineWidth=3;q.beginPath();q.moveTo(0,-6);q.bezierCurveTo(12,14,-12,20,0,34);q.stroke();q.strokeStyle='#3a2013';q.lineWidth=1;q.stroke();oval(q,0,-2,6);q.lineWidth=3.4;q.strokeStyle='#8a6038';q.stroke()}q.restore()};
const small={undo:[.70,()=>HIST.length>0],graft:[.94,()=>B.have.length>1&&!M.graft&&M.pl!==0||B.have.length>1&&!M.graft&&total(B)>=5],bell:[.82,()=>(total(B)>0||M.t>90)&&half(M)&&!good(M)&&(M.cuts>=M.par||M.t>35)]};
const spotOf=k=>[X(TX(small[k][0])),Y(small[k][0])];
const drawSmall=(q,u)=>{const r=23;for(const k in small){if(!small[k][1]()||tray)continue;const[x,y]=spotOf(k);q.save();q.translate(x,y);oval(q,1.5,3,r);q.fillStyle='rgba(20,8,4,.5)';q.fill();oval(q,0,0,r);inlay(q,armed>=0&&k==='graft'?'gold':'birch',0,1.8);if(k==='undo'){q.strokeStyle='#2a170e';q.lineWidth=3;q.lineCap='round';q.beginPath();q.arc(1,1,9,-2.5,2.2);q.stroke();poly(q,[-13,-3,-3,-3,-8,-12]);q.fillStyle='#2a170e';q.fill()}else if(k==='bell'){q.scale(1.1,1.1);pc(q,'M-10,7C-6,3 -8,-10 0,-10C8,-10 6,3 10,7Z','gold',1.57);oval(q,0,9,2.6);inlay(q,'walnut',0,.8)}else{stick(q,[-9,9,-3,2,4,-4],5,3,BRW[B.pick],1);q.save();q.translate(4,-4);q.rotate(-.7);q.scale(.34,.34);q.drawImage(LS[B.pick][0],-6,-20,64,40);q.restore();pc(q,'M-9,-1L1,8L4,5L-6,-4Z','red',.7,.8)}q.restore()}};
const home=(q)=>{q.save();q.translate(29,T0+29);oval(q,1,2,20);q.fillStyle='rgba(20,8,4,.4)';q.fill();oval(q,0,0,20);inlay(q,'birch',0,1.6);stick(q,[0,14,0,-4],8,5,'walnut',1);stick(q,[0,4,-9,-3],4,2,'walnut',1);for(const[x,y,k]of[[-8,-5,'green'],[7,-3,'lime'],[0,-10,'deep']]){oval(q,x,y,6.4,5.4);inlay(q,k,x,.9)}q.restore()};
const drawHud=q=>{if(total(B)>0||M.pl>0)home(q);const x0=total(B)>0||M.pl>0?66:26,y=T0+29,n=Math.max(M.par,M.cuts),w=n*15+18+3*22;plate(q,x0-10,y-16,w+8,32,'birch',8);for(let i=0;i<n;i++){const used=i<M.cuts,over=i>=M.par;q.save();q.translate(x0+4+i*15,y);q.globalAlpha=used&&!over?.3:1;stick(q,[-3,8,0,0,3,-8],6,5,over?'red':'cherry',1);oval(q,3,-8,3,1.6);inlay(q,'maple',0,.7);q.restore()}const s=x0+n*15+10;for(let i=0;i<3;i++)acorn(q,s+8+i*22,y+1,.95,i<2||M.cuts<=M.par?1:0)};
const drawFall=(q,f)=>{q.save();q.translate(f.x,f.y);q.rotate(f.a);q.globalAlpha=clamp((f.d-f.t)*3,0,1);for(const s of f.s){drawStick(q,s.b,s.p,g0.u)}for(const s of f.s)drawLeaves(q,s.b,s.p,g0,M.pl,Math.sin(f.t*20)*2,clamp((f.d-f.t)*3,0,1));q.restore()};
/* the light is painted ten times smaller and stretched, which gives the shafts soft edges */
let SR=null;const softRays=(q,k)=>{const w=Math.ceil(W/10),h=Math.ceil(H/10);if(!SR||SR[2]!==w||SR[3]!==h)SR=[...mk(w,h,1),w,h];const z=SR[1];z.clearRect(0,0,w,h);z.save();z.scale(w/W,h/H);rays(z,F,M.pl,g0,k,W>700?72:46);z.restore();q.imageSmoothingEnabled=true;q.drawImage(SR[0],0,0,W,H)};
const drawDay=q=>{const pl=M.pl,u=g0.u,pf=PLACE[pl];q.drawImage(BG,0,0,W,H);const k=pf.sweep?Math.sin(clock*.55)*pf.sweep:pf.slant||0;softRays(q,k);q.drawImage(TR[0],TR[1],0,TR[2],H);
 const okH=new Set(),bad=new Set();M.cast.forEach((c,i)=>{if(c.h>=0)(ST[i]&&ST[i][0]?okH:bad).add(c.h)});
 pf.homes.forEach(([x,y],i)=>{const s=90*u;q.drawImage(HOUSE[i][bad.has(i)?0:1],X(x)-s/2,Y(y)-s*.92+3*u,s,s)});
 const pts=new Map();for(const b of M.T.br){const p=branchPx(b);if(p)pts.set(b.i,p)}
 for(const b of M.T.br){const p=pts.get(b.i);if(!p)continue;drawStick(q,b,p,u);if(b.p<0){const w=wide(b,u);oval(q,p[0]-(p[2]>p[0]?1:-1)*w*.1,p[1],w*.5,w*.78);inlay(q,LOOK[pl].bark,1.57,1.3)}
  if(!b.dead&&!b.stub||b.bd.length)for(const[t,s]of b.bd){if(PLACE[pl].cold)break;const[x,y,a]=onPx(p,t),w=wide(b,u)*.4*(1-t*.5),n=a+s*1.57;q.save();q.translate(x+Math.cos(n)*w,y+Math.sin(n)*w);q.rotate(a+s*.9);pc(q,'M-1,-3.4C5,-5 9,-2 11,0C9,2 5,5 -1,3.4Z','lime',0,.9);q.restore()}
  if(b.rb){const[x,y,a]=onPx(p,.3),w=wide(b,u)*.7;q.save();q.translate(x,y);q.rotate(a);q.fillStyle=ven(q,'red');q.strokeStyle=SEAM;q.lineWidth=1;q.beginPath();q.rect(-3*u,-w*.62,6*u,w*1.24);q.fill();q.stroke();poly(q,[0,-w*.6,-8*u,-w*.6-6*u,-8*u,-w*.6+1*u]);q.fill();q.stroke();poly(q,[0,-w*.6,8*u,-w*.6-6*u,8*u,-w*.6+1*u]);q.fill();q.stroke();q.restore()}
  if(ST.firm&&G.get(b.i)&&G.get(b.i).st>1){const[x,y]=onPx(p,.12);q.strokeStyle='#fff3d2';q.lineWidth=4*u;q.lineJoin='bevel';for(const w of[1,0]){if(!w){q.strokeStyle='#b02a1c';q.lineWidth=2*u}q.beginPath();q.moveTo(x-7*u,y-9*u);q.lineTo(x+1*u,y-4*u);q.lineTo(x-4*u,y+2*u);q.lineTo(x+5*u,y+9*u);q.stroke()}}}
 for(const b of M.T.br){const p=pts.get(b.i);if(p)drawLeaves(q,b,p,g0,pl,Math.sin(clock*1.6+b.i)*(1+gale*4))}
 M.cast.forEach((c,i)=>{if(c.w==='clear'&&!(ST[i]&&ST[i][0])){q.setLineDash([7*u,5*u]);for(const[k,l]of[['rgba(34,19,13,.85)',5],['#ffb9a4',2.8]]){q.strokeStyle=k;q.lineWidth=l*u;q.beginPath();q.ellipse(X(c.x),Y(c.y),ROOMY*g0.fw,ROOMY*g0.fh,0,0,TAU);q.stroke()}q.setLineDash([])}if(c.w==='reach')waits(q,c,ST[i]&&ST[i][0],u)});
 pf.homes.forEach(([x,y],i)=>{const w=WHO[pl][i];q.save();q.translate(X(x)+(x<.5?36:-36)*(y>.75?-1:1)*u,Y(y)+4*u);q.scale(u*.86,u*.86);person(q,w.k,okH.has(i)?1:bad.has(i)?(M.t>25?-1:0):(shine>0?1:0),clock+i,shine>0&&i%2);q.restore()});
 for(const x of M.T.th){const p=pts.get(x.b);if(!p)continue;const[a,b]=onPx(p,x.t);q.save();q.translate(a,b);q.scale(u*.95,u*.95);guest(q,x.k,clock,x.fed);q.restore()}
 /* where the saw would go, what would come down, and where the strength would go */
 const L=P&&P.b?{b:P.b,ci:P.ci,a:1}:look;if(L&&L.b&&!L.b.dead&&find(M.T,L.b.i)&&!(P&&P.bend)){const b=L.b,p=pts.get(b.i),t=cutsOf(b)[L.ci];if(p&&t!==undefined){const gone=under(M.T,b.i,t),w=wide(b,u)*(1-t*.6),A=L.a===undefined?1:L.a;q.save();q.globalAlpha=A;q.lineCap='round';q.lineJoin='round';const tr=(p,a)=>{q.beginPath();for(let j=0;j<=8;j++){const[x,y]=onPx(p,mix(a,1,j/8));q.lineTo(x,y)}};for(const[c,x]of[['rgba(255,250,224,.8)',10],['rgba(178,62,44,.95)',4]]){q.strokeStyle=c;q.lineWidth=(x)*u;tr(p,t);q.stroke();for(const z of gone){const r=pts.get(z.i);if(r){tr(r,0);q.stroke()}}}
  const[x,y,a]=onPx(p,t),nk=P&&P.saw?b.nk:b.nk||0;
  const h=ghostOf(L);if(h){q.setLineDash([5*u,5*u]);q.lineWidth=7*u;q.strokeStyle='rgba(30,60,30,.75)';for(const c of[0,1]){if(c){q.lineWidth=3.4*u;q.strokeStyle='#dff0b0'}q.beginPath();for(let i=0;i<h.length;i+=2)q.lineTo(h[i],h[i+1]);q.stroke()}q.setLineDash([]);const n=h.length;q.save();q.translate(h[n-2],h[n-1]);q.rotate(Math.atan2(h[n-1]-h[n-3],h[n-2]-h[n-4]));q.scale(1.5*u,1.5*u);pc(q,'M-3,0C0,-7 9,-6 12,0C9,6 0,7 -3,0Z','lime',0,.9);q.restore()}
  q.save();q.translate(x,y);q.rotate(a);const o=P&&P.saw?Math.sin(clock*26)*7*u:0;q.strokeStyle='#22130d';q.lineWidth=2.4*u;q.beginPath();q.moveTo(0,-w*.6);q.lineTo(0,-w*.6+w*1.2*clamp(nk,.02,1));q.stroke();
  if(!(P&&P.bend)){q.translate(0,-w*.6+w*1.2*clamp(nk,0,1)+o*.0);q.rotate(1.57);q.translate(-20*u+o,0);q.scale(u,u);if(Math.abs(a)>1.57)q.scale(1,-1);pc(q,'M-26,-3L30,-6V3L-26,2Z','silver',0,1.1);q.fillStyle='#22130d';for(let i=-24;i<29;i+=5){q.beginPath();q.moveTo(i,2.4);q.lineTo(i+2.5,6);q.lineTo(i+5,2.6);q.fill()}pc(q,'M-26,-7C-40,-10 -46,8 -30,9C-24,9 -24,3 -26,2Z','cherry',.3,1.2)}q.restore();
  if(P&&P.saw){const r=30*u,g=goldAt(B);q.lineCap='butt';q.lineWidth=9*u;q.strokeStyle='rgba(42,23,14,.75)';oval(q,x,y,r);q.stroke();q.lineWidth=6*u;q.strokeStyle='#f0b53a';q.beginPath();q.arc(x,y,r,-1.57+g*TAU,-1.57+TAU);q.stroke();q.strokeStyle=nk>=g?'#fffbe0':'#c98a5a';q.beginPath();q.arc(x,y,r,-1.57,-1.57+TAU*clamp(nk,0,1));q.stroke();if(nk>=g){q.globalAlpha=.5+.5*Math.sin(clock*30);q.lineWidth=3*u;q.strokeStyle='#fff';oval(q,x,y,r+8*u);q.stroke()}}
  q.restore()}}
 for(const f of falls)drawFall(q,f);
 for(const r of rings){const t=r.t/r.d;q.globalAlpha=1-t;q.strokeStyle=r.c||'#fff6dc';q.lineWidth=(r.w||5)*(1-t)*u;oval(q,r.x,r.y,r.r*u*(.3+.7*(1-(1-t)*(1-t))));q.stroke()}q.globalAlpha=1;
 q.save();q.beginPath();q.rect(13,13,W-26,H-26);q.clip();for(const b of bits){q.save();q.translate(b.x,b.y);q.rotate(b.a);q.globalAlpha=clamp((b.d-b.t)*2.5,0,1);if(b.k==='leaf'){q.scale(.5*u,.5*u);q.drawImage(LS[b.l][b.n%LS[b.l].length],-32,-20,64,40)}else if(b.k==='guest'){q.scale(u,u);if(b.keep){pc(q,'M-24,-34C-22,-62 22,-62 24,-34Q12,-40 0,-34Q-12,-40 -24,-34Z','lime',.2);q.strokeStyle='#3a2013';q.lineWidth=1;q.beginPath();q.moveTo(-23,-34);q.lineTo(0,-6);q.lineTo(23,-34);q.stroke()}guest(q,b.g,clock)}else{q.fillStyle=ven(q,b.v||'maple',b.a);q.fillRect(-b.s*u,-b.s*.4*u,b.s*2*u,b.s*.8*u)}q.restore()}q.restore();
 if(gale>.02){q.strokeStyle='rgba(255,255,255,.55)';q.lineWidth=2*u;for(let i=0;i<14;i++){const y=Y(hash(i)*.9),x=((clock*(700+hash(i+9)*500)+hash(i+3)*W*2)%(W*1.6))-W*.3;q.globalAlpha=gale*.8;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+60*u,y-10*u,x+120*u,y+4*u);q.stroke()}q.strokeStyle='rgba(190,215,235,.7)';q.lineWidth=1.4*u;q.beginPath();for(let i=0;i<60;i++){const x=(hash(i+50)*W*1.3+clock*400)%(W*1.2)-W*.1,y=(hash(i+90)*H+clock*900)%H;q.moveTo(x,y);q.lineTo(x+8*u,y+20*u)}q.stroke();q.globalAlpha=1}
 const lv=ST.lean||0;M.cast.forEach((c,i)=>{if(c.w==='reach')return;const p=bubbleAt(i),s=ST[i];if(!p||!s)return;const r=(c.g>=0?14:19)*u*(1+(c.hop||0)*.35);medal(q,p[0],p[1],r,s[1],s[0],z=>{if(c.w==='level')q.rotate(clamp(lv*4,-.7,.7));if(c.w==='keep'&&!M.T.th.some(x=>x.i===c.th)){sign(q,'keep',z);sign(q,'off',z*1.15);return}sign(q,c.g>=0&&s[0]&&c.w==='keep'?'keep':c.g>=0&&c.w==='keep'?GUEST[c.g].at&&M.T.th.some(x=>x.i===c.th)?signOf(GUEST[c.g].at,pl):'keep':signOf(c.w,pl),z)})});
 drawSmall(q,u);drawHud(q);if(tray)drawTray(q);
 if(speech){const s=speech,a=clamp(Math.min(s.at*6,(s.d-s.at)*5),0,1);q.font=`600 ${W>700?19:16}px ${FONT}`;const mw=Math.min(W-44,W>700?420:300),L=wrap(q,s.t,mw-26),lh=W>700?24:20,w=Math.max(...L.map(l=>q.measureText(l).width))+26,h=L.length*lh+18,x=clamp(s.x-w/2,16,W-w-16),y=clamp(s.y-h-14,T0+54,B0-60-h);q.globalAlpha=a;plate(q,x,y,w,h);poly(q,[clamp(s.x,x+16,x+w-16)-8,y+h-2,clamp(s.x,x+16,x+w-16)+8,y+h-2,clamp(s.x,x+16,x+w-16),y+h+10]);q.fillStyle=ven(q,'holly');q.fill();q.fillStyle='#2a170e';q.textAlign='left';q.textBaseline='middle';L.forEach((l,i)=>q.fillText(l,x+13,y+9+lh*(i+.5)));q.globalAlpha=1}
 drawHint(q)};
/* the shoot that would grow, before it does */
let GH=null;const ghostOf=L=>{const key=L.b.i+':'+L.ci+':'+M.cuts+':'+M.T.br.length+':'+HIST.length;if(!GH||GH.key!==key){const T=copy(M.T),b=find(T,L.b.i);for(const z of T.br)z.g=1;let p=null;if(b){const o=cut(T,b,L.ci,true,M.pl);if(o.born[0]){const g=lay(T,M.pl).get(o.born[0].i);if(g)p=px(g.P,g0)}}GH={key,p}}return GH.p};
/* graft tray: which wood to put on */
const trayAt=i=>{const n=B.have.length,c=W>700?n:Math.min(n,5),r=Math.floor(i/c),k=i%c,s=Math.min(62,(W-40)/c);return[W/2+(k-(Math.min(c,n-r*c)-1)/2)*s,Y(.80)+(r-(Math.ceil(n/c)-1)/2)*62,s]};
const drawTray=q=>{const n=B.have.length,a=trayAt(0),z=trayAt(n-1),c=W>700?n:Math.min(n,5),w=c*a[2]+16;plate(q,W/2-w/2,a[1]-36,w,z[1]-a[1]+92,'birch');B.have.forEach((k,i)=>{const[x,y]=trayAt(i);q.save();q.translate(x,y);oval(q,0,0,24);inlay(q,B.pick===k?'gold':'holly',0,1.4);stick(q,[-12,11,-2,2,7,-5],6,3,BRW[k],1);for(let j=0;j<3;j++){q.save();q.translate(5-j*5,-5+j*4);q.rotate(-.7+j*.9-.5);q.scale(.42,.42);q.drawImage(LS[k][j],-6,-20,64,40);q.restore()}q.restore()});q.fillStyle='#2a170e';q.font=`600 15px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText(WOOD_[B.pick][0]+'. '+WOOD_[B.pick][1],W/2,z[1]+40,w-14)};
/* ---------- the whole tree */
const MAP=[[.71,.75],[.26,.86],[.24,.61],[.76,.53],[.24,.37],[.76,.31],[.5,.135],[.77,.935]];
let MB=null,TH=[],wantPl=-1;
const mapR=()=>Math.min(W*.135,(B0-T0-50)*(W>900?.088:.082),92);
const mapXY=i=>{const[x,y]=MAP[i],w=Math.min(W,(B0-T0)*1.7);return[W/2+(x-.5)*w*(W>900?1.28:1),T0+30+y*(B0-46-T0-30)]};
const bakeMap=()=>{const d=scale(),[c,q]=mk(W,H,d),u=mapR()/62;const g={fx:0,fy:T0+30,fw:W,fh:B0-76-T0,u};const n=Math.max(2,Math.round(W/170));sheets(q,'honey',n,1.7);const gr=q.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,244,214,.5)');gr.addColorStop(1,'rgba(90,40,10,.35)');q.fillStyle=gr;q.fillRect(0,0,W,H);
 const gy=T0+30+(B0-76-T0)*.80;q.beginPath();q.moveTo(-9,H+9);for(let x=-9;x<=W+30;x+=24)q.lineTo(x,gy-Math.sin(x/W*3.1)*14*u);q.lineTo(W+30,H+9);q.closePath();inlay(q,'umber',.1,1.6,0,0,1.6);farTree(q,W-30*u,gy-4*u,.62*u+total(B)*.008*u,0,.85);
 const mx=W/2,Yb=T0+30+(B0-76-T0);stick(q,[mx,H+20,mx+6*u,gy,mx-8*u,mix(T0,Yb,.55),mx+5*u,mix(T0,Yb,.35),mx,mix(T0,Yb,.2)],92*u,34*u,'walnut',1.8);for(let i=0;i<8;i++){if(i===7&&!B.end)continue;const[x,y]=mapXY(i),r=mapR(),y0=i===1?y-r*.6:y+r*(i===0?1:.95),A=i===6?mx:mx+(x<mx?-14:14)*u;if(i===7||i===6)continue;stick(q,[A,y0+(i===1?-r*.3:r*.35),mix(A,x,.5),y0+r*.05,x,y],26*u,14*u,i===1?'oak':'walnut',1.5)}for(const s of[-1,1])for(let k=0;k<3;k++)stick(q,[mx+s*24*u,gy+20*u,mx+s*(60+k*40)*u,gy+(34+k*20)*u,mx+s*(80+k*75)*u,gy+(80+k*8)*u],18*u,4*u,'oak',1.3);
 const r=rng(8),N=W>700?52:34;for(let i=0;i<N;i++){const k=Math.floor(r()*7),[x,y]=mapXY([0,2,3,4,5,6,6][k]),R=mapR(),a=r()*TAU,X=x+Math.cos(a)*R*(1.15+r()*.5),Y=y+Math.sin(a)*R*(1.0+r()*.45);if(Y>gy)continue;drawTuft(q,X,Y,R*.42,R*.3,[0,0,3,4,6,1,2][k],i*3.1,u*1.0,0)}
 for(let i=0;i<8;i++){if(i===7&&!(B.end&&B.mine))continue;const[x,y]=mapXY(i),R=mapR(),up=isUp(B,i);oval(q,x+2,y+5,R*1.08);q.fillStyle='rgba(30,14,6,.4)';q.fill();oval(q,x,y,R*1.1);inlay(q,'cherry',.4,1.6);oval(q,x,y,R*1.02);inlay(q,'holly',0,1);q.save();oval(q,x,y,R*.97);q.clip();if(up){if(!TH[i])TH[i]=portrait(i,R*2);q.drawImage(TH[i],x-R,y-R,R*2,R*2)}else{q.fillStyle=ven(q,LOOK[i].sky,.2,1.4);q.fillRect(x-R,y-R,R*2,R*2);q.fillStyle='rgba(30,16,10,.35)';q.fillRect(x-R,y-R,R*2,R*2);stick(q,[x,y+R,x,y-R*.2],R*.4,R*.25,'ink',1);for(const s of[-1,1])stick(q,[x,y+R*.1,x+s*R*.5,y-R*.3],R*.14,R*.05,'ink',1)}q.restore();oval(q,x,y,R*.97);q.strokeStyle=SEAM;q.lineWidth=1.5;q.stroke()}
 band(q,W,H);MB=c};
const label=(q,t,x,y,s=15,k='birch')=>{q.font=`600 ${s}px ${FONT}`;const w=q.measureText(t).width+16;plate(q,x-w/2,y-s*.8,w,s*1.6,k,7);q.fillStyle='#2a170e';q.textAlign='center';q.textBaseline='middle';q.fillText(t,x,y+1);return w};
const drawMap=q=>{if(!MB)bakeMap();q.drawImage(MB,0,0,W,H);const R=mapR();for(let i=0;i<8;i++){if(i===7&&!(B.end&&B.mine))continue;const[x,y]=mapXY(i),up=isUp(B,i),open=up&&B.days[i]<PLACE[i].days;if(open){const t=(clock*.7+i*.3)%1;q.globalAlpha=1-t;q.strokeStyle='#fff6dc';q.lineWidth=5*(1-t);oval(q,x,y,R*(1.08+t*.28));q.stroke();q.globalAlpha=1}
  if(mapK===i){q.strokeStyle='#b02a1c';q.lineWidth=5;oval(q,x,y,R*1.12);q.stroke()}if(wantPl===i){q.strokeStyle='#f0b53a';q.lineWidth=6;q.beginPath();q.arc(x,y,R*1.06,clock*5,clock*5+2);q.stroke()}
  if(i<SEED){if(up){const n=PLACE[i].days,s=Math.min(.62,R/90),gap=R*.36;const yy=y+R*.80-(R<45?12:0);plate(q,x-gap*n/2-4,yy,gap*n+8,20,'birch',7);for(let k=0;k<n;k++)acorn(q,x+(k-(n-1)/2)*gap,yy+10,s*(B.stars[i][k]===3?1.05:.9),B.stars[i][k]?1:0)}else{const k=PLACE[i].at-total(B);label(q,k+' more',x,y+R*.12,R<50?13:15)}}
  q.font=`600 ${R<50?13:16}px ${FONT}`;if(up)label(q,PLACE_[i][0],clamp(x,q.measureText(PLACE_[i][0]).width/2+24,W-q.measureText(PLACE_[i][0]).width/2-24),y-R*1.02,R<50?13:16)}
 plate(q,18,T0+12,86,34,'birch');acorn(q,38,T0+29,1.05);q.fillStyle='#2a170e';q.font=`600 19px ${FONT}`;q.textAlign='left';q.textBaseline='middle';q.fillText(B.nuts,54,T0+30);
 if(total(B)>1){const[x,y]=benchXY(),can=MAKE.some((_,i)=>canMake(B,i));oval(q,x+2,y+4,28);q.fillStyle='rgba(20,8,4,.45)';q.fill();oval(q,x,y,28);inlay(q,can?'gold':'birch',0,1.8);q.save();q.translate(x,y);q.scale(.8,.8);pc(q,'M-22,2H22V8H-22Z','oak');pc(q,'M-16,8h5v14h-5ZM11,8h5v14h-5Z','walnut');pc(q,'M-12,-6H10L15,2H-12Z','cherry');pc(q,'M-6,-6C-8,-14 0,-14 -1,-6Z','walnut');pc(q,'M3,-14H7L6,0H2Z','silver');q.restore();if(can){oval(q,x+20,y-20,8);q.fillStyle='#b02a1c';q.fill()}}
 drawHint(q)};
const benchXY=()=>[W/2,B0-46-34];
/* ---------- what it was reaching for */
const endLines=[[1,5.5,'Every night, one branch went east. You cut it back. It went east.'],[6.5,11,'Look. On the far hill.'],[12.5,18,'Another tree. Nobody has ever been its gardener.'],[19.5,25,'They had been waving for two hundred years. Nobody told them it was waving.'],[26,33,'There are people over there. One of them is buttering a cat.']];
let endT=0,EB=null;const drawEnd=q=>{const t=endT,u=Math.min(W/390,(B0-T0)/600,2)*1.1,gy=T0+(B0-T0)*.74;if(!EB||EB.width!==cv.width){const[c,z]=mk(W,H,scale());const n=Math.max(2,Math.round(W/170));sheets(z,'dawn',n,1.7);const g=z.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(60,40,90,.45)');g.addColorStop(.7,'rgba(255,240,200,.4)');z.fillStyle=g;z.fillRect(0,0,W,H);const sx=W*.5,sy=gy-10*u,s=54*u;for(let i=0;i<28;i++){const a=-i*Math.PI/27;poly(z,[sx+Math.cos(a-.03)*s*1.15,sy+Math.sin(a-.03)*s*1.15,sx+Math.cos(a)*s*(i%2?2.4:3.4),sy+Math.sin(a)*s*(i%2?2.4:3.4),sx+Math.cos(a+.03)*s*1.15,sy+Math.sin(a+.03)*s*1.15]);inlay(z,'gold',a,.8)}oval(z,sx,sy,s);inlay(z,'gold',0,1.6);z.beginPath();z.moveTo(-9,H+9);z.lineTo(-9,gy-34*u);z.bezierCurveTo(W*.25,gy-46*u,W*.3,gy+60*u,W*.5,gy+62*u);z.bezierCurveTo(W*.7,gy+60*u,W*.75,gy-46*u,W+9,gy-34*u);z.lineTo(W+9,H+9);z.closePath();inlay(z,'green',.1,1.8,0,0,1.6);band(z,W,H);EB=c}
 q.drawImage(EB,0,0,W,H);const wake=smooth((t-17)/6),side=(s,aw,sd)=>{const x0=W/2+s*W*.40,y0=gy-34*u,hh=Math.min(260*u,(gy-T0)*.74),top=y0-hh;stick(q,[x0,y0+14*u,x0-s*4*u,mix(y0,top,.4),x0+s*3*u,mix(y0,top,.8),x0,top],44*u,12*u,s<0?'walnut':'oak',1.5);const T=[];for(let i=0;i<11;i++){const z=i%2?1:-1,f=.30+i*.062,y=mix(y0,top,f),L=(i%2===(s<0?1:0)?.13:.20)*W*(1.05-f*.4);const x1=x0+z*L,y1=y-(26+i*3)*u;stick(q,[x0,y,(x0+x1)/2,y-(8+i)*u,x1,y1],11*u,4*u,s<0?'cherry':'oak',1.1);T.push([x1,y1,i],[(x0+x1)/2,y-(14+i)*u,i+20])}T.push([x0,top,40]);for(const[x,y,i]of T){const d=clamp(aw*1.8-(s>0?(x-W*.5)/(W*.5):0)*.8,0,1);if(d>.02)tuftIn(q,x,y,30*u,22*u,[0,3,4,2,0,6][(i+sd)%6],i*3+sd,u*1.05,Math.sin(clock*1.5+i),1,d)}for(let i=0;i<4;i++){const y=mix(y0,top,.12+i*.2),x=x0+(i%2?1:-1)*24*u,on=s<0||wake>.3+i*.16;q.save();q.translate(x,y);house(q,s<0?i:i+2,i,on,u*.42,i%2);q.restore()}};
 side(-1,1,0);side(1,wake,3);const a=smooth((t-7)/7),y=gy-34*u-150*u*Math.min(1,(gy-T0)*.74/(260*u)),bx=W/2;for(const[s,k,c]of[[-1,a,'cherry'],[1,smooth((t-13)/4),'oak']]){if(k<=0)continue;const x0=W/2+s*W*.40,x1=mix(x0,bx,k);const L=[];for(let i=0;i<7;i++){const f=i/6;L.push(mix(x0,x1,f),y-Math.sin(f*2.2*k)*20*u)}stick(q,L,13*u,4*u,c,1.2);if(s<0||wake>.1)for(let i=2;i<7;i+=2)tuftIn(q,L[i*2],L[i*2+1],17*u,12*u,s<0?0:3,i,u*.8,Math.sin(clock*2+i),1,k)}
 if(t>17){const f=clamp((t-17)/1.4,0,1);q.globalAlpha=1-f;q.strokeStyle='#fffbe0';q.lineWidth=10*u*(1-f);oval(q,bx,y-15*u,120*u*f);q.stroke();q.globalAlpha=1;for(let i=0;i<9;i++){const f=((clock*.16+i/9)%1),x=mix(W*.14,W*.86,f),yy=y-18*u+Math.sin(f*Math.PI)*26*u;if(t>19){q.save();q.translate(x,yy+12*u);oval(q,0,0,5*u,6.5*u);inlay(q,i%2?'gold':'red',0,1);q.restore()}}}
 for(const[a,b,s]of endLines)if(t>a&&t<b){q.globalAlpha=clamp(Math.min(t-a,b-t)*2,0,1);const f=W>700?23:18;q.font=`600 ${f}px ${FONT}`;const L=wrap(q,s,Math.min(W-70,560)),h=L.length*f*1.3+22,w=Math.max(...L.map(l=>q.measureText(l).width))+34;plate(q,W/2-w/2,T0+58,w,h);q.fillStyle='#2a170e';q.textAlign='center';q.textBaseline='middle';L.forEach((l,i)=>q.fillText(l,W/2,T0+69+f*1.3*(i+.5)));q.globalAlpha=1}};
const drawHint=q=>{if(hintA<=0||!hint)return;const{x,y}=hint,t=hintT,a=hintA;if(hint.k==='tap')hand(q,x,y,t%.9>.55,a);else if(hint.k==='press'){const c=t%2.1,d=c>.4&&c<1.6;hand(q,x,y,d,a);if(d){q.globalAlpha=a;q.strokeStyle='#fff6dc';q.lineWidth=5;q.beginPath();q.arc(x,y,30,-1.57,-1.57+TAU*clamp((c-.4)/1.1,0,1));q.stroke();q.globalAlpha=1}}else{const f=smooth((t%1.7)/1.1),d=hint.d*70*f;q.globalAlpha=a*.8;q.strokeStyle='#fff6dc';q.lineWidth=6;q.lineCap='round';q.beginPath();q.moveTo(x,y);q.lineTo(x+d,y);q.stroke();q.globalAlpha=1;hand(q,x+d,y,1,a*clamp((1.7-t%1.7)*4,0,1))}};
const sndIcon=()=>{const b=document.getElementById('snd'),[c,q]=mk(46,46,2);c.style.cssText='width:46px;height:46px;display:block';oval(q,23,23,19);inlay(q,'birch',0,1.5);pc(q,'M12,19H17L24,12V34L17,27H12Z','walnut');q.strokeStyle='#2a170e';q.lineWidth=2.4;q.lineCap='round';if(B.mute){q.beginPath();q.moveTo(28,19);q.lineTo(35,27);q.moveTo(35,19);q.lineTo(28,27);q.stroke()}else for(const r of[5,10]){q.beginPath();q.arc(25,23,r,-.8,.8);q.stroke()}b.replaceChildren(c)};
const draw=()=>{const s=scale();cx.setTransform(s,0,0,s,0,0);if(mode==='day'&&M)drawDay(cx);else if(mode==='map')drawMap(cx);else if(mode==='end')drawEnd(cx)};

/* ---------- state */
const KEY='one-branch-1';let B,on=false,raf=0,prev=0,panel='',HIST=[],lastSave=0,only=0,idle=0,doneT=-1,after=[],stFrame=0,SOL=null,solG=null,solKey='',undos=0,cardAt=0,strokeT=0,growing=false,GEN=[],READY=[],TAKE=null,entered=0,res=null,slowF=0;
try{B=mend(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){B=mend(null)}
const save=()=>{try{if(M)B.cur=res&&res.m===M?null:M;if(P&&P.b0!==undefined&&P.b&&M){const k=P.b.b;P.b.b=P.b0;localStorage.setItem(KEY,JSON.stringify(B));P.b.b=k}else localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
const live=t=>{document.getElementById('live').textContent=t};
const buzz=n=>{if(navigator.vibrate&&!reduced)try{navigator.vibrate(n)}catch(e){}};
const start=(m,back)=>{M=m;res=null;mode='day';panel='';cardEl.hidden=true;HIST=M.h=Array.isArray(m.h)?m.h:[];V.clear();falls=[];bits=[];rings=[];speech=null;look=null;armed=-1;tray=0;doneT=-1;gale=0;shine=0;idle=0;SOL=null;solKey='';undos=0;GH=null;entered=clock;for(const c of M.cast)delete c.hop;bake();spring(.016);judge(1);if(!back&&total(B)>0)greet();save()};
const greet=()=>{const i=M.cast.findIndex((c,i)=>ST[i]&&!ST[i][0]);if(i>=0)talk(i)};
const talk=i=>{const c=M.cast[i],p=bubbleAt(i);if(!p)return;let t;if(c.h>=0){const w=WHO[M.pl][c.h];t=ST[i]&&ST[i][0]?w.ok:w[c.w]||w.ok}else if(c.g>=0)t=GSAY[c.g];else t=c.w==='firm'?SAYFIRM:SAYREACH[M.kind==='fest'?1:[0,1,2][(M.n+(c.n||0))%3]];say(t,p[0],p[1]-14*g0.u)};
/* looks at every wish again; tells when one is granted or lost */
const judge=first=>{const s=stand(M,M.T,G);F=tufts(M.T,G,M.pl);s.firm=M.cast.some(c=>c.w==='firm');s.lean=lean(M.T,G);growing=M.T.br.some(b=>b.g<1);if(!first&&!growing&&!(P&&P.bend))s.forEach((x,i)=>{const o=OK[i];if(o!==undefined&&o!==x[0]){if(x[0]){const p=bubbleAt(i),n=s.filter(x=>x[0]).length;M.cast[i].hop=1;SND.wish(n);buzz(12);if(p){ring(p[0],p[1],46,'#fff6dc',6);chips(p[0],p[1],7,'gold')}const c=M.cast[i];if(c.h>=0&&!speech&&total(B)>0&&!s.every(x=>x[0]))say(WHO[M.pl][c.h].ok,p[0],p[1]-14*g0.u)}else SND.lose()}OK[i]=x[0]});else if(first){OK=s.map(x=>x[0])}ST=s;
 if(!first&&doneT<0&&!growing&&!P&&s.every(x=>x[0]))finish(1)};
let OK=[];
const ring=(x,y,r,c,w)=>rings.push({x,y,r,c,w,t:0,d:.6});
const chips=(x,y,n,v)=>{for(let i=0;i<n;i++)bits.push({k:'chip',v,x,y,vx:(Math.random()-.5)*220,vy:-60-Math.random()*190,a:Math.random()*6,va:(Math.random()-.5)*14,s:2+Math.random()*3,t:0,d:.9+Math.random()*.4,gr:620})};
const flutter=(x,y,l,n,r)=>{for(let i=0;i<n;i++)bits.push({k:'leaf',l,n:i,x:x+(Math.random()-.5)*r,y:y+(Math.random()-.5)*r*.6,vx:(Math.random()-.5)*90,vy:-30-Math.random()*60,a:Math.random()*6,va:(Math.random()-.5)*5,t:0,d:1.6+Math.random(),gr:130,sw:1})};
/* ---------- doing things */
const snap=()=>JSON.stringify([M.T,M.cuts,M.wood,M.torn,M.graft]);
const keepStep=()=>{HIST.push(snap());/* the very first state is never thrown away */if(HIST.length>24)HIST.splice(1,1)};
const restore=s=>{const[t,c,w,n,g]=JSON.parse(s);M.T=t;M.cuts=c;M.wood=w;M.torn=n;M.graft=g;for(const b of M.T.br){b.g=1;b.nk=Math.min(b.nk,.6)}look=null;GH=null;spring(.016);judge()};
const undo=()=>{if(!HIST.length)return;restore(HIST.pop());undos++;SND.back();const[x,y]=spotOf('undo');ring(x,y,40);idle=0;save()};
const doCut=(b,ci,clean)=>{keepStep();const p=branchPx(b)||px(G.get(b.i).P,g0),t=cutsOf(b)[ci],pieces=[],take=(z,a,pp)=>{const q=[];for(let i=0;i<N;i++){const[x,y]=onPx(pp,mix(a,1,i/(N-1)));q.push(x,y)}pieces.push({b:{...z,stub:0,g:1,L:z.L*(1-a),lf:z.lf.filter(s=>s>=a).map(s=>(s-a)/(1-a))},p:q})};take(b,t,p);for(const z of under(M.T,b.i,t)){const pp=branchPx(z);if(pp)take(z,0,pp)}
 let mx=0,my=0,n=0;for(const s of pieces)for(let i=0;i<s.p.length;i+=2){mx+=s.p[i];my+=s.p[i+1];n++}mx/=n;my/=n;for(const s of pieces)for(let i=0;i<s.p.length;i+=2){s.p[i]-=mx;s.p[i+1]-=my}
 const T=M.T,dead=b.dead,o=cut(T,b,ci,clean,M.pl);for(const z of o.born){z.g=.02}
 const size=dead?1:(o.b.L*(1-t)>.2?2:1)+(clean?0:-0);if(!dead){M.cuts++;if(clean||size>1)M.wood[b.w]+=size-(clean?0:1);B.seen.cut=(B.seen.cut||0)+1;if(!clean)M.torn++}else B.seen.snap=(B.seen.snap||0)+1;
 const side=mx<W/2?-1:1;falls.push({s:pieces,x:mx,y:my,vx:side*(14+Math.random()*24),vy:dead?-40:10,a:0,va:side*(.25+Math.random()*.7),t:0,d:3,big:o.b.L});const[x,y]=onPx(p,t);chips(x,y,dead?6:12,BRW[b.w]);flutter(mx,my,leafKind(o.b,M.pl),dead?5:9,60*g0.u);ring(x,y,dead?30:44,clean?'#fff6dc':'#e07a4a',clean?6:4);
 for(const z of o.th)bits.push({k:'guest',g:z.k,keep:GUEST[z.k].keep,x:onPx(p,z.t)[0],y:onPx(p,z.t)[1],vx:GUEST[z.k].keep?side*20:side*160,vy:GUEST[z.k].keep?20:-240,a:0,va:0,t:0,d:3,gr:GUEST[z.k].keep?20:300});
 dead?SND.snap():SND.crack(o.b);buzz(dead?8:20);if(o.born.length)setTimeout(()=>{if(on)SND.grow()},380);if(!clean&&total(B)>0)say(TEAR[M.torn%2],x,y-30*g0.u,2.2);look=null;GH=null;idle=0;spring(.016);save()};
const shakeOff=b=>{keepStep();b.sn=0;GH=null;B.seen.shake=(B.seen.shake||0)+1;const p=branchPx(b);if(p)for(const t of[.3,.62,.94]){const[x,y]=onPx(p,t);for(let i=0;i<6;i++)bits.push({k:'chip',v:'holly',x:x+(Math.random()-.5)*40,y,vx:(Math.random()-.5)*50,vy:Math.random()*60,a:0,va:3,s:3+Math.random()*4,t:0,d:1.1,gr:500})}const v=V.get(b.i);if(v)for(let i=3;i<v.v.length;i+=2)v.v[i]-=.5;SND.shake();save()};
const graftOn=b=>{keepStep();b.w=B.pick;b.dead=0;if(WOOD[b.w].green)b.sn=0;GH=null;M.graft=1;armed=-1;B.seen.graft=1;const p=branchPx(b);if(p){const[x,y]=onPx(p,.5);ring(x,y,70,'#f0b53a',8);flutter(x,y,b.w,12,80*g0.u)}SND.graft();save()};
/* ---------- the end of a morning */
const finish=all=>{doneT=0;P=null;armed=-1;tray=0;look=null;speech=null;M.all=all;if(all){shine=1;SND.all();buzz(30);for(const h of PLACE[M.pl].homes)chips(X(h[0]),Y(h[1])-50*g0.u,8,['gold','red','blue','pink'][Math.floor(Math.random()*4)])}if(M.kind==='fest'&&all)setTimeout(()=>{if(on)SND.feast()},700)};
const closing=dt=>{const storm=M.cast.some(c=>c.w==='firm')&&!(M.kind==='last'),D=storm?5.2:M.kind==='fest'?3.4:1.7;const was=doneT;doneT+=dt;if(storm){gale=reduced?.12:smooth(doneT-.6)*smooth((4.6-doneT)*1.4);if(was<.6&&doneT>=.6)SND.gust();if(was<1.8&&doneT>=1.8)SND.thunder();if(was<2.4&&doneT>=2.4){SND.gust();if(!M.all){const L=lay(M.T,M.pl);for(const b of M.T.br.filter(b=>L.get(b.i).st>1))if(find(M.T,b.i)){const c=M.cuts;doCut(b,0,true);M.cuts=c}HIST.length=0}}}
 if(shine>0&&Math.random()<dt*(M.kind==='fest'?26:9)&&!reduced)flutter(Math.random()*W,Y(-.03),[0,3,3,6][Math.floor(Math.random()*4)],1,10);
 if(doneT>=D){gale=0;const m=M,r=close(B,m);res={r,m};TH[m.pl]=null;MB=null;READY=[];GEN=[];after=[];if(r.end)after.push(['end']);else{if(r.place)after.push(['place',m.pl]);for(const g of r.gifts)after.push(['gift',g]);}save();resultCard(m,r)}};
/* ---------- cards: few words, nothing starts by itself */
const el=(tag,cls,txt,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;for(const k of kids)if(k)e.appendChild(k);return e};
const btn=(cls,txt,act,...kids)=>{const b=el('button',cls,txt,...kids);b.addEventListener('click',()=>{if(clock-cardAt<.22)return;wake();act()});return b};
const pic=(w,h,f,s=1)=>{const[c,q]=mk(w,h,2);f(q);c.style.width=w*s+'px';c.style.height=h*s+'px';return c};
const show=(name,wide,...kids)=>{const same=panel===name;panel=name;cardAt=same?-9:clock;P=null;const bg=el('canvas','bg'),b=el('div','pl'+(wide?' wide':'')+(same?'':' in'),'',bg,...kids);cardEl.replaceChildren(b);cardEl.hidden=false;bg.width=460;bg.height=300;const q=bg.getContext('2d');q.fillStyle=ven(q,'maple',0,1.6);q.fillRect(0,0,460,300);q.fillStyle='rgba(255,246,222,.45)';q.fillRect(0,0,460,300);cardEl.style.justifyContent=name==='result'?'flex-end':'center'};
const acorns=n=>pic(150,54,q=>{for(let i=0;i<3;i++)acorn(q,30+i*45,27,i<n?1.9:1.6,i<n?1:0)});
const logs=w=>{const d=el('div','r');w.forEach((n,i)=>{if(n)d.append(el('span','','',pic(34,24,q=>{stick(q,[3,17,28,7],11,10,BRW[i],1);oval(q,28,7,3,5);inlay(q,'maple',0,.8)}),el('span','','+'+n)))});return d};
const resultCard=(m,r)=>{const happy=m.cast.filter((c,i)=>c.h>=0&&ST[i]&&ST[i][0]),c=happy[(m.n+m.pl)%Math.max(1,happy.length)],who=c?WHO[m.pl][c.h]:null,row=el('div','r');if(who)row.append(pic(44,62,q=>{q.translate(22,57);q.scale(1.12,1.12);person(q,who.k,1,.8)}));row.append(el('p','','“'+(who?who.ok:'It will grow back. It always does.')+'”'));row.style.flexWrap='nowrap';
 const why=!r.all?'Not everybody got their wish. That is villages.':r.st===2?'Everybody is happy. '+m.par+(m.par>1?' cuts':' cut')+' would have done it.':m.kind==='storm'?'The wind came. Nothing fell.':'';
 show('result',0,acorns(r.st),who?row:null,why?el('div','s',why):null,r.wood.some(x=>x)?logs(r.wood):null,el('div','foot','',btn('b','Next',next)));for(let i=0;i<r.st;i++)setTimeout(()=>{if(on)SND.acorn(i)},160+i*170);live(why||'Everybody is happy.')};
const next=()=>{const a=after.shift();if(!a){res=null;M=null;/* the second and third mornings follow at once, so nobody has to choose anything yet */if(total(B)<2&&B.days[0]<PLACE[0].days){TAKE=0;mode='wait';panel='';cardEl.hidden=true;M=null;return}toMap();return}
 if(a[0]==='end'){M=null;mode='end';endT=0;panel='';cardEl.hidden=true;SND.end();return}
 if(a[0]==='place'){const p=a[1];show('place',0,pic(170,170,q=>{q.save();oval(q,85,85,80);q.clip();q.drawImage(portrait(p,170),0,0,170,170);q.restore();oval(q,85,85,80);q.lineWidth=5;q.strokeStyle='#5a2f1e';q.stroke()}),el('h2','',PLACE_[p][0]),el('p','','has all the light it wants, and all the shade. It will stay as you left it.'),el('div','foot','',btn('b','Next',next)));SND.all();return}
 if(a[0]==='gift'){const w=a[1];show('gift',0,pic(170,120,q=>{stick(q,[14,100,60,70,110,52,156,28],18,7,BRW[w],1.6);for(const[x,y]of[[62,58],[100,40],[142,22],[118,66]])drawTuft(q,x,y,24,17,w,x,1.1,0)}),el('h2','',WOOD_[w][0]),el('p','',WOOD_[w][1]+'.'),el('div','s','Once a morning, you can graft it onto any branch.'),el('div','foot','',btn('b','Next',next)));SND.graft();return}};
const toMap=()=>{if(M&&doneT<0)save();M=null;mode='map';panel='';cardEl.hidden=true;wantPl=-1;speech=null;MB=null;idle=0;save();live('The whole tree. '+total(B)+' mornings done.')};
/* the workshop */
let pickM=-1,shelfP=0,planing=null;
const bench=()=>{const pg=Math.floor(MAKE.length/8),G=el('div','g');if(W>700)G.style.gridTemplateColumns='repeat(8,1fr)';const from=W>700?0:shelfP*8,to=W>700?MAKE.length:from+8;for(let i=from;i<to;i++){const own=B.made.includes(i),can=canMake(B,i);G.append(btn('c'+(pickM===i?' on':''),'',()=>{pickM=i;SND.tap();bench()},pic(66,66,q=>{q.translate(33,34);q.globalAlpha=own?1:can?.85:.3;q.save();thing(q,i);q.restore();q.globalAlpha=1;if(can){q.beginPath();q.arc(24,-24,6,0,TAU);q.fillStyle='#b02a1c';q.fill()}})))}
 const i=pickM,own=i>=0&&B.made.includes(i),have=el('div','r s');if(i>=0&&!own)for(const[w,n]of MAKE[i].n)have.append(el('span','','',pic(26,20,q=>{stick(q,[3,15,25,7],10,9,BRW[w],1)}),el('span','',WOOD_[w][0]+' '+Math.min(B.wood[w],n)+' of '+n)));else B.wood.forEach((n,w)=>{if(n)have.append(el('span','','',pic(26,20,q=>{stick(q,[3,15,25,7],10,9,BRW[w],1)}),el('span','',WOOD_[w][0]+' '+n)))});
 show('bench',1,G,el('h2','',i<0?'The workshop':MAKE_[i][0]),el('div','s',i<0?'Nothing that comes down is wasted.':own?MAKE_[i][1]+'.':MAKE[i].does?MAKE_[i][1]+'.':'For somebody upstairs.'),have,el('div','foot','',W>700?null:btn('b q','Page '+(shelfP+1)+' of 2',()=>{shelfP=1-shelfP;pickM=-1;bench()}),i>=0&&canMake(B,i)?btn('b','Make it',()=>plane(i)):null,btn('b q','Back',toMap)))};
/* making: slide sideways, three long shavings, and it is there */
const plane=i=>{const w=MAKE[i].n[0][0],[c,q]=mk(300,190,2);c.style.cssText='width:100%;max-width:420px;touch-action:none;flex:0 1 auto;min-height:0;object-fit:contain';planing={i,k:0,p:0,x:0,c,q,w,cur:[],dir:0,idle:0};c.addEventListener('pointerdown',e=>{if(planing){planing.id=e.pointerId;planing.lx=e.clientX;planing.idle=0;wake();try{c.setPointerCapture(e.pointerId)}catch(z){}}});c.addEventListener('pointermove',e=>{const p=planing;if(!p||p.id!==e.pointerId||p.k>=3)return;const d=(e.clientX-p.lx)/Z/c.clientWidth;p.lx=e.clientX;p.go(d)});planing.go=d=>{const p=planing;if(!p||p.k>=3)return;p.x=clamp(p.x+d*1.25,0,1);p.idle=0;p.p+=Math.abs(d)*1.0;if(Math.abs(d)>.004&&clock-(p.s||0)>.13){p.s=clock;SND.plane(p.k);p.cur.push({x:p.x,t:0,a:Math.random()})}if(p.p>=1){p.p=0;p.k++;SND.wish(p.k);buzz(12);if(p.k>=3){make(B,p.i);save();SND.all();p.done=clock;foot.replaceChildren(btn('b','Lovely',()=>{planing=null;pickM=-1;bench()}));ttl.textContent=MAKE_[p.i][0];sub.textContent=MAKE_[p.i][1]+'.'}}};const end=e=>{if(planing&&planing.id===e.pointerId)planing.id=-1};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
 const ttl=el('h2','','\u00a0'),sub=el('div','s','\u00a0'),foot=el('div','foot','',btn('b q','Back',()=>{planing=null;bench()}));show('plane',0,c,ttl,sub,foot);drawPlane(0)};
const drawPlane=dt=>{const p=planing;if(!p)return;const q=p.q;p.idle+=dt;q.clearRect(0,0,300,190);if(p.k>=3){const t=clamp((clock-p.done)*2.2,0,1);q.save();q.translate(150,95);const s=2.4*(t<1?smooth(t)*(1+.2*Math.sin(t*3.1)):1);q.scale(s,s);thing(q,p.i);q.restore();for(let i=0;i<10;i++){const a=i*.63+clock*.3;q.save();q.translate(150+Math.cos(a)*105*t,95+Math.sin(a)*74*t);q.rotate(a);q.scale(.5,.5);q.drawImage(LS[3][i%3],-32,-20,64,40);q.restore()}return}
 pc(q,'M6,150H294V168H6Z','oak');pc(q,'M24,168h18v20h-18ZM258,168h18v20h-18Z','walnut');const h=40-p.k*6;q.beginPath();q.rect(26,150-h,248,h);inlay(q,BRW[p.w],0,1.6,0,0,1);q.save();q.beginPath();q.rect(26,150-h,248*p.p,h);q.clip();q.fillStyle='rgba(255,246,214,.28)';q.fill();q.restore();if(p.k<1){q.strokeStyle='rgba(40,20,10,.6)';q.lineWidth=2;for(let i=0;i<16;i++){q.beginPath();q.moveTo(30+i*15,150-h);q.lineTo(34+i*15,146-h);q.lineTo(39+i*15,150-h);q.stroke()}}
 for(const s of p.cur){s.t+=dt;const X=30+s.x*240-20,Y=128-h-Math.sin(Math.min(1,s.t)*3.1)*34*s.a+s.t*22;if(s.t<1.4){q.strokeStyle=rgb(tint(VEN[BRW[p.w]][0],.25),clamp(1.4-s.t,0,1));q.lineWidth=5;q.beginPath();for(let i=0;i<16;i++){const a=i*.7,r=2+i*.7;q.lineTo(X+Math.cos(a+s.t*5)*r,Y+Math.sin(a+s.t*5)*r)}q.stroke()}}p.cur=p.cur.filter(s=>s.t<1.4);
 q.save();q.translate(40+p.x*220,150-h);pc(q,'M-30,0V-16H-12L-6,-28H4V-16H30V0Z','cherry');pc(q,'M-2,0L10,-34H16L6,0Z','silver',1.2);pc(q,'M18,-16C16,-34 30,-34 27,-16Z','walnut');q.restore();for(let i=0;i<3;i++){oval(q,132+i*18,14,6);inlay(q,i<p.k?'gold':'birch',0,1.2)}if(p.idle>1.2&&p.k<1){const f=smooth((clock%1.6)/1.2);hand(q,70+f*150,130-h,1,.95)}};
/* a seed */
const seedCard=()=>{mode='map';MB=null;const sel=B.mine?B.mine.w.slice():[];const G=el('div','r'),t=el('div','s','Choose two woods. It will be both.'),go=el('div','foot'),big=el('div');const dr=()=>{G.replaceChildren(...B.have.map(w=>{const b=btn('c'+(sel.includes(w)?' on':''),'',()=>{if(sel.includes(w))sel.splice(sel.indexOf(w),1);else{sel.push(w);if(sel.length>2)sel.shift()}SND.tap();dr()},pic(52,52,q=>{stick(q,[8,46,24,28,40,14],7,3,BRW[w],1);for(const[x,y]of[[24,24],[38,12]])drawTuft(q,x,y,12,9,w,x,.7,0)}));b.style.cssText='width:52px;height:52px';b.setAttribute('aria-label',WOOD_[w][0]);return b}));go.replaceChildren(sel.length===2?btn('b','Plant it',()=>{B.mine={w:sel.slice()};B.saw=1;TH[SEED]=null;READY[SEED]=null;save();SND.all();toMap()}):'');t.textContent=sel.length===2?WOOD_[sel[0]][0]+' and '+WOOD_[sel[1]][0].toLowerCase()+'. Nobody has ever had one.':'Choose two woods. It will be both.'};dr();G.style.gap='6px';show('seed',0,B0-T0<520?null:pic(90,80,q=>{q.translate(45,44);acorn(q,0,0,3)}),el('h2','','The two trees dropped a seed'),el('p','','It landed on your side of the path.'),G,t,go)};
/* ---------- growing the next mornings while nobody is waiting */
const prepare=ms=>{const t=performance.now(),L=TAKE!==null?[TAKE]:PLACE.map((_,i)=>i).filter(i=>(i<SEED?B.days[i]<PLACE[i].days:!!B.mine)&&isUp(B,i));for(const i of L){if(READY[i])continue;if(B.cur&&B.cur.pl===i){READY[i]=B.cur;continue}if(!GEN[i])GEN[i]=morningG(B,i);while(performance.now()-t<ms){const r=GEN[i].next();if(r.done){READY[i]=r.value;GEN[i]=null;break}}if(performance.now()-t>=ms)return}};
const enter=i=>{const m=READY[i];if(!m){wantPl=i;TAKE=i;return}READY[i]=null;TAKE=null;wantPl=-1;const back=B.cur===m;if(B.cur&&!back){READY[B.cur.pl]=null}B.cur=null;if(m.pl===i&&m.n===B.days[i])start(m,back)};
/* ---------- the drawn hand */
const wantHelp=()=>{const s=B.seen,m=SOL&&SOL[0];if(!m)return null;const b=find(M.T,m[0]);if(!b)return null;const k=b.dead?'snap':m[1],n=s[k]||0,slow=idle>(undos>2?26:48);if(n>(k==='cut'?1:0)&&!slow)return null;const p=branchPx(b);if(!p)return null;if(m[1]==='bend'){const[x,y]=onPx(p,.75);return{k:'slide',x,y,d:(m[2]>b.b?1:-1)*(Math.sin(G.get(b.i).a)<=.05?1:-1)}}const[x,y]=onPx(p,b.dead?.6:m[1]==='shake'?.6:cutsOf(b)[m[2]]);return{k:b.dead||m[1]==='shake'?'tap':'press',x,y}};
const teach=dt=>{let h=null;if(mode==='day'&&M&&doneT<0&&!P&&!panel&&!growing&&!tray){const key=M.T.br.map(b=>b.i+'.'+b.b+'.'+b.L.toFixed(2)+b.sn+b.w).join();if(key!==solKey){solKey=key;SOL=null;solG=solveG(M,3,4)}if(solG){const t=performance.now();while(performance.now()-t<3){const r=solG.next();if(r.done){SOL=r.value;solG=null;break}}}
  if(idle>(M.pl===0&&M.n===0?1.3:2.4)){if(armed>=0&&!B.seen.graft){const b=M.T.br.find(b=>b.L>.2);const p=b&&branchPx(b);if(p){const[x,y]=onPx(p,.5);h={k:'tap',x,y}}}else h=wantHelp()}}
 else if(mode==='map'&&idle>2.5&&!panel&&total(B)<4){const i=PLACE.findIndex((_,i)=>isUp(B,i)&&i<SEED&&B.days[i]<PLACE[i].days);if(i>=0){const[x,y]=mapXY(i);h={k:'tap',x,y}}}
 if(h){if(!hint||hint.k!==h.k||Math.hypot(hint.x-h.x,hint.y-h.y)>40)hintT=0;hint=h}hintA=clamp(hintA+(h?dt*4:-dt*9),0,1);hintT+=dt};
/* ---------- touch: tap, hold, sideways. Up and down is never ours */
const now=()=>performance.now();
const pickB=(x,y)=>{let best=null,D=1e9;const tol=30*Math.max(1,g0.u*.8);for(const b of M.T.br){const p=branchPx(b);if(!p)continue;for(let k=0;k<=12;k++){const t=k/12,[a,c]=onPx(p,t),d=Math.hypot(a-x,c-y)-(b.dead?8:0)+(k===0?5:0);if(d<D){D=d;best={b,t}}}}if(D>tol){best=null;D=1e9;const G1=26*g0.u;for(const f of F){if(!f[4])continue;const d=Math.hypot((X(f[0])-x)/Math.max(f[2]*g0.fw,G1),(Y(f[1])-y)/Math.max(f[2]*g0.fh*.7,G1));if(d<1&&d<D){D=d;best={b:f[4],t:f[4].lf[f[5]]||.6}}}}if(!best)return null;const c=cutsOf(best.b);let ci=0;for(let i=0;i<c.length;i++)if(Math.abs(c[i]-best.t)<Math.abs(c[ci]-best.t))ci=i;if(best.b.nk>.05&&best.b.nci<c.length&&Math.abs(c[best.b.nci]-best.t)<.3)ci=best.b.nci;return{b:best.b,ci}};
const sgn=b=>Math.sin(G.get(b.i)?G.get(b.i).a:-1)<=.05?1:-1;
const takeBack=()=>{const p=P;P=null;rub(0);if(!p)return;if(mode!=='day'||!M||doneT>=0&&!p.done)return;if(now()-p.t<250&&p.snap&&p.did){restore(p.snap);if(p.did==='cut'){falls.length=0;bits.length=0}HIST.length=p.hist;doneT=-1;return}if(p.b){const b=find(M.T,p.b.i);if(b){if(p.bend)b.b=p.b0;if(p.saw)b.nk=Math.min(b.nk,goldAt(B)-.03)}}look=null};
const down=e=>{if(P||e.button>0)return;wake();if(e.target.closest&&e.target.closest('#snd,button'))return;idle=0;const x=e.clientX/Z,y=e.clientY/Z;P={id:e.pointerId,x,y,t:now(),at:clock};if(mode==='end'||panel)return;try{cv.setPointerCapture(e.pointerId)}catch(z){}
 if(mode==='map'){P.map=1;return}if(mode!=='day'||!M||doneT>=0)return;
 if((total(B)>0||M.pl>0)&&Math.hypot(x-29,y-T0-29)<27){P.home=1;return}
 if(tray){const i=B.have.findIndex((_,i)=>{const[a,b]=trayAt(i);return Math.hypot(a-x,b-y)<29});P.tray=i;return}
 for(const k in small)if(small[k][1]()){const[a,b]=spotOf(k);if(Math.hypot(a-x,b-y)<27){P.small=k;return}}
 const h=pickB(x,y),near=M.cast.findIndex((_,i)=>{const p=bubbleAt(i);return p&&M.cast[i].w!=='reach'&&Math.hypot(p[0]-x,p[1]-y)<23*g0.u});
 if(near>=0){P.who=near;return}
 if(!h){const i=PLACE[M.pl].homes.findIndex(([a,b])=>Math.abs(X(a)-x)<46*g0.u&&y<Y(b)+8*g0.u&&y>Y(b)-70*g0.u);if(i>=0){P.home2=i}look=null;return}
 if(armed>=0){P.graft=h.b;look=null;return}
 P.snap=snap();P.hist=HIST.length;look=null;if(h.b.dead){P.did='cut';doCut(h.b,0,true);P.b=null;return}
 P.b=h.b;P.ci=h.ci;P.b0=h.b.b;if(h.b.nci!==h.ci){h.b.nk=0;h.b.nci=h.ci}P.nk0=h.b.nk;SND.creak();const v=V.get(h.b.i);if(v)for(let i=3;i<v.v.length;i+=2)v.v[i]+=.10*i/v.v.length};
const move=e=>{if(!P||e.pointerId!==P.id)return;const dx=e.clientX/Z-P.x,dy=e.clientY/Z-P.y;if(now()-P.t<250&&!P.bend&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){takeBack();return}if(mode!=='day'||!P.b||doneT>=0)return;const b=P.b;
 if(!P.bend&&Math.abs(dx)>10&&(!P.saw||b.nk-P.nk0<.12)){if(bendy(b)){P.bend=1;P.saw=0;P.x0=P.x;b.nk=P.nk0;P.k=b.b;rub(0)}else if(!P.stiff){P.stiff=1;SND.creak(1);const v=V.get(b.i);if(v)for(let i=2;i<v.v.length;i+=2)v.v[i]+=Math.sign(dx)*.22*i/v.v.length}}
 if(P.bend){const r=clamp(P.b0+dx/(30*Math.max(1,g0.u*.8))*sgn(b),-2.3,2.3),k=Math.round(r);b.b=clamp(mix(r,k,.65),-2,2);if(k!==P.k){P.k=k;SND.twang(k+2);buzz(6)}}};
const up=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;rub(0);if(mode==='end'){if(endT>3){seedOrMap()}return}if(panel)return;
 if(p.map){const[bx,by]=benchXY();if(total(B)>1&&Math.hypot(bx-e.clientX/Z,by-e.clientY/Z)<34){SND.tap();pickM=-1;bench();return}const R=mapR()*1.12;for(let i=0;i<8;i++){const[x,y]=mapXY(i);if(Math.hypot(x-p.x,y-p.y)<R&&(i<SEED||B.mine)){if(isUp(B,i)&&(i===SEED||B.days[i]<PLACE[i].days)){SND.tap();enter(i)}else if(isUp(B,i))SND.wish(1);else SND.no();return}}return}
 if(mode!=='day'||!M||doneT>=0)return;if(p.home){SND.tap();toMap();return}
 if(p.tray!==undefined){if(p.tray>=0){const same=B.pick===B.have[p.tray]&&tray>1;B.pick=B.have[p.tray];SND.tap();if(same){tray=0;armed=B.pick}else tray=2}else{tray=0;armed=-1}return}
 if(p.small==='undo')return undo();if(p.small==='bell'){finish(0);return}if(p.small==='graft'){SND.tap();if(armed>=0)armed=-1;else tray=1;return}
 if(p.who!==undefined){SND.tap();talk(p.who);return}if(p.home2!==undefined){const i=M.cast.findIndex(c=>c.h===p.home2);SND.tap();if(i>=0)talk(i);else{const h=PLACE[M.pl].homes[p.home2],w=WHO[M.pl][p.home2];say(w.ok,X(h[0]),Y(h[1])-70*g0.u)}return}
 if(p.graft){if(find(M.T,p.graft.i))graftOn(p.graft);return}
 const b=p.b&&find(M.T,p.b.i);if(!b)return;if(p.bend){const k=clamp(Math.round(b.b),-2,2);b.b=p.b0;if(k!==p.b0){keepStep();b.b=k;b.rb=k?1:0;GH=null;B.seen.bend=(B.seen.bend||0)+1;SND.ribbon();save()}return}
 if(p.saw){if(b.nk>=goldAt(B))doCut(b,p.ci,true);else look={b,ci:p.ci,t:0};return}if(b.sn&&now()-p.t<330){shakeOff(b);return}look={b,ci:p.ci,t:0}};
const cancel=e=>{if(P&&e.pointerId===P.id)takeBack()};
const seedOrMap=()=>{B.saw=1;save();if(!B.mine)seedCard();else toMap()};
addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const setMute=v=>{B.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();document.getElementById('snd').setAttribute('aria-label',v?'Sound is off':'Sound is on');sndIcon();save()};
document.getElementById('snd').addEventListener('click',e=>{setMute(!B.mute);e.currentTarget.blur()});
/* keys: arrows choose a branch and a place on it, space saws while held, A and D bend, Z puts back, G picks a wood to graft, B rings the bell; on the map arrows choose, W is the workshop */
let mapK=-1,kb=-1,kc=0;const keyP=()=>{const b=M.T.br[kb];if(b){kc=clamp(kc,0,cutsOf(b).length-1);look={b,ci:kc,t:0}}};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;if(/^m$/i.test(k)){if(!e.repeat)setMute(!B.mute);return}if(k==='Escape'){if(panel==='bench')toMap();else if(mode==='day'&&!panel&&total(B)>0&&doneT<0)toMap();return}if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&cardEl.contains(document.activeElement)&&(k==='Enter'||k===' '||k==='Tab'))return;
 if(planing&&/^Arrow(Left|Right)$/.test(k)&&planing.k<3){e.preventDefault();wake();planing.go(k==='ArrowRight'?.12:-.12);return}
 if(panel){if((k==='Enter'||k===' ')&&!e.repeat){const f=[...cardEl.querySelectorAll('.foot button')];if(f.length){e.preventDefault();(f.find(b=>!b.classList.contains('q'))||f[f.length-1]).click()}}return}
 if(mode==='map'&&(k==='Enter'||k===' ')){e.preventDefault();const L=PLACE.map((_,i)=>i).filter(i=>isUp(B,i)&&(i===SEED?B.mine:B.days[i]<PLACE[i].days));if(L.length)enter(L.includes(mapK)?mapK:L[0]);return}
 if(mode==='map'){idle=0;if(/^Arrow/.test(k)){e.preventDefault();const L=PLACE.map((_,i)=>i).filter(i=>isUp(B,i)&&(i===SEED?B.mine:B.days[i]<PLACE[i].days));if(L.length)mapK=L[(L.indexOf(mapK)+(/Right|Up/.test(k)?1:L.length-1)+(L.includes(mapK)?0:1))%L.length]}else if(/^w$/i.test(k)&&total(B)>1){pickM=-1;bench()}return}
 if(mode==='end'&&endT>3&&(k==='Enter'||k===' ')){seedOrMap();return}if(mode!=='day'||!M||doneT>=0||P&&P.id!==-1)return;idle=0;
 if(/^Arrow(Left|Right)$/.test(k)){e.preventDefault();kb=(kb+(k==='ArrowRight'?1:-1)+M.T.br.length)%M.T.br.length;kc=0;keyP()}else if(/^Arrow(Up|Down)$/.test(k)){e.preventDefault();kc+=k==='ArrowUp'?1:-1;keyP()}else if(/^z$/i.test(k)){if(!e.repeat)undo()}
 else if(/^b$/i.test(k)){if(small.bell[1]())finish(0)}else if(/^g$/i.test(k)){if(small.graft[1]()){B.pick=B.have[(B.have.indexOf(B.pick)+1)%B.have.length];armed=B.pick;tray=0;SND.tap();say(WOOD_[B.pick][0]+'. '+WOOD_[B.pick][1]+'.',W/2,Y(.8))}}
 else if(/^[ad]$/i.test(k)){const b=M.T.br[kb],z=b&&clamp(b.b+(/d/i.test(k)?1:-1)*sgn(b),-2,2);if(b&&bendy(b)&&z!==b.b){keepStep();GH=null;b.b=z;B.seen.bend=(B.seen.bend||0)+1;b.rb=b.b?1:0;SND.twang(b.b+2);save()}}
 else if((k===' '||k==='Enter')&&!e.repeat){e.preventDefault();wake();const b=M.T.br[kb];if(!b)return;if(armed>=0){graftOn(b);return}if(b.dead){doCut(b,0,true);return}P={id:-1,key:k,x:0,y:0,t:now(),at:clock,b,ci:kc,b0:b.b,nk0:b.nk};if(b.nci!==kc){b.nk=0;b.nci=kc}SND.creak()}});
addEventListener('keyup',e=>{if(P&&P.id===-1&&P.key===e.key)up({pointerId:-1,clientX:0,clientY:0})});
addEventListener('blur',()=>takeBack());
/* ---------- time */
const tick=dt=>{clock+=dt;if(!P)idle+=dt;
 if(mode==='wait'){prepare(9);if(READY[0])enter(0)}
 else if(mode==='map'){if(!panel)prepare(TAKE!==null?10:4);if(wantPl>=0&&READY[wantPl]&&!panel)enter(wantPl)}
 else if(mode==='end'){endT+=dt;if(endT>35)seedOrMap()}
 if(planing)drawPlane(dt);
 if(mode==='day'&&M){if(!panel){M.t+=dt;let g=false;for(const b of M.T.br)if(b.g<1){b.g=Math.min(1,b.g+dt/(reduced?.4:1.7));g=true}
   if(P&&P.b&&!P.bend&&!P.stiff&&doneT<0){const b=P.b;if(!P.saw&&clock-P.at>.3){P.saw=1;strokeT=0}if(P.saw){const T=sawTime(B,b,P.ci)*(M.T.th.some(x=>x.b===b.i&&GUEST[x.k].tough)?1.6:1),gd=goldAt(B);b.nk+=dt/T*(b.nk>gd?.42:1);rub(.12+.12*Math.abs(Math.sin(clock*26)));if((strokeT-=dt)<0){strokeT=.12;b.nk>gd?SND.creak(b.nk):0;const p=branchPx(b);if(p){const[x,y]=onPx(p,cutsOf(b)[P.ci]);chips(x,y,1,BRW[b.w])}}if(b.nk>=1){const q=P;P=null;rub(0);doCut(b,q.ci,false)}}}
   spring(dt);if(++stFrame%3===0||g)judge()}
  if(doneT>=0&&!panel)closing(dt);for(const c of M.cast)if(c.hop>0)c.hop=Math.max(0,c.hop-dt*3)}
 if(speech&&(speech.at+=dt)>speech.d)speech=null;if(look){look.t+=dt;look.a=clamp((2.6-look.t)*3,0,1);if(look.t>2.6)look=null}
 for(let i=falls.length;i--;){const f=falls[i];f.t+=dt;f.vy+=760*g0.u*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt;if(f.y>Y(.96)){if(!f.hit){f.hit=1;SND.land(f.big);f.d=f.t+.35;chips(f.x,Y(.98),5,'maple')}f.y=Y(.96);f.vy*=-.25;f.va*=.4}if(f.t>f.d)falls.splice(i,1)}
 for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;if(b.t>b.d){bits.splice(i,1);continue}b.vy+=b.gr*dt;if(b.sw){b.vy=Math.min(b.vy,90*g0.u);b.vx+=Math.sin(b.t*5+i)*60*dt}if(b.keep)b.vy=Math.min(b.vy,70*g0.u);b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt}if(bits.length>160)bits.splice(0,bits.length-160);
 for(let i=rings.length;i--;){rings[i].t+=dt;if(rings[i].t>rings[i].d)rings.splice(i,1)}
 if((panel==='result'||panel==='place'||panel==='gift')&&!(res&&res.r.end)&&!only)prepare(3);
 lastSave+=dt;if(lastSave>4){lastSave=0;save()}teach(dt)};
const frame=t=>{raf=requestAnimationFrame(frame);if(only)return;const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;tick(dt);draw();slowF=mix(slowF,dt>.03?1:0,.02);if(slowF>.7&&cap>1&&mode==='day'){cap=Math.max(1,cap-.5);slowF=0;size()}};
const pause=()=>{takeBack();save();on=false;if(raf)cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{on=true;if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!B.mute)AC.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
const rm=window.matchMedia('(prefers-reduced-motion: reduce)');reduced=rm.matches;if(rm.addEventListener)rm.addEventListener('change',()=>{reduced=rm.matches});
addEventListener('resize',()=>{size();if(panel==='bench')bench()});
leaves();
if(B.cur){const m=B.cur;M=m;size();start(m,1)}else if(total(B)===0){M=morning(B,0);size();start(M,1)}else{size();if(B.end&&!B.saw){mode='end';endT=0}else if(B.end&&!B.mine)seedCard();else toMap()}
document.getElementById('snd').setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');sndIcon();
if(!document.hidden)resume();
/* one line on how it is going, for whoever asks */
const told=()=>(M?`${PLACE_[M.pl][0]}, morning ${M.n+1}: ${ST.filter(x=>x[0]).length} of ${M.cast.length} wishes granted, ${M.cuts} cuts so far (${M.par} would do).`:'Looking at the whole tree.')+` ${total(B)} of ${DAYS} mornings done, ${B.nuts} acorns${B.end?', and the two trees have met':''}.`;


/* own.js */
// One Branch Too Many: what the feed needs to know (see shared/page.js).
let kept=null,mornings=[],made=[],growingUp=null,does=null,stepped=-1e9;
/* the mornings it shows, [place, number]: the first by hand, the others grown while it plays */
const SHOW=[[0,0],[2,1],[1,1],[3,1],[5,1],[0,2],[4,1],[6,1],[2,2],[3,3]];
/* the phone doesn't buzz while nobody is playing */
if(navigator.vibrate)try{const buzzing=navigator.vibrate.bind(navigator);navigator.vibrate=n=>performance.now()-stepped<200||buzzing(n)}catch(e){}
const showBook=(pl,n)=>{const b=freshBook();b.mute=kept.mute;b.days[pl]=n;if(pl)b.days[0]=Math.max(b.days[0],2);b.seen={cut:9,snap:9,bend:9,shake:9,graft:9};return b};
/* one more morning in small pieces, so that the picture never stops for it */
const showGrow=ms=>{if(made.length>=SHOW.length)return;const t=performance.now();if(!growingUp){const[pl,n]=SHOW[made.length],b=showBook(pl,n);growingUp={b,g:morningG(b,pl)}}
 while(performance.now()-t<ms){const r=growingUp.g.next();if(r.done){made.push({b:growingUp.b,m:JSON.stringify(r.value)});growingUp=null;return}}};
const showDay=()=>{if(!mornings.length)mornings=made.slice();const d=mornings.shift();B=d.b;B.days=B.days.slice();B.cur=null;P=null;rub(0);does=null;after=[];start(JSON.parse(d.m),1)};
/* nothing it knows pleases everybody here: the cut that helps most */
const showBest=()=>{let best=null,v=-1;for(const m of moves(M.T,M.pl)){const T=copy(M.T);act(T,m,M.pl);const r=rate(stand(M,T));if(r>v){v=r;best=m}}return best};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>0,
 tell:told,
 // a gardener who knows: looks where the branch would come down, saws, lets go in the gold, ties a shoot, and on to the next morning
 show:{
  start(){kept=B;made=[];mornings=[];growingUp=null;while(!made.length)showGrow(50);showDay()},
  step(){stepped=performance.now();idle=0;hint=null;
   /* all those still to come, a little at a time, and sooner while nothing else is going on */if(made.length<SHOW.length){const had=made.length;showGrow(P?4:8);if(made.length>had)mornings.push(made[had])}
   if(mode!=='day'||!M||panel){showDay();return}
   if(doneT>=0){const long=M.cast.some(c=>c.w==='firm')&&M.kind!=='last'?4.9:M.kind==='fest'?3.1:1.5;if(doneT>long){if(mornings.length||made.length>=SHOW.length)showDay();else doneT=long-.2}return}
   if(growing){does=null;return}
   if(!does){if(!SOL&&(solG||!solKey))return;const m=SOL&&SOL[0]||M.cuts<M.par+2&&showBest();if(!m){finish(0);return}does={m,t:clock}}
   const m=does.m,b=find(M.T,m[0]),t=clock-does.t;if(!b){does=null;return}
   if(b.dead){if(t>.5){does=null;doCut(b,0,true)}return}
   if(m[1]==='shake'){if(t>.4){does=null;shakeOff(b)}return}
   if(m[1]==='bend'){if(t<.45)return;if(!does.p){does.p=P={id:-2,x:0,y:0,t:now(),at:clock,b,b0:b.b,bend:1};does.b=clock}if(P!==does.p){does=null;return}const u=smooth((clock-does.b)/.8);b.b=mix(P.b0,m[2],u);if(clock-does.b>1){b.b=P.b0;P=null;does=null;keepStep();b.b=m[2];b.rb=m[2]?1:0;GH=null;idle=0;save()}return}
   /* first it shows what would fall and what would grow, then it saws */
   if(!does.p){look={b,ci:m[2],t:0};if(t>.8){if(b.nci!==m[2]){b.nk=0;b.nci=m[2]}does.p=P={id:-2,x:0,y:0,t:now(),at:clock,b,ci:m[2],b0:b.b,nk0:b.nk};look=null}return}
   if(P!==does.p){does=null;return}if(b.nk>=goldAt(B)+.04){P=null;does=null;rub(0);doCut(b,m[2],true)}},
  // the real book comes back, and the tree stands as it does when the game opens
  end(){B=kept;kept=null;P=null;rub(0);does=null;made=[];mornings=[];growingUp=null;READY=[];GEN=[];TH=[];TAKE=null;after=[];res=null;MB=null;hint=null;hintA=0;falls=[];bits=[];rings=[];speech=null;gale=0;shine=0;doneT=-1;tray=0;armed=-1;panel='';cardEl.hidden=true;
   if(B.cur)start(B.cur,1);else if(total(B)===0)start(morning(B,0),1);else if(B.end&&!B.saw){M=null;mode='end';endT=0}else if(B.end&&!B.mine){M=null;seedCard()}else toMap()}
 }
});

})();
