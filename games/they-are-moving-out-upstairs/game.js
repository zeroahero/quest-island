/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access; seeded chance; steps of 1/60 s. x runs along the terrace in units (one slab is 40), y is height above it. */
const DT=1/60,SL=40,TOP=470,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sgn=v=>v<0?-1:1;
const rnd=S=>{S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},between=(S,a,b)=>a+rnd(S)*(b-a),pick=(S,a)=>a[Math.floor(rnd(S)*a.length)];

/* ---- what falls. w: half its width, h: height, wt: 0 light, 1 hits, 2 cracks a slab, 3 goes through. v: how fast it falls. c: 1 can be caught, -1 has prickles.
   soft: hurts nobody. push: can be pushed by running. m: metal. life: seconds it stays. tip: what a catch is worth */
const K={
 cushion:{n:'A cushion',w:17,h:13,wt:0,v:150,c:1,soft:1,push:1,life:15,tip:2,say:'Lands softly, and so does whatever lands on it.'},
 vase:{n:'A vase',w:11,h:30,wt:0,v:172,c:1,life:3,tip:4,say:'Has been in the family for years. Be under it.'},
 mattress:{n:'A mattress',w:36,h:17,wt:0,v:165,soft:1,push:1,life:17,tip:0,say:'Throws back what lands on it. Run into it and it slides.'},
 piano:{n:'The piano',w:44,h:46,wt:3,v:215,life:1,tip:0,say:'Goes through the floor. Plays one chord on the way.'},
 fish:{n:'A goldfish',w:13,h:20,wt:0,v:160,c:1,life:5.5,tip:6,say:'Must be caught. If it is not, it waits in its puddle for a moment.'},
 clock:{n:'The tall clock',w:13,h:46,wt:1,v:205,life:12,m:1,tip:0,say:'Rings three times, and then it jumps.'},
 books:{n:'Some books',w:16,h:20,wt:1,v:190,life:4,tip:0,say:'One parcel. Comes undone half way.'},
 rug:{n:'A rug',w:30,h:12,wt:0,v:170,soft:1,push:1,life:12,tip:0,say:'Rolls itself out over holes and puddles.'},
 ball:{n:'A big ball',w:18,h:36,wt:0,v:200,push:1,life:12,tip:0,say:'Does not want to stop. Run into it and it goes your way.'},
 magnet:{n:'A magnet',w:18,h:28,wt:1,v:210,life:9,tip:0,say:'Whatever is made of metal comes to it.'},
 safe:{n:'The safe',w:19,h:36,wt:3,v:250,life:1,m:1,tip:0,say:'Narrow, quick, and straight through.'},
 mirror:{n:'A mirror',w:15,h:38,wt:0,v:172,c:1,life:3,tip:7,say:'Break it and the next things come sooner.'},
 wardrobe:{n:'A wardrobe',w:26,h:58,wt:2,v:215,life:7,tip:0,say:'Somebody forgot to empty it.'},
 cat:{n:'The cat',w:14,h:20,wt:0,v:120,c:1,soft:1,life:15,tip:5,say:'Lands on its feet. Goes where it likes.'},
 jack:{n:'A box with a crank',w:18,h:27,wt:1,v:200,life:15,tip:0,say:'Opens when something lands beside it. Up they all go.'},
 bowling:{n:'A bowling ball',w:11,h:22,wt:2,v:250,life:9,tip:0,say:'Cracks a slab, then rolls until it finds a hole.'},
 umbrella:{n:'An umbrella',w:19,h:26,wt:0,v:78,c:1,soft:1,life:4,tip:3,say:'Takes its time. Catch it, and what you carry is ready again.'},
 teaset:{n:'A pot of coffee',w:14,h:24,wt:0,v:165,c:1,life:3,tip:3,say:'Catch it and somebody gets a refill.'},
 tub:{n:'The bathtub',w:34,h:28,wt:2,v:225,life:10,m:1,tip:0,say:'Still full. Stops a hole when it falls into one.'},
 lamp:{n:'A lamp',w:15,h:44,wt:1,v:185,life:12,m:1,tip:0,say:'Fine on dry stone. Not beside water.'},
 phone:{n:'A telephone',w:14,h:18,wt:1,v:200,life:8,tip:3,say:'Rings four times. Touch it to answer, or a guest will.'},
 vacuum:{n:'A vacuum cleaner',w:19,h:26,wt:1,v:200,life:6,m:1,tip:0,say:'Still switched on. Pulls at everything light, and at you.'},
 fridge:{n:'The fridge',w:22,h:54,wt:2,v:235,life:6,m:1,tip:0,say:'Freezes the ground. Ice is slippery, and nothing breaks it.'},
 plant:{n:'A pot plant',w:14,h:32,wt:1,v:190,life:15,tip:0,say:'Give it water and stand back.'},
 drawers:{n:'A chest of drawers',w:24,h:38,wt:2,v:200,life:4,tip:0,say:'The drawers get here first.'},
 fan:{n:'A fan',w:17,h:36,wt:1,v:195,life:8,m:1,tip:0,say:'Blows what falls beside it off its path.'},
 feather:{n:'A feather bed',w:32,h:22,wt:0,v:130,soft:1,life:7,tip:0,say:'Bursts. In the feathers, everything falls slowly.'},
 cactus:{n:'A cactus',w:13,h:34,wt:1,v:190,c:-1,life:13,tip:0,say:'Not everything is for catching.'},
 paint:{n:'A bucket of paint',w:13,h:22,wt:1,v:200,life:1,m:1,tip:0,say:'Sticky underfoot for a while.'},
 gramophone:{n:'A gramophone',w:18,h:38,wt:1,v:190,life:8,m:1,tip:0,say:'While it plays, the guests sway out of the way.'},
 parrot:{n:'A parrot',w:14,h:34,wt:1,v:160,c:1,life:11,m:1,tip:8,say:'Repeats everything it hears.'},
 box:{n:'The last box',w:17,h:20,wt:0,v:40,c:1,soft:1,life:99,tip:0,say:'It is very light.'},
 book:{n:'A book',w:11,h:8,wt:0,v:200,life:4,tip:0,sub:1},drawer:{n:'A drawer',w:14,h:10,wt:0,v:210,life:4,tip:0,sub:1}};
const KID=Object.keys(K).filter(k=>!K[k].sub);

/* ---- what they do to one another: the book of meetings */
const PAIR={
 'mattress+piano':'The piano went home.','mattress+safe':'Even the safe. It looked surprised.','mattress+wardrobe':'Up again, coats and all.','mattress+bowling':'A strike, upstairs.','mattress+ball':'The ball thinks this is its birthday.',
 'mattress+mattress':'Two beds, one very good night.','mattress+cat':'It did not bounce. It is asleep.','mattress+fridge':'Returned to sender, still cold.','mattress+tub':'It rained upwards for a moment.','mattress+drawers':'Folded, sorted, and gone again.',
 'cushion+vase':'Not a scratch.','cushion+fish':'It barely noticed the journey.','cushion+mirror':'Seven years of nothing special.','cushion+teaset':'Not a drop.','cushion+clock':'It rings, but only to itself.','cushion+cat':'That is the cat’s cushion now.',
 'tub+lamp':'Everybody’s hair stood up.','tub+plant':'It had only been thirsty.','tub+fish':'A bigger bowl. At last.','tub+fridge':'The café now has a skating rink.','fish+plant':'It had only been thirsty. So had the fish.','fish+cat':'It carried the fish back by the scruff.',
 'cat+parrot':'They are having a talk about it.','cat+vacuum':'We do not know how it got up there.','cat+cactus':'It says it meant to do that.','cactus+ball':'Bang.','cactus+mattress':'So that is what was inside.','cactus+feather':'It took one prickle.',
 'fan+umbrella':'Last seen over the harbour.','fan+feather':'Snow, in June.','fan+book':'Everybody got a page.','fan+cushion':'It has always wanted to fly.',
 'magnet+safe':'It turned in mid-air, like a dancer.','magnet+clock':'Time stands still here.','magnet+tub':'It came at once.','magnet+fridge':'For once the fridge stuck to the magnet.',
 'jack+piano':'Surprise.','jack+safe':'The lid was stronger than anybody thought.','jack+guest':'A lady went up as well, and kept her coffee.','phone+parrot':'It said we were out.','clock+parrot':'It rings on the hour now. Every hour is now.',
 'gramophone+parrot':'It knows the second verse.','gramophone+piano':'The best evening on this street for years.','vacuum+feather':'All gone. It coughed.','rug+paint':'Under the rug, like everything else.','rug+tub':'Nice and dry. Do not lift it.','bowling+vase':'It was not even aiming.','plant+piano':'The tree has a piano in it.'};
const PID=Object.keys(PAIR),pid=(a,b)=>PAIR[a+'+'+b]?a+'+'+b:PAIR[b+'+'+a]?b+'+'+a:'';

/* ---- what the waiter carries: cd is the rest after it */
const TOOL={
 parasol:{n:'Parasol',cd:4.2,cost:0,at:0,say:'Up it goes. Whatever comes down on it slides off to the side.'},
 tray:{n:'Tray',cd:1.3,cost:110,at:3,say:'One swing. Quick to use again, but you have to mean it. Sends things straight back up.'},
 whistle:{n:'Whistle',cd:4,cost:130,at:4,say:'The nearest guest picks up chair, table and cup, and moves to the other side of you.'},
 broom:{n:'Broom',cd:3,cost:140,at:6,say:'Sweeps everything beside you away, in the air or on the ground.'},
 tiles:{n:'Bag of slabs',cd:4.5,cost:180,at:8,say:'Hold one up and things break on it. The rest mends the ground, and whoever fell through is back.'},
 butter:{n:'Butter',cd:2.4,cost:180,at:11,say:'A long quick slide. Whatever you slide under is knocked back up.'},
 net:{n:'Fishing net',cd:4.4,cost:220,at:13,say:'For a moment you catch everything near you that is not too heavy.'},
 bell:{n:'Hand bell',cd:8.5,cost:240,at:16,say:'Upstairs, they change their minds. What is still high up goes back in.'},
 pump:{n:'Garden hose',cd:6.2,cost:270,at:19,say:'Washes whatever is above you back up to its window. Wets the ground.'},
 balloons:{n:'Balloons',cd:6,cost:300,at:22,say:'Tied to the nearest thing above you. Up it goes, and home.'},
 pot:{n:'Coffee pot',cd:9.5,cost:350,at:26,say:'A refill for whoever needs it most, wherever they sit.'},
 cake:{n:'A very large cake',cd:12,cost:420,at:30,say:'Set it down. The next thing that lands there stays there.'}};
const TID=Object.keys(TOOL);
/* ---- small habits, two at a time */
const HABIT={
 arms:{n:'Long arms',cost:100,at:2,say:'You catch things from further away.'},
 feet:{n:'Light feet',cost:130,at:4,say:'You run faster.'},
 hat:{n:'A thick hat',cost:140,at:6,say:'The first thing on your head each evening does nothing.'},
 back:{n:'A strong back',cost:160,at:9,say:'What you push goes further and faster.'},
 hands:{n:'Quick hands',cost:190,at:12,say:'What you carry is ready again sooner.'},
 legs:{n:'Long legs',cost:190,at:15,say:'You jump over holes two slabs wide.'},
 ears:{n:'Good ears',cost:220,at:18,say:'You hear them at the window, so the shadows come sooner.'},
 charm:{n:'Good manners',cost:260,at:21,say:'Tips are a third bigger.'},
 calm:{n:'A calm voice',cost:290,at:24,say:'Each guest keeps the first drop they would have spilled.'},
 glue:{n:'Good cement',cost:320,at:28,say:'Every slab can take one more knock.'}};
const HID=Object.keys(HABIT);

/* ---- who is moving out */
const HOUSE=[
 {id:'plum',n:'The Plums',sub:'Ninth floor, window side',say:'Six people, one piano.',move:''},
 {id:'museum',n:'The small museum',sub:'Eighth floor, please do not touch',say:'They let things down on ropes. The ropes are old.',move:'rope'},
 {id:'circus',n:'The circus family',sub:'Seventh floor, all of it',say:'Nobody there has ever just dropped a thing.',move:'arc'},
 {id:'tidy',n:'A very tidy man',sub:'Sixth floor, left, left again',say:'From left to right, in pairs, on the beat.',move:'tidy'},
 {id:'giant',n:'The giantess',sub:'Fourth and fifth floor',say:'Fewer things. Bigger things.',move:'giant'},
 {id:'twins',n:'The twins',sub:'Third floor, two front doors',say:'“That one is mine.” “It is not.”',move:'twins'},
 {id:'night',n:'The night shift',sub:'Second floor, ring softly',say:'They sleep by day, so they move by night.',move:'night'},
 {id:'last',n:'The ninth floor',sub:'One more time',say:'Nearly done.',move:''}];

/* ---- the evenings. k: what falls and how often, new: shown alone first, len: seconds, ev: seconds between things, g: guests, d: the dare */
const R=(h,n,len,ev,nw,k,g,d)=>({h,n,len,ev,nw:nw?nw.split(' '):[],k,g,d});
const ROUND=[
 R(0,'Cushions first',34,2.5,'cushion vase','cushion3 vase4',2,'catch5'),
 R(0,'Then the bed',44,2.5,'mattress piano','cushion2 vase3 mattress2 piano2',2,'back1'),
 R(0,'Mind the goldfish',48,2.35,'fish clock','cushion2 vase3 mattress2 piano1 fish3 clock2',3,'fish'),
 R(0,'The library',50,2.3,'books rug','vase3 books3 rug2 piano2 clock2 cushion1 mattress1',3,'holes2'),
 R(0,'Six people, one piano',56,2.15,'ball','vase3 ball2 piano3 mattress3 fish2 clock2 books2 rug1',3,'back3'),
 R(1,'On loan',52,2.3,'magnet safe','vase4 magnet2 safe3 cushion2 clock2 books1',3,'catch8'),
 R(1,'Room of mirrors',54,2.2,'mirror wardrobe','mirror3 wardrobe2 vase3 mattress2 safe2 rug1',3,'flat'),
 R(1,'The Egyptian cat',56,2.2,'cat','cat2 mirror3 vase3 cushion2 fish2 safe2 magnet1 wardrobe1',3,'meet3'),
 R(1,'Heavy items',58,2.05,'','safe3 wardrobe3 piano2 mattress3 magnet2 vase3 rug2',3,'holes4'),
 R(1,'Closing time',62,1.95,'','safe2 wardrobe2 piano2 mattress2 vase4 mirror3 clock2 cat1 fish2',3,'dry'),
 R(2,'Roll up',54,2.2,'jack bowling','jack2 bowling2 ball3 vase4 cushion3 cat2',3,'meet2'),
 R(2,'The lady with the umbrella',56,2.05,'umbrella teaset','umbrella3 teaset2 jack2 ball2 vase3 clock2 bowling2 mattress1',3,'catch10'),
 R(2,'The strong man’s things',58,2,'','safe3 bowling3 jack3 piano2 vase3 mattress2 umbrella1 teaset1',3,'back3'),
 R(2,'Everything in the air',60,1.85,'','ball3 vase4 fish3 umbrella2 cat2 clock2 jack2 books2 teaset1',3,'fish'),
 R(2,'Last show',64,1.95,'','piano3 jack3 bowling2 ball2 vase3 mirror3 mattress2 safe1 teaset2',3,'flat'),
 R(3,'Bathroom, left to right',56,2,'tub lamp','tub3 lamp3 vase4 cushion2 rug2 fish2',3,'holes4'),
 R(3,'Two calls waiting',58,1.95,'phone vacuum','phone3 vacuum3 vase4 cat3 mirror2 cushion2 tub1 lamp2 teaset1',3,'meet3'),
 R(3,'Alphabetical',60,1.9,'','books3 ball2 cushion2 fish2 lamp2 magnet2 mirror2 phone2 piano2 tub2 vase3',3,'tool6'),
 R(3,'Exactly on time',62,1.8,'','clock5 phone3 lamp2 tub2 vase3 mattress2 safe2 teaset1',4,'dry'),
 R(3,'Everything in its place',66,1.75,'','piano2 safe2 tub2 lamp2 vacuum2 vase4 mirror3 fish2 rug2 mattress2 teaset1',4,'catch12'),
 R(4,'Her kitchen',58,2.45,'fridge plant','fridge3 plant3 tub2 vase3 teaset2 cushion1',3,'meet3'),
 R(4,'Her socks',60,2.5,'drawers','drawers2 wardrobe1 plant2 vase4 mattress3 umbrella2 cushion2',3,'back4'),
 R(4,'Her winter things',62,2.2,'','fridge3 tub3 lamp2 fish2 vase3 wardrobe2 rug2 mattress1',4,'fish'),
 R(4,'Her toys',64,2.02,'','ball4 jack3 bowling2 mattress3 vase3 cat2 plant2 teaset1',4,'flat'),
 R(4,'Her piano',68,2.1,'','piano4 mattress4 plant2 vase3 mirror2 drawers2 fridge1 tub1 teaset2',4,'back5'),
 R(5,'Mine, mine, mine',58,2,'fan feather','fan3 feather2 umbrella2 vase4 cushion2 books2 safe1',3,'meet4'),
 R(5,'Who had the cactus',60,1.95,'cactus paint','cactus3 paint2 ball2 mattress2 vase4 cat2 rug2 feather1',3,'catch12'),
 R(5,'Half of everything',62,1.85,'','piano2 fan2 cactus2 paint2 fish2 vase3 mirror3 vacuum2 feather2 teaset1',4,'tool7'),
 R(5,'Over the fence',64,1.8,'','cat2 cactus2 fan2 clock2 phone2 safe2 bowling2 vase4 mattress2 tub1 teaset1',4,'holes6'),
 R(5,'Shaking hands on it',68,1.75,'','piano3 safe2 cactus2 jack2 feather2 paint2 vase4 fish2 mirror2 mattress2 teaset2',4,'dry'),
 R(6,'Without a sound',60,1.95,'gramophone parrot','gramophone2 parrot2 lamp3 vase4 cushion2 cat2 piano2',4,'meet4'),
 R(6,'Bats, or socks',62,1.85,'','lamp3 umbrella2 books3 drawers2 vase4 fan2 cat2 parrot2 clock2 mattress1',4,'catch14'),
 R(6,'The neighbours wake up',66,1.75,'','piano2 gramophone2 phone3 clock3 parrot3 jack2 lamp2 vase4 mirror2 tub2 teaset1',4,'flat'),
 R(6,'Just before the sun',70,1.7,'','safe2 fridge2 tub2 lamp3 wardrobe2 vase4 fish3 mattress3 magnet2 plant2 teaset2',4,'back5'),
 R(7,'The very last things',78,1.65,'','piano3 mattress3 clock2 books2 fish3 vase4 ball2 rug2 cushion2 cat2 gramophone1 plant2 tub2 teaset2 mirror2 jack2',4,'dry')];
const DARE={catch:n=>'Catch '+n+' things',back:n=>n>1?'Send '+n+' things back up':'Send something back up',fish:()=>'Save every goldfish',holes:n=>'No more than '+n+' holes at the end',flat:()=>'Never get squashed',meet:n=>'See '+n+' meetings',dry:()=>'Nobody spills a drop',tool:n=>'Use what you carry '+n+' times at most'};
const dare=d=>{const m=/^([a-z]+)(\d*)$/.exec(d);return{t:m[1],n:+m[2]||0,say:DARE[m[1]](+m[2]||0)}};
const GUEST=['captain','lady','poet','boy','nurse','judge','knitter','baker'];

/* ---- an evening made new each time, for after the end */
function fresh(n,seed){const S={r:seed|0},h=Math.floor(rnd(S)*7),all=KID.filter(k=>k!=='box'),k={},want=8+Math.floor(rnd(S)*4);
 for(const q of ['vase','cushion','mattress'])k[q]=2+Math.floor(rnd(S)*2);while(Object.keys(k).length<want)k[pick(S,all)]=1+Math.floor(rnd(S)*3);
 const A=['Another','A quiet','A sudden','The second','An honest','A hurried'],B=['Tuesday','goodbye','landing','farewell','Saturday','change of air'];
 return{h,n:pick(S,A)+' '+pick(S,B),len:60+Math.min(n,10)*2,ev:Math.max(1.35,1.95-n*.04),nw:[],k:Object.keys(k).map(q=>q+k[q]).join(' '),g:3+(rnd(S)<.6?1:0),d:pick(S,['catch12','back3','fish','holes5','flat','meet4','dry','tool7']),seed}}

/* ---- begin. o: {round, seed, wide (slabs), tool, habits, ease (0-4), calm (never spoils anything: the very first)} */
function start(o){const n=o.wide||10,Q=o.round,H=HOUSE[Q.h],S={r:(o.seed||1)|0,n,L:n*SL,t:0,Q,move:H.move,tool:o.tool||'parasol',roof:0,swing:0,sweep:0,hb:{},ease:o.ease||0,cd:0,cdm:1,ev:[],o:[],z:[],id:0,slab:[],g:[],w:{x:n*SL/2,v:0,y:0,st:'ok',t:0,f:1,hat:0},
  par:0,net:0,hose:0,bell:0,slide:0,cake:null,dance:0,luck:0,streak:0,next:1.2,q:[],beat:0,lane:0,hard:-9,over:'',wish:null,wt:12,
  s:{catch:0,miss:0,back:0,meet:0,flat:0,drop:0,used:0,fish:0,fishlost:0,tips:0,wish:0},met:{},hand:0,last:!!o.last,pal:[],spawned:0};
 for(const h of o.habits||[])S.hb[h]=1;S.hat=S.hb.hat?1:0;
 for(let i=0;i<n;i++)S.slab.push({hp:S.hb.glue?3:2,ice:0,p:''});
 for(const m of Q.k.split(' ')){const a=/^([a-z]+)(\d+)$/.exec(m);for(let i=0;i<+a[2];i++)S.pal.push(a[1])}
 const gn=Q.g+(n>13?1:0),off=Math.floor(rnd(S)*8);for(let i=0;i<gn;i++)S.g.push({x:(Math.floor((i+.5)*n/gn)+.5)*SL,who:GUEST[(off+i*3)%8],d:2,st:'sit',t:0,calm:S.hb.calm?1:0,to:0});
 if(gn===2&&n<14){S.g[0].x=1.5*SL;S.g[1].x=8.5*SL}
 {const g=S.g.find(g=>Math.abs(g.x-S.w.x)<32);if(g)S.w.x=g.x-46}
 S.dare=dare(Q.d);
 /* new things are shown alone, twice, before the evening begins in earnest */
 let t=.5;for(const k of Q.nw){S.q.push({t,k,show:1});t+=K[k].wt>1||k==='mattress'?2.6:2.2}for(const k of Q.nw)if(k!=='cushion'){S.q.push({t:t+.6,k});t+=2.3}S.next=Math.max(1,t-.6);
 if(o.first){S.q[0].x=S.w.x;S.q[0].soon=1;S.q[1].x=S.w.x+90;S.q[1].t=2.9}
 return S}
/* the window changed its shape: the same evening on a wider or narrower terrace, kept in the middle */
function refit(S,n){const l=Math.floor((n-S.n)/2),dx=l*SL,a=[];for(let i=0;i<n;i++)a.push(S.slab[i-l]||{hp:S.hb.glue?3:2,ice:0,p:''});S.slab=a;S.n=n;S.L=n*SL;S.lane%=n;const in1=x=>clamp(x+dx,24,S.L-24);
 for(const o of S.o)for(const k of['x','tx','x0'])if(o[k]!=null)o[k]=in1(o[k]);for(const q of S.q)if(q.x!=null)q.x=in1(q.x);for(const z of S.z)z.x=in1(z.x);S.w.x=in1(S.w.x);if(S.cake)S.cake.x=in1(S.cake.x);
 const gs=S.g.slice().sort((a,b)=>a.x-b.x);gs.forEach((g,i)=>{g.x=clamp(g.x+dx,Math.max(24,i?gs[i-1].x+60:0),S.L-24-(gs.length-1-i)*60)})}
