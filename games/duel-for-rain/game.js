/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
{
/* SIM: every rule and tuning number lives here, with no drawing, so Node can run it alone. */
const T={hp:100,combo:[4,4,8],start:.06,beat:.23,rest:.2,counter:22,topple:2.4,stag:1.25,rec:.75,
  perfect:.1,good:.25,grace:.06,lock:.38,keep:.22,bounce:.12,fluster:.44,flusterHp:1,flusterG:8,sway:.14,dodge:.36,dodgeRec:.1,slip:.17,hurt:.24,
  gPerfect:20,gGood:6,gHit:1.6,bPerfect:30,bGood:9,chip:.22,swing:18,
  kind:{c:12,d:14,x:20,s:15,t:9,f:0},budget:10,flawMax:4};
/* Hit kinds: c cut (parry), d late cut (parry, stalls), t thrown (parry sends it back), x crush (dodge only), s sweep (swipe up only), f feint (do nothing). The number is the wind-up in hundredths of a second. */
const POWERS={
clap:{n:'Thunderclap',c:5,art:1,d:'Full gauge: a boom that hits hard and stuns.'},
still:{n:'Still air',c:6,art:1,d:'Full gauge: rival at half speed for 5 seconds, and strikes do 50% more.'},
mirror:{n:'Mirror rain',c:6,art:1,d:'Full gauge: for 3.5 seconds every attack bounces back.'},
exhale:{n:'Long exhale',c:5,art:1,d:'Full gauge: get back 26 poise.'},
hail:{n:'Hail dance',c:6,art:1,d:'Full gauge: ten blows in one second.'},
needle:{n:'Sharp reply',c:5,d:'Counters hit 60% harder.'},
wrist:{n:'Quick wrists',c:4,d:'Strike 28% faster.'},
dew:{n:'Morning dew',c:4,d:'Each perfect parry gives back 3 poise.'},
wide:{n:'Wide guard',c:4,d:'Parry windows are 40% longer and plain blocks cost half.'},
leaf:{n:'Leaf step',c:3,d:'For a moment after a dodge, strikes do 70% more.'},
heavy:{n:'Heavy rod',c:4,d:'Strikes hit 50% harder but 20% slower.'},
slip:{n:'Slipstream',c:4,d:'A last-moment dodge slows time and opens a counter.'},
echo:{n:'Echo',c:5,d:'The last strike of a combo lands again at 80%.'},
tail:{n:'Tailwind',c:3,d:'Gauge fills 50% faster and arts hit 25% harder.'},
brolly:{n:'Brolly',c:5,d:'Blocks one hit for you every 20 seconds.'},
hush:{n:'Held breath',c:4,d:'Wait 1.5 seconds and your next strike does triple.'},
lean:{n:'Crosswind',c:4,d:'Parries topple rivals 50% sooner.'},
wind:{n:'Second wind',c:5,d:'Once a duel, bounce back with 20 poise instead of losing.'},
static:{n:'Static',c:4,d:'Every ninth strike calls a spark for 16.'},
chase:{n:'Storm chaser',c:3,d:'Hit 45% harder while your poise is under 40%.'},
roll:{n:'Rolling thunder',c:5,d:'Each perfect parry in a row adds 10% to your blows, up to 60%.'}};
const FLAWS={
soft:{n:'Soft hands',c:4,d:'Plain strikes do 30% less. Counters and arts stay strong.'},
loud:{n:'Loud boots',c:3,d:'Rivals rest 45% less, so you parry more often.'},
thin:{n:'Thin coat',c:4,d:'You have 30% less poise.'},
boots:{n:'Stiff boots',c:3,d:'One dodge at a time. A parry or 4 seconds brings it back.'},
strict:{n:'No half notes',c:4,d:'Only perfect parries count.'},
wick:{n:'Short candle',c:3,d:'After 35 seconds your poise melts. Boss phases relight it.'},
jitter:{n:'Nervous',c:2,d:'Any hit empties your gauge.'},
butter:{n:'Butterfingers',c:3,d:'A mistimed parry drops your rod for a moment.'},
short:{n:'Short breath',c:3,d:'Pause to breathe after every combo.'},
slow:{n:'Slow waker',c:3,d:'Hit 45% softer for the first 12 seconds.'},
fog:{n:'Fogged glasses',c:4,d:'Rings fade halfway. Watch the body.'},
dry:{n:'Dry well',c:2,d:'Nothing can give you poise back.'},
grudge:{n:'Sore rival',c:3,d:'Rivals speed up once they are under half.'},
double:{n:'Encore',c:3,d:'Rivals often add one more cut to an attack.'}};
const HOMES={
fallow:{n:'Fallow Green',less:['dew','wind','exhale']},
mill:{n:'Windmill Rise',less:['wrist','leaf','tail','hail']},
salt:{n:'Salt Market',less:['needle','heavy','echo']},
lake:{n:'Lantern Lake',less:['still','wide','slip','brolly']},
works:{n:'Thunder Works',less:['clap','static','chase']},
court:{n:'Weather Court',less:['mirror','roll','lean','hush']}};
/* Skill tree: branch, cost, needs */
const TREE={
r1:{b:0,n:'Firm grip',c:1,d:'Strikes do 10% more.'},
r2:{b:0,n:'Easy rhythm',c:1,q:'r1',d:'Strike 10% faster.'},
r3:{b:0,n:'Press on',c:1,q:'r1',d:'Strikes help topple your rival.'},
r4:{b:0,n:'Follow through',c:2,q:'r2',d:'25% more against a stunned or toppled rival.'},
r5:{b:0,n:'Big finish',c:2,q:'r3',d:'The last strike of a combo does 50% more.'},
r6:{b:0,n:'Fourth beat',c:3,q:'r4',q2:'r5',d:'Your combo gains a mighty fourth strike.'},
b1:{b:1,n:'Good ear',c:1,d:'The perfect window is a little longer.'},
b2:{b:1,n:'Clear note',c:1,q:'b1',d:'Perfect parries fill 30% more gauge.'},
b3:{b:1,n:'Answer back',c:1,q:'b1',d:'Perfect parries mid-attack do triple.'},
b4:{b:1,n:'Resonance',c:2,q:'b2',d:'Perfect parries topple 20% sooner.'},
b5:{b:1,n:'Long ring',c:2,q:'b3',d:'Counters do 25% more and rivals stay open longer.'},
b6:{b:1,n:'Grand bell',c:3,q:'b4',q2:'b5',d:'Five perfect parries in a row topple anyone.'},
s1:{b:2,n:'Thick socks',c:1,d:'12 more poise.'},
s2:{b:2,n:'Light heels',c:1,q:'s1',d:'Dodges last longer and recover faster.'},
s3:{b:2,n:'Deep breath',c:1,q:'s1',d:'Start each duel with 40% gauge.'},
s4:{b:2,n:'Soft landing',c:2,q:'s2',d:'Hits cost you 10% less.'},
s5:{b:2,n:'Bounce back',c:2,q:'s3',d:'Toppling a rival gives back 6 poise.'},
s6:{b:2,n:'Stubborn',c:3,q:'s4',q2:'s5',d:'No hit can take more than 18 poise.'}};
const RANKS=[['Dewdrop',0],['Drip',90],['Puddle',280],['Drizzle',560],['Shower',900],['Breeze',1300],['Gust',1750],['Squall',2250],['Gale',2850],['Thunderhead',3550],['Tempest',4350],['Skywright',5250]];
const rankOf=x=>{let r=0;while(r+1<RANKS.length&&x>=RANKS[r+1][1])r++;if(r===RANKS.length-1)r+=Math.floor((x-RANKS[r][1])/1000);return r};
const rankAt=r=>r<RANKS.length?RANKS[r][1]:RANKS[11][1]+(r-11)*1000;
const rankName=r=>r<RANKS.length?RANKS[r][0]:'Skywright '+(r-10);
const AREAS=[{n:'Fallow Green',w:'Four hundred dry days'},{n:'Windmill Rise',w:'Wind that never rests'},{n:'Salt Market',w:'Heat and tricks'},{n:'Lantern Lake',w:'A night that forgot to end'},{n:'Thunder Works',w:'Thunder made by hand'},{n:'Weather Court',w:'Where skies are decided'}];
/* Foes. hp, dm damage, g rest between attacks, pt strikes they allow before they answer, pa attack patterns, gd chance to guard while resting, tr trait. Bosses add ph: later phases. */
const FOES=[
{n:'Pip Tansy',j:'Bucket carrier',hp:62,dm:.6,g:1.5,pt:7,pa:['c120'],l:'I borrowed this spoon. Ready?',w:'You rang it! Do it again some day!',k:'Ha! Wait for the ring to close.'},
{n:'Bram Stook',j:'Haymaker',hp:104,dm:.55,g:1.3,pt:6,pa:['c100','c105 c75'],l:'Sweep the yard, then sweep you.',w:'Well, that is my hat, then.',k:'Slow and steady wins hats.'},
{n:'Nell Quill',j:'Post rider',hp:125,dm:.86,g:1.15,pt:5,pa:['c90','c80 c86','c95 c40'],l:'One parry, signed for on delivery.',w:'Delivered. Fair and square.',k:'Return to sender!'},
{n:'Dov Hobbin',j:'Sleepy shepherd',hp:136,dm:.88,g:1.3,pt:5,pa:['d125','c95 d115'],l:'I nod off mid-swing. Do not rush me.',w:'Good. Now I can nap.',k:'Too early. Everyone is, with me.'},
{n:'Old Marrow',j:'Keeper of the dry bell',boss:1,hp:215,dm:.78,g:1.1,pt:5,pa:['c90 c60','x125','c85'],ph:[{pa:['c80 c52 c52','x110','c80 x105'],g:.95,l:'The bell still has a voice!'}],l:'Violet swings go through any guard. Move!',w:'Go and argue for our rain, child.',k:'The bell is patient. So am I.'},
{n:'Tilly Vane',j:'Kite racer',hp:165,dm:1,g:.95,pt:5,pa:['c70 c84','c62 c38 c80','c88 c38'],l:'Keep up! Keep up! Keep up!',w:'Whew! You kept up.',k:'Blink and I win!'},
{n:'Osk Barrow',j:'Morning baker',hp:185,dm:1.1,g:1.15,pt:5,gd:.5,pa:['x115','c80 x100','c85'],l:'I guard like a good crust.',w:'Cracked me open. Lovely work.',k:'Needs more time in the oven.'},
{n:'Wren Addle',j:'Hoop dancer',hp:180,dm:1.05,g:.9,pt:4,pa:['c70 x92','x92 c55','c55 c55'],l:'Gold, violet, gold. That is the dance.',w:'You found the beat!',k:'Wrong foot, friend.'},
{n:'Gaff Tuller',j:'Wall mason',hp:200,dm:1.2,g:1.2,pt:4,gd:1,pa:['c95 c62','x105','d110'],l:'Poke all day. I am a wall.',w:'Even walls fall. Huh.',k:'Bricks one, sticks nil.'},
{n:'Auntie Gale',j:'Ruler of the mills',boss:1,hp:340,dm:1.15,g:1,pt:5,gd:.25,pa:['c90 c68 c52 c42','x105','c75 c50'],ph:[{pa:['c80 c60 c48 c40 c40','x95 x75','c60 x90'],g:.85,l:'Faster, my mills! Faster!'}],l:'My mills start slow. They do not stay slow.',w:'Take the west wind. You earned it.',k:'Blown away, dear.'},
{n:'Sable Finch',j:'Card cheat',hp:205,dm:1.2,g:.95,pt:4,pa:['f55 c50','c75','f50 f45 c50'],l:'Grey rings are lies. Watch me lie.',w:'You did not blink. How rude.',k:'You flinched! Everyone flinches.'},
{n:'Moss Perrin',j:'Tea seller',hp:200,dm:1.15,g:1.5,pt:5,tr:'sip',pa:['c85 c55','d105','x100'],l:'I sip when it is quiet. Keep me busy.',w:'Out of tea and out of tricks.',k:'Refreshing. Another cup?'},
{n:'Juno Brack',j:'Juggler',hp:205,dm:1.2,g:1,pt:5,pa:['t88 t40 t82','t92 t80','t75 t38 t84 t38'],l:'Knock them back to me, if you can.',w:'Caught by my own act!',k:'You are meant to catch them.'},
{n:'Ledger Voss',j:'Debt counter',hp:220,dm:1.3,g:1.35,pt:2,pa:['c60 c45','f55 x80','c55'],l:'Two strikes on credit. Then you pay.',w:'The books are balanced.',k:'Paid in full.'},
{n:'Oriel Salt',j:'Baron of the white flats',boss:1,hp:420,dm:1.3,g:1,pt:4,gd:.5,pa:['f55 c50 c45','c75 x90','d105'],ph:[{pa:['f50 x80','c60 f45 c50','d100 c45'],g:.9,l:'Everything has a price. Yours went up.'},{pa:['f45 c48 f45 x78','c55 c42 c42','d95 x80'],g:.8,l:'Fine. I will pay attention.'}],l:'I sold the clouds. Now I sell shade.',w:'Take it. Shade does not suit me.',k:'No refunds.'},
{n:'Ivo Reed',j:'Ice fisher',hp:235,dm:1.35,g:1.1,pt:5,pa:['s100','c78 s88','c75'],l:'Low blue line? Jump. Or get hooked.',w:'The one that got away. With my hat.',k:'Hooked you!'},
{n:'Hush Marlow',j:'Lamp snuffer',hp:235,dm:1.35,g:1.1,pt:5,tr:'fade',pa:['c80 c55','c75','d100'],l:'I put out lights. Even the helpful ones.',w:'You listened. Few do.',k:'Shh. Lights out.'},
{n:'Bettan Skate',j:'Ice racer',hp:240,dm:1.35,g:.85,pt:4,pa:['s72 c50','c50 s66','c50 c42'],l:'High, low, high, low. Easy, right?',w:'Slipped on my own ice.',k:'Too slow for the ice!'},
{n:'Oda Pell',j:'Choir leader',hp:250,dm:1.4,g:1,pt:5,pa:['c66 c42 c42 c66 c42 c42','c66 c42 c42'],l:'One, two, three. One, two, three.',w:'Perfect time. Truly.',k:'You came in early.'},
{n:'Mother Lantern',j:'Keeper of the long night',boss:1,hp:465,dm:1.33,g:1,pt:5,gd:.25,pa:['c80 s85','s90 x90','c65 c45 c45'],ph:[{pa:['s75 c48 s70','c60 c42','x85 s78'],g:.9,tr:'fade',l:'Now, in the dark.'},{pa:['c55 s66 c50 x80','s70 s60','c48 c40 c40 c40'],g:.8,l:'Let there be all the light at once!'}],l:'Dawn is noisy. I keep it out.',w:'Go on, then. Let the morning in.',k:'Sleep well.'},
{n:'Rivet Cobb',j:'Bolt tosser',hp:260,dm:1.45,g:1,pt:4,pa:['t70 t38 t38 t38','t65 c50','t70 t38 x85'],l:'Sorry about the bolts. All of them.',w:'Bolted down. By my own bolts.',k:'Mind the machinery!'},
{n:'Fuse Hanley',j:'Spark tester',hp:260,dm:1.45,g:1.05,pt:5,tr:'fuse',pa:['c85 c58','x100','c80 c55 c55'],l:'The lower I burn, the faster I go.',w:'Pop. All done.',k:'Boom! Great, right?'},
{n:'Magda Coil',j:'Storm winder',hp:275,dm:1.5,g:1.6,pt:3,tr:'zap',pa:['c46','c46 c40','d90 c42'],l:'Three taps charge me. Then I answer fast.',w:'Fully discharged.',k:'Shocking, I know.'},
{n:'Brass Otto',j:'Wind-up guard',hp:250,dm:1.6,g:1.15,pt:9,tr:'plate',pa:['x90 c58','c80 c80','x85 x70'],l:'STRIKES DO LITTLE. COUNTERS DO MUCH.',w:'WINDING DOWN. WELL FOUGHT.',k:'TICK. TOCK. GOODBYE.'},
{n:'Dame Crackle',j:'Chief of thunder',boss:1,hp:580,dm:1.5,g:.95,pt:4,gd:.3,pa:['t70 t38 t38','c55 c40 x80','s78 c48'],ph:[{pa:['t60 t36 t36 t36 t36','x80 s66','f48 c46'],g:.85,l:'More volts!'},{pa:['c48 c38 c38 c38','t60 t36 x76 c46','f42 s64 c46'],g:.75,l:'All the volts!'}],l:'I make thunder for people who paid.',w:'Fine! Thunder for everyone!',k:'And that is why you buy insurance.'},
{n:'Usher Lull',j:'Door cloud',hp:290,dm:1.6,g:1.15,pt:4,tr:'fade',pa:['d120','d90 d120','c70 d105'],l:'The Court will see you... when I say.',w:'The Court will see you now.',k:'Please take a seat.'},
{n:'Clerk Mizzle',j:'Writer of drizzle',hp:290,dm:1.55,g:.85,pt:4,pa:['c50 c38 c38','s66 c46','c48 x76'],l:'Form nine: loss of hat. Sign here.',w:'Filed under losses. Mine.',k:'Application denied.'},
{n:'Advocate Sleet',j:'Voice for winter',hp:270,dm:1.45,g:1.1,pt:4,gd:.5,pa:['f45 s64','c55 f42 x76','s66 s56'],l:'I object to your boots, your rod and you.',w:'No further questions.',k:'Case closed.'},
{n:'The Understudy',j:'Somebody very like you',hp:320,dm:1.6,g:.8,pt:3,tr:'copy',pa:['c50 c40 c60','d85 c40','x76 c44 s62'],l:'I practised being you all year.',w:'You are better at being you.',k:'I even win like you.'},
{n:'Judge Zenith',j:'The last word on weather',boss:1,hp:760,dm:1.6,g:.95,pt:5,gd:.25,pa:['t66 t38 t38','c60 c42','x85'],ph:[{pa:['f45 c46','d90 c42','f42 f42 x76'],g:.9,l:'Summer objects.'},{pa:['c50 c38 c38 c38','x76 c46 x70','c46 c38'],g:.8,l:'Autumn insists.'},{pa:['s62 c44 x74','s60 s54 c44','t58 t36 f42 c46','d85 s60'],g:.8,l:'Winter. And my last word.'}],l:'Speak, Fallow Green. With your rod.',w:'Then let it rain.',k:'The sky remains as it was.'}];
/* Global scale, so the whole tour can be tuned at once. */
const HPK=[2,3.1,3.4,3.6,3.8,4],DMK=[.9,1.4,1.5,1.55,1.6,1.6];
FOES.forEach((f,i)=>{f.i=i;f.a=i/5|0;f.hp=Math.round(f.hp*HPK[f.a]*(f.boss?.7:1)*(i===28||i===27?.85:1));f.dm*=DMK[f.a]*(f.boss?.8:1.04)});
/* What the first win over each foe teaches. */
const LESSON=[{pick:['needle','wrist','clap']},{f:['soft','loud','thin']},{p:['dew']},{p:['wide']},{p:['exhale'],h:'mill',b:1},{p:['leaf']},{p:['heavy'],f:['boots']},{p:['slip']},{p:['hail'],f:['strict']},{h:'salt',f:['wick'],b:1},{p:['echo']},{p:['tail'],f:['jitter']},{p:['brolly']},{p:['hush'],f:['butter']},{p:['still'],h:'lake',b:1},{p:['lean'],f:['short']},{p:['wind'],f:['fog']},{p:['static']},{p:['chase'],f:['slow']},{h:'works',f:['dry'],b:1},{p:['roll'],f:['grudge']},{p:['mirror']},{b:1,f:['double']},{s:1},{h:'court',b:1},{s:1},{b:1},{s:1},{s:1},{b:1,storm:1}];
const BUILDS=[['Quiet reply',['needle'],['soft']],['Thunderstruck',['clap','static'],[]],['One breath',['hush'],['short']],['Dancing shoes',['slip','leaf'],[]],['Avalanche',['heavy','hail'],[]],['Metronome',['roll'],['strict']],['Night reader',['wide'],['fog']],['Candle racer',['wrist'],['wick']],['Garden wall',['brolly','wide'],[]],['Last leaf',['chase'],['thin']],['Frozen pond',['still'],['slow']],['Kitchen garden',['dew','exhale'],[]],['Bell choir',['echo','wrist'],[]],['House of mirrors',['mirror'],['loud']],['Not done yet',['wind'],['grudge']],['Tug of war',['lean'],['double']],['Weathervane',['tail'],['jitter']],['Barefoot',['leaf'],['boots']]].map(b=>({n:b[0],p:b[1],f:b[2]}));
const SKIES={calm:{n:'Clear',d:'No tricks.'},fog:{n:'Fog',d:'Rings fade halfway.'},gale:{n:'Gale',d:'Faster attacks, faster gauge.'},frost:{n:'Frost',d:'Slower attacks that hit harder.'},heat:{n:'Heat',d:'Both of you hit 40% harder.'},echoes:{n:'Echoes',d:'Extra cuts on many attacks.'}};
const GIFTS={sun:{n:'Warm sun',d:'Get back 35 poise.'},edge:{n:'Sharper rod',d:'10% more damage.'},coat:{n:'Padded coat',d:'Hits cost 8% less.'},ear:{n:'Keener ear',d:'A longer perfect window.'}};
const costOf=(id,home)=>POWERS[id].c-(HOMES[home]&&HOMES[home].less.includes(id)?2:0);
const spent=b=>b.p.reduce((a,i)=>a+costOf(i,b.h),0)-b.f.reduce((a,i)=>a+FLAWS[i].c,0);
const flawPts=b=>b.f.reduce((a,i)=>a+FLAWS[i].c,0);
/* A build is legal if it fits the budget, has one art at most and four flaws at most. */
const legal=(b,budget)=>spent(b)<=budget&&b.p.filter(i=>POWERS[i].art).length<2&&b.f.length<=T.flawMax;
function stats(b,tree={},o={}){
  const h={};for(const i of [...b.p,...b.f,...(o.extra||[])])h[i]=1;for(const i in tree)if(tree[i])h[i]=1;const g=o.gifts||{};
  const P={h,hp:Math.round((T.hp+(h.s1?12:0))*(h.thin?.7:1)),dmg:(h.r1?1.1:1)*(1+.1*(g.edge||0)),beat:T.beat*(h.wrist?.78:1)*(h.r2?.91:1)*(h.heavy?1.2:1),
    strike:(h.heavy?1.5:1)*(h.soft?.7:1),pw:(T.perfect+(h.b1?.02:0)+.012*(g.ear||0))*(h.wide?1.4:1),gw:T.good*(h.wide?1.4:1),cnt:(h.needle?1.6:1)*(h.b5?1.25:1),
    bal:(h.lean?1.5:1)*(h.b4?1.2:1),gauge:h.tail?1.5:1,artm:h.tail?1.25:1,take:(h.s4?.9:1)*Math.pow(.92,g.coat||0),stag:T.stag+(h.b5?.35:0),inv:T.dodge+(h.s2?.08:0),
    combo:h.r6?[4,4,8,13]:T.combo,art:[...b.p,...(o.extra||[])].filter(i=>POWERS[i]&&POWERS[i].art).pop()||'swing',gentle:o.gentle?1:0};
  if(o.gentle){P.take*=.5;P.pw*=1.35;P.gw*=1.3}
  return P}
const parse=p=>p.split(' ').map(q=>({k:q[0],w:+q.slice(1)/100}));
function duel(fi,P,o={}){
  const F=FOES[fi],sk=o.sky||'calm',sc=o.scale||1;
  const s={t:0,mode:'fight',F,P,o,sky:sk,slow:0,slowK:1,hold:0,ev:[],stats:{perfect:0,good:0,hits:0,dodge:0,best:0,top:0,off:[],by:{},counter:0,art:0,fluster:0},
   p:{hp:o.hp||P.hp,max:P.hp,st:'idle',t:0,n:0,cb:0,g0:-9,g1:-9,inv:0,dir:'',d0:-9,streak:0,gauge:P.h.s3?40:0,last:-9,leaf:0,buf:0,dodge:1,dodgeT:0,umb:P.h.brolly?1:0,umbT:0,wind:P.h.wind?1:0,spark:0,rod:0,still:0,mirror:0,hail:0,hailN:0,candle:0,breath:0},
   f:{hp:Math.round(F.hp*sc),max:Math.round(F.hp*sc),st:'gap',t:o.first||1.1,e:0,w:1,k:'',q:[],qi:0,pa:F.pa.map(parse),g:F.g,pt:F.pt,gd:0,poke:0,bal:0,ph:0,tr:F.tr,cn:0,lastP:-1,id:0,sip:0}};
  return s}
const E=(s,n,o)=>s.ev.push(Object.assign({n},o));
const rnd=(a,b)=>a+Math.random()*(b-a);
function foeSpeed(s){const f=s.f;let v=1;if(s.P.gentle)v*=.8;if(s.P.h.grudge&&f.hp<f.max/2)v*=1.13;if(f.tr==='fuse')v*=1+.4*(1-f.hp/f.max);if(s.sky==='gale')v*=1.12;if(s.sky==='frost')v*=.88;if(s.p.still>0)v*=.5;return v*(s.o.speed||1)}
function gap(s,m=1){const f=s.f;f.st='gap';f.t=f.g*rnd(.8,1.2)*m*(s.P.h.loud?.55:1);f.poke=0;f.gd=Math.random()<(s.F.gd||0)?1:0;f.sip=0}
function attack(s){const f=s.f;let i=Math.random()*f.pa.length|0;if(i===f.lastP&&Math.random()<.6)i=(i+1)%f.pa.length;f.lastP=i;f.q=f.pa[i].slice();
  const sw=s.F.a<3?T.sway:T.sway/2;f.q=f.q.map(h=>({k:h.k,w:h.w*rnd(1-sw,1+sw)})); /* never quite the same beat twice: watch the ring, not the clock */
  if((s.P.h.double&&Math.random()<.4)||(s.sky==='echoes'&&Math.random()<.45))f.q.push({k:'c',w:.5});f.qi=0;f.gd=0;wind(s)}
function wind(s){const f=s.f,h=f.q[f.qi];f.st='wind';f.k=h.k;f.w=h.w;f.e=0;f.id++;E(s,'wind',{k:h.k,w:h.w,i:f.qi})}
function next(s,open){const f=s.f;if(f.qi+1<f.q.length){f.qi++;wind(s)}else{f.st='rec';f.t=open||T.rec}}
function gain(s,v){const p=s.p;if(p.gauge>=100)return;p.gauge=Math.min(100,p.gauge+v*s.P.gauge*(s.sky==='gale'?1.4:1));if(p.gauge>=100)E(s,'full')}
function heal(s,v){const p=s.p;if(s.P.h.dry)return;v=Math.min(v,p.max-p.hp);if(v>0){p.hp+=v;E(s,'heal',{v})}}
function mult(s){const p=s.p,h=s.P.h;let m=s.P.dmg;if(h.chase&&p.hp<p.max*.4)m*=1.45;if(h.roll)m*=1+Math.min(.6,p.streak*.1);if(h.slow&&s.t<12)m*=.55;if(s.sky==='heat')m*=1.4;return m}
function topple(s){const f=s.f;f.bal=0;f.st='down';f.t=T.topple;f.cn=0;s.stats.top++;if(s.P.h.s5)heal(s,6);E(s,'topple')}
function bal(s,v){const f=s.f;if(f.st==='down'||f.st==='talk')return;f.bal+=v*(s.F.boss?.7:1);if(f.bal>=100)topple(s)}
function hurtFoe(s,v,o={}){const f=s.f,F=s.F;v*=mult(s)*(s.P.h.r4&&(f.st==='stag'||f.st==='down')?1.25:1);if(f.st==='talk')v=0;
  const lim=F.ph&&f.ph<F.ph.length?Math.round(f.max*(1-(f.ph+1)/(F.ph.length+1))):0;
  f.hp=Math.max(lim,f.hp-v);E(s,'dmg',Object.assign({v:Math.max(v>0?1:0,Math.round(v))},o));
  if(f.hp<=0){f.hp=0;s.mode='won';E(s,'won')}
  else if(lim&&f.hp<=lim&&f.st!=='talk'){const q=F.ph[f.ph++];f.pa=q.pa.map(parse);f.g=q.g;f.tr=q.tr;f.st='talk';f.t=1.3;f.bal=0;f.lastP=-1;s.p.candle=0;s.p.hail=0;E(s,'phase',{l:q.l,p:f.ph})}}
function openUp(s,why){const f=s.f;f.st='stag';f.t=s.P.stag;f.cn=1;s.slow=.55;s.slowK=.3;s.hold=.08;E(s,'open',{why})}
function parried(s,late){const off=late?Math.max(0,s.f.e-s.f.w):Math.max(0,s.t-s.p.g0);s.stats.off.push(off);const p=s.p,f=s.f,h=s.P.h,last=f.qi+1>=f.q.length;p.st='idle';p.t=0;p.streak++;p.dodge=1;s.stats.perfect++;s.stats.best=Math.max(s.stats.best,p.streak);
  E(s,'perfect',{off,c:p.streak,k:f.k,last});gain(s,T.gPerfect*(h.b2?1.3:1)*(last?1:.6));if(h.dew)heal(s,3);
  const hp0=f.ph;hurtFoe(s,(f.k==='t'?7:3)*(h.b3?3:1),{chip:1});if(s.mode!=='fight'||f.ph!==hp0)return;
  if(h.b6&&p.streak%5===0){topple(s);s.slow=.5;s.slowK=.3;s.hold=.08;return}
  bal(s,T.bPerfect*s.P.bal*(last?1:.6));if(f.st==='down'){s.slow=.5;s.slowK=.3;s.hold=.08;return}
  if(last)openUp(s,'parry');else{s.slow=.1;s.slowK=.4;s.hold=.04;next(s)}}
function blocked(s){s.stats.off.push(s.t-s.p.g0);const p=s.p,f=s.f;p.st='idle';p.t=0;p.dodge=1;s.stats.good++;E(s,'good',{k:f.k});gain(s,T.gGood);take(s,T.chip*(s.P.h.wide?.5:1),1);if(s.mode!=='fight')return;bal(s,T.bGood*s.P.bal);if(f.st==='wind'||f.st==='grace')next(s)}
function take(s,m,soft){const p=s.p,f=s.f;let v=T.kind[f.k]*s.F.dm*m*s.P.take*(s.o.dm||1)*(s.sky==='frost'?1.35:s.sky==='heat'?1.4:1);if(s.P.h.s6)v=Math.min(18,v);v=Math.max(1,Math.round(v));
  if(!soft&&p.umb){p.umb=0;p.umbT=20;E(s,'brolly');return}
  p.hp-=v;s.stats.by[f.k]=(s.stats.by[f.k]||0)+v;E(s,soft?'chip':'hurt',{v,k:f.k});
  if(!soft){s.stats.hits++;p.streak=0;p.st='hurt';p.t=T.hurt;p.cb=0;p.breath=0;if(s.P.h.jitter)p.gauge=0;s.hold=.07}
  if(p.hp<=0)faint(s)}
function faint(s){const p=s.p;if(p.wind){p.wind=0;p.hp=20;p.st='idle';E(s,'second');s.f.st='stag';s.f.t=1.4;s.f.cn=1;s.slow=.5;s.slowK=.3}else if(s.o.safe){p.hp=1}else{p.hp=0;s.mode='lost';E(s,'lost')}}
const canParry=k=>k==='c'||k==='d'||k==='t';
function impact(s){const f=s.f,p=s.p;
  if(f.k==='f'){E(s,'feint');next(s);return true}
  if(p.mirror>0){E(s,'mirror');bal(s,14);hurtFoe(s,20,{chip:1});if(s.mode==='fight'&&f.st!=='talk'&&f.st!=='down')next(s);return true}
  if(p.inv>0&&(f.k!=='s'||p.dir==='up')){s.stats.dodge++;const near=s.t-p.d0<=T.slip;E(s,'dodged',{near,k:f.k});gain(s,near?8:4);
    if(near&&s.P.h.slip&&f.qi+1>=f.q.length){bal(s,14);if(f.st!=='down')openUp(s,'slip')}else next(s,f.k==='x'||f.k==='s'?1.05:T.rec);return true}
  if(p.st==='guard'&&canParry(f.k)){const a=s.t-p.g0;if(a<=s.P.pw){parried(s);return true}if(a<=s.P.gw&&!s.P.h.strict){blocked(s);return true}}
  return false}
/* Inputs. press() decides from what the rival is doing, so nothing waits to see whether a finger will swipe. */
function press(s){const p=s.p,f=s.f;if(s.mode!=='fight')return;
  if(f.st==='wind'||f.st==='grace'){
    if(f.st==='wind'&&f.e<T.keep&&f.qi===0&&s.t-p.last<.5&&p.st!=='guard'){strike(s);return}
    if(p.st==='guard'||p.st==='whiff'){if(s.t-p.g1>T.bounce)fluster(s);return}if(p.st==='dodge'&&p.t>T.dodgeRec)return;if(p.st==='hurt'&&p.t>.08){p.buf=.12;return}
    p.st='guard';p.t=s.P.gw;p.g0=p.g1=s.t;p.cb=0;E(s,'guard');
    if(f.st==='grace'&&canParry(f.k))parried(s,1);return}
  strike(s)}
/* One press, one parry. Pressing again before the ring closes drops your guard, starts the wait over and costs a little poise and gauge. A finger that bounces is forgiven. It can never end a duel. */
function fluster(s){const p=s.p;p.st='whiff';p.t=Math.max(p.t,T.fluster);p.g1=s.t;p.streak=0;p.gauge=Math.max(0,p.gauge-T.flusterG);p.hp=Math.max(1,p.hp-T.flusterHp);s.stats.fluster++;E(s,'fluster')}
function strike(s){const p=s.p;if(p.rod>0||p.breath>0){E(s,'empty');return}
  if(p.st==='strike'||p.st==='hurt'||p.st==='dodge'||p.st==='guard'||p.st==='whiff'){p.buf=.17;return}
  p.st='strike';p.t=s.P.beat;p.n=0;if(s.f.cn&&s.f.st==='stag'){s.slow=0;p.n=-1}if(s.t-p.last>.75)p.cb=0;E(s,'swing',{c:p.cb})}
function land(s){const p=s.p,f=s.f,P=s.P,h=P.h;const idle=s.t-p.last;p.last=s.t;
  if(f.st==='talk'){E(s,'clink');return}
  if(f.st==='stag'&&f.cn){f.cn=0;p.cb=0;s.hold=.1;s.stats.counter++;E(s,'counter');hurtFoe(s,T.counter*P.cnt*(h.hush&&idle>1.5?1.35:1),{big:1});if(s.mode==='fight')bal(s,10);gain(s,5);return}
  const fin=p.cb>=P.combo.length-1;let v=P.combo[p.cb]*P.strike*(fin&&h.r5?1.5:1),big=0;p.cb=fin?0:p.cb+1;
  if(h.hush&&idle>1.5){v*=3;big=1}if(p.leaf>0)v*=1.7;if(f.st==='down')v*=1.6;
  if(p.still>0){v*=1.5;f.gd=0}else if(f.st==='gap'||f.st==='wind')v*=.6; /* a rival who is ready shrugs off part of a blow */
  if(f.gd&&f.st==='gap'){v*=.25;E(s,'clink')}if(f.tr==='plate'&&f.st!=='down'&&f.st!=='stag')v*=.4;
  E(s,'hit',{fin,big});hurtFoe(s,v,{big:big||f.st==='down'&&fin});if(s.mode!=='fight')return;
  if(fin&&h.echo){E(s,'echo');hurtFoe(s,v*.8,{chip:1});if(s.mode!=='fight')return}
  if(h.static&&++p.spark>=9){p.spark=0;E(s,'spark');hurtFoe(s,16,{big:1});if(s.mode!=='fight')return}
  gain(s,T.gHit);if(h.r3)bal(s,1.6);if(fin)p.t+=T.rest*.6;if(fin&&h.short){p.breath=.42;E(s,'breath')}
  if(f.st==='gap'&&++f.poke===f.pt){if(f.tr==='zap')E(s,'zap');f.t=Math.min(f.t,rnd(.04,.34))}} /* the answer comes at an uneven moment, so a steady drumming can't fall into step with it */
function swipe(s,dir){const p=s.p;if(s.mode!=='fight')return;if(p.st==='dodge'&&p.t>T.dodgeRec*.5)return;if(p.st==='hurt'&&p.t>.12)return;
  if(s.P.h.boots){if(!p.dodge){E(s,'stuck');return}p.dodge=0;p.dodgeT=4}
  p.st='dodge';p.inv=s.P.inv;p.t=s.P.inv+(s.P.h.s2?.04:T.dodgeRec);p.dir=dir;p.d0=s.t;p.cb=0;p.leaf=s.P.h.leaf?1.5:0;E(s,'dodge',{dir});
  if(s.f.st==='grace')impact(s)}
function art(s){const p=s.p,f=s.f;if(s.mode!=='fight'||p.gauge<100||f.st==='talk')return false;p.gauge=0;s.stats.art++;const a=s.P.art;E(s,'art',{a});p.st='idle';p.t=0;s.hold=.12;
  if(a==='still'){p.still=5;if(f.st!=='down'&&f.st!=='stag'){f.st='stag';f.t=.9;f.cn=0}}else if(a==='mirror')p.mirror=3.5;else if(a==='exhale')heal(s,26);
  else if(a==='hail'){p.hail=1;p.hailN=0;if(f.st!=='down'){f.st='stag';f.t=1.3;f.cn=0}}
  else{hurtFoe(s,(a==='clap'?34:T.swing)*s.P.artm,{big:1});if(s.mode==='fight'&&f.st!=='talk'&&f.st!=='down'){f.st='stag';f.t=a==='clap'?1.7:.7;f.cn=a==='clap'?1:0}}
  return true}
function step(s,rdt){
  if(s.mode!=='fight')return;if(s.hold>0){s.hold-=rdt;return}
  let dt=rdt;if(s.slow>0){s.slow-=rdt;dt*=s.slowK}
  const p=s.p,f=s.f,h=s.P.h;s.t+=dt;p.t-=dt;p.candle+=dt;
  if(p.inv>0)p.inv-=dt;if(p.leaf>0&&p.st!=='dodge')p.leaf-=dt;if(p.still>0)p.still-=dt;if(p.mirror>0)p.mirror-=dt;if(p.rod>0)p.rod-=dt;if(p.breath>0)p.breath-=dt;
  if(!p.umb&&h.brolly&&(p.umbT-=dt)<=0){p.umb=1;E(s,'umbup')}
  if(h.boots&&!p.dodge&&(p.dodgeT-=dt)<=0)p.dodge=1;
  if(h.wick&&p.candle>35){p.hp-=1.3*dt;if(p.hp<=0){faint(s);if(s.mode!=='fight')return}}
  if(p.hail>0){p.hail-=dt;while(p.hailN<10&&1-p.hail>p.hailN*.1){p.hailN++;E(s,'hail');const o=f.ph;hurtFoe(s,4.6*s.P.artm,{});if(s.mode!=='fight')return;if(f.ph!==o)break}}
  if(p.st==='strike'){if(p.n<1&&(p.n===-1||s.P.beat-p.t>=T.start)){p.n=1;land(s);if(s.mode!=='fight')return}if(p.t<=0&&p.st==='strike')p.st='idle'}
  else if(p.st==='guard'){if(p.t<=0){p.st='whiff';p.t=T.lock;E(s,'whiff');if(h.butter){p.rod=1.3;E(s,'drop')}}}
  else if(p.t<=0)p.st='idle';
  if(p.buf>0){p.buf-=dt;if(p.st==='idle'&&(p.breath<=0)){p.buf=0;press(s)}}
  const v=foeSpeed(s);
  if(f.st==='wind'||f.st==='grace'){f.e+=dt*v;if(f.st==='wind'){if(f.e>=f.w&&!impact(s))f.st='grace'}
    else if(p.st==='guard'&&s.t-p.g0<.001){}else if(f.e>=f.w+T.grace*v){if(!impact(s)){take(s,1);if(s.mode==='fight'&&f.st==='grace')next(s,.4)}}}
  else{f.t-=dt*(f.st==='gap'?v:1);if(f.st==='gap'&&f.tr==='sip'&&s.t-p.last>1&&f.hp<f.max){f.hp=Math.min(f.max,f.hp+7*dt);if(!f.sip){f.sip=1;E(s,'sip')}}
    if(f.t<=0){if(f.st==='gap')attack(s);else gap(s,f.st==='rec'?1:f.st==='talk'?.6:.7)}}
}
/* How far the ring has closed, 0 to 1. Late cuts stall on the way. */
function ringAt(f){const e=Math.min(1,f.e/f.w);if(f.k!=='d')return e;return e<.5?e*1.3:e<.76?.65+(e-.5)*.12:.681+(e-.76)/.24*.319}
/* Renown for a duel. */
function payout(s,first,b){const F=s.F,st=s.stats,won=s.mode==='won';if(!won)return{total:Math.round(12+28*(1-s.f.hp/s.f.max)),win:0,clean:0,flaw:0};
  const win=Math.round((F.boss?230:100)*(first?1:.45)),clean=st.hits===0?30:0,flaw=Math.round(win*flawPts(b)*.03);const hard=s.o.hard?Math.round(win*.6):0;return{total:win+clean+flaw+hard,win,clean,flaw,hard}}
/* Dyes: a found change of look. One duel in four, won or lost, turns one up, and the fourth dry duel always does. */
const DYEODDS=4,DYES=[['Pond','#2f7f8c','#f6e7b0'],['Plum','#7b3f74','#ffd45a'],['Moss','#5f7d3a','#f4ead2'],['Ink','#2f3a5a','#e4573d'],['Rust','#a8512a','#9fd4d8'],['Milk','#f1e9d6','#d94f38'],['Heather','#8d7bb8','#fbe0ec'],['Mustard','#d3981f','#33548a'],['Slate','#5d6d79','#f2b632'],['Rose','#d9728c','#fff1c4'],['Fern','#2e8a5c','#ffe08a'],['Dusk','#4b3f72','#f08a62'],['Clay','#c77b58','#2f7f76'],['Frost','#a9d3e6','#3d6f93'],['Beet','#96254e','#8fc46a'],['Sand','#dcc08a','#8a4fd0'],['Storm','#3c4650','#5fe3ef'],['Apricot','#f0a35c','#7a3fa0'],['Mint','#8fd6b8','#d9728c'],['Coal','#2b2930','#ff9a4d'],['Sky','#5aa0e0','#fffaf0'],['Wine','#6b2233','#f3b8a4'],['Lime','#a6c23c','#2f3a5a'],['Dawn','#ffb84d','#fff6d5']];
/* Progress rules, shared by the game and the tests. */
const GOALS=[['perfect',5,'Land 5 perfect parries',40],['wins',3,'Win 3 duels',50],['counter',10,'Land 10 counters',50],['topple',3,'Topple rivals 3 times',50],['flawWins',1,'Win with a flaw',60],['hats',6,'Collect 6 hats',60],['dodge',15,'Dodge 15 attacks',50],['streak',5,'5 perfect parries in a row',60],['builds',1,'Discover a named build',60],['clean',1,'Win without being hit',60],['art',10,'Use your art 10 times',60],['perfect',60,'Land 60 perfect parries',70],['hats',12,'Collect 12 hats',80],['bold',1,'Win with 7 flaw points',80],['builds',3,'Discover 3 named builds',80],['marks',25,'Earn 25 marks',80],['topple',25,'Topple rivals 25 times',80],['streak',10,'10 perfect parries in a row',90],['hats',18,'Collect 18 hats',90],['clean',6,'Win 6 duels without being hit',90],['builds',6,'Discover 6 named builds',100],['counter',150,'Land 150 counters',100],['hats',24,'Collect 24 hats',100],['bold',8,'Win 8 times with 7 flaw points',110],['perfect',400,'Land 400 perfect parries',120],['marks',60,'Earn 60 marks',120],['hats',30,'Collect all 30 hats',150],['storm',5,'Clear 5 rounds of the Long Storm',150],['builds',18,'Discover every named build',200],['storm',12,'Clear 12 rounds of the Long Storm',200],['marks',120,'Earn all 120 marks',300]];
const newSave=()=>({v:1,rn:0,beat:{},marks:{},p:['needle','wrist','clap'],f:[],h:['fallow'],b:{p:[],f:[],h:'fallow'},slots:[null,null,null],tree:{},xb:0,xs:0,st:{wins:0,duels:0,perfect:0,counter:0,topple:0,dodge:0,art:0,streak:0,clean:0,bold:0,flawWins:0,storm:0,secs:0},goals:[],found:[],hat:-1,dyes:[],wear:-1,dry:0,tim:[],owe:null,notes:{},storm:0,loss:{},rec:{},seen:{},gentle:0,opt:{mute:0,music:1}});
const markCount=v=>Object.values(v.marks).reduce((a,m)=>a+(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1),0);
const statOf=(v,k)=>k==='hats'?Object.keys(v.beat).length:k==='marks'?markCount(v):k==='builds'?v.found.length:v.st[k]||0;
const budgetOf=v=>{const r=rankOf(v.rn);return T.budget+v.xb+(r>=3?1:0)+(r>=6?1:0)+(r>=9?1:0)};
const treeSpent=v=>Object.keys(v.tree).reduce((a,i)=>a+(v.tree[i]?TREE[i].c:0),0);
const pointsOf=v=>rankOf(v.rn)+v.xs+Math.floor(markCount(v)/10)-treeSpent(v);
const treeOpen=(v,i)=>{const n=TREE[i];return !n.q||!!v.tree[n.q]||!!(n.q2&&v.tree[n.q2])};
const isMatch=(B,b)=>B.p.every(i=>b.p.includes(i))&&B.f.every(i=>b.f.includes(i));
const nextFoe=v=>{for(let i=0;i<FOES.length;i++)if(!v.beat[i])return i;return -1};
/* Insights: three true things about each rival, kept in the book. A lost duel teaches the next one, unless that duel already turned up a find. */
const NOTEPAY=[10,15,25],COL={c:'gold',d:'late gold',t:'orange',x:'violet',s:'blue',f:'grey'};
function noteText(i,k){const F=FOES[i],all=[...F.pa,...(F.ph||[]).flatMap(p=>p.pa)].map(parse),n=Math.max(...all.map(p=>p.length)),cs=[...new Set(all.flat().map(q=>COL[q.k]))];
  if(k===0)return n===1?`One ${cs[0]} ring at a time. Never more.`:`Up to ${n} rings in one attack. Colours: ${cs.join(', ')}.`;
  if(k===1)return`Answers after ${F.pt} strikes${F.gd>=1?', and always guards while resting. Parry to get in.':F.gd?', and sometimes guards while resting.':'. Rests without a guard.'}`;
  return{sip:'Sips and recovers when left alone for a second.',fade:'The ring fades. The rod still tells the truth.',fuse:'Speeds up as poise runs down. Finish quickly.',zap:'A quick attack follows the third strike.',plate:'Plain strikes barely count. Counters do the work.',copy:'Rests less than most. Let every answer come to you.'}[F.tr]||(F.ph?`Changes attacks ${F.ph.length===1?'once':F.ph.length===2?'twice':'three times'}, at the marks on the bar.`:cs.includes('violet')||cs.includes('blue')?'Stays open longest after you dodge the last swing.':'A perfect parry on the last ring opens them for a counter.')}
/* Book one finished duel. o.storm means a Long Storm round, which has no marks or lessons. */
function settle(v,s,b,o={}){const i=s.F.i,won=s.mode==='won',st=s.stats,R={won,from:v.rn,rank0:rankOf(v.rn),budget0:budgetOf(v),pts0:pointsOf(v),goals:[],found:[],marks:0,first:won&&!v.beat[i]&&!o.storm};
  v.st.duels++;v.st.secs+=s.t;for(const[a,c]of[['perfect','perfect'],['counter','counter'],['topple','top'],['dodge','dodge'],['art','art']])v.st[a]+=st[c];v.st.streak=Math.max(v.st.streak,st.best);
  const r=v.rec[i]=v.rec[i]||{w:0,l:0,t:0};if(won){r.w++;if(!r.t||s.t<r.t)r.t=Math.round(s.t*10)/10}else r.l++;
  R.pay=payout(s,R.first,b);if(o.storm&&won){const y=R.pay;for(const k of['win','clean','flaw'])y[k]=Math.round(y[k]*.7);y.total=y.win+y.clean+y.flaw}v.rn+=R.pay.total;
  if(won){v.st.wins++;const fp=flawPts(b);if(fp)v.st.flawWins++;if(!st.hits)v.st.clean++;if(fp>=7)v.st.bold++;v.loss[i]=0;
    if(!o.storm){const m=1|(st.hits?0:2)|(fp>=7?4:0)|(s.o.hard?8:0),old=v.marks[i]||0;R.marks=m&~old;v.marks[i]=m|old}
    if(R.first){v.beat[i]=1;const L=LESSON[i];R.lesson=L;for(const p of L.p||[])if(!v.p.includes(p))v.p.push(p);for(const p of L.f||[])if(!v.f.includes(p))v.f.push(p);if(L.h&&!v.h.includes(L.h))v.h.push(L.h);v.xb+=L.b||0;v.xs+=L.s||0}
    BUILDS.forEach((B,n)=>{if(!v.found.includes(n)&&isMatch(B,b)){v.found.push(n);v.rn+=60;R.found.push(n)}})}
  else v.loss[i]=(v.loss[i]||0)+1;
  if(++v.dry>=DYEODDS||Math.random()<1/DYEODDS)if(v.dyes.length>=DYES.length){v.dry=0;if(treeSpent(v)+pointsOf(v)<30){v.xs++;R.spare='s'}else{v.rn+=80;R.spare='r'}}else{v.dry=0;const l=DYES.map((_,q)=>q).filter(q=>!v.dyes.includes(q));R.dye=l[Math.random()*l.length|0];v.dyes.push(R.dye)}
  if(!won&&!o.storm&&R.dye==null&&!R.spare&&(v.notes[i]||0)<3){const k=v.notes[i]||0;v.notes[i]=k+1;v.rn+=NOTEPAY[k];R.note=k}
  if(st.off.length>2){const m=Math.round(st.off.reduce((a,q)=>a+q,0)/st.off.length*1000);R.tim=m;R.timBest=v.tim.length>2&&m<Math.min(...v.tim);v.tim.push(m);if(v.tim.length>40)v.tim.shift()}
  claim(v,R);R.to=v.rn;R.rank1=rankOf(v.rn);R.budget1=budgetOf(v);R.pts1=pointsOf(v);return R}
function claim(v,R){let open=0;for(let g=0;g<GOALS.length&&open<4;g++){if(v.goals.includes(g))continue;const G=GOALS[g];if(statOf(v,G[0])>=G[1]){v.goals.push(g);v.rn+=G[3];R.goals.push(g)}else open++}}
const openGoals=v=>GOALS.map((g,i)=>i).filter(i=>!v.goals.includes(i)).slice(0,3);
/* Long Storm: rivals grow a little each round. */
const stormRound=(n)=>({scale:.6*(1+.08*n),dm:.72*(1+.09*n),speed:Math.min(1.35,1+.015*n),sky:n<1?'calm':['calm','fog','gale','frost','heat','echoes'][Math.random()*6|0],foe:(n%5===4)?[4,9,14,19,24,29][Math.min(5,Math.random()*(2+n/5)|0)]:(()=>{let i;do i=2+Math.random()*27|0;while(i%5===4);return i})()});
/* Each loss teaches you a rival: their hits cost 6% less, up to five times, until you win. */
const readOf=(v,i)=>Math.min(5,v.loss[i]||0),readOpt=(v,i)=>({dm:1-.06*readOf(v,i)});
/* A hard sky: the same rival, quicker and stronger, for a mark of its own. */
const HARD={hard:1,speed:1.2,dm:1.45,scale:1.1};
/* A random legal build from what the player knows. */
function shuffle(v){const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),bud=budgetOf(v),b={p:[],f:mix(v.f).slice(0,Math.random()*4|0),h:mix(v.h)[0]};for(const p of mix(v.p)){b.p.push(p);if(!legal(b,bud))b.p.pop()}return b}
/* END SIM */
/* DRAWING */
const TAU=6.2832,$=i=>document.getElementById(i),calmQ=matchMedia('(prefers-reduced-motion:reduce)');let calm=calmQ.matches;calmQ.addEventListener&&calmQ.addEventListener('change',e=>calm=e.matches);
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-(1-t)*(1-t);
const ICON={clap:'M13 2 5 13h6l-1 9 9-12h-7z',still:'M4 8h12a3 3 0 1 0-3-3M4 12h15M4 16h9a3 3 0 1 1-3 3',mirror:'M12 3c5 0 7 4 7 8s-3 7-7 7-7-3-7-7 2-8 7-8zM9 21h6M9 8l3-2',exhale:'M3 12h9c4 0 4-5 1-5M3 16h13c5 0 5 5 1 5M19 5v6M16 8h6',hail:'M7 4v6M4.500 7h5M17 3v6M14.500 6h5M12 12v8M8.500 14l7 4M15.500 14l-7 4',
needle:'M3 21 17 7M14 4l6 6M17 7l4-4',wrist:'M3 7h8M3 12h12M3 17h8M14 6l6 6-6 6',dew:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',wide:'M4 5c5 0 8-2 8-2s3 2 8 2c0 9-3 14-8 16-5-2-8-7-8-16z',leaf:'M4 20C4 9 10 4 20 4c0 10-5 16-13 13M4 20 14 10',heavy:'M5 9V4h14v5zM12 9v12M9 21h6',slip:'M3 8c4-4 7 4 11 0s5 0 7 0M3 15c4-4 7 4 11 0s5 0 7 0',echo:'M5 9v6M9 6v12M14 8v8M18 10v4M22 11v2',tail:'M3 12h13M11 6l6 6-6 6M20 5v14',brolly:'M3 12a9 9 0 0 1 18 0zM12 12v7a2 2 0 0 0 4 0',hush:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3',lean:'M12 4v16M4 20h16M4 8l16-3M4 8l-2 6h5zM20 5l-2 6h5z',wind:'M20 12a8 8 0 1 1-3-6M20 3v5h-5',static:'M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',chase:'M6 14a4 4 0 0 1 1-8 5 5 0 0 1 10 0 4 4 0 0 1 1 8M12 12l-2 5h4l-2 5',roll:'M4 12a8 8 0 0 1 16 0M7 12a5 5 0 0 1 10 0M10 12a2 2 0 0 1 4 0M4 17h16M7 21h10',
soft:'M5 12c0-4 3-4 3-1V6c0-2 3-2 3 0v4-5c0-2 3-2 3 0v5-3c0-2 3-2 3 0v8c0 4-3 6-6 6s-6-3-6-9z',loud:'M4 9v6h4l6 5V4L8 9zM18 8c2 2 2 6 0 8',thin:'M8 3 3 7l3 4 2-1v11h8V10l2 1 3-4-5-4c-1 3-7 3-8 0z',boots:'M7 3h6v10l7 3v5H7z',strict:'M9 18V5l10-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',wick:'M8 11h8v10H8zM12 11V9M12 2c3 3 2 6 0 6s-3-3 0-6z',jitter:'M2 12h3l2-6 3 12 3-12 3 12 2-6h4',butter:'M12 3v9M8 8l4 5 4-5M4 20h16M7 17h10',short:'M4 9h9a3 3 0 1 0-3-3M4 14h6',slow:'M5 5h6l-6 7h6M14 12h5l-5 7h5',fog:'M2 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M14 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M10 12h4',dry:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM4 4l16 17',grudge:'M4 7l6 3M20 7l-6 3M7 14h.01M17 14h.01M8 19c2-2 6-2 8 0',double:'M4 20 14 4M10 20 20 4',
swing:'M4 18C6 8 12 4 20 5M20 5l-5-3M20 5l-4 4',pause:'M8 5v14M16 5v14',gear:'M4 7h7M17 7h3M14 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 17h3M13 17h7M10 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',snd:'M4 9v6h4l6 5V4L8 9zM18 8c2 2 2 6 0 8',mute:'M4 9v6h4l6 5V4L8 9zM18 9l5 6M23 9l-5 6',x:'M5 5l14 14M19 5 5 19',star:'M12 3l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',home:'M3 11 12 4l9 7M6 10v10h12V10',pt:'M12 4v16M4 12h16',goal:'M5 21V4h13l-3 4 3 4H5',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
edge:'M4 20 18 6l2-3-3 2L3 19z',coat:'M8 3 3 7l3 4 2-1v11h8V10l2 1 3-4-5-4c-1 3-7 3-8 0z',ear:'M7 9a5 5 0 0 1 10 0c0 5-4 5-4 9a3 3 0 0 1-5 1M10 10a2 2 0 0 1 4 0',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3'};
const ico=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[i]||ICON.star}"/></svg>`;
let x; /* current context */
const F=(c,f)=>{x.fillStyle=c;x.beginPath();f();x.fill()},El=(c,X,Y,a,b=a,r=0)=>F(c,()=>x.ellipse(X,Y,Math.abs(a),Math.abs(b),r,0,TAU)),R=(c,X,Y,w,h,r=0)=>F(c,()=>x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)),
P=(c,...p)=>F(c,()=>{x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath()}),
L=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()},
C=(c,w,X,Y,r,a=0,b=TAU)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.arc(X,Y,Math.max(0,r),a,b);x.stroke()};
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>cl(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255);return'#'+((1<<24)|f(n>>16)<<16|f(n>>8&255)<<8|f(n&255)).toString(16).slice(1)};
/* Looks: coat, trim, skin, hat shape, hat colour, hat trim, tool, tool colour, build (width,height), coat pattern */
const LOOK=[
['#5f9ea0','#e8d9a8','#e9b48a','bucket','#8d9aa3','#5d6a73','spoon','#c79a5b',.84,.8,0],
['#c98d3c','#7c5326','#d99a6c','straw','#ecc85e','#b5482f','broom','#9c6b38',1.15,1.02,3],
['#3f6db0','#f0c44c','#8f5a3c','cap','#2c4f86','#f0c44c','brolly','#b5342f',.92,1,1],
['#d9d2bd','#8b7d63','#f0c5a0','wool','#f7f2e2','#d5cbae','crook','#8a6137',1.05,1.08,2],
['#6d4a63','#e3b341','#c98a62','bell','#d9a62e','#8c6514','clapper','#a87a1d',1.2,1.1,1],
['#46b08c','#fff1c4','#a86b45','pinwheel','#f3efe0','#e4573d','reel','#e4573d',.86,.94,2],
['#f4ead2','#c0763b','#e2a57c','chef','#ffffff','#dccfae','peel','#b98549',1.25,1,3],
['#e07a9a','#6b2f56','#73452f','ribbon','#6b2f56','#f6b7c8','hoop','#f2b632',.84,1.04,1],
['#7f8c8d','#4d585e','#d79a75','hard','#e8a33a','#b87414','mallet','#8d6a4a',1.35,1.02,0],
['#2f7f76','#f4e7c0','#9c6644','mill','#f4e7c0','#b7472a','fan','#f0c987',1.2,1.12,1],
['#3b3a52','#d94f38','#f0cba8','top','#2a2940','#d94f38','cane','#23222f',.88,1.12,1],
['#8fae5d','#51672f','#b07a52','kettle','#b0663a','#75401f','teapot','#b0663a',1.12,.96,3],
['#e9b22f','#7a3fa0','#8a5638','jester','#7a3fa0','#e9b22f','club','#e4573d',.92,1,2],
['#4c5b52','#c8b77c','#e8bd98','flat','#36423b','#c8b77c','ruler','#d8b35c',.9,1.1,0],
['#f7f1e6','#d67f63','#c58a63','crystal','#f3b8a4','#d67f63','sceptre','#efe7da',1.18,1.14,1],
['#4b6fa1','#cfe3ef','#dca27b','fur','#8b6a4e','#cdb698','rodline','#6f5136',1.15,1,1],
['#26304d','#6d7db0','#5b3f36','hood','#26304d','#6d7db0','snuffer','#c9a23c',1,1.05,0],
['#d5e9f2','#de5b6d','#f0c3a4','bobble','#de5b6d','#ffffff','stick','#a06b3e',.85,.98,1],
['#7b5ea7','#f1dd9a','#95603f','cone','#5b4386','#f1dd9a','baton','#f6f0dc',1.02,1.1,2],
['#30395f','#ffc861','#b97f5a','lantern','#ffc861','#7c4a1c','lamp','#5c3d22',1.15,1.18,1],
['#b8673a','#3d3a45','#e6b08a','goggles','#6b4a35','#9fd4d8','wrench','#8b98a5',1.1,.94,3],
['#d9483b','#ffd45a','#c78a5f','fuse','#c4362b','#ffd45a','sparkler','#5a5560',.9,1,2],
['#5a4f86','#e08a4a','#7a4d36','coil','#e08a4a','#a25522','fork','#e08a4a',.98,1.06,1],
['#c99a3e','#7a5518','#d7b05a','dome','#d7b05a','#7a5518','piston','#8b98a5',1.4,1.08,4],
['#43395f','#ffd45a','#e3b08d','antenna','#2e2745','#ffd45a','bolt','#ffd45a',1.15,1.16,1],
['#dfe6ee','#93a5bd','#eac2a2','cloud','#ffffff','#c5d1e0','post','#b9a26a',1.2,1.06,1],
['#7d97b5','#f7f1de','#a77150','quill','#46597a','#ffffff','pen','#f7f1de',.9,1.02,0],
['#b7d8e8','#3d6f93','#f1d0b8','icicle','#5f9dc4','#e9f7ff','icerod','#9fd3ea',1,1.16,1],
['#d94f38','#ffd45a','#dca178','patched','#5b8a72','#ffd45a','rod','#8a5a33',1,1,0],
['#f3e3b3','#d99a1e','#a5714d','sunhat','#ffd45a','#e0891a','gavel','#c98d2a',1.25,1.22,1]];
const YOU=['#d94f38','#ffd45a','#dca178','patched','#5b8a72','#ffd45a','rod','#8a5a33',1,1,0];
const HATN=['Pip’s bucket','Bram’s sun straw','Nell’s post cap','Dov’s fleece','Marrow’s bell','Tilly’s pinwheel','Osk’s loaf hat','Wren’s ribbons','Gaff’s hard hat','Gale’s windmill','Sable’s top hat','Moss’s kettle','Juno’s jangler','Ledger’s flat cap','Oriel’s salt crown','Ivo’s fur flaps','Hush’s hood','Bettan’s bobble','Oda’s cone','The night lantern','Rivet’s goggles','Fuse’s fuse','Magda’s coil','Otto’s dome','Crackle’s rod','Lull’s cloud','Mizzle’s quill','Sleet’s icicles','A second patched cap','Zenith’s sun'];
/* Every hat is drawn with its base at 0,0 */
const HATS={
bucket(c,t){P(c,-21,2,21,2,16,-24,-16,-24);R(t,-22,-2,44,5,2);El(t,0,-24,16,3.5);C(t,2.5,0,2,22,.25,2.9)},
straw(c,t){El(c,0,1,36,7);R(c,-16,-18,32,18,8);R(t,-17,-7,34,6,1);L(shade(c,-.2),1.5,-28,1,28,2)},
cap(c,t){R(c,-19,-16,38,17,9);R(t,-19,-4,38,4);F(shade(c,-.25),()=>x.ellipse(18,1,15,5,.1,0,TAU));El(t,0,-9,4)},
wool(c,t){for(const[a,b,r]of[[-14,-5,11],[0,-10,14],[14,-5,11],[-6,-17,9],[8,-17,9]])El(t,a,b+2,r);for(const[a,b,r]of[[-14,-6,10],[0,-11,13],[14,-6,10],[-6,-18,8],[8,-18,8]])El(c,a,b,r)},
bell(c,t){F(c,()=>{x.moveTo(-26,4);x.quadraticCurveTo(-15,-4,-13,-22);x.quadraticCurveTo(0,-40,13,-22);x.quadraticCurveTo(15,-4,26,4)});R(t,-26,0,52,6,3);C(t,4,0,-36,5);L(shade(c,.4),3,-9,-20,-13,-5)},
pinwheel(c,t,k){R(c,-17,-12,34,14,7);L('#5a4632',3,0,-12,0,-30);x.save();x.translate(0,-32);x.rotate(k*4);for(let i=0;i<4;i++){x.rotate(TAU/4);P(i%2?t:'#f2b632',0,0,15,-3,13,9)}El('#fff',0,0,3);x.restore()},
chef(c,t){for(const[a,b]of[[-13,-22],[13,-22],[0,-28]])El(c,a,b,14,12);R(c,-17,-16,34,18,2);R(t,-18,-3,36,6,2);L(t,2,-7,-15,-7,-6);L(t,2,7,-15,7,-6)},
ribbon(c,t){R(c,-19,-8,38,10,5);P(t,0,-8,-24,-26,-20,-4);P(c,0,-8,22,-30,24,-6);El(t,0,-9,6)},
hard(c,t){F(c,()=>{x.moveTo(-22,0);x.bezierCurveTo(-22,-34,22,-34,22,0)});R(t,-26,-3,52,7,3);R(shade(c,.3),-4,-27,8,24,3)},
mill(c,t,k){P(c,-22,2,22,2,12,-34,-12,-34);R(t,-14,-38,28,6,2);R(shade(c,-.3),-5,-12,10,12,5);x.save();x.translate(4,-28);x.rotate(k*1.6);for(let i=0;i<4;i++){x.rotate(TAU/4);L('#6b4a2c',2.5,0,0,30,0);R(t,8,0,22,8,1)}x.restore();El('#6b4a2c',4,-28,4)},
top(c,t){El(c,0,1,29,5);P(c,-16,0,16,0,19,-38,-19,-38);R(t,-17,-9,34,7);R('#fff',7,-24,9,14,1);El(t,11,-17,2.5)},
kettle(c,t){El(c,0,-11,23,15);R(t,-20,-1,40,4,2);L(c,7,18,-12,32,-22);C(t,4,0,-20,15,3.4,6);El(t,0,-27,4)},
jester(c,t,k){const w=Math.sin(k*3)*3;P(c,-18,2,-4,-14,-30,-20+w);P(t,-9,2,9,2,2,-34);P(c,18,2,4,-14,30,-20-w);El(t,-30,-19+w,5);El('#fff',2,-35,5);El(t,30,-19-w,5);R(t,-19,-3,38,6,3)},
flat(c,t){F(c,()=>{x.moveTo(-20,1);x.quadraticCurveTo(-22,-18,2,-17);x.quadraticCurveTo(26,-14,28,1)});R(shade(c,-.3),4,-3,27,5,3);El(t,1,-16,3)},
crystal(c,t){for(const[a,h,w]of[[-16,-22,8],[16,-24,8],[-7,-36,9],[8,-32,9],[0,-46,9]]){P(c,a-w,0,a+w,0,a+w*.7,h*.7,a,h,a-w*.7,h*.7);P(shade(c,.45),a-w,0,a-1,0,a,h,a-w*.7,h*.7)}R(t,-22,-3,44,7,2)},
fur(c,t){R(c,-22,-24,44,26,11);R(t,-24,-9,48,12,6);R(t,-25,-4,11,26,6);R(t,15,-4,9,20,5)},
hood(c,t){F(c,()=>{x.moveTo(-26,34);x.bezierCurveTo(-34,-20,-10,-38,8,-26);x.bezierCurveTo(24,-18,24,-4,22,2);x.quadraticCurveTo(4,-12,-8,4);x.lineTo(-12,34)});P(c,-16,-20,-30,-34,-2,-29);El(t,0,-13,3)},
bobble(c,t,k){F(c,()=>{x.moveTo(-20,1);x.bezierCurveTo(-20,-32,20,-32,20,1)});R(t,-21,-6,42,9,4);El(t,-2+Math.sin(k*3)*2,-28,8);L(t,3,-14,-13,14,-13)},
cone(c,t){P(c,-21,2,21,2,2,-54);R(t,-22,-3,44,7,3);for(const[a,b]of[[-6,-14],[7,-20],[0,-34]])El(t,a,b,2.6)},
lantern(c,t,k){x.save();x.globalAlpha*=.28;El(c,0,-24,42+Math.sin(k*3)*3);x.restore();R(t,-24,-4,48,7,3);P(c,-16,-4,16,-4,20,-34,-20,-34);L(t,3,-7,-4,-9,-34);L(t,3,7,-4,9,-34);P(t,-24,-34,24,-34,0,-50);C(t,3,0,-53,5);El('#fff6d5',0,-16,5,9)},
goggles(c,t){F(c,()=>{x.moveTo(-21,3);x.bezierCurveTo(-22,-28,22,-28,21,3)});L('#3a2a20',5,-20,-6,20,-6);for(const a of[2,17]){El('#caa24a',a,-6,9);El(t,a,-6,6);El('#fff',a-2,-8,2)}},
fuse(c,t,k){El(c,0,-12,21,17);R(t,-20,-2,40,5,2);R('#3b3036',-6,-33,12,8,2);L('#cbb68b',3,0,-33,6,-42,13,-42);const r=5+Math.sin(k*20)*1.5;El('#ffd45a',14,-43,r);El('#fff',14,-43,r*.5)},
coil(c,t){R(shade(c,-.45),-20,-7,40,10,4);for(let i=0;i<5;i++){x.strokeStyle=i%2?t:c;x.lineWidth=5;x.beginPath();x.ellipse(0,-11-i*7,17-i*2.6,5,0,0,TAU);x.stroke()}El('#dff6ff',0,-46,5)},
dome(c,t,k){F(c,()=>{x.moveTo(-22,2);x.bezierCurveTo(-23,-32,23,-32,22,2)});L(t,3,-22,0,22,0);for(const a of[-14,0,14])El(t,a,-5,2.5);x.save();x.translate(0,-28);x.scale(Math.cos(k*2),1);C(t,4,-7,-5,6);C(t,4,7,-5,6);x.restore();L(t,4,0,-22,0,-32)},
antenna(c,t,k){P(c,-24,3,24,3,14,-18,-14,-18);R(t,-24,-1,48,5,2);L('#b9c3cc',4,0,-18,0,-50);El(t,0,-52,6);for(let i=0;i<3;i++)L('#b9c3cc',3,-9+i*2,-24-i*8,9-i*2,-24-i*8);if(Math.sin(k*9)>.6)L('#fff',2,0,-52,9,-60,6,-66,15,-72)},
cloud(c,t,k){for(const[a,b,r]of[[-19,-9,13],[19,-8,13],[0,-14,18],[-9,-24,12],[11,-22,11]])El(t,a,b+3,r);for(const[a,b,r]of[[-19,-11,12],[19,-10,12],[0,-16,17],[-9,-26,11],[11,-24,10]])El(c,a,b+Math.sin(k*2+a)*1,r)},
quill(c,t){R(c,-20,-14,40,16,6);R('#f2b632',-20,-4,40,4);F(t,()=>{x.moveTo(-12,-6);x.quadraticCurveTo(-36,-30,-26,-54);x.quadraticCurveTo(-6,-36,-9,-6)});L(shade(c,.4),1.5,-11,-6,-24,-46)},
icicle(c,t){R(c,-22,-10,44,13,4);for(const[a,h]of[[-17,-22],[-9,-34],[0,-44],[9,-36],[17,-24]])P(t,a-5,-9,a+5,-9,a,h);for(const a of[-18,-8,3])P(t,a-3,2,a+3,2,a,13)},
patched(c,t){F(c,()=>{x.moveTo(-21,2);x.bezierCurveTo(-26,-24,12,-32,20,1)});F(shade(c,-.25),()=>x.ellipse(19,1,13,4.5,.12,0,TAU));R(t,-9,-18,12,10,2);L(shade(t,-.4),1.5,-9,-13,-12,-13);L('#3f7a4a',3,-6,-22,-10,-34);El('#8fc46a',-15,-36,7,3.5,.5);El('#8fc46a',-4,-36,7,3.5,-.5)},
sunhat(c,t,k){x.save();x.translate(0,-16);x.rotate(k*.3);for(let i=0;i<10;i++){x.rotate(TAU/10);P(i%2?t:c,16,-6,16,6,i%2?31:38,0)}x.restore();El(c,0,-16,20);El(shade(c,.5),-5,-21,8);R(t,-22,-3,44,7,3)}};
/* Duelling tools: hand at 0,0 and the tool runs along +x */
const TOOLS={
rod(c){L(c,6,-16,0,56,0);bellTip(62,'#f2b632')},spoon(c){L(c,5,-10,0,48,0);El(c,56,0,13,9);El(shade(c,-.25),57,0,9,6)},broom(c){L(c,5,-20,0,44,0);P('#e6c35a',42,-5,42,5,70,14,72,-14);L('#b5482f',4,46,-7,46,7)},
brolly(c){L('#4a3a2e',4,-10,0,70,0);P(c,16,-4,16,4,62,10,66,0,62,-10);C('#4a3a2e',4,-10,-5,5,.2,3)},crook(c){L(c,6,-20,0,54,0);C(c,6,54,-11,11,-1.9,1.6)},clapper(c){L(shade(c,-.4),7,-20,0,56,0);El(c,68,0,17);El(shade(c,.4),63,-6,5);bellTip(-20,c)},
reel(c){L('#6b4a2c',5,-8,0,34,0);R('#fff',34,-13,13,26,3);R(c,37,-13,7,26);L('#fff',1.5,46,-11,68,-22)},peel(c){L(c,6,-22,0,46,0);R(shade(c,.25),44,-15,34,30,9)},hoop(c){C(c,6,32,0,29);C('#fff',2,32,0,29)},
mallet(c){L(c,7,-18,0,52,0);R('#6c7a80',46,-20,24,40,4);R('#8f9da3',46,-20,8,40,4)},fan(c){for(let i=-3;i<=3;i++){x.save();x.rotate(i*.21);P(i%2?c:'#b7472a',4,-2,4,2,64,8,64,-8);x.restore()}El('#6b4a2c',2,0,6)},cane(c){L(c,5,-6,0,62,0);C(c,5,-6,-8,8,1,4.6);R('#fff',54,-3,9,6)},
teapot(c){L('#6b4a2c',5,-14,0,40,0);El(c,54,0,18,15);L(c,6,66,-5,80,-14);El(shade(c,-.3),54,-15,5,3)},club(c){P(c,0,-3,0,3,52,10,52,-10);El(c,54,0,10);R('#fff',28,-8,8,16);El('#6b4a2c',-2,0,5)},ruler(c){R(c,-10,-6,78,12,2);for(let i=0;i<9;i++)L('#6b5320',1.5,-4+i*8,-6,-4+i*8,i%2?-1:1)},
sceptre(c){L(c,6,-16,0,48,0);P('#f3b8a4',46,-10,58,-16,76,0,58,16,46,10);P('#fff',50,-6,58,-12,66,0)},rodline(c){L(c,5,-16,0,40,0,78,-8);L('#fff',1.3,78,-8,72,18);C('#8b98a5',2.5,72,21,4,-.5,2.8)},snuffer(c){L('#4a4a5c',4,-16,0,56,0);P(c,52,-4,52,4,72,13,72,-13)},
stick(c){L(c,6,-18,0,54,0,70,-14);L('#fff',6,64,-8,70,-14)},baton(c){L(c,4.5,-4,0,58,0);El('#7b5ea7',-4,0,6)},lamp(c){L(c,6,-22,0,56,0);C('#7c4a1c',3,62,0,6);x.save();x.globalAlpha*=.3;El('#ffc861',74,0,26);x.restore();R('#ffc861',66,-10,18,20,4);R('#7c4a1c',82,-11,5,22,2)},
wrench(c){L(c,8,-10,0,48,0);C(c,8,60,0,11,.7,5.6)},sparkler(c){L(c,4,-6,0,56,0);const k=perf*.012;for(let i=0;i<7;i++){const a=i*.9+k,r=9+((i*7+perf*.03)%9);L('#ffd45a',2,60,0,60+Math.cos(a)*r,Math.sin(a)*r)}El('#fff',60,0,5)},fork(c){L('#4a4a5c',5,-14,0,40,0);C(c,5,54,0,14,1.4,4.9);L(c,5,56,-14,74,-14);L(c,5,56,14,74,14)},
piston(c){R('#7a5518',-6,-9,30,18,4);L(c,8,22,0,50,0);R(c,48,-15,20,30,5);El('#fff',58,-7,3)},bolt(c){L('#43395f',5,-16,0,36,0);P(c,34,-9,58,-13,52,-2,78,-6,46,14,52,2,34,6)},post(c){L(c,7,-20,0,64,0);El(c,68,0,8);L('#a3423a',5,60,3,64,24)},pen(c){L('#46597a',4,-12,0,54,0);F(c,()=>{x.moveTo(10,0);x.quadraticCurveTo(30,-22,-24,-16);x.lineTo(-12,0)});P('#22303c',54,-4,54,4,72,0)},
icerod(c){P(c,-14,-4,-14,4,72,0);P('#fff',-8,-3,-8,0,60,0);for(const a of[10,26])P(c,a,3,a+8,3,a+4,14)},gavel(c){L('#7c4a1c',7,-20,0,52,0);R(c,46,-24,28,48,6);R('#7c4a1c',52,-24,5,48);R('#7c4a1c',64,-24,5,48)}};
function bellTip(X,c){El(c,X,0,8);El(shade(c,.5),X-2,-3,2.6);L(shade(c,-.45),2,X-1,4,X+6,2)}
let perf=0;
/* One person. a: pose. Everything faces right, then gets mirrored. */
function person(k,a,X,Y,dir,S,o={}){const[c,t,skin,hat,hc,ht,tool,tc,w,h,pat]=k,dk=shade(c,-.28),sit=a.sit||0;
  x.save();x.translate(X+a.ox*dir,Y);
  if(!o.noShadow){x.save();x.globalAlpha*=.24;El('#1b1424',0,2,34*S*w*(1-a.hop*.004),7*S);x.restore()}
  x.translate(0,-a.hop);x.scale(dir*S*(1+a.sq*.5),S*(1-a.sq));
  const lh=20*h,bh=58*h*(1-a.crouch*.12),hipY=-lh*(1-a.crouch*.55)*(1-sit*.75),st=9*w+a.stance*8;
  /* legs */
  if(sit>.5){L('#2b2433',9,-4,hipY,20,-6,36,-6);R('#2b2433',32,-15,9,15,4);L('#3a3044',9,2,hipY,28,-3,42,-3);R('#3a3044',38,-12,9,15,4)}
  else{L('#2b2433',9,-st*.6,hipY-4,-st-a.step*5,-6);R('#2b2433',-st-6-a.step*5,-8,17,8,4);L('#3a3044',9,st*.5,hipY-4,st+a.step*7,-6);R('#3a3044',st-4+a.step*7,-8,18,8,4)}
  x.translate(0,hipY);x.rotate(a.lean);
  /* scarf tail */
  const T1=-bh+6;x.strokeStyle=t;x.lineCap='round';x.lineWidth=8;x.beginPath();x.moveTo(-6,T1);const sw=Math.sin(perf*.004+(o.ph||0))*5,wv=a.wave;x.quadraticCurveTo(-24-wv*.3,T1+2+sw,-36-Math.abs(wv)*.6,T1+16+sw*1.6-Math.abs(wv)*.35);x.stroke();
  /* back arm */
  const sx=6*w,sy=-bh+14,hx=sx+Math.cos(a.arm)*26,hy=sy+Math.sin(a.arm)*26;
  if(a.two>.3)L(dk,9,-4,sy+2,hx-Math.cos(a.rod)*12,hy-Math.sin(a.rod)*12);else L(dk,9,-8*w,sy+2,-17*w,sy+20,-10*w-a.lean*10,sy+30);
  /* coat */
  const hem=25*w,sh=13*w;const coat=()=>{x.moveTo(-sh,-bh);x.quadraticCurveTo(-sh-4,-bh*.4,-hem-wv*.18,3);x.quadraticCurveTo(0,9,hem-wv*.1,3);x.quadraticCurveTo(sh+5,-bh*.4,sh,-bh)};
  F(c,coat);x.save();x.beginPath();coat();x.clip();
  F('#0000001f',()=>{x.moveTo(-sh-8,-bh);x.lineTo(-2,-bh);x.quadraticCurveTo(-6,-bh*.4,-8,10);x.lineTo(-hem-20,10)});
  if(pat===1){R(t,-50,-7,100,5);L(t,3,3,-bh,5,8)}else if(pat===2){for(let i=0;i<9;i++)El(t,-20+(i*17)%44,-bh+12+(i*13)%(bh-8),3)}else if(pat===3){R('#fff8e4',-6,-bh+16,26*w,bh,4);R(t,-40,-bh*.52,90,4)}else if(pat===4){R(t,-50,-bh*.45,100,5);for(let i=0;i<4;i++)El(t,-14+i*11,-bh*.7,2.5);C(t,3,4,-bh*.2,7)}else{R(t,-2,-bh+14,10,10,2);R(shade(c,.25),-hem+6,-16,12,11,2);L(dk,2.5,6,-bh+4,9,6)}
  x.restore();
  /* scarf */
  R(t,-sh-1,-bh-3,sh*2+2,10,5);
  /* head */
  x.save();x.translate(4,-bh-17);x.rotate(a.head);El(skin,0,0,20,19);F(shade(skin,-.13),()=>{x.ellipse(0,0,20,19,0,1.7,4.4)});El(shade(skin,-.1),-6,2,4,5);
  if(hat==='dome')for(const q of[-9,10])El('#7a5518',q,12,2);
  const m=a.mood,bl=a.blink>0?.12:1;
  const ex=[4,14];if(m==='dizzy'||m==='hurt'){for(const e of ex)if(m==='dizzy')C('#22303c',2,e,-2,3.6,perf*.01,perf*.01+5);else{L('#22303c',2.4,e-3,-5,e+2,-2,e-3,1)}}
  else if(m==='glee'||m==='sleep'){for(const e of ex)C('#22303c',2.4,e,m==='glee'?0:-4,3.6,m==='glee'?3.4:.2,m==='glee'?6:2.9)}
  else{for(const e of ex){El('#fff',e,-2,4.3,5.2*bl);if(bl>.5){El('#22303c',e+1.3+a.look,-1.5,2.5,3.3);El('#fff',e+2+a.look,-3,1)}}
    const b=m==='strain'?3:m==='smirk'?1.5:-1;L('#22303c',2.4,ex[0]-4,-10-(m==='smirk'?2:0),ex[0]+4,-10+b);L('#22303c',2.4,ex[1]-4,-10+b,ex[1]+4,-10-(m==='strain'?1:0))}
  if(m==='strain')R('#22303c',5,7,9,4,1.5);else if(m==='glee'||m==='shout')F('#7a2f2a',()=>{x.arc(9,6,5.5,0,3.15)});else if(m==='hurt'||m==='dizzy')El('#7a2f2a',9,9,3,3.6);else if(m==='smirk')L('#22303c',2.2,5,8,10,9,14,6);else L('#22303c',2.2,6,8,9,9.500,12,8);
  if(m==='glee'||m==='smirk')El('#e4573d55',1,5,4,2.6);
  if(!a.bare){x.translate(-1,-12);x.rotate(-.06+a.hat*.1);x.translate(0,-Math.abs(a.hat)*2);HATS[hat](hc,ht,perf*.001)}else{F(shade(skin,-.55),()=>{x.ellipse(-2,-10,19,12,0,3,6.4)});L(shade(skin,-.55),3,-2,-20,2,-27)}
  x.restore();
  /* front arm and tool */
  if(!a.drop){x.save();x.translate(hx,hy);x.rotate(a.rod);if(o.glow){x.save();x.globalAlpha*=.45;x.strokeStyle=o.glow;x.lineWidth=20;x.lineCap='round';x.beginPath();x.moveTo(6,0);x.lineTo(58,0);x.stroke();x.restore()}TOOLS[tool](tc);x.restore()}
  L(shade(c,.12),10,sx-2,sy,hx,hy);El(skin,hx,hy,6.5);
  if(o.ball)for(let i=0;i<o.ball;i++){}
  x.restore()}
