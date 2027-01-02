/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access here, fixed steps, seeded chance: runs alone in Node. */
const COL=3,ROW=14,CELLS=COL*ROW,DT=1/60,EVE=180;
/* tags: l loud, h wants hush, w wet, d must stay dry */
const KIND={
 lobby:{n:'The Lobby',lay:0,t:'',say:'Wipe all your feet.'},
 bed:{n:'A Single Room',lay:0,t:'h',say:'One bed, one lamp, no questions.'},
 tea:{n:'Tea Room',lay:0,t:'',say:'Cups the size of a thimble. They are thimbles.'},
 library:{n:'Library',lay:0,t:'hd',say:'Every book has been chewed a little.'},
 cloak:{n:'Cloakroom',lay:0,t:'',say:'Shells and coats, left at owner\'s risk.'},
 ball:{n:'Ballroom',lay:1,t:'l',say:'The floor is a very large penny.'},
 cellar:{n:'Wine Cellar',lay:1,t:'h',say:'The elderflower must not be shaken.'},
 kitchen:{n:'Kitchen',lay:1,t:'l',say:'Everything is slightly crunchy.'},
 music:{n:'Music Room',lay:1,t:'l',say:'The piano has nine keys. It is enough.'},
 laundry:{n:'Laundry',lay:2,t:'w',say:'Socks go in. Fewer come out.'},
 mud:{n:'Mud Bath',lay:2,t:'w',say:'You come out dirtier, but calm.'},
 barber:{n:'Barber',lay:2,t:'',say:'A little off the whiskers.'},
 gallery:{n:'Gallery',lay:2,t:'hd',say:'Mostly portraits of the mole.'},
 suite:{n:'Grand Suite',lay:3,t:'h',say:'A bed with stairs up to it.'},
 boiler:{n:'Boiler Room',lay:3,t:'l',say:'Her name is Brenda. Be polite.'},
 post:{n:'Post Room',lay:3,t:'d',say:'Letters go up the drainpipe.'},
 cinema:{n:'Movie House',lay:3,t:'l',say:'Tonight: Worms of the West.'},
 museum:{n:'Museum',lay:4,t:'h',say:'Old things, looking back at you.'},
 cards:{n:'Card Room',lay:4,t:'d',say:'We play for crumbs.'},
 observ:{n:'Observatory',lay:4,t:'h',say:'It looks down. Nobody else does.'},
 nursery:{n:'Nursery',lay:4,t:'l',say:'Four hundred beds. One family.'},
 grotto:{n:'Grotto Pool',lay:5,t:'w',say:'No diving. No bubbles.'},
 bar:{n:'The Low Bar',lay:5,t:'l',say:'You could not get under it.'},
 ice:{n:'Ice Room',lay:5,t:'w',say:'Somebody asked for it.'},
 dock:{n:'Boat Landing',lay:5,t:'w',say:'A walnut shell leaves at nine.'},
 planet:{n:'Planetarium',lay:6,t:'h',say:'Glow-worms, paid by the hour.'},
 garden:{n:'Winter Garden',lay:6,t:'w',say:'A lawn of our own. We walk on it.'},
 opera:{n:'Opera Box',lay:6,t:'l',say:'The big lady is a small beetle.'},
 vault:{n:'Vault',lay:6,t:'d',say:'It is full of buttons.'},
 chairs:{n:'The Room with Two Chairs',lay:7,t:'h',say:'Reserved, for sixty years.'}
};
const LAYER=['Grass Roots','The Old Roots','Blue Clay','The Old Pipe','The Bone Bed','The Drip','The Quiet'];
const PAIR=[['kitchen','tea','Hot scones'],['tea','library','A pot and a page'],['bed','library','One more chapter'],['cloak','ball','Forty coats, one dance'],['music','ball','A real band'],['kitchen','cellar','Something to go with it'],
 ['laundry','boiler','Dry by nine'],['mud','boiler','Properly hot mud'],['barber','suite','Shaved in bed'],['gallery','museum','Old and older'],['cinema','kitchen','Warm popcorn'],['post','bed','A letter under the door'],['cards','cellar','Double or nothing'],
 ['museum','vault','Please do not touch'],['bar','music','Low lights, high notes'],['grotto','dock','By boat to the pool'],['ice','bar','On the rocks'],['observ','planet','Stars both ways'],['garden','tea','Tea under the palms'],['opera','cloak','Capes, please'],['nursery','cinema','Four hundred tickets'],['grotto','mud','In clean, out dirty']];
/* guests: what they want, and what must be next door (by) */
const GUEST=[
 {id:'stagg',n:'Mr. Stagg',lay:0,k:'bed',say:'I was never here.'},
 {id:'crumb',n:'Miss Crumb',lay:0,k:'tea',say:'Is that cheese? Is THAT cheese?'},
 {id:'lumb',n:'The Widow Lumb',lay:0,k:'library',say:'My husband was cut in two. I left them both.'},
 {id:'lice',n:'The Pillbury Twins',lay:0,k:'cloak',say:'We only came for the hooks.'},
 {id:'moth',n:'Lady Lampwick',lay:1,k:'ball',say:'Which one is the big light?'},
 {id:'snail',n:'Chef Escargot-Not',lay:1,k:'kitchen',say:'In here, I do the cooking.'},
 {id:'toad',n:'Old Cask',lay:1,k:'cellar',say:'Ssh. It is breathing.'},
 {id:'cricket',n:'Maestro Zirp',lay:1,k:'music',by:'ball',say:'I play my own legs.'},
 {id:'centi',n:'Miss Fifty-Pair',lay:2,k:'laundry',say:'Have you seen a left one?'},
 {id:'hog',n:'The Baroness Prickett',lay:2,k:'mud',say:'Nobody ever hugs me. Mud does.'},
 {id:'shrew',n:'Mr. Quiff',lay:2,k:'barber',say:'The usual. Both of them.'},
 {id:'lady',n:'Mademoiselle Dot',lay:2,k:'gallery',say:'It needs more dots.'},
 {id:'badger',n:'Sir Humphrey Brock',lay:3,k:'suite',say:'I am very important. Ask anyone.'},
 {id:'ants',n:'The Night Shift',lay:3,k:'boiler',by:'laundry',say:'Hup. Hup. Hup.'},
 {id:'bat',n:'Postmistress Wick',lay:3,k:'post',say:'Upside down is the right way up.'},
 {id:'earwig',n:'Nobody You Know',lay:3,k:'cinema',say:'I sit at the back.'},
 {id:'fossil',n:'Dame Ammonia',lay:4,k:'museum',say:'I am not a display. I am a guest.'},
 {id:'spider',n:'Madame Lace',lay:4,k:'cards',by:'cellar',say:'I have eight hands, dear.'},
 {id:'owl',n:'Professor Hoo',lay:4,k:'observ',say:'What? Where? You know the rest.'},
 {id:'newt',n:'Captain Newt',lay:5,k:'grotto',say:'I have seen puddles. Real ones.'},
 {id:'frog',n:'Miss Ribbeau',lay:5,k:'bar',by:'ice',say:'One song. Then flies.'},
 {id:'pen',n:'Mr. Frost',lay:5,k:'ice',say:'I took a wrong turn at the Pole.'},
 {id:'glow',n:'Lucie Glow',lay:6,k:'planet',say:'I am the third star on the left.'},
 {id:'rabbit',n:'The Great Alonzo',lay:6,k:'opera',say:'I used to live in a hat.'}];
const GI=Object.fromEntries(GUEST.map((g,i)=>[g.id,i]));
const NEED=[3,6,9,12,15,18,21]; /* guests at home for the next layer; the last one is for the bottom of all */
const TOOL={
 claws:{n:'Silver Claws',gives:'Dig faster',cost:[50, 170, 420, 800, 1300],say:'Dig faster.'},
 slip:{n:'Felt Slippers',gives:'Dig softer',cost:[60, 220, 540, 1000],say:'Dig more quietly.'},
 sack:{n:'A Bigger Sack',gives:'Hold more',cost:[40, 150, 380, 800],say:'Carry more earth.'},
 rose:{n:'Hungry Roses',gives:'Lose earth',cost:[50, 190, 460, 900],say:'Earth sinks away faster up there.'},
 bell:{n:'Doorbell',gives:'Ring sooner',cost:[80, 300, 720],say:'Ring him indoors more often.'},
 fork:{n:'Tuning Fork',gives:'Fewer slips',cost:[110, 420],say:'Roots and stones forgive you.'},
 cart:{n:'Tea Trolley',gives:'Better tips',cost:[80, 300, 700],say:'Guests tip better.'},
 lamp:{n:'Miner\'s Lamp',gives:'More finds',cost:[80, 360],say:'More buttons in the earth.'}};
/* found in the earth. s: part of the story */
const FIND=[
 {id:'marble',n:'A green marble',say:'Scratched on it: A.',s:1,i:4},{id:'thimble',n:'A silver thimble',say:'Now a very good bucket.',i:3},
 {id:'soldier',n:'A tin soldier',say:'Guarding this spot. Nobody told him to stop.',s:1,i:8},{id:'spoon',n:'A runaway spoon',say:'From a picnic in 1931.',i:6},
 {id:'whistle',n:'A tin whistle',say:'Scratched on it: N.',s:1,i:13},{id:'glasses',n:'Half a pair of glasses',say:'Somebody saw half as well after this.',i:14},
 {id:'letter',n:'A note in a bottle',say:'"Arthur. Deeper! Nobody must find it. Nell."',s:1,i:19},{id:'key',n:'A key to nothing',say:'We are keeping it, in case.',i:22},
 {id:'ruler',n:'A wooden ruler',say:'"41 steps from the pear tree." There is no pear tree.',s:1,i:25},{id:'teeth',n:'Somebody\'s false teeth',say:'They were smiling.',i:28},
 {id:'spade',n:'A very small spade',say:'Two children dug here. They got a long way.',s:1,i:30},{id:'ring',n:'A ring',say:'She said yes anyway.',i:33},
 {id:'crown',n:'A paper crown',say:'Dry as the day it was cut out.',s:1,i:37},{id:'moon',n:'A piece of the moon',say:'Or cheese. Miss Crumb is checking.',i:39}];
