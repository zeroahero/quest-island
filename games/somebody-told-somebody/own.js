// Somebody Told Somebody: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps, and sideways on one switch: a flick anywhere changes games at any moment
 rest:()=>view?48:0,
 tell:told
});
