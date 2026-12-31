// Sleepwalk Hotel: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>S.mute,
 still:()=>true, // the game is played with taps only, so a flick anywhere changes games at any moment
 rest:()=>mode==='desk'||panel?48:0,
 tell:()=>`${S.run?`On landing ${S.run.f+1} of 25.`:'At the front desk.'} ${S.runs} nights so far, ${S.open} wings warm.`
});
