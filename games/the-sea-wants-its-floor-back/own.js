// The Sea Wants Its Floor Back: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // hold, tap and sideways only: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told
});
