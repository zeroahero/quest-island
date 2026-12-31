// Town of Many Hats: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 mute, // while a card is open the button itself does nothing
 muted:()=>S.mute,
 still:'#panel, #sheet',
 tell:()=>`Town level ${S.lvl}. ${panel?`The ${panel} page is open.`:mode==='home'?'They are in their house.':'They are out in the town.'}`
});
