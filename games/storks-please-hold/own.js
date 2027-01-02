// Storks, Please Hold: what the feed needs to know (see shared/page.js).
// Before the first press the game's own helper, who also tries out new skies, sits at the lamps. Good towers, one after the other
const DUTY=[24,200,13,206,30,4];let kept=null,duty=0,mate=null,hello2=0;
const shift=()=>{const i=DUTY[duty++%DUTY.length];E=null;mate={R:rng(duty*31+3)};begin(i);S.ease=.45;for(let n=0;n<60*11;n++){step(S);helper(S,.97,mate)}S.ev=[]};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // who has to wait waits, who can sail through sails through, and whoever drifts past gets a hello
 show:{
  start(){kept=B;B=fresh();B.mute=kept.mute;for(const k of ['tap','out','wake','told','paper','vane','pass','eve'])B.seen[k]=1;B.town=TOWN.filter((_,i)=>i%2===0).map(q=>q[0]);B.st=24;B.end=1;S=null;began0=true;duty=0;hello2=0;shift()},
  /* a new tower every half minute */
  step(){if(!S||S.over||panel||S.t>34){shift();return}still=false;S.tea=Math.max(S.tea,6);for(let i=0;i<3;i++)helper(S,.97,mate);
   if(S.ps&&!S.ps.off&&S.ps.t>2&&now>hello2){hello2=now+.45;greet(S)}drain()},
  // the real book again. Somebody new starts at the first tower, where the first stork waits as long as it likes
  end(){B=kept;kept=null;S=null;E=null;P=null;panel=null;began0=false;which=0;skySet=skyTwo=null;page=0;pick='';shake=0;purseT=0;
   if(B.offer){begin(B.at>=SKY?SKY:B.at);S.idle=1;show('offer')}else if(B.at>=SKY&&!B.end){begin(SKY-1);S.idle=1;show('end')}else if(B.at>=SKY){begin(SKY);S.idle=1;show('skies')}else begin(B.at)}
 }
});
