// Bury a Teaspoon: what the feed needs to know (see shared/page.js). Written by hand.
Page.own({
 save,
 back(){/* nothing moves on until they touch it */resting=true},
 button:'#snd',
 muted:()=>!!S.mute,
 mute:()=>setMute(!S.mute),
 still:()=>true, // nothing in it ever uses up or down
 tell:()=>`${Object.keys(S.known).length} of ${ORDER.length} plants grown, ${S.cash} pennies, ${S.open} of 5 stretches of the bed open. ${S.end?'The box has been opened.':S.ask.filter(Boolean).map((o,i)=>o.story&&o.k?`Somebody wants: ${KIND[o.k].name}.`:'').join(' ')}`
});
