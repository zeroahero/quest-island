// Mind the Spoon: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,nth=0,take=null;const ROADS=[0,1,5,3,7,4,9,2];
/* the road knows a good line for itself: R.ghost says where to be and where to go slowly. Now and then somebody who likes to come along is fetched on purpose */
const line=()=>{const m=S.m,s=mainS(m),K=S.R.ghost,q=K.find(q=>s<q.b)||K[K.length-1],t=(s-q.a)/(q.b-q.a);return{u:(t<.42?q.u0:q.u1)*room(m),br:q.br&&t>.12&&t<.55?1:0}};
const fetch1=()=>{const m=S.m,s=mainS(m),T=S.R.things.filter(t=>!t.st&&t.s>s-120&&t.s<s+330);if(!T.some(joins))return null;const fake={...m};
 for(const u of [-1,1,-.5,.5,0]){const q=trace({...m,u:u*room(m),br:0},1.5);let got=0,bad=0;for(const e of q){fake.x=e.x;fake.y=e.y;fake.f=e.f;for(const t of T)if(gapOf(t,e.S,fake)<1){if(joins(t))got=1;else bad=1}if(bad)break}if(got&&!bad)return u}return null};
const drive=()=>{const m=S.m,a=line();if(take&&(S.muddle>take.n||S.t>take.t)){take=null;S.calm=S.t+7}
 if(!take&&S.job.i&&S.t>(S.calm||3)){S.calm=S.t+.4;const u=fetch1();if(u!==null)take={u,n:S.muddle,t:S.t+1.6}}
 if(take){a.u=take.u*room(m);a.br=0}m.u=a.u;if(a.br)keys[' ']=1;else delete keys[' '];return a.br};
const ride=()=>{take=null;start(ROADS[nth++%ROADS.length]);const m=S.m,d=S.R.side;m.force=d?-d.d:0;S.go=true;/* past the quiet first yards */const s=S.job.i?330:400;for(let n=0;mainS(m)<s&&n<900;n++){if(n%3===0)m.br=drive();step(S)}S.ev.length=0;V.shown=S.score;camera(0,true)};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>mode==='card'?100:0,
 tell:told,
 show:{
  start(){kept={meta,S,V,mode,home:$('home').hidden,at:vw+'x'+vh};meta=blank();meta.hinted={steer:1,brake:1};nth=0;ride()},
  step(){if(mode!=='ride'||!S||V.hand&&V.hand.t>2){ride();return}V.held=0;if(!S.done)drive()},
  // somebody new drives on from here, slowly at first, with everything at nothing and the drawn hand to show how. Anybody else is back where they were
  end(){const k=kept,first=!k.meta.n&&!Object.keys(k.meta.done).length&&!k.S.go;kept=take=null;delete keys[' '];meta=k.meta;acc=0;
   if(!first){S=k.S;V=k.V;mode=k.mode;$('home').hidden=k.home;if(k.at!==vw+'x'+vh)size();V.idle=1.5;return}
   if(S.job.i||S.done||mode!=='ride'||mainS(S.m)>S.R.P.L*.45){start(0);S.go=true}
   else{const m=S.m;m.force=m.extra=m.br=0;m.u=clamp(m.o,-room(m),room(m));for(const k of ['t','score','chain','ct','best','knocks','hairs','muddle','gold','rem'])S[k]=0;S.board=[];S.lost=[];S.R.gold=S.R.gold.filter(e=>!e.got);S.all=S.R.gold.reduce((a,e)=>a+e.v,0);V.shown=V.coin=0;V.pop=[];V.held=0;m.slow=2.5;meta.cur=0}
   V.idle=1.7;const s=S;let was=performance.now();const show=t=>{if(S!==s||mode!=='ride'||T.id!==null||meta.hinted.steer||V.t>s.hint)return;V.idle+=Math.max(0,Math.min(.1,(t-was)/1000));was=t;if(!V.held)pointer(CX,CY+(vh-FOOT()-CY)*.62,'slide');requestAnimationFrame(show)};s.hint=V.t+7;requestAnimationFrame(show)}
 }
});