const pose=o=>Object.assign({ox:0,hop:0,sq:0,lean:0,arm:.5,rod:-.9,two:0,crouch:0,stance:0,step:0,head:0,hat:0,wave:8,sit:0,mood:'calm',look:0,blink:0,bare:0,drop:0},o);
const PIX={};
function portrait(i,size=56,hatOnly){const key=i+'_'+size+(hatOnly?'h':'');if(PIX[key])return PIX[key];const k=i<0?YOU:LOOK[i],cv=document.createElement('canvas');cv.width=cv.height=size*2;const old=x;x=cv.getContext('2d');x.scale(size*2/100,size*2/100);const pf=perf;perf=600;
  if(hatOnly){El('#e9d5a4',50,50,48);x.translate(49,78);x.scale(1.3,1.3);HATS[k[3]](k[4],k[5],.4)}else{x.beginPath();x.arc(50,50,48,0,TAU);x.fillStyle='#e9d5a4';x.fill();x.clip();person(k,pose({mood:i%3?'smirk':'calm',drop:1,arm:1.3}),46,162*(k[9]>1.1?1.1:1),1,1.12,{noShadow:1})}
  perf=pf;x=old;return PIX[key]=cv.toDataURL()}
/* SCENES. Each area is painted once onto a wide picture, then moving parts go over it. */
const SC=[
{sky:['#f1c98a','#f8e7bd'],hill:['#e3b877','#d2a05f','#b98448'],gr:['#c9995a','#a97843','#8b5f36'],lit:'#fff1c8'},
{sky:['#7cc6cf','#e5f4dc'],hill:['#a9d6b5','#7fbf93','#5b9f77'],gr:['#8db56a','#6c974f','#4f7a40'],lit:'#ffffff'},
{sky:['#f08a62','#fbd9a5'],hill:['#f0b48c','#e59a78','#c97764'],gr:['#f5e6cf','#e3c8a8','#c7a184'],lit:'#fff4dc'},
{sky:['#121a3f','#33548a'],hill:['#2b4274','#213462','#192850'],gr:['#5a7fae','#3f618f','#2b4670'],lit:'#ffd98a'},
{sky:['#3a3350','#8d5f72'],hill:['#5b4a66','#4a3c57','#392e46'],gr:['#6d5a66','#54444f','#3d313c'],lit:'#ffb36b'},
{sky:['#7e9fe0','#fff0cd'],hill:['#dfe8fb','#cbd8f4','#b3c4ea'],gr:['#f7efdc','#e1d2b2','#c4b08a'],lit:'#fff7dd'},
{sky:['#5f7f8c','#b7cfc4'],hill:['#7fae8a','#5e9468','#44784f'],gr:['#6fa357','#548545','#3d6737'],lit:'#e8f7ff'}];
/* O: how far the picture reaches past the 400 across that every phone shows, on each side. M: how far it is painted. */
let O=0,M=44;let bgC=null,bgKey='';
const RR=s=>{let n=s;return()=>((n=n*16807%2147483647)-1)/2147483646};
function ridge(c,base,amp,seed,f){const r=RR(seed),p=[r()*6,r()*6,r()*6];F(c,()=>{x.moveTo(-M,base+400);for(let X=-M;X<=400+M;X+=8)x.lineTo(X,base-amp*(.5+.5*Math.sin(X*f+p[0]))-amp*.4*Math.sin(X*f*2.7+p[1]));x.lineTo(400+M,base+400)})}
function house(X,Y,w,h,c,rf,win){R(c,X,Y-h,w,h);F('#0000001c',()=>x.rect(X,Y-h,w*.3,h));P(rf,X-6,Y-h,X+w+6,Y-h,X+w*.5,Y-h-w*.5);R(win,X+w*.55,Y-h*.72,w*.2,w*.24,2);R(shade(c,-.45),X+w*.18,Y-h*.45,w*.24,h*.45,3)}
/* bare: only sky, hills, wall and ground, for the sides of wide screens. */
function paint(a,vh,gy,bare){const d=SC[a],W=400;const g=x.createLinearGradient(0,-44,0,gy);g.addColorStop(0,d.sky[0]);g.addColorStop(1,d.sky[1]);x.fillStyle=g;x.fillRect(-M,-44,W+2*M,gy+54);
  const Z=gy-70;
  if((a===0||a===2)&&!bare){El('#ffffff33',300,Z-230,70);El('#ffffff55',300,Z-230,50);El('#fff6d8',300,Z-230,34)}
  if(a===3){if(!bare){El('#ffffff18',90,Z-250,60);El('#f4f0da',90,Z-250,28);El(d.sky[0],102,Z-258,25)}const r=RR(9);for(let i=0;i<60;i++){x.globalAlpha=.3+r()*.7;El('#fff',r()*480-40,r()*(Z-60),r()*1.3+.4)}x.globalAlpha=1;for(let i=0;i<3;i++){const q=x.createLinearGradient(0,90+i*30,0,250+i*20);q.addColorStop(0,'#5fe0b000');q.addColorStop(.6,['#5fe0b033','#8fb6ff2a','#c98fff22'][i]);q.addColorStop(1,'#5fe0b000');F(q,()=>{x.moveTo(-M,120+i*34);x.bezierCurveTo(120,40+i*50,240,230,W+M,90+i*30);x.lineTo(W+M,260);x.bezierCurveTo(240,330,120,170,-M,270)})}}
  if(a===5&&!bare){for(let i=0;i<14;i++){x.save();x.translate(200,Z-120);x.rotate(i*TAU/14);P('#ffffff30',0,0,420,-26,420,26);x.restore()}El('#fff9e4',200,Z-120,62)}
  if(a===1||a===6||a===4){const r=RR(a*77+5),c=a===4?'#2b254077':a===6?'#e9f2f0aa':'#ffffffb0';for(let i=0;i<(a===4?12:6);i++){const X=r()*440-20,Y=60+r()*(Z-280),s=.7+r();for(const[p,q,z]of[[0,0,26],[24,6,20],[-25,7,19],[8,-12,20]])El(c,X+p*s,Y+q*s,z*s,z*s*.62)}}
  ridge(d.hill[0],Z-50,a===2?26:70,a+3,.013);ridge(d.hill[1],Z-14,a===2?16:44,a+11,.019);
  if((a===0||a===6)&&!bare){const r=RR(4);for(let i=0;i<5;i++)house(r()*340+10,Z+4-(i%2)*12,34+r()*16,26+r()*14,a?'#e8d9b8':'#ecd3a0',a?'#8b4b3a':'#a8603a',a?'#ffe08a':'#7a5230');for(const X of[36,344]){L('#7a5634',8,X,Z+30,X,Z-46);L('#7a5634',5,X,Z-14,X-20,Z-44);L('#7a5634',5,X,Z-24,X+18,Z-56);if(a)for(const[p,q]of[[0,-60],[-20,-52],[20,-64],[4,-82]])El('#4f9a55',X+p,Z+q,20,17)}
    R('#9b7450',164,Z-6,72,26,4);R('#b98d62',160,Z-10,80,9,3);L('#6b4a2c',6,172,Z-8,172,Z-52);L('#6b4a2c',6,228,Z-8,228,Z-52);P('#a8603a',158,Z-50,242,Z-50,200,Z-78);L('#6b4a2c',3,200,Z-50,200,Z-24);R('#7a8790',192,Z-26,16,13,2)}
  if(a===1&&!bare){for(const[X,s]of[[62,1],[330,1.25],[214,.62]]){P('#f6ecd2',X-22*s,Z+16,X+22*s,Z+16,X+13*s,Z-78*s,X-13*s,Z-78*s);P('#d9caa3',X-22*s,Z+16,X-6*s,Z+16,X-5*s,Z-78*s,X-13*s,Z-78*s);P('#b7472a',X-18*s,Z-76*s,X+18*s,Z-76*s,X,Z-104*s);R('#7a5230',X-5*s,Z-6*s,12*s,22*s,5*s);El('#7a5230',X+2*s,Z-42*s,5*s)}for(let i=0;i<9;i++)El('#4c8f66',i*56-20,Z+18,28,14)}
  if(a===2&&!bare){for(let i=0;i<6;i++){const X=i*76-22;P(['#fdf6ea','#f7e6d6'][i%2],X-24,Z+20,X+34,Z+20,X+8,Z-26-(i*13)%22)}const A=['#c43d4b','#2f8f8a','#e8a33a'];for(let i=0;i<3;i++){const X=18+i*134;L('#7a5230',5,X,Z+26,X,Z-60);L('#7a5230',5,X+94,Z+26,X+94,Z-60);R('#8b5a3a',X-2,Z-8,98,34,3);for(let j=0;j<6;j++){const w=17,c=j%2?'#fff6e6':A[i];P(c,X-4+j*w,Z-62,X-4+(j+1)*w,Z-62,X-8+(j+1)*w*1.05,Z-34,X-8+j*w*1.05,Z-34);El(c,X-6+j*w+9,Z-34,8.8,7)}for(let j=0;j<5;j++)El(A[(i+j)%3],X+10+j*18,Z-13,8,7)}}
  if(a===3){for(let i=0;i<10;i++){const X=i*50-26,h=50+(i*37)%46;for(let j=0;j<3;j++)P(j%2?'#16244a':'#1b2c57',X-20+j*4,Z+14-j*h*.28,X+20-j*4,Z+14-j*h*.28,X,Z-h*.5-j*h*.28)}if(!bare)for(const X of[24,376]){L('#0f1833',6,X,Z+30,X,Z-70);L('#0f1833',4,X,Z-66,X+(X<200?26:-26),Z-70)}}
  if(a===4){for(const[X,w,h]of[[-10,74,150],[84,44,100],[260,50,124],[322,90,176]]){if(bare&&w<70)continue;R('#2f2639',X,Z+20-h,w,h);R('#251d2e',X,Z+20-h,w*.35,h);for(let i=0;i<4;i++)R(i%3?'#ffb36b':'#4a3c57',X+w*.45+(i%2)*w*.24,Z-h+48+(i>>1)*30,w*.15,14,2);for(let i=0;i<4;i++){x.strokeStyle='#d98549';x.lineWidth=5;x.beginPath();x.ellipse(X+w/2,Z+14-h-i*8,w*.3-i*3,5,0,0,TAU);x.stroke()}El('#dff6ff',X+w/2,Z-h-26,7)}L('#1d1625',3,-M,Z-90,120,Z-66,280,Z-84,W+M,Z-120)}
  if(a===5){if(!bare)for(const X of[6,92,276,362]){R('#fffaf0',X,Z-150,32,176);R('#e4d9c2',X,Z-150,10,176);R('#f2b632',X-6,Z-158,44,11,3);R('#fff',X-7,Z+16,46,12,3)}R('#fffaf0',-M,Z-184,W+2*M,24);R('#f2b632',-M,Z-164,W+2*M,5);if(!bare){P('#fffaf0',60,Z-184,340,Z-184,200,Z-240);El('#f2b632',200,Z-205,13)}}
  /* low wall and ground */
  R(d.hill[2],-M,Z+14,W+2*M,64);const r=RR(a*31+7);for(let i=0;i<26;i++)R(i%2?shade(d.hill[2],.1):shade(d.hill[2],-.1),-M+i*20+(r()*6),Z+20+(i%3)*13,17,10,3);R(shade(d.hill[2],.22),-M,Z+12,W+2*M,6,2);
  const q=x.createLinearGradient(0,gy-26,0,gy+360);q.addColorStop(0,d.gr[0]);q.addColorStop(.35,d.gr[1]);q.addColorStop(1,d.gr[2]);x.fillStyle=q;x.fillRect(-M,gy-22,W+2*M,vh-gy+200);
  if(!bare){El(shade(d.gr[0],.22),200,gy+8,186,26);El(shade(d.gr[0],.1),200,gy+8,168,20)}
  for(let i=0;i<46;i++){const v=r(),Y=gy+44+v*v*340,s=.5+v*1.5;El(shade(d.gr[i%2+1],i%3?.09:-.1),r()*500-50,Y,16*s,4.5*s)}
  if(a===0)for(let i=0;i<9;i++){const X=r()*400,Y=gy+60+r()*220;L(shade(d.gr[2],-.12),2.5,X,Y,X+16,Y+7,X+12,Y+18,X+34,Y+26)}
  if(a===1||a===6)for(let i=0;i<30;i++){const X=r()*420-10,Y=gy+34+r()*280;L(shade(d.gr[2],.2),2.5,X-4,Y-7,X,Y,X+5,Y-9);if(i%4===0)El(['#fff','#ffd45a','#f0a0b0'][i%3],X+5,Y-10,3)}
  if(a===3)for(let i=0;i<8;i++){const X=r()*400,Y=gy+50+r()*240;L('#ffffff30',2,X,Y,X+50,Y-10);L('#ffffff30',2,X+20,Y-4,X+34,Y+12)}
  if(a===5||a===4)for(let i=0;i<7;i++){const Y=gy+40+i*i*8+i*14;L('#0000001a',2,-M,Y,W+M,Y);for(let j=0;j<8;j++)L('#0000001a',2,(j*70+(i%2)*35-60-200)*(1+i*.12)+200,Y,((j*70+(i%2)*35-60)-200)*(1+i*.2)+200,Y+22+i*8)}}
