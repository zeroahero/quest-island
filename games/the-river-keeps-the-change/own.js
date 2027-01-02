// The River Keeps the Change: what the feed needs to know (see shared/page.js).
let kept=null,tour=0,knocked=0,stay=0;
// one pan, count the gold, then on to the next place up the river
const showPan=()=>{panel=talk=dig=tally=quip=null;B.q=[];fx=[];B.cur={...FIRST(),seed:1+Math.floor(Math.random()*9e5)};startWash();fish={t:-.2,sd:Math.random()<.5?1:-1,n:0,hit:0};knocked=stay=0};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 show:{
  // everything small is found already, so that no card comes up
  start(){kept=B;B=fresh();B.mute=kept.mute;B.washes=2;tour=0;for(const k of CURIO)B.tin[k]=1;for(const k of['rock','dig','knock','shop','map','fish'])B.seen[k]=1;showPan()},
  step(){idle=0;
   if(panel||!['wash','tally','bank','fill'].includes(scr)){B.place=0;showPan();return}
   // it rocks the pan in time with the water, and knocks when the fish is above it or something has to open
   if(scr==='wash'&&P){froze=false;P.aim=(.62+.12*Math.sin(P.t*.9))*Math.sin(P.t*PANS[P.o.pan].om);if(P.t<knocked)knocked=0;
    if(fish&&!fish.hit&&fish.t>1.2+LEAP*.42&&over()||!P.frog?.on&&P.t>knocked+1.7&&P.g.some(q=>q.k===CLAY||q.k===ICE||q.f)){knocked=P.t;doKnock()}
    if(!fish&&!P.frog?.on&&P.t>8&&P.t<8.06+.05)fish={t:-.2,sd:-1,n:0,hit:0}}
   // the gold is counted, and can be read for a moment
   else if(scr==='tally'&&tally.done){if(++stay<26)sT=Math.min(sT,.6);else{stay=0;tour=(tour+1)%6;B.cnt.fill(0);travel(tour)}}
   else if(scr==='bank'&&BANK){if(!dig){if(sT>1){const i=BANK.cols.findIndex(c=>c.odd);dig={i:i<0?BANK.best:i,d:0}}}else if(!dig.go&&!dig.back&&dig.d>.89)release()}},
  // somebody new washes on in this pan, with no gold yet, and it waits for their hand. Anybody else is back where they were
  end(){const first=!kept.washes&&!kept.q.length&&!(kept.cur&&kept.cur.w),here=scr==='wash'&&P&&P.o.place===0&&P.o.safe&&P.light>P.light0*.45;B=kept;kept=null;B.shown=B.gold;panel=talk=dig=tally=quip=giftNew=null;fx=[];trip=coast=0;litT=1;
   if(first&&here){B.cur=P.o;P.aim=0;P.lostN=0;if(fish&&!fish.hit)fish=null;froze=true;sT=idle=bubT=0;return}
   if(first)B.cur=FIRST();
   if(B.q.length)go('find');else if(B.cur)startWash();else toBank()}
 }
});
