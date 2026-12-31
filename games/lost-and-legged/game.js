/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: the rules. No page access. Seeded, fixed steps, runs alone in Node. */
const KY=.8,W=420,D=860,TAU=Math.PI*2;
const TIER=['Everyday','Odd','Rare','Legend'];
/* families: what living with them (or carrying them) changes */
const FAM={
 plain:{n:'Plain Folk',q:'Calm. Three of them make everyone else pay 15% more.',c:'#b9814a'},
 howl:{n:'Howlers',q:'Screams when touched. Thieves freeze. So does your luck, if you take one.',c:'#e8613c'},
 bolt:{n:'Bolters',q:'Quick to carry. Wriggles free if stolen and runs home.',c:'#2f9e8f'},
 hide:{n:'Hiders',q:'Hides the case on each side of it from thieves.',c:'#7d8f4e'},
 charm:{n:'Charmers',q:'Now and then talks a case off the ring, for free.',c:'#e27a9c'},
 grump:{n:'Grumps',q:'Heavy and rich. Takes twice as long to lift.',c:'#66758a'},
 nest:{n:'Nesters',q:'Pays more the longer it sits, up to double.',c:'#d79a2b'},
 own:{n:'Yours',q:'It knows you.',c:'#3aa35c'}};
/* id: name, family, tier, price, pay a minute, weight 0-2, first hall, line on the tag */
const CASES={
 jane:['Plain Jane','plain',0,6,15,0,0,'Contains one sensible cardigan.'],
 colin:['Carry-On Colin','plain',0,9,20,0,0,'Fits in the overhead bin. Says so a lot.'],
 tweed:['Tweed Ted','plain',1,40,39,0,0,'Smells of toast and trains.'],
 mo:['Manila Mo','plain',1,50,48,0,1,'Full of forms. Loves forms.'],
 best:['Sunday Best','plain',2,210,93,1,1,'Only comes out for weddings.'],
 faith:['Old Faithful','plain',3,790,232,1,2,'Has been lost since 1931. Enjoys it.'],
 squeak:['Squeaky Zip','howl',0,8,17,0,0,'Needs oil. Or an audience.'],
 kazoo:['Kazoo Case','howl',0,12,23,0,0,'Forty kazoos. No survivors.'],
 tess:['Trumpet Tess','howl',1,50,46,0,1,'Practices at night. Your night.'],
 yodel:['Yodel Bag','howl',1,60,53,0,2,'Three hills away, someone answers.'],
 olga:['Opera Olga','howl',2,240,102,1,1,'It is over when she says so.'],
 brass:['Full Brass','howl',3,865,248,1,3,'A whole marching band, folded.'],
 gym:['Gym Rat','bolt',0,8,17,0,0,'Has never skipped leg day.'],
 sprint:['Sprinty Sack','bolt',0,12,22,0,0,'Left before it arrived.'],
 nick:['Quick Nick','bolt',1,45,44,0,1,'Already packed for tomorrow.'],
 skate:['Skate Bag','bolt',1,55,51,0,3,'Knees: scraped. Regrets: none.'],
 flash:['Overnight Flash','bolt',2,230,98,0,2,'You blinked. That was it.'],
 gone:['Already Gone','bolt',3,815,236,0,4,'Its tag says “ha”.'],
 beige:['Beige Bag','hide',0,9,18,0,1,'You looked right at it just now.'],
 curtain:['Curtain Case','hide',0,13,24,0,1,'Draws itself.'],
 fern:['Fern Trunk','hide',1,50,47,0,1,'Mostly fern. Partly trunk.'],
 shy:['Shy Wardrobe','hide',1,60,54,1,2,'Will come out when it is ready.'],
 nota:['Not A Suitcase','hide',2,250,104,0,2,'The nose is fake. Do not say it.'],
 nothing:['Nothing To See','hide',3,840,240,0,3,'Move along.'],
 hattie:['Hatbox Hattie','charm',0,11,19,0,2,'Winks at trolleys.'],
 candy:['Candy Tin','charm',0,14,25,0,2,'Take one. It takes one back.'],
 clutch:['Sweet Clutch','charm',1,55,48,0,2,'Has your number. Has all numbers.'],
 letters:['Love Letters','charm',1,65,55,0,3,'To whom it may concern: hello.'],
 velvet:['Velvet Vic','charm',2,260,105,0,3,'Softly spoken. Softly everything.'],
 throb:['The Heartthrob','charm',3,910,255,0,4,'Whole carousels have stopped.'],
 kevin:['Heavy Kevin','grump',0,16,32,2,3,'It is not bricks. It is one brick.'],
 tina:['Toolbox Tina','grump',0,20,38,2,3,'Will fix you.'],
 strong:['Sergeant Safe','grump',1,80,75,2,3,'Forgot its own number. Will not say.'],
 anvil:['Anvil Case','grump',1,90,83,2,3,'The case is lighter than the anvil. Just.'],
 bruno:['Upright Bruno','grump',2,340,154,2,3,'A piano. Do not mention stairs.'],
 vault:['The Vault','grump',3,1150,360,2,4,'Inside is a smaller, angrier vault.'],
 box:['Box In A Box','nest',0,12,17,0,4,'Guess what is in it.'],
 pete:['Parcel Pete','nest',0,16,22,0,4,'Do not shake Pete.'],
 eggs:['Egg Carton','nest',1,60,42,0,4,'Something is tapping.'],
 dolls:['Doll Trunk','nest',1,75,49,1,4,'They all have opinions.'],
 max:['Matryoshka Max','nest',2,280,94,1,4,'Max. Max. Max. Max. Max.'],
 down:['All The Way Down','nest',3,960,225,1,5,'Boxes. It is boxes.'],
 mine:['Your own case','own',3,0,0,0,9,'Green. Mended corner. Yours.']};
const C={};for(const k in CASES){const [n,fam,tier,price,rate,wt,hall,line]=CASES[k];C[k]={id:k,n,fam,tier,price,rate,wt,hall,line}}
const IDS=Object.keys(C).filter(k=>k!=='mine');
/* what may be on the back of a tag. The chances shown in the book are read from here */
const STICK=[{n:'No sticker',x:1,p:60},{n:'Fragile',x:1.5,p:22},{n:'Priority',x:2,p:12},{n:'First Class',x:3,p:5},{n:'Golden Wing',x:5,p:1}],PITY=7;
/* how often each tier comes out of the chute, hall by hall. A Rare at least every RAREBY cases from hall 2 on */
const ODDS=[[74,26,0,0],[58,33,9,0],[49,36,14,1],[41,38,19,2],[35,39,22,4],[29,38,27,6]],RAREBY=16;
const WHO={
 pim:{n:'Pim',sp:104,pat:5,shut:.25,taste:0,nap:.05,line:'Sorry! Sorry. Sorry.',habit:'Drops everything if you run at them.'},
 val:{n:'Madame Valise',sp:112,pat:8,shut:.55,taste:2,nap:0,line:'That was already mine, darling.',habit:'Only wants the dearest. Quick with the shutter.'},
 lul:{n:'Captain Lull',sp:138,pat:7,shut:.1,taste:1,nap:.8,line:'Zzz… cleared for… hey!',habit:'Asleep, mostly. Fast and cross when woken.'},
 bar:{n:'Old Barrow',sp:142,pat:9,shut:.25,taste:1,nap:.15,line:'Mind your ankles.',habit:'Fast in a line. Turns like a ship.'},
 mop:{n:'Mopsy',sp:118,pat:8,shut:.3,taste:1,nap:0,line:'I just DID this floor.',habit:'Mops. The floor stays wet behind them.'},
 lef:{n:'Left',sp:122,pat:6,shut:.2,taste:0,nap:0,line:'It was Right.',habit:'One waves. The other one takes.'},
 rig:{n:'Right',sp:122,pat:6,shut:.2,taste:1,nap:0,line:'It was Left.',habit:'One waves. The other one takes.'},
 nan:{n:'Nan Frost',sp:108,pat:12,shut:.7,taste:2,nap:.1,line:'You look cold, thief.',habit:'Never gives up a chase. Shutter down, kettle on.'},
 zip:{n:'Zip',sp:158,pat:6,shut:.15,taste:1,nap:0,line:'Too slow! Wait, too fast!',habit:'On skates. Cannot stop.'},
 hed:{n:'Head Porter Grandlay',sp:128,pat:11,shut:.5,taste:3,nap:0,line:'There are rules.',habit:'One whistle and every porter comes running.'}};
/* halls. bays: who, x, y, radius, mouth angle */
const U=-Math.PI/2,N=Math.PI/2;
const HALL=[
 {n:'Arrivals',rule:'Everything lost ends up here.',rx:74,ry:74,cx:210,cy:432,who:[['pim',76,172,62,.95],['val',344,172,62,2.2]],fam:['plain','howl','bolt'],ev:['call','stray'],ticket:600,every:34,slots:4},
 {n:'Red-Eye Wing',rule:'Porters nap here. You tiptoe past. A dash wakes them.',rx:78,ry:66,cx:210,cy:440,who:[['lul',76,168,62,.95],['bar',344,168,62,2.2],['pim',22,430,60,0]],fam:['plain','howl','bolt','hide'],ev:['dark','call','gold','stray'],ticket:2400,every:30,slots:4},
 {n:'Monsoon Gate',rule:'The roof leaks. Wet floor slides. For everyone.',rx:66,ry:84,cx:210,cy:420,who:[['mop',76,172,62,.95],['val',344,172,62,2.2],[['lef','rig'],398,470,60,Math.PI]],fam:['plain','howl','bolt','hide','charm'],ev:['leak','wrong','call','gold'],ticket:5500,every:27,slots:4,wet:1},
 {n:'Cold Connection',rule:'Ice blocks are cheap. Thaw one at home to see who is in it.',rx:76,ry:72,cx:210,cy:436,who:[['nan',76,168,62,.95],['bar',344,168,62,2.2],['zip',22,470,60,0]],fam:['plain','howl','bolt','hide','charm','grump'],ev:['wrong','check','stray','gold','rush'],ticket:9500,every:25,slots:5,ice:1},
 {n:'The Long Walk',rule:'Moving walkways. Ride with them, not against.',rx:62,ry:86,cx:210,cy:425,who:[['zip',76,168,62,.95],['mop',344,168,62,2.2],[['lef','rig'],22,450,58,0]],fam:['plain','howl','bolt','hide','charm','grump','nest'],ev:['dark','rush','check','gold','wrong'],ticket:16000,every:23,slots:5,walk:1},
 {n:'Terminal Zero',rule:'Every hall at once. The Head Porter changes the weather.',rx:76,ry:76,cx:210,cy:440,who:[['hed',76,166,64,.95],['val',344,166,62,2.2],['lul',22,455,60,0],['zip',398,455,60,Math.PI]],fam:['plain','howl','bolt','hide','charm','grump','nest'],ev:['dark','leak','wrong','check','gold','rush'],ticket:0,every:22,slots:5,mix:1}];
/* work on the flap board: key, count, words, extra gift */
const JOBS=[
 [['claim',1,'Catch a case',5],['scoop',6,'Scoop up brass',8],['own',3,'Fill 3 spots',10],['guard',1,'Stop a thief',15,'whistle'],['steal',1,'Take a porter’s case',20],['buy',2,'Pay for 2 upgrades',25],['set',1,'Seat 3 of a family',40],['guard',2,'Stop 2 thieves',40],['own',6,'Fill 6 spots',50],['steal',2,'Take 2 cases',50],['ticket',1,'Pay for a ticket',0]],
 [['own',3,'Fill 3 spots',15],['sneak',1,'Rob a napping one',40,'decoy'],['fam:hide',1,'Seat a Hider',40],['slam',1,'Slam it on a porter',60],['rate',500,'Make 500 a minute',80],['steal',2,'Take 2 cases',90],['tier:2',1,'Seat a Rare',120],['rate',1100,'Make 1100 a minute',150],['ticket',1,'Pay for a ticket',0]],
 [['own',4,'Fill 4 spots',20],['fam:charm',1,'Seat a Charmer',40],['slip',1,'See a porter slip',60,'sign'],['charm',1,'Let a Charmer work',80],['steal',3,'Take 3 cases',130],['tag',4,'Seat 4 stickers',160],['guard',3,'Stop 3 thieves',160],['set',1,'Seat 3 of a family',200],['rate',2600,'Make 2600 a minute',250],['ticket',1,'Pay for a ticket',0]],
 [['thaw',1,'Thaw an ice block',50],['fam:grump',1,'Seat a Grump',80,'trolley'],['guard',2,'Stop 2 thieves',120],['steal',3,'Take 3 cases',180],['thaw',2,'Thaw 2 more',200],['tier:2',4,'Seat 4 Rares',260],['rate',4500,'Make 4500 a minute',350],['ticket',1,'Pay for a ticket',0]],
 [['own',5,'Fill 5 spots',50],['ride',2,'Take 2 by walkway',120,'bell'],['fam:nest',2,'Seat 2 Nesters',150],['clean',2,'2 in a row, no bump',220],['slam',2,'Slam it on 2 porters',260],['set',2,'Have 2 family sets',320],['tag',6,'Seat 6 stickers',380],['rate',6000,'Make 6000 a minute',450],['ticket',1,'Pay for a ticket',0]],
 [['own',5,'Fill 5 spots',60],['fromhed',1,'Rob the Head Porter',200,'umbrella'],['guard',3,'Stop 3 thieves',260],['set',2,'Have 2 family sets',300],['tier:3',1,'Seat a Legend',400],['steal',4,'Take 4 cases',450],['fromhed',2,'Rob the boss twice',500],['rate',7500,'Make 7500 a minute',900],['mine',1,'Get your own case',0]]];
const TOOLS={
 whistle:{n:'Whistle',q:'Porters near you freeze for 2 seconds.',cd:16},
 decoy:{n:'Paper case',q:'Porters run after it instead of you or yours.',cd:22},
 sign:{n:'Wet floor',q:'Spills a puddle behind you. Porters slip.',cd:16},
 trolley:{n:'Trolley',q:'5 seconds at full speed, whatever you carry.',cd:24},
 bell:{n:'Butler bell',q:'The dearest case you can pay for hops off the ring to you.',cd:20},
 umbrella:{n:'Umbrella',q:'For 8 seconds one bump bounces off.',cd:24}};
/* ticket stubs: one of three at each transfer, kept for good */
const STUBS={
 heels:['Spring heels','Dash again 40% sooner.'],arms:['Long arms','Claim and lift 40% faster.'],soles:['Soft soles','Nappers sleep on, even if you run.'],
 pocket:['Deep pockets','Brass flies to you from anywhere in your bay.'],flyer:['Frequent flyer','Everything on the ring costs 20% less.'],
 look:['Second look','Every tag is drawn twice. You keep the better one.'],back:['Strong back','Carrying slows you half as much.'],
 mat:['Door mat','Thieves trip as they walk into your bay.'],kin:['Small families','A family set needs 2, not 3.'],
 stare:['Hard stare','Porters give up a chase in half the time.'],rug:['Bigger rug','Start every hall with 2 more spots.'],
 polish:['Shiny buttons','All brass is worth 25% more.']};
const STANDS=[{k:'room',n:'Rug maker',q:'one more spot',cost:[14,60,190,480,1000],x:44,y:812},{k:'shut',n:'Winder',q:'longer shutter',cost:[25,170,700],x:102,y:842},{k:'shoe',n:'Shoe shine',q:'run faster',cost:[30,190,760],x:318,y:842},{k:'shine',n:'Polisher',q:'brass worth more',cost:[40,240,900],x:376,y:812}];
/* people who come looking for one case. Give it back and their card is yours for good: +5% brass each */
const OWNERS=[
 ['tweed','Mr. Alder','He read to me from inside it. Long story. Seven chapters.'],['kazoo','Dot, age 9','The concert is TODAY.'],
 ['tess','Coach Rimsky','We lost the final without her. We also lose with her.'],['fern','Aunt Petal','It needs watering. So do I, a little.'],
 ['shy','Bram','I was in there too, once. It is roomy.'],['clutch','Ms. Okafor','My keys are in it. All my keys. Since 2009.'],
 ['strong','A bank, politely','We would rather not say how it got out.'],['nota','Agent Plum','I never had a suitcase. Thank you for finding it.'],
 ['olga','Maestro Fenn','She was the quiet one of the family.'],['eggs','Farmer Joon','Oh good. They have not hatched. Oh. Oh no.'],
 ['bruno','Little Sal','I am supposed to be practicing.'],['max','Grandma Vee','Count them for me. There should be nine.']];
const FLIP=5.2;/* how long the shutter stays down */

/* ---- small helpers */
const hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,angd=(a,b)=>{let d=(a-b)%TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d};
const rnd=s=>{let t=s.r=(s.r+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)],roll=(s,ws)=>{let t=0;for(const x of ws)t+=x;t*=rnd(s);for(let i=0;i<ws.length;i++)if((t-=ws[i])<0)return i;return 0};
const has=(s,k)=>s.m.stubs.includes(k),say=(s,k,o)=>{s.ev.push({k,...o})};
const lapUp=s=>Math.min(3,s.m.lap-1);

/* ---- meta: what is saved */
const fresh=(seed=1)=>({v:1,seed,lap:1,hall:0,brass:0,bay:[],theirs:null,up:{room:0,shut:0,shoe:0,shine:0},paid:{},job:0,jn:0,stubs:[],tools:[],tool:'',led:{},dry:0,rdry:0,thanks:[],fin:0,ends:0,buddy:0,n:{},met:[],taught:0,t:0,mix:null});
const num=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const mendCase=c=>c&&typeof c==='object'&&C[c.d]&&c.d!=='mine'?{d:c.d,st:Math.floor(num(c.st,0,4,0)),sat:num(c.sat,0,9999,0),pile:num(c.pile,0,1e5,0),rib:c.rib?1:0,bud:c.bud?1:0,ice:num(c.ice,0,60,0)}:null;
const mend=o=>{const m=fresh(1);if(!o||typeof o!=='object'||o.v!==1)return null;
 m.seed=Math.floor(num(o.seed,-2147483648,2147483647,1));m.lap=Math.floor(num(o.lap,1,999,1));m.hall=Math.floor(num(o.hall,0,5,0));m.brass=num(o.brass,0,1e9,0);
 if(Array.isArray(o.bay))m.bay=o.bay.map(mendCase).filter(Boolean).slice(0,10);
 if(Array.isArray(o.theirs))m.theirs=o.theirs.map(b=>Array.isArray(b)?b.map(mendCase).filter(Boolean).slice(0,6):[]);
 for(const q of STANDS){m.up[q.k]=Math.floor(num(o.up&&o.up[q.k],0,q.cost.length,0));const p=num(o.paid&&o.paid[q.k],0,1e6,0);if(p)m.paid[q.k]=p}{const p=num(o.paid&&o.paid.ticket,0,1e6,0);if(p)m.paid.ticket=p}
 m.job=Math.floor(num(o.job,0,JOBS[m.hall].length-1,0));m.jn=num(o.jn,0,1e9,0);
 const only=(a,t)=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&t[x]))]:[];
 m.stubs=only(o.stubs,STUBS);m.tools=only(o.tools,TOOLS);m.tool=m.tools.includes(o.tool)?o.tool:m.tools[0]||'';m.met=only(o.met,WHO);
 m.thanks=Array.isArray(o.thanks)?[...new Set(o.thanks.filter(x=>Number.isInteger(x)&&OWNERS[x]))]:[];
 if(o.led&&typeof o.led==='object')for(const k of IDS)if(o.led[k]&&typeof o.led[k]==='object')m.led[k]={n:Math.floor(num(o.led[k].n,0,1e6,0)),s:Math.floor(num(o.led[k].s,0,31,0))};
 if(o.n&&typeof o.n==='object')for(const k in o.n)if(/^[a-z]{2,12}$/.test(k))m.n[k]=num(o.n[k],0,1e9,0);
 m.owe=num(o.owe,0,1e5,0);m.dry=Math.floor(num(o.dry,0,99,0));m.rdry=Math.floor(num(o.rdry,0,99,0));m.fin=Math.floor(num(o.fin,0,3,0));m.ends=Math.floor(num(o.ends,0,999,0));m.taught=Math.floor(num(o.taught,0,99,0));m.t=num(o.t,0,1e9,0);
 m.pend=o.pend===1||o.pend===2?o.pend:0;m.mix=mixOf(m);if(m.pend===2&&!o.offer)m.pend=0;m.offer=only(o.offer,STUBS).slice(0,3);return m};

/* ---- the ring: distance along it to a place */
const ringTable=h=>{const n=180,p=[];let L=0,px=0,py=0;for(let i=0;i<=n;i++){const a=i/n*TAU+Math.PI/2,x=h.cx+Math.cos(a)*h.rx,y=h.cy+Math.sin(a)*h.ry;if(i)L+=hyp(x-px,y-py);p.push([x,y,L]);px=x;py=y}return{p,L}};
const ringAt=(w,d)=>{const {p,L}=w.ring;d=((d%L)+L)%L;let i=Math.min(p.length-2,Math.floor(d/L*(p.length-1)));while(i>0&&p[i][2]>d)i--;while(i<p.length-2&&p[i+1][2]<d)i++;const a=p[i],b=p[i+1],t=(d-a[2])/(b[2]-a[2]||1);return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,tx:(b[0]-a[0])/(b[2]-a[2]),ty:(b[1]-a[1])/(b[2]-a[2])}};
const WALKS=()=>[{x:104,y0:262,y1:646,v:-88,w:18},{x:316,y0:262,y1:646,v:88,w:18}];
const BELT=23,GATE={x:210,y:26},gateOf=h=>h===4?{x:210,y:26}:GATE;

/* ---- one hall */
const rules=s=>{const h=HALL[s.m.hall],x=s.m.mix||{};return{wet:h.wet||x.wet,ice:h.ice||x.ice,walk:h.walk||x.walk,nap:s.m.hall===1||s.m.hall===5||x.nap,mix:h.mix}};
const roomOf=s=>Math.min(10,HALL[s.m.hall].slots+s.m.up.room+(has(s,'rug')?2:0));
const bay=(x,y,R,a,own,who)=>({x,y,R,a,own,who,shut:0,down:0,cd:0,slots:[],full:0});
const spots=(b,n,me)=>{const o=[];if(me){for(let i=0;i<7;i++){const a=b.a+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*.64;o.push([b.x+Math.cos(a)*(b.R-23),b.y+Math.sin(a)*(b.R-23)])}o.push([b.x-24,b.y+14],[b.x+24,b.y+14],[b.x,b.y-12]);return o.slice(0,n)}
 const side=b.x<40||b.x>W-40;if(side){const q=b.x<40?1:-1;return [[26,-32],[24,0],[26,32],[2,-14],[2,18],[8,-42]].slice(0,n).map(([x,y])=>[b.x+q*(x-4),b.y+y])}
 for(let i=0;i<5;i++){const a=b.a+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*.82;o.push([b.x+Math.cos(a)*(b.R-22),b.y+Math.sin(a)*(b.R-22)])}o.push([b.x,b.y+2]);return o.slice(0,n)};
let UID=1;
const mk=(d,at,x)=>({id:UID++,d,st:0,rev:1,own:-1,at,x:0,y:0,sat:0,pile:0,cg:2,rib:0,bud:0,ice:0,by:null,slot:-1,age:0,f:1,hop:0,...x});
const body=(x,y,o)=>({x,y,vx:0,vy:0,f:U,dash:0,dcd:0,stun:0,hold:null,inv:0,slip:0,step:0,...o});

const start=(m,opt={})=>{const s={m,r:m.seed|0,ev:[],w:null};open(s,opt);return s};
/* build the hall from what is saved. Whatever was in the air when the page closed is back with its owner */
const open=(s,{first}={})=>{const m=s.m,h=HALL[m.hall],w=s.w={t:0,cs:[],bays:[],rs:[],ring:ringTable(h),h,dir:1,off:0,spawn:.2,evt:null,evT:38,raidT:h.every*.8,idle:0,act:null,tp:0,pud:[],walks:[],stray:[],guest:null,insp:null,pads:[],tcd:0,shield:0,trol:0,jt:1,finT:0,fake:null,streak:0,fz:0,payT:0,rule:rules(s),fin:null,charmT:18,calm:12,slamHot:0};
 w.bays.push(bay(210,752,86,U,0,'you'));
 h.who.forEach(([k,x,y,R,a],i)=>{w.bays.push(bay(x,y,R,a,i+1,Array.isArray(k)?k[0]:k))});
 for(const b of w.bays)b.slots=spots(b,b.own?6:roomOf(s),!b.own);
 w.p=body(210,first?600:705);
 m.brass+=m.owe||0;m.owe=0;
 for(const c of m.bay){if(!c.ice&&!m.led[c.d])learn(s,c);if(w.cs.length>=roomOf(s))break;seatNow(s,mk(c.d,'sit',{...c,rev:1}),w.bays[0])}
 h.who.forEach(([k],i)=>{const b=w.bays[i+1],ks=Array.isArray(k)?k:[k];ks.forEach((q,j)=>w.rs.push(body(b.x+Math.cos(b.a)*(j?12:0)-j*12,b.y+Math.sin(b.a)*8+j*6,{k:q,bay:i+1,st:'home',t:1+rnd(s)*3+j*2,goal:null,shop:4+rnd(s)*9,nap:0,see:0,cross:0,home:0})));
  const kept=m.theirs&&m.theirs[i];if(kept&&kept.length)for(const c of kept)seatNow(s,mk(c.d,'sit',{...c,own:i+1}),b);else for(let j=0;j<(m.hall?4:3);j++)seatNow(s,mk(draw(s,WHO[ks[0]].taste),'sit',{own:i+1,st:rnd(s)<.18?1+roll(s,[6,3,1]):0}),b)});
 if(w.rule.wet)for(const [x,y,r] of [[92,340,26],[330,356,24],[150,610,24],[300,618,20]])w.pud.push({x,y,r,t:1e9});
 if(w.rule.walk)w.walks.push(...WALKS());
 if(!m.theirs)store(s);
 for(let i=0;i<(first?3:7);i++){const c=spawn(s,first?['jane','gym','colin'][i]:null);c.d0=0;c.go=first?[-.13,.17,.42][i]*w.ring.L:(i+.5)/8*w.ring.L;c.age=first?-24:i*2.4;if(first&&!i)c.free=1;place(w,c)}
 if(m.fin)finGo(s,m.fin);return s};
const seatNow=(s,c,b)=>{const i=freeSlot(s.w,b);if(i<0)return false;c.own=b.own;c.at='sit';c.slot=i;c.x=b.slots[i][0];c.y=b.slots[i][1];s.w.cs.push(c);return true};
const freeSlot=(w,b)=>{for(let i=0;i<b.slots.length;i++)if(!w.cs.some(c=>c.own===b.own&&c.slot===i&&(c.at==='sit'||c.at==='seat')))return i;return -1};
const mineSat=w=>w.cs.filter(c=>c.own===0&&c.at==='sit'),sitting=(w,o)=>w.cs.filter(c=>c.own===o&&c.at==='sit');
/* copy the hall into what is saved: cases on the move count as where they belong */
const store=s=>{const w=s.w,m=s.m,z=c=>({d:c.d,st:c.st,sat:Math.round(c.sat),pile:Math.round(c.pile*10)/10,rib:c.rib,bud:c.bud,ice:Math.ceil(c.ice)}),of=o=>w.cs.filter(c=>c.own===o&&c.d!=='mine'&&c.at!=='leave'&&c.at!=='ring').sort((a,b)=>(a.slot<0?99:a.slot)-(b.slot<0?99:b.slot));
 const l=of(0),n=roomOf(s);m.bay=l.slice(0,n).map(z);m.owe=l.slice(n).reduce((a,c)=>a+C[c.d].price,0);/* paid for, but no room: the price comes back */m.theirs=w.h.who.map((_,i)=>of(i+1).slice(0,6).map(z));m.seed=s.r;return m};

const draw=(s,taste=0)=>{const m=s.m,fams=HALL[m.hall].fam,o=ODDS[m.hall].slice();if(taste>1&&m.hall){o[2]*=1.7;o[1]*=1.3}let t=roll(s,o);
 for(;t>=0;t--){const l=IDS.filter(k=>C[k].tier===t&&C[k].hall<=m.hall&&fams.includes(C[k].fam));if(l.length)return pick(s,l)}return 'jane'};
const spawn=(s,force)=>{const w=s.w,m=s.m;let d=force||draw(s),x={};
 if(!force){if(w.evt&&w.evt.k==='wrong'){const l=IDS.filter(k=>C[k].tier===1+(m.hall>1?1:0)&&C[k].hall<=m.hall+1);if(l.length&&rnd(s)<.7)d=pick(s,l)}
  /* a job that needs a family brings it */
  const j=JOBS[m.hall][m.job];if(j&&j[0].startsWith('fam:')&&rnd(s)<.4){const f=j[0].slice(4),l=IDS.filter(k=>C[k].fam===f&&C[k].tier<2&&C[k].hall<=m.hall);if(l.length)d=pick(s,l)}
  if(j&&j[0]==='tier:2'&&rnd(s)<.12)d=pick(s,IDS.filter(k=>C[k].tier===2&&C[k].hall<=m.hall&&w.h.fam.includes(C[k].fam)));
  if(j&&j[0]==='set'&&rnd(s)<.35){const o=famCount(w),f=Object.keys(o).filter(k=>o[k]<needSet(s)&&w.h.fam.includes(k)).sort((a,b)=>o[b]-o[a])[0],l=IDS.filter(k=>C[k].fam===f&&C[k].tier<(m.hall>2?3:2)&&C[k].hall<=m.hall);if(l.length)d=pick(s,l)}
  if(j&&j[0]==='tier:3'&&rnd(s)<.05)d=pick(s,IDS.filter(k=>C[k].tier===3));
  /* last, so that nothing above can take the promised Rare away */
  if(m.hall&&m.rdry>=RAREBY-1&&C[d].tier<2){const l=IDS.filter(k=>C[k].tier===2&&C[k].hall<=m.hall&&w.h.fam.includes(C[k].fam));if(l.length)d=pick(s,l)}
  if(!C[d])d='tweed';m.rdry=C[d].tier>1?0:m.rdry+1;
  if(w.rule.ice&&rnd(s)<.3)x.ice=14}
 if(!C[d])d='tweed';const c=mk(d,'ring',{go:0,drop:.5,...x});place(w,c);w.cs.push(c);return c};
const place=(w,c)=>{const q=ringAt(w,c.go);c.x=q.x;c.y=q.y};
const ICEP=[18,32,60,120,180,240];
const priceOf=(s,c)=>{if(c.free||c.d==='mine')return 0;let p=c.ice?ICEP[s.m.hall]:C[c.d].price;const e=s.w.evt&&s.w.evt.k;if(e==='call'||e==='wrong')p*=.5;if(c.gold)p*=.6;if(has(s,'flyer'))p*=.8;return Math.max(1,Math.round(p))};
const needSet=s=>has(s,'kin')?2:3;
const famCount=w=>{const o={};for(const c of w.cs)if(c.own===0&&c.at==='sit'&&!c.ice)o[C[c.d].fam]=(o[C[c.d].fam]||0)+1;return o};
const sets=s=>{const o=famCount(s.w),n=needSet(s);return Object.keys(o).filter(k=>o[k]>=n)};
const mult=s=>1+.2*s.m.up.shine+.05*s.m.thanks.length+(has(s,'polish')?.25:0);
const payOf=(s,c,st)=>{if(c.ice)return 0;const d=C[c.d];let r=d.rate*STICK[c.st].x;if(d.fam==='nest')r*=1+Math.min(1,c.sat/75);const f=st||sets(s);if(f.includes(d.fam))r*=1.3;if(d.fam!=='plain'&&f.includes('plain'))r*=1.15;return r*mult(s)};
const income=s=>{const f=sets(s);let t=0;for(const c of s.w.cs)if(c.own===0&&c.at==='sit')t+=payOf(s,c,f);return t};
/* a tag is turned over: the only roll with a guarantee */
const sticker=s=>{const m=s.m,one=()=>roll(s,STICK.map(x=>x.p));let k=one();if(has(s,'look'))k=Math.max(k,one());if(m.dry>=PITY-1&&k<1)k=1+roll(s,STICK.slice(1).map(x=>x.p));m.dry=k?0:m.dry+1;return k};
const stickOdds=two=>{const t=STICK.reduce((a,x)=>a+x.p,0);let c=0,o=[];for(const x of STICK){const a=c/t;c+=x.p;const b=c/t;o.push(two?b*b-a*a:b-a)}return o};
const learn=(s,c)=>{const l=s.m.led[c.d]||(s.m.led[c.d]={n:0,s:0}),neu=!l.n;l.n++;l.s|=1<<c.st;return neu};

