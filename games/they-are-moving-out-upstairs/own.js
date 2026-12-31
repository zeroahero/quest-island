// They Are Moving Out Upstairs: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // sideways slides, taps and holds only: a flick up or down anywhere changes games at any moment
 rest:()=>page?48:0,
 back:()=>resume(), // it stands still until the next touch
 tell:told
});
