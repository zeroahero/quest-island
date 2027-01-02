/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{
/* SIM: the rules. No page, no clock, no luck but its own. Runs alone in Node. Heights are in units, 36 to a metre. */
const U=36,WX=400,G=138,TOP=999;
/* the tuning in one place: a push from a hoop, a balloon; how fast a flea tires; how thin the air gets with every sky */
const K0={hoop:52,clean:16,bal:29,tire:8.5,tireMax:220,thin:.03,helps:1,quiet:.9};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* nine skies. top is in metres */
const SKIES=[
 {id:'pier',name:'The Pier',top:60},{id:'wash',name:'Washing Lines',top:140},{id:'gull',name:'Gull Country',top:240},
 {id:'cloud',name:'The Cloud Works',top:350},{id:'thunder',name:'Thunder Parlor',top:460},{id:'clock',name:'Clock Heights',top:580},
 {id:'night',name:'The Dark Bit',top:700},{id:'paper',name:'The Painted Sky',top:840},{id:'quiet',name:'The Quiet',top:TOP}];
const skyAt=h=>{let i=0;while(i<8&&h>=SKIES[i].top)i++;return i},floorOf=i=>i?SKIES[i-1].top:0;
/* what sits in the way at the top of each sky */
const GATES=[
 {id:'balloon',name:'The Fat Balloon',hp:3,out:'It was full of hot air.'},
 {id:'johns',name:"Nobody's Long Johns",hp:5,out:'Still nobody owns up to them.'},
 {id:'admiral',name:'The Admiral',hp:7,out:'He says he was leaving anyway.'},
 {id:'lump',name:"The Cloud That Won't Move",hp:8,out:'It moved. A little. Enough.'},
 {id:'organ',name:'Old Thunderpipes',hp:9,out:'It only wanted somebody to play with.'},
 {id:'noon',name:'Five Minutes To Noon',hp:8,out:'Lunch. Everybody goes home.'},
 {id:'moth',name:'The Moth That Ate The Light',hp:12,out:'It burped up eleven lamps.'},
 {id:'curtain',name:'The Safety Curtain',hp:11,out:'Behind it there is no scenery at all.'}];
/* six kinds of act. Each seat in the ring helps the flight in its own way */
const ACTS={strong:{n:'Strength',e:'harder hits'},balance:{n:'Balance',e:'a wider star'},music:{n:'Music',e:'stronger hoops'},daring:{n:'Daring',e:'a bigger cape'},clown:{n:'Clowning',e:'more tickets'},magic:{n:'Magic',e:'more gold finds'}};
const TRAITS={plain:'Good at everything, a bit.',flap:'Can flap one more time.',magnet:'Tickets fly to them.',lucky:'Finds more matchboxes.',glue:'One missed hoop is forgiven.',spark:'Lightning pushes them up.',glow:'Lights up the dark.',kite:'Hangs on to kites for longer.',spring:'Washing lines throw them higher.',pop:'Balloons push twice as hard.',hang:'Floats at the top for longer.',gull:'Gulls give them a push.',cog:'Pendulums and cogs push them up.',twice:'Tickets count double.',lean:'Hoops lean toward them.',ram:'Runs straight through things.',puff:'Rising air lifts them more.',star:'The first perfect flap gives one back.'};
/* id, name, act, weight (0 light, 1 middle, 2 heavy), trait, rare (0,1,2), sky, [body, shape, hat, prop, face], line */
const F=(id,name,act,w,t,r,sky,look,say)=>({id,name,act,w,t,r,sky,look,say});
const FLEAS=[
 F('mister','Mr. Flea','daring',1,'plain',1,-1,['tan',1,'none','none','tash'],'Has never once been asked if he wants to.'),
 F('bertha','Big Bertha Crumb','strong',2,'ram',0,0,['red',2,'bow','barbell','lash'],'Lifts forty times her weight. Weighs nothing.'),
 F('twig','Twig','balance',0,'lean',0,0,['sand',0,'bowler','plates','dots'],'Thin enough to post.'),
 F('oompa','Colonel Parp','music',2,'pop',0,0,['teal',2,'helmet','tuba','tash'],'Knows one note. Loves it.'),
 F('bobbin','Bobbin','clown',1,'twice',0,0,['pink',1,'party','pie','nose'],'Has slipped on every kind of fruit.'),
 F('presto','Presto Pete','magic',1,'magnet',1,0,['ink',0,'top','cards','mono'],'Is this your card? It is his card.'),
 F('goldie','Goldie Leap','daring',0,'flap',2,0,['cream',0,'feather','hoop','lash'],'Jumped first. Asked about the net later.'),
 F('peg','Peg','balance',0,'spring',0,1,['sand',0,'peg','ladder','dots'],'Hung about on a line for years.'),
 F('soapy','Soapy Joan','clown',1,'pop',0,1,['blue',1,'cap','bubbles','wide'],'Squeaks when she is clean.'),
 F('sock','The Left Sock','magic',1,'lucky',1,1,['red',2,'sock','wand','sleepy'],'Nobody asks about the right one.'),
 F('starch','Mr. Starch','strong',2,'ram',0,1,['cream',1,'bowler','weights','mono'],'Has not bent since Tuesday week.'),
 F('jingle','Jingle','music',0,'magnet',0,1,['pink',0,'party','bells','lash'],'You always hear her before you find her.'),
 F('ladyb','Lady Bloomers','daring',1,'spring',2,1,['teal',1,'crown','parasol','lash'],'They are a parachute, thank you.'),
 F('salty','Salty Nan','strong',2,'gull',0,2,['blue',2,'sailor','anchor','brow'],'Arm-wrestled a gull. The gull says otherwise.'),
 F('beaky','Beaky','clown',1,'gull',0,2,['cream',0,'beak','horn','wide'],'Doing an impression. The gulls are not amused.'),
 F('string','Miss String','balance',0,'kite',0,2,['pink',0,'bow','kite','dots'],'Never lets go of anything.'),
 F('whistler','Old Whistle','music',1,'lean',0,2,['tan',1,'cap','flute','brow'],'Whistles in his sleep. In parts.'),
 F('chip','Chip Thief','magic',0,'twice',1,2,['ink',0,'mask','chip','mask'],'Your chip. It was here. Now watch.'),
 F('ace','Captain Swoop','daring',1,'kite',2,2,['red',1,'goggles','flag','tash'],'Lands on his feet. All six.'),
 F('fluff','Fluff','balance',0,'puff',0,3,['cream',2,'none','cloudy','sleepy'],'Mostly fluff. Some flea.'),
 F('foreman','Foreman Mist','strong',2,'ram',0,3,['blue',2,'helmet','wrench','brow'],'Built that cloud. Built that one too.'),
 F('kettle','Aunt Kettle','music',1,'puff',0,3,['red',2,'cook','kettle','lash'],'Comes to the boil at the high notes.'),
 F('drip','Drip','clown',0,'glue',1,3,['blue',0,'pan','bucket','wide'],'It was not him. It was him.'),
 F('nimbus','Madam Nimbus','magic',1,'hang',2,3,['pink',1,'wizard','ball','lash'],'Sees your future. It is up.'),
 F('fuse','Little Fuse','daring',0,'spark',0,4,['red',0,'spike','rocketless','wide'],'Short.'),
 F('rumble','Rumble','music',2,'spark',0,4,['ink',2,'none','drum','brow'],'Practices at night. Everybody knows.'),
 F('mags','Magnet Mags','strong',1,'magnet',0,4,['teal',1,'cap','magnet','lash'],'Spoons follow her home.'),
 F('volt','Doctor Fizz','magic',1,'spark',1,4,['cream',0,'frizz','jar','mono'],'Has been struck nine times. Is counting.'),
 F('storm','Gale Warning','daring',1,'flap',2,4,['blue',1,'bandana','torch','lash'],'The forecast is her.'),
 F('tick','Tick','balance',0,'cog',0,5,['tan',0,'bowler','pendulum','dots'],'Works well with Tock. Not on speaking terms.'),
 F('tock','Tock','balance',0,'cog',0,5,['teal',0,'bowler','pendulum','mono'],'Works well with Tick. Has said so in writing.'),
 F('cuckoo','Cuckoo Lou','clown',1,'hang',0,5,['pink',1,'beak','horn','wide'],'Bursts out of doors. Any doors.'),
 F('winder','Old Winder','strong',2,'cog',1,5,['ink',2,'top','key','tash'],'Wound the moon once. It ran for a week.'),
 F('elevenses','Miss Elevenses','magic',1,'star',2,5,['red',1,'cook','teacup','lash'],'Always eleven. Always cake.'),
 F('wick','Wick','balance',0,'glow',0,6,['cream',0,'candle','ladder','sleepy'],'Burns at one end only. Sensible.'),
 F('mothball','Mothball','clown',2,'ram',0,6,['sand',2,'nightcap','pie','sleepy'],'Smells of wardrobes. Is proud of it.'),
 F('owlish','Professor Hush','music',1,'glow',0,6,['ink',1,'none','violin','mono'],'Plays very quietly. Perhaps not at all.'),
 F('lucy','Lucy Lantern','daring',0,'glow',1,6,['teal',0,'flower','lantern','lash'],'Left a light on. In every room she ever saw.'),
 F('midnight','Midnight Mo','magic',1,'lean',2,6,['blue',1,'top','wand','mask'],'You did not see him. Correct.'),
 F('brush','Brush','clown',1,'pop',0,7,['red',0,'beret','brush','tash'],'Painted himself into a corner. Then a door.'),
 F('hammer','Tacks','strong',2,'ram',0,7,['tan',2,'cap','hammer','brow'],'If it moves, it needs a nail.'),
 F('prompt','The Prompter','music',0,'glue',0,7,['cream',0,'none','book','mono'],'Knows your lines better than you do.'),
 F('understudy','The Understudy','magic',1,'plain',1,7,['sand',1,'none','none','tash'],'Is ready. Has been ready for years.'),
 F('diva','La Splendida','music',2,'star',2,7,['pink',2,'crown','fan','lash'],'The high note is not over yet.'),
 F('hum','Hum','music',0,'lean',0,8,['blue',0,'none','fork','sleepy'],'You were humming it too.'),
 F('pebble','Pebble','balance',2,'hang',0,8,['cream',2,'none','stones','dots'],'Sits very still. Wins prizes for it.'),
 F('nobody','Nobody','magic',0,'lucky',1,8,['ink',0,'bowler','umbrella','none'],'He owns the long johns.'),
 F('echo','Echo','clown',1,'twice',0,8,['pink',1,'party','horn','wide'],'Echo. Echo.'),
 F('comet','Dora Dazzle','daring',0,'star',2,8,['red',0,'star','sparkler','lash'],'Went past once. Waved.'),
 F('jo','Josephine','daring',0,'star',2,9,['cream',0,'jo','plank','jo'],'Home.')];
const FL={};for(const f of FLEAS)FL[f.id]=f;
/* tricks: kinds that suit each other. need = how many of each kind sit in the ring */
const TRICKS=[
 {id:'duel',name:'The Pie Duel',need:{clown:2},pay:6,e:'tix',v:.2,t:'More tickets in the air'},
 {id:'oompah',name:'The Oompah Lift',need:{strong:1,music:1},pay:6,e:'hoop',v:.08,t:'Stronger hoops'},
 {id:'cannon',name:'The Cannonball Hug',need:{strong:1,daring:1},pay:8,e:'pow',v:.05,t:'Harder hits'},
 {id:'trousers',name:'The Vanishing Trousers',need:{magic:1,clown:1},pay:8,e:'gold',v:.03,t:'More gold finds'},
 {id:'wire',name:'The Wire Waltz',need:{balance:2,music:1},pay:12,e:'zone',v:.3,t:'A much wider star'},
 {id:'pyramid',name:'The Leaning Pyramid',need:{strong:2,balance:1},pay:14,e:'pow',v:.08,t:'Much harder hits'},
 {id:'tuba',name:'The Floating Tuba',need:{magic:1,music:2},pay:14,e:'hang',v:.25,t:'More time at the top'},
 {id:'swan',name:'The Swan Dive Into A Thimble',need:{balance:1,daring:2},pay:16,e:'flap',v:1,t:'One more flap'},
 {id:'thirds',name:'Sawn In Thirds',need:{magic:2,daring:1},pay:16,e:'cape',v:.15,t:'A bigger cape'},
 {id:'chaos',name:'Too Many Clowns',need:{clown:3},pay:20,e:'tix',v:.4,t:'Tickets everywhere'},
 {id:'choir',name:'The Itchy Choir',need:{music:3},pay:20,e:'hoop',v:.12,t:'Much stronger hoops'},
 {id:'parade',name:'The Grand Parade',need:{strong:1,balance:1,music:1,daring:1,clown:1,magic:1},pay:40,e:'all',v:.06,t:'Everything a bit better'}];
/* things from the workshop. Each changes how it feels, not only how much */
const GEAR=[
 {id:'m0',s:'mallet',name:'Cork On A Stick',p:0,sky:0,t:'An honest thump.'},
 {id:'m1',s:'mallet',name:'The Big Softie',p:40,sky:0,t:'The star is twice as wide. Hits a bit softer.'},
 {id:'m2',s:'mallet',name:'Lead Lady',p:140,sky:2,t:'Hits much harder. The light runs faster.'},
 {id:'m3',s:'mallet',name:'The Two-Timer',p:260,sky:4,t:'Two stars on the bulbs. Hit either.'},
 {id:'m4',s:'mallet',name:'Slow Coach',p:380,sky:5,t:'The light walks. A perfect hit rings twice.'},
 {id:'m5',s:'mallet',name:'The Grand Slam',p:750,sky:7,t:'Hits hardest of all. Only the star counts.',gold:1},
 {id:'s0',s:'spring',name:'Bed Spring',p:0,sky:0,t:'Boing.'},
 {id:'s1',s:'spring',name:'Sofa Spring',p:60,sky:1,t:'Starts faster.'},
 {id:'s2',s:'spring',name:'Trampoline',p:150,sky:2,t:'Falling? It throws you up once more.'},
 {id:'s3',s:'spring',name:'Clock Spring',p:290,sky:5,t:'Every fifth hoop lets go with a bang.'},
 {id:'s4',s:'spring',name:'Mouse Trap',p:480,sky:6,t:'Starts very fast. Tires sooner.'},
 {id:'c0',s:'cape',name:'Tea Towel',p:0,sky:0,t:'One flap. Wipes dishes.'},
 {id:'c1',s:'cape',name:'Twin Hankies',p:90,sky:1,t:'Two smaller flaps.'},
 {id:'c2',s:'cape',name:'The Umbrella',p:170,sky:3,t:'Hangs in the air, so the moment is easy.'},
 {id:'c3',s:'cape',name:'Bat Lining',p:240,sky:4,t:'Steers like a thought.'},
 {id:'c4',s:'cape',name:'The Big Top',p:420,sky:6,t:'A huge flap, and everything near comes along.'},
 {id:'c5',s:'cape',name:'Star Curtain',p:800,sky:7,t:'Three flaps. Hoops in a row win them back.',gold:1},
 {id:'n0',s:'net',name:'Handkerchief',p:0,sky:0,t:'Small, clean, mostly.'},
 {id:'n1',s:'net',name:'Bed Sheet',p:50,sky:1,t:'Much wider.'},
 {id:'n2',s:'net',name:'Butterfly Net',p:130,sky:2,t:'Narrow, but tickets count double.'},
 {id:'n3',s:'net',name:'Magnet Net',p:250,sky:4,t:'Falling things lean toward it.'},
 {id:'n4',s:'net',name:'The Hammock',p:450,sky:6,t:'Wide. Everything it catches pays a bit more.'}];
/* what tickets can do for the pier itself. More people come, so the show pays more */
const DECO=[['flags','Flags',70,1,'Flap in time. Nearly.'],['bulbs','Colored Bulbs',130,2,'Two of them work. Then all of them.'],['cart','Sugar Cart',210,2,'One lump feeds the whole crowd.'],['horses','Merry-Go-Round',310,3,'Four horses. One is a dog.'],['wheel','Big Wheel',430,3,'It is a bicycle wheel. That is big.'],['brass','Brass Horn',570,4,'So the town can hear the tuba too.'],['ship','Steamer',730,4,'Brings a boat full of beetles.'],['works','Fireworks',900,5,'For every flight above your best.']].map(([id,name,p,v,t])=>({id,name,p,v,t}));
const GE={};for(const g of GEAR)GE[g.id]=g;
/* the ringmaster's dares. k: what is counted. all: over many flights. else in one flight */
const D=(id,t,k,n,sky,pay,all)=>({id,t,k,n,sky,pay,all});
const DARES=[
 D('d1','Pop 4 balloons in one flight','pop',4,0,12),D('d2','Go through 5 hoops in one flight','hoop',5,0,15),D('d3','Ring a perfect hit','perfect',1,0,15),
 D('d4','Catch 8 things in the net','caught',8,0,15),D('d5','Flap right at the top','flapgood',1,0,15),D('d6','4 hoops in a row','streak',4,0,18),
 D('d7','Bounce on 3 washing lines','line',3,1,22),D('d8','Go through the middle of 3 hoops','clean',3,1,22),D('d9','Pick up 25 tickets in the air','tick',25,1,25),
 D('d10','Fly without a flap, 50 m up','noflap',50,1,25),D('d11','Pop 30 balloons, take your time','pop',30,1,30,1),D('d12','Let a flea of another weight fly','otherw',1,1,20),
 D('d13','Ride a kite to its end','kitefull',1,2,28),D('d14','Bump into 2 gulls. Say sorry','gull',2,2,24),D('d15','7 hoops in a row','streak',7,2,32),
 D('d16','Catch every last thing','catchall',1,2,30),D('d17','Bring home 2 matchboxes','boxes',2,2,30),D('d18','Perfect hits, 5 in all','perfect',5,2,34,1),
 D('d19','Ride rising air for 3 seconds','draft',3,3,34),D('d20','Touch no grey cloud, 60 m up','nocloud',60,3,36),D('d21','Put 2 tricks in the ring','tricks',2,3,34),
 D('d22','50 hoops, take your time','hoop',50,3,40,1),D('d23','Dodge 4 bolts in one flight','dodge',4,4,42),D('d24','Catch lightning in a jar','zapgood',1,4,42),
 D('d25','10 hoops in a row','streak',10,4,46),D('d26','2 perfect flaps in one flight','flapgood',2,4,44),D('d27','Ride 3 cogs','cog',3,5,48),
 D('d28','Fly past 4 pendulums, untouched','pendpast',4,5,50),D('d29','Let a heavy flea fly 80 m up','heavyup',80,5,48),D('d30','Light 6 lamps in one flight','lamp',6,6,55),
 D('d31','Fly 60 m with nothing in the way hit','nobump',60,6,55),D('d32','Middle of 8 hoops in one flight','clean',8,6,60),D('d33','Slip through 4 painted walls','gap',4,7,64),
 D('d34','14 hoops in a row','streak',14,7,70),D('d35','Tear down 6 painted walls','tear',6,7,60,1),D('d36','Sing 5 stars in a row','song',1,8,75),
 D('d37','Put 5 tricks in the ring','tricks',5,8,80),D('d38','25 perfect hits in all','perfect',25,8,90,1),D('d39','Sing 12 songs in all','song',12,8,90,1),D('d40','20 hoops in a row','streak',20,8,120)];
/* carved in the tower, one for each gate. Read from the ground up they run backwards */
const PLANKS=[
 ['Plank 940','I can hear music now. Somebody is playing a tuba badly. Nearly there. J.'],
 ['Plank 860','Used a clothes peg. Nobody will mind. J.'],
 ['Plank 760','A gull asked what I am building. I said: down. J.'],
 ['Plank 650','Fog. I nail by feel. If this one is crooked, sorry. J.'],
 ['Plank 540','Struck again. The nails glow, which helps. J.'],
 ['Plank 420','No idea what day it is. The clocks here do not agree. J.'],
 ['Plank 300','Left a lamp lit at the top so I can find where I began. J.'],
 ['Plank 160','Out of wood. Took some of the sky. It was only painted. J.']];
/* touring, after the ending: other piers, other winds */
const TOURS=[
 {id:'grey',name:'Greywater',t:'A wind that leans to the right.',wind:62},{id:'bubble',name:'Bubbleton',t:'Twice the balloons. Half the hoops.',bal:1},
 {id:'low',name:'Lazy Sands',t:'Everything falls slowly. So does help.',grav:.62,gain:.66},{id:'dark',name:'Lampless Quay',t:'Dark all the way up.',dark:1},
 {id:'fast',name:'Port Hurry',t:'Everything is quicker.',fast:1.22},{id:'odd',name:'Oddhaven',t:'Every sky is in the wrong place.',mix:1}];
/* ---- what is saved ---- */
const fresh=()=>({v:1,tix:0,best:0,open:0,start:0,hp:[],fleas:{mister:1},ring:[],fly:'mister',own:{m0:1,s0:1,c0:1,n0:1},eq:{mallet:'m0',spring:'s0',cape:'c0',net:'n0'},boxes:[],planks:0,gold:0,dull:0,flights:0,opened:0,
 dares:[],did:{},cnt:{},tricks:{},seen:{},read:0,bell:0,fin:0,finSeen:0,deco:{},tour:{},on:'',mute:0,met:{},dn:0,lastw:1});
const seats=m=>Math.min(7,3+(m.open>=1)+(m.open>=3)+(m.open>=5)+(m.open>=7)),owned=m=>FLEAS.filter(f=>m.fleas[f.id]);
const tricksOf=ring=>{const c={};for(const id of ring)c[FL[id].act]=(c[FL[id].act]||0)+1;return TRICKS.filter(t=>Object.keys(t.need).every(k=>(c[k]||0)>=t.need[k]))};
/* everything that changes the flight, in one place */
const mods=m=>{const o={pow:1,zone:1,hoop:1,cape:1,tix:1,gold:0,hang:0,flaps:1,steer:1,run:1,stars:1,tire:1,net:74,netx:1,mag:0,light:1,pull:0,again:0,fifth:0,gain:1,grav:1,only:0,ringtwice:0,win:0,wind:0},q=m.eq,f=FL[m.fly]||FLEAS[0],st=m.fleas[f.id]||1;
 for(const id of m.ring){const s=m.fleas[id]||1,k=.75+.25*s,a=FL[id].act;if(a==='strong')o.pow+=.025*k;if(a==='balance')o.zone+=.14*k;if(a==='music')o.hoop+=.035*k;if(a==='daring')o.cape+=.06*k;if(a==='clown')o.tix+=.12*k;if(a==='magic')o.gold+=.015*k}
 for(const t of tricksOf(m.ring)){if(t.e==='all'){for(const k of['pow','hoop','cape','tix'])o[k]+=t.v}else if(t.e==='flap')o.flaps++;else o[t.e]+=t.v}
 if(q.mallet==='m1'){o.zone*=2;o.pow*=.96}if(q.mallet==='m2'){o.pow*=1.09;o.run=1.35}if(q.mallet==='m3'){o.stars=2;o.pow*=1.05}if(q.mallet==='m4'){o.run=.6;o.ringtwice=1;o.pow*=1.04}if(q.mallet==='m5'){o.pow*=1.2;o.only=1}
 if(q.spring==='s1')o.pow*=1.06;if(q.spring==='s2'){o.again=1;o.pow*=1.04}if(q.spring==='s3'){o.fifth=1;o.pow*=1.06}if(q.spring==='s4'){o.pow*=1.2;o.tire*=1.25}
 if(q.cape==='c1'){o.flaps++;o.cape*=.72}if(q.cape==='c2'){o.hang+=.5;o.cape*=1.08}if(q.cape==='c3'){o.steer=1.6;o.cape*=1.12}if(q.cape==='c4'){o.cape*=1.4;o.pull=1}if(q.cape==='c5'){o.flaps+=2;o.cape*=.92;o.win=1}
 if(q.net==='n1')o.net=112;if(q.net==='n2'){o.net=66;o.netx=2}if(q.net==='n3'){o.net=88;o.pull2=1}if(q.net==='n4'){o.net=128;o.netx=1.4}
 const T=k=>f.t===k?1+.25*(st-1):0;o.T=T;if(T('flap'))o.flaps++;if(T('magnet'))o.mag=70+30*st;if(T('twice'))o.tix*=1.8+.2*st;if(T('hang'))o.hang+=.45*T('hang');if(T('glow'))o.light=1.5+.2*st;
 if(T('plain')){const k=T('plain');o.pow+=.02*k;o.hoop+=.04*k;o.cape+=.05*k;o.tix+=.1*k;o.zone+=.1*k}o.w=f.w;if(f.w===0){o.cape*=1.12;o.steer*=1.12}if(f.w===2){o.hoop*=.9;o.steer*=.9;o.pow*=1.03}
 const tr=TOURS.find(t=>t.id===m.on);if(tr){o.wind=tr.wind||0;o.grav=tr.grav||1;o.gain=tr.gain||1;if(tr.fast){o.run*=1.1;o.fast=tr.fast}}
 return o};
const showPay=m=>{let n=0;for(const id of m.ring)n+=1+FL[id].r+(m.fleas[id]||1);for(const t of tricksOf(m.ring))n+=Math.ceil(t.pay/3);for(const d of DECO)if(m.deco&&m.deco[d.id])n+=d.v;return n};
const build=(s,id)=>{const m=s.m,d=DECO.find(q=>q.id===id);if(m.deco[id]||m.tix<d.p)return false;m.tix-=d.p;m.deco[id]=1;return true};
/* ---- matchboxes. The odds shown to the player come from oddsOf as well ---- */
const GOLDBY=8,NEWBY=3;
const poolOf=(m,sky,r)=>FLEAS.filter(f=>f.sky>=0&&f.sky<=sky&&f.r===r&&f.sky<9);
const oddsOf=m=>{if(m.gold>=GOLDBY-1)return[0,0,1];const g=.08+mods(m).gold;return[1-g-.3,.3,g]},oddsShown=m=>{const g=Math.round(oddsOf(m)[2]*100);return g===100?[0,0,100]:[70-g,30,g]};
const rollBox=(m,box,R)=>{const o=oddsOf(m),u=R(),r=u<o[2]?2:u<o[2]+o[1]?1:0;let p=poolOf(m,box.sky,r);
 const news=FLEAS.filter(f=>f.sky>=0&&f.sky<=box.sky&&!m.fleas[f.id]);if(m.dull>=NEWBY-1&&news.length){const q=news.filter(f=>f.r===r);/* a promised gold stays gold */if(q.length)p=q}
 let sum=0;const w=p.map(f=>{const v=(f.sky===box.sky?5:1)*(m.fleas[f.id]?1:2.5)*(box.met&&box.met[f.t]?3:1);sum+=v;return v});let k=R()*sum,i=0;while(i<p.length-1&&(k-=w[i])>0)i++;return p[i]};
const openBox=s=>{const m=s.m,b=m.boxes.shift();if(!b)return null;const f=rollBox(m,b,s.R),had=m.fleas[f.id]||0;let extra=0;m.opened++;m.gold=f.r===2?0:m.gold+1;m.dull=had?m.dull+1:0;
 if(had>=3){extra=[12,20,40][f.r]+m.open*3;m.tix+=extra}else m.fleas[f.id]=had+1;
 let seated=0;if(!had&&m.ring.length<seats(m)){m.ring.push(f.id);seated=1}noteTricks(s);s.M=mods(m);const g={id:f.id,had,extra,seated,stars:m.fleas[f.id]};s.ev.push({k:'opened',g});return g};
const noteTricks=s=>{for(const t of tricksOf(s.m.ring))if(!s.m.tricks[t.id]){s.m.tricks[t.id]=1;s.m.tix+=t.pay;s.ev.push({k:'trick',t})}};
const seat=(s,id)=>{const m=s.m,i=m.ring.indexOf(id);if(i>=0)m.ring.splice(i,1);else if(m.ring.length<seats(m))m.ring.push(id);else return false;noteTricks(s);s.M=mods(m);return true};
const buy=(s,id)=>{const m=s.m,g=GE[id];if(m.own[id]){m.eq[g.s]=id;s.M=mods(m);return true}if(m.tix<g.p||g.sky>m.open)return false;m.tix-=g.p;m.own[id]=1;m.eq[g.s]=id;s.M=mods(m);return true};
/* ---- dares: three at a time ---- */
const deal=m=>{while(m.dares.length<3){const d=DARES.find(d=>!m.did[d.id]&&!m.dares.includes(d.id)&&d.sky<=m.open);if(!d)break;m.dares.push(d.id)}};
const skipDare=(m,id)=>{const i=m.dares.indexOf(id),from=DARES.findIndex(d=>d.id===id),d=[...DARES.slice(from+1),...DARES.slice(0,from)].find(d=>!m.did[d.id]&&!m.dares.includes(d.id)&&d.sky<=m.open);if(i<0||!d)return false;m.dares[i]=d.id;return true};
const dareNow=(s,d)=>d.all?(s.m.cnt[d.k]||0)+(s.fl&&s.fl.n[d.k]||0):d.k==='tricks'?tricksOf(s.m.ring).length:s.fl?s.fl.n[d.k]||0:0;
/* ---- a game in memory ---- */
const newGame=(m,seed)=>{const s={m,R:rng(seed),ev:[],t:0,ph:'pad',x:200,tx:200,y:0,v:0,vx:0,ob:[],lt:0,fl:null};deal(m);s.M=mods(m);return s};
const lightAt=s=>Math.sin(s.lt*2.35*s.M.run);
const starsAt=s=>s.M.stars===2?[-.5,.5]:[0];
const zoneOf=s=>Math.min(.42,.1*s.M.zone);
const judge=s=>{const p=lightAt(s),d=Math.min(...starsAt(s).map(c=>Math.abs(p-c))),z=zoneOf(s);if(d<=z)return{q:1,perfect:1,p};let q=clamp(1-(d-z)/(1.05-z*.5),.1,.97);if(s.M.only)q*=.72;return{q,perfect:0,p}};
/* every flight in a new sky adds a plank to the tube, so the next one starts a little higher */
const PLANK=3.5,startOf=(m,i)=>floorOf(i)+(i===m.open&&i<8||i===8&&!m.fin?Math.min((SKIES[i].top-floorOf(i))*.75,(m.planks||0)*PLANK):0);
/* the mallet comes down. Nothing is written to the save until the flea is back, so a strike can be taken back */
const strike=(s,j)=>{const m=s.m;j=j||judge(s);if(!m.flights&&j.q<.85)j={...j,q:.85};const M=s.M=mods(m),tour=!!m.on,i=tour?0:clamp(m.start,0,m.open);
 s.fl={n:{},sky:i,from:i,tix:0,box:[],met:{},t:0,streak:0,fifth:0,top:0,flaps:M.flaps,used:0,q:j.q,perfect:j.perfect,glue:M.T('glue')?1:0,again:M.again,jar:0,light:1,song:0,bumped:0,tour,newsky:0,helps:0,gate:0};
 s.v0=(272+206*Math.pow(j.q,1.25)+(j.perfect?48:0))*M.pow;if(M.ringtwice&&j.perfect)s.v0*=1.07;if(j.perfect)count(s,'perfect');if(FL[m.fly].w!==m.lastw)count(s,'otherw');
 s.x=s.tx=200;s.y=26;s.vx=0;s.ob=[];s.gy=0;s.tired=0;s.ride=null;s.fallT=0;s.G=null;s.zap=0;
 s.ev.push({k:'hit',q:j.q,perfect:j.perfect});const y0=startOf(m,i)*U;s.fl.base=y0/U;if(y0>0){s.ph='tube';s.tubeT=0;s.tubeY=y0;s.v=0}else{s.ph='fly';s.v=s.v0}
 s.gy=y0+(y0>0?210:330);gen(s);return j};
const unstrike=s=>{s.ph='pad';s.fl=null;s.ob=[];s.G=null;s.y=0;s.x=s.tx=200};
const count=(s,k,n=1)=>{const f=s.fl;f.n[k]=(f.n[k]||0)+n};
/* ---- what hangs in the sky ---- */
const add=(s,o)=>{s.ob.push(o);return o};
const reach=(s,x,d)=>clamp(x+(s.R()*2-1)*d,62,338);
const P={/* each pattern gets the height it starts at and returns the height it ends at */
 hoops(s,y,n=4){let x=reach(s,200,90),a=s.R()*6;const w=60+s.R()*50;for(let i=0;i<n;i++){const hx=clamp(x+Math.sin(a+i*.9)*w,58,342);add(s,{k:'hoop',x:hx,y,r:41,ph:i});if(i<n-1&&s.R()<.55){add(s,{k:'tic',x:lerp(hx,clamp(x+Math.sin(a+i*.9+.9)*w,58,342),.5),y:y+82})}y+=164}return y},
 bals(s,y){let x=reach(s,200,100);const d=s.R()<.5?-1:1,n=4;for(let i=0;i<n;i++){add(s,{k:'bal',x:clamp(x,50,350),y,c:i%3});x+=d*46;y+=70}return y+40},
 trail(s,y){let x=reach(s,200,110);const a=s.R()*6,w=70;for(let i=0;i<7;i++){add(s,{k:'tic',x:clamp(x+Math.sin(a+i*.55)*w,40,360),y});y+=46}add(s,{k:'hoop',x:clamp(x+Math.sin(a+3.9)*w,58,342),y:y+30,r:41,ph:0});return y+130},
 box(s,y){const x=reach(s,200,120);add(s,{k:'box',x,y:y+30,ph:s.R()*6});return y+130},
 line(s,y){for(let i=0;i<2;i++){const c=s.R()<.5?reach(s,120,50):reach(s,280,50);add(s,{k:'line',x:c,y,hw:62,ph:s.R()*9|0});y+=230}return y},
 gulls(s,y){for(let i=0;i<2;i++){const d=s.R()<.5?-1:1;add(s,{k:'gull',x:200-d*(60+s.R()*120),y,vx:d*(48+s.R()*46),ph:s.R()*6,say:s.R()});if(s.R()<.7)add(s,{k:'hoop',x:reach(s,200,120),y:y+95,r:41,ph:i});y+=190}return y},
 kite(s,y){add(s,{k:'kite',x:reach(s,200,100),y,ph:s.R()*6,t:0});return y+260},
 draft(s,y){const x=reach(s,200,100);add(s,{k:'draft',x,y,y1:y+330,hw:44,ph:s.R()*6});add(s,{k:'tic',x,y:y+120});add(s,{k:'tic',x,y:y+220});return y+400},
 fog(s,y){const c=reach(s,200,120);for(const sd of[-1,1])add(s,{k:'cloud',x:sd<0?(c-62)/2:(c+62+400)/2,y,hw:Math.max(20,sd<0?(c-62)/2:(400-c-62)/2),hh:26});add(s,{k:'bal',x:c,y:y+6,c:1});return y+190},
 bolts(s,y){add(s,{k:'cloudz',y,x:200,y1:y+420,n:2,w:.5});if(s.R()<.55)add(s,{k:'jar',x:reach(s,200,120),y:y+40});add(s,{k:'hoop',x:reach(s,200,110),y:y+170,r:41,ph:0});add(s,{k:'hoop',x:reach(s,200,110),y:y+340,r:41,ph:1});return y+470},
 pend(s,y){for(let i=0;i<2;i++){add(s,{k:'pend',x0:200,x:200,y,amp:128,ph:s.R()*6.3,w:1.7+s.R()*.5});if(i===0)add(s,{k:'hoop',x:reach(s,200,110),y:y+115,r:41,ph:i});y+=230}return y},
 cogs(s,y){const d=s.R()<.5?-1:1;for(let i=0;i<2;i++){add(s,{k:'cog',x:200+d*(i?-1:1)*92,y,r:42,d:d*(i?1:-1)});y+=170}return y+30},
 lamps(s,y){let x=reach(s,200,100);for(let i=0;i<4;i++){x=reach(s,x,95);add(s,{k:'lamp',x,y,on:0});y+=150}return y},
 moths(s,y){for(let i=0;i<2;i++)add(s,{k:'mothy',x:s.R()<.5?50:350,y:y+i*120,ph:s.R()*6});return y+250},
 flats(s,y){for(let i=0;i<2;i++){add(s,{k:'flat',y,c:200,gx:200,gw:58,amp:70+s.R()*40,ph:s.R()*6.3,w:.9+s.R()*.5,art:s.R()*4|0});add(s,{k:'bal',x:reach(s,200,100),y:y+120,c:i});y+=250}return y},
 song(s,y){let x=reach(s,200,90);const id=++s.songs;for(let i=0;i<5;i++){x=reach(s,x,80);add(s,{k:'star',x,y,n:i,id});y+=125}return y+50}};
const MENU=[
 [['hoops',5],['bals',4],['trail',3]],
 [['line',6],['hoops',4],['bals',2],['trail',2]],
 [['gulls',5],['kite',4],['hoops',4],['bals',2],['line',1.5]],
 [['draft',5],['fog',4],['hoops',4],['bals',2],['kite',1],['trail',1]],
 [['bolts',6],['hoops',4],['bals',2],['draft',1.5],['gulls',1]],
 [['pend',5],['cogs',4],['hoops',4],['trail',1.5],['line',1]],
 [['lamps',6],['moths',3],['hoops',4],['bals',1.5],['kite',1]],
 [['flats',6],['hoops',5],['line',1.5],['cogs',1.5],['trail',1]],
 [['song',7],['hoops',3],['draft',1],['trail',1]]];
const gen=s=>{const f=s.fl,m=s.m;s.songs=s.songs||0;for(let guard=0;s.gy<s.y+1300&&guard<40;guard++){const h=s.gy/U,i=skyAt(h),top=SKIES[i].top*U,shut=!f.tour&&i>=m.open&&i<8;
  if(s.gy>top-(shut?330:i===8?90:120)){/* leave room under a gate, and a breath between skies */if(shut){s.gy=top-10;if(!s.G)s.G={i,y:top,t:0,hp:m.hp[i]===undefined?GATES[i].hp:m.hp[i],hurt:0,seen:0};return}if(i===8){s.gy=1e9;return}s.gy=top+60;add(s,{k:'wind2',x:200,y:top,sky:i+1});continue}
  if(s.G&&s.gy>=s.G.y-20)return;
  /* the new thing of a sky comes first, in the middle, the first time */
  if(!f.tour&&!m.seen[i]&&h<floorOf(i)+30&&!f['in'+i]){f['in'+i]=1;if(i===0){for(let q=0;q<3;q++)add(s,{k:'hoop',x:200+[0,34,-30][q],y:s.gy+q*165,r:44,ph:q});add(s,{k:'box',x:200,y:s.gy+3*165,ph:0});s.gy+=640}else s.gy=P[MENU[i][0][0]](s,s.gy)+20;continue}
  let L=MENU[f.tour&&m.on==='odd'?(i*4+3)%9:i];if(f.tour&&m.on==='bubble')L=L.map(([k,w])=>[k,k==='bals'?w*4+5:k==='hoops'?w*.4:w]);
  let sum=0;for(const q of L)if(q[0]!==f.lastp)sum+=q[1];let k=s.R()*sum,p=L[0][0];for(const q of L){if(q[0]===f.lastp)continue;p=q[0];if((k-=q[1])<=0)break}f.lastp=p;
  const from=s.gy;s.gy=P[p](s,s.gy)+24;if(shut&&s.gy>top-330){for(const o of s.ob)if((o.y1||o.y)>top-330)o.dead=1;s.ob=s.ob.filter(o=>!o.dead);s.gy=top-300;continue}f.dist=(f.dist||0)+s.gy-from;if(f.dist>(f.box.length||f.sawbox?1700:760)/(s.M.T('lucky')?1.8:1)&&(f.sawbox||0)<3){f.dist=0;f.sawbox=(f.sawbox||0)+1;s.gy=P.box(s,s.gy)}
 }};
/* where a gate can be hurt right now, and how it moves */
const gateSpots=(G,s)=>{const t=G.t,i=G.i,L=[];if(i===0)L.push({x:200+Math.sin(t*.8)*50,r:74});
 else if(i===1)for(let q=0;q<3;q++)L.push({x:110+q*90,r:36,q,on:G.b?!G.b[q]:1});
 else if(i===2)L.push({x:200+Math.sin(t*1.15)*112,r:46});
 else if(i===3)L.push({x:200+Math.sin(t*.55)*95,r:46,on:Math.sin(t*1.7)>-.35});
 else if(i===4)for(let q=0;q<4;q++)L.push({x:80+q*80,r:34,q,on:(Math.floor(t/1.6)+q*3)%4<2});
 else if(i===5){const a=t*1.25;L.push({x:200+Math.sin(a)*120,r:44,on:1,a})}
 else if(i===6)L.push({x:G.mx===undefined?200:G.mx,r:44});
 else for(let q=0;q<2;q++)L.push({x:200+(q?1:-1)*(70+Math.sin(t*1.1+q)*48),r:36,q});
 return L.filter(p=>p.on===undefined||p.on)};
const slow=(s,o,k,why)=>{const f=s.fl,M=s.M;f.bumped++;count(s,'bump');if(M.T('ram')||M.w===2&&why!=='zap'){f.tix+=1;s.v*=M.T('ram')?1:.86;s.ev.push({k:'smash',x:o.x,y:o.y,why});return false}
 s.v*=s.v>0?k*(M.w===0?.88:1):1;s.vx+=(s.x<o.x?-1:1)*150;if(f.glue){f.glue=0}else f.streak=0;s.ev.push({k:'bump',x:s.x,y:s.y,why,o});return true};
const boost=(s,n)=>{s.v=clamp(Math.max(s.v,-40)+n*s.M.gain*(1-K0.thin*(s.fl.tour?3:skyAt(s.y/U))),-600,980);s.fallT=0;s.fallT=0};
const flap=s=>{const f=s.fl;if(s.ph!=='fly'||!f||f.flaps<=0||s.ride)return false;f.flaps--;f.used++;const M=s.M,good=s.v<78+M.hang*30&&s.v>-150;let n=(good?235:120)*M.cape;boost(s,n);if(good){count(s,'flapgood');if(M.T('star')&&!f.stard){f.stard=1;f.flaps++}}
 if(M.pull)for(const o of s.ob)if(!o.dead&&(o.k==='tic'||o.k==='box'||o.k==='bal')&&Math.abs(o.y-s.y)<330)o.pull=1;s.ev.push({k:'flap',good,x:s.x,y:s.y});return true};
const hoopHit=(s,o,d)=>{const f=s.fl,M=s.M;o.dead=1;o.got=1;f.streak++;count(s,'hoop');f.n.streak=Math.max(f.n.streak||0,f.streak);const clean=d<o.r*.36;if(clean)count(s,'clean');let n=(K0.hoop+(clean?K0.clean:0))*M.hoop;if(M.fifth&&++f.fifth%5===0){n+=130;s.ev.push({k:'bang',x:o.x,y:o.y})}boost(s,n);
 if(M.win&&f.streak%6===0)f.flaps++;f.tix+=(f.streak>=4?2:1)*(clean?1.5:1);s.ev.push({k:'hoop',x:o.x,y:o.y,clean,n:f.streak})};
const tip=s=>{if(s.ph!=='fly')return;s.ph='tip';s.tipT=0;s.ev.push({k:'tip'})};
const fly=(s,dt)=>{const f=s.fl,m=s.m,M=s.M;f.t+=dt;s.tired+=dt*M.tire;const h=s.y/U,i=skyAt(h);if(i>f.sky){f.sky=i}
 /* sideways */
 s.tx=clamp(s.tx,24,376);s.vx+=((s.tx-s.x)*150*M.steer-s.vx*21*Math.sqrt(M.steer))*dt;if(M.wind)s.x+=M.wind*dt*Math.min(1,f.t);s.x=clamp(s.x+s.vx*dt,20,380);
 /* up */
 const quiet=i===8&&!f.tour;let g=(G+Math.min(K0.tireMax,s.tired*K0.tire))*M.grav*(quiet?K0.quiet:1);if(s.v<95&&s.v>-80)g/=1+M.hang+.25;if(s.ride){const k=s.ride;k.t+=dt;s.v=Math.max(s.v-60*dt,355);k.x=clamp(k.x0+Math.sin(k.ph+k.t*2.5)*95,60,340);k.y=s.y+58;const off=Math.abs(s.x-k.x)>74;k.off=off?(k.off||0)+dt:0;if(k.off>.34||k.t>k.len){if(k.t>k.len)count(s,'kitefull');s.ev.push({k:'letgo',x:k.x,y:k.y,full:k.t>k.len});k.dead=1;s.ride=null;if(k.t>k.len)boost(s,40)}}else s.v-=g*dt;
 if(s.v<-330)s.v=-330;s.y+=s.v*dt;f.top=Math.max(f.top,s.y);f.n.nobump=f.bumped?f.n.nobump||0:h-f.base;if(!f.used)f.n.noflap=f.top/U-f.base;if(!f.n.cloud)f.n.nocloud=f.top/U-f.base;if(M.w===2)f.n.heavyup=f.top/U-f.base;
 if(!m.bell&&s.y>232&&s.v>0&&!f.bell){f.bell=1;s.v=Math.max(s.v,395);s.ev.push({k:'bell',x:200,y:240})}
 f.light=Math.max(.0,f.light-dt*.13);gen(s);
 /* things */
 const X=s.x,Y=s.y;for(const o of s.ob){if(o.dead)continue;const dy=o.y-Y;if(dy>950)continue;if(dy<-(o.y1?o.y1-o.y+240:240)){o.dead=1;if(o.k==='hoop'&&!o.got&&o.y<Y){}continue}
  if((o.k==='tic'||o.k==='box'||o.k==='bal')&&(o.pull||M.mag&&o.k==='tic'&&Math.hypot(o.x-X,dy)<M.mag)){const k=Math.min(1,dt*9);o.x+=(X-o.x)*k;o.y+=(Y-o.y)*k+s.v*dt}
  switch(o.k){
  case'hoop':if(M.T('lean')&&dy>0&&dy<300)o.x+=(X-o.x)*dt*1.1*M.T('lean');if(o.py===undefined)o.py=dy;if(o.py>0&&dy<=0||o.py<0&&dy>=0){const d=Math.abs(X-o.x);if(d<o.r+7)hoopHit(s,o,d);else if(dy<=0&&!o.mi){o.mi=1;if(f.glue&&f.streak>1)f.glue=0;else{if(f.streak>=4)s.ev.push({k:'lost',n:f.streak});f.streak=0}}}o.py=dy;break;
  case'bal':if(Math.hypot(o.x-X,dy)<34){o.dead=1;count(s,'pop');f.met.pop=1;boost(s,K0.bal*(M.T('pop')?1.6+.4*M.T('pop'):1));f.tix+=.5;s.ev.push({k:'pop',x:o.x,y:o.y,c:o.c})}break;
  case'help':if(Math.hypot(o.x-X,dy)<46&&s.v<250){o.dead=1;s.v=Math.max(s.v,375);s.fallT=0;s.ev.push({k:'pop',x:o.x,y:o.y,c:0,big:1})}break;
  case'tic':if(Math.hypot(o.x-X,dy)<30){o.dead=1;f.tix+=1;count(s,'tick');s.ev.push({k:'tic',x:o.x,y:o.y})}break;
  case'box':o.x+=Math.sin(s.t*1.4+o.ph)*24*dt;if(Math.hypot(o.x-X,dy)<40){o.dead=1;f.box.push(f.sky);count(s,'boxes');s.ev.push({k:'gotbox',x:o.x,y:o.y})}break;
  case'line':{if(o.py===undefined)o.py=dy;if((o.py>0)!==(dy>0)){const d=Math.abs(X-o.x);if(d<o.hw){const c=1-d/o.hw;o.hit=s.t;o.hx=X;boost(s,(70+80*c)*(M.T('spring')?1.35*M.T('spring'):1));o.n=(o.n||0)+1;if(o.n===1){count(s,'line');f.tix+=1}/* the third bounce is the last: nobody can live on a washing line */if(o.n>2){o.dead=1;s.ev.push({k:'pop',x:o.x,y:o.y,c:1})}f.met.spring=1;s.ev.push({k:'line',x:X,y:o.y,c})}else if(s.v>0&&!o.wrap){o.wrap=s.t;slow(s,{x:o.x,y:o.y},.62,'sheet')}}o.py=dy;break}
  case'gull':o.x+=o.vx*dt;if(o.x<36&&o.vx<0||o.x>364&&o.vx>0)o.vx*=-1;if(!o.hit&&Math.abs(o.x-X)<44&&Math.abs(dy)<24){o.hit=s.t;count(s,'gull');f.met.gull=1;if(M.T('gull')){boost(s,95*M.T('gull'));s.ev.push({k:'gullup',x:o.x,y:o.y})}else slow(s,o,.6,'gull')}break;
  case'kite':o.x0=o.x0===undefined?o.x:o.x0;if(!s.ride&&!o.t){o.x=o.x0+Math.sin(o.ph+s.t*1.2)*18;if(Math.hypot(o.x-X,dy)<48){o.x0=clamp(o.x,155,245);o.ph=Math.asin(clamp((o.x-o.x0)/95,-1,1));o.t=.001;o.len=2.5*(M.T('kite')?1.2+.2*M.T('kite'):1);s.ride=o;f.met.kite=1;f.streak++;s.ev.push({k:'kite',x:o.x,y:o.y})}}break;
  case'draft':o.cx=o.x+Math.sin(s.t*.9+o.ph)*46;if(Y>o.y-20&&Y<o.y1&&Math.abs(X-o.cx)<o.hw+8){s.v+=Math.max(0,(M.w===0?430:M.w===2?290:360)*(M.T('puff')?1.35*M.T('puff'):1)*M.gain*(s.v>520?.35:1))*dt;count(s,'draft',dt);f.met.puff=1;s.fallT=0;s.inDraft=s.t;if(!o.in){o.in=1;s.ev.push({k:'draft'})}}break;
  case'cloud':if(Math.abs(dy)<o.hh+8&&Math.abs(X-o.x)<o.hw){if(!o.in){o.in=1;count(s,'cloud');f.bumped++;f.met.ram=1;s.ev.push({k:'mush',x:X,y:Y});if(!M.T('ram')&&!f.glue)f.streak=0}if(M.w<2&&!M.T('ram'))s.v-=Math.max(0,s.v)*(M.w?3.1:4.2)*dt}break;
  case'cloudz':if(dy<300&&o.n>0){o.w-=dt;if(o.w<=0){if(!o.aim){o.aim=1;o.bx=clamp(X+(s.R()-.5)*50,40,360);o.w=.95;s.ev.push({k:'aim',x:o.bx})}else{o.aim=0;o.n--;o.w=.7;o.flash=s.t;f.met.spark=1;const near=Math.abs(X-o.bx)<36;s.ev.push({k:'zap',x:o.bx,near,y:Y});if(near){if(f.jar||M.T('spark')){f.jar=0;boost(s,190*(M.T('spark')||1));count(s,'zapgood');s.ev.push({k:'zapgood',x:X,y:Y})}else slow(s,{x:o.bx,y:Y},.5,'zap')}else count(s,'dodge')}}}break;
  case'jar':if(Math.hypot(o.x-X,dy)<38){o.dead=1;f.jar=1;s.ev.push({k:'jar',x:o.x,y:o.y})}break;
  case'pend':o.x=o.x0+Math.sin(s.t*o.w+o.ph)*o.amp;if(!o.hit&&Math.hypot(o.x-X,dy)<44){o.hit=s.t;f.met.cog=1;if(M.T('cog')){boost(s,100*M.T('cog'));s.ev.push({k:'cog',x:o.x,y:o.y})}else slow(s,o,.58,'pend')}else if(!o.hit&&!o.past&&dy<-46){o.past=1;count(s,'pendpast')}break;
  case'cog':if(!o.hit&&Math.hypot(o.x-X,dy)<o.r+22){o.hit=s.t;f.met.cog=1;count(s,'cog');boost(s,88*(M.T('cog')?1.4:1));s.vx+=o.d*330;s.tx=clamp(s.tx+o.d*58,30,370);f.tix+=1;s.ev.push({k:'cog',x:o.x,y:o.y})}break;
  case'lamp':if(Math.hypot(o.x-X,dy)<42){o.dead=1;o.lit=1;f.light=Math.min(1.4,f.light+.5);boost(s,52*M.hoop);count(s,'lamp');f.met.glow=1;f.tix+=1;f.streak++;s.ev.push({k:'lamp',x:o.x,y:o.y})}break;
  case'mothy':if(dy<420){o.x+=clamp(X-o.x,-70,70)*dt*.9;o.y+=clamp(Y+40-o.y,-40,60)*dt*.5+Math.sin(s.t*5+o.ph)*20*dt}if(!o.hit&&Math.hypot(o.x-X,o.y-Y)<34){o.hit=s.t;f.light*=.5;f.met.glow=1;slow(s,o,.74,'moth')}break;
  case'flat':o.gx=o.c+Math.sin(s.t*o.w+o.ph)*o.amp;if(!o.hit&&s.v>0&&Math.abs(dy)<16){o.hit=s.t;if(Math.abs(X-o.gx)<o.gw){o.ok=1;count(s,'gap');f.tix+=2;boost(s,58*M.hoop);s.ev.push({k:'gap',x:X,y:o.y})}else{o.tx=X;count(s,'tear');slow(s,{x:o.gx,y:o.y},.5,'flat')}}break;
  case'star':if(Math.hypot(o.x-X,dy)<38){o.dead=1;boost(s,46*M.hoop);if(o.id!==f.songId){f.songId=o.id;f.song=0}f.song++;f.streak++;f.tix+=1;s.ev.push({k:'star',x:o.x,y:o.y,n:o.n,all:f.song===5});if(f.song===5){count(s,'song');f.flaps++}}break;
  case'wind2':if(dy<=0){o.dead=1;s.tired*=f.tour?0:.3;if(!f.crossed)f.crossed={};if(!f.crossed[o.sky]){f.crossed[o.sky]=1;f.flaps=Math.max(f.flaps,Math.min(2,M.flaps));boost(s,f.tour?250:60);s.ev.push({k:'sky',i:o.sky})}}break}}
 if(s.ob.length>140||s.ob.some(o=>o.dead))s.ob=s.ob.filter(o=>!o.dead);
 if(s.G)gate(s,dt);if(s.ph!=='fly')return;
 if(s.y>=TOP*U-30){f.n.top=1;s.ph='top';s.v=0;s.ev.push({k:'top'});return}
 /* over the hump */
 if(s.v<-20){s.fallT+=dt;if(f.again&&s.v<-90){f.again=0;boost(s,300);s.ev.push({k:'again',x:s.x,y:s.y});return}const help=s.ob.some(o=>o.k==='help'&&o.y<s.y+20&&s.y-o.y<360);if(s.v<(f.flaps>0?-175:-125)&&!help||s.y<20||s.v<-320)tip(s)}else s.fallT=0};
const gate=(s,dt)=>{const g=s.G,f=s.fl,m=s.m;if(g.gone)return;const near=g.y-s.y<760;if(near){g.t+=dt;if(!g.seen){g.seen=1;f.gate=1;s.ev.push({k:'gate',i:g.i})}}else return;if(g.hurt>0)g.hurt-=dt;
 if(g.i===6){if(g.mx===undefined)g.mx=200;g.mx+=clamp((s.x>200?110:290)-g.mx,-1,1)*62*dt}
 if(g.i===4){g.w=(g.w===undefined?1.6:g.w)-dt;if(g.w<=0){if(!g.aim){g.aim=1;g.bx=clamp(s.x,40,360);g.w=1;s.ev.push({k:'aim',x:g.bx})}else{g.aim=0;g.w=1.9;g.flash=s.t;const nr=Math.abs(s.x-g.bx)<34;s.ev.push({k:'zap',x:g.bx,near:nr,y:s.y});if(nr){if(f.jar||s.M.T('spark')){f.jar=0;boost(s,160);count(s,'zapgood');s.ev.push({k:'zapgood',x:s.x,y:s.y})}else slow(s,{x:g.bx,y:s.y},.6,'zap')}else count(s,'dodge')}}}
 if(s.v>0&&s.y>g.y-46){const sp=gateSpots(g,s).find(p=>Math.abs(p.x-s.x)<p.r+8);if(s.ride){s.ride.dead=1;s.ride=null}
  if(sp){const d=s.M.w===2?2:1;g.hp-=d;g.hurt=.5;if(g.i===1){g.b=g.b||{};g.b[sp.q]=1;if(g.b[0]&&g.b[1]&&g.b[2])g.b={}}f.tix+=3;m.hp[g.i]=Math.max(0,g.hp);
   if(g.hp<=0){g.gone=s.t;m.open=Math.max(m.open,g.i+1);m.start=m.open;m.planks=0;m.seen[g.i]=1;f.newsky=g.i+1;s.v=520;s.tired=0;f.flaps=Math.max(f.flaps,s.M.flaps);f.box.push(Math.min(8,g.i+1));f.tix+=10+g.i*4;s.gy=g.y+150;s.G=null;s.gone=g;s.ev.push({k:'gone',i:g.i,x:sp.x,y:g.y});gen(s);return}
   s.v=-70;s.ev.push({k:'hurt',i:g.i,x:sp.x,y:g.y-20,hp:g.hp});if(f.helps<K0.helps+(f.perfect?1:0)){f.helps++;add(s,{k:'help',x:clamp(s.x+(s.x<200?1:-1)*(70+s.R()*50),50,350),y:g.y-230})}}
  else{s.v=-60;s.ev.push({k:'bonk',i:g.i,x:s.x,y:g.y-20});if(f.helps<K0.helps){f.helps++;add(s,{k:'help',x:clamp(s.x+(s.x<200?1:-1)*70,50,350),y:g.y-215})}}}};
/* what was touched comes down again */
const startRain=s=>{const f=s.fl,m=s.m,M=s.M;s.ph='rain';s.rt=0;s.x=s.tx=200;s.fall=[];f.tix=Math.round(f.tix*M.tix);const n=Math.min(f.tix,clamp(Math.round(4+Math.sqrt(f.tix)*1.7),4,18));let x=200,t=.35;const gap=clamp(2.9/Math.max(1,n),.17,.4);
 for(let i=0;i<n;i++){x=clamp(x+(s.R()*2-1)*Math.min(125,gap*430),50,350);s.fall.push({k:'tix',n:0,x,t0:t,spin:s.R()*6});t+=gap}for(let i=0;i<f.tix;i++)s.fall[i%n].n++;
 /* nobody comes home empty-handed twice */if(m.flights<4||!f.box.length&&m.lastdry)f.box.unshift(f.sky);for(const b of f.box){x=clamp(x+(s.R()*2-1)*110,60,340);s.fall.push({k:'box',sky:b,x,t0:t+.1,spin:s.R()*6});t+=.42}
 x=clamp(x+(s.R()<.5?-1:1)*(50+s.R()*70),70,330);s.fall.push({k:'flea',x,t0:t+.35,spin:0});if(s.jo)s.fall.push({k:'flea',jo:1,x:clamp(400-x,90,310),t0:t+1.25,spin:0});s.jo=0;s.total=s.fall.filter(o=>o.k!=='tix'||o.n).length;s.got=0;s.gotTix=0;s.ev.push({k:'rain'})};
const FALLH=520,FALLV=390;
const rain=(s,dt)=>{const f=s.fl,M=s.M;s.rt+=dt;s.tx=clamp(s.tx,40,360);s.x+=(s.tx-s.x)*Math.min(1,dt*20);let left=0;
 for(const o of s.fall){if(o.done)continue;const a=s.rt-o.t0;if(a<0){left++;o.y=FALLH;continue}left++;const v=FALLV*(o.k==='flea'?1.12:1);o.y=FALLH-v*a*(.62+a*.36);if(M.pull2&&o.k!=='flea')o.x+=(s.x-o.x)*dt*1.5;
  if(o.y<34&&!o.low){o.low=1;const w=M.net/2+(o.k==='flea'?12:o.k==='box'?8:4),d=Math.abs(o.x-s.x);if(d<w){o.done=1;s.got++;if(o.k==='tix')s.gotTix+=o.n;count(s,'caught');if(o.k==='flea'){f.land=d<w*.35?2:1}s.ev.push({k:'catch',o,x:o.x,mid:d<w*.35});}
   else{f.missed=(f.missed||0)+1;s.ev.push({k:'miss',o,x:o.x});if(o.k==='tix')o.done=1;else{o.done=1;if(o.k==='flea')f.land=0}}}}
 if(!left&&s.rt>.5){s.endT=(s.endT||0)+dt;if(s.endT>.3){s.endT=0;land(s)}}};
/* everything is counted once, here, and only here */
const land=s=>{const f=s.fl,m=s.m,M=s.M;if(!f.missed)count(s,'catchall');const h=Math.min(TOP,Math.floor(f.top/U)),show=showPay(m);let air=Math.round(s.gotTix*M.netx);if(f.land===2)air+=Math.ceil(air*.15)+1;f.air=air;f.show=show;f.h=h;m.flights++;m.lastdry=f.box.length?0:1;if(f.bell)m.bell=1;m.lastw=FL[m.fly].w;
 m.mid=null;for(const b of f.box)m.boxes.push({sky:b,met:f.met});for(const k of['pop','hoop','perfect','tear','song'])m.cnt[k]=(m.cnt[k]||0)+(f.n[k]||0);
 f.done=[];if(!f.tour)for(const id of m.dares.slice()){const d=DARES.find(q=>q.id===id);if((d.all?m.cnt[d.k]||0:d.k==='tricks'?tricksOf(m.ring).length:f.n[d.k]||0)>=d.n){f.done.push(d);m.did[id]=1;m.dares.splice(m.dares.indexOf(id),1);m.dn++;if(m.dn%3===0){m.boxes.push({sky:f.sky,met:{}});f.darebox=1}}}
 if(!f.tour){if(!f.newsky&&f.from===m.open){const a=startOf(m,m.open);m.planks=(m.planks||0)+1;f.grew=Math.round(startOf(m,m.open)-a)}}deal(m);f.dares=f.done.reduce((a,d)=>a+d.pay,0);f.newbest=h>m.best;f.old=m.best;m.best=Math.max(m.best,h);if(f.tour){const t=m.tour[m.on]||0;f.newtour=h>t;m.tour[m.on]=Math.max(t,h)}for(let i=0;i<=f.sky;i++)m.seen[i]=1;
 if(f.n.top&&!f.tour){m.fin=1}m.tix+=air+show+f.dares;s.last=f;s.ph='pad';s.lt=-1.2;s.y=0;s.x=s.tx=200;s.ob=[];s.gone=null;s.G=null;s.M=mods(m);s.ev.push({k:'land',f})};
const step=(s,dt=1/60)=>{s.t+=dt;switch(s.ph){case'pad':s.lt+=dt;break;
 case'tube':s.tubeT+=dt;{const a=Math.min(1,s.tubeT/.85);s.y=lerp(26,s.tubeY,a*a*(3-2*a));if(a>=1){s.ph='fly';s.y=s.tubeY+4;s.v=s.v0;s.ev.push({k:'outtube'})}}break;
 case'fly':fly(s,dt*(s.M.fast||1));break;
 case'tip':s.tipT+=dt;s.v-=G*dt;s.y+=s.v*dt*.5;if(s.tipT>.55){s.ph='drop';s.dropT=0;s.dropY=s.y;s.ev.push({k:'drop'})}break;
 case'top':s.topT=(s.topT||0)+dt;s.y+=(TOP*U-s.y)*dt*4;s.x+=(200-s.x)*dt*4;if(s.topT>2.2){s.topT=0;s.ph='drop';s.dropT=0;s.dropY=s.y;s.ev.push({k:'drop'})}break;
 case'drop':s.dropT+=dt;{const a=Math.min(1,s.dropT/.8);s.y=lerp(s.dropY,0,a*a*(3-2*a));if(a>=1)startRain(s)}break;
 case'rain':rain(s,dt);break}};
/* END SIM */
/* ---------- drawing: an old circus poster. Flat worn inks, thick outlines, engraved shading. Gold is kept for what is rare */
const C={ink:'#241a1f',paper:'#f3e4c3',cream:'#fbf1d9',red:'#c23a22',dred:'#8d2417',teal:'#2f7a78',dteal:'#1b4f54',pink:'#e79d85',blue:'#4d7396',sand:'#e0bf8b',tan:'#c98b5a',wood:'#a8693f',dwood:'#70422a',gold:'#f6b81c',dgold:'#b87a08',grey:'#a9a396',white:'#fffaf0'};
const BODY={tan:'#cc8d5b',red:'#cf4a30',sand:'#e3c491',teal:'#3d8b86',pink:'#ea9f88',ink:'#5a4853',cream:'#f6e7c6',blue:'#5d86a8'};
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs;
let g=null,PX=2;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')},shade=(c,t)=>mix(c,t<0?C.ink:C.white,abs(t));
const at=(x,y,r,k,fn,ky)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(k!==1||ky)g.scale(k,ky||k);fn();g.restore()};
const poly=(p,open)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(!open)g.closePath()};
const blob=p=>{/* a smooth closed line through points */g.beginPath();const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[n-1],p[0]);g.moveTo(...s);for(let i=0;i<n;i++){const e=m(p[i],p[(i+1)%n]);g.quadraticCurveTo(...p[i],...e)}g.closePath()};
const ell=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b===undefined?a:b,r,0,TAU)};
const box=(x,y,w,h,r=0)=>{g.beginPath();if(r){r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}else g.rect(x,y,w,h)};
const pen=(w=2,c=C.ink)=>{g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()};
const fill=c=>{g.fillStyle=c;g.fill()};
const line=(p,c=C.ink,w=2)=>{poly(p,1);pen(w,c)};
const curve=(p,c=C.ink,w=2)=>{g.beginPath();g.moveTo(...p[0]);if(p.length===3)g.quadraticCurveTo(...p[1],...p[2]);else g.bezierCurveTo(...p[1],...p[2],...p[3]);pen(w,c)};
/* fill, engraved shade on the right and below, outline. b=[x0,y0,x1,y1] is where the lines go */
const inkd=(c,b,o={})=>{/* the outline first: the shade needs a path of its own */if(o.w!==0){g.lineJoin='round';g.lineWidth=(o.w||2.2)*1.75;g.strokeStyle=o.ink||C.ink;g.stroke()}fill(c);if(b){g.save();g.clip();const dk=o.dk||shade(c,-.38),sp=o.sp||3.1,[x0,y0,x1,y1]=b,w=x1-x0,h=y1-y0;g.strokeStyle=dk;g.lineCap='round';if(!o.fl){g.globalAlpha=.55;g.beginPath();g.rect(x0+w*.86,y0,w,h);g.fillStyle=dk;g.fill();g.globalAlpha=1}
  for(let y=y0+sp*.5,i=0;y<y1;y+=sp,i++){const u=(y-y0)/h,from=x0+w*((o.from||.62)-.34*u*u+.05*sin(i*2.4));g.lineWidth=Math.min(sp*.5,.7+u*.9);g.beginPath();g.moveTo(from,y+1.2);g.quadraticCurveTo((from+x1)/2,y+(o.bend===undefined?2:o.bend),x1+2,y-1);g.stroke()}g.restore()}};
