// The Moon Has a Cough: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps, holds and slides sideways only: a flick up or down changes games at any moment
 rest:()=>scr==='case'?0:48,
 tell:told
});
