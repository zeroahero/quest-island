// Lost and Legged: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 mute:sound,
 muted:()=>muted,
 still:()=>true, // the game is played with taps only, so a flick anywhere changes games at any moment
 rest:()=>over&&over!=='end'?48:0,
 tell:()=>`In ${HALL[S.m.hall].n}, hall ${S.m.hall+1} of 6${S.m.lap?`, round trip ${S.m.lap+1}`:''}. ${Object.keys(S.m.led).length} of 42 kinds of case found.`
});
