// It Was Funnier at the Other End: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute,
 still:()=>true, // taps only: a flick anywhere changes games at any moment
 rest:()=>play||fx.length?0:48,
 tell:story,
 show:{start:demoStart,step:demoStep,end:demoEnd}
});
