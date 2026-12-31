// Wet Paint, Good Morning: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment: nothing in this game goes up or down.
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,rest:()=>panelOn?100:0,tell:told});
