/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{'use strict';
/* SIM: every rule and tuning number lives here, with no drawing or page access, so Node can run it alone. */
let R=Math.random;
const hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,pick=a=>a[R()*a.length|0],rr=(a,b)=>a+R()*(b-a);
const T={speed:158,fin:9,accel:9,sweep:24,sweepTake:.1,reach:104,peck:.26,floor:.5,rest:.12,peckTime:.55,fishV:270,regrow:36,unit:5,ripe:1.6,hot:2.4,fav:1.5,
 comboTime:6,comboStep:.08,comboMax:25,tokLife:7.5,magnet:30,trail:3.1,ribbon:.34,netMin:1500,netBase:1.7,netEach:.05,netCap:40,bell:80,spill:.15,
 fish0:5,fishMax:48,awayCap:7200,awayRate:.05,eggA:52,eggB:27,eggC:1.7,keepOdds:.004,keepSure:240,pearlOdds:.012,pearlSure:110,treat:4};
const COL=['Amber','Rose','Azure'],RAR=['Common','Uncommon','Rare','Epic','Wonder'],ODDS=[52,29,13,5,1];
/* v: worth of one bloom. grow: regrow speed. foes: what lives here. */
const AREAS=[
 {n:'Lantern Shallows',v:1,cost:0,grow:1,foes:['crab'],tip:'Swim over glowing blooms. Draw loops to scoop up everything inside.',how:'Open beds. Sweep and loop.'},
 {n:'Kelp Rows',v:1.5,cost:600,grow:.6,foes:['crab','snail'],tip:'A bright wave runs down each row. Race along with it.',how:'Chase the wave in long straight runs.'},
 {n:'Drift Gardens',v:2.2,cost:4500,grow:.95,foes:['jelly','snail'],tip:'These gardens float on the current. Keep pace with one, then hop to the next.',how:'Track moving gardens.'},
 {n:'Clapper Reef',v:3.2,cost:11000,grow:.6,foes:['crab','urchin'],tip:'Clams open one after another. Be there when each one opens.',how:'Hop from clam to clam, on the beat.'},
 {n:'The Whirl',v:4.6,cost:22000,grow:.55,foes:['jelly','dart'],tip:'The current carries you around. Ride the bright arm as it turns.',how:'Circle with the current.'},
 {n:'Ember Rift',v:6.5,cost:42000,grow:.5,foes:['dart','urchin'],tip:'Stay out of the orange circles. Rush in right after they burst.',how:'Dodge out, then dash in.'},
 {n:'Frostglass Shelf',v:9,cost:80000,grow:1,foes:['jelly','dart','snail'],tip:'It is slippery. Frozen blooms crack inside a loop, or if you hit them fast.',how:'Glide and carve wide loops.'},
 {n:'Midnight Drop',v:12.5,cost:150000,grow:.6,foes:['angler','jelly'],tip:'Go from light to light. A cold blue-white light is a trap.',how:'Find the warm lights in the dark.'},
 {n:'The Long Quiet',v:17,cost:260000,grow:.6,foes:['angler','dart','urchin'],tip:'The sea is remembering. The glow changes its habits every half minute.',how:'Everything you have learned, in turn.'}];
/* Species: id, name, colour (3 = every colour), rarity, bubble it drops, passive [stat, amount], what it does. Rank adds 25% of the base each time. */
const SP=[
 ['pip','Pipfin',0,0,'haul',null,'Its bubbles gather every bloom nearby.'],
 ['dab','Dabble',1,0,'glint',null,'Its bubbles hold loose glow for your bag.'],
 ['tid','Tiddlewhisk',2,0,'rush',null,'Its bubbles make you swim faster and sweep wider.'],
 ['but','Buttonback',0,0,null,['bag',.14],'Your bag holds more.'],
 ['nip','Nipper',1,0,null,['bite',.6],'The shoal bites harder.'],
 ['pud','Puddlejump',2,0,null,['reach',.16],'The shoal gathers from further away.'],
 ['cru','Crumbtail',0,0,null,['peck',.18],'The shoal gathers faster.'],
 ['bro','Broomfin',1,0,null,['sweep',.2],'Your own net sweeps wider.'],
 ['tet','Tetherfin',2,1,null,['trail',.2],'Your bubble trail lasts longer, so loops can be bigger.'],
 ['dru','Drumbelly',1,1,null,['net',.22],'Loops gather more.'],
 ['cho','Chorister',0,1,'chorus',null,'Its bubbles add three or more to your combo at once.'],
 ['gar','Gardenwick',2,1,'bloom',null,'Its bubbles make nearby blooms ripe again.'],
 ['puf','Pufflet',1,1,'shield',null,'Its bubbles block the next hit.'],
 ['mag','Magpet',0,1,null,['magnet',.5],'Bubbles come to you from further away.'],
 ['sli','Slipstream',2,1,null,['swift',.2],'You gather more while swimming at full speed.'],
 ['spa','Sparkler',1,1,'storm',null,'Its bubbles zap enemies and distant blooms.'],
 ['ech','Echofin',2,2,null,['echo',.3],'Every loop gathers a second time, a moment later.'],
 ['jug','Juggler',0,2,null,['juggle',.16],'Popping a bubble can toss out another one.'],
 ['dew','Dewcap',1,2,null,['ripe',.3],'Ripe blooms are worth more.'],
 ['bel','Bellringer',0,2,null,['bank',.16],'Banking a nearly full bag pays extra.'],
 ['lan','Lancer',2,2,'focus',null,'Its bubbles double your next loop, or better.'],
 ['fir','Firebrand',1,2,null,['step',.22],'Each combo step is worth more.'],
 ['tdc','Tidecaller',2,3,'frenzy',null,'Its bubbles send the whole shoal into a frenzy.'],
 ['lod','Lodestar',0,3,null,['lode',1],'Every fifth combo step gathers a huge circle around you.'],
 ['mir','Mirrorscale',1,3,null,['twice',.2],'Bubbles sometimes work twice.'],
 ['nig','Nightglass',2,3,null,['long',.3],'Your combo lasts longer.'],
 ['aur','Aurora',3,4,null,['all',.18],'Everything you gather is worth more, in every colour.'],
 ['whi','Old Whiskertide',3,4,null,['whisk',2],'Big loops throw out extra bubbles.']
].map(a=>({id:a[0],n:a[1],c:a[2],r:a[3],tok:a[4],pas:a[5],d:a[6]}));
const SPI={};SP.forEach((q,i)=>SPI[q.id]=i);
const NETS=[['Hand net','Gathers a little as you swim.',0],['Broad net','Sweeps a wider path.',130],['Comet scoop','The faster you swim, the wider it sweeps.',1500],['Foam net','Your bubble trail gathers too.',7500],['Ringmaster hoop','Loops gather a quarter more, and trails last longer.',24000],['Echo horn','A pulse gathers around you every four seconds.',62000],['Sun lamp','Blooms you sweep grow back twice as fast.',150000],['Tide crown','Wide sweep, and every loop also gathers around you.',330000]];
const BAGS=[40,120,260,520,1100,2200,4400,8500,15000,26000,45000,75000,115000,170000],BAGC=[0,40,220,850,2600,6000,12500,24000,45000,80000,140000,230000,360000,520000];
const FINC=[0,90,900,4200,14000,38000,95000,220000],RIBC=[0,150,1500,7500,24000,65000,160000];
const SLOTC=[0,0,60,2000,18000,85000];/* price of opening slot n (counted from 0) */
const CHARMS=[['mag','Tug shell',2,'Bubbles come to you from further away.'],['heart','Warm heart',3,'One more heart in every boss fight.'],['wick','Long wick',4,'Your combo lasts a second longer.'],['wind','Second wind',3,'A burst of speed after you are hit.'],['pock','Deep pocket',5,'Your bag holds a fifth more.'],['whis','Whale whistle',5,'Surprises come around more often.'],['eye','Pearl eye',6,'Ripe blooms are worth more.'],['warm','Egg warmer',6,'The egg meter fills a fifth faster.'],['lamp','Keeper’s lamp',10,'Everything you gather is worth a tenth more.']];
const KEEPS=[['Brass button','Someone’s good coat.'],['Tiny teacup','Still a little tea in it.'],['Kelp flute','Plays one note, sadly.'],['Lost mitten','The left one.'],['Paper boat','Waxed. Clever.'],['Seed purse','Rattles hopefully.'],['Clam castanet','Bites if you rush.'],['Odd pearl','Square, somehow.'],['Spinning top','It never quite stops.'],['Bent compass','Points at lunch.'],['Warm stone','Holds a small summer.'],['Glass ember','Glows when you hum.'],['Frozen letter','“Back by supper.”'],['Ice marble','A snowflake is stuck inside.'],['Pocket moon','A button of light.'],['Night bell','Rings only in the dark.'],['Old keeper’s badge','The name is worn away.'],['First lantern','Marla’s, from long ago.']];
const FOES={crab:{n:'Sidler crab',hp:16,r:15,d:'Walks sideways, bumps into everyone.'},snail:{n:'Slurp snail',hp:22,r:15,d:'Harmless, but it eats your blooms.'},jelly:{n:'Mopey jelly',hp:18,r:16,d:'Drifts after you for company. Stings.'},urchin:{n:'Grump urchin',hp:26,r:16,d:'Sits still and spits when cross.'},dart:{n:'Dart pike',hp:22,r:14,d:'Winds up, then rushes in a straight line.'},angler:{n:'Wink angler',hp:34,r:20,d:'Its cold light is not a bloom.'}};
/* hp is for a typical shoal at that point. at: attacks in order. */
/* blooms banked (combos count extra) before a water shines again and the bell can go deeper */
const LIT=[200,900,1600,1550,1650,2500,2100,3900,3400];
const BOSS={1:{n:'Old Pinch',hp:300,r:34,time:100,at:['charge','spit','charge','charge'],say:'It charges in a straight line, then gets dizzy. Loop it while it is dizzy.',d:'A crab who thinks the kelp is his.'},
 3:{n:'Mother Clatter',hp:560,r:42,time:100,at:['rings','spit','rings','hop'],say:'Slip through the gap in each ring. Loop it when the shell hangs open.',d:'The oldest clam, and the loudest.'},
 5:{n:'Cinder Eel',hp:780,r:26,time:110,at:['eel','vents','eel','charge'],say:'Keep clear of the long body. Loop the head when it rests.',d:'Sleeps in fire. Wakes up cross.'},
 7:{n:'The False Moon',hp:1400,r:38,time:110,at:['lights','charge','lights','spit'],say:'Three lights, one real. The real one blinks. Loop that one.',d:'It only wanted to be looked at.'},
 8:{n:'The Long Quiet',hp:1900,r:50,time:140,at:['rings','charge','vents','spit','lights','rings'],say:'It has forgotten every song. Loop it, and remind it.',d:'Not wicked. Only very, very lonely.'}};
const EVENTS={whale:['Whale passing','Follow in its wake and pop the bubbles.'],star:['Starfall','Catch the falling stars where they land.'],gild:['Gilded minnow','Loop it or touch it before it slips away.'],tide:['Bloom tide','Every bloom is bright. Go!'],bottle:['Drifting bottle','Swim to it and choose a gift.']};
const BOONS=[['tok','Bubble party','Twice as many bubbles.'],['long','Endless ribbon','Your trail lasts half as long again.'],['net','Heavy hoop','Loops gather half as much again.'],['bag','Balloon bag','Your bag holds half as much again.'],['fast','Quick fins','You swim a fifth faster.'],['peck','Hungry shoal','The shoal gathers half as fast again.'],['c0','Amber hour','Amber blooms are worth double.'],['c1','Rose hour','Rose blooms are worth double.'],['c2','Azure hour','Azure blooms are worth double.']];
/* Requests. Keys: c0-c2, blooms, nets, toks, foes, full (nearly full bags), hot, bank = counted from when you accept. netN, combo = best single one since you accepted.
   species, shoal, area, boss, keeps, rank = current totals. Reward: eggs, pearls, glow (worth that many of your next fish). */
const GIVERS=[
 {id:'marla',n:'Marla Tock',role:'Bell keeper',area:0,q:[
  ['bank',1,'Oh! A diver with a shoal. Gather some glow, then swim back to my bell.',1,0,1],
  ['nets',2,'Cross your own bubble trail to close a loop. My gran fished that way.',1,0,1],
  ['shoal',8,'Your shoal looks lonely. Eight fish makes a proper crowd.',1,0,1],
  ['area',1,'This bell goes deeper, you know. Save up and I’ll take you to Kelp Rows.',1,0,1],
  ['boss',1,'Old Pinch has my spare rope. Ring his horn and get it back, would you?',1,1,1],
  ['area',2,'Drift Gardens next. I was married there. The garden floated off during the cake.',1,0,1],
  ['shoal',18,'Eighteen fish. I want to hear them from inside the bell.',1,1,1],
  ['boss',2,'Mother Clatter kept me awake for thirty years. Have a word.',1,1,1],
  ['area',5,'Ember Rift. Take a cold drink.',2,0,1],
  ['shoal',32,'I’ve started waving at your fish. Some wave back. Get more.',2,1,1],
  ['area',8,'There’s one place left. It used to be the brightest water of all.',2,2,1],
  ['boss',5,'Something down there forgot how to sing. Go and remind it, dear.',3,3,2]]},
 {id:'twins',n:'Wick and Wack',role:'Hermit crab twins',area:0,after:2,q:[
  ['netN',10,'Wick says ten blooms in one loop is impossible. Wack says Wick is impossible.',1,0,1],
  ['toks',12,'Pop twelve bubbles. We’re counting. Wack can only count to nine.',1,0,1],
  ['combo',6,'Pop bubbles one after another, quickly. Six! That’s more than nine, says Wack.',1,0,1],
  ['netN',18,'Eighteen in one loop. If you do it, Wick has to swap shells with me.',1,1,1],
  ['foes',8,'Somebody bumped our shell. See off eight of the rude ones.',1,0,1],
  ['combo',14,'A combo of fourteen. We made a flag for it. It’s a sock.',1,1,1],
  ['nets',40,'Forty loops. Wack got dizzy just hearing it.',1,1,1],
  ['netN',30,'Thirty in one loop. We’ve agreed on something for once: no chance.',2,1,1],
  ['combo',25,'Twenty-five. Then we’ll both say sorry to the other. Probably.',2,2,1]]},
 {id:'ommo',n:'Professor Ommo',role:'Nautilus scholar',area:1,q:[
  ['species',5,'I am writing the definitive book on fish. How many kinds are there? Five?',1,0,1],
  ['hot',60,'Gather sixty blooms while they shine. It’s for science. I’ve forgotten which.',1,0,1],
  ['keeps',1,'Loops sometimes turn up lost things. Find one and I shall explain it wrongly.',1,1,1],
  ['species',10,'Ten kinds? My book has space for six. I shall write smaller.',1,1,1],
  ['rank',3,'Raise one kind to rank three. I predict it will become a bird.',1,0,1],
  ['species',16,'It did not become a bird. Sixteen kinds, please, and no further questions.',2,1,1],
  ['keeps',8,'Eight keepsakes. The square pearl kept me up all night.',2,1,1],
  ['species',24,'Twenty-four! I have thrown away the book. I’m writing yours instead.',3,2,1]]},
 {id:'gruff',n:'Auntie Lump',role:'Lumpfish cook',area:2,q:[
  ['c1',120,'Rose glow for the soup. Don’t ask what soup. It’s pink.',1,0,1],
  ['c2',160,'Too warm. It wants azure. A hundred and sixty blooms, and wipe your fins.',1,0,1],
  ['full',5,'Bring five bags home nearly full. I can’t abide half a portion.',1,1,1],
  ['c0',260,'Amber makes the crust. Everyone fights over the crust.',1,0,1],
  ['hot',240,'Now fresh and shining, love. You can taste the difference.',1,1,1],
  ['full',12,'Twelve full bags. The whole reef is coming and they’re bringing cousins.',2,1,1],
  ['blooms',2500,'Last pot. Twenty-five hundred blooms, any colour. I’ll save you the crust.',2,2,1]]},
 {id:'nell',n:'Nell',role:'Seal pup, not scared',area:4,q:[
  ['toks',60,'I’m not scared of the deep. I just want sixty bubbles first. For luck.',1,1,1],
  ['foes',20,'Can you check for monsters? Twenty of them? I’ll wait here.',1,1,1],
  ['area',7,'You’re going to Midnight Drop? What does it look like? Is it nice?',1,1,1],
  ['boss',4,'There’s a moon down there that isn’t a moon. I don’t like it.',2,1,1],
  ['gild',3,'I saw a gold fish. Nobody believes me. Catch three?',2,1,1],
  ['toks',300,'I went into the dark today. Only a bit. Three hundred bubbles and I’ll go further.',2,2,1]]}];
const PEAK={netN:1,combo:1},QT={bank:'Bank glow at the bell',nets:'Close loops',shoal:'Fish in your shoal',area:'Reach the next water',boss:'Bosses calmed',netN:'Blooms in one loop',toks:'Pop bubbles',combo:'Reach a combo',foes:'See off enemies',species:'Kinds of fish',hot:'Gather shining blooms',keeps:'Keepsakes found',rank:'Best fish rank',c0:'Gather amber blooms',c1:'Gather rose blooms',c2:'Gather azure blooms',full:'Bank nearly full bags',blooms:'Gather blooms',gild:'Catch gilded minnows',stars:'Catch falling stars'};
const NOTES=[['nets',12],['toks',40],['netN',22],['combo',16],['foes',8],['full',4],['blooms',400],['hot',200],['c0',130],['c1',130],['c2',130]];

const fishCost=k=>Math.round(24*Math.pow(1.215,k)*(k>20?Math.pow(1.03,k-20):1));/* k = fish already bought */
const freshMeta=()=>({v:1,glow:0,total:0,pearls:0,shoal:T.fish0,slots:2,net:0,bag:0,fins:0,rib:0,charm:{},sp:{pip:{r:1,n:0}},team:['pip'],eggs:0,eggP:0,eggN:0,pityR:0,pityE:0,area:0,open:1,beat:{},calm:{},tries:{},q:{},act:{},cnt:{},keep:{},kp:0,foe:{},evs:{},t:0,tide:1,rate:0,at:0,won:false,lit:{},full:{},tut:0,note:null,noteN:0,pb:0,best:{combo:0,net:0,bag:0}});
const has=(m,c)=>!!m.charm[c],own=m=>Object.keys(m.sp).length,keepN=m=>Object.keys(m.keep).length,bossN=m=>Object.keys(m.beat).length,calmN=m=>Object.keys(m.calm).length;
const eggNeed=m=>T.eggA+T.eggB*Math.pow(m.eggN,T.eggC*.62);
/* rank adds a quarter each time, gilding a fifth on top. Passives and dropped bubbles both use it. */
const power=(m,id)=>{const o=m.sp[id];return o?(1+.25*(o.r-1))*(o.g?1.2:1):1};
/* Turn everything owned into the numbers that play uses. */
function stats(m,boon={}){
 const p={bag:0,bite:0,reach:0,peck:0,sweep:0,trail:0,net:0,magnet:0,swift:0,echo:0,juggle:0,ripe:0,bank:0,step:0,lode:0,twice:0,long:0,all:0,whisk:0},cc=[0,0,0];
 for(const id of m.team){const q=SP[SPI[id]],o=m.sp[id];if(!q||!o)continue;if(q.pas)p[q.pas[0]]+=q.pas[1]*power(m,id);if(q.c<3)cc[q.c]++;else for(let i=0;i<3;i++)cc[i]++}
 const set=cc.map(n=>n>=3?.3:0),rain=cc.every(n=>n>=2)?.15:0,all=(1+p.all+rain)*(has(m,'lamp')?1.1:1)*(1+.01*keepN(m))*(1+.2*(m.tide-1));
 return{p,cc,rain,cap:Math.round(BAGS[m.bag]*(1+p.bag)*(has(m,'pock')?1.2:1)*(boon.bag?1.5:1)),speed:(T.speed+T.fin*m.fins)*(boon.fast?1.2:1),sweep:(m.net>=7?48:m.net>=1?32:T.sweep)*(1+p.sweep),reach:T.reach*(1+p.reach),
  peckT:T.peckTime/(1+p.peck)/(boon.peck?1.5:1),trail:(T.trail+T.ribbon*m.rib+(m.net>=4?.5:0))*(1+p.trail)*(boon.long?1.5:1),netMul:(1+p.net)*(m.net>=4?1.25:1)*(boon.net?1.5:1),magnet:T.magnet*(1+p.magnet)*(has(m,'mag')?1.35:1),
  bite:1+p.bite,ripe:T.ripe+p.ripe+(has(m,'eye')?.25:0),step:T.comboStep*(1+p.step),comboT:(T.comboTime+(has(m,'wick')?1:0))*(1+p.long),col:[0,1,2].map(i=>all*(1+set[i])*(boon['c'+i]?2:1)),hearts:3+(has(m,'heart')?1:0)}}

/* ---------- building each water ---------- */
function build(a){
 const w={a,t:0,W:800,H:1150,bell:{x:400,y:1000},beds:[],rocks:[],clams:[],vents:[],rafts:[],lanes:[],lights:[],givers:[],horn:null,mode:a,modeT:0,cx:400,cy:470};
 const bed=(x,y,c,z=1,o)=>{if(x<26||x>w.W-26||y<30||y>w.H-30||hyp(x-w.bell.x,y-w.bell.y)<92||hyp(x-w.W/2,y-20)<66)return;const b={x,y,c,z,g:rr(.75,1),hot:0,shut:false,ice:a===6,q:0,b:0,i:w.beds.length,fast:0};if(o)Object.assign(b,o);w.beds.push(b);return b};
 const patch=(cx,cy,rx,ry,c,z=1,d=35)=>{let k=0;for(let y=-ry;y<=ry;y+=d*.87,k++)for(let x=-rx+(k%2)*d/2;x<=rx;x+=d)if(x*x/rx/rx+y*y/ry/ry<=1)bed(cx+x+rr(-4,4),cy+y+rr(-4,4),typeof c==='number'?c:pick(c),z)};
 const rock=(x,y,r,k=0)=>w.rocks.push({x,y,r,k});
 if(a===0){patch(400,800,210,95,0);patch(200,520,140,130,[0,0,1]);patch(600,540,140,150,[0,2]);patch(400,240,250,120,[0,1,2],1.15);rock(60,720,26);rock(745,770,30);rock(400,520,24);rock(80,300,28);rock(725,280,26);w.horn=null}
 if(a===1){w.H=1250;w.bell={x:400,y:1110};[100,250,400,550,700].forEach((x,i)=>{w.lanes.push({x,y0:110,y1:930,p:-i*170,dir:1});for(let y=120;y<930;y+=31){bed(x-17,y,i%3,1);bed(x+17,y+15,i%3,1)}});for(let i=0;i<4;i++)for(let y=170;y<890;y+=36)if(!(y>470&&y<570))rock(175+i*150,y,15,1);w.horn={x:90,y:1080}}
 if(a===2){w.H=1200;w.bell={x:400,y:1060};for(let i=0;i<6;i++){const f={x:0,y:0,ph:i/6*TAU,r:82,c:i%3};w.rafts.push(f);for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const ox=u*33+(v&1?16:0)-4,oy=v*29;if(hyp(ox,oy)<80)bed(400,500,R()<.75?f.c:pick([0,1,2]),1.35,{ox,oy,raft:f})}}rock(400,500,38);rock(400,400,24);patch(400,875,170,32,[1,2],1);drift(w)}
 if(a===3){w.H=1250;w.bell={x:400,y:1110};const P=[[190,900],[400,820],[610,900],[660,660],[460,590],[230,640],[150,390],[380,330],[620,390],[640,160],[400,110],[170,170]];P.forEach(([x,y],i)=>{const c={x,y,i,n:P.length,open:0,was:false};w.clams.push(c);for(let k=0;k<13;k++){const g=k/13*TAU;bed(x+Math.cos(g)*46,y+Math.sin(g)*42,(i+(k%4===0))%3,1.25,{clam:c})}for(let k=0;k<17;k++){const g=k/17*TAU;bed(x+Math.cos(g)*80,y+Math.sin(g)*74,i%3,1,{clam:c})}});w.horn={x:80,y:1080}}
 if(a===4){w.W=880;w.H=1220;w.cx=440;w.cy=460;w.bell={x:440,y:1090};[[90,14],[150,24],[215,34],[285,44],[355,54]].forEach(([r,n],k)=>{for(let i=0;i<n;i++){const g=i/n*TAU;bed(440+Math.cos(g)*r,460+Math.sin(g)*r,(k+(i/n*3|0))%3,1.15)}});rock(440,460,34)}
 if(a===5){w.H=1250;w.bell={x:400,y:1120};const V=[[170,880],[420,840],[650,880],[270,640],[560,620],[150,420],[400,410],[650,400],[270,190],[540,180]];V.forEach(([x,y],i)=>{w.vents.push({x,y,t:-1});rock(x,y,15,2);for(let k=0;k<9;k++){const g=k/9*TAU;bed(x+Math.cos(g)*48,y+Math.sin(g)*46,i%3,1.3)}for(let k=0;k<16;k++){const g=k/16*TAU+.2;bed(x+Math.cos(g)*86,y+Math.sin(g)*82,(i+(k%3===0))%3,1.1)}});w.horn={x:80,y:1090}}
 if(a===6){w.W=860;w.H=1200;w.bell={x:430,y:1070};patch(430,820,270,90,2,1.2,37);patch(220,500,150,150,[2,1],1.2,37);patch(640,500,150,150,[2,0],1.2,37);patch(430,200,280,110,[0,1,2],1.35,37);rock(430,500,30,3);rock(60,680,28,3);rock(800,690,32,3)}
 if(a===7){w.W=880;w.H=1300;w.bell={x:440,y:1170};[[190,960],[440,900],[700,960],[170,700],[440,650],[720,700],[230,410],[640,420],[440,240],[160,160],[720,160]].forEach(([x,y],i)=>{const L={x,y,on:0};w.lights.push(L);for(let k=0;k<8;k++){const g=k/8*TAU;bed(x+Math.cos(g)*34,y+Math.sin(g)*32,i%3,1.4,{light:L})}for(let k=0;k<15;k++){const g=k/15*TAU;bed(x+Math.cos(g)*70,y+Math.sin(g)*66,(i+1)%3,1.2,{light:L})}});rock(320,790,26);rock(590,560,28);rock(330,540,24);w.horn={x:90,y:1130}}
 if(a===8){w.W=900;w.H=1300;w.cx=450;w.cy=560;w.bell={x:450,y:1180};[[95,15],[165,26],[240,38],[320,50],[400,60]].forEach(([r,n],k)=>{for(let i=0;i<n;i++){const g=i/n*TAU;bed(450+Math.cos(g)*r,560+Math.sin(g)*r*1.12,(k+(i/n*6|0))%3,1.3)}});rock(450,560,30);rock(70,150,30);rock(830,150,30);rock(80,990,26);rock(820,990,26);[[230,330],[670,330],[230,790],[670,790],[450,240],[450,860]].forEach(([x,y])=>{w.vents.push({x,y,t:-1});w.lights.push({x,y,on:0})});w.horn={x:90,y:1140}}
 w.p={x:w.bell.x,y:w.bell.y-(a?70:96),vx:0,vy:0,inv:0,stun:0,face:1};
 w.fish=[];w.trail=[];w.toks=[];w.foes=[];w.shots=[];w.drops=[];w.booms=[];w.rings=[];w.stars=[];w.echo=[];w.near=[];w.nearT=0;w.foeT=a?14:75;w.evT=a?55:80;w.ev=null;w.boss=null;w.beam=0;w.front=-200;w.horn2=0;w.lightT=0;w.ventT=2;w.hornT=0;
 return w}
function drift(w){for(const f of w.rafts){const g=f.ph+w.t*.13;f.x=400+Math.cos(g)*262;f.y=470+Math.sin(g)*340}for(const b of w.beds)if(b.raft){b.x=b.raft.x+b.ox;b.y=b.raft.y+b.oy}}
function setFish(s){const w=s.w,m=s.m,n=m.shoal,tm=m.team;w.fish.length=Math.min(w.fish.length,n);while(w.fish.length<n){const g=R()*TAU;w.fish.push({x:w.p.x+Math.cos(g)*40,y:w.p.y+Math.sin(g)*30,vx:0,vy:0,k:0,b:null,st:0,t:R(),o:R()*TAU,i:w.fish.length})}w.fish.forEach((f,i)=>f.k=i%tm.length);s.ch=tm.map((_,i)=>s.ch&&s.ch[i]||0)}
const refresh=s=>{s.S=stats(s.m,s.boon);setFish(s)};
function enter(s,a){if(s.w)bank(s);s.m.area=a;s.w=build(a);s.combo=0;s.comboT=0;s.fx={rush:0,frenzy:0,focus:0,shield:0};s.ch=null;s.pulse=4;refresh(s);acceptAll(s);s.ev.push(['enter',a])}
function fresh(meta){const s={m:meta||freshMeta(),bag:0,bagU:0,combo:0,comboT:0,boon:{},boonT:0,ev:[],src:{fish:0,sweep:0,net:0,tok:0,other:0},offer:null,lost:0};enter(s,s.m.area);unstow(s);return s}

/* ---------- gathering ---------- */
const mult=s=>1+s.S.step*Math.min(s.combo,T.comboMax);
const cnt=(s,k,n=1)=>{s.m.cnt[k]=(s.m.cnt[k]||0)+n};
function peak(s,k,v){for(const g in s.m.act){const a=s.m.act[g];if(a.k===k&&v>a.peak)a.peak=v}}
function put(s,v,src){const room=s.S.cap-s.bag,got=Math.min(v,room);if(got<=0){if(!s.fullT||s.fullT<=0){s.fullT=3;s.ev.push(['full'])}return 0}s.bag+=got;s.src[src==='crack'?'sweep':src]+=got;return got}
function take(s,b,frac,src,mul=1){
 if(b.shut||b.g<.06)return 0;const net=src==='net';let k=1;if((src==='fish'||src==='sweep')&&b.g<T.floor)return 0;
 if(b.ice){if(!net&&src!=='crack')return 0;b.ice=false;k=net?1.4:.6;s.ev.push(['crack',b.x,b.y])}
 if(s.bag>=s.S.cap){put(s,0,src);return 0}
 const w=s.w,g=Math.min(b.g,frac),ripe=b.g>.96,dim=b.light&&w.a===7&&b.light.on<=0?.35:1;
 const v=g*b.z*T.unit*AREAS[w.a].v*s.S.col[b.c]*(ripe?s.S.ripe:1)*(b.hot>0?T.hot:1)*mult(s)*k*mul*dim*(s.S.p.swift&&s.fast?1+s.S.p.swift:1);
 b.g-=g;b.b=1;const got=put(s,v,src);s.bagU+=g*mult(s)*(b.hot>0?1.5:1)*(got/(v||1));cnt(s,'c'+b.c,g);cnt(s,'blooms',g);if(b.hot>0)cnt(s,'hot',g);
 return got}
function around(s,x,y,r,frac,src){let v=0,n=0;for(const b of s.w.beds)if(hyp(b.x-x,b.y-y)<r){const q=take(s,b,frac,src);if(q){v+=q;n++}}return[v,n]}
function bump(s,n){const near=s.comboT>0&&s.comboT<.7&&s.combo>=5,o=s.combo;s.combo+=n;s.comboT=s.S.comboT;if(near)s.ev.push(['saved']);if(s.combo>s.m.best.combo)s.m.best.combo=s.combo;peak(s,'combo',s.combo);
 if(s.S.p.lode&&(s.combo/5|0)>(o/5|0)){const[v]=around(s,s.w.p.x,s.w.p.y,140*(1+(s.S.p.lode-1)*.5),.7,'tok');s.ev.push(['lode',s.w.p.x,s.w.p.y,v])}
 if((s.combo/5|0)>(o/5|0))s.ev.push(['combo',s.combo])}
