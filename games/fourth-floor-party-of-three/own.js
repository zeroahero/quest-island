// Fourth Floor, Party of Three: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 mute,
 still:()=>true, // taps and sideways slides only: a flick anywhere changes games at any moment
 rest:()=>ev||queue.length||fx.length||scr==='finale'?0:40,
 tell:story,
 show:{start:demoStart,step:demoStep,end:demoEnd}
});
