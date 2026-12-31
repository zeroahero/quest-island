/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
{
/* SIM: every rule and tuning number lives here, with no drawing and no DOM, so Node can run it alone. */
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<r*r;
const turn=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const T={
  edge:[0,430,800,1120,1420,1420],          /* how far you can walk at each fire level */
  light:[0,150,170,192,214,238],            /* firelight radius when fully fed */
  grow:[0,7,50,110,190,1e9],                 /* wood needed for the next fire level */
  day1:72,day:60,night:46,bossNight:62,lastNight:80,nights:6,
  drainDay:.5,drainNight:1.62,woodFuel:4,feed:94,camp:165,padR:126,pad:30,
  speed:152,walk:.55,bag:10,hp:3,chop:.36,reach:42,
  beam:128,cone:.44,charge:100,useHit:8,useDark:2.2,
  lastEmber:11,cap:28,flareCost:10,flareR:140,flareHit:1.5,flareWait:5
};
const REG=[
  {id:'pine',n:'Pinewood',d:'Quiet and close to home.',hp:3,logs:3,v:1},
  {id:'dell',n:'Glowcap dell',d:'Glowing mushrooms. Puffcaps burst into sticky spores.',hp:4,logs:3,v:2},
  {id:'marsh',n:'Reedmarsh',d:'Deep water slows you. Something waits under it.',hp:4,logs:3,v:2},
  {id:'frost',n:'Frostpines',d:'Cold air drains your lantern twice as fast.',hp:5,logs:3,v:2},
  {id:'stone',n:'Humming stones',d:'The wind pushes you around. Echoes give you away.',hp:5,logs:3,v:2},
  {id:'ruin',n:'Lantern ruins',d:'Dark even at noon. Three old lamps wait to be lit.',hp:7,logs:3,v:3}];
const FOE={
  gloam:{n:'Gloamling',hp:1,v:58,r:13,hit:9,d:'A scrap of night with big eyes. It wants to nap on your fire and put it out.'},
  snuf:{n:'Snuffer',hp:.65,v:100,r:10,hit:8,d:'Quick and rude. It blows out lamp posts on the way to the fire.'},
  puff:{n:'Puffcap',hp:1,v:88,r:14,d:'A grumpy mushroom. Pop it from far away or its spores will slow you.'},
  snap:{n:'Bubblejaw',hp:1.3,v:235,r:15,d:'Hides in the marsh. It lunges, then needs a rest. That is your moment.'},
  frost:{n:'Shiverling',hp:1.3,v:62,r:13,d:'Throws snowballs because it wants friends. It is not good at this.'},
  echo:{n:'Echo',hp:1.1,v:98,r:13,d:'Circles you, humming. When it pops, the Hush hears it.'},
  tall:{n:'Longshade',hp:2.6,v:46,r:16,hit:17,d:'A shadow that forgot to go home. Slow, but it takes a lot of light.'}};
const BOSS={
  moth:{n:'Mother Moth',hp:8.5,d:'She loves the fire too much and drinks it dry. Shine on her when she lands.'},
  bark:{n:'Old Barkback',hp:8.5,d:'A stump as big as a shed. Light only hurts while its eye is open, just after a stomp.'},
  thief:{n:'The Candle Thief',hp:5.5,d:'Runs off with your wood. Light slows it down and makes it drop the lot.'}};
const EV={
  still:{n:'A still night',d:'Nothing but crickets. Mostly.'},
  rain:{n:'Rain',d:'The fire burns faster. A tarp helps a lot.'},
  fog:{n:'Thick fog',d:'The firelight does not reach as far.'},
  swarm:{n:'Gloam parade',d:'Many small gloamlings, all at once.'},
  stars:{n:'Falling stars',d:'Stars land in the dark. Dare to fetch them?'},
  wind:{n:'Wild wind',d:'The Hush blows harder tonight.'},
  moths:{n:'Moth moon',d:'Kind moths bring you glow.'},
  ribbon:{n:'Ribbon sky',d:'Every gloamling drops extra glow.'}};
/* Characters you rescue. k(b) describes the skill at friendship level b. */
const CREW={
  pip:{n:'Pip',t:'Sleepwalker in a blanket',k:b=>`Brings ${[6,9,12][b-1]} wood each dawn`,find:'Is it morning already?',lines:['I dreamed I was a log.','Five more minutes.','I found these in my sleep.'],night:'Wake me if it gets loud.'},
  june:{n:'Juniper',t:'Cooks everything with cinnamon',k:b=>`Heals a heart every ${[14,11,8][b-1]} seconds in camp`,find:'You look hungry. Lead the way.',lines:['Soup fixes most things.','Taste this. Be honest. Be kind.','Who ate the raisins?'],night:'Hot soup, brave face.'},
  marlo:{n:'Marlo',t:'Plays one trumpet song',k:b=>`Toots every ${[9,7.5,6][b-1]} seconds to push gloamlings back`,find:'I played for help. Only owls clapped.',lines:['Want to hear my song?','It is my only song.','That was B flat. I think.'],night:'Cover your ears, team.'},
  bram:{n:'Bram',t:'Very big and very shy',k:b=>`Building costs ${[15,22,30][b-1]}% less`,find:'Oh. Hello. I built a chair while waiting.',lines:['Measured it twice.','Sorry about the hammering.','I made you a stool.'],night:'The walls will hold. Probably.'},
  tully:{n:'Tully',t:'Never stops running',k:b=>`You move ${[6,9,12][b-1]}% faster`,find:'Race you back! Go!',lines:['I did nine laps.','Sitting is just slow running.','Watch my new jump!'],night:'I can outrun the dark.'},
  fitch:{n:'Fitch',t:'Pockets full of screws',k:b=>`Finds ${[4,6,8][b-1]} tin each dawn`,find:'Careful. My compass is also a toaster.',lines:['It only exploded a little.','Do you need this spoon?','I improved your kettle.'],night:'I have a gadget for this. Somewhere.'},
  wren:{n:'Wren',t:'Draws maps of everything',k:b=>`Marks lost boxes and opens them ${[30,50,70][b-1]}% faster`,find:'I was not lost. The map was.',lines:['North is that way. Usually.','I named a hill after you.','This smudge is important.'],night:'Every shadow is on my map.'},
  odette:{n:'Odette',t:'Talks to the stars',k:b=>`${['One star falls','Two stars fall','Three stars fall'][b-1]} every night`,find:'The stars said you would come.',lines:['That one is called Gerald.','Wish quietly.','Clear skies tonight, I hope.'],night:'Look up. Then look around.'},
  sable:{n:'Sable',t:'Grandchild of the lamp keeper',k:b=>`Your lantern is ${[15,22,30][b-1]}% stronger`,find:'You have a lantern. Good. Keep it lit.',lines:['Grandpa lit every lamp here.','The Hush was not always like this.','Light is a kind of promise.'],night:'It hates to be seen.'},
  goose:{n:'Captain Honk',t:'A goose. In charge',k:b=>`Chases off a gloamling every ${[6,4.5,3.5][b-1]} seconds`,find:'HONK.',lines:['Honk.','Honk?','(The goose salutes.)'],night:'HONK. HONK.'}};
const CID=Object.keys(CREW);
/* Camp buildings. c = [wood, tin, glow] per level. */
const PAD={
  bench:{n:'Workbench',lv:1,e:'Chop faster',c:[[6,0,0],[13,4,0],[24,6,3]]},
  pack:{n:'Pack rack',lv:1,e:'Carry 5 more',c:[[6,0,0],[14,4,0],[26,6,2]]},
  posts:{n:'Lamp posts',lv:1,e:'Two more posts that hold back the dark',c:[[6,0,3],[10,4,5],[17,6,9]]},
  lamp:{n:'Lantern table',lv:2,e:'Stronger, longer lantern',c:[[6,3,4],[13,5,6],[23,9,12]]},
  pot:{n:'Stew pot',lv:2,e:'One more heart, and healing in camp',c:[[9,4,0],[20,6,5]]},
  tarp:{n:'Fire tarp',lv:2,e:'The fire burns slower, even in rain',c:[[10,3,0],[22,6,0]]},
  fence:{n:'Bramble fence',lv:3,e:'Slows everything that creeps in',c:[[16,0,0],[29,6,4]]},
  garden:{n:'Glow garden',lv:3,e:'Grows glow each dawn',c:[[10,0,5],[19,5,7]]},
  chime:{n:'Wind chimes',lv:3,e:'The Hush stays away longer',c:[[9,6,3],[17,11,6]]},
  tower:{n:'Watch tower',lv:4,e:'A lookout that zaps gloamlings',c:[[29,9,6],[43,14,10]]},
  beacon:{n:'Great beacon',lv:5,e:'The fire burns at half speed',c:[[58,17,17]]}};
const PID=Object.keys(PAD);PID.forEach((k,i)=>{const a=-Math.PI/2+(i*4%11+.5)*TAU/11;PAD[k].x=Math.cos(a)*T.padR;PAD[k].y=Math.sin(a)*T.padR});
const ROLE={
  camper:{n:'Camper',c:0,d:'A bit of everything. Starts with a spare heart.'},
  wood:{n:'Woodcutter',c:40,d:'Chops 35% faster and carries 3 more. Walks a little slower.'},
  scout:{n:'Scout',c:90,d:'Moves 12% faster and runs quietly. Carries 2 less.'},
  lamp:{n:'Lamplighter',c:140,d:'Wider, stronger lantern. One heart less.'},
  tink:{n:'Tinker',c:190,d:'Starts with a workbench, 8 tin and 4 glow. The lantern runs out sooner.'},
  fire:{n:'Firekeeper',c:250,d:'The fire burns 18% slower and wood feeds it more. Chops slower.'}};
const UP={
  glove:{n:'Good gloves',e:'Chop 10% faster',c:[25,90,220]},
  sack:{n:'Old rucksack',e:'Carry 2 more',c:[25,90,220]},
  store:{n:'Dry store',e:'Start with 5 more wood',c:[20,70,160]},
  wick:{n:'Spare wicks',e:'Lantern lasts 15% longer',c:[30,110,240]},
  hearth:{n:'Stone hearth',e:'The fire burns 5% slower',c:[45,150,320]},
  heart:{n:'Brave heart',e:'One more heart',c:[80,280]},
  charm:{n:'Lucky button',e:'Keepsakes turn up 8% more often',c:[40,120,260]},
  map:{n:'Old map',e:'Arrows point to lost boxes',c:[70]},
  four:{n:'Fourth gift',e:'Choose from four dawn gifts',c:[180]},
  tent:{n:'Second tent',e:'Start with two friends instead of one',c:[240]}};
const GIFT={
  dry:{n:'Dry kindling',e:'Wood feeds the fire 20% more',r:0,m:3},
  step:{n:'Long stride',e:'Move 8% faster',r:0,m:3},
  deep:{n:'Deep pockets',e:'Carry 4 more',r:0,m:3},
  edge:{n:'Sharp edge',e:'Chop 20% faster',r:0,m:3},
  wick:{n:'Bright wick',e:'Lantern light is 20% stronger',r:0,m:3},
  tank:{n:'Big oil tank',e:'Lantern lasts 35% longer',r:0,m:3},
  sock:{n:'Warm socks',e:'One more heart, and heal fully',r:0,m:2},
  slow:{n:'Slow burn',e:'The fire burns 10% slower',r:0,m:3},
  wide:{n:'Wide glow',e:'Firelight reaches 10% further',r:0,m:2},
  pile:{n:'Neighbour’s woodpile',e:'Get 18 wood now',r:0,m:1e9},
  tins:{n:'Biscuit tin',e:'Get 7 tin and 4 glow now',r:0,m:1e9},
  soft:{n:'Soft slippers',e:'Running makes no noise',r:1,m:1},
  back:{n:'Second lantern',e:'A small light shines behind you too',r:1,m:1},
  fly:{n:'Firefly friends',e:'Three fireflies circle you and sting gloamlings',r:1,m:2},
  toast:{n:'Toasty fire',e:'The fire pops anything that touches it, every 6 seconds',r:1,m:1},
  star:{n:'Star magnet',e:'One more star falls each night',r:1,m:2},
  ember:{n:'Ember heart',e:'Once, the fire relights itself',r:2,m:1},
  sun:{n:'Jar of noon',e:'When the Hush is seen, everything nearby pops',r:2,m:1},
  purse:{n:'Handful of sparks',e:'Get 8 sparks',r:0,m:1e9,x:1},
  feast:{n:'Big breakfast',e:'All hearts back and a full lantern',r:0,m:1e9,x:1}};
const RAR=['Common','Uncommon','Rare','Legendary'],KW=[58,26,12,4];
const KEEP=[
  ['Acorn whistle','Plays one note. A squirrel always answers.'],['Red mitten','The left one. The right one is still out there.'],['Bent compass','Points at whoever is holding it.'],['Wooden fox','Carved by hand. Warm, somehow.'],
  ['Spotted button','Fell off a very small coat.'],['Snail postcard','Wish you were here. Arriving soon.'],['Jar of glow','Never runs out if you say thank you.'],['Crystal toadstool','Rings softly when you tell the truth.'],
  ['Paper boat','Still dry. Nobody knows how.'],['Brass hook','Caught one boot and one good story.'],['Reed flute','Frogs know all the words.'],['Pearl lantern','The marsh made it by itself.'],
  ['Frozen leaf','It will not melt, even in soup.'],['Knitted hat','Fits everyone. Suspicious.'],['Ice marble','There is a tiny storm inside.'],['Snow globe','It shows this forest. You are in it.'],
  ['Kite tail','Tully says it is not theirs. It is theirs.'],['Humming pebble','Hums louder near friends.'],['Stone knight','From a very old game of chess.'],['Wind bell','Rings just before something nice.'],
  ['Lamp key','Opens every lamp in the forest but one.'],['Faded photo','A keeper, and a tall friend made of moonlight.'],['Moon coin','Heads: a moon. Tails: also a moon.'],['Keeper’s diary','“It gave its light away so we could get home.”']
].map(([n,d],i)=>({n,d,g:i>>2,r:i%4}));
const SETB=['Chop 5% faster','Lantern lasts 10% longer','Water no longer slows you','Cold no longer drains your lantern','Move 4% faster','Firelight reaches 5% further'];
const NOTE={
  see:['It has two pale eyes','The Hush stands where the light ends and watches.'],
  shine:['It hates to be seen','Hold your lantern on it for about a second and it runs.'],
  gust:['It blows on the fire','If you leave it alone it breathes out, and the fire shrinks.'],
  hunt:['It hears running','In the dark, running feet call it. Walking slowly does not.'],
  lost:['It forgets','Stand still or walk softly and it loses you.'],
  catch:['It only wants the light','It empties your lantern and slips away. It never hurts anyone.'],
  final:['It is missing something','On the last night it steps into the light. There is a hole where its glow should be.'],
  truth:['It was the first lamp','The Hush gave its light away long ago. You gave it back.']};
const HEART={moth:'Silver wick',bark:'Amber glass',thief:'Brass frame',ruin:'First flame'};
const TRAIL=[
  {n:'Quiet woods',d:'Six nights. A good place to start, and gentler until your first win.'},{n:'Whispering woods',d:'The Hush visits more often.'},
  {n:'Restless woods',d:'Snuffers and longshades come early.'},{n:'Howling woods',d:'Two kinds of night at once.'},{n:'Deepest dark',d:'Everything is stronger. Good luck.'}];
const FEAT=[
  ['trees','Fell %n {tree|trees}',[20,60,150,300,500]],['pops','Pop %n night creatures',[15,50,120,240,400]],['hush','Drive back the Hush %n {time|times}',[3,10,25,50,80]],['rescues','Bring %n lost {camper|campers} home',[1,4,8,14,20]],
  ['boxes','Open %n lost {box|boxes}',[2,7,15,30,45]],['stars','Catch %n falling {star|stars}',[1,4,8,16,25]],['lamps','Light %n old {lamp|lamps} in the ruins',[1,2,3,6,9]],['wins','See %n final {dawn|dawns}',[1,2,3,5,8]],
  ['builds','Build or improve %n {thing|things}',[3,12,30,60,100]],['fire','Grow the fire to level %n',[2,3,4,5]],['boss','Send %n big {visitor|visitors} home',[1,2,3,5,8]],['close','Escape the Hush %n {time|times}',[1,3,6,12,20]],
  ['tops','Fully improve %n {building|buildings}',[1,4,8,15,25]],['wood','Feed the fire %n wood',[150,500,1200,2400,4000]],['relit','Bring a cold fire back %n {time|times}',[1,4,8,15,25]],['flares','Pop %n creatures with flares',[3,10,25,50,90]],
  ['tall','Pop %n {longshade|longshades}',[1,12,35,70,110]],['guard','Chase off %n {creature|creatures} out in the woods',[3,20,50,90,140]],['far','Fell %n {tree|trees} in the far woods',[3,30,80,150,240]],['steady','See dawn %n {time|times} with a fire that never went out',[2,8,16,26,38]],
  ['wild','Get through %n nights of rain, fog or wind',[2,5,10,16,24]],['best','Make %n best {friend|friends}',[1,2,4,6,9]]];
const FSP=[4,7,12,18,30];

/* ---------- saved progress ---------- */
const newSave=()=>({v:1,sp:0,runs:0,up:{},role:'camper',roles:{camper:1},with:[],bond:{},keep:{},kp:0,kr:0,foe:{},ev:{},reg:{},note:{},heart:{},c:{},feat:{},trail:1,open:1,end:0,fin:0,best:0,mute:0,seen:{},longBest:0});
const plural=(t,n)=>t.replace('%n',n).replace(/\{(\w+)\|(\w+)\}/,n===1?'$1':'$2');
const count=(s,k,n=1)=>{const S=s.m;S.c[k]=k==='fire'?Math.max(S.c[k]||0,n):(S.c[k]||0)+n;feats(s)};
function feats(s){const S=s.m;for(const [k,txt,ns] of FEAT)for(let i=0;i<ns.length;i++){const id=k+i;if(!S.feat[id]&&(S.c[k]||0)>=ns[i]){S.feat[id]=1;S.sp+=FSP[i];say(s,'feat',{n:plural(txt,ns[i]),sp:FSP[i]})}}}
const note=(s,k)=>{if(!s.m.note[k]){s.m.note[k]=1;say(s,'note',{k})}};
const see=(s,k)=>{if(!s.m.foe[k]){s.m.foe[k]=1;say(s,'foe',{k})}};
const setDone=(S,g)=>[0,1,2,3].every(i=>S.keep[g*4+i]);
const pieces=S=>Object.keys(HEART).filter(k=>S.heart[k]).length;

/* ---------- a run ---------- */
/* how hard each trail really is, and how gentle the first one is: full help until the first win, a little after */
const TLV=[0,1,1.9,2.6,3,3.3],tl=s=>TLV[s.trail]||1;
const EZ={first:1,later:.7,drain:.08,burn:.1,ember:15.5,spawn:.08,last:.38};
const ez=s=>(s.ez||0)*(s.phase==='night'&&s.day>=T.nights?EZ.last:1);
const say=(s,k,o)=>{if(s.ev.length<80)s.ev.push(Object.assign({ev:k},o))};
function rnd(s){let t=s.rs=(s.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}
const rr=(s,a,b)=>a+rnd(s)*(b-a),pick=(s,a)=>a[rnd(s)*a.length|0];
function regionAt(s,x,y){const r=hyp(x,y);if(r<T.edge[1])return 0;const a=Math.atan2(y,x)-s.rot;if(r<T.edge[2])return Math.sin(a)>0?1:2;if(r<T.edge[3])return Math.cos(a)>0?3:4;return 5}
let GRID=new Map();const GS=120,gk=(x,y)=>Math.floor(x/GS)*4096+Math.floor(y/GS);
function buildGrid(s){GRID=new Map();s.trees.forEach(t=>{const k=gk(t.x,t.y);let a=GRID.get(k);if(!a)GRID.set(k,a=[]);a.push(t)})}
function treesNear(x,y,r,f){for(let i=Math.floor((x-r)/GS);i<=Math.floor((x+r)/GS);i++)for(let j=Math.floor((y-r)/GS);j<=Math.floor((y+r)/GS);j++){const a=GRID.get(i*4096+j);if(a)for(const t of a)f(t)}}
function spot(s,r0,r1,gap=0){for(let i=0;i<60;i++){const a=rnd(s)*TAU,r=Math.sqrt(rr(s,r0*r0,r1*r1)),x=Math.cos(a)*r,y=Math.sin(a)*r;let ok=true;treesNear(x,y,34,t=>{if(near(t,{x,y},34))ok=false});if(gap&&ok)for(const o of [...s.box,...s.lost,...s.old])if(near(o,{x,y},gap)){ok=false;break}if(ok)return{x,y}}const a=rnd(s)*TAU,r=(r0+r1)/2;return{x:Math.cos(a)*r,y:Math.sin(a)*r}}

function newRun(S,seed,long){
  const s={v:1,m:S,seed,rs:seed|0,rot:0,mode:'play',long:long?1:0,trail:long?3:S.trail,role:S.role,first:S.runs?0:1,ez:long||S.trail>1?0:S.c.wins?EZ.later:EZ.first,t:0,day:1,phase:'day',pt:T.day1,pd:T.day1,evs:['still'],ev:[],
    fire:{lv:1,fuel:14,grow:0,out:0},st:[0,0,0],bag:[],p:{x:0,y:112,vx:0,vy:0,f:-Math.PI/2,aim:-Math.PI/2,hp:3,ch:100,inv:0,slow:0,noise:0,chop:0,on:0,heal:0},
    trees:[],items:[],box:[],lost:[],old:[],ponds:[],rocks:[],en:[],pr:[],cl:[],crew:[],follow:null,pads:{},posts:[],hush:{st:'off',x:0,y:-900,a:0,t:0,seen:0,gust:0},boss:null,
    gifts:{},offer:null,sp:0,log:{},spawn:0,starT:0,combo:0,comboT:0,tick:{},pop:0,rush:0,tut:0,used:[],stat:{faint:0,felled:0,pops:0,hush:0,resc:0,boss:0,blown:0},wind:0,hint:0};
  s.rot=rnd(s)*TAU;GRID=new Map();
  for(const k of PID)s.pads[k]={lv:0,paid:[0,0,0]};
  const tree=(x,y)=>{const g=regionAt(s,x,y),t={x:Math.round(x),y:Math.round(y),g,hp:REG[g].hp,z:Math.round(rr(s,.85,1.2)*100)/100};s.trees.push(t);const k=gk(t.x,t.y);if(!GRID.has(k))GRID.set(k,[]);GRID.get(k).push(t)};
  for(const [x,y] of [[-150,215],[-95,262],[128,240],[190,196],[20,292],[-215,150],[75,318],[-40,330]])tree(x,y);
  const fill=(r0,r1,n,gap)=>{for(let i=0;i<n*6&&n>0;i++){const a=rnd(s)*TAU,r=Math.sqrt(rr(s,r0*r0,r1*r1)),x=Math.cos(a)*r,y=Math.sin(a)*r;let ok=true;treesNear(x,y,gap,t=>{if(near(t,{x,y},gap))ok=false});if(ok){tree(x,y);n--}}};
  fill(262,425,62,44);fill(440,795,170,52);fill(810,1115,190,58);fill(1130,1410,170,66);
  for(let i=0;i<13;i++){for(let n=0;n<40;n++){const a=s.rot+Math.PI+rnd(s)*Math.PI,r=rr(s,520,720),x=Math.cos(a)*r,y=Math.sin(a)*r,q=rr(s,42,74);if(s.ponds.every(o=>!near(o,{x,y},o.r+q+26))){s.ponds.push({x,y,r:q});break}}}
  for(let i=0;i<26;i++){const a=s.rot+Math.PI/2+rnd(s)*Math.PI,r=rr(s,850,1090);s.rocks.push({x:Math.cos(a)*r,y:Math.sin(a)*r,r:rr(s,16,28)})}
  s.trees=s.trees.filter(t=>s.ponds.every(o=>!near(o,t,o.r+6))&&s.rocks.every(o=>!near(o,t,o.r+16)));buildGrid(s);
  for(let i=0;i<3;i++){const a=s.rot+i*TAU/3+rr(s,-.4,.4),r=rr(s,1240,1340);s.old.push({x:Math.cos(a)*r,y:Math.sin(a)*r,lit:0,p:0})}
  /* lost campers: one per ring, new faces first */
  const free=CID.filter(k=>!S.with.includes(k)),fresh_=free.filter(k=>!S.bond[k]),known=free.filter(k=>S.bond[k]);
  const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(s)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  shuf(fresh_);shuf(known);let order=S.runs?[...fresh_.slice(0,2),...known,...fresh_.slice(2)].slice(0,3):['pip','marlo','june'];
  [[300,390],[600,740],[880,1060]].forEach(([a,b],i)=>{if(!order[i])return;const o=i===0&&s.first?{x:-250,y:-235}:spot(s,a,b,120);s.lost.push({...o,id:order[i],ring:i+1,got:0,p:0});if(i)guard(s,o,i)});
  box(s,1);for(let i=0;i<3;i++)box(s,2);for(let i=0;i<3;i++)box(s,3);for(let i=0;i<4;i++)box(s,4);
  stock(s,1);
  /* the nights: one kind each, a big visitor on night 3, the Hush on night 6 */
  const pool=shuf(['rain','fog','swarm','wind','ribbon']),nice=shuf(['stars','moths']);s.plan=['still',nice[0],'boss',pool[0],pool[1],'final'];
  if(s.trail>=4){s.plan2=[null,pool[2],null,pool[3],pool[4],null]}
  const bs=['moth','bark','thief'],miss=bs.find(k=>!S.heart[k]);s.bossId=s.trail<4&&!S.heart[bs[s.trail-1]]?bs[s.trail-1]:s.trail>3&&miss?miss:pick(s,bs);
  s.st[0]=(S.up.store||0)*5;
  if(s.role==='tink'){s.pads.bench.lv=1;s.st[1]=8;s.st[2]=4}
  for(const k of S.with){s.crew.push({id:k})}
  s.bag=s.first?[[0,1],[0,1],[0,1],[0,1]]:[[0,1],[0,1],[0,1],[0,1],[0,1],[0,1]];
  derive(s);s.p.hp=s.d.hp;s.p.ch=s.d.ch;feats(s);return s}
function guard(s,o,ring){const g=regionAt(s,o.x,o.y),k=['gloam','puff','snap','frost','echo','tall'][g],n=ring>=3?2:ring;for(let i=0;i<n;i++){const a=rnd(s)*TAU;foe(s,k,o.x+Math.cos(a)*48,o.y+Math.sin(a)*48,1)}}
function foe(s,k,x,y,g){const f=FOE[k],h=f.hp*(g?1:1+.06*(s.day-1))*(1+.2*(tl(s)-1));const e={k,x,y,hp:h,mx:h,a:rnd(s)*TAU,t:rnd(s)*2,lit:0,st:0};if(g){e.g=1;e.hx=x;e.hy=y}s.en.push(e);return e}
function box(s,ring){const o=spot(s,ring===1?290:T.edge[ring-1]+60,T.edge[ring]-50,120);s.box.push({...o,ring,p:0});if(ring>1)guard(s,o,ring-1)}
/* scattered things to pick up: 1 tin, 2 glow, 3 berries */
function stock(s,k){const want=[[1,1,7],[3,1,3],[1,2,12],[2,2,14],[3,2,4],[1,3,14],[2,3,6],[3,3,4],[1,4,16],[2,4,8],[3,4,4]];
  for(const [it,ring,n] of want){let have=0;for(const i of s.items)if(i.k===it&&i.ring===ring)have++;for(let i=have;i<Math.ceil(n*k);i++){let o;for(let q=0;q<12;q++){o=spot(s,ring===1?235:T.edge[ring-1]+15,T.edge[ring]-20);const g=regionAt(s,o.x,o.y);if(it!==2||g===1||g===5||g===2)break}s.items.push({...o,k:it,ring})}}}
const bondLv=(S,k)=>clamp(1+((S.bond[k]||1)>=3)+((S.bond[k]||1)>=7),1,3);
const has=(s,k)=>{for(const c of s.crew)if(c.id===k)return bondLv(s.m,k);return 0};
function derive(s){
  const S=s.m,g=s.gifts,P=k=>s.pads[k].lv,U=k=>S.up[k]||0,G=k=>g[k]||0,r=s.role,B=(k,a)=>{const b=has(s,k);return b?a[b-1]:0},Q=i=>setDone(S,i)?1:0;
  s.d={
    chop:(1+.3*P('bench'))*(1+.1*U('glove'))*(1+.2*G('edge'))*(r==='wood'?1.35:r==='fire'?.88:1)*(1+.05*Q(0)),
    bag:T.bag+5*P('pack')+2*U('sack')+4*G('deep')+(r==='wood'?3:r==='scout'?-2:0),
    spd:T.speed*(1+.08*G('step'))*(1+B('tully',[.06,.09,.12]))*(r==='scout'?1.12:r==='wood'?.96:1)*(1+.04*Q(4)),
    hp:T.hp+P('pot')+U('heart')+G('sock')+(r==='camper'?1:r==='lamp'?-1:0),
    pow:(1+.22*P('lamp'))*(1+.2*G('wick'))*(1+B('sable',[.15,.22,.3]))*(r==='lamp'?1.2:1),
    len:T.beam*(1+.1*P('lamp'))*(r==='lamp'?1.08:1),cone:T.cone*(r==='lamp'?1.3:1),
    ch:T.charge*(1+.15*U('wick'))*(1+.35*G('tank'))*(r==='tink'?.8:1)*(1+.1*Q(1)),
    drain:(1-.14*P('tarp'))*(1-.05*U('hearth'))*Math.pow(.9,G('slow'))*(r==='fire'?.82:1)*(P('beacon')?.5:1),
    feed:T.woodFuel*(1+.2*G('dry'))*(r==='fire'?1.15:1),
    light:(1+.1*G('wide'))*(1+.05*Q(5)),
    cost:1-B('bram',[.15,.22,.3]),quiet:r==='scout'||G('soft')>0,dry:Q(2),warm:Q(3)}
  while(s.posts.length<P('posts')*2){const i=s.posts.length,a=[.35,3.5,1.9,5.05,1.12,4.25][i];s.posts.push({x:Math.cos(a)*200,y:Math.sin(a)*200,on:1})}
  s.p.hp=Math.min(s.p.hp,s.d.hp)}
const isEv=(s,k)=>s.phase==='night'&&s.evs.includes(k);
function lightR(s){const f=s.fire;if(f.fuel<=0)return 46;return T.light[f.lv]*(.5+.5*clamp(f.fuel/70,0,1))*s.d.light*(isEv(s,'fog')?.8:1)*(s.dim||1)}
function lit(s,x,y){const R=lightR(s);if(x*x+y*y<R*R)return true;for(const p of s.posts)if(p.on&&(x-p.x)**2+(y-p.y)**2<3600)return true;return false}
const cost=(s,k)=>{const c=PAD[k].c[s.pads[k].lv];return c&&c.map(v=>Math.ceil(v*s.d.cost))};
const padOpen=(s,k)=>s.fire.lv>=PAD[k].lv&&s.pads[k].lv<PAD[k].c.length;
const canBuild=(s,k)=>{if(!padOpen(s,k))return false;const c=cost(s,k),q=s.pads[k].paid;return c.every((v,i)=>v-q[i]<=s.st[i])};
/* each time the fire goes out, the embers last less long */
const emberT=s=>Math.max(6,T.lastEmber-2*((s.relit||1)-1))+EZ.ember*ez(s);
const gentle=s=>s.first&&s.day===1;
function burn(s,n,why,x,y){n*=1-EZ.burn*ez(s);if(gentle(s))n*=.5;s.fire.fuel=Math.max(gentle(s)?14:0,s.fire.fuel-n);say(s,'burn',{n:Math.round(n),why,x,y})}
function shove(s,x,y){const p=s.p,a=Math.atan2(p.y-y,p.x-x);p.inv=1.5;p.vx=Math.cos(a)*330;p.vy=Math.sin(a)*330}
function hurt(s,x,y,why){const p=s.p;if(p.inv>0)return false;p.hp--;p.inv=1.5;const a=Math.atan2(p.y-y,p.x-x);p.vx=Math.cos(a)*330;p.vy=Math.sin(a)*330;say(s,'hurt',{why});if(p.hp<=0)faint(s);return true}
function faint(s){const p=s.p;s.stat.faint++;if(s.bag.length)s.items.push({x:p.x,y:p.y,k:9,bag:s.bag,ring:0});s.bag=[];if(s.follow!=null){const l=s.lost[s.follow];l.got=0;l.p=0;s.follow=null}
  say(s,'faint',{x:p.x,y:p.y});p.x=0;p.y=72;p.vx=p.vy=0;p.hp=Math.max(1,Math.ceil(s.d.hp/2));p.inv=2.5;p.slow=0;burn(s,14,'faint',0,0);if(s.hush.st==='hunt'){s.hush.st='away';s.hush.t=6}}
function gain(s,k,v,n,x,y){let g=0;for(let i=0;i<n&&s.bag.length<s.d.bag;i++){s.bag.push([k,v]);g++}if(g)say(s,'get',{k:k,n:g,v,x,y});return g}
function keepsake(s,g,x,y,sure){const S=s.m;S.kp++;const p=.34+.08*(S.up.charm||0);if(!sure&&S.kp<3&&rnd(s)>p)return null;S.kp=0;S.kr++;
  let r=0,q=rnd(s)*100;while(r<3&&(q-=KW[r])>=0)r++;if(S.kr>=6&&r<2)r=2;if(r>=2)S.kr=0;
  if(g<0)g=rnd(s)*6|0;const id=g*4+r,dup=!!S.keep[id];S.keep[id]=(S.keep[id]||0)+1;if(dup)s.sp+=2+r*3;const set=!dup&&setDone(S,g);if(set)derive(s);say(s,'keep',{id,dup,sp:2+r*3,x,y,set});return id}
function popFoe(s,e,i,by){s.en.splice(i,1);s.stat.pops++;s.combo=s.comboT>0?s.combo+1:1;s.comboT=3.2;const gl=(e.k==='tall'?3:1)*(isEv(s,'ribbon')?2:1)+(s.combo%5===0?2:0);
  s.st[2]+=gl;see(s,e.k);say(s,'pop',{x:e.x,y:e.y,t:e.k,c:s.combo,g:gl,by});count(s,'pops');if(e.k==='tall')count(s,'tall');if(e.g)count(s,'guard');
  if(e.k==='puff')s.cl.push({x:e.x,y:e.y,t:3,r:46});if(e.k==='echo'){s.p.noise=1.2;s.hush.hx=e.x;s.hush.hy=e.y}}

function endDay(s){s.phase='night';const n=s.day,i=(n-1)%6;let k=s.plan[i];if(s.long&&n>5){k=n%3===0?'boss':pick(s,['rain','fog','swarm','wind','ribbon','stars','moths'])}
  s.evs=[k==='boss'||k==='final'?'still':k];if(s.plan2&&s.plan2[i])s.evs.push(s.plan2[i]);if(s.long&&n>9)s.evs.push(pick(s,['rain','fog','swarm','wind']));
  s.pd=s.pt=k==='boss'?T.bossNight:k==='final'&&!s.long?T.lastNight:T.night;s.low=99;s.outs=0;s.spawn=k==='final'?5:n===1?5:4;s.starT=6;s.starN=(isEv(s,'stars')?5:0)+has(s,'odette')+(s.gifts.star||0);s.posts.forEach(p=>p.on=1);
  const h=s.hush;h.st='away';h.fin=0;h.seen=0;h.t=n===1?(s.first?15:12):k==='final'?3:k==='boss'?24:7;h.x=0;h.y=-1200;
  if(k==='boss')newBoss(s,s.long&&n>3?pick(s,['moth','bark','thief']):s.bossId);
  if(k==='final'&&!s.long){h.fin=1;h.fh=2.6+.5*s.trail;h.fm=h.fh}
  for(const e of s.evs)s.m.ev[e]=1;say(s,'night',{n,k,evs:s.evs})}
function newBoss(s,id){const a=rnd(s)*TAU,h=BOSS[id].hp*(1+.22*(tl(s)-1))*(s.long?1+.12*(s.day-3):1);s.boss={id,x:Math.cos(a)*420,y:Math.sin(a)*420,a,hp:h,mx:h,st:'in',t:0,q:0,carry:0,lit:0,ring:0};s.m.foe[id]=1;say(s,'boss',{id})}
function dawn(s){
  if(s.due){s.sp+=s.due;s.due=0}
  s.log.nights=(s.log.nights||0)+1;s.m.best=Math.max(s.m.best,s.day);if(!s.outs)count(s,'steady');if(s.evs.some(e=>e==='rain'||e==='fog'||e==='wind'))count(s,'wild');if(s.long)s.m.longBest=Math.max(s.m.longBest,s.day);
  for(const e of s.en)if(!e.g)say(s,'fade',{x:e.x,y:e.y});s.en=s.en.filter(e=>e.g);giveBack(s,s.boss);s.boss=null;s.pr=[];s.hush.st='off';s.dim=1;
  s.items=s.items.filter(i=>i.k!==4);s.p.hp=Math.min(s.d.hp,s.p.hp+1);s.p.ch=s.d.ch;
  if(!s.long&&s.day>=T.nights)return win(s,0);
  const close=s.low<16&&s.day>1;s.day++;s.phase='day';s.pt=s.pd=T.day;s.evs=['still'];
  const w=has(s,'pip'),f=has(s,'fitch'),q=[0,0,0];if(w)q[0]+=[6,9,12][w-1];if(f)q[1]+=[4,6,8][f-1];q[2]+=s.pads.garden.lv*5;for(let i=0;i<3;i++)s.st[i]+=q[i];
  for(const t of s.trees)if(t.hp<=0&&rnd(s)<.7&&!near(t,s.p,40))t.hp=REG[t.g].hp;
  stock(s,.8);for(let r=1;r<=4;r++){const n=s.box.filter(b=>b.ring===r).length;if(n<(r===1?1:2))box(s,r)}
  offer(s);s.mode='gift';say(s,'dawn',{q,n:s.day-1,close})}
function offer(s){const n=s.m.up.four?4:3,o=[];const rares=Object.keys(GIFT).some(k=>GIFT[k].r===1&&(s.gifts[k]||0)<GIFT[k].m);for(let i=0;i<90&&o.length<n;i++){const z=rnd(s),r=z<.06?2:z<.3||s.dry>=2&&!o.length&&rares?1:0,l=Object.keys(GIFT).filter(k=>GIFT[k].r===r&&!o.includes(k)&&!GIFT[k].x&&(s.gifts[k]||0)<GIFT[k].m);if(l.length)o.push(pick(s,l))}
  /* when everything rare or useful is taken there is still something to choose */
  const left=Object.keys(GIFT).filter(k=>GIFT[k].r&&(s.gifts[k]||0)<GIFT[k].m&&!o.includes(k));for(const k of [...(s.dry>=2&&!o.some(k=>GIFT[k].r)?left:[]),'purse','feast','pile','tins'])if(o.length<n&&!o.includes(k))o.push(k);s.dry=o.some(k=>GIFT[k].r)?0:(s.dry||0)+1;s.offer=o}
function takeGift(s,i){const k=s.offer&&s.offer[i];if(!k||s.mode!=='gift')return;s.gifts[k]=(s.gifts[k]||0)+1;if(k==='pile')s.st[0]+=18;if(k==='tins'){s.st[1]+=7;s.st[2]+=4}if(k==='purse')s.sp+=8;if(k==='feast'){s.p.hp=s.d.hp;s.p.ch=s.d.ch;s.p.dry=0}derive(s);if(k==='sock')s.p.hp=s.d.hp;if(k==='tank')s.p.ch=s.d.ch;s.offer=null;s.mode='play';say(s,'gift',{id:k})}
function win(s,truth){if(s.mode==='won')return;if(s.due){s.sp+=s.due;s.due=0}s.mode='won';s.truth=truth;s.m.c.wins=(s.m.c.wins||0);count(s,'wins');if(truth){s.log.nights=(s.log.nights||0)+1;s.m.end=1;s.m.fin=1;note(s,'truth')}if(s.trail>=s.m.open&&s.trail<5&&!s.long){s.m.open=s.trail+1;s.newTrail=1;s.m.trail=s.m.open}say(s,'won',{truth})}
/* what a finished run is worth */
function tally(s){const n=s.log.nights||0,r=[['Nights lasted',n,n*5],['Campers brought home',s.stat.resc,s.stat.resc*6],['Fire level',s.fire.lv,(s.fire.lv-1)*2],['Hush driven back',s.stat.hush,Math.min(20,s.stat.hush)],['Found on the way','',s.sp]];
  if(s.stat.boss)r.push(['Big visitors',s.stat.boss,s.stat.boss*12]);if(s.mode==='won')r.push([s.truth?'The light returned':'The final dawn','',s.truth?150:25]);const m=1+.25*(s.trail-1);let sum=0;for(const q of r)sum+=q[2];return{rows:r,mult:m,total:Math.round(sum*m)}}
function bank(s){if(s.banked)return 0;s.banked=1;const t=tally(s).total;s.m.sp+=t;if(t||s.log.nights||s.fire.lv>1)s.m.runs++;return t}

function step(s,ix,iy,dt){
  if(s.mode!=='play')return;
  const p=s.p,d=s.d,f=s.fire,night=s.phase==='night';s.t+=dt;
  /* clock */
  const old=s.pt;s.pt-=dt;if(!night&&old>12&&s.pt<=12)say(s,'dusk',{});
  if(s.pt<=0){if(night){dawn(s);return}endDay(s)}
  const R=lightR(s),pd=hyp(p.x,p.y),inCamp=pd<T.camp;
  /* moving */
  const g=regionAt(s,p.x,p.y);if(s.reg!==g){s.reg=g;const nw=!s.m.reg[REG[g].id];s.m.reg[REG[g].id]=1;say(s,'region',{g,nw})}
  let im=hyp(ix,iy);if(im>1){ix/=im;iy/=im;im=1}
  let wet=false;if(!d.dry&&g===2)for(const o of s.ponds)if(near(o,p,o.r-6))wet=true;s.wet=wet;
  let v=d.spd*(1-.12*Math.min(1,s.bag.length/d.bag))*(wet?.52:1)*(p.slow>0?.58:1);for(const c of s.cl)if(near(c,p,c.r))v*=.6;
  const kf=1-Math.exp(-(p.inv>1.2?4:13)*dt);p.vx+=(ix*v-p.vx)*kf;p.vy+=(iy*v-p.vy)*kf;
  if(g===4){s.wind=Math.sin(s.t*.5)*Math.max(0,Math.sin(s.t*1.7))*46;p.x+=s.wind*dt}else s.wind=0;
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(im>.08)p.f=Math.atan2(iy,ix);p.inv=Math.max(0,p.inv-dt);p.slow=Math.max(0,p.slow-dt);
  treesNear(p.x,p.y,26,t=>{if(t.hp<=0)return;const x=p.x-t.x,y=p.y-t.y,q=hyp(x,y)||1;if(q<21){p.x=t.x+x/q*21;p.y=t.y+y/q*21}});
  if(g===4)for(const o of s.rocks){const x=p.x-o.x,y=p.y-o.y,q=hyp(x,y)||1,m=o.r+10;if(q<m){p.x=o.x+x/q*m;p.y=o.y+y/q*m}}
  {/* the fire keeps everyone at arm's length, a bit more from below so nobody stands in the flames */const a=50+2*f.lv,b=p.y>0?72+f.lv:54+2*f.lv,q=hyp(p.x/a,p.y/b);if(q<1){if(q<.01){p.x=0;p.y=b}else{p.x/=q;p.y/=q}}}
  const E=T.edge[f.lv]-14,q0=hyp(p.x,p.y);if(q0>E){p.x*=E/q0;p.y*=E/q0;if(s.hint<=0){s.hint=4;say(s,'edge',{})}}s.hint-=dt;
  /* noise only matters in the dark */
  const inLight=lit(s,p.x,p.y);s.safe=inLight;p.noise=Math.max(0,p.noise-dt);if(night&&!inLight&&im>T.walk&&!d.quiet)p.noise=.35;
  /* chop the nearest tree */
  let near1=null,nd=T.reach;if(pd>150&&s.bag.length<d.bag)treesNear(p.x,p.y,T.reach,t=>{if(t.hp>0){const q=hyp(t.x-p.x,t.y-p.y);if(q<nd){nd=q;near1=t}}});
  s.ct=near1?1:0;if(near1){p.tx=near1.x;p.ty=near1.y;p.chop-=dt*d.chop;if(p.chop<=0){p.chop=T.chop;near1.hp--;if(night&&!d.quiet)p.noise=.6;
    if(near1.hp<=0){near1.hp=0;const G=REG[near1.g];s.stat.felled++;count(s,'trees');if(near1.g>2)count(s,'far');say(s,'fell',{x:near1.x,y:near1.y,g:near1.g});gain(s,0,G.v,G.logs,near1.x,near1.y);s.tr=(s.tr||0)+1;if(s.tr>=9||rnd(s)<.09){s.tr=0;let k=rnd(s)*3|0;if(k===1&&p.hp>=d.hp)k=2;if(k===0)s.st[2]+=3;else if(k===1)p.hp++;else s.sp+=1;say(s,'treat',{k,x:near1.x,y:near1.y})}if(s.bag.length>=d.bag)say(s,'full',{})}else say(s,'hit',{x:near1.x,y:near1.y,g:near1.g})}}else p.chop=Math.min(p.chop,.12);
  /* pick things up */
  for(let i=s.items.length-1;i>=0;i--){const o=s.items[i];if(Math.abs(o.x-p.x)>60||Math.abs(o.y-p.y)>60)continue;const q=hyp(o.x-p.x,o.y-p.y);if(q>32)continue;
    if(o.k===1||o.k===2){if(gain(s,o.k,1,o.ring>1?2:1,o.x,o.y))s.items.splice(i,1)}
    else if(o.k===3){if(p.hp<d.hp){p.hp++;s.items.splice(i,1);say(s,'heal',{x:o.x,y:o.y})}else if(!(s.tick.berry>s.t)){s.tick.berry=s.t+9;say(s,'ripe',{x:o.x,y:o.y})}}
    else if(o.k===4){s.items.splice(i,1);s.sp+=4;s.st[2]+=3;count(s,'stars');say(s,'star',{x:o.x,y:o.y});keepsake(s,-1,o.x,o.y)}
    else if(o.k===9){s.bag=s.bag.concat(o.bag).slice(0,d.bag);s.items.splice(i,1);say(s,'bagback',{x:o.x,y:o.y})}}
  /* lost boxes */
  for(let i=s.box.length-1;i>=0;i--){const b=s.box[i];if(near(b,p,40)){b.p+=dt/(1-[0,.3,.5,.7][has(s,'wren')]);if(b.p>.8){s.box.splice(i,1);let kd=rnd(s)*5|0;if(kd===s.lastBox)kd=(kd+1)%5;s.lastBox=kd;const q=[0,0,0];let ex='';if(kd===0){q[1]=3+b.ring*2}else if(kd===1){q[2]=4+b.ring*2;q[1]=1+b.ring}else if(kd===2){q[0]=8+b.ring*5;q[1]=1+b.ring}else if(kd===3){q[1]=1+b.ring;q[2]=b.ring;ex='heart';p.hp=d.hp;p.ch=d.ch}else{q[1]=2+b.ring;ex='spark';s.sp+=3+b.ring}
      for(let j=0;j<3;j++)s.st[j]+=q[j];count(s,'boxes');say(s,'box',{x:b.x,y:b.y,q,ex,sp:3+b.ring});keepsake(s,regionAt(s,b.x,b.y),b.x,b.y)}}else b.p=Math.max(0,b.p-dt)}
  /* old lamps in the ruins */
  if(g===5)for(const o of s.old)if(!o.lit){if(near(o,p,48)){o.p+=dt;if(o.p>2.2){o.lit=1;s.sp+=5;count(s,'lamps');const n=s.old.filter(q=>q.lit).length;say(s,'oldlamp',{x:o.x,y:o.y,n});if(n===3){if(!s.m.heart.ruin&&s.trail>=3)piece(s,'ruin');else s.sp+=20}}}else o.p=Math.max(0,o.p-dt)}
  /* rescues */
  if(s.follow==null){for(let i=0;i<s.lost.length;i++){const l=s.lost[i];if(!l.got&&near(l,p,46)){l.p+=dt;if(l.p>1){l.got=1;s.follow=i;say(s,'found',{id:l.id,x:l.x,y:l.y})}break}else if(!l.got)l.p=Math.max(0,l.p-dt)}}
  else{const l=s.lost[s.follow],q=hyp(l.x-p.x,l.y-p.y);l.wx=l.wx??l.x;l.wy=l.wy??l.y;if(q>30){const w=Math.min(1,(q-30)*6*dt/q);l.x+=(p.x-l.x)*w;l.y+=(p.y-l.y)*w}
    if(inCamp&&pd<150){l.got=2;s.follow=null;s.crew.push({id:l.id,x:l.x,y:l.y});const S=s.m,nw=!S.bond[l.id];const b0=nw?0:bondLv(S,l.id);S.bond[l.id]=(S.bond[l.id]||0)+1;if(b0===2&&bondLv(S,l.id)===3)count(s,'best');s.stat.resc++;derive(s);count(s,'rescues');say(s,'rescued',{id:l.id,nw,x:l.x,y:l.y})}}
  /* bag into the stash */
  if(inCamp&&s.bag.length){s.tick.bag=(s.tick.bag||0)-dt;if(s.tick.bag<=0){s.tick.bag=.045;const [k,v]=s.bag.pop();s.st[k]+=v;say(s,'stash',{k,v,left:s.bag.length})}}
  /* feed the fire */
  s.tick.feed=(s.tick.feed||0)-dt;
  if(pd<T.feed&&s.st[0]>0&&s.tick.feed<=0&&!(f.lv>=5&&f.fuel>96)){const n=Math.min(s.st[0],Math.max(1,Math.floor(s.st[0]/18)));s.tick.feed=.1;s.st[0]-=n;const cold=f.fuel<=0;f.fuel=Math.min(100,f.fuel+n*d.feed);f.out=0;say(s,'feed',{n,cold});count(s,'wood',n);if(cold)count(s,'relit');if(s.tut===0)s.tut=1;
    if(f.lv<5){f.grow+=n;if(f.grow>=T.grow[f.lv]){f.grow-=T.grow[f.lv];f.lv++;f.fuel=100;if(s.tut<2)s.tut=2;count(s,'fire',f.lv);say(s,'level',{lv:f.lv})}}}
  /* build on a pad by standing still on it */
  s.on=null;s.by=null;{let bd=62;for(const k of PID)if(f.lv>=PAD[k].lv){const q=hyp(PAD[k].x-p.x,PAD[k].y-p.y);if(q<bd){bd=q;s.by=k}}}for(const k of PID){const b=PAD[k];if(s.fire.lv>=b.lv&&near(b,p,T.pad)){s.on=k;break}}
  if(s.on&&im<.2&&padOpen(s,s.on)){const o=s.pads[s.on],c=cost(s,s.on);s.tick.pad=(s.tick.pad||0)-dt;s.dwell=(s.dwell||0)+dt;
    if(s.dwell>.25&&s.tick.pad<=0){s.tick.pad=.05;let left=0,moved=0;for(let i=0;i<3;i++){const need=c[i]-o.paid[i];if(need>0&&s.st[i]>0){const n=Math.min(need,s.st[i],Math.max(1,Math.ceil(c[i]/14)));o.paid[i]+=n;s.st[i]-=n;moved++;say(s,'pay',{k:i,id:s.on})}left+=Math.max(0,c[i]-o.paid[i])}
      if(left<=0){o.lv++;o.paid=[0,0,0];derive(s);if(s.on==='pot')p.hp=d.hp+1>s.d.hp?s.d.hp:p.hp+1;count(s,'builds');if(o.lv>=PAD[s.on].c.length)count(s,'tops');s.dwell=-.6;say(s,'built',{id:s.on,lv:o.lv})}else if(!moved&&!s.short){s.short=1;say(s,'short',{id:s.on,need:c.map((v,i)=>Math.max(0,v-o.paid[i]-s.st[i]))})}}}
  else{s.dwell=0;s.short=0}
  /* burning down */
  let dr=(night?T.drainNight*(1+.23*(s.day-1)):T.drainDay)*d.drain*(1+.11*(tl(s)-1))*(1+.13*(f.lv-1));if(isEv(s,'rain'))dr*=[1.7,1.25,1][s.pads.tarp.lv];dr*=1-EZ.drain*ez(s);if(s.tut===0)dr=.2;if(night&&s.hush.fin===4)dr=0;
  f.fuel=Math.max(gentle(s)?14:0,f.fuel-dr*dt);if(night)s.low=Math.min(s.low??99,f.fuel);
  if(f.fuel<=0){if(!f.out){f.out=1e-6;s.outs=1;s.relit=(s.relit||0)+1;say(s,'out',{})}f.out+=dt;if(s.gifts.ember>0&&f.out>1.5){s.gifts.ember=0;s.emberUsed=1;f.fuel=55;f.out=0;say(s,'relight',{})}else if(f.out>emberT(s)){s.mode='over';say(s,'over',{});return}}
  /* healing in camp */
  if(inCamp&&p.hp<d.hp){const j=has(s,'june'),rate=(j?1/[14,11,8][j-1]:0)+(s.pads.pot.lv?1/(22-6*s.pads.pot.lv):0)+1/40;p.heal+=dt*rate;if(p.heal>=1){p.heal=0;p.hp++;say(s,'heal',{x:p.x,y:p.y})}}
  s.comboT-=dt;if(s.tick.flare>0)s.tick.flare-=dt;
  beam(s,dt,night,inLight,g);foes(s,dt,night,R);if(night)hush(s,dt,R,inLight);if(s.boss)boss(s,dt,R);if(s.mode!=='play')return;helpers(s,dt,night,R);
}
function piece(s,k){s.m.heart[k]=1;say(s,'piece',{id:k,n:pieces(s.m)})}
const hushHere=h=>h.st==='stalk'||h.st==='hunt'||h.st==='final';
function beam(s,dt,night,inLight,g){
  const p=s.p,d=s.d;let best=null,bd=d.len+16;const consider=o=>{const q=hyp(o.x-p.x,o.y-p.y);if(q<bd&&Math.abs(turn(p.f,Math.atan2(o.y-p.y,o.x-p.x)))<2){bd=q;best=o}};
  for(const e of s.en)if(!(e.k==='snap'&&e.st===0))consider(e);if(s.boss&&s.boss.st!=='gone')consider(s.boss);if(night&&hushHere(s.hush)){const o=bd;bd=d.len+16;const b0=best;best=null;consider(s.hush);if(!best){best=b0;bd=o}}
  const want=best?Math.atan2(best.y-p.y,best.x-p.x):p.f;p.aim+=clamp(turn(p.aim,want),-8*dt,8*dt);
  if(p.ch>=d.ch*.15)p.dry=0;p.on=p.ch>0&&!p.dry&&(best||(night)||g===5)?1:0;
  const cold=g===3&&!d.warm?2:1,pd=hyp(p.x,p.y);let hit=false;
  const inCone=(o,back)=>{const q=hyp(o.x-p.x,o.y-p.y);if(q>(back?d.len*.7:d.len)+8)return false;const a=Math.atan2(o.y-p.y,o.x-p.x);return Math.abs(turn(p.aim+(back?Math.PI:0),a))<d.cone+Math.min(.5,10/Math.max(q,1))};
  const on=o=>p.on&&(inCone(o)||(s.gifts.back&&inCone(o,1)));
  for(let i=s.en.length-1;i>=0;i--){const e=s.en[i];e.lit=0;if(e.k==='snap'&&e.st===0)continue;if(on(e)){e.lit=1;hit=true;e.hp-=d.pow*dt;if(e.hp<=0)popFoe(s,e,i,'beam')}}
  const b=s.boss;if(b){b.lit=0;if(b.st!=='gone'&&on(b)){b.lit=1;hit=true;const m=b.id==='bark'?(b.st==='open'?1.5:.12):1;b.hp-=d.pow*dt*m;b.q+=d.pow*dt;if(b.hp<=0)bossDone(s)}}
  const h=s.hush;h.lit=0;if(night&&hushHere(h)&&on(h)){h.lit=1;hit=true}
  if(p.on)p.ch-=dt*cold*(hit?T.useHit:inLight?0:T.useDark);
  p.ch+=dt*(pd<96?55:inLight&&pd<T.camp+40?(hit?0:7):night?0:4);if(p.ch<=0){if(p.on)say(s,'dry',{});p.ch=0;p.dry=1}p.ch=Math.min(p.ch,d.ch)}
function foes(s,dt,night,R){
  const p=s.p,slowF=[1,.72,.5][s.pads.fence.lv],TF=(1+.15*(tl(s)-1))*(1+.17*Math.max(0,s.day-2));
  for(let i=s.cl.length-1;i>=0;i--)if((s.cl[i].t-=dt)<=0)s.cl.splice(i,1);
  for(let i=s.pr.length-1;i>=0;i--){const o=s.pr[i];o.x+=o.vx*dt;o.y+=o.vy*dt;o.t-=dt;if(near(o,p,17)){p.slow=2;s.pr.splice(i,1);say(s,'chill',{});hurt(s,o.x,o.y,'frost')}else if(o.t<=0)s.pr.splice(i,1)}
  if(night){let n=0;for(const e of s.en)if(!e.g)n++;s.spawn-=dt;
    if(s.spawn<=0&&s.pt>4&&n<T.cap&&s.hush.fin!==4){const D=s.day+(tl(s)-1)*.7,sw=isEv(s,'swarm'),a=rnd(s)*TAU,q=rnd(s),k=D>=3.6&&q<.05+.025*D?'tall':D>=2&&q<.42?'snuf':'gloam';const m=sw?3:D>=4?2:1;for(let j=0;j<m;j++){const b=a+(j-(m-1)/2)*.22,r=Math.max(R,190)+150+rnd(s)*40;foe(s,sw&&k==='tall'?'gloam':k,Math.cos(b)*r,Math.sin(b)*r)}
      s.spawn=Math.max(.9,(s.day===1?4:4.4-.34*D))*(sw?1.35:1)*(m===2?1.45:1)*(s.boss?1.8:1)*(1+EZ.spawn*ez(s))*rr(s,.8,1.2)}
    if(s.starN>0&&(s.starT-=dt)<=0){s.starT=5.5;s.starN--;const a=rnd(s)*TAU,r=Math.min(T.edge[s.fire.lv]-30,R+rr(s,60,170));s.items.push({x:Math.cos(a)*r,y:Math.sin(a)*r,k:4,ring:0});say(s,'fall',{x:Math.cos(a)*r,y:Math.sin(a)*r})}
    if(isEv(s,'moths')){s.tick.moth=(s.tick.moth||0)+dt;if(s.tick.moth>3.5){s.tick.moth=0;s.st[2]++;say(s,'moth',{})}}}
  for(let i=s.en.length-1;i>=0;i--){const e=s.en[i],F=FOE[e.k];let dx=p.x-e.x,dy=p.y-e.y,q=hyp(dx,dy)||1;if(e.g&&q>520)continue;e.t+=dt;
    if(q<170)see(s,e.k);let v=F.v*(e.lit?.4:1),tx=0,ty=0,chase=true;
    if(e.g){const far=hyp(e.x-e.hx,e.y-e.hy);if(q<138&&far<210&&!e.back&&!(s.safe&&night)){tx=p.x;ty=p.y;e.mad=1}else{e.mad=0;if(far>14){tx=e.hx;ty=e.hy;e.back=far>40}else{e.back=0;v=0}}}
    else if(!s.safe&&q<150){tx=p.x;ty=p.y}
    else{const r=hyp(e.x,e.y);if(e.k==='snuf'){for(const o of s.posts)if(o.on&&near(o,e,90)){tx=o.x;ty=o.y;if(near(o,e,16)){o.on=0;say(s,'snuff',{x:o.x,y:o.y})}break}}
      if(r<R)v*=.62*slowF;for(const o of s.posts)if(o.on&&near(o,e,60)){v*=.55;e.hp-=.32*dt}
      if(e.hp<=0){popFoe(s,e,i,'post');continue}
      if(r<30){if(s.gifts.toast&&(s.tick.toast||0)<=0){s.tick.toast=6;popFoe(s,e,i,'fire')}else{burn(s,F.hit*TF,e.k,e.x,e.y);s.en.splice(i,1);s.stat.blown++}continue}}
    if(e.k==='puff')v*=Math.max(0,Math.sin(e.t*7))*1.7;
    if(e.k==='snap'){if(e.st===0){v=0;if(e.g&&q<98&&!(s.safe&&night)){e.st=1;e.t=0;e.dx=dx/q;e.dy=dy/q;say(s,'lunge',{x:e.x,y:e.y})}}
      else if(e.st===1){v=0;if(e.t>.42){e.x+=e.dx*F.v*dt;e.y+=e.dy*F.v*dt}if(e.t>1){e.st=2;e.t=0}}else{v=0;if(e.t>2){e.st=0}}}
    if(e.k==='frost'&&e.mad){if(q<112)v*=-.7;if(e.t>2.5){e.t=0;s.pr.push({x:e.x,y:e.y,vx:dx/q*150,vy:dy/q*150,t:1.6});say(s,'throw',{x:e.x,y:e.y})}}
    dx=tx-e.x;dy=ty-e.y;const m=hyp(dx,dy)||1;let ux=dx/m,uy=dy/m;
    if(e.k==='echo'&&e.mad){const w=Math.sin(e.t*.8)>.2?.35:1.2,c=ux;ux=ux*(1.2-w*.7)-uy*w;uy=uy*(1.2-w*.7)+c*w;const z=hyp(ux,uy)||1;ux/=z;uy/=z}
    else if(e.k==='snuf'){const w=Math.sin(e.t*6)*.7,c=ux;ux-=uy*w;uy+=c*w}
    e.x+=ux*v*dt;e.y+=uy*v*dt;if(e.g&&s.phase!=='x'&&hyp(e.x,e.y)<250){e.x=e.hx;e.y=e.hy}
    if(near(e,p,F.r+9)&&!(e.k==='snap'&&e.st!==1)&&hurt(s,e.x,e.y,e.k)&&!e.g){e.hp-=.5}}
  s.tick.toast=(s.tick.toast||0)-dt}
function hush(s,dt,R,inLight){
  const h=s.hush,p=s.p,n=s.day,TF=1+.15*(tl(s)-1),dp=hyp(h.x-p.x,h.y-p.y),pa=Math.atan2(p.y,p.x);
  const need=(.95+.07*n)*(1+.08*(tl(s)-1))/s.d.pow,wind=isEv(s,'wind')?1.5:1,rest=(8.5+rnd(s)*5)*(1+.35*s.pads.chime.lv)/(1+.13*(tl(s)-1));
  if(!inLight&&p.noise>0){h.hx=p.x;h.hy=p.y;h.heard=2.2}else h.heard=(h.heard||0)-dt;
  const flee=()=>{h.st='flee';h.t=1;h.seen=0;h.rest=rest};
  if(h.fin===4){/* it waits for its missing light */h.st='wait';h.x+=(Math.cos(h.a)*112-h.x)*dt*1.5;h.y+=(Math.sin(h.a)*112-h.y)*dt*1.5;s.pt=Math.max(s.pt,8);if(near(h,p,52)){h.give=(h.give||0)+dt;if(h.give>1.2)win(s,1)}return}
  if(h.st==='away'){h.t-=dt;h.lit=0;if(!inLight&&h.heard>0&&h.t<5&&n>1){h.st='hunt';h.x=p.x+Math.cos(pa)*330;h.y=p.y+Math.sin(pa)*330;h.t=0;note(s,'hunt');say(s,'hunt',{});return}
    if(h.t<=0){h.st=h.fin?'final':'stalk';h.a=pa+Math.PI+rr(s,-1.7,1.7);h.dir=rnd(s)<.5?-1:1;h.x=Math.cos(h.a)*(R+180);h.y=Math.sin(h.a)*(R+180);h.gust=h.fin?5:n===1?8:6.4-.25*n;h.g0=h.gust;h.seen=0;note(s,h.fin?'final':'see');say(s,'hush',{x:h.x,y:h.y})}return}
  if(h.st==='flee'){h.t-=dt;const q=hyp(h.x,h.y)||1;h.x+=h.x/q*320*dt;h.y+=h.y/q*320*dt;if(h.t<=0){h.st='away';h.t=h.rest}return}
  if(h.lit){h.seen+=dt;if(h.seen>=need){note(s,'shine');s.stat.hush++;count(s,'hush');s.st[2]+=2;
      if(s.gifts.sun)for(let i=s.en.length-1;i>=0;i--)if(near(s.en[i],p,230))popFoe(s,s.en[i],i,'sun');
      if(h.st==='hunt')s.sp+=1;
      if(h.fin){h.seen=0;h.fh-=need*s.d.pow;const last=h.fh<=0;if(last){h.fin++;h.fh=h.fm;if(h.fin>3){s.dim=1;if(pieces(s.m)>=4&&s.pads.beacon.lv){h.fin=4;h.a=Math.atan2(h.y,h.x);s.en=s.en.filter(e=>e.g);say(s,'wait',{})}else{h.st='off';h.fin=9;s.en=s.en.filter(e=>e.g);s.pt=Math.min(s.pt,3.5);say(s,'beaten',{x:h.x,y:h.y})}return}
          s.dim=h.fin===3?.72:1;for(let i=0;i<4+s.trail;i++){const a=i*TAU/(4+s.trail)+rnd(s);foe(s,h.fin===3&&i%2?'snuf':'gloam',Math.cos(a)*(R+190),Math.sin(a)*(R+190))}say(s,'stage',{n:h.fin})}
        say(s,'driven',{x:h.x,y:h.y,fin:1});flee();h.rest=last?4:1.6}
      else{say(s,'driven',{x:h.x,y:h.y});flee()}return}}
  else h.seen=Math.max(0,h.seen-dt*.6);
  if(h.st==='hunt'){
    if(inLight){if(dp<150){count(s,'close');s.sp+=2;say(s,'close',{})}h.st='stalk';h.a=Math.atan2(h.y,h.x);h.gust=h.g0=5;h.dir=1;return}
    if(dp<80&&p.noise>0||dp<56){h.hx=p.x;h.hy=p.y}const dx=h.hx-h.x,dy=h.hy-h.y,q=hyp(dx,dy)||1,v=(158+5*n)*(h.lit?.12:1);
    if(q>10){h.x+=dx/q*Math.min(q,v*dt);h.y+=dy/q*Math.min(q,v*dt);h.t=0}else{h.t+=dt;if(h.t>2){note(s,'lost');say(s,'lost',{});h.st='stalk';h.a=Math.atan2(h.y,h.x);h.gust=h.g0=5;h.dir=1}}
    if(dp<30){note(s,'catch');s.p.ch=0;s.p.dry=1;shove(s,h.x,h.y);say(s,'caught',{});flee()}return}
  /* stalking the edge of the light */
  if(!inLight&&n>1&&!h.fin&&(h.heard>0||dp<110)){h.st='hunt';h.hx=p.x;h.hy=p.y;h.t=0;note(s,'hunt');say(s,'hunt',{});return}
  const away=turn(pa,h.a)>=0?1:-1;h.a+=(h.lit?away*.34:h.dir*.1)*dt*(h.fin?1.7:1);const rad=h.fin?R*.86:R+20;const tx=Math.cos(h.a)*rad,ty=Math.sin(h.a)*rad,k=1-Math.exp(-2.4*dt);h.x+=(tx-h.x)*k;h.y+=(ty-h.y)*k;
  if(!h.lit)h.gust-=dt;if(h.gust<=0){note(s,'gust');h.gust=h.g0=h.fin?4.2:5;burn(s,(7+1.8*n)*TF*wind,'gust',h.x,h.y);say(s,'gust',{x:h.x,y:h.y})}
  if(h.fin&&dp<26&&!h.lit&&p.inv<=0){p.ch=Math.max(0,p.ch-30);shove(s,h.x,h.y);say(s,'brush',{})}}
function giveBack(s,b){if(b&&b.carry){s.st[0]+=b.carry;say(s,'drop',{n:b.carry,x:b.x,y:b.y});b.carry=0}}
function bossDone(s){const b=s.boss;giveBack(s,b);s.boss=null;s.stat.boss++;count(s,'boss');s.st[2]+=8;s.st[1]+=6;say(s,'bossdone',{id:b.id,x:b.x,y:b.y});if(!s.m.heart[b.id])piece(s,b.id);keepsake(s,-1,b.x,b.y,1)}
function boss(s,dt,R){const b=s.boss,p=s.p,TF=1+.15*(tl(s)-1);b.t+=dt;const r=hyp(b.x,b.y)||1,to=(x,y,v)=>{const dx=x-b.x,dy=y-b.y,q=hyp(dx,dy)||1;b.x+=dx/q*Math.min(q,v*dt);b.y+=dy/q*Math.min(q,v*dt);return q};
  if(b.id==='moth'){
    if(b.st==='in'||b.st==='fly'){b.a+=.75*dt;const o=Math.min(R*.9,170);to(Math.cos(b.a)*o,Math.sin(b.a)*o,b.lit?60:170);if(b.t>5){b.st='dive';b.t=0}}
    else if(b.st==='dive'){if(to(0,-18,150)<8){b.st='sip';b.t=0;b.q=0;say(s,'sip',{})}}
    else{burn2(s,4.2*TF*dt);if(b.q>1.5||b.t>6){b.st='fly';b.t=0;b.a=rnd(s)*TAU;say(s,'flit',{x:b.x,y:b.y})}}}
  else if(b.id==='bark'){
    if(b.st==='in'){if(r>62)to(0,0,b.lit?20:42);if(b.t>2.6&&r<R+60){b.st='wind';b.t=0;say(s,'windup',{x:b.x,y:b.y})}}
    else if(b.st==='wind'){if(b.t>.95){b.st='open';b.t=0;b.ring=1;say(s,'stomp',{x:b.x,y:b.y});if(r<92)burn(s,11*TF,'stomp',b.x,b.y)}}
    else if(b.t>2.7){b.st='in';b.t=0}
    if(b.ring){b.ring+=205*dt;const q=hyp(p.x-b.x,p.y-b.y);if(Math.abs(q-b.ring)<11)hurt(s,b.x,b.y,'bark');if(b.ring>150)b.ring=0}}
  else{
    if(b.st==='in'){if(to(-52,34,b.lit?62:138)<12){const n=Math.min(s.st[0],10+2*s.day);b.carry=n;s.st[0]-=n;if(!n)burn(s,8*TF,'thief',b.x,b.y);b.st='run';b.t=0;b.q=0;b.a=rnd(s)*TAU;say(s,'steal',{n})}}
    else if(b.st==='run'){const q=to(Math.cos(b.a)*460,Math.sin(b.a)*460,b.lit?38:98);if(b.q>1.2){if(b.carry){s.st[0]+=b.carry;say(s,'drop',{n:b.carry,x:b.x,y:b.y})}b.carry=0;b.st='hide';b.t=0}else if(q<12){if(b.carry)say(s,'gotaway',{n:b.carry});b.carry=0;b.st='gone';b.t=0}}
    else if(b.st==='hide'){to(b.x*3,b.y*3,190);if(b.t>1.2){b.st='gone';b.t=0}}
    else if(b.t>2.4){const a=rnd(s)*TAU;b.x=Math.cos(a)*400;b.y=Math.sin(a)*400;b.st='in';b.t=0}}}
function burn2(s,n){s.fire.fuel=Math.max(0,s.fire.fuel-n)}
function zap(s,x,y,r,dmg,by){let bi=-1,bd=r;for(let i=0;i<s.en.length;i++){const e=s.en[i];if(e.g)continue;const q=hyp(e.x-x,e.y-y);if(q<bd){bd=q;bi=i}}if(bi<0)return false;const e=s.en[bi];say(s,'zap',{x,y,ex:e.x,ey:e.y,by});e.hp-=dmg;if(e.hp<=0)popFoe(s,e,bi,by);return true}
function helpers(s,dt,night,R){if(!night)return;const k=s.tick,m=has(s,'marlo'),g=has(s,'goose'),t=s.pads.tower.lv;
  if(m){k.m=(k.m||4)-dt;if(k.m<=0){let any=false;for(let i=s.en.length-1;i>=0;i--){const e=s.en[i],r=hyp(e.x,e.y)||1;if(!e.g&&r<R+10){any=true;e.x+=e.x/r*70;e.y+=e.y/r*70;e.hp-=.35;if(e.hp<=0)popFoe(s,e,i,'marlo')}}k.m=any?[9,7.5,6][m-1]:.5;if(any)say(s,'toot',{})}}
  if(g){k.g=(k.g||3)-dt;if(k.g<=0)k.g=zap(s,0,0,R,1.2,'goose')?[6,4.5,3.5][g-1]:.4}
  if(t){k.t=(k.t||2)-dt;if(k.t<=0)k.t=zap(s,PAD.tower.x,PAD.tower.y-60,R+110,1.3,'tower')?[4.2,2.8][t-1]:.4}
  if(s.gifts.fly){for(let j=0;j<3*s.gifts.fly;j++){const a=s.t*2.4+j*TAU/(3*s.gifts.fly),x=s.p.x+Math.cos(a)*44,y=s.p.y+Math.sin(a)*44;for(let i=s.en.length-1;i>=0;i--){const e=s.en[i];if(near(e,{x,y},22)){e.hp-=1.1*dt;if(e.hp<=0)popFoe(s,e,i,'fly')}}}}}
/* done for the day? ring in the night early for a few sparks, paid at dawn */
const canRest=s=>s.mode==='play'&&s.phase==='day'&&s.tut>1&&s.pt>4&&hyp(s.p.x,s.p.y)<T.camp&&!s.bag.length&&s.follow==null;
function rest(s){if(!canRest(s))return 0;const n=Math.ceil(s.pt/15);s.due=(s.due||0)+n;s.pt=.5;return n}
/* the flare: spend glow for one big burst of light */
const canFlare=s=>s.mode==='play'&&s.st[2]>=T.flareCost&&!(s.tick.flare>0);
function flare(s){if(!canFlare(s))return false;const p=s.p,h=s.hush;s.st[2]-=T.flareCost;s.tick.flare=T.flareWait;let n=0;
  for(let i=s.en.length-1;i>=0;i--){const e=s.en[i];if(near(e,p,T.flareR)&&!(e.k==='snap'&&!e.st)){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x+=Math.cos(a)*34;e.y+=Math.sin(a)*34;e.hp-=T.flareHit;if(e.hp<=0){n++;popFoe(s,e,i,'flare')}}}
  if(s.phase==='night'&&hushHere(h)&&near(h,p,T.flareR+30))h.seen+=.7;if(s.boss&&s.boss.st!=='gone'&&near(s.boss,p,T.flareR+10)){s.boss.q+=.8;s.boss.hp-=s.boss.id==='bark'&&s.boss.st!=='open'?.2:.8;if(s.boss.hp<=0)bossDone(s)}
  if(n)count(s,'flares',n);say(s,'flare',{x:p.x,y:p.y,n});return true}
function nearTree1(s){let b=null,bd=1e9;for(const t of s.trees)if(t.hp>0){const q=(t.x-s.p.x)**2+(t.y-s.p.y)**2;if(q<bd){bd=q;b=t}}return b?{x:b.x,y:b.y,tree:1}:{}}
/* the one next thing to do: text and, if it is somewhere, where */
function goal(s){const p=s.p,f=s.fire,h=s.hush,pd=hyp(p.x,p.y),home={x:0,y:0};
  if(f.out)return{t:s.st[0]||s.bag.some(b=>!b[0])?'The fire is out. Run to it with wood':'The fire is out. Fetch any wood, quickly',...(s.st[0]||s.bag.some(b=>!b[0])?home:{}),hot:1};
  if(s.tut===0)return{t:'Drag to move. Carry your logs to the fire',...home};
  if(s.tut===1&&s.phase==='day')return s.bag.filter(b=>!b[0]).length+s.st[0]<T.grow[1]-f.grow?{t:'Stand by a tree to chop it. Bigger fire, bigger forest',...nearTree1(s)}:{t:'Bring the wood to the fire',...home};
  if(s.phase==='night'){
    if(h.fin===4)return{t:'Walk up to the Hush. Give it the light',x:h.x,y:h.y,hot:1};
    if(!s.safe)return{t:h.st==='hunt'?'It heard you. Shine at it or reach the light':'Get back to the light. Walk softly',...home,hot:1};
    if(f.fuel<34)return{t:s.st[0]?'Feed the fire':'Out of wood. Grab some close by',...(s.st[0]?home:{}),hot:1};
    if(s.boss&&s.boss.st!=='gone')return{t:{moth:'Shine on Mother Moth when she lands',bark:'Dodge the stomp, then light up its eye',thief:'Light up the thief before it gets away'}[s.boss.id],x:s.boss.x,y:s.boss.y};
    if(hushHere(h))return{t:'Go to the pale eyes and shine at them',x:h.x,y:h.y};
    return{t:p.ch<30?'Lantern low. Stand by the fire':'Keep the gloamlings off the fire'}}
  if(s.pt<12&&pd>T.camp)return{t:'Night is close. Head home',...home,hot:1};
  if(s.follow!=null)return{t:'Walk '+CREW[s.lost[s.follow].id].n+' back to camp',...home};
  if(f.fuel<25&&s.st[0]+s.bag.length)return{t:'The fire is getting low. Feed it',...home,hot:1};
  if(pd<220)for(const k of PID)if(canBuild(s,k)&&(k!=='beacon'))return{t:(s.pads[k].lv?'Improve the ':'Build the ')+PAD[k].n.toLowerCase()+'. Stand on it',x:PAD[k].x,y:PAD[k].y};
  for(const l of s.lost)if(!l.got&&hyp(l.x,l.y)<T.edge[f.lv])return{t:'Someone is lost. Find '+(s.m.bond[l.id]?CREW[l.id].n:'them'),x:l.x,y:l.y,who:l.id};
  if(f.lv>=4&&s.old.some(q=>!q.lit)){let o=null,bd=1e9;for(const q of s.old)if(!q.lit){const z=hyp(q.x-p.x,q.y-p.y);if(z<bd){bd=z;o=q}}if(o)return{t:'Light the old lamps in the ruins',x:o.x,y:o.y}}
  if(f.lv<5)return{t:'Grow the fire: '+f.grow+' of '+T.grow[f.lv]+' wood'};
  return{t:'Stock up on wood for tonight'}}
/* END SIM */
/* ===== ART: everything is drawn here, in code. x is the current drawing context. ===== */
const $=i=>document.getElementById(i),stage=$('stage'),cv=$('c');let x=cv.getContext('2d',{alpha:false});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,FONT='"Trebuchet MS","Segoe UI",system-ui,sans-serif';
let clock=0;
const E=(c,X,Y,a,b=a,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a>0?a:0,b>0?b:0,r,0,TAU);x.fill()};
const R=(c,X,Y,w,h,r=0)=>{x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h);x.fill()};
const P=(c,...p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
const L=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
const Q=(c,f)=>{x.fillStyle=c;x.beginPath();f();x.fill()},O=(c,w,f)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();f();x.stroke()};
const tx=(t,X,Y,s,c,o)=>{x.font='800 '+s+'px '+FONT;x.textAlign='center';x.textBaseline='middle';if(o){x.lineJoin='round';x.strokeStyle=o;x.lineWidth=s*.28;x.strokeText(t,X,Y)}x.fillStyle=c;x.fillText(t,X,Y)};
/* off-screen sprite: draws once, reused every frame */
function mk(w,h,f,k=2){const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const o=x;x=c.getContext('2d');x.scale(k,k);x.translate(w/2,h);f();x=o;c.w=w;c.h=h;return c}
/* Fast sprites. A picture drawn at exactly its own size on whole pixels costs a tenth of a stretched one,
   so each sprite, glow and pose is kept once at screen size. W holds the world-to-screen step for this frame. */
