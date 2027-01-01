// No, Not Like That: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 tell:()=>`They are teaching ${M.house?'Sterling, a silver butler, in another house':'Tiffin, a tin butler'}, in ${ROOMS[V.room].n}. ${M.shown} examples shown so far, ${spoons(M)} spoons, ${M.jar} biscuits in the jar.`+(M.best?` When he teaches them instead, their best is ${M.best} right.`:'')
});