const star=(x,y,r,k=.44,n=5,a=-Math.PI/2)=>{g.beginPath();for(let i=0;i<n*2;i++){const q=i%2?r*k:r,t=a+i*Math.PI/n;g[i?'lineTo':'moveTo'](x+cos(t)*q,y+sin(t)*q)}g.closePath()};
const FONT='"Superclarendon","Clarendon","Rockwell","Bookman Old Style","Roboto Slab","Noto Serif",Georgia,serif';
const txt=(t,x,y,z,c=C.ink,o={})=>{g.font=`900 ${z}px ${FONT}`;g.textAlign=o.al||'center';g.textBaseline='middle';if(o.max){const w=g.measureText(t).width;if(w>o.max){z*=o.max/w;g.font=`900 ${z}px ${FONT}`}}if(o.sh){g.fillStyle=o.sh;g.fillText(t,x+z*.07,y+z*.08)}if(o.ol){g.lineWidth=o.lw||z*.22;g.lineJoin='round';g.strokeStyle=o.ol;g.strokeText(t,x,y)}g.fillStyle=c;g.fillText(t,x,y)};
/* pictures are made once, at the size of the screen, and kept */
const SPR={};let sprN=0;
const spr=(key,w,h,ox,oy,fn)=>{let s=SPR[key];if(!s){const o=g,c=canvas(w*PX,h*PX);g=c.getContext('2d');g.scale(PX,PX);g.translate(ox,oy);fn();g=o;s=SPR[key]={c,w,h,ox,oy};sprN++}return s};
const put=(s,x,y,r=0,kx=1,ky=kx)=>{if(!r&&kx===1&&ky===1){g.drawImage(s.c,x-s.ox,y-s.oy,s.w,s.h);return}g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(kx,ky);g.drawImage(s.c,-s.ox,-s.oy,s.w,s.h);g.restore()};