const slabAt=(S,x)=>clamp(Math.floor(x/SL),0,S.n-1),hole=(S,x)=>S.slab[slabAt(S,x)].hp<=0,holes=S=>S.slab.reduce((a,s)=>a+(s.hp<=0?1:0),0);
const span=(S,x)=>{let a=slabAt(S,x),b=a;if(S.slab[a].hp>0)return null;while(a>0&&S.slab[a-1].hp<=0)a--;while(b<S.n-1&&S.slab[b+1].hp<=0)b++;return[a,b]};
const ev=(S,e,o)=>S.ev.push(Object.assign({e},o));
function tip(S,n,x,y,why){n=Math.round(n*(S.hb.charm?1.34:1));S.s.tips+=n;ev(S,'tip',{n,x,y,why})}
function meet(S,a,b,x,y){const id=pid(a,b);if(!id||S.met[id])return;S.met[id]=1;S.s.meet++;tip(S,6,x,y+30,'meet');ev(S,'meet',{id,x,y})}
const zone=(S,k,x,r,t)=>{const z=S.z.find(z=>z.k===k&&Math.abs(z.x-x)<r*.7);if(z){z.t=Math.max(z.t,t);z.r=Math.max(z.r,r);return z}const q={k,x,r,t};S.z.push(q);return q},inZone=(S,k,x,p=0)=>S.z.find(z=>z.k===k&&Math.abs(z.x-x)<z.r+p);

/* ---- a thing at the window */
function drop(S,k,x,o={}){const d=K[k],G=S.move==='giant'&&k!=='box'&&!d.sub?1.45:1;x=clamp(x,d.w*G*.9+3,S.L-d.w*G*.9-3);
 const lead=(o.lead||.95)+(S.hb.ears?.5:0)+S.ease*.08;
 const q=Object.assign({id:++S.id,k,x,tx:x,x0:x,y:TOP,vx:0,vy:0,st:'peek',t:o.soon?.25:lead,sc:G,w:d.w*G,h:d.h*G,wt:Math.min(3,d.wt+(G>1&&d.wt===1?1:0)),v:d.v*(G>1?.82:1)*(1-S.ease*.045),a:0,n:0,free:0},o.o||{});
 if(S.move==='arc'&&!o.show){q.x0=clamp(x+(rnd(S)<.5?-1:1)*between(S,60,130),20,S.L-20);if(Math.abs(q.x0-x)<40)q.x0=clamp(x+(x<S.L/2?110:-110),20,S.L-20);q.x=q.x0;q.path=1}
 if(S.move==='rope'&&d.wt&&!o.show)q.rope=1;
 if(o.back)q.string=1;
 S.o.push(q);S.spawned++;ev(S,'peek',{k,x:q.x,id:q.id});return q}
const catchable=k=>K[k].c===1;
function place(S,k){const d=K[k],live=S.g.filter(g=>g.st==='sit'),heavy=d.wt>0,busy=S.o.filter(o=>o.st!=='down');let best=null,bs=-1e9;
 for(let i=0;i<7;i++){let x,near=null;const u=rnd(S);
  if(live.length&&u<(heavy?.42:.3)){near=pick(S,live);x=near.x+between(S,-24,24)}else if(u<.62)x=S.w.x+between(S,-110,110);else x=between(S,20,S.L-20);
  x=clamp(x,24,S.L-24);let s=rnd(S)*20;for(const b of busy)s-=Math.max(0,60-Math.abs(b.tx-x))*.6;
  const hits=live.find(g=>Math.abs(g.x-x)<d.w*(S.move==='giant'?1.45:1)+18);
  if(hits&&!d.soft&&!catchable(k)){if(S.t-S.hard<4.8+S.ease*.7)s-=500}
  if(catchable(k)){const far=Math.abs(x-S.w.x);if(far>250)s-=80;for(const b of busy)if(catchable(b.k)&&Math.abs(b.tx-x)>190)s-=40}
  if(s>bs){bs=s;best={x,hits}}}
 if(best.hits&&!d.soft&&!catchable(k))S.hard=S.t;return best.x}
function spawner(S,len){
 for(let i=0;i<S.q.length;i++)if(S.t>=S.q[i].t){const q=S.q.splice(i--,1)[0],x=q.x!=null?q.x:place(S,q.k);drop(S,q.k,x,{show:q.show,soon:q.soon,lead:q.show?1.15:0});if(q.show)ev(S,'new',{k:q.k})}
 if(S.t>len||S.bell>0)return;S.next-=DT;if(S.next>0)return;
 const wide=S.n>13?.8:1,p=S.t/len,ramp=lerp(1.2,.82,p),ez=1+S.ease*.11;let gap=S.Q.ev*ramp*ez*wide*between(S,.8,1.2);
 const get=()=>{let k;for(let i=0;i<9;i++){k=pick(S,S.pal);const m=S.o.filter(o=>o.k===k).length;if(k!==S.pk&&m<2)break}S.pk=k;return k};
 if(S.wish&&!S.wish.sent&&S.wish.t<9){S.wish.sent=1;drop(S,S.wish.k,place(S,S.wish.k));S.next=gap;return}
 let k=get();
 if(S.move==='tidy'){S.lane=(S.lane+2+(S.n>13?1:0))%S.n;if(S.pair){k=S.pair;S.pair=''}else S.pair=k;const x=(S.lane+.5)*SL,d=K[k],g=S.g.find(g=>g.st==='sit'&&Math.abs(g.x-x)<d.w+18);
  if(g&&!d.soft&&!catchable(k)&&S.t-S.hard<5+S.ease*.7){k='cushion';S.pair=''}else if(g&&!d.soft&&!catchable(k))S.hard=S.t;drop(S,k,x);S.next=S.Q.ev*ramp*ez*wide;return}
 if(S.move==='giant')gap*=1.5;if(S.move==='arc')gap*=1.12;
 if(S.move==='twins'&&rnd(S)<.42){drop(S,k,place(S,k),{back:rnd(S)<.5});const b=get();drop(S,b,place(S,b),{lead:1.3});gap*=1.55}else drop(S,k,place(S,k));
 if(S.luck>0){S.luck--;gap*=.55}S.next=gap}

/* ---- touching the ground, a guest, or each other */
const downs=S=>S.o.filter(o=>o.st==='down');
function spill(S,g,n){if(g.st!=='sit'||S.dance>0)return false;if(g.calm){g.calm=0;ev(S,'phew',{x:g.x});return false}n=Math.min(n,g.d);g.d-=n;S.s.drop+=n;g.t=.6;ev(S,'spill',{x:g.x,who:g.who,d:g.d});if(g.d<=0){g.st='gone';g.t=0;ev(S,'leave',{x:g.x,who:g.who})}return true}
function smash(S,i,n){const s=S.slab[i];if(!s||s.hp<=0||s.ice>0)return false;s.hp-=n;if(s.hp<=0){s.hp=0;s.p='';ev(S,'hole',{i});for(const g of S.g)if(g.st==='sit'&&slabAt(S,g.x)===i){S.s.drop+=g.d;g.d=0;g.st='fell';g.t=0;ev(S,'leave',{x:g.x,who:g.who,fell:1})}
  for(const o of S.o)if(o.st==='down'&&slabAt(S,o.x)===i)o.sink=1}else ev(S,'crack',{i});return true}
function patch(S,i,p){const s=S.slab[i];if(!s||s.hp>0)return false;s.hp=1;s.p=p;ev(S,'mend',{i,p});return true}
function fling(S,o,vx,vy){o.st='air';o.vx=vx;o.vy=vy;o.path=0;o.rope=0;o.hang=0;o.string=0;o.free=.35;o.up=1}
function toss(S,o,v,dir){fling(S,o,dir==null?between(S,-40,40):dir,v);ev(S,'boing',{x:o.x,y:o.y,k:o.k})}
function done(S,o,why){o.st='gone';if(why)ev(S,why,{x:o.x,y:o.y,k:o.k,id:o.id,sc:o.sc})}
function burst(S,x,r){zone(S,'feather',x,r,7);ev(S,'feathers',{x,r})}
function jackup(S,j){done(S,j,'pop');for(const o of S.o)if(o!==j&&o.st!=='gone'&&o.st!=='peek'&&Math.abs(o.x-j.x)<92&&o.y<130){meet(S,'jack',o.k,o.x,o.y);toss(S,o,K[o.k].wt>1?430:360,(o.x-j.x)*.5)}
 for(const g of S.g)if(g.st==='sit'&&Math.abs(g.x-j.x)<70){g.hop=1;meet(S,'jack','guest',g.x,20)}}
function answer(S,o){tip(S,3,o.x,30);done(S,o,'answer')}
/* o has come down on b, which lies there. True when that settles it */
function onto(S,o,b){const k=o.k,q=b.k,P=()=>meet(S,k,q,o.x,b.h);
 if(q==='tree'||b.tree){if(b.held)return false;P();b.held=k;b.t=Math.min(b.t,5);done(S,o,'nest');return true}
 if(q==='mattress'){if(k==='cat'){P();o.nap=1;return false}if(k==='cactus'){P();done(S,b,'rip');burst(S,b.x,80);return false}
  P();b.n++;b.sq=1;const off=(o.x-b.x)/b.w;toss(S,o,o.wt>1?640:600,clamp(off*70,-70,70));o.home=1;if(b.n>=(o.wt>2?3:5)||(o.wt>2&&b.n>=2)){done(S,b,'rip')}return true}
 if(q==='cushion'){if(k==='vase'||k==='fish'||k==='mirror'||k==='teaset'||k==='parrot'){P();got(S,o,.7);return true}if(k==='clock'){P();o.mute=1;return false}if(k==='cat'){P();o.nap=1;return false}return false}
 if(q==='cactus'){if(k==='ball'){P();done(S,o,'bang');return true}if(k==='mattress'||k==='feather'){P();done(S,o,'rip');burst(S,o.x,k==='feather'?110:80);return true}if(k==='cat'){P();toss(S,o,330,b.x<S.L/2?120:-120);return true}if(o.wt>1)done(S,b,'crash');return false}
 if(q==='tub'){if(k==='fish'){P();got(S,o,1);return true}if(k==='cat'){toss(S,o,300,b.x<S.L/2?130:-130);return true}return false}
 if(q==='jack'){P();jackup(S,b);toss(S,o,430,0);return true}
 if(q==='cat'&&o.wt)return false;
 if(q==='ball'&&o.wt>1){done(S,b,'bang');return false}
 return false}
function got(S,o,part=1){const d=K[o.k];S.streak++;const n=Math.round((d.tip+Math.min(S.streak-1,5))*part);S.s.catch++;done(S,o,'caught');tip(S,Math.max(1,n),o.x,o.y+20,'catch');
 if(o.k==='fish')S.s.fish++;if(o.k==='umbrella')S.cd=0;if(o.k==='teaset')refill(S);if(o.k==='box')S.box=1;
 if(S.wish&&S.wish.k===o.k){const g=S.wish.g;S.wish=null;S.s.wish++;if(g.st==='sit'){if(g.d<2)g.d++;tip(S,10,g.x,60,'wish');ev(S,'wish',{x:g.x})}}}
function refill(S){const g=S.g.filter(g=>g.st==='sit'&&g.d<2).sort((a,b)=>a.d-b.d)[0]||S.g.filter(g=>g.st==='gone')[0];if(!g)return false;if(g.st==='gone'){if(hole(S,g.x))return false;g.st='sit';g.d=1;g.t=0}else g.d++;ev(S,'refill',{x:g.x});return true}
function lost(S,o){S.streak=0;S.s.miss++;done(S,o,'broke')}
const wet=(S,x,p)=>inZone(S,'water',x,p);
function grow(S,o){o.tree=1;o.w=34;o.h=112;o.t=15;ev(S,'grow',{x:o.x})}
function shock(S,x){const z=wet(S,x,20);if(!z||z.live)return;z.live=3.2;ev(S,'spark',{x:z.x,r:z.r});for(const g of S.g)if(Math.abs(g.x-z.x)<z.r)spill(S,g,1)}
function freeze(S,x,r){for(let i=0;i<S.n;i++)if(Math.abs((i+.5)*SL-x)<r&&S.slab[i].hp>0)S.slab[i].ice=11;ev(S,'ice',{x,r})}
function pour(S,x,r,t){if(r>40)for(const o of downs(S)){if(o.k==='plant'&&!o.tree&&Math.abs(o.x-x)<r+14){grow(S,o);meet(S,'tub','plant',o.x,60)}if(o.k==='lamp'&&Math.abs(o.x-x)<r+10){zone(S,'water',x,r,t);shock(S,x);meet(S,'tub','lamp',o.x,40)}}
 if(inIce(S,x)){freeze(S,x,r+30);return}zone(S,'water',x,r,t);S.z=S.z.filter(z=>!(z.k==='paint'&&Math.abs(z.x-x)<r))}
const inIce=(S,x)=>S.slab[slabAt(S,x)].ice>0;
function land(S,o){const k=o.k,d=K[k];
 if(S.cake&&Math.abs(S.cake.x-o.x)<o.w+20){ev(S,'splat',{x:S.cake.x});S.cake=null;if(catchable(k))got(S,o,1);else{tip(S,3,o.x,20);done(S,o,'nest')}return}
 for(const b of downs(S).sort((a,b)=>b.h-a.h))if(b!==o&&Math.abs(b.x-o.x)<b.w+o.w*.45&&onto(S,o,b))return;
 for(const b of downs(S))if(b.k==='jack'&&b!==o&&Math.abs(b.x-o.x)<84&&o.wt>0){o.y=2;jackup(S,b);return}
 for(const g of S.g)if(g.st==='sit'&&Math.abs(g.x-o.x)<o.w+13&&!d.soft&&!(k==='book'&&o.pal)&&!(k==='ball'&&o.nb)){spill(S,g,o.wt>1&&k!=='bowling'?2:1)}
 ev(S,'thud',{x:o.x,k,wt:o.wt,sc:o.sc});
 if(S.move==='giant'&&o.wt>1)for(const b of downs(S))if(b!==o&&Math.abs(b.x-o.x)<150&&!b.tree)fling(S,b,0,120);
 if(hole(S,o.x)){const i=slabAt(S,o.x);if(k==='mattress'||k==='rug'||k==='tub'||k==='cushion'){if(k==='rug'){for(const j of[i-1,i,i+1])patch(S,j,'rug')}else patch(S,i,k);if(k==='tub')pour(S,o.x,70,8);done(S,o);return}
  if(catchable(k)&&!d.soft)lost(S,o);else done(S,o,'fell');if(k==='fish')S.s.fishlost++;return}
 if(o.wt>1){const c=slabAt(S,o.x),r=k==='piano'?1:0,G=o.sc>1?1:0;let ice=0;for(let i=c-r-G;i<=c+r+G;i++)if(S.slab[i]){if(S.slab[i].ice>0)ice=1;smash(S,i,o.wt>2&&(i===c||k==='piano'&&!G)?3:1)}
  for(const b of downs(S))if(b!==o&&Math.abs(b.x-o.x)<o.w&&!b.tree&&b.k!=='tub')done(S,b,'crash');
  if(hole(S,o.x)&&k!=='bowling'){if(k==='tub'){patch(S,c,'tub');pour(S,o.x,80,10);done(S,o);return}if(k==='piano'&&S.o.some(b=>b.st==='down'&&b.k==='gramophone'))meet(S,'gramophone','piano',o.x,30);
   if(k==='fridge')freeze(S,o.x,wet(S,o.x,30)?170:70);done(S,o,'fell');return}
  if(k==='piano'||k==='safe'){if(k==='piano'&&S.dance>0)meet(S,'gramophone','piano',o.x,30);if(!ice||k==='safe'){done(S,o,'crash');return}}}
 if(catchable(k)&&!d.soft&&k!=='fish'&&k!=='parrot'){if(k==='mirror')S.luck=2;lost(S,o);return}
 o.st='down';o.y=0;o.vx=0;o.vy=0;o.t=d.life;o.a=0;o.n=0;o.up=0;
 if(k==='fish'){S.streak=0;pour(S,o.x,24,6);for(const b of downs(S))if(b.k==='plant'&&!b.tree&&Math.abs(b.x-o.x)<44){grow(S,b);meet(S,'fish','plant',b.x,60)}}
 if(k==='tub')pour(S,o.x,82,10);
 if(k==='lamp'){if(wet(S,o.x,14)){shock(S,o.x);meet(S,'tub','lamp',o.x,40);done(S,o,'fell')}else ev(S,'light',{x:o.x})}
 if(k==='fridge'){const w=wet(S,o.x,30);if(w){meet(S,'tub','fridge',o.x,30);S.z=S.z.filter(z=>z!==w)}freeze(S,o.x,w?170:70)}
 if(k==='plant'){const w=wet(S,o.x,14);if(w){grow(S,o);meet(S,w.r>40?'tub':'fish','plant',o.x,60)}}
 if(k==='feather'){const f=S.o.find(b=>b.st==='down'&&b.k==='fan'),v=S.o.find(b=>b.st==='down'&&b.k==='vacuum');done(S,o,'rip');if(v&&Math.abs(v.x-o.x)<170){meet(S,'vacuum','feather',o.x,20)}else if(f&&Math.abs(f.x-o.x)<170){meet(S,'fan','feather',o.x,20);burst(S,S.L/2,S.L/2)}else burst(S,o.x,105)}
 if(k==='paint'){if(!wet(S,o.x)){zone(S,'paint',o.x,46,10)}done(S,o,'splash')}
 if(k==='rug'){let n=0;const c=slabAt(S,o.x);for(const i of[c-1,c,c+1])n+=patch(S,i,'rug')?1:0;const p=S.z.filter(z=>(z.k==='paint'||z.k==='water')&&Math.abs(z.x-o.x)<z.r+30);if(p.length){for(const z of p)meet(S,'rug',z.k==='paint'?'paint':'tub',o.x,20);S.z=S.z.filter(z=>!p.includes(z));n++}if(n)done(S,o,'unroll')}
 if(k==='gramophone'){S.dance=8;ev(S,'music',{x:o.x})}
 if(k==='bowling'){o.vx=(rnd(S)<.5?-1:1)*95;{const g=S.g.filter(g=>g.st==='sit').sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0];if(g)o.vx=-sgn(g.x-o.x)*95}if(o.x<60)o.vx=95;if(o.x>S.L-60)o.vx=-95}
 if(k==='ball')o.n=o.nb||0}

/* ---- what lies there goes on living */
function alive(S,o){const k=o.k,W=S.w;o.t-=DT;if(o.sq)o.sq=Math.max(0,o.sq-DT*3);
 if(o.sink){if(K[k].push&&k!=='ball'){patch(S,slabAt(S,o.x),k);done(S,o)}else if(k==='fish'){S.s.fishlost++;lost(S,o)}else done(S,o,'fell');return}
 if(o.t<=0){if(k==='fish'){S.s.fishlost++;S.s.miss++;done(S,o,'swim')}else done(S,o,'fade');return}
 const near=Math.abs(W.x-o.x)<o.w+13&&W.y>-10&&W.st==='ok';o.a+=DT;
 if(k==='clock'&&!o.mute){if(o.a-DT<.5&&o.a>=.5||o.a-DT<1.05&&o.a>=1.05||o.a-DT<1.6&&o.a>=1.6){ev(S,'ring',{x:o.x});for(const b of downs(S))if(b.k==='parrot'){meet(S,'clock','parrot',b.x,40)}}
  if(o.a>2.1){if((o.jumps||0)<2){o.jumps=(o.jumps||0)+1;const j=o.jumps,bad=d=>{const x=o.x+d*68;return x<20||x>S.L-20?9:S.g.some(g=>g.st==='sit'&&Math.abs(g.x-x)<30)?1:0},a=bad(1),b=bad(-1),dir=a<b?1:b<a?-1:rnd(S)<.5?-1:1;fling(S,o,dir*64,270);o.jumps=j;o.free=0;o.up=1;ev(S,'boing',{x:o.x,y:0,k})}else o.mute=1}}
 if(k==='phone'){const n=Math.floor((o.a+1)/1.3),p=Math.floor((o.a+1-DT)/1.3);if(n>p&&n<=4)ev(S,'ring',{x:o.x,phone:1,n});const b=downs(S).find(b=>b.k==='parrot'&&Math.abs(b.x-o.x)<280);if(b&&o.a>1){meet(S,'phone','parrot',b.x,40);answer(S,o);return}
  if(near){answer(S,o);return}if(o.a>5.3){const g=S.g.filter(g=>g.st==='sit').sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0];if(g)spill(S,g,1);done(S,o,'fade');return}}
 if(k==='fish'&&near){S.s.fish++;S.s.catch++;done(S,o,'caught');tip(S,3,o.x,24,'catch');return}
 if((k==='cat'||k==='parrot'||k==='umbrella')&&near&&!o.pat){o.pat=1;tip(S,2,o.x,26);ev(S,'pat',{x:o.x,k})}
 if(k==='wardrobe'&&!o.n&&o.a>.7){o.n=1;const q=pick(S,['cushion','vase','cat','umbrella']);ev(S,'door',{x:o.x});const p=drop(S,q,o.x,{});S.spawned--;p.x=p.tx=o.x;p.sc=1;p.w=K[q].w;p.h=K[q].h;p.y=40;p.st='air';fling(S,p,between(S,-50,50),390)}
 if(k==='cat'){if(o.nap)return;const f=downs(S).find(b=>b.k==='fish'),p=downs(S).find(b=>b.k==='parrot'),v=downs(S).find(b=>(b.k==='vacuum')&&Math.abs(b.x-o.x)<70),c=downs(S).find(b=>b.k==='cushion'||b.k==='mattress'),u=downs(S).find(b=>b.k==='cactus'&&Math.abs(b.x-o.x)<24);
  if(v){meet(S,'cat','vacuum',o.x,30);toss(S,o,600,0);o.home=1;return}if(u){meet(S,'cat','cactus',o.x,30);toss(S,o,300,o.x<u.x?-90:90);return}
  const to=f||p||c,sp=f?95:42;if(to){o.dir=sgn(to.x-o.x);if(Math.abs(to.x-o.x)<16){if(f){meet(S,'fish','cat',o.x,24);S.s.fish++;S.s.catch++;done(S,f,'caught');tip(S,4,f.x,24)}else if(p){meet(S,'cat','parrot',o.x,30);o.dir=0}else{o.nap=1;if(c.k==='cushion')meet(S,'cushion','cat',o.x,20);else meet(S,'mattress','cat',o.x,20)}return}}
  else{if(!o.dir||o.a>3){o.dir=pick(S,[-1,0,1]);o.a=0}}const nx=o.x+o.dir*sp*DT;if(nx<14||nx>S.L-14||hole(S,nx))o.dir=-o.dir;else o.x=nx}
 if(k==='parrot'&&S.dance>0&&!o.sang){o.sang=1;meet(S,'gramophone','parrot',o.x,40)}
 if(k==='fan'||k==='magnet'||k==='vacuum')for(const q of S.o){if(q===o||q.st==='peek'||q.st==='gone')continue;const dx=q.x-o.x,dd=Math.abs(dx);
  if(k==='fan'&&q.st==='air'&&dd<115&&q.y<330){q.path=0;q.rope=q.hang?q.rope:q.rope;q.vx+=sgn(dx||1)*(q.wt>1?60:q.k==='umbrella'||K[q.k].soft?330:190)*DT;if(q.k==='umbrella'){meet(S,'fan','umbrella',q.x,q.y);q.vy=Math.max(q.vy,480);q.home=1;q.up=1}if(q.k==='book'&&q.y<150){meet(S,'fan','book',q.x,q.y);done(S,q,'pages')}if(q.k==='cushion')meet(S,'fan','cushion',q.x,q.y)}
  if(k==='magnet'&&K[q.k].m&&dd<190){if(q.st==='air'){q.path=0;q.vx+=clamp(-dx*3-q.vx*1.2,-330,330)*DT*1.4;meet(S,'magnet',q.k,q.x,q.y)}else if(q.k==='clock'&&dd<150&&!q.mute){q.mute=1;meet(S,'magnet','clock',q.x,30)}else if(dd>o.w+q.w*.6&&!hole(S,q.x-sgn(dx)*q.w))q.x-=sgn(dx)*50*DT}
  if(k==='vacuum'&&K[q.k].wt===0&&dd<150&&q.k!=='cat'){if(q.st==='air')q.vx-=sgn(dx)*150*DT;else if(dd>o.w)q.x-=sgn(dx)*70*DT}}
 if(k==='vacuum'){for(const z of S.z)if(z.k==='feather'&&Math.abs(z.x-o.x)<170){z.t=Math.min(z.t,.3);meet(S,'vacuum','feather',o.x,30)}}
 if(k==='cactus'&&near&&!o.n){o.n=1;hit(S,.55,'ouch');return}
 if(k==='bowling'){o.x+=o.vx*DT;if(o.x<10||o.x>S.L-10)o.vx=-o.vx;if(hole(S,o.x)){done(S,o,'fell');tip(S,2,o.x,10);return}if(near&&!o.hit){o.hit=1;hit(S,.9,'trip')}
  for(const g of S.g)if(g.st==='sit'&&Math.abs(g.x-o.x)<18){spill(S,g,1);done(S,o,'fade');return}
  if(S.par>0&&Math.abs(W.x-o.x)<44){o.vx=sgn(o.x-W.x)*130;ev(S,'boing',{x:o.x,y:0,k})}
  for(const b of downs(S))if(b!==o&&!b.tree&&Math.abs(b.x-o.x)<b.w+8&&b.k!=='tub'&&b.k!=='fridge'&&b.k!=='wardrobe'){if(b.k==='mattress'||b.k==='rug'){o.vx=-o.vx;o.x+=o.vx*DT*4}else{toss(S,b,220,o.vx);tip(S,1,b.x,30)}}
  for(const b of S.o)if(b.k==='vase'&&b.st==='air'&&b.y<70&&Math.abs(b.x-o.x)<44){meet(S,'bowling','vase',b.x,20);lost(S,b)};return}
 /* pushing */
 if(K[k].push&&W.st==='ok'&&W.y>-10&&Math.abs(W.v)>40&&Math.abs(W.x-o.x)<o.w+11&&(o.x-W.x)*W.v>0){const p=S.hb.back?1.6:1;if(k==='ball'){fling(S,o,W.v*1.25*p,170);o.free=.1;ev(S,'kick',{x:o.x});return}o.vx=W.v*(S.hb.back?1.5:1.04)}
 if(o.vx){o.x=clamp(o.x+o.vx*DT,o.w*.5,S.L-o.w*.5);o.vx*=inIce(S,o.x)?.995:.86;if(Math.abs(o.vx)<4)o.vx=0;
  if(hole(S,o.x)&&k!=='ball'){const i=slabAt(S,o.x);if(k==='rug'){for(const j of[i-1,i,i+1])patch(S,j,'rug')}else patch(S,i,k);done(S,o);tip(S,2,o.x,20)}}}