/* ---- finding the way */
const mouth=(b,o)=>({x:clamp(b.x+Math.cos(b.a)*(b.R+o),8,W-8),y:b.y+Math.sin(b.a)*(b.R+o)});
const bayAt=(w,x,y)=>w.bays.find(b=>hyp(x-b.x,y-b.y)<b.R-2);
const MW=.92;
const facing=(b,q)=>Math.abs(angd(Math.atan2(q.y-b.y,q.x-b.x),b.a))<MW-.22&&hyp(q.x-b.x,q.y-b.y)<b.R+60;
const way=(w,b,gx,gy)=>{const i=bayAt(w,b.x,b.y),g=bayAt(w,gx,gy);
 if(i&&i!==g){if(facing(i,b)||hyp(b.x-i.x,b.y-i.y)<20)return mouth(i,18);return{x:i.x+Math.cos(i.a)*i.R*.4,y:i.y+Math.sin(i.a)*i.R*.4}}
 if(g&&g!==i&&!facing(g,b)){const q=mouth(g,20);gx=q.x;gy=q.y}
 if(i&&i===g)return{x:gx,y:gy};
 const h=w.h,obs=[[h.cx,h.cy,Math.max(h.rx,h.ry)-BELT+14]];for(const q of w.bays)if(q!==g||!facing(g,b))obs.push([q.x,q.y,q.R+13]);
 const dx=gx-b.x,dy=gy-b.y,L=hyp(dx,dy)||1;let best=1e9,to=null;
 for(const [x,y,r] of obs){const ex=x-b.x,ey=y-b.y,t=(ex*dx+ey*dy)/L,d=hyp(ex,ey);if(t<0||t>L+r*.3)continue;const cr=(dx*ey-dy*ex)/L;if(Math.abs(cr)>=r||t-r>best)continue;if(hyp(gx-x,gy-y)<r)continue;
  best=t-r;const sg=cr>0?-1:1;const f=k=>({x:x-dy/L*k*(r+9),y:y+dx/L*k*(r+9)});let q=f(sg);if(q.x<10||q.x>W-10||q.y<20||q.y>D-10)q=f(-sg);
  if(d<r+4){/* hugging it: slide along the edge */const nx=-ex/(d||1),ny=-ey/(d||1),s1=(-ny*(q.x-b.x)+nx*(q.y-b.y))>0?1:-1;q={x:b.x+(-ny*s1+nx*.35)*30,y:b.y+(nx*s1+ny*.35)*30}}
  to=q}
 return to||{x:gx,y:gy}};

/* ---- moving a body */
const move=(s,b,ix,iy,sp,dt,me,own)=>{const w=s.w,h=w.h;let grip=me?13:b.k==='bar'?3.2:b.k==='zip'?3.6:9;
 let wet=0;for(const q of w.pud)if(hyp(b.x-q.x,b.y-q.y)<q.r){wet=1;break}b.wet=wet;if(wet)grip=me?2.2:4;
 if(b.dash>0){b.dash-=dt;if(b.dash<=0){b.vx*=.55;b.vy*=.55}}else{const k=1-Math.exp(-grip*dt);b.vx+=(ix*sp-b.vx)*k;b.vy+=(iy*sp-b.vy)*k}
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 /* the ring and the walkways carry whoever stands on them */
 const ex=(b.x-h.cx)/h.rx,ey=(b.y-h.cy)/h.ry,q=hyp(ex,ey),mn=(h.rx+h.ry)/2;b.on=0;
 if(Math.abs(q-1)*mn<BELT){const a=Math.atan2(ey,ex),tx=-Math.sin(a)*h.rx,ty=Math.cos(a)*h.ry,l=hyp(tx,ty)||1,v=beltV(w);b.x+=tx/l*v*dt;b.y+=ty/l*v*dt;b.on=1}
 else if(q<1){const l=q||.01,k=(1-(BELT-1)/mn)/l;b.x=h.cx+(b.x-h.cx)*k;b.y=h.cy+(b.y-h.cy)*k}
 for(const k of w.walks)if(Math.abs(b.x-k.x)<k.w&&b.y>k.y0&&b.y<k.y1){b.y+=k.v*dt;b.on=2}
 /* round walls, open at the mouth */
 for(const y of w.bays){const dx=b.x-y.x,dy=b.y-y.y,d=hyp(dx,dy)||1;if(Math.abs(d-y.R)>9)continue;const inM=Math.abs(angd(Math.atan2(dy,dx),y.a))<MW,out=d>y.R;
  if(inM&&(y.shut<.5||y.own===own||(!out&&me)||(w.fin&&me)))continue;if(inM&&out&&y.shut>=.5)b.bonk=y;const t=out?y.R+9:y.R-9;b.x=y.x+dx/d*t;b.y=y.y+dy/d*t}
 b.x=clamp(b.x,10,W-10);b.y=clamp(b.y,16,D-8);const v=hyp(b.vx,b.vy);if(v>12)b.f=Math.atan2(b.vy,b.vx);b.v=v;b.step+=v*dt};
const beltV=w=>w.dir*(w.evt&&w.evt.k==='rush'?52:30);

/* ---- the player's hands */
const shoes=s=>152*(1+.07*s.m.up.shoe);
const carry=(s,c)=>{if(s.w.trol>0)return 1.12;const wt=C[c.d].wt;let k=[.86,.79,.66][wt];if(C[c.d].fam==='bolt')k=1.02;if(c.d==='mine')k=.9;if(has(s,'back'))k+=(1-Math.min(1,k))*.5;return k};
const dash=s=>{const p=s.w.p;if(p.stun>0||p.dcd>0)return false;const a=p.f,v=p.hold?330:430;p.dash=p.hold?.15:.18;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.dcd=(has(s,'heels')?.95:1.55);say(s,'dash',{x:p.x,y:p.y,a});return true};
const shutReady=s=>{const b=s.w.bays[0];return b.cd<=0&&b.down<=0};
const inMine=s=>{const w=s.w,b=w.bays[0];return hyp(w.p.x-b.x,w.p.y-b.y)<b.R+4};
const slam=(s)=>{const w=s.w,b=w.bays[0];if(!shutReady(s))return false;b.down=FLIP+1.8*s.m.up.shut;b.cd=b.cdm=b.down+13-2.5*s.m.up.shut;say(s,'slam',{x:b.x,y:b.y});
 for(const r of w.rs)if(hyp(r.x-b.x,r.y-b.y)<b.R-4&&r.st!=='ally'){/* shut in with the owner */letGo(s,r,true);r.st='caught';r.t=b.down*.6;r.goal=null;fine(s,r,2);count(s,'guard');count(s,'slam');say(s,'caught',{x:r.x,y:r.y,k2:r.k});w.raidT=Math.max(w.raidT,w.h.every*.8)}
 return true};
const fine=(s,r,k=1)=>{const v=Math.max(3,Math.round((4+income(s)/60*7)*k));s.m.brass+=v;count(s,'scoop',v);say(s,'fine',{x:r.x,y:r.y,v})};
/* a tap or the space bar: in your bay it drops the shutter, anywhere else it is a dash */
const act=s=>inMine(s)&&shutReady(s)&&!s.w.p.hold&&!s.w.fin?slam(s):dash(s);
/* what is dropped goes home by itself */
const letGo=(s,b,quiet)=>{const c=b.hold;if(!c)return;b.hold=null;c.by=null;c.at='trot';c.wait=.9;c.x=b.x+Math.cos(b.f)*8;c.y=b.y+Math.sin(b.f)*8;c.hop=1;if(!quiet)say(s,'drop',{x:c.x,y:c.y,d:c.d,own:c.own})};
const knock=(s,r,why)=>{const had=r.hold,mine=had&&had.own===0,thief=r.st==='raid'&&r.goal&&r.goal.own===0;letGo(s,r);r.st='stun';r.t=1.7;r.goal=null;r.cross=0;r.dash=0;
 const p=s.w.p,a=Math.atan2(r.y-p.y,r.x-p.x);r.vx=Math.cos(a)*190;r.vy=Math.sin(a)*190;if(why)say(s,'bump',{x:r.x,y:r.y,k2:r.k,mine});
 if(mine||thief){fine(s,r,mine?1.5:1);count(s,'guard');if(mine)count(s,'back');s.w.raidT=Math.max(s.w.raidT,s.w.h.every*(.8+rnd(s)*.4))}};
const reach=(s,c)=>{if(s.w.fin&&c.d!=='mine')return 0;/* on the last runs only your own case counts: nobody can end up holding the wrong one */if(c.at==='ring')return c.drop<=0&&32;if(c.at==='sit')return c.own>0&&27;if(c.at==='trot')return(c.own!==0||c.d==='mine')&&26;return 0};
const grabT=(s,c)=>{let t=c.at==='ring'?.5+C[c.d].tier*.12:.62+C[c.d].wt*.14;if(C[c.d].fam==='grump')t*=c.at==='ring'?1.3:1.7;if(c.at==='trot')t=.18;if(c.rib)t*=.5;if(c.d==='mine')t=.5;return has(s,'arms')?t*.6:t};
const lastOne=(w,c)=>c.at==='sit'&&c.own>0&&c.d!=='mine'&&sitting(w,c.own).length<2;
/* ---- one tap: whatever was tapped is where you run. No drags anywhere, so a swipe is always free to leave the game */
const threat=s=>{const w=s.w,h=w.bays[0];return w.rs.some(r=>(r.st==='chase'||r.st==='raid'&&r.goal&&r.goal.own===0)&&hyp(r.x-h.x,r.y-h.y)<200)};
const guiltyR=r=>r.hold&&r.hold.own===0||r.st==='raid'&&r.goal&&r.goal.own===0;
const canPay=(s,q)=>s.m.up[q.k]<q.cost.length&&!(q.k==='room'&&roomOf(s)>=10);
/* X, V: the place in the drawn hall (things stand up from the floor, so V is measured to their middle) */
const findAt=(s,X,V)=>{const w=s.w,p=w.p,h=w.bays[0];let best=null,bd=99;const tr=(a,x,y,r,plus=0)=>{const d=hyp(X-x,V-y);if(d<r&&d-plus<bd){bd=d-plus;best=a}};
 if(!p.hold){for(const r of w.rs)if(guiltyR(r)&&r.st!=='stun'&&r.st!=='caught')tr({r},r.x,r.y*KY-26,46,18);
  for(const c of w.cs)if(reach(s,c)&&!(w.fin&&c.d!=='mine'))tr({c},c.x,c.y*KY-(c.at==='ring'?21:15),c.at==='sit'?27:33,c.d==='mine'?16:c.at==='trot'?12:0);else if(c.at==='wait')tr({x:c.x,y:c.y},c.x,c.y*KY-15,40,16);
  /* a case with coins at its feet: anywhere on it will do */
  for(const c of w.cs)if(c.own===0&&c.at==='sit'&&c.pile>=.9)tr({x:c.x,y:c.y},c.x,c.y*KY-15,30);
  for(const q of w.stray)if(!(q.w>0))tr({q},q.x,q.y*KY-10,36,6);
  if(!w.fin)for(const q of STANDS)if(canPay(s,q))tr({x:q.x,y:q.y-22,k:q.k},q.x,q.y*KY-22,40)}
 if(w.guest&&w.guest.st==='wait'&&!p.hold)tr({g:1},w.guest.x,w.guest.y*KY-34,44,8);
 if(V<78&&Math.abs(X-210)<62)tr({x:210,y:w.fin?40:56,k:'gate'},210,28,76);
 if(best)return best;const y=(V)/KY;
 if(hyp(X-h.x,y-h.y)<h.R+12&&(p.hold||trail(w).length))return{x:h.x,y:h.y,k:'home'};
 return{x:clamp(X,14,W-14),y:clamp(y,24,D-14)}};
const sameAim=(a,b)=>a&&b&&(a.c?a.c===b.c:a.r?a.r===b.r:a.q?a.q===b.q:a.g?b.g:b.x!==undefined&&hyp(a.x-b.x,a.y-b.y)<44);
const aimXY=(s,a)=>{const w=s.w;if(a.c){const c=a.c;if(c.at==='ring'){const d=hyp(c.x-w.p.x,c.y-w.p.y);return d>40?ringAt(w,c.go+beltV(w)*Math.min(1.6,d/150)):c}return c}if(a.r)return{x:a.r.x+a.r.vx*.12,y:a.r.y+a.r.vy*.12};return a.q||(a.g?w.guest:a)};
/* returns 'slam' or 'dash' when the tap did that, or '' when it set you running. What cannot be taken back goes to `later`, if there is one: a finger must lift first, because it may be a swipe */
const tapAt=(s,X,V,later)=>{const w=s.w,p=w.p,h=w.bays[0],a=findAt(s,X,V);w.tap=1;
 if(inMine(s)&&!w.fin&&!p.hold&&shutReady(s)&&!a.c&&!a.r&&!a.q&&!a.g&&!a.k&&(threat(s)&&hyp(a.x-h.x,a.y-h.y)<h.R+20||hyp(X-p.x,V-p.y*KY+24)<20)){const f=()=>{slam(s);w.aim=null};later?later(f):f();return'slam'}
 /* the same thing again means: hurry */
 if(sameAim(w.aim,a)){const t=aimXY(s,w.aim);if(t&&hyp(t.x-p.x,t.y-p.y)>(a.r?20:64)){const rd=p.dcd<=0&&p.stun<=0,f=()=>{const q=way(w,p,t.x,t.y);if(p.dcd<=0&&p.stun<=0)p.f=Math.atan2(q.y-p.y,q.x-p.x);w.aim=a;w.rush=1.2;dash(s)};later?later(f):f();return rd?'dash':''}return''}
 w.aim=a;w.aimT=0;w.near=1e9;w.stick=0;return''};
/* where the feet go for that tap */
const steer=(s,dt)=>{const w=s.w,p=w.p,a=w.aim,no=[0,0];if(w.rush>0)w.rush-=dt;w.tip=0;if(!a)return no;w.aimT+=dt;const end=()=>{w.aim=null;return no};
 if(p.stun>0)return end();if(a.c){const c=a.c;if(!reach(s,c)||p.hold||!w.cs.includes(c))return end();if(w.why){w.whyT=(w.whyT||0)+dt;if(w.whyT>1.5){w.whyT=0;return end()}}else w.whyT=0}
 if(a.r&&(!guiltyR(a.r)||a.r.st==='stun'||a.r.st==='caught'))return end();if(a.q&&!w.stray.includes(a.q))return end();if(a.g&&!(w.guest&&w.guest.st==='wait'))return end();
 const t=aimXY(s,a),d=hyp(t.x-p.x,t.y-p.y),stop=a.c?(a.c.at==='ring'?9:12):a.r?0:a.q?0:a.g?24:a.k==='home'?14:5;if(d<stop){if(!a.c)return end();return no}
 /* no nearer for a while (a wall, a shutter): stand */
 if(d<w.near-4){w.near=d;w.stick=0}else if((w.stick+=dt)>(a.c||a.r?9:2.6))return end();
 const q=way(w,p,t.x,t.y),dx=q.x-p.x,dy=q.y-p.y,l=hyp(dx,dy)||1;let k=a.r||a.q||a.k==='home'?1:clamp(d/26,.34,1);
 /* feet go soft by themselves near somebody asleep, unless you hurry or are being chased */
 if(!(w.rush>0)&&!has(s,'soles')&&w.rs.some(r=>r.st==='nap'&&hyp(r.x-p.x,r.y-p.y)<104)&&!w.rs.some(r=>r.st==='chase')){k=Math.min(k,.54);w.tip=1}
 return[dx/l*k,dy/l*k]};
const trail=w=>w.cs.filter(c=>c.at==='follow').sort((a,b)=>a.q-b.q);

const hands=(s,dt)=>{const w=s.w,p=w.p,m=s.m;if(p.hold||p.stun>0){w.act=null;w.tp=0;return}
 let best=null,bd=99;for(const c of w.cs){const R=reach(s,c);if(!R||w.tap&&c.at!=='trot'&&!(w.aim&&w.aim.c===c))continue;const d=hyp(c.x-p.x,c.y-p.y);if(d<R&&d-(c===w.act?7:0)<bd){bd=d-(c===w.act?7:0);best=c}}
 if(best!==w.act){w.act=best;w.tp=0}if(!best)return;
 const c=best,ring=c.at==='ring';w.why='';
 if(ring){if(w.fin&&c.d!=='mine'){w.why='';w.act=null;return}if(m.brass<priceOf(s,c)){w.why='poor';return}if(trail(w).length>=4){w.why='many';return}}
 if(lastOne(w,c)){w.why='last';return}if(c.at==='sit'&&w.fin&&c.d!=='mine'){w.act=null;return}
 if(c.at==='sit'&&w.tp===0){const r=w.rs.find(r=>r.bay===c.own&&r.st!=='nap'&&hyp(r.x-c.x,r.y-c.y)<95);if(r&&r.st==='home'){r.see=.35}}
 w.tp+=dt/grabT(s,c);if(w.tp<1)return;w.tp=0;w.act=null;
 if(ring&&c.d!=='mine'){const v=priceOf(s,c);m.brass-=v;c.pd=v;c.own=0;c.at='follow';c.q=w.t;c.rev=0;c.st=c.first?2:c.free?2:c.ice?0:sticker(s);/* a block of ice gets its one roll when it thaws */if(c.free)m.dry=0;c.free=0;count(s,'claim');say(s,'claim',{x:c.x,y:c.y,d:c.d,v});return}
 const from=c.own;c.at='held';c.by=p;c.slot=-1;c.from=from;p.hold=c;w.took=w.t;p.inv=.35;const ow=w.rs.filter(r=>r.bay===from);w.quiet=ow.length&&ow.every(r=>r.st==='nap');w.rode=0;say(s,'lift',{x:p.x,y:p.y,d:c.d,own:from});
 if(C[c.d].fam==='howl'){say(s,'howl',{x:p.x,y:p.y,d:c.d});for(const r of w.rs)if(able(r)&&hyp(r.x-p.x,r.y-p.y)<330){r.st='chase';r.goal=c;r.t=WHO[r.k].pat;r.see=.3}}
 for(const r of ow)notice(s,r,c,w.quiet?1.1:.35);
 if(c.d==='mine'){finLift(s)}};
const able=r=>!['stun','caught','ally','chase'].includes(r.st);
const notice=(s,r,c,d)=>{if(r.st==='stun'||r.st==='caught'||r.st==='ally')return;if(r.hold){letGo(s,r,true)}r.st='chase';r.goal=c;r.t=WHO[r.k].pat*(has(s,'stare')?.5:1)*(1+.1*lapUp(s));r.see=d;r.cross=20;say(s,'hey',{x:r.x,y:r.y,k2:r.k,d});
 if(r.k==='hed')for(const q of s.w.rs)if(q!==r&&able(q)){q.st='chase';q.goal=c;q.t=6;q.see=.7}};

/* who would make room: the lowest payer that is no travel buddy, still in ice, or part of a family set, if there is one */
const worstOf=s=>{const f=sets(s),l=mineSat(s.w).filter(x=>!x.bud).sort((a,z)=>payOf(s,a)-payOf(s,z));return l.find(c=>!c.ice&&!f.includes(C[c.d].fam))||l.find(c=>!c.ice)||l[0]};
/* half the price back, and never more than was paid */
const halfOf=(s,c)=>{const h=Math.ceil((c.ice?ICEP[s.m.hall]:C[c.d].price)*.5);return c.pd>0?Math.min(h,c.pd):h};
const sendOff=(s,id)=>{const c=s.w.cs.find(c=>c.id===id&&c.own===0&&c.at==='sit');if(!c||s.w.fin)return 0;c.at='leave';c.t=2.2;c.slot=-1;const v=halfOf(s,c)+Math.floor(c.pile);s.m.brass+=v;say(s,'swap',{x:c.x,y:c.y,d:c.d,v});return v};
/* a case reaches your rug */
const arrive=(s,c)=>{const w=s.w,b=w.bays[0];let i=freeSlot(w,b);if(i<0){const l=worstOf(s);if(!l)return false;l.at='leave';l.t=2.2;i=l.slot;l.slot=-1;const v=halfOf(s,l)+Math.floor(l.pile);s.m.brass+=v;say(s,'swap',{x:l.x,y:l.y,d:l.d,v})}
 c.own=0;c.at='seat';c.slot=i;c.by=null;return true};
const seated=(s,c)=>{const w=s.w,m=s.m;c.at='sit';c.sat=0;c.cg=1;c.pile=0;c.hop=1;const before=sets(s).length;if(c.ice){say(s,'cold',{x:c.x,y:c.y});return}
 const neu=learn(s,c);if(!c.rev){c.rev=1;say(s,'turn',{x:c.x,y:c.y,st:c.st,d:c.d,neu,dry:m.dry})}else say(s,'sit',{x:c.x,y:c.y,d:c.d,neu,st:c.st});
 if(C[c.d].tier===3)say(s,'legend',{x:c.x,y:c.y,d:c.d});const f=C[c.d].fam;if(famCount(w)[f]===needSet(s)&&f!=='own')say(s,'set',{x:c.x,y:c.y,f});check(s)};

/* ---- jobs */
const count=(s,k,n=1)=>{const m=s.m;m.n[k]=(m.n[k]||0)+n;const j=JOBS[m.hall][m.job];if(j&&j[0]===k&&!s.w.fin){m.jn+=n;check(s)}};
const jobNow=s=>{const m=s.m,w=s.w,j=JOBS[m.hall][m.job],k=j[0];let v=m.jn;if(k==='own')v=mineSat(w).length;else if(k==='rate')v=Math.floor(income(s));else if(k==='set')v=sets(s).length;else if(k==='tag')v=mineSat(w).filter(c=>c.st&&!c.ice).length;else if(k.startsWith('tier:'))v=mineSat(w).filter(c=>C[c.d].tier>=+k[5]&&!c.ice).length;else if(k.startsWith('fam:'))v=famCount(w)[k.slice(4)]||0;else if(k==='buy')v=Object.values(m.up).reduce((a,b)=>a+b,0);return{j,k,v:Math.min(v,j[1]),n:j[1]}};
const check=s=>{const m=s.m,q=jobNow(s);if(q.k==='ticket'||q.k==='mine'||s.w.jt>0||s.w.fin)return;s.w.jt=.4;if(q.v<q.n&&!s.w.skip)return;s.w.skip=0;s.w.jt=1.8;const v=q.j[3],g=q.j[4];m.brass+=v;m.job++;m.jn=0;let tool='';if(g&&!m.tools.includes(g)){m.tools.push(g);m.tool=g;tool=g}
 const nj=JOBS[m.hall][m.job][0];if(nj==='guard'||nj==='slam')s.w.raidT=Math.min(s.w.raidT,8);say(s,'job',{v,tool,i:m.job,txt:q.j[2],next:JOBS[m.hall][m.job][2]});const n=jobNow(s);if(n.k==='mine')s.w.finT=3};

/* a job you can't stand can be paid off, so nobody is ever stuck */
const skipCost=s=>{const m=s.m,j=JOBS[m.hall][m.job];return j[0]==='ticket'||j[0]==='mine'||m.hall===0&&m.job<4?0:Math.max(80,j[3]*6)};
const skip=s=>{const v=skipCost(s);if(!v||s.m.brass<v||s.w.fin)return false;s.m.brass-=v;s.w.skip=1;s.w.jt=0;check(s);return true};
/* ---- the other porters */
const goTo=(s,r,x,y,k,dt)=>{const w=s.w,q=way(w,r,x,y),dx=q.x-r.x,dy=q.y-r.y,l=hyp(dx,dy)||1,sp=WHO[r.k].sp*(1+.05*lapUp(s))*k;move(s,r,l<4?0:dx/l,l<4?0:dy/l,sp,dt,false,r.bay);return hyp(x-r.x,y-r.y)};
const slipUp=(s,r)=>{if(r.wet&&r.v>70&&!r.slip&&r.st!=='ally'){r.slip=1;if(rnd(s)<(r.k==='mop'?.1:.42)){const mine=r.hold&&r.hold.own===0;letGo(s,r);r.st='stun';r.t=1.5;r.goal=null;say(s,'slip',{x:r.x,y:r.y,k2:r.k});count(s,'slip');if(mine)count(s,'guard')}}else if(!r.wet)r.slip=0};
const hidden=(w,c)=>{if(C[c.d].fam==='hide')return false;const b=w.bays[0];return w.cs.some(h=>h.own===0&&h.at==='sit'&&!h.ice&&C[h.d].fam==='hide'&&hyp(h.x-c.x,h.y-c.y)<50)};
const mark=(s,r)=>{const w=s.w,all=mineSat(w).filter(c=>!c.bud&&!c.ice&&c.sat>3);if(mineSat(w).length<3||!all.length)return null;const open=all.filter(c=>!hidden(w,c)),l=(open.length?open:all).sort((a,b)=>payOf(s,b)-payOf(s,a));const ta=WHO[r.k].taste;return l[Math.min(l.length-1,Math.floor(rnd(s)*(ta>1?2:l.length)))]};
const brain=(s,r,dt)=>{const w=s.w,o=WHO[r.k],b=w.bays[r.bay],p=w.p;r.bonk=null;if(r.cross>0)r.cross-=dt;if(r.shop>0)r.shop-=dt;
 if(r.frz>0){r.frz-=dt;move(s,r,0,0,0,dt,false,r.bay);return}
 if(r.see>0){r.see-=dt;move(s,r,0,0,0,dt,false,r.bay);return}
 slipUp(s,r);const home=hyp(r.x-b.x,r.y-b.y)<b.R-6;
 switch(r.st){
 case'stun':r.t-=dt;r.vx*=.9;r.vy*=.9;move(s,r,0,0,0,dt,false,r.bay);if(r.t<=0){r.st='back';r.t=0}break;
 case'caught':r.t-=dt;move(s,r,0,0,0,dt,false,r.bay);if(r.t<=0&&w.bays[0].shut<.5)r.st='back';break;
 case'ally':{const g=r.ax;goTo(s,r,g.x,g.y,1.1,dt);break}
 case'nap':r.t-=dt;move(s,r,0,0,0,dt,false,r.bay);{const d=hyp(p.x-r.x,p.y-r.y);r.noise=0;if(d<92&&p.v>shoes(s)*.6&&!has(s,'soles')&&!w.fin){r.noise=1;r.wake=(r.wake||0)+dt*(d<50?2:1)*(p.dash>0?4:1);if(r.wake>.55){r.st='home';r.t=1;r.wake=0;r.cross=14;say(s,'wake',{x:r.x,y:r.y,k2:r.k})}}else r.wake=Math.max(0,(r.wake||0)-dt*.5)}if(r.t<=0){r.st='home';r.t=2}break;
 case'home':{r.t-=dt;const a=r.wa||0,d=goTo(s,r,b.x+Math.cos(b.a+a)*b.R*.32,b.y+Math.sin(b.a+a)*b.R*.32,.4,dt);if(d<8&&rnd(s)<.01)r.wa=(rnd(s)-.5)*3;
  /* it sees you coming */
  const pd=hyp(p.x-b.x,p.y-b.y);if(!w.fin&&pd<b.R+66&&pd>b.R+8&&b.cd<=0&&!p.hold&&w.idle<2){b.look=(b.look||0)+dt;if(b.look>.55){b.look=-3.5;if(rnd(s)<(o.shut+(r.cross>0?.25:0))*(w.dark?.3:1)){b.down=3.6+rnd(s)*1.8;b.cd=b.cdm=b.down+7+rnd(s)*5;say(s,'theirs',{x:b.x,y:b.y})}}}
  if(pd<b.R-4&&p.v>30&&rnd(s)<dt*.7)r.wa=angd(Math.atan2(p.y-b.y,p.x-b.x),b.a);
  if(r.t<=0)think(s,r);break}
 case'shop':{const c=r.goal;r.t-=dt;if(!c||c.at!=='ring'||r.t<=0){r.st='back';r.goal=null;break}const d=goTo(s,r,c.x,c.y,.85,dt);if(d<30){r.g=(r.g||0)+dt;if(r.g>1){r.g=0;c.own=r.bay;c.at='held';c.by=r;r.hold=c;c.st=c.st||(rnd(s)<.2?1+roll(s,[6,3,1]):0);c.rev=1;c.free=0;r.st='back';r.shop=16+rnd(s)*16;say(s,'rclaim',{x:r.x,y:r.y,d:c.d,k2:r.k})}}else r.g=0;break}
 case'back':{const d=goTo(s,r,b.x,b.y,r.hold&&r.hold.own!==r.bay?.8:.9,dt);
  if(r.hold&&r.hold.own===0&&C[r.hold.d].fam==='bolt'){r.wr=(r.wr||0)+dt;if(r.wr>2.4){r.wr=0;const c=r.hold;letGo(s,r);c.wait=0;say(s,'wriggle',{x:c.x,y:c.y,d:c.d});r.st='stun';r.t=.8}}else r.wr=0;
  if(r.k==='pim'&&r.hold&&r.hold.own===0&&hyp(p.x-r.x,p.y-r.y)<58&&p.v>70&&!p.hold){knock(s,r,1);break}
  if(d<b.R*.5){if(r.hold){const c=r.hold;r.hold=null;rseat(s,r.bay,c)}r.st='home';r.t=2+rnd(s)*4}break}
 case'raid':{const c=r.goal,tb=c&&w.bays[c.own];if(!c||c.at!=='sit'||c.own===r.bay||(w.idle>9&&c.own===0)){r.st='back';r.goal=null;break}
  if(w.fake&&hyp(w.fake.x-r.x,w.fake.y-r.y)<150){tricked(s,r);break}
  const near=hyp(r.x-tb.x,r.y-tb.y)<tb.R+30,d=goTo(s,r,c.x,c.y,near?.95:1.1,dt);
  if(r.bonk&&r.bonk===tb){r.st='stun';r.t=1.5;r.goal=null;r.vx*=-1;r.vy*=-1;say(s,'bonk',{x:r.x,y:r.y,k2:r.k,own:tb.own});if(tb.own===0){fine(s,r,1);count(s,'guard');count(s,'slam');w.raidT=Math.max(w.raidT,w.h.every*.7)}break}
  if(tb.own===0&&!r.mat&&d<tb.R&&has(s,'mat')&&hyp(r.x-tb.x,r.y-tb.y)<tb.R-8){r.mat=1;r.see=1.1;say(s,'trip',{x:r.x,y:r.y})}
  if(d<24){if(!r.g&&C[c.d].fam==='howl'&&c.own===0){say(s,'howl',{x:c.x,y:c.y,d:c.d,home:1});r.see=1.3}r.g=(r.g||0)+dt;c.shake=1;const need=(r.snatch?.7:.85)*(C[c.d].fam==='grump'?2:1);if(r.g>need){r.g=0;r.snatch=0;c.at='held';c.by=r;c.slot=-1;c.rib=c.own===0?1:c.rib;c.from=c.own;r.hold=c;r.st='back';r.wr=0;say(s,'taken',{x:r.x,y:r.y,d:c.d,k2:r.k,own:c.own});for(const q of w.rs)if(q.bay===c.own&&q!==r)notice(s,q,c,.4)}}else r.g=0;break}
 case'chase':{const c=r.goal;r.t-=dt;if(!c||r.t<=0){r.st='back';r.goal=null;say(s,'giveup',{x:r.x,y:r.y,k2:r.k});break}
  if(w.fake&&hyp(w.fake.x-r.x,w.fake.y-r.y)<130){tricked(s,r);break}
  if(c.at==='held'&&c.by!==r){const q=c.by,d=goTo(s,r,q.x+q.vx*.12,q.y+q.vy*.12,1+(r.t>0?0:0),dt);if(q===p&&r.bonk===w.bays[0]){bonkHome(s,r);break}
   if(d<21){if(q===p){if(p.inv<=0)tag(s,r)}else{letGo(s,q);q.st='stun';q.t=1.5;q.goal=null;r.st='back'}}}
  else if((c.at==='seat'||c.at==='sit')&&c.own===0&&r.bay!==0){/* it reached your rug: it will come in after it unless the shutter is down */
   if(c.from===r.bay&&!w.fin){if(w.bays[0].shut>=.5){goTo(s,r,w.bays[0].x,w.bays[0].y,1,dt);if(r.bonk===w.bays[0])bonkHome(s,r)}else if(c.at==='sit'){const d=hyp(r.x-w.bays[0].x,r.y-w.bays[0].y);if(d<w.bays[0].R+80&&mineSat(w).length>2){r.st='raid';r.snatch=1;r.mat=0}else{r.st='back';r.goal=null}}else goTo(s,r,w.bays[0].x,w.bays[0].y-60,1,dt)}else{r.st='back';r.goal=null}}
  else{r.st='back';r.goal=null}break}
 case'mop':{r.t-=dt;const q=r.mp;const d=goTo(s,r,q.x,q.y,.6,dt);if(d<8||r.t<0){if(w.pud.length<9)w.pud.push({x:r.x,y:r.y,r:22,t:26});say(s,'mopped',{x:r.x,y:r.y});r.st='back'}break}
 case'wave':{r.t-=dt;goTo(s,r,190+Math.sin(w.t*2)*30,630,.9,dt);if(r.t<0)r.st='back';break}
 case'fake':{r.t-=dt;move(s,r,0,0,0,dt,false,r.bay);if(r.t<=0){r.st='back'}break}}
};
const bonkHome=(s,r)=>{r.st='stun';r.t=1.6;r.goal=null;say(s,'bonk',{x:r.x,y:r.y,k2:r.k,own:0});fine(s,r,1);count(s,'slam');count(s,'guard')};
const tricked=(s,r)=>{const w=s.w,f=w.fake;const d=goTo(s,r,f.x,f.y,1,1/60);if(d<16){r.st='fake';r.t=2.2;r.goal=null;w.fake=null;say(s,'fooled',{x:r.x,y:r.y,k2:r.k});if(w.raidT<8)w.raidT=8;count(s,'guard')}};
/* they catch you: the case jumps down and trots back. You can still catch it */
const tag=(s,r)=>{const w=s.w,p=w.p;if(w.shield>0){w.shield=0;p.inv=1;r.st='stun';r.t=1.2;say(s,'shield',{x:p.x,y:p.y});return}
 letGo(s,p);/* caught in somebody's bay, you are shown the way out through the mouth, never pushed against the back wall */
 const bb=w.bays.find(b=>b.own!==0&&hyp(p.x-b.x,p.y-b.y)<b.R),a=bb?Math.atan2(bb.y+Math.sin(bb.a)*(bb.R+26)-p.y,bb.x+Math.cos(bb.a)*(bb.R+26)-p.x):Math.atan2(p.y-r.y,p.x-r.x),pv=bb?380:210;p.vx=Math.cos(a)*pv;p.vy=Math.sin(a)*pv;p.dash=bb?.26:.12;p.stun=.5;p.inv=1.4;w.streak=0;const j=JOBS[s.m.hall][s.m.job];if(j&&j[0]==='clean')s.m.jn=0;r.st='back';r.goal=null;count(s,'tagged');say(s,'tagged',{x:p.x,y:p.y,k2:r.k})};