const PLAIN=['haul','haul','glint','glint','rush','bloom'];
function token(s,k,x,y,life,pw=1){const w=s.w;if(w.toks.length>26)return;if(k==='haul'||k==='glint'){s.m.pb++;if(R()<T.pearlOdds||s.m.pb>=T.pearlSure){s.m.pb=0;k='pearl';life=11}}w.toks.push({k,pw,x:clamp(x,24,w.W-24),y:clamp(y,30,w.H-24),t:life||T.tokLife,a:0,o:R()*TAU});}
/* a weaker bubble never cuts a stronger one short */
const longer=(s,k,t)=>{s.fx[k]=Math.max(s.fx[k]||0,t)};
function useTok(s,k,x,y,pw=1){const wide=1+(pw-1)*.5;const w=s.w,A=AREAS[w.a].v;let v=0;
 if(k==='haul')[v]=around(s,x,y,92*wide,Math.min(1,.55*wide),'tok');
 if(k==='glint')v=put(s,pw*3.2*T.unit*A*mult(s)*s.S.col[0],'tok'),s.bagU+=1.5*pw;
 if(k==='pearl'){s.m.pearls++;cnt(s,'pearlB')}if(k==='rush')longer(s,'rush',6*pw);if(k==='frenzy')longer(s,'frenzy',7*pw);if(k==='focus'){s.fx.focus=Math.min(3,s.fx.focus+1);s.fx.focusP=s.fx.focus>1?Math.max(s.fx.focusP||1,pw):pw}if(k==='shield')longer(s,'shield',14*pw);
 if(k==='bloom')for(const b of w.beds)if(hyp(b.x-x,b.y-y)<135*wide){b.g=1;b.b=1}
 if(k==='storm'){let n=0;for(const f of w.foes)if(hyp(f.x-x,f.y-y)<260&&n<4){f.hp-=(14+s.m.shoal)*pw;f.hit=1;n++;s.ev.push(['zap',x,y,f.x,f.y])}if(w.boss&&hyp(w.boss.x-x,w.boss.y-y)<300){hitBoss(s,(6+s.m.shoal*.6)*pw);s.ev.push(['zap',x,y,w.boss.x,w.boss.y])}
  const L=w.beds.filter(b=>b.g>.8&&!b.shut&&!b.ice&&hyp(b.x-x,b.y-y)<240);for(let i=0;i<Math.round(9*pw)&&L.length;i++){const b=L.splice(R()*L.length|0,1)[0];v+=take(s,b,1,'tok');s.ev.push(['zap',x,y,b.x,b.y])}}
 return v}
function pop(s,o){const w=s.w;o.t=-1;cnt(s,'toks');const up=o.k==='chorus'?Math.round(3+4*((o.pw||1)-1)):1;bump(s,up);let v=useTok(s,o.k,o.x,o.y,o.pw);if(R()<s.S.p.twice){v+=useTok(s,o.k,o.x,o.y,o.pw);s.ev.push(['twice',o.x,o.y])}
 if(R()<s.S.p.juggle){const g=R()*TAU;token(s,pick(['haul','glint','haul']),w.p.x+Math.cos(g)*90,w.p.y+Math.sin(g)*90,5)}
 s.ev.push(['tok',o.k,o.x,o.y,v,s.combo,up,o.pw||1])}

/* ---------- loops ---------- */
function inside(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
const areaOf=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j].x*P[i].y-P[i].x*P[j].y;return Math.abs(a/2)};
function cross(a,b,c,d){const o=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function trail(s){const w=s.w,p=w.p,L=w.trail,l=L[L.length-1];while(L.length&&w.t-L[0].t>s.S.trail)L.shift();
 if(l&&hyp(p.x-l.x,p.y-l.y)<11)return;const q={x:p.x,y:p.y,t:w.t,u:0};L.push(q);const n=L.length;if(n<9)return;
 for(let i=0;i<n-8;i++){const e=L[i],hit=cross(L[n-2],q,e,L[i+1])||hyp(q.x-e.x,q.y-e.y)<13;if(hit){const P=L.slice(i);if(areaOf(P)<T.netMin)continue;close(s,P);L.length=0;L.push(q);return}}}
function close(s,P){const w=s.w;let n=0,v=0,x=0,y=0,E=0;for(const q of P){x+=q.x;y+=q.y}x/=P.length;y/=P.length;const L=w.beds.filter(b=>inside(P,b.x,b.y));for(const b of L)if(b.g>.2&&!b.shut)n++;
 const foc=s.fx.focus>0?1+(s.fx.focusP||1):1;if(foc>1&&n>3)s.fx.focus--;const mul=s.S.netMul*T.netBase*(1+Math.min(n,T.netCap)*T.netEach)*(n>3?foc:1);
 for(const b of L)v+=take(s,b,1,'net',mul);
 for(const o of w.toks)if(o.t>0&&inside(P,o.x,o.y)){pop(s,o);E++}
 for(const d of w.drops)if(inside(P,d.x,d.y)){put(s,d.v,'other');d.t=-1}
 const D=12+s.m.shoal*1.3;for(const f of w.foes)if(inside(P,f.x,f.y)){f.hp-=D*s.S.bite;f.hit=1;f.stun=1.2;E++;s.ev.push(['hit',f.x,f.y,D*s.S.bite])}
 if(w.boss){const b=w.boss;if(b.fake)for(const k of b.fake)if(k.on&&inside(P,k.x,k.y)){k.on=false;s.ev.push(['fake',k.x,k.y])}
  if(!b.gone&&(inside(P,b.x,b.y))){const d=D*1.6*(1+(s.S.bite-1)*.5)*(b.st==='rest'?2.5:1)*foc;hitBoss(s,d);b.hit=1;E++;if(foc>1&&n<=3)s.fx.focus--;s.ev.push(['bosshit',b.x,b.y,d,b.st==='rest'])}}
 if(w.ev&&w.ev.k==='gild'&&inside(P,w.ev.x,w.ev.y))catchGild(s);
 if(n>=6)bump(s,n>=24?3:n>=14?2:1);if(n>=9){const id=pick(s.m.team),k=SP[SPI[id]].tok;token(s,k||pick(PLAIN),x+rr(-30,30),y+rr(-30,30),0,k?power(s.m,id):1)}cnt(s,'nets');peak(s,'netN',n);if(n>s.m.best.net)s.m.best.net=n;
 if(s.S.p.echo&&v>0)w.echo.push({t:.8,v:v*s.S.p.echo,x,y,P});
 if(s.S.p.whisk&&n>=15)for(let i=0;i<Math.floor(s.S.p.whisk+R());i++){const g=R()*TAU;token(s,pick(['haul','glint','chorus','rush']),p2(w).x+Math.cos(g)*95,p2(w).y+Math.sin(g)*95)}
 if(s.m.net>=7&&n>3)v+=around(s,w.p.x,w.p.y,100,.6,'net')[0];
 if(n>=5)keepsake(s,n,x,y);
 s.ev.push(['net',P,n,v,x,y,E])}
const p2=w=>w.p;
function keepsake(s,n,x,y){const m=s.m,a=s.w.a,L=[a*2,a*2+1].filter(i=>!m.keep[i]);if(!L.length)return;m.kp+=n;if(R()<1-Math.pow(1-T.keepOdds,n)||m.kp>=T.keepSure){m.kp=0;const i=pick(L);m.keep[i]=1;refresh(s);s.ev.push(['keep',i,x,y])}}

/* ---------- trouble ---------- */
function hurt(s,x,y){const w=s.w,p=w.p;if(p.inv>0)return;const a=Math.atan2(p.y-y,p.x-x);p.inv=1.4;p.vx=Math.cos(a)*270;p.vy=Math.sin(a)*270;p.stun=.28;
 if(s.fx.shield>0){s.fx.shield=0;s.ev.push(['block',p.x,p.y]);return}
 cnt(s,'hurt');const v=s.bag*T.spill;if(v>1){s.bag-=v;for(let i=0;i<6;i++){const g=i/6*TAU+R();w.drops.push({x:clamp(p.x+Math.cos(g)*rr(50,85),20,w.W-20),y:clamp(p.y+Math.sin(g)*rr(50,85),20,w.H-20),v:v/6,t:8,a:.4})}}
 s.combo=s.combo>>1;if(has(s.m,'wind'))longer(s,'rush',4);s.ev.push(['hurt',p.x,p.y,v]);
 if(w.boss){w.boss.hearts--;if(w.boss.hearts<=0)endBoss(s,false)}}
function foeStep(s,dt){const w=s.w,p=w.p;
 w.foeT-=dt;if(w.foeT<=0&&!w.boss){w.foeT=rr(13,21);if(w.foes.length<2+(w.a>4)){const k=pick(AREAS[w.a].foes),F=FOES[k];let x,y,n=0;do{x=rr(60,w.W-60);y=rr(80,w.H-230)}while(n++<20&&hyp(x-p.x,y-p.y)<230);const hp=F.hp*(1+w.a*.55);w.foes.push({k,x,y,vx:0,vy:0,hp,max:hp,t:rr(1,2),st:0,r:F.r,stun:0,hit:0,a:R()*TAU,age:0});s.m.foe[k]=s.m.foe[k]||0}}
 let near=null,nd=140;
 for(const f of w.foes){f.age+=dt;f.hit=Math.max(0,f.hit-dt*4);f.stun-=dt;const dx=p.x-f.x,dy=p.y-f.y,d=hyp(dx,dy)||1;if(d<nd){nd=d;near=f}
  if(f.stun<=0){f.t-=dt;
   if(f.k==='crab'){if(f.t<=0){f.t=rr(1.4,2.6);f.vx=pick([-1,1])*rr(40,70);f.vy=rr(-14,14)}}
   if(f.k==='snail'){let b=f.tg;if(!b||b.g<.1||f.t<=0){f.tg=b=pick(w.beds);f.t=9;if(hyp(b.x-f.x,b.y-f.y)>200)f.t=0}const q=hyp(b.x-f.x,b.y-f.y)||1;f.vx=q>8?(b.x-f.x)/q*26:0;f.vy=q>8?(b.y-f.y)/q*26:0;if(q<14)for(const c of w.beds)if(hyp(c.x-f.x,c.y-f.y)<34)c.g=Math.max(0,c.g-dt*.5)}
   if(f.k==='jelly'){const v=34+w.a*2;f.vx+=((d<320?dx/d*v:0)-f.vx)*dt*1.2;f.vy+=((d<320?dy/d*v:0)+Math.sin(w.t*2+f.a)*9-f.vy)*dt*1.2}
   if(f.k==='urchin'){f.vx=f.vy=0;if(f.t<=0&&d<270){f.t=2.8;const g=Math.atan2(dy,dx);for(const o of w.a>6?[-.3,0,.3]:[0])w.shots.push({x:f.x,y:f.y,vx:Math.cos(g+o)*135,vy:Math.sin(g+o)*135,r:8,t:3});s.ev.push(['spit',f.x,f.y])}}
   if(f.k==='dart'||f.k==='angler'){const reach=f.k==='dart'?230:125;if(f.st===0){f.vx*=.94;f.vy*=.94;if(d<reach&&f.t<=0){f.st=1;f.t=.75;f.g=Math.atan2(dy,dx);s.ev.push(['tell',f.x,f.y])}}else if(f.st===1){if(f.t>.25)f.g=Math.atan2(dy,dx);if(f.t<=0){f.st=2;f.t=.6;f.vx=Math.cos(f.g)*400;f.vy=Math.sin(f.g)*400}}else if(f.t<=0){f.st=0;f.t=2.2}}
  }else{f.vx*=.9;f.vy*=.9}
  f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.x<24||f.x>w.W-24)f.vx*=-1;f.x=clamp(f.x,24,w.W-24);f.y=clamp(f.y,40,w.H-40);if(hyp(f.x-w.bell.x,f.y-w.bell.y)<110){f.x+=(f.x-w.bell.x)*dt;f.y+=(f.y-w.bell.y)*dt-60*dt}
  if(f.k!=='snail'&&f.stun<=0&&d<f.r+11&&f.age>1)hurt(s,f.x,f.y);
  if(f.hp<=0&&!f.dead){f.dead=true;cnt(s,'foes');s.m.foe[f.k]=(s.m.foe[f.k]||0)+1;bump(s,1);for(let i=0;i<3;i++)token(s,'glint',f.x+rr(-45,45),f.y+rr(-40,40));s.ev.push(['foe',f.x,f.y,f.k])}}
 w.foes=w.foes.filter(f=>!f.dead);w.prey=near;if(near)near.hp-=s.m.shoal*.42*s.S.bite*dt;
 for(const o of w.shots){o.t-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(hyp(o.x-p.x,o.y-p.y)<o.r+9){hurt(s,o.x,o.y);o.t=0}}w.shots=w.shots.filter(o=>o.t>0);
 for(const o of w.booms){o.t-=dt;if(o.t<=0){if(hyp(o.x-p.x,o.y-p.y)<o.r)hurt(s,o.x,o.y);if(o.heat)for(const b of w.beds)if(hyp(b.x-o.x,b.y-o.y)<112){b.g=1;b.hot=Math.max(b.hot,6.5);b.b=1}s.ev.push(['boom',o.x,o.y,o.r])}}w.booms=w.booms.filter(o=>o.t>0);
 for(const o of w.rings){const r0=o.r;o.r+=o.v*dt;const d=hyp(p.x-o.x,p.y-o.y);if(d>r0-9&&d<o.r+9){let g=Math.atan2(p.y-o.y,p.x-o.x)-o.g;g=Math.abs(Math.atan2(Math.sin(g),Math.cos(g)));if(g>o.w)hurt(s,o.x,o.y)}}w.rings=w.rings.filter(o=>o.r<420);
 for(const o of w.drops){o.t-=dt;o.a-=dt;const d=hyp(o.x-p.x,o.y-p.y);if(o.a<=0&&d<s.S.magnet+6){s.bag=Math.min(s.S.cap,s.bag+o.v);o.t=0;s.ev.push(['drop',o.x,o.y])}}w.drops=w.drops.filter(o=>o.t>0)}
/* bosses */
const bossReady=s=>{const w=s.w;return !!(BOSS[w.a]&&w.horn)};
function bossHp(m,a){return BOSS[a].hp*Math.pow(.86,Math.min(12,m.tries[a]||0))*(m.beat[a]?1.35:1)*(1+.2*(m.tide-1))}
function startBoss(s){const w=s.w,B=BOSS[w.a];if(!B||w.boss)return;if(w.a===8&&!s.m.full[8]){w.hornT=5;s.ev.push(['asleep']);return}const hp=bossHp(s.m,w.a),HP=s.S.hearts+Math.min(6,(s.m.tries[w.a]||0)>>1);/* each lost try: less health for it, more hearts for you */w.foes=[];w.ev=null;w.shots=[];w.boss={a:w.a,x:clamp(w.p.x+(w.p.x<w.W/2?190:-190),90,w.W-90),y:clamp(w.p.y-260,120,w.H-260),vx:0,vy:0,hp,max:hp,st:'idle',t:2,n:0,time:B.time,hearts:HP,hearts0:HP,r:B.r,hit:0,g:0,seg:[],fake:null,gone:false,fast:1};if(w.a===5)for(let i=0;i<11;i++)w.boss.seg.push({x:w.boss.x,y:w.boss.y-i*17});s.ev.push(['boss',w.a])}
function hitBoss(s,d){const b=s.w.boss;if(!b||b.gone)return;b.hp-=d;if(b.hp<=0)endBoss(s,true)}
function endBoss(s,win){const w=s.w,b=w.boss,m=s.m;if(!b||b.over)return;b.over=true;w.boss=null;w.shots=[];w.rings=[];w.booms=[];w.hornT=6;let first=false;
 if(win){first=!m.beat[b.a];m.beat[b.a]=(m.beat[b.a]||0)+1;m.calm[b.a]=(m.calm[b.a]||0)+1;m.tries[b.a]=0;const e=first?2:1;m.eggs+=e;m.pearls+=first?4:2;for(let i=0;i<8;i++){const g=i/8*TAU;token(s,pick(['glint','haul','chorus']),b.x+Math.cos(g)*70,b.y+Math.sin(g)*60,12)}if(b.a===8&&first){m.won=true;m.fin=1;/* stays until the ending has been shown */s.ev.push(['finale'])}}
 else{m.tries[b.a]=(m.tries[b.a]||0)+1;s.lost++;w.p.x=w.bell.x;w.p.y=w.bell.y-70;w.p.vx=w.p.vy=0;w.p.inv=2;w.trail.length=0}
 s.ev.push(['bossend',b.a,win,first,b.x,b.y])}
function bossStep(s,dt){const w=s.w,b=w.boss,p=w.p,B=BOSS[b.a];b.t-=dt;b.time-=dt;b.hit=Math.max(0,b.hit-dt*3);if(b.time<=0){endBoss(s,false);return}
 const dx=p.x-b.x,dy=p.y-b.y,d=hyp(dx,dy)||1,low=1-b.hp/b.max,quick=1/(1+low*.35+(b.a===8?.1:0));
 const drift=(v,want)=>{const q=d>want+20?1:d<want-20?-1:0;b.vx+=(dx/d*v*q-b.vx)*dt*3;b.vy+=(dy/d*v*q-b.vy)*dt*3};
 if(!b.gone&&d<175)hitBoss(s,s.m.shoal*.16*s.S.bite*dt);if(w.boss!==b)return;
 if(b.st==='idle'){drift(75,120);if(b.t<=0){b.k=B.at[b.n++%B.at.length];b.st='tell';b.t=.95*quick;b.c=0;b.g=Math.atan2(dy,dx);if(b.k==='lights'){b.gone=true;b.t=.5}if(b.k==='eel')b.t=.7;s.ev.push(['tell',b.x,b.y])}}
 else if(b.st==='tell'){b.vx*=.9;b.vy*=.9;if(b.k==='charge'&&b.t>.3)b.g=Math.atan2(dy,dx);
  if(b.t<=0){b.st='act';b.c=0;b.t=0;if(b.k==='charge'){b.t=.85;b.vx=Math.cos(b.g)*430;b.vy=Math.sin(b.g)*430}if(b.k==='eel'){b.t=4.2;b.g=Math.atan2(b.y-p.y,b.x-p.x)}if(b.k==='hop'){b.t=.75;b.vx=clamp(dx/.75,-420,420);b.vy=clamp(dy/.75,-420,420)}
   if(b.k==='lights'){const g=R()*TAU,q=[0,1,2].map(i=>({x:clamp(p.x+Math.cos(g+i*2.1)*150,70,w.W-70),y:clamp(p.y+Math.sin(g+i*2.1)*150,90,w.H-190),on:true}));const me=q.splice(R()*3|0,1)[0];b.x=me.x;b.y=me.y;b.vx=b.vy=0;b.fake=q;b.gone=false;b.t=6.5}}}
 else if(b.st==='act'){
  if(b.k==='charge'||b.k==='hop'){if(d<b.r+10)hurt(s,b.x,b.y);if(b.x<b.r+6||b.x>w.W-b.r-6||b.y<b.r+20||b.y>w.H-b.r-120)b.t=Math.min(b.t,0);if(b.t<=0){if(b.k==='hop')w.rings.push({x:b.x,y:b.y,r:20,v:125,g:R()*TAU,w:.95});b.st='rest';b.t=2.7;s.ev.push(['daze',b.x,b.y])}}
  else if(b.k==='spit'){b.vx*=.9;b.vy*=.9;if(b.t<=0){b.t=.55*quick;const n=b.a>4?5:3,g=Math.atan2(dy,dx);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.36;w.shots.push({x:b.x,y:b.y,vx:Math.cos(g+o)*140,vy:Math.sin(g+o)*140,r:9,t:3})}s.ev.push(['spit',b.x,b.y]);if(++b.c>=3){b.st='rest';b.t=2.4}}}
  else if(b.k==='rings'){b.vx*=.9;b.vy*=.9;if(b.t<=0){b.t=1.25*quick;w.rings.push({x:b.x,y:b.y,r:18,v:118,g:Math.atan2(dy,dx)+rr(-1.3,1.3),w:.8});s.ev.push(['ring',b.x,b.y]);if(++b.c>=3){b.st='rest';b.t=3}}}
  else if(b.k==='vents'){b.vx*=.9;b.vy*=.9;if(b.t<=0){b.t=.6*quick;w.booms.push({x:p.x+p.vx*.35,y:p.y+p.vy*.35,r:56,t:1.05,T:1.05});w.booms.push({x:p.x+rr(-130,130),y:p.y+rr(-130,130),r:56,t:1.15,T:1.15});if(++b.c>=5){b.st='rest';b.t=2.6}}}
  else if(b.k==='eel'){b.g+=dt*1.25;const rad=150+22*b.t-14*Math.sin(w.t*1.6),X=p.x+Math.cos(b.g)*rad,Y=p.y+Math.sin(b.g)*rad;b.vx+=(clamp((X-b.x)*3,-230,230)-b.vx)*dt*4;b.vy+=(clamp((Y-b.y)*3,-230,230)-b.vy)*dt*4;if(b.t<=0){b.st='rest';b.t=3}}
  else if(b.k==='lights'){b.blink=(b.t*1.2%1)<.35;for(const k of b.fake)if(k.on&&hyp(k.x-p.x,k.y-p.y)<34){k.on=false;hurt(s,k.x,k.y)}if(b.t<=0||b.hit>.5){b.fake=null;b.st='rest';b.t=b.hit>.5?2.6:1.4;b.blink=false}}
 }else{b.vx*=.92;b.vy*=.92;if(b.t<=0){b.st='idle';b.t=rr(.8,1.5)*quick}}
 b.x=clamp(b.x+b.vx*dt,b.r,w.W-b.r);b.y=clamp(b.y+b.vy*dt,b.r+14,w.H-150);
 if(b.seg.length){let q=b;for(const e of b.seg){const ex=e.x-q.x,ey=e.y-q.y,l=hyp(ex,ey)||1,m=q===b?24:17;e.x=q.x+ex/l*m;e.y=q.y+ey/l*m;q=e;if(b.st==='act'&&b.k==='eel'&&hyp(e.x-p.x,e.y-p.y)<21)hurt(s,e.x,e.y)}}}

/* ---------- surprises ---------- */
function startEvent(s,k){const w=s.w,p=w.p;const e={k,t:18};if(k==='whale'){e.up=R()<.5;e.t=(w.H+500)/95;e.x=w.W*(.35+R()*.3);e.y=e.up?w.H+230:-230;e.d=1.2}if(k==='star'){e.t=20;e.n=12;e.d=.6}if(k==='gild'){e.t=24;e.x=clamp(p.x+pick([-1,1])*170,60,w.W-60);e.y=clamp(p.y-170,80,w.H-200);e.vx=0;e.vy=0;e.d=0}if(k==='tide'){e.t=15}if(k==='bottle'){e.t=28;e.x=clamp(p.x+rr(-150,150),60,w.W-60);e.y=clamp(p.y-200,80,w.H-220)}
 w.ev=e;s.m.evs[k]=(s.m.evs[k]||0)+1;s.ev.push(['event',k])}
function catchGild(s){const e=s.w.ev;if(!e||e.done)return;e.done=true;s.m.pearls++;cnt(s,'gild');s.m.eggP+=eggNeed(s.m)*.3;eggs(s);bump(s,3);for(let i=0;i<4;i++)token(s,'glint',e.x+rr(-60,60),e.y+rr(-60,60));s.ev.push(['gild',e.x,e.y]);s.w.ev=null}
function eventStep(s,dt){const w=s.w,p=w.p;if(!w.ev){if(w.boss)return;w.evT-=dt*(has(s.m,'whis')?1.4:1);if(w.evT<=0){w.evT=rr(70,115);const L=['whale','star','gild','tide','bottle'],f=Object.keys(s.m.evs).length;startEvent(s,!f?'whale':f===1?'gild':pick(L))}return}
 const e=w.ev;e.t-=dt;if(e.t<=0){w.ev=null;return}
 if(e.k==='whale'){e.y+=(e.up?-1:1)*95*dt;e.x+=Math.sin(w.t*.5)*14*dt;e.d-=dt;if(e.d<=0&&e.y>40&&e.y<w.H-60){e.d=.62;token(s,pick(['glint','glint','haul','haul','rush','bloom','chorus']),e.x+rr(-85,85),e.y+(e.up?90:-90),7)}}
 if(e.k==='star'){e.d-=dt;if(e.d<=0&&e.n>0){e.n--;e.d=1.35;w.stars.push({x:clamp(p.x+rr(-150,150),30,w.W-30),y:clamp(p.y+rr(-160,130),40,w.H-40),t:4.6,f:1.3})}}
 if(e.k==='tide'){for(const b of w.beds){b.hot=Math.max(b.hot,.3);b.g=Math.min(1,b.g+dt*.16)}}
 if(e.k==='gild'){const dx=e.x-p.x,dy=e.y-p.y,d=hyp(dx,dy)||1;e.d-=dt;if(e.d<=0){e.d=rr(.5,1.1);const g=(d<150?Math.atan2(dy,dx)+rr(-.9,.9):R()*TAU),v=d<150?195:90;e.tx=Math.cos(g)*v;e.ty=Math.sin(g)*v}e.vx+=(e.tx-e.vx)*dt*4;e.vy+=(e.ty-e.vy)*dt*4;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.x<50||e.x>w.W-50)e.tx=e.x<50?150:-150;if(e.y<60||e.y>w.H-190)e.ty=e.y<60?150:-150;e.x=clamp(e.x,30,w.W-30);e.y=clamp(e.y,40,w.H-160);if(d<26)catchGild(s)}
 if(e.k==='bottle'&&hyp(e.x-p.x,e.y-p.y)<34){s.offer=gifts();w.ev=null;s.ev.push(['bottle'])}}
function gifts(){const L=BOONS.slice(),o=[];while(o.length<3)o.push(L.splice(R()*L.length|0,1)[0]);return o}
function choose(s,i){const o=s.offer&&s.offer[i];s.offer=null;if(!o)return;s.boon={[o[0]]:1};s.boonN=o[1];s.boonT=100;refresh(s)}

/* ---------- eggs, shop, requests ---------- */
function eggs(s){const m=s.m;while(m.eggP>=eggNeed(m)){m.eggP-=eggNeed(m);m.eggN++;m.eggs++;s.ev.push(['egg'])}}
const rankNeed=r=>r,/* extra copies needed to go from rank r to r+1 */
 maxed=(m,id)=>m.sp[id]&&m.sp[id].r>=5;
/* deeper waters hide rarer eggs; odds that are not open yet go to Common */
const DEEP=[0,0,2,4,6];
function odds(m){const o=ODDS.slice();for(let i=2;i<5;i++)if(m.tide===1&&m.open-1<DEEP[i]){o[0]+=o[i];o[i]=0}return o}
function hatch(s,force){const m=s.m;if(m.eggs<1&&!force)return null;if(!force)m.eggs--;m.hat=(m.hat||0)+1;let id;const first=['dab','tid','cru','tet'];
 if(m.hat<=first.length&&m.tide===1&&!m.sp[first[m.hat-1]])id=first[m.hat-1];
 else{const O=odds(m);let r=0,x=R()*100;while(x>=O[r]&&r<4){x-=O[r];r++}m.pityR++;m.pityE++;if(m.pityE>=16&&r<3&&O[3])r=O[4]&&R()<.15?4:3;else if(m.pityR>=5&&r<2&&O[2])r=2;
  let L;for(let k=0;k<5;k++){L=SP.filter(q=>q.r===r&&!maxed(m,q.id));if(L.length)break;do r=(r+4)%5;while(!O[r])}if(!L.length)L=SP.filter(q=>q.r===r);
  const N=L.filter(q=>!m.sp[q.id]);id=(N.length&&R()<.4?pick(N):pick(L)).id;if(r>=2)m.pityR=0;if(r>=3)m.pityE=0}
 const o=m.sp[id],res={id,isNew:!o,up:false,gild:false};
 if(!o){m.sp[id]={r:1,n:0};if(m.team.length<m.slots)m.team.push(id)}else if(o.r<5){o.n++;if(o.n>=rankNeed(o.r)){o.n=0;o.r++;res.up=true}}else{m.pearls++;res.pearl=true}
 if(m.tide>1&&!m.sp[id].g){m.pityG=(m.pityG||0)+1;if(R()<.12||m.pityG>=8){m.pityG=0;m.sp[id].g=1;res.gild=true}}
 refresh(s);return res}
const PRICE={fish:m=>m.shoal<T.fishMax?fishCost(m.shoal-T.fish0):null,slot:m=>m.slots<6?SLOTC[m.slots]:null,net:m=>m.net<7?NETS[m.net+1][2]:null,bag:m=>m.bag<13?BAGC[m.bag+1]:null,fins:m=>m.fins<7?FINC[m.fins+1]:null,rib:m=>m.rib<6?RIBC[m.rib+1]:null,area:m=>m.open<AREAS.length?AREAS[m.open].cost:null};
const dim=m=>m.full[m.open-1]?null:m.open-1;/* the water that must shine again first */
const gate=m=>{const a=m.open-1;return BOSS[a]&&!m.beat[a]&&a<8?a:null};/* the boss that must be calmed before the next water opens */
function buy(s,k){const m=s.m,c=PRICE[k]?PRICE[k](m):null;if(c===null||m.glow<c||(k==='area'&&(gate(m)!==null||dim(m)!==null)))return false;m.glow-=c;if(k==='fish')m.shoal++;if(k==='slot'){m.slots++;const f=Object.keys(m.sp).find(i=>!m.team.includes(i));if(f)m.team.push(f)}if(k==='net')m.net++;if(k==='bag')m.bag++;if(k==='fins')m.fins++;if(k==='rib')m.rib++;if(k==='area')m.open++;refresh(s);checkQ(s);return true}
function charm(s,i){const c=CHARMS[i];if(!c||s.m.pearls<c[2]||has(s.m,c[0]))return false;s.m.pearls-=c[2];s.m.charm[c[0]]=1;refresh(s);return true}
/* pearls can also raise a fish you choose by one rank */
function treat(s,id){const m=s.m,o=m.sp[id];if(!o||o.r>=5||m.pearls<T.treat)return false;m.pearls-=T.treat;o.r++;o.n=0;refresh(s);checkQ(s);return true}
const qOf=(m,g)=>{const G=GIVERS.find(q=>q.id===g);return G&&G.q[m.q[g]||0]};
function qValue(m,k){return k==='shoal'?m.shoal:k==='area'?m.open-1:k==='boss'?bossN(m):k==='species'?own(m):k==='keeps'?keepN(m):k==='rank'?Math.max(...Object.values(m.sp).map(o=>o.r)):null}
function qProg(m,g){const a=m.act[g];if(!a)return[0,1];const n=g==='note'?m.note.n:qOf(m,g)[1],q=qValue(m,a.k),v=q!==null?q:PEAK[a.k]?a.peak:(m.cnt[a.k]||0)-a.base;return[Math.min(n,v),n]}
function acceptAll(s){const m=s.m;for(const G of GIVERS){if(m.act[G.id]||m.open-1<G.area||(G.after&&(m.q.marla||0)<G.after))continue;const q=qOf(m,G.id);if(q){m.act[G.id]={k:q[0],base:m.cnt[q[0]]||0,peak:0,said:false};s.ev.push(['ask',G.id])}}
 if((m.q.marla||0)>=5&&!m.note){const n=pick(NOTES);m.note={k:n[0],n:Math.round(n[1]*(PEAK[n[0]]?1:1+Math.min(1.5,m.noteN*.1)))};m.act.note={k:n[0],base:m.cnt[n[0]]||0,peak:0,said:true}}}