function hit(S,t,why){const W=S.w;if(S.slide>0||W.safe>0)return false;if(S.hat){S.hat=0;ev(S,'phew',{x:W.x});W.safe=.6;return false}W.st='flat';W.t=t;W.v=0;S.streak=0;if(why==='flat')S.s.flat++;ev(S,'flat',{x:W.x,why});return true}

/* ---- in the air */
/* how hard to send it aside, so that it comes down between two guests if there is room */
function aside(S,o,dir){let best=0,bs=-1e9;const live=S.g.filter(g=>g.st==='sit');for(const d of[dir,-dir])for(let q=o.w+26;q<200;q+=12){const x=o.x+d*q;if(x<o.w*.6||x>S.L-o.w*.6)continue;let m=99;for(const g of live)m=Math.min(m,Math.abs(g.x-x)-o.w-15);const v=Math.min(m,12)*4-q*.12-(d===dir?0:26);if(v>bs){bs=v;best=d*q}}
 const y=o.y,v=150,g=520,vm=o.v,tv=(v+vm)/g,yt=y+v*tv-g*tv*tv/2,T=yt>0?tv+yt/vm:(v+Math.sqrt(v*v+2*g*y))/g;return best/T}
function fly(S,o){const d=K[o.k],W=S.w;
 if(o.st==='peek'){if(S.bell>0)return;o.t-=DT;if(o.t<=0){o.st='air';ev(S,'fall',{k:o.k,x:o.x})}return}
 if(o.free>0)o.free-=DT;
 let vm=o.v*(S.Q.sp||1);const f=inZone(S,'feather',o.x);if(f&&o.y<330)vm*=.36;
 if(o.bal>0)o.vy=Math.min(o.vy+(250+260)*DT,150);
 if(o.rope&&!o.up){if(o.y>205)vm=135;else if(o.hang==null){o.hang=1.05+between(S,0,.7);ev(S,'creak',{x:o.x})}if(o.hang>0){o.hang-=DT;o.vy=0;if(o.hang<=0){o.rope=0;o.v*=1.3;ev(S,'snap',{x:o.x,y:o.y})}return}}
 if(o.string&&o.y<275&&!o.pulled){o.pulled=1;o.vy=0;o.string=2;ev(S,'yank',{x:o.x})}
 if(o.string===2){o.vy=Math.min(o.vy+300*DT,190);o.y+=o.vy*DT;if(o.y>TOP)done(S,o,'home');return}
 if(o.up){o.vy-=(o.home?250:520)*DT;if(o.home&&o.y>TOP-30){S.s.back++;done(S,o,'home');tip(S,o.wt>1?8:4,o.x,TOP-60,'back');return}if(o.vy<-vm)o.vy=-vm}
 else{o.vy=Math.max(o.vy-420*DT,-vm);if(-o.vy>vm)o.vy+= (-o.vy-vm)*.1}
 if(S.hose>0&&Math.abs(o.x-W.x)<30+o.w*.5&&o.y<250&&o.y>W.y+30&&!catchable(o.k)){o.path=0;o.rope=0;o.string=0;o.up=1;o.home=1;o.vy=Math.min(o.vy+2300*DT,330);if(o.y>200)o.vy=Math.max(o.vy,560)}
 if(o.k==='umbrella'&&!o.up)o.x+=Math.sin(o.a+=DT*2.2)*26*DT;
 const py=o.y;o.y+=o.vy*DT;if(o.path){o.x=lerp(o.x0,o.tx,clamp((1-o.y/TOP)*1.12,0,1))}else o.x+=o.vx*DT;
 const e=o.w*.6;if(o.x<e){o.x=e;o.vx=Math.abs(o.vx)*.7}if(o.x>S.L-e){o.x=S.L-e;o.vx=-Math.abs(o.vx)*.7}
 if(o.k==='books'&&o.y<290&&!o.up){for(const dx of[-46,0,46]){const b=drop(S,'book',clamp(o.x+dx,14,S.L-14));S.spawned--;b.x=o.x;b.y=o.y;b.st='air';b.x0=o.x;b.tx=clamp(o.tx+dx,14,S.L-14);b.fan=1;b.path=0;b.vx=(b.tx-o.x)/(o.y/b.v);b.vy=o.vy;b.pal=dx}done(S,o,'undone');return}
 if(o.k==='drawers'&&!o.up){for(const[h,dx]of[[350,-48],[250,48]])if(py>h&&o.y<=h){const b=drop(S,'drawer',clamp(o.x+dx,16,S.L-16));S.spawned--;b.y=o.y+8;b.st='air';b.path=0;b.tx=b.x;b.x=o.x;b.vx=(b.tx-o.x)/1.1;b.v=270;ev(S,'creak',{x:o.x})}}
 if(o.vy<0&&o.free<=0){
  /* the parasol, the tray, the net, the butter */
  const dx=o.x-W.x,ad=Math.abs(dx),top=W.y+58;
  if(S.par>0&&W.st==='ok'&&ad<32+o.w*.7&&py>=top-14&&o.y<top){if(catchable(o.k)&&ad<o.w+20){got(S,o);return}const dir=ad<5?-W.f:sgn(dx);W.x-=0;fling(S,o,aside(S,o,dir),150);o.off=1;ev(S,'boing',{x:o.x,y:o.y,k:o.k,par:1});tip(S,1,o.x,o.y);return}
  if(S.roof>0&&!catchable(o.k)&&ad<36+o.w&&o.y<74+W.y){tip(S,1,o.x,o.y);done(S,o,'crash');return}
  if(S.swing>0&&ad<42+o.w&&o.y<92+W.y&&o.y>18){if(catchable(o.k)){got(S,o);return}S.swing=0;toss(S,o,o.wt>1?610:580,dx*.6);o.home=1;tip(S,2,o.x,o.y);return}
  if(S.net>0&&(catchable(o.k)||o.wt<2&&d.c!==-1&&!d.soft)&&ad<112&&o.y<120){got(S,o);return}
  if(S.slide>0&&!catchable(o.k)&&ad<34+o.w&&o.y<95){toss(S,o,o.wt>1?610:580,W.f*40);o.home=1;tip(S,2,o.x,o.y);return}
  const r=(S.hb.arms?25:14)+o.w;
  if(W.st==='ok'&&d.c===1&&ad<r&&o.y<W.y+50&&o.y>W.y-6){got(S,o);return}
  if(W.st==='ok'&&d.c!==1&&!d.soft&&ad<o.w+7&&o.y<W.y+38&&py>=W.y+20&&!o.hit){o.hit=1;if(hit(S,o.wt>1?1.35:.8,'flat')&&S.streak)S.streak=0}
  if(W.st==='ok'&&o.k==='box'&&ad<r&&o.y<40){got(S,o);return}
  for(const b of S.o)if(b.tree&&!b.held&&b.st==='down'&&Math.abs(b.x-o.x)<b.w&&o.y<b.h&&o.y>40){onto(S,o,b);return}
  if(o.y<=20)for(const b of S.o)if(b.st==='down'&&b.k==='mattress'&&Math.abs(b.x-o.x)<b.w+o.w*.4&&o.y<=b.h){if(onto(S,o,b))return}}
 if(o.y<=0){o.y=0;if(o.k==='ball'&&!hole(S,o.x)&&(o.nb=(o.nb||0)+1)<6){for(const b of downs(S))if(Math.abs(b.x-o.x)<b.w+12&&onto(S,o,b))return;for(const g of S.g)if(g.st==='sit'&&Math.abs(g.x-o.x)<24&&o.nb===1){spill(S,g,1)}const v=[300,250,205,160,120][o.nb-1]||100,vx=o.vx||(rnd(S)<.5?-1:1)*48;fling(S,o,vx,v);o.free=.05;ev(S,'boing',{x:o.x,y:0,k:'ball'});return}land(S,o)}}

/* ---- the one thing you carry. True when it was used */
function use(S){const W=S.w;if(S.over||S.cd>0||W.st!=='ok')return false;const t=TOOL[S.tool];let ok=1;
 switch(S.tool){
 case'parasol':S.par=1.15;break;case'tray':S.swing=.5;break;
 case'whistle':{const g=S.g.filter(g=>g.st==='sit'&&Math.abs(g.x-W.x)<130).sort((a,b)=>Math.abs(a.x-W.x)-Math.abs(b.x-W.x))[0];if(!g){ok=0;break}const s=sgn(W.x-g.x||1);let x=(slabAt(S,W.x+s*70)+.5)*SL;const bad=x=>x<10||x>S.L-10||hole(S,x)||S.g.some(q=>q!==g&&q.st==='sit'&&Math.abs((q.to||q.x)-x)<30);if(bad(x))x=(slabAt(S,g.x-s*60)+.5)*SL;if(bad(x)){ok=0;break}g.to=x;break}
 case'broom':for(const o of S.o)if((o.st==='down'||o.st==='air')&&Math.abs(o.x-W.x)<88+o.w*.4&&o.y<130&&!o.tree&&!catchable(o.k)){const d=sgn(o.x-W.x||W.f);fling(S,o,d*(o.wt>1?170:230),190)}S.sweep=.35;S.z=S.z.filter(z=>z.k==='feather'||Math.abs(z.x-W.x)>90);break;
 case'tiles':{const c=slabAt(S,W.x);let n=0;for(let i=c-2;i<=c+2;i++){const s=S.slab[i];if(!s)continue;for(const g of S.g)if(g.st==='fell'&&slabAt(S,g.x)===i){g.st='sit';g.d=1;g.t=0;n++;ev(S,'refill',{x:g.x})}const full=S.hb.glue?3:2;if(s.hp<full){s.hp=full;s.p='new';n++;ev(S,'mend',{i,p:'new'})}}S.roof=.8;break}
 case'butter':S.slide=.5;W.v=W.f*560;break;case'net':S.net=2.2;break;case'bell':S.bell=2.2;for(const o of S.o)if(o.st==='peek'&&!catchable(o.k))done(S,o,'home');else if(o.st==='air'&&o.y>150&&!catchable(o.k)){fling(S,o,0,420);o.home=1}break;case'pump':S.hose=1.5;pour(S,W.x,34,6);break;
 case'balloons':{const o=S.o.filter(o=>o.st==='air'&&o.y>30&&!catchable(o.k)&&!o.bal&&Math.abs(o.x-W.x)<80+o.w).sort((a,b)=>a.y-b.y)[0];if(!o){ok=0;break}fling(S,o,0,60);o.bal=9;o.home=1;break}
 case'pot':if(!refill(S))ok=0;break;case'cake':if(hole(S,W.x)){ok=0;break}S.cake={x:W.x};break}
 if(!ok){ev(S,'no',{x:W.x});return false}S.cd=S.cdm=t.cd*(S.hb.hands?.72:1)*(1-S.ease*.05);S.s.used++;ev(S,'use',{k:S.tool,x:W.x});return true}

/* ---- one step. aim: where the waiter should run to, or null */
function step(S,aim){if(S.over)return;S.t+=DT;const W=S.w,len=S.Q.len;
 for(const k of['roof','par','net','hose','bell','slide','cd','dance','swing','sweep'])if(S[k]>0)S[k]=Math.max(0,S[k]-DT);if(W.safe>0)W.safe-=DT;
 for(const z of S.z){z.t-=DT;if(z.live){z.live-=DT;if(z.live<=0)z.live=0;else if(Math.abs(W.x-z.x)<z.r&&W.st==='ok'&&W.y<6&&!W.safe)if(hit(S,.8,'zap'))W.safe=2.5}}S.z=S.z.filter(z=>z.t>0);
 for(const s of S.slab)if(s.ice>0)s.ice-=DT;
 for(const g of S.g){if(g.t>0)g.t-=DT;if(g.hop)g.hop=Math.max(0,g.hop-DT*1.3);if(g.to){const d=g.to-g.x;if(Math.abs(d)<4){g.x=g.to;g.to=0;if(hole(S,g.x)){const s=span(S,g.x);g.to=(s[0]>0?s[0]-.5:s[1]+1.5)*SL}}else g.x+=sgn(d)*210*DT}}
 /* the waiter */
 if(W.st!=='ok'){W.t-=DT;if(W.t<=0){W.st='ok';W.safe=.9}}
 let sp=(S.hb.feet?282:236)*(S.n>13?1.18:1),ac=9;const p=inZone(S,'paint',W.x);if(p&&W.y<5)sp*=.45;if(inIce(S,W.x))ac=2.1;if(W.y<-12)sp*=.5;
 if(aim!=null&&W.st==='ok'){const d=clamp(aim,12,S.L-12)-W.x,want=Math.abs(d)<2?0:clamp(d*9,-sp,sp);W.v+=(want-W.v)*Math.min(1,ac*DT*1.9)}else W.v*=inIce(S,W.x)?.985:.8;
 if(S.slide>0)W.v=W.f*520;for(const o of S.o)if(o.st==='down'&&o.k==='vacuum'&&Math.abs(o.x-W.x)<130&&Math.abs(o.x-W.x)>26)W.x+=sgn(o.x-W.x)*62*DT;
 if(Math.abs(W.v)>12)W.f=sgn(W.v);const mx=S.hb.legs?2:1;let nx=clamp(W.x+W.v*DT,20,S.L-20);W.x=nx;let h=span(S,W.x),ty=0;
 if(h){const wide=h[1]-h[0]+1,a=h[0]*SL,b=(h[1]+1)*SL;if(wide<=mx){const u=(W.x-a)/(b-a);ty=Math.sin(u*Math.PI)*26*Math.min(1,wide)+3;if(Math.abs(W.v)<150&&W.st==='ok'&&S.slide<=0){const edge=(a<=0?1:b>=S.L?-1:aim!=null?(aim>=b?1:aim<=a?-1:u<.5?-1:1):u<.5?-1:1);W.x+=edge*170*DT}}else ty=S.slide>0?6:-34}
 W.y+=(ty-W.y)*Math.min(1,DT*(ty<W.y?11:16));
 /* wishes */
 if(!S.wish&&S.t>S.wt&&S.t<len-12&&S.Q!==ROUND[0]){const c=S.pal.filter(k=>catchable(k)&&k!=='umbrella'),l=S.g.filter(g=>g.st==='sit');if(c.length&&l.length){S.wish={g:pick(S,l),k:pick(S,c),t:12};ev(S,'wants',{x:S.wish.g.x})}S.wt=S.t+between(S,20,26)}
 if(S.wish){S.wish.t-=DT;if(S.wish.t<=0||S.wish.g.st!=='sit')S.wish=null}
 spawner(S,len);
 for(const o of S.o.slice())if(o.st==='down'){alive(S,o)}else if(o.st!=='gone')fly(S,o);
 S.o=S.o.filter(o=>o.st!=='gone');
 if(!S.g.some(g=>g.st==='sit')){S.over='lost';ev(S,'over',{won:0})}
 else if(S.t>len&&!S.q.length&&!S.o.some(o=>o.st==='air'||o.st==='peek')||S.t>len+9){S.over='won';ev(S,'over',{won:1})}}
const dared=S=>{const d=S.dare,s=S.s;switch(d.t){case'catch':return s.catch>=d.n;case'back':return s.back>=d.n;case'fish':return s.fishlost===0;case'holes':return holes(S)<=d.n;case'flat':return s.flat===0;case'meet':return s.meet>=d.n;case'dry':return s.drop===0;case'tool':return s.used<=d.n}};
const stars=S=>S.over!=='won'?0:1|(S.g.every(g=>g.st==='sit')?2:0)|(dared(S)?4:0);
const bits=n=>(n&1)+(n>>1&1)+(n>>2&1);

/* ---- the book that is kept between evenings */
const blank=()=>({v:1,r:0,st:{},tips:0,all:0,tools:['parasol'],tool:'parasol',habits:[],hab:[],book:[],seen:[],lose:0,fin:0,n:0,best:0,mute:false,h:{}});
function mend(o){const B=blank();if(!o||typeof o!=='object'||o.v!==1)return B;const num=(k,a,b)=>{if(Number.isFinite(o[k]))B[k]=clamp(Math.floor(o[k]),a,b)},list=(k,ok)=>{if(Array.isArray(o[k]))B[k]=[...new Set(o[k].filter(x=>ok.includes(x)))]};
 num('r',0,ROUND.length);num('tips',0,1e7);num('all',0,1e7);num('lose',0,99);num('fin',0,2);num('n',0,99999);num('best',0,99999);list('tools',TID);list('habits',HID);list('book',PID);list('seen',KID);list('hab',B.habits);B.hab=B.hab.slice(0,2);
 if(!B.tools.includes('parasol'))B.tools.unshift('parasol');B.tool=B.tools.includes(o.tool)?o.tool:'parasol';if(o.st&&typeof o.st==='object')for(const i in o.st)if(+i>=0&&+i<ROUND.length&&Number.isFinite(o.st[i]))B.st[+i]=o.st[i]&7;B.mute=o.mute===true;
 if(o.h&&typeof o.h==='object')for(const k in o.h)if(/^[a-z]{1,12}$/.test(k))B.h[k]=1;if(B.fin&&B.r<ROUND.length)B.r=ROUND.length;return B}
const ease=B=>Math.min(6,B.lose);
/* writes an evening into the book; says what was new */
function settle(B,S,i){const won=S.over==='won',s=stars(S),old=B.st[i]||0,out={won,stars:s,add:0,first:false,meets:[],tips:S.s.tips};for(const p in S.met)if(!B.book.includes(p)){B.book.push(p);out.meets.push(p)}
 if(won){out.bonus=S.g.reduce((a,g)=>a+(g.st==='sit'?g.d*3:0),0);out.tips+=out.bonus;B.lose=0;if(i>=0){out.fresh=s&~old;out.add=bits(out.fresh);B.st[i]=old|s;if(i===B.r){B.r++;out.first=true;out.tips+=10}out.tips+=out.add*5}else{B.n++;B.best=Math.max(B.best,S.s.tips)}}
 else B.lose++;B.tips+=out.tips;B.all+=out.tips;return out}
/* END SIM */
/* ---------- drawing: everything is a matchbox label. Flat colour a little out of place, thick ink on top, coarse dots. */
const PAL={
 plum:{w:'#e9b440',d:'#cf9128',p:'#f8ecce',i:'#26201c',a:'#d13c28',b:'#2f7c78',s:'#f3d27e'},
 museum:{w:'#93b8a2',d:'#719a85',p:'#f6ecd2',i:'#1b2a2a',a:'#c8452b',b:'#e6b04a',s:'#bdd5c1'},
 circus:{w:'#d6472f',d:'#ad3222',p:'#f9e9c6',i:'#2a1513',a:'#f3b52f',b:'#2f7a86',s:'#ec7a55'},
 tidy:{w:'#d9dcc6',d:'#b4bba2',p:'#fbf5e2',i:'#1f2a33',a:'#2b6f94',b:'#d9502f',s:'#ebecda'},
 giant:{w:'#ec8c40',d:'#c96b27',p:'#fbebcb',i:'#1e2a22',a:'#2c6a4c',b:'#f4c34a',s:'#f6b777'},
 twins:{w:'#eba79f',d:'#cb8079',p:'#fcefd8',i:'#232543',a:'#3b539c',b:'#e9b33f',s:'#f5cbc2'},
 night:{w:'#34477a',d:'#273762',p:'#f2e8c9',i:'#10162b',a:'#f0bd45',b:'#d6573c',s:'#4a6096'},
 last:{w:'#e39a4a',d:'#c1772e',p:'#fbecce',i:'#2a1c1c',a:'#c73a2e',b:'#35707c',s:'#f2c07c'}};
