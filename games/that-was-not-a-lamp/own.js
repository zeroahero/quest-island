// That Was Not a Lamp: what the feed needs to know (see shared/page.js). Written by hand.
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true, // only taps, holds and sideways slides are the game's: a flick up or down may leave at any moment
 back:()=>{if(!card&&MODE!=='house')held=true}, // it waits, just as it was left, for a touch
 rest:()=>card?100:0,
 tell:()=>told()
});