const W={s:1,x:0,y:0};let EC=new Map();const ECN=420;
function keepAt(k,f){let c=EC.get(k);if(c){EC.delete(k);EC.set(k,c);return c}c=f();EC.set(k,c);if(EC.size>ECN)for(const q of EC.keys()){EC.delete(q);if(EC.size<=ECN-40)break}return c}
let ids=0;const idOf=c=>c.id_||(c.id_=++ids);
const raw=(c,X,Y)=>{x.setTransform(1,0,0,1,0,0);x.drawImage(c,X,Y);x.setTransform(W.s,0,0,W.s,-W.x*W.s,-W.y*W.s)};
/* a ready sprite with its feet at X,Y in the world */
function putW(c,X,Y,s=1,sk=0){const z=Math.round(s*20)/20,p=keepAt(idOf(c)+'|'+z+'|'+sk,()=>{const w=c.w*z*W.s,h=c.h*z*W.s,m=Math.ceil(Math.abs(sk)*h)+1,o=document.createElement('canvas');o.width=Math.ceil(w)+m*2;o.height=Math.ceil(h)+1;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.setTransform(1,0,sk,1,o.width/2,o.height);g.drawImage(c,-w/2,-h,w,h);return o});
  raw(p,Math.round((X-W.x)*W.s-p.width/2),Math.round((Y-W.y)*W.s-p.height))}
