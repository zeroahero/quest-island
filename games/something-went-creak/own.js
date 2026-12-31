// Something Went Creak: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 mute:()=>setMute(!muted),
 still:()=>true, // taps, holds and slides sideways only: a flick anywhere changes games at any moment
 rest:()=>V.s==='book'||V.s==='page'?40:0,
 tell:told
});
