// Half Past Cheese: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 mute:()=>setMute(!muted),
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>mode==='home'&&!document.querySelector('#page').hidden?48:0,
 tell:()=>{const q=state();return `Day ${q.day}, ${q.season}. ${q.hours} of 12 hours mended, ${q.crumbs} crumbs.${q.kid?` The little one is called ${q.kid}.`:''}`}
});