let C=PAL.plum;
/* each picture: colour, path, colour, path ... '-' is a line only, '=' a thin line. x 0 is the middle, y 0 the ground */
const ART={
 cushion:['a','M-17-11Q-15-15-10-13Q0-15 10-13Q15-15 17-11Q15-6 17-2Q14 1 10-1Q0 1-10-1Q-14 1-17-2Q-15-6-17-11Z','=','M-8-10L-3-4M-3-10L3-4M3-10L8-4M8-10L3-4M3-10L-3-4M-3-10L-8-4'],
 vase:['p','M-5-30L5-30L4-25Q12-19 10-10Q9-3 5 0L-5 0Q-9-3-10-10Q-12-19-4-25Z','b','M-10.500-15Q0-11 10.500-15L10-8Q0-4-10-8Z','a','M0-34a4 4 0 1 0 .1 0M-7-37a3 3 0 1 0 .1 0M7-38a3 3 0 1 0 .1 0','=','M0-30L0-27M-6-31L-3-30M6-32L3-30'],
 mattress:['p','M-36-14Q-36-17-32-17L32-17Q36-17 36-14L36-3Q36 0 32 0L-32 0Q-36 0-36-3Z','a','M-24-17L-16-17L-16 0L-24 0ZM-4-17L4-17L4 0L-4 0ZM16-17L24-17L24 0L16 0Z','=','M-36-8.500L36-8.500'],
 piano:['i','M-44-46Q-20-50-8-34Q4-26 24-28Q42-28 44-20L44-15L-44-15Z','a','M-40-44Q-20-46-10-31Q2-23 24-25Q38-25 40-20L-40-20Z','p','M-44-18L44-18L44-11L-44-11Z','i','M-36-18L-33-18L-33-14L-36-14ZM-28-18L-25-18L-25-14L-28-14ZM-16-18L-13-18L-13-14L-16-14ZM-8-18L-5-18L-5-14L-8-14ZM0-18L3-18L3-14L0-14ZM12-18L15-18L15-14L12-14ZM20-18L23-18L23-14L20-14ZM32-18L35-18L35-14L32-14Z','i','M-40-11L-34-11L-35 0L-38 0ZM34-11L40-11L38 0L35 0ZM-3-11L3-11L1 0L-1 0Z'],
 fish:['p','M-8-20L8-20Q14-15 13-9Q12-2 7 0L-7 0Q-12-2-13-9Q-14-15-8-20Z','s','M-12-13Q0-10 12-13Q13-3 7-1L-7-1Q-13-3-12-13Z','a','M-6-7Q0-12 5-7L9-10L9-3L5-6Q0-2-6-7Z','=','M-3-7.500a.6 .6 0 1 0 .1 0M-9-20Q0-17 9-20'],
 clock:['a','M-12-34L12-34L12 0L-12 0Z','a','M-13-34Q-12-44 0-47Q12-44 13-34Z','p','M0-42a8.500 8.500 0 1 0 .1 0','-','M0-34L0-39M0-34L4-32','p','M-7-22L7-22L7-4L-7-4Z','b','M0-12a4 4 0 1 0 .1 0','=','M0-22L0-12'],
 books:['a','M-16-6L15-6L15 0L-16 0Z','p','M-14-13L14-13L14-6L-14-6Z','b','M-15-20L13-20L13-13L-15-13Z','-','M-2-20L-2 0M-6-24Q-2-20 2-24'],
 book:['a','M-11-8L0-6L11-8L11 0L0 2L-11 0Z','p','M-9-8L0-6L0 0L-9-2ZM9-8L0-6L0 0L9-2Z'],
 rug:['b','M-24-12L26-12Q32-10 32-6Q32 0 26 0L-24 0Z','a','M-14-12L-6-12L-6 0L-14 0ZM8-12L16-12L16 0L8 0Z','p','M-24-12a6 6 0 1 0 .1 0','=','M-24-9a3 3 0 1 0 .1 0M32-10L36-11M32-6L37-6M32-2L36-1'],
 ball:['a','M0-36a18 18 0 1 0 .1 0','p','M-6-35Q-14-18-6-1Q0 0 6-1Q-2-18 6-35Q0-37-6-35Z','=','M-18-18Q0-12 18-18'],
 magnet:['a','M-18 0L-18-13Q-17-28 0-28Q17-28 18-13L18 0L8 0L8-12Q7-18 0-18Q-7-18-8-12L-8 0Z','p','M-18-6L-8-6L-8 0L-18 0ZM8-6L18-6L18 0L8 0Z'],
 safe:['b','M-19-36L19-36L19-3L-19-3Z','p','M-15-32L15-32L15-7L-15-7Z','i','M-17-3L-11-3L-11 0L-17 0ZM11-3L17-3L17 0L11 0Z','a','M0-26a6.500 6.500 0 1 0 .1 0','-','M0-29L0-10M-9.500-19.500L9.500-19.500'],
 mirror:['a','M0-38Q15-37 15-20Q15-6 6-4L8 0L-8 0L-6-4Q-15-6-15-20Q-15-37 0-38Z','p','M0-33Q10-32 10-20Q10-9 0-8Q-10-9-10-20Q-10-32 0-33Z','=','M-5-16L3-28M0-13L7-24'],
 wardrobe:['b','M-26-54L26-54L26-4L-26-4Z','b','M-29-58L29-58L27-53L-27-53Z','p','M-22-49L-2-49L-2-9L-22-9ZM2-49L22-49L22-9L2-9Z','i','M-24-4L-17-4L-19 0L-23 0ZM17-4L24-4L23 0L19 0Z','a','M-5-29a1.800 1.800 0 1 0 .1 0M5-29a1.800 1.800 0 1 0 .1 0','=','M-12-43Q-6-36-12-29Q-18-36-12-43M12-43Q18-36 12-29Q6-36 12-43'],
 cat:['i','M-12 0Q-14-12-5-14L-4-14Q-6-20-3-24L0-20L5-20L8-24Q11-19 8-13Q12-6 11 0ZM-11-2Q-20-4-17-14Q-16-17-14-15Q-15-7-9-6Z','a','M1-16.500a1.300 1.500 0 1 0 .1 0M6-16.500a1.300 1.500 0 1 0 .1 0'],
 jack:['a','M-17-22L17-22L17 0L-17 0Z','b','M-19-27L19-27L19-21L-19-21Z','p','M0-18L2.500-12L8-12L4-8L5.500-3L0-6L-5.500-3L-4-8L-8-12L-2.500-12Z','-','M17-12L23-12L23-18','i','M23-21a2.200 2.200 0 1 0 .1 0'],
 bowling:['i','M0-22a11 11 0 1 0 .1 0','p','M-3-17a1.500 1.500 0 1 0 .1 0M2-18a1.500 1.500 0 1 0 .1 0M0-13a1.500 1.500 0 1 0 .1 0'],
 umbrella:['a','M-20-13Q-17-28 0-29Q17-28 20-13Q15-17 10-13Q5-17 0-13Q-5-17-10-13Q-15-17-20-13Z','p','M-10-13Q-7-25 0-29Q7-25 10-13Q5-17 0-13Q-5-17-10-13Z','-','M0-29L0-32M0-13L0-2Q0 2 4 2Q7 2 7-2'],
 teaset:['p','M-9-19L9-19Q12-8 9 0L-9 0Q-12-8-9-19Z','p','M-9-14L-17-19L-19-16L-10-7Z','a','M-10-12L10-12L10.300-7L-10.300-7Z','-','M10-15Q19-16 17-8Q15-4 10-4M-6-19L-4-23L4-23L6-19','a','M0-27a2.300 2.300 0 1 0 .1 0'],
 tub:['p','M-34-26L34-26Q33-6 22-4L-22-4Q-33-6-34-26Z','s','M-30-26Q-22-30-14-27Q-6-31 2-27Q10-31 18-27Q26-30 30-26Z','a','M-37-29L-30-29L-30-24L-37-24ZM30-29L37-29L37-24L30-24Z','b','M-24-4L-17-4L-20 0L-26 0ZM17-4L24-4L26 0L20 0Z','-','M26-29L26-38Q26-42 21-41L18-39'],
 lamp:['a','M-9-44L9-44L15-25L-15-25Z','-','M0-25L0-5','p','M-10-5L10-5L12 0L-12 0Z','=','M-3-44L-5-25M4-44L6-25M6-25L6-18'],
 phone:['a','M-11-11L11-11L14 0L-14 0Z','p','M0-9a4 4 0 1 0 .1 0','a','M-14-18Q0-22 14-18L14-12L7-12L7-14Q0-16-7-14L-7-12L-14-12Z','=','M14-3Q19-4 18 0'],
 vacuum:['b','M-19-6Q-19-21-4-21L8-21Q19-20 19-6L19-3L-19-3Z','p','M-9-15L7-15L7-10L-9-10Z','-','M14-19Q26-34 12-34Q0-33-10-26','a','M-15-29L-6-30L-5-24L-17-23Z','i','M-12-5a2.800 2.800 0 1 0 .1 0M12-5a2.800 2.800 0 1 0 .1 0'],
 fridge:['p','M-19-54L19-54Q22-54 22-51L22-5Q22-3 19-3L-19-3Q-22-3-22-5L-22-51Q-22-54-19-54Z','s','M-22-38L22-38L22-3L-22-3Z','i','M-18-3L-12-3L-12 0L-18 0ZM12-3L18-3L18 0L12 0Z','-','M-22-38L22-38M15-49L15-42M15-34L15-24','a','M-8-31L-6-27L-2-27L-5-24L-4-20L-8-22L-12-20L-11-24L-14-27L-10-27Z'],
 plant:['a','M-10-14L10-14L7 0L-7 0Z','a','M-12-18L12-18L12-13L-12-13Z','b','M0-18Q-12-20-14-32Q-3-30 0-18ZM0-18Q12-20 14-31Q3-29 0-18ZM0-18Q-5-30 0-40Q5-30 0-18Z'],
 drawers:['b','M-24-38L24-38L24-3L-24-3Z','p','M-20-34L20-34L20-26L-20-26ZM-20-23L20-23L20-15L-20-15ZM-20-12L20-12L20-5L-20-5Z','i','M-22-3L-16-3L-18 0L-21 0ZM16-3L22-3L21 0L18 0Z','a','M0-32a2 2 0 1 0 .1 0M0-21a2 2 0 1 0 .1 0M0-10.500a2 2 0 1 0 .1 0','=','M8-34Q13-40 17-34'],
 drawer:['b','M-14-10L14-10L14 0L-14 0Z','p','M-9-14L-4-10L-9-10ZM2-15L9-10L0-10Z','a','M0-7a2 2 0 1 0 .1 0'],
 fan:['p','M0-36a14 14 0 1 0 .1 0','a','M0-23Q-10-34 0-34Q5-30 0-23ZM1-22Q15-24 11-15Q5-13 1-22ZM-1-22Q-6-8-12-15Q-12-22-1-22Z','i','M0-24a2 2 0 1 0 .1 0','b','M-3-8L3-8L11 0L-11 0Z'],
 feather:['p','M-32-10Q-34-21-20-20Q-8-26 4-21Q20-25 29-18Q35-10 31-3Q18 2 0 0Q-20 2-30-2Q-33-5-32-10Z','a','M-18-12L-9-15L-10-6L-19-5ZM8-15L17-14L16-5L7-6Z','=','M-20-20Q-15-10-20 0M4-21Q0-10 3 0M34-20Q40-24 38-28'],
 cactus:['a','M-9-10L9-10L7 0L-7 0Z','b','M-6-11L-6-30Q0-38 6-30L6-24L9-24L9-29Q12-33 14-29L14-20Q13-17 6-17L6-11ZM-6-15Q-13-15-14-19L-14-25Q-12-28-9-25L-9-21L-6-21Z','=','M-3-31L-3-27M3-26L3-22M-2-22L-2-18M2-34L2-31M-8-27L-11-29M7-31L10-33M-15-21L-18-22'],
 paint:['p','M-12-18L12-18L10 0L-10 0Z','a','M-13-20Q0-24 13-20L12-14Q9-15 9-8Q7-5 6-9Q5-14 0-13Q-4-13-4-7Q-6-4-7-8Q-7-14-12-14Z','-','M-12-19Q0-36 12-19'],
 gramophone:['b','M-15-13L15-13L17 0L-17 0Z','a','M-4-17Q-2-24-16-37Q-3-42 12-37Q16-31 13-24Q8-28 4-17Z','=','M-16-37Q-1-32 13-24M-1-34L0-18M7-33L3-18','i','M-12-16L12-16L12-13L-12-13Z'],
 parrot:['p','M-12-3L-12-20Q-12-31 0-32Q12-31 12-20L12-3Z','a','M-5-6Q-8-18 0-22Q7-22 6-14Q5-8 1-5L-3-1Z','b','M-4-14Q3-15 2-6Q-4-8-4-14Z','=','M-12-20L12-20M-7-30L-7-3M0-32L0-23M7-30L7-3M5-18L8-16L5-15','i','M-14-3L14-3L14 0L-14 0Z','-','M0-32L0-35'],
 box:['p','M-17-17L17-17L17 0L-17 0Z','s','M-17-17L-12-21L20-21L17-17Z','a','M-4-17L4-17L4-9L0-11L-4-9Z','=','M-12-5L-6-5M-12-8L-8-8'],
 tree:['b','M-6 0L-4-34Q-22-40-28-56Q-40-62-34-78Q-36-98-14-100Q0-118 14-102Q36-100 34-80Q42-62 26-54Q18-40 4-34L6 0Z','a','M-18-70a4.500 4.500 0 1 0 .1 0M4-90a4.500 4.500 0 1 0 .1 0M18-66a4.500 4.500 0 1 0 .1 0M-4-54a4.500 4.500 0 1 0 .1 0','=','M0-34L-2-70M0-50L12-62M-1-58L-12-68']};
/* what is carried */
const GEAR={
 parasol:['a','M-22-16Q-18-34 0-35Q18-34 22-16Q16-20 11-16Q5-20 0-16Q-5-20-11-16Q-16-20-22-16Z','p','M-11-16Q-8-30 0-35Q8-30 11-16Q5-20 0-16Q-5-20-11-16Z','-','M0-16L0 0'],
 tray:['p','M0-24a17 9 0 1 0 .1 0','=','M0-20a11 5 0 1 0 .1 0'],
 whistle:['a','M-16-24L2-24Q14-24 14-13Q13-3 3-3Q-7-3-7-14L-16-14Z','p','M3-18a4.500 4.500 0 1 0 .1 0','-','M12-20Q20-30 12-34'],
 broom:['-','M-14-36L4-12','a','M-1-13L8-18L18-3L4 0Z','=','M4-12L10-2M7-14L14-3'],
 tiles:['b','M-16-22L16-22L14 0L-14 0Z','p','M-12-32L2-32L2-22L-12-22ZM4-28L14-28L14-22L4-22Z','=','M-16-16L16-16'],
 butter:['p','M-20-5L20-5L15 0L-15 0Z','a','M-13-18L13-18L13-5L-13-5Z','=','M-5-18L-5-5M4-18L4-5'],
 net:['p','M-18-34L8-34Q8-14-5-14Q-18-14-18-34Z','=','M-12-34L-9-16M-5-34L-5-14M2-34L-1-16M-17-27L7-27M-15-20L5-20','-','M-18-34L8-34L18 0'],
 bell:['a','M-13-6Q-8-10-8-18Q-8-27 0-27Q8-27 8-18Q8-10 13-6Z','i','M0-6a3 3 0 1 0 .1 0','-','M0-27L0-36'],
 pump:['b','M-16-10Q-16-22-4-22Q8-22 8-12Q8-2-4-2L-16-2Z','p','M-4-17a5 5 0 1 0 .1 0','-','M8-8Q16-8 16-18L16-24','a','M12-34L20-34L18-24L14-24Z'],
 balloons:['a','M-8-38a8 9.500 0 1 0 .1 0','p','M8-36a8 9.500 0 1 0 .1 0','b','M0-28a7 8.500 0 1 0 .1 0','=','M-8-19Q-4-8 0 0M8-17Q4-8 0 0M0-11L0 0'],
 pot:['p','M-9-26L9-26L12 0L-12 0Z','a','M-10.500-14L10.500-14L11.200-7L-11.200-7Z','p','M-10-20L-18-24L-19-20L-11-10Z','-','M10-22Q20-20 13-4M-6-26L0-31L6-26'],
 cake:['p','M-18-12L18-12L18 0L-18 0Z','a','M-19-14Q-12-6-9-12Q-5-4 0-12Q5-4 9-12Q12-6 19-14Z','p','M-11-24L11-24L11-14L-11-14Z','-','M0-24L0-32','a','M0-37a2.600 3 0 1 0 .1 0']};
/* small signs for the habits */
const SIGN={
 arms:['a','M-22-16L-12-22L12-22L22-16L20-10L11-15L-11-15L-20-10Z','p','M0-36a6 6 0 1 0 .1 0'],feet:['a','M-14-28L-4-28L-3-14L14-9L15-2L-14-2Z','=','M-22-22L-17-22M-24-14L-17-14M-22-6L-17-6'],hat:['b','M-10-12L-10-30Q0-35 10-30L10-12Z','a','M-20-10Q0-18 20-10Q0-2-20-10Z'],
 back:['a','M-16-30Q-4-36 0-30Q4-36 16-30L11 0L-11 0Z','=','M0-30L0-4M-9-22Q-5-19-3-22M9-22Q5-19 3-22'],hands:['p','M0-34a17 17 0 1 0 .1 0','-','M0-17L0-29M0-17L8-13'],legs:['b','M-7-36L7-36L20-4L12-2L0-22L-12-2L-20-4Z'],
 ears:['p','M4-34Q18-32 13-18Q8-12 8-6Q4 2-3-3','=','M2-27Q10-26 7-18Q2-16 3-11M-10-26Q-15-18-10-10M-17-30Q-25-18-17-6'],charm:['a','M0-6Q-20-20-14-30Q-6-36 0-26Q6-36 14-30Q20-20 0-6Z'],
 calm:['p','M-13-16L11-16Q10 0-1 0Q-12 0-13-16Z','-','M11-13Q20-12 11-5M-7-22Q-3-26-7-30M2-22Q6-26 2-30'],glue:['a','M-20-10L-1-10L-1 0L-20 0ZM2-10L20-10L20 0L2 0ZM-11-22L10-22L10-12L-11-12Z','=','M-20-10L20-10']};
const PATHS=new Map(),path=d=>{let p=PATHS.get(d);if(!p)PATHS.set(d,p=new Path2D(d));return p};
const colour=k=>k==='i'?C.i:C[k]||C.p;
function print(g,A,o={}){const off=o.off==null?1.5:o.off;g.lineJoin=g.lineCap='round';if(o.halo){g.strokeStyle=o.halo;g.lineWidth=7;for(let i=0;i<A.length;i+=2)g.stroke(path(A[i+1]))}
 for(let i=0;i<A.length;i+=2){const c=A[i],p=path(A[i+1]);if(c!=='-'&&c!=='='){if(off&&!o.halo){g.fillStyle=C.p;g.fill(p)}g.save();g.translate(off,off*.6);g.fillStyle=colour(c);g.fill(p);g.restore();if(off&&o.halo){}}g.strokeStyle=C.i;g.lineWidth=c==='='?1.5:c==='i'?1.2:2.5;g.stroke(p)}}
/* pictures are printed once and kept */
let DOT=null;const BAKED=new Map();
function dots(){const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.fillStyle='#000';for(const[x,y]of[[2,2],[6,6]]){g.beginPath();g.arc(x,y,1.25,0,7);g.fill()}return c}
function baked(k,s,set=ART){const id=k+'|'+Math.round(s*50)+'|'+C.i+(set===ART?'':set===GEAR?'g':'s');let b=BAKED.get(id);if(b)return b;
 const A=set[k],big=k==='tree'?1:0,w=big?100:106,h=big?130:78,q=s*DPR,c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const g=c.getContext('2d');g.scale(q,q);g.translate(w/2,h-8);print(g,A,{halo:C===PAL.night?C.p:C.p});
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=.13;g.fillStyle=g.createPattern(DOT||(DOT=dots()),'repeat');g.fillRect(c.width*.52,0,c.width,c.height);
 b={c,w,h};if(BAKED.size>260)BAKED.clear();BAKED.set(id,b);return b}
/* a picture standing on x, y (screen), s times as large, turned by a */
function stamp(g,k,x,y,s,a=0,sx=1,sy=1,set=ART,sc=1){const b=baked(k,s*sc,set);g.save();g.translate(x,y);if(a){g.translate(0,-(K[k]?K[k].h/2:14)*s*sc);g.rotate(a);g.translate(0,(K[k]?K[k].h/2:14)*s*sc)}g.scale(s*sc*sx,s*sc*sy);g.drawImage(b.c,-b.w/2,-(b.h-8),b.w,b.h);g.restore()}

/* ---- people. Drawn in units, feet at 0,0 */
const ink=(g,w=2.4)=>{g.strokeStyle=C.i;g.lineWidth=w;g.lineJoin=g.lineCap='round'};
function shape(g,c,d,w){const p=path(d);if(c){g.save();g.translate(1,.7);g.fillStyle=colour(c);g.fill(p);g.restore()}ink(g,w);g.stroke(p)}
function limb(g,pts,w,c){g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(pts[0],pts[1]);if(pts.length>4)g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);else g.lineTo(pts[2],pts[3]);g.strokeStyle=C.i;g.lineWidth=w+3.6;g.stroke();g.strokeStyle=colour(c);g.lineWidth=w;g.stroke()}
function face(g,o){/* o: hair, mood 0 calm 1 glad 2 shock 3 cross, look -1..1 */
 g.fillStyle=C.p;g.beginPath();g.arc(0,0,9.6,0,7);g.fill();ink(g,2.4);g.stroke();const lx=(o.look||0)*2.6,ly=(o.up?-2.2:0);
 g.fillStyle=C.i;for(const s of[-1,1]){g.beginPath();if(o.blink){g.rect(s*3.4+lx-1.6,-1+ly,3.2,1.2)}else g.ellipse(s*3.4+lx,-1+ly,o.mood===2?1.9:1.35,o.mood===2?2.3:1.8,0,0,7);g.fill()}
 g.fillStyle=C.a===PAL.night.a||C===PAL.tidy||C===PAL.giant||C===PAL.twins?C.b:C.a;g.globalAlpha=.75;for(const s of[-1,1]){g.beginPath();g.arc(s*6+lx*.6,3+ly*.5,1.9,0,7);g.fill()}g.globalAlpha=1;
 ink(g,1.7);g.beginPath();if(o.mood===2){g.ellipse(lx,4.8,1.8,2.2,0,0,7);g.fillStyle=C.i;g.fill()}else if(o.mood===3){g.moveTo(-3+lx,5.6);g.quadraticCurveTo(lx,3.2,3+lx,5.6)}else{g.moveTo(-3+lx,3.8);g.quadraticCurveTo(lx,o.mood===1?8:5.8,3+lx,3.8)}g.stroke();
 if(o.mood===3){g.beginPath();g.moveTo(-6+lx,-5);g.lineTo(-2+lx,-3.6);g.moveTo(6+lx,-5);g.lineTo(2+lx,-3.6);g.stroke()}}
const HEAD={
 captain:g=>{shape(g,'p','M-8 3Q-9 13 0 14Q9 13 8 3Q4 9 0 6Q-4 9-8 3Z',1.8);shape(g,'b','M-11-6Q-12-14 0-15Q12-14 11-6Z');shape(g,'i','M-11-6L12-6L13-3L-10-4Z',1.4);shape(g,'a','M0-13a2 2 0 1 0 .1 0',1.2)},
 lady:g=>{shape(g,'a','M-17-6Q0-14 17-6Q0-1-17-6Z');shape(g,'a','M-8-8Q-7-17 0-17Q7-17 8-8Z');shape(g,'p','M7-13Q16-24 19-15Q15-9 8-10Z',1.6)},
 poet:g=>{shape(g,'i','M-10 1Q-15-12-3-14Q12-15 10 0Q8-7 2-8Q-6-7-10 1Z',1.4)},
 boy:g=>{shape(g,'b','M-10-3Q-10-13 0-14Q10-13 10-3Z');shape(g,'b','M8-6L17-4L10-2Z',1.8)},
 nurse:g=>{shape(g,'i','M-10 5Q-14-12 0-12Q14-12 10 5Q9-5 0-7Q-9-5-10 5Z',1.3);shape(g,'p','M-8-8L-6-17L6-17L8-8Z');shape(g,'a','M-1-15L1-15L1-13L3-13L3-11L1-11L1-9L-1-9L-1-11L-3-11L-3-13L-1-13Z',.6)},
 judge:g=>{shape(g,'p','M-10-4Q-9-14 0-13Q9-14 10-4L13 9L8 10L8-4Q0-9-8-4L-8 10L-13 9Z',1.9);ink(g,1.3);g.beginPath();g.moveTo(-12,1);g.lineTo(-8,1);g.moveTo(8,1);g.lineTo(12,1);g.moveTo(-12,5);g.lineTo(-8,5);g.moveTo(8,5);g.lineTo(12,5);g.stroke()},
 knitter:g=>{shape(g,'p','M-9-3Q-8-12 0-11Q8-12 9-3Q0-8-9-3Z',1.8);shape(g,'p','M0-18a4.500 4 0 1 0 .1 0',1.8);ink(g,1.3);g.beginPath();g.arc(-3.4,-1,3,0,7);g.arc(3.4,-1,3,0,7);g.stroke()},
 baker:g=>{shape(g,'p','M-8-7L-9-14Q-15-22-5-22Q0-27 5-22Q15-22 9-14L8-7Z');shape(g,'i','M-6 3Q-3 0 0 3Q3 0 6 3Q3 6 0 4Q-3 6-6 3Z',1)}};
