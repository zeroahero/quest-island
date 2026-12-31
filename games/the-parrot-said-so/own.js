// The Parrot Said So: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // only taps, holds and slides sideways: a flick anywhere changes games at any moment
 rest:()=>card?48:0,
 tell:()=>`Watch ${W.i+1} of 34, "${W.d.n}", order ${W.k}, ${W.hearts} half hearts left, ${W.mine} mistakes. ${W.ph==='end'?'They are at the ending.':card?'A card is open.':''}`
});
