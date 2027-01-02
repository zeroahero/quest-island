// The Picnic Will Go Ahead: what the feed needs to know (see shared/page.js).
let kept=null,turnN=0,askT=0;
// the picnics it shows, and who comes along. It starts just before the first weather arrives
const SHOW=[[3,'dad poppy gran dog'],[6,'dad poppy uncle gran'],[14,'dad uncle poppy aunt'],[17,'poppy gran dad baby'],[23,'dad poppy gran uncle'],[25,'dog dad poppy pell']];
const showNext=()=>{const[i,w]=SHOW[turnN++%SHOW.length];B.who=w.split(' ');B.plays=Math.floor(Math.random()*1e5);B.met=[];B.tries={};newMet=[];begin(i);waiting=false;S.hard=.3;S.soft=.4;askT=0;
 const first=S.sched[0];for(let n=0;n<900&&S.t<first.at+DIS[first.id].lead-.6;n++){if(n%12===0)showMove();step(S)}S.ev.length=0;cam=camAt(S.b.x);camy=sunk()};
const showMove=()=>{const to=safest(S);if(dread(S,S.b.x)>3&&Math.abs(to-S.b.x)>4)S.b.tx=to};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps and slides sideways: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // it sits still while the tea is poured, pulls the blanket away from what is coming, and asks whoever can help
 show:{
  start(){kept={B,S,panel,res,free,picI,waiting,still};const m=B.mute;B=fresh();B.mute=m;B.at=9;for(const k of WID)B.hint['a'+k]=1;B.hint.slide=1;turnN=0;showNext()},
  step(){if(panel||S.over&&after<.7)return showNext();still=false;if(S.over)return;if(hotSeat>3&&Math.abs(safeX-S.b.x)>4)S.b.tx=safeX;
   const i=want.findIndex((w,i)=>w&&canAct(S,i));if(i<0)askT=0;else if((askT+=.05)>.3){askT=0;act(S,i);want[i]=0}},
  // somebody new begins the first picnic with the blanket where it lies. Anybody else is back where they were
  end(){const k=kept,x=S.b.x,m=B.mute;kept=null;press=null;B=k.B;B.mute=m;newMet=[];
   if(!B.at&&!B.plays){begin(0);S.b.x=S.b.tx=safeX=clamp(x,HW,N-HW);S.y=blanketY(S);cam=camAt(S.b.x);camy=sunk();return}
   begin(k.picI,k.free);({S,panel,res,waiting,still}=k);S.b.hold=0;safeX=S.b.x;layout();cam=camAt(S.b.x);camy=sunk()}
 }
});
