// Rooms for Nobody: what the feed needs to know (see shared/page.js). Written by hand.
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true, // only taps, holds and sideways slides are the game's: a flick anywhere may leave, at any moment
 rest:()=>CARD?60:0,
 tell:()=>state()
});
