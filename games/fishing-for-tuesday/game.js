/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: the rules. No page, no drawing. Runs alone in Node. */
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
let seedN=1;function setSeed(n){seedN=n>>>0||1}
function R(){seedN=seedN+0x6D2B79F5|0;let t=Math.imul(seedN^seedN>>>15,1|seedN);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const rr=(a,b)=>a+(b-a)*R(),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=L=>L[Math.floor(R()*L.length)];

/* ---- tuning ---- */
const T={dayLen:260,wxLen:85,sweep:1.15,near:.17,sun:.062,fly:.5,bite:1.0,rate:.172,slip:.2,grace:.34,start:.32,
 mid:1.35,clean:1.35,streak:.05,streakMax:10,mix:.06,parcel:.24,parcelNeed:.75,newBy:11,rar:[0,10,6,3,1.5],like:2.6,dislike:.5,
 tough:[1.05,1.3,1.6,1.95,2.35,2.8,3.3,3.9],liv:[.85,1.12,1.3,1.42,1.52,1.5,1.52,1.7],val:[10,15,22,32,45,62,85,120],stir:[16,22,27,31,34,37,39,41]};

/* ---- hours and weather ---- */
const HOURS=[['d','Dawn'],['n','Day'],['k','Dusk'],['m','Night']];
const WX={c:'Clear',w:'Windy',r:'Rain',f:'Fog',s:'Storm',n:'Snow',g:'Sun shower'};
const hourOf=m=>HOURS[Math.floor(m.tod/T.dayLen*4)%4][0];

/* ---- skies ---- */
/* rule: what the sky does to your hoop. wx: which weathers it has, the more letters the more often */
const SKIES=[
 {n:'Butter Shoals',sub:'Calm clouds and good toast',rule:'',wx:'ccwr',rt:'',tip:''},
 {n:'Washday Lanes',sub:'Somebody hung the whole sky out to dry',rule:'gust',wx:'cwwr',rt:'Gusts',tip:'Gusts shove your hoop. Watch the arrows, then lean against them.'},
 {n:'Attic Fogs',sub:'Where forgotten things go to be forgotten',rule:'fog',wx:'cffr',rt:'Fog',tip:'Catches fade away from your hoop. Follow the little puffs.'},
 {n:'Thunder Orchard',sub:'Pick your own thunder',rule:'bolt',wx:'crss',rt:'Lightning',tip:'When the sky goes dark, LET GO until the flash. The flash stuns your catch.'},
 {n:'Airmail Straits',sub:'All post flies through here. Slowly.',rule:'flow',wx:'cwwf',rt:'Mail winds',tip:'Two winds blow here. One lifts your hoop, one sinks it.'},
 {n:'Mitten Heights',sub:'Bring a coat. Bring two.',rule:'ice',wx:'cnnw',rt:'Ice',tip:'Your hoop slides on ice. Start early, stop early.'},
 {n:'Topsy Hollow',sub:'Down is up. Lunch is difficult.',rule:'flip',wx:'crfw',rt:'Upside down',tip:'Everything falls UP here. Hold to pull the hoop down.'},
 {n:'Edge of the Week',sub:'Past Sunday, turn left',rule:'mix',wx:'cfsn',rt:'Borrowed sky',tip:'Each catch brings a rule from another sky. Read it as it bites.'}];
const RULEN={'':'Calm',gust:'Gusts',fog:'Fog',bolt:'Lightning',flow:'Mail winds',ice:'Ice',flip:'Upside down'};

/* ---- the catches ----  id, name, sky, rare 1-4, how it moves, liveliness, inches from-to, worth, likes hours, likes weather, note, tip */
const FISH=[
 ['sock','Odd Sock',0,1,'drift',.72,5,14,.8,'','','Left foot. Has never met the right one.','Drifts about. A good first catch.'],
 ['drizzle','Sulky Drizzle',0,1,'sulk',.85,8,22,.9,'','r','It is not crying. It is raining. Leave it alone.','Sulks in one spot, then stomps off to another.'],
 ['plane','Paper Plane',0,2,'dart',.8,6,12,1.1,'n','','Folded from a math test. Nobody asks what grade.','Leans first, then darts that way.'],
 ['kite','Runaway Kite',0,2,'float',.9,18,48,1.25,'','w','Somebody let go once. It never looked back.','Pulls up, up, up. Hold more than you think.'],
 ['beam','Bent Sunbeam',0,4,'loop',.9,24,70,2.2,'d','','Somebody sat on it.','Swings up and down in a steady beat.'],
 ['yawn','The Yawning Thunderhead',0,5,'nap',.8,300,420,9,'','','Swallowed breakfast. All of it. Everybody’s.','Sleeps, then jumps. Its yawn makes your hoop slow.'],

 ['peg','Clothespin Crab',1,1,'zig',.85,3,9,.8,'','','Walks sideways along the washing.','Marches one way, then turns on the spot.'],
 ['bubble','Snooty Bubble',1,1,'float',.8,4,16,.9,'n','','Thinks it is better than you. It is rounder.','Floats up. Gives you a bored look.'],
 ['button','Button Twins',1,2,'twin',.8,1,3,1.15,'','','One coat between them, once.','Two of them. Keep both in the hoop to wind fast.'],
 ['cloth','Flying Tablecloth',1,2,'loop',.95,40,90,1.3,'','w','Still has a gravy stain. Proud of it.','Big slow waves. Ride along.'],
 ['shirt','Shirt With Opinions',1,4,'copy',.8,18,34,2.3,'k','','Disagrees with everything you do.','You go up, it goes down. Meet it in the middle.'],
 ['sheet','The Great Bedsheet',1,5,'loop',1,500,720,9,'','','Haunts one very large bed. Hid ten o’clock under it.','Rides the gusts. Folds up and fades.'],

 ['dust','Dust Bunny',2,1,'hop',.8,3,10,.8,'','c','There is one under every bed. This one is in charge.','Hops. High, low, low, high.'],
 ['key','Key to Nothing',2,1,'tick',.8,2,6,.95,'','','Opens nothing. Has tried everything.','Moves in clicks. Three one way, then three back.'],
 ['brolly','Lost Umbrella',2,2,'hop',.72,26,40,1.15,'','r','Left on a bus. The bus was in the sky.','Puffs up, then sails down slowly.'],
 ['name','Forgotten Name',2,2,'ghost',.8,4,20,1.3,'k','f','It is on the tip of your tongue. Do not swallow.','Fades right out. Watch for puffs.'],
 ['specs','Grandpa’s Glasses',2,4,'shy',.85,5,8,2.3,'m','','He is wearing another pair. Those are lost too.','Shy. A fast hoop scares it. Go gently.'],
 ['robe','The Wardrobe',2,5,'zig',1,320,400,9,'','','Ate lunch, two coats and an uncle. The uncle is fine.','Hides behind copies of itself. The real one leaves puffs.'],

 ['clap','Baby Thunderclap',3,1,'burst',.85,6,18,.85,'','s','Very small boom. Very proud.','Shivers, then goes wild for a second.'],
 ['hen','Hail Hen',3,1,'sink',.9,12,20,.9,'d','','Lays ice. Breakfast is difficult.','Heavy. Drags your hoop down with it.'],
 ['fork','Fork Lightning',3,2,'dart',.98,7,11,1.15,'','s','There is also a spoon. Nobody talks about the spoon.','Quick jabs. Watch which way it leans.'],
 ['glass','Grumpy Barometer',3,2,'sulk',1.05,10,16,1.25,'n','','Says STORMY. Means it personally.','Long sulks and long stomps.'],
 ['cat','Static Cat',3,4,'nap',1,20,34,2.4,'k','r','Do not pet. Everybody pets.','Naps, then leaps with no manners at all.'],
 ['aunt','Auntie Cyclone',3,5,'loop',1,600,900,9,'','','Only came to say hello. Took the whole afternoon.','Spins faster and faster. Mind the lightning.'],

 ['card','Late Birthday Card',4,1,'burst',.85,5,9,.85,'','','Happy 6th birthday! He is 41.','Calm, then suddenly plays a tune and shakes.'],
 ['snail','Snail Mail',4,1,'sink',.8,4,12,.9,'d','r','It will get there.','Slow but so heavy.'],
 ['balloon','Lost Balloon',4,2,'float',1.05,10,18,1.15,'n','c','From the fair. Still smells of popcorn.','Rushes for the ceiling.'],
 ['echo','Somebody’s Echo',4,2,'twin',.95,12,40,1.3,'k','','Hello? Hello? ...Hello?','Splits in two and comes back together.'],
 ['pigeon','Pigeon on Strike',4,4,'copy',.95,9,14,2.4,'','w','Wants better crumbs.','Does the opposite of what you ask.'],
 ['sender','Return to Sender',4,5,'float',1,700,900,9,'','','A letter so big nobody could lift the stamp.','Flaps against the mail winds. Then folds and darts.'],

 ['mitten','Mitten on a String',5,1,'loop',1.05,4,8,.85,'','n','The string goes through both sleeves. Where are the sleeves?','Swings like a clock.'],
 ['cocoa','Cup of Cocoa',5,1,'nap',.9,3,6,.9,'d','','Two marshmallows. They are married.','Dozes, then slops over.'],
 ['flakes','Identical Snowflakes',5,2,'twin',1,1,4,1.15,'m','n','Exactly the same. Scientists are upset.','They drift apart. Aim between them.'],
 ['snowy','Runaway Snowman',5,2,'hop',1,24,60,1.3,'','','Lost his carrot on the way. Fine with it.','Rolls and bounces. Big bounces.'],
 ['scarf','Endless Scarf',5,4,'zig',1.05,90,600,2.4,'','w','Grandma never learned how to stop.','Up, down, up. Never ends.'],
 ['jan','Old January',5,5,'sink',1,800,1100,9,'','','Thirty-one days long. Sat on supper to keep it warm.','The heaviest thing in the sky. And it is icy.'],

 ['cake','Upside-Down Cake',6,1,'tick',.95,8,14,.85,'n','','The right way up is the wrong way up.','Moves one layer at a time.'],
 ['bat','Right-Way-Up Bat',6,1,'dart',1.02,6,15,.95,'m','','The other bats are worried.','Darts, stops, darts.'],
 ['frown','Rainfrown',6,2,'loop',1.12,60,160,1.15,'','r','A rainbow having a bad day.','Deep steady swings.'],
 ['shoe','Dancing Shoe',6,2,'hop',1.12,9,13,1.3,'k','','Nobody taught it how to stop.','Tap, tap, LEAP.'],
 ['fish','An Actual Fish',6,4,'shy',1,7,20,2.5,'','f','How did this get up here?','Very scared. So would you be.'],
 ['lamp','The Chandelier',6,5,'copy',1,500,640,9,'','','Fell up. Kept bath time glowing in the dark.','Flips the sky over. Then flips it back.'],

 ['wish','Second-Hand Wish',7,1,'ghost',1,2,9,.85,'m','','Used once. Still works a bit.','Twinkles in and out.'],
 ['minute','Missing Minute',7,1,'tick',1.15,1,2,.9,'','c','You were looking for your keys. This is it.','Tick, tick, tick, tock.'],
 ['comet','Comet With No Tail',7,2,'burst',1.12,30,90,1.2,'','s','It had one when it left home.','Quiet, then very much not.'],
 ['weekend','Lost Weekend',7,2,'nap',1.12,40,60,1.3,'n','','Nobody remembers it. Everybody smiles.','Lies in, then jumps up in a panic.'],
 ['dream','Dream About Being Late',7,4,'shy',1.12,30,80,2.5,'d','f','No shoes. Big exam. The teacher is a duck.','Runs from you. Runs from everything.'],
 ['tue','Tuesday',7,5,'drift',1,99999,99999,12,'','','The whole day. It only wanted a little time to itself.','Morning, noon, afternoon, evening, night. Hold on.']
].map((a,i)=>({i,id:a[0],n:a[1],sky:a[2],rar:a[3],br:a[4],liv:a[5],lo:a[6],hi:a[7],worth:a[8],h:a[9],w:a[10],note:a[11],tip:a[12]}));
const FI={};for(const f of FISH)FI[f.id]=f.i;
const KINDS=SKIES.map((_,k)=>FISH.filter(f=>f.sky===k&&f.rar<5)),LEG=SKIES.map((_,k)=>FISH.find(f=>f.sky===k&&f.rar===5));
const RARN=['','Common','Uncommon','Rare','Very rare','Legend'];

/* legends: each lap is [how it moves, liveliness, rule, trick] */
const LAPS=[
 [['nap',.85,'','yawn'],['drift',1.15,'','yawn'],['nap',1.15,'','yawn']],
 [['loop',.9,'gust',''],['ghost',.95,'',''],['loop',1.2,'gust','roar']],
 [['zig',.85,'fog',''],['hop',.95,'','decoy'],['zig',1.05,'fog','decoy']],
 [['loop',.95,'bolt',''],['burst',1.05,'gust',''],['loop',1.35,'bolt','roar']],
 [['float',1.1,'flow',''],['dart',1.05,'','roar'],['twin',1.15,'flow','']],
 [['sink',1,'ice','roar'],['hop',1.05,'',''],['sink',1.2,'ice','yawn']],
 [['copy',1,'flip',''],['tick',1.1,'','flip'],['copy',1.1,'','flip']],
 [['drift',1.2,'',''],['loop',1.15,'gust','yawn'],['dart',1.1,'flow',''],['burst',1.15,'bolt','decoy'],['shy',1.15,'fog','roar']]];
const PARTS=['Morning','Noon','Afternoon','Evening','Night'];
/* the hours of Tuesday the legends swallowed */
const BITS=[['Breakfast','Slightly chewed. The toast is still warm.'],['Ten o’clock','Smells of soap. Somebody ironed it.'],['Lunch','It was in a coat pocket. Classic.'],
 ['The long afternoon','Loud, but all there.'],['Four o’clock post','Stamped, signed, and only eight days late.'],['Supper','Warm in the middle. Do not ask why.'],['Bath time','Still wet. Upside down, but wet.']];

/* ---- rare marks: name, one in, never more catches apart than, worth, words ---- */
const TRAITS=[['big','Whopper',12,26,2,'Far too large.'],['sun','Sunlit',28,60,4,'Glows like a warm window.'],['dot','Polka-dotted',45,100,6,'Nobody knows who painted it.'],['tue','Tuesday-touched',90,190,12,'It has been near Tuesday. It hums.']];
function traitIn(m,k){let n=TRAITS[k][2];if(m.wx==='g')n/=2;if(m.lure===4)n/=2;if(k===3&&m.fin)n/=2;return Math.max(3,Math.round(n))}

/* ---- gear ---- */
const REEL=[1,1.16,1.36,1.62,1.92,2.26,2.62,3.05],HOOP=[.125,.133,.141,.149,.157,.166];
const costReel=i=>[0,70,190,480,1000,1900,3400,5800][i],costHoop=i=>[0,90,300,850,2100,4800][i];
const BASK=[8,12,18,26],costBask=i=>[0,110,550,2400][i];
/* name, cost, sky you need, words, what it does */
const RODS=[
 ['Broomstick',0,0,'It was right there by the door.','Nothing fancy.',{}],
 ['Umbrella rod',130,0,'Opens on the way down.','The hoop sinks softly.',{grav:.66}],
 ['Slide trombone',480,1,'Plays one long happy note.','The hoop grows while you are on the catch.',{grow:.42}],
 ['Carpet beater',1100,2,'Quick wrists.','Quick up, quick down. Winds much faster dead center.',{lift:1.3,grav:1.3,drag:1.35,mid:.5}],
 ['Lamp post',2100,3,'Borrowed. The street knows.','A big, slow hoop. Lights up fog.',{h:.042,lift:.82,grav:.8,lamp:1}],
 ['Bell rope',3900,4,'Dinner is always ready.','Rings every 3 seconds on the catch and stuns it.',{bell:3}],
 ['Grandfather’s pendulum',7500,5,'It knows where things will be.','The hoop leans toward the catch by itself.',{mag:1.15}]];
const LINES=[
 ['Kite string',0,0,'Plain and true.','Nothing fancy.',{}],
 ['Knitting wool',100,0,'A little fuzzy.','Slips half as fast. Winds a bit slower.',{slip:.5,rate:.92}],
 ['Piano wire',420,1,'Hums in G.','Winds a third faster. Slips faster too.',{rate:1.32,slip:1.55}],
 ['Phone cord',1100,2,'Boing.','Get back on the catch and it winds double for a moment.',{boing:1}],
 ['Daisy chain',2200,3,'He loves me. He loves me not.','One slip is forgiven: the reel still counts as clean.',{daisy:1}],
 ['Red tape',4200,4,'Fill in form 9 to escape.','Once in a fight, a lost catch is held after all.',{tape:1}]];
const LURES=[
 ['Bread crust',0,0,'Everybody likes bread.','Nothing fancy.'],
 ['Mystery jam',110,0,'Purple flavor.','Uncommon and very rare kinds come more often.'],
 ['Hand mirror',330,1,'Big things like to look at themselves.','Catches run bigger.'],
 ['Alarm clock',650,1,'RRRRING.','They bite almost at once, but wriggle a bit more.'],
 ['Wind chime',1300,2,'Ting.','Rare marks turn up twice as often.'],
 ['Storm in a teacup',1900,3,'Two sugars.','Every catch thinks it is its favorite weather.'],
 ['Night light',2900,4,'Shaped like a duck.','Every catch thinks it is its favorite hour.'],
 ['Somebody’s keys',3400,4,'They are looking for them right now.','Lost parcels turn up twice as often.']];
const TOOLS=[['clock','Cuckoo clock',800,2,'Turn the hour yourself, on the Boat page.'],['vane','Tin rooster',1700,3,'Choose the weather yourself, on the Boat page.']];
/* charms: only in parcels */
const CHARMS=[['tea','Tea bag','Every reel starts further along.'],['thim','Thimble','A missed bite comes back for a second try.'],['butn','Lucky button','The glow you aim for is wider.'],['duck','Squeaky duck','Shadows swim to your float faster.'],
 ['stamp','Rare stamp','Mr. Crumb pays 20% more.'],['whis','Tin whistle','You see a dart coming sooner.'],['weig','Paperweight','Gusts and mail winds push half as hard.'],['muff','Earmuffs','Lightning takes less, yawns pass quicker.'],
 ['magn','Fridge magnet','Parcels are grabbed twice as fast.'],['domi','Lost domino','One messy reel does not end your clean row.'],['spng','Bed spring','The hoop springs back from the edges.'],['mint','Old mint','Winding dead center is even faster.']];
const CI={};CHARMS.forEach((c,i)=>CI[c[0]]=i);
/* kites: name, two colors, pattern, where from */
const KITES=[['Patchwork',0,'Yours from the start'],['Butter stripes',1,'Win the Butter Shoals derby'],['Gingham',2,'Win the Washday derby'],['Moth wing',3,'Win the Attic derby'],['Apple',4,'Win the Orchard derby'],['Airmail',5,'Win the Airmail derby'],['Snowdrop',6,'Win the Mitten derby'],['Checkers',7,'Win the Topsy derby'],['Night train',8,'Win the Edge derby'],
 ['Toast',9,'Fill the Butter Shoals page'],['Bubbles',10,'Fill the Washday page'],['Eyes',11,'Fill the Attic page'],['Bolt',12,'Fill the Orchard page'],['Big stamp',13,'Fill the Airmail page'],['Aurora',14,'Fill the Mitten page'],['Smile',15,'Fill the Topsy page'],['Tuesday',16,'Fill the Edge page']];

/* ---- sky folk and their letters ----  kind: fish(id,n) clean(n) size(id) wx(w,n) hour(h,n) sweet(n) mix(n) trait(n) derby(sky) row(n) leg(sky) */
const FOLK=[
 {n:'Mr. Crumb',job:'Gull. Buys anything.',q:[
  ['I pay for lost things. Start small. Two Sulky Drizzles, please. Do not cheer them up.','fish','drizzle',2],
  ['Aim for the glow when you cast. Three sweet spots and I will be impressed. Quietly.','sweet',0,3],
  ['A mixed basket sells better. Bring me four different kinds at once.','mix',0,4],
  ['You are good. Reel four in a row without a slip. I will tell the other gulls.','row',0,4]]},
 {n:'Dolly Mangle',job:'Washes the sky on Mondays. It is always Monday now.',q:[
  ['My clothespins have legs again. Bring back three Clothespin Crabs.','fish','peg',3],
  ['Good drying wind today! Catch three things while it is windy.','wx','w',3],
  ['I want a truly large Tablecloth. For a truly large table.','size','cloth',1],
  ['There is a derby on my lane. Win it. The Admiral has been smug.','derby',1,1]]},
 {n:'Mothwick',job:'Librarian. Eats only the bad books.',q:[
  ['Someone has forgotten their name. Possibly me. Find two.','fish','name',2],
  ['I read best at night. Catch three things in the dark and tell me about them.','hour','m',3],
  ['The keys! None of them open anything! I need two to be sure.','fish','key',2],
  ['Bring me something with a rare mark. I shall write a very short book.','trait',0,1]]},
 {n:'Farmer Boom',job:'Grows thunder. Whispers.',q:[
  ['(whispering) The hens got out. Two Hail Hens. Please do not shout.','fish','hen',2],
  ['(whispering) Fork Lightning goes missing at every picnic. Two, please.','fish','fork',2],
  ['(whispering) Five clean reels. My nerves cannot take a messy one.','clean',0,5],
  ['(whispering) Catch four things in a storm. I will be under the table.','wx','s',4]]},
 {n:'Postmaster Quill',job:'Hedgehog. Has never lost a letter. Has mislaid many.',q:[
  ['Three Snail Mails are late. I say late. One is from 1911.','fish','snail',3],
  ['A happy birthday to a man of 41. Find two of his cards.','fish','card',2],
  ['Win my derby and I will stamp your hand. It is a great honor.','derby',4,1],
  ['The pigeons are on strike. Bring two in to talk.','fish','pigeon',2]]},
 {n:'Captain Shiver',job:'Penguin. Says she is retired. Is not.',q:[
  ['A warm drink for the crew! Three Cups of Cocoa.','fish','cocoa',3],
  ['Prove those Snowflakes are the same. Bring two pairs.','fish','flakes',2],
  ['Six sweet spots. I like a neat cast.','sweet',0,6],
  ['Row of six clean reels. I will salute. I do not salute.','row',0,6]]},
 {n:'Ottoline',job:'Sloth. The right way up, from her side.',q:[
  ['Dessert floated off! Three Upside-Down Cakes, and mind the cherries.','fish','cake',3],
  ['Two Dancing Shoes. I only need one, but they are so happy together.','fish','shoe',2],
  ['A fish? A real one? Catch An Actual Fish. I will ask it some questions.','fish','fish',1],
  ['Two rare marks, please. I will look at them upside down. For balance.','trait',0,2]]},
 {n:'The Night Clerk',job:'Owl. In charge of the days. Was in charge of the days.',q:[
  ['I only put Tuesday down for a second. Bring me three Missing Minutes. It is a start.','fish','minute',3],
  ['Second-Hand Wishes, three of them. I have only one thing to wish for.','fish','wish',3],
  ['Ten clean reels. Steady hands. You will need them for you know what.','clean',0,10],
  ['You found my dream about being late. I have been having it since Monday. Bring it here.','fish','dream',1]]}];

/* ---- a new save ---- */
function freshMeta(){return{v:1,coins:0,sky:0,open:1,rod:0,rods:[0],line:0,lines:[0],lure:0,lures:[0],reel:0,hoop:0,bask:0,clock:0,vane:0,fish:{},beat:[0,0,0,0,0,0,0,0],again:[0,0,0,0,0,0,0,0],tries:[0,0,0,0,0,0,0,0],lap:0,dry:[0,0,0,0,0,0,0,0],stir:[0,0,0,0,0,0,0,0],pity:[0,0,0,0],
 basket:[],req:FOLK.map(()=>({i:0,n:0,on:0})),charms:[],worn:[],parcels:0,pPity:0,row:0,bestRow:0,derby:[0,0,0,0,0,0,0,0],kites:[0],kite:0,tut:0,fin:0,free:0,long:0,longOn:0,tod:10,wx:'c',wxT:60,next:'c',st:{cast:0,got:0,lost:0,clean:0,sweet:0,coins:0,t:0},seenSky:[1,0,0,0,0,0,0,0]}}
function mend(o){if(!o||typeof o!=='object'||o.v!==1)return null;const m=freshMeta(),N=(v,a,b,d)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,I=(v,a,b,d)=>Math.floor(N(v,a,b,d)),A=(v,n)=>Array.isArray(v)?[...new Set(v.filter(x=>Number.isInteger(x)&&x>=0&&x<n))]:[];
 m.coins=I(o.coins,0,1e12,0);m.open=I(o.open,1,8,1);m.sky=I(o.sky,0,m.open-1,0);
 for(const[k,one,L]of[['rods','rod',RODS],['lines','line',LINES],['lures','lure',LURES],['kites','kite',KITES]]){m[k]=A(o[k],L.length);if(!m[k].includes(0))m[k].unshift(0);m[one]=m[k].includes(o[one])?o[one]:0}
 m.reel=I(o.reel,0,REEL.length-1,0);m.hoop=I(o.hoop,0,HOOP.length-1,0);m.bask=I(o.bask,0,BASK.length-1,0);m.clock=o.clock?1:0;m.vane=o.vane?1:0;
 if(o.fish&&typeof o.fish==='object')for(const f of FISH){const q=o.fish[f.id];if(q&&typeof q==='object')m.fish[f.id]={n:I(q.n,1,1e9,1),best:N(q.best,0,2,0),cl:I(q.cl,0,1e9,0),tr:I(q.tr,0,15,0)}}
 for(const k of['beat','again','tries','dry','stir','derby','seenSky'])if(Array.isArray(o[k]))m[k]=m[k].map((d,i)=>I(o[k][i],0,1e6,d));if(Array.isArray(o.pity))m.pity=m.pity.map((d,i)=>I(o.pity[i],0,1e4,0));
 m.lap=I(o.lap,0,4,0);if(Array.isArray(o.basket))m.basket=o.basket.filter(b=>Array.isArray(b)&&FISH[b[0]]&&isFinite(b[1])).slice(0,60).map(b=>[b[0],I(b[1],0,1e9,1)]);
 if(Array.isArray(o.req))m.req=m.req.map((d,i)=>{const q=o.req[i]||d;return{i:I(q.i,0,4,0),n:I(q.n,0,999,0),on:q.on?1:0}});
 m.charms=A(o.charms,CHARMS.length);m.fin=o.fin?1:0;m.free=I(o.free,0,2,0);m.worn=A(o.worn,CHARMS.length).filter(c=>m.charms.includes(c)).slice(0,slots(m));m.parcels=I(o.parcels,0,999,0);m.pPity=I(o.pPity,0,99,0);m.row=I(o.row,0,1e6,0);m.bestRow=I(o.bestRow,0,1e6,0);
 m.tut=I(o.tut,0,99,0);m.long=I(o.long,0,1e6,0);m.longOn=o.longOn?1:0;m.tod=N(o.tod,0,T.dayLen,10)%T.dayLen;m.wx=WX[o.wx]?o.wx:'c';m.next=WX[o.next]?o.next:'c';m.wxT=N(o.wxT,0,200,60);
 if(o.st&&typeof o.st==='object')for(const k in m.st)m.st[k]=N(o.st[k],0,1e12,0);return m}

/* ---- facts about a save ---- */
const has=(m,id)=>m.worn.includes(CI[id]),slots=m=>m.fin?3:2,kindsIn=(m,k)=>KINDS[k].filter(f=>m.fish[f.id]).length,pageFull=(m,k)=>kindsIn(m,k)===5&&!!m.beat[k];
const legendReady=(m,k)=>m.stir[k]>=T.stir[k];
const derbyReady=(m,k)=>kindsIn(m,k)>=2,totalKinds=m=>FISH.filter(f=>m.fish[f.id]).length;
function stats(m){const r=RODS[m.rod][5],l=LINES[m.line][5];return{h:HOOP[m.hoop]+(r.h||0),lift:3.1*(r.lift||1),grav:2.5*(r.grav||1),drag:2.3*(r.drag||1),rate:REEL[m.reel]*(l.rate||1),slip:l.slip||1,grow:r.grow||0,mid:T.mid+(r.mid||0)+(has(m,'mint')?.3:0),lamp:r.lamp||0,bell:r.bell||0,mag:r.mag||0,boing:l.boing||0,daisy:l.daisy||0,tape:l.tape||0,push:has(m,'weig')?.5:1}}
/* how likely each kind is here and now: the album reads these same numbers */
function chances(m,k){const h=hourOf(m),L=KINDS[k].map(f=>{let w=T.rar[f.rar];if(f.h)w*=m.lure===6||f.h===h?T.like:T.dislike;if(f.w)w*=m.lure===5||f.w===m.wx?T.like:T.dislike;if(m.lure===1&&f.rar>=2)w*=f.rar>=4?2:1.4;return w}),s=L.reduce((a,b)=>a+b,0);return L.map(w=>w/s)}
function priceOf(f,frac,tr,clean,m){let v=T.val[f.sky]*f.worth*(.65+.7*Math.min(1.25,frac));if(tr>=0)v*=TRAITS[tr][4];if(clean)v*=T.clean;v*=1+T.streak*Math.min(T.streakMax,m.row);return Math.max(1,Math.round(v))}
const sizeOf=(f,frac)=>f.lo+(f.hi-f.lo)*frac;
const grade=b=>b>=.85?3:b>=.5?2:1;

/* ---- the game being played ---- */
function fresh(meta){const s={m:meta||freshMeta(),ph:'idle',t:0,T:0,sh:[],sun:{x:.55,t:0},c:0,hold:false,fl:null,f:null,got:null,ev:[],derby:null,long:null,boss:false,shId:1};s.m.req[0].on=1;if(s.m.tut<2&&s.m.st.got>0)s.m.tut=2;fill(s);if(s.m.tut<1){s.sh.length=0;s.sh.push(shade(s,FI.sock,.5,.42),shade(s,FI.drizzle,.88,.6));s.sun={x:.52,t:99}}return s}
const E_=(s,...a)=>{s.ev.push(a)};
function shade(s,i,x,y){const m=s.m;let tr=-1;for(let k=3;k>=0;k--){if(m.st.got<4)break;if(m.pity[k]>=TRAITS[k][3]-1||R()<1/traitIn(m,k)){tr=k;break}}let u=Math.pow(R(),1.15);if(m.lure===2)u=Math.max(u,R());
 return{id:s.shId++,i,x:x===undefined?rr(.18,.96):x,y:y===undefined?rr(.25,.85):y,dir:R()<.5?-1:1,sp:rr(.012,.03),life:rr(26,55),u,tr,a:0,ph:R()*9,go:0}}
function spawnKind(s){const m=s.m,k=m.sky,un=KINDS[k].filter(f=>!m.fish[f.id]&&!s.sh.some(q=>q.i===f.i));if(un.length&&!s.derby&&m.dry[k]>=T.newBy)return pick(un).i;const c=chances(m,k);let r=R();for(let j=0;j<c.length;j++)if((r-=c[j])<0)return KINDS[k][j].i;return KINDS[k][0].i}
function fill(s){while(s.sh.length<4){const q=shade(s,spawnKind(s));let ok=0;while(ok<9&&s.sh.some(o=>Math.abs(o.x-q.x)<.13)){q.x=rr(.18,.96);ok++}s.sh.push(q)}}
function newSun(s){s.sun={x:rr(.25,.92),t:0};if(R()<.4&&s.sh.length)s.sun.x=clamp(pick(s.sh).x+rr(-.04,.04),.22,.93)}
const sunW=s=>T.sun*(has(s.m,'butn')?1.5:1)*(s.m.tut<2?1.5:1);
function newSky(s,k){s.m.sky=k;s.m.wx=pick(SKIES[k].wx.split(''));s.m.next=rollWx(k);s.m.wxT=T.wxLen;s.sh=[];s.derby=null;s.long=null;s.boss=false;s.f=null;s.fl=null;s.ph='idle';s.t=0;fill(s);newSun(s);s.m.req[k].on=1;E_(s,'sky',k)}
function rollWx(k){return R()<.09?'g':pick(SKIES[k].wx.split(''))}
function time(s,dt){const m=s.m,h=hourOf(m);m.tod=(m.tod+dt)%T.dayLen;m.st.t+=dt;if(hourOf(m)!==h){E_(s,'hour',hourOf(m));restock(s)}m.wxT-=dt;if(m.wxT<=0){setWx(s,m.next);m.next=rollWx(m.sky)}}
function setWx(s,w){const o=s.m.wx;s.m.wx=w;s.m.wxT=T.wxLen*rr(.8,1.25);if(o!==w){E_(s,'wx',w);restock(s)}}
function restock(s){for(const q of s.sh)if(!q.go&&q.tr<0)q.life=Math.min(q.life,rr(1,9))}
function setHour(s,k){s.m.tod=T.dayLen*(k/4+.02);E_(s,'hour',HOURS[k][0]);restock(s)}

/* the thumb goes down, the thumb comes up */
function press(s){s.hold=true;const m=s.m;
 if(s.ph==='idle'){s.ph='charge';s.t=0;s.c=.06;E_(s,'charge');return}
 if(s.ph==='wait'){const w=s.fl;if(w.nib>0){w.nib=0;w.t=rr(1,1.6);w.scared++;w.sweet=false;E_(s,'soon')}else if(w.tw<3){w.tw++;w.t*=.72;E_(s,'twitch')}w.held=0;return}
 if(s.ph==='bite'){const q=s.t<.28?2:s.t<.55?1:0;E_(s,'hook',q);startFight(s,q);return}
 if(s.ph==='fight'&&s.f.st==='go')s.f.hv+=(s.f.rule==='flip'?.16:-.16)}
function release(s){s.hold=false;if(s.ph==='charge')cast(s,s.c)}
function cast(s,c){const m=s.m,sw=Math.abs(c-s.sun.x)<sunW(s);s.ph='fly';s.t=0;m.st.cast++;s.fl={x:c,sweet:sw,was:sw,sh:null,t:9,tw:0,nib:0,nibs:0,scared:0,again:0,held:0};if(sw)m.st.sweet++;E_(s,'cast',c,sw)}
function land(s){const w=s.fl,m=s.m;let b=null,bd=T.near*(m.tut<2?9:1);for(const q of s.sh){const d=Math.abs(q.x-w.x);if(d<bd){bd=d;b=q}}
 if(!b){b=shade(s,spawnKind(s),w.x+(w.x>.5?-.34:.34),.8);s.sh.push(b);w.far=1}
 if(m.tut<1)b=s.sh[0];
 if(w.sweet){b.u=Math.max(b.u,R(),R()*.9);count(s,'sweet')}b.go=1;w.sh=b;w.t=(w.sweet?rr(.9,1.5):rr(1.5,2.9))+(w.far?.9:0);if(has(m,'duck'))w.t*=.6;if(m.lure===3)w.t*=.4;if(m.wx==='r')w.t*=.75;if(m.tut<1)w.t=1.3;w.nibs=m.tut<1||m.lure===3?0:ri(0,FISH[b.i].rar>=3?2:1);s.ph='wait';s.t=0;E_(s,'land',w.x,w.sweet,w.far)}
function miss(s){const w=s.fl,q=w.sh;if((has(s.m,'thim')&&!w.again)||s.m.tut<2){w.again=1;w.t=rr(.8,1.3);w.nibs=0;s.ph='wait';s.t=0;E_(s,'missA');return}q.life=0;q.go=0;s.ph='idle';s.t=0;s.fl=null;newSun(s);E_(s,'miss');if(s.derby)derbyCast(s,0)}

/* ---- the reel ---- */
function startFight(s,q=0,o={}){const m=s.m,S=stats(m),sh=o.sh||s.fl.sh,F=FISH[sh.i],k=o.k===undefined?F.sky:o.k,boss=F.rar===5;let rule=SKIES[k].rule;if(rule==='mix')rule=pick(['gust','fog','bolt','flow','ice','flip','']);if(o.rule!==undefined)rule=o.rule;
 const f=s.f={i:sh.i,sh,S,boss,st:'go',y:.5,vy:0,hy:.5,hv:0,p:T.start+(q===2?.1:q===1?.05:0)+(s.fl&&s.fl.was?.05:0)+(has(m,'tea')?.1:0),t:0,on:true,off:0,wasOff:0,slips:0,clean:true,daisy:S.daisy,tape:S.tape,onT:0,bellT:0,boing:0,bt:.8,ty:.5,tell:0,td:0,mo:'',mt:0,ph:0,dir:1,c:.5,sep:.05,y2:0,alpha:1,stun:0,sleepy:0,flash:0,rule,liv:F.liv*T.liv[k]/T.liv[F.sky]*(m.lure===3?1.12:1)*(o.liv||1),br:F.br,tough:T.tough[k]*(1+.1*(F.rar-1))*(o.tough||1),gT:rr(2.5,4),gD:0,gA:0,bT:rr(3,4.5),bA:0,flow:R()<.5?1:-1,par:null,parT:rr(1.4,3),parOn:!boss&&!o.noPar&&m.tut>=3&&R()<T.parcel*(m.lure===7?2:1),lap:0,laps:1,trick:'',trT:rr(4,6),dec:null,mid:0,best:0,first:!m.fish[F.id],lead:1};
 if(m.tut<2){f.liv*=.62;f.tough*=.95;f.easy=1}else if(m.st.got<6)f.liv*=.85;
 if(boss){const L=LAPS[F.sky];f.laps=L.length;f.again=m.beat[F.sky]>0;f.lap=F.sky===7&&!f.again?Math.max(0,m.lap-1):0;f.tired=Math.min(9,f.again?0:m.tries[F.sky]);setLap(s,f)}
 f.lv0=f.liv;s.ph='fight';s.t=0;if(!o.keep)s.fl=s.fl||{x:.8,sweet:false};E_(s,'fight',f.i);return f}
function setLap(s,f){const F=FISH[f.i],L=LAPS[F.sky][f.lap];f.br=L[0];f.liv=L[1]*T.liv[F.sky]*(1-.055*f.tired)*(f.again?1.14:1);f.rule=L[2];f.trick=L[3];f.tough=T.tough[F.sky]*(F.sky===7?1.4:1.55)*(1-.07*f.tired)*(f.again?1.15:1);f.p=.36;f.trT=rr(2.6,4);f.gT=rr(2,3.2);f.gA=0;f.bT=rr(2.4,3.6);f.bA=0;f.bt=.7;f.mo='';f.mt=0;f.tell=0;f.dec=null;f.sleepy=0;f.alpha=1;f.y2=0;f.off=0;f.on=true;f.stun=0;f.ty=f.y}
function go(f,d,v,acc=5){const w=clamp((f.ty-f.y)*acc,-v,v);f.vy+=(w-f.vy)*Math.min(1,9*d);f.y+=f.vy*d}
const BR={
 drift(f,d,l){f.bt-=d;if(f.bt<=0){f.bt=rr(.9,1.9)/l;f.ty=rr(.14,.86)}go(f,d,.46*l,2.6)},
 dart(f,d,l,s){f.bt-=d;if(f.mo==='tell'){f.tell=1-f.bt/f.tl;if(f.bt<=0){f.mo='go';f.bt=.42;f.ty=clamp(f.y+f.td*rr(.24,.46),.08,.92);f.tell=0;E_(s,'dash')}}else if(f.mo==='go'){if(f.bt<=0){f.mo='';f.bt=rr(.45,1.1)/l}}else if(f.bt<=0){f.mo='tell';f.tl=f.bt=(.36/l+(has(s.m,'whis')?.16:0));f.td=f.y>.72?-1:f.y<.28?1:R()<.5?-1:1}go(f,d,f.mo==='go'?1.5*l:.12,f.mo==='go'?9:2)},
 sink(f,d,l,s){f.bt-=d;if(f.mo!=='up'){f.ty=.9;if(f.bt<=0){f.mo='up';f.bt=.55;f.ty=clamp(f.y-rr(.3,.6),.1,.8);E_(s,'dash')}go(f,d,.3*l,3)}else{go(f,d,1.05*l,6);if(f.bt<=0){f.mo='';f.bt=rr(1.2,2.3)/l}}f.pull=f.boss?.75:.55},
 float(f,d,l,s){f.bt-=d;if(f.mo!=='dn'){f.ty=.1;if(f.bt<=0){f.mo='dn';f.bt=.6;f.ty=clamp(f.y+rr(.3,.58),.2,.9)}go(f,d,.36*l,3)}else{go(f,d,.95*l,6);if(f.bt<=0){f.mo='';f.bt=rr(1.1,2.1)/l}}f.pull=-.4},
 sulk(f,d,l,s){f.bt-=d;if(f.mo===''){if(f.bt<=0){f.mo='tell';f.tl=f.bt=.45+(has(s.m,'whis')?.16:0);const g=f.y>.5?rr(.1,.36):rr(.64,.9);f.nx=g;f.td=g>f.y?1:-1}}else if(f.mo==='tell'){f.tell=1-f.bt/f.tl;if(f.bt<=0){f.mo='go';f.bt=1.3;f.ty=f.nx;f.tell=0}}else if(f.bt<=0){f.mo='';f.bt=rr(1.1,2.2)/l}go(f,d,f.mo==='go'?.82*l:.08,4)},
 burst(f,d,l,s){f.bt-=d;f.ph+=d;if(f.mo===''){f.ty=f.c+.06*Math.sin(f.ph*2);go(f,d,.35*l,4);if(f.bt<=0){f.mo='tell';f.tl=f.bt=.5+(has(s.m,'whis')?.16:0);f.td=0}}else if(f.mo==='tell'){f.tell=1-f.bt/f.tl;go(f,d,.1);if(f.bt<=0){f.mo='go';f.bt=1.15;f.c=rr(.26,.74);f.ph=0;f.tell=0;E_(s,'dash')}}else{f.ty=f.c+.19*Math.sin(f.ph*TAU*1.25*Math.sqrt(l));go(f,d,1.25*l,9);if(f.bt<=0){f.mo='';f.bt=rr(1.4,2.6)/l}}},
 loop(f,d,l){f.bt+=d;const sp=(1.75+.5*Math.sin(f.bt*.45))*l;f.ph+=sp*d;const w=.5+.33*Math.sin(f.ph);f.vy=(w-f.y)*7;f.y+=f.vy*d},
 hop(f,d,l,s){if(f.mo!=='h'){f.mo='h';f.vy=0}f.vy+=2.1*l*l*d;f.y+=f.vy*d;if(f.y>.9){f.y=.9;f.n=(f.n||0)+1;const hi=[.42,.3,.66][f.n%3]*rr(.9,1.15);f.vy=-Math.sqrt(2*2.1*l*l*hi);E_(s,'boing')}},
 shy(f,d,l,s){f.bt-=d;f.cool=(f.cool||0)-d;const g=f.hy-f.y;if(Math.abs(f.hv)>.52&&Math.abs(g)<f.S.h*1.7&&f.cool<=0){f.cool=1.1;f.ty=clamp(f.y+Math.sign(f.hv)*rr(.2,.34),.08,.92);f.mo='go';f.bt=.5;E_(s,'eek')}else if(f.bt<=0){f.mo='';f.bt=rr(1,2)/l;f.ty=rr(.18,.82)}go(f,d,f.mo==='go'?1.25*l:.34*l,f.mo==='go'?7:2.6)},
 copy(f,d,l){f.bt+=d;f.ty=clamp(1-f.hy+.16*Math.sin(f.bt*.9),.08,.92);go(f,d,.62*l,3.2)},
 nap(f,d,l,s){f.bt-=d;if(f.mo===''){f.z=1;go(f,d,.05);if(f.bt<=0){f.mo='tell';f.tl=f.bt=.32+(has(s.m,'whis')?.16:0);f.td=f.y>.5?-1:1}}else if(f.mo==='tell'){f.z=0;f.tell=1-f.bt/f.tl;if(f.bt<=0){f.mo='go';f.bt=.6;f.ty=clamp(f.y+f.td*rr(.32,.6),.1,.9);f.tell=0;E_(s,'dash')}}else if(f.mo==='go'){go(f,d,1.4*l,7);if(f.bt<=0){f.mo='lie';f.bt=rr(.6,1);f.ty=clamp(f.y+rr(-.16,.2),.12,.88)}}else{go(f,d,.3*l,3);if(f.bt<=0){f.mo='';f.bt=rr(1.2,2.3)/l}}},
 zig(f,d,l,s){f.bt-=d;if(f.y>.9)f.dir=-1;if(f.y<.1)f.dir=1;if(f.mo==='tell'){f.tell=1-f.bt/.2;if(f.bt<=0){f.mo='';f.dir*=-1;f.bt=rr(.5,1.5)/l;f.tell=0}}else if(f.bt<=0){f.mo='tell';f.bt=.2;f.td=-f.dir}f.ty=f.y+f.dir;go(f,d,f.mo==='tell'?.08:.52*l,9)},
 ghost(f,d,l){BR.drift(f,d,l*1.12);f.ph+=d;const q=Math.sin(f.ph*1.7);f.alpha=clamp(.55+q*1.1,0,1)},
 twin(f,d,l){BR.drift(f,d,l*.92);f.ph+=d;f.sep=.075+.075*Math.sin(f.ph*1.3*l);f.y2=1},
 tick(f,d,l,s){f.bt-=d;if(f.bt<=0){f.n=(f.n||0)+1;if(f.n%3===0||f.y+f.dir*.16>.94||f.y+f.dir*.16<.06)f.dir=f.y>.6?-1:f.y<.4?1:R()<.5?-1:1;f.ty=clamp(f.y+f.dir*rr(.13,.18),.07,.93);f.bt=.58/l;f.td=f.dir;E_(s,'tick')}go(f,d,1.15,10)}};
function touching(f){const h=f.h;if(f.y2){const a=Math.abs(f.y-f.sep-f.hy)<h+.015,b=Math.abs(f.y+f.sep-f.hy)<h+.015;return a&&b?1:a||b?.5:0}return Math.abs(f.y-f.hy)<h+.025?1:0}
const flowAt=(f,y)=>y<.36?f.flow:y>.64?-f.flow:0;
function fight(s,dt){const f=s.f,S=f.S,m=s.m;f.t+=dt;
 if(f.st==='lap'){f.lt-=dt;f.y+=(.5-f.y)*Math.min(1,3*dt);f.hy+=(.5-f.hy)*Math.min(1,3*dt);f.hv=0;f.vy=0;if(f.lt<=0){f.st='go';E_(s,'lapgo',f.lap)}return}
 /* rule of the sky */
 let push=0,ctl=1,drag=S.drag,flip=f.rule==='flip'?-1:1;
 if(f.rule==='gust'){f.gT-=dt;if(f.gA>0){f.gA-=dt;push=f.gD*2.3*S.push;if(f.gA<=0){f.gT=rr(2.6,4.6)}}else if(f.gT<.85&&!f.gD0){f.gD0=1;f.gD=R()<.5?-1:1;E_(s,'gustTell',f.gD)}else if(f.gT<=0){f.gA=.8;f.gD0=0;E_(s,'gust',f.gD)}}
 if(f.rule==='flow')push+=flowAt(f,f.hy)*.95*S.push;
 if(f.rule==='ice'){ctl=.78;drag*=.36}
 if(f.rule==='bolt'){f.bT-=dt;if(f.bT<1&&!f.bA){f.bA=1;E_(s,'boltTell')}if(f.bT<=0){f.bA=0;f.bT=rr(3.4,5.6);f.flash=.35;if(s.hold){f.p-=has(m,'muff')?.07:.15;f.zap=.5;slipUp(s,f);E_(s,'zap')}else{f.stun=1.15;E_(s,'flash')}}}
 /* tricks of a legend */
 if(f.trick&&f.t>1){f.trT-=dt;if(f.trT<=0){f.trT=rr(4.2,6.2);if(f.trick==='yawn'){f.sleepy=has(m,'muff')?.8:1.7;E_(s,'yawn')}else if(f.trick==='roar'){f.hv+=(f.hy<.5?1:-1)*1.15;E_(s,'roar')}else if(f.trick==='flip'){f.rule=f.rule==='flip'?'':'flip';E_(s,'flip',f.rule)}else if(f.trick==='decoy'){f.dec=[rr(.2,.45),rr(-.45,-.2)].map(o=>({o,t:3.4}));E_(s,'decoy')}}}
 if(f.dec){for(const q of f.dec)q.t-=dt;if(f.dec[0].t<=0)f.dec=null}
 if(f.sleepy>0){f.sleepy-=dt;ctl*=.45}
 if(f.zap>0){f.zap-=dt}if(f.flash>0)f.flash-=dt;
 /* the catch */
 f.pull=0;f.z=0;if(f.stun>0){f.stun-=dt;f.vy*=.8;f.tell=0;if(f.br==='loop'||f.br==='hop')f.vy=0}else{(BR[f.br]||BR.drift)(f,dt,f.liv,s);f.y=clamp(f.y,.05,.95)}
 /* the hoop */
 f.h=S.h*(f.easy?1.35:1)*(1+(S.grow?S.grow*clamp(f.onT/3,0,1):0));
 let a=(s.hold?-S.lift:S.grav)*flip*ctl+push;if(f.on)a+=f.pull;if(S.mag)a+=clamp((f.y-f.hy)*6,-1,1)*S.mag*(Math.abs(f.y-f.hy)<.35?1:.3);
 f.hv+=a*dt;f.hv*=Math.exp(-drag*dt);f.hy+=f.hv*dt;const lo=f.h*.55,hi=1-f.h*.55,sp=has(m,'spng')?.75:.22;if(f.hy<lo){f.hy=lo;if(f.hv<0)f.hv*=-sp}if(f.hy>hi){f.hy=hi;if(f.hv>0)f.hv*=-sp}
 /* winding */
 const on=touching(f),was=f.on;f.on=on>0;
 if(on){if(!was&&f.off>T.grace){E_(s,'back');if(S.boing)f.boing=1.3}f.off=0;f.onT+=dt;f.mid=Math.abs(f.y-f.hy)<f.h*.36;let r=T.rate/f.tough*S.rate*on*(f.mid&&!f.y2?S.mid:1);if(f.boing>0){f.boing-=dt;r*=2}if(f.stun>0)r*=1.25;f.p+=r*dt;if(S.bell){f.bellT+=dt;if(f.bellT>=S.bell){f.bellT=0;f.stun=Math.max(f.stun,.75);E_(s,'bell')}}}
 else{f.mid=false;f.off+=dt;f.onT=Math.max(0,f.onT-dt*3);if(f.t>1&&f.off>T.grace){if(f.off-dt<=T.grace)slipUp(s,f);f.p-=T.slip*S.slip*(f.easy?.4:1)*(1+.35*Math.min(1,f.off))*dt}}
 /* a lost parcel drifting by */
 if(f.parOn&&!f.par&&f.t>f.parT){f.parOn=false;f.par={y:f.y>.5?rr(.12,.34):rr(.66,.88),t:5.5,g:0};E_(s,'parcel')}
 if(f.par){const q=f.par;q.t-=dt;if(Math.abs(q.y-f.hy)<f.h+.02)q.g+=dt*(has(m,'magn')?2:1);else q.g=Math.max(0,q.g-dt*.4);if(q.g>=T.parcelNeed){f.par=null;f.gotPar=1;E_(s,'gotParcel',q.y)}else if(q.t<=0){f.par=null;E_(s,'noParcel')}}
 f.best=Math.max(f.best,f.p);
 if(f.p>=1){if(f.lap<f.laps-1){f.lap++;if(FISH[f.i].id==='tue'&&!f.again)m.lap=Math.max(m.lap,f.lap);const tip=T.val[Math.min(7,FISH[f.i].sky)]*2;m.coins+=tip;m.st.coins+=tip;f.tip=tip;f.st='lap';f.lt=1.7;setLap(s,f);E_(s,'lap',f.lap)}else win(s)}
 else if(f.p<=0){if(f.tape){f.tape=0;f.p=.3;E_(s,'tape')}else if(f.easy){f.p=.02}else lose(s)}}
function slipUp(s,f){f.slips++;if(f.daisy){f.daisy=0;E_(s,'daisy');return}if(f.clean){f.clean=false;E_(s,'slip')}}
function win(s){const f=s.f,m=s.m,F=FISH[f.i],sh=f.sh;s.ph='show';s.t=0;const old=m.fish[F.id],nu=!old,tr=F.rar===5?-1:sh.tr,frac=F.rar===5?1:tr===0?1.12+.3*sh.u:sh.u;
 if(f.clean){m.row++;m.bestRow=Math.max(m.bestRow,m.row);m.st.clean++;count(s,'clean')}else m.row=has(m,'domi')&&!s.domi?(s.domi=1,m.row):0;if(f.clean)s.domi=0;
 const v=priceOf(F,frac,tr,f.clean,m),o=m.fish[F.id]||(m.fish[F.id]={n:0,best:0,cl:0,tr:0}),rec=!nu&&frac>o.best+.001;o.n++;o.best=Math.max(o.best,frac);if(f.clean)o.cl++;if(tr>=0)o.tr|=1<<tr;m.st.got++;
 for(let k=0;k<4;k++)m.pity[k]=k===tr?0:m.pity[k]+1;if(nu)m.dry[F.sky]=0;else if(F.sky===m.sky)m.dry[m.sky]++;let st=0;if(F.rar<5&&!s.long){st=1+(f.clean?1:0)+(nu?3:0)+(tr>=0?2:0);m.stir[m.sky]=Math.min(T.stir[m.sky],m.stir[m.sky]+st)}
 s.got={i:f.i,frac,size:sizeOf(F,frac),tr,clean:f.clean,v,nu,rec,row:m.row,par:f.gotPar,st};
 if(s.long){s.long.n++;s.long.coins+=v;m.coins+=v;m.st.coins+=v;m.long=Math.max(m.long,s.long.n)}
 else if(F.rar===5){const k=F.sky,first=!m.beat[k];m.beat[k]++;if(!first)m.again[k]++;m.tries[k]=0;m.lap=0;m.stir[k]=0;s.got.leg=1;s.got.firstLeg=first;m.coins+=v;m.st.coins+=v;if(first&&k<7){m.open=Math.max(m.open,k+2);m.req[Math.min(7,k+1)].on=1}if(!first)m.parcels++}
 else{m.basket.push([f.i,v]);count(s,'fish',F.id);count(s,'wx',m.wx);count(s,'hour',hourOf(m));if(tr>=0)count(s,'trait');if(grade(frac)>1)count(s,'size',F.id);count(s,'row',m.row);if(new Set(m.basket.map(b=>b[0])).size>=4)count(s,'mix',new Set(m.basket.map(b=>b[0])).size)}
 if(f.gotPar)m.parcels++;page(s,F.sky);s.sh=s.sh.filter(q=>q!==sh);E_(s,'win',s.got)}
function page(s,k){const m=s.m;if(pageFull(m,k)&&!m.kites.includes(9+k)){m.kites.push(9+k);E_(s,'page',k)}}
function lose(s){const f=s.f,m=s.m,F=FISH[f.i];m.st.lost++;m.row=has(m,'domi')&&!s.domi?(s.domi=1,m.row):0;s.sh=s.sh.filter(q=>q!==f.sh);if(F.rar===5&&!s.long){m.tries[F.sky]++}else if(!s.long)m.dry[m.sky]++;s.ph='lost';s.t=0;E_(s,'lose',f.i,f.gotPar);if(f.gotPar)m.parcels++}
/* after the look at what you got, or what you did not */
function next(s){const was=s.ph,g=s.got,b=s.boss;s.f=null;s.fl=null;s.got=null;s.ph='idle';s.t=0;s.boss=false;newSun(s);if(s.long){if(was==='show')longNext(s);else endLong(s);return}if(s.derby){derbyCast(s,was==='show'?points(g):0);return}
 if(was==='show')s.m.tut=s.m.tut<2?2:s.m.tut===2?3:s.m.tut;if(!b&&s.m.basket.length>=BASK[s.m.bask])E_(s,'full');fill(s)}

/* selling */
const mixOf=m=>new Set(m.basket.map(b=>b[0])).size;
function worth(m){const n=mixOf(m),v=m.basket.reduce((a,b)=>a+b[1],0);return Math.round(v*(1+T.mix*Math.max(0,n-1))*(has(m,'stamp')?1.2:1))}
function sell(s){const m=s.m,v=worth(m),n=m.basket.length;if(!n)return 0;m.coins+=v;m.st.coins+=v;m.basket=[];E_(s,'sold',v,n);return v}

/* letters */
function count(s,k,a){const m=s.m;m.req.forEach((q,g)=>{if(!q.on||q.i>=4)return;const Q=FOLK[g].q[q.i];if(Q[1]!==k||q.n>=Q[3])return;if((k==='fish'||k==='wx'||k==='hour'||k==='size'||k==='derby')&&Q[2]!==a)return;if(k==='row'||k==='mix'){if(a<=q.n)return;q.n=Math.min(Q[3],a)}else q.n++;E_(s,'letter',g,q.n>=Q[3])})}
const reqPay=(g,i)=>Math.round(T.val[g]*[5,7,9,14][i]);
function claim(s,g){const m=s.m,q=m.req[g],Q=FOLK[g].q[q.i];if(!Q||q.n<Q[3])return null;const r={coins:reqPay(g,q.i),parcel:q.i%2};m.coins+=r.coins;m.st.coins+=r.coins;m.parcels+=r.parcel;q.i++;q.n=0;const N=FOLK[g].q[q.i];if(N){if(N[1]==='row')q.n=Math.min(N[3],m.row);if(N[1]==='derby'&&m.derby[N[2]])q.n=1}return r}
const ready=(m,g)=>{const q=m.req[g],Q=FOLK[g].q[q.i];return!!(q.on&&Q&&q.n>=Q[3])};

/* parcels: a charm you do not have, or coins, or a jar of sun shower. A charm is certain by the third */
const PCH=.4;function openParcel(s){const m=s.m;if(m.parcels<1)return null;m.parcels--;const L=CHARMS.map((_,i)=>i).filter(i=>!m.charms.includes(i));m.pPity++;if(L.length&&(m.pPity>=3||R()<PCH)){const c=pick(L);m.charms.push(c);m.pPity=0;if(m.worn.length<slots(m))m.worn.push(c);return{charm:c}}
 if(R()<.25&&m.wx!=='g'){setWx(s,'g');return{jar:1}}const v=Math.round(T.val[m.open-1]*rr(2,5));m.coins+=v;m.st.coins+=v;return{coins:v}}

/* buying */
const LADDER={reel:[REEL,costReel],hoop:[HOOP,costHoop],bask:[BASK,costBask]},SHELF={rod:[RODS,'rods'],line:[LINES,'lines'],lure:[LURES,'lures']};
function price(m,k,i){if(LADDER[k]){const n=m[k]+1;return n<LADDER[k][0].length?LADDER[k][1](n):null}if(SHELF[k]){const[L,own]=SHELF[k];return m[own].includes(i)?null:L[i][1]}const t=TOOLS.find(q=>q[0]===k);return t&&!m[k]?t[2]:null}
const locked=(m,k,i)=>SHELF[k]?SHELF[k][0][i][2]>=m.open:LADDER[k]?false:TOOLS.find(q=>q[0]===k)[3]>=m.open;
function buy(s,k,i){const m=s.m,c=price(m,k,i);if(c===null||c>m.coins||locked(m,k,i))return false;m.coins-=c;if(LADDER[k])m[k]++;else if(SHELF[k]){m[SHELF[k][1]].push(i);m[k]=i}else m[k]=1;return true}
function use(s,k,i){if(s.m[SHELF[k][1]].includes(i)){s.m[k]=i;if(k==='lure')restock(s);return true}return false}
function wear(m,i){const a=m.worn.indexOf(i);if(a>=0)m.worn.splice(a,1);else{if(!m.charms.includes(i))return;if(m.worn.length>=slots(m))m.worn.shift();m.worn.push(i)}}

/* calling a legend */
function callLegend(s){const m=s.m,k=m.sky;if(!legendReady(m,k)||s.ph!=='idle')return false;const sh=shade(s,LEG[k].i,.8,.5);sh.tr=-1;sh.a=1;s.boss=true;s.fl={x:.85,sweet:false,sh};s.derby=null;startFight(s,0,{sh});s.f.st='lap';s.f.lt=2.6;E_(s,'legend',k,s.f.lap);return true}

/* the derby: five casts each. The other anglers are played by the computer */
const RIV=[['Bo',.5,.75],['Winnie',.62,.55],['The Admiral',.74,.4]];
const points=g=>Math.round(40+80*Math.min(1.4,g.frac)+25*(FISH[g.i].rar-1)+(g.clean?40:0)+(g.tr>=0?40*(g.tr+1):0));
function startDerby(s){const m=s.m;if(s.ph!=='idle')return;s.derby={k:m.sky,n:0,me:0,last:0,riv:RIV.map(r=>({n:r[0],p:0,last:0})),done:false};s.sh=[];fill(s);newSun(s);E_(s,'derby')}
function rivalCast(j,k){const[,sk,wild]=RIV[j],q=sk+k*.012;if(R()>q+.24)return 0;const c=KINDS[k][Math.min(4,Math.floor(Math.pow(R(),1.3)*5))];return Math.round(40+80*clamp(q*.75+(R()-.5)*wild,0,1.1)+25*(c.rar-1)+(R()<q*.8?40:0))}
function derbyCast(s,p){const d=s.derby;d.n++;d.last=p;d.me+=p;d.riv.forEach((r,j)=>{r.last=rivalCast(j,d.k);r.p+=r.last});fill(s);E_(s,'dcast',p);if(d.n>=5){d.done=true;const place=1+d.riv.filter(r=>r.p>d.me).length,first=!s.m.derby[d.k],pay=Math.round(T.val[d.k]*[0,9,5,3,1.5][place]*(first?1.4:1));s.m.coins+=pay;s.m.st.coins+=pay;let kite=0;if(place===1){s.m.derby[d.k]++;count(s,'derby',d.k);if(first&&!s.m.kites.includes(1+d.k)){kite=1+d.k;s.m.kites.push(kite)}}s.derby=null;s.dres={...d,place,pay,kite};if(s.m.basket.length>=BASK[s.m.bask])E_(s,'full');E_(s,'derbyEnd',s.dres)}}

/* the long line: one catch after another until one gets away */
function startLong(s){if(s.ph!=='idle')return;s.long={n:0,coins:0};longNext(s)}
function longNext(s){const m=s.m,n=s.long.n,k=Math.min(m.open-1,Math.floor(n/3)),K=FISH.filter(f=>f.rar<5&&f.sky<=m.open-1&&f.sky>=Math.max(0,k-1)&&f.sky<=k+1),sh=shade(s,pick(K).i,.8,.5);s.fl={x:.85,sweet:false,sh};startFight(s,0,{sh,noPar:1,liv:.92+n*.05,tough:.8*stats(m).rate/T.tough[FISH[sh.i].sky]*(1+n*.03),rule:n<3?'':pick(['','gust','fog','bolt','flow','ice','flip'].slice(0,Math.min(7,m.open)))});s.f.st='lap';s.f.lt=.9;E_(s,'longgo',n)}
function endLong(s){const l=s.long;s.long=null;s.lres=l;fill(s);E_(s,'longEnd',l)}

/* one step, 1/60 of a second */
function step(s,dt){s.t+=dt;s.T+=dt;const m=s.m;
 for(let i=s.sh.length-1;i>=0;i--){const q=s.sh[i];q.a=Math.min(1,q.a+dt*1.2);if(q.go){const w=s.fl;if(w&&(s.ph==='wait'||s.ph==='bite')){const tx=w.x-.035*q.dir,k=s.ph==='bite'?9:clamp(2.6-w.t,.5,2.4);q.dir=w.x>q.x?1:-1;q.x+=(tx-q.x)*Math.min(1,k*dt);q.y+=((s.ph==='bite'?.1:.17)-q.y)*Math.min(1,k*dt)}continue}q.x+=q.dir*q.sp*dt;if(q.x>.98)q.dir=-1;if(q.x<.16)q.dir=1;q.life-=dt;if(q.life<=0){q.a-=dt*2.4;if(q.a<=0){s.sh.splice(i,1)}}}
 if(s.ph==='idle'||s.ph==='charge'){if(!s.boss&&!s.long){if(m.tut>=2){time(s,dt);if(s.sh.length<4)fill(s)}s.sun.t+=dt}}
 if(s.ph==='charge'){const q=(s.t/T.sweep)%2;s.c=.06+.92*(q<1?q:2-q)}
 else if(s.ph==='fly'){if(s.t>=T.fly)land(s)}
 else if(s.ph==='wait'){time(s,dt);const w=s.fl;if(s.hold){w.held+=dt;if(w.held>.55&&m.tut>=2){w.sh.go=0;s.fl=null;s.ph='charge';s.t=0;s.c=.06;E_(s,'recast');return}}if(w.nib>0){w.nib-=dt;if(w.nib<=0){w.nib=0;w.t=rr(.45,1.1)}}else{w.t-=dt;if(w.t<=0){if(w.nibs>0){w.nibs--;w.nib=.34;E_(s,'nibble')}else{s.ph='bite';s.t=0;E_(s,'bite',w.sh.i)}}}}
 else if(s.ph==='bite'){if(s.t>T.bite*(m.tut<2?3.4:1)*(m.st.got<8?1.3:1))miss(s)}
 else if(s.ph==='fight'){time(s,dt);fight(s,dt)}}
/* END SIM */
/* ---------- drawing: tools. g is the canvas being drawn on */
let g=null;const INK='#2b2148',PAPER='#fff6e2',RED='#e8483b',BLUE='#2f6fb5',NAVY='#1f2a5a';
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const pathC=new Map(),PP=d=>{if(typeof d!=='string')return d;let p=pathC.get(d);if(!p)pathC.set(d,p=new Path2D(d));return p};
const ov=(x,y,rx,ry,r=0)=>{const p=new Path2D();p.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry===undefined?rx:ry),r,0,TAU);return p};
/* one painted shape: a base, a darker edge at the lower right, an ink line round it */
function S(d,base,shade,o={}){const p=PP(d);g.fillStyle=shade||base;g.fill(p);if(shade){g.save();g.clip(p);g.translate(o.sx===undefined?-4:o.sx,o.sy===undefined?-5:o.sy);g.fillStyle=base;g.fill(p);g.restore()}if(o.lw!==0){g.strokeStyle=o.ink||INK;g.lineWidth=o.lw||2.8;g.lineJoin=g.lineCap='round';g.stroke(p)}}
function F(d,c,a=1){const q=g.globalAlpha;g.globalAlpha=q*a;g.fillStyle=c;g.fill(PP(d));g.globalAlpha=q}
function L(d,c=INK,w=2.8,a=1){const q=g.globalAlpha;g.globalAlpha=q*a;g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(PP(d));g.globalAlpha=q}
function inside(d,f){g.save();g.clip(PP(d));f();g.restore()}
function at(x,y,r,k,f){g.save();g.translate(x,y);if(r)g.rotate(r);if(k!==1)g.scale(k,k);f();g.restore()}
/* faces. moods: n plain, x straining, z asleep, h happy, s sulky */
function eyes(x,y,gap,r,m='n',c=INK){for(const s of[-1,1]){const X=x+s*gap;
 if(m==='z')L(`M${X-r*1.2} ${y}q${r*1.2} ${r*1.3} ${r*2.4} 0`,c,r*.62);
 else if(m==='h')L(`M${X-r*1.2} ${y+r*.5}q${r*1.2} ${-r*2} ${r*2.4} 0`,c,r*.68);
 else if(m==='x'){F(ov(X,y,r*1.55),'#fff');L(ov(X,y,r*1.55),c,r*.42);F(ov(X-r*.35,y+r*.1,r*.7),c);L(`M${X-s*r*1.2} ${y-r*1.7}l${s*r*2.6} ${-r*.9}`,c,r*.55)}
 else{F(ov(X,y,r,r*1.18),c);F(ov(X-r*.32,y-r*.42,r*.36),'#fff');if(m==='s'){L(`M${X-s*r*1.5} ${y-r*.5}l${s*r*3} ${-r*.9}`,c,r*.62)}}}}