const ACT={stroll:{e:1,n:'He measures the lawn'},listen:{e:2,n:'He listens'},mower:{e:3,n:'The mower',mask:.95,d:12},dog:{e:4,n:'Biscuit',d:26},sprink:{e:5,n:'The sprinkler',mask:.75,d:15},poke:{e:6,n:'The long spade',d:24},party:{e:7,n:'A garden party',mask:1,d:17},flags:{e:8,n:'Little flags',d:28},expert:{e:9,n:'An expert',d:26},roller:{e:10,n:'The roller',mask:.95,d:11},lamp:{e:11,n:'The lamp',d:22},judge:{e:12,n:'The judge',d:26}};
const rnd=S=>{S.seed=S.seed+0x6D2B79F5|0;let t=Math.imul(S.seed^S.seed>>>15,1|S.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lay=i=>Math.floor(i/COL/2),rowOf=i=>Math.floor(i/COL),colOf=i=>i%COL;
const HP=[26,84,165,250,335,415,495],DIRT=[14,31,46,61,76,90,104];
const near=i=>{const r=rowOf(i),c=colOf(i),o=[];if(c>0)o.push(i-1);if(c<COL-1)o.push(i+1);if(r>0)o.push(i-COL);if(r<ROW-1)o.push(i+COL);return o};
const BOX=(ROW-1)*COL+1;
const makeCells=S=>{const rocks=S.g?[]:[15,26,34],cells=[];
 if(S.g){for(let r=4;r<ROW-1;r+=3)rocks.push(r*COL+Math.floor(rnd(S)*3))}
 for(let i=0;i<CELLS;i++){const L=lay(i),c={s:rocks.includes(i)?'x':'e',n:0,N:i===1?5:i===0||i===2?8:Math.round(HP[L]*(rowOf(i)%2?1.1:.95)),tr:[]};
  const put=(a,k,n)=>c.tr.push({a,k,n});
  if(c.s==='e'&&i>2){const j=rnd(S)*.12;
   if(L===0)put(.5+j,'stone',3);
   if(L===1){put(.35+j,'root',2);if(rowOf(i)%2)put(.7+j,'root',2)}
   if(L===2){put(.5+j,'stone',3)}
   if(L===3){put(.3+j,'root',2);put(.68+j,'stone',3)}
   if(L===4){put(.25+j,'bone',3);put(.62+j,'bone',3)}
   if(L===5){put(.42+j,'stone',3)}
   if(L===6){put(.22+j,'crystal',3);put(.48+j,'crystal',3);put(.74+j,'crystal',3)}}
  cells.push(c)}
 cells[BOX].box=1;
 /* what was not found yet lies in the next garden too, beside a rock if one is in the way */
 for(const f of FIND)if(!S.finds.includes(f.id)){const i=[f.i,...near(f.i),...cells.keys()].find(j=>j>2&&cells[j].s==='e'&&!cells[j].box&&!cells[j].f);if(i!=null)cells[i].f=f.id}
 return cells};
const fresh=seed=>{const S={v:1,g:0,e:1,seed:seed|0,t:0,all:0,phase:'eve',cells:null,mole:{i:1,mv:0,stun:0},dig:null,sack:0,pl:[0,0,0],hill:[0,0,0],coins:0,stars:0,tools:{},home:{},wait:[],finds:[],combos:[],met:[],seen:{},bell:1,w:[],act:null,prog:[],off:4,pick:null,serve:[],arr:3,svT:14,mb:0,mg:0,mt:0,glug:0,echo:0,nz:0,nx:1,sum:null,got:{},fin:0,rise:0,found:0,ev:[],gardens:0};S.cells=makeCells(S);plan(S);return S};
const lv=(S,k)=>S.tools[k]||0,emit=(S,k,o)=>S.ev.push({k,...o});
const rate=S=>4.2+lv(S,'claws')*1.25,quiet=S=>Math.pow(.84,lv(S,'slip')),sackMax=S=>18+lv(S,'sack')*10,plMax=()=>20,soak=S=>.42+lv(S,'rose')*.2;
const bellTime=S=>[46,36,28,21][lv(S,'bell')];
const isRoom=c=>c&&c.s==='r',tag=(k,t)=>!!k&&KIND[k].t.includes(t);
const homes=S=>Object.keys(S.home).length;
const canDig=(S,i)=>{const c=S.cells[i];if(!c||c.s!=='e'&&c.s!=='f')return false;if(i!==1&&S.cells[1].s!=='r')return false;if(lay(i)>S.stars||rowOf(i)===ROW-1&&S.stars<7)return false;return i===1||near(i).some(j=>S.cells[j].s==='r')};
/* what is wrong in a room: 'shake' when something loud is next door, 'drip' when something wet is above */
const trouble=(S,i,kind)=>{const k=kind||S.cells[i].k;if(!k)return'';if(tag(k,'h')&&near(i).some(j=>isRoom(S.cells[j])&&tag(S.cells[j].k,'l')))return'shake';const u=S.cells[i-COL];if(tag(k,'d')&&isRoom(u)&&tag(u.k,'w'))return'drip';return''};
const pairName=(a,b)=>PAIR.findIndex(p=>p[0]===a&&p[1]===b||p[0]===b&&p[1]===a);
const pairsAt=(S,i,kind)=>{const k=kind||S.cells[i].k,o=[];if(k)for(const j of near(i))if(isRoom(S.cells[j])){const p=pairName(k,S.cells[j].k);if(p>=0)o.push([p,j])}return o};
const fits=(S,g,i)=>{const c=S.cells[i],G=GUEST[g];return isRoom(c)&&c.k===G.k&&c.g==null&&!trouble(S,i)&&(!G.by||near(i).some(j=>isRoom(S.cells[j])&&S.cells[j].k===G.by))};
const plan=S=>{const P=[],new1=Object.keys(ACT).find(k=>ACT[k].e===S.e&&k!=='stroll'&&k!=='listen'),pool=Object.keys(ACT).filter(k=>ACT[k].d&&ACT[k].e<=S.e);let t=S.e===1?999:24;if(new1){P.push([t,new1]);t+=40}
 let last=new1;while(t<EVE-26&&pool.length){let k=pool[Math.floor(rnd(S)*pool.length)];if(k===last&&pool.length>1)k=pool[(pool.indexOf(k)+1)%pool.length];P.push([t,k]);last=k;t+=36+rnd(S)*10}S.prog=P};
/* ---- being heard and seen */
const mask=(S,i)=>{let m=S.act&&!S.act.stop&&ACT[S.act.k].mask||0;if(i!=null&&lay(i)===3&&S.glug>0)m=Math.max(m,.85);return m};
const noise=(S,i,n)=>{n*=quiet(S);const x=colOf(i)+.5,d=1/(1+rowOf(i)*.03),m=mask(S,i);S.nz=Math.min(1.4,S.nz+n);S.nx=x;if(lay(i)===6)S.echo=Math.min(.5,S.echo+n*.25);hear(S,x,n*d*(1-m))};
const hear=(S,x,n)=>{for(const w of S.w){if(['off','nap','spade','home'].includes(w.st)||w.k==='judge')continue;const p=Math.max(0,1-Math.abs(w.x-x)/w.far);if(p<=0)continue;const a0=w.att;w.att=Math.min(1,w.att+n*w.hear*1.5*Math.max(.55,1-S.sum0.found*.13)*Math.pow(p,1.2)*(S.e===1?.55:1)*(1+S.g*.1));w.nx=x;if(a0<.35&&w.att>=.35)emit(S,'huh',{w:w.k,x:w.x})}};
const found=(S,x)=>{let c=Math.max(0,Math.min(COL-1,Math.floor(x))),i=-1;for(const cc of[c,c-1,c+1,c-2,c+2]){if(cc<0||cc>=COL)continue;for(let r=0;r<ROW;r++){const q=S.cells[r*COL+cc];if(q.s==='r'&&!q.box&&r*COL+cc!==1){i=r*COL+cc;break}}if(i>=0)break}
 S.found++;S.sum0.found++;for(let k=0;k<COL;k++)if(Math.abs(k+.5-x)<.7)S.hill[k]=0;
 if(i>=0){const q=S.cells[i];q.s='f';q.N=Math.round(Math.max(q.N,HP[Math.min(6,S.stars)]*.42));q.n=0;q.tr.forEach(t=>t.d=1);if(q.g!=null){delete S.home[q.g];S.wait.unshift(q.g);q.g=null}S.serve=S.serve.filter(v=>v.i!==i);if(S.mole.i===i)S.mole.i=1;S.dig=null;S.mole.stun=1.2}
 emit(S,'found',{i,x})};
const spot=(S,w,sees)=>{for(let c=0;c<COL;c++)if(S.hill[c]>.25&&Math.abs(w.x-c-.5)<sees)return c;return-1};
const HOMEX=-1.1;
const owner=S=>S.w.find(w=>w.k==='owner');
const stepOwner=(S,w,dt)=>{w.t-=dt;const slow=.34+Math.min(S.e,14)*.012,go=(to,v)=>{const d=to-w.x;if(Math.abs(d)<=v*dt){w.x=to;return true}w.dir=Math.sign(d);w.x+=w.dir*v*dt;return false};
 const calmly=['kneel','spade'].includes(w.st);if(S.nz<.05)w.att=Math.max(0,w.att-dt*(calmly?.17:.2));
 if(w.att>=1&&!['spade','off','home'].includes(w.st)){w.st='spade';w.t=1.3;w.sx=w.nx;S.dig=null;emit(S,'spade',{x:w.sx});return}
 switch(w.st){
 case'off':if(w.t<=0&&!(S.act&&['mower','roller','sprink','party'].includes(S.act.k))){w.st='walk';w.x=rnd(S)<.5?-.6:COL+.6;w.stops=1+Math.floor(rnd(S)*2)+(S.e>5?1:0);w.to=aim(S,w);w.att=0;w.ok=0;emit(S,'come',{x:w.x})}break;
 case'walk':{const h=spot(S,w,.85);if(h>=0){w.st='check';w.hc=h;emit(S,'aha',{x:w.x});break}if(w.att>.45){w.st='kneel';w.kx=w.nx;break}
   if(w.att>.22)break;
   if(go(w.to,slow)){if(w.x<-.4||w.x>COL+.4){w.st='off';w.t=(w.ok?7:0)+3.5+rnd(S)*5-Math.min(2,S.e*.2);break}w.st='stand';w.t=1.1+rnd(S)*1.6+(S.e>=2?rnd(S)*1.6:0)+(S.act&&S.act.k==='flags'?.8:0)}break}
 case'stand':{const h=spot(S,w,.85);if(h>=0){w.st='check';w.hc=h;emit(S,'aha',{x:w.x});break}if(w.att>.45){w.st='kneel';w.kx=w.nx;break}if(w.att<.22&&w.t<=0){w.stops--;w.st='walk';w.to=w.stops>0?aim(S,w):rnd(S)<.5?-.7:COL+.7;poke(S,w)}break}
 case'kneel':go(w.kx,1.3);if(w.att<.06){w.st='stand';w.t=.6;emit(S,'phew',{x:w.x})}break;
 case'check':if(S.hill[w.hc]<=.25){w.st='stand';w.t=1.4;w.att=.2;emit(S,'gone',{x:w.x});break}if(go(w.hc+.5,.75)){w.att=1;w.nx=w.hc+.5}break;
 case'spade':if(w.t<=0){found(S,w.sx);w.ok=1;w.st='walk';w.att=0;w.stops=0;w.to=w.x<1.5?-.7:COL+.7}break;
 case'home':if(go(HOMEX+.4,1.7)){w.st='off';w.t=7;w.x=HOMEX}break}};
const aim=(S,w)=>{let x=.3+rnd(S)*(COL-.6);if(rnd(S)<.4)x=colOf(S.mole.i)+.5;return x};
const poke=(S,w)=>{if(S.act&&S.act.k==='poke'&&w.st==='walk'&&w.stops>0)S.poke={x:Math.floor(Math.max(0,Math.min(2.9,w.x)))+.5,t:2.2}};
const stepDog=(S,w,dt)=>{w.t-=dt;if(S.nz<.05)w.att=Math.max(0,w.att-dt*.25);if(w.st==='nap'){if(w.t<=0){w.st='walk';w.to=rnd(S)*COL}return}
 if(w.att>=1){w.att=0;w.st='nap';w.t=3;emit(S,'woof',{x:w.x});const o=owner(S);if(o&&o.st!=='spade'){if(o.st==='off')o.x=w.x<1.5?-.6:COL+.6;o.st='kneel';o.kx=w.nx;o.nx=w.nx;o.att=.6}return}
 const d=w.to-w.x,v=.75;if(w.att>.3){w.dir=Math.sign(w.nx-w.x)||1;return}if(Math.abs(d)<v*dt){if(w.t<=0){w.t=1+rnd(S)*1.5;w.to=rnd(S)<.45?colOf(S.mole.i)+.5:rnd(S)*COL}}else{w.dir=Math.sign(d);w.x+=w.dir*v*dt}};
const stepExpert=(S,w,dt)=>{w.t-=dt;if(S.nz<.03)w.att=Math.max(0,w.att-dt*.16);if(w.att>=1){w.att=0;w.t=0;emit(S,'point',{x:w.x});const o=owner(S);if(o&&o.st!=='spade'){if(o.st==='off')o.x=w.x<1.5?-.6:COL+.6;o.st='kneel';o.kx=w.nx;o.nx=w.nx;o.att=.72}return}
 if(w.st==='walk'){const d=w.to-w.x,v=.6;if(Math.abs(d)<v*dt){w.st='stand';w.t=5;w.x=w.to}else{w.dir=Math.sign(d);w.x+=w.dir*v*dt}}else if(w.t<=0&&w.att<.2){w.st='walk';w.to=(Math.floor(w.x)+1+Math.floor(rnd(S)*2))%3+.5}};
/* she only looks at the lawn: hills, never noise */
const stepJudge=(S,w,dt)=>{if(spot(S,w,1.2)>=0&&!w.bad){w.bad=1;emit(S,'tut',{x:w.x})}const v=(COL+1.2)/24;w.dir=1;w.x+=v*dt};
const startAct=(S,k)=>{S.act={k,t:0,x:-.6,dir:1};const o=owner(S);if(['mower','roller','sprink','party'].includes(k)&&o&&!['kneel','spade','check'].includes(o.st)){o.st='off';o.t=ACT[k].d+1;o.x=HOMEX}
 if(k==='dog')S.w.push({k,x:-.6,to:.8,st:'walk',t:0,att:0,dir:1,hear:1,far:1.15,nx:1});
 if(k==='expert')S.w.push({k,x:-.6,to:.5+Math.floor(rnd(S)*3),st:'walk',t:0,att:0,dir:1,hear:1.15,far:1.5,nx:1});
 if(k==='judge')S.w.push({k,x:-.6,st:'walk',t:0,att:0,dir:1,hear:0,far:1,nx:1});
 emit(S,'act',{a:k})};
const endAct=S=>{const k=S.act.k,j=S.w.find(w=>w.k==='judge');if(k==='judge'&&j&&!j.bad){const n=25+S.stars*8;pay(S,n);emit(S,'prize',{n})}S.w=S.w.filter(w=>w.k==='owner');S.act=null;S.poke=null};
const busy=S=>{const o=owner(S);return!!o&&['kneel','spade','check'].includes(o.st)};
const stepAct=(S,dt)=>{const A=S.act;if(!A)return;const d=ACT[A.k].d;
 /* the mower stands still while he is down on his knees; then he goes back to it. If he was rung indoors, that was the mowing for today */
 if(A.stop){const o=owner(S);if(A.gone!=null){A.gone+=dt;if(A.gone>.6)endAct(S);return}if(!o||o.st==='off'){A.gone=0;return}if(o.st==='walk'||o.st==='stand'){if(Math.abs(o.x-A.x)<.08){o.st='off';o.t=d-A.t+1;o.x=HOMEX;o.att=0;A.stop=0}else{o.st='walk';o.to=A.x}}return}
 A.t+=dt;
 if(A.k==='mower'||A.k==='roller'){A.x=-.7+(COL+1.4)*((A.t/d*2)%1);A.dir=1;if(A.t>d/2){A.dir=-1;A.x=COL+.7-(COL+1.4)*((A.t/d*2)%1)}
  for(let c=0;c<COL;c++)if(S.hill[c]>.1&&Math.abs(A.x-c-.5)<.12){if(A.k==='roller'){S.hill[c]=0;emit(S,'flat',{x:c+.5})}else if(S.hill[c]>.25){const o=owner(S);if(o){o.st='kneel';o.x=A.x;o.kx=o.nx=c+.5;o.att=.8;A.stop=1;emit(S,'clonk',{x:c+.5})}S.hill[c]=Math.min(S.hill[c],.24)}}}
 if(A.k==='lamp'){A.x=1.5+Math.sin(A.t*.8)*1.7;for(let c=0;c<COL;c++)if(S.hill[c]>.25&&Math.abs(A.x-c-.5)<.3){const o=owner(S);if(o&&!['check','spade','kneel'].includes(o.st)){if(o.st==='off')o.x=A.x<1.5?-.6:COL+.6;o.st='check';o.hc=c;emit(S,'aha',{x:c+.5})}}}
 if(A.k==='party'){for(let c=0;c<COL;c++)if(S.hill[c]>.5&&A.t>3){const o=owner(S);if(o&&o.st==='off'){o.st='check';o.x=c<1?-.6:COL+.6;o.hc=c;emit(S,'aha',{x:c+.5})}}}
 if(A.t>=d&&!S.w.some(w=>w.k==='owner'&&['kneel','spade','check'].includes(w.st)))endAct(S)};
/* ---- money, earth */
const pay=(S,n)=>{S.coins+=n;S.sum0.coins+=n};
const drop=(S,i,p)=>{const L=lay(i),k=1+lv(S,'lamp')*.35;S.mb+=p;S.mg+=p;if(rnd(S)<p*.04*k||S.mb>34){S.mb=0;const n=1+Math.floor(rnd(S)*(2+L*.6));pay(S,n);emit(S,'coin',{n,i})}if(rnd(S)<p*.0022*k||S.mg>480){S.mg=0;const n=12+L*7;pay(S,n);emit(S,'gem',{n,i})}};
const PLX=[.42,1.5,2.6];
const plBlocked=(S,p)=>S.act&&(S.act.k==='sprink'||S.act.k==='party'&&p===1);
const watched=(S,x)=>S.w.find(w=>w.k!=='dog'&&w.k!=='judge'&&!['off','nap','home'].includes(w.st)&&Math.abs(w.x-x)<.62);
const bestPlace=S=>{let b=-1,v=.9;for(let p=0;p<3;p++){if(plBlocked(S,p)||watched(S,PLX[p]))continue;const r=plMax()-S.pl[p];if(r>v){v=r;b=p}}return b};
const dump=(S,p)=>{if(p==null||p<0)p=bestPlace(S);if(p<0||S.sack<.5||plBlocked(S,p)){emit(S,'no',{why:'dump'});return false}const n=Math.min(S.sack,plMax()-S.pl[p]);if(n<.5){emit(S,'no',{why:'full',p});return false}S.sack-=n;S.pl[p]+=n;const w=watched(S,PLX[p]);if(w){w.att=Math.min(1,w.att+.5);w.nx=PLX[p]}S.seen.dump=1;emit(S,'dump',{p,n,bad:!!w});return true};
const flatten=(S,c)=>{const h=S.hill[c];if(h<.08)return false;const n=h*14,r=sackMax(S)-S.sack;if(r<1&&h>.1){emit(S,'no',{why:'sack'});return false}const k=Math.min(n,r);S.sack+=k;S.hill[c]=(n-k)/14;if(S.hill[c]<.08)S.hill[c]=0;S.seen.flat=1;emit(S,'flat',{x:c+.5,own:1});return true};
const ring=S=>{if(S.bell<1){emit(S,'no',{why:'bell'});return false}const o=owner(S),d=S.w.find(w=>w.k==='dog'&&w.st!=='nap');if((!o||['off','home','spade'].includes(o.st))&&!d){emit(S,'no',{why:'nobody'});return false}S.bell=0;S.seen.bell=1;if(o&&!['off','home','spade'].includes(o.st)){o.st='home';o.att=0}if(d){d.st='nap';d.t=11;d.att=0}emit(S,'ring',{});return true};
const earth=(S,i,p)=>{const c=S.cells[i],n=p/c.N*(i<3?6:DIRT[lay(i)])*(c.s==='f'?.7:1),r=sackMax(S)-S.sack,a=Math.min(n,r);S.sack+=a;if(n>a){const k=colOf(i),h0=S.hill[k];S.hill[k]=Math.min(1.6,S.hill[k]+(n-a)/14);if(h0<=.25&&S.hill[k]>.25)emit(S,'hill',{x:k+.5})}};
/* ---- digging */
const press=(S,i)=>{if(!canDig(S,i)||S.mole.stun>0||S.phase!=='eve'||S.pick)return false;const m=S.mole;if(m.i!==i){const d=Math.abs(rowOf(i)-rowOf(m.i))+Math.abs(colOf(i)-colOf(m.i));m.mv=Math.min(.34,.09+d*.035);m.from=m.i;m.i=i}S.dig={i,t:0,hit:0,up:0,gum:0,st:0};return true};
const release=S=>{if(S.dig){if(S.dig.hit)S.dig=null;else S.dig.up=1}};
const chop=(S,i,p,n,hold)=>{const c=S.cells[i],f=c.n/c.N,tr=c.tr.find(t=>!t.d&&f>=t.a-1e-9);
 if(tr){const D=S.dig;if(hold){D.st+=DT;if(D.st>.42+lv(S,'fork')*.4){D.st=-.55;noise(S,i,.62-lv(S,'fork')*.16);emit(S,'twang',{i,t:tr.k})}return}
  tr.n--;noise(S,i,tr.k==='crystal'?.1:tr.k==='root'?.02:.06);emit(S,'tink',{i,t:tr.k,n:tr.n});S.seen.tap=1;if(tr.n<=0){tr.d=1;const m=1+Math.floor(rnd(S)*3)+lay(i);pay(S,m);emit(S,'clear',{i,t:tr.k,n:m})}return}
 const nx=c.tr.find(t=>!t.d),lim=nx?nx.a*c.N:c.N,q=Math.min(p,lim-c.n);c.n+=q;if(nx&&c.n>=lim-1e-9)emit(S,'hit',{i,t:nx.k});if(!hold)emit(S,'scoop',{i});noise(S,i,n);earth(S,i,q);drop(S,i,q);S.last=i;
 if(c.n>=c.N-1e-6)open(S,i)};
const open=(S,i)=>{const c=S.cells[i],again=c.s==='f';c.s='r';c.n=c.N;S.dig=null;S.sum0.rooms++;S.got.rooms=(S.got.rooms||0)+1;const o=S.w.find(w=>w.k==='owner'&&w.st!=='off'&&w.st!=='home'&&Math.abs(w.x-colOf(i)-.5)<.7);
 emit(S,'open',{i,again});if(o){const n=5+lay(i)*3;pay(S,n);emit(S,'nose',{n,i})}
 if(c.f){S.finds.push(c.f);emit(S,'find',{f:c.f,i});pay(S,8+lay(i)*4);delete c.f}
 if(again){settle(S);return}
 if(i===1){c.k='lobby';emit(S,'made',{i});return}
 if(c.box){c.k='chairs';if(S.g){S.phase='won'}else S.phase='box';S.fin=1;emit(S,'box',{});return}
 S.pick={i,o:options(S,i)}};
const options=(S,i)=>{const k0=S.cells[i].k,have=k=>S.cells.filter(c=>c.k===k&&(c.s==='r'||c.s==='f')).length,max=Math.min(6,S.stars),o=[],add=k=>{if(k&&!o.includes(k)&&o.length<3)o.push(k)};
 /* first what the waiting guests would really be happy with here */
 const W=[],by1=k=>near(i).some(j=>isRoom(S.cells[j])&&S.cells[j].k===k);for(const g of S.wait){const G=GUEST[g];if(S.cells.some((c,j)=>c.k===G.k&&c.s==='f'||fits(S,g,j)))continue;const clean=!trouble(S,i,G.k);
  if(clean&&(!G.by||by1(G.by)))W.push([3,G.k]);else if(G.by&&near(i).some(j=>isRoom(S.cells[j])&&S.cells[j].k===G.k&&S.cells[j].g==null))W.push([2.5,G.by]);else if(!G.by||!have(G.k))W.push([1,G.k]);else if(!have(G.by))W.push([1,G.by]);else W.push([.5,G.k])}
 W.sort((a,b)=>b[0]-a[0]);for(const w of W)if(w[1]!==k0&&o.length<2)add(w[1]);
 const L=Object.keys(KIND).filter(k=>k!=='lobby'&&k!=='chairs'&&KIND[k].lay<=max&&k!==S.cells[i].k);const sc=k=>{let v=rnd(S)*.8-have(k)*1.6;v+=pairsAt(S,i,k).length*.9;if(trouble(S,i,k))v-=.7;const G=GUEST.findIndex(g=>g.k===k);if(G>=0&&!S.met.includes(G)&&KIND[k].lay<=max)v+=.5;return v};
 const R=L.map(k=>[sc(k),k]).sort((a,b)=>b[0]-a[0]);for(const r of R)add(r[1]);
 if((i===0||i===2)&&!o.includes('bed')&&!have('bed'))o[0]='bed';
 return o};
const choose=(S,k)=>{const P=S.pick;if(!P||!P.o.includes(k))return false;const c=S.cells[P.i];c.k=k;S.pick=null;emit(S,'made',{i:P.i,k});
 for(const[p,j]of pairsAt(S,P.i))if(!S.combos.includes(p)){S.combos.push(p);const n=12+KIND[k].lay*6;pay(S,n);emit(S,'pair',{p,i:P.i,j,n})}
 const t=trouble(S,P.i),u=near(P.i).filter(j=>isRoom(S.cells[j])&&trouble(S,j));if(t||u.length)emit(S,'trouble',{i:P.i,t:t||'shake'});settle(S);return true};
const changeCost=(S,i)=>10+5*KIND[S.cells[i].k].lay;
const change=(S,i)=>{const c=S.cells[i];if(!isRoom(c)||c.k==='lobby'||c.box||S.coins<changeCost(S,i)||S.pick||S.phase!=='eve')return false;S.coins-=changeCost(S,i);if(c.g!=null){delete S.home[c.g];S.wait.unshift(c.g);c.g=null}S.serve=S.serve.filter(v=>v.i!==i);S.pick={i,o:options(S,i),re:1};S.dig=null;return true};
const settle=S=>{for(const g of[...S.wait])for(let i=0;i<CELLS;i++)if(fits(S,g,i)){S.cells[i].g=g;S.home[g]=i;S.wait=S.wait.filter(x=>x!==g);const first=!S.got['g'+g];if(first){S.got['g'+g]=1;S.sum0.homes++;const n=14+GUEST[g].lay*9;pay(S,n);emit(S,'home',{g,i,n})}else emit(S,'home',{g,i,n:0});break}
 while(S.stars<7&&homes(S)>=NEED[S.stars]){S.stars++;S.sum0.stars++;emit(S,'star',{n:S.stars})}};
const serve=(S,i)=>{const v=S.serve.find(v=>v.i===i);if(!v)return false;S.serve=S.serve.filter(x=>x!==v);const L=GUEST[S.cells[i].g].lay;S.mt++;const big=rnd(S)<.08||S.mt>=13;if(big)S.mt=0;const n=Math.round((2+L*1.2)*(1+rnd(S)*1.5)*(big?6:1)*(1+lv(S,'cart')*.3));pay(S,n);S.seen.serve=1;emit(S,'tip',{i,n,big});return true};
const buy=(S,k)=>{const T=TOOL[k],l=lv(S,k);if(l>=T.cost.length||S.coins<T.cost[l])return false;S.coins-=T.cost[l];S.tools[k]=l+1;emit(S,'bought',{t:k});return true};
const begin=S=>{S.t=0;S.phase='eve';S.pl=[0,0,0];S.hill=[0,0,0];S.sack=0;S.bell=1;S.act=null;S.poke=null;S.serve=[];S.dig=null;S.nz=S.echo=0;S.mole.mv=S.mole.stun=0;S.sum=null;S.sum0={coins:0,rooms:0,homes:0,stars:0,found:0};S.w=[{k:'owner',x:HOMEX,st:'off',t:S.e===1?17:8+rnd(S)*4,att:0,dir:1,hear:1,far:1.3,nx:1}];S.arr=S.e===1?2.5:6;S.svT=16;plan(S)};
const tips=S=>{let g=0,c=0;for(const k in S.home){const i=S.home[k];g+=(3+GUEST[k].lay*2)*(trouble(S,i)?.5:1)}const seen=[];for(let i=0;i<CELLS;i++)if(isRoom(S.cells[i]))for(const[p]of pairsAt(S,i))if(!seen.includes(p)){seen.push(p);c+=5}const m=1+lv(S,'cart')*.3;return{g:Math.round(g*m),c:Math.round(c*m),n:seen.length}};
const close=S=>{const t=tips(S);S.dig=null;S.phase='sum';S.act=null;S.w=[];S.sum={...S.sum0,tips:t.g,pairs:t.c,np:t.n};S.coins+=t.g+t.c;emit(S,'close',{})};
const next=S=>{S.e++;begin(S)};
const nextGarden=S=>{S.g++;S.gardens++;S.e=Math.max(6,S.e+1);S.cells=null;S.stars=0;S.home={};S.wait=[];S.met=[];S.finds=S.finds;for(const k in S.got)if(k[0]==='g')delete S.got[k];S.fin=0;S.rise=0;S.mole={i:1,mv:0,stun:0};S.pick=null;S.cells=makeCells(S);begin(S)};
const step=(S,dt)=>{
 if(S.phase==='rise'){if(S.dig){S.rise=Math.min(1,S.rise+dt/9);if(S.rise>=1){S.phase='end';S.dig=null;emit(S,'risen',{})}}else S.rise=Math.max(0,S.rise-dt*.01);return}
 if(S.phase!=='eve'||S.pick)return;S.t+=dt;S.all+=dt;
 S.nz=Math.max(0,S.nz-dt*1.6);if(S.echo>0){S.echo=Math.max(0,S.echo-dt*.35);hear(S,S.nx,S.echo*dt*.7)}
 const g=S.t%7;S.glug=g<3.4&&S.stars>=3?1:0;
 const m=S.mole;if(m.stun>0)m.stun-=dt;if(m.mv>0)m.mv-=dt;
 const D=S.dig;if(D&&m.mv<=0){const i=D.i,c=S.cells[i],r=rate(S);if(!D.hit){D.hit=1;const cd=S.tapT==null||S.all-S.tapT>.19;if(cd){S.tapT=S.all;chop(S,i,r*.24,.1,false)}if(S.dig===D&&D.up)S.dig=null}
   else{D.t+=dt;if(D.t>.16){if(lay(i)===2)D.gum=Math.min(.88,D.gum+dt*.5);const ramp=Math.min(1,.55+D.t*.45);chop(S,i,r*ramp*(1-D.gum)*dt,(.62*ramp+.05)*dt,true);S.nz=Math.max(S.nz,S.cells[i].s!=='r'?.45*quiet(S):0)}}}
 if(S.stars>=5)for(let i=30;i<36;i++){const c=S.cells[i];if(c.s==='e'&&c.n>0&&!(D&&D.i===i)){const q=c.N/4,fl=Math.max(Math.floor(c.n/q+1e-6)*q,...c.tr.filter(t=>t.d||c.n>=t.a*c.N-1e-6).map(t=>t.a*c.N));c.n=Math.max(fl,c.n-dt*2.2)}}
 for(let p=0;p<3;p++)if(!plBlocked(S,p))S.pl[p]=Math.max(0,S.pl[p]-soak(S)*dt);
 if(S.bell<1)S.bell=Math.min(1,S.bell+dt/bellTime(S));
 if(S.prog.length&&S.t>=S.prog[0][0]&&!S.act&&!(busy(S)&&['mower','roller'].includes(S.prog[0][1]))){startAct(S,S.prog.shift()[1])}
 stepAct(S,dt);
 for(const w of S.w)(w.k==='owner'?stepOwner:w.k==='dog'?stepDog:w.k==='expert'?stepExpert:stepJudge)(S,w,dt);
 if(S.poke){S.poke.t-=dt;if(S.poke.t<=0){const c=Math.floor(S.poke.x);emit(S,'poke',{x:S.poke.x});if(colOf(m.i)===c&&rowOf(m.i)<3){m.stun=1.6;S.dig=null;const o=owner(S);if(o&&o.st!=='home')o.att=Math.min(.95,o.att+.3);emit(S,'bonk',{})}S.poke=null}}
 S.arr-=dt;if(S.arr<=0){S.arr=S.e===1?9:13;if(isRoom(S.cells[1])&&S.wait.length<3){const n=GUEST.findIndex((q,i)=>q.lay<=S.stars&&!S.met.includes(i));if(n>=0){S.met.push(n);S.wait.push(n);emit(S,'guest',{g:n});settle(S)}}}
 S.svT-=dt;if(S.svT<=0){S.svT=9+rnd(S)*7;const L=Object.keys(S.home).filter(k=>!S.serve.some(v=>v.i===S.home[k])&&!trouble(S,S.home[k]));if(L.length&&S.serve.length<3){const k=L[Math.floor(rnd(S)*L.length)];S.serve.push({i:S.home[k],t:16});emit(S,'call',{i:S.home[k]})}}
 for(const v of S.serve)v.t-=dt;S.serve=S.serve.filter(v=>v.t>0);
 if(S.phase==='eve'&&!S.pick&&S.t>=EVE&&!S.w.some(w=>['spade','kneel','check'].includes(w.st))&&!S.dig||S.phase==='eve'&&!S.pick&&S.t>=EVE+12)close(S)};
const start=seed=>{const S=fresh(seed);begin(S);return S};
/* a loaded save: anything odd means a fresh start, small gaps are filled */
const mend=o=>{try{if(!o||o.v!==1||!Array.isArray(o.cells)||o.cells.length!==CELLS)return null;const b=start(1),S={...b,...o,ev:[]};for(const k of['coins','stars','t','e','sack','g','seed','bell','all'])if(!isFinite(S[k])||S[k]===null)return null;
 for(const c of S.cells){if(!c||!['e','r','f','x'].includes(c.s)||!isFinite(c.n)||!(c.N>0)||!Array.isArray(c.tr)||c.k&&!KIND[c.k])return null;if(c.s==='r'&&!c.k&&!(S.pick&&S.cells[S.pick.i]===c))c.k='bed';if(c.g!=null&&!GUEST[c.g])c.g=null}
 S.coins=Math.max(0,Math.floor(S.coins));S.stars=Math.max(0,Math.min(7,Math.floor(S.stars)));if(!S.mole||!S.cells[S.mole.i])S.mole={i:1,mv:0,stun:0};for(const k of['w','wait','met','finds','combos','serve','prog'])if(!Array.isArray(S[k]))return null;for(const k of['pl','hill'])if(!Array.isArray(S[k])||S[k].length!==3||S[k].some(x=>!isFinite(x)))S[k]=[0,0,0];
 S.wait=S.wait.filter(g=>GUEST[g]);S.w=S.w.filter(w=>w&&Number.isFinite(w.x)&&Number.isFinite(w.att)&&['owner','dog','expert','judge'].includes(w.k));S.met=S.met.filter(g=>GUEST[g]);S.prog=S.prog.filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&ACT[p[1]]&&ACT[p[1]].d);if(S.act&&(!ACT[S.act.k]||!ACT[S.act.k].d||!Number.isFinite(S.act.t)||!Number.isFinite(S.act.x))){S.act=null;S.w=S.w.filter(w=>w.k==='owner')}if(S.poke&&(!Number.isFinite(S.poke.x)||!Number.isFinite(S.poke.t)))S.poke=null;if(S.pick&&(!S.cells[S.pick.i]||S.cells[S.pick.i].s!=='r'||S.pick.i===1||S.cells[S.pick.i].box))S.pick=null;S.finds=S.finds.filter(f=>FIND.some(q=>q.id===f));S.combos=S.combos.filter(p=>PAIR[p]);S.serve=S.serve.filter(v=>v&&S.cells[v.i]&&S.cells[v.i].g!=null);S.home={};S.cells.forEach((c,i)=>{if(c.g!=null)if(c.s==='r')S.home[c.g]=i;else c.g=null});S.dig=null;
 if(!['eve','sum','box','rise','end','won'].includes(S.phase))return null;if(S.fin&&(S.phase==='eve'||S.phase==='sum'))S.phase='box';if(S.phase==='sum'&&!S.sum)S.sum={...b.sum0,tips:0,pairs:0,np:0};if(S.pick&&(!S.cells[S.pick.i]||!Array.isArray(S.pick.o)||!S.pick.o.length||S.pick.o.some(k=>!KIND[k])))S.pick={i:S.pick.i,o:options(S,S.pick.i)};if(!S.sum0||typeof S.sum0!=='object')S.sum0=b.sum0;for(const k of['tools','seen','got'])if(!S[k]||typeof S[k]!=='object')S[k]={};
 if(S.phase==='eve'&&!owner(S))S.w.push(b.w[0]);return S}catch(e){return null}};
/* END SIM */

/* ---------- drawing: black, cream, deep green and gold. Everything is made of a few straight lines, steps, fans and arcs. */
const INK='#0c0f0d',CREAM='#f4ead2',GOLD='#d9b04f',PALE='#f8dc8e',GREEN='#14503f',DEEP='#0b2c23',TEAL='#2f7f78',ROSE='#d9694f',BLUSH='#e9b79a',LAWN='#5fd04a',TAU=Math.PI*2;
let g=null;const PATHS=new Map(),P=d=>{let p=PATHS.get(d);if(!p){if(PATHS.size>1500)PATHS.clear();p=new Path2D(d);PATHS.set(d,p)}return p};
const F=(c,d)=>{g.fillStyle=c;g.fill(P(d))},S_=(c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(P(d))};
const E_=(c,x,y,a,b,r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b==null?a:b,r||0,0,TAU);g.fill()};
const O_=(c,w,x,y,a,b)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,a,b==null?a:b,0,0,TAU);g.stroke()};
const B_=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const RR=(c,x,y,w,h,r)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const RL=(c,l,x,y,w,h,r)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()};
const LN=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const AT=(x,y,f,s,r)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(s)Array.isArray(s)?g.scale(s[0],s[1]):g.scale(s,s);f();g.restore()};
/* tall thin letters of our own, with one heavy stem */
const GL={A:[8,'M0,10L4,0L8,10M1.4,7.4L6.6,7.4','M4,0L8,10'],B:[6.4,'M0,0L3,0A1.8,1.8 0 0 1 3,3.6L0,3.6M3,3.6A3.2,3.2 0 0 1 3,10L0,10','M0,0L0,10'],C:[8.6,'M8.4,1.8A5,5 0 1 0 8.4,8.2','M1,2.2A5,5 0 0 0 1,7.8'],D:[7.8,'M0,0L2.6,0A5,5 0 0 1 2.6,10L0,10','M0,0L0,10'],E:[5,'M5,0L0,0M0,3.6L4,3.6M0,10L5,10','M0,0L0,10'],F:[5,'M5,0L0,0M0,3.6L4,3.6','M0,0L0,10'],G:[9,'M8.4,1.8A5,5 0 1 0 9,6.4L5.4,6.4','M1,2.2A5,5 0 0 0 1,7.8'],H:[7,'M7,0L7,10M0,3.6L7,3.6','M0,0L0,10'],I:[1.6,'','M.8,0L.8,10'],J:[4,'M4,7A2.4,2.6 0 0 1 0,8.6','M4,0L4,7.2'],K:[6.4,'M6,0L0,5.4M1.8,4L6.4,10','M0,0L0,10'],L:[4.8,'M0,10L4.8,10','M0,0L0,10'],M:[10,'M0,10L1.4,0L5,8L8.6,0','M8.6,0L10,10'],N:[7,'M0,10L0,0L7,10','M7,10L7,0'],O:[10,'M5,0A5,5 0 1 0 5.01,0','M1,2.2A5,5 0 0 0 1,7.8'],P:[6,'M0,0L3,0A2.7,2.7 0 0 1 3,5.4L0,5.4','M0,0L0,10'],Q:[10,'M5,0A5,5 0 1 0 5.01,0M6,6.6L10,10.6','M1,2.2A5,5 0 0 0 1,7.8'],R:[6.4,'M0,0L3,0A2.7,2.7 0 0 1 3,5.4L0,5.4M2.8,5.4L6.4,10','M0,0L0,10'],S:[5.6,'M5.2,1.3A2.4,2.2 0 1 0 2.8,4.2A2.9,2.9 0 1 1 .1,8.2',''],T:[6.8,'M0,0L6.8,0','M3.4,0L3.4,10'],U:[7,'M0,6.6A3.5,3.4 0 0 0 7,6.6L7,0','M0,0L0,6.7'],V:[7.8,'M3.9,10L7.8,0','M0,0L3.9,10'],W:[11.6,'M2.8,10L5.8,1.6L8.8,10L11.6,0','M0,0L2.8,10'],X:[7,'M7,0L0,10','M0,0L7,10'],Y:[7.2,'M7.2,0L3.6,5L3.6,10','M0,0L3.6,5'],Z:[6.6,'M0,0L6.6,0L0,10L6.6,10','M6.6,0L0,10'],'0':[6.6,'M3.3,0A3.3,5 0 1 0 3.31,0','M.5,2.4A3.3,5 0 0 0 .5,7.6'],'1':[2.4,'M0,1.8L2.2,0','M2.2,0L2.2,10'],'2':[5.8,'M.2,2.6A2.7,2.6 0 1 1 5,4.4L0,10L5.8,10',''],'3':[5.4,'M.2,0L5,0L2.4,3.8A3,3.1 0 1 1 0,8.6',''],'4':[6.4,'M4.8,10L4.8,0L0,7L6.4,7','M4.8,0L4.8,10'],'5':[5.6,'M5,0L.8,0L.5,4.3A3,3 0 1 1 0,8.8',''],'6':[6,'M4.6,0L.6,5.2A3,3.1 0 1 0 5.4,5.2A3,3.1 0 0 0 .6,5.2',''],'7':[5.6,'M0,0L5.6,0L1.8,10','M5.6,0L1.8,10'],'8':[5.8,'M2.9,0A2.2,2.1 0 1 0 2.91,0M2.9,4.2A2.8,2.9 0 1 0 2.91,4.2',''],'9':[6,'M1.4,10L5.4,4.8A3,3.1 0 1 0 .6,4.8A3,3.1 0 0 0 5.4,4.8',''],'.':[.8,'M.2,9.4L.2,10',''],',':[1,'M.6,9.2L0,11.4',''],"'":[.8,'M.4,0L.2,2.4',''],'!':[.8,'M.4,9.4L.4,10','M.4,0L.4,7'],'?':[5,'M.2,2.4A2.4,2.4 0 1 1 2.6,5L2.6,7M2.6,9.4L2.6,10',''],'-':[3.4,'M0,5.4L3.4,5.4',''],'+':[5,'M0,5.4L5,5.4M2.5,2.9L2.5,7.9',''],'&':[7.6,'M7.4,5.4A4,4 0 1 1 1.6,4.6A2.2,2.3 0 1 1 4.8,3.6L.9,6.2L7.4,10',''],'/':[4,'M4,0L0,10',''],':':[.8,'M.4,3.4L.4,4M.4,8.4L.4,9','']};
const GAPL=2.5,wide=(t,s)=>{let w=0;for(const c of t.toUpperCase())w+=c===' '?4.4:(GL[c]?GL[c][0]:4)+GAPL;return Math.max(0,(w-GAPL)*s/10)};
const deco=(t,x,y,s,c,al,k)=>{t=t.toUpperCase();const w=wide(t,s);if(al==='c')x-=w/2;else if(al==='r')x-=w;g.save();g.translate(x,y-s);g.scale(s/10,s/10);g.strokeStyle=c;g.lineCap='butt';g.lineJoin='round';k=k||1;for(const h of t){if(h===' '){g.translate(4.4,0);continue}const G=GL[h];if(!G){g.translate(6,0);continue}g.lineWidth=.95*k;if(G[1]){g.lineCap='round';g.stroke(P(G[1]));g.lineCap='butt'}if(G[2]){g.lineWidth=2.1*k;g.stroke(P(G[2]))}g.translate(G[0]+GAPL,0)}g.restore();return w};
const fitD=(t,s,w)=>Math.min(s,s*w/Math.max(1,wide(t,s)));
const FONT='"Futura","Avenir Next","Century Gothic","Josefin Sans","Trebuchet MS",system-ui,sans-serif';
const say=(t,x,y,s,c,al,wt)=>{g.font=(wt||500)+' '+s+'px '+FONT;g.textAlign=al==='c'?'center':al==='r'?'right':'left';g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(t,x,y)};
const says=(t,x,y,s,w,c,al,lh,wt)=>{g.font=(wt||500)+' '+s+'px '+FONT;let l='',n=0;const out=[];for(const p of t.split(' ')){const q=l?l+' '+p:p;if(g.measureText(q).width>w&&l){out.push(l);l=p}else l=q}out.push(l);for(const q of out)say(q,x,y+n++*(lh||s*1.3),s,c,al,wt);return out.length};
/* patterns, drawn to a small tile and laid out */
const fan=(x,y,r,n,c,w,a0=Math.PI,a1=TAU)=>{for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;LN(c,w,x+Math.cos(a)*r*.22,y+Math.sin(a)*r*.22,x+Math.cos(a)*r,y+Math.sin(a)*r)}g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a0,a1);g.stroke()};
const PAT={
 fan(c,w,h,s=16){for(let r=0,y=h+s;y>-s;y-=s*.75,r++)for(let x=(r&1)*s-s;x<w+s;x+=s*2){g.save();g.beginPath();g.arc(x,y,s,Math.PI,TAU);g.clip();for(let k=1;k<4;k++){g.strokeStyle=c;g.lineWidth=1;g.beginPath();g.arc(x,y,s*k/3.3,Math.PI,TAU);g.stroke()}g.restore();}},
 chev(c,w,h,s=12){for(let y=-s;y<h+s;y+=s){g.strokeStyle=c;g.lineWidth=1.3;g.beginPath();for(let x=-s,i=0;x<=w+s;x+=s,i++)g[i?'lineTo':'moveTo'](x,y+(i&1?s*.6:0));g.stroke()}},
 stripe(c,w,h,s=12){for(let x=s/2;x<w;x+=s){B_(c,x,0,1.2,h);B_(c,x+3,0,.7,h)}},
 dia(c,w,h,s=14){for(let x=-h;x<w+h;x+=s){LN(c,1,x,0,x+h,h);LN(c,1,x+h,0,x,h)}},
 sun(c,w,h){fan(w/2,h*.98,w*.72,18,c,1.1);g.beginPath();g.arc(w/2,h*.98,w*.2,Math.PI,TAU);g.strokeStyle=c;g.stroke()},
 wave(c,w,h,s=12){for(let y=s*.6;y<h+s;y+=s*.8){g.strokeStyle=c;g.lineWidth=1.1;g.beginPath();for(let x=-s;x<w+s;x+=s){g.moveTo(x+s,y);g.arc(x+s/2,y,s/2,0,Math.PI,true)}g.stroke()}},
 star(c,w,h,s=20){for(let y=s*.5,r=0;y<h;y+=s*.8,r++)for(let x=(r&1)*s*.5+3;x<w;x+=s){const k=(r*7+x)%3>1?3.4:2;LN(c,1,x-k,y,x+k,y);LN(c,1,x,y-k*1.5,x,y+k*1.5)}},
 brick(c,w,h){for(let y=0,r=0;y<h;y+=9,r++){B_(c,0,y,w,1);for(let x=(r&1)*9;x<w;x+=18)B_(c,x,y,1,9)}}};
