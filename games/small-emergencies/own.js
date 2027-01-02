// Small Emergencies: what the feed needs to know (see shared/page.js).
/* somebody with good reflexes, for the time before the first press. The fingers go through the game's own touch */
let kept=null,nth=0;
const OPEN=['cup','toast','cat','puddle','face','melon','cheese','sock','toe','gnat','lift'];
const anyDay=()=>{for(const k in BASE)B.seen[k]=1;B.runs=1+Math.floor(Math.random()*1e6);const R=B.run=setup(B,-1);/* not faster than the first morning */R.n=0;
 R.list=R.list.filter(i=>i.k!=='one'||i.id!=='ivy');for(const i of R.list)if(i.k==='one')i.f=Math.min(i.f,1);R.list.unshift({k:'one',id:OPEN[Math.floor(Math.random()*OPEN.length)],f:0});/* two at once, and a large one, before long */const two=R.list.findIndex(i=>i.k==='two'),big=R.list.findIndex(i=>i.k==='big');R.list.splice(8,0,R.list.splice(big,1)[0]);R.list.splice(4,0,R.list.splice(two+1,1)[0]);
 deal2();R.fold=FOLD;virgin=still=false;panel=res=null;fx=[]};
const reflex=(R,s,i)=>{const c=LAY[i],u=s.t/s.T,tap=(a=0,b=0)=>pressAt(c.cx+a*c.sc,c.cy+b*c.sc),to=(x,v=16)=>{if(!s.used)tap(s.x);moveAll(c.cx+clamp(s.tx+clamp(x-s.tx,-v,v),-150,150)*c.sc,c.cy,0)},pull=d=>moveAll(c.cx,c.cy,d*c.sc);
 switch(s.m){
 case'tap':if(u>Math.max(.3,s.a+(s.b-s.a)*.25))tap();break;
 case'mash':if(u>.12&&nth%4===0)tap();break;
 case'hold':if(!s.dn&&u>s.a*.6)tap();break;
 case'fill':if(!s.dn&&!s.p&&u>.14)tap();else if(s.dn&&s.p>s.lo+(s.hi-s.lo)*.35)liftAll();break;
 case'catch':if(u>.1)to(s.ox);break;
 case'dodge':if(s.v>.3)to(-s.os[s.k]*86,20);break;
 case'bal':to(-120*(s.a*1.5+s.v*.55),60);break;
 case'track':to(s.ox,14);break;
 case'pick':if(u>.42)tap(...SPOT(s,s.c));break;
 case'stop':if(u>.22&&!s.lock&&Math.abs(s.ox-s.tg)<s.wd*.55)tap();break;
 case'beat':if(s.bt.some(b=>!b.h&&Math.abs(b.at-s.t)<.04))tap();break;
 case'scrub':if(u>.1){if(!s.dn)tap();pull(nth%16<8?15:-15)}break;
 case'pull':if(u>.1){if(!s.dn)tap();pull(s.d*(s.open?11:3))}break;
 case'slide':if(u>.26){if(!s.dn)tap();pull(s.d*7)}}};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps, holds and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told0,
 show:{
  start(){kept={B,panel,still,virgin,res};B=fresh();B.seed=kept.B.seed;B.mute=kept.B.mute;live.hidden=true;anyDay()},
  step(){const R=B.run;nth++;still=false;if(panel||!R||R.over||R.i===R.list.length-1&&R.cur.every(s=>s.out&&s.ot>.6)){anyDay();return}
   if(R.fold<FOLD||LAY.length!==R.cur.length)return;R.cur.forEach((s,i)=>{if(B.run===R&&!s.out&&!(s.late>0))reflex(R,s,i)});if(R.dn&&R.cur.every(s=>s.out))liftAll()},
  // somebody new gets the emergency on screen as the first of their own day, from its beginning and slowly. Anybody else is back where they were
  end(){const q=B.run,it=q&&q.list[q.i],[id,f]=!it?[]:it.k==='one'?[it.id,it.f]:it.k==='two'?it.a[0]:[];({B,panel,still,virgin,res}=kept);kept=null;fx=[];live.hidden=false;cardT=now;brT=rowT=0;
   if(virgin&&id&&id!=='cup'){B.run.list.unshift({k:'one',id,f});B.run.half++;virgin=false;deal2();B.run.fold=FOLD}}
 }
});
