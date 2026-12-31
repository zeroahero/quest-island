// One Claw on the Wheel: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 back,           // a trip under way stands still until the next touch
 rest:()=>panel?100:scr==='harbour'?32:0,
 tell:told
});