const COAT={captain:'b',lady:'a',poet:'d',boy:'a',nurse:'p',judge:'i',knitter:'a',baker:'p'};
/* a guest on a chair behind a round table. cups: how many are still full */
function guest(g,who,o){const t=o.t,sway=o.dance?Math.sin(t*7+o.i)*4:0,br=Math.sin(t*2+o.i)*.4;g.save();g.translate(-4,0);
 shape(g,'b','M-15-34L-12-34L-11 0L-14 0ZM-14-17L6-17L6-13L-13-13ZM3-13L6-13L7 0L4 0Z',1.7);
 limb(g,[-3,-15,8,-15,8,-2],4.500,COAT[who]==='i'?'d':'i');shape(g,'i','M5-3L14-3L15 0L5 0Z',1);
 g.translate(sway*.4,br);shape(g,COAT[who],'M-11-14Q-12-32-2-33Q8-32 8-14Z');
 g.save();g.translate(-1+sway*.5,-41+(o.duck||0));g.rotate(sway*.03+(o.tilt||0));face(g,{mood:o.mood,look:o.look,up:o.up,blink:o.blink});HEAD[who](g);if(o.wet){g.fillStyle=C.b;for(const[a,b]of[[-7,-9],[2,-12],[8,-6],[-10,-2]]){g.beginPath();g.ellipse(a,b+((t*14+a*3)%9),1.3,2.2,0,0,7);g.fill()}}g.restore();
 limb(g,o.mood===2?[4,-27,14,-34,12,-44]:o.sip?[4,-27,13,-24,8,-37]:[4,-27,12,-22,15,-21],4,COAT[who]);g.restore();
 /* table and cups */
 shape(g,'a','M2-20L30-20Q31-16 28-16L4-16Q1-16 2-20Z',2);ink(g,3);g.beginPath();g.moveTo(16,-16);g.lineTo(16,-1);g.moveTo(9,0);g.lineTo(23,0);g.stroke();
 for(let i=0;i<2;i++){const x=8.500+i*14;g.save();g.translate(x,-20);if(i>=o.cups){g.translate(0,-3);g.rotate(i?1.4:-1.4);g.translate(0,3)}shape(g,'p','M-5-8L5-8Q5 0 2 0L-2 0Q-5 0-5-8Z',1.8);ink(g,1.5);g.beginPath();g.arc(5.6,-5,2.3,-1.4,1.7);g.stroke();
  if(i<o.cups){g.fillStyle=C.i;g.fillRect(-3.6,-7,7.2,2);g.globalAlpha=.6;ink(g,1.3);g.beginPath();for(let q=0;q<5;q++){const y=-11-q*2.4,xx=Math.sin(t*3+q*.9+i*2)*1.6;q?g.lineTo(xx,y):g.moveTo(xx,y)}g.stroke();g.globalAlpha=1}g.restore();
  if(i>=o.cups){g.fillStyle=C.i;g.globalAlpha=.8;g.beginPath();g.ellipse(x+(i?6:-5),-17,4,1.6,0,0,7);g.fill();g.fillRect(x+(i?6:-6),-17,1.7,7);g.globalAlpha=1}}}
/* the waiter. o: run (phase), v -1..1, f facing, st, arm: what the hands do */
function waiter(g,o){const f=o.f,t=o.t;
 if(o.st==='flat'){const q=clamp(o.u*6,0,1);g.save();g.scale(1+q*.35,1-q*.68);body(g,o,f,t);g.restore();ink(g,1.8);for(let i=0;i<3;i++){const a=t*4+i*2.1;g.save();g.translate(Math.cos(a)*17,-32+Math.sin(a)*4);shape(g,'a','M0-4L1.200-1.200L4-1L2 1L2.600 4L0 2.400L-2.600 4L-2 1L-4-1L-1.200-1.200Z',1.1);g.restore()}return}
 body(g,o,f,t)}
function body(g,o,f,t){const run=Math.abs(o.v),p=o.run,lean=o.v*.16,bob=run>.15?Math.abs(Math.sin(p))*2.4:Math.sin(t*2.4)*.5,air=o.y>8;
 g.save();g.scale(f,1);g.rotate(lean*f);
 const L=(s)=>{const a=Math.sin(p+s*1.57)*run,b=Math.cos(p+s*1.57)*run;return air?[s*3,-19,s*7+4,-13,s*8-2,-5-s]:[s*2.500,-19,s*3+a*7+3*run,-11-Math.max(0,b)*3,s*4+a*12,-2-Math.max(0,b)*6]};
 for(const s of[-1,1]){const l=L(s);limb(g,l,4.200,'i');g.save();g.translate(l[4],l[5]);shape(g,'i','M-3-1L6-1Q8 2 5 2L-3 2Z',1);g.restore()}
 g.translate(0,-bob);
 const up=o.arm==='up',fw=f*o.v>0;
 /* back arm */
 limb(g,up?[-6,-35,-10,-45,-3,-52]:o.arm==='wide'?[-6,-34,-18,-34,-24,-42]:run>.3?[-6,-34,-13+Math.sin(p)*5,-27,-9+Math.sin(p)*8,-22]:[-6,-34,-12,-27,-7,-22],4,'p');
 shape(g,'p','M-8.500-37Q0-41 8.500-37L8-18L-8-18Z');shape(g,'i','M-8.500-37L-3-38L0-28L3-38L8.500-37L8-20L-8-20Z',1.4);
 shape(g,'a','M-8.500-23L8.500-23L10-8Q0-5-10-8Z');shape(g,'a','M-1-36L-5-39L-5-33L5-39L5-33Z',1.1);
 g.save();g.translate(1,-48);g.rotate(-lean*f*.6+(o.tilt||0));face(g,{mood:o.mood,look:.55,up:o.look,blink:o.blink});
 shape(g,'i','M-9.500-2Q-11-12 0-12Q11-12 9.500-3Q6-8 0-8Q-7-8-9.500-2Z',1.2);shape(g,'i','M2 2.600Q5 .2 8 3.400Q11 3.400 11 1.400Q11 5.600 7 5.400Q4 5.400 2 4Q0 5.400-3 5.400Q-6 5.200-6 1.800Q-5 3.600-3 3Q-.500 .2 2 2.600Z',.8);
 if(o.hat){shape(g,'b','M-8-9L-7-18Q0-21 7-18L8-9Z',2);shape(g,'b','M-14-8Q0-14 14-8Q0-4-14-8Z',2)}g.restore();
 /* front arm and what it holds */
 const hx=up?5:o.arm==='wide'?24:run>.3?12-Math.sin(p)*5:13,hy=up?-54:o.arm==='wide'?-42:run>.3?-28:-32;limb(g,up?[6,-35,12,-46,hx,hy]:[6,-35,12,-30,hx,hy],4,'p');
 if(o.hold){g.save();g.translate(hx,hy);o.hold(g,up);g.restore()}
 g.restore()}
/* somebody at an upstairs window */
function mover(g,o){g.save();g.translate(0,o.dy||0);shape(g,o.coat||'a','M-15 6Q-15-12 0-13Q15-12 15 6Z');g.save();g.translate(0,-21);g.rotate(o.tilt||0);face(g,{mood:o.mood||0,look:o.look||0,blink:o.blink});HEADS[o.head||0](g);g.restore();if(o.push){limb(g,[-11,-6,-14,2,-9,9],4.500,o.coat||'a');limb(g,[11,-6,14,2,9,9],4.500,o.coat||'a')}g.restore()}
const HEADS=[g=>shape(g,'i','M-10 2Q-13-12 0-13Q13-12 10 2Q8-6 0-7Q-8-6-10 2Z',1.3),g=>{shape(g,'a','M-10-3Q-10-13 0-14Q10-13 10-3Z');shape(g,'p','M-11-5L11-5L11-2L-11-2Z',1.6);shape(g,'p','M0-18a3 3 0 1 0 .1 0',1.6)},g=>{shape(g,'b','M-10-4Q-9-13 0-13Q9-13 10-4Q0-9-10-4Z',1.8);shape(g,'b','M-12-2a3.500 3.500 0 1 0 .1 0M12-2a3.500 3.500 0 1 0 .1 0',1.8)},
 g=>{shape(g,'p','M-9-2Q-9-11 0-12Q9-11 9-2Q0-8-9-2Z',1.8);ink(g,1.4);g.beginPath();g.arc(-3.4,-1,3.1,0,7);g.arc(3.4,-1,3.1,0,7);g.stroke()},g=>{shape(g,'b','M-8-6L-7-22L7-22L8-6Z',1.8);shape(g,'b','M-13-6L13-6L12-3L-12-3Z',1.8)},g=>{shape(g,'a','M-10 6Q-15-13 0-13Q15-13 10 6L14 10Q17-17 0-17Q-17-17-14 10Z',1.8)}];
/* ---------- the picture */
const cv=document.getElementById('label'),g0=cv.getContext('2d');let DPR=1,W=390,H=844,IT=0,IB=0,V={s:1,n:10,ox:0,fy:600,wy:170,ky:1},BACK=null,backKey='',slow=0,qual=1;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const slabsFor=()=>{const top=IT+112,fy=H-Math.max(IB+46,46)-34,s=clamp((fy-top)/330,.6,1.8);return clamp(Math.round(W/(s*SL)),10,18)};
function layout(n){W=Page.innerWidth;H=Page.innerHeight;const p=getComputedStyle(document.getElementById('probe'));IT=parseFloat(p.paddingTop)||0;IB=parseFloat(p.paddingBottom)||0;DPR=Math.min(2,window.devicePixelRatio||1)*qual;
 const w=Math.round(W*DPR),h=Math.round(H*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const fy=Math.round(H-Math.max(IB+46,46)-34),hud=IT+58,k=n||slabsFor(),s=Math.min(W/(k*SL),(fy-hud-50)/265),wy=Math.round(hud+54*Math.min(s,1.25)+8);V={s,n:k,ox:(W-k*SL*s)/2,fy,wy,ky:(fy-wy-120*s)/(TOP-120),hud};BACK=null;BAKED.clear()}
/* cards and notes grow with a large computer window */
const roomy=()=>W<1000?1:clamp(Math.min(W/1280,H/800),1,1.7);
const X=x=>V.ox+x*V.s,Y=y=>y<=120?V.fy-y*V.s:V.fy-120*V.s-(y-120)*V.ky,unX=px=>(px-V.ox)/V.s;
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function block(g,c,x,y,w,h,r=0,lw=2.4){rr(g,x+1.2,y+.8,w,h,r);g.fillStyle=colour(c);g.fill();rr(g,x,y,w,h,r);g.strokeStyle=C.i;g.lineWidth=lw;g.stroke()}
const hash=n=>{n=Math.imul(n^61^n>>>16,9);n=Math.imul(n^n>>>4,668265261);return((n^n>>>15)>>>0)/4294967296};
/* the wall of the house, the café and the cellar: printed once for each house */
function back(house){const key=house+W+'x'+H+DPR+V.n+IT+IB;if(BACK&&backKey===key)return BACK;backKey=key;BACK=document.createElement('canvas');BACK.width=cv.width;BACK.height=cv.height;const g=BACK.getContext('2d');g.scale(DPR,DPR);const s=V.s,u=Math.min(s,1.25),f=V.fy,col=2*SL*s,first=((V.ox%col)+col)%col-col;
 g.fillStyle=C.w;g.fillRect(0,0,W,H);
 /* sky and roof; the sun keeps clear of the bar */const sunX=W>1000?Math.max(W*.8,W*.75+225):W*.8;
 const roof=V.wy-66*u;g.fillStyle=C.s;g.fillRect(0,0,W,roof);if(house==='night'){g.fillStyle=C.p;for(let i=0;i<W/14;i++){g.beginPath();g.arc(hash(i)*W,hash(i+99)*roof,1+hash(i+5)*1.3,0,7);g.fill()}}else if(W>1000){g.fillStyle=C.a;g.beginPath();g.arc(sunX,roof-6,34*u,Math.PI,0);g.fill();g.strokeStyle=C.a;g.lineWidth=3;for(let i=0;i<13;i++){const a=Math.PI+i*Math.PI/12;g.beginPath();g.moveTo(sunX+Math.cos(a)*43*u,roof-6+Math.sin(a)*43*u);g.lineTo(sunX+Math.cos(a)*(i%2?56:70)*u,roof-6+Math.sin(a)*(i%2?56:70)*u);g.stroke()}}
 block(g,'p',-5,roof-5,W+10,9*u);g.fillStyle=C.i;for(let x=0;x<W;x+=18*u)g.fillRect(x,roof+5*u,8*u,4*u);
 if(house==='twins'){g.fillStyle=C.a;g.globalAlpha=.32;g.fillRect(W/2,roof+9*u,W/2,f);g.globalAlpha=1;g.fillStyle=C.i;g.fillRect(W/2-1.2,roof+9*u,2.4,f-roof)}
 /* bricks, here and there */
 g.strokeStyle=C.d;g.lineWidth=2;for(let i=0;i<W*H/5200;i++){const x=Math.floor(hash(i*3)*W/22)*22,y=roof+20+Math.floor(hash(i*7+1)*(f-roof)/11)*11;g.strokeRect(x,y,20,9)}
 /* windows */
 const cw=46*u,ch=52*u;let row=0;for(let y=V.wy+34*u+ch;y<f-138*s;y+=ch+40*u,row++)for(let c=0,x=first+col/2;x<W+col;x+=col,c++){const h1=hash(c*13+row*71+house.length*7);if(x<-30||x>W+30||y+10*u>f-152*s&&Math.abs(x-W/2)<66*s+cw/2+6)continue;
  if(house==='giant'&&row===0&&c%2===1){block(g,'i',x-cw*.95,y-ch,cw*1.9,ch*1.3,4);block(g,'p',x-cw*.95-4,y+ch*.3,cw*1.9+8,7*u);g.save();g.translate(x,y-ch*.18);g.scale(2.6*u,2.6*u);face(g,{look:h1*2-1,mood:h1>.5?1:0});HEADS[2](g);g.restore();continue}
  const lit=house==='night'?h1>.62:h1>.35;block(g,lit?(house==='night'?'a':'s'):'i',x-cw/2,y-ch,cw,ch,house==='museum'?[cw/2,cw/2,0,0]:2);
  g.fillStyle=C.p;if(h1<.35&&house!=='tidy'){g.fillRect(x-cw/2+2,y-ch+3,cw*.24,ch-5);g.fillRect(x+cw*.26-1,y-ch+3,cw*.24,ch-5)}else if(house==='tidy'||h1>.8){for(let q=1;q<8;q++)g.fillRect(x-cw/2+2,y-ch+q*5*u,cw-4,2.4*u)}
  ink(g,2);g.beginPath();g.moveTo(x,y-ch+(house==='museum'?2:0));g.lineTo(x,y);g.moveTo(x-cw/2,y-ch*.55);g.lineTo(x+cw/2,y-ch*.55);g.stroke();block(g,'p',x-cw/2-4,y,cw+8,6*u,1);
  if(h1>.42&&h1<.58){block(g,'a',x-cw*.4,y-8*u,cw*.8,8*u,1);g.fillStyle=C.b;for(let q=0;q<5;q++){g.beginPath();g.arc(x-cw*.32+q*cw*.16,y-11*u,4*u,0,7);g.fill();ink(g,1.3);g.stroke()}}}
 if(house==='circus'){const y=V.wy+20*u;ink(g,2);for(let k=0,x=-10;x<W+20;x+=30*u,k++){const y1=y+Math.sin(k*.9)*5;g.beginPath();g.moveTo(x,y1);g.lineTo(x+30*u,y+Math.sin((k+1)*.9)*5);g.stroke();g.beginPath();g.moveTo(x+4,y1);g.lineTo(x+25*u,y1);g.lineTo(x+14*u,y1+22*u);g.closePath();g.fillStyle=k%2?C.a:C.p;g.fill();g.stroke()}}
 /* the café */
 const ay=f-128*s;block(g,'d',-5,f-104*s,W+10,104*s);for(let x=V.ox-SL*4*s*Math.ceil(V.ox/(SL*4*s)),k=0;x<W;x+=SL*4*s,k++){if(k%3===1){block(g,'a',x+58*s,f-84*s,44*s,84*s,2);block(g,'s',x+64*s,f-78*s,32*s,40*s,2);g.fillStyle=C.p;g.beginPath();g.arc(x+95*s,f-32*s,2.6*s,0,7);g.fill();g.stroke()}else{block(g,'s',x+14*s,f-86*s,132*s,62*s,2);ink(g,2);g.beginPath();g.moveTo(x+80*s,f-86*s);g.lineTo(x+80*s,f-24*s);g.stroke();g.strokeStyle=C.p;g.lineWidth=3*s;g.beginPath();g.moveTo(x+24*s,f-40*s);g.lineTo(x+50*s,f-78*s);g.moveTo(x+36*s,f-36*s);g.lineTo(x+58*s,f-70*s);g.stroke()}}
 const st=20*s,o=((V.ox%(st*2))+st*2)%(st*2)-st*2;for(let k=0,x=o;x<W+st;x+=st,k++){g.beginPath();g.moveTo(x,ay);g.lineTo(x+st,ay);g.lineTo(x+st,ay+24*s);g.arc(x+st/2,ay+24*s,st/2,0,Math.PI);g.closePath();g.fillStyle=k%2?C.a:C.p;g.fill();ink(g,2);g.stroke()}
 const sw=132*s;block(g,'i',W/2-sw/2,ay-24*s,sw,24*s,3);g.fillStyle=C.p;g.font='800 '+17*s+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('CAFÉ DOWNSTAIRS',W/2,ay-11.500*s,sw-12);
 /* the cellar */
 const cy=f+12*s;g.fillStyle=C.i;g.fillRect(0,cy-14*s,W,H-cy+14*s);g.strokeStyle=C.w;g.globalAlpha=.55;g.lineWidth=2;for(let k=0,x=V.ox-Math.ceil(V.ox/60)*60;x<W+60;x+=62*s,k++){const y=cy+40*s;if(k%3){rr(g,x,y-27*s,44*s,34*s,9*s);g.stroke();g.beginPath();g.moveTo(x+11*s,y-27*s);g.lineTo(x+11*s,y+7*s);g.moveTo(x+33*s,y-27*s);g.lineTo(x+33*s,y+7*s);g.stroke()}else for(let q=0;q<4;q++){g.beginPath();g.moveTo(x+q*12*s,y+7*s);g.lineTo(x+q*12*s,y-12*s);g.lineTo(x+q*12*s+3*s,y-16*s);g.lineTo(x+q*12*s+3*s,y-25*s);g.lineTo(x+q*12*s+6*s,y-25*s);g.lineTo(x+q*12*s+6*s,y-16*s);g.lineTo(x+q*12*s+9*s,y-12*s);g.lineTo(x+q*12*s+9*s,y+7*s);g.stroke()}}
 g.beginPath();g.moveTo(0,cy+48*s);g.lineTo(W,cy+48*s);for(let y=cy+62*s;y<H;y+=14*s)for(let x=(y/14/s|0)%2*20;x<W;x+=44*s){g.moveTo(x,y);g.lineTo(x+26*s,y)}g.stroke();g.globalAlpha=1;
 /* coarse print */
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=house==='night'?.13:.055;g.fillStyle=g.createPattern(DOT||(DOT=dots()),'repeat');g.fillRect(0,0,BACK.width,BACK.height);g.globalAlpha=1;return BACK}
function frameLine(g){g.strokeStyle=C.p;g.lineWidth=9;g.strokeRect(1,1,W-2,H-2);g.strokeStyle=C.i;g.lineWidth=2.4;rr(g,6,6,W-12,H-12,12);g.stroke()}
const FONT='Rockwell,"Roboto Slab","Bookman Old Style",Georgia,serif';

/* small things that fly about */
let bitsOf=[],pops=[],shake=0,flash=0;const R1=Math.random;
function puff(kind,x,y,n,o={}){if(calm.matches)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=o.up?-Math.PI*(.15+R1()*.7):R1()*7,v=(o.v||120)*(.4+R1()*.8);bitsOf.push({kind,x:x+(R1()-.5)*(o.w||8),y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g==null?420:o.g,t:0,l:(o.l||.8)*(.7+R1()*.6),r:(o.r||5)*(.6+R1()*.8),a:R1()*7,w:(R1()-.5)*12,c:o.c?o.c[i%o.c.length]:'p'})}if(bitsOf.length>240)bitsOf.splice(0,bitsOf.length-240)}
function pop(txt,x,y,big,c){pops.push({txt,x:clamp(x,24,W-24),y,t:0,big,c});if(pops.length>14)pops.shift()}
function drawBits(g,dt){for(const b of bitsOf){b.t+=dt;b.vy+=b.g*dt;if(b.kind==='feather'){b.vx*=.97;b.vy=Math.min(b.vy,34)*.99;b.x+=Math.sin(b.t*5+b.a)*.7}b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;const q=1-b.t/b.l;if(q<=0)continue;g.save();g.translate(b.x,b.y);g.rotate(b.a);g.globalAlpha=Math.min(1,q*2.5);g.fillStyle=colour(b.c);g.strokeStyle=C.i;g.lineWidth=1.5;g.beginPath();const r=b.r;
  if(b.kind==='shard'){g.moveTo(-r,-r*.6);g.lineTo(r,-r*.2);g.lineTo(-r*.2,r);g.closePath()}else if(b.kind==='star'){for(let i=0;i<10;i++){const R=i%2?r*.45:r,a=i*Math.PI/5;g[i?'lineTo':'moveTo'](Math.sin(a)*R,-Math.cos(a)*R)}g.closePath()}else if(b.kind==='dust'){g.arc(0,0,r*(1.5-q*.7),0,7)}else if(b.kind==='feather'){g.ellipse(0,0,r*1.3,r*.45,0,0,7)}else if(b.kind==='note'){g.ellipse(0,0,r*.7,r*.5,0,0,7);g.moveTo(r*.7,0);g.lineTo(r*.7,-r*2)}else if(b.kind==='bolt'){g.moveTo(-r*.3,-r);g.lineTo(r*.5,-r);g.lineTo(0,-r*.1);g.lineTo(r*.6,-r*.1);g.lineTo(-r*.4,r);g.lineTo(-r*.05,r*.15);g.lineTo(-r*.6,r*.15);g.closePath()}else g.ellipse(0,0,r*.5,r*.8,0,0,7);g.fill();g.stroke();g.restore()}
 bitsOf=bitsOf.filter(b=>b.t<b.l);
 g.textAlign='center';g.textBaseline='middle';for(const p of pops){p.t+=dt;const q=p.t/(p.big?1.5:1),z=Math.min(1,p.t*9);if(q>=1)continue;g.save();g.translate(p.x,p.y-q*34);g.scale(z,z);g.globalAlpha=Math.min(1,(1-q)*3);g.font='800 '+(p.big?25:18)+'px '+FONT;g.lineWidth=6;g.lineJoin='round';g.strokeStyle=p.c?C.i:C.p;g.strokeText(p.txt,0,0);g.fillStyle=p.c?C.p:C.i;g.fillText(p.txt,0,0);g.restore()}pops=pops.filter(p=>p.t<(p.big?1.5:1))}

/* ---- one picture of an evening */
let T=0,runP=0;
function ground(g,S){const s=V.s,f=V.fy,sh=13*s;for(let i=0;i<S.n;i++){const c=S.slab[i],x=X(i*SL),w=SL*s;if(c.hp>0){block(g,c.ice>0?'s':c.p==='mattress'||c.p==='rug'?'a':c.p==='cushion'?'a':c.p==='tub'?'b':'p',x,f,w,sh,1.5);
   if(c.p&&c.p!=='new'){g.fillStyle=C.p;for(let q=0;q<3;q++)g.fillRect(x+(5+q*12)*s,f+2,5*s,sh-4)}
   if(c.ice>0){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(x+6*s,f+4*s);g.lineTo(x+18*s,f+4*s);g.moveTo(x+22*s,f+8*s);g.lineTo(x+34*s,f+8*s);g.stroke()}
   if(c.hp===1){ink(g,2.2);g.beginPath();g.moveTo(x+(12+hash(i)*10)*s,f);g.lineTo(x+(17+hash(i+3)*8)*s,f+5*s);g.lineTo(x+(11+hash(i+5)*12)*s,f+8*s);g.lineTo(x+(18+hash(i+7)*6)*s,f+sh);g.moveTo(x+(17+hash(i+3)*8)*s,f+5*s);g.lineTo(x+31*s,f+7*s);g.stroke()}}
  else{const l=i>0&&S.slab[i-1].hp>0,r=i<S.n-1&&S.slab[i+1].hp>0;g.fillStyle=C.p;ink(g,2);if(l){g.beginPath();g.moveTo(x,f);g.lineTo(x+6*s,f);g.lineTo(x+3*s,f+5*s);g.lineTo(x+7*s,f+8*s);g.lineTo(x,f+sh);g.fill();g.stroke()}if(r){g.beginPath();g.moveTo(x+w,f);g.lineTo(x+w-5*s,f);g.lineTo(x+w-8*s,f+6*s);g.lineTo(x+w-3*s,f+9*s);g.lineTo(x+w,f+sh);g.fill();g.stroke()}}}
 /* beside the terrace the street goes on */
 for(const[a,b]of[[0,V.ox],[X(S.L),W]])if(b-a>1)block(g,'d',a-3,f,b-a+6,sh,0);
 for(const z of S.z){const x=X(z.x),q=Math.min(1,z.t*2),r=z.r*s*q;if(z.k==='water'||z.k==='paint'){g.beginPath();g.ellipse(x,f+3*s,r,4.500*s,0,0,7);g.fillStyle=z.k==='paint'?C.a:C.b;g.fill();ink(g,2);g.stroke();if(z.k==='water'){g.strokeStyle=C.p;g.lineWidth=1.8;g.beginPath();g.moveTo(x-r*.5,f+2*s);g.lineTo(x-r*.1,f+2*s);g.moveTo(x+r*.1,f+4*s);g.lineTo(x+r*.45,f+4*s);g.stroke()}
   if(z.live){ink(g,4.5);for(const p of[C.i,C.p]){g.strokeStyle=p;g.lineWidth=p===C.i?5:2.4;g.beginPath();for(let i=0;i<=8;i++){const xx=x-r+i*r/4,yy=f-6*s-((i+(T*14|0))%2)*9*s;g[i?'lineTo':'moveTo'](xx,yy)}g.stroke()}}}}}