/* a pose drawn by f around 0,0 inside a w by h box, feet b above the bottom edge */
function pose(k,X,Y,w,h,b,f){const p=keepAt(k,()=>{const o=document.createElement('canvas');o.width=Math.ceil(w*W.s);o.height=Math.ceil(h*W.s);const q=x;x=o.getContext('2d');x.setTransform(W.s,0,0,W.s,w/2*W.s,(h-b)*W.s);f();x=q;return o});raw(p,Math.round((X-W.x-w/2)*W.s),Math.round((Y-W.y-h+b)*W.s))}
const put=(c,X,Y,s=1)=>x.drawImage(c,X-c.w*s/2,Y-c.h*s,c.w*s,c.h*s);
function radial(col,stops){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);for(const [p,a] of stops)r.addColorStop(p,`rgba(${col},${a})`);g.fillStyle=r;g.fillRect(0,0,128,128);return c}
const GW=radial('255,255,255',[[0,1],[.45,.96],[.75,.62],[.9,.22],[1,0]]),GF=radial('255,150,60',[[0,.9],[.3,.5],[.65,.18],[1,0]]),GY=radial('255,226,140',[[0,1],[.3,.5],[1,0]]),GM=radial('140,245,225',[[0,1],[.3,.45],[1,0]]),GP2=radial('200,220,255',[[0,1],[.3,.4],[1,0]]),GR=radial('255,90,50',[[0,.9],[.4,.4],[1,0]]);
/* glows come in steps of about 2 pixels (3% for big ones) */
const disc=(g,r)=>{const st=r>90?4:r>30?2:1,q=Math.max(2,Math.round(r/st)*st);return keepAt('g'+idOf(g)+'|'+q,()=>{const o=document.createElement('canvas');o.width=o.height=q*2;o.getContext('2d').drawImage(g,0,0,q*2,q*2);return o})};
const glow=(g,X,Y,r,a=1)=>{if(X+r<W.x||Y+r<W.y||X-r>W.x+W.w||Y-r>W.y+W.h||a<=.01)return;const c=disc(g,r*W.s);x.globalAlpha=Math.min(1,a);raw(c,Math.round((X-W.x)*W.s-c.width/2),Math.round((Y-W.y)*W.s-c.width/2));x.globalAlpha=1};
const CONE=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<28;i++){const w=1-i*.028,r=g.createRadialGradient(0,128,4,0,128,250);r.addColorStop(0,'rgba(255,255,255,.13)');r.addColorStop(.7,'rgba(255,255,255,.07)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.beginPath();g.moveTo(0,128);g.arc(0,128,250,-.5*w,.5*w);g.fill()}return c})();
/* the same cone three times over, for cutting the dark */
const CONE3=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<3;i++)g.drawImage(CONE,0,0);return c})();
const CONEY=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.drawImage(CONE,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#ffdf8a';g.fillRect(0,0,256,256);return c})();

/* ---- icons ---- */
const ICO={
  wood(){R('#8a4f2a',-13,-19,26,10,5);R('#a5633a',-13,-10,26,10,5);E('#f0c48a',12,-14,4,5);E('#f0c48a',12,-5,4,5);E('#b97c46',12,-14,2,2.6);E('#b97c46',12,-5,2,2.6)},
  tin(){R('#8fa0b8',-9,-20,18,18,3);R('#b9c7da',-9,-20,6,18,3);E('#dce6f2',0,-20,9,3.5);E('#7a8aa2',0,-20,6,2);R('#ff7d66',-9,-14,18,6)},
  glow(){E('#2f9e93',0,-11,10,11);E('#8ff0e0',0,-11,7,8);E('#eafffb',-2,-14,3,3.6)},
  heart(){Q('#ff6f6a',()=>{x.moveTo(0,-3);x.bezierCurveTo(-17,-13,-10,-24,0,-17);x.bezierCurveTo(10,-24,17,-13,0,-3)});E('#ffb3a8',-5,-15,2.6,2)},
  heart0(){Q('#4a5188',()=>{x.moveTo(0,-3);x.bezierCurveTo(-17,-13,-10,-24,0,-17);x.bezierCurveTo(10,-24,17,-13,0,-3)})},
  spark(){P('#ffb84d',0,-23,4,-15,12,-12,4,-9,0,-1,-4,-9,-12,-12,-4,-15);P('#fff0c2',0,-18,2,-14,6,-12,2,-10,0,-6,-2,-10,-6,-12,-2,-14)},
  sparkd(){P('#141832',0,-23,4,-15,12,-12,4,-9,0,-1,-4,-9,-12,-12,-4,-15)},
  lamp(){O('#d9a441',2,()=>x.arc(0,-19,4,Math.PI,0));R('#8d5a2b',-7,-19,14,4,2);R('#ffe9a0',-6,-15,12,10,2);R('#8d5a2b',-8,-5,16,4,2);E('#ff9d3c',0,-10,2.6,4)},
  flare(){for(let i=0;i<8;i++){const a=i*TAU/8;L('#ff9d3c',3,Math.cos(a)*7,-12+Math.sin(a)*7,Math.cos(a)*11,-12+Math.sin(a)*11)}E('#ffcf5a',0,-12,6);E('#fff',0,-12,3)},
  axe(){L('#a5633a',4,-7,-2,5,-19);P('#c9d6e6',1,-22,12,-19,10,-9,3,-14)},bag(){R('#c0683f',-10,-18,20,17,5);R('#e08a55',-10,-18,20,7,4);R('#ffd76b',-3,-13,6,5,1)},
  boot(){R('#d95b43',-7,-21,10,15,3);R('#d95b43',-7,-10,17,8,4);R('#5b2f22',-8,-3,19,3,1)},fire(){flame(0,-1,.42,3)},
  star(){const p=[];for(let i=0;i<10;i++){const r=i%2?5:11.5,a=-Math.PI/2+i*TAU/10;p.push(Math.cos(a)*r,-12+Math.sin(a)*r)}P('#ffe27a',...p)},
  fly(){E('#ffe27a',0,-7,5,6);E('#3a3357',0,-15,4);E('#ffffffaa',-7,-13,5,3,.5);E('#ffffffaa',7,-13,5,3,-.5)},
  slip(){E('#b58be0',0,-7,11,6);E('#6d4a97',-4,-9,5,3);E('#ffd3e2',7,-10,3)},sun(){R('#cfe3f0',-8,-18,16,16,4);E('#ffcf5a',0,-9,6);R('#a5633a',-7,-22,14,5,2)},
  sock(){R('#7fd0c0',-6,-22,9,14,2);R('#7fd0c0',-6,-11,16,8,4);R('#fff',-6,-22,9,4,1)},box(){R('#7a4a2b',-12,-17,24,15,3);R('#a5633a',-12,-20,24,8,4);R('#ffd76b',-3,-14,6,6,1)},
  moon(){Q('#dfe9ff',()=>{x.arc(0,-12,10,.75,TAU-.75);x.arc(5,-12,7.2,-1.24,1.24,true)})}};
const GICO={dry:'wood',step:'boot',deep:'bag',edge:'axe',wick:'lamp',tank:'lamp',sock:'sock',slow:'fire',wide:'fire',pile:'wood',tins:'tin',soft:'slip',back:'lamp',fly:'fly',toast:'fire',star:'star',ember:'fire',sun:'sun',purse:'spark',feast:'heart'};
const RC=['#c6d0f5','#7be0a8','#ffb84d','#ff8fd0'];
const urls={};function pic(key,f,w=26,h=26,k=4){if(!urls[key]){const c=mk(w,h,f,k);try{urls[key]=c.toDataURL()}catch(e){urls[key]=''}}return urls[key]}
const ico=k=>`<img alt="" src="${pic('i'+k,ICO[k])}">`,ISP={};const ispr=k=>ISP[k]||(ISP[k]=mk(26,26,ICO[k],3));

/* ---- keepsakes, 24 small drawings, base at 0,0, about 40 tall ---- */
const KART=[
  ()=>{E('#b9793f',0,-14,11,13);Q('#6e4524',()=>x.ellipse(0,-22,13,8,0,Math.PI,0));L('#6e4524',4,0,-29,3,-35);E('#3b2413',0,-13,3)},
  ()=>{R('#d9473f',-10,-32,18,26,9);R('#d9473f',4,-22,13,9,5);R('#fff',-11,-9,20,7,3)},
  ()=>{E('#c9a24a',0,-18,15);E('#fff6dd',0,-18,11);P('#d9473f',0,-27,4,-16,-3,-18);P('#4a5188',2,-9,-3,-17,4,-17)},
  ()=>{P('#c77f3f',-14,-2,-10,-20,8,-20,12,-2);P('#c77f3f',-13,-20,-10,-36,-3,-24,4,-36,8,-20);E('#fff',-7,-20,2);E('#fff',3,-20,2);P('#fff0d8',10,-4,22,-18,16,-2)},
  ()=>{E('#e0588a',0,-18,15);E('#f78fb3',0,-18,11);for(const [a,b] of [[-4,-4],[4,-4],[-4,4],[4,4]])E('#7a2348',a,b-18,2.3)},
  ()=>{R('#fff6dd',-17,-29,34,24,2);E('#8fd0a0',-6,-15,7,5);E('#c98a5a',-4,-19,5);R('#d9473f',8,-26,6,8,1);L('#8fa2d8',2,4,-12,13,-12)},
  ()=>{R('#bfe6ea88',-11,-30,22,28,7);E('#8ff0e0',0,-13,7);E('#eafffb',0,-13,3.5);R('#a5633a',-9,-35,18,6,3)},
  ()=>{R('#bfe9ff',-4,-18,8,16,3);Q('#8fb8ff',()=>x.ellipse(0,-18,17,15,0,Math.PI,0));P('#d8ecff',-12,-20,-4,-31,0,-19);P('#ffffffaa',4,-19,8,-28,12,-19)},
  ()=>{P('#fff6dd',-19,-14,19,-14,11,-3,-11,-3);P('#e8dcc0',0,-34,0,-15,-13,-15);P('#fff',1,-34,1,-15,13,-15)},
  ()=>{O('#d9a441',5,()=>{x.moveTo(3,-34);x.lineTo(3,-14);x.arc(-5,-14,8,0,Math.PI)});P('#d9a441',-17,-16,-9,-16,-13,-24)},
  ()=>{for(let i=0;i<5;i++)R(i%2?'#b8c26a':'#d2db86',-15+i*6,-36+i*4,5.5,34-i*4,2);R('#a5633a',-17,-26,33,4,2)},
  ()=>{O('#cfd6ff',3,()=>x.arc(0,-31,5,Math.PI,0));E('#fff',0,-17,13,14);E('#ffe4f0',-3,-20,6,7);R('#8fa2d8',-9,-33,18,5,2);R('#8fa2d8',-9,-5,18,4,2)},
  ()=>{Q('#a9dcf5',()=>{x.moveTo(0,-2);x.quadraticCurveTo(-22,-20,0,-38);x.quadraticCurveTo(22,-20,0,-2)});L('#fff',2,0,-4,0,-32);L('#fff',2,0,-14,-8,-22);L('#fff',2,0,-18,8,-26)},
  ()=>{Q('#7a6fe0',()=>x.ellipse(0,-10,16,20,0,Math.PI,0));R('#fff',-18,-12,36,9,4);E('#fff',0,-32,5);L('#ffd76b',3,-10,-18,10,-18)},
  ()=>{E('#7fc4ee',0,-17,15);O('#fff',2.5,()=>x.arc(0,-17,9,0,4));O('#dff3ff',2,()=>x.arc(1,-16,4,2,6));E('#ffffffcc',-6,-24,3,2)},
  ()=>{R('#a5633a',-14,-8,28,7,3);E('#cfeaff',0,-22,15);E('#fff',0,-12,11,4);P('#3f8a6b',-4,-13,1,-28,6,-13);E('#ff9d3c',7,-13,2)},
  ()=>{O('#d9473f',3,()=>{x.moveTo(-14,-34);x.bezierCurveTo(12,-30,-14,-14,12,-4)});for(const [a,b] of [[-5,-29],[-1,-19],[3,-9]]){P('#ffd76b',a-7,b-4,a,b,a-7,b+4);P('#7bd0e0',a+7,b-4,a,b,a+7,b+4)}},
  ()=>{E('#8b8fa8',0,-12,15,11);E('#a9aec6',-3,-15,9,6);O('#ffd76b',2,()=>x.arc(12,-24,5,-1,1));O('#ffd76b',2,()=>x.arc(12,-24,10,-1,1))},
  ()=>{R('#a4a9bd',-12,-8,24,7,2);P('#a4a9bd',-8,-8,-9,-24,-1,-36,10,-26,3,-21,8,-8);E('#4a5188',1,-28,1.8)},
  ()=>{P('#d9a441',-13,-8,-8,-28,8,-28,13,-8);R('#d9a441',-15,-10,30,5,2);E('#8d6a20',0,-4,3.5);L('#cfd6ff',2,0,-28,0,-37)},
  ()=>{O('#d9a441',4,()=>x.arc(0,-29,7,0,TAU));L('#d9a441',4,0,-22,0,-3);L('#d9a441',4,0,-5,8,-5);L('#d9a441',4,0,-11,6,-11)},
  ()=>{R('#fff6dd',-17,-35,34,33,2);R('#5a6a8a',-13,-31,26,20);E('#e8c7a0',-5,-19,3.5);R('#c0683f',-8,-16,6,5);x.save();x.translate(6,-9);x.scale(.5,.5);ICO.moon();x.restore()},
  ()=>{E('#c9a24a',0,-18,16);E('#ffe39a',0,-18,13);x.save();x.translate(0,-6);ICO.moon();x.restore()},
  ()=>{R('#6b3f8f',-14,-36,28,34,3);R('#fff6dd',10,-34,4,30);R('#7f50a6',-14,-36,23,34,3);x.save();x.translate(-3,-7);ICO.moon();x.restore()}];
const keepImg=(id,no)=>pic((no?'q':'k')+id,()=>{x.translate(0,-4);if(no){tx('?',0,-20,30,'#7f89bd')}else KART[id]()},46,46,3);

/* ---- fire ---- */
function flame(X,Y,z,seed,hot=1){const f=(c,w,h,o)=>{const s=Math.sin(clock*7+seed+o)*w*.22*(calm?.3:1),u=1+Math.sin(clock*11+seed*2+o)*.07*(calm?.3:1);Q(c,()=>{x.moveTo(X-w,Y);x.bezierCurveTo(X-w*1.15,Y-h*.45,X-w*.2+s*.4,Y-h*.5,X+s,Y-h*u);x.bezierCurveTo(X+w*.25+s*.4,Y-h*.55,X+w*1.15,Y-h*.4,X+w,Y);x.quadraticCurveTo(X,Y+w*.55,X-w,Y)})};
  f('#e8482c',19*z,50*z,0);f('#ff8a2e',14.5*z,38*z,1);f('#ffc24a',10*z,26*z,2);if(hot)f('#fff3b8',5.5*z,14*z,3)}

/* ---- people ---- */
const WHO={
  you:{sk:'#f0c096',co:'#2fa39a',c2:'#1f7d78',hr:'#7a4526'},
  pip:{sk:'#ffd9b8',co:'#a78be8',c2:'#8468c9',hr:'#e8b45a'},june:{sk:'#8d5a3a',co:'#f2b53c',c2:'#fff3dc',hr:'#2e1d1a'},marlo:{sk:'#c98a5e',co:'#d4453f',c2:'#ffd76b',hr:'#231a2c'},
  bram:{sk:'#f3c5a3',co:'#5c9a55',c2:'#417a42',hr:'#b4562c',z:1.24},tully:{sk:'#b87448',co:'#ff8b3d',c2:'#fff',hr:'#31211c'},fitch:{sk:'#ffd5b0',co:'#e6cf52',c2:'#6a7fb0',hr:'#6b4a8a'},
  wren:{sk:'#5f3d2b',co:'#38508f',c2:'#e8dcc0',hr:'#1c1420'},odette:{sk:'#e8bfa0',co:'#2c2f73',c2:'#ffe27a',hr:'#dfe3f2'},sable:{sk:'#6d452f',co:'#b5532f',c2:'#ffcf5a',hr:'#f2efe6'}};
/* feet at X,Y. o: walk phase, look direction, mood, blink */
function person(id,X,Y,o={}){if(id==='goose')return goose(X,Y,o);const w=WHO[id],z=(w.z||1)*(o.z||1),b=Math.sin(o.w||0),mv=o.mv?1:0,br=o.br??Math.sin(clock*2.4+X)*.8;x.save();x.translate(X,Y);x.scale(z*(o.sq?1+o.sq:1),z*(o.sq?1-o.sq:1));const l=clamp(o.lx||0,-1,1)*3.2,back=(o.ly||0)<-.55,y=mv?-Math.abs(b)*3:0;
  R('#2a2140',-8,-7+(mv?Math.max(0,b)*-5:0),6.5,8,3);R('#2a2140',1.5,-7+(mv?Math.max(0,-b)*-5:0),6.5,8,3);x.translate(0,y);
  /* body */
  if(id==='pip'||id==='odette'||id==='sable'){P(w.c2,-13,-3,-9,-25,9,-25,13,-3);P(w.co,-13,-3,-9,-25,6,-25,8,-3);if(id!=='sable')for(const [a,c] of [[-6,-8],[0,-14],[5,-7],[-4,-18]])E('#ffe9a8',a,c,1.4);else{L('#ffcf5a',2,0,-22,0,-5)}}
  else{R(w.co,-11,-26,22,21,7);R(w.c2,3,-26,8,21,6);if(id==='june'){R('#fff3dc',-7,-19,14,14,3);E('#ff7d66',0,-12,2)}if(id==='marlo'){for(const q of [-21,-16,-11])L('#ffd76b',2,-6,q,6,q)}if(id==='bram'){L('#2f5c33',2.5,-11,-18,11,-18);L('#2f5c33',2.5,-3,-25,-3,-6)}if(id==='tully'){L('#fff',2.5,-9,-24,-9,-7);L('#fff',2.5,9,-24,9,-7)}if(id==='fitch'){R('#6a7fb0',-8,-17,16,12,3);R('#d9e2f5',-3,-14,6,4,1)}if(id==='wren'){L('#c98a4a',3,-10,-24,9,-9)}}
  /* arms */
  const aw=mv?b*3:o.br??Math.sin(clock*2+X)*.6;const hc=o.up?-38:-13;R(w.co,-15,(o.up?-34:-23)+aw,6,14,3);E(w.sk,-12,hc+4+aw,3.4);R(w.c2,9,(o.up?-34:-23)-aw,6,14,3);E(w.sk,12,hc+4-aw,3.4);
  if(id==='marlo'){x.save();x.translate(13,-14);x.rotate(o.act?-1:-.2);R('#ffcf5a',0,-2,15,4,2);P('#ffcf5a',13,-2,21,-7,21,7,13,2);x.restore()}if(id==='sable'){x.save();x.translate(15,-3);x.scale(.62,.62);ICO.lamp();x.restore()}if(id==='odette')L('#d9a441',4.5,12,-8,20,-20);if(id==='wren')R('#fff3dc',-19,-16,6,14,3);if(id==='june')L('#c9d6e6',3,13,-9,19,-22);
  /* head */
  const hy=-37+br*.5;if(id==='odette')R(w.hr,-13,hy-6,26,22,9);if(id==='wren')E(w.hr,0,hy-2,15,13);E(w.sk,0,hy,12.5,12);
  if(back){E(w.hr,0,hy-2,13,12.5)}
  else{const q=o.mood,bl=o.bl??((clock*.9+Math.abs(X)*.13)%3.4<.13);
    for(const e of [-4.6,4.6])if(bl||q==='happy'){O('#241b33',2,()=>x.arc(e+l,hy+(q==='happy'?2:0),2.6,q==='happy'?Math.PI:0,q==='happy'?TAU:Math.PI))}else{E('#241b33',e+l,hy+1,q==='scared'?2.9:2.2,q==='scared'?3.4:2.7);E('#fff',e+l+.8,hy,.9)}
    E('#ff8f7a66',-8+l,hy+5,2.6,1.7);E('#ff8f7a66',8+l,hy+5,2.6,1.7);if(q==='scared')E('#241b33',l,hy+6.5,2,2.4);else O('#241b33',1.6,()=>x.arc(l,hy+4.2,2.5,.2,Math.PI-.2))}
  /* hair and hats */
  if(id==='you'){Q('#f2674f',()=>x.ellipse(0,hy-4,13.6,12,0,Math.PI,0));R('#ffd9c2',-14,hy-7,28,6,3);E('#fff3dc',0,hy-17,4.6);R('#ffcf5a',-10,-27,20,5,2.5);R('#e0a93a',4,-25,5,11,2)}
  else if(id==='pip'){Q('#8468c9',()=>{x.moveTo(-13,hy-3);x.quadraticCurveTo(-8,hy-20,8,hy-16);x.quadraticCurveTo(22,hy-12,19,hy);x.lineTo(13,hy-6);x.closePath()});E('#fff',19,hy+1,3.6);R('#fff',-14,hy-7,27,5,2.5)}
  else if(id==='june'){for(const [a,c,r] of [[-9,-7,6],[-3,-12,7],[5,-11,7],[10,-6,5],[0,-19,6]])E(w.hr,a,hy+c,r);R('#ff7d66',-12,hy-9,24,4,2)}
  else if(id==='marlo'){Q(w.hr,()=>{x.moveTo(-13,hy-2);x.lineTo(-11,hy-22);x.quadraticCurveTo(0,hy-28,12,hy-21);x.lineTo(13,hy-2);x.quadraticCurveTo(0,hy-11,-13,hy-2)})}
  else if(id==='bram'){Q('#e8dcc0',()=>x.ellipse(0,hy-4,13.6,12,0,Math.PI,0));R('#c9b98f',-14,hy-7,28,6,3);Q(w.hr,()=>{x.moveTo(-12,hy+3);x.quadraticCurveTo(0,hy+20,12,hy+3);x.quadraticCurveTo(0,hy+9,-12,hy+3)})}
  else if(id==='tully'){P(w.hr,-13,hy-4,-14,hy-15,-7,hy-12,-4,hy-20,2,hy-13,8,hy-19,10,hy-11,15,hy-12,13,hy-3);R('#fff',-13,hy-8,26,4,2)}
  else if(id==='fitch'){Q(w.hr,()=>x.ellipse(0,hy-4,13.4,11,0,Math.PI,0));R('#7a4a2b',-13,hy-10,26,4,1);for(const e of [-5,5]){E('#c9d6e6',e,hy-9,5);E('#6ad0e6',e,hy-9,3.2)}}
  else if(id==='wren'){E('#d4453f',2,hy-11,13,6,-.15);R('#d4453f',1,hy-19,3,4,1)}
  else if(id==='odette'){Q(w.hr,()=>x.ellipse(0,hy-3,13.6,12,0,Math.PI,0));x.save();x.translate(0,hy-8);x.scale(.5,.5);ICO.star();x.restore()}
  else if(id==='sable'){for(const [a,c,r] of [[-10,-5,5.5],[-5,-11,6],[3,-12,6.5],[9,-7,6]])E(w.hr,a,hy+c,r)}
  x.restore()}
/* people as kept poses: 12 steps to a walk, 5 ways to look, a slow breath and a blink */
function personAt(id,X,Y,o={}){if(o.sq)return person(id,X,Y,o);const mv=o.mv?1:0,n=mv?((Math.floor((o.w||0)/TAU*12)%12)+12)%12:0,l=id==='goose'?((o.lx||0)<0?-1:1):Math.round(clamp(o.lx||0,-1,1)*2)/2,bk=(o.ly||0)<-.55?1:0,br=mv?0:Math.round(Math.sin(clock*2.4+X)*1.5)/1.5*.8,bl=!bk&&(clock*.9+Math.abs(o.id||0)*.7+id.length*.37)%3.4<.13;
  pose('p'+[id,n,mv,l,bk,br,bl,o.mood,o.up?1:0,o.act?1:0],X,Y,84,104,8,()=>person(id,0,0,{w:n*TAU/12,mv,lx:l,ly:bk?-1:0,br,bl,mood:o.mood,up:o.up,act:o.act}))}
function goose(X,Y,o={}){const b=Math.sin(o.w||0),mv=o.mv?1:0,f=(o.lx||0)<0?-1:1,hk=o.act?1:0;x.save();x.translate(X,Y);x.scale(f*(o.z||1),o.z||1);L('#ff9d3c',3,-3,-6,-3-(mv*b*4),0);L('#ff9d3c',3,4,-6,4+(mv*b*4),0);Q('#fff',()=>{x.moveTo(-20,-16);x.quadraticCurveTo(-8,-2,8,-6);x.quadraticCurveTo(18,-14,8,-20);x.quadraticCurveTo(-8,-26,-20,-16)});E('#d8def0',-5,-13,9,5,.15);L('#fff',7,9,-14,10+hk*4,-34+b*mv);E('#fff',11+hk*4,-37,6.5,6);P('#ff9d3c',16+hk*4,-39,26+hk*4,-36-hk*3,16+hk*4,-35);if(hk)P('#e8702c',16+hk*4,-36,24+hk*4,-31,15+hk*4,-33);E('#241b33',12+hk*4,-38,1.6);R('#2c3f8f',4+hk*4,-47,14,6,2);R('#1c2a66',3+hk*4,-42,18,2.6,1);E('#ffd76b',11+hk*4,-44,1.8);x.restore()}
const face=(id)=>pic('p'+id,()=>{x.translate(0,-2);person(id,0,0,{z:id==='bram'?.9:1,mood:'ok'})},56,58,3);

/* ---- night things. k: 0..1 how much light they have left ---- */
const eyes=(X,Y,d,r,c='#fff6cf')=>{E(c,X-d,Y,r,r*1.15);E(c,X+d,Y,r,r*1.15);E('#1a1433',X-d+r*.15,Y+.5,r*.5,r*.62);E('#1a1433',X+d+r*.15,Y+.5,r*.5,r*.62)};
function foeArt(k,X,Y,o={}){const t=o.t||0,z=.62+.38*(o.k??1),h=Math.sin(t*6),sq=o.lit?Math.sin(t*50)*.05:0;x.save();x.translate(X,Y);x.scale(z*(1+sq),z*(1-sq));
  if(k==='gloam'){const j=Math.abs(h)*4;x.translate(0,-j);E('#3b3277',-5,1+j*.4,4,2.6);E('#3b3277',5,1+j*.4,4,2.6);Q('#3b3277',()=>{x.moveTo(-14,-6);x.quadraticCurveTo(-16,-22,-10,-32);x.quadraticCurveTo(-5,-25,0,-25);x.quadraticCurveTo(5,-25,10,-32);x.quadraticCurveTo(16,-22,14,-6);x.quadraticCurveTo(0,4,-14,-6)});E('#5a4fa8',-4,-19,6,4,-.4);eyes(0,-14,5.4,4.4);if(o.lit)E('#1a1433',0,-6,2,2.6);else O('#1a1433',1.6,()=>x.arc(0,-8,2.4,.3,2.8))}
  else if(k==='snuf'){x.translate(0,-3-Math.abs(h)*2);Q('#47529a',()=>{x.moveTo(-10,0);x.quadraticCurveTo(-13,-20,0,-24);x.quadraticCurveTo(13,-20,10,0)});E('#7f8ad0',-6,-8,4.5,4);E('#7f8ad0',6,-8,4.5,4);E('#2b2f66',0,-7,3,3+h);eyes(0,-15,4,3.2);L('#47529a',3,-3,-23,-9,-31);L('#47529a',3,3,-23,9,-31)}
  else if(k==='puff'){x.translate(0,-Math.max(0,h)*7);R('#f0dcc4',-7,-14,14,14,6);Q('#c74f8f',()=>x.ellipse(0,-13,19,17,0,Math.PI,0));E('#ffd0e6',-8,-20,3.4,2.6);E('#ffd0e6',5,-24,3.8,3);E('#ffd0e6',11,-17,2.4,2);eyes(0,-7,3.6,2.4);L('#7a2348',2,-7,-11,-2,-9);L('#7a2348',2,7,-11,2,-9)}
  else if(k==='snap'){if(o.st===0){for(let i=0;i<3;i++)E('#bfe9ea99',Math.sin(t*2+i*2)*9,-2-((t*9+i*7)%12),2.5);E('#2d6b66',0,0,12,4);eyes(0,-3,5,2.6);}else{const op=o.st===1?1:.25;Q('#3f9a7a',()=>x.ellipse(0,-6,17,11,0,0,Math.PI));E('#ff9aa8',0,-7,13,6*op+1);Q('#57b890',()=>x.ellipse(0,-7-op*7,17,12,0,Math.PI,0));eyes(0,-17-op*7,7,4);P('#fff',-11,-7-op*7,-7,-7-op*7,-9,-2-op*7);P('#fff',11,-7-op*7,7,-7-op*7,9,-2-op*7)}}
  else if(k==='frost'){L('#7d6a8a',3,-12,-14,-21,-20+h*3);L('#7d6a8a',3,12,-14,21,-20-h*3);E('#dff1ff',0,-9,14,11);E('#f4fbff',0,-22,10,9);R('#7a6fe0',-10,-17,20,5,2.5);R('#7a6fe0',5,-16,5,11,2);eyes(0,-24,4,2.6,'#bfe4ff');E('#7fc4ee',0,-19,1.8)}
  else if(k==='echo'){x.translate(0,-8+Math.sin(t*3)*4);x.globalAlpha*=.85;Q('#8f7fd6',()=>{x.moveTo(-13,-2);x.quadraticCurveTo(-13,-28,0,-28);x.quadraticCurveTo(13,-28,13,-2);x.quadraticCurveTo(8,-7,4,-2);x.quadraticCurveTo(0,-7,-4,-2);x.quadraticCurveTo(-8,-7,-13,-2)});E('#2b2256',0,-9,4,3.4+h*1.4);O('#d8d0ff',1.6,()=>x.arc(0,-9,8+(t*14%12),-.6,.6));O('#d8d0ff',1.6,()=>x.arc(0,-9,8+(t*14%12),2.5,3.7));eyes(0,-19,5,3)}
  else{L('#2c2858',5,-6,-24,-9+h*3,0);L('#2c2858',5,6,-24,9-h*3,0);Q('#363069',()=>{x.moveTo(-12,-20);x.quadraticCurveTo(-13,-62,0,-68);x.quadraticCurveTo(13,-62,12,-20);x.quadraticCurveTo(0,-14,-12,-20)});L('#363069',4,-10,-44,-19,-26+h*2);L('#363069',4,10,-44,19,-26-h*2);eyes(0,-54,4.6,3.4)}
  x.restore()}
function bossArt(id,X,Y,o={}){const t=o.t||0,k=o.k??1,st=o.st;x.save();x.translate(X,Y);if(o.lit)x.translate(Math.sin(t*60)*1.5,0);
  if(id==='moth'){const f=st==='sip'?.75+Math.sin(t*3)*.08:.55+Math.abs(Math.sin(t*9))*.5;x.translate(0,st==='sip'?-22:-46+Math.sin(t*3)*6);for(const s of [-1,1]){x.save();x.scale(s*f,1);Q('#b98be0',()=>{x.moveTo(4,-4);x.bezierCurveTo(28,-46,70,-34,62,-6);x.bezierCurveTo(56,10,22,10,4,2)});Q('#9668c9',()=>{x.moveTo(4,0);x.bezierCurveTo(30,4,46,20,34,34);x.bezierCurveTo(20,40,8,22,4,6)});E('#ffe9a8',42,-17,9,8);E('#4a2f78',42,-17,5,4.5);E('#ffd0e6',26,20,5);x.restore()}E('#f4e4d0',0,4,9,18);E('#fff6e6',0,-12,10,9);O('#f4e4d0',2.5,()=>{x.moveTo(-4,-19);x.quadraticCurveTo(-10,-34,-19,-33)});O('#f4e4d0',2.5,()=>{x.moveTo(4,-19);x.quadraticCurveTo(10,-34,19,-33)});if(st==='sip'){O('#3a2a55',2,()=>x.arc(-4,-13,3,0,Math.PI));O('#3a2a55',2,()=>x.arc(4,-13,3,0,Math.PI))}else{E('#3a2a55',-4,-13,2.8,3.4);E('#3a2a55',4,-13,2.8,3.4)}}
  else if(id==='bark'){const w=st==='in'?Math.sin(t*5)*4:0,u=st==='wind'?-14-t*8:st==='open'?3:0;R('#4a3020',-28,-12+Math.max(0,w),18,14,6);R('#4a3020',10,-12+Math.max(0,-w),18,14,6);x.translate(0,u);Q('#6b4a30',()=>{x.moveTo(-36,-8);x.quadraticCurveTo(-32,-40,-30,-72);x.lineTo(30,-72);x.quadraticCurveTo(32,-40,36,-8);x.quadraticCurveTo(0,4,-36,-8)});Q('#7f5a3a',()=>{x.moveTo(-36,-8);x.quadraticCurveTo(-32,-40,-30,-72);x.lineTo(2,-72);x.quadraticCurveTo(-4,-34,-8,-3)});E('#c99a63',0,-72,30,10);E('#a87a48',0,-72,20,6.5);E('#c99a63',0,-72,10,3);L('#6b4a30',8,-32,-40,-52,-26+w);L('#6b4a30',8,32,-40,52,-26-w);E('#4f8a55',-24,-76,9,5);E('#6aa866',-14,-78,7,4);if(st==='open'){E('#2b1a10',0,-42,16);E('#ffcf5a',0,-42,13);E('#fff6cf',0,-42,7);E('#2b1a10',Math.sin(t*5)*3,-42,3.5,5)}else{E('#2b1a10',0,-42,15,4);L('#2b1a10',4,-17,-52,0,-47);L('#2b1a10',4,17,-52,0,-47)}O('#2b1a10',4,()=>st==='open'?x.arc(0,-14,7,Math.PI,0):x.arc(0,-24,8,.3,2.8))}
  else{const run=Math.sin(t*14)*4,c=o.carry;L('#3a2f55',5,-7,-10,-8+run,0);L('#3a2f55',5,7,-10,8-run,0);if(c){E('#b98a55',-17,-30,17,19);R('#8a4f2a',-26,-54,7,16,3);R('#a5633a',-17,-57,7,18,3)}Q('#4b3f7a',()=>{x.moveTo(-18,-6);x.quadraticCurveTo(-16,-40,0,-44);x.quadraticCurveTo(16,-40,18,-6);x.quadraticCurveTo(0,0,-18,-6)});Q('#5d50a0',()=>{x.moveTo(-15,-36);x.quadraticCurveTo(0,-64,15,-36);x.quadraticCurveTo(0,-22,-15,-36)});E('#f0dcc4',0,-38,10,8);E('#3a2f55',-4.5,-39,4.5,4);E('#3a2f55',4.5,-39,4.5,4);E('#fff',-4.5,-39,2);E('#fff',4.5,-39,2);E('#241b33',0,-33,2,1.6);L('#5d50a0',4,14,-26,22,-34);R('#fff3dc',19,-46,6,13,2);if(!o.lit)flame(22,-46,.22,1)}
  x.restore()}
/* The Hush: a crescent-headed lamp with nothing inside, wrapped in willow leaves */
const HP2=[];for(let i=0;i<11;i++)HP2.push([(i-5)*3.4,Math.sin(i*2.3)*8]);
function hushArt(X,Y,o={}){const t=o.t||0,sc=o.z||1,lean=o.lean||0,g=o.gust||0;x.save();x.translate(X,Y);x.scale(sc,sc);
  for(let layer=0;layer<2;layer++)for(let i=layer;i<11;i+=2){const [a,q]=HP2[i],s=Math.sin(t*1.7+i*.8)*4;x.strokeStyle=layer?'#4d7580':'#2c4a5a';x.lineWidth=layer?6:9;x.lineCap='round';x.beginPath();x.moveTo(a*.35+lean*8,-86);x.quadraticCurveTo(a*1.1+lean*3,-50,a*1.9+s,-6+q*.6);x.stroke();E(layer?'#6b98a0':'#3a5f6e',a*1.9+s,-4+q*.6,3.4,6,s*.05)}
  const as=g*22;O('#6b5a4a',4,()=>{x.moveTo(-9+lean*6,-74);x.quadraticCurveTo(-30,-58,-22,-40);});for(const q of [-5,0,5])L('#6b5a4a',2.4,-22,-40,-24+q,-29);
  if(o.lit){O('#6b5a4a',4,()=>{x.moveTo(9+lean*6,-74);x.quadraticCurveTo(32,-84,16,-100)});for(const q of [-6,0,6])L('#6b5a4a',2.4,16,-100,8+q,-108)}else{O('#6b5a4a',4,()=>{x.moveTo(9+lean*6,-74);x.quadraticCurveTo(34,-64,18+as*.1,-78-as*.4)});L('#6b5a4a',2.6,18+as*.1,-78-as*.4,12,-92-as*.2)}
  x.translate(lean*12,-108+Math.sin(t*1.3)*2);x.rotate(-.75+Math.sin(t*.9)*.06+lean*.2);if(o.full)E('#ffcf5a',9,0,17);if(o.full)E('#fff3c4',9,0,11);
  Q('#e4ebf0',()=>{x.arc(0,0,25,.75,TAU-.75);x.arc(12,0,18.2,-1.24,1.24,true)});O('#a9b8c6',2,()=>x.arc(1,0,21,2.2,4.1));L('#a9b8c6',1.6,-21,-8,-14,-4,-17,2);x.rotate(.75);
  const ex=7,ey=-6;if(o.full){O('#7a4a1a',2.4,()=>x.arc(ex-5,ey,3.4,Math.PI,TAU));O('#7a4a1a',2.4,()=>x.arc(ex+6,ey,3.4,Math.PI,TAU));O('#7a4a1a',2,()=>x.arc(ex+.5,ey+5,4,.3,2.8))}else if(o.lit){L('#dff4ff',3,ex-8,ey,ex-2,ey);L('#dff4ff',3,ex+3,ey,ex+9,ey)}else{E('#dff4ff',ex-5,ey,3.3,4+g*2);E('#dff4ff',ex+6,ey,3.3,4+g*2)}
  x.restore()}

/* ---- trees ---- */
function treeArt(g,v){const pine=(a,b,c,sn)=>{R('#5a3a28',-5,-22,10,22,3);const H=[[30,-16,38],[25,-40,34],[18,-62,30]];H.forEach(([w,y,h],i)=>{const q=(k,cc)=>Q(cc,()=>{x.moveTo(-w,y);x.quadraticCurveTo(-w*.4,y-h*.45,0,y-h);x.quadraticCurveTo(w*.4,y-h*.45,w,y);x.quadraticCurveTo(w*.5,y+7,0,y+4);x.quadraticCurveTo(-w*.5,y+7,-w,y)});q(1,i%2?b:a);Q(c,()=>{x.moveTo(-w*.85,y);x.quadraticCurveTo(-w*.35,y-h*.45,-1,y-h);x.quadraticCurveTo(-w*.05,y-h*.4,-w*.2,y+3)});if(sn)Q('#eef7ff',()=>{x.moveTo(-w*.62,y-h*.3);x.quadraticCurveTo(-w*.3,y-h*.6,0,y-h-1);x.quadraticCurveTo(w*.3,y-h*.6,w*.62,y-h*.3);x.quadraticCurveTo(w*.3,y-h*.38,w*.15,y-h*.24);x.quadraticCurveTo(-w*.1,y-h*.42,-w*.25,y-h*.22)})})};
  if(g===0)pine(['#2f7a5c','#37805a','#2a6f60'][v],['#3a8d66','#459463','#33806a'][v],['#54a878','#62ac70','#4a9a7e'][v]);
  else if(g===1){Q('#e6dcd0',()=>{x.moveTo(-8,0);x.quadraticCurveTo(-4,-30,-7,-52);x.lineTo(7,-52);x.quadraticCurveTo(4,-30,9,0)});for(const y of [-14,-30,-41])L('#a9988e',2,-4,y,1,y+1);const c=['#7a5cc0','#4f73c9','#a552a8'][v],d=['#9a7ee0','#7197e6','#c878cc'][v];Q(c,()=>{x.moveTo(-36,-50);x.bezierCurveTo(-34,-96,34,-96,36,-50);x.quadraticCurveTo(0,-38,-36,-50)});Q(d,()=>{x.moveTo(-32,-54);x.bezierCurveTo(-28,-90,4,-92,8,-86);x.quadraticCurveTo(-20,-80,-22,-52)});for(const [a,b,r] of [[-15,-62,5],[2,-74,6],[16,-58,5],[22,-68,3],[-4,-55,3]])E('#a8fff0',a,b,r,r*.8)}
  else if(g===2){Q('#6b5238',()=>{x.moveTo(-9,0);x.quadraticCurveTo(-2,-26,-12,-52);x.lineTo(8,-56);x.quadraticCurveTo(4,-26,10,0)});const c=['#5f8a4a','#6d9148','#527f55'][v],d=['#86ad5c','#93b45a','#74a06a'][v];for(const [a,b,r] of [[-20,-64,19],[17,-66,20],[0,-80,20]])E(c,a,b,r,r*.85);for(let i=-4;i<=4;i++)O(i%2?c:d,5,()=>{x.moveTo(i*8,-66);x.quadraticCurveTo(i*10,-44,i*9+(i%2)*3,-24-Math.abs(i)*2)});E(d,-9,-82,14,9,-.3)}
  else if(g===3)pine(['#3d6f86','#456f92','#38697c'][v],['#4a809a','#5280a4','#437a8e'][v],['#6a9fb6','#729fc0','#6097aa'][v],1);
  else if(g===4){Q('#7a5440',()=>{x.moveTo(-9,0);x.quadraticCurveTo(-12,-30,6,-50);x.quadraticCurveTo(14,-60,8,-68);x.lineTo(18,-66);x.quadraticCurveTo(20,-50,10,-40);x.quadraticCurveTo(0,-26,9,0)});const c=['#c9683c','#d08a3a','#b5524a'][v],d=['#e8904f','#ecb052','#d6756a'][v];for(const [a,b,w] of [[14,-74,30],[-8,-60,20],[26,-56,17]]){E(c,a,b,w,w*.42);E(d,a-4,b-4,w*.7,w*.24)}}
  else{const c=['#4a4262','#443f66','#50405c'][v];Q(c,()=>{x.moveTo(-11,0);x.quadraticCurveTo(-2,-34,-7,-60);x.lineTo(5,-60);x.quadraticCurveTo(5,-30,12,0)});L(c,6,-3,-52,-20,-74,-16,-92);L(c,6,2,-54,18,-76,14,-96);L(c,4,-18,-72,-32,-78);L(c,4,17,-74,31,-84);L(c,4,0,-58,1,-88);L('#6b5f8a',2,-5,-20,-3,-44);if(v!==2){const a=v?18:-32,b=v?-74:-78;L('#8d7a5a',1.5,a,b,a,b+10);R('#ffd76b',a-4,b+10,8,10,3)}}}
const TREE=[],STUMP=mk(40,24,()=>{E('#4d3222',0,-6,13,6);R('#6b4730',-12,-13,24,8,3);E('#d9ab74',0,-13,12,5);E('#b98650',0,-13,7,2.8);E('#d9ab74',0,-13,3,1.2)});
for(let g=0;g<6;g++){TREE.push([0,1,2].map(v=>mk(84,112,()=>treeArt(g,v))))}
/* small ground details per region */
const DECO=[];{const tuft=(c,d)=>()=>{L(c,2.4,-5,0,-7,-8);L(d,2.4,0,0,0,-11);L(c,2.4,5,0,8,-8)},fl=c=>()=>{L('#4f8a5a',2,0,0,0,-7);for(let i=0;i<5;i++)E(c,Math.cos(i*1.256)*3,-10+Math.sin(i*1.256)*3,2.2);E('#ffe27a',0,-10,1.8)},sh=(c,d)=>()=>{R('#e6dcd0',-2,-7,4,7,1);Q(c,()=>x.ellipse(0,-6,7,6,0,Math.PI,0));E(d,-2,-9,1.6)},st=(c,d)=>()=>{E(c,0,-4,8,5);E(d,-2,-6,5,2.6)},rd=()=>{L('#7d9a55',2,-3,0,-5,-18);L('#7d9a55',2,2,0,3,-22);R('#8a5a35',-7,-25,4,9,2);R('#8a5a35',1,-29,4,9,2)},sn=()=>{E('#e4f2fb',0,-2,12,4);E('#fff',-3,-4,6,3)},pil=()=>{R('#6d6a8c',-7,-16,14,16,2);R('#8986a8',-9,-19,18,5,2);L('#55527a',1.6,-2,-13,2,-7)},leaf=()=>{E('#c9683c',-4,-2,4,2,.4);E('#e8904f',4,-3,4,2,-.5)};
  [[tuft('#3f8a5f','#58a874'),fl('#fff'),tuft('#3f8a5f','#66b07a'),sh('#d9583f','#fff')],[sh('#58c9c0','#d8fff8'),sh('#a07ae0','#e8d8ff'),tuft('#4f5a9a','#6a78bd'),fl('#8ff0e0')],[rd,rd,tuft('#5f8f55','#86b066'),st('#5f7a66','#7f9a80')],[sn,sn,st('#8fa9bd','#c4d8e6'),tuft('#8fb8cc','#cfe6f2')],[st('#8d7a66','#b09a80'),leaf,st('#7a6a5c','#a08c74'),leaf],[pil,st('#4f4a6b','#6b6690'),tuft('#4a4a72','#5f5f8f'),st('#57527a','#77729a')]].forEach(a=>DECO.push(a.map(f=>mk(30,32,f))))}

/* ---- things in the world ---- */
function boxArt(X,Y,p,ring){const w=p>0?Math.sin(clock*40)*2:0;x.save();x.translate(X+w,Y);E('#0004',0,1,18,5);R('#6b4028',-16,-18,32,18,4);R('#8d5636',-16,-18,15,18,4);x.save();x.translate(0,-17);x.rotate(-p*.4);R(['','#a5633a','#5f7fc0','#7fb8d8','#8a6ac0'][ring],-17,-9,34,11,5);x.restore();R('#ffd76b',-4,-17,8,8,2);E('#6b4028',0,-13,1.8);x.restore();if(p<=0){const s=(clock*.8+Math.abs(X))%2;if(s<.5){x.save();x.translate(X+11,Y-24);x.scale(Math.sin(s*6.28)*.6+.01,Math.sin(s*6.28)*.6+.01);ICO.spark();x.restore()}}}
/* anything that doesn't move is drawn once and kept */
const SPR={};const spr=(k,w,h,f)=>SPR[k]||(SPR[k]=mk(w,h,f,2.5));
function oldLamp(o){const X=o.x,Y=o.y;E('#0004',X,Y+2,20,6);R('#5c5a7c',X-14,Y-8,28,10,3);R('#77759c',X-5,Y-62,10,56,3);O('#77759c',5,()=>{x.moveTo(X,Y-62);x.quadraticCurveTo(X,Y-80,X+14,Y-78)});R('#3f3d5c',X+5,Y-76,18,5,2);R(o.lit?'#ffe39a':'#565478',X+7,Y-71,14,16,3);R('#3f3d5c',X+5,Y-56,18,4,2);if(o.lit)flame(X+14,Y-57,.22,X);if(o.p>0&&!o.lit)O('#ffcf5a',5,()=>x.arc(X,Y-30,32,-Math.PI/2,-Math.PI/2+TAU*o.p/2.2))}
function post(o,i){putW(spr('post'+(o.on?1:0),26,76,()=>{x.translate(0,-6);postBody({x:0,y:0,on:o.on})}),o.x,o.y+6);if(o.on)flame(o.x,o.y-49,.2,i)}
function postBody(o){E('#0004',o.x,o.y+2,11,4);R('#6b4730',o.x-3,o.y-48,6,49,2);R('#8a5f40',o.x-3,o.y-48,2.5,49,1);R('#4d3222',o.x-9,o.y-66,18,4,2);R(o.on?'#ffe9a0':'#4a5080',o.x-7,o.y-62,14,14,3);R('#4d3222',o.x-9,o.y-49,18,4,2)}
function tent(X,Y,c,d){putW(spr('tent'+c,66,72,()=>{x.translate(0,-12);tentBody(0,0,c,d)}),X,Y+12)}
function tentBody(X,Y,c,d){E('#0004',X,Y+3,30,8);P(c,X-29,Y,X,Y-42,X+29,Y);P(d,X,Y-42,X+29,Y,X+8,Y);P('#2a2140',X-9,Y,X,Y-26,X+9,Y);L('#fff3dc',2.5,X,Y-42,X,Y-52);P('#ffcf5a',X,Y-52,X+11,Y-49,X,Y-45)}
/* buildings, by level */
const BART={
  bench(l){R('#6b4730',-20,-14,6,14,2);R('#6b4730',14,-14,6,14,2);R('#a5744a',-24,-22,48,9,3);R('#c08e5c',-24,-22,48,4,2);x.save();x.translate(-8,-20);ICO.axe();x.restore();if(l>1){R('#8fa0b8',6,-31,11,9,2);R('#6d7d96',9,-36,5,6,1)}if(l>2){R('#6b4730',-25,-58,4,38,1);R('#6b4730',21,-58,4,38,1);P('#d4574a',-32,-54,0,-72,32,-54);P('#b0443a',0,-72,32,-54,0,-54)}},
  pack(l){R('#6b4730',-20,-44,5,44,2);R('#6b4730',15,-44,5,44,2);R('#8a5f40',-22,-44,44,5,2);for(let i=0;i<l;i++){x.save();x.translate(-11+i*11,-10-(i%2)*4);x.scale(.92,.92);ICO.bag();x.restore()}},
  lamp(l){R('#6b4730',-19,-13,6,13,2);R('#6b4730',13,-13,6,13,2);R('#5f7fa8',-23,-20,46,8,3);for(let i=0;i<l;i++){x.save();x.translate(-13+i*13,-19);x.scale(.95,.95);ICO.lamp();x.restore()}},
  pot(l){L('#6b4730',4,-20,0,-2,-46);L('#6b4730',4,20,0,2,-46);L('#8a8fa8',2,0,-42,0,-28);flame(0,-2,.3,5);Q('#3d4260',()=>x.ellipse(0,-24,16,16,0,0,Math.PI));E('#575d80',0,-24,16,5);E(l>1?'#ff9d5a':'#d9a45a',0,-24,12,3.4);if(l>1){E('#8fd07a',-4,-25,2);E('#fff3dc',4,-24,2)}for(let i=0;i<3;i++){const t=(clock*.5+i/3)%1;x.globalAlpha=(1-t)*.5;E('#fff',Math.sin(t*6+i)*5,-30-t*26,4+t*5);x.globalAlpha=1}},
  tarp(l){L('#6b4730',4,-24,0,-22,-40);L('#6b4730',4,24,0,22,-40);const s=Math.sin(clock*1.6)*2;Q(l>1?'#e8a23c':'#5a9ac0',()=>{x.moveTo(-28,-36);x.quadraticCurveTo(0,-58+s,28,-36);x.quadraticCurveTo(0,-40+s,-28,-36)});Q(l>1?'#f7c469':'#7db8da',()=>{x.moveTo(-28,-36);x.quadraticCurveTo(-8,-56+s,2,-47+s);x.quadraticCurveTo(-10,-42,-28,-36)});for(let i=0;i<4;i++)R('#8a4f2a',-14+i*7,-9-(i%2)*4,7,9+(i%2)*4,2)},
  garden(l){R('#5a3f2c',-23,-9,46,11,4);R('#7a573c',-23,-11,46,5,3);for(let i=0;i<l*3;i++){const X=-17+i*(34/(l*3-1)),h=9+(i*7%8)+Math.sin(clock*2+i)*1.2;L('#3f8a7a',2.4,X,-9,X,-9-h);E('#8ff0e0',X,-11-h,4.4,4);E('#eafffb',X-1,-12-h,1.6)}},
  chime(l){L('#6b4730',5,-16,0,-16,-52);L('#6b4730',5,-16,-50,18,-50);for(let i=0;i<2+l*2;i++){const X=-9+i*(26/(1+l*2)),s=Math.sin(clock*2+i)*3;L('#cfd6ff',1.2,X,-49,X+s*.4,-40);L(['#ffd76b','#8fd0e6','#ff9d8a'][i%3],4,X+s*.4,-40,X+s,-24-(i%3)*4)}},
  tower(l){L('#6b4730',5,-20,0,-13,-70);L('#6b4730',5,20,0,13,-70);L('#8a5f40',3.5,-18,-16,15,-44);L('#8a5f40',3.5,18,-16,-15,-44);R('#8a5f40',-22,-76,44,8,2);R('#a5744a',-20,-90,40,14,2);R('#ffe39a',-7,-101,14,12,3);P(l>1?'#7a6fe0':'#5f8a6a',-25,-100,0,-122,25,-100)},
  beacon(){Q('#77759c',()=>{x.moveTo(-22,0);x.lineTo(-14,-74);x.lineTo(14,-74);x.lineTo(22,0)});Q('#9290b8',()=>{x.moveTo(-22,0);x.lineTo(-14,-74);x.lineTo(-3,-74);x.lineTo(-6,0)});for(const y of [-20,-42,-62])L('#605e86',2,-17,y,17,y);R('#d9a441',-20,-80,40,8,3);flame(0,-80,.8,2);L('#d9a441',3,-16,-80,-16,-104);L('#d9a441',3,16,-80,16,-104);P('#d9a441',-22,-104,0,-120,22,-104)},
  fence(l){for(const s of [-14,0,14]){R('#6b4730',s-3,-26,6,26,2)}O('#4f8a55',5,()=>{x.moveTo(-20,-12);x.quadraticCurveTo(-7,-26,0,-13);x.quadraticCurveTo(8,-2,20,-14)});if(l>1)O('#6aa866',4,()=>{x.moveTo(-20,-20);x.quadraticCurveTo(-7,-8,2,-20);x.quadraticCurveTo(10,-28,20,-19)});for(const [a,b] of [[-10,-18],[4,-9],[14,-15]])E('#ff8fa8',a,b,3)},
  posts(l){R('#6b4730',-3,-38,6,38,2);R('#4d3222',-9,-55,18,4,2);R('#ffe9a0',-7,-51,14,13,3);R('#4d3222',-9,-39,18,4,2);flame(0,-39,.18,3);for(let i=1;i<l;i++)R('#8a5f40',-18+i*10,-6,8,6,2)}};
const padImg=(k,l)=>pic('b'+k+l,()=>{x.translate(0,-4);const s=k==='tower'||k==='beacon'?.42:k==='bench'?.62:.8;x.scale(s,s);BART[k](l)},54,54,3);
/* the Hush portrait and creature pictures for the book */
const foeImg=k=>pic('f'+k,()=>{x.translate(0,-6);if(BOSS[k]){x.scale(.55,.55);if(k==='moth')x.translate(0,-18);bossArt(k,0,0,{t:1,st:k==='bark'?'open':'in'})}else{const s=k==='tall'?.66:1.1;x.scale(s,s);foeArt(k,0,0,{t:.2,st:1})}},58,58,3),hushImg=f=>pic('h'+f,()=>{x.translate(0,-3);x.scale(.44,.44);hushArt(-3,0,{t:1,full:f})},58,62,3);
/* ===== SOUND: made from oscillators and noise, started on the first touch ===== */
const A=(()=>{let c=null,m,nb,drone,fireG,next=0,beat=0;const F=n=>220*Math.pow(2,n/12);
  const start=()=>{if(c){if(c.state==='suspended')c.resume().catch(()=>{});return}try{c=new(window.AudioContext||window.webkitAudioContext)();m=c.createGain();m.gain.value=S.mute?0:.5;const k=c.createDynamicsCompressor();m.connect(k);k.connect(c.destination);
      nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const o=c.createOscillator(),o2=c.createOscillator(),f=c.createBiquadFilter();drone=c.createGain();drone.gain.value=0;o.type='sawtooth';o.frequency.value=55;o2.type='sawtooth';o2.frequency.value=58.6;f.type='lowpass';f.frequency.value=190;o.connect(f);o2.connect(f);f.connect(drone);drone.connect(m);o.start();o2.start();
      const n=c.createBufferSource(),f2=c.createBiquadFilter();n.buffer=nb;n.loop=true;f2.type='lowpass';f2.frequency.value=420;fireG=c.createGain();fireG.gain.value=0;n.connect(f2);f2.connect(fireG);fireG.connect(m);n.start()}catch(e){c=null}};
  const t=(n,d=.15,v=.2,ty='triangle',w=0,sl=0)=>{if(!c||S.mute)return;try{const o=c.createOscillator(),g=c.createGain(),T0=c.currentTime+w,f=F(n);o.type=ty;o.frequency.setValueAtTime(f,T0);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*sl),T0+d);g.gain.setValueAtTime(0,T0);g.gain.linearRampToValueAtTime(v,T0+.008);g.gain.exponentialRampToValueAtTime(.001,T0+d);o.connect(g);g.connect(m);o.start(T0);o.stop(T0+d+.03)}catch(e){}};
  const n=(d,v,fr,ty='bandpass',w=0,to=0)=>{if(!c||S.mute)return;try{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),T0=c.currentTime+w;s.buffer=nb;f.type=ty;f.frequency.setValueAtTime(fr,T0);if(to)f.frequency.exponentialRampToValueAtTime(to,T0+d);g.gain.setValueAtTime(v,T0);g.gain.exponentialRampToValueAtTime(.001,T0+d);s.connect(f);f.connect(g);g.connect(m);s.start(T0,Math.random()*.4);s.stop(T0+d+.03)}catch(e){}};
  const seq=(a,g=.08,d=.25,v=.18,ty)=>a.forEach((q,i)=>t(q,d,v,ty,i*g));
  const PENT=[0,2,4,7,9,12,14,16];let last={};
  const fx={hit:()=>{n(.07,.35,900);t(-12,.07,.2,'square',0,.6)},fell:()=>{n(.35,.4,500,'lowpass',0,120);t(-17,.25,.3,'sine',.05,.5)},
    get:i=>t(7+PENT[i%8],.12,.14),stash:i=>t(PENT[i%8]+(i>7?12:0),.1,.13,'triangle'),feed:i=>{n(.12,.18,1400,'bandpass',0,500);t(-5+PENT[i%8],.1,.1)},
    level:()=>{seq([0,4,7,12,16,19],.09,.5,.2);n(.8,.3,300,'bandpass',0,2400)},built:()=>{n(.06,.4,1200);n(.06,.4,1000,'bandpass',.12);seq([7,12,16],.09,.3,.18,'triangle')},pay:i=>t(12+PENT[i%8],.06,.07,'square'),
    pop:i=>{t(5+Math.min(i,14)*1.5,.16,.17,'sine',0,1.9);n(.1,.14,2400)},hurt:()=>{t(-5,.25,.25,'square',0,.5);n(.15,.3,400)},heal:()=>seq([12,16],.07,.2,.13,'sine'),
    keep:r=>seq([[12,16,19],[12,16,19,24],[7,12,16,19,24],[7,11,14,19,23,26,31]][r],.085,.5,.17),spark:()=>seq([19,24],.06,.2,.1,'sine'),friend:()=>seq([0,4,7,4,7,12,16],.1,.35,.18),
    hushsee:()=>{t(-19,1.2,.25,'sawtooth',0,1.1);n(1,.12,300)},gust:()=>n(1,.5,250,'bandpass',0,1500),driven:()=>{t(20,.5,.2,'sine',0,.3);seq([12,19,24],.06,.3,.15)},hunt:()=>{t(-22,.7,.35,'sawtooth',0,1.6);t(-21,.7,.3,'sawtooth')},
    night:()=>{t(-12,2.2,.2,'sine');t(-9,2.2,.15,'sine',.3);t(-5,2.4,.12,'sine',.6)},dawn:()=>seq([0,7,12,16,19,24],.14,.8,.15,'sine'),dusk:()=>{t(7,1.4,.16,'sine');t(3,1.6,.16,'sine',.5)},
    stomp:()=>{t(-24,.4,.6,'sine',0,.5);n(.3,.5,160,'lowpass')},boss:()=>seq([-12,-11,-12,-6],.18,.5,.3,'sawtooth'),win:()=>seq([0,4,7,12,7,12,16,19,24],.13,.7,.2),lose:()=>seq([7,3,0,-5],.25,.7,.2,'triangle'),tap:()=>t(12,.05,.1),no:()=>t(-4,.12,.12,'square',0,.8),
    honk:()=>{t(2,.14,.22,'sawtooth',0,.8);t(1,.16,.22,'sawtooth',.16,.7)},toot:()=>seq([7,7,12],.1,.18,.12,'sawtooth'),flare:()=>{n(.6,.5,2600,'bandpass',0,300);t(24,.6,.2,'sine',0,.4);t(12,.6,.2,'triangle')},chill:()=>t(26,.3,.12,'sine',0,.6),dry:()=>t(0,.4,.14,'triangle',0,.4),zap:()=>t(28,.12,.08,'square',0,.4),fall:()=>t(36,.9,.09,'sine',0,.3)};
  return{start,fx:(k,a)=>{const w=clock;if(last[k]&&w-last[k]<.03)return;last[k]=w;fx[k]&&fx[k](a|0)},mute(){if(m)m.gain.value=S.mute?0:.5},stop(){if(c&&c.state==='running')c.suspend().catch(()=>{})},
    tick(o){if(!c||S.mute||c.state!=='running')return;const T0=c.currentTime;drone.gain.setTargetAtTime(o.fear*.26,T0,.3);fireG.gain.setTargetAtTime(o.fire*.12,T0,.2);if(o.fire>.1&&Math.random()<.06)n(.03,.12*o.fire,1800+Math.random()*2000);
      if(T0>next){next=T0+(o.night?.62:.44);beat++;if(o.quiet)return;const sc=o.night?[0,3,5,7,10,12]:[0,2,4,7,9,12],b=beat%16;if(b%8===0)t((o.night?[-24,-27,-22,-29]:[-12,-15,-17,-10])[(beat>>3)%4],2.6,.13,'sine');if(Math.random()<(o.night?.3:.55))t(sc[Math.random()*6|0]+(o.night?0:12),.7,.045,'sine');if(o.night&&Math.random()<.35){t(43,.05,.018,'square');t(43,.05,.018,'square',.08)}}}}})();

