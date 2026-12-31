// Bellfolk and the Hush: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save(){/* a fight that is over is written down a moment later. Leaving in between must not lose it */if(mode==='fight'&&endT>0)finish();save()},
 back(){/* the bells practise while they are away, also when the game was only waiting */const s=P.last?(Date.now()-P.last)/1000:0,n=awayPay(P,s),m=Math.min(s,28800)/60;if(n>0){P.notes+=n;queue.push({kind:'away',n,w:m>=60?Math.floor(m/60)+(m<120?' hour':' hours'):Math.floor(m)+' minutes'});save();if(mode!=='fight'){ui();if(!cur)setTimeout(nextShow,650)}}},
 button:'#mute',
 muted:()=>!P.snd,
 still:()=>mode!=='fight'||!$('sheet').hidden||!$('show').hidden, // nothing is ever dragged, but in a fight people tap fast
 tell:()=>`${P.stage>=60?'All 60 stages are done.':`Stage ${P.stage+1} of 60.`} Team: ${P.team.filter(Boolean).join(', ')}. ${Object.keys(P.heroes).length} bells found. ${mode==='fight'?'In a fight now.':'Between fights.'}`
});