/* SAVE */
const KEY='duel-for-rain-save';let mem=null,v=null;
function load(){let r=null;try{r=JSON.parse(localStorage.getItem(KEY))}catch{r=null}const n=newSave();
  if(!r||typeof r!=='object'||r.v!==1)return n;
  try{for(const k in n){if(r[k]===undefined||r[k]===null||typeof r[k]!==typeof n[k]||Array.isArray(r[k])!==Array.isArray(n[k]))continue;n[k]=n[k]&&typeof n[k]==='object'&&!Array.isArray(n[k])?Object.assign(n[k],r[k]):r[k]}
    const num=(q,d)=>Number.isFinite(q)?q:d;n.rn=Math.max(0,num(n.rn,0));for(const k in newSave().st)n.st[k]=num(n.st[k],0);
    const ok=(a,S)=>[...new Set(a)].filter(i=>Object.hasOwn(S,i));n.p=ok(n.p,POWERS);n.f=ok(n.f,FLAWS);n.h=ok(n.h,HOMES);for(const i of newSave().p)if(!n.p.includes(i))n.p.push(i);if(!n.h.length)n.h=['fallow'];
    for(const k of['beat','marks','tree','rec','loss'])for(const i in n[k])if(k==='tree'?!Object.hasOwn(TREE,i):!FOES[i])delete n[k][i];
    const fix=b=>{if(!b||!Array.isArray(b.p)||!Array.isArray(b.f))return null;const q={p:ok(b.p,POWERS).filter(i=>n.p.includes(i)),f:ok(b.f,FLAWS).filter(i=>n.f.includes(i)),h:n.h.includes(b.h)?b.h:'fallow'};return legal(q,budgetOf(n))?q:null};
    n.b=fix(n.b)||{p:[],f:[],h:'fallow'};n.slots=[0,1,2].map(i=>fix(n.slots[i]));n.goals=n.goals.filter(i=>GOALS[i]);n.found=n.found.filter(i=>BUILDS[i]);if(!(n.hat>=-1&&n.hat<30))n.hat=-1;n.dyes=[...new Set(n.dyes)].filter(i=>DYES[i]);if(!n.dyes.includes(n.wear))n.wear=-1;n.tim=n.tim.filter(i=>Number.isFinite(i)).slice(-40);n.dry=num(n.dry,0);n.storm=num(n.storm,0);n.xb=num(n.xb,0);n.xs=num(n.xs,0);
    for(const i in n.rec){const e=n.rec[i];n.rec[i]={w:num(e&&e.w,0),l:num(e&&e.l,0),t:num(e&&e.t,0)}}for(const i in n.notes)if(!FOES[i])delete n.notes[i];else n.notes[i]=Math.max(0,Math.min(3,num(n.notes[i],0)|0));for(const k of['marks','loss','seen'])for(const i in n[k])n[k][i]=num(n[k][i],0);
    const oe=r.owe;n.owe=oe&&typeof oe==='object'?{after:['firstpick','flawintro','ending'].includes(oe.after)?oe.after:'hub',foe:FOES[oe.foe]?oe.foe:0,rev:(Array.isArray(oe.rev)?oe.rev:[]).filter(e=>e&&typeof e.h==='string'&&typeof e.p==='string'&&typeof e.k==='string'&&(e.i==null||FOES[e.i])),next:Number.isInteger(oe.next)&&FOES[oe.next]?oe.next:undefined}:null;if(n.owe&&n.owe.next==null&&n.beat[n.owe.foe]&&nextFoe(n)>=0)n.owe.next=nextFoe(n);
    /* A save from before debts were kept: Pip is beaten but no power was ever picked. */
    if(!n.owe&&n.beat[0]&&!n.beat[1]&&!n.b.p.length&&n.st.wins<2)n.owe={after:'firstpick',foe:0,rev:[]};
    const u=r.run;n.run=u&&Number.isFinite(u.n)&&Number.isFinite(u.hp)&&u.next&&['scale','dm','speed'].every(k=>Number.isFinite(u.next[k]))&&FOES[u.next.foe]&&SKIES[u.next.sky]&&Array.isArray(u.ex)?{n:u.n,hp:u.hp,ex:ok(u.ex,POWERS),g:Object.fromEntries(Object.keys(GIFTS).filter(k=>u.g&&u.g[k]>0&&Number.isFinite(u.g[k])).map(k=>[k,u.g[k]])),next:u.next,pick:Array.isArray(u.pick)?u.pick.filter(i=>POWERS[i]||GIFTS[i]):null}:null;return n}catch{return newSave()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}}
