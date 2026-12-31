// Duel for Rain: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>v.opt.mute,
 still:()=>screen!=='fight'||paused,
 tell:()=>`${Object.keys(v.beat).length} of ${FOES.length} rivals beaten, ${v.st.wins} duels won. ${screen==='fight'&&s?`In a duel with ${FOES[foe].n} now: they have ${Math.ceil(s.p.hp)} health, the rival ${Math.ceil(s.f.hp)}.`:`Between duels, in ${AREAS[FOES[foe].a].n}.`}`
});
