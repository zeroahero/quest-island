// Residents May Whoop: what the feed needs to know (see shared/page.js).
Page.own({save,button:'#snd',muted:()=>!!M.mute,mute:()=>setMute(!M.mute),still:()=>true,back:()=>{resting=true},tell:told});