function checkQ(s){const m=s.m;for(const g in m.act){const a=m.act[g];if(!a.done){const[v,n]=qProg(m,g);if(v>=n){a.done=true;s.ev.push(['qdone',g])}}}}
const qGlow=(m,x)=>Math.round(x*fishCost(clamp(m.shoal-T.fish0,0,40))*.8);
function claim(s,g){const m=s.m,a=m.act[g];if(!a||!a.done)return null;let r;if(g==='note'){r={eggs:0,pearls:m.noteN%3===2?1:0,glow:qGlow(m,.8)};m.eggP+=eggNeed(m)*.35;m.noteN++;m.note=null}else{const q=qOf(m,g);r={eggs:q[3],pearls:q[4],glow:qGlow(m,q[5])};if((m.q[g]||0)%4===2){r.gift=true;s.offer=gifts()}m.q[g]=(m.q[g]||0)+1}
 delete m.act[g];m.eggs+=r.eggs;m.pearls+=r.pearls;m.glow+=r.glow;m.total+=r.glow;eggs(s);acceptAll(s);checkQ(s);return r}
function away(m,sec){const q=clamp(sec,0,T.awayCap);if(q<120||!m.rate)return 0;return Math.round(m.rate*q*T.awayRate)}
/* A new tide: keep the fish, keepsakes, charms and book. Start the waters again. */
function newTide(m){const n=freshMeta();for(const k of['sp','team','charm','keep','calm','pityG','foe','evs','cnt','best','pearls','eggs','eggN','t','pityR','pityE','kp','pb','hat','at'])if(m[k]!==undefined)n[k]=m[k];n.tide=m.tide+1;n.won=false;n.slots=Math.max(3,m.team.length>3?3:m.team.length);n.team=m.team.slice(0,3);n.eggN=Math.min(12,m.eggN);n.tut=9;return n}

/* empty the bag into the water it was filled in */
function bank(s){const w=s.w,m=s.m,S=s.S;if(s.bag<1)return;const f=s.bag/S.cap,b=(f>.88?1+.1+S.p.bank:1),v=Math.round(s.bag*b);m.glow+=v;m.total+=v;cnt(s,'bank');if(f>.88)cnt(s,'full');if(v>m.best.bag)m.best.bag=v;m.lit[w.a]=(m.lit[w.a]||0)+s.bagU;if(m.lit[w.a]>=LIT[w.a]&&!m.full[w.a]){m.full[w.a]=1;m.eggs++;m.pearls++;s.ev.push(['lit',w.a])}m.eggP+=s.bagU*(has(m,'warm')?1.2:1);if(f>.3){const el=Math.max(5,m.t-(s.lastBank||m.t-30));s.lastBank=m.t;m.rate=m.rate?m.rate*.75+v/el*.25:v/el}s.ev.push(['bank',v,f>.88,s.bagU]);s.bag=0;s.bagU=0;eggs(s)}
/* what a reload must bring back: the bag, the place, a running gift and a gift not chosen yet */
function stow(s){const p=s.w.p,b=Object.keys(s.boon)[0];s.m.hold={bag:s.bag,u:s.bagU,x:p.x,y:p.y,t:s.boonT>0?s.boonT:0,b:b||0,o:s.offer?s.offer.map(q=>q[0]):[]}}
function unstow(s){const h=s.m.hold,p=s.w.p;if(!h)return;if(h.b&&h.t>0){s.boon={[h.b]:1};s.boonN=BOONS.find(q=>q[0]===h.b)[1];s.boonT=h.t}if(h.o.length)s.offer=h.o.map(k=>BOONS.find(q=>q[0]===k));p.x=clamp(h.x,16,s.w.W-16);p.y=clamp(h.y,24,s.w.H-20);s.w.fish=[];refresh(s);s.bag=Math.min(h.bag,s.S.cap);s.bagU=h.u}
/* pressed against a boulder: slip round it, keeping to one side, and turn back only at the edge of the water */
function glide(w,p,nx,ny,want){const t=p.vx*-ny+p.vy*nx;if(!(p.sideT>0))p.side=t<0?-1:1;p.sideT=.3;const g=()=>[-ny*p.side,nx*p.side];let[a,b]=g();if((p.x<18&&a<0)||(p.x>w.W-18&&a>0)||(p.y<26&&b<0)||(p.y>w.H-22&&b>0)){p.side*=-1;[a,b]=g()}const u=clamp(Math.abs(t),want*.7,want);p.vx=a*u;p.vy=b*u}
/* ---------- one step ---------- */
function step(s,ix,iy,dt){
 const w=s.w,m=s.m,p=w.p,S=s.S,A=AREAS[w.a];w.t+=dt;m.t+=dt;if(s.fullT>0)s.fullT-=dt;
 for(const k of['rush','frenzy','shield'])if(s.fx[k]>0)s.fx[k]-=dt;
 if(s.boonT>0){s.boonT-=dt;if(s.boonT<=0){s.boon={};refresh(s);s.ev.push(['boonend'])}}
 /* swim */
 p.inv-=dt;p.stun-=dt;const V=S.speed*(s.fx.rush>0?1.3:1),k=1-Math.exp(-(w.a===6?1.9:T.accel)*dt);if(p.stun<=0){p.vx+=(ix*V-p.vx)*k;p.vy+=(iy*V-p.vy)*k}
 let cx=0,cy=0;if(w.a===4){const dx=p.x-w.cx,dy=p.y-w.cy,d=hyp(dx,dy)||1;if(d<410){const q=62*Math.min(1,d/90)*Math.min(1,(410-d)/60);cx=-dy/d*q;cy=dx/d*q}}
 p.x+=(p.vx+cx)*dt;p.y+=(p.vy+cy)*dt;for(const o of w.rocks){const dx=p.x-o.x,dy=p.y-o.y,d=hyp(dx,dy)||.01,q=o.r+10;if(d<q){const nx=dx/d,ny=dy/d;p.x=o.x+nx*q;p.y=o.y+ny*q;if(o.k!==1&&(ix||iy)&&p.vx*nx+p.vy*ny<0)glide(w,p,nx,ny,V*hyp(ix,iy))}}p.sideT-=dt;p.x=clamp(p.x,16,w.W-16);p.y=clamp(p.y,24,w.H-20);if(Math.abs(p.vx)>12)p.face=p.vx>0?1:-1;
 const sp=hyp(p.vx,p.vy);s.fast=sp>V*.82;s.swam=(s.swam||0)+(ix||iy?sp*dt:0);s.wake=clamp((s.wake||0)+(sp>60?dt*3:-dt*.9),0,1);/* the shoal rests when you do */
 /* blooms: habits of each water */
 const mode=w.a===8?[1,4,5,7][(w.t/32|0)%4]:w.a;if(w.a===8&&mode!==w.mode){w.mode=mode;s.ev.push(['mode',mode])}
 if(w.a===2)drift(w);
 if(mode===1){if(w.a===1){for(const l of w.lanes){l.p+=dt*138;if(l.p>1150)l.p=-120}}else{w.front+=dt*120;if(w.front>w.H+60)w.front=-60}}
 if(mode===3)for(const c of w.clams){const q=((w.t/2.15-c.i)%c.n+c.n)%c.n;c.open=q<2.6?Math.min(1,q*5,(2.6-q)*5):0;if(c.open>.3&&!c.was){c.was=true;c.fresh=1;s.ev.push(['clap',c.x,c.y])}else if(c.open<=0)c.was=false}
 if(mode===4){w.beam=(w.beam+dt*.62)%TAU}
 if(mode===5){w.ventT-=dt;if(w.ventT<=0){w.ventT=2.3;const L=w.vents.filter(v=>v.t<=0);L.sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y));const v=L[Math.min(L.length-1,R()<.75?1+(R()*3|0):R()*L.length|0)];if(v){v.t=9;w.booms.push({x:v.x,y:v.y,r:66,t:1.7,T:1.7,heat:1})}}for(const v of w.vents)v.t-=dt}
 if(w.lights.length){if(mode===7){w.lightT-=dt;if(w.lightT<=0){w.lightT=5;const L=w.lights.filter(l=>l.on<=-3);if(L.length){L.sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y));const l=L[R()<.7?Math.min(L.length-1,R()*4|0):R()*L.length|0];l.on=14;s.ev.push(['light',l.x,l.y]);for(const b of w.beds)if(b.light===l||(!b.light&&hyp(b.x-l.x,b.y-l.y)<100)){b.g=1;b.b=1}}}}for(const l of w.lights)l.on-=dt}
 const gr=dt/T.regrow*A.grow;
 for(const b of w.beds){b.b=b.b>0?b.b-dt*3.5:0;b.hot=b.hot>0?b.hot-dt:0;if(b.fast>0)b.fast-=dt;
  if(b.g<1){b.g+=gr*(b.fast>0?2:1);if(b.g>=1){b.g=1;if(w.a===6)b.ice=true}}
  if(mode===1){const f=w.a===1?w.lanes[Math.round((b.x-100)/150)].p:w.front;if(b.y<f&&b.y>f-14){b.hot=Math.max(b.hot,2.5);b.g=Math.min(1,b.g+.65)}}
  else if(mode===3&&b.clam){b.shut=b.clam.open<.3;if(b.clam.fresh){b.g=Math.min(1,b.g+.7);b.hot=Math.max(b.hot,1.7);b.b=1}}
  else if(mode===4){let g=Math.atan2(b.y-w.cy,b.x-w.cx)-w.beam;g=Math.atan2(Math.sin(g),Math.cos(g));if(g<0&&g>-.07){if(b.hot<=0){b.g=Math.min(1,b.g+.65)}b.hot=Math.max(b.hot,1.5)}}
  else if(mode===7){const l=b.light;if(l?l.on>0:w.lights.some(o=>o.on>0&&hyp(b.x-o.x,b.y-o.y)<100))b.hot=Math.max(b.hot,.2)}}
 for(const c of w.clams)c.fresh=0;
 /* your net */
 let sr=S.sweep*(s.fx.rush>0?1.35:1);if(m.net>=2)sr*=1+.4*clamp(sp/S.speed,0,1);s.sr=sr;
 if(sp>30)for(const b of w.beds){const d=Math.abs(b.x-p.x)<sr+4?hyp(b.x-p.x,b.y-p.y):999;if(d<sr){if(b.q<=0){b.q=.8;if(b.ice){if(s.fast)take(s,b,.6,'crack')}else{const v=take(s,b,T.sweepTake,'sweep');if(v){if(m.net>=6)b.fast=12;s.ev.push(['sweep',b.x,b.y,v,b.c])}}}}if(b.q>0)b.q-=dt}
 else for(const b of w.beds)if(b.q>0)b.q-=dt;
 if(m.net>=3)for(const q of w.trail)if(!q.u&&w.t-q.t>.7){q.u=1;for(const b of w.beds)if(!b.ice&&Math.abs(b.x-q.x)<22&&Math.abs(b.y-q.y)<22)take(s,b,.06,'sweep')}
 if(m.net>=5&&s.wake>0){s.pulse-=dt;if(s.pulse<=0){s.pulse=4;const[v]=around(s,p.x,p.y,sp>30?120:60,.16,'sweep');s.ev.push(['pulse',p.x,p.y,v])}}
 if(sp>40)trail(s);else while(w.trail.length&&w.t-w.trail[0].t>S.trail)w.trail.shift();
 for(const e of w.echo){e.t-=dt;if(e.t<=0){const v=put(s,e.v,'net');s.ev.push(['echo',e.P,v,e.x,e.y])}}w.echo=w.echo.filter(e=>e.t>0);
 /* the shoal */
 w.nearT-=dt;if(w.nearT<=0){w.nearT=.14;const n=w.near;n.length=0;for(const b of w.beds)if(b.g>T.floor+.04&&!b.shut&&!b.ice&&Math.abs(b.x-p.x)<S.reach&&hyp(b.x-p.x,b.y-p.y)<S.reach)n.push(b)}
 const full=s.bag>=S.cap,pt=S.peckT/(T.rest+(1-T.rest)*s.wake)/(s.fx.frenzy>0?1.9:1),FV=T.fishV*(s.fx.frenzy>0?1.4:1),kk=Math.min(1,dt*7);
 for(const f of w.fish){let tx,ty,v=FV;const q=SP[SPI[m.team[f.k]]];
  const hunt=f.i%3===0&&(w.boss&&!w.boss.gone&&hyp(w.boss.x-p.x,w.boss.y-p.y)<175?w.boss:w.prey);
  if(hunt){f.b=null;f.st=0;f.o+=dt*(hunt===w.boss?3.4:7);const hr=hunt===w.boss?hunt.r*1.25+(f.i%4)*7:20;tx=hunt.x+Math.cos(f.o)*hr;ty=hunt.y+Math.sin(f.o)*hr*.85}
  else if(f.b&&(f.b.g<T.floor||f.b.shut||hyp(f.b.x-p.x,f.b.y-p.y)>S.reach*1.25)){f.b=null;f.st=0}
  if(!hunt){if(!f.b&&!full&&s.wake>0&&w.near.length){f.t-=dt;if(f.t<=0){let best=null,bs=1e9;for(let i=0;i<5;i++){const b=w.near[R()*w.near.length|0],d=hyp(b.x-f.x,b.y-f.y)*(b.c===q.c||q.c===3?.6:1)*(b.hot>0?.5:1);if(d<bs){bs=d;best=b}}f.b=best;f.st=0}}
   if(f.b){tx=f.b.x;ty=f.b.y-9;const d=hyp(tx-f.x,ty-f.y);if(f.st===0&&d<14){f.st=1;f.t=pt}if(f.st===1){v=70;f.t-=dt;if(f.t<=0){const b=f.b,got=take(s,b,T.peck,'fish',b.c===q.c||q.c===3?T.fav:1);if(got){s.ev.push(['peck',b.x,b.y,got,b.c]);const n=(s.ch[f.k]+=(s.boon.tok?2:1)*(q.tok?1:.55)),per=m.shoal/m.team.length;if(n>=8+per*1.1){s.ch[f.k]=0;let g=Math.atan2(b.y-p.y,b.x-p.x)+rr(-.7,.7);token(s,q.tok||pick(PLAIN),b.x+Math.cos(g)*rr(25,60),b.y+Math.sin(g)*rr(25,60),0,q.tok?power(m,q.id):1);s.ev.push(['drip',b.x,b.y,f.k])}}f.b=null;f.st=0;f.t=rr(.02,.16)}}}
   else{f.o+=dt*(1.1+(f.i%5)*.14);const r=40+(f.i%6)*12;tx=p.x-p.vx*.08+Math.cos(f.o)*r*1.15;ty=p.y-p.vy*.08-8+Math.sin(f.o)*r*.8;v=Math.max(FV*.85,sp*1.6+50)}}
  const dx=tx-f.x,dy=ty-f.y,d=hyp(dx,dy)||1,u=Math.min(v,d*6);f.vx+=(dx/d*u-f.vx)*kk;f.vy+=(dy/d*u-f.vy)*kk;for(const j of w.fish.length>14?[1,5,7,12]:[1,3]){const o=w.fish[(f.i+j)%w.fish.length],ax=f.x-o.x,ay=f.y-o.y,e=Math.abs(ax)+Math.abs(ay);if(e<27&&e>.1){f.vx+=ax/e*260*dt*3;f.vy+=ay/e*260*dt*3}}f.x+=f.vx*dt;f.y+=f.vy*dt}
 /* bubbles */
 for(const o of w.toks){o.t-=dt;o.a+=dt;const dx=p.x-o.x,dy=p.y-o.y,d=hyp(dx,dy)||1;if(o.a>.3&&d<S.magnet*2.1){const q=(1-d/(S.magnet*2.1))*230*dt;o.x+=dx/d*q;o.y+=dy/d*q}if(o.t>0&&o.a>.22&&d<S.magnet)pop(s,o)}w.toks=w.toks.filter(o=>o.t>0);
 for(const o of w.stars){o.t-=dt;o.f-=dt;if(o.f<=0&&hyp(o.x-p.x,o.y-p.y)<S.magnet+6){o.t=0;cnt(s,'stars');bump(s,1);const v=put(s,9*T.unit*A.v*mult(s),'other');s.bagU+=3;s.ev.push(['star',o.x,o.y,v])}}w.stars=w.stars.filter(o=>o.t>0);
 if(s.combo>0&&!w.boss){s.comboT-=dt;if(s.comboT<=0){if(s.combo>=5)s.ev.push(['lapse',s.combo]);s.combo=0}}
 foeStep(s,dt);if(w.boss)bossStep(s,dt);eventStep(s,dt);
 /* the bell */
 const bd=hyp(p.x-w.bell.x,p.y-w.bell.y);w.home=bd<T.bell;
 if(w.home)bank(s);
 if(w.horn&&!w.boss){w.hornT-=dt;const d=hyp(p.x-w.horn.x,p.y-w.horn.y);if(d<34&&w.hornT<=0){w.hold=(w.hold||0)+dt;if(w.hold>.9){w.hold=0;startBoss(s)}}else w.hold=0}
 s.qT=(s.qT||0)-dt;if(s.qT<=0){s.qT=.25;checkQ(s)}
}
/* Repair anything a damaged or old save could hold. Returns a safe save, or null if there is nothing to use. */
function mend(o){if(!o||typeof o!=='object'||o.v!==1)return null;const m=freshMeta(),num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 for(const k of['glow','total','pearls','eggs','eggP','eggN','pityR','pityE','kp','t','rate','at','noteN','hat','pityG','pb'])m[k]=num(o[k],0,1e15,m[k]||0);
 for(const[k,a,b]of[['shoal',T.fish0,T.fishMax],['slots',2,6],['net',0,7],['bag',0,13],['fins',0,7],['rib',0,6],['open',1,9],['tide',1,99],['tut',0,9],['eggs',0,999]])m[k]=Math.round(num(o[k],a,b,m[k]));m.area=Math.round(num(o.area,0,m.open-1,0));m.won=!!o.won;if(m.won&&o.fin===1)m.fin=1;
 const sp={};for(const id in obj(o.sp))if(SPI[id]!==undefined){const q=obj(o.sp[id]);sp[id]={r:Math.round(num(q.r,1,5,1)),n:Math.round(num(q.n,0,9,0))};if(q.g)sp[id].g=1}if(Object.keys(sp).length)m.sp=sp;
 m.team=(Array.isArray(o.team)?o.team:[]).filter((t,i,a)=>m.sp[t]&&a.indexOf(t)===i).slice(0,m.slots);if(!m.team.length)m.team=[Object.keys(m.sp)[0]];
 for(const c of CHARMS)if(obj(o.charm)[c[0]])m.charm[c[0]]=1;KEEPS.forEach((_,i)=>{if(obj(o.keep)[i])m.keep[i]=1});
 for(const k of['cnt','foe','evs','beat','calm','tries','lit','full'])for(const i in obj(o[k])){const v=num(o[k][i],0,1e15,null);if(v)m[k][i]=v}
 for(const G of GIVERS)m.q[G.id]=Math.round(num(obj(o.q)[G.id],0,G.q.length,0));
 for(const G of GIVERS){const a=obj(o.act)[G.id],q=qOf(m,G.id);if(a&&q&&a.k===q[0])m.act[G.id]={k:q[0],base:num(a.base,0,1e15,m.cnt[q[0]]||0),peak:num(a.peak,0,1e9,0),said:!!a.said,done:!!a.done}}
 const n=obj(o.note),an=obj(obj(o.act).note);if(QT[n.k]&&n.n>0&&isFinite(n.n)){m.note={k:n.k,n:n.n};m.act.note={k:n.k,base:num(an.base,0,1e15,m.cnt[n.k]||0),peak:num(an.peak,0,1e9,0),said:true,done:!!an.done}}
 /* saves from before the lasting record: this tide’s bosses count, and reaching tide two means all five were calmed */
 for(const a in BOSS){const v=Math.max(m.calm[a]||0,m.beat[a]||0,m.tide>1?1:0);if(v)m.calm[a]=v}
 const h=obj(o.hold);if(typeof h.x==='number')m.hold={bag:num(h.bag,0,1e12,0),u:num(h.u,0,1e9,0),x:num(h.x,0,2000,0),y:num(h.y,0,2000,0),t:num(h.t,0,100,0),b:BOONS.some(q=>q[0]===h.b)?h.b:0,o:(Array.isArray(h.o)?h.o:[]).filter(k=>BOONS.some(q=>q[0]===k)).slice(0,3)};
 for(const k in m.best)m.best[k]=num(obj(o.best)[k],0,1e15,0);return m}
/* END SIM */
/* ---------- drawing ---------- */
const $=i=>document.getElementById(i),stage=$('stage'),cv=$('c'),x=cv.getContext('2d');
let calm=false;try{const q=matchMedia('(prefers-reduced-motion:reduce)');calm=q.matches;q.addEventListener('change',e=>calm=e.matches)}catch{}
const INK='#10233a',FONT='"Baloo 2",Nunito,"Trebuchet MS",system-ui,sans-serif',BC=['#ffc24a','#ff7d9c','#63d3ff'],BD=['#d98a1c','#cf4270','#2a8fd6'],BL=['#fff0b8','#ffd9e4','#d9f6ff'];
let g2=x;/* the context being drawn on */
const on=(c,f)=>{const o=g2;g2=c;f();g2=o};
const F=(c,f)=>{g2.fillStyle=c;g2.beginPath();f(g2);g2.fill()},E=(c,X,Y,a,b=a,r=0)=>F(c,()=>g2.ellipse(X,Y,Math.max(0,a),Math.max(0,b),r,0,TAU)),RR=(c,X,Y,w,h,r)=>F(c,()=>g2.roundRect?g2.roundRect(X,Y,w,h,r):g2.rect(X,Y,w,h)),P=(c,...p)=>F(c,()=>{g2.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g2.lineTo(p[i],p[i+1])}),LN=(c,w,f)=>{g2.strokeStyle=c;g2.lineWidth=w;g2.lineCap='round';g2.lineJoin='round';g2.beginPath();f(g2);g2.stroke()};
const glow=(c,X,Y,r,a=1)=>{const q=g2.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g2.globalAlpha=a;g2.fillStyle=q;g2.fillRect(X-r,Y-r,r*2,r*2);g2.globalAlpha=1};
function bake(w,h,f,k=2.2){const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const q=c.getContext('2d');q.scale(k,k);q.translate(w/2,h/2);on(q,f);c.w=w;c.h=h;return c}
const put2=(c,X,Y,sx=1,sy=sx)=>x.drawImage(c,X-c.w*sx/2,Y-c.h*sy/2,c.w*sx,c.h*sy);
const seeded=n=>()=>{n=n*16807%2147483647;return n/2147483647};
const PAL=[
 {deep:'#0f4256',floor:'#1f7078',blot:'#2a828a',dark:'#195f6b',sand:'#d9c98f',rock:'#4c6f86',hi:'#7fa3b5',a:'#ffe08a'},
 {deep:'#0b3b3a',floor:'#175c4d',blot:'#1f6f58',dark:'#114a42',sand:'#b9c77a',rock:'#2e6b3f',hi:'#6bb35a',a:'#c8f27a'},
 {deep:'#2a3170',floor:'#3f4c9a',blot:'#4c5cb0',dark:'#343f86',sand:'#cfc4ef',rock:'#5d62a8',hi:'#959be0',a:'#ffd0f2'},
 {deep:'#5a2f55',floor:'#8a4a68',blot:'#9d5975',dark:'#743d5c',sand:'#f3cfb8',rock:'#7b4a72',hi:'#c48aa5',a:'#ffd6c2'},
 {deep:'#0c2f5e',floor:'#15508a',blot:'#1d62a2',dark:'#114375',sand:'#9fd0e8',rock:'#345e90',hi:'#6fa4d4',a:'#9ff0ff'},
 {deep:'#3a1526',floor:'#5b2331',blot:'#6d2c36',dark:'#481a2b',sand:'#c97b56',rock:'#3b2733',hi:'#7b4a4c',a:'#ff9a4d'},
 {deep:'#4d86b4',floor:'#8cc3dd',blot:'#a4d5e8',dark:'#76b0d0',sand:'#eefaff',rock:'#7aa9cc',hi:'#e2f6ff',a:'#ffffff'},
 {deep:'#0a1030',floor:'#1a2352',blot:'#222d66',dark:'#141b43',sand:'#5a64a6',rock:'#29315f',hi:'#4c579a',a:'#ffe6a0'},
 {deep:'#1d1838',floor:'#373159',blot:'#443d6b',dark:'#2b2649',sand:'#9d93bd',rock:'#4d4673',hi:'#8a80b5',a:'#f4e3ff'}];
let floorC=null,bedC=[],haloC=[],hotC=null,lightC=null;
function floor(a,w){const p=PAL[a],k=1,c=document.createElement('canvas'),M=130,W=w.W+2*M,H=w.H+2*M;c.width=W*k;c.height=H*k;const q=c.getContext('2d'),r=seeded(77+a*131),z=(l,h)=>l+r()*(h-l);q.scale(k,k);on(q,()=>{
 g2.fillStyle=p.floor;g2.fillRect(0,0,W,H);
 for(let i=0;i<70;i++)E(r()<.5?p.blot:p.dark,z(0,W),z(0,H),z(40,130),z(24,70),z(-.4,.4));
 g2.globalAlpha=.5;for(let i=0;i<60;i++){const X=z(0,W),Y=z(0,H),l=z(30,80);LN(p.blot,3,()=>{g2.moveTo(X,Y);g2.quadraticCurveTo(X+l/2,Y-10,X+l,Y)})}g2.globalAlpha=1;
 g2.translate(M,M);
 if(a===1)for(const l of w.lanes){g2.globalAlpha=.55;RR(p.dark,l.x-48,70,96,900,44);g2.globalAlpha=.5;RR('#0e3f38',l.x-40,80,80,880,38);g2.globalAlpha=1}
 if(a===2){g2.globalAlpha=.25;LN('#aab4ff',60,()=>g2.ellipse(400,470,262,340,0,0,TAU));g2.globalAlpha=.5;for(let i=0;i<40;i++){const g=i/40*TAU;LN('#c9d0ff',2,()=>{g2.arc(400+Math.cos(g)*262,470+Math.sin(g)*340,14,g+1.2,g+1.9)})}g2.globalAlpha=1}
 if(a===3)w.clams.forEach((c,i)=>{const n=w.clams[(i+1)%w.clams.length];g2.setLineDash([2,14]);g2.globalAlpha=.5;LN('#ffd6c2',5,()=>{g2.moveTo(c.x,c.y);g2.lineTo(n.x,n.y)});g2.setLineDash([]);g2.globalAlpha=1;E('#6a3654',c.x,c.y+4,96,88);E('#7d4364',c.x,c.y,90,82)});
 if(a===4){for(let i=0;i<9;i++){g2.globalAlpha=.32;LN(i%2?'#4fa3d8':'#0f3d6e',10,()=>{for(let k=0;k<50;k++){const g=i/9*TAU+k*.045,d=40+k*7.6;g2[k?'lineTo':'moveTo'](440+Math.cos(g)*d,460+Math.sin(g)*d)}})}g2.globalAlpha=1;E('#0a2a52',440,460,58,52)}
 if(a===5){for(let i=0;i<34;i++){let X=z(0,800),Y=z(0,1200),g=z(0,6);const pts=[[X,Y]];for(let k=0;k<5;k++){g+=z(-.8,.8);X+=Math.cos(g)*34;Y+=Math.sin(g)*34;pts.push([X,Y])}for(const[c,w2]of[['#a3352e55',10],['#ff8a3d',2.4]])LN(c,w2,()=>pts.forEach((o,k)=>g2[k?'lineTo':'moveTo'](o[0],o[1])))}for(const v of w.vents){E('#3a1522',v.x,v.y+3,104,96);E('#4a1c2a',v.x,v.y,98,90)}}
 if(a===6)for(let i=0;i<26;i++){const X=z(0,860),Y=z(0,1200),s=z(40,120);g2.globalAlpha=.35;P('#d9f3ff',X,Y,X+s,Y-s*.3,X+s*1.3,Y+s*.3,X+s*.5,Y+s*.6);g2.globalAlpha=.7;LN('#f4fdff',1.6,()=>{g2.moveTo(X,Y);g2.lineTo(X+s,Y-s*.3);g2.moveTo(X+s*.4,Y+s*.1);g2.lineTo(X+s*.9,Y+s*.2)});g2.globalAlpha=1}
 if(a===7)for(const l of w.lights){E('#121840',l.x,l.y+3,92,86);E('#202a60',l.x,l.y,84,78)}
 if(a===8){g2.globalAlpha=.5;for(let k=0;k<6;k++)LN(k%2?'#5b5287':'#292247',12,()=>g2.ellipse(450,560,56+k*70,(56+k*70)*1.12,0,0,TAU));g2.globalAlpha=1;for(let i=0;i<12;i++){const g=i/12*TAU;g2.save();g2.translate(450+Math.cos(g)*436,560+Math.sin(g)*488);RR('#2b2649',-15,-22,30,48,6);RR('#5d5585',-13,-26,26,46,6);RR('#7a71a6',-13,-26,26,9,4);g2.restore()}}
 /* small things on the bed */
 for(let i=0;i<150;i++){const X=z(-90,w.W+90),Y=z(-90,w.H+90),t=r();if(t<.6)E(r()<.5?p.hi:p.rock,X,Y,z(2,5),z(1.5,3.4));else if(t<.75){g2.globalAlpha=.7;for(let k=0;k<5;k++){const g=k/5*TAU;LN(p.sand,3.4,()=>{g2.moveTo(X,Y);g2.lineTo(X+Math.cos(g)*6,Y+Math.sin(g)*5)})}g2.globalAlpha=1}else if(t<.9){g2.globalAlpha=.8;LN(p.hi,2,()=>{for(const o of[-5,0,5]){g2.moveTo(X+o,Y);g2.quadraticCurveTo(X+o*1.4,Y-7,X+o*1.9,Y-12)}});g2.globalAlpha=1}else{g2.globalAlpha=.7;E(p.sand,X,Y,5,4);LN(p.rock,1,()=>{g2.moveTo(X,Y+3);g2.lineTo(X-3,Y-3);g2.moveTo(X,Y+3);g2.lineTo(X+3,Y-3)});g2.globalAlpha=1}}
 /* the bell’s sandy landing */
 E(p.dark,w.bell.x,w.bell.y+12,104,62);E(p.sand,w.bell.x,w.bell.y+6,96,56);g2.globalAlpha=.35;E('#ffffff',w.bell.x,w.bell.y,70,36);g2.globalAlpha=1;
 /* cliffs round the edge */
 for(const[c,o]of[[p.deep,0],[p.rock,26]]){g2.globalAlpha=o?.35:1;g2.fillStyle=c;for(let s=0;s<4;s++){g2.beginPath();const L=s%2?H:W;for(let i=0;i<=L;i+=46){const d=(o?64:92)+z(-14,22);const X=s===0||s===2?i-M:s===1?w.W+M-d:d-M,Y=s===0?d-M:s===2?w.H+M-d+(o?16:22):i-M;g2[i?'lineTo':'moveTo'](X,Y)}if(s===0){g2.lineTo(W,-M-9);g2.lineTo(-M-9,-M-9)}if(s===1){g2.lineTo(w.W+M+9,H);g2.lineTo(w.W+M+9,-M)}if(s===2){g2.lineTo(W,w.H+M+9);g2.lineTo(-M,w.H+M+9)}if(s===3){g2.lineTo(-M-9,H);g2.lineTo(-M-9,-M)}g2.fill()}}g2.globalAlpha=1});
 c.M=M;floorC=c}