/* ---- fleas. Feet at 0,0; about 62 tall, before the hat ---- */
const HATS={none(){},
 bow(){for(const d of[-1,1]){blob([[0,0],[d*13,-9],[d*14,7]]);inkd(C.red,0,{w:1.8})}ell(0,0,3.4);inkd(C.dred,0,{w:1.6})},
 bowler(){blob([[-10,1],[-11,-12],[0,-15],[11,-12],[10,1]]);inkd('#4b3a3f',[-10,-14,10,1]);blob([[-17,-2],[0,3],[17,-2],[14,4],[0,6],[-14,4]]);inkd('#4b3a3f',0);line([[-9,-3],[9,-3]],C.red,2.6)},
 top(){poly([[-9,1],[-11,-23],[11,-23],[9,1]]);inkd('#3a2c33',[-10,-23,11,1]);blob([[-18,-2],[0,3],[18,-2],[15,4],[0,6],[-15,4]]);inkd('#3a2c33',0);line([[-9,-4],[9,-4]],C.red,3.4)},
 helmet(){blob([[-15,3],[-15,-14],[0,-19],[15,-14],[15,3]]);inkd(C.teal,[-15,-17,15,3]);line([[-14,-3],[14,-3]],C.cream,2.6);ell(0,-18,3.6);inkd(C.red,0,{w:1.8})},
 party(){poly([[-10,1],[0,-25],[10,1]]);inkd(C.cream,[-10,-25,10,1],{dk:C.red,sp:5,from:.0,bend:-3});ell(0,-26,4);inkd(C.red,0,{w:1.8})},
 feather(){curve([[-13,0],[0,-7],[13,0]],C.red,5);curve([[5,-3],[16,-18],[7,-30]],C.ink,2);blob([[6,-5],[18,-12],[15,-29],[6,-31],[7,-17]]);inkd(C.pink,[4,-31,18,-5],{w:1.8,sp:2.6})},
 peg(){for(const d of[-1,1]){box(d*4.2-3,-26,6,28,2);inkd(C.sand,[d*4-3,-26,d*4+3,2],{w:1.8})}line([[-7,-13],[7,-13]],C.grey,3)},
 cap(){blob([[-14,2],[-13,-11],[0,-15],[13,-11],[14,2]]);inkd(C.blue,[-14,-14,14,2]);blob([[4,-2],[24,-1],[22,5],[4,4]]);inkd(C.dteal,0)},
 sock(){blob([[-12,3],[-12,-18],[-6,-27],[10,-24],[20,-12],[13,-7],[11,3]]);inkd(C.red,[-12,-26,18,3]);line([[-11,-3],[11,-3]],C.cream,3.6);line([[-11,-12],[11,-11]],C.cream,3)},
 crown(){poly([[-13,2],[-15,-14],[-6,-6],[0,-18],[6,-6],[15,-14],[13,2]]);inkd(C.gold,[-13,-16,15,2],{dk:C.dgold});for(const x of[-15,0,15]){ell(x,x?-15:-19,2.4);inkd(C.red,0,{w:1.4})}},
 sailor(){blob([[-15,-3],[-13,-14],[0,-16],[13,-14],[15,-3]]);inkd(C.white,[-14,-15,14,-3],{dk:C.blue});box(-16,-4,32,7,3);inkd(C.white,0);line([[-13,-.5],[13,-.5]],C.blue,2)},
 beak(){blob([[-13,2],[-12,-13],[2,-17],[13,-10],[12,2]]);inkd(C.white,[-12,-15,12,2],{dk:C.grey});poly([[5,-6],[27,-2],[6,4]]);inkd('#e2733a',0);ell(5,-9,2);fill(C.ink)},
 mask(){},goggles(){curve([[-15,-1],[0,-10],[15,-1]],C.wood,6);curve([[-15,-1],[0,-10],[15,-1]],C.dwood,2);for(const d of[-1,1]){ell(d*7,-7,6);inkd('#a9d3cf',[d*7-6,-13,d*7+6,-1],{w:2.4})}},
 cook(){blob([[-10,1],[-19,-14],[-9,-25],[2,-26],[14,-24],[19,-12],[10,1]]);inkd(C.white,[-14,-26,18,1],{dk:C.grey});box(-11,-5,22,7,2);inkd(C.white,0)},
 pan(){box(-13,-13,26,14,4);inkd('#8d9a9e',[-13,-13,13,1]);line([[12,-9],[29,-13]],C.ink,5);line([[13,-9],[28,-12.6]],C.dwood,2.6)},
 wizard(){blob([[-12,1],[-3,-24],[12,-36],[8,-20],[13,1]]);inkd(C.dteal,[-12,-34,13,1]);star(1,-10,4.5);fill(C.gold);blob([[-19,-1],[0,3],[19,-1],[16,5],[0,7],[-16,5]]);inkd(C.dteal,0)},
 spike(){for(const[x,a]of[[-8,-.5],[-2,-.15],[5,.2],[10,.55]])at(x,-1,a,1,()=>{poly([[-4,2],[0,-17],[4,2]]);inkd(C.ink,0,{w:1})})},
 frizz(){for(let i=0;i<7;i++){const a=-2.7+i*.38;curve([[cos(a)*8,sin(a)*4],[cos(a+.3)*22,sin(a+.3)*18],[cos(a)*25,sin(a)*24]],C.ink,4.6);curve([[cos(a)*8,sin(a)*4],[cos(a+.3)*22,sin(a+.3)*18],[cos(a)*25,sin(a)*24]],C.white,2.2)}},
 bandana(){blob([[-15,3],[-14,-10],[0,-15],[14,-10],[15,3]]);inkd(C.red,[-14,-13,15,3]);for(const[x,y]of[[-8,-5],[0,-9],[7,-4]]){ell(x,y,1.6);fill(C.cream)}blob([[13,-3],[26,-10],[24,2]]);inkd(C.red,0,{w:1.8})},
 candle(){box(-6,-22,12,23,2);inkd(C.white,[-6,-22,6,1],{dk:C.sand});blob([[-10,2],[-8,-4],[8,-4],[10,2]]);inkd(C.white,0);blob([[0,-39],[5,-29],[0,-22],[-5,-29]]);inkd(C.gold,0,{w:1.8});ell(0,-26,2);fill(C.red)},
 nightcap(){blob([[-14,2],[-12,-14],[4,-22],[20,-14],[25,2],[17,-6],[13,2]]);inkd(C.blue,[-13,-20,18,2]);ell(24,4,4.5);inkd(C.white,0,{w:1.8});line([[-13,0],[12,0]],C.white,4)},
 flower(){for(let i=0;i<6;i++){const a=i*TAU/6;ell(8+cos(a)*6,-7+sin(a)*6,4.2);inkd(C.pink,0,{w:1.5})}ell(8,-7,3.4);inkd(C.red,0,{w:1.4})},
 beret(){blob([[-17,-2],[-12,-13],[4,-15],[19,-8],[14,1],[-8,3]]);inkd(C.dred,[-14,-14,18,2]);line([[2,-14],[4,-19]],C.ink,2.4)},
 star(){star(0,-10,15,.5);inkd(C.gold,[-14,-24,14,3],{dk:C.dgold})},
 jo(){blob([[-15,3],[-15,-12],[0,-18],[15,-12],[15,3]]);inkd(C.wood,[-15,-16,15,3]);for(const d of[-1,1]){ell(d*7,-6,5.6);inkd('#a9d3cf',0,{w:2.2})}curve([[13,0],[30,4],[34,18]],C.red,5)}};
const PROPS={none(){},
 barbell(){line([[-26,0],[26,0]],C.ink,5);line([[-26,0],[26,0]],C.grey,2.4);for(const d of[-1,1]){ell(d*27,0,10);inkd('#4b3a3f',[d*27-9,-10,d*27+9,10]);}},
 weights(){PROPS.barbell()},anchor(){line([[0,-18],[0,14]],C.ink,7);line([[0,-18],[0,14]],C.grey,3.4);curve([[-15,4],[0,28],[15,4]],C.ink,7);curve([[-15,4],[0,28],[15,4]],C.grey,3.4);ell(0,-21,4.5);pen(3.4)},
 plates(){line([[0,14],[0,-22]],C.dwood,3);blob([[-15,-25],[0,-19],[15,-25],[9,-28],[-9,-28]]);inkd(C.cream,0,{w:1.8});ell(0,-27,7,1.8);pen(1.4,C.red)},
 tuba(){blob([[-9,10],[-13,-4],[-4,-10],[8,-6],[10,8],[2,15]]);inkd('#d99a55',[-11,-9,10,14]);ell(0,3,4.5);pen(2.4);blob([[2,-6],[-8,-28],[18,-30],[10,-10]]);inkd('#d99a55',[-6,-30,16,-6]);ell(5,-28,12,4.2,-.05);inkd('#8c5526',0)},
 pie(){blob([[-15,2],[-9,10],[9,10],[15,2]]);inkd(C.sand,0);blob([[-15,1],[-10,-9],[0,-13],[11,-8],[15,1]]);inkd(C.white,[-14,-12,14,2],{dk:C.grey});ell(0,-12,3.2);inkd(C.red,0,{w:1.5})},
 cards(){for(let i=0;i<4;i++)at(0,8,-.5+i*.33,1,()=>{box(-5,-20,10,15,1.5);inkd(C.white,0,{w:1.5});ell(0,-12.5,2);fill(i%2?C.red:C.ink)})},
 hoop(){ell(0,-2,17,18);pen(6.4);ell(0,-2,17,18);pen(3,C.red);for(let i=0;i<8;i++){const a=i*TAU/8;line([[cos(a)*17,-2+sin(a)*18],[cos(a+.3)*17,-2+sin(a+.3)*18]],C.cream,3)}},
 ladder(){for(const x of[-6,6])line([[x,16],[x,-28]],C.ink,4.6),line([[x,16],[x,-28]],C.sand,2.2);for(let y=-22;y<14;y+=8)line([[-6,y],[6,y]],C.ink,2.6)},
 bubbles(){for(const[x,y,r]of[[0,-4,8],[11,-14,5],[-7,-18,4],[4,-26,3]]){ell(x,y,r);fill('rgba(220,240,240,.75)');pen(1.7);curve([[x-r*.5,y-r*.2],[x-r*.4,y-r*.6],[x,y-r*.6]],C.white,1.6)}},
 wand(){line([[-5,12],[7,-16]],C.ink,5);line([[4,-9],[7,-16]],C.white,3);star(9,-23,8);inkd(C.gold,0,{w:1.8})},
 bells(){for(const[x,y]of[[-7,0],[7,-2],[0,-13]]){blob([[x-7,y+5],[x-5,y-7],[x+5,y-7],[x+7,y+5]]);inkd('#d99a55',0,{w:1.8});ell(x,y+5,1.9);fill(C.ink)}},
 parasol(){line([[0,16],[0,-16]],C.ink,2.8);blob([[-23,-10],[-16,-28],[0,-34],[16,-28],[23,-10],[0,-16]]);inkd(C.cream,0);for(const x of[-1,1]){blob([[x*7,-13],[x*6,-29],[x*17,-24],[x*21,-11]]);fill(C.red)}blob([[-23,-10],[-16,-28],[0,-34],[16,-28],[23,-10],[0,-16]]);pen(2)},
 horn(){curve([[-8,6],[-2,0],[4,-4]],C.ink,5);poly([[2,-1],[16,-17],[22,-5],[6,2]]);inkd('#d99a55',0);ell(-10,8,5.4);inkd(C.red,0,{w:1.8})},
 kite(){poly([[0,-36],[13,-20],[0,0],[-13,-20]]);inkd(C.red,0);line([[0,-36],[0,0]],C.ink,1.5);line([[-13,-20],[13,-20]],C.ink,1.5);curve([[0,0],[8,8],[0,16]],C.ink,1.8)},
 flute(){at(0,0,-.5,1,()=>{box(-20,-3,40,6,3);inkd(C.teal,0,{w:1.8});for(let i=0;i<5;i++){ell(-8+i*6,0,1.2);fill(C.ink)}})},
 chip(){at(0,-4,.5,1,()=>{box(-4,-16,8,30,1);inkd('#edc26c',[-4,-16,4,14],{w:1.9})})},
 flag(){line([[0,16],[0,-30]],C.ink,3);poly([[0,-30],[24,-25],[16,-19],[24,-12],[0,-12]]);inkd(C.red,0);star(9,-20.5,4);fill(C.cream)},
 cloudy(){blob([[-14,2],[-15,-7],[-6,-12],[2,-14],[11,-10],[15,-2],[10,5],[-8,6]]);inkd(C.white,[-14,-13,15,6],{dk:C.blue,w:1.8})},
 wrench(){at(0,-4,.4,1,()=>{box(-3.4,-12,6.8,28,2);inkd(C.grey,0);blob([[-9,-13],[-8,-25],[-2,-18],[2,-18],[8,-25],[9,-13],[0,-9]]);inkd(C.grey,0)})},
 kettle(){blob([[-13,10],[-12,-6],[0,-11],[12,-6],[13,10]]);inkd(C.teal,[-12,-10,13,10]);curve([[-8,-9],[0,-25],[8,-9]],C.ink,3);poly([[11,0],[23,-9],[21,-3],[13,7]]);inkd(C.teal,0)},
 bucket(){poly([[-11,-8],[11,-8],[8,12],[-8,12]]);inkd(C.grey,[-10,-8,11,12]);curve([[-11,-8],[0,-24],[11,-8]],C.ink,2)},
 ball(){ell(0,-4,13);inkd('#b7d6d8',[-13,-17,13,9],{dk:C.teal});curve([[-8,-7],[-6,-13],[0,-14]],C.white,2.4);blob([[-11,9],[11,9],[14,15],[-14,15]]);inkd(C.dwood,0)},
 rocketless(){line([[0,14],[0,-14]],C.ink,8);line([[0,14],[0,-14]],C.red,4.5);curve([[0,-14],[4,-22],[10,-22]],C.ink,2);star(12,-24,6.5,.4,6);inkd('#ef7a34',0,{w:1.4})},
 drum(){poly([[-15,-8],[15,-8],[13,12],[-13,12]]);inkd(C.red,[-15,-8,15,12]);for(let i=0;i<4;i++)line([[-14+i*7.4,-6],[-10+i*7.4,11],[-6.6+i*7.4,-6]],C.cream,1.6);ell(0,-8,15,4.6);inkd(C.cream,0)},
 magnet(){g.beginPath();g.arc(0,-2,11,0,Math.PI);g.lineTo(-11,-20);g.lineTo(-4,-20);g.lineTo(-4,-2);g.arc(0,-2,4,Math.PI,0,true);g.lineTo(4,-20);g.lineTo(11,-20);g.closePath();inkd(C.red,0);for(const x of[-11,4]){box(x,-21,7,6);inkd(C.white,0,{w:1.8})}},
 jar(){box(-9,-14,18,26,4);inkd('#b7d6d8',[-9,-14,9,12],{dk:C.teal});box(-7,-19,14,6,2);inkd(C.dwood,0,{w:1.8});poly([[1,-10],[-5,0],[0,0],[-2,9],[5,-2],[0,-2]]);inkd(C.gold,0,{w:1.3})},
 torch(){line([[0,16],[0,-6]],C.ink,6.6);line([[0,16],[0,-6]],C.wood,3);blob([[0,-32],[9,-15],[5,-5],[-5,-5],[-9,-14]]);inkd('#ef7a34',0);blob([[0,-21],[4,-12],[0,-7],[-4,-12]]);fill(C.cream)},
 pendulum(){line([[0,-28],[0,2]],C.ink,2.6);ell(0,7,8.4);inkd('#d99a55',[-8,-1,8,15])},
 key(){ell(0,-17,7);pen(6.4);ell(0,-17,7);pen(2.6,'#d99a55');line([[0,-10],[0,14]],C.ink,5.6);line([[0,-10],[0,14]],'#d99a55',2.4);line([[1,12],[8,12]],C.ink,4);line([[1,5],[7,5]],C.ink,4)},
 teacup(){curve([[11,-6],[23,-2],[9,6]],C.ink,3);blob([[-13,-10],[13,-10],[10,7],[-10,7]]);inkd(C.white,[-12,-9,13,7],{dk:C.blue});ell(0,-7,10,2.6);fill(C.tan);curve([[-3,-16],[-7,-21],[-2,-26]],C.ink,1.6);curve([[4,-16],[0,-21],[5,-26]],C.ink,1.6)},
 violin(){at(0,-4,.6,1,()=>{line([[0,-8],[0,-30]],C.ink,4);blob([[-8,-2],[-7,-10],[7,-10],[8,-2],[10,8],[0,14],[-10,8]]);inkd(C.wood,[-8,-9,9,12]);line([[0,-28],[0,9]],C.cream,1)})},
 lantern(){curve([[-7,-12],[0,-24],[7,-12]],C.ink,2.2);box(-9,-12,18,22,4);inkd('#ffe9a8',0);line([[-3,-12],[-3,10]],C.ink,1.6);line([[3,-12],[3,10]],C.ink,1.6);box(-10,-15,20,5,2);inkd(C.red,0);box(-10,8,20,5,2);inkd(C.red,0)},
 brush(){line([[0,16],[0,-8]],C.ink,5.6);line([[0,16],[0,-8]],C.sand,3);box(-6,-14,12,8,1);inkd(C.grey,0,{w:1.8});blob([[-6,-14],[-5,-24],[1,-31],[6,-22],[6,-14]]);inkd(C.red,0,{w:1.8})},
 hammer(){line([[0,16],[0,-14]],C.ink,6);line([[0,16],[0,-14]],C.sand,3);box(-14,-24,28,12,2);inkd('#6d6a70',[-14,-24,14,-12])},
 book(){poly([[0,-10],[-17,-14],[-17,8],[0,12],[17,8],[17,-14]]);inkd(C.white,0);line([[0,-10],[0,12]],C.ink,2);for(let i=0;i<4;i++){line([[-14,-9+i*4.4],[-4,-7+i*4.4]],C.ink,1);line([[4,-7+i*4.4],[14,-9+i*4.4]],C.ink,1)}},
 fan(){for(let i=0;i<7;i++)at(0,10,-1.05+i*.35,1,()=>{blob([[-3,0],[-6,-24],[0,-29],[6,-24],[3,0]]);inkd(i%2?C.cream:C.red,0,{w:1.5})})},
 fork(){line([[0,16],[0,0]],C.ink,4.6);g.beginPath();g.moveTo(-7,-22);g.lineTo(-7,-6);g.quadraticCurveTo(0,4,7,-6);g.lineTo(7,-22);pen(4.6);g.beginPath();g.moveTo(-7,-22);g.lineTo(-7,-6);g.quadraticCurveTo(0,4,7,-6);g.lineTo(7,-22);pen(2,C.grey)},
 stones(){for(const[y,w]of[[8,13],[-3,10],[-12,7],[-19,4.4]]){ell(0,y,w,5.4);inkd(C.grey,[-w,y-5,w,y+5],{w:1.8})}},
 umbrella(){at(0,0,.2,1,()=>{line([[0,16],[0,-14]],C.ink,2.8);blob([[-23,-8],[-15,-27],[0,-32],[15,-27],[23,-8],[12,-12],[0,-9],[-12,-12]]);inkd('#4b3a3f',[-20,-31,22,-8])})},
 sparkler(){line([[0,14],[0,-12]],C.ink,2.6);for(let i=0;i<10;i++){const a=i*TAU/10;line([[cos(a)*4,-16+sin(a)*4],[cos(a)*(i%2?14:9),-16+sin(a)*(i%2?14:9)]],i%2?C.gold:C.white,2)}star(0,-16,5);fill(C.gold)},
 plank(){at(0,-4,.15,1,()=>{box(-5,-30,10,48,1);inkd(C.sand,[-5,-30,5,18]);txt('1',0,-20,9)})}};
/* poses: where hands, knees and feet go. y is up from the feet, negative like the canvas */
const POSE={stand:{h:[[-19,-24],[19,-26]],f:[[-12,0],[12,0]],kn:[[-19,-14],[19,-14]],b:0},cheer:{h:[[-22,-58],[22,-58]],f:[[-13,0],[13,0]],kn:[[-20,-12],[20,-12]],b:-3},
 crouch:{h:[[-20,-16],[20,-16]],f:[[-14,0],[14,0]],kn:[[-27,-19],[27,-19]],b:11},fly:{h:[[-13,-66],[15,-70]],f:[[-10,12],[9,16]],kn:[[-14,2],[13,4]],b:-4},
 fall:{h:[[-27,-56],[27,-60]],f:[[-20,-4],[22,-10]],kn:[[-22,-18],[24,-20]],b:-4},hold:{h:[[-19,-24],[22,-40]],f:[[-12,0],[12,0]],kn:[[-19,-14],[19,-14]],b:0},up:{h:[[-14,-70],[14,-70]],f:[[-12,0],[12,0]],kn:[[-19,-14],[19,-14]],b:0}};
const TWOHAND={barbell:1,weights:1,book:1};
const face=(k,ex,ey,mood)=>{const cl=k==='sleepy';for(const d of[-1,1]){const x=d*ex;if(k==='mask'){}ell(x,ey,6.6,7.6);fill(C.white);pen(1.9);
  if(mood==='shut'||cl&&mood!=='wide'){g.save();ell(x,ey,6.6,7.6);g.clip();g.fillStyle=shade(C.sand,-.1);g.fillRect(x-8,ey-9,16,cl&&mood!=='shut'?9.5:17);g.restore();line([[x-6,ey+(mood==='shut'?2:.6)],[x+6,ey+(mood==='shut'?2:.6)]],C.ink,2);ell(x,ey,6.6,7.6);pen(1.9);if(mood!=='shut'){ell(x+1,ey+3.6,2.2);fill(C.ink)}}
  else{const r=mood==='wide'||k==='wide'?2.3:k==='dots'?2.5:3.1;ell(x+(mood==='wide'?0:-d*.8),ey+(mood==='up'?-2.4:.8),r,r*1.12);fill(C.ink);ell(x-.9,ey-.6,.9);fill(C.white)}
  if(k==='lash')for(let i=0;i<3;i++){const a=-Math.PI/2+d*(.35+i*.42);line([[x+cos(a)*6.6,ey+sin(a)*7.6],[x+cos(a)*11,ey+sin(a)*12]],C.ink,1.7)}
  if(k==='brow')line([[x-d*5,ey-6],[x+d*7,ey-11]],C.ink,3.6)}
 if(k==='mask'){blob([[-18,ey-7],[0,ey-4],[18,ey-7],[17,ey+7],[0,ey+3],[-17,ey+7]]);fill(C.ink);for(const d of[-1,1]){ell(d*ex,ey,4.6,5);fill(C.white);ell(d*ex,ey+.6,2.1);fill(C.ink)}}
 if(k==='mono'){ell(ex,ey,8.8,9.6);pen(2.4,C.dwood);curve([[ex+8,ey+4],[ex+14,ey+12],[ex+8,ey+22]],C.dwood,1.3)}
 const my=ey+11.5;if(k==='tash'){blob([[0,my-3],[8,my-4],[17,my-8],[14,my+3],[4,my+3],[0,my],[-4,my+3],[-14,my+3],[-17,my-8],[-8,my-4]]);fill(C.ink)}
 else if(k==='nose'){ell(0,ey+7,4.8);inkd(C.red,0,{w:1.8});curve([[-7,my+3],[0,my+9],[7,my+3]],C.ink,2)}
 else if(mood==='wide'){ell(0,my+1.4,3.4,4.4);fill(C.ink)}else if(mood==='happy'){blob([[-6,my-2],[6,my-2],[4,my+5],[-4,my+5]]);fill(C.ink);ell(0,my+4,2.8,1.4);fill(C.red)}else if(k==='lash'){curve([[-4,my],[0,my+4],[4,my]],C.dred,2.6)}else curve([[-5,my],[1,my+3.4],[6,my-1]],C.ink,2)};