/* where it will come down: a dashed ring for what can be caught, a dark spiky mark for what hurts */
function mark(g,S,o){if(o.string===2||o.up&&o.home&&o.vy>0)return;const d=K[o.k],s=V.s,x=X(o.path||o.st==='peek'||o.fan?o.tx:clamp(o.x+(o.vx||0)*Math.max(0,o.y)/Math.max(90,o.v)*.6,o.w*.6,S.L-o.w*.6)),q=o.st==='peek'?.25:clamp(1-o.y/TOP,.25,1),r=(o.w+6)*s*(1.35-q*.35),y=V.fy+1;g.save();g.globalAlpha=o.st==='peek'?.7:.85+q*.15;
 if(d.c===1||d.soft){g.beginPath();g.ellipse(x,y,r,5.500*s,0,0,7);g.strokeStyle=C.p;g.lineWidth=9.5;g.stroke();g.strokeStyle=C.i;g.lineWidth=6.5;g.stroke();g.strokeStyle=d.c===1?C.p:C.s;g.lineWidth=2.8;g.setLineDash(d.c===1?[7,5]:[2,5]);g.lineDashOffset=-T*14;g.beginPath();g.ellipse(x,y,r,5.500*s,0,0,7);g.stroke()}
 else{g.fillStyle=C.i;g.beginPath();const n=o.wt>1?14:10;for(let i=0;i<n*2;i++){const a=i*Math.PI/n,R=i%2?.72:1.06;g[i?'lineTo':'moveTo'](x+Math.cos(a)*r*R,y+Math.sin(a)*6.500*s*R)}g.closePath();g.lineJoin='round';g.strokeStyle=C.p;g.lineWidth=5;g.stroke();g.fill()}
 g.restore()}
function thing(g,S,o){const s=V.s,x=X(o.x),sc=o.sc||1;let a=0,sx=1,sy=1,y=Y(o.y);const air=o.st==='air';
 if(o.st==='peek'){y=V.wy-2+Math.sin(T*9+o.id)*1.5;if(o.t>.35)y+=(o.t-.35)*30*s;y=Math.min(y,V.wy+12*s)}
 if(air){if(o.k==='cat')a=Math.sin(T*7+o.id)*.9*(clamp(o.y/160,0,1));else if(o.k==='umbrella')a=Math.sin((o.a||0))*.25;else if(o.k==='ball'||o.k==='bowling')a=(o.x-o.x0)*.05+T;else if(o.up)a=(o.vx||0)*.004*Math.min(3,(TOP-o.y)/90)+Math.sin(T*8+o.id)*.12;else if(!o.rope)a=Math.sin(T*2.3+o.id*2)*.09*clamp(o.y/130,0,1);const v=clamp(Math.abs(o.vy)/900,0,.08);sy=1+v;sx=1-v}
 else if(o.st==='down'){if(o.sq){sy=1-o.sq*.4;sx=1+o.sq*.16}if((o.k==='clock'&&!o.mute&&(o.a%.55)<.25)||(o.k==='phone'&&o.a>.3&&((o.a+1)%1.3)<.6))a=Math.sin(T*50)*.09;if(o.k==='bowling')a=(o.x-o.x0)*.09;if(o.k==='jack')sy=1+Math.sin(T*6)*.03;if(o.k==='vacuum')a=Math.sin(T*40)*.03;if(o.t<1&&o.k!=='box'&&(o.t*8|0)%2)return}
 if(o.st==='down'&&o.k==='fish'){stamp(g,'fish',x,y+2*s,s*sc,1.45+Math.sin(T*16)*.12);return}
 if(o.rope||o.string){g.strokeStyle=C.i;g.lineWidth=2.4;g.beginPath();g.moveTo(x,y-o.h*s*.9);g.lineTo(X(o.x)+0,V.wy-16);g.stroke()}
 if(o.tree){stamp(g,'tree',x,V.fy,s*Math.min(1,(15-o.t)*3+.2)||s);if(o.held)stamp(g,o.held,x,Y(76),s*.8,.12);return}
 if(o.bal>0){const b=baked('balloons',s*1.1,GEAR);g.drawImage(b.c,x-b.w*s*.55,y-(o.h+b.h-14)*s,b.w*s*1.1,b.h*s*1.1)}
 if(o.nap&&o.k==='cat'){sy=.72;sx=1.12;if(R1()<.012)pop('z',x+10,y-20)}
 stamp(g,o.k,x,y,s*sc,a,(o.k==='cat'&&o.dir<0||o.k==='bowling'&&o.vx<0?-1:1)*sx,sy);
 if(o.st==='down'){if(o.k==='lamp'){g.save();g.globalAlpha=.22;g.fillStyle=C.a;g.beginPath();g.moveTo(x-14*s,y-25*s);g.lineTo(x+14*s,y-25*s);g.lineTo(x+46*s,V.fy);g.lineTo(x-46*s,V.fy);g.fill();g.restore()}
  if(o.k==='fan'||o.k==='vacuum'){ink(g,2);g.globalAlpha=.7;for(let i=0;i<6;i++){const q=((T*1.6+i/6)%1),d=(i%2?1:-1)*(o.k==='fan'?22+q*80:100-q*80)*s,yy=y-(12+i*9)*s;g.beginPath();g.moveTo(x+d,yy);g.lineTo(x+d+(i%2?12:-12)*s,yy);g.stroke()}g.globalAlpha=1}
  if(o.k==='magnet'){ink(g,2);for(let i=0;i<3;i++){const q=(T*1.2+i/3)%1;g.globalAlpha=1-q;g.beginPath();g.arc(x,y-14*s,(14+q*46)*s,3.6,5.8);g.stroke()}g.globalAlpha=1}
  if(K[o.k].push&&!B.h.push&&o.a>.3){for(const d of[-1,1]){const xx=x+d*(o.w+9+Math.sin(T*6)*3)*s,yy=y-9*s;for(const[c,w]of[[C.i,8],[C.p,3.6]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(xx-d*4*s,yy-7*s);g.lineTo(xx+d*3*s,yy);g.lineTo(xx-d*4*s,yy+7*s);g.stroke()}}}
  if(o.k==='cushion'&&o.held){}}}
const crew=[];
function windows(g,S){const u=Math.min(V.s,1.25),col=2*SL*V.s,cw=54*u,ch=54*u,n=S.n/2,peeks=S.o.filter(o=>o.st==='peek');const y=V.wy;
 for(let c=Math.floor(-V.ox/col)-1;c<n+V.ox/col+1;c++){const x=V.ox+(c+.5)*col,inn=c>=0&&c<n;if(x<-cw||x>W+cw)continue;block(g,S.Q.h===6?'a':'i',x-cw/2,y-ch,cw,ch,HOUSE[S.Q.h].id==='museum'?[cw/2,cw/2,0,0]:3);
  const pk=inn&&peeks.find(o=>Math.floor(o.x/(2*SL))===c),m=crew[c+20]||(crew[c+20]={u:0,h:(c*5+S.Q.h*3+60)%6});m.u+=((pk?1:0)-m.u)*.18;
  if(inn){g.save();rr(g,x-cw/2+1,y-ch-12*u,cw-2,ch+12*u,2);g.clip();const idle=hash(c*7+Math.floor(T/3.7+c*.37)*3)>.55;const e=Math.max(m.u,idle&&!S.over?.8:0);m.e=(m.e||0)+(e-(m.e||0))*.1;if(m.e>.03){const px=pk?clamp(X(pk.x)+(pk.x<(c+.5)*2*SL?15:-15)*u,x-15*u,x+15*u):x+Math.sin(c*3)*8*u;g.translate(px,y+(pk?-7:4)*u+(1-m.e)*42*u);g.scale(u,u);mover(g,{head:m.h,look:pk?sgn(X(pk.x)-px)*.8:Math.sin(T*.7+c),push:pk,mood:S.move==='twins'&&pk?3:pk?0:1,coat:['a','b','p'][Math.abs(m.h)%3],blink:hash(Math.floor(T*2.2)+c*9)>.93})}g.restore()}
  /* shutters and sill */
  for(const d of[-1,1])block(g,'b',x+d*(cw/2+1)-(d<0?11*u:0),y-ch,11*u,ch,2,2);block(g,'p',x-cw/2-8*u,y,cw+16*u,7*u,2)}
 if(S.bell>0){ink(g,3);for(let i=0;i<6;i++){const q=(T*1.3+i/6)%1;g.globalAlpha=1-q;g.beginPath();g.arc(X(S.w.x),V.fy-70*V.s,q*W*.5,-2.4,-.7);g.stroke()}g.globalAlpha=1}}
function people(g,S){const s=V.s;S.g.forEach((q,i)=>{const near=S.o.filter(o=>(o.st==='air')&&!K[o.k].soft&&o.y<230&&Math.abs(o.x-q.x)<o.w+34).sort((a,b)=>a.y-b.y)[0];g.save();
  if(q.st==='sit'){g.translate(X(q.x)-6*s,V.fy-(q.hop?Math.sin(q.hop*Math.PI)*70*s:0));g.scale(s,s);if(q.to)g.rotate(Math.sin(T*30)*.08);guest(g,q.who,{t:T,i,cups:q.d,mood:q.t>0?2:near?2:S.dance>0?1:q.d<2?0:S.over==='won'?1:0,up:near,look:near?clamp((near.x-q.x)/20,-1,1):Math.sin(T*.6+i*2)*.7,wet:q.t>0,dance:S.dance>0,sip:!near&&hash(Math.floor(T/2.6)+i*31)>.62,blink:hash(Math.floor(T*2.6)+i*17)>.94});
   if(S.wish&&S.wish.g===q){const b=Math.sin(T*4)*1.5;shape(g,'p','M-8-92L34-92Q38-92 38-88L38-58Q38-54 34-54L12-54L7-48L4-54L-8-54Q-12-54-12-58L-12-88Q-12-92-8-92Z',2.2);g.restore();g.save();stamp(g,S.wish.k,X(q.x)+7*s,V.fy-(59+b)*s,s*.74)}}
  else if(q.st==='fell'){g.translate(X(q.x),V.fy+20*s);g.scale(s,s);g.translate(0,Math.sin(T*3+i));limb(g,[-6,8,-14,0,-13+Math.sin(T*9)*3,-12],4,COAT[q.who]);face(g,{mood:3,look:Math.sin(T+i)*.8,up:1});HEAD[q.who](g)}
  else if(q.t<1){const u=(q.gt=(q.gt||0)+1/60);if(u<2.4){g.translate(X(q.x)+(q.x>S.L/2?1:-1)*u*110*s,V.fy);g.scale((q.x>S.L/2?1:-1)*s,s);const p=u*13;for(const d of[-1,1])limb(g,[d*2,-18,d*2+Math.sin(p+d*1.57)*6,-10,d*2+Math.sin(p+d*1.57)*10,-1],4.500,'i');shape(g,COAT[q.who],'M-9-15Q-10-34-1-35Q9-34 9-15Z');g.translate(0,-43);face(g,{mood:3,look:1});HEAD[q.who](g)}}
  g.restore()})}
/* the waiter is printed on paper of his own, with a light edge, so he is easy to find in a crowd */
let M1=null,M2=null;
function edged(g,x,y,draw){const s=V.s,k=s*DPR,w=Math.ceil(210*k),h=Math.ceil(190*k);if(!M1||M1.width!==w||M1.height!==h){M1=document.createElement('canvas');M2=document.createElement('canvas');M1.width=M2.width=w;M1.height=M2.height=h}
 const a=M1.getContext('2d'),b=M2.getContext('2d');a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,w,h);a.setTransform(k,0,0,k,w/2,h-34*k);draw(a);b.globalCompositeOperation='source-over';b.clearRect(0,0,w,h);b.drawImage(M1,0,0);b.globalCompositeOperation='source-in';b.fillStyle=C.p;b.fillRect(0,0,w,h);
 const X0=x-w/DPR/2,Y0=y-(h-34*k)/DPR,r=Math.max(2.4,2.6*Math.min(s,1.4));for(let i=0;i<8;i++)g.drawImage(M2,X0+Math.cos(i*Math.PI/4)*r,Y0+Math.sin(i*Math.PI/4)*r,w/DPR,h/DPR);g.drawImage(M1,X0,Y0,w/DPR,h/DPR)}
function me(g,S,o={}){const s=V.s,w=S.w,x=X(w.x),y=V.fy-w.y*s;const above=S.o.some(q=>q.st==='air'&&q.y<260&&Math.abs(q.x-w.x)<q.w+24),up=S.par>0||S.roof>0||S.swing>0||S.net>0||S.hose>0||w.cheer>0;
 g.save();if(w.safe>0&&(T*12|0)%2)g.globalAlpha=.55;
 const tool=S.tool,ready=S.cd<=0;
 edged(g,x,y,g=>waiter(g,{v:clamp(w.v/230,-1.2,1.2),run:runP,f:w.f,y:w.y,st:w.st,u:w.t,t:T,mood:w.st!=='ok'?2:above?0:w.cheer>0||S.over==='won'?1:0,look:above,arm:up?'up':S.sweep>0?'wide':'',hat:S.hat,blink:hash(Math.floor(T*2.3))>.93,
  hold:(g,up)=>{if(!tool)return;if(tool==='parasol'&&S.par>0){const q=Math.min(1,(1.15-S.par)*9+.3);stamp1(g,'parasol',0,0,1.75*q,1.45)}else if(tool==='tray'&&S.swing>0)stamp1(g,'tray',0,2,1.5,1.3);else if(tool==='net'&&S.net>0)stamp1(g,'net',0,14,1.9,1.9);else if(tool==='tiles'&&S.roof>0)shape(g,'p','M-30-14L22-14L22-4L-30-4Z');else if(tool==='parasol')stamp1(g,'parasol',2,4,.32,1,.25);else stamp1(g,tool,1,3,.52,.52)}}));g.restore();
 if(S.hose>0){g.strokeStyle=C.i;for(const[c,w1]of[[C.i,13],[C.b,8.5],[C.p,2]]){g.strokeStyle=c;g.lineWidth=w1*s;g.lineCap='round';g.beginPath();g.moveTo(x+4*s,V.fy-58*s);g.quadraticCurveTo(x+Math.sin(T*20)*4,V.fy-100*s,x+Math.sin(T*13)*5,Y(170));g.stroke()}puff('drop',x,Y(170),1,{v:120,c:['b'],l:.5})}
 /* how soon it is ready again */
 if(S.cd>0){const q=1-S.cd/S.cdm,bw=34*s;block(g,'i',x-bw/2,V.fy+17*s,bw,7*s,3.500*s,2);g.fillStyle=C.a;rr(g,x-bw/2+2,V.fy+17*s+2,(bw-4)*q,7*s-4,2*s);g.fill();me.r=0}else{me.r=(me.r||0)+1;if(me.r<22){g.strokeStyle=C.p;g.lineWidth=4;g.globalAlpha=1-me.r/22;g.beginPath();g.arc(x,y-34*s,(20+me.r*1.6)*s,0,7);g.stroke();g.globalAlpha=1}}}
function stamp1(g,k,x,y,sx,sy,a=0){const b=baked(k,V.s*1.5,GEAR);g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);g.drawImage(b.c,-b.w/2,-(b.h-8),b.w,b.h);g.restore()}
/* a drawn hand: how to do it, without a word */
function hand(g,x,y,press,s=1){y=Math.min(y,H-IB-54*s-4);g.save();g.translate(x,y);g.scale(s,s);if(press>0){ink(g,3.5);g.strokeStyle=C.p;g.globalAlpha=1-press;g.lineWidth=7;g.beginPath();g.arc(0,0,12+press*26,0,7);g.stroke();g.strokeStyle=C.i;g.lineWidth=3;g.stroke();g.globalAlpha=1}
 g.rotate(-.25);shape(g,'p','M-6 2Q-6-5 0-5Q6-5 6 2L6 20Q10 16 14 19Q18 16 22 20Q28 18 29 25L29 42Q28 56 14 58L4 58Q-4 57-9 47L-18 32Q-20 26-15 25Q-11 25-6 31Z',3);ink(g,2);g.beginPath();g.moveTo(6,20);g.lineTo(6,33);g.moveTo(14,20);g.lineTo(14,33);g.moveTo(22,21);g.lineTo(22,33);g.stroke();g.restore()}
/* the strip at the top */
let shownTips=0;
function strip(g,S){const y=IT+12,h=40,m=13,r=W-m-44-8,bx=Math.min(W-2*m,900),x0=W>1000?(W-bx)/2:m;g.save();const right=W>1000?x0+bx-52:r;
 block(g,'p',x0,y,right-x0,h,8);const ic=x0+24;stamp1b(g,S.tool,ic,y+h-6,.86);ink(g,2.4);
 /* the van fills up while the evening goes by */
 const tx=right-12;g.font='800 18px '+FONT;g.textBaseline='middle';g.textAlign='right';shownTips+=(S.s.tips-shownTips)*.2;const n=String(Math.round(shownTips));g.fillStyle=C.i;g.fillText(n,tx,y+h/2+1);const tw=Math.max(20,g.measureText(n).width);coin(g,tx-tw-13,y+h/2,8);
 const a=x0+50,b=tx-tw-34,q=clamp(S.t/S.Q.len,0,1);block(g,'s',a,y+h/2-6,b-a,12,6,2.2);if(q>.02){g.fillStyle=C.a;rr(g,a+2,y+h/2-4,Math.max(5,(b-a-4)*q),8,4);g.fill()}
 const vx=a+(b-a)*q;g.save();g.translate(clamp(vx,a+8,b-6),y+h/2+9);g.scale(.62,.62);shape(g,'b','M-20-26L6-26L6-4L-20-4Z');shape(g,'p','M6-20L15-20L20-12L20-4L6-4Z');shape(g,'i','M-12-7a4 4 0 1 0 .1 0M12-7a4 4 0 1 0 .1 0',1);g.restore();
 g.restore()}