/* one bloom: shape tells the colour apart too. amber = round, rose = petals, azure = star */
function bloom(c,l,style){const s=[.55,.74,.9,1.06][l],o=l===0?'#7d8a96':BC[c],d=l===0?'#5b6875':BD[c],hi=l===0?'#9aa7b0':BL[c];
 if(l>1)glow(BC[c],0,0,22,l===3?.75:.35);E('#0003',0,7,9*s,4*s);
 if(style===1){LN('#2f8f5a',3,()=>{g2.moveTo(-6,7);g2.quadraticCurveTo(-9,0,-6,-6);g2.moveTo(6,7);g2.quadraticCurveTo(9,0,6,-6)})}
 else if(style===2){E('#3f9d7a',0,5,12,6);E('#5cc096',0,4,10,4.6)}
 else if(style===6){P('#cfeeff',-9,7,-5,-3,-2,7);P('#b4e0f7',3,7,7,-4,10,7)}
 else if(style===5){RR('#2b1a24',-5,0,10,9,3)}
 else LN(style===7?'#39508f':style===8?'#6c6399':'#2c8f86',2.6,()=>{g2.moveTo(0,8);g2.lineTo(0,0);g2.moveTo(0,6);g2.quadraticCurveTo(-6,5,-8,1);g2.moveTo(0,6);g2.quadraticCurveTo(6,5,8,1)});
 g2.save();g2.translate(0,-2);g2.scale(s,s);
 if(c===0){E(d,0,1,8.5);E(o,0,-.5,8);E(hi,-2.4,-3,3,2.4)}
 if(c===1){for(let i=0;i<5;i++){const g=i/5*TAU-1.57;E(i%2?d:o,Math.cos(g)*5.4,Math.sin(g)*5.4,5,4,g)}for(let i=0;i<5;i++){const g=i/5*TAU-1.57;E(o,Math.cos(g)*4.6,Math.sin(g)*4.6,4,3.2,g)}E(hi,0,0,3.4)}
 if(c===2){const S=(r1,r2,k)=>F(k,()=>{for(let i=0;i<10;i++){const g=i/10*TAU-1.57,r=i%2?r2:r1;g2[i?'lineTo':'moveTo'](Math.cos(g)*r,Math.sin(g)*r)}});S(11,5.6,d);S(9.4,4.8,o);E(hi,0,0,3)}
 if(l===3)E('#ffffff',-3,-4,1.5);g2.restore()}
function bakeArea(w){floor(w.a,w);bedC=[0,1,2].map(c=>[0,1,2,3].map(l=>bake(46,46,()=>bloom(c,l,w.a))))}
const iceC=bake(34,34,()=>{g2.globalAlpha=.45;P('#dff6ff',-11,6,-9,-8,0,-13,10,-8,12,6,1,12);g2.globalAlpha=.7;P('#ffffff',-7,3,-6,-6,0,-9,-1,2);LN('#8fc7e6',1.4,()=>{g2.moveTo(-11,6);g2.lineTo(1,2);g2.lineTo(12,6);g2.moveTo(1,2);g2.lineTo(0,-13)});g2.globalAlpha=1});
hotC=bake(72,72,()=>{glow('#fff3b0',0,0,34,.85)});lightC=bake(240,240,()=>glow('#ffe6a0',0,0,118,.5));const coldC=bake(200,200,()=>glow('#b7e4ff',0,0,96,.55));
haloC=BC.map(c=>bake(80,80,()=>glow(c,0,0,38,.7)));
/* ---------- fish ---------- */
/* shape, body, belly, fin, pattern, extra */
const LOOK={pip:['slim','#ffb52e','#fff0c2','#ff8a3d','stripe',''],dab:['ray','#ff8fae','#ffe0e8','#e0557f','spots',''],tid:['slim','#58c8f5','#e2f8ff','#2f7fd0','line','long'],but:['round','#ffd257','#fff6d6','#e09a22','button',''],nip:['tear','#f0506e','#ffd3d3','#a82a4e','','teeth'],pud:['round','#6fdce0','#eafffb','#2f9fb8','spots','sail'],cru:['tear','#e8a04a','#ffe9c4','#a8652a','crumb',''],bro:['tall','#ff9aa2','#fff0ee','#d94b63','stripe','brush'],
 tet:['long','#4f8df0','#dbe8ff','#2f4fb0','line','ribbon'],dru:['round','#e8577a','#ffe6d8','#8f2450','band','drum'],cho:['tall','#ffcf3d','#fff8dc','#e0702a','','crest'],gar:['tear','#5fd6b8','#f0fff2','#2f8f6a','spots','leaf'],puf:['puff','#ff9fc0','#fff2f5','#d9527f','spots','spikes'],mag:['slim','#f5a623','#fff3d9','#454a6b','band','horn'],sli:['long','#7fe3ff','#ffffff','#3a9fe0','line','swept'],spa:['tear','#ff5f7f','#ffe9a8','#ffc93d','bolt','spark'],
 ech:['round','#5a7bea','#cfe0ff','#3a49a8','rings',''],jug:['tall','#ffb347','#fff2d0','#5ac8b0','diamond','ball'],dew:['round','#ff86a8','#fff5f0','#c23a68','cap','cap'],bel:['tall','#e6b422','#fff6c8','#9a6a12','band','bell'],lan:['long','#4fb8f0','#e8f7ff','#23408f','','lance'],fir:['tear','#ff5a3c','#ffd66b','#c2253f','flame','flame'],
 tdc:['ray','#3f9ff0','#c8fff4','#2a4fb8','wave','sail'],lod:['round','#ffd84a','#fffbe0','#f08a24','star','halo'],mir:['tall','#ff9ccf','#ffffff','#b85ad0','scales','crest'],nig:['long','#2c3f9a','#8fb8ff','#5fd0ff','stars','lamp'],aur:['ray','#8ff0c8','#fff0ff','#c28cff','aurora','long'],whi:['tear','#f2ead8','#ffffff','#b9a7e0','scales','whisk']};
function fishArt(id,fr=0,o={}){const[sh,body,belly,fin,pat,ex]=LOOK[id],q=[1,0,-1,0][fr%4],D=o.dark?'#0c1c30':null,B=D||body,L=D||belly,N=D||fin;let[rx,ry]={slim:[13,6.4],round:[11,9.5],tall:[10,11],tear:[13,8.2],long:[16,5.4],ray:[13,8],puff:[12,11]}[sh];
 if(o.gold&&!D)glow('#ffe27a',0,0,24,.8);
 const tx=-rx+2;/* tail */P(N,tx+2,0,tx-9,-7-q*2.4,tx-6,q*1.5,tx-9,7-q*2.4);
 if(ex==='ribbon'||ex==='long')LN(N,2.4,()=>{g2.moveTo(tx-5,0);g2.quadraticCurveTo(tx-13,-5*q-2,tx-19,4*q)});
 if(ex==='swept')P(N,2,-ry+1,-12,-ry-6-q,-6,-ry+3);if(ex==='sail')P(N,5,-ry+2,-2,-ry-9,-9,-ry+3);if(ex==='crest')P(N,5,-ry+2,3,-ry-6,0,-ry-3,-3,-ry-7,-7,-ry+3);if(ex==='brush')for(const i of[-6,-2,2,6])LN(N,2,()=>{g2.moveTo(i,-ry+2);g2.lineTo(i-2,-ry-5)});if(ex==='leaf'){E(N,-1,-ry-3,6,3,-.5);E(N,5,-ry-2,5,2.6,.4)}if(ex==='flame')P(N,6,-ry+2,4,-ry-5,1,-ry-1,-2,-ry-8,-5,-ry,-10,-ry-4,-9,0);
 if(ex==='spikes')for(let i=0;i<11;i++){const g=i/11*TAU;P(N,Math.cos(g)*(rx+5),Math.sin(g)*(ry+5),Math.cos(g+.2)*rx*.95,Math.sin(g+.2)*ry*.95,Math.cos(g-.2)*rx*.95,Math.sin(g-.2)*ry*.95)}
 if(sh==='ray')P(B,rx,0,0,-ry-4-q*2,-rx,0,0,ry+4+q*2);else if(sh==='tear')F(B,()=>{g2.moveTo(rx,0);g2.bezierCurveTo(rx,-ry*1.4,-2,-ry*1.2,-rx,0);g2.bezierCurveTo(-2,ry*1.2,rx,ry*1.4,rx,0)});else E(B,0,0,rx,ry);
 g2.save();g2.beginPath();if(sh==='ray'){g2.moveTo(rx,0);g2.lineTo(0,-ry-4);g2.lineTo(-rx,0);g2.lineTo(0,ry+4)}else g2.ellipse(0,0,rx*.99,ry*.99,0,0,TAU);g2.clip();E(L,2,ry*.75,rx*.95,ry*.72);
 if(!D){if(pat==='stripe')for(const i of[-7,-2,3])RR(N,i,-14,2.4,17,1);if(pat==='band')RR(N,-5,-14,5,28,0);if(pat==='spots')for(const[a,b]of[[-6,-3],[-1,-5],[-3,1],[3,-4]])E(N,a,b,1.6);if(pat==='line')RR(N,-14,-1.6,22,2.6,1);if(pat==='button'){E(N,-3,-1,4.4);E(L,-3,-1,3);E(N,-4,-1,.8);E(N,-2,-1,.8)}if(pat==='crumb')for(let i=0;i<7;i++)E(i%2?N:L,-9+i*2.2,-3+(i*5%4),1.1);if(pat==='rings')for(const r of[7,4.4,2])LN(i2(r)?N:L,1.4,()=>g2.arc(-3,0,r,0,TAU));if(pat==='diamond')for(const i of[-6,0])P(N,i-3,0,i,-6,i+3,0,i,6);if(pat==='cap')E('#ffffff',0,-ry,rx,ry*.62);if(pat==='bolt')P('#ffe14a',-6,-6,1,-6,-2,-1,3,-1,-6,7,-3,1,-8,1);if(pat==='flame')P('#ffd23d',-12,0,-4,-5,-6,-1,2,-3,-3,2,0,4,-8,4);if(pat==='wave')for(const i of[-3,1,5])LN(L,1.3,()=>{g2.moveTo(-12,i);g2.quadraticCurveTo(-6,i-4,0,i);g2.quadraticCurveTo(4,i+3,8,i)});if(pat==='star')F('#ffffff',()=>{for(let i=0;i<10;i++){const g=i/10*TAU-1.57,r=i%2?2:5;g2[i?'lineTo':'moveTo'](-3+Math.cos(g)*r,-1+Math.sin(g)*r)}});if(pat==='scales')for(let i=0;i<4;i++)for(let k=0;k<3;k++)LN(i+k&1?N:'#ffffff',1,()=>g2.arc(-9+i*4,-5+k*4.4,2.4,-1.4,1.4));if(pat==='stars')for(const[a,b]of[[-10,-1],[-5,-3],[-3,1],[1,-3],[4,1]])E('#ffffff',a,b,1);if(pat==='aurora')['#ff9ad8','#ffd36b','#7fd8ff'].forEach((c,i)=>LN(c,2.2,()=>{g2.moveTo(-14,-4+i*3);g2.quadraticCurveTo(-4,-9+i*3,8,-3+i*3)}))}
 g2.restore();
 E(N,-1,ry*.42,4.6,2.6,.5+q*.35);
 if(ex==='drum'&&!D){LN('#fff3d0',1.6,()=>g2.arc(-2,ry*.2,4.4,0,TAU))}if(ex==='horn'){LN(N,2.4,()=>g2.arc(rx-1,-2,4,-2.6,1.2))}if(ex==='lance')P(D||'#fff2b8',rx-2,-2,rx+11,0,rx-2,2);if(ex==='ball'){E(D||'#ff5f7f',rx-2,-ry-3-q,3)}if(ex==='bell'){P(D||'#fff0a8',-4,-ry+1,-2,-ry-6,2,-ry-6,4,-ry+1);E(N,0,-ry+1,1.5)}if(ex==='lamp'||ex==='spark'){LN(N,1.5,()=>{g2.moveTo(4,-ry+1);g2.quadraticCurveTo(8,-ry-9,13,-ry-4)});if(!D)glow('#fff3a0',13,-ry-4,8);E(D||'#fffbd0',13,-ry-4,2.4)}if(ex==='halo'&&!D)LN('#fff3b0',1.6,()=>g2.ellipse(1,-ry-4,7,2.4,0,0,TAU));if(ex==='whisk')for(const i of[-1,1])LN(N,1.7,()=>{g2.moveTo(rx-3,2);g2.quadraticCurveTo(rx+5,3+i*3,rx+3,9+i*3+q)});if(ex==='cap'&&!D){E('#7be0ff',0,-ry-1,2.2)}if(ex==='teeth')P(D||'#ffffff',rx-1,2,rx-3,5,rx-5,2.6);
 if(!D){const ex2=sh==='long'?rx-5:rx-5.5,ey=-ry*.22;E('#ffffff',ex2,ey,3.1);E(INK,ex2+.8,ey,1.9);E('#ffffff',ex2+1.4,ey-.8,.7)}else{g2.fillStyle='#6fa3bf';g2.font='800 12px '+FONT;g2.textAlign='center';g2.fillText('?',0,4)}}
const i2=r=>r>3&&r<6;
const fishC={};function fishSpr(id,gold){const k=id+(gold?'*':'');return fishC[k]||(fishC[k]=[0,1,2,3].map(f=>bake(58,46,()=>fishArt(id,f,{gold}))))}
/* ---------- bubbles ---------- */
const TKC={pearl:'#ffe3f3',haul:'#ffe08a',glint:'#ffc24a',rush:'#8ff0ff',chorus:'#ffb3ec',bloom:'#a6f0a0',shield:'#b9d4ff',storm:'#fff26b',focus:'#ff9d7a',frenzy:'#7fe0ff'};
function tokIcon(k){const c=INK;if(k==='pearl'){E('#c79ad0',0,1,8);E('#ffffff',0,0,7.4);E('#f6d2ee',1.4,1.6,5);E('#ffffff',-2.4,-2.6,2.4)}if(k==='haul'){LN(c,2.2,()=>{for(let i=0;i<22;i++){const g=i*.5,r=1+i*.32;g2[i?'lineTo':'moveTo'](Math.cos(g)*r,Math.sin(g)*r)}})}if(k==='glint'){P(c,0,-8,6,0,0,8,-6,0);P('#fff6cf',0,-4,3,0,0,4,-3,0)}if(k==='rush')for(const o of[-5,1])LN(c,2.6,()=>{g2.moveTo(o,-5);g2.lineTo(o+5,0);g2.lineTo(o,5)});if(k==='chorus'){E(c,-3,4,3,2.4);LN(c,2.2,()=>{g2.moveTo(0,4);g2.lineTo(0,-6);g2.quadraticCurveTo(5,-5,5,-1)})}if(k==='bloom'){for(let i=0;i<5;i++){const g=i/5*TAU-1.57;E(c,Math.cos(g)*4.4,Math.sin(g)*4.4,2.8)}E('#e9ffe0',0,0,2.4)}if(k==='shield')F(c,()=>{g2.moveTo(0,-7);g2.lineTo(6,-4);g2.quadraticCurveTo(6,4,0,8);g2.quadraticCurveTo(-6,4,-6,-4)});if(k==='storm')P(c,2,-8,-5,1,-1,1,-2,8,5,-2,1,-2);if(k==='focus'){LN(c,2,()=>g2.arc(0,0,6,0,TAU));E(c,0,0,2.4)}if(k==='frenzy'){E(c,1,0,5,3.4);P(c,-3,0,-8,-4,-8,4)}}
const tokC={};for(const k in TKC)tokC[k]=bake(48,48,()=>{glow(TKC[k],0,0,23,.7);E('#ffffff',0,0,14.5);E(TKC[k],0,0,13);g2.globalAlpha=.5;E('#ffffff',-4,-6,5,3,-.6);g2.globalAlpha=1;tokIcon(k)});
/* ---------- people ---------- */
const blink=t=>(t%3.7)<.12;
function eyes(X,Y,d,r,t,look=0,mood=''){for(const s of[-1,1]){if(mood==='hurt'){LN(INK,1.8,()=>{g2.moveTo(X+s*d-r,Y-r*.7);g2.lineTo(X+s*d+r*(s>0?-1:1)*.2,Y);g2.lineTo(X+s*d-r,Y+r*.7)});continue}if(blink(t)||mood==='sleep'||mood==='joy'){LN(INK,1.8,()=>g2.arc(X+s*d,Y+(mood==='joy'?r*.5:-r*.2),r*.8,mood==='joy'?Math.PI:0,mood==='joy'?TAU:Math.PI));continue}E(INK,X+s*d+look,Y,r*.72,r);E('#ffffff',X+s*d+look+r*.2,Y-r*.35,r*.28)}}
function keeper(p,t,o={}){const sp=hyp(p.vx,p.vy),lean=clamp(p.vx/700,-.3,.3),kick=Math.sin(t*(sp>30?13:3))*(sp>30?5:1.6),bob=Math.sin(t*2.4)*1.6;g2.save();g2.translate(p.x,p.y);g2.globalAlpha*=.8;E('#0004',0,17,15,5.5);g2.globalAlpha=1;g2.translate(0,bob-3);g2.scale(1.14,1.14);g2.rotate(lean);const f=p.face;
 /* flippers, coat, tank, helmet */
 P('#ff8a3d',-7,12,-13,20+kick,-3,21+kick,-2,12);P('#ff8a3d',7,12,13,20-kick,3,21-kick,2,12);
 RR('#5b7184',-10*f-(f>0?3:-3)-3,-3,7,15,3);
 RR('#f2b01e',-9.5,-3,19,18,8);RR('#d8901a',-9.5,8,19,7,5);RR('#fff1c4',-1.4,-1,2.8,15,1);E(INK,0,3,1.1);E(INK,0,8,1.1);
 E('#ffce93',-11,5-kick*.4,3.4);E('#ffce93',11,5+kick*.4,3.4);
 E('#c98a3a',0,-13,15.4,14.8);E('#e8b45c',0,-14,14,13.4);E('#1c4a66',0,-12.4,11.4,10.8);E('#ffd9ad',0,-11.4,9.6,9.2);F('#7a4326',()=>{g2.ellipse(0,-15.4,9.6,6,0,Math.PI,TAU);g2.quadraticCurveTo(4,-13,0,-16.6);g2.quadraticCurveTo(-4,-13,-9.6,-15.4)});
 eyes(f*1.6+p.vx/170,-10.6+clamp(p.vy/200,-1,1),4,2.3,t,0,o.mood);E('#ff9d86',-6.6,-7.4,1.8,1.2);E('#ff9d86',6.6,-7.4,1.8,1.2);if(o.mood==='joy'||o.mood==='wow')E('#8f3240',f*1.6,-6,2.3,o.mood==='wow'?2.8:2);else if(o.mood==='hurt')LN(INK,1.4,()=>g2.arc(f*1.6,-4.6,2,3.6,5.8));else LN(INK,1.4,()=>g2.arc(f*1.6,-7.6,2.2,.4,2.7));
 g2.globalAlpha=.45;LN('#ffffff',2.2,()=>g2.arc(0,-12.4,9.4,3.5,4.4));g2.globalAlpha=1;
 LN('#c98a3a',2.2,()=>{g2.moveTo(0,-27);g2.quadraticCurveTo(0,-36,9*f,-35)});glow('#fff0a0',10*f,-32,15,.9);E('#fff6c8',10*f,-32,3.6);RR('#c98a3a',10*f-3,-37,6,2.6,1);
 g2.restore()}
function person(id,t,talk){const b=Math.sin(t*1.9+id.length)*1.6,m=talk?Math.abs(Math.sin(t*9))*2.6:.6;
 if(id==='marla'){E('#0003',0,24,19,6);RR('#3a5f8a',-14,2+b*.4,28,22,9);RR('#e9eef2',-5,2+b*.4,10,22,2);E('#e8b98f',-15,12+b,4);E('#e8b98f',15,12-b,4);RR('#8a5a34',14,-8-b,3,24,1);E('#ffe08a',15.5,-10-b,4.6);E('#e8b98f',0,-9+b*.6,12.4,12);E('#dfe6ee',0,-19+b*.6,12,7);E('#dfe6ee',9,-25+b*.6,5);E('#dfe6ee',-11,-13+b*.6,4,6);E('#dfe6ee',11,-13+b*.6,4,6);LN('#35506e',1.5,()=>{g2.arc(-5,-9+b*.6,4,0,TAU);g2.moveTo(9,-9+b*.6);g2.arc(5,-9+b*.6,4,0,TAU)});eyes(0,-9+b*.6,5,2,t);E('#8f3240',0,-2+b*.6,3,m)}
 if(id==='twins')for(const s of[-1,1]){const y=s*b;g2.save();g2.translate(s*13,8+(s>0?2:0));E('#0003',0,16,13,4);E(s<0?'#d86a4a':'#4aa3a0',s*3,2+y*.5,12.5,12);LN(s<0?'#f2a07e':'#86d6cf',2.6,()=>{for(let i=0;i<18;i++){const g=i*.45,r=1+i*.5;g2[i?'lineTo':'moveTo'](s*4+Math.cos(g)*r,2+y*.5+Math.sin(g)*r)}});E('#ffb58a',-s*4,8+y,7,6);for(const k of[-3,3])LN('#ffb58a',2.4,()=>{g2.moveTo(-s*4+k,4+y);g2.lineTo(-s*4+k*1.3,-3+y)});E('#ffffff',-s*4-4,-4+y,3.4);E('#ffffff',-s*4+4,-4+y,3.4);E(INK,-s*4-3.4*1+s*-.3,-4+y,1.8);E(INK,-s*4+4.4,-4+y,1.8);E('#8f3240',-s*4,10+y,2.4,s*Math.sin(t*4)>0?m:.6);E('#ff8a63',-s*13,11-y,4.4,3.4);g2.restore()}
 if(id==='ommo'){E('#0003',0,24,18,5);g2.save();g2.translate(0,b);E('#f3e3cf',2,-2,18,17);for(let i=0;i<5;i++)LN('#c96a4a',4,()=>g2.arc(4,0,6+i*2.6,3.4+i*.12,5+i*.1));E('#c96a4a',8,-1,4);for(let i=0;i<4;i++)LN('#f0b9a0',3,()=>{g2.moveTo(-12+i*2,8);g2.quadraticCurveTo(-18+i*3,16+Math.sin(t*3+i)*3,-13+i*4,22)});E('#f7cdb6',-10,5,9.4,8.6);eyes(-10,4,3.6,2,t);LN('#8a6a2a',1.4,()=>{g2.arc(-6.4,4,4,0,TAU);g2.moveTo(-3,7);g2.lineTo(0,14)});E('#8f3240',-10,10,2.2,m);RR(INK,-18,-6,16,3,1);RR(INK,-15,-14,10,9,2);g2.restore()}
 if(id==='gruff'){E('#0003',0,24,20,6);g2.save();g2.translate(0,b*.7);E('#7aa06a',0,4,21,19);E('#a9c98f',0,11,14,11);for(const[i,k]of[[-15,-4],[15,-2],[-8,-12],[9,-12]])E('#94b880',i,k,3.4);RR('#ffffff',-10,8,20,15,5);RR('#ff8fa0',-10,13,20,2.4,0);eyes(0,-2,7,2.5,t);E('#4d6b45',0,5,7,2+m);E('#ffffff',0,-20,13,6);E('#ffffff',-7,-25,7);E('#ffffff',6,-26,8);LN('#8a5a34',3,()=>{g2.moveTo(19,14);g2.lineTo(25,-6+b)});E('#8a5a34',25,-9+b,4.6,5.6);g2.restore()}
 if(id==='nell'){E('#0003',0,22,17,5);g2.save();g2.translate(0,b);E('#c9d3e6',0,8,14,14);P('#a7b4cf',-11,8,-20,17+b,-10,15);P('#a7b4cf',11,8,20,17-b,10,15);E('#dfe6f3',0,-6,13,12);E('#ffffff',0,-1,6.4,4.6);eyes(0,-7,5.4,2.9,t);E(INK,0,-3,2,1.4);for(const s of[-1,1])for(const k of[0,3])LN('#8fa0bd',1,()=>{g2.moveTo(s*5,-1+k*.6);g2.lineTo(s*13,-2+k)});E('#8f3240',0,1.6,1.8,m*.8);RR('#ff8a63',-10,4,20,4.6,2);RR('#ff8a63',4,7,5,9,2);g2.restore()}}
function bellArt(X,Y,t,on,fill){g2.save();g2.translate(X,Y);E('#0004',0,26,52,17);if(on)glow('#ffe9a0',0,0,110,.55+.12*Math.sin(t*5));const s=1+(on&&!calm?Math.sin(t*9)*.012:0);g2.scale(s,1/s);
 F('#a8622a',()=>{g2.moveTo(-46,26);g2.bezierCurveTo(-46,-44,-30,-62,0,-62);g2.bezierCurveTo(30,-62,46,-44,46,26)});F('#cf8636',()=>{g2.moveTo(-46,26);g2.bezierCurveTo(-46,-44,-30,-62,-4,-62);g2.bezierCurveTo(10,-50,14,-30,14,26)});F('#eeb35a',()=>{g2.moveTo(-34,20);g2.bezierCurveTo(-36,-30,-26,-50,-12,-55);g2.bezierCurveTo(-22,-40,-24,-20,-22,20)});RR('#7d4520',-50,20,100,11,5);RR('#b97532',-50,20,100,5,3);RR('#7d4520',-8,-70,16,11,4);
 E('#7d4520',0,-20,21);E('#ffe39a',0,-20,17);E('#fff6d0',-4,-24,8,6);glow('#fff0b0',0,-20,34,.7);for(const i of[-38,-19,0,19,38])E('#ffd98a',i,25.5,1.8);
 if(fill>0){LN('#ffffff66',5,()=>g2.arc(0,-20,27,-1.57,TAU-1.57));LN('#fff3b0',5,()=>g2.arc(0,-20,27,-1.57,-1.57+TAU*fill))}g2.restore()}
/* the way down: always in view at the far edge, lit by the colours of the water beyond */
function arch(w,t,i,open){const X=w.W/2,Y=26,p=PAL[i];g2.save();g2.translate(X,Y);glow(p.a,0,14,open?120:86,open?.75:.4);E('#0004',0,34,64,14);F(p.deep,()=>{g2.moveTo(-46,34);g2.quadraticCurveTo(-48,-44,0,-46);g2.quadraticCurveTo(48,-44,46,34)});F(p.floor,()=>{g2.moveTo(-46,34);g2.quadraticCurveTo(-30,6,0,8);g2.quadraticCurveTo(30,6,46,34)});[-24,0,24].forEach((q,k)=>x.drawImage(bloomPeek(i,k),q-17,(k===1?4:12)-20,34,34));if(!open){g2.globalAlpha=.4;F(p.deep,()=>{g2.moveTo(-46,34);g2.quadraticCurveTo(-48,-44,0,-46);g2.quadraticCurveTo(48,-44,46,34)});g2.globalAlpha=1}for(let k=0;k<11;k++){const g=Math.PI+k/10*Math.PI;E(k%2?'#6f7f97':'#8b9bb3',Math.cos(g)*52,20+Math.sin(g)*66,12,11);E('#b9c6d8',Math.cos(g)*52-3,17+Math.sin(g)*66,5,3.6)}if(w.gh>0)LN('#ffffff',5,()=>g2.ellipse(0,32,56,15,0,-1.57,-1.57+TAU*w.gh/.8));g2.restore()}
const peekC={};function bloomPeek(i,k){return peekC[i+'_'+k]||(peekC[i+'_'+k]=bake(46,46,()=>bloom(k,3,i)))}
function horn(w,t,ready,done){const X=w.horn.x,Y=w.horn.y;g2.save();g2.translate(X,Y);E('#0004',0,14,30,10);E('#ffffff22',0,8,32+Math.sin(t*3)*2,17);if(ready){LN(done?'#9fd8c0':'#ff8a63',2.6,()=>g2.ellipse(0,8,33+Math.sin(t*3)*2,18,0,0,TAU));if(w.hold)LN('#ffffff',5,()=>g2.ellipse(0,8,33,18,0,-1.57,-1.57+TAU*w.hold/.9))}RR('#6b4630',-3,-12,6,24,2);F('#f0dcc0',()=>{g2.moveTo(-20,-10);g2.quadraticCurveTo(-4,-14,12,-30);g2.quadraticCurveTo(26,-24,20,-8);g2.quadraticCurveTo(0,-2,-20,-6)});E('#c9906a',16,-19,6.4,11,.5);LN('#c9a987',1.6,()=>{g2.moveTo(-8,-12);g2.lineTo(-6,-5);g2.moveTo(0,-17);g2.lineTo(4,-5)});g2.restore()}
/* ---------- creatures ---------- */
function foeArt(k,t,o={}){const h=o.hit>0,c=(a)=>h?'#ffffff':a;if(k==='crab'){const s=Math.sin(t*12)*3;for(const i of[-1,1])for(const j of[0,1,2])LN(c('#c04a3a'),3,()=>{g2.moveTo(i*9,3+j*2);g2.lineTo(i*(17+j),8+j*3+(j%2?s:-s))});E(c('#e8604a'),0,0,15,11);E(c('#ff8a6a'),-2,-3,10,6);for(const i of[-1,1]){E(c('#e8604a'),i*17,-7+s*.4,6.4,5.4);P(c('#c04a3a'),i*17,-12,i*21,-15,i*22,-8);LN(c('#c04a3a'),2.4,()=>{g2.moveTo(i*5,-8);g2.lineTo(i*5,-13)});E('#ffffff',i*5,-14,3.4);E(INK,i*5,-14,1.7)}LN(INK,1.6,()=>g2.arc(0,7,3,3.5,5.9))}
 if(k==='snail'){E(c('#b7d96a'),-3,8,18,6);E(c('#b7d96a'),-15,2,6,7);E(c('#8a5fc0'),4,-2,14,13);LN(c('#c3a2ea'),3,()=>{for(let i=0;i<18;i++){const g=i*.45,r=1+i*.55;g2[i?'lineTo':'moveTo'](5+Math.cos(g)*r,-2+Math.sin(g)*r)}});for(const i of[-18,-12]){LN(c('#b7d96a'),2,()=>{g2.moveTo(i,-2);g2.lineTo(i-1,-10)});E('#ffffff',i-1,-11,2.8);E(INK,i-1.6,-11,1.4)}E('#5a7a2a',-19,4,2.4,1.6)}
 if(k==='jelly'){const s=Math.sin(t*4)*1.6;for(const i of[-9,-3,3,9])LN(c('#d99cf0'),2.6,()=>{g2.moveTo(i,4);g2.quadraticCurveTo(i+4*Math.sin(t*3+i),13,i-3*Math.sin(t*3+i),21)});g2.globalAlpha=.9;F(c('#c07ae0'),()=>{g2.ellipse(0,4,16+s,17-s,0,Math.PI,TAU);g2.quadraticCurveTo(8,9,0,5);g2.quadraticCurveTo(-8,9,-16-s,4)});g2.globalAlpha=1;E(c('#e3b4f7'),-5,-6,5,3.4,-.5);eyes(0,-1,5,2.2,t);LN(INK,1.5,()=>g2.arc(0,6,2.6,3.6,5.8))}
 if(k==='urchin'){for(let i=0;i<14;i++){const g=i/14*TAU+Math.sin(t)*.05,r=19+Math.sin(t*5+i)*1.4;P(c('#4a3478'),Math.cos(g)*r,Math.sin(g)*r,Math.cos(g+.24)*11,Math.sin(g+.24)*11,Math.cos(g-.24)*11,Math.sin(g-.24)*11)}E(c('#6a4fa8'),0,0,13);E(c('#8f74cf'),-3,-4,6,4);eyes(0,-1,4.4,2.3,t);LN(INK,2,()=>{g2.moveTo(-8,-6);g2.lineTo(-2,-4);g2.moveTo(8,-6);g2.lineTo(2,-4)})}
 if(k==='dart'){const a=o.g||0;g2.save();g2.rotate(a);if(Math.cos(a)<0)g2.scale(1,-1);const s=Math.sin(t*14)*3;P(c('#2f7f7a'),-18,0,-29,-8+s,-26,s,-29,8+s);F(c('#3fae9f'),()=>{g2.moveTo(27,0);g2.quadraticCurveTo(8,-10,-20,0);g2.quadraticCurveTo(8,10,27,0)});F(c('#c8f2de'),()=>{g2.moveTo(27,0);g2.quadraticCurveTo(8,9,-18,1);g2.quadraticCurveTo(6,3,27,0)});P(c('#2f7f7a'),2,-5,-8,-13,-10,-4);E('#ffffff',12,-2.4,3);E(INK,13,-2.4,1.6);LN(INK,1.8,()=>{g2.moveTo(8,-7);g2.lineTo(15,-4.6)});g2.restore()}
 if(k==='angler'){const f=o.f||1;g2.save();g2.scale(f,1);const s=Math.sin(t*6)*3;P(c('#2a2f5e'),-16,0,-29,-9+s,-25,s,-29,9+s);E(c('#3d447e'),0,0,20,17);E(c('#5a62a4'),-3,-6,12,7);F(INK,()=>{g2.moveTo(3,2);g2.lineTo(20,1);g2.quadraticCurveTo(18,15,4,12)});for(let i=0;i<4;i++)P('#ffffff',5+i*4,2,9+i*4,2,7+i*4,7);E('#ffffff',9,-5,4.4);E(INK,10.4,-5,2.4);LN(c('#3d447e'),2.4,()=>{g2.moveTo(2,-15);g2.quadraticCurveTo(10,-33,22,-22)});g2.restore();glow('#c9ecff',22*f,-22,20,.9);E('#effaff',22*f,-22,4)}}