/* a room: x from -58 to 58, floor at 0, ceiling at -82. The top has two steps, like a cinema front */
const RW=58,RH=82,SHAPE='M-58,0L-58,-66L-51,-66L-51,-75L-42,-75L-42,-82L42,-82L42,-75L51,-75L51,-66L58,-66L58,0Z';
const wall=(c,pat,pc,fl,s)=>{F(c,SHAPE);g.save();g.clip(P(SHAPE));if(pat){g.save();g.translate(-58,-82);PAT[pat](pc,116,82,s);g.restore()}B_('rgba(0,0,0,.16)',-58,-14,116,14);B_(fl||'#6d4a22',-58,-6,116,6);B_(PALE,-58,-6.6,116,1.1);g.restore()};
const glow=(x,y,r,c='255,226,150',a=.5)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
const lamp=(x,y,h)=>{LN(GOLD,1.8,x,y,x,y-h);F(GOLD,`M${x-5},${y}L${x+5},${y}L${x+2},${y-3}L${x-2},${y-3}Z`);F(CREAM,`M${x-8},${y-h+2}L${x-4.5},${y-h-9}L${x+4.5},${y-h-9}L${x+8},${y-h+2}Z`);S_(GOLD,1,`M${x-8},${y-h+2}L${x+8},${y-h+2}`);glow(x,y-h,26)};
const chand=(x,y,s=1)=>AT(x,y,()=>{LN(GOLD,1.2,0,-12,0,0);F(PALE,'M-16,0L16,0L10,5L-10,5Z');F(CREAM,'M-10,5L10,5L6,10L-6,10Z');F(PALE,'M-6,10L6,10L0,16Z');for(let i=-3;i<4;i++)LN(GOLD,.7,i*5,0,i*2.4,14);glow(0,6,44,'255,230,160',.45)},s);
const chairS=(x,c=GREEN,f=1)=>AT(x,-6,()=>{F(c,'M-9,0L-9,-22A5,5 0 0 1 1,-22L1,-10L11,-10L11,0Z');S_(GOLD,1.2,'M-9,0L-9,-22A5,5 0 0 1 1,-22L1,-10L11,-10L11,0Z');B_(GOLD,-8,0,2,3);B_(GOLD,8,0,2,3)},[f,1]);
const table=(x,w,h,c=INK)=>{B_(c,x-w/2,-6-h,w,3);B_(GOLD,x-w/2,-6-h,w,1);F(c,`M${x-2},${-6-h}L${x+2},${-6-h}L${x+6},-6L${x-6},-6Z`)};
const frame=(x,y,w,h,f,c=GOLD)=>{B_(c,x-2.4,y-2.4,w+4.8,h+4.8);B_(DEEP,x-.6,y-.6,w+1.2,h+1.2);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f&&f();g.restore()};
const urn=(x,c=INK)=>AT(x,-6,()=>{F(c,'M-5,0L5,0L7,-10L4,-14L-4,-14L-7,-10Z');S_(GOLD,1,'M-7,-10L7,-10');for(let i=-3;i<4;i++)S_('#3f8f5e',1.8,`M0,-14Q${i*4},-26 ${i*6},${-32+Math.abs(i)*4}`)});
const ROOMS={
 lobby(){wall('#174f40','sun','rgba(217,176,79,.55)','#2a2118');B_(INK,-22,-34,44,28);B_(GOLD,-24,-35,48,2.4);fan(0,-7,18,8,GOLD,1);for(let i=0;i<8;i++){B_(DEEP,18+i%4*7+8,-62+(i>>2)*9,5.4,7);E_(PALE,21+i%4*7+8,-58+(i>>2)*9,1)}deco('Lower Grand',0,-66,7,PALE,'c');chand(-1,-54,.0001);E_(GOLD,-14,-37,3,2);E_(PALE,-14,-38,2.4,1.4);urn(-46)},
 bed(){wall('#e6d6ae','stripe','rgba(20,80,63,.35)');AT(16,-6,()=>{F(INK,'M-34,0L-34,-10L34,-10L34,-30A8,8 0 0 1 40,-22L40,0Z');fan(37,-8,20,5,GOLD,1,Math.PI*1.1,Math.PI*1.6);RR(CREAM,16,-17,18,8,3);F(GREEN,'M-34,-10L-34,-15Q-10,-20 18,-14L18,-8L-34,-8Z');S_(GOLD,1.2,'M-34,-11Q-8,-16 18,-10')});lamp(-46,-6,34);frame(-30,-66,20,15,()=>{B_('#7ec3a4',0,0,20,8);B_(LAWN,0,8,20,7)})},
 tea(){wall('#cfe0c0','fan','rgba(20,80,63,.3)','#59391d');table(-24,30,18,CREAM);table(28,30,18,CREAM);for(const x of[-31,-18,22,34]){F('#fff',`M${x-3.6},-29L${x+3.6},-29L${x+2},-24.6L${x-2},-24.6Z`);S_(GREEN,.9,`M${x+3},-28A2,2 0 0 1 ${x+3},-25.4`)}AT(28,-25,()=>{F(GOLD,'M-6,0Q-9,-10 0,-11Q9,-10 6,0Z');S_(GOLD,1.8,'M6,-3Q12,-4 12,-10M-6,-8Q-12,-8 -9,-2')},.8);chand(0,-70,.8)},
 library(){wall('#1b3f34','','','#4a2f18');for(const x of[-54,10])for(let r=0;r<4;r++){B_('#3b2412',x,-68+r*15,44,15);for(let i=0;i<9;i++){const h=9+(i*7+r*5)%4;B_([ROSE,CREAM,GOLD,TEAL,'#7a3b2c',PALE][(i*3+r*2+(x>0?1:0))%6],x+2+i*4.6,-54+r*15-h,3.6,h)}B_(GOLD,x,-54+r*15,44,1)}LN(PALE,1.4,-12,-6,-3,-70);LN(PALE,1.4,-4,-6,5,-70);for(let i=1;i<8;i++)LN(PALE,1,-12+i*1.1,-6-i*8,-4+i*1.1,-6-i*8);lamp(0,-6,.1)},
 cloak(){wall('#8a5a3a','chev','rgba(248,220,142,.3)');B_(GOLD,-48,-60,96,2.4);const c=[INK,CREAM,GREEN,ROSE,GOLD,TEAL];for(let i=0;i<6;i++){const x=-40+i*16;S_(PALE,1.2,`M${x},-59L${x},-54`);F(c[i],`M${x-3},-54L${x+3},-54L${x+8},${-24-i%2*5}L${x-8},${-24-i%2*5}Z`);LN('rgba(0,0,0,.35)',1,x,-52,x,-26)}for(let i=0;i<5;i++)F(i%2?INK:CREAM,`M${-42+i*20},-7l0,-5l4,0l2,3l5,1l0,2z`)},
 ball(){wall('#efe1bd','sun','rgba(185,137,50,.55)',INK);for(const x of[-46,46]){B_(GREEN,x-5,-72,10,66);for(let i=-1;i<2;i++)B_(PALE,x+i*3-.5,-70,1,62);B_(GOLD,x-7,-74,14,3);B_(GOLD,x-7,-9,14,3)}chand(0,-72,1.25);for(let i=0;i<8;i++)F(i%2?CREAM:INK,`M${-40+i*10},-6L${-30+i*10},-6L${-34+i*11.4-3},0L${-46+i*11.4},0Z`)},
 cellar(){wall('#3a2a20','brick','rgba(0,0,0,.35)','#2b1c10');for(const[x,y,r]of[[-36,-20,14],[-4,-20,14],[-20,-44,14]]){E_('#8a5528',x,y,r);O_(INK,2,x,y,r);O_(GOLD,1.4,x,y,r*.68);LN(INK,1,x-r*.6,y,x+r*.6,y);E_(GOLD,x,y+r*.5,1.8)}for(let r=0;r<3;r++)for(let i=0;i<3;i++){E_(['#1f6b4c',GREEN,'#6b2a2a'][(r+i)%3],26+i*11,-14-r*15,4.4);O_(PALE,.8,26+i*11,-14-r*15,4.4)}RL(GOLD,1.2,19,-56,36,50,1);glow(12,-66,30,'255,190,90',.4)},
 kitchen(){wall('#e9e2c8','dia','rgba(47,127,120,.3)','#1c1c1a',10);B_(INK,-50,-32,42,26);B_(GOLD,-50,-33,42,2);RR('#e58a3a',-44,-24,18,12,2);glow(-35,-18,22,'255,140,50',.6);E_(GOLD,-18,-20,2);F('#b06a35','M-44,-33l0,-10l16,0l0,10z');LN('#b06a35',2.4,-28,-41,-20,-43);F('#9fa8a2','M-20,-33l1,-7l10,0l1,7z');table(28,44,20,CREAM);E_(ROSE,18,-30,4);E_('#7bb24a',26,-30,4);F(CREAM,'M34,-26q0,-8 6,-8q6,0 6,8z');for(let i=0;i<5;i++){LN(GOLD,1,4+i*10,-70,4+i*10,-62);E_('#b06a35',4+i*10,-57,4,5)}B_(GOLD,0,-71,50,1.6)},
 music(){wall('#23483d','stripe','rgba(217,176,79,.35)','#6d4a22');AT(-14,-6,()=>{F(INK,'M-34,0L-34,-26Q-30,-46 -8,-42Q6,-38 24,-24L24,-16L-26,-16L-26,0Z');S_(GOLD,1.3,'M-34,-26Q-30,-46 -8,-42Q6,-38 24,-24');for(let i=0;i<9;i++)B_('#fff',-16+i*4.4,-18,3.6,4);B_(INK,18,-16,3,16)});AT(40,-6,()=>{F('#a8692f','M-6,0Q-12,-10 -5,-16Q-9,-24 0,-26Q9,-24 5,-16Q12,-10 6,0Z');LN(INK,1.6,0,-18,0,-46);S_(PALE,.7,'M-1,-4L-1,-44M1,-4L1,-44')});for(const[x,y]of[[-34,-64],[-10,-70],[18,-62]])S_(PALE,1.4,`M${x},${y}l0,-8l6,-2l0,8`)},
 laundry(){wall('#cfe3dc','wave','rgba(47,127,120,.35)','#5b6b66');for(const x of[-36,-2]){RR(CREAM,x-15,-38,30,32,3);RL(TEAL,1.4,x-15,-38,30,32,3);E_(INK,x,-20,10);O_(GOLD,2,x,-20,10);E_('#79bdb2',x,-17,7,5);E_(GOLD,x-9,-34,1.6)}S_(INK,1,'M-56,-62Q0,-50 56,-64');for(let i=0;i<8;i++){const x=-46+i*13;AT(x,-59+Math.sin(i)*2+4-Math.abs(i-3.5)*.6,()=>F([ROSE,CREAM,GREEN,GOLD][i%4],'M-3,0L3,0L3,8L7,12L4,14L-3,10Z'))}RR('#c89454',26,-20,26,14,3);for(let i=0;i<3;i++)E_('#fff',32+i*7,-21,5,4)},
 mud(){wall('#7a5a3c','fan','rgba(248,220,142,.28)','#3f2a18',18);AT(-8,-6,()=>{F(CREAM,'M-38,-22L38,-22Q36,0 24,0L-24,0Q-36,0 -38,-22Z');F('#5a3a20','M-34,-23Q-20,-30 -6,-25Q10,-31 34,-23L32,-18L-32,-18Z');S_(GOLD,1.8,'M-39,-22L39,-22');fan(0,-1,15,7,GOLD,1);E_('#70492a',-16,-28,3);E_('#70492a',14,-29,4)});lamp(48,-6,40);RR('#fff',34,-14,10,8,1)},
 barber(){wall('#e9dcc0','chev','rgba(217,105,79,.3)',INK);frame(-44,-68,36,30,()=>{B_('#a9cfc6',0,0,36,30);LN('#fff',3,4,26,20,2);LN('#fff',1.4,14,28,30,6)});AT(0,-6,()=>{F(ROSE,'M-10,-14L12,-14L12,-8L-10,-8Z');F(ROSE,'M8,-14L14,-38L19,-36L14,-10Z');B_(GOLD,0,-8,3,8);B_(GOLD,-8,-1.6,20,1.6);S_(GOLD,1.4,'M-8,-20L8,-20')});AT(46,-44,()=>{RR('#fff',-5,-16,10,32,3);g.save();g.beginPath();g.rect(-5,-14,10,28);g.clip();for(let i=-3;i<5;i++)F(i%2?ROSE:GREEN,`M-5,${i*8}L5,${i*8-6}L5,${i*8-2}L-5,${i*8+4}Z`);g.restore();B_(GOLD,-6,-18,12,3);B_(GOLD,-6,15,12,3)});table(-30,28,20);for(let i=0;i<4;i++)RR([GREEN,GOLD,TEAL,CREAM][i],-42+i*7,-35,4,9,1)},
 gallery(){wall('#f1e7cc','','','#6d4a22');const mole=()=>{E_('#3a3533',12,17,8,9);E_('#efb6a6',12,15,2.4,1.8);E_('#fff',9,11,1.3);E_('#fff',15,11,1.3)};frame(-50,-66,24,26,()=>{B_(ROSE,0,0,24,26);mole()});frame(-15,-70,30,34,()=>{B_(TEAL,0,0,30,34);fan(15,34,30,9,PALE,1);AT(3,4,mole,1.1)});frame(26,-62,24,20,()=>{B_(LAWN,0,10,24,10);B_('#bfe3ea',0,0,24,10);E_('#7a5130',12,10,5,4)});LN(ROSE,2,-40,-18,40,-18);for(const x of[-40,0,40]){B_(GOLD,x-1,-24,2,18);E_(PALE,x,-25,2.2)}},
 suite(){wall('#0f3d31','dia','rgba(217,176,79,.4)','#3a2412');AT(8,-6,()=>{F(GOLD,'M-32,0L-32,-14L38,-14L38,0Z');F(ROSE,'M-32,-12L-32,-22Q0,-28 26,-20L26,-10L-32,-10Z');RR(CREAM,16,-28,20,10,4);F(PALE,'M34,0L34,-34A14,14 0 0 1 44,-22L44,0Z');for(let i=0;i<3;i++)B_(CREAM,-44+i*4,-4-i*4,14,4+i*4);S_(CREAM,1.2,'M-30,-14L36,-14')});F('rgba(217,105,79,.8)','M-14,-82Q-20,-50 -30,-34L-34,-34L-34,-82Z');F('rgba(217,105,79,.8)','M30,-82Q38,-50 50,-34L54,-34L54,-70L44,-82Z');F(GOLD,'M-34,-82L52,-82L48,-76L-30,-76Z');chand(8,-70,.7)},
 boiler(){wall('#54382a','brick','rgba(0,0,0,.35)','#1c1c1a');AT(-8,-6,()=>{RR('#2c3a36',-26,-52,52,52,10);RL(GOLD,2,-26,-52,52,52,10);E_(INK,0,-16,12);E_('#f08a34',0,-16,9.4);for(let i=-2;i<3;i++)LN(INK,1.6,i*4,-24,i*4,-8);E_(CREAM,-9,-40,5);O_(GOLD,1.2,-9,-40,5);LN(ROSE,1.2,-9,-40,-6,-43);E_(CREAM,9,-40,5);O_(GOLD,1.2,9,-40,5);LN(ROSE,1.2,9,-40,9,-44);glow(0,-16,34,'255,140,50',.5)});S_(GOLD,5,'M14,-50L14,-68L58,-68');S_(PALE,1.4,'M13,-50L13,-69L58,-69');for(let i=0;i<4;i++)E_(INK,34+i*6,-9-(i%2)*3,5,4)},
 post(){wall('#c8b27a','','','#4a2f18');for(let r=0;r<4;r++)for(let i=0;i<6;i++){B_('#5a3b1f',-52+i*11,-66+r*11,10,10);if((i*5+r*3)%4)F(CREAM,`M${-51+i*11},${-58+r*11}l8,0l0,${-3-(i+r)%3*1.6}l-8,1z`)}S_(GOLD,7,'M34,-82L34,-30Q34,-22 26,-22');S_(PALE,1.6,'M32,-82L32,-30');RR(ROSE,16,-20,24,14,2);B_(INK,20,-15,16,2);for(let i=0;i<4;i++)AT(-30+i*9,-8-i%2*2,()=>{B_('#fff',-6,-4,12,8);S_(GOLD,.8,'M-6,-4L0,1L6,-4')},1,(i-1.5)*.2)},
 cinema(){wall('#3b1f25','stripe','rgba(217,176,79,.3)',INK);frame(-34,-68,56,32,()=>{B_(CREAM,0,0,56,32);E_('#444',20,20,6,7);S_('#444',5,'M20,24Q30,34 44,26');RR('#444',12,8,16,3,1);RR('#444',15,3,10,6,1);E_('#444',44,8,4)});F('rgba(255,244,200,.2)','M22,-66L56,-46L56,-42L22,-36Z');F(ROSE,'M-51,-75L-34,-75L-40,-34L-51,-34Z');F(ROSE,'M28,-75L36,-75L38,-34L30,-34Z');for(let i=0;i<5;i++){RR('#8c2f35',-50+i*20,-20,15,14,4);RL(GOLD,.8,-50+i*20,-20,15,14,4)}},
 museum(){wall('#dcd2b4','fan','rgba(20,80,63,.22)','#4b5b50');AT(-22,-6,()=>{B_(CREAM,-18,-10,36,10);B_(GOLD,-20,-11,40,2);S_('#fff',4,'M-14,-14Q-10,-40 6,-34');S_('#fff',2,'M-8,-14L-8,-26M-2,-14L-3,-32M4,-14L2,-33');E_('#fff',10,-36,7,5);E_(INK,12,-37,1.4)});frame(14,-64,34,20,()=>{B_(DEEP,0,0,34,20);O_(PALE,2,17,10,6);O_(PALE,1.4,17,10,3)});AT(34,-6,()=>{B_(CREAM,-9,-18,18,18);B_(GOLD,-10,-19,20,2);F(TEAL,'M-5,-19L-7,-30L-3,-34L3,-34L7,-30L5,-19Z');S_(PALE,1,'M-7,-29L7,-29')})},
 cards(){wall('#144a3a','dia','rgba(244,234,210,.18)','#4a2f18');chand(0,-66,.8);F('#0a6b4a','M-34,-28L34,-28L30,-22L-30,-22Z');S_(GOLD,1.6,'M-34,-28L34,-28');F(INK,'M-4,-22L4,-22L9,-6L-9,-6Z');for(let i=0;i<5;i++)AT(-22+i*10,-30,()=>{B_('#fff',-3,-6,6,8);E_(i%2?ROSE:INK,0,-2,1.5)},1,(i-2)*.25);chairS(-46,'#7a2f2f');chairS(46,'#7a2f2f',-1);for(let i=0;i<4;i++)E_(i%2?GOLD:PALE,22,-30-i*1.8,3.6,1.4)},
 observ(){wall('#12242e','star','rgba(248,220,142,.6)','#3a2412');AT(0,-6,()=>{LN(GOLD,2,-10,0,0,-26);LN(GOLD,2,10,0,0,-26);LN(GOLD,2,0,0,0,-26);AT(0,-28,()=>{RR(CREAM,-26,-5,34,10,2);RR(GOLD,8,-7,14,14,2);RR(GOLD,-30,-3.4,5,7,1);B_(GREEN,-12,-5,3,10)},1,.62)});E_(PALE,-38,-58,8);E_('#12242e',-34,-60,7);S_(GOLD,1,'M24,-70L34,-62L46,-66L50,-54')},
 nursery(){wall('#e8cfa8','star','rgba(217,105,79,.45)');for(let r=0;r<3;r++)for(let i=0;i<5;i++){const x=-50+i*21,y=-52+r*19;RR(CREAM,x,y,17,11,3);F([ROSE,TEAL,GREEN,GOLD][(i+r)%4],`M${x+5},${y+4}h12v7h-12z`);E_(INK,x+3.6,y+3.4,2.6);E_('#fff',x+3,y+3,.7);B_(GOLD,x,y+11,17,1.4)}LN(GOLD,1,0,-82,0,-70);for(let i=-2;i<3;i++){LN(GOLD,.8,0,-70,i*8,-64);E_([ROSE,PALE,TEAL][(i+2)%3],i*8,-62,2.4)}},
 grotto(){wall('#1d5f66','wave','rgba(244,234,210,.25)','#133f44');F('#4fb9b4','M-58,-24L58,-24L58,0L-58,0Z');for(let i=0;i<6;i++)S_('rgba(255,255,255,.6)',1.2,`M${-52+i*18},${-18+i%2*8}q4,-3 8,0`);for(const x of[-48,-30,30,46])F('#0f3d42',`M${x-7},-82L${x+7},-82L${x},${-58-Math.abs(x)%7*2}Z`);S_(GOLD,2,'M34,-20L34,-40Q40,-46 46,-40L46,-20M34,-34L46,-34M34,-27L46,-27');B_(CREAM,-58,-26,26,4);glow(0,-14,46,'120,240,220',.35)},
 bar(){wall('#2a2030','sun','rgba(217,176,79,.45)',INK);B_(INK,-50,-26,64,20);B_(PALE,-52,-28,68,3);for(let i=0;i<6;i++)fan(-44+i*10.6,-7,5,3,GOLD,.8);for(let r=0;r<2;r++){B_(GOLD,-46,-46-r*16,56,1.6);for(let i=0;i<8;i++)F([TEAL,ROSE,GREEN,PALE][(i+r)%4],`M${-44+i*7},${-46-r*16}l0,-7l1.4,-2l0,-3l1.8,0l0,3l1.4,2l0,7z`)}for(const x of[24,40]){E_(ROSE,x,-20,6,2.4);LN(GOLD,1.6,x,-18,x,-6)}LN(PALE,1.2,50,-6,50,-38);E_(INK,50,-40,2.6,4)},
 ice(){wall('#bfe0e6','dia','rgba(255,255,255,.7)','#e9f7f8',18);for(const x of[-50,-34,-16,8,26,44])F('#eafafc',`M${x-5},-82L${x+5},-82L${x},${-62-(x*7&7)}Z`);AT(-20,-6,()=>{F('#8fcfdb','M-24,0L-24,-12L-10,-12L-10,-26L22,-26L22,0Z');S_('#fff',1.4,'M-24,-12L-10,-12L-10,-26L22,-26M-10,-12L22,-12')});AT(34,-6,()=>{E_('#fff',0,-8,9,8);E_('#fff',0,-20,6);E_(INK,-2,-21,1);E_(INK,2,-21,1);F(ROSE,'M0,-19l6,1l-6,1z');B_(INK,-5,-27,10,2);B_(INK,-3,-33,6,7)})},
 dock(){wall('#1b4a55','wave','rgba(248,220,142,.25)','#12363d');F('#3a97a0','M-58,-16L58,-16L58,0L-58,0Z');S_('rgba(255,255,255,.5)',1.2,'M-50,-10q5,-3 10,0M20,-8q5,-3 10,0');B_('#7a5130',-58,-22,42,5);for(const x of[-50,-22])B_('#5a3a20',x,-22,4,20);AT(16,-15,()=>{F('#a86e37','M-24,-8Q0,-4 24,-8Q20,6 0,6Q-20,6 -24,-8Z');S_('#5a3a20',1.2,'M-20,-3Q0,1 20,-3');LN(GOLD,1.6,0,-6,0,-44);F(CREAM,'M2,-42L20,-14L2,-12Z');F(ROSE,'M0,-46l-8,3l8,3z')});lamp(-40,-22,28)},
 planet(){F('#0b1524',SHAPE);g.save();g.clip(P(SHAPE));for(let i=0;i<40;i++)E_(i%5?'#dbe8ff':PALE,(i*37)%116-58,-80+(i*23)%62,i%7?0.8:1.7);O_('rgba(217,176,79,.6)',1,0,-6,26);O_('rgba(217,176,79,.6)',1,0,-6,44);O_('rgba(217,176,79,.6)',1,0,-6,62);E_(PALE,0,-10,10);E_(ROSE,-22,-22,4);E_(TEAL,38,-30,6);S_(GOLD,1.4,'M29,-28Q38,-34 47,-33');B_('#1f3350',-58,-6,116,6);g.restore();chairS(-42,'#33506e');chairS(20,'#33506e')},
 garden(){wall('#a9d8c0','fan','rgba(255,255,255,.35)','#57b944');for(let i=-2;i<3;i++)LN('#fff',1.4,i*22,-82,i*22,-6);for(const x of[-42,42])AT(x,-6,()=>{S_('#7a5130',3.4,'M0,0Q2,-20 0,-36');for(let i=-3;i<4;i++)S_('#1f7a4c',3.4,`M0,-36Q${i*6},${-50+Math.abs(i)*2} ${i*7.4},${-34+Math.abs(i)}`)});F('#3fae3c','M-58,-6Q-54,-11 -50,-6Q-46,-12 -40,-6L40,-6Q46,-12 50,-6Q54,-11 58,-6L58,0L-58,0Z');B_(CREAM,-14,-18,28,3);B_(CREAM,-14,-30,28,2.4);B_(CREAM,-14,-24,28,2.4);for(const x of[-12,10])B_(GOLD,x,-30,2,24)},
 opera(){wall('#5a1f28','sun','rgba(248,220,142,.4)','#3a1218');F('#8c2f35','M-58,-82L58,-82L58,-66Q44,-54 30,-66Q14,-54 0,-66Q-14,-54 -30,-66Q-44,-54 -58,-66Z');for(let i=0;i<4;i++)E_(GOLD,-44+i*29,-58,2);F('#8c2f35','M-58,-70Q-40,-40 -46,-6L-58,-6Z');F('#8c2f35','M58,-70Q40,-40 46,-6L58,-6Z');F(CREAM,'M-34,-24Q0,-14 34,-24L32,-6L-32,-6Z');fan(0,-7,13,7,GOLD,1.2);S_(GOLD,2.4,'M-36,-25Q0,-15 36,-25')},
 vault(){wall('#46524e','brick','rgba(0,0,0,.25)','#222');E_('#8d9a94',-14,-36,29);O_(INK,2,-14,-36,29);O_(GOLD,3,-14,-36,23);for(let i=0;i<8;i++){const a=i*TAU/8;E_(PALE,-14+Math.cos(a)*26,-36+Math.sin(a)*26,1.8);LN(GOLD,3,-14,-36,-14+Math.cos(a)*13,-36+Math.sin(a)*13)}E_(INK,-14,-36,4);for(let i=0;i<14;i++){const x=24+(i*13)%30,y=-9-Math.max(0,3-Math.abs(x-38)/5)*(i%4)*1.6;E_([GOLD,PALE,ROSE,CREAM][i%4],x,y,4);E_(INK,x-1.2,y,.7);E_(INK,x+1.2,y,.7)}},
 chairs(){wall('#efe1bd','sun','rgba(217,176,79,.7)');chairS(-30,GREEN,-1);AT(-30,0,()=>0);chairS(30,ROSE);table(0,18,16);F('#fff','M-6,-26l5,0l-1,4l-3,0z');F('#fff','M2,-26l5,0l-1,4l-3,0z');frame(-13,-68,26,22,()=>{B_('#bfe3ea',0,0,26,12);B_(LAWN,0,12,26,10);E_('#7a4a30',9,12,2.4,5);E_('#7a4a30',17,12,2.4,4.6);F(PALE,'M7,7l1,-3l1,2l1,-2l1,3z');F(PALE,'M15,8l1,-3l1,2l1,-2l1,3z')});lamp(52,-6,40);glow(0,-40,60,'255,226,150',.35)}
};
/* ---------- the people. Feet at 0,0, about 34 high, looking to the right */
const eye=(x,y,s=1.6,look=0)=>{E_('#fff',x,y,s*1.25);E_(INK,x+.4+look,y+.2,s*.72)};
const eyes=(x,y,d,s,b)=>{if(b){S_(INK,1.1,`M${x-d-1.6},${y}q1.6,1.6 3.2,0M${x+d-1.6},${y}q1.6,1.6 3.2,0`)}else{eye(x-d,y,s);eye(x+d,y,s)}};
const legs=(w,c,ph,n=1)=>{for(let i=-n;i<=n;i+=2)LN(c,2,i*w,-7,i*w+Math.sin(ph+i)*3,-.6)};
const topHat=(x,y,s=1,c=INK)=>AT(x,y,()=>{B_(c,-7,-1.6,14,2.2);B_(c,-4.6,-11,9.2,10);B_(GOLD,-4.6,-4,9.2,1.8)},s);
const bow=(x,y,c=ROSE)=>F(c,`M${x},${y}l-4,-2.4l0,4.8zM${x},${y}l4,-2.4l0,4.8z`);
const tash=(x,y,c=INK)=>F(c,`M${x},${y}q-3,-2 -6,1q3,2 6,0.4q3,1.6 6,-0.4q-3,-3 -6,-1z`);
const FOLK={
 stagg(p){legs(4,INK,p);F('#1d2b26','M-8,-6Q-11,-22 0,-25Q11,-22 8,-6L4,-3L0,-8L-4,-3Z');S_(GOLD,1,'M0,-24L0,-9');F(CREAM,'M-3,-23L3,-23L0,-15Z');bow(0,-21.5);E_('#22332d',0,-29,6.4,5.6);S_('#22332d',2.4,'M-4,-33Q-10,-38 -5,-43M4,-33Q10,-38 5,-43M-8,-38l3,0M8,-38l-3,0');eyes(0,-29.5,2.7,1.5);O_(GOLD,1,2.9,-29.4,2.7)},
 crumb(p){legs(3,'#b9a58c',p);S_('#e3a596',1.6,'M-6,-6Q-16,-4 -15,-14');F(ROSE,'M-8,-4L-4,-20L4,-20L8,-4Z');S_(PALE,1,'M-7,-8L7,-8');E_('#c9b69b',0,-24,7,6.4);E_('#c9b69b',-6,-31,4.6);E_('#c9b69b',6,-31,4.6);E_('#e8b7a6',-6,-31,2.6);E_('#e8b7a6',6,-31,2.6);eyes(1,-25,2.6,1.5);E_('#d9694f',2,-21.6,1.2);E_(CREAM,0,-18.6,1.2);E_(CREAM,-3,-18.8,1.2);E_(CREAM,3,-18.8,1.2)},
 lumb(p){g.lineCap='round';S_('#c98a80',9,`M-9,-4Q3,-2 1,-14Q-1,-24 ${2+Math.sin(p)*1},-31`);S_('#b57368',1,'M-4,-8l5,5M-3,-14l8,-1M-3,-20l8,0');g.lineCap='butt';eyes(3,-31,2,1.4);F('rgba(10,12,11,.55)','M-6,-38L10,-38L11,-25L-7,-25Z');F(INK,'M-8,-36L12,-36L8,-39L6,-44L-2,-44L-4,-39Z');E_(ROSE,6,-39,2);for(let i=0;i<5;i++)E_(CREAM,-4+i*2.6,-19+Math.abs(i-2)*-.8+1,1.2)},
 lice(p){for(const s of[-1,1])AT(s*8,Math.abs(Math.sin(p+s))*-1.4,()=>{for(let i=-2;i<3;i++)LN(INK,1.2,i*2.4,-3,i*2.8,0);F(s<0?'#5d6f72':'#71635c','M-8,-3Q-8,-18 0,-18Q8,-18 8,-3Z');for(let i=-1;i<3;i++)S_('rgba(255,255,255,.35)',1,`M${-5+i*3.6},-3Q${-5+i*3.4},-15 ${-2+i*1.6},-17`);eyes(3,-10,1.9,1.2);RR(INK,-4,-22,9,4,1);B_(INK,-6,-19,13,1.4);B_(GOLD,-4,-20.4,9,1)})},
 moth(p){const f=.86+Math.sin(p*2)*.14;AT(0,0,()=>{for(const s of[-1,1])AT(0,0,()=>{F('#d9c08a','M1,-24Q18,-36 19,-22Q18,-12 2,-12Z');F(BLUSH,'M1,-14Q15,-14 12,-3Q6,-2 1,-8Z');O_(INK,1.4,12,-23,3);E_(ROSE,12,-23,1.6)},[s*f,1])});F(CREAM,'M-3.4,-26L3.4,-26L6,-2L-6,-2Z');S_(GOLD,1,'M-5,-8L5,-8M-4.4,-13L4.4,-13');E_('#efe1c0',0,-29,5.6,5);eyes(0,-29,2.4,1.5);S_('#8a6d3a',1.3,'M-2,-33Q-6,-40 -10,-40M2,-33Q6,-40 10,-40M-5,-37l-3,2M5,-37l3,2');bow(0,-24,GOLD)},
 snail(p){F('#b7c08a','M-14,-1Q-10,-6 0,-6Q8,-6 8,-16Q8,-24 13,-24Q18,-24 16,-14Q14,-1 6,-1Z');E_('#a8692f',-4,-13,10.4);O_(PALE,1.6,-4,-13,7);O_(PALE,1.4,-4,-13,3.4);LN('#b7c08a',1.6,11,-22,9,-29);LN('#b7c08a',1.6,15,-22,16,-29);eye(9,-29,1.5);eye(16,-29,1.5);AT(12.5,-30,()=>{B_('#fff',-4.6,-4,9.2,5);E_('#fff',-3,-6,3.6);E_('#fff',3,-6,3.6);E_('#fff',0,-8,3.8)});tash(13,-18)},
 toad(p){E_('#6e7f3e',-8,-2,5,2.4);E_('#6e7f3e',8,-2,5,2.4);F('#7f9147','M-13,-3Q-15,-20 0,-22Q15,-20 13,-3Z');F('#d8cf97','M-7,-3Q-8,-14 0,-14Q8,-14 7,-3Z');E_('#7f9147',-6,-23,4);E_('#7f9147',6,-23,4);eyes(0,-23.4,6,1.8);S_(INK,1.2,'M-8,-16Q0,-12 8,-16');F(GREEN,'M-10,-25L10,-25L7,-28L-7,-28Z');E_(GREEN,0,-28,6,3);S_(ROSE,2.4,'M-10,-11Q0,-6 10,-11')},
 cricket(p){S_('#4f7a35',2.2,`M-6,-10L-13,-22L-10,-1M6,-10L12,-20L10,-1`);F(INK,'M-6,-3L-5,-22L5,-22L6,-3L2,-8L-2,-8Z');F('#fff','M-2,-22L2,-22L0,-13Z');bow(0,-21,'#fff');E_('#7fae4c',0,-27,5.4,6);eyes(0,-28,2.5,1.5);S_('#4f7a35',1,'M-2,-32Q-8,-42 -14,-40M2,-32Q8,-42 15,-38');S_(INK,1.1,'M-2,-24q2,1.4 4,0');LN(CREAM,1.2,7,-16,15,-24-Math.sin(p)*4)},
 centi(p){for(let i=0;i<7;i++){const x=-15+i*4;LN([ROSE,GOLD,TEAL,CREAM][i%4],2.2,x,-5,x+Math.sin(p+i)*1.6,0)}g.lineCap='round';S_('#c9743c',8,'M-15,-8L6,-8Q12,-8 11,-18L11,-24');g.lineCap='butt';for(let i=0;i<6;i++)S_('#8f4c22',1,`M${-13+i*4},-12l0,8`);E_('#c9743c',11,-26,5.6);eyes(12,-27,2.3,1.4);S_('#8f4c22',1.2,'M9,-31Q6,-37 2,-36M13,-31Q16,-38 20,-36');F(CREAM,'M4,-30Q11,-36 18,-30L16,-28L6,-28Z')},
 hog(p){legs(4,'#6e4c34',p);F('#5a4030','M-14,-6L-17,-12L-12,-13L-15,-20L-9,-19L-10,-27L-4,-23L-2,-31L3,-24L7,-27L8,-18L10,-6Z');F('#dcb68c','M0,-5Q-2,-20 7,-20Q12,-19 17,-13Q13,-8 9,-5Z');E_(INK,17,-13,1.7);eye(8,-15,1.6);F(GOLD,'M-3,-29L-1,-36L2,-31L5,-37L8,-31L11,-34L11,-26Z');E_(ROSE,5,-29,1.3);for(let i=0;i<4;i++)E_(CREAM,2+i*3,-6-i*.6,1.3)},
 shrew(p){legs(3,'#7a665a',p);F(TEAL,'M-7,-4L-5,-20L5,-20L7,-4Z');B_(PALE,-1,-19,1.6,14);F('#8d776a','M-7,-22Q-6,-32 2,-31Q8,-30 16,-23Q8,-19 0,-19Q-6,-19 -7,-22Z');E_('#e8a898',16,-23,1.8);eye(4,-26,1.5);E_('#8d776a',-3,-31,3);F(INK,'M-5,-31Q0,-43 9,-36Q5,-34 7,-30Q1,-33 -5,-31Z');S_(INK,.8,'M12,-22l6,3M12,-23l7,0');LN(CREAM,1.6,7,-12,13,-15)},
 lady(p){legs(4,INK,p);F(ROSE,'M-11,-4Q-12,-22 0,-22Q12,-22 11,-4Z');S_(INK,1.4,'M0,-22L0,-4');for(const[x,y]of[[-6,-15],[6,-15],[-5,-8],[5,-8]])E_(INK,x,y,2.2);E_(INK,0,-25,5.8,5);eyes(0,-25.4,2.5,1.6);S_(INK,1.2,'M-3,-29Q-6,-34 -9,-33M3,-29Q6,-34 9,-33');F(CREAM,'M-8,-29Q-6,-35 4,-33Q8,-32 7,-29Z');E_(CREAM,0,-34,1.4)},
 badger(p){legs(5,'#26231f',p);F('#26332f','M-13,-5Q-15,-24 0,-26Q15,-24 13,-5Z');F('#fff','M-4,-25L4,-25L0,-12Z');bow(0,-22,ROSE);S_(GOLD,1.2,'M-9,-14Q-2,-8 4,-13');F('#f4f0e6','M-10,-30Q-9,-41 0,-41Q9,-41 10,-30Q6,-23 0,-22Q-6,-23 -10,-30Z');F(INK,'M-8,-37Q-5,-41 -3,-40L-2,-26L-6,-26Q-9,-31 -8,-37ZM8,-37Q5,-41 3,-40L2,-26L6,-26Q9,-31 8,-37Z');eyes(0,-32,4.4,1.4);E_(INK,0,-24.6,2.4,1.8);O_(GOLD,1.1,4.6,-32,3);topHat(0,-39,1.1);F(PALE,'M-10,-17l2,3l-3,-1l3,-1l-2,3z')},
 ants(p){for(let k=-1;k<2;k++)AT(k*10,-Math.abs(Math.sin(p+k*1.4))*2,()=>{LN(INK,1.2,-2,-5,-4,0);LN(INK,1.2,2,-5,4,0);E_('#3a2520',0,-6,3.6,4.4);E_('#3a2520',0,-12.5,2.8);E_('#4a2f28',0,-18,3.8,3.4);eyes(.6,-18,1.6,1.1);F(PALE,'M-4,-20Q0,-26 4,-20Z');E_('#fff',0,-22,1.1);LN('#8a8f8c',1.4,4,-10,8,-16)})},
 bat(p){const f=Math.sin(p)*2;for(const s of[-1,1])AT(0,0,()=>{F('#4a3a48',`M2,-22Q10,-32 18,${-28+f}Q17,-18 15,-8Q12,-14 9,-10Q7,-14 3,-10Z`)},[s,1]);F('#5d4a5a','M-6,-3Q-8,-20 0,-20Q8,-20 6,-3Z');E_('#6b5668',0,-24,6,5.4);F('#6b5668','M-6,-26L-7,-35L-1,-29ZM6,-26L7,-35L1,-29Z');eyes(0,-24.6,2.6,1.6);F('#fff','M-1.6,-20.6l1,2l.8,-2zM1.6,-20.6l-1,2l-.8,-2z');F(GREEN,'M-6,-28Q0,-34 6,-28L7,-27L-6,-27Z');S_(GOLD,2,'M-6,-16L6,-7');RR('#a8692f',3,-10,9,7,1)},
 earwig(p){legs(3,INK,p);S_('#5a2f1c',1.8,'M-4,-5Q-12,-6 -12,-1M-4,-7Q-15,-9 -15,-3');F('#cdb98a','M-9,-3L-6,-23L6,-23L9,-3Z');S_('#8a744a',1,'M0,-22L0,-3M-6,-14L6,-14');F('#cdb98a','M-6,-23L-8,-29L-1,-24ZM6,-23L8,-29L1,-24Z');E_('#7a4326',0,-27,5,4.6);RR(INK,-5,-29,4.4,3,1);RR(INK,.8,-29,4.4,3,1);LN(INK,1,-1,-28,1,-28);F('#8a744a','M-10,-31L10,-31L6,-33L5,-38L-5,-38L-6,-33Z');B_(INK,-5.4,-34,10.8,1.6)},
 fossil(p){F('#e9dcc0','M-9,-2Q-12,-4 -8,-8L10,-8Q16,-6 12,-2Z');E_('#cbb789',-1,-19,14);for(let i=0;i<14;i++){const a=i*TAU/14;LN('#9d8757',1.2,-1+Math.cos(a)*8,-19+Math.sin(a)*8,-1+Math.cos(a)*14,-19+Math.sin(a)*14)}O_('#9d8757',1.4,-1,-19,8);O_('#9d8757',1.2,-1,-19,4);F('#e9dcc0','M8,-10Q18,-12 18,-20Q18,-25 13,-24Q9,-22 8,-14Z');eye(15,-20,1.6);LN(GOLD,1,12,-21,12,-10);O_(GOLD,1,15,-20,2.8);F(ROSE,'M12,-26q-2,-8 4,-9q-1,5 2,9z')},
 spider(p){for(const s of[-1,1])for(let i=0;i<4;i++)S_(INK,1.3,`M${s*3},${-12+i*1.6}Q${s*(12+i)},${-24+i*5} ${s*(13+i*1.4)},${-8+i*2.6+Math.sin(p+i)}`);F('#4b2540','M-9,-4Q-10,-20 0,-20Q10,-20 9,-4Z');S_('rgba(248,220,142,.7)',.9,'M0,-19L0,-5M-7,-15L7,-7M7,-15L-7,-7');E_('#2f2030',0,-23,6,5);eyes(0,-23,2.6,1.7);eye(-4.6,-26.4,.9);eye(4.6,-26.4,.9);for(let i=0;i<5;i++)E_(CREAM,-4+i*2,-17.4+Math.abs(i-2)*-.6,1);F(INK,'M-6,-27Q0,-31 6,-27Z');S_(ROSE,1.8,'M4,-28q5,-9 9,-6')},
 owl(p){F('#7d6444','M-10,-3Q-13,-24 0,-27Q13,-24 10,-3Z');for(let r=0;r<3;r++)for(let i=-1;i<2;i++)S_(CREAM,1,`M${i*5-2},${-7-r*4}q2,2 4,0`);E_(GOLD,-4,-1.4,3,1.4);E_(GOLD,4,-1.4,3,1.4);F('#7d6444','M-10,-24L-11,-34L-3,-30L3,-30L11,-34L10,-24Z');E_('#efe1c0',-4.4,-26,4.6);E_('#efe1c0',4.4,-26,4.6);eyes(0,-26,4.4,2.3);O_(GOLD,1.2,-4.4,-26,4.8);O_(GOLD,1.2,4.4,-26,4.8);F(GOLD,'M-1.6,-24L1.6,-24L0,-20Z');F(INK,'M-9,-32L0,-36L9,-32L0,-29Z');LN(GOLD,1,8,-32,9,-26)},
 newt(p){S_('#d98a35',5,'M-5,-6Q-16,-4 -17,-14');legs(4,'#d98a35',p);F('#1f3f5a','M-7,-4L-6,-22L6,-22L7,-4Z');for(let i=0;i<3;i++){E_(GOLD,-2.4,-18+i*5,1);E_(GOLD,2.4,-18+i*5,1)}E_('#e59a45',1,-27,7,5.4);eyes(2,-28.4,3,1.6);S_(INK,1,'M-3,-24.6Q2,-22 7,-25');F('#fff','M-7,-31Q1,-40 9,-31Z');B_(INK,-7,-32,16,2.4);E_(GOLD,1,-34,1.6);S_('#7a4a20',1.8,'M7,-24l5,1l0,-3')},
 frog(p){S_('#3f9a5c',3,'M-7,-6Q-14,-12 -11,-1M7,-6Q14,-12 11,-1');F('#c33f5a','M-5,-22L5,-22Q3,-14 10,-2L-10,-2Q-3,-14 -5,-22Z');for(let i=0;i<5;i++)E_(PALE,-6+i*3,-4-i%2*3,.8);E_('#57b873',0,-26,8,5.6);E_('#57b873',-5,-31,3.4);E_('#57b873',5,-31,3.4);eyes(0,-31.4,5,1.7);S_('#c33f5a',1.8,'M-4,-24Q0,-21 4,-24');S_(CREAM,1.6,'M-9,-34Q0,-39 9,-34');F(CREAM,'M8,-35q6,-6 3,-12q-5,3 -5,10z');for(const s of[-1,1])S_(INK,1,`M${s*7},-33l${s*3},-2`)},
 pen(p){E_(GOLD,-4,-1.2,4,1.6);E_(GOLD,4,-1.2,4,1.6);F('#1c2630','M-10,-2Q-13,-22 0,-34Q13,-22 10,-2Z');F('#fff','M-6,-3Q-8,-18 0,-22Q8,-18 6,-3Z');E_('#1c2630',0,-29,6.4);E_('#fff',-2.6,-28,3);E_('#fff',2.6,-28,3);eyes(0,-28.4,2.5,1.3);F(GOLD,'M-2,-26L2,-26L0,-22.6Z');S_(ROSE,3,'M-6.4,-21Q0,-18 6.4,-21L9,-12');F('#c8d4d8','M9,-6h8v6h-8z');S_(INK,1,'M11,-6q2,-3 4,0')},
 glow(p){const a=.45+Math.sin(p)*.12;glow(-4,-9,26,'200,255,150',a);legs(3,'#4a5a34',p);F('#d9f58a','M-14,-9Q-12,-15 -4,-14L-4,-4Q-12,-3 -14,-9Z');S_('#8fb24a',1,'M-10,-13l0,8M-7,-14l0,10');F('#5d7a3a','M-5,-4L-4,-20L4,-20L6,-4Z');E_('#6e8f45',1,-24,5.4,5);eyes(2,-24.6,2.3,1.5);S_('#4a5a34',1.1,'M-1,-28Q-4,-35 -8,-34M3,-28Q6,-35 10,-33');F(PALE,'M1,-31l1.2,-3.4l1.2,3.4l3.4,0l-2.6,2.2l1,3.2l-3,-1.8l-3,1.8l1,-3.2l-2.6,-2.2z')},
 rabbit(p){legs(3.4,'#d9d2c4',p);F(INK,'M-8,-4L-5,-22L5,-22L8,-4L2,-7L-2,-7Z');F('#fff','M-3,-22L3,-22L0,-12Z');bow(0,-20.5);F('#8c2f35','M-6,-21Q-14,-12 -12,-2L-7,-4Z');E_('#efe9dc',0,-27,6,5.4);for(const s of[-1,1]){F('#efe9dc',`M${s*1},-31Q${s*2},-46 ${s*6},-46Q${s*8},-38 ${s*5},-30Z`);F('#e8b7a6',`M${s*3},-33Q${s*4},-43 ${s*5.4},-43Q${s*6},-38 ${s*4.4},-32Z`)}eyes(0,-28,2.6,1.6);E_(ROSE,0,-25,1.1);topHat(9,-14,.7);LN('#fff',1.4,-8,-14,-15,-20)}
};
/* the mole. pose: idle, run, dig, hush */
const mole=(p,pose,o={})=>{const run=pose==='run'?p*2:0,dig=pose==='dig',hush=pose==='hush',b=dig?Math.sin(p*3)*1.4:hush?0:Math.sin(p)*.5;
 E_('rgba(0,0,0,.3)',0,0,11,2.4);LN('#2a2422',3,-4,-5,-5+Math.sin(run)*4,0);LN('#2a2422',3,4,-5,5-Math.sin(run)*4,0);
 AT(0,b,()=>{F('#423a3a','M-12,-4Q-15,-24 0,-27Q15,-24 12,-4Q6,-1 0,-1Q-6,-1 -12,-4Z');F('#1a5a46','M-11.6,-5Q-13,-15 -10,-18L-3,-15L-3,-2Q-8,-2 -11.6,-5ZM11.6,-5Q13,-15 10,-18L3,-15L3,-2Q8,-2 11.6,-5Z');F('#fff','M-3,-15L3,-15L3,-2L-3,-2Z');E_(GOLD,0,-10,1);E_(GOLD,0,-6,1);bow(0,-15,ROSE);
  E_('#4e4545',1,-25,11,9.6);E_('#f0b9aa',10,-23,4.6,3.4);E_('#d98d80',13,-24,1.9,1.5);S_('#8a7d7d',.7,'M9,-21l7,3M9,-22l8,0');
  if(hush||o.sq){S_(INK,1.4,'M1,-28l3,1l-3,1.4M8,-28.6l-2.6,1.2l2.6,1.2')}else{eye(3,-28,1.9);eye(8,-28.4,1.7)}O_(GOLD,1.1,3,-28,3.3);LN(GOLD,.8,0,-27,-5,-18);
  if(o.crown)F(PALE,'M-8,-32L-9,-42L-4,-36L0,-44L4,-36L10,-41L8,-32Z');else{AT(-1,-33.4,()=>topHat(0,0,.95),1,-.12)}
  const h=dig?Math.sin(p*3)*7:0;for(const s of[-1,1]){const x=dig?13+s*h*.5:hush?s*4+4:s*13,y=dig?-13+s*h:hush?-20:-10;F('#f0b9aa',`M${x-4},${y}q0,-6 5,-5q5,0 4,6q-4,4 -9,-1z`);S_('#fff',1.5,`M${x+3},${y-4}l4,-2M${x+4.4},${y-1}l4.4,-.4M${x+3.6},${y+1.6}l4,1.6`)}
 },o.sc)};
