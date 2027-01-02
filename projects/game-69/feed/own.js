// The Florist Sells Pants: what the feed needs to know (see shared/page.js). Only taps, so a flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!M.mute),
 muted:()=>!!(kept||M).mute,
 still:()=>true,
 rest:()=>panel?48:0,
 tell:told,
 show:{start:showStart,step:()=>showStep(.05),end:showEnd}
});