const drawFlea=(f,pose='stand',mood='')=>{const[bc,sh,hat,prop,fc]=f.look,B=BODY[bc],q=POSE[pose],rx=[13.5,17.5,22][sh],ry=[21,20,20.5][sh],cy=-29+q.b*.7,no=fc==='none',top=cy-ry;
 const held=prop!=='none'&&(pose==='hold'||pose==='up');
 /* legs behind: the big jumping ones */
 for(let i=0;i<2;i++){const d=i?1:-1,k=q.kn[i],e=q.f[i],s=[d*rx*.5,cy+ry*.55];line([s,k,e],C.ink,7.4);line([s,k,e],shade(B,-.12),3.6);blob([[e[0]-d*5,e[1]-4],[e[0]+d*9,e[1]-3],[e[0]+d*10,e[1]+2],[e[0]-d*5,e[1]+2]]);inkd(C.ink,0,{w:1})}
 /* the little middle ones */
 for(const d of[-1,1])curve([[d*rx*.8,cy+6],[d*(rx+6),cy+8],[d*(rx+5),cy+14]],C.ink,3.4);
 if(held&&TWOHAND[prop])at(0,q.h[1][1]-2,0,1,PROPS[prop]);
 if(!no){for(const d of[-1,1]){curve([[d*4,top+3],[d*7,top-9],[d*14,top-11]],C.ink,2.2);ell(d*14.5,top-11,2.3);fill(C.ink)}
  ell(0,cy,rx,ry);inkd(B,[-rx,cy-ry,rx,cy+ry],{w:2.6,from:.66});
  /* rings of the belly */
  g.save();ell(0,cy,rx-1,ry-1);g.clip();for(let i=0;i<3;i++)curve([[-rx,cy+4+i*6],[0,cy+9+i*6.4],[rx,cy+4+i*6]],shade(B,-.34),1.7);g.restore();
  if(f.r===2){star(-rx*.1,cy+11,5.4,.46);inkd(C.gold,0,{w:1.5})}}
 else{curve([[-rx,cy+8],[0,cy+18],[rx,cy+8]],C.ink,1.8);g.setLineDash([3,4]);ell(0,cy,rx,ry);pen(1.8);g.setLineDash([])}
 if(!no)face(fc,sh===0?6.4:7.6,cy-6,mood);
 at(0,top+3.5,0,sh===0?.88:1.02,HATS[hat]||HATS.none);
 for(let i=0;i<2;i++){const d=i?1:-1,h=q.h[i],s=[d*rx*.86,cy+1],m=[(s[0]+h[0])/2+d*5,(s[1]+h[1])/2+2];curve([s,m,h],C.ink,6);curve([s,m,h],shade(B,-.06),2.8);if(i&&held&&!TWOHAND[prop])at(h[0],h[1]-2,0,.95,PROPS[prop]);ell(h[0],h[1],4.3);inkd(C.white,0,{w:1.8})}};
