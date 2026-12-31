// Wickling Hollow: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save:store,
 button:'#mute',
 muted:()=>S.mute,
 still:()=>view==='map'||view==='home'&&!arr||['sheet','res'].some(i=>!$(i).hidden),
 rest:()=>!$('sheet').hidden?48:0,
 tell:()=>`${S.cr.length} creatures at home, ${Object.keys(S.book).length} kinds found, ${S.hatched} eggs hatched.`
});