function bossArt(b,t){const h=b.hit>0,rest=b.st==='rest',c=a=>h?'#ffffff':a,md=rest?'hurt':'';g2.save();g2.translate(b.x,b.y);const q=calm?0:Math.sin(t*3)*2;E('#0004',0,b.r*.86,b.r*1.15,b.r*.34);
 if(b.a===1){const s=b.st==='act'?Math.sin(t*30)*4:Math.sin(t*5)*2;for(const i of[-1,1])for(const j of[0,1,2])LN(c('#a8452f'),6,()=>{g2.moveTo(i*22,12+j*3);g2.lineTo(i*(40+j*2),20+j*6+(j%2?s:-s))});E(c('#b8b06a'),0,-20+q,34,30);LN(c('#8f8846'),4,()=>{for(let i=0;i<24;i++){const g=i*.42,r=2+i*1.05;g2[i?'lineTo':'moveTo'](4+Math.cos(g)*r,-22+q+Math.sin(g)*r*.9)}});for(const[i,j]of[[-20,-38],[6,-50],[24,-34]]){LN(c('#4f9a4a'),4,()=>{g2.moveTo(i,j+q);g2.quadraticCurveTo(i+8*Math.sin(t*2+i),j-12+q,i+3,j-22+q)})}E(c('#e0603f'),0,12,31,21);E(c('#ff8a5e'),-4,6,22,11);for(const i of[-1,1]){const u=b.st==='tell'?-10:0;E(c('#e0603f'),i*42,-2+s+u,16,13);P(c('#a8452f'),i*40,-14+s+u,i*54,-22+s+u,i*56,-4+s+u);LN(c('#a8452f'),5,()=>{g2.moveTo(i*10,-2);g2.lineTo(i*11,-12)});E('#ffffff',i*11,-15,7.4)}if(rest){for(const i of[-1,1])LN(INK,2.4,()=>{for(let k=0;k<12;k++){const g=k*.7+t*6,r=k*.45;g2[k?'lineTo':'moveTo'](i*11+Math.cos(g)*r,-15+Math.sin(g)*r)}})}else{const a=b.g;for(const i of[-1,1])E(INK,i*11+Math.cos(a)*2.6,-15+Math.sin(a)*2.6,3.6);LN(INK,3.4,()=>{g2.moveTo(-18,-25);g2.lineTo(-6,-20);g2.moveTo(18,-25);g2.lineTo(6,-20)})}LN(INK,3,()=>g2.arc(0,24,7,3.6,5.8))}
 if(b.a===3){const o=rest?26:b.st==='act'?10:3+q;E(c('#7a3a62'),0,22,46,24);for(let i=-3;i<=3;i++)LN(c('#a4567f'),6,()=>{g2.moveTo(i*4,38);g2.lineTo(i*13,16)});E(c('#ff9fb8'),0,6,38,20);E('#fff6ea',0,6-(rest?6:0),13);E('#ffffff',-4,1-(rest?6:0),4);if(rest)glow('#fff0d0',0,0,44,.7);F(c('#94497a'),()=>{g2.moveTo(-46,8-o*.4);g2.bezierCurveTo(-46,-50-o,46,-50-o,46,8-o*.4);g2.quadraticCurveTo(0,-14-o,-46,8-o*.4)});for(let i=-3;i<=3;i++)LN(c('#c9779f'),5,()=>{g2.moveTo(i*5,-38-o*.8);g2.lineTo(i*13,-6-o*.55)});eyes(0,-20-o*.7,14,5,t,0,md)}
 if(b.a===5){eel(b,t,c);}
 if(b.a===7){glow('#cfe6ff',0,0,90,.5);const s=Math.sin(t*4)*6;P(c('#3a3f7a'),-30,4,-56,-16+s,-48,s,-56,20+s);E(c('#4a5096'),0,4,38,34);E(c('#6d75c4'),-6,-8,24,13);F(INK,()=>{g2.moveTo(-14,14);g2.quadraticCurveTo(8,4,34,10);g2.quadraticCurveTo(28,38,-4,32)});for(let i=0;i<6;i++)P('#ffffff',-10+i*7,12-(i>1?3:0),-4+i*7,11-(i>1?3:0),-7+i*7,21);eyes(8,-6,10,6,t,0,md);moonLamp(0,-46,t,rest||b.blink===false||!b.fake?1:1.25,true)}
 if(b.a===8){const low=1-b.hp/b.max;glow('#0b0820',0,0,130,.8);for(let i=0;i<9;i++){const g=i/9*TAU+t*.25;LN(c('#241c4a'),15-i%3*3,()=>{g2.moveTo(Math.cos(g)*30,Math.sin(g)*26+10);g2.quadraticCurveTo(Math.cos(g+.4)*70,Math.sin(g+.4)*60+10,Math.cos(g+.2+Math.sin(t*2+i)*.2)*(88+q*3),Math.sin(g+.2)*72+12)})}E(c('#2d2458'),0,0,54,50);E(c('#40357a'),-8,-14,34,22);['#ffc24a','#ff7d9c','#63d3ff','#a6f0a0','#ffe6a0'].forEach((k,i)=>{if(low>i*.2){const g=-2.4+i*.42;glow(k,Math.cos(g)*38,Math.sin(g)*34,14,.9);E(k,Math.cos(g)*38,Math.sin(g)*34,3.6)}});if(rest)eyes(0,2,17,8,t,0,'sleep');else{E('#f4e9ff',-17,0,10,12);E('#f4e9ff',17,0,10,12);E(INK,-17+Math.cos(b.g)*4,Math.sin(b.g)*4,5,6.4);E(INK,17+Math.cos(b.g)*4,Math.sin(b.g)*4,5,6.4)}LN('#f4e9ff',3,()=>g2.arc(0,rest?24:32,8,rest?.3:3.6,rest?2.8:5.8))}
 if(rest&&b.a!==8)for(let i=0;i<3;i++){const w=t*5+i*2.1;E('#ffe14a',Math.cos(w)*b.r*.8,-b.r*1.3+Math.sin(w)*7,4.4)}g2.restore()}
function eel(b,t,c){g2.save();g2.translate(-b.x,-b.y);for(let i=b.seg.length-1;i>=0;i--){const e=b.seg[i],r=18-i*1.05;E('#0003',e.x,e.y+16,r,6);E(c(i%2?'#7d2433':'#94303a'),e.x,e.y,r);E(c('#ff8a3d'),e.x,e.y-r*.5,r*.42,r*.3);if(!calm&&b.st==='act'&&i%3===0){g2.globalAlpha=.5;E('#ffcf6b',e.x+Math.sin(t*9+i)*8,e.y-r-6-(t*30+i*9)%14,2.6);g2.globalAlpha=1}}g2.restore();const a=Math.atan2(b.vy,b.vx),f=Math.cos(a)<0?-1:1;glow('#ff9a4d',0,0,48,.6);E(c('#a8353c'),0,0,26,23);E(c('#d9573f'),-3,-7,17,9);P(c('#ff8a3d'),-14,-16,-8,-34,-2,-20);P(c('#ff8a3d'),0,-20,6,-38,12,-18);F(INK,()=>{g2.ellipse(f*6,11,13,5,0,0,TAU)});for(let i=0;i<4;i++)P('#ffffff',f*6-10+i*5.4,8,f*6-6+i*5.4,8,f*6-8+i*5.4,13);if(b.st==='rest')eyes(f*4,-2,9,5,t,0,'sleep');else for(const s of[-1,1]){E('#ffe9a0',f*4+s*9,-3,5.6,6.4);E(INK,f*4+s*9+f*1.6,-3,2.2,5)}}
function moonLamp(X,Y,t,k,real){glow(real?'#fff2c0':'#dcecff',X,Y,34*k,.95);E(real?'#fff3c9':'#e6f0ff',X,Y,13*k);E(real?'#f2d99a':'#c5d6ef',X-4*k,Y-2*k,3*k);E(real?'#f2d99a':'#c5d6ef',X+4*k,Y+4*k,2*k)}
function clamArt(c,t){const o=c.open;g2.save();g2.translate(c.x,c.y);E('#0003',0,18,30,10);E('#c9779f',0,9,30,14);E('#ffb3c6',0,4,26,10*Math.max(.3,o));if(o>.3){glow('#fff0d8',0,2,36,.8);E('#fff8ec',0,0,7.4);E('#ffffff',-2,-2,2.4)}F('#e08fb0',()=>{g2.moveTo(-31,6-o*2);g2.bezierCurveTo(-31,-28-o*18,31,-28-o*18,31,6-o*2);g2.quadraticCurveTo(0,8-o*26,-31,6-o*2)});for(const i of[-2,-1,0,1,2])LN('#ffc7d8',2.6,()=>{g2.moveTo(i*4,-18-o*13);g2.lineTo(i*11,1-o*11)});g2.restore()}
const propC={};function prop(r,a){const k=a+'_'+r.k+'_'+(r.r|0);return propC[k]||(propC[k]=bake(r.r*2+30,r.r*2+60,()=>{const p=PAL[a],R0=r.r;E('#0004',2,R0*.6,R0*1.15,R0*.5);if(r.k===1){for(const i of[-7,-2,3,8])LN(i%2?'#2f8a4a':'#46a85a',5,()=>{g2.moveTo(i,10);g2.bezierCurveTo(i-9,-4,i+9,-16,i-3,-34)});for(const[i,j]of[[-10,-12],[6,-20],[-3,-28]])E('#7fd06a',i,j,5,2.4,.6)}else if(r.k===2){P('#4a2f38',-R0-3,R0*.7,-8,-R0-4,8,-R0-4,R0+3,R0*.7);P('#6d454b',-R0-3,R0*.7,-8,-R0-4,-1,-R0-4,-3,R0*.7);E('#ff8a3d',0,-R0-4,8,3);E('#ffe08a',0,-R0-4,4.6,1.6)}else if(r.k===3){P('#8fc4e4',-R0,R0*.6,-R0*.6,-R0*.7,-2,-R0-14,R0*.7,-R0*.4,R0,R0*.6);P('#d9f3ff',-R0,R0*.6,-R0*.6,-R0*.7,-2,-R0-14,-4,R0*.5);P('#ffffff',-R0*.5,-R0*.5,-3,-R0-9,-6,-R0*.2)}else{E(p.rock,0,0,R0,R0*.92);E(p.hi,-R0*.2,-R0*.24,R0*.68,R0*.54,-.3);E(p.rock,R0*.3,R0*.1,R0*.2,R0*.13);for(let i=0;i<4;i++)LN(p.a,2.4,()=>{g2.moveTo(R0*.5+i*4-6,R0*.5);g2.lineTo(R0*.5+i*5-8,R0*.5-9-i%2*4)})}}))}
const shade=document.createElement('canvas'),sx=shade.getContext('2d');shade.width=100;shade.height=220;
const caust=bake(256,256,()=>{const r=seeded(9);g2.translate(-128,-128);for(let i=0;i<26;i++){const X=r()*256,Y=r()*256,a=16+r()*26;for(const dx of[0,-256,256])for(const dy of[0,-256,256])LN('#ffffff',5,()=>g2.ellipse(X+dx,Y+dy,a,a*.62,r()*0+i,0,TAU))}},1);
/* ---------- sound ---------- */
let AC=null,out=null,mus=null,opt={mute:false,music:true};const KEY='shoal-keeper-save-1',OKEY='shoal-keeper-options';
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}},del(k){try{localStorage.removeItem(k)}catch{}}};
try{const o=JSON.parse(store.get(OKEY)||'{}');opt.mute=o.mute===true;opt.music=o.music!==false}catch{}
function wake(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=opt.mute?0:.5;const c=AC.createDynamicsCompressor();out.connect(c);c.connect(AC.destination);mus=AC.createGain();mus.gain.value=opt.music?.5:0;mus.connect(out)}if(AC.state==='suspended')AC.resume().catch(()=>{})}catch{AC=null}}
let lastS={};
function tone(f,d=.12,o={}){if(!AC||opt.mute||AC.state!=='running')return;try{const t=AC.currentTime+(o.at||0),s=AC.createOscillator(),g=AC.createGain();s.type=o.w||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.14,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(g);g.connect(o.mus?mus:out);s.start(t);s.stop(t+d+.03)}catch{}}
let nb=null;function noise(d,o={}){if(!AC||opt.mute||AC.state!=='running')return;try{if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;f.type=o.f||'bandpass';f.frequency.setValueAtTime(o.a||800,t);f.frequency.exponentialRampToValueAtTime(o.b||300,t+d);g.gain.setValueAtTime(o.v||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+d)}catch{}}
const PENT=[0,2,4,7,9],nt=(i,b=261.6)=>b*Math.pow(2,(PENT[((i%5)+5)%5]+12*Math.floor(i/5))/12);
const lim=(k,g)=>{const n=performance.now();if(n-(lastS[k]||0)<g)return false;lastS[k]=n;return true};
const SND={peck(){if(lim('p',260))tone(nt(7+(Math.random()*5|0)),.05,{v:.012})},sweep(){if(lim('s',130))tone(nt(9+(Math.random()*4|0)),.05,{v:.02,w:'triangle'})},
 tok(k,n){const b=Math.min(n,22);tone(nt(5+b),.16,{v:.13});tone(nt(7+b),.2,{v:.08,at:.05});const e={glint:'triangle',rush:'sawtooth',storm:'square',shield:'sine',frenzy:'sawtooth'}[k];if(e)tone(nt(b),.14,{v:.035,w:e,to:nt(b+5)});if(k==='bloom')for(let i=0;i<4;i++)tone(nt(8+i),.2,{v:.05,at:.05*i});if(k==='chorus')for(const i of[5,7,9])tone(nt(i),.5,{v:.06})},
 net(n){noise(.35,{a:500,b:1800,v:.12});const m=Math.min(12,3+n/3|0);for(let i=0;i<m;i++)tone(nt(3+i),.22,{v:.075,at:i*.035,w:'triangle'});if(n>=20)tone(nt(-5),.6,{v:.16})},
 bank(v,f){for(let i=0;i<(f?11:7);i++)tone(nt(4+i),.13,{v:.09,at:i*.045,w:'triangle'});tone(196,.9,{v:.16});tone(392*1.5,.9,{v:.06,at:.02})},full(){tone(330,.12,{v:.1});tone(262,.2,{v:.1,at:.1})},hurt(){noise(.25,{a:300,b:90,v:.3,f:'lowpass'});tone(220,.3,{to:90,v:.18,w:'triangle'})},block(){tone(880,.25,{v:.12});noise(.1,{a:3000,b:1500,v:.08})},
 buy(){tone(523,.1,{v:.12,w:'triangle'});tone(784,.16,{v:.12,at:.07,w:'triangle'});tone(1046,.2,{v:.1,at:.14})},no(){tone(180,.12,{v:.1,w:'triangle'})},egg(){[0,2,4,6].forEach((i,k)=>tone(nt(i+5),.2,{at:k*.08,v:.1}))},crack(){noise(.07,{a:2600,b:1300,v:.16})},
 reveal(r){const n=4+r*3;for(let i=0;i<n;i++)tone(nt(3+i),.3,{at:i*.07,v:.09,w:i%2?'triangle':'sine'});if(r>=2)for(const i of[0,2,4,7])tone(nt(5+i),1.3,{at:n*.07,v:.07});if(r>=3)noise(.9,{a:400,b:5000,v:.08})},
 foe(){noise(.16,{a:900,b:200,v:.2});tone(520,.2,{to:1040,v:.1,w:'triangle'})},boom(){noise(.4,{a:260,b:60,v:.36,f:'lowpass'})},tell(){tone(330,.1,{v:.09,w:'square'});tone(330,.1,{v:.09,at:.14,w:'square'})},boss(){for(let i=0;i<3;i++)tone(98,.5,{at:i*.34,v:.22,w:'sawtooth',to:92});noise(1,{a:120,b:60,v:.3,f:'lowpass'})},hit(){tone(180,.14,{v:.2,w:'triangle',to:90});noise(.1,{a:1200,b:500,v:.13})},
 win(){[0,2,4,5,7,9,10].forEach((i,k)=>tone(nt(i+3),.5,{at:k*.11,v:.12,w:'triangle'}));[0,4,7].forEach(i=>tone(nt(i),1.8,{at:.8,v:.09}))},lose(){[7,5,3,0].forEach((i,k)=>tone(nt(i),.4,{at:k*.16,v:.1}))},event(){[9,7,9,12].forEach((i,k)=>tone(nt(i),.25,{at:k*.09,v:.1}))},star(){tone(nt(12),.3,{v:.13});tone(nt(14),.3,{v:.1,at:.06})},whale(){tone(110,2.4,{to:190,v:.16});tone(165,2.6,{to:120,v:.1,at:.5})},keep(){[5,7,9,11,12].forEach((i,k)=>tone(nt(i),.4,{at:k*.1,v:.1}))},combo(n){for(let i=0;i<4;i++)tone(nt(n/2+i*2|0),.18,{at:i*.04,v:.09,w:'triangle'})},clap(){noise(.05,{a:1500,b:900,v:.07})},zap(){if(lim('z',60))noise(.12,{a:4000,b:900,v:.1})}};
let musT=0,musN=0;const ROOTS=[261.6,220,293.7,246.9,196,174.6,329.6,164.8,220];
function music(){if(!AC||!opt.music||opt.mute||AC.state!=='running')return;const t=AC.currentTime;if(musT<t)musT=t+.05;while(musT<t+.3){const b=ROOTS[s.w.a],boss=!!s.w.boss,st=boss?.21:.42,at=musT-t,n=musN++;if(n%8===0){const c=[0,3,1,4][(n/8|0)%4];tone(nt(c,b/2),st*8,{v:.07,at,mus:1});tone(nt(c+2,b/2),st*8,{v:.05,at,mus:1})}if(boss?n%2===0:0)tone(nt(-5+(n%8>3?1:0),b/2),.16,{v:.11,at,mus:1,w:'triangle'});if(Math.random()<(boss?.4:.52))tone(nt([0,2,4,5,7,3][Math.random()*6|0]+(n%4?0:2),b),.7,{v:.05,at,mus:1,w:'triangle'});musT+=st}}

/* ---------- state ---------- */
let s=null,note='',canSave=true,W=Page.innerWidth,H=Page.innerHeight,sc=1,vw=400,vh=800,cam={x:0,y:0},shake=0,freeze=0,clock=0,last=0,acc=0,stick=null,keys={},paused=false,mood='',moodT=0,flash=0;
const raw=store.get(KEY);let gap=0,welcome=0;
{let m=null;if(raw){try{m=mend(JSON.parse(raw))}catch{}if(!m)note='Your save could not be read, so this is a fresh start.'}s=fresh(m||undefined);if(m&&m.at){gap=(Date.now()-m.at)/1000;welcome=away(m,gap)}}
function save(){stow(s);s.m.at=Date.now();canSave=store.set(KEY,JSON.stringify(s.m))}
const NUM=v=>{v=Math.floor(v);if(v<10000)return v.toLocaleString('en-US');const u=['K','M','B','T'];let i=-1;while(v>=1000&&i<3){v/=1000;i++}return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+u[i]};
/* ---------- effects ---------- */
const bits=[],nums=[],motes=[],nets=[],pings=[];
function bit(X,Y,c,v=90,r=3,t=.6,g=0){if(bits.length>190)bits.shift();const a=Math.random()*TAU,q=v*(.35+Math.random()*.8);bits.push({x:X,y:Y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,c,r:r*(.6+Math.random()*.8),t,T:t,g})}
const burst=(X,Y,n,cs,v,r,t,g)=>{for(let i=0;i<n;i++)bit(X,Y,cs[i%cs.length],v,r,t,g)};
function num(X,Y,txt,c='#fff',z=18,t=.9){if(nums.length>22)nums.shift();nums.push({x:X,y:Y,s:txt,c,z,t,T:t})}
function mote(X,Y,c,d=0){if(motes.length>70)return;motes.push({x:X,y:Y,x0:X,y0:Y,c,t:-d,k:rr(-50,50)})}
const ping=(X,Y,r,c,t=.5)=>{pings.push({x:X,y:Y,r,c,t,T:t})};
const feel=(m,t=.7)=>{mood=m;moodT=t};
let sum=0,sumT=0,gulp=0,comboPop=0,shownGlow=s.m.glow,glowPop=0;
const PRAISE=n=>n>=34?'Unbelievable haul!':n>=26?'Enormous haul!':n>=18?'Great haul!':n>=11?'Lovely loop!':'';
const TNAME={pearl:'+1 pearl',haul:'Haul',glint:'Loose glow',rush:'Rush',chorus:'Chorus +3',bloom:'Bloom',shield:'Shield',storm:'Spark storm',focus:'Next loop doubled',frenzy:'Frenzy'};
function events(){const p=s.w.p;for(const e of s.ev){const k=e[0];
 if(k==='peck'){SND.peck()}/* ordinary gathering stays quiet, so loops and chains stand out */
 else if(k==='sweep'){SND.sweep();if(s.m.tut<4)sum+=e[3];if(motes.length<(s.m.tut<4?20:5))mote(e[1],e[2],BC[e[4]])}
 else if(k==='tok'){SND.tok(e[1],e[5]);const big=Math.min(1,e[5]/20);if(e[1]==='pearl'){SND.reveal(1);burst(e[2],e[3],22,['#fff','#ffd9f0'],190,4,.9);num(e[2],e[3]-34,'A pearl!','#ffd9f0',26,1.4)}else burst(e[2],e[3],4+big*12|0,[TKC[e[1]],'#fff'],90+big*110,2.6+big*1.6,.5);ping(e[2],e[3],e[1]==='haul'?92*(.5+e[7]/2):e[1]==='bloom'?135*(.5+e[7]/2):34,TKC[e[1]],.45);num(e[2],e[3]-16,e[1]==='chorus'?'Chorus +'+e[6]:e[4]>=1?'+'+NUM(e[4]):TNAME[e[1]],TKC[e[1]],15+big*9);comboPop=.4+big*.6;feel('joy',.5);if(s.m.tut===5)tut(6)}
 else if(k==='combo'){SND.combo(e[1]);const q=Math.min(5,e[1]/5);num(p.x,p.y-52,'Combo '+e[1]+(q>=3?'!':''),'#ffe14a',16+q*4,.9+q*.1);if(q>=2)burst(p.x,p.y,q*7|0,['#ffe14a','#fff'],110+q*30,2.6+q*.4);if(q>=4)ping(p.x,p.y,60+q*20,'#ffe14a',.6)}
 else if(k==='saved')num(p.x,p.y-60,'Just in time!','#8ff0ff',18);
 else if(k==='lapse')num(p.x,p.y-44,'Combo '+e[1]+' ended','#c6d6e4',14);
 else if(k==='net'){const[,P0,n,v,X,Y,ex]=e;nets.push({P:P0,x:X,y:Y,t:.6,n});SND.net(n);if(n||ex){let i=0;for(const b of s.w.beds)if(b.b>.99&&inside(P0,b.x,b.y)&&i<34){mote(b.x,b.y,BC[b.c],i*.008);i++}if(v>=1)num(X,Y-6,'+'+NUM(v),'#fff6c8',clamp(18+n*.7,18,44),1.15);const w=PRAISE(n);if(w)num(X,Y-38,w,'#8ff0ff',19,1.2);if(n>=6)burst(X,Y,Math.min(30,n),['#fff','#bff3ff','#ffe08a'],70+n*6,2.6+n*.05);freeze=n>=11?Math.min(.055,n*.0018):0;if(n>=18)shake=Math.max(shake,Math.min(.22,n*.007));feel(n>=18?'wow':'joy',.8)}if(s.m.tut===4&&n>=3)tut(5)}
 else if(k==='echo'){nets.push({P:e[1],x:e[3],y:e[4],t:.6,n:4,e:1});if(e[2]>=1)num(e[3],e[4]-4,'+'+NUM(e[2]),'#a9c4ff',20);tone(nt(9),.3,{v:.07});tone(nt(6),.3,{v:.06,at:.08})}
 else if(k==='drip'){ping(e[1],e[2],16,'#ffffff',.3)}
 else if(k==='full'){num(p.x,p.y-46,'Bag full','#ffb3a0',19);SND.full()}
 else if(k==='bank'){const big=e[1]>s.S.cap*.25;if(big)SND.bank(e[1],e[2]);else tone(nt(6),.14,{v:.07,w:'triangle'});const B=s.w.bell;num(B.x,B.y-84,'+'+NUM(e[1]),'#ffe08a',e[2]?36:big?27:17,1.3);if(e[2])num(B.x,B.y-116,'Full bag bonus','#fff',16,1.3);for(let i=0;i<(e[2]?26:big?14:3);i++){const q=Math.random()*TAU;bits.push({x:p.x,y:p.y,vx:(B.x-p.x)*1.6+Math.cos(q)*90,vy:(B.y-30-p.y)*1.6+Math.sin(q)*90,c:BC[i%3],r:3.4,t:.6,T:.6,g:0})}if(big){ping(B.x,B.y-14,90,'#ffe08a',.6);bellHit=1}glowPop=1;feel('joy',1);if(s.m.tut<3)tut(3);dirty=true;save()}
 else if(k==='hurt'){SND.hurt();shake=.4;freeze=.05;feel('hurt',.8);flash=.35;burst(e[1],e[2],14,['#ff8a7a','#fff'],170,3.6);if(e[3]>1)num(e[1],e[2]-44,'Spilled '+NUM(e[3])+'. Grab it!','#ffb3a0',17,1.2)}
 else if(k==='block'){SND.block();ping(e[1],e[2],44,'#b9d4ff');num(e[1],e[2]-40,'Blocked','#b9d4ff',18)}
 else if(k==='drop'){tone(nt(8+(Math.random()*4|0)),.08,{v:.07});bit(e[1],e[2],'#ffe08a')}
 else if(k==='foe'){SND.foe();burst(e[1],e[2],18,['#ffd36b','#fff','#ff8a7a'],190,4);num(e[1],e[2]-26,'Shooed!','#ffd36b',20);freeze=.04;shake=Math.max(shake,.15);dirty=true}
 else if(k==='hit')num(e[1],e[2]-22,Math.round(e[3])+'','#fff',18);
 else if(k==='bosshit'){SND.hit();freeze=.06;shake=.3;burst(e[1],e[2],20,['#fff','#ffe14a'],220,4);num(e[1],e[2]-60,(e[4]?'Direct hit ':'')+Math.round(e[3]),e[4]?'#ffe14a':'#fff',e[4]?30:22,1.1)}
 else if(k==='fake'){num(e[1],e[2]-20,'A decoy','#dcecff',17);burst(e[1],e[2],12,['#dcecff'],120)}
 else if(k==='zap'){pings.push({z:1,x:e[1],y:e[2],X:e[3],Y:e[4],t:.22,T:.22});SND.zap()}
 else if(k==='lode'){ping(e[1],e[2],150,'#ffd84a',.6);if(e[3]>=1)num(e[1],e[2]-72,'+'+NUM(e[3]),'#ffd84a',26)}
 else if(k==='pulse'){ping(e[1],e[2],120,'#a9f0ff',.6);tone(nt(2),.3,{v:.04})}
 else if(k==='twice')num(e[1],e[2]-34,'Twice!','#ffb3ec',17);
 else if(k==='crack'){if(lim('ck',40))SND.crack();burst(e[1],e[2],3,['#fff','#cfeeff'],90,2.8,.4)}
 else if(k==='clap'){if(hyp(e[1]-p.x,e[2]-p.y)<320)SND.clap();ping(e[1],e[2],80,'#ffd6c2',.4)}
 else if(k==='light')ping(e[1],e[2],90,'#ffe6a0',.8);
 else if(k==='boom'){if(hyp(e[1]-p.x,e[2]-p.y)<330){SND.boom();shake=Math.max(shake,.14)}burst(e[1],e[2],16,['#ff8a3d','#ffd36b','#7b4a4c'],190,4.6,.6,-60);ping(e[1],e[2],112,'#ffcf6b',.5)}
 else if(k==='tell'){SND.tell();num(e[1],e[2]-34,'!','#ff8a7a',30,.6)}
 else if(k==='spit'||k==='ring')tone(140,.18,{v:.12,to:80,w:'triangle'});
 else if(k==='daze')shake=Math.max(shake,.2),noise(.2,{a:200,b:70,v:.3,f:'lowpass'});
 else if(k==='event'){const E0=EVENTS[e[1]];banner(E0[0],E0[1]);if(e[1]==='whale')SND.whale();else SND.event();dirty=true}
 else if(k==='star'){SND.star();burst(e[1],e[2],14,['#fff','#ffe14a'],160,3.6);num(e[1],e[2]-18,'+'+NUM(e[3]),'#ffe14a',22);comboPop=1}
 else if(k==='gild'){SND.reveal(2);burst(e[1],e[2],34,['#ffe14a','#fff','#ffc24a'],230,4.6,.9);num(e[1],e[2]-30,'Gilded minnow! +1 pearl','#ffe14a',22,1.8);freeze=.08;dirty=true}
 else if(k==='keep'){SND.keep();burst(e[2],e[3],22,['#fff','#ffb3ec','#ffe14a'],160,4,.9);toast('You found: '+KEEPS[e[1]][0],KEEPS[e[1]][1]+' Everything you gather is worth 1% more.',drawKeep(e[1]));dirty=true}
 else if(k==='egg'){SND.egg();num(p.x,p.y-64,'A new egg!','#ffe6f4',24,1.3);dirty=true}
 else if(k==='lit'){SND.win();flash2=1;const next=s.m.open<9;const g=gate(s.m);banner(AREAS[e[1]].n+' shines again!',next?(g!==null?'Now ring the horn and calm '+BOSS[g].n+'.':'The bell can go deeper. An egg and a pearl for you.'):'Something stirs. Ring the horn when you are ready.');burst(p.x,p.y,40,BC.concat('#fff'),260,5,1.2);save();dirty=true}
 else if(k==='mode'){banner(['','The wave returns','','','The bright arm returns','The vents return','','The lights return'][e[1]],'The glow follows a new habit now.')}
 else if(k==='boss'){SND.boss();shake=.4;const B0=BOSS[e[1]];banner(B0.n,B0.say,4.4);feel('wow',1.4);dirty=true}
 else if(k==='asleep')toast('It is still asleep','Make The Long Quiet shine first.');
 else if(k==='bossend')bossDone(e);
 else if(k==='finale')setTimeout(()=>{if(s.m.fin&&!fin)finale()},2300);
 else if(k==='bottle')offer();
 else if(k==='boonend')toast('The gift has worn off','');
 else if(k==='ask'){dirty=true;if(s.m.tut>=6||e[1]!=='marla')asks.push(e[1])}
 else if(k==='qdone'){dirty=true;SND.egg();qReady=e[1]}
}s.ev.length=0}
let bellHit=0,flash2=0,dirty=true,asks=[],qReady=null;
function bossDone([,a,win,first,X,Y]){const B0=BOSS[a];if(win){SND.win();freeze=.1;shake=.5;burst(X,Y,70,BC.concat('#fff','#ffe14a'),300,5.4,1.3);flash2=1;const n=s.m.open-1;if(a!==8)banner(B0.n+' is calm',(first?'2 eggs and 4 pearls. ':'1 egg and 2 pearls. ')+(first&&a===n&&!s.m.full[a]?'Now make this water shine to go deeper.':''),3.6)}else{SND.lose();banner('Back to the bell',B0.n+' is tired now. It will have less health, and every second try you get another heart.',4)}save();dirty=true}