v=load();
/* SOUND */
let ac=null,out=null,mus=null,nz=null;const AU=window.AudioContext||window.webkitAudioContext;
function audio(){if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}if(!AU)return;try{ac=new AU({latencyHint:'interactive'});const c=ac.createDynamicsCompressor();c.connect(ac.destination);out=ac.createGain();out.gain.value=v.opt.mute?0:.5;out.connect(c);mus=ac.createGain();mus.gain.value=v.opt.music?.32:0;mus.connect(out);nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const r=ac.resume();r&&r.catch&&r.catch(()=>{})}catch{ac=null}}
function tone(f,d,ty='sine',g=.2,o={}){if(!ac||v.opt.mute&&!o.m)return;try{const t=(o.at||ac.currentTime)+(o.d||0),a=ac.createOscillator(),q=ac.createGain();a.type=ty;a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+d);q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(g,t+(o.a||.004));q.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(q);q.connect(o.m?mus:out);a.start(t);a.stop(t+d+.02)}catch{}}
function noise(d,f,g=.2,o={}){if(!ac||v.opt.mute&&!o.m)return;try{const t=(o.at||ac.currentTime)+(o.d||0),a=ac.createBufferSource(),b=ac.createBiquadFilter(),q=ac.createGain();a.buffer=nz;b.type=o.ty||'bandpass';b.Q.value=o.q||1;b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(b);b.connect(q);q.connect(o.m?mus:out);a.start(t,Math.random()*.5);a.stop(t+d+.02)}catch{}}
const PEN=[0,2,4,7,9],note=(n,b=523.25)=>b*Math.pow(2,(PEN[(n%5+5)%5]+12*Math.floor(n/5))/12);
const bellS=(f,g=.25,d=1.2,o={})=>{tone(f,d,'sine',g,o);tone(f*2.76,d*.5,'sine',g*.45,o);tone(f*5.4,d*.22,'sine',g*.3,o);tone(f*.5,d*.7,'triangle',g*.3,o)};
const SND={swing:c=>noise(.1,900+c*350,.13,{to:2400+c*400,q:1.2}),hit:c=>{tone(150+c*25,.07,'square',.07,{to:70});noise(.05,1500,.12);tone(note(c+2,261),.07,'triangle',.08)},fin:()=>{tone(130,.14,'square',.14,{to:50});noise(.09,1000,.22,{to:400})},clink:()=>{tone(1700,.06,'triangle',.1);noise(.03,4000,.1)},
  perfect:n=>{bellS(note(Math.min(n+2,14)),.32,1.6);noise(.05,5000,.22);tone(90,.2,'sine',.35,{to:45})},good:()=>{tone(620,.1,'triangle',.18,{to:480});noise(.05,2600,.2)},counter:()=>{tone(70,.45,'sine',.55,{to:32});noise(.3,700,.5,{to:200});bellS(784,.25,.9);tone(392,.3,'sawtooth',.1,{to:784})},hurt:()=>{tone(210,.24,'sawtooth',.17,{to:70});noise(.16,500,.4,{to:180})},
  dodge:()=>noise(.2,500,.2,{to:1800,q:1.5}),dodged:()=>tone(880,.1,'sine',.12,{to:1320}),topple:()=>{[0,2,4,7,9].forEach((n,i)=>bellS(note(n),.2,.7,{d:i*.05}));tone(60,.6,'sine',.5,{to:30});noise(.5,300,.4)},wind:k=>{if(k==='x')tone(120,.28,'sawtooth',.09,{to:190});else if(k==='s')tone(520,.22,'triangle',.11,{to:350});else if(k==='f')tone(400,.18,'sine',.08,{to:300});else if(k==='t')tone(760,.1,'triangle',.09,{to:980});else tone(k==='d'?330:440,.1,'triangle',.1)},
  whiff:()=>noise(.12,500,.12,{to:220}),full:()=>{tone(523,.12,'triangle',.16);tone(784,.25,'triangle',.18,{d:.09})},won:()=>[0,2,4,5,7,10].forEach((n,i)=>bellS(note(n,392),.24,1.3,{d:i*.09})),lost:()=>[7,5,4,2].forEach((n,i)=>tone(note(n,196),.4,'triangle',.18,{d:i*.17})),ui:()=>tone(660,.05,'triangle',.1),on:()=>{tone(520,.07,'triangle',.14);tone(780,.1,'triangle',.14,{d:.05})},off:()=>tone(390,.09,'triangle',.12,{to:280}),no:()=>tone(180,.12,'square',.08,{to:140}),
  tick:n=>tone(note(n%15,392),.05,'triangle',.08),reward:n=>bellS(note(4+n),.2,.6),rank:()=>[0,4,7,9,10].forEach((n,i)=>{bellS(note(n,523),.22,1.1,{d:i*.1});tone(note(n,261),.3,'sawtooth',.05,{d:i*.1})}),big:()=>{[0,2,4,5,7,9,10,12].forEach((n,i)=>bellS(note(n,392),.22,1.6,{d:i*.11}));tone(65,1.6,'sine',.4,{to:40})},thunder:()=>{noise(1.1,260,.7,{to:60,ty:'lowpass'});tone(55,.8,'sine',.5,{to:28})},spark:()=>{noise(.14,5200,.3,{q:3});tone(1400,.12,'square',.09,{to:300})},hail:n=>{tone(note(n+4),.09,'triangle',.18);noise(.04,3000,.2)},heal:()=>[4,7,9].forEach((n,i)=>tone(note(n),.3,'sine',.12,{d:i*.07}))};