const rseat=(s,o,c)=>{const w=s.w,b=w.bays[o];let i=freeSlot(w,b);if(i<0){const l=sitting(w,o).filter(x=>!x.rib&&x.d!=='mine').sort((a,z)=>C[a.d].rate-C[z.d].rate)[0];if(!l){c.at='leave';c.t=1;return}l.at='leave';l.t=1.6;i=l.slot;l.slot=-1}const was=c.own;c.own=o;c.at='sit';c.slot=i;c.x=b.slots[i][0];c.y=b.slots[i][1];c.by=null;c.hop=1;if(was===0)say(s,'lost',{x:c.x,y:c.y,d:c.d,o})};
const think=(s,r)=>{const w=s.w,o=WHO[r.k];r.t=1.5+rnd(s)*2.5;if(w.fin)return;
 if(w.rule.nap&&rnd(s)<Math.max(o.nap,.3)||rnd(s)<o.nap*.25){r.st='nap';r.t=13+rnd(s)*12;r.wake=0;return}
 if(r.k==='mop'&&rnd(s)<.45){r.st='mop';r.t=8;const a=rnd(s)*TAU;r.mp={x:clamp(w.h.cx+Math.cos(a)*145,20,W-20),y:w.h.cy+Math.sin(a)*150};return}
 const n=sitting(w,r.bay).length;
 if(r.shop<=0||n<3){const gold=w.cs.find(c=>c.at==='ring'&&c.gold),l=w.cs.filter(c=>c.at==='ring'&&c.drop<=0&&!c.free&&c.d!=='mine'&&!c.ice&&c.age<20&&c!==w.act);l.sort((a,b)=>o.taste?C[b.d].rate-C[a.d].rate:C[a.d].rate-C[b.d].rate);const c=gold||(l.length&&l[Math.min(l.length-1,Math.floor(rnd(s)*3))]);if(c){r.st='shop';r.goal=c;r.t=11;r.g=0;return}}
 if(w.t>40&&rnd(s)<.12&&!(w.insp)){const t=w.cs.filter(c=>c.at==='sit'&&c.own>0&&c.own!==r.bay&&sitting(w,c.own).length>3);if(t.length){r.st='raid';r.goal=pick(s,t);r.g=0;r.snatch=0}}};
/* who comes for your things, and when. Never in the first moments, never while you stand still, one at a time */
const director=(s,dt)=>{const w=s.w,m=s.m;if(w.fin||w.insp||w.idle>5||w.guest)return;if(m.hall===0&&m.job<3)return;if(mineSat(w).length<3)return;w.raidT-=dt;if(w.raidT>0)return;if(w.raidT>-7&&hyp(w.p.x-210,w.p.y-752)<210)return;
 const on=w.rs.filter(r=>r.st==='raid'&&r.goal&&r.goal.own===0||r.hold&&r.hold.own===0);if(on.length){w.raidT=3;return}
 const l=w.rs.filter(r=>['home','back','nap','mop'].includes(r.st)&&!r.hold&&(r.st!=='nap'||r.t<6));if(!l.length){w.raidT=2;return}
 const r=m.hall===0&&!m.n.guard&&l.find(r=>r.k==='pim')||pick(s,l),c=mark(s,r);if(!c){w.raidT=5;return}r.st='raid';r.goal=c;r.g=0;r.snatch=0;r.mat=0;w.raidT=w.h.every*(.75+rnd(s)*.6)/(1+.12*lapUp(s));say(s,'raid',{x:r.x,y:r.y,k2:r.k});
 const tw=w.rs.find(q=>q!==r&&q.bay===r.bay&&able(q));if(tw){tw.st='wave';tw.t=6;say(s,'wave',{x:tw.x,y:tw.y,k2:tw.k})}};

/* ---- things that happen to the whole hall */
const EV={dark:['Blackout','Nobody sees far. Not even them.',20],call:['Last call','Half price on the ring.',16],wrong:['Wrong carousel','Someone else’s luggage. Half price.',18],check:['Inspection','Do not get seen with a stolen case.',20],gold:['Gold tag','One grand case. Everybody wants it.',20],rush:['Rush hour','The ring runs wild.',16],leak:['Roof leak','Mind the wet floor.',22],stray:['Loose bags','Catch them all.',14]};
const startEv=(s,k)=>{const w=s.w,h=w.h;w.evt={k,t:EV[k][2],full:EV[k][2]};say(s,'event',{k2:k});
 if(k==='dark')w.dark=1;if(k==='wrong')w.dir=-1;
 if(k==='gold'){const t=Math.min(3,s.m.hall<2?2:rnd(s)<.45||s.m.hall>3?3:2),l=IDS.filter(q=>C[q].tier===t&&C[q].hall<=s.m.hall+1);const c=spawn(s,pick(s,l.length?l:['best']));c.gold=1;c.age=-6;c.st=2;for(const r of w.rs)if(r.st==='home'||r.st==='nap'&&rnd(s)<.5){r.st='shop';r.goal=c;r.t=13;r.g=-1.2;r.see=1.4+rnd(s)*1.6}}
 if(k==='check'){w.insp={x:210,y:44,a:N,i:0,wait:1};for(const r of w.rs)if(r.st==='raid')r.st='back'}
 if(k==='leak')for(let i=0;i<5;i++){const a=rnd(s)*TAU,d=120+rnd(s)*60;w.pud.push({x:clamp(h.cx+Math.cos(a)*d,24,W-24),y:clamp(h.cy+Math.sin(a)*d*1.2,250,650),r:18+rnd(s)*9,t:22})}
 if(k==='stray')for(let i=0;i<9;i++)w.stray.push({x:210+(rnd(s)-.5)*60,y:50-i*9,vx:0,vy:0,a:rnd(s)*TAU,t:14+rnd(s)*2,h:i%5,w:i*.25})};
const endEv=s=>{const w=s.w,k=w.evt.k;w.evt=null;w.evT=30+rnd(s)*22;if(k==='dark')w.dark=0;if(k==='wrong')w.dir=1;if(k==='check')w.insp=null;w.stray=[];say(s,'evend',{k2:k})};
const events=(s,dt)=>{const w=s.w,m=s.m;if(w.fin)return;if(w.evt){w.evt.t-=dt;if(w.evt.t<=0||w.evt.k==='stray'&&!w.stray.length)endEv(s)}else if(m.hall||m.job>4){if(w.idle<6)w.evT-=dt;if(w.evT<=0){let k=pick(s,w.h.ev);if(k===w.lastEv)k=pick(s,w.h.ev);w.lastEv=k;startEv(s,k)}}
 for(const q of w.stray){if(q.w>0){q.w-=dt;continue}q.t-=dt;const d=hyp(q.x-w.p.x,q.y-w.p.y);if(d<70){const a=Math.atan2(q.y-w.p.y,q.x-w.p.x);q.a+=angd(a,q.a)*dt*5}else q.a+=Math.sin(w.t*2+q.h)*dt*2;q.vx=Math.cos(q.a)*96;q.vy=Math.sin(q.a)*96;q.x+=q.vx*dt;q.y+=q.vy*dt;const h=w.h,e=hyp((q.x-h.cx)/h.rx,(q.y-h.cy)/h.ry);if(e<1.32)q.a=Math.atan2(q.y-h.cy,q.x-h.cx);if(q.x<14||q.x>W-14)q.a=Math.PI-q.a;if(q.y<40||q.y>D-30)q.a=-q.a;q.x=clamp(q.x,14,W-14);q.y=clamp(q.y,40,D-30);for(const b of w.bays){const l=hyp(q.x-b.x,q.y-b.y);if(l<b.R+12){q.a=Math.atan2(q.y-b.y,q.x-b.x);q.x=b.x+(q.x-b.x)/l*(b.R+12);q.y=b.y+(q.y-b.y)/l*(b.R+12)}}
  if(d<25){q.t=0;const v=Math.max(2,Math.round(2+income(s)/60*2.2));m.brass+=v;count(s,'stray');count(s,'scoop',v);say(s,'stray',{x:q.x,y:q.y,v})}}
 if(w.stray.length)w.stray=w.stray.filter(q=>q.t>0);
 const i=w.insp;if(i){const P=[[210,250],[70,330],[60,560],[210,620],[360,560],[350,330],[210,250],[210,30]],q=P[Math.min(i.i,P.length-1)];if(i.wait>0)i.wait-=dt;else{const a=Math.atan2(q[1]-i.y,q[0]-i.x);i.a+=angd(a,i.a)*dt*5;i.x+=Math.cos(a)*66*dt;i.y+=Math.sin(a)*66*dt;if(hyp(q[0]-i.x,q[1]-i.y)<5)i.i++}
  const see=b=>hyp(b.x-i.x,b.y-i.y)<104&&Math.abs(angd(Math.atan2(b.y-i.y,b.x-i.x),i.a))<.62;
  if(w.p.hold&&w.p.hold.own!==0&&see(w.p)&&w.p.inv<=0){const c=w.p.hold;letGo(s,w.p,true);w.p.stun=.5;w.p.inv=1;c.wait=0;say(s,'seen',{x:w.p.x,y:w.p.y});i.wait=1;for(const r of w.rs)if(r.st==='chase')r.st='back'}
  for(const r of w.rs)if(r.hold&&r.hold.own!==r.bay&&see(r)){letGo(s,r);r.st='stun';r.t=1.4;i.wait=.7}}};

/* ---- visitors who are looking for one case */
const guests=(s,dt)=>{const w=s.w,m=s.m,g=w.guest;if(!g){if(w.fin||w.evt||w.idle>6)return;w.gT=(w.gT===undefined?22:w.gT)-dt;if(w.gT>0)return;w.gT=16;for(let i=0;i<OWNERS.length;i++){if(m.thanks.includes(i)||w.no===i)continue;const c=mineSat(w).find(c=>c.d===OWNERS[i][0]&&c.sat>14&&!c.ice);if(c){w.guest={i,c,x:210,y:30,st:'in',t:34};say(s,'guest',{i});return}}return}
 const b=w.bays[0],h=w.h;if(g.st==='in'||g.st==='out'){const q=way(w,g,g.st==='in'?210:210,g.st==='in'?b.y-b.R-26:20),a=Math.atan2(q.y-g.y,q.x-g.x),v=g.st==='in'?92:104;g.x+=Math.cos(a)*v*dt;g.y+=Math.sin(a)*v*dt;g.f=a;if(g.st==='in'&&hyp(210-g.x,b.y-b.R-26-g.y)<7)g.st='wait';if(g.st==='out'&&g.y<36){if(g.c.at==='go')w.cs=w.cs.filter(c=>c!==g.c);w.guest=null;w.gT=40}}
 else if(g.st==='wait'){g.t-=dt;if(g.c.at!=='sit'||g.c.own!==0||g.t<=0){g.st='out';w.no=g.i;return}if(hyp(w.p.x-g.x,w.p.y-g.y)<40&&!w.p.hold){if(!g.asked){g.asked=1;say(s,'ask',{i:g.i})}}else if(g.asked&&hyp(w.p.x-g.x,w.p.y-g.y)>70)g.asked=0}
 if(g.c.at==='go'){const d=hyp(g.x-g.c.x,g.y-g.c.y);if(d>24){g.c.x+=(g.x-g.c.x)/d*110*dt;g.c.y+=(g.y-g.c.y)/d*110*dt}}};
const thankPay=s=>Math.round(60+income(s)*1.1);
const answer=(s,yes)=>{const w=s.w,g=w.guest;if(!g||g.st==='out')return;if(yes){const v=thankPay(s)+Math.floor(g.c.pile)+C[g.c.d].price;g.c.at='go';g.c.slot=-1;g.c.own=-1;g.st='out';s.m.thanks.push(g.i);s.m.brass+=v;count(s,'thanks');say(s,'thanks',{i:g.i,v,x:g.x,y:g.y});check(s)}else{g.st='out';w.no=g.i}};

/* ---- the last three runs */
const finGo=(s,n)=>{const w=s.w,m=s.m;m.fin=n;w.fin={n,t:0};w.act=null;w.tp=0;if(w.evt)endEv(s);w.guest=null;w.stray=[];w.cs=w.cs.filter(c=>c.d!=='mine');for(const r of w.rs){if(r.hold)letGo(s,r,true);r.st='back';r.goal=null}
 for(const c of w.cs)if(c.at==='follow'){arrive(s,c)}
 const c=mk('mine','ring',{go:0,drop:.5,age:-1e9,own:-1});if(n===2){const b=w.bays.find(b=>b.who==='hed')||w.bays[1];const l=sitting(w,b.own);if(l.length>5){w.cs=w.cs.filter(x=>x!==l[0])}w.cs.push(c);const i=freeSlot(w,b);c.own=b.own;c.at='sit';c.slot=i<0?5:i;c.x=b.slots[c.slot][0];c.y=b.slots[c.slot][1];w.dark=1}
 else if(n===3){w.dark=0;w.cs.push(c);c.own=0;c.at='wait';c.x=w.bays[0].x;c.y=w.bays[0].y-8;for(const r of w.rs)if(r.k!=='hed'){r.st='ally';r.ax={x:clamp(150+w.rs.indexOf(r)*45,30,W-30),y:620}}}
 else{w.cs.push(c)}
 say(s,'final',{n})};
const finLift=s=>{const w=s.w,c=w.p.hold;for(const r of w.rs)if(r.st!=='ally'&&r.st!=='stun'){r.st='chase';r.goal=c;r.t=60;r.see=.5+rnd(s)*.9}};
const finStep=(s,dt)=>{const w=s.w,f=w.fin,p=w.p,b=w.bays[0];if(!f||f.done)return;f.t+=dt;const c=w.cs.find(c=>c.d==='mine');if(!c)return;
 if(f.n===3&&c.at==='wait'&&hyp(p.x-c.x,p.y-c.y)<30&&f.t>1){p.hold=c;c.at='held';c.by=p;w.act=null;for(const q of w.cs)if(q.own===0&&(q.at==='sit'||q.at==='seat')){q.at='follow';q.q=w.t+q.slot*.01;q.slot=-1}finLift(s);say(s,'parade',{x:p.x,y:p.y})}
 if(f.n===3)for(const r of w.rs)if(r.st==='ally'){const h=w.rs.find(q=>q.k==='hed'),i=w.rs.indexOf(r);if(p.hold){const t=i%2&&h?{x:(h.x*2+p.x)/3,y:(h.y*2+p.y)/3}:{x:p.x+(i*30-40),y:p.y+44};r.ax=t;if(h&&hyp(h.x-r.x,h.y-r.y)<22&&h.st==='chase'&&!(r.bk>w.t)){r.bk=w.t+5;h.st='stun';h.t=1.6;h.goal=null;say(s,'ally',{x:h.x,y:h.y,k2:r.k})}}}
 if(p.hold&&p.hold.d==='mine')for(const r of w.rs)if(r.st==='home'||r.st==='back'&&!r.hold){r.st='chase';r.goal=p.hold;r.t=60;r.see=.8}
 if(p.hold===c&&(f.n===1||f.n===3)&&p.y<78&&Math.abs(p.x-210)<46){if(f.n===1){p.hold=null;p.vy=160;p.stun=.7;say(s,'gate1',{x:p.x,y:p.y});finGo(s,2)}else{f.done=1;p.hold=null;s.m.fin=0;s.m.ends++;s.m.pend=1;/* the parade is over: everybody sits, so one of them can come along */for(const q of w.cs)if(q.own===0&&q!==c&&['follow','seat','trot'].includes(q.at)){if(q.slot<0||q.at!=='seat')q.slot=freeSlot(w,b);q.at=q.slot<0?'leave':'sit';q.t=1;q.by=null}say(s,'ending',{})}}
 if(p.hold===c&&f.n===2&&hyp(p.x-b.x,p.y-b.y)<b.R-12){p.hold=null;say(s,'safe2',{x:p.x,y:p.y});finGo(s,3)}
 /* a dropped one goes back to where this run began */
 if(c.at==='trot'&&f.n===1&&c.wait<=0){c.at='ring';c.own=-1;c.go=nearRing(w,c);c.drop=0;c.age=-1e9}
 if(c.at==='trot'&&f.n===3&&c.wait<=0){c.own=0}};
const nearRing=(w,c)=>{let b=0,d=1e9;for(const q of w.ring.p){const l=hyp(q[0]-c.x,q[1]-c.y);if(l<d){d=l;b=q[2]}}return b};

/* ---- transfer: a new hall */
const ticketOf=s=>Math.round(HALL[s.m.hall].ticket*(1+.35*(s.m.lap-1)));
const offer=s=>{const l=Object.keys(STUBS).filter(k=>!has(s,k));const o=[];while(o.length<3&&l.length)o.push(l.splice(Math.floor(rnd(s)*l.length),1)[0]);return o};
const transfer=(s,stub,bud)=>{const m=s.m,w=s.w;if(stub&&STUBS[stub]&&!has(s,stub))m.stubs.push(stub);const c=bud&&w.cs.find(c=>c.id===bud&&c.own===0),b=c?[{d:c.d,st:c.st,sat:0,pile:0,rib:0,bud:1,ice:0}]:[];
 m.hall++;if(m.hall>5){m.hall=0;m.lap++}m.bay=b;m.theirs=null;m.brass=10+4*m.stubs.length+(m.hall*10);m.owe=0;m.up={room:0,shut:0,shoe:0,shine:0};m.paid={};m.job=0;m.jn=0;m.fin=0;m.pend=0;m.offer=[];
 m.mix=mixOf(m);open(s);say(s,'hall',{});return s};
/* from the second lap on, a hall borrows a rule from another one */
const mixOf=m=>m.lap<2?null:[{nap:1},{wet:1},{ice:1},{walk:1},{wet:1},{ice:1}][(m.hall+m.lap)%6];

/* ---- tools */
const useTool=s=>{const w=s.w,p=w.p,k=s.m.tool;if(!k||w.tcd>0||p.stun>0)return false;
 if(k==='whistle'){let n=0;for(const r of w.rs)if(hyp(r.x-p.x,r.y-p.y)<175&&r.st!=='nap'&&r.st!=='ally'){r.frz=2;n++}}
 if(k==='decoy')w.fake={x:p.x-Math.cos(p.f)*16,y:p.y-Math.sin(p.f)*16,t:12};
 if(k==='sign')w.pud.push({x:p.x-Math.cos(p.f)*26,y:p.y-Math.sin(p.f)*26,r:28,t:14,sign:1});
 if(k==='trolley')w.trol=5;if(k==='umbrella')w.shield=8;
 if(k==='bell'){const l=w.cs.filter(c=>c.at==='ring'&&c.drop<=0&&c.d!=='mine'&&!c.ice&&priceOf(s,c)<=s.m.brass).sort((a,b)=>C[b.d].rate-C[a.d].rate)[0];if(!l||w.fin||trail(w).length>3){say(s,'nope',{});return false}const v=priceOf(s,l);s.m.brass-=v;l.pd=v;l.own=0;l.at='follow';l.q=w.t;l.rev=0;l.st=sticker(s);l.free=0;count(s,'claim');say(s,'claim',{x:l.x,y:l.y,d:l.d,v})}
 w.tcd=TOOLS[k].cd;w.tcm=w.tcd;count(s,'tool');say(s,'tool',{k2:k,x:p.x,y:p.y});return true};

/* ---- one step of the hall */
const step=(s,ix,iy,dt)=>{const w=s.w,m=s.m,p=w.p,h=w.h,home=w.bays[0];w.t+=dt;m.t+=dt;const L=hyp(ix,iy);if(L>1){ix/=L;iy/=L}w.idle=L>.05?0:w.idle+dt;
 for(const k of ['dcd','inv'])if(p[k]>0)p[k]-=dt;for(const k of ['tcd','trol','shield'])if(w[k]>0)w[k]-=dt;w.fz=0;
 if(p.stun>0){p.stun-=dt;ix=iy=0}
 move(s,p,ix,iy,shoes(s)*(p.hold?carry(s,p.hold):w.trol>0?1.12:1),dt,true,0);
 /* shutters */
 for(const b of w.bays){if(b.down>0)b.down-=dt;if(b.cd>0)b.cd-=dt;b.shut=clamp(b.shut+(b.down>0?dt*6:-dt*2.2),0,1)}
 w.off+=beltV(w)*dt;hands(s,dt);for(const r of w.rs)brain(s,r,dt);
 /* run into them */
 for(const r of w.rs){const d=hyp(r.x-p.x,r.y-p.y);if(d>25||['stun','caught','nap','ally'].includes(r.st))continue;const guilty=r.hold&&r.hold.own===0||r.st==='raid'&&r.goal&&r.goal.own===0&&hyp(r.x-home.x,r.y-home.y)<home.R+70;
  if(p.dash>0&&p.stun<=0&&!(p.hold&&r.st==='chase'&&p.inv<=0&&d<14)&&(r.st!=='home'||r.hold)){knock(s,r,1);if(!p.hold){p.dash=0;p.vx*=-.3;p.vy*=-.3}}else if(guilty&&!p.hold&&p.stun<=0&&(p.v>70||d<17)){knock(s,r,1);p.vx*=.3;p.vy*=.3}}
 if(p.on===2&&p.hold)w.rode=1;
 /* cases */
 w.spawn-=dt;if(w.spawn<=0&&!w.fin){const n=w.cs.reduce((a,c)=>a+(c.at==='ring'),0);const near=w.cs.some(c=>c.at==='ring'&&Math.abs(((c.go+w.ring.L/2)%w.ring.L)-w.ring.L/2)<40);if(n<9&&!near&&!(m.hall===0&&m.job<1&&n>2)){spawn(s);w.spawn=(w.evt&&(w.evt.k==='rush'||w.evt.k==='wrong')?1.2:2.5)}else w.spawn=.3}
 /* nobody is ever left with nothing: with an empty rug and empty pockets, one case is on the house */
 if(!w.fin&&m.brass<14&&!w.cs.some(c=>c.own===0||c.free&&c.at==='ring')){const c=w.cs.filter(c=>c.at==='ring'&&c.drop<=0&&!c.ice&&C[c.d].tier<1).sort((a,b)=>a.age-b.age)[0];if(c)c.free=1}
 const tr=trail(w),fs=sets(s);let px=p.x,py=p.y;
 for(const c of tr){const d=hyp(px-c.x,py-c.y),g=c===tr[0]?26:23;if(d>g){const v=Math.min(d-g,Math.max(170,(d-g)*5)*dt);c.x+=(px-c.x)/d*v;c.y+=(py-c.y)/d*v;c.f=px>c.x?1:-1;c.run=1}else c.run=0;px=c.x;py=c.y}
 let dead=0;
 for(const c of w.cs){c.shake=0;if(c.hop>0)c.hop=Math.max(0,c.hop-dt*2.6);
  switch(c.at){
  case'ring':if(c.drop>0){c.drop-=dt}c.age+=dt*(w.evt&&w.evt.k==='rush'?1.6:1);c.go+=beltV(w)*dt;place(w,c);if(c.age>w.ring.L*1.42/30&&c!==w.act&&!c.free){const e=((c.go%w.ring.L)+w.ring.L)%w.ring.L;if(e>w.ring.L*.4&&e<w.ring.L*.6||c.age>w.ring.L*2.2/30){c.at='leave';c.t=.8;c.chute=1}}break;
  case'follow':if(hyp(c.x-home.x,c.y-home.y)<home.R-14&&hyp(p.x-home.x,p.y-home.y)<home.R-8&&!(w.fin&&w.fin.n===3))arrive(s,c);break;
  case'seat':{const q=home.slots[c.slot];if(!q){c.at='follow';break}const d=hyp(q[0]-c.x,q[1]-c.y),v=175*dt;c.run=1;if(d<=v){c.x=q[0];c.y=q[1];c.run=0;const from=c.from;seated(s,c);if(from>0){c.from=from;count(s,'steal');w.streak++;if(w.quiet)count(s,'sneak');if(w.rode)count(s,'ride');count(s,'clean');if(w.bays[from]&&w.bays[from].who==='hed')count(s,'fromhed');say(s,'stole',{x:c.x,y:c.y,d:c.d,n:w.streak,rib:c.rib,chased:w.rs.some(r=>r.st==='chase'&&r.goal===c)});c.rib=0;c.stolen=w.t}}else{c.x+=(q[0]-c.x)/d*v;c.y+=(q[1]-c.y)/d*v}break}
  case'sit':if(c.own===0){c.sat+=dt;if(c.ice>0){c.ice-=dt;if(c.ice<=0){c.ice=0;c.st=sticker(s);c.rev=1;learn(s,c);c.hop=1;c.pile=0;count(s,'thaw');say(s,'thaw',{x:c.x,y:c.y,d:c.d,st:c.st});if(C[c.d].tier===3)say(s,'legend',{x:c.x,y:c.y,d:c.d});check(s)}break}
    c.cg-=dt;const r=payOf(s,c,fs);if(c.cg<=0){c.cg+=c.st===2?1.8:2.6;if(!w.fin&&c.pile<r*.75){c.pile+=r/60*(c.st===2?1.8:2.6);say(s,'cough',{x:c.x,y:c.y,id:c.id})}}
    if(c.pile>=.9){const R=has(s,'pocket')&&hyp(p.x-home.x,p.y-home.y)<home.R?999:38;if(hyp(p.x-c.x,p.y-c.y)<R){const v=Math.floor(c.pile+.1);if(v>0){m.brass+=v;c.pile=Math.max(0,c.pile-v);count(s,'scoop',v);say(s,'scoop',{x:c.x,y:c.y,v})}}}}else if(c.ice>0)c.ice=0;break;
  case'held':c.x=c.by.x;c.y=c.by.y;if(c.by===p&&c.own>0&&c.d!=='mine'&&hyp(p.x-home.x,p.y-home.y)<home.R-14){if(arrive(s,c)){p.hold=null;say(s,'home',{x:p.x,y:p.y,d:c.d})}/* no room this very moment: keep it in your arms until somebody has sat down */}break;
  case'trot':if(c.wait>0){c.wait-=dt;break}{const b=w.bays[c.own];if(!b){c.at='leave';c.t=1;break}const q=way(w,c,b.x,b.y),d=hyp(q.x-c.x,q.y-c.y)||1,v=(c.own?66:120)*dt;c.x+=(q.x-c.x)/d*v;c.y+=(q.y-c.y)/d*v;c.f=q.x>c.x?1:-1;c.run=1;if(hyp(b.x-c.x,b.y-c.y)<b.R*.62){c.run=0;c.rib=0;if(c.d==='mine'&&w.fin&&w.fin.n===3){c.at='wait';c.x=b.x;c.y=b.y-8;w.fin.t=0;for(const q of w.cs)if(q.at==='follow')arrive(s,q);for(const r of w.rs)if(r.k==='hed')r.st='back'}else if(c.own){rseat(s,c.own,c)}else{const st=c.st,rev=c.rev,sat=c.sat;let i=freeSlot(w,b);if(i<0)arrive(s,c);else{c.at='sit';c.slot=i;c.x=b.slots[i][0];c.y=b.slots[i][1];c.hop=1;c.sat=Math.max(sat,1);say(s,'backhome',{x:c.x,y:c.y,d:c.d});check(s)}}}}break;
  case'leave':c.t-=dt;if(c.t<=0){c.at='gone';dead=1}else if(!c.chute){const q=way(w,c,210,20),d=hyp(q.x-c.x,q.y-c.y)||1;c.x+=(q.x-c.x)/d*130*dt;c.y+=(q.y-c.y)/d*130*dt;c.run=1}break}}
 if(dead)w.cs=w.cs.filter(c=>c.at!=='gone');
 /* charmers talk one off the ring */
 if(!w.fin){const ch=mineSat(w).filter(c=>C[c.d].fam==='charm'&&!c.ice);if(ch.length&&w.idle<6){w.charmT-=dt*(1+.35*(ch.length-1));if(w.charmT<=0){const l=w.cs.filter(c=>c.at==='ring'&&c.drop<=0&&!c.ice&&C[c.d].tier<2&&c!==w.act&&!w.rs.some(r=>r.goal===c));if(l.length&&freeSlot(w,home)<0){const c=pick(s,l),v=Math.max(2,Math.round(C[c.d].price*mult(s)));c.at='leave';c.t=.8;c.chute=1;m.brass+=v;w.charmT=26;count(s,'charm');say(s,'charmtip',{x:c.x,y:c.y,d:c.d,v,x1:ch[0].x,y1:ch[0].y})}else if(l.length){const c=pick(s,l);c.own=0;c.at='trot';c.wait=0;c.rev=1;c.st=sticker(s);c.sat=0;learn(s,c);w.charmT=26;count(s,'charm');say(s,'charm',{x:c.x,y:c.y,d:c.d,st:c.st,x1:ch[0].x,y1:ch[0].y})}else w.charmT=4}}}
 if(w.fake){w.fake.t-=dt;if(w.fake.t<=0)w.fake=null}
 for(let i=w.pud.length;i--;)if((w.pud[i].t-=dt)<=0)w.pud.splice(i,1);
 /* standing at a stand pays into it */
 w.pay=null;if(!w.fin&&!p.hold&&p.v<60){const spot=[];for(const q of STANDS){const l=m.up[q.k];if(l<q.cost.length&&!(q.k==='room'&&roomOf(s)>=10))spot.push([q.k,q.x,q.y-22,q.cost[l]])}const j=JOBS[m.hall][m.job];if(j[0]==='ticket')spot.push(['ticket',210,56,ticketOf(s)]);
  for(const [k,x,y,cost] of spot)if(hyp(p.x-x,p.y-y)<(k==='ticket'?34:25)){w.pay={k,cost};w.payT+=dt;if(w.payT<.22)break;const left=cost-(m.paid[k]||0),v=Math.min(left,m.brass,Math.max(cost*dt/.75,dt*12));if(v>0){m.brass-=v;m.paid[k]=(m.paid[k]||0)+v;w.payTick=(w.payTick||0)+dt;if(w.payTick>.055){w.payTick=0;say(s,'pay',{x,y})}if(m.paid[k]>=cost-.001){m.paid[k]=0;w.payT=-.5;if(k==='ticket'){m.pend=2;m.offer=offer(s);say(s,'ticket',{})}else{m.up[k]++;if(k==='room')home.slots=spots(home,roomOf(s),true);say(s,'built',{k2:k,x,y,l:m.up[k]});check(s)}}}break}}
 if(!w.pay)w.payT=Math.min(w.payT,0)+(w.payT<0?dt:0);
 if(w.jt>0)w.jt-=dt;else check(s);if(w.finT>0&&(w.finT-=dt)<=0&&!p.hold)finGo(s,1);else if(w.finT<=0&&!w.fin&&jobNow(s).k==='mine'&&!m.pend&&!p.hold)finGo(s,1);
 finStep(s,dt);director(s,dt);events(s,dt);guests(s,dt);
 if(w.rule.mix&&!w.fin){w.mixT=(w.mixT||20)-dt;if(w.mixT<=0){w.mixT=48;w.mixI=((w.mixI||0)+1)%4;const k=['nap','wet','ice','walk'][w.mixI];w.rule={mix:1,nap:k==='nap',wet:k==='wet',ice:k==='ice',walk:k==='walk'};w.pud=w.pud.filter(q=>q.t<1e8);w.walks=[];if(k==='wet')for(const [x,y,r] of [[92,330,24],[330,340,24],[150,620,22],[300,618,20]])w.pud.push({x,y,r,t:46});if(k==='walk')w.walks.push(...WALKS());say(s,'weather',{k2:k})}}};