/* ---------- above. The grass line is y 0. The owner is seen from the knees, unless he kneels */
const TWEED='#a98a5a',owner_leg=(x,a,c)=>AT(x,-64,()=>{F(c,'M-13,-12L12,-12L15,22Q0,30 -14,22Z');S_('rgba(60,40,15,.35)',1,'M-10,-8L-9,24M-3,-10L-3,26M5,-10L6,25M-13,2L14,2M-13,12L15,12');F(GREEN,'M-7,22L7,22L6,54L-6,54Z');S_(CREAM,1.2,'M-6,28L6,40M6,28L-6,40M-6,40L6,52M6,40L-6,52');F(INK,'M-8,64L-7,50L7,50L8,55Q22,56 24,64Z');F(CREAM,'M8,55Q22,56 24,61L10,61Q9,57 8,55Z');B_('#5a3a20',-8,62,32,2.6)},1,a);
const ownerWalk=(p,o)=>{const a=o.still?0:Math.sin(p)*.3;F('#8d7348','M-26,-74L26,-74L30,-128L24,-330L-24,-330L-28,-128Z');S_('rgba(60,40,15,.3)',1,'M-14,-76L-12,-330M2,-76L2,-330M16,-76L14,-330M-28,-100L28,-100M-28,-130L28,-130M-28,-160L28,-160M-28,-190L28,-190');owner_leg(-6,-a,'#96794c');owner_leg(5,a,TWEED);F('#7d6540','M-29,-82L29,-82L28,-70L2,-66L0,-76L-4,-66L-28,-70Z');
 AT(27,-118,()=>{F('#8d7348','M-9,-30L7,-30L8,2L-6,2Z');E_(BLUSH,1,7,6.4);LN('#e8c478',5,2,6,2,116);for(let i=0;i<14;i++)LN(INK,.8,-.4,12+i*7.4,i%2?1.4:3.4,12+i*7.4)},1,-a*.35)};
const ownerKneel=(p,o)=>{const lis=o.att<.75,hope=o.hope;F('#8d7348','M-78,0Q-86,-44 -52,-66Q-20,-80 6,-54L10,-20L-30,-22L-34,0Z');S_('rgba(60,40,15,.3)',1,'M-70,-20L10,-40M-66,-40L0,-56M-60,0L-50,-62M-42,-20L-30,-70');F(TWEED,'M-80,0L-82,-20Q-66,-32 -48,-16L-40,0Z');
 F('#8d7348','M6,-50L18,-46L24,-4L12,-4Z');E_(BLUSH,18,-3,9,5);S_('#c98f72',1,'M14,-4l0,4M18,-4l0,4M22,-4l0,4');
 AT(42,-31+(lis?3:0),()=>{E_(BLUSH,0,0,25,27);E_('#dca287',-24,2,5,8);F('#e7a78c','M-4,2Q-7,13 3,13Q11,12 6,2Z');const look=o.look||0,big=hope?1.4:1;E_('#fff',-9,-3,6*big,(hope?7:4.4));E_('#fff',11,-3,6*big,(hope?7:4.4));E_('#3f7a6a',-9+look,-.6,2.8);E_('#3f7a6a',11+look,-.6,2.8);E_(INK,-9+look,-.4,1.4);E_(INK,11+look,-.4,1.4);O_(GOLD,1.8,11,-3,8.6);S_(GOLD,1,'M19,0Q28,14 20,30');const br=hope?-6:o.att>.7?3:0;S_('#cfc6b4',3.4,`M-17,${-11-(hope?5:0)}L-4,${-10+br}M18,${-13-(hope?4:0)}L6,${-10+br}`);
  F('#e6dfd0','M1,12Q-10,8 -21,18Q-9,22 1,16Q12,22 23,18Q12,8 1,12Z');if(o.att>.5&&!hope)E_('#7a3a30',1,21,4,3);else S_('#a5604a',1.6,hope?'M-5,20Q1,25 8,20':'M-3,21L6,21');
  F('#96794c','M-27,-10Q-26,-34 0,-34Q27,-34 28,-11Q10,-20 -27,-10Z');F('#7d6540','M6,-17Q30,-20 38,-9Q24,-10 8,-12Z')},1,lis?.5:.22)};
