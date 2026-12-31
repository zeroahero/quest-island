// Duel for Rain: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save(){/* a win is written down a moment after it is shown. Leaving in between must not lose it */if(endT>0&&s&&s.mode!=='fight'){endT=0;result()}save()},
 back(){/* a breath before it goes on, like after its own pause */if(screen==='fight'&&s&&!paused)s.hold=Math.max(s.hold||0,.7)},
 quick:true, // it is played to a beat
 button:'#mute',
 muted:()=>v.opt.mute,
 still:()=>screen!=='fight'||paused,
 rest:()=>screen==='fight'?paused?90:0:ui.querySelector('.sheet')?90:0,
 tell:()=>`${Object.keys(v.beat).length} of ${FOES.length} rivals beaten, ${v.st.wins} duels won. ${screen==='fight'&&s?`In a duel with ${FOES[foe].n} now: they have ${Math.ceil(s.p.hp)} health, the rival ${Math.ceil(s.f.hp)}.`:`Between duels, in ${AREAS[FOES[foe].a].n}.`}`
});
