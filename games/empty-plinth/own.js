// The Empty Plinth: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 mute:()=>setMute(!muted()),
 muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>paused||mode==='lobby'?48:0,
 tell:()=>`Bout ${meta.i+1} of 28${meta.night?`, night ${meta.night+1}`:''}, at ${placeOf().n}, as ${HERO[meta.hero].n}. ${meta.wins} bouts won.`
});
