// The Glacier Is Running Late: what the feed needs to know (see shared/page.js). A tap and a slide sideways, so a flick up or down may change games at any moment.
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true,
 // it goes on by itself: behind the book a few pictures a second, and when little moves about twenty-five
 rest:()=>pageOpen?120:busy()?0:40,
 tell:story,
 // its own loop does the tapping while "demo" is on, and puts the real save aside and back
 show:{start(){demoStart()},step(){},end(){demoEnd()}}
});