function mouth(x,y,w,m='n',c=INK){if(m==='x'){F(ov(x,y+w*.12,w*.42,w*.34),c);F(ov(x,y+w*.28,w*.24,w*.13),'#ef7d7d')}else if(m==='h'){F(`M${x-w*.6} ${y-w*.15}q${w*.6} ${w*1.1} ${w*1.2} 0z`,c);F(ov(x,y+w*.27,w*.25,w*.11),'#ef7d7d')}else if(m==='z')F(ov(x,y,w*.2,w*.16),c);else if(m==='s')L(`M${x-w*.5} ${y+w*.2}q${w*.5} ${-w*.55} ${w} 0`,c,w*.2);else L(`M${x-w*.5} ${y-w*.08}q${w*.5} ${w*.5} ${w} 0`,c,w*.2)}
const blush=(x,y,gap,r,c='#ff8f8f')=>{F(ov(x-gap,y,r,r*.68),c,.65);F(ov(x+gap,y,r,r*.68),c,.65)};
function face(x,y,gap,r,m,o={}){eyes(x,y,gap,r,m,o.c);if(o.b!==0)blush(x,y+r*1.7,gap*1.62,r*1.05,o.b);mouth(x,y+r*(o.d||1.9),r*2.3,m,o.c)}
const sulk=m=>m==='n'?'s':m;

