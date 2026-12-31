// Nobody Ate the Cake: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute:()=>setMute(!muted),
 still:()=>true, // taps and sideways slides only: a flick anywhere changes games at any moment
 play:()=>{held=false},back:()=>{held=false}, // nothing is lost while nobody touches it, so it goes straight on
 rest:()=>page?48:0,
 tell:told
});