const fleaPic=(id,pose='stand',mood='')=>{const f=FL[id];return spr('f'+id+pose+mood,120,150,60,122,()=>drawFlea(f,pose,mood))};
/* a flea on a canvas of its own, for lists and cards */
const fleaIcon=(id,px,pose='hold',dark)=>{const o=g,D=Math.min(2,(window.devicePixelRatio||1)*BIG),c=canvas(px*D,px*D);g=c.getContext('2d');const k=px*D/112;g.scale(k,k);g.translate(54,100);if(dark){drawFlea({look:['ink',FL[id].look[1],FL[id].look[2],'none','none'],r:0},'stand');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#c9b590';g.fillRect(0,0,c.width,c.height)}else drawFlea(FL[id],pose==='hold'&&FL[id].look[3]==='none'?'stand':pose,'');g=o;c.style.width=c.style.height=px+'px';return c};

/* ---- Madame Thump, a stag beetle, and her mallet ---- */
const thump=(a,sq,mallet)=>{/* a: how far the mallet is up, 1 up, 0 down on the pad */
 g.save();g.scale(1+sq*.05,1-sq*.06);
 for(const[x,y,e]of[[-14,-24,-24],[16,-24,26]]){line([[x,y],[e,-13],[e*.9,0]],C.ink,9);line([[x,y],[e,-13],[e*.9,0]],'#5a3a3c',4.6);blob([[e-9,-4],[e+7,-4],[e+8,2],[e-11,2]]);inkd(C.ink,0,{w:1})}
 blob([[-28,-30],[-29,-66],[-14,-88],[14,-88],[30,-66],[29,-30],[14,-14],[-14,-14]]);inkd('#7c2f2a',[-28,-88,30,-14],{w:3});line([[0,-86],[0,-18]],C.ink,2);
 /* leotard and medal */
 blob([[-28,-46],[0,-38],[29,-46],[29,-30],[14,-14],[-14,-14],[-28,-30]]);inkd(C.cream,0,{w:2.4});for(let i=-2;i<3;i++)line([[i*11,-42+abs(i)*-1],[i*8,-16]],C.red,4);
 /* head and horns */
 for(const d of[-1,1]){g.beginPath();g.moveTo(d*8,-104);g.bezierCurveTo(d*34,-112,d*30,-142,d*10,-140);g.bezierCurveTo(d*20,-134,d*22,-122,d*12,-116);g.closePath();inkd('#5a2320',0,{w:2.4})}
 ell(0,-96,19,15);inkd('#7c2f2a',[-19,-111,19,-81],{w:2.8});for(const d of[-1,1]){ell(d*8,-98,5.6,6);fill(C.white);pen(1.8);ell(d*8-1.5,-96.5,2.6);fill(C.ink);line([[d*3,-105],[d*13,-107]],C.ink,2.6);ell(d*13,-90,3);fill('rgba(231,157,133,.9)')}curve([[-5,-88],[0,-85],[5,-88]],C.cream,2.2);g.restore()};
const MALLET={m0:['#c79a66',15,24],m1:[C.pink,22,30],m2:['#6d6a70',14,26],m3:[C.teal,14,34],m4:['#7a9a52',19,26],m5:[C.gold,19,32]};
const mallet=id=>{const[c,r,w]=MALLET[id];line([[0,0],[0,-66]],C.ink,8);line([[0,0],[0,-66]],C.sand,4.2);box(-w,-66-r*1.6,w*2,r*1.9,id==='m1'?12:4);inkd(c,[-w,-66-r*1.6,w,-66+r*.3],{w:2.8,dk:id==='m5'?C.dgold:0});if(id==='m3')for(const d of[-1,1]){star(d*20,-72,6);fill(C.cream)}if(id==='m5'){star(0,-76,9);fill(C.cream)}if(id==='m0')line([[-w+5,-88],[-w+5,-64]],C.dwood,2);if(id==='m4')for(let i=0;i<3;i++){ell(-12+i*12,-78,3.4);fill(C.cream)}if(id==='m2')for(const d of[-1,1])line([[d*(w-6),-86],[d*(w-6),-64]],C.ink,2)};

/* ---- things in the air ---- */
const BAL=[C.red,C.teal,C.cream];
const ART={
 hoop0:[110,56,55,28,()=>{/* back half */g.beginPath();g.ellipse(0,0,42,15,0,Math.PI,TAU);pen(12);g.beginPath();g.ellipse(0,0,42,15,0,Math.PI,TAU);pen(7,C.dred)}],
 hoop1:[110,56,55,28,()=>{g.beginPath();g.ellipse(0,0,42,15,0,0,Math.PI);pen(12);g.beginPath();g.ellipse(0,0,42,15,0,0,Math.PI);pen(7.4,C.red);for(let i=0;i<7;i++){const a=.2+i*.44;g.beginPath();g.ellipse(0,0,42,15,0,a,a+.2);g.lineCap='butt';g.lineWidth=7.4;g.strokeStyle=C.cream;g.stroke()}for(const d of[-1,1]){star(d*43,0,8.5);inkd(C.cream,0,{w:2})}}],
 bal0:null,bal1:null,bal2:null,
 tic:[44,30,22,15,()=>at(0,0,-.22,1,()=>{g.beginPath();g.moveTo(-15,-8);g.lineTo(15,-8);g.arc(15,-1,3.4,-Math.PI/2,Math.PI/2,true);g.lineTo(15,8);g.lineTo(-15,8);g.arc(-15,-1,3.4,Math.PI/2,-Math.PI/2,true);g.closePath();inkd(C.red,0,{w:2.2});box(-9,-5,18,10);pen(1.2,C.cream);star(0,.3,4.4);fill(C.cream)})],
 help:[96,130,48,56,()=>{line([[0,38],[0,62]],C.ink,2);blob([[-36,-4],[-30,-38],[0,-50],[30,-38],[36,-4],[14,34],[0,40],[-14,34]]);inkd(C.red,[-36,-48,36,38],{w:3});poly([[-6,40],[6,40],[0,33]]);inkd(C.red,0);star(0,-10,17);fill(C.cream);curve([[-24,-14],[-22,-30],[-10,-38]],C.white,3.4)}],
 box:[70,96,35,60,()=>{for(const x of[-24,0,24])line([[x,-28],[0,0]],C.ink,1.6);blob([[-31,-26],[-24,-48],[0,-57],[24,-48],[31,-26],[15,-31],[0,-26],[-15,-31]]);inkd(C.cream,0,{w:2.4});blob([[-10,-29],[-9,-50],[0,-57],[9,-50],[10,-29],[0,-26]]);inkd(C.red,0,{w:1.8});MB(0,12,1)}],
 jar:[50,56,25,32,()=>PROPS.jar()],
 star:[60,60,30,30,()=>{for(let i=0;i<8;i++){const a=i*TAU/8;line([[cos(a)*17,sin(a)*17],[cos(a)*(i%2?22:26),sin(a)*(i%2?22:26)]],C.cream,2)}star(0,0,15,.5);inkd(C.cream,[-14,-14,14,14],{w:2.2,dk:C.pink});ell(-3.4,-1,1.4);fill(C.ink);ell(3.4,-1,1.4);fill(C.ink);curve([[-3,3],[0,5.4],[3,3]],C.ink,1.5)}],
 lamp0:[60,76,30,44,()=>{line([[0,-40],[0,-22]],C.ink,2);LAN('#5b5a72')}],
 lamp1:[60,76,30,44,()=>{line([[0,-40],[0,-22]],C.ink,2);LAN('#ffe7a0')}],
 cog:[110,110,55,55,()=>{g.beginPath();for(let i=0;i<40;i++){const a=i*TAU/40,r=i%4<2?46:36;g[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}g.closePath();inkd('#d3965a',[-44,-44,44,44],{w:3});ell(0,0,24);inkd('#a8693f',[-24,-24,24,24],{w:2.4});for(let i=0;i<5;i++){const a=i*TAU/5;ell(cos(a)*14,sin(a)*14,4.6);inkd(C.dwood,0,{w:1.6})}ell(0,0,5);inkd(C.cream,0,{w:2})}],
 pend:[80,80,40,40,()=>{ell(0,0,29);inkd('#d3965a',[-29,-29,29,29],{w:3});ell(0,0,20);inkd(C.cream,0,{w:2});for(let i=0;i<12;i++){const a=i*TAU/12;line([[cos(a)*15,sin(a)*15],[cos(a)*18,sin(a)*18]],C.ink,1.8)}line([[0,0],[0,-13]],C.ink,2.6);line([[0,0],[8,4]],C.ink,2.6)}],
 kite:[120,190,60,60,()=>{curve([[0,48],[26,76],[-12,92],[6,122]],C.ink,2);for(const[x,y,a]of[[13,68,.6],[-1,90,-.5],[3,113,.4]])at(x,y,a,1,()=>{for(const d of[-1,1]){poly([[0,0],[d*11,-6],[d*11,6]]);inkd(C.cream,0,{w:1.6})}});poly([[0,-54],[40,-10],[0,50],[-40,-10]]);inkd(C.cream,0,{w:3});poly([[0,-54],[40,-10],[0,-10]]);inkd(C.red,0,{w:2});poly([[0,50],[-40,-10],[0,-10]]);inkd(C.teal,0,{w:2});for(const d of[-1,1]){ell(d*11,-6,5);fill(C.white);pen(1.7);ell(d*11,-5,2);fill(C.ink)}curve([[-9,9],[0,16],[9,9]],C.ink,2.4)}],
 gull0:[130,80,65,42,()=>GULL(0)],gull1:[130,80,65,42,()=>GULL(1)],
 moth:[90,70,45,35,()=>{for(const d of[-1,1]){blob([[0,-4],[d*20,-26],[d*39,-16],[d*32,4],[d*12,8]]);inkd('#b9a58c',[d<0?-38:0,-26,d<0?0:38,8],{w:2.4});ell(d*24,-10,5);inkd('#6b5748',0,{w:1.4});blob([[0,2],[d*15,8],[d*20,24],[d*8,22]]);inkd('#a48f77',0,{w:2.2})}ell(0,2,7,14);inkd('#e6d5bb',[-7,-12,7,16],{w:2.2});for(const d of[-1,1]){ell(d*4,-8,3.7);fill(C.white);pen(1.5);ell(d*4,-7,1.6);fill(C.ink);curve([[d*2,-12],[d*4,-22],[d*12,-24]],C.ink,1.8)}}]};
const MB=(x,y,k,gold)=>at(x,y,0,k,()=>{box(-23,-12,46,26,2);inkd(C.sand,[-23,-12,23,14],{w:2.6});box(-19,-9,38,20,1);inkd(gold?C.gold:C.red,0,{w:1.6});star(0,1,7.4);fill(C.cream);box(-23,9.4,46,4.6);inkd('#5a4853',0,{w:1.6})});
const LAN=c=>{blob([[-19,-8],[-12,-23],[12,-23],[19,-8],[12,22],[-12,22]]);inkd(c,0,{w:2.6});for(const x of[-7,7])curve([[x*.8,-22],[x*1.7,0],[x*.8,22]],C.ink,1.6);box(-13,-27,26,7,2);inkd(C.red,0);box(-10,19,20,6,2);inkd(C.red,0);ell(-5,-3,1.9);fill(C.ink);ell(5,-3,1.9);fill(C.ink);curve([[-4,4],[0,7],[4,4]],C.ink,1.8)};
const GULL=(w,hat)=>{/* opinions included */poly([[-34,2],[-54,-2],[-50,8],[-30,12]]);inkd(C.white,0,{w:2.2});blob([[-36,2],[-22,-14],[10,-14],[30,-6],[22,12],[-10,17]]);inkd(C.white,[-34,-14,28,16],{dk:C.grey,w:2.8});ell(32,-10,13,12);inkd(C.white,0,{w:2.6});g.beginPath();g.rect(18,-6,16,8);g.fillStyle=C.white;g.fill();poly([[42,-13],[61,-7],[42,-2]]);inkd('#e2733a',0,{w:2.2});line([[43,-7],[56,-7]],C.ink,1.5);ell(35,-13,4.6);fill(C.white);pen(1.7);ell(36.6,-12.4,1.9);fill(C.ink);line([[29,-19],[40,-16]],C.ink,2.8);
 if(w){blob([[-16,-4],[-22,-36],[-6,-38],[14,-10],[8,2]]);inkd('#8d9a9e',[-20,-38,12,0],{w:2.6})}else{blob([[-18,-2],[-30,26],[-14,32],[12,8],[10,-4]]);inkd('#8d9a9e',[-28,-2,12,30],{w:2.6})}};
for(let i=0;i<3;i++)ART['bal'+i]=[64,92,32,36,()=>{curve([[0,26],[5,38],[-2,52]],C.ink,1.8);blob([[-24,-2],[-20,-25],[0,-33],[20,-25],[24,-2],[9,22],[0,26],[-9,22]]);inkd(BAL[i],[-24,-32,24,26],{w:2.6});poly([[-5,29],[5,29],[0,23]]);inkd(BAL[i],0,{w:2});curve([[-15,-8],[-14,-19],[-6,-25]],C.white,3)}];
const pic=k=>{const a=ART[k];return spr(k,...a)};
/* clothes on the washing lines */
const CLOTH=[()=>{poly([[-46,0],[46,0],[44,58],[-44,55]]);inkd(C.white,[-46,0,46,58],{dk:C.blue});for(let i=0;i<3;i++)line([[-43,14+i*14],[43,15+i*14]],C.pink,4)},
 ()=>{poly([[-22,0],[22,0],[38,16],[27,26],[20,20],[20,60],[-20,60],[-20,20],[-27,26],[-38,16]]);inkd(C.red,[-36,0,36,60]);line([[0,0],[0,60]],C.ink,1.5);for(let i=0;i<3;i++){ell(4,18+i*14,2);fill(C.cream)}},
 ()=>{for(const x of[-28,-4,20]){blob([[x-6,0],[x+7,0],[x+7,30],[x+20,40],[x+12,50],[x-6,40]]);inkd(x<-10?C.teal:x<10?C.cream:C.pink,[x-6,0,x+18,48],{w:2.2})}},
 ()=>{blob([[-26,0],[26,0],[31,34],[16,44],[3,30],[-3,30],[-16,44],[-31,34]]);inkd(C.white,[-30,0,30,44],{dk:C.pink});for(const[x,y]of[[-14,12],[8,10],[-5,22],[18,25],[-20,28]]){ell(x,y,3);fill(C.red)}}];
const clothPic=i=>spr('cloth'+i%4,110,76,55,8,()=>{CLOTH[i%4]();for(const d of[-1,1]){box(d*20-2.6,-6,5.2,13,1);inkd(C.sand,0,{w:1.5})}});
const fogPic=(w,h,k)=>spr('fog'+k+(w/8|0),w*2+30,h*2+44,w+15,h+22,()=>{const n=Math.max(3,Math.round(w/18)),p=[];for(let i=0;i<=n;i++)p.push([-w+i*2*w/n,-h-8+sin(i*2.3)*9]);p.push([w+8,0]);for(let i=n;i>=0;i--)p.push([-w+i*2*w/n,h+6+sin(i*1.7)*6]);p.push([-w-8,0]);blob(p);inkd(k?'#9c97a8':'#c9c3bd',[-w,-h-10,w,h+10],{w:2.8,from:.35,dk:k?'#5c5568':'#8b857f'})});
/* painted walls of the painted sky */
const FLATS=[()=>{for(let i=0;i<7;i++){ell(-260+i*86,8,58,26);inkd('#f7efe0',0,{w:2})}},()=>{for(let i=0;i<12;i++){poly([[-290+i*52,26],[-264+i*52,-20-(i%3)*7],[-238+i*52,26]]);inkd(i%2?'#7fa88a':'#5f8f80',0,{w:2})}},()=>{for(let i=0;i<9;i++){star(-280+i*70,-4+(i%2)*9,12);inkd(C.cream,0,{w:1.8})}},()=>{for(let i=0;i<8;i++){curve([[-300+i*80,8],[-280+i*80,-14],[-260+i*80,8]],'#fff7e2',5);curve([[-260+i*80,8],[-240+i*80,24],[-220+i*80,8]],'#fff7e2',5)}}];
const flatPic=(i,d)=>spr('flat'+i+d,330,84,d<0?325:5,42,()=>{g.save();box(d<0?-320:0,-30,320,60,3);g.clip();g.fillStyle=['#e58f76','#a8d0c4','#4d7396','#3d8b86'][i];g.fillRect(-330,-40,660,80);FLATS[i]();g.restore();box(d<0?-320:0,-30,320,60,3);pen(3.2);line([[d<0?-6:6,-30],[d<0?-6:6,30]],C.sand,6);for(let k=0;k<4;k++)line([[d*(40+k*80),-30],[d*(40+k*80),-38]],C.dwood,3)});
/* ---------- places */
/* up, down, rays, far things, tower */
const PAL=[['#7fbcb4','#f6e2b6','#fff3d0','#5f9c97','#b9743f'],['#5fa9ae','#d9ebcf','#eef6df','#3f888c','#8c6b4c'],['#e98d6c','#fae0b0','#fff0cd','#c4694d','#8a4f3a'],['#8fa3bd','#f0dcd6','#fdf0ea','#7286a3','#6b6f86'],['#4b3154','#c0685c','#e08c70','#38233f','#2b1c33'],['#5d7a55','#e9d79a','#fbf0c4','#486243','#6d4a2c'],['#161b38','#2f3a63','#3c4a7a','#0e1228','#4a5480'],['#e58f76','#8fd0cd','#bfe6de','#c96f58','#b7805a'],['#1d1a45','#6b4f86','#8b6ba0','#2c2660','#8a76a8']];
const blend=(i,k)=>{const a=PAL[i],b=PAL[Math.min(8,i+1)];return k<=0?a:a.map((c,q)=>mix(c,b[q],k))};
const palAt=h=>{const i=skyAt(h),t=SKIES[i].top;return blend(i,i<8?clamp((h-(t-9))/9,0,1):0)};
/* far away things, two or three for each sky */
const cloudPath=(x,y,k)=>{blob([[-60,8],[-50,-10],[-28,-14],[-14,-30],[14,-30],[28,-15],[52,-10],[60,8],[30,14],[-30,14]].map(([a,b])=>[x+a*k,y+b*k]))};
const FAR=[
 [()=>{cloudPath(0,0,1);inkd(C.cream,[-60,-28,60,14],{w:1.6,dk:'#b7a988'})},()=>{for(let i=0;i<4;i++)curve([[-40+i*24,(i%2)*12],[-32+i*24,-9+(i%2)*12],[-24+i*24,(i%2)*12]],C.ink,2)}],
 [()=>{cloudPath(0,0,.8);inkd(C.white,[-50,-24,50,12],{w:1.6,dk:'#9dbdb5'})},()=>{curve([[-80,-6],[0,16],[80,-6]],C.ink,1.6);for(let i=0;i<5;i++)at(-52+i*26,2+(i===2?5:i%4?4:0),0,.32,CLOTH[i%4])}],
 [()=>{cloudPath(0,0,1.1);inkd('#fde8c8',[-66,-32,66,16],{w:1.6,dk:'#dd9c78'})},()=>at(0,0,0,.42,()=>GULL(1)),()=>at(0,0,.2,.45,()=>ART.kite[4]())],
 [()=>{cloudPath(0,0,1.4);inkd('#fbeee9',[-84,-42,84,20],{w:2,dk:'#9aa8bf'})},()=>{box(-13,-20,26,54);inkd('#8c94aa',[-13,-20,13,34],{w:2});blob([[-26,-24],[-12,-42],[10,-40],[26,-26],[10,-18],[-12,-18]]);inkd('#fbeee9',0,{w:2})}],
 [()=>{cloudPath(0,0,1.4);inkd('#5d3f63',[-84,-42,84,20],{w:2,dk:'#2b1a33'})},()=>{poly([[8,-50],[-18,6],[-1,4],[-14,50],[20,-10],[2,-8],[22,-50]]);inkd('#f2d9b5',0,{w:2})}],
 [()=>{ell(0,0,40);inkd('#d8c88c',[-40,-40,40,40],{w:2,dk:'#8d8a55'});ell(0,0,31);pen(1.6);for(let i=0;i<12;i++){const a=i*TAU/12;line([[cos(a)*25,sin(a)*25],[cos(a)*29,sin(a)*29]],C.ink,2)}line([[0,0],[-9,-19]],C.ink,3);line([[0,0],[16,6]],C.ink,2)},()=>at(0,0,.3,.6,()=>ART.cog[4]())],
 [()=>{cloudPath(0,0,1);inkd('#28315a',[-60,-28,60,14],{w:1.6,dk:'#131833'})},()=>{for(const[x,y,r]of[[-30,-10,3],[4,12,4],[34,-20,2.6],[20,24,2]]){star(x,y,r*1.6);fill('#8f9cc9')}}],
 [()=>{box(-46,-30,92,60,2);inkd('#f3b69c',0,{w:2.6});cloudPath(0,4,.6);inkd(C.cream,0,{w:1.8});line([[0,-30],[0,-66]],C.dwood,2)},()=>{curve([[-60,-14],[0,-28],[60,-10]],'#f7d7bf',13);curve([[-50,8],[0,-4],[54,12]],'#f7d7bf',9);at(66,-8,.8,.8,PROPS.brush)}],
 [()=>{star(0,0,9,.36,4);fill('#cdbde0');star(-46,20,5,.36,4);fill('#a896c4');star(40,-26,6,.36,4);fill('#a896c4')},()=>{ell(0,0,26);fill('#7f649b');ell(0,0,26);pen(1.4,'#cdbde0');g.save();g.scale(1,.3);ell(0,0,44);g.restore();pen(1.6,'#cdbde0')}]];
const farPic=(i,k)=>spr('far'+i+'_'+k,190,150,95,75,FAR[i][k]);
/* the tower: one piece for each sky, made of what was lying about there */
const TW=30;
const towerPic=i=>spr('tow'+i,96,122,48,1,()=>{const c=PAL[i][4],bg=PAL[i][1],a=mix(c,bg,i===6?.1:.42),b=mix(c,bg,i===6?.3:.6),k=mix(C.ink,bg,.45);
 for(const[p,q]of[[-1,1],[1,-1]])line([[p*TW,0],[q*TW,60],[p*TW,120]],k,6.4),line([[p*TW,0],[q*TW,60],[p*TW,120]],b,3.2);
 for(const d of[-1,1]){line([[d*TW,-2],[d*TW,124]],k,10);line([[d*TW,-2],[d*TW,124]],a,6);if(i===0)ell(d*TW,60,5),fill(mix(C.red,bg,.3));if(i===1){box(d*TW-4,48,8,24,1);fill(mix(C.sand,bg,.2))}for(let y=6;y<120;y+=9)line([[d*TW+1,y],[d*TW+2.6,y+4]],k,1)}
 line([[-TW-6,60],[TW+6,60]],k,6);line([[-TW-6,60],[TW+6,60]],a,3);if(i===7)for(const d of[-1,1]){star(d*TW,20,5);fill(C.cream)}});
const signPic=n=>spr('sign'+n,64,34,32,17,()=>{box(-24,-12,48,24,3);inkd(C.sand,[-24,-12,24,12],{w:2.4,sp:3.6});txt(n,0,1,16,C.ink,{max:40})});
/* ---- the pier ---- */
const tentPic=()=>spr('tent',250,230,125,226,()=>{const n=8,w=108;for(let i=0;i<n;i++){const x0=-w+i*2*w/n,x1=-w+(i+1)*2*w/n;g.beginPath();g.moveTo(0,-190);g.quadraticCurveTo(x0*.35,-120,x0,-96);g.lineTo(x1,-96);g.quadraticCurveTo(x1*.35,-120,0,-190);g.closePath();fill(i%2?C.cream:C.red)}
 g.beginPath();g.moveTo(0,-190);g.quadraticCurveTo(-w*.35,-120,-w,-96);g.lineTo(w,-96);g.quadraticCurveTo(w*.35,-120,0,-190);pen(3);
 for(let i=0;i<n;i++){const x0=-92+i*184/n;box(x0,-96,184/n,98);fill(i%2?C.red:C.cream)}g.save();box(-92,-96,184,98);g.clip();for(let y=-92;y<2;y+=4)line([[40+6*sin(y),y],[94,y]],'rgba(60,20,20,.35)',1.4);g.restore();box(-92,-96,184,98);pen(3);
 for(let i=0;i<n;i++){const x0=-w+i*2*w/n,e=2*w/n;g.beginPath();g.moveTo(x0,-97);g.lineTo(x0+e,-97);g.arc(x0+e/2,-97,e/2,0,Math.PI);g.closePath();inkd(i%2?C.red:C.cream,0,{w:1.8})}
 g.beginPath();g.moveTo(-30,2);g.quadraticCurveTo(-22,-50,0,-66);g.quadraticCurveTo(22,-50,30,2);g.closePath();inkd('#3a1c22',0);line([[0,-190],[0,-218]],C.ink,3);poly([[0,-218],[26,-211],[0,-203]]);inkd(C.teal,0,{w:2})});
const drumPic=(w,h)=>spr('drum'+w+'_'+h,w+14,h+16,w/2+7,h+7,()=>{poly([[-w/2,-h],[w/2,-h],[w/2-3,0],[-w/2+3,0]]);inkd(C.red,[-w/2,-h,w/2,0],{w:2.4});const n=Math.round(w/16);for(let i=0;i<n;i++){const x=-w/2+i*w/n,e=w/n;poly([[x+1,-h+2],[x+e-1,-h+2],[x+e/2,-1]]);fill(C.cream)}poly([[-w/2,-h],[w/2,-h],[w/2-3,0],[-w/2+3,0]]);pen(2.2);ell(0,-h,w/2+3,5);inkd(C.cream,0,{w:2.2})});
const deckPic=()=>spr('deck',408,480,4,8,()=>{g.fillStyle=C.wood;g.fillRect(-4,0,408,240);for(let i=0;i<9;i++){g.fillStyle=i%2?'#b2733f':'#9d6137';g.fillRect(-4,i*0,408,0)}box(-6,0,412,15);inkd('#c58a55',0,{w:2.6});for(let x=8;x<400;x+=31){line([[x,2],[x,14]],C.dwood,1.8);ell(x+6,7,1.3);fill(C.ink)}
 g.fillStyle='#2c5a63';g.fillRect(-4,17,408,470);for(let x=22;x<400;x+=71){box(x,16,17,470);inkd(C.dwood,[x,16,x+17,470],{w:2.4,sp:5})}for(let y=40;y<470;y+=62)line([[-4,y],[404,y+26]],C.ink,9),line([[-4,y],[404,y+26]],C.dwood,5)});
/* small folk who came to watch */
const CROWD=[()=>{ell(0,-10,9,10);inkd('#4b3a3f',0,{w:1.8});line([[-3,-19],[-9,-29]],C.ink,1.8);line([[3,-19],[9,-29]],C.ink,1.8)},()=>{ell(0,-9,12,9);inkd(C.red,0,{w:1.8});line([[0,-18],[0,-1]],C.ink,1.8);ell(-5,-10,2);fill(C.ink);ell(6,-9,2);fill(C.ink);ell(0,-19,5);inkd(C.ink,0,{w:1})},()=>{ell(0,-10,8,11);inkd('#7a9a52',0,{w:1.8});line([[-3,-20],[-12,-31]],C.ink,1.8);line([[3,-20],[11,-32]],C.ink,1.8);box(-7,-28,13,9,1);inkd(C.ink,0,{w:1})},()=>{ell(0,-9,10,9);inkd(C.sand,0,{w:1.8});for(let i=-1;i<2;i++)line([[i*5,-16],[i*5,-3]],C.dwood,2.2);blob([[-11,-17],[0,-22],[11,-17],[0,-15]]);inkd(C.cream,0,{w:1.6})}];
const crowdPic=i=>spr('crowd'+i,34,46,17,40,()=>{CROWD[i]();for(const d of[-1,1]){ell(d*3.4,-13,2.8);fill(C.white);pen(1.1);ell(d*3.4,-14,1.2);fill(C.ink)}});
const padPic=()=>spr('pad',130,46,65,20,()=>{for(let i=0;i<4;i++)curve([[-24,20-i*5],[0,24-i*5],[24,17-i*5]],C.ink,5),curve([[-24,20-i*5],[0,24-i*5],[24,17-i*5]],C.grey,2.4)});
const buttonPic=()=>spr('button',100,34,50,17,()=>{ell(0,3,42,11);inkd(C.dred,0,{w:2.6});ell(0,-1,42,11);inkd(C.red,[-42,-12,42,10],{w:2.4});ell(0,-1,30,7);pen(2,C.dred);for(const[x,y]of[[-7,-3],[7,-3],[-7,1.4],[7,1.4]]){ell(x,y,2.6,1.5);fill(C.ink)}});
const bellPic=()=>spr('bell',110,96,55,34,()=>{line([[0,-28],[0,-12]],C.ink,5);blob([[-36,40],[-30,34],[-24,-2],[0,-20],[24,-2],[30,34],[36,40],[0,46]]);inkd('#d3965a',[-32,-16,33,44],{w:3.4});line([[-29,30],[29,30]],C.ink,2.4);ell(0,47,7);inkd(C.dwood,0,{w:2.4})});
const HILL=[()=>{},0];
const DECOS={/* drawn with their feet at 0,0 */
 flags(t){},bulbs(){},
 cart(){box(-24,-34,48,26,2);inkd(C.pink,[-24,-34,24,-8]);for(const x of[-14,14]){ell(x,-6,8);inkd(C.cream,0);ell(x,-6,2);fill(C.ink)}for(const x of[-22,22])line([[x,-34],[x,-62]],C.ink,3);for(let i=0;i<4;i++){box(-28+i*14,-70,14,12);inkd(i%2?C.red:C.cream,0,{w:1.8})}box(-10,-46,20,14,1);inkd(C.white,[-10,-46,10,-32],{dk:C.blue});txt('SUGAR',0,-20,11,C.cream)},
 horses(t){const k=t*.8;ell(0,-6,46,9);inkd(C.teal,0);line([[0,-6],[0,-86]],C.ink,8);line([[0,-6],[0,-86]],C.cream,4);for(let i=0;i<4;i++){const a=k+i*TAU/4,x=cos(a)*34,y=-26+sin(k*3+i*2)*5;if(sin(a)<-.2)HORSE(x,y,i,.8)}for(let i=0;i<4;i++){const a=k+i*TAU/4,x=cos(a)*34,y=-26+sin(k*3+i*2)*5;if(sin(a)>=-.2)HORSE(x,y,i,1)}blob([[-54,-72],[0,-104],[54,-72],[0,-66]]);inkd(C.red,0,{w:2.6});for(let i=-2;i<3;i++){poly([[i*20-8,-73],[i*20+8,-73],[i*20,-63]]);inkd(C.cream,0,{w:1.5})}},
 wheel(t){at(0,-74,t*.22,1,()=>{ell(0,0,60);pen(7);ell(0,0,60);pen(3,C.cream);for(let i=0;i<8;i++){const a=i*TAU/8;line([[0,0],[cos(a)*60,sin(a)*60]],C.ink,1.8)}});for(let i=0;i<8;i++){const a=t*.22+i*TAU/8;at(cos(a)*60,-74+sin(a)*60,0,1,()=>{box(-8,0,16,11,3);inkd(i%2?C.red:C.teal,0,{w:1.8})})}ell(0,-74,7);inkd(C.red,0);line([[-28,0],[0,-74],[28,0]],C.ink,5);line([[-28,0],[0,-74],[28,0]],C.sand,2.4)},
 brass(){line([[0,0],[0,-34]],C.ink,6);blob([[-8,-34],[-14,-56],[-44,-78],[-6,-86],[14,-50],[8,-34]]);inkd('#d3965a',[-40,-84,14,-34],{w:2.8});ell(-26,-83,21,7,-.2);inkd('#7a4a24',0,{w:2.6})},
 ship(){blob([[-60,-14],[-52,8],[48,8],[62,-16],[0,-8]]);inkd(C.ink,0,{w:2});line([[-54,0],[54,-1]],C.red,3.4);box(-32,-26,58,14,2);inkd(C.cream,0);for(let i=0;i<5;i++){ell(-24+i*11,-19,2.3);fill(C.ink)}for(const x of[-14,10]){box(x,-50,12,25);inkd(C.red,0);line([[x,-44],[x+12,-44]],C.ink,4)}}};
const HORSE=(x,y,i,k)=>{line([[x,-72],[x,-8]],C.ink,2.4);at(x,y,0,k*.95,()=>{blob([[-13,4],[-12,-8],[4,-7],[9,-20],[19,-15],[17,-10],[12,-9],[10,5],[13,13],[7,13],[4,6],[-6,6],[-10,14],[-15,13]]);inkd([C.cream,C.pink,C.sand,C.cream][i],0,{w:2});if(i===3){blob([[8,-20],[2,-12],[7,-8]]);fill(C.dwood)}ell(13,-15,1.4);fill(C.ink)})};
/* ---- what sits in the way. 0,0 is the middle of its underside ---- */
const bigFace=(x,y,k,m)=>at(x,y,0,k,()=>{for(const d of[-1,1]){if(m==='sleep'){curve([[d*19-9,0],[d*19,7],[d*19+9,0]],C.ink,3.4)}else{ell(d*18,0,10.5,12);fill(C.white);pen(2.6);ell(d*18-1,m==='ow'?0:4,m==='ow'?2.6:4.4);fill(C.ink);line(m==='ow'?[[d*8,-19],[d*29,-15]]:[[d*7,-10],[d*29,-19]],C.ink,4)}}if(m==='ow'){ell(0,21,6,8);fill(C.ink)}else curve([[-13,22],[0,15],[13,22]],C.ink,3.4)});
const GART=[
 [350,330,175,316,()=>{poly([[-14,-16],[14,-16],[0,-32]]);inkd(C.dred,0,{w:3});blob([[-120,-150],[-112,-258],[0,-304],[112,-258],[120,-150],[62,-48],[0,-22],[-62,-48]]);inkd(C.red,[-118,-300,118,-24],{w:4,sp:5});curve([[-90,-180],[-86,-250],[-40,-276]],C.white,7);txt('BUY SOAP',0,-206,34,C.cream,{sh:C.ink})}],
 [400,330,200,316,()=>{line([[-205,-292],[205,-292]],C.ink,3);poly([[-150,-292],[150,-292],[166,-170],[156,-6],[24,-6],[0,-96],[-24,-6],[-156,-6],[-166,-170]]);inkd(C.red,[-160,-292,160,-6],{w:4,sp:5});for(const d of[-1,1]){box(d*90-66,-22,132,18,4);inkd(C.cream,0,{w:3});box(d*110-5,-306,10,28,2);inkd(C.sand,0)}poly([[-62,-210],[62,-210],[70,-116],[-70,-116]]);inkd(C.dred,0,{w:3});for(let i=0;i<14;i++)line([[-150+i*22,-280],[-146+i*22,-270]],C.cream,3)}],
 [320,300,160,286,()=>{at(0,-104,0,2.5,()=>GULL(1));at(76,-168,-.06,2.2,()=>{blob([[-24,2],[-12,-15],[0,-19],[12,-15],[24,2],[0,-3]]);inkd('#3c4f79',[-20,-18,22,2],{w:2.2});curve([[-19,-1],[0,-8],[19,-1]],C.cream,2);star(0,-10,3.4);fill(C.cream)});for(let i=0;i<3;i++){const x=-10+i*17;box(x-4,-92,9,12);inkd([C.red,C.teal,C.pink][i],0,{w:1.6});ell(x,-73,5.4);inkd(C.sand,0,{w:1.8})}}],
 [420,300,210,286,()=>{blob([[-200,-60],[-190,-140],[-120,-160],[-90,-250],[10,-270],[80,-230],[120,-170],[190,-150],[204,-60],[140,-16],[40,-28],[-50,-12],[-140,-20]]);inkd('#d9d2d6',[-200,-266,204,-10],{w:4.4,sp:6,dk:'#8f88a0'})}],
 [400,330,200,316,()=>{box(-190,-250,380,120,8);inkd('#5a3350',[-190,-250,190,-130],{w:4,sp:6});for(let q=0;q<4;q++){const x=-120+q*80;box(x-26,-300+abs(q-1.5)*16,52,290-abs(q-1.5)*16,8);inkd('#a58fb0',[x-26,-300,x+26,-10],{w:3.6,sp:5})}for(const d of[-1,1]){star(d*172,-190,15);inkd(C.cream,0,{w:2.6})}}],
 [360,350,180,336,()=>{ell(0,-190,136);inkd(C.wood,[-136,-326,136,-54],{w:4.4,sp:5});ell(0,-190,108);inkd(C.cream,[-108,-298,108,-82],{w:3,sp:6,dk:'#c9b48a'});['XII','III','VI','IX'].forEach((t,i)=>{const a=-Math.PI/2+i*Math.PI/2;txt(t,cos(a)*82,-190+sin(a)*82,24)});for(let i=0;i<12;i++)if(i%3){const a=i*TAU/12;ell(cos(a)*84,-190+sin(a)*84,4);fill(C.ink)}box(-172,-52,344,20,3);inkd(C.dwood,0,{w:3})}],
 [320,260,160,246,()=>{for(const d of[-1,1]){blob([[0,-130],[d*80,-226],[d*152,-176],[d*126,-90],[d*44,-76]]);inkd('#a8937c',[d<0?-150:0,-226,d<0?0:150,-76],{w:4,sp:5});ell(d*92,-146,22);inkd('#55463d',0,{w:3});ell(d*92,-146,9);fill(C.cream);blob([[0,-100],[d*62,-78],[d*82,-14],[d*30,-20]]);inkd('#947f69',0,{w:3.4})}}],
 [420,330,210,316,()=>{for(let i=0;i<10;i++){const x=-205+i*41;g.beginPath();g.moveTo(x,-316);g.lineTo(x+41,-316);g.lineTo(x+41,-26);g.quadraticCurveTo(x+20,-6,x,-26);g.closePath();inkd(i%2?'#a5301c':C.red,[x,-316,x+41,-8],{w:2.4,sp:6})}line([[-205,-40],[205,-40]],C.cream,7);txt('NO SKY BEYOND',0,-186,34,C.cream,{sh:C.ink,max:300});txt('THIS POINT',0,-146,34,C.cream,{sh:C.ink})}]];
const drawGate=(G,y,t)=>{const i=G.i,sp=gateSpots(G,s),ow=G.hurt>0,sh=ow?sin(t*60)*5:0,x0=(i===0||i===2)&&sp[0]?sp[0].x:i===6?(G.mx||200):200,bob=sin(t*1.7)*4,a=GART[i],S=spr('gate'+i,...a);
 at(x0+sh,y+bob,i===2?sin(t*1.15+1.5)*.06:0,1,()=>{put(S,0,0,0,1,ow?.95:1);
  if(i===0)bigFace(0,-128,1.25,ow?'ow':'');if(i===3){const q=abs(sin(t*.85));bigFace(-10,-165,1.7,ow?'ow':'sleep');if(!ow)txt('z',70,-228-q*20,26,C.ink)}if(i===4){for(let q=0;q<4;q++)bigFace(-120+q*80,-170+abs(q-1.5)*8,.55,ow?'ow':'')}
  if(i===5){const m=G.hp/GATES[5].hp;at(0,-190,-m*TAU/12,1,()=>line([[0,8],[0,-74]],C.ink,7));at(0,-190,-m*.12,1,()=>line([[0,6],[0,-48]],C.ink,10));ell(0,-190,9);inkd(C.red,0,{w:3})}
  if(i===6){ell(0,-96,34,78);inkd('#e6d5bb',[-34,-174,34,-18],{w:4,sp:6});const q=.6+.4*sin(t*4);g.globalAlpha=q;ell(0,-52,26,34);fill('#ffe08a');g.globalAlpha=1;bigFace(0,-142,1.05,ow?'ow':'');for(const d of[-1,1])curve([[d*10,-170],[d*20,-214],[d*52,-216]],C.ink,4)}});
 /* where it can be hurt: always the same sign */
 for(const p of sp){const yy=y+bob-4,q=1+.09*sin(t*7);if(i===5)at(p.x,yy-6,0,1,()=>{box(-24,-34,48,40,3);inkd(C.dwood,0,{w:3});at(0,-6,0,.75,()=>GULL(1))});at(p.x,yy,0,q,()=>{ell(0,0,21);inkd(C.cream,0,{w:3});ell(0,0,14.5);fill(C.red);star(0,.5,9);fill(C.cream)})}
 const n=GATES[i].hp;for(let k=0;k<n;k++){star(200+(k-(n-1)/2)*19,y+34,8);if(k<G.hp)inkd(C.red,0,{w:2.2});else{fill('rgba(36,26,31,.25)')}}};
/* the lamp at the very top, and who keeps it */
const topPic=()=>spr('top',300,240,150,190,()=>{box(-120,0,240,16,2);inkd(C.sand,[-120,0,120,16],{w:3});for(const x of[-96,96])line([[x,16],[x*.4,48]],C.ink,7),line([[x,16],[x*.4,48]],C.sand,3.4);line([[0,0],[0,-108]],C.ink,8);line([[0,0],[0,-108]],C.sand,4);blob([[-26,-112],[-18,-158],[18,-158],[26,-112],[0,-102]]);inkd('#ffe9a8',0,{w:3.4});poly([[-26,-156],[26,-156],[0,-182]]);inkd(C.red,0,{w:3});blob([[0,-148],[8,-130],[0,-116],[-8,-130]]);inkd(C.gold,0,{w:2});for(let i=0;i<4;i++){box(66,-10-i*9,46,9,1);inkd(i%2?C.sand:'#c79a66',0,{w:2})}});
/* ---------- sound: a small steam organ */
let AC=null,OUT=null,MUS=null,muted=false,beat=0,nextB=0,NB=null;
const wake=()=>{if(muted)return;if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{AC=new A()}catch(e){return}const cp=AC.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;cp.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=.55;OUT.connect(cp);MUS=AC.createGain();MUS.gain.value=.34;MUS.connect(OUT);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(AC.state==='suspended'&&!stopped)AC.resume().catch(()=>{})};
const HZ=n=>440*Math.pow(2,(n-69)/12);
const tone=(f,t=0,d=.15,v=.2,ty='triangle',to=0,out)=>{if(!AC||muted)return;const o=AC.createOscillator(),e=AC.createGain(),n=AC.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(30,to),n+d);e.gain.setValueAtTime(0,n);e.gain.linearRampToValueAtTime(v,n+.008);e.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(e);e.connect(out||OUT);o.start(n);o.stop(n+d+.02)};
const noise=(t=0,d=.12,v=.2,f=1800,q=1,to=0)=>{if(!AC||muted)return;const b=AC.createBufferSource(),l=AC.createBiquadFilter(),e=AC.createGain(),n=AC.currentTime+t;b.buffer=NB;b.loop=true;l.type='bandpass';l.frequency.setValueAtTime(f,n);if(to)l.frequency.exponentialRampToValueAtTime(to,n+d);l.Q.value=q;e.gain.setValueAtTime(v,n);e.gain.exponentialRampToValueAtTime(.0008,n+d);b.connect(l);l.connect(e);e.connect(OUT);b.start(n,Math.random()*.5);b.stop(n+d+.02)};
const SCALE=[0,2,4,7,9,12,14,16,19,21,24];
const SND={
 swing(){noise(0,.12,.12,700,1,1500)},hit(q){tone(120+q*50,0,.22,.5,'sine',52);noise(0,.09,.3,900,.8);tone(260,.03,.3,.12,'triangle',720+q*500)},
 perfect(){for(const[i,n]of[79,84,88,91,96].entries())tone(HZ(n),i*.05,.5,.13,'sine');tone(HZ(103),.2,.9,.06,'sine')},
 bell(){for(const[m,v]of[[1,.34],[2.4,.2],[3.9,.12],[5.2,.07]])tone(523*m,0,1.5,v,'sine');noise(0,.25,.3,3400,.7);tone(90,0,.3,.4,'sine',50)},
 hoop(n,c){const k=SCALE[Math.min(10,n-1)]+72;tone(HZ(k),0,.2,.17,'triangle');tone(HZ(k+7),.045,.2,.09,'triangle');if(c)tone(HZ(k+12),.09,.3,.1,'sine')},
 pop(b){noise(0,.05,.32,b?900:1700,.8);tone(b?300:620,0,.09,.16,'square',b?900:1200)},tic(){tone(1320,0,.05,.09,'square');tone(1760,.04,.07,.07,'square')},
 flap(g){noise(0,.16,.24,500,.9,1700);if(g){tone(392,.02,.2,.15,'triangle',784);tone(587,.08,.25,.1,'triangle',1174)}},
 line(){tone(150,0,.3,.26,'sawtooth',420);tone(300,.05,.25,.1,'triangle',900)},gull(){for(let i=0;i<3;i++)tone(1250,i*.1,.09,.1,'sawtooth',760)},
 bump(){tone(180,0,.14,.3,'square',70);noise(0,.07,.2,500,1)},mush(){noise(0,.3,.18,380,.7,200)},zap(){noise(0,.3,.42,2600,.5,300);tone(70,0,.5,.3,'sawtooth',36)},aim(){tone(880,0,.06,.07,'square');tone(880,.12,.06,.07,'square')},
 cog(){for(let i=0;i<4;i++)tone(300+i*80,i*.035,.05,.12,'square')},lamp(){tone(HZ(76),0,.3,.12,'sine');tone(HZ(83),.06,.4,.09,'sine')},star(n){tone(HZ([72,76,79,84,88][n]),0,.7,.17,'sine');tone(HZ([72,76,79,84,88][n]+12),0,.5,.05,'sine')},
 kite(){tone(520,0,.4,.13,'triangle',1040);noise(0,.4,.1,1200,.6,2400)},draft(){noise(0,.7,.13,500,.8,1500)},gate(){tone(110,0,.5,.24,'sawtooth',98);tone(116,0,.5,.2,'sawtooth',104)},
 hurt(){tone(220,0,.2,.3,'square',110);noise(0,.12,.25,700,1);tone(660,.05,.15,.12,'triangle',990)},gone(){[60,64,67,72,76,79,84].forEach((n,i)=>tone(HZ(n),i*.07,.6,.15,i%2?'triangle':'square'));noise(0,.5,.35,1200,.4,200)},
 tip(){tone(700,0,.7,.16,'triangle',160)},drop(){noise(0,.8,.16,2400,.8,400)},catchy(n){tone(HZ(67+SCALE[n%8]),0,.1,.14,'triangle')},home(){[72,76,79].forEach((n,i)=>tone(HZ(n),i*.08,.3,.16,'triangle'))},miss(){tone(140,0,.1,.18,'sine',80)},
 rattle(){for(let i=0;i<4;i++)noise(i*.06,.03,.16,2600,3)},open(r){if(r===2){[72,76,79,84,88,91].forEach((n,i)=>tone(HZ(n),i*.08,.7,.16,'square'));[60,67].forEach(n=>tone(HZ(n),.4,1,.14,'triangle'))}else [67,72,r?79:76].forEach((n,i)=>tone(HZ(n),i*.07,.35,.16,'triangle'))},
 tap(){tone(660,0,.05,.08,'square')},no(){tone(200,0,.09,.13,'square',150)},buy(){tone(784,0,.08,.13,'square');tone(1047,.07,.2,.13,'square')},trick(){[67,71,74,79].forEach((n,i)=>tone(HZ(n),i*.09,.4,.15,'square'))}};
const snd=(k,a,b)=>{if(AC&&!muted&&SND[k])try{SND[k](a,b)}catch(e){}};
/* a waltz that is never quite the same: oom from the bass, pah pah from the pipes, a tune on top. Every sky has its own key and pace */
const CH=[[0,4,7],[5,9,12],[7,11,14],[0,4,7],[9,12,16],[2,5,9],[7,11,14],[0,4,7]],KEY=[60,62,58,65,57,59,54,64,61];let lastN=4,tuneR=rng(7);
const pipe=(n,t,d,v)=>{tone(HZ(n),t,d,v,'triangle',0,MUS);tone(HZ(n+12),t,d*.8,v*.3,'sine',0,MUS)};
const music=()=>{if(!AC||muted||AC.state!=='running')return;const now=AC.currentTime;if(nextB<now-.3)nextB=now+.05;while(nextB<now+.16){const t=nextB-now,air=s.ph==='fly'||s.ph==='tube',i=air?skyAt(s.y/U):0,quiet=air&&i===8||fin,B=60/(quiet?84:air?186+i*3:s.ph==='rain'?200:138),bar=beat/3|0,c=CH[bar%8],k=KEY[quiet?8:i],q=beat%3;
  if(quiet){if(q===0){pipe(k+c[0]-12,t,1.6,.16)}if(tuneR()<.6)pipe(k+c[tuneR()*3|0]+12,t,1.1,.13)}else{const hush=sheetOn||cardOn?.6:1;
  if(q===0)pipe(k+c[0]-24,t,.26,.36*hush);else for(const n of[c[1],c[2]])pipe(k+n-12,t,.13,.12*hush);
  if(tuneR()<(q===0?.92:.62)){const sc=[0,2,4,5,7,9,11,12,14,16];if(q===0){const w=c[tuneR()*3|0];lastN=sc.reduce((b,v,j)=>abs(v-w)+abs(j-lastN)*.6<abs(sc[b]-w)+abs(b-lastN)*.6?j:b,0)}else lastN=clamp(lastN+(tuneR()<.5?-1:1),0,9);pipe(k+sc[lastN]+(air?12:0),t,B*.8,.2*hush);if(air&&tuneR()<.25)pipe(k+sc[lastN]+14,t+B/2,B*.4,.12)}}
  nextB+=B;beat++}};
/* ---------- the page */
const $=i=>document.getElementById(i),KEYNAME='higher-mr-flea-save-1',cv=$('c'),paper=$('p');let calm=false;const mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');if(mq){calm=mq.matches;const f=e=>{calm=e.matches};mq.addEventListener?mq.addEventListener('change',f):mq.addListener&&mq.addListener(f)}
/* a save can be old, cut short or full of nonsense: take what is sound and leave the rest */
const mend=o=>{const m=fresh();if(!o||typeof o!=='object'||o.v!==1)return m;const N=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(Math.floor(v),a,b):d,O=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},A=v=>Array.isArray(v)?v:[];
 m.tix=N(o.tix,0,1e7,0);m.best=N(o.best,0,TOP,0);m.open=N(o.open,0,8,0);m.start=N(o.start,0,m.open,m.open);m.planks=N(o.planks,0,999,0);m.gold=N(o.gold,0,GOLDBY-1,0);m.dull=N(o.dull,0,99,0);m.flights=N(o.flights,0,1e6,0);m.opened=N(o.opened,0,1e6,0);m.dn=N(o.dn,0,999,0);m.lastw=N(o.lastw,0,2,1);m.lastdry=N(o.lastdry,0,1,0);
 for(let i=0;i<8;i++){const v=A(o.hp)[i];if(v!==undefined&&v!==null)m.hp[i]=N(v,i<m.open?0:1,GATES[i].hp,GATES[i].hp)}for(const k in O(o.fleas))if(FL[k])m.fleas[k]=N(o.fleas[k],1,3,1);for(const id of A(o.ring))if(m.fleas[id]&&!m.ring.includes(id)&&m.ring.length<seats(m))m.ring.push(id);if(m.fleas[o.fly])m.fly=o.fly;
 for(const k in O(o.own))if(GE[k])m.own[k]=1;for(const k in m.eq)if(GE[O(o.eq)[k]]&&m.own[o.eq[k]]&&GE[o.eq[k]].s===k)m.eq[k]=o.eq[k];for(const b of A(o.boxes).slice(0,20))if(b&&typeof b==='object')m.boxes.push({sky:N(b.sky,0,8,0),met:O(b.met)});
 for(const d of DARES)if(O(o.did)[d.id])m.did[d.id]=1;for(const id of A(o.dares))if(DARES.some(d=>d.id===id)&&!m.did[id]&&!m.dares.includes(id)&&m.dares.length<3)m.dares.push(id);for(const k in O(o.cnt))m.cnt[k]=N(o.cnt[k],0,1e6,0);for(const t of TRICKS)if(O(o.tricks)[t.id])m.tricks[t.id]=1;for(let i=0;i<9;i++)if(O(o.seen)[i])m.seen[i]=1;
 for(const d of DECO)if(O(o.deco)[d.id])m.deco[d.id]=1;for(const t of TOURS)if(O(o.tour)[t.id])m.tour[t.id]=N(o.tour[t.id],0,TOP,0);for(const k in O(o.met))m.met[k]=1;m.bell=N(o.bell,0,1,0);m.fin=N(o.fin,0,1,0);if(m.open<8)m.fin=0;m.finSeen=m.fin?N(o.finSeen,0,1,0):0;m.read=N(o.read,0,m.open,0);m.jo=m.finSeen?1:0;if(m.finSeen)m.fleas.jo=m.fleas.jo||1;if(m.fin&&TOURS.some(t=>t.id===o.on))m.on=o.on;m.mute=o.mute?1:0;/* closed in the middle of a flight: what it had found is kept */const md=O(o.mid);for(const b of A(md.box).slice(0,8))m.boxes.push({sky:N(b,0,8,0),met:{}});m.tix+=N(md.tix,0,2000,0);return m};
let stored=null;try{stored=JSON.parse(localStorage.getItem(KEYNAME)||'null')}catch(e){}
let s=newGame(mend(stored),(Math.random()*1e9)|0),stopped=true,sheetOn='',cardOn=null,fin=0,wait=false;muted=!!s.m.mute;
function save(){try{s.m.mute=muted?1:0;s.m.mid=s.ph!=='pad'&&s.fl?{box:s.fl.box,tix:s.fl.tix}:null;localStorage.setItem(KEYNAME,JSON.stringify(s.m))}catch(e){}}
/* ---- size ---- */
let VW=390,VH=844,TI=0,BI=0,K=1,DPR=2,RX=0,GY=700,SH=860,SW=400,wide=false,qual=2,SB=790,ST=0;
const sty=(e,o)=>{for(const k in o)e.style[k]=typeof o[k]==='number'?Math.round(o[k]*10)/10+'px':o[k]};
const edge=()=>wide&&RX>40?Math.max(RX*.55,RX-74):0;let BIG=1;const size=()=>{VW=Math.max(280,Page.innerWidth);VH=Math.max(320,Page.innerHeight);const cs=getComputedStyle($('probe'));TI=parseFloat(cs.paddingTop)||0;BI=parseFloat(cs.paddingBottom)||0;wide=VW>VH*.8;const guard=wide?14:46;
 K=wide?Math.min(VH/760,VW/520):VW/400;const free=(VH-TI-BI-guard)/K;if(!wide&&free<520)K*=Math.max(.72,free/520);DPR=Math.min(window.devicePixelRatio||1,qual);const np=K*DPR;if(abs(np-PX)>.01){PX=np;for(const k in SPR)delete SPR[k]}
 cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);SW=VW/K;SH=VH/K;RX=(SW-400)/2;ST=TI/K;SB=(VH-BI-guard)/K;/* in a big window the words, buttons and cards grow along with the picture */BIG=wide?clamp(Math.min(VH/800,VW/1200),1,3):1;const barH=62;GY=SB-barH*BIG/K-30;
 sty($('ui'),{width:VW/BIG,height:VH/BIG});$('ui').style.scale=BIG>1?String(BIG):'';lay(VW/BIG,VH/BIG,TI/BIG,BI/BIG,guard/BIG,barH)};
let sheetH=0;const lay=(VW,VH,TI,BI,guard,barH)=>{const cw=Math.min(VW,460),cx=(VW-cw)/2,top=TI+8,colL=wide?Math.max(0,(RX-edge())*K/BIG):0;sty($('purse'),{left:colL+10,top});$('snd').style.left=(VW-colL-54)+'px';$('snd').style.top=top+'px';sty($('bar'),{left:cx+10,width:cw-20,top:VH-BI-guard-barH+2});sty($('dare'),{left:cx+cw*.13,width:cw*.74,top:top+52});sty($('news'),{left:cx,width:cw,top:top+54});sty($('odds'),{left:cx+cw*.5-150,width:300,top:VH-BI-guard-barH-4});
 const lw=VW>900?Math.min(VW-320,960):cw;sty($('sheet'),{left:(VW-lw)/2+7,width:lw-14,top:TI+7,height:sheetH=VH-TI-BI-guard-12});sty($('card'),{left:cx+20,width:cw-40});centre();if(sheetOn)show(sheetOn,1);grain()};
