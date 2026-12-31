// After You, Duck: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!mute),
 muted:()=>mute,
 still:()=>true,
 rest:()=>page?48:0,
 tell:told
});