/* ===== SAVE ===== */
const KEY='hollowlight-camp-v1';let S=newSave(),s=null,storeOK=true;
function load(){let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){storeOK=false}if(!raw)return null;try{const o=JSON.parse(raw),d=newSave();if(!o||!o.S||o.S.v!==1)return null;for(const k in d)if(typeof o.S[k]===typeof d[k]&&o.S[k]!==null&&Array.isArray(o.S[k])===Array.isArray(d[k])&&(typeof d[k]!=='number'||isFinite(o.S[k])))d[k]=o.S[k];
    d.trail=clamp(d.trail|0,1,5);d.open=clamp(d.open|0,1,5);d.trail=Math.min(d.trail,d.open);if(!ROLE[d.role])d.role='camper';d.with=d.with.filter(k=>CREW[k]);S=d;return o.run||null}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({S,run:s&&!s.ghost&&!s.banked&&s.mode!=='over'&&s.mode!=='won'?s:null},(k,v)=>k==='m'||k==='ev'?undefined:typeof v==='number'?Math.round(v*1000)/1000:v));storeOK=true}catch(e){storeOK=false}}
function revive(r){if(!r||r.v!==1||!Array.isArray(r.trees)||!r.p||!r.fire)return false;const bk=JSON.stringify(S);try{r.m=S;r.ev=[];s=r;buildGrid(s);derive(s);if(!isFinite(s.p.x+s.p.y+s.fire.fuel+s.pt)||s.fire.lv<1||s.fire.lv>5)throw 0;goal(s);lightR(s);const md=s.mode,t=JSON.stringify(s,(k,v)=>k==='m'?undefined:v);step(s,0,0,1e-4);s=JSON.parse(t);s.m=S;s.ev=[];s.mode=md;if(md==='gift'&&!(s.offer&&s.offer.length&&s.offer.every(k=>GIFT[k])))s.mode='play';buildGrid(s);derive(s);return true}catch(e){S=JSON.parse(bk);s=null;return false}}

