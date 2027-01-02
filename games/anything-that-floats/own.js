// Anything That Floats: what the feed needs to know (see shared/page.js).
// Before the first press five families sail by, each on other furniture. The game's own steady hand (pilot) leans for them
const SAIL=[[3,[['door',0,0],['pumpkin',3,0],['tub',5,0],['barrel',7,0],['hive',0,1],['goat',1,1],['brolly',5,1],['horse',6,1],['cow',3,2]]],
 [0,[['tub',1,0],['door',3,0],['barrel',0,0],['bed',6,0],['piano',3,1],['chair',1,1],['lamp',5,1],['dog',7,1]]],
 [1,[['board',0,0],['tub',3,0],['bed',5,0],['suitcase',7,0],['cello',0,1],['gramo',2,1],['chair',3,1],['captain',4,1],['clock',7,1]]],
 [7,[['tub',0,0],['dresser',2,0],['mattress',4,0],['barrel',6,0],['basin',7,0],['wardrobe',2,1],['drum',4,1],['cat',5,1],['hen',0,1]]],
 [2,[['door',1,0],['tub',4,0],['barrel',6,0],['privy',2,1],['stove',4,1],['kettle',5,1],['smith',6,1],['basin',7,0]]]];
let kept=null,trip=0,wait=0;
const clean=()=>{letGo();for(const k in held)delete held[k];sel=card=hand=msg=null;cardP=[];shake=0;still=false;sea=null;view.land=null;page=0;ropeMode=false;coilHit=0;B.raft=[];B.dbl=[]};
/* a family at home with its things on the shelf, and the next stretch of river before it */
const moor=()=>{const [l,r]=SAIL[trip%SAIL.length];clean();B.have=r.map(q=>q[0]);B.fresh=[];B.rope=14;B.land=l;B.btn=40;B.weak='';B.forms=null;B.far=B.far.map(()=>1);B.tries=B.tries.map(()=>6);B.seed=7+trip;B.rides=4;toBuild();bigText=null;wait=.5};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps, holds and sideways only: a flick anywhere changes games at any moment
 tell:told,
 // it ties a raft together, lets go, leans, catches bundles and takes neighbors off their roofs
 show:{
  start(){kept=B;B=freshBook();B.mute=kept.mute;B.won=1;for(const k of ['first','place','go','hook','fish','roof','slide','use','scare','untie','dbl','open','shell','sea'])B.seen[k]=1;
   trip=0;moor();B.raft=SAIL[0][1].map(q=>q.slice());go();for(let i=0;i<150;i++){if(i%3===0)lean(S,pilot(S,.9));step(S)}S.ev=[];parts2=[];cam.x=S.x;cam.y=level(S,S.x+1);snapCam()},
  step(){still=false;idle=0;wait-=.05;
   if(scr==='build'){if(wait>0)return;const r=SAIL[trip%SAIL.length][1],q=r[B.raft.length];if(!q){go();return}
    if(B.raft.length&&sel!==q[0]){pickUp(q[0]);wait=.2;return}if(tie(B,...q)){tied(q[0]);wait=B.raft.length<r.length?.25:.8}else go();return}
   if(scr!=='ride'||S.phase!=='go'){if(S.end!=='home'||!card||card.t>.8){trip++;moor()}return}
   /* long enough on one river: the next family is waiting */if(S.t>26&&!S.drift.length){trip++;moor();return}
   lean(S,pilot(S,.9));if(wait>0)return;wait=.2;
   for(const f of S.river.f)if((f.k==='bundle'||f.k==='roof')&&!f.got&&!f.gone&&Math.abs(f.x-S.x)<5&&hook(S,f))return;
   for(const d of S.drift)if(d.t>.7&&fish(S,d))return;
   const near=S.river.f.some(f=>f.k==='croc'&&f.st&&!f.gone);if(near||S.t%9<.2){const o=S.act.find(o=>ALL[o.id].use==='loud'&&o.cd<=0);if(o)use(S,o)}},
  // the real book again. Somebody new finds the family at home with the tub on the shelf, as the game always begins
  end(){B=kept;kept=null;const raft=B.raft,dbl=B.dbl;clean();B.raft=raft;B.dbl=dbl;toBuild();if(!B.rides&&!B.raft.length)bigText=null;if(B.won&&!B.seen.sea)startSea()}
 }
});