/* ---------- size and input ---------- */
function size(){W=Page.innerWidth;H=Page.innerHeight;/* a wider window shows more of the sea; a phone always shows 400 across */document.body.classList.toggle('wide',W>H*.85&&W>620);const r=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(3.4e6/(W*H))));cv.width=Math.round(W*r);cv.height=Math.round(H*r);sc=W>H*.62?cv.height/645:cv.width/400;vw=cv.width/sc;vh=cv.height/sc}
let seen='';const fit=()=>{const k=Page.innerWidth+'x'+Page.innerHeight+(devicePixelRatio||1);if(k!==seen){seen=k;size();snap()}};
const NAVH=96;function want(){const w=s.w,p=w.p,k=.22,under=Page.low/H*vh,NAVH=88+under;return{x:vw>w.W+92?(w.W-vw)/2:clamp(p.x+p.vx*k-vw/2,-46,w.W+46-vw),y:clamp(p.y+p.vy*k*.7-(vh-under)*.5,-172,Math.max(-172,w.H+NAVH-vh))}}
function snap(){if(s)cam=want()}
const water=e=>e.target===cv||e.target===document.body||e.target===document.documentElement;/* the dark sides of a wide window steer too */
addEventListener('pointerdown',e=>{wake();if(!water(e)||stick||paused)return;stick={mv:0,at:performance.now(),X:e.clientX,Y:e.clientY,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch{}});
addEventListener('pointermove',e=>{if(!stick||e.pointerId!==stick.id)return;stick.x=e.clientX;stick.y=e.clientY;stick.mv=Math.max(stick.mv,hyp(stick.x-stick.X,stick.y-stick.Y));if(stick.mv>8)goal=null;const dx=stick.x-stick.x0,dy=stick.y-stick.y0,d=hyp(dx,dy);if(d>50){stick.x0=stick.x-dx/d*50;stick.y0=stick.y-dy/d*50}});
const drop=e=>{if(!stick||e.pointerId!==stick.id)return;const q=stick;stick=null;if(e.type==='pointerup'&&q.mv<=8&&performance.now()-q.at<450&&!paused)tapAt(e.clientX,e.clientY)};for(const n of['pointerup','pointercancel','lostpointercapture'])addEventListener(n,drop);
/* a tap swims there: to the bell, a character, the horn, the way down, or that spot */
let goal=null;
function tapAt(X,Y){const b=cv.getBoundingClientRect();if(X<b.left||X>b.right||Y<b.top||Y>b.bottom)return;const w=s.w,B=w.bell,x0=(X-b.left)/b.width*vw+cam.x,y0=(Y-b.top)/b.height*vh+cam.y;let t=null;
 if(!w.boss){for(const[id,gx,gy]of givers())if(hyp(x0-gx,y0-gy+6)<38){t={x:gx,y:gy};chatT=0;if(talk)talk.t=0}
  if(!t&&Math.abs(x0-B.x)<58&&y0>B.y-82&&y0<B.y+38){t={x:B.x,y:B.y-36};bellHit=1;tone(392,.5,{v:.08})}
  if(!t&&w.horn&&hyp(x0-w.horn.x,y0-w.horn.y)<46)t={x:w.horn.x,y:w.horn.y};if(!t&&w.a<8&&hyp(x0-w.W/2,y0-36)<76)t={x:w.W/2,y:46}}
 if(!t)t={x:clamp(x0,18,w.W-18),y:clamp(y0,26,w.H-22)};goal={x:t.x,y:t.y,best:1e9,idle:0};ping(t.x,t.y,24,'#ffffff',.5)}
function seek(dt){if(!goal)return;const p=s.w.p,d=hyp(goal.x-p.x,goal.y-p.y);if(d<goal.best-1.5){goal.best=d;goal.idle=0}else goal.idle+=dt;if(d<13||goal.idle>1.4)goal=null}
function toGoal(){const w=s.w,p=w.p,dx=goal.x-p.x,dy=goal.y-p.y,d=hyp(dx,dy)||1;let a=dx/d,b=dy/d;for(const o of w.rocks){const ox=p.x-o.x,oy=p.y-o.y,l=hyp(ox,oy)||1;if(l<o.r+20&&a*ox+b*oy<0){const g=a*-oy+b*ox>=0?1:-1;a+=-oy/l*g*1.5+ox/l*.4;b+=ox/l*g*1.5+oy/l*.4}}const n=hyp(a,b)||1,m=clamp(d/46,.35,1);return[a/n*m,b/n*m]}
const MAP={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{wake();if(e.code==='Escape'){if(over){if(over.esc)over.esc()}else if(sheet)closeSheet();return}const k=MAP[e.code];if(k&&!paused){e.preventDefault();goal=null;keys[k]=1}});addEventListener('keyup',e=>{delete keys[MAP[e.code]]});
const letgo=()=>{keys={};stick=null;goal=null};addEventListener('blur',letgo);document.addEventListener('visibilitychange',()=>{letgo();if(document.hidden){save();try{AC&&AC.suspend()}catch{}}else{last=0;try{AC&&AC.resume().catch(()=>{})}catch{}}});addEventListener('pagehide',save);
addEventListener('contextmenu',e=>e.preventDefault());
let input=()=>{let a=(keys.r|0)-(keys.l|0),b=(keys.d|0)-(keys.u|0),d=hyp(a,b);if(d)return[a/d,b/d];if(goal&&!(stick&&stick.mv>8))return toGoal();if(!stick)return[0,0];a=stick.x-stick.x0;b=stick.y-stick.y0;d=hyp(a,b);if(d<6)return[0,0];const m=Math.min(1,d/34);return[a/d*m,b/d*m]}

/* ---------- the picture ---------- */
let builtFor=null;
const txt=(t,X,Y,z,c,o=INK)=>{x.font='800 '+z+'px '+FONT;x.textAlign='center';x.lineJoin='round';x.lineWidth=Math.max(3,z*.22);x.strokeStyle=o;x.strokeText(t,X,Y);x.fillStyle=c;x.fillText(t,X,Y)};
/* words in the water stay whole: slid in from the sides, and faded out before they reach the bars or buttons */
function sign(X,Y,L){const k=vh/(stage.clientHeight||H),top=hudH*k+20,bot=vh-footH*k-12,h=(L.length-1)*18,sy=Y-cam.y,a=Math.min(1,(sy-top)/14,(bot-sy-h)/14);if(a<=0)return;let W1=0;for(const q of L){x.font='800 '+q[1]+'px '+FONT;W1=Math.max(W1,x.measureText(q[0]).width)}const sxx=X-cam.x;if(sxx<-20||sxx>vw+20)return;const cx=cam.x+clamp(sxx,W1/2+10,vw-W1/2-10);x.save();x.globalAlpha=a;L.forEach((q,i)=>txt(q[0],cx,Y+i*18,q[1],q[2]));x.restore()}
function givers(){const w=s.w,B=w.bell,L=[['marla',B.x-88,B.y+2]],a=w.a;if(a===0&&(s.m.act.twins||(s.m.q.twins||0)>0))L.push(['twins',B.x+94,B.y+10]);if(a===1)L.push(['ommo',B.x+94,B.y+4]);if(a===2)L.push(['gruff',B.x+94,B.y+4]);if(a===4)L.push(['nell',B.x+94,B.y+6]);return L}
function draw(){const w=s.w,p=w.p,t=clock,a=w.a,pal=PAL[a];g2=x;if(builtFor!==w){builtFor=w;bakeArea(w)}
 x.setTransform(sc,0,0,sc,0,0);x.globalAlpha=1;x.fillStyle=pal.deep;x.fillRect(0,0,vw,vh);x.globalAlpha=.35;x.fillStyle=pal.rock;x.fillRect(0,0,vw,vh);x.globalAlpha=1;
 const j=calm?0:shake*20,ox=cam.x+(Math.random()-.5)*j,oy=cam.y+(Math.random()-.5)*j;x.translate(-ox,-oy);const L=cam.x-40,Rr=cam.x+vw+40,U=cam.y-50,D=cam.y+vh+50,vis=(X,Y,m=0)=>X>L-m&&X<Rr+m&&Y>U-m&&Y<D+m;
 x.drawImage(floorC,-floorC.M,-floorC.M);
 /* light through the water */
 if(a!==7){x.globalAlpha=a===6?.08:.036;const o=calm?0:t*9,X0=Math.floor((L-o)/256)*256+o,Y0=Math.floor((U-o*.6)/256)*256+o*.6;for(let X=X0;X<Rr;X+=256)for(let Y=Y0;Y<D;Y+=256)x.drawImage(caust,X,Y,256,256);x.globalAlpha=1}
 const lit=clamp((s.m.lit[a]||0)/LIT[a],0,1);
 if(w.ev&&w.ev.k==='whale')whale(w.ev,t);
 if(w.a===4||(w.a===8&&w.mode===4)){x.save();x.translate(w.cx,w.cy);x.rotate(w.beam);const r=w.a===8?440:390,q=x.createLinearGradient(0,0,0,-90);x.globalAlpha=.5;const gr=x.createRadialGradient(0,0,40,0,0,r);gr.addColorStop(0,'#fff3b0');gr.addColorStop(1,'#fff3b000');x.fillStyle=gr;x.beginPath();x.moveTo(0,0);x.arc(0,0,r,-.42,.04);x.fill();x.restore();x.globalAlpha=1}
 if(w.a===8&&w.mode===1){x.globalAlpha=.4;const q=x.createLinearGradient(0,w.front-90,0,w.front+8);q.addColorStop(0,'#fff3b000');q.addColorStop(1,'#fff3b0');x.fillStyle=q;x.fillRect(L,w.front-90,Rr-L,98);x.globalAlpha=1}
 if(a===1)for(const l of w.lanes)if(l.p>60&&l.p<980){x.globalAlpha=.55;const q=x.createLinearGradient(0,l.p-150,0,l.p+10);q.addColorStop(0,'#eaffb000');q.addColorStop(1,'#f4ffc0');x.fillStyle=q;x.fillRect(l.x-40,l.p-150,80,160);x.globalAlpha=.8;E('#fbffe0',l.x,l.p+6,40,7);x.globalAlpha=1}
 if(a===2)for(const f of w.rafts)if(vis(f.x,f.y,100)){x.globalAlpha=.4;E('#1c2358',f.x+4,f.y+16,96,86);x.globalAlpha=1;E('#3c8a6e',f.x,f.y+3,96,88);E('#57ad86',f.x,f.y-2,93,84);x.globalAlpha=.5;for(let i=0;i<8;i++){const g=i/8*TAU+f.ph;E('#7fd0a4',f.x+Math.cos(g)*84,f.y-2+Math.sin(g)*75,9,6)}x.globalAlpha=1}
 for(const o of w.booms)if(vis(o.x,o.y,120)){const k=1-o.t/o.T;x.globalAlpha=.32+.2*Math.sin(t*14*(calm?.3:1));E('#ff7a2e',o.x,o.y,o.r);x.globalAlpha=.95;LN('#ffd36b',3,()=>x.arc(o.x,o.y,o.r,0,TAU));E('#ffd36b',o.x,o.y,o.r*k);x.globalAlpha=1}
 /* blooms */
 const sway=calm?0:1;let n=0;for(const b of w.beds){if(b.x<L||b.x>Rr||b.y<U||b.y>D)continue;const l=b.g<.3?0:b.g<.62?1:b.g<.96?2:3;let k=b.b*.34,sX=1+k,sY=1-k*.8;if(b.shut){sX=.62;sY=.42}if(b.light&&a===7&&b.light.on<=0){sX*=.8;sY*=.8;x.globalAlpha=.75}
  if(b.hot>0&&!b.shut){const q=.85+.15*Math.sin(t*7+b.i);x.globalAlpha=Math.min(1,b.hot*2)*.9;put2(hotC,b.x,b.y,q);x.globalAlpha=1}
  const c=bedC[b.c][l];x.drawImage(c,b.x-23*sX+(l>1?Math.sin(t*1.7+b.x*.05)*1.3*sway:0),b.y-23*sY-3,46*sX,46*sY);x.globalAlpha=1;if(b.ice)put2(iceC,b.x,b.y-3)}
 for(const c of w.clams)if(vis(c.x,c.y,60))clamArt(c,t);
 for(const l of w.lights)if(l.on>0&&vis(l.x,l.y,130)){put2(lightC,l.x,l.y,1+.05*Math.sin(t*4));moonLamp(l.x,l.y-14+Math.sin(t*2)*3,t,.8,true)}
 {const X=w.bell.x,Y=w.bell.y-62;if(vis(X,Y,420))for(let i=0;i<22;i++){x.globalAlpha=(1-i/22)*.75;LN(i%2?'#c9b27a':'#a8935c',4,()=>{x.moveTo(X,Y-i*18);x.lineTo(X,Y-i*18-17)})}x.globalAlpha=1}
 /* standing things, nearest last */
 const Q=[];for(const r of w.rocks)if(vis(r.x,r.y,60))Q.push([r.y,()=>put2(prop(r,a),r.x,r.y-6)]);
 if(vis(w.bell.x,w.bell.y,700))Q.push([Math.abs(p.x-w.bell.x)<62&&p.y>w.bell.y-96?Math.min(w.bell.y-8,p.y-1):w.bell.y-8,()=>{x.save();const k=bellHit>0&&!calm?Math.sin(bellHit*22)*bellHit*.1:0;x.translate(w.bell.x,w.bell.y);x.rotate(k);bellArt(0,0,t,w.home||s.bag>s.S.cap*.88,s.bag/s.S.cap);x.restore()}]);
 for(const[id,X,Y]of givers())if(vis(X,Y,40))Q.push([Y+12,()=>{x.save();x.translate(X,Y);person(id,t,talk&&talk.id===id&&talk.t>0);const A=s.m.act[id];if(A){const y=-42+(calm?0:Math.sin(t*4)*3);E(INK,0,y,11);E(A.done?'#8ff0a8':A.said?'#8fa6bd':'#ffe14a',0,y,9);x.fillStyle=INK;x.font='800 14px '+FONT;x.textAlign='center';x.fillText(A.done?'✓':A.said?'…':'!',0,y+(A.said&&!A.done?2:5))}x.restore()}]);
 if(a<8&&vis(w.W/2,30,130)){const o=a+1<s.m.open;Q.push([0,()=>{arch(w,t,a+1,o);sign(w.W/2,92,[[AREAS[a+1].n,16,'#fff'],[o?'Swim in':nextNeed(a),13,o?'#a6f0c0':'#ffe9b0']])}])}
 if(w.horn&&!w.boss&&vis(w.horn.x,w.horn.y,50)){const rd=BOSS[a]&&(a!==8||s.m.full[8]);Q.push([w.horn.y,()=>{horn(w,t,rd,!!s.m.beat[a]);if(rd)sign(w.horn.x,w.horn.y+42,[[s.m.beat[a]?'Ring again':'Ring for '+BOSS[a].n,13,'#fff']])}])}
 for(const f of w.foes)if(vis(f.x,f.y,40))Q.push([f.y,()=>{x.save();x.translate(f.x,f.y);if(f.age<1){x.globalAlpha=f.age}E('#0003',0,f.r+4,f.r,5);if(f.st===1&&(f.k==='dart'||f.k==='angler')){x.globalAlpha=.5;LN('#ff8a7a',f.r*1.4,()=>{x.moveTo(Math.cos(f.g)*22,Math.sin(f.g)*22);x.lineTo(Math.cos(f.g)*190,Math.sin(f.g)*190)});x.globalAlpha=1}if(f.stun>0)x.rotate(Math.sin(t*20)*.12);foeArt(f.k,t+f.a,{hit:f.hit,g:f.g,f:f.vx>=0?1:-1});if(f.hp<f.max){RR(INK,-17,-f.r-15,34,6,3);RR('#ff8a7a',-16,-f.r-14,32*clamp(f.hp/f.max,0,1),4,2)}x.restore()}]);
 if(w.boss&&!w.boss.gone)Q.push([w.boss.y,()=>{const b=w.boss;if(b.st==='tell'&&b.k==='charge'){x.globalAlpha=.42;LN('#ff7a5a',b.r*1.7,()=>{x.moveTo(b.x,b.y);x.lineTo(b.x+Math.cos(b.g)*330,b.y+Math.sin(b.g)*330)});x.globalAlpha=1}if(b.fake)moonLamp(b.x,b.y,t,b.blink?1.7:1.2,true);else bossArt(b,t)}]);
 if(w.boss&&w.boss.fake)for(const k of w.boss.fake)if(k.on)Q.push([k.y,()=>moonLamp(k.x,k.y,t,1.2,true)]);
 Q.push([p.y,()=>me(w,p,t)]);Q.sort((q,r)=>q[0]-r[0]);
 /* your bubble trail */
 const T0=w.trail,q0=s.S.trail;for(let i=0;i<T0.length;i++){const q=T0[i],k=1-(w.t-q.t)/q0;if(k<=0)continue;x.globalAlpha=.25+.6*k;const r=2.2+k*3.2+Math.sin(t*6+i)*.5;E(s.fx.focus>0?'#ffd0b8':'#dffaff',q.x+Math.sin(i*2.3+t*3)*1.8,q.y+4,r);if(i%2===0){x.globalAlpha=.9*k;E('#fff',q.x-r*.3,q.y+4-r*.3,r*.3)}}x.globalAlpha=1;
 if(T0.length>10){const f=T0[0],d=hyp(f.x-p.x,f.y-p.y);if(d<62&&d>14&&areaOf(T0)>T.netMin){x.globalAlpha=.75;x.setLineDash([4,7]);LN('#fff',2.6,()=>{x.moveTo(p.x,p.y);x.lineTo(f.x,f.y)});x.setLineDash([]);x.globalAlpha=1}}
 for(const q of Q)q[1]();
 /* the shoal */
 const m=s.m;for(const f of w.fish){if(!vis(f.x,f.y))continue;const id=m.team[f.k],o=m.sp[id],S0=fishSpr(id,o&&o.g),sp=hyp(f.vx,f.vy),fr=(t*(6+sp*.03)+f.i*.7|0)%4,fl=f.vx<-6?-1:f.vx>6?1:(f.fl||1);f.fl=fl;const z=.66+(f.i%5)*.035;x.save();x.translate(f.x,f.y-6);x.rotate(clamp(Math.atan2(f.vy,Math.abs(f.vx)+40),-.9,.9)*fl);x.scale(fl*z,z);x.drawImage(S0[fr],-29,-23,58,46);x.restore()}
 /* bubbles, stars, drops, shots */
 for(const o of w.toks)if(vis(o.x,o.y)){const z=Math.min(1,o.a*5)*(o.t<2&&!calm?.82+.18*Math.abs(Math.sin(t*(o.t<1?14:8))):1),bb=calm?0:Math.sin(t*3+o.o)*3;x.globalAlpha=.25;E('#000',o.x,o.y+17,10,3.5);x.globalAlpha=o.t<.5?o.t*2:1;if(o.pw>1.2)LN('#fff',1.6,()=>x.arc(o.x,o.y-3+bb,(17+o.pw*3)*z,0,TAU));put2(tokC[o.k],o.x,o.y-3+bb,z*(1+((o.pw||1)-1)*.28)*(1+.12*Math.max(0,1-o.a*3)));x.globalAlpha=1}
 for(const o of w.stars){if(o.f>0){const k=1-o.f/1.3;x.globalAlpha=.5;LN('#ffe14a',2.4,()=>x.arc(o.x,o.y,26-k*12,0,TAU));x.globalAlpha=1;starArt(o.x+o.f*90,o.y-o.f*330,9,t);LN('#fff3b0',3,()=>{x.moveTo(o.x+o.f*90+8,o.y-o.f*330-28);x.lineTo(o.x+o.f*90+20,o.y-o.f*330-72)})}else{put2(hotC,o.x,o.y,1.1);starArt(o.x,o.y,11+Math.sin(t*8)*1.4,t)}}
 for(const o of w.drops)if(vis(o.x,o.y)){x.globalAlpha=o.t<2?.4+.6*Math.abs(Math.sin(t*8)):1;E('#ffc24a',o.x,o.y,6.4);E('#fff0b8',o.x-1.6,o.y-2,2.4);x.globalAlpha=1}
 for(const o of w.shots){E('#ff5f7f',o.x,o.y,o.r+2);E('#ffd9e0',o.x,o.y,o.r-2.6)}
 for(const o of w.rings){x.globalAlpha=clamp((420-o.r)/90,0,1);LN('#ff7d9c',10,()=>x.arc(o.x,o.y,o.r,o.g+o.w,o.g+TAU-o.w));LN('#ffe3ea',4,()=>x.arc(o.x,o.y,o.r,o.g+o.w,o.g+TAU-o.w));x.globalAlpha=1}
 const ev=w.ev;if(ev&&ev.k==='gild'){put2(hotC,ev.x,ev.y,1.3);const f=ev.vx<0?-1:1;x.save();x.translate(ev.x,ev.y);x.scale(f*1.05,1.05);x.drawImage(gildC[(t*10|0)%4],-29,-23,58,46);x.restore();if(Math.random()<.3)bit(ev.x,ev.y,'#ffe14a',40,2.4,.6)}
 if(ev&&ev.k==='bottle'){x.save();x.translate(ev.x,ev.y+Math.sin(t*2)*4);put2(hotC,0,0,1.2);x.rotate(.5+Math.sin(t*1.6)*.12);RR('#7fd0b0',-9,-10,18,28,7);RR('#a9ecd2',-6,-7,5,20,3);RR('#7fd0b0',-4,-19,8,11,2);RR('#b0763c',-4,-23,8,6,2);RR('#fff3d0',-2,-3,7,15,2);x.restore()}
 /* effects */
 for(const n0 of nets){const k=n0.t/.6,q=1-k;x.save();x.translate(n0.x,n0.y);const z=1-(1-k)*(1-k)*.55;x.scale(z,z);x.translate(-n0.x,-n0.y);x.globalAlpha=k*.5;F(n0.e?'#7f9bff':'#c8f8ff',()=>n0.P.forEach((o,i)=>x[i?'lineTo':'moveTo'](o.x,o.y)));x.globalAlpha=k;x.strokeStyle='#fff';x.lineWidth=5*k+1;x.closePath();x.stroke();for(let i=0;i<n0.P.length;i+=2){const o=n0.P[i];E('#fff',o.x,o.y,3+k*3)}x.restore();x.globalAlpha=1}
 for(const o of pings){const k=o.t/o.T;x.globalAlpha=k*.8;if(o.z){LN('#fff59a',4*k+1,()=>{x.moveTo(o.x,o.y);for(let i=1;i<4;i++)x.lineTo(o.x+(o.X-o.x)*i/4+Math.sin(i*9+o.X)*10,o.y+(o.Y-o.y)*i/4+Math.cos(i*7+o.Y)*10);x.lineTo(o.X,o.Y)})}else LN(o.c,5*k+1,()=>x.arc(o.x,o.y,o.r*(1-k*k*.7),0,TAU))}x.globalAlpha=1;
 for(const o of motes)if(o.t>=0){const k=o.t*o.t,X=o.x0+(p.x-o.x0)*k+Math.sin(o.t*3.1)*o.k,Y=o.y0+(p.y-8-o.y0)*k-Math.sin(o.t*3.1)*22;E(o.c,X,Y,4.2-o.t*1.6);E('#fff',X,Y,1.5)}
 for(const b of bits){x.globalAlpha=Math.min(1,b.t/b.T*1.6);E(b.c,b.x,b.y,b.r)}x.globalAlpha=1;
 if(a===7||(w.boss&&w.boss.fake))dark(w,p,ox,oy);
 for(const o of nums){const k=1-o.t/o.T,z=o.z*(k<.16&&!calm?.5+k*4.4:k<.26?1.2-(k-.16)*2:1);x.globalAlpha=Math.min(1,o.t*3.4);txt(o.s,clamp(o.x,cam.x+20+o.s.length*z*.24,cam.x+vw-20-o.s.length*z*.24),o.y-k*34,z,o.c)}x.globalAlpha=1;
 /* screen space */
 x.setTransform(sc,0,0,sc,0,0);if(lit<1&&a!==7){x.globalAlpha=(1-lit)*.12;x.fillStyle='#0a1a30';x.fillRect(0,0,vw,vh);x.globalAlpha=1}
 if(ev&&ev.k==='tide'){x.globalAlpha=.1+.04*Math.sin(t*3);x.fillStyle='#ffe6a0';x.fillRect(0,0,vw,vh);x.globalAlpha=1}
 if(flash>0&&!calm){x.globalAlpha=flash*.5;x.fillStyle='#ff6a5a';x.fillRect(0,0,vw,vh);x.globalAlpha=1}if(flash2>0&&!calm){x.globalAlpha=flash2*.4;x.fillStyle='#fff3c8';x.fillRect(0,0,vw,vh);x.globalAlpha=1}
 guides(w,p,t);
 if(s.combo>1&&!w.boss)combo(t);
 if(stick&&!paused){const b=stage.getBoundingClientRect(),k=vw/b.width;x.globalAlpha=.2;E('#fff',(stick.x0-b.left)*k,(stick.y0-b.top)*k,42);x.globalAlpha=.55;E('#fff',(stick.x-b.left)*k,(stick.y-b.top)*k,19);x.globalAlpha=1}}
const gildC=[0,1,2,3].map(f=>bake(58,46,()=>{LOOK._g=['slim','#ffe14a','#fffbe0','#ffb52e','scales','crest'];fishArt('_g',f)}));
function starArt(X,Y,r,t){x.save();x.translate(X,Y);x.rotate(calm?0:t*1.6);F('#ffe14a',()=>{for(let i=0;i<10;i++){const g=i/10*TAU,q=i%2?r*.45:r;x[i?'lineTo':'moveTo'](Math.cos(g)*q,Math.sin(g)*q)}});x.restore();E('#fff',X-1,Y-1,r*.28)}
function me(w,p,t){if(s.fx.shield>0){x.globalAlpha=s.fx.shield<3?.4+.4*Math.sin(t*10):.7;LN('#b9d4ff',3,()=>x.arc(p.x,p.y-4,31,0,TAU));x.globalAlpha=.16;E('#b9d4ff',p.x,p.y-4,31);x.globalAlpha=1}
 if(s.combo>0&&!w.boss){const k=clamp(s.comboT/s.S.comboT,0,1);LN('#0003',5,()=>x.arc(p.x,p.y-2,34,0,TAU));LN(k<.25?'#ff8a7a':'#ffe14a',4.4,()=>x.arc(p.x,p.y-2,34,-1.57,-1.57+TAU*k))}
 if(p.inv>0&&!calm&&Math.floor(t*9)%2)x.globalAlpha=.55;keeper(p,t,{mood:moodT>0?mood:s.bag>=s.S.cap?'wow':''});x.globalAlpha=1;
 const f=clamp(s.bag/s.S.cap,0,1),z=1+gulp*.2;if(f>0){const X=p.x-p.face*17,Y=p.y+3;E('#0003',X,Y+9,8*z,3);E('#e9f7ff88',X,Y,(6+f*7)*z);E('#ffd25e',X,Y+(1-f)*3,(3+f*8.4)*z);E('#fff6cf',X-2,Y-2,2.2+f*1.6)}
 if(s.fx.rush>0&&!calm&&Math.random()<.4)bit(p.x-p.vx*.08,p.y,'#8ff0ff',20,3,.4)}
function whale(e,t){x.save();x.translate(e.x,e.y);x.scale(1,e.up?1:-1);x.globalAlpha=.42;const q=Math.sin(t*1.6)*12,c='#071c2c';E(c,0,0,64,150);P(c,-14,130,14,130,64+q,206,0,184,-64+q,206);P(c,-56,-30,-150,30+q,-46,34);P(c,56,-30,150,30-q,46,34);x.globalAlpha=.25;E('#8fd6ea',0,-20,34,96);for(let i=-2;i<=2;i++)LN('#0b2c42',3,()=>{x.moveTo(i*9,-120);x.lineTo(i*11,-50)});x.restore();x.globalAlpha=1}
function dark(w,p,ox,oy){const k=100/vw;if(shade.height!==Math.ceil(vh*k))shade.height=Math.ceil(vh*k);sx.globalCompositeOperation='source-over';sx.clearRect(0,0,100,shade.height);sx.fillStyle='rgba(5,8,28,'+(w.a===7?.8:.6)+')';sx.fillRect(0,0,100,shade.height);sx.globalCompositeOperation='destination-out';const hole=(X,Y,r,a=1)=>{X=(X-ox)*k;Y=(Y-oy)*k;r*=k;const g=sx.createRadialGradient(X,Y,r*.2,X,Y,r);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=g;sx.fillRect(X-r,Y-r,r*2,r*2)};
 hole(p.x,p.y,165);hole(w.bell.x,w.bell.y-20,150);for(const l of w.lights)if(l.on>0)hole(l.x,l.y,150*Math.min(1,l.on));for(const f of w.foes)hole(f.x+(f.k==='angler'?14:0),f.y-10,f.k==='angler'?95:50,.8);for(const o of w.toks)hole(o.x,o.y,42,.8);for(const o of w.stars)hole(o.x,o.y,60,.8);if(w.boss&&!w.boss.gone)hole(w.boss.x,w.boss.y,w.boss.fake?70:170);if(w.boss&&w.boss.fake)for(const f of w.boss.fake)if(f.on)hole(f.x,f.y,70);if(w.ev&&w.ev.x)hole(w.ev.x,w.ev.y,110);if(w.horn)hole(w.horn.x,w.horn.y,70,.7);
 x.imageSmoothingEnabled=true;x.drawImage(shade,ox,oy,vw,vh)}
function arrow(w,p,X,Y,c,lab,t){const sxx=X-cam.x,syy=Y-cam.y;if(sxx>24&&sxx<vw-24&&syy>120&&syy<vh-110)return;const a=Math.atan2(Y-p.y,X-p.x),px=p.x-cam.x,py=p.y-cam.y,r=64+(calm?0:Math.sin(t*6)*4);x.save();x.translate(px+Math.cos(a)*r,py+Math.sin(a)*r);x.save();x.rotate(a);P(INK,17,0,-10,-14,-10,14);P(c,13,0,-7,-10,-7,10);x.restore();if(lab)txt(lab,Math.cos(a)*22,Math.sin(a)*22+(Math.sin(a)>0?14:-6),14,c);x.restore()}
/* the first seconds: a ghost thumb shows the drag until the player has moved */
function ghost(t){const k=calm?.75:(t%2.4)/2.4,e=clamp((k-.15)/.5,0,1),q=e*e*(3-2*e),a=calm?.8:Math.min(1,k*8,(1-k)*5),X=vw/2-34,Y=vh*.735,dx=70*q,dy=-52*q;x.globalAlpha=a*.35;E('#fff',X,Y,40);x.globalAlpha=a*.9;LN('#fff',3,()=>x.arc(X,Y,40,0,TAU));LN('#fff',5,()=>{x.moveTo(X,Y);x.lineTo(X+dx*.8,Y+dy*.8)});E(INK,X+dx,Y+dy,19);E('#ffe08a',X+dx,Y+dy,16);x.globalAlpha=1}
function guides(w,p,t){if(s.m.tut===0&&!stick&&!goal&&!paused&&(s.swam||0)<30)ghost(t);if(w.boss){if(!w.boss.gone)arrow(w,p,w.boss.x,w.boss.y,'#ff8a7a','',t);return}if(s.bag>=s.S.cap*.88)arrow(w,p,w.bell.x,w.bell.y-20,'#ffe08a','Bell',t);if(w.ev&&w.ev.x!==undefined&&w.ev.k!=='whale')arrow(w,p,w.ev.x,w.ev.y,'#ffe14a','',t);if(w.ev&&w.ev.k==='whale'&&w.ev.y>-60&&w.ev.y<w.H+60)arrow(w,p,w.ev.x,w.ev.y,'#8ff0ff','Whale',t);
 if(s.m.tut===4){const a=clock*2.4;x.save();x.translate(p.x-cam.x,p.y-cam.y);x.globalAlpha=.75;x.setLineDash([2,10]);LN('#fff',4,()=>x.arc(0,-62,58,0,TAU));x.setLineDash([]);E('#ffe14a',Math.cos(a)*58,-62+Math.sin(a)*58,7);x.restore();x.globalAlpha=1}}
function combo(t){const Y=hudH/ (stage.clientHeight||H)*vh+34,n=s.combo,k=1+comboPop*.35*(calm?0:1),hot=Math.min(1,n/25);txt('x'+mult(s).toFixed(1),vw-46,Y,Math.round((24+hot*10)*k),hot>.95?'#ff9d7a':hot>.5?'#ffcf4a':'#ffe9a0');txt(n+' combo',vw-46,Y+18,13,'#fff')}
let hudH=110,footH=70;
/* ---------- panels and words ---------- */
let sheet='',sel=null,over=null,talk=null,uiT=0,bannerT=0,toastT=0,toasts=[],banners=[],eggAnim=null,fin=null,bookTab=0,tipFor=-1;
const ICO={shop:'<path d="M4 9h16l-1.5 11h-13zM8 9V7a4 4 0 018 0v2"/>',shoal:'<path d="M3 12c4-7 11-7 14-1l4-4v10l-4-4c-3 6-10 6-14-1z"/><circle cx="9" cy="11" r=".9"/>',asks:'<path d="M4 5h16v11h-9l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',map:'<path d="M12 3v3M7 20h10M6 18c0-7 1-12 6-12s6 5 6 12z"/>',book:'<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>'};
const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
$('nav').innerHTML=[['shop','Shop'],['shoal','Shoal'],['asks','Requests'],['map','Waters'],['book','Book']].map(([k,n])=>`<button data-open="${k}">${svg(ICO[k])}${n}<i hidden></i></button>`).join('');
function drawMute(){$('mute').innerHTML=svg('<path d="M4 9v6h4l5 4V5L8 9z"/>'+(opt.mute?'<path d="M16 9l5 6M21 9l-5 6"/>':'<path d="M16 9c1.6 2 1.6 4 0 6M18.6 6.6c3 3.4 3 7.4 0 10.8"/>'));$('mute').setAttribute('aria-label',opt.mute?'Turn sound on':'Turn sound off')}drawMute();
function saveOpt(){store.set(OKEY,JSON.stringify(opt));if(out)out.gain.value=opt.mute?0:.5;if(mus)mus.gain.value=opt.music?.5:0}
$('mute').onclick=()=>{opt.mute=!opt.mute;wake();saveOpt();drawMute()};$('menu').onclick=()=>open('menu');$('shut').onclick=()=>closeSheet();
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.open)};
function banner(a,b,t=2.8){banners.push([a,b,t]);if(banners.length>3)banners.shift()}
function toast(a,b,pic){toasts.push([a,b,pic]);if(toasts.length>4)toasts.shift()}
const paint=(c,f,k=1)=>{const q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,c.height);q.translate(c.width/2,c.height/2);q.scale(k,k);on(q,f)};
const drawKeep=i=>c=>paint(c,()=>keepArt(i),c.width/44);
function keepArt(i,dk){const h=(i*47)%360,a=dk?'#28455c':`hsl(${h} 62% 62%)`,b=dk?'#1f394e':`hsl(${h} 55% 42%)`,l=dk?'#345672':`hsl(${h} 80% 84%)`;switch(i){
 case 0:E(b,0,1,14);E(a,0,0,13);LN(b,1.6,()=>g2.arc(0,0,9,0,TAU));for(const[X,Y]of[[-3,-3],[3,-3],[-3,3],[3,3]])E(b,X,Y,1.6);break;
 case 1:LN(b,3,()=>g2.arc(11,0,5,-1.6,1.6));F(a,()=>{g2.moveTo(-12,-7);g2.lineTo(10,-7);g2.quadraticCurveTo(10,11,-1,11);g2.quadraticCurveTo(-12,11,-12,-7)});E(l,-1,-7,11,3.4);E(b,-1,-6.4,8.4,2);break;
 case 2:g2.rotate(-.7);RR(b,-16,-3,32,8,4);RR(a,-16,-4,32,7,4);for(const X of[-7,-1,5,10])E(b,X,-1,1.6);break;
 case 3:F(a,()=>{g2.moveTo(-8,10);g2.lineTo(-9,-4);g2.quadraticCurveTo(-7,-14,1,-13);g2.quadraticCurveTo(8,-11,7,0);g2.lineTo(7,10)});E(a,10,-1,4.4,7,.6);RR(l,-10,8,19,6,3);break;
 case 4:P(b,-15,3,15,3,8,12,-8,12);P(a,0,-13,11,3,-11,3);P(l,0,-13,0,3,-11,3);break;
 case 5:F(a,()=>{g2.moveTo(-4,-9);g2.quadraticCurveTo(-18,12,0,13);g2.quadraticCurveTo(18,12,4,-9)});P(b,-6,-14,6,-14,3,-8,-3,-8);LN(l,2,()=>{g2.moveTo(-5,-8);g2.lineTo(5,-8)});for(const[X,Y]of[[-4,3],[3,5],[1,-1]])E(l,X,Y,1.8);break;
 case 6:E(b,0,5,14,9);E(a,0,-3,14,9);for(const X of[-8,-3,3,8])LN(l,1.6,()=>{g2.moveTo(X*.4,-10);g2.lineTo(X,3)});break;
 case 7:RR(b,-10,-9,21,21,6);RR(l,-11,-11,21,21,6);RR('#ffffff',-7,-8,7,5,2);break;
 case 8:P(b,-12,-3,12,-3,0,14);P(a,-12,-3,2,-3,0,14);RR(l,-13,-6,26,5,2);RR(b,-1.6,-15,3.2,10,1);break;
 case 9:E(b,0,0,14);E(l,0,0,11);P('#e0506a',0,-9,3.4,1,-3.4,1);P(INK,0,9,3.4,-1,-3.4,-1);break;
 case 10:E(b,0,3,14,10);E(a,-1,1,13,9);E(l,-5,-2,4,2.4,-.4);break;
 case 11:if(!dk)glow('#ff8a3d',0,0,20,.8);P(b,0,-15,9,-1,4,13,-6,11,-10,-2);P(a,0,-15,2,-1,-2,12,-10,-2);P(l,0,-11,-1,-2,-5,-1);break;
 case 12:RR(b,-15,-9,30,20,3);RR(l,-15,-10,30,19,3);LN(b,1.8,()=>{g2.moveTo(-14,-9);g2.lineTo(0,3);g2.lineTo(14,-9)});E('#e0506a',0,3,3.4);break;
 case 13:E(b,0,0,13);E(a,-1,-1,12);for(let k=0;k<6;k++){const g=k/6*TAU;LN('#ffffff',1.8,()=>{g2.moveTo(0,0);g2.lineTo(Math.cos(g)*7.6,Math.sin(g)*7.6)})}break;
 case 14:if(!dk)glow('#fff0b0',0,0,20,.8);F(dk?a:'#ffeeb0',()=>{g2.arc(0,0,13,.7,TAU-.9);g2.quadraticCurveTo(-4,0,Math.cos(.7)*13,Math.sin(.7)*13)});break;
 case 15:P(a,-11,8,-7,-6,-3,-11,3,-11,7,-6,11,8);RR(b,-13,7,26,4,2);E(b,0,13,3);LN(b,2,()=>g2.arc(0,-13,3,0,TAU));break;
 case 16:F(b,()=>{for(let k=0;k<16;k++){const g=k/16*TAU,r=k%2?11:15;g2[k?'lineTo':'moveTo'](Math.cos(g)*r,Math.sin(g)*r)}});E(a,0,0,9);E(l,0,0,5);break;
 default:if(!dk)glow('#ffe08a',0,0,21,.9);LN(b,2.4,()=>g2.arc(0,-10,5,Math.PI,TAU));RR(b,-9,-10,18,4,2);RR(dk?l:'#fff2b8',-7,-6,14,15,3);RR(b,-9,9,18,4,2);E(dk?a:'#ff9a3d',0,2,3,5)}}
