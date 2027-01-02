/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page, no clock, no chance but the seeded one. Runs alone in Node. */
const DT=1/120;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* the four ways of going. n: slots in one stride. pat: which of them are hooves. rate: slots a second. len: how far a slot goes. */
const GAIT={
 w:{n:4,pat:'xxxx',rate:1.85,len:46,name:'walk'},
 t:{n:2,pat:'xx',rate:2.45,len:84,name:'trot'},
 c:{n:4,pat:'xxx.',rate:3.7,len:70,name:'canter'},
 g:{n:6,pat:'xxxx..',rate:5.2,len:64,name:'gallop'}
};
const STEPS='wtcg';

/* the seven caves. close: how near to the hoof a tap must be, in seconds. herd: how many must run with you for the second hand. */
const CAVE=[
 {id:'mouth',name:'The Mouth',close:.15,herd:2},
 {id:'echo',name:'The Hall That Answers',close:.14,herd:3},
 {id:'water',name:'The Drip',close:.135,herd:3},
 {id:'bones',name:'The Bridge of Bones',close:.13,herd:4},
 {id:'bats',name:'The Ten Thousand Bats',close:.125,herd:4},
 {id:'deep',name:'The Red Deep',close:.12,herd:5},
 {id:'stars',name:'The Ceiling of Stars',close:.115,herd:5},
 {id:'last',name:'The Last Wall',close:.15,herd:0}
];

/* the rides. g: the gaits in it. f: what comes along. meet: the horse that waits at the end. dare: what the third hand asks. */
const RIDE=[
 {c:0,name:'Get Up',g:'wt',f:'',len:34,dare:'row12'},
 {c:0,name:'Down to the Grass',g:'wt',f:'n',len:44,dare:'row20'},
 {c:0,name:'The First Crack',g:'wt',f:'jj',len:50,dare:'jump'},
 {c:0,name:'Somebody Red',g:'wtc',f:'jn',len:50,meet:1,dare:'true'},
 {c:0,name:'All the Way Back',g:'wtc',f:'rjr',len:58,dare:'turn'},
 {c:1,name:'Say It Again',g:'wt',f:'ee',len:54,dare:'echo'},
 {c:1,name:'Two Voices',g:'wtc',f:'ern',len:60,dare:'row30'},
 {c:1,name:'The Stag\'s Turn',g:'tc',f:'dje',len:62,with:'stag',dare:'duet'},
 {c:1,name:'Nobody Shouted',g:'wtc',f:'eje',len:62,meet:2,dare:'echo'},
 {c:1,name:'Hunger Has Paws',g:'tc',f:'lnr',len:62,dare:'lion'},
 {c:2,name:'Wet to the Knees',g:'wt',f:'ss',len:58,dare:'swim'},
 {c:2,name:'Raindrop, Raindrop',g:'wtc',f:'sjn',len:64,dare:'true'},
 {c:2,name:'The Crane Knows a Way',g:'tc',f:'dsr',len:64,with:'crane',dare:'duet'},
 {c:2,name:'Under the Under',g:'wtc',f:'sej',len:66,meet:3,dare:'swim'},
 {c:2,name:'First Thunder',g:'tcg',f:'snj',len:66,dare:'row40'},
 {c:3,name:'Mind the Ribs',g:'tc',f:'jjj',len:62,dare:'jump'},
 {c:3,name:'Something\'s Shoulder',g:'wtc',f:'jrjn',len:66,dare:'true'},
 {c:3,name:'The Ibex Goes First',g:'tcg',f:'djj',len:68,with:'ibex',dare:'duet'},
 {c:3,name:'A Pale One',g:'tcg',f:'jejr',len:68,meet:4,dare:'jump'},
 {c:3,name:'It Followed Us',g:'tcg',f:'jlnj',len:70,dare:'lion'},
 {c:4,name:'Lights Out',g:'wtc',f:'bnb',len:66,dare:'row40'},
 {c:4,name:'Ceiling Falling Up',g:'tcg',f:'brj',len:68,dare:'turn'},
 {c:4,name:'The Bull in the Dark',g:'tcg',f:'dbn',len:70,with:'bull',dare:'duet'},
 {c:4,name:'Two Eyes',g:'wtc',f:'bej',len:70,meet:5,dare:'true'},
 {c:4,name:'Four Eyes',g:'tcg',f:'lbrl',len:74,dare:'lion'},
 {c:5,name:'Warm Stone',g:'tcg',f:'jnr',len:68,up:1,dare:'row50'},
 {c:5,name:'Older Than Fire',g:'tcg',f:'djsn',len:72,up:1,with:'mammoth',dare:'duet'},
 {c:5,name:'The One Who Waits',g:'wcg',f:'ejrb',len:72,up:1,meet:6,dare:'echo'},
 {c:5,name:'The Red River',g:'tcg',f:'sjlj',len:76,up:1,dare:'swim'},
 {c:5,name:'Do Not Look Back',g:'cg',f:'lrjl',len:78,up:1,dare:'lion'},
 {c:6,name:'Out of the Ground',g:'tcg',f:'jnjr',len:72,dare:'jump'},
 {c:6,name:'The Bear Turns Over',g:'tcg',f:'desj',len:76,with:'bear',dare:'duet'},
 {c:6,name:'Very Small, Very High',g:'wcg',f:'erbj',len:78,meet:7,dare:'true'},
 {c:6,name:'Everybody',g:'tcg',f:'jlrsnj',len:88,all:1,dare:'row60'}
];
const ENDING=RIDE.length;
const DARE={row:'in a row',jump:'Every leap clean',turn:'Every turn on time',true:'Six in ten dead on',echo:'Give the echo back',duet:'Keep up with it',lion:'Never let it touch us',swim:'Swim without splashing'};
const BEASTS={stag:'The Stag',crane:'The Crane',ibex:'The Ibex',bull:'The Old Bull',mammoth:'The Mammoth',bear:'The Bear'};

/* earth to paint with. The first four are there from the start. */
const EARTH=[
 {id:'ochre',name:'Red earth',c:'#b3522a'},{id:'soot',name:'Soot',c:'#2b211d'},{id:'gold',name:'Yellow earth',c:'#d0983c'},{id:'chalk',name:'Chalk',c:'#eadfc6'},
 {id:'rust',name:'Rust',c:'#8a3218'},{id:'clay',name:'Pale clay',c:'#c9a27c'},{id:'umber',name:'River mud',c:'#6b4a30'},{id:'plum',name:'Plum stone',c:'#6d3a4c'},
 {id:'moss',name:'Green stone',c:'#6f8450'},{id:'ember',name:'Ember',c:'#e2682a'},{id:'smoke',name:'Smoke',c:'#8c8578'},{id:'blue',name:'The blue one',c:'#4a7f9e'}
];
const MARKS=[{id:'none',name:'Plain'},{id:'spots',name:'Spots'},{id:'socks',name:'Socks'},{id:'stripes',name:'Stripes'},{id:'hand',name:'A hand'},{id:'moons',name:'Moons'},{id:'saddle',name:'Dark back'},{id:'dapple',name:'Snowed on'},{id:'rings',name:'Rings'}];
/* things for the pouch. One at a time goes along. */
const CHARM=[
 {id:'thread',name:'Red thread',say:'Nobody leaves the herd for one missed beat.'},
 {id:'flint',name:'Flint',say:'Every fifth beat dead on calls a horse a little sooner.'},
 {id:'shell',name:'Shell',say:'The echo leaves its marks where you can see them.'},
 {id:'tooth',name:'Bear\'s tooth',say:'The lion keeps further off.'},
 {id:'feather',name:'Owl feather',say:'You see twice as far in the dark.'},
 {id:'tusk',name:'Tusk',say:'Letting go for a leap may be late, or early.'},
 {id:'pebble',name:'Flat pebble',say:'One horse runs with you from the start.'},
 {id:'whistle',name:'Bone whistle',say:'It joins in when the herd is big. That is all it does.'}
];
const FINDS=[...EARTH.slice(4).map(e=>'e:'+e.id),...MARKS.slice(1).map(m=>'m:'+m.id),...CHARM.map(c=>'c:'+c.id)];

/* the horses. like: the gait it loves. fear: what it does not. gift: what it does for you once it trusts you (2 of 5). tempo: how quickly it likes to go.
   got: 0 at once, m: met on a ride, h12: twelve hands on the wall, end. body: long, tall, neck, belly, head */
const HORSE=[
 {id:'soot',name:'Soot',coat:'ochre',mane:'soot',mark:'none',belly:'gold',body:[1,1,1,1,1],like:'t',fear:'dark',gift:'steady',tempo:1,got:0,say:'Was lying down when you came. Got up.'},
 {id:'rust',name:'Hazel',coat:'rust',mane:'soot',mark:'socks',belly:'ochre',body:[1.02,1.04,1.05,.92,.98],like:'c',fear:'echo',gift:'spring',tempo:1.05,got:'m',say:'Bites the word "whoa" in half.'},
 {id:'button',name:'Button',coat:'gold',mane:'umber',mark:'none',belly:'chalk',body:[.86,.84,.9,1.12,1.08],like:'t',fear:'water',gift:'friend',tempo:1.04,got:'m',say:'Everybody\'s cousin.'},
 {id:'drizzle',name:'Drizzle',coat:'smoke',mane:'soot',mark:'dapple',belly:'chalk',body:[1.02,.98,1.02,1.02,1],like:'w',fear:'lion',gift:'swim',tempo:.95,got:'m',say:'Was born wet and saw no reason to change.'},
 {id:'chalk',name:'Pale Annie',coat:'chalk',mane:'clay',mark:'none',belly:'chalk',body:[1.05,1.06,1.12,.94,.95],like:'c',fear:'leap',gift:'light',tempo:1,got:'m',say:'You can see her with the fire out.'},
 {id:'midnight',name:'Nobody',coat:'soot',mane:'soot',mark:'moons',belly:'umber',body:[1.04,1.03,1.04,1,1],like:'g',fear:'turn',gift:'brave',tempo:1.05,got:'m',say:'Who is there? Nobody. Good horse.'},
 {id:'ember',name:'Old Cinder',coat:'plum',mane:'ember',mark:'saddle',belly:'rust',body:[1.1,1.02,1,1.1,1.08],like:'w',fear:'none',gift:'elder',tempo:.94,got:'m',say:'Has done all this before. Twice.'},
 {id:'speck',name:'Speck',coat:'chalk',mane:'soot',mark:'spots',belly:'chalk',body:[.8,.8,.86,1.05,1.14],like:'g',fear:'none',gift:'blaze',tempo:1.07,got:'m',say:'Painted last, very high up, by someone on tiptoe.'},
 {id:'bramble',name:'Bramble',coat:'umber',mane:'soot',mark:'stripes',belly:'clay',body:[.96,.95,.92,1.08,1.04],like:'t',fear:'echo',gift:'sure',tempo:.98,got:'h10',say:'Full of burrs and opinions.'},
 {id:'honey',name:'Dame Honey',coat:'gold',mane:'chalk',mark:'socks',belly:'chalk',body:[1.06,1.02,1.08,1.05,.96],like:'w',fear:'dark',gift:'luck',tempo:.96,got:'h22',say:'Walks as if being watched. Is.'},
 {id:'flick',name:'Flick',coat:'ember',mane:'rust',mark:'blaze',belly:'gold',body:[.98,1.08,1.1,.84,.92],like:'g',fear:'water',gift:'wheel',tempo:1.08,got:'h36',say:'Turned round to see its own tail. Still turning.'},
 {id:'mossy',name:'Uncle Moss',coat:'moss',mane:'umber',mark:'none',belly:'clay',body:[1.08,.92,.9,1.2,1.12],like:'w',fear:'leap',gift:'ear',tempo:.93,got:'h50',say:'Stood still so long that he went green.'},
 {id:'bluebell',name:'The Blue One',coat:'blue',mane:'chalk',mark:'rings',belly:'smoke',body:[1.02,1.05,1.08,.96,.97],like:'c',fear:'none',gift:'warm',tempo:1.01,got:'h68',say:'Nobody knows where they got the blue.'},
 {id:'first',name:'Yours',coat:'ochre',mane:'soot',mark:'hand',belly:'gold',body:[1,1,1,1,1.05],like:'t',fear:'none',gift:'steady',tempo:1,got:'end',say:'You made this one.'}
];
const GIFT={
 steady:{name:'Steady',say:'Forgives the first missed beat of every stretch.'},spring:{name:'Springy',say:'Leaps well even when you let go badly.'},friend:{name:'Friendly',say:'Others join sooner.'},
 swim:{name:'Swimmer',say:'Swims however you hold on.'},light:{name:'Glows',say:'Lights up the dark.'},brave:{name:'Brave',say:'The lion thinks twice.'},elder:{name:'Respected',say:'Two horses come along from the start.'},
 blaze:{name:'Wild',say:'Thunder lasts twice as long.'},sure:{name:'Sure-footed',say:'Extra taps do no harm.'},luck:{name:'Nosy',say:'Looks into every hole in the wall.'},wheel:{name:'Quick on the turn',say:'Turns by itself at the end of a wall.'},
 ear:{name:'Good ears',say:'Hears the echo for you, and shows you where.'},warm:{name:'Close to you',say:'More of your beats count as dead on.'}
};
const TRUST=[12,34,66,110,170];
const FEAR={dark:'the dark',echo:'echoes',water:'water',lion:'the lion',leap:'big gaps',turn:'corners',none:'nothing at all'};

/* what is saved */
const freshBook=()=>({v:1,at:0,done:[],hands:{},tries:{},horses:{soot:{t:0}},lead:'soot',foals:[],nf:0,rides:0,warm:1,own:[],charm:'',beasts:[],dry:0,bias:0,beat:1,seen:{},end:0,night:0,best:0,row:0,mute:0,seed:0,sum:{w:0,t:0,c:0,g:0},like:'',paint:{}});
const horseOf=(B,id)=>{const f=B.foals.find(f=>f.id===id);const h=f||HORSE.find(h=>h.id===id)||HORSE[0];const p=B.paint[h.id],k=h.id==='first'&&B.like?{like:B.like}:0;return p||k?{...h,...p,...k}:h};
const trustOf=(B,id)=>{const f=B.foals.find(f=>f.id===id);return f?f.t:(B.horses[id]||{t:0}).t};
const levelOf=t=>{let n=0;while(n<5&&t>=TRUST[n])n++;return n};
const herdOf=B=>[...HORSE.filter(h=>B.horses[h.id]).map(h=>h.id),...B.foals.map(f=>f.id)];
const handsOf=B=>{let n=0;for(const k in B.hands){const h=B.hands[k];n+=(h&1)+(h>>1&1)+(h>>2&1)}return n};
const num=(x,a,b,d)=>typeof x==='number'&&isFinite(x)?clamp(x,a,b):d;
/* the gait you drummed most, each weighed by how often it comes */
const mostly=B=>[...STEPS].sort((a,b)=>B.sum[b]*{w:1.4,t:1,c:1,g:1.2}[b]-B.sum[a]*{w:1.4,t:1,c:1,g:1.2}[a])[0];
const mend=o=>{const B=freshBook();if(!o||typeof o!=='object'||o.v!==1)return B;
 const ints=(a,m)=>Array.isArray(a)?[...new Set(a.filter(x=>Number.isInteger(x)&&x>=0&&x<m))]:[];
 B.done=ints(o.done,ENDING);let n=0;while(B.done.includes(n))n++;B.at=Math.round(num(o.at,0,n,n));
 if(o.hands&&typeof o.hands==='object')for(let i=0;i<ENDING;i++)if(B.done.includes(i))B.hands[i]=Math.round(num(o.hands[i],0,7,1))|1;else if(i===n&&o.hands[i])B.hands[i]=Math.round(num(o.hands[i],0,7,0)); /* a ride whose horse stayed shy keeps its hands too */
 if(o.tries&&typeof o.tries==='object')for(let i=0;i<ENDING;i++)if(o.tries[i])B.tries[i]=Math.round(num(o.tries[i],0,99,0));
 if(o.horses&&typeof o.horses==='object')for(const h of HORSE)if(o.horses[h.id])B.horses[h.id]={t:num(o.horses[h.id].t,0,9999,0)};
 const E=id=>EARTH.some(e=>e.id===id),M=id=>id==='blaze'||MARKS.some(m=>m.id===id);
 if(Array.isArray(o.foals))for(const f of o.foals.slice(0,40)){if(!f||typeof f!=='object'||!/^f\d+$/.test(f.id)||B.foals.some(x=>x.id===f.id))continue;B.foals.push({id:f.id,name:String(f.name||'Foal').slice(0,14),coat:E(f.coat)?f.coat:'ochre',mane:E(f.mane)?f.mane:'soot',belly:E(f.belly)?f.belly:'gold',mark:M(f.mark)?f.mark:'none',body:[0,1,2,3,4].map(i=>num(f.body&&f.body[i],.7,1.3,1)),like:GAIT[f.like]?f.like:'t',fear:FEAR[f.fear]?f.fear:'none',gift:GIFT[f.gift]?f.gift:'steady',tempo:num(f.tempo,.85,1.15,1),t:num(f.t,0,9999,0),age:Math.round(num(f.age,0,999,0)),of:Array.isArray(f.of)?f.of.slice(0,2).map(x=>String(x).slice(0,14)):['?','?']})}
 B.nf=Math.round(num(o.nf,0,1e6,0));for(const f of B.foals)B.nf=Math.max(B.nf,+f.id.slice(1)+1);
 B.lead=herdOf(B).includes(o.lead)?o.lead:'soot';B.rides=Math.round(num(o.rides,0,1e6,0));B.warm=Math.round(num(o.warm,0,9,1));
 if(Array.isArray(o.own))B.own=FINDS.filter(f=>o.own.includes(f));B.charm=B.own.includes('c:'+o.charm)?o.charm:'';if(Array.isArray(o.beasts))B.beasts=Object.keys(BEASTS).filter(b=>o.beasts.includes(b));
 B.dry=Math.round(num(o.dry,0,9,0));B.bias=num(o.bias,-.09,.09,0);B.beat=num(o.beat,.88,1.12,1);if(o.seen&&typeof o.seen==='object')for(const k of ['tap','hold','turn','rest','herd','foal'])if(o.seen[k])B.seen[k]=1;
 B.end=o.end&&B.done.length===ENDING?1:0;if(B.end)B.horses.first=B.horses.first||{t:0};B.night=Math.round(num(o.night,0,1e6,0));B.best=Math.round(num(o.best,0,99,0));B.row=Math.round(num(o.row,0,1e6,0));B.mute=o.mute?1:0;B.seed=Math.round(num(o.seed,0,2e9,0));
 if(o.sum)for(const g of STEPS)B.sum[g]=num(o.sum[g],0,1e9,0);if(B.end)B.like=GAIT[o.like]?o.like:mostly(B);
 if(o.paint&&typeof o.paint==='object')for(const id of herdOf(B)){const p=o.paint[id];if(p&&typeof p==='object'){const q={};for(const k of ['coat','mane','belly'])if(E(p[k]))q[k]=p[k];if(M(p.mark))q.mark=p.mark;B.paint[id]=q}}
 return B};

/* a ride is laid out as slots, all the same length within a gait, and beats that sit on some of them */
const layOut=(R,B,seed)=>{
 const r=rnd(seed),slot=[],beat=[],secs=[],C=CAVE[R.c];let u=0,secN=0,time=0;
 const put=(g,pat,o={})=>{const G=GAIT[g],k=o.rate||1;for(let j=0;j<pat.length;j++){const i=slot.length,ch=pat[j];slot.push({g,n:G.n,k:j%G.n,u,len:G.len,rate:G.rate*k,s:o.s||0});
   if(ch==='x'||ch==='f'||ch==='o')beat.push({i,kind:'tap',st:0,faint:ch==='f'?1:0,call:ch==='o'?1:0,s:o.s||0,g});u+=G.len;time+=1/(G.rate*k)}};
 const sec=(kind,o={})=>{secs.push({id:++secN,kind,from:slot.length,to:0,hit:0,all:0,...o});return secN},shut=()=>{secs[secs.length-1].to=slot.length};
 const gs=[...R.g],lvl=R.c+(R.lvl||0);let gi=0,up=1;const speed=()=>1+(R.up?.1*clamp(time/R.len,0,1):0);
 const vary=(g,n)=>{const p=GAIT[g].pat;let s='';for(let k=0;k<n;k++){let q=p;if(lvl>=2&&k%4===3&&r()<.3+lvl*.05){if(g==='w')q='x.xx';else if(g==='c')q=r()<.5?'x.x.':'xx..';else if(g==='g')q='xx.x..'}if(g==='t'&&lvl>=1&&k%4===3&&r()<.55)q='x.';s+=q}return s};
 const phrase=(g,secs0,o={})=>{const G=GAIT[g],n=Math.max(2,Math.round(secs0*G.rate/G.n));put(g,vary(g,n),{rate:speed(),...o})};
 const leap=g=>{const G=GAIT[g==='w'?'t':g],gg=g==='w'?'t':g,L=Math.round(.85*G.rate),A=Math.round((.62+.05*R.c)*G.rate),id=sec('leap',{gap:A}),at=slot.length;put(gg,'.'.repeat(L+A),{rate:speed(),s:id});beat.push({i:at,kind:'hold',len:L,air:A,st:0,s:id,g:gg});shut()};
 const wheel=g=>{const id=sec('turn'),at=slot.length+2;put('t','....',{rate:speed(),s:id});beat.push({i:at,kind:'turn',st:0,s:id,g:'t'});shut()};
 const swim=n=>{const id=sec('swim');for(let k=0;k<n;k++){const L=k%2?2:3,at=slot.length;put('t','.'.repeat(L+1),{rate:speed(),s:id});beat.push({i:at,kind:'hold',len:L,air:0,st:0,s:id,g:'t'})}shut()};
 const CALL=['x.x.xxx.','x.xxx.x.','xx.xx.x.','x..xx.x.','xxx.xx..','x.xx.xx.','xx.x.xx.'];
 const echo=(n,who)=>{const id=sec(who?'meet':'echo',{who});for(let k=0;k<n;k++){const p=who?{w:'x.x.x.x.',t:'xx..xx..',c:'xxx.xxx.',g:'xxxx.xx.'}[who.like]:CALL[Math.floor(r()*Math.min(CALL.length,3+lvl))],kk=who&&who.like==='g'?1.05:1;
   put('t',p.replace(/x/g,'o'),{rate:kk,s:id});put('t',p.replace(/x/g,'f'),{rate:kk,s:id})}shut()};
 const duet=()=>{const id=sec('duet',{who:R.with});const P=['x.x.','x.xx','xx.x','x.x.'];for(let k=0;k<6;k++)put('t',P[(k+lvl)%4],{rate:1.12*speed(),s:id});shut()};
 const lion=()=>{const id=sec('lion');phrase(gs.includes('g')&&r()<.7?'g':'c',7+lvl*.5,{s:id});if(lvl>2)phrase('c',4,{s:id});shut()};
 const dark=()=>{const id=sec('dark');phrase('t',4,{s:id});phrase(gs[gs.length-1]==='g'?'c':gs[gs.length-1],6,{s:id});shut()};
 const niche=g=>{const id=sec('niche');phrase(g==='w'?'t':g,5,{s:id});shut()};
 put(gs[0],gs[0]==='w'?'....':gs[0]==='t'?'..':'....');phrase(gs[0],R.first?9:gs[0]==='w'?6:5);
 const fs=[...R.f],room=(R.len-14)/(fs.length+1);
 for(let k=0;k<=fs.length;k++){const until=6+room*(k+1);let guard=0;
  do{gi=clamp(gi+up,0,gs.length-1);if(gi===gs.length-1)up=-1;else if(gi<=(gs.length>2?1:0))up=1;phrase(gs[gi],5+r()*2)}while(time<until-4&&guard++<9);
  const f=fs[k],g=gs[gi];if(f==='j')leap(g);else if(f==='r')wheel(g);else if(f==='s')swim(4);else if(f==='e')echo(lvl>3?3:2);else if(f==='d')duet();else if(f==='l')lion();else if(f==='b')dark();else if(f==='n')niche(g)}
 if(R.meet){const h=HORSE[R.meet];phrase('w',3);echo(3,h);phrase(h.like,5)}else phrase(gs[gs.length-1],7);
 put('w','xxxx');put('w','....');
 for(let i=0;i<slot.length;i++){let a=0,n=0;for(let j=-2;j<=2;j++){const s=slot[i+j];if(s){a+=s.rate;n++}}slot[i].r=a/n} /* one gait goes over into the next, not from one beat to another */
 for(const b of beat)if(!b.call){const s=secs[b.s-1];if(s)s.all++}
 beat.sort((a,b)=>a.i-b.i);return {slot,beat,secs,time,end:slot.length-1,far:u}};

/* a new ride. o.ride: which one, or o.night: a long night made from the parts */
const nightRide=n=>{const r=rnd(n*7919+13),F='jrsedlbn';let f='';const k=5+Math.min(4,Math.floor(n/3));for(let i=0;i<k;i++){let c;do c=F[Math.floor(r()*F.length)];while(c===f[f.length-1]||(c==='d'||c==='n')&&f.includes(c));f+=c}const bs=Object.keys(BEASTS);return {c:Math.floor(r()*7),lvl:Math.min(4,Math.floor(n/4)),name:'Long Night '+(n+1),g:['tcg','wtcg','cg','tcg'][Math.floor(r()*4)],f,len:80+Math.min(40,n*3),up:n%2,with:bs[Math.floor(r()*6)],dare:'row'+(50+Math.min(70,n*5)),night:1}};
const start=(B,o={})=>{const night=o.night!==undefined,at=night?o.night:clamp(o.ride===undefined?B.at:o.ride,0,ENDING-1),R=night?nightRide(at):{...RIDE[at],first:at===0},T=layOut(R,B,o.seed||(night?at*31+7:at*101+5)),H=horseOf(B,B.lead),lv=levelOf(trustOf(B,B.lead)),gift=lv>=2?H.gift:'',ch=B.charm;
 const S={at,night,R,T,H,lv,gift,charm:ch,p:-.0001,m:1,like:H.tempo*mix(1,B.beat,Math.min(1,lv/4)),bias:B.bias,phase:'wait',t:0,dir:1,herd:[],warm:0,cool:0,row:0,bestRow:0,hit:0,dead:0,miss:0,stray:0,lost:0,lion:3,caught:0,blaze:0,most:0,ev:[],nb:0,down:null,cnt:0,rate:0,slip:0,sum:{w:0,t:0,c:0,g:0},found:null,met:null,joined:null,forgave:-1,first:at===0&&!night&&!B.done.includes(0),teach:{hold:!B.seen.hold,turn:!B.seen.turn},B,rise:0,five:0,asleep:0};
 if(S.first){S.asleep=1;S.phase='sleep'}
 const n=(gift==='elder'?2:0)+(ch==='pebble'?1:0)+(R.all?3:0);for(let i=0;i<n;i++)join(S,1);
 S.max=R.all?8:6;S.find=pickFind(B,rnd(B.seed+B.rides*977+at*13));return S};
