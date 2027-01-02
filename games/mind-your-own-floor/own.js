// Mind Your Own Floor: what the feed needs to know (see shared/page.js).
let kept=null,nth=0,me=null;
/* a floor some way into its night, with both sides busy. The neighbour is a little sleepy, and the one who plays for us is not: it uses the game's own player */
const floor=()=>{began([4,16,5,7,13,15,3][nth++%7]);waiting=false;S.brain.sk*=.6;me={sk:.95,hab:'even',t:0};while(S.t<22&&!S.over){think(S,0,me);step(S)}S.ev.length=0;shareA=count(S,0)/(S.C*S.R);shareB=count(S,1)/(S.C*S.R)};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps only: a flick anywhere changes games at any moment, and takes back what its touch began
 rest:()=>panel?48:0,
 tell:told,
 show:{
  start(){kept={B,S,nightI,extra,waiting,still,panel,res,after};const b=fresh();b.mute=B.mute;b.seed=1+Math.floor(Math.random()*9e5);b.night=16;b.plays=1;b.own=['goose','dog','fox','hare','basin','statue','sandal'];b.box=['goose','dog','fox','hare'];b.tool='sandal';for(const k of ['took','built','basin','big','chip','tool'])b.seen[k]=1;B=b;nth=0;floor()},
  // a won floor is swept clean first, then the next one begins
  step(){if(panel||S.over&&(S.win!==0||after<.4)){floor();return}still=waiting=false;idle=0;if(!S.over)think(S,0,me)},
  // everybody is where the game opened. Somebody new has a small quiet floor that starts at once, with the drawn hand to show the first tap
  end(){const k=kept;kept=me=null;({B,S,nightI,extra,waiting,still,panel,res,after}=k);tray=sel=null;aim=false;fx=[];flips=[];dim=[];later=[];buttons=[];low={};for(const o of [pops,gateY])for(const i in o)delete o[i];sweepT=acc=heat=shake=idle=0;shareA=count(S,0)/(S.C*S.R);shareB=count(S,1)/(S.C*S.R);size();
   if(waiting&&!panel&&!extra&&nightI===0&&!B.won.length){waiting=false;idle=1.5}}
 }
});
