// Moon crumbs: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>M.mute,
 still:()=>scene==='home'||paused||!$('sheet').hidden||!$('card').hidden,
 quick:true, // it is played to a beat
 rest:()=>scene==='run'&&paused?100:!$('sheet').hidden?48:0,
 tell:()=>`The moon is level ${M.moon.lv}. ${Object.keys(M.lings).length} moonlings found. ${scene==='run'?'They are out gathering crumbs.':'They are at home with the moon.'}${M.pal?' '+palSay()+', and comes along.':''}${M.wish?' The moon wishes for '+wishSay()+'.':''}`
});