const centre=()=>{const c=$('card');if(c.hidden)return;c.classList.remove('t1','t2');const lo=(VH-BI-(wide?10:46))/BIG,ti=TI/BIG,mx=lo-ti-12;c.style.maxHeight=mx+'px';for(const k of['t1','t2'])if(c.scrollHeight>mx)c.classList.add(k);sty(c,{top:Math.max(ti+6,(ti+lo)/2-c.offsetHeight/2)})};
/* the paper: specks, worn folds and a printed border. Drawn once, lies over everything */
const grain=()=>{const D=Math.min(DPR,1.5);paper.width=Math.round(VW*D);paper.height=Math.round(VH*D);const o=g;g=paper.getContext('2d');g.scale(D,D);const R=rng(5);for(let i=0;i<VW*VH/420;i++){g.fillStyle=R()<.55?'rgba(60,35,20,.13)':'rgba(255,248,225,.22)';const z=.6+R()*1.5;g.fillRect(R()*VW,R()*VH,z,z*(.6+R()))}
 for(const y of[VH*.33,VH*.67]){g.strokeStyle='rgba(255,248,225,.16)';g.lineWidth=2.4;g.beginPath();g.moveTo(0,y);for(let x=0;x<=VW;x+=26)g.lineTo(x,y+R()*1.6);g.stroke();g.strokeStyle='rgba(50,25,15,.10)';g.lineWidth=1;g.beginPath();g.moveTo(0,y+2);g.lineTo(VW,y+2);g.stroke();for(let i=0;i<14;i++){g.fillStyle='rgba(255,248,225,.35)';g.fillRect(R()*VW,y-1+R()*3,3+R()*9,1.2)}}
 const v=g.createRadialGradient(VW/2,VH*.46,Math.min(VW,VH)*.42,VW/2,VH*.46,Math.hypot(VW,VH)*.58);v.addColorStop(0,'rgba(60,30,15,0)');v.addColorStop(1,'rgba(60,30,15,.27)');g.fillStyle=v;g.fillRect(0,0,VW,VH);
 g.strokeStyle='rgba(36,26,31,.72)';g.lineWidth=2.6;box(4,4,VW-8,VH-8,10);g.stroke();g.lineWidth=1;box(8.5,8.5,VW-17,VH-17,7);g.stroke();g=o};
/* ---- little effects ---- */
let fx=[],shake=0,flash=0,slowmo=0,talk=null,shown={cam:0,tix:s.m.tix},bigT=null,puffN=0;
const bits=(x,y,n,cs,sp=160,o={})=>{if(calm)n=Math.ceil(n/3);for(let i=0;i<n&&fx.length<170;i++){const a=Math.random()*TAU,v=sp*(.35+Math.random()*.75);fx.push({k:o.k||'bit',x,y,vx:cos(a)*v,vy:sin(a)*v+(o.up||0),c:cs[i%cs.length],t:0,l:o.l||.55+Math.random()*.4,r:Math.random()*6,z:(o.z||4.5)*(.6+Math.random()*.8)})}};
const ring=(x,y,c,r=50,l=.4,w=5)=>fx.push({k:'ring',x,y,c,t:0,l,z:r,w});
const word=(t,x,y,z=22,c=C.cream,l=.8)=>{fx=fx.filter(f=>f.k!=='word'||abs(f.y-y)>16||f.t>.3);g.font=`900 ${z}px ${FONT}`;const w=Math.min(300,g.measureText(t).width)*.6+8;fx.push({k:'word',txt:t,x:clamp(x,Math.min(200,w),Math.max(200,400-w)),y,c,t:0,l,z})};
const say=(t,o)=>{talk={t,o,a:0,l:1.5}};
/* nothing may lie over the last scene's sign: notices wait until it is over */const later=[];const news=(t,c,ms=2600)=>{if(fin){later.push([t,c,ms]);return}const d=document.createElement('div');d.className='po '+(c||'');d.textContent=t;const n=$('news');while(n.children.length>2)n.firstChild.remove();n.append(d);setTimeout(()=>d.remove(),ms)};
const jolt=n=>{if(!calm)shake=Math.max(shake,n)};
const GSAY=['Rude.','Mind the hat!','I was here first.','Do you mind?','Have you a chip?','Unbelievable.','Again?','I shall write a letter.','Fleas. In MY sky.','Watch the feathers!'],BUMPS={sheet:['Fresh linen!','Bedtime?'],pend:['Tock!','Bong.'],zap:['Crispy!','Ow. Ow. Ow.'],flat:['Rrrip!','It was only paint.'],moth:['Fluff!'],gull:[]};
/* a new trick is told when nothing lies over the pier */const trickQ=[];const pick=a=>a[Math.random()*a.length|0];
let hero={sq:0,rot:0,pose:'stand',mood:''},swing=null,boxAt=0,opening=null,padT=0,idle=0,taught={},handP=null,zapT=0,newF=null,crowdUp=0,hang=0;
const events=()=>{const L=s.ev.splice(0),f=s.fl||s.last;for(const e of L)switch(e.k){
 case'hit':snd('hit',e.q);hero.sq=1;jolt(5+e.q*5);bits(200,14,10+e.q*14|0,[C.cream,C.red],150+e.q*160,{up:80});ring(200,10,C.cream,50+e.q*60);if(e.perfect){snd('perfect');word('PERFECT!',200,150,36,C.gold,1);bits(200,40,26,[C.gold,C.cream],300,{k:'star',up:90,z:7});flash=.5;crowdUp=1}else if(e.q<.45)word(pick(['Oof.','A bit early? A bit late?','Tap.']),200,140,20);break;
 case'bell':fx=fx.filter(f=>f.k!=='word');snd('bell');jolt(16);flash=.8;slowmo=calm?0:.4;bits(200,250,40,[C.sand,C.cream,C.red],380,{z:7});ring(200,250,C.cream,190,.6,9);word('DONG!',200,300,58,C.cream,1.1);crowdUp=1;break;
 case'outtube':bits(s.x,s.y,14,[C.cream,'#bfe0dc'],220);ring(s.x,s.y,C.cream,70);snd('pop',1);break;
 case'hoop':snd('hoop',e.n,e.clean);hero.sq=.6;ring(e.x,e.y,e.clean?C.cream:C.red,e.clean?64:50,.35);bits(e.x,e.y,e.clean?10:5,[C.cream,C.red],150,{k:'star',z:5});if(e.n>=3)word(e.n+' in a row',s.x,s.y+64,15+Math.min(14,e.n),e.n>=10?C.gold:C.cream,.55);if(e.n===10||e.n===20){flash=.35;bits(s.x,s.y,22,[C.gold,C.cream],280,{k:'star',z:7})}break;
 case'bang':snd('gone');ring(e.x,e.y,C.red,110,.4,9);word('SPROING!',e.x,e.y+40,26);break;
 case'pop':snd('pop',e.big);bits(e.x,e.y,e.big?16:9,[BAL[e.c],C.cream],e.big?260:190);if(e.big)ring(e.x,e.y,C.red,80);hero.sq=.5;break;
 case'tic':snd('tic');fx.push({k:'fly',x:e.x,y:e.y,t:0,l:.4});break;
 case'gotbox':snd('rattle');snd('home');word('Matchbox!',e.x,e.y+34,20);bits(e.x,e.y,10,[C.red,C.cream],150,{k:'star'});break;
 case'flap':snd('flap',e.good);hero.sq=1;hero.spin=e.good&&!calm?1:0;ring(e.x,e.y,e.good?C.cream:C.pink,e.good?90:50,.4,7);if(e.good){word(pick(['Whoosh!','Lovely!','Just right!']),e.x,e.y+60,24);bits(e.x,e.y-20,14,[C.cream,C.red],210)}s.m.met.flap=1;break;
 case'line':snd('line');hero.sq=1;if(e.c>.7)word('Boing!',e.x,e.y+44,24);break;
 case'gull':break;case'gullup':snd('gull');word('Up you go.',e.x,e.y+40,17);break;
 case'bump':if(e.why==='gull'){snd('gull');say(pick(GSAY),e.o)}else{snd(e.why==='zap'?'zap':'bump');word(pick(BUMPS[e.why]||['Ow!']),e.x,e.y+44,20)}if(e.why==='zap'){zapT=.7;flash=.6}jolt(7);bits(e.x,e.y,8,e.why==='gull'?[C.white,C.grey]:[C.ink,C.cream],170);hero.sq=-.6;break;
 case'smash':snd('bump');jolt(5);bits(e.x,e.y,14,[C.cream,C.sand,C.grey],240);word('Coming through!',s.x,e.y+44,18);break;
 case'mush':snd('mush');bits(e.x,e.y,8,['#c9c3bd','#9c97a8'],110,{z:9});break;
 case'draft':snd('draft');break;case'kite':snd('kite');hero.sq=.6;word('Hold on!',e.x,e.y+80,22);break;case'letgo':snd('flap',e.full);break;
 case'aim':snd('aim');break;case'zap':snd('zap');flash=.55;jolt(6);break;case'zapgood':zapT=.5;word('ZING!',e.x,e.y+50,32,C.gold);bits(e.x,e.y,20,[C.gold,C.white],300,{k:'star'});break;case'jar':snd('lamp');word('A jar!',e.x,e.y+36,18);break;
 case'cog':snd('cog');hero.spin=calm?0:1;bits(e.x,e.y,8,['#d3965a',C.cream],180);break;case'lamp':snd('lamp');bits(e.x,e.y,8,['#ffe7a0'],120,{k:'star'});break;
 case'star':snd('star',e.n);ring(e.x,e.y,C.cream,44,.5,3);bits(e.x,e.y,6,[C.cream,'#cdbde0'],110,{k:'star'});if(e.all)word('One more flap!',e.x,e.y+44,20);break;
 case'gap':snd('hoop',4,1);word('Through!',e.x,e.y+44,20);break;
 case'again':snd('line');word('Not yet!',e.x,e.y+50,26);hero.sq=1;ring(e.x,e.y-20,C.teal,70);break;
 case'sky':snd('perfect');bigT={t:SKIES[e.i].name,a:0};break;
 case'gate':snd('gate');bigT={t:GATES[e.i].name,a:0,g:1};break;
 case'hurt':snd('hurt');jolt(11);slowmo=calm?0:.12;ring(e.x,e.y,C.red,90,.4,9);bits(e.x,e.y,18,[C.red,C.cream],280);word(e.hp===1?'One more!':pick(['Bonk!','Ha!','Take that!','Got it!']),e.x,e.y-50,26);break;
 case'bonk':snd('bump');jolt(5);word(pick(['Boing.','Not there.']),e.x,e.y-50,18);break;
 case'gone':snd('gone');jolt(20);flash=1;slowmo=calm?0:.6;for(let q=0;q<4;q++){bits(60+q*95,e.y+90+q%2*70,16,[C.red,C.cream,C.teal,C.pink],420,{z:8,l:1.2})}ring(200,e.y+80,C.cream,260,.8,12);bigT={t:GATES[e.i].out,a:0,g:1,s:1};crowdUp=1;break;
 case'lost':break;case'tip':snd('tip');break;case'drop':snd('drop');talk=null;break;case'top':snd('gone');flash=1;break;
 case'rain':hero.pose='fall';break;
 case'catch':{const o=e.o;if(o.k==='flea'){snd('home');jolt(5);ring(e.x,26,C.cream,70);word(e.mid?'Bravo!':'Got you!',e.x,86,e.mid?30:24);crowdUp=1;bits(e.x,30,12,[C.red,C.cream],200,{k:'star',up:80})}else{if(o.k==='box')snd('rattle');snd('catchy',s.got);bits(e.x,30,3,[C.red],90,{up:60});if(o.k==='tix'){fx=fx.filter(f=>f.k!=='plus'||f.t>.14);const w=v=>Math.round(v*s.M.netx);fx.push({k:'plus',x:e.x+(s.got%2?34:-34),y:58,t:0,l:.6,n:w(s.gotTix)-w(s.gotTix-o.n)})}}break}
 case'miss':snd('miss');if(e.o.k==='flea'){word(pick(['Bounced off the tent.','Landed on a cousin.']),e.x,120,23,C.cream,1.2);jolt(4)}else if(e.o.k==='box')bits(e.x,8,5,[C.sand],90,{up:60});break;
 case'land':landed(e.f);break;
 case'trick':snd('trick');trickQ.push(e.t.name);crowdUp=1;break}};
/* back on the pier */
let after=null;const landed=f=>{save();padT=0;idle=0;after={f,t:0};shown.cam=0;hero.pose='stand';const L=[];if(f.newtour&&f.tour)L.push(['Best here: '+f.h+' m','g']);else if(f.newbest&&s.m.flights>1)L.push(['Your best: '+f.h+' m','g']);for(const d of f.done)L.push(['Dare done! +'+d.pay+(f.darebox&&d===f.done[f.done.length-1]?' and a matchbox':'')]);if(f.grew&&s.m.open)L.push(['The tube grew '+f.grew+' m']);if(f.show&&s.m.flights>1)L.push(['The show paid '+f.show]);L.forEach((l,i)=>setTimeout(()=>news(l[0],l[1],3200),200+i*380));if(f.newbest&&s.m.deco.works)for(let i=0;i<5;i++)setTimeout(()=>{bits(60+Math.random()*280,300+Math.random()*160,18,[C.red,C.cream,C.teal,C.pink],230,{k:'star',l:1.1});snd('pop',1)},i*330);
 if(s.m.fin&&!s.m.finSeen){fin=10;finT=0;bar();return}bar()};
/* ---- fingers. Only taps and strokes to the side. A stroke up or down belongs to whoever shows the game ---- */
let ptr=null;const X=e=>e.clientX/K-RX;
const canHit=()=>s.ph==='pad'&&!s.m.boxes.length&&!sheetOn&&!cardOn&&!fin&&!opening&&!swing&&padT>.12&&s.m.read>=s.m.open;
const down=e=>{wake();if(ptr&&ptr.id!==e.pointerId){/* one thumb steers, the other taps */if(ptr.side&&s.ph==='fly'&&!wait&&!sheetOn&&!cardOn&&!fin){flap(s);idle=0}return}if(e.button>0)return;if(sheetOn||cardOn)return;if(cv.setPointerCapture)try{cv.setPointerCapture(e.pointerId)}catch(q){}idle=0;ptr={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,t:performance.now(),ts:e.timeStamp,side:0,mouse:e.pointerType==='mouse',tx:s.tx};
 if(wait){wait=false;ptr.eaten=1;return}if(fin){ptr.fin=1;return}
 if(canHit()){swing={t:0,j:judge(s),lt:s.lt};ptr.hit=1;snd('swing');return}
 if(s.ph==='pad'&&s.m.boxes.length)ptr.box=1};
const move=e=>{if(!ptr||ptr.id!==e.pointerId){if(e.pointerType==='mouse'&&(s.ph==='fly'||s.ph==='rain')&&!wait){s.tx=clamp(X(e),24,376);taught.slide=1;idle=0}return}
 const dx=e.clientX-ptr.x0,dy=e.clientY-ptr.y0;if(!ptr.side){if(abs(dy)>=8&&abs(dy)>abs(dx)&&e.timeStamp-ptr.ts<250){cancel(e);return}if(abs(dx)>=6)ptr.side=1;else return}
 const k=e.clientX-ptr.x;ptr.x=e.clientX;if(ptr.hit)return;if(s.ph==='fly'||s.ph==='rain'||s.ph==='tube'){s.tx=clamp(s.tx+k/K*1.35,24,376);if(abs(dx)>14)taught.slide=1;idle=0}};
const up=e=>{if(!ptr||ptr.id!==e.pointerId)return;const p=ptr;ptr=null;if(p.eaten||p.side&&!p.fin)return;if(p.fin){if(!p.side)finTap();return}if(p.box){if(abs(e.clientY-p.y0)<18)openNow();return}if(p.hit)return;if(s.ph==='fly'&&abs(e.clientY-p.y0)<18)flap(s)};
/* the finger was taken away: whatever the press began is taken back, and nothing is lost */
const cancel=e=>{if(!ptr||e&&ptr.id!==e.pointerId)return;const p=ptr;ptr=null;if(p.hit){if(swing){s.lt=swing.lt;swing=null}else if((s.ph==='fly'||s.ph==='tube')&&s.fl&&s.fl.t<.6&&performance.now()-p.t<900){unstrike(s);bar();s.lt=0;hero.pose='stand';fx=[]}}};
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',cancel);cv.addEventListener('lostpointercapture',e=>{if(ptr&&ptr.id===e.pointerId)cancel(e)});
const keys={};const keyd=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='Escape'){if(cardOn)uncard();else if(sheetOn)hide();return}if(sheetOn&&!cardOn){if(k==='ArrowRight')turn(1);if(k==='ArrowLeft')turn(-1);return}if(k==='m'||k==='M'){mute();return}
 if(k==='ArrowLeft'||k==='a'||k==='ArrowRight'||k==='d'){keys[k==='ArrowLeft'||k==='a'?'l':'r']=1;taught.slide=1;wait=false;return}
 if((k===' '||k==='Enter')&&!e.repeat){if(e.target&&e.target.tagName==='BUTTON')return;e.preventDefault();wake();idle=0;if(cardOn){const b=$('card').querySelector('.go');b&&b.click();return}if(wait){wait=false;return}if(fin)finTap();else if(canHit()){swing={t:0,j:judge(s),lt:s.lt};snd('swing')}else if(s.ph==='pad'&&s.m.boxes.length)openNow();else if(s.ph==='fly')flap(s)}};
