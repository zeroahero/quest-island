// Looking for Winter: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 tell:()=>`They are in ${LAND[M.l].n}, ${M.home?'taking Winter home':'looking for winter'}. The van has ${Math.round(s.cold)} cold and ${M.coins} coins.`
});
