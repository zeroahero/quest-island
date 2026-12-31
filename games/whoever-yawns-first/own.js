// Whoever Yawns First: what the feed needs to know (see shared/page.js).
Page.own({save,button:'#snd',muted:()=>mute,mute:()=>$('snd').click(),still:()=>true,rest:()=>panel?48:0,back:()=>{if(s)hang()},tell:told});