/* END SIM */
/* ---------- drawing: a jet-age poster. Flat shapes, one light from the top left, long shadows */
const INK='#1e2c39',PAPER='#fbf1dc',BRASS='#f2b632',BRASSD='#b97a12';
let g;/* the canvas being drawn on */
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const hexs={};const rgb=h=>hexs[h]||(hexs[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')},dk=(c,t=.25)=>mix(c,'#1b2440',t),lt=(c,t=.3)=>mix(c,'#fff6df',t);
const fill=(c)=>{g.fillStyle=c;g.fill()},line=(c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const P=()=>g.beginPath(),rr=(x,y,w,h,r)=>{P();g.roundRect(x,y,w,h,r)},box=(x,y,w,h,r,c)=>{rr(x,y,w,h,r);fill(c)},disc=(x,y,r,c)=>{P();g.arc(x,y,r,0,TAU);fill(c)},oval=(x,y,a,b,c,t=0)=>{P();g.ellipse(x,y,a,b,t,0,TAU);fill(c)},poly=(p,c)=>{P();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.closePath();if(c)fill(c)},seg=(a,b,c,d,col,w)=>{P();g.moveTo(a,b);g.lineTo(c,d);line(col,w)},arc=(x,y,r,a,b,col,w)=>{P();g.arc(x,y,r,a,b);line(col,w)};
const FONT='ui-rounded,"SF Pro Rounded",Nunito,"Trebuchet MS",system-ui,sans-serif',text=(s,x,y,z,c,al='center',w=900)=>{g.font=`${w} ${z}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
const inked=(s,x,y,z,c,k=INK,al='center')=>{g.font=`900 ${z}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=z*.26;g.strokeStyle=k;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
const eOut=t=>1-(1-t)*(1-t)*(1-t),back=t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);

/* what each case looks like: shape, colour, second colour, pattern, eyes, mouth */
const LOOK={
 jane:['suit','#c98f55','#8a5a2e','','dot','flat'],colin:['wheel','#3f7fb5','#f0c24b','band','keen','grin'],tweed:['suit','#8f8560','#5d5638','plaid','old','stache'],mo:['brief','#d8b06a','#8c6426','','specs','flat'],best:['doc','#5b3550','#e9c46a','dots','lash','small'],faith:['trunk','#8b5a3c','#e8c581','bands','old','stache'],
 squeak:['suit','#f07a4a','#ffe08a','zip','wide','ow'],kazoo:['tin','#f2b84b','#d3472f','stripe','wide','sing'],tess:['horn','#d9482f','#f6c653','','keen','sing'],yodel:['sack','#5da06b','#f3e3c0','plaid','shut','sing'],olga:['trunk','#8f2342','#f5cf73','swag','lash','sing'],brass:['horn','#e6a823','#7a2036','stars','wide','sing'],
 gym:['duff','#2f9e8f','#f4efe0','band','keen','grin'],sprint:['sack','#1f8fc4','#ffd45c','bolt','keen','grin'],nick:['duff','#25395c','#5fd0c0','bolt','side','smirk'],skate:['duff','#7e57b8','#ffb347','stars','keen','tongue'],flash:['wheel','#f3f0e4','#e8452f','bolt','side','smirk'],gone:['sack','#101f3d','#54e0d0','stars','side','grin'],
 beige:['suit','#d9c9a6','#bba97f','','side','small'],curtain:['robe','#a2384c','#e9b04a','drape','peek','none'],fern:['fern','#7a5a36','#3f8f4e','bands','peek','small'],shy:['robe','#8fb0a0','#f3ead2','door','peek','small'],nota:['nota','#6d7f94','#2a2f3a','','specs','stache'],nothing:['suit','#46586a','#58708a','tile','side','flat'],
 hattie:['hat','#f2a3b8','#b8355c','stripe','lash','kiss'],candy:['tin','#fff0ea','#e8506d','swirl','wink','tongue'],clutch:['purse','#e0476c','#ffd3a8','','lash','kiss'],letters:['mail','#fbe9d2','#d6455c','','wink','small'],velvet:['hat','#4f2a68','#e8b7d8','dots','half','smirk'],throb:['purse','#b0123f','#ffd54f','stars','half','grin'],
 kevin:['crate','#b98a55','#7d5730','','cross','flat'],tina:['tool','#d8432f','#e8e2d2','','cross','teeth'],strong:['safe','#5f7083','#e6b84a','','cross','flat'],anvil:['crate','#4c5566','#e27a3a','iron','tired','frown'],bruno:['piano','#2b2430','#f6f0e2','','tired','teeth'],vault:['safe','#c79a2e','#4a3414','rivet','cross','teeth'],
 box:['nest','#d9a866','#a9743a','','dot','small'],pete:['mail','#c9a06a','#c43f3f','string','wide','ow'],eggs:['egg','#c4bda8','#fbf4e4','','tired','small'],dolls:['doll','#e2574c','#ffd15c','dots','lash','small'],max:['doll','#2d7f9f','#ffcf6b','swirl','dot','grin'],down:['nest','#8fb7c9','#5b87a0','stars','wide','ow'],
 mine:['suit','#2f9d5c','#f2c14b','mend','dot','grin']};
const SIZE={suit:[37,27],wheel:[27,35],brief:[37,24],doc:[38,27],trunk:[43,31],horn:[46,25],duff:[44,24],sack:[31,35],hat:[37,27],purse:[34,28],tin:[35,25],safe:[37,34],crate:[41,31],tool:[42,26],piano:[47,39],mail:[36,27],egg:[42,22],nest:[37,35],doll:[30,37],robe:[31,43],fern:[38,28],nota:[37,29]};
const shapePath=(k,w,h)=>{const x=-w/2,y=-h;P();switch(k){
 case'doc':g.moveTo(x,0);g.lineTo(x+w,0);g.quadraticCurveTo(x+w+1,y+9,x+w-7,y);g.lineTo(x+7,y);g.quadraticCurveTo(x-1,y+9,x,0);break;
 case'trunk':g.moveTo(x+2,0);g.lineTo(x,y+12);g.quadraticCurveTo(x+1,y,x+13,y);g.lineTo(x+w-13,y);g.quadraticCurveTo(x+w-1,y,x+w,y+12);g.lineTo(x+w-2,0);break;
 case'horn':g.moveTo(x,y+8);g.quadraticCurveTo(x+w*.55,y+7,x+w-5,y-2);g.quadraticCurveTo(x+w+3,y+h/2,x+w-5,2);g.quadraticCurveTo(x+w*.55,-1,x+4,0);g.quadraticCurveTo(x-4,-6,x,y+8);break;
 case'duff':g.roundRect(x,y,w,h,[11,11,8,8]);break;
 case'sack':g.moveTo(x+3,0);g.quadraticCurveTo(x-3,y*.5,x+3,y+9);g.quadraticCurveTo(x+6,y-1,0,y);g.quadraticCurveTo(x+w-6,y-1,x+w-3,y+9);g.quadraticCurveTo(x+w+3,y*.5,x+w-3,0);break;
 case'purse':g.moveTo(0,1);g.bezierCurveTo(x-6,-9,x-4,y-1,x+9,y);g.bezierCurveTo(-5,y,0,y+4,0,y+6);g.bezierCurveTo(0,y+4,5,y,-x-9,y);g.bezierCurveTo(-x+4,y-1,-x+6,-9,0,1);break;
 case'doll':g.moveTo(x+4,0);g.bezierCurveTo(x-5,-14,x+4,y+16,x+7,y+10);g.bezierCurveTo(x+7,y-3,-x-7,y-3,-x-7,y+10);g.bezierCurveTo(-x-4,y+16,-x+5,-14,-x-4,0);break;
 case'egg':g.moveTo(x+1,0);g.lineTo(x,y+11);for(let i=0;i<3;i++){const a=x+i*w/3;g.quadraticCurveTo(a+w/6,y-5,a+w/3,y+11)}g.lineTo(-x-1,0);break;
 case'nest':g.rect(x,y*.6,w,h*.6);break;
 case'hat':case'tin':g.moveTo(x,y+5);g.quadraticCurveTo(0,y-4,-x,y+5);g.lineTo(-x-1,-3);g.quadraticCurveTo(0,5,x+1,-3);break;
 default:g.roundRect(x,y,w,h,k==='safe'||k==='crate'||k==='mail'?3:k==='robe'?[9,9,3,3]:6)}g.closePath()};
const star=(x,y,r,c,n=5)=>{P();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();fill(c)};
const pattern=(p,w,h,c,b)=>{const x=-w/2,y=-h;if(p==='band'){g.fillStyle=b;g.fillRect(x-3,y+h*.7,w+6,4)}
 if(p==='stripe'){g.fillStyle=b;for(let i=0;i<5;i++)g.fillRect(x+i*w/4.5-1,y-6,w/9,h+9)}
 if(p==='plaid'){g.globalAlpha=.55;g.fillStyle=b;for(let i=0;i<4;i++){g.fillRect(x+4+i*w/3.7,y-3,2.4,h+6);g.fillRect(x-3,y+3+i*h/3.6,w+6,2)}g.globalAlpha=1}
 if(p==='dots')for(let i=0;i<15;i++)disc(x+4+(i%5)*w/4.6+(i>4&&i<10?3:0),y+5+Math.floor(i/5)*h/2.9,1.7,b);
 if(p==='stars')for(let i=0;i<6;i++)star(x+5+(i%3)*w/2.7+(i>2?4:0),y+6+Math.floor(i/3)*h/1.7,3,b);
 if(p==='bands'){g.fillStyle=b;g.fillRect(x+w*.17,y-3,3.4,h+6);g.fillRect(x+w*.76,y-3,3.4,h+6)}
 if(p==='bolt')poly([x+w-9,y+3,x+w-16,y+h*.52,x+w-11,y+h*.5,x+w-15,y+h-2,x+w-4,y+h*.4,x+w-9,y+h*.42],b);
 if(p==='swag'){for(let i=0;i<3;i++)arc(x+w/6+i*w/3,y+2,w/6,0,Math.PI,b,2.4)}
 if(p==='zip'){g.fillStyle=b;for(let i=0;i<13;i++)g.fillRect(x+2+i*3,y+3.5+(i%2),1.8,2)}
 if(p==='drape'){for(let i=0;i<5;i++){g.fillStyle=i%2?dk(c,.22):lt(c,.12);g.fillRect(x+i*w/5,y-2,w/5+.5,h+4)}box(x-2,y-1,w+4,5,2,b)}
 if(p==='door'){seg(0,y+4,0,0,dk(c,.3),1.4);disc(-3,y+h*.62,1.4,b);disc(3,y+h*.62,1.4,b);g.strokeStyle=lt(c,.3);g.lineWidth=1.2;g.strokeRect(x+4,y+5,w/2-7,h-10);g.strokeRect(3,y+5,w/2-7,h-10)}
 if(p==='tile'){g.globalAlpha=.6;for(let i=0;i<24;i++)if((i+Math.floor(i/6))%2)box(x+(i%6)*6.4,y+Math.floor(i/6)*7,6.4,7,0,b);g.globalAlpha=1}
 if(p==='swirl'){for(let i=0;i<4;i++){P();g.arc(x+w*.5,y+h*.5,4+i*5.5,i*1.3,i*1.3+2.4);line(b,3)}}
 if(p==='iron')for(let i=0;i<8;i++)disc(x+4+(i%4)*w/3.6,i<4?y+4:-4,1.5,b);
 if(p==='rivet')for(let i=0;i<10;i++)disc(x+3+(i%5)*w/4.6,i<5?y+3:-3,1.3,b);
 if(p==='string'){seg(0,y,0,1,b,2);seg(x,y*.45,-x,y*.45,b,2);oval(-4,y,4,2.4,b,-.4);oval(4,y,4,2.4,b,.4)}
 if(p==='mend'){poly([-w/2,-9,-w/2,2,-w/2+12,2],b);g.strokeStyle=INK;g.lineWidth=1.1;for(let i=0;i<3;i++)seg(-w/2+2+i*3.4,-7+i*2.6,-w/2+4.6+i*3.4,-9.6+i*2.6,INK,1.1)}};
const STC=['','#e4572e','#2f6fb0','#8a4fb5','#f2b632'];
/* the five stickers also differ in shape */
const stick=(k,x,y,z=1)=>{g.save();g.translate(x,y);g.scale(z,z);if(k===1){box(-7,-5,14,10,2,'#fff8e6');box(-6,-4,12,8,1.4,STC[1]);poly([-2.4,-2.6,2.4,-2.6,1.4,.4,-1.4,.4],'#fff');box(-.5,.3,1,1.8,0,'#fff');box(-2,2,4,1,0,'#fff')}
 if(k===2){poly([-7.5,0,-3.5,-5.5,7,-5.5,7,5.5,-3.5,5.5],'#fff8e6');poly([-6,0,-3,-4.3,5.8,-4.3,5.8,4.3,-3,4.3],STC[2]);poly([-2,-2.4,1,0,-2,2.4],'#fff');poly([1,-2.4,4,0,1,2.4],'#fff')}
 if(k===3){disc(0,0,7.2,'#fff8e6');disc(0,0,6,STC[3]);star(0,0,4.2,'#fff')}
 if(k===4){star(0,0,9.4,'#fff8e6',8);star(0,0,8,STC[4],8);poly([-5,-1,0,-2.6,5,-1,1,1,0,3.4,-1,1],'#7a3d00')}g.restore()};
const bodyArt=(d,st)=>{const [k,c,b,p]=LOOK[d],[w,h]=SIZE[k],x=-w/2,y=-h;
 /* handles and things behind */
 if(['suit','brief','trunk','nota','fern','crate','tool','safe'].includes(k)){P();g.roundRect(-7,y-6,14,12,4);line(dk(k==='safe'?c:b,.15),3)}
 if(k==='wheel'){seg(-6,y,-6,y-9,'#8793a0',2.2);seg(6,y,6,y-9,'#8793a0',2.2);box(-9,y-12,18,4.4,2,INK)}
 if(k==='doc'){P();g.ellipse(0,y,9,8,0,Math.PI,0);line(b,3)}if(k==='duff'){P();g.ellipse(0,y+3,13,9,0,Math.PI,0);line(dk(c,.35),3)}
 if(k==='sack'){P();g.ellipse(0,y+1,5,5,0,Math.PI,0);line(dk(c,.35),2.6);oval(x+1,y*.45,5,10,dk(c,.3));oval(-x-1,y*.45,5,10,dk(c,.35))}
 if(k==='purse'){P();g.ellipse(0,y+3,12,11,0,Math.PI,0);line(b,2)}
 if(k==='fern')for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.36,l=17+((i*7)%5)*2;g.save();g.translate(0,y+4);g.rotate(a);oval(l*.55,0,l*.6,3.6,i%2?b:lt(b,.22));g.restore()}
 if(k==='hat'){oval(-7,y-1,7,4,dk(b,.1),.5);oval(7,y-1,7,4,b,-.5)}
 shapePath(k,w,h);fill(c);g.save();g.clip();pattern(p,w,h,c,b);
 if(k==='crate'){for(let i=0;i<4;i++){box(x+1,y+1+i*h/4,w-2,h/4-1.4,1,i%2?c:lt(c,.14))}g.save();g.globalAlpha=.9;seg(x+3,-2,-x-3,y+3,b,4.4);box(x,y,4.4,h,0,b);box(-x-4.4,y,4.4,h,0,b);g.restore();if(p)pattern(p,w,h,c,b)}
 if(k==='tool'){box(x-1,y,w+2,8,0,b);box(-5,y+5,10,5,1.4,INK)}
 if(k==='safe'){box(x+4,y+4,w-8,h-8,2,dk(c,.18));box(x+5.4,y+5.4,w-10.8,h-10.8,2,c)}
 if(k==='piano'){box(x,y,w,7,0,lt(c,.18));box(x+3,-14,w-6,7,1,b);for(let i=0;i<9;i++)box(x+5.5+i*4.4,-14,1.7,4.4,0,INK)}
 if(k==='brief')box(x,y+h*.42,w,1.6,0,dk(c,.35));
 if(k==='doc'){box(x,y-1,w,5,0,b)}
 if(k==='tin'||k==='hat'){box(x-1,y,w+2,8,0,k==='tin'?b:dk(b,.05));oval(0,y+3,w*.44,4,lt(k==='tin'?b:b,.26))}
 if(k==='doll'){P();g.ellipse(0,y*.62,w,9,0,0,TAU);line(b,2.6)}
 if(k==='egg'){box(x,-9,w,2,0,dk(c,.25))}
 if(k==='mail'&&!p){poly([x,y,-x,y,0,y+h*.55],lt(c,.35));seg(x,y,0,y+h*.55,dk(c,.2),1.4);seg(-x,y,0,y+h*.55,dk(c,.2),1.4)}
 if(k==='nest'){box(x,y*.6,w,3,0,b)}
 /* light and shade */
 g.globalAlpha=.2;g.fillStyle='#14204a';g.fillRect(w*.27,y-6,w,h+9);g.fillRect(x-4,-5,w+8,9);g.globalAlpha=.32;g.fillStyle='#fff';g.fillRect(x-1,y-3,w*.7,3.4+2);g.globalAlpha=1;g.restore();
 if(k==='nest'){box(-w*.34,y*.86,w*.68,h*.28,1.5,lt(c,.18));box(w*.1,y*.86,w*.24,h*.28,1,dk(lt(c,.18),.2));box(-w*.2,y*1.06,w*.4,h*.22,1.5,b);if(p)star(0,y*.96,2.4,b)}
 if(k==='suit'||k==='trunk'||k==='nota')for(const q of [x,-x-7])box(q,y-.4,7,6,[q<0?5:1,q<0?1:5,2,2],dk(b,.08));
 if(k==='trunk'||k==='brief'||k==='tool')box(-3.4,y+h*.36,6.8,6,1.5,k==='tool'?INK:lt(b,.2));
 if(k==='purse'){disc(-3,y+7,2.8,b);disc(3,y+7,2.8,lt(b,.3))}
 if(k==='safe'){disc(w*.28,-7,4.4,b);disc(w*.28,-7,2,INK)}
 if(k==='egg')for(let i=0;i<3;i++)oval(x+w/6+i*w/3,y+3,5,6,b);
 if(k==='hat'){P();g.moveTo(0,y+1);g.lineTo(-6,y+9);line(b,3)}
 if(st)stick(st,x+6,-6,1)};
/* faces are drawn live: eyes that blink and look, a mouth with moods */
const faceAt=(k,w,h)=>k==='horn'?[7,-h*.52]:k==='egg'?[0,-6]:k==='nest'?[0,-h*.34]:k==='safe'?[-2,-h*.6]:k==='piano'?[0,-h*.62]:k==='robe'?[0,-h*.66]:k==='doll'?[0,-h*.76]:k==='sack'?[0,-h*.58]:k==='trunk'?[0,-h*.44]:k==='purse'?[0,-h*.48]:k==='tool'?[0,-h*.42]:[0,-h*.52];
let FI=INK;const lum=h=>{const c=rgb(h);return c[0]*.3+c[1]*.55+c[2]*.15};
const eyes=(e,x,y,mood,bl,lx,ly,t)=>{const s=e==='wide'||mood==='scared'?4.7:4,gap=6.2,sl=mood==='sleep';for(const q of [-1,1]){const ex=x+q*gap,hid=(e==='shut'&&mood!=='scared')||(e==='wink'&&q>0&&mood!=='scared');
  if(sl||bl||hid){arc(ex,y-.6,3,.15,Math.PI-.15,FI,1.8);continue}
  disc(ex,y,s,'#fffaf0');const side=e==='side'?1.5*Math.sin(t*.7)>0?1.5:-1.5:0,px=ex+clamp(lx*1.7+side,-2,2),py=y+clamp(ly*1.6,-1.6,1.6);disc(px,py,mood==='scared'?1.6:2.2,INK);disc(px-.7,py-.8,.75,'#fff');
  if((e==='half'||e==='tired'||e==='old')&&mood!=='scared'){P();g.arc(ex,y,s+.3,Math.PI,0);g.closePath();fill(e==='old'?'#d9d2c0':'#00000055');}
  if(e==='lash')for(let i=0;i<3;i++)seg(ex+q*(1+i*1.4),y-3.7+i*.8,ex+q*(2.2+i*2),y-6.4+i*1.4,FI,1.2);
  if(e==='cross'||mood==='cross')seg(ex-q*3.8,y-2.6,ex+q*4,y-5.6,FI,2.2);if(e==='keen'&&mood!=='scared')seg(ex-3,y-6-(q>0?1:0),ex+3,y-6.4,FI,1.7);
  if(mood==='scared')seg(ex-q*4,y-7.4,ex+q*3.4,y-5.6,FI,1.6);
  if(e==='specs'){arc(ex,y,5.1,0,TAU,FI,1.5)}}
 if(e==='specs')seg(x-1.4,y,x+1.4,y,FI,1.5);if(e==='peek'&&mood!=='scared'){}};
const mouthArt=(m,x,y,mood,t)=>{if(mood==='sleep'){oval(x,y+5.4,1.8,1.4,FI);return}if(mood==='scared'){P();g.moveTo(x-5,y+7);for(let i=1;i<6;i++)g.lineTo(x-5+i*2,y+(i%2?5:7));line(FI,1.7);return}
 if(mood==='sing'||m==='sing'&&mood==='cough'){oval(x,y+7,4.4,4.6,'#5b1626');oval(x,y+9.4,3,1.8,'#f07a86');return}
 if(mood==='happy'||mood==='cough'){P();g.moveTo(x-4.6,y+4.4);g.quadraticCurveTo(x,y+12,x+4.6,y+4.4);g.closePath();fill('#5b1626');return}
 switch(m){case'flat':seg(x-3.4,y+6,x+3.4,y+6,FI,1.8);break;case'grin':P();g.arc(x,y+3.6,4,.2,Math.PI-.2);line(FI,1.9);break;case'stache':oval(x-3,y+5.4,3.8,1.9,'#4a3a2c',-.3);oval(x+3,y+5.4,3.8,1.9,'#4a3a2c',.3);break;case'small':P();g.arc(x,y+4.6,2,.2,Math.PI-.2);line(FI,1.6);break;case'ow':oval(x,y+6,2,2.4,FI);break;case'sing':oval(x,y+6.2,2.8,3,'#5b1626');break;case'smirk':P();g.moveTo(x-2.6,y+6);g.quadraticCurveTo(x+1.6,y+7.6,x+4,y+4);line(FI,1.8);break;case'tongue':P();g.arc(x,y+3.6,4,.1,Math.PI-.1);line(FI,1.8);oval(x+1.6,y+8,1.9,2.4,'#ee6d7d');break;case'kiss':oval(x,y+6,2.7,2.1,'#c2213f');seg(x-2.6,y+6,x+2.6,y+6,'#7c1027',.9);break;case'frown':P();g.arc(x,y+9,4,Math.PI+.3,-.3);line(FI,1.9);break;case'teeth':box(x-5,y+4,10,4.4,1.4,'#fffaf0');g.strokeStyle=INK;g.lineWidth=.9;for(let i=-1;i<2;i++)seg(x+i*2.5,y+4,x+i*2.5,y+8.4,INK,.9);rr(x-5,y+4,10,4.4,1.4);line(FI,1.1);break}};
const nose=(x,y)=>{oval(x,y+2.6,3.2,2.8,'#f2a08a');};
let RES=2;const sprites=new Map;const bodyOf=(d,st)=>{const k=d+st;let c=sprites.get(k);if(!c){const o=g;c=cvs(76*RES,76*RES);g=c.getContext('2d');g.scale(RES,RES);g.translate(38,66);bodyArt(d,st);g=o;sprites.set(k,c)}return c};
/* one case, feet at 0,0. o: t, run, mood, look x y, f, sq, small */
const caseArt=(d,st,o={})=>{const [k,,b,,e,m]=LOOK[d],[w,h]=SIZE[k],t=o.t||0,run=o.run,bob=run?Math.abs(Math.sin(t*13))*3.4:Math.sin(t*2.2+w)*.5,wob=run?Math.sin(t*13)*.07:o.shake?Math.sin(t*50)*.08:0,leg=o.noleg?0:7;
 const lc=dk(LOOK[d][1],.45),n=w>39?4:2;if(leg)for(let i=0;i<n;i++){const lx=(i-(n-1)/2)*(w/(n+.4)),ph=run?Math.sin(t*13+i*2.4):0,fx=lx+ph*4.6,fy=run?-Math.max(0,Math.cos(t*13+i*2.4))*3.4:0;seg(lx,-leg-1-bob*.4,fx,fy-1.4,lc,3);oval(fx+(o.f||1)*1.3,fy-1,3.7,2.2,d==='mine'?'#c9402f':INK)}
 g.save();g.translate(0,-leg-bob);g.rotate(wob);const q=o.sq||0;g.scale(1+q*.5,1-q);if(o.mood==='cough')g.scale(1.06,.93);
 const im=bodyOf(d,st);g.drawImage(im,-38,-66,76,76);FI=lum(LOOK[d][1])<66?'#ffe9c4':INK;const [fx,fy]=faceAt(k,w,h),bl=((t*.31+w*.13+h)%1)<.035;
 if(k==='robe'&&e==='peek'){box(fx-10,fy-5,20,10,3,'#1a1420')}eyes(e,fx+(o.lx||0)*1.4,fy,o.mood,bl,o.lx||0,o.ly||0,t+w);
 if(d==='nota'){nose(fx,fy);oval(fx-4,fy+6.6,4.8,2.2,INK,-.3);oval(fx+4,fy+6.6,4.8,2.2,INK,.3)}else if(!(m==='none'&&o.mood!=='scared'))mouthArt(m,fx+(o.lx||0)*1.4,fy,o.mood,t);
 if(o.rib){g.save();g.translate(w/2-4,-h+3);poly([0,-2,-8,-7,-8,2],'#ef5b45');poly([0,-2,8,-7,8,2],'#ef5b45');disc(0,-2,3,'#c43a2a');g.restore()}
 if(o.bud){box(-w/2+1,-h*.98,w-2,3.4,1.5,'#ef5b45');star(w/2-7,-h+1.6,4.4,'#ffd95a')}
 g.restore()};
const iceArt=(t,k)=>{g.save();g.translate(0,-2);poly([-19,0,19,0,22,-7,20,-33,13,-39,-15,-38,-21,-30,-22,-7],'#a9dcea');poly([-15,-38,13,-39,20,-33,-9,-31,-21,-30],'#e2f7fa');poly([-9,-31,20,-33,22,-7,19,0,-7,0],'#7fc3da');g.globalAlpha=.5;poly([-17,-26,-12,-27,-14,-8,-18,-8],'#fff');poly([4,-26,8,-26,-1,-6,-4,-6],'#fff');g.globalAlpha=1;text('?',6,-15,18,'#1e6f8c');if(k<1)for(let i=0;i<3;i++){const q=(t*.8+i*.33)%1;oval(-14+i*13,-30+q*30,1.6,2.4,'#5fb1cf')}g.restore()};
/* ---------- porters. coat, trim, skin, hair, hat, height, width */
const FOLK={you:['#f0a52b','#e4513a','#c98a5e','#3a2418','pill',1,1],pim:['#3f9aa5','#f4e6c3','#f2c9a2','#b5652e','big',.86,.9],val:['#6b3472','#e8c25a','#f0cdb4','#e9e4ef','fur',1.14,.9],lul:['#2b4d86','#f0c04a','#a8714a','#2a1c14','pilot',1.05,1.05],bar:['#75532f','#e0a33a','#e8b48c','#d9d3c6','flat',1,1.28],mop:['#4c9b57','#fbf1dc','#8b5a3a','#1f1a1a','scarf',.97,1],lef:['#d9553b','#fbf1dc','#f0c6a0','#c9862b','pill',.92,.88],rig:['#2f7fb0','#fbf1dc','#f0c6a0','#c9862b','pill',.92,.88],nan:['#8fc0cf','#b03a48','#f0d0bb','#f2f2f2','wool',.94,1.16],zip:['#7f55c0','#58e0c0','#c48a60','#ff6f61','helmet',.88,.86],hed:['#1f2f45','#f2b632','#eab690','#6b6660','grand',1.22,1.24],insp:['#5a6470','#e8e2d2','#d9a47c','#2a2430','cap',1.1,.98]};
const GUESTS=[['#7c8a4a','#c4b98a',2],['#e8506d','#ffd15c',0],['#c43f3f','#fff',1],['#8a6bb0','#e8e0c8',2],['#d97f2f','#5a3a20',0],['#1f8a7a','#ffd15c',1],['#33404f','#c8ced6',1],['#7a3a6a','#444',1],['#22252c','#e8e2d2',2],['#4f7ab0','#e0b060',1],['#e4513a','#6fc3d0',0],['#a05a8a','#eee',2]];
/* o: t, step, v, f, up (arms), mood, side, hold */
const person=(L,o)=>{const [coat,trim,skin,hair,hat,sz,wd]=L,t=o.t,run=clamp((o.v||0)/110,0,1),ph=(o.step||0)*.105,cx=Math.cos(o.f),sy=Math.sin(o.f),bob=run?Math.abs(Math.sin(ph))*3.2*run:Math.sin(t*2.4+sz*9)*.6,sd=cx>=0?1:-1,bk=sy<-.55&&!o.front;
 g.save();g.scale(sz*(1+(o.sq||0)*.4),sz*(1-(o.sq||0)));if(o.down){g.translate(0,-7);g.rotate(sd*1.35);g.translate(0,8)}
 /* legs */
 const sk=hat==='helmet';for(const q of [-1,1]){const a=Math.sin(ph+(q>0?Math.PI:0))*run,lx=q*4.2*wd,fx=lx+a*cx*7,fy=Math.min(0,-Math.max(0,Math.cos(ph+(q>0?Math.PI:0)))*4.2*run)+a*sy*2.5;seg(lx,-13-bob,fx,fy-2.4,dk(coat,.5),5);oval(fx+cx*1.6,fy-1.6,4.4,2.6,o.boots||INK);if(sk)for(const e of [-2,2])disc(fx+cx*1.6+e,fy+.4,1.6,trim)}
 g.translate(0,-bob);g.rotate(cx*run*.1);
 const w=10.5*wd,arm=(q,back)=>{const up=o.up?1:0,a=Math.sin(ph+(q>0?0:Math.PI))*run,sx=q*w*.86,sY=-26;let ex,ey;if(up){ex=q*(9+(o.hw||0));ey=-47}else if(o.wave&&q>0){ex=q*w+6+Math.sin(t*14)*4;ey=-44}else if(o.stick&&q===sd){ex=sx+sd*7;ey=-24}else{ex=sx+q*2.4+a*cx*8;ey=-15.5-Math.abs(a)*3-(o.tip?9:0)}P();g.moveTo(sx,sY);g.quadraticCurveTo(sx+q*(up?6:4),(sY+ey)/2,ex,ey);line(back?dk(coat,.28):dk(coat,.12),5.4);disc(ex,ey,3.1,skin);box(ex-3,ey+(up?2.4:-4.6),6,2.4,1,trim)};
 if(!bk)arm(-sd,1);else{arm(-1);arm(1)}
 /* coat */
 P();g.moveTo(-w*.72,-31);g.quadraticCurveTo(-w*1.12,-20,-w*1.06,-10.5);g.quadraticCurveTo(0,-7.6,w*1.06,-10.5);g.quadraticCurveTo(w*1.12,-20,w*.72,-31);g.closePath();fill(coat);g.save();g.clip();g.globalAlpha=.22;g.fillStyle='#14204a';g.fillRect(w*.3,-34,20,30);g.globalAlpha=1;g.fillStyle=trim;g.fillRect(-20,-13,40,2.2);
 if(!bk){const mx=cx*4;if(hat==='fur'){}else if(hat==='grand'){for(let i=0;i<4;i++){seg(mx-5,-28+i*4,mx+5,-28+i*4,trim,1.6)}}else{for(let i=0;i<3;i++){disc(mx-2.6,-26+i*4.6,1.2,trim);disc(mx+2.6,-26+i*4.6,1.2,trim)}}if(hat==='scarf'||hat==='wool'){box(mx-6,-26,12,16,3,trim)}}
 g.restore();if(hat==='grand')for(const q of [-1,1]){oval(q*w*.74,-31,5,2.6,trim);for(let i=-1;i<2;i++)seg(q*w*.74+i*2.6,-30,q*w*.74+i*2.8,-26.6,trim,1.5)}
 if(hat==='fur')for(let i=-3;i<4;i++)disc(i*3,-31+Math.abs(i)*.5,3.8,i%2?'#f4ead8':'#e0d2b8');
 if(!bk)arm(sd);
 /* head */
 const hx=cx*2.4,hy=-39,fx=hx+cx*3.4,fy=hy+(sy>0?sy*1.2:sy*.6);disc(hx,hy,9.4,skin);g.save();P();g.arc(hx,hy,9.4,0,TAU);g.clip();g.globalAlpha=.16;g.fillStyle='#5a1f2a';g.fillRect(hx+4,hy-12,12,24);g.globalAlpha=1;
 if(bk){disc(hx,hy-1,9.6,hair)}else{g.fillStyle=hair;P();g.ellipse(hx-cx*5,hy-6,11,6.4,0,0,TAU);g.fill();if(Math.abs(cx)>.5)oval(hx-sd*8,hy-1,4,8,hair)}g.restore();
 if(!bk){const sl=o.mood==='sleep',mad=o.mood==='mad',sc=o.mood==='shock',bl=((t*.27+sz*3)%1)<.03;for(const q of [-1,1]){const ex=fx+q*3.4;if(sl||bl)arc(ex,fy-.6,2,.1,Math.PI-.1,INK,1.4);else{disc(ex,fy-.4,sc?2.8:1.7,sc?'#fff':INK);if(sc)disc(ex,fy-.4,1.1,INK)}if(mad)seg(ex-q*2.6,fy-3,ex+q*2.6,fy-5,INK,1.7);else if(sc||L===FOLK.pim)seg(ex-q*2.6,fy-5,ex+q*2.2,fy-4,INK,1.3)}
  oval(fx+cx*2.2,fy+1.8,2.2,1.8,mix(skin,'#d8573c',.4));
  if(hat==='flat'||hat==='grand'){P();g.moveTo(fx-7,fy+3);g.quadraticCurveTo(fx,fy+(hat==='flat'?15:7),fx+7,fy+3);g.quadraticCurveTo(fx,fy+4.4,fx-7,fy+3);fill(hair)}
  else if(mad)arc(fx,fy+7,2.6,Math.PI+.3,-.3,INK,1.5);else if(sc)oval(fx,fy+5.6,1.8,2.3,'#5b1626');else if(sl)oval(fx,fy+5,1.3,1,'#5b1626');else if(o.mood==='glee'){P();g.arc(fx,fy+3.6,3.6,.05,Math.PI-.05);g.closePath();fill('#5b1626')}else arc(fx,fy+3.4,2.7,.25,Math.PI-.25,INK,1.4);
  if(hat==='wool'||hat==='cap'&&o.specs){for(const q of [-1,1])arc(fx+q*3.4,fy-.4,3.2,0,TAU,INK,1)}
  if(hat==='fur'){disc(hx-sd*8.6,hy+5,1.8,trim)}}
 /* hats */
 const top=hy-7.4;g.save();g.translate(hx,top);g.rotate(cx*.06);switch(hat){
 case'pill':box(-7.6,-7.4,15.2,9,3,trim);oval(0,-7,7.4,2.4,lt(trim,.22));box(-7.8,-.8,15.6,2.6,1,L===FOLK.you?'#ffe08a':dk(trim,.3));if(!bk)disc(cx*4,-3.4,2,BRASS);if(!bk&&L===FOLK.you)g.restore(),g.save(),arc(hx,hy,9.2,.5,Math.PI-.5,dk(trim,.3),1.2);break;
 case'big':P();g.ellipse(0,-3,13,9,0,Math.PI,0);g.closePath();fill(coat);box(-10,-4,20,4.4,2,trim);oval(cx*7,1.2,9.4,3.2,dk(coat,.35));break;
 case'fur':P();g.ellipse(-sd*2,-3,11,5,-.12*sd,0,TAU);fill(coat);P();g.ellipse(-sd*2,-6,7,5,0,Math.PI,0);fill(coat);P();g.moveTo(sd*3,-7);g.quadraticCurveTo(-sd*8,-22,-sd*17,-12);line('#ef7fa0',3.4);break;
 case'pilot':P();g.ellipse(0,-3,12,7.4,0,Math.PI,0);g.closePath();fill('#f3efe2');box(-9.4,-4,18.8,4.6,1.5,coat);oval(cx*6,1,8,2.6,INK);poly([cx*4-5,-3,cx*4,-1,cx*4+5,-3,cx*4,-4.4],trim);break;
 case'flat':P();g.ellipse(cx*3,-1.5,12,5.4,0,Math.PI,0);g.closePath();fill(dk(coat,.25));oval(cx*8,-.8,6.4,2.2,dk(coat,.4));break;
 case'scarf':P();g.ellipse(0,0,10,8.4,0,Math.PI,0);g.closePath();fill('#e4513a');for(let i=0;i<4;i++)disc(-6+i*4,-3-(i%2)*2,1,'#fff');oval(-sd*10,0,4,2.4,'#e4513a',.6*sd);break;
 case'wool':P();g.ellipse(0,0,10.4,9.4,0,Math.PI,0);g.closePath();fill(trim);for(let i=-2;i<3;i++)seg(i*4,-7+Math.abs(i)*1.6,i*4.4,-1,lt(trim,.25),1.2);disc(0,-10,3.8,'#fff');box(-10.6,-2.4,21.2,3.6,1.8,lt(trim,.3));break;
 case'helmet':P();g.ellipse(0,1,10.6,10,0,Math.PI,0);g.closePath();fill(trim);poly([-3,-8.6,3,-8.6,2,1,-2,1],dk(trim,.3));poly([-sd*4,-7,-sd*16,-11+Math.sin(t*9)*2,-sd*13,-4],hair);break;
 case'grand':box(-10,-16,20,17,3,coat);oval(0,-16,11,3.6,lt(coat,.14));box(-10,-5,20,3,0,trim);box(-10,-9,20,1.4,0,trim);oval(cx*4,1.4,11,2.8,INK);if(!bk)star(cx*5,-11,3.8,trim);break;
 case'cap':P();g.ellipse(0,-1,10,7,0,Math.PI,0);g.closePath();fill(coat);oval(cx*7,0,7.6,2.4,INK);break;
 case'bun':disc(-sd*3,-5,5.4,hair);break;case'bow':oval(-5,-3,5,3,trim,.4);oval(5,-3,5,3,trim,-.4);break;case'hatty':oval(0,0,14,3.4,trim);box(-7,-8,14,8,3,trim);break}g.restore();g.restore()};
const guestLook=i=>{const [c,h,k]=GUESTS[i];return[c,mix(c,'#ffffff',.5),['#f0c6a0','#8b5a3a','#c98a5e','#f2d5bd'][i%4],h,['bow','bun','hatty'][k],i===1||i===10?.72:1,i===6?1.2:1]};
/* ---------- the halls. Everything that never moves is painted once */
const WALL=62,PAD=34;/* wall height, floor under the lowest rug */
const THEME=[
 {fl:'#f1e0bd',fl2:'#e5cd9f',ray:'#e9d2a4',ch:['#d8674a','#3f9aa5','#8a6a44'],ct:'#23807c',ct2:'#2f9691',wall:'#cfe3d4',wall2:'#a9cbbd',trim:'#e8613c',sky:['#ffd9a0','#f79a72','#6fb7c0'],belt:'#33424f',beltL:'#5a6d7b',hub:'#e8613c',light:'#fff3cf',out:'#1f6f6d',shaft:.3},
 {fl:'#4a5590',fl2:'#3d4780',ray:'#434d88',ch:['#f0b13a','#8fa0e0','#e77f95'],ct:'#2a2f66',ct2:'#363c7a',wall:'#333a73',wall2:'#282e60',trim:'#f0b13a',sky:['#171b4a','#2a2f6d','#0f1236'],belt:'#1d2145',beltL:'#525aa0',hub:'#f0b13a',light:'#ffd98a',out:'#20255a',shaft:.12,night:1},
 {fl:'#b9d3bd',fl2:'#a3c3ab',ray:'#adcbb4',ch:['#e98a3d','#3b6f86','#fff7dc'],ct:'#2f6078',ct2:'#3b728c',wall:'#8fb5b0',wall2:'#6d9896',trim:'#f0953f',sky:['#7d9aa8','#5f8294','#46697c'],belt:'#2c3f4a',beltL:'#5d7f8c',hub:'#f0953f',light:'#e4f6f2',out:'#2b586d',shaft:.12},
 {fl:'#dcebf3',fl2:'#c6dcea',ray:'#d0e4ef',ch:['#d64a62','#5fa7cc','#fff'],ct:'#a83a55',ct2:'#bb4b65',wall:'#b3cfe2',wall2:'#90b5d0',trim:'#c43f5a',sky:['#e9f6fb','#c0e0ee','#8fc0da'],belt:'#3a4c66',beltL:'#7f98b5',hub:'#c43f5a',light:'#ffffff',out:'#8e3049',shaft:.26},
 {fl:'#eccbb0',fl2:'#dfb596',ray:'#e4bfa1',ch:['#6a3f7c','#e4573d','#fff1d8'],ct:'#6a3f7c',ct2:'#7c4f90',wall:'#e2a07a',wall2:'#c98260',trim:'#6a3f7c',sky:['#ffcf7a','#f4795a','#a14a78'],belt:'#43304f',beltL:'#8a6a9a',hub:'#6a3f7c',light:'#ffe2ae',out:'#593267',shaft:.32},
 {fl:'#2e2b36',fl2:'#25222c',ray:'#39353f',ch:['#e0b04a','#b8894a','#6a6070'],ct:'#8b1f33',ct2:'#a02b40',wall:'#3a2f38',wall2:'#2b232b',trim:'#e0b04a',sky:['#f5c65a','#d98a35','#6e2f3f'],belt:'#17151c',beltL:'#8a7440',hub:'#e0b04a',light:'#ffdf94',out:'#6d1528',shaft:.2,night:1}];
const RUG={you:['#e4513a','#f0a52b','#fbe3b0'],pim:['#3f9aa5','#bfe0d8','#2b6f7a'],val:['#6b3472','#e8c25a','#4d2354'],lul:['#2b4d86','#dfe6f2','#1f3966'],bar:['#8a6238','#e0a33a','#5f4123'],mop:['#4c9b57','#fbf1dc','#357a42'],lef:['#d9553b','#2f7fb0','#fbf1dc'],nan:['#8fc0cf','#b03a48','#fff'],zip:['#7f55c0','#58e0c0','#5a3a94'],hed:['#1f2f45','#f2b632','#0f1a2a']};
const Y=y=>y*KY;
const seeded=n=>()=>{n=(n*16807)%2147483647;return(n-1)/2147483646};
/* the view behind the windows */
const windowArt=(T,h,x,y,w,hh,i)=>{g.save();rr(x,y,w,hh,[10,10,2,2]);g.clip();const G=g.createLinearGradient(0,y,0,y+hh);G.addColorStop(0,T.sky[2]);G.addColorStop(.55,T.sky[1]);G.addColorStop(1,T.sky[0]);g.fillStyle=G;g.fillRect(x,y,w,hh);const r=seeded(i*97+h*13+5);
 if(T.night)for(let k=0;k<10;k++)disc(x+r()*w,y+r()*hh*.6,.6+r()*.7,'#ffeec0');
 if(h===0||h===4){disc(x+w*.6,y+hh*.62,9,'#fff1c4')}if(h===2)for(let k=0;k<14;k++){const a=x+r()*w,b=y+r()*hh;seg(a,b,a-3,b+9,'#cfe4ea88',1)}if(h===3)for(let k=0;k<18;k++)disc(x+r()*w,y+r()*hh,1.2,'#fff');
 g.fillStyle=dk(T.sky[1],.45);g.fillRect(x,y+hh-7,w,8);if(i%3===1){/* a tail fin and body */const c=['#e4513a','#f0b13a','#e98a3d','#d64a62','#e4573d','#e0b04a'][h];oval(x+w*.45,y+hh-10,w*.5,6,'#f4efe2');poly([x+w*.1,y+hh-12,x-1,y+hh-30,x+w*.12,y+hh-30,x+w*.3,y+hh-13],c);for(let k=0;k<6;k++)disc(x+w*.3+k*5,y+hh-11,1.1,INK)}else if(i%3===2){box(x+w*.4,y+hh-26,5,22,0,dk(T.sky[1],.5));poly([x+w*.4-6,y+hh-26,x+w*.4+11,y+hh-26,x+w*.4+7,y+hh-34,x+w*.4-2,y+hh-34],dk(T.sky[1],.55));disc(x+w*.4+2.5,y+hh-36,1.6,'#ff6b4a')}
 g.restore();rr(x,y,w,hh,[10,10,2,2]);line(T.wall2,3);seg(x+w/2,y,x+w/2,y+hh,T.wall2,2)};
const plant=(x,y,z,c)=>{g.save();g.translate(x,y);g.scale(z,z);for(let i=0;i<7;i++){g.save();g.translate(0,-14);g.rotate(-Math.PI/2+(i-3)*.42);oval(13,0,14,4.2,i%2?c:lt(c,.2));g.restore()}poly([-9,-15,9,-15,6,0,-6,0],'#e8613c');box(-10,-17,20,4,1.5,'#f4a07f');g.restore()};
const seats=(x,y,n,c)=>{for(let i=0;i<n;i++){const a=x+i*19;box(a,y-19,16,15,4,c);box(a,y-19,5,15,4,lt(c,.18));box(a-1,y-6,18,5,2,dk(c,.2))}box(x-2,y-2,n*19,2.4,1,'#8d99a5');for(let i=0;i<=n;i+=n)box(x+i*18.4-1,y-2,2.4,6,1,'#6b7783')};
const shadow=(x,y,w,l,a=.2)=>{g.save();g.globalAlpha=a;P();g.ellipse(x+l*.5,y+1+l*.12,w*.5+l*.5,w*.24,.16,0,TAU);fill('#101a3a');g.restore()};
/* the tower in the middle of the ring: another one in every hall. Feet at 0,0 */
const towerArt=h=>{const T=THEME[h],c=T.hub;const base=()=>{oval(0,0,44,30,dk(c,.42));P();g.ellipse(0,-4,44,30,0,0,TAU);fill(c);P();g.ellipse(0,-9,36,24,0,0,TAU);fill(lt(c,.18))};base();
 /* the chute the cases slide down, facing you */
 poly([-15,-34,15,-34,21,20,-21,20],'#7f8f9b');poly([-12,-32,4,-32,5,20,-17,20],'#b6c4cc');box(-22,16,44,6,3,INK);
 const col=(w,H,a)=>{box(-w/2,-H,w,H-24,4,a);g.globalAlpha=.24;box(w*.12,-H,w*.38,H-24,4,'#14204a');g.globalAlpha=1};
 if(h===0){col(26,96,'#fbf1dc');box(-16,-48,32,20,6,INK);box(-13,-45,26,17,4,'#0f1820');disc(0,-98,24,dk(c,.2));disc(-1,-99,22,c);disc(-1,-99,17,'#fff8e6');for(let i=0;i<12;i++){const a=i*TAU/12;seg(-1+Math.cos(a)*13,-99+Math.sin(a)*13,-1+Math.cos(a)*15.5,-99+Math.sin(a)*15.5,INK,i%3?1:2.4)}seg(-1,-99,-1,-110,INK,2.6);seg(-1,-99,7,-95,INK,2.6);disc(-1,-99,2.4,c)}
 if(h===1){col(12,104,'#c9a24a');box(-16,-48,32,20,6,'#12152f');for(let i=0;i<14;i++){const a=i*TAU/14+.1;seg(Math.cos(a)*7,-104+Math.sin(a)*7,Math.cos(a)*(i%2?26:20),-104+Math.sin(a)*(i%2?26:20),'#c9a24a',1.6);disc(Math.cos(a)*(i%2?26:20),-104+Math.sin(a)*(i%2?26:20),3,i%2?'#fff0b8':'#ffd166')}disc(0,-104,9,'#f0b13a');disc(-2,-106,4,'#fff0b8')}
 if(h===2){col(9,92,'#6b4a34');box(-16,-48,32,20,6,INK);for(let i=0;i<6;i++){const a=Math.PI+i*Math.PI/6,b=a+Math.PI/6;P();g.moveTo(0,-124);g.quadraticCurveTo(Math.cos(a)*32,-120,Math.cos(a)*46,-86);g.quadraticCurveTo((Math.cos(a)+Math.cos(b))*23,-94,Math.cos(b)*46,-86);g.quadraticCurveTo(Math.cos(b)*32,-120,0,-124);fill(i%2?'#fbf1dc':c)}disc(0,-125,3,INK)}
 if(h===3){box(-16,-48,32,20,6,INK);disc(0,-58,22,'#fff');disc(0,-86,16,'#fff');disc(6,-56,18,'#d7e8f2');disc(5,-84,12,'#e3f0f7');disc(-3,-58,18,'#fff');disc(-2,-87,13,'#fff');for(const q of [-6,4])disc(q,-90,2,INK);poly([-1,-86,14,-83,-1,-82],'#f0953f');box(-15,-76,30,6,3,c);box(6,-74,6,16,2,c);box(-13,-108,26,5,2,INK);box(-9,-122,18,16,2,INK);box(-9,-111,18,4,0,c);for(let i=0;i<3;i++)disc(-2,-64+i*8,1.8,INK)}
 if(h===4){col(12,76,'#fff1d8');box(-16,-48,32,20,6,INK);g.save();g.translate(0,-88);for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2+.5);oval(20,-3,20,6,i%2?'#e4573d':'#fff1d8',-.16);g.restore()}disc(0,0,9,INK);disc(-1,-1,6.4,'#f0b13a');g.restore()}
 if(h===5){col(24,84,'#5a4326');box(-16,-48,32,20,6,'#0d0b10');for(let i=0;i<16;i++){const a=i*TAU/16;poly([Math.cos(a-.12)*18,-96+Math.sin(a-.12)*18,Math.cos(a)*(i%2?36:29),-96+Math.sin(a)*(i%2?36:29),Math.cos(a+.12)*18,-96+Math.sin(a+.12)*18],i%2?'#f2c55a':'#d9973a')}disc(0,-96,19,'#8b1f33');disc(-1,-97,16,'#e0b04a');text('0',-1,-95,24,'#3a1420')}
 for(let i=0;i<4;i++)box(-13+i*6.8,-43,5.8,13,1,i%2?'#28303a':'#323c48')};