const doggy=(p,o)=>{const nap=o.nap,b=nap?0:Math.sin(p*2)*1;E_('rgba(0,0,0,.18)',0,0,24,3);if(nap){F('#c98a4a','M-24,-1Q-26,-16 -6,-17Q16,-17 20,-6Q24,-1 10,-1Z');F('#f1e3c8','M10,-2Q8,-14 20,-13Q30,-10 28,-2Z');S_(INK,1.4,'M17,-8q2,2 4,0');E_(INK,28,-5,2.4);F('#7a4a24','M10,-12Q6,-4 12,-1Q17,-4 15,-12Z');return}
 for(const[x,k]of[[-14,0],[-9,2],[8,1],[13,3]])LN('#c98a4a',4,x,-10,x+Math.sin(p*2+k*1.6)*5,-1);S_('#c98a4a',4,`M-18,-18Q-26,-24 ${-24+Math.sin(p*4)*4},-31`);F('#c98a4a','M-20,-8Q-22,-23 -4,-22L12,-22Q18,-18 16,-8Z');F('#f1e3c8','M-6,-8L14,-8L12,-14L-4,-12Z');AT(18,-18+b+(o.sniff?8:0),()=>{E_('#c98a4a',0,0,9,8);F('#f1e3c8','M4,-3L18,1Q18,6 8,6L2,4Z');E_(INK,17.4,1,2.4);eye(4,-3,1.8);F('#7a4a24','M-7,-7Q-12,4 -5,8Q1,4 -1,-7Z');B_(ROSE,-7,7,8,2.6)},1,o.sniff?.35:0)};
const expert=(p,o)=>{const a=o.still?0:Math.sin(p)*.3;for(const s of[-1,1])AT(s*4,-52,()=>{F('#33403c','M-7,-4L7,-4L6,46L-6,46Z');F(INK,'M-7,46L6,46Q16,48 16,53L-7,53Z')},1,s*a);F('#e9e4d4','M-18,-46L18,-46L16,-120L-16,-120Z');S_('#b9b29c',1,'M0,-46L0,-120');if(o.listen){AT(16,-20,()=>{F(GOLD,'M-20,14L20,14L5,-6L3,-60L-3,-60L-5,-6Z');S_('#8a6a24',1.2,'M-20,14L20,14M-9,2L9,2');fan(0,13,14,5,'#8a6a24',1)})}F('#e9e4d4','M8,-92L20,-86L18,-62L10,-64Z');E_(BLUSH,15,-62,5)};
const judge=(p,o)=>{for(const s of[-1,1])AT(s*5,-46,()=>{F('#d8b9c8','M-5,-4L5,-4L4,40L-4,40Z');F(INK,'M-5,40L4,40Q12,41 14,46L-5,46Z')},1,s*Math.sin(p)*.26);F('#7b5aa0','M-22,-34L22,-34L15,-120L-15,-120Z');S_('rgba(255,255,255,.35)',1.4,'M-20,-42L20,-42');for(let i=0;i<5;i++)E_(['#fff',PALE][i%2],-14+i*7,-54-i%2*10,2.4);AT(24,-74,()=>{B_('#7a5130',-9,-12,18,24);B_('#fff',-7,-9,14,19);for(let i=0;i<4;i++)B_('#999',-5,-6+i*4,o.bad?10-i*2:10,1)},1,.1);F(PALE,'M-13,-84m-7,0a7,7 0 1,0 14,0a7,7 0 1,0 -14,0');F(ROSE,'M-17,-79L-19,-66L-14,-69L-10,-66L-10,-79Z')};
const mower=(p,o)=>{E_(INK,-16,-9,9);O_(GOLD,2,-16,-9,6);E_(INK,14,-7,7);O_(GOLD,2,14,-7,4);F(ROSE,'M-22,-14L18,-12L22,-24L4,-30L-14,-30Z');F(INK,'M-4,-30L8,-30L6,-38L-2,-38Z');LN(INK,3,-18,-20,-52,-66);LN(INK,3,-52,-66,-60,-66);for(let i=0;i<5;i++){const a=(p*3+i*1.3)%1.6;E_('rgba(120,230,90,.8)',24+a*22,-6-Math.sin(a*2)*14,1.8)}E_('rgba(230,230,220,.5)',3+Math.sin(p)*2,-46,5+Math.sin(p*3));if(!o.stop)AT(-72,0,()=>ownerWalk(p*1.4,{}))};
const roller=(p,o)=>{E_('#8d9a94',0,-22,22);O_(INK,2,0,-22,22);O_('#5a6661',3,0,-22,15);for(let i=0;i<6;i++){const a=p+i*TAU/6;LN('#5a6661',2,0,-22,Math.cos(a)*15,-22+Math.sin(a)*15)}E_(GOLD,0,-22,4);LN(INK,4,0,-22,-54,-66);AT(-72,0,()=>ownerWalk(p*1.2,{}))};
const sprink=(p,H)=>{LN(GOLD,3,0,0,0,-16);RR(GOLD,-9,-20,18,5,2);for(let k=0;k<2;k++)for(let i=0;i<16;i++){const t=(i/16+p*.12)%1,s=k?1:-1,sp=Math.cos(p*.9)*s,x=sp*t*190,y=-18-Math.sin(t*Math.PI)*64;E_('rgba(190,235,250,.85)',x,y,1.8+t)}};
const party=(p,x)=>{const c=[['#e9b0a0',0],['#f4ead2',1],['#8fc7bd',0],['#33403c',2],['#f3d27a',0],['#b9c7e6',1],['#33403c',2]];c.forEach(([k,t],i)=>{const X=-6+i*62+Math.sin(p*.5+i*2)*8,b=Math.abs(Math.sin(p*1.2+i))*3;AT(X,0,()=>{if(t===2){for(const s of[-1,1]){F(k,`M${s*7-5},-90L${s*7+5},-90L${s*7+4},-5L${s*7-4},-5Z`);F(INK,`M${s*7-5},-6L${s*7+4},-6L${s*7+11},0L${s*7-5},0Z`)}F(k,'M-14,-84L14,-84L15,-150L-15,-150Z')}else{for(const s of[-1,1]){LN(BLUSH,4.6,s*5,-36,s*5,-6-b*(s>0?1:0));F(t?ROSE:INK,`M${s*5-4},${-7-b*(s>0?1:0)}l6,0l7,6l-9,1z`)}F(k,'M-10,-150L10,-150L24,-30Q0,-22 -24,-30Z');S_(GOLD,1.6,'M-23,-34Q0,-26 23,-34')}},1,Math.sin(p*.6+i)*.02)})};
/* things in the garden that take earth: roses, a pot, a heap. f: how full, 0..1 */
const PLACE=[(f,p)=>{F('#5a3a20',`M-26,0Q-22,${-6-f*14} 0,${-7-f*17}Q22,${-6-f*14} 26,0Z`);for(let i=0;i<4;i++){const x=-18+i*12,h=20+i%2*8+f*5,sw=Math.sin(p+i)*1.2;S_('#2f8a3e',2,`M${x},-4Q${x+2},${-h*.6} ${x+sw},${-h}`);E_('#2f8a3e',x-4,-h*.5,4,2.2,.5);E_('#2f8a3e',x+5,-h*.6,4,2.2,-.5);E_(i%2?'#fff':ROSE,x+sw,-h,5.4);O_(i%2?'#e9c0b0':'#a93f2c',1,x+sw,-h,3);E_(i%2?'#e9c0b0':'#a93f2c',x+sw,-h,1.4)}},
 (f,p)=>{F('#5a3a20',`M-16,-26Q-12,${-29-f*13} 0,${-30-f*15}Q12,${-29-f*13} 16,-26Z`);F('#c9683c','M-18,-28L18,-28L17,-21L13,-21L10,0L-10,0L-13,-21L-17,-21Z');S_('#8f4424',1.2,'M-13,-21L13,-21');fan(0,-2,14,5,'#8f4424',1);S_('#2f8a3e',2.2,`M0,-28Q-2,-40 ${Math.sin(p)*1.4},-46`);E_(PALE,Math.sin(p)*1.4,-49,6);E_('#8a5a20',Math.sin(p)*1.4,-49,2.6)},
 (f,p)=>{F('#6a4a28',`M-26,0L-22,${-14-f*10}Q0,${-22-f*24} 22,${-14-f*10}L26,0Z`);for(let i=0;i<3;i++){B_('#8a6a3c',-28,-7-i*7,56,3.4)}for(const x of[-27,24])B_('#6f5129',x,-27,4,27);S_('#7bb24a',2.4,`M-8,${-18-f*16}q3,-5 7,-4M6,${-17-f*15}q4,-3 6,1`)}];
const hillock=(h)=>{const w=16+h*17,y=6+h*24;F('#6d4527',`M${-w},1Q${-w*.7},${-y*.5} ${-w*.3},${-y*.92}Q0,${-y*1.1} ${w*.34},${-y*.86}Q${w*.72},${-y*.45} ${w},1Z`);for(let i=0;i<7;i++)E_(i%2?'#8a5c36':'#53331b',-w*.6+i*w*.2,-y*(.25+(i*3%5)*.11),2.6,2)};
const FINDS={marble(){E_('#3fae7a',0,0,8);S_('#fff',1.6,'M-5,-3Q0,-8 5,-3')},thimble(){F('#cfd6d3','M-7,8L-5,-6Q0,-11 5,-6L7,8Z');for(let i=0;i<9;i++)E_('#8a9490',-3+i%3*3,-4+(i/3|0)*3.4,.7)},soldier(){B_(INK,-3,-12,6,6);E_(BLUSH,0,-4,3);B_(ROSE,-4,-1,8,8);B_('#fff',-4,2,8,1.4);B_(INK,-3.4,7,2.8,6);B_(INK,.6,7,2.8,6)},spoon(){E_('#cfd6d3',0,-7,4.4,6);LN('#cfd6d3',2.4,0,-2,0,12)},whistle(){RR(GOLD,-10,-3,14,7,2);E_(GOLD,6,2,6);E_(INK,6,2,2)},glasses(){O_(GOLD,1.8,-3,0,6);LN(GOLD,1.8,3,0,8,-1);S_('#fff',1.4,'M-6,2L-1,-3')},letter(){F('rgba(120,190,160,.8)','M-5,12L-5,-4L-2,-8L-2,-13L2,-13L2,-8L5,-4L5,12Z');B_(CREAM,-2.6,-3,5.2,12)},key(){O_(GOLD,2.4,0,-7,4);LN(GOLD,2.4,0,-3,0,11);LN(GOLD,2.4,0,10,5,10);LN(GOLD,2.4,0,6,4,6)},ruler(){AT(0,0,()=>{B_('#e8c478',-3,-13,6,26);for(let i=0;i<7;i++)B_(INK,-3,-11+i*4,i%2?2:3.6,.9)},1,.5)},teeth(){F('#e08a80','M-9,-4Q0,-11 9,-4L8,0L-8,0ZM-9,5Q0,12 9,5L8,1L-8,1Z');for(let i=-3;i<3;i++){B_('#fff',i*2.6+.2,-3,2.2,3);B_('#fff',i*2.6+.2,1.4,2.2,3)}},spade(){LN('#a86e37',2.6,0,-12,0,2);F('#cfd6d3','M-5,1L5,1L5,8L0,13L-5,8Z');LN('#a86e37',2.6,-4,-12,4,-12)},ring(){O_(GOLD,2.4,0,3,7);F('#dff3f5','M-4,-6L4,-6L0,-1Z')},crown(){F(PALE,'M-10,7L-11,-6L-5,0L0,-9L5,0L11,-6L10,7Z');S_(GOLD,1.2,'M-10,4L10,4')},moon(){E_(PALE,0,0,9);E_('#d9b04f',-3,-2,2);E_('#d9b04f',3,3,1.6);E_('#d9b04f',4,-4,1.2)}};
const TOOLA={claws(){for(let i=-1;i<2;i++)S_('#e8efec',3.4,`M${i*7},10Q${i*9-2},-4 ${i*8+4},-12`)},slip(){F(ROSE,'M-12,6L-12,-3Q-6,-8 0,-2Q10,-2 12,6Z');E_('#fff',2,-3,3)},sack(){F('#b98d55','M-10,10Q-14,-2 -4,-7L-6,-12L6,-12L4,-7Q14,-2 10,10Z');LN(INK,1.4,-5,-7,5,-7)},rose(){S_('#2f8a3e',2.2,'M0,12L0,0');E_(ROSE,0,-5,7);O_('#a93f2c',1.3,0,-5,4);E_('#2f8a3e',5,6,4,2)},bell(){F(GOLD,'M-9,7Q-7,-10 0,-10Q7,-10 9,7Z');E_(GOLD,0,9,2.6);E_(PALE,0,-11,2)},fork(){S_('#cfd6d3',2.6,'M-5,-12L-5,-3Q0,3 5,-3L5,-12M0,1L0,12')},cart(){B_(GOLD,-11,-5,22,2);B_(GOLD,-11,4,22,2);LN(GOLD,1.6,-10,-5,-10,8);LN(GOLD,1.6,10,-9,10,8);E_(INK,-9,9,3);E_(INK,9,9,3);O_(GOLD,1,-9,9,3);O_(GOLD,1,9,9,3);F(CREAM,'M-6,-6h7v-4h-7z')},lamp(){RR(GOLD,-6,-5,12,14,2);E_(PALE,0,2,4);S_(GOLD,1.6,'M-5,-5Q0,-14 5,-5')}};
const button=(x,y,r,c=GOLD)=>{E_(c,x,y,r);O_('rgba(90,55,10,.55)',r*.14,x,y,r*.72);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])E_('#6a4510',x+a*r*.24,y+b*r*.24,r*.13)};
const star5=(x,y,r,c,ol)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.45:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath();if(c){g.fillStyle=c;g.fill()}if(ol){g.strokeStyle=ol;g.lineWidth=1;g.stroke()}};

/* ---------- sound: all of it made here. A small band plays downstairs; it stops playing when he listens */
let AC=null,OUT,NOISE,DIG,nextBeat=0,beat=0,lastCoin=0,coinN=0;
const hz=n=>146.83*Math.pow(2,n/12),MAJ=[0,2,4,7,9,12,14,16,19,21,24];
const wake=()=>{if(opt.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.6;OUT.connect(c);c.connect(AC.destination);
  NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const n=AC.createBufferSource();n.buffer=NOISE;n.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;const q=AC.createGain();q.gain.value=0;n.connect(f);f.connect(q);q.connect(OUT);n.start();DIG={f,q}}
  if(AC.state!=='running'&&on)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type,at,to)=>{if(!AC||opt.mute)return;const t=AC.currentTime+(at||0),o=AC.createOscillator(),q=AC.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.006);q.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(q);q.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(f,d,v,to,q,at)=>{if(!AC||opt.mute)return;const t=AC.currentTime+(at||0),n=AC.createBufferSource(),b=AC.createBiquadFilter(),k=AC.createGain();n.buffer=NOISE;b.type='bandpass';b.Q.value=q||1;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(v,t+d*.12);k.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(b);b.connect(k);k.connect(OUT);n.start(t,Math.random());n.stop(t+d+.03)};
const pluck=(n,v,d,at)=>{const f=hz(n);tone(f*2,d||.4,v,'triangle',at);tone(f*4,(d||.4)*.4,v*.35,'sine',at)};
const SND={
 crunch(v=1){const f=420+Math.random()*500;puff(f,.09,.3*v,f*.5,1.1);puff(1900+Math.random()*900,.04,.09*v,900,1.2,.012);tone(95+Math.random()*30,.07,.14*v,'sine',0,60)},
 coin(){const t=performance.now();coinN=t-lastCoin<900?Math.min(coinN+1,10):0;lastCoin=t;pluck(MAJ[coinN]+12,.09,.22)},
 gem(){[12,16,19,24,28].forEach((n,i)=>pluck(n,.14,.5,i*.055))},
 tink(k){if(k==='root'){tone(190,.12,.16,'triangle',0,240)}else if(k==='crystal'){tone(hz(31),.9,.1,'sine');tone(hz(38),.6,.05,'sine',.02)}else{tone(1180,.16,.1,'sine');tone(2480,.08,.05,'sine')}},
 hit(k){k==='root'?tone(150,.18,.14,'sawtooth',0,110):tone(820,.12,.12,'square',0,700)},
 twang(k){if(k==='root'){for(let i=0;i<5;i++)tone(170-i*4,.16,.17,'sawtooth',i*.07,150-i*6)}else{for(const m of[1,1.51,2.7])tone(560*m,.7,.12,'triangle')}},
 clear(){pluck(7,.12,.2);pluck(12,.14,.3,.07)},
 open(){puff(500,.35,.3,2400,.8);[0,4,7,12,16,19].forEach((n,i)=>pluck(n,.13,.7,.05+i*.05))},
 made(){[12,16,19].forEach((n,i)=>pluck(n,.12,.5,i*.07))},
 home(){[7,11,14,19].forEach((n,i)=>pluck(n,.13,.5,i*.1));tone(hz(31),.8,.06,'sine',.42)},
 pair(){[0,7,4,12,7,16,12,19].forEach((n,i)=>pluck(n,.13,.5,i*.075))},
 star(){[0,4,7,12].forEach((n,i)=>{for(const o of[0,12])tone(hz(n+o),1.1,.1,'sawtooth',i*.13)});[16,19,24,28,31].forEach((n,i)=>pluck(n,.14,1.2,.55+i*.07))},
 guest(){tone(hz(19),.7,.12,'sine');tone(hz(15),.9,.12,'sine',.22)},
 call(){tone(hz(28),.5,.08,'sine');tone(hz(28),.5,.07,'sine',.14)},
 tip(b){const n=b?9:3;for(let i=0;i<n;i++)pluck(MAJ[(i*2)%11]+12,.1,.25,i*.05)},
 dump(){puff(900,.4,.3,250,.7);tone(120,.2,.18,'sine',.22,70)},flat(){puff(500,.3,.26,150,.7)},
 huh(){tone(230,.16,.18,'triangle',0,260);tone(280,.26,.18,'triangle',.17,390)},
 aha(){tone(300,.1,.18,'sawtooth',0,320);tone(400,.3,.16,'sawtooth',.12,520)},
 phew(){tone(420,.4,.09,'sine',0,250)},
 spade(){puff(300,.2,.3,1400,1);},found(){tone(140,.35,.32,'sine',0,48);puff(260,.9,.45,80,.6);for(let i=0;i<5;i++)puff(700-i*90,.12,.18,200,1,.12+i*.09)},
 ring(){for(let i=0;i<2;i++)for(const[m,v]of[[1,.14],[2.01,.08],[3.02,.04]])tone(hz(24-i*4)*m,1.1,v,'sine',i*.32)},
 no(){tone(170,.12,.12,'square',0,140)},tap(){pluck(12,.07,.12)},buy(){[0,7,12,19].forEach((n,i)=>pluck(n,.14,.35,i*.06))},
 woof(){for(let i=0;i<2;i++){tone(260,.13,.22,'sawtooth',i*.24,150);puff(700,.12,.2,400,1,i*.24)}},
 bonk(){tone(310,.3,.26,'triangle',0,120);tone(900,.2,.08,'sine',.02,600)},poke(){puff(250,.16,.36,120,.8);tone(90,.18,.3,'sine',0,50)},
 step(v){tone(74,.13,.4*v,'sine',0,42);puff(240,.09,.2*v,120,.8)},
 prize(){[7,7,7,12,16,14,16,19].forEach((n,i)=>pluck(n,.15,.35,[0,.1,.2,.3,.55,.7,.85,1][i]))},
 close(){[12,9,7,4,0].forEach((n,i)=>pluck(n,.11,.9,i*.16))},
 clonk(){for(const m of[1,1.4,2.2])tone(300*m,.3,.15,'square')},find(){[4,7,11,16].forEach((n,i)=>tone(hz(n+12),.9,.07,'sine',i*.12))},
 rise(q){puff(200+q*500,.12,.2,120,.8);tone(70+q*70,.12,.16,'triangle')}
};
/* the band: bass, a chord on the off beat, and a little tune. It grows with the hotel and hushes when somebody is above */
const CH=[[0,4,7,9],[9,12,16,19],[2,5,9,12],[7,11,14,17],[0,4,7,9],[5,9,12,14],[2,6,9,12],[7,11,14,17]],TUNE=[16,-1,19,-1,21,19,16,-1,14,-1,12,14,-1,9,-1,-1,14,-1,17,-1,21,17,14,-1,11,-1,14,19,-1,17,-1,-1,16,-1,19,-1,24,21,19,-1,17,-1,21,19,17,14,-1,-1,18,-1,21,18,14,-1,12,-1,11,14,17,-1,19,-1,-1,-1];
const band=dt=>{if(!AC||opt.mute||AC.state!=='running')return;const t=AC.currentTime,d=S.dig,digging=d&&d.t>.16&&!still&&S.phase==='eve'&&!S.pick;
 DIG.q.gain.setTargetAtTime(digging?.05+.05*Math.random():0,t,.04);DIG.f.frequency.setTargetAtTime(500+Math.random()*600,t,.03);
 let a=0;if(S.phase==='eve')for(const w of S.w)if(w.st!=='off'&&w.st!=='home'&&w.k!=='judge')a=Math.max(a,w.att*1.6,w.st==='kneel'?1:0,Math.abs(w.x-colOf(S.mole.i)-.5)<.8?.35:0);if(S.act&&mask(S)>.5)a=0;
 const v=still?.35:Math.max(0,1-a),fast=S.act&&mask(S)>.5?.13:.165;if(nextBeat<t-.5)nextBeat=t+.05;
 while(nextBeat<t+.12){const b=beat%64,c=CH[b>>3],s=b&7,at=nextBeat-t,L=S.stars;if(v>.05){if(s===0||s===4)tone(hz(c[s?2:0]-12)*1,.26,.13*v,'triangle',at);if(s===2||s===6)for(let i=0;i<3;i++)tone(hz(c[i]+12),.09,.022*v,'triangle',at);if(L>=2&&s%2===0)puff(6500,.03,.02*v,5000,1,at);
   const n=TUNE[b];if(n>=0&&(S.phase!=='eve'||L>=1||b<32)&&(beat>>6)%3!==2)pluck(n,.034*v,.24,at)}
  else if(s===0||s===4)tone(1900,.025,.03,'square',at);nextBeat+=fast*(s%2?.86:1.14);beat++}};

/* ---------- the picture. Everything is measured in units: the garden is 390 wide */
const VW=390,CP=130,RP=99,TOP=16;
let W=0,H=0,k=1,ox=0,VH=844,T0=0,B0=0,GY=190,BY=700,BASE=760,dpr=1,cv,ctx,quality=1,amb=0,cam=0,camTo=0,camHold=0,shake=0;
/* a wide window: the garden, the sky and the earth go on to both edges. XL and XR are those edges, FW all of it. On a phone they are 0, VW and VW */
let XL=0,XR=VW,FW=VW;
const cellX=i=>CP/2+colOf(i)*CP,cellY=i=>TOP+RH+rowOf(i)*RP; /* floor of the room, from the grass line down */
const sy=y=>GY+y-cam;
const camMax=()=>Math.max(0,TOP+ROW*RP-(BASE-GY)+64+(S&&S.pick?150:0));
const clampCam=v=>Math.max(0,Math.min(camMax(),v));
const look=(i,hard)=>{const y=cellY(i)-RH/2,room=(S&&S.pick?PICKY():BY)-GY,lo=cam+RH*.62,hi=cam+room-RH*.62-(S&&S.pick?0:62);if(hard||y<lo||y>hi)camTo=clampCam(y-room*.45)};
const BAKED=new Map();
const bake=(key,w,h,f)=>{let c=BAKED.get(key);if(!c){const R=k*dpr;c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*R));c.height=Math.max(1,Math.ceil(h*R));const old=g;g=c.getContext('2d');g.scale(R,R);g.lineJoin='round';f();g=old;c.uw=c.width/R;c.uh=c.height/R;BAKED.set(key,c)}return c};
const put=(c,x,y,w,h)=>g.drawImage(c,x,y,w||c.uw,h||c.uh);
const roomPic=kd=>bake('room-'+kd,122,86,()=>{g.translate(61,84);g.save();g.clip(P(SHAPE));ROOMS[kd]();g.restore();S_(GOLD,2.4,SHAPE);S_(INK,.8,'M-55.6,-2L-55.6,-63.6L-48.6,-63.6L-48.6,-72.6L-39.6,-72.6L-39.6,-79.6L39.6,-79.6L39.6,-72.6L48.6,-72.6L48.6,-63.6L55.6,-63.6L55.6,-2')});
const SOIL=[['#3a2b1c','fan','rgba(217,176,79,.13)'],['#2f2a1c','wave','rgba(217,176,79,.13)'],['#22343a','chev','rgba(160,205,210,.13)'],['#33271f','brick','rgba(217,176,79,.1)'],['#2b2a26','dia','rgba(244,234,210,.09)'],['#12303a','wave','rgba(120,210,215,.14)'],['#14141f','star','rgba(200,210,255,.26)']];
const soil=L=>bake('soil'+L,FW,RP*2+1,()=>{const s=SOIL[L];B_(s[0],0,0,FW,RP*2+1);PAT[s[1]](s[2],FW,RP*2,s[1]==='star'?34:26);const n=Math.ceil(-XL/VW);for(let j=-n;j<=n;j++){g.save();g.translate(-XL+j*VW,0);strew(L,j);g.restore()}});
const strew=(L,j)=>{let r=L*977+13+(j+9)%9*3571;const R=()=>(r=(r*16807+7)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const x=R()*VW,y=R()*RP*2,z=1+R()*3.4;E_(R()<.5?'rgba(0,0,0,.28)':'rgba(255,240,200,.09)',x,y,z*1.4,z)}
 if(L===1)for(let i=0;i<9;i++){const x=R()*VW,y=R()*RP*1.6;S_('#5b452a',2+R()*3,`M${x},${y}q${R()*30-15},18 ${R()*50-25},${30+R()*30}`)}
 if(L===3){for(const x of[131,261]){}B_('#7a5a2a',0,RP-10,VW,9);B_('#c9973c',0,RP-10,VW,2.4);for(let x=20;x<VW;x+=65)RR('#8f6a2c',x,RP-13,9,15,2)}
 if(L===4)for(let i=0;i<7;i++)AT(R()*VW,R()*RP*2,()=>{O_('rgba(233,220,192,.28)',2,0,0,7+R()*5);O_('rgba(233,220,192,.28)',1.4,0,0,4)});
 if(L===6)for(let i=0;i<8;i++)AT(R()*VW,R()*RP*2,()=>F('rgba(150,170,255,.3)','M-4,8L-6,-2L0,-12L6,-2L4,8Z'),1,R()-.5)};
