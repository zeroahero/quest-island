// The War of the Top Bunk: what the feed needs to know (see shared/page.js).
let kept=null,round=0;
const SHOWN=['fitz','pillow','dot','blanket','bo','mabel'];
// a night that is already going well: the bridge is there and somebody is nearly across
const lively=()=>{began(0);S=start({room:'home',seed:11+round++*13,bag:SHOWN,up:[],foe:{lead:'tilda',bag:['fitz','dot','blanket'],up:[],sk:.12}});
 for(let c=0;c<S.N;c++){S.cell[0][c].on=1;S.cell[0][c].by=c<3?0:1}S.cell[1][1].on=1;S.brain[0]={sk:.92,like:{kid:1},save:0,mirror:0,t:.8};S.brain[1].t=3;S.sd[0].f=9;S.par.p=2;
 spawn(S,0,'fitz',0);S.kids[0].x=3.5;spawn(S,0,'dot',0);S.kids[1].x=1;spawn(S,1,'fitz',0);S.kids[2].x=5;
 // and somebody is on the way home with a slipper
 const k=spawn(S,0,'fitz',0);k.x=1.4;k.carry=0;fitRoom();lastHand=S.sd[0].hand.join();waiting=false};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // the same head that plays the other bed plays this one too, only wide awake
 show:{
  start(){kept={B,S,panel,nightI,extra,res,waiting,still,sel};B=fresh();B.mute=kept.B.mute;B.seen={bed:1,feather:1,home:1};round=0;lively()},
  step(){if(panel||S.over>1.2){lively();return}idle=0;hint=null;still=false;if(S.over){after=9;return}
   const a=S.sd[0].hand,was=lastHand.split(',');a.forEach((id,i)=>{if(was[i]!==id)dealt[i]=now});
   // they may have one thing. The next thief is tickled until they drop it
   if(S.sd[1].got)for(const k of S.kids)if(k.s&&k.carry>=0&&!k.dead)hurt(S,k,99)},
  end(){const k=kept;kept=null;B=k.B;hint=null;press=null;idle=0;
   if(B.plays||B.won.length||B.offer||S.over||panel){({S,panel,nightI,extra,res,waiting,still,sel}=k);fx=[];hold=-1;lead=[0,0];after=slowmo=0;dealt=S.sd[0].hand.map(()=>now-9);lastHand=S.sd[0].hand.join();fitRoom();return}
   // somebody new goes on in this very bed: nothing stolen yet, the first night's hand, and nobody coming for a while
   const n=start(setup(B,0));for(const s of[0,1])n.sd[s].f=Math.max(6,Math.floor(S.sd[s].f));S.sd=n.sd;S.brain=n.brain;S.first0=true;S.t=0;S.ng=14;S.first=-1;S.doors=S.late=0;S.par=n.par;S.fly=S.fly.filter(f=>!f.s);S.cats=[];S.hid=n.hid;S.lit=n.lit;S.ev.length=0;
   S.kids=S.kids.filter(q=>!q.s).sort((a,b)=>b.x-a.x).slice(0,2);for(const q of S.kids)if(q.carry>=0)q.carry=0;
   // the first thing they learn is to lay a cushion, so there has to be a gap for one
   const free=[1,0].find(r=>!S.kids.some(q=>q.r===r));if(S.cell.every(r=>r.every(c=>c.on)))drop(S,free??1,2,'gap');nightI=0;extra=false;sel=0;hold=-1;slowmo=0;dealt=S.sd[0].hand.map((_,i)=>now+i*.07);lastHand=S.sd[0].hand.join()}
 }
});
