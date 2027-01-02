// Half Past Cheese: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
// the small games it plays by itself: what table, which game, what it looks like
let kept=null,act_=0,beat_=0,hand_=null;
const PLAYED=[['cook','flip','flip',1,11],['post','sort','sort',1,5],['kid','steps','dance',1,8],['cook','chop','chop',1,3],['kid','catch','bubble',2,9],['moon','star','star',0,4],['party','tower','cake',1,6],['cook','stir','stir',1,2]];
const VISITED=[['slide','teapot'],['lamp','ball'],['mapp','chair'],['drum','jams'],['cheese','doll'],['bath','rug']];
const clean_=()=>{for(const q of ['#sheet','#page','#over','#quit','#hint'])$(q).hidden=true;$('#sheet').innerHTML='';shOn=null;ptr=task=run=carry=null;for(const o of [busy,useB,nbHappy])for(const k in o)delete o[k];FXS.length=0;KX.on=KX.sp=0;cam.pan=0;cam.hold=0;you.bed=0};
// a thumb for each small game, twenty times a second
const thumb_=t=>{const h=hand_,slide=(x,to,n)=>x+clamp(to-x,-n,n);h.n++;
 if(t.k==='flip'){if(t.c.some(c=>c.on)){if(t.g)tUp(t,t.x,300);if(++h.w>9){h.w=0;tDown(t,t.x,300)}return}const c=t.c.filter(c=>c.up).sort((a,b)=>b.y-a.y)[0];if(c&&t.g)tMove(t,slide(t.x,c.wx,16)-t.g[0],300)}
 else if(t.k==='catch'){const o=t.it.filter(o=>!o.st&&!o.bad&&o.y>-20&&o.y<312).sort((a,b)=>b.y-a.y)[0];if(t.g==null)tDown(t,t.x,300);if(o)tMove(t,slide(t.x,o.sx??o.x,15),300)}
 else if(t.k==='sort'){if(t.born<.42||t.sw>.5)return;if(!t.g){h.x=180;tDown(t,180,205)}h.x+=(t.bins[0].includes(t.cur)?-1:1)*19;tMove(t,h.x,205)}
 else if(t.k==='belt'){if(t.m.some(m=>!m.hit&&!m.gone&&!m.bad&&Math.abs(m.x-t.at)<=t.v*.03))tDown(t,t.at,200)}
 else if(t.k==='stir'){if(t.last==null){h.x=180;tDown(t,180,200)}const [a,b]=TK.stir.band(t);h.x+=(a+b)/2*.05/.0187;tMove(t,h.x,200)}
 else if(t.k==='trace'){if(h.n%8===0&&t.i<t.pt.length){const q=TK.trace.at(t,t.i);tDown(t,q[0],q[1]);tUp(t,q[0],q[1])}}
 else if(t.k==='steps'){if(!t.tp&&h.n<10)return;const q=t.nt.find(q=>!q.h&&!q.m);if(q&&(!t.tp||t.T>=q.t-.03))tDown(t,q.s===1?270:90,300)}
 else if(t.k==='tower'){const l=t.b[t.b.length-1];if(!t.fall&&h.n>12&&Math.abs(TK.tower.x(t)-l.x)<9)tDown(t,180,200)}
 taskEv()};
const house_=()=>{const o=fresh(7);o.hr=6;o.day=14;o.tut=20;o.cr=86;o.kid.n='Pip';o.kid.age=2;o.kid.mom=N.ages[2];o.kid.tr.funny=4;o.jobs={cook:30,post:20,gears:12,chimes:4,moon:2};o.nd={f:88,r:90,c:86};o.left=8;for(const id of SHOP)if(IT[id].h<=3)autoPlace(o,id,id.length%4);return o};
Page.own({
 save,
 button:'#mute',
 mute:()=>setMute(!muted),
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>mode==='home'&&!document.querySelector('#page').hidden?48:0,
 tell:()=>{const q=state();return `Day ${q.day}, ${q.season}. ${q.hours} of 12 hours mended, ${q.crumbs} crumbs.${q.kid?` The little one is called ${q.kid}.`:''}`},
 // the family lives in a clock that is half mended: somebody runs about the house, then plays one of the small games, and so on
 show:{
  start(){kept=m;m=house_();act_=0;clean_();reset();this.visit()},
  visit(){beat_=0;const L=VISITED[act_%VISITED.length].filter(i=>m.own[i]);look(m.own[L[0]].f);this.todo=L;useThing(this.todo.shift())},
  step(){m.nd.f=m.nd.r=m.nd.c=88;m.left=8;m.used={};if(!$('#sheet').hidden){$('#sheet').hidden=true;shOn=null;ui()}beat_+=.05;
   if(mode==='task'){if(task&&!run.gap&&!task.done){if(!hand_||hand_.of!==task)hand_={of:task,n:0,w:5,x:180};if(hand_.n>1200)endTasks();else thumb_(task)}return}
   if(mode!=='home'){mode='home';return}if(you.q.length||you.act||beat_<1.2)return;
   if(this.todo.length){beat_=0;useThing(this.todo.shift());return}
   const [th,k,sk,lv,s]=PLAYED[act_++%PLAYED.length];beat_=0;startTasks({th,list:[{k,sk,lv,s:s+act_*31}],done:()=>{act(you,'cheer',1.6,'laugh');act(fen,'cheer',1.6,'laugh');flyCrumbs(W/2,H*.5,12);this.visit()}})},
  // back to their own house, which opens as it always does
  end(){m=kept;kept=hand_=null;clean_();pend.on=m.tut>0?1:0;reset();if(m.tut===0){look(1,-14);cam.y=cam.t}}
 }
});
