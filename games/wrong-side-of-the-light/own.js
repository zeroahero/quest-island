// Wrong Side of the Light: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps and slides sideways only: a flick anywhere changes games at any moment
 rest:()=>calm||mode==='card'&&cardT>4?48:0,
 tell:told
});