/* ===== VIEW STATE ===== */
let VW=430,sc=1,vh=800,ratio=2,cw=375,ch=812,seenSize='',cam={x:0,y:60},shake=0,freeze=0,dark=0,bits=[],fly=[],nums=[],rings=[],embers=[],bolts=[],stick=null,keys={},last=0,acc=0,pace=0,paused=false,banner=null,crewV={},says=[],flash=0,stashN=0,getN=0,getT=0,swing=0,hitT=null,sleepT=0,slow=[],bubbles=[],closeSeen=0,padPop={},lvPop=0,mist=[];
for(let i=0;i<64;i++)mist.push([i/64*TAU,Math.random()*46,30+Math.random()*34,Math.random()*TAU]);
const LM=document.createElement('canvas'),lx=LM.getContext('2d');
function size(){const n=Page.innerWidth+'x'+Page.innerHeight+'x'+ratio;if(n===seenSize)return;seenSize=n;const w=Page.innerWidth||375,h=Page.innerHeight||812;/* phones see 430 steps across; wider windows see more wood, not bigger trees */const wide=w>h*.62,k=wide?Math.max(h/760,.8):w/430;VW=Math.round(w/k);cw=w;ch=h;stage.classList.toggle('wide',w>620);const r=Math.min(devicePixelRatio||1,ratio);cv.width=Math.round(cw*r);cv.height=Math.round(h*r);sc=cv.width/VW;vh=cv.height/sc;lk=.5/Math.max(1,r);LM.width=Math.ceil(cv.width*lk);LM.height=Math.ceil(cv.height*lk);EC.clear();TILE.clear()}
let lk=1;
/* the ground never moves, so it is painted in tiles that are kept */
const TILE=new Map(),TS=256;let TILEk='';
/* ground painted once at low resolution, then stretched: soft, cheap and never repeats */
let GND=null,GNDseed=null;const GC=[[46,94,76],[58,66,110],[66,98,70],[134,168,190],[128,106,84],[58,54,86]];
function ground(){if(GNDseed===s.seed)return;GNDseed=s.seed;const N=460,c=GND||(GND=document.createElement('canvas'));c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,M=new Float32Array(66*66).map(()=>Math.random());
  const vn=(a,b)=>{const i=a|0,j=b|0,f=a-i,h=b-j,u=f*f*(3-2*f),v=h*h*(3-2*h),k=(j%65)*66+i%65;return(M[k]*(1-u)+M[k+1]*u)*(1-v)+(M[k+66]*(1-u)+M[k+67]*u)*v};
  for(let j=0,q=0;j<N;j++)for(let i=0;i<N;i++,q+=4){const X=(i/N-.5)*2960,Y=(j/N-.5)*2960,a=vn(i*.045,j*.045)-.5,b=vn(j*.05+9,i*.05+4)-.5,m=vn(i*.12+3,j*.12)-.5,G=GC[regionAt(s,X+a*110,Y+b*110)],r=hyp(X,Y)+m*50;let k=1+m*.26+a*.2,R0=G[0],G0=G[1],B0=G[2];if(r<190){const w=clamp((190-r)/50,0,1);R0+=(112-R0)*w;G0+=(88-G0)*w;B0+=(66-B0)*w}d[q]=R0*k;d[q+1]=G0*k;d[q+2]=B0*k;d[q+3]=255}
  /* soften the borders between woods */
  for(let pass=0;pass<2;pass++){const st=pass?N*4:4,src=new Uint8ClampedArray(d);for(let i=st*2;i<d.length-st*2;i++)if(i%4<3)d[i]=(src[i-st*2]+src[i-st]*2+src[i]*2+src[i+st]*2+src[i+st*2])/8}
  g.putImageData(im,0,0)}
const hsh=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

