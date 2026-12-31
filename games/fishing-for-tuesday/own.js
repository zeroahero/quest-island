// Fishing for Tuesday: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!muted),
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>panel?100:0,
 tell:()=>`At ${SKIES[s.m.sky].n}. ${s.m.st.got} caught so far, ${s.m.beat.filter(Boolean).length} of 8 big ones.${s.m.fin?' They have finished the story.':''}`
});
