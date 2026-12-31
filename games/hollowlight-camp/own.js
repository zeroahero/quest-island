// Hollowlight Camp: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>S.mute,
 still:'#sheet',
 rest:()=>paused?100:0,
 tell:()=>`${s&&!s.ghost&&!s.banked?`Day ${s.day}, ${s.phase}, of ${s.long?'the Long night':'a six night trip'}.`:'Between trips.'} ${S.runs} trips so far, ${Object.keys(S.bond).length} friends and ${Object.keys(S.keep).length} keepsakes.`
});