const snd=(n,a)=>{try{SND[n]&&SND[n](a|0||a)}catch{}};
let mT=0,mI=0;const ROOT=[196,220,185,165,147,208,220],TEMPO=[.3,.25,.27,.36,.23,.29,.31],MEL=[[0,-1,2,-1,4,-1,2,1,0,-1,-3,-1,-1,-1,2,-1],[0,2,4,2,5,-1,4,2,0,2,4,7,5,4,2,-1],[4,-1,3,2,-1,0,-1,2,4,-1,5,4,-1,2,0,-1],[0,-1,-1,4,-1,-1,7,-1,-1,5,-1,-1,4,-1,2,-1],[0,0,-1,0,3,-1,2,-1,0,0,-1,0,5,4,2,-1],[7,-1,5,4,-1,2,4,-1,5,-1,4,2,-1,0,2,-1]];
function music(){if(!ac||!v.opt.music||v.opt.mute||ac.state!=='running')return;const a=area(),n=a%6,t=ac.currentTime;if(mT<t-.5)mT=t+.05;while(mT<t+.15){const st=TEMPO[a],i=mI++%64,f=s&&live,bar=i>>4,m=MEL[n][(i+(bar===3?4:0))%16];
  if(m!==-1&&(bar<3||i%2===0)){tone(note(m+(bar===2?1:0),ROOT[a]*2),.5,'triangle',.16,{m:1,at:mT});tone(note(m,ROOT[a]*4),.25,'sine',.04,{m:1,at:mT})}if(i%8===0)tone(note([0,-2,1,-1][bar],ROOT[a]/2),st*7,'triangle',.24,{m:1,at:mT,a:.03});if(f){if(i%4===0)tone(95,.14,'sine',.4,{m:1,at:mT,to:42});if(i%4===2)noise(.05,3600,.09,{m:1,at:mT});if(i%16===14)noise(.08,1400,.12,{m:1,at:mT})}mT+=st*(f?.82:1)}}
/* Words follow what the player last used: a finger, or a mouse and keys. */
let keys=false;try{keys=matchMedia('(hover:hover) and (pointer:fine)').matches}catch{}
const byHand=(touch,key)=>keys?key:touch;
function using(k){if(k!==keys){keys=k;$('art').classList.toggle('kb',k)}}
/* STATE OF PLAY */
const cv=$('c'),X0=cv.getContext('2d'),stage=$('stage'),ui=$('ui');x=X0;
let s=null,live=false,screen='hub',foe=0,mode='normal',sc=1,vw=400,vh=860,gy=480,gyT=480,shake=0,zoom=0,dark=0,flash=0,flashC='#fff',cheer=0,last=0,acc=0,paused=false,seen='',rain=0,endT=0,tut=0,tutWait='',storm=false,res=null,hatFly=null,perfN=0,countId=0;
const A={p:pose(),f:pose({mood:'smirk'})},V={p:{},f:{}};
const parts=[];for(let i=0;i<240;i++)parts.push({t:0});let pi=0;const texts=[],rings=[];
function part(X,Y,vx,vy,t,r,c,k='d',g=500){const p=parts[pi=(pi+1)%parts.length];p.x=X;p.y=Y;p.vx=vx;p.vy=vy;p.t=p.T=t;p.r=r;p.c=c;p.k=k;p.g=g;p.a=Math.random()*6;p.w=(Math.random()-.5)*12}
function burst(X,Y,n,cs,sp,k,g,t=.6){if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*TAU,q=sp*(.3+Math.random()*.9);part(X,Y,Math.cos(a)*q,Math.sin(a)*q-sp*.25,t*(.6+Math.random()*.7),2+Math.random()*4,cs[i%cs.length],k,g)}}
function text(t,X,Y,c,z,o={}){if(texts.length>16)texts.shift();texts.push(Object.assign({s:t,x:X,y:Y,c,z,t:0,T:.9,vx:0},o))}
const ring=(X,Y,c,r,t=.45,w=9)=>rings.push({x:X,y:Y,c,r,t:0,T:t,w});
const area=()=>screen==='end'||(FOES[foe].a===0&&v.beat[29])?6:FOES[foe].a;
const myLook=()=>{const k=YOU.slice();if(v.hat>=0&&LOOK[v.hat]){k[3]=LOOK[v.hat][3];k[4]=LOOK[v.hat][4];k[5]=LOOK[v.hat][5]}if(DYES[v.wear]){k[0]=DYES[v.wear][1];k[1]=DYES[v.wear][2]}return k};
const foeLook=()=>FOES[foe].tr==='copy'?(()=>{const k=myLook();k[0]='#4a4560';k[1]='#b9b3d6';return k})():LOOK[foe];
const SP=1.24,SF=()=>FOES[foe].boss?1.44:1.22,PX=102,FX=300,CX=()=>186,CY=()=>gy-92;
/* FIGHT */
const optsFor=()=>storm?{sky:v.run.next.sky,scale:v.run.next.scale,dm:v.run.next.dm,speed:v.run.next.speed,hp:v.run.hp||0}:mode==='hard'?Object.assign({},HARD):mode==='practice'?{safe:1}:tut===1?{dm:.5}:readOpt(v,foe);
const myStats=()=>stats(v.b,v.tree,Object.assign({gentle:!storm&&(mode==='gentle'||mode==='practice')},storm?{extra:v.run.ex,gifts:v.run.g}:{}));
function start(){audio();save();back=null;$('tip').hidden=false;screen='fight';live=true;paused=false;ui.innerHTML='';const P=myStats();s=duel(foe,P,optsFor());if(s.p.hp>P.hp)s.p.hp=P.hp;
  A.p=pose({ox:-60});A.f=pose({ox:-70,mood:'smirk'});V.p={};V.f={};V.lagp=V.lagf=1;hatFly=null;endT=0;gyT=vh*.62;rings.length=texts.length=0;res=null;perfN=0;held=null;tutWait='';
  if(tut===1)s.f.t=.9;else say(FOES[foe].l,1);
  if(!tut)text(storm?'Round '+(v.run.n+1):'Duel!',200,gy-300,'#fff',44,{T:1,pop:1});snd('on');buildChips();hud(1);tip('')}
let bubble=null;const say=(t,w)=>bubble={s:t,t:2.4+t.length*.02,w};
function tip(t){const e=$('tip');if(e.textContent!==t)e.textContent=t}
const HINT={c:()=>'Press when the ring closes',d:()=>'It stalls. Wait for the close',t:()=>'Press to knock it back',x:()=>byHand('Violet: swipe to dodge','Violet: drag or left arrow to dodge'),s:()=>byHand('Blue: swipe up to jump','Blue: drag up or up arrow to jump'),f:()=>'Grey is a fake. Wait'};
function onEvent(e){const f=s.f,p=s.p,cx=CX(),cy=CY(),fx=FX,fy=gy-80;switch(e.n){
  case'wind':snd('wind',e.k);V.f.wk=e.k;if(e.k==='f')A.f.mood='smirk';if(mode!=='x'){const n=v.seen[e.k]||0;if(n<4&&!tut){tip(HINT[e.k]());v.seen[e.k]=n+1;V.tipT=1.8}}break;
  case'swing':snd('swing',e.c);V.p.sw={t:0,c:s.p.n===-1?9:e.c};break;
  case'hit':{const c=Math.min(6,p.cb||3);snd(e.fin||e.big?'fin':'hit',c);V.f.hit=1;burst(fx-26,fy-12-Math.random()*24,e.fin?6:3,['#fff','#ffe9a8'],e.fin?190:130,'s',300,.28);A.f.sq=e.fin?.14:.08;A.f.lean=.12;break}
  case'clink':snd('clink');burst(fx-36,fy,4,['#dfe8ee'],150,'s',200,.25);V.f.clink=.2;break;
  case'dmg':{const big=e.big;text(e.v,fx-14+(Math.random()-.5)*46,fy-66-Math.random()*20,big?'#ffd45a':'#fff',big?cl(18+e.v*.5,22,40):15,{vx:20+Math.random()*30,out:1});break}
  case'guard':V.p.gd=.25;break;
  case'whiff':snd('whiff');text('Early',PX+40,gy-190,'#dfe8ee',18);break;
  case'fluster':{const n=v.seen.fl||0;snd('whiff');V.p.fl=.25;if(V.wordL!==f.id){V.wordL=f.id;text(n<3?'One press per ring':'Too many',PX+44,gy-196,'#ffb8a0',18,{T:.9})}text('-1',PX-14,gy-158,'#ffc9b8',15,{T:.6});if(n<4&&V.tipL!==f.id){V.tipL=f.id;v.seen.fl=n+1;tip('Wait, then press once');V.tipT=1.6}break}
  case'drop':text('Dropped it!',PX+20,gy-205,'#ffb8a0',20);break;
  case'perfect':{perfN=e.c;for(const q of texts)if(q.up===0)q.t=q.T;snd('perfect',e.c);V.p.par=.3;const g=e.last?1:.55;ring(cx,cy,'#ffe28a',e.last?170:90,e.last?.5:.3,e.last?14:8);if(e.last)ring(cx,cy,'#fff',110,.35,6);burst(cx,cy,(24+Math.min(18,e.c*3))*g,['#ffd45a','#fff','#ffb347'],380*g+60,'s',260,.6);burst(cx,cy,9*g,['#8fd3e8','#ffd45a'],170,'n',-60,1.1);
    text((e.off<.025?'Dead on':'Perfect')+(e.c>1?' x'+e.c:''),cx-10,cy-88,'#ffd45a',e.last?36:26,{pop:1,T:1});if(e.last){shake=Math.max(shake,.22);zoom=1;cheer=1.2;flash=.32;flashC='#fff3c9'}A.p.sq=-.1;if(e.c===5||e.c===10||e.c%10===0){text(e.c+' in a row!',200,gy-265,'#fff',30,{pop:1,T:1.4});cheer=2;snd('reward',e.c/2)}break}
  case'good':snd('good');V.p.par=.14;burst(cx,cy,4,['#cfe2ec','#fff'],140,'s',300,.3);text('Blocked',cx-14,cy-64,'#dfeaf0',17,{T:.6});break;
  case'open':V.f.open=1;if(e.why==='slip'){zoom=1;text('Slipstream',PX+40,gy-220,'#9fe6ff',30,{pop:1});snd('dodged')}tip('Strike now!');V.tipT=1.1;break;
  case'counter':snd('counter');shake=Math.max(shake,.24);burst(fx-20,fy-10,18,['#ffd45a','#fff','#ff8a5c'],460,'s',300,.7);ring(fx-20,fy-10,'#fff',120,.36,9);text('Counter!',fx-46,fy-116,'#fff',26,{pop:1});A.f.sq=.35;V.f.kb=46;break;
  case'topple':snd('topple');shake=Math.max(shake,.5);zoom=1;text('Toppled!',fx-66,fy-190,'#ffd45a',42,{pop:1,T:1.5});burst(fx,fy-40,30,['#ffd45a','#fff'],330,'n',200,1);ring(fx,fy,'#ffd45a',210,.55,14);cheer=2.4;tip('Strike, strike, strike!');V.tipT=2;break;
  case'hurt':snd('hurt');text('-'+e.v,PX-6,gy-168,'#ff9a80',30,{pop:1});burst(PX+16,gy-84,16,['#ff9a80','#fff','#ffd9c4'],250,'d',500,.5);shake=Math.max(shake,.2);flash=.12;flashC='#d94f38';A.p.sq=.22;V.p.kb=34;perfN=0;break;
  case'chip':text('-'+e.v,PX-8,gy-160,'#ffc9b8',18);break;
  case'dodge':snd('dodge');V.p.dg={t:0,d:e.dir};burst(PX,gy-3,7,[SC[area()].gr[0],'#fff8'],110,'d',-30,.45);break;
  case'dodged':text(e.near?'So close!':'Dodged',PX-6,gy-196,e.near?'#9fe6ff':'#e6f3f7',e.near?26:18,{pop:e.near});if(e.near){snd('dodged');cheer=Math.max(cheer,.8);ring(PX,gy-80,'#9fe6ff',90,.35,5)}break;
  case'feint':text('Fake!',fx-40,fy-110,'#e3dff0',22);break;
  case'stuck':snd('no');text('Boots stuck',PX,gy-190,'#ffd0b8',19);break;
  case'empty':text(p.rod>0?'No rod!':'Breathe...',PX,gy-190,'#ffd0b8',17,{T:.5});break;
  case'breath':part(PX+34,gy-120,40,-20,.8,8,'#ffffffaa','d',-20);break;
  case'echo':snd('hit',5);ring(fx-20,fy,'#b9e4ff',90,.3,6);break;
  case'spark':case'zap':snd('spark');V.bolt=.22;shake=Math.max(shake,.2);burst(e.n==='zap'?fx:fx-20,fy-30,18,['#fff','#ffe36b','#9fe6ff'],330,'s',200,.4);if(e.n==='zap')text('Zap!',fx-20,fy-130,'#ffe36b',28,{pop:1});break;
  case'brolly':snd('clink');snd('good');V.p.umb=.6;ring(PX+20,gy-90,'#ffd45a',110,.4,8);text('Brolly!',PX+10,gy-200,'#ffd45a',28,{pop:1});break;
  case'umbup':text('Brolly ready',PX,gy-190,'#ffe9a8',18);break;
  case'mirror':snd('perfect',4);ring(PX+36,gy-90,'#b9f0ff',120,.35,10);burst(cx,cy,16,['#b9f0ff','#fff'],330,'s',200,.5);break;
  case'heal':text('+'+Math.max(1,Math.round(e.v)),PX-20,gy-176,'#9ff09a',22);if(e.v>5)snd('heal');for(let i=0;i<5;i++)part(PX+(Math.random()-.5)*50,gy-40-Math.random()*60,0,-60,.8,4,'#9ff09a','d',-60);break;
  case'sip':text('Sip...',fx,fy-120,'#e6ffd9',20);snd('heal');break;
  case'full':snd('full');break;
  case'hail':snd('hail',s.p.hailN);V.p.sw={t:.05,c:Math.random()*3|0};burst(fx-20+(Math.random()-.5)*50,fy-20+(Math.random()-.5)*70,6,['#dff6ff','#fff'],220,'s',300,.35);shake=Math.max(shake,.12);V.f.hit=1;break;
  case'art':{const a=e.a;if(a!=='swing')cheer=1;text(a==='swing'?'Full swing!':POWERS[a].n+'!',200,gy-262,'#ffd45a',a==='swing'?26:32,{pop:1,T:1.3});if(a==='clap'){snd('thunder');flash=.4;flashC='#fff6c8';V.bolt=.4;shake=.6;ring(fx-20,fy,'#ffe36b',260,.6,20)}else if(a==='exhale'){snd('heal');ring(PX,gy-80,'#9ff09a',160,.6,12)}else if(a==='swing'){snd('counter');shake=.2;V.p.sw={t:0,c:9};ring(fx-20,fy,'#fff',170,.4,14)}else{snd('rank');ring(PX,gy-80,'#b9f0ff',240,.7,14)}break}
  case'phase':snd('thunder');say(e.l,1);shake=.5;cheer=2.5;ring(fx,fy,'#fff',260,.7,18);burst(fx,fy-30,34,[LOOK[foe][0],LOOK[foe][1],'#fff'],380,'n',160,1.1);text(e.p===FOES[foe].ph.length?'Last stand!':'Second wind!',200,gy-262,'#fff',34,{pop:1,T:1.5});buildPips();break;
  case'second':snd('rank');text('Second wind!',PX+50,gy-215,'#9ff09a',34,{pop:1,T:1.4});ring(PX,gy-80,'#9ff09a',220,.6,16);cheer=2;break;
  case'won':finish();break;case'lost':finish();break}}
function finish(){const w=s.mode==='won';endT=w?1.9:1.6;tip('');bubble=null;if(w){snd('counter');snd('won');shake=.6;zoom=1.4;flash=.45;flashC='#fff';cheer=4;V.slowEnd=.7;hatFly={t:0,x:FX,y:gy-190,i:foe};burst(FX-10,gy-90,46,['#ffd45a','#fff','#ff8a5c',LOOK[foe][0]],480,'n',260,1.3);ring(FX-20,gy-80,'#ffd45a',300,.7,20);text('You win!',200,gy-270,'#ffd45a',52,{pop:1,T:1.8})}else{snd('lost');text(s.f.hp/s.f.max<.15?'So close!':'Down you sit',200,gy-262,'#fff',36,{pop:1,T:1.5})}
  say(w?FOES[foe].w:FOES[foe].k,1)}
/* Advance the rules to a moment in time. Called by the frame loop and just before each press, so a press is never a frame late. */
function advance(now){let dt=(now-last)/1000;last=now;if(!(dt>0))return 0;dt=Math.min(.05,dt);if(live&&s&&!paused){acc+=dt;while(acc>=1/120){acc-=1/120;if(tut===1&&teach())continue;step(s,1/120);while(s.ev.length)onEvent(s.ev.shift())}}return dt}
/* First duel: time waits for the first parry and the first counter. */
function teach(){const f=s.f,p=s.p;if(s.mode!=='fight')return false;const n=s.stats.perfect;
  if(f.st==='wind'&&n<2&&p.st!=='guard'&&f.w-f.e<.03){if(tutWait!=='p'){tutWait='p';tip(byHand('Tap anywhere now!','Space or click now!'))}return true}
  if(f.st==='wind'&&n<2){tip(n?'Again. Wait for the ring...':'Wait for the ring to close...');return false}
  if(f.st==='stag'&&f.cn&&s.stats.counter<1){tutWait='s';tip(byHand('Tap to strike back!','Space or click to strike back!'));if(s.slow<.1&&p.st==='idle'&&p.buf<=0)return true}
  else if(f.st==='stag')tip('Strike while they reel!');else if(f.st==='wind'||f.st==='grace')tip('Ring! One press as it closes');else if(n>=2)tip(byHand('Tap to strike','Space or click to strike'));else tip('');return false}
function doPress(){if(!live||paused||!s)return;audio();advance(performance.now());if(tut===1&&s.mode==='fight'){const f=s.f;if(s.stats.perfect<2&&f.st==='wind'&&f.w-f.e>.09)return;tutWait=''}press(s);while(s.ev.length)onEvent(s.ev.shift())}
function doSwipe(d){if(!live||paused||!s)return;audio();advance(performance.now());if(tut===1&&tutWait)return;swipe(s,d);while(s.ev.length)onEvent(s.ev.shift())}
function doArt(){if(!live||paused||!s)return;audio();advance(performance.now());if(!art(s))snd('no');while(s.ev.length)onEvent(s.ev.shift())}
let held=null;
cv.addEventListener('pointerdown',e=>{e.preventDefault();using(e.pointerType!=='touch');const ae=document.activeElement;if(ae&&ae!==document.body&&ae.blur)ae.blur();audio();if(held||(e.pointerType==='mouse'&&e.button))return;held={id:e.pointerId,x:e.clientX,y:e.clientY,u:0};try{cv.setPointerCapture(e.pointerId)}catch{}doPress()});
cv.addEventListener('pointermove',e=>{if(!held||held.u||e.pointerId!==held.id)return;const dx=e.clientX-held.x,dy=e.clientY-held.y;if(Math.hypot(dx,dy)>22){held.u=1;doSwipe(dy<0&&-dy>Math.abs(dx)*.8?'up':'back')}});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(held&&e.pointerId===held.id)held=null});
$('art').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();doArt()});
stage.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.code;using(true);if(e.repeat){if(screen==='fight')e.preventDefault();return}if(k==='KeyM'){toggleMute();return}if(screen!=='fight'){if(k==='Escape'){const b=ui.querySelector('.x');b&&b.click()}return}
  if(k==='Escape'||k==='KeyP'){e.preventDefault();paused?ACT.resume():pause();return}if(paused||e.target.closest&&e.target.closest('button')&&(k==='Space'||k==='Enter')&&e.target.id!=='art')return;
  if(k==='Space'||k==='KeyJ'||k==='Enter'){e.preventDefault();doPress()}else if(k==='ArrowUp'||k==='KeyW'){e.preventDefault();doSwipe('up')}else if(['ArrowLeft','ArrowRight','ArrowDown','KeyA','KeyD','KeyS'].includes(k)){e.preventDefault();doSwipe('back')}else if(k==='KeyK'||k==='KeyE'){e.preventDefault();doArt()}});
const letGo=()=>{held=null};addEventListener('blur',letGo);document.addEventListener('visibilitychange',()=>{letGo();if(document.hidden){if(live&&s&&s.mode==='fight'&&!paused&&tut!==1)pause();try{ac&&ac.suspend().catch(()=>{})}catch{}}else{last=performance.now();if(ac)ac.resume().catch(()=>{})}});
/* HUD */
const bar=(e,q)=>$(e).style.transform='scaleX('+cl(q,0,1)+')';let hc={};const set=(k,val,fn)=>{if(hc[k]!==val){hc[k]=val;fn(val)}};
function buildPips(){$('pp').innerHTML='';const F=FOES[foe];$('fn').textContent=F.n;$('fk').innerHTML=F.ph?F.ph.map((_,i)=>{const at=(i+1)/(F.ph.length+1);return`<u style="left:${at*100}%"></u>`}).join(''):''}
function buildChips(){const h=s.P.h;const ids=[...v.b.p,...(storm?v.run.ex:[])].filter(i=>!POWERS[i].art);$('chips').innerHTML=ids.map(i=>`<span data-i="${i}" title="${POWERS[i].n}">${ico(i)}</span>`).join('')+v.b.f.map(i=>`<span class="fl" title="${FLAWS[i].n}">${ico(i)}</span>`).join('');
  const a=s.P.art;$('artt').innerHTML=ico(a)+`<span>${a==='swing'?'Full swing':POWERS[a].n}</span><em>K</em>`;buildPips();hc={}}