/* the floor: x0 is how far it reaches beyond the hall on each side */
const floorArt=(h,x0,yb,s)=>{const T=THEME[h],H=HALL[h],r=seeded(h*31+7),L=-x0,R=W+x0,B=yb;
 g.fillStyle=T.fl;g.fillRect(L,-WALL,R-L,B+WALL);
 /* rays from the ring and one big round carpet: this hall is made of circles */
 const cx=H.cx,cy=Y(H.cy);g.save();for(let i=0;i<20;i+=2){const a=i*TAU/20,b=(i+1)*TAU/20;P();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*1400,cy+Math.sin(a)*1100);g.lineTo(cx+Math.cos(b)*1400,cy+Math.sin(b)*1100);g.closePath();fill(T.ray)}
 for(let i=0;i<(R-L)*1.3;i++){const x=L+r()*(R-L),y=r()*B,c=T.ch[Math.floor(r()*3)];g.globalAlpha=.5;g.save();g.translate(x,y);g.rotate(r()*3);g.fillStyle=c;g.fillRect(-1.5,-.8,1.4+r()*2.6,1.2+r()*1.2);g.restore()}g.globalAlpha=1;
 const ring=(a,c)=>{P();g.ellipse(cx,cy,a+H.rx,(a+H.ry)*KY,0,0,TAU);fill(c)};ring(78,T.fl2);ring(72,T.ct);ring(64,T.fl);ring(60,T.ct);
 for(let i=0;i<30;i++){const a=i*TAU/30;g.save();g.translate(cx+Math.cos(a)*(H.rx+45),cy+Math.sin(a)*(H.ry+45)*KY);g.scale(1,KY);g.rotate(a);poly([-9,0,0,-4,9,0,0,4],T.ct2);g.restore()}
 g.restore();
 /* skirting, wall, windows, the way out */
 g.fillStyle=T.wall;g.fillRect(L,-WALL-400,R-L,WALL+400);g.fillStyle=T.wall2;g.fillRect(L,-9,R-L,9);g.fillStyle=T.trim;g.fillRect(L,-12,R-L,3);g.fillStyle=lt(T.wall,.2);g.fillRect(L,-WALL-400,R-L,400);
 for(let i=0,x=L+((W/2-L)%56)-28-56;x<R;x+=56,i++)if(Math.abs(x+25-210)>62)windowArt(T,h,x+3,-WALL+3,50,45,i);
 g.fillStyle='#10183a';g.globalAlpha=.16;g.fillRect(L,0,R-L,9);g.globalAlpha=1;
 /* seats and plants outside the playing field and along the wall */
 if(x0>60){for(let i=0;i<5;i++){seats(L+64,110+i*118,Math.min(5,Math.floor((x0-90)/19)),i%2?T.ct:T.trim);seats(W+78,110+i*118,Math.min(5,Math.floor((x0-90)/19)),i%2?T.trim:T.ct);plant(W+x0-34,140+i*140,1.1,'#3f8f5e');plant(L+34,190+i*130,1,'#3f8f5e')}
  g.fillStyle=T.ct;g.fillRect(-64,0,12,B);g.fillRect(W+52,0,12,B)}
 /* rugs */
 const rug=(x,y,R0,k)=>{const [a,b,c]=RUG[k];const el=(q,col)=>{P();g.ellipse(x,Y(y),q,q*KY,0,0,TAU);fill(col)};g.save();g.globalAlpha=.2;P();g.ellipse(x+7,Y(y)+6,R0+4,(R0+4)*KY,0,0,TAU);fill('#101a3a');g.restore();el(R0+4,dk(a,.4));el(R0,a);el(R0-7,b);el(R0-11,a);
  for(let i=0;i<16;i++){const t=i*TAU/16;g.save();g.translate(x+Math.cos(t)*R0*.66,Y(y)+Math.sin(t)*R0*.66*KY);g.scale(1,KY);g.rotate(t);if(k==='val'||k==='hed')poly([-7,0,0,-5,7,0,0,5],b);else if(k==='you')poly([-8,-6,8,0,-8,6],c);else if(k==='zip')poly([-7,-2,2,-5,0,0,7,0,-3,6,0,1],b);else if(k==='nan'){box(-6,-1,12,2,1,b);box(-1,-6,2,12,1,b)}else if(k==='lul')star(0,0,5,b);else box(-5,-4,10,8,4,b);g.restore()}el(R0*.42,c);el(R0*.36,a);if(k==='you')star(x,Y(y),R0*.24,b,8);else disc(x,Y(y),R0*.12,b)};
 rug(210,752,86,'you');for(const [k,x,y,q] of H.who)rug(x,y,q,Array.isArray(k)?k[0]:k);
 /* light through the glass */
 const lg=g.createLinearGradient(0,0,0,B*.95);lg.addColorStop(0,T.light);lg.addColorStop(1,T.light+'00');g.globalAlpha=T.shaft;for(let x=L-200,i=0;x<R;x+=168,i++){poly([x+20,0,x+100,0,x+300,B,x+170,B]);g.fillStyle=lg;g.fill()}g.globalAlpha=1;
 /* foreground: the edge of a dark balcony */
 g.fillStyle=T.out;g.fillRect(L,Y(D)+PAD-8,R-L,600);g.fillStyle=dk(T.out,.25);g.fillRect(L,Y(D)+PAD-8,R-L,5)};
const gateArt=(h,open,fin)=>{const T=THEME[h];g.save();g.translate(210,0);box(-46,-WALL-4,92,WALL+8,[12,12,0,0],dk(T.trim,.28));box(-39,-WALL+14,78,WALL-12,[6,6,0,0],'#0d1226');if(open>0){const G=g.createLinearGradient(0,-WALL,0,0);G.addColorStop(0,'#fff8de');G.addColorStop(1,'#ffd27a');g.save();rr(-39,-WALL+14,78,WALL-12,[6,6,0,0]);g.clip();g.fillStyle=G;g.fillRect(-39*open,-WALL,78*open,80);g.restore()}
 for(const q of [-1,1]){g.save();g.translate(q*39,0);g.scale(1-open*.82,1);const x=q>0?-38:0;box(x,-WALL+14,38,WALL-12,0,lt(T.wall,.1));box(x+4,-WALL+19,30,20,3,T.sky[1]);box(x+(q>0?3:31),-24,4,12,2,BRASS);g.restore()}
 box(-46,-WALL-4,92,17,[12,12,0,0],INK);text(fin?'WAY OUT':'TRANSFER',0,-WALL+5.5,14.4,'#ffd86b');g.restore()};
/* one stretch of round wall, or of shutter. a..b in radians, z0..z1 in height */
const curve=(b,a0,a1,z0,z1,c,o=0)=>{const n=Math.max(2,Math.ceil(Math.abs(a1-a0)*7));P();for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;g.lineTo(b.x+Math.cos(a)*(b.R+o),Y(b.y+Math.sin(a)*(b.R+o))-z1)}for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;g.lineTo(b.x+Math.cos(a)*(b.R+o),Y(b.y+Math.sin(a)*(b.R+o))-z0)}g.closePath();fill(c)};
/* the things to pay into, feet at 0,0 */
const standArt=(k,t,l)=>{if(k==='room'){box(-19,-20,38,20,3,'#8a5a3a');box(-19,-20,38,5,2,'#b67c52');for(let i=0;i<3;i++){const c=['#e4513a','#3f9aa5','#f0b13a'][i];box(-15+i*10.5,-37,9,20,4,c);oval(-10.5+i*10.5,-36,4.4,2.4,lt(c,.35));disc(-10.5+i*10.5,-36,1.2,dk(c,.3))}box(-19,-12,38,3,0,'#6b4228')}
 if(k==='shut'){box(-15,-9,30,9,2,'#4b5a68');box(-3.4,-38,6.8,32,2,'#7d8d9a');disc(0,-30,12,'#e4513a');disc(-1,-31,9,'#f47a5c');for(let i=0;i<4;i++){const a=t*(l?.7:.4)+i*Math.PI/2;seg(0,-30,Math.cos(a)*15,-30+Math.sin(a)*15,INK,3);disc(Math.cos(a)*15,-30+Math.sin(a)*15,2.8,BRASS)}disc(0,-30,3.6,BRASS)}
 if(k==='shoe'){box(-17,-14,34,14,3,'#6a3f7c');box(-17,-14,34,4,2,'#8e5fa2');box(-12,-40,22,28,6,'#b03a48');box(-12,-40,7,28,6,'#cf5a66');box(-16,-24,30,5,2.5,'#e0b04a');g.save();g.translate(11,-15);oval(3,-2,8,3.6,INK);box(-4,-10,7,9,2,INK);oval(1,-6,1,3,'#fff');g.restore()}
 if(k==='shine'){box(-16,-10,32,10,3,'#3b6f86');box(-3,-20,6,12,1,'#8d99a5');g.save();g.translate(0,-28);g.rotate(t*(1+l*1.6));disc(0,0,13,'#e9dfc8');for(let i=0;i<8;i++){g.rotate(TAU/8);poly([4,-2,12.4,-3.4,12.4,3.4,4,2],i%2?'#fff8e6':'#d8c7a0')}disc(0,0,4,BRASS);g.restore();disc(14,-9,4,BRASS);disc(14,-9,1.4,BRASSD)}};
const coin=(x,y,r,q=1)=>{P();g.ellipse(x,y,r*Math.max(.18,Math.abs(q)),r,0,0,TAU);fill(BRASSD);P();g.ellipse(x-.5,y-.7,r*.86*Math.max(.15,Math.abs(q)),r*.86,0,0,TAU);fill(BRASS);if(Math.abs(q)>.5)disc(x-.4,y-r*.42,r*.2,BRASSD)};
/* ---------- sound: all made here. On from the first touch, one button */
let AC=null,OUT=null,MUS=null,NB=null,muted=false,awake=true;
const wake=()=>{if(AC){if(AC.state==='suspended'&&!muted&&awake)AC.resume().catch(()=>{});return}if(muted)return;const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{AC=new K;OUT=AC.createGain();OUT.gain.value=.8;const l=AC.createDynamicsCompressor();l.threshold.value=-14;l.ratio.value=5;OUT.connect(l);l.connect(AC.destination);MUS=AC.createGain();MUS.gain.value=.34;MUS.connect(OUT);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}};
const live=()=>AC&&!muted&&AC.state==='running';
const tone=(f,o={})=>{if(!live())return;const t=AC.currentTime+(o.at||0),d=o.d||.14,v=o.v||.12,a=AC.createOscillator(),q=AC.createGain();a.type=o.w||'triangle';a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,t+d);q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(v,t+(o.a||.006));q.gain.exponentialRampToValueAtTime(.0004,t+d);a.connect(q);if(o.f){const b=AC.createBiquadFilter();b.type=o.ft||'bandpass';b.frequency.setValueAtTime(o.f,t);if(o.fto)b.frequency.exponentialRampToValueAtTime(o.fto,t+d);b.Q.value=o.q||4;q.connect(b);b.connect(o.out||OUT)}else q.connect(o.out||OUT);a.start(t);a.stop(t+d+.03)};
const hiss=(o={})=>{if(!live())return;const t=AC.currentTime+(o.at||0),d=o.d||.1,n=AC.createBufferSource(),q=AC.createGain(),b=AC.createBiquadFilter();n.buffer=NB;n.loop=true;b.type=o.ft||'bandpass';b.frequency.setValueAtTime(o.f||1800,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=o.q||1.2;q.gain.setValueAtTime(o.v||.1,t);q.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(b);b.connect(q);q.connect(o.out||OUT);n.start(t,Math.random()*.8);n.stop(t+d+.02)};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%997;return h};
/* every case has a small voice of its own */
const voice=(d,k='hi')=>{const h=hash(d),f=C[d].fam,b=(f==='grump'?150:f==='bolt'?420:f==='howl'?380:270)*(1+(h%40)/90);if(k==='scream'){for(let i=0;i<3;i++)tone(b*2.1,{to:b*(3+i*.3),d:.34,v:.16,w:'sawtooth',f:1500,q:2,at:i*.17});return}
 const m=k==='no'?[1.2,.8]:k==='yay'?[1,1.35,1.7]:[1,1.28];m.forEach((r,i)=>tone(b*r,{to:b*r*(k==='no'?.8:1.12),d:.13,v:.13,w:'sawtooth',f:600+(h%7)*140,fto:1500,q:3,at:i*.09}))};
let combo=0,comboT=0;const PENTA=[0,2,4,7,9,12,14,16,19,21,24];
const bong=()=>{[659,523,784].forEach((f,i)=>{tone(f,{d:.9,v:.13,w:'sine',at:i*.24});tone(f*2,{d:.5,v:.04,w:'sine',at:i*.24})})};
/* the announcer: talks through a sock */
const mumble=n=>{for(let i=0;i<n;i++)tone(180+Math.random()*70,{d:.09,v:.07,w:'sawtooth',f:500+Math.random()*900,q:5,at:.75+i*.1})};
const SND={
 step:()=>hiss({f:900,d:.03,v:.022}),dash:()=>{hiss({f:700,to:2600,d:.16,v:.12});tone(240,{to:520,d:.13,v:.06})},
 claim:()=>{tone(523,{d:.1,v:.13});tone(784,{d:.18,v:.13,at:.07});hiss({f:3000,d:.05,v:.08})},
 coin:()=>{const n=performance.now();combo=n-comboT<700?Math.min(10,combo+1):0;comboT=n;const f=660*Math.pow(2,PENTA[combo]/12);tone(f,{d:.12,v:.09,w:'square',f:2600,ft:'lowpass',q:.6});tone(f*2,{d:.16,v:.05,w:'sine',at:.03})},
 cough:()=>tone(170+Math.random()*60,{to:120,d:.06,v:.028,w:'square',f:700,q:1}),pay:()=>tone(900+Math.random()*200,{d:.045,v:.05,w:'square',f:2400,q:1}),
 built:()=>{[392,523,659,1047].forEach((f,i)=>tone(f,{d:.22,v:.13,at:i*.07}));hiss({f:500,d:.2,v:.12})},
 lift:()=>{tone(200,{to:430,d:.16,v:.13});hiss({f:1200,d:.06,v:.08})},hey:()=>{tone(520,{to:900,d:.12,v:.13,w:'square',f:1800,q:1});tone(900,{to:700,d:.2,v:.12,w:'square',f:1800,q:1,at:.12})},
 bump:()=>{tone(150,{to:60,d:.18,v:.3,w:'sine'});hiss({f:500,d:.1,v:.24});tone(880,{to:1300,d:.1,v:.06,at:.05})},ouch:()=>{tone(300,{to:110,d:.26,v:.18,w:'sawtooth',f:800,q:1});hiss({f:400,d:.12,v:.2})},
 slam:()=>{for(let i=0;i<7;i++)hiss({f:1500-i*120,d:.03,v:.16,at:i*.018});tone(90,{to:42,d:.3,v:.4,w:'sine',at:.12});hiss({f:260,d:.2,v:.35,at:.12,ft:'lowpass'})},rise:()=>{for(let i=0;i<9;i++)hiss({f:900+i*90,d:.025,v:.05,at:i*.045})},
 bonk:()=>{tone(420,{to:180,d:.22,v:.2,w:'sine'});hiss({f:900,d:.07,v:.2});[1200,1500,1350].forEach((f,i)=>tone(f,{d:.09,v:.035,w:'sine',at:.14+i*.09}))},
 raid:()=>{[330,392,330,392].forEach((f,i)=>tone(f,{d:.09,v:.11,w:'square',f:1200,q:1,at:i*.11}))},taken:()=>{tone(392,{to:260,d:.3,v:.16,w:'square',f:1000,q:1});tone(311,{to:200,d:.35,v:.12,w:'square',f:900,q:1,at:.2})},
 clack:()=>hiss({f:2300+Math.random()*900,d:.018,v:.03,q:3}),turn:()=>{hiss({f:2400,to:900,d:.12,v:.1})},
 stick:k=>{const n=[[523],[523,659],[523,659,784],[523,659,784,1047,1319],[392,523,659,784,1047,1319,1568,2093]][k];n.forEach((f,i)=>{tone(f,{d:.26,v:.12,at:.05+i*.075});if(k>2)tone(f*1.5,{d:.3,v:.05,w:'sine',at:.05+i*.075})});if(k)hiss({f:400,d:.06,v:.2})},
 job:()=>{bong();[523,659,784,1047].forEach((f,i)=>tone(f,{d:.3,v:.08,at:.7+i*.08}))},set:()=>[523,587,659,784,880,1047].forEach((f,i)=>{tone(f,{d:.24,v:.12,at:i*.07});tone(f/2,{d:.24,v:.08,at:i*.07})}),
 legend:()=>{[262,330,392,523,659,784,1047,1319].forEach((f,i)=>{tone(f,{d:.6,v:.11,at:i*.09});tone(f*1.005,{d:.6,v:.06,w:'sawtooth',f:2000,ft:'lowpass',q:.5,at:i*.09})})},
 slip:()=>{tone(900,{to:200,d:.34,v:.12,w:'sine'});hiss({f:300,d:.12,v:.24,at:.34,ft:'lowpass'})},no:()=>tone(180,{to:140,d:.12,v:.1,w:'square',f:600,q:1}),tap:()=>tone(620,{d:.05,v:.07}),
 whistle:()=>{for(let i=0;i<5;i++)tone(2100+(i%2)*260,{d:.09,v:.09,w:'sine',at:i*.07})},tear:()=>{for(let i=0;i<10;i++)hiss({f:2600+i*160,d:.03,v:.13,at:i*.026})},wake:()=>{tone(200,{to:600,d:.2,v:.12,w:'sawtooth',f:900,q:2})},
 dark:()=>{tone(220,{to:40,d:1,v:.2,w:'sawtooth',f:400,ft:'lowpass',q:1})},thaw:()=>{for(let i=0;i<5;i++)tone(1400+Math.random()*1400,{d:.12,v:.07,w:'sine',at:i*.04});hiss({f:4000,d:.2,v:.1})},charm:()=>[784,988,1175].forEach((f,i)=>tone(f,{d:.3,v:.08,w:'sine',at:i*.1})),
 thanks:()=>[392,494,587,784,988].forEach((f,i)=>{tone(f,{d:.5,v:.11,at:i*.12,w:'sine'});tone(f*2,{d:.4,v:.04,at:i*.12})}),home:()=>{tone(330,{to:660,d:.14,v:.12})}};
const play=(k,a)=>{try{live()&&SND[k](a)}catch{}};
/* lounge music, made up as it goes: bass, brushed shaker, soft chords. A chase wakes the drums */
const KEYS=[[0,5,2,7],[9,2,7,0],[4,9,2,7],[0,7,9,5],[2,7,0,9],[9,5,2,4]],MAJ=[0,2,4,5,7,9,11];
let mt=0,mi=0;const music=(hall,heat,off)=>{if(!live())return;const now=AC.currentTime,sp=60/(heat?126:104)/2;if(mt<now)mt=now+.05;while(mt<now+.16){const at=mt-now,b=mi%8,bar=Math.floor(mi/8),root=KEYS[hall][Math.floor(bar/2)%4],base=130.8*Math.pow(2,(root+(hall===1||hall===5?-3:0))/12),deg=n=>Math.pow(2,([0,3+((root===0||root===5||root===7)?1:0),7,10+((root===0||root===5)?1:0),14][n%5])/12);
 if(!off){if(b===0||b===3||b===6)tone(base*(b===6?1.5:1),{at,d:.3,v:.2,w:'triangle',out:MUS});if(b%2)hiss({at,f:6500,d:.04,v:heat?.1:.05,out:MUS});if(b===2||b===5||b===7&&bar%2)for(let i=1;i<4;i++)tone(base*2*deg(i),{at,d:.34,v:.06,w:'sine',out:MUS});
 if((bar%4>1||heat)&&Math.random()<.5)tone(base*4*deg(Math.floor(Math.random()*5)),{at,d:.24,v:.06,w:'triangle',out:MUS});if(heat){if(b%4===0)tone(95,{at,to:45,d:.14,v:.4,w:'sine',out:MUS});if(b%4===2)hiss({at,f:1700,d:.09,v:.22,out:MUS})}}mt+=sp;mi++}};
