// Wake the Quiet: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>s.G.set.mute,
 still:'#panel',
 tell:()=>`Level ${s.G.lvl}, on ${AREAS[s.area].n}. ${s.G.open} of ${AREAS.length} islands open, ${Object.keys(s.G.own).length} instruments found.`
});
