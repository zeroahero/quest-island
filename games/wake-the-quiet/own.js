// Wake the Quiet: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>s.G.set.mute,
 still:()=>paused==='panel'||!!scene&&scene.k==='end',
 tell:()=>`Level ${s.G.lvl}, on ${AREAS[s.area].n}. ${Math.min(7,s.G.open)} of 7 islands open. Instruments found: ${Object.keys(s.G.own).length}.`
});