/* ---------- size, camera, the picture */
const $=i=>document.getElementById(i),cv=$('c');let CX=cv.getContext('2d'),W0=1,H0=1,sc=1,dpr=1,cap=2,inT=0,inB=0,x0=0,floorC=null,floorK='',towerC=null,gateC=[],darkC=null,camY=0,cam0=0,cam1=0,shake=0,TT=0,S=null,redu=false;
const TOPH=66,LOWH=108;
const size=()=>{W0=Page.innerWidth;H0=Page.innerHeight;const q=getComputedStyle($('probe'));inT=parseFloat(q.paddingTop)||0;inB=parseFloat(q.paddingBottom)||0;dpr=Math.min(cap,devicePixelRatio||1);sc=W0<620?W0/W:Math.min(W0/W,clamp((H0-174)/690,.8,1.7));x0=Math.max(0,(W0/sc-W)/2)+2;
 cv.width=Math.round(W0*dpr);cv.height=Math.round(H0*dpr);RES=Math.min(3,Math.max(1.2,sc*dpr*1.15));sprites.clear();
 cam0=-WALL-(inT+TOPH)/sc;cam1=Y(D)+PAD-(H0-inB-LOWH)/sc;if(cam1<cam0)cam0=cam1=(cam0*.35+cam1*.65);floorK='';if(S)camY=camAim();$('stage').classList.toggle('wide',W0>=620);if(typeof flapSize==='function')flapSize()};
const camAim=()=>{const mid=((inT+TOPH)+(H0-inB-LOWH))/2/sc,p=S.w.p;return clamp(Y(p.y)-mid-10+clamp(p.vy*.12,-16,16),cam0,cam1)};
const bakeHall=()=>{const h=S.m.hall,k=h+'|'+W0+'|'+H0+'|'+dpr+'|'+inB;if(k===floorK)return;floorK=k;const s=sc*dpr,o=g;floorC=cvs((W+2*x0)*s,(Y(D)+PAD+WALL)*s);g=floorC.getContext('2d');g.scale(s,s);g.translate(x0,WALL);floorArt(h,x0,Y(D)+PAD,s);
 towerC=cvs(110*s,170*s);g=towerC.getContext('2d');g.scale(s,s);g.translate(55,134);towerArt(h);g=o;darkC=cvs(W0/5,H0/5)};
/* small things that fly about */
let fx=[],pops=[],tease=null;const LOT=220;
const puff=(x,y,n=5,c='#fff8e6',v=40,z=6)=>{for(let i=0;i<n&&fx.length<LOT;i++){const a=Math.random()*TAU,q=v*(.4+Math.random()*.8);fx.push({k:'puff',x,y,z,vx:Math.cos(a)*q,vy:Math.sin(a)*q*.6,vz:20+Math.random()*20,t:0,l:.35+Math.random()*.25,r:3+Math.random()*4,c})}};
const spray=(x,y,z,n,cs,v=120,up=170,k='bit')=>{if(redu)n=Math.ceil(n*.4);for(let i=0;i<n&&fx.length<LOT;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.9);fx.push({k,x,y,z,vx:Math.cos(a)*q,vy:Math.sin(a)*q*.7,vz:up*(.5+Math.random()*.8),t:0,l:.7+Math.random()*.6,r:2+Math.random()*2.6,c:cs[i%cs.length],a:Math.random()*6,w:(Math.random()-.5)*14,g:1})}};
const coins=(x,y,n)=>{for(let i=0;i<n&&fx.length<LOT;i++)fx.push({k:'coin',x:x+(Math.random()-.5)*16,y:y+(Math.random()-.5)*10,z:10,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*60,vz:120+Math.random()*60,t:-i*.03,l:.42,g:1,home:1,r:4.4,a:Math.random()*6,w:16})};
const wave=(x,y,r,c,l=.5,z=0)=>fx.push({k:'ring',x,y,z,vx:0,vy:0,vz:0,t:0,l,r,c});
const pop=(s,x,y,o={})=>{pops.push({s,x,y,z:o.z||44,t:0,l:o.l||.95,c:o.c||'#fff8e6',b:o.b||15,k:o.k||INK});if(pops.length>14)pops.shift()};
const stepFx=dt=>{for(const f of fx){f.t+=dt;if(f.t<0)continue;if(f.home&&f.t>.2){const p=S.w.p,k=Math.min(1,dt*13);f.x+=(p.x-f.x)*k;f.y+=(p.y-f.y)*k;f.z+=(26-f.z)*k;continue}f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(f.g)f.vz-=480*dt;if(f.z<0&&f.g){f.z=0;f.vz*=-.35;f.vx*=.6;f.vy*=.6}if(f.a!==undefined)f.a+=f.w*dt}fx=fx.filter(f=>f.t<f.l);for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<p.l);shake=Math.max(0,shake-dt*3.4)};
const drawFx=()=>{for(const f of fx){if(f.t<0)continue;const q=f.t/f.l,x=f.x,y=Y(f.y)-f.z;if(f.k==='puff'){g.globalAlpha=(1-q)*.8;disc(x,y,f.r*(1+q),f.c)}else if(f.k==='bit'){g.globalAlpha=Math.min(1,(1-q)*3);g.save();g.translate(x,y);g.rotate(f.a);g.scale(1,Math.cos(f.a*1.7));g.fillStyle=f.c;g.fillRect(-f.r,-f.r*.6,f.r*2,f.r*1.2);g.restore()}else if(f.k==='star'){g.globalAlpha=Math.min(1,(1-q)*3);star(x,y,f.r*1.6,f.c)}else if(f.k==='coin'){coin(x,y,f.r,Math.cos(f.a))}else if(f.k==='ring'){g.globalAlpha=1-q;P();g.ellipse(x,y,f.r*eOut(q),f.r*eOut(q)*KY,0,0,TAU);line(f.c,4*(1-q)+1)}else if(f.k==='drop'){g.globalAlpha=(1-q);oval(x,y,1.5,2.6,f.c)}g.globalAlpha=1}
 for(const p of pops){const q=p.t/p.l;g.globalAlpha=q>.7?(1-q)/.3:1;const z=p.t<.14?back(p.t/.14):1;g.save();const hw=Math.min(W/2-4,p.s.length*p.b/Math.min(1,sc)*.31);g.translate(clamp(p.x,hw+3,W-hw-3),Y(p.y)-p.z-q*20);g.scale(z,z);inked(p.s,0,0,p.b/Math.min(1,sc),p.c,p.k);g.restore();g.globalAlpha=1}};
/* a ring that carries things: base, plates that move, a bright rim */
const beltArt=w=>{const h=w.h,T=THEME[S.m.hall],y=Y(h.cy),el=(q,dy=0)=>{P();g.ellipse(h.cx,y+dy,h.rx+q,(h.ry+q)*KY,0,0,TAU)};g.save();g.globalAlpha=.2;P();g.ellipse(h.cx+8,y+10,h.rx+BELT+4,(h.ry+BELT+4)*KY,0,0,TAU);fill('#101a3a');g.restore();el(BELT+2,6);fill(dk(T.belt,.45));el(BELT+2);fill('#aebcc6');el(BELT);fill(T.belt);
 const L=w.ring.L,n=44,off=((w.off%(L/n))+L/n)%(L/n);P();for(let i=0;i<n;i++){const a=ringAt(w,i*L/n+off),nx=a.ty,ny=-a.tx,s=(a.x-h.cx)*nx+(a.y-h.cy)*ny>0?1:-1;const bx=a.tx*5*w.dir,by=a.ty*5*w.dir;g.moveTo(a.x-nx*s*(BELT-3),Y(a.y-ny*s*(BELT-3)));g.quadraticCurveTo(a.x+bx,Y(a.y+by),a.x+nx*s*(BELT-2),Y(a.y+ny*s*(BELT-2)))}line(T.beltL,1.7);
 el(-BELT+1);fill('#aebcc6');el(-BELT-2);fill(dk(T.belt,.3))};
const moodOf=(w,c)=>c.at==='held'?(c.by===w.p?(c.d==='mine'?'happy':C[c.d].fam==='howl'?'sing':C[c.d].fam==='grump'?'':'happy'):(c.own===0?'scared':'')):c.at==='trot'?(c.wait>0?'scared':c.d==='mine'?'scared':'happy'):c.at==='sit'&&c.own===0?(c.cgh>0?'cough':c.shake?'scared':w.dark&&!w.fin?'sleep':''):c.at==='sit'&&S.w.rule.nap&&w.rs.some(r=>r.bay===c.own&&r.st==='nap')?'sleep':c.at==='follow'?'happy':'';
/* price tags hang outward, away from the middle of the ring, so they stay off faces and off each other */
const priceTag=(c,x,y)=>{const v=priceOf(S,c),h=S.w.h,ok=S.m.brass>=v,s=v?String(v):'free',z=13.5/Math.min(1,sc),w=s.length*z*.6+(ok?19:10),a=c.free?-Math.PI/2:Math.atan2((c.y-h.cy)/(h.ry+1),(c.x-h.cx)/(h.rx+1)),ca=Math.cos(a),sa=Math.sin(a),hw=c.ice?22:SIZE[LOOK[c.d][0]][0]/2,cx=clamp(x+ca*(hw+w/2-3),w/2+3,W-w/2-3),cy=y-15+(sa>0?sa*22:sa*32);g.save();g.translate(cx-w/2,cy-8.5);g.rotate(Math.sin(TT*3+c.id)*.04);poly([0,4,4,0,w,0,w,17,4,17,0,13],ok?'#fff6dc':'#b9b3a6');disc(4,8.5,1.5,ok?'#8a5a2e':'#77705f');if(ok)coin(12,8.5,4);text(s,ok?17.5:7.5,9.3,z,ok?INK:'#4e4a42','left');g.restore()};
const caseDraw=c=>{const w=S.w,p=w.p;let x=c.x,y=Y(c.y),z=0,o={t:TT+c.id*.7,f:c.f,mood:moodOf(w,c),run:c.run&&c.at!=='sit',shake:c.shake,rib:c.rib&&c.own!==0,bud:c.bud};
 if(c.at==='ring'){z=5;if(c.drop>0){const q=1-c.drop/.5;y-=0;z=5+(1-q)*(1-q)*42;g.globalAlpha=Math.min(1,q*3)}o.lx=clamp((p.x-c.x)/90,-1,1);o.ly=clamp((p.y-c.y)/90,-1,1)}
 if(c.at==='held'){const b=c.by,s=b===p?1:(FOLK[b.k]||[])[5]||1;z=50*s+Math.abs(Math.sin((b.step||0)*.105))*2;y+=.5;o.f=Math.cos(b.f)>0?1:-1;o.shake=b!==p&&c.own===0||C[c.d].fam==='howl'}
 if(c.at==='sit'){o.lx=clamp((p.x-c.x)/80,-1,1);o.ly=clamp((p.y-c.y)/80,-1,1);if(c.sing)o.mood='sing'}
 if(c.at==='go'){o.run=1;o.mood='happy'}if(c.at==='leave'&&c.chute){g.globalAlpha=clamp(c.t/.8,0,1);z=5}if(c.at==='trot'&&c.wait>0)o.shake=1;if(c.at==='wait')o.mood='happy';
 if(c.hop>0){const q=1-c.hop;z+=Math.sin(q*Math.PI)*16;o.sq=q>.8?.16*(1-q)*5:-.1*Math.sin(q*Math.PI)}else if(c.pp>0)o.sq=.14*c.pp;
 if(c.at==='seat'&&c.run)z+=0;
 if(z<20||c.at==='held')0;if(c.at!=='held')shadow(x,y-(c.at==='ring'?5:0),30,14,.2);
 if(c.gold)halo(x,y-z-18);g.save();g.translate(x,y-z);if(c.sc)g.scale(c.sc,c.sc);if(c.ice>0&&c.at!=='leave'||c.ice>0){iceArt(TT+c.id,c.own===0?c.ice/14:1)}else caseArt(c.d,c.rev?c.st:0,o);g.restore();g.globalAlpha=1;
 if(c.at==='sit'&&c.own===0&&!c.ice&&c.pile>=1){const n=Math.min(6,1+Math.floor(c.pile/Math.max(1,payOf(S,c)/22)));for(let i=0;i<n;i++){const s=i%2?1:-1;coin(x+s*(6+i*3.1),y+2+((i*5)%4),4.2,.9)}}
 if(c.at==='sit'&&c.own===0&&C[c.d].fam==='nest'&&c.sat>25)for(let i=0;i<Math.min(3,Math.floor(c.sat/25));i++)box(x-15+i*10,y-1-i%2*2,8,7,1,['#d9a866','#e8c08a','#8fb7c9'][i]);

 if(c.d==='mine'&&c.at!=='held'){const q=(TT*1.2)%1;g.globalAlpha=1-q;P();g.ellipse(x,y,20+q*26,(20+q*26)*KY,0,0,TAU);line('#ffe08a',3);g.globalAlpha=1}};
const halo=(x,y)=>{g.save();g.translate(x,y);g.rotate(TT*.8);g.globalAlpha=.5;for(let i=0;i<8;i++){g.rotate(TAU/8);poly([0,0,-6,-36,6,-36],'#ffe58f')}g.restore();g.globalAlpha=1};
const pie=(x,y,r,k,c)=>{P();g.arc(x,y,r,0,TAU);line('#1e2c3999',6.5);if(k>0){P();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+k*TAU);line(c,4.4)}};
const porterDraw=(r,me)=>{const L=me?FOLK.you:FOLK[r.k],x=r.x,y=Y(r.y),st=r.st;shadow(x,y,26,26,.22);if(me&&S.w.shield>0){}
 g.save();g.translate(x,y);const o={t:TT+(me?0:hash(r.k)),step:r.step,v:r.v,f:r.f,up:!!r.hold,sq:r.dash>0?-.12:0,mood:''};
 if(me){if(S.w.tip&&r.v>8)o.tip=1;if(r.stun>0)o.mood='shock';else if(r.hold)o.mood='glee';if(S.w.trol>0){box(-13,-6,26,5,2,'#7d8d9a');disc(-8,0,3,INK);disc(8,0,3,INK);g.translate(0,-5);o.v=0}}
 else{if(st==='stun'){o.down=1;o.mood='shock'}else if(st==='nap'){o.mood='sleep';o.v=0;o.f=1.3}else if(st==='chase')o.mood='mad';else if(st==='caught'){o.up=1;o.mood='shock';o.f=1.5}else if(st==='raid'){o.tip=1;o.mood=''}else if(st==='wave'){o.wave=1;o.mood='glee';o.f=1.5}else if(st==='fake')o.mood='shock';else if(r.hold&&r.hold.own===0||st==='ally')o.mood='glee';if(r.see>0&&st==='chase')o.mood='shock';if(r.frz>0){o.mood='shock'}if(r.k==='mop'||r.k==='bar'&&!r.hold)o.stick=1}
 if(o.stick&&st!=='stun'){const s=Math.cos(r.f)>=0?1:-1;if(r.k==='mop'){seg(s*17,-44,s*(20+Math.sin(TT*8)*(st==='mop'?6:0)),-3,'#a9793f',2.6);oval(s*(20+Math.sin(TT*8)*(st==='mop'?6:0)),-3,7,4,'#f3efe2')}else{const q=s*22;box(q-9,-9,18,4,1,'#7d5730');seg(q-s*9,-8,q-s*11,-28,'#5f4123',2.6);disc(q-5,-3,3.4,INK);disc(q+5,-3,3.4,INK)}}
 person(L,o);
 if(me&&r.hold===null&&S.w.shield>0||me&&S.w.shield>0){g.save();g.translate(0,-54);P();g.ellipse(0,0,26,16,0,Math.PI,0);g.closePath();fill('#e4513a');for(let i=0;i<3;i++){P();g.ellipse(-17+i*17,0,8.5,5,0,Math.PI,0);fill('#fbf1dc')}g.restore()}
 g.restore();
 if(me)return;const hy=y-62*L[5];
 if(st==='nap'){const q=(TT*.5)%1;g.globalAlpha=1-q;inked('Z',x+10+q*12,hy+8-q*16,13+q*4,'#fff');g.globalAlpha=1;const d=hyp(S.w.p.x-r.x,S.w.p.y-r.y);if(d<150){P();g.ellipse(x,y,92,92*KY,0,0,TAU);g.setLineDash([5,7]);line(r.noise?'#ff8a5c':'#ffffff88',2);g.setLineDash([]);if(r.wake>0)pie(x,hy-2,8,r.wake/.55,'#ff8a5c')}}
 if(st==='stun'||st==='fake')for(let i=0;i<3;i++){const a=TT*5+i*TAU/3;star(x+Math.cos(a)*15,y-20+Math.sin(a)*5-(st==='fake'?36:0),4,'#ffd95a')}
 if(st==='chase'){bubble(x,hy-6,'!','#e4513a')}else if(st==='raid'&&r.goal&&r.goal.own===0){bubble(x,hy-6,'?','#f2b632');if(r.g>0)pie(x,hy-26,8,r.g,'#ff6b4a')}else if(st==='raid')bubble(x,hy-6,'…','#8d99a5');if(r.frz>0)for(let i=0;i<3;i++)arc(x,hy+16,12+i*5,-.6,.6,'#fff',1.6)};
const bubble=(x,y,s,c)=>{const b=Math.sin(TT*9)*1.4;g.save();g.translate(x,y+b);poly([-4,7,4,7,0,13],'#fff8e6');disc(0,0,9.6,'#fff8e6');text(s,0,1,15,c);g.restore()};
/* round walls: low all the way, with a drum shutter in the mouth */
const wallParts=(b,out)=>{const [a,b2]=RUG[b.who],m=MW+.06,lo=b.a+m,hi=b.a+TAU-m,n=8;for(let i=0;i<n;i++){const s=lo+(hi-lo)*i/n,e=lo+(hi-lo)*(i+1)/n,mid=(s+e)/2,y=b.y+Math.sin(mid)*b.R;if(b.x+Math.cos(mid)*b.R<-14||b.x+Math.cos(mid)*b.R>W+14)continue;out.push([y+(Math.sin(mid)>0?4:-4),()=>{const lit=Math.cos(mid)*.5-Math.sin(mid)*.2;curve(b,s-.02,e+.02,0,17,Math.sin(mid)>0?mix(a,'#fff6df',.08+Math.max(0,-Math.cos(mid))*.16):dk(a,.26));curve(b,s-.02,e+.02,15,19,b2);if(lit>9)0}])}
 const post=q=>{const x=b.x+Math.cos(q)*b.R,y=b.y+Math.sin(q)*b.R;if(x<-8||x>W+8)return;out.push([y+3,()=>{const Yy=Y(y);box(x-4,Yy-50,8,52,2,dk(a,.12));box(x-4,Yy-50,3,52,1,lt(a,.2));box(x-5.5,Yy-54,11,5,2,b2);const rdy=b.cd<=0,on=b.down>0;disc(x,Yy-59,5.4,INK);if(on)box(x-2.8,Yy-61.8,5.6,5.6,1,'#ff6b4a');else if(rdy)disc(x,Yy-59,3.6,'#7be08a');else{P();g.moveTo(x,Yy-59);g.arc(x,Yy-59,3.8,-Math.PI/2,-Math.PI/2+TAU*(1-b.cd/(b.cdm||20)));g.closePath();fill('#ffd95a')}}])};post(b.a+m);post(b.a-m);
 const k=5;for(let i=0;i<k;i++){const s=b.a-m+2*m*i/k,e=s+2*m/k,mid=(s+e)/2,y=b.y+Math.sin(mid)*b.R;out.push([y+2,()=>{if(b.shut>.01){const H=46,z0=H*(1-b.shut),jx=b.jolt>0?Math.sin(TT*70)*1.6*b.jolt:0;g.save();g.translate(jx,0);curve(b,s-.01,e+.01,z0,H,'#cfd8dc');for(let z=H-5;z>z0;z-=7)curve(b,s-.01,e+.01,Math.max(z0,z-2),z,'#8fa0ab');curve(b,s-.01,e+.01,z0,z0+4,b2);if(i===2&&b.shut>.9){const x=b.x+Math.cos(mid)*b.R,yy=Y(y)-26;disc(x,yy,9,a);disc(x,yy,6.4,b2);star(x,yy,5,a)}g.restore()}curve(b,s-.02,e+.02,46,51,dk(a,.2));curve(b,s-.02,e+.02,49.5,51.5,lt(a,.25))}])}};
const arrowTo=(x,y,c,s,a)=>{const sx=x*1,sy=y,top=camY+(inT+TOPH+14)/sc,bot=camY+(H0-inB-LOWH+6)/sc;if(sy>top-10&&sy<bot+34)return;const yy=clamp(sy,top+26,bot-10),xx=clamp(sx,26,W-26),up=sy<top;arrows.push({x:xx,y:yy,a});g.save();g.translate(xx,yy+Math.sin(TT*8)*3);disc(0,0,15,INK);poly(up?[-8,-13,8,-13,0,-24]:[-8,13,8,13,0,24],INK);disc(0,0,12,c);text(s,0,1,17,'#fff');g.restore()};
const draw2=()=>{const w=S.w,m=S.m,p=w.p,h=w.h,T=THEME[m.hall],s=sc*dpr;bakeHall();g=CX;const sh=shake>0&&!redu?shake*5:0,ox=sh?Math.sin(TT*71)*sh:0,oy=sh?Math.cos(TT*83)*sh:0;
 g.setTransform(1,0,0,1,0,0);g.fillStyle=lt(T.wall,.2);g.fillRect(0,0,cv.width,cv.height/2);g.fillStyle=T.out;g.fillRect(0,cv.height/2,cv.width,cv.height/2);
 const tx=Math.round((W0/2-W/2*sc+ox)*dpr),ty=Math.round((-camY*sc+oy)*dpr);g.drawImage(floorC,tx-Math.round(x0*s),ty-Math.round(WALL*s));g.setTransform(s,0,0,s,tx,ty);
 const j=JOBS[m.hall][m.job],gate=w.gate=(w.gate||0)+(((j[0]==='ticket'||w.fin&&w.fin.n!==2||w.guest&&w.guest.y<90)?(w.fin?1:.5+Math.sin(TT*2)*.04):w.gateUp>0?1:0)-(w.gate||0))*.08;gateArt(m.hall,clamp(gate,0,1),m.hall===5);
 if(j[0]==='ticket'){const c=ticketOf(S),q=(m.paid.ticket||0)/c;payMat(210,Y(56),c-(m.paid.ticket||0),q,'#ffd86b')}
 for(const k of w.walks){g.save();g.globalAlpha=.9;box(k.x-k.w-3,Y(k.y0)-3,k.w*2+6,Y(k.y1)-Y(k.y0)+6,8,'#aebcc6');box(k.x-k.w,Y(k.y0),k.w*2,Y(k.y1)-Y(k.y0),6,T.belt);g.beginPath();g.roundRect(k.x-k.w,Y(k.y0),k.w*2,Y(k.y1)-Y(k.y0),6);g.clip();const d=k.v>0?1:-1,o=((TT*k.v*KY)%26+26)%26;for(let y=Y(k.y0)-26;y<Y(k.y1)+26;y+=26){const q=y+o;P();g.moveTo(k.x-11,q-d*5);g.lineTo(k.x,q+d*5);g.lineTo(k.x+11,q-d*5);line('#ffd86b',4)}g.restore()}
 beltArt(w);
 for(const q of w.pud){const a=Math.min(1,q.t),r=q.r*(q.t>1e8?1:Math.min(1,.4+a*.6));g.globalAlpha=.55*a;P();g.ellipse(q.x,Y(q.y),r,r*KY*.9,0,0,TAU);fill(T.night?'#7fa8e8':'#5fb1d0');P();g.ellipse(q.x-r*.5,Y(q.y)+r*.4,r*.6,r*.34,0,0,TAU);fill(T.night?'#7fa8e8':'#5fb1d0');g.globalAlpha=.6*a;P();g.ellipse(q.x-r*.2,Y(q.y)-r*.22,r*.44,r*.14,-.2,0,TAU);fill('#eafaff');g.globalAlpha=1}
 if((w.rule.wet||w.evt&&w.evt.k==='leak')&&Math.random()<.5){const q=w.pud[Math.floor(Math.random()*w.pud.length)];if(q&&fx.length<LOT)fx.push({k:'drop',x:q.x+(Math.random()-.5)*q.r,y:q.y,z:150,vx:0,vy:0,vz:-330,t:0,l:.45,c:'#dff4fb'})}
 /* empty spots on your rug */
 const home=w.bays[0],n=home.slots.length;for(let i=0;i<n;i++)if(!w.cs.some(c=>c.own===0&&c.slot===i)){const [x,y]=home.slots[i];g.globalAlpha=.75;P();g.ellipse(x,Y(y),14,14*KY*.8,0,0,TAU);g.setLineDash([4,4]);line('#fff3d0',2);g.setLineDash([]);g.globalAlpha=1}
 for(const q of STANDS){const l=m.up[q.k];if(l<q.cost.length&&!(q.k==='room'&&roomOf(S)>=10)&&!w.fin){const c=q.cost[l];payMat(q.x,Y(q.y-22)+20,c-(m.paid[q.k]||0),(m.paid[q.k]||0)/c,m.brass>=c?'#fff3d0':'#ffffff55',m.brass>=c)}}
 /* everything that stands, back to front */
 const L=[];for(const b of w.bays)wallParts(b,L);L.push([h.cy+34,()=>{g.drawImage(towerC,h.cx-55,Y(h.cy)-126,110,170);towerLive(m.hall,h)}]);
 for(const q of STANDS)L.push([q.y-14,()=>{g.save();g.translate(q.x,Y(q.y-14));shadow(0,0,34,14);standArt(q.k,TT,w.pay&&w.pay.k===q.k?6:m.up[q.k]);g.restore()}]);
 for(const c of w.cs)if(c.at!=='held')L.push([c.y+(c.at==='ring'&&c.drop>0?30:0),()=>caseDraw(c)]);
 for(const r of w.rs)L.push([r.y,()=>{porterDraw(r);if(r.hold)caseDraw(r.hold)}]);
 L.push([p.y+.1,()=>{if(p.dcd<=0&&(p.v>20||p.hold)&&!w.fin){}porterDraw(p,1);if(p.hold)caseDraw(p.hold)}]);
 if(w.guest){const q=w.guest;L.push([q.y,()=>{g.save();g.translate(q.x,Y(q.y));shadow(0,0,26,26);person(guestLook(q.i),{t:TT,step:TT*60,v:q.st==='wait'?0:80,f:q.st==='wait'?1.5:q.f||1.5,mood:q.c.at==='go'?'glee':'',wave:q.st==='wait'});g.restore();if(q.st==='wait'){const by=Y(q.y)-84;g.save();g.translate(q.x,by+Math.sin(TT*3)*2);poly([-6,20,6,20,0,30],'#fff8e6');box(-27,-24,54,46,12,'#fff8e6');g.translate(0,17);g.scale(.8,.8);caseArt(q.c.d,0,{t:TT});g.restore()}}])}
 if(w.insp){const q=w.insp;L.push([q.y-200,()=>{g.save();g.globalAlpha=.3;P();g.moveTo(q.x,Y(q.y)-6);for(let i=0;i<=8;i++){const a=q.a-.62+i*.155;g.lineTo(q.x+Math.cos(a)*104,Y(q.y+Math.sin(a)*104))}g.closePath();fill('#fff3a0');g.globalAlpha=.8;line('#fff3a0',1.5);g.restore()}],[q.y,()=>{g.save();g.translate(q.x,Y(q.y));shadow(0,0,26,26);person(FOLK.insp,{t:TT,step:TT*55,v:q.wait>0?0:66,f:q.a,mood:q.wait>.1?'mad':'',specs:1});box(8,-30,11,14,1.5,'#b67c52');box(9.4,-28,8.2,10.4,1,'#fff8e6');g.restore()}])}
 if(tease&&tease.t>0){const T0=[[436,625],[334,566],[336,320],[250,226],[210,24]],u=tease.t/4.6*4,i=Math.min(3,Math.floor(u)),f=u-i,a=T0[i],b=T0[i+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;tease.x=x;tease.y=y;L.push([y,()=>{shadow(x,Y(y),30,14);g.save();g.translate(x,Y(y));caseArt('mine',0,{t:TT*1.3,run:1,f:-1,mood:'happy',lx:-1});g.restore()}])}
 if(w.fake){const q=w.fake;L.push([q.y,()=>{g.save();g.translate(q.x,Y(q.y));shadow(0,0,30,12);g.rotate(Math.sin(TT*3)*.05);box(-18,-27,36,26,2,'#e6d3a8');box(-18,-27,36,26,2,'#0000');rr(-18,-27,36,26,2);line('#a98f5c',1.6);P();g.roundRect(-6,-33,12,8,2);line('#a98f5c',2);disc(-6,-15,2.4,INK);disc(6,-15,2.4,INK);arc(0,-13,4,.3,2.8,INK,1.6);text('CASE',0,-5,8,'#a98f5c');g.restore()}])}
 for(const q of w.stray)if(!(q.w>0))L.push([q.y,()=>{const X=q.x,Yy=Y(q.y),c=['#e4513a','#3f9aa5','#f0b13a','#7f55c0','#4c9b57'][q.h];shadow(X,Yy,16,8);const a=TT*17+q.h;seg(X-3,Yy-5,X-3+Math.sin(a)*4,Yy,INK,2);seg(X+3,Yy-5,X+3-Math.sin(a)*4,Yy,INK,2);const b=Math.abs(Math.sin(a))*3;box(X-9,Yy-19-b,18,14,3,c);box(X-9,Yy-19-b,18,4,3,lt(c,.25));box(X-3,Yy-22-b,6,4,1.5,dk(c,.3));disc(X-3,Yy-12-b,1.8,'#fff');disc(X+4,Yy-12-b,1.8,'#fff');disc(X-2.6,Yy-12-b,.9,INK);disc(X+4.4,Yy-12-b,.9,INK)}]);
 L.sort((a,b)=>a[0]-b[0]);for(const q of L)q[1]();
 for(const c of w.cs)if(c.at==='ring'&&c.drop<=0&&c.d!=='mine'&&c!==w.act&&!w.fin)priceTag(c,c.x,Y(c.y)-5);
 /* your hands: how far along */
 if(w.act&&w.act.at){const c=w.act,y=Y(c.y)-(c.at==='ring'?5:0);P();g.ellipse(c.x,y,24,24*KY*.8,0,0,TAU);line(w.why?'#ffffff77':'#fff8e6',2.4);if(!w.why){P();g.ellipse(c.x,y,24,24*KY*.8,0,-Math.PI/2,-Math.PI/2+Math.min(1,w.tp)*TAU);line('#7be08a',5)}}
 if(p.dcd>0&&!w.fin){const k=1-p.dcd/1.55;P();g.ellipse(p.x,Y(p.y),15,12,0,-Math.PI/2,-Math.PI/2+clamp(k,0,1)*TAU);line('#ffffff99',2.4)}
 dark();g.setTransform(s,0,0,s,tx,ty);drawFx();
 arrows=[];const hb=w.bays[0];if((p.hold||tr0(w))&&!(w.fin&&w.fin.n!==2))arrowTo(hb.x,Y(hb.y)-40,'#b8402c','⌂',{x:hb.x,y:hb.y,k:'home'});for(const r of w.rs)if(r.hold&&r.hold.own===0)arrowTo(r.x,Y(r.y)-30,'#e4513a','!',{r});else if(r.st==='raid'&&r.goal&&r.goal.own===0)arrowTo(r.x,Y(r.y)-30,'#d98a1a','?',{r});if(w.fin&&!w.fin.done){const c=w.cs.find(c=>c.d==='mine');if(c&&c.at!=='held')arrowTo(c.x,Y(c.y)-20,'#2f9d5c','★',c.at==='wait'?{x:c.x,y:c.y}:{c})}
 if(j[0]==='ticket'&&m.brass+(m.paid.ticket||0)>=ticketOf(S))arrowTo(210,-10,'#d98a1a','T',{x:210,y:56,k:'gate'});
 if(tagAt){g.setTransform(dpr,0,0,dpr,0,0);P();g.moveTo(tagAt[0],tagAt[1]);g.quadraticCurveTo((tagAt[0]+tagAt[2])/2,Math.max(tagAt[1],tagAt[3])+7,tagAt[2],tagAt[3]);line('#fff8e6',1.8)}
 /* where you are going, and the hand that shows a new player where a tap would help */
 g.setTransform(s,0,0,s,tx,ty);if(mark0){mark0.t+=1/60;if(!w.aim||mark0.t>9)mark0=null}
 if(w.aim&&!w.act){const a=w.aim,t=aimXY(S,a);if(t){const o=a.c||a.r||a.q||t,ox2=o.x,oy2=Y(o.y)-(a.c&&a.c.at==='ring'?5:0),q=mark0?Math.min(1,mark0.t/.16):1,r=(a.c||a.r?25:a.q?16:13)*(1.7-.7*q);for(let i=0;i<4;i++){P();g.ellipse(ox2,oy2,r,r*KY,0,TT*2.4+i*TAU/4,TT*2.4+i*TAU/4+.95);line('#1e2c3999',5);line('#ffe08a',2.8)}}}
 const nd=!w.aim&&!keys.size&&!w.act?nudge():null;nudA+=((nd&&w.idle>nd[2]?1:0)-nudA)*.16;if(nd&&w.idle>nd[2])nudP=nd;if(nudA>.03&&nudP){const q=(TT*1.15)%1,d=q<.3?1-q/.3:q<.42?0:(q-.42)/.58,x=nudP[0],y=nudP[1];g.globalAlpha=nudA;if(q>.3){P();g.ellipse(x,y,10+(q-.3)*34,(10+(q-.3)*34)*KY,0,0,TAU);g.globalAlpha=nudA*(1-(q-.3)/.7);line('#fff8e6',4);g.globalAlpha=nudA}g.save();g.translate(x+3+d*9,clamp(y+3+d*13,camY,camY+(H0-inB-60)/sc));g.rotate(-.35);const k=1.25;g.scale(k,k);
  g.lineJoin='round';const H=()=>{P();g.moveTo(-3.6,3);g.quadraticCurveTo(-3.8,-1.5,0,-1.5);g.quadraticCurveTo(3.8,-1.5,3.6,3);g.lineTo(3.8,14);g.quadraticCurveTo(8,12,9,15);g.quadraticCurveTo(13,13.5,14,17);g.quadraticCurveTo(18,16.500,18,21);g.lineTo(17,31);g.quadraticCurveTo(15,37,7,37);g.quadraticCurveTo(-1,37,-4,30);g.lineTo(-10,22);g.quadraticCurveTo(-11,17,-6,18.500);g.lineTo(-3.6,21);g.closePath()};H();line('#1e2c39',5);H();fill('#fffaf0');seg(9,16,9.400,22,'#c9bfa8',1.6);seg(14,18,14,23,'#c9bfa8',1.6);box(-2.500,36,18,7,2.500,'#e4513a');g.restore();g.globalAlpha=1}};
let nudA=0,nudP=null,arrows=[];
const tr0=w=>w.cs.some(c=>c.at==='follow');
const payMat=(x,y,left,q,c,ok)=>{const z=13.5/Math.min(1,sc),s=short(Math.ceil(left)),w=s.length*z*.6+22;P();g.ellipse(x,y-14,21,15,0,0,TAU);g.setLineDash([5,4]);line(c,2.2);g.setLineDash([]);if(q>0){P();g.ellipse(x,y-14,21,15,0,-Math.PI/2,-Math.PI/2+q*TAU);line('#7be08a',4)}box(x-w/2,y-3,w,17,4,ok||c==='#ffd86b'?'#1e2c39':'#1e2c39aa');coin(x-w/2+9,y+5.5,4.4);text(s,x-w/2+16,y+6.2,z,ok||c==='#ffd86b'?'#ffe08a':'#ffffffcc','left')};
const towerLive=(h,o)=>{const x=o.cx,y=Y(o.cy);if(h===4){g.save();g.translate(x,y-80);g.rotate(TT*2.6);for(let i=0;i<4;i++){g.rotate(Math.PI/2);oval(20,-3,20,6,i%2?'#e4573d':'#fff1d8',-.16)}disc(0,0,9,INK);disc(-1,-1,6.4,'#f0b13a');g.restore()}
 if(h===0){const a=TT*.5;seg(x-1,y-91,x-1+Math.cos(a)*11,y-91+Math.sin(a)*11,'#e4513a',1.6)}if(h===1||h===5){g.globalAlpha=.18+Math.sin(TT*2)*.05;disc(x,y-96+(h===5?8:0),h===1?44:48,'#ffe9a8');g.globalAlpha=1}};
/* the dark: painted small, with holes where there is light */
let dk0=0;const dark=()=>{const w=S.w,T=THEME[S.m.hall],to=w.dark?.8:0;dk0+=(to-dk0)*.06;if(dk0<.01)return;const c=darkC,q=c.getContext('2d'),z=.2*sc,ox=W0/2-W/2*sc;q.globalCompositeOperation='source-over';q.clearRect(0,0,c.width,c.height);q.fillStyle='rgba(12,12,44,'+dk0+')';q.fillRect(0,0,c.width,c.height);q.globalCompositeOperation='destination-out';const hole=(x,y,r,a=1)=>{const X=(ox+x*sc)*.2,Yy=(y-camY)*z,R=r*z,G=q.createRadialGradient(X,Yy,R*.2,X,Yy,R);G.addColorStop(0,'rgba(0,0,0,'+a+')');G.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=G;q.fillRect(X-R,Yy-R,R*2,R*2)};
 hole(w.p.x,Y(w.p.y)-20,118);hole(210,Y(752),130,.8);hole(w.h.cx,Y(w.h.cy)-20,150,.55);for(const b of w.bays)if(b.own)hole(b.x,Y(b.y)-40,60,.4);for(const r of w.rs)hole(r.x,Y(r.y)-22,r.hold||r.st==='raid'?64:44,.8);hole(210,-20,70,.7);if(w.guest)hole(w.guest.x,Y(w.guest.y)-20,60);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;g.drawImage(c,0,0,cv.width,cv.height)};
const short=n=>n<10000?String(Math.floor(n)):n<1e6?(n/1000).toFixed(n<1e5?1:0).replace(/\.0$/,'')+'k':(n/1e6).toFixed(1)+'M';
/* ---------- the flap board: twenty letters a row, each one turns */
const NC=20;let fc=$('flap'),fg=fc.getContext('2d'),FW=300,cells=[],fbusy=0,rowT=['',''],alertT=0,alertS='',clk=0;
const GLY=' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789’.,!?:/-+★';
const flapSize=()=>{const r=$('board').clientWidth-10;FW=Math.max(200,r);fc.width=FW*dpr;fc.height=48*dpr;for(let i=0;i<NC*2;i++)cells[i]=cells[i]||{c:' ',to:' ',n:0,t:0,hot:0};fbusy=1};
const setRow=(r,s,hot)=>{s=s.toUpperCase().slice(0,NC);const pad=Math.floor((NC-s.length)/2),q=' '.repeat(pad)+s;if(rowT[r]===q+hot)return;rowT[r]=q+hot;for(let i=0;i<NC;i++){const c=cells[r*NC+i],ch=q[i]||' ';c.hot=hot;if(c.to!==ch){c.to=ch;c.n=redu?0:2+Math.floor(i/5)+Math.floor(Math.random()*3);c.t=-i*.012}}fbusy=1};
const flapStep=dt=>{if(!fbusy)return;fbusy=0;let tick=0;for(const c of cells){if(c.c===c.to&&c.n<=0)continue;fbusy=1;c.t+=dt;if(c.t>.045){c.t=0;c.n--;c.c=c.n<=0?c.to:GLY[1+Math.floor(Math.random()*36)];tick=1}}clk-=dt;if(tick&&clk<0){clk=.05;play('clack')}
 const w=FW/NC,o=g;g=fg;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,FW,48);for(let i=0;i<NC*2;i++){const c=cells[i],x=(i%NC)*w,y=Math.floor(i/NC)*24.5;box(x+.6,y,w-1.2,23,2.4,'#28323c');box(x+.6,y,w-1.2,11.5,2.4,'#313d49');const mv=c.c!==c.to||c.n>0;if(c.c!==' '){g.save();if(mv){g.translate(0,y+11.5);g.scale(1,.55);g.translate(0,-y-11.5)}text(c.c,x+w/2,y+12.3,Math.min(17,w*1.16),c.hot?'#ffd23f':'#fdf3da');g.restore()}g.fillStyle='#10161c';g.fillRect(x,y+11,w,1)}g=o};
