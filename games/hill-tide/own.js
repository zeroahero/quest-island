// Hill Tide: what the feed needs to know (see shared/page.js).
let kept=null,nth=0,turned=0;
/* nobody has to press for this one: no card, no hand, a new country every ride */
const roll0=()=>{panel=null;buttons=[];keysEl.textContent='';NEXT=null;last=null;pops.length=0;nightOn=false;turned=0;const land=[0,2,4,1,5,3][nth++%6];B.at=land;B.land=5;B.rides=9;B.thing=B.own[nth%B.own.length];put(start(B,{land,sky:'clear',seed:4211+nth*977}));wipe=nth>1?1:0;go(S);S.watch=[];acc=0};
const steer=S=>{const q=S.me;if(S.tube){q.hold=S.tube.y+S.tube.v*.3>band(S,S.tube)[0]?1:0;return}if(S.phase!=='ride')return;if(q.hold!==2||!q.air)q.hold=pilot(S,q,.95);if(!q.air)turned=0;else if(q.air>.1&&!turned){turned=1;if(q.eta>.95&&!q.rail&&!(S.fare&&S.fare.f.k==='calm'))slide(nth+Math.floor(q.u/900)&1?1:-1)}};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // hold, let go and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // a fair rider: it presses down the slopes, lets go at the top and turns over whenever there is air enough
 show:{
  start(){kept=[B,bootSeed];nth=0;B=freshBook();B.mute=kept[0].mute;B.seed=77;B.own=['door','bath','bed'];B.seen={flip:9,look:1,ok:9,out:1,tube:1,tubes:3,hatp:99};shownD=0;drive=steer;roll0()},
  step(){if(panel||still||S.phase==='done')roll0()},
  end(){drive=null;press(0);[B,bootSeed]=kept;kept=null;panel=null;buttons=[];keysEl.textContent='';last=null;pops.length=0;hint=null;hintA=0;nightOn=false;mountKey='';shownD=B.d;acc=0;nextRide(1);put(NEXT);NEXT=null;wipe=1;if(B.rides){nextRide(1);open(B.end&&!B.seen.fin?'end':'rest')}else go(S)}
 }
});
