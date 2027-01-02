// Nobody Ate the Cake: what the feed needs to know (see shared/page.js).
let kept=null,wait_=0,evening_=0,second=null;
const NIGHTS=[4,8,5,13,2,17,9,20,6,24,12,16];
const party=()=>{start(NIGHTS[evening_++%NIGHTS.length]);wait_=18;second=null};
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute:()=>setMute(!muted),
 still:()=>true, // taps and sideways slides only: a flick anywhere changes games at any moment
 play:()=>{held=false},back:()=>{held=false}, // nothing is lost while nobody touches it, so it goes straight on
 rest:()=>page?48:0,
 tell:told,
 // somebody small goes round the party: lights out, a word with everybody, two cards together, and then the finger. Every evening is another one
 show:{
  start(){save();kept=m;m=born();m.know={talk:1,pair:2,slide:1,press:1,accuse:1,prop:1};evening_=0;party()},
  step(){held=false;hand=null;if(page||!Z||Z.over){party();return}if(Z.ph==='before'){Z.t=.1;if(--wait_<0){dark();wait_=14}return}
   if(Z.ph!=='play'||Z.pair)return;if(--wait_>0)return;if(Z.hush){if(Z.hush.st===2&&Z.hush.t>3){party();return}if(!Z.hush.st&&Z.hush.t>1)verdict();return}
   if(second){const c=second;second=null;if(Z.pick&&live().includes(c)){tapCard(c);wait_=10}return}
   const n=nextMove();if(!n){party();return}wait_=26;if(n.t==='pair'){Z.pick=null;second=n.p[1];tapCard(n.p[0]);wait_=11}else if(n.t==='accuse')accuse(n.g);else if(n.t==='talk'||n.t==='press'){tapGuest(n.g);wait_=n.t==='press'?44:30}
   else if(n.t==='prop'){const c=left().find(c=>c.at===n.r&&c.spot===n.spot);if(c&&c.held){wait_=6;return}if(n.spot<4)tapProp(n.r,n.spot);else{go(n.r);gain(c,px(n.r,195),topY())}}},
  // a mystery only makes sense from its first card, so somebody new begins the first evening. Anybody else is back in theirs
  end(){m=kept;kept=null;second=null;held=false;Z=page=bub=hand=press=null;later=[];fx=[];drag=drag2=drag3=0;if(!(m.cur&&resumeEvening(m.cur))){if(m.done[LAST])page={k:'home',i:0,t:0};else start(nextEvening())}}
 }
});
