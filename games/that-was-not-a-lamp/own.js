// That Was Not a Lamp: what the feed needs to know (see shared/page.js). Written by hand.
let kept=null;
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true, // only taps, holds and sideways slides are the game's: a flick up or down may leave at any moment
 back:()=>{if(!card&&MODE!=='house')held=true}, // it waits, just as it was left, for a touch
 rest:()=>card?100:0,
 tell:()=>told(),
 // it looks for a breath, sometimes through the big glass, catches whatever is pretending and follows it next door. Each evening begins in another room
 show:{
  n:0,wait:0,at:null,
  evening(){const r=[0,3,4,6,2,5,7,1][this.n++%8];m.night=5;m.bond=200;m.been.fill(0);m.holds=1;startNight(r,Math.floor(Math.random()*1e9));S.look=this.n>1?1.2:.5;S.first=false;this.wait=.5;this.at=null;$('home').hidden=true},
  start(){kept={m,seated,end:!!card&&card.name==='end'};m=fresh(Math.floor(Math.random()*1e9));m.shade=kept.m.shade;seated=0;spr.clear();this.n=0;this.evening()},
  step(){held=false;if(card||MODE!=='night'||!S||S.over||S.ph==='out'){this.evening();return}
   if(S.ph==='look')S.look=Math.min(S.look,1.5);
   if(S.ph==='follow'){if(!slide&&S.t>.75)goNext();return}
   if(S.ph!=='find'||slide||black||iris<.9){this.at=null;return}
   if((this.wait-=.05)>0&&!this.at)return;
   const it=S.items.find(i=>i.me);if(!it)return;let x=it.x,y=midY(it.k,it.y,it.s*(it.gs||1));
   // where a finger would really hit it, when something stands close by
   for(const[a,b]of[[0,0],[0,-14],[0,14],[-14,0],[14,0],[-14,-14],[14,-14],[-14,14],[14,14]]){const q=under(S,x+a,y+b);if(q&&q.me){x+=a;y+=b;break}}
   const a=this.at;if(!a||a.it!==it){this.at={it,t:0,far:this.n>1||S.round?Math.random()<.35?1:0:0,d:x>200?-1:1};ptr=[x,y];return}
   a.t+=.05;if(a.far&&a.t<1){const q=clamp(a.t/.75,0,1),z=1-q*q*(3-2*q);if(!lens)lens={x:0,y:0,t:0};lens.x=x+a.d*90*z;lens.y=y+30*z;return}
   if(pressed!==it){lens=null;pressed=it;return}
   pressed=null;this.at=null;this.wait=.35+Math.random()*.6;tapNight(x,y)},
  // somebody new begins the first evening, in the same house. Anybody else is back where the game opens
  end(){pressed=lens=null;P0=null;drag=back=0;held=false;m=kept.m;seated=kept.seated;spr.clear();minis={};const end=kept.end;kept=null;
   if(m.night===0){m.been[0]=Math.max(0,m.been[0]-1);startNight(0)}else{goHouse();if(end)endCard()}}
 }
});