const board=(s,t=3.2)=>{alertS=s;alertT=t};
const boardText=()=>{const w=S.w,m=S.m,q=jobNow(S),k=q.k;if(!begun&&!m.n.claim){const f=document.documentElement.dataset.feed!==undefined;setRow(0,f?w.h.n:'Lost and legged',0);setRow(1,f?'':w.h.n,1);return}
 if(w.fin){setRow(0,['','Get to the gate','Get it home','To the gate!'][w.fin.n],0);setRow(1,alertT>0?alertS:['','Your own case','The boss has it','Everybody run'][w.fin.n],1);return}
 setRow(0,q.j[2],0);const pr=k==='ticket'?`${short(m.paid.ticket||0)}/${short(ticketOf(S))}`:k==='mine'?'Look at the ring':q.n>1?`${short(q.v)} of ${short(q.n)}`:w.h.n;setRow(1,alertT>0?alertS:w.evt?`${EV[w.evt.k][0]} ${Math.ceil(w.evt.t)}`:pr,alertT>0||!!w.evt)};
/* one short line at a time */
let hintS='',hintT=0,hintQ=[];const hint=(s,t=0)=>{if(s===hintS){if(t)hintT=t;return}hintS=s;hintT=t;const h=$('hint');h.hidden=!s;h.textContent=s;h.style.animation='none';h.offsetWidth;h.style.animation=''};
const once=(k,s,t=5)=>{if(S.m.n['h'+k])return;S.m.n['h'+k]=1;hintQ.push([s,t])};
const teach=dt=>{if(hintT>0){hintT-=dt;if(hintT<=0)hint('');return}if(hintQ.length){const [s,t]=hintQ.shift();hint(s,t)}};
/* nobody is told what to do. When a new player stands still, a hand shows where a tap would do something. Returns the thing, where it stands in the drawn hall, and how long to wait */
let nudC=null;const nudge=()=>{const m=S.m,w=S.w,p=w.p,h=w.bays[0],at=(c,z=20)=>[c.x,Y(c.y)-z];
 if(w.fin){const c=w.cs.find(c=>c.d==='mine');if(!c||w.fin.done)return null;return p.hold?(w.fin.n===2?[h.x,Y(h.y),1.5]:[210,30,1.5]):[...at(c),1.5]}
 if(p.hold||trail(w).length&&!(m.n.claim>3&&m.job<4&&trail(w).length<2))return m.hall===0&&m.job<9?[h.x,Y(h.y)-10,mineSat(w).length?2.5:.5]:null;
 if(m.hall===0&&m.job<8&&m.lap===1){const j=JOBS[0][m.job][0];const t=w.rs.find(guiltyR);if(t&&!(m.n.guard>1))return[t.x,Y(t.y)-26,.25];
  const pile=mineSat(w).filter(c=>c.pile>=1).sort((a,b)=>b.pile-a.pile)[0];if(m.job===1)return pile?[...at(pile,6),.5]:null;
  if(j==='buy'){const q=STANDS.filter(q=>canPay(S,q)).map(q=>[q,q.cost[m.up[q.k]]]).sort((a,b)=>a[1]-b[1])[0];if(q&&m.brass>=q[1])return[q[0].x,Y(q[0].y)-18,1.6]}
  if(j==='steal'){const c=w.cs.filter(c=>c.at==='sit'&&c.own>0&&!lastOne(w,c)&&w.bays[c.own].shut<.5).sort((a,b)=>(b.own===1)-(a.own===1)||b.y-a.y)[0];return c?[...at(c,14),1.8]:null}
  if(m.job<6){if(!nudC||nudC.at!=='ring'||nudC.drop>0||priceOf(S,nudC)>m.brass||!w.cs.includes(nudC))nudC=w.cs.filter(c=>c.at==='ring'&&c.drop<=0&&!c.ice&&priceOf(S,c)<=m.brass).sort((a,b)=>(b.free||0)-(a.free||0)||hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y))[0]||null;
   if(nudC&&mineSat(w).length<roomOf(S))return[...at(nudC,22),m.n.claim?1.8:.35];if(pile)return[...at(pile,6),1.8]}}
 return null};
let touchy=true;
const banner=(a,b='',t=2.3)=>{const e=$('ban');e.hidden=false;e.innerHTML='';const x=document.createElement('b');x.textContent=a;e.append(x);if(b){const y=document.createElement('span');y.textContent=b;e.append(y)}e.style.animation='none';e.offsetWidth;e.style.animation='';banT=t};let banT=0;
/* the paper tag that hangs from whatever you stand next to */
let tagAt=null,tagK='',tagA=0,tagV=0,tagX=0,flipT=0,flipC=null;const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const perMin=n=>short(Math.round(n));
/* the stands and the doors say what they are, too, as soon as you head for one */
const spotTag=dt=>{const w=S.w,m=S.m,p=w.p,a=w.aim;if(w.fin||p.hold)return false;let x,y,k,html;const q=STANDS.find(q=>canPay(S,q)&&(a?a.k===q.k:hyp(p.x-q.x,p.y-q.y+22)<27));
 if(q){x=q.x;y=q.y-14;k='u'+q.k;html=`<b>${q.n}</b>${q.q}`}
 else if(a?a.k==='gate':p.y<84&&Math.abs(p.x-210)<44){const now=JOBS[m.hall][m.job][0]==='ticket';if(now&&m.brass>=1)return false;x=210;y=70;k='g'+now;html=m.hall===5?'<b>The way out</b>Not without your own suitcase':`<b>To the next hall</b>Ticket: ${short(ticketOf(S))} brass${now?'':'<br><em>after the other jobs</em>'}`}else return false;
 const e=$('tag'),n=e.firstChild;if(k!==tagK){tagK=k;n.innerHTML=html;n.className='in';e.hidden=false;e._h=e.offsetHeight}tagV+=(-tagA*70-tagV*5)*dt;tagA+=tagV*dt;const px=W0/2+(x-W/2)*sc,py=(Y(y)-camY)*sc,X=clamp(px-79,6,W0-164),V=clamp(k[0]==='g'?py+26:py-50*sc-e._h,inT+TOPH+4,H0-inB-LOWH-e._h);tagAt=null;e.style.transform=`translate(${X}px,${V}px)`;return true};
const tagShow=dt=>{const w=S.w,e=$('tag'),c=flipT>0?flipC:w.act||w.aim&&w.aim.c;if(flipT>0)flipT-=dt;if(!c&&!over&&spotTag(dt))return;if(!c||over){tagAt=null;if(!e.hidden){e.hidden=true;tagK=''}return}
 const d=C[c.d],full=!c.own||c.own<0?mineSat(w).length+trail(w).length>=roomOf(S):mineSat(w).length+trail(w).length>=roomOf(S);let k,html;
 if(flipT>0){k='f'+c.id+c.st;html=c.st?`<b>${STICK[c.st].n}!</b>Pays ${STICK[c.st].x} times as much`:`<b>${esc(d.n)}</b>No sticker this time`}
 else{const v=priceOf(S,c),out=full&&!w.fin?worstOf(S):null;k=[c.id,w.why,v,out&&out.id].join();
  const pay=c.ice?'Could be anybody':d.id==='mine'?'':`pays ${perMin(d.rate*(c.own>0?STICK[c.st].x:1)*mult(S))} a minute`,seen=S.m.led[c.d];
  html=`<b>${c.ice?'Block of ice':esc(d.n)}</b>`+(c.d==='mine'?'<em>Mended corner. Yours.</em>':`${w.why==='poor'?`<span class="p bad">${v} brass. You have ${Math.floor(S.m.brass)}</span>`:w.why==='last'?'<span class="p bad">Their last one. Leave it.</span>':w.why==='many'?'<span class="p bad">Take these home first</span>':c.at==='ring'?`<span class="p">${v?v+' brass':'Free'}</span>`:c.at==='trot'?'<span class="p">Catch it!</span>':`<span class="p">Lift it${c.st?': '+STICK[c.st].n:''}</span>`}${w.why==='last'?'':'<br>'+pay}${c.ice||w.why?'':`<br><em>${FAM[d.fam].n}${seen||d.fam==='plain'?'':': '+SHORTQ[d.fam]}</em>`}${out&&!w.why?`<br><em>${esc(C[out.d].n)} (${perMin(payOf(S,out))}) makes room</em>`:''}`)}
 const n=e.firstChild;if(k!==tagK){tagK=k;n.innerHTML=html;n.className='in'+(flipT>0?' flip'+(c.st?' back':''):'');tagV+=c.x>210?-5:5;e.hidden=false;e._h=e.offsetHeight}
 tagV+=(-tagA*70-tagV*5)*dt;tagA+=tagV*dt;const px=W0/2+(c.x-W/2)*sc,py=(Y(c.y)-camY)*sc,L=px>W0/2,sit=c.at==='sit',x=clamp(sit?(L?px-160-24*sc:px+24*sc):L?px-150:px-4,6,W0-164),y=clamp(sit?py-30*sc-e._h*.4:py-62*sc-e._h,inT+TOPH+4,H0-inB-LOWH-e._h);tagAt=sit?null:[x+(L?150:10),y+e._h-6,px,py-40*sc];e.style.transform=`translate(${x}px,${y}px) rotate(${redu?0:(tagA*9).toFixed(2)}deg)`};
const SHORTQ={howl:'screams if touched.',bolt:'light and quick.',hide:'hides its neighbors.',charm:'lures others for free.',grump:'heavy, pays well.',nest:'pays more with time.',own:''};
/* buttons and numbers */
let shown=-1,shI='',goK='',toK='';const ICON={dash:'<svg width="34" height="34" viewBox="0 0 34 34"><path d="M13 8l10 9-10 9M4 11h8M2 17h10M4 23h8" fill="none" stroke="#1e2c39" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',slam:'<svg width="34" height="34" viewBox="0 0 34 34"><path d="M4 5h26v5H4z" fill="#fff"/><path d="M6 12h22v3H6zM6 17h22v3H6zM6 22h22v3H6z" fill="#fff"/><path d="M12 27h10l-5 5z" fill="#fff"/></svg>',
 whistle:'<svg width="32" height="32" viewBox="0 0 32 32"><circle cx="12" cy="19" r="8" fill="#e4513a"/><path d="M12 11h17v6H19" fill="#e4513a"/><circle cx="12" cy="19" r="3" fill="#fff"/><path d="M14 7l-1-4M20 7l2-4" stroke="#1e2c39" stroke-width="2.4" stroke-linecap="round"/></svg>',
 decoy:'<svg width="32" height="32" viewBox="0 0 32 32"><path d="M11 9V5h10v4" fill="none" stroke="#a9743a" stroke-width="3"/><rect x="3" y="9" width="26" height="18" rx="2" fill="#e0bb7c" stroke="#a9743a" stroke-width="2"/><circle cx="12" cy="17" r="1.8"/><circle cx="20" cy="17" r="1.8"/><path d="M12 22q4 3 8 0" fill="none" stroke="#1e2c39" stroke-width="2"/></svg>',
 sign:'<svg width="32" height="32" viewBox="0 0 32 32"><path d="M12 3h8l6 25H6z" fill="#f2b632"/><path d="M13 10l5 4-4 4 5 5" fill="none" stroke="#1e2c39" stroke-width="2.6"/></svg>',
 trolley:'<svg width="32" height="32" viewBox="0 0 32 32"><path d="M4 6h4l3 16h15" fill="none" stroke="#5d6b78" stroke-width="3"/><rect x="12" y="8" width="14" height="11" rx="2" fill="#e4513a"/><circle cx="13" cy="27" r="3"/><circle cx="24" cy="27" r="3"/></svg>',
 bell:'<svg width="32" height="32" viewBox="0 0 32 32"><path d="M4 23a12 12 0 0 1 24 0z" fill="#f2b632"/><rect x="2" y="23" width="28" height="4" rx="2" fill="#1e2c39"/><circle cx="16" cy="9" r="2.6" fill="#1e2c39"/></svg>',
 umbrella:'<svg width="32" height="32" viewBox="0 0 32 32"><path d="M3 17a13 13 0 0 1 26 0q-4-4-8.500 0q-4.500-4-9 0q-4.500-4-8.500 0z" fill="#e4513a"/><path d="M16 16v9a3 3 0 0 1-6 0" fill="none" stroke="#1e2c39" stroke-width="2.6"/></svg>'};
const ringSvg=k=>`<svg class="r" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="none" stroke="#1e2c39" stroke-width="4" stroke-dasharray="${(k*169.6).toFixed(1)} 170"/></svg>`;
const hud=()=>{const w=S.w,m=S.m,p=w.p,b=Math.floor(m.brass);if(b!==shown){const d=b-shown;shown=shown<0||Math.abs(d)<3?b:shown+Math.trunc(d/3)+Math.sign(d);if(!w.pay&&d<0&&d>-3)0;$('br').textContent=shown<1e5?shown.toLocaleString('en-US'):short(shown)}
 const i=income(S)>0?perMin(income(S))+' a minute':'brass';if(i!==shI){shI=i;$('inc').textContent=i}
 const at=inMine(S)&&!p.hold&&!w.fin,h=w.bays[0],rd=shutReady(S),dr=p.dcd<=0,k=at?(rd?'S':'s'+(h.down>0?'d':Math.ceil((1-h.cd/(h.cdm||20))*20))):dr?'D':'d'+Math.ceil((1-p.dcd/1.55)*8),near=at&&rd&&w.rs.some(r=>(r.st==='chase'||r.st==='raid'&&r.goal&&r.goal.own===0)&&hyp(r.x-h.x,r.y-h.y)<190),K=k+near;if(K!==goK){goK=K;const e=$('go');e.className=(at?'home':'')+(near?' now':'')+(at?!rd:!dr?' ':'')?(at?'home':'')+(near?' now':'')+((at?!rd:!dr)?' off':''):'';e.innerHTML=(at?ICON.slam:ICON.dash)+(at&&!rd&&h.down<=0?ringSvg(1-h.cd/(h.cdm||20)):!at&&!dr?ringSvg(1-p.dcd/1.55):'')}
 const t=m.tool,q=t?t+(w.tcd>0?Math.ceil(w.tcd):''):'';if(q!==toK){toK=q;const e=$('tool');e.hidden=!t;if(t){e.className=w.tcd>0?'off':'';e.innerHTML=ICON[t]+(w.tcd>0?ringSvg(1-w.tcd/(w.tcm||20)):'');e.setAttribute('aria-label','Use '+TOOLS[t].n)}}
 $('dot').hidden=!m.n.newtag};
/* ---------- panels. The hall stands still behind them */
let over='';const veil=$('veil'),bodyE=$('body'),foot=$('foot'),tabs=$('tabs');
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e},on=(e,f)=>{/* a finger counts when it lifts where it came down. The browser's own click is not used for it: right after a swipe the browser swallows one */let q=null;const go=()=>{wake();f()},at=t=>[t.clientX,t.clientY];e.addEventListener('touchstart',v=>{q=v.touches.length===1?at(v.touches[0]):null},{passive:true});e.addEventListener('touchmove',v=>{const t=at(v.touches[0]);if(q&&hyp(t[0]-q[0],t[1]-q[1])>14)q=null},{passive:true});e.addEventListener('touchcancel',()=>{q=null});e.addEventListener('touchend',v=>{if(!q)return;q=null;if(v.cancelable)v.preventDefault();if(!e.disabled)go()});e.addEventListener('click',go);return e},btn=(t,f,c='big')=>on(el('button',c,t),()=>{if(performance.now()-openAt>300)f()});
let openAt=0;const show=(k)=>{if(over!==k)openAt=performance.now();over=k;$('sheet').classList.toggle('full',k==='book');if(document.activeElement)document.activeElement.blur();veil.hidden=false;pgs=null;tabs.hidden=true;tabs.innerHTML='';bodyE.innerHTML='';bodyE.style.height='';foot.innerHTML='';foot.hidden=false;bodyE.scrollTop=0;$('sheet').style.animation='none';$('sheet').offsetWidth;$('sheet').style.animation='';letUp();keys.clear();hint('');if(!touchy)setTimeout(()=>{const b=foot.lastChild;if(over&&b)b.focus({preventScroll:true})},0)};
/* a panel is never scrolled: what does not fit goes on the next page, so a swipe up always leaves the game */
let pgs=null,pgi=0;const paged=(at=0)=>{const old=foot.querySelector('.pg');if(old)old.remove();const kids=[...bodyE.children];for(const k of kids)k.hidden=false;pgs=null;bodyE.style.height='';
 const room=bodyE.clientHeight-24;if(bodyE.scrollHeight<=bodyE.clientHeight+1){return}
 const tops=kids.map(k=>{const s=getComputedStyle(k);return[k.offsetTop-(parseFloat(s.marginTop)||0),k.offsetTop+k.offsetHeight]}),P=[[]];let y0=tops[0][0];
 kids.forEach((k,i)=>{const c=P[P.length-1],head=/^H[23]$/.test(k.tagName)||k.dataset.keep;let need=tops[i][1];if(head&&kids[i+1])need=tops[i+1][1];if(k.tagName==='H3'&&kids[i+1]&&kids[i+1].dataset.keep&&kids[i+2])need=tops[i+2][1];if(c.length&&(need-y0>room||k.dataset.brk)){P.push([k]);y0=tops[i][0]}else c.push(k)});
 pgs=P;bodyE.style.height=bodyE.offsetHeight+'px';const nav=el('div','pg'),b=(t,d,l)=>{const q=on(el('button','mini',t),()=>turnPg(d));q.setAttribute('aria-label',l);return q};nav.append(b('‹',-1,'Page before'),el('span',''),b('›',1,'Next page'));foot.prepend(nav);setPg(at)};