/* what is in the hole in the wall: anything not found yet, all equally likely */
const pickFind=(B,r)=>{const left=FINDS.filter(f=>!B.own.includes(f));return left.length?left[Math.floor(r()*left.length)]:null};
const join=(S,quiet)=>{if(S.herd.length>=(S.max||6))return;const own=herdOf(S.B).filter(id=>id!==S.B.lead&&!S.herd.some(h=>h.id===id));const k=S.herd.length,q={id:own.length?own[(S.B.rides+k*3)%own.length]:'wild'+k,n:k,t:0,out:0};S.herd.push(q);S.most=Math.max(S.most,S.herd.length);if(!quiet)S.ev.push({k:'join',n:S.herd.length,id:q.id})};
const leave=S=>{const q=S.herd.pop();if(q){S.lost++;S.ev.push({k:'leave',id:q.id,n:S.herd.length})}};

const slotAt=(S,p)=>S.T.slot[clamp(Math.floor(p),0,S.T.end)];
const whereIs=(S,p)=>{const s=slotAt(S,p),i=clamp(Math.floor(p),0,S.T.end);return s.u+(p-i)*s.len};
const secAt=(S,p)=>{const s=slotAt(S,p);return s.s?S.T.secs[s.s-1]:null};
const afraid=S=>{if(S.lv>=3)return false;const s=secAt(S,S.p+1),f=S.H.fear;return !!s&&(f==='dark'&&s.kind==='dark'||f==='echo'&&s.kind==='echo'||f==='water'&&s.kind==='swim'||f==='lion'&&s.kind==='lion'||f==='leap'&&s.kind==='leap'||f==='turn'&&s.kind==='turn')};
const closeOf=(S,rate)=>Math.min(CAVE[S.R.c].close*(S.first?1.25:1)*(afraid(S)?.8:1),.48/rate);
const deadOn=S=>(S.first?.075:.06)-S.R.c*.002+(S.gift==='warm'?.018:0);

const good=(S,b,q)=>{b.st=1;b.q=q;S.hit++;if(q===2)S.dead++;S.row++;S.bestRow=Math.max(S.bestRow,S.row);S.cool=0;S.sum[b.g]++;const s=b.s&&S.T.secs[b.s-1];if(s)s.hit++;
 S.warm+=(q===2?1:q===1?.75:.45)*(S.H.like===b.g?1.15:1);if(q===2&&S.charm==='flint'&&++S.five%5===0)S.warm+=2;const need=(S.gift==='friend'?8:10)+S.herd.length*1.2;
 if(S.warm>=need){if(S.herd.length<S.max){S.warm=0;join(S)}else if(S.blaze<=0){S.warm=0;S.blaze=S.gift==='blaze'?14:7;S.ev.push({k:'blaze'})}else S.warm=need}
 if(s&&s.kind==='lion'&&S.row%6===0)S.lion=Math.min(S.charm==='tooth'||S.gift==='brave'?4.5:3,S.lion+1)};
const bad=(S,b,why)=>{if(b)b.st=-1;const s=b&&b.s?S.T.secs[b.s-1]:null,here=b?b.s:0;
 if(S.gift==='steady'&&S.forgave!==here&&why==='miss'){S.forgave=here;S.ev.push({k:'forgive'});return}
 S.miss++;S.cool++;S.row=0;if(S.blaze>0)S.blaze=0;S.warm-=S.first?0:2.2;
 if(S.warm<0){if(S.herd.length&&!(S.charm==='thread'&&S.cool<2)){leave(S);S.warm=5}else S.warm=0}
 if(s&&s.kind==='lion'){S.lion-=1;if(S.lion<=0){S.caught++;leave(S);leave(S);S.lion=2;S.ev.push({k:'claw'})}}S.ev.push({k:'miss',why,b})};

/* a tap. lag: how long ago the finger came down, in seconds. Judged against the hoof nearest to it that is still to come down. */
const press=(S,lag=0)=>{const keep={warm:S.warm,herd:S.herd.slice(),row:S.row,bestRow:S.bestRow,hit:S.hit,dead:S.dead,m:S.m,slip:S.slip,bias:S.bias,miss:S.miss,stray:S.stray,blaze:S.blaze,lion:S.lion,five:S.five,most:S.most,lost:S.lost,rise:S.rise,phase:S.phase,cool:S.cool,caught:S.caught,forgave:S.forgave};S.down={keep,b:null,sum:null};S.cool=0;
 if(S.phase==='sleep'){S.rise++;const n=S.t;S.beats=(S.beats||[]).concat(n);S.ev.push({k:'rise',n:S.rise});if(S.rise>=3){const a=S.beats,iv=(a[a.length-1]-a[a.length-3])/2;S.m=clamp(1/iv/GAIT.w.rate,.9,1.12);S.phase='ride';S.p=0;S.first=1}return}
 if(S.phase==='wait'){S.phase='count';S.cnt=0;S.goal=4;S.ev.push({k:'count',n:0});return}
 if(S.phase==='stand'){S.phase='count';S.cnt=0;S.goal=4;S.ev.push({k:'count',n:0});return}
 if(S.phase==='count'){S.ev.push({k:'free'});return}
 if(S.phase==='hush'){const b=S.hushed;S.phase='ride';if(b.kind==='hold'&&b.st===0){b.st=2;S.down.b=b;S.ev.push({k:'gather',b})}else if(b.kind==='turn'){S.phase='hush';S.down.turn=1}return}
 if(S.phase!=='ride')return;
 const v=S.rate*S.m,p=S.p-lag*v,win=closeOf(S,v);let best=null,bd=9;
 for(let k=S.nb;k<S.T.beat.length;k++){const b=S.T.beat[k];if(b.i-p>4)break;if(b.call||b.st)continue;if(b.kind==='turn'){if(p>b.i-2.3&&p<b.i+1.2){S.down.turn=1;S.down.b=b;return}continue}const d=(p-b.i)/v-S.bias*.8;if(Math.abs(d)<Math.abs(bd)){bd=d;best=b}}
 if(best&&Math.abs(bd)<=win){const a=Math.abs(bd),q=a<=deadOn(S)?2:a<=win*.68?1:0,raw=bd+S.bias*.8;S.bias=clamp(S.bias+(raw-S.bias)*.035,-.09,.09);S.m=clamp(S.m*(1-bd*v*.11),.86,1.15);S.slip-=bd*v*.2;S.down.b=best;S.down.g=best.g;
  if(best.kind==='hold'){best.st=2;best.pq=q;S.ev.push({k:'gather',b:best,q,d:bd})}else{good(S,best,q);S.ev.push({k:'hit',q,b:best,d:bd})}}
 else{const s=secAt(S,p);if(s&&(s.kind==='echo'||s.kind==='meet')&&S.T.beat.some(b=>b.call&&Math.abs(b.i-p)<.6)){S.ev.push({k:'free'});return} /* tapping along with the echo is no fault */
  S.stray++;if(S.gift!=='sure'){S.row=0;if(!S.first)S.warm=Math.max(-.5,S.warm-1.2)}S.ev.push({k:'stray'})}};
const letGo=(S,lag=0)=>{const D=S.down;S.down=null;if(!D||!D.b)return;const b=D.b;if(b.kind!=='hold'||b.st!==2)return;if(S.phase==='hush'){S.phase='ride';land(S,b,0);return}
 const v=S.rate*S.m,d=(S.p-lag*v-b.i-b.len)/v-S.bias*.5;land(S,b,d)};
const land=(S,b,d)=>{const s=S.T.secs[b.s-1],w=.17*(S.charm==='tusk'||S.gift==='spring'&&b.air?1.7:1)*(S.gift==='swim'&&!b.air?2.6:1)*(b.air?1:1.25),a=Math.abs(d);b.off=S.p;
 if(a<=w){good(S,b,a<w*.45&&b.pq!==0?2:1);S.warm+=1;S.ev.push({k:b.air?'leap':'glide',b,q:b.q,d})}else{bad(S,b,'hold');S.ev.push({k:b.air?'scramble':'splash',b,d})}};
const slide=(S,dir)=>{const D=S.down;if(!D||!D.turn)return false;if(dir!==-S.dir)return false;const b=S.phase==='hush'?S.hushed:D.b;if(!b||b.st)return false;D.turn=0;if(S.phase==='hush')S.phase='ride';good(S,b,Math.abs(S.p-b.i)<1.1?2:1);S.warm+=1;b.go=1;S.ev.push({k:'lean',b});return true};
/* the finger was taken away for a swipe: what it began is taken back, and everything stands still until the next touch */
const takeBack=(S,fresh)=>{const D=S.down;S.down=null;if(fresh&&D){Object.assign(S,D.keep);if(D.b){const s=D.b.s&&S.T.secs[D.b.s-1];if(D.b.st===1){if(s)s.hit--;S.sum[D.b.g]--}D.b.st=0;delete D.b.q;delete D.b.go;if(D.b.kind==='turn'&&D.b.up){D.b.up=0;S.dir=-S.dir}}S.ev.length=0;if(S.phase==='sleep'){S.beats=[];S.rise=0;return}if(S.phase==='wait')return}
 else if(D&&D.b&&D.b.kind==='hold'&&D.b.st===2)D.b.st=0;halt(S)};
const halt=S=>{if(S.phase==='ride'||S.phase==='count'||S.phase==='hush'){if(S.phase==='hush'&&S.hushed.kind==='turn'&&!S.hushed.st)S.teach.turn=true;const w=S.T.beat.find(b=>b.kind==='turn'&&!b.st&&S.p>b.i-2.3&&S.p<b.i+1.2);S.phase='stand';S.cool=0;S.held=1;const b=S.T.beat.find(b=>b.kind==='hold'&&b.st!==0&&S.p>=b.i-.5&&S.p<b.i+b.len+b.air)||S.T.beat.find(b=>b.kind==='hold'&&b.st===0&&S.p>=b.i-.6&&S.p<b.i+b.len);
  if(b&&b.st===2)b.st=0;if(b&&b.st===0)S.back=b.i-1;else S.back=b&&b.air?b.i+b.len+b.air-1:Math.floor(S.p);if(w)S.back=Math.min(S.back,w.i-2)}};

const step=S=>{S.t+=DT;for(const q of S.herd)q.t+=DT;
 if(S.phase==='stand'||S.phase==='count'){if(S.back!==undefined){S.p+=(S.back-S.p)*Math.min(1,DT*7)}if(S.phase==='stand')return;const a=slotAt(S,S.back||0).r*S.like,was=Math.floor(S.cnt);S.cnt+=DT*Math.min(a,3.2);if(Math.floor(S.cnt)>was&&S.cnt<S.goal)S.ev.push({k:'count',n:Math.floor(S.cnt)});if(S.cnt>=S.goal){S.phase='ride';S.p=S.back===undefined?0:S.back;S.back=undefined;S.held=0;S.cool=0;S.m=S.like;S.ev.push({k:'go'})}return}
 if(S.phase!=='ride')return;
 const s=slotAt(S,S.p);S.rate=s.r;const v=S.rate*S.m;let d=v*DT;if(S.slip){const e=S.slip*Math.min(1,DT*12);S.slip-=e;d+=e}const old=S.p;S.p+=Math.max(d,v*DT*.35);S.m+=(S.like-S.m)*DT*.22;
 if(S.blaze>0)S.blaze-=DT;if(!S.herd.length&&S.warm>0)S.warm-=DT*.05;
 const win=closeOf(S,v)*v;
 for(let k=S.nb;k<S.T.beat.length;k++){const b=S.T.beat[k];if(b.i>S.p+.5)break;
  if(b.call){if(b.st===0&&S.p>=b.i){b.st=1;S.ev.push({k:'call',b})}}
  else if(b.kind==='tap'){if(b.st===0&&S.p>b.i+win+S.bias*.8*v)bad(S,b,'miss')}
  else if(b.kind==='hold'){if(b.st===0&&S.teach.hold&&S.p>=b.i){S.p=b.i;S.phase='hush';S.hushed=b;S.ev.push({k:'hush',b});return}
   if(b.st===2&&S.teach.hold&&S.p>=b.i+b.len){S.p=b.i+b.len;S.phase='hush';S.hushed=b;S.ev.push({k:'hush2',b});S.teach.hold=false;return}
   if(b.st===0&&S.p>b.i+win*1.3)bad(S,b,'miss');if(b.st===2&&S.p>b.i+b.len+.3*v)land(S,b,S.gift==='swim'&&!b.air?.3:.6);if(b.air&&!b.up&&S.p>=b.i+b.len){b.up=1;if(b.st<0)S.ev.push({k:'hop',b})}}
  else if(b.kind==='turn'){if(b.st===0&&S.gift==='wheel'&&S.p>b.i-.4){good(S,b,2);b.go=1;S.ev.push({k:'lean',b})}
   if(b.st===0&&S.teach.turn&&S.p>=b.i-.2){S.p=b.i-.2;S.phase='hush';S.hushed=b;S.ev.push({k:'hush',b});S.teach.turn=false;return}
   if(b.st===0&&S.p>=b.i+.9){bad(S,b,'turn');b.go=1}if(b.go&&!b.up&&S.p>=b.i-.1){b.up=1;S.dir=-S.dir;S.ev.push({k:'turn',b})}}
 }
 while(S.nb<S.T.beat.length&&S.T.beat[S.nb].i+(S.T.beat[S.nb].len||0)+2.5<S.p)S.nb++;
 for(const q of S.T.secs){if(!q.on&&S.p>=q.from-1.5){q.on=1;if(q.kind==='lion')S.lion=S.charm==='tooth'||S.gift==='brave'?4.5:3;S.ev.push({k:'sec',s:q})}
  if(q.on===1&&S.p>=q.to+.2){q.on=2;const f=q.all?q.hit/q.all:1;q.f=f;
   if(q.kind==='niche'&&S.find&&!S.found&&(f>=.6||S.gift==='luck'||S.B.dry>=1)){S.found=S.find;S.ev.push({k:'find',id:S.find})}
   if(q.kind==='duet'&&f>=.6){S.joined=q.who;S.ev.push({k:'beast',id:q.who})}
   if(q.kind==='meet'){S.met=f>=.5||(S.B.tries[S.at]||0)>=1?q.who.id:null;S.ev.push({k:'met',id:q.who.id,ok:!!S.met})}
   if(q.kind==='lion')S.ev.push({k:'safe',caught:S.caught})}}
 if(S.cool>=6&&S.p<S.T.end-6){S.phase='stand';S.back=Math.floor(S.p);S.held=0;const s=secAt(S,S.p);if(s&&(s.kind==='leap'||s.kind==='turn'))S.back=Math.max(S.back,s.to-1);S.cool=0;S.ev.push({k:'stand'});return}
 if(S.p>=S.T.end){S.phase='done';S.res=finish(S);S.ev.push({k:'done'})}};

const dareMet=S=>{const d=S.R.dare,f=k=>S.T.secs.filter(s=>s.kind===k),all=k=>f(k).every(s=>s.hit===s.all);if(d.startsWith('row'))return S.bestRow>=+d.slice(3);if(d==='true')return S.dead>=.6*(S.hit+S.miss);if(d==='jump')return all('leap');if(d==='turn')return all('turn');if(d==='swim')return all('swim');if(d==='echo')return f('echo').concat(f('meet')).every(s=>s.hit>=s.all*.9);if(d==='duet')return f('duet').every(s=>s.hit>=s.all*.85);return S.caught===0};
const dareSay=R=>R.dare.startsWith('row')?R.dare.slice(3)+' '+DARE.row:DARE[R.dare];
/* the end of a ride: what goes on the wall and into the book */
const finish=S=>{const B=S.B,need=CAVE[S.R.c].herd,h=1|(S.most>=need?2:0)|(dareMet(S)?4:0),was=S.night?0:B.hands[S.at]||0,out={hands:h,fresh:h&~was,find:null,horse:[],beast:null,trust:0,lv0:S.lv,lv:S.lv,warm:0,next:0,row:S.bestRow,most:S.most};
 const all=S.hit+S.miss,share=all?S.hit/all:0;out.share=share;B.rides++;B.bias=S.bias;B.beat=clamp(mix(B.beat,S.m/S.H.tempo,.2),.9,1.1);for(const g of STEPS)B.sum[g]+=S.sum[g];B.best=Math.max(B.best,S.most);B.row=Math.max(B.row,S.bestRow);
 const like=all?S.sum[S.H.like]/Math.max(1,S.hit):0,gain=Math.round(4+share*7+like*5+S.dead/Math.max(1,all)*4);out.trust=gain;
 const add=(id,n)=>{const f=B.foals.find(f=>f.id===id);if(f){f.t+=n;f.age++}else if(B.horses[id])B.horses[id].t+=n};add(B.lead,gain);out.lv=levelOf(trustOf(B,B.lead));for(const q of S.herd)if(!/^wild/.test(q.id))add(q.id,Math.ceil(gain/3));
 if(S.joined&&!B.beasts.includes(S.joined)){B.beasts.push(S.joined);out.beast=S.joined}
 if(S.found&&!B.own.includes(S.found)){B.own.push(S.found);out.find=S.found;B.dry=0}else if(FINDS.length>B.own.length){B.dry++;if(B.dry>=2){const f=pickFind(B,rnd(B.rides*31+3));B.own.push(f);out.find=f;B.dry=0;out.gift=1}} /* never three rides without one */
 if(S.night){if(S.at>=B.night)B.night=S.at+1}else{B.hands[S.at]=was|h;if(S.R.meet&&!B.horses[HORSE[S.R.meet].id]){if(S.met){B.horses[S.met]={t:0};out.horse.push(S.met)}else{B.tries[S.at]=(B.tries[S.at]||0)+1;out.shy=HORSE[S.R.meet].id}}
  if(!B.done.includes(S.at)&&!out.shy){B.done.push(S.at);out.next=1}let n=0;while(B.done.includes(n))n++;if(S.at===B.at&&!out.shy)B.at=Math.min(n,ENDING)}
 const hs=handsOf(B);for(const q of HORSE)if(q.got[0]==='h'&&hs>=+q.got.slice(1)&&!B.horses[q.id]){B.horses[q.id]={t:0};out.horse.push(q.id)}
 if(B.rides%2===0&&B.warm<3){B.warm++;out.warm=1}return out};

/* a foal: coat, mane, marks, stride and temper each come from one of the two, and its build lies between them */
const SOUND=['Pip','Mo','Bar','Ti','Wil','Nut','Fen','Dot','Tan','Hop','Lark','Sor','Bee','Mer','Oat','Jun','Rue','Tam'],TAIL=['kin','ley','per','low','sy','ble','ra','wick','','o','ny','bit'];
const canFoal=(B,a,b)=>a!==b&&B.warm>0&&levelOf(trustOf(B,a))>=2&&levelOf(trustOf(B,b))>=2&&![a,b].some(x=>{const f=B.foals.find(f=>f.id===x);return f&&f.age<3});
const foal=(B,a,b)=>{const x=horseOf(B,a),y=horseOf(B,b),r=rnd(B.nf*6151+B.rides*17+B.seed+9),of=()=>r()<.5?x:y,c=of(),m=c===x?y:x,l=of(),t=of(),k=of();let name;do name=SOUND[Math.floor(r()*SOUND.length)]+TAIL[Math.floor(r()*TAIL.length)];while(B.foals.some(f=>f.name===name)||name==='Merra');
 const marks=[x.mark,y.mark].filter(q=>q!=='none'),f={id:'f'+B.nf,name,coat:c.coat,mane:m.mane,belly:r()<.5?m.belly:c.belly,mark:marks.length?marks[Math.floor(r()*marks.length)]:r()<.15?'spots':'none',body:[0,1,2,3,4].map(i=>clamp(mix(x.body[i],y.body[i],r())+(r()-.5)*.06,.76,1.24)),like:l.like,fear:t.fear,gift:k.gift,tempo:clamp(mix(x.tempo,y.tempo,r()),.9,1.1),t:TRUST[0],age:0,of:[x.name,y.name]};
 if(B.foals.length>=40){const i=B.foals.findIndex(q=>q.id!==B.lead&&q.id!==a&&q.id!==b);B.foals.splice(i,1)}B.foals.push(f);B.nf++;B.warm--;return f};
/* the last wall: the horse that comes out of your own drumming */
const makeFirst=B=>{B.like=mostly(B);B.end=1;B.horses.first={t:TRUST[1]}};
/* END SIM */

/* ================= drawing: earth, soot and chalk on stone ================= */
const TAU=Math.PI*2,mk=(w,h,s=1)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*s));c.height=Math.max(1,Math.ceil(h*s));const g=c.getContext('2d');g.scale(s,s);return [c,g]};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),rgb=(a,o=1)=>`rgba(${a[0]|0},${a[1]|0},${a[2]|0},${o})`,blend=(a,b,t)=>{const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
const EC=id=>(EARTH.find(e=>e.id===id)||EARTH[0]).c;

/* the stone: folds of noise lit from the side, the same at every edge so it can go on for ever */
const STONE=[ /* dark, middle, light */
 ['#4a3322','#a47a50','#e2bd8a'],['#3f3029','#94745c','#d8b793'],['#2a3536','#6d8078','#b4c2ae'],['#4b4436','#a5967a','#e6d9b9'],['#2c2633','#6b5d70','#a593a4'],['#421a12','#9c4a30','#e08a58'],['#181d33','#414b70','#7e89ac'],['#54402c','#b08c62','#ecd0a2']];
const noiseTile=(n,cells,r)=>{const gx=new Float32Array(cells*cells),gy=new Float32Array(cells*cells);for(let i=0;i<gx.length;i++){const a=r()*TAU;gx[i]=Math.cos(a);gy[i]=Math.sin(a)}const o=new Float32Array(n*n),q=t=>t*t*t*(t*(t*6-15)+10);for(let y=0;y<n;y++){const fy=y/n*cells,y0=fy|0,ty=fy-y0,a=y0*cells,b=((y0+1)%cells)*cells,wy=q(ty);for(let x=0;x<n;x++){const fx=x/n*cells,x0=fx|0,tx=fx-x0,x1=(x0+1)%cells,wx=q(tx);o[y*n+x]=mix(mix(gx[a+x0]*tx+gy[a+x0]*ty,gx[a+x1]*(tx-1)+gy[a+x1]*ty,wx),mix(gx[b+x0]*tx+gy[b+x0]*(ty-1),gx[b+x1]*(tx-1)+gy[b+x1]*(ty-1),wx),wy)}}return o};
let HEIGHT=null;const TILE=512,TILEW=1150;
const heights=()=>{if(HEIGHT)return HEIGHT;const r=rnd(4242),h=new Float32Array(TILE*TILE);[[3,1.5],[5,1.1],[11,.55],[23,.26],[47,.15],[101,.075]].forEach(([c,a],k)=>{const q=noiseTile(TILE,c,r);for(let i=0;i<h.length;i++)h[i]+=a*(k===2?.24-Math.abs(q[i])*1.5:q[i])});return HEIGHT=h};
const stone=ci=>{const h=heights(),[c,g]=mk(TILE,TILE),d=g.createImageData(TILE,TILE),[A,M,L]=STONE[ci].map(hex),r=rnd(ci+9),n=TILE;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,hx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],hy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];let l=.47+(hx*2.4-hy*3.6)*1.2+h[i]*.2+(r()-.5)*.1;l=clamp(l,0,1);const a=l<.5?A:M,b=l<.5?M:L,t=l<.5?l*2:l*2-1,k=i*4;d.data[k]=mix(a[0],b[0],t);d.data[k+1]=mix(a[1],b[1],t);d.data[k+2]=mix(a[2],b[2],t);d.data[k+3]=255}g.putImageData(d,0,0);
 /* old cracks */g.lineCap='round';for(let k=0;k<9;k++){let x=r()*n,y=r()*n,a=r()*TAU;for(let j=0;j<16;j++){const nx=x+Math.cos(a)*9,ny=y+Math.sin(a)*9;g.strokeStyle=rgb(A,.55*(1-j/17));g.lineWidth=1.6*(1-j/20);g.beginPath();for(const X of[-n,0,n])for(const Y of[-n,0,n]){g.moveTo(x+X,y+Y);g.lineTo(nx+X,ny+Y)}g.stroke();x=nx;y=ny;a+=(r()-.5)*.9}}return c};
/* where paint does not take: little holes, always in the same place on the wall */
let GRAIN=null;const grain=()=>{if(GRAIN)return GRAIN;const h=heights(),n=256,[c,g]=mk(n,n),d=g.createImageData(n,n),r=rnd(77);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=h[(y*2)*TILE+x*2],k=(y*n+x)*4,q=r();d.data[k+3]=q<.09?150+q*900:clamp((v-.42)*300,0,110)+q*34}g.putImageData(d,0,0);return GRAIN=c};
const grainOn=(g,w,h,ox,oy)=>{const p=g.createPattern(grain(),'repeat');g.save();g.globalCompositeOperation='destination-out';g.translate(-((ox%256)+256)%256,-((oy%256)+256)%256);g.fillStyle=p;g.fillRect(0,0,w+512,h+512);g.restore()};

/* a line that was drawn with a finger: a closed or open curve through points */
const curve=(g,p,closed)=>{const n=p.length;g.beginPath();g.moveTo(p[0][0],p[0][1]);const at=i=>closed?p[(i+n)%n]:p[clamp(i,0,n-1)];for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}if(closed)g.closePath()};
const limb=(g,a,k,h,w0,w1,w2,c1,c2)=>{const seg=(p,q,u,v,c)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;g.fillStyle=c;g.beginPath();g.moveTo(p[0]+nx*u,p[1]+ny*u);g.lineTo(q[0]+nx*v,q[1]+ny*v);g.lineTo(q[0]-nx*v,q[1]-ny*v);g.lineTo(p[0]-nx*u,p[1]-ny*u);g.fill();g.beginPath();g.arc(q[0],q[1],v,0,TAU);g.fill()};seg(a,k,w0,w1,c1);seg(k,h,w1,w2,c2)};
const joint=(a,h,l1,l2,bend)=>{const dx=h[0]-a[0],dy=h[1]-a[1],d=clamp(Math.hypot(dx,dy),Math.abs(l1-l2)+1,l1+l2-.5),t=Math.atan2(dy,dx),q=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return [a[0]+Math.cos(t+q*bend)*l1,a[1]+Math.sin(t+q*bend)*l1]};

