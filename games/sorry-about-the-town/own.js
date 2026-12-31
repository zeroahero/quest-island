// Sorry About the Town: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?48:0,
 tell:()=>`Day ${M.day+1}${s?`, at ${s.P.n}`:''}.`
});
