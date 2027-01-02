// Two Spoons Make a Ladle: what the feed needs to know (see shared/page.js). Everything is a tap or a hold, so a flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!mute),
 muted:()=>mute,
 still:()=>true,
 rest:()=>page?100:0,
 back:()=>resume(),
 tell:told,
 // it plays the first room, over and over in different ways. The first press brings the real shelves back
 show:{start(){demoOn()},step(){DM.t-=.05;if(DM.t<=0)demoStep()},end(){demoOff()}}
});