addEventListener('keydown',keyd);addEventListener('keyup',e=>{const k=e.key;if(k==='ArrowLeft'||k==='a')keys.l=0;if(k==='ArrowRight'||k==='d')keys.r=0});
addEventListener('click',e=>{const b=e.detail&&e.target&&e.target.closest&&e.target.closest('button');if(b)b.blur()});
const letAll=()=>{cancel();ptr=null;keys.l=keys.r=0};
/* matchboxes */
const openNow=()=>{if(opening||cardOn||sheetOn)return;opening={t:0};snd('rattle')};
const opened=()=>{const g2=openBox(s);opening=null;save();s.ev=s.ev.filter(e=>e.k!=='opened');events();if(!g2)return;const f=FL[g2.id];snd('open',f.r);if(f.r===2)flash=.8;jolt(f.r===2?12:5);bits(200,40,f.r===2?40:16,f.r===2?[C.gold,C.cream]:[C.red,C.cream],f.r===2?360:220,{k:'star',up:120,z:f.r===2?8:6});performer(g2);bar()};
function mute(){muted=!muted;if(muted){if(AC)AC.suspend().catch(()=>{})}else wake();drawMute();save()}
const drawMute=()=>{$('snd').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${muted?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>'}</svg>`;$('snd').setAttribute('aria-label',muted?'Turn sound on':'Turn sound off')};
$('snd').onclick=()=>mute();
/* ---------- words and lists. No list scrolls: they have pages */
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e},TK='<span class="tk"></span>';
const IC={ring:'<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="2.2"><ellipse cx="14" cy="17" rx="12" ry="5"/><circle cx="14" cy="9" r="4.4" fill="currentColor"/><path d="M11.5 5L9 1M16.5 5L19 1"/></svg>',shop:'<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M14 9v14"/><rect x="5" y="2" width="18" height="8" rx="1.5" fill="currentColor"/></svg>',dares:'<svg viewBox="0 0 28 24"><path d="M14 1l3.2 7.3 8 .7-6 5.3 1.8 7.8-7-4.1-7 4.1 1.8-7.8-6-5.3 8-.7z" fill="currentColor"/></svg>',tower:'<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M9 23L12 5h4l3 18M10 17l8-5M18 17l-8-5"/><circle cx="14" cy="3" r="2.4" fill="currentColor"/></svg>'};
/* the number on the shop: things they can pay for now and haven't been shown yet */
const canPay=()=>[...GEAR.filter(q=>!s.m.own[q.id]&&q.sky<=s.m.open&&q.p<=s.m.tix),...DECO.filter(d=>!s.m.deco[d.id]&&d.p<=s.m.tix&&s.m.open>1)].map(q=>'b_'+q.id),affordable=()=>canPay().filter(k=>!s.m.met[k]).length;
const bar=()=>{const m=s.m,b=$('bar'),on=s.ph==='pad'&&!m.boxes.length&&!opening&&!fin&&!cardOn&&!sheetOn;b.hidden=!on;$('odds').hidden=!(s.ph==='pad'&&m.boxes.length&&!cardOn&&!sheetOn&&!fin&&m.opened>0);if(!$('odds').hidden){const o=oddsShown(m);$('odds').innerHTML=m.gold>=GOLDBY-1?'This one is gold. Promised.':`Of 100 boxes: ${o[0]} plain, ${o[1]} fine, ${o[2]} gold<br>A gold one in ${GOLDBY-m.gold} at the latest`}
 $('dare').hidden=true;if(!on)return;const L=[];if(m.opened>0)L.push(['ring','Ring',0]);if(m.tix>=40||Object.keys(m.own).length>4||m.open>0)L.push(['shop','Shop',affordable()]);if(m.flights>=3&&(m.dares.length||m.open>1))L.push(['dares','Dares',0]);if(m.open>0)L.push(['tower','Tower',0]);
 const sig=L.map(l=>l.join()).join('|');if(b.dataset.sig===sig)return;b.dataset.sig=sig;b.replaceChildren(...L.map(([id,n,c])=>{const q=el('button','po',IC[id]+n+(c?`<i>${c}</i>`:''));q.dataset.go=id;q.onclick=()=>{wake();if(s.ph!=='pad'||swing)return;snd('tap');show(id)};return q}))};
let page=0,tab='',pages=1;const hide=()=>{sheetOn='';$('sheet').hidden=true;s.M=mods(s.m);save();padT=0;bar()},turn=d=>{const n=clamp(page+d,0,pages-1);if(n!==page){page=n;snd('tap');show(sheetOn,1)}};
const show=(id,keep)=>{if(id==='shop')for(const k of canPay())s.m.met[k]=1;if(sheetOn!==id||!keep){if(sheetOn!==id)tab='';page=0}sheetOn=id;const S=$('sheet');S.hidden=false;S.style.height=sheetH+'px';const V=VIEW[id]();S.replaceChildren();const h=el('header');h.append(el('h2','',V.title),el('div','',TK+' <b>'+s.m.tix+'</b>'));const x=el('button','x po','×');x.setAttribute('aria-label','Close');x.onclick=()=>{snd('tap');hide()};h.append(x);S.append(h);
 if(V.tabs){const t=el('div','tabs');for(const[k,n]of V.tabs){const b=el('button',k===tab?'on':'',n);b.dataset.tab=k;b.onclick=()=>{tab=k;page=0;snd('tap');show(id,1)};t.append(b)}S.append(t)}if(V.head)S.append(V.head);if(VW/BIG>900)V.cols=(V.cols||1)>1?6:2;const M=el('main');S.append(M);const F=el('footer');S.append(F);M.style.gridTemplateColumns=`repeat(${V.cols||1},minmax(0,1fr))`;const H=M.clientHeight,rows=Math.max(1,Math.floor((H+7)/((V.h||72)+7))),per=rows*(V.cols||1);pages=Math.max(1,Math.ceil(V.list.length/per));page=clamp(page,0,pages-1);if(V.at!==undefined&&!keep)page=clamp(Math.floor(V.at/per),0,pages-1);M.append(...V.list.slice(page*per,page*per+per).map(f=>f()));
 if(pages>1){const L=el('button','po','‹'),R=el('button','po','›');L.disabled=!page;R.disabled=page>=pages-1;L.style.opacity=page?1:.35;R.style.opacity=page<pages-1?1:.35;L.setAttribute('aria-label','Page back');R.setAttribute('aria-label','Next page');L.onclick=()=>turn(-1);R.onclick=()=>turn(1);F.append(L,el('b','',(page+1)+' of '+pages),R)}else{F.style.height='0';/* on a computer a short list gets a short board */if(VW/BIG>900&&M.lastChild)S.style.height=S.offsetHeight-Math.max(0,M.clientHeight-(M.lastChild.offsetTop+M.lastChild.offsetHeight-M.firstChild.offsetTop))+'px'}bar();$('bar').hidden=true};
/* a stroke to the side turns the page */
let sw=null;$('sheet').addEventListener('pointerdown',e=>{sw={x:e.clientX,y:e.clientY,id:e.pointerId}});$('sheet').addEventListener('pointerup',e=>{if(sw&&sw.id===e.pointerId){const d=e.clientX-sw.x;if(abs(d)>44&&abs(d)>abs(e.clientY-sw.y)*1.5)turn(d<0?1:-1)}sw=null});$('sheet').addEventListener('pointercancel',()=>{sw=null});
const stars=n=>'★'.repeat(n);
const itemIcon=(q,px)=>{const o=g,D=Math.min(2,(window.devicePixelRatio||1)*BIG),c=canvas(px*D,px*D);g=c.getContext('2d');g.scale(px*D/60,px*D/60);if(q.s==='mallet')at(22,58,.25,.52,()=>mallet(q.id));else if(q.s==='spring')at(30,0,0,1,()=>{const n={s0:4,s1:5,s2:3,s3:6,s4:4}[q.id],c2={s0:C.grey,s1:C.pink,s2:C.teal,s3:'#d3965a',s4:C.red}[q.id];if(q.id==='s2'){line([[-20,50],[-14,30],[14,30],[20,50]],C.ink,4);ell(0,28,24,7);inkd(c2,0)}else for(let i=0;i<n;i++){const y=48-i*(34/n);curve([[-17,y],[0,y+8],[17,y-5]],C.ink,8);curve([[-17,y],[0,y+8],[17,y-5]],c2,4)}});else if(q.s==='cape')at(30,6,0,.95,()=>CAPE(q.id,0,300));else at(30,34,0,.55,()=>netArt(q.id,q.id==='n0'?74:q.id==='n2'?66:100,0));g=o;c.style.width=c.style.height=px+'px';return c};
const decoIcon=(id,px)=>{const o=g,D=Math.min(2,(window.devicePixelRatio||1)*BIG),c=canvas(px*D,px*D);g=c.getContext('2d');g.scale(px*D/60,px*D/60);if(id==='flags'){curve([[2,14],[30,32],[58,14]],C.ink,2);for(let i=0;i<4;i++)at(10+i*13,19+(i%3?4:0),0,1,()=>{poly([[-6,0],[6,0],[0,15]]);inkd(i%2?C.red:C.teal,0,{w:1.8})})}else if(id==='bulbs')for(let i=0;i<3;i++){ell(12+i*18,30,8,10);inkd([C.red,C.cream,C.teal][i],0);box(8+i*18,15,8,7);inkd(C.ink,0,{w:1})}else if(id==='works'){for(let i=0;i<12;i++){const a=i*TAU/12;line([[30+cos(a)*8,30+sin(a)*8],[30+cos(a)*25,30+sin(a)*25]],[C.red,C.teal,C.pink][i%3],4)}}else at(30,56,0,{cart:.75,horses:.5,wheel:.4,brass:.62,ship:.46}[id],()=>DECOS[id](1));g=o;c.style.width=c.style.height=px+'px';return c};
const VIEW={
 ring(){tab=tab||'fleas';const m=s.m,L=owned(m),n=seats(m),T=tricksOf(m.ring);if(tab==='tricks'){return{title:'Tricks',tabs:[['fleas','Fleas'],['tricks','Tricks']],h:64,list:TRICKS.map(t=>()=>{const on=T.includes(t),kn=m.tricks[t.id],r=el('div','it row'+(on?' on':kn?'':' no'));r.style.height='64px';r.innerHTML=`<span><b>${kn?t.name:Object.keys(t.need).length===6?'One of every kind':'? ? ?'}</b>${Object.keys(t.need).length===6?'All six kinds of act':Object.entries(t.need).map(([k,v])=>v+' '+ACTS[k].n).join(' + ')}${kn?'<br>'+t.t:''}</span><strong>${on?'ON':'+'+Math.ceil(t.pay/3)}</strong>`;return r})}}
  const hd=el('div','note',`${m.ring.length} of ${n} seats. The show pays <b>${showPay(m)}</b> a flight.`);const O=[...L].sort((a,b)=>(m.ring.includes(b.id)-m.ring.includes(a.id))||b.r-a.r||a.act.localeCompare(b.act)),miss=FLEAS.filter(f=>!m.fleas[f.id]&&f.sky<=m.open&&f.sky>=0);
  return{title:'The Ring',tabs:[['fleas','Fleas'],['tricks','Tricks']],head:hd,cols:3,h:VH-TI-BI<560?80:104,list:[...O.map(f=>()=>{const on=m.ring.includes(f.id),b=el('button','it fl'+(on?' in':'')+(f.r===2?' r2':''));b.append(fleaIcon(f.id,VH-TI-BI<560?42:64));if(VH-TI-BI<560)b.style.height='80px';b.insertAdjacentHTML('beforeend',`<b>${f.name}</b>${ACTS[f.act].n}<u>${stars(m.fleas[f.id])}</u>${m.fly===f.id?'<em>FLIES</em>':''}`);b.dataset.id=f.id;b.onclick=()=>{snd('tap');about(f.id)};return b}),...miss.map(f=>()=>{const b=el('div','it fl');b.style.background='#e8d8b6';b.append(fleaIcon(f.id,VH-TI-BI<560?42:64,'stand',1));if(VH-TI-BI<560)b.style.height='80px';b.insertAdjacentHTML('beforeend',`<b>?</b>${SKIES[f.sky].name}`);return b})]}},
 shop(){tab=tab||'mallet';const m=s.m;const T=[['mallet','Mallets'],['spring','Springs'],['cape','Capes'],['net','Nets']];if(m.open>1)T.push(['pier','Pier']);
  if(tab==='pier')return{title:'The Pier',tabs:T,head:el('div','note','More to see, more people, a better paid show.'),list:DECO.map(d=>()=>{const r=el('div','it row'+(m.deco[d.id]?' on':''));r.append(decoIcon(d.id,54));r.insertAdjacentHTML('beforeend',`<span><b>${d.name}</b>${d.t}</span>`);if(m.deco[d.id])r.insertAdjacentHTML('beforeend','<strong>Built</strong>');else r.append(price(d.p,()=>build(s,d.id)));return r})};
  const G2=GEAR.filter(q=>q.s===tab),vis=G2.filter((q,i)=>q.sky<=m.open||q===G2.find(z=>z.sky>m.open));return{title:'Workshop',tabs:T,list:vis.map(q=>()=>{const lock=q.sky>m.open,on=m.eq[q.s]===q.id,r=el('div','it row'+(on?' on':lock?' no':''));r.append(itemIcon(q,54));r.insertAdjacentHTML('beforeend',`<span><b>${q.name}</b>${lock?'Get to '+SKIES[q.sky].name+' first.':q.t}</span>`);if(on)r.insertAdjacentHTML('beforeend','<strong>In use</strong>');else if(m.own[q.id]){const b=el('button','po bt','Use');b.dataset.use=q.id;b.onclick=()=>{buy(s,q.id);snd('tap');show('shop',1)};r.append(b)}else if(!lock){const b=price(q.p,()=>buy(s,q.id));b.dataset.buy=q.id;r.append(b)}return r})}},
 dares(){const m=s.m;return{title:'Dares',head:el('div','note',m.dares.length?'Every third dare done brings a matchbox.':DARES.every(d=>m.did[d.id])?'All forty done. The ringmaster has gone for a lie down.':'All done up to here. There are more higher up.'),h:92,list:m.dares.map(id=>()=>{const d=DARES.find(q=>q.id===id),r=el('div','it row');r.style.height='92px';const v=Math.min(d.n,Math.floor(d.all?m.cnt[d.k]||0:d.k==='tricks'?tricksOf(m.ring).length:0));r.innerHTML=`<span><b>${d.t}</b>${TK} ${d.pay}${d.all||d.k==='tricks'?`<div class="bar"><s style="width:${v/d.n*100}%"></s></div>`:''}</span>`;const b=el('button','po bt','Swap');b.onclick=()=>{if(skipDare(m,id)){snd('tap');show('dares',1)}else{snd('no');news('No other dare just now')}};r.append(b);return r})}},
 tower(){const m=s.m;tab=tab||(m.on?'tour':'sky');const T=m.finSeen?[['sky','The tower'],['tour','Other piers']]:0;if(tab==='tour')return{title:'On Tour',tabs:T,head:el('div','note','No tube here, and nobody in the way. How high in one breath?'),list:TOURS.map(t=>()=>{const b=el('button','it row'+(m.on===t.id?' on':''));const h=m.tour[t.id]||0;b.innerHTML=`<span><b>${t.name}</b>${t.t}<br>${h?'Best: '+h+' m'+(h>=500?' ★★★':h>=300?' ★★':h>=150?' ★':''):'Stars at 150, 300 and 500 m'}</span>`;b.onclick=()=>{m.on=t.id;snd('buy');hide()};return b})};
  const L=[];for(let i=Math.min(8,m.open+1);i>=0;i--)L.push(()=>{const lock=i>m.open,b=el(lock?'div':'button','it row'+(!m.on&&m.start===i?' on':lock?' no':''));const got=FLEAS.filter(f=>f.sky===i),n=got.filter(f=>m.fleas[f.id]).length;const o=g,c=canvas(108,108);g=c.getContext('2d');g.scale(1.8,1.8);const P2=PAL[i],q=g.createLinearGradient(0,0,0,60);q.addColorStop(0,P2[0]);q.addColorStop(1,P2[1]);g.fillStyle=q;box(1,1,58,58,4);g.fill();pen(2);g.save();g.clip();at(30,34,0,.42,FAR[i][FAR[i].length-1]);g.restore();g=o;c.style.width=c.style.height='54px';b.append(c);b.insertAdjacentHTML('beforeend',`<span><b>${lock?'?':SKIES[i].name}</b>${lock?GATES[m.open].name+' is in the way.':`From ${floorOf(i)} m. Fleas met: ${n} of ${got.length}${i<m.open?'<br>'+GATES[i].name+' is gone.':''}`}</span>`);if(!lock){b.dataset.sky=i;b.onclick=()=>{m.start=i;m.on='';snd('buy');hide()}}return b});return{title:'The Tower',tabs:T,list:L}}};
const price=(p,f)=>{const b=el('button','po bt',TK+' '+p);if(p>s.m.tix)b.style.opacity=.5;b.onclick=()=>{if(f()){snd('buy');purse(1);save();show(sheetOn,1)}else{snd('no');news('Not enough tickets yet')}};return b};
/* cards */
const card=(nodes,cls,done)=>{const c=$('card');c.className='po '+(cls||'');c.replaceChildren(...nodes);c.hidden=$('veil').hidden=false;/* the sound button stays in reach, unless a list lies over it */$('veil').style.zIndex=sheetOn?5:2;$('sheet').inert=true;cardOn={done};bar();$('bar').hidden=true;centre()},uncard=()=>{const d=cardOn&&cardOn.done;cardOn=null;$('card').hidden=$('veil').hidden=true;$('sheet').inert=false;padT=0;bar();if(sheetOn)show(sheetOn,1);d&&d()};
const go=(t,f,w)=>{const b=el('button','po go'+(w?' w':''),t);b.onclick=()=>{snd('tap');f()};return b},two=(...b)=>{const d=el('div','two');d.append(...b);return d};
const WT=['Light','Middle','Heavy'];
const performer=q=>{const f=FL[q.id],m=s.m,L=[el('div','big',q.had>=3?'An old friend':q.had?'Again! Now '+stars(q.stars):f.r===2?'Gold! A star performer':f.r?'A fine performer':'A new performer'),fleaIcon(f.id,f.r===2?170:150),el('h3','',f.name)];L.push(el('p','say',f.say));if(q.had>=3)L.push(el('p','',`Brought ${TK} ${q.extra} for the hat.`));else{L.push(el('p','',`<span class="ac">${ACTS[f.act].n}</span> <span class="ac">${WT[f.w]}</span>`));L.push(el('p','',TRAITS[f.t]+(q.seated?'<br>Takes a seat in the ring.':'')))}
 L.push(two(go('Good!',uncard),...(q.had||m.fly===f.id?[]:[go('Fly next',()=>{m.fly=f.id;s.M=mods(m);uncard()},1)])));card(L,f.r===2?'gold':'')};
const about=id=>{const f=FL[id],m=s.m,on=m.ring.includes(id);const L=[fleaIcon(id,140),el('h3','',f.name),el('p','say',f.say),el('p','',`<span class="ac">${ACTS[f.act].n}</span> <span class="ac">${WT[f.w]}</span> <span class="ac">${stars(m.fleas[id])}</span>`),el('p','',`In the ring: ${ACTS[f.act].e}.<br>In the air: ${TRAITS[f.t][0].toLowerCase()+TRAITS[f.t].slice(1)}`)];
 const full=!on&&m.ring.length>=seats(m);const b1=go(on?'Leave the ring':full?'Ring is full':'Into the ring',()=>{if(full){snd('no');return}seat(s,id);uncard();events()},on||full);L.push(two(b1,...(m.fly===id?[]:[go('Fly next',()=>{m.fly=id;s.M=mods(m);uncard()},1)]),go('Back',uncard,1)));card(L,f.r===2?'gold':'')};
const plank=i=>{const[a,b]=PLANKS[i],c=el('div','');c.innerHTML=`<div style="background:#c79a66;border:2.5px solid #241a1f;border-radius:4px;padding:14px 14px 12px;margin:8px 0;font-size:16.5px;line-height:1.35;text-align:left;box-shadow:inset 0 -5px 0 #a8693f">${b.replace(/ J\.$/,'<br><b style="float:right;font-size:20px">J.</b><br>')}</div>`;
 const seat2=[0,2,4,6].includes(i);card([el('div','big','Carved in the tower'),el('h3','',a),c,el('p','',`The tube goes up to <b>${SKIES[i+1].name}</b> now.${seat2?' And there is one more seat in the ring.':''}`),two(go('Up!',()=>{s.m.read=i+1;save();uncard()}))],'')};
const purse=p=>{const e=$('purse');if(p){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}};
/* ---------- the picture */
const CAPEC={c0:[C.cream,C.red],c1:[C.pink,C.cream],c2:['#4b3a3f',C.red],c3:['#3a2c33','#7b5a86'],c4:[C.red,C.cream],c5:['#2c2660',C.gold]};
/* a cape hangs from the shoulders at 0,0 and blows about */
const CAPE=(id,t,v,big=0)=>{const[a,b]=CAPEC[id],up=clamp(v/420,-1,1),L=58+big*6,w=25+big*15-abs(up)*4,wv=q=>sin(t*9+q)*(3+abs(up)*3),y1=L*(up>=0?1:up<-.2?-.95:.6+.4*(up+.2)*2);if(id==='c1'){for(const d of[-1,1]){blob([[d*3,0],[d*14,2],[d*(w+6)+wv(d),y1*.8],[d*5+wv(d+1),y1]]);inkd(a,0,{w:2.2});line([[d*8,y1*.4],[d*(w-2)+wv(d)*.6,y1*.55]],C.red,2)}return}
 blob([[-11,0],[0,-3],[11,0],[w+wv(2),y1*.75],[w*.7+wv(1),y1],[wv(0)*.8,y1*.9],[-w*.7+wv(3),y1],[-w+wv(4),y1*.75]]);inkd(a,[-w,Math.min(0,y1),w,Math.max(0,y1)],{w:2.4,dk:shade(a,-.4)});if(id==='c0')for(let i=0;i<2;i++)line([[-w*.7,y1*(.35+i*.3)],[w*.7,y1*(.35+i*.3)]],b,2.4);else if(id==='c5'||id==='c4')for(const[x,y]of[[-.4,.5],[.35,.35],[.1,.75]]){star(x*w,y*y1,4.4);fill(b)}else curve([[-w*.8,y1*.8],[0,y1*.95],[w*.8,y1*.8]],b,2.4)};
const netArt=(id,w,t,dip=0)=>{const h=w/2,sag=15+dip*16,c={n0:C.white,n1:C.cream,n2:C.pink,n3:'#a9b7bd',n4:'#d9a87c'}[id];g.beginPath();g.moveTo(-h,0);g.quadraticCurveTo(0,sag*2,h,0);g.lineTo(h,5);g.quadraticCurveTo(0,sag*2+12,-h,5);g.closePath();inkd(c,0,{w:2.6});g.save();g.clip();for(let x=-h;x<h;x+=9)line([[x,-2],[x+(id==='n1'?0:9),sag*2+8]],id==='n0'||id==='n1'?C.red:C.ink,id==='n1'?3:1.3);g.restore();if(id==='n3')for(const d of[-1,1])at(d*h*.5,sag+6,0,.6,PROPS.magnet)};
const glove=(x,y,k=1,p=0)=>at(x,y,-.28,k*(1-p*.1),()=>{blob([[-6,4],[-6,-2],[0,-6],[6,-2],[6,20],[15,20],[23,26],[22,44],[12,55],[-6,55],[-17,42],[-20,27],[-13,25],[-6,31]]);inkd(C.white,[-18,0,22,54],{w:3,sp:4,dk:'#b9a98d'});for(const q of[9,16])line([[q,24],[q-1,33]],C.ink,2);box(-10,54,26,12,3);inkd(C.red,0,{w:2.6})});
const SEATS=[[22,34],[59,34],[96,34],[41,86],[78,86],[59,138],[380,34]];
let t0=0,rays=0,DT=.016;const sy=y=>GY-(y-shown.cam);
const actor=(id,x,y,i,t)=>{const f=FL[id],a=f.act,Z=.74,b=t*3+i*1.7,on=crowdUp>0||s.ph==='rain'&&s.got>0;let dx=0,dy=0,r=0,kx=1,ky=1,p=f.look[3]==='none'?'stand':'hold';if(a==='strong'){if(sin(b*.8)>0)p=f.look[3]==='none'?'cheer':'up';dy=-abs(sin(b*.8))*2}else if(a==='balance')r=sin(b*.7)*.14;else if(a==='music'){dy=-abs(sin(b*1.2))*5;kx=1+sin(b*2.4)*.03}else if(a==='clown'){dy=-Math.max(0,sin(b))*13;r=sin(b*.5)*.12;ky=1+sin(b)*.05}else if(a==='magic'){dy=-7-sin(b*.6)*6}else{const u=(t*.42+i*.37)%1;if(u<.22&&!calm){const q=u/.22;dy=-sin(q*Math.PI)*34;r=q*TAU}}
 if(on){dy-=abs(sin(t*9+i))*9;p='cheer'}if(a==='magic'){g.globalAlpha=.25;ell(x,y+1,13,3);fill(C.ink);g.globalAlpha=1}put(fleaPic(id,p,on?'happy':''),x+dx,y+dy-31*Z,r,Z*kx,Z*ky);};
/* the same, but turned about the middle of the body */
const sprMid=(S,x,y,r,kx,ky)=>{g.save();g.translate(x,y-31*ky);if(r)g.rotate(r);g.scale(kx,ky);g.drawImage(S.c,-S.ox,-S.oy+31,S.w,S.h);g.restore()};
const drawPier=t=>{const m=s.m,L=-RX,W=SW,y0=sy(0);if(y0>SH+320)return;
 /* sea and the far shore */
 g.fillStyle='#d99c78';g.beginPath();g.moveTo(L,y0-66);for(let x=0;x<=W;x+=40)g.lineTo(L+x,y0-70-14*abs(sin(x*.012+1))-6*sin(x*.05));g.lineTo(L+W,y0);g.lineTo(L,y0);g.fill();
 g.fillStyle='#3c7f80';g.fillRect(L,y0-52,W,SH);line([[L,y0-52],[L+W,y0-52]],C.ink,2.2);g.strokeStyle='rgba(243,228,195,.6)';g.lineWidth=1.8;for(let r=0;r<4;r++)for(let x=-30;x<W+20;x+=46){const X0=L+x+((t*(5+r*3)+r*21)%46),Y=y0-43+r*12;g.beginPath();g.moveTo(X0,Y);g.quadraticCurveTo(X0+7,Y-5,X0+15,Y);g.stroke()}
 if(m.deco.ship)at(L+W*.5+((t*7+60)%(W+160))-W*.5-80,y0-50+sin(t)*1.6,sin(t*.8)*.02,.62,()=>DECOS.ship());
 if(m.deco.wheel)at(322,y0,0,1.12,()=>DECOS.wheel(t));put(tentPic(),76,y0,0,1.08);if(m.deco.horses)at(276,y0,0,.86,()=>DECOS.horses(t));if(m.deco.brass)at(372,y0-1,0,.9,()=>DECOS.brass());
 if(m.deco.flags||m.deco.bulbs){const yy=y0-300;for(let q=0;q<2;q++){const a=q?232:L-4,b=q?L+W+4:168;if(m.deco.flags){curve([[a,yy],[(a+b)/2,yy+46],[b,yy]],C.ink,2);for(let i=1;i<8;i++){const u=i/8,x=a+(b-a)*u,y=yy+4*u*(1-u)*23;at(x,y,sin(t*3+i)*.16,1,()=>{poly([[-8,0],[8,0],[0,18]]);inkd([C.red,C.cream,C.teal][i%3],0,{w:1.8})})}}if(m.deco.bulbs){const y2=yy+34;curve([[a,y2],[(a+b)/2,y2+52],[b,y2]],C.ink,1.8);for(let i=1;i<9;i++){const u=i/9,x=a+(b-a)*u,y=y2+4*u*(1-u)*26+6,on=(Math.floor(t*3)+i)%3;ell(x,y,5,6.4);inkd(on?[C.red,C.cream,C.pink][i%3]:'#7a6a62',0,{w:1.7})}}}}};
const drawDeck=t=>{const y0=sy(0),L=-RX;if(y0>SH+60)return;for(let x=Math.floor(L/400)*400;x<L+SW;x+=400)put(deckPic(),x,y0);
 /* the stand, and whoever sits on it */
 const m=s.m,n=seats(m);for(let i=Math.min(6,n)-1;i>=0;i--){const[x,y]=SEATS[i];put(drumPic(35,i<3?30:25),x,y0-(i<3?0:i<5?57:110))}if(n>6)put(drumPic(38,30),378,y0);
 m.ring.forEach((id,i)=>{if(id===m.fly)return;const p=SEATS[i];if(p)actorAt(id,p[0],y0-p[1]-(i<3?0:0),i,t)});
 if(m.deco.cart)at(352,y0,0,.8,()=>DECOS.cart());
 const nC=4+Math.min(7,m.best/60|0)+Object.keys(m.deco).length,R=rng(3);for(let i=0;i<Math.max(nC,RX>0?nC*1.6:0);i++){const x=L+14+((i*.618+.13)%1)*(SW-28),up=crowdUp>0?abs(sin(t*10+i*2))*10:abs(sin(t*1.6+i*2))*1.6;put(crowdPic(i%4),x,y0+29+(i%3)*4-up)}};
const actorAt=(id,x,y,i,t)=>{const o=put;actor(id,x,y+23,i,t)};
const thumpAt=(t)=>{const y0=sy(0),m=s.m;let a=1;if(swing)a=clamp(1-swing.t/.1,0,1);else if(s.ph!=='pad'||s.fl&&s.fl.t<.3)a=0;if(s.ph==='pad'&&padT<.35)a=clamp(padT/.35,0,1);const idleR=s.ph==='pad'?sin(t*2)*.03:0,X0=312;
 at(X0,y0,0,.92,()=>{thump(a,swing?.6:sin(t*2.4)*.25);/* arms and mallet */const up=a*a*(3-2*a),ang=lerp(-1.62,.42,up)+idleR,hx=lerp(-34,16,up),hy=lerp(-40,-86,up);for(const[sx,sz]of[[-22,-66],[24,-64]]){const mx=(sx+hx)/2+(up>.5?10:-6),my=(sz+hy)/2-(up>.5?-10:16);curve([[sx,sz],[mx,my],[hx,hy]],C.ink,11);curve([[sx,sz],[mx,my],[hx,hy]],'#7c2f2a',6)}at(hx,hy,ang,1.04,()=>mallet(m.eq.mallet));ell(hx,hy,7);inkd(C.cream,0,{w:2.2})})};
/* the arc of bulbs over the button */
const bulbs=t=>{const y0=sy(0)-34,cx=200,R=94,A=p=>-Math.PI/2+p*1.32,z=zoneOf(s),st=starsAt(s),p=swing?swing.j.p:lightAt(s),live=s.ph==='pad'&&!s.m.boxes.length;g.lineCap='round';g.beginPath();g.arc(cx,y0,R,A(-1.06),A(1.06));g.lineWidth=27;g.strokeStyle=C.ink;g.stroke();g.lineWidth=21.5;g.strokeStyle=C.dred;g.stroke();
 for(const c of st){g.lineCap='butt';g.beginPath();g.arc(cx,y0,R,A(c-z),A(c+z));g.lineWidth=21.5;g.strokeStyle=C.cream;g.stroke()}
 for(let i=0;i<15;i++){const q=-1+i/7,a=A(q),d=abs(q-p),on=live?clamp(1-d/.2,0,1):0,x=cx+cos(a)*R,y=y0+sin(a)*R;if(st.some(c=>abs(c-q)<.05))continue;ell(x,y,5.6);fill(mix('#6d2a22','#fff3cf',on));pen(1.6)}
 for(const c of st){const a=A(c),x=cx+cos(a)*R,y=y0+sin(a)*R,near=live?clamp(1-abs(c-p)/(z*1.2),0,1):0;star(x,y,13+near*5);inkd(near>.25?C.white:C.red,0,{w:2.6})}
};
const dot=()=>{if(s.ph!=='pad'||s.m.boxes.length)return;{const y0=sy(0)-34,cx=200,R=94,a=-Math.PI/2+(swing?swing.j.p:lightAt(s))*1.32,x=cx+cos(a)*R,y=y0+sin(a)*R;g.globalAlpha=.9;ell(x,y,9.5);inkd('#fffdf0',0,{w:2.6});g.globalAlpha=.3;ell(x,y,17);fill('#fff6d0');g.globalAlpha=1}};
const drawTower=(h0,h1,t)=>{const m=s.m,y0=Math.max(0,Math.floor(h0/120)),y1=Math.min(TOP*U/120,Math.ceil(h1/120));for(let n=y0;n<=y1;n++){const y=n*120;if(y>TOP*U-20)break;put(towerPic(skyAt(y/U)),200,sy(y)-120)}
 const tube=(m.on?0:startOf(m,Math.min(m.start,m.open)))*U;if(tube>h0&&m.open>0||tube>0&&tube>h0){const a=sy(Math.min(tube,h1)),b=sy(Math.max(46,h0));g.fillStyle='rgba(225,243,238,.45)';g.fillRect(185,a,30,b-a);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(189,a,5,b-a);line([[185,a],[185,b]],C.ink,2.2);line([[215,a],[215,b]],C.ink,2.2);for(let y=Math.ceil(Math.max(46,h0)/90)*90;y<Math.min(tube,h1);y+=90)line([[183,sy(y)],[217,sy(y)]],'#d3965a',5);if(tube<=h1){box(178,a-6,44,10,3);inkd(C.red,0,{w:2.4})}}
 const st=10*U;for(let n=Math.max(1,Math.ceil(h0/st));n*st<=h1&&n*10<TOP;n++)put(signPic(n*10),200,sy(n*st));
 if(!m.bell&&!(s.fl&&s.fl.bell)&&h1>200)at(200,sy(244),sin(t*1.6)*.03,1,()=>put(bellPic(),0,0));
 if(wide&&RX>40&&s.ph!=='pad'&&s.ph!=='rain')for(const x of[3,397]){line([[x,-20],[x,Math.min(SH+20,sy(60))]],'rgba(36,26,31,.55)',2);for(let y=Math.ceil(Math.max(60,h0)/90)*90;y<h1;y+=90){const d=x<200?-1:1;poly([[x,sy(y)-9],[x+d*17,sy(y)],[x,sy(y)+9]]);inkd(y/90%2?C.red:C.cream,0,{w:1.8})}}
 const best=m.on?m.tour[m.on]||0:m.best;if(best>3&&best*U>h0&&best*U<h1){const y=sy(best*U);g.setLineDash([9,7]);line([[-RX,y],[164,y]],C.cream,2.6);line([[236,y],[SW-RX,y]],C.cream,2.6);g.setLineDash([]);at(356,y,0,1,()=>{line([[0,16],[0,-26]],C.ink,3);poly([[0,-26],[-36,-19],[-26,-12],[-36,-4],[0,-4]]);inkd(C.red,0,{w:2.4});txt('BEST',-14,-14.6,9.5,C.cream)})}
 if(TOP*U<h1+200)put(topPic(),200,sy(TOP*U-34))};
const LOOKF={};const drawObs=(t,front)=>{for(const o of s.ob){const y=sy(o.y);if(o.k!=='draft'&&o.k!=='cloudz'&&(y<-130||y>SH+130))continue;const b=sin(t*2.2+o.x)*3;
 if(front){if(o.k==='hoop')put(pic('hoop1'),o.x,y+b,o.got?0:sin(t*1.3+o.x)*.05);continue}
 switch(o.k){case'hoop':put(pic('hoop0'),o.x,y+b,sin(t*1.3+o.x)*.05);break;case'bal':put(pic('bal'+o.c),o.x,y+b,sin(t*1.7+o.y)*.07);break;case'help':put(pic('help'),o.x,y+b,sin(t*2)*.06,1+.05*sin(t*7));break;
 case'tic':put(pic('tic'),o.x,y+b,sin(t*3+o.y)*.3);break;case'box':put(pic('box'),o.x,y,sin(t*1.4+o.ph)*.16);break;case'jar':put(pic('jar'),o.x,y+b,sin(t*4)*.12,1.15);break;
 case'line':{const since=o.hit===undefined?9:t-o.hit,k=since<.9?-cos(since*22)*Math.exp(-since*4.4)*30:0,hx=o.hx||o.x;g.beginPath();g.moveTo(-RX,y-8);g.quadraticCurveTo((o.x-o.hw-RX)/2,y+9,o.x-o.hw,y);g.quadraticCurveTo(hx,y+14+k*2,o.x+o.hw,y);g.quadraticCurveTo((o.x+o.hw+SW-RX)/2,y+9,SW-RX,y-8);pen(4.6);pen(2,C.cream);for(const d of[-1,1])at(o.x+d*o.hw,y,0,1,()=>{box(-4,-11,8,20,1);inkd(C.sand,0,{w:2})});let n=o.ph;const away=o.wrap!==undefined&&t-o.wrap<9?1:0;for(let x=o.x-o.hw-62;x>-RX-40;x-=106)put(clothPic(n++),x,y+7,sin(t*1.9+x)*.06);for(let x=o.x+o.hw+62;x<SW-RX+40;x+=106)put(clothPic(n++),x,y+7,sin(t*1.9+x)*.06+(away?.1:0));
  /* the good bit of the line shows itself */for(const d of[-1,1]){const q=(t*1.4)%1;curve([[o.x+d*(14+q*16),y-12],[o.x+d*(8+q*16),y-18],[o.x+d*(14+q*16),y-24]],C.cream,2.6)}break}
 case'gull':at(o.x,y+b,o.hit?sin(t*20)*.1:0,1,()=>put(pic('gull'+(sin(t*8+o.ph)>0?1:0)),0,0,0,o.vx>0?1:-1,1));break;
 case'kite':put(pic('kite'),o.x,y+(o.t?0:b*2),sin(t*2+o.ph)*.12+(o.t?sin(o.ph+o.t*2.5)*.25:0));break;
 case'draft':{const a=sy(o.y1),c=sy(o.y),cx=o.cx===undefined?o.x:o.cx;if(a>SH||c<-40)break;at(cx,c+6,0,1,()=>{box(-24,-8,48,26,4);inkd('#8c94aa',0,{w:2.6});blob([[-34,-6],[-24,-20],[24,-20],[34,-6],[0,0]]);inkd('#aab0c2',0,{w:2.4})});g.fillStyle='rgba(255,252,244,.38)';g.beginPath();g.moveTo(cx-o.hw*.6,c-14);g.quadraticCurveTo(cx-o.hw*1.1,(a+c)/2,cx-o.hw,a);g.quadraticCurveTo(cx,a-26,cx+o.hw,a);g.quadraticCurveTo(cx+o.hw*1.1,(a+c)/2,cx+o.hw*.6,c-14);g.fill();for(let i=0;i<9;i++){const u=(t*.75+i/9)%1,yy=lerp(c-20,a+10,u),x=cx+sin(i*2.6+u*3)*o.hw*.7;g.globalAlpha=sin(u*Math.PI);curve([[x-7,yy+6],[x,yy-6],[x+7,yy+6]],C.white,3.4);g.globalAlpha=1}break}
 case'cloud':put(fogPic(o.hw,o.hh,0),o.x,y,0,1+.02*sin(t*2+o.x));break;
 case'cloudz':{if(o.y-s.y<340&&o.y1>s.y-200){const top=ST+78;if(o.aim){const q=1-o.w/.95;g.globalAlpha=.25+.35*abs(sin(t*18));g.fillStyle=C.cream;g.fillRect(o.bx-30*(1-q*.4),top,60*(1-q*.4),SH);g.globalAlpha=1}if(o.n>0||t-(o.flash||0)<.5)put(fogPic(56,20,1),o.aim||o.flash?o.bx:200,top,0,1+(o.aim?.08*abs(sin(t*18)):0));if(o.flash&&t-o.flash<.2)BOLT(o.bx,top+10,SH)}break}
 case'pend':{const a=y-190;line([[o.x0,a],[o.x,y]],C.ink,5);line([[o.x0,a],[o.x,y]],'#d3965a',2.2);ell(o.x0,a,8);inkd(C.dwood,0,{w:2.4});put(pic('pend'),o.x,y,(o.x-o.x0)*-.004,o.hit&&t-o.hit<.3?1.2:1);break}
 case'cog':put(pic('cog'),o.x,y,t*1.6*o.d);at(o.x,y,0,1,()=>{const q=(t*2)%1;g.globalAlpha=1-q;const d=o.d;line([[d*(50+q*12)-6*d,-8],[d*(50+q*12),0],[d*(50+q*12)-6*d,8]],C.cream,4);g.globalAlpha=1});break;
 case'lamp':put(pic('lamp0'),o.x,y+b,sin(t*2+o.x)*.08);break;case'mothy':at(o.x,y,sin(t*3)*.15,1,()=>put(pic('moth'),0,0,0,.55+.45*abs(sin(t*13+o.ph)),1));break;
 case'flat':{const gx=o.gx===undefined?200:o.gx,rip=o.hit&&!o.ok?Math.min(1,(t-o.hit)*3):0;for(const d of[-1,1]){const tear=rip&&(o.tx-gx)*d>0;at(gx+d*o.gw+(tear?d*rip*30:0),y+(tear?rip*rip*60:0),tear?d*rip*.35:0,1,()=>{put(flatPic(o.art,d),0,0);if(RX>0){g.fillStyle=C.dwood;}})}for(const d of[-1,1]){const q=(t*1.4)%1;g.globalAlpha=1-q;line([[gx+d*(o.gw-12-q*14)+d*7,y-8],[gx+d*(o.gw-12-q*14),y],[gx+d*(o.gw-12-q*14)+d*7,y+8]],C.cream,4);g.globalAlpha=1}break}
 case'star':put(pic('star'),o.x,y+b,sin(t*2+o.n)*.2,1+.07*sin(t*4+o.n));break;
 case'wind2':g.setLineDash([2,12]);line([[-RX,y],[SW-RX,y]],C.cream,5);g.setLineDash([]);break}}
 /* the notes of a song are joined, so the eye knows which comes next */
 if(!front){let p=null;g.setLineDash([3,9]);for(const o of s.ob)if(o.k==='star'){if(p&&p.id===o.id)line([[p.x,sy(p.y)],[o.x,sy(o.y)]],'rgba(251,241,217,.55)',2.6);p=o}g.setLineDash([])}};
const BOLT=(x,a,b)=>{const p=[[x,a]];let y=a,i=0;while(y<b){y+=46;p.push([x+(i++%2?-1:1)*(8+Math.random()*13),y])}line(p,C.ink,15);line(p,C.gold,9);line(p,C.white,4)};
const drawHero=t=>{const f=s.fl,m=s.m;let x=s.x,y=s.y,ph=s.ph,pose='stand',mood='',r=0,v=s.v||0;if(ph==='rain')return;if(ph==='pad'){if(s.m.boxes.length||opening){sprMid(fleaPic(m.fly,'cheer','happy'),148,sy(0)-abs(sin(t*6))*8,0,.86,.86);return}const near=clamp(1-abs(lightAt(s))/.6,0,1);x=200;const kk=swing?1.2:.55+near*.45;at(x,sy(26)-24*(1-kk*.2),0,1,()=>CAPE(m.eq.cape,t,60));sprMid(fleaPic(m.fly,swing?'crouch':near>.4?'crouch':'stand',swing?'shut':near>.7?'wide':''),x,sy(24)+1,0,1+near*.05,1-near*.09);return}
 if(ph==='tube'){const Y=sy(y);sprMid(fleaPic(m.fly,'fly','wide'),200+sin(t*50)*1.5,Y,0,.62,1.02);for(let i=1;i<4;i++){g.globalAlpha=.3/i;sprMid(fleaPic(m.fly,'fly','wide'),200,Y+i*34,0,.6,1);g.globalAlpha=1}return}
 if(ph==='drop'||ph==='tip'){pose='fall';mood='wide';r=ph==='tip'?Math.min(1,s.tipT*2.4)*2.6*(s.x<200?1:-1):t*7}else if(v>140){pose='fly';mood=v>430?'up':''}else if(v>-30){pose='cheer';mood='happy'}else{pose='fall';mood='wide'}
 if(s.ride){pose='fly';line([[x,sy(y)-38],[s.ride.x,sy(s.ride.y)+46]],C.ink,2.4)}if(ph==='top'){pose='cheer';mood='happy'}
 r+=clamp(s.vx*.0011,-.5,.5);if(hero.spin>0)r+=(1-hero.spin)*TAU*(s.vx<0?-1:1);const q=hero.sq*.26,st=clamp(v/1500,0,.16),kx=1+q-st*.6,ky=1-q+st,Y=sy(y)+31;
 if(zapT>0&&sin(t*60)>0){sprMid(fleaPic('fuse','fall','wide'),x,Y,r,1.1,1.1);return}
 if(v>330&&ph==='fly'){g.globalAlpha=.5;for(let i=0;i<4;i++){const X0=x-18+i*12,l=18+(i*37+t*400)%40;line([[X0,Y+8],[X0,Y+8+l*v/500]],C.cream,2.6)}g.globalAlpha=1}
 at(x,Y-31,r,1,()=>{at(0,-6,0,1,()=>CAPE(m.eq.cape,t,ph==='drop'?-500:v*1.2,hero.sq>.5&&f&&f.used?1:v<90&&v>-120?.35:0))});sprMid(fleaPic(m.fly,pose,mood),x,Y,r,kx,ky);
 /* the ring that closes round a flea says: now */
 if(ph==='fly'&&f&&f.flaps>0&&!s.ride){const a=s.v-(20+s.M.hang*20);if(a<150&&a>-130){const u=clamp(a/150,0,1),good=s.v<78+s.M.hang*30;g.globalAlpha=1-u*.7;ell(x,Y-31,38+u*62);pen(good?7:4,C.ink);ell(x,Y-31,38+u*62);pen(good?4:2,good?C.white:C.cream);g.globalAlpha=1}}
 if(f&&f.jar)put(pic('jar'),x+27,Y-46,.2,.7)};
const drawRain=t=>{const m=s.m,M=s.M,y0=sy(0),dip=clamp(s.dip||0,0,1);for(const o of s.fall){if(o.done||s.rt<o.t0)continue;const y=sy(o.y)-4;ell(o.x,y0-2,clamp(22-o.y*.03,5,20),3);g.globalAlpha=.3;fill(C.ink);g.globalAlpha=1;if(o.k==='tix'){put(pic('tic'),o.x,y,t*5+o.spin,1+Math.min(.7,o.n*.07));}else if(o.k==='box')put(pic('box'),o.x,y+10,sin(t*3+o.spin)*.3,1.05);else{const id=o.jo?'jo':m.fly;sprMid(fleaPic(id,'fall','wide'),o.x,y+22,sin(t*6)*.5+(o.jo?0:0),1,1);at(o.x,y-60,0,1,()=>{const q=.5+.5*sin(t*9);line([[-9,-10-q*5],[0,-q*5],[9,-10-q*5]],C.cream,5)})}}
 /* two on the net: they run where the finger goes */
 const w=M.net,x=s.x,rn=clamp((s.tx-s.x)*.02,-1,1);for(const d of[-1,1]){const q=abs(rn)>.05?abs(sin(t*20+d)):0;sprMid(fleaPic(d<0?'twig':'bobbin','up',''),x+d*(w/2+11),y0+1-q*6,rn*.2,.62,.62)}at(x,y0-41,0,1,()=>netArt(m.eq.net,w,t,dip))};
const drawFx=dt=>{for(const f of fx){f.t+=dt;const u=f.t/f.l;if(u>=1)continue;const y=sy(f.y);if(f.k==='bit'||f.k==='star'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy-=300*dt;f.vx*=1-dt*1.6;g.globalAlpha=1-u*u;if(f.k==='star'){star(f.x,sy(f.y),f.z*1.5,.45,5,f.r+f.t*5);g.lineWidth=2.2;g.strokeStyle=C.ink;g.stroke();fill(f.c)}else at(f.x,sy(f.y),f.r+f.t*8,1,()=>{g.fillStyle=C.ink;g.fillRect(-f.z/2-1,-f.z/2-1,f.z+2,f.z+2);g.fillStyle=f.c;g.fillRect(-f.z/2,-f.z/2,f.z,f.z)});g.globalAlpha=1}
 else if(f.k==='ring'){g.globalAlpha=1-u;const r=f.z*(.35+.75*(1-(1-u)*(1-u)));ell(f.x,y,r);g.lineWidth=f.w*(1-u)+3.4;g.strokeStyle=C.ink;g.stroke();g.lineWidth=f.w*(1-u)+.6;g.strokeStyle=f.c;g.stroke();g.globalAlpha=1}
 else if(f.k==='word'){const k=u<.14?.5+u/.14*.65:u<.24?1.15-(u-.14)*1.5:1;g.globalAlpha=u>.7?(1-u)/.3:1;at(f.x,y-u*26,-.05,k,()=>txt(f.txt,0,0,f.z,f.c,{ol:C.ink,max:300}));g.globalAlpha=1}
 else if(f.k==='plus'){g.globalAlpha=1-u*u;txt('+'+f.n,f.x,y-u*34,18,C.cream,{ol:C.ink});g.globalAlpha=1}
 else if(f.k==='fly'){const a=lerp(f.x,40-RX,u*u),b=lerp(y,ST+30,u*u);put(pic('tic'),a,b,u*6,1-u*.4)}}
 fx=fx.filter(f=>f.t<f.l)};
const hud=t=>{const m=s.m,f=s.fl;if(!fin&&(s.ph==='fly'||s.ph==='tube'||s.ph==='tip'||s.ph==='top')){const h=Math.max(0,Math.min(TOP,s.y/U|0));txt(h+' m',200,ST+34,39,C.cream,{ol:C.ink});const hw=(''+h).length*11+44;
  if(f)for(let i=0;i<f.flaps;i++)at(200+hw+i*Math.min(22,(122-hw)/Math.max(1,f.flaps-1)),ST+21,0,.5,()=>CAPE(m.eq.cape,t,300));
  /* a small tower at the side: where you are in this sky, your best, and what is waiting */
  const i=f?skyAt(s.y/U):0,a=floorOf(i)*U,b=SKIES[i].top*U,y0=SB-70,y1=ST+120,Y=v=>lerp(y0,y1,clamp((v-a)/(b-a),0,1)),x=19-edge();line([[x,y0],[x,y1]],C.ink,8);line([[x,y0],[x,y1]],C.cream,4);const bs=(m.on?m.tour[m.on]||0:m.best)*U;if(bs>a&&bs<b){const q=Y(bs);poly([[x,q-12],[x+17,q-7],[x,q-2]]);inkd(C.red,0,{w:1.8});line([[x-5,q],[x+5,q]],C.ink,2.4)}
  if(!f.tour&&i>=m.open&&i<8){ell(x,y1-6,12);inkd(C.cream,0,{w:2.4});ell(x,y1-6,8);fill(C.red);star(x,y1-5.6,5.4);fill(C.cream)}else if(i===8){star(x,y1-4,11);inkd(C.gold,0,{w:2})}const q=Y(s.y);ell(x,q,7);inkd(BODY[FL[m.fly].look[0]],0,{w:2.4})}
 /* away on tour: the pier's name hangs on the tower */
 if(m.on&&s.ph==='pad'&&!fin){const n=TOURS.find(q=>q.id===m.on).name,w=n.length*10+44,y=ST+196;box(200-w/2,y-19,w,38,4);inkd(C.red,0,{w:3});box(200-w/2+4,y-15,w-8,30,2);pen(1.4,C.cream);txt(n,200,y+1,19,C.cream,{max:w-22})}
 if(bigT){bigT.a+=DT;const u=bigT.a/(bigT.s?2.4:1.9);if(u>=1)bigT=null;else{const k=u<.12?u/.12:u>.85?(1-u)/.15:1,y=bigT.g?SB-(SB-ST)*.13:ST+(SB-ST)*.24;at(200,y,-.03,1,()=>{g.globalAlpha=k;const w=Math.min(372,bigT.t.length*15+60);g.save();g.scale(1,k);box(-w/2,-27,w,54,4);inkd(bigT.g?C.red:C.cream,0,{w:3.4});box(-w/2+5,-22,w-10,44,2);pen(1.6,bigT.g?C.cream:C.ink);g.restore();txt(bigT.t,0,1,25,bigT.g?C.cream:C.ink,{max:w-34});g.globalAlpha=1})}}
 if(talk){talk.a+=DT;if(talk.a>talk.l)talk=null;else{const o=talk.o,x=clamp(o.x,86,314),y=sy(o.y)-52,k=Math.min(1,talk.a*9);at(x,y,0,k,()=>{g.font=`900 16px ${FONT}`;const w=g.measureText(talk.t).width+26;poly([[-6,12],[8,12],[o.x-x,30]]);inkd(C.white,0,{w:2.4});box(-w/2,-17,w,32,9);inkd(C.white,0,{w:2.4});poly([[-5,10],[7,10],[(o.x-x)*.8,24]]);fill(C.white);txt(talk.t,0,0,16)})}}
 if(after&&s.ph==='pad'){after.t+=DT;const a=after.t,k=Math.min(1,a*5),o=a>3.4&&!s.m.boxes.length?Math.max(0,1-(a-3.4)*2.5):1;if(o>0&&!fin){g.globalAlpha=o;const y=sy(0)-196;at(200,y,-.03,k<1?.6+k*.5:1,()=>{const w=132;box(-w/2,-33,w,66,4);inkd(after.f.newbest?C.red:C.cream,0,{w:3.4});box(-w/2+5,-28,w-10,56,2);pen(1.6,after.f.newbest?C.cream:C.ink);txt(after.f.h+' m',0,1,36,after.f.newbest?C.cream:C.ink,{max:w-26})});g.globalAlpha=1}}};
const drawHands=t=>{if(fin||sheetOn||cardOn||calmHand)return;const m=s.m,f=s.fl,now=!wait&&s.ph==='fly'&&!m.met.flap&&f.flaps>0&&s.v<95&&s.v>-160;if(wait){glove(214,s.ph==='fly'?Math.min(SB-60,sy(s.y)+40)+abs(sin(performance.now()/300))*8:sy(60),1);return}if(s.ph==='pad'){if(idle>1.6&&!swing){if(m.boxes.length&&!opening){const q=abs(sin(t*3.4));const k=$('odds').hidden?1:.58;glove(200+14*k,sy(0)-(k<1?14:0)-q*10*k,k,1-q)}else if(!opening&&(m.flights<3||idle>8)){const near=abs(lightAt(s))<.2?1:0,k=$('bar').children.length?.58:1;glove(200+14*k,sy(0)-(k<1?14:6)+(1-near)*10*k,k,near);if(near&&!fx.some(f=>f.k==='ring'))ring(200,8,C.cream,40,.4,4)}}}
 else if(!now&&s.ph==='fly'&&!taught.slide&&m.flights<4&&f.t>.35||s.ph==='rain'&&!taught.slide&&m.flights<4){const y=s.ph==='fly'?Math.min(SB-46,sy(s.y)+112):sy(0)+4,x=200+sin(t*3)*66;line([[128,y-14],[272,y-14]],'rgba(36,26,31,.55)',7);line([[128,y-14],[272,y-14]],C.cream,3.4);for(const d of[-1,1])line([[200+d*62,y-22],[200+d*74,y-14],[200+d*62,y-6]],C.cream,4);glove(x,y-8)}
 if(now){const q=abs(sin(t*5));glove(Math.min(330,s.x+40),sy(s.y)+20-q*8,1,1-q)}};
let calmHand=false;
const drawFar=t=>{const p=.34,c=shown.cam*p,sp=175;for(let n=Math.floor((c-300)/sp);n*sp<c+SH+200;n++){const hy=n*sp/p;if(n<1)continue;const i=skyAt(Math.max(0,hy)/U);if(hy/U>TOP)continue;const L=FAR[i],q=(n*7919)%97/97,k=((n*31)%L.length+L.length)%L.length,S=farPic(i,k);const x=(n%2?.12+q*.26:.62+q*.26)*SW-RX+sin(t*.15+n)*9;g.globalAlpha=k?.5:.8;put(S,x,GY-(n*sp-c)-120,0,.8+q*.5);if(RX>150)put(farPic(i,(k+1)%L.length),(x+SW*.45+RX)%SW-RX,GY-(n*sp-c)-40,0,.7+q*.4);g.globalAlpha=1}};
const draw=dt=>{DT=dt;const t=s.t+t0,o=cv.getContext('2d');g=o;g.setTransform(DPR*K,0,0,DPR*K,0,0);
 /* where the eye is */
 const anchor=GY-(ST+(SB-ST)*.63);let want=Math.max(0,s.y-anchor);if(s.ph==='pad'||s.ph==='rain')want=0;if(s.ph==='tube'||s.ph==='drop')shown.cam=want;else shown.cam+=(want-shown.cam)*Math.min(1,dt*(s.ph==='fly'?11:9));
 const h=(shown.cam+anchor)/U,P=palAt(clamp(h,0,TOP)),q=g.createLinearGradient(0,0,0,SH);q.addColorStop(0,P[0]);q.addColorStop(1,P[1]);g.fillStyle=q;g.fillRect(0,0,SW,SH);
 g.save();if(shake>.3){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)}g.translate(RX,0);
 rays+=dt*(s.ph==='fly'?.05:.018);g.fillStyle=P[2];g.globalAlpha=.42;const cx=200,cy=ST+26,R=Math.hypot(SW,SH)*1.05;g.beginPath();for(let i=0;i<16;i++){const a=rays+i*TAU/16;g.moveTo(cx,cy);g.lineTo(cx+cos(a)*R,cy+sin(a)*R);g.lineTo(cx+cos(a+TAU/32)*R,cy+sin(a+TAU/32)*R);g.closePath()}g.fill();g.globalAlpha=1;
 drawFar(t);const h0=shown.cam-(SH-GY)-40,h1=shown.cam+GY+60;
 if(h0<330)drawPier(t);drawTower(Math.max(0,h0),h1,t);
 /* the light at the top can be seen from the first moment */
 if(h1<TOP*U){const z=(s.ph==='pad'||s.ph==='rain')?1:.0;if(z){const w=1+.16*sin(t*2.6),y=ST+84;for(let i=0;i<8;i++){const a=i*TAU/8+t*.2;line([[200+cos(a)*9*w,y+sin(a)*9*w],[200+cos(a)*(i%2?14:19)*w,y+sin(a)*(i%2?14:19)*w]],C.gold,2.2)}star(200,y,8*w,.5);inkd(C.gold,0,{w:2})}}
 if(h0<330)drawDeck(t);
 if(h0<200){put(padPic(),200,sy(0)-20);if(s.ph==='pad'||s.ph==='fly'&&s.y<300||s.ph==='tube')bulbs(t);put(buttonPic(),200,sy(0)-22+(swing&&swing.t>.08?9:hero.sq>0&&s.y<200?hero.sq*9:0))}
 if(s.ph!=='pad'&&s.ph!=='rain')drawObs(t);const G=s.G||s.gone;if(s.G)drawGate(s.G,sy(s.G.y),t);else if(s.gone&&t-s.gone.gone<1.4&&sy(s.gone.y)<SH+300){const u=t-s.gone.gone;at(200,sy(s.gone.y)-120,u*2.2,1,()=>{g.translate(-200+u*260,-u*160+u*u*300);const k=GART[s.gone.i];put(spr('gate'+s.gone.i,...k),200,120)})}
 if(h0<200){thumpAt(t);dot()}
 if(s.G&&s.G.aim){g.globalAlpha=.25+.35*abs(sin(t*18));g.fillStyle=C.cream;g.fillRect(s.G.bx-26,sy(s.G.y),52,SH);g.globalAlpha=1}if(s.G&&s.G.flash&&t-t0-s.G.flash<.2)BOLT(s.G.bx,sy(s.G.y)-10,SH);
 if(s.ph==='rain')drawRain(t);else if(fin<10)drawHero(t);if(s.ph==='pad'&&(s.m.boxes.length||opening)&&!cardOn&&!fin){const u=opening?opening.t:0,hop=opening?-abs(sin(u*22))*10-u*30:-abs(sin(t*4))*7;at(200,sy(0)-49+hop,opening?sin(u*60)*.16*(1+u*2):sin(t*4)*.05,1.3+u*.5,()=>MB(0,0,1.15,s.m.gold>=GOLDBY-1));if(s.m.boxes.length>1)txt('× '+s.m.boxes.length,256,sy(0)-50,21,C.cream,{ol:C.ink})}
 if(s.ph!=='pad'&&s.ph!=='rain')drawObs(t,1);
 /* the dark */
 const dk=clamp((h-SKIES[5].top+2)/8,0,1)*clamp((SKIES[6].top+6-h)/8,0,1),dark=s.fl&&s.fl.tour&&s.m.on==='dark'?Math.max(dk,clamp(h/30,0,1)):s.m.on==='odd'&&s.fl&&s.fl.tour?0:dk;if(dark>.01&&(s.ph==='fly'||s.ph==='tip')){const L=s.fl,r=(96+150*Math.min(1.35,Math.max(L.light,.0))*s.M.light+sin(t*7)*4)*1.35,x=s.x,y=sy(s.y),w=g.createRadialGradient(x,y,r*.3,x,y,r);w.addColorStop(0,'rgba(12,12,34,0)');w.addColorStop(.75,'rgba(12,12,34,.62)');w.addColorStop(1,'rgba(12,12,34,.9)');g.globalAlpha=dark;g.fillStyle=w;g.fillRect(-RX-20,-20,SW+40,SH+40);g.globalAlpha=1;for(const o of s.ob)if(o.k==='lamp'){const yy=sy(o.y);if(yy>-60&&yy<SH+60){g.globalAlpha=.55+.2*sin(t*3+o.x);put(pic('lamp1'),o.x,yy+sin(t*2.2+o.x)*3,sin(t*2+o.x)*.08);g.globalAlpha=1}}if(s.G)for(const p of gateSpots(s.G,s)){g.globalAlpha=.3;ell(p.x,sy(s.G.y)-6,60+6*sin(t*5));fill('#ffe08a');g.globalAlpha=1}}
 drawFx(dt);if(fin)drawFin(t,dt);
 /* on a wide screen the stage has curtains */
 if(wide&&RX>40){for(const d of[-1,1]){const e=edge(),x0=d<0?-RX-30:400+e,w=RX+30-e,n=Math.max(2,Math.round(w/46));for(let i=0;i<n;i++){const S=spr('cur'+(i%2)+Math.round(w/n),w/n+2,240,0,0,()=>{g.fillStyle=i%2?'#a5301c':C.red;g.fillRect(0,0,w/n+2,240);for(let y=2;y<240;y+=5)line([[w/n*.55+4*sin(y),y],[w/n+2,y]],'rgba(60,10,8,.45)',1.7);line([[1,0],[1,240]],C.ink,2.2)});for(let y=-20;y<SH+20;y+=240)put(S,x0+i*w/n,y)}line([[d<0?-e:400+e,-20],[d<0?-e:400+e,SH+20]],C.ink,9);line([[d<0?-e:400+e,-20],[d<0?-e:400+e,SH+20]],C.cream,4.4)}}
 hud(t);drawHands(t);g.restore();
 if(flash>0&&!calm){g.fillStyle='rgba(255,248,225,'+flash*.55+')';g.fillRect(0,0,SW,SH)}};