function hud(force){const on=screen==='fight';set('on',on,q=>{$('bars').style.visibility=q?'':'hidden';$('fight').hidden=!q});if(!on||!s)return;const p=s.p,f=s.f;
  set('ph',Math.ceil(p.hp),q=>{$('ph').textContent=q;bar('pb',p.hp/p.max)});set('fh',Math.ceil(f.hp),q=>{$('fh').textContent=q;bar('fb',f.hp/f.max)});set('bb',Math.round(f.st==='down'?100*f.t/T.topple:f.bal),q=>bar('bb',q/100));
  V.lagp+=(p.hp/p.max-V.lagp)*(force?1:.06);V.lagf+=(f.hp/f.max-V.lagf)*(force?1:.06);bar('pl',V.lagp);bar('fl',V.lagf);
  set('g',Math.round(p.gauge),q=>{$('art').style.setProperty('--g',q+'%');$('art').className=(q>=100?'full':'')+(keys?' kb':'')});
  const c=$('chips').children,h=s.P.h;for(const e of c){const i=e.dataset.i;if(!i)continue;const st=i==='brolly'?(p.umb?'on':'off'):i==='wind'?(p.wind?'':'off'):i==='leaf'?(p.leaf>0?'on':''):i==='chase'?(p.hp<p.max*.4?'on':''):i==='hush'?(s.t-p.last>1.5?'on':''):i==='roll'?(p.streak?'on':''):'';set('c'+i,st,q=>e.className=q)}}
const setTitle=()=>{$('title').innerHTML='<span>'+(screen==='fight'?(storm?`Round ${v.run?v.run.n+1:1}<small>${SKIES[s.sky].n}: ${SKIES[s.sky].d}</small>`:`${AREAS[FOES[foe].a].n}<small>${{normal:'',gentle:'Gentle',practice:'Practice: you can’t lose',hard:'Hard sky'}[mode]}</small>`):`Duel for Rain<small>${area()===6?'Fallow Green, green again':AREAS[FOES[foe].a].w}</small>`)+'</span>';$('pause').innerHTML=ico(screen==='fight'?'pause':'gear');$('pause').style.color=$('mute').style.color='#fff';$('mute').innerHTML=ico(v.opt.mute?'mute':'snd')};
function toggleMute(){audio();v.opt.mute=v.opt.mute?0:1;if(out)out.gain.value=v.opt.mute?0:.5;save();setTitle();snd('ui')}
/* A mouse click must not leave a corner button holding the keyboard. */
$('mute').addEventListener('click',e=>{toggleMute();if(e.detail)$('mute').blur()});$('pause').addEventListener('click',e=>{if(e.detail)$('pause').blur();screen==='fight'?(paused?ACT.resume():pause()):openSheet('settings')});
function pause(){if(!live||!s||s.mode!=='fight'||paused)return;paused=true;$('tip').hidden=true;const b=document.createElement('div');b.className='card';b.id='pc';b.innerHTML=`<h2>Paused</h2><p>${byHand('Press as the ring closes to parry. Swipe to dodge, swipe up to jump.','Space or click as the ring closes to parry. Drag or left arrow dodges. Drag up or up arrow jumps. P resumes.')}</p><button class="go" data-a="resume">Keep going</button><div class="row nav"><button class="b2" data-a="again">Start again</button><button class="b2" data-a="leave">Leave duel</button></div>`;ui.innerHTML='';ui.append(b)}
/* SCREENS */
const esc=t=>t,mk=(m)=>`<span class="mk">${['a','b','c','d'].map((c,i)=>`<i class="${m>>i&1?c:''}"></i>`).join('')}</span>`;
const pimg=(i,z=56,h)=>`<img alt="" width="${z}" height="${z}" src="${portrait(i,56,h)}">`;
let back=null,shownAt=0;
/* Anything the player has earned but not yet seen is kept in the save and paid before the hub can open, whatever road leads there. */
function payOwed(){const o=v.owe;if(!o)return false;foe=o.foe;live=false;tut=0;if(o.rev.length){const r=o.rev[0];ui.innerHTML='';if(screen!=='result'&&screen!=='reveal')hub(1);screen='reveal';ui.innerHTML='';reveal(r,()=>{o.rev.shift();save();hub()});return true}
  if(o.after==='firstpick')firstPick();else if(o.after==='flawintro')flawIntro();else if(o.after==='ending')ending();else{v.owe=null;save();if(o.next!=null)foe=o.next;return false}return true}
function hub(raw){back=null;if(!raw){if(v.owe&&payOwed())return;if(storm&&v.run&&v.run.pick){gifts();return}}live=false;s=null;texts.length=0;$('tip').hidden=false;storm=storm&&!!v.run;screen='hub';paused=false;tip('');bubble=null;gyT=vh*.555;hatFly=null;zoom=0;if(storm)foe=v.run.next.foe;A.p=pose();A.f=pose({mood:'smirk'});V.p={};V.f={};
  const F=FOES[foe],w=v.st.wins,pts=pointsOf(v),left=budgetOf(v)-spent(v.b),b=v.beat[foe],g=openGoals(v)[0],G=g>=0?GOALS[g]:null,ml={normal:'Normal',gentle:'Gentle',practice:'Practice',hard:'Hard sky'}[mode];
  const rk=rankOf(v.rn),q=(v.rn-rankAt(rk))/(rankAt(rk+1)-rankAt(rk));
  ui.innerHTML=`<div class="card" id="hub"><div class="row"><div style="flex:1;min-width:0"><h2>${F.n}</h2><p style="font-size:14px;color:var(--ink2)">${storm?`Round ${v.run.n+1}. ${SKIES[v.run.next.sky].n}: ${SKIES[v.run.next.sky].d}`:F.j+teach1(foe)}</p></div>${storm?`<button class="b2 mode" data-a="stopstorm">Stop here</button>`:`<button class="b2 mode" data-a="mode">${ml}</button>`}</div>
  <button class="rh" data-a="cues"><span>How ${F0(foe)} attacks</span><span class="why">What are these?</span><canvas id="rhc"></canvas></button>
  <button class="go" data-a="fight">${b&&!storm?'Duel again':v.loss[foe]?'Try again':'Duel'}</button>
  <div class="row nav">${[['build','Build',w>0,left>0?left:0],['skills','Skills',w>1,pts],['tour','Tour',w>0,0],['book','Book',w>0,0]].filter(a=>a[2]).map(a=>`<button class="b2" data-a="open" data-s="${a[0]}">${a[1]}${a[3]?`<i class="dot" style="font-style:normal">${a[3]}</i>`:''}</button>`).join('')}</div>
  <div class="goal" style="margin-top:10px"><b>${rankName(rk)}</b><span class="pg"><i style="transform:scaleX(${cl(q,0,1)})"></i></span>${G?`<span>${G[2]}: ${Math.min(statOf(v,G[0]),G[1])}/${G[1]}</span>`:''}</div></div>`;setTitle();hud();rhythm()}