/* how each gait swings: when each foot comes down (far hind, far fore, near hind, near fore), how long it stays, how far it goes */
const SWING={w:{at:[.5,.75,0,.25],on:.62,far:52,up:11,bob:2,neck:.72,head:.92},t:{at:[.5,0,0,.5],on:.42,far:66,up:20,bob:7,neck:.86,head:.9},c:{at:[0,.25,.25,.5],on:.34,far:88,up:23,bob:9,neck:.7,head:.74},g:{at:[0,.34,.17,.5],on:.25,far:112,up:24,bob:10,neck:.44,head:.5}};
/* a horse, standing at 0,0 and looking right. o: f where in the stride, g the gait, move 0..1, lie 3..0, gather, air (0..1 along a leap), look 0..1, t the time, wild: only lines */
const horse=(g,H,o)=>{const [L,T,N,B,D]=H.body,W=SWING[o.g||'w'],mv=o.move===undefined?1:o.move,f=o.f||0,t=o.t||0,lie=o.lie||0,ga=o.gather||0,air=o.air,sw=o.swim||0,coat=EC(H.coat),mane=EC(H.mane),belly=EC(H.belly),dark=blend(coat,'#1d1410',.62),far=blend(coat,'#1d1410',.4),S0=o.wild;
 let dy=Math.sin((f+.12)*TAU*(o.g==='t'?2:1))*-W.bob*mv+ga*13,pitch=(o.g==='c'||o.g==='g'?Math.sin((f-.05)*TAU)*.11:0)*mv+(o.rear||0)*-.62,neck=mix(1.0,W.neck,mv)+Math.sin(f*TAU*(o.g==='w'?2:1)+.6)*.09*mv,head=mix(1.02,W.head,mv);
 dy+=Math.sin(t*1.9)*.9*(1-mv);neck+=Math.sin(t*1.1)*.03*(1-mv)-ga*-.16;head+=ga*.4;
 if(air!==undefined){pitch=mix(-.42,.34,air);dy=-6;neck=mix(.9,.62,air);head=.7}
 if(o.graze){neck=mix(neck,-.62,o.graze);head=mix(head,1.25,o.graze)}
 if(o.look){neck=mix(neck,1.12,o.look);head=mix(head,.72,o.look)}
 let sit=0;if(lie>0){const down=clamp(lie-1,0,1);sit=clamp(lie,0,1);dy=mix(6,46*T,down);pitch=-.42*sit*(1-down);neck=mix(1.05,lie>2?-.28:.8,clamp(lie-1.2,0,1));head=lie>2?.3:.85}
 if(sw){dy=14+Math.sin(t*5)*3;neck=.62;head=.5;pitch=-.1}
 const cy=-70*T,cp=Math.cos(pitch),sp=Math.sin(pitch),P=(x,y)=>{x*=L;y=y*T;const py=y-cy;return [x*cp-py*sp,cy+x*sp+py*cp+dy]};
 const hip=P(-48,-70),sho=P(41,-66),l1=37*T,l2=38*T;
 const foot=(k)=>{const hind=k%2===0,base=hind?-52*L:46*L;if(lie>0){const down=clamp(lie-1,0,1);return hind?[mix(base+6,-14,Math.min(1,lie)),0-0*down]:[mix(base,28,down),0]}
  if(air!==undefined){const a=air;return hind?[mix(-86,-18,ease(a*1.1-.1))*L,mix(-10,-34,Math.sin(a*3))*T-6]:[mix(54,82,ease(a*1.5-.5))*L,mix(-46,-12,ease(a*1.6-.6))*T-4]}
  if(sw){const q=(f+W.at[k])*TAU;return [base+Math.cos(q)*24,-8+Math.sin(q)*12]}
  if(o.rear&&!hind)return [mix(base,64*L,o.rear)+Math.sin(t*16+k)*7,-58*T*o.rear];
  let ph=(f-W.at[k])%1;if(ph<0)ph++;let x,y=0;if(ph<W.on)x=W.far*(.5-ph/W.on);else{const s=(ph-W.on)/(1-W.on);x=W.far*(-.5+ease(s));y=-W.up*Math.sin(Math.PI*s)}return [base+x*mv+(hind?ga*20:-ga*4),y*mv]};
 const leg=(k)=>{const hind=k%2===0,near=k>1,a0=hind?hip:sho,a=[a0[0]+(near?0:hind?9:-8),a0[1]+(near?2:-2)],h=foot(k),fold=hind?clamp(lie-1,0,1):0,kn=joint(a,[h[0],h[1]-4],l1,l2,hind?-1:(lie>0?1:-1)*(lie>0||h[1]<-2?-1:-.2)),c=near?coat:far;
  if(fold){h[0]=mix(h[0],a[0]-2,fold);kn[0]=mix(kn[0],a[0]+33,fold);kn[1]=mix(kn[1],-10,fold)}const an=[h[0]-(hind?1:0),h[1]-7];if(S0){g.strokeStyle=dark;g.lineWidth=2.6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(a[0],a[1]+8);g.lineTo(kn[0],kn[1]);g.lineTo(an[0],an[1]);g.stroke()}
  else{limb(g,a,kn,an,hind?14*T:10.5*T,5,3.3,c,blend(c,dark,.55));if(H.mark==='socks'){g.strokeStyle=EC('chalk');g.lineWidth=7;g.lineCap='butt';g.beginPath();g.moveTo(mix(kn[0],an[0],.45),mix(kn[1],an[1],.45));g.lineTo(an[0],an[1]);g.stroke()}if(H.mark==='stripes'){g.strokeStyle=EC('soot');g.lineWidth=2.4;for(let q=0;q<4;q++){const s=.15+q*.2,mx=mix(kn[0],an[0],s),my=mix(kn[1],an[1],s);g.beginPath();g.moveTo(mx-6,my);g.lineTo(mx+6,my-1);g.stroke()}}}
  g.fillStyle='#1c1412';g.beginPath();g.moveTo(h[0]-4.5,h[1]-8);g.lineTo(h[0]+3.5,h[1]-8);g.lineTo(h[0]+8,h[1]);g.lineTo(h[0]-5,h[1]);g.fill()};
 /* tail, far legs */
 const dock=P(-67,-84),lag=mv*(o.g==='g'?1.2:o.g==='c'?.95:o.g==='t'?.6:.25)+(air!==undefined?1:0);g.lineCap='round';for(let i=0;i<7;i++){const s=(i-3)*3,w=Math.sin(t*3+i*.5+f*TAU)*5;g.strokeStyle=i%3===1?blend(mane,'#f3e2c0',.16):mane;g.lineWidth=S0?1.6:4.2-Math.abs(i-3)*.6;g.beginPath();g.moveTo(dock[0]+2,dock[1]+i*.8);g.quadraticCurveTo(dock[0]-20-lag*16,dock[1]-4+w*.4+i,dock[0]-16-lag*40+s,dock[1]+58-lag*44+w+Math.abs(s));g.stroke()}
 leg(0);leg(1);
 /* the body: one line, from the tail over the back to the nose and home along the belly */
 const w=P(34,-99),nl=56*N,na=neck-pitch*.6,po=[w[0]+Math.cos(na)*nl,w[1]-Math.sin(na)*nl],hd=head+pitch*.5,hx=Math.cos(hd),hy=Math.sin(hd),hl=D,Q=(a,b)=>[po[0]+hx*a*hl-hy*b*hl,po[1]+hy*a*hl+hx*b*hl],chest=P(59,-74),be=-97+56*B;
 const cm=[mix(w[0],po[0],.5)-Math.sin(na)*7,mix(w[1],po[1],.5)-Math.cos(na)*7],jaw=Q(12,19),th=[mix(jaw[0],chest[0],.5)-Math.sin(na)*-1,mix(jaw[1],chest[1],.5)+3];
 const pts=[P(-69,-78),P(-60,-95),P(-38,-98),P(-6,-91),w,cm,[po[0]-2,po[1]-3],Q(9,-4),Q(30,-1),Q(42,3),Q(43,10),Q(35,14),Q(22,14),jaw,th,chest,P(51,-52),P(26,be+3),P(-8,be),P(-40,-50),P(-64,-57)];
 if(S0){curve(g,pts,1);g.fillStyle=rgb(hex(coat),.22);g.fill()}
 else{curve(g,pts,1);g.fillStyle=coat;g.fill();g.save();g.clip();
  const lo=P(0,be-4),q=g.createRadialGradient(lo[0],lo[1]+10,6,lo[0],lo[1]+10,62*L);q.addColorStop(0,belly);q.addColorStop(.45,rgb(hex(belly),.6));q.addColorStop(1,rgb(hex(belly),0));g.fillStyle=q;g.fillRect(-140,-190,300,230);
  const mz=Q(36,6),q2=g.createRadialGradient(mz[0],mz[1],1,mz[0],mz[1],24*hl);q2.addColorStop(0,dark);q2.addColorStop(1,rgb(hex(dark),0));g.fillStyle=q2;g.fillRect(mz[0]-40,mz[1]-40,80,80);
  const M=H.mark,ch=EC('chalk'),so=EC('soot'),lt=H.coat==='chalk'||H.coat==='clay'||H.coat==='smoke'||H.coat==='gold'?so:ch;
  if(M==='saddle'||M==='none'){g.strokeStyle=rgb(hex(dark),M==='saddle'?.95:.42);g.lineWidth=M==='saddle'?34:14;curve(g,pts.slice(0,6));g.stroke()}
  if(M==='spots'){g.fillStyle=so;[[-50,-80,7],[-36,-66,5],[-28,-84,6],[-14,-72,7],[2,-82,5],[10,-64,6],[24,-80,7],[36,-66,5],[-54,-62,4],[42,-88,5]].forEach(s=>{const p=P(s[0],s[1]);g.beginPath();g.ellipse(p[0],p[1],s[2],s[2]*.86,.4,0,TAU);g.fill()})}
  if(M==='dapple'){g.fillStyle=rgb(hex(ch),.8);for(let i=0;i<34;i++){const a=i*2.4,r=8+i*1.25,p=P(-38+Math.cos(a)*r*.95,-74+Math.sin(a)*r*.55);g.beginPath();g.arc(p[0],p[1],2.4-i*.03,0,TAU);g.fill()}}
  if(M==='stripes'){g.strokeStyle=so;g.lineWidth=4;for(let i=0;i<6;i++){const a=P(-56+i*19,-100),b=P(-60+i*20,-68+i%2*7);g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[0]+7,(a[1]+b[1])/2,b[0],b[1]);g.stroke()}}
  if(M==='moons'){g.strokeStyle=ch;g.lineWidth=4;[[-46,-76],[-22,-72],[2,-76],[26,-72]].forEach((s,i)=>{const p=P(s[0],s[1]);g.beginPath();g.arc(p[0],p[1],6+i%2*2,.6+i*.3,3.9+i*.3);g.stroke()})}
  if(M==='rings'){g.strokeStyle=lt;g.lineWidth=2.6;[[-44,-76,1],[0,-72,.8],[32,-80,.66]].forEach(s=>{const p=P(s[0],s[1]);for(const r of[4,10,16]){g.beginPath();g.arc(p[0],p[1],r*s[2],0,TAU);g.stroke()}})}
  if(M==='hand'){const p=P(-36,-73);g.save();g.translate(p[0],p[1]);g.rotate(-.3+pitch);g.fillStyle=g.strokeStyle=lt;handShape(g,15);g.restore()}
  if(M==='blaze'){g.strokeStyle=ch;g.lineWidth=6;const a=Q(6,0),b=Q(38,2);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  g.restore()}
 g.lineJoin='round';g.strokeStyle=S0?dark:'#1f1512';g.lineWidth=2;curve(g,pts.slice(12,21));g.stroke();leg(2);leg(3);
 if(!S0){/* the haunch and shoulder of the near side lie over the legs */g.strokeStyle=rgb(hex(dark),.55);g.lineWidth=2;const a=P(-34,-84),b=P(-30,-60),c=P(28,-86),d=P(34,-60);g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[0]+10,(a[1]+b[1])/2,b[0]-4,b[1]);g.moveTo(c[0],c[1]);g.quadraticCurveTo(c[0]-8,(c[1]+d[1])/2,d[0],d[1]);g.stroke()}
 g.lineJoin='round';g.strokeStyle=S0?dark:'#1f1512';g.lineWidth=S0?2.6:3.4;curve(g,pts.slice(0,14));g.stroke();
 /* mane, forelock, ears, eye */
 const wind=mv*(o.g==='g'?1:o.g==='c'?.75:.35);for(let i=0;i<=11;i++){const s=i/11,x=mix(w[0],po[0],s)-Math.sin(na)*7*Math.sin(s*3.1),y=mix(w[1],po[1],s)-Math.cos(na)*7*Math.sin(s*3.1),l=(13+5*Math.sin(i*1.7))*(S0?.8:1),a=na+1.75+wind*.55+Math.sin(t*4+i)*.08;g.strokeStyle=i%4===2?blend(mane,'#f3e2c0',.2):mane;g.lineWidth=S0?1.6:4.4;g.beginPath();g.moveTo(x,y+2);g.quadraticCurveTo(x+Math.cos(a)*l*.6,y-Math.sin(a)*l*.7,x+Math.cos(a+.35)*l,y-Math.sin(a+.35)*l);g.stroke()}
 const ear=(a,b,k)=>{const e=Q(a,b),r=o.ears===undefined?0:o.ears,an=hd-2.0-r*.8+k;g.fillStyle=S0?dark:k?coat:far;g.strokeStyle='#1f1512';g.lineWidth=1.4;g.beginPath();g.moveTo(e[0]-3,e[1]+2);g.lineTo(e[0]+Math.cos(an)*15,e[1]+Math.sin(an)*15);g.lineTo(e[0]+5,e[1]+2);g.closePath();g.fill();g.stroke()};ear(4,-2,0);ear(1,-1,.16);
 const ey=Q(16,4);g.fillStyle=o.scared?'#f4e6c8':'#1a1110';g.beginPath();g.ellipse(ey[0],ey[1],o.scared?4:3.1,o.shut||lie>2?.8:o.scared?3.6:2.9,hd,0,TAU);g.fill();if(o.scared){g.fillStyle='#1a1110';g.beginPath();g.arc(ey[0],ey[1],1.8,0,TAU);g.fill()}else if(!o.shut&&lie<=2){g.fillStyle='#fbe9c4';g.beginPath();g.arc(ey[0]+.8,ey[1]-1,.95,0,TAU);g.fill()}
 g.fillStyle='#1a1110';const no=Q(39,5);g.beginPath();g.ellipse(no[0],no[1],1.9,1.2,hd,0,TAU);g.fill();return {po,nose:Q(42,6)}};
const wildLook=n=>({body:[[1,1,1,1,1],[.9,.94,.95,1.08,1.05],[1.05,1,1.08,.95,.96],[.94,.9,.9,1.12,1.1],[1.02,1.05,1,.92,1],[.86,.86,.92,1.05,1.08]][n%6],coat:['ochre','gold','rust','clay','umber','smoke'][n%6],mane:'soot',belly:'gold',mark:'none',like:'t'});

/* the others on the wall. Points of the outline, looking right, feet at 0; legs; and what grows on them */
const ANIMAL={
 stag:{c:'#a35a30',b:'#d9b079',p:[[-58,-66],[-50,-84],[-10,-82],[28,-88],[44,-112],[50,-128],[64,-128],[78,-118],[80,-111],[62,-108],[56,-82],[44,-54],[0,-50],[-36,-52]],hx:-44,sx:36,hy:-62,w:9,ex:[60,-121]},
 ibex:{c:'#8d7458',b:'#dcc7a0',p:[[-52,-58],[-46,-76],[-8,-74],[26,-82],[38,-100],[46,-110],[60,-108],[72,-96],[70,-90],[56,-90],[52,-70],[40,-44],[0,-38],[-34,-42]],hx:-38,sx:32,hy:-54,w:9,ex:[54,-102]},
 bull:{c:'#3a2a24',b:'#7c4a30',p:[[-86,-74],[-78,-98],[-30,-96],[14,-112],[48,-118],[66,-112],[88,-104],[104,-76],[100,-66],[84,-68],[70,-60],[58,-38],[4,-34],[-50,-46]],hx:-66,sx:46,hy:-60,w:14,ex:[84,-92]},
 mammoth:{c:'#6b3f28',b:'#8a5a36',p:[[-92,-84],[-84,-122],[-40,-142],[4,-140],[30,-156],[56,-172],[82,-158],[92,-124],[90,-96],[72,-84],[58,-44],[8,-30],[-44,-32],[-84,-46]],hx:-66,sx:44,hy:-66,w:19,ex:[70,-134]},
 bear:{c:'#4b3226',b:'#7a5236',p:[[-80,-60],[-74,-92],[-30,-98],[16,-104],[40,-108],[58,-106],[72,-94],[90,-84],[90,-74],[72,-70],[60,-56],[50,-30],[0,-26],[-54,-30]],hx:-58,sx:42,hy:-48,w:16,ex:[70,-90]},
 lion:{c:'#a4642a',b:'#e3bd80',p:[[-84,-58],[-76,-72],[-30,-68],[16,-74],[44,-80],[60,-88],[76,-80],[90,-66],[88,-56],[72,-54],[56,-46],[46,-30],[0,-34],[-54,-36]],hx:-64,sx:42,hy:-48,w:10,ex:[72,-73]}};
const animal=(g,kind,f,o={})=>{const A=ANIMAL[kind],line='#1d1411',t=o.t||0;g.lineCap=g.lineJoin='round';
 if(kind==='crane'){const w=Math.sin(f*TAU);g.save();g.translate(0,-96+w*-7);g.strokeStyle=line;g.lineWidth=2.4;g.beginPath();g.moveTo(-24,2);g.lineTo(-74,8);g.moveTo(-24,4);g.lineTo(-72,14);g.stroke();const wing=(d,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(16,-2);g.quadraticCurveTo(0,-40*w-10*d,-24,-66*w-6*d);g.lineTo(-34,-52*w);g.lineTo(-40,-34*w);g.lineTo(-38,-14*w);g.quadraticCurveTo(-24,4,-16,4);g.fill();g.stroke()};wing(1,'#7d7768');g.fillStyle='#e4dac2';g.beginPath();g.ellipse(0,0,29,11,-.06,0,TAU);g.fill();g.stroke();g.lineWidth=6;g.strokeStyle='#e4dac2';g.beginPath();g.moveTo(22,-4);g.quadraticCurveTo(48,-20,70,-18);g.stroke();g.lineWidth=2;g.strokeStyle=line;g.beginPath();g.moveTo(24,-8);g.quadraticCurveTo(48,-25,70,-22);g.moveTo(24,2);g.quadraticCurveTo(50,-14,70,-14);g.stroke();g.fillStyle='#b23a22';g.beginPath();g.arc(74,-19,6,0,TAU);g.fill();g.fillStyle=line;g.beginPath();g.moveTo(78,-22);g.lineTo(102,-16);g.lineTo(78,-15);g.fill();g.beginPath();g.arc(76,-20,1.4,0,TAU);g.fill();wing(0,'#d8cdb2');g.restore();return}
 const at=kind==='lion'||kind==='bear'?[0,.45,.12,.57]:[.5,0,0,.5],far=(kind==='lion'?92:58)*(o.move===undefined?1:o.move),dy=-Math.abs(Math.sin(f*TAU))*6*(o.move===undefined?1:o.move);
 const leg=k=>{const hind=k%2===0,near=k>1,bx=hind?A.hx:A.sx;let ph=(f-at[k])%1;if(ph<0)ph++;let x,y=0;if(ph<.45)x=far*(.5-ph/.45);else{const s=(ph-.45)/.55;x=far*(-.5+ease(s));y=-18*Math.sin(Math.PI*s)}const a=[bx+(near?0:7),A.hy+dy],h=[bx+x,y-3],l=-A.hy*.53,kn=joint(a,h,l,l,hind?-1:.25),c=near?A.c:blend(A.c,'#1d1410',.45);limb(g,a,kn,h,A.w,A.w*.52,A.w*.4,c,blend(c,'#1d1410',.3));if(kind==='mammoth'||kind==='bear'){g.fillStyle=line;g.fillRect(h[0]-7,h[1]-2,16,5)}else{g.fillStyle=line;g.beginPath();g.ellipse(h[0]+3,h[1]+1,kind==='lion'?8:5,3,0,0,TAU);g.fill()}};
 leg(0);leg(1);g.save();g.translate(0,dy);
 g.strokeStyle=line;if(kind==='lion'){g.strokeStyle=A.c;g.lineWidth=5;g.beginPath();g.moveTo(-82,-64);g.bezierCurveTo(-116,-60,-108,-104,-134,-98+Math.sin(t*5)*8);g.stroke();g.fillStyle=line;g.beginPath();g.arc(-134,-98+Math.sin(t*5)*8,6,0,TAU);g.fill()}
 curve(g,A.p,1);g.fillStyle=A.c;g.fill();g.save();g.clip();const q=g.createRadialGradient(0,-30,4,0,-30,70);q.addColorStop(0,A.b);q.addColorStop(1,rgb(hex(A.b),0));g.fillStyle=q;g.fillRect(-120,-180,260,180);
 if(kind==='mammoth'){g.strokeStyle='#3b2117';g.lineWidth=2.4;for(let i=0;i<44;i++){const x=-88+(i*37)%172,y=-140+(i*53)%104;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-3,y+12,x+1,y+22);g.stroke()}}
 if(kind==='bull'){g.fillStyle='#1d1411';for(let i=0;i<7;i++){g.beginPath();g.arc(30+i%3*11,-100+i*6,2.6,0,TAU);g.fill()}}g.restore();
 g.strokeStyle=line;g.lineWidth=2;curve(g,A.p.slice(8));g.stroke();leg(2);leg(3);g.strokeStyle=line;g.lineWidth=3.2;curve(g,A.p.slice(0,9));g.stroke();
 if(kind==='stag'){g.lineWidth=3.6;for(const s of[0,1]){g.strokeStyle=s?line:'#5b3524';g.beginPath();g.moveTo(54-s*5,-128);g.bezierCurveTo(40-s*12,-150,30-s*10,-168,44-s*12,-192);g.moveTo(42-s*8,-150);g.quadraticCurveTo(60-s*8,-158,66-s*8,-174);g.moveTo(37-s*9,-166);g.quadraticCurveTo(20-s*8,-172,14-s*8,-186);g.moveTo(48-s*6,-140);g.quadraticCurveTo(64,-142,74-s*6,-154);g.stroke()}}
 if(kind==='ibex'){for(const s of[0,1]){g.strokeStyle=s?line:'#5a4738';g.lineWidth=5;g.beginPath();g.moveTo(50-s*4,-110);g.bezierCurveTo(44-s*5,-150,6,-150-s*4,-6-s*4,-112);g.stroke()}g.lineWidth=2;g.strokeStyle=line;g.beginPath();g.moveTo(68,-90);g.lineTo(63,-76);g.stroke()}
 if(kind==='bull'){for(const s of[0,1]){g.strokeStyle=s?'#e8d6b0':'#a89272';g.lineWidth=6;g.beginPath();g.moveTo(70+s*8,-110);g.bezierCurveTo(88+s*8,-116,104+s*4,-130,96+s*10,-152);g.stroke();g.strokeStyle=line;g.lineWidth=1.6;g.stroke()}}
 if(kind==='mammoth'){g.lineWidth=16;g.strokeStyle=A.c;const w=Math.sin(t*2)*6;g.beginPath();g.moveTo(84,-124);g.bezierCurveTo(108,-96,94+w,-52,108+w,-24);g.stroke();g.strokeStyle='#efe0bd';g.lineWidth=7;g.beginPath();g.moveTo(80,-92);g.bezierCurveTo(96,-52,132,-50,130,-94);g.stroke();g.strokeStyle=line;g.lineWidth=1.8;g.beginPath();g.moveTo(80,-88);g.bezierCurveTo(98,-46,136,-46,134,-94);g.stroke();g.fillStyle='#4c2a1b';g.beginPath();g.ellipse(42,-128,13,20,.2,0,TAU);g.fill()}
 if(kind==='bear'){g.fillStyle=A.c;g.strokeStyle=line;g.lineWidth=2.4;g.beginPath();g.arc(50,-110,7,0,TAU);g.fill();g.stroke()}
 if(kind==='lion'){g.fillStyle=A.c;g.lineWidth=2.4;g.beginPath();g.arc(56,-88,6,0,TAU);g.fill();g.stroke();g.lineWidth=1.6;for(const y of[0,4,8]){g.beginPath();g.moveTo(80,-62+y*.6);g.lineTo(94,-64+y);g.stroke()}if(o.bite){g.fillStyle='#7a1f14';g.beginPath();g.moveTo(74,-58);g.lineTo(92,-62);g.lineTo(80,-46);g.fill();g.fillStyle='#f6ead0';g.beginPath();g.moveTo(86,-61);g.lineTo(84,-54);g.lineTo(82,-60);g.fill()}}
 g.fillStyle=kind==='lion'?'#ffd76a':line;g.beginPath();g.arc(A.ex[0],A.ex[1],kind==='lion'?3.6:2.8,0,TAU);g.fill();g.fillStyle=kind==='lion'?line:'#fbe9c4';g.beginPath();g.arc(A.ex[0]+.6,A.ex[1]-.6,kind==='lion'?1.6:1,0,TAU);g.fill();g.restore()};
const bat=(g,x,y,s,w)=>{g.beginPath();g.moveTo(x,y-s*.2);g.quadraticCurveTo(x-s*.7,y-s*(.9*w+.2),x-s*1.7,y-s*w*.7);g.quadraticCurveTo(x-s*1.2,y+s*.1,x-s*.9,y+s*.35);g.quadraticCurveTo(x-s*.5,y+s*.05,x,y+s*.6);g.quadraticCurveTo(x+s*.5,y+s*.05,x+s*.9,y+s*.35);g.quadraticCurveTo(x+s*1.2,y+s*.1,x+s*1.7,y-s*w*.7);g.quadraticCurveTo(x+s*.7,y-s*(.9*w+.2),x,y-s*.2);g.fill()};

