// The Parrot Said So: what the feed needs to know (see shared/page.js).
/* before the first press: somebody with a good ear is on watch. Hers are done, his are left alone, a mate who falls for it is steadied, and gulls,
   something heavy and a song come early. i: the watch, p: how he is dressed, e: what comes, and after how many orders */
let kept=null,turnOf=0,rested=0;
const ROTA=[{i:4,p:['','hat','hat'],e:['raid','haul','song'],sel:['nell','tibb','oskar']},{i:9,e:['haul','song','raid'],sel:['nell','fenna','pim']},{i:22,p:['hat','sail','barrel'],e:['song','raid','haul'],sel:['marrow','oskar','sir']},{i:19,e:['haul','raid','song'],sel:['ludo','nell','ada']},{i:27,e:['raid','song','haul'],sel:['tibb','sir','nell']}];
const SHOWN=[['swallow','bell'],['mermaid','rose'],['anchor','heart'],['moon','fish'],['eye','snake']];
const nextWatch=()=>{const R=ROTA[turnOf%ROTA.length];if(card)shut();TC=null;KB={};M.sel=R.sel;M.tat=['star',...SHOWN[turnOf%5]];M.hang=turnOf?DEEP[turnOf*3%16].id:'';
 if(turnOf)M.up=[['stripes','flags','cat'],['roses','navy','lamps','kite'],['night','black','goose','dolphin'],['patch','pink','plants','cat'],['stripes','green','lamps']][turnOf%5];
 if(turnOf)bakedSea=-1;setOff('w',R.i,false);hush();W.d={...W.d,q:.5,y:0,...R.p?{p:R.p}:{}};W.script=[];W.k=W.d.n2-17;W.row=turnOf?4:7;W.hearts=W.max;W.t=.25;W.evs=R.e.map((h,n)=>[W.k+3+n*5,h]);W.floT=2.5;rested=V.t;turnOf++};
const grab=(k,x,y)=>{TC={pid:-7,x,y,dx:0,at:performance.now(),k,n0:0,show:1}};
/* what the hand does now, held or slid like a real one */
const reachFor=a=>{const k=cellOf(a),x=cellX(k),y=cellY();if(k==='bell')V.bellV=9;grab(k,k==='wheel'?CX-(a==='left'?-1:1)*R3()*.35:x,y);TC.a=a};
const DEMO={
 start(){kept=M;M=Object.assign(fresh(77),{at:34,tut:1023,sw:Array(34).fill(2),gold:20,ship:SHIP.map(t=>t.id),met:CREW.map(c=>c.id),seed:(Math.random()*1e9)|0});turnOf=0;nextWatch()},
 step(){if(!W||card||W.ph==='end'||W.ph==='done'&&V.done<.3){nextWatch();return}if(W.ph==='done')return;if(asleep)awake();V.idle=0;const free=!TC&&V.t-rested>.28,done=()=>{rested=V.t};
  for(const[i,m]of W.mates.entries())if(m.r>.75||m.nap>.9){steady(W,i);events();break}
  if(W.flo&&W.flo.k!=='crab'&&W.flo.t>1.7){take(W);events()}
  if(TC){const q=TC;q.n0++;
   if(q.k==='bell'){if(q.n0>3){TC=null;W.hold=0;hand('bell');done()}}
   else if(q.k==='wheel'){q.dx+=(q.a==='left'?-1:1)*12;if(q.n0>3){TC=null;hand(q.a);done()}}
   else if(q.k==='rope'){if(W.ph==='haul'?!W.h.ok||W.h.nx<.14||q.used:q.used||q.n0>30||W.ph==='raid'){TC=null;W.hold=0;done()}}
   else TC=null;return}
  if(!free)return;
  if(W.ph==='haul'){if(W.h.ok&&W.h.nx>.3)reachFor('rope')}
  else if(W.ph==='raid'){const i=W.r.L.findIndex(q=>q.on&&q.k!=='duck'&&W.r.t>q.at+.5);if(i>=0){shoo(W,i);events();done()}}
  else if(W.ph==='song'){if(W.s.you)reachFor(W.s.need[W.s.j])}
  else if(W.ph==='order'){const t=W.win-W.left;if(W.good&&(W.wait||t>.6)){if(W.sit&&W.sit===cellOf(W.good)){hand(W.good);done()}else reachFor(W.good)}
   else if(!W.good&&W.crk&&W.o.length<2&&W.o[0].by==='par'&&t>.8&&W.row%3===0){feed(W,'par');events();done()}}},
 /* somebody new is on her first watch, on the same water, and the first order waits for them. Anybody else is where they were, as when the game opens */
 end(){if(!kept)return;M=kept;kept=null;TC=null;KB={};if(card)shut();hush();V.last='';V.press=V.rope=V.calm=V.joy=V.gone=V.lineT=V.feather=V.hop=V.crossT=V.shake=V.roll=V.rollV=V.sink=0;if(turnOf>1)bakedSea=-1;const at=min(M.at,LAST);W=null;setOff('w',at,M.at>0)}
};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // only taps, holds and slides sideways: a flick anywhere changes games at any moment
 rest:()=>card?48:0,
 tell:()=>`Watch ${W.i+1} of 34, "${W.d.n}"${W.rough?', the rough one':''}, order ${W.k}, ${W.hearts} half hearts left, ${W.mine} mistakes. ${M.gold} gold, ${M.ship.length} things on the ship, ${M.deep.length} of 16 pulled up from the deep. ${{haul:'Something heavy is on the rope.',raid:'Gulls are after the soup.',song:'They are singing a song back.',end:'They are at the ending.'}[W.ph]||(card?'A card is open.':'')}`,
 show:DEMO
});
