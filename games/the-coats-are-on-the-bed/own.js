// The Coats Are on the Bed: what the feed needs to know (see shared/page.js). Taps only, so a flick anywhere may change games.
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true,
 rest:()=>bookOpen?100:0,
 tell:story,
 // it sorts a pile by itself: the game's own loop does the tapping while "demo" is on, and puts the real save aside and back
 show:{start(){demoStart()},step(){},end(){demoEnd()}}
});