/* hands. A hand in paint, and one that was blown round */
const handShape=(g,s)=>{g.lineCap='round';g.beginPath();g.ellipse(0,s*.25,s*.46,s*.5,0,0,TAU);g.fill();[[-.62,-.02,-.98,-.36,.2],[-.3,-.2,-.42,-1.02,.19],[-.05,-.25,-.06,-1.2,.2],[.2,-.2,.3,-1.06,.19],[.4,-.02,.62,-.7,.16]].forEach((f,i)=>{g.lineWidth=s*f[4]*(i?1.2:1.35);g.beginPath();g.moveTo(i?f[0]*s:-.3*s,i?f[1]*s:.3*s);g.lineTo(f[2]*s,f[3]*s);g.stroke()})};
const handBlown=(size,color,seed=1,full)=>{const [c,g]=mk(size*4,size*4,2),r=rnd(seed),m=size*2;const q=g.createRadialGradient(m,m-size*.1,size*.3,m,m-size*.1,size*1.75);q.addColorStop(0,rgb(hex(color),.92));q.addColorStop(.55,rgb(hex(color),.72));q.addColorStop(1,rgb(hex(color),0));if(!full){g.fillStyle=q;g.fillRect(0,0,size*4,size*4);g.fillStyle=color;for(let i=0;i<190;i++){const a=r()*TAU,d=size*(.7+r()*1.15);g.globalAlpha=.65*(1-d/size/2.1);g.beginPath();g.arc(m+Math.cos(a)*d,m+Math.sin(a)*d,.5+r()*1.5,0,TAU);g.fill()}g.globalAlpha=1;g.globalCompositeOperation='destination-out'}g.fillStyle=g.strokeStyle=color;g.translate(m,m);handShape(g,size);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';grainOn(g,c.width,c.height,seed*31,0);return c};

/* letters, each a few strokes of a finger */
const GL={A:'06 20 46|13 33',B:'00 06|00 30 41 32 03|32 44 45 36 06',C:'41 30 10 01 05 16 36 45',D:'00 06|00 20 42 44 26 06',E:'40 00 06 46|03 33',F:'40 00 06|03 33',G:'41 30 10 01 05 16 36 45 43 23',H:'00 06|40 46|03 43',I:'00 06',J:'30 35 26 06 05',K:'00 06|40 03 46',L:'00 06 36',M:'06 00 23 40 46',N:'06 00 46 40',O:'10 01 05 16 36 45 41 30 10',P:'06 00 30 41 42 33 03',Q:'10 01 05 16 36 45 41 30 10|34 47',R:'06 00 30 41 42 33 03|23 46',S:'41 30 10 01 02 13 33 44 45 36 16 05',T:'00 40|20 26',U:'00 05 16 36 45 40',V:'00 26 40',W:'00 16 22 36 40',X:'00 46|40 06',Y:'00 23 40|23 26',Z:'00 40 06 46',0:'10 01 05 16 26 35 31 20 10',1:'02 20 26',2:'01 10 30 41 42 06 46',3:'00 40 22 33 44 45 36 16 05',4:'36 30 04 44',5:'40 00 02 32 43 45 36 06',6:'30 10 02 05 16 36 45 44 33 03',7:'00 40 16',8:'10 01 02 13 33 44 45 36 16 05 04 13 33 42 41 30 10',9:'43 13 02 01 10 30 41 44 36 16','.':'06 06',',':'16 07','\'':'10 02','"':'00 02|20 22','?':'01 10 30 41 42 24|26 26','!':'00 04|06 06','-':'03 23',':':'02 02|05 05','/':'06 30','+':'03 43|21 25','(':'10 02 04 16',')':'00 12 14 06'};
const GW={};for(const k in GL){let m=0;for(const p of GL[k].split(/[ |]/))m=Math.max(m,+p[0]);GW[k]=m}
const wide=(s,z)=>{let w=0;for(const c of s.toUpperCase())w+=c===' '?2.6:(GW[c]===undefined?2:GW[c])+1.75;return (w-1.75)*z/6};
const words=(g,s,x,y,z,c,al='l',o={})=>{s=String(s).toUpperCase();const u=z/6;x-=al==='c'?wide(s,z)/2:al==='r'?wide(s,z):0;g.save();g.lineCap=g.lineJoin='round';const path=()=>{let q=x;g.beginPath();let n=0;for(const ch of s){if(ch===' '){q+=2.6*u;continue}const G=GL[ch];if(!G){q+=3.7*u;continue}for(const st of G.split('|')){st.split(' ').forEach((p,i)=>{n++;const px=q+ +p[0]*u+Math.sin(n*7.3)*u*.16,py=y+ +p[1]*u+Math.cos(n*4.1)*u*.16;i?g.lineTo(px+(i===1&&st.length===5&&p===st.slice(0,2)?.01:0),py):g.moveTo(px,py)})}q+=(GW[ch]+1.75)*u}};
 path();if(o.edge!==0){g.strokeStyle=o.edge||'rgba(24,14,9,.82)';g.lineWidth=u*(o.bold?3.1:2.7);g.stroke()}g.strokeStyle=c;g.lineWidth=u*(o.bold?1.55:1.18);g.stroke();g.restore()};
const fit=(s,z,w)=>Math.min(z,z*w/wide(s,z));
const lines=(s,z,w)=>{const o=[];let l='';for(const q of s.split(' ')){const n=l?l+' '+q:q;if(wide(n,z)>w&&l){o.push(l);l=q}else l=n}o.push(l);return o};
const para=(g,s,x,y,z,w,c,al='c')=>{const L=lines(s,z,w);L.forEach((l,i)=>words(g,l,x,y+i*z*1.75,z,c,al));return L.length*z*1.75};

/* small things: a blot, what grows from a good beat, things for the pouch */
const blot=(r,c,seed)=>{const [k,g]=mk(r*4,r*4,2),q=rnd(seed);g.translate(r*2,r*2);g.fillStyle='rgba(24,13,8,.6)';const go=(e)=>{const p=[];for(let i=0;i<9;i++){const a=i/9*TAU,d=(r+e)*(.9+q()*.2);p.push([Math.cos(a)*d,Math.sin(a)*d])}curve(g,p,1);g.fill()};go(2.4);g.fillStyle=c;go(0);g.fillStyle='rgba(255,246,220,.28)';g.beginPath();g.ellipse(-r*.1,-r*.16,r*.6,r*.5,-.5,0,TAU);g.fill();return k};
const plant=(kind,c,seed)=>{const [k,g]=mk(80,90,2),r=rnd(seed);g.translate(40,86);g.lineCap='round';g.strokeStyle=c;g.fillStyle=c;const st=(x,h,b)=>{g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+b*.3,-h*.6,x+b,-h);g.stroke()};
 if(kind===0){for(let i=0;i<9;i++){g.lineWidth=1.6+r()*1.6;st((r()-.5)*26,18+r()*28,(r()-.5)*24)}}
 else if(kind===1){for(let q=1;q<5;q++){g.lineWidth=2.6-q*.3;g.beginPath();g.arc(0,-8,q*7.5,Math.PI*1.06,Math.PI*1.94);g.stroke()}}
 else if(kind===2){for(let i=0;i<5;i++){const x=(i-2)*9,h=24+r()*30;g.lineWidth=2;st(x*.5,h,x);g.beginPath();g.ellipse(x*1.5,-h,3.2,6,x*.03,0,TAU);g.fill()}}
 else if(kind===3){for(let i=0;i<4;i++){g.lineWidth=4-i*.5;g.beginPath();g.moveTo(-14+i*9,0);g.quadraticCurveTo(-26+i*13,-24,-8+i*8,-34-i*4);g.stroke()}}
 else if(kind===4){for(let i=0;i<4;i++){const x=(i-1.5)*13,h=12+r()*20;g.lineWidth=3;g.beginPath();g.moveTo(x,0);g.lineTo(x,-h);g.stroke();g.beginPath();g.ellipse(x,-h,8,5.5,0,Math.PI,TAU);g.fill()}}
 else if(kind===5){for(let i=0;i<6;i++){g.lineWidth=2.6;const x=(i-2.5)*7,h=22+r()*34;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+8,-h*.3,x-8,-h*.6,x+3,-h);g.stroke()}}
 else{for(let i=0;i<5;i++){const x=(r()-.5)*50,y=-12-r()*60,s=3+r()*5;g.lineWidth=1.8;for(let q=0;q<3;q++){const a=q*Math.PI/3;g.beginPath();g.moveTo(x-Math.cos(a)*s,y-Math.sin(a)*s);g.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);g.stroke()}}}
 return k};
const thing=(g,id,s)=>{const [k,n]=id.split(':');g.save();g.lineCap=g.lineJoin='round';g.scale(s/40,s/40);const line='#1d1411';g.strokeStyle=line;g.lineWidth=2.4;
 if(k==='e'){const c=EC(n);g.fillStyle='#8f7657';g.beginPath();g.ellipse(0,8,19,11,0,0,Math.PI);g.fill();g.stroke();g.fillStyle=c;g.beginPath();g.moveTo(-19,8);g.quadraticCurveTo(-8,-15,2,-11);g.quadraticCurveTo(12,-8,19,8);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,240,205,.4)';g.beginPath();g.ellipse(-4,-4,5,3,-.6,0,TAU);g.fill()}
 else if(k==='m'){const H={...wildLook(0),coat:n==='spots'||n==='saddle'?'clay':'umber',mark:n};g.scale(.27,.27);g.translate(-8,70);horse(g,H,{move:0,g:'w',f:.1})}
 else{g.fillStyle='#e8d8b4';if(n==='thread'){g.strokeStyle='#c23a22';g.lineWidth=4;g.beginPath();g.moveTo(-16,10);g.bezierCurveTo(-20,-18,18,-18,8,2);g.bezierCurveTo(0,16,-12,-6,16,-14);g.stroke()}
  else if(n==='flint'){g.fillStyle='#6d7076';g.beginPath();g.moveTo(-15,12);g.lineTo(-10,-10);g.lineTo(4,-17);g.lineTo(16,-2);g.lineTo(6,15);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(-10,-10);g.lineTo(2,2);g.lineTo(6,15);g.moveTo(2,2);g.lineTo(16,-2);g.stroke()}
  else if(n==='shell'){g.beginPath();g.moveTo(0,15);for(let i=0;i<=6;i++){const a=Math.PI*(1.05+i*.15);g.lineTo(Math.cos(a)*18,8+Math.sin(a)*22)}g.closePath();g.fill();g.stroke();for(let i=1;i<6;i++){const a=Math.PI*(1.05+i*.15);g.beginPath();g.moveTo(0,15);g.lineTo(Math.cos(a)*16,8+Math.sin(a)*20);g.stroke()}}
  else if(n==='tooth'){g.beginPath();g.moveTo(-9,-15);g.quadraticCurveTo(12,-16,12,-4);g.quadraticCurveTo(10,10,-6,17);g.quadraticCurveTo(2,2,-9,-15);g.fill();g.stroke()}
  else if(n==='feather'){g.fillStyle='#b99b72';g.rotate(.5);g.beginPath();g.ellipse(0,-3,7,17,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(0,-16);g.lineTo(0,20);for(let i=0;i<4;i++){g.moveTo(0,-8+i*6);g.lineTo(6,-12+i*6);g.moveTo(0,-8+i*6);g.lineTo(-6,-12+i*6)}g.stroke()}
  else if(n==='tusk'){g.beginPath();g.moveTo(-17,-8);g.quadraticCurveTo(-2,20,17,-13);g.quadraticCurveTo(2,6,-10,-13);g.closePath();g.fill();g.stroke()}
  else if(n==='pebble'){g.fillStyle='#9a8f7d';g.beginPath();g.ellipse(0,3,18,11,-.1,0,TAU);g.fill();g.stroke();g.strokeStyle='#8a3218';g.beginPath();g.moveTo(-7,3);g.lineTo(-7,8);g.moveTo(-7,3);g.quadraticCurveTo(0,-3,5,1);g.lineTo(6,8);g.moveTo(5,1);g.lineTo(9,-4);g.stroke()}
  else{g.rotate(-.4);g.beginPath();g.rect(-19,-5,38,10);g.fill();g.stroke();g.fillStyle=line;for(const x of[-9,0,9]){g.beginPath();g.arc(x,0,2.2,0,TAU);g.fill()}}}g.restore()};

/* ================= sound: a skin drum, ringing stones, a bone flute, a crowd of hooves ================= */
let AC=null,OUT=null,WET=null,NOISE=null,DRONE=null,soundLag=0;
const ROOT=[50,45,48,43,47,41,52,50],MODE=[[0,3,5,7,10],[0,2,3,7,9],[0,2,5,7,9],[0,3,5,7,8],[0,1,5,7,8],[0,3,5,6,10],[0,2,4,7,11],[0,2,4,7,9]];
const wake=()=>{if(B.mute)return;if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{AC=new C({latencyHint:'interactive'})}catch(e){return}const k=AC.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.attack.value=.004;k.release.value=.16;OUT=AC.createGain();OUT.gain.value=.86;OUT.connect(k);k.connect(AC.destination);
  NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0),r=rnd(5);for(let i=0;i<d.length;i++)d[i]=r()*2-1;
  /* the cave itself: a short answer from the rock */const n=AC.sampleRate*1.7|0,ib=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const q=ib.getChannelData(c);let l=0;for(let i=0;i<n;i++){l=l*.72+(r()*2-1)*.28;q[i]=l*Math.pow(1-i/n,3.2)*(i<AC.sampleRate*.018?0:1)}}const v=AC.createConvolver();v.buffer=ib;WET=AC.createGain();WET.gain.value=.55;WET.connect(v);v.connect(OUT);
  const o=[0,7,12].map((s,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=i?'sine':'triangle';g.gain.value=[.05,.03,.014][i];o.connect(g);o.start();return {o,g,s}}),dg=AC.createGain();dg.gain.value=0;o.forEach(q=>q.g.connect(dg));dg.connect(OUT);dg.connect(WET);DRONE={o,g:dg,c:-1}}
 if(AC.state!=='running')AC.resume()};
const hz=m=>440*Math.pow(2,(m-69)/12),live=()=>AC&&AC.state==='running'&&!B.mute;
const env=(t,a,p,d)=>{const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,p),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);return g};
const tone=(t,f,type,p,a,d,wet=.3,f2)=>{const o=AC.createOscillator(),g=env(t,a,p,d);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);o.connect(g);g.connect(OUT);if(wet){const w=AC.createGain();w.gain.value=wet;g.connect(w);w.connect(WET)}o.start(t);o.stop(t+a+d+.03)};
const hiss=(t,f,q,p,d,wet=.2,type='bandpass')=>{const s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=env(t,.002,p,d);s.buffer=NOISE;s.loop=true;l.type=type;l.frequency.value=f;l.Q.value=q;s.connect(l);l.connect(g);g.connect(OUT);if(wet){const w=AC.createGain();w.gain.value=wet;g.connect(w);w.connect(WET)}s.start(t,Math.random()*.7);s.stop(t+d+.04)};
const deg=(d,o=0)=>{const c=S.R.c,m=MODE[c],n=m.length;return ROOT[c]+12*(Math.floor(d/n)+o)+m[((d%n)+n)%n]};
/* the tune lies asleep in the hooves: one note for every beat of the ride. Whoever drums it wakes it */
let TUNE=[];const compose=()=>{const r=rnd(S.R.c*991+S.at*17+3),mo=[],n=8;let d=2+Math.floor(r()*3);for(let i=0;i<n;i++){mo.push(d);d=clamp(d+[-2,-1,-1,1,1,2,3][Math.floor(r()*7)],0,8)}const alt=mo.map((x,i)=>i>4?clamp(x+[2,-1,-2][i%3],0,9):x);alt[7]=0;TUNE=[...mo,...mo.slice(0,6),4,2,...mo.map(x=>clamp(x+2,0,9)),...alt]};
const noteOf=b=>TUNE[(S.T.beat.indexOf(b)+TUNE.length)%TUNE.length]||0;
const stoneNote=(t,m,p)=>{tone(t,hz(m),'sine',p,.002,.55,.5);tone(t,hz(m)*2.76,'sine',p*.34,.001,.16,.4);tone(t,hz(m)*5.4,'sine',p*.12,.001,.06,.2)};
const SND={
 drum(q,n){if(!live())return;const t=AC.currentTime;if(q<0){tone(t,120,'sine',.2,.002,.09,.1,80);hiss(t,500,1,.1,.05,.1);return}tone(t,q===2?168:150,'sine',.62,.002,.26,.22,58);tone(t,q===2?250:222,'triangle',.13,.001,.09,.2,120);hiss(t,q===2?1900:1200,.8,q===2?.2:.13,.045,.25);if(n!==undefined)stoneNote(t,deg(n,2),q===2?.17:q===1?.12:.07)},
 hoof(t,k,g){hiss(t,k%2?620:480,2.4,.09*g,.05,.3);tone(t,k%2?130:105,'sine',.09*g,.001,.06,.15,70)},
 tick(n){if(!live())return;const t=AC.currentTime;hiss(t,n===3?1500:1050,5,.3,.05,.4);tone(t,n===3?480:360,'sine',.12,.001,.07,.3)},
 gather(){if(!live())return;const t=AC.currentTime;tone(t,82,'sine',.35,.01,.9,.2,190);hiss(t,320,1.4,.1,.7,.3)},
 leap(q){if(!live())return;const t=AC.currentTime;hiss(t,900,.7,.18,.42,.5);[0,2,4,7].forEach((d,i)=>stoneNote(t+i*.07,deg(d+(q===2?3:0),2),.11))},
 thud(){if(!live())return;const t=AC.currentTime;tone(t,90,'sine',.5,.002,.3,.3,40);hiss(t,240,.8,.25,.18,.3)},
 turn(){if(!live())return;const t=AC.currentTime;hiss(t,1500,.6,.2,.35,.5);for(let i=0;i<4;i++)this.hoof(t+.05+i*.075,i,1.4)},
 miss(){if(!live())return;const t=AC.currentTime;tone(t,96,'triangle',.1,.003,.12,.1,70)},
 join(n){if(!live())return;const t=AC.currentTime;this.neigh(.09,1+n*.04);[0,4,5,7].slice(0,2+Math.min(2,n)).forEach((d,i)=>stoneNote(t+.05+i*.09,deg(d,2),.12))},
 leave(){if(!live())return;const t=AC.currentTime;tone(t,hz(deg(3,1)),'triangle',.12,.01,.3,.5,hz(deg(0,1)))},
 neigh(p=.12,k=1){if(!live())return;const t=AC.currentTime,o=AC.createOscillator(),v=AC.createOscillator(),vg=AC.createGain(),f=AC.createBiquadFilter(),g=env(t,.03,p,.62);o.type='sawtooth';o.frequency.setValueAtTime(620*k,t);o.frequency.linearRampToValueAtTime(980*k,t+.12);o.frequency.exponentialRampToValueAtTime(330*k,t+.65);v.frequency.value=17;vg.gain.value=70;v.connect(vg);vg.connect(o.frequency);f.type='bandpass';f.frequency.value=1300;f.Q.value=1.1;o.connect(f);f.connect(g);g.connect(OUT);const w=AC.createGain();w.gain.value=.6;g.connect(w);w.connect(WET);o.start(t);v.start(t);o.stop(t+.7);v.stop(t+.7)},
 blaze(){if(!live())return;const t=AC.currentTime;[0,2,4,5,7,9].forEach((d,i)=>{stoneNote(t+i*.055,deg(d,2),.15);tone(t+i*.055,hz(deg(d,1)),'triangle',.07,.01,.8,.5)});tone(t,64,'sine',.6,.004,1.1,.4,36);hiss(t,160,.6,.4,.8,.5)},
 claw(){if(!live())return;const t=AC.currentTime,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=env(t,.04,.34,.8);o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.linearRampToValueAtTime(62,t+.8);f.type='lowpass';f.frequency.value=520;o.connect(f);f.connect(g);g.connect(OUT);g.connect(WET);o.start(t);o.stop(t+.9);hiss(t,300,.7,.35,.5,.5)},
 found(){if(!live())return;const t=AC.currentTime;[0,2,4,7,9].forEach((d,i)=>stoneNote(t+i*.1,deg(d,3),.1))},
 stamp(n){if(!live())return;const t=AC.currentTime;tone(t,140,'sine',.4,.002,.18,.4,60);hiss(t,700,.8,.22,.09,.4);stoneNote(t+.02,deg(n*2,2),.13)},
 blow(){if(!live())return;hiss(AC.currentTime,900,.5,.12,.5,.5)},
 call(n,who){if(!live())return;const t=AC.currentTime;tone(t,132,'sine',.3,.002,.2,.9,62);stoneNote(t,deg(n,2),.09);hiss(t,900,1,.1,.05,.8);if(who)hiss(t,500,2,.2,.06,.5)},
 back(){if(!live())return;const t=AC.currentTime;for(let i=0;i<3;i++)this.hoof(t+i*.09,i,.8)},
 touch(){if(!live())return;const t=AC.currentTime;tone(t,190,'sine',.16,.001,.07,.3,120);hiss(t,900,1,.07,.03,.2)}
};
/* the clock. A sound asked for now is heard a little later: the music is sent that much ahead, so that ear and eye agree */
const lagOf=()=>{if(!AC)return 0;const l=AC.outputLatency||AC.baseLatency||0;soundLag=clamp(isFinite(l)?l:0,0,.24);return soundLag};
let sent=-1;const bone=(t,m,p,d)=>{const o=AC.createOscillator(),o2=AC.createOscillator(),v=AC.createOscillator(),vg=AC.createGain(),g=AC.createGain();o.type='sine';o2.type='triangle';o.frequency.value=hz(m);o2.frequency.value=hz(m);v.frequency.value=5.2;vg.gain.value=hz(m)*.008;v.connect(vg);vg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+.05);g.gain.setValueAtTime(p,t+d*.6);g.gain.exponentialRampToValueAtTime(.0001,t+d);const k=AC.createGain();k.gain.value=.25;o.connect(g);o2.connect(k);k.connect(g);g.connect(OUT);const w=AC.createGain();w.gain.value=.8;g.connect(w);w.connect(WET);[o,o2,v].forEach(q=>{q.start(t);q.stop(t+d+.05)});hiss(t,hz(m)*2,3,p*.25,d*.4,.4)};
const voice=(t,m,p,d)=>{for(const x of[0,.12]){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=hz(m+x);f.type='bandpass';f.frequency.value=640;f.Q.value=2.2;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(f);f.connect(g);g.connect(OUT);g.connect(WET);o.start(t);o.stop(t+d+.05)}};
/* what goes with one slot of the way: the more run with you, the more of it there is */
const slotMusic=(i,t)=>{const s=S.T.slot[i];if(!s)return;const q=S.T.secs[s.s-1],k=s.k,h=S.herd.length,on=GAIT[s.g].pat[k]==='x',bar=Math.floor(i/8),ch=[0,0,3,4][bar%4],d=1/(s.r*S.m),solo=q&&(q.kind==='echo'||q.kind==='meet'),low=q&&q.kind==='dark';
 if(on)for(let n=0;n<Math.min(5,h);n++)SND.hoof(t+(n*.37%1)*.028,k+n,.34+.1*n);
 if(k===0){tone(t,hz(deg(ch,0)),'triangle',solo?.1:.17,.006,Math.min(.7,d*2.2),.15);tone(t,hz(deg(ch,-1)),'sine',.2,.005,.3,.05)}
 if(!solo&&h>=1&&k%2===1)hiss(t,5200,1.2,.035+.006*h,.035,.1,'highpass');
 if(!solo&&h>=2&&!low){const a=[0,2,4,2][i%4];tone(t,hz(deg(ch+a,1)),'triangle',.05,.004,.16,.3)}
 if(!solo&&h>=3&&i%4===0&&bar%4<3){const m=TUNE[(bar*2+i/4)%TUNE.length|0]||0;bone(t,deg(m,2),.05,d*(i%8?1.8:3.4))}
 if(h>=5&&i%8===0){voice(t,deg(ch,1),.06,d*7);voice(t,deg(ch+2,1),.045,d*7)}
 if(S.charm==='whistle'&&h>=4&&i%8===6)bone(t,deg(ch+4,3),.028,d*1.5);
 if(S.blaze>0){tone(t,72,'sine',.3,.002,.13,.2,46);if(k%2)hiss(t,1700,.9,.12,.07,.4)}
 if(q&&q.kind==='lion'&&k===0)tone(t,hz(deg(1,0)),'sawtooth',.03,.02,d*1.6,.4);
 if(q&&q.kind==='swim'&&i%2)stoneNote(t,deg([4,7,5,9][i%4],3),.03)};
const music=()=>{if(!live())return;const want=S.phase==='ride'||S.phase==='count'?1:S.phase==='done'?.7:.45;DRONE.g.gain.setTargetAtTime(want*(still?0:1),AC.currentTime,.4);if(DRONE.c!==S.R.c){DRONE.c=S.R.c;for(const q of DRONE.o)q.o.frequency.setTargetAtTime(hz(ROOT[S.R.c]-12+q.s),AC.currentTime,.3)}
 if(S.phase!=='ride'){sent=Math.floor(S.p);return}const lag=lagOf(),ahead=.09+lag;let i=Math.max(sent+1,Math.ceil(S.p-.05)),t=0,p=S.p;while(i<=S.T.end){const s=S.T.slot[Math.max(0,i-1)];t+=Math.max(0,i-Math.max(p,i-1))/(s.r*S.m);if(i-S.p>9||t>ahead)break;slotMusic(i,Math.max(AC.currentTime,AC.currentTime+t-lag));sent=i;p=i;i++}};

