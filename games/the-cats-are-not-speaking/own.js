// The Cats Are Not Speaking: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute,
 still:()=>true, // taps only: a flick anywhere changes games at any moment
 rest:()=>0,
 tell:story,
 show:{start:demoStart,step:demoStep,end:demoEnd}
});
