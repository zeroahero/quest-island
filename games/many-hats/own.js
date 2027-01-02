// Town of Many Hats: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 mute, // while a card is open the button itself does nothing
 muted:()=>S.mute,
 still:()=>game?!['fire','mayor'].includes(game.role):!!(panel||card), // activities are taps and holds, so a flick changes games. The hose and the scissors are dragged, and so is walking in the town
 rest:()=>card&&!game?48:0,
 tell:()=>`Town level ${S.lvl}. ${panel?'One of their pages is open.':game?'They are in the middle of a small activity.':mode==='home'?'They are in their house.':'They are out in the town.'}`,
 // The feed shows only the town itself before the first press, never a card or an activity. So it is played out of doors:
 // one hat after another and what the town does about each, a parcel dash, and the parade
 show:{
  LIST:[['toys',10,'clear','',['baker','performer','fire','mayor']],['dash',17,'clear',''],['toys',15,'clear','bounce',['gardener','mischief','baker','reporter']],['parade',13,'clear',''],['toys',20.5,'clear','lanterns',['performer','detective','mayor','medic']],['dash',11,'snow',''],['toys',12,'clear','giant',['fire','baker','mechanic','mischief']],['parade',21,'clear','bubbles']],
  start(){const s=$('sheet');this.kept={S,W,pl:{...pl},card,s};s&&s.remove();card=null;this.age=this.n=0;this.next()},
  // what the game would still do in a moment belongs to the town it was done in, and is dropped when that is over
  lend(f){const T=setTimeout,age=this.age;setTimeout=(g,t)=>T(()=>{if(age===this.age)this.lend(g)},t);try{f()}finally{setTimeout=T}},
  clear(){this.age++;closeSheet(true);if(panel)closePanel(1);game=march=dash=MV=follow=path=arrive=stick=null;$('goal').hidden=false;$('dash').hidden=true;keys={};queue.length=bits.length=floats.length=flora.length=shots.length=trail.length=0;hatWas=EVON='';combo=comboT=hitStop=shake=banT=resumeAt=0;tipK=-1;
   $('banner')?.remove();$('toasts').textContent='';for(const c of stage.querySelectorAll('.conf'))c.remove()},
  town(s,w){S=s;gridKey='';buildSolids(S);W=w||newWorld(S);chunks.clear();barS=''},
  next(){this.clear();const k=this.kept.S,[kind,clock,wx,mv,hats]=this.LIST[this.n++%8];
   this.town(Object.assign(S0(),{xp:LEVELS[8]+20,lvl:9,lvS:9,tut:3,bt:120,hat:hats?hats[0]:'mayor',clock,wx,wxT:99,day:this.n,mute:k.mute,look:{...k.look},veh:this.n%4?'scooter':Object.keys(VEH).filter(v=>VEH[v].lv<=9).pop(),stats:{links:2,stories:4}}));fillWishes(S);
   Object.assign(W,{starT:999,spawnT:999,hapT:999});Object.assign(pl,{x:466,y:1700,vx:0,vy:0,v:0,a:0,f:1,ride:false,mood:0,hop:0,sq:0,hs:0,dance:0,cd:0});
   this.kind=kind;this.hats=hats;this.t=this.used=0;this.last=[];if(mv)MV={id:mv,id2:'',t:48,s:this.n};
   // half a dozen residents are out in the square
   if(kind==='toys')about(S).sort(()=>Math.random()-.5).slice(0,7).forEach((id,i)=>{const [x,y]=[[540,1702],[408,1712],[596,1772],[372,1790],[570,1850],[420,1862],[500,1690]][i];Object.assign(W.n[id],{x,y,wait:90,pin:1,p:null,in:false,star:0,f:x>480?-1:1})});
   if(kind==='dash')this.lend(startDash);if(kind==='parade')this.lend(()=>startMarch({parade:1,medal:3,xp:0,bt:0,text:''}));
   collide(pl,11);cam.x=clamp(pl.x,VW/2,T.W-VW/2);cam.y=pl.y;hud();bar2()},
  step(){this.t+=.05;if(card||panel||game||mode!=='walk'||this.t>{toys:12,dash:13,parade:11}[this.kind])return this.next();
   if(this.kind==='parade')return march?0:this.next();
   if(this.kind==='dash'){if(!dash)return this.next();const b=B[dash.to];if(this.to!==dash.to||!path){this.to=dash.to;goTo(b.dx,b.dy+14)}return}
   // the nearest one who has not had a turn lately. A new hat after every second go
   for(const n of Object.values(W.n)){n.star=n.ch=0;n.toy=0}if(pl.cd>0||this.t<.5)return;
   const n=Object.values(W.n).filter(n=>n.pin&&!this.last.includes(n)).sort((a,b)=>dist(a.x,a.y,pl.x,pl.y)-dist(b.x,b.y,pl.x,pl.y))[0];if(!n)return this.next();
   if(dist(n.x,n.y,pl.x,pl.y)>78){if(!path)goTo(n.x+(pl.x>n.x?58:-58),n.y+6);return}
   if(this.used&&this.used%2===0&&!this.worn){this.worn=1;wear(this.hats[this.used/2%4]);pl.cd=.35;return}
   path=null;this.worn=0;this.used++;ctxNow=null;combo=-2;comboT=4;this.lend(act);pl.cd=1;this.last.push(n);if(this.last.length>3)this.last.shift()},
  // somebody new starts beside Nell with a bun in hand. Anybody else is back where they were, with whatever was waiting for them
  end(){const k=this.kept;this.clear();this.town(k.S,k.W);Object.assign(pl,k.pl);this.kept=this.last=null;begin();cam.x=clamp(pl.x,VW/2,T.W-VW/2);cam.y=pl.y;for(const t of S.threads)t.asked=0;resumeAt=.4;
   for(let l=S.lvS+1;l<=S.lvl;l++)queue.push(['level',l]);if(S.cred)startMarch({parade:1,medal:S.cred,xp:0,bt:0,text:fill(S.cred>1?PARADE.w:PARADE.f,{A:'nell',B:'pip',T:'',p:'hall',tag:'crowd'})});else if(k.card){card=k.card;stage.append(k.s)}hud();bar2()}
 }
});
/* On a short screen the list of things took the place of the room, and nobody could move furniture with a finger. There it is folded away: a tap on its tab opens it,
   and choosing something, or a tap on the room, closes it again */
stage.addEventListener('click',e=>{const t=e.target.closest('#home .tabs button');if(t){const same=stage.dataset.list===t.textContent;stage.dataset.list=same?'':t.textContent;stage.classList.toggle('list',!same)}else if(e.target.closest('#home .scroll button'))setTimeout(()=>{stage.dataset.list='';stage.classList.remove('list')},250)},true);
stage.addEventListener('pointerdown',e=>{if(e.target===cv&&mode==='home'&&Page.innerHeight<700&&stage.classList.contains('list')){e.stopPropagation();stage.dataset.list='';stage.classList.remove('list')}},true);
