// Flop Works: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 tell:()=>`In ${s.R.n}. ${stamps(s.m)} stamps, ${s.m.shows} shows.`
});
// The shelf of inventions slides when it is dragged with a mouse too, as a finger does by itself
{const t=document.getElementById('tiles');let d=null;
 t.addEventListener('pointerdown',e=>{d=e.pointerType==='mouse'?{x:e.clientX,s:t.scrollLeft,m:false}:null});
 window.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x;if(Math.abs(x)>6)d.m=true;if(d.m)t.scrollLeft=d.s-x});
 window.addEventListener('pointerup',()=>{const m=d?.m;d=null;if(m){t.dataset.slid=1;setTimeout(()=>delete t.dataset.slid,30)}});
 t.addEventListener('click',e=>{if(t.dataset.slid){e.stopPropagation();e.preventDefault()}},true);
 t.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){t.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