function coin(g,x,y,r){g.beginPath();g.arc(x+.8,y+.6,r,0,7);g.fillStyle=C===PAL.night||C===PAL.circus?C.a:C.b;g.fill();g.beginPath();g.arc(x,y,r,0,7);ink(g,2);g.stroke();g.beginPath();g.arc(x,y,r*.5,0,7);g.lineWidth=1.4;g.stroke()}
function stamp1b(g,k,x,y,z){const b=baked(k,1.2,GEAR);g.drawImage(b.c,x-b.w*z/2,y-(b.h-8)*z,b.w*z,b.h*z)}
let banners=[];
function banner(g,dt){const b=banners[0];if(!b)return;b.t+=dt;const L=banners.length>1?1.7:3,q=Math.min(1,b.t*5)*Math.min(1,(L-b.t)*5);if(b.t>L){banners.shift();return}const z=roomy(),w=Math.min(W-34,430),h=b.a?62:56,x=(W-w*z)/2,y=V.wy+24*V.s+(1-q)*-14;g.save();g.globalAlpha=clamp(q,0,1);g.translate(x,y);g.scale(z,z);block(g,'p',0,0,w,h,6);ink(g,1.4);rr(g,4,4,w-8,h-8,4);g.stroke();let tx=16;
 if(b.a){stampAt(g,b.a,36,h/2,.8,1);stampAt(g,b.b,94,h/2,.8,1);g.fillStyle=C.a;g.font='800 20px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('+',65,h/2+1);tx=126}
 g.fillStyle=C.i;g.textBaseline='middle';g.textAlign=b.a?'left':'center';const cx=b.a?tx:w/2,mw=w-tx-14;let fs=16;g.font='800 16px '+FONT;const words=b.txt.split(' ');let l=[''],n=0;for(const q of words){if(g.measureText(l[n]+' '+q).width>mw&&l[n]){l[++n]=q}else l[n]=(l[n]+' '+q).trim()}if(b.sub){g.font='800 18px '+FONT;g.fillText(b.txt,cx,h/2-9,mw);g.font='600 14px '+FONT;g.fillText(b.sub,cx,h/2+12,mw)}else l.slice(0,3).forEach((t,i)=>g.fillText(t,cx,h/2+1+(i-(l.length-1)/2)*18,mw));g.restore()}
function stampAt(g,k,x,y,z,mid){if(k==='guest'){g.save();g.translate(x,y-16);g.scale(1.1,1.1);face(g,{mood:2});HEAD.lady(g);g.restore();return}const h=K[k]?Math.max(K[k].h,K[k].w*1.7):40,f=Math.min(z*1.25,z*46/h);if(mid)y+=(K[k]?K[k].h:30)*f/2;const b=baked(k,1.2);g.drawImage(b.c,x-b.w*f/2,y-(b.h-8)*f,b.w*f,b.h*f)}
function scene(g,S,dt){const id=HOUSE[S.Q.h].id;C=PAL[id];g.setTransform(1,0,0,1,0,0);g.drawImage(back(id),0,0);const sx=shake>0&&!calm.matches?(R1()-.5)*shake*7:0,sy=shake>0&&!calm.matches?(R1()-.5)*shake*7:0;g.setTransform(DPR,0,0,DPR,sx*DPR,sy*DPR);
 windows(g,S);
 for(const o of S.o)if(o.st==='peek'||o.st==='air'){if(o.string===2)continue;const x=X(o.path||o.st==='peek'||o.fan?o.tx:o.x);if(!(o.up&&o.home&&o.vy>0)){g.setLineDash([4,8]);g.lineDashOffset=-T*20;g.beginPath();g.moveTo(X(o.x),Y(Math.max(o.y,0)));g.lineTo(x,V.fy);g.globalAlpha=.6;g.strokeStyle=C.p;g.lineWidth=4.6;g.stroke();g.globalAlpha=.8;g.strokeStyle=C.i;g.lineWidth=2.2;g.stroke();g.setLineDash([]);g.globalAlpha=1}}
 banner(g,dt);ground(g,S);people(g,S);for(const o of S.o)if(o.st==='peek'||o.st==='air')mark(g,S,o);
 for(const o of S.o)if(o.st==='down')thing(g,S,o);if(S.cake)stamp1c(g,'cake',X(S.cake.x),V.fy,V.s*1.5);
 me(g,S);for(const o of S.o)if(o.st!=='down')thing(g,S,o);
 for(const z of S.z)if(z.k==='feather'&&R1()<.35)puff('feather',X(z.x)+(R1()-.5)*2*z.r*V.s,Y(R1()*280),1,{v:14,g:10,l:1.6,r:6,c:['p']});
 drawBits(g,dt);g.setTransform(DPR,0,0,DPR,0,0);frameLine(g);strip(g,S);if(flash>0){g.globalAlpha=flash*.5;g.fillStyle=C.p;g.fillRect(0,0,W,H);g.globalAlpha=1;flash=Math.max(0,flash-dt*4)}shake=Math.max(0,shake-dt*3.4)}
function stamp1c(g,k,x,y,z){const b=baked(k,V.s*1.5,GEAR);g.drawImage(b.c,x-b.w*z/2,y-(b.h-8)*z,b.w*z,b.h*z)}
/* ---------- sound: made here, nothing recorded */
let AC=null,OUT=null,MUS=null,mNext=0,mStep=0;const live=()=>AC&&!B.mute&&AC.state==='running';
function wake(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=B.mute?0:.8;OUT.connect(c);MUS=AC.createGain();MUS.gain.value=.36;MUS.connect(OUT)}if(AC.state==='suspended'&&!hidden)AC.resume()}catch(e){AC=null}}
function tone(f,t=.2,o={}){if(!live())return;const a=AC.currentTime+(o.at||0),n=AC.createOscillator(),g=AC.createGain();n.type=o.w||'triangle';n.frequency.setValueAtTime(f,a);if(o.to)n.frequency.exponentialRampToValueAtTime(o.to,a+t);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(o.v||.2,a+.006);g.gain.exponentialRampToValueAtTime(.0008,a+t);n.connect(g);g.connect(o.out||OUT);n.start(a);n.stop(a+t+.03)}
let NB=null;function noise(t=.2,o={}){if(!live())return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const a=AC.currentTime+(o.at||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NB;n.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||900,a);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,a+t);f.Q.value=o.q||.8;g.gain.setValueAtTime(o.v||.2,a);g.gain.exponentialRampToValueAtTime(.0008,a+t);n.connect(f);f.connect(g);g.connect(OUT);n.start(a,Math.random()*.5);n.stop(a+t+.03)}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24],hz=n=>261.63*Math.pow(2,n/12);
const SND={catch:n=>{const f=hz(12+SCALE[Math.min(n,10)]);tone(f,.28,{v:.22});tone(f*2,.16,{v:.08,at:.03})},boing:()=>{tone(170,.34,{to:520,w:'sine',v:.3});tone(260,.2,{to:700,v:.08,at:.05})},par:()=>{tone(320,.12,{to:190,w:'sine',v:.3});noise(.08,{f:1500,v:.16})},open:()=>{noise(.14,{f:700,to:2600,v:.18});tone(440,.09,{v:.1})},
 thud:w=>{tone(w>1?95:150,.24,{to:45,w:'sine',v:w>1?.5:.24});noise(.12,{f:w>1?300:700,v:.22})},crack:()=>{noise(.16,{f:2200,to:500,v:.26,q:1.4});tone(120,.14,{to:60,v:.2})},hole:()=>{noise(.5,{f:800,to:140,v:.4});tone(80,.5,{to:34,w:'sine',v:.45})},glass:()=>{for(let i=0;i<5;i++)tone(1700+Math.random()*2300,.14,{at:i*.03,v:.07,w:'sine'});noise(.18,{f:5200,v:.13})},
 piano:()=>{for(const n of[-24,-17,-12,-5,-1,2,6])tone(hz(n),1.5,{v:.12,w:'triangle'});noise(.4,{f:300,v:.3})},ring:p=>{for(let i=0;i<(p?6:2);i++)tone(p?(i%2?1180:1420):880,.07+(p?0:.4),{at:i*.05,v:.1,w:p?'square':'sine'})},pop:()=>{tone(300,.3,{to:1300,w:'square',v:.09});noise(.1,{f:1800,v:.2})},bang:()=>{noise(.12,{f:1600,v:.4})},
 creak:()=>tone(210,.22,{to:290,w:'sawtooth',v:.035}),snap:()=>{noise(.05,{f:3000,v:.25});tone(700,.09,{to:200,v:.12})},flat:()=>{tone(300,.4,{to:80,w:'sawtooth',v:.09});tone(500,.1,{v:.1})},spill:()=>{noise(.3,{f:1100,to:420,v:.24});tone(520,.3,{to:260,v:.1})},leave:()=>{tone(330,.2,{v:.12});tone(247,.35,{v:.12,at:.17})},spark:()=>{for(let i=0;i<7;i++)noise(.04,{f:3200,at:i*.06,v:.22,q:3})},
 ice:()=>{for(let i=0;i<6;i++)tone(hz(24+i*3),.24,{at:i*.04,v:.05,w:'sine'})},grow:()=>{for(let i=0;i<7;i++)tone(hz(SCALE[i]),.2,{at:i*.06,v:.1})},meet:()=>{[0,4,7,12,16].forEach((n,i)=>tone(hz(n+5),.36,{at:i*.07,v:.14}))},home:()=>{[7,12,16,19].forEach((n,i)=>tone(hz(n),.24,{at:i*.05,v:.13}))},wish:()=>{[12,16,19,24].forEach((n,i)=>tone(hz(n),.32,{at:i*.08,v:.15,w:'sine'}))},no:()=>tone(150,.1,{v:.12}),tap:()=>{tone(620,.06,{v:.1});noise(.03,{f:2400,v:.07})},
 whistle:()=>{tone(1900,.26,{to:2300,w:'sine',v:.14});tone(2100,.2,{at:.1,w:'sine',v:.08})},bell:()=>{[0,.18,.36].forEach(a=>{tone(1320,.5,{at:a,w:'sine',v:.15});tone(2790,.3,{at:a,w:'sine',v:.05})})},water:()=>noise(.45,{f:900,to:1700,v:.18}),soft:()=>noise(.14,{f:420,v:.18}),win:()=>{[0,4,7,12,7,12,16,19].forEach((n,i)=>tone(hz(n),.34,{at:i*.11,v:.16}))},lose:()=>{[7,4,2,-1,0].forEach((n,i)=>tone(hz(n),.4,{at:i*.17,v:.13}))},buy:()=>{tone(988,.09,{v:.12});tone(1319,.3,{at:.08,v:.14})},star:i=>{tone(hz(12+i*4),.4,{v:.18});tone(hz(24+i*4),.3,{v:.07,at:.04})},cat:()=>tone(620,.3,{to:880,w:'sawtooth',v:.05})};
/* a small street waltz that knows how late it is */
const TUNE=[[0,4,7,9,7,4,5,2,0,-1,0,2,4,7,4,2],[9,7,4,2,4,7,9,12,11,9,7,4,2,4,0,0],[4,5,7,12,11,7,9,5,4,2,4,7,5,2,-1,0]],BASS=[0,-5,-3,-7,0,-5,2,-5];
function music(){if(!live()||!playing())return;const now=AC.currentTime;if(mNext<now-.5)mNext=now+.1;const S=cur,h=S?S.Q.h:0,late=S?S.t/S.Q.len:0,bt=(h===6?.4:h===4?.36:.3)-late*.045,key=[0,-3,2,0,-5,4,-3,0][h];while(mNext<now+.2){const at=mNext-now,b=mStep%3,bar=Math.floor(mStep/3),o={at,out:MUS};if(b===0)tone(hz(BASS[bar%8]-24+key),.34,{...o,v:.36,w:'triangle'});else for(const n of[0,4])tone(hz(BASS[bar%8]-12+n+key),.09,{...o,v:.1});
  if(b!==1||bar%2){const t=TUNE[(h+(bar>>4))%3],n=t[(bar*2+(b?1:0))%16];if((mStep*7+bar)%5)tone(hz(n+key+(S&&S.dance>0?12:0)),bt*1.5,{...o,v:S&&S.dance>0?.24:.15,w:h===3?'square':'triangle'})}mNext+=bt;mStep++}}
/* ---------- state, and what happens on the page */
const KEY='moving-out-upstairs-1',$=i=>document.getElementById(i);let B=blank(),cur=null,curI=0,aim=null,page='',frozen=false,hidden=false,fin=null,endT=0,last=0,raf=0,acc=0,touched=0,result=null,keysDown={},teach=null,idle=0;
try{const s=localStorage.getItem(KEY);if(s)B=mend(JSON.parse(s))}catch(e){B=blank()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}}
const playing=()=>!hidden&&!frozen&&((cur&&!cur.over&&!page)||(fin&&!page));
let seed=(Date.now()^Math.random()*1e9)|0;
function begin(i){fin=null;const again=i>=ROUND.length||i<0;curI=again?-1:i;const q=again?fresh(B.n,B.n*7919+3):ROUND[i];layout();cur=start({round:q,seed:seed=(seed*31+7)|0,wide:V.n,tool:B.tool,habits:B.hab,ease:ease(B),first:i===0&&!B.st[0]});bitsOf=[];pops=[];banners=[];shownTips=0;aim=null;endT=0;acc=0;teach=null;shut();mNext=0;mStep=0;frozen=false;
 if(i!==0||B.st[0]){const h=HOUSE[q.h];banners.push({t:0,txt:q.n,sub:h.n+', '+h.sub.charAt(0).toLowerCase()+h.sub.slice(1)})}}
function heard(S){for(const e of S.ev){const x=e.x!=null?X(e.x):0,y=e.y!=null?Y(e.y):V.fy,s=V.s;switch(e.e){
 case'tip':pop('+'+e.n,x,Math.min(y,V.fy-70*s)-(e.why==='meet'?26:0),e.n>9,e.why==='wish'||e.why==='meet'?'a':'');break;
 case'caught':SND.catch(S.streak);puff('star',x,Y(Math.max(e.y,30)),Math.min(4+S.streak,12),{v:130,c:['a','p','b'],up:1});S.w.cheer=.5;if(S.streak>=5&&S.streak%5===0){banners.push({t:1,txt:S.streak+' in a row'});puff('star',x,V.fy-60*s,18,{v:240,c:['a','p','b'],up:1})}break;
 case'broke':SND.glass();puff('shard',x,V.fy-6,9,{v:170,up:1,c:['p','a','s']});break;
 case'boing':e.par?SND.par():SND.boing();puff('dust',x,y,4,{v:70,g:0,l:.4,r:4});break;
 case'thud':if(K[e.k].soft)SND.soft();else SND.thud(e.wt);if(e.k==='piano')SND.piano();puff('dust',x,V.fy,e.wt>1?12:5,{v:e.wt>1?150:80,w:K[e.k].w*2*s,g:-30,up:1,l:.6,r:e.wt>1?8:5,c:['p','s']});if(e.wt>1)shake=Math.max(shake,e.wt>2?1.1:.6);break;
 case'crack':SND.crack();puff('shard',X((e.i+.5)*SL),V.fy+4,4,{v:90,up:1});break;case'hole':SND.hole();puff('shard',X((e.i+.5)*SL),V.fy+4,10,{v:190,up:1,c:['p','d'],r:7});break;
 case'mend':SND.soft();puff('star',X((e.i+.5)*SL),V.fy,5,{v:90,up:1,c:['p','b']});break;
 case'spill':SND.spill();puff('drop',x+10*s,V.fy-30*s,12,{v:150,up:1,c:['i','b']});pop('!',x,V.fy-78*s,1,'a');shake=Math.max(shake,.5);break;case'leave':SND.leave();break;case'phew':SND.par();pop('phew',x,V.fy-80*s);break;
 case'flat':SND.flat();puff('star',x,V.fy-20*s,6,{v:120,up:1,c:['a','p']});shake=Math.max(shake,.5);break;case'splash':SND.water();puff('drop',x,V.fy,16,{v:190,up:1,c:['a']});break;
 case'meet':{SND.meet();const p=e.id.split('+');if(!B.book.includes(e.id))banners.push({t:0,a:p[0],b:p[1],txt:PAIR[e.id]});puff('star',x,Y(Math.max(20,Math.min(e.y||0,200))),16,{v:210,up:1,c:['a','b','p'],r:6});break}
 case'home':SND.home();puff('star',x,V.wy,10,{v:140,c:['a','p']});break;case'ring':SND.ring(e.phone);puff('note',x,V.fy-50*s,2,{v:80,g:-50,up:1,c:['i']});for(const o of S.o)if(o.st==='down'&&o.k==='parrot')setTimeoutLater(()=>SND.ring(e.phone),260);break;
 case'pop':SND.pop();puff('star',x,V.fy-20*s,14,{v:260,up:1,c:['a','b','p']});break;case'bang':SND.bang();puff('shard',x,y,10,{v:220,c:['a','p']});break;case'rip':case'feathers':SND.soft();if(e.e==='feathers')puff('feather',x,V.fy-20*s,26,{v:190,g:20,up:1,l:2.4,r:7,c:['p']});break;
 case'crash':SND.thud(1);puff('shard',x,V.fy,9,{v:170,up:1,c:['b','a','p']});break;case'pages':puff('feather',x,y,6,{v:130,g:20,l:1.8,r:7,c:['p','s']});break;case'undone':SND.snap();puff('dust',x,y,4,{v:60,g:0});break;
 case'answer':SND.catch(3);pop('Café Downstairs, hello?',x,V.fy-90*s);break;case'spark':SND.spark();puff('bolt',x,V.fy-8*s,14,{v:180,up:1,c:['a','p'],r:8,g:100});flash=calm.matches?0:.4;break;case'ice':SND.ice();puff('star',x,V.fy,12,{v:130,up:1,c:['s','p'],r:4});break;
 case'grow':SND.grow();puff('dust',x,V.fy-30*s,10,{v:120,g:-20,c:['b']});break;case'music':case'light':SND.star(1);break;case'creak':SND.creak();break;case'snap':SND.snap();puff('dust',x,y,3,{v:50,g:0});break;case'yank':SND.creak();pop('Mine!',x,y-10,1,'b');break;
 case'wants':SND.star(0);break;case'wish':SND.wish();puff('star',x,V.fy-60*s,14,{v:170,up:1,c:['a','p']});break;case'refill':SND.water();puff('star',x,V.fy-30*s,8,{v:110,up:1,c:['p','b']});pop('More coffee',x,V.fy-84*s);break;
 case'pat':if(e.k==='cat')SND.cat();else SND.catch(1);break;case'kick':B.h.push=1;SND.boing();break;case'no':SND.no();break;case'fade':case'swim':puff('dust',x,V.fy-10*s,4,{v:50,g:-20});break;case'door':SND.creak();break;case'unroll':SND.soft();break;case'splat':SND.soft();puff('dust',x,V.fy-14*s,12,{v:170,up:1,c:['p','a']});break;
 case'use':({parasol:SND.open,tray:SND.open,whistle:SND.whistle,bell:SND.bell,pump:SND.water}[e.k]||SND.open)();if(e.k==='broom'||e.k==='butter')puff('dust',x,V.fy-10*s,8,{v:180,g:0,l:.5});break;
 case'new':{const k=e.k;if(!B.seen.includes(k)){B.seen.push(k);if(curI>0)banners.push({t:0,txt:K[k].n,sub:K[k].say})}break}
 case'over':endT=0;if(e.won)SND.win();else SND.lose();if(e.won)for(const g of S.g)if(g.st==='sit')puff('star',X(g.x),V.fy-50*s,8,{v:200,up:1,c:['a','b','p']});break}}
 S.ev.length=0}
/* sounds that come a little later are counted by the game's own clock, so nothing is left running */
let later=[];const setTimeoutLater=(f,ms)=>later.push({f,t:ms/1000});

/* ---- pages between evenings */
function icon(k,set,px,dark){const c=document.createElement('canvas'),q=2,A=(set||ART)[k];c.width=c.height=px*q;c.style.width=c.style.height=px+'px';c.setAttribute('aria-hidden','true');const g=c.getContext('2d'),h=set?40:Math.max((K[k]||{h:40}).h,(K[k]||{w:20}).w*1.8)+8,z=px*q*.86/Math.max(h,40);g.translate(px*q/2,set||!K[k]?px*q*.92:px*q/2+K[k].h*z/2);g.scale(z,z);if(k==='guest'){g.translate(0,-15);g.scale(1.2,1.2);face(g,{mood:2});HEAD.lady(g)}else if(A)print(g,A,{halo:C.p});if(dark){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=C.i;g.globalAlpha=.85;g.fillRect(0,0,c.width,c.height)}return c}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},put=(p,...a)=>{for(const x of a)if(x)p.append(x);return p};
const btn=(txt,f,c='',lab)=>{const b=el('button',c,txt);b.type='button';if(lab)b.setAttribute('aria-label',lab);b.addEventListener('click',()=>{wake();SND.tap();f()});return b};
function shut(){page='';$('page').hidden=true;$('page').textContent=''}
function open(name,build){page=name;C=PAL[cur?HOUSE[cur.Q.h].id:fin?'last':'plum'];const P=$('page');P.textContent='';P.hidden=false;for(const k of'wdpiabs')P.style.setProperty('--'+k,C[k]);P.style.setProperty('--on',C===PAL.circus||C===PAL.night?C.i:'#fff');const c=el('section','card '+name+(short()?' short':''));build(c);P.append(c);fitCard()}
const short=()=>H-IT-Math.max(IB+50,54)-58<500;
function fitCard(){const P=$('page'),c=P.firstChild;if(!c)return;P.style.top=IT+(short()?8:cur||fin?58:10)+'px';P.style.bottom=Math.max(IB+50,54)+'px';c.style.transform='';const r=P.clientHeight,h=c.offsetHeight,z=Math.min(roomy(),r/h);if(z!==1)c.style.transform='scale('+z.toFixed(3)+')'}
const starRow=(on,txt,i,tip)=>{const r=el('div','row'+(on?' on':'')),s=document.createElementNS($('snd').firstElementChild.namespaceURI,'svg');s.setAttribute('viewBox','0 0 24 24');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',on?'M4 7H18L16.500 20Q11 22 5.500 20ZM18 9Q23 9 21 14Q19.500 16 17 15.500M8 4Q6.500 2.500 8 1M13 4Q11.500 2.500 13 1':'M3 14L16 9L19 16L8 22Q3 20 3 14ZM16 9Q19 5 22 9Q23 12 19 14');s.append(p);r.style.animationDelay=.15+i*.22+'s';return put(r,s,el('span','',txt),el('i','',tip?'+5':''))};
const affordable=()=>TID.some(k=>!B.tools.includes(k)&&TOOL[k].at<=B.r&&TOOL[k].cost<=B.tips)||HID.some(k=>!B.habits.includes(k)&&HABIT[k].at<=B.r&&HABIT[k].cost<=B.tips);
const total=()=>Object.values(B.st).reduce((a,b)=>a+bits(b),0);
function nav(back){const n=el('nav');const a=btn('Cupboard',()=>shelf(back));if(affordable())a.className='dot';put(n,a,btn('Book',()=>book(back)),btn('Evenings',()=>evenings(back)));return n}
const goOn=()=>{if(curI>=0&&result&&!result.won)begin(curI);else if(curI<0||B.r>=ROUND.length)begin(99);else begin(result&&!result.won?curI:Math.min(B.r,ROUND.length-1))};
function ended(){const S=cur,o=result;open('end',c=>{put(c,el('h2','',o.won?(!S.s.drop&&S.g.every(g=>g.st==='sit'&&g.d===2)?'Not a drop spilled':'They finished their coffee'):'Everybody went home early'),el('p','sub',o.won?S.Q.n+'. '+HOUSE[S.Q.h].n+'.':'Upstairs, they are being a little more careful now.'));
 if(o.won){const st=o.stars;put(c,put(el('div','rows'),starRow(1,'The evening is over',0,o.fresh&1),starRow(st&2,'Nobody left early',1,o.fresh&2),starRow(st&4,S.dare.say,2,o.fresh&4)))}
 const t=el('div','tips');put(t,el('b','','+'+o.tips),el('span','','in tips'),el('em','',B.tips+' in the jar'));c.append(t);if(o.won){const a=[cur.s.tips+' while serving'];if(o.bonus)a.push(o.bonus+' for coffee left');if(o.first)a.push('10 for the evening');if(o.add)a.push(o.add*5+' for cups');c.append(el('p','next',a.join(', ')))}
 if(o.meets.length){const m=el('div','found');for(const id of o.meets.slice(0,5)){const p=id.split('+');put(m,put(el('span'),icon(p[0],0,34),icon(p[1],0,34)))}put(c,el('p','next','New in the book'),m)}
 const nxt=B.r<ROUND.length?ROUND[B.r]:null,mv=nxt&&(B.r===0||ROUND[B.r-1].h!==nxt.h)&&o.won&&curI>=0;if(mv)c.append(el('p','next','Next: '+HOUSE[nxt.h].n+'. '+HOUSE[nxt.h].say));
 put(c,btn(o.won?(curI<0||!nxt?'Another evening':'Next evening'):'Try again',goOn,'main'),nav(ended))})}
function pages(c,items,per,draw,at,key,turned){const n=Math.max(1,Math.ceil(items.length/per));let p=clamp(at||0,0,n-1);const box=el('div','grid '+key),bar=el('div','bar'),lab=el('span','',''),L=btn('‹',()=>go(-1),'arrow','Back'),Rr=btn('›',()=>go(1),'arrow','Forward');put(bar,L,lab,Rr);const go=d=>{const p0=p;p=clamp(p+d,0,n-1);if(turned&&p!==p0)turned(items[p*per]);show()},show=()=>{box.textContent='';for(let i=0;i<per;i++){const q=items[p*per+i];box.append(q!=null?draw(q):el('div','gap'))}lab.textContent=(p+1)+' / '+n;L.disabled=p===0;Rr.disabled=p===n-1;pages.at=p};
 let x0=null,y0=0;box.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});box.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>46&&Math.abs(e.clientX-x0)>Math.abs(e.clientY-y0)*1.4)go(e.clientX<x0?1:-1);x0=null});box.addEventListener('pointercancel',()=>x0=null);put(c,box);if(n>1)c.append(bar);show();return{show,get p(){return p}}}
function shelf(back,tab=0,sel){open('shelf',c=>{const T0=tab?HABIT:TOOL,ids=tab?HID:TID,own=tab?B.habits:B.tools;put(c,el('h2','',tab?'Small habits':'To carry'),el('p','sub',B.tips+' in the tip jar'+(tab?'. Two at a time.':'. One at a time.')));
 const tabs=put(el('div','tabs'),btn('To carry',()=>shelf(back,0),tab?'':'on'),btn('Habits',()=>shelf(back,1),tab?'on':''));c.append(tabs);
 const info=el('div','info'),used=k=>tab?B.hab.includes(k):B.tool===k;let cs=sel||(tab?ids.find(k=>!own.includes(k)&&T0[k].at<=B.r)||ids[0]:B.tool);let G;
 const tell=()=>{info.textContent='';const k=cs,t=T0[k],has=own.includes(k),shutd=!has&&t.at>B.r;put(info,put(el('div'),el('b','',shutd?'Not yet':t.n),el('p','',shutd?'After '+t.at+' evenings. '+B.r+' so far.':t.say)));
  if(!shutd)info.append(has?btn(used(k)?(tab?'Leave off':'Carried'):(tab?'Take on':'Carry'),()=>{if(tab){if(used(k))B.hab=B.hab.filter(h=>h!==k);else{B.hab.push(k);if(B.hab.length>2)B.hab.shift()}}else B.tool=k;save();shelf(back,tab,k)},used(k)&&!tab?'done':'main'):(()=>{const b=btn(String(t.cost),()=>{if(B.tips<t.cost)return SND.no();B.tips-=t.cost;own.push(k);if(tab){if(B.hab.length<2)B.hab.push(k)}else B.tool=k;save();SND.buy();shelf(back,tab,k)},'main buy');b.setAttribute('aria-label','Buy for '+t.cost);b.disabled=B.tips<t.cost;return b})())};
 const at=Math.floor(ids.indexOf(cs)/(short()?3:6));G=pages(c,ids,short()?3:6,k=>{const t=T0[k],has=own.includes(k),shutd=!has&&t.at>B.r;const b=btn('',()=>{cs=k;tell();G.show()},'tile'+(k===cs?' sel':'')+(used(k)?' used':'')+(has?'':' not'),shutd?'Not yet':t.n);put(b,icon(k,tab?SIGN:GEAR,50,shutd),el('span','',shutd?'?':has?(used(k)?'✓ '+t.n:t.n):t.n));if(!has&&!shutd)b.append(el('i','',String(t.cost)));return b},at,'g6',k=>{cs=k;tell()});c.append(info);tell();c.append(btn('Back',back,'main'))})}
function book(back,tab=0){open('book',c=>{put(c,el('h2','',tab?'Things that fell':'Meetings'),el('p','sub',tab?B.seen.length+' of '+(KID.length)+' seen':B.book.length+' of '+PID.length+' seen'),put(el('div','tabs'),btn('Meetings',()=>book(back,0),tab?'':'on'),btn('Things',()=>book(back,1),tab?'on':'')));
 if(tab)pages(c,KID,short()?3:5,k=>{const s=B.seen.includes(k),r=el('div','line');put(r,icon(k,0,46,!s),put(el('div'),el('b','',s?K[k].n:'Not seen yet'),el('p','',s?K[k].say:'')));return r},0,'g5');
 else pages(c,PID.slice().sort((a,b)=>B.book.includes(b)-B.book.includes(a)),short()?3:5,id=>{const p=id.split('+'),s=B.book.includes(id),r=el('div','line');put(r,icon(p[0],0,42,!s),icon(p[1],0,42,!s),el('p','',s?PAIR[id]:'Not seen yet'));return r},0,'g5');c.append(btn('Back',back,'main'))})}
