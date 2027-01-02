// Five People, One Umbrella: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!B.mute),
 muted:()=>!!B.mute,
 still:()=>true,
 rest:()=>page?48:0,
 back:()=>resume(),
 tell:told,
 // the game has its own way of playing itself. It keeps the real save aside and puts it back at the first press
 show:{start(){demoOn();DM.feed=1},step(){demoStep()},end(){demoOff()}}
});
