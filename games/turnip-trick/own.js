// The Turnip Trick: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,nth=0,seed=0,busy=0,idle=0,want=null;
// one short party after another: first as the trickster, then as the warden who catches one
const party=()=>{seed=1+Math.random()*1e8|0;const role=nth%2?'warden':'trick',map=nth<2?'hall':MAPS[(nth>>1)%3].id;nth++;startRound({map,role,twist:'',famed:'',skill:.3,knack:'none',easy:true,find:null,grudge:0,seed});
 step0={a:1,b:1,c:1,d:1,h:1,out:1,map:1};s.chars[s.tk].cool=1;busy=idle=0;want=null};
const walkTo=(x,y)=>{const[a,b]=steer(s,s.chars[0],x,y);stick={id:-1,x0:-999,y0:-999,x:-999+a*56,y:-999+b*56,t:0,far:99}};
// is nobody else in the way of the bubble?
const open=(y,c,d)=>!living(s).some(o=>{if(o===y||o===c)return false;const k=((o.x-y.x)*(c.x-y.x)+(o.y-y.y)*(c.y-y.y))/(d*d||1);return k>0&&k<1&&hyp(y.x+(c.x-y.x)*k-o.x,y.y+(c.y-y.y)*k-o.y)<28});
Page.own({
 save,
 button:'#mute',
 muted:()=>v.mute,
 still:()=>Page.showing||mode!=='play',
 rest:()=>mode==='pause'||mode==='reveal'||ui.className==='pg'?100:0,
 tell:()=>`Level ${v.lv}, ${v.rounds} rounds played. ${s&&['play','pause','reveal'].includes(mode)?`In a round now, at ${s.map.name}.`:'Between rounds.'}`,
 show:{
  start(){kept=v;v=newSave();v.mute=kept.mute;v.awards.pocket=1;nth=0;party()},
  step(){if(!s||mode!=='play'&&(mode!=='ending'||endT>2.6)||s.chars[0].out||s.t>55){party();return}if(mode!=='play')return;
   const y=s.chars[0],far=c=>hyp(c.x-y.x,c.y-y.y);
   // nobody is sure enough to put an end to it
   if(y.role==='trick')for(const c of s.chars)c.sus[0]=Math.min(c.sus[0],c.horn?.5:.68);
   if(y.cool>3.5)y.cool=3.5;if(y.load>1.5)y.load=1.5;const ready=y.role==='trick'?y.cool<=.9:s.poofs>0||s.t>12;
   if(hyp(y.vx,y.vy)<14)idle++;else idle=0;
   if(--busy<=0||!want||want.i&&want.out){busy=8;want=null;
    if(idle>14){const c=spot(s);want={x:cx(s.map,c),y:cy(s.map,c)};busy=18;idle=0}
    else if(ready){if(y.role==='trick'){let b=1e9;for(const c of living(s))if(c.i){const q=pathLen(s,y,c.x,c.y)+watchers(s,y,c)*60;if(q<b){b=q;want=c}}}else want=s.chars[s.tk]}
    else{let b=1e9;for(const o of s.buttons){const q=pathLen(s,y,o.x,o.y);if(q<b){b=q;want=o}}}}
   if(!want)return;
   if(ready&&want.i){const d=far(want);if(y.role==='trick'){if(y.cool<=0&&d<T.reach&&clearLine(s,y.x,y.y,want.x,want.y,opaqueC)){doAct(want.i);busy=0;return}}
    else if(s.vis[want.i]&&d<T.range*.6&&y.load<=0&&open(y,want,d)){doAct(want.i);return}
    if(d<26){stick=null;return}}
   walkTo(want.x,want.y)},
  end(){const was=s,at=seed;stick=null;keys={};v=kept;kept=null;if(v.rounds){s=null;home();return}
   // somebody new: the same guests stand where they stood, all of them on their feet again, and wait for the first step
   cards=[];startRound({map:'hall',role:'guest',twist:'',famed:'',skill:0,knack:v.knack,easy:true,first:true,find:planFind(v),grudge:v.grudge,seed:at});
   if(was&&was.map===s.map){for(const c of s.chars){const o=was.chars[c.i];if(o){c.x=o.x;c.y=o.y;c.fx=o.fx;c.fy=o.fy}}const y=s.chars[0],m=s.map,near=c=>hyp(cx(m,c)-y.x,cy(m,c)-y.y);let k=0;for(const c of m.floor.slice().sort((a,b)=>near(a)-near(b)))if(c!==cellOf(m,y.x,y.y)&&k<6)s.buttons[k++]={x:cx(m,c),y:cy(m,c),t:0};look(s);snap();hud(true)}
   teach()}
 }
});
