// Shoal keeper: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 mirror:true,
 button:'#mute',
 muted:()=>opt.mute,
 still:'#sheet, #over.fin', // a gift card opens in the middle of steering, so a stroke must not change the game there
 tell:()=>`In ${AREAS[s.m.area].n}, water ${s.m.area+1} of ${AREAS.length}. ${s.m.shoal} fish follow them, of ${Object.keys(s.m.sp).length} kinds. ${Object.keys(s.m.beat).length} big ones beaten.`
});
