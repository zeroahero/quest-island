// The Empty Plinth: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,nth=0,busyT=0;
const clear=()=>{ptr.clear();stick=null;held=0;for(const k in keys)keys[k]=0;endSlow=0;hurtT=0;slowF=0;tip('');$('ban').hidden=true;banT=0;$('card').hidden=true;endS=null};
/* one bout after another on the first lawn, never the same twice running */
const bout=()=>{clear();const n=nth++;meta.i=[1,2,3][n%3];meta.hero='bruno';meta.seed=31+n*7;fight();$('ban').hidden=true;banT=0;S.p.meter=n%2?55:82;if(S.p.st==='idle')S.p.inv=60};
Page.own({
 save,
 button:'#mute',
 mute:()=>setMute(!muted()),
 muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>paused||mode==='lobby'?48:0,
 tell:()=>`Bout ${meta.i+1} of 28${meta.night?`, night ${meta.night+1}`:''}, at ${placeOf().n}, as ${HERO[meta.hero].n}. ${meta.wins} bouts won.`,
 // it rushes in, pops them up and smashes them through the hedge, dashes out of the shapes, and turns giant when it can
 show:{
  start(){kept=meta;meta=freshMeta();meta.mute=kept.mute;meta.tut=1;meta.wins=9;meta.perks={toss:1,wall:1};hints.ug=1;nth=0;bout()},
  step(){if(mode!=='play'||paused||!S||S.over&&S.overT>75)return bout();const s=S,p=s.p;s.wait=0;if(s.over){stick=null;return}p.hp=Math.max(p.hp,p.max*.35);stick=null;if(busyT>0)busyT--;if(p.c.q.length||!alive(p))return;
   const e=near(s,p),d=e?dist(e,p):1e9,up=airOne(s,p,150),bad=danger(s,p),t=s.f.find(f=>foe(p,f)&&f.st==='tell'&&f.t>f.tl*.55&&dist(f,p)<130);if(!e)return;
   if(p.meter>=100&&d<260)return ask('big');if(up&&up.z>34&&p.big<=0)return ask('flick',sgn(up.x-p.x)*50,0);
   if(!busyT&&p.big<=0&&(bad||t&&t.ak&&t.ak.ug)){busyT=14;return ask('flick',p.x<120?50:p.x>AW-120?-50:sgn(p.x-(t||e).x)*50,0)}
   if(t&&!busyT&&p.big<=0){busyT=16;held=performance.now()+330;return}if(held>performance.now())return;
   if(p.sn>0&&d<120&&s.T>150)return ask('spec');if(d<300)ask('tap');else stick={x:clamp(e.x-p.x,-40,40),x0:0}},
  // somebody new starts the first bout where they stand, against one foe that waits. Anybody else has their own bout back, and it holds its breath
  end(){const at=S&&mode==='play'?clamp(S.p.x,200,AW-200):0,x=cam.x,y=cam.y;clear();meta=kept;kept=null;hints={};if(meta.pend||meta.after){S=null;return lobby()}fight();
   if(tut.on){if(at){const d=at>AW/2?-1:1,f=S.f.find(f=>!f.you);S.p.x=at;S.p.face=d;if(f)f.x=at+92*d,f.face=-d;cam.x=x;cam.y=y}return}
   for(let i=0;i<150&&S.f.some(f=>f.st==='land');i++)step(S);S.ev.length=0;for(const f of S.f)if(!f.you)f.cd=Math.max(f.cd,50);aim(S,0,true);S.wait=.001}
 }
});