/* ---------- the catches, each in a box from -50 to 50 */
const DRAW={
sock(m){S('M-14-44L16-42Q20-14 18 4Q34 12 38 26Q40 40 24 41Q2 42-12 30Q-20 20-17 4Z','#ff8a5c','#d9603d');inside('M-14-44L16-42Q20-14 18 4Q34 12 38 26Q40 40 24 41Q2 42-12 30Q-20 20-17 4Z',()=>{L('M-20-18L24-16M-20-6L24-4','#fff0cf',6);F('M22 24Q42 18 44 44L16 46Q16 30 22 24','#fff0cf');F('M-18 18Q-6 20-4 34L-20 40Z','#fff0cf')});S('M-17-46Q0-50 19-44L19-32Q0-37-17-34Z','#fff0cf','#e2c48e');L('M-9-44v8M0-45v8M9-44v8','#e2c48e',2);face(2,10,8,3.6,m);S('M18-30L36-24L32-10L14-16Z','#fff6e2',0,{lw:2});L('M20-22l10 3',RED,2.4)},
drizzle(m){for(const[x,y]of[[-20,30],[-4,38],[13,32],[26,40]])S(`M${x} ${y-9}q7 9 0 14q-7-5 0-14`,'#6db8e8','#3f86c4',{lw:2,sx:-1,sy:-1});S('M-34 20Q-50 16-46-2Q-44-16-28-16Q-24-38-2-36Q16-36 22-22Q42-24 45-4Q48 18 30 20Z','#a9b6cf','#7c89ab');F('M-24-12Q-18-28-4-29','#fff',.0);L('M-22-14Q-17-27-4-28','#d6deee',4);face(-2,-4,12,4.4,sulk(m));L('M-20-13l9 3M16-13l-9 3',INK,m==='n'?2.6:.01)},
plane(m){S('M-46 6L46-34L18 30L-2 14Z','#ffffff','#cfd9ea');S('M46-34L-2 14L-6 36L8 22Z','#dfe7f3','#a9b8d3');L('M46-34L-2 14',INK,2.4);inside('M-46 6L46-34L18 30L-2 14Z',()=>{for(let i=0;i<7;i++)L(`M${-40+i*12} -20l20 60`,'#8fc0ea',1.2,.8);L('M-20-20l22 60','#ef6a5c',1.6,.8)});at(6,-2,-.36,1,()=>face(0,0,8,3.3,m));L('M22 10l8 8M30 10l-8 8',RED,2.6)},
kite(m){L('M0 34Q10 44-4 50','#e8483b',2.6);S('M0-46L32-8L0 34L-32-8Z','#ffd056','#e39a26');inside('M0-46L32-8L0 34L-32-8Z',()=>{F('M0-50L40-8H0Z','#ef5e4b');F('M0-8H-40L0 40Z','#3aa3a0')});L('M0-46V34M-32-8H32',INK,2);L('M0-46L32-8L0 34L-32-8Z');face(0,-8,9,3.8,m);for(const[x,y,c]of[[4,42,'#3aa3a0'],[-3,49,'#ffd056']])S(`M${x} ${y}l-9-5v9zl9-5v9z`,c,0,{lw:2})},
beam(m){const d='M-44-30L-20-44L6-8Q10-2 18-3L46-4L44 24L8 26Q-8 26-18 12Z';g.save();S(d,'#ffe37a','#f5b63c');inside(d,()=>{L('M-36-38L-4 10Q2 16 12 16L50 14','#fff8d0',7)});g.restore();for(const[x,y]of[[-32,14],[-12,34],[26,-24],[30,38]])L(`M${x-5} ${y}h10M${x} ${y-5}v10`,'#ffb02e',3);face(2,8,9,3.9,m,{c:'#7a3b12'})},
yawn(m){S('M-40 22Q-54 8-44-8Q-48-30-26-32Q-18-50 4-46Q22-50 30-32Q50-30 47-8Q56 10 40 22Q20 30 0 27Q-22 31-40 22Z','#7f86b8','#545a92');L('M-28-26Q-20-40-4-39M8-38Q22-40 26-26','#a9b0da',4);S('M-6 26L-16 42L-7 41L-13 50L8 36L-1 37L7 26Z','#ffd34f','#f09a2a',{lw:2.4,sx:-1,sy:-1});eyes(0,-12,17,4.6,m==='n'?'z':m);if(m==='x'){mouth(0,6,16,'x')}else{F(ov(0,9,12,m==='z'?6:10),INK);F(ov(0,14,8,4),'#ef7d7d');S('M-8 1h5l-1 5h-4zM3 1h5v5h-4z','#fff',0,{lw:.01})}blush(0,0,28,5);at(18,-38,.2,1,()=>{S('M-12 4L-8-10H8L12 4Z','#fff6e2','#ddc79c',{lw:2});F(ov(-12,5,4),'#fff')})},

peg(m){for(const s of[-1,1]){L(`M${s*18} 14l${s*16} 8l${s*2} 12M${s*14} 18l${s*10} 12l0 10`,INK,3.6);S(`M${s*22}-6q${s*14}-2 ${s*16}-18q${s*8} 6 ${s*4} 16q${s*-6} 10 ${s*-18} 10z`,'#ff7a5c','#cf4d38',{lw:2.4,sx:-2,sy:-2})}S('M-22-22Q-22-40-10-40L-6 24Q-20 26-22 12ZM22-22Q22-40 10-40L6 24Q20 26 22 12Z','#ffcf87','#d99449');S('M-24-10H24V2H-24Z','#9fb3c8','#6f86a3',{lw:2.4,sx:-1,sy:-2});face(0,12,11,3.8,m)},
bubble(m){F(ov(0,0,40),'#bdeefa',.5);F(ov(8,10,30),'#e9b8f0',.35);L(ov(0,0,40),INK,2.6);L('M-28-14Q-22-28-8-31','#fff',6);F(ov(-30,-4,3),'#fff');L('M12 33Q28 26 33 10','#ffd1ef',4);eyes(0,-2,13,4.2,m==='n'?'z':m);L('M-19-13q6-5 12-1M7-14q6-4 12 1',INK,2.6);mouth(0,14,9,m==='n'?'s':m);S('M8-40L12-54L-2-49L-14-56L-12-41Z','#ffd34f','#e39a26',{lw:2.2,sx:-1,sy:-1})},
button(m){for(const[x,y,c,d,k]of[[-19,-10,'#4fb6a8','#2b8379',1],[20,12,'#f2698a','#bd3f63',.92]])at(x,y,0,k,()=>{S(ov(0,0,25),c,d);L(ov(0,0,18),d,2);for(const[a,b]of[[-6,-9],[6,-9]])F(ov(a,b,2.6),INK);face(0,3,7,3,m,{b:0})});L('M-13-19Q6-34 14-2','#fff',2.6)},
cloth(m){const d='M-46-10Q-24-30 0-16Q24-2 46-20Q50 6 42 22Q32 14 26 26Q18 16 8 27Q0 16-10 26Q-18 14-28 24Q-34 12-44 18Z';S(d,'#ffffff','#d7dfef');inside(d,()=>{for(let i=-5;i<6;i++){F(`M${i*18-4}-40h8v80h-8z`,'#ef5a4c',.55);F(`M-60 ${i*16-4}h120v7h-120z`,'#ef5a4c',.5)}F(ov(26,2,7,5),'#a56a38',.85);F(ov(33,9,3),'#a56a38',.85)});L(d);face(-4,-2,12,4.4,m)},
shirt(m){S('M-14-38L-46-22L-38 0L-24-6L-24 40H24L24-6L38 0L46-22L14-38Q0-28-14-38Z','#79c7e8','#4a93bd');S('M-14-38Q0-30 14-38L8-24L0-31L-8-24Z','#fff6e2','#d8c7a0',{lw:2.2,sx:-1,sy:-1});L('M0-26V40','#3c7ba5',2);for(const y of[-10,26])F(ov(0,y,2.4),'#fff');S('M8 14h12v12q-6 4-12 0z','#5fb0d6',0,{lw:2});eyes(0,-6,12,4.2,sulk(m));mouth(0,8,12,sulk(m));L('M-18-15l10 3M18-15l-10 3',INK,2.8)},
sheet(m){const d='M-48 14Q-44-34-6-42Q34-46 48 8Q40 4 36 16Q28 8 22 22Q14 12 6 28Q-2 16-12 30Q-20 16-30 26Q-36 12-48 14Z';S(d,'#fdfdff','#bcc6e6');inside(d,()=>{for(const[x,y]of[[-28,-10],[-10,-28],[14,-30],[30,-6],[-34,10],[16,8],[-8,14]])at(x,y,.3,1,()=>{F(ov(0,-3,3),'#8bb7ef',.7);F(ov(-3,1,3),'#8bb7ef',.7);F(ov(3,1,3),'#8bb7ef',.7);F(ov(0,0,1.8),'#ffd34f')})});L('M-30-20Q-22-34-8-36','#fff',4);F(ov(-12,-10,6,9),INK);F(ov(12,-12,6,9),INK);F(ov(-13,-13,2,3),'#fff');F(ov(11,-15,2,3),'#fff');F(ov(1,6,m==='x'?8:5,m==='x'?9:6),INK);blush(0,2,24,5);for(const s of[-1,1])S(`M${s*34-3} -30h6l-1 14h-4z`,'#ffcf87','#d99449',{lw:2,sx:-1,sy:-1})},

dust(m){S('M-12-22Q-26-52-14-50Q-4-48-3-24ZM8-24Q8-52 20-50Q30-46 16-20Z','#b9a6c9','#8c779f');let d='M36 8';for(let i=1;i<=22;i++){const a=i/22*TAU,r=i%2?40:32;d+=`L${(Math.cos(a)*r*.95).toFixed(1)} ${(8+Math.sin(a)*r*.86).toFixed(1)}`}S(d+'Z','#cdbcd9','#9b86ae',{lw:2.6});L('M-24 24l8-4M20 28l-6-6M-2 34l2-7','#8c779f',2.4);face(0,4,12,4.4,m);S('M-3 11h6l-3 4z','#f28aa0',0,{lw:1.4});L('M24-10l10-10','#fff',2.2,.7)},
key(m){S('M-8-2L38-4L38 14L30 14L30 6L24 6L24 14L16 14L16 6L-8 6Z','#e7b23c','#b57c1c',{lw:2.6,sx:-1,sy:-2});S('M-22-26A28 28 0 1 1-22.1-26Z','#ffd766','#cf9428');F(ov(-34,-12,4),INK);F(ov(-14,-12,4),INK);face(-22,2,9,3.8,m);L('M-38 20Q-46 34-32 40','#e8483b',2.6);S('M-34 36l16 2l-2 12l-16-3z','#fff6e2',0,{lw:2});L('M-31 42l8 1','#2f6fb5',2)},
brolly(m){L('M0-4V36Q0 46-9 45Q-15 44-14 37',INK,5.4);L('M0-4V36Q0 46-9 45Q-15 44-14 37','#c98a4b',2.4);const d='M-46 4Q-42-38 0-40Q42-38 46 4Q38-4 30 4Q22-5 14 4Q7-4 0 4Q-7-4-14 4Q-22-5-30 4Q-38-4-46 4Z';S(d,'#e85a7a','#b0365a');inside(d,()=>{F('M-14 4Q-14-30 0-42Q14-30 14 4Z','#ffd0da',.9);F('M46 4Q42-38 0-42Q30-26 30 4Z','#b0365a',.5)});L(d);L('M0-40v-7',INK,4);face(0,-14,10,4,m)},
name(m){L('M-22-22Q0-52 22-22','#3d6bb0',4);S('M-44-24H44Q48-24 48-18V24Q48 30 42 30H-42Q-48 30-48 24V-18Q-48-24-44-24Z','#ffffff','#cdd6ea');inside('M-44-24H44Q48-24 48-18V24Q48 30 42 30H-42Q-48 30-48 24V-18Q-48-24-44-24Z',()=>F('M-50-26H50V-9H-50Z','#e8483b'));L('M-26-17h10M-10-17h22M18-17h8','#fff',3.4);L('M-34 22q6-5 12 0t12 0','#8a94b8',2.4);L('M2 22h32','#c3cbe2',2.4);face(0,2,12,4,m)},
specs(m){L('M-40-8Q-50-20-38-28M40-8Q50-20 38-28',INK,4);for(const s of[-1,1]){F(ov(s*21,0,19),'#d9f3f7',.85);F(`M${s*21-10} -8l8-6l-6 18z`,'#fff',.8);L(ov(s*21,0,19),INK,7);L(ov(s*21,0,19),'#a05a3c',3.4)}L('M-4-3Q0-8 4-3',INK,6);L('M-4-3Q0-8 4-3','#a05a3c',2.6);eyes(0,2,21,5,m);mouth(0,24,12,m);for(const s of[-1,1])S(`M${s*8} -26q${s*14}-10 ${s*24} 0q${s*-12}-3 ${s*-24} 0z`,'#f3f0ff','#b9b0d6',{lw:2,sx:0,sy:-1})},
robe(m){for(const x of[-26,20])S(`M${x} 38h8v9h-8z`,'#7a4a2c','#54301b',{lw:2.4});S('M-36-36H36V40H-36Z','#b9744a','#84492b');S('M-42-46Q0-54 42-46V-34H-42Z','#d08f5c','#94582f',{lw:2.6,sx:-1,sy:-3});if(m==='x'){F('M-28-28H28V34H-28Z','#2b2148');for(const[x,c]of[[-18,'#4fb6a8'],[-6,'#f2698a'],[8,'#ffd056']])F(`M${x}-26q9 6 7 30h-12q-1-22 5-30`,c,.8);S('M-36-30L-48-22V34L-36 36Z','#c98455','#94582f');S('M36-30L48-22V34L36 36Z','#c98455','#94582f');eyes(0,8,10,5,'x');mouth(0,22,12,'x')}else{L('M0-34V40',INK,2.8);for(const s of[-1,1]){L(`M${s*7} -24h${s*22}v52h${s*-22}z`,'#94582f',2.6);F(ov(s*5,8,3),'#ffd34f')}eyes(0,-6,16,5,m);mouth(0,16,14,sulk(m));blush(0,6,25,5)}L('M-22 40l-4-12q-3-8 6-6l4 16','#e85a7a',4)},

clap(m){S('M-30 14Q-46 8-40-8Q-38-24-20-22Q-10-40 8-34Q28-38 32-18Q48-12 42 4Q40 16 26 16Z','#8e7cc3','#61509b');L('M-20-16Q-12-30 4-28','#b9abdf',4);face(0,-6,12,4.6,m==='n'?'h':m);for(const s of[-1,1])S(`M${s*16+4} 16l-9 14h7l-6 14l17-19h-8l7-9z`,'#ffd34f','#f09a2a',{lw:2.2,sx:-1,sy:-1});L('M-46-28l-6-5M46-26l6-6M0-44v-7','#ffd34f',3.4)},
hen(m){S('M-34 0Q-46-16-44-30Q-30-26-24-14Q-10-24 10-20Q14-42 28-38Q42-34 38-14Q40 22 8 26Q-24 28-34 0Z','#e6f3fb','#a7c4dc');S('M18-36q-2-12 6-10q2-8 8-3q8-2 6 10z','#ff6a5c','#cf3f38',{lw:2.2,sx:-1,sy:-1});S('M39-20l12 4l-12 6z','#ffb63c','#e08a1c',{lw:2.2,sx:-1,sy:-1});S('M-18-2Q-2-12 8 2Q-2 18-20 10Z','#ffffff','#bcd4e6',{lw:2.2});eyes(28,-22,5,3.2,m);F(ov(33,-14,3.4,2.4),'#ff8f8f',.7);L('M-6 26l-3 10M8 26l3 10',INK,3);for(const[x,y]of[[-28,38],[0,43],[26,36]])S(ov(x,y,6,7),'#ffffff','#a9d3ee',{lw:2,sx:-1,sy:-1})},
fork(m){S('M-5-2L-8 42Q0 50 8 42L5-2Z','#c9d6e6','#8b9cb8',{lw:2.6});const d='M-24-46L-14-46L-16-24L-6-24L-6-48L5-48L5-24L14-24L16-46L26-45Q28-12 12-2H-12Q-28-14-24-46Z';S(d,'#eef4fb','#a5b5cf');face(0,-12,9,3.8,m,{d:1.8});S('M30-30L20-8L28-9L22 8L42-15L33-14L40-30Z','#ffd34f','#f09a2a',{lw:2.3,sx:-1,sy:-1});S('M-30-6L-40 12L-32 11L-38 26L-20 6L-28 7L-22-6Z','#ffd34f','#f09a2a',{lw:2.3,sx:-1,sy:-1})},
glass(m){S('M-28 30Q0 20 28 30L34 46H-34Z','#a7633d','#75401f');S(ov(0,-4,38),'#d9a441','#a06f1d');S(ov(0,-4,30),'#fff6e2','#e2cf9f',{lw:2.4});for(let i=0;i<9;i++){const a=Math.PI*(.85+i*.1625);L(`M${Math.cos(a)*27} ${-4+Math.sin(a)*27}L${Math.cos(a)*23} ${-4+Math.sin(a)*23}`,INK,2)}L('M0 0L-17-17',RED,3.6);F(ov(0,-1,3.4),INK);eyes(0,2,12,4.2,sulk(m));mouth(0,12,13,sulk(m));L('M-19-7l10 4M19-7l-10 4',INK,3)},
cat(m){L('M30 22Q52 22 46-2Q44-12 38-8',INK,10);L('M30 22Q52 22 46-2Q44-12 38-8','#5a4c8f',5);let d='M-30-14L-34-44L-14-30';for(let i=0;i<4;i++)d+=`L${-8+i*6} ${i%2?-31:-37}`;d+='L34-44L30-14L40-8L32 0L41 8L32 14L36 26L24 26L20 38L8 30L0 40L-8 30L-20 38L-24 26L-36 26L-32 14L-41 8L-32 0L-40-8Z';S(d,'#7a68b8','#4e3f86');F('M-29-36l8 7l-7 6zM29-36l-8 7l7 6z','#f2a0c0');eyes(0,-6,13,5.4,m,'#241a40');F('M-3 4h6l-3 4z','#f2a0c0');mouth(0,12,9,m);L('M-18 6l-18-3M-18 10l-17 4M18 6l18-3M18 10l17 4','#d9cff5',2);for(const[x,y]of[[-44,-26],[45,-30],[-42,34]])L(`M${x} ${y}l5-6l1 7l6-5`,'#ffd34f',3)},
aunt(m){const c=['#6f7fb8','#8b98cc','#a5b0dc','#8b98cc','#6f7fb8'];const W=[46,38,29,20,11];for(let i=4;i>=0;i--)S(ov(i%2?3:-3,-26+i*17,W[i],i<1?16:12),c[i],'#4a5790',{sx:-3,sy:-4});for(let i=0;i<4;i++)L(`M${-W[i]*.7} ${-22+i*17}q${W[i]*.7} 9 ${W[i]*1.3} 0`,'#dbe2f8',2.6,.8);eyes(-3,-24,15,5,m);mouth(-3,-10,13,m==='n'?'h':m);blush(-3,-14,26,5);S('M-34-40Q-4-52 28-40L20-38Q12-60-6-58Q-22-56-24-39Z','#e85a7a','#b0365a',{lw:2.4,sx:-1,sy:-2});S(ov(12,-48,6),'#ffd34f','#e39a26',{lw:2,sx:-1,sy:-1});L('M-18-20q0-8 8-8M4-28q8 0 8 8',INK,.01);S('M34-6q12-2 14 8l-12 2z','#e85a7a','#b0365a',{lw:2.2,sx:-1,sy:-1})},

card(m){S('M-6-36L38-30L36 34L-6 40Z','#cfe9ea','#94bcc4');S('M-42-28L-4-37V40L-42 32Z','#fff0cf','#dcb985');for(const[x,h,c]of[[-34,14,'#e8483b'],[-24,18,'#2f8f8a'],[-14,15,'#f2a53a']]){S(`M${x-3} ${16-h}h6v${h}h-6z`,c,0,{lw:1.8});F(ov(x,12-h,2.4,3.6),'#ffb63c')}S('M-40 16H-7V28L-40 26Z','#f2a0b4','#c96b84',{lw:2.2,sx:0,sy:-3});face(15,-4,9,3.9,m);L('M4 22q10 4 22 0','#5d95a0',2.4);L('M42-38q-4 8 2 12M48-20q-6 4-2 10','#e8483b',2.6)},
snail(m){S('M-44 34Q-48 16-32 14Q-20 12-14 22L38 20Q50 24 46 36Z','#ffd9a0','#dba463');S('M-16-20L36-24L40 24L-12 26Z','#fff6e2','#dcc79a');L('M-16-20L12 6L36-24',INK,2.4);for(let i=0;i<4;i++)L(`M${-13+i*13} 25l5 0`,i%2?BLUE:RED,3.4);S(ov(12,3,6),'#e8483b','#ab2b25',{lw:2,sx:-1,sy:-1});L('M-38 14l-4-14M-28 13l2-13',INK,3);F(ov(-42,-2,4),INK);F(ov(-26,-2,4),INK);F(ov(-43,-3.4,1.3),'#fff');F(ov(-27,-3.4,1.3),'#fff');mouth(-34,23,8,m);F(ov(-24,24,3.4,2.4),'#ff8f8f',.7);if(m==='x')L('M-46-10l8 4M-22-10l-8 4',INK,2.4)},
balloon(m){L('M0 32Q10 40-2 50',INK,2.4);S('M0 26Q-34 8-32-16Q-28-46 0-46Q28-46 32-16Q34 8 0 26Z','#ef5a4c','#b3322f');S('M-6 33L0 25L6 33Z','#ef5a4c',0,{lw:2.4});L('M-20-20Q-17-34-5-37','#ffc4b8',5.4);face(0,-10,11,4.4,m,{b:'#ffb0a0'})},
echo(m){for(const[r,a]of[[46,.25],[36,.45],[26,.8]]){F(ov(0,0,r,r*.9),'#8fd6d2',a);L(ov(0,0,r,r*.9),INK,2.2,.35+a*.6)}S(ov(0,0,24,22),'#c9f3ee','#7cc4c0');eyes(0,-7,9,3.6,m);F(ov(0,6,m==='x'?9:7,m==='x'?9:7),INK);F(ov(0,10,4.4,3),'#ef7d7d')},
pigeon(m){L('M-6 32l-2 12M8 32l2 12','#e85a5a',4);S('M-40 6Q-28-6-20-20Q-16-42 4-42Q24-40 22-18Q36 0 26 22Q12 38-10 32Q-20 28-24 18Z','#93a3c4','#66769d');F('M-18-14Q2-4 23-14Q24-6 20 0Q0 8-20-4Z','#74c2a2',.9);S('M-16 6Q4-4 18 8Q10 26-10 22Z','#b7c3dc','#7f8fb4',{lw:2.4});S('M18-28l14 4l-13 5z','#ffb63c','#e08a1c',{lw:2.2,sx:-1,sy:-1});eyes(6,-27,8,3.8,sulk(m));L('M-4-35l8 3M20-35l-7 3',INK,2.6);L('M34 34V-8',INK,3.4);S('M20-22H50V-2H20Z','#fff6e2','#ddc79c',{lw:2.4});L('M26-15h18M26-9h12',RED,2.8)},
sender(m){S('M-14-30Q-46-44-54-10Q-40-10-34 4L-20 20ZM14-30Q46-44 54-10Q40-10 34 4L20 20Z','#ffe9c2','#d0a869');L('M-46-22l10 6M-40-30l8 8M46-22l-10 6M40-30l-8 8',RED,3);L('M0 28Q6 40-4 50',INK,5);L('M0 28Q6 40-4 50',BLUE,2);S('M-30-34H30V30H-30Z','#fff6e2','#dcc79a');for(let i=0;i<6;i++){L(`M${-27+i*11}-34l5 0`,i%2?BLUE:RED,4);L(`M${-27+i*11} 30l5 0`,i%2?RED:BLUE,4)}L('M-30-34L0-6L30-34',INK,2.6);eyes(0,2,13,5,sulk(m));mouth(0,17,15,sulk(m));S('M12-30h14v16h-14z','#4fb6a8','#2b8379',{lw:2,sx:-1,sy:-1});g.save();g.globalAlpha*=.8;at(-16,20,-.25,1,()=>{L('M-11-5h22v10h-22z',RED,2.2);L('M-7 0h14',RED,2.2)});g.restore()},

mitten(m){L('M-14-42Q-34-60-44-34M20-42Q40-56 48-30','#e8483b',2.8);S('M-18-30Q-20-46 2-46Q24-46 24-28L26-2Q46-12 44 6Q42 22 24 26Q20 42 0 42Q-22 42-22 18Z','#3fa3a8','#24737c');S('M-22-44H26V-28H-22Z','#fff6e2','#d8c49b',{lw:2.6,sx:-1,sy:-3});L('M-14-42v12M-4-42v12M6-42v12M16-42v12','#d8c49b',2.4);L('M-16 28l6 6l6-6l6 6l6-6l6 6','#fff6e2',3);face(0,2,11,4.4,m)},
cocoa(m){L('M-14-34q-6-6 0-12M2-36q-6-6 0-13M16-34q-6-6 0-12','#fff',3.4,.9);S('M26-12Q50-14 46 8Q42 24 22 20',PAPER,0,{lw:8});L('M26-12Q50-14 46 8Q42 24 22 20','#ff8a5c',3.6);S('M-34-24H30L26 30Q22 40 10 40H-14Q-26 40-30 30Z','#ff8a5c','#cc5a38');S(ov(-2,-24,32,9),'#8a5236','#6a3a22',{lw:2.6,sx:0,sy:-3});S('M-20-34h13v11h-13zM0-33h13v11h-13z','#fffaf0','#e4d5c0',{lw:2,sx:-1,sy:-2});for(const x of[-13.5,6.5]){F(ov(x-2.6,-29,1),INK);F(ov(x+2.6,-29,1),INK)}L('M-28 22Q-2 30 26 22','#ffd9b8',3);face(-2,2,12,4.4,m)},
flakes(m){for(const[x,y]of[[-22,-12],[22,14]])at(x,y,.2,1,()=>{for(let i=0;i<6;i++){g.save();g.rotate(i*TAU/6);L('M0 0V-27M0-18l-6-6M0-18l6-6',INK,6.4);g.restore()}for(let i=0;i<6;i++){g.save();g.rotate(i*TAU/6);L('M0 0V-27M0-18l-6-6M0-18l6-6','#d5f0fb',3);g.restore()}S(ov(0,0,14),'#ffffff','#b2dcef',{lw:2.4,sx:-2,sy:-2});at(0,0,-.2,1,()=>face(0,-2,5.4,2.6,m))})},
snowy(m){S(ov(0,22,30,25),'#ffffff','#b9d3ea');S(ov(0,-12,22,20),'#ffffff','#c2d9ec');S('M-20 3Q0 12 20 3L22 11Q0 20-20 11Z','#e8483b','#ab2b25',{lw:2.4,sx:-1,sy:-2});S('M12 12l12 16l-10 3l-8-16z','#e8483b','#ab2b25',{lw:2.4,sx:-1,sy:-2});S('M-22-26H22V-31H15V-48H-15V-31H-22Z','#3d3566','#28214a',{lw:2.4});L('M-15-34H15','#4fb6a8',4);L('M-28 16L-46 2M-40 7l-8 2M28 16L46 6M41 9l4 7',INK,3.6);face(0,-14,8,3.8,m);L(ov(0,-6,3),'#b9d3ea',1.6);for(const y of[24,34])F(ov(0,y,2.8),INK)},
scarf(m){const d='M-34-26Q-10-44 8-28Q24-14 2-6Q-28 4-12 18Q8 32 40 20';L(d,INK,25);L(d,'#e8483b',19);g.save();g.setLineDash([9,13]);g.lineCap='butt';g.strokeStyle='#fff0cf';g.lineWidth=19;g.stroke(PP(d));g.restore();for(let i=0;i<4;i++)L(`M42 ${12+i*5.4}l9 ${-1+i}`,INK,3);S(ov(-32,-24,16,15),'#ef6a55','#b3322f');face(-33,-26,6.4,3.4,m)},
jan(m){S('M-46 34Q-54-6-26-24Q-20-46 4-46Q28-44 30-22Q56-4 48 34Q24 46 0 44Q-26 46-46 34Z','#8fb6da','#5a83b0');S('M-26-2Q-34 30-8 42Q0 46 10 42Q34 30 28-2Q12 6 1 4Q-14 6-26-2Z','#ffffff','#c4dbee');L('M-12 14q-4 12 2 20M4 14q-2 14 2 22M18 12q2 12-6 22','#c4dbee',2.6);S('M-12 4L-15 25L-6 8ZM14 4L18 25L8 8Z','#fff6e2','#d8c49b',{lw:2.2,sx:-1,sy:-1});eyes(1,-14,13,4.4,m==='n'?'s':m);S(ov(1,-3,8,6),'#f2a0a0','#c96f78',{lw:2.4,sx:-1,sy:-2});S('M-24-30Q0-40 26-30L22-38Q14-56-2-54Q-20-54-22-38Z','#e8483b','#ab2b25',{lw:2.6});S(ov(2,-54,7),'#fff','#c4dbee',{lw:2.4,sx:-1,sy:-1});L('M-24-31Q0-41 26-31','#fff6e2',5);S('M-50 20q-8 14 8 18l10-10z','#8fb6da','#5a83b0',{lw:2.4});S('M52 20q8 14-8 18l-10-10z','#8fb6da','#5a83b0',{lw:2.4})},

cake(m){S(ov(0,-30,40,7),'#e6eef8','#a9b8d3',{lw:2.6,sx:0,sy:-2});S('M-30-26H30L26 0H-26Z','#ffe0a6','#dba85c');S('M-24 2H24L20 24H-20Z','#ffe0a6','#dba85c');S('M-30-26H30L29-16q-5 8-10 0q-5 9-10 0q-5 8-10 0q-5 9-10 0q-5 7-18 0z','#f59ab6','#cc6688',{lw:2.4,sx:0,sy:-2});S('M-24 2H24L23 9q-6 7-11 0q-6 8-12 0q-6 7-12 0q-6 6-12 0z','#fff6e2','#ddc79c',{lw:2.4,sx:0,sy:-2});at(0,2,Math.PI,1,()=>{});face(0,-6,9,3.6,m,{d:-2.6});for(const x of[-12,0,12]){L(`M${x} 24v12`,x?BLUE:RED,3.6);S(`M${x-4} 36q4 14 8 0z`,'#ffb63c',0,{lw:1.8})}},
bat(m){S('M-14-6Q-30-34-50-20Q-44-10-46 6Q-36 0-32 12Q-24 4-14 14ZM14-6Q30-34 50-20Q44-10 46 6Q36 0 32 12Q24 4 14 14Z','#6c5aa8','#46377a');S('M-13-22L-16-42L-3-30H3L16-42L13-22Q22-10 18 8Q14 30 0 32Q-14 30-18 8Q-22-10-13-22Z','#8a77c4','#5a4994');F(ov(0,14,10,12),'#c8bbea',.8);face(0,-10,8,4,m);S('M-5 2l2.4 6l2.6-6zM1 2l2.4 6l2-6z','#fff',0,{lw:.01});L('M-5 32v7M5 32v7',INK,3)},
frown(m){const a='M-44-28Q0 40 44-28';for(const[c,w,o]of[[INK,37,0],['#e85a5a',32,0],['#ffb24a',24,1.5],['#ffe37a',16,3],['#6cc7a8',9,4]])at(0,-o,0,1,()=>L(a,c,w));for(const s of[-1,1])S(`M${s*44-16}-26q-6-14 8-15q8-10 17 0q13 0 9 14q-8 8-34 1z`,'#ffffff','#c5d2ea',{lw:2.6});eyes(0,-2,11,4,sulk(m),INK);mouth(0,11,12,sulk(m))},
shoe(m){S('M-34-20Q-30-34-14-32L-4-12Q8-2 28 0Q46 2 46 16V24H-34Z','#c0392f','#8a2320');S('M-36 24H47V31Q46 36 38 36H26L22 31H-14V40H-36Z','#4a3a2c','#2e2218',{lw:2.4});L('M-4-12l-12 8M4-6l-9 9M12-3l-6 9','#fff0cf',3.6);S('M-16-34q-14-14-16 0q-6 10 16 2q4-14 14-12q8 8-10 14z','#ffd34f','#e39a26',{lw:2.2,sx:-1,sy:-1});face(20,12,8,3.6,m,{b:'#ff9a80'});L('M-46-8l-5-4M-46 6h-6M48-12l5-4','#ffd34f',3.4)},
fish(m){S('M22 0L46-22Q40 0 46 22Z','#ff9b45','#d56a20');S('M-6-26Q8-44 20-22Z','#ff9b45','#d56a20',{lw:2.4});S('M-44 2Q-30-28 0-26Q24-22 30 0Q22 24-2 27Q-30 28-44 2Z','#ffb35c','#e07a2a');inside('M-44 2Q-30-28 0-26Q24-22 30 0Q22 24-2 27Q-30 28-44 2Z',()=>{F('M-6-30Q6 0-6 32L6 32Q18 0 6-30Z','#fff6e2');F('M20-30Q28 0 20 30L30 30V-30Z','#fff6e2',.8)});L('M-44 2Q-30-28 0-26Q24-22 30 0Q22 24-2 27Q-30 28-44 2Z');S('M2 6Q14 4 16 16Q6 18 2 6Z','#ff9b45','#d56a20',{lw:2.2});if(m==='z'||m==='h')eyes(-22,-4,.1,5,m);else{F(ov(-22,-5,7),'#fff');L(ov(-22,-5,7),INK,2.4);F(ov(m==='x'?-25:-23,-5,3.2),INK)}mouth(-33,8,8,m==='n'?'x':m);for(const[x,y,r]of[[-44,-24,4],[-36,-36,3],[-48,-12,2.4]])L(ov(x,y,r),'#bfe8f5',2.2)},
lamp(m){L('M0 34V50',INK,5);L('M0 34V50','#ffd34f',2.2);for(const s of[-1,1]){L(`M0 14Q${s*16} 34 ${s*24} 6Q${s*34} 30 ${s*44} 0`,INK,8);L(`M0 14Q${s*16} 34 ${s*24} 6Q${s*34} 30 ${s*44} 0`,'#ffd766',4)}for(const x of[-44,-24,0,24,44]){const y=x===0?-24:Math.abs(x)===24?-6:-10;S(`M${x-5} ${y+12}h10v-12h-10z`,'#fffaf0','#e4d5c0',{lw:2,sx:-1,sy:-1});F(ov(x,y-7,8,11),'#ffb63c',.35);S(`M${x} ${y-18}q8 11 0 17q-8-6 0-17`,'#ffd34f','#ff8a3c',{lw:1.8,sx:-1,sy:1})}S(ov(0,14,21,20),'#ffe08a','#cf9428');face(0,10,9,4.4,m);for(const x of[-34,-14,14,34])S(`M${x} 26q5 8 0 13q-5-5 0-13`,'#cfeef8','#86bede',{lw:1.8,sx:-1,sy:-1})},

wish(m){const s=r=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*TAU/10,q=i%2?r*.52:r;d+=(i?'L':'M')+(Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q+3).toFixed(1)}return d+'Z'};S(s(46),'#ffe37a','#f0a93a');at(20,18,.3,1,()=>{S('M-9-8H9V8H-9Z','#79c7e8','#4a93bd',{lw:2,sx:-1,sy:-1});L('M-12-5h5M-12 3h5M7-5h5M7 3h5',INK,1.8)});face(-2,0,10,4.4,m);L('M-42-30l-4-6M40-32l5-6','#fff',3)},
minute(m){for(const s of[-1,1]){S(ov(s*17,-33,10,8,s*.5),'#ffd056','#d08a22',{lw:2.4,sx:-1,sy:-2});L(`M${s*16} 28l${s*6} 12`,INK,4.4)}L('M0-36v-8',INK,4);S(ov(0,0,34),'#ef5a4c','#b3322f');S(ov(0,0,26),'#fffaf0','#e4d5c0',{lw:2.4});for(let i=0;i<12;i++){const a=i*TAU/12;L(`M${Math.cos(a)*23} ${Math.sin(a)*23}L${Math.cos(a)*20} ${Math.sin(a)*20}`,INK,2)}L('M0-3L0-19M0-3L11-9',INK,3);face(0,2,9,3.7,m)},
comet(m){L('M22-20l16-14M28-8l20-8M14-30l8-14','#ffb63c',4,.8);S('M-30-18Q-14-40 12-30Q34-20 32 6Q30 32 2 34Q-30 34-36 8Z','#7fd0f0','#3f8cc0');for(const[x,y,r]of[[14,-14,6],[20,10,4.6],[-2,24,5],[-24,18,3.4]])S(ov(x,y,r),'#5fb0dc','#3f8cc0',{lw:2,sx:1,sy:1});face(-8,-2,11,4.6,m);S('M22 20l16 3l-9 6l2 11l-10-7z','#fff6e2','#ddc79c',{lw:2.2,sx:-1,sy:-1});L('M26 26l5 1',RED,2)},
weekend(m){S('M-34-14H34Q40-14 40-8V28Q40 36 32 36H-32Q-40 36-40 28V-8Q-40-14-34-14Z','#f0a24a','#b86c22');L('M-24-13V35M24-13V35','#7a4418',4);L('M-12-15V-24H12V-15',INK,5.4);L('M-12-15V-24H12V-15','#7a4418',2);S('M-22-2H-2V7Q-12 14-22 7ZM2-2H22V7Q12 14 2 7Z','#2b2148','#2b2148',{lw:2.4});L('M-4 0h8',INK,3);L('M-18 1l6 5M6 1l6 5','#8fc6e8',2.4);mouth(0,20,13,m==='n'?'h':m);S('M-48 14Q-56-8-36-2ZM30-30q14-14 26-2q-12-1-14 8z','#5fbf8f','#358a62',{lw:2.2,sx:-1,sy:-1});S('M-40-18Q-8-28 32-19L24-24Q18-44-4-43Q-26-42-28-22Z','#fff0cf','#d9b97f',{lw:2.6});L('M-28-25Q-4-32 24-26','#e8483b',4)},
dream(m){S('M-40 18Q-56 14-48-2Q-46-14-32-14Q-28-34-8-32Q8-42 24-28Q44-28 44-8Q56 8 40 20Q20 30 0 26Q-20 30-40 18Z','#d9c9f5','#a48fd0');L('M-28-10Q-24-26-8-26','#f3ebff',4);eyes(-2,-8,13,5.2,m==='n'?'x':m);mouth(-2,8,10,m==='n'?'s':m);at(26,16,.2,1,()=>{S('M-10-14H12V14H-10Z','#fff',0,{lw:2.2});L('M-5-7h12M-5-1h12','#b5bfd8',2);L('M-3 7l3 3l7-8',RED,2.8);L('M-3 4l8 8',RED,.01)});S(ov(-32,24,11),'#ffd056','#d08a22',{lw:2.4,sx:-1,sy:-2});L('M-32 24v-6M-32 24l5 2',INK,2.4);for(const s of[-1,1])L(`M${-32+s*8} 13l${s*4}-4`,INK,3)},
tue(m){const d='M-50 4Q-48-20-22-24Q4-30 24-18Q34-12 38-8L50-26Q54-10 46-2Q54 8 48 22L36 8Q22 24-6 26Q-44 28-50 4Z';const G=g.createLinearGradient(-50,0,50,0);for(const[a,c]of[[0,'#ffc48a'],[.22,'#ffe6a8'],[.42,'#8fd3ee'],[.62,'#f0915f'],[.78,'#7a4f9a'],[1,'#27305f']])G.addColorStop(a,c);const p=PP(d);
 for(const[x,h,c,r]of[[-14,13,'#e8735a','#8c3b3b'],[-3,18,'#fff0cf','#3a7f8c'],[9,12,'#f2b45a','#a0482f'],[20,10,'#cfa6e0','#4a3a7a']]){S(`M${x-5}-20v${-h+4}h10v${h}z`,c,0,{lw:1.8});S(`M${x-7} ${-16-h}l7-7l7 7z`,r,0,{lw:1.8});F(`M${x-2} ${-14-h+5}h4v4h-4z`,'#ffe37a')}S(ov(-3,-35.5,3.6),'#fffaf0',0,{lw:1.5});L('M-3-35.5v-2.4M-3-35.5h1.6',INK,1);
 g.fillStyle=G;g.fill(p);inside(d,()=>{F('M-50 8Q-20 24 20 14Q40 8 52 14V40H-50Z','#fff6e2',.55);for(const[x,y]of[[26,-6],[31,2],[24,6],[38,-2],[42,8],[19,-10],[35,-10]])F(ov(x,y,1.1),'#fff');for(const[x,y]of[[12,-8],[17,-1],[11,3]])F(`M${x} ${y}h3.4v4h-3.4z`,'#ffe37a');L('M-8-18q5-4 9 0q5-3 8 1','#fff',3,.9);L('M-34 12q3 6 0 10M-27 14q3 6 0 10M-20 15q3 6 0 10','#d0a07a',1.6,.8)});L(d,INK,2.6);S('M-6 8Q4 24-2 38Q-16 32-18 12Z','#fff6e2','#ddc79c',{lw:2.2,sx:-1,sy:-1});L('M-16 17h12M-14 22h12','#e8483b',2);
 if(m==='z'||m==='h')eyes(-33,-2,.1,4.4,m);else{F(ov(-33,-2,m==='x'?6:5),'#fff');L(ov(-33,-2,m==='x'?6:5),INK,2);F(ov(-34,-1.6,2.9),INK);F(ov(-35,-3,1),'#fff')}F(ov(-28,7,4,2.6),'#ff8f8f',.8);mouth(-41,8,8,m);S('M-2 2h15v8h-15z','#fff',0,{lw:1.6});F('M-2 2h15v2.6h-15z',RED);L('M1 7.4h9',INK,1.6)}
};
/* rare marks, painted over the picture itself */
function mark(c,tr,w){const q=c.getContext('2d');q.save();q.setTransform(1,0,0,1,0,0);if(tr===2){q.globalCompositeOperation='source-atop';for(let j=0;j<11;j++)for(let i=0;i<11;i++){q.fillStyle=['#ff5f8a','#ffffff','#3fb7c9'][(i+j*2)%3];q.globalAlpha=.85;q.beginPath();q.arc((i+(j%2)*.5)*w/10,j*w/10,w*.022,0,TAU);q.fill()}q.restore();return}
 const o=cvs(w,w);o.getContext('2d').drawImage(c,0,0);const G=q.createLinearGradient(w*.15,w*.15,w*.85,w*(tr===1?.85:.45)),C=tr===1?[[0,'#ffe25a'],[.6,'#ffb01e'],[1,'#ff7a2e']]:[[0,'#ffb070'],[.35,'#4fc4f0'],[.7,'#b060d0'],[1,'#3a4fc0']];for(const[a,b]of C)G.addColorStop(a,b);q.fillStyle=G;q.globalCompositeOperation='color';q.fillRect(0,0,w,w);q.globalCompositeOperation='soft-light';q.fillStyle=tr===1?'#fff2a0':'#cfe6ff';q.globalAlpha=.75;q.fillRect(0,0,w,w);q.globalAlpha=.3;q.globalCompositeOperation='screen';q.fillStyle=G;q.fillRect(0,0,w,w);q.globalAlpha=1;q.globalCompositeOperation='destination-in';q.drawImage(o,0,0);q.globalCompositeOperation='source-atop';if(tr===3){q.fillStyle='#fff';for(let i=0;i<30;i++){q.beginPath();q.arc((i*53%100)/100*w,(i*29%83)/83*w,w*.008*(1+i%2),0,TAU);q.fill()}}q.restore()}