/* ===== EFFECTS ===== */
const CAP=calm?60:170;
function burst(X,Y,n,cols,v=120,o={}){if(calm)n=Math.ceil(n/3);for(let i=0;i<n&&bits.length<CAP;i++){const a=Math.random()*TAU,q=v*(.3+Math.random());bits.push({x:X,y:Y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-(o.up||40),g:o.g??260,t:.45+Math.random()*.5,c:cols[i%cols.length],r:(o.r||3)*(.6+Math.random()*.8),l:o.l})}}
const num=(X,Y,t,c='#fff3dc',z=20)=>{if(nums.length>14)nums.shift();nums.push({x:X+(Math.random()-.5)*14,y:Y,t:0,s:t,c,z})};
const ring=(X,Y,r,c,w=5,d=.5)=>rings.push({x:X,y:Y,r,c,w,t:0,d});
const jolt=(a,f=0)=>{if(calm)return;shake=Math.max(shake,a);freeze=Math.max(freeze,f)};
const send=(k,X,Y,tx_,ty_,w=0,d=.4)=>{if(fly.length<40)fly.push({k,x:X,y:Y,tx:tx_,ty:ty_,t:-w,d,h:40+Math.random()*30})};
const ban=(t,u='',c='#fff3dc',d=2.2)=>{banner={t,u,c,q:0,d}};
const speak=(id,t,d=2.8)=>{bubbles=bubbles.filter(b=>b.id!==id);bubbles.push({id,t,q:0,d})};
const KIC=['wood','tin','glow'];
/* one card at a time near the top; tap to skip */
const RV=[];let rvT=0;function reveal(o){RV.push(o);if(RV.length>7)RV.splice(1,1)}
function revealTick(dt){const e=$('reveal');if(rvT>0){rvT-=dt;if(rvT<=0){e.hidden=true;RV.shift()}return}if(RV.length&&!paused){const o=RV[0];rvT=(o.d||2.6)*(RV.length>3?.6:1);e.style.setProperty('--rc',o.c||'var(--amber)');e.innerHTML=`<img alt="" src="${o.img}"><div><small>${o.k}</small><b>${o.t}</b><p>${o.p||''}</p></div>`;e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';if(o.s)A.fx(...o.s)}}
const TQ=[];let tqT=0;function toast(t){if(!TQ.includes(t)&&TQ.length<5)TQ.push(t)}
/* one small notice at a time under the goal line, never with a card */
function toastTick(dt){const e=$('toast');if(tqT>0&&(tqT-=dt)<=0)e.innerHTML='';if(RV.length||paused){if(tqT>0){tqT=0;e.innerHTML=''}return}if(tqT<=0&&TQ.length){const d=document.createElement('div');d.textContent=TQ.shift();e.append(d);tqT=TQ.length>1?1.5:2.3}}
/* the first time something turns up, say what it is for */
const FIRST={1:'Tin. Used for building',2:'Glow. For building and flares'};const firstOf=k=>{if(FIRST[k]&&!S.seen['r'+k]){S.seen['r'+k]=1;toast(FIRST[k])}};

/* ===== EVENTS from the rules, turned into sound and motion ===== */
const WHY={gloam:'A gloamling got in',snuf:'A snuffer got in',tall:'A longshade got in',gust:'The Hush blew on the fire',stomp:'Stomped the fire',faint:'',thief:'No wood to steal'};
const EVT={
  hit:e=>{hitT={x:e.x,y:e.y,t:.22};swing=.2;burst(e.x,e.y-30,3,[['#54a878','#7a4a2b'],['#a8fff0','#9a7ee0'],['#86ad5c','#6b5238'],['#eef7ff','#5280a4'],['#e8904f','#c9683c'],['#6b5f8a','#ffd76b']][e.g],70);A.fx('hit')},
  fell:e=>{if(fly.length<30)fly.push({tree:1,g:e.g,v:((e.x*3+e.y*5)%3+3)%3,x:e.x,y:e.y,t:0,d:.45,s:e.x>s.p.x?1:-1});burst(e.x,e.y-34,12,[['#54a878','#3a8d66','#ffd9a0'],['#a8fff0','#c878cc','#7197e6'],['#86ad5c','#b8c26a'],['#fff','#cfe6f2'],['#e8904f','#ecb052'],['#6b5f8a','#ffd76b']][e.g],110);A.fx('fell')},
  treat:e=>{num(e.x,e.y-64,['A glowcap was inside','An apple fell out','A spark in the branches'][e.k],['#8ff0e0','#ff9d9a','#ffe27a'][e.k],18);if(e.k===0){send('glow',e.x,e.y-40,'p',0,0,.5);bump(2)}burst(e.x,e.y-40,6,[['#8ff0e0'],['#ff6f6a'],['#ffe27a']][e.k],90,{l:1});A.fx('spark')},
  get:e=>{if(clock-getT>1.6)getN=0;getT=clock;for(let i=0;i<Math.min(e.n,4);i++)send(KIC[e.k],e.x+(i-1)*12,e.y-10,'p',0,i*.05,.32);num(s.p.x,s.p.y-62,'+'+e.n*(e.k?1:e.v),['#ffd9a0','#dce6f2','#8ff0e0'][e.k],19);A.fx('get',getN++);firstOf(e.k)},
  full:()=>{num(s.p.x,s.p.y-84,'Bag full','#ffcf5a',20)},
  stash:e=>{send(KIC[e.k],s.p.x,s.p.y-20,-56,36,0,.3);A.fx('stash',stashN++);if(!e.left)stashN=0;bump(e.k)},
  feed:e=>{send('wood',s.p.x,s.p.y-24,0,-4,0,.26);A.fx('feed',stashN++%9);for(let i=0;i<2;i++)ember();if(e.cold){burst(0,-10,26,['#ff8a2e','#ffcf5a','#fff3b8'],190,{l:1});ring(0,0,150,'#ffb84d',8,.7);jolt(.25,.05);ban('The fire is lit','Light keeps you safe','#ffcf5a');A.fx('level')}},
  level:e=>{lvPop=1;jolt(.15,.04);burst(0,-20,18+e.lv*4,['#ff8a2e','#ffcf5a','#fff3b8','#ff6f4a'],260,{l:1,r:4});ring(0,0,T.light[e.lv],'#ffcf5a',10,.9);ring(0,0,T.edge[e.lv],'#ffb84d',14,1.6);ban('Fire level '+e.lv,e.lv<5?['','','Two new woods are open','Frost and wind lie ahead','The lantern ruins are open'][e.lv]:'The brightest fire there is','#ffcf5a',2.6);A.fx('level')},
  pay:e=>{const b=PAD[e.id];send(KIC[e.k],-56,30,b.x,b.y-6,0,.26);A.fx('pay',stashN++%8)},
  built:e=>{const b=PAD[e.id];padPop[e.id]=1;burst(b.x,b.y-20,14,['#ffd9a0','#c08e5c','#fff3dc','#ffcf5a'],140);ring(b.x,b.y,50,'#fff3dc',5);A.fx('built');if(e.lv>1)toast(b.n+' improved: '+b.e.toLowerCase());else reveal({img:padImg(e.id,e.lv),k:'Built',t:b.n,p:b.e+'.',d:1.9})},
  short:e=>{const n=e.need.map((v,i)=>v?v+' '+KIC[i]:'').filter(Boolean);if(n.length){num(PAD[e.id].x,PAD[e.id].y-52,'Need '+n.join(', '),'#ff9d8a',17);A.fx('no')}},
  pop:e=>{burst(e.x,e.y-14,10,['#8f7fd6','#5a4fa8','#8ff0e0','#fff6cf'],130,{l:1});firstOf(2);for(let i=0;i<Math.min(e.g,3);i++)send('glow',e.x,e.y-10,'p',0,i*.06,.5);bump(2);if(e.c>1)num(e.x,e.y-34,e.c+' in a row','#8ff0e0',Math.min(30,16+e.c*1.4));A.fx('pop',e.c)},
  burn:e=>{if(!e.why||e.n<1)return;num(0,-66,'-'+e.n,'#ff7d66',24);if(e.why!=='faint'){burst(0,-20,10,['#6d6a8c','#3b3277','#ff8a2e'],120);jolt(.2)}if(WHY[e.why]&&e.why!=='gust'&&!(s.tick.why>s.t)){s.tick.why=s.t+6;toast(WHY[e.why])}},
  hurt:()=>{jolt(.35,.07);burst(s.p.x,s.p.y-20,10,['#ff7d66','#fff3dc'],150);num(s.p.x,s.p.y-60,'Ouch','#ff9d8a');flash=.3;A.fx('hurt')},
  faint:e=>{ban('You ran back to camp','Your bag is where you dropped it','#ffb3a8',2.6);cam.x=0;cam.y=60},bagback:()=>{num(s.p.x,s.p.y-60,'Bag found','#86dfb6',22);A.fx('keep',0)},
  heal:e=>{num(e.x,e.y-54,'+1','#ff9d9a',22);burst(e.x,e.y-20,6,['#ff6f6a','#ffb3a8'],70,{g:-40});A.fx('heal')},
  star:e=>{burst(e.x,e.y,16,['#ffe27a','#fff','#ffb84d'],170,{l:1});num(e.x,e.y-40,'+4 sparks','#ffe27a',22);ring(e.x,e.y,60,'#ffe27a');A.fx('keep',1)},fall:e=>{bolts.push({s:1,x:e.x,y:e.y,t:0,d:.7});A.fx('fall')},
  box:e=>{burst(e.x,e.y-12,18,['#ffd76b','#a5633a','#fff3dc'],170);let j=0;e.q.forEach((v,i)=>{if(v){bump(i);for(let n=0;n<2;n++)send(KIC[i],e.x,e.y-10,'p',0,j++*.06,.45)}});num(e.x,e.y-52,e.q.map((v,i)=>v?'+'+v+' '+KIC[i]:'').filter(Boolean).join('  '),'#fff3dc',19);if(e.ex)num(e.x,e.y-78,e.ex==='heart'?'A warm meal. All hearts back':'+'+e.sp+' sparks',e.ex==='heart'?'#ff9d9a':'#ffe27a',19);A.fx('spark')},
  keep:e=>{const k=KEEP[e.id];reveal({img:keepImg(e.id),k:RAR[k.r]+(e.dup?' keepsake, again. +'+e.sp+' sparks':' keepsake'),t:k.n,p:k.d,c:RC[k.r],d:[2.2,2.6,3.2,4][k.r],s:['keep',k.r]});burst(e.x,e.y-20,8+k.r*10,[RC[k.r],'#fff'],150+k.r*40,{l:1});if(k.r>1&&!e.dup)jolt(.25,.1);if(e.set)reveal({img:keepImg(e.id),k:REG[k.g].n+' set complete',t:SETB[k.g],p:'This stays with you on every trip.',d:3,s:['level']})},
  feat:e=>{toast(e.n+'  +'+e.sp+' sparks');A.fx('spark')},note:e=>reveal({img:hushImg(e.k==='truth'?1:0),k:'About the Hush',t:NOTE[e.k][0],p:NOTE[e.k][1],c:'#a9c8e8',d:3}),
  foe:e=>{},region:e=>{if(e.nw&&e.g){ban(REG[e.g].n,REG[e.g].d,['#86dfb6','#c9b0ff','#b8d28a','#cfeaff','#ffc48a','#ffe39a'][e.g],3);A.fx('dusk')}},
  edge:()=>num(s.p.x,s.p.y-70,'Too dark. Grow the fire','#c9cdf0',18),
  found:e=>{speak(e.id,CREW[e.id].find,3.4);burst(e.x,e.y-30,14,['#ff8fa8','#ffcf5a','#fff'],120,{g:-30});jolt(.08);A.fx('friend')},
  rescued:e=>{const c=CREW[e.id],b=bondLv(S,e.id);reveal({img:face(e.id),k:e.nw?'New friend. '+c.t:'Friend home again',t:c.n,p:c.k(b)+'.',c:'#86dfb6',d:3.6,s:['friend']});burst(e.x,e.y-20,e.nw?46:18,['#ff8fa8','#ffcf5a','#86dfb6','#fff'],240);ring(e.x,e.y,e.nw?130:60,'#86dfb6',9,.7);num(e.x,e.y-70,e.nw?'Welcome':'Home','#86dfb6',26);if(e.nw)jolt(.25,.08)},
  oldlamp:e=>{burst(e.x,e.y-50,26,['#ffcf5a','#fff3b8'],200,{l:1});ring(e.x,e.y,150,'#ffcf5a',8,.8);ban(e.n<3?e.n+' of 3 old lamps lit':'The ruins are shining','','#ffe39a');jolt(.2,.06);A.fx('level')},
  piece:e=>{reveal({img:pic('hp'+e.id,()=>{x.translate(0,-4);x.scale(1.5,1.5);({moth(){L('#dfe9ff',4,-6,-3,-4,-14,4,-12,5,-23)},bark(){P('#ffb03a',-9,-6,-6,-20,6,-20,9,-6,0,-2);P('#ffe09a',-5,-8,-3,-17,2,-17,0,-5)},thief(){O('#d9a441',3,()=>x.rect(-8,-20,16,17));O('#d9a441',2.5,()=>x.arc(0,-21,4,Math.PI,0))},ruin(){flame(0,-3,.4,1)}})[e.id]()},46,46,3),k:'Heart lantern, piece '+e.n+' of 4',t:HEART[e.id],p:e.n<4?'Four pieces make a light the Hush once had.':'All four. On the last night, light the great beacon and face the Hush.',c:'#ffe39a',d:4.2,s:['keep',3]})},
  dusk:()=>{ban('Night is close','Head back to the fire','#ffb48a',2);A.fx('dusk')},
  night:e=>{const v=e.evs[0],b=e.k==='boss',f=e.k==='final'&&!s.long;ban(f?'The last night':'Night '+e.n,b?'Something big is coming':f?'The Hush steps into the light':e.evs.map(k=>EV[k].n+'. '+EV[k].d).join(' '),'#cfd9ff',3.4);A.fx('night');const c=s.crew[Math.random()*s.crew.length|0];if(c)setTimeout(()=>speak(c.id,CREW[c.id].night),2600)},
  boss:e=>{setTimeout(()=>{ban(BOSS[e.id].n,BOSS[e.id].d,'#ffb3e0',4);A.fx('boss')},1800)},
  bossdone:e=>{burst(e.x,e.y-30,60,['#ffcf5a','#ff8fd0','#fff','#8ff0e0'],320,{l:1,r:5});ring(e.x,e.y,220,'#ffcf5a',14,1);jolt(.6,.16);ban(BOSS[e.id].n+' goes home','','#ffcf5a',2.6);A.fx('win')},
  fade:e=>burst(e.x,e.y-10,6,['#8f7fd6','#ffd9a0'],80,{g:-60}),dawn:e=>{save();if(e.close){/* the big one is for a night that nearly went wrong */A.fx('win');for(let i=0;i<4;i++)burst(s.p.x+(i-1.5)*70,s.p.y-130-(i%2)*50,20,[['#ffcf5a','#fff3b8'],['#ff8fa8','#fff'],['#86dfb6','#fff'],['#ffb3a8','#ffcf5a']][i],230,{l:1});ring(0,0,240,'#ffcf5a',12,1);jolt(.3,.1)}else{A.fx('dawn');burst(s.p.x,s.p.y-40,10,['#ffcf5a','#ffb3a8'],110)}const r=s;paused=true;setTimeout(()=>{if(s===r&&s.mode==='gift')openGift(e)},e.close?1300:450)},gift:()=>{A.fx('keep',1);save()},
  won:e=>{jolt(.4,.1);A.fx('win');endRun()},over:()=>{A.fx('lose');endRun()},
  out:()=>{ban('The fire is out','Bring wood, quickly','#ff9d8a',3);jolt(.4);A.fx('hunt')},relight:()=>{ban('The ember heart beats','The fire relights itself','#ffcf5a',2.6);burst(0,-10,40,['#ff8a2e','#ffcf5a'],240,{l:1});jolt(.4,.1);A.fx('level')},
  dry:()=>{num(s.p.x,s.p.y-64,'Lantern empty','#ffcf9a',18);A.fx('dry')},chill:()=>{num(s.p.x,s.p.y-58,'Brr','#bfe4ff');A.fx('chill')},snuff:e=>{burst(e.x,e.y-54,10,['#8a8fa8','#4a5080'],80,{g:-40});A.fx('dry')},
  lunge:e=>{burst(e.x,e.y,10,['#bfe9ea','#5fa8a0'],120);A.fx('no')},throw:()=>A.fx('chill'),moth:()=>{send('glow',(Math.random()-.5)*200,-300,-56,30,0,1);bump(2)},
  hush:e=>{A.fx('hushsee')},hunt:()=>{jolt(.25);flash=.15;num(s.p.x,s.p.y-74,'It heard you','#dff4ff',24);A.fx('hunt')},lost:()=>{num(s.p.x,s.p.y-70,'It lost you','#86dfb6',22);A.fx('heal')},close:()=>{ban('Close one','+2 sparks','#86dfb6',1.6);jolt(.15,.06);A.fx('driven')},caught:()=>{jolt(.3,.06);A.fx('hurt');ban('It took your lantern light','The fire will fill it again','#cfd9ff',2.4)},
  gust:e=>{const a=Math.atan2(-e.y,-e.x),q=hyp(e.x,e.y);for(let i=0;i<(calm?6:22);i++)bits.push({x:e.x+(Math.random()-.5)*50,y:e.y-70+(Math.random()-.5)*50,vx:Math.cos(a)*q*1.3*(.7+Math.random()*.5),vy:Math.sin(a)*q*1.3*(.7+Math.random()*.5)+30,g:0,t:.8,c:'#cfe4f5',r:2.5,w:1});A.fx('gust')},
  driven:e=>{burst(e.x,e.y-90,20,['#dff4ff','#fff','#a9c8e8','#ffe9a8'],260,{l:1});ring(e.x,e.y-60,90,'#dff4ff',6,.5);jolt(.16,.05);num(e.x*.8,e.y*.8-90,e.fin?'It staggers':'Driven back','#ffe9a8',28);A.fx('driven')},
  stage:e=>{ban(e.n===3?'It is holding its breath':'It comes closer',e.n===3?'The fire shrinks. Find its eyes':'Watch the edges','#dff4ff',2.6)},wait:()=>{burst(0,-60,40,['#ffcf5a','#fff3b8'],240,{l:1});ban('It stopped','It is looking at your lantern','#ffe39a',4);A.fx('dawn')},beaten:()=>{ban('The Hush lets go','Morning is coming','#ffe39a',3);A.fx('win');jolt(.5,.12)},
  sip:()=>toast('Mother Moth is drinking the fire'),flit:e=>burst(e.x,e.y-20,14,['#ffe9a8','#b98be0'],140),windup:()=>A.fx('no'),stomp:e=>{jolt(.45);burst(e.x,e.y,20,['#a5744a','#6b4a30','#c99a63'],200);A.fx('stomp')},
  brush:()=>{num(s.p.x,s.p.y-70,'It took some light','#dff4ff',20);jolt(.15);A.fx('dry')},ripe:e=>num(e.x,e.y-30,'Berries. For when you lose a heart','#ffb3a8',17),
  steal:e=>{if(e.n){num(-52,0,'-'+e.n+' wood','#ff9d8a',24);A.fx('no')}},drop:e=>{num(e.x,e.y-50,'Got it back','#86dfb6',24);for(let i=0;i<5;i++)send('wood',e.x,e.y-10,-56,30,i*.05,.6);A.fx('keep',0)},gotaway:e=>toast('The thief got away with '+e.n+' wood'),
  zap:e=>{bolts.push({x:e.x,y:e.y-(e.by==='goose'?10:44),ex:e.ex,ey:e.ey-12,t:0,d:.2,by:e.by});if(e.by==='goose'){speak('goose','HONK',.9);A.fx('honk')}else A.fx('zap')},toot:()=>{speak('marlo','Toot toot',1.1);ring(0,0,lightR(s),'#ffd76b',7,.5);A.fx('toot')},
  flare:e=>{flash=calm?0:.22;ring(e.x,e.y-10,T.flareR,'#fff3b8',16,.45);ring(e.x,e.y-10,T.flareR*.7,'#ffcf5a',10,.35);burst(e.x,e.y-20,34,['#fff3b8','#ffcf5a','#fff'],330,{l:1,g:0});jolt(.3,.06);if(e.n>1)ban(e.n+' at once','','#fff3b8',1.2);A.fx('flare')}};
const ember=()=>{if(embers.length<(calm?10:46))embers.push({x:(Math.random()-.5)*24,y:-18-Math.random()*16,vx:(Math.random()-.5)*26,vy:-40-Math.random()*70,t:0,d:1+Math.random()*1.3,p:Math.random()*9})};
const bump=i=>{const e=$('r'+i);e.classList.add('b');setTimeout(()=>e.classList.remove('b'),110)};

/* ===== DRAW ===== */
const W2S=(X,Y)=>[X-cam.x+VW/2,Y-cam.y+vh*.52];
function crewUpdate(dt){s.crew.forEach((c,i)=>{let v=crewV[c.id];if(!v)v=crewV[c.id]={x:c.x??Math.cos(TA[i%5])*150,y:c.y??Math.sin(TA[i%5])*150,tx:0,ty:0,t:0,w:0,i};const ta=TA[i%5],rr0=hyp(v.x,v.y);if(rr0<54){v.x+=(v.x/(rr0||1)||1)*70*dt;v.y+=v.y/(rr0||1)*70*dt}if((v.t-=dt)<=0){v.t=3+Math.random()*5;const night=s.phase==='night',a=night?ta+(Math.random()-.5)*.5:Math.random()<.5?ta+(Math.random()-.5)*.6:Math.random()*TAU,r=night?78+Math.random()*10:Math.random()<.5?80:158+Math.random()*12;v.tx=Math.cos(a)*r;v.ty=Math.sin(a)*r;if(Math.random()<.34&&hyp(s.p.x,s.p.y)<210&&!night&&bubbles.length<1){const l=CREW[c.id].lines;speak(c.id,l[Math.random()*l.length|0])}}
    let dx=v.tx-v.x,dy=v.ty-v.y;const q=hyp(dx,dy);if(hyp(v.x,v.y)<62&&q>20){const a=Math.atan2(v.y,v.x);dx+=Math.cos(a)*q;dy+=Math.sin(a)*q}const m=hyp(dx,dy)||1,sp=c.id==='tully'?95:c.id==='bram'?36:52;v.mv=q>5;if(v.mv){v.x+=dx/m*Math.min(q,sp*dt);v.y+=dy/m*Math.min(q,sp*dt);v.w+=dt*sp*.17;v.lx=dx/m;v.ly=dy/m}else{v.ly=0;v.lx=clamp((s.p.x-v.x)/60,-1,1)}})}
const TA=[.72,2.42,3.98,5.62,4.72],TC={pip:['#a78be8','#8468c9'],june:['#f2b53c','#cf9226'],marlo:['#e0574f','#b8403a'],bram:['#6fae66','#4f8a4a'],tully:['#ff9d5a','#dd7630'],fitch:['#e6cf52','#c0a834'],wren:['#5a78c0','#3f5a9a'],odette:['#4a4fa8','#363a85'],sable:['#c96a44','#a24d2c'],goose:['#f4f4fb','#c9cfe6']};
function shadow(X,Y,w,len){/* thrown away from the fire at night */const r=hyp(X,Y);if(dark<.2||r<18||r>LR+40){E('rgba(10,14,34,.28)',X,Y+1,w,w*.34);return}const a=Math.atan2(Y,X),l=len*(.5+r/LR*.8);x.save();x.translate(X,Y);x.rotate(a);x.globalAlpha=.5*dark*clamp(1.25-r/LR,0,1);Q('#0a0c24',()=>{x.moveTo(0,-w*.6);x.lineTo(l,-w);x.quadraticCurveTo(l+w,0,l,w);x.lineTo(0,w*.6);x.closePath()});x.restore();x.globalAlpha=1}
const BLOOP={garden:Math.PI,chime:Math.PI,tarp:3.927};const BSTILL={bench:1,pack:1,lamp:1,tower:1,fence:1};let LR=100,lrS=100;const list=[];const add=(y,f)=>list.push({y,f});
function tile(i,j){const c=document.createElement('canvas');c.width=c.height=TS;const o=x,f=s.fire,VX=i*TS/sc,VY=j*TS/sc,Z=TS/sc,k=460/2960;x=c.getContext('2d',{alpha:false});x.fillStyle='#1c2742';x.fillRect(0,0,TS,TS);x.setTransform(sc,0,0,sc,-VX*sc,-VY*sc);
  const a=clamp((VX-4+1480)*k,0,460),b=clamp((VY-4+1480)*k,0,460),a1=clamp((VX+Z+4+1480)*k,0,460),b1=clamp((VY+Z+4+1480)*k,0,460);if(a1>a&&b1>b)x.drawImage(GND,a,b,a1-a,b1-b,a/k-1480,b/k-1480,(a1-a)/k,(b1-b)/k);
  const at=(X,Y,m)=>X>VX-m&&X<VX+Z+m&&Y>VY-m&&Y<VY+Z+m;
  for(const o of s.ponds)if(at(o.x,o.y,o.r+10)){E('#2f5a50',o.x,o.y+3,o.r+7,(o.r+7)*.86);E('#2d6b74',o.x,o.y,o.r,o.r*.84);E('#3d8a8e',o.x-o.r*.1,o.y-o.r*.1,o.r*.78,o.r*.6);}
  const C=46;for(let j=Math.floor(VY/C)-1;j<=(VY+Z+40)/C;j++)for(let i=Math.floor(VX/C)-1;i<=(VX+Z+20)/C;i++){const h=hsh(i,j);if(h>.5)continue;const X=(i+hsh(j,i+7))*C,Y=(j+hsh(i+3,j))*C,r=hyp(X,Y);if(r<196||r>T.edge[f.lv]+60)continue;put(DECO[regionAt(s,X,Y)][Math.min(3,h*8|0)],X,Y,.9+h*.5)}
  if(hyp(VX+Z/2,VY+Z/2)<200+Z)for(let i=0;i<20;i++){const a=i*TAU/20+.1;E(i%2?'#8d7a66':'#a08c74',Math.cos(a)*188,Math.sin(a)*188,5+i%3,4)}
  x=o;return c}
function draw(dt){
  const p=s.p,night=s.phase==='night',f=s.fire;LR=lightR(s);lrS+=(LR-lrS)*(1-Math.exp(-6*dt));const fl=calm?0:Math.sin(clock*9)*1.6+Math.sin(clock*23)*1.1;
  const pr=s.pt/s.pd,want=night?(s.pt<4?.45+.13*s.pt:1):s.pt<12?(1-s.pt/12)*.62:pr>.93?(pr-.93)*4*(s.day>1?1:0):0;const inR=s.reg===5&&!night?.66:0;dark+=(Math.max(want,inR)-dark)*(1-Math.exp(-2.2*dt));
  const sh=calm?0:shake*18,ox=(Math.random()-.5)*sh,oy=(Math.random()-.5)*sh,VX=Math.round((cam.x-VW/2+ox)*sc)/sc,VY=Math.round((cam.y-vh*.52+oy)*sc)/sc;W.s=sc;W.x=VX;W.y=VY;W.w=VW;W.h=vh;
  const tk=s.seed+'|'+f.lv;if(TILEk!==tk){TILEk=tk;TILE.clear()}
  {const X0=Math.round(VX*sc),Y0=Math.round(VY*sc);x.setTransform(1,0,0,1,0,0);for(let j=Math.floor(Y0/TS);j*TS<Y0+cv.height;j++)for(let i=Math.floor(X0/TS);i*TS<X0+cv.width;i++){const k=i+'|'+j;let c=TILE.get(k);if(c)TILE.delete(k);else c=tile(i,j);TILE.set(k,c);x.drawImage(c,i*TS-X0,j*TS-Y0)}const cap=Math.ceil(cv.width/TS+2)*Math.ceil(cv.height/TS+2)+6;while(TILE.size>cap)TILE.delete(TILE.keys().next().value)}
  x.setTransform(sc,0,0,sc,-VX*sc,-VY*sc);x.imageSmoothingEnabled=true;
  const see=(X,Y,m=60)=>X>VX-m&&X<VX+VW+m&&Y>VY-m&&Y<VY+vh+m+60;
  for(const o of s.ponds)if(see(o.x,o.y,90)){for(let i=0;i<3;i++){const t=(clock*.25+i/3+Math.abs(o.x))%1;x.globalAlpha=(1-t)*.4;O('#a8e0dc',1.8,()=>x.ellipse(o.x+(i-1)*o.r*.3,o.y,o.r*.5*t+3,o.r*.3*t+2,0,0,TAU))}x.globalAlpha=1;E('#5fa070',o.x+o.r*.45,o.y+o.r*.25,9,5);E('#ffb3cf',o.x+o.r*.45,o.y+o.r*.22,3,2.5)}
  /* camp floor */
  if(see(0,0,60)){E('#3a2c28',0,2,40,30);x.globalAlpha=.35;E('#ff8a2e',0,2,34+fl,25);x.globalAlpha=1}
  for(const id of PID){const b=PAD[id],o=s.pads[id];if(f.lv<b.lv||!see(b.x,b.y,80))continue;const nr=s.on===id,can=canBuild(s,id),op=o.lv<b.c.length;if(op||nr){x.globalAlpha=can?.95:nr?.8:o.lv?.25:.5;pose('pad'+can,b.x,b.y+2,72,56,28,()=>{x.setLineDash(can?[]:[7,7]);O(can?'#ffcf5a':'#fff3dc',can?3.5:2.5,()=>x.ellipse(0,0,T.pad,T.pad*.72,0,0,TAU))});const c=PAD[id].c[o.lv];if(c){const q=cost(s,id),tot=q.reduce((a,v)=>a+v,0),pd=o.paid.reduce((a,v)=>a+v,0);if(pd)O('#86dfb6',6,()=>x.ellipse(b.x,b.y+2,T.pad,T.pad*.72,0,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,pd/tot)))}x.globalAlpha=1}}
  for(const r of rings){const q=r.t/r.d,e=1-(1-q)**3;x.globalAlpha=1-q;O(r.c,r.w*(1-q)+1,()=>x.ellipse(r.x,r.y,r.r*e,r.r*e*.9,0,0,TAU));x.globalAlpha=1}
  for(const c of s.cl){x.globalAlpha=Math.min(.55,c.t*.4);for(let i=0;i<6;i++)E('#d987bb',c.x+Math.cos(i+clock*.5)*c.r*.55,c.y+Math.sin(i*1.7+clock*.4)*c.r*.4,c.r*.5,c.r*.38);x.globalAlpha=1}
  if(s.boss&&s.boss.ring){O('#ffd9a0',9,()=>x.ellipse(s.boss.x,s.boss.y,s.boss.ring,s.boss.ring,0,0,TAU))}
  if(p.noise>0&&night&&!s.safe){for(let i=0;i<2;i++){const t=(clock*1.8+i*.5)%1;x.globalAlpha=(1-t)*.7;O('#dff4ff',2.5,()=>x.ellipse(p.x,p.y,16+t*48,12+t*36,0,0,TAU))}x.globalAlpha=1}
  /* everything that stands up, sorted by where its feet are */
  list.length=0;
  treesNear(cam.x,cam.y+30,Math.max(vh*.62,VW/2)+60,t=>{if(!see(t.x,t.y,50))return;if(t.hp<=0){if(hyp(t.x,t.y)<T.edge[f.lv]+40)add(t.y-3,()=>putW(STUMP,t.x,t.y+4,t.z));return}shadow(t.x,t.y,15,70);add(t.y,()=>{const v=(t.x*3+t.y*5)%3,c=TREE[t.g][v<0?v+3:v];const hide=p.y<t.y&&p.y>t.y-96&&Math.abs(p.x-t.x)<36;if(hide)x.globalAlpha=.45;if(hitT&&hitT.x===t.x&&hitT.y===t.y){x.save();x.transform(1,0,Math.sin(hitT.t*60)*hitT.t*.6,1,t.x,t.y+3);put(c,0,0,t.z);x.restore()}else putW(c,t.x,t.y+3,t.z,calm?0:Math.round(Math.sin(clock*1.1+t.x*.02)*2)*.009);x.globalAlpha=1})});
  for(const o of s.rocks)if(see(o.x,o.y)){shadow(o.x,o.y,o.r,20);add(o.y+o.r*.4,()=>putW(spr('rock'+(o.r|0)+(o.x|0),70,84,()=>{x.translate(-o.x,-o.y-16);Q('#7d6d66',()=>{x.moveTo(o.x-o.r,o.y+6);x.quadraticCurveTo(o.x-o.r*.9,o.y-o.r*2,o.x-o.r*.1,o.y-o.r*2.3);x.quadraticCurveTo(o.x+o.r,o.y-o.r*1.8,o.x+o.r,o.y+6);x.quadraticCurveTo(o.x,o.y+o.r*.6,o.x-o.r,o.y+6)});Q('#a08e82',()=>{x.moveTo(o.x-o.r*.9,o.y+4);x.quadraticCurveTo(o.x-o.r*.8,o.y-o.r*2,o.x-o.r*.1,o.y-o.r*2.2);x.quadraticCurveTo(o.x+o.r*.1,o.y-o.r,o.x-o.r*.2,o.y+7)});O('#c9b6a4',2,()=>x.arc(o.x-o.r*.2,o.y-o.r*1.1,o.r*.3,0,5))}),o.x,o.y+16))}
  for(const o of s.items)if(see(o.x,o.y)){add(o.y,()=>{if(o.k<3){if(dark<.8)E('rgba(10,14,34,.25)',o.x,o.y+1,9,3);putW(ispr(KIC[o.k]),o.x,o.y+1-Math.sin(clock*3+o.x)*2,.95);return}if(o.k===3){pose('berry',o.x,o.y-Math.sin(clock*3+o.x)*2,28,30,4,()=>{for(const [a,c] of [[-5,-4],[4,-3],[0,-10]])E('#e8506a',a,c,4.6);L('#4f8a5a',2,0,-13,4,-18);E('#fff8',-6,-6,1.4)});return}const b=o.k===4?0:Math.sin(clock*3+o.x)*2;E('rgba(10,14,34,.25)',o.x,o.y+1,9,3);x.save();x.translate(o.x,o.y-b-(o.k===4?6:0));if(o.k===4){x.rotate(Math.sin(clock*2)*.2);x.scale(1.4,1.4);ICO.star()}else if(o.k===9){x.scale(1.4,1.4);ICO.bag()}x.restore()})}
  for(const o of s.box)if(see(o.x,o.y))add(o.y,()=>boxArt(o.x,o.y,o.p,o.ring));
  for(const o of s.old)if(see(o.x,o.y,90))add(o.y,()=>oldLamp(o));
  s.posts.forEach((o,i)=>{if(see(o.x,o.y))add(o.y,()=>post(o,i))});
  if(see(0,0,260)){
    if(s.pads.fence.lv){const n=s.pads.fence.lv;for(let i=0;i<30;i++){const a=i*TAU/30+.05,X=Math.cos(a)*222,Y=Math.sin(a)*222;if(Math.abs(turn(a,Math.PI/2))<.2||Math.abs(turn(a,-Math.PI/2))<.2||Math.abs(turn(a,0))<.2||Math.abs(turn(a,Math.PI))<.2)continue;const v=i%6;add(Y,()=>putW(spr('bush'+n+v,40,28,()=>{x.translate(0,-6);E('#3d7048',0,-6,17,9);E(n>1?'#5a9a5e':'#4f8a55',-4,-10,11,7);if(v%2)E('#ff8fa8',6,-10,2.8);if(n>1&&v%3===0)E('#ffd76b',-7,-13,2.6)}),X,Y+6))}}
    s.crew.forEach((c,i)=>{const a=TA[i%5],X=Math.cos(a)*176,Y=Math.sin(a)*176+10;add(Y,()=>tent(X,Y,...TC[c.id]));const v=crewV[c.id];if(v){shadow(v.x,v.y,9,34);add(v.y,()=>personAt(c.id,v.x,v.y,{w:v.w,mv:v.mv,lx:v.lx,ly:v.mv?v.ly:0,mood:night&&(s.hush.st==='stalk'||s.boss)?'scared':'ok',act:bubbles.some(b=>b.id===c.id)}))}});
    for(const id of PID){const l=s.pads[id].lv,b=PAD[id];if(!l)continue;shadow(b.x,b.y,20,40);const pop=padPop[id]>0?1+Math.sin(padPop[id]*9)*.18*padPop[id]:1;add(b.y+4,()=>{if(BSTILL[id]&&pop===1){putW(spr('b'+id+l,84,136,()=>{x.translate(0,-8);BART[id](l)}),b.x,b.y+13.6,.95);return}const lp=BLOOP[id];if(lp&&pop===1){const n=Math.floor(clock/lp*16)%16;pose('L'+id+l+'|'+n,b.x,b.y+6,72,76,8,()=>{const c0=clock;clock=n*lp/16;x.scale(.95,.95);BART[id](l);clock=c0});return}x.save();x.translate(b.x,b.y+6);x.scale(pop*.95,(2-pop)*.95);if(BSTILL[id])put(spr('b'+id+l,84,136,()=>{x.translate(0,-8);BART[id](l)}),0,8);else BART[id](l);x.restore()})}
    const wn=Math.min(9,Math.ceil(s.st[0]/5));if(wn)add(34,()=>{E('rgba(10,14,34,.25)',-56,34,22,7);for(let i=0;i<wn;i++){const r=i<4?0:i<7?1:2,c=i-(r?r===1?4:7:0);putW(ispr('wood'),-74+c*13+r*7,38-r*10,.95)}});
    add(6,()=>campfire(f,fl))}
  for(const l of s.lost)if(l.got<2&&see(l.x,l.y)&&(l.got||hyp(l.x,l.y)<T.edge[f.lv]+20)){shadow(l.x,l.y,9,34);add(l.y,()=>{personAt(l.id,l.x,l.y,{w:l.got?pace:0,mv:l.got&&hyp(p.vx,p.vy)>20,lx:clamp((p.x-l.x)/40,-1,1),mood:l.got?'happy':'scared',up:l.p>0&&!l.got});if(l.p>0&&!l.got)O('#86dfb6',5,()=>x.arc(l.x,l.y-22,30,-Math.PI/2,-Math.PI/2+TAU*l.p))})}
  for(const e of s.en)if(see(e.x,e.y)){if(!(e.k==='snap'&&!e.st))shadow(e.x,e.y,10,24);add(e.y,()=>foeAt(e))}
  for(const o of s.pr)add(o.y,()=>{E('#fff',o.x,o.y-14,6);E('#bfe4ff',o.x+1,o.y-12,3)});
  const b=s.boss;if(b&&b.st!=='gone'){shadow(b.x,b.y,26,60);add(b.y+(b.st==='sip'?30:0),()=>bossArt(b.id,b.x,b.y,{t:b.t,st:b.st,lit:b.lit,carry:b.carry,k:b.hp/b.mx}))}
  const h=s.hush,hv=night&&(hushHere(h)||h.st==='flee'||h.st==='wait');if(hv)add(h.y+6,()=>{x.globalAlpha=h.st==='flee'?clamp(h.t,0,1):1;hushArt(h.x,h.y+8,{t:h.st==='wait'?clock*.4:clock,lit:h.lit||h.st==='flee',lean:clamp((h.lit?1:-1)*(h.x>p.x?1:-1)*.5,-1,1),gust:h.st==='stalk'||h.st==='final'?clamp(1-h.gust/2,0,1):0,full:h.st==='wait'&&h.give>.7});x.globalAlpha=1});
  /* the player */
  const sp=hyp(p.vx,p.vy);shadow(p.x,p.y,10,36);if(p.inv<=0||(p.inv*8|0)%2||p.inv>1.45||calm)add(p.y+1,()=>player(sp));
  list.sort((a,c)=>a.y-c.y);for(const q of list)q.f();
  /* flying things */
  for(const o of fly){const q=clamp(o.t/o.d,0,1);if(o.t<0)continue;if(o.tree){x.save();x.globalAlpha=1-q*q;x.translate(o.x,o.y+3);x.rotate(o.s*q*q*1.5);put(TREE[o.g][o.v],0,0);x.restore();x.globalAlpha=1;continue}const X2=o.tx==='p'?p.x:o.tx,Y2=o.tx==='p'?p.y-26:o.ty,X=o.x+(X2-o.x)*q,Y=o.y+(Y2-o.y)*q-Math.sin(q*Math.PI)*o.h;putW(ispr(o.k),X,Y+11,.85)}
  /* the dark beyond the edge */
  const er=T.edge[f.lv];const span=hyp(VW/2,vh*.56);if(hyp(cam.x,cam.y)+span>er-80){const lo=er-50,g=x.createRadialGradient(0,0,lo,0,0,er+70);g.addColorStop(0,'rgba(16,20,46,0)');g.addColorStop(.55,'rgba(16,20,46,.8)');g.addColorStop(1,'rgba(14,17,40,1)');x.fillStyle=g;x.beginPath();x.rect(VX-20,VY-20,VW+40,vh+40);x.arc(0,0,lo,0,TAU,true);x.fill('evenodd');const ca=Math.atan2(cam.y,cam.x);const mn=Math.min(62,Math.ceil(20*(span+40)/er));for(let i=-mn;i<=mn;i++){const m=mist[(i+64+Math.floor(ca*10.2)+128)%64],a=(Math.floor(ca*20)+i)/20,r=er+4+m[1]*.6;x.globalAlpha=.5;E('#2a3260',Math.cos(a)*r+Math.sin(clock*.5+m[3])*9,Math.sin(a)*r+Math.cos(clock*.4+m[3])*7,m[2]*1.1,m[2]*.7)}x.globalAlpha=1;
    /* lights and shapes of the wood you can't reach yet */
    if(f.lv<4){const SL=er/62,all=Math.floor(Math.PI*SL),tn=Math.min(all,Math.ceil(SL*(span+40)/er)),j0=tn===all?0:Math.floor(ca*SL);for(let i=-tn;i<=tn;i++){const j=j0+i,q=j/SL,h1=hsh(j,f.lv),r=er+52+h1*60,X=Math.cos(q)*r,Y=Math.sin(q)*r,g=regionAt(s,Math.cos(q)*(er+90),Math.sin(q)*(er+90));if(h1<.8){x.globalAlpha=.34;put(TREE[g][j&1],X,Y+20,1);x.globalAlpha=1;x.globalCompositeOperation='lighter';glow([GY,GM,GF,GP2,GF,GY][g],X+14,Y-30,20+Math.sin(clock*1.4+i)*5,.5);x.globalCompositeOperation='source-over'}}}}
  /* ===== light ===== */
  const D=dark*(isEv(s,'ribbon')?.86:.93);
  if(D>.02){const ls=sc*lk;lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='copy';lx.globalAlpha=1;const du=!night&&s.pt<12&&!inR;lx.fillStyle=du?`rgba(58,26,66,${D})`:`rgba(8,11,38,${D})`;lx.fillRect(0,0,LM.width,LM.height);lx.globalCompositeOperation='destination-out';
    const hole=(X,Y,r,a=1)=>{if(X<VX-r||X>VX+VW+r||Y<VY-r||Y>VY+vh+r)return;lx.globalAlpha=a;const c=disc(GW,r*ls);lx.drawImage(c,Math.round((X-VX)*ls-c.width/2),Math.round((Y-VY)*ls-c.width/2))};
    hole(0,0,(lrS+fl)*1.1);hole(0,0,(lrS+fl)*.7,.6);for(const o of s.posts)if(o.on)hole(o.x,o.y-14,72);for(const o of s.old)if(o.lit)hole(o.x,o.y-20,170);
    hole(p.x,p.y-16,p.ch>0?62:44,p.ch>0?.85:.5);if(p.on)for(const bk of s.gifts.back?[0,1]:[0]){lx.save();lx.setTransform(ls,0,0,ls,(p.x-VX)*ls,(p.y-14-VY)*ls);lx.rotate(p.aim+(bk?Math.PI:0));const l=s.d.len*1.22*(bk?.7:1),w=l*Math.tan(s.d.cone)*2/(Math.tan(.5)*2);lx.globalAlpha=1;lx.drawImage(CONE3,0,-w/2*1.02,l,w*1.02);lx.restore()}
    for(const o of s.items)if(o.k===4)hole(o.x,o.y-10,52,.9);else if(o.k===2)hole(o.x,o.y-8,26,.6);
    for(const l of s.lost)if(!l.got)hole(l.x,l.y-16,54,.75);for(const o of s.crew){const v=crewV[o.id];if(o.id==='sable'&&v)hole(v.x,v.y-10,46,.7)}
    if(b&&b.st!=='gone')hole(b.x,b.y-36,74,.7);if(h.st==='wait')hole(h.x,h.y-80,120,1);else if(hv){hole(h.x+2,h.y-102,50,.9);hole(h.x,h.y-46,62,.42)}
    treesNear(cam.x,cam.y,Math.max(vh*.6,VW/2+40),t=>{if(t.g===1&&t.hp>0)hole(t.x,t.y-58,52,.42);else if(t.g===5&&t.hp>0)hole(t.x,t.y-60,34,.4)});
    if(flash>0)hole(p.x,p.y,320,Math.min(1,flash*4));
    x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=sc>1.3;x.drawImage(LM,0,0,LM.width/lk,LM.height/lk);x.imageSmoothingEnabled=true;x.setTransform(sc,0,0,sc,-VX*sc,-VY*sc)}
  x.globalCompositeOperation='lighter';const wa=.34+.4*dark;glow(GF,0,-6,(lrS+fl)*1.12,wa*.62);glow(GF,0,-14,64+fl*2,(.5+.3*dark)*(s.boss&&s.boss.st==='sip'?.3:1));
  if(dark>.15){for(const o of s.posts)if(o.on)glow(GF,o.x,o.y-54,56,.55*dark);if(p.on)for(const bk of s.gifts.back?[0,1]:[0]){x.save();x.translate(p.x,p.y-14);x.rotate(p.aim+(bk?Math.PI:0));x.globalAlpha=.36+.05*Math.sin(clock*13);const l=s.d.len*1.15*(bk?.7:1),w=l*Math.tan(s.d.cone)*2/(Math.tan(.5)*2);x.imageSmoothingEnabled=sc>1.3;x.drawImage(CONEY,0,-w/2,l,w);x.restore();x.globalAlpha=1}
    for(const e of s.en)if(!e.lit&&see(e.x,e.y))glow(e.k==='frost'?GP2:GY,e.x,e.y-(e.k==='tall'?50:14),15,.55*dark)}
  else if(p.on){x.save();x.translate(p.x,p.y-14);x.rotate(p.aim);x.globalAlpha=.5;const l=s.d.len*1.1,w=l*Math.tan(s.d.cone)*2/(Math.tan(.5)*2);x.imageSmoothingEnabled=sc>1.3;x.drawImage(CONEY,0,-w/2,l,w);x.restore();x.globalAlpha=1}
  for(const o of s.old)if(o.lit)glow(GF,o.x+14,o.y-62,130,.6);
  for(const o of s.items)if(see(o.x,o.y)){if(o.k===2)glow(GM,o.x,o.y-10,24,.35+.35*dark);if(o.k===4)glow(GY,o.x,o.y-14,46+Math.sin(clock*5)*6,.7)}
  treesNear(cam.x,cam.y,Math.max(vh*.6,VW/2+40),t=>{if(t.g===1&&t.hp>0&&see(t.x,t.y))glow(GM,t.x,t.y-60*t.z,46,.16+.2*dark)});
  if(hv){const gu=clamp(1-h.gust/2.4,0,1);const ex=h.x,ey=h.y-108;glow(h.st==='wait'?GF:GP2,ex,ey,h.st==='wait'?110:40+gu*34,h.st==='wait'?.8:(.5+gu*.4)*(h.st==='flee'?h.t:1))}
  for(const q of embers){const a=1-q.t/q.d;glow(GF,q.x+Math.sin(q.p+q.t*4)*7,q.y,5+3*a,a)}
  if(s.gifts.fly)for(let j=0;j<3*s.gifts.fly;j++){const a=s.t*2.4+j*TAU/(3*s.gifts.fly);glow(GY,p.x+Math.cos(a)*44,p.y-12+Math.sin(a)*40,11,.95)}
  if(isEv(s,'moths')||dark>.3)for(let i=0;i<(isEv(s,'moths')?14:6);i++){const a=i*2.4+clock*.22,r=120+i*29%150;glow(isEv(s,'moths')?GM:GY,cam.x+Math.cos(a+i)*r+Math.sin(clock+i)*20,cam.y+Math.sin(a*1.3+i)*r*1.4,isEv(s,'moths')?10:5,(.4+.4*Math.sin(clock*2+i*3))*dark)}
  for(const q of bolts){const a=1-q.t/q.d;if(q.s){const e=q.t/q.d;glow(GY,q.x+(1-e)*160,q.y-(1-e)*460,20,1);L(`rgba(255,226,122,${.6*a+.2})`,4,q.x+(1-e)*160,q.y-(1-e)*460,q.x+Math.min(1,1.3-e)*160,q.y-Math.min(1,1.3-e)*460)}else{x.globalAlpha=a;L(q.by==='tower'?'#ffcf5a':'#dfe9ff',5*a+1,q.x,q.y,(q.x+q.ex)/2+8,(q.y+q.ey)/2-10,q.ex,q.ey);x.globalAlpha=1}}
  for(const q of bits)if(q.l){const a=Math.min(1,q.t*3);x.globalAlpha=a;E(q.c,q.x,q.y,q.r*a+.5)}x.globalAlpha=1;x.globalCompositeOperation='source-over';
  for(const q of bits)if(!q.l){x.globalAlpha=Math.min(1,q.t*3);if(q.w)L(q.c,2,q.x,q.y,q.x-q.vx*.07,q.y-q.vy*.07);else E(q.c,q.x,q.y,q.r)}x.globalAlpha=1;
  /* eyes stay visible in the dark */
  if(dark>.4)for(const e of s.en)if(see(e.x,e.y)&&!e.lit&&!(e.k==='snap')){const y=e.y-(e.k==='tall'?54:e.k==='snuf'?18:e.k==='frost'?24:e.k==='puff'?7:15);x.globalAlpha=.8;E('#fff6cf',e.x-4.6,y,2.2);E('#fff6cf',e.x+4.6,y,2.2);x.globalAlpha=1}
  if(hv&&h.st!=='flee'&&h.st!=='wait'){if(h.seen>0){const need=(.95+.07*s.day)*(1+.08*(tl(s)-1))/s.d.pow;O('#0b0e2099',8,()=>x.arc(h.x+3,h.y-104,34,0,TAU));O('#ffcf5a',6,()=>x.arc(h.x+3,h.y-104,34,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,h.seen/need)))}
    if(h.fin&&h.fin<4)for(let i=0;i<3;i++)E(i<4-h.fin?'#ffe39a':'#0b0e2099',h.x-13+i*14,h.y-152,4.5)}
  if(b&&b.st!=='gone'){const y=b.y-(b.id==='bark'?104:b.id==='moth'?98:80);R('#0b0e20cc',b.x-42,y,84,11,5);R('#ff8fd0',b.x-40,y+2,80*clamp(b.hp/b.mx,0,1),7,3)}
  weather(VX,VY,dt);
  /* words */
  for(const n of nums){const q=n.t/1.1,z=n.t<.12?n.t/.12*1.25:1.25-Math.min(.25,(n.t-.12)*2.5);x.globalAlpha=q>.7?(1-q)/.3:1;tx(n.s,clamp(n.x,VX+60,VX+VW-60),n.y-26*(1-(1-q)**2),n.z*z,n.c,'#141832')}x.globalAlpha=1;
  /* pad price tags */
  if(!night||s.on)for(const id of PID){const b2=PAD[id],o=s.pads[id];if(f.lv<b2.lv||o.lv>=b2.c.length||!see(b2.x,b2.y))continue;const can=canBuild(s,id);if(s.on===id)continue;if(can||!o.lv&&hyp(p.x-b2.x,p.y-b2.y)<105){x.save();x.translate(b2.x,b2.y+(o.lv?22:0));if(!o.lv){x.globalAlpha=can?1:.65;const i=ART_I[id];x.drawImage(padSpr(id),-18,-34,36,36)}else if(can){const y=-4+(calm?0:Math.sin(clock*5)*3);R('#ffcf5a',-13,y-11,26,22,8);P('#141832',0,y-7,7,y+2,-7,y+2);R('#141832',-2.5,y,5,6)}x.restore();x.globalAlpha=1}}
  if(!banner&&!RV.length)for(const u of bubbles){let X,Y;const v=crewV[u.id],l=s.lost.find(q=>q.id===u.id&&q.got<2);if(l){X=l.x;Y=l.y}else if(v){X=v.x;Y=v.y}else continue;if(!see(X,Y,30))continue;x.font='700 16px '+FONT;const w=x.measureText(u.t).width+20,z=Math.min(1,u.q*7);X=clamp(X,VX+w/2+6,VX+VW-w/2-6);Y=Math.max(Y-74,VY+214);x.save();x.translate(X,Y);x.scale(z,z);R('#fff3dc',-w/2,-15,w,30,12);P('#fff3dc',-7,13,7,13,0,22);x.fillStyle='#141832';x.textAlign='center';x.textBaseline='middle';x.fillText(u.t,0,1);x.restore()}
  /* and its name, when you stand at the edge */
  if(f.lv<4&&hyp(p.x,p.y)>er-120&&!night){const a=Math.atan2(p.y,p.x),g=regionAt(s,Math.cos(a)*(er+90),Math.sin(a)*(er+90)),X=clamp(Math.cos(a)*(er+34),VX+90,VX+VW-90),Y=clamp(Math.sin(a)*(er+34),VY+250,VY+vh-150);x.globalAlpha=clamp((hyp(p.x,p.y)-er+120)/60,0,1);R('#141832e6',X-104,Y-20,208,60,16);tx(REG[g].n,X,Y,22,'#fff3dc');tx('Opens at fire level '+(f.lv+1),X,Y+24,18,'#ffcf5a');x.globalAlpha=1}
  /* screen space */
  x.setTransform(sc,0,0,sc,0,0);
  if(night&&!s.safe||f.out){const w=cv.width,h=cv.height,q=f.out?'150,40,40':'60,30,110';x.setTransform(1,0,0,1,0,0);x.drawImage(keepAt('vig'+q,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const o=c.getContext('2d'),g=o.createRadialGradient(w/2,h/2,h*.24,w/2,h/2,Math.max(h,w)*.6);g.addColorStop(0,'rgba(60,20,70,0)');g.addColorStop(1,`rgba(${q},.5)`);o.fillStyle=g;o.fillRect(0,0,w,h);return c}),0,0);x.setTransform(sc,0,0,sc,0,0)}
  if(!paused)arrows();if(banner&&!paused){const q=banner.q,a=Math.min(1,q*6,(banner.d-q)*3),z=calm?1:q<.18?.6+q/.18*.5:1.1-Math.min(.1,(q-.18)*.6),Y=RV.length&&rvT>0?vh*.385:vh*.27;x.globalAlpha=Math.max(0,a);x.save();x.translate(VW/2,Y);x.scale(z,z);let fs=38;x.font='800 38px '+FONT;const w=x.measureText(banner.t).width;if(w>VW-50)fs=38*(VW-50)/w;{const lh=banner.u?1:0;x.globalAlpha*=.72;const pw=Math.min(VW-16,Math.max(w*fs/38+44,banner.pw||0));R('#141832',-pw/2,-30,pw,60+(lh?banner.ln||26:0),20);x.globalAlpha=Math.max(0,a)}tx(banner.t,0,0,fs,banner.c,'#141832');x.restore();if(banner.u){x.font='800 18px '+FONT;const ws=banner.u.split(' '),ln=[''];for(const q2 of ws){if(x.measureText(ln[ln.length-1]+' '+q2).width>Math.min(VW-70,520))ln.push(q2);else ln[ln.length-1]+=(ln[ln.length-1]?' ':'')+q2}banner.ln=6+23*Math.min(3,ln.length);banner.pw=Math.max(...ln.map(q=>x.measureText(q).width))+36;ln.slice(0,3).forEach((t,i)=>tx(t,VW/2,Y+34+i*23,18,'#fff3dc','#141832'))}x.globalAlpha=1}
  if(stick&&stick.m&&s.mode==='play'){const kx=VW/cw,X=stick.x0*kx,Y=stick.y0*kx,sX=stick.x*kx,sY=stick.y*kx;x.globalAlpha=.16;E('#fff',X,Y,50);x.globalAlpha=.3;O('#fff',2,()=>x.arc(X,Y,50*T.walk,0,TAU));x.globalAlpha=.6;E('#fff',sX,sY,21);x.globalAlpha=1}
}
/* night things repeat a short loop of poses; only lit ones and the odd shapes are drawn live */
const FBOX={gloam:[40,44],snuf:[34,42],puff:[46,46],tall:[52,76]};
function foeAt(e){const t=e.t+e.a,k=e.hp/e.mx,q=FBOX[e.k];if(!q||e.lit){foeArt(e.k,e.x,e.y,{t,k,lit:e.lit,st:e.st});return}const n=Math.floor(t*6/TAU*12)%12,z=Math.round(k*5)/5;pose('f'+e.k+n+'|'+z,e.x,e.y,q[0],q[1]+6,6,()=>foeArt(e.k,0,0,{t:n*TAU/72,k:z}))}
const ART_I={},PSP={};function padSpr(id){return PSP[id]||(PSP[id]=mk(54,54,()=>{x.translate(0,-4);const q=id==='tower'||id==='beacon'?.42:.8;x.scale(q,q);BART[id](1)},2))}
function campfire(f,fl){const l=f.lv,z=(.42+.6*Math.min(1,f.fuel/75))*(.72+l*.13)*(1+(lvPop>0?Math.sin(lvPop*10)*.25*lvPop:0));const n=[0,7,9,11,12,14][l],r=24+l*2.4;for(let i=0;i<n;i++){const a=i*TAU/n;if(Math.sin(a)<0){E('#5d5a78',Math.cos(a)*r,Math.sin(a)*r*.62,7,6);E('#7f7c9c',Math.cos(a)*r-1,Math.sin(a)*r*.62-2,5,3.5)}}
  if(l>=4)for(const q of [-1,1]){R('#77759c',q*34-4,-30,8,30,2);R('#d9a441',q*34-7,-34,14,5,2)}
  R('#5a3420',-20,-7,40,9,4);x.save();x.rotate(.5);R('#7a4a2b',-20,-8,38,8,4);x.restore();x.save();x.rotate(-.5);R('#6b4028',-19,-6,38,8,4);x.restore();
  if(f.fuel>0){if(l>=3){flame(-13,-3,z*.55,4,0);flame(14,-3,z*.6,7,0)}flame(0,-3,z*1.12,1);if(l>=5)flame(0,-6,z*.5,9)}else{x.globalAlpha=.5+.4*Math.sin(clock*4);E('#ff6a3a',-6,-5,5,2.5);E('#ff8a4a',7,-6,4,2);x.globalAlpha=1;for(let i=0;i<3;i++){const t=(clock*.4+i/3)%1;x.globalAlpha=(1-t)*.4;E('#9a98b0',Math.sin(t*5+i)*8,-12-t*50,6+t*9);x.globalAlpha=1}}
  for(let i=0;i<n;i++){const a=i*TAU/n;if(Math.sin(a)>=0){E('#5d5a78',Math.cos(a)*r,Math.sin(a)*r*.62,7,6);E('#8f8cad',Math.cos(a)*r-1,Math.sin(a)*r*.62-2,5,3.5)}}
  if(f.out)O('#ff7d66',7,()=>x.arc(0,-10,46,-Math.PI/2,-Math.PI/2+TAU*(1-f.out/emberT(s))))}