/* ---- the ending ---- */
const TALE=['At the top there is a lamp, a stool, and a very old flea with a hammer.','“I was the first,” says Josephine. “They hit the button and up I went. Nobody had thought about down.”','“So I built a way home. One plank a night, starting from here. I only never knew how far it was.”','“Then one evening, far below, somebody played a tuba. Badly. I have been nailing faster ever since.”','“And now you come up the wrong way. Is that a net down there? A real one?”'],
 TALE2=['And that is who built the tallest tower in the world. From the top, looking for the way home.','The lamp is still lit. Somebody might be up there who needs it.','THE END'];
const finTap=()=>{if(finT<.7)return;snd('tap');finT=0;if(fin<5){fin++;return}if(fin===5){fin=0;s.jo=1;s.ph='drop';s.dropT=0;s.dropY=s.y;snd('drop');return}if(fin>=10&&fin<12){fin++;crowdUp=1;return}if(fin===12){fin=0;const m=s.m;m.finSeen=1;m.fleas.jo=1;m.start=8;s.M=mods(m);save();card([fleaIcon('jo',150),el('h3','','Josephine'),el('p','say','“Home.”'),el('p','','She will fly for you now. And six other piers would like to see this circus. They are under <b>Tower</b>, whenever you like.'),two(go('Good!',uncard))],'gold')}};
let finT=0;const drawFin=(t,dt)=>{finT+=dt;const a=Math.min(1,finT*2.4);let words='';if(fin>=1&&fin<=5){words=TALE[fin-1];sprMid(fleaPic('jo',fin===5?'cheer':'hold',fin===5?'happy':''),262,sy(TOP*U-34)+1,0,1,1)}else if(fin>=10){words=TALE2[fin-10];const y0=sy(0);sprMid(fleaPic('jo','cheer','happy'),160,y0-abs(sin(t*7))*12,0,1,1);sprMid(fleaPic(s.m.fly==='jo'?'mister':s.m.fly,'cheer','happy'),240,y0-abs(sin(t*7+1))*12,0,1,1);if(Math.random()<dt*2.6&&!calm){const x=40+Math.random()*320,y=260+Math.random()*220;bits(x,y,20,[C.gold,C.red,C.cream,C.pink],250,{k:'star',l:1.2});snd('pop',1)}}
 if(!words)return;g.globalAlpha=a;const big=words==='THE END',y=ST+128;box(18,y-52,364,big?92:132,4);inkd(C.cream,0,{w:3.4});box(24,y-46,352,big?80:120,2);pen(1.6);if(big)txt(words,200,y-6,42,C.red);else{g.font=`700 17.5px ${FONT}`;g.textAlign='center';g.textBaseline='middle';const L=[];let l='';for(const w of words.split(' ')){if(g.measureText(l+w).width>322){L.push(l);l=''}l+=w+' '}L.push(l);g.fillStyle=C.ink;L.forEach((q,i)=>g.fillText(q.trim(),200,y+14+(i-(L.length-1)/2)*23.5))}
 if(finT>1.6){const q=abs(sin(t*3));glove(348,y+(big?46:84)+q*5,.62,1-q)}g.globalAlpha=1};
/* ---- the loop ---- */
let acc=0,last=0,raf=0,slowN=0,frames=0;
const tick=dt=>{t0+=0;padT+=dt;idle+=dt;for(const k of['shake'])shake=Math.max(0,shake-dt*34);flash=Math.max(0,flash-dt*3);zapT=Math.max(0,zapT-dt);crowdUp=crowdUp>0?crowdUp-dt*.45:0;hero.sq*=Math.max(0,1-dt*9);if(hero.spin>0)hero.spin=Math.max(0,hero.spin-dt*2.4);s.dip=Math.max(0,(s.dip||0)-dt*5);
 if(opening){opening.t+=dt;if(opening.t>.5)opened()}if(shown.tix!==s.m.tix){const d=s.m.tix-shown.tix,n=Math.sign(d)*Math.max(1,Math.ceil(abs(d)*dt*7));shown.tix=abs(d)<=abs(n)?s.m.tix:shown.tix+n;$('pn').textContent=shown.tix;if(shown.tix===s.m.tix)purse(1)}
 if(wait||sheetOn||cardOn)return;if(!fin&&later.length)for(const n of later.splice(0,9).slice(-3))news(...n);if(trickQ.length&&s.ph==='pad'&&!opening&&padT>.25)for(const n of trickQ.splice(0,3))news('New trick: '+n,'g',4200);if(s.ph==='pad'&&s.m.read<s.m.open&&!s.m.boxes.length&&!opening&&!fin&&padT>.5){plank(s.m.read);return}if(swing){swing.t+=dt;if(swing.t>=.1){const j=swing.j;swing=null;after=null;$('news').replaceChildren();strike(s,j);bar();events()}else return}
 if(fin>=1&&fin<9){s.y+=(TOP*U+0-s.y)*Math.min(1,dt*4);s.x+=(172-s.x)*Math.min(1,dt*4);s.t+=dt;return}
 if(keys.l||keys.r)s.tx=clamp(s.tx+((keys.r?1:0)-(keys.l?1:0))*470*dt,24,376);
 let k=1;if(slowmo>0){slowmo-=dt;k=.22}if(s.ph==='fly'&&!s.m.met.flap&&s.fl.flaps>0&&s.v<80&&s.v>-60)k=.28;acc+=dt*k;let n=0;while(acc>=1/60&&n++<8){acc-=1/60;const was=s.got;step(s);if(s.ph==='rain'&&s.got!==was)s.dip=1;events();if(s.ph==='top'&&!s.m.finSeen&&!s.fl.tour){s.m.fin=1;save();fin=1;finT=0;$('news').replaceChildren();break}}if(n>=8)acc=0};
const frame=now=>{raf=requestAnimationFrame(frame);const dt=clamp((now-last)/1000||.016,0,.05);last=now;tick(dt);/* a new size empties the picture, so it comes before the drawing */frames++;if(dt>.026)slowN++;if(frames>=150){if(slowN>90&&DPR>1.05){qual=Math.max(1,Math.min(qual,DPR)-.33);size()}frames=slowN=0}draw(dt);music()};
/* the feed calls these */
function pause(){stopped=true;letAll();save();if(raf)cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running')AC.suspend().catch(()=>{})}
function resume(){if(!stopped&&raf)return;if(s.ph==='fly'||s.ph==='rain'||s.ph==='tube')wait=true;stopped=false;last=performance.now();acc=0;if(AC&&!muted&&AC.state==='suspended')AC.resume().catch(()=>{});if(!raf)raf=requestAnimationFrame(frame)}
/* for the feed: a word on how it is going */
function tell(){const m=s.m;return m.finSeen?`Finished. Josephine is home. ${owned(m).length} of 50 fleas.`:`Best ${m.best} m of ${TOP}. In ${SKIES[m.open].name}. ${owned(m).length} of 50 fleas.`}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);addEventListener('resize',()=>{size();if(!raf)draw(0)});addEventListener('blur',letAll);
size();drawMute();$('pn').textContent=s.m.tix;bar();
if(s.m.fin&&!s.m.finSeen){strike(s,{q:1,perfect:0,p:0});s.ev.length=0;s.ph='top';s.y=TOP*U;s.fl.sky=8;s.fl.top=TOP*U;s.fl.n.top=1;s.ob=[];shown.cam=s.y-500;fin=1;bar()}
resume();

/* own.js */
// Higher, Mr. Flea: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null;
const showTo=x=>{s.tx=clamp(s.tx+clamp(x-s.tx,-24,24),24,376)};
const showClear=()=>{s.ev.length=0;swing=opening=after=bigT=talk=null;fx=[];ptr=null;wait=false;padT=idle=slowmo=flash=zapT=crowdUp=0;hero={sq:0,rot:0,pose:'stand',mood:''};later.length=trickQ.length=0;$('news').replaceChildren();shown.cam=0;shown.tix=s.m.tix;$('pn').textContent=s.m.tix;bar()};
const showNew=()=>{const m=fresh();m.read=9;m.met.flap=1;m.finSeen=1;m.tix=0;s=newGame(m,(Math.random()*1e9)|0);s.lt=-.35;showClear();padT=1};
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true,
 back:()=>{if(s.ph==='fly'||s.ph==='rain'||s.ph==='tube')wait=true},
 tell,
 // the mallet falls on the star, the flea steers from hoop to hoop, flaps at the top of its jump, and is caught in the net
 show:{
  start(){kept={s,fin,taught};taught={slide:1};fin=0;showNew()},
  step(){const m=s.m,f=s.fl;wait=false;idle=0;m.flights=0;m.boxes.length=0;m.dares.length=0;if(m.open>3&&s.ph==='pad'){showNew();return}
   if(s.ph==='pad'){if(padT>.9&&canHit()&&Math.abs(lightAt(s))<zoneOf(s)*.9){m.bell=0;swing={t:0,j:judge(s),lt:s.lt}}return}
   if(s.ph==='drop'){f.from=-1;return}
   if(s.ph==='rain'){const o=s.fall.filter(o=>!o.done&&!o.low&&s.rt>=o.t0).sort((a,b)=>a.y-b.y)[0];if(o)showTo(o.x);return}
   if(s.ph!=='fly')return;
   if(f.flaps>0&&s.v<62&&s.v>-60)flap(s);
   const G=s.G;let x=null,best=1e9;
   if(G&&!G.gone&&G.y-s.y<300&&s.v>0){const p=gateSpots(G,s).sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];if(p)x=p.x}
   if(x===null)for(const o of s.ob){if(o.dead||o.hit)continue;const dy=o.y-s.y,up=s.v>-20;let w=o.x;
    if(o.k==='flat')w=o.gx===undefined?200:o.gx;else if(o.k==='draft')w=o.cx===undefined?o.x:o.cx;else if(!['hoop','bal','help','tic','box','line','kite','jar','cog','lamp','star'].includes(o.k))continue;
    if(o.k==='draft'?dy>300||s.y>o.y1:up?dy<4||dy>430:dy>20||dy<-400)continue;
    const c=Math.abs(dy)+Math.abs(w-s.x)*.7-(o.k==='help'||o.k==='hoop'?60:0);if(c<best){best=c;x=w}}
   if(x===null)x=s.x;
   for(const o of s.ob){const dy=o.y-s.y;if(o.dead||o.hit||dy<-20||dy>150)continue;if(['gull','pend','mothy'].includes(o.k)&&Math.abs(o.x-x)<62)x=o.x+(s.x<o.x?-76:76);else if(o.k==='cloud'&&Math.abs(o.x-x)<o.hw)x=o.x<200?o.x+o.hw+30:o.x-o.hw-30;else if(o.k==='cloudz'&&o.aim&&Math.abs(o.bx-x)<50)x=o.bx+(s.x<o.bx?-60:60)}
   showTo(x)},
  // a clean start on the pier for somebody new. Anybody else is back where they were
  end(){({s,fin,taught}=kept);kept=null;showClear();if(fin)shown.cam=s.y-500}
 }
});

})();