/* a catch, baked once for each mood, mark and size */
const artC=new Map();let artK=2;
function art(id,mood='n',tr=-1,px=0){const w=Math.round(px||132*artK),k=id+mood+tr+'_'+w;let c=artC.get(k);if(c)return c;c=cvs(w,w);const o=g;g=c.getContext('2d');g.translate(w/2,w/2);g.scale(w/128,w/128);DRAW[id](mood);if(tr>0)mark(c,tr,w);g=o;artC.set(k,c);if(artC.size>150)artC.delete(artC.keys().next().value);return c}
const shC=new Map();function shadeArt(id,col){const k=id+col;let c=shC.get(k);if(c)return c;const a=art(id,'n',-1,150);c=cvs(150,150);const q=c.getContext('2d');q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,150,150);shC.set(k,c);if(shC.size>90)shC.delete(shC.keys().next().value);return c}
/* draws a picture in slices that sway, so cloth and tails move */
function sway(x,c,X,Y,sz,t,amp,o={}){const n=Math.max(o.n||9,Math.min(64,sz/6|0)),w=c.width/n,dw=sz/n,sq=o.sq||0;x.save();x.translate(X,Y);if(o.r)x.rotate(o.r);x.scale((o.flip?-1:1)*(1-sq*.6),1+sq);if(o.a!==undefined)x.globalAlpha*=o.a;if(!amp){x.drawImage(c,-sz/2,-sz/2,sz,sz);x.restore();return}for(let i=0;i<n;i++){const q=i/(n-1),dy=Math.sin(t*5-q*4.2)*amp*(.25+q);x.drawImage(c,i*w,0,w+1,c.height,-sz/2+i*dw,-sz/2+dy,dw+.7,sz)}x.restore()}
/* ---------- the places. a: light to edge of the sky, s: cloud sea from top to deep, sun: where the light is */
const PAL=[
 {a:['#fff0bf','#ffd68e','#ffb27a','#f68a7e','#d9688a'],s:['#fff3dc','#f9cfae','#df9fa4','#aa719b','#66498a'],sun:[.72,.62],sc:'#fffbe6',ink:'#6b3a5e'},
 {a:['#f4fff6','#c3f1ea','#8bdbe2','#5cbfd6','#3b9cc2'],s:['#ffffff','#c5edee','#83cbda','#4896b8','#27618d'],sun:[.3,.3],sc:'#ffffff',ink:'#1f5478'},
 {a:['#fff0c4','#ecc99c','#bd9a9c','#8b7699','#5d5180'],s:['#f3e8ec','#c9b8d0','#9485af','#685c8d','#40396a'],sun:[.68,.3],sc:'#fff6d8',ink:'#3c3260'},
 {a:['#fff0a0','#f6c766','#a9b86c','#5b9478','#2c6470'],s:['#e9f3d2','#a3cfaa','#5d9f90','#346d78','#1f425a'],sun:[.42,.66],sc:'#fff6c4',ink:'#1e4552'},
 {a:['#fffdf4','#e4eff8','#b9d5ef','#88b3e0','#5a8dcb'],s:['#ffffff','#fbd0c6','#ec928b','#c45763','#7c3250'],sun:[.72,.3],sc:'#fff9ea',ink:'#7a2f4a'},
 {a:['#fff4f2','#f2dcf0','#cfcbf2','#a0b0ea','#7492d8'],s:['#ffffff','#e0eefb','#aecfec','#729fd3','#4568a6'],sun:[.3,.42],sc:'#ffffff',ink:'#34508c'},
 {a:['#fff09a','#ffc06a','#ff8574','#d94f86','#7f2d7c'],s:['#ffe0ef','#f39ac6','#bd57a3','#78378b','#40205f'],sun:[.6,.86],sc:'#fff7c0',ink:'#4a1f63'},
 {a:['#fff0b8','#c7a6d8','#7d74c8','#474a9f','#1f2560'],s:['#d9dcff','#98a0e6','#5f67bf','#383f8d','#1a2056'],sun:[.7,.4],sc:'#fff3c4',ink:'#161a48'}];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')},ramp=(L,t)=>{const q=clamp(t,0,1)*(L.length-1),i=Math.min(L.length-2,q|0);return mix(L[i],L[i+1],q-i)};
let rS=7;const rnd=()=>{rS=(rS*16807)%2147483647;return rS/2147483647};
/* one paper cloud wave: scallops with rings inside, like stamped paper. o.r radius */
function scallops(w,r,col,ring,rim,rows=2,h=0){const c=cvs(w*DPR,(h||r*2.2)*DPR),o=g;g=c.getContext('2d');g.scale(DPR,DPR);const n=Math.round(w/(r*1.7)),st=w/n;for(let j=0;j<rows;j++)for(let i=-1;i<=n+1;i++){const X=(i+(j%2?.5:0))*st,Y=r+2+j*r*.62,q=r*(.94+.12*((i+n)%n%3===1?1:0));F(ov(X,Y,q),col);for(const k of[.78,.56,.34])L(ov(X,Y,q*k),ring,r*.045,.75);L(ov(X,Y,q),rim,r*.075,.95)}g.fillStyle=col;if(h>r*2)g.fillRect(0,r+2+(rows-1)*r*.62+r*.5,w,h);g=o;return{c,w,h:c.height/DPR,st}}
function puffCloud(X,Y,r,col,sh,rim){const B=[[0,0,1],[-.95,.22,.68],[.95,.2,.72],[-1.7,.42,.42],[1.72,.42,.44],[.42,-.3,.7],[-.45,-.22,.62]];for(const[a,b,k]of B)F(ov(X+a*r,Y+b*r,k*r),sh);g.save();g.beginPath();for(const[a,b,k]of B){g.moveTo(X+a*r+k*r,Y+b*r);g.arc(X+a*r,Y+b*r,k*r,0,TAU)}g.clip();for(const[a,b,k]of B)F(ov(X+a*r-r*.07,Y+b*r-r*.13,k*r*.97),col);if(rim)for(const[a,b,k]of B)L(ov(X+a*r-r*.07,Y+b*r-r*.13,k*r*.62),rim,Math.max(1,r*.035),.5);g.restore()}
/* the picture behind everything */
function bakeSky(k,w,h){const c=cvs(w*DPR,h*DPR),o=g,p=PAL[k];g=c.getContext('2d');g.scale(DPR,DPR);const X=sunAt(k)[0],Y=sunAt(k)[1],R0=Math.hypot(Math.max(X,w-X),Math.max(Y,h-Y)),N=13;rS=k*991+7;
 g.fillStyle=ramp(p.a,1);g.fillRect(0,0,w,h);for(let i=N;i>=0;i--){const r=R0*Math.pow((i+.7)/N,1.12);g.beginPath();const seg=60;for(let j=0;j<=seg;j++){const a=j/seg*TAU,q=r*(1+.012*Math.sin(a*9+i*1.7));g[j?'lineTo':'moveTo'](X+Math.cos(a)*q,Y+Math.sin(a)*q)}g.fillStyle=ramp(p.a,(i)/N);g.fill()}
 /* printed dots, larger away from the light */
 const st=7*U;g.fillStyle=ramp(p.a,1);g.globalAlpha=.3;for(let y=0,j=0;y<h;y+=st*.86,j++)for(let x=(j%2)*st/2;x<w;x+=st){const d=Math.hypot(x-X,y-Y)/R0,z=(d-.3)*st*.42;if(z>.4){g.beginPath();g.arc(x,y,Math.min(z,st*.36),0,TAU);g.fill()}}g.globalAlpha=1;
 /* rays */
 g.save();g.globalAlpha=.16;g.fillStyle=p.sc;for(let i=0;i<14;i++){const a=i/14*TAU+.1;g.beginPath();g.moveTo(X,Y);g.arc(X,Y,R0,a,a+.13);g.fill()}g.restore();
 if(k===7)for(let i=0;i<120;i++)F(ov(rnd()*w,rnd()*h*.9,(.6+rnd()*1.3)*U),'#fff6d8',.35+rnd()*.6);
 g.save();PLACE[k](w,h,X,Y,p);g.restore();g=o;return c}
const sunAt=k=>[L0+PAL[k].sun[0]*SP,TOP+48*U+PAL[k].sun[1]*Math.max(60,SURF-TOP-80*U)];
const disc=(X,Y,r,c)=>{F(ov(X,Y,r*1.35),c,.3);F(ov(X,Y,r),c)};
function hut(X,Y,k,wall,roof,win='#ffe37a'){at(X,Y,0,k,()=>{F('M-14 0V-20H14V0Z',wall);F('M4 0V-20H14V0Z','#000',.12);F('M-19-19L0-36L19-19Z',roof);F('M0-36L19-19H8Z','#000',.12);F('M-9-15h7v7h-7zM3-15h6v7h-6z',win);F('M-4 0v-6h7v6z','#5b3a2e');F('M8-34h5v9l-5-5z',roof)})}
function isle(X,Y,k,top,side){at(X,Y,0,k,()=>{F('M-46 0Q-38 22-14 28Q0 44 12 27Q38 20 46 0Z',side);F('M8 30Q38 20 46 0H20Q20 18 8 30Z','#000',.13);F('M-48 1Q-48-7-34-7H34Q48-7 48 1Q30 8 18 3Q4 10-10 4Q-28 9-48 1Z',top)})}
function tree(X,Y,k,leaf,fruit){at(X,Y,0,k,()=>{L('M0 0V-22M0-12l8-8','#6b4630',4);for(const[a,b,r]of[[0,-34,14],[-12,-26,10],[12,-27,11]])F(ov(a,b,r),leaf);for(const[a,b]of[[5,-38],[14,-28],[-2,-24]])F(ov(a,b,8),'#000',.07);if(fruit)for(const[a,b]of[[-8,-30],[4,-38],[11,-25]])F(`M${a}-0l0 0`+`M${a+2} ${b-5}l-5 6h4l-3 5l7-7h-4l3-4z`,fruit)})}
const PLACE=[
 (w,h,X,Y,p)=>{disc(X,Y,26*U,p.sc);const S0=SURF;for(const[a,b,k,c]of[[.55,-42,.6,'#f3a392'],[.98,-54,.9,'#ee9189'],[.2,-30,.5,'#f3a392']])puffCloud(L0+a*SP,S0+b*U,34*k*U,c,mix(c,'#a9709a',.35),'#ffe9cf');
  const q=L0+.86*SP;for(const s of[-22,0,22])L(`M${q+s*U} ${S0+20*U}V${S0-34*U}`,'#8a4b52',4*U);F(`M${q-38*U} ${S0-36*U}h${76*U}v${6*U}h${-76*U}z`,'#a85c58');hut(q-14*U,S0-36*U,1.05*U,'#fff0cf','#e8483b');at(q+22*U,S0-36*U,0,U,()=>{F('M-8 0L-6-40H6L8 0Z','#fff6e2');F('M-7.4-10h14.8l-.5-9h-13.8z M-6.6-27h13.2l-.4-7h-12.4z','#e8483b');F('M-7-40h14v-9h-14z','#ffe37a');F('M-9-49L0-58L9-49Z','#2f6fb5')});hut(L0+.4*SP,S0-8*U,.62*U,'#ffe0b8','#3a8f94')},
 (w,h,X,Y,p)=>{disc(X,Y,22*U,p.sc);for(const[a,b,k]of[[.1,-60,.8],[.75,-46,1],[.45,-28,.7],[1.02,-90,.7]])puffCloud(L0+a*SP,SURF+b*U,36*k*U,'#f2ffff','#a9dfe6','#7cc9d8');for(const a of[.02,.98]){const q=L0+a*SP;L(`M${q} ${SURF+10}V${SURF-150*U}M${q-16*U} ${SURF-146*U}h${32*U}`,'#2f7fa0',5*U)}hut(L0+.66*SP,SURF-34*U,.8*U,'#ffffff','#ef6a5c');hut(L0+.56*SP,SURF-24*U,.6*U,'#fff0cf','#3a8f94')},
 (w,h,X,Y,p)=>{const q=L0+.68*SP,r=40*U,y=Y;F(ov(q,y,r*1.2),'#5a4660');F(ov(q,y,r),'#fff6d8');L(`M${q-r} ${y}h${r*2}M${q} ${y-r}v${r*2}`,'#5a4660',5*U);g.save();g.globalAlpha=.2;g.fillStyle='#fff6d8';g.beginPath();g.moveTo(q-r,y);g.lineTo(q+r,y);g.lineTo(q-20*U,SURF+90*U);g.lineTo(q-190*U,SURF+90*U);g.fill();g.restore();
  g.fillStyle='#4f3f5c';for(let i=-1;i<6;i++){g.save();g.translate(L0+i*SP*.24,TOP-60*U);g.rotate(-.5);g.fillRect(0,-20,13*U,170*U);g.restore()}g.fillStyle='#463752';g.fillRect(0,0,w,Math.max(8,TOP+34*U));g.fillStyle='#5f4c6c';g.fillRect(0,TOP+30*U,w,6*U);
  const bx=(X,Y,k,c)=>at(X,Y,-.08,k*U,()=>{F('M-26 0V-26H26V0Z',c);F('M-26-26L-20-34H32L26-26ZM26 0V-26L32-34V-8Z','#000',.18);F('M-26-16h52v4h-52z','#ffd34f',.8)});bx(L0+.34*SP,SURF-26*U,.9,'#a06a5c');bx(L0+.44*SP,SURF-16*U,.7,'#6f7a9a');at(L0+.93*SP,SURF-30*U,.06,U,()=>{F('M-18 6V-52H18V6Z','#b98d4a');F('M-13 1V-47H13V1Z','#8fa3b8');F(ov(0,-26,8,10),'#d9b7a0');F('M-12 1q12-22 24 0z','#4a3f66')});for(const[a,b,k]of[[.15,-34,.8],[.6,-14,.7],[.86,-8,.9]])puffCloud(L0+a*SP,SURF+b*U,30*k*U,'#d9cbd8','#a997b4','')},
 (w,h,X,Y,p)=>{disc(X,Y,24*U,p.sc);for(const[a,b,k]of[[.7,-120,1.1],[.2,-104,.9],[1.05,-84,1]])puffCloud(L0+a*SP,SURF+b*U,38*k*U,'#3f7476','#2b5560','#6fa597');for(const[a,b,k,n]of[[.62,-52,.72,2],[.94,-34,1.05,3],[.3,-26,.5,1]]){const x=L0+a*SP,y=SURF+b*U;isle(x,y,k*U,'#8fbf62','#6b5142');for(let i=0;i<n;i++)tree(x+(i-(n-1)/2)*28*k*U,y-6*k*U,k*.95*U,i%2?'#3f8a63':'#57a368','#ffd34f')}L(`M${L0+.7*SP} ${SURF-90*U}l${-10*U} ${16*U}h${8*U}l${-12*U} ${18*U}`,'#ffe37a',3*U)},
 (w,h,X,Y,p)=>{g.save();g.globalAlpha=.75;const c='#e06a62';L(ov(X,Y,34*U),c,2.6*U);L(ov(X,Y,26*U),c,1.8*U);for(let i=-2;i<3;i++)L(`M${X+40*U} ${Y+i*9*U}q${10*U}-6 ${20*U} 0t${20*U} 0t${20*U} 0t${20*U} 0`,c,2.2*U);g.font=`700 ${11*U}px Georgia,serif`;g.fillStyle=c;g.textAlign='center';g.fillText('SKY',X,Y-3*U);g.fillText('POST',X,Y+9*U);g.restore();for(const[a,b,k]of[[.05,-70,.9],[.5,-34,.8],[.9,-50,1.1]])puffCloud(L0+a*SP,SURF+b*U,34*k*U,'#ffffff','#cfdff0','#a9c6e6');
  const pb=(X,Y,k)=>at(X,Y,0,k*U,()=>{F('M-13 0V-44Q-13-56 0-56Q13-56 13-44V0Z','#e8483b');F('M4 0V-55Q13-54 13-44V0Z','#000',.14);F('M-15-44h30v5h-30zM-15-4h30v5h-30z','#b3322f');F('M-8-35h16v3.6h-16z','#2b2148');F('M-7-28h14v12h-14z','#fff6e2')});pb(L0+.9*SP,SURF-34*U,1);pb(L0+.5*SP,SURF-22*U,.66);
  for(let i=0;i<11;i++){const q=i/10,x=L0+SP*(.2+q*.9),y=TOP+(70+40*Math.sin(q*5))*U;at(x,y,.3*Math.sin(i*2),U*.55,()=>{F('M-12-8H12V8H-12Z','#fffaf0');L('M-12-8L0 2L12-8','#c9a9a0',2);F('M-12-8h6v3h-6zM6 5h6v3h-6z',i%2?RED:BLUE)})}},
 (w,h,X,Y,p)=>{disc(X,Y,20*U,p.sc);const m=(x,y,k,c,d)=>at(x,y,0,k*U,()=>{F('M-80 40L-8-62Q0-70 8-62L80 40Z',c);F('M0-68Q4-66 8-62L80 40H20Q-4-10 0-68Z','#000',.08);F('M-30-31L-8-62Q0-70 8-62L30-31L18-38L8-26L-2-38L-14-26Z','#fff');for(const yy of[-8,10,28])L(`M${-46+(-yy+10)*-.7} ${yy}l8-7l8 7l8-7l8 7l8-7l8 7l8-7l8 7l8-7l8 7`,d,3.4,.75)});m(L0+.24*SP,SURF-24*U,1.1,'#b9c3f0','#ffffff');m(L0+.98*SP,SURF-26*U,1.3,'#a3b3e8','#ffffff');m(L0+.62*SP,SURF-8*U,.8,'#c9cdf5','#ef8a9a');for(const[a,b,k]of[[.45,-6,.7],[.82,-12,.9],[.93,-4,.6]])at(L0+a*SP,SURF+b*U,0,k*U,()=>{F('M0-52L20-22H11L25 2H-25L-11-22H-20Z','#4f86a8');F('M0-52L20-22H11L25 2H4Z','#000',.12);F('M0-52L9-38Q0-32-9-38Z','#fff');F(ov(0,-54,5),'#e8483b')})},
 (w,h,X,Y,p)=>{disc(X,Y,26*U,p.sc);g.save();g.translate(0,TOP+40*U);g.scale(1,-1);for(const[a,b,k,c]of[[.1,-14,1.2,'#8c3a86'],[.55,-6,1.4,'#7a2f7c'],[1,-16,1.3,'#8c3a86']])puffCloud(L0+a*SP,b*U,44*k*U,c,'#561f61','#c76ab0');hut(L0+.62*SP,-52*U,.95*U,'#ffd9a8','#e8483b');hut(L0+.94*SP,-58*U,.8*U,'#ffe9c2','#3a8f94');hut(L0+.34*SP,-46*U,.62*U,'#ffd9a8','#f0a93a');tree(L0+.78*SP,-52*U,.8*U,'#e87a5a');g.restore();for(const[a,b,k]of[[.4,-30,.7],[.86,-22,.9]])puffCloud(L0+a*SP,SURF+b*U,30*k*U,'#ffb9a0','#e07a8a','#fff0c0')},
 (w,h,X,Y,p)=>{const r=44*U;F(ov(X,Y,r*1.22),'#fff3c4',.18);F(ov(X,Y,r*1.06),'#d9a441');F(ov(X,Y,r*.94),'#fff6e2');for(let i=0;i<12;i++){const a=i*TAU/12;L(`M${X+Math.cos(a)*r*.86} ${Y+Math.sin(a)*r*.86}L${X+Math.cos(a)*r*.72} ${Y+Math.sin(a)*r*.72}`,'#40386e',i%3?2*U:3.6*U)}L(`M${X} ${Y}L${X-r*.4} ${Y-r*.28}M${X} ${Y}L${X+r*.1} ${Y-r*.66}`,'#40386e',4*U);F(ov(X,Y,4*U),'#e8483b');const D=['SUN','MON','','WED','THU','FRI'];for(let i=0;i<6;i++){const a=.14+i*.17,x=L0+a*SP,y=SURF-(16+((i*37)%26))*U;at(x,y,(i%3-1)*.1,U*.86,()=>{if(i===2){g.setLineDash([5,5]);L('M-17-40H17V4H-17Z','#fff6e2',2.4,.8);g.setLineDash([]);F('M-1-10h3v4h-3z','#fff6e2');g.font='700 20px Georgia,serif';g.fillStyle='#fff6e2';g.textAlign='center';g.fillText('?',0,-10);return}F('M-17-40H17V4H-17Z','#fff6e2');F('M-17-40H17V-29H-17Z','#e8483b');g.font='700 12px Georgia,serif';g.fillStyle='#40386e';g.textAlign='center';g.fillText(D[i],0,-11)})}for(const[a,k]of[[.05,.8],[.5,.6],[.95,1]])puffCloud(L0+a*SP,SURF-4*U,34*k*U,'#8a8fdc','#5a60b4','#cfd4ff')}];

/* ---------- kites */
const KC=[['#ffd056','#ef5e4b','#3aa3a0'],['#ffe9a8','#f2a53a','#fff6e2'],['#ffffff','#ef5a4c','#f7b0a8'],['#b99ad0','#6a4f8f','#ffe0a6'],['#7fc36a','#e8483b','#fff6e2'],['#fff6e2','#e8483b','#2f6fb5'],['#dbeffb','#6fa8dc','#ffffff'],['#f39ac6','#40205f','#ffd34f'],['#27305f','#ffe37a','#6f78c8'],
 ['#e9b872','#b3743a','#fff0cf'],['#8bdbe2','#ffffff','#4fb2cf'],['#6a5c88','#ffe37a','#fffaf0'],['#2c6470','#ffd34f','#f6c766'],['#c45763','#fffaf0','#88b3e0'],['#2e4a8c','#8fe8c0','#e59ae8'],['#ffd34f','#2b2148','#ff8f8f'],['#ffc48a','#8fd3ee','#7a4f9a']];
const kiteC=new Map();function kiteArt(i,px){const k=i+'_'+px;if(kiteC.has(k))return kiteC.get(k);const c=cvs(px,px),o=g;g=c.getContext('2d');g.translate(px/2,px/2);g.scale(px/128,px/128);const[a,b,e]=KC[i],d='M0-58L50-12L0 58L-50-12Z';S(d,a,mix(a,'#2b2148',.28),{sx:-5,sy:-6});inside(d,()=>{
 if(i===0){F('M0-60L56-12H0Z',b);F('M0-12H-56L0 60Z',e);for(const[x,y]of[[-20,-24],[16,14]])at(x,y,.2,1,()=>{F('M-8-8H8V8H-8Z','#79c7e8');L('M-11-5h5M-11 3h5M6-5h5M6 3h5M-4-11v5M4 6v5',INK,1.6)})}
 if(i===1)for(let y=-54;y<60;y+=18)F(`M-60 ${y}q30 8 60 0t60 0v9q-30 8-60 0t-60 0z`,b);
 if(i===2)for(let q=-60;q<60;q+=20){F(`M${q}-60h10v120h-10z`,b,.5);F(`M-60 ${q}h120v10h-120z`,b,.5)}
 if(i===3)for(const s of[-1,1]){F(ov(s*20,-12,13),e);F(ov(s*20,-12,7),b);F(ov(s*10,20,6),b)}
 if(i===4){F(ov(0,-4,26,24),b);F(ov(-9,-12,6,8),'#fff',.4);L('M0-26q2-10 8-13',INK,3);F('M2-32q12-8 16 2q-10 6-16-2z','#3f8a63')}
 if(i===5){for(let q=-90,n=0;q<90;q+=16,n++)F(`M${q}-60h8l-40 120h-8z`,n%2?b:e);F('M0-38L32-10L0 36L-32-10Z',a)}
 if(i===6)for(const[x,y]of[[0,-30],[-22,-10],[22,-10],[0,8],[0,34]])for(let j=0;j<3;j++)at(x,y,j*Math.PI/3,1,()=>L('M0-8V8',b,3));
 if(i===7)for(let y=-60,n=0;y<60;y+=20,n++)for(let x=-60+(n%2)*20;x<60;x+=40)F(`M${x} ${y}h20v20h-20z`,b);
 if(i===8){for(let j=0;j<20;j++)F(ov((j*37)%90-45,(j*53)%100-52,1.6),'#fff');F('M-32-14H34V8H-32Z',e);F('M-26-9h12v9h-12zM-8-9h12v9h-12zM10-9h12v9h-12z',b);for(const x of[-22,-6,10,24])F(ov(x,10,5),'#e8483b')}
 if(i===9){F('M0-44L36-12L0 44L-36-12Z',b,.35);F(ov(0,-8,13),'#ffe37a');F('M-4-14h8v10h-8z','#fff6b0')}
 if(i===10)for(const[x,y,r]of[[-14,-22,11],[16,-8,14],[-8,14,12],[6,38,7]]){L(ov(x,y,r),b,3);F(ov(x-r*.3,y-r*.3,r*.22),b)}
 if(i===11)for(const s of[-1,1]){F(ov(s*17,-12,12),e);F(ov(s*17,-12,12),'#fff',.6);F(ov(s*17+2,-10,6),INK);F(ov(s*17,-13,2),'#fff')}
 if(i===12)F('M8-48L-24 2H-3L-14 46L26-12H4L20-48Z',b);
 if(i===13){F('M-26-30H26V22H-26Z',b);F('M-21-25H21V17H-21Z',e);F(ov(0,-4,12),'#ffd34f')}
 if(i===14){for(const[y,cc]of[[-24,b],[-6,e],[14,'#79c7e8']])L(`M-60 ${y}q20-22 40 0t40 0t40 0`,cc,10,.8)}
 if(i===15){F(ov(-14,-18,4,6),b);F(ov(14,-18,4,6),b);L('M-20 2Q0 28 20 2',b,5);F(ov(-24,-4,5),e);F(ov(24,-4,5),e)}
 if(i===16){F('M-60-60H60V-26H-60Z',a);F('M-60-26H60V2H-60Z','#ffe6a8');F('M-60 2H60V24H-60Z',b);F('M-60 24H60V60H-60Z',e);F('M-18-22H18V10H-18Z','#fff');F('M-18-22H18V-14H-18Z',RED);g.font='700 13px Georgia,serif';g.fillStyle=INK;g.textAlign='center';g.fillText('TUE',0,3)}
 });L('M0-58V58M-50-12H50',INK,1.8,.7);L(d);g=o;kiteC.set(k,c);return c}

/* ---------- people */
const FACE=[
 m=>{S('M-30 50Q-34 14 0 12Q34 14 30 50Z','#eef3f8','#b9c6da');S('M-24-2Q-26-36 2-36Q28-36 26-4Q26 20 2 22Q-22 22-24-2Z','#ffffff','#cfd9e8');S('M18-8Q40-10 46 4Q36 10 20 8Z','#ffb63c','#dd861c');L('M22 1l22 2',INK,2);eyes(8,-10,9,4.2,m);L('M-4-20l10 4M24-19l-8 3',INK,2.6);S('M-16 24L0 30L-16 38ZM16 24L0 30L16 38Z',RED,'#ab2b25',{lw:2.4});S(ov(0,30,4),RED,0,{lw:2.2})},
 m=>{S('M-36 50Q-36 20 0 18Q36 20 36 50Z','#4fb6a8','#2b8379');S(ov(0,-6,26,27),'#ffcfae','#e39f7c');S('M-28-8Q-30-40 0-40Q30-40 28-8Q14-24 0-24Q-14-24-28-8Z','#ef5a4c','#b3322f');for(const[x,y]of[[-14,-31],[4,-34],[18,-26]])F(ov(x,y,3),'#fff6e2');S('M22-30q16-8 14 4q-6 8-14 2z','#ef5a4c',0,{lw:2.4});face(0,-6,10,3.8,m);for(const x of[-12,12])S(`M${x-3} 22h6v18h-6z`,'#ffcf87','#d99449',{lw:2})},
 m=>{S('M-20 50Q-60 40-50 6Q-30 14-14 26ZM20 50Q60 40 50 6Q30 14 14 26Z','#d9c4a0','#a88c66');F(ov(-34,28,6),'#6a4f8f');F(ov(34,28,6),'#6a4f8f');S('M-22 50Q-24 22 0 20Q24 22 22 50Z','#8c779f','#665578');S(ov(0,-4,24,23),'#cdbcd9','#9b86ae');for(const s of[-1,1])L(`M${s*8}-24Q${s*12}-44 ${s*26}-42M${s*15}-37l${s*3}-6M${s*20}-41l${s*3}-6`,INK,3);for(const s of[-1,1])S(ov(s*10,-4,9),'#fffaf0',0,{lw:2.4});L('M-1-4h2',INK,2.4);eyes(0,-3,10,3.4,m);mouth(0,10,8,m)},
 m=>{S('M-42 50Q-42 16 0 14Q42 16 42 50Z','#c98a4b','#94602d');S(ov(0,-12,22,20),'#f2b78f','#cc8a62');S('M-24-10Q-34 40 0 42Q34 40 24-10Q14 2 0-2Q-14 2-24-10Z','#e08a3c','#aa5c1e');S('M-46-22Q0-10 46-22Q36-32 22-30Q20-50 0-50Q-20-50-22-30Q-36-32-46-22Z','#ffe08a','#d9a441');L('M-22-29Q0-22 22-29',RED,4.4);eyes(0,-12,9,3.4,m);F(ov(0,-4,5,4),'#e08a6a');mouth(0,10,8,m)},
 m=>{let d='M-40 46';for(let i=0;i<=13;i++){const a=Math.PI+i/13*Math.PI;d+=`L${(Math.cos(a)*48).toFixed(1)} ${(10+Math.sin(a)*54).toFixed(1)}`;const b=a+.12;d+=`L${(Math.cos(b)*36).toFixed(1)} ${(10+Math.sin(b)*42).toFixed(1)}`}S(d+'L40 46Z','#8a5f45','#5f3e2b');S(ov(0,8,27,25),'#ffdcb8','#dcab80');S('M-24-10Q0-20 24-10L28-4Q0-12-28-4Z','#24406f','#182c52',{lw:2.4});S('M-22-10Q-22-32 0-32Q22-32 22-10Q0-20-22-10Z','#2f6fb5','#1f4f88',{lw:2.6});F('M-5-24h10v7h-10z','#ffd34f');face(0,6,10,3.8,m);F(ov(0,12,4.4,3.4),INK)},
 m=>{S('M-32 50Q-42-34 0-36Q42-34 32 50Z','#2f3c66','#1d2748');S('M-22 50Q-28 8 0 6Q28 8 22 50Z','#ffffff','#cfd9ea');S('M-24-8Q-22-26-4-18Q0-15 4-18Q22-26 24-8Q22 12 0 12Q-22 12-24-8Z','#ffffff','#d9e2f0',{lw:2.4});eyes(0,-7,10,3.8,m);S('M-8 0Q0-5 8 0Q0 11-8 0Z','#ffb63c','#dd861c',{lw:2.4});S('M-30-26Q0-40 30-26L26-34Q34-46 0-50Q-34-46-26-34Z','#fff6e2','#ddc79c');L('M-28-29Q0-41 28-29','#24406f',5);F(ov(0,-42,4),'#ffd34f');blush(0,2,18,4)},
 m=>{g.save();g.scale(1,-1);S('M-30 50Q-34 14 0 12Q34 14 30 50Z','#b08a64','#7f5f40');S(ov(0,-4,30,28),'#c9a27a','#96724e');S(ov(0,-1,22,19),'#ffe9c8','#dcbd90',{lw:2.4});for(const s of[-1,1])F(ov(s*11,-3,8,5.4,s*.4),'#7a5a42');g.restore();at(0,2,Math.PI,1,()=>{});eyes(0,5,10,3.4,m,'#fff');F(ov(0,-3,5,3.6),INK);L('M-7-9q7-7 14 0',INK,2.8);S('M-14 24q14 8 28 0l-4 9q-10 5-20 0z','#f39ac6','#c0608f',{lw:2.4})},
 m=>{S('M-34 50Q-44 0-30-22Q-34-42-28-46Q-18-42-12-34Q0-38 12-34Q18-42 28-46Q34-42 30-22Q44 0 34 50Z','#7a6fb8','#50478c');F('M-18 50Q-22 18 0 16Q22 18 18 50Z','#b9b0e6');for(let i=0;i<3;i++)L(`M${-10+i*8} 28q3 5 6 0M${-6+i*8} 37q3 5 6 0`,'#7a6fb8',2);for(const s of[-1,1])S(ov(s*13,-10,14),'#fffaf0','#d9cfe8',{lw:2.6});eyes(0,-9,12,5,m);S('M-4-2h8l-4 9z','#ffb63c',0,{lw:2.2});S('M-32-20Q0-34 32-20L34-26Q0-44-34-26Z','#3f8a63','#28604a',{lw:2.4})},
 m=>{S('M-32 50Q-32 20 0 18Q32 20 32 50Z','#ffb24a','#d07f1e');S(ov(0,-4,24,25),'#b97a52','#8c5636');S('M-34-8Q0-20 34-8Q30-16 24-18Q24-40 0-40Q-24-40-24-18Q-30-16-34-8Z','#6cc7a8','#3f8f76');face(0,-2,10,3.8,m)},
 m=>{S('M-34 50Q-34 20 0 18Q34 20 34 50Z','#a05a8c','#733a63');S(ov(0,-36,13,11),'#e6e9f3','#b5bcd2');S(ov(0,-4,26,26),'#ffd9bf','#dda98a');S('M-28-4Q-30-34 0-34Q30-34 28-4Q18-22 0-22Q-18-22-28-4Z','#e6e9f3','#b5bcd2');for(const s of[-1,1])L(ov(s*10,-3,8),INK,2.4);face(0,-3,10,3.2,m)},
 m=>{S('M-32 50Q-32 20 0 18Q32 20 32 50Z','#24406f','#182c52');F('M-20 24h8v5h-8zM12 24h8v5h-8z','#ffd34f');S('M-26-8L-28-32L-12-24H12L28-32L26-8Q26 20 0 20Q-26 20-26-8Z','#f2a55a','#c87a30');L('M-12-22v8M0-23v8M12-22v8','#a85f1f',3);eyes(0,-3,10,4,sulk(m));F('M-3 5h6l-3 4z','#e85a7a');mouth(0,11,8,sulk(m));S('M-40-24Q-20-32-14-48Q0-60 14-48Q20-32 40-24Q0-38-40-24Z','#24406f','#182c52');L('M-34-27Q0-41 34-27','#ffd34f',3)}];
