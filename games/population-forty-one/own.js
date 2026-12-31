// Population Forty-One: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 tell:()=>`They rule Nearly, a rock with ${people(S)} inhabitants, in term ${S.term+1} of 6. ${Object.keys(S.props).length} things have changed since the king went out for milk, and there are ${S.coins} coins.`
});