/* earth that has been taken out: 48 clods, nearest to where the mole came in first */
const ORD=new Map(),order=(i,from)=>{const key=i+'/'+from;let o=ORD.get(key);if(!o){let r=i*131+from*17+3;const R=()=>(r=(r*16807+7)%2147483647)/2147483647;const ex=from===1?-60:from===2?60:0,ey=from===3?-84:from===4?4:-40;o=[];for(let y=0;y<6;y++)for(let x=0;x<8;x++){const X=-51+x*14.6+R()*5-2.5,Y=-75+y*14+R()*4-2;o.push([X,Y,Math.hypot(X-ex,(Y-ey)*1.1)+R()*15,9.5+R()*2.6])}o.sort((a,b)=>a[2]-b[2]);ORD.set(key,o)}return o};
const FROM={},fromOf=i=>{if(FROM[i])return FROM[i];if(i===1)return 3;const r=j=>S.cells[j]&&S.cells[j].s==='r';if(colOf(i)>0&&r(i-1))return 1;if(colOf(i)<2&&r(i+1))return 2;if(r(i-COL))return 3;return 4};
const face=i=>{const o=order(i,fromOf(i)),c=S.cells[i],n=Math.min(47,Math.floor(c.n/c.N*48));return o[n]};
const THINGS={root(a){S_('#8a6236',6,'M-20,-9Q-6,-2 0,-1Q9,2 20,11');S_('#b98a50',2,'M-19,-11Q-6,-4 0,-3Q9,0 20,8');S_('#8a6236',3,'M-3,-2Q-3,8 -10,14M7,2Q12,-6 11,-14')},stone(){F('#8d9a94','M-13,7L-15,-3L-6,-12L7,-11L15,-1L11,9Z');F('#b9c4bf','M-15,-3L-6,-12L7,-11L-1,-4Z');S_(INK,1.2,'M-13,7L-15,-3L-6,-12L7,-11L15,-1L11,9Z')},bone(){LN('#efe4c6',5,-10,4,10,-4);for(const[x,y]of[[-12,1],[-10,8],[12,-1],[10,-8]])E_('#efe4c6',x,y,4)},crystal(){F('#9fb4ff','M-8,11L-11,-2L-2,-15L4,-3L3,11Z');F('#dfe6ff','M3,11L4,-3L10,-10L14,2L11,11Z');S_('#fff',1,'M-2,-15L-3,11M10,-10L8,11')}};
const parts=[],pops=[];let trail=null;
const carve=(i,c)=>{const n=Math.floor(c.n/c.N*48+.001),o=order(i,fromOf(i)),x=cellX(i),y=sy(cellY(i)),L=lay(i);if(n>0){for(let p=0;p<2;p++){g.fillStyle=p?'#0e0a07':'rgba(217,176,79,.55)';g.beginPath();for(let j=0;j<n;j++){const q=o[j],r=q[3]+(p?0:2);g.moveTo(x+q[0]+r,y+q[1]);g.arc(x+q[0],y+q[1],r,0,TAU)}g.fill()}if(L===5&&n>4){g.save();g.globalAlpha=.4;B_('#3a97a0',x-50,y-8-Math.sin(amb*2)*1.5,100*n/48,8);g.restore()}}
 for(const t of c.tr){if(t.d)continue;const q=o[Math.min(47,Math.floor(t.a*48))],on=c.n/c.N>=t.a-1e-9,z=on?1.12+Math.sin(amb*7)*.07:.8;g.save();if(!on)g.globalAlpha=.5;else{glow(x+q[0],y+q[1],30,'255,226,150',.55+Math.sin(amb*7)*.15)}AT(x+q[0],y+q[1],()=>THINGS[t.k](),z);if(on)for(let j=0;j<t.n;j++)E_(PALE,x+q[0]-(t.n-1)*4.5+j*9,y+q[1]+20,2.8);g.restore()}
 if(c.f&&c.n/c.N>.35){const q=o[44];g.save();g.globalAlpha=.6+Math.sin(amb*4)*.3;star5(x+q[0],y+q[1],7,PALE);g.restore()}};
const FAN=new Map(); /* rooms that are opening just now: cell -> seconds */
const bubble=(x,y,w,h,f)=>{g.save();g.translate(x,y);RR(CREAM,-w/2,-h,w,h,6);F(CREAM,'M-4,-1L4,-1L0,6Z');RL(GOLD,1.2,-w/2,-h,w,h,6);f();g.restore()};
const wish=(G,x,y,z=1)=>{const w=G.by?72:42;AT(x,y,()=>bubble(0,0,w,31,()=>{put(roomPic(G.k),G.by?-34:-18,-28,36,25.4);if(G.by){put(roomPic(G.by),6,-23,26,18.4);deco('+',2,-10,10,INK,'c',1.6)}}),z)};
const drawCell=i=>{const c=S.cells[i],x=cellX(i),y=sy(cellY(i));if(y<GY-6||y-RH>VH)return;
 if(c.s==='x'){AT(x,y,()=>{F('#59645f','M-50,0L-57,-30L-40,-66L-4,-78L38,-70L56,-34L48,0Z');F('#76837d','M-57,-30L-40,-66L-4,-78L-14,-46Z');F('#4a5450','M56,-34L48,0L8,0L20,-30Z');S_(INK,2,'M-24,-34q5,4 10,0M8,-34q5,4 10,0M-8,-20q6,3 12,0');const z=(amb*.4)%1;g.globalAlpha=.7*(1-z);deco('z',24+z*8,-58-z*16,8+z*4,CREAM)});return}
 const dig=canDig(S,i);
 if(c.s==='e'||c.s==='f'){if(c.s==='f'){g.save();g.globalAlpha=.22;put(roomPic(c.k),x-61,y-84);g.globalAlpha=1;for(let j=0;j<9;j++)E_(j%2?'#6d4527':'#4d321c',x-46+(j*29)%96,y-10-(j*37)%62,9,6);S_(GOLD,1.2,SHAPE_AT(x,y));g.restore();AT(x+20,y-6,()=>{RR(ROSE,-9,-12,18,12,2);S_(GOLD,1.4,'M-4,-12q4,-6 8,0')})}
  if(dig){const a=.5+.5*Math.sin(amb*2.6+i);g.save();g.globalAlpha=(first()?.5:.22)+a*(first()?.5:.3);g.setLineDash([5,5]);AT(x,y,()=>S_(PALE,first()?2.6:1.5,SHAPE));g.setLineDash([]);if(!c.n){g.globalAlpha*=.8;AT(x,y-40,()=>{for(let j=-1;j<2;j++)S_(PALE,2.6,`M${j*8+3},-10Q${j*8-1},0 ${j*8-4},10`)})}g.restore()}
  if(dig&&i===keyAt){g.save();g.globalAlpha=.75+.25*Math.sin(amb*5);AT(x,y,()=>{S_(INK,7,SHAPE);S_(PALE,4,SHAPE)});g.restore()}
  if(c.box&&!dig){g.save();g.globalAlpha=.5+.3*Math.sin(amb*1.6);AT(x,y-30,()=>{RR(GOLD,-16,-12,32,24,3);RR(DEEP,-13,-9,26,18,2);deco('?',0,5,12,PALE,'c')});g.restore()}
  carve(i,c);return}
 /* an open room */
 const t=FAN.get(i);if(!c.k){AT(x,y,()=>{F('#0e0a07',SHAPE);S_(PALE,2.6+Math.sin(amb*6)*.8,SHAPE);fan(0,-4,38,12,'rgba(248,220,142,.5)',1.4);deco('?',0,-22,24,PALE,'c')});return}
 const shk=trouble(S,i),jx=shk==='shake'&&!calm()?Math.sin(amb*42)*.8:0;
 if(t!=null){const z=1-Math.pow(1-Math.min(1,t/.55),3);AT(x,y,()=>{F('#0e0a07',SHAPE);g.save();g.beginPath();g.moveTo(0,0);g.arc(0,0,112,Math.PI*(1.5-z*.5),Math.PI*(1.5+z*.5));g.closePath();g.clip();put(roomPic(c.k),-61,-84);g.restore();g.save();g.globalAlpha=1-z*.9;fan(0,0,40+z*70,14,PALE,2.4);g.restore()})}else put(roomPic(c.k),x-61+jx,y-84);
 if(shk==='drip')for(let j=0;j<3;j++){const z=(amb*.8+j*.37)%1;E_('#79c7d6',x-30+j*28,y-76+z*70,1.8,2.8)}
 if(shk==='shake'){for(const s of[-1,1])S_(ROSE,1.8,`M${x+s*50},${y-54}l${s*3},4l${-s*3},4l${s*3},4l${-s*3},4`)}};
const SHAPE_AT=(x,y)=>`M${x-58},${y}L${x-58},${y-66}M${x+58},${y}L${x+58},${y-66}M${x-42},${y-82}L${x+42},${y-82}`;
const doors=()=>{for(let i=0;i<CELLS;i++){if(!isRoom(S.cells[i]))continue;const x=cellX(i),y=sy(cellY(i));if(y<GY||y-RH>VH)continue;if(colOf(i)<2&&isRoom(S.cells[i+1])){const X=x+CP/2;F(INK,`M${X-11},${y}L${X-11},${y-26}A11,11 0 0 1 ${X+11},${y-26}L${X+11},${y}Z`);S_(GOLD,1.8,`M${X-11},${y}L${X-11},${y-26}A11,11 0 0 1 ${X+11},${y-26}L${X+11},${y}`);B_('#6d4a22',X-11,y-5,22,5);fan(X,y-26,9,4,'rgba(217,176,79,.8)',.8)}
 if(isRoom(S.cells[i+COL])){B_(INK,x+37,y-3,13,RP-RH+5);LN(GOLD,1.8,x+38,y-4,x+38,y+RP-RH+2);LN(GOLD,1.8,x+49,y-4,x+49,y+RP-RH+2);for(let j=0;j<4;j++)LN(PALE,1.4,x+38,y+j*5,x+49,y+j*5)}}};
/* where everybody stands. Kept here, not in the rules: it is only for the eye */
const SPOT={};
const people=dt=>{const line=S.wait.filter(w=>true);S.met.forEach(gi=>{const home=S.home[gi],w=S.wait.indexOf(gi);if(home==null&&w<0)return;const id=GUEST[gi].id;let q=SPOT[gi];const ti=home!=null?home:1,tx=home!=null?cellX(home)+Math.sin(amb*.23+gi*2.1)*24:CP*1.5-36+w*36,ty=cellY(ti);
  if(!q)q=SPOT[gi]={x:S.t<1||still?tx:CP*1.5-70,y:S.t<1||still?ty:cellY(1),d:1,mv:0};
  const dx=tx-q.x,dy=ty-q.y;q.mv=0;if(Math.abs(dy)>.5){/* go by the nearest ladder, then along */q.y+=Math.sign(dy)*Math.min(Math.abs(dy),dt*150);q.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*60);q.mv=1}else if(Math.abs(dx)>.6){const v=Math.abs(dx)>40?90:16;q.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*v);if(Math.abs(dx)>2)q.d=Math.sign(dx);q.mv=1}});
 for(const gi in SPOT){const q=SPOT[gi],y=sy(q.y);if(!S.met.includes(+gi)){delete SPOT[gi];continue}if(y<GY||y-50>VH)continue;const waitN=S.wait.indexOf(+gi);AT(q.x,y-2+(q.mv?-Math.abs(Math.sin(amb*8+ +gi))*1.6:0),()=>FOLK[GUEST[gi].id](amb*(q.mv?9:2)+ +gi),[(q.d||1)*(waitN>=0?.86:1),waitN>=0?.86:1])}
 if(S.phase==='eve')for(const gi of S.wait){const q=SPOT[gi];if(q){const y=sy(q.y);if(y-40>GY)wish(GUEST[gi],q.x,y-40,.74)}}
 for(const v of S.serve){const gi=S.cells[v.i].g,q=SPOT[gi];if(!q)continue;const y=sy(cellY(v.i));if(y<GY+30)continue;const b=Math.abs(Math.sin(amb*4))*4;bubble(q.x,y-44-b,30,28,()=>AT(0,-13,TOOLA.bell,.86))}};
const MO={x:CP*1.5,y:TOP+20,d:1};
const moleNow=dt=>{const m=S.mole,c=S.cells[m.i],i=m.i;let x,y,pose='idle';if(S.phase==='rise'){x=CP*1.5;y=cellY(1)-RH*.2-S.rise*70;pose=S.dig?'dig':'idle'}else if(c.s==='r'){x=cellX(i)-6;y=cellY(i)-2}else if(i===1&&!c.n){x=cellX(1);y=TOP+34}else{const q=face(i),fr=fromOf(i),o=order(i,fr),n=c.n/c.N;const e=fr===1?[-46,-2]:fr===2?[46,-2]:fr===3?[0,-46]:[0,-2],z=Math.min(1,n*1.5);x=cellX(i)+e[0]*(1-z)+q[0]*.62*z;y=cellY(i)+Math.min(-2,(e[1])*(1-z)+(q[1]+22)*.8*z);if(q)MO.d=q[0]+cellX(i)>=x?1:-1}
 const d=Math.hypot(x-MO.x,y-MO.y),v=Math.min(1,dt*(d>40?16:11));if(d>6&&Math.abs(x-MO.x)>4&&!S.dig)MO.d=Math.sign(x-MO.x);MO.x+=(x-MO.x)*v;MO.y+=(y-MO.y)*v;
 if(S.dig&&S.mole.mv<=0)pose='dig';else if(d>8)pose='run';else if(danger()>.3)pose='hush';
 const Y=sy(MO.y);if(Y>GY-30&&S.phase!=='end')AT(MO.x,Y+(S.mole.stun>0?0:0),()=>mole(amb*(pose==='dig'?9:pose==='run'?9:2.4),S.mole.stun>0?'idle':pose,{sq:S.mole.stun>0,sc:1}),[MO.d,1]);
 if(S.mole.stun>0)for(let j=0;j<3;j++)star5(MO.x+Math.cos(amb*6+j*2.1)*15,Y-40+Math.sin(amb*6+j*2.1)*4,4,PALE);
 if(S.dig&&S.dig.gum>.35){const y2=Y-46;deco('squelch',MO.x,y2,8+S.dig.gum*3,'#9fd0d8','c')}};
const danger=()=>{let a=0;if(S.phase==='eve')for(const w of S.w)if(!['off','nap','home'].includes(w.st)&&w.k!=='judge'){const p=Math.max(0,1-Math.abs(w.x-colOf(S.mole.i)-.5)/1.2);a=Math.max(a,w.att,p*.7)}return a*(1-mask(S))};
/* ---- above the grass */
const mixN=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
const gx=x=>x*CP;
const scenery=LH=>bake('hedge'+Math.round(LH),FW,LH+42,()=>{const n=Math.ceil(-XL/VW);for(let j=-n;j<=n;j++){g.save();g.translate(-XL+j*VW,0);hedge(LH);g.restore()}});
const hedge=LH=>{const y=LH+40;F('#2f7a4a',`M0,${y}L0,${y-46}L18,${y-46}L18,${y-54}L46,${y-54}L46,${y-46}L${VW},${y-46}L${VW},${y}Z`);PATclip(0,y-54,VW,54,'rgba(12,44,35,.35)');for(const x of[96,300])AT(x,y,()=>{F('#236440','M-17,-40L0,-84L17,-40Z');F('#236440','M-13,-60L0,-98L13,-60Z');B_('#5a3a20',-2.5,-42,5,42);fan(0,-42,16,5,'rgba(12,44,35,.4)',1)});AT(196,y,()=>{E_('#236440',0,-62,17);B_('#5a3a20',-2,-46,4,46)});for(let x=8;x<VW;x+=26)F('rgba(244,234,210,.9)',`M${x},${y}L${x},${y-15}L${x+3},${y-19}L${x+6},${y-15}L${x+6},${y}Z`);B_('rgba(244,234,210,.9)',0,y-12,VW,2.4)};
const PATclip=(x,y,w,h,c)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalCompositeOperation='source-atop';g.translate(x,y);PAT.fan(c,w,h,14);g.restore()};
const meter=(x,y,w)=>{const a=w.att;if(a<.08)return;const hot=a>.6;g.save();E_('rgba(12,15,13,.85)',x,y,15);O_('rgba(248,220,142,.35)',4,x,y,12.4);g.strokeStyle=hot?ROSE:PALE;g.lineWidth=4;g.beginPath();g.arc(x,y,12.4,-Math.PI/2,-Math.PI/2+TAU*a);g.stroke();deco(hot?'!':'?',x,y+5.4,11,hot?ROSE:PALE,'c',1.3);g.restore()};
const above=()=>{const f=S.phase==='sum'?1:S.phase==='eve'?S.t/EVE:.75,LH=GY-T0-44,q=g.createLinearGradient(0,0,0,GY);q.addColorStop(0,mixN('#8fd0c0','#0b1f2e',Math.min(1,f*1.25)));q.addColorStop(1,mixN('#f7e6b4','#2f5a63',Math.max(0,f*1.3-.3)));g.fillStyle=q;g.fillRect(-ox/k,0,W/k,GY);
 const sx=XL+24+f*(FW-48),sY=T0+44+LH*.5-Math.sin(f*Math.PI)*LH*.42;g.save();g.globalAlpha=.5;fan(VW/2,GY,FW*.62,22,mixN('#f8dc8e','#1b3f4a',f),1.4);g.restore();if(f<.55)E_('#fff3c4',sx,sY,13);else{E_('#f4f0dc',sx,sY,12);E_(mixN('#cfe0c0','#25495a',f),sx+5,sY-3,10)}if(f>.5)for(let i=0;i<14*FW/VW;i++){g.globalAlpha=(f-.5)*1.6*(.5+.5*Math.sin(amb+i));E_('#fff',XL+(i*83)%FW,T0+8+(i*37)%(LH*.7),1.1)}g.globalAlpha=1;
 put(scenery(LH),XL,GY-LH-40);g.fillStyle=`rgba(8,24,34,${f*.42})`;g.fillRect(-ox/k,GY-60,W/k,60);
 const A=S.act;
 if(A&&A.k==='flags')for(let c=0;c<7;c++)AT(28+c*55,GY,()=>{LN('#fff',1.6,0,0,0,-24);F(c%2?ROSE:PALE,'M0,-24L11,-20L0,-16Z')});
 for(let p=0;p<3;p++)AT(gx(PLX[p]),GY,()=>{PLACE[p](S.pl[p]/plMax(),amb*1.6);const r=1-S.pl[p]/plMax();if(S.phase==='eve'&&S.sack>4&&r>.06&&!plBlocked(S,p)){const u=-66-Math.abs(Math.sin(amb*3+p))*5;g.globalAlpha=watched(S,PLX[p])?.25:.95;F(PALE,`M-7,${u}L7,${u}L0,${u+9}Z`);g.globalAlpha=1}},.86);
 const big=S.phase==='rise'||S.phase==='end'?S.rise:0;for(let c=0;c<3;c++)if(S.hill[c]>.05)AT(gx(c+.5),GY+1,()=>hillock(S.hill[c]));
 if(S.poke){const x=gx(S.poke.x),t=S.poke.t;LN('rgba(244,234,210,.8)',2,x,GY,x,GY-8);AT(x,GY-34-Math.max(0,t-.2)*22,()=>{LN('#a86e37',4,0,-60,0,0);F('#cfd6d3','M-9,0L9,0L8,20L0,30L-8,20Z')})}
 if(A&&A.k==='party')g.save(),g.globalAlpha=Math.min(1,A.t*1.2,(ACT.party.d-A.t)*1.2),AT(0,GY,()=>party(amb*2)),g.restore();
 for(const w of S.w){if(w.st==='off')continue;const x=gx(w.x),p=w.x*9;if(w.k==='owner'){const kn=w.st==='kneel',o={att:w.att,still:!['walk','check','home'].includes(w.st),look:Math.sin(amb*1.3)*2};
   if(w.st==='spade'){AT(x,GY,()=>ownerWalk(0,{still:1}),[w.dir||1,1]);const z=Math.max(0,Math.min(1,1.3-w.t));AT(gx(w.sx),GY-60*(1-z*z)+14,()=>{LN('#a86e37',5,0,-70,0,0);F('#cfd6d3','M-12,0L12,0L10,24L0,36L-10,24Z');S_(INK,1.2,'M-12,0L12,0L10,24L0,36L-10,24Z')})}
   else if(kn){const s=w.x>1.7?-1:1;AT(x-s*42,GY,()=>ownerKneel(amb,o),[s,1]);meter(x+s*4,GY-LH+20,w)}
   else{AT(x,GY,()=>ownerWalk(p,o),[w.dir||1,1]);meter(x+(w.dir||1)*-44,GY-LH+22,w);if(w.st==='check')deco('!',x+40*(w.dir||1),GY-LH+34,26,ROSE,'c',1.6)}}
  else if(w.k==='dog'){AT(x,GY,()=>doggy(amb*3+p,{nap:w.st==='nap',sniff:w.att>.15}),[w.dir||1,1]);if(w.st!=='nap')meter(x,GY-56,w);else deco('z',x+18,GY-28-Math.sin(amb*2)*4,9,CREAM)}
  else if(w.k==='expert'){AT(x,GY,()=>expert(p,{listen:w.st==='stand',still:w.st==='stand'}),[w.dir||1,1]);meter(x+30,GY-LH+22,w)}
  else{AT(x,GY,()=>judge(p,{bad:w.bad}));if(w.bad)deco('tut',x,GY-LH+30,12,ROSE,'c');else AT(x-34,GY-LH+24,()=>{F(GOLD,'M-9,-12L9,-12Q8,2 2,4L2,9L7,12L-7,12L-2,9L-2,4Q-8,2 -9,-12Z')})}}
 if(A){const x=gx(A.x);if(A.k==='mower'){g.globalAlpha=A.gone?Math.max(0,1-A.gone/.6):1;AT(x,GY,()=>mower(A.stop?0:amb*8,A),[A.dir,1]);g.globalAlpha=1}if(A.k==='roller')AT(x,GY,()=>roller(A.x*5*A.dir,A),[A.dir,1]);if(A.k==='sprink')AT(VW/2,GY,()=>sprink(A.t*1.3));
  if(A.k==='lamp'){g.save();const q=g.createLinearGradient(0,GY-LH,0,GY);q.addColorStop(0,'rgba(255,246,200,.75)');q.addColorStop(1,'rgba(255,246,200,.3)');g.fillStyle=q;g.beginPath();g.moveTo(-6,GY-LH);g.lineTo(6,GY-LH);g.lineTo(x+36,GY);g.lineTo(x-36,GY);g.fill();g.restore()}}
 if(S.phase==='rise'||S.phase==='end'){if(S.phase==='rise')AT(VW/2-104,GY,()=>ownerKneel(amb,{att:.3+big*.5,hope:big>.45}));AT(VW/2+14,GY+2,()=>{hillock(.2+big*2.3)},[1+big*.25,1])}
 if(XL<0)houses(LH,f);
 /* turf */
 B_('#2f8f3c',-ox/k,GY,W/k,9);B_(LAWN,-ox/k,GY-3,W/k,8);const nz=S.nz,X0=gx(S.nx);g.strokeStyle='#8df070';g.lineWidth=1.5;g.beginPath();for(let x=-ox/k+2;x<VW+ox/k;x+=5){const d=Math.max(0,1-Math.abs(x-X0)/90),j=nz>.04?Math.sin(amb*50+x)*nz*5*d:0;g.moveTo(x,GY-2);g.lineTo(x+j+1,GY-7-(x*7%3)-nz*d*3)}g.stroke()};
/* only on a wide window: he comes out of his house on the left, or from behind the tall hedge on the right */
const houses=(LH,f)=>{const t=GY-LH-60-T0,h=GY-t;g.save();g.beginPath();g.rect(XL,0,FW,GY);g.clip();
 AT(-24,GY,()=>{const w=206;B_('#e9d9b0',-w,-h,w,h);for(let y=0;y<h;y+=15)B_('rgba(140,100,50,.2)',-w,-y-1.4,w,1.4);B_('#143a2e',-9,-h,9,h);B_('#143a2e',-w,-h,9,h);B_(GOLD,-10.6,-h,1.6,h);B_(GOLD,-w+9,-h,1.6,h);
  F('#143a2e','M-84,0L-84,-86A28,28 0 0 1 -28,-86L-28,0Z');S_(GOLD,2.4,'M-84,0L-84,-86A28,28 0 0 1 -28,-86L-28,0');fan(-56,-86,23,8,GOLD,1.4);S_('rgba(217,176,79,.6)',1.4,'M-77,-8L-77,-76L-35,-76L-35,-8Z');E_(GOLD,-40,-42,3.4);B_('#b9a67c',-92,-7,72,7);
  const lit=f>.45?'#ffe39a':'#9fd0c4';for(const x of[-186,-136]){B_('#143a2e',x-3,-96,42,62);B_(lit,x,-93,36,56);for(const q of[12,24])B_('#143a2e',x+q-.8,-93,1.6,56);B_('#143a2e',x,-66,36,1.6);B_('#a5604a',x-5,-34,46,9);for(let i=0;i<4;i++)E_(i%2?ROSE:PALE,x+1+i*11,-37,4)}
  const l=f>.4?Math.min(1,(f-.4)*4):0;if(l)glow(-20,-74,40,'255,226,150',.55*l);RR(l?PALE:'#cdbf99',-24,-82,9,14,2);S_(INK,1.2,'M-24,-82h9v14h-9z')});
 AT(VW+20,GY,()=>{const w=206;F('#236440',`M0,0L0,${-h}L${w},${-h}L${w},0Z`);g.save();g.beginPath();g.rect(0,-h,w,h);g.clip();g.translate(0,-h);PAT.fan('rgba(12,44,35,.45)',w,h,22);g.restore();B_('#2f7a4a',0,-h,7,h);B_('#1b5236',w-7,-h,7,h);
  F('#12382a','M66,0L66,-78A37,37 0 0 1 140,-78L140,0Z');S_('#2f7a4a',5,'M66,0L66,-78A37,37 0 0 1 140,-78L140,0');for(let i=0;i<5;i++)B_('rgba(244,234,210,.92)',72+i*13.4,-46+Math.abs(i-2)*3,6,46);B_('rgba(244,234,210,.92)',68,-34,70,3);B_('rgba(244,234,210,.92)',68,-12,70,3);for(let i=0;i<14;i++){const x=16+(i*67)%180;if(x<58||x>148)E_(i%3?'#fff':ROSE,x,-14-(i*41)%100,3)}});
 g.fillStyle=`rgba(8,24,34,${f*.42})`;g.fillRect(-230,0,206,GY);g.fillRect(VW+20,0,206,GY);g.restore()};
const rings=()=>{if(S.phase!=='eve'||S.nz<.08||mask(S,S.mole.i)>.5)return;const x=MO.x,y0=sy(MO.y)-24;for(let j=0;j<4;j++){const z=(amb*1.6+j/4)%1,y=y0+(GY+6-y0)*z;if(y0<GY+20)break;g.globalAlpha=Math.min(.75,S.nz*.9)*(1-z*.55);g.strokeStyle=PALE;g.lineWidth=2;g.beginPath();g.arc(x,y+16,16+z*20,Math.PI*1.22,Math.PI*1.78);g.stroke()}g.globalAlpha=1};
const lockBand=()=>{const n=S.stars;if(n>=7)return;const L=n<6?n+1:6,y=n<6?sy(TOP+L*2*RP-8):sy(TOP+13*RP-8),x0=0;if(y>VH||y<GY)return;const h=homes(S),need=NEED[n];B_('rgba(5,8,7,.5)',-ox/k,y+8,W/k,VH-y);B_(INK,XL,y-10,FW,21);B_(GOLD,XL,y-11,FW,1.6);B_(GOLD,XL,y+10,FW,1.6);const w=need-(n?NEED[n-1]:0),have=Math.max(0,h-(n?NEED[n-1]:0));
 deco(n<6?LAYER[L]:'The bottom of all',12,y+5,fitD(n<6?LAYER[L]:'The bottom of all',10,150),PALE);star5(VW-20,y,8,GOLD);for(let i=0;i<w;i++){const x=VW-46-(w-1-i)*22,on=i<have;AT(x,y+7,()=>{F(on?PALE:'rgba(244,234,210,.28)','M-6,0Q-7,-8 0,-8Q7,-8 6,0Z');E_(on?PALE:'rgba(244,234,210,.28)',0,-10.6,3.6)},.86)}};
