// The Turnip Trick: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>v.mute,
 still:()=>mode!=='play',
 tell:()=>`Level ${v.lv}, ${v.rounds} rounds played. ${mode==='play'&&s?`In a round now, on the map ${s.map.n||s.map.id}.`:'Between rounds.'}`
});
