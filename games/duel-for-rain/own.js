// Duel for Rain: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,turn=0,lead=.06,ring0=-1;
const nextShow=()=>{foe=[0,4,2,3][turn++%4];start()};
Page.own({
 save(){if(Page.showing)return;/* a win is written down a moment after it is shown. Leaving in between must not lose it */if(endT>0&&s&&s.mode!=='fight'){endT=0;result()}save()},
 back(){/* a breath before it goes on, like after its own pause */if(screen==='fight'&&s&&!paused)s.hold=Math.max(s.hold||0,.7)},
 quick:true, // it is played to a beat
 button:'#mute',
 muted:()=>v.opt.mute,
 still:()=>screen!=='fight'||paused,
 rest:()=>screen==='fight'?paused?90:0:ui.querySelector('.sheet')?90:0,
 tell:()=>`${Object.keys(v.beat).length} of ${FOES.length} rivals beaten, ${v.st.wins} duels won. ${screen==='fight'&&s?`In a duel with ${FOES[foe].n} now: they have ${Math.ceil(s.p.hp)} health, the rival ${Math.ceil(s.f.hp)}.`:`Between duels, in ${AREAS[FOES[foe].a].n}.`}`,
 // it parries as the ring closes, slips the violet swings, strikes back, and goes on to the next rival of the first village
 show:{
  start(){kept=v;v=newSave();v.opt=kept.opt;v.seen={c:9,d:9,t:9,x:9,s:9,f:9,fl:9};tut=0;storm=false;mode='normal';turn=0;nextShow();s.f.t=.5},
  step(){if(screen!=='fight'||!s||s.mode!=='fight'&&endT<.15){nextShow();return}if(s.mode!=='fight')return;const f=s.f,p=s.p;
   if(f.st==='wind'||f.st==='grace'){if(ring0!==f.id){ring0=f.id;/* mostly dead on, now and then only a block */lead=p.hp>50&&Math.random()<.2?.17:.05}const left=(f.w-f.e)/foeSpeed(s);if(f.k==='f')return;if(f.k==='x'||f.k==='s'){if(left<.1&&p.st!=='dodge')doSwipe(f.k==='s'?'up':'back')}else if(left<lead&&p.st!=='guard'&&p.st!=='whiff')doPress();return}
   if(p.gauge>=100&&f.st!=='talk')doArt();else if(p.st==='idle'&&p.buf<=0&&f.st!=='talk')doPress()},
  // somebody new stays in this yard and meets the first rival. Anybody else is back where they were
  end(){const first=!kept.beat[0]&&!kept.st.wins,a=A.p,b=A.f,mine=screen==='fight'&&foe===0;v=kept;kept=null;endT=shake=zoom=flash=cheer=0;V.slowEnd=0;s=null;
   if(!first){boot();return}foe=0;tut=1;start();A.p=a;if(mine)A.f=b;s.f.t=1.6;setTitle()}
 }
});