const faceC=new Map();function faceArt(i,m='n',px=120){const k=i+m+px;if(faceC.has(k))return faceC.get(k);const c=cvs(px,px),o=g;g=c.getContext('2d');g.translate(px/2,px/2+px*.02);g.scale(px/116,px/116);FACE[i](m);g=o;faceC.set(k,c);return c}

/* ---------- the boat and you */
let hullC=null;function hull(){if(hullC&&hullC.k===U*DPR)return hullC;const k=U*DPR,c=cvs(150*k,60*k),o=g;g=c.getContext('2d');g.scale(k,k);g.translate(75,20);const d='M-62-8Q-58 26-34 30H34Q60 26 68-14Q50-6 34-5H-36Q-52-5-62-8Z';S(d,'#d98a4e','#a45a2c');inside(d,()=>{F('M-70-14H72V2Q0 8-70 2Z','#fff6e2');for(let i=-6;i<8;i++)F(`M${i*11}-14h6l-3 20h-6z`,i%2?BLUE:RED);L('M-62 14Q0 20 64 12M-54 23Q0 28 56 22','#a45a2c',2)});L(d);L('M-62-8Q-52-5-36-5H34Q50-6 68-14',INK,3.4);g=o;c.k=k;hullC=c;return c}
const RODART=[(l)=>{L(`M-8 0H${l}`,INK,5);L(`M-8 0H${l}`,'#c98a4b',2.8);S('M-8-3l-14-4v14l14-4z','#ffd766','#d9a441',{lw:1.8})},
 l=>{L(`M-10 0H${l}`,INK,5);L(`M-10 0H${l}`,'#6f7a9a',2.6);S(`M${l*.35} 0L${l*.42}-5H${l*.8}L${l*.95} 0L${l*.8} 5H${l*.42}Z`,'#e85a7a','#b0365a',{lw:1.8});L('M-10 0q-8 0-8 6q0 4 5 4','#c98a4b',3)},
 l=>{L(`M-8-4H${l}M-8 4H${l*.55}`,INK,5);L(`M-8-4H${l}M-8 4H${l*.55}`,'#ffd34f',2.6);L(`M-8-4q-8 4 0 8M${l*.55} 4q6-4 0-8`,INK,3);S(`M${l}-4l-8-6h13v12h-13z`,'#ffd34f','#cf9428',{lw:1.6})},
 l=>{L(`M-8 0H${l}`,INK,4.6);L(`M-8 0H${l}`,'#d9a441',2.4);for(const y of[-5,5])L(ov(l-14,y,11,5),'#d9a441',3);L(ov(l-12,0,15,11),INK,2)},
 l=>{L(`M-8 0H${l}`,INK,7);L(`M-8 0H${l}`,'#3f5f6a',4.4);L(`M${l*.3}-4v8M${l*.7}-4v8`,INK,2.4);S(`M${l-4}-7h12v14h-12z`,'#ffe37a','#f0a93a',{lw:2})},
 l=>{L(`M-8 0H${l}`,INK,5.4);for(let i=0;i<8;i++)L(`M${-6+i*l/8} 1l${l/16}-2`,i%2?RED:'#fff6e2',3.4);S(`M${l-4} 2q-8 12 0 12h8q8 0 0-12z`,'#ffd34f','#cf9428',{lw:2})},
 l=>{L(`M-8 0H${l}`,INK,5.4);L(`M-8 0H${l}`,'#8a4b32',3);S(ov(l,0,7),'#ffd34f','#cf9428',{lw:2});S('M-14-7h12v14h-12z','#8a4b32','#5f2f1e',{lw:2});F(ov(-8,0,4),'#fffaf0')}];
/* pose: a rod angle, lean, mood, up arms. Gives back where the rod tip is, in boat units */
function angler(q){const{a,lean,m,up,t,pull}=q,X=2,Y=-6;at(X,Y,lean,1,()=>{
 const w=Math.sin(t*3.1)*3,w2=Math.sin(t*3.1-1.2)*5;const sc=`M-3-23Q-18 ${-25+w}-28 ${-20+w}T-52 ${-22+w2}`;L(sc,INK,11);L(sc,RED,7.6);g.save();g.setLineDash([5,7]);g.lineCap='butt';g.strokeStyle='#fff0cf';g.lineWidth=7.6;g.stroke(new Path2D(sc));g.restore();
 S('M-13 4Q-17-18-6-24H7Q17-18 14 4Z','#2f5fa0','#1f4378');L('M1-21V3',INK,1.8);for(const y of[-14,-6])F(ov(5,y,1.7),'#ffd34f');
 at(0,-35,-lean*.6+(up?-.05:0),1,()=>{S(ov(0,0,15,14.4),'#ffd3b0','#e6a27e');S('M-16 1Q-18-17 0-17Q17-17 15.6-3Q8-9-2-8Q-10-7-10 5L-13 9Q-16 7-16 1Z','#9a5a34','#6c3a1e');S('M-3-14Q8-17 15-9L14-3Q5-9-3-7Z','#6a4a3a',0,{lw:2});for(const x of[1.6,9.8])S(ov(x,-9.4,4,3.7),'#a8e6f0','#6cb8cc',{lw:1.9,sx:-1,sy:-1});eyes(5,1.4,4.6,2.2,m);blush(5,5.6,8,2.4);mouth(5,7,6,m)});
 S('M-11-22Q0-17 11-22L10-17Q0-12-11-17Z',RED,'#ab2b25',{lw:2.2,sx:0,sy:-2})});
 const hx=X+17-pull*7,hy=Y-15-pull*2-(up?10:0),l=66;at(hx,hy,a,1,()=>RODART[q.rod](l));for(const[sx,sy]of[[-7,-17],[9,-16]]){L(`M${X+sx} ${Y+sy}Q${X+sx+6} ${hy+8} ${hx-(sx<0?7:0)} ${hy+1}`,INK,8.4);L(`M${X+sx} ${Y+sy}Q${X+sx+6} ${hy+8} ${hx-(sx<0?7:0)} ${hy+1}`,'#2f5fa0',5)}for(const s of[-7,0])S(ov(hx+s,hy+1,4.2),'#ffcf56','#d9962a',{lw:2});
 return[hx+Math.cos(a)*(l+2),hy+Math.sin(a)*(l+2)]}
function gull(t,m='n',hop=0){at(0,-hop,0,.42,()=>{L('M-6 34v12M6 34v12','#ff9d3c',4);S('M-34 6Q-20-8-6-6Q24-4 20 20Q12 38-10 34Q-28 30-34 6Z','#ffffff','#c5d2e4');S('M-36 4Q-14 0 4 14Q-10 28-28 20Z','#8fa3c0','#64789a',{lw:2.4});S(ov(10,-14,17,16),'#ffffff','#d3ddec');S('M24-16Q40-16 44-8Q36-3 24-6Z','#ffb63c','#dd861c',{lw:2.4});eyes(12,-17,6,3.2,m);S('M2 2L11 6L2 11ZM20 2L11 6L20 11Z',RED,0,{lw:2})})}
/* ---------- sound: all of it is made here */
let AC=null,out=null,mus=null,nb=null;
function wake(){try{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();const cp=AC.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;out=AC.createGain();out.gain.value=muted?0:.62;out.connect(cp);cp.connect(AC.destination);mus=AC.createGain();mus.gain.value=.5;mus.connect(out)}if(AC.state!=='running'&&!asleep)AC.resume()}catch(e){AC=null}}
const live=()=>AC&&!muted&&AC.state==='running';
function tone(f,d=.12,o={}){if(!live())return;try{const t=(o.when||AC.currentTime)+(o.at||0),s=AC.createOscillator(),a=AC.createGain();s.type=o.type||'triangle';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(o.v||.2,t+(o.a||.006));a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(a);a.connect(o.m?mus:out);s.start(t);s.stop(t+d+.03)}catch(e){}}
function noise(d,o={}){if(!live())return;try{if(!nb){nb=AC.createBuffer(1,AC.sampleRate*1.5,AC.sampleRate);const b=nb.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const t=(o.when||AC.currentTime)+(o.at||0),s=AC.createBufferSource(),q=AC.createBiquadFilter(),a=AC.createGain();s.buffer=nb;s.loop=true;q.type=o.type||'bandpass';q.frequency.setValueAtTime(o.f||900,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);q.Q.value=o.q||1;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(o.v||.15,t+(o.a||.01));a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(a);a.connect(o.m?mus:out);s.start(t,Math.random());s.stop(t+d+.03)}catch(e){}}
const NOTE=n=>220*Math.pow(2,n/12),SC=[0,2,4,7,9,12,14,16,19,21,24];
const run=(L,st=.07,d=.22,v=.16,ty='triangle')=>L.forEach((n,i)=>tone(NOTE(n),d,{at:i*st,v,type:ty}));
const SND={
 charge(){tone(180,.5,{to:420,v:.07,type:'sine'})},cast(){noise(.34,{f:700,to:2600,v:.2,q:1.4});tone(300,.2,{to:640,v:.1})},
 land(sw){noise(.26,{f:500,to:180,v:.24,type:'lowpass'});tone(sw?660:330,.16,{to:sw?990:220,v:.13});if(sw)run([16,21,28],.06,.3,.1)},
 twitch(){tone(520,.07,{to:700,v:.09})},nibble(){tone(420,.06,{v:.14});tone(420,.06,{at:.09,v:.1})},soon(){tone(260,.18,{to:150,v:.12})},
 bite(){tone(880,.1,{v:.24,type:'square'});tone(1175,.22,{at:.08,v:.2,type:'square'});noise(.2,{f:300,v:.3,type:'lowpass'})},
 hook(q){tone(300+q*120,.16,{to:900+q*200,v:.2});noise(.16,{f:1800,v:.12})},miss(){tone(330,.3,{to:180,v:.13})},
 wind(p,mid){tone(NOTE(SC[Math.min(10,p*10|0)]+(mid?12:0)),.07,{v:mid?.075:.05,type:'triangle'});noise(.02,{f:3200,v:.045,q:3})},
 slip(){tone(240,.16,{to:130,v:.13,type:'sawtooth'})},back(){tone(500,.1,{to:760,v:.1})},dash(){noise(.16,{f:900,to:2200,v:.09})},eek(){tone(900,.12,{to:1500,v:.07})},boing(){tone(170,.16,{to:330,v:.08,type:'sine'})},tick(){tone(1500,.03,{v:.07,type:'square'})},
 bell(){tone(1320,.9,{v:.14,type:'sine'});tone(2640,.6,{v:.06,type:'sine'})},gustT(){noise(.7,{f:300,to:900,v:.12})},gust(){noise(.8,{f:900,to:500,v:.26,q:.7})},boltT(){noise(.9,{f:90,to:240,v:.35,type:'lowpass',a:.5})},zap(){noise(.25,{f:3000,to:600,v:.3});tone(1200,.2,{to:90,v:.2,type:'sawtooth'})},flash(){noise(.5,{f:220,to:70,v:.5,type:'lowpass'});tone(1400,.12,{v:.08})},
 parcel(){run([12,19],.08,.2,.1)},gotP(){run([12,16,19,24],.06,.25,.14)},
 win(r,cl){const b=[0,4,7,12];run(b.map(n=>n+r*2),.075,.3,.17);if(r>=2)run([16,19,24].map(n=>n+r*2),.075,.4,.13);if(cl)tone(NOTE(28+r*2),.5,{at:.3,v:.1,type:'sine'});noise(.3,{f:2400,v:.08,at:.02})},
 big(){run([0,7,12,16,19,24,28,31],.09,.7,.17);for(const n of[0,7,12,16])tone(NOTE(n),1.6,{at:.75,v:.1});noise(.8,{f:3000,v:.1,at:.7})},
 lose(){run([7,4,0],.13,.28,.12)},coin(i=0){tone(1250+i*60,.09,{v:.07,type:'square'});tone(1870+i*60,.12,{at:.04,v:.05,type:'square'})},buy(){noise(.05,{f:2400,v:.2});run([12,16,24],.06,.24,.14)},tap(){tone(620,.05,{v:.08})},no(){tone(200,.12,{v:.12})},
 page(){noise(.13,{f:2400,to:1200,v:.1})},stamp(){noise(.09,{f:160,v:.7,type:'lowpass'});tone(120,.1,{to:70,v:.3,type:'sine'})},clink(){tone(1900,.14,{v:.05})},
 deep(){tone(70,3.4,{to:46,v:.4,type:'sine',a:.8});tone(105,3.2,{to:69,v:.16,type:'triangle',a:.8});for(let i=0;i<4;i++)tone(1100,.03,{at:.5+i*.7,v:.06,type:'square'})},
 roar(){tone(120,.9,{to:60,v:.3,type:'sawtooth',a:.1});noise(.9,{f:260,to:90,v:.35,type:'lowpass',a:.1})},yawn(){tone(260,1.4,{to:110,v:.16,type:'sine',a:.4})},lap(){run([0,7,12,19],.09,.4,.16)},flip(){tone(200,.5,{to:800,v:.12,type:'sine'})},hour(){tone(784,.7,{v:.07,type:'sine'});tone(588,.8,{at:.35,v:.07,type:'sine'})}};
/* music: a small band that knows where you are */
let mNext=0,mI=0;const PROG=[[0,9,5,7],[5,0,7,0],[9,5,2,4],[9,7,5,7],[0,4,5,7],[5,9,0,7],[2,4,9,7],[9,5,0,4]],MAJ={0:[0,4,7],2:[2,5,9],4:[4,7,11],5:[5,9,12],7:[7,11,14],9:[9,12,16]},KEY=[3,5,0,-2,1,6,-1,2],BPM=[88,96,80,92,108,84,100,86];
const PAT=[[0,1,2,1,0,2,1,2],[0,2,1,2,0,2,1,1],[0,-1,1,-1,2,-1,1,-1],[0,0,2,1,0,2,-1,1],[0,2,1,2,2,1,0,1],[2,-1,1,0,2,-1,1,-1],[0,1,2,2,1,0,1,2],[0,-1,2,1,-1,2,0,-1]];
function music(){if(!live())return;const k=s.m.sky,ft=s.ph==='fight',boss=ft&&s.f.boss,bpm=BPM[k]*(boss?1.3:ft?1.18:1),st=30/bpm;if(mNext<AC.currentTime-.3)mNext=AC.currentTime+.05;while(mNext<AC.currentTime+.18){const bar=(mI>>3)%4,b=mI%8,ch=MAJ[PROG[k][bar]],K=KEY[k]+(k===6&&bar%2?-1:0),w=mNext;
  if(b===0)tone(NOTE(ch[0]+K-24+(boss?0:0)),st*3.4,{when:w,v:.16,m:1,type:'triangle'});if(b===4)tone(NOTE(ch[(bar%2)+1]+K-24),st*2.4,{when:w,v:.1,m:1});
  const n=PAT[k][b];if(n>=0&&(ft||mI%64<48||b%2===0))tone(NOTE(ch[n]+K+(k===5?12:0)),st*(k===2||k===7?3:1.5),{when:w,v:ft?.055:.07,m:1,type:k===4?'square':k===5||k===7?'sine':'triangle'});
  if(!ft&&mI%32>=16&&b%4===2)tone(NOTE(ch[(mI>>2)%3]+K+12),st*2.6,{when:w,v:.045,m:1,type:'sine'});
  if(ft){noise(.03,{when:w,f:6500,v:b%2?.025:.05,m:1,type:'highpass'});if(b===0||b===4||(boss&&b===6))tone(110,.12,{when:w,to:48,v:.26,m:1,type:'sine'});if(b===2||b===6)noise(.07,{when:w,f:1700,v:.07,m:1})}
  mI++;mNext+=st}}
/* ---------- what is kept */
const $=i=>document.getElementById(i),KEY1='fishing-for-tuesday-1',KEY2='fishing-for-tuesday-options';
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
let opt={v:1,mute:0,h:{}};try{const o=JSON.parse(store.get(KEY2)||'null');if(o&&typeof o==='object'){opt.mute=o.mute?1:0;if(o.h&&typeof o.h==='object')opt.h={...o.h}}}catch(e){}
let muted=!!opt.mute,asleep=false;
setSeed((Date.now()^(Math.random()*1e9))>>>0);
const readSave=()=>{try{return mend(JSON.parse(store.get(KEY1)||'null'))}catch(e){return null}};
let s,sure=false;{const m=readSave();sure=!!m;s=fresh(m)}
/* if nothing could be read at the start, look once more before writing: an older, longer game must never be written over */
function save(){if(!sure){const m=readSave();sure=true;if(m&&m.st.got>s.m.st.got){s=fresh(m);story=null;todo=[];leap=null;built=-1;dirty=1;return}}store.set(KEY1,JSON.stringify(s.m))}
function saveOpt(){store.set(KEY2,JSON.stringify(opt))}
function setMute(v){muted=!!v;opt.mute=muted?1:0;saveOpt();if(out)out.gain.value=muted?0:.62;if(!muted)wake();drawSnd()}
const calmM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)')}catch(e){return{matches:false}}})();const calm=()=>calmM.matches;

/* ---------- sizes. SURF is where the clouds begin, SEAB where the deep ends */
const cv=$('c'),x=cv.getContext('2d',{alpha:false});
let W=1,H=1,DPR=1,dprCap=2,U=1,L0=0,SP=300,TOP=8,BOT=800,SURF=300,SEAB=700,HUDB=60,BX=70,built=-1,skyC=null,seaC=null,wv=[],far=null,KS=1;
let was='';function size(){const e=getComputedStyle($('edge')),sT=parseFloat(e.paddingTop)||0,sB=parseFloat(e.paddingBottom)||0,now=[Page.innerWidth,Page.innerHeight,sT,sB,dprCap,window.devicePixelRatio].join();if(now===was)return;was=now;W=Math.max(200,Page.innerWidth);H=Math.max(300,Page.innerHeight);TOP=sT+8;BOT=H-(sB?sB+46:10);DPR=Math.min(dprCap,window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 U=clamp(Math.min(W/390,(BOT-TOP)/640),.6,1.5);SP=Math.min(W,660*U);L0=(W-SP)/2;HUDB=TOP+47;const free=BOT-60-HUDB;SURF=HUDB+Math.max(134*U,free*.4);SEAB=BOT-64;BX=L0+82*U;KS=clamp((SURF-HUDB-34*U)/(150*U),.5,1.1);artK=clamp(DPR*U*.85,.8,2.4);
 const q=(el,o)=>{for(const k in o)el.style[k]=typeof o[k]==='number'?o[k]+'px':o[k]};const pw=Math.min(W-20,SP-20,560),pl=(W-pw)/2;
 q($('hud'),{left:pl,width:pw,top:TOP});q($('nav'),{left:pl,width:pw,top:BOT-56});q($('say'),{left:W>700?BX+92*U:pl,maxWidth:Math.min(pw,430),top:HUDB+6});q($('der'),{left:pl,width:pw,top:HUDB+6});q($('call'),{left:W/2,top:SEAB-48});
 q($('sheet'),{left:pl,width:pw,top:TOP,height:Math.min(BOT-TOP,860)});q($('card'),{left:(W-Math.min(pw,380))/2,width:Math.min(pw,380),maxHeight:BOT-TOP});
 document.body.classList.toggle('short',BOT-TOP<470);built=-1;shC.clear();artC.clear();kiteC.clear();hullC=null;placeCard();if(panel)pages();if(fin){const c=$('fin');c.width=cv.width;c.height=cv.height}q($('quit'),{left:W/2,top:BOT-54})}
const xOf=c=>BX+44*U+c*(L0+SP-24*U-BX-44*U),yOf=y=>SURF+20*U+y*(SEAB-SURF-34*U),cOf=X=>(X-BX-44*U)/(L0+SP-24*U-BX-44*U);
function build(k){built=k;const p=PAL[k];skyC=bakeSky(k,W,SURF+60*U);
 const h=H-SURF,o=g;seaC=cvs(W*DPR,h*DPR);g=seaC.getContext('2d');g.scale(DPR,DPR);const N=11;for(let i=0;i<=N;i++){g.fillStyle=ramp(p.s,.14+.86*Math.pow(i/N,.85));g.beginPath();const y=(SEAB-SURF+30*U)*(i/N)*1.02;g.moveTo(0,h);g.lineTo(0,y);for(let X=0;X<=W+20;X+=12)g.lineTo(X,y+Math.sin(X/(52*U)+i*1.9)*4*U*(i?1:0));g.lineTo(W,h);g.fill()}
 g.globalAlpha=.09;g.fillStyle='#fff';for(let i=0;i<5;i++){const X=L0+SP*(.18+i*.2);g.beginPath();g.moveTo(X,0);g.lineTo(X+(26+i*5)*U,0);g.lineTo(X-(40-i*8)*U,h*.8);g.lineTo(X-(100-i*8)*U,h*.8);g.fill()}g.globalAlpha=1;g=o;
 const wide=n=>{const r=n*U,st=Math.round((W+r*4)/(r*1.7));return st*r*1.7};wv=[[15,mix(p.s[0],p.s[1],.45),mix(p.s[1],p.s[2],.5),p.s[0],1],[17,p.s[0],p.s[1],mix(p.s[0],'#ffffff',.6),1],[24,ramp(p.s,.42),ramp(p.s,.34),ramp(p.s,.3),2],[30,ramp(p.s,.62),ramp(p.s,.54),ramp(p.s,.5),2],[36,ramp(p.s,.84),ramp(p.s,.76),ramp(p.s,.7),2],[34,ramp(p.s,1),ramp(p.s,.9),ramp(p.s,.82),3+Math.ceil(Math.max(0,H-BOT)/(34*U*.62))]].map(([r,a,b,c,n],i)=>scallops(wide(r),r*U,a,b,c,n,i===5?H-BOT+130*U:0));
 {const w=W+260*U,q=cvs(w*DPR,110*U*DPR);g=q.getContext('2d');g.scale(DPR,DPR);rS=k*77+3;for(let i=0;i<5;i++)puffCloud((i+.3+rnd()*.4)*w/5,(40+rnd()*34)*U,(12+rnd()*12)*U,p.a[0],p.a[k===7?2:1],'');far={c:q,w,h:110*U};g=o}}
function strip(i,y,off,a=1){const b=wv[i];if(!b)return;let X=-((off%b.w)+b.w)%b.w;x.globalAlpha=a;for(;X<W;X+=b.w)x.drawImage(b.c,X,y,b.w+.5,b.h);x.globalAlpha=1}

/* ---------- effects */
let clock=0,bits=[],floats=[],shake=0,slow=0,flashA=0,leap=null,sayT=0,sayH=0,sayQ=null,story=null,todo=[],coinS=0,coinPop=0,wasOn=true,windT=0,tipX=0,tipY=0,rodA=-.9,pullA=0,upT=0,moodT=0,mood='n',gullT=0,gm='n',dim=0,hookPop=0,hopG=0,rv=0,riv=null,boltF=0;
const rf=(a,b)=>a+(b-a)*Math.random();
function bit(X,Y,k,c,v=90,o={}){if(bits.length>170)bits.shift();const a=o.a===undefined?Math.random()*TAU:o.a+rf(-.5,.5),q=v*rf(.35,1);bits.push({x:X,y:Y,k,c,vx:Math.cos(a)*q*U,vy:Math.sin(a)*q*U,g:(o.g||0)*U,r:(o.r||4)*U*rf(.6,1.2),t:0,l:(o.l||.7)*rf(.7,1.2),s:rf(0,6),w:rf(-6,6),d:o.d===undefined?1.6:o.d})}
const burst=(X,Y,n,k,C,v,o)=>{const m=calm()?Math.ceil(n/3):n;for(let i=0;i<m;i++)bit(X,Y,k,C[i%C.length],v,o)};
const puffs=(X,Y,n,v=80)=>burst(X,Y,n,'puff',[PAL[s.m.sky].s[0],PAL[s.m.sky].s[1]],v,{r:8,l:.7,g:-20});
function floatT(X,Y,t,c='#fff',z=18,l=1.1){floats.push({x:clamp(X,60,W-60),y:Y,t,c,z:z*Math.max(.85,U),a:0,l});if(floats.length>9)floats.shift()}
/* news about hour, weather and rules: one under the other, never two on one spot */
function notice(t,c,z,l){const L1=floats.filter(f=>f.nt);if(L1.length>1){floats.splice(floats.indexOf(L1[0]),1);L1.shift()}floatT(W/2+(s.ph==='fight'?0:SP*.1),HUDB+86*U,t,c,z,l);const f=floats[floats.length-1];f.nt=1;if(L1.length)f.y=L1[0].y>HUDB+100*U?HUDB+86*U:HUDB+114*U}
function drawBits(dt){for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt;if(b.t>b.l){bits.splice(i,1);continue}b.vy+=b.g*dt;b.vx*=1-b.d*dt;b.vy*=1-b.d*dt*.6;b.x+=b.vx*dt;b.y+=b.vy*dt;const q=b.t/b.l,a=1-q*q,r=b.r;x.globalAlpha=a;x.fillStyle=b.c;
 if(b.k==='puff'){x.globalAlpha=a*.85;x.beginPath();x.arc(b.x,b.y,r*(.6+q),0,TAU);x.fill()}
 else if(b.k==='star'){x.save();x.translate(b.x,b.y);x.rotate(b.s+b.w*b.t);x.beginPath();for(let j=0;j<8;j++){const z=j%2?r*.36:r;x.lineTo(Math.cos(j*TAU/8)*z,Math.sin(j*TAU/8)*z)}x.fill();x.restore()}
 else if(b.k==='paper'){x.save();x.translate(b.x,b.y);x.rotate(b.s+b.w*b.t);x.scale(1,Math.cos(b.t*9+b.s));x.fillRect(-r,-r*.6,r*2,r*1.2);x.restore()}
 else if(b.k==='coin'){x.save();x.translate(b.x,b.y);x.scale(Math.abs(Math.cos(b.t*10+b.s))*.8+.2,1);x.beginPath();x.arc(0,0,r,0,TAU);x.fillStyle='#ffd34f';x.fill();x.strokeStyle='#8a5a00';x.lineWidth=1.5*U;x.stroke();x.restore()}
 else if(b.k==='ring'){x.strokeStyle=b.c;x.lineWidth=3*U*(1-q);x.beginPath();x.ellipse(b.x,b.y,r*(1+q*5),r*(1+q*5)*.4,0,0,TAU);x.stroke()}
 else{x.beginPath();x.arc(b.x,b.y,r*(1-q*.6),0,TAU);x.fill()}}x.globalAlpha=1}
function text(t,X,Y,z,c='#fff',o={}){x.font=`${o.w||800} ${z}px ${o.ser?'Georgia,"Noto Serif",serif':'ui-rounded,"Avenir Next","Segoe UI",Roboto,system-ui,sans-serif'}`;x.textAlign=o.al||'center';x.textBaseline='middle';if(o.ol!==0){x.lineJoin='round';x.strokeStyle=o.ol||INK;x.lineWidth=z*.24;x.strokeText(t,X,Y)}x.fillStyle=c;x.fillText(t,X,Y)}
function drawFloats(dt){for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.a+=dt;if(f.a>f.l){floats.splice(i,1);continue}const q=f.a/f.l,k=q<.14?.6+q*3.6:1.1-Math.min(.1,(q-.14));x.globalAlpha=q>.7?(1-q)/.3:1;x.save();x.translate(f.x,(f.nt?Math.max(f.y,HUDB+(sayT>0?sayH+14:0)+(s.ph==='fight'?78:30)+(s.derby?50:0)+(f.y>HUDB+100*U?38*U:0)):f.y)-q*30*U);x.scale(k,k);if(f.nt){x.font=`800 ${f.z}px ui-rounded,"Avenir Next","Segoe UI",Roboto,system-ui,sans-serif`;const w=x.measureText(f.t).width+26;x.fillStyle=INK;rr2(-w/2,-f.z*.86,w,f.z*1.72,f.z*.8);x.fill()}text(f.t,0,0,f.z,f.c);x.restore()}x.globalAlpha=1}

/* ---------- words from people */
function say(who,t,l){sayT=l||clamp(2.2+t.length*.055,3.2,8);const e=$('say'),c=e.firstElementChild;e.style.top=HUDB+(s.derby?56:6)+'px';e.classList.remove('off');c.style.display=who===null?'none':'';if(who!==null){const q=c.getContext('2d');q.clearRect(0,0,92,92);q.drawImage(faceArt(who,'n',120),-2,0,96,96)}e.lastElementChild.textContent=t;sayQ=t;sayH=e.offsetHeight}
function hush(){sayT=0;$('say').classList.add('off')}
const hint=(k,who,t,l)=>{if(opt.h[k])return false;opt.h[k]=1;saveOpt();say(who,t,l);return true};

/* ---------- what happened in the rules, turned into things you see and hear */
const fx=()=>lerp(xOf(.84),BX+74*U,clamp(s.f?s.f.p:0,0,1)),floatXY=()=>[xOf(s.fl?s.fl.x:.5),SURF+6*U];
function events(){for(const e of s.ev){const[k,a,b,c]=e,f=s.f;
 if(k==='charge')SND.charge();
 else if(k==='recast')SND.charge();
 else if(k==='cast'){SND.cast();mood='h';moodT=.6}
 else if(k==='land'){const[X,Y]=floatXY();SND.land(b);puffs(X,Y,b?12:7,90);bit(X,Y,'ring','#fff',0,{r:9,l:.6});if(b){burst(X,Y,12,'star',['#ffe37a','#fff'],150,{r:6});floatT(X,Y-26*U,'Sweet spot!','#ffe37a',19)}}
 else if(k==='twitch'){SND.twitch();const[X,Y]=floatXY();bit(X,Y,'ring','#fff',0,{r:7,l:.4});hint('tw',0,'Tapping wiggles the bait. They come a little sooner.')}
 else if(k==='nibble'){SND.nibble();const[X,Y]=floatXY();bit(X,Y,'ring','#fff',0,{r:6,l:.4})}
 else if(k==='soon'){SND.soon();const[X,Y]=floatXY();floatT(X,Y-26*U,'Too soon','#ffd0c8',17);hint('soon',0,'That was only a nibble. Wait until the float goes right under.')}
 else if(k==='bite'){SND.bite();const[X,Y]=floatXY();puffs(X,Y,8,110);shake=calm()?0:.12;mood='x';moodT=1;}
 else if(k==='hook'){SND.hook(a);if(a){const[X,Y]=floatXY();floatT(X,Y-30*U,a===2?'Quick!':'Good','#fff',17)}hookPop=1}
 else if(k==='miss'||k==='missA'){SND.miss();const[X,Y]=floatXY();floatT(X,Y-26*U,k==='miss'?'It let go':'It is coming back','#fff',17);if(k==='miss'&&s.derby)dirty=1}
 else if(k==='fight'){wasOn=true;hushIf();if(s.m.tut>0&&!f.boss)ruleHint(f)}
 else if(k==='legend'){hush();SND.roar();dim=1;shake=calm()?0:.5;story={k:'legend',t:0,l:2.5,i:LEG[a].i,lap:b}}
 else if(k==='lapgo')ruleHint(f);
 else if(k==='lap'){SND.lap();const X=fx(),Y=yOf(f.y);puffs(X,Y,22,190);burst(X,Y,18,'star',['#ffe37a','#fff'],220,{r:7});slow=calm()?0:.35;shake=calm()?0:.35;if(f.tip){floatT(BX+30*U,SURF-60*U,'+'+f.tip,'#ffe37a',20);for(let i=0;i<9;i++)bit(X,Y,'coin','',210,{r:6,g:300,l:1});SND.coin()}if(LEG[7].i===f.i){const n=PARTS[a];floatT(W/2,SURF+(SEAB-SURF)*.3,n,'#fff',30,1.6)}else floatT(W/2,SURF+(SEAB-SURF)*.3,a===f.laps-1?'Last pull!':'It has more in it!','#fff',22,1.5)}
 else if(k==='slip'){SND.slip()}
 else if(k==='daisy'){floatT(fx(),yOf(f.hy)-40*U,'Forgiven','#ffd1ef',17);SND.back()}
 else if(k==='tape'){floatT(fx(),yOf(f.hy)-40*U,'Red tape!','#ff9a8c',22);SND.big();burst(fx(),yOf(f.y),16,'paper',[RED,'#fff'],200)}
 else if(k==='back')SND.back();
 else if(k==='dash'){SND.dash();puffs(fx(),yOf(f.y),4,60)}
 else if(k==='eek')SND.eek();else if(k==='boing')SND.boing();else if(k==='tick')SND.tick();
 else if(k==='bell'){SND.bell();bit(fx(),yOf(f.hy),'ring','#ffe37a',0,{r:14,l:.7});floatT(fx(),yOf(f.hy)-46*U,'Ding!','#ffe37a',18)}
 else if(k==='gustTell')SND.gustT();else if(k==='gust')SND.gust();
 else if(k==='boltTell'){SND.boltT();if((opt.h.bolt2||0)<4){opt.h.bolt2=(opt.h.bolt2||0)+1;floatT(fx(),yOf(f.hy)-52*U,'Let go!','#ffe37a',22,.9)}}
 else if(k==='zap'){SND.zap();boltF=.3;shake=calm()?0:.4;floatT(fx(),yOf(f.hy)-46*U,'Zapped','#fff',20);burst(fx(),yOf(f.hy),14,'star',['#ffe37a','#fff'],220)}
 else if(k==='flash'){SND.flash();boltF=.3;floatT(fx(),yOf(f.y)-46*U,'Stunned!','#ffe37a',19)}
 else if(k==='yawn'){SND.yawn();floatT(fx(),yOf(f.y)-60*U,'Yaaawn… slow hoop','#e4dcff',18,1.5)}
 else if(k==='roar'){SND.roar();shake=calm()?0:.4;floatT(fx(),yOf(f.y)-60*U,'Shove!','#ffd0c8',20)}
 else if(k==='decoy'){SND.eek();puffs(fx(),yOf(f.y),14,140);floatT(fx(),yOf(f.y)-60*U,'Which one?','#fff',20)}
 else if(k==='flip'){SND.flip();floatT(W/2,yOf(.5)-60*U,a?'Upside down! Hold = down':'Right way up. Hold = up','#ffe37a',20,1.6)}
 else if(k==='parcel'){SND.parcel();hint('par',0,'A lost parcel! Hold the hoop on it for a moment to grab it. If you dare.')}
 else if(k==='gotParcel'){SND.gotP();const X=fx(),Y=yOf(a);burst(X,Y,14,'paper',['#d9a86c',RED,'#fff'],170);floatT(X,Y-20*U,'Parcel!','#ffe37a',20)}
 else if(k==='win')won(a);
 else if(k==='lose'){SND.lose();const X=fx(),Y=yOf(.5);puffs(X,Y,14,150);mood='s';moodT=1.4;const F=FISH[a];if(F.rar===5&&!s.long){const m=s.m;say(m.sky===7?7:0,a===FI.tue?(m.lap>0?'It slipped off, tired. Next time it starts from '+PARTS[Math.max(0,m.lap-1)].toLowerCase()+'.':'It got away. Tuesday is in no hurry. Try again when you like.'):'It got away, but it is tired now. The next try will be easier.',5)}else floatT(X,Y-30*U,b?'Off it goes. You kept the parcel':'Off it goes','#fff',18)}
 else if(k==='letter'){if(b){todo.push(()=>{say(a,'You found it! Open Letters for your reward.',4);SND.parcel()})}dirty=1}
 else if(k==='sold'){for(let i=0;i<Math.min(16,4+b*2);i++)setTimeout(()=>{if(!asleep){bit(BX-40*U,SURF-30*U,'coin','',220,{r:6,g:320,a:-1.3,l:1.1});if(i%2===0)SND.coin(i)}},i*38);floatT(BX+10*U,SURF-70*U,'+'+fmt(a),'#ffe37a',26,1.5);gm='h';gullT=2;hopG=1}
 else if(k==='full')todo.push(()=>{const n=s.m.basket.length,q=mixOf(s.m),v=sell(s);if(v)hint('full',0,'Basket full, so I bought the lot. More kinds in one basket means a better price.')||say(0,`${n} things, ${q} ${q===1?'kind':'kinds'}. Here is ${fmt(v)}.`,3)});
 else if(k==='page')todo.push(()=>pageCard(a));
 else if(k==='hour'){SND.hour();notice({d:'Dawn',n:'Daytime',k:'Dusk',m:'Night'}[a],'#fff',22,1.6)}
 else if(k==='wx'){dirty=1;notice(WX[a]+(a==='g'?'! Rare marks x2':''),a==='g'?'#ffe37a':'#fff',22,1.8);if(a==='g')SND.gotP()}
 else if(k==='sky'){built=-1;dirty=1}
 else if(k==='dcast')dirty=1;
 else if(k==='derbyEnd')todo.push(()=>derbyCard(a));
 else if(k==='longEnd')todo.push(()=>longCard(a));
 else if(k==='longgo')floatT(W/2,SURF+(SEAB-SURF)*.2,a?'Catch '+(a+1):'The long line','#fff',24,1.1)}
 s.ev.length=0}
