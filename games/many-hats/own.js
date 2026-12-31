// Town of Many Hats: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 mute, // while a card is open the button itself does nothing
 muted:()=>S.mute,
 still:()=>!game&&!!(panel||card), // an activity is played by dragging, though it lies in the same sheet as the cards
 tell:()=>`Town level ${S.lvl}. ${panel?'One of their pages is open.':game?'They are in the middle of a small activity.':mode==='home'?'They are in their house.':'They are out in the town.'}`
});