function evenings(back){open('list',c=>{const hs=HOUSE.map((h,i)=>i),at=ROUND[Math.min(B.r,ROUND.length-1)].h;put(c,el('h2','','Evenings'),el('p','sub',total()+' of '+ROUND.length*3+' cups. '+(B.fin?B.n+' evenings since.':Math.min(B.r,35)+' of 35 over.')));
 pages(c,hs,1,h=>{const box=el('div','house'+(HOUSE[h].id==='night'?' dark':'')),open1=ROUND.findIndex(r=>r.h===h)<=B.r;box.style.setProperty('--hw',PAL[HOUSE[h].id].w);put(box,el('h3','',open1?HOUSE[h].n:'Somebody else'),el('p','sub',open1?HOUSE[h].sub:'Still packing'));ROUND.forEach((r,i)=>{if(r.h!==h)return;const ok=i<=B.r,s=B.st[i]||0,b=btn('',()=>begin(i),'eve');put(b,el('b','',ok?r.n:'· · ·'),el('span','',ok?[1,2,4].map(q=>s&q?'●':'○').join(' '):''));b.disabled=!ok;if(ok)b.setAttribute('aria-label',r.n+', '+bits(s)+' of 3 cups. '+dare(r.d).say);box.append(b)});return box},at,'g1');if(B.fin)c.append(btn('An evening nobody has seen',()=>begin(99),'main'));c.append(btn('Back',back,B.fin?'':'main'))})}

/* ---- the last box */
function theEnd(){layout();cur=null;const S=start({round:ROUND[34],seed:5,wide:V.n,tool:B.tool,habits:[]});S.q=[];S.o=[];S.wt=1e9;S.t=S.Q.len;fin={S,t:0,ph:0,gx:0,door:0,girl:0,row:0,fam:[]};bitsOf=[];pops=[];banners=[];shut();aim=null;B.fin=Math.max(B.fin,1);save();frozen=false;S.w.x=S.L*.75;const c=S.L/2;fin.door=c;fin.meet=clamp(c-130,40,S.L-40);S.g=[];S.over='won';S.tool=''}
function endStep(dt){const f=fin,S=f.S,W1=S.w;f.t+=dt;S.next=9;const keep=S.t;S.t=1;const r=S.over;S.over='';if(f.ph===2)steer(S);step(S,aim);S.o=[];S.over=r;S.t=keep;S.ev.length=0;runP+=Math.abs(W1.v)*dt*.075;
 if(f.ph===0&&f.t>3.4){f.ph=1;f.t=0}else if(f.ph===1&&f.t>6.6){f.ph=2;f.t=0;f.girl=f.door;SND.star(1)}else if(f.ph===2){f.girl+=clamp(f.meet-f.girl,-70*dt,70*dt);if(Math.abs(f.girl-f.meet)<2&&Math.abs(W1.x-f.meet)<40){f.ph=3;f.t=0;W1.cheer=9;SND.wish();puff('star',X(f.meet),V.fy-70*V.s,18,{v:190,up:1,c:['a','p','b']});aim=null}}
 if(f.ph>2&&f.ph<5)f.girl+=clamp(f.meet-36-f.girl,-40*dt,40*dt);if(f.ph===3&&f.t>2.2&&!page){f.ph=4;if(!B.seen.includes('box'))B.seen.push('box');save();open('fin',c=>{put(c,(()=>{const q=el('div','pic');q.append(icon('box',0,74));return q})(),el('h2','','The last box'),el('p','','It was very light. In it was one cup, with your name on the bottom. They borrowed it nine years ago, the day they moved in.'),btn('Coffee for everybody',()=>{shut();f.ph=5;f.t=0;f.fam=[0,1,2,3,4].map(i=>({x:f.door,to:[f.meet+40,f.meet+84,f.meet+150,f.meet+196,f.meet+240][i]*1,h:i,d:i*.5}));SND.win()},'main'))})}
 else if(f.ph===5){f.girl+=clamp(f.meet-36-f.girl,-40*dt,40*dt);for(const p of f.fam)if(f.t>p.d)p.x+=clamp(p.to-p.x,-95*dt,95*dt);if(f.t>6.5&&!page){f.ph=6;B.fin=2;save();open('fin',c=>{put(c,el('h2','','The ninth floor is empty'),el('p','','Thirty-five evenings, '+total()+' cups, '+B.book.length+' meetings, and one very patient waiter.'),el('p','','There is already a sign in the window. Somebody is moving in. Then, sooner or later, out.'),btn('Another evening',()=>begin(99),'main'),nav(()=>{f.ph=5;f.t=6.4;shut()}))})}}}
function endDraw(g,dt){const f=fin,S=f.S;C=PAL.last;g.setTransform(1,0,0,1,0,0);g.drawImage(back('last'),0,0);g.setTransform(DPR,0,0,DPR,0,0);const s=V.s,u=Math.min(s,1.25),cx=Math.floor(S.n/4)*2*SL+SL,wx=X(cx),cw=54*u,ch=54*u;
 const pane=(y,lit)=>{block(g,lit?'a':'i',wx-cw/2,y-ch,cw,ch,3)},girl=(x,y,z,box)=>{g.save();g.translate(x,y);g.scale(z,z);const v=f.ph===2&&Math.abs(f.girl-f.meet)>2?1:0;for(const d of[-1,1])limb(g,[d*3,-12,d*3,-6,d*3+Math.sin(T*11+d*1.57)*6*v,-1],4,'p');shape(g,'b','M-9-8L-6-27Q0-31 6-27L9-8Z');g.save();g.translate(0,-36);face(g,{mood:1,look:.4,blink:hash(Math.floor(T*2))>.92});HEADS[2](g);g.restore();if(box){limb(g,[-6,-24,-10,-16,-6,-14],3.500,'b');limb(g,[6,-24,10,-16,6,-14],3.500,'b');g.translate(0,-6);g.scale(.8,.8);print(g,ART.box,{halo:C.p})}g.restore()};
 windows(g,S);pane(V.wy,f.ph===0);if(f.ph===0){g.save();rr(g,wx-cw/2,V.wy-ch-20,cw,ch+20,2);g.clip();g.translate(wx,V.wy+4);g.scale(u,u);mover(g,{head:2,mood:f.t>1.8?1:0,look:Math.sin(f.t*2.4)*.9*(f.t>1&&f.t<2.6?1:0),coat:'b'});g.restore();stamp(g,'box',wx+4,V.wy-(f.t>2.4?(f.t-2.4)*9:0),u*.95)}block(g,'p',wx-cw/2-8*u,V.wy,cw+16*u,7*u,2);
 if(f.ph===1){const y0=V.wy,y1=V.fy-60*s,q=f.t/6.6,y=lerp(y0,y1,q),k=Math.floor(q*8);for(let i=0;i<9;i++){const yy=lerp(y0,y1,i/8);if(i<=k&&i>0){block(g,'a',wx-15*u,yy-24*u,30*u,24*u,12*u)}if(i===k){g.save();rr(g,wx-15*u,yy-26*u,30*u,26*u,12*u);g.clip();g.translate(wx+Math.sin(q*50)*7*u,yy-9*u);g.scale(.85*u,.85*u);face(g,{mood:1,look:i%2?1:-1});HEADS[2](g);g.restore()}}if((f.step|0)!==k){f.step=k;SND.tap();}}
 ground(g,S);people(g,S);
 if(f.ph>=2){const x=X(f.girl);girl(x,V.fy,s,f.ph===2);if(f.ph===2&&Math.abs(f.girl-f.meet)<3){const b=Math.sin(T*5)*3;ink(g,3);g.fillStyle=C.a;g.beginPath();g.moveTo(x-9*s,V.fy-(64+b)*s);g.lineTo(x+9*s,V.fy-(64+b)*s);g.lineTo(x,V.fy-(52+b)*s);g.closePath();g.fill();g.stroke();if(f.t>4&&aim==null)hand(g,lerp(X(S.w.x),x,clamp((T*.5%1)*1.3,0,1)),V.fy-14*s,0,.8)}}
 for(const p of f.fam)if(f.t>p.d||f.ph>5){const v=Math.abs(p.to-p.x)>1?1:0;g.save();g.translate(X(p.x),V.fy);g.scale(s,s);for(const d of[-1,1])limb(g,[d*3,-18,d*3,-9,d*3+Math.sin(T*11+p.h+d*1.57)*8*v,-1],4.500,'i');shape(g,['a','b','p','b','a'][p.h],'M-10-15Q-11-36 0-37Q11-36 10-15Z');g.save();g.translate(0,-45);face(g,{mood:1,look:Math.sin(T+p.h)*.6});HEADS[[0,1,3,4,5][p.h]](g);g.restore();if(!v){limb(g,[6,-31,14,-26,13,-34],4,['a','b','p','b','a'][p.h]);shape(g,'p','M8-42L18-42Q18-34 15-34L11-34Q8-34 8-42Z',1.8)}g.restore()}
 me(g,S);if(f.ph>=3){const W1=S.w;g.save();g.translate(X(W1.x)+4*W1.f*s,V.fy-66*s);g.scale(s*1.2,s*1.2);shape(g,'p','M-7-10L7-10Q7 0 3 0L-3 0Q-7 0-7-10Z',2);shape(g,'a','M-7-7L7-7L6.300-4L-6.300-4Z',.8);g.restore()}
 drawBits(g,dt);frameLine(g)}

/* ---- touch. A tap uses what is carried. A slide sideways, or a finger that stays, calls the waiter over. Up and down is never ours. */
let P=null;function down(e){if(e.button>0)return;wake();touched=1;idle=0;if(page)return;if(P)return;P={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),mv:0,old:aim,w:cur?cur.w.x:0,ice:frozen};try{cv.setPointerCapture(e.pointerId)}catch(q){}}
function move(e){if(!P||e.pointerId!==P.id)return;P.x=e.clientX;P.y=e.clientY;const dx=Math.abs(P.x-P.x0),dy=Math.abs(P.y-P.y0);if(!P.mv&&performance.now()-P.t<250&&dy>8&&dy>dx){aim=P.old;P=null;return}if(dx>6)P.mv=1;if(P.mv){frozen=false;aim=unX(P.x);B.h.slide=1}}
function up(e){if(!P||e.pointerId!==P.id)return;const p=P;P=null;frozen=false;if(!p.mv&&performance.now()-p.t<260){if(p.ice)return;if(cur&&!cur.over&&!page){if(use(cur)){B.h.tap=1;teach=null}else if(cur.cd>0)SND.no()}else if(cur&&cur.over&&endT>.8)endT=9}}
function cancel(e){if(P&&e.pointerId===P.id){P=null;aim=null}}
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key;if(e.ctrlKey||e.metaKey||e.altKey)return;if(k==='m'||k==='M'){if(!e.repeat)setMute(!B.mute);return}if(page){if(k==='Escape'){const b=[...$('page').querySelectorAll('button')].find(b=>b.textContent==='Back');if(page!=='end'&&page!=='fin'&&b)b.click()}else if((k==='Enter'||k===' ')&&!(document.activeElement&&document.activeElement.tagName==='BUTTON')){const b=$('page').querySelector('button.main');if(b&&!e.repeat){e.preventDefault();b.click()}}return}
 const d=k==='ArrowLeft'||k==='a'||k==='A'?-1:k==='ArrowRight'||k==='d'||k==='D'?1:0;if(d){wake();frozen=false;touched=1;idle=0;keysDown[d]=1;B.h.slide=1;e.preventDefault()}else if((k===' '||k==='ArrowUp'||k==='Enter')&&!e.repeat){wake();frozen=false;touched=1;e.preventDefault();if(cur&&!cur.over){if(use(cur)){B.h.tap=1;teach=null}else SND.no()}}});
addEventListener('keyup',e=>{const k=e.key,d=k==='ArrowLeft'||k==='a'||k==='A'?-1:k==='ArrowRight'||k==='d'||k==='D'?1:0;if(d){delete keysDown[d];if(!keysDown[1]&&!keysDown[-1])aim=null}});
function drawSnd(){const b=$('snd');b.setAttribute('aria-pressed',String(!B.mute));b.setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');b.className=B.mute?'off':''}
function setMute(m){B.mute=!!m;if(OUT)OUT.gain.value=B.mute?0:.8;drawSnd();save()}
$('snd').addEventListener('click',()=>{wake();setMute(!B.mute);SND.tap()});
function place1(){const b=$('snd');b.style.top=IT+10+'px';b.style.right=(W>1000?(W-Math.min(W-26,900))/2:13)+'px'}

/* ---- the first moments, and hands that show how */
function showHow(g,S,dt){if(!S||S.over||page)return;idle+=dt;const f=V.fy;
 if(!B.h.slide&&curI===0){const o=S.o.find(o=>o.k==='vase'&&(o.st==='air'||o.st==='peek'));if(o&&idle>.4){const q=(T*.62)%1,a=X(S.w.x),b=X(o.tx);hand(g,lerp(a,b,clamp(q*1.5-.15,0,1)),f+22*V.s,q<.12?q*8:0,.86)}}
 if(teach)hand(g,X(S.w.x)+4,f+24*V.s,(T*1.5)%1,.86)}
function wait(S){/* 1 is full speed */if(!B.h.slide&&curI===0&&!B.st[0]){const o=S.o.find(o=>o.k==='vase');if(o&&o.st==='air'&&o.y<330&&!P)return 0;if(P&&!P.mv&&o)return .4}
 if(!B.h.tap&&curI<=2&&S.cd<=0&&S.w.st==='ok'){const o=S.o.find(o=>o.st==='air'&&!o.up&&!catchable(o.k)&&!K[o.k].soft&&Math.abs(o.x-S.w.x)<o.w+20&&o.y<135&&o.y>62);if(o){teach=o;return .06}}teach=null;return 1}
const steer=S=>{if(keysDown[1]||keysDown[-1])aim=S.w.x+((keysDown[1]||0)-(keysDown[-1]||0))*70;else if(P&&(P.mv||performance.now()-P.t>150)){aim=unX(P.x);if(!P.mv&&Math.abs(aim-P.w)>30&&Math.abs(aim-S.w.x)<8)B.h.slide=1}};
function pace(dt){const S=cur;if(!S)return;let r=wait(S);if(S.over){endT+=dt;r=.9;if(!page&&(S.over==='won'?endT>1.9:endT>1.5)){result=settle(B,S,curI);save();if(result.won&&curI===ROUND.length-1&&B.fin<2){theEnd();return}ended();SND.star(2)}}
 acc+=dt*r;let n=0;while(acc>=DT&&n++<6){acc-=DT;steer(S);
  if(!S.over){const px=S.w.x;step(S,aim);if(aim!=null&&!P&&!keysDown[1]&&!keysDown[-1]&&Math.abs(aim-S.w.x)<4)aim=null;if(!B.h.push&&S.o.some(o=>o.st==='down'&&K[o.k].push&&Math.abs(o.vx||0)>50)){B.h.push=1}}else{S.w.v*=.85;for(const o of S.o)if(o.st==='air'){o.y+=o.vy*DT;if(o.y<0)o.st='gone'}}
  runP+=Math.abs(S.w.v)*DT*.075;if(S.w.cheer>0)S.w.cheer-=DT;if(S.ev.length)heard(S)}if(n>=6)acc=0}
function tick(dt){T+=dt;later=later.filter(l=>{l.t-=dt;if(l.t<=0){l.f();return false}return true});if(frozen&&P&&performance.now()-P.t>250)frozen=false;if(fin){if(!frozen)endStep(dt);endDraw(g0,dt);return}if(!cur)return;if(!frozen&&!(page&&page!==''))pace(dt);if(fin||!cur)return;scene(g0,cur,frozen?0:dt);g0.setTransform(DPR,0,0,DPR,0,0);showHow(g0,cur,dt);if(frozen)hand(g0,X(cur.w.x),V.fy+22*V.s,(T*.8)%1,.86);music()}
function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);const gap=now-last;last=now;if(!(page&&(frame.n=(frame.n|0)+1)%2))tick(page?dt*2:dt);
 if(gap>26&&gap<200)slow++;else if(slow>0)slow-=.5;if(slow>90&&qual>.6&&!(document.documentElement.dataset.feed!==undefined&&window.Page&&window.Page.resting)){qual*=.8;slow=0;const n=V.n;layout(n);place1()}}
function pause(){save();hidden=true;cancelAnimationFrame(raf);raf=0;P=null;aim=null;keysDown={};if(AC&&AC.state==='running')AC.suspend()}
function resume(){hidden=false;if((cur&&!cur.over||fin)&&!page&&touched)frozen=true;last=performance.now();acc=0;mNext=0;if(!raf)raf=requestAnimationFrame(frame);if(AC&&AC.state==='suspended')AC.resume()}
function told(){const h=cur?HOUSE[cur.Q.h].n:HOUSE[7].n;return'The waiter of the café downstairs. '+(B.fin?'All 35 evenings are over; now playing new ones.':'Evening '+Math.min(B.r+1,35)+' of 35, '+h+' moving out.')+' '+total()+' cups, '+B.book.length+' of '+PID.length+' meetings seen.'}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
addEventListener('resize',()=>{const S=fin?fin.S:cur;layout(S?S.n:0);const n=slabsFor();if(S&&Math.abs(n-S.n)>1){const dx=Math.floor((n-S.n)/2)*SL;refit(S,n);aim=null;bitsOf=[];pops=[];if(fin){for(const k of['door','meet','girl','gx'])fin[k]+=dx;for(const p of fin.fam){p.x+=dx;p.to+=dx}}layout(n)}place1();if(page)fitCard()});
layout();place1();drawSnd();if(B.fin===1)theEnd();else begin(B.r<ROUND.length?B.r:99);last=performance.now();raf=requestAnimationFrame(frame);

/* own.js */
// They Are Moving Out Upstairs: what the feed needs to know (see shared/page.js).
let kept=null;
const SHOWN=[[4,'parasol'],[12,'tray'],[4,'tray'],[24,'tray'],[28,'tray'],[7,'tray'],[33,'tray']];
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // sideways slides, taps and holds only: a flick up or down anywhere changes games at any moment
 rest:()=>page?48:0,
 back:()=>resume(), // it stands still until the next touch
 tell:told,
 // it catches what breaks, sends heavy things away from the guests, and pushes the mattress to where the piano will land
 show:{
  n:0,
  start(){kept=B;B=blank();B.mute=kept.mute;B.h={slide:1,tap:1,push:1};B.lose=2;B.hab=['arms','feet'];this.n=0;this.evening();
   /* they see it from the middle, not from an empty street */for(let i=0;i<114;i++){if(i%3===0)this.think(cur);step(cur,aim);cur.ev.length=0}},
  evening(){const[i,tool]=SHOWN[this.n++%SHOWN.length];B.tool=tool;begin(i);banners=[];const S=cur,c=S.L/2;S.q=[];S.next=2.2;drop(S,'vase',c+(S.w.x<c?50:-50),{soon:1});S.q.push({t:.35,k:'mattress',x:c-70},{t:1.5,k:'piano',x:c-110},{t:2.6,k:'vase',x:c+90})},
  think(S){const W=S.w,sit=S.g.filter(g=>g.st==='sit'),sp=S.hb.feet?270:225,when=o=>{const b=S.o.find(b=>b.st==='down'&&b.k==='mattress'&&Math.abs(b.x-o.x)<b.w);return Math.max(0,o.y-(b?20:0))/o.v+(o.st==='peek'?o.t:0)+(o.hang>0?o.hang:0)},where=o=>o.path||o.st==='peek'||o.fan?o.tx:clamp(o.x+(o.vx||0)*o.y/o.v,20,S.L-20),
    bed=S.o.find(o=>o.k==='mattress'&&o.st==='down'),falls=S.o.filter(o=>(o.st==='air'||o.st==='peek')&&!(o.up&&(o.home||o.vy>0))&&o.string!==2).map(o=>({o,x:where(o),t:when(o)})),
    heavy=falls.filter(f=>!catchable(f.o.k)&&!K[f.o.k].soft),hurts=f=>sit.some(g=>Math.abs(g.x-f.x)<f.o.w+16),onBed=f=>bed&&Math.abs(bed.x-f.x)<bed.w+f.o.w*.3;let best=null,bs=0;
   const offer=(x,s)=>{if(s>bs){bs=s;best=x}};
   for(const f of falls){const d=Math.abs(f.x-W.x),can=d/sp<f.t+.15;if(catchable(f.o.k)&&can)offer(f.x,90-f.t*12-d*.05+(f.o.k==='fish'?15:0))}
   for(const f of heavy)if(!onBed(f)){const d=Math.abs(f.x-W.x);
    if((S.tool==='tray'||hurts(f)||f.o.wt>1)&&S.cd<f.t-.3&&d/sp<f.t-.25)offer(clamp(f.x+(S.tool==='tray'?0:f.x<S.L/2?-9:9),22,S.L-22),(hurts(f)?112:62)-f.t*11-d*.04);
    if(bed&&f.o.wt>1){const e=f.x-bed.x,s=sgn(e),side=bed.x-s*(bed.w+5),go=Math.abs(W.x-side)*((W.x-side)*s>0?1:.5)/sp+Math.abs(e)/200;if(Math.abs(e)<190&&go<f.t-.2)offer((W.x-bed.x)*s<-20?W.x+s*60:bed.x-s*(bed.w+14),84-Math.abs(e)*.08)}}
   for(const o of S.o)if(o.st==='down'){const d=Math.abs(o.x-W.x);if(o.k==='fish')offer(o.x,80-d*.1);if(o.k==='phone')offer(o.x,60-d*.1);if((o.k==='cat'||o.k==='parrot')&&!o.pat)offer(o.x,24-d*.05)}
   /* use what is carried just before it arrives, or get out from under it */
   for(const f of heavy){const ad=Math.abs(f.o.x-W.x),o=f.o;if(o.st!=='air'||o.vy>=0)continue;const y=o.y-W.y,reach=S.tool==='tray'?42+o.w*.8:30+o.w*.6;if(ad<reach&&!onBed(f)&&S.cd<=0&&W.st==='ok'&&y<(S.tool==='tray'?92:66)+o.v*(S.tool==='tray'?.08:.22)&&y>(S.tool==='tray'?40:60)){use(S);continue}
    const near=Math.abs(f.x-W.x)<o.w+14;if(near&&f.t<.62&&!(S.par>0||S.swing>0)&&(S.cd>f.t-.25||onBed(f))){const l=f.x-o.w-24,r=f.x+o.w+24,a=l<20?r:r>S.L-20?l:W.x<f.x?l:r;offer(a,200-f.t)}}
   if(best==null&&Math.abs(W.x-S.L/2)>90)best=S.L/2;aim=best},
  step(){if(!cur||fin||page||cur.over&&endT>1.1||cur.g.filter(g=>g.st==='sit').length<2){this.evening();return}frozen=false;if(!cur.over)this.think(cur)},
  // somebody new goes on with the same waiter and the same guests, their cups full, on the first evening. Anybody else is back at their own evening
  end(){const S=cur,first=!kept.r&&!kept.fin&&!kept.all&&!kept.lose&&!Object.keys(kept.st).length,here=S&&!S.over&&S.Q.h===0;B=kept;kept=null;P=null;keysDown={};later=[];
   if(B.fin===1)theEnd();else begin(B.r<ROUND.length?B.r:99);
   if(first&&here&&cur.n===S.n){const N=cur,w=S.w;N.w={...N.w,x:clamp(w.x,40,N.L-40),v:w.v,f:w.f};N.g=S.g.map(g=>({...g,st:'sit',d:2,t:0,to:0,hop:0,calm:0}));N.o=S.o.filter(o=>o.st==='down'&&o.k==='cushion');N.q[0].x=N.w.x;N.q[1].x=N.w.x+(N.w.x<N.L-130?90:-90)}
   frozen=false}
 }
});

})();