const fmt=n=>n<1e4?String(n):n<1e6?(n/1e3).toFixed(n<1e5?1:0).replace('.0','')+'k':(n/1e6).toFixed(1)+'m';
function hushIf(){if(sayQ&&sayT>0&&s.m.tut<3)hush()}
function ruleHint(f){const T1={gust:'Gusts push your hoop. The arrows show which way first.',fog:'It fades in the fog. Watch for the little puffs.',bolt:'When it goes dark, let go until the flash.',flow:'Mail winds: one lifts your hoop, one sinks it.',ice:'Ice! The hoop slides. Start early, stop early.',flip:'Upside down! Hold pulls the hoop DOWN here.'}[f.rule];
 if(f.rule){if(!hint('r_'+f.rule,null,T1,6))notice(RULEN[f.rule],'#fff',19,1.6)}}
function won(q){const F=FISH[q.i],X=fx(),Y=yOf(s.f.y),r=F.rar===5?4:q.tr>=0?3:F.rar-1;mood='h';moodT=1.6;upT=1;s.hold=false;hush();save();puffs(X,SURF,10+r*5,130+r*30);burst(X,SURF,6+r*9,r>=3?'paper':'star',r>=3?[RED,'#fff',BLUE,'#ffd34f']:['#ffe37a','#fff'],150+r*50,{r:5+r,g:r>=3?160:0,l:.7+r*.2});
 if(r>=4){SND.big();shake=calm()?0:.5;slow=calm()?0:.6}else SND.win(r,q.clean);leap={i:q.i,tr:q.tr,t:0,x:X,y:Y,l:.62};coinPop=0;
 if(!q.nu&&q.tr<0&&!q.leg||s.long){floatT(BX+70*U,SURF-88*U,F.n,'#fff',19,1.5);floatT(BX+70*U,SURF-62*U,(q.clean?'Clean reel  ':'')+'+'+fmt(q.v),q.clean?'#b8f5cf':'#ffe37a',17,1.5);if(q.rec)floatT(BX+70*U,SURF-114*U,'Your biggest yet!','#ffe37a',17,1.6)}
 dirty=1;save()}

/* ---------- the picture */
function sprite(id,mood,tr,X,Y,sz,t,amp,o){sway(x,art(id,mood,tr),X,Y,sz*1.28,t,calm()?amp*.3:amp,o)}
/* shadows are see-through, so their slices are put together first */
let scr=null;function swayS(c,X,Y,sz,t,amp,o={}){const w=Math.ceil(sz*1.25*DPR);if(!scr)scr=cvs(8,8);if(scr.width<w){scr.width=scr.height=w}const q=scr.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w+4,w+4);q.scale(DPR,DPR);sway(q,c,w/2/DPR,w/2/DPR,sz,t,calm()?amp*.3:amp,o);x.drawImage(scr,0,0,w,w,X-w/2/DPR,Y-w/2/DPR,w/DPR,w/DPR)}
const AMP={cloth:4,sheet:5,kite:2,scarf:5,plane:1.5,shirt:2.5,sock:2,fish:3,tue:4,sender:3,balloon:1,brolly:1.5,bat:3,mitten:1.5,name:1,echo:0,flakes:0,button:0,card:1,frown:2};
function drawSky(t){const k=s.m.sky,p=PAL[k];x.drawImage(skyC,0,0,W,SURF+60*U);const h=hourOf(s.m),hs=1.2,q=(s.m.tod/T.dayLen*4)%1,ed=Math.min(1,q*8,(1-q)*8);
 if(k!==7){if(h==='m'){x.fillStyle=`rgba(28,26,92,${.52*ed})`;x.fillRect(0,0,W,SURF+60*U);x.fillStyle='#fff8dc';for(let i=0;i<34;i++){x.globalAlpha=ed*(.45+.5*Math.sin(t*1.6+i*2.1)**2);x.beginPath();x.arc((i*97.3%100)/100*W,TOP+(i*57.7%100)/100*(SURF-TOP)*.8,(i%3+1)*.55*U,0,TAU);x.fill()}x.globalAlpha=1}
  else if(h==='k'){x.fillStyle=`rgba(206,54,92,${.24*ed})`;x.fillRect(0,0,W,SURF+60*U)}else if(h==='d'){x.fillStyle=`rgba(255,190,140,${.2*ed})`;x.fillRect(0,0,W,SURF+60*U)}}
 const w=s.m.wx;if(w==='r'||w==='s'||w==='f'||w==='n'){x.fillStyle=w==='s'?'rgba(38,40,84,.42)':w==='n'?'rgba(226,234,255,.25)':w==='f'?'rgba(222,216,232,.42)':'rgba(70,84,130,.25)';x.fillRect(0,0,W,SURF+60*U)}
 if(far){const off=(t*(w==='w'||w==='s'?16:6))%far.w;x.globalAlpha=.85;for(let X=-off;X<W;X+=far.w)x.drawImage(far.c,X,HUDB+(k===6?26:4)*U,far.w,far.h);x.globalAlpha=1}
 lively(k,t);
 if(w==='g'){x.save();x.globalAlpha=.6;const C=['#ff8a7a','#ffc46b','#fff09a','#8fe0b8','#8fc4f2'];C.forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=5*U;x.beginPath();x.arc(L0+SP*.55,SURF+30*U,(150-i*5)*U,Math.PI,TAU);x.stroke()});x.restore()}}
/* the things that move in each sky */
function lively(k,t){g=x;const wd=s.m.wx==='w'?1.9:1;
 if(k===1){const y0=SURF-118*U,A=L0+.02*SP,B=L0+.98*SP,C=['#ef6a5c','#fff6e2','#ffd056','#79c7e8','#f39ac6','#8fd6a8'];for(let r=0;r<2;r++){const y=y0+r*44*U,sg=16*U;x.strokeStyle='#2f7fa0';x.lineWidth=1.6*U;x.beginPath();x.moveTo(A,y-20*U);x.quadraticCurveTo((A+B)/2,y+sg*1.6-14*U,B,y-20*U);x.stroke();for(let i=0;i<7;i++){const q=(i+.7+r*.35)/7.6;if(r===0&&q<.35)continue;const X=lerp(A,B,q),Y=y-20*U+(sg*1.6+6*U)*2*q*(1-q),a=Math.sin(t*2.2*wd+i*.8+r)*.16*wd+(s.f&&s.f.gA>0?s.f.gD*-.5:0);at(X,Y,a,.62*U,()=>{const c=C[(i+r*2)%6];if((i+r)%3===0)F('M-15 0H15L22 12L14 16V40H-14V16L-22 12Z',c);else if((i+r)%3===1)F('M-16 0H16V36Q8 30 0 36Q-8 42-16 36Z',c);else F('M-5 0H6V20Q18 24 14 32H-2Q-6 26-5 0Z',c);L('M-10 0v6M10 0v6','#b3742e',3)})}}}
 if(k===2){const X=L0+SP*.4+Math.sin(t*.9)*5*U,Y=HUDB+44*U;L(`M${L0+SP*.4} ${TOP}L${X} ${Y}`,'#3a2d47',2.4*U);x.globalAlpha=.22+.05*Math.sin(t*7);F(ov(X,Y+8*U,34*U),'#ffe9a0');x.globalAlpha=1;F(ov(X,Y+8*U,9*U),'#fff3b8');F(`M${X-6*U} ${Y-4*U}h${12*U}v${7*U}h${-12*U}z`,'#5a4660');for(let i=0;i<9;i++){x.globalAlpha=.5;F(ov(L0+((i*83+t*6)%400)/400*SP,HUDB+(40+((i*47+Math.sin(t+i)*9)%110))*U,1.4*U),'#fff6d8')}x.globalAlpha=1}
 if(k===3)for(let i=0;i<8;i++){const a=Math.sin(t*2.4+i*1.9);if(a>.2){x.globalAlpha=(a-.2)*.9;F(ov(L0+SP*(.5+.5*((i*37)%100)/100),SURF-(34+(i*29)%60)*U,2.6*U),'#ffe37a')}}x.globalAlpha=1;
 if(k===4)for(let i=0;i<7;i++){const q=((t*.045+i/7)%1),X=L0-20*U+q*(SP+40*U),Y=HUDB+(56+36*Math.sin(q*7+i))*U;at(X,Y,Math.sin(t*3+i)*.3,.6*U,()=>{F('M-12-8H12V8H-12Z','#fffaf0');L('M-12-8L0 2L12-8','#d6a9a0',1.8);F('M-12-8h6v3h-6zM6 5h6v3h-6z',i%2?RED:BLUE)})}
 if(k===7&&!calm()){const q=(t*.16)%1;if(q<.12){const X=L0+SP*(1-q*3),Y=HUDB+(20+q*400)*U;L(`M${X} ${Y}l${44*U} ${-20*U}`,'#fff6d8',2*U,1-q*8)}}}
function weather(t){const w=s.m.wx,n=calm()?14:46;if(w==='r'||w==='s'||w==='g'){x.strokeStyle=w==='g'?'rgba(255,240,170,.75)':'rgba(235,244,255,.55)';x.lineWidth=1.5*U;x.beginPath();for(let i=0;i<n;i++){const v=.9+(i%5)*.12,X=((i*61.7+t*-60)%(W+60)+W+60)%(W+60)-20,Y=(i*97.1+t*620*v)%(SURF+30*U);x.moveTo(X,Y);x.lineTo(X-4*U,Y+13*U)}x.stroke()}
 if(w==='n'){x.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<n;i++){const X=((i*61.7+Math.sin(t+i)*16+t*14)%(W+20)),Y=(i*97.1+t*(38+i%4*12))%(SURF+30*U);x.beginPath();x.arc(X,Y,(1.2+i%3*.8)*U,0,TAU);x.fill()}}
 if(w==='w'||w==='s'){x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2*U;x.lineCap='round';for(let i=0;i<(calm()?3:7);i++){const q=(t*.55+i*.37)%1,X=-90*U+q*(W+200*U),Y=HUDB+(24+(i*53)%130)*U;x.globalAlpha=Math.sin(q*Math.PI)*.8;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+30*U,Y-7*U,X+62*U,Y);if(i%2)x.arc(X+62*U,Y-6*U,6*U,1.5,-2,true);x.stroke()}x.globalAlpha=1}
 if(w==='f'){for(let i=0;i<4;i++){x.globalAlpha=.2;const X=((i*170+t*9)%(W+300))-150;x.fillStyle='#fff';x.beginPath();x.ellipse(X,SURF-(20+i*26)*U,130*U,16*U,0,0,TAU);x.fill()}x.globalAlpha=1}}
function deepOne(t){const k=s.m.sky,m=s.m,q=clamp(m.stir[k]/T.stir[k],0,1);if(s.f&&s.f.boss||s.boss)return;if(story&&story.k==='pass')return;const L1=LEG[k],lx=L0+SP*(.55+.3*Math.sin(t*.13)),ly=SEAB-18*U-q*12*U;if(m.beat[k]&&!legendReady(m,k))return;x.globalAlpha=.12+.3*q;swayS(shadeArt(L1.id,ramp(PAL[k].s,1)),lx,ly,(110+q*50)*U*1.2,t*.35,6*U,{flip:Math.cos(t*.13)>0});x.globalAlpha=1}
const szOf=(F,u)=>(50+Math.min(1.3,u)*16+F.rar*2)*clamp((SEAB-SURF)/330,.68,1.25);
function shadows(t){const col=ramp(PAL[s.m.sky].s,1);for(const q of s.sh){if(q.a<=0||(s.ph==='fight'||s.ph==='show'||s.ph==='lost')&&q.go)continue;const F=FISH[q.i],X=xOf(q.x),Y=yOf(q.y)+Math.sin(t*1.7+q.ph)*4*U,z=szOf(F,q.u)*1.2;x.globalAlpha=q.a*(s.ph==='fight'?.16:.62);swayS(shadeArt(F.id,col),X,Y,z*1.28,t*.7+q.ph,(AMP[F.id]===undefined?1.5:AMP[F.id])*U,{flip:q.dir<0});if(q.tr>=0&&s.ph!=='fight'){x.globalAlpha=q.a;for(let i=0;i<3;i++){const a=t*2+i*2.1,z2=Math.max(0,Math.sin(t*4+i*2.6))*4.4*U;x.fillStyle=q.tr===3?'#9fe3ff':q.tr===2?'#ff9fc4':'#ffe37a';star4(X+Math.cos(a)*z*.5,Y+Math.sin(a*1.3)*z*.34,z2)}}}x.globalAlpha=1}
function star4(X,Y,r){if(r<.3)return;x.beginPath();for(let j=0;j<8;j++){const z=j%2?r*.32:r;x.lineTo(X+Math.cos(j*TAU/8)*z,Y+Math.sin(j*TAU/8)*z)}x.fill()}
function sunSpot(t){if(!(s.ph==='idle'||s.ph==='charge')||s.boss||s.long)return;const X=xOf(s.sun.x),w=sunW(s)*(xOf(1)-xOf(0)),a=Math.min(1,s.sun.t*3)*(.8+.2*Math.sin(t*4)),G=x.createLinearGradient(0,SURF-90*U,0,SURF+8*U);G.addColorStop(0,'rgba(255,236,140,0)');G.addColorStop(1,'rgba(255,236,140,.85)');x.globalAlpha=a;x.fillStyle=G;x.beginPath();x.moveTo(X-w*.45,SURF-90*U);x.lineTo(X+w*.45,SURF-90*U);x.lineTo(X+w,SURF+8*U);x.lineTo(X-w,SURF+8*U);x.fill();x.globalAlpha=1}
/* its spot on the water lies over the front wave, or nobody sees it */
function sunDisc(t){if(!(s.ph==='idle'||s.ph==='charge')||s.boss||s.long)return;const X=xOf(s.sun.x),w=sunW(s)*(xOf(1)-xOf(0));x.globalAlpha=Math.min(1,s.sun.t*3);x.fillStyle=INK;x.beginPath();x.ellipse(X,SURF+8*U,w+4*U,11.5*U,0,0,TAU);x.fill();x.fillStyle='#ffd21f';x.strokeStyle='#fff';x.lineWidth=2.5*U;x.beginPath();x.ellipse(X,SURF+8*U,w,8*U,0,0,TAU);x.fill();x.stroke();x.fillStyle='#fff';for(let i=0;i<3;i++)star4(X+Math.sin(t*2+i*2)*w*.8,SURF-(12+((t*26+i*24)%60))*U,3.6*U);x.globalAlpha=1}
function boat(t){const bob=calm()?0:Math.sin(t*1.5)*2.6*U,roll=calm()?0:Math.sin(t*1.15+1)*.03,f=s.f,ft=s.ph==='fight'&&f.st==='go',bx=BX,by=SURF-10*U+bob;
 /* the kite and its strings */
 const kx=bx-4*U+Math.sin(t*.8)*7*U-(ft?6*U*pullA:0),ky=HUDB+58*KS*U+Math.sin(t*1.1)*4*U+(s.m.sky===2?8*U:0),ka=-.16+Math.sin(t*.9)*.05+roll,ks=122*KS*U;
 x.strokeStyle='#2b2148';x.lineWidth=1.5*U;x.globalAlpha=.75;x.beginPath();for(const[a,b]of[[-56,-6],[60,-10]]){x.moveTo(bx+a*U,by+b*U);x.lineTo(kx,ky+6*U)}x.stroke();x.globalAlpha=1;
 g=x;{let px=kx-Math.sin(ka)*56*KS*U*-1,py=ky+Math.cos(ka)*54*KS*U;px=kx+Math.sin(-ka)*54*KS*U;const n=6;let d=`M${px} ${py}`;const pts=[];for(let i=1;i<=n;i++){const X=px-(i*13)*KS*U,Y=py+(Math.sin(t*2.4-i*.9)*6+i*2)*KS*U;pts.push([X,Y]);d+=`L${X.toFixed(1)} ${Y.toFixed(1)}`}const c=KC[s.m.kite];x.strokeStyle=INK;x.lineWidth=1.8*U;x.stroke(new Path2D(d));pts.forEach(([X,Y],i)=>{if(i%2)at(X,Y,Math.sin(t*2-i)*.5,KS*U,()=>{x.fillStyle=c[(i>>1)%3];x.strokeStyle=INK;x.lineWidth=1.4;x.beginPath();x.moveTo(0,0);x.lineTo(-7,-5);x.lineTo(-7,5);x.closePath();x.moveTo(0,0);x.lineTo(7,-5);x.lineTo(7,5);x.closePath();x.fill();x.stroke()})})}
 x.save();x.translate(kx,ky);x.rotate(ka);const kc=kiteArt(s.m.kite,Math.round(128*KS*U*DPR));x.drawImage(kc,-ks*.525,-ks*.525,ks*1.05,ks*1.05);x.restore();
 /* gear in the boat, you, the gull */
 x.save();x.translate(bx,by);x.rotate(roll+(ft?.03*pullA:0));x.scale(U*1.08,U*1.08);g=x;
 L('M52-8V-34','#6b4630',3.2);S('M46-46h12v13h-12z','#ffe37a','#f0a93a',{lw:2});F('M44-46h16l-8-7z',INK);
 const n=s.m.basket.length;if(n){for(let i=Math.max(0,n-3);i<n;i++){const F1=FISH[s.m.basket[i][0]],j=i-Math.max(0,n-3);x.drawImage(art(F1.id,'z',-1),-50+j*9,-34-(j%2)*3,24,24)}}S('M-50-16H-22L-25 0H-47Z','#c98a4b','#94602d',{lw:2.2});L('M-48-11h24M-47-6h22','#94602d',1.6);
 x.save();x.translate(-59,-20);x.scale(-1,1);x.scale(-1,1);gull(t,gm,hopG>0?Math.sin(Math.min(1,hopG)*Math.PI)*12:0);x.restore();
 const ch=s.ph==='charge'?s.c:0,want=s.ph==='charge'?-2.3-ch*.35:s.ph==='fly'?-.1:s.ph==='wait'||s.ph==='bite'?-.45:ft?-1.05-pullA*.35:s.ph==='show'?-1.4:-.85;rodA+=(want-rodA)*Math.min(1,(s.ph==='fly'?26:12)*fdt);
 const lean=s.ph==='charge'?-.1-ch*.16:s.ph==='fly'?.2:ft?-.1-pullA*.16:Math.sin(t*1.3)*.02,m=moodT>0?mood:ft?(pullA>.5?'x':'n'):(t%3.7<.13?'z':'n');const tip=angler({a:rodA,lean,m,up:upT>0,t,pull:ft?pullA:0,rod:s.m.rod});x.restore();
 const cr=Math.cos(roll),sr=Math.sin(roll),q=U*1.08;tipX=bx+(tip[0]*cr-tip[1]*sr)*q;tipY=by+(tip[0]*sr+tip[1]*cr)*q;
 x.save();x.beginPath();x.rect(0,0,W,SURF+9*U);x.clip();x.translate(bx,by);x.rotate(roll);const h=hull();x.drawImage(h,-75*U*1.08,-20*U*1.08,150*U*1.08,60*U*1.08);x.restore();
 const hr=hourOf(s.m);if(hr==='m'||hr==='k'||s.m.sky===7||s.m.sky===2){x.save();x.globalCompositeOperation='lighter';const X=bx+56*U,Y=by-42*U,G=x.createRadialGradient(X,Y,2,X,Y,60*U);G.addColorStop(0,'rgba(255,214,110,.55)');G.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=G;x.fillRect(X-60*U,Y-60*U,120*U,120*U);x.restore()}}
const LN={0:['#fff'],1:['#ffb3c7'],2:['#dfe7f5'],3:['#f2a53a'],4:['#fff3a8'],5:['#ff6a5c']};
function line(X,Y,sag){for(const[c,w]of[[INK,3.4],[LN[s.m.line][0],1.8]]){x.strokeStyle=c;x.lineWidth=w*U;x.beginPath();x.moveTo(tipX,tipY);x.quadraticCurveTo((tipX+X)/2,(tipY+Y)/2+sag,X,Y);x.stroke()}}
function flt(X,Y,r=0,k=1){at(X,Y,r,U*k,()=>{S(ov(0,0,7.4),'#ffffff','#cfd6e6',{lw:2.2,sx:-1.5,sy:-2});inside(ov(0,0,7.4),()=>F('M-9-9H9V0H-9Z',RED));L(ov(0,0,7.4),INK,2.2);L('M0-7v-7',INK,2.4)})}
/* no words at the start: a hand shows what to do, and does it at the right moment */
const HAND='M-7 6Q-7-1 0-1Q7-1 7 6V25Q13 21 16 27Q22 23 25 30Q32 28 32 37V48Q32 66 15 66H6Q-5 66-11 55L-21 39Q-24 31-17 30Q-11 30-7 38Z';let handP=0;
function hand(X,Y,dn,t,a=1){handP+=((dn?1:0)-handP)*Math.min(1,fdt*18);g=x;x.globalAlpha=a;if(handP>.4){x.strokeStyle='#ffe37a';for(let i=0;i<2;i++){const q=calm()?.4+i*.3:(t*1.3+i*.5)%1;x.globalAlpha=a*(1-q);x.lineWidth=4*U;x.beginPath();x.arc(X,Y,(10+q*30)*U,0,TAU);x.stroke()}x.globalAlpha=a}at(X,Y+(1-handP)*15*U,-.16,U*(1.12-.14*handP),()=>S(HAND,handP>.5?'#ffe9a8':'#fff6e2','#e3c79a',{lw:3}));x.globalAlpha=1}
let demoT=0;function demo(){if(s.ph!=='idle'||s.m.tut>0||story||over()){demoT=0;return null}const a=.6,b=(s.sun.x-.06)/.92*T.sweep,q=(demoT+=fdt)%(a+b+1.25);return{dn:q>a&&q<a+b+.12,c:q<a?0:.06+.92*Math.min(b,q-a)/T.sweep,out:q-a-b-.12}}
function coach(t,d){const X=L0+SP*.8,Y=SURF+(SEAB-SURF)*.6,f=s.f;
 if(d){hand(W/2,Y,d.dn,t);if(d.out>0&&d.out<.6){const q=d.out/.6;x.globalAlpha=1-q;x.strokeStyle='#fff';x.lineWidth=4*U;x.beginPath();x.ellipse(xOf(s.sun.x),SURF+7*U,(20+q*46)*U,(9+q*20)*U,0,0,TAU);x.stroke();x.globalAlpha=1}}
 else if(rest)hand(X,Y,t%1.3<.6,t);
 else if(s.ph==='bite'&&s.m.tut<2)hand(W/2,Y,t%.36<.18,t);
 else if(s.ph==='fight'&&f&&f.st==='go'&&!story&&s.m.st.got<2)hand(X,Y,f.y+f.vy*.16-f.hy-f.hv*.22<-.01,t,.92)}
function casting(t,d){const dc=d&&d.dn;if(s.ph==='charge'||dc){const c=dc?d.c:s.c,X=xOf(c),on=Math.abs(c-s.sun.x)<sunW(s);x.setLineDash([3*U,8*U]);x.lineCap='round';x.strokeStyle='#fff';x.lineWidth=3*U;x.lineDashOffset=-t*40;x.beginPath();x.moveTo(tipX,tipY);const top=Math.min(tipY,SURF)-70*U-c*50*U;x.quadraticCurveTo((BX+X)/2,top,X,SURF+4*U);x.stroke();x.setLineDash([]);x.save();x.translate(X,SURF+7*U);const k=on?1.25:1;x.scale(k,k);for(const[r,c]of[[21,INK],[19,on?'#ffe37a':'#fff'],[13,RED],[7,on?'#ffe37a':'#fff']]){x.fillStyle=c;x.beginPath();x.ellipse(0,0,r*U,r*.46*U,0,0,TAU);x.fill()}x.restore();
  at(X,SURF-24*U+Math.sin(t*9)*3*U,0,U,()=>S('M0 9L-8-2H-3V-12H3V-2H8Z',on?'#ffe37a':'#fff',0,{lw:2.4}))}
 if(s.ph==='fly'){const q=clamp(s.t/T.fly,0,1),X=xOf(s.fl.x),e=q,a=BX+20*U,top=SURF-(140+s.fl.x*70)*U;const X1=lerp(lerp(tipX,(a+X)/2,e),lerp((a+X)/2,X,e),e),Y1=lerp(lerp(tipY,top,e),lerp(top,SURF+4*U,e),e);line(X1,Y1,10*U*(1-q));flt(X1,Y1,q*9)}
 if(s.ph==='wait'||s.ph==='bite'){const w=s.fl,X=xOf(w.x);let Y=SURF+3*U+Math.sin(t*3)*1.8*U,r=Math.sin(t*2)*.14;if(w.nib>0){Y+=Math.abs(Math.sin(w.nib*18))*6*U;r+=.3}if(s.ph==='bite'){Y+=(15+Math.sin(t*34)*2.4)*U;r=.5}line(X,Y-10*U,s.ph==='bite'?0:26*U);flt(X,Y,r);if(s.ph==='bite'){const k=1+.12*Math.sin(t*22);at(X,SURF-46*U,0,U*k*1.15,()=>{S('M-19-26H19Q25-26 25-20V10Q25 16 19 16H8L0 27L-8 16H-19Q-25 16-25 10V-20Q-25-26-19-26Z','#ffe37a',0,{lw:3});F('M-4-20H4L2.4 0H-2.4Z',RED);F(ov(0,7,3.8),RED)});const lim=T.bite*(s.m.tut<2?3.4:1)*(s.m.st.got<8?1.3:1);x.strokeStyle='#fff';x.lineWidth=4*U;x.beginPath();x.arc(X,SURF-50*U,38*U,-Math.PI/2,-Math.PI/2+TAU*(1-s.t/lim));x.stroke()}}}
/* the reel: the catch, the hoop round it, and what the sky does to both */
function reel(t){const f=s.f;if(!f||s.ph!=='fight'||story)return;const F=FISH[f.i],X=fx(),Y=yOf(f.y),HY=yOf(f.hy),SH=yOf(1)-yOf(0),h=(f.h||f.S.h)*SH,k=s.m.sky,w=Math.max(40*U,h*.9),big=f.boss?1.75:1,z=szOf(F,f.sh.u)*big;g=x;
 /* the column */
 {const G=x.createLinearGradient(X-w*1.5,0,X+w*1.5,0),c=f.on?'255,244,190':'255,255,255';G.addColorStop(0,`rgba(${c},0)`);G.addColorStop(.5,`rgba(${c},${f.on?.26:.12})`);G.addColorStop(1,`rgba(${c},0)`);x.fillStyle=G;x.fillRect(X-w*1.5,SURF+8*U,w*3,SEAB-SURF-4*U)}
 if(f.rule==='flow')for(const b of[0,1]){const d=b?-f.flow:f.flow,y0=b?.66:.02,y1=b?.98:.34;for(let i=0;i<9;i++){const q=((t*.8+i*.23)%1),yy=yOf(d<0?lerp(y1,y0,q):lerp(y0,y1,q)),xx=X+((i*41)%100/100-.5)*w*3;at(xx,yy,d<0?0:Math.PI,U*.9,()=>{x.globalAlpha=Math.sin(q*Math.PI)*.85;L('M-6 5L0-3L6 5M0-3V12','#fff',3);x.globalAlpha=1})}}
 if(f.rule==='gust'){if(f.gD0&&f.gT<.85||f.gA>0){const on=f.gA>0,n=on?10:4;for(let i=0;i<n;i++){const q=on?(t*2.2+i*.31)%1:.5+.12*Math.sin(t*16),yy=on?yOf(f.gD<0?1-q:q):yOf(.2+i*.2),xx=X+((i*61)%100/100-.5)*w*2.8;at(xx,yy,f.gD<0?0:Math.PI,U*(on?1.1:1.3),()=>{x.globalAlpha=on?Math.sin(q*Math.PI):.6+.4*Math.sin(t*16);L('M-9 7L0-4L9 7',INK,8);L('M-9 7L0-4L9 7',on?'#fff':'#ffe37a',4.6);x.globalAlpha=1})}}}
 /* hoop, the back half */
 const spin=t*(f.on?(f.mid?5:3):.4),col=f.on?[RED,'#fff6e2',BLUE,'#fff6e2']:['#b9a9a6','#efe6dc','#8f98ad','#efe6dc'],wob=f.on?0:Math.sin(t*22)*2.2*U,tk=7*U;
 const half=(a,b)=>{x.lineCap='butt';x.strokeStyle=INK;x.lineWidth=tk+5*U;x.beginPath();x.ellipse(X+wob,HY,w,h,0,a,b);x.stroke();const n=16;x.lineWidth=tk;for(let i=0;i<n;i++){const p=((i/n*TAU+spin*.35)%TAU),q=p+TAU/n+.02;for(const o of[0,-TAU]){const a0=Math.max(a,p+o),b0=Math.min(b,q+o);if(b0>a0){x.strokeStyle=col[i%4];x.beginPath();x.ellipse(X+wob,HY,w,h,0,a0,b0);x.stroke()}}}};
 half(Math.PI,TAU);x.fillStyle=f.on?(f.mid?'rgba(255,240,150,.34)':'rgba(255,240,180,.2)'):'rgba(40,30,80,.12)';x.beginPath();x.ellipse(X,HY,w-3*U,h-3*U,0,0,TAU);x.fill();
 /* line */
 line(X+wob,HY-h-2*U,f.on?0:14*U);
 /* the catch itself */
 let al=1;if(f.rule==='fog'&&!f.S.lamp){const d=Math.abs(f.y-f.hy)/f.h;al=clamp(1.7-d*.75,.1,1)}al*=.14+.86*f.alpha;if(f.st==='lap')al=1;
 if((al<.7)&&Math.random()<.22)bit(X+rf(-10,10)*U,Y+rf(-8,8)*U,'puff','rgba(255,255,255,.75)',26,{r:5,l:.6});
 const tl=f.tell||0,md=f.st==='lap'?'x':f.stun>0?'x':f.z?'z':f.on||tl>.1?'x':'h',jx=(tl>.05&&!f.td?Math.sin(t*70)*4*tl*U:0)+(f.on&&!f.z?Math.sin(t*31)*1.3*U:0),pop=1+hookPop*.35*(calm()?0:1),sq=clamp(f.vy*.16,-.2,.24)*(calm()?.4:1)+(tl*(f.td||0)*-.16),rot=clamp(f.vy*.3,-.34,.34)*(calm()?.4:1)+(f.br==='loop'?Math.sin(t*2)*.05:0)+(f.stun>0?Math.sin(t*20)*.12:0),tr=f.boss?-1:f.sh.tr,amp=(AMP[F.id]===undefined?1.2:AMP[F.id])*U*(1.2+Math.abs(f.vy)*2);
 if(f.dec)for(const q of f.dec)sprite(F.id,md,-1,X,yOf(clamp(f.y+q.o,.06,.94)),z*pop,t+1,amp,{a:.8*Math.min(1,q.t),sq,r:rot});
 if(f.y2){const d=f.sep*SH;L(`M${X} ${Y-d}L${X} ${Y+d}`,'#fff',2*U,.7);sprite(F.id,md,tr,X+jx,Y-d,z*.76*pop,t,amp,{a:al,sq,r:rot});sprite(F.id,md,tr,X-jx,Y+d,z*.76*pop,t+2,amp,{a:al,sq,r:-rot})}
 else sprite(F.id,md,tr,X+jx,Y+tl*(f.td||0)*-5*U,z*pop,t,amp,{a:al,sq,r:rot});
 if(tl>.1&&f.td)at(X+w*.86,Y+f.td*z*.5,f.td<0?0:Math.PI,U*(.7+tl*.5),()=>{L('M-7 6L0-4L7 6',INK,7);L('M-7 6L0-4L7 6','#ffe37a',4)});
 if(f.z)for(let i=0;i<3;i++){const q=(t*.6+i/3)%1;text('z',X+z*.36+q*14*U,Y-z*.3-q*22*U,(11+q*7)*U,`rgba(255,255,255,${1-q})`,{ol:0,ser:1})}
 if(f.stun>0)for(let i=0;i<4;i++){const a=t*5+i*TAU/4;x.fillStyle='#ffe37a';star4(X+Math.cos(a)*z*.5,Y-z*.46+Math.sin(a)*6*U,5*U)}
 half(0,Math.PI);if(f.boss){x.globalAlpha=.55;half(Math.PI,TAU);x.globalAlpha=1}if(f.rule==='ice'){g=x;for(let i=0;i<5;i++){const a=.5+i*.54,px=X+Math.cos(a)*w,py=HY+Math.sin(a)*h;S(`M${px-4*U} ${py}h${8*U}l${-4*U} ${(10+i%2*5)*U}z`,'#e6f7ff',0,{lw:1.8*U})}}
 if(f.sleepy>0)text('z z z',X-w-14*U,HY-h*.5,14*U,'#e4dcff',{ser:1});
 if(f.rule==='flip'){at(X-w-15*U,HY,s.hold?Math.PI:0,U,()=>{S('M0-11L9 2H4V11H-4V2H-9Z','#ffe37a',0,{lw:2.4})})}
 if(f.rule==='bolt'&&f.bA){const q=clamp(f.bT,0,1),bx1=X+w+20*U;x.strokeStyle='#fff';x.lineWidth=4*U;x.beginPath();x.arc(bx1,HY,19*U,-Math.PI/2,-Math.PI/2+TAU*q);x.stroke();at(bx1,HY,0,U*(1+.2*(1-q)),()=>S('M3-14L-8 3H-1L-4 14L8-4H1L6-14Z',s.hold?'#ff6a5c':'#ffe37a',0,{lw:2.2}))}
 if(f.mid&&f.st==='go'&&Math.random()<.3)bit(X+rf(-w,w)*.8,HY+rf(-h,h)*.8,'star','#fff3b0',40,{r:4,l:.4});
 if(f.par){const q=f.par,Y1=yOf(q.y);at(X,Y1+Math.sin(t*4)*3*U,Math.sin(t*3)*.12,U*1.05*(q.t<1?.7+q.t*.3:1),()=>parcelArt());x.strokeStyle='#ffe37a';x.lineWidth=5*U;x.beginPath();x.arc(X,Y1,24*U,-Math.PI/2,-Math.PI/2+TAU*clamp(q.g/T.parcelNeed,0,1));x.stroke()}}
function parcelArt(){S('M-15-11H15V12H-15Z','#d9a86c','#a87840',{lw:2.4,sx:-2,sy:-3});L('M0-11V12M-15 0H15',RED,3);L('M0-11q-8-9-9-2q2 4 9 2q8-9 9-2q-2 4-9 2',RED,2.6)}
/* how far the reel is, over the clouds */
function reelBar(t){const f=s.f;if(!f||s.ph!=='fight'||story)return;const X=W>700?BX+96*U:(W-Math.min(SP-36,520))/2,w=W>700?Math.min(520,L0+SP-X):W-2*X,Y=HUDB+16+(sayT>0?sayH+4:0)+(s.derby?50:0),h=15,p=clamp(f.p,0,1),low=f.p<.16&&f.st==='go';x.fillStyle=INK;rr2(X-3,Y-3,w+6,h+6,10);x.fill();x.fillStyle='#5a4f7a';rr2(X,Y,w,h,8);x.fill();x.save();rr2(X,Y,Math.max(8,w*p),h,8);x.clip();x.fillStyle=low&&t%.3<.15?'#fff':'#ffd34f';x.fillRect(X,Y,w,h);x.fillStyle=f.on?(f.mid?'#ff7a4c':'#f0a93a'):'#c79a5a';for(let i=-1;i<w/16+1;i++){x.beginPath();const q=X+i*16+(t*30*(f.on?1:0))%16;x.moveTo(q,Y+h);x.lineTo(q+7,Y);x.lineTo(q+12,Y);x.lineTo(q+5,Y+h);x.fill()}x.restore();
 const c=art(FISH[f.i].id,'n',-1);x.drawImage(c,X+w*p-17,Y+h/2-17,34,34);
 if(f.laps>1){for(let i=0;i<f.laps;i++){const q=W/2+(i-(f.laps-1)/2)*24;x.fillStyle=INK;x.beginPath();x.arc(q,Y+34,8.5,0,TAU);x.fill();x.fillStyle=i<f.lap?'#ffd34f':i===f.lap?'#ff7a5c':'#8d84a8';x.beginPath();x.arc(q,Y+34,5.6,0,TAU);x.fill();if(i<f.lap){x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.moveTo(q-3,Y+34);x.lineTo(q-.6,Y+36.6);x.lineTo(q+3.4,Y+31.4);x.stroke()}}}
 else if(s.m.st.got<2);else if(f.clean&&f.t>1.2)text('clean',X+w-22,Y+30,13,'#b8f5cf');else if(!f.clean)text('slipped',X+w-26,Y+30,13,'#e7dff2')}
