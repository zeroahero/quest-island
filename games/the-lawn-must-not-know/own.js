// The Lawn Must Not Know: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!opt.mute,
 mute:()=>setMute(!opt.mute),
 still:()=>true, // tap and hold only: a flick anywhere changes games at any moment
 rest:()=>panel&&panel!=='pick'?48:0,
 tell:told
});