function player(sp){const p=s.p,mv=sp>14,a=p.on?p.aim:p.f,lx_=mv?p.vx/s.d.spd:Math.cos(a),ly_=mv?p.vy/s.d.spd:Math.sin(a)*.9,back=ly_<-.55,n=s.bag.length;const pack=()=>{const m=Math.min(10,Math.ceil(n/s.d.bag*10));R('#b5613c',p.x-10,p.y-27,20,17,5);for(let i=0;i<m;i++){const r=i/3|0;x.save();x.translate(p.x-9+(i%3)*9,p.y-26-r*8+(mv?Math.sin(pace+r)*.8:0));const t=s.bag[Math.floor(i/m*n)];const c=t[0]===0?['#a5633a','#a5633a','#b98a55','#7f8fb0','#6b5f8a'][t[1]]:t[0]===1?'#b9c7da':'#8ff0e0';E(c,0,0,5.2,4.6);E(t[0]===0?'#f0c48a':'#ffffff99',0,0,3,2.6);x.restore()}};
  if(!back)pack();personAt('you',p.x,p.y,{w:pace,mv,lx:lx_,ly:ly_,mood:p.inv>.6||s.hush.st==='hunt'?'scared':s.combo>3&&s.comboT>0?'happy':'ok',sq:swing>0?Math.sin(swing*30)*.06:0});if(back)pack();
  if(s.ct){const w=swing>0?1-swing/.2:0,d=p.tx>p.x?1:-1;x.save();x.translate(p.x+d*13,p.y-16);x.scale(d,1);x.rotate(-1.1+w*2);L('#a5633a',3.5,0,0,0,-20);P('#dce6f2',-2,-24,10,-22,9,-12,-2,-15);x.restore()}
  else{const X=p.x+Math.cos(a)*15,Y=p.y-9+Math.sin(a)*7;x.save();x.translate(X,Y);x.scale(.62,.62);if(p.ch<=0)x.globalAlpha=.6;ICO.lamp();x.restore()}}