function rr2(X,Y,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
/* the one who lives here, on a small cloud */
const folkXY=()=>[L0+SP-42*U,SURF-26*U];
function folk(t){const k=s.m.sky;if(s.ph==='fight'||k===0&&s.m.tut<3)return;const[X,Y]=folkXY(),y=Y+Math.sin(t*1.3+2)*2.4*U,i=k===0?8:k,z=54*U;x.drawImage(faceArt(i,t%4.3<.14?'z':'n',Math.round(120*Math.min(1.6,DPR*.8))),X-z/2,y-z*.62,z,z);puffCloud2(X,y+22*U,17*U);const id=k===0?0:k;if(ready(s.m,id))bub(X-22*U,y-34*U,'!',t);}
function bub(X,Y,c,t){at(X,Y+Math.sin(t*5)*2*U,0,U,()=>{S('M-11-13H11V8H4L0 14L-4 8H-11Z','#ffe37a',0,{lw:2.4})});text(c,X,Y-2*U+Math.sin(t*5)*2*U,15*U,RED,{ol:0})}
function puffCloud2(X,Y,r){g=x;const p=PAL[s.m.sky].s;for(const[a,b,k]of[[-1.1,.1,.8],[1.1,.1,.8],[0,-.1,1.05]])F(ov(X+a*r,Y+b*r,k*r),p[0]);for(const[a,b,k]of[[-1.1,.3,.5],[1.1,.3,.5],[0,.2,.66]])L(ov(X+a*r,Y+b*r,k*r),p[1],1.5*U)}
/* the meter of the thing below */
function meter(t){if(s.ph!=='idle'&&s.ph!=='charge')return;if(s.derby||s.long||s.boss||s.m.tut<2)return;const m=s.m,k=m.sky,r=legendReady(m,k);if(r)return;const q=m.stir[k]/T.stir[k],w=176*U,X=W/2-w/2,Y=SEAB-13*U;x.globalAlpha=.94;x.fillStyle=INK;rr2(X-4,Y-7*U,w+8,14*U,8*U);x.fill();x.fillStyle='#ff7a5c';if(q>.01){rr2(X,Y-3.6*U,Math.max(7*U,w*q),7.2*U,4*U);x.fill()}x.globalAlpha=1;x.drawImage(shadeArt(LEG[k].id,INK),X+w-13*U,Y-22*U,44*U,44*U);text(m.beat[k]?'It is coming round again':'Something big is stirring',W/2,Y-17*U,Math.max(13,13*U),'#fff')}
/* Tuesday after the end: a guest under every sky, or a large dog beside the boat */
let passT=40;function friend(t,dt){const m=s.m;if(!m.fin||story)return;if(m.free===2){const q=s.ph==='fight'?.5:1,X=BX-4*U+Math.sin(t*.4)*16*U,Y=SURF+58*U+Math.sin(t*.9)*7*U;sway(x,art('tue',t%5<.2?'h':'n',-1),X,Y,128*U,t*.7,calm()?0:3*U,{a:.92*q,flip:true})}else{if(s.ph==='idle'||s.ph==='wait'||passT<0)passT-=dt;if(passT<0){const q=-passT/9;if(q>=1){passT=70;return}const X=lerp(L0+SP+200*U,L0-260*U,q);sway(x,art('tue','h',-1,400),X,SURF+(SEAB-SURF)*.6+Math.sin(t*.8)*8*U,280*U,t*.5,calm()?0:9*U,{n:16,a:s.ph==='fight'?.35:.9})}}}
/* a great thing going by underneath, or rising before its fight */
function storyDraw(t,dt){if(!story)return;const o=story;o.t+=dt;const q=o.t/o.l;if(o.k==='pass'){const X=lerp(L0+SP+200*U,L0-260*U,q),Y=SURF+(SEAB-SURF)*.52+Math.sin(t*.8)*8*U,a=Math.sin(Math.min(1,q)*Math.PI);x.globalAlpha=.75*Math.min(1,a*2);swayS(shadeArt('tue',ramp(PAL[s.m.sky].s,1)),X,Y,330*U,t*.5,12*U,{n:16});x.globalAlpha=Math.min(1,a*2);x.fillStyle='#ffe37a';for(let i=0;i<9;i++){const e=Math.sin(t*2+i*3)>-.4?1:.3;x.globalAlpha=a*e;x.fillRect(X+(-36+i*13)*U,Y+(-20+(i*17)%26)*U,5*U,6*U)}x.globalAlpha=1}
 if(o.k==='legend'){const F=FISH[o.i],up=Math.min(1,q*2.4),e=1-Math.pow(1-up,3),X=W*.5+10*U,Y=lerp(SEAB+120*U,SURF+(SEAB-SURF)*.44,e),z=Math.min(230*U,(SEAB-SURF)*.8),a=q>.8?(1-q)/.2:1;x.globalAlpha=a*.95;sway(x,art(F.id,'x',-1,260),X,Y,z*(1+.03*Math.sin(t*7)),t*.6,6*U,{n:12});x.globalAlpha=a;text(F.n,W/2,SURF+20*U+(SEAB-SURF)*.86,clamp(26*U,18,34),'#fff',{ser:1});x.globalAlpha=1}
 if(o.t>=o.l){const f=o.end;story=null;if(f)f()}}
function rivals(t){if(!s.derby)return;s.derby.riv.forEach((r,i)=>{const X=L0+SP*(.5+i*.2),Y=SURF-(26-i%2*8)*U+Math.sin(t*1.4+i)*2*U,z=30*U;g=x;L(`M${X-14*U} ${Y+6*U}L${X} ${Y-46*U}L${X+16*U} ${Y+6*U}`,INK,1.2*U,.6);x.drawImage(kiteArt(1+(s.derby.k+i*3)%16,96),X-17*U,Y-66*U,34*U,34*U);x.drawImage(faceArt(8+i,'n',90),X-z/2,Y-z*.62,z,z);at(X,Y+8*U,0,U*.42,()=>S('M-62-8Q-58 26-34 30H34Q60 26 68-14Q50-6 34-5H-36Q-52-5-62-8Z',['#6cc7a8','#a05a8c','#24406f'][i],INK,{lw:4}))})}
function leaping(dt){if(!leap)return;const l=leap;l.t+=dt;const q=clamp(l.t/l.l,0,1),X=lerp(l.x,BX-30*U,q),Y=lerp(l.y,SURF-22*U,q)-Math.sin(q*Math.PI)*130*U,F=FISH[l.i],z=szOf(F,.5)*(F.rar===5?1.5:1)*(1-q*.42);sprite(F.id,'h',l.tr,X,Y,z,clock*2,3*U,{r:q*TAU*(F.rar===5?0:1)});if(l.tr>=0&&Math.random()<.5)bit(X,Y,'star','#ffe37a',50,{r:5});if(q>=1){leap=null;SND.clink();puffs(BX-30*U,SURF-16*U,4,50)}}
function draw(dt){const t=clock,k=s.m.sky;if(built!==k)build(k);const f=s.f;x.setTransform(DPR,0,0,DPR,0,0);if(shake>0){shake=Math.max(0,shake-dt);const a=shake*16*U;x.translate(rf(-a,a),rf(-a,a))}
 drawSky(t);strip(0,SURF-17*U,t*5+40,1);rivals(t);if(!s.derby)folk(t);x.drawImage(seaC,0,SURF,W,H-SURF);
 for(const[i,y,v,a]of[[2,.24,-7,.3],[3,.5,5,.34],[4,.76,-4,.45]])strip(i,SURF+(SEAB-SURF)*y+Math.sin(t*.6+i)*3*U,t*v+i*50,a);
 deepOne(t);friend(t,dt);if(story&&story.k==='pass')storyDraw(t,dt);shadows(t);const hr=hourOf(s.m);if(hr==='m'&&k!==7){x.fillStyle='rgba(20,18,70,.3)';x.fillRect(0,SURF,W,H-SURF)}
 if(f&&s.ph==='fight'&&(f.boss||f.rule==='bolt'&&f.bA)){dim=Math.min(1,dim+dt*4)}else dim=Math.max(0,dim-dt*3);if(dim>0){x.fillStyle=`rgba(22,14,60,${dim*(f&&f.bA?.42:.24)})`;x.fillRect(-20,-20,W+40,H+40)}
 sunSpot(t);boat(t);strip(1,SURF-6*U,-t*9,.97);sunDisc(t);reel(t);const dm=demo();casting(t,dm);leaping(dt);if(story&&story.k==='legend')storyDraw(t,dt);
 strip(5,SEAB+8*U,t*3,1);weather(t);drawBits(dt);meter(t);reelBar(t);coach(t,dm);drawFloats(dt);if(s.long&&s.ph==='fight')text(`${s.long.n} in a row`,W/2,HUDB+50,16,'#fff');
 if(boltF>0){boltF-=dt;x.fillStyle=`rgba(255,250,210,${boltF*(calm()?.6:1.7)})`;x.fillRect(-20,-20,W+40,H+40)}}

/* ---------- the clock of it all */
let acc=0,last=0,raf=0,fdt=.016,slowN=0,saveT=0,uiT=0,dirty=1,panel='',held=false,rest=false,onFolk=false;
const over=()=>!!panel||!$('card').hidden||!!fin;
function tick(dt){clock+=dt;if(fin)fin.t+=dt;if(!over()){let d=dt;if(slow>0){slow-=dt;d*=.35}if(story&&story.k==='legend')d=Math.min(d,dt);acc=rest?0:Math.min(acc+d,.1);while(acc>=1/60){acc-=1/60;step(s,1/60);if(s.ev.length)events()}
  /* winding sound */
  const f=s.f;if(s.ph==='fight'&&f&&f.st==='go'&&!rest){if(f.on){windT-=dt*(f.mid?1.5:1);if(windT<=0){windT=.105-.03*clamp(f.p,0,1);SND.wind(clamp(f.p,0,1),f.mid)}}pullA+=((s.hold?1:.25)-pullA)*Math.min(1,14*dt)}else pullA*=.9;
  if(s.ph==='show'&&!leap){const q=s.got;if((q.nu||q.tr>=0||q.leg)&&!s.long){if(s.t>.72&&$('card').hidden)catchCard(q)}else if(s.t>1)goOn()}
  if(s.ph==='lost'&&s.t>1)goOn();
  if(s.ph==='idle'&&!story&&!leap){if(todo.length)todo.shift()();else idleTips()}
  saveT+=dt;if(saveT>5){saveT=0;save()}}
 if(sayT>0){sayT-=dt;if(sayT<=0)$('say').classList.add('off')}if(moodT>0)moodT-=dt;if(upT>0)upT-=dt;hookPop=Math.max(0,hookPop-dt*5);if(gullT>0){gullT-=dt;if(gullT<=0)gm='n'}hopG=Math.max(0,hopG-dt*2.4);uiT-=dt;if(dirty||uiT<=0){uiT=.4;dirty=0;ui()}const m=s.m.coins;if(coinS!==m){const d=m-coinS;coinS+=Math.abs(d)<2?d:d*Math.min(1,dt*9);if(Math.abs(m-coinS)<1)coinS=m;$('coins').lastChild.textContent=fmt(Math.round(coinS))}}
function goOn(){next(s);save();dirty=1;if(s.ev.length)events();afterCatch()}
let tipT=0;function idleTips(){const m=s.m;if(s.derby||s.long||s.t<.5)return;tipT+=fdt;
 if(sayT>0||m.tut<3)return;
 if(legendReady(m,m.sky)&&hint('leg'+m.sky,m.sky===7?7:0,m.sky===7?'There it is. That is Tuesday down there. Call it up when you are ready.':m.sky===0?'It is awake! That one swallowed an hour of Tuesday. Call it up when you feel ready.':'The big one is awake. It has an hour of Tuesday in it.',7))return;
 if(m.basket.length>=5&&hint('sell',0,'Tap the basket at the top and I will buy what is in it.'))return;
 if(m.coins>=70&&m.reel===0&&m.hoop===0&&hint('gear',0,'You can afford something. Look in Gear.'))return;
 if(m.parcels>0&&hint('parc',0,'Your parcel is in Letters. Open it!'))return;
 if(derbyReady(m,m.sky)&&m.st.got>8&&hint('derby',8,'I am Bo. I fish against you in the derby. The computer plays me. It is on the Chart!'))return}
function afterCatch(){const m=s.m;if(m.tut===2&&!opt.h.pass){opt.h.pass=1;saveOpt();todo.push(()=>{hush();SND.deep();shake=calm()?0:.25;story={k:'pass',t:0,l:5.2,end:()=>say(0,'That was Tuesday! It fell in last week. Since then it has been Monday nine times.',7)}});return}
 if(m.tut===3&&!opt.h.sh)hint('sh',0,'See a shape you like? Cast right by it.',4)}
function frame(now){raf=0;const dt=last?clamp((now-last)/1000,0,.05):.016;last=now;fdt=dt;if(now-(frame.p||now)>24&&!Page.resting)slowN++;else slowN=Math.max(0,slowN-.5);frame.p=now;if(slowN>70&&dprCap>1){dprCap=dprCap>1.5?1.5:1;slowN=0;size()}
 tick(dt);if(fin)finDraw(dt);else if(!panel||W>700)draw(dt);music();if(!asleep)raf=requestAnimationFrame(frame)}
function pause(){save();asleep=true;if(raf)cancelAnimationFrame(raf);raf=0;last=0;drop();if(AC&&AC.state==='running')AC.suspend()}
function resume(){if(!asleep)return;asleep=false;last=0;frame.p=0;if(AC&&!muted)AC.resume();if(!raf)raf=requestAnimationFrame(frame)}

/* ---------- the thumb */
/* the finger was taken away (a swipe to another game, the phone, a hidden page). Nothing is cast, and a reel waits for the next touch */
function drop(){held=onFolk=false;s.hold=false;if(s.ph==='charge'){s.ph='idle';s.t=0}else if(s.ph==='bite')s.t=0;else if(s.ph==='fight'&&!story)rest=true}
function down(X,Y){wake();if(over())return;rest=false;
 if(s.ph==='show'&&s.t>.45&&$('card').hidden&&!leap){const q=s.got;if(!(q.nu||q.tr>=0||q.leg)||s.long)goOn()}else if(s.ph==='lost'&&s.t>.4)goOn();
 if(s.ph==='idle'){if(todo.length||story)return;if(X!==undefined&&!s.derby&&s.m.tut>=3){const[a,b]=folkXY();if(Math.hypot(X-a,Y-b)<34*U){onFolk=true;return}}}
 held=true;press(s);if(s.ev.length)events()}
function up(){if(onFolk){onFolk=false;open('mail');return}if(!held){s.hold=false;return}held=false;release(s);if(s.ev.length)events()}
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary&&held)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const b=cv.getBoundingClientRect();down(e.clientX-b.left,e.clientY-b.top)});
cv.addEventListener('pointerup',e=>{if(e.isPrimary!==false)up()});for(const n of['pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(e.isPrimary!==false&&(held||onFolk))drop()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
const KEYS=[' ','Enter'];
function keyDown(e){if(asleep||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='Escape'){if(panel)shut();return}const b=document.activeElement;if(KEYS.includes(e.key)){if(b&&b.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter')&&over())return;e.preventDefault();if(e.repeat)return;if(!$('card').hidden){const q=$('card').querySelector('.b');if(q)q.click();return}if(fin){finTap();return}if(b&&b.blur)b.blur();down();return}
 const i='1234'.indexOf(e.key);if(i>=0&&!over()&&s.ph==='idle')open(['album','gear','mail','map'][i])}
function keyUp(e){if(KEYS.includes(e.key))up()}
addEventListener('keydown',keyDown);addEventListener('keyup',keyUp);addEventListener('blur',()=>{if(held)drop()});addEventListener('resize',size);
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else resume()});
/* ---------- icons and small pictures */
const svg=(d,w=22)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="#2b2148" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const COIN='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffd34f" stroke="#2b2148" stroke-width="2.2"/><path d="M12 6v12M9 8.5h4.5a2 2 0 010 4H10a2 2 0 000 4h5" fill="none" stroke="#8a5a00" stroke-width="2"/></svg>';
const ICO={album:'<rect x="3" y="4" width="18" height="16" rx="2" fill="#ffd9a8"/><path d="M12 4v16"/><path d="M5.5 8h3.5v4H5.5zM15 8h3.5v4H15z" fill="#e8483b" stroke-width="1.6"/>',gear:'<path d="M4 20L18 4" stroke="#a45a2c" stroke-width="3.2"/><path d="M18 4q4 6-2 11"/><circle cx="16" cy="17" r="2.4" fill="#e8483b"/><circle cx="8.5" cy="14.5" r="3" fill="#ffd34f"/>',mail:'<rect x="2.5" y="5" width="19" height="14" rx="2" fill="#fffaf0"/><path d="M3 6.5l9 7 9-7"/><path d="M6 19l1-2M12 19l1-2M18 19l1-2" stroke="#e8483b"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#cdeedd"/><path d="M9 4v14M15 6v14" stroke-width="1.6"/><path d="M5 14q4-6 8-2t6-4" stroke="#e8483b"/>',
 bask:'<path d="M3 10h18l-2 10H5z" fill="#e0a15c"/><path d="M7 10q0-7 5-7t5 7M3.6 14h16.8"/>'};
const WXI={c:'<circle cx="12" cy="12" r="5" fill="#ffd34f"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2"/>',w:'<path d="M3 9h11q4 0 3.4-3.4T14 4M3 13h15q4 0 3.4 3.4T18 19M3 17h7"/>',r:'<path d="M6 14q-4 0-3.4-3.6T7 7.6Q9 3.6 13 5t4 4q5 0 4 3.4T18 14z" fill="#b5c6e4"/><path d="M8 17l-1 3M13 17l-1 3M18 17l-1 3" stroke="#2f6fb5"/>',f:'<path d="M3 7h18M5 11h14M3 15h16M7 19h12" stroke="#7a6fa0"/>',s:'<path d="M6 13q-4 0-3.4-3.6T7 6.6Q9 2.6 13 4t4 4q5 0 4 3.4T18 13z" fill="#8f88b8"/><path d="M13 11l-3 5h4l-3 6" stroke="#e08a00" stroke-width="2.6"/>',n:'<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5" stroke="#4a86c4"/>',g:'<path d="M3 18a9 9 0 0118 0" stroke="#e8483b"/><path d="M6.5 18a5.5 5.5 0 0111 0" stroke="#e0a000"/><path d="M10 18a2 2 0 014 0" stroke="#2f6fb5"/>'};
const HRI={d:'<path d="M2 18h20M6 18a6 6 0 0112 0" fill="#ffb27a"/><path d="M12 5v3M4.5 9.5l2 1.6M19.5 9.5l-2 1.6"/>',n:'<circle cx="12" cy="12" r="5.4" fill="#ffd34f"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M5 5l1.6 1.6M17.4 17.4L19 19M19 5l-1.6 1.6M6.6 17.4L5 19"/>',k:'<path d="M2 18h20M6 18a6 6 0 0112 0" fill="#d9507a"/><path d="M12 4v5M9.6 7l2.4 2.4L14.4 7"/>',m:'<path d="M19 15.5A8.5 8.5 0 119.5 4a7 7 0 009.5 11.5z" fill="#c9c4f2"/>'};
function drawSnd(){const b=$('snd');b.innerHTML=svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="#ffd34f"/>'+(muted?'<path d="M16 9l6 6M22 9l-6 6"/>':'<path d="M16 9q3 3 0 6M19 6.5q5 5.500 0 11"/>'));b.setAttribute('aria-pressed',muted?'false':'true');b.setAttribute('aria-label',muted?'Sound is off':'Sound is on')}
/* a postage stamp with a catch on it */
const VALC=['','#a8763e','#7f8ea3','#c78a12'];
function stamp(c,F,o={}){const w=c.width,h=c.height,G0=g;g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.scale(w/100,w/100);const hh=h*100/w,known=o.known!==false,gr=o.gr||0,r=2.9;g.fillStyle=known?'#fffaf0':'#eadbb8';g.fillRect(2,2,96,hh-4);g.globalCompositeOperation='destination-out';const nx=12,ny=Math.round(nx*hh/100);for(let i=0;i<=nx;i++)for(const y of[1.4,hh-1.4])F_(1.4+i*97.2/nx,y,r);for(let i=0;i<=ny;i++)for(const X of[1.4,98.6])F_(X,1.4+i*(hh-2.8)/ny,r);g.globalCompositeOperation='source-over';
 const ih=hh-34,p=PAL[F.sky];g.save();g.beginPath();g.rect(9,9,82,ih);g.clip();if(known){for(let i=7;i>=0;i--){g.fillStyle=ramp(p.a,i/7);g.beginPath();g.arc(66,24,14+i*13,0,TAU);g.fill()}g.fillStyle=mix(p.s[1],p.s[2],.4);for(let i=-1;i<7;i++){g.beginPath();g.arc(i*17+4,ih+9,12,0,TAU);g.fill()}g.strokeStyle=p.s[0];g.lineWidth=1.2;for(let i=-1;i<7;i++)for(const q of[12,8,4]){g.beginPath();g.arc(i*17+4,ih+9,q,0,TAU);g.stroke()}
  if(F.rar===5){g.globalAlpha=.5;g.fillStyle='#fffbe0';for(let i=0;i<12;i++){const a=i/12*TAU;g.beginPath();g.moveTo(50,9+ih/2);g.arc(50,9+ih/2,70,a,a+.22);g.fill()}g.globalAlpha=1}const z=F.rar===5?82:74;g.drawImage(art(F.id,o.m||'n',o.tr===undefined?-1:o.tr,Math.round(w*.84)),50-z/2,8+ih/2-z/2,z,z)}else{g.fillStyle='#d9c69c';g.fillRect(0,0,100,100);if(o.seen!==false){const z=60;g.globalAlpha=.5;g.drawImage(shadeArt(F.id,'#8a7450'),50-z/2,8+ih/2-z/2,z,z);g.globalAlpha=1}g.font='700 24px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#6b5733';g.fillText('?',50,10+ih/2)}g.restore();g.strokeStyle=known?p.ink:'#a8946a';g.lineWidth=1.4;g.strokeRect(9,9,82,ih);
 g.textBaseline='middle';g.fillStyle=known?p.ink:'#8a7450';g.textAlign='left';g.font='700 9px Georgia,serif';g.fillText('SKY POST',9,ih+18);g.textAlign='right';g.font='700 12px Georgia,serif';g.fillText(known?(F.rar===5?'1 day':['','5c','10c','25c','50c'][F.rar]):'',91,ih+18);
 if(gr){for(let i=0;i<3;i++){g.fillStyle=i<gr?VALC[gr]:'#e6d8bb';star(g,40+i*0+i*9,ih+18+0,0)}g.fillStyle=VALC[gr];for(let i=0;i<gr;i++)star(g,14+i*9,16.500,4.4)}g=G0}
function F_(X,Y,r){g.beginPath();g.arc(X,Y,r,0,TAU);g.fill()}
function star(q,X,Y,r){if(!r)return;q.save();q.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*TAU/10,z=i%2?r*.48:r;q.lineTo(X+Math.cos(a)*z,Y+Math.sin(a)*z)}q.closePath();q.lineWidth=1.6;q.strokeStyle='#fffaf0';q.stroke();q.fill();q.restore()}
/* every canvas in a panel says what it wants to show in data-p */
function paint(root){for(const c of root.querySelectorAll('canvas[data-p]')){const[k,a,b]=c.dataset.p.split(':'),q=c.getContext('2d');if(k==='stamp'){const F=FISH[+a],o=s.m.fish[F.id];stamp(c,F,{known:!!o,gr:o?(F.rar===5?0:grade(o.best)):0,tr:b===undefined||b===''?-1:+b,m:c.dataset.m})}else if(k==='face')q.drawImage(faceArt(+a,b||'n',120),0,0,c.width,c.height);else if(k==='kite')q.drawImage(kiteArt(+a,140),0,0,c.width,c.height);
  else{const o=g;g=q;g.save();g.translate(c.width/2,c.height/2);g.scale(c.width/64,c.width/64);if(k==='rod'){g.rotate(-.7);g.translate(-16,0);g.scale(.62,.62);RODART[+a](64)}else(GART[k]||GART.lure)(+a);g.restore();g=o}}}
const GART={
 reel:i=>{S(ov(0,0,22),'#d9a441','#a06f1d',{lw:2.4});S(ov(0,0,14),i>3?'#ff7a5c':'#fff6e2','#d8c49b',{lw:2});for(let j=0;j<=i;j++)at(0,0,j*TAU/(i+1),1,()=>F(ov(0,-8.4,2.2),INK));L('M0 0L18-16',INK,4);S(ov(19,-17,5),RED,0,{lw:2})},
 hoop:i=>{const r=15+i*1.8;L(ov(0,0,r*.86,r),INK,9);g.setLineDash([7,7]);L(ov(0,0,r*.86,r),'#fff6e2',5.4);g.lineDashOffset=7;L(ov(0,0,r*.86,r),RED,5.4);g.setLineDash([]);g.lineDashOffset=0},
 bask:i=>{S('M-24-6H24L18 20H-18Z','#e0a15c','#a8703a',{lw:2.4});L('M-22 2H22M-20 11H20','#a8703a',2);L('M-14-6Q-14-26 0-26T14-6',INK,5);L('M-14-6Q-14-26 0-26T14-6','#e0a15c',2);},
 line:i=>{S(ov(0,0,20),['#fffaf0','#ffb3c7','#dfe7f5','#f2a53a','#fff3a8','#ff6a5c'][i],['#d8c49b','#d9799a','#a0adc9','#b8701c','#d9b84c','#b3322f'][i],{lw:2.4});for(let j=-2;j<3;j++)L(`M${-17+Math.abs(j)*2} ${j*7+3}Q0 ${j*7-5} ${17-Math.abs(j)*2} ${j*7+1}`,INK,1.4,.6);L('M14 13q12 4 10 12',INK,2.4);if(i===4)for(const[a,b]of[[-8,-8],[8,4]]){for(let j=0;j<6;j++)at(a,b,j*TAU/6,1,()=>F(ov(0,-4,1.8,3),'#fff'));F(ov(a,b,2.2),'#f2a53a')}},
 clock:()=>{S('M-20-6L0-24L20-6V20H-20Z','#c98455','#8a4b2a',{lw:2.4});S(ov(0,4,11),'#fffaf0',0,{lw:2});L('M0 4V-3M0 4L5 6',INK,2);S('M-4-16h8v6h-8z','#ffd34f',0,{lw:1.6})},
 vane:()=>{L('M0 26V0M-18 10H18',INK,3);S('M-20 0Q-18-14-6-8Q0-6 4-12Q6-24 14-20Q20-16 14-8Q12 4 0 4Q-12 6-20 0Z','#e8483b','#ab2b25',{lw:2.2});S('M17-15l8 2l-8 3z','#ffd34f',0,{lw:1.6});F(ov(12,-15,1.6),INK)},
 parcel:()=>at(0,2,0,1.5,parcelArt),
 lure:i=>[()=>{S('M-20 10Q-24-14-6-16Q18-20 22 2Q20 16 0 16Q-14 18-20 10Z','#e9b872','#b3743a',{lw:2.4});L('M-8-8l4 6M4-10l4 6','#b3743a',2.4)},
  ()=>{S('M-15-10H15Q19-6 18 2L15 22H-15L-18 2Q-19-6-15-10Z','#9a5ac0','#6a3590',{lw:2.4});S('M-17-20H17V-10H-17Z','#fff6e2','#d8c49b',{lw:2.4});S('M-10 0H10V12H-10Z','#fffaf0',0,{lw:1.6});text('?',0,6.5,10,INK,{ol:0})},
  ()=>{L('M0 12V28',INK,7);L('M0 12V28','#e85a7a',3.4);S(ov(0,-6,16,19),'#e85a7a','#b0365a',{lw:2.4});S(ov(0,-6,11,14),'#d6f3fa','#a5d5e6',{lw:1.8});L('M-5-6L2-14',  '#fff',3)},
  ()=>{for(const q of[-1,1])S(ov(q*11,-17,7,6,q*.5),'#ffd34f','#cf9428',{lw:2});S(ov(0,3,18),'#4fb6a8','#2b8379',{lw:2.4});S(ov(0,3,12),'#fffaf0',0,{lw:1.8});L('M0 3V-5M0 3L6 5',INK,2.2)},
  ()=>{L('M-18-16H18',INK,5);L('M-18-16H18','#c98a4b',2.4);[-14,-5,4,13].forEach((X,i)=>S(`M${X-3}-12h6v${[22,30,26,18][i]}h-6z`,'#dfe7f5','#a0adc9',{lw:1.8}));L('M0-28V-16',INK,2)},
  ()=>{S('M-20-2H16L12 18H-14Z','#79c7e8','#4a93bd',{lw:2.4});L('M16 2q10 0 8 8q-3 6-11 4',INK,3);S('M-14-4Q-20-18-6-16Q0-28 10-18Q20-16 14-4Z','#7f86b8','#545a92',{lw:2.2});L('M2-6l-4 8h5l-3 7','#ffd34f',3)},
  ()=>{F(ov(0,0,28),'#ffe37a',.4);S('M-20 8Q-22-4-8-4Q-6-20 6-18Q18-16 14-4Q24 4 16 14Q4 20-10 18Q-20 16-20 8Z','#ffe37a','#e39a26',{lw:2.4});S('M14-10l10 2l-9 4z','#ff8a3c',0,{lw:1.8});F(ov(8,-10,2),INK)},
  ()=>{L(ov(-6,-12,10),INK,6);L(ov(-6,-12,10),'#c3cbe2',3);S('M-10-4L-16 22L-9 24L-4-2Z','#ffd34f','#cf9428',{lw:2});S('M-2-4L10 18L16 14L4-6Z','#d9a441','#a06f1d',{lw:2});S('M4-8L22-4L22 3L4-2Z','#dfe7f5','#a0adc9',{lw:2})}][i](),
 charm:i=>[()=>{S('M-13-6H13V18H-13Z','#fff6e2','#d8c49b',{lw:2.4});L('M0-6Q0-26 14-20',INK,2);S('M10-26h12v10h-12z',RED,0,{lw:2});F(ov(0,7,6,4),'#a5672f',.7)},()=>{S('M-13 16Q-14-20 0-20Q14-20 13 16Z','#dfe7f5','#a0adc9',{lw:2.4});for(let y=-10;y<10;y+=6)for(let q=-7;q<9;q+=5)F(ov(q,y,1.2),INK,.6);L('M-14 16H14',INK,4)},()=>{S(ov(0,0,19),'#6cc7a8','#3f8f76',{lw:2.4});L(ov(0,0,13),'#3f8f76',2);for(const[a,b]of[[-5,-5],[5,-5],[-5,5],[5,5]])F(ov(a,b,2.4),INK)},()=>{S('M-20 6Q-22-6-8-6Q-8-22 6-20Q18-18 14-6Q24 2 16 12Q4 18-10 16Q-20 14-20 6Z','#ffd34f','#e39a26',{lw:2.4});S('M14-12l11 2l-10 5z','#ff7a3c',0,{lw:1.8});F(ov(7,-11,2.2),INK)},
  ()=>{S('M-18-20H18V20H-18Z','#fffaf0',0,{lw:2.4});g.setLineDash([3,3]);L('M-18-20H18V20H-18Z','#d8c49b',2);g.setLineDash([]);F('M-12-14H12V8H-12Z','#4fb6a8');at(0,-3,0,1,()=>F(ov(0,0,7),'#ffd34f'))},()=>{S('M-22-6H8Q20-6 20 6Q20 17 8 17Q-3 17-4 6H-22Z','#dfe7f5','#a0adc9',{lw:2.4});F('M-10-6h6v6h-6z',INK);F(ov(8,6,4),INK)},()=>{S('M-18 18L-14-6Q0-20 14-6L18 18Z','#8f98ad','#626b82',{lw:2.4});F(ov(-5,-4,4,3),'#fff',.6);face(0,4,6,2.4,'n')},()=>{L('M-16 4Q-18-20 0-20T16 4',INK,6);L('M-16 4Q-18-20 0-20T16 4','#e85a7a',2.6);for(const q of[-1,1])S(ov(q*16,8,7,10),'#e85a7a','#b0365a',{lw:2.4})},
  ()=>{S('M-18-16H-6V4Q0 12 6 4V-16H18V6Q14 22 0 22Q-14 22-18 6Z','#e8483b','#ab2b25',{lw:2.4});F('M-17-15H-7V-7H-17ZM7-15H17V-7H7Z','#fff')},()=>{at(0,0,.3,1,()=>{S('M-12-22H12V22H-12Z','#fffaf0','#d8c49b',{lw:2.4});L('M-9 0H9',INK,2);F(ov(0,-11,2.6),INK);for(const[a,b]of[[-5,6],[5,16],[-5,16],[5,6],[0,11]])F(ov(a,b,2.4),INK)})},()=>{for(let i=0;i<5;i++)L(`M-13 ${-18+i*8}Q0 ${-26+i*8} 13 ${-18+i*8}T-13 ${-10+i*8}`,INK,4.6);for(let i=0;i<5;i++)L(`M-13 ${-18+i*8}Q0 ${-26+i*8} 13 ${-18+i*8}T-13 ${-10+i*8}`,'#c3cbe2',2)},()=>{S(ov(0,0,15,13),'#cdeedd','#8fc7ab',{lw:2.4});S('M-14-3L-26-10V10L-14 3ZM14-3L26-10V10L14 3Z','#fffaf0','#cdeedd',{lw:2.2});L('M-6-8Q4 0-4 9M5-9Q12 0 5 9','#5fae88',2.4)}][i]()};
const pic=(p,z=112,cls='')=>`<canvas width="${z}" height="${z}" data-p="${p}" class="${cls}"></canvas>`;
const inch=v=>v>=24?(v/12>=100?Math.round(v/12):(v/12).toFixed(1).replace('.0',''))+' ft':(v<10?v.toFixed(1).replace('.0',''):Math.round(v))+' in';
const sizeT=(F,fr)=>F.id==='tue'?'24 hours':inch(sizeOf(F,fr));

/* ---------- always on screen */
function badge(n){return n?`<b>${n}</b>`:''}
function canBuy(m){let n=0;for(const k of['reel','hoop','bask']){const c=price(m,k);if(c!==null&&c<=m.coins)n++}for(const k in SHELF)SHELF[k][0].forEach((_,i)=>{const c=price(m,k,i);if(c!==null&&c<=m.coins&&!locked(m,k,i))n++});for(const t of TOOLS)if(price(m,t[0])!==null&&t[2]<=m.coins&&!locked(m,t[0]))n++;return n}
const mailN=m=>FOLK.filter((_,g)=>ready(m,g)).length+m.parcels,mapN=m=>m.seenSky.slice(0,m.open).filter(v=>!v).length;
let navKey='';function ui(){const m=s.m,n=m.basket.length,cap=BASK[m.bask],busy=!(s.ph==='idle')||!!story||s.boss||!!s.long||leap;document.body.classList.toggle('busy',!!busy||!!s.derby);
 $('bask').innerHTML=svg(ICO.bask,20)+`<span>${n}/${cap}</span>${n?COIN.replace(/"20"/g,'"16"')+`<i>${fmt(worth(m))}</i>`:''}`;$('bask').disabled=!(s.ph==='idle'||s.ph==='wait')||!!s.derby||!!story;const Q=$('quit');Q.hidden=!(s.derby&&s.ph==='idle');if(Q.hidden||!Q.dataset.sure)Q.textContent='Leave derby',Q.dataset.sure='';$('bask').classList.toggle('full',n>=5);$('bask').setAttribute('aria-label',`Sell ${n} ${n===1?'catch':'catches'} for ${worth(m)}`);$('wx').innerHTML=svg(HRI[hourOf(m)],20)+svg(WXI[m.wx],20);
 const new5=[m.tut<3?0:0,canBuy(m),mailN(m),mapN(m)],key=new5.join()+m.tut;if(key!==navKey){navKey=key;[...$('nav').children].forEach((b,i)=>{const k=b.dataset.open;b.innerHTML=svg(ICO[k],24)+['Album','Gear','Letters','Chart'][i]+badge(new5[i])})}$('nav').style.visibility=m.tut<2?'hidden':'';$('bask').style.visibility=$('wx').style.visibility=m.tut<2?'hidden':'';
 const c=$('call'),r=legendReady(m,m.sky)&&!s.derby&&m.tut>=3;c.hidden=!r;c.textContent=m.sky===7&&!m.beat[7]?'Call up Tuesday':'Call it up: '+LEG[m.sky].n.replace('The ','');
 const d=$('der');d.hidden=!s.derby;if(s.derby){const D=s.derby;d.innerHTML=`<div class="me"><strong>${D.me}</strong>You ${D.n?`+${D.last}`:''}</div>`+D.riv.map(q=>`<div><strong>${q.p}</strong>${q.n.replace('The ','')} ${D.n?`+${q.last}`:''}</div>`).join('')+`<div><strong>${Math.min(5,D.n+1)} of 5</strong>cast</div>`}}

/* ---------- panels */
let tabA=0,tabG='wind',sel=-1,wipe=0;
function open(k){if(over()||s.ph!=='idle'||s.derby||s.long||s.boss||story)return;SND.page();panel=k;if($('toast'))$('toast').hidden=true;sel=-1;wipe=0;if(k==='album')tabA=s.m.sky;hush();$('sheet').hidden=false;$('shade').hidden=false;pg=0;render();if(k==='map'){const h=$('body').querySelector('[data-here]');while(h&&h.hidden&&pg<pgN-1){pg++;pages()}}}
function shut(){panel='';$('sheet').hidden=true;$('shade').hidden=true;last=0;save();dirty=1;SND.tap()}
const TABS={gear:[['wind','Winding'],['rod','Rods'],['line','Lines'],['lure','Baits'],['charm','Charms'],['boat','Boat']]};
function render(){const m=s.m,b=$('body');$('sheet').querySelector('h2').textContent={album:'Stamp album',gear:'Gear',mail:'Letters',map:'Chart'}[panel];$('sheet').querySelector('.purse').innerHTML=COIN+fmt(m.coins);const t=$('sheet').querySelector('.tabs');let T1='';if(panel==='gear')T1=TABS.gear.map(([k,n])=>`<button data-a="tab:${k}" class="${tabG===k?'on':''}">${n}${tabG!==k&&tabDot(m,k)?'<u></u>':''}</button>`).join('');if(panel==='album')T1=SKIES.map((q,i)=>`<button data-a="page:${i}" class="${tabA===i?'on':''}" ${i>=m.open?'disabled':''} aria-label="${q.n}">${i+1}</button>`).join('');const k0=t.scrollLeft;t.innerHTML=T1;t.style.display=T1?'':'none';t.scrollLeft=k0;b.innerHTML=VIEW[panel](m);pages();paint(b);if(panel==='map')skyThumbs()}
/* nothing scrolls up or down here: a swipe up always belongs to the feed. What does not fit goes on the next page, turned by a button or sideways */
let pg=0,pgN=1;function pages(){const b=$('body'),K=[...b.children],F1=$('pgs');F1.hidden=true;for(const e of K)e.hidden=false;const cut=()=>{const h=b.clientHeight-8,P=[0];let y0=K[0].offsetTop;K.forEach((e,i)=>{const z=K[K.length-1],end=e.dataset.keep?z.offsetTop+z.offsetHeight:e.offsetTop+e.offsetHeight;if(!i||end-y0<=h)return;let j=i;while(j-1>P[P.length-1]&&K[j-1].tagName==='H3')j--;if(j>P[P.length-1]){P.push(j);y0=K[j].offsetTop}});return P};
 let P=cut();if(P.length>1){F1.hidden=false;P=cut()}pgN=P.length;pg=clamp(pg,0,pgN-1);K.forEach((e,i)=>{e.hidden=i<P[pg]||i>=(P[pg+1]===undefined?K.length:P[pg+1])});F1.children[1].textContent=`${pg+1} / ${pgN}`;F1.firstElementChild.disabled=!pg;F1.lastElementChild.disabled=pg>=pgN-1}
function turn(d){const n=clamp(pg+d,0,pgN-1);if(n===pg)return;pg=n;SND.page();pages()}
function tabDot(m,k){if(k==='wind')return['reel','hoop','bask'].some(q=>{const c=price(m,q);return c!==null&&c<=m.coins});if(SHELF[k])return SHELF[k][0].some((_,i)=>{const c=price(m,k,i);return c!==null&&c<=m.coins&&!locked(m,k,i)});if(k==='boat')return TOOLS.some(q=>price(m,q[0])!==null&&q[2]<=m.coins&&!locked(m,q[0]));return false}
const buyB=(m,k,i)=>{const c=price(m,k,i);if(c===null)return'';if(locked(m,k,i)){const n=SHELF[k]?SHELF[k][0][i][2]:TOOLS.find(q=>q[0]===k)[3];return`<button class="b" disabled>Sky ${n+1}</button>`}return`<button class="b" data-a="buy:${k}:${i||0}" ${c>m.coins?'disabled':''}>${fmt(c)}</button>`};
const cap1=t=>t[0].toUpperCase()+t.slice(1);
const VIEW={
 album(m){const k=tabA,c=chances(m,k),L1=[...KINDS[k],LEG[k]];let h=`<p class="note" style="margin-top:0"><strong class="ser" style="font-size:18px;color:#2b2148">${SKIES[k].n}</strong><br>${kindsIn(m,k)+(m.beat[k]?1:0)} of 6 found. ${pageFull(m,k)?'Page full! Its kite is yours.':'Fill the page to win a kite.'} ${totalKinds(m)} of ${FISH.length} in the whole album.</p>`;
   if(sel>=0&&FISH[sel].sky===k){const F=FISH[sel],o=m.fish[F.id],j=KINDS[k].indexOf(F);h=`<div class="dt">${o?`<canvas width="200" height="240" data-p="stamp:${F.i}:${[3,2,1].find(i=>o.tr>>i&1)||''}" style="width:84px;float:right;margin:0 0 4px 8px"></canvas>`:''}`+(o?`<h3>${F.n}</h3><p><em>${F.note}</em></p><p>${F.tip}</p><p><span class="tag${F.rar>2?' r':''}">${RARN[F.rar]}</span><span class="tag">Caught ${o.n}</span><span class="tag">Biggest ${sizeT(F,o.best)}</span><span class="tag c">Clean ${o.cl}</span>${TRAITS.filter((_,i)=>o.tr>>i&1).map(q=>`<span class="tag r">${q[1]}</span>`).join('')}</p>`:`<h3>Not found yet</h3><p>${F.rar===5?'It comes when enough of the others have been caught here.':'You know its shadow now.'}</p>`)+'</div>'+(F.rar<5?`<p class="note">${F.h?`Likes: ${HOURS.find(q=>q[0]===F.h)[1].toLowerCase()}. `:''}${F.w?`Likes: ${WX[F.w].toLowerCase()}. `:''}Of the shadows that swim up right now, about ${Math.max(1,Math.round(c[j]*100))} in 100 are this one.</p>`:'')+`<button class="b q" data-a="sel:${sel}">‹ All stamps</button>`;return h}
  const G1=L1.map(F=>{const o=m.fish[F.id];let tr='';if(o)for(let i=3;i>0;i--)if(o.tr>>i&1){tr=i;break}return`<button class="st${sel===F.i?' on':''}" data-a="sel:${F.i}"><canvas width="200" height="240" data-p="stamp:${F.i}:${sel===F.i?tr:''}"></canvas>${o?F.n:F.rar===5?'The big one':'???'}</button>`});for(let i=0;i<6;i+=3)h+=`<div class="grid">${G1.slice(i,i+3).join('')}</div>`;
  h+=`<p class="note">Stars on a stamp show your biggest: one, two or three. ${kindsIn(m,k)<5?`After ${T.newBy} catches here without a new kind, one swims up for sure.`:''}</p><h3 data-keep="1" style="margin:10px 0 0;font-size:19px">Rare marks</h3>${TRAITS.map((q,i)=>`<p class="note"><strong>${q[1]}</strong>: about 1 shadow in ${traitIn(m,i)} right now, worth ${q[4]} times as much. One always turns up within ${q[3]} catches.</p>`).join('')}<p class="note">Sun showers${m.fin?', the wind chime and having Tuesday back':' and the wind chime'} change these numbers. They are the real ones.</p>`;return h},
 gear(m){const k=tabG;if(k==='wind'){const i=m.reel,H1=m.hoop,B1=m.bask,r=(p,n,v,a,q,d)=>`<div class="row">${pic(p)}<div><strong>${n}</strong><p>${v}</p>${a?`<p>${a}</p>`:''}</div>${price(m,q)===null?'<span class="tag c">Best</span>':buyB(m,q)}</div>`;return r('reel:'+Math.min(6,i),'Reel '+(i+1),`Winds ${REEL[i].toFixed(1)} times as fast as your first.`,i<7?`Next: ${REEL[i+1].toFixed(1)} times`:'','reel')+r('hoop:'+H1,'Hoop '+(H1+1),`Covers ${Math.round(HOOP[H1]*200)}% of the deep.`,H1<5?`Next: ${Math.round(HOOP[H1+1]*200)}%`:'','hoop')+r('bask:'+B1,'Basket '+(B1+1),`Holds ${BASK[B1]}. Each extra kind inside adds 6% to the price.`,B1<3?`Next: holds ${BASK[B1+1]}`:'','bask')+`<p class="note">Catches fight harder in every new sky. A better reel keeps up.</p>`}
  if(SHELF[k]){const[L1,own]=SHELF[k];return`<p class="note" style="margin-top:0">${{rod:'Each rod moves the hoop in its own way. None is best for everything.',line:'What happens when you slip, and how fast you wind.',lure:'What comes to your float, and in what mood.'}[k]}</p>`+L1.map((q,i)=>`<div class="row">${pic(k+':'+i)}<div><strong>${q[0]}</strong><p>${q[4]}</p><p class="say">${q[3]}</p></div>${m[k]===i?'<span class="tag c">In use</span>':m[own].includes(i)?`<button class="b q" data-a="use:${k}:${i}">Use</button>`:buyB(m,k,i)}</div>`).join('')}
  if(k==='charm')return`<p class="note" style="margin-top:0">Charms hide in lost parcels. Wear ${slots(m)} at once. ${m.charms.length} of ${CHARMS.length} found.</p>`+(m.charms.length?m.charms.map(i=>`<div class="row">${pic('charm:'+i)}<div><strong>${CHARMS[i][1]}</strong><p>${CHARMS[i][2]}</p></div><button class="b${m.worn.includes(i)?' g':' q'}" data-a="wear:${i}">${m.worn.includes(i)?'Worn':'Wear'}</button></div>`).join(''):`<div class="dt"><h3>None yet</h3><p>Sometimes a parcel drifts by while you reel. Hold the hoop on it for a moment and it is yours.</p></div>`);
  return`<div class="row">${pic('clock:0')}<div><strong>${TOOLS[0][1]}</strong><p>Turn the hour yourself. Some catches only care for one hour.</p></div>${m.clock?'':buyB(m,'clock')}</div>`+(m.clock?`<div class="seg">${HOURS.map((q,i)=>`<button data-a="hour:${i}" class="${hourOf(m)===q[0]?'on':''}">${q[1]}</button>`).join('')}</div>`:'')+`<div class="row">${pic('vane:0')}<div><strong>${TOOLS[1][1]}</strong><p>Choose the weather in this sky.</p></div>${m.vane?'':buyB(m,'vane')}</div>`+(m.vane?`<div class="seg">${[...new Set(SKIES[m.sky].wx)].map(q=>`<button data-a="wx:${q}" class="${m.wx===q?'on':''}">${WX[q]}</button>`).join('')}</div>`:`<p class="note">Next weather here: ${WX[m.next].toLowerCase()}.</p>`)+`<h3 style="margin:14px 0 2px;font-size:19px">Kites</h3><p class="note">${m.kites.length} of ${KITES.length}. ${KITES[m.kite][0]} is up now.</p>${[0,1,2,3].map(r=>`<div class="kites">${KITES.map((q,i)=>i/5>>0!==r?'':`<button data-a="kite:${i}" class="${m.kite===i?'on':''}" ${m.kites.includes(i)?'':'disabled'} aria-label="${q[0]}. ${q[2]}">${pic('kite:'+i,100)}</button>`).join('')}</div>`).join('')}<p class="note">Win a derby or fill a page of the album for more.</p>`},
 mail(m){let h='';if(m.parcels)h+=`<div class="row">${pic('parcel:0')}<div><strong>${m.parcels} lost parcel${m.parcels>1?'s':''}</strong><p>${m.charms.length<CHARMS.length?`A new charm 4 times in 10${m.pPity>=2?'. This one has a charm for sure!':', and always by the third'}. If not, coins or a jar of sun shower.`:'Coins, or a jar of sun shower.'}</p></div><button class="b" data-a="parcel">Open</button></div>`;
  const L1=FOLK.map((_,i)=>i).filter(i=>m.req[i].on).sort((a,b)=>ready(m,b)-ready(m,a)||(m.req[a].i>=4)-(m.req[b].i>=4)||b-a);if(!L1.length)h+=`<div class="dt"><h3>No letters yet</h3><p>They will come. Post is slow up here.</p></div>`;
  for(const i of L1){const q=m.req[i],P1=FOLK[i],Q=P1.q[q.i];h+=`<div class="row" style="align-items:flex-start">${pic('face:'+i+(ready(m,i)?':h':''))}<div><strong>${P1.n}</strong><p class="say">${P1.job}</p>`+(Q?`<p>“${Q[0]}”</p><div class="bar" style="margin:6px 0 3px"><i style="width:${100*Math.min(1,q.n/Q[3])}%"></i></div><p>${Math.min(q.n,Q[3])} of ${Q[3]}${Q[1]==='size'?' (two stars or more, a good one)':''}. Pays ${fmt(reqPay(i,q.i))}${q.i%2?' and a parcel':''}.</p>`:`<p>“That was the last one. Thank you, truly.”</p>`)+`</div>${ready(m,i)?`<button class="b g" data-a="claim:${i}">Take it</button>`:''}</div>`}return h},
 map(m){let h=`<div class="dt"><h3>${m.fin?(m.free===1?'Tuesday is swimming free':'Tuesday is back'):'Find the lost Tuesday'}</h3><p>${m.fin?'You did it. The skies are still full.':`${m.beat.slice(0,7).filter(v=>v).length} of 7 hours found. ${m.beat.slice(0,7).every(v=>v)?'That is a whole day of bait. Go to the Edge of the Week.':'Each big one has swallowed an hour. All seven together make the bait.'}`}</p><p>${BITS.map((b,i)=>`<span class="tag${m.beat[i]?' r':''}">${m.beat[i]?b[0]:'?'}</span>`).join('')}</p></div>`;
  h+=SKIES.map((q,i)=>{const o=i<m.open,here=m.sky===i;return`<div class="row"${here?' data-here="1"':''}><canvas width="112" height="112" data-sky="${i}"></canvas><div><strong>${o?`${i+1}. ${q.n}`:`${i+1}. ???`}</strong><p>${o?q.sub:i===m.open?`Opens when you beat ${LEG[i-1].n}.`:'Further on.'}</p>${o?`<p>${kindsIn(m,i)+(m.beat[i]?1:0)}/6 kinds${q.rt?`, ${q.rt.toLowerCase()}`:''}${m.derby[i]?', derby won':''}${m.again[i]?', beaten again':''}</p>`:''}</div>${here?'<span class="tag c">You are here</span>':o?`<button class="b${m.seenSky[i]?' q':''}" data-a="sail:${i}">Sail</button>`:''}</div>`}).join('');
  h+=`<h3 style="margin:14px 0 0;font-size:19px">Contests</h3><div class="row">${pic('face:8')}<div><strong>Derby at ${SKIES[m.sky].n}</strong><p>Five casts each, against Bo, Winnie and The Admiral. The computer plays all three. Free to enter.${m.derby[m.sky]?` Won ${m.derby[m.sky]} time${m.derby[m.sky]>1?'s':''}.`:' First win: a kite.'}</p></div>${derbyReady(m,m.sky)?'<button class="b" data-a="derby">Start</button>':'<button class="b" disabled>Find 2 kinds</button>'}</div><div class="row">${pic('line:5')}<div><strong>The long line</strong><p>One catch after another, each a little wilder, until one gets away. Your best: ${m.long}.</p></div>${m.open>=3?'<button class="b" data-a="long">Start</button>':'<button class="b" disabled>Sky 3</button>'}</div>`;
  h+=`<h3 style="margin:14px 0 0;font-size:19px">Notes</h3><p class="note">On a keyboard, use the space bar. The game saves by itself. Leaving in the middle of a reel only loses that one catch. ${m.st.got} caught, ${m.st.clean} clean, best clean row ${m.bestRow}.</p><button class="b q" data-a="wipe">${wipe?'Tap again to erase everything':'Start over'}</button>`;return h}};
function skyThumbs(){for(const c of $('body').querySelectorAll('canvas[data-sky]')){const i=+c.dataset.sky,q=c.getContext('2d'),p=PAL[i],o=i<s.m.open;q.save();q.scale(c.width/56,c.width/56);for(let j=6;j>=0;j--){q.fillStyle=o?ramp(p.a,j/6):ramp(['#e9dcc0','#b9a98a'],j/6);q.beginPath();q.arc(38,18,9+j*8.5,0,TAU);q.fill()}for(let r=0;r<3;r++){q.fillStyle=o?p.s[r+1]:['#cbb994','#b5a27c','#a08d68'][r];for(let j=-1;j<6;j++){q.beginPath();q.arc(j*13+(r%2)*6,44+r*7,9,0,TAU);q.fill()}}if(o)q.drawImage(art(LEG[i].id,'n',-1,90),10,8,36,36);if(!o){q.font='700 22px Georgia,serif';q.fillStyle='#6b5733';q.textAlign='center';q.fillText('?',28,34)}q.restore()}}
const ACT={
 tab(k){tabG=k;pg=0},page(i){tabA=+i;sel=-1;pg=0;SND.page()},sel(i){sel=sel===+i?-1:+i;SND.tap();if(sel>=0)pg=0},
 buy(k,i){if(buy(s,k,+i)){SND.buy();save()}else SND.no()},use(k,i){use(s,k,+i);SND.buy()},wear(i){wear(s.m,+i);SND.tap()},kite(i){s.m.kite=+i;SND.buy()},
 hour(i){setHour(s,+i);SND.hour();s.ev.length=0},wx(w){setWx(s,w);s.ev.length=0;SND.gust()},
 claim(i){const r=claim(s,+i);if(r){SND.big();save();toast(`+${fmt(r.coins)}${r.parcel?' and a parcel':''}`)}},
 parcel(){const r=openParcel(s);if(!r)return;SND.gotP();save();s.ev.length=0;if(r.charm!==undefined){shut();const c=CHARMS[r.charm];card(`${pic('charm:'+r.charm,180,'')}<h2>${c[1]}</h2><p>${c[2]}</p><p>${s.m.worn.includes(r.charm)?'You are wearing it now.':'Put it on under Gear, Charms.'}</p><button class="b">Lovely</button>`);SND.big()}else toast(r.jar?'A jar of sun shower! Rare marks come twice as often while it lasts.':`Coins! +${fmt(r.coins)}`)},
 sail(i){const k=+i;shut();sail(k)},derby(){shut();startDerby(s);events();say(8,'Five casts each. Big, rare and clean all score. Good luck!',4);ui()},long(){shut();startLong(s);events()},
 wipe(){if(!wipe){wipe=1;return}const m=freshMeta();s=fresh(m);opt.h={};saveOpt();save();coinS=0;built=-1;todo=[];shut();ui()}};
let toastT=0;function toast(t){let e=$('toast');if(!e){e=document.createElement('div');e.id='toast';e.style.cssText='position:absolute;left:50%;top:58px;transform:translateX(-50%);background:#2b2148;color:#fff;border-radius:12px;padding:10px 16px;font-weight:800;text-align:center;width:max-content;max-width:86%;z-index:2';$('sheet').appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true},2600)}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;wake();const[k,...a]=b.dataset.a.split(':');if(k!=='wipe')wipe=0;ACT[k](...a);if(panel)render()});
$('shut').addEventListener('click',shut);$('shade').addEventListener('click',()=>{if(panel)shut()});
for(const b of $('pgs').querySelectorAll('button'))b.addEventListener('click',()=>{wake();turn(+b.dataset.pg)});
{let q=null,off=0;const b=$('body');b.addEventListener('pointerdown',e=>{q=[e.clientX,e.clientY]});b.addEventListener('pointerup',e=>{if(!q)return;const X=e.clientX-q[0],Y=e.clientY-q[1];q=null;if(Math.abs(X)>40&&Math.abs(X)>Math.abs(Y)*1.3){off=performance.now();turn(X<0?1:-1)}});b.addEventListener('pointercancel',()=>{q=null});b.addEventListener('click',e=>{if(performance.now()-off<350&&off)e.stopPropagation()},true)}
for(const b of $('nav').children)b.addEventListener('click',()=>{wake();open(b.dataset.open)});
$('bask').addEventListener('click',()=>{wake();if(over()||s.ph!=='idle'&&s.ph!=='wait'||s.derby)return;const n=mixOf(s.m),k=s.m.basket.length;if(sell(s)){events();save();dirty=1;if(k>4)say(0,n>1?`${n} kinds, so ${Math.round((n-1)*T.mix*100)}% extra. Pleasure.`:'All one kind. Mix it up and I pay more.',3)}else say(0,'Nothing in it yet.',2)});
$('snd').addEventListener('click',()=>{setMute(!muted);if(!muted)SND.tap()});
$('quit').addEventListener('click',()=>{if(!s.derby||s.ph!=='idle'||over())return;const Q=$('quit');SND.tap();if(!Q.dataset.sure){Q.dataset.sure=1;Q.textContent='Leave? Tap again';return}Q.dataset.sure='';s.derby=null;hush();ui()});
$('call').addEventListener('click',()=>{wake();if(over()||story||s.ph!=='idle')return;if(callLegend(s))events()});
function sail(k){puffs(W/2,SURF,20,200);newSky(s,k);const nu=!s.m.seenSky[k];s.m.seenSky[k]=1;events();SND.cast();save();const q=SKIES[k];notice(q.n,'#fff',30,2.4);if(nu){todo.push(()=>card(`<p style="margin:0">Sky ${k+1} of 8</p><h2>${q.n}</h2><p><em>${q.sub}</em></p>${q.tip?`<p><strong>${q.rt}.</strong> ${q.tip}</p>`:''}<p>${pic('face:'+k,120)}</p><p><strong>${FOLK[k].n}</strong><br>${FOLK[k].job}</p><button class="b">Go fishing</button>`))}ui()}

