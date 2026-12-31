// Terribly Overdue: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 mute:()=>setMute(!mute),
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 play:()=>{if(mode==='wait')go()},
 rest:()=>mode==='card'?60:0, // the game doesn't count these frames when it looks for a slow phone
 tell
});
