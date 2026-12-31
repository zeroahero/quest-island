// Moon crumbs: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>M.mute,
 still:'#sheet, #card',
 tell:()=>`The moon is level ${M.moon.lv}. ${Object.keys(M.lings).length} moonlings found. ${scene==='run'?'They are out gathering crumbs.':'They are at home with the moon.'}`
});
