// Rag and Riddle: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>S.mute,
 still:()=>!$('#sheet').hidden||!['dig','style'].includes(scr),
 rest:()=>!$('#sheet').hidden&&!$('#sheet .fc')?48:0 /* a face on a card goes on moving */,
 tell:()=>`At ${VENUES[S.venue].name}, style level ${S.level}. ${S.closet.length} pieces in the closet, ${S.n.wins} contests won of ${S.n.contests}.${S.theme?` The riddle now: ${S.theme.title}: ${String(S.theme.brief||'').replace(/[[\]]/g,'')}`:''}`
});
