// The Parrot Said So: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // only taps, holds and slides sideways: a flick anywhere changes games at any moment
 rest:()=>card?48:0,
 tell:()=>`Watch ${W.i+1} of 34, "${W.d.n}"${W.rough?', the rough one':''}, order ${W.k}, ${W.hearts} half hearts left, ${W.mine} mistakes. ${M.gold} gold, ${M.ship.length} things on the ship, ${M.deep.length} of 16 pulled up from the deep. ${{haul:'Something heavy is on the rope.',raid:'Gulls are after the soup.',song:'They are singing a song back.',end:'They are at the ending.'}[W.ph]||(card?'A card is open.':'')}`
});