/* ---------- cards */
let onCard=null;function card(h,f){hush();const c=$('card');c.innerHTML=h;c.hidden=false;onCard=f||null;c.classList.remove('tight');placeCard();if(c.scrollHeight>c.clientHeight+1){c.classList.add('tight');placeCard()}paint(c);c.querySelector('.b').addEventListener('click',()=>{const q=onCard;c.hidden=true;onCard=null;last=0;SND.tap();dirty=1;if(q)q()});if(s.hold)s.hold=false;held=false}
function placeCard(){const c=$('card');if(!c||c.hidden)return;const h=c.offsetHeight;c.style.top=Math.max(TOP,Math.min(BOT-h,TOP+(BOT-TOP-h)*.62))+'px'}
function catchCard(q){const F=FISH[q.i],m=s.m;SND.stamp();if(q.leg)return legCard(q);const left=5-kindsIn(m,F.sky),tr=q.tr>=0?TRAITS[q.tr]:null;
 card(`<canvas class="stamp" width="300" height="360" data-p="stamp:${F.i}:${q.tr}" data-m="h"></canvas><p style="margin:0">${q.nu?'<span class="tag r">New in your album</span>':''}<span class="tag">${RARN[F.rar]}</span>${tr?`<span class="tag r">${tr[1]}</span>`:''}</p><h2>${F.n}</h2><p><em>${tr&&!q.nu?tr[5]:F.note}</em></p><p><strong>${sizeT(F,q.frac)}</strong>, ${q.clean?'clean reel, ':''}worth <strong>${fmt(q.v)}</strong></p>${q.nu?`<p style="font-size:14px">${left>0?`${left} more kind${left>1?'s':''} in this sky.`:'Every common kind in this sky is yours!'}</p>`:''}<button class="b">Keep it</button>`,goOn)}
function legCard(q){const F=FISH[q.i],k=F.sky,m=s.m;if(k===7&&!m.fin){goOn();finale();return}const B=BITS[k];card(`<canvas class="stamp" width="300" height="360" data-p="stamp:${F.i}:" data-m="h"></canvas><h2>${F.n}</h2><p><em>${F.note}</em></p>${q.firstLeg&&B?`<p>It coughs up an hour of Tuesday:</p><h2 style="color:#d93a2e">${B[0]}</h2><p><em>${B[1]}</em></p><p><strong>${m.beat.slice(0,7).filter(v=>v).length} of 7 hours found.</strong></p>`:`<p>Beaten again! It drops a parcel on the way out.</p>`}<p>+${fmt(q.v)} coins</p><button class="b">${q.firstLeg&&k<7?'On to the next sky':'Good fight'}</button>`,()=>{goOn();if(q.firstLeg&&k<7){sail(k+1);if(k===6)todo.push(()=>say(7,'All seven hours. That is a whole day of bait. Come to the Edge of the Week. Please hurry. Or do not. It is still Monday.',8))}})}
function pageCard(k){SND.big();burst(W/2,SURF,40,'paper',[RED,'#fff',BLUE,'#ffd34f'],320,{g:160,l:1.4});card(`${pic('kite:'+(9+k),240)}<h2>Page full!</h2><p>Every catch in ${SKIES[k].n} is in your album.</p><p>You win the <strong>${KITES[9+k][0]}</strong> kite.</p><button class="b">Fly it</button>`,()=>{s.m.kite=9+k;save()})}
function derbyCard(d){const L1=[{n:'You',p:d.me},...d.riv.map((r,i)=>({n:r.n,p:r.p,f:8+i}))].sort((a,b)=>b.p-a.p);if(d.place===1){SND.big();burst(W/2,SURF,40,'paper',[RED,'#fff',BLUE,'#ffd34f'],320,{g:160,l:1.4})}else SND.win(1);card(`<h2>${['','You win the derby!','Second place','Third place','Fourth place'][d.place]}</h2>${L1.map((q,i)=>`<div class="row" style="padding:6px 0;text-align:left">${q.f?pic('face:'+q.f,90):pic('kite:'+s.m.kite,90)}<div><strong>${i+1}. ${q.n}</strong></div><strong>${q.p}</strong></div>`).join('')}${d.kite?`<p>${pic('kite:'+d.kite,160)}</p><p>The <strong>${KITES[d.kite][0]}</strong> kite is yours.</p>`:''}<p>Prize: +${fmt(d.pay)} coins</p><button class="b">${d.kite?'Fly it':'Done'}</button>`,()=>{if(d.kite)s.m.kite=d.kite;save()})}
function longCard(l){card(`<h2>${l.n} in a row</h2><p>${l.n>=s.m.long&&l.n>0?'<span class="tag r">Your best ever</span>':`Your best is ${s.m.long}.`}</p><p>You earned ${fmt(l.coins)} coins on the way.</p><button class="b">Done</button>`)}

/* ---------- the end of the story */
let fin=null,fx2=null;const FINALE=[['Up it came, all of it.','Morning first, dripping.'],['Dolly hung out ten o’clock to dry.','Mothwick found lunch in his coat. It was still good.'],['Farmer Boom said “hooray”.','Out loud. Everyone was very surprised.'],['Postmaster Quill sent eight days of mail in one afternoon.','Captain Shiver saluted. She does not salute.'],['The Night Clerk held Tuesday’s fin all evening.','“I only put it down for a second,” said the owl.'],['And that night, for the first time in a long time,','everybody went to bed on a Tuesday.']];
function finale(){hush();fin={t:0,i:0,done:false};const c=$('fin');c.hidden=false;c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);fx2=c.getContext('2d');SND.big();s.m.stir[7]=0;save()}
function finTap(){if(!fin||fin.pick)return;if(fin.t<1.1)return;SND.page();fin.i++;fin.t=0;if(fin.i>=FINALE.length)finPick()}
$('fin').addEventListener('click',finTap);
function finPick(){fin.pick=true;card(`<canvas class="stamp" width="300" height="360" data-p="stamp:${FI.tue}:" data-m="h"></canvas><h2>What now?</h2><p>Tuesday looks at you. It is wagging all its windows.</p><button class="b" data-f="1">Let it swim free</button><button class="b q" data-f="2">Ask it to stay close</button>`);for(const b of $('card').querySelectorAll('[data-f]'))b.addEventListener('click',()=>{s.m.free=+b.dataset.f;$('card').hidden=true;onCard=null;finEnd()})}
function finEnd(){const m=s.m;m.fin=1;save();SND.big();card(`<h2>Fishing for Tuesday</h2><p>The end. More or less.</p><p><span class="tag">${m.st.got} caught</span><span class="tag c">${m.st.clean} clean</span><span class="tag">${totalKinds(m)} of ${FISH.length} stamps</span><span class="tag">best row ${m.bestRow}</span></p><p>${m.free===1?'Tuesday swims under every sky now. Wave when it goes by.':'Tuesday follows your boat now, like a very large dog.'}</p><p>From today: a third charm, Tuesday-touched catches twice as often, and all eight big ones are back, rested and stronger.</p><p><em>Also, has anyone seen Wednesday?</em></p><button class="b">Keep fishing</button>`,()=>{fin=null;$('fin').hidden=true;last=0;dirty=1;save()})}
function finDraw(dt){const f=fin;const q=fx2,o=x,n=FINALE.length,a=Math.min(n-1,f.i)/(n-1),p1=Math.min(1,f.t/1.2);q.setTransform(DPR,0,0,DPR,0,0);const C=[['#ffd9a8','#f68a7e'],['#c3f1ea','#5cbfd6'],['#fff0a0','#f6a766'],['#ffc06a','#d94f86'],['#a77ac0','#3b2f7a'],['#4a4aa6','#151a48']],i=Math.min(n-1,f.i),c0=C[Math.max(0,i-1)],c1=C[i],A=mix(c0[0],c1[0],p1),B=mix(c0[1],c1[1],p1),R1=Math.hypot(W,H);q.fillStyle=B;q.fillRect(0,0,W,H);const sx=W*.5+W*.3*Math.cos(a*3.1),sy=H*(.42-.2*Math.sin(a*3.1));for(let j=9;j>=0;j--){q.fillStyle=mix(A,B,j/9);q.beginPath();q.arc(sx,sy,30*U+R1*.09*(j+.4),0,TAU);q.fill()}q.fillStyle=i>3?'#fff6d8':'#fffbe6';q.beginPath();q.arc(sx,sy,24*U,0,TAU);q.fill();if(i>3)for(let j=0;j<50;j++){q.globalAlpha=(i-3)*.4*(.5+.5*Math.sin(clock*2+j));q.fillStyle='#fff';q.fillRect((j*97%100)/100*W,(j*57%100)/100*H*.6,2.4,2.4)}q.globalAlpha=1;
 const g0=g;for(let r=0;r<4;r++){const col=mix(B,i>3?'#0e1238':'#fff6e2',i>3?.25+r*.16:.7-r*.14),rad=(30+r*10)*U,y=H*(.62+r*.1)+Math.sin(clock*.7+r)*4;q.fillStyle=col;q.strokeStyle=mix(col,'#ffffff',.35);q.lineWidth=2*U;if(r===2){g=q;const zz=Math.min(W*.86,430*U),Y=H*.43+Math.sin(clock*.9)*12*U,X=W*.5+Math.sin(clock*.5)*14*U;sway(q,art('tue','h',-1,Math.round(Math.min(700,zz*1.28*DPR))),X,Y+(f.i===0?(1-Math.min(1,f.t/1.4))*H*.4:0),zz*1.2,clock*.6,7*U,{n:18})}q.fillStyle=col;q.fillRect(0,y+rad*.4,W,H);for(let j=-1;j<W/(rad*1.6)+2;j++){const X=j*rad*1.6+((clock*(6+r*4))%(rad*1.6));q.beginPath();q.arc(X,y+rad*.6,rad,0,TAU);q.fill();for(const k of[1,.7,.4]){q.beginPath();q.arc(X,y+rad*.6,rad*k,Math.PI,TAU);q.stroke()}}}
 for(let j=0;j<8;j++){const k=j,X=W*.5+(j-3.5)*Math.min(46*U,W/9),Y=BOT-150*U-Math.abs(Math.sin(clock*3+j))*8*U-(j%2)*20*U,z=50*U;q.globalAlpha=clamp(f.i-Math.max(0,(j-2)*.7)+p1,0,1);q.drawImage(faceArt(k,'h',120),X-z/2,Y-z/2,z,z)}q.globalAlpha=1;g=g0;
 if(f.i<n){const L1=FINALE[f.i],w=Math.min(W-28,460),X=(W-w)/2,Y=BOT-112;q.globalAlpha=p1;q.fillStyle='#fff6e2';q.strokeStyle=INK;q.lineWidth=2.4;q.beginPath();q.rect(X,Y,w,100);q.fill();q.stroke();q.fillStyle=INK;q.textAlign='center';q.textBaseline='middle';const T2=[...wrap(q,L1[0],w-26,'700 16px Georgia,serif'),...wrap(q,L1[1],w-26,'italic 500 15px Georgia,serif')];T2.forEach((t,j)=>{q.font=t[1];q.fillText(t[0],W/2,Y+50+(j-(T2.length-1)/2)*20)});if(f.t>1.6){q.font='700 13px Georgia,serif';q.fillStyle='#8a5a7a';q.fillText('tap',X+w-24,Y+88)}q.globalAlpha=1}}
function wrap(q,t,w,f){q.font=f;const o=[];let l='';for(const a of t.split(' ')){if(l&&q.measureText(l+' '+a).width>w){o.push([l,f]);l=a}else l=l?l+' '+a:a}o.push([l,f]);return o}

/* ---------- begin */
size();drawSnd();ui();coinS=s.m.coins;$('coins').innerHTML=COIN+'<span></span>';$('coins').lastChild.textContent=fmt(coinS);
if(s.m.beat[7]&&!s.m.fin)finale();if(s.m.tut<1)s.m.wx='c';if(s.m.tut===2)afterCatch();
raf=requestAnimationFrame(frame);

/* own.js */
// Fishing for Tuesday: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,caught=0;
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!muted),
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>panel?100:0,
 tell:()=>`At ${SKIES[s.m.sky].n}. ${s.m.st.got} caught so far, ${s.m.beat.filter(Boolean).length} of 8 big ones.${s.m.fin?' They have finished the story.':''}`,
 // it lets go on the glow, strikes when the float goes under, keeps the hoop on the catch, and sails on to another sky now and then
 show:{
  start(){kept={s,opt,sure,todo,fin};const m=freshMeta();m.tut=3;m.st.got=3;m.bask=3;m.seenSky=m.seenSky.map(()=>1);for(const f of FISH)m.fish[f.id]={n:1,best:1.5,cl:0,tr:0};/* nothing is new, so no card comes up */for(const q of m.req)q.i=4;/* and nobody asks for anything */
   s=fresh(m);opt={...opt,h:{tw:1,soon:1,par:1,full:1,sell:1,gear:1,parc:1,derby:1,sh:1,pass:1,bolt2:9}};for(let i=0;i<8;i++)opt.h['leg'+i]=1;for(const k of ['gust','fog','bolt','flow','ice','flip'])opt.h[k]=opt.h['r_'+k]=1;
   todo=[];story=leap=fin=null;$('fin').hidden=true;hush();caught=0;coinS=0;dirty=1;
   /* it opens with one nearly in the boat */const q=s.sh[0];q.go=1;s.fl={x:q.x,sweet:true,was:true,sh:q,t:9,tw:0,nib:0,nibs:0,scared:0,again:0,held:0};startFight(s,1);s.f.p=.62;events()},
  step(){const m=s.m,k=m.sky;rest=false;m.st.got=3;if(legendReady(m,k))m.stir[k]=0;if(story)story=null;if(sayT>0)hush();
   if(s.ph==='idle'){if(leap||s.t<.35||todo.length)return;
    if(m.basket.length>=3){caught+=m.basket.length;sell(s);events();if(caught%6===0){const L=[0,1,2,4];newSky(s,L[(L.indexOf(k)+1)%4]);events()}return}
    press(s)}
   else if(s.ph==='charge'){if(Math.abs(s.c-s.sun.x)<sunW(s)*.8)release(s)}
   else if(s.ph==='wait')s.hold=false;
   else if(s.ph==='bite'){if(s.t>.16)press(s)}
   else if(s.ph==='fight'&&s.f.st==='go'){const f=s.f,up=f.y+f.vy*.12-f.hy-f.hv*.22<0;s.hold=!f.bA&&(f.rule==='flip'?!up:up)}
   else s.hold=false;if(s.ev.length)events()},
  // a new player starts under this same sky. Anybody else is back where they were
  end(){hush();({s,opt,sure,todo,fin}=kept);kept=null;s.hold=held=rest=false;story=leap=null;floats=[];slow=0;built=-1;coinS=s.m.coins;$('coins').lastChild.textContent=fmt(coinS);$('fin').hidden=!fin;mood='n';dirty=1;ui()}
 }
});

})();
