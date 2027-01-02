// The Lawn Must Not Know: what the feed needs to know (see shared/page.js).
/* a mole that knows what it is doing, for the time before the first press. quick: nobody is looking yet */
let kept=null,stuck=0,mark='';
const clean=()=>{for(const q in FROM)delete FROM[q];for(const q in SPOT)delete SPOT[q];FAN.clear();parts.length=pops.length=later.length=0;info=null;page=book=0;toolSay='';shake=0};
/* the room somebody waits for, then good neighbors, and nobody kept awake */
const worth=(i,k)=>{let v=pairsAt(S,i,k).length-(trouble(S,i,k)?3:0);for(const j of near(i)){const c=S.cells[j];if(isRoom(c)&&(tag(c.k,'h')&&tag(k,'l')||j===i+COL&&tag(c.k,'d')&&tag(k,'w')))v-=3}
 for(const g of S.wait){const G=GUEST[g],by=q=>near(i).some(j=>isRoom(S.cells[j])&&S.cells[j].k===q);if(G.k===k)v+=!G.by||by(G.by)?6:1;if(G.by===k&&by(G.k))v+=5}return v};
const started=i=>S.cells[i].n/S.cells[i].N,held=i=>{const c=S.cells[i];return c.tr.some(t=>!t.d&&c.n/c.N>=t.a-1e-9)};
const mole1=quick=>{
 if(S.pick){if(quick||pickT>1.3){const i=S.pick.i;choose(S,S.pick.o.slice().sort((a,b)=>worth(i,b)-worth(i,a))[0])}return}
 const v=S.serve.find(v=>quick||v.t<14.6);if(v)serve(S,v.i);
 const heard=Math.max(0,...S.w.filter(w=>!['off','nap','home'].includes(w.st)&&w.k!=='judge').map(w=>w.att)),hill=S.hill.findIndex(h=>h>.1),D=S.dig,room=sackMax(S)-S.sack;
 if(hill>=0&&room>3)flatten(S,hill);if(S.sack>sackMax(S)*.6&&bestPlace(S)>=0)dump(S,-1);if(heard>.62&&S.bell>=1&&S.w.some(w=>w.k==='owner'&&['kneel','check','walk','stand'].includes(w.st)))ring(S);
 /* somebody is right above: not a sound */
 hush=heard>(hush?.1:.36);if(hush||room<1.5){release(S);return}if(S.mole.stun>0)return;
 let i=D?D.i:-1;if(i<0){const L=[];for(let j=0;j<CELLS;j++)if(canDig(S,j))L.push(j);if(!L.length){/* every room is there, but not the right one */const j=S.cells.findIndex((c,j)=>isRoom(c)&&c.g==null&&c.k!=='lobby'&&!c.box&&S.wait.length&&!S.wait.some(g=>GUEST[g].k===c.k||GUEST[g].by===c.k));if(j>=0)change(S,j);return}
  i=L.sort((a,b)=>started(b)-started(a)||rowOf(a)-rowOf(b)||Math.abs(a-S.mole.i)-Math.abs(b-S.mole.i))[0]}
 /* clay lets go of a paw that is lifted */if(D&&D.gum>.45){release(S);return}
 if(held(i)){if(D)release(S);else if(S.all-(S.tapT==null?-9:S.tapT)>.27){touchCell(i);release(S)}}else if(!D)touchCell(i)};
let hush=false;
/* on a phone the feed's own words lie low in the picture. Meanwhile the cards come up above them, the sack and the bell wait behind Claude's box,
   the mole digs where it can be seen, and a banner is only its first words, floating up */
const low1=()=>XL>-190,floor=up=>{BASE=VH-B0-46;BY=BASE-62;delete pops.push;if(!up||!low1())return;BASE-=Math.max(0,Math.min(127/k,BASE-GY-250));BY=VH-B0+36;
 pops.push=p=>{const i=pops.findIndex(q=>q.first);if(p.big&&i>=0)pops.splice(i,1);return Array.prototype.push.call(pops,p.big?{first:1,a:p.a,x:VW/2,x0:VW/2,y:GY+84,t:0,d:2.2,s:fitD(p.a,17,VW-60),c:p.c}:p)}};
/* an evening is over: straight on to the next, with something from the shop */
const evening=()=>{close(S);for(const t of['claws','sack','slip','rose','claws'])buy(S,t);next(S);S.ev.length=0};
/* a few evenings go by in a moment, until there is a hotel to see and the next room is nearly dug */
const hotel=()=>{clean();floor(true);let n=0;for(;;){S=start(1+Math.floor(Math.random()*1e9));S.tools={claws:5,slip:3,sack:2,rose:2};S.seen={dump:1,flat:1,tap:1,serve:1,bell:1,hush:1,pick:1};hush=false;let ok=false;
  for(let j=0;j<60*900&&!ok;j++){step(S,DT);S.ev.length=0;if(S.phase!=='eve')break;if(j%3===0)mole1(true);if(S.t>EVE-1&&!S.pick)evening();
   ok=S.stars>=2&&homes(S)>=7&&S.t>8&&S.t<110&&!!S.dig&&!hush&&!S.w.some(w=>w.att>.1||w.st!=='off'&&Math.abs(w.x-colOf(S.dig.i)-.5)<1.1)&&started(S.dig.i)>.82&&!held(S.dig.i)&&!S.cells[S.dig.i].tr.some(t=>!t.d)}
  if(ok||++n>4)break}
 still=false;pickT=idle=stuck=0;shown=S.coins;for(const q in FROM)if(!S.dig||+q!==S.dig.i)delete FROM[q];look(S.mole.i,1);if(low1())camTo=clampCam(cellY(S.mole.i)-RH/2-(BASE-GY)*.78);cam=camTo;MO.x=cellX(S.mole.i);MO.y=cellY(S.mole.i)-20};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!opt.mute,
 mute:()=>setMute(!opt.mute),
 still:()=>true, // tap and hold only: a flick anywhere changes games at any moment
 rest:()=>panel&&panel!=='pick'?48:0,
 tell:told,
 show:{
  start(){kept={S,still,cam,camTo,shown,x:MO.x,y:MO.y};hotel()},
  step(){still=false;floor(true);const now=cellsOpen()+'/'+S.cells.reduce((a,c)=>a+c.n,0).toFixed(1)+S.stars;stuck=now===mark?stuck+1:0;mark=now;if(S.phase!=='eve'||stuck>500){hotel();return}if(S.t>EVE-1&&!S.pick)evening();mole1(false);if(low1()&&!S.pick)camTo=clampCam(cellY(S.mole.i)-RH/2-(BASE-GY)*.78)},
  // the real garden again. For somebody new that is the untouched lawn: the picture glides up to it
  end(){clean();floor(false);const up=cam;S=kept.S;still=kept.still;shown=kept.shown;MO.x=kept.x;MO.y=kept.y;camTo=kept.camTo;cam=first()?Math.min(up,RP*2):kept.cam;down=null;idle=pickT=0;kept=null}
 }
});