const rank=r=>'●'.repeat(r)+'○'.repeat(5-r);
const fishCv=(id,dk)=>`<canvas width="132" height="106" data-f="${id}" ${dk?'data-dk="1"':''}></canvas>`;
const price=(c,cur='')=>`${NUM(c)}<span class="coin ${cur}"></span>`;
const SHOP=[['fish','One more fish','A bigger shoal gathers and bites more.',m=>`${m.shoal} of ${T.fishMax}`],['bag','Bigger bag',null,m=>`Holds ${NUM(BAGS[m.bag])}`+(m.bag<13?`, next ${NUM(BAGS[m.bag+1])}`:'')],['net',null,null,m=>''],['slot','Another kind','Swim with one more kind of fish at once.',m=>`${m.slots} of 6 kinds`],['fins','Faster fins','You swim faster.',m=>`Level ${m.fins} of 7`],['rib','Longer ribbon','Your bubble trail lasts longer, so loops can be bigger.',m=>`Level ${m.rib} of 6`]];
const SI={fish:()=>fishArt('pip',0),bag:()=>{F('#c98a3a',()=>{g2.moveTo(-6,-10);g2.quadraticCurveTo(-20,14,0,15);g2.quadraticCurveTo(20,14,6,-10)});P('#8a5a24',-8,-15,8,-15,5,-9,-5,-9);E('#ffe08a',0,4,6)},net:()=>{LN('#c98a3a',4,()=>{g2.moveTo(4,4);g2.lineTo(15,16)});LN('#fff',2.6,()=>g2.arc(-3,-4,11,0,TAU));LN('#bfe9ff',1.4,()=>{for(const i of[-6,0,6]){g2.moveTo(-3+i,-13);g2.lineTo(-3+i,5);g2.moveTo(-13,-4+i);g2.lineTo(7,-4+i)}})},slot:()=>{g2.translate(-5,-6);g2.scale(.62,.62);fishArt('tid');g2.translate(14,18);fishArt('dab')},fins:()=>{for(const i of[-8,7])P('#ff8a3d',i,-12,i+8,14,i-8,14,i-2,-12)},rib:()=>{for(let i=0;i<9;i++){const g=i*.62;E('#dffaff',Math.cos(g)*12,Math.sin(g)*12,1.6+i*.42)}},
 c0:()=>{E('#e08fb0',0,0,14,11);LN('#fff',2,()=>g2.arc(0,0,7,0,4.6))},c1:()=>F('#ff6f7f',()=>{g2.moveTo(0,13);g2.bezierCurveTo(-22,-2,-10,-17,0,-7);g2.bezierCurveTo(10,-17,22,-2,0,13)}),c2:()=>{RR('#fff0d0',-5,-4,10,18,2);LN(INK,2,()=>{g2.moveTo(0,-4);g2.lineTo(0,-9)});glow('#ffc24a',0,-11,10);E('#ff9a3d',0,-11,3,5)},c3:()=>{for(const i of[-6,0,6])LN('#8ff0ff',3,()=>{g2.moveTo(-12,i);g2.quadraticCurveTo(0,i-6,12,i)})},c4:()=>{RR('#5a7bd0',-12,-9,24,22,5);RR('#8fb0ff',-12,-9,24,7,3);E('#ffe08a',0,5,3)},c5:()=>{E('#4f8db0',0,0,15,8);P('#4f8db0',-12,0,-19,-8,-18,8);E('#fff',8,-2,2)},c6:()=>{E('#f3d9ee',0,0,12);E('#5a3f7a',1,1,5);E('#fff',-4,-5,3)},c7:()=>{E('#ffe6b0',0,2,10,13);LN('#ff8a63',4,()=>{g2.moveTo(-9,4);g2.lineTo(9,4)})},c8:()=>{glow('#ffe08a',0,0,20);RR('#c98a3a',-9,-12,18,4,2);RR('#fff2b8',-7,-8,14,16,3);RR('#c98a3a',-9,8,18,4,2)}};
const FA={};
const VIEW={
 shop(m){let h='';for(const[k,n,d,l]of SHOP){const c=PRICE[k](m),N=k==='net'?NETS[Math.min(7,m.net+1)]:null;h+=`<div class="it"><canvas width="104" height="104" data-i="${k}"></canvas><div><strong>${N?N[0]:n}</strong><small>${N?N[1]:d||''} ${l(m)}</small></div>${c===null?'<span class="bt done">Full</span>':`<button class="bt ${m.glow<c?'no':''}" data-buy="${k}">${price(c)}</button>`}</div>`}
  h+=`<h3>Charms for pearls</h3><p>Pearls come from bosses, gilded minnows and requests. You have ${m.pearls}.</p>`;CHARMS.forEach((c,i)=>h+=`<div class="it"><canvas width="104" height="104" data-i="c${i}"></canvas><div><strong>${c[1]}</strong><small>${c[3]}</small></div>${has(m,c[0])?'<span class="bt done">Yours</span>':`<button class="bt ${m.pearls<c[2]?'no':''}" data-charm="${i}">${price(c[2],'p')}</button>`}</div>`);return['Shop',h]},
 shoal(m){const S=s.S,cc=S.cc;let h=`<div class="it"><canvas width="104" height="104" data-egg="1"></canvas><div><strong>${m.eggs?m.eggs+(m.eggs>1?' eggs are':' egg is')+' ready':'Next egg'}</strong><small>Fills as you bank blooms.</small><div class="mt"><b style="width:${clamp(m.eggP/eggNeed(m)*100,0,100)}%"></b></div></div>${m.eggs?'<button class="bt" data-hatch="1">Hatch</button>':''}</div>`;
  h+=`<h3>Swimming with you: ${m.team.length} of ${m.slots} kinds</h3><div class="team">`;for(let i=0;i<6;i++){const id=m.team[i];h+=id?`<button class="fi" data-sel="${id}">${fishCv(id)}</button>`:`<div class="fi lock">${i<m.slots?'Free':'Shop'}</div>`}h+='</div>';
  h+=`<p style="margin-top:9px">${COL.map((c,i)=>`${c} ${cc[i]}${cc[i]>=3?' (+30%)':''}`).join(', ')}. ${S.rain?'Two of each colour: everything +15%.':'Three of a colour gives +30% on that colour. Two of each gives +15% on everything.'}</p><h3>Your fish: ${own(m)} of ${SP.length} kinds</h3><p>Tap a fish to see what it does and to swap it in or out.</p><div class="grid">`;
  for(const q of SP.filter(q=>m.sp[q.id]).sort((a,b)=>b.r-a.r))h+=`<button class="fi ${m.team.includes(q.id)?'in':''} ${sel===q.id?'sel':''}" data-sel="${q.id}">${fishCv(q.id)}<span class="r${q.r}">${q.n}</span><span class="dots">${rank(m.sp[q.id].r)}</span></button>`;h+='</div>'+info(m);
  const O=odds(m);h+=`<h3>What an egg can hold</h3><p>${m.hat>=4||m.tide>1?'':'The first four eggs always hold Dabble, Tiddlewhisk, Crumbtail and Tetherfin. After that: '}${RAR.map((r,i)=>O[i]?`${r} ${O[i]}%`:`${r} from ${AREAS[DEEP[i]].n}`).join(', ')}. ${O[2]?'At least one rare in every five eggs, and one epic or better in every sixteen once they are open.':''} Within a rarity, about 4 in 10 go straight to a kind you do not have. Fish at top rank stop turning up while others remain. Another copy raises that fish’s rank, and each rank makes its ability a quarter stronger.${m.tide>1?' On this tide, any hatch can be gilded: 12%, and certain by the eighth try. Gilded fish are a fifth stronger.':''}</p>`;return['Shoal',h]},
 asks(m){let h='';const L=Object.keys(m.act).sort((a,b)=>(m.act[b].done?1:0)-(m.act[a].done?1:0));for(const g of L){const a=m.act[g],G=GIVERS.find(q=>q.id===g),q=G?qOf(m,g):null,[v,n]=qProg(m,g),r=q?[q[3],q[4],qGlow(m,q[5])]:[0,m.noteN%3===2?1:0,qGlow(m,.8)];h+=`<div class="it"><canvas width="104" height="104" data-p="${g}"></canvas><div><strong>${G?G.n:'A note in a bottle'}</strong><small>${q?q[2]:'Somebody out there could use a hand.'}</small><small style="color:#fff"><b>${QT[a.k]}: ${NUM(v)} of ${NUM(n)}</b></small><div class="mt"><b style="width:${v/n*100}%"></b></div><small>Reward: ${[r[0]&&r[0]+(r[0]>1?' eggs':' egg'),r[1]&&r[1]+(r[1]>1?' pearls':' pearl'),!q&&'egg meter',NUM(r[2])+' glow',q&&(m.q[g]||0)%4===2&&'a gift to choose'].filter(Boolean).join(', ')}</small></div>${a.done?`<button class="bt" data-claim="${g}">Claim</button>`:''}</div>`}
  const left=GIVERS.filter(G=>!m.act[G.id]&&(m.q[G.id]||0)<G.q.length),dn=GIVERS.filter(G=>(m.q[G.id]||0)>=G.q.length);if(!L.length)h+='<p>Nobody needs anything just now.</p>';if(left.length)h+=`<p>${left.length===1?'One more character is':left.length+' more characters are'} waiting further on.</p>`;if(dn.length)h+=`<p>All done for: ${dn.map(G=>G.n).join(', ')}.</p>`;return['Requests',h]},
 map(m){let h='';AREAS.forEach((A,i)=>{const o=i<m.open,nx=i===m.open,l=clamp((m.lit[i]||0)/LIT[i],0,1);let b='',d=A.how;if(o)b=i===m.area?'<span class="bt done">Here</span>':`<button class="bt alt" data-go="${i}">Dive</button>`;else if(nx){const g=gate(m),dm=dim(m),need=[];if(dm!==null)need.push(`Make ${AREAS[dm].n} shine again (${Math.floor(clamp((m.lit[dm]||0)/LIT[dm],0,1)*100)}%).`);if(g!==null)need.push(`Calm ${BOSS[g].n}: ring the horn near the bell.`);if(need.length)d=need.join(' ');b=`<button class="bt ${need.length||m.glow<A.cost?'no':''}" data-area="1">${price(A.cost)}</button>`}else d='Further down.';
   h+=`<div class="it" style="${o||nx?'':'opacity:.55'}"><canvas width="104" height="104" data-a="${i}"></canvas><div><strong>${o||nx?A.n:'Unknown water'}</strong><small>${d}</small>${o?`<div class="mt"><b style="width:${l*100}%"></b></div><small>${m.full[i]?'Shining':Math.floor(l*100)+'% lit'}. Each bloom is worth ${A.v}.${BOSS[i]&&m.beat[i]?' '+BOSS[i].n+' is calm.':''}</small>`:''}</div>${b}</div>`});if(m.won)h+=`<button class="bt big alt" data-tide="1">Start tide ${m.tide+1}</button>`;return['Waters',h]},
 book(m){const f=own(m),k=keepN(m),F1=Object.keys(FOES),c=F1.filter(q=>m.foe[q]).length+calmN(m),v=Object.keys(m.evs).length,tot=SP.length+18+F1.length+5+5;let h=`<p>${f+k+c+v} of ${tot} found.</p><div class="tabs">`+['Fish','Keepsakes','Creatures','Surprises','Records'].map((t,i)=>`<button class="bt ${bookTab===i?'':'alt'}" data-tab="${i}">${t}</button>`).join('')+'</div>';
  if(bookTab===0){h+='<div class="grid">';SP.forEach(q=>{const o=m.sp[q.id];h+=`<button class="fi ${o?'':'lock'} ${sel===q.id?'sel':''}" data-sel="${q.id}">${fishCv(q.id,!o)}<span class="${o?'r'+q.r:''}">${o?q.n:RAR[q.r]}</span>${o?`<span class="dots">${rank(o.r)}</span>`:''}</button>`});h+='</div>'+info(m)}
  if(bookTab===1){h+=`<p>Each water hides two. A loop of five or more blooms can turn one up: about ${(T.keepOdds*100).toFixed(1)}% for each bloom inside, and certain after ${T.keepSure} blooms without one.</p>`;KEEPS.forEach((q,i)=>h+=`<div class="it"><canvas width="104" height="104" data-k="${i}" ${m.keep[i]?'':'data-dk="1"'}></canvas><div><strong>${m.keep[i]?q[0]:'Still lost'}</strong><small>${m.keep[i]?q[1]:(i/2|0)<m.open?'Somewhere in '+AREAS[i/2|0].n+'.':'Somewhere deeper.'}</small></div></div>`)}
  if(bookTab===2){for(const q of F1)h+=`<div class="it"><canvas width="104" height="104" data-e="${q}"></canvas><div><strong>${FOES[q].n}</strong><small>${FOES[q].d} ${m.foe[q]?'Shooed away '+m.foe[q]+' times.':'Not shooed away yet.'}</small></div></div>`;for(const q in BOSS)h+=`<div class="it"><canvas width="104" height="104" data-b="${q}" ${m.calm[q]?'':'data-dk="1"'}></canvas><div><strong>${m.calm[q]?BOSS[q].n:'Someone in '+(q<m.open?AREAS[q].n:'deeper water')}</strong><small>${m.calm[q]?BOSS[q].d+' Calmed '+m.calm[q]+(m.calm[q]>1?' times.':' time.'):'Not calmed yet.'}</small></div></div>`}
  if(bookTab===3)for(const q in EVENTS)h+=`<div class="it"><div><strong>${m.evs[q]?EVENTS[q][0]:'Not seen yet'}</strong><small>${m.evs[q]?EVENTS[q][1]+' Seen '+m.evs[q]+(m.evs[q]>1?' times.':' time.'):'Surprises drift by every couple of minutes.'}</small></div></div>`;if(bookTab===3)h+=`<div class="it"><div><strong>${m.cnt.pearlB?'Pearl bubble':'Something pale in a bubble'}</strong><small>${m.cnt.pearlB?'Popped '+m.cnt.pearlB+'.':'Not popped yet.'} About ${(T.pearlOdds*100).toFixed(1)}% of plain bubbles hold a pearl, and one is certain after ${T.pearlSure} without.</small></div></div>`;
  if(bookTab===4){const R1=[['Glow gathered',NUM(m.total)],['Best combo',m.best.combo],['Most blooms in one loop',m.best.net],['Biggest bag banked',NUM(m.best.bag)],['Loops closed',NUM(m.cnt.nets||0)],['Bubbles popped',NUM(m.cnt.toks||0)],['Gilded minnows',m.cnt.gild||0],['Tide',m.tide]];h+=R1.map(q=>`<div class="it"><div><strong>${q[0]}</strong></div><b>${q[1]}</b></div>`).join('')}
  return['Book',h]},
 menu(m){return['Menu',`<div class="it"><div><strong>Sound</strong></div><button class="bt alt" data-opt="mute">${opt.mute?'Off':'On'}</button></div><div class="it"><div><strong>Music</strong></div><button class="bt alt" data-opt="music">${opt.music?'On':'Off'}</button></div><h3>How to play</h3><p>Drag anywhere to swim, tap a spot to go there, or use the arrow keys. Your shoal skims the top off nearby blooms. Close a loop with your bubble trail to scoop up everything inside.</p><p>Pop the bubbles your fish drop to build a combo. Bank your bag at the bell. The shoal rests when you do, and blooms need time to grow back, so keep moving.</p><p>${canSave?'Your progress is saved on this device.':'This browser is not letting the game save, so progress lasts until you close it.'} Your bag and your place in the water are saved too. While you are away your shoal keeps gathering slowly, for up to two hours. The bell is a good place to stop, but nothing is ever lost by leaving, except a boss fight you are in the middle of.</p>${m.won?`<h3>A new tide</h3><p>Start the waters again. You keep your fish, charms, keepsakes and book. Everything is worth 20% more, bosses are tougher, and eggs can hatch gilded fish.</p><button class="bt big alt" data-tide="1">Start tide ${m.tide+1}</button>`:''}<h3>Start over</h3><p>This erases everything saved here.</p><button class="bt big ${sel==='reset'?'bad':'alt'}" data-reset="1">${sel==='reset'?'Yes, erase my game':'Erase my game'}</button>${sel==='reset'?'<button class="bt big" data-keep="1">Keep my game</button>':''}`]}};
/* a fish’s tail makes it sit left of its own middle, so find the middle of what is drawn */
const mid={};function middle(id){if(mid[id])return mid[id];const c=document.createElement('canvas');c.width=c.height=80;const q=c.getContext('2d',{willReadFrequently:true});q.translate(40,40);on(q,()=>fishArt(id));let a=80,b=0,t=80,u=0;try{const d=q.getImageData(0,0,80,80).data;for(let i=0;i<6400;i++)if(d[i*4+3]>90){const X=i%80,Y=i/80|0;a=Math.min(a,X);b=Math.max(b,X);t=Math.min(t,Y);u=Math.max(u,Y)}}catch{a=b=t=u=40}return mid[id]=[(a+b+1)/2-40,(t+u+1)/2-40]}
function more(){const b=$('body');$('sheet').classList.toggle('card',!!$('info'));$('sheet').classList.toggle('more',!!sheet&&b.scrollHeight-b.scrollTop-b.clientHeight>14)}
const pct=(m,id,up=0)=>{const o=m.sp[id];return Math.round(100*(1+.25*(o.r-1+up))*(o.g?1.2:1))+'%'};
function info(m){const q=SP[SPI[sel]];if(!q)return'';const o=m.sp[sel];if(!o)return`<div id="info"><div><strong>Not hatched yet</strong><br>${RAR[q.r]}${DEEP[q.r]>m.open-1&&m.tide===1?'. Eggs can hold these from '+AREAS[DEEP[q.r]].n+'.':'.'}</div></div>`;const i=m.team.includes(sel),full=m.team.length>=m.slots;return`<div id="info"><div><strong>${o.g?'Gilded ':''}${q.n}</strong> ${RAR[q.r]}, ${q.c<3?COL[q.c].toLowerCase():'every colour'}<br>${q.d}<br>Rank ${o.r}: ${q.tok?'its bubbles work':'works'} at ${pct(m,sel)} strength${o.g?', gilding included':''}. ${o.r<5?`${rankNeed(o.r)-o.n} more ${rankNeed(o.r)-o.n>1?'copies':'copy'} for rank ${o.r+1}, ${pct(m,sel,1)}.`:'Top rank.'}</div><div style="flex:none;display:flex;flex-direction:column;gap:6px">${o.r<5&&m.open>1?`<button class="bt ${m.pearls<T.treat?'no':'alt'}" data-treat="1">Rank up ${price(T.treat,'p')}</button>`:''}${i?(m.team.length>1?'<button class="bt" data-out="1">Take out</button>':''):`<button class="bt" data-in="1">${full?'Swap in':'Add'}</button>`}</div></div>`}
function render(keep){const m=s.m,b=$('body'),y=b.scrollTop,[h,t]=VIEW[sheet](m);$('sheet').querySelector('h2').textContent=h;b.innerHTML=(sheet==='shop'?`<p>You have <b style="color:#ffe08a">${NUM(m.glow)}</b> glow.</p>`:'')+t;b.scrollTop=keep?y:0;
 b.querySelectorAll('canvas').forEach(c=>{const d=c.dataset,W2=c.width;if(d.f)paint(c,()=>{const o=middle(d.f);g2.translate(-o[0],-o[1]);fishArt(d.f,0,{dark:!!d.dk,gold:!d.dk&&m.sp[d.f]&&m.sp[d.f].g})},2.6);else if(d.i)paint(c,SI[d.i],2.4);else if(d.egg)paint(c,()=>eggArt(0),1.7);else if(d.p)paint(c,()=>{if(d.p==='note'){g2.rotate(.4);RR('#7fd0b0',-9,-10,18,28,7);RR('#a9ecd2',-6,-7,5,20,3);RR('#7fd0b0',-4,-19,8,11,2);RR('#b0763c',-4,-24,8,6,2);RR('#fff3d0',-2,-3,7,15,2)}else person(d.p,1,false)},d.p==='twins'?1.55:1.75);else if(d.k!==undefined)paint(c,()=>keepArt(+d.k,!!d.dk),2.6);else if(d.e)paint(c,()=>foeArt(d.e,1),1.9);else if(d.b)paint(c,()=>{if(d.dk){x.save();}const B0={a:+d.b,x:0,y:0,r:BOSS[d.b].r,st:'idle',hp:1,max:9,g:1,vx:1,vy:0,seg:[],hit:0};bossArt(B0,1);if(d.dk){g2.globalCompositeOperation='source-atop';g2.fillStyle='#0c1e30';g2.fillRect(-200,-200,400,400);x.restore()}},.86);else if(d.a!==undefined)paint(c,()=>{const i=+d.a,p=PAL[i],o=i<=m.open;E(o?p.deep:'#1a2f42',0,0,60);E(o?p.floor:'#223c52',0,16,60,34);if(!o){g2.save();g2.globalAlpha=.55;g2.translate(0,8);for(const[X,k]of[[-15,0],[0,1],[15,2]]){g2.save();g2.translate(X,k===1?-3:3);LN('#4b6d86',2.4,()=>{g2.moveTo(0,9);g2.lineTo(0,0)});E('#4b6d86',0,-2,k===1?8:6.6);g2.restore()}g2.restore();g2.fillStyle='#cfe0ec';g2.font='800 19px '+FONT;g2.textAlign='center';g2.fillText('?',0,8)}if(o){g2.translate(0,6);[-14,0,14].forEach((X,k)=>{g2.save();g2.translate(X,k===1?-4:4);bloom(k,i<m.open?3:0,i);g2.restore()})}},2)})}