/* ================= the picture ================= */
const cv=document.getElementById('wall'),g=cv.getContext('2d',{alpha:false}),probe=document.getElementById('probe'),keysEl=document.getElementById('keys'),INK='#f3e2c0',DIM='#cdb48c',HOT='#ffb648';
let W=390,HH=844,T0=0,B0=844,cap=2,dpr=1,Z=1,zoom=1,GY=500,HX=110,DR=50,DY=780,wideAs=false;
let vd=1,turnT=9,U=0,U0=0,heat=0,drumHit=0,drumQ=0,shake=0,fireT=0,flick=1,lightR=1,calm=false,segN=0,flash=0;
const STRIKE=36,ZG={w:1.02,t:.92,c:.82,g:.72};
const parts=[],pops=[],blooms=[],SPR={};
let ROCK=null,ROCKC=-1;const rock=c=>{if(ROCKC!==c){ROCK=stone(c);ROCKC=c}return ROCK};
/* on a big screen everything is drawn larger, not only the wall: K is how much. A phone has 1 */
let K=1;const size=()=>{const iw=Page.innerWidth,ih=Page.innerHeight;const c=getComputedStyle(probe);K=iw>700?clamp(Math.min(iw/1000,(ih-(parseFloat(c.paddingTop)||0)-(parseFloat(c.paddingBottom)||0))/620),1,2.4):1;W=iw/K;HH=ih/K;T0=(parseFloat(c.paddingTop)||0)/K;B0=HH-(parseFloat(c.paddingBottom)||0)/K;dpr=Math.min(cap,window.devicePixelRatio||1)*K;cv.width=Math.round(W*dpr);cv.height=Math.round(HH*dpr);const room=B0-T0;Z=clamp(Math.min(Math.max(W/390,.92),room/660),.66,1.5);DR=clamp(room*.066,38,56);DY=B0-DR-(room>560?20:10);GY=T0+(DY-DR-T0)*.735;const s=document.getElementById('snd');s.style.cssText=`left:${(W-54)*K}px;top:${(T0+4)*K}px;width:${48*K}px;height:${48*K}px`;keysEl.style.transform=K>1?`scale(${K})`:''};