const setPg=i=>{if(!pgs)return;pgi=clamp(i,0,pgs.length-1);pgs.forEach((p,j)=>p.forEach(k=>k.hidden=j!==pgi));bodyE.scrollTop=0;const n=foot.querySelector('.pg');n.children[1].textContent=`${pgi+1}/${pgs.length}`;n.children[0].disabled=!pgi;n.children[2].disabled=pgi===pgs.length-1},turnPg=d=>{if(pgs){play('turn');setPg(pgi+d)}};
{let q=null;bodyE.addEventListener('pointerdown',e=>{q={x:e.clientX,y:e.clientY,in:e.target.closest('.pick')}});bodyE.addEventListener('pointerup',e=>{if(q&&!q.in){const dx=e.clientX-q.x,dy=e.clientY-q.y;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.6)turnPg(dx<0?1:-1)}q=null});bodyE.addEventListener('pointercancel',()=>{q=null});bodyE.addEventListener('scroll',()=>{bodyE.scrollTop=0})}
const hide=()=>{over='';if(document.activeElement)document.activeElement.blur();veil.hidden=true;save();last=0};
const pic=(d,o={})=>{const c=cvs(124,116),s=g;g=c.getContext('2d');g.scale(2,2);g.translate(31,o.ice?52:54);g.scale(1.02,1.02);if(o.ice)iceArt(1,1);else if(o.no){caseArt(d,0,{t:1});g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#a99c7c';g.fillRect(0,0,200,200)}else caseArt(d,o.st||0,{t:1.2,mood:o.mood||'',bud:o.bud});g=s;return c};
let tab=0,sel='';const TABS=['Work','Tags','My bay','Me'];
const openBook=t=>{if(over&&over!=='book'||w0fin())return;if(t!==undefined){tab=t;wipe=0}const keep=over==='book'&&pgs?pgi:0,same=over==='book'&&t===undefined;show('book');if(same)$('sheet').style.animation='none';play('tap');tabs.hidden=false;TABS.forEach((n,i)=>{const b=btn(n,()=>{sel='';openBook(i)},i===tab?'on':'');tabs.append(b)});[bookWork,bookTags,bookBay,bookMe][tab]();foot.append(btn('Back to the hall',hide));paged(wipe?99:same?keep:0)};
const w0fin=()=>S.w.fin&&S.w.fin.done||!$('end').hidden;
const bookWork=()=>{const m=S.m,h=S.w.h,J=JOBS[m.hall];bodyE.append(el('h2','',`Hall ${m.hall+1} of 6: ${h.n}${m.lap>1?' · lap '+m.lap:''}`),el('p','',esc(h.rule)+(m.mix?' <b>This lap:</b> '+MIXW[Object.keys(m.mix)[0]]:'')));J.forEach((j,i)=>{const q=i===m.job?jobNow(S):null;bodyE.append(el('div','job'+(i<m.job?' done':i===m.job?' now':''),`<u>${i<m.job?'✓':i===m.job?'▸':'·'}</u><span>${esc(j[2])}</span><i>${q&&q.n>1&&j[0]!=='ticket'?short(q.v)+' of '+short(q.n):j[0]==='ticket'?short(ticketOf(S))+' brass':i>=m.job&&j[3]?'+'+j[3]+(j[4]&&!m.tools.includes(j[4])?' and a tool':''):''}</i>`))});
 {const v=skipCost(S);if(v&&!S.w.fin){const b=btn(`Pay ${short(v)} brass to skip this job`,()=>{if(skip(S)){hide();events2()}},'mini');b.disabled=m.brass<v;b.style.cssText='width:100%;margin-top:10px'+(m.brass<v?';opacity:.65':'');bodyE.append(b)}}
 {const q=el('h3','','Porters here, all played by the computer');q.dataset.brk=1;bodyE.append(q)}for(const [k] of h.who)for(const q of Array.isArray(k)?k:[k]){const r=el('div','row'),c=cvs(104,100),s=g;g=c.getContext('2d');g.scale(1.55,1.55);g.translate(33,63);person(FOLK[q],{t:1,step:0,v:0,f:1.3,front:1});g=s;r.append(c,el('div','',`<b>${WHO[q].n}</b><small>${WHO[q].habit}</small>`));bodyE.append(r)}};
const MIXW={nap:'porters nap.',wet:'wet floors.',ice:'ice blocks.',walk:'moving walkways.'};
const pct=x=>x<.095?(x*100).toFixed(1)+'%':Math.round(x*100)+'%';
const bookTags=()=>{const m=S.m;delete m.n.newtag;const got=IDS.filter(k=>m.led[k]).length;bodyE.append(el('h2','',`${got} of ${IDS.length} cases met`));const info=el('p','','Tap a tag to turn it over.');bodyE.append(info);
 for(const f in FAM){if(f==='own')continue;const l=IDS.filter(k=>C[k].fam===f),sk=C[sel]&&C[sel].fam===f?sel:'',pq=el('p','',sk?(m.led[sk]?`<b>${esc(C[sk].n)}.</b> ${C[sk].line}`:`Not met yet. Look in hall ${C[sk].hall+1} or later.`):FAM[f].q);pq.dataset.keep=1;bodyE.append(el('h3','',FAM[f].n),pq);const cols=Math.max(3,Math.min(6,Math.floor((Math.min(W0-16,520)-20)/80)));let wl;for(const [li,k] of l.entries()){if(li%cols===0){wl=el('div','wall'+(H0-inT-inB<600?' tight':''));wl.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;bodyE.append(wl)}const q=m.led[k],b=el('button',(q?'':'no')+(sel===k?' sel':''));if(sel===k&&q){b.innerHTML=`<span>${TIER[C[k].tier]}</span><span>${C[k].price} brass</span><span>pays ${C[k].rate}</span><span style="display:flex;gap:1px;flex-wrap:wrap;justify-content:center"></span>`;const h=b.lastChild;for(let i=1;i<5;i++){const c=cvs(32,32),s=g;g=c.getContext('2d');g.scale(1.6,1.6);if(q.s>>i&1)stick(i,10,10,.95);else arc(10,10,6,0,TAU,'#a99c7c',1.4);g=s;c.style.cssText='width:15px;height:15px';h.append(c)}}else{b.append(pic(k,{no:!q}),el('span','',q?esc(C[k].n):'?'));}
  b.setAttribute('aria-label',q?C[k].n:'Not met yet');on(b,()=>{play('turn');sel=sel===k?'':k;openBook();});wl.append(b)}}
 const o=stickOdds(has(S,'look'));bodyE.append(el('h3','','What is on the back of a tag'),el('table','odds',STICK.map((x,i)=>`<tr><td>${x.n}</td><td>${x.x===1?'':'pays ×'+x.x}</td><td>${pct(o[i])}</td></tr>`).join('')),el('p','',`<br>These are the real chances. After ${PITY-1} tags in a row with no sticker, the next one always has one. You are at ${m.dry}. A free case always comes with Priority.`));
 const d=ODDS[m.hall],t=d.reduce((a,b)=>a+b,0);bodyE.append(el('h3','','What comes out of the chute in this hall'),el('table','odds',TIER.map((n,i)=>`<tr><td>${n}</td><td></td><td>${pct(d[i]/t)}</td></tr>`).join('')),el('p','',m.hall?`<br>At least one Rare or better in every ${RAREBY} cases. Some jobs and hall events bring extra.`:'<br>Rare cases start in the next hall, Legends in the one after.'))};
const bookBay=()=>{const w=S.w,l=mineSat(w).sort((a,b)=>payOf(S,b)-payOf(S,a)),f=sets(S),fcn=famCount(w);bodyE.append(el('h2','',`${l.length} of ${roomOf(S)} spots taken`),el('p','',f.length?`Family sets: <b>${f.map(k=>FAM[k].n).join(', ')}</b>. They pay 30% more.`:`Seat ${needSet(S)} of one family and that family pays 30% more.`));
 for(const c of l){const r=el('div','row');r.append(pic(c.d,{st:c.st,ice:c.ice>0,bud:c.bud}),el('div','',c.ice?`<b>Block of ice</b><small>Thawing: ${Math.ceil(c.ice)} seconds</small>`:`<b>${esc(C[c.d].n)}</b><small>${FAM[C[c.d].fam].n} ${fcn[C[c.d].fam]}/${needSet(S)} · ${perMin(payOf(S,c))} a minute${c.st?' · '+STICK[c.st].n:''}${c.bud?' · Travel buddy, cannot be taken':''}</small>`));if(!w.fin)r.append(btn('Send off',()=>{sendOff(S,c.id);play('coin');events2();openBook()},'mini'));bodyE.append(r)}if(!l.length)bodyE.append(el('p','','Nobody yet. The ring is full of company.'));else bodyE.append(el('p','','<br>Sending one off pays back half its price. When your rug is full, the lowest payer outside a family set makes room.'))};
let wipe=0;const bookMe=()=>{const m=S.m;bodyE.append(el('h2','','Tools'));if(!m.tools.length)bodyE.append(el('p','','None yet. Some jobs come with one.'));for(const k of m.tools){const r=el('div','row');r.append(el('span','',ICON[k]),el('div','',`<b>${TOOLS[k].n}</b><small>${TOOLS[k].q}</small>`),btn(m.tool===k?'In hand':'Take',()=>{if(m.tool===k)return;m.tool=k;S.w.tcd=Math.max(S.w.tcd,3);S.w.tcm=S.w.tcd;play('tap');openBook()},'mini'+(m.tool===k?' on':'')));bodyE.append(r)}
 bodyE.append(el('h3','',`Ticket stubs, ${m.stubs.length} of ${Object.keys(STUBS).length}`));if(!m.stubs.length)bodyE.append(el('p','','You keep one each time you change halls.'));for(const k of m.stubs)bodyE.append(el('div','job',`<u>▪</u><span><b>${STUBS[k][0]}.</b> ${STUBS[k][1]}</span>`));
 bodyE.append(el('h3','',`Thank-you cards, ${m.thanks.length} of ${OWNERS.length}`),el('p','','Give a case back to its owner and all your brass is worth 5% more, for good.'));for(const i of m.thanks)bodyE.append(el('div','job',`<u>♥</u><span><b>${OWNERS[i][1]}</b>, for ${esc(C[OWNERS[i][0]].n)}</span>`));
 const n=m.n;bodyE.append(el('h3','','So far'),el('p','',`${short(n.claim||0)} cases claimed, ${short(n.steal||0)} taken from porters, ${short(n.guard||0)} thieves stopped, ${short(n.slam||0)} noses met the shutter${m.ends?', '+m.ends+' time'+(m.ends>1?'s':'')+' through the gate':''}.`));
 bodyE.append(btn(wipe?'Yes, throw it all away':'Start over from nothing',()=>{if(!wipe){wipe=1;openBook();return}wipe=0;S=start(fresh((Math.random()*2e9)|0),{first:true});begun=0;floorK='';hintQ=[];hint('');tease=null;banT=0;$('ban').hidden=true;flipT=0;flipC=null;alertT=0;fx=[];pops=[];shown=-1;tab=0;sel='';size();hide()},wipe?'mini bad':'mini'))};
/* somebody at the bay */
const askGuest=i=>{const [d,who,line]=OWNERS[i],c=S.w.guest.c;show('ask');const r=el('div','row'),cc=cvs(150,170),s=g;g=cc.getContext('2d');g.scale(2.1,2.1);g.translate(36,74);person(guestLook(i),{t:1,step:0,v:0,f:1.4,mood:'glee',front:1,wave:1});g=s;cc.style.cssText='width:75px;height:85px';r.style.border=0;r.append(cc,pic(d,{st:c.st,mood:'happy'}),el('div','',`<h2>${who}</h2>`));bodyE.append(r,el('p','',`“That is my ${C[d].n==='Not A Suitcase'?'… well. That is mine':'case! '+esc(C[d].n)}. ${line}”`),el('p','',`Give it back: <b>${thankPay(S)+Math.floor(c.pile)+C[d].price} brass</b> now, and a thank-you card. All your brass is worth <b>5% more, for good</b>. It pays you ${perMin(payOf(S,c))} a minute today.`));foot.append(btn('Not today',()=>{answer(S,false);hide()},'big alt'),btn('Give it back',()=>{answer(S,true);hide()}));paged()};
/* the boarding pass */
const SIGN={heels:'≫',arms:'↔',soles:'☾',pocket:'◎',flyer:'✈',look:'↻',back:'▲',mat:'▤',kin:'⚭',stare:'◉',rug:'✚',polish:'✦'};
let pstub='',pbud=0,pgo=0;const boarding=()=>{const m=S.m,w=S.w;if(over!=='pass'){pstub='';pbud=0;pgo=0}const same=over==='pass';show('pass');if(same)$('sheet').style.animation='none';const nx=m.hall===5?0:m.hall+1,l=mineSat(w).filter(c=>!c.ice).sort((a,b)=>payOf(S,b)-payOf(S,a)),one=m.offer.length&&!pgo;
 const go=()=>{transfer(S,pstub,pbud);floorK='';size();fx=[];pops=[];arrival()};
 bodyE.append(el('div','pass',`<small>${m.hall===5?'Your next round trip':'Boarding pass'}</small><h2>To: ${HALL[nx].n}</h2>`));
 if(one){bodyE.append(el('h3','','Tear one off. It is yours for good.'));for(const k of m.offer){const b=el('button','stub'+(pstub===k?' on torn':''),`<u>${SIGN[k]}</u><span><b>${STUBS[k][0]}</b><small>${STUBS[k][1]}</small></span>`);on(b,()=>{if(pstub)return;pstub=k;play('tear');b.classList.add('on','torn');setTimeout(()=>{if(over==='pass'){pgo=1;if(l.length)boarding();else go()}},redu?120:420)});bodyE.append(b)}foot.hidden=true;return}
 bodyE.append(el('h3','','Who comes along?'),el('p','','Nobody can take a travel buddy.'));const r=el('div','pick');for(const c of l){const b=el('button',pbud===c.id?'on':'');b.append(pic(c.d,{st:c.st}),el('span','',esc(C[c.d].n)),el('span','',perMin(C[c.d].rate*STICK[c.st].x)));on(b,()=>{const x=r.scrollLeft;pbud=c.id;play('tap');boarding();bodyE.querySelector('.pick').scrollLeft=x});r.append(b)}if(l.length)bodyE.append(r);
 const ok=!l.length||pbud,b=btn(ok?'Board':'Pick one',go);b.disabled=!ok;foot.append(b)};
/* a clean place to stop: nothing moves until you walk in */
const arrival=()=>{const m=S.m,h=S.w.h;save();draw2();show('arrive');bong2();const newF=h.fam.filter(f=>!HALL.slice(0,m.hall).some(q=>q.fam.includes(f)));bodyE.append(el('div','pass',`<small>Hall ${m.hall+1} of 6${m.lap>1?' · lap '+m.lap:''}</small><h2>${h.n}</h2><small>${h.rule}</small>`));if(m.mix)bodyE.append(el('p','',`<b>Borrowed for this lap:</b> ${MIXW[Object.keys(m.mix)[0]]} Porters are quicker, too.`));
 for(const f of m.hall?newF:[]){const r=el('div','row');r.append(pic(IDS.find(k=>C[k].fam===f)),el('div','',`<b>New: ${FAM[f].n}</b><small>${FAM[f].q}</small>`));bodyE.append(r)}
 for(const [k] of h.who)for(const q of Array.isArray(k)?k:[k])if(!m.met.includes(q)){m.met.push(q);const r=el('div','row'),c=cvs(104,100),s=g;g=c.getContext('2d');g.scale(1.5,1.5);g.translate(34,65);person(FOLK[q],{t:1,step:0,v:0,f:1.3,front:1});g=s;r.append(c,el('div','',`<b>${WHO[q].n}</b><small>${WHO[q].habit}</small>`));bodyE.append(r)}
 bodyE.append(el('p','',m.hall===5?'<br>Your green suitcase is somewhere in here.':'<br>Still no green suitcase. It will be along.'));bodyE.append(el('p','','All saved. The hall waits until you walk in.'));foot.append(btn('Walk in',()=>{hide();banner(h.n,h.rule,3)}));paged()};
const bong2=()=>{try{live()&&(bong(),mumble(7))}catch{}};
/* ---------- the ending: five pictures */
let endI=-1,endT=0;const ENDW=['You are through. The doors close behind you, softly, like a well-made lid. It is quiet. Your case sits down.','You open it. Two socks, one toothbrush. Under them, a map, drawn by hand, of an airport nobody can find.','At the bottom it says, in your own writing: “If lost, stay a while. You are going to like it here.”','You packed it yourself. You just forgot to tell you.','The plane is waiting. It says it can wait as long as you like. Everyone has come to wave. Somebody already has your rug. It is Pim. “Sorry! Sorry.”'];
const ending=n=>{endI=n;endT=0;over='end';$('end').hidden=false;const e=$('endt');e.innerHTML='';if(n<ENDW.length){e.append(el('p','',ENDW[n]),btn(n<ENDW.length-1?'Go on':'The end, and then?',()=>{play('turn');ending(n+1)}))}else{const m=S.m;e.append(el('p','',`<b style="font-size:26px">Lost and Legged</b><br>${Object.keys(m.led).length} of ${IDS.length} cases met, ${m.thanks.length} of ${OWNERS.length} thank-you cards, ${short(m.n.steal||0)} daring runs.<br>Next: a round trip. Six halls, quicker porters, borrowed rules, more stubs to tear.`),btn('Keep my ticket',()=>{$('end').hidden=true;m.offer=offer(S);m.pend=2;save();boarding()}))}save()};
const endDraw=dt=>{endT+=dt;const c=$('ec');if(c.width!==Math.round(W0*dpr)||c.height!==Math.round(H0*dpr)){c.width=Math.round(W0*dpr);c.height=Math.round(H0*dpr)}g=c.getContext('2d');const z=Math.min(W0/390,H0/800,1.5)*dpr,cx=c.width/2,n=Math.min(endI,4),t=TT;g.setTransform(1,0,0,1,0,0);const G=g.createLinearGradient(0,0,0,c.height);G.addColorStop(0,n===4?'#3b6f9a':'#2b3d63');G.addColorStop(.6,n===4?'#f79a72':'#7a5a86');G.addColorStop(1,'#ffd9a0');g.fillStyle=G;g.fillRect(0,0,c.width,c.height);g.setTransform(z,0,0,z,cx,Math.min(c.height*.5,c.height-(inB+330)*dpr));
 disc(0,-60,150,'#fff1c433');disc(0,-60,104,'#ffe9a855');disc(0,-60,66,'#fff1c4');for(let i=0;i<5;i++){const x=((i*173+t*7)%700)-350,y=-190+i*31;oval(x,y,44,9,'#ffffff66');oval(x+18,y-7,26,9,'#ffffff66')}
 g.fillStyle='#33404f';g.fillRect(-900,70,1800,900);g.fillStyle='#46566a';g.fillRect(-900,70,1800,8);for(let i=-6;i<7;i++)poly([i*70-14,130,i*70+14,130,i*92+22,146,i*92-22,146],'#fbf1dc');
 const e=eOut(Math.min(1,endT/.7));
 if(n===0||n===3){g.save();g.translate(-34,100);g.scale(1.9,1.9);person(FOLK.you,{t,step:0,v:0,f:.6,mood:n===3?'glee':'',front:1});g.restore();g.save();g.translate(46,102);g.scale(1.9,1.9);caseArt('mine',0,{t,mood:'happy',lx:-.8});g.restore();if(n===3)for(let i=0;i<5;i++){const q=(t*.3+i*.2)%1;g.globalAlpha=1-q;star(46+Math.sin(i*2+t)*30,20-q*90,6,'#ffd95a');g.globalAlpha=1}}
 if(n===1||n===2){g.save();g.translate(0,96);g.scale(e*2.5,e*2.5);box(-37,-62,74,34,6,'#1f7a45');box(-33,-58,66,27,4,'#f2c14b');for(let i=0;i<8;i++)box(-33+i*8.4,-58,3,27,0,'#e0a92f');box(-37,-29,74,27,6,'#2f9d5c');box(-33,-31,66,7,2,'#14532e');box(-37,-29,74,5,2,'#49b877');disc(-10,-15,4,'#fffaf0');disc(10,-15,4,'#fffaf0');disc(-10,-16.4,2.2,INK);disc(10,-16.4,2.2,INK);arc(0,-12,4.4,.2,Math.PI-.2,INK,2);
  if(n===1){box(-28,-39,17,10,4,'#e4513a');box(-26,-43,17,10,4,'#f3efe2');seg(16,-29,27,-46,'#3f9aa5',3)}
  g.save();g.translate(4,-52+(n===2?-10:0));g.rotate(-.06);const k=n===2?1.5:.8;g.scale(k,k);box(-26,-17,52,34,2,'#fff6dc');arc(0,-2,8,0,TAU,'#c58f3c',2);for(const [x,y] of [[-16,-9],[16,-9],[0,11],[-19,3],[19,3]])disc(x,y,2.6,'#e4513a');poly([-3,-5,3,1,1.6,2.4,-4.4,-3.6],'#a82a17');poly([3,-5,-3,1,-1.6,2.4,4.4,-3.6],'#a82a17');g.restore();g.restore()}
 if(n===4){g.save();g.translate(0,-30);g.scale(1.2,1.2);oval(8,-24,150,26,'#fbf1dc');box(-150,-26,300,8,0,'#e4513a');poly([-138,-34,-168,-96,-128,-96,-92,-42],'#e4513a');for(let i=0;i<11;i++)box(-86+i*18,-37,9,8,3,INK);poly([-10,-18,60,-18,8,22,-30,22],'#d9ccae');disc(150,-24,4,'#e4513a');disc(-30,26,7,INK);disc(80,16,6,INK);box(100,-38,12,22,2,'#5a3a20');g.restore();const L=['pim','val','lul','bar','mop','nan','zip','hed'];L.forEach((k,i)=>{g.save();g.translate(-168+i*48,92+(i%2)*12);g.scale(1.05,1.05);person(FOLK[k],{t:t+i,step:0,v:0,f:-1.2+i*.3+2.6,wave:1,mood:'glee',front:1});g.restore()});['jane','tess','hattie','kevin','box','fern'].forEach((k,i)=>{g.save();g.translate(-150+i*60,138);g.scale(1.05,1.05);caseArt(k,0,{t:t+i,mood:'happy',run:Math.sin(t*2+i)>.2});g.restore()})}
 g.setTransform(1,0,0,1,0,0)};
/* ---------- saving: one key */
const KEY='lost-and-legged-save';let begun=0,last=0,acc=0,raf=0,stopped=false,saveT=0,slow=0,froze=0;
const load=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.v===1){muted=o.mute===true;return mend(o.game)}}catch{}return null};
function save(){try{if(!S)return;store(S);localStorage.setItem(KEY,JSON.stringify({v:1,mute:muted,game:S.m}))}catch{}}
/* ---------- the touch: tap where to go, tap again to hurry. Nothing is ever dragged: a finger that slides is leaving the game, and what its touch began is taken back */
let tch=null,mark0=null;const keys=new Set;const letUp=()=>{if(tch)clearTimeout(tch.h);tch=null};
const doAct=()=>{if(over)return;if(!S.w.p.hold&&!S.w.fin&&inMine(S)&&!shutReady(S)){play('no');return}act(S)};
/* what cannot be taken back (a dash, the shutter, a tool) waits until the finger lifts, or has rested a quarter of a second. A mouse does not swipe, so it acts at once */
const fire=()=>{const f=tch&&tch.f;if(!f)return;tch.f=null;clearTimeout(tch.h);if(!over&&!stopped)f()};
const undo=()=>{if(!tch)return;clearTimeout(tch.h);if(!tch.did){S.w.aim=tch.was;mark0=null}tch=null};
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault();wake();if(over||e.button>0)return;touchy=e.pointerType!=='mouse';begun=1;keys.clear();
 const X=(e.clientX-W0/2)/sc+W/2,V=e.clientY/sc+camY,w=S.w,was=w.aim;let did='',f=null;const later=touchy?q=>f=q:null;
 /* the arrows at the edge can be tapped too */
 const ar=arrows.find(a=>hyp(a.x-X,a.y-V)<26);if(ar&&sameAim(was,ar.a)){w.tap=1;did=S.w.p.dcd<=0?'dash':'';if(later)f=()=>dash(S);else dash(S)}else if(ar){w.tap=1;w.aim=ar.a;w.aimT=0;w.near=1e9;w.stick=0}else did=tapAt(S,X,V,later);
 tch={id:e.pointerId,t:performance.now(),x:e.clientX,y:e.clientY,was,did,f};if(f)tch.h=setTimeout(fire,250);if(w.aim&&!did){mark0={t:0,a:w.aim};play('tap')}});
cv.addEventListener('pointermove',e=>{if(tch&&e.pointerId===tch.id&&performance.now()-tch.t<250&&hyp(e.clientX-tch.x,e.clientY-tch.y)>14)undo()/* a thumb that has rested and drifts is still a tap, also when the browser takes it for a scroll. If it does leave the game, the run simply goes on when they are back */});
cv.addEventListener('pointerup',e=>{if(tch&&e.pointerId===tch.id){fire();tch=null}});cv.addEventListener('pointercancel',e=>{if(tch&&e.pointerId===tch.id){if(performance.now()-tch.t<250)undo();else letUp()}});cv.addEventListener('contextmenu',e=>e.preventDefault());
const DIR={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]},kn=e=>e.key.length===1?e.key.toLowerCase():e.key;
const onKey=e=>{const k=kn(e);if(stopped||e.ctrlKey||e.metaKey||e.altKey)return;touchy=false;if(over){if(k==='Escape'&&over==='book')hide();return}if(DIR[k]){keys.add(k);touchy=false;begun=1;wake();e.preventDefault()}else if(k===' '){e.preventDefault();if(!e.repeat){wake();begun=1;doAct()}}else if(k==='e'||k==='Shift'){if(!e.repeat)tool()}else if(k==='b'||k==='Escape')openBook();else if(k==='m')sound()},offKey=e=>keys.delete(kn(e));
addEventListener('keydown',onKey);addEventListener('keyup',offKey);addEventListener('blur',()=>{keys.clear();letUp()});
const tool=()=>{if(!over&&S.m.tool)if(!useTool(S))play('no')};
const press=(b,f)=>{b.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()});b.addEventListener('pointerdown',e=>{if(e.button>0||over)return;wake();begun=1;if(e.pointerType==='mouse'){e.preventDefault();f();return}undo();tch={id:e.pointerId,t:performance.now(),x:e.clientX,y:e.clientY,did:'press',f};tch.h=setTimeout(fire,250)});
 const me=e=>tch&&e.pointerId===tch.id;b.addEventListener('pointermove',e=>{if(me(e)&&tch.f&&hyp(e.clientX-tch.x,e.clientY-tch.y)>14)undo()});b.addEventListener('pointerup',e=>{if(me(e)){fire();tch=null}});b.addEventListener('pointercancel',e=>{if(me(e))undo()});b.addEventListener('click',e=>{if(e.detail===0&&!over)f()})};
press($('go'),doAct);press($('tool'),tool);
press($('book'),()=>openBook());press($('board'),()=>openBook(0));
const SPK=k=>`<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 9h5l7-6v20l-7-6H3z" fill="currentColor"/>${k?'<path d="M18 9l6 8M24 9l-6 8" stroke="currentColor" stroke-width="2.6"/>':'<path d="M18 9q3 4 0 8M21 6q6 7 0 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'}</svg>`;
const drawSnd=()=>{const e=$('snd');e.innerHTML=SPK(muted);e.setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');e.setAttribute('aria-pressed',String(!muted))};
const sound=()=>{muted=!muted;if(muted){if(AC)AC.suspend().catch(()=>{})}else wake();drawSnd();save()};on($('snd'),sound);
/* ---------- what the hall tells us, turned into pictures and sound */
const GAL=['Tasty.','Mine now.','Finders keepers.','Very smooth.'];
const events2=()=>{const w=S.w,m=S.m,ev=S.ev;for(let i=0;i<ev.length;i++){const e=ev[i],x=e.x,y=e.y;switch(e.k){
 case'dash':play('dash');puff(x,y,5,'#fff8e6',40,4);break;
 case'claim':play('claim');voice(e.d,'yay');wave(x,y,34,'#7be08a',.4,8);spray(x,y,18,6,['#fff8e6','#7be08a'],80,120);if(e.v)pop('-'+e.v,x,y,{c:'#ffe08a'});break;
 case'turn':{play('turn');play('stick',e.st);const c=w.cs.find(c=>c.x===x&&c.y===y&&c.own===0);if(c){flipC=c;flipT=e.st?1.9:1.15}if(e.st){spray(x,y,20,[0,8,14,26,60][e.st],[STC[e.st],'#fff8e6','#ffd95a'],90+e.st*30,150+e.st*30,e.st>2?'star':'bit');wave(x,y,40+e.st*14,STC[e.st],.6)}if(e.st>=3){shake=Math.max(shake,.4+.2*(e.st-3));banner(STICK[e.st].n,`${C[e.d].n} pays ×${STICK[e.st].x}`,1.9)}if(e.neu){m.n.newtag=1;pop('New!',x,y,{z:62,c:'#7be08a',b:14})}break}
 case'sit':voice(e.d);if(e.neu){m.n.newtag=1;pop('New!',x,y,{z:62,c:'#7be08a',b:14})}break;
 case'cold':play('thaw');once('ice','It thaws on your rug. Then you see who is inside.');break;
 case'home':play('home');break;
 case'stole':{const late=e.rib?'Got it back':'Got away';pop(late+'!',x,y,{c:'#7be08a',b:17,z:58,l:1.2});play('built');spray(x,y,16,14,['#7be08a','#fff8e6','#f2b632'],110,170);board(e.n>1?`${e.n} runs in a row`:'Clean run');break}
 case'cough':{const c=w.cs.find(c=>c.id===e.id);if(c){c.cgh=.22}play('cough');break}
 case'scoop':play('coin');coins(x,y,Math.min(6,1+Math.floor(Math.log2(e.v+1))));pop('+'+short(e.v),x,y,{c:'#ffe08a',b:14,l:.7});hitCash();break;
 case'pay':play('pay');fx.length<LOT&&fx.push({k:'coin',x:w.p.x,y:w.p.y,z:28,vx:(x-w.p.x)*3,vy:(y-w.p.y)*3,vz:60,t:0,l:.32,g:1,r:4,a:Math.random()*6,w:18});break;
 case'built':{play('built');shake=.25;wave(x,y,54,'#ffd95a',.6);spray(x,y,16,20,['#ffd95a','#fff8e6','#e4513a'],120,200);pop({room:'One more spot!',shut:'Longer shutter!',shoe:'Faster!',shine:'Shinier brass!'}[e.k2],x,y,{b:17,l:1.3});break}
 case'swap':pop('+'+short(e.v),x,y,{c:'#ffe08a'});voice(e.d,'no');once('swap','Rug full: the lowest payer makes room and pays back half.');break;
 case'lift':play('lift');voice(e.d,'no');wave(x,y,26,'#fff8e6',.3);break;
 case'howl':voice(e.d,'scream');for(let i=0;i<3;i++)fx.push({k:'ring',x,y,z:40,vx:0,vy:0,vz:0,t:-i*.14,l:.6,r:e.home?70:170,c:'#ffd23f'});shake=.3;pop('AAAAA!',x,y,{b:22,c:'#ffe08a',z:80});break;
 case'hey':if(e.d<1)play('hey');pop('Hey!',x,y,{c:'#ffd2c4',z:66,b:16});break;
 case'wake':play('wake');pop('Huh?!',x,y,{c:'#ffd2c4',z:66});once('wake','Shh. You tiptoe by yourself. A dash wakes them.');break;
 case'tagged':play('ouch');shake=.5;froze=.05;spray(x,y,20,8,['#fff8e6','#ffd95a'],110,140,'star');pop(WHO[e.k2].line,clamp(x,90,W-90),y-30,{b:13.5,l:1.7,z:60});break;
 case'drop':voice(e.d);puff(x,y,4);break;
 case'bump':play('bump');shake=.45;froze=.06;spray(x,y,22,e.mine?16:9,['#ffd95a','#fff8e6'],140,170,'star');pop(e.mine?'Got you!':'Bonk!',x,y,{b:19,z:62});if(!e.mine)0;break;
 case'fine':coins(x,y,6);play('coin');pop('+'+short(e.v),x,y-8,{c:'#ffe08a',b:16,z:30});hitCash();break;
 case'slam':play('slam');w.bays[0].jolt=1;shake=.35;for(let q=-3;q<4;q++)puff(210+q*18,752-84+Math.abs(q)*4,1,'#fff8e6',30,2);break;
 case'theirs':play('rise');break;
 case'bonk':play('bonk');shake=.4;spray(x,y,28,8,['#ffd95a'],100,130,'star');if(e.own===0){pop('BONK',x,y,{b:26,c:'#ffe58f',z:66,l:1.2});board('Right on the nose')}break;
 case'caught':play('bonk');banner('Caught one!',`${WHO[e.k2].n} is stuck with you for a moment. Pays a fine.`,1.8);break;
 case'raid':play('raid');board(`${WHO[e.k2].n.split(' ').pop()} is coming!`);break;
 case'wave':once('twins','One twin waves. Watch the other one.');break;
 case'taken':if(e.own===0){play('taken');shake=.35;board('Stop that porter!');pop('Hey! Mine!',x,y,{b:16,c:'#ffd2c4',z:70});}break;
 case'lost':once('lost','It sits in their bay with your red bow on. Go and get it back.');board('One got away');break;
 case'backhome':voice(e.d,'yay');pop('Home!',x,y,{c:'#7be08a'});break;
 case'wriggle':voice(e.d,'yay');pop('Wriggled free!',x,y,{c:'#7be08a',b:14});break;
 case'trip':play('slip');pop('Door mat!',x,y,{});break;
 case'giveup':pop('Bah.',x,y,{c:'#d8d2c0',b:13.5});break;
 case'slip':play('slip');puff(x,y,6,'#cdeefa',70,4);pop('Whoops!',x,y,{c:'#cdeefa',b:16});break;
 case'fooled':play('charm');pop('…paper?',x,y,{b:15,z:66});break;
 case'shield':play('bonk');pop('Boing!',x,y,{b:18});break;
 case'seen':play('ouch');pop('Papers, please.',clamp(x,80,W-80),y,{b:15,l:1.5,z:66});break;
 case'job':{play('job');if(e.i===5&&m.hall<5)tease={t:-2.6};if(m.hall===0&&e.i===3)once('story','You came for one suitcase of your own. Green, mended corner. It will be along.',6);banner(e.txt.replace(/^./,q=>q)+' ✓',(e.v?'+'+short(e.v)+' brass':'')+(e.tool?` and a new tool: ${TOOLS[e.tool].n}`:''),2.2);spray(w.p.x,w.p.y,40,22,['#ffd95a','#e4513a','#7be08a','#fff8e6'],150,230);hitCash();if(e.tool)hintQ.push([`${TOOLS[e.tool].n}: ${TOOLS[e.tool].q} ${touchy?'Tap the round picture.':'Press E.'}`,6]);save();break}
 case'set':play('set');banner(FAM[e.f].n+', together',FAM[e.f].n==='Plain Folk'?'They pay 30% more, everyone else 15%.':'The whole family pays 30% more.',2.2);for(const c of w.cs)if(c.own===0&&c.at==='sit'&&C[c.d].fam===e.f){c.hop=1;wave(c.x,c.y,34,'#ffd95a',.7);voice(c.d,'yay')}break;
 case'legend':play('legend');shake=.8;banner(C[e.d].n,'A Legend sits on your rug.',2.8);spray(x,y,20,70,['#ffd95a','#fff8e6','#e4513a','#58e0c0'],220,300,'star');for(let q=0;q<4;q++)fx.push({k:'ring',x,y,z:0,vx:0,vy:0,vz:0,t:-q*.12,l:.9,r:140,c:'#ffd95a'});break;
 case'thaw':play('thaw');voice(e.d,'yay');spray(x,y,18,18,['#a9dcea','#e2f7fa','#fff'],130,190);pop(C[e.d].n+(e.st?', '+STICK[e.st].n:''),clamp(x,80,W-80),y,{b:15,l:1.6,c:'#e2f7fa',z:56});if(e.st)play('stick',e.st);m.n.newtag=1;break;
 case'charm':play('charm');pop('♥',e.x1,e.y1,{c:'#ff9dbb',b:22});pop('Coming!',x,y,{c:'#ffd2e0'});break;
 case'charmtip':play('charm');pop('♥',e.x1,e.y1,{c:'#ff9dbb',b:22});pop('+'+short(e.v),e.x1,e.y1,{c:'#ffe08a',z:64});hitCash();once('tip','No room, so your Charmer took a tip instead.');break;
 case'rclaim':voice(e.d,'no');break;
 case'event':bong2();banner(EV[e.k2][0],EV[e.k2][1],2.4);if(e.k2==='dark')play('dark');break;
 case'evend':if(e.k2==='dark')play('claim');break;
 case'weather':bong2();banner({nap:'Quiet hour',wet:'Wet floors',ice:'Cold snap',walk:'Walkways on'}[e.k2],'The Head Porter changes the weather.',2.2);break;
 case'stray':play('coin');coins(x,y,4);pop('+'+short(e.v),x,y,{c:'#ffe08a'});puff(x,y,4);hitCash();break;
 case'guest':bong2();board('Visitor for you');break;case'ask':askGuest(e.i);break;
 case'thanks':play('thanks');banner('Thank you!',`${OWNERS[e.i][1]} and ${C[OWNERS[e.i][0]].n} go home. +${short(e.v)} brass`,2.8);spray(x,y,30,30,['#ff9dbb','#ffd95a','#fff8e6'],130,220);hitCash();break;
 case'tool':if(e.k2==='whistle'){play('whistle');for(let q=0;q<3;q++)fx.push({k:'ring',x,y,z:30,vx:0,vy:0,vz:0,t:-q*.09,l:.5,r:175,c:'#fff8e6'})}else{play('claim');wave(x,y,40,'#fff8e6',.4)}break;
 case'nope':pop('Nobody I can pay for.',clamp(w.p.x,90,W-90),w.p.y,{b:13.5});break;
 case'ticket':play('built');save();boarding();break;
 case'hall':break;
 case'final':bong2();banner(['','There it is.','“Rules are rules.”','All together now'][e.n],['','Your own case, on the ring. Get it to the gate.','The Head Porter took your case. Lights out. Bring it home.','The porters are on your side now. So is all your luggage.'][e.n],3.4);if(e.n===2)play('dark');save();break;
 case'gate1':play('slam');shake=.8;break;case'safe2':play('set');shake=.4;spray(x,y,20,30,['#7be08a','#ffd95a','#fff8e6'],160,220);break;
 case'parade':play('legend');banner('Go, go, go!','',1.6);break;
 case'ally':play('bonk');pop(['Let them go, Grandlay!','Sorry! Sorry!','Not today, boss.','Run, darling!'][i%4],clamp(x,100,W-100),y,{b:15,l:1.6,z:70});break;
 case'ending':save();letUp();fx=[];tease=null;play('legend');ending(0);break}}ev.length=0};
let hitT=0;const hitCash=()=>{if(hitT>0)return;hitT=.12;const e=$('cash');e.classList.remove('hit');e.offsetWidth;e.classList.add('hit')};
/* ---------- the loop */
let slowN=0,frameN=0,stepS=0;
const tick=dt=>{const w=S.w;let [ix,iy]=keys.size?[0,0]:steer(S,dt);if(keys.size){w.aim=null;w.tap=0;w.tip=0;for(const k of keys){ix+=DIR[k][0];iy+=DIR[k][1]}const l=hyp(ix,iy)||1;ix/=l;iy/=l}
 if(froze>0){froze-=dt;return}step(S,ix,iy/((ix||iy)?1:1),dt);events2()};
const frame=now=>{raf=requestAnimationFrame(frame);if(stopped)return;const d=last?Math.min(.1,(now-last)/1000):0;last=now;TT+=d;if(d>0&&!over){frameN++;if(d>.024)slowN++;if(frameN>150){if(slowN>95&&cap>1){cap=Math.max(1,cap-.4);size()}frameN=slowN=0}}
 if(over==='end'){endDraw(d);return}
 if(!over){acc+=d;let n=0;while(acc>=1/60&&n++<7&&!over){acc-=1/60;tick(1/60)}if(acc>.1)acc=0;const w=S.w;for(const c of w.cs){if(c.cgh>0)c.cgh-=d;c.pp=Math.max(0,(c.pp||0)-d*4)}for(const b of w.bays)if(b.jolt>0)b.jolt-=d*3;
  if(over==='end')return;stepS+=w.p.v*d;if(stepS>34){stepS=0;if(w.p.v>40){play('step');if(w.p.v>120&&!redu)puff(w.p.x,w.p.y,1,'#fff8e688',14,2)}}
  const heat=w.p.hold&&w.p.hold.own!==0||w.rs.some(r=>r.hold&&r.hold.own===0||r.st==='chase');if(begun)music(S.m.hall,heat);if(begun){saveT+=d;if(saveT>4){saveT=0;save()}}
  if(tease){const a=tease.t<0;tease.t+=d;if(a&&tease.t>=0){voice('mine','yay');banner('That one is yours!','Green, mended corner. And quick.',2.6)}if(tease.t>4.6){tease=null;play('charm')}else if(tease.t<0)0}
  stepFx(d);if(banT<=0)teach(d);if(banT>0&&(banT-=d)<=0)$('ban').hidden=true;$('hint').style.visibility=banT>0?'hidden':'';if(alertT>0)alertT-=d;if(hitT>0)hitT-=d}
 if(over&&over!=='book'&&over!=='ask'){}else camY+=(camAim()-camY)*Math.min(1,d*6);
 if(!over)draw2();tagShow(d);hud();boardText();flapStep(d)};
function pause(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);letUp();keys.clear();save();awake=false;if(AC)AC.suspend().catch(()=>{})}
function resume(){if(!stopped)return;stopped=false;last=0;awake=true;raf=requestAnimationFrame(frame);if(AC&&!muted)AC.resume().catch(()=>{})}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',()=>save());addEventListener('resize',()=>{size();if(over)draw2()});
const rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;if(rm){redu=rm.matches;rm.addEventListener&&rm.addEventListener('change',()=>{redu=rm.matches})}
/* ---------- begin where it stopped */
{const m=load();if(m){let ok;try{ok=start(m)}catch{}S=ok||start(fresh((Math.random()*2e9)|0),{first:true})}else S=start(fresh((Math.random()*2e9)|0),{first:true});if(S.m.n.claim)begun=0;drawSnd();size();draw2();
 if(S.m.pend===1)ending(0);else if(S.m.pend===2){if(!S.m.offer||!S.m.offer.length)S.m.offer=offer(S);boarding()}raf=requestAnimationFrame(frame)}

/* own.js */
// Lost and Legged: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 mute:sound,
 muted:()=>muted,
 still:()=>true, // the game is played with taps only, so a flick anywhere changes games at any moment
 rest:()=>over&&over!=='end'?48:0,
 tell:()=>`In ${HALL[S.m.hall].n}, hall ${S.m.hall+1} of 6${S.m.lap?`, round trip ${S.m.lap+1}`:''}. ${Object.keys(S.m.led).length} of 42 kinds of case found.`
});

})();
