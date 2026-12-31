// Smells by Appointment: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#bsnd',
 mute,
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>V.panel?48:0 /* the boat rocks in the evening picture */,
 tell:()=>`Day ${m.day} at ${m.q===8&&m.port?m.port.n:Q[m.q].n}. ${m.coins} coins, ${m.jars.length} jars on the shelf, ${wishes(m)} wishes granted, ${strands(m)} of 7 threads of the smell nobody can name${m.fin?', and it has been found':''}.`
});