/* ---- the frame round it */
const HAND={press(p){const d=p<.3?-10*(1-p/.3):p>.8?-10*(p-.8)/.2:0;return[0,d]}};
const hand=(x,y,kind)=>{const p=(amb*(kind==='hold'?.45:1.1))%1;let dy=0,ring=0;if(kind==='tap'){dy=p<.3?-12*(1-p/.3):p<.45?0:-12*Math.min(1,(p-.45)/.3);ring=p>.3&&p<.7?(p-.3)/.4:0}else if(kind==='hold'){dy=p<.12?-14*(1-p/.12):p>.86?-14*(p-.86)/.14:0;ring=p>.12&&p<.86?.35+.3*Math.sin((p-.12)*30):0}else{/* an open palm: stop */const z=1+Math.sin(p*TAU)*.07;AT(x,y+20,()=>{const d='M-13,10L-15,-10Q-15,-14 -12,-14Q-9,-14 -9,-10L-8,-2L-8,-20Q-8,-24 -5,-24Q-2,-24 -2,-20L-1,-3L0,-23Q0,-27 3,-27Q6,-27 6,-23L6,-3L8,-19Q8,-22 11,-22Q14,-22 14,-18L13,4L18,-3Q21,-6 23,-4Q25,-2 23,1L13,17Q9,22 1,22Q-10,22 -13,10Z';F('#fff',d);S_(INK,2.2,d);B_(GREEN,-9,22,20,12);B_(GOLD,-9,22,20,2)},1.25*z);return}
 g.save();if(ring){g.globalAlpha=1-ring*.6;O_('#fff',3,x,y,10+ring*22);g.globalAlpha=1}g.translate(x,y+dy);F('#fff','M-5,3Q-5,-3 0,-3Q5,-3 5,3L5,20L9,17Q15,15 18,20L20,34Q18,48 6,50L-2,50Q-12,46 -15,32Q-16,24 -11,24L-5,30Z');S_(INK,2.2,'M-5,3Q-5,-3 0,-3Q5,-3 5,3L5,20L9,17Q15,15 18,20L20,34Q18,48 6,50L-2,50Q-12,46 -15,32Q-16,24 -11,24L-5,30Z');B_(GREEN,-8,48,20,12);B_(GOLD,-8,48,20,2);g.restore()};
const chip=(x,y,r,f,hot)=>{E_(INK,x,y,r);O_(hot?PALE:GOLD,hot?3:2,x,y,r-2);O_('rgba(217,176,79,.4)',1,x,y,r-6);f&&AT(x,y,f)};
const BAR=()=>({sack:[42,BY+30],bell:[VW-42,BY+30],up:[VW/2-27,BY+30],down:[VW/2+27,BY+30]});
let shown=0;
const hud=dt=>{const y=T0+24;shown+=(S.coins-shown)*Math.min(1,dt*9);if(Math.abs(S.coins-shown)<.6)shown=S.coins;const s=String(Math.round(shown));RR('rgba(8,20,17,.72)',XL+6,y-17,50+wide(s,15),34,17);button(XL+24,y,11);deco(s,XL+42,y+7.4,15,CREAM,'l',1.15);
 const sx=VW/2-3*19+6;RR('rgba(8,20,17,.72)',sx-15,y-13,7*19+11,26,13);for(let i=0;i<7;i++)star5(sx+i*19,y+.6,8,i<S.stars?GOLD:null,i<S.stars?null:'rgba(248,220,142,.7)');
 AT(XR-26,y,()=>{E_('rgba(8,20,17,.72)',0,0,17);F(CREAM,'M-9,-3L-5,-3L0,-8L0,8L-5,3L-9,3Z');if(opt.mute)S_(ROSE,2.4,'M3,-4L10,4M10,-4L3,4');else S_(CREAM,1.8,'M3,-4Q6,0 3,4M6,-7Q11,0 6,7')})};
const bar=()=>{if(S.phase!=='eve'||S.pick||panel)return;const q=g.createLinearGradient(0,BY-20,0,BY+60);q.addColorStop(0,'rgba(5,10,8,0)');q.addColorStop(.5,'rgba(5,10,8,.8)');q.addColorStop(1,'rgba(5,10,8,.92)');g.fillStyle=q;g.fillRect(-ox/k,BY-20,W/k,VH-BY+20);const b=BAR(),f=S.sack/sackMax(S),ok=bestPlace(S)>=0;
 if(cellsOpen()>0){const full=f>.97;chip(b.sack[0]+(full?Math.sin(amb*20)*1.2:0),b.sack[1],30,()=>{g.save();g.beginPath();g.arc(0,0,26,0,TAU);g.clip();B_('#7a5130',-28,26-f*52,56,60);if(f>.02)B_('#a8743f',-28,26-f*52,56,2.4);g.restore();AT(0,1,TOOLA.sack,1.15+f*.5);if(f>.4&&ok){const u=-32-Math.abs(Math.sin(amb*3))*5;F(PALE,`M-7,${u}L7,${u}L0,${u-9}Z`)}},f>.6)}
 if(S.e>1||S.t>30){const o=S.w.some(w=>w.k!=='judge'&&w.k!=='expert'&&!['off','home','nap'].includes(w.st));chip(b.bell[0],b.bell[1],30,()=>{g.globalAlpha=S.bell>=1?1:.35;AT(0,0,TOOLA.bell,1.35,S.bell>=1&&o?Math.sin(amb*9)*.14:0);g.globalAlpha=1;if(S.bell<1){g.strokeStyle=PALE;g.lineWidth=4;g.beginPath();g.arc(0,0,26,-Math.PI/2,-Math.PI/2+TAU*S.bell);g.stroke()}},S.bell>=1&&o)}
 if(S.stars>0||cellsOpen()>5){for(const[n,d]of[['up',-1],['down',1]]){const can=d<0?camTo>2:camTo<reach()-2;g.globalAlpha=can?1:.3;chip(b[n][0],b[n][1],24,()=>F(PALE,d<0?'M-9,5L9,5L0,-8Z':'M-9,-5L9,-5L0,8Z'));g.globalAlpha=1}}
 if(queued()){let x=8;const yy=GY+9;for(const gi of S.wait.slice(0,3)){const G=GUEST[gi],w=G2(G)?96:68;RR('rgba(8,20,17,.92)',x,yy,w,29,7);RL(GOLD,1,x,yy,w,29,7);RR('#e6d6ae',x+3,yy+3,25,23,4);g.save();g.beginPath();g.rect(x+1,yy+1,29,27);g.clip();AT(x+15.5,yy+29,()=>FOLK[G.id](1),.66);g.restore();put(roomPic(G.k),x+31,yy+2.5,34,24);if(G.by)put(roomPic(G.by),x+67,yy+6,26,18.3);x+=w+5}}};
const queued=()=>cam>70&&S.wait.length>0,PY=()=>GY+(queued()?56:28); /* small words just under the grass keep clear of the people who wait */
const G2=q=>!!q.by;
const reach=()=>{let r=1;for(let i=0;i<CELLS;i++)if(isRoom(S.cells[i])||canDig(S,i))r=Math.max(r,rowOf(i));return clampCam(cellY(r*COL)+30-(BY-GY))};
const cellsOpen=()=>{let n=0;for(const c of S.cells)if(c.s==='r')n++;return n};
const flying=dt=>{for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>=p.d){parts.splice(i,1);if(p.end)p.end();continue}const z=p.t/p.d;if(p.k==='coin'){const e=z*z*(3-2*z),x=p.x+(XL+24-p.x)*e+Math.sin(z*Math.PI)*p.a,y=p.y+(T0+24-p.y)*e;button(x,y,p.r*(1-z*.25),p.c)}else if(p.k==='ray'){g.globalAlpha=1-z;const r=p.r*(.3+z);LN(p.c,2.4,p.x+Math.cos(p.w)*r,p.y+Math.sin(p.w)*r,p.x+Math.cos(p.w)*(r+p.l*(1-z)),p.y+Math.sin(p.w)*(r+p.l*(1-z)));g.globalAlpha=1}else if(p.k==='arc'){const x=p.x+(p.x1-p.x)*z,y=p.y+(p.y1-p.y)*z-Math.sin(z*Math.PI)*p.h;E_(p.c,x,y,p.r)}else{p.vy+=(p.gr||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=Math.min(1,(1-z)*2);E_(p.c,p.x,p.y,p.r*(1-z*.4));g.globalAlpha=1}}
 let row=0;for(let i=0;i<pops.length;i++){const p=pops[i];if(p.big&&panel)continue;p.t+=dt;if(p.t>p.d){pops.splice(i--,1);continue}const a=Math.min(1,p.t*7,(p.d-p.t)*4),z=.7+.3*Math.min(1,p.t*8)+(p.t<.2?Math.sin(p.t*15)*.08:0);if(p.big){g.globalAlpha=a;banner(p,z);g.globalAlpha=1}else{g.globalAlpha=a;const y=p.y-p.t*22;g.lineJoin='round';deco(p.a,p.x,y,p.s||12,INK,'c',3.6);deco(p.a,p.x,y,p.s||12,p.c||PALE,'c',1.2);g.globalAlpha=1}}};
const medal=(x,y,r)=>{E_('#e6d6ae',x,y,r);g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();fan(x,y+r,r*2,16,'rgba(20,80,63,.22)',1);g.restore();O_(GOLD,2,x,y,r)};
const banner=(p,z)=>{const h=p.pic?84:p.b?58:42,w=VW-28,y=BY-h-16;AT(VW/2,y+h/2,()=>{RR('rgba(8,24,19,.95)',-w/2,-h/2,w,h,4);RL(GOLD,2,-w/2,-h/2,w,h,4);RL('rgba(217,176,79,.45)',1,-w/2+4,-h/2+4,w-8,h-8,2);for(const s of[-1,1])AT(s*(w/2-4),h/2-4,()=>fan(0,0,20,4,'rgba(217,176,79,.6)',1,s>0?Math.PI:Math.PI*1.5,s>0?Math.PI*1.5:TAU));let x=0,al='c';if(p.pic){medal(-w/2+44,0,34);AT(-w/2+44,0,p.pic,1);x=-w/2+86;al='l'}const wd=p.pic?w-100:w-40;deco(p.a,x,p.b?-h/2+(p.pic?26:24):5,fitD(p.a,p.s||15,wd),p.c||PALE,al,1.15);if(p.b)says(p.b,x,-h/2+(p.pic?46:44),14,wd,CREAM,al,17)},z)};
/* a wide window: the earth beside the hotel lies in shade, with the keys written on it */
const edges=()=>{if(XL>-4)return;for(const s of[0,1]){const x0=s?VW+4:-4,x1=s?XR:XL,q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,'rgba(5,8,7,0)');q.addColorStop(1,'rgba(5,8,7,.6)');g.fillStyle=q;g.fillRect(Math.min(x0,x1),GY,Math.abs(x1-x0),VH)}};
const sides=()=>{if(XL>-190||panel||first()||matchMedia('(pointer: coarse)').matches)return;const L=[['Space','hold to dig, let go to hush'],['Arrows','choose a place'],['E','empty the sack'],['B','ring the bell']],x=XL+16,y=BY-34;g.save();g.globalAlpha=.85;L.forEach(([a,b],i)=>{const Y=y+i*25,w=wide(a,8)+14;RR('rgba(8,20,17,.8)',x,Y-13,w,19,4);RL('rgba(217,176,79,.6)',1,x,Y-13,w,19,4);deco(a,x+7,Y+.6,8,PALE);say(b,x+w+8,Y+1.4,12,CREAM)});g.restore()};
const draw=dt=>{g=ctx;g.setTransform(1,0,0,1,0,0);const R=k*dpr;g.setTransform(R,0,0,R,ox*dpr,0);g.lineJoin='round';
 if(shake>0){shake-=dt;if(!calm())g.translate(Math.sin(amb*70)*shake*9,Math.cos(amb*83)*shake*7)}
 above();g.save();g.beginPath();g.rect(-ox/k,GY+6,W/k,VH);g.clip();for(let L=0;L<7;L++){const y=sy(TOP+L*2*RP-(L?8:16));if(y>VH||y+RP*2<GY-20)continue;put(soil(L),XL,y,FW,RP*2+(L?1:9))}const yb=sy(TOP+ROW*RP-9);if(yb<VH)B_('#07070c',XL,yb,FW,VH-yb);
 if(first()){const x=CP*1.5,y=sy(TOP);E_('#0e0a07',x,y+16,24,22)}
 edges();for(let i=0;i<CELLS;i++)drawCell(i);doors();if(S.stars>=3){const y=sy(TOP+7*RP-9);if(S.glug&&y>GY&&y<VH){for(let i=0;i<4;i++){const x=XL+((amb*90+i*100)%FW);E_('#dff3f5',x,y+4,5,3)}deco('glug',60+(Math.floor(S.t/7)*97)%250,y-6-Math.abs(Math.sin(amb*6))*3,10,PALE,'c')}}
 lockBand();rings();people(dt);moleNow(dt);g.restore();
 if(S.poke&&S.poke.t<.3){}
 bar();if(S.phase!=='sum')tip();hud(dt);drawPanel();flying(dt);hints();sides()};

/* ---------- state */
const KEY='lawn-must-not-know-1';let S,opt={mute:false},panel=null,book=0,page=0,btns=[],info=null,still=false,on=true,raf=0,prev=0,acc=0,speed=1,lastSave=0,toolSay='',sumT=0,idle=0,stepT=0,down=null,keyAt=-1,wantHush=0,pickT=0,riseN=0,frames=0,slow=0;
const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;let reduced=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',e=>reduced=e.matches);
const calm=()=>reduced,first=()=>S.cells[1].s!=='r',PICKY=()=>BASE-206;
const load=()=>{let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(o&&o.opt&&typeof o.opt==='object')opt.mute=!!o.opt.mute;const s=o&&o.v===1?mend(o.S):null;return s};
const save=()=>{try{const d=S.dig;S.dig=null;const t=JSON.stringify({v:1,opt,S:{...S,ev:[]}});S.dig=d;localStorage.setItem(KEY,t)}catch(e){}lastSave=0};
const live=t=>{document.getElementById('live').textContent=t};
/* ---------- small things that fly about */
const bit=(x,y,o)=>{if(parts.length<220)parts.push({k:'bit',x,y,t:0,d:.5,r:3,c:CREAM,vx:0,vy:0,...o})};
const clods=(x,y,n,pow,c)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU;bit(x,y,{vx:Math.cos(a)*pow*Math.random(),vy:Math.sin(a)*pow*Math.random()-pow*.5,gr:500,r:1.5+Math.random()*3.2,d:.3+Math.random()*.4,c:c||['#6d4527','#8a5c36','#4d321c'][i%3]})}};
const coins=(x,y,n,gem)=>{const m=Math.min(n,14);for(let i=0;i<m;i++)parts.push({k:'coin',x:x+(Math.random()-.5)*24,y:y+(Math.random()-.5)*16,t:-i*.045,d:.6+Math.random()*.2,r:gem?9:7,a:(Math.random()-.5)*90,c:gem&&i%2?PALE:GOLD})};
/* small words: never over the edge, sums in one place add up, and two never lie on each other */
const pop=(a,x,y,o={})=>{const s=o.s||12;if(o.n){const q=pops.find(q=>q.n&&!q.big&&q.t<.8&&Math.abs(q.x0-x)<70&&Math.abs(q.y-y)<70);if(q){q.n+=o.n;q.a='+'+q.n;q.s=Math.max(q.s||12,s);q.t=Math.min(q.t,.16);q.d=Math.max(q.d,o.d||1.1);return}a='+'+o.n}
 const w=wide(a,s)/2+8,X=w*2>VW?VW/2:Math.max(w,Math.min(VW-w,x));for(let j=0;j<5;j++){const q=pops.find(q=>!q.big&&Math.abs(q.y-q.t*22-y)<Math.max(q.s||12,s)+4&&Math.abs(q.x-X)<w+wide(q.a,q.s||12)/2);if(!q)break;y=q.y-q.t*22-Math.max(q.s||12,s)-6}pops.push({a,x:X,x0:x,y,t:0,d:1.1,...o})};
const big=(a,b,o={})=>{for(let i=pops.length-1;i>=0;i--)if(pops[i].big)pops.splice(i,1);pops.push({a,b,big:1,t:0,d:2.6,...o})};
const rays=(x,y,n,r,c=PALE)=>{for(let i=0;i<n;i++)parts.push({k:'ray',x,y,w:i/n*TAU,r,l:26,t:0,d:.55,c})};
const at=i=>[cellX(i),sy(cellY(i))-40];
let crunchT=0,lastN={};
const events=()=>{for(const e of S.ev){const[x,y]=e.i!=null?at(e.i):[e.x!=null?gx(e.x):VW/2,GY-40];switch(e.k){
 case'coin':SND.coin();{const f=face(e.i);coins(x+f[0],y+40+f[1],Math.min(3,e.n));pop('',x+f[0],y+34+f[1],{s:12,n:e.n})}break;
 case'gem':SND.gem();coins(x,y,14,1);pop('',x,y,{s:22,d:1.6,n:e.n});rays(x,y,12,50);live('A nest of buttons');break;
 case'scoop':{SND.crunch(1);const f=face(e.i);clods(x+f[0],y+40+f[1],6,150);break}
 case'hit':SND.hit(e.t);wantHush=0;break;
 case'tink':SND.tink(e.t);{const o=order(e.i,fromOf(e.i)),c=S.cells[e.i],q=o[Math.min(47,Math.floor(c.n/c.N*48))];rays(x+q[0],y+40+q[1],5,22,e.t==='root'?'#b98a50':'#fff')}break;
 case'twang':SND.twang(e.t);pop(e.t==='root'?'twang':'clang',x,y-14,{s:18,c:ROSE});S.seen.tap=0;if(!calm())shake=.18;break;
 case'clear':SND.clear();clods(x,y,8,140);coins(x,y,2);pop('',x,y,{s:12,n:e.n});break;
 case'open':SND.open();FAN.set(e.i,0);clods(x,y,22,240);if(e.again)pop('Good as new',x,y,{s:13});look(e.i);if(!calm())shake=.12;break;
 case'made':FAN.set(e.i,0);SND.made();rays(x,y,16,60);if(e.k&&e.i!==1&&S.cells[e.i].k)pop(KIND[S.cells[e.i].k].n,x,y-8,{s:14,d:1.5});break;
 case'nose':SND.tip(1);pop('Under his nose +'+e.n,x,y+18,{s:12,c:'#a6f0a0',d:1.8});coins(x,y,5);break;
 case'guest':SND.guest();live(GUEST[e.g].n+' has arrived');break;
 case'home':{const G=GUEST[e.g];SND.home();if(e.n){coins(x,y,9);rays(x,y,14,56);big(G.n,'"'+G.say+'"',{pic:()=>AT(0,28,()=>FOLK[G.id](amb*3),1.45),d:3})}break}
 case'pair':{SND.pair();const p=PAIR[e.p];coins(x,y,8);const[x2,y2]=at(e.j);for(let j=0;j<12;j++)bit((x+x2)/2,(y+y2)/2,{vx:(Math.random()-.5)*220,vy:(Math.random()-.5)*220,c:GOLD,r:2.4,d:.7});queue(()=>big(p[2],KIND[p[0]].n+' beside '+KIND[p[1]].n+'. +'+e.n,{c:GOLD,d:2.6}),.7);break}
 case'trouble':break;
 case'star':SND.star();queue(()=>{big(e.n<7?LAYER[e.n]:'One more thing',e.n<7?'Star '+e.n+'. The next floor down is ours.':'Seven stars. Something waits at the bottom of all.',{s:19,c:GOLD,d:3.2});rays(VW/2,GY+50,26,120,GOLD);if(!S.pick&&!S.dig)camTo=clampCam((e.n<7?e.n*2*RP:13*RP)-(BY-GY)*.55)},1.2);break;
 case'find':{const f=FIND.find(f=>f.id===e.f);SND.find();queue(()=>big(f.n,f.say,{pic:()=>AT(0,0,FINDS[f.id],2.2),d:f.s?4.4:3.4}),.2);break}
 case'tip':SND.tip(e.big);coins(x,y+10,e.big?14:4);pop('',x,y,{s:e.big?22:14,d:1.4,n:e.n});if(e.big){rays(x,y,16,60);pop('Keep the change!',x,y+22,{s:11,d:1.8})}break;
 case'call':SND.call();break;
 case'dump':{SND.dump();const b=BAR().sack;for(let j=0;j<12;j++)parts.push({k:'arc',x:b[0],y:b[1],x1:gx(PLX[e.p])+(Math.random()-.5)*20,y1:GY-10,h:60+Math.random()*50,t:-j*.025,d:.45,r:3+Math.random()*3,c:j%2?'#8a5c36':'#6d4527'});if(e.bad)pop('He saw that',gx(PLX[e.p]),PY(),{s:13,c:ROSE});break}
 case'flat':SND.flat();clods(gx(e.x),GY-6,12,130);break;
 case'hill':SND.aha();pop('A molehill!',gx(e.x),PY(),{s:14,c:ROSE,d:1.8});break;
 case'huh':SND.huh();break;case'aha':SND.aha();break;case'phew':SND.phew();pop('Phew',gx(e.x),PY(),{s:12});break;
 case'gone':pop('It was there',gx(e.x),PY(),{s:12});break;
 case'spade':SND.spade();break;
 case'found':SND.found();if(!calm())shake=.55;if(e.i>=0){clods(x,GY+10,34,320);clods(x,y,26,260);queue(()=>big('Found!',KIND[S.cells[e.i].k].n+' is full of earth. Dig it out and it is as it was.',{c:ROSE,d:3.4}),.3)}break;
 case'come':break;case'act':queue(()=>big(ACT[e.a].n,HINT_ACT[e.a],{s:15,d:2.6,c:mask(S)>.5?'#a6f0a0':PALE}),0);break;
 case'prize':SND.prize();coins(VW/2,GY-40,14);big('First prize','For the flattest lawn. +'+e.n,{c:GOLD,d:3});break;case'tut':SND.huh();break;
 case'ring':SND.ring();break;case'woof':SND.woof();pop('Woof!',gx(e.x),GY-70,{s:15,c:CREAM});break;case'point':SND.aha();pop('There!',gx(e.x),GY-70,{s:15,c:CREAM});break;
 case'poke':SND.poke();clods(gx(e.x),GY+20,10,150);if(!calm())shake=.12;break;case'bonk':SND.bonk();pop('Bonk',MO.x,sy(MO.y)-50,{s:18,c:ROSE});break;
 case'clonk':SND.clonk();for(const q of pops)if(q.big&&q.a===ACT.mower.n)q.t=Math.max(q.t,q.d-.2);pop('Clonk',gx(e.x),GY-50,{s:16,c:ROSE});break;
 case'no':SND.no();if(e.why==='sack')pop('Sack is full',72,BY-14,{s:11});else if(e.why==='dump')pop('Not now',60,BY-14,{s:11});break;
 case'bought':SND.buy();break;
 case'close':SND.close();sumT=0;toolSay='';info=null;save();break;
 case'box':page=0;pops.length=0;later.length=0;info=null;SND.find();break;case'risen':SND.star();page=0;save();break}
 if(['open','made','home','star','found','find','bought'].includes(e.k))lastSave=9}S.ev.length=0};
const HINT_ACT={mower:'He can\'t hear a thing.',dog:'He has better ears.',sprink:'Splashing hides digging.',poke:'Mind where it comes down.',party:'Everybody is talking.',flags:'He stops at every one.',expert:'He listens. He even hears whispers.',roller:'It rumbles. So may we.',lamp:'It shows every bump.',judge:'No hills, please. There is a prize.'};
const later=[],queue=(f,t)=>later.push({f,t});

/* ---------- cards */
const btn=(x,y,w,h,label,act)=>btns.push({x,y,w,h,label,act});
const plate=(x,y,w,h)=>{RR('#0c1f19',x,y,w,h,5);RL(GOLD,2.4,x+1,y+1,w-2,h-2,5);RL('rgba(217,176,79,.45)',1,x+6,y+6,w-12,h-12,3)};
const goBtn=(x,y,w,t,c=GOLD)=>{RR(c,x,y,w,50,4);RL(INK,1.2,x+4,y+4,w-8,42,2);deco(t,x+w/2,y+32,fitD(t,16,w-28),INK,'c',1.15)};
const drawPanel=()=>{btns=[];panel=S.phase==='eve'?(S.pick?'pick':null):S.phase==='sum'?(book?'book':'sum'):S.phase==='rise'?null:S.phase;if(!panel){if(info&&info.can&&!pops.some(p=>p.big))btn(info.bx,info.by,info.bw,44,'Change this room',()=>{const i=info.i;info=null;if(change(S,i)){pickT=0;SND.tap()}else SND.no()});return}
 if(panel!=='pick'){g.fillStyle='rgba(4,10,8,.55)';g.fillRect(-ox/k,0,W/k,VH)}PANEL[panel]()};
