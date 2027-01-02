// Rag and Riddle: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let act=null,acts=0;
// one evening in the show: flick through a pile, keep what suits the riddle, then pin an outfit that answers it
function* evening(){
 const rest=function*(n){for(let i=0;i<n;i++)yield},glide=function*(f,a,b,n){for(let i=1;i<=n;i++){const e=i/n,k=e*e*(3-2*e);f(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);yield}};
 const mute=S.mute,quiet=S.noMusic;S=freshState();S.mute=mute;S.noMusic=quiet;S.venue=S.boss=[0,2,1,4,3,5][acts++%6];S.n.contests=6;S.coins=900;S.level=3+S.venue*2;S.paper=ri(PAPERS.length);
 newRound(S);S.theme=pick(S.options);S.rule='';S.step='rummage';const words=S.theme.words,fits=d=>words.filter(w=>hits(props({d:d.i,q:1}),LEX[w].w).length).length;S.learn=[...words];
 const near=shuffle(D.filter(d=>d.rar<4&&d.tier<=S.venue+2)),n=Array(8).fill(0);for(const d of [...near.filter(fits).slice(0,12),...near])if(n[d.cat]<4&&!S.closet.some(p=>p.d===d.i)){n[d.cat]++;gain(S,make(d.i))}
 // the pile
 startDig(S.venue);dig.pawT=3;yield* rest(9);
 for(let k=0,got=0;k<14&&got<3;k++){const w=dig.paw&&dig.paw.it&&dig.paw.t>.5?dig.paw.it:null,it=w||alive().filter(i=>i.in>=1).pop();if(!it)break;const x=it.x,y=it.y;dig.down(x,y);const h=dig.held;if(!h){yield;continue}
  const keep=h===w||D[h.p.d].rar>1||k>3&&fits(D[h.p.d])>0;
  if(keep){got++;yield* glide(dig.move,[x,y],[dig.bsk.x,dig.bsk.y-20],11);yield;dig.up(dig.bsk.x,dig.bsk.y-20);yield* rest(9)}
  else{const s=(k%2?1:-1),to=[x+s*170,y-30];yield* rest(2);yield* glide(dig.move,[x,y],to,3);dig.move(...to);dig.up(...to);yield* rest(4)}}
 yield* rest(10);
 // the board
 S.dig=null;dig.done=true;dig.run=false;startStyle();let best=null,top=-1;for(let i=0;i<4;i++){const b=buildBoard(st.pool,st.ctx,{size:Math.min(st.ctx.cap,7),look:10,noise:3}),v=scoreBoard(b,st.ctx),q=v.craft+(v.solved?50:0);if(q>top){top=q;best=b}yield}
 yield* rest(4);
 for(const b of best){const c=props(b.p).cat;if(st.tab!==c){st.tab=c;st.off=st.vel=0;yield* rest(4)}const l=cards(c),i=l.indexOf(b.p);if(i<0)continue;const col=Math.floor(i/st.rows)*st.c+st.c/2+trayX(l),most=Math.max(0,Math.ceil(l.length/st.rows)*st.c-W+14),off=clamp(col-W+st.c,0,most);for(let j=0;j<40&&st.off<off-2;j++){st.off+=Math.min(44,off-st.off);yield}
  const x=col-st.off,y=st.trY+4+(i%st.rows)*st.c+st.c/2;st.tray={x0:x,y0:y,o0:st.off,p:b.p,lx:x,lt:clk,mv:0};st.vel=0;yield;st.move(x,y-12);if(!st.drag){st.tray=null;continue}st.drag.it.s=b.s;st.drag.it.r=b.r;const to=[st.bx+b.x*st.k,st.by+(b.y+26)*st.k];yield* glide(st.move,[x,y-12],to,10);st.up(...to);
  if(b.star){yield* rest(5);tool('star')}yield* rest(6)}
 st.sel=null;tools();if(st.sc.solved)confetti(70);yield* rest(46)}
Page.own({
 save,
 button:'#mute',
 muted:()=>S.mute,
 still:()=>!$('#sheet').hidden||!['dig','style'].includes(scr),
 rest:()=>!$('#sheet').hidden&&!$('#sheet .fc')?48:0 /* a face on a card goes on moving */,
 tell:()=>`At ${VENUES[S.venue].name}, style level ${S.level}. ${S.closet.length} pieces in the closet, ${S.n.wins} contests won of ${S.n.contests}.${S.theme?` The riddle now: ${S.theme.title}: ${String(S.theme.brief||'').replace(/[[\]]/g,'')}`:''}`,
 show:{
  start(){save();acts=0;waits=[];shut();act=evening();act.next()},
  step(){if(!$('#sheet').hidden||!['dig','style'].includes(scr)){waits=[];shut();act=evening()}if(act.next().done)act=evening()},
  // the game opens as it always does: somebody new at the first pile, anybody else where they were
  end(){act=null;waits=[];hurryUp=false;ptr=null;bits.length=0;slow=shake=0;dig.held=null;dig.done=true;st.drag=st.tray=null;st.over=true;shut();load();shownCoins=-1;topbar();
   if(S.step==='intro')startDig(0,true);else if(S.step==='kit')firstBoard();else{goHub();if(S.step==='done'&&(S.pickPerk>0||nextBeat(S)||(S.n.contests>0&&!S.kit)))after()}}
 }
});