/* The rival's attack patterns as beats, shown before the duel. */
function rhythm(){const c=$('rhc');if(!c)return;const F=FOES[foe],w=c.clientWidth||340;c.width=w*2;c.height=52;const o=x;x=c.getContext('2d');x.scale(2,2);const ps=F.pa.map(parse),tot=ps.reduce((a,p)=>a+p.reduce((q,h)=>q+h.w,0)+.7,0),k=(w-10)/tot;let X=4;for(const p of ps){let u=X;for(const h of p){L('#c9b487',3,u,13,u+h.w*k-2,13);u+=h.w*k;glyph(h.k,u,13,8.5)}X=u+.7*k}x=o}
const KC={c:'#e0a11c',d:'#e0a11c',t:'#e0701c',x:'#8a4fd0',s:'#1590a0',f:'#8d949b'};
function glyph(k,X,Y,r){const c=KC[k];if(k==='x')P(c,X,Y-r*1.2,X+r*1.2,Y,X,Y+r*1.2,X-r*1.2,Y);else if(k==='s')P(c,X,Y-r*1.1,X+r*1.2,Y+r*.8,X-r*1.2,Y+r*.8);else if(k==='f'){El('#fbf3e0',X,Y,r);x.setLineDash([3,3]);C(c,2.5,X,Y,r*.85);x.setLineDash([])}else{El(c,X,Y,r);if(k==='d'){El('#fbf3e0',X,Y,r*.6);El(c,X,Y,r*.28)}if(k==='t')L('#fff',2,X-r*.4,Y,X+r*.4,Y)}}
const SKYTIP=[['normal','Normal','The tour as it is meant to be.'],['gentle','Gentle','Slower rivals, softer hits and longer parry windows. Everything still counts.'],['practice','Practice','Gentle, and you can’t lose. No renown or marks.'],['hard','Hard sky','Faster, stronger rival. A violet mark and 60% more renown. ']];
let tab='rivals',saveTo=false;
function openSheet(n){if(['result','pick','end','mode'].includes(screen)){back={screen,nodes:[...ui.childNodes]};if(screen==='mode')back=null}$('toast').innerHTML='';screen=n;snd('ui');const f=SHEET[n];if(!f){hub();return}ui.innerHTML=f();setTitle();ui.querySelectorAll('.body').forEach(e=>e.scrollTop=0);glyphs();rhythm()}
function redraw(n){const b=ui.querySelector('.body'),y=b?b.scrollTop:0;ui.innerHTML=SHEET[n]();const c=ui.querySelector('.body');if(c)c.scrollTop=y;glyphs();const sh=ui.querySelector('.sheet');if(sh)sh.style.animation='none'}
const head=(t,sub='')=>`<header><div class="row"><h2>${t}</h2><button class="x" data-a="hub" aria-label="Close">${ico('x')}</button></div>${sub}</header>`;
const from=(id,k)=>{const i=LESSON.findIndex(l=>(l[k]||[]).includes(id));return i<0?'':FOES[i].n};
const SHEET={
build(){const B=v.b,bud=budgetOf(v),sp=spent(B),fp=flawPts(B),left=bud-sp,tot=bud+fp,used=sp+fp;const pc=(i,fl)=>{const D=fl?FLAWS[i]:POWERS[i],kn=(fl?v.f:v.p).includes(i),on=(fl?B.f:B.p).includes(i);if(!kn)return`<div class="pc lk"><span>${ico('lock')}</span><span>Learn from ${from(i,fl?'f':'p')||'a rival'}</span></div>`;const c=fl?D.c:costOf(i,B.h);const no=!on&&(fl?B.f.length>=T.flawMax:c>left+(D.art?B.p.filter(q=>POWERS[q].art).reduce((a,q)=>a+costOf(q,B.h),0):0));return`<button class="pc ${fl?'fl':''} ${on?'on':''} ${no?'no':''}" data-a="tog" data-i="${i}" data-f="${fl?1:0}" aria-pressed="${on}"><div class="h">${ico(i)}<b>${D.n}</b></div><i class="c ${!fl&&c<D.c?'lo':''}" style="font-style:normal">${fl?'+':c<D.c?`<s>${D.c}</s> `:''}${c}</i><span>${D.d}</span></button>`};
  const kp=Object.keys(POWERS),kf=Object.keys(FLAWS),sort=(a,k)=>[...a.filter(i=>k.includes(i)),...a.filter(i=>!k.includes(i))];const named=BUILDS.findIndex(q=>isMatch(q,B));
  return`<div class="sheet">${head('Build',`<div class="row" style="margin-top:2px"><b><span class="big">${left}</span> ${left===1?'point':'points'} left of ${tot}</b><span style="font-size:14px">${named>=0&&v.found.includes(named)?BUILDS[named].n:''}</span></div><div class="meter">${Array.from({length:tot},(_,i)=>`<i class="${i<used?'u':i>=bud?'x2':''}"></i>`).join('')}</div>`)}
  <div class="body"><div class="sec"><span>Trained in</span><small>Makes some powers 2 cheaper</small></div><div class="hs">${v.h.map(h=>`<button class="b2 ${B.h===h?'on':''}" data-a="home" data-h="${h}">${HOMES[h].n}</button>`).join('')}</div><p style="margin:7px 0 0;font-size:14px;color:var(--ink2)">Cheaper here: ${HOMES[B.h].less.map(i=>POWERS[i].n).join(', ')}.</p>
  <div class="sec"><span>Powers</span><small>Cost points. One art at most.</small></div><div class="g2">${sort(kp,v.p).map(i=>pc(i)).join('')}</div>
  <div class="sec"><span>Flaws</span><small>Give points and extra renown. Up to ${T.flawMax}.</small></div><div class="g2">${v.f.length?sort(kf,v.f).map(i=>pc(i,1)).join(''):'<div class="pc lk w"><span>Bram Stook knows a few.</span></div>'}</div></div>
  <footer><button class="b2" data-a="shuf">Surprise me</button>${[0,1,2].map(i=>`<button class="b2" data-a="slot" data-n="${i}" style="${saveTo?'outline:3px solid var(--gold)':''}">${v.slots[i]?'Set '+(i+1):'+ Set '+(i+1)}</button>`).join('')}<button class="b2" data-a="saveto">${saveTo?'Which set?':'Save'}</button></footer></div>`},
skills(){const p=pointsOf(v),names=[['Rod','Hit harder and faster'],['Bell','Get more from parries'],['Boots','Stay standing']];return`<div class="sheet">${head('Skills',`<b><span class="big">${p}</span> ${p===1?'point':'points'} to spend</b>`)}<div class="body">${names.map((n,b)=>`<div class="sec"><span>${n[0]}</span><small>${n[1]}</small></div><div class="g2">${Object.keys(TREE).filter(i=>TREE[i].b===b).map((i,j)=>{const N=TREE[i],on=v.tree[i],op=treeOpen(v,i);return`<button class="pc ${j===0||j===5?'w':''} ${on?'on':''} ${!on&&(!op||N.c>p)?'no':''}" data-a="node" data-i="${i}"><b>${N.n}</b><i class="c" style="font-style:normal">${on?'✓':N.c}</i><span>${N.d}${!on&&!op?` Needs ${TREE[N.q].n}${N.q2?' or '+TREE[N.q2].n:''}.`:''}</span></button>`}).join('')}</div>`).join('')}<p style="font-size:14px;margin:14px 0 0;color:var(--ink2)">Points come from ranks, some rivals and every 10 marks.</p></div><footer><button class="b2" data-a="refund">Take all points back</button></footer></div>`},
tour(){const nx=nextFoe(v),lim=nx<0?30:nx+1;return`<div class="sheet">${head('Tour',`<p style="margin:2px 0 0;font-size:14px">${mkey()}</p>`)}<div class="body">${v.beat[29]?`<div class="rw" style="margin:0 0 14px"><div class="ic gd">${ico('mirror')}</div><div><b>The Long Storm</b><span>${v.run?`Round ${v.run.n+1} is waiting.`:'Endless rivals and skies. A free gift after each win.'} Best: ${v.storm}</span></div><button class="b2" data-a="storm">${v.run?'Resume':'Enter'}</button></div>`:''}${AREAS.map((a,k)=>`<div class="sec"><span>${a.n}</span><small>${a.w}</small></div><div class="t5">${FOES.slice(k*5,k*5+5).map(f=>f.i<lim?`<button class="tl ${f.boss?'boss':''} ${foe===f.i?'on':''}" data-a="pick" data-i="${f.i}">${pimg(f.i)}${f.n.split(' ').slice(f.boss||/^(The|Usher|Clerk)/.test(f.n)?-1:0)[0]}${mk(v.marks[f.i]||0)}</button>`:`<div class="tl lk"><div style="height:56px;display:grid;place-items:center;font:800 26px var(--head)">?</div>${f.boss?'Leader':'Unmet'}</div>`).join('')}</div>`).join('')}</div></div>`},
book(){const T4=[['rivals','Rivals'],['hats','Hats'],['builds','Builds'],['goals','Goals']];let h='';
  if(tab==='rivals')h=FOES.map(f=>{const r=v.rec[f.i],kn=r||v.beat[f.i];return kn?`<div class="rw" style="animation:none">${pimg(f.i,52)}<div><b>${f.n}</b><span>${f.j}. ${r?`Won ${r.w}, lost ${r.l}${r.t?`, best ${r.t.toFixed(1)}s`:''}`:''}</span><span>“${v.beat[f.i]?f.w:f.l}”</span>${v.notes[f.i]?`<span><b style="display:inline">Insights ${v.notes[f.i]} of 3.</b> ${insights(f.i)}</span>`:''}</div>${mk(v.marks[f.i]||0)}</div>`:''}).join('')+`<p style="margin-top:10px">${30-FOES.filter(f=>v.rec[f.i]).length} rivals still to meet.</p>`;
  if(tab==='hats')h=`<p style="margin:0 0 10px">${Object.keys(v.beat).length} of 30 hats. Tap one to wear it.</p><div class="t5"><button class="tl ${v.hat<0?'on':''}" data-a="hat" data-i="-1">${pimg(28,56,1)}Your own</button>${FOES.map(f=>v.beat[f.i]?`<button class="tl ${v.hat===f.i?'on':''}" data-a="hat" data-i="${f.i}">${pimg(f.i,56,1)}${HATN[f.i]}</button>`:`<div class="tl lk"><div style="height:56px;display:grid;place-items:center;font:800 26px var(--head)">?</div></div>`).join('')}</div><div class="sec"><span>Dyes</span><small>One duel in ${DYEODDS} turns one up, always by the fourth</small></div><div class="t5"><button class="tl ${v.wear<0?'on':''}" style="min-height:66px" data-a="dye" data-i="-1"><span class="sw" style="background:linear-gradient(90deg,${YOU[0]} 62%,${YOU[1]} 62%)"></span>Red</button>${DYES.map((d,i)=>v.dyes.includes(i)?`<button class="tl ${v.wear===i?'on':''}" style="min-height:66px" data-a="dye" data-i="${i}"><span class="sw" style="background:linear-gradient(90deg,${d[1]} 62%,${d[2]} 62%)"></span>${d[0]}</button>`:`<div class="tl lk" style="min-height:66px"><span class="sw"></span>?</div>`).join('')}</div>`;
  if(tab==='builds')h=`<p style="margin:0">Win a duel with the right mix to name it. ${v.found.length} of ${BUILDS.length} found.</p>`+BUILDS.map((b,i)=>{const f=v.found.includes(i),nm=[...b.p.map(q=>[q,POWERS[q].n,v.p.includes(q)]),...b.f.map(q=>[q,FLAWS[q].n,v.f.includes(q)])],can=nm.every(q=>q[2]);return`<div class="rw" style="animation:none${f?'':';opacity:.85'}"><div class="ic ${f?'gd':''}">${ico(f?b.p[0]:'lock')}</div><div><b>${f?b.n:'Unnamed'}</b><span>${f?nm.map(q=>q[1]).join(' + '):can?`${nm[0][1]} + something`:'You haven’t learned all of it yet.'}</span></div>${f?`<button class="b2" data-a="useb" data-n="${i}">Use</button>`:''}</div>`}).join('');
  if(tab==='goals'){const S=v.st;h=openGoals(v).map(i=>{const g=GOALS[i],n=Math.min(g[1],statOf(v,g[0]));return`<div class="rw" style="animation:none"><div class="ic">${ico('goal')}</div><div><b>${g[2]}</b><span class="goal"><span class="pg" style="background:#fff"><i style="transform:scaleX(${n/g[1]})"></i></span>${n}/${g[1]}</span></div><b style="flex:none">+${g[3]}</b></div>`}).join('')+`<p style="margin-top:12px"><b>${v.goals.length} of ${GOALS.length} goals done</b></p><div class="sec"><span>Your parry timing</span><small>One point for each duel</small></div>${timing()}<div class="sec"><span>So far</span></div><p style="line-height:1.7">Duels won: ${S.wins} of ${S.duels}<br>Perfect parries: ${S.perfect}<br>Best run of perfects: ${S.streak}<br>Counters: ${S.counter}<br>Rivals toppled: ${S.topple}<br>Attacks dodged: ${S.dodge}<br>Longest Long Storm: ${v.storm} rounds</p>`}
  return`<div class="sheet">${head('Book',`<div class="tabs">${T4.map(t=>`<button class="b2 ${tab===t[0]?'on':''}" data-a="tab" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`)}<div class="body">${h}</div></div>`},
settings(){return`<div class="sheet">${head('Settings')}<div class="body"><div class="hs"><button class="b2" data-a="music">Music: ${v.opt.music?'on':'off'}</button><button class="b2" data-a="mute">Sound: ${v.opt.mute?'off':'on'}</button></div>
  <div class="sec"><span>How to duel</span></div>${cueRows()}
  <p style="margin-top:12px;font-size:14px">On a keyboard: Space or a click strikes and parries. Drag the mouse or press left, right or down arrow to dodge. Drag up or press up arrow to jump. K uses your art. P or Escape pauses and resumes.</p><p style="margin-top:8px;font-size:14px">All rivals are computer characters. Progress is saved on this device.</p>
  <div class="sec"><span>Start over</span></div><div id="rs"><button class="b2" style="width:100%" data-a="reset1">Erase all progress</button></div></div></div>`},
cues(){return`<div class="sheet">${head(F0(foe)+'’s attacks','<p style="margin:2px 0 0;font-size:14px">Each line is one attack. Each mark is a ring closing.</p>')}<div class="body"><canvas id="rhc" style="display:block;width:100%;height:26px;margin-bottom:10px"></canvas>${v.notes[foe]?`<p style="margin:0 0 10px"><b>What you have noticed:</b> ${insights(foe)}</p>`:''}${cueRows()}<p style="margin-top:12px;font-size:14px">One press for each ring. Extra presses drop your guard and cost a little poise.</p></div></div>`},
mode(){return`<div class="card"><div class="row" style="justify-content:space-between"><h2>How hard?</h2><button class="x" data-a="hub" aria-label="Close">${ico('x')}</button></div>${SKYTIP.map(m=>{const off=m[0]==='hard'&&!v.beat[foe];return`<button class="rw" style="width:100%;text-align:left;animation:none;${mode===m[0]?'outline:3px solid var(--red)':''}${off?';opacity:.5':''}" ${off?'disabled':''} data-a="setmode" data-m="${m[0]}"><div><b>${m[1]}</b><span>${m[2]}${off?'Beat them once first.':''}</span></div></button>`}).join('')}</div>`}};
const teach1=i=>{if(v.beat[i])return'';const l=LESSON[i],p=(l.p||l.pick||l.f||[])[0];return l.pick?'. Win a power':p?`. Teaches ${(POWERS[p]||FLAWS[p]).n}`:l.h?`. Opens ${HOMES[l.h].n} training`:i===29?'. Decides the rain':`. Adds a ${l.b?'build':'skill'} point`};
const cueRows=()=>[['c','Gold circle','Press as it closes. Dead on is perfect and opens a counter.'],['d','Gold ring with a dot','Late. It stalls, then closes.'],['t','Orange','Thrown. Press to send it back.'],['x','Violet diamond',byHand('Swipe any way to dodge.','Drag any way or press left arrow to dodge.')],['s','Blue triangle',byHand('Swipe up to jump.','Drag up or press up arrow to jump.')],['f','Grey dashes','A fake. Do nothing.']].map(g=>`<div class="rw" style="animation:none"><canvas class="gl" data-k="${g[0]}" width="76" height="76" style="width:38px;height:38px"></canvas><div><b>${g[1]}</b><span>${g[2]}</span></div></div>`).join('');
const insights=i=>Array.from({length:v.notes[i]||0},(_,k)=>noteText(i,k)).join(' ');
const timing=()=>{const t=v.tim;if(t.length<3)return'<p style="margin:0">Parry in a few more duels to draw your line.</p>';const hi=Math.max(...t,120),W=330,n=t.length,a=t.slice(0,Math.min(5,n>>1)),av=q=>Math.round(q.reduce((x,y)=>x+y,0)/q.length),pt=t.map((q,i)=>`${8+i*(W-16)/(n-1)},${8+(q/hi)*70}`);return`<svg viewBox="0 0 ${W} 90" width="100%" role="img" aria-label="Average parry timing for each duel" style="background:#fff;border-radius:10px"><path d="M8 82H322" stroke="#d9c69d"/><polyline points="${pt.join(' ')}" fill="none" stroke="#c98d0c" stroke-width="3" stroke-linejoin="round"/><circle cx="${pt[n-1].split(',')[0]}" cy="${pt[n-1].split(',')[1]}" r="5" fill="#d94f38"/></svg><p style="margin-top:4px">First ${a.length===1?'duel':a.length+' duels'} here: ${av(a)} ms. Latest duel: <b>${t[n-1]} ms</b>. Best: ${Math.min(...t)} ms. The line climbs as you get closer to dead on.</p>`};
const mkey=()=>`<span class="mk" style="justify-content:flex-start;gap:5px;flex-wrap:wrap;align-items:center;margin:0"><i class="a"></i>Win <i class="b"></i>No hits taken <i class="c"></i>7 flaw points <i class="d"></i>Hard sky</span>`;
function glyphs(){ui.querySelectorAll('.gl').forEach(c=>{const o=x;x=c.getContext('2d');x.clearRect(0,0,76,76);glyph(c.dataset.k,38,38,24);x=o})}
/* RESULTS */
const newPick=u=>{const mix=Object.keys(POWERS).filter(i=>!v.b.p.includes(i)&&!u.ex.includes(i)&&!(POWERS[i].art&&[...v.b.p,...u.ex].some(q=>POWERS[q].art))).map(i=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),o=['edge','coat','ear'][Math.random()*3|0],p=[...mix.slice(0,2),Math.random()<.5&&u.hp>70?o:'sun'];while(p.length<3)p.unshift(['edge','coat','ear'].find(g=>!p.includes(g)));return p};
function result(){live=false;$('tip').hidden=true;gyT=vh*.47;const w=s.mode==='won',st=s.stats;
  if(mode==='practice'&&!storm){screen='result';setTitle();v.st.duels++;save();ui.innerHTML=`<div class="card"><h2>${w?'Well practised':'Practice over'}</h2><p>${st.perfect} perfect, ${st.good} blocked, ${st.hits} hits taken. Ready for the real thing?</p><button class="go" data-a="normal">Duel for real</button><div class="row nav"><button class="b2" data-a="fight">Practise again</button><button class="b2" data-a="hub">Back</button></div></div>`;return}
  const wasStorm=storm;const R=res=settle(v,s,v.b,{storm:wasStorm});let after='hub',rows=[];const row=(ic,b,t,x2='')=>rows.push(`<div class="rw" style="animation-delay:${.35+rows.length*.22}s">${ic}<div><b>${b}</b>${t?`<span>${t}</span>`:''}</div>${x2}</div>`);
  const ic=(i,c='')=>`<div class="ic ${c}">${ico(i)}</div>`,rev=[];
  if(wasStorm){if(w){v.run.n++;v.run.hp=Math.min(s.P.hp,Math.ceil(s.p.hp)+12);v.storm=Math.max(v.storm,v.run.n);v.st.storm=v.storm;v.run.next=stormRound(v.run.n);v.run.pick=newPick(v.run);claim(v,R);R.to=v.rn;R.rank1=rankOf(v.rn);R.pts1=pointsOf(v);R.budget1=budgetOf(v)}else{R.stormN=v.run.n;v.run=null}}
  if(w&&R.first){row(pimg(foe,44,1),HATN[foe],'Won fairly. Wear it from your book.',`<button class="b2" data-a="wear" data-i="${foe}">Wear</button>`);const l=R.lesson;
    if(l.pick)after='firstpick';for(const p of l.p||[])row(ic(p),POWERS[p].n+' learned',POWERS[p].d,legal({p:[...v.b.p,p],f:v.b.f,h:v.b.h},budgetOf(v))?`<button class="b2" data-a="equip" data-i="${p}">Equip</button>`:'');for(const p of l.f||[])row(ic(p,'fl'),`${FLAWS[p].n}, +${FLAWS[p].c} points`,FLAWS[p].d,foe===1?'':v.b.f.length<4?`<button class="b2" data-a="equipf" data-i="${p}">Take on</button>`:'');if(l.h)row(ic('home'),HOMES[l.h].n+' training','Cheaper: '+HOMES[l.h].less.map(q=>POWERS[q].n).join(', '));if(foe===1)after='flawintro'}
  if(R.found.length)for(const n of R.found){row(ic('star','gd'),`Build found: ${BUILDS[n].n}`,'Added to your book. +60 renown');rev.push({k:'New build named',h:BUILDS[n].n,p:[...BUILDS[n].p.map(q=>POWERS[q].n),...BUILDS[n].f.map(q=>FLAWS[q].n)].join(' + ')})}
  if(R.dye!=null)row(swatch(R.dye),DYES[R.dye][0]+' dye found',`${v.dyes.length} of ${DYES.length}. One duel in ${DYEODDS} turns one up, always by the fourth.`,`<button class="b2" data-a="dye" data-i="${R.dye}">Wear</button>`);
  if(R.note!=null)row(ic('ear'),`Insight ${R.note+1} of 3: ${F0(foe)}`,`${noteText(foe,R.note)} +${NOTEPAY[R.note]} renown`);
  if(R.spare)row(ic('star','gd'),R.spare==='s'?'Spare skill point':'80 extra renown','A find. One duel in 4, always by the fourth.');
  if(!w&&!wasStorm&&mode!=='hard'&&v.loss[foe]<=5)row(ic('wide'),'You know them better now',`${F0(foe)}’s hits will cost you ${6*readOf(v,foe)}% less.`);
  if(R.goals.length)row(ic('goal','gd'),R.goals.length>1?`${R.goals.length} goals done`:GOALS[R.goals[0]][2],(R.goals.length>1?R.goals.map(g=>GOALS[g][2]).join('. ')+'.':'Goal done.')+` +${R.goals.reduce((a,g)=>a+GOALS[g][3],0)} renown`);
  if(R.marks&2)row(ic('star','gd'),'Not a scratch','Mark earned: no hits taken');if(R.marks&4)row(ic('butter','fl'),'Flawed and fine','Mark earned: 7 flaw points');if(R.marks&8)row(ic('mirror'),'Hard sky cleared','Mark earned');
  if(R.budget1>R.budget0)row(ic('pt','gd'),`Build budget is now ${R.budget1}`,'Room for more.');if(R.pts1>R.pts0&&v.st.wins>1)row(ic('star'),`${R.pts1-R.pts0} skill ${R.pts1-R.pts0===1?'point':'points'}`,'Spend in Skills.');
  if(R.rank1>R.rank0)rev.push({k:'Rank up',h:rankName(R.rank1),p:R.budget1>R.budget0?'One more build point is yours.':'A skill point is yours.',s:'rank',r:R.rank1});
  if(w&&FOES[foe].boss&&R.first&&foe<29)rev.push({k:'The road opens',h:AREAS[FOES[foe].a+1].n,p:AREAS[FOES[foe].a+1].w+'. '+['Watch for violet and for rivals who guard.','Watch for grey rings and thrown things.','Blue lines are low. Swipe up to jump.','Many hits, very quickly.','Everything you know, all at once.'][FOES[foe].a],s:'big',i:foe+1});
  if(w&&foe===29&&R.first){after='ending'}
  const worst=Object.entries(st.by).sort((a,b)=>b[1]-a[1])[0],tipL=w?'':st.fluster>7?'Too many presses. One for each ring, right as it closes.':worst?({c:'Most of it was gold rings. Press right as they close.',d:'The late ones got you. Wait out the stall.',t:'Thrown things got you. Press as they arrive.',x:byHand('Violet got you. A swipe beats it, a press doesn’t.','Violet got you. A drag or left arrow beats it, a press doesn’t.'),s:byHand('Blue got you. Swipe up, not sideways.','Blue got you. Drag up or up arrow, not sideways.')}[worst[0]]):'';
  if(v.owe)rev.unshift(...v.owe.rev);let nxf=foe;if(w&&R.first&&!wasStorm){const n=nextFoe(v);if(n>=0)nxf=n}v.owe=after!=='hub'||rev.length?{after,foe,next:nxf,rev}:null;shownAt=performance.now();R.next=nxf;save();screen='result';setTitle();const pct=Math.round(s.f.hp/s.f.max*100),nx=nextFoe(v),toNext=w&&!wasStorm&&R.first&&nx>=0;
  const detail=w?[`Win ${R.pay.win}`,R.pay.clean?`no hits ${R.pay.clean}`:'',R.pay.flaw?`flaws ${R.pay.flaw}`:'',R.pay.hard?`hard sky ${R.pay.hard}`:''].filter(Boolean).join(', '):'';
  ui.innerHTML=`<div class="card res"><div class="row" style="justify-content:space-between"><h2>${w?(wasStorm?`Round ${v.run.n} cleared`:R.first?'Hat won!':'Won again'):wasStorm?`The storm ends at ${R.stormN}`:pct<15?`Only ${pct}% to go`:`${F0(foe)} had ${pct}% left`}</h2><span class="big" id="cnt">+0</span></div>
  <div class="goal"><b id="rkn">${rankName(R.rank0)}</b><span class="pg"><i id="rkb"></i></span><span>renown</span></div>${w?`<p style="font-size:14px;color:var(--ink2)">${detail}</p>`:`<p>${tipL}</p>`}${R.tim!=null?`<p style="font-size:14px">Parry timing: <b>${R.tim} ms</b> from dead on${R.timBest?', your best yet':v.tim.length>3?`. Your best is ${Math.min(...v.tim)}`:''}</p>`:''}<div class="rows">${rows.join('')}
  ${!w&&!wasStorm&&v.loss[foe]>=2&&mode==='normal'?`<div class="rw"><div><b>Want a gentler duel?</b><span>Slower and softer. Everything still counts.</span></div><button class="b2" data-a="trygentle">Try it</button></div>`:''}</div>
  <button class="go" data-a="${w||wasStorm?'onward':'fight'}">${w?(wasStorm?'Choose a gift':toNext?'Onward':'Done'):wasStorm?'Back':'Try again'}</button>${!w&&!wasStorm&&v.st.wins?`<div class="row nav"><button class="b2" data-a="open" data-s="build">Change build</button><button class="b2" data-a="hub">Back</button></div>`:''}</div>`;
  if(rows.length)rows.forEach((_,i)=>setTimeout(()=>screen==='result'&&snd('reward',i),calm?0:350+i*220));countUp(R)}
const swatch=i=>`<div class="ic" style="background:linear-gradient(90deg,${DYES[i][1]} 62%,${DYES[i][2]} 62%)"></div>`;
const F0=i=>FOES[i].n.split(' ').slice(FOES[i].boss?-1:0)[0];
function countUp(R){const id=++countId,t0=performance.now(),D=calm?1:900,tot=R.to-R.from;let lastN=-1;const f=()=>{if(id!==countId||!$('cnt'))return;const k=ease(cl((performance.now()-t0)/D,0,1)),n=Math.round(tot*k),r=rankOf(R.from+n);$('cnt').textContent='+'+n;$('rkn').textContent=rankName(r);$('rkb').style.transition='none';$('rkb').style.transform=`scaleX(${cl((R.from+n-rankAt(r))/(rankAt(r+1)-rankAt(r)),0,1)})`;if((n/12|0)!==lastN){lastN=n/12|0;snd('tick',lastN)}if(k<1)requestAnimationFrame(f)};f()}
const emblem=r=>{const c=['#8fc9dd','#6fb6d6','#5aa0c8','#4b8bbd','#4678ae','#5f9e8f','#4c8f66','#7b6fb0','#8a4fd0','#5a4f86','#d94f38','#f2b632'][Math.min(r,11)],n=Math.min(6,1+(r%6));return`<svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true"><circle cx="60" cy="62" r="52" fill="#fbf3e0"/><circle cx="60" cy="62" r="46" fill="none" stroke="#f2b632" stroke-width="5"/><path d="M60 14C78 38 90 52 90 70a30 30 0 0 1-60 0C30 52 42 38 60 14z" fill="${c}" stroke="#22303c" stroke-width="5" stroke-linejoin="round"/><path d="M44 66c0-8 4-15 9-22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>${Array.from({length:n},(_,i)=>`<circle cx="${60+(i-(n-1)/2)*9}" cy="82" r="3.4" fill="#fff"/>`).join('')}</svg>`};
/* A milestone keeps the winner and the confetti in clear view, with its words below them. */
function reveal(r,done){snd(r.s||'big');const d=document.createElement('button');d.id='rev';d.innerHTML=`<div class="rp">${r.r!=null?`<div class="em">${emblem(r.r)}</div>`:r.i!=null?`<div class="em">${pimg(r.i,104)}</div>`:`<div class="em st">${ico('star')}</div>`}<span class="k">${r.k}</span><h1>${r.h}</h1><p>${r.p}</p><small>${byHand('Tap to go on','Click or press Space to go on')}</small></div>`;d.onclick=done;ui.append(d);d.focus({preventScroll:true});cheer=3;gyT=vh*.47;for(let i=0;i<(calm?6:r.r!=null?60:40);i++)part(Math.random()*400,-10-Math.random()*90,(Math.random()-.5)*80,80+Math.random()*120,2.8,5,['#ffd45a','#d94f38','#fff','#1590a0'][i%4],'n',60);if(r.r!=null){ring(PX,gy-90,'#ffd45a',190,.6,14);burst(PX,gy-110,26,['#ffd45a','#fff'],300,'s',220,.8)}}
function onward(){const R=res;res=null;if(!R){hub();return}if(storm||R.stormN!=null){if(!v.run){storm=false;foe=29;if(v.owe)v.owe.next=29}}else if(!v.owe&&R.next!=null)foe=R.next;if(R.won&&R.first&&mode==='hard')mode='normal';hub()}
function firstPick(){tut=0;hub(1);screen='pick';ui.innerHTML=`<div class="card"><h2>Pick your first power</h2><p>Powers cost points. You have ${budgetOf(v)}. Swap any time, for free.</p>${['needle','wrist','clap'].map(i=>`<button class="rw" style="width:100%;text-align:left" data-a="first" data-i="${i}"><div class="ic">${ico(i)}</div><div><b>${POWERS[i].n}</b><span>${POWERS[i].d}</span></div><b class="big" style="font-size:22px">${POWERS[i].c}</b></button>`).join('')}</div>`}
function flawIntro(){hub(1);screen='pick';const left=budgetOf(v)-spent(v.b);ui.innerHTML=`<div class="card"><h2>Take on a flaw?</h2><p>A flaw makes duels stranger and pays you points for more powers.</p>${['loud','soft','thin'].map(i=>`<button class="rw" style="width:100%;text-align:left" data-a="firstf" data-i="${i}"><div class="ic fl">${ico(i)}</div><div><b>${FLAWS[i].n}</b><span>${FLAWS[i].d}</span></div><b class="big" style="font-size:22px">+${FLAWS[i].c}</b></button>`).join('')}<button class="b2" style="width:100%;margin-top:10px" data-a="open" data-owed="1" data-s="build">Not now</button></div>`}
function ending(){foe=0;screen='end';texts.length=0;storm=false;gyT=vh*.5;A.p=pose({mood:'glee'});A.f=pose({mood:'glee',bare:0});hatFly=null;s=null;setTitle();hud();rain=1;snd('big');setTimeout(()=>snd('thunder'),900);ui.innerHTML=`<div class="card"><h2>And then it rained</h2><p>Day 401. Pip put the bucket down and did not need to carry it anywhere.</p><p style="margin-top:8px">${v.st.wins} duels won, ${v.st.perfect} perfect parries, ${Object.keys(v.beat).length} hats. You are the ${rankName(rankOf(v.rn))} of Fallow Green.</p><div class="rw"><div class="ic gd">${ico('mirror')}</div><div><b>The Long Storm is open</b><span>Endless rivals under changing skies, with a free gift after every win. Find it in Tour.</span></div></div><button class="go" data-a="endhub">Stay a while</button></div>`}
/* LONG STORM */
function enterStorm(){if(!v.run)v.run={n:0,hp:0,ex:[],g:{},next:stormRound(0),pick:null};storm=true;mode='normal';save();hub()}
function gifts(){storm=true;const u=v.run;if(!u.pick){u.pick=newPick(u);save()}
  foe=u.next.foe;hub(1);screen='pick';ui.innerHTML=`<div class="card"><h2>Choose a gift</h2><p>Free for this storm. Your poise: ${u.hp}.</p>${u.pick.map(i=>{const D=POWERS[i]||GIFTS[i];return`<button class="rw" style="width:100%;text-align:left" data-a="gift" data-i="${i}"><div class="ic ${POWERS[i]?'':'gd'}">${ico(i)}</div><div><b>${D.n}</b><span>${D.d}</span></div></button>`}).join('')}</div>`}
/* CLICKS */
const toast=t=>{$('toast').className=ui.querySelector('.sheet')?'low':'';const d=document.createElement('div');d.textContent=t;$('toast').append(d);setTimeout(()=>d.remove(),2200);while($('toast').children.length>3)$('toast').firstChild.remove()};
function toggle(i,fl){const B=v.b,a=fl?B.f:B.p,b=budgetOf(v);if(a.includes(i)){const n={p:B.p.slice(),f:B.f.slice(),h:B.h};(fl?n.f:n.p).splice(a.indexOf(i),1);while(!legal(n,b)&&n.p.length)n.p.pop();if(fl&&n.p.length<B.p.length)toast('Some powers no longer fit, so they came off.');v.b=n;snd('off')}
  else{const n={p:B.p.slice(),f:B.f.slice(),h:B.h};if(fl){if(n.f.length>=T.flawMax){snd('no');toast('Four flaws at most.');return}n.f.push(i)}else{if(POWERS[i].art)n.p=n.p.filter(q=>!POWERS[q].art);n.p.push(i)}if(!legal(n,b)){snd('no');toast('Not enough points. Take a flaw or drop a power.');return}v.b=n;snd('on')}save()}
const ACT={hub(){snd('ui');if(back){const b=back;back=null;screen=b.screen;ui.innerHTML='';ui.append(...b.nodes);$('toast').innerHTML='';setTitle();return}if(screen==='result'&&res){onward();return}hub()},cues(){openSheet('cues')},fight(){countId++;res=null;start();setTitle()},resume(){ui.innerHTML='';paused=false;$('tip').hidden=false;s.hold=.7;acc=0;last=performance.now();snd('ui')},again(){start();setTitle()},leave(){if(storm){live=false;storm=true}hub()},open(d){if(res&&!res.won)res=null;if(d.owed){v.owe=null;foe=2;save()}openSheet(d.s);back=null},mode(){screen='mode';ui.innerHTML=SHEET.mode()},setmode(d){mode=d.m;snd('on');hub()},normal(){mode='normal';start();setTitle()},trygentle(){mode='gentle';res=null;start();setTitle()},
  onward(){countId++;onward()},tog(d){toggle(d.i,+d.f);redraw('build')},home(d){const n={p:v.b.p.slice(),f:v.b.f.slice(),h:d.h};const k=n.p.length;while(!legal(n,budgetOf(v))&&n.p.length)n.p.pop();v.b=n;if(n.p.length<k)toast('Some powers no longer fit, so they came off.');snd('on');save();redraw('build')},
  shuf(){v.b=shuffle(v);snd('rank');save();redraw('build')},slot(d){const n=+d.n;if(saveTo||!v.slots[n]){v.slots[n]=JSON.parse(JSON.stringify(v.b));saveTo=false;toast('Saved to set '+(n+1));snd('on')}else{const b=JSON.parse(JSON.stringify(v.slots[n]));if(legal(b,budgetOf(v)))v.b=b;toast('Set '+(n+1)+' on');snd('on')}save();redraw('build')},saveto(){saveTo=!saveTo;snd('ui');if(saveTo)toast('Tap a set to keep this build there.');redraw('build')},
  node(d){const N=TREE[d.i];if(v.tree[d.i])return;if(!treeOpen(v,d.i)||pointsOf(v)<N.c){snd('no');toast(treeOpen(v,d.i)?'Not enough points yet.':'Learn the skill above it first.');return}v.tree[d.i]=1;snd('rank');save();redraw('skills')},refund(){v.tree={};snd('off');save();redraw('skills')},
  pick(d){foe=+d.i;storm=false;if(mode==='hard'&&!v.beat[foe])mode='normal';snd('on');hub()},tab(d){tab=d.t;snd('ui');redraw('book');ui.querySelector('.body').scrollTop=0},hat(d){v.hat=+d.i;snd('on');save();redraw('book')},dye(d,e){v.wear=+d.i;save();snd('on');if(screen==='book')redraw('book');else{e.textContent='On';e.disabled=true}},wear(d,e){v.hat=+d.i;save();snd('on');e.textContent='On';e.disabled=true},
  equip(d,e){if(!v.b.p.includes(d.i))toggle(d.i,0);e.textContent=v.b.p.includes(d.i)?'On':'Full';e.disabled=true},equipf(d,e){if(!v.b.f.includes(d.i))toggle(d.i,1);e.textContent='On';e.disabled=true},
  useb(d){const B=BUILDS[+d.n];let best=null;for(const h of v.h){const b={p:B.p.slice(),f:B.f.slice(),h};if(legal(b,budgetOf(v))&&(!best||spent(b)<spent(best)))best=b}if(best){v.b=best;save();toast(B.n+' is on');snd('on');openSheet('build')}},
  music(){audio();v.opt.music=v.opt.music?0:1;if(mus)mus.gain.value=v.opt.music?.32:0;save();redraw('settings');glyphs();snd('ui')},mute(){toggleMute();redraw('settings');glyphs()},reset1(){$('rs').innerHTML='<p style="margin:0 0 8px"><b>Erase every hat, power and mark?</b> This can’t be undone.</p><div class="row"><button class="b2" data-a="hub">Keep them</button><button class="b2" style="background:var(--red);color:#fff" data-a="reset2">Erase</button></div>'},
  reset2(){back=null;res=null;const o=v.opt;v=newSave();v.opt=o;save();boot()},first(d){foe=v.owe&&v.owe.next!=null?v.owe.next:1;v.owe=null;v.b={p:[d.i],f:[],h:'fallow'};save();snd('rank');toast(POWERS[d.i].n+' is on');hub()},firstf(d){foe=2;v.owe=null;v.b.f=[d.i];save();snd('rank');openSheet('build');back=null},endhub(){v.owe=null;save();rain=1;foe=0;hub()},storm(){enterStorm()},stopstorm(){storm=false;save();toast('The storm will wait.');hub()},
  gift(d){const u=v.run;if(!u||!u.pick)return;u.pick=null;if(POWERS[d.i])u.ex.push(d.i);else if(d.i==='sun')u.hp=Math.min(stats(v.b,v.tree).hp,u.hp+35);else u.g[d.i]=(u.g[d.i]||0)+1;snd('rank');save();hub()}};
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||screen==='result'&&performance.now()-shownAt<350)return;audio();const f=ACT[b.dataset.a];f&&f(b.dataset,b)});
/* POSES */
function animate(dt){const lt=live&&!paused?dt*(s&&s.slow>0?.4:1):dt,k=r=>1-Math.exp(-r*lt),t=perf*.001;const P=A.p,Q=A.f,vp=V.p,vf=V.f;
  for(const[a,o]of[[P,0],[Q,2.1]]){a.blink-=dt;if(a.blink<-2.5-Math.sin(t+o))a.blink=.12;a.sq+=(0-a.sq)*k(14);a.hat+=(0-a.hat)*k(9)}
  const to=(a,o,r)=>{const q=k(r);for(const n in o)if(typeof o[n]==='number')a[n]+=(o[n]-a[n])*q;else a[n]=o[n]};const br=Math.sin(t*2.6)*.025;
  const idle={ox:0,hop:0,lean:.04+br,arm:.45+br,rod:-.95+br*2,two:0,crouch:.1,stance:.35,step:0,head:br,wave:8+Math.sin(t*1.7)*4,sit:0,mood:'calm',drop:0};
  if(!s||screen==='hub'||screen==='pick'){to(P,Object.assign({},idle,screen==='end'?{mood:'glee',hop:Math.abs(Math.sin(t*5))*8,arm:-.9}:{}),7);to(Q,Object.assign({},idle,{mood:screen==='end'?'glee':FOES[foe].i%2?'smirk':'calm',rod:-1.1-br*3,hop:screen==='end'?Math.abs(Math.sin(t*5+1))*10:0}),7);return}
  const p=s.p,f=s.f;
  /* you */
  let o=Object.assign({},idle),r=16;if(s.mode==='lost')o={ox:-18,hop:0,lean:-.12,arm:.9,rod:.4,crouch:0,sit:1,mood:'dizzy',wave:2,two:0,head:.1,drop:1,stance:0,step:0};
  else if(s.mode==='won')o=Object.assign(o,{mood:'glee',hop:Math.abs(Math.sin(t*6))*14,arm:-1.2,rod:-1.4});
  else{if(f.st==='wind'||f.st==='grace')o=Object.assign(o,{lean:-.06,mood:'strain',crouch:.25,rod:-1.15,arm:.3});
    if(p.hp<p.max*.25)o.mood='strain';
    if(p.st==='guard'){o=Object.assign(o,{arm:-.25,rod:-1.75,lean:-.1,crouch:.35,mood:'strain',ox:4});r=45}
    if(p.st==='whiff')o=Object.assign(o,{arm:1.1,rod:.7,lean:.2,mood:'hurt'});if(p.st==='hurt'){o=Object.assign(o,{lean:-.38,head:-.2,mood:'hurt',arm:.9,rod:-.2});r=30}
    if(p.rod>0)o.drop=1;if(vp.fl>0){vp.fl-=lt;o.head=Math.sin(t*50)*.16;o.mood='hurt'}}
  if(vp.sw){const w=vp.sw;w.t+=lt;const bt=[-2.3,1.5,-.6,-2.9,0,0,0,0,0,-2.7][w.c]||-2.3,fw=[.55,-1.1,-.02,.9,0,0,0,0,0,.6][w.c]||.5;if(w.t<.045)o=Object.assign(o,{rod:bt,arm:w.c===1?.9:-.7,lean:-.1,ox:16}),r=60;else if(w.t<.17)o=Object.assign(o,{rod:fw,arm:w.c===1?-.4:.12,lean:.3,ox:w.c===2||w.c===9?62:44,step:1.4,mood:'shout',wave:26}),r=55;else if(w.t>.3)vp.sw=null}
  if(vp.par>0){vp.par-=lt;o=Object.assign(o,{arm:-.3,rod:-.7,lean:.14,ox:20,mood:'glee',wave:22});r=50}
  if(vp.kb>0){vp.kb-=lt*150;o.ox-=vp.kb}
  if(vp.dg){vp.dg.t+=lt;const w=vp.dg.t/.36;if(w>=1)vp.dg=null;else{const a=Math.sin(Math.min(1,w)*3.14);if(vp.dg.d==='up')o=Object.assign(o,{hop:a*86,crouch:.7,lean:.08,arm:-.8,rod:-1.7}),r=40;else o=Object.assign(o,{ox:-52*a,hop:a*18,lean:-.32*a,wave:-26}),r=40}}
  to(P,o,r);
  /* rival */
  o=Object.assign({},idle,{rod:-1.05,mood:'calm'});r=14;const pr=f.e/f.w,rem=f.w-f.e;Q.ballP=0;
  if(s.mode==='won'){o={ox:-20,hop:0,lean:-.1,arm:1,rod:.6,crouch:0,sit:1,mood:'dizzy',wave:2,head:.12,two:0,drop:1,stance:0,step:0};Q.bare=1}
  else if(s.mode==='lost')o=Object.assign(o,{mood:'glee',arm:-1.2,rod:-1.5,hop:Math.abs(Math.sin(t*5))*10});
  else if(f.st==='wind'){const w=cl(pr*2.2,0,1);r=20;const kd=f.k;if(kd==='x'){o=Object.assign(o,{arm:-1.35*w,rod:-1.9*w-.2,two:1,hop:rem>.1?26*w+Math.sin(t*40)*1.5*w:0,lean:-.22*w,mood:'strain'});if(rem<.1)o=Object.assign(o,{arm:.7,rod:.55,ox:58,lean:.4,crouch:.5,mood:'shout'}),r=60}
    else if(kd==='s'){o=Object.assign(o,{crouch:1.5*w,arm:1.5,rod:2.7*w,lean:.12,ox:-6,mood:'strain'});if(rem<.1)o=Object.assign(o,{rod:.18,arm:.85,ox:64,lean:.45,mood:'shout'}),r=55}
    else if(kd==='t'){o=Object.assign(o,{arm:-2.2*w,rod:-2.2,lean:-.24*w,mood:'smirk'});if(pr>.5)o=Object.assign(o,{arm:.1,rod:-.1,lean:.26,ox:12,mood:'shout'}),r=40}
    else if(kd==='f'){o=Object.assign(o,{arm:-.6*w,rod:-2.1*w+Math.sin(t*22)*.18,lean:-.1,mood:'smirk'});if(rem<.12)o=Object.assign(o,{rod:-1,arm:.4,mood:'glee'})}
    else{o=Object.assign(o,{arm:-.95*w,rod:-2.75*w-.15,lean:-.2*w,ox:-10*w,mood:kd==='d'&&pr<.76?'sleep':'strain'});if(rem<.09)o=Object.assign(o,{rod:.32,arm:.15,ox:52,lean:.32,step:1.5,mood:'shout',wave:26}),r=60}}
  else if(f.st==='grace'){r=40;o=Object.assign({},Q,{});}
  else if(f.st==='rec')o=Object.assign(o,{arm:1,rod:.9,lean:.22,mood:'hurt',crouch:.35,ox:18});
  else if(f.st==='stag')o=Object.assign(o,{lean:-.34,arm:-1.3,rod:-2.6,mood:'hurt',ox:-14,crouch:.3,head:-.15});
  else if(f.st==='down')o=Object.assign(o,{lean:Math.sin(t*5)*.2,arm:1.3,rod:1.2,mood:'dizzy',crouch:.9,ox:-10,head:Math.sin(t*5+1)*.2});
  else if(f.st==='talk')o=Object.assign(o,{arm:-1.5,rod:-1.6,mood:'shout',hop:Math.abs(Math.sin(t*9))*8,wave:30});
  else if(f.gd)o=Object.assign(o,{arm:-.2,rod:-1.57,crouch:.4,mood:'smirk'});else if(f.sip)o=Object.assign(o,{arm:-.7,rod:-.3,mood:'glee'});
  if(vf.kb>0){vf.kb-=lt*190;o.ox-=vf.kb}if(vf.hit){vf.hit=0;Q.head=-.22;Q.ox-=9;Q.hat=5}
  if(f.st!=='grace')to(Q,o,r)}
