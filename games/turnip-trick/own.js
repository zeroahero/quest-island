// The Turnip Trick: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>v.mute,
 still:()=>mode!=='play',
 rest:()=>mode==='pause'||mode==='reveal'||ui.className==='pg'?100:0,
 tell:()=>`Level ${v.lv}, ${v.rounds} rounds played. ${s&&['play','pause','reveal'].includes(mode)?`In a round now, at ${s.map.name}.`:'Between rounds.'}`
});