const markPair=(x,y,i,kd)=>{const ps=pairsAt(S,i,kd),tr=trouble(S,i,kd),hurts=near(i).filter(j=>{const c=S.cells[j];return isRoom(c)&&(tag(c.k,'h')&&tag(kd,'l')||j===i+COL&&tag(c.k,'d')&&tag(kd,'w'))});let X=x;const o=[];for(const[p,j]of ps)o.push(()=>{put(roomPic(S.cells[j].k),0,-17,26,18.3);if(S.combos.includes(p))heart(20,-15,5);else deco('?',20,-9,11,PALE,'c',1.6)});if(tr)o.push(()=>bad(tr));for(const j of hurts)o.push(()=>{put(roomPic(S.cells[j].k),0,-17,26,18.3);AT(14,0,()=>bad(tag(kd,'l')&&tag(S.cells[j].k,'h')?'shake':'drip'),.8)});for(const f of o.slice(0,3)){AT(X,y,f);X+=34}return o.length};
const heart=(x,y,r)=>F(ROSE,`M${x},${y+r}C${x-r*2},${y-r*.4} ${x-r*.8},${y-r*1.5} ${x},${y-r*.4}C${x+r*.8},${y-r*1.5} ${x+r*2},${y-r*.4} ${x},${y+r}Z`);
const bad=t=>{if(t==='drip')for(let j=0;j<2;j++)F('#79c7d6',`M${6+j*10},-16q5,8 0,11q-5,-3 0,-11z`);else for(const s of[4,13])S_(ROSE,2.2,`M${s},-17l5,4l-5,4l5,4l-5,4`)};
const PANEL={
 pick(){const O=S.pick.o,y=PICKY(),w=120,h=200,n=O.length;g.fillStyle='rgba(4,10,8,.6)';g.fillRect(-ox/k,y-10,W/k,VH);O.forEach((kd,j)=>{const x=VW/2-(n*(w+7)-7)/2+j*(w+7),z=Math.min(1,Math.max(0,pickT*4-j*.35)),yy=y+(1-z)*60,K=KIND[kd];g.save();g.globalAlpha=z;plate(x,yy,w,h);AT(x+w/2,yy+10,()=>put(roomPic(kd),-53,0,106,74.6));deco(K.n,x+w/2,yy+103,fitD(K.n,11,w-18),PALE,'c',1.15);says(K.say,x+w/2,yy+121,13,w-16,CREAM,'c',15);
   const who=S.wait.filter(gi=>GUEST[gi].k===kd||GUEST[gi].by===kd);let mx=x+10;if(who.length){g.save();RR('#e6d6ae',x+7,yy+h-45,32,40,4);g.translate(x+22,yy+h-5);g.beginPath();g.rect(-15,-40,34,40);g.clip();FOLK[GUEST[who[0]].id](amb*3);g.restore();mx=x+44}markPair(mx,yy+h-10,S.pick.i,kd);g.restore();
   btn(x,y,w,h,K.n+'. '+K.say,()=>{SND.tap();choose(S,kd);S.seen.pick=1})})},
 sum(){const q=S.sum,top=T0+50,room=BASE-top,h=Math.min(room,440),y=top+(room-h)/2,x=10,w=VW-20,big=h>420,a=Math.min(1,sumT*1.4);plate(x,y,w,h);fan(VW/2,y+(big?44:36),big?32:25,12,GOLD,1.4);deco('The lamp is out',VW/2,y+(big?66:55),big?19:16,PALE,'c');
  let Y=y+(big?82:66);const col=(j,v,t)=>{const X=x+w*(j+.5)/4;deco(String(v),X,Y+17,16,CREAM,'c',1.2);say(t,X,Y+33,13,'#cdbf99','c')};col(0,q.rooms,'rooms dug');col(1,q.homes,'moved in');col(2,Math.round(q.coins*a),'earned');col(3,'+'+Math.round((q.tips+q.pairs)*a),'tips');Y+=big?48:42;
  const ks=Object.keys(TOOL),cw=(w-26)/4,ch=Math.min(92,(h-(Y-y)-88)/2);ks.forEach((t,j)=>{const X=x+10+(j%4)*(cw+2),yy=Y+Math.floor(j/4)*(ch+3),l=lv(S,t),T=TOOL[t],mx=l>=T.cost.length,can=!mx&&S.coins>=T.cost[l];RR(can?'#1d4a3b':'#10261f',X,yy,cw-2,ch,4);RL(can?PALE:'rgba(217,176,79,.35)',can?2:1,X,yy,cw-2,ch,4);AT(X+cw/2-1,yy+ch*.29,TOOLA[t],Math.min(1.1,ch/74));say(T.gives,X+cw/2-1,yy+ch*.66,13,can?CREAM:'#b8ad8c','c');for(let i=0;i<T.cost.length;i++)E_(i<l?GOLD:'rgba(244,234,210,.25)',X+cw/2-1-(T.cost.length-1)*4+i*8,yy+ch*.75,2.4);
    if(mx)deco('full',X+cw/2,yy+ch-6,10,'#9fb8a8','c');else{const s=String(T.cost[l]);deco(s,X+cw/2+8,yy+ch-6,11,can?PALE:'#a79c7c','c',1.15);button(X+cw/2-wide(s,11)/2-3,yy+ch-11.4,5.6,can?GOLD:'#7a6a3c')}
    btn(X,yy,cw-2,ch,T.n+', '+(mx?'full':T.cost[l]+' buttons')+'. '+T.say,()=>{toolSay=T.n+': '+T.say.toLowerCase();if(!buy(S,t))SND.no();else save()})});Y+=ch*2+8;
  const nx=Object.keys(ACT).find(a=>ACT[a].e===S.e+1);say(toolSay||(nx?'Tomorrow: '+ACT[nx].n+'.':'Another evening, another floor.'),VW/2,Y+12,14,CREAM,'c');const by=y+h-60;goBtn(x+104,by,w-114,'Next evening');btn(x+104,by,w-114,50,'Next evening',()=>{next(S);for(const g1 in SPOT)delete SPOT[g1];info=null;SND.open();save()});
  RR('#143a2e',x+10,by,88,50,4);RL(GOLD,1.4,x+10,by,88,50,4);AT(x+34,by+42,()=>FOLK.crumb(1),.9);deco('Book',x+72,by+31,10,PALE,'c');btn(x+10,by,88,50,'Guest book',()=>{book=1;page=0;SND.tap()})},
 book(){const top=T0+50,room=BASE-top,h=Math.min(room,480),y=top+(room-h)/2,x=10,w=VW-20,inner=h-112,pages=7;plate(x,y,w,h);const title=['Guests','Guests','Guests','Guests','Good neighbors','Good neighbors','Lost and found'][page];deco(title,VW/2,y+34,16,PALE,'c');
  if(page<4){const L=GUEST.slice(page*6,page*6+6),rh=inner/3,cw=(w-20)/2;L.forEach((G,j)=>{const gi=page*6+j,X=x+10+(j%2)*cw,yy=y+46+Math.floor(j/2)*rh,met=S.got['g'+gi]||S.home[gi]!=null;RL('rgba(217,176,79,.3)',1,X+2,yy,cw-4,rh-5,3);if(met){RR('#e6d6ae',X+5,yy+4,43,Math.min(rh-13,64),4);AT(X+26,yy+Math.min(rh-9,62),()=>FOLK[G.id](amb*2+j),1.05);deco(G.n,X+52,yy+18,fitD(G.n,10,cw-60),PALE);says(G.say,X+52,yy+35,13,cw-60,CREAM,'l',14.5)}else{deco('?',X+26,yy+rh/2+10,24,'rgba(217,176,79,.5)','c');if(G.lay<=S.stars){put(roomPic(G.k),X+56,yy+rh/2-20,56,39.5);}else say('Floor '+(G.lay+1),X+56,yy+rh/2+3,14,'#a79c7c')}})}
  else if(page<6){const L=PAIR.slice((page-4)*11,(page-4)*11+11),rh=inner/11;L.forEach((p,j)=>{const i=(page-4)*11+j,has=S.combos.includes(i),yy=y+48+j*rh,sh=Math.min(rh-3,24),sw=sh*1.42,open1=q=>KIND[q].lay<=S.stars;if(has||open1(p[0]))put(roomPic(p[0]),x+14,yy,sw,sh);if(has){put(roomPic(p[1]),x+18+sw,yy,sw,sh);deco(p[2],x+30+sw*2,yy+sh*.5+5,fitD(p[2],11,w-sw*2-44),PALE)}else{deco('?',x+18+sw*1.5,yy+sh*.5+6,12,'rgba(217,176,79,.55)','c')}})}
  else{const rh=inner/7;FIND.forEach((f,j)=>{const X=x+10+(j%2)*(w-20)/2,yy=y+44+Math.floor(j/2)*rh,has=S.finds.includes(f.id);if(has){AT(X+20,yy+rh*.5,FINDS[f.id],1.15);const s=fitD(f.n,10,(w-20)/2-48);deco(f.n,X+42,yy+rh*.5+(f.s?0:4),s,PALE);if(f.s)say('from two children',X+42,yy+rh*.5+15,13,'#cdbf99')}else deco('?',X+20,yy+rh*.5+7,15,'rgba(217,176,79,.45)','c')})}
  const by=y+h-60;for(const[X,d]of[[x+10,-1],[x+70,1]]){RR('#143a2e',X,by,54,50,4);RL(GOLD,1.4,X,by,54,50,4);AT(X+27,by+25,()=>F(PALE,d<0?'M8,-10L8,10L-9,0Z':'M-8,-10L-8,10L9,0Z'));btn(X,by,54,50,d<0?'Page before':'Next page',()=>{page=(page+d+pages)%pages;SND.tap()})}goBtn(x+134,by,w-144,'Close');btn(x+134,by,w-144,50,'Close the book',()=>{book=0;page=0;SND.tap()})},
 box(){STORY(['A box, under everything','When we are old','Sixty years'][page],page,3,[()=>{glow(0,0,120,'255,226,150',.5);RR('#8a5528',-60,-6,120,62,4);RL(GOLD,3,-60,-6,120,62,4);F('#6d4020','M-60,-10L-52,-52L68,-60L60,-10Z');S_(GOLD,3,'M-60,-10L-52,-52L68,-60L60,-10Z');AT(-22,-14,FINDS.crown,2.1,-.15);AT(26,-14,FINDS.crown,2.1,.2);E_(ROSE,2,-8,11);B_('#fff',-9,-11,22,4);deco('A & N',0,34,16,PALE,'c')},()=>{AT(0,0,()=>{RR('#f7efd8',-134,-78,268,156,3);const L=['1. Live in a hotel.','2. Under the ground.','3. A mole on the door.','4. Nobody digs it up until','    we are BOTH back.'];g.fillStyle='#3b4a78';L.forEach((t,i)=>{g.font='600 19px "Bradley Hand","Segoe Print","Comic Sans MS",cursive';g.textAlign='left';g.fillText(t,-116,-46+i*27)});AT(104,-50,()=>mole(1,'idle'),.9)},1,-.025)},()=>{AT(-30,66,()=>ownerKneel(amb,{att:.3,hope:1}),1.25)}],
   ['Two paper crowns, a croquet ball and a list.','Signed: Arthur, 8, and Nell, 7.','He keeps the grass flat so he will notice when it moves. He is not angry at the bumps. He runs to them. He thinks it is Nell.'],page<2?'Look closer':'Go up and tell him',()=>{if(page<2){page++;SND.find()}else{S.phase='rise';S.rise=0;S.dig=null;S.w=[];S.act=null;cam=camTo=0;page=0;riseN=0;save();SND.open()}})},
 end(){STORY(['It moved','Next door','Table for two'][page],page,3,[()=>{AT(-66,70,()=>ownerKneel(amb,{att:.3,hope:1}),1.1);AT(92,72,()=>{hillock(1.3);AT(0,-34,()=>mole(amb*2,'idle',{crown:1}),1.15)})},()=>{B_('#8fd0c0',-150,-84,300,160);AT(0,10,()=>{F('#cfc6d6','M-30,-10Q-34,-54 0,-56Q34,-54 30,-10Z');E_('#cfc6d6',0,-60,13);E_(BLUSH,0,-14,25,27);for(const s of[-1,1]){E_('#fff',s*10,-17,7);E_('#5a4a8a',s*10-1,-15,3.4);E_(INK,s*10-1,-15,1.7);O_(GOLD,2,s*10,-17,9)}F('#e7a78c','M-3,-12Q-6,-2 2,-3Q8,-4 4,-12Z');S_('#a5604a',2,'M-8,4Q0,11 9,4')});AT(66,20,()=>FINDS.ruler(),3.6);F('#2f7a4a','M-150,24h300v52h-300z');for(let i=0;i<9;i++)E_('#2f7a4a',-140+i*35,26,22,10);PATS(-150,24,300,52)},()=>{AT(0,74,()=>{g.save();g.clip(P(SHAPE));ROOMS.chairs();g.restore();S_(GOLD,2.4,SHAPE);for(const[s,c]of[[-1,0],[1,1]])AT(s*28,-15,()=>{RR(c?'#7b5aa0':'#8d7348',-6,-16,12,17,3);E_(BLUSH,0,-22,7);F(c?'#cfc6d6':'#96794c',c?'M-7,-22Q-8,-31 0,-31Q8,-31 7,-22Q0,-27 -7,-22Z':'M-7,-23Q-7,-30 0,-30Q8,-30 9,-24Z');E_(INK,-2.4-s,-22,1);E_(INK,2.4-s,-22,1);S_('#a5604a',1,'M-2.4,-18.6q2.4,2 4.8,0');AT(0,-29,FINDS.crown,.6)})},1.75)}],
   ['"Nell?" says the man. "No, sir," says the mole. "But your table is ready."','"I was waiting for YOU to dig, Arthur." She has measured the lawn next door for sixty years.',S.combos.length+' of '+PAIR.length+' good neighbors, '+S.finds.length+' lost things, '+S.e+' evenings. They never look at the grass now. Next door has a lawn, too.'],page<2?'And then?':'Dig next door',()=>{if(page<2){page++;SND.find()}else nextDoor()})},
 won(){STORY('Another one, all the way down',0,1,[()=>{AT(0,60,()=>mole(amb*2,'idle',{crown:1}),2.6);AT(-90,64,()=>FOLK.badger(amb*2),1.6);AT(90,64,()=>FOLK.frog(amb*2),1.6)}],['Hotels under this street: '+(S.gardens+1)+'. The next lawn along looks very well kept.'],'Dig next door',nextDoor)}
};
const nextDoor=()=>{nextGarden(S);for(const q in FROM)delete FROM[q];ORD.clear();for(const q in SPOT)delete SPOT[q];page=0;cam=camTo=0;MO.x=CP*1.5;MO.y=TOP+20;SND.star();save()};
const PATS=(x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);PAT.fan('rgba(12,44,35,.4)',w,h,14);g.restore()};
const STORY=(title,pg,n,pics,texts,go,act)=>{const top=T0+50,room=BASE-top,h=Math.min(room,452),y=top+(room-h)/2,x=10,w=VW-20,ph=h-204,z=Math.min(1,ph/172);plate(x,y,w,h);deco(title,VW/2,y+38,fitD(title,17,w-40),PALE,'c');g.save();g.beginPath();g.rect(x+8,y+50,w-16,ph+4);g.clip();AT(VW/2,y+52+ph/2,()=>{PAT_SUN();pics[pg]()},z);g.restore();says(texts[pg],VW/2,y+h-126,15,w-44,CREAM,'c',19);if(n>1)for(let i=0;i<n;i++)E_(i===pg?GOLD:'rgba(244,234,210,.3)',VW/2-(n-1)*6+i*12,y+h-66,3);goBtn(x+40,y+h-60,w-80,go);btn(x+40,y+h-60,w-80,50,go,act)};
const PAT_SUN=()=>{B_('#14503f',-300,-190,600,380);AT(-230,-90,()=>PAT.sun('rgba(217,176,79,.35)',460,180))};
const tip=()=>{if(!info||panel||S.phase!=='eve'||pops.some(p=>p.big))return;info.t-=.016;const c=S.cells[info.i];if(info.t<0||!isRoom(c)||!c.k){info=null;return}const x=10,w=VW-20,h=78,y=BY-h-8,K=KIND[c.k],G=c.g!=null?GUEST[c.g]:null,t=trouble(S,info.i);plate(x,y,w,h);let X=x+18;if(G){medal(x+37,y+h/2,28);AT(x+37,y+h-12,()=>FOLK[G.id](amb*3),1.25);X=x+68}info.can=c.k!=='lobby'&&!c.box;const cw=info.can?92:0;deco(K.n,X,y+25,fitD(K.n,12.5,w-(X-x)-cw-20),PALE,'l',1.15);says(t==='shake'?'Too noisy next door.':t==='drip'?'It drips from above.':G?G.n:K.say,X,y+45,14,w-(X-x)-cw-22,t?'#f0a08c':CREAM,'l',16);
 if(info.can){const can=S.coins>=changeCost(S,info.i);info.bx=x+w-98;info.by=y+17;info.bw=86;RR(can?'#1d4a3b':'#10261f',info.bx,info.by,86,44,4);RL(can?PALE:'rgba(217,176,79,.35)',1.5,info.bx,info.by,86,44,4);deco('Change',info.bx+43,info.by+19,9.5,can?PALE:'#a79c7c','c');const s=String(changeCost(S,info.i));deco(s,info.bx+50,info.by+36,11,can?PALE:'#a79c7c','c',1.15);button(info.bx+50-wide(s,11)/2-10,info.by+30.6,5.4)}};
/* a drawn hand, never words. Each one until it has been done once */
let hintNow=null;
const hints=()=>{hintNow=null;if(still&&S.phase==='eve'){if(!panel)hintNow=null}if(panel||S.phase==='sum')return;if(S.phase==='rise'){if(!S.dig&&idle>.8)hintNow=['hold',VW/2,GY+110];}
 else if(!still&&S.phase==='eve'){const c1=S.cells[1],D=S.dig,tgt=D?D.i:S.last,c=tgt!=null?S.cells[tgt]:null,seen=S.seen;
  if(c1.s!=='r'){if(!D&&(idle>1.2||c1.n>0&&idle>.5))hintNow=['hold',cellX(1),sy(cellY(1))-34]}
  else if(danger()>.42&&D&&!seen.hush){hintNow=['lift',cellX(D.i)+18,sy(cellY(D.i))-20];wantHush=1}
  else if(S.sack/sackMax(S)>.55&&!seen.dump&&bestPlace(S)>=0)hintNow=['tap',BAR().sack[0],BAR().sack[1]-4];
  else if(S.hill.some(h=>h>.25)&&!seen.flat&&S.sack<sackMax(S)-2)hintNow=['tap',gx(S.hill.findIndex(h=>h>.25)+.5),GY-12];
  else if(c&&(c.s==='e')&&!seen.tap&&c.tr.some(t=>!t.d&&c.n/c.N>=t.a-1e-9)&&canDig(S,tgt)){const t=c.tr.find(t=>!t.d),q=order(tgt,fromOf(tgt))[Math.min(47,Math.floor(t.a*48))];hintNow=['tap',cellX(tgt)+q[0],sy(cellY(tgt))+q[1]]}
  else if(S.serve.length&&!seen.serve){const i=S.serve[0].i,y=sy(cellY(i))-40;if(y>GY+20&&y<BY)hintNow=['tap',cellX(i),y]}
  else if(S.bell>=1&&!seen.bell&&(S.e>1)&&S.w.some(w=>w.k==='owner'&&(w.st==='kneel'||w.st==='check')))hintNow=['tap',BAR().bell[0],BAR().bell[1]-4];
  else if(!D&&idle>7&&danger()<.2&&S.stars<2){for(let i=0;i<CELLS;i++)if(canDig(S,i)){const y=sy(cellY(i))-34;if(y>GY+10&&y<BY){hintNow=['hold',cellX(i),y];break}}}
  if(wantHush&&!D){seen.hush=1;wantHush=0}}
 if(hintNow)hand(hintNow[1],hintNow[2],hintNow[0])};

/* ---------- touch. Tap and hold only. Up or down never belongs to the game */
const snapNow=()=>({S:JSON.stringify(S),page,book,info:info&&{...info},still,camTo,toolSay,mute:opt.mute});
const undo=()=>{const d=down;if(!d||!d.snap)return;S=JSON.parse(d.snap.S);S.dig=null;page=d.snap.page;book=d.snap.book;info=d.snap.info;still=d.snap.still;camTo=d.snap.camTo;toolSay=d.snap.toolSay;later.length=0;for(const p of parts)if(p.t<=.25)p.t=p.d;for(const q of pops)if(q.t<.3)q.t=q.d;save()};
const hitBtn=(x,y)=>btns.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
const inR=(x,y,p,r)=>Math.hypot(x-p[0],y-p[1])<=r;
const act=(x,y)=>{idle=0;const b=hitBtn(x,y);if(b){b.act();return}if(panel)return;
 if(S.phase==='rise'){S.dig={i:1};return}
 if(S.phase!=='eve')return;const B=BAR();
 if(inR(x,y,B.sack,36)&&cellsOpen()>0){dump(S,-1);return}
 if(inR(x,y,B.bell,36)&&(S.e>1||S.t>30)){ring(S);return}
 if(S.stars>0||cellsOpen()>5){if(inR(x,y,B.up,27)){camTo=clampCam(camTo-RP*2);SND.tap();return}if(inR(x,y,B.down,27)){camTo=Math.min(reach(),clampCam(camTo+RP*2));SND.tap();return}}
 if(y<GY+4){if(y<T0+46)return;for(let c=0;c<3;c++)if(S.hill[c]>.08&&Math.abs(x-gx(c+.5))<34&&y>GY-60){flatten(S,c);return}const dg=S.w.find(w=>w.k==='dog'&&w.st!=='nap'&&Math.abs(gx(w.x)-x)<34);if(dg&&S.bell>=1){ring(S);return}let p=-1,d=48;for(let i=0;i<3;i++)if(Math.abs(gx(PLX[i])-x)<d){d=Math.abs(gx(PLX[i])-x);p=i}if(p>=0&&S.sack>=.5)dump(S,p);return}
 const Y=y-GY+cam-TOP+8,r=Math.floor(Y/RP),c=Math.max(0,Math.min(2,Math.floor(x/CP)));if(r<0||r>=ROW||x<-6||x>VW+6)return;const i=first()?1:r*COL+c;touchCell(i)};
const touchCell=i=>{const c=S.cells[i];if(canDig(S,i)){info=null;FROM[i]=FROM[i]&&c.n>0?FROM[i]:0;if(!FROM[i])delete FROM[i],FROM[i]=fromOf(i);press(S,i);look(i);return}
 if(isRoom(c)&&c.k){if(S.serve.some(v=>v.i===i)){serve(S,i);return}info=info&&info.i===i?null:{i,t:5};SND.tap();return}
 SND.tink('stone');clods(cellX(i),sy(cellY(i))-40,3,60)};
const toU=e=>[(e.clientX-ox)/k,e.clientY/k];
const lift=()=>{if(S.phase==='rise')S.dig=null;else release(S)};
const pd=e=>{if(down||e.button>0)return;wake();keyAt=-1;const[x,y]=toU(e);down={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),snap:snapNow()};try{cv.setPointerCapture(e.pointerId)}catch(_){}still=false;act(x,y)};
const pm=e=>{if(!down||e.pointerId!==down.id||down.gone)return;const dx=Math.abs(e.clientX-down.x),dy=Math.abs(e.clientY-down.y);if(performance.now()-down.t<250&&dy>=8&&dy>dx){undo();down.gone=1}};
const pu=e=>{if(!down||e.pointerId!==down.id)return;if(!down.gone)lift();down=null};
const pc=e=>{if(!down||e.pointerId!==down.id)return;if(!down.gone){if(performance.now()-down.t<250)undo();else{lift();still=true}}down=null;if(S.phase==='eve'&&!first())still=true};
const kd=e=>{const q=e.key;if(e.metaKey||e.ctrlKey||e.altKey)return;if(q==='m'||q==='M'){setMute(!opt.mute);return}if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&(q==='Enter'||q===' '))return;wake();
 if(panel){if(q==='Enter'||q===' '){const b=btns.find(b=>/^(Next evening|Close|Look|Go up|And then|Dig)/.test(b.label))||null;if(b&&!e.repeat){b.act();e.preventDefault()}}else if(/^[1-3]$/.test(q)&&panel==='pick'&&btns[q-1])btns[q-1].act();else if(panel==='book'&&(q==='ArrowLeft'||q==='ArrowRight'))btns[q==='ArrowLeft'?0:1].act();return}
 idle=0;const L=[];for(let i=0;i<CELLS;i++)if(canDig(S,i))L.push(i);if(q===' '||q==='Enter'){e.preventDefault();if(e.repeat)return;still=false;if(S.phase==='rise'){S.dig={i:1};return}if(!L.includes(keyAt))keyAt=L.includes(S.last)?S.last:L[0];if(keyAt!=null&&keyAt>=0)touchCell(keyAt)}
 else if(q.startsWith('Arrow')){e.preventDefault();if(!L.length)return;let j=L.indexOf(keyAt);j=j<0?0:(j+(q==='ArrowRight'||q==='ArrowDown'?1:-1)+L.length)%L.length;keyAt=L[j];look(keyAt);still=false}
 else if(q==='e'||q==='E'){still=false;dump(S,-1)}else if(q==='b'||q==='B'){still=false;ring(S)}else if(q==='s'||q==='S'){if(S.serve[0])serve(S,S.serve[0].i)}else if(q==='f'||q==='F'){const c=S.hill.findIndex(h=>h>.1);if(c>=0)flatten(S,c)}};
const ku=e=>{if(e.key===' '||e.key==='Enter')lift()};
const setMute=m=>{opt.mute=m;if(m){if(AC)AC.suspend()}else{wake();SND.tap()}save()};

/* ---------- size, loop */
const probe=document.getElementById('probe'),snd=document.getElementById('snd'),keysEl=document.getElementById('keys');
const size=()=>{const q=getComputedStyle(probe),it=parseFloat(q.paddingTop)||0,ib=parseFloat(q.paddingBottom)||0;W=Math.max(200,Page.innerWidth);H=Math.max(300,Page.innerHeight);const w=Math.min(W,Math.max(300,H*.62));k=w/VW;ox=(W-w)/2;XL=-ox/k;XR=VW-XL;FW=XR-XL;VH=H/k;T0=it/k;B0=ib/k;const nd=Math.min(2,window.devicePixelRatio||1)*quality;dpr=nd;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);BAKED.clear();BASE=VH-B0-46;const free=BASE-T0;GY=T0+44+Math.max(84,Math.min(146,free*.2));BY=BASE-62;cam=camTo=clampCam(camTo);snd.style.cssText=`left:${ox+(XR-48)*k}px;top:${T0*k+Math.max(0,24*k-22)}px;width:${Math.max(44,44*k)}px;height:${Math.max(44,44*k)}px`;keySig=''};
let keySig='';
const syncKeys=()=>{const sig=btns.map(b=>b.label+Math.round(b.x)+','+Math.round(b.y)).join('|');if(sig===keySig)return;keySig=sig;const had=document.activeElement&&document.activeElement.parentNode===keysEl?document.activeElement.textContent:null;keysEl.textContent='';btns.forEach((b,i)=>{const e=document.createElement('button');e.textContent=b.label;e.style.cssText=`left:${ox+b.x*k}px;top:${b.y*k}px;width:${b.w*k}px;height:${b.h*k}px`;e.addEventListener('click',()=>{wake();const q=btns[i];if(q&&q.label===b.label){still=false;q.act()}});keysEl.appendChild(e);if(b.label===had)e.focus()})};
const tick=dt=>{amb+=dt;idle+=dt;for(let i=later.length-1;i>=0;i--){later[i].t-=dt;if(later[i].t<=0)later.splice(i,1)[0].f()}
 for(const[i,t]of FAN)t>.6?FAN.delete(i):FAN.set(i,t+dt);if(S.pick)pickT+=dt;else pickT=0;if(S.phase==='sum')sumT+=dt;
 if(S.pick&&pickT<=dt*1.5)look(S.pick.i,1);
 if(!still){acc=Math.min(.1,acc+dt);while(acc>=DT){acc-=DT;step(S,DT);if(S.ev.length)events();if(S.phase!=='eve'&&S.phase!=='rise'){acc=0;break}}}if(S.ev.length)events();
 if(S.dig&&S.phase==='eve'&&S.mole.mv<=0&&S.dig.t>.16){idle=0;crunchT-=dt;const c=S.cells[S.dig.i],blocked=c.tr.some(t=>!t.d&&c.n/c.N>=t.a-1e-9);if(crunchT<=0&&!blocked){crunchT=.085+Math.random()*.03+S.dig.gum*.12;SND.crunch(.8-S.dig.gum*.5);const f=face(S.dig.i);clods(cellX(S.dig.i)+f[0],sy(cellY(S.dig.i))+f[1],3,120)}}
 else if(S.dig&&S.dig.hit&&!S.dig.sn&&S.phase==='eve'){S.dig.sn=1}
 if(S.phase==='rise'&&S.dig){idle=0;crunchT-=dt;if(crunchT<=0){crunchT=.11;SND.rise(S.rise);clods(VW/2+(Math.random()-.5)*60,GY-S.rise*60,5,170);if(!calm())shake=.05+S.rise*.06}}
 /* feet */
 if(!still&&S.phase==='eve')for(const w of S.w)if((w.k==='owner'&&['walk','check','home'].includes(w.st)&&w.att<.22+(w.st!=='walk'))||w.k==='expert'&&w.st==='walk'){const s=Math.floor(w.x*9/Math.PI);if(w.sf!==s){w.sf=s;const d=Math.abs(w.x-colOf(S.mole.i)-.5);SND.step(Math.max(.15,1-d*.4));if(d<.7&&!calm())shake=Math.max(shake,.05)}}
 band(dt);if(!S.pick&&camTo>camMax())camTo=camMax();cam+=(camTo-cam)*Math.min(1,dt*(calm()?30:6));lastSave+=dt;if(lastSave>4)save()};
let tapSeen=0;
const loop=now=>{if(!on)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(.001,(now-prev)/1000));if(prev&&now-prev<400){frames++;slow+=now-prev;if(frames>=90){if(slow/frames>27&&quality>.55){quality*=.8;size()}frames=slow=0}}prev=now;tick(dt*speed);draw(dt*speed);syncKeys()};
const pause=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);lift();down=null;if(S.phase==='eve'&&!first())still=true;save();if(AC)AC.suspend()};
const resume=()=>{if(on)return;on=true;prev=0;if(AC&&!opt.mute)AC.resume();raf=requestAnimationFrame(loop)};
/* for the feed: what is going on, in one line */
const told=()=>[S.phase,'evening '+S.e,'stars '+S.stars,'rooms '+cellsOpen(),'guests '+homes(S),'buttons '+S.coins,'t '+S.t.toFixed(2),still?'waiting':''].join(', ');
cv=document.getElementById('lawn');ctx=cv.getContext('2d');g=ctx;
const loaded=load();S=loaded||start(1+Math.floor(Math.random()*1e9));if(loaded&&S.phase==='eve'&&!first())still=true;shown=S.coins;
size();if(loaded)look(S.last!=null?S.last:S.mole.i,1),cam=camTo;
cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pc);cv.addEventListener('lostpointercapture',e=>{if(down&&e.pointerId===down.id)pc(e)});cv.addEventListener('contextmenu',e=>e.preventDefault());
snd.addEventListener('click',()=>setMute(!opt.mute));addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',()=>{if(!down)lift()});addEventListener('resize',size);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
raf=requestAnimationFrame(loop);


/* own.js */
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

})();
