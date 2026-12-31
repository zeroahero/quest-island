// Cork and Key: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>mute,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>panel&&panel!=='Result'?90:0,
 tell:()=>`${Object.keys(m.beat).length} of ${RIV.length} rivals beaten, ${m.st.wins} duels won. ${scr==='duel'&&M?`In a duel with ${RI[M.o.rid].n} now, ${M.wins[0]} rounds to ${M.wins[1]}.`:'Between duels, at the shelves.'}`
});