/* sprites that are painted once */
const spr=(k,f)=>SPR[k]||(SPR[k]=f());
const faded=k=>spr('an'+k,()=>{const [c,q]=mk(300,260,1.5);q.translate(140,235);if(k==='horse')horse(q,wildLook(2),{g:'t',f:.2,wild:0});else animal(q,k,.13,{});q.setTransform(1,0,0,1,0,0);grainOn(q,c.width,c.height,0,0);grainOn(q,c.width,c.height,90,60);return c});
const LIGHT=spr('light',()=>{const [c,q]=mk(128,128),r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#ffe9c2');r.addColorStop(.3,'#f5cf98');r.addColorStop(.58,'#a87650');r.addColorStop(.82,'#4a2f24');r.addColorStop(1,'#1d1210');q.fillStyle=r;q.fillRect(0,0,128,128);return c});
const COLD=spr('cold',()=>{const [c,q]=mk(128,128),r=q.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff0d2');r.addColorStop(.34,'#d8cbd0');r.addColorStop(.62,'#7d80a8');r.addColorStop(.85,'#393d63');r.addColorStop(1,'#1a1c34');q.fillStyle=r;q.fillRect(0,0,128,128);return c});
const GLOW=spr('glow',()=>{const [c,q]=mk(64,64),r=q.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,190,90,.9)');r.addColorStop(.4,'rgba(255,130,40,.34)');r.addColorStop(1,'rgba(255,90,20,0)');q.fillStyle=r;q.fillRect(0,0,64,64);return c});
const DOTC=['#ffc661','#ffc661','#b9e6e6','#ffe2a0','#ffcf70','#ffbd66','#fff2c4','#ffc661'];

/* where things are. A place on the wall is u, along the way, and y, up from the ground */
const X=u=>HX+vd*(u-U)*zoom,gy=u=>13*Math.sin(u*.0043+1)+7*Math.sin(u*.0101),Y=(u,y=0)=>GY+(gy(u)-y)*zoom,span=()=>[U-(vd>0?HX:W-HX)/zoom-60,U+(vd>0?W-HX:HX)/zoom+60];
const uOf=i=>{const e=S.T.end;if(i<=0)return i*46;if(i>e)return S.T.slot[e].u+(i-e)*46;return whereIs(S,i)};
/* between two turns lies one piece of wall. What is on the others is not there */
const bounds=()=>{let a=-1e9,b=1e9;let n=0;for(const q of S.T.beat)if(q.kind==='turn'){n++;const u=uOf(q.i)+STRIKE+70;if(n<=segN)a=u-150;else{b=u;break}}return [a,b]};
const paint=(()=>{let c=null,q=null,s0=0;return (H,x,y,sc,dir,o,al=1,ox=0)=>{const s=sc*dpr,w=Math.ceil(390*s),h=Math.ceil(290*s);if(!c||c.width<w||c.height<h){[c,q]=mk(Math.max(w,c?c.width:0),Math.max(h,c?c.height:0))}q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.setTransform(s,0,0,s,190*s,232*s);if(o.rot)q.rotate(o.rot);const r=o.kind?animal(q,o.kind,o.f,o):horse(q,H,o);q.setTransform(1,0,0,1,0,0);
 q.globalCompositeOperation='destination-out';q.fillStyle=q.createPattern(grain(),'repeat');const gx=((dir*ox*dpr%256)+256)%256;q.save();q.translate(-gx,0);q.fillRect(0,0,w+256,h);q.restore();q.globalCompositeOperation='source-over';
 g.save();g.translate(x,y);g.scale(dir,1);g.globalAlpha*=al;g.drawImage(c,0,0,w,h,-190*sc,-232*sc,390*sc,290*sc);g.restore();return r}})();

/* where the others run: one above the other, the way they were always painted */
const PLACE=[[-74,60,.84],[46,104,.78],[-40,150,.72],[104,176,.68],[-96,208,.64],[22,232,.6],[150,70,.7],[-120,120,.66]];
const spot=n=>{const p=PLACE[n%PLACE.length],k=W>700?1.35:1;return [p[0]*k,p[1],p[2]]};
const stride=(p,off=0)=>{const s=slotAt(S,p),i=clamp(Math.floor(p),0,S.T.end),f=(s.k+(p-i))/s.n+off;return [s.g,((f%1)+1)%1]};

/* the leap or the swim that is under way */
const flight=()=>{for(let k=Math.max(0,S.nb-1);k<S.T.beat.length;k++){const b=S.T.beat[k];if(b.i>S.p+1)break;if(b.kind!=='hold')continue;const e=b.i+b.len;if(b.st===2)return {b,ga:clamp((S.p-b.i)/b.len,0,1)};if(!b.air)continue;if(b.st===0&&S.p<e)continue;const from=b.off||e,to=e+b.air-.15;if(S.p>=from&&S.p<to)return {b,a:(S.p-from)/(to-from),ok:b.st===1}}return null};
const pose=()=>{const o={t:fireT,ears:S.phase==='stand'?-.6:0},P=S.phase;let y=0;
 if(P==='sleep'){const want=3-S.rise;S.lie=S.lie===undefined?3:S.lie;o.lie=S.lie;o.g='w';o.move=0;return [o,0]}
 if(P==='wait'||P==='stand'||P==='done'||P==='count'){const [q,f]=stride(S.p);o.g=q==='g'||q==='c'?'w':q;o.f=P==='count'?.2:f;o.move=S.mv=mix(S.mv===undefined?0:S.mv,P==='count'?.12:0,.12);o.look=P==='count'?0:clamp((S.idle||0)*1.4-.6,0,1);if(P==='count')o.rot=0;if(P==='done'&&pet>0)o.look=1;return [o,0]}
 const [q,f]=stride(S.p);o.g=q;o.f=f;S.mv=mix(S.mv===undefined?1:S.mv,P==='hush'?0:1,.15);o.move=S.mv;o.scared=afraid(S);const F=flight();if(F){const sw=F.b.air===0;if(sw)o.swim=1;else if(F.ga!==undefined)o.gather=F.ga;else{const a=F.a;o.air=a;y=4*a*(1-a)*(F.ok?58+F.b.air*7:34)*(F.b.air>3?1.15:1);if(!F.ok)o.rot=Math.sin(a*9)*.12}}
 const s=secAt(S,S.p);if(s&&s.kind==='swim')o.swim=1;if(turnT<.55){o.rear=Math.sin(clamp(turnT/.55,0,1)*Math.PI);o.move=.2}if(S.trip>0)o.rot=(o.rot||0)+Math.sin(S.trip*18)*.05*S.trip*2;return [o,y]};

const dust=(n,u,y,c,v=120,o={})=>{if(calm)n=Math.ceil(n/3);for(let i=0;i<n&&parts.length<170;i++){const a=-Math.PI*Math.random();parts.push({u,y,vu:Math.cos(a)*v*(.4+Math.random())*.8+(o.vu||0),vy:-Math.sin(a)*v*(.3+Math.random()),t:0,d:.45+Math.random()*.6,s:1.5+Math.random()*3.4,c,gr:o.gr===undefined?260:o.gr})}};
const pop=(s,o={})=>{if(o.y===undefined)pops.length=0;pops.push({s,t:0,d:o.d||1.8,z:o.z||17,c:o.c||INK})};
const bloom=(b,q)=>{blooms.push({u:uOf(b.i)+STRIKE,k:q,t:0,seg:segN,n:b.i,c:S.R.c,h:S.herd.length>=3||S.blaze>0?1:0});if(blooms.length>40)blooms.shift()};
const BLC=[['#5f7a3a','#8a9a3f','#b3522a'],['#8a3218','#d0983c','#b3522a'],['#4a7f7e','#8fbdb4','#dfe9d0'],['#eadfc6','#d9c08e','#b3522a'],['#8a5f9e','#c98ab0','#e2a24a'],['#e2682a','#ffb648','#8a3218'],['#fff2c4','#9fc3e6','#e7a9c9'],['#b3522a','#d0983c','#2b211d']];

/* ---------- the wall and what is on it */
const tiled=(R,x,y,T)=>{g.save();g.beginPath();g.rect(-9,-9,W+18,HH+18);g.clip();g.translate(x,y);const k=T/TILE;g.scale(k,k);g.fillStyle=R.pat||(R.pat=g.createPattern(R,'repeat'));g.fillRect((-x-9)/k,(-y-9)/k,(W+18)/k,(HH+18)/k);g.restore()};
const drawRock=()=>{const T=TILEW*zoom*1.02,o=vd*U*zoom*-1+HX+segN*311;tiled(rock(S.R.c),((o%T)+T)%T-T,((GY%T)+T)%T-T,T)};
const SIGNS=(q,k,c)=>{q.strokeStyle=q.fillStyle=c;q.lineCap='round';q.lineWidth=5;if(k===0)for(let i=0;i<7;i++){q.beginPath();q.arc(-60+i*20,Math.sin(i)*3,5.5,0,TAU);q.fill()}else if(k===1)for(let r=8;r<44;r+=11){q.beginPath();q.arc(0,0,r,0,TAU);q.stroke()}else if(k===2){for(let i=0;i<5;i++){q.beginPath();q.moveTo(-36+i*18,-26);q.lineTo(-30+i*18,26);q.stroke()}q.beginPath();q.moveTo(-46,6);q.lineTo(52,-4);q.stroke()}else if(k===3){q.beginPath();for(let i=0;i<=8;i++)q.lineTo(-56+i*14,i%2?-14:14);q.stroke()}else{q.beginPath();q.arc(0,0,15,0,TAU);q.stroke();for(let i=0;i<10;i++){const a=i/10*TAU;q.beginPath();q.moveTo(Math.cos(a)*22,Math.sin(a)*22);q.lineTo(Math.cos(a)*32,Math.sin(a)*32);q.stroke()}}};
const signSpr=(k,c)=>spr('sg'+k+c,()=>{const [q,w]=mk(140,110,1.5);w.translate(70,55);SIGNS(w,k,c);w.setTransform(1,0,0,1,0,0);grainOn(w,q.width,q.height,k*40,20);grainOn(w,q.width,q.height,k*40+99,120);return q});
const WALLS=[['horse','stag','bull'],['stag','horse','ibex'],['crane','horse','stag'],['ibex','bull','horse'],['bear','bull','mammoth'],['mammoth','bear','bull'],['bear','horse','crane'],[]];
const drawOld=(lo,hi,A,Bd)=>{const c=S.R.c,L=WALLS[c];if(!L.length)return;const w=430;for(let i=Math.floor(lo/w)-1;i<=Math.ceil(hi/w);i++){const r=rnd(i*733+segN*97+S.at*31+5),u=i*w+r()*120+90;if(u<A+120||u>Bd-120)continue;const k=L[Math.floor(r()*L.length)],wide=W>700,sc=(wide?.66+r()*.14:.95+r()*.35)*zoom,y=wide?Math.max(170,(GY-T0-46)/(Z*1.02)-215*sc/zoom)-r()*24:300+r()*70,d=r()<.7?vd:-vd,bobs=S.blaze>0&&!calm?Math.sin(fireT*13+i)*7:0;
  g.save();g.translate(X(u),Y(u,y)+bobs);g.scale(d*sc,sc);g.globalAlpha=.5+.45*heat;g.drawImage(faded(k),-140,-235,300,260);g.restore();
  const k2=Math.floor(r()*5),u2=u+200+r()*60,y2=r()<.5?215+r()*60:430+r()*120;if(u2>A+80&&u2<Bd-80){g.globalAlpha=.55+.4*heat;const q=signSpr(k2,r()<.5?'#7d2c16':'#2b211d');g.drawImage(q,X(u2)-70*sc*.8,Y(u2,y2)-55*sc*.8,140*sc*.8,110*sc*.8)}
  const u3=u-110+r()*50,hs=r()<.5?17:22;if(u3>A+60&&r()<.75){g.globalAlpha=.75;const q=spr('hb'+(i&1)+hs,()=>handBlown(hs,i&1?'#8a3218':'#2f211b',hs+(i&1)));const y3=r()<.55?-92:150+r()*40;g.drawImage(q,X(u3)-hs*2*zoom,Y(u3,y3)-hs*2*zoom,hs*4*zoom,hs*4*zoom)}g.globalAlpha=1}};

const gaps=()=>{const o=[];for(let k=Math.max(0,S.nb-3);k<S.T.beat.length;k++){const b=S.T.beat[k];if(b.i>S.p+26)break;if(b.kind==='hold'&&b.air){const e=b.i+b.len;o.push([uOf(e)+STRIKE+16,uOf(e+b.air)+STRIKE-34,b])}}return o};
const inSwim=()=>{for(const q of S.T.secs)if(q.kind==='swim'&&q.to>S.p-9&&q.from<S.p+22)return [uOf(q.from)-20,uOf(q.to)+30];return null};
const drawGround=(lo,hi,A,Bd)=>{const c=S.R.c,a=Math.max(lo,A),b=Math.min(hi,Bd),G=gaps(),runs=[];let u=a;for(const q of G){if(q[1]<a||q[0]>b)continue;if(q[0]>u)runs.push([u,q[0]]);u=q[1]}if(u<b)runs.push([u,b]);const bot=HH+20,sw=inSwim();
 const shade=g.createLinearGradient(0,GY-6,0,GY+190*zoom);shade.addColorStop(0,c===6?'rgba(8,10,30,.2)':'rgba(30,15,8,.3)');shade.addColorStop(1,c===6?'rgba(8,10,30,.75)':'rgba(24,12,8,.72)');
 for(const [p,q] of runs){const n=Math.max(2,Math.ceil((q-p)/34)),pts=[];for(let i=0;i<=n;i++){const x=p+(q-p)*i/n;pts.push([X(x),Y(x)+Math.sin(x*.13)*1.2])}g.fillStyle=shade;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(const t of pts)g.lineTo(t[0],t[1]);g.lineTo(pts[n][0],bot);g.lineTo(pts[0][0],bot);g.closePath();g.fill();
  g.lineCap=g.lineJoin='round';g.strokeStyle=c===6?'#d9dcf4':'#21130d';g.lineWidth=(c===6?2.4:6)*zoom;curve(g,pts);g.stroke();if(c!==6){g.strokeStyle=c===5?'#e8743a':c===3?'#efe2c2':'#a4522a';g.lineWidth=2.2*zoom;g.beginPath();pts.forEach((t,i)=>i?g.lineTo(t[0],t[1]+5*zoom):g.moveTo(t[0],t[1]+5*zoom));g.stroke()}
  if(c===3){/* ribs of something very large */g.strokeStyle='#e9dcbc';g.lineWidth=7*zoom;for(let x=Math.ceil(p/58)*58;x<q-20;x+=58){g.beginPath();g.moveTo(X(x),Y(x)+7*zoom);g.bezierCurveTo(X(x+26),Y(x)+40*zoom,X(x+22),Y(x)+96*zoom,X(x-8),Y(x)+128*zoom);g.stroke();g.fillStyle='#f3e8cc';g.beginPath();g.ellipse(X(x),Y(x)+6*zoom,13*zoom,7*zoom,0,0,TAU);g.fill()}}
  if(c===6){g.fillStyle='#fff6d8';for(let x=Math.ceil(p/47)*47;x<q;x+=47){g.beginPath();g.arc(X(x),Y(x),(1.6+Math.abs(x%3))*zoom,0,TAU);g.fill()}}}
 for(const [p,q,b2] of G){if(q<a||p>b)continue;const x0=X(p),x1=X(q),l=Math.min(x0,x1),w=Math.abs(x1-x0),f=g.createLinearGradient(0,GY,0,GY+150*zoom);f.addColorStop(0,'rgba(8,4,3,.55)');f.addColorStop(1,'rgba(4,2,2,1)');g.fillStyle=f;g.beginPath();g.moveTo(l,Y(p)+2);g.lineTo(l-3*zoom,GY+34*zoom);g.lineTo(l+5*zoom,GY+80*zoom);g.lineTo(l-2,bot);g.lineTo(l+w+2,bot);g.lineTo(l+w-5*zoom,GY+96*zoom);g.lineTo(l+w+3*zoom,GY+44*zoom);g.lineTo(l+w,Y(q)+2);g.closePath();g.fill();if(c===5){g.fillStyle='rgba(255,110,30,.35)';g.fillRect(l+w*.1,GY+120*zoom,w*.8,HH)}}
 if(sw){const x0=X(Math.max(sw[0],a)),x1=X(Math.min(sw[1],b)),l=Math.min(x0,x1),w=Math.abs(x1-x0);if(w>4&&sw[0]<b&&sw[1]>a){const y=GY-16*zoom,f=g.createLinearGradient(0,y,0,y+170*zoom);f.addColorStop(0,'rgba(78,128,140,.8)');f.addColorStop(1,'rgba(14,34,44,.94)');g.fillStyle=f;g.beginPath();g.moveTo(l,bot);for(let x=0;x<=w;x+=14)g.lineTo(l+x,y+Math.sin((l+x)*.03+fireT*2.4)*3.2*zoom);g.lineTo(l+w,bot);g.fill();S.waterY=y;g.strokeStyle='rgba(214,240,232,.8)';g.lineWidth=2.4;for(let r=0;r<4;r++){g.globalAlpha=.8-r*.2;g.beginPath();for(let x=0;x<=w;x+=14){const yy=y+r*24*zoom+Math.sin((l+x)*.03+fireT*2.4+r)*3.2*zoom;if(r&&Math.floor((l+x+r*31)/40)%2)g.moveTo(l+x,yy);else x?g.lineTo(l+x,yy):g.moveTo(l+x,yy)}g.stroke()}g.globalAlpha=1}}};
/* the end of a piece of wall: a fold in the rock, and the dark */
const drawEnds=(A,Bd)=>{for(const [u,s] of[[A,-1],[Bd,1]]){if(Math.abs(u)>1e8)continue;const x=X(u),d=s*vd,y=0;if(d>0&&x>W+30||d<0&&x<-30)continue;const q=g.createLinearGradient(x-d*70*zoom,0,x+d*26,0);q.addColorStop(0,'rgba(12,6,4,0)');q.addColorStop(.7,'rgba(12,6,4,.8)');q.addColorStop(1,W>700?'rgba(8,4,3,.88)':'rgba(8,4,3,1)');g.fillStyle=q;g.fillRect(d>0?x-70*zoom:0,0,d>0?W-x+70*zoom:x+70*zoom,HH)}};
const drawPlants=()=>{const c=S.R.c;for(const b of blooms){if(b.seg!==segN)continue;const x=X(b.u);if(x<-60||x>W+60)continue;const s=(b.k===2?1.05:b.k===1?.8:.55)*(b.h?1.2:1)*zoom,e=b.t<.35?Math.sin(b.t/.35*Math.PI*.62)*1.05:1,q=spr('pl'+c+b.n%3,()=>plant(c>6?0:c,BLC[c][b.n%3],c*31+b.n%3*7+1)),y=Y(b.u)+4*zoom;g.save();g.translate(x,y);g.scale(s*(1.2-.2*e),s*e);g.drawImage(q,-40,-86,80,90);g.restore()}};

/* the beats. They lie on the ground, and the horse comes to them */
const beatC=b=>{const c=S.R.c;return b.faint?'#d8c7a0':DOTC[c]};
const drawBeats=(A,Bd)=>{const sec=secAt(S,S.p),dark=darkness>.3,reach=(S.gift==='light'||S.charm==='feather'?1.8:1);
 /* where the hoof comes down */if(S.phase==='ride'||S.phase==='count'||S.phase==='hush'){const x=X(U+STRIKE),y=Y(U+STRIKE)+15*zoom,r=(17+drumHit*5)*zoom;g.globalAlpha=.5+.4*drumHit;g.strokeStyle='rgba(28,14,8,.8)';g.lineWidth=5;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.strokeStyle='#f3e2c0';g.lineWidth=2;g.stroke();g.globalAlpha=1}
 for(let k=Math.max(0,S.nb-14);k<S.T.beat.length;k++){const b=S.T.beat[k],u=uOf(b.i)+STRIKE;if(b.i>S.p+24||u>Bd+20)break;if(u<A)continue;const x=X(u),y=Y(u)+15*zoom,d=b.i-S.p;if(!b.call&&(x<-120||x>W+260))continue;let al=dark?clamp(1.25-Math.abs(x-HX)/(170*reach),.0,1):1;al*=clamp((26-(b.i-S.p))/4,0,1);g.globalAlpha=al;
  if(b.kind==='tap'){if(b.call){if(b.st&&S.p<b.i+16){/* the mark the echo leaves hangs over the place where it wants an answer */const v=clamp(1-(S.p-b.i-7)/8,0,1),e=clamp((S.p-b.i)*3,0,1),X2=X(uOf(b.i+8)+STRIKE),near=e;g.globalAlpha=al*(S.charm==='shell'||S.gift==='ear'?1:v);const q=spr('call',()=>{const [c,w]=mk(60,60,2);w.translate(30,34);w.fillStyle=w.strokeStyle='#5a1f10';handShape(w,18);w.fillStyle=w.strokeStyle='#ffd98a';w.scale(.86,.86);handShape(w,18);return c}),s=(1.5-.5*e)*zoom*1.05;g.drawImage(q,X2-30*s,Y(uOf(b.i+8))-44*zoom-30*s,60*s,60*s)}continue}
   if(b.st===1)continue;const near=clamp(1-Math.abs(d)/1.6,0,1),r=(b.faint?9:10.5)*(1+near*.35)*zoom*(W<500?1.08:1.2),miss=b.st<0;
   if(b.faint&&!miss&&!(S.gift==='ear'||S.charm==='shell')){g.globalAlpha=al*.85;g.strokeStyle='rgba(28,14,8,.8)';g.lineWidth=5;g.beginPath();g.arc(x,y,r*.7,0,TAU);g.stroke();g.strokeStyle='#e8d3a2';g.lineWidth=2;g.stroke();continue}
   const q=spr((miss?'bm':'bt')+S.R.c+k%3,()=>blot(12,miss?'#5b4434':beatC(b),k%3+1));if(miss)g.globalAlpha=al*.55;else if(near>.05){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=al*near*.75;g.drawImage(GLOW,x-r*2.6,y-r*2.6,r*5.2,r*5.2);g.restore()}g.drawImage(q,x-r*2,y-r*2,r*4,r*4)}
  else if(b.kind==='hold'){const e=b.i+b.len,u2=uOf(e)+STRIKE,on=b.st===2,pr=on?clamp((S.p-b.i)/b.len,0,1):b.st===1?1:0,col=b.air?'#ff9a4a':'#aee3e6',N=14,pt=[];if(b.st===1)continue;for(let i=0;i<=N;i++){const q=u+(u2-u)*i/N;pt.push([X(q),Y(q)+15*zoom])}const th=17*zoom;g.lineCap='round';g.strokeStyle='rgba(28,13,7,.8)';g.lineWidth=th+5;curve(g,pt);g.stroke();g.strokeStyle=b.st<0?'#6b5140':col;g.lineWidth=th;g.stroke();if(on){const m=Math.max(1,Math.round(pr*N));g.strokeStyle='#fff3cf';g.lineWidth=th*.62;curve(g,pt.slice(0,m+1));g.stroke()}
   if(b.st>=0){const q=spr('bh'+(b.air?1:0),()=>blot(12,b.air?'#ffd08a':'#e2fbf6',4)),r=14*zoom;if(!on)g.drawImage(q,x-r*2,y-r*2,r*4,r*4);
    if(b.air){/* a row of blots shows the way over */const u3=uOf(e+b.air)+STRIKE;g.fillStyle=INK;g.strokeStyle='rgba(28,13,7,.7)';g.lineWidth=2;for(let i=0;i<=7;i++){const t=(i+.4)/8,q=mix(u2,u3,t),px=X(q),py=Y(q)-4*t*(1-t)*104*zoom+(8)*zoom;g.globalAlpha=al*(.55+.4*Math.sin(fireT*7-i*.8));g.beginPath();g.arc(px,py,(i===7?6:3.8)*zoom,0,TAU);g.stroke();g.fill()}g.globalAlpha=al}
    else{const x2=X(u2),y2=y;g.fillStyle='#e2fbf6';g.strokeStyle='rgba(20,30,34,.8)';g.lineWidth=2.5;g.beginPath();g.arc(x2,y2,8*zoom,0,TAU);g.fill();g.stroke()}}}
  else if(b.kind==='turn'&&!b.up){const s=1.05*zoom,by=GY-70*zoom,bx=x-vd*6*zoom,pu=calm?0:Math.sin(fireT*6)*4;g.save();g.translate(bx-vd*pu,by);g.scale(vd*s,s);g.lineCap=g.lineJoin='round';for(const [c,w] of[['rgba(28,13,7,.85)',19],['#ffcf70',11]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-26,34);g.bezierCurveTo(48,40,52,-34,-4,-34);g.lineTo(-44,-34);g.stroke();g.beginPath();g.moveTo(-26,-54);g.lineTo(-48,-34);g.lineTo(-26,-14);g.stroke()}g.restore()}
  g.globalAlpha=1}};

let darkness=0;
const drawBeasts=()=>{const q=S.T.secs.find(q=>q.kind==='duet'&&S.p>q.from-5&&S.p<q.to+14);if(q){const inn=ease((S.p-q.from+5)/5),out=q.on===2&&!S.joined?ease((S.p-q.to)/8):0,run=stride(S.p,.5),k=q.who,h=k==='crane'?205:118,x=HX+vd*(mix(-300,W>700?210:132,inn)-out*0)*zoom,u=U;if(out<1){const step=S.p*.5%1;paint(null,x,Y(u,h+(k==='crane'?Math.sin(fireT*2)*10:0)),zoom*(k==='mammoth'?.86:.88),vd,{kind:k,f:k==='crane'?S.p*.5:step,t:fireT},1-out,U*zoom)}}
 else if(S.joined&&S.p>1){const k=S.joined;paint(null,HX+vd*(W>700?190:128)*zoom,Y(U,k==='crane'?290:112),zoom*.74,vd,{kind:k,f:S.p*.5,t:fireT},1,U*zoom)}};
const drawLion=()=>{const s=secAt(S,S.p+2);if(s&&s.kind==='lion'||S.lionOut>0){const near=S.lionX===undefined?-330:S.lionX;paint(null,HX+vd*near*zoom,Y(U,0)+3,zoom*1.02,vd,{kind:'lion',f:S.p*.42,t:fireT,bite:S.lion<1.6||S.lionOut>1.4},1,U*zoom)}};
const lionRun=dt=>{const s=secAt(S,S.p+2),L=s&&s.kind==='lion';if(!L&&!(S.lionOut>0)){S.lionX=undefined;return}S.lionX=mix(S.lionX===undefined?-330:S.lionX,L?-(W>700?100+S.lion*55:98+S.lion*26):-420,Math.min(1,dt*2.2))};
const drawHerd=()=>{const order=S.herd.map((q,i)=>[q,i]).sort((a,b)=>spot(b[0].n)[1]-spot(a[0].n)[1]);for(const [q] of order){const [dx0,dy0,sc]=spot(q.n),lw=W>700&&rest&&rest.res?ease(rest.t/1.1):0,dx=dx0*(1+.6*lw),dy=dy0*mix(1,clamp(((GY-T0-150)/zoom-96)/232,.3,1),lw),e=ease(q.t/.9),H=/^wild/.test(q.id)?wildLook(+q.id.slice(4)+S.at):horseOf(B,q.id),wd=/^wild/.test(q.id),[gg,f]=stride(S.p,q.n*.13),mv=S.mv===undefined?1:S.mv,lag=S.phase==='ride'?Math.sin(fireT*.9+q.n*2)*7:0;let y=dy,o={g:gg,f,move:mv,t:fireT+q.n*3,wild:wd?1:0};
  const u2=U+dx*zoom;const F=flight();if(F&&F.a!==undefined){const a=clamp(F.a*1.15-(q.n%3)*.07,0,1);o.air=a;y+=4*a*(1-a)*46}else if(F&&F.b.air===0)o.swim=0;if(turnT<.6){o.rear=Math.sin(clamp(turnT/.6,0,1)*Math.PI)*.8;o.move=.2}
  if(S.phase==='done'){o.g='w';const gr=(Math.sin(fireT*.4+q.n*1.9)+.4);o.graze=clamp(gr,0,1)*(pet>0?0:1)}const foal=B.foals.find(k=>k.id===q.id&&k.age<4)?.76:1;
  /* a strip of ground of its own */const hx=HX+vd*(dx+lag-(1-e)*150)*zoom,hy=Y(U,y);g.globalAlpha=.26*e;g.strokeStyle='#2a1710';g.lineWidth=3*zoom;g.lineCap='round';g.beginPath();g.moveTo(hx-58*sc*zoom,Y(U,dy)+2);g.quadraticCurveTo(hx,Y(U,dy)+5,hx+62*sc*zoom,Y(U,dy)+1);g.stroke();g.globalAlpha=1;paint(H,hx,hy,zoom*sc*foal,vd,o,e,U*zoom)}};
let lastFeet=null;const drawHorse=()=>{const [o,y]=pose(),H=S.H,foal=B.foals.find(k=>k.id===H.id&&k.age<4)?.8:1;let dir=vd;if(turnT<.5){const k=clamp(turnT/.42,0,1);dir=(S.dir===vd?1:1)*mix(-1,1,ease(k))*vd;if(turnT<.22)dir=mix(1,0,turnT/.22)*vd;else dir=mix(0,1,(turnT-.22)/.26)*vd;dir=Math.abs(dir)<.06?.06*vd:dir}
 const x=HX,yy=Y(U,y)+(o.swim?6*zoom:0);if(!o.swim&&o.lie===undefined){g.fillStyle='rgba(20,9,5,.34)';g.beginPath();g.ellipse(x,Y(U)+3,66*zoom*(1-y/300),7*zoom,0,0,TAU);g.fill()}
 const know=S.lv>=5||S.blaze>0;if(know){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(S.blaze>0?.55:.25)*(calm?.7:.85+.15*Math.sin(fireT*9));g.drawImage(GLOW,x-150*zoom,yy-190*zoom,300*zoom,250*zoom);g.restore()}
 paint(H,x,yy,zoom*foal*1.04,dir,o,1,U*zoom);if(o.swim){/* the water closes over the legs */g.save();g.beginPath();g.rect(x-100*zoom,GY-15*zoom,200*zoom,60*zoom);g.clip();const q=g.createLinearGradient(x-100*zoom,0,x+100*zoom,0);q.addColorStop(0,'rgba(58,104,118,0)');q.addColorStop(.3,'rgba(58,104,118,.72)');q.addColorStop(.7,'rgba(58,104,118,.72)');q.addColorStop(1,'rgba(58,104,118,0)');g.fillStyle=q;g.fillRect(x-100*zoom,GY-14*zoom+Math.sin(fireT*3)*2,200*zoom,60*zoom);g.restore()}};
const drawBits=()=>{for(const p of parts){g.globalAlpha=clamp(1.3*(1-p.t/p.d),0,1);g.fillStyle=p.c;g.beginPath();g.arc(X(p.u),GY-p.y*zoom,p.s*zoom*(1-.4*p.t/p.d),0,TAU);g.fill()}g.globalAlpha=1};
const drawBats=()=>{if(darkness<.05&&S.R.c!==4)return;const n=calm?6:S.R.c===4?22:9,k=Math.max(darkness,S.R.c===4?.45:0);g.fillStyle='rgba(18,9,16,.9)';for(let i=0;i<n*k;i++){const s=6+i%4*3.4,x=((i*137+fireT*(60+i%5*34)*(i%2?1:-1))%(W+120)+W+120)%(W+120)-60,y=T0+60+(i*71)%(GY-T0-150)+Math.sin(fireT*3+i)*22;bat(g,x,y,s,Math.sin(fireT*16+i*2))}};
const drawLight=()=>{const c=S.R.c,cold=c===6;/* the fire */let R=Math.max(W*.86,(B0-T0)*.68)*flick*(1+.12*heat+(S.blaze>0?.25:0))*lightR;const near=(S.gift==='light'||S.charm==='feather'?280:168)*(1+Math.min(1,S.row/24)*.35)*zoom/.8;R=mix(R,near*flick,darkness);const px=v=>Math.round(v*dpr)/dpr;R=px(R);const lx=px(HX+vd*mix(W*.17,34,darkness)),ly=px(GY-mix(70,40,darkness)*zoom);g.globalCompositeOperation='multiply';const im=cold?COLD:LIGHT;g.drawImage(im,lx-R,ly-R,R*2,R*2);g.fillStyle=cold?'#1a1c34':'#1d1210';const l=lx-R,r=lx+R,t=ly-R,b=ly+R;if(t>0)g.fillRect(0,0,W,t);if(b<HH)g.fillRect(0,b,W,HH-b);const tt=Math.max(0,t),bb=Math.min(HH,b);if(l>0)g.fillRect(0,tt,l,bb-tt);if(r<W)g.fillRect(r,tt,W-r,bb-tt);g.globalCompositeOperation='source-over';
 if(darkness>.5){const q=g.createRadialGradient(lx,ly,R*.7,lx,ly,R*1.05);q.addColorStop(0,'rgba(9,5,7,0)');q.addColorStop(1,'rgba(9,5,7,1)');g.globalAlpha=(darkness-.5)*.9;g.fillStyle=q;g.fillRect(0,0,W,HH);g.globalAlpha=1}
 g.globalCompositeOperation='lighter';g.globalAlpha=.42*flick+drumHit*.2;g.drawImage(GLOW,W/2-W*.7,DY-170,W*1.4,420);if(flash>0){g.globalAlpha=flash*.5;g.drawImage(GLOW,lx-R,ly-R,R*2,R*2)}g.globalAlpha=1;g.globalCompositeOperation='source-over'};
/* rock that hangs in front, and the drum */
const FRONT=(k,w,h,up)=>spr('fr'+k+up,()=>{const [c,q]=mk(w,h,1),r=rnd(k*9+up);q.fillStyle='#0d0706';q.beginPath();q.moveTo(0,up?0:h);const p=[];for(let x=0;x<=w;x+=22){const e=Math.sin(x/w*Math.PI);let y=(12+r()*16)*(.4+e);if(r()<.24)y+=r()*h*.62*e;p.push([x,up?y:h-y])}q.lineTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const m=(p[i-1][0]+p[i][0])/2;q.quadraticCurveTo(p[i-1][0]+6,p[i-1][1],p[i][0],p[i][1])}q.lineTo(w,up?0:h);q.fill();q.strokeStyle='rgba(255,150,70,.34)';q.lineWidth=1.6;q.beginPath();p.forEach((a,i)=>i?q.quadraticCurveTo(p[i-1][0]+6,p[i-1][1],a[0],a[1]):q.moveTo(a[0],a[1]));q.stroke();return c});
const drawFront=()=>{const w=620,o=((-vd*U*zoom*1.35)%w+w)%w-w;for(let x=o,i=0;x<W;x+=w,i++){g.drawImage(FRONT(1,w,150,1),x,T0-58,w,150);if(T0>58){g.fillStyle='#0d0706';g.fillRect(x,0,w,T0-57)}}g.fillStyle='#0d0706';if(T0>0)g.fillRect(0,0,W,Math.max(0,T0-56))};
const drumSpr=()=>spr('drum'+Math.round(DR),()=>{const r=DR,[c,q]=mk(r*3,r*3,2);q.translate(r*1.5,r*1.5);q.fillStyle='#3a1f12';q.beginPath();q.moveTo(-r,0);q.quadraticCurveTo(-r*.94,r*.9,-r*.6,r*1.1);q.lineTo(r*.6,r*1.1);q.quadraticCurveTo(r*.94,r*.9,r,0);q.fill();q.strokeStyle='#8a4a26';q.lineWidth=2.2;for(let i=0;i<9;i++){const x=-r*.92+i*r*.23;q.beginPath();q.moveTo(x,r*.34*Math.sqrt(Math.max(0,1-(x/r)**2)));q.lineTo(x*.72+(i%2?6:-6),r*1.06);q.stroke()}const s=q.createRadialGradient(-r*.2,-r*.14,2,0,0,r*1.05);s.addColorStop(0,'#fbe3b0');s.addColorStop(.6,'#dcae70');s.addColorStop(1,'#97602f');q.fillStyle=s;q.beginPath();q.ellipse(0,0,r,r*.56,0,0,TAU);q.fill();q.strokeStyle='#24120a';q.lineWidth=4;q.stroke();q.strokeStyle='rgba(138,50,24,.55)';q.lineWidth=2.4;q.beginPath();q.ellipse(0,0,r*.74,r*.4,0,0,TAU);q.stroke();return c});
const drawDrum=(go)=>{const r=DR,s=1+drumHit*.1,x=W/2,y=DY+drumHit*5;g.save();g.translate(x,y);g.scale(s,1-drumHit*.12);g.drawImage(drumSpr(),-r*1.5,-r*1.5,r*3,r*3);g.restore();
 if(drumHit>0&&drumQ>=0){g.strokeStyle=drumQ===2?'#fff0b8':drumQ===1?'#ffcf70':'#d89a5a';g.globalAlpha=drumHit;g.lineWidth=3;const k=1+(1-drumHit)*(drumQ===2?.7:.4);g.beginPath();g.ellipse(x,y,r*k,r*.56*k,0,0,TAU);g.stroke();g.globalAlpha=1}
 if(S.phase==='ride'||S.phase==='count'||S.phase==='stand'||S.phase==='hush'){/* how near the next horse is */const need=(S.gift==='friend'?8:10)+S.herd.length*1.2,f=S.blaze>0?S.blaze/(S.gift==='blaze'?14:7):clamp(S.warm/need,0,1);g.lineCap='round';g.strokeStyle='rgba(20,9,5,.75)';g.lineWidth=7;g.beginPath();g.ellipse(x,DY,r+9,r*.56+9,0,Math.PI*.82,Math.PI*2.18);g.stroke();if(f>.01){g.strokeStyle=S.blaze>0?'#fff0b8':HOT;g.lineWidth=4;g.beginPath();g.ellipse(x,DY,r+9,r*.56+9,0,Math.PI*.82,Math.PI*(.82+1.36*f));g.stroke()}
  if(S.row>=5)words(g,S.row,x,y-r*.17,r*.34,S.row>=20?'#8a1f0c':'#5a2412','c',{edge:0,bold:1})}
 if(go){const p=calm?.5:.5+.5*Math.sin(fireT*3.4);g.save();g.translate(x,y+2);g.scale(1,.62);g.fillStyle=g.strokeStyle='#8a3218';handShape(g,r*.5);g.restore();g.globalAlpha=.35+.5*p;g.strokeStyle='#ffe0a0';g.lineWidth=3;g.beginPath();g.ellipse(x,y,r+6+p*5,r*.56+6+p*4,0,0,TAU);g.stroke();g.globalAlpha=1}};
const drawWay=()=>{const y=T0+30,a=22,b=W-66,f=clamp(S.p/S.T.end,0,1);g.lineCap='round';g.strokeStyle='rgba(20,9,5,.7)';g.lineWidth=7;g.beginPath();g.moveTo(a,y);g.lineTo(b,y);g.stroke();g.strokeStyle='#8d6a48';g.lineWidth=2.6;g.stroke();g.strokeStyle=INK;g.lineWidth=3.4;g.beginPath();g.moveTo(a,y);g.lineTo(mix(a,b,f),y);g.stroke();for(const q of S.T.secs){if(q.kind==='turn'||q.kind==='leap')continue;const x=mix(a,b,q.from/S.T.end),c={lion:'#e8a23c',swim:'#8fd0d6',echo:'#e88a5a',duet:'#c9d08a',dark:'#7d6a8a',niche:'#fff0b8',meet:'#ff9a6a'}[q.kind];g.fillStyle='#1d0f09';g.beginPath();g.arc(x,y,6,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,4,0,TAU);g.fill()}g.fillStyle=HOT;g.strokeStyle='#1d0f09';g.lineWidth=2.4;g.beginPath();g.arc(mix(a,b,f),y,7,0,TAU);g.fill();g.stroke()};
const drawSnd=()=>{const x=W-30,y=T0+28;g.save();g.lineCap=g.lineJoin='round';for(const [c,w] of[['rgba(20,9,5,.85)',7],[INK,2.8]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-12,y-4);g.lineTo(x-7,y-4);g.lineTo(x-1,y-9);g.lineTo(x-1,y+9);g.lineTo(x-7,y+4);g.lineTo(x-12,y+4);g.closePath();if(B.mute){g.moveTo(x+5,y-5);g.lineTo(x+13,y+5);g.moveTo(x+13,y-5);g.lineTo(x+5,y+5)}else{g.moveTo(x+5,y-4);g.quadraticCurveTo(x+8,y,x+5,y+4);g.moveTo(x+9,y-8);g.quadraticCurveTo(x+15,y,x+9,y+8)}g.stroke()}g.restore()};
/* the niche: a hole in the wall with something in it, and the horse that waits at the end */
const drawPlaces=(A,Bd)=>{for(const q of S.T.secs){if(q.kind==='niche'&&S.find){const u=uOf(q.to)+30;if(u<A||u>Bd)continue;const x=X(u),y=Y(u,150);if(x<-60||x>W+60)continue;const open=S.found&&q.on===2;g.fillStyle='#120806';g.beginPath();g.ellipse(x,y,34*zoom,28*zoom,.1,0,TAU);g.fill();g.strokeStyle='rgba(240,190,120,.6)';g.lineWidth=3;g.stroke();g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.6+.3*Math.sin(fireT*5);g.drawImage(GLOW,x-50*zoom,y-44*zoom,100*zoom,88*zoom);g.restore();if(!open){g.save();g.translate(x,y);thing(g,S.find,30*zoom);g.restore()}}
  if(q.kind==='meet'){const h=q.who,u=uOf(q.from+8)+210,x=X(u),met=q.on===2&&S.met;if(met||x<-160||x>W+190||u>Bd)continue;}}
 /* it walks along above, looking down at you, until it has made up its mind */const m=S.T.secs.find(q=>q.kind==='meet');if(m&&S.p>m.from-12&&!(m.on===2&&!S.met&&S.p>m.to+10)){const e=ease((S.p-m.from+12)/12),after=m.on===2,away=after&&!S.met?ease((S.p-m.to)/9):0,k=after&&S.met?ease((S.p-m.to)/5):0,H=horseOf({...B,paint:{}},m.who.id),[gg,f]=stride(S.p,.5);const x=HX+vd*mix(330,W>700?230:150,e)*zoom+vd*away*420*zoom,y=Y(U,mix(104,58,k));g.strokeStyle='#2a1710';g.globalAlpha=.6*(1-k);g.lineWidth=3*zoom;g.beginPath();g.moveTo(x-70*zoom,y+3);g.lineTo(x+80*zoom,y+2);g.stroke();g.globalAlpha=1;paint(H,x,y,zoom*.92,vd,{g:gg,f,move:S.mv===undefined?1:S.mv,t:fireT+4,look:after?0:.6*(S.phase==='ride'?0:1)},1,U*zoom)}};
const scene=()=>{U=whereIs(S,Math.max(0,S.p))+(S.p<0?0:0);const [lo,hi]=span(),[A,Bd]=bounds();g.setTransform(dpr,0,0,dpr,0,0);const sx=shake>0&&!calm?Math.sin(fireT*70)*shake*4:0;g.save();g.translate(sx,shake>0&&!calm?Math.cos(fireT*61)*shake*3:0);drawRock();
 if(S.R.c===0){/* some day still gets in here */const q=g.createLinearGradient(0,0,W,GY);q.addColorStop(0,'rgba(255,240,190,.34)');q.addColorStop(.5,'rgba(255,240,190,.05)');q.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=q;g.fillRect(0,0,W,HH)}
 if(S.R.c===6){for(let i=0;i<70;i++){const r=(i*7919)%997/997,x=((r*W*1.6-vd*U*zoom*.3)%(W+40)+W+40)%(W+40)-20,y=T0+20+((i*4421)%983)/983*(GY-T0-40);g.globalAlpha=.4+.6*Math.abs(Math.sin(fireT*1.4+i));g.fillStyle=i%7?'#fff6d8':'#ffc8a0';g.beginPath();g.arc(x,y,1+i%4*.7,0,TAU);g.fill()}g.globalAlpha=1}
 drawOld(lo,hi,A,Bd);if(S.R.c===5){g.globalCompositeOperation='lighter';for(let i=Math.floor(lo/300);i<hi/300;i++){const u=i*300+((i*97)%160),x=X(u);g.globalAlpha=.3+.12*Math.sin(fireT*2+i);g.drawImage(GLOW,x-120*zoom,GY-20,240*zoom,260*zoom)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 drawGround(lo,hi,A,Bd);drawPlants();drawPlaces(A,Bd);drawBeasts();drawHerd();drawLion();drawHorse();drawBits();drawBats();drawEnds(A,Bd);drawLight();if(S.phase!=='sleep'&&S.phase!=='done'&&!rest)drawBeats(A,Bd);
 if(turnT<.5){g.globalAlpha=clamp(turnT<.22?turnT/.2:1-(turnT-.26)/.24,0,1);const r=Math.max(W,HH),q=g.createRadialGradient(HX,GY-50*zoom,56*zoom,HX,GY-50*zoom,170*zoom);q.addColorStop(0,'rgba(10,5,4,0)');q.addColorStop(1,'rgba(10,5,4,1)');g.fillStyle=q;g.fillRect(0,0,W,HH);g.globalAlpha=1}
 g.restore();drawFront();
 for(const p of pops){const k=p.t/p.d;g.globalAlpha=clamp(Math.min(p.t*7,(1-k)*p.d*4),0,1);words(g,p.s,W/2,T0+72-ease(p.t*4)*6,fit(p.s,p.z,W-50),p.c,'c',{bold:1});g.globalAlpha=1}};

/* a drawn hand, instead of words */
const pointer=(x,y,down,al)=>{const s=1.05-(down?.1:0);g.save();g.globalAlpha=al;if(down){g.strokeStyle='#fff3cf';g.lineWidth=3;g.beginPath();g.ellipse(x,y,24,14,0,0,TAU);g.stroke()}g.translate(x+3,y+(down?3:-15));g.rotate(-.32);g.scale(s,s);const f=()=>{g.beginPath();g.moveTo(-6,2);g.quadraticCurveTo(-7,-3,0,-3);g.quadraticCurveTo(7,-3,6,3);g.lineTo(7,27);g.quadraticCurveTo(26,26,31,34);g.quadraticCurveTo(34,52,24,72);g.lineTo(-7,72);g.quadraticCurveTo(-18,54,-25,42);g.quadraticCurveTo(-24,32,-13,38);g.lineTo(-7,44);g.closePath()};g.lineJoin='round';f();g.strokeStyle='#1d0f09';g.lineWidth=7;g.stroke();g.fillStyle='#fff3cf';g.fill();g.strokeStyle='#a5643a';g.lineWidth=1.8;g.beginPath();g.moveTo(15,30);g.lineTo(15,42);g.moveTo(23,32);g.lineTo(23,43);g.stroke();g.restore()};

/* ================= state, events, screens, touch, time ================= */
const KEY='horses-on-the-wall-1';let B=freshBook();try{B=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){}if(!B.seed)B.seed=1+Math.floor(Math.random()*1e9);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
let S=null,still=false,panel=null,rest=null,fin=null,pet=0,speed=1,only=0,drive=null,on=false,raf=0,prev=0,acc=0,idle=0,hint=null,hintA=0,hintT=0,buttons=[],P=null,prevS=null;
const say=t=>{document.getElementById('live').textContent=t};
const put=s=>{S=s;vd=s.dir;segN=0;turnT=9;blooms.length=parts.length=0;sent=-1;heat=0;darkness=0;S.nameT=0;if(!s.mv)s.mv=0;compose();rock(s.R.c)};

/* ---------- what happened, and what that looks and sounds like */
const strike=()=>U+STRIKE;
const events=()=>{for(const e of S.ev){const k=e.k;
 if(k==='rise'){SND.drum(2,e.n*2);drumHit=1;drumQ=2;flash=.8;shake=.3;dust(14,U-20+e.n*20,4,'#d9b27a',150);if(e.n>=3)SND.neigh(.13)}
 else if(k==='count'){SND.tick(e.n);if(e.n===0){drumHit=1;drumQ=1}}
 else if(k==='go'){dust(8,U-40,2,'#d9b27a')}
 else if(k==='free'){SND.drum(1);drumHit=.8;drumQ=1}
 else if(k==='hit'){SND.drum(e.q,noteOf(e.b));drumHit=1;drumQ=e.q;bloom(e.b,e.q);const c=e.b.s&&S.T.secs[e.b.s-1].kind==='swim'?'#dff4ee':['#c99a62','#e8bf78','#ffe6a6'][e.q];dust(e.q===2?9:4,strike(),-10,c,e.q===2?150:90);if(e.q===2)flash=Math.max(flash,.16+.2*darkness)}
 else if(k==='call'){SND.call(TUNE[e.b.i%TUNE.length]||0,e.b.s&&S.T.secs[e.b.s-1].kind==='meet');shake=Math.max(shake,.12)}
 else if(k==='stray'){SND.drum(-1);drumHit=.5;drumQ=-1}
 else if(k==='gather'){SND.drum(1);SND.gather();drumHit=1;drumQ=1}
 else if(k==='leap'){SND.leap(e.q);flash=.4;bloom(e.b,e.q);dust(e.q===2?18:10,strike()-60,4,'#ffe6a6',210)}
 else if(k==='glide'){SND.leap(e.q);dust(14,strike(),10,'#dff4ee',170)}
 else if(k==='scramble'||k==='splash'||k==='hop'){SND.thud();shake=.5;S.trip=.5;dust(16,strike()-30,2,k==='splash'?'#9cc6c6':'#8d6a48',190)}
 else if(k==='lean'){SND.drum(1);drumHit=.6;drumQ=1}
 else if(k==='turn'){turnT=0;SND.turn();dust(20,U+40,2,'#d9b27a',240)}
 else if(k==='miss'){SND.miss();S.trip=.25}
 else if(k==='join'){SND.join(e.n);flash=Math.max(flash,.35);const p=spot(e.n-1);dust(16,U+vd*0+p[0],p[1]+40,'#ffcf70',160,{gr:60});if(!B.seen.herd)B.seen.herd=1}
 else if(k==='leave')SND.leave();
 else if(k==='blaze'){SND.blaze();shake=1;flash=1.2;dust(50,U+20,40,'#ffe6a6',380,{gr:90});pop('Thunder',{z:26,d:1.6,c:'#ffe08a'})}
 else if(k==='claw'){SND.claw();shake=1;S.lionOut=2;dust(24,U-90,50,'#e8a23c',260)}
 else if(k==='safe'){if(!e.caught){SND.found();flash=.6}}
 else if(k==='find'){SND.found();flash=.7;pop(nameOf(e.id),{z:17,d:2.4,c:'#ffe6a6'});dust(20,uOf(S.p)+40,150,'#ffe6a6',150,{gr:30})}
 else if(k==='beast'){SND.found();pop(BEASTS[e.id]+' comes along',{z:16,d:2.4})}
 else if(k==='met'){if(e.ok){SND.neigh(.15,.9);flash=.9;dust(36,U+80,60,'#ffcf70',260,{gr:60});pop(HORSE.find(h=>h.id===e.id).name,{z:24,d:2.8,c:'#ffe08a'})}else{SND.leave();pop('Not yet',{z:18,d:2})}}
 else if(k==='stand'){SND.leave()}
 else if(k==='sec'){const s=e.s;if(s.kind==='lion')SND.claw();if(s.kind==='duet')SND.neigh(.07,s.who==='mammoth'||s.who==='bear'||s.who==='bull'?.42:.75);if(s.kind==='dark'&&live())hiss(AC.currentTime,3200,.7,.16,.9,.6);if(s.kind==='meet')SND.neigh(.09,1.1)}
 else if(k==='done'){B.seen.tap=1;save();cardIn=1.1;SND.neigh(.08)}
 }S.ev.length=0};
let cardIn=0;
const nameOf=id=>{const [k,n]=id.split(':');return (k==='e'?EARTH:k==='m'?MARKS:CHARM).find(q=>q.id===n).name};

/* ---------- buttons: painted on the wall, with real ones lying over them */
const button=(x,y,w,h,label,act,draw,o={})=>buttons.push({x,y,w,h,label,act,draw,...o});
const lay=()=>{const f=document.activeElement&&keysEl.contains(document.activeElement)?document.activeElement.textContent:null;keysEl.textContent='';for(const b of buttons){const e=document.createElement('button');e.textContent=b.label;e.style.cssText=`left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;if(b.off)e.disabled=true;e.addEventListener('click',()=>{if(performance.now()-slidAt<350)return;wake();SND.touch();b.act()});keysEl.appendChild(e);if(b.label===f)e.focus()}};
let slidAt=-9e9;
const plate=(x,y,w,h,o={})=>{const r=rnd(Math.round(w*7+h*3+x)),p=[];const k=(a,b,n,c,d)=>{for(let i=0;i<n;i++){const t=i/n;p.push([mix(a,c,t)+(r()-.5)*3,mix(b,d,t)+(r()-.5)*3])}};k(x+8,y+1,4,x+w-8,y+1);k(x+w-1,y+8,2,x+w-1,y+h-8);k(x+w-8,y+h-1,4,x+8,y+h-1);k(x+1,y+h-8,2,x+1,y+8);curve(g,p,1);g.fillStyle=o.c||'rgba(38,19,11,.82)';g.fill();g.strokeStyle=o.line||'#c98a4c';g.lineWidth=2;g.stroke()};
const label=(b,s,z=11,c=INK)=>words(g,s,b.x+b.w/2,b.y+b.h/2-fit(s,z,b.w-16)/2,fit(s,z,b.w-16),c,'c');
const tabs=(list,y,h=48)=>{const gap=8,w=Math.min(150,(Math.min(W,560)-24-gap*(list.length-1))/list.length),x0=W/2-(w*list.length+gap*(list.length-1))/2;list.forEach(([n,act,o={}],i)=>button(x0+i*(w+gap),y,w,h,n,act,b=>{plate(b.x,b.y,b.w,b.h,o.hot?{c:'rgba(150,62,26,.95)',line:'#ffcf70'}:o.off?{line:'#6b5140'}:{});label(b,n,12,o.off?'#c0a37e':INK)},o))};
const arrows=(turn,y)=>{for(const d of[-1,1])button(W>700?W/2+d*340-24:d<0?6:W-54,y-32,48,64,d<0?'Before':'Next',()=>turn(d),b=>{const x=b.x+b.w/2,yy=b.y+b.h/2;g.lineCap=g.lineJoin='round';for(const [c,w] of[['#1d0f09',9],[INK,4]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-d*6,yy-13);g.lineTo(x+d*7,yy);g.lineTo(x-d*6,yy+13);g.stroke()}})};
const smallHand=(x,y,s,full,seed=0)=>{const k=spr('sh'+full+seed,()=>{const [c,q]=mk(64,64,2);q.translate(32,36);q.fillStyle=q.strokeStyle=full?'#1d0f09':'rgba(20,9,5,.5)';handShape(q,20);q.scale(.84,.84);q.fillStyle=q.strokeStyle=full?['#e8743a','#ffcf70','#eadfc6'][seed%3]:'#5d4634';handShape(q,20);return c});g.drawImage(k,x-s*1.6,y-s*1.8,s*3.2,s*3.2)};

/* ---------- between two rides: the horses stand about, and the drum is ready */
const openRest=(res)=>{panel=null;fin=null;rest={t:0,res:res||null,n:0,news:[],shown:0};const R=res;if(R){if(R.find)rest.news.push({k:'find',id:R.find});for(const h of R.horse)rest.news.push({k:'horse',id:h});if(R.shy)rest.news.push({k:'shy',id:R.shy});if(R.beast)rest.news.push({k:'beast',id:R.beast});if(R.lv>R.lv0)rest.news.push({k:'trust',lv:R.lv,h:S.H});if(R.warm&&B.rides>3)rest.news.push({k:'warm'})}layRest();say(R?`${S.R.name}. ${[1,2,4].filter(b=>R.hands&b).length} of 3 hands. `+rest.news.map(newsLine).join('. '):'Ready to ride')};
const newsLine=n=>n.k==='find'?nameOf(n.id):n.k==='horse'?horseOf(B,n.id).name:n.k==='shy'?HORSE.find(h=>h.id===n.id).name+': not yet':n.k==='beast'?BEASTS[n.id]:n.k==='trust'?n.h.name+': '+(n.lv===2?GIFT[n.h.gift].name:'trusts you more'):'A warm hand, for a foal';
const layRest=()=>{buttons=[];const y=DY-30,sz=Math.min(64,(W/2-DR-42)/2),fin0=B.at>=ENDING&&!B.end;const L=[];L.push(['Herd',()=>openHerd(B.lead),iconHorse]);if(B.own.some(o=>o[0]==='c')||B.beasts.length)L.push(['Pouch',()=>openPouch(),iconPouch]);const R=[['Wall',()=>openWall(Math.min(B.at,ENDING-1)),iconWall]];if(B.end)R.push(['Long night',()=>ride({night:B.night}),iconNight]);
 const far=W>700?W/2-DR-60-2*(sz+6):8;L.forEach(([n,a,d],i)=>button(far+(W>700?2-L.length+i:i)*(sz+6),y,sz,60,n,a,b=>{plate(b.x,b.y,b.w,b.h);d(b.x+b.w/2,b.y+22);words(g,n,b.x+b.w/2,b.y+45,fit(n,9.6,b.w-12),INK,'c',{edge:0})}));R.forEach(([n,a,d],i)=>button(W-far-sz-(W>700?1-i:i)*(sz+6),y,sz,60,n,a,b=>{plate(b.x,b.y,b.w,b.h);d(b.x+b.w/2,b.y+22);words(g,n==='Long night'?'Night':n,b.x+b.w/2,b.y+45,fit(n==='Long night'?'Night':n,9.6,b.w-12),INK,'c',{edge:0})}));
 lay()};
const iconHorse=(x,y)=>{g.save();g.translate(x-1,y+16);g.scale(.2,.2);horse(g,horseOf(B,B.lead),{move:0,g:'w',f:.1});g.restore()},iconPouch=(x,y)=>{g.fillStyle='#a9743f';g.strokeStyle='#1d0f09';g.lineWidth=2;g.beginPath();g.moveTo(x-6,y-9);g.bezierCurveTo(x-20,y+16,x+20,y+16,x+6,y-9);g.closePath();g.fill();g.stroke();g.strokeStyle='#c23a22';g.lineWidth=3;g.beginPath();g.moveTo(x-8,y-8);g.lineTo(x+8,y-8);g.stroke()},iconWall=(x,y)=>{smallHand(x-9,y+1,7,1,0);smallHand(x+9,y+1,7,1,1)},iconNight=(x,y)=>{g.fillStyle='#ffe6a6';g.beginPath();g.arc(x,y,11,.7,5.2);g.quadraticCurveTo(x-1,y-2,x+8.4,y+7);g.fill()};
const tonight=()=>B.at>=ENDING&&!B.end?null:B.at>=ENDING?{night:B.night}:{ride:B.at};
const ride=o=>{save();prevS={S,rest};panel=null;fin=null;rest=null;buttons=[];lay();put(start(B,o));P=null;press(S,0);S.nameT=2.2;events()};
const goOn=()=>{const o=tonight();if(o)ride(o);else openEnd()};
const drawRest=()=>{const R=rest.res,t=rest.t,cx=W/2,top=T0+(B0-T0<520?20:34);const next=B.at>=ENDING?B.end?'Long Night '+(B.night+1):'The Last Wall':RIDE[B.at].name;
 const gq=g.createLinearGradient(0,0,0,T0+(B0-T0)*.5);gq.addColorStop(0,'rgba(16,8,5,.6)');gq.addColorStop(.6,'rgba(16,8,5,.4)');gq.addColorStop(1,'rgba(16,8,5,0)');g.fillStyle=gq;g.fillRect(0,0,W,T0+(B0-T0)*.5);
 if(R){words(g,S.R.name,cx,top,fit(S.R.name,19,W-120),INK,'c',{bold:1});const w=Math.min(W/3,150),y=top+66,need=CAVE[S.R.c].herd,cap=['There and back',need+' horses at once',dareSay(S.R)],bits=[1,2,4];
  for(let i=0;i<3;i++){const x=cx+(i-1)*w,due=.35+i*.42,has=R.hands&bits[i],e=clamp((t-due)/.16,0,1);if(has&&t>due){smallHand(x,y,20*(1.5-.5*e),1,i)}else smallHand(x,y,20,0,i);const ls=lines(cap[i],9.6,w-12);ls.forEach((l,j)=>words(g,l,x,y+34+j*16,9.6,has?INK:DIM,'c'))}
  const N=rest.news;if(t>1.5&&N.length){const y1=DY-DR*.56-36,y2=mix(GY+8,y1,.5)-22,e=ease((t-1.5)*3);{g.globalAlpha=e;const s=B0-T0<520?.72:N.length>3?.86:1.1;N.slice(0,4).forEach((n,i)=>{const x=cx+(i-(Math.min(N.length,4)-1)/2)*Math.min(124,(W-16)/Math.min(4,N.length)),yy=y2+(1-e)*10;g.save();g.translate(x,yy);g.scale(s,s);if(n.k==='find')thing(g,n.id,44);else if(n.k==='horse'||n.k==='shy'){const sh=n.k==='shy';g.save();g.translate(-2,24);g.scale(sh?-.36:.36,.36);if(sh)g.globalAlpha*=.6;horse(g,horseOf(B,n.id),sh?{g:'w',f:.1,move:0,t:fireT,look:.5+.5*Math.sin(fireT)}:{g:'t',f:fireT*1.1%1,t:fireT});g.restore()}else if(n.k==='beast'){g.save();g.translate(0,24);if(n.id==='crane'){g.translate(-8,10);g.scale(.42,.42)}else g.scale(.27,.27);animal(g,n.id,fireT%1,{t:fireT});g.restore()}else if(n.k==='trust')smallHand(0,4,16,1,1);else{g.globalCompositeOperation='lighter';g.drawImage(GLOW,-34,-34,68,68);g.globalCompositeOperation='source-over';smallHand(0,4,16,1,0)}g.restore();lines(newsLine(n),9.6,116).slice(0,3).forEach((l,j)=>words(g,l,x,yy+(B0-T0<520?20:32)+j*16,9.6,'#ffe6a6','c'))});g.globalAlpha=1}}}
 else words(g,'Horses on the wall',cx,top+8,fit('Horses on the wall',22,W-120),INK,'c',{bold:1});
 for(const b of buttons)b.draw(b);drawDrum(1);const ny=DY-DR*.56-30;words(g,next,cx,ny,fit(next,11,W-60),'#ffe6a6','c')};

/* ---------- the other screens: a slab of dark stone */
const slab=()=>{tiled(rock(S.R.c),0,0,TILEW*.9);g.fillStyle='rgba(24,12,7,.66)';g.fillRect(0,0,W,HH);g.globalCompositeOperation='lighter';g.globalAlpha=.5*flick;g.drawImage(GLOW,-W*.2,B0-260,W*1.4,520);g.globalAlpha=1;g.globalCompositeOperation='source-over'};
const show=(p)=>{panel=p;buttons=[];p.lay();lay();say(p.says||'')},back=()=>{panel=null;S.H=horseOf(B,B.lead);S.lv=levelOf(trustOf(B,B.lead));layRest()};
const bottom=()=>B0-Math.min(64,(B0-T0)*.12);
const openHerd=id=>{const all=herdOf(B),i=Math.max(0,all.indexOf(id)),h=horseOf(B,all[i]),lv=levelOf(trustOf(B,h.id)),f=B.foals.find(q=>q.id===h.id),lead=h.id===B.lead;
 show({kind:'herd',says:`${h.name}. ${lead?'Goes in front. ':''}Trust ${lv} of 5. Loves the ${GAIT[h.like].name}. Afraid of ${FEAR[h.fear]}.`,turn:d=>openHerd(all[(i+d+all.length)%all.length]),lay(){tabs([lead?['Goes first',()=>{},{off:1}]:['Go first',()=>{B.lead=h.id;save();SND.neigh(.12);openHerd(h.id)},{hot:1}],['Paint',()=>openPaint(h.id,'coat')],['Foal',()=>openFoal(h.id)],['Back',back]],bottom());if(all.length>1)arrows(this.turn,this.my())},my:()=>T0+(bottom()-T0)*.42,
 draw(){const m=this.my(),room=bottom()-T0,z=Math.min(clamp(room/520,.8,1.6)*1.35,(W-110)/215)*(f&&f.age<4?.8:1),cx=W/2;words(g,h.name,cx,T0+20,fit(h.name,24,W-130),INK,'c',{bold:1});g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(GLOW,cx-170*z,m-130*z,340*z,260*z);g.restore();paint(h,cx-6*z,m+58*z,z,1,{g:h.like,f:(fireT*GAIT[h.like].rate*h.tempo/GAIT[h.like].n*.8)%1,t:fireT},1,fireT*60);
  g.strokeStyle='#c98a4c';g.lineWidth=2;g.beginPath();g.moveTo(cx-120*z,m+62*z);g.lineTo(cx+120*z,m+60*z);g.stroke();let y=m+62*z+18;for(let k=0;k<5;k++)smallHand(cx+(k-2)*32,y+10,11,k<lv?1:0,k);if(all.length>1)words(g,(i+1)+' / '+all.length,W-20,T0+(B0-T0>560?64:52),9,DIM,'r');y+=42;y+=para(g,f?'Out of '+f.of[0]+' and '+f.of[1]+'.':h.say,cx,y,10.5,W-60,INK);y+=6;const q=[['Loves the '+GAIT[h.like].name,'#ffcf70'],[lv>=3?'Afraid of nothing now':'Afraid of '+FEAR[h.fear],DIM],lv>=2?[GIFT[h.gift].name+': '+GIFT[h.gift].say,'#ffe6a6']:['Has a gift. It shows at the second hand.',DIM]];for(const [s,c] of q)if(y<bottom()-14)y+=para(g,s,cx,y,10,W-60,c)+3}})};
const openPaint=(id,part)=>{const h=horseOf(B,id),set=(k,v)=>{B.paint[id]={...B.paint[id],[k]:v};save();SND.stamp(2);openPaint(id,part)},mark=part==='mark',base=HORSE.find(x=>x.id===id)||B.foals.find(x=>x.id===id),list=mark?base.mark==='blaze'?[...MARKS,{id:'blaze',name:'Blaze'}]:MARKS:EARTH,has=q=>mark?q.id==='none'||B.own.includes('m:'+q.id)||base.mark===q.id:EARTH.indexOf(q)<4||B.own.includes('e:'+q.id)||base.coat===q.id||base.mane===q.id||base.belly===q.id;
 show({kind:'paint',says:'Paint '+h.name,lay(){const cols=mark?5:6,sz=Math.min(56,(Math.min(W,520)-24)/cols-6),y0=T0+(bottom()-T0)*.6;list.forEach((q,i)=>{const ok=has(q),x=W/2-(cols*(sz+6)-6)/2+i%cols*(sz+6),y=y0+Math.floor(i/cols)*(sz+6);button(x,y,sz,sz,ok?q.name:'Not found yet',()=>ok&&set(part,q.id),b=>{const sel=h[part]===q.id;plate(b.x,b.y,b.w,b.h,sel?{line:'#ffe08a',c:'rgba(120,52,24,.95)'}:ok?{}:{line:'#5d4634',c:'rgba(26,13,8,.7)'});if(!ok){words(g,'?',b.x+b.w/2,b.y+b.h/2-7,14,'#b0906a','c',{edge:0});return}g.save();g.translate(b.x+b.w/2,b.y+b.h/2);if(mark&&q.id==='none'){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(0,0,11,0,TAU);g.stroke()}else thing(g,(mark?'m:':'e:')+q.id,sz*.8);g.restore()},{off:!ok})});tabs([['Coat','coat'],['Mane','mane'],['Belly','belly'],['Mark','mark'],['Done']].map(([n,k])=>k?[n,()=>openPaint(id,k),{hot:k===part}]:[n,()=>openHerd(id)]),bottom())},
 draw(){const m=T0+(bottom()-T0)*.36,z=Math.min(clamp((bottom()-T0)/520,.75,1.5)*1.25,W/235);words(g,h.name,W/2,T0+20,fit(h.name,20,W-130),INK,'c',{bold:1});paint(h,W/2-6*z,m+50*z,z,1,{g:'w',f:.1,move:0,t:fireT,look:.3},1,0);const n=(list.find(q=>q.id===h[part])||{}).name;if(n)words(g,n,W/2,T0+(bottom()-T0)*.6-24,11,'#ffe6a6','c')}})};
const openFoal=(a,b,got)=>{const all=herdOf(B),oth=all.filter(x=>x!==a),i=Math.max(0,oth.indexOf(b)),y=oth[i],x=horseOf(B,a),z=y?horseOf(B,y):null,can=z&&canFoal(B,a,y),lx=levelOf(trustOf(B,a)),lz=z?levelOf(trustOf(B,y)):0,young=[a,y].some(k=>{const f=B.foals.find(f=>f.id===k);return f&&f.age<3});
 const why=!z?'It takes two.':got?'':lx<2||lz<2?'Both must trust you: two hands each.':young?'Too young yet.':B.warm<1?'Needs a warm hand. Every second ride leaves one.':'What will it take from each?';
 show({kind:'foal',says:got?got.name+' is here':why,turn:d=>!got&&oth.length&&openFoal(a,oth[(i+d+oth.length)%oth.length]),lay(){tabs(got?[['Hello',()=>openHerd(got.id),{hot:1}]]:[['Drum for a foal',()=>{if(!can)return;const f=foal(B,a,y);B.seen.foal=1;save();SND.blaze();setTimeout(()=>on&&SND.neigh(.1,1.6),500);foalT=0;openFoal(a,y,f)},can?{hot:1}:{off:1}],['Back',()=>openHerd(a)]],bottom());if(!got&&oth.length>1)arrows(this.turn,T0+(bottom()-T0)*(W>700?.5:.62))},
 draw(){const r=bottom()-T0,s=clamp(r/560,.66,1.2);words(g,got?got.name:x.name+(z?' and '+z.name:''),W/2,T0+20,fit(got?got.name:x.name+(z?' and '+z.name:''),20,W-130),INK,'c',{bold:1});const e=got?ease(foalT):0;
  const wide=W>700;paint(x,W/2-(wide?mix(110,215,e):mix(20,72,e))*s,T0+r*(wide?.62:.4),s*.98,1,{g:'w',move:0,f:.1,t:fireT,look:got?0:.4,graze:e*.8},1,0);if(z)paint(z,W/2+(wide?mix(110,215,e):mix(20,72,e))*s,T0+r*(wide?.62:got?.4:.72),s*.98,-1,{g:'w',move:0,f:.1,t:fireT+2,graze:e*.8},1,0);
  if(got){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.7*e;g.drawImage(GLOW,W/2-150*s,T0+r*(wide?.36:.4),300*s,220*s);g.restore();const lie=clamp(3-foalT*1.1,0,3);paint(got,W/2-4*s,T0+r*.74,s*.98,1,lie>0?{lie,g:'w',move:0,t:fireT}:{g:'t',f:fireT*1.2%1,t:fireT},clamp(foalT*2,0,1),0);para(g,'Goes like '+(got.like===x.like?x.name:z.name)+'. Dressed by '+(got.coat===x.coat?x.name:z.name)+'. Afraid of '+FEAR[got.fear]+'.',W/2,T0+r*.8,10.5,W-60,INK)}
  else{for(let k=0;k<3;k++)smallHand(W/2+(k-1)*30,T0+r*.8,10,k<B.warm?1:0,0);para(g,why,W/2,T0+r*.86,10.5,W-60,can?'#ffe6a6':DIM)}}})};let foalT=0;
const openWall=(at,ci)=>{const c=ci===undefined?RIDE[clamp(at,0,ENDING-1)].c:ci,rs=RIDE.map((r,i)=>[r,i]).filter(q=>q[0].c===c),open=Math.min(B.at,ENDING-1),last=RIDE[open].c;
 show({kind:'wall',says:CAVE[c].name,turn:d=>openWall(0,(c+d+7)%7),lay(){const y0=T0+92,rh=(bottom()-y0-34)/rs.length;rs.forEach(([r,i],k)=>{const ok=i<=B.at,w=Math.min(W-112,W>700?560:360),x=W/2-w/2,h=Math.min(64,rh-6),y=y0+k*rh;button(x,y,w,h,ok?r.name:'Not yet',()=>ok&&ride({ride:i}),b=>{const n=B.hands[i]||0,cur=i===B.at;plate(b.x,b.y,b.w,b.h,ok?cur?{line:'#ffe08a',c:'rgba(130,56,24,.95)'}:{}:{line:'#4d392b',c:'rgba(22,11,7,.75)'});if(!ok){words(g,'. . .',b.x+b.w/2,b.y+b.h/2-3,9,'#b0906a','c',{edge:0});return}const zz=fit(r.name,11,b.w-104);words(g,r.name,b.x+14,b.y+b.h/2-zz/2,zz,INK);for(let q=0;q<3;q++)smallHand(b.x+b.w-72+q*25,b.y+b.h/2+2,8.5,n>>q&1,q)},{off:!ok})});arrows(this.turn,T0+(bottom()-T0)*.52);tabs([['Back',back]],bottom())},
 draw(){const hs=handsOf(B),nx=HORSE.filter(h=>h.got[0]==='h'&&!B.horses[h.id]).map(h=>+h.got.slice(1)).sort((a,b)=>a-b)[0];words(g,c<=last?CAVE[c].name:'?',W/2,T0+20,fit(CAVE[c].name,19,W-130),INK,'c',{bold:1});words(g,hs+' hands. '+(nx?'A horse comes at '+nx+'.':'Everyone has come.'),W/2,T0+56,fit(hs+' hands. A horse comes at 88.',10.5,W-40),'#ffe6a6','c');for(let k=0;k<7;k++){g.fillStyle=k===c?HOT:k<=last?'#a9743f':'#4d392b';g.beginPath();g.arc(W/2+(k-3)*18,bottom()-18,k===c?5:3.4,0,TAU);g.fill()}}})};
const openPouch=sel=>{const s=sel||B.charm||'';show({kind:'pouch',says:'Pouch',lay(){const sz=Math.min(76,(Math.min(W,440)-40)/4-6),y0=T0+70;CHARM.forEach((q,i)=>{const ok=B.own.includes('c:'+q.id);button(W/2-(sz+6)*2+3+i%4*(sz+6),y0+Math.floor(i/4)*(sz+6),sz,sz,ok?q.name:'Not found yet',()=>{if(!ok)return;B.charm=B.charm===q.id?'':q.id;save();SND.stamp(3);openPouch(q.id)},b=>{const on=B.charm===q.id;plate(b.x,b.y,b.w,b.h,on?{line:'#ffe08a',c:'rgba(130,56,24,.95)'}:ok?{}:{line:'#4d392b',c:'rgba(22,11,7,.75)'});if(ok){g.save();g.translate(b.x+b.w/2,b.y+b.h/2);thing(g,'c:'+q.id,sz*.7);g.restore()}else words(g,'?',b.x+b.w/2,b.y+b.h/2-8,16,'#b0906a','c',{edge:0})},{off:!ok})});this.y=y0+2*(sz+6)+14;tabs([['Back',back]],bottom())},
 draw(){words(g,'One goes along',W/2,T0+22,fit('One goes along',18,W-130),INK,'c',{bold:1});const q=CHARM.find(c=>c.id===s);let y=this.y;if(q){words(g,q.name+(B.charm===q.id?'':' (stays here)'),W/2,y,12,'#ffe6a6','c');para(g,q.say,W/2,y+22,10,W-50,INK)}y+=70;const ks=Object.keys(BEASTS),r=bottom()-y,cw=Math.min(W-20,460)/3,rh=r/2;if(r>90)ks.forEach((k,i)=>{const has=B.beasts.includes(k),x=W/2+(i%3-1)*cw,yy=y+Math.floor(i/3)*rh+rh*.72,z=clamp(rh/200,.26,.62);g.save();g.translate(x-(k==='crane'?6:0),yy+(k==='crane'?-6:0));g.scale(z,z);if(!has)g.globalAlpha=.16;animal(g,k,has?fireT*.9%1:.1,{t:fireT,move:has?1:0});g.restore();words(g,has?BEASTS[k]:'?',x,yy+9,fit(has?BEASTS[k]:'?',9.6,cw-8),has?INK:'#b0906a','c')})}})};
const drawPanel=()=>{slab();panel.draw();for(const b of buttons)b.draw(b)};

/* ---------- the last wall */
const openEnd=()=>{rest=null;panel=null;buttons=[];lay();const s=start(B,{ride:0});s.R={...RIDE[0],c:7,name:'The Last Wall'};s.first=false;s.asleep=0;s.phase='wait';s.H=horseOf(B,B.lead);s.p=0;put(s);S.lv=5;for(let i=0;i<(B0-T0<520?3:6);i++)join(S,1);for(const q of S.herd)q.t=-1-q.n*.35;S.ev.length=0;fin={k:0,t:0,hold:0,on:0,taps:0,lie:3,new:null,mine:0};say('The last wall is empty. There is a hand print on it, low down.')};
const finAt=()=>[W*.5,Math.min(DY-DR*.56-58,GY+62*zoom)];
const drawEnd=()=>{const F=fin,[hx,hy]=finAt();U=0;U0=0;g.setTransform(dpr,0,0,dpr,0,0);drawRock();const s0=F.k>=2?1:0;
 g.strokeStyle='#21130d';g.lineWidth=5*zoom;g.beginPath();g.moveTo(-10,GY+3);g.quadraticCurveTo(W/2,GY-4,W+10,GY+4);g.stroke();
 const out=F.k>=4?ease((F.t-.2)/2.4):F.k===2?ease(F.t/2.2):F.k===3?1:0;/* they step back to make room */
 S.herd.forEach((q,i)=>{const e=ease((F.t0-.3-i*.28)/1.4),H=/^wild/.test(q.id)?wildLook(i):horseOf(B,q.id),[dx0,dy0,sc]=spot(q.n),run=F.k>=4,roomy=k=>clamp(((GY-T0-k)/zoom-118)/232,.3,1),low0=roomy(B0-T0<520?70:104),low=run?mix(low0,roomy(B0-T0<520?100:166),ease(F.t/1.2)):W>700?low0-.1*(F.k>=2?1:0):1,dy=dy0*low,dx=dx0*(W>700?run?mix(1.55,2.1,ease(F.t/1.2)):1.55:1),x=W*.5+(dx*.9-(1-e)*430)*zoom+(run?0:0),mv=run?1:e<1?1:0;if(e<=0)return;paint(H,x,GY-(dy+(run?0:Math.max(0,out)*26))*zoom,zoom*sc,1,{g:run?'c':'t',f:(fireT*1+i*.17)%1,move:mv,t:fireT+i,look:run?0:clamp(e*3-2.4,0,.7),wild:/^wild/.test(q.id)?1:0},1,run?fireT*200:0)});
 if(F.k<2||F.k>=4){const e=ease((F.t0-.1)/1.6),run=F.k>=4;paint(S.H,W*.5-(run?120:34)*zoom-(1-e)*400*zoom,GY,zoom*1.02,1,{g:run?'c':'w',f:fireT*(run?1:.6)%1,move:run?1:e<1?1:0,t:fireT,look:run?0:e},1,run?fireT*200:0)}else{paint(S.H,W*.5-(34+out*150)*zoom,GY,zoom*1.02,1,{g:'w',f:fireT*.6%1,move:out<1?.6:0,t:fireT,look:out},1,0)}
 if(F.k>=2){const f=F.taps,H=horseOf({...B,horses:{...B.horses,first:{t:0}}},'first'),x=W*.5+(F.k>=4?40:16)*zoom,z=zoom*1.12;if(f>0){const run=F.k>=4,lines0=f<=4,o=run?{g:'c',f:fireT%1,t:fireT}:{g:'w',f:.1,move:0,t:fireT,shut:f<6,look:clamp(f-5,0,1),rear:F.k===3?Math.sin(clamp(F.w*2,0,1)*Math.PI*.5)*.9:0};if(lines0||!run&&f<5){g.save();g.beginPath();g.rect(x-130*z,GY-180*z,260*z*clamp(F.draw/4,0,1),230*z);g.clip();paint(H,x,GY,z,1,{...o,wild:1},1,0);g.restore()}else paint(H,x,GY,z,1,o,1,run?fireT*200:0);if(run){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(GLOW,x-150*z,GY-190*z,300*z,250*z);g.restore()}}}
 /* two hands, the same size */const sz=24*Math.max(1,zoom),im=spr('last'+Math.round(sz),()=>handBlown(sz,'#8a3218',7)),mine=spr('mine'+Math.round(sz),()=>handBlown(sz,'#e8743a',8)),a=F.k>=1?1:0;const k=ease(F.k>=1?F.t0b/.8:0);g.drawImage(im,hx-sz*2-k*sz*1.15,hy-sz*2,sz*4,sz*4);if(F.hold>0||F.k>=1){g.globalAlpha=F.k>=1?1:clamp(F.hold/2.2,0,1);g.drawImage(mine,hx-sz*2+k*sz*1.15,hy-sz*2,sz*4,sz*4);g.globalAlpha=1}
 drawBits();const px=v=>Math.round(v*dpr)/dpr,R=px(Math.max(W*.95,(B0-T0)*.75)*flick*(1+(F.k>=4?.3:0))),lx=px(W*.5),ly=px(GY-40);g.globalCompositeOperation='multiply';g.drawImage(LIGHT,lx-R,ly-R,R*2,R*2);g.fillStyle='#1d1210';if(ly-R>0)g.fillRect(0,0,W,ly-R);if(ly+R<HH)g.fillRect(0,ly+R,W,HH);if(lx-R>0){g.fillRect(0,ly-R,lx-R,R*2);g.fillRect(lx+R,ly-R,W,R*2)}g.globalCompositeOperation='lighter';g.globalAlpha=.4*flick;g.drawImage(GLOW,W/2-W*.7,DY-170,W*1.4,420);if(F.k===0&&F.t0>2){g.globalAlpha=.4+.25*Math.sin(fireT*3)+F.hold*.2;g.drawImage(GLOW,hx-70,hy-70,140,140)}if(flash>0){g.globalAlpha=flash*.5;g.drawImage(GLOW,lx-R,ly-R,R*2,R*2)}g.globalAlpha=1;g.globalCompositeOperation='source-over';drawFront();
 const line=(s,z,y,t0,t1=1e9)=>{const a=clamp(Math.min((F.t-t0)*1.6,(t1-F.t)*1.6),0,1);if(a>0){g.globalAlpha=a;words(g,s,W/2,T0+(B0-T0<520?y*.62:y),fit(s,z,W-(B0-T0<520?116:44)),INK,'c',{bold:1});g.globalAlpha=1}};
 if(F.k===0){line('The last wall is empty.',17,70,1.6)}else if(F.k===1){line('Somebody stood here, long ago.',16,70,.5,3.4);line('Their hand was the size of yours.',16,70,3.8)}else if(F.k===2||F.k===3){line('Who painted the horses?',17,70,.6)}else if(F.k>=4){line('You did.',30,64,.5);if(F.t>2)line('You had the drum.',14,130,2)}
 if(F.k>=2&&F.k<4)drawDrum(F.taps===0);if(F.k>=4){for(const b of buttons)b.draw(b)}
 if(F.k===0&&F.t0>2.6&&!F.on)pointer(hx,hy+4,(fireT%1.8)>.5,1);if(F.k>=2&&F.k<3&&F.t>1.6&&F.taps===0)pointer(W/2,DY,(fireT%.7)>.4,1)};
const tickEnd=dt=>{const F=fin;F.t+=dt;F.t0=(F.t0||0)+dt;if(F.k>=1)F.t0b=(F.t0b||0)+dt;F.draw=mix(F.draw||0,F.taps,Math.min(1,dt*9));if(F.k===0&&F.on){const was=F.hold;F.hold+=dt;if(Math.floor(was*7)!==Math.floor(F.hold*7))dust(3,(finAt()[0]-HX)/zoom,(GY-finAt()[1])/zoom,'#e8743a',110,{gr:0});if(F.hold>=2.2){F.k=1;F.t=0;F.on=0;SND.stamp(1);SND.found();flash=.8}}
 if(F.k===1&&F.t>6.6){F.k=2;F.t=0}if(F.k===2||F.k===3){if(F.k===2&&F.taps>=8){F.k=3;F.t=1;F.w=0}}if(F.k===3){F.w+=dt;if(F.w>.8){F.k=4;F.t=0;makeFirst(B);save();SND.blaze();SND.neigh(.16);flash=1.3;shake=1;dust(60,120,60,'#ffe6a6',380,{gr:90})}}
 if(F.k===4&&F.t>4&&!buttons.length){button(W/2-90,DY-34,180,60,'Go on',()=>{B.lead='first';save();const s=start(B,{night:B.night});put(s);openRest()},b=>{plate(b.x,b.y,b.w,b.h,{c:'rgba(150,62,26,.95)',line:'#ffcf70'});label(b,'Go on',14)});lay()}
 if(F.k===4&&F.t<9&&Math.floor(F.t*3)!==Math.floor((F.t-dt)*3)&&live()){SND.hoof(AC.currentTime,0,1);SND.hoof(AC.currentTime+.09,1,1);SND.hoof(AC.currentTime+.18,2,1)}};

/* ---------- touch. Only: tap, hold, slide sideways. Up and down is never ours. */
const now=()=>performance.now(),lagOfEvent=e=>{const l=(simT-e.timeStamp)/1000;return e.timeStamp>0&&Math.abs(l)<.2?l*speed:0};let simT=0;
const holding=()=>S.down&&S.down.b&&S.down.b.kind==='hold'&&S.down.b.st===2;
const down=e=>{if(e.button>0||P&&(panel||rest||fin||holding()))return; /* two thumbs may drum in turn */wake();const t=e.target;if(t.closest&&(t.closest('#snd')||t.closest('#keys button')&&!panel))return;P={id:e.pointerId,x:e.clientX/K,y:e.clientY/K,ox:e.clientX/K,t:now(),slid:0};if(panel)return;if(!(t.closest&&t.closest('#keys')))try{cv.setPointerCapture(e.pointerId)}catch(x){}idle=0;
 if(fin){const F=fin,[hx,hy]=finAt();if(F.k===0){if(Math.hypot(P.x-hx,P.y-hy)<90)F.on=1}else if(F.k===2&&F.taps<8){P.fin=1;F.taps++;drumHit=1;drumQ=2;flash=.3;SND.drum(2,F.taps);if(F.taps===5)dust(30,16,40,'#e8743a',220,{gr:30})}return}
 if(rest){if(Math.hypot(P.x-W/2,(P.y-DY)*1.3)<DR+16){P.began=1;goOn()&&0;P={id:e.pointerId,x:e.clientX/K,y:e.clientY/K,ox:e.clientX/K,t:now(),slid:0,began:1}}else if(Math.abs(P.x-HX)<100*zoom&&P.y>GY-150*zoom&&P.y<GY+10){pet=1.6;SND.neigh(.09)}return}
 if(S.phase==='done')return;press(S,lagOfEvent(e));events()};
const move0=e=>{if(!P||e.pointerId!==P.id)return;const x=e.clientX,dx=x-P.x*K,dy=e.clientY-P.y*K;if(!P.slid&&!P.gone&&now()-P.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx))P.gone=1;
 if(panel){if(!P.gone&&!P.slid&&Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)&&panel.turn){P.slid=1;slidAt=now();SND.touch();panel.turn(dx<0?1:-1)}return}
 if(!P.slid&&!rest&&!fin&&Math.abs(dx)>20){if(slide(S,dx>0?1:-1)){P.slid=1;B.seen.turn=1;events()}}};
const up=e=>{if(!P||e.pointerId!==P.id)return;const q=P;P=null;if(fin){fin.on=0;return}if(panel||rest)return;if(S.down){const b=S.down.b;letGo(S,lagOfEvent(e));if(b&&b.kind==='hold')B.seen.hold=1;events()}};
const cancel=e=>{if(!P||e.pointerId!==P.id)return;const q=P;P=null;if(fin){fin.on=0;if(q.fin&&fin.k===2)fin.taps=Math.max(0,fin.taps-1);return}if(panel||rest)return;const fresh=now()-q.t<300;if(q.began&&fresh&&prevS){S=prevS.S;rest=prevS.rest;vd=S.dir;compose();if(rest)layRest();return}if(S.phase!=='done')takeBack(S,fresh)};
addEventListener('pointerdown',down);addEventListener('pointermove',move0);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const setMute=v=>{B.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();document.getElementById('snd').setAttribute('aria-label',v?'Sound is off':'Sound is on');save()};
document.getElementById('snd').addEventListener('click',()=>setMute(!B.mute));
const held={};addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key,f=document.activeElement,onKey=f&&(keysEl.contains(f)||f.id==='snd');if(k==='m'||k==='M'){if(!e.repeat)setMute(!B.mute);return}if(k==='Tab')return;
 if(panel){if(k==='Escape')back();else if((k==='ArrowLeft'||k==='ArrowRight')&&panel.turn){panel.turn(k==='ArrowLeft'?-1:1);e.preventDefault()}return}if((k===' '||k==='Enter')&&onKey)return;
 if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();if(e.repeat||rest||fin)return;wake();const d=k==='ArrowLeft'?-1:1;if(S.phase==='ride'||S.phase==='hush'){const b=S.T.beat.slice(S.nb).find(b=>b.kind==='turn'&&!b.st);if(b&&(S.phase==='hush'||S.p>b.i-2.3&&S.p<b.i+1.2)){press(S,0);if(slide(S,d))B.seen.turn=1;letGo(S);events()}}return}
 if(k!==' '&&k!=='Enter'&&!/^[a-z]$/i.test(k)&&k!=='ArrowDown')return;e.preventDefault();if(e.repeat||Object.keys(held).length&&S.down&&S.down.b&&S.down.b.kind==='hold')return;wake();idle=0;held[k]=1;if(fin){if(fin.k===0)fin.on=1;else if(fin.k===2&&fin.taps<8){fin.taps++;drumHit=1;drumQ=2;SND.drum(2,fin.taps)}return}if(rest){goOn();return}if(S.phase==='done')return;press(S,lagOfEvent(e));events()});
addEventListener('keyup',e=>{if(!held[e.key])return;delete held[e.key];if(fin){fin.on=0;return}if(!panel&&!rest&&S.down&&!P){const b=S.down.b;letGo(S,lagOfEvent(e));if(b&&b.kind==='hold')B.seen.hold=1;events()}});
addEventListener('blur',()=>{for(const k in held)delete held[k]});

/* ---------- showing a new move, once, without words */
const teach=dt=>{let h=null;if(!panel&&!rest&&!fin){if(S.phase==='sleep'&&(S.t>1.6||S.rise>0&&S.t-(S.beats||[0]).slice(-1)[0]>.9))h={k:'tap',x:W/2,y:DY};else if(S.phase==='wait'||S.phase==='stand'){if((S.idle||0)>.7)h={k:'tap',x:W/2,y:DY}}else if(S.phase==='hush'){const b=S.hushed;h=b.kind==='turn'?{k:'slide',d:-S.dir}:b.st===2?{k:'lift'}:{k:'press'}}else if(S.phase==='ride'&&S.first&&(S.row<4||S.cool)&&S.p<40)h={k:'beat'}}else if(rest&&B.rides<2&&rest.t>2.6)h={k:'tap',x:W/2,y:DY};
 if(h&&(!hint||hint.k!==h.k))hintT=0;if(h)hint=h;hintA=clamp(hintA+(h?dt*7:-dt*6),0,1);hintT+=dt};
const drawHint=()=>{if(hintA<=0||!hint)return;const h=hint,x=W/2,y=DY;if(h.k==='tap')pointer(x,y,hintT%.9>.5,hintA);else if(h.k==='beat'){let d=1;for(const b of S.T.beat){const q=b.i-S.p;if(q>-.3&&q<1)d=Math.min(d,Math.abs(q))}pointer(x,y,d<.24,hintA)}else if(h.k==='press')pointer(x,y,hintT%1.5>.4,hintA);else if(h.k==='lift')pointer(x,y-20*ease(hintT*3%2),hintT*3%2<.35,hintA);else{const t=hintT%1.2,e=ease(t/.6),d=h.d;g.save();g.globalAlpha=hintA*.7;g.strokeStyle='#fff3cf';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(x-d*60,y);g.lineTo(x-d*60+d*e*120,y);g.stroke();g.restore();pointer(x-d*60+d*e*120,y,1,hintA*(1-ease((t-.85)/.3)))}};

/* ---------- time */
const tick=dt=>{fireT+=dt;const d=dt;turnT+=d;if(turnT>=.22&&segN!==S.T.beat.filter(b=>b.kind==='turn'&&b.up).length&&!fin&&!only2){segN=S.T.beat.filter(b=>b.kind==='turn'&&b.up).length;vd=S.dir}
 if(!panel&&!fin&&!rest){acc+=dt*speed;let n=0;while(acc>=DT&&n++<40*Math.max(1,speed)){acc-=DT;if(drive)drive(S);step(S);if(S.ev.length)events();if(S.phase==='done')break}if(acc>DT*40)acc=0;if(S.phase==='wait'||S.phase==='stand')S.idle=(S.idle||0)+dt;else S.idle=0;
  if(cardIn>0&&(cardIn-=dt)<=0&&S.phase==='done')openRest(S.res)}
 if(S.phase==='sleep'&&S.lie!==undefined){const w=3-S.rise;S.lie=S.lie>w?Math.max(w,S.lie-dt*5):Math.min(w,S.lie+dt*5)}else if(S.lie>0)S.lie=0;
 lionRun(dt);if(S.trip>0)S.trip-=dt;if(S.lionOut>0)S.lionOut-=dt;if(S.nameT>0){S.nameT-=dt;if(!S.named){S.named=1;pop(S.R.name,{z:18,d:2.4})}}
 if(rest){rest.t+=dt;if(rest.res){for(let i=0;i<3;i++)if(rest.n===i&&rest.t>.35+i*.42){rest.n++;if(rest.res.hands&[1,2,4][i]){SND.stamp(i);shake=.25}}if(rest.news.length&&!rest.sung&&rest.t>1.5){rest.sung=1;SND.found()}}}if(fin)tickEnd(dt);if(panel)foalT+=dt;if(pet>0)pet-=dt;
 if(S.phase==='stand'||S.phase==='wait')S.mv=mix(S.mv||0,0,Math.min(1,dt*8));
 const sec=secAt(S,S.p+1.5);darkness=clamp(darkness+((sec&&sec.kind==='dark'&&!rest&&!fin?1:0)-darkness)*Math.min(1,dt*2.6),0,1);heat+=(clamp(S.herd.length/5+(S.blaze>0?.5:0),0,1)-heat)*Math.min(1,dt*1.5);flick=calm?1:1+.022*Math.sin(fireT*11)+.018*Math.sin(fireT*17.3)+.012*Math.sin(fireT*5.1);
 const s=slotAt(S,S.p+2),zt=fin?1.0:rest||S.phase==='done'?1.0:S.phase==='sleep'?1.12:ZG[s.g];ZC+=(zt-ZC)*Math.min(1,dt*(1.4));zoom=ZC*Z*(W>700?1.12:1);const hx=fin?W*.3:rest||S.phase==='done'?W*.46:S.phase==='sleep'?W*.46:W>700?W*(vd>0?.34:.66):vd>0?W*(sec&&sec.kind==='lion'?.45:.32):W*(sec&&sec.kind==='lion'?.55:.68);if(turnT<.26&&turnT>.2)HX=hx;else HX+=(hx-HX)*Math.min(1,dt*(2.4));
 for(let i=parts.length;i--;){const p=parts[i];p.t+=dt;if(p.t>p.d){parts.splice(i,1);continue}p.u+=p.vu*dt;p.vy-=p.gr*dt;p.y+=p.vy*dt}for(let i=pops.length;i--;){pops[i].t+=dt;if(pops[i].t>pops[i].d)pops.splice(i,1)}for(const b of blooms)b.t+=dt;
 if(Math.random()<dt*(calm?1:5)&&parts.length<150)parts.push({u:U+(Math.random()-.4)*420,y:-190+Math.random()*60,vu:(Math.random()-.5)*30,vy:70+Math.random()*90,t:0,d:1.6+Math.random()*1.4,s:.8+Math.random()*1.5,c:'#ffb648',gr:-10});
 drumHit=Math.max(0,drumHit-dt*5);flash=Math.max(0,flash-dt*2.2);shake=Math.max(0,shake-dt*2.6);teach(dt);music()};let ZC=1.12,only2=0;
const draw=()=>{if(panel){g.setTransform(dpr,0,0,dpr,0,0);drawPanel()}else if(fin)drawEnd();else{scene();if(rest)drawRest();else{if(S.phase!=='sleep'&&S.phase!=='done')drawWay();if(S.phase!=='done')drawDrum()}}drawSnd();drawHint()};
let slowF=0;const frame=t=>{raf=requestAnimationFrame(frame);if(only)return;const dt=clamp((t-prev)/1000||.016,0,.1);prev=Math.max(prev,t);simT=t;tick(dt);draw();slowF=mix(slowF,dt>.03?1:0,.02);if(slowF>.7&&cap>1){cap=Math.max(1,cap-.5);slowF=0;for(const k in SPR)if(/^drum/.test(k))delete SPR[k];size()}};
const pause=()=>{save();on=false;if(raf)cancelAnimationFrame(raf);raf=0;P=null;if(fin)fin.on=0;if(!panel&&!rest&&!fin&&S.phase!=='done'){S.down=null;halt(S)}still=true;if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{on=true;still=false;if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!B.mute)AC.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
addEventListener('resize',()=>{size();if(panel){buttons=[];panel.lay();lay()}else if(rest)layRest();else if(fin&&buttons.length){buttons[0].x=W/2-90;buttons[0].y=DY-34;lay()}});
{const q=window.matchMedia('(prefers-reduced-motion: reduce)');calm=q.matches;q.addEventListener&&q.addEventListener('change',()=>calm=q.matches)}
size();HX=W*.46;if(B.rides||B.done.length){put(start(B,tonight()||{ride:ENDING-1}));openRest()}else put(start(B));zoom=ZC*Z;
document.getElementById('snd').setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');
if(!document.hidden)resume();
/* one line on how it is going, for whoever asks */
const told=()=>`${S.R.name}, in ${CAVE[S.R.c].name}, ${panel?'looking at the '+panel.kind:rest?'between rides':fin?'at the last wall':S.phase}. ${B.done.length} of ${ENDING} rides${B.end?', and the ending':''}, ${handsOf(B)} hands, ${herdOf(B).length} horses (${B.foals.length} foals), riding ${S.H.name}. This ride: ${S.hit} beats, ${S.herd.length} in the herd, ${S.row} in a row, at ${S.p.toFixed(1)}.`;


/* own.js */
// Horses on the Wall: what the feed needs to know (see shared/page.js).
let kept=null,shows=0,leapAt=0;
/* a steady hand on the drum, a few hundredths of a second off now and then, like anybody's. The game calls it before each small step of its clock */
const drummer=S=>{if(S.phase==='stand'||S.phase==='wait'){press(S);letGo(S);return}if(S.phase!=='ride')return;
 const D=S.down&&S.down.b;if(D&&D.kind==='hold'&&D.st===2){if(S.p>=D.i+D.len)letGo(S);return}
 for(let k=S.nb;k<S.T.beat.length;k++){const b=S.T.beat[k];if(b.i>S.p+1)break;if(b.call||b.st)continue;if(b.kind==='turn'){if(S.p>b.i-.6){press(S);slide(S,-S.dir);letGo(S)}break}
  if(S.p>=b.i+(b.i*7%5-1.5)*.012*S.rate*S.m){press(S);if(b.kind==='tap')letGo(S)}break}};
/* somewhere in the middle of a good ride: a few run along already, flowers grow behind, and a leap comes up */
const gallop=()=>{const old=kept.B.rides||kept.B.done.length,R=RIDE[clamp(kept.B.at,0,ENDING-1)],n=shows++;
 const s=start(B,{ride:0});s.at=old?clamp(kept.B.at,0,ENDING-1):0;s.R={c:old?R.c:0,name:R.name,g:['wtcg','tcg','wtcg'][n%3],f:old?['jrjsjlj','sjrjj','jljrsj'][n%3]:['jjjjjj','jjjj','jjjjj'][n%3],len:old?110:95,dare:'row60'};
 s.T=layOut(s.R,B,n*37+s.at*101+5);s.first=false;s.asleep=0;s.phase='ride';s.p=0;s.max=6;s.named=1;put(s);S.named=1;drive=drummer;
 const L=S.T.beat.filter(b=>b.kind==='hold'&&b.air);leapAt=(L[1]||L[0]).i;for(let i=0;i<120*60&&S.phase==='ride'&&S.p<leapAt-5;i++){drive(S);step(S);if(S.ev.length)events()}
 segN=S.T.beat.filter(b=>b.kind==='turn'&&b.up).length;vd=S.dir;turnT=9;parts.length=pops.length=0;for(const b of blooms)b.t=1;shake=flash=0;heat=1;ZC=ZG[slotAt(S,S.p).g];S.mv=1;HX=W>700?W*(vd>0?.34:.66):W*(vd>0?.32:.68)};
/* somebody new rides on from here. What is in sight stays, with nothing in it to drum, and then their first ride begins. The others fall back into the rock */
const rideOn=was=>{const N=start(B),T=was.T,k=Math.max(0,Math.floor(was.p)-12),near=was.p+W*.7/(66*zoom);let c=Math.min(T.end,Math.floor(was.p)+7);for(const q of T.secs)if(q.kind==='leap'&&q.from<near&&q.to>c)c=q.to+1;c=Math.min(c,T.slot.length);
 const slot=T.slot.slice(k,c),n=slot.length,z=slot[n-1],u=z.u+z.len,m=T.secs.length,beat=T.beat.filter(b=>b.i>k&&b.i<c);
 for(const b of beat){if(b.st===0||b.st===2)b.st=1;b.i-=k}for(const q of T.secs){q.from-=k;q.to-=k;q.on=2}
 for(const s of N.T.slot)slot.push({...s,u:s.u+u,s:s.s?s.s+m:0});for(const b of N.T.beat)beat.push({...b,i:b.i+n,s:b.s?b.s+m:0});
 N.T={...N.T,slot,beat,secs:[...T.secs,...N.T.secs.map(q=>({...q,id:q.id+m,from:q.from+n,to:q.to+n}))],end:slot.length-1,far:N.T.far+u};
 N.p=was.p-k;N.phase='ride';N.asleep=0;N.rise=3;N.m=1;N.rate=was.rate;N.mv=was.mv;N.dir=was.dir;N.named=1;N.nameT=0;
 const t=fireT,off=was.herd.map(q=>({id:q.id,n:q.n,get t(){return .9-Math.max(0,fireT-t)},set t(v){}}));N.herd=off;setTimeout(()=>{N.herd=N.herd.filter(q=>!off.includes(q))},1000);
 S=N;sent=-1;pops.length=0;compose()};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>rest?48:0,
 tell:told,
 show:{
  start(){kept={B,S,rest};B=JSON.parse(JSON.stringify(B));B.seen={tap:1,hold:1,turn:1,rest:1,herd:1,foal:1};B.charm='';if(!B.rides&&!B.done.length)for(const id of ['rust','button','chalk','midnight','speck','honey'])B.horses[id]={t:0};
   panel=rest=null;buttons=[];lay();gallop()},
  step(){idle=0;if(S.phase==='done'||S.p>S.T.end-9)gallop()},
  end(){const was=S,k=kept;kept=null;drive=null;B=k.B;cardIn=0;S.down=null;S.ev.length=0;
   if(!B.rides&&!B.done.length){if(was.phase==='ride')rideOn(was);else put(start(B));return}
   put(k.S);pops.length=0;if(k.rest)openRest(k.rest.res)}
 }
});

})();