/* PICTURE */
function size(){const w=Page.innerWidth||375,h=Page.innerHeight||812,r=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(3.4e6/(w*h))));stage.classList.toggle('wide',w>h*.85&&w>620);cv.width=Math.round(w*r);cv.height=Math.round(h*r);sc=w>h*.62?cv.height/645:cv.width/400;vw=cv.width/sc;vh=cv.height/sc;O=(vw-400)/2;bgKey='';const f=screen==='fight';gyT=vh*(f?.62:screen==='end'?.5:.555);gy=gyT;$('tip').style.top=(f?.735:.7)*100+'%';rhythm()}
function backdrop(a){const key=a+'_'+cv.width+'_'+cv.height;if(key===bgKey)return;bgKey=key;bgC=bgC||document.createElement('canvas');const q=Math.min(sc,1.6);M=O+44;bgC.width=Math.ceil((400+2*M)*q);bgC.height=Math.ceil((vh+260)*q);const o=x;bgC.g=Math.round(vh*.62);
  /* past the middle, sky, hills and ground carry on, mirrored so they meet */
  let t=null;const n=Math.ceil(O/400);if(n){const m=M;M=44;t=document.createElement('canvas');t.width=Math.round(400*q);t.height=bgC.height;x=t.getContext('2d');x.scale(t.width/400,q);x.translate(0,104);paint(a,vh+60,bgC.g,1);M=m}
  x=bgC.getContext('2d');x.scale(q,q);if(t)for(let i=-n-1;i<=n+1;i++){if(!i)continue;x.save();x.translate(M+i*400,0);if(i%2){x.translate(400,0);x.scale(-1,1)}x.drawImage(t,-.5,0,401,vh+260);x.restore()}
  x.save();x.translate(M,104);if(t){x.beginPath();x.rect(0,-104,400,vh+260);x.clip()}const m=M;M=44;paint(a,vh+60,bgC.g);M=m;x.restore();x=o}
const amb=[];for(let i=0;i<46;i++)amb.push({x:Math.random()*460-30,y:Math.random()*700,s:.5+Math.random(),a:Math.random()*6});
function ambient(a,dt,front){const t=perf*.001;
  if(!front){if(a===1){for(const[X,q]of[[62,1],[330,1.25],[214,.62]]){x.save();x.translate(X,gy-70-76*q);x.rotate(calm?.3:t*(.5+q*.3)*(live?1.6:1));for(let i=0;i<4;i++){x.rotate(TAU/4);L('#7a5230',3*q,0,0,52*q,0);x.globalAlpha=.92;R('#fff8e8',12*q,1,40*q,13*q,1);x.globalAlpha=1}El('#7a5230',0,0,5*q);x.restore()}}
    if(a===3)for(let i=0;i<9;i++){const X=(i*53+18)%420-6,Y=gy-190-((i*71)%110)+Math.sin(t*.8+i)*7;x.globalAlpha=.25;El('#ffc861',X,Y,17+Math.sin(t*3+i)*2);x.globalAlpha=1;R('#ffb43d',X-6,Y-8,12,16,4);R('#fff0b8',X-3,Y-5,6,10,3)}
    if(a===4&&!calm&&Math.sin(t*.7)>.93&&Math.sin(t*3.1)>0){L('#e9dcff',3,150,gy-290,166,gy-250,154,gy-244,176,gy-190)}
    /* the crowd */
    for(let i=-Math.ceil(O/46);i<9+O/46;i++){const X=16+i*46,j=(foe*7+(i+90)*5+3)%30,k=LOOK[j],up=calm?0:Math.max(0,Math.sin(t*(7+(i+90)%3)+i*1.7))*cheer*7,Y=gy-60-up+Math.sin(t*1.5+i)*1.2;if(j===foe)continue;x.save();x.translate(X,Y);x.scale(.62,.62);R(shade(k[0],-.22),-17,12,34,30,10);if(cheer>.6){L(shade(k[0],-.22),8,-15,20,-24,2-up);L(shade(k[0],-.22),8,15,20,24,2-up)}El(shade(k[2],-.14),0,0,15,14);El('#22303c',-5,0,2,2.6);El('#22303c',5,0,2,2.6);if(cheer>.6)El('#7a2f2a',0,6,3,3.4);x.translate(0,-9);x.scale(.8,.8);HATS[k[3]](shade(k[4],-.12),shade(k[5],-.12),t);x.restore()}
    const h=SC[a].hill[2];R(h,-M,gy-58,400+2*M,37);R(shade(h,.22),-M,gy-60,400+2*M,6,2);for(let i=0;i<(400+2*M)/20;i++)R(shade(h,i%2?.09:-.09),-M+i*21+(i*7)%5,gy-49+(i%2)*13,17,9,3);return}
  const n=calm?12:46+(O/8|0);while(amb.length<n)amb.push({x:Math.random()*(460+2*O)-30-O,y:Math.random()*700,s:.5+Math.random(),a:Math.random()*6});if(a===6){x.strokeStyle='#d9efff99';x.lineWidth=2;x.beginPath();for(let i=0;i<n;i++){const o=amb[i];o.y+=dt*760*o.s;o.x-=dt*90;if(o.y>vh){o.y=-20;o.x=Math.random()*(480+2*O)-O}x.moveTo(o.x,o.y);x.lineTo(o.x+3,o.y-22*o.s)}x.stroke()}
  else for(let i=0;i<n*.6;i++){const o=amb[i];if(a===0){o.x+=dt*22*o.s;x.globalAlpha=.35;El('#fff3cf',o.x,o.y,2.2*o.s)}else if(a===1){o.x+=dt*120*o.s;o.y+=dt*20+Math.sin(t*2+o.a)*.5;x.globalAlpha=.8;El(i%3?'#d8f0b0':'#f6b7c8',o.x,o.y,5*o.s,2.4*o.s,t*3+o.a)}else if(a===2){o.y-=dt*16*o.s;x.globalAlpha=.4;El('#fff',o.x+Math.sin(t+o.a)*8,o.y,1.8*o.s)}else if(a===3){o.y+=dt*34*o.s;o.x+=Math.sin(t+o.a)*.3;x.globalAlpha=.85;El('#fff',o.x,o.y,2.3*o.s)}else if(a===4){o.y-=dt*50*o.s;x.globalAlpha=.8;El('#ffb36b',o.x+Math.sin(t*3+o.a)*6,o.y,1.8*o.s)}else{o.y-=dt*12*o.s;x.globalAlpha=.7;El('#fff3b8',o.x+Math.sin(t+o.a)*10,o.y,2*o.s)}if(o.x>440+O)o.x=-30-O;if(o.y>vh)o.y=-10;if(o.y<-20)o.y=vh}x.globalAlpha=1}
function cue(){const f=s.f;if(s.mode!=='fight'||f.st!=='wind'&&f.st!=='grace')return;const cx=CX(),cy=CY(),k=f.k,c=KC[k],q=f.st==='grace'?1:ringAt(f),r0=23,r=r0+92*(1-q);let al=cl(q*5,0,1);if((s.P.h.fog||f.tr==='fade'||s.sky==='fog')&&q>.45)al=cl(1-(q-.45)*5,0,1);
  const hot=canParry(k)&&(f.w-f.e)/foeSpeed(s)<s.P.pw||f.st==='grace',br=k==='f'?'#d7dbe0':{c:'#ffd45a',d:'#ffd45a',t:'#ff9a4d',x:'#c08cff',s:'#5fe3ef'}[k];x.save();x.translate(cx,cy);
  const shp=(R2,w,cc)=>{x.strokeStyle=cc;x.lineWidth=w;x.lineJoin='round';x.beginPath();if(k==='x'){const d=R2*1.2;x.moveTo(0,-d);x.lineTo(d,0);x.lineTo(0,d);x.lineTo(-d,0);x.closePath()}else if(k==='s'){const d=R2*1.25;x.moveTo(0,-d);x.lineTo(d,d*.7);x.lineTo(-d,d*.7);x.closePath()}else x.arc(0,0,R2,0,TAU);x.stroke()};
  x.globalAlpha=al;if(k==='f')x.setLineDash([9,9]);
  x.save();x.globalAlpha=al*.55;x.fillStyle='#22303c';x.beginPath();x.arc(0,0,r0+7,0,TAU);x.fill();x.restore();
  shp(r0,9,'#22303c');shp(r0,4.5,hot?'#fff':br);if(hot){x.globalAlpha=al*.85;El(br,0,0,r0-3);x.globalAlpha=al}
  shp(r,10,'#22303cbb');shp(r,k==='d'&&q>.6&&q<.7?7+Math.sin(perf*.03)*2:5.5,br);x.setLineDash([]);
  if(k==='x'){L('#fff',4,-3,-9,-12,0,-3,9);L('#fff',4,8,-9,-1,0,8,9)}else if(k==='s'){L('#fff',4,-9,3,0,-7,9,3);L('#fff',4,-9,12,0,2,9,12)}else if(k==='f')L('#fff',3.5,-6,0,6,0);else if(k==='d')El('#fff',0,0,4);
  x.restore();
  if(k==='s'){const w=ease(q);x.globalAlpha=.5*al;L('#5fe3ef',6,FX-34,gy-12,FX-34-(FX-PX-50)*w,gy-12);x.globalAlpha=1}
  if(k==='t'&&q>.5){const u=(q-.5)*2,X=lerp(FX-30,PX+52,u),Y=gy-100-Math.sin(u*3.14)*46;x.save();x.translate(X,Y);x.rotate(perf*.02);El('#22303c',0,0,13);El('#ff9a4d',0,0,10);El('#ffe9a8',-3,-3,4);x.restore()}
}
function drawParts(dt){for(const p of parts){if(p.t<=0)continue;p.t-=dt;p.vy+=p.g*dt;p.vx*=1-dt*1.6;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=cl(p.t/p.T*1.8,0,1);if(p.k==='s'){const l=.035;L(p.c,p.r*.8,p.x,p.y,p.x-p.vx*l,p.y-p.vy*l)}else if(p.k==='n'){p.a+=p.w*dt;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.scale(1,Math.abs(Math.sin(p.a*1.3))+.2);R(p.c,-p.r,-p.r*.7,p.r*2,p.r*1.4,1);x.restore()}else El(p.c,p.x,p.y,Math.max(.1,p.r*p.t/p.T))}x.globalAlpha=1;
  for(let i=rings.length;i--;){const r=rings[i];r.t+=dt;const k=r.t/r.T;if(k>=1){rings.splice(i,1);continue}x.globalAlpha=1-k;C(r.c,Math.max(.5,r.w*(1-k)),r.x,r.y,16+r.r*ease(k))}x.globalAlpha=1}
function drawTexts(dt){x.textAlign='center';for(let i=texts.length;i--;){const o=texts[i];o.t+=dt;if(o.t>o.T){texts.splice(i,1);continue}const k=o.t/o.T,z=o.z*(o.pop?(o.t<.12?.5+o.t/.12*.75:1.25-.25*cl((o.t-.12)/.12,0,1)):1);x.globalAlpha=cl((1-k)*3,0,1);x.font=`800 ${z}px Rockwell,"Roboto Slab",Georgia,serif`;const w=x.measureText(o.s).width/2,X=cl(o.x+o.vx*o.t,w+8,392-w),Y=Math.max(($('bars').offsetTop+$('bars').offsetHeight+10)*vh/(stage.clientHeight||vh)+z*.8,o.y-(o.up===0?0:42)*ease(k));x.lineWidth=z*.2+2;x.lineJoin='round';x.strokeStyle='#22303c';x.strokeText(o.s,X,Y);x.fillStyle=o.c;x.fillText(o.s,X,Y)}x.globalAlpha=1}
function wrap(t,w){const o=[];let l='';for(const q of t.split(' ')){if(x.measureText(l+' '+q).width>w&&l){o.push(l);l=q}else l=l?l+' '+q:q}o.push(l);return o}
function drawBubble(dt){if(screen==='hub'&&$('toast').firstChild)return;let b=bubble,X=FX-60,Y=gy-212;if((screen==='hub')&&!b)b={s:FOES[foe].l,t:9};if(!b)return;if(bubble){bubble.t-=dt;if(bubble.t<=0){bubble=null;return}}if(FOES[foe].boss)Y-=34;x.font='600 16px system-ui,sans-serif';const l=wrap(b.s,190),w=Math.max(...l.map(q=>x.measureText(q).width))+26,h=l.length*20+16;X=cl(X,w/2+8,392-w/2);Y-=h;x.globalAlpha=cl(b.t*4,0,1);R('#22303c',X-w/2-2.5,Y-2.5,w+5,h+5,14);P('#22303c',FX-32,Y+h-2,FX-6,Y+h-2,FX-12,Y+h+17);R('#fffdf5',X-w/2,Y,w,h,12);P('#fffdf5',FX-28,Y+h-1,FX-10,Y+h-1,FX-13,Y+h+11);x.fillStyle='#22303c';x.textAlign='center';l.forEach((q,i)=>x.fillText(q,X,Y+22+i*20));x.globalAlpha=1}
function draw(dt){const a=area();x=X0;backdrop(a);x.setTransform(sc,0,0,sc,O*sc,0);x.fillStyle=SC[a].gr[2];x.fillRect(-O,0,vw,vh);
  const z=1+(calm?0:cl(zoom,0,1.4)*.13),j=calm?0:shake*24;x.save();x.translate(200,gy-90);x.scale(z,z);x.translate(-200+(zoom>.02?-(CX()-200)*.3*zoom:0)+(Math.random()-.5)*j,-(gy-90)+(Math.random()-.5)*j);
  x.drawImage(bgC,-M,-104+(gy-bgC.g),400+2*M,vh+260);ambient(a,dt,0);
  if(dark>.01){x.globalAlpha=dark*.5;x.fillStyle='#17142b';x.fillRect(-60-O,-60,520+2*O,vh+120);x.globalAlpha=1}
  if(dark>.05&&!calm){x.save();x.translate(CX(),CY());x.globalAlpha=dark*.22;x.rotate(perf*.0002);for(let i=0;i<12;i++){x.rotate(TAU/12);P('#ffe28a',40,-5,520+O,-46-O*.09,520+O,46+O*.09,40,5)}x.restore()}
  const k=foeLook(),f=s&&s.f,sf=SF(),glow=s&&f.st==='wind'?(f.k==='x'?'#b06bff':f.k==='s'?'#4fd9e6':f.k==='f'?null:'#ffd45a'):null;
  if(A.p.ox<-18&&V.p.dg&&!calm){x.globalAlpha=.28;person(myLook(),Object.assign({},A.p,{ox:A.p.ox*.45}),PX,gy,1,SP,{noShadow:1});x.globalAlpha=1}
  person(k,A.f,FX,gy,-1,sf,{ph:2,glow});if(screen==='end'){for(let i=0;i<3;i++)person(LOOK[[1,2,4][i]],Object.assign({},A.f,{hop:Math.abs(Math.sin(perf*.005+i*1.3))*12}),[196,350,40][i],gy-16,i===2?1:-1,1.05,{ph:i})}
  person(myLook(),A.p,PX,gy,1,SP,{});
  if(s&&(s.p.umb||V.p.umb>0)&&s.P.h.brolly){V.p.umb-=dt;const g=V.p.umb>0?1.25:.55;x.save();x.translate(PX+A.p.ox-24,gy-176-A.p.hop+Math.sin(perf*.003)*4);x.scale(g,g);F('#ffd45a',()=>{x.arc(0,0,24,3.14,TAU);x.lineTo(24,0)});L('#7c4a1c',3,0,-26,0,18);x.restore()}
  if(s&&s.p.mirror>0){x.globalAlpha=.4+Math.sin(perf*.02)*.1;C('#b9f0ff',6,PX,gy-78,74);x.globalAlpha=1}
  if(f&&f.gd&&f.st==='gap'&&s.mode==='fight'){x.globalAlpha=V.f.clink>0?.95:.5;V.f.clink-=dt;C('#e8f2f7',7,FX-14,gy-84,58,2.3,4);x.globalAlpha=1}
  if(f&&f.st==='down')for(let i=0;i<4;i++){const w=perf*.005+i*TAU/4;x.save();x.translate(FX+Math.cos(w)*40,gy-(FOES[foe].boss?218:186)+Math.sin(w)*10);x.rotate(w);P('#ffd45a',0,-9,3,-3,9,0,3,3,0,9,-3,3,-9,0,-3,-3);x.restore()}
  if(V.bolt>0){V.bolt-=dt;const X=FX-20;L('#fff',9,X-30,gy-420,X+10,gy-300,X-16,gy-280,X+18,gy-170,X-8,gy-160,X,gy-60);L('#ffe36b',4,X-30,gy-420,X+10,gy-300,X-16,gy-280,X+18,gy-170,X-8,gy-160,X,gy-60)}
  if(s)cue();drawParts(dt);
  if(hatFly){const h=hatFly;h.t+=dt;const u=cl(h.t/1.15,0,1),X=lerp(h.x,PX+4,u),Y=lerp(h.y,gy-212,u)-Math.sin(u*3.14)*150;x.save();x.translate(X,Y+(u===1?Math.sin(perf*.006)*4:0));x.rotate(u<1?-u*TAU*2:0);x.scale(1.25,1.25);HATS[foeLook()[3]](foeLook()[4],foeLook()[5],perf*.001);x.restore();if(u===1&&!h.d){h.d=1;snd('reward',6);burst(PX,gy-215,18,['#ffd45a','#fff'],220,'s',200,.5)}}
  drawTexts(dt);x.restore();ambient(a,dt,1);drawBubble(dt);
  if(flash>.01&&!calm){x.globalAlpha=flash;x.fillStyle=flashC;x.fillRect(-O,0,vw,vh);x.globalAlpha=1}
  if(s&&screen==='fight'&&s.p.hp<s.p.max*.25&&s.mode==='fight'){x.globalAlpha=.32;x.lineWidth=16;x.strokeStyle='#d94f38';x.strokeRect(-O,0,vw,vh);x.globalAlpha=1}}
function frame(now){const n=Page.innerWidth+'x'+Page.innerHeight+'x'+(devicePixelRatio||1);if(n!==seen){seen=n;size()}
  perf+=Math.min(50,Math.max(0,now-(frame.p||now)));frame.p=now;let dt=advance(Math.max(now,last))||0;const rd=Math.min(.05,Math.max(0,(now-(frame.q||now))/1000));frame.q=now;if(paused){draw(0);requestAnimationFrame(frame);return}dt=rd;
  if(endT>0){endT-=rd;if(endT<=0)result()}
  shake=Math.max(0,shake-rd*1.1);flash=Math.max(0,flash-rd*1.9);cheer=Math.max(0,cheer-rd);const slow=s&&live&&s.slow>0&&s.slowK<.35||V.slowEnd>0;V.slowEnd-=rd;zoom+=((slow?1:0)-zoom)*(1-Math.exp(-(slow?18:5)*rd));dark+=((slow?1:0)-dark)*(1-Math.exp(-(slow?20:7)*rd));gy+=(gyT-gy)*(1-Math.exp(-9*rd));
  if(V.tipT>0&&!tut&&(V.tipT-=rd)<=0)tip('');$('tip').style.top=(screen==='fight'?73:70)+'%';animate(rd);hud();draw(rd);music();requestAnimationFrame(frame)}
/* START: straight into a duel the first time, otherwise the hub. */
function boot(){storm=false;mode='normal';const n=nextFoe(v);foe=n<0?0:n;size();if(!v.beat[0]&&!v.st.wins){tut=1;start();const ty=Math.max(gy-300,152);}else{tut=0;hub()}setTitle();last=performance.now()}
boot();requestAnimationFrame(frame);


/* own.js */
// Duel for Rain: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,turn=0,lead=.06,ring0=-1;
const nextShow=()=>{foe=[0,4,2,3][turn++%4];start()};
Page.own({
 save(){if(Page.showing)return;/* a win is written down a moment after it is shown. Leaving in between must not lose it */if(endT>0&&s&&s.mode!=='fight'){endT=0;result()}save()},
 back(){/* a breath before it goes on, like after its own pause */if(screen==='fight'&&s&&!paused)s.hold=Math.max(s.hold||0,.7)},
 quick:true, // it is played to a beat
 button:'#mute',
 muted:()=>v.opt.mute,
 still:()=>screen!=='fight'||paused,
 rest:()=>screen==='fight'?paused?90:0:ui.querySelector('.sheet')?90:0,
 tell:()=>`${Object.keys(v.beat).length} of ${FOES.length} rivals beaten, ${v.st.wins} duels won. ${screen==='fight'&&s?`In a duel with ${FOES[foe].n} now: they have ${Math.ceil(s.p.hp)} health, the rival ${Math.ceil(s.f.hp)}.`:`Between duels, in ${AREAS[FOES[foe].a].n}.`}`,
 // it parries as the ring closes, slips the violet swings, strikes back, and goes on to the next rival of the first village
 show:{
  start(){kept=v;v=newSave();v.opt=kept.opt;v.seen={c:9,d:9,t:9,x:9,s:9,f:9,fl:9};tut=0;storm=false;mode='normal';turn=0;nextShow();s.f.t=.5},
  step(){if(screen!=='fight'||!s||s.mode!=='fight'&&endT<.15){nextShow();return}if(s.mode!=='fight')return;const f=s.f,p=s.p;
   if(f.st==='wind'||f.st==='grace'){if(ring0!==f.id){ring0=f.id;/* mostly dead on, now and then only a block */lead=p.hp>50&&Math.random()<.2?.17:.05}const left=(f.w-f.e)/foeSpeed(s);if(f.k==='f')return;if(f.k==='x'||f.k==='s'){if(left<.1&&p.st!=='dodge')doSwipe(f.k==='s'?'up':'back')}else if(left<lead&&p.st!=='guard'&&p.st!=='whiff')doPress();return}
   if(p.gauge>=100&&f.st!=='talk')doArt();else if(p.st==='idle'&&p.buf<=0&&f.st!=='talk')doPress()},
  // somebody new stays in this yard and meets the first rival. Anybody else is back where they were
  end(){const first=!kept.beat[0]&&!kept.st.wins,a=A.p,b=A.f,mine=screen==='fight'&&foe===0;v=kept;kept=null;endT=shake=zoom=flash=cheer=0;V.slowEnd=0;s=null;
   if(!first){boot();return}foe=0;tut=1;start();A.p=a;if(mine)A.f=b;s.f.t=1.6;setTitle()}
 }
});

}