// Mind Your Own Floor: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps only: a flick anywhere changes games at any moment, and takes back what its touch began
 rest:()=>panel?48:0,
 tell:told
});
