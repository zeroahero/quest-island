// Bellfolk and the Hush: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>!P.snd,
 still:'#sheet, #show',
 tell:()=>`Stage ${P.stage+1} of 60. Team: ${P.team.filter(Boolean).join(', ')}. ${Object.keys(P.heroes).length} bells found. ${mode==='fight'?'In a fight now.':'Between fights.'}`
});
