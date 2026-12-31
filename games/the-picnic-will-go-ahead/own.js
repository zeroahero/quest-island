// The Picnic Will Go Ahead: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps and slides sideways: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told
});
