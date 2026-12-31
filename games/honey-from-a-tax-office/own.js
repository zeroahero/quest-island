// Honey from a Tax Office: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // holds, sideways slides and taps only: a flick up or down changes games at any moment
 tell:told
});