$('body').addEventListener('scroll',more,{passive:true});
function open(k){letgo();if(over||(s.w.boss&&k!=='menu'))return;show(k)}
function show(k){sheet=k;sel=null;paused=true;$('sheet').hidden=false;render();$('shut').focus({preventScroll:true})}
function closeSheet(){sheet='';$('sheet').hidden=true;paused=!!over;dirty=true;save();last=0}
function travel(i){closeSheet();enter(s,i);snap();s.ev=s.ev.filter(e=>e[0]!=='enter');banner(AREAS[i].n,AREAS[i].tip,5);if(!s.m['seen'+i])SND.win();ping(s.w.p.x,s.w.p.y,120,'#fff',.8);burst(s.w.p.x,s.w.p.y,24,['#fff','#bff3ff'],170,4,1);clearFx();save();dirty=true}
function clearFx(){bits.length=nums.length=motes.length=nets.length=0;sum=0}
$('body').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,m=s.m;let re=true;
 if(d.buy)buy(s,d.buy)?bought(d.buy):SND.no();else if(d.charm!==undefined)charm(s,+d.charm)?SND.buy():SND.no();else if(d.hatch){hatchUI();return}else if(d.claim)doClaim(d.claim);else if(d.sel){sel=d.sel;tone(520,.06,{v:.08})}
 else if(d.treat){if(treat(s,sel)){SND.reveal(1)}else SND.no()}else if(d.out){m.team=m.team.filter(t=>t!==sel);refresh(s)}else if(d.in){if(m.team.length>=m.slots)swapOut(m);m.team.push(sel);refresh(s);SND.buy()}
 else if(d.go!==undefined){travel(+d.go);return}else if(d.area){if(buy(s,'area')){SND.buy();travel(m.open-1);return}SND.no()}else if(d.tab!==undefined){bookTab=+d.tab;sel=null}
 else if(d.opt){opt[d.opt]=!opt[d.opt];saveOpt();drawMute()}else if(d.reset){if(sel==='reset'){store.del(KEY);s=fresh();shownGlow=0;builtFor=null;clearFx();closeSheet();snap();tipFor=-1;banner('A fresh start','');return}sel='reset'}else if(d.keep)sel=null;else if(d.tide){tideUI();return}else re=false;
 if(re)render(true);dirty=true};
function swapOut(m){const c=SP[SPI[sel]].c;let i=m.team.findIndex(t=>!m.sp[t]);if(i<0){let w=9;m.team.forEach((t,k)=>{const q=SP[SPI[t]],v=q.r+m.sp[t].r*.2+(q.c===c?.3:0);if(v<w){w=v;i=k}})}m.team.splice(i,1)}
function bought(k){SND.buy();const p=s.w.p;if(!sheet){burst(p.x,p.y-10,16,['#ffe08a','#fff','#8ff0ff'],170,4);num(p.x,p.y-50,{fish:'New fish!',bag:'Bigger bag!',net:NETS[s.m.net][0]+'!',slot:'Room for another kind!',fins:'Faster!',rib:'Longer ribbon!'}[k]||'',"#8ff0ff",24,1.3);feel('joy',1)}if(k==='net'&&s.m.net>1)toast(NETS[s.m.net][0],NETS[s.m.net][1]);if(k==='fish'&&s.m.tut<4)tut(4);save()}
function doClaim(g){const r=claim(s,g);if(!r)return;SND.egg();qReady=null;const G=GIVERS.find(q=>q.id===g);toast(G?'Thank you from '+G.n:'Note answered',[r.eggs&&r.eggs+(r.eggs>1?' eggs':' egg'),r.pearls&&r.pearls+(r.pearls>1?' pearls':' pearl'),NUM(r.glow)+' glow',r.gift&&'a gift to choose'].filter(Boolean).join(', '),G&&(c=>paint(c,()=>person(g,1),g==='twins'?1.1:1.3)));glowPop=1;if(!sheet){const p=s.w.p;burst(p.x,p.y,16,BC.concat('#fff'),170,3.6,.8)}save();dirty=true;if(s.offer)offer('Pick a gift')}

/* what to do next, one tap away */
function nextUp(){const m=s.m;if(m.tut<4)return{t:'New fish',c:PRICE.fish(m),k:'fish'};for(const g in m.act)if(m.act[g].done)return{t:'Reward from '+(g==='note'?'the bottle note':GIVERS.find(q=>q.id===g).n),go:1,f:()=>doClaim(g)};if(m.eggs>0&&m.tut>=4)return{t:m.eggs>1?`Hatch ${m.eggs} eggs`:'Hatch an egg',go:1,f:hatchUI};
 const L=['fish','bag','net','slot','fins','rib'].map(k=>[k,PRICE[k](m)]).filter(a=>a[1]!==null);const ac=PRICE.area(m),g=gate(m),d=dim(m);
 if(ac!==null&&g===null&&d===null&&m.glow>=ac)return{t:'Dive to '+AREAS[m.open].n,c:ac,go:1,f:()=>{if(buy(s,'area')){SND.buy();travel(m.open-1)}}};
 L.sort((a,b)=>a[1]-b[1]);const b=L.find(a=>a[1]<=m.glow)?L.filter(a=>a[1]<=m.glow).pop():L[0];if(!b)return ac!==null?{t:g!==null?'Calm '+BOSS[g].n:'Make this water shine',f:()=>open('map')}:null;const N={fish:'New fish',bag:'Bigger bag',net:NETS[Math.min(7,m.net+1)][0],slot:'Another kind of fish',fins:'Faster fins',rib:'Longer ribbon'};return{t:N[b[0]],c:b[1],k:b[0]}}
let nu=null;$('chip').onclick=()=>{wake();if(!nu||paused)return;if(nu.k){if(buy(s,nu.k))bought(nu.k);else SND.no()}else if(nu.f)nu.f();dirty=true;ui(true)};
const TIPS=['Drag anywhere to swim, or tap a spot to go there.','Keep gathering! Your shoal helps.','Your bag is filling. Swim to the bell to bank it.','Tap New fish to grow your shoal.','Draw a circle and cross your own bubbles.','Pop the bubbles your fish drop.'];
function tut(n){if(n>s.m.tut){s.m.tut=n;dirty=true;if(n===6){banner('You are a keeper now','Gather, loop, pop, bank. The sea gets brighter.');for(const g in s.m.act)if(!s.m.act[g].said)asks.push(g)}}}
function say(id,line,t=6.5){talk={id,line,t};const c=$('talk');c.querySelector('strong').textContent=GIVERS.find(q=>q.id===id).n;c.querySelector('span span').textContent=line;dirty=true}
$('talk').onclick=()=>{if(talk)talk.t=0};
function setBar(id,f){$(id).firstElementChild.style.width=`calc(${clamp(f,0,1)*100}% - ${f>=1?6:0}px)`}
const tx=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
function ui(){if(sheet)more();const m=s.m,w=s.w,S=s.S;
 if(m.tut===0&&(s.swam||0)>70)tut(1);if(m.tut===1&&s.bag>=S.cap*.8)tut(2);if(m.tut===3&&m.glow<PRICE.fish(m)&&s.bag>=S.cap*.8){}
 tx('glow',NUM(shownGlow));if(glowPop===1){glowPop=0;const g=$('glowp');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop')}$('pearlp').hidden=!m.pearls&&!Object.keys(m.charm).length;tx('pearls',''+m.pearls);
 setBar('bagb',s.bag/S.cap);$('bagb').classList.toggle('full',s.bag>=S.cap);tx('bagl',s.bag>=S.cap?'Bag full. Back to the bell':'Bag');tx('bagn',NUM(s.bag)+' / '+NUM(S.cap));const L=$('litb');L.hidden=m.tut<3;
 if(w.boss){L.classList.add('foe');setBar('litb',w.boss.hp/w.boss.max);tx('litl',BOSS[w.boss.a].n+'  '+'♥'.repeat(Math.max(0,w.boss.hearts)));tx('litn',Math.ceil(w.boss.time)+'s')}else{L.classList.remove('foe');const f=clamp((m.lit[w.a]||0)/LIT[w.a],0,1);setBar('litb',f);tx('litl',AREAS[w.a].n+(s.boonT>0?', '+s.boonN.toLowerCase()+' '+Math.ceil(s.boonT)+'s':''));tx('litn',m.full[w.a]?'Shining':Math.floor(f*100)+'% lit'+(!(s.boonT>0)&&w.a<8&&w.a+1===m.open?', then '+AREAS[w.a+1].n:''))}
 const tp=$('tip');tp.hidden=m.tut>=6||bannerT>0;if(tipFor!==m.tut&&m.tut<6){tipFor=m.tut}let T1=TIPS[m.tut]||'';if(m.tut===2&&s.bag>=S.cap)T1='Your bag is full. Swim to the bell to bank it.';if(m.tut===3&&m.glow<PRICE.fish(m))T1='Gather a little more, then bank it at the bell.';if(m.tut<6)tp.firstElementChild.textContent=T1;
 $('nav').hidden=m.tut<4||!!w.boss;nu=nextUp();const c=$('chip'),tk=talk&&talk.t>0&&!w.boss;$('talk').hidden=!tk;c.hidden=!nu||m.tut<3||!!w.boss||!!tk;if(nu){const ok=nu.go||nu.c!==undefined&&m.glow>=nu.c;c.classList.toggle('go',!!ok);c.classList.toggle('solo',nu.c===undefined);c.classList.toggle('pulse',!!(nu.go||m.tut===3)&&!!ok);c.querySelector('span').textContent=nu.t;c.querySelector('b').style.width=nu.c?clamp(m.glow/nu.c*100,0,100)+'%':'0';const em=nu.c!==undefined?price(nu.c):'';if(c._e!==em){c._e=em;c.querySelector('em').innerHTML=em}}
 if(dirty){dirty=false;const B=$('nav').querySelectorAll('i'),aff=['fish','bag','net','slot','fins','rib'].some(k=>{const q=PRICE[k](m);return q!==null&&q<=m.glow})||CHARMS.some(q=>!has(m,q[0])&&q[2]<=m.pearls);B[0].hidden=!aff;B[1].hidden=!m.eggs;B[2].hidden=!Object.values(m.act).some(a=>a.done);const ac=PRICE.area(m);B[3].hidden=!(ac!==null&&ac<=m.glow&&gate(m)===null&&dim(m)===null);B[4].hidden=true}
 if(tk)paint($('talk').querySelector('canvas'),()=>{g2.translate(0,4);person(talk.id,clock,talk.t>3)},talk.id==='twins'?1.9:2.2)}
function nextNeed(a){const m=s.m;if(!m.full[a])return 'Opens when this water shines';if(BOSS[a]&&!m.beat[a])return 'First calm '+BOSS[a].n;return m.glow>=AREAS[a+1].cost?'Swim in: '+NUM(AREAS[a+1].cost)+' glow':NUM(AREAS[a+1].cost)+' glow to open'}
function chatter(dt){const w=s.w,m=s.m;if(!w.boss&&!paused&&w.a<8){if(hyp(w.p.x-w.W/2,w.p.y-44)<44){w.gh=(w.gh||0)+dt;if(w.gh>.8){w.gh=-9;if(w.a+1<m.open){travel(w.a+1);return}if(buy(s,'area')){SND.buy();travel(m.open-1);return}toast(AREAS[w.a+1].n,nextNeed(w.a)+'.')}}else w.gh=0}if(talk){talk.t-=dt;if(talk.t<=0){talk=null;dirty=true}}if(w.boss||paused)return;const p=w.p;
 if(!talk&&asks.length&&bannerT<=0){const g=asks.shift(),q=qOf(m,g);if(q&&m.act[g]&&!m.act[g].said){m.act[g].said=true;say(g,q[2]);tone(300+GIVERS.findIndex(q=>q.id===g)*60,.1,{v:.08,w:'triangle'});tone(360+GIVERS.findIndex(q=>q.id===g)*60,.12,{v:.08,at:.12,w:'triangle'})}}
 for(const[id,X,Y]of givers())if(hyp(X-p.x,Y-p.y)<50){const a=m.act[id];if(a&&a.done)doClaim(id);else if(!talk&&(chatT<=0)){chatT=14;const q=qOf(m,id);if(a&&q){const[v,n]=qProg(m,id);say(id,`${q[2]} (${NUM(v)} of ${NUM(n)})`,5)}else say(id,BYE[id],4)}}chatT-=dt}
let chatT=0;const BYE={marla:'You did it, dear. Listen to them all singing.',twins:'We’re not arguing. We’re agreeing loudly.',ommo:'I have named a comma after you.',gruff:'Crust’s in the pot. Yours is the big bit.',nell:'I’m still not scared. But now it’s true.'};
/* reveal and other full cards */
function card(h){letgo();over={};paused=true;const o=$('over');o.className='';o.hidden=false;o.innerHTML=h;const b=o.querySelector('button');if(b)b.focus({preventScroll:true});return o}
function uncard(){over=null;eggAnim=null;fin=null;$('over').hidden=true;$('over').innerHTML='';paused=!!sheet;if(sheet)render(true);dirty=true;last=0;save()}
function eggArt(k,c='#ffd9ec'){E('#0003',0,20,14,4);E(c,0,0,15,19);E('#ffffff',-5,-7,4,6,.4);for(const[a,b,r]of[[5,-5,3],[-4,6,3.6],[7,7,2.4],[-9,-1,2]])E('#ff9ac4',a,b,r);if(k>0)LN('#7a3f62',1.8,()=>{g2.moveTo(-13,-1);g2.lineTo(-6,-6);g2.lineTo(-1,1);if(k>.4){g2.lineTo(5,-5)}if(k>.7)g2.lineTo(13,0)})}
function hatchUI(){if(s.m.eggs<1||s.w.boss)return;const r=hatch(s);if(!r)return;const o=card('<canvas width="560" height="560"></canvas><div id="hx" style="min-height:190px"><h2>Hatching…</h2><p>Tap to skip.</p></div>');over={esc:()=>{if(eggAnim&&!eggAnim.done)eggAnim.t=9;else uncard()}};eggAnim={r,t:0,o,c:o.querySelector('canvas'),done:false,k:0};o.onclick=e=>{if(e.target.closest('button'))return;if(eggAnim&&!eggAnim.done)eggAnim.t=9};save()}
const RC=['#bcd4e6','#8ff0c8','#7fc8ff','#e3a5ff','#ffd76a'];
function eggFrame(dt){const a=eggAnim;if(!a)return;a.t+=dt;const q=SP[SPI[a.r.id]],R1=q.r,len=1+R1*.22;if(!a.done&&(a.t*4|0)>a.k&&a.t<len){a.k=a.t*4|0;SND.crack()}
 if(a.t>=len&&!a.done){a.done=true;a.t=0;R1?SND.reveal(R1):SND.egg();const m=s.m,o=m.sp[q.id],inT=m.team.includes(q.id);$('hx').innerHTML=`<h2 class="r${R1}">${a.r.gild?'Gilded ':''}${q.n}</h2><p><b>${a.r.isNew?'New! ':a.r.up?`Rank ${o.r}! `:''}${RAR[R1]}</b>, ${q.c<3?COL[q.c].toLowerCase():'every colour'}. ${q.d}${!a.r.isNew&&!a.r.up?(a.r.pearl?' Already top rank, so here is a pearl.':` ${rankNeed(o.r)-o.n} more to rank ${o.r+1}.`):''}</p><button class="bt big" data-x="${m.eggs?'more':'ok'}">${m.eggs?`Next egg (${m.eggs})`:'Back to the water'}</button>${a.r.isNew&&!inT?'<button class="bt big alt" data-x="swap">Swap into my shoal</button>':''}${m.eggs?'<button class="bt big alt" data-x="ok">Back to the water</button>':''}`;$('hx').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='more')hatchUI();else if(b.dataset.x==='swap'){sel=q.id;swapOut(m);m.team.push(q.id);refresh(s);SND.buy();if(m.eggs){b.textContent=q.n+' is in your shoal';b.disabled=true;b.classList.add('no')}else uncard()}else uncard()};$('hx').querySelector('button').focus({preventScroll:true})}
 paint(a.c,()=>{if(!a.done){const k=a.t/len,w=calm?0:Math.sin(a.t*26)*k*.22;g2.rotate(w);g2.scale(3+k*.5,3+k*.5);if(R1>=2&&k>.5)glow(RC[R1],0,0,34,(k-.5)*1.6);eggArt(k)}else{const z=calm?1:Math.min(1,a.t*4),e=z<1?1+Math.sin(z*3.1)*.35:1;if(R1>=1||a.r.gild)for(let i=0;i<12;i++){const g=i/12*TAU+(calm?0:a.t*.35);g2.globalAlpha=.16+R1*.07;P(RC[a.r.gild?4:R1],0,0,Math.cos(g-.12)*134,Math.sin(g-.12)*134,Math.cos(g+.12)*134,Math.sin(g+.12)*134)}g2.globalAlpha=1;glow(RC[R1],0,0,100,.6);if(!calm&&a.t<1.2)for(let i=0;i<14+R1*8;i++){const g=i*2.4,d=a.t*(70+(i*37%90));g2.globalAlpha=clamp(1.2-a.t,0,1);E(i%2?RC[R1]:'#ffffff',Math.cos(g)*d,Math.sin(g)*d+a.t*a.t*40,4)}g2.globalAlpha=1;g2.translate(0,calm?0:Math.sin(a.t*2.4)*5);g2.scale(z*e*4.6,z*(2-e)*4.6);fishArt(q.id,(a.t*7|0)%4,{gold:s.m.sp[q.id].g})}},2)}
function offer(h='A gift in a bottle'){SND.event();const o=card(`<h2>${h}</h2><p>Pick one. It lasts 100 seconds.</p>${s.offer.map((q,i)=>`<button class="bt big" data-n="${i}" style="flex-direction:column;gap:0;min-height:68px">${q[1]}<small style="font-weight:600;font-size:14px">${q[2]}</small></button>`).join('')}`);o.onclick=e=>{const b=e.target.closest('button');if(!b)return;choose(s,+b.dataset.n);SND.buy();o.onclick=null;uncard()}}
function tideUI(){const o=card(`<h2>Start tide ${s.m.tide+1}?</h2><p>You keep every fish, charm, keepsake and page of the book. Glow, gear and the nine waters start again, worth 20% more.</p><button class="bt big" data-y="1">Let the tide turn</button><button class="bt big alt">Not yet</button>`);over.esc=uncard;o.onclick=e=>{const b=e.target.closest('button');if(!b)return;o.onclick=null;if(b.dataset.y){s=fresh(newTide(s.m));shownGlow=0;builtFor=null;clearFx();sheet='';$('sheet').hidden=true;snap();SND.win();banner('Tide '+s.m.tide,'The waters are dim again, but your shoal remembers.',4)}uncard()}}
const FIN=['The Long Quiet closes its eyes.','For a moment there is no sound at all.','Then one Pipfin hums. Then another.','Something enormous, very softly, hums back.','Marla rings the bell. All nine waters are alight.','The sea remembers how to sing. You taught it.'];
function finale(){if(over)uncard();sheet='';$('sheet').hidden=true;const o=card('<canvas id="fc"></canvas><p></p>');o.className='fin';fin={t:0,i:-1,c:$('fc'),o};fin.c.width=cv.width;fin.c.height=cv.height;o.onclick=e=>{if(!e.target.closest('button')&&fin)fin.t=Math.max(fin.t,(fin.i+1)*3.6)};save()}
function finFrame(dt){const f=fin;if(!f)return;f.t+=dt;const i=Math.min(FIN.length,f.t/3.6|0);if(i!==f.i){f.i=i;if(i<FIN.length){f.o.querySelector('p').textContent=FIN[i];if(i>1)tone(nt(i*2),1.4,{v:.12});if(i===3)SND.whale();if(i===4)SND.win()}else{const m=s.m;delete m.fin;save();f.o.insertAdjacentHTML('beforeend',`<h2>The sea is singing</h2><p style="font-size:16px">${own(m)} of ${SP.length} kinds of fish, ${keepN(m)} of 18 keepsakes, ${NUM(m.cnt.nets||0)} loops, best combo ${m.best.combo}.</p><button class="bt big" data-k="1">Keep swimming</button><button class="bt big alt" data-k="2">Start a new tide</button>`);f.o.querySelector('p').textContent='';f.o.onclick=e=>{const b=e.target.closest('button');if(!b)return;f.o.onclick=null;uncard();if(b.dataset.k==='2')tideUI();else banner('The sea is yours','Bosses, eggs and notes are still waiting. A new tide is in the menu.',4);if(b.dataset.k!=='2'&&s.offer)offer('Pick a gift')}}}
 const c=f.c,q=c.getContext('2d'),k=Math.min(c.width/400,c.height/645),h=c.height/k,wd=c.width/k,b=clamp((f.t-6)/9,0,1);q.setTransform(k,0,0,k,0,0);const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgb(${20+b*60},${18+b*130},${50+b*130})`);g.addColorStop(1,`rgb(${10+b*20},${12+b*60},${36+b*80})`);q.fillStyle=g;q.fillRect(0,0,wd,h);on(q,()=>{const t=f.t,cx=wd/2,cy=h*.38;if(b>0)for(let i=0;i<9;i++){const a=i/9*TAU+t*.05;g2.globalAlpha=b*.16;P('#fff3c0',cx,cy,cx+Math.cos(a-.12)*600,cy+Math.sin(a-.12)*600,cx+Math.cos(a+.12)*600,cy+Math.sin(a+.12)*600)}g2.globalAlpha=1;glow('#ffe9a8',cx,cy,170,.2+b*.7);
  g2.save();g2.translate(cx,cy+10);g2.scale(1.25,1.25);bossArt({a:8,x:0,y:0,r:50,st:'rest',hp:1-b,max:1,g:0,hit:0,seg:[]},t);g2.restore();const n=Math.floor(clamp((t-6)*7,1,84));for(let i=0;i<n;i++){const id=SP[i%SP.length].id,r=88+(i%7)*13,a=t*(.55-.04*(i%7))+i*2.399,S0=fishSpr(id,s.m.sp[id]&&s.m.sp[id].g),X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r*1.02;g2.save();g2.translate(X,Y);g2.scale(Math.sin(a)>0?.72:-.72,.72);g2.drawImage(S0[(t*8+i|0)%4],-29,-23,58,46);g2.restore()}keeper({x:cx,y:cy+150+Math.sin(t)*5,vx:0,vy:0,face:1},t,{mood:'joy'})})}
if(welcome>0||note){const w0=welcome;s.m.glow+=w0;s.m.total+=w0;shownGlow=s.m.glow;if(w0>0){const mn=Math.floor(Math.min(gap,T.awayCap)/60);const o=card(`<canvas width="300" height="300"></canvas><h2>Welcome back</h2><p>Your shoal kept gathering for ${mn>=60?Math.floor(mn/60)+' h '+(mn%60?mn%60+' min':''):mn+' min'} and brought home</p><h2 style="color:#ffe08a">${NUM(w0)} glow</h2><button class="bt big">Dive in</button>`);paint(o.querySelector('canvas'),()=>{const L=s.m.team;L.forEach((id,i)=>{g2.save();const a=i/L.length*TAU;g2.translate(Math.cos(a)*42,Math.sin(a)*36);g2.scale(1.1,1.1);fishArt(id,i);g2.restore()});keeper({x:0,y:4,vx:0,vy:0,face:1},1,{mood:'joy'})},2.1);o.onclick=e=>{if(e.target.closest('button')){o.onclick=null;SND.buy();uncard();resume()}};over.esc=()=>o.querySelector('button').click()}else banner('Fresh start',note,5)}

/* ---------- the loop ---------- */
let saveT=10;
function tick(dt){clock+=dt;
 if(!paused){if(freeze>0)freeze-=dt;else{acc=Math.min(acc+dt,.05);seek(dt);const[a,b]=input();while(acc>=1/60){step(s,a,b,1/60);acc-=1/60;if(s.ev.length)events();if(paused)break}}
  shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);flash2=Math.max(0,flash2-dt*1.4);comboPop=Math.max(0,comboPop-dt*5);bellHit=Math.max(0,bellHit-dt*.8);gulp=Math.max(0,gulp-dt*6);moodT-=dt;
  const c=want(),k=1-Math.exp(-5.5*dt);cam.x+=(c.x-cam.x)*k;cam.y+=(c.y-cam.y)*k;
  for(const b of bits){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.95;b.vy=b.vy*.95+b.g*dt}for(const o of nums)o.t-=dt;for(const o of nets)o.t-=dt;for(const o of pings)o.t-=dt;for(const o of motes){o.t+=dt*2.3;if(o.t>=1){gulp=1;o.dead=1}}
  const cut=L=>{let j=0;for(const o of L)if(o.t>0&&!o.dead||(L===motes&&!o.dead))L[j++]=o;L.length=j};cut(bits);cut(nums);cut(nets);cut(pings);cut(motes);
  sumT-=dt;if(sumT<=0){sumT=.42;if(sum>=1){num(s.w.p.x+18,s.w.p.y-34,'+'+NUM(sum),'#ffe9b0',15,.75);sum=0}}
  chatter(dt);if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').className=''}else if(banners.length&&toastT<=0){const[a,b,t]=banners.shift();bannerT=t;$('banner').querySelector('strong').textContent=a;$('banner').querySelector('span').textContent=b;$('banner').className='on'}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').className=''}else if(toasts.length&&bannerT<=0){const[a,b,pic]=toasts.shift(),e=$('toast');toastT=3;e.innerHTML=`<div>${pic?'<canvas width="80" height="80"></canvas>':''}<span><strong></strong><span></span></span></div>`;e.querySelector('strong').textContent=a;e.querySelector('span span').textContent=b;if(pic)pic(e.querySelector('canvas'));e.className='on'}
  shownGlow+=(s.m.glow-shownGlow)*Math.min(1,dt*7);if(Math.abs(s.m.glow-shownGlow)<1)shownGlow=s.m.glow;saveT-=dt;if(saveT<=0){saveT=5;save()}}
 music();if(eggAnim)eggFrame(dt);if(fin)finFrame(dt);uiT-=dt;if(uiT<=0){uiT=.09;ui();hudH=$('hud').offsetHeight;footH=$('foot').offsetHeight}}
let fail=0;function frame(now){fit();const dt=last?clamp((now-last)/1000,0,.05):.016;last=now;try{tick(dt);if(!sheet&&!(fin&&fin.t>.5))draw();fail=0}catch(e){if(fail++<3)console.error(e)}requestAnimationFrame(frame)}
s.ev=s.ev.filter(e=>e[0]==='ask');fit();snap();if(!opt.seen&&s.m.tut>=6&&!welcome)banner(AREAS[s.m.area].n,AREAS[s.m.area].tip,3.4);
/* an ending the player has not seen yet comes first, then a gift not chosen yet */
function resume(){if(s.m.fin)finale();else if(s.offer)offer('Pick a gift')}
if(!over)resume();
requestAnimationFrame(frame);

/* own.js */
// Shoal keeper: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 mirror:true,
 button:'#mute',
 muted:()=>opt.mute,
 still:'#sheet, #over.fin', // a gift card opens in the middle of steering, so a stroke must not change the game there
 tell:()=>`In ${AREAS[s.m.area].n}, water ${s.m.area+1} of ${AREAS.length}. ${s.m.shoal} fish follow them, of ${Object.keys(s.m.sp).length} kinds. ${Object.keys(s.m.beat).length} big ones beaten.`,
 // it swims rings around the ripest blooms, pops the bubbles, and rings the bell with a full bag
 show:(()=>{let kept=null,steer=null,card=null,plan=null,nets=0;
  const clean=()=>{clearFx();letgo();toasts=[];banners=[];bannerT=toastT=0;asks=[];talk=null;qReady=null;freeze=shake=flash=flash2=sum=0;$('banner').className=$('toast').className='';builtFor=null;dirty=true;shownGlow=s.m.glow},
   sea=()=>{const m=freshMeta();Object.assign(m,{tut:9,shoal:20,slots:4,team:['pip','spa','gar','tid'],net:2,bag:4,fins:4,rib:5,evs:{}});for(const k of m.team)m.sp[k]={r:2,n:0};s=fresh(m);const w=s.w;w.p.y-=90;w.evT=9;w.foeT=16;s.ev.length=0;plan=null;nets=0},
   // the best ring to swim from here: many ripe blooms inside, not far, and no boulder in the way
   ring=()=>{const w=s.w,p=w.p;let best=null,top=-1;for(let i=0;i<26;i++){const b=pick(w.beds),r=rr(56,92),x=clamp(b.x,r+24,w.W-r-24),y=clamp(b.y,r+34,w.H-r-60);if(w.rocks.some(o=>Math.abs(hyp(o.x-x,o.y-y)-r)<o.r+22))continue;let n=0;for(const q of w.beds)if(q.g>.6&&hyp(q.x-x,q.y-y)<r)n+=q.g;const v=n/(hyp(x-p.x,y-p.y)+210);if(v>top){top=v;best={x,y,r}}}
    if(!best)return null;best.d=(p.x-best.x)*p.vy-(p.y-best.y)*p.vx<0?-1:1;best.t=w.t;best.n=s.m.cnt.nets||0;return best},
   swim=()=>{const w=s.w,p=w.p,e=w.ev,to=(x,y)=>{goal={x,y,best:1e9,idle:0};return toGoal()};
    if(plan&&((s.m.cnt.nets||0)>plan.n||w.t-plan.t>9)){nets++;plan=null}
    if(!plan){if(s.bag>s.S.cap*.9)return to(w.bell.x,w.bell.y-34);if(e&&e.k==='gild')return to(e.x,e.y);
     const o=w.toks.filter(o=>o.t>1&&hyp(o.x-p.x,o.y-p.y)<250).concat(w.stars.filter(o=>o.f<.6)).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0];if(o&&nets%3)return to(p.x+(o.x-p.x)*3,p.y+(o.y-p.y)*3);
     plan=ring();if(!plan)return to(w.W/2,w.H/2)}
    const f=w.foes.find(f=>hyp(f.x-plan.x,f.y-plan.y)<plan.r+70);if(f){plan.x+=(f.x-plan.x)*.02;plan.y+=(f.y-plan.y)*.02}
    const g=Math.atan2(p.y-plan.y,p.x-plan.x),far=hyp(p.x-plan.x,p.y-plan.y)>plan.r*1.5,a=g+plan.d*(far?.9:.8);return to(plan.x+Math.cos(a)*plan.r*1.06,plan.y+Math.sin(a)*plan.r*1.06).map((v,i,l)=>v/(hyp(l[0],l[1])||1))};
  return{
   start(){kept=s;card=[over,paused,$('over').hidden];over=null;paused=false;$('over').hidden=true;steer=input;input=swim;sea();clean();fit();snap()},
   step(){if(s.w.ev&&s.w.ev.k==='bottle')s.w.ev=null;if(s.offer)s.offer=null;if(s.m.eggs>3)s.m.eggs=0},
   // somebody new swims on from the very same spot, with five small fish and an empty bag. Anybody else is back where they were
   end(){const p=s.w.p,beds=s.w.beds,c=cam;input=steer;s=kept;kept=null;const first=!s.m.total&&!s.m.tut&&!card[0];if(first){const q=s.w.p;q.x=p.x;q.y=p.y;q.face=p.face;s.w.beds=beds;s.w.fish=[];refresh(s)}
    clean();[over,paused]=card;$('over').hidden=card[2];last=0;if(first)cam=c;else snap();if(!first&&!over)banner(AREAS[s.m.area].n,AREAS[s.m.area].tip,3.4)}}})()
});

})()