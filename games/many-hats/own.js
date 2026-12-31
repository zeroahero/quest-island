// Town of Many Hats: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 mute, // while a card is open the button itself does nothing
 muted:()=>S.mute,
 still:()=>game?!['fire','mayor'].includes(game.role):!!(panel||card), // activities are taps and holds, so a flick changes games. The hose and the scissors are dragged, and so is walking in the town
 rest:()=>card&&!game?48:0,
 tell:()=>`Town level ${S.lvl}. ${panel?'One of their pages is open.':game?'They are in the middle of a small activity.':mode==='home'?'They are in their house.':'They are out in the town.'}`
});
/* On a short screen the list of things took the place of the room, and nobody could move furniture with a finger. There it is folded away: a tap on its tab opens it,
   and choosing something, or a tap on the room, closes it again */
stage.addEventListener('click',e=>{const t=e.target.closest('#home .tabs button');if(t){const same=stage.dataset.list===t.textContent;stage.dataset.list=same?'':t.textContent;stage.classList.toggle('list',!same)}else if(e.target.closest('#home .scroll button'))setTimeout(()=>{stage.dataset.list='';stage.classList.remove('list')},250)},true);
stage.addEventListener('pointerdown',e=>{if(e.target===cv&&mode==='home'&&Page.innerHeight<700&&stage.classList.contains('list')){e.stopPropagation();stage.dataset.list='';stage.classList.remove('list')}},true);