function weather(VX,VY,dt){const w=isEv(s,'rain')?1:s.reg===3?2:isEv(s,'wind')||s.wind?3:0;if(isEv(s,'fog'))for(let i=0;i<7*VW/430;i++){const X=VX+((i*131+clock*14)%(VW+300))-150,Y=VY+(i*173%vh);x.globalAlpha=.3;raw(keepAt('fog',()=>{const c=document.createElement('canvas');c.width=420*sc;c.height=160*sc;c.getContext('2d').drawImage(GP2,0,0,c.width,c.height);return c}),Math.round((X-210-VX)*sc),Math.round((Y-80-VY)*sc));x.globalAlpha=1}
  if(isEv(s,'ribbon')&&!calm){x.globalCompositeOperation='lighter';for(let k=0;k<3;k++){x.globalAlpha=.1;O(['#5affc8','#8a7bff','#5ab8ff'][k],46,()=>{for(let i=0;i<=8;i++){const X=VX+i*VW/8,Y=VY+150+k*46+Math.sin(clock*.5+i*.7+k)*36;i?x.lineTo(X,Y):x.moveTo(X,Y)}})}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  if(!w)return;const n=(calm?14:w===1?46:30)*VW/430;for(let i=0;i<n;i++){const a=hsh(i,1),b=hsh(i,2);if(w===1){const Y=VY+((b*vh+clock*620*(.8+a*.4))%(vh+40))-20,X=VX+((a*VW*1.3-clock*60)%(VW*1.2)+VW*1.2)%(VW*1.2);L('#a9c8e855',2,X,Y,X-3,Y+16)}else if(w===2){const Y=VY+((b*vh+clock*42*(.6+a))%(vh+20)),X=VX+((a*VW*1.2+Math.sin(clock+i)*14)%VW);x.globalAlpha=.7;E('#fff',X,Y,1.6+a*1.6);x.globalAlpha=1}else{const X=VX+((a*VW*2+clock*(150+b*90))%(VW+60))-30,Y=VY+b*vh+Math.sin(clock*2+i)*12;x.globalAlpha=.6;if(i%3)L('#e8dcc044',1.5,X,Y,X+26,Y-2);else E('#d9834a',X,Y,3.5,2,clock*3+i);x.globalAlpha=1}}}
let G={t:''};
function arrows(){const mark=(X,Y,c,f,far)=>{let [a,b]=W2S(X,Y);const top=175,bot=vh-120,on=a>16&&a<VW-16&&b>top-40&&b<bot+60;if(on){if(!far)f&&f(a,b,1);return}const cx=VW/2,cy=vh*.52,an=Math.atan2(b-cy,a-cx),kx=(VW/2-46)/Math.max(.001,Math.abs(Math.cos(an))),ky=(Math.sin(an)<0?cy-top:bot-cy)/Math.max(.001,Math.abs(Math.sin(an))),r=Math.min(kx,ky),X2=cx+Math.cos(an)*r,Y2=cy+Math.sin(an)*r,pu=calm?0:Math.sin(clock*5)*2;x.save();x.translate(X2,Y2);E('#141832e6',0,0,23);O(c,3,()=>x.arc(0,0,23,0,TAU));x.rotate(an);P(c,27+pu,-9,39+pu,0,27+pu,9);x.rotate(-an);f&&f(0,0,0);x.restore()};
  if(s.mode!=='play')return;
  if(S.up.map||has(s,'wren')){let b=null,bd=1e9;for(const o of s.box)if(hyp(o.x,o.y)<T.edge[s.fire.lv]){const q=hyp(o.x-s.p.x,o.y-s.p.y);if(q<bd){bd=q;b=o}}if(b&&s.phase==='day')mark(b.x,b.y,'#c9a24a',(a,c,on)=>{if(!on){x.save();x.translate(0,12);x.scale(.95,.95);ICO.box();x.restore()}})}
  for(const o of s.items)if(o.k===4)mark(o.x,o.y,'#ffe27a',(a,c,on)=>{if(!on){x.save();x.translate(0,12);ICO.star();x.restore()}});
  if(s.phase==='night'){const h=s.hush;if(hushHere(h))mark(h.x,h.y-60,'#dff4ff',(a,b,on)=>{if(!on){const g=clamp(1-h.gust/3,0,1);E('#dff4ff',-6,0,4+g*2,5+g*2);E('#dff4ff',6,0,4+g*2,5+g*2)}});if(s.boss&&s.boss.st!=='gone')mark(s.boss.x,s.boss.y,'#ff8fd0',(a,b,on)=>{if(!on){tx('!',0,1,28,'#ff8fd0')}});
    if(!s.safe||s.fire.fuel<34)mark(0,0,'#ffb84d',(a,b,on)=>{if(!on){x.save();x.translate(0,14);x.scale(.5,.5);flame(0,0,.95,1);x.restore()}});return}
  if(G.x!==undefined)mark(G.x,G.y,G.who?'#86dfb6':'#ffcf5a',(a,b,on)=>{if(on){const y=b-(G.tree?124:G.x===0&&G.y===0?84:G.who?84:58)-(calm?0:Math.abs(Math.sin(clock*4))*8);P('#ffcf5a',a-10,y,a+10,y,a,y+13)}else if(G.who){x.save();x.translate(0,19);x.scale(.68,.68);person(G.who,0,0,{mood:'scared'});x.restore()}else if(G.x===0){x.save();x.translate(0,14);x.scale(.5,.5);flame(0,0,.95,1);x.restore()}else{x.save();x.translate(0,12);ICO.lamp();x.restore()}})}
/* ===== HUD ===== */
const HC={};const setT=(id,v)=>{if(HC[id]!==v){HC[id]=v;$(id).textContent=v}},setH=(id,v)=>{if(HC[id]!==v){HC[id]=v;$(id).innerHTML=v}},setB=(id,v)=>{v=Math.round(clamp(v,0,1)*200)/200;if(HC[id]!==v){HC[id]=v;$(id).style.transform='scaleX('+v+')'}};
let hudT=0;const KB=matchMedia('(pointer:fine)').matches;
function hud(dt){const f=s.fire,p=s.p,night=s.phase==='night';hudT-=dt;
  setB('fb',f.fuel/100);setB('ob',p.ch/s.d.ch);if(hudT>0)return;hudT=.08;
  const d=$('dial');setT('dayn',String(s.day));const pv=(s.pt/s.pd).toFixed(2);if(HC.nt!==night){HC.nt=night;$('sky').innerHTML=night?'<svg viewBox="0 0 20 20"><path fill="#dfe6ff" d="M13 2a8 8 0 1 0 5 12A7 7 0 0 1 13 2z"/></svg>':'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="4.500" fill="#ffd76b"/><path stroke="#ffd76b" stroke-width="2" stroke-linecap="round" d="M10 1.500v2M10 16.500v2M1.500 10h2M16.500 10h2M4 4l1.400 1.400M14.600 14.600L16 16M16 4l-1.400 1.400M5.400 14.600L4 16"/></svg>'}if(HC.p!==pv+night){HC.p=pv+night;d.style.setProperty('--p',pv);d.style.setProperty('--dc',night?'#9db4ff':s.pt<12?'#ff9d5a':'#ffd76b');d.setAttribute('aria-label',(night?'Night ':'Day ')+s.day+', '+Math.ceil(s.pt)+' seconds left')}
  setT('flv','Fire '+f.lv);setT('fnx',f.lv<5?f.grow+' / '+T.grow[f.lv]+' wood':'Full size');setB('gb',f.lv<5?f.grow/T.grow[f.lv]:1);
  const lo=f.fuel<25&&s.tut>0;if(HC.lo!==lo){HC.lo=lo;$('fire').classList.toggle('low',lo)}
  let h='';if(s.d.hp>4)h=ico('heart')+'<span style="padding-left:4px">'+p.hp+'/'+s.d.hp+'</span>';else for(let i=0;i<s.d.hp;i++)h+=ico(i<p.hp?'heart':'heart0');setH('hearts',h);
  KIC.forEach((k,i)=>{const e='r'+i;if(HC[e]!==s.st[i]){HC[e]=s.st[i];$(e).innerHTML=ico(k)+s.st[i]}});
  G=goal(s);setT('goal',KB?G.t.replace('Drag to move.','Arrow keys, WASD or drag to move.').replace('Walk softly','Hold Shift to walk softly'):G.t);const hot=!!G.hot;if(HC.hot!==hot){HC.hot=hot;$('goal').classList.toggle('hot',hot)}
  const kf=s.m.c.pops>0||s.st[2]>=T.flareCost,fl=$('flare');if(fl.hidden===!!(kf&&s.mode==='play')){fl.hidden=!(kf&&s.mode==='play')}
  {const c=canRest(s)&&!s.on&&!(s.by&&padOpen(s,s.by)),b=$('rest');if(b.hidden===c)b.hidden=!c}
  const w=s.tick.flare>0?Math.ceil(s.tick.flare)+'s':T.flareCost+' glow';setT('fln',w);const on=canFlare(s);if(HC.fo!==on){HC.fo=on;fl.classList.toggle('on',on)}
  /* what you are standing on */
  let i='';const at=s.on||(s.by&&padOpen(s,s.by)?s.by:'');if(at&&s.mode==='play'){const b=PAD[at],o=s.pads[at],c=cost(s,at),ms=c?c.map((v,j)=>[v-o.paid[j]-s.st[j],KIC[j]]).filter(q=>q[0]>0).map(q=>q[0]+' '+q[1]):[];i=`<b>${b.n}${b.c.length>1?` <span class="pips">${b.c.map((_,j)=>`<i class="${j<o.lv?'f':''}"></i>`).join('')}</span>`:''}</b><p>${b.e}.${c?ms.length?' <b class="no">Still need '+ms.join(', ')+'.</b>':s.on?' Stand still to build.':' Step onto the circle to build.':''}</p>`+(c?`<div class="c">${c.map((v,j)=>{const n=v-o.paid[j];return v?`<span class="${n<=s.st[j]?'ok':'no'}">${ico(KIC[j])}${Math.max(0,n)}</span>`:''}).join('')}</div>`:'<div class="ok">Fully improved</div>')}
  if(HC.info!==i){HC.info=i;const e=$('info');e.hidden=!i;e.innerHTML=i}}
$('flare').innerHTML=ico('flare')+'<span id="fln"></span>'+(KB?'<small>Space</small>':'');

/* ===== INPUT: drag anywhere to walk ===== */
const kd={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
const sx=()=>stage.getBoundingClientRect().left;
stage.addEventListener('pointerdown',e=>{A.start();if(e.target.closest('button,#sheet'))return;if(e.target.closest('#reveal')){rvT=Math.min(rvT,.01);return}if(stick||paused)return;stick={id:e.pointerId,x0:e.clientX-sx(),y0:e.clientY,x:e.clientX-sx(),y:e.clientY,m:0};try{stage.setPointerCapture(e.pointerId)}catch(_){}});
stage.addEventListener('pointermove',e=>{if(!stick||e.pointerId!==stick.id)return;stick.x=e.clientX-sx();stick.y=e.clientY;const dx=stick.x-stick.x0,dy=stick.y-stick.y0,d=hyp(dx,dy),M=44;if(d>7)stick.m=1;if(d>M){stick.x0=stick.x-dx/d*M;stick.y0=stick.y-dy/d*M}});
const drop=e=>{if(stick&&e.pointerId===stick.id)stick=null};for(const n of['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(n,drop);
const clr=()=>{keys={};stick=null};
addEventListener('keydown',e=>{A.start();const k=kd[e.code];if(e.code==='Escape'){paused?(sheetEsc&&sheetEsc()):openPause();return}if(paused)return;if(k){e.preventDefault();keys[k]=1}if(e.code==='ShiftLeft'||e.code==='ShiftRight')keys.s=1;if(e.code==='Space'){e.preventDefault();flare(s)}});
addEventListener('keyup',e=>{delete keys[kd[e.code]];if(e.code.startsWith('Shift'))delete keys.s});
addEventListener('blur',clr);document.addEventListener('visibilitychange',()=>{clr();if(document.hidden){save();A.stop();if(!paused&&s.t>4)openPause()}else if(!S.mute)A.start()});addEventListener('pagehide',save);
stage.addEventListener('contextmenu',e=>e.preventDefault());
$('flare').addEventListener('pointerdown',e=>{e.stopPropagation();A.start();if(!flare(s)){A.fx('no');if(s.st[2]<T.flareCost)num(s.p.x,s.p.y-60,'Needs '+T.flareCost+' glow','#8ff0e0',18)}});
$('rest').addEventListener('click',()=>{const n=rest(s);if(n){num(s.p.x,s.p.y-60,'+'+n+' sparks at dawn','#ffe27a',20);A.fx('spark')}});
$('flare').addEventListener('click',e=>{if(e.detail===0)flare(s)});
function input(){let a=(keys.r|0)-(keys.l|0),b=(keys.d|0)-(keys.u|0),d=hyp(a,b);if(d){const m=keys.s?.5:1;return[a/d*m,b/d*m]}if(!stick||!stick.m)return[0,0];a=stick.x-stick.x0;b=stick.y-stick.y0;d=hyp(a,b);if(d<7)return[0,0];const m=d>44*T.walk?1:.5;return[a/d*m,b/d*m]}

/* ===== PANELS ===== */
let sheetEsc=null;
function sheet(html,cls,esc){paused=true;clr();sheetEsc=esc||null;const e=$('sheet');e.className=cls||'';e.innerHTML='<div class="card">'+html+'</div>';e.hidden=false;stage.classList.add('open');{const c=e.querySelector('.scroll');if(c){const f=()=>c.classList.toggle('more',c.scrollTop+c.clientHeight<c.scrollHeight-6);c.addEventListener('scroll',f,{passive:true});f();setTimeout(f,60)}}$('reveal').hidden=true;if(matchMedia('(pointer:fine)').matches){const b=e.querySelector('.big,.gift');b&&b.focus({preventScroll:true})}}
function shut(){paused=false;stage.classList.remove('open');$('sheet').hidden=true;$('sheet').innerHTML='';sheetEsc=null;last=0;if(rvT>0)$('reveal').hidden=false}
const on=(q,f)=>$('sheet').querySelectorAll(q).forEach(b=>b.addEventListener('click',()=>{A.fx('tap');f(b)}));
const sparks=()=>`<span class="sp">${ico('spark')}<span id="spn">${S.sp}</span></span>`;
const pips=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?'f':''}"></i>`).join('')}</span>`;
function sndIcon(){$('snd').innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z"/>${S.mute?'<path d="M16 9.500l5 5m0-5l-5 5"/>':'<path d="M15.500 9a4 4 0 010 6M18.300 6.500a8 8 0 010 11"/>'}</svg>`;$('snd').setAttribute('aria-label',S.mute?'Turn sound on':'Turn sound off')}
$('snd').addEventListener('click',()=>{S.mute=S.mute?0:1;A.mute();A.start();sndIcon();save()});$('pau').addEventListener('click',()=>openPause());

function openGift(e){if(!s.offer||!s.offer.length)offer(s);const o=s.offer.map((k,i)=>{const g=GIFT[k],n=s.gifts[k]||0;return`<button class="gift" data-i="${i}" style="--rc:${RC[g.r?g.r+1:0]}"><img alt="" src="${pic('i'+GICO[k],ICO[GICO[k]])}"><span><small>${['Common','Rare','Legendary'][g.r]}${n?', you have '+n:''}</small><b>${g.n}</b><em>${g.e}</em></span></button>`}).join('');
  const q=e&&e.q||[0,0,0],br=q.map((v,i)=>v?v+' '+KIC[i]:'').filter(Boolean).join(', ');const left=s.long?'Long night, day '+s.day:T.nights-s.day+1===1?'One night left':(T.nights-s.day+1)+' nights left';
  sheet(`<h1>${e&&e.close?'Dawn, just in time':'Dawn. You made it'}</h1><p>${left}.${br?' Your friends brought '+br+'.':''} Pick one gift for this trip.</p>${o}<p style="font-size:13px;color:var(--dim)">Each card: 70% common, 24% rare, 6% legendary, until you have them all. A rare one is certain by the third dawn. Saved, so this is a good place to stop.</p>`,'low');
  let t0=performance.now();on('.gift',b=>{if(performance.now()-t0<350)return;takeGift(s,+b.dataset.i);const k=Object.keys(GIFT).length;shut();ban('Day '+s.day,'','#ffcf5a',1.6)})}

function openPause(){if(s.mode==='gift'||s.mode==='over'||s.mode==='won'||paused)return;save();
  sheet(`<div class="hd"><h1>Paused</h1>${sparks()}</div><p>${s.phase==='night'?'Night':'Day'} ${s.day}, ${TRAIL[s.trail-1].n}. Your trip is ${storeOK?'saved, so you can stop here any time.':'kept only while this page is open. This browser is not saving.'}</p>
  <p><b>By day</b> drag to walk. You chop and pick things up by standing close. Stand still on a circle in camp to build.<br><b>By night</b> feed the fire, and face the dark to aim your lantern. A small drag walks softly, so the Hush can’t hear you.${matchMedia('(pointer:fine)').matches?'<br><b>Keyboard:</b> arrows or WASD, Shift to walk softly, Space for a flare.':''}</p>
  <button class="big" id="go">Carry on</button><div class="row"><button class="alt" id="bk">Book</button><button class="alt" id="sn">${S.mute?'Sound on':'Sound off'}</button></div><div class="row"><button class="alt" id="en">End this trip</button><button class="alt" id="rs">Reset all</button></div>`,'',shut);
  on('#go',shut);on('#bk',()=>openBook('friends',()=>{paused=false;openPause()}));on('#sn',()=>{$('snd').click();paused=false;openPause()});
  on('#en',()=>ask('End this trip?','You keep every spark and friend you have earned so far.','End trip',()=>{s.quit=1;s.mode='over';endRun()},()=>{paused=false;openPause()}));on('#rs',()=>askReset(()=>{paused=false;openPause()}))}
function ask(t,p,y,f,no,bad){sheet(`<h1>${t}</h1><p>${p}</p><button class="alt ${bad?'bad':''}" style="flex:none" id="y">${y}</button><button class="big" id="n">Go back</button>`,'',no);on('#y',f);on('#n',no)}
const askReset=no=>ask('Reset everything?','This clears your friends, keepsakes, sparks and upgrades. It can’t be undone.','Yes, reset everything',()=>{const m=S.mute;S=newSave();S.mute=m;s=null;try{localStorage.removeItem(KEY)}catch(e){}begin()},no,1);

function endRun(){RV.length=0;rvT=0;$('reveal').hidden=true;const t=tally(s),was=S.sp,w=s.mode==='won',truth=s.truth;bank(s);save();const wait=w?(truth?1:1700):s.quit?0:1300;const go=()=>{if(truth)return ending(()=>results(t,was));results(t,was)};paused=true;clr();setTimeout(go,wait)}
function results(t,was){const w=s.mode==='won',np=pieces(S);let tip='';if(!w&&!s.quit)tip=s.stat.hush<2?'Tip: go to the pale eyes and hold your light on them.':s.fire.lv<3?'Tip: bring wood home in every spare moment. A bigger fire reaches further.':'Tip: stop at dusk with at least 25 wood in the pile.';
  const next=S.end?'':np<4?`Heart lantern: ${np} of 4 pieces. ${['moth','bark','thief'].some(k=>!S.heart[k])?'A big visitor on night 3 carries the next one.':'The last piece is in the ruins of the Restless woods, or any trail after it.'}`:'The heart lantern is whole. On the last night of any trail, build the great beacon and face the Hush.';
  sheet(`<h1>${w?(s.truth?'The light came back':'Dawn, and everyone is safe'):s.quit?'Trip over':'The fire went out'}</h1><p>${w?(s.newTrail?'New trail open: '+TRAIL[S.open-1].n+'.':'The whole camp is cheering.'):s.quit?'Everyone packed up and walked home.':'Everyone walked home by the road, holding hands. '+tip}</p>
  <div class="rows">${t.rows.filter(r=>r[2]).map(r=>`<div><span>${r[0]}${r[1]!==''?' ('+r[1]+')':''}</span><b>+${r[2]}</b></div>`).join('')}${t.mult>1?`<div><span>${TRAIL[s.trail-1].n}</span><b>x${t.mult}</b></div>`:''}</div>
  <div class="hd"><h2>Sparks earned</h2><span class="sp" style="font-size:28px">${ico('spark')}<b id="cnt">0</b></span></div>${next?`<p>${next}</p>`:''}
  <div class="row"><button class="big" style="flex:1" id="ca">Spend sparks</button><button class="alt" id="ag">Play again now</button></div>`,'low');
  const c0=performance.now();let lastN=-1;(function tick(){const e=$('cnt');if(!e)return;const q=Math.min(1,(performance.now()-c0)/(calm?1:1100)),n=Math.round(t.total*(1-(1-q)**3));if(n!==lastN){e.textContent=n;if(lastN>=0&&n%4===0)A.fx('get',n/4%8);lastN=n}if(q<1)requestAnimationFrame(tick)})();
  on('#ca',()=>openCabin('up'));on('#ag',startRun)}
/* S.fin stays saved until the last page is closed, so a reload can't lose the ending */
function ending(fin){const done=()=>{S.fin=0;save();fin()};A.fx('win');const pg=[['The missing light','The Hush was the first lamp in this forest. Long ago it gave its light away, piece by piece, so lost travellers could get home.'],['Why it was so quiet','It never wanted your fire. It only missed the feeling of being one.'],['Keeper of the woods','Now it walks the edge of camp with a warm face, and nobody here gets lost for long.']];let i=0;const show=()=>{sheet(`<div style="text-align:center"><img alt="The Hush, glowing" src="${hushImg(i?1:0)}" style="width:150px;height:160px"></div><h1>${pg[i][0]}</h1><p style="font-size:17px">${pg[i][1]}</p><button class="big" id="nx">${i<2?'Next':'Good night, Hush'}</button>${i===2?'<p>New: the Long night. It goes on for as long as your fire does.</p>':''}`,'low');on('#nx',()=>{i++;A.fx('keep',i);i<3?show():done()})};show()}

/* the cabin: between trips */
let ctab='go';
function openCabin(t){ctab=t||ctab;const tabs=[['go','Next trip'],['up','Upgrades'],['book','Book']];let b='';
  if(ctab==='go'){const n=S.up.tent?2:1,fr=CID.filter(k=>S.bond[k]);S.with=S.with.filter(k=>S.bond[k]).slice(0,n);
    b=`<div class="scroll"><h3>Trail</h3>${TRAIL.map((q,i)=>i<S.open?`<button class="it ${!S.lg&&S.trail===i+1?'on':''}" data-t="${i+1}"><div><b>${q.n}</b><p>${q.d}${i?' Sparks x'+(1+.25*i)+'.':''}${i<3&&!S.heart[['moth','bark','thief'][i]]||i>1&&!S.heart.ruin?' Holds a heart lantern piece.':''}</p></div></button>`:i===S.open?`<div class="it off"><div><b>${q.n}</b><p>Last all six nights in the ${TRAIL[i-1].n} to open this.</p></div></div>`:'').join('')}${S.end?`<button class="it ${S.lg?'on':''}" data-t="9"><div><b>The Long night</b><p>No last night. Your best: ${S.longBest||0} nights.</p></div></button>`:''}
    <h3>Who are you?</h3>${Object.keys(ROLE).map(k=>S.roles[k]?`<button class="it ${S.role===k?'on':''}" data-r="${k}"><div><b>${ROLE[k].n}</b><p>${ROLE[k].d}</p></div></button>`:`<div class="it"><div><b>${ROLE[k].n}</b><p>${ROLE[k].d}</p></div><button class="pr" data-br="${k}" ${S.sp<ROLE[k].c?'disabled':''}>${ico('sparkd')}${ROLE[k].c}</button></div>`).join('')}
    <h3>${n>1?'Bring two friends':'Bring a friend'}</h3>${fr.length?fr.map(k=>`<button class="it ${S.with.includes(k)?'on':''}" data-f="${k}"><img alt="" src="${face(k)}"><div><b>${CREW[k].n}</b>${pips(bondLv(S,k),3)}<p>${CREW[k].k(bondLv(S,k))}.</p></div></button>`).join(''):'<p>Bring someone lost back to camp and they can start with you next time.</p>'}</div><button class="big" id="st">Start the trip</button>`}
  else if(ctab==='up')b=`<div class="scroll"><p>These stay with you on every trip.</p>${Object.keys(UP).map(k=>{const u=UP[k],l=S.up[k]||0,c=u.c[l];return`<div class="it"><div><b>${u.n}</b>${pips(l,u.c.length)}<p>${u.e}.</p></div>${c===undefined?'<span class="ok">Done</span>':`<button class="pr" data-u="${k}" ${S.sp<c?'disabled':''}>${ico('sparkd')}${c}</button>`}</div>`}).join('')}</div><button class="big" id="nt">Next trip</button>`;
  sheet(`<div class="hd"><h1>Cabin</h1>${sparks()}</div><div class="tabs">${tabs.map(([k,n])=>`<button class="${k===ctab?'on':''}" data-k="${k}">${n}</button>`).join('')}</div>${b}`,'full');
  const keep=()=>{const e=$('sheet').querySelector('.scroll'),y=e?e.scrollTop:0;openCabin();const z=$('sheet').querySelector('.scroll');if(z)z.scrollTop=y;$('sheet').firstChild.style.animation='none'};
  on('[data-k]',q=>q.dataset.k==='book'?openBook('friends',()=>openCabin('go')):openCabin(q.dataset.k));on('[data-t]',q=>{const t=+q.dataset.t;S.lg=t===9?1:0;if(t<9)S.trail=t;keep()});on('[data-r]',q=>{S.role=q.dataset.r;keep()});
  on('[data-f]',q=>{const k=q.dataset.f,n=S.up.tent?2:1,i=S.with.indexOf(k);if(i>=0)S.with.splice(i,1);else{S.with.push(k);while(S.with.length>n)S.with.shift()}keep()});
  const buy=(c,f)=>{if(S.sp<c)return;S.sp-=c;f();A.fx('built');save();keep()};on('[data-br]',q=>{const k=q.dataset.br;buy(ROLE[k].c,()=>{S.roles[k]=1;S.role=k})});on('[data-u]',q=>{const k=q.dataset.u,l=S.up[k]||0;buy(UP[k].c[l],()=>S.up[k]=l+1)});on('#st',startRun);on('#nt',()=>openCabin('go'))}

/* the book */
function openBook(t,back){const tabs=[['friends','Friends'],['keep','Keepsakes'],['foe','Creatures'],['place','Woods'],['hush','The Hush'],['goals','Goals']];let b='';const q='<b>Not found yet</b>';
  if(t==='friends')b=`<p>${CID.filter(k=>S.bond[k]).length} of 10 found. They are computer characters. Bring them home again to grow their skill.</p>`+CID.map(k=>S.bond[k]?`<div class="it"><img alt="" src="${face(k)}"><div><b>${CREW[k].n}</b>${pips(bondLv(S,k),3)}<p>${CREW[k].t}. ${CREW[k].k(bondLv(S,k))}.</p></div></div>`:`<div class="it off"><span class="sil"><img alt="" src="${face(k)}"></span><div>${q}<p>Someone is still out there.</p></div></div>`).join('');
  if(t==='keep')b=`<p>${Object.keys(S.keep).length} of 24. Each lost box or falling star has a ${34+8*(S.up.charm||0)}% chance of one, and the third try always does. Of those, 58% are common, 26% uncommon, 12% rare and 4% legendary, with a rare or better by every sixth.</p>`+REG.map((r,g)=>`<h3>${r.n}</h3><p style="font-size:14px">${setDone(S,g)?'Complete. ':'Full set: '}${SETB[g]}.</p><div class="grid4">${[0,1,2,3].map(i=>{const id=g*4+i,n=S.keep[id];return`<button class="kp ${n?'':'no'}" style="--rc:${RC[i]}" data-q="${id}" aria-label="${n?KEEP[id].n:'Not found yet, '+RAR[i]}"><img alt="" src="${keepImg(id,!n)}">${n>1?`<span>x${n}</span>`:''}</button>`}).join('')}</div>`).join('');
  if(t==='foe')b=[...Object.entries(FOE),...Object.entries(BOSS)].map(([k,f])=>S.foe[k]?`<div class="it"><img alt="" src="${foeImg(k)}"><div><b>${f.n}</b><p>${f.d}</p></div></div>`:`<div class="it off"><span class="sil"><img alt="" src="${foeImg(k)}"></span><div>${q}<p>${BOSS[k]?'A big visitor.':'Something small.'}</p></div></div>`).join('');
  if(t==='place')b=REG.map(r=>S.reg[r.id]?`<div class="it"><div><b>${r.n}</b><p>${r.d}</p></div></div>`:`<div class="it off"><div>${q}<p>A bigger fire opens the way.</p></div></div>`).join('')+'<h3>Kinds of night</h3>'+Object.entries(EV).map(([k,e])=>S.ev[k]?`<div class="it"><div><b>${e.n}</b><p>${e.d}</p></div></div>`:`<div class="it off"><div>${q}</div></div>`).join('');
  if(t==='hush')b=`<div class="it"><img alt="" src="${hushImg(S.end)}"><div><b>What we know</b><p>${Object.keys(S.note).length} of 8 notes. Heart lantern: ${pieces(S)} of 4 pieces${pieces(S)?' ('+Object.keys(HEART).filter(k=>S.heart[k]).map(k=>HEART[k].toLowerCase()).join(', ')+')':''}.</p></div></div>`+Object.keys(NOTE).map(k=>S.note[k]?`<div class="it"><div><b>${NOTE[k][0]}</b><p>${NOTE[k][1]}</p></div></div>`:`<div class="it off"><div>${q}</div></div>`).join('');
  if(t==='goals')b=FEAT.map(([k,tx_,ns])=>{const i=ns.findIndex((_,j)=>!S.feat[k+j]),d=i<0,n=d?ns[ns.length-1]:ns[i],c=Math.min(n,S.c[k]||0);return`<div class="it"><div><b>${plural(tx_,n)}</b>${pips(d?ns.length:i,ns.length)}<p>${d?'All done.':c+' of '+n+'. Worth '+FSP[i]+' sparks.'}</p><div class="bar" style="margin-top:5px"><i style="transform:scaleX(${c/n})"></i></div></div></div>`}).join('');
  sheet(`<div class="hd"><h1>Book</h1><button class="alt" style="flex:none" id="bb">Back</button></div><div class="tabs sm">${tabs.map(([k,n])=>`<button class="${k===t?'on':''}" data-k="${k}">${n}</button>`).join('')}</div><div class="scroll">${b}</div>${t==='keep'?'<div class="it" id="kd" style="flex:none;min-height:84px"><div><p>Tap a keepsake to read about it.</p></div></div>':''}`,'full',back);
  on('#bb',back);on('[data-k]',z=>openBook(z.dataset.k,back));on('[data-q]',z=>{const id=+z.dataset.q,k=KEEP[id];$('kd').firstChild.innerHTML=S.keep[id]?`<b>${k.n}</b><p>${RAR[k.r]}. ${k.d}</p>`:`<b>Not found yet</b><p>${RAR[k.r]}. Look for lost boxes in the ${REG[k.g].n.toLowerCase()}, or catch a falling star.</p>`})}

/* ===== START AND LOOP ===== */
function clearView(){for(const k in SPR)if(k.startsWith('rock'))delete SPR[k];EC.clear();TILE.clear();crewV={};bits=[];fly=[];nums=[];rings=[];embers=[];bolts=[];bubbles=[];RV.length=0;rvT=0;$('reveal').hidden=true;$('toast').innerHTML='';TQ.length=0;tqT=0;banner=null;padPop={};cam.x=s.p.x;cam.y=s.p.y;lrS=lightR(s);dark=s.phase==='night'?1:0;for(const k in HC)delete HC[k]}
function startRun(){S.with=S.with.filter(k=>S.bond[k]);s=newRun(S,Math.random()*2**31|0,S.lg&&S.end);ground();clearView();shut();sndIcon();save();if(S.runs)ban('Day 1',s.long?'The Long night':TRAIL[s.trail-1].n,'#ffcf5a',2)}
function begin(){if(S.fin){if(!s){s=newRun(S,Math.random()*2**31|0);s.ghost=1}ground();clearView();sndIcon();ending(()=>openCabin('go'));return}if(S.runs)  {if(!s){s=newRun(S,Math.random()*2**31|0);s.ghost=1}ground();clearView();sndIcon();openCabin('go')}else startRun()}
/* things nobody should lose to a phone that shuts the page without warning */
const KEEPNOW={piece:1,keep:1,rescued:1,built:1,level:1,bossdone:1,oldlamp:1,feat:1};
function update(dt){
  const [ix,iy]=input();acc+=dt;let n=0;while(acc>=1/60&&n++<4){acc-=1/60;step(s,ix,iy,1/60);if(s.ev.length){const ev=s.ev;s.ev=[];for(const e of ev){EVT[e.ev]&&EVT[e.ev](e);if(KEEPNOW[e.ev])saveT=99}}if(s.mode!=='play'){acc=0;break}}
  if(acc>.1)acc=0;pace+=hyp(s.p.vx,s.p.vy)*dt*.095}
function fxTick(dt){shake=Math.max(0,shake-dt*1.6);flash=Math.max(0,flash-dt);swing=Math.max(0,swing-dt);lvPop=Math.max(0,lvPop-dt*1.3);for(const k in padPop)if((padPop[k]-=dt*1.6)<=0)delete padPop[k];if(hitT&&(hitT.t-=dt)<=0)hitT=null;
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];if((b.t-=dt)<=0){bits[i]=bits[bits.length-1];bits.pop();continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.g*dt;b.vx*=1-1.8*dt}
  for(const [a,m] of [[fly,1],[nums,0],[rings,2],[bolts,2]])for(let i=a.length-1;i>=0;i--){a[i].t+=dt;if(a[i].t>(m?a[i].d:1.1))a.splice(i,1)}
  for(let i=embers.length-1;i>=0;i--){const e=embers[i];e.t+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.t>e.d)embers.splice(i,1)}if(s.fire.fuel>0&&Math.random()<dt*(6+s.fire.lv*3))ember();
  if(banner&&!paused&&(banner.q+=dt)>banner.d)banner=null;toastTick(dt);if(!banner&&!RV.length)for(let i=bubbles.length-1;i>=0;i--)if((bubbles[i].q+=dt)>bubbles[i].d)bubbles.splice(i,1);revealTick(dt)}
let saveT=0,avg=16,avN=0;
function frame(now){requestAnimationFrame(frame);
  size();if(!last)last=now;const raw=now-last;let dt=Math.min(.05,raw/1000);last=now;clock+=dt;
  /* if the phone struggles, draw fewer pixels */
  avg+=Page.resting?0:(Math.min(raw,80)-avg)*.03;if(++avN>150&&avg>25&&ratio>(cw>700?.6:1)){ratio=ratio>1?Math.max(1,ratio-.5):ratio-.2;avN=0}
  if(freeze>0){freeze-=dt;fxTick(dt*.3)}else{if(!paused)update(dt);fxTick(paused?dt*.4:dt)}
  if(!paused)crewUpdate(dt);
  const p=s.p,k=1-Math.exp(-7*dt),lk=calm?0:.16;cam.x+=(p.x+p.vx*lk-cam.x)*k;cam.y+=(p.y+p.vy*lk-cam.y)*k;
  hud(dt);draw(dt);
  const h=s.hush,fd=s.phase==='night'?(h.st==='hunt'?1:hushHere(h)?.45:.12)+(s.boss?.25:0):0;A.tick({night:s.phase==='night',fear:paused?0:Math.min(1,fd),fire:s.fire.fuel>0?clamp(1-hyp(p.x,p.y)/330,0,1):0,quiet:paused&&s.mode==='play'});
  if((saveT+=dt)>20&&!paused&&s.mode==='play'){saveT=0;save()}}
{const r=load();S.lg=S.lg||0;
  if(r&&revive(r)){ground();clearView();sndIcon();if(s.mode==='gift')openGift();else{sheet(`<h1>Welcome back</h1><p>${s.phase==='night'?'Night':'Day'} ${s.day} in the ${s.long?'Long night':TRAIL[s.trail-1].n}. The fire is just how you left it.</p><button class="big" id="go">Carry on</button>`,'low',shut);on('#go',shut)}}
  else{s=null;begin()}
  requestAnimationFrame(frame)}

/* own.js */
// Hollowlight Camp: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>S.mute,
 still:'#sheet',
 rest:()=>paused?100:0,
 tell:()=>`${s&&!s.ghost&&!s.banked?`Day ${s.day}, ${s.phase}, of ${s.long?'the Long night':'a six night trip'}.`:'Between trips.'} ${S.runs} trips so far, ${Object.keys(S.bond).length} friends and ${Object.keys(S.keep).length} keepsakes.`
});

}