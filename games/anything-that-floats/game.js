/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page, no clock, no chance but the seeded one. Runs alone in Node.
   One unit is one square of the raft. Heights go up. A thing's `kg` is its weight, `fl` is the weight it could carry with all of it under water. */
const DT=1/60, G=8, COLS=9, LOW=-2, HIGH=4, MID=4.5, STIFF=330, KNOT=22, KEEL=1.25;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rng=s=>{let a=(s>>>0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* the things of the house. s: the stretch on whose banks it is first found (-1: there from the start).
   p: what it does by being there. use: what a tap does, cd: seconds until it can do it again. */
const THING={
 door:{n:'Front door',w:3,h:1,kg:1.2,fl:4.4,s:-1,say:'Still says Welcome.'},
 tub:{n:'Bathtub',w:2,h:1,kg:2,fl:6.6,s:-1,say:'Built to keep water in. Works both ways.'},
 bed:{n:'Grandmother\'s bed',w:2,h:1,kg:2.4,fl:3.8,s:-1,use:'blow',cd:8,say:'Grandmother is in it. She blows.'},
 chair:{n:'Kitchen chair',w:1,h:1,kg:.5,fl:1.1,s:-1,say:'One leg is shorter.'},
 barrel:{n:'Pickle barrel',w:1,h:1,kg:.8,fl:3,s:-1,p:{slick:1},say:'Rolls over rocks.'},
 table:{n:'Kitchen table',w:2,h:1,kg:1.4,fl:2.8,s:0,p:{reach:.8},say:'You can reach everything from it.'},
 mattress:{n:'Mattress',w:2,h:1,kg:.7,fl:4.4,s:0,p:{soft:.4,soak:1.7},say:'Soft on rocks. Drinks the river.'},
 brolly:{n:'Umbrella',w:1,h:1,kg:.2,fl:.2,s:0,use:'open',cd:1,say:'Open it for a drop. Or for a wind.'},
 suitcase:{n:'Suitcase',w:1,h:1,kg:.6,fl:2.3,s:0,say:'Packed since spring.'},
 piano:{n:'Piano',w:2,h:2,kg:6.5,fl:6,s:0,use:'loud',cd:5,say:'Nothing with teeth likes it.'},
 broom:{n:'Broom',w:1,h:1,kg:.2,fl:.3,s:0,use:'shove',cd:5,say:'Shoves things off.'},
 clock:{n:'Grandfather clock',w:1,h:2,kg:2,fl:2.6,s:1,use:'slow',cd:14,say:'Stop it, and everything takes its time.'},
 rug:{n:'Good rug',w:2,h:1,kg:.4,fl:.6,s:1,p:{bond:1.45},say:'Knots next to it hold better.'},
 wardrobe:{n:'Wardrobe',w:2,h:2,kg:3,fl:6.4,s:1,use:'sail',cd:1,say:'Open the doors: it is a sail.'},
 drum:{n:'Big drum',w:1,h:1,kg:.4,fl:2.4,s:1,p:{soft:.55},use:'loud',cd:9,say:'Bounces.'},
 cradle:{n:'Cradle',w:1,h:1,kg:.6,fl:1.7,s:1,p:{steady:1.4},say:'Rocks, so the raft doesn\'t.'},
 safe:{n:'Iron safe',w:1,h:1,kg:5,fl:.6,s:1,p:{purse:.5},say:'Hang it low. Nobody knows the number.'},
 sewing:{n:'Sewing machine',w:1,h:1,kg:1.6,fl:.7,s:1,use:'mend',cd:12,say:'Mends every knot.'},
 stove:{n:'Iron stove',w:1,h:2,kg:3.6,fl:1.6,s:2,p:{warm:1},use:'hop',cd:6,say:'Warm. One puff and it jumps.'},
 shelf:{n:'Bookcase',w:1,h:2,kg:2.4,fl:3.6,s:2,say:'All the ones about deserts.'},
 kettle:{n:'Kettle',w:1,h:1,kg:.4,fl:.9,s:2,use:'tea',cd:12,say:'Tea. Everyone runs faster and dries off.'},
 cage:{n:'Canary cage',w:1,h:1,kg:.3,fl:.4,s:2,p:{spot:1},say:'The canary sees rocks first.'},
 line:{n:'Washing line',w:3,h:1,kg:.4,fl:.5,s:2,p:{sail:2.1},say:'A sail made of socks.'},
 basin:{n:'Washbasin',w:1,h:1,kg:.5,fl:2.7,s:2,say:'A bathtub for one leg.'},
 dresser:{n:'Chest of drawers',w:2,h:1,kg:2.2,fl:4.3,s:3,p:{purse:.6},say:'Buttons roll straight in.'},
 gramo:{n:'Gramophone',w:1,h:1,kg:.9,fl:.8,s:3,use:'loud',cd:6,say:'Crocodiles can\'t stand a waltz.'},
 lamp:{n:'Oil lamp',w:1,h:1,kg:.3,fl:.4,s:3,p:{light:1},say:'Shines right through fog.'},
 ladder:{n:'Ladder',w:1,h:2,kg:.6,fl:1.4,s:3,p:{reach:2},say:'For roofs, and for what floats far off.'},
 mirror:{n:'Mirror',w:1,h:1,kg:.7,fl:.6,s:3,use:'loud',cd:7,say:'Crocodiles see themselves and leave.'},
 horse:{n:'Rocking horse',w:1,h:1,kg:.8,fl:1.8,s:3,p:{wave:1},say:'Gallops when there are waves.'},
 board:{n:'Ironing board',w:3,h:1,kg:.7,fl:2.3,s:4,p:{slick:1},say:'Flat. Slides over anything.'},
 bellows:{n:'Bellows',w:1,h:1,kg:.4,fl:1.2,s:4,use:'blow',cd:9,say:'A small wind of your own.'},
 pumpkin:{n:'Prize pumpkin',w:2,h:2,kg:2.6,fl:8.4,s:4,say:'First prize. Mostly air.'},
 vane:{n:'Weathercock',w:1,h:1,kg:.3,fl:.2,s:4,p:{vane:1},say:'Turns every wind your way.'},
 hive:{n:'Beehive',w:1,h:1,kg:.6,fl:1.4,s:4,use:'loud',cd:7,say:'The bees go and have a word.'},
 sledge:{n:'Sledge',w:2,h:1,kg:.7,fl:2.2,s:5,p:{slick:1,ice:1},say:'Ice is what it is for.'},
 jam:{n:'Jam cupboard',w:1,h:2,kg:1.8,fl:3.4,s:5,p:{sweet:1},say:'Keeps hands busy and passengers happy.'},
 globe:{n:'Globe',w:1,h:1,kg:.5,fl:2.6,s:5,p:{spot:1},say:'Mostly sea. Look.'},
 cello:{n:'Cello',w:1,h:2,kg:.9,fl:3.2,s:6,use:'loud',cd:7,say:'Hollow, sad and floats well.'},
 organ:{n:'Parlor organ',w:2,h:2,kg:5,fl:6.6,s:6,use:'blow',cd:7,say:'Full of wind.'},
 privy:{n:'The outhouse',w:2,h:3,kg:3.6,fl:10,s:6,use:'sail',cd:1,say:'Somebody is still in it.'}
};
/* who can come along. They hold on by themselves and need no rope. */
const FOLK={
 dog:{n:'Biscuit the dog',w:1,h:1,kg:.8,fl:1.2,s:0,folk:1,beast:1,use:'loud',cd:8,say:'Barks first, looks later.'},
 fisher:{n:'Odile, who fishes',w:1,h:1,kg:1,fl:1,s:1,folk:1,p:{reach:2.4},say:'Nothing gets past her line.'},
 hen:{n:'Duchess the hen',w:1,h:1,kg:.3,fl:.6,s:1,folk:1,beast:1,p:{lay:1},say:'Lays buttons. Nobody asks.'},
 smith:{n:'Big Anselm',w:1,h:1,kg:1.8,fl:1.2,s:2,folk:1,p:{all:1.25},say:'Holds every knot a bit tighter.'},
 goat:{n:'Mr. Whiskers, a goat',w:1,h:1,kg:1,fl:1,s:3,folk:1,beast:1,p:{reed:1},say:'Eats reeds as you go.'},
 seam:{n:'Miss Needle',w:1,h:1,kg:.9,fl:1,s:3,folk:1,p:{mend:1},say:'Mends while you look away.'},
 cat:{n:'The cat',w:1,h:1,kg:.3,fl:.2,s:4,folk:1,beast:1,p:{light:1,steady:.7},say:'Has always been here. Sees in fog.'},
 oar:{n:'The rowing twins',w:1,h:1,kg:1.6,fl:1.4,s:4,folk:1,p:{paddle:.16},say:'They row. They don\'t agree where.'},
 cow:{n:'Clementine the cow',w:2,h:1,kg:3.2,fl:4.6,s:5,folk:1,beast:1,p:{warm:1},use:'loud',cd:8,say:'A warm cow is a good thing on ice.'},
 baker:{n:'The baker',w:1,h:1,kg:1.3,fl:1.1,s:6,folk:1,p:{quick:1.5,warm:1},say:'Warm rolls. Everyone moves faster.'},
 captain:{n:'A real captain',w:1,h:1,kg:1.1,fl:1,s:6,folk:1,p:{spot:1,steady:.8},say:'Has never been on a piano before.'}
};
const ALL=Object.assign({},THING,FOLK,{guest:{n:'A neighbor',w:1,h:1,kg:.9,fl:.9,s:99,folk:1,say:'Thank you, thank you.'},seal:{n:'Lead seal',w:1,h:1,kg:1.8,fl:0,s:99,say:'For a form that was not filled in.'}});
const FIND=Object.keys(THING).filter(k=>THING[k].s>=0), MEET=Object.keys(FOLK), HOME=Object.keys(THING).filter(k=>THING[k].s<0);

/* two things that touch and get on. e: added to what they do. */
const PAIR=[
 ['stove','kettle','Tea\'s on',{quick:1.3,cool:.7}],['bed','kettle','A cup for Grandmother',{blowcool:.5}],['bed','clock','Way past bedtime',{snore:1}],
 ['piano','gramo','The band',{louder:1}],['piano','chair','Lessons',{purse:.5}],['table','chair','Dinner is served',{purse:.5}],
 ['wardrobe','line','Full sail',{sailup:1.5}],['mirror','lamp','Lighthouse',{spot:1,light:1,louder:1}],['cage','clock','Cuckoo',{slowlong:1.6}],
 ['shelf','chair','Reading corner',{steady:1.2}],['cradle','horse','The nursery',{steady:1.4}],['bellows','stove','Steamboat',{paddle:.22}],
 ['broom','rug','Spring cleaning',{shoveup:1.6}],['mattress','bed','Princess and the pea',{softall:.72}],['pumpkin','horse','The coach',{paddle:.2}],
 ['suitcase','door','Off we go',{paddle:.1}],['sewing','rug','Patchwork',{mend:1}],['tub','brolly','Both kinds of wet',{dry:1}],
 ['vane','brolly','Windy corner',{sailup:1.35}],['jam','hive','Honey and jam',{purse:.8}],['cello','piano','Duet',{louder:1}],
 ['globe','ladder','See the world',{reach:1.5,spot:1}],['basin','tub','Mother and child',{lift:1.1}],['safe','dresser','Savings',{purse:1}]
];
/* the eight stretches. v: how fast. sea: how high the ordinary waves. mix: what comes. */
const LAND=[
 {id:'lane',n:'Orchard Lane',say:'It was a road on Tuesday.',len:150,v:2.7,sea:.07,gap:[9,13],mix:{rock:5,log:2,wave:1},big:'The Garden Wall',things:4},
 {id:'rapids',n:'The Rapids',say:'The river has remembered something.',len:175,v:3.3,sea:.13,gap:[8,11.5],mix:{rock:5,wave:5,drop:2,log:2},big:'The Long Stairs',things:4},
 {id:'mill',n:'The Mill',say:'Mind your head.',len:180,v:3,sea:.08,gap:[8.5,12],mix:{beam:6,rock:3,drop:1,log:2},big:'The Mill Wheel',things:4},
 {id:'town',n:'Upper Dampton',say:'Everyone is on the roof.',len:195,v:2.9,sea:.09,gap:[8.5,12],mix:{roof:4,beam:2,rock:4,log:2,wave:1},big:'The Bell Tower',things:4},
 {id:'reeds',n:'The Whispering Reeds',say:'They tell you, if you listen.',len:180,v:2.8,sea:.05,gap:[9,12],mix:{reeds:4,croc:4,rock:4,log:1},big:'Grandfather Crocodile',things:4},
 {id:'ice',n:'The Cold Bend',say:'Winter is kept here.',len:172,v:3.1,sea:.08,gap:[8,11.5],mix:{floe:4,rock:4,gust:2,wave:1,beam:1},big:'The White Wall',things:4},
 {id:'lock',n:'The Lock-Keeper',say:'Please have your forms ready.',len:195,v:3.1,sea:.08,gap:[8.5,12],mix:{gate:4,drop:2,whirl:3,beam:2,log:2},big:'The Three Gates',things:4},
 {id:'mouth',n:'The Wide Mouth',say:'You can smell it.',len:215,v:3.5,sea:.2,gap:[8,11],mix:{wave:6,gust:4,rock:3,croc:1,whirl:1},big:'The Bar',things:3}
];
/* what the lock-keeper wants to see. Never something the family could not do. */
const FORM=[
 {n:'Nothing above row four',t:r=>top(r)-Math.min(...r.map(o=>o[2]))<=4},{n:'Six things or more',t:r=>r.length>=6},{n:'Something to sit on',t:r=>has(r,'chair','bed','tub','horse','cradle')},
 {n:'Something that plays',t:r=>has(r,'piano','gramo','cello','organ','drum'),need:['piano','gramo','cello','organ','drum']},{n:'Seven squares wide at most',t:r=>wide(r)<=7},
 {n:'Nothing hanging below the first row',t:r=>!r.some(o=>o[2]<0)},{n:'An animal',t:r=>r.some(o=>ALL[o[0]].beast),need:MEET.filter(k=>FOLK[k].beast)},{n:'A door, for inspection',t:r=>has(r,'door','wardrobe','privy')},
 {n:'Nine things at most',t:r=>r.length<=9}
];
const has=(r,...ids)=>r.some(o=>ids.includes(o[0])), top=r=>Math.max(...r.map(o=>o[2]+ALL[o[0]].h)), wide=r=>Math.max(...r.map(o=>o[1]+ALL[o[0]].w))-Math.min(...r.map(o=>o[1]));
/* dares: t(S) is asked when the raft arrives */
const arr=S=>S.start, D=(n,t)=>({n,t});
const DARE=[
 [D('Lose nothing on the way',S=>!S.lost),D('Bring 30 buttons',S=>S.btn>=30),D('Set off with three things or fewer',S=>arr(S).length<=3),D('Take no bathtub',S=>!has(arr(S),'tub'))],
 [D('Lose nothing on the way',S=>!S.lost),D('Take the piano',S=>has(arr(S),'piano')),D('Catch two bundles',S=>S.hooked>=2),D('Be eight squares wide',S=>wide(arr(S))>=8)],
 [D('Never touch a beam',S=>!S.bumped.beam),D('Five squares tall',S=>top(arr(S))-Math.min(...arr(S).map(o=>o[2]))>=5),D('Bring 45 buttons',S=>S.btn>=45),D('Take someone along',S=>arr(S).some(o=>FOLK[o[0]]))],
 [D('Rescue three neighbors',S=>S.guests>=3),D('Lose nothing on the way',S=>!S.lost),D('No door, no tub',S=>!has(arr(S),'door','tub')),D('Two pairs that get on',S=>S.pairs.length>=2)],
 [D('Never get bitten',S=>!S.bitten),D('Set off with five things or fewer',S=>arr(S).length<=5),D('Bring 55 buttons',S=>S.btn>=55),D('Take two passengers',S=>arr(S).filter(o=>FOLK[o[0]]).length>=2)],
 [D('Take nothing warm',S=>!arr(S).some(o=>(ALL[o[0]].p||{}).warm)),D('Lose nothing on the way',S=>!S.lost),D('Piano on ice',S=>has(arr(S),'piano')),D('Three pairs that get on',S=>S.pairs.length>=3)],
 [D('Every form filled in',S=>!S.seals),D('Bring 70 buttons',S=>S.btn>=70),D('No bathtub, no barrel',S=>!has(arr(S),'tub','barrel')),D('Lose nothing on the way',S=>!S.lost)],
 [D('Ten things at once',S=>arr(S).length>=10),D('Lose nothing on the way',S=>!S.lost),D('The outhouse goes to sea',S=>has(arr(S),'privy')),D('Four pairs that get on',S=>S.pairs.length>=4)]
];
/* other houses, afterwards: only what is in them, on a river that is new each time */
const HOUSE=[
 {n:'The piano teacher',has:['piano','cello','gramo','drum','chair','rug','organ','suitcase','door']},{n:'The dairy',has:['cow','goat','hen','basin','barrel','stove','kettle','table','door','broom']},
 {n:'The inventor\'s aunt',has:['clock','sewing','bellows','stove','globe','ladder','tub','mirror','lamp']},{n:'Nobody can sleep here',has:['bed','mattress','cradle','clock','lamp','rug','wardrobe','cat','horse']},
 {n:'The garden end',has:['pumpkin','privy','hive','vane','barrel','broom','ladder','brolly','goat']},{n:'Captain, retired',has:['captain','globe','safe','wardrobe','barrel','suitcase','line','dresser','kettle']}
];
const PRICE=n=>50+n*45;           /* the next piece of rope, n bought so far */
const LUCK={thing:.68,folk:.2,rope:.12}; /* what is in a bundle, while there is something of each left */

const freshBook=()=>({v:1,seed:1,have:HOME.slice(),fresh:[],rope:5,bought:0,btn:0,land:0,far:[0,0,0,0,0,0,0,0],tries:[0,0,0,0,0,0,0,0],raft:[],dbl:[],dares:{},pairs:[],album:[],rides:0,wrecks:0,dry:0,won:0,seen:{},mute:0,house:null,own:null,forms:null,houses:0,best:0,gifts:0,weak:''});
const isN=(x,a,b,d)=>typeof x==='number'&&x===x&&x>=a&&x<=b?x:d, isI=(x,a,b,d)=>Math.round(isN(x,a,b,d));
const legal=r=>{const o=[],out=[];if(!Array.isArray(r))return out;for(const q of r){if(!Array.isArray(q)||!Object.hasOwn(ALL,q[0])||ALL[q[0]].s===99||!Number.isInteger(q[1])||!Number.isInteger(q[2])||out.some(z=>z[0]===q[0]))continue;const t=ALL[q[0]];if(fits(out,q[0],q[1],q[2]))out.push([q[0],q[1],q[2]])}return out};
function mend(o){const B=freshBook();if(!o||typeof o!=='object'||o.v!==1)return B;const L=(x,f)=>Array.isArray(x)?[...new Set(x.filter(f))]:[];
 B.seed=isI(o.seed,1,4e9,1);B.have=[...new Set([...HOME,...L(o.have,k=>typeof k==='string'&&(Object.hasOwn(THING,k)||Object.hasOwn(FOLK,k)))])];B.fresh=L(o.fresh,k=>B.have.includes(k));
 B.rope=isI(o.rope,5,99,5);B.bought=isI(o.bought,0,60,0);B.btn=isI(o.btn,0,1e7,0);B.land=isI(o.land,0,8,0);B.won=o.won?1:0;if(B.won)B.land=clamp(B.land,0,7);
 for(const k of ['far','tries'])if(Array.isArray(o[k]))B[k]=B[k].map((d,i)=>isN(o[k][i],0,k==='far'?1:9999,0));
 B.pairs=L(o.pairs,i=>Number.isInteger(i)&&i>=0&&i<PAIR.length);if(o.dares&&typeof o.dares==='object')for(let i=0;i<8;i++)B.dares[i]=L(o.dares[i],j=>Number.isInteger(j)&&j>=0&&j<4);
 B.album=Array.isArray(o.album)?o.album.filter(a=>a&&typeof a==='object'&&typeof a.n==='string').slice(-24).map(a=>({n:a.n.slice(0,60),r:legal(a.r),l:isI(a.l,0,9,0),s:isI(a.s,0,9999,0)})).filter(a=>a.r.length):[];
 B.rides=isI(o.rides,0,1e6,0);B.wrecks=isI(o.wrecks,0,1e6,0);B.dry=isI(o.dry,0,99,0);B.mute=o.mute?1:0;B.weak=typeof o.weak==='string'&&o.weak.length<30?o.weak:'';B.houses=isI(o.houses,0,1e6,0);B.best=isN(o.best,0,1e7,0);B.gifts=isI(o.gifts,0,1e6,0);
 if(o.seen&&typeof o.seen==='object')for(const k in o.seen)if(/^[a-z]{1,12}$/.test(k)&&o.seen[k])B.seen[k]=1;
 if(o.house&&typeof o.house==='object'&&Array.isArray(o.house.has)){const h=L(o.house.has,k=>typeof k==='string'&&(Object.hasOwn(THING,k)||Object.hasOwn(FOLK,k)));if(h.length>=4)B.house={i:isI(o.house.i,0,1e6,0),seed:isI(o.house.seed,1,4e9,1),has:h,n:String(o.house.n||'A house').slice(0,40),land:isI(o.house.land,0,7,0)}}
 if(B.house&&o.own&&typeof o.own==='object')B.own={r:legal(o.own.r).filter(q=>B.have.includes(q[0])),d:L(o.own.d,k=>typeof k==='string'&&k.length<30)};
 B.forms=Array.isArray(o.forms)&&o.forms.length===3&&new Set(o.forms).size===3&&o.forms.every(i=>Number.isInteger(i)&&i>=0&&i<FORM.length)?o.forms.slice():null;
 B.raft=legal(o.raft).filter(q=>owned(B).includes(q[0]));B.dbl=L(o.dbl,k=>typeof k==='string'&&k.length<30);tidy(B);return B}
const owned=B=>B.house?B.house.has:B.have;
const cellsOf=(id,c,r)=>{const t=ALL[id],o=[];for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++)o.push([c+i,r+j]);return o};
/* may it go there? Something must touch it, unless it is the first. */
function fits(raft,id,c,r){const t=ALL[id];if(c<0||c+t.w>COLS||r<LOW||r+t.h>HIGH+1)return false;let near=!raft.length;
 for(const q of raft){const u=ALL[q[0]],ox=Math.min(c+t.w,q[1]+u.w)-Math.max(c,q[1]),oy=Math.min(r+t.h,q[2]+u.h)-Math.max(r,q[2]);if(ox>0&&oy>0)return false;if((ox>0&&oy===0)||(oy>0&&ox===0))near=true}return near}
function places(raft,id){const o=[],t=ALL[id];if(!raft.length)return[[Math.round(MID-t.w/2),0]];for(let r=LOW;r<=HIGH;r++)for(let c=0;c<COLS;c++)if(fits(raft,id,c,r))o.push([c,r]);return o}
const kkey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const ropeUsed=B=>B.raft.filter(q=>!ALL[q[0]].folk).length+B.dbl.length;
const seatsFor=B=>B.house?4:1+(B.land>1||B.won)+(B.land>3||B.won)+(B.land>5||B.won);
/* every knot of a raft: [i, j, x, y, squares shared] */
function knotsOf(r){const o=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],b=r[j],t=ALL[a[0]],u=ALL[b[0]],x0=Math.max(a[1],b[1]),x1=Math.min(a[1]+t.w,b[1]+u.w),y0=Math.max(a[2],b[2]),y1=Math.min(a[2]+t.h,b[2]+u.h);
 if(x1>x0&&y1===y0)o.push([i,j,(x0+x1)/2,y0,x1-x0,1]);else if(y1>y0&&x1===x0)o.push([i,j,x0,(y0+y1)/2,y1-y0,0])}return o}
/* what is no longer possible is taken off again: loose things, too much rope */
function tidy(B){if(B.raft.length){const r=B.raft,seen=new Set([0]),q=[0],k=knotsOf(r);while(q.length){const a=q.pop();for(const e of k){const b=e[0]===a?e[1]:e[1]===a?e[0]:-1;if(b>=0&&!seen.has(b)){seen.add(b);q.push(b)}}}B.raft=r.filter((_,i)=>seen.has(i))}
 const ks=new Set(knotsOf(B.raft).map(k=>kkey(B.raft[k[0]][0],B.raft[k[1]][0])));B.dbl=B.dbl.filter(k=>ks.has(k));
 while(ropeUsed(B)>ropeOf(B)&&B.dbl.length)B.dbl.pop();while(ropeUsed(B)>ropeOf(B)&&B.raft.length)B.raft.pop()}
const ropeOf=B=>B.house?10:B.rope;
function tie(B,id,c,r){const f=!!ALL[id].folk;if(!owned(B).includes(id)||B.raft.some(q=>q[0]===id)||!fits(B.raft,id,c,r))return false;if(f?B.raft.filter(q=>ALL[q[0]].folk).length>=seatsFor(B):ropeUsed(B)>=ropeOf(B))return false;B.raft.push([id,c,r]);B.fresh=B.fresh.filter(k=>k!==id);return true}
/* take one off; what hung on it alone comes off too. Gives back the ids. */
function untieAt(B,id){const was=B.raft.map(q=>q[0]);const i=was.indexOf(id);if(i<0)return[];B.raft.splice(i,1);if(i===0&&B.raft.length>1){/* keep the biggest part, not the first thing */const p=parts(B.raft.length,knotsOf(B.raft));p.sort((a,b)=>b.length-a.length);B.raft=p[0].map(j=>B.raft[j])}else if(B.raft.length>1){const p=parts(B.raft.length,knotsOf(B.raft)).sort((a,b)=>b.length-a.length);B.raft=p[0].map(j=>B.raft[j])}tidy(B);return was.filter(k=>!B.raft.some(q=>q[0]===k))}
function parts(n,ks){const s=Array(n).fill(-1),o=[];for(let i=0;i<n;i++){if(s[i]>=0)continue;const q=[i],p=[];s[i]=o.length;while(q.length){const a=q.pop();p.push(a);for(const k of ks){if(k.off)continue;const x=k.a===undefined?k[0]:k.a,y=k.b===undefined?k[1]:k.b,b=x===a?y:y===a?x:-1;if(b>=0&&s[b]<0){s[b]=o.length;q.push(b)}}}o.push(p.sort((a,b)=>a-b))}return o}
const canDouble=(B,key)=>B.dbl.includes(key)||ropeUsed(B)<ropeOf(B);
function double(B,key){if(B.dbl.includes(key)){B.dbl=B.dbl.filter(k=>k!==key);return -1}if(ropeUsed(B)>=ropeOf(B))return 0;B.dbl.push(key);return 1}
function buyRope(B){const p=PRICE(B.bought);if(B.btn<p||B.house)return false;B.btn-=p;B.bought++;B.rope++;return true}
/* three forms for this raft's day at the locks, the same until the locks are behind you */
function forms(B){if(B.forms)return B.forms;const r=rng(B.seed*7+31),l=FORM.map((f,i)=>i).filter(i=>!FORM[i].need||FORM[i].need.some(k=>B.have.includes(k)));const o=[];while(o.length<3){const i=l.splice(r()*l.length|0,1)[0];o.push(i)}return B.forms=o}
/* back from somebody else's house: your own raft is as you left it */
function leaveHouse(B){if(!B.house)return;const o=B.own;B.house=null;B.own=null;B.raft=o?o.r:[];B.dbl=o?o.d:[];tidy(B)}
const boatName=(raft,seed)=>{const r=rng(seed),w=wide(raft),h=top(raft)-Math.min(...raft.map(o=>o[2])),kg=raft.reduce((a,o)=>a+ALL[o[0]].kg,0),fl=raft.reduce((a,o)=>a+ALL[o[0]].fl,0),pick=a=>a[r()*a.length|0];
 const ad=w>=8?['Long','Endless','Wide']:h>=5?['Proud','Lofty','Teetering']:kg>fl*.62?['Low','Damp','Serious']:raft.length<=3?['Little','Brave','Hasty']:['Merry','Honest','Second-Best','Creaking','Splendid'];
 const best=raft.slice().sort((a,b)=>ALL[b[0]].w*ALL[b[0]].h-ALL[a[0]].w*ALL[a[0]].h),short={bed:'Bed',tub:'Tub',door:'Door',piano:'Piano',privy:'Outhouse',table:'Table',dresser:'Dresser',organ:'Organ',clock:'Clock',shelf:'Bookcase',safe:'Safe',barrel:'Pickle',board:'Ironing Board',jam:'Jam'},x=best[Math.min(best.length-1,r()*Math.min(3,best.length)|0)][0];
 return pick(['The ','The ','The ','HMS '])+pick(ad)+' '+(short[x]||ALL[x].n.replace(/^The /,'').split(',')[0].split(' ').map(q=>q[0].toUpperCase()+q.slice(1)).join(' '))};

/* ---------- the river ---------- */
/* a feature: k kind, x where, and what that kind needs. rock: d how deep its top lies, w how wide. beam: y how high its lower side hangs. drop: h how far down.
   wave: h, w and speed. gust: from x to x+w, q strength (behind you +, against you -). */
function river(B,land,seed){const r=rng(seed),L=LAND[land],o=[],rr=(a,b)=>a+(b-a)*r();const T=B.house?0:B.tries[land]||0,easy=1-Math.min(land===0&&B.far[0]<1?.35:.65,T*.09)-(land===0&&B.far[0]<1?.35:0),hard=(B.house?1.05+Math.min(.5,B.houses*.05):[1.05,1.3,1.25,1.2,1.22,1,1.65,1.3][land])*easy;
 const ez=.3+.7*easy,len=L.len,bag=[];let last='';const draw=()=>{for(let g=0;g<9;g++){const m=L.mix,s=Object.values(m).reduce((a,b)=>a+b,0);let q=r()*s;for(const k in m){q-=m[k];if(q<0){if(k===last&&r()<.7)break;return last=k}}}return last};
 let x=land===0&&!B.rides?15:12;const end=len-26;
 const put=(k,X,p)=>{const f=Object.assign({k,x:X},p);o.push(f);return f};
 while(x<end){const k=draw(),u=((x/len)*.5+.5)*hard;
  if(k==='rock'){const n=r()<.25?2:1;for(let i=0;i<n;i++)put('rock',x+i*3.2,{d:rr(.9,1.3)-u*rr(.45,1),w:rr(1,1.7),s:r()*9|0})}
  else if(k==='log')put('log',x,{v:rr(-.5,.6),R:rr(.32,.46),y:0,vy:0,vx:0,m:(2+r()*1.4)*ez});
  else if(k==='wave')put('wave',x+6,{h:rr(.7,1.1)*(.7+.6*u),w:rr(1.5,2.4),v:-rr(.5,1.3)});
  else if(k==='drop')put('drop',x,{h:rr(.7,1.2)*(.7+.4*u),w:1.1});
  else if(k==='beam')put('beam',x,{y:rr(3.7,4.6)-u*rr(.4,1.3),w:rr(.5,.8),s:r()*9|0});
  else if(k==='roof'){put('roof',x,{y:rr(1,1.8),s:r()*9|0,who:r()*9|0,got:0});if(r()<.4)put('rock',x+4.5,{d:rr(.6,1.1)-u*.25,w:1.3,s:3})}
  else if(k==='gust'){const back=r()<.55;put('gust',x,{w:rr(7,11),q:(back?1:-1)*rr(.34,.6)*(.6+.5*u)});x+=4}
  else if(k==='reeds'){put('reeds',x,{w:rr(6,10),q:rr(.4,.6)});x+=3}
  else if(k==='croc')put('croc',x,{pull:rr(1.5,2.3)*(.6+.5*u),t:0,st:0,on:-1});
  else if(k==='floe')put('floe',x,{v:rr(-.4,.3),w:rr(.8,1.5),hp:ez,vx:0,y:.1,m:(4+r()*3)*ez});
  else if(k==='gate')put('gate',x,{y:rr(2.4,3),a:rr(.8,1.2),p:rr(3.2,4.4),f:r()*6,w:.5});
  else if(k==='whirl')put('whirl',x,{w:rr(3,4.2),q:rr(.9,1.5)*(.6+.5*u)});
  x+=rr(...L.gap)*(1.12-.12*u)}
 /* the large one at the end */
 const e=len-20,b=q=>Object.assign({big:1},q);
 if(land===0)put('drop',e+4,b({h:1.35*hard,w:1.2}));
 if(land===1)for(let i=0;i<3;i++){put('drop',e+i*5.2,b({h:.95*hard,w:1}));if(i<2)put('rock',e+3+i*5.2,b({d:1.05-.25*hard,w:1.1,s:i}))}
 if(land===2)for(let i=0;i<3;i++)put('gate',e+2+i*3.6,b({y:2.6,a:1.15,p:3.4,f:i*2.1,w:.55,wheel:i}));
 if(land===3){put('beam',e+3,b({y:3.1-.35*hard,w:1.5,s:1,arch:1}));put('gate',e+7.5,b({y:2.7,a:1,p:3,f:0,w:.7,bell:1}))}
 if(land===4)put('croc',e+1,b({pull:3.3*hard,t:0,st:0,on:-1}));
 if(land===5)for(let i=0;i<4;i++)put('floe',e+i*2.7,b({v:-.1,w:1.35,hp:1.5*ez,vx:0,y:.15,m:7*ez}));
 if(land===6)for(let i=0;i<3;i++){put('gate',e+i*5.6,b({y:2.3,a:1.25,p:3.6,f:i*1.7,w:.6,lock:i}));if(i<2)put('drop',e+2.6+i*5.6,b({h:.8,w:1}))}
 if(land===7)for(let i=0;i<3;i++)put('wave',e+4+i*7.5,b({h:(1.05+i*.17)*hard,w:2.5,v:-.9}));
 /* bundles to catch, and buttons on the way */
 const nb=B.rides===0?2:2+(r()<.45?1:0);for(let i=0;i<nb;i++)put('bundle',i===0?(B.rides?rr(20,32):11):len*(i/nb)+rr(-6,8),{y:r()<.3&&B.rides?rr(1.6,2.4):0,got:0});
 let bx=B.rides?8:7;while(bx<len-24){const n=4+(r()*4|0),arch=r()<.62,h=arch?rr(.7,2.1):0;for(let i=0;i<n;i++)put('btn',bx+i*.95,{y:.35+h*Math.sin(i/(n-1)*3.14),got:0,g:r()<.04?1:0});bx+=rr(12,20)}
 o.sort((a,b)=>a.x-b.x);let base=0;for(const f of o)if(f.k==='drop'){f.from=base;base-=f.h}
 return{len,f:o,drops:o.filter(f=>f.k==='drop'),L,land}}
/* a river for the other houses: pieces of three stretches after one another, as long as you last */
/* ---------- the raft on it ---------- */
function item(id,c,r){const t=ALL[id];return{id,c,r,w:t.w,h:t.h,kg:t.kg,fl:t.fl,p:t.p||{},folk:t.folk,cd:0,on:1,wet:0,open:0,act:0,ice:0,hit:0,Fx:0,Fy:0}}
function setup(B,mode,o={}){const S={mode,t:0,x:0,v:0,y:0,vy:0,a:0,w:0,p:MID,to:MID,ph:0,wet:0,items:B.raft.map(q=>item(...q)),knots:[],drift:[],ev:[],btn:0,got:[],hooked:0,guests:0,lost:0,bitten:0,bumped:{},seals:0,pairs:[],G:{},slow:0,phase:mode==='ride'?'go':'calm',start:B.raft.map(q=>q.slice()),stuck:0,load:0,lay:0,near:0,B};
 const kn=knotsOf(B.raft);S.knots=kn.map(k=>({a:k[0],b:k[1],x:k[2],y:k[3],n:k[4],hz:k[5],dbl:B.dbl.includes(kkey(B.raft[k[0]][0],B.raft[k[1]][0]))?1:0,wear:0,load:0,q:0,off:0}));
 if(mode==='ride'){const land=B.house?B.house.land:o.land===undefined?B.land:o.land;S.land=land;S.seed=o.seed||(B.seed*977+B.rides*131+land*17)>>>0;S.river=river(B,land,S.seed);S.len=S.river.len;S.r=rng(S.seed+5);S.calm=B.house?0:Math.min(1,(B.tries[land]||0)*.13);S.kind=(B.house||land?1:B.far[0]<1?2:[2,1.6,1.3][B.rides]||1.1)*(1+S.calm*.5); /* the first rides forgive more */
  if(land===6&&!B.house){const f=forms(B);for(const i of f)if(!FORM[i].t(B.raft))S.seals++;for(let i=0;i<S.seals;i++){const c=free(S,i%2?-1:1,'seal');if(c)attach(S,'seal',c[0],c[1])}}}
 else S.river={len:1e9,f:[],drops:[],L:{sea:.05,v:0},land:0};
 S.lo=0;effects(S);S.p=S.to=middle(S);if(mode==='ride'){const c=setup(B,'calm');for(let i=0;i<150;i++)step(c);S.y=c.y;S.a=c.a;S.ph=c.ph}return S}
const live=S=>S.items.filter(i=>i.on);
const middle=S=>{const l=live(S);return l.length?(Math.min(...l.map(i=>i.c))+Math.max(...l.map(i=>i.c+i.w)))/2:MID};
/* a free place beside what is on: dir 1 looks at the front first, -1 at the back, 0 on top */
function free(S,dir,id){const l=live(S).map(i=>[i.id,i.c,i.r]),o=places(l,id).filter(q=>dir===0?l.every(z=>!(z[1]<=q[0]&&z[1]+ALL[z[0]].w>q[0]&&z[2]>q[1])):q[1]<=1);if(!o.length)return null;const m=middle(S);o.sort((a,b)=>dir===0?Math.abs(a[0]-m)-Math.abs(b[0]-m)||a[1]-b[1]:dir*(b[0]-a[0])||Math.abs(a[1])-Math.abs(b[1]));return o[0]}
function attach(S,id,c,r,old){const it=old||item(id,c,r);it.c=c;it.r=r;it.on=1;let i=S.items.indexOf(it);if(i<0){S.items.push(it);i=S.items.length-1}
 S.knots=S.knots.filter(k=>k.a!==i&&k.b!==i);for(let j=0;j<S.items.length;j++){const u=S.items[j];if(j===i||!u.on)continue;const k=knotsOf([[u.id,u.c,u.r],[it.id,c,r]])[0];if(k)S.knots.push({a:j,b:i,x:k[2],y:k[3],n:k[4],hz:k[5],dbl:0,wear:old?.25:0,load:0,q:0,off:0})}effects(S);return it}
/* add up what everything on the raft does */
function effects(S){const G=S.G={reach:3.1,spot:0,light:0,purse:1,steady:0,paddle:0,all:1,mend:0,quick:1,cool:1,blowcool:1,snore:0,louder:0,sailup:1,slowlong:1,shoveup:1,softall:1,dry:0,lift:1,reed:0,lay:0,vane:0,wave:0,ice:0,sweet:0};
 const add=p=>{for(const k in p){const v=p[k];if(k==='soft'||k==='slick'||k==='bond'||k==='soak'||k==='warm'||k==='sail')continue;if(['reach','spot','light','purse','steady','paddle','mend'].includes(k))G[k]+=v;else if(['all','quick','cool','blowcool','sailup','slowlong','shoveup','softall','lift'].includes(k))G[k]*=v;else G[k]=Math.max(G[k],v)}};
 for(const i of S.items)if(i.on){add(i.p);i.soft=i.p.soft||1;i.slick=i.p.slick||0;i.bond=1;i.warm=0}
 S.pairs=[];for(const k of S.knots){if(k.off)continue;const a=S.items[k.a],b=S.items[k.b];k.bond=(a.p.bond||1)*(b.p.bond||1);for(let n=0;n<PAIR.length;n++){const q=PAIR[n];if((q[0]===a.id&&q[1]===b.id)||(q[1]===a.id&&q[0]===b.id)){if(!S.pairs.includes(n)){S.pairs.push(n);add(q[3])}k.pair=n}}}
 for(const w of S.items)if(w.on&&w.p.warm)for(const i of S.items)if(i.on&&Math.max(i.c-w.c-w.w,w.c-i.c-i.w,i.r-w.r-w.h,w.r-i.r-i.h)<=1)i.warm=1;
 S.act=S.items.filter(i=>i.on)}
/* the height of the water at x */
function water(S,x){const R=S.river;let y=level(S,x)+R.L.sea*(Math.sin(x*.9-S.t*1.7)+.6*Math.sin(x*1.7+S.t*1.1));
 for(let i=S.lo;i<R.f.length;i++){const f=R.f[i];if(f.x>S.x+34)break;if(f.k==='wave'&&!f.gone){const d=(x-f.x)/f.w;if(d>-2.4&&d<2.4)y+=f.h*Math.exp(-d*d*1.6)}else if(f.k==='whirl'){const d=(x-f.x)/f.w;if(d>-1&&d<1)y-=.45*(1-d*d)}}return y}
function level(S,x){let y=0;const f=S.river.drops;for(let i=0;i<f.length;i++){const d=f[i];if(x<d.x-d.w)break;y=d.from-d.h*ease((x-d.x+d.w)/(2*d.w))}return y}
const place=(S,px,py)=>{const c=Math.cos(S.a),s=Math.sin(S.a);return[S.x+(px-MID)*c-py*s,S.y+(px-MID)*s+py*c]};
const gateY=(S,f)=>f.y+f.a*Math.sin(S.t*6.283/f.p+f.f);
/* where the family stands: on top of whatever is under them */
function standY(S,p){let y=-9;for(const i of S.act)if(p>=i.c-.01&&p<=i.c+i.w+.01&&!i.folk)y=Math.max(y,i.r+i.h*(i.id==='tub'||i.id==='bed'?.75:1));if(y>-9)return y;let d=99;for(const i of S.act){const q=Math.min(Math.abs(p-i.c),Math.abs(p-i.c-i.w));if(q<d){d=q;y=i.r+i.h}}return y}
const FAM=3;
function lean(S,p){if(!S.act.length)return;const a=Math.min(...S.act.map(i=>i.c)),b=Math.max(...S.act.map(i=>i.c+i.w));S.to=clamp(p,a+.35,b-.35)}

function step(S){const R=S.river,ride=S.mode==='ride';if(S.phase==='done')return;const dt=DT*(S.slow>0?.45:1);if(S.slow>0)S.slow-=DT;S.t+=dt;
 const it=S.act;if(!it.length){if(ride)wreck(S,'swim');return}
 /* the family walks */
 const sp=(5.2*S.G.quick*(S.tea>0?1.5:1));if(S.tea>0)S.tea-=dt;S.p+=clamp(S.to-S.p,-sp*dt,sp*dt);const py=standY(S,S.p);S.ph+=(py-S.ph)*Math.min(1,dt*14);
 /* what is near */
 while(S.lo<R.f.length&&R.f[S.lo].x<S.x-16&&R.f[S.lo].k!=='drop')S.lo++;const near=[];if(ride)for(let i=S.lo;i<R.f.length;i++){const f=R.f[i];if(f.x>S.x+20)break;if(!f.gone)near.push(f)}
 /* weight and its middle */
 let M=FAM,mx=S.p*FAM,my=(S.ph+.5)*FAM;for(const i of it){i.m=i.kg+i.wet+i.ice;M+=i.m;mx+=(i.c+i.w/2)*i.m;my+=(i.r+i.h/2)*i.m}mx/=M;my/=M;
 let I=FAM*((S.p-mx)**2+(S.ph+.5-my)**2+.3);for(const i of it)I+=i.m*((i.c+i.w/2-mx)**2+(i.r+i.h/2-my)**2+(i.w*i.w+i.h*i.h)/12);I=Math.max(I,3);
 const ca=Math.cos(S.a),sa=Math.sin(S.a),cx=S.x+(mx-MID)*ca-my*sa,cy=S.y+(mx-MID)*sa+my*ca;
 let wind=0,slowq=1,twist=0;const vc=R.L.v;
 for(const f of near){if(f.k==='gust'&&cx>f.x&&cx<f.x+f.w)wind+=f.q*Math.min(1,(cx-f.x)/1.5)*((S.G.vane&&f.q<0)?-.6:1);if(f.k==='reeds'&&cx>f.x-1&&cx<f.x+f.w&&!S.G.reed)slowq=Math.min(slowq,1-f.q);if(f.k==='whirl'){const d=(cx-f.x)/f.w;if(d>-1.2&&d<1.2){twist+=f.q*Math.sin(S.t*2.3)*(1-Math.abs(d)/1.3);slowq=Math.min(slowq,.72)}}}
 if(S.blow>0){S.blow-=dt;wind+=.55}if(S.G.snore)wind+=.1;S.wind=wind;
 const w0=Math.min(...it.map(i=>i.c)),w1=Math.max(...it.map(i=>i.c+i.w)),half=Math.max(.8,(w1-w0)/2),lf=clamp((S.p-(w0+w1)/2)/half,-1,1);
 const goal=ride?vc*slowq*(1+.2*lf+S.G.paddle)+Math.max(0,S.wave||0):0;S.wave=0;
 let F=0,Fx=0,To=0;const sub=(X,Y)=>clamp(S.wy-Y+.5,0,1);let under=0,cells=0;
 const force=(i,X,Y,fx,fy)=>{i.Fx+=fx;i.Fy+=fy;Fx+=fx;F+=fy;To+=(X-cx)*fy-(Y-cy)*fx};
 for(const i of it){i.Fx=0;i.Fy=0;const n=i.w*i.h,fl=i.fl/n*S.G.lift,sail=(i.open&&i.id!=='brolly'?2.6:i.open?3.4:i.p.sail||1)*(i.open||i.p.sail?S.G.sailup:1);let wetN=0;
  force(i,S.x+(i.c+i.w/2-MID)*ca-(i.r+i.h/2)*sa,S.y+(i.c+i.w/2-MID)*sa+(i.r+i.h/2)*ca,0,-i.m*G);
  for(let a=0;a<i.w;a++)for(let b=0;b<i.h;b++){const lx=i.c+a+.5-MID,ly=i.r+b+.5,X=S.x+lx*ca-ly*sa,Y=S.y+lx*sa+ly*ca,wy=water(S,X),s=clamp(wy-Y+.5,0,1);cells++;under+=s;wetN+=s;
   const vx=S.v-S.w*(Y-S.y),vy=S.vy+S.w*(X-S.x);
   if(s>0)force(i,X,Y,(goal-vx)*s*1.15,fl*G*s-vy*s*(1.5+fl*.45));
   if(s<1&&wind)force(i,X,Y,wind*(1-s)*sail*1.7,i.open&&i.id==='brolly'?Math.abs(wind)*2.6:0);
   if(i.open&&i.id==='brolly'&&vy<-.4)force(i,X,Y,0,-vy*5);
   /* rocks below, beams above, things afloat */
   for(const f of near){const d=X-f.x;if(d>5||d<-5)continue;
    if(f.k==='rock'){const e=d/f.w,tp=level(S,f.x)-f.d-e*e*1.25,pen=tp-(Y-.5);if(pen>0&&pen<1.6&&e>-1.7&&e<1.7)touch(S,i,X,Y-.5,-2.5*e/f.w,1,pen,f,force)}
    else if(f.k==='beam'||f.k==='gate'){const e=d/f.w,h=level(S,f.x)+(f.k==='gate'?gateY(S,f):f.y)+e*e*.9,pen=Y+.5-h;if(pen>0&&pen<1.7&&e>-1.6&&e<1.6)touch(S,i,X,Y+.5,1.8*e/f.w,-1,pen,f,force)}
    else if((f.k==='log'||f.k==='floe')&&!f.slip){const hw=f.k==='log'?f.R:f.w,hh=f.k==='log'?f.R:.42,fy=f.Y===undefined?wy:f.Y,ox=.5+hw-Math.abs(d),oy=.5+hh-Math.abs(Y-fy);if(ox>0&&oy>0){const side=ox<oy*1.1,P=Math.min(ox,oy,.5);const sf=i.soft*S.G.softall;let k=STIFF*(f.k==='floe'?.27:.4)*P*(f.k==='floe'&&S.G.ice?.45:1)*(sf<1?.75:1);
      if(side){const sg=d<0?-1:1;force(i,X,Y,sg*k,0);f.vx-=sg*k/f.m*dt}else{const sg=Y>fy?1:-1;force(i,X,Y,-Math.sign(d||1)*0,sg*k*.8);f.vyy=(f.vyy||0)-sg*k*.8/f.m*dt}hitEv(S,i,f,k*sf);f.rub=1;if(f.k==='floe'){f.hp-=dt*(i.warm?1.6:.12)*(f.big?.8:1);if(f.hp<=0&&!f.gone){f.gone=1;S.ev.push({k:'melt',x:f.x,y:fy})}}}}}}
  if(i.p.soak)i.wet=Math.min(i.p.soak,i.wet+wetN/n*dt*.035*(ride?1:0));
  if(R.land===5&&ride){if(i.warm)i.ice=Math.max(0,i.ice-dt*.5);else if(S.x>10)i.ice=Math.min(.24*n,i.ice+dt*.012*n*(1+wetN/n))}
  if(i.hop>0){i.hop-=dt;force(i,S.x+(i.c+i.w/2-MID)*ca,S.y,3,i.m*G+66)}
  if(i.bite){force(i,S.x+(i.c+i.w/2-MID)*ca-i.r*sa,S.y+(i.c+i.w/2-MID)*sa+i.r*ca,-3,-i.bite*G)}
  if(i.cd>0)i.cd-=dt;if(i.act>0)i.act-=dt;if(i.hit>0)i.hit-=dt}
 S.under=under/Math.max(1,cells);
 /* the family's weight goes in where they stand */
 {const X=S.x+(S.p-MID)*ca-(S.ph+.5)*sa,Y=S.y+(S.p-MID)*sa+(S.ph+.5)*ca;let b=it[0],d=1e9;for(const i of it){const q=(i.folk?3:0)+Math.max(0,i.c-S.p,S.p-i.c-i.w)*4+Math.abs(i.r+i.h-py);if(q<d){d=q;b=i}}force(b,X,Y,0,-FAM*G);S.under_f=b;b.fam=1;
  const wy=water(S,X);S.dunk=wy-(Y-.45);if(ride&&S.dunk>.55){S.wet+=dt*(S.dunk>1?1:.5);}else S.wet=Math.max(0,S.wet-dt*(S.G.dry?1.4:.5))}
 /* a raft is stiffer in the water than its squares alone: the river holds on to its sides */
 To-=Math.sin(S.a)*M*G*KEEL*(1+(S.calm||0)*1.1)*Math.min(1,S.under*2.2);
 To+=twist*M*1.1;To-=S.w*I*(ride?.55+S.G.steady*.8:1.6);
 if(ride&&S.x>(S.mx||0)+1){S.mx=S.x;S.mt=S.t}
 if(ride&&S.t>3&&(S.v<.35||S.t-(S.mt||0)>5)){S.stuck+=dt;if(S.stuck>1.6)for(const i of it){const f=(S.stuck-1.6)*2.2*Math.min(1,M/8)/it.length*5;i.Fx+=f;Fx+=f}}else S.stuck=Math.max(0,S.stuck-dt*2);
 const ax=Fx/M,ay=F/M,al=To/I;
 /* what each knot carries: the raft moves as one, so whatever a thing gets that it doesn't need goes through its knots to the others */
 S.tick=(S.tick||0)+1;if(S.tick%2===0&&it.length>1)loads(S,ax,ay,al,cx,cy,dt*2);
 const dxo=S.x-cx,dyo=S.y-cy;S.v+=(ax-al*dyo)*dt;S.vy+=(ay+al*dxo)*dt;S.w+=al*dt;S.v=clamp(S.v,-3,9);S.vy=clamp(S.vy,-9,9);S.w=clamp(S.w,-4,4);
 S.a+=S.w*dt;S.y+=S.vy*dt;if(ride)S.x+=S.v*dt;else{S.v=0}
 for(const i of it)i.fam=0;
 if(!ride){S.tip=Math.abs(S.a);S.a=clamp(S.a,-1,1);/* the home rope holds it: something always stays in sight, to be taken off again */let top=-99;for(const i of it)top=Math.max(top,(i.c+i.w/2-MID)*sa+(i.r+i.h/2)*ca);const fl=Math.max(-4,-.9-top);if(S.y<fl){S.y=fl;S.vy=Math.max(0,S.vy)}return}
 world(S,near,dt,cx,cy);
 if(S.phase==='done')return;
 if(Math.abs(S.a)>1.12)return wreck(S,'over');if(S.wet>2.6+(S.calm||0)*2)return wreck(S,'sunk');if(S.y<level(S,S.x)-7)return wreck(S,'sunk');if(S.stuck>9)return wreck(S,'stuck');
 if(S.x>=S.len)arrive(S)}
/* a rock or a beam pushes along its own slope. dir 1: from below, -1: from above */
function touch(S,i,X,Y,sl,dir,pen,f,force){const n=1/Math.hypot(sl,1),soft=i.soft*S.G.softall,slick=i.slick||(S.G.ice&&S.river.land===5),k=STIFF*Math.min(pen,.45)*(soft<1?.6+.4*soft:1),vy=S.vy+S.w*(X-S.x),nx=-sl*n*dir*dir,fy=dir*n*k-(vy*dir<0?vy*7:vy*1.5);
 const fx=(dir>0?-sl:sl)*n*k*(slick?.35:1)*-1*-1;force(i,X,Y,clamp(fx,-90,60)-S.v*(slick?.6:3),fy);hitEv(S,i,f,k*soft);if(!f.hit){f.hit=1;S.bumped[f.k]=(S.bumped[f.k]||0)+1}}
function hitEv(S,i,f,k){if(i.hit<=0&&k>14){S.ev.push({k:'bump',i,f:f.k,q:Math.min(1,k/110)});i.hit=.5}else if(k>14)i.hit=Math.max(i.hit,.25)}
const _A=[],_b=[],_c=[];
function loads(S,ax,ay,al,cx,cy,dt){const it=S.items,n=it.length,ca=Math.cos(S.a),sa=Math.sin(S.a);
 for(let i=0;i<n;i++){const o=it[i],A=_A[i]||(_A[i]=[]);for(let j=0;j<n;j++)A[j]=0;A[i]=.001;if(!o.on){_b[i]=_c[i]=0;A[i]=1;continue}
  const lx=o.c+o.w/2-MID,ly=o.r+o.h/2,X=S.x+lx*ca-ly*sa-cx,Y=S.y+lx*sa+ly*ca-cy,m=o.m+(o.fam?FAM:0);_b[i]=o.Fy-m*(ay+al*X);_c[i]=o.Fx-m*(ax-al*Y)}
 for(const k of S.knots){if(k.off)continue;const s=k.n*(1+.6*k.dbl);_A[k.a][k.a]+=s;_A[k.b][k.b]+=s;_A[k.a][k.b]-=s;_A[k.b][k.a]-=s}
 for(let i=0;i<n;i++){const p=_A[i][i]||1e-6;for(let j=i+1;j<n;j++){const q=_A[j][i]/p;if(!q)continue;for(let c=i;c<n;c++)_A[j][c]-=q*_A[i][c];_b[j]-=q*_b[i];_c[j]-=q*_c[i]}}
 for(let i=n-1;i>=0;i--){let u=_b[i],v=_c[i];for(let c=i+1;c<n;c++){u-=_A[i][c]*_b[c];v-=_A[i][c]*_c[c]}_b[i]=u/_A[i][i];_c[i]=v/_A[i][i]}
 let mx=0,br=null;for(const k of S.knots){if(k.off)continue;const s=k.n*(1+.6*k.dbl),l=s*Math.hypot(_b[k.a]-_b[k.b],_c[k.a]-_c[k.b]),fk=it[k.a].folk||it[k.b].folk,st=KNOT*(.55+.45*k.n)*(1+k.dbl)*(k.bond||1)*S.G.all*(S.kind||1)*(fk?1.5:1),q=l/st;k.load+=(q-k.load)*.35;k.q=q;
  if(S.mode==='ride'){if(q>1)k.wear+=Math.min(2.2,(q-1)*1.5+.15)*dt;else if(S.G.mend)k.wear=Math.max(0,k.wear-dt*.03*S.G.mend);if(k.wear>=1&&(!br||k.wear>br.wear))br=k}mx=Math.max(mx,k.load)}
 S.load=mx;if(br)snap(S,br)}
function snap(S,k){k.off=1;const a=S.items[k.a].id,b=S.items[k.b].id;if(!S.broke&&!S.items[k.a].folk&&!S.items[k.b].folk&&a!=='seal'&&b!=='seal')S.broke=kkey(a,b);const [x,y]=place(S,k.x,k.y);S.ev.push({k:'snap',x,y});split(S)}
/* after a knot has gone: whatever no longer hangs together with the family's part drifts */
function split(S){const it=S.items,ks=S.knots.filter(k=>!k.off&&it[k.a].on&&it[k.b].on);S.knots=ks;const p=parts(it.length,ks).filter(q=>it[q[0]].on);if(p.length<2){effects(S);return}
 let keep=p.find(q=>q.some(i=>it[i]===S.under_f));const big=p.slice().sort((a,b)=>b.reduce((s,i)=>s+it[i].fl,0)-a.reduce((s,i)=>s+it[i].fl,0))[0];if(!keep||keep.reduce((s,i)=>s+it[i].fl-it[i].kg,0)<FAM*1.05)keep=big;
 for(const q of p)if(q!==keep)for(const i of q)loose(S,it[i]);S.knots=ks.filter(k=>it[k.a].on&&it[k.b].on);effects(S);if(S.act.length){lean(S,S.to);if(keep!==p.find(q=>q.some(i=>it[i]===S.under_f)))S.ev.push({k:'jump'})}}
function loose(S,o,why){if(!o.on)return;o.on=0;o.bite=0;const [x,y]=place(S,o.c+o.w/2,o.r+o.h/2);if(o.id!=='seal'){S.lost++;S.drift.push({o,x,y,vx:S.v*.8,vy:S.vy+(y>S.y+1?1.2:0),a:S.a,w:S.w*.5+(S.r?S.r()-.5:0),t:0,sinks:o.kg>o.fl*.97});}S.ev.push({k:'loose',id:o.id,x,y,why})}
/* on purpose */
function untie(S,o){if(S.phase!=='go'||!o.on||S.act.length<2)return false;S.items.forEach((q,i)=>{if(q===o)S.knots=S.knots.filter(k=>k.a!==i&&k.b!==i)});if(S.under_f===o)S.under_f=null;loose(S,o,'let');split(S);return true}
/* fish one out again */
function fish(S,d){if(d.gone||!near2(S,d.x,d.y,S.G.reach+.6))return false;const o=d.o,l=S.act.map(i=>[i.id,i.c,i.r]);let q=fits(l,o.id,o.c,o.r)?[o.c,o.r]:null;if(!q){const a=places(l,o.id).sort((a,b)=>Math.abs(a[0]-o.c)+Math.abs(a[1]-o.r)-Math.abs(b[0]-o.c)-Math.abs(b[1]-o.r));q=a[0]}if(!q)return false;d.gone=1;S.drift=S.drift.filter(z=>z!==d);o.hit=.4;attach(S,o.id,q[0],q[1],o);S.lost=Math.max(0,S.lost-1);S.ev.push({k:'back',id:o.id,o});return true}
function near2(S,x,y,r){for(const i of S.act){const [X,Y]=place(S,i.c+i.w/2,i.r+i.h/2);if(Math.hypot(Math.max(0,Math.abs(x-X)-i.w/2),Math.max(0,Math.abs(y-Y)-i.h/2))<r)return true}return false}
function hook(S,f){if(f.got||f.gone||S.phase!=='go')return false;const y=level(S,f.x)+f.y+(f.k==='roof'?.8:0);if(!near2(S,f.x,y,S.G.reach))return false;f.got=1;
 if(f.k==='bundle'){f.gone=1;S.hooked++;S.ev.push({k:'hook',x:f.x,y})}else{const q=free(S,0,'guest');if(!q){f.got=0;return false}attach(S,'guest',q[0],q[1]).who=f.who;S.guests++;S.ev.push({k:'guest',x:f.x,y})}return true}
/* tap a thing */
function use(S,o){const t=ALL[o.id];if(!t.use||o.cd>0||!o.on||S.phase==='done')return false;const g=S.G;o.act=1;o.cd=t.cd*g.cool*(t.use==='blow'?g.blowcool:1);
 if(t.use==='blow')S.blow=2.8;if(t.use==='slow')S.slow=3.2*g.slowlong;if(t.use==='open'||t.use==='sail')o.open=o.open?0:1;if(t.use==='tea'){S.tea=6;S.wet=0}
 if(t.use==='hop')o.hop=.5;if(t.use==='mend')for(const k of S.knots)k.wear=Math.max(0,k.wear-.75);
 if(t.use==='shove'){S.v+=1.3*g.shoveup;S.vy+=.9;for(const f of S.river.f)if((f.k==='log'||f.k==='floe')&&!f.gone&&f.x>S.x-6&&f.x<S.x+8){f.vx+=4*g.shoveup;f.shoved=1}}
 if(t.use==='loud'){const far=g.louder?14:9;for(const f of S.river.f)if(f.k==='croc'&&!f.gone&&Math.abs(f.x-S.x)<far){const big=f.big&&!g.louder&&!f.half;if(big){f.half=1;f.pull*=.5;if(f.on>=0&&S.items[f.on])S.items[f.on].bite=f.pull;S.ev.push({k:'angry'})}else{free2(S,f);f.gone=1;f.flee=1;S.ev.push({k:'flee',x:f.x})}}}
 S.ev.push({k:'use',id:o.id,o,what:t.use});return true}
const free2=(S,f)=>{if(f.on>=0&&S.items[f.on])S.items[f.on].bite=0;f.on=-1};
function world(S,near,dt,cx,cy){const G2=S.G;
 for(const f of near){
  if(f.k==='wave'){f.x+=f.v*dt;if(G2.wave&&Math.abs(f.x-S.x)<4)S.wave=.8;if(!f.seen&&Math.abs(f.x-S.x)<2.2){f.seen=1;S.ev.push({k:'swell',q:f.h})}}
  else if(f.k==='drop'){if(!f.seen&&S.x>f.x){f.seen=1;S.ev.push({k:'drop',q:f.h})}}
  else if(f.k==='log'||f.k==='floe'){const wy=water(S,f.x);if(f.rub){f.rub=0;f.tired=(f.tired||0)+dt;if(f.tired>(f.k==='log'?1.1:f.big?3.4:2.2))f.slip=1}if(f.Y===undefined)f.Y=wy;f.vyy=(f.vyy||0)+((wy-f.Y)*26-(f.vyy||0)*3)*dt;f.vyy=clamp(f.vyy,-5,5);f.Y+=f.vyy*dt;f.vx+=(f.v-f.vx)*dt*(f.shoved?.4:.7);f.vx=clamp(f.vx,-3,7);f.x+=f.vx*dt;f.rot=(f.rot||0)+f.vx*dt}
  else if(f.k==='btn'){if(!f.got&&f.x<S.x+7&&f.x>S.x-7){const y=level(S,f.x)+f.y;if(near2(S,f.x,y,.42)||Math.hypot(f.x-place(S,S.p,S.ph+.6)[0],y-place(S,S.p,S.ph+.6)[1])<.8){f.got=f.gone=1;const n=f.g?10:1;S.raw=(S.raw||0)+n*G2.purse;const add=Math.floor(S.raw)-S.btn;S.btn+=add;S.ev.push({k:'btn',x:f.x,y,g:f.g,n:add})}}}
  else if(f.k==='croc'){if(f.st===0){if(f.x-cx<6.5){f.st=1;f.t=0;S.ev.push({k:'croc',x:f.x,big:f.big})}}
   else if(f.st===1){f.t+=dt;let b=null,d=1e9;for(const i of S.act){if(i.folk)continue;const [X,Y]=place(S,i.c+i.w/2,i.r);const q=Math.abs(X-f.x)+Math.max(0,Y-level(S,X))*2;if(q<d){d=q;b=i}}if(b){const [X,Y]=place(S,b.c+b.w/2,b.r),D=X-f.x;f.x+=clamp(D,-4.2*dt,4.2*dt)+S.v*dt*(Math.abs(D)<2?1:.6);if(d<.75&&f.t>.8){f.st=2;f.t=0;f.on=S.items.indexOf(b);b.bite=f.pull;S.bitten++;S.ev.push({k:'bite',id:b.id,o:b})}}if(f.t>11)f.gone=1}
   else if(f.st===2){f.t+=dt;const b=S.items[f.on];if(!b||!b.on){f.gone=1;f.ate=1}else{const [X]=place(S,b.c+b.w/2,b.r);f.x=X;if(f.t>(f.big?9:4.5)){free2(S,f);f.gone=1;f.flee=1;S.ev.push({k:'flee',x:X})}}}}
  if(!f.gone&&f.x<S.x-15&&f.k!=='drop')f.gone=1}
 for(const d of S.drift){d.t+=dt;const wy=water(S,d.x),s=clamp(wy-d.y+.5,0,1);d.vy+=(-G+G*s*(d.sinks?.9:1.7)-d.vy*s*2.2)*dt;d.vx+=((d.t<7?S.v*.93:S.river.L.v*.6)-d.vx)*dt*1.2;d.x+=d.vx*dt;d.y+=d.vy*dt;d.w*=1-dt*s;d.a+=d.w*dt;if(d.x<S.x-12||(d.sinks&&d.y<wy-4))d.gone=1}
 if(S.drift.some(d=>d.gone))S.drift=S.drift.filter(d=>!d.gone);
 if(G2.lay){S.lay+=dt;if(S.lay>6){S.lay=0;S.raw=(S.raw||0)+2;S.btn=Math.floor(S.raw);S.ev.push({k:'lay'})}}}
function wreck(S,why){S.phase='done';S.end='wreck';S.why=why;S.far=clamp(S.x/S.len,0,1);S.ev.push({k:'wreck',why});settle(S)}
function arrive(S){S.phase='done';S.end='home';S.far=1;S.ev.push({k:'home'});settle(S)}
/* what one bundle holds. After two without a thing, the next has one for certain. */
function prize(B,r){const near=k=>ALL[k].s<=Math.min(7,B.land),t=FIND.filter(k=>near(k)&&!B.have.includes(k)),f=MEET.filter(k=>near(k)&&!B.have.includes(k));let q=r();
 if(t.length&&(B.dry>=2||q<LUCK.thing||!f.length&&q<LUCK.thing+LUCK.folk)){t.sort((a,b)=>ALL[a].s-ALL[b].s);const k=t[Math.min(t.length-1,r()*Math.min(5,t.length)|0)];B.have.push(k);B.fresh.push(k);B.dry=0;return{k:'thing',id:k}}
 if(f.length&&q<LUCK.thing+LUCK.folk){const k=f[r()*f.length|0];B.have.push(k);B.fresh.push(k);B.dry++;return{k:'folk',id:k}}
 if(q>1-LUCK.rope&&B.gifts<2){B.rope++;B.gifts++;B.dry++;return{k:'rope'}}
 const n=12+(r()*4|0)*6+B.land*3;B.btn+=n;B.dry++;return{k:'btn',n}}
/* the ride goes into the book, once, at the moment it ends */
function settle(S){const B=S.B,r=rng(S.seed+99);B.rides++;B.weak=S.end==='wreck'&&S.broke||'';S.prizes=[];S.newPairs=[];S.newDares=[];const gain=S.btn+S.guests*12*(S.G.sweet?2:1);S.gain=gain;B.btn+=gain;for(const p of S.pairs)if(!B.pairs.includes(p)){B.pairs.push(p);S.newPairs.push(p)}
 if(B.house){S.caught=S.hooked*15;B.btn+=S.caught;S.miles=Math.round(S.far*100);if(S.end==='home'){B.houses++;S.name=boatName(S.start,S.seed);B.album.push({n:S.name,r:S.start,l:8,s:Math.round(S.t)});if(B.album.length>24)B.album.shift();B.btn+=40}S.prizes=[];return}
 const l=S.land;if(S.end==='wreck'){B.wrecks++;B.tries[l]++;S.record=S.far>B.far[l]+.02;B.far[l]=Math.max(B.far[l],S.far)}
 else{S.first=B.far[l]<1;B.far[l]=1;S.name=boatName(S.start,S.seed);B.album.push({n:S.name,r:S.start,l,s:Math.round(S.t)});if(B.album.length>24)B.album.shift();
  const d=B.dares[l]||(B.dares[l]=[]);DARE[l].forEach((q,i)=>{if(!d.includes(i)&&q.t(S)){d.push(i);S.newDares.push(i);B.btn+=15}})}
 const n=Math.max(1,S.hooked);for(let i=0;i<n;i++)S.prizes.push(prize(B,r));
 if(S.end==='home'&&S.first){B.rope++;S.newRope=1;if(l===7){B.won=1;S.sea=1}else B.land=Math.max(B.land,l+1)}}
function newHouse(B,i){if(!B.house)B.own={r:B.raft.slice(),d:B.dbl.slice()};const r=rng(B.seed*31+B.houses*7+i*3+B.rides);let h;if(i<HOUSE.length)h=HOUSE[i];else{const k=Object.keys(THING).concat(MEET),a=[];while(a.length<10){const q=k[r()*k.length|0];if(!a.includes(q))a.push(q)}if(!a.some(q=>ALL[q].fl>4&&!ALL[q].folk))a.push('tub');h={n:'House number '+(B.houses+1),has:a}}
 B.house={i,seed:1+(r()*1e9|0),n:h.n,has:h.has.slice(),land:r()*8|0};B.raft=[];B.dbl=[];return B.house}
/* a steady hand: where should the family stand? skill 0..1 */
function pilot(S,skill,mem){const l=S.act;if(!l.length)return MID;const a=Math.min(...l.map(i=>i.c)),b=Math.max(...l.map(i=>i.c+i.w)),m=(a+b)/2,h=(b-a)/2;let want=0;
 for(const f of S.river.f){if(f.gone||f.x<S.x-h-1||f.x>S.x+h+3.5)continue;const d=f.x-S.x;if(f.k==='rock'||f.k==='log'||f.k==='floe')want+=d>h*.2?.2:-.16;if(f.k==='wave'&&d>0)want-=.02}
const e=(S.a-want*skill)*2.6+S.w*1.1;return m+clamp(e,-1,1)*h}
/* END SIM */
/* ---------- painting: every picture is made of the same few brush strokes ---------- */
const P={ink:'#08201f',deep:'#0b2c2f',night:'#103c3d',teal:'#1b5552',cream:'#f7ead0',red:'#d9442f',rose:'#f0918a',gold:'#eeb33c',leaf:'#6aa85a',mint:'#b2d3a6',sky:'#79bcc2',plum:'#8d3550',brown:'#8a5434',wood:'#b97a43',dark:'#5b3222',white:'#fffaf0',skin:'#f3c9a2',grey:'#8fa09a'};
const TAU=Math.PI*2;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
/* one stroke of a round brush: a fat head that runs out into a tail */
function dab(g,x,y,a,l,w,c,bend=0){if(w<=0)return;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();const b=bend*l;g.moveTo(0,-w/2);g.bezierCurveTo(l*.45,-w*.62+b*.3,l*.8,b*.6-w*.2,l,b);g.bezierCurveTo(l*.7,b*.5+w*.34,l*.4,w*.62+b*.25,0,w/2);g.arc(0,0,w/2,Math.PI/2,-Math.PI/2);g.fill();g.restore()}
function dot(g,x,y,r,c){if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function flower(g,x,y,r,c,c2,n=6,turn=0){for(let i=0;i<n;i++){const a=i/n*TAU+turn;dab(g,x+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92,a+Math.PI,r*.8,r*(4.2/n)*.78,c);}for(let i=0;i<n;i++){const a=i/n*TAU+turn;dab(g,x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.86,a+Math.PI,r*.5,r*.2,c2)}dot(g,x,y,r*.27,P.gold);dot(g,x,y,r*.12,P.dark)}
function tulip(g,x,y,a,r,c,c2){dab(g,x,y,a-.5,r,r*.5,c,.12);dab(g,x,y,a+.5,r,r*.5,c,-.12);dab(g,x,y,a,r*1.05,r*.42,c2)}
function sprig(g,x,y,a,l,c,n=3,s=1){g.strokeStyle=c;g.lineWidth=l*.045;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();for(let i=1;i<=n;i++){const t=i/(n+.4),X=x+Math.cos(a)*l*t,Y=y+Math.sin(a)*l*t;dab(g,X,Y,a-.8*s,l*.3,l*.11,c,.15);dab(g,X,Y,a+.8*s,l*.3,l*.11,c,-.15)}}
function row(g,x0,y0,x1,y1,n,r,c){for(let i=0;i<n;i++){const t=n<2?.5:i/(n-1);dot(g,mix(x0,x1,t),mix(y0,y1,t),r,c)}}
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function slab(g,x,y,w,h,r,c,hi){g.fillStyle=c;rr(g,x,y,w,h,r);g.fill();if(hi){g.strokeStyle=hi;g.lineWidth=.045;const m=.085;rr(g,x+m,y+m,w-2*m,h-2*m,Math.max(.02,r-m));g.stroke()}}
function line(g,c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function curve(g,c,w,x,y,a,b,x1,y1){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(a,b,x1,y1);g.stroke()}
function blob(g,c,p){g.fillStyle=c;g.beginPath();const n=p.length/2;for(let i=0;i<n;i++){const x=p[i*2],y=p[i*2+1],X=p[(i*2+2)%p.length],Y=p[(i*2+3)%p.length];if(!i)g.moveTo((x+X)/2,(y+Y)/2);else g.quadraticCurveTo(x,y,(x+X)/2,(y+Y)/2)}g.quadraticCurveTo(p[0],p[1],(p[0]+p[2])/2,(p[1]+p[3])/2);g.fill()}
function face(g,x,y,r,o={}){dot(g,x,y,r,o.skin||P.skin);const e=o.look||0;dot(g,x-r*.36+e*r*.2,y-r*.05,r*.11,P.ink);dot(g,x+r*.36+e*r*.2,y-r*.05,r*.11,P.ink);dot(g,x-r*.56,y+r*.3,r*.2,'#e8836f');dot(g,x+r*.56,y+r*.3,r*.2,'#e8836f');if(o.mouth==='o')dot(g,x,y+r*.45,r*.18,P.dark);else if(o.mouth==='sad')curve(g,P.dark,r*.11,x-r*.24,y+r*.58,x,y+r*.36,x+r*.24,y+r*.58);else curve(g,P.dark,r*.11,x-r*.25,y+r*.4,x,y+r*.65,x+r*.25,y+r*.4)}
/* a painted doll, standing on (x,y). o: coat, trim, hat, kind of hat, beard, arms 0 down .. 1 up, run */
function doll(g,x,y,s,o){g.save();g.translate(x,y);g.scale(s,s);const r=o.run||0;line(g,P.dark,.1,-.1,-.2,-.12+r*.16,-.02);line(g,P.dark,.1,.1,-.2,.12-r*.16,-.02);
 blob(g,o.coat,[-.16,-.72,.16,-.72,.27,-.5,.36,-.12,0,-.08,-.36,-.12,-.27,-.5]);for(let i=0;i<5;i++)dab(g,-.26+i*.13,-.13,-1.57+(i-2)*.08,.13,.06,o.trim);
 if(o.apron){blob(g,P.cream,[-.1,-.6,.1,-.6,.18,-.18,-.18,-.18]);dot(g,0,-.33,.045,P.red);dot(g,-.07,-.27,.025,P.leaf);dot(g,.07,-.27,.025,P.leaf)}else row(g,0,-.6,0,-.28,3,.024,P.gold);
 const a=o.arms||0;for(const q of[-1,1]){const an=q>0?mix(.9,-1.05,a):mix(2.24,4.19,a);dab(g,q*.2,-.62,an,.36,.13,o.coat);dot(g,q*.2+Math.cos(an)*.35,-.62+Math.sin(an)*.35,.05,P.skin)}
 if(o.hair&&o.kind!=='scarf')dot(g,0,-.95,.225,o.hair);face(g,0,-.92,.2,o);
 if(o.beard){dab(g,-.01,-.83,2.7,.2,.09,o.beard,.2);dab(g,.01,-.83,.44,.2,.09,o.beard,-.2)}
 if(o.kind==='scarf'){g.strokeStyle=o.hat;g.lineWidth=.11;g.beginPath();g.arc(0,-.93,.22,2.75,6.67);g.stroke();for(const q of[-.7,0,.7])dot(g,Math.sin(q)*.22,-.93-Math.cos(q)*.22,.03,P.cream);dab(g,.05,-.7,.7,.16,.08,o.hat)}
 else if(o.kind==='top'){slab(g,-.15,-1.36,.3,.26,.03,o.hat);line(g,o.hat,.07,-.25,-1.09,.25,-1.09);line(g,P.gold,.04,-.13,-1.15,.13,-1.15)}
 else if(o.kind==='cap'){blob(g,o.hat,[-.24,-1.04,0,-1.32,.24,-1.04,.33,-1.02,0,-1]);dot(g,0,-1.18,.04,P.gold)}
 else if(o.kind==='bow'){dab(g,0,-1.14,-.3,.18,.12,o.hat);dab(g,0,-1.14,3.44,.18,.12,o.hat);dot(g,0,-1.14,.04,P.cream)}
 else if(o.kind==='feather'){blob(g,o.hat,[-.28,-1.05,-.05,-1.3,.2,-1.1,.28,-1.05,0,-1.02]);dab(g,.1,-1.12,-1.2,.3,.07,P.red,.2)}
 else if(o.kind==='chef'){dot(g,-.11,-1.2,.12,P.white);dot(g,.11,-1.2,.12,P.white);dot(g,0,-1.27,.13,P.white);slab(g,-.17,-1.17,.34,.12,.03,P.white)}
 g.restore()}
const WHO=[{coat:P.red,trim:P.cream,hat:P.gold,kind:'scarf',apron:1},{coat:P.sky,trim:P.cream,hat:P.dark,kind:'top',beard:P.grey},{coat:P.gold,trim:P.red,hat:P.red,kind:'cap',hair:P.dark},{skin:'#9c6240',coat:P.leaf,trim:P.cream,hat:P.rose,kind:'bow',hair:P.ink},{coat:P.plum,trim:P.rose,hat:P.leaf,kind:'feather',beard:P.dark},{coat:P.rose,trim:P.plum,hat:P.sky,kind:'scarf',apron:1},{skin:'#c98d5e',coat:P.cream,trim:P.red,hat:P.plum,kind:'cap',beard:P.ink},{coat:'#3f7f86',trim:P.gold,hat:P.red,kind:'bow',hair:'#e0a13a'},{coat:P.wood,trim:P.cream,hat:P.leaf,kind:'scarf'}];
const legs=(g,c,w,h,y=.45)=>{for(const x of[.14,w-.14])line(g,c,.12,x,y,x,h-.06)};
/* everything is painted in its own box: w by h squares, (0,0) top left */
const DRAW={
 door(g){slab(g,.03,.12,2.94,.76,.08,P.red,P.gold);slab(g,.3,.27,1.05,.46,.06,'#b93324',P.rose);slab(g,1.6,.27,1.05,.46,.06,'#b93324',P.rose);flower(g,.82,.5,.17,P.cream,P.rose,6);flower(g,2.12,.5,.17,P.cream,P.rose,6);sprig(g,.98,.5,0,.34,P.mint,2);sprig(g,1.96,.5,Math.PI,.34,P.mint,2);dot(g,2.8,.5,.075,P.gold)},
 tub(g){for(const x of[.36,1.64]){dab(g,x,.8,1.2,.2,.14,P.gold);dab(g,x,.8,1.9,.2,.14,P.gold)}blob(g,P.white,[.02,.1,1.98,.1,1.96,.3,1.8,.86,1.4,.94,.6,.94,.2,.86,.04,.3]);line(g,P.sky,.09,.1,.15,1.9,.15);flower(g,1,.55,.2,P.red,P.rose,7);for(const q of[-1,1]){sprig(g,1+q*.22,.56,q>0?0:Math.PI,.42,P.leaf,2);tulip(g,1+q*.66,.55,q>0?0:Math.PI,.16,P.gold,P.red)}line(g,P.gold,.07,1.86,.14,1.86,-.08,1.72,-.08)},
 bed(g,o){slab(g,0,-.12,.15,1.06,.07,P.wood);slab(g,1.86,.18,.14,.76,.06,P.wood);dot(g,.075,-.12,.09,P.gold);dot(g,1.93,.17,.08,P.gold);slab(g,.1,.58,1.8,.26,.06,P.brown);slab(g,.14,.24,.6,.38,.16,P.white);
  blob(g,P.plum,[.55,.34,1.2,.22,1.88,.42,1.9,.76,1.2,.78,.55,.76]);for(let i=0;i<4;i++)flower(g,.78+i*.31,.56,.11,i%2?P.gold:P.rose,P.cream,5,i);const b=o&&o.act>0;face(g,.46,.22,.2,{mouth:b?'o':0,look:.6});g.strokeStyle=P.cream;g.lineWidth=.1;g.beginPath();g.arc(.46,.2,.21,2.7,6.3);g.stroke();row(g,.28,.06,.64,.06,4,.05,P.white);dot(g,.4,.18,.06,'rgba(121,188,194,.55)');dot(g,.6,.18,.06,'rgba(121,188,194,.55)')},
 chair(g){line(g,P.gold,.1,.18,.94,.18,.06);line(g,P.gold,.1,.82,.94,.82,.56);slab(g,.1,.5,.8,.14,.05,P.gold);slab(g,.12,.06,.16,.4,.05,P.red);line(g,P.gold,.06,.2,.78,.8,.78);dot(g,.2,.18,.05,P.cream);dot(g,.2,.33,.05,P.cream);row(g,.25,.57,.75,.57,4,.03,P.red)},
 barrel(g){blob(g,P.wood,[.14,.06,.86,.06,1.02,.5,.86,.94,.14,.94,-.02,.5]);line(g,P.dark,.07,.12,.24,.88,.24);line(g,P.dark,.07,.12,.77,.88,.77);dab(g,.32,.5,-.5,.28,.12,P.leaf,.2);dab(g,.62,.6,-2.4,.24,.12,P.leaf,.2);dot(g,.5,.42,.05,P.cream);line(g,'#d79a5c',.05,.24,.34,.22,.66)},
 table(g){legs(g,P.sky,2,1,.3);slab(g,.0,.12,2,.22,.06,P.sky);slab(g,.24,.1,1.52,.32,.03,P.cream);for(let i=0;i<7;i++)dab(g,.34+i*.22,.42,1.57,.12,.09,P.red);flower(g,1,.24,.1,P.red,P.rose,5);line(g,'#5b9aa1',.06,.2,.72,1.8,.72)},
 mattress(g,o){const w=o&&o.wet>.6;slab(g,.02,.2,1.96,.66,.24,w?'#9db9b4':P.cream);for(let i=0;i<8;i++)line(g,w?'#5d8f95':P.sky,.055,.22+i*.225,.24,.22+i*.225,.82);row(g,.33,.53,1.68,.53,4,.05,P.red)},
 brolly(g,o){if(o&&o.open){line(g,P.wood,.07,.5,.95,.5,-.5);curve(g,P.wood,.07,.5,.92,.5,1.05,.64,.98);g.fillStyle=P.red;g.beginPath();g.moveTo(-.55,-.1);g.quadraticCurveTo(-.4,-.95,.5,-1);g.quadraticCurveTo(1.4,-.95,1.55,-.1);for(let i=0;i<5;i++){const x=1.55-i*.42;g.quadraticCurveTo(x-.21,-.32,x-.42,-.1)}g.fill();for(let i=0;i<5;i++)flower(g,-.2+i*.35,-.42-Math.sin(i/4*3.14)*.28,.1,P.cream,P.gold,5)}else{line(g,P.wood,.07,.2,.92,.75,.1);dab(g,.66,.18,2.28,.72,.22,P.red);dab(g,.62,.24,2.28,.5,.06,P.cream)}},
 suitcase(g){slab(g,.05,.24,.9,.68,.1,P.brown,P.gold);line(g,P.dark,.07,.36,.24,.36,.1,.64,.1,.64,.24);slab(g,.2,.24,.1,.68,.01,P.dark);slab(g,.7,.24,.1,.68,.01,P.dark);flower(g,.5,.58,.14,P.rose,P.cream,5)},
 piano(g,o){const b=o&&o.act>0;slab(g,.06,.1,1.88,1.78,.1,'#2c1d22',P.gold);slab(g,0,.02,2,.17,.06,P.plum);slab(g,.0,1.02,2,.2,.05,P.plum);slab(g,.12,.94,1.76,.12,.02,P.white);for(let i=0;i<11;i++)if(i%7!==2&&i%7!==6)line(g,P.ink,.06,.27+i*.146,.94,.27+i*.146,1);flower(g,1,.55,.23,P.red,P.rose,8);for(const q of[-1,1]){sprig(g,1+q*.25,.56,q>0?-.1:3.24,.5,P.mint,3);dot(g,1+q*.8,.4,.05,P.gold)}for(const q of[.36,1.64])dab(g,q,1.3,1.57,.46,.14,P.gold);if(b)for(let i=0;i<3;i++){dot(g,.4+i*.6,-.25-i%2*.2,.09,P.gold);line(g,P.gold,.05,.48+i*.6,-.25-i%2*.2,.48+i*.6,-.6-i%2*.2)}},
 broom(g){line(g,P.wood,.08,.12,.06,.66,.62);for(let i=0;i<6;i++)dab(g,.6+i*.02,.58+i*.0,.35+i*.17,.42,.12,i%2?P.gold:'#d3942c');line(g,P.red,.07,.55,.7,.76,.52)},
 clock(g,o){slab(g,.08,.1,.84,1.84,.12,P.brown,P.gold);blob(g,P.red,[.0,.2,.3,.02,.5,-.14,.7,.02,1,.2]);dot(g,.5,.54,.32,P.cream);for(let i=0;i<12;i++)dot(g,.5+Math.cos(i*.5236)*.26,.54+Math.sin(i*.5236)*.26,.02,P.dark);line(g,P.dark,.05,.5,.54,.5,.36);line(g,P.dark,.05,.5,.54,.62,.6);slab(g,.26,1,.48,.78,.08,P.deep);const s=o&&o.act>0?0:.1;line(g,P.gold,.04,.5,1.02,.5+s,1.5);dot(g,.5+s,1.54,.1,P.gold)},
 rug(g){blob(g,P.red,[.05,.36,.7,.3,1.3,.36,1.95,.3,1.95,.72,1.3,.78,.7,.72,.05,.78]);for(let i=0;i<5;i++){dab(g,.05,.38+i*.09,3.14,.13,.05,P.cream);dab(g,1.95,.34+i*.09,0,.13,.05,P.cream)}for(let i=0;i<3;i++)flower(g,.45+i*.55,.54,.15,i%2?P.cream:P.gold,P.plum,6);row(g,.2,.4,1.8,.4,9,.025,P.cream);row(g,.2,.69,1.8,.69,9,.025,P.cream)},
 wardrobe(g,o){slab(g,.04,.12,1.92,1.78,.08,'#2f6f6c',P.gold);blob(g,P.red,[-.02,.22,.5,.06,1,-.1,1.5,.06,2.02,.22]);if(o&&o.open){slab(g,.2,.3,1.6,1.46,.04,P.ink);g.fillStyle=P.cream;g.beginPath();g.moveTo(.3,.2);g.quadraticCurveTo(2.7,.1,2.55,1);g.quadraticCurveTo(2.5,1.6,.3,1.7);g.fill();for(let i=0;i<4;i++)line(g,P.red,.09,.4+i*.52,.3+i*.03,.4+i*.52,1.58-i*.08);slab(g,-.42,.26,.46,1.54,.05,'#2f6f6c',P.gold)}else{for(const x of[.2,1.06]){slab(g,x,.3,.74,1.44,.06,'#25605e',P.mint);tulip(g,x+.37,.86,-1.57,.26,P.red,P.rose);sprig(g,x+.37,1.5,-1.57,.6,P.mint,3)}dot(g,.9,1.02,.055,P.gold);dot(g,1.1,1.02,.055,P.gold)}},
 drum(g){slab(g,.06,.16,.88,.74,.12,P.red);for(let i=0;i<4;i++){line(g,P.gold,.05,.1+i*.22,.24,.2+i*.22,.82);line(g,P.gold,.05,.2+i*.22,.82,.31+i*.2,.24)}slab(g,.02,.1,.96,.17,.08,P.cream);slab(g,.02,.79,.96,.15,.07,P.cream)},
 cradle(g){curve(g,P.gold,.1,.02,.8,.5,1.14,.98,.8);blob(g,P.sky,[.02,.4,.98,.46,.88,.9,.12,.9]);g.fillStyle=P.red;g.beginPath();g.moveTo(.04,.6);g.arc(.36,.44,.34,3.3,5.6);g.quadraticCurveTo(.42,.4,.44,.6);g.fill();dot(g,.52,.4,.13,P.skin);dot(g,.5,.39,.02,P.ink);dot(g,.57,.39,.02,P.ink);dab(g,.66,.5,.06,.3,.16,P.cream);flower(g,.5,.7,.11,P.cream,P.red,6)},
 safe(g){slab(g,.04,.06,.92,.86,.08,'#3c4f55',P.grey);dot(g,.5,.48,.23,P.grey);dot(g,.5,.48,.16,'#26363b');for(let i=0;i<8;i++)dot(g,.5+Math.cos(i*.785)*.195,.48+Math.sin(i*.785)*.195,.018,P.cream);line(g,P.gold,.05,.5,.48,.6,.38);row(g,.15,.17,.85,.17,4,.03,P.gold);row(g,.15,.81,.85,.81,4,.03,P.gold)},
 sewing(g){slab(g,.02,.74,.96,.16,.04,P.wood);blob(g,'#22292c',[.12,.74,.12,.24,.3,.16,.86,.2,.9,.36,.42,.4,.36,.74]);line(g,P.gold,.05,.8,.36,.8,.68);dot(g,.12,.36,.13,P.gold);dot(g,.12,.36,.06,P.dark);flower(g,.5,.29,.07,P.red,P.rose,5);slab(g,.62,.06,.13,.14,.03,P.red);curve(g,P.red,.025,.68,.1,.95,.2,.8,.4)},
 stove(g,o){const b=o&&o.act>0;slab(g,.32,-.05,.2,.75,.03,'#2b3438');slab(g,.26,-.1,.32,.12,.04,P.gold);slab(g,.05,.62,.9,1.2,.12,'#313d42',P.gold);slab(g,.2,.98,.6,.5,.08,b?P.gold:'#e0622c');for(let i=0;i<4;i++)dab(g,.28+i*.15,1.44,-1.57,.3,.12,i%2?P.gold:P.red);for(let i=0;i<4;i++)line(g,'#313d42',.04,.3+i*.135,.98,.3+i*.135,1.48);slab(g,.0,.56,1,.12,.04,P.gold);line(g,'#313d42',.12,.2,1.8,.16,1.94);line(g,'#313d42',.12,.8,1.8,.84,1.94);flower(g,.5,.8,.09,P.cream,P.rose,5)},
 shelf(g){slab(g,.04,.05,.92,1.9,.05,P.wood,P.gold);const c=[P.red,P.sky,P.cream,P.leaf,P.plum,P.gold];for(let r=0;r<4;r++){slab(g,.14,.17+r*.44,.72,.36,.01,P.dark);for(let i=0;i<5;i++){const h=.22+((i*7+r*3)%4)*.035;slab(g,.17+i*.135,.53+r*.44-h,.11,h,.01,c[(i+r*2)%6])}}},
 kettle(g){blob(g,P.sky,[.14,.5,.3,.3,.7,.3,.86,.5,.86,.86,.14,.86]);dab(g,.84,.62,-.75,.34,.12,P.sky);curve(g,P.dark,.06,.22,.36,.5,-.14,.78,.36);dot(g,.5,.3,.06,P.red);flower(g,.5,.62,.15,P.cream,P.rose,6)},
 cage(g){line(g,P.gold,.05,.5,.02,.5,.14);g.strokeStyle=P.gold;g.lineWidth=.045;for(let i=0;i<5;i++){const x=.12+i*.19;g.beginPath();g.moveTo(x,.88);g.lineTo(x,.5);g.quadraticCurveTo(x,.2,.5,.12);g.stroke()}slab(g,.06,.84,.88,.1,.04,P.gold);bird(g,.5,.66,.24,'#ffd95e',P.red)},
 line(g){for(const x of[.06,2.94]){line(g,P.wood,.09,x,.98,x,.02)}curve(g,P.cream,.035,.06,.1,1.5,.3,2.94,.1);const c=[P.red,P.cream,P.gold,P.sky,P.rose,P.leaf];for(let i=0;i<6;i++){const x=.3+i*.44,y=.16+Math.sin((i+.5)/6*3.14)*.05;if(i%2){dab(g,x,y+.02,1.57,.44,.17,c[i]);dab(g,x,y+.42,.3,.2,.15,c[i])}else{slab(g,x-.15,y,.34,.5,.05,c[i]);row(g,x-.07,y+.35,x+.11,y+.35,3,.028,P.ink)}}},
 basin(g){blob(g,P.white,[.02,.24,.98,.24,.86,.78,.6,.92,.4,.92,.14,.78]);line(g,P.red,.08,.06,.27,.94,.27);flower(g,.5,.58,.16,P.sky,P.night,6)},
 dresser(g){slab(g,.03,.1,1.94,.8,.07,P.gold,P.red);for(let j=0;j<2;j++)for(let i=0;i<2;i++){slab(g,.14+i*.88,.2+j*.33,.83,.28,.05,P.cream);dot(g,.55+i*.88,.34+j*.33,.045,P.red);dab(g,.48+i*.88,.34+j*.33,3.14,.24,.08,P.leaf);dab(g,.62+i*.88,.34+j*.33,0,.24,.08,P.leaf)}},
 gramo(g,o){slab(g,.12,.64,.7,.28,.05,P.brown,P.gold);curve(g,P.gold,.07,.3,.62,.3,.4,.5,.42);g.fillStyle=P.red;g.beginPath();g.moveTo(.46,.46);g.quadraticCurveTo(.7,.3,.66,-.12);g.quadraticCurveTo(1.12,.06,1.08,.5);g.quadraticCurveTo(.8,.46,.5,.52);g.fill();for(let i=0;i<4;i++)dab(g,.72+i*.09,.02+i*.13,2.6-i*.14,.3,.05,P.gold);if(o&&o.act>0)row(g,1.05,-.2,1.5,-.4,3,.07,P.gold)},
 lamp(g){slab(g,.32,.8,.36,.12,.04,P.gold);blob(g,P.red,[.3,.82,.36,.56,.64,.56,.7,.82]);slab(g,.36,.52,.28,.07,.02,P.gold);blob(g,'#ffe9a0',[.36,.52,.28,.3,.42,.08,.58,.08,.72,.3,.64,.52]);dab(g,.5,.46,-1.57,.26,.13,P.gold)},
 ladder(g){line(g,P.wood,.1,.16,1.94,.24,.04);line(g,P.wood,.1,.84,1.94,.76,.04);for(let i=0;i<6;i++)line(g,P.gold,.08,.22,.25+i*.31,.79,.25+i*.31)},
 mirror(g){g.fillStyle=P.gold;g.beginPath();g.ellipse(.5,.48,.4,.47,0,0,TAU);g.fill();g.fillStyle='#bfe3e2';g.beginPath();g.ellipse(.5,.48,.29,.35,0,0,TAU);g.fill();dab(g,.38,.36,-.8,.3,.08,P.white);for(let i=0;i<8;i++)dot(g,.5+Math.cos(i*.785)*.345,.48+Math.sin(i*.785)*.41,.035,P.red)},
 horse(g){curve(g,P.gold,.09,.02,.82,.5,1.1,1,.8);line(g,P.white,.1,.3,.6,.2,.86);line(g,P.white,.1,.66,.6,.78,.86);blob(g,P.white,[.18,.44,.6,.42,.7,.1,.86,.02,1.02,.24,.86,.32,.8,.64,.24,.68]);for(let i=0;i<4;i++)dab(g,.72-i*.03,.12+i*.11,2.6,.2,.09,P.red);dab(g,.18,.46,2.2,.26,.12,P.red);dot(g,.87,.17,.03,P.ink);blob(g,P.red,[.36,.38,.6,.38,.62,.58,.36,.58]);dot(g,.48,.48,.04,P.gold)},
 board(g){slab(g,.02,.2,2.86,.2,.1,P.cream);dab(g,2.75,.3,0,.26,.2,P.cream);line(g,P.wood,.09,.7,.42,2,.94);line(g,P.wood,.09,2,.42,.7,.94);for(let i=0;i<6;i++)flower(g,.3+i*.44,.3,.08,i%2?P.red:P.sky,P.gold,5)},
 bellows(g){blob(g,P.wood,[.04,.3,.2,.1,.6,.14,.74,.5,.6,.86,.2,.9,.04,.7]);for(let i=0;i<3;i++)curve(g,P.dark,.04,.16+i*.14,.2,.24+i*.14,.5,.16+i*.14,.8);dab(g,.72,.5,0,.32,.13,P.gold);flower(g,.34,.5,.12,P.red,P.cream,5)},
 pumpkin(g){const c=['#d97a22','#ee9431','#f2a544','#ee9431','#d97a22'];for(const [i,x] of[[0,.42],[4,1.58],[1,.68],[3,1.32],[2,1]]){g.fillStyle=c[i];g.beginPath();g.ellipse(x,1.1,.42,.8,0,0,TAU);g.fill()}dab(g,1,.34,-1.3,.34,.16,P.leaf,.3);dab(g,1.02,.32,-.2,.5,.2,P.leaf,.2);for(const q of[-1,1])dab(g,1+q*.52,.8,1.57,.7,.05,'#fbd08a',q*-.1);slab(g,.72,1,.56,.36,.1,P.cream);line(g,P.red,.07,.94,1.08,1,1.04,1,1.3)},
 vane(g){line(g,P.dark,.07,.5,.98,.5,.4);line(g,P.gold,.05,.2,.68,.8,.68);dab(g,.8,.68,3.14,.16,.14,P.gold);bird(g,.5,.3,.34,P.gold,P.red);dab(g,.68,.1,-1.1,.12,.08,P.red)},
 hive(g){for(let i=0;i<5;i++){const w=[.4,.66,.82,.88,.84][i];slab(g,.5-w/2,.06+i*.17,w,.2,.1,i%2?'#d99a2e':P.gold)}dot(g,.5,.7,.1,P.dark);for(const [x,y] of[[.05,.2],[.95,.1],[1,.5]]){dot(g,x,y,.05,P.gold);dot(g,x+.03,y-.04,.035,P.white)}},
 sledge(g){curve(g,P.gold,.09,.1,.86,1.9,.98,1.92,.4);line(g,P.gold,.08,.4,.84,.4,.5);line(g,P.gold,.08,1.4,.86,1.4,.5);slab(g,.05,.36,1.75,.16,.06,P.red);row(g,.2,.44,1.65,.44,6,.035,P.cream)},
 jam(g){slab(g,.05,.06,.9,1.86,.08,P.leaf,P.cream);for(let r=0;r<3;r++){slab(g,.15,.2+r*.54,.7,.44,.02,P.deep);for(let i=0;i<3;i++){slab(g,.19+i*.22,.36+r*.54,.17,.26,.05,[P.red,P.plum,P.gold][(i+r)%3]);slab(g,.19+i*.22,.3+r*.54,.17,.08,.02,P.cream)}}},
 globe(g){line(g,P.wood,.09,.3,.93,.7,.93);line(g,P.wood,.08,.5,.92,.5,.8);dot(g,.5,.44,.38,'#3e97a6');blob(g,P.leaf,[.3,.24,.5,.2,.54,.4,.4,.56,.28,.42]);blob(g,P.leaf,[.62,.46,.8,.42,.76,.66,.62,.66]);g.strokeStyle=P.gold;g.lineWidth=.05;g.beginPath();g.arc(.5,.44,.43,-1.2,1.9);g.stroke()},
 cello(g){line(g,P.dark,.1,.5,.86,.5,.06);dot(g,.5,.07,.08,P.dark);blob(g,'#b4562a',[.24,.78,.5,.68,.76,.78,.72,1.1,.92,1.5,.72,1.86,.28,1.86,.08,1.5,.28,1.1]);line(g,P.cream,.025,.46,.2,.46,1.6);line(g,P.cream,.025,.54,.2,.54,1.6);curve(g,P.dark,.045,.28,1.2,.2,1.36,.3,1.5);curve(g,P.dark,.045,.72,1.2,.8,1.36,.7,1.5);flower(g,.5,1.7,.09,P.gold,P.cream,5)},
 organ(g){slab(g,.04,.7,1.92,1.2,.08,P.plum,P.gold);for(let i=0;i<9;i++){const h=.5+Math.sin(i/8*3.14)*.35;slab(g,.14+i*.193,.74-h+.1,.15,h,.06,i%2?P.gold:'#f6cf6d')}slab(g,0,1.02,2,.17,.04,P.dark);slab(g,.12,.98,1.76,.1,.02,P.white);flower(g,1,1.5,.18,P.rose,P.cream,7);sprig(g,1.2,1.5,0,.5,P.mint,2);sprig(g,.8,1.5,3.14,.5,P.mint,2)},
 privy(g,o){slab(g,.1,.5,1.8,2.44,.05,'#7b4a2c');for(let i=0;i<5;i++)line(g,P.dark,.03,.4+i*.32,.55,.4+i*.32,2.9);blob(g,P.red,[-.12,.66,1,-.18,2.12,.66,1,.5]);if(o&&o.open){slab(g,.42,.86,1.16,1.98,.04,P.ink);face(g,1,1.5,.24,{mouth:'o'});slab(g,.66,1.74,.7,.5,.06,P.cream);slab(g,1.58,.8,.8,2.06,.04,P.sky,P.cream);dot(g,2,1.3,.14,P.ink)}else{slab(g,.42,.86,1.16,1.98,.04,P.sky,P.cream);g.fillStyle=P.ink;g.beginPath();g.arc(1,1.36,.2,1,5.3);g.quadraticCurveTo(.96,1.36,1.1,1.53);g.fill();dot(g,1.4,1.9,.055,P.gold);tulip(g,1,2.4,-1.57,.26,P.red,P.rose);sprig(g,1,2.74,-1.57,.4,P.leaf,2)}},
 seal(g){line(g,P.cream,.05,.5,0,.5,.3);dot(g,.5,.58,.36,'#8b9698');dot(g,.5,.58,.27,'#aab4b4');for(let i=0;i<12;i++)dot(g,.5+Math.cos(i*.52)*.32,.58+Math.sin(i*.52)*.32,.04,'#6f7b7d');line(g,P.red,.08,.38,.46,.62,.7);line(g,P.red,.08,.62,.46,.38,.7)},
 dog(g,o){blob(g,P.wood,[.12,.5,.62,.46,.76,.7,.66,.9,.16,.92]);line(g,P.wood,.1,.22,.84,.2,.95);line(g,P.wood,.1,.62,.84,.64,.95);dab(g,.14,.56,-2.1,.3,.1,P.wood,-.2);dot(g,.7,.4,.22,P.wood);dab(g,.8,.46,.1,.2,.17,P.cream);dot(g,.98,.46,.05,P.ink);dot(g,.74,.36,.035,P.ink);dab(g,.58,.26,1.8,.3,.15,P.dark);dab(g,.62,.62,.2,.24,.08,P.red);if(o&&o.act>0){for(let i=0;i<3;i++)dab(g,1.1,.3+i*.14,-.4+i*.35,.24,.06,P.cream)}},
 fisher(g){doll(g,.44,1,.86,{coat:'#3f7f86',trim:P.cream,hat:P.gold,kind:'feather',hair:P.brown,arms:.5});curve(g,P.wood,.05,.7,.6,1,.1,1.4,-.1);line(g,P.cream,.02,1.4,-.1,1.42,.7)},
 hen(g){bird(g,.5,.62,.42,P.white,P.red);dab(g,.78,.3,-1.3,.12,.1,P.red);dab(g,.7,.28,-1.7,.12,.1,P.red);row(g,.3,.62,.56,.7,3,.03,P.red)},
 smith(g){doll(g,.5,1,1.06,{skin:'#a86a44',coat:P.dark,trim:P.gold,hat:P.red,kind:'cap',beard:'#2b1a14',arms:.85,apron:1})},
 goat(g){blob(g,P.cream,[.1,.48,.66,.44,.76,.7,.14,.76]);for(const x of[.18,.3,.58,.7])line(g,P.cream,.07,x,.7,x,.96);blob(g,P.cream,[.64,.5,.7,.16,.94,.2,1,.38,.8,.48]);dab(g,.74,.2,-2.2,.3,.08,P.gold,-.2);dab(g,.8,.18,-1.9,.3,.08,P.gold,-.2);dot(g,.86,.28,.03,P.ink);dab(g,.9,.42,1.7,.22,.09,P.grey);dab(g,.12,.5,-2.4,.14,.08,P.cream);for(let i=0;i<3;i++)dot(g,.28+i*.15,.58,.05,P.red)},
 seam(g){doll(g,.5,1,.92,{skin:'#c98d5e',coat:P.plum,trim:P.gold,hat:P.red,kind:'bow',hair:P.ink,apron:1,arms:.3});line(g,P.cream,.03,.78,.62,1,.3)},
 cat(g){blob(g,'#d98a3a',[.3,.94,.26,.6,.4,.44,.64,.46,.72,.94]);dot(g,.52,.36,.2,'#d98a3a');dab(g,.4,.26,-1.8,.2,.13,'#d98a3a');dab(g,.64,.26,-1.34,.2,.13,'#d98a3a');dot(g,.45,.35,.04,P.ink);dot(g,.6,.35,.04,P.ink);dab(g,.52,.44,1.2,.05,.05,P.red);for(let i=0;i<3;i++)dab(g,.34+i*.03,.62+i*.1,.2,.14,.05,P.cream);curve(g,'#d98a3a',.09,.32,.9,-.05,.86,.08,.52);row(g,.44,.6,.6,.6,3,.03,P.red)},
 oar(g){doll(g,.32,1,.8,{coat:P.gold,trim:P.red,hat:P.leaf,kind:'cap',hair:P.dark,arms:.2});doll(g,.7,1,.8,{coat:P.leaf,trim:P.red,hat:P.gold,kind:'cap',hair:P.dark,arms:.2});line(g,P.wood,.06,.1,.4,-.2,1.3);line(g,P.wood,.06,.9,.4,1.2,1.3)},
 cow(g){blob(g,P.white,[.1,.26,1.3,.22,1.44,.5,1.36,.74,.2,.76]);for(const x of[.24,.42,1.12,1.28])line(g,P.white,.13,x,.66,x,.92);blob(g,P.red,[.3,.28,.6,.26,.64,.5,.36,.54]);blob(g,P.red,[.86,.4,1.12,.36,1.14,.62,.9,.64]);blob(g,P.white,[1.36,.3,1.5,.0,1.8,.02,1.96,.26,1.8,.42,1.5,.44]);dab(g,1.86,.3,0,.1,.22,P.rose);dot(g,1.66,.17,.035,P.ink);dab(g,1.5,.06,-2.2,.2,.07,P.gold);dab(g,1.7,.02,-1,.2,.07,P.gold);curve(g,P.white,.06,.12,.3,-.08,.4,.02,.7);flower(g,1.52,.02,.1,P.gold,P.red,5);dab(g,.72,.74,1.57,.12,.16,P.rose)},
 baker(g){doll(g,.5,1,1,{coat:P.white,trim:P.sky,kind:'chef',beard:P.brown,arms:.6});dab(g,.72,.4,-.2,.3,.14,P.wood)},
 captain(g){doll(g,.5,1,1,{coat:'#1f3e63',trim:P.gold,hat:'#1f3e63',kind:'cap',beard:P.white,arms:.4});line(g,P.gold,.09,.66,.34,.98,.26)},
 guest(g,o){doll(g,.5,1,.92,Object.assign({},WHO[(o&&o.who||0)%WHO.length],{arms:.9}))}
};
/* a bird of paint, looking right. (x,y) is its middle */
function bird(g,x,y,r,c,c2){for(let i=0;i<3;i++)dab(g,x-r*.5,y+r*.05,3.5-i*.32,r*1.05,r*.28,i%2?c2:c);blob(g,c,[x-r*.7,y,x-r*.1,y-r*.5,x+r*.6,y-r*.5,x+r*.75,y-r*.1,x+r*.2,y+r*.55,x-r*.5,y+r*.4]);dot(g,x+r*.55,y-r*.5,r*.32,c);dab(g,x+r*.8,y-r*.5,0,r*.3,r*.18,P.gold);dot(g,x+r*.62,y-r*.56,r*.07,P.ink);dab(g,x+r*.15,y-r*.1,2.9,r*.75,r*.34,c2);line(g,P.gold,r*.07,x,y+r*.4,x,y+r*.75)}
/* pictures are painted once for each size and then only moved */
const PICS=new Map();function pic(id,u,o){const t=ALL[id],k=id+'|'+u+(o?(o.open?'o':'')+(o.act>0?'a':'')+(o.wet>.6?'w':'')+(o.who||'')+(o.sil?'s':''):'');let c=PICS.get(k);if(c)return c;if(PICS.size>420)PICS.clear();const m=1.1,q=u*DPR;c=cv((t.w+2*m)*q,(t.h+2*m)*q);const g=c.getContext('2d');g.scale(q,q);g.translate(m,m);DRAW[id](g,o);if(o&&o.sil){g.globalCompositeOperation='source-in';g.fillStyle='#4a2819';g.fillRect(-m,-m,99,99)}c.m=m;PICS.set(k,c);return c}
/* draws it with its middle at (0,0) of g */
function thing(g,id,u,o){const t=ALL[id],c=pic(id,u,o);g.drawImage(c,-(t.w/2+c.m)*u,-(t.h/2+c.m)*u,c.width/DPR,c.height/DPR)}
/* ---------- the country: painted once in strips that repeat, no perspective, everything decorated ---------- */
const LOOK=[
 {sky:'#12403f',a:'#1d5649',b:'#2a6a4c',water:'#0c2f38',deep:'#082228'},{sky:'#103a4b',a:'#1a5263',b:'#28686e',water:'#0a2b3d',deep:'#071d2b'},
 {sky:'#1b3d3b',a:'#38593f',b:'#55683d',water:'#0f3034',deep:'#0a2225'},{sky:'#1a354b',a:'#294b60',b:'#3b5d68',water:'#0f293d',deep:'#0a1c2b'},
 {sky:'#13382f',a:'#255438',b:'#3b6a3a',water:'#0b2b29',deep:'#071d1c'},{sky:'#2a5b6c',a:'#5b94a1',b:'#a3cbcb',water:'#15404f',deep:'#0c2c39'},
 {sky:'#22363f',a:'#4b4854',b:'#6d5058',water:'#112b34',deep:'#0b1e26'},{sky:'#0f3452',a:'#1d5571',b:'#2e7486',water:'#092841',deep:'#061b2e'}];
function tree(g,x,y,h,c,c2,fl){line(g,P.wood,h*.055,x,y,x,y-h*.5);for(let i=0;i<4;i++){const t=.3+i*.17,w=h*(.36-i*.05);dab(g,x,y-h*t,-.45,w,h*.13,c,-.2);dab(g,x,y-h*t,Math.PI+.45,w,h*.13,c,.2);if(fl){dot(g,x+w*.82,y-h*t-w*.44,h*.045,fl);dot(g,x-w*.82,y-h*t-w*.44,h*.045,fl)}}dab(g,x,y-h*.8,-1.57,h*.26,h*.15,c);for(let i=0;i<4;i++)dab(g,x,y-h*(.34+i*.15),-1.57,h*.1,h*.04,c2)}
function pine(g,x,y,h,c,snow){line(g,P.dark,h*.06,x,y,x,y-h*.3);for(let i=0;i<4;i++){const w=h*(.34-i*.07),Y=y-h*(.18+i*.19);g.fillStyle=c;g.beginPath();g.moveTo(x-w,Y);for(let k=1;k<=4;k++)g.quadraticCurveTo(x-w+w*2*(k-.5)/4,Y+h*.07,x-w+w*2*k/4,Y);g.lineTo(x,Y-h*.3);g.fill();if(snow)dab(g,x-w*.1,Y-h*.2,2.2,w*.9,h*.05,P.white);row(g,x-w*.7,Y-h*.02,x+w*.7,Y-h*.02,5,h*.013,snow?P.sky:P.gold)}}
function house(g,x,y,w,h,c,roof,o={}){slab(g,x-w/2,y-h,w,h+4,3,c);g.fillStyle=roof;g.beginPath();g.moveTo(x-w*.62,y-h+2);g.quadraticCurveTo(x-w*.2,y-h*1.2,x,y-h-w*.5);g.quadraticCurveTo(x+w*.2,y-h*1.2,x+w*.62,y-h+2);g.fill();for(let r=0;r<2;r++)for(let i=0;i<5-r*2;i++)dab(g,x+(i-(4-r*2)/2)*w*.2,y-h-w*(.05+r*.15),1.57,w*.11,w*.07,P.cream);
 const n=w>44?2:1;for(let i=0;i<n;i++){const X=x+(n>1?(i-.5)*w*.46:0),Y=y-h*.62;slab(g,X-w*.11,Y-w*.13,w*.22,w*.26,2,o.dark?P.ink:'#ffe08a');line(g,P.cream,1.4,X,Y-w*.13,X,Y+w*.13);line(g,P.cream,1.4,X-w*.11,Y,X+w*.11,Y);for(const q of[-1,1])slab(g,X+q*w*.17-w*.045,Y-w*.13,w*.09,w*.26,1,P.red)}if(o.flower)flower(g,x,y-h-w*.2,w*.09,P.red,P.rose,6)}
function reed(g,x,y,h,c,lean=0){curve(g,c,2.4,x,y,x,y-h*.6,x+lean*h,y-h);dab(g,x+lean*h,y-h,1.57,h*.2,6.5,P.brown);dab(g,x,y-h*.2,-1.1,h*.5,5,c,.2);dab(g,x,y-h*.1,-2,h*.55,5,c,-.2)}
function hills(g,W,H,y,c,seed,n,amp,deco){const r=rng(seed),h=[];for(let i=0;i<n;i++)h.push([(i+.5)*W/n+(r()-.5)*W/n*.3,W/n*(.62+r()*.25),amp*(.55+r()*.45)]);for(const [x,w,a] of h)for(const o of[-W,0,W]){const X=x+o;if(X+w<0||X-w>W)continue;g.fillStyle=c;g.beginPath();g.ellipse(X,y,w,a,0,Math.PI,0);g.fill();g.fillRect(X-w,y-1,w*2,H-y+2);for(let i=1;i<14;i++){const t=Math.PI+i/14*Math.PI;dab(g,X+Math.cos(t)*w*.94,y+Math.sin(t)*a*.94,t+Math.PI,13,6,deco[0])}for(let i=1;i<9;i++){const t=Math.PI+i/9*Math.PI;dot(g,X+Math.cos(t)*w*.74,y+Math.sin(t)*a*.74,2.6,deco[1])}}return h}
/* far and near strip and the river bed of each stretch */
const STRIP={};
function strips(l){if(STRIP[l])return STRIP[l];for(const k in STRIP)delete STRIP[k];const L=LOOK[l],q=Math.min(DPR,1.5),mk=(W,H,f)=>{const c=cv(W*q,H*q),g=c.getContext('2d');g.scale(q,q);const at=(x,w,fn)=>{for(const o of[-W,0,W])if(x+o+w>0&&x+o-w<W){g.save();g.translate(x+o,0);fn(g);g.restore()}};f(g,W,H,at);c.W=W;c.H=H;return c};
 const r=rng(l*17+3),dim=[['#2f7a63','#4c9a72'],['#2f7d88','#5aa5a5'],['#7b8a4c','#a99a4e'],['#4d7788','#83a3a4'],['#4f8a47','#86ad55'],['#8fc0c6','#f7ead0'],['#8a6a70','#b98d78'],['#3f8fa0','#7bbcc0']][l];
 const far=mk(760,300,(g,W,H,at)=>{hills(g,W,H,H*.72,L.a,l+5,3,150,dim);
  const spots=[90,250,410,560,700];spots.forEach((x,i)=>at(x,80,g=>{const y=H*.62+((i*37)%30);if(l===0){i%2?tree(g,0,y,84,'#3f8a55',P.mint,P.red):house(g,0,y,46,36,P.cream,P.red,{flower:1})}if(l===1){pine(g,0,y,110,'#1b6b62');pine(g,34,y+8,76,'#247a68')}if(l===2){i%2?tree(g,0,y,78,'#8a9a3e',P.gold,P.gold):mill(g,0,y,i)}if(l===3){house(g,0,y,54,60,['#d8c7a8',P.rose,P.mint,P.sky,P.gold][i],P.plum,{flower:1});if(i===2)tower(g,60,y)}if(l===4){tree(g,0,y,90,'#5a9446',P.gold);for(let k=0;k<4;k++)reed(g,30+k*9,y+20,60+k*6,'#6aa04f')}if(l===5){pine(g,0,y,100,'#2c6d72',1);if(i%2)house(g,50,y+6,42,30,'#b9763f',P.white)}if(l===6){if(i%2){house(g,0,y,50,44,'#a8563f',P.night,{flower:1})}else{pine(g,0,y,80,'#3a6a5c')}}if(l===7){if(i===1)light(g,0,y);else{g.save();sail(g,0,y+6,i);g.restore()}}}))
  for(let i=0;i<26;i++){const x=r()*W,y=H*(.6+r()*.36);at(x,14,g=>r()<.4?flower(g,0,y,6+r()*4,[P.red,P.rose,P.gold,P.cream][i%4],P.cream,6):tulip(g,0,y,-1.57,9,dim[1],dim[0]))}});
 const near=mk(940,170,(g,W,H,at)=>{hills(g,W,H,H*.78,L.b,l+11,5,60,dim);const s=[60,190,330,450,590,720,860];
  s.forEach((x,i)=>at(x,90,g=>{const y=H*.86;if(l===0){if(i%3===0){for(let k=0;k<5;k++){slab(g,-40+k*18,y-34,9,46,3,P.cream);dab(g,-35.5+k*18,y-30,-1.57,9,9,P.cream)}line(g,P.cream,4,-44,y-16,42,y-16);flower(g,0,y-28,9,P.red,P.rose)}else if(i%3===1)tree(g,0,y+6,92,'#4b9a57',P.gold,P.red);else{line(g,P.wood,5,0,y+10,0,y-44);slab(g,-26,y-60,52,22,4,P.gold,P.dark);dab(g,-14,y-49,0,30,7,P.dark)}}
   if(l===1){pine(g,0,y+4,96,'#2f8378');stone(g,44,y+8,34,i)}
   if(l===2){if(i%2){for(let k=0;k<3;k++){blob(g,P.cream,[-30+k*24,y+8,-32+k*24,y-18,-20+k*24,y-26,-8+k*24,y-18,-10+k*24,y+8]);line(g,P.red,3,-26+k*24,y-19,-14+k*24,y-19)}}else{for(let k=0;k<6;k++){curve(g,P.gold,2,k*10-26,y+8,k*10-26,y-20,k*10-22,y-46);for(let m=0;m<4;m++){dab(g,k*10-23,y-46+m*6,-.9,9,4,P.gold);dab(g,k*10-23,y-46+m*6,-2.2,9,4,P.gold)}}}}
   if(l===3){house(g,0,y+20,70,54,[P.rose,P.mint,'#e6c98d',P.sky][i%4],i%2?P.red:P.plum,{flower:1,dark:i%3===0});slab(g,18,y-72,10,26,2,P.brown);if(i%2)curve(g,P.cream,1.6,34,y-30,70,y-12,104,y-30)}
   if(l===4){for(let k=0;k<9;k++)reed(g,k*11-44,y+16,70+((k*29+i*13)%48),k%3?'#5f9a4a':'#87ad55',((k%3)-1)*.08)}
   if(l===5){if(i===3){dot(g,0,y-8,24,P.white);dot(g,0,y-40,17,P.white);dot(g,0,y-63,12,P.white);dab(g,2,y-63,.1,16,5,P.gold);dot(g,-4,y-66,1.8,P.ink);dot(g,4,y-67,1.8,P.ink);line(g,P.red,5,-12,y-52,13,y-52);slab(g,-8,y-88,17,15,2,P.ink)}else pine(g,0,y+6,100,'#2f6f78',1)}
   if(l===6){for(let r=0;r<4;r++)for(let k=0;k<5;k++)slab(g,-46+k*20+(r%2)*8,y-30+r*12,18,10,2,(k+r)%3?'#a4553f':'#bd6c4c');if(i%2){line(g,P.cream,4,0,y-32,0,y-78);dab(g,0,y-74,.1,34,17,P.red,.1);dot(g,8,y-73,3,P.cream)}else flower(g,-6,y-42,11,P.gold,P.red)}
   if(l===7){if(i%2){for(let k=0;k<7;k++)dab(g,k*7-20,y+4,-1.9+k*.12,34+k%3*8,4,'#9fbf7a',.1)}else{blob(g,P.red,[-38,y-8,38,y-8,26,y+16,-24,y+16]);line(g,P.wood,4,0,y-8,0,y-74);g.fillStyle=P.cream;g.beginPath();g.moveTo(5,y-70);g.quadraticCurveTo(48,y-34,5,y-14);g.fill();flower(g,17,y-36,7,P.red,P.rose);row(g,-26,y-1,26,y-1,6,2.2,P.cream)}}}));
  for(let i=0;i<18;i++){const x=r()*W;at(x,14,g=>flower(g,0,H*(.9+r()*.08),5+r()*4,[P.red,P.gold,P.rose,P.cream][i%4],P.cream,6))}});
 const bed=mk(820,260,(g,W,H,at)=>{for(let i=0;i<5;i++){const y=40+i*46;for(let k=0;k<9;k++){const x=k*W/9+(i%2)*45;at(x,30,g=>dab(g,0,y+Math.sin(k*2+i)*8,0,24,5,L.water===L.deep?L.a:mixc(L.water,'#ffffff',.07),.1))}}
  for(let i=0;i<9;i++){const x=(i+.5)*W/9+r()*20;at(x,70,g=>{if(i%3===0)stone(g,0,H-4,46+r()*30,i,1);else{const h=60+r()*70,c=mixc(L.b,L.deep,.42);for(let k=0;k<5;k++){const t=k/5;dab(g,Math.sin(k)*3,H-h*t,-.6,24,9,c,.2);dab(g,Math.sin(k)*3,H-h*t,-2.5,24,9,c,-.2)}line(g,c,3,0,H,0,H-h);flower(g,0,H-h,11,mixc(P.red,L.deep,.45),mixc(P.gold,L.deep,.4))}})}
  for(let i=0;i<6;i++){const x=i*140+50,y=70+((i*67)%110);at(x,40,g=>fishy(g,0,y,i%2?13:19,mixc([P.gold,P.rose,P.sky][i%3],L.deep,.35),mixc(P.cream,L.deep,.4),i%2))}});
 return STRIP[l]={far,near,bed,L}}
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixc=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(mix(v,y[i],t)).toString(16).padStart(2,'0')).join('')};
function fishy(g,x,y,r,c,c2,flip){g.save();g.translate(x,y);if(flip)g.scale(-1,1);dab(g,-r*.7,0,2.5,r*.8,r*.4,c2);dab(g,-r*.7,0,3.8,r*.8,r*.4,c2);blob(g,c,[-r,0,0,-r*.62,r*1.1,0,0,r*.62]);dot(g,r*.5,-r*.1,r*.1,P.ink);for(let i=0;i<3;i++)dab(g,r*.1-i*r*.3,-r*.2,1.57,r*.4,r*.12,c2);g.restore()}
function mill(g,x,y,i){house(g,x,y,40,54,P.cream,P.red);if(i%4===0)for(let k=0;k<4;k++){const a=k*1.571+.5;line(g,P.wood,3,x,y-66,x+Math.cos(a)*44,y-66+Math.sin(a)*44);dab(g,x+Math.cos(a)*42,y-66+Math.sin(a)*42,a+3.3,34,11,P.gold)}}
function tower(g,x,y){slab(g,x-15,y-120,30,124,2,P.cream);g.fillStyle=P.red;g.beginPath();g.moveTo(x-20,y-118);g.lineTo(x,y-160);g.lineTo(x+20,y-118);g.fill();dot(g,x,y-98,8,P.gold);dot(g,x,y-98,5.5,P.cream);line(g,P.dark,1.5,x,y-98,x,y-102);line(g,P.dark,1.5,x,y-98,x+3,y-97);flower(g,x,y-68,8,P.red,P.rose)}
function light(g,x,y){for(let i=0;i<5;i++)slab(g,x-13+i*1.1,y-20-i*20,26-i*2.2,21,1,i%2?P.red:P.cream);slab(g,x-7,y-116,14,16,2,'#ffe9a0');dab(g,x,y-117,-1.57,14,20,P.red);for(const a of[-.25,0,.25]){dab(g,x+10,y-108,a,60,7,'rgba(255,233,160,.5)');dab(g,x-10,y-108,Math.PI+a,60,7,'rgba(255,233,160,.5)')}}
function sail(g,x,y,i){blob(g,[P.red,P.gold,P.rose][i%3],[x-20,y,x+20,y,x+13,y+10,x-12,y+10]);line(g,P.wood,2,x,y,x,y-34);dab(g,x+2,y-32,1.25,28,20,P.cream)}
/* a decorated stone standing on y */
function stone(g,x,y,w,i,dark){const c=dark?['#2c4a4f','#3c5f60']:[['#5d7f80','#7d9c97'],['#7a6a72','#a08d8c'],['#4f7a78','#76a29a'],['#6b7f5c','#93a478']][i%4];blob(g,c[0],[x-w*.5,y,x-w*.46,y-w*.4,x-w*.1,y-w*.66,x+w*.32,y-w*.52,x+w*.52,y-w*.1,x+w*.5,y]);for(let k=0;k<5;k++)dab(g,x-w*.3+k*w*.15,y-w*(.36+Math.sin(k/4*3.1)*.12),1.6+(k-2)*.12,w*.2,w*.07,c[1])}
/* what stands in the way, painted when it is first seen: u pixels a square, the point (f.x, still water) is at (c.ox,c.oy) */
function obstacle(f,u,l){if(f.pic&&f.pic.u===u)return f.pic;const q=DPR,mk=(w,h,ox,oy)=>{const c=cv(w*u*q,h*u*q),g=c.getContext('2d');g.scale(u*q,u*q);g.translate(ox,oy);c.u=u;c.ox=ox;c.oy=oy;c.w=w;c.h=h;c.g=g;return f.pic=c};const r=rng((f.x*97|0)+f.k.length);
 if(f.k==='rock'){const w=f.w*2.1,D=8,c=mk(w*2+1,D+1.4,w+.5,1.2),g=c.g,col=[['#c9675a','#f0a58f'],['#5f8f96','#a6cfcf'],['#b98a45','#f1d08a'],['#7d5a86','#c7a0c6']][f.s%4];if(l===5){col[0]='#7fb3bd';col[1]='#f7ffff'}
  const yt=e=>f.d+Math.min(e*e*1.25,8);g.fillStyle=col[0];g.beginPath();g.moveTo(-w,D);for(let i=-20;i<=20;i++){const e=i/20*2.1;g.lineTo(e*f.w,yt(e)+(i%2?.05:0))}g.lineTo(w,D);g.fill();
  for(let k=0;k<3;k++)for(let i=-5+k;i<=5-k;i++){const e=i/5*(1.25+k*.12);dab(g,e*f.w,yt(e)+.22+k*.62,1.57-e*.35,.4,.16,k===1?P.cream:col[1])}flower(g,0,f.d+1.75,.42,P.red,P.rose,7);sprig(g,.35,f.d+1.9,.5,.8,P.mint,3);sprig(g,-.35,f.d+1.9,2.64,.8,P.mint,3);for(let i=0;i<14;i++)dot(g,(r()-.5)*f.w*3,f.d+3+r()*4,.06,col[1]);const fd=g.createLinearGradient(0,f.d+2,0,D);fd.addColorStop(0,'rgba(0,0,0,0)');fd.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=fd;g.fillRect(-w-1,f.d+2,w*2+2,D);return c}
 if(f.k==='beam'){const w=f.w*1.75,T=19,c=mk(w*2+3,T,w+1.5,T-.6),g=c.g,y=e=>-(f.y+e*e*.9);const town=f.arch;if(l===3&&!town){line(g,P.cream,.09,0,-T,0,-f.y-2.6);for(const q of[-1,1])line(g,P.cream,.07,0,-f.y-2.6,q*w*.8,-f.y-1.5);g.fillStyle=P.wood;g.beginPath();g.moveTo(-w,-f.y-1.5);for(let i=-12;i<=12;i++){const e=i/12*1.3;g.lineTo(e*f.w*1.3,y(e))}g.lineTo(w,-f.y-1.5);g.fill();for(let k=0;k<3;k++)for(let i=-4;i<=4;i++)dab(g,i*w*.2,-f.y-1.3+k*.36,k%2?0:.5,.3,.1,k%2?P.brown:P.gold);for(let i=-3;i<=3;i++){dab(g,i*w*.3,-f.y-1.5,-1.57+i*.25,.7,.2,P.leaf);flower(g,i*w*.3,-f.y-1.75-(i%2?.25:0),.3,[P.red,P.rose,P.cream][(i+3)%3],P.gold,6)}return c}
  if(town){g.fillStyle=f.arch?'#d8c7a8':P.rose;g.beginPath();g.moveTo(-w,-T);for(let i=-14;i<=14;i++){const e=i/14*1.75;g.lineTo(e*f.w,y(e))}g.lineTo(w,-T);g.fill();for(let k=0;k<12;k++)for(let i=-3;i<=3;i++)if(-(y(i*.5)+0)+.5<f.y+1.2+k*1.3+9)slab(g,i*f.w*.45-.2+(k%2)*.12,-f.y-1.35-k*1.25,.4,.3,.05,k%2?'#c4ae8b':'#e9dcc2');flower(g,0,-f.y-.55,.36,P.red,P.cream,7);if(f.arch){for(let i=-6;i<=6;i++){const e=i/6*1.5;dab(g,e*f.w,y(e)-.1,-1.57,.34,.2,i%2?P.red:P.gold)}}}
  else{line(g,P.brown,.5,.2,-T,.1,-f.y-1.2);line(g,P.brown,.26,.1,-f.y-2.4,-w*.7,-f.y-1.7);line(g,P.brown,.26,.1,-f.y-2.8,w*.7,-f.y-1.8);const lf=l===5?['#8fc0c6',P.white]:l===2?['#8a9a3e','#c5b657']:['#3f8a55','#7cbd72'];for(let k=0;k<3;k++)for(let i=-7;i<=7;i++){const e=i/7*1.6;dab(g,e*f.w,y(e)-.5-k*.55,1.57-e*.5,.52,.26,(i+k)%2?lf[0]:lf[1])}for(let i=0;i<5;i++)(l===5?dot(g,(i-2)*f.w*.5,-f.y-.75-(i%2)*.4,.12,P.red):i%2?dot(g,(i-2)*f.w*.5,-f.y-.7,.17,P.red):flower(g,(i-2)*f.w*.5,-f.y-1.1,.26,P.rose,P.cream,6))}return c}
 if(f.k==='gate'){const w=f.w*1.75,T=20,c=mk(w*2+3,T,w+1.5,T-.6),g=c.g,y=e=>-(e*e*.9);if(f.bell){line(g,P.wood,.16,0,-T,0,-1.7);g.fillStyle=P.gold;g.beginPath();g.moveTo(-w*.98,y(1.6)*.6);g.quadraticCurveTo(-w*.5,-.3,-w*.42,-1.9);g.quadraticCurveTo(0,-2.6,w*.42,-1.9);g.quadraticCurveTo(w*.5,-.3,w*.98,y(1.6)*.6);g.quadraticCurveTo(0,.2,-w*.98,y(1.6)*.6);g.fill();dot(g,0,-.12,.22,P.dark);row(g,-w*.6,-.75,w*.6,-.75,6,.08,P.red);flower(g,0,-1.4,.3,P.red,P.cream,6)}
  else if(f.wheel!==undefined||l===2){line(g,P.wood,.24,0,-T,0,-.6);slab(g,-w*.95,-1.1,w*1.9,.62,.1,P.wood,P.gold);for(let i=-9;i<=9;i++){const e=i/9*1.6;dab(g,e*f.w,y(e)-.05,-1.57,.55,.24,i%2?P.brown:P.gold)}flower(g,0,-.85,.26,P.red,P.cream,6);for(let k=0;k<12;k++)dab(g,(k%2-.5)*.7,-2-k*1.4,k%2?0:3.14,.5,.18,P.gold)}
  else{g.fillStyle='#7a3f36';g.beginPath();g.moveTo(-w,-T);for(let i=-12;i<=12;i++){const e=i/12*1.75;g.lineTo(e*f.w,y(e))}g.lineTo(w,-T);g.fill();for(let k=0;k<14;k++){line(g,P.gold,.09,-w,-1.2-k*1.3,w,-1.2-k*1.3);for(let i=-2;i<=2;i++)dab(g,i*w*.36,-.75-k*1.3,1.57,.36,.16,k%2?P.cream:P.rose)}for(let i=-7;i<=7;i++){const e=i/7*1.5;dab(g,e*f.w,y(e)-.02,-1.57,.34,.2,i%2?P.red:P.cream)}}return c}
 if(f.k==='log'){const c=mk(2,2,1,1),g=c.g,R=f.R;dot(g,0,0,R*1.12,P.brown);dot(g,0,0,R*.9,P.wood);dot(g,0,0,R*.55,'#dda56a');dot(g,0,0,R*.25,P.wood);for(let i=0;i<8;i++)dab(g,Math.cos(i*.785)*R,Math.sin(i*.785)*R,i*.785,R*.24,R*.3,P.dark);return c}
 if(f.k==='floe'){const w=f.w+.15,c=mk(w*2+.6,1.9,w+.3,.75),g=c.g;blob(g,P.white,[-w,-.4,-w*.4,-.52,w*.5,-.46,w,-.38,w*.94,.16,-w*.92,.18]);blob(g,'#9ed3dc',[-w*.95,.0,w*.95,.0,w*.7,.62,w*.1,.86,-w*.6,.66]);for(let i=0;i<5;i++)dab(g,-w*.7+i*w*.34,-.18,.1,.3,.08,P.sky);flower(g,w*.2,-.16,.17,P.sky,P.white,6);return c}
 if(f.k==='roof'){const c=mk(5,6,2.5,4.6),g=c.g,h=f.y;slab(g,-1.7,-h+.1,3.4,h+1,.05,[P.mint,'#e6c98d',P.rose,P.sky][f.s%4]);g.fillStyle=f.s%2?P.red:P.plum;g.beginPath();g.moveTo(-2.2,-h+.2);g.lineTo(-1.5,-h-1);g.lineTo(1.5,-h-1);g.lineTo(2.2,-h+.2);g.fill();for(let k=0;k<2;k++)for(let i=0;i<9;i++)dab(g,-1.75+i*.44,-h-.0-k*.5,-1.57,.36,.26,k?P.rose:P.cream);slab(g,.95,-h-1.7,.45,.9,.04,P.brown);slab(g,-.35,-h+.4,.7,.7,.05,'#ffe08a');return c}
}
function croc(g,s,o){g.save();g.scale(s,s);const c=o.big?'#4a7d3a':'#5f9a4a',b=o.open||0;blob(g,c,[-3.2,.1,-1.6,-.3,-.2,-.42,.5,-.1,.4,.5,-1.6,.5]);dab(g,-2.6,.15,3.3,1.5,.4,c,-.15);for(let i=0;i<7;i++)dab(g,-2.4+i*.38,-.2-Math.sin(i/6*3)*.14,-1.57,.26,.2,i%2?P.gold:P.red);g.save();g.translate(.2,-.05);g.rotate(-b*.75);blob(g,c,[-.3,-.35,.5,-.36,1.7,-.12,1.75,.08,-.2,.12]);for(let i=0;i<6;i++)dab(g,.35+i*.23,.05,1.57,.17,.12,P.white);dot(g,.12,-.4,.17,P.cream);dot(g,.16,-.4,.08,P.ink);dot(g,1.55,-.12,.05,P.ink);g.restore();g.save();g.translate(.2,.12);g.rotate(b*.35);blob(g,mixc(c,P.cream,.25),[-.3,0,1.6,0,1.55,.2,-.2,.34]);for(let i=0;i<6;i++)dab(g,.35+i*.22,.04,-1.57,.14,.1,P.white);g.restore();if(o.big){dab(g,.1,-.6,-1.9,.3,.14,P.cream);dab(g,-.1,.42,1.2,.5,.2,P.cream);g.strokeStyle=P.gold;g.lineWidth=.05;g.beginPath();g.arc(.32,-.44,.2,0,TAU);g.stroke()}flower(g,-1.4,.1,.22,P.rose,P.cream,6);g.restore()}
/* ---------- sound: everything is made here, nothing is loaded ---------- */
let AC=null,out=null,wet=null,river1=null,muted=false,noiseBuf=null,nextNote=0,bar=0;
function wake(){if(AC){if(AC.state==='suspended'&&!hidden)AC.resume();return}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();out=AC.createGain();out.gain.value=muted?0:.8;const k=AC.createDynamicsCompressor();out.connect(k);k.connect(AC.destination);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.6+w*.4;d[i]=l}
 wet=AC.createDelay(.5);wet.delayTime.value=.19;const f=AC.createGain();f.gain.value=.28;wet.connect(f);f.connect(wet);const w=AC.createGain();w.gain.value=.22;wet.connect(w);w.connect(out);
 const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=520;b.Q.value=.5;river1={g:AC.createGain(),b};river1.g.gain.value=0;s.connect(b);b.connect(river1.g);river1.g.connect(out);s.start();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}}
function tone(f,d,v,type='triangle',at=0,to=0,echo=1){if(!AC||muted||AC.state!=='running')return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(out);if(echo)g.connect(wet);o.start(t);o.stop(t+d+.05)}
function hiss(f,d,v,q=1,at=0,to=0,type='bandpass'){if(!AC||muted||AC.state!=='running')return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+d+.05)}
const N=n=>220*Math.pow(2,n/12),SCALE=[0,2,3,5,7,9,10,12,14,15,17,19];
const pluck=(n,v=.1,at=0,d=.7)=>{tone(N(n),d,v,'triangle',at);tone(N(n)*2.001,d*.5,v*.35,'sine',at)};
const SND={
 pick:()=>{hiss(1500,.05,.16,2);pluck(12,.08)},tie:n=>{hiss(260,.16,.5,3,0,140);tone(170,.13,.2,'sawtooth',.03,120,0);for(let i=0;i<3;i++)hiss(900+i*260,.05,.2,6,.05+i*.05);pluck(SCALE[(n||0)%8]+7,.11,.14)},
 off:()=>{hiss(1200,.09,.25,3,0,500);pluck(5,.08,.03)},no:()=>{tone(160,.14,.16,'square',0,120,0)},tap:()=>{hiss(2200,.03,.16,2);tone(520,.06,.05,'sine')},
 go:()=>{hiss(500,.7,.45,.7,0,1500);[0,4,7,12].forEach((n,i)=>pluck(n+3,.13,i*.08))},bump:q=>{tone(120,.16,.2+.3*q,'sine',0,55,0);hiss(400,.12,.2+.4*q,1.5)},
 creak:q=>{tone(190+q*120,.16,.05+.06*q,'sawtooth',0,120+q*170,0)},snap:()=>{hiss(3000,.07,.6,1);tone(620,.2,.3,'sawtooth',0,90);tone(90,.25,.3,'sine',.02,50,0)},
 splash:q=>{hiss(900,.35+.4*q,.25+.4*q,.6,0,300);hiss(3200,.2,.12*q+.05,.8,.05)},btn:n=>{const k=SCALE[n%12]+12;tone(N(k),.16,.09,'sine');tone(N(k)*3,.05,.03,'sine')},gold:()=>[12,16,19,24,28].forEach((n,i)=>pluck(n,.12,i*.06)),
 hook:()=>{hiss(1600,.15,.25,2,0,3000);[7,12,16].forEach((n,i)=>pluck(n,.12,.05+i*.07))},back:()=>{hiss(500,.2,.3,1);[5,9,12].forEach((n,i)=>pluck(n,.12,i*.06))},
 loud:id=>{if(id==='dog'){for(let i=0;i<2;i++)tone(420,.1,.3,'sawtooth',i*.17,240)}else if(id==='cow')tone(150,.9,.3,'sawtooth',0,110);else if(id==='drum')for(let i=0;i<4;i++)tone(130,.16,.4,'sine',i*.12,60);else if(id==='hive')for(let i=0;i<6;i++)tone(190+i*9,.5,.08,'sawtooth',i*.05,240);else if(id==='mirror')[24,31,36].forEach((n,i)=>tone(N(n),.5,.07,'sine',i*.05));else{const c=id==='cello'?[-12,-5,0,3]:[0,3,7,10,12,15];c.forEach((n,i)=>pluck(n,.17,i*(id==='gramo'?.13:.02),1.3))}},
 blow:()=>{hiss(500,1.3,.5,.8,0,1300);hiss(1500,1,.2,1,.1,700)},slow:()=>{for(let i=0;i<6;i++)tone(i%2?620:820,.06,.13,'square',i*.42,0)},open:()=>{hiss(700,.25,.35,1,0,1800);tone(240,.15,.12,'sawtooth',0,320,0)},hop:()=>{hiss(1800,.5,.5,.8,0,4000);tone(700,.4,.1,'sine',0,1300)},
 mend:()=>{for(let i=0;i<8;i++)hiss(2400,.03,.25,3,i*.05)},tea:()=>{tone(1100,.7,.07,'sine',0,2100);[12,16,19].forEach((n,i)=>pluck(n,.09,.4+i*.08))},shove:()=>{hiss(600,.25,.5,1,0,1500);tone(120,.15,.2,'sine',0,70,0)},
 croc:()=>{tone(75,.7,.35,'sawtooth',0,55);hiss(300,.5,.3,1)},bite:()=>{hiss(1500,.06,.6,1);hiss(1100,.08,.5,1,.09);tone(90,.2,.3,'square',0,60,0)},flee:()=>{tone(300,.35,.15,'sawtooth',0,90);hiss(900,.5,.35,.7,.1,300)},
 wreck:()=>{hiss(700,1.2,.6,.5,0,180);[12,8,5,3,0,-4].forEach((n,i)=>pluck(n,.13,i*.13))},home:()=>{const m=[0,3,7,12,10,12,15,19];m.forEach((n,i)=>{pluck(n+5,.15,i*.13,1);if(i%2===0)pluck(n-7,.1,i*.13,1)})},
 open2:big=>{hiss(2200,.12,.3,1);(big?[12,15,19,24,27,31]:[12,17,21]).forEach((n,i)=>pluck(n,.13,.05+i*.07,1))},pair:()=>[7,12,14,19,24].forEach((n,i)=>pluck(n,.12,i*.07,1)),melt:()=>{hiss(3500,.4,.2,2,0,1200)},
 shell:q=>{hiss(420,2.6,.3+.35*q,.6,0,900);hiss(700,2.4,.2+.3*q,.6,1.3,260);if(q>.6)for(let i=0;i<3;i++)tone(1500,.16,.03,'sine',1.2+i*.22,1050)},wood:()=>{tone(260,.07,.2,'square',0,160,0);hiss(700,.05,.3,2)}
};
/* a waltz that never comes out the same: bass on one, plucks on two and three, a tune above when things go well */
const CH=[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5],[0,3,7],[5,8,12],[-5,-1,2],[0,3,7]];let tune=4;
function music(mode){if(!AC||muted||AC.state!=='running')return;const t=AC.currentTime,beat=mode==='ride'?.27:mode==='sea'?.42:.36;if(nextNote<t-1)nextNote=t+.1;while(nextNote<t+.25){const b=bar%3,c=CH[((bar/3)|0)%8],at=nextNote-t,v=mode==='ride'?.055:.04;if(b===0)pluck(c[0]-12,v*1.5,at,.8);else{pluck(c[1],v*.6,at,.35);pluck(c[2],v*.6,at,.35)}
  if(Math.random()<(mode==='ride'?.62:.34)){tune=clamp(tune+[-2,-1,-1,1,1,2][Math.random()*6|0],1,10);let n=SCALE[tune];if(b===0){const o=c.map(q=>q+12).sort((x,y)=>Math.abs(x-n)-Math.abs(y-n));n=o[0]}pluck(n+12,v*1.1,at,.55);if(Math.random()<.2)pluck(n+14,v*.7,at+beat/2,.3)}bar++;nextNote+=beat}
 if(river1)river1.g.gain.setTargetAtTime(mode==='ride'?.05+.05*clamp(S.v/3,0,2):mode==='sea'?.09+.06*Math.sin(t*.7):.03,t,.4),river1.b.frequency.setTargetAtTime(mode==='ride'?420+S.v*130:mode==='sea'?380+120*Math.sin(t*.7):340,t,.3)}
/* ---------- the picture ---------- */
const $=id=>document.getElementById(id),cvs=$('river'),g=cvs.getContext('2d'),FONT='"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
let W=0,H=0,DPR=1,cap=2,T=0,Bt=0,still=false,calm=false,hidden=false,BU=30,RU=24,now=0;
let B=freshBook(),S=null,scr='build',sel=null,page=0,ropeMode=false,card=null,shake=0,flash=0,Z=[],parts2=[],msg=null,hand=null,idle=0,cam={x:0,y:0,u:30,ox:0,wy:0},goal={u:30,ox:0,wy:0},press=null,coilHit=0,bigText=null,warnLock=0,hold=null;
const text=(s,x,y,size,c,al='center',mw=0,wt=700)=>{g.font=wt+' '+size+'px '+FONT;if(mw){const w=g.measureText(s).width;if(w>mw){size=Math.max(11,size*mw/w);g.font=wt+' '+size+'px '+FONT}}g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y);return size};
function wrap(s,x,y,size,c,mw,al='center',lh=1.22,wt=500){g.font=wt+' '+size+'px '+FONT;const o=[];let l='';for(const w of s.split(' ')){const q=l?l+' '+w:w;if(g.measureText(q).width>mw&&l){o.push(l);l=w}else l=q}o.push(l);o.forEach((q,i)=>text(q,x,y+i*size*lh,size,c,al,0,wt));return o.length*size*lh}
const toS=(X,Y)=>[cam.ox+(X-cam.x)*cam.u,cam.wy-(Y-cam.y)*cam.u],toW=(x,y)=>[(x-cam.ox)/cam.u+cam.x,cam.y-(y-cam.wy)/cam.u];
function zone(x,y,w,h,f,o={}){const px=Math.max(0,(44-w)/2),py=Math.max(0,(44-h)/2);Z.push(Object.assign({x:x-px,y:y-py,w:w+px*2,h:h+py*2,f},o));return press&&press.zone&&press.zone.id===(o.id||'')&&o.id}
function button(id,x,y,w,h,label,f,o={}){const d=zone(x,y,w,h,f,{id});g.save();if(d){g.translate(x+w/2,y+h/2);g.scale(.95,.95);g.translate(-x-w/2,-y-h/2)}g.fillStyle='rgba(4,20,22,.45)';rr(g,x,y+3,w,h,h*.34);g.fill();g.fillStyle=o.c||P.red;rr(g,x,y,w,h,h*.34);g.fill();g.strokeStyle=o.e||P.gold;g.lineWidth=1.6;rr(g,x+3.5,y+3.5,w-7,h-7,h*.27);g.stroke();if(o.fl!==0&&w>110){flower(g,x+17,y+h/2,7.5,o.e||P.gold,P.cream,6);flower(g,x+w-17,y+h/2,7.5,o.e||P.gold,P.cream,6)}text(label,x+w/2,y+h/2+1,o.s||17,o.t||P.white,'center',w-(w>110?58:16));g.restore()}
function paper(x,y,w,h){g.fillStyle='rgba(3,18,20,.5)';rr(g,x+2,y+5,w,h,16);g.fill();g.fillStyle=P.cream;rr(g,x,y,w,h,16);g.fill();g.strokeStyle=P.red;g.lineWidth=2.5;rr(g,x+6,y+6,w-12,h-12,11);g.stroke();g.strokeStyle=P.gold;g.lineWidth=1;rr(g,x+10,y+10,w-20,h-20,8);g.stroke();for(const [a,b,q]of[[x+15,y+15,.785],[x+w-15,y+15,2.356],[x+15,y+h-15,-.785],[x+w-15,y+h-15,-2.356]]){tulip(g,a,b,q,13,P.red,P.rose);dab(g,a,b,q-1,15,5,P.leaf);dab(g,a,b,q+1,15,5,P.leaf)}}
function coil(x,y,r,c=P.cream){g.lineCap='round';for(let i=0;i<3;i++){g.strokeStyle=i%2?'#d9c49a':c;g.lineWidth=r*.24;g.beginPath();g.ellipse(x,y-r*.3+i*r*.3,r*.86,r*.46,0,0,TAU);g.stroke()}curve(g,c,r*.22,x+r*.8,y+r*.3,x+r*1.2,y+r*.9,x+r*.5,y+r*.95)}
function buttonPic(x,y,r,gold,spin=0){const c=gold?P.gold:P.red,s=Math.max(.25,Math.abs(Math.cos(spin)));g.save();g.translate(x,y);g.scale(s,1);dot(g,0,0,r,c);g.strokeStyle=gold?P.white:P.rose;g.lineWidth=r*.16;g.beginPath();g.arc(0,0,r*.74,0,TAU);g.stroke();for(const [a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])dot(g,a*r*.27,b*r*.27,r*.13,P.ink);g.restore()}
function shellPic(x,y,r,q){for(let i=-3;i<=3;i++)dab(g,x+i*r*.03,y+r*.55,-1.57+i*.3,r*1.25-Math.abs(i)*r*.06,r*.42,i%2?P.rose:P.cream);dot(g,x,y+r*.6,r*.2,P.gold);if(q>0)for(let i=0;i<3;i++){g.strokeStyle='rgba(178,211,166,'+(.55*q*(1-((now*.5+i/3)%1)))+')';g.lineWidth=1.6;g.beginPath();g.arc(x,y,r*(1+((now*.5+i/3)%1)*.9),-2.4,-.75);g.stroke()}}
function handPic(x,y,down,s=1){g.save();g.translate(x,y+(down?0:7));g.scale(s,s);g.fillStyle='rgba(3,18,20,.35)';g.beginPath();g.ellipse(9,30,15,20,-.3,0,TAU);g.fill();g.rotate(-.35);slab(g,-6,-2,11,30,5.5,P.white);slab(g,4,13,10,18,5,P.white);slab(g,12,15,9,17,4.5,P.white);slab(g,-6,17,27,22,9,P.white);dab(g,-5,26,-2.3,16,9,P.white);slab(g,-5,38,25,11,3,P.red);row(g,-1,43.5,16,43.5,4,1.6,P.gold);line(g,'#cbb99a',1.3,5,18,5,28);line(g,'#cbb99a',1.3,12.5,20,12.5,29);g.restore();if(down){g.strokeStyle=P.gold;g.lineWidth=2.5;g.beginPath();g.arc(x,y,13,0,TAU);g.stroke()}}

function measure(){W=Page.innerWidth;H=Page.innerHeight;const c=getComputedStyle($('probe'));T=parseFloat(c.paddingTop)||0;const b=parseFloat(c.paddingBottom)||0;Bt=H-b-(b>60?46:22);T+=6;const d=Math.min(cap,window.devicePixelRatio||1);if(d!==DPR){DPR=d;PICS.clear();for(const k in STRIP)delete STRIP[k];if(S)for(const f of S.river.f)f.pic=null}cvs.width=W*DPR;cvs.height=H*DPR;
 L0.w=W<700?Math.min(W,560):Math.min(W-24,2200);L0.x=(W-L0.w)/2;const uh=Bt-T;L0.cols=W<700?5:clamp(Math.floor((L0.w-76)/96),5,20);L0.rows=uh>=520&&W<700?2:1;L0.sh=L0.rows*62+8;L0.shy=Bt-L0.sh;L0.bar=L0.shy-50;L0.top=T+100;const area=L0.bar-L0.top;$('snd').style.right=L0.x+8+'px';BU=Math.round(clamp(Math.min((L0.w-16)/9,area/7.1),20,72));L0.wy=L0.top+area*.5+BU*1.25;place2()}
const L0={};
function place2(){if(scr==='ride'||scr==='after'){const l=S.start,w=l.length?wide(l):3,uh=Bt-T-50;const lo=l.length?Math.min(...l.map(o=>o[1])):3;RU=Math.round(clamp(Math.min(W/(Math.min(w,8)+6.7),uh/10),17,64));goal.u=RU;goal.ox=RU*(MID-lo)+(W>700?W*.16:10);goal.wy=T+50+uh*.6}else{goal.u=BU;goal.ox=W/2;goal.wy=L0.wy}}
function snapCam(){cam.u=goal.u;cam.ox=goal.ox;cam.wy=goal.wy}

function fill(c){g.fillStyle=c;g.fillRect(0,0,W,H)}
function strip(c,x,y,s=1){const w=c.W*s,h=c.H*s;let o=-(((x%w)+w)%w);for(;o<W;o+=w)g.drawImage(c,Math.round(o),y,w+.6,h)}
const landNow=()=>B.house&&scr!=='sea'?B.house.land:S&&S.mode==='ride'?S.land:view.land===null?Math.min(B.land,7):view.land,view={land:null};
/* sky, hills and banks */
function country(l,x,wy){const q=strips(l),L=q.L;fill(L.sky);const s=clamp((wy-T+30)/330,.72,1.5);
 for(let i=0;i<34;i++){const X=((i*157.3-x*2)%(W+40)+W+40)%(W+40)-20,Y=(i*73.7)%(Math.max(60,wy-150));if(i%5)dot(g,X,Y,1.7,mixc(L.sky,P.cream,.35));else flower(g,X,Y,6,mixc(L.sky,P.cream,.42),mixc(L.sky,P.gold,.5),6)}
 const sx=W*.76,sy=Math.max(T+118,wy-250*s-10),R=clamp(W*.085,30,52);for(let i=0;i<16;i++){const a=i/16*TAU+(calm?0:now*.03);dab(g,sx+Math.cos(a)*R*1.12,sy+Math.sin(a)*R*1.12,a,R*(i%2?.62:.38),R*.24,i%2?P.gold:P.red)}dot(g,sx,sy,R,l===5||l===3?P.cream:P.gold);flower(g,sx,sy,R*.82,P.red,P.rose,8,now*(calm?0:-.02));
 strip(q.far,x*5+l*90,wy-q.far.H*s*.94,s);for(let i=0;i<3;i++){const X=((i*230-x*7+(calm?0:now*14))%(W+160)+W+160)%(W+160)-80,Y=T+70+i*34+(calm?0:Math.sin(now*1.3+i)*6);if(Y<wy-160)birdy(X,Y,9,i)}strip(q.near,x*14+l*50,wy-q.near.H*s*.93,s)}
function birdy(x,y,r,i){const f=calm?.5:Math.sin(now*7+i*2);dab(g,x,y,-2.4-f*.5,r*1.9,r*.5,P.cream,.2);dab(g,x,y,-.7+f*.5,r*1.9,r*.5,P.cream,-.2);dab(g,x-r*.3,y,.1,r*1.1,r*.5,P.red)}
const _wy=[];function surface(){_wy.length=0;const st=W>800?9:6.5;for(let x=-st;x<=W+st*2;x+=st){const [X]=toW(x,0);_wy.push(x,toS(X,water(S,X))[1])}}
function waterPath(){g.beginPath();g.moveTo(_wy[0],_wy[1]);for(let i=2;i<_wy.length;i+=2)g.lineTo(_wy[i],_wy[i+1]);g.lineTo(W+20,H+5);g.lineTo(-20,H+5);g.closePath()}
function waterBack(l){const q=STRIP[l]||strips(l),L=q.L;surface();g.fillStyle=L.water;waterPath();g.fill();const y=Math.max(cam.wy+cam.u*2.2,Math.min(H-q.bed.H+20,cam.wy+190));g.save();waterPath();g.clip();strip(q.bed,cam.x*cam.u*.8,y);g.restore();g.fillStyle=L.deep;if(y+q.bed.H<H)g.fillRect(0,y+q.bed.H-1,W,H)}
function waterFront(l){const L=LOOK[l];g.globalAlpha=.4;g.fillStyle=mixc(L.water,P.sky,.12);waterPath();g.fill();g.globalAlpha=1;/* the crest: a row of single strokes that ride along */
 g.strokeStyle=mixc(L.water,P.cream,.8);g.lineWidth=2.6;g.lineJoin='round';g.beginPath();for(let i=0;i<_wy.length;i+=2)i?g.lineTo(_wy[i],_wy[i+1]):g.moveTo(_wy[i],_wy[i+1]);g.stroke();
 for(let r=0;r<4;r++){const gap=cam.u*(1.35+r*.35),off=((cam.x*cam.u*(1-r*.09)+(calm?0:now*9*(r+1)))%gap+gap)%gap,c=mixc(L.water,P.cream,[.7,.42,.26,.16][r]);for(let x=-off-gap;x<W+gap;x+=gap){const X=x+(r%2)*gap*.5,[wx]=toW(X,0),y=toS(wx,water(S,wx))[1]+cam.u*(.22+r*.42);dab(g,X,y,.12,gap*.55,cam.u*(.2-r*.025),c,-.13)}}}
/* the raft with its knots, and those who are on it */
function rope(k,o){const u=cam.u,n=k.n,vert=k.hz;
 const w=clamp(k.wear,0,1),l=clamp(k.load,0,1.4),m=n>1?2:1,sh=(l>.8&&!calm)?Math.sin(now*70+k.x*9)*u*.03*(l-.6):0,st=w<.34?2:w<.7?1:0,c=l>1?'#ff9c7d':l>.8?'#ffd79a':'#ecd6a4',L=u*.17;for(let i=0;i<m;i++){const q=m>1?(i-.5)*n*.56:0,X=(k.x-MID+(vert?q:0))*u,Y=-(k.y+(vert?0:q))*u;g.save();g.translate(X+sh,Y+sh);if(!vert)g.rotate(1.5708);
  for(let s=0;s<2;s++){const x=(s-.5)*u*.13,d=u*.035;if(s<st){for(const [c2,z]of[['rgba(30,18,14,.6)',.105],[c,.066-.014*l]]){g.strokeStyle=c2;g.lineWidth=u*z;g.lineCap='round';g.beginPath();g.moveTo(x-d,-L);g.lineTo(x+d,L);g.stroke()}}else for(const e of[-1,1])dab(g,x,L*e*.5,e*1.57-.5+s*.9,L*1.1,u*.055,P.rose,.3)}
  if(st===0){g.strokeStyle=P.rose;g.lineWidth=u*.03;g.beginPath();g.moveTo(-u*.05,-L);g.lineTo(u*.05,L);g.stroke()}
  if(k.dbl)for(const [c2,z]of[['rgba(30,18,14,.6)',.12],[P.gold,.08]]){g.strokeStyle=c2;g.lineWidth=u*z;g.beginPath();g.moveTo(-u*.17,0);g.lineTo(u*.17,0);g.stroke()}g.restore()}}
/* the raft with those who are on it */
function raft(){const [x,y]=toS(S.x,S.y),u=cam.u;g.save();g.translate(x,y);g.rotate(-S.a);const fam=()=>{if(!S.act.length||scr==='sea')return;const run=Math.abs(S.to-S.p)>.08,d=Math.sign(S.to-S.p),fear=S.mode==='ride'&&S.phase==='go'&&(Math.abs(S.a)>.42||S.wet>.5),yay=S.end==='home'||(S.cheer||0)>now;for(let i=0;i<3;i++){const px=(S.p-MID+(i-1)*.44)*u,h=S.ph;g.save();g.translate(px,-h*u);g.rotate(S.a*.75+(run?d*.16:0));const b=calm?0:Math.sin(now*3+i*2)*.02;doll(g,0,0,u*[1.02,1.12,.74][i]*(1+b),Object.assign({},WHO[[0,1,2][i]],{run:run?Math.sin(now*22+i*2):0,arms:fear||yay?.95+.05*Math.sin(now*14+i):run?.45:.12,mouth:fear?'o':0,look:run?d:S.mode==='ride'?.8:0}));g.restore()}};
 const back=S.act.filter(i=>!i.folk),folk=S.act.filter(i=>i.folk);for(const i of back)one(i,u);for(const k of S.knots)if(!k.off&&S.items[k.a].on&&S.items[k.b].on&&!S.items[k.a].folk&&!S.items[k.b].folk)rope(k);for(const i of folk)one(i,u);fam();
 for(const i of S.act)if(S.mode==='ride'&&ALL[i.id].use&&S.phase==='go'){const X=(i.c+i.w/2-MID)*u,Y=-(i.r+i.h)*u+4,t=ALL[i.id];if(i.cd<=0){const b=calm?0:Math.sin(now*4+i.c)*1.5;dab(g,X-4,Y-5+b,-1.57-.55,8,5,P.gold);dab(g,X,Y-5+b,-1.57,10,5,P.gold);dab(g,X+4,Y-5+b,-1.57+.55,8,5,P.gold)}else if(t.cd>2){g.strokeStyle='rgba(247,234,208,.75)';g.lineWidth=2.4;g.beginPath();g.arc(X,Y-5,5,-1.57,-1.57+TAU*(1-i.cd/t.cd));g.stroke()}}
 if(hold&&hold.o.on){const i=hold.o,X=(i.c+i.w/2-MID)*u,Y=-(i.r+i.h/2)*u;g.strokeStyle=P.red;g.lineWidth=5;g.beginPath();g.arc(X,Y,Math.max(24,u*.8),-1.57,-1.57+TAU*clamp((hold.t-.22)/.5,0,1));g.stroke()}
 g.restore()}
function one(i,u){g.save();g.translate((i.c+i.w/2-MID)*u,-(i.r+i.h/2)*u);const q=i.hit>0&&!calm?Math.sin(i.hit*60)*u*.03:0,p=i.pop?ease(clamp((now-i.pop)/.28,0,1)):1,s=p<1?1+.22*Math.sin(p*3.14):1;g.translate(q,q);g.scale(s,s*(i.act>.7?1.1-.1*Math.cos((1-i.act)*20):1));if(i.warm&&S.river.land===5)dot(g,0,0,u*.9,'rgba(238,150,60,.18)');thing2(g,i.id,u,i);if(i.ice>.05){g.globalAlpha=clamp(i.ice*1.3,.15,.75);slab(g,-i.w*u/2,-i.h*u/2,i.w*u,i.h*u*.4,5,P.white);for(let k=0;k<i.w*3;k++)dab(g,-i.w*u/2+(k+.5)*u/3,-i.h*u*.12,1.57,u*.4,u*.14,P.white);g.globalAlpha=1}g.restore()}
function thing2(c,id,u,o){const m=pic(id,BU,o),t=ALL[id],k=u/BU;c.drawImage(m,-(t.w/2+m.m)*u,-(t.h/2+m.m)*u,m.width/DPR*k,m.height/DPR*k)}
function bundle(x,y,r,a=0){g.save();g.translate(x,y);g.rotate(a);blob(g,P.red,[-r,r*.1,-r*.7,-r*.55,0,-r*.72,r*.7,-r*.55,r,r*.1,r*.6,r*.8,-r*.6,r*.8]);for(let i=0;i<4;i++)dot(g,-r*.6+i*r*.4,r*.35-(i%2)*r*.35,r*.11,P.cream);dab(g,0,-r*.62,-2.5,r*.85,r*.42,P.gold,.2);dab(g,0,-r*.62,-.64,r*.85,r*.42,P.gold,-.2);dot(g,0,-r*.62,r*.2,P.gold);g.restore()}
/* what the river brings. under: rocks and all behind the raft; else what lies in front */
function brought(front){const l=S.land||0,u=cam.u,x0=toW(-80,0)[0],x1=toW(W+90,0)[0],R=S.river;for(let i=S.lo;i<R.f.length;i++){const f=R.f[i];if(f.x>x1+8)break;if(f.gone&&!f.flee||f.x<x0-8)continue;const base=level(S,f.x);
  if(!front){if(f.k==='rock'){const c=obstacle(f,RU,l),[x,y]=toS(f.x,base),k=u/RU;g.drawImage(c,x-c.ox*u,y-c.oy*u,c.width/DPR*k,c.height/DPR*k);if(S.G.spot&&f.d<1){g.strokeStyle=P.gold;g.lineWidth=2;g.setLineDash([4,5]);g.beginPath();g.arc(x,y+f.d*u,u*.55,Math.PI,0);g.stroke();g.setLineDash([])}}
   else if(f.k==='roof'){const c=obstacle(f,RU,l),[x,y]=toS(f.x,base);g.drawImage(c,x-c.ox*u,y-c.oy*u,c.w*u,c.h*u);if(!f.got){g.save();g.translate(x,y-(f.y+1)*u);doll(g,0,0,u*1.05,Object.assign({},WHO[f.who%9],{arms:.75+.25*Math.sin(now*9),mouth:'o'}));g.restore();const n=near2(S,f.x,base+f.y+.8,S.G.reach);if(n)ring(x,y-(f.y+1.5)*u,u*.95)}}
   else if(f.k==='whirl'){const [x,y]=toS(f.x,base-.35);for(let k=0;k<4;k++){g.strokeStyle='rgba(247,234,208,'+(.5-k*.09)+')';g.lineWidth=2.6;g.beginPath();g.ellipse(x,y+k*u*.42,f.w*u*(.8-k*.18),u*(.3-k*.05),0,now*(calm?.5:5)+k,now*(calm?.5:5)+k+4.6);g.stroke()}}
   else if(f.k==='reeds')reeds(f,base,0)}
  else{if(f.k==='beam'){const c=obstacle(f,RU,l),[x,y]=toS(f.x,base);g.drawImage(c,x-c.ox*u,y-c.oy*u,c.w*u,c.h*u)}
   else if(f.k==='gate'){const c=obstacle(f,RU,l),[x,y]=toS(f.x,base+gateY(S,f));g.drawImage(c,x-c.ox*u,y-c.oy*u,c.w*u,c.h*u)}
   else if((f.k==='log'||f.k==='floe')&&!(f.slip&&f.k==='log'&&f.tired>2)){const c=obstacle(f,RU,l),[x,y]=toS(f.x,f.Y===undefined?water(S,f.x):f.Y);g.save();g.translate(x,y);if(f.k==='log')g.rotate((f.rot||0)*2);else g.rotate(Math.sin(now*1.5+f.w*9)*.04);if(f.slip)g.globalAlpha=.55;g.drawImage(c,-c.ox*u,-c.oy*u,c.w*u,c.h*u);g.restore()}
   else if(f.k==='reeds')reeds(f,base,1);
   else if(f.k==='bundle'){const [x,y]=toS(f.x,f.y?base+f.y:water(S,f.x)+.1),n=near2(S,f.x,base+f.y,S.G.reach);if(f.y){line(g,P.wood,3,x,y-u*.5,x+4,y-u*2.6);line(g,P.wood,4,x+4,y-u*2.6,x+u*1.4,y+u*(f.y+1));}if(n)ring(x,y,u*.85);bundle(x,y,u*.52,calm?0:Math.sin(now*2+f.x)*.13)}
   else if(f.k==='btn'&&!f.got){const [x,y]=toS(f.x,base+f.y);buttonPic(x,y+(calm?0:Math.sin(now*3+f.x)*2),u*(f.g?.36:.25),f.g,now*2.2+f.x)}
   else if(f.k==='croc'){if(f.flee){f.ft=(f.ft||0)+1/60;if(f.ft>1.4)continue}const y=water(S,f.x)-.25-(f.flee?f.ft*1.4:0)-(f.st===0?.42:0),[x,Y]=toS(f.x-(f.st===2?.75:0),y),s=u*(f.big?.95:.66);g.save();g.translate(x,Y);croc(g,s,{big:f.big,open:f.st===2?.12+.12*Math.sin(now*16):f.st===1?.5+.3*Math.sin(now*8):0});g.restore()}
  }}}
function ring(x,y,r){const p=calm?.5:.5+.5*Math.sin(now*6);g.strokeStyle='rgba(238,179,60,'+(.55+.45*p)+')';g.lineWidth=3;g.setLineDash([7,6]);g.lineDashOffset=-now*20;g.beginPath();g.arc(x,y,r+3*p,0,TAU);g.stroke();g.setLineDash([]);g.lineDashOffset=0}
function reeds(f,base,front){const u=cam.u,n=Math.ceil(f.w*1.6);for(let i=0;i<n;i++){if((i%2)!==front)continue;const X=f.x+i/n*f.w,[x,y]=toS(X,base);if(x<-40||x>W+40)continue;const near=Math.abs(X-S.x)<2.5?Math.sin(now*9+i)*.12:Math.sin(now*1.4+i)*.04;reed(g,x,y+u*(front?1.3:.6),u*(2.6+(i*37%10)/9)*(front?.92:1.15),front?'#6fae52':'#4b8743',near)}}
/* bits that fly */
function bit(x,y,o){if(parts2.length>(calm?40:170))return;parts2.push(Object.assign({x,y,vx:0,vy:0,t:0,l:.8,k:'drop',c:P.cream,r:.12,g:-9,a:0,w:0},o))}
function splash(X,q,Y){const n=calm?3:4+q*12|0;for(let i=0;i<n;i++)bit(X+(Math.random()-.5)*.8,Y===undefined?water(S,X):Y,{vx:(Math.random()-.5)*(2+q*3)+S.v*.5,vy:2+Math.random()*(2+q*3.4),r:.07+Math.random()*.08,c:Math.random()<.5?P.white:P.sky})}
function burst(X,Y,n,cs){for(let i=0;i<n;i++)bit(X,Y,{k:'petal',vx:(Math.random()-.5)*7,vy:Math.random()*6,g:-4,l:1.2,c:cs[i%cs.length],w:(Math.random()-.5)*9,r:.16})}
function say(X,Y,s,c=P.cream,z=17){const n=parts2.filter(p=>p.k==='text'&&p.t<.7).length;Y+=n*.75;bit(X,Y,{k:'text',s,c,z,vy:1.3,g:0,l:1.3})}
function bits(dt){for(const p of parts2){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt;const [x,y]=toS(p.x,p.y),u=cam.u,q=1-p.t/p.l;if(q<=0)continue;if(p.k==='text'){g.globalAlpha=Math.min(1,q*2.5);g.lineWidth=4;g.strokeStyle='rgba(8,32,31,.85)';g.font='700 '+p.z+'px '+FONT;g.textAlign='center';g.textBaseline='middle';const X=clamp(x,g.measureText(p.s).width/2+8,W-g.measureText(p.s).width/2-8);g.lineJoin='round';g.strokeText(p.s,X,y);text(p.s,X,y,p.z,p.c);g.globalAlpha=1}else if(p.k==='petal')dab(g,x,y,p.a,u*.4*q+2,u*.2*q+1,p.c,.2);else if(p.k==='note'){g.globalAlpha=q;dot(g,x,y,u*.15,p.c);line(g,p.c,2,x+u*.13,y,x+u*.13,y-u*.45,x+u*.35,y-u*.35);g.globalAlpha=1}else if(p.k==='puff'){g.globalAlpha=q*.7;dot(g,x,y,u*(.2+p.t*.8),p.c);g.globalAlpha=1}else if(p.k==='wind'){g.globalAlpha=Math.min(1,q*2)*.8;dab(g,x,y,p.vx>0?Math.PI:0,u*1.4,u*.12,p.c,.12);g.globalAlpha=1}else dab(g,x,y,Math.atan2(p.vy,-p.vx),u*p.r*3,u*p.r*1.5*Math.min(1,q*2),p.c)}parts2=parts2.filter(p=>p.t<p.l)}
/* ---------- playing it ---------- */
const KEY='anything-that-floats-1';
function save(){try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}}
function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}try{B=mend(o)}catch(e){B=freshBook()}if(!o)B.seed=1+(Math.random()*1e9|0);muted=!!B.mute}
const learn=k=>{if(!B.seen[k]){B.seen[k]=1;save()}};
const landB=()=>B.house?B.house.land:view.land===null?Math.min(B.land,7):view.land;
/* the raft at rest, after every change: it keeps its lean and then finds its new one */
function calmRaft(keep){const o=S;S=setup(B,'calm');S.river.land=landB();if(keep&&o&&o.mode==='calm'){S.a=o.a;S.w=o.w;S.y=o.y;S.vy=o.vy;S.t=o.t;S.ph=o.ph;for(const i of S.items){const q=o.items.find(z=>z.id===i.id);if(q)i.pop=q.pop}}else if(S.act.length)for(let i=0;i<200;i++)step(S)}
function toBuild(){scr='build';sel=null;card=null;ropeMode=false;hold=null;msg=null;parts2=[];if(S)for(const f of S.river.f)f.pic=null;S=null;calmRaft();cam.x=0;cam.y=0;measure();snapCam();idle=0;bigText={s:B.house?B.house.n:LAND[landB()].n,q:B.house?'House number '+(B.houses+1):LAND[landB()].say,t:0};save()}
function shelfList(){const have=owned(B).filter(k=>!B.raft.some(q=>q[0]===k)&&k!==sel);const v=k=>(B.fresh.includes(k)?-100:0)+(ALL[k].folk?50:0)+Object.keys(ALL).indexOf(k);return owned(B).filter(k=>!B.raft.some(q=>q[0]===k)).sort((a,b)=>v(a)-v(b))}
const perPage=()=>L0.cols*L0.rows,slot=i=>{const ax=pages()>1?30:8,cw=(L0.w-ax*2)/L0.cols;return[L0.x+ax+cw*(i%L0.cols+.5),L0.shy+36+(i/L0.cols|0)*62,cw]},pages=()=>Math.max(1,Math.ceil(shelfList().length/perPage()));
function pickUp(id){if(!B.raft.length){const p=places([],id)[0];if(tie(B,id,p[0],p[1])){tied(id);learn('first')}return}
 if(sel===id){sel=null;SND.tap();return}sel=id;SND.pick();ropeMode=false;B.fresh=B.fresh.filter(k=>k!==id)}
function tied(id){sel=null;calmRaft(true);const i=S.items.find(z=>z.id===id);if(i)i.pop=now;S.vy-=.5+ALL[id].kg*.12;SND.tie(B.raft.length);const [x,y]=place(S,i.c+i.w/2,i.r);splash(x,.25+ALL[id].kg*.08);for(const p of S.pairs){const q=PAIR[p];if(q[0]===id||q[1]===id){say(x,y+i.h+.9,q[2],P.gold,18);SND.pair();burst(x,y+i.h/2,12,[P.red,P.gold,P.rose])}}page=Math.min(page,pages()-1);save()}
function canTie(id){return ALL[id].folk?B.raft.filter(q=>ALL[q[0]].folk).length<seatsFor(B):ropeUsed(B)<ropeOf(B)}
function noRope(id){SND.no();coilHit=now+.5;const p=ALL[id].folk;msg={s:p?(seatsFor(B)>1?'Only '+seatsFor(B)+' passengers for now':'One passenger for now'):'No rope left. Take something off.',t:0}}
function putAt(x,y){if(!sel)return false;const id=sel,t=ALL[id],[lx,ly]=local(x,y);let b=null,d=1e9;for(const p of places(B.raft,id)){const q=Math.hypot(Math.max(0,Math.abs(lx-p[0]-t.w/2)-t.w*.2),Math.max(0,Math.abs(ly-p[1]-t.h/2)-t.h*.2));if(q<d){d=q;b=p}}if(!b||d>1.25)return false;if(!canTie(id)){noRope(id);return true}if(tie(B,id,b[0],b[1])){tied(id);learn('place')}return true}
const local=(x,y)=>{const [X,Y]=toW(x,y),c=Math.cos(S.a),s=Math.sin(S.a),a=X-S.x,b=Y-S.y;return[a*c+b*s+MID,-a*s+b*c]};
const itemAt=(x,y,m=0)=>{if(!S.act.length)return null;const [lx,ly]=local(x,y);let b=null,d=m+.001;for(const i of S.act){const q=Math.hypot(Math.max(0,i.c-lx,lx-i.c-i.w),Math.max(0,i.r-ly,ly-i.r-i.h));if(q<d||q===0&&i.folk){d=q;b=i}}return b};
function go(){if(scr!=='build'||!B.raft.length)return;learn('go');sel=null;ropeMode=false;const o=S;S=setup(B,'ride',{land:landB()});if(o){S.a=o.a;S.y=o.y;S.ph=o.ph}scr='ride';still=false;place2();cam.x=S.x;cam.y=S.y*0;SND.go();splash(S.x+3,.6);bigText=null;idle=0;warnLock=0;hold=null;save()}
/* ---------- what happened ---------- */
let btnRun=0,creakAt=0;
function happen(){for(const e of S.ev){if(e.k==='btn'){btnRun=(S.t-(S.lastB||-9)<.9?btnRun+1:0);S.lastB=S.t;e.g?SND.gold():SND.btn(btnRun);burst(e.x,e.y,e.g?14:3,[e.g?P.gold:P.red,P.cream]);if(e.g)say(e.x,e.y+.6,'+10',P.gold,20)}
 else if(e.k==='bump'){SND.bump(e.q);if(!calm)shake=Math.max(shake,e.q*7);const [x,y]=place(S,e.i.c+e.i.w,e.i.r+.2);splash(x,e.q)}
 else if(e.k==='snap'){SND.snap();shake=calm?0:9;for(let i=0;i<8;i++)bit(e.x,e.y,{k:'petal',vx:(Math.random()-.5)*7,vy:Math.random()*5,c:P.cream,w:9,r:.12})}
 else if(e.k==='loose'){if(e.why==='let'){SND.off();splash(e.x,.6)}else{splash(e.x,.9);if(e.id!=='seal')say(e.x,e.y+1.2,'The '+ALL[e.id].n.replace(/^The |^Grandmother's |^A /,'').split(',')[0].toLowerCase()+'!',P.rose,18)}}
 else if(e.k==='back'){SND.back();e.o.pop=now;const [x,y]=place(S,e.o.c+.5,e.o.r+.5);burst(x,y,10,[P.leaf,P.cream]);S.cheer=now+1.2}
 else if(e.k==='hook'){SND.hook();burst(e.x,e.y,16,[P.red,P.gold,P.rose,P.leaf]);say(e.x,e.y+.8,'Got it!',P.gold,20);S.cheer=now+1.4}
 else if(e.k==='guest'){SND.hook();say(e.x,e.y+1,'Thank you!',P.gold,19);S.cheer=now+1.2;const i=S.act.find(z=>z.id==='guest'&&!z.pop);if(i)i.pop=now}
 else if(e.k==='drop'){SND.splash(e.q);for(let i=0;i<3;i++)splash(S.x+i*1.4,.8*e.q);S.v+=.6}
 else if(e.k==='swell')SND.splash(.3);else if(e.k==='croc'){SND.croc();say(e.x-1,.9,e.big?'GRANDFATHER':'Snap!',P.mint,e.big?21:16)}
 else if(e.k==='bite'){SND.bite();shake=calm?0:8;e.o.hit=.5}else if(e.k==='flee'){SND.flee();splash(e.x,.7)}else if(e.k==='angry')say(S.x+2,2,'He is listening…',P.mint,18)
 else if(e.k==='melt'){SND.melt();for(let i=0;i<8;i++)bit(e.x+(Math.random()-.5)*2,e.y,{k:'puff',c:P.white,vy:1.5,g:0,l:.9})}
 else if(e.k==='lay')SND.btn(4);
 else if(e.k==='use')used(e)
 else if(e.k==='wreck'){SND.wreck();SND.splash(1);for(let i=0;i<6;i++)splash(S.x+(i-3)*.8,1);endRide()}
 else if(e.k==='home'){SND.home();burst(S.x,S.y+2,40,[P.red,P.gold,P.rose,P.leaf,P.cream]);endRide()}}
 S.ev.length=0;if(S.mode==='ride'&&S.phase==='go'&&S.load>.82&&S.t>creakAt){creakAt=S.t+.28;SND.creak(Math.min(1,S.load-.8))}}
function used(e){const o=e.o,[x,y]=place(S,o.c+o.w/2,o.r+o.h),w=e.what;if(w==='loud'){SND.loud(o.id);for(let i=0;i<6;i++)bit(x,y,{k:'note',vx:(Math.random()-.5)*5,vy:1.5+Math.random()*2,g:0,l:1.3,c:[P.gold,P.cream,P.rose][i%3]})}else if(w==='blow'){SND.blow();for(let i=0;i<9;i++)bit(x+Math.random()*3,y+Math.random()*1.5,{k:'wind',vx:7+Math.random()*4,g:0,l:.9,c:P.cream})}else if(w==='sail'||w==='open')SND.open();else if(w==='hop'){SND.hop();for(let i=0;i<9;i++)bit(x,y,{k:'puff',vx:(Math.random()-.5)*2,vy:2+Math.random()*2,g:0,c:P.cream,l:1})}else SND[w]&&SND[w]();if(w==='tea')for(let i=0;i<4;i++)bit(x,y,{k:'puff',vy:1.5,vx:Math.random()-.5,g:0,c:P.mint});if(w==='mend')burst(x,y,12,[P.cream,P.gold])}
function endRide(){save();card={t:0,open:[],k:'end'};hold=null;press=null;scr='after';idle=0;S.act.forEach(i=>i.bite=0)}
/* ---------- the shelf and the raft being built ---------- */
function drawBuild(){const l=landB();country(l,0,cam.wy);home(l);waterBack(l);
 /* the rope to the post */
 if(S.act.length){const right=Math.max(...S.act.map(i=>i.c+i.w)),[a,b]=place(S,right,.5),[x,y]=toS(a,b),px=L0.x+L0.w-64;curve(g,P.cream,3,x,y,(x+px)/2,Math.max(y,L0.bar)+4,px,L0.bar+8)}
 if(!S.act.length)for(let i=0;i<3;i++){const u=cam.u,q=calm?0:Math.sin(now*2.4+i*2)*.02;doll(g,W/2+(i-1)*u*.62+(i>1?u*.1:0),cam.wy+u*.12,u*[1.25,1.4,.92][i]*(1+q),Object.assign({},WHO[i],{arms:i===2?.6+.35*Math.sin(now*6):.15}))}
 raft();waterFront(l);bits(1/60);lit();top2();if(l===6&&!B.house)slips();shelf();
 const n=B.raft.length;if(n){const d=B.seen.go?0:Math.sin(now*5)*2;button('go',L0.x+L0.w-128,L0.bar+(calm||n<2?0:d),122,44,'Let go!',go,{c:P.red,s:19})}
 if(bigText&&sel)bigText.t=Math.max(bigText.t,3.2);if(bigText){bigText.t+=1/60;const a=Math.min(1,bigText.t*3,(3.6-bigText.t)*2);if(a<=0)bigText=null;else{g.globalAlpha=a;title(bigText.s,bigText.q,T+(L0.rows>1?128:112)+(l===6&&!B.house?54:0),W);g.globalAlpha=1}}}
function title(s,q,y,mw){g.lineJoin='round';const z=Math.min(32,W*.078);g.font='700 '+z+'px '+FONT;let w=g.measureText(s).width;if(q){g.font='500 15px '+FONT;w=Math.max(w,g.measureText(q).width-24)}w=Math.min(W-84,w);g.fillStyle='rgba(8,32,31,.72)';rr(g,W/2-w/2-30,y-z*.75,w+60,z*(q?2.25:1.5),18);g.fill();text(s,W/2,y,z,P.cream,'center',W-60);if(q)text(q,W/2,y+z*.95,15,P.gold,'center',W-60,500);flower(g,W/2-w/2-16,y,9,P.red,P.rose,6);flower(g,W/2+w/2+16,y,9,P.red,P.rose,6)}
function home(l){const u=clamp(cam.wy-L0.top,130,330),x=W*.5,y=cam.wy+14,w=u*.86,h=u*.6;g.save();g.translate(x,y);slab(g,w*.24,-h-w*.42,w*.07,w*.36,2,P.brown);slab(g,w*.225,-h-w*.44,w*.1,w*.035,2,P.cream);house(g,0,0,w,h,P.cream,P.plum,{});flower(g,0,-h-w*.2,w*.085,P.red,P.rose,8);for(const q of[-1,1]){sprig(g,q*w*.1,-h-w*.16,q>0?-.05:3.19,w*.24,P.mint,3)}const gone=B.raft.some(o=>o[0]==='door');slab(g,-w*.105,-h*.5,w*.21,h*.52,3,gone?P.ink:P.red,0);if(!gone){flower(g,0,-h*.3,w*.05,P.cream,P.gold,6);dot(g,w*.07,-h*.18,2.5,P.gold)}for(let i=0;i<9;i++)tulip(g,-w*.45+i*w*.112,-h*.98,1.57,w*.045,P.red,P.rose);for(let i=0;i<3;i++){const t=((now*.25+i/3)%1);if(!calm){g.globalAlpha=(1-t)*.4;dot(g,w*.275+Math.sin(t*5+i)*7,-h-w*.52-t*50,5+t*11,P.cream);g.globalAlpha=1}}g.restore()}
/* where the thing could go */
function lit(){if(!sel||!S.act.length)return;const t=ALL[sel],u=cam.u,[x,y]=toS(S.x,S.y),ps=places(B.raft,sel),cells=new Set();for(const p of ps)for(const c of cellsOf(sel,p[0],p[1]))cells.add(c[0]*100+c[1]+50);const ok=canTie(sel);g.save();g.translate(x,y);g.rotate(-S.a);const p=calm?.6:.5+.35*Math.sin(now*5);for(const c of cells){const a=Math.floor(c/100),b=c-a*100-50,X=(a-MID)*u,Y=-(b+1)*u;g.globalAlpha=.2+.18*p;slab(g,X+2,Y+2,u-4,u-4,u*.2,ok?P.gold:P.grey);g.globalAlpha=.85;g.strokeStyle=ok?P.gold:P.grey;g.lineWidth=1.8;rr(g,X+2,Y+2,u-4,u-4,u*.2);g.stroke();for(const [q,w]of[[.5,.36],[.5,.64],[.36,.5],[.64,.5]])dot(g,X+q*u,Y+w*u,u*.05,ok?P.gold:P.grey);g.globalAlpha=1}g.restore()}
function top2(){const x=L0.x+8,y=T,w=L0.w-16;
 zone(x,y,44,44,()=>{SND.shell(.25+landB()/7*.75);msg={s:['Very, very quietly: the sea.','It says shhh.','A little louder today.','There are gulls in it now.','It says shhh, and means it.','Cold in there.','You could nearly swim in it.','You don\'t need the shell any more.'][landB()],t:0};learn('shell')},{id:'shell'});shellPic(x+22,y+20,16,.35+landB()/8);
 /* the river as a ribbon: eight flowers and the sea */
 const mx=x+52,mw=w-52-52;zone(mx,y,mw,44,()=>{SND.tap();card={k:'map',at:landB(),page:B.house?1:0};scr='panel'},{id:'map'});ribbon(mx+4,y+22,mw-8,-1);
 const y2=y+50,free=ropeOf(B)-ropeUsed(B),bump=coilHit>now?Math.sin(now*60)*3:0;
 const d=zone(x+bump,y2,86,42,()=>{if(!B.raft.length)return;ropeMode=!ropeMode;sel=null;SND.tap()},{id:'coil'});pill(x+bump,y2,86,42,ropeMode?P.gold:'rgba(8,32,31,.72)');coil(x+22+bump,y2+20,12,ropeMode?P.dark:P.cream);text(free+'',x+60+bump,y2+22,22,ropeMode?P.dark:free?P.cream:P.rose);
 const pr=PRICE(B.bought),can=B.btn>=pr&&!B.house;zone(x+92,y2,B.house?84:148,42,()=>{if(B.house)return;if(buyRope(B)){SND.gold();coilHit=now+.3;save()}else{SND.no();msg={s:pr+' buttons for more rope',t:0}}},{id:'buy'});pill(x+92,y2,B.house?84:148,42,can?'#2f6f4a':'rgba(8,32,31,.72)');buttonPic(x+110,y2+21,10,1);text(B.btn+'',x+126,y2+22,18,P.cream,'left',44);if(!B.house){coil(x+184,y2+19,8);text('+1',x+199,y2+14,13,P.cream,'left');text(pr+'',x+199,y2+30,13,can?P.gold:'#ffb3a3','left')}
 const bx=x+w-42;zone(bx,y2,42,42,()=>{SND.tap();card={k:'book',page:0};scr='panel'},{id:'book'});pill(bx,y2,42,42,'rgba(8,32,31,.72)');slab(g,bx+10,y2+9,22,25,3,P.red,0);slab(g,bx+13,y2+12,16,19,1,P.cream,0);flower(g,bx+21,y2+21,5.5,P.red,P.gold,6);if(B.house){zone(bx-52,y2,46,42,()=>{leaveHouse(B);SND.tap();toBuild()},{id:'home'});pill(bx-52,y2,46,42,'rgba(8,32,31,.72)');house(g,bx-29,y2+33,20,12,P.cream,P.red)}
 if(msg){msg.t+=1/60;const a=Math.min(1,msg.t*6,(2.8-msg.t)*2);if(a<=0)msg=null;else{g.globalAlpha=a;g.font='700 16px '+FONT;const mw2=Math.min(W-24,g.measureText(msg.s).width+34),my=L0.bar-34;pill(W/2-mw2/2,my,mw2,30,P.ink);text(msg.s,W/2,my+16,16,P.cream,'center',mw2-20);g.globalAlpha=1}}
 if(B.weak&&S.act.length){const k=weakKnot();if(k){const [a,b]=place(S,k.x,k.y),[X,Y]=toS(a,b),q=calm?.7:.5+.5*Math.sin(now*4);g.globalAlpha=.45+.5*q;g.strokeStyle=P.red;g.lineWidth=3;g.beginPath();g.arc(X,Y,cam.u*.42+2*q,0,TAU);g.stroke();g.globalAlpha=1}}
 if(ropeMode)knotMode()}
/* the knot that went first last time, while it is still there and still single */
const weakKnot=()=>S.knots.find(k=>!k.dbl&&kkey(S.items[k.a].id,S.items[k.b].id)===B.weak);
function pill(x,y,w,h,c){g.fillStyle=c;rr(g,x,y,w,h,h*.36);g.fill();g.strokeStyle='rgba(247,234,208,.28)';g.lineWidth=1.2;rr(g,x+2.5,y+2.5,w-5,h-5,h*.3);g.stroke()}
/* the raft marker sits on the ribbon. p: how far along this stretch, or -1 */
function ribbon(x,y,w,p){const at=S&&S.mode==='ride'?S.land:landB(),X=i=>x+8+i*(w-22)/8,Y=q=>y+Math.sin(q*1.9)*5;g.strokeStyle=P.sky;g.lineWidth=7;g.lineCap='round';g.beginPath();for(let i=0;i<=48;i++){const q=i/6;i?g.lineTo(X(q),Y(q)):g.moveTo(X(q),Y(q))}g.globalAlpha=.4;g.stroke();g.globalAlpha=1;for(let i=0;i<8;i++){const done=B.far[i]>=1;if(done)flower(g,X(i),Y(i),7,P.red,P.rose,6);else dot(g,X(i),Y(i),i<=B.land?5:3.4,i<=B.land?P.gold:P.grey)}for(let i=0;i<3;i++)dab(g,X(8)-9+i*7,Y(8),-.6,11,5,P.cream,.4);const q=at+(p<0?0:p);bird(g,X(q),Y(q)-11,7,P.gold,P.red)}
function knotMode(){const [x,y]=toS(S.x,S.y),u=cam.u;for(const k of S.knots){const a=S.items[k.a],b=S.items[k.b];if(a.folk||b.folk)continue;const [px,py]=place(S,k.x,k.y),[X,Y]=toS(px,py),key=kkey(a.id,b.id);ring(X,Y,Math.min(15,u*.36));zone(X-16,Y-16,32,32,()=>{const r=double(B,key);if(r===0){SND.no();coilHit=now+.5;msg={s:'No rope left',t:0}}else{r>0?SND.tie(4):SND.off();k.dbl=r>0?1:0;learn('dbl')}save()},{id:'k'+key,knot:1})}}
function shelf(){const x=L0.x,w=L0.w,y=L0.shy,h=L0.sh,l=shelfList(),n=perPage(),pn=pages();page=clamp(page,0,pn-1);
 g.fillStyle='#5b3222';rr(g,x+3,y,w-6,h,14);g.fill();g.fillStyle='#74432b';rr(g,x+7,y+4,w-14,h-8,11);g.fill();for(let r=0;r<L0.rows;r++){line(g,P.gold,3,x+(pages()>1?36:14),y+62+r*62,x+w-(pages()>1?36:14),y+62+r*62)}
 for(let i=0,q=Math.round(w/43);i<q;i++)dab(g,x+w*(i+.5)/q-7,y+2,0,15,5,i%2?P.red:P.leaf,.1);
 const more=pn>1,ax=more?30:8,cw=(w-ax*2)/L0.cols;if(more){for(const q of[-1,1]){const on=page+q>=0&&page+q<pn,X=q<0?x+4:x+w-34;zone(X-(q<0?4:10),y,44,h,()=>{turn(q)},{id:'pg'+q});g.globalAlpha=on?1:.25;dab(g,X+15-q*7,y+h/2,q>0?0:Math.PI,17,18,P.gold);g.globalAlpha=1}}
 l.slice(page*n,page*n+n).forEach((id,i)=>{const t=ALL[id],X=slot(i)[0],Y=slot(i)[1],s=Math.min((cw-10)/t.w,46/t.h,34),d=zone(X-cw/2,Y-32,cw,60,()=>pickUp(id),{id:'s'+id,down:1}),on=sel===id,free=canTie(id);if(on){g.fillStyle='rgba(238,179,60,.4)';rr(g,X-Math.min(cw,96)/2+2,Y-29,Math.min(cw,96)-4,56,10);g.fill()}g.globalAlpha=free||on?1:.5;g.save();g.translate(X,Y+22-t.h*s/2-(on&&!calm?3+Math.sin(now*7)*3:0));if(d)g.scale(.92,.92);thing2(g,id,s,{});g.restore();g.globalAlpha=1;if(B.fresh.includes(id)){flower(g,X+Math.min(cw,90)/2-13,Y-21,8,P.red,P.white,6,now)}});
 /* what is still out there, as dark shapes in the places that are free */
 if(page===pn-1&&!B.house){const k=l.length-page*n,un=FIND.concat(MEET).filter(q=>!B.have.includes(q)&&ALL[q].s<=landB()).slice(0,Math.min(3,n-k));un.forEach((id,j)=>{const i=k+j,t=ALL[id],X=slot(i)[0],Y=slot(i)[1],s=Math.min((cw-10)/t.w,46/t.h,34);g.save();g.translate(X,Y+22-t.h*s/2);thing2(g,id,s,{sil:1});g.restore();text('?',X,Y+22-t.h*s/2,16,P.gold)})}
 if(more)for(let i=0;i<pn;i++)dot(g,x+w/2+(i-(pn-1)/2)*11,y+h-1,i===page?3.6:2.3,i===page?P.cream:P.gold);
 const id=sel||(press&&press.zone&&press.zone.id&&press.zone.id[0]==='s'&&ALL[press.zone.id.slice(1)]?press.zone.id.slice(1):null);if(id)plaque(id)}
function plaque(id){const t=ALL[id],x=L0.x+6,y=L0.bar-2,w=Math.min(420,L0.w-(B.raft.length?142:12));pill(x,y,w,46,P.ink);text(t.n,x+12,y+14,16,P.cream,'left',w-88);text(t.say,x+12,y+33,13,P.gold,'left',w-24,500);/* how heavy, how much it carries */const X=x+w-74;dot(g,X,y+15,5,P.grey);dab(g,X,y+10,-1.57,5,3,P.grey);text(t.kg.toFixed(0)<1?'½':t.kg.toFixed(0),X+9,y+14,14,P.cream,'left');dab(g,X+34,y+18,-1.57,13,9,P.sky);text(t.fl<.8?'½':t.fl.toFixed(0),X+44,y+14,14,P.cream,'left')}
function turn(q){const n=clamp(page+q,0,pages()-1);if(n!==page){page=n;SND.wood()}}
function slips(){const f=forms(B),y=L0.top-2;f.forEach((i,n)=>{const ok=B.raft.length&&FORM[i].t(B.raft),w=Math.min(230,(L0.w-28)/3),x=W/2-w*1.5-6+n*(w+6);g.save();g.translate(x+w/2,y+20);g.rotate((n-1)*.02);g.fillStyle=P.cream;rr(g,-w/2,-20,w,42,4);g.fill();const s=wrap(FORM[i].n,-6,-7,12.5,P.ink,w-30,'center',1.12,700);if(ok){line(g,'#2f7a45',4,w/2-20,5,w/2-15,11,w/2-7,-3)}else{g.strokeStyle=P.red;g.lineWidth=2.5;g.beginPath();g.arc(w/2-13,3,7,0,TAU);g.stroke()}g.restore()})}
/* ---------- on the river ---------- */
function drawRide(dt){const l=S.land,sx=shake>.2?(Math.random()-.5)*shake:0,sy=shake>.2?(Math.random()-.5)*shake:0;shake*=.86;g.save();g.translate(sx,sy);country(l,cam.x,cam.wy+(cam.y-level(S,S.x))*cam.u*.5);waterBack(l);brought(0);for(const d of S.drift){const [x,y]=toS(d.x,d.y);g.save();g.translate(x,y);g.rotate(-d.a);thing2(g,d.o.id,cam.u,d.o);g.restore();if(scr==='ride'&&!d.gone&&near2(S,d.x,d.y,S.G.reach+.6))ring(x,y,cam.u*(.5+Math.max(d.o.w,d.o.h)*.45))}
 raft();brought(1);waterFront(l);if(S.wind&&!calm&&Math.random()<Math.abs(S.wind)*.6){const X=toW(S.wind>0?-20:W+20,0)[0];bit(X,S.y+1+Math.random()*6,{k:'wind',vx:S.wind>0?13:-9,g:0,l:1.6,c:P.cream})}bits(dt);
 if(l===4){g.globalAlpha=S.G.light?.25:.95;g.drawImage(mist(),W*.42,cam.wy-cam.u*11,W*.6,cam.u*17);g.globalAlpha=1;whisper()}
 g.restore();if(S.slow>0){g.fillStyle='rgba(238,179,60,.10)';g.fillRect(0,0,W,H)}if(scr==='ride')hud()}
let _mist=null;function mist(){if(_mist)return _mist;const c=_mist=cv(200,200),q=c.getContext('2d');let a=q.createLinearGradient(0,0,200,0);a.addColorStop(0,'rgba(140,176,150,0)');a.addColorStop(.75,'rgba(140,176,150,.9)');a.addColorStop(1,'rgba(150,184,158,1)');q.fillStyle=a;q.fillRect(0,0,200,200);q.globalCompositeOperation='destination-in';a=q.createLinearGradient(0,0,0,200);a.addColorStop(0,'rgba(0,0,0,0)');a.addColorStop(.4,'rgba(0,0,0,1)');a.addColorStop(.75,'rgba(0,0,0,.9)');a.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=a;q.fillRect(0,0,200,200);return c}
function whisper(){let f=null;for(let i=S.lo;i<S.river.f.length;i++){const q=S.river.f[i];if(q.gone||q.x<S.x+5||q.k==='btn'||q.k==='bundle')continue;f=q;break}if(!f||f.x>S.x+13)return;const w={rock:'a stone, a stone',croc:f.big?'grandfather':'teeth, teeth',log:'wood is coming',reeds:'come in, come in'}[f.k];if(!w)return;const a=.55+.35*Math.sin(now*3);g.globalAlpha=a;g.save();g.translate(W-14,cam.wy-cam.u*4.4);g.font='500 19px '+FONT;const ww=g.measureText(w).width;pill(-ww-12,Math.sin(now*2)*4-17,ww+24,33,'rgba(8,32,31,.78)');text(w,0,Math.sin(now*2)*4,19,P.cream,'right',W*.6,500);g.restore();g.globalAlpha=1}
function hud(){const hg=g.createLinearGradient(0,0,0,T+96);hg.addColorStop(0,'rgba(8,32,31,.9)');hg.addColorStop(.75,'rgba(8,32,31,.72)');hg.addColorStop(1,'rgba(8,32,31,0)');g.fillStyle=hg;g.fillRect(0,0,W,T+96);const x=L0.x+8,w=L0.w-16;ribbon(x+6,T+24,w-66,clamp(S.x/S.len,0,1)*.98);const l=S.land,b=B.house?0:B.far[l];/* this stretch, with the best so far */const y=T+56,bw=w-110;g.lineCap='round';line(g,'rgba(8,32,31,.6)',9,x+8,y,x+8+bw,y);if(b>0&&b<1){line(g,P.rose,3,x+8+bw*b,y-7,x+8+bw*b,y+7)}line(g,P.gold,5,x+8,y,x+8+bw*clamp(S.x/S.len,0,1),y);flower(g,x+8+bw,y,8,P.red,P.rose,7);buttonPic(x+w-82,y,9,1);text(S.btn+'',x+w-68,y+1,18,P.cream,'left',60);
 /* who sees far shows what comes next */
 if(S.G.spot)for(let i=S.lo;i<S.river.f.length;i++){const f=S.river.f[i];if(f.x<toW(W,0)[0]||f.gone)continue;if(!['rock','beam','gate','croc','log','floe','wave','drop','whirl'].includes(f.k))continue;if(f.x>S.x+22)break;const Y=cam.wy-cam.u*3.2,X=W-28;pill(X-22,Y-22,44,44,P.ink);const c=f.k==='wave'||f.k==='drop'||f.k==='whirl'?0:1;if(f.k==='rock')stone(g,X,Y+13,30,f.s||0);else if(f.k==='croc'){dab(g,X-13,Y,0,28,14,P.leaf);dot(g,X-6,Y-4,2.5,P.cream)}else if(f.k==='log')dot(g,X,Y,11,P.wood);else if(f.k==='floe')slab(g,X-14,Y-5,28,11,4,P.white);else if(c){line(g,P.gold,7,X-12,Y-9,X+12,Y-9);line(g,P.gold,5,X,Y-9,X,Y+11)}else for(let k=0;k<3;k++)dab(g,X-14+k*9,Y+3,-.7,14,7,P.sky,.4);break}
 if(S.wet>.3){for(let i=0;i<3;i++){const on=S.wet>i*.8+.3;dab(g,W/2-22+i*22,T+84,1.57,-18,13,on?P.sky:'rgba(8,32,31,.5)')}}}
/* ---------- the drawn hand: shows a move once, when it is needed ---------- */
function teach(){hand=null;const tap=Math.sin(now*4.2)>0;if(still)return;if(scr==='build'&&!card){if(idle<(sel&&!B.seen.place?.5:1.7))return;if(!B.raft.length){const i=shelfList().indexOf('tub');if(!B.seen.first&&page===0&&i>=0&&i<perPage()){hand=[slot(i)[0]-4,slot(i)[1],tap]}return}
  if(sel&&!B.seen.place){const p=best(sel);if(p){const t=ALL[sel],[a,b]=place(S,p[0]+t.w/2,p[1]+t.h/2),[x,y]=toS(a,b);hand=[x,y,tap]}return}if(B.raft.length===1&&!B.seen.place&&!sel){const l=shelfList(),i=l.indexOf('door')>=0?l.indexOf('door'):0;if(i<perPage())hand=[slot(i)[0],slot(i)[1],tap];return}
  if(B.weak&&!B.seen.dbl&&!sel&&ropeOf(B)>ropeUsed(B)){const k=weakKnot();if(k){if(!ropeMode)hand=[L0.x+34,T+74,tap];else{const [a,b]=place(S,k.x,k.y),[x,y]=toS(a,b);hand=[x,y,tap]}return}}
  if(B.raft.length>=2&&!B.seen.go)hand=[L0.x+L0.w-66,L0.bar+20,tap];return}
 if(scr!=='ride'||S.phase!=='go')return;const f=S.river.f.find(q=>q.k==='bundle'&&!q.got&&!q.gone&&Math.abs(q.x-S.x)<9&&near2(S,q.x,level(S,q.x)+q.y,S.G.reach));if(f&&!B.seen.hook){const [x,y]=toS(f.x,level(S,f.x)+f.y);hand=[x+4,y+6,tap,'slow'];return}
 const d=S.drift.find(q=>near2(S,q.x,q.y,S.G.reach+.6));if(d&&!B.seen.fish){const [x,y]=toS(d.x,d.y);hand=[x+4,y+6,tap,'slow'];return}
 const r=S.river.f.find(q=>q.k==='roof'&&!q.got&&Math.abs(q.x-S.x)<8&&near2(S,q.x,level(S,q.x)+q.y+.8,S.G.reach));if(r&&!B.seen.roof){const [x,y]=toS(r.x,level(S,r.x)+r.y+1.4);hand=[x,y,tap,'slow'];return}
 if(!B.seen.slide&&S.t>1&&idle>1){const k=Math.sin(now*2.6);hand=[clamp(cam.ox,W*.2+58,W*.8-58)+k*W*.2,cam.wy+cam.u*2.4,true,'slide'];return}
 const bit2=S.act.find(i=>i.bite);const lo=S.act.find(i=>ALL[i.id].use==='loud'&&i.cd<=0);if(bit2&&!B.seen.scare&&lo){const [a,b]=place(S,lo.c+lo.w/2,lo.r+lo.h/2),[x,y]=toS(a,b);hand=[x,y,tap,'slow'];return}if(bit2&&!B.seen.untie&&!lo&&S.act.length>2){const [a,b]=place(S,bit2.c+bit2.w/2,bit2.r+bit2.h/2),[x,y]=toS(a,b);hand=[x,y,true,'hold'];return}
 if(!B.seen.use&&B.rides>=1&&S.t>6){const o=S.act.find(i=>ALL[i.id].use&&i.cd<=0);if(o){const [a,b]=place(S,o.c+o.w/2,o.r+o.h/2),[x,y]=toS(a,b);hand=[x,y,tap]}}}
function best(id){const t=ALL[id],p=places(B.raft,id);p.sort((a,b)=>Math.abs(a[1])*5+Math.abs(a[0]+t.w/2-MID)-Math.abs(b[1])*5-Math.abs(b[0]+t.w/2-MID));return p[0]}
/* ---------- cards ---------- */
function drawEnd(dt){drawRide(dt);card.t+=dt;if(card.t<.9)return;const w=Math.min(W-20,400),avail=Bt-T-4,win=S.end==='home',np=S.prizes.length;let h=win?368:326;if(B.house||S.miles!==undefined)h=win?300:250;h=Math.min(h,avail);const sc=1,x=(W-w)/2,y=T+Math.max(0,(avail-h)*.35),p=ease((card.t-.9)*3.2);g.save();g.translate(0,(1-p)*30);g.globalAlpha=p;paper(x,y,w,h);const tight=h<350,cx=W/2;let Y=y+34;
 text(win?S.name:S.why==='over'?'Over she goes':S.why==='stuck'?'Stuck fast':'Down she goes',cx,Y,26,P.red,'center',w-60);Y+=26;
 if(win){text(S.sea?'has reached the sea.':S.miles!==undefined?'made it all the way.':'made it past '+LAND[S.land].big+'.',cx,Y,15,P.ink,'center',w-50,500);Y+=16}
 else{const bw=w-84,b=x+42;Y+=6;line(g,'#d8c79f',10,b,Y,b+bw,Y);const pb=clamp((card.t-1.1)*1.6,0,1)*S.far;line(g,P.sky,8,b,Y,b+bw*pb,Y);flower(g,b+bw,Y,10,P.red,P.rose,7);bird(g,b+bw*pb,Y-13,9,P.gold,P.red);Y+=20;text(S.record?'Farther than ever: '+Math.round(S.far*100)+' of 100':Math.round(S.far*100)+' of 100'+(S.miles===undefined&&B.tries[S.land]>1&&B.tries[S.land]<6?'. The river has gone down a little.':''),cx,Y,14,P.ink,'center',w-50,500);Y+=8}
 /* the bundles */
 if(np){const s=Math.min(86,(w-50)/np),yy=Y+50;S.prizes.forEach((q,i)=>{const X=cx+(i-(np-1)/2)*s,o=card.open[i];if(!o){zone(X-s/2,yy-42,s,84,()=>{card.open[i]=now;learn('open');const t=q.k==='thing'||q.k==='folk';SND.open2(t);cardBits(X,yy)},{id:'pz'+i});const j=calm?0:Math.sin(now*5+i*1.7)*.09;ring(X,yy,32);bundle(X,yy+4,25,j)}else{const e=ease((now-o)*4),k=1+.25*Math.sin(e*3.14);g.save();g.translate(X,yy-4);g.scale(k*e,k*e);if(q.id){const t=ALL[q.id],z=Math.min(60/t.w,54/t.h,46);thing2(g,q.id,z,{})}else if(q.k==='rope')coil(0,0,22,'#c9a86a');else{buttonPic(-8,4,15,1);buttonPic(11,-6,12,0)}g.restore();text(q.id?ALL[q.id].n:q.k==='rope'?'More rope':q.n+' buttons',X,yy+36,13,P.ink,'center',s-2)}});Y+=100}
 if(np&&!B.seen.open&&card.t>2&&!card.open.some(Boolean))handPic(cx-(np-1)/2*Math.min(86,(w-50)/np)+6,Y-44,Math.sin(now*4.2)>0);const lines=[];if(!win&&S.broke){const q=S.broke.split('|').map(k=>ALL[k].n.toLowerCase());lines.push(['k','First to go: '+q[0]+' and '+q[1]])}if(S.gain)lines.push(['b',(S.gain-S.btn>0?S.btn+' buttons, '+(S.gain-S.btn)+' from the neighbors':S.gain+' buttons')]);if(S.caught)lines.push(['b',(S.hooked===1?'The bundle: ':S.hooked+' bundles: ')+S.caught+' buttons']);if(S.newRope)lines.push(['r','One more rope, from the landing']);for(const i of S.newDares)lines.push(['d',DARE[S.land][i].n+' (+15)']);for(const i of S.newPairs)lines.push(['p',PAIR[i][2]+': '+ALL[PAIR[i][0]].n.toLowerCase()+' and '+ALL[PAIR[i][1]].n.toLowerCase()]);
 const by=y+h-62,room=Math.max(1,Math.floor((by-Y-2)/20));lines.slice(0,room).forEach((q,i)=>{const yy=Y+10+i*20,X=x+30;if(q[0]==='b')buttonPic(X,yy,7,1);if(q[0]==='r')coil(X,yy-1,6,'#c9a86a');if(q[0]==='k'){dab(g,X-1,yy,-2.6,10,4,P.red,.3);dab(g,X+1,yy,.5,10,4,P.red,.3)}if(q[0]==='d')flower(g,X,yy,8,P.red,P.rose,6);if(q[0]==='p'){dot(g,X-4,yy,4.5,P.leaf);dot(g,X+4,yy,4.5,P.gold)}text(q[1],X+15,yy+1,14,P.ink,'left',w-70,500)});if(lines.length>room)text('and '+(lines.length-room)+' more',x+w-26,by-8,13,P.brown,'right');
 button('next',cx-(w-80)/2,by,w-80,46,S.sea?'Smell that?':win?(S.miles!==undefined?'Another house':S.first?'On to '+LAND[Math.min(7,S.land+1)].n:'Back to the raft'):'Tie her up again',nextAfter,{c:win?'#2f7a57':P.red,s:18});g.restore()}
let cardP=[];function cardBits(x,y){for(let i=0;i<(calm?5:18);i++)cardP.push({x,y,vx:(Math.random()-.5)*260,vy:-60-Math.random()*200,t:0,c:[P.red,P.gold,P.rose,P.leaf][i%4]})}
function drawCardBits(dt){for(const p of cardP){p.t+=dt;p.vy+=460*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;dab(g,p.x,p.y,p.t*7,13*(1-p.t),7*(1-p.t),p.c,.2)}cardP=cardP.filter(p=>p.t<1)}
function nextAfter(){SND.tap();const s=S;if(s.sea){view.land=null;startSea();return}if(s.miles!==undefined&&s.end==='home'){leaveHouse(B);save();toBuild();card={k:'map',at:landB(),page:1};scr='panel';return}if(s.end==='home'&&s.first)view.land=null;toBuild()}
function panelBox(){const w=Math.min(W-16,W<700?430:680),h=Math.min(Bt-T-2,W<700?560:500);return[(W-w)/2,T+(Bt-T-h)*.4,w,h]}
function closeX(x,y,w){zone(x+2,y+2,46,46,closePanel,{id:'x'});dot(g,x+25,y+25,20,P.cream);dot(g,x+25,y+25,14,P.red);line(g,P.white,3,x+20,y+20,x+30,y+30);line(g,P.white,3,x+30,y+20,x+20,y+30)}
function closePanel(){SND.tap();card=null;if(landB()!==S.river.land||!S.act.length!==!B.raft.length)toBuild();else scr='build';idle=0}
function pagesDots(x,y,n,p,f){for(let i=0;i<n;i++)dot(g,x+(i-(n-1)/2)*15,y,i===p?5:3.2,i===p?P.red:'#c9b48a');zone(x-n*7.5-66,y-22,58,44,()=>f(-1),{id:'pl'});zone(x+n*7.5+8,y-22,58,44,()=>f(1),{id:'pr'});g.globalAlpha=p>0?1:.25;dab(g,x-n*7.5-28,y,Math.PI,18,17,P.red);g.globalAlpha=p<n-1?1:.25;dab(g,x+n*7.5+28,y,0,18,17,P.red);g.globalAlpha=1}
function turnPanel(q){if(!card)return;const n=card.k==='map'?(B.won?2:1):bookPages();const p=clamp(card.page+q,0,n-1);if(p!==card.page){card.page=p;SND.wood()}}
function drawPanel(){drawBuildBack();const [x,y,w,h]=panelBox();zone(0,0,W,H,closePanel,{id:'out'});zone(x,y,w,h,()=>{},{id:'paper'});paper(x,y,w,h);if(card.k==='map')card.page===1?houses(x,y,w,h):mapPage(x,y,w,h);else bookPage(x,y,w,h);if(card)closeX(x,y,w)}
function drawBuildBack(){const l=landB();country(l,0,cam.wy);home(l);waterBack(l);raft();waterFront(l);g.fillStyle='rgba(5,24,26,.5)';g.fillRect(0,0,W,H);Z=[]}
function mapPage(x,y,w,h){text('The river',x+w/2,y+28,22,P.red);const rows=2,cw=(w-32)/4,ch=Math.min(98,(h-196)/2),at=card.at;for(let i=0;i<8;i++){const r=i/4|0,c=r?3-i%4:i%4,X=x+16+cw*(c+.5),Y=y+48+ch*(r+.5),on=i<=B.land,q=(B.dares[i]||[]);if(i<7){const r2=(i+1)/4|0,c2=r2?3-(i+1)%4:(i+1)%4,X2=x+16+cw*(c2+.5),Y2=y+48+ch*(r2+.5);line(g,i<B.land?P.sky:'#d8c79f',6,X+(c2>c?22:c2<c?-22:0),Y-8+(r2>r?24:0),X2-(c2>c?22:c2<c?-22:0),Y2-8-(r2>r?24:0))}
  if(on)zone(X-cw/2,Y-ch/2,cw,ch,()=>{card.at=i;SND.tap()},{id:'m'+i});if(at===i){g.fillStyle='rgba(238,179,60,.35)';rr(g,X-cw/2+2,Y-ch/2+2,cw-4,ch-4,10);g.fill()}for(let k=0;k<4;k++){const a=k*1.571-1.571;dab(g,X+Math.cos(a)*15,Y-8+Math.sin(a)*15,a+Math.PI,13,12,q.includes(k)?P.red:on?'#e3cf9f':'#e9dcbb')}dot(g,X,Y-8,6,B.far[i]>=1?P.gold:on?P.leaf:'#d8c79f');text(on?LAND[i].n:'?',X,Y+ch/2-12,12.5,P.ink,'center',cw-6,on?700:500)}
 let Y=y+56+ch*2;const L=LAND[at];text(L.n,x+w/2,Y+8,18,P.red,'center',w-40);const d=B.dares[at]||[],lh=Math.min(24,(y+h-66-Y-20)/4);DARE[at].forEach((q,i)=>{const yy=Y+30+i*lh;d.includes(i)?flower(g,x+32,yy,8,P.red,P.rose,6):(g.strokeStyle='#b99c66',g.lineWidth=2,g.beginPath(),g.arc(x+32,yy,6.5,0,TAU),g.stroke());text(q.n,x+48,yy+1,14.5,P.ink,'left',w-80,500)});
 button('goto',x+w/2-(B.won?w/2-24:90),y+h-58,B.won?w/2-32:180,44,at===landB()&&!B.house?'Here':'Go there',()=>{SND.tap();leaveHouse(B);view.land=at===Math.min(B.land,7)?null:at;toBuild()},{c:'#2f7a57',fl:0});if(B.won)button('hs',x+w/2+8,y+h-58,w/2-32,44,'Other houses',()=>{card.page=1;SND.wood()},{fl:0})}
function houses(x,y,w,h){text('Other houses',x+w/2,y+28,22,P.red);text('Only what is in them. A new river each time.',x+w/2,y+50,13.5,P.ink,'center',w-60,500);const n=7,cols=2,rows=4,ch=Math.min(92,(h-130)/rows),cw=(w-32)/2;for(let i=0;i<8;i++){const X=x+16+(i%2)*cw,Y=y+62+(i/2|0)*ch,rnd=i>=6,H0=rnd?null:HOUSE[i],nm=rnd?(i===6?'Any house':'The sea again'):H0.n,D2=zone(X+3,Y+2,cw-6,ch-5,()=>{if(i===7){startSea();return}SND.open2(1);newHouse(B,rnd?6:i);view.land=null;save();toBuild()},{id:'h'+i});g.fillStyle=D2?'#e9cf8f':'#efdcb2';rr(g,X+3,Y+2,cw-6,ch-5,10);g.fill();if(i===7)shellPic(X+cw/2,Y+ch*.38,ch*.24,1);else if(rnd){for(let k=0;k<3;k++)house(g,X+cw/2+(k-1)*30,Y+ch*.6,24,14,[P.rose,P.white,P.mint][k],P.red)}else H0.has.slice(0,4).forEach((k,j)=>{const t=ALL[k],z=Math.min((cw-20)/4/t.w,ch*.42/t.h,22);g.save();g.translate(X+10+(cw-20)/4*(j+.5),Y+ch*.36);thing2(g,k,z,{});g.restore()});text(nm,X+cw/2,Y+ch-17,13.5,P.ink,'center',cw-16)}
 button('mp',x+w/2-80,y+h-56,160,44,'The river',()=>{card.page=0;SND.wood()},{c:'#2f7a57',fl:0})}
const bookPages=()=>Math.max(1,Math.ceil(B.album.length/4))+2;
function mini(r,x,y,mw,mh){const a=Math.min(...r.map(o=>o[1])),b=Math.max(...r.map(o=>o[1]+ALL[o[0]].w)),c=Math.min(...r.map(o=>o[2])),d=top(r),u=Math.min(mw/(b-a),mh/(d-c),22);for(const o of r){const t=ALL[o[0]];g.save();g.translate(x+(o[1]+t.w/2-(a+b)/2)*u,y-(o[2]+t.h/2-(c+d)/2)*u);thing2(g,o[0],u,{});g.restore()}}
function bookPage(x,y,w,h){const np=bookPages(),ap=np-2,p=card.page;const cx=x+w/2;if(p<ap){text('Boats that made it',cx,y+28,21,P.red,'center',w-100);const l=B.album.slice().reverse().slice(p*4,p*4+4),cw=(w-32)/2,ch=(h-100)/2;if(!l.length){wrap('Every boat that gets somewhere is painted in here.',cx,y+h*.45,17,P.ink,w-90)}l.forEach((q,i)=>{const X=x+16+(i%2)*cw,Y=y+46+(i/2|0)*ch,ok=!B.house&&q.r.every(o=>B.have.includes(o[0]))&&q.r.filter(o=>!ALL[o[0]].folk).length<=B.rope,d=ok&&zone(X+3,Y+3,cw-6,ch-6,()=>{B.raft=q.r.map(o=>o.slice());B.dbl=[];tidy(B);SND.tie(5);learn('again');toBuild()},{id:'al'+i});g.fillStyle=d?'#cfe0c0':LOOK[q.l%8].sky;rr(g,X+4,Y+4,cw-8,ch-30,8);g.fill();g.fillStyle=LOOK[q.l%8].a;g.fillRect(X+4,Y+ch*.62,cw-8,ch-30-ch*.62+4);mini(q.r,X+cw/2,Y+(ch-26)/2,cw-24,ch-46);text(q.n,X+cw/2,Y+ch-15,13,P.ink,'center',cw-10)})}
 else{const o=(p-ap)*12;text('Who gets on with whom',cx,y+28,20,P.red,'center',w-100);const rh=(h-96)/6,cw=(w-32)/2;for(let i=0;i<12;i++){const q=PAIR[o+i];if(!q)break;const f=B.pairs.includes(o+i),X=x+16+(i%2)*cw,Y=y+44+(i/2|0)*rh;g.fillStyle=f?'#efdcb2':'#f0e4c8';rr(g,X+3,Y+2,cw-6,rh-4,8);g.fill();q.slice(0,2).forEach((k,j)=>{const know=B.have.includes(k),t=ALL[k],z=Math.min(34/t.w,(rh-26)/t.h,26),XX=X+cw*(.28+j*.44),YY=Y+(rh-18)/2;if(f||know&&j===0){g.save();g.translate(XX,YY);thing2(g,k,z,{});g.restore()}else text('?',XX,YY,22,'#b99c66')});text(f?q[2]:'and…',X+cw/2,f?Y+rh-12:Y+(rh-18)/2,12.5,f?P.ink:'#957a4a','center',cw-12)}}
 pagesDots(cx,y+h-28,np,p,turnPanel)}
/* ---------- the sea ---------- */
let sea=null;
const ROOMS=[['door',0,0],['rug',-2.4,.0],['table',-3.4,0],['chair',-1.6,0],['stove',-4.4,0],['kettle',-4.4,2],['wardrobe',3.5,0],['clock',2.2,0],['shelf',5.2,0],['piano',-6.2,0],['lamp',-6,2],['dresser',7,0],['mirror',7,1],['gramo',7.9,1],['tub',9.4,0],['line',-9,1.4],['cage',5.2,2],['ladder',11,0],['mattress',-8.8,0],['pumpkin',-11.4,0],['privy',13,0],['horse',1.2,0],['cello',-7.7,0],['brolly',2.4,2.1]];
/* the house without walls: three rows on the sand, tall things at the back, small ones on top of others */
function startSea(){const have=ROOMS.filter(o=>B.have.includes(o[0])),base=have.filter(o=>o[2]<1).slice(0,11).map(o=>o[0]),on=have.filter(o=>o[2]>=1).slice(0,4).map(o=>o[0]);if(!base.length)base.push('tub');base.sort((a,b)=>ALL[b].h-ALL[a].h);const tot=base.reduce((a,k)=>a+ALL[k].w+.5,2.5),rows=W>H*1.2?tot>12?2:1:tot>16?3:tot>8?2:1,rw=tot/rows,l=[];let r=0,x=0,w=0;const wd=[0,0,0];
 for(const k of base){if(x>rw*.86&&r<rows-1){r++;x=0}l.push({id:k,r,x:x+ALL[k].w/2,y:0});x+=ALL[k].w+.5;wd[r]=x}
 for(const k of on){const u=l.find(o=>o.y===0&&!o.used&&['table','dresser','piano','shelf','stove','safe','tub'].includes(o.id));if(u){u.used=1;l.push({id:k,r:u.r,x:u.x,y:ALL[u.id].h})}}
 const bedx=wd[rows-1]+1;wd[rows-1]+=2.4;w=Math.max(...wd);for(const o of l)o.x+=(w-wd[o.r])/2;sea={l,w,rows,bedx:bedx+(w-wd[rows-1])/2,t:0,n:0,at:[],bed:0};scr='sea';card=null;parts2=[];sel=null;SND.shell(1);B.won=1;save();cam.y=0}
function drawSea(dt){const q=sea;q.t+=dt;const L=LOOK[7],sf=clamp((Bt-T-420)/200,0,1),hz=T+(Bt-T)*(.27+.09*sf),by=T+(Bt-T)*(.36+.14*sf),u=clamp(Math.min((W-30)/Math.max(q.w,7),(Bt-60-by)/(q.rows*2.3+1.35)),12,80),k=calm?0:now;fill('#17506b');const sx=W*.5,R=Math.min(W*.15,84);for(let i=0;i<20;i++){const a=i/20*TAU+k*.03;dab(g,sx+Math.cos(a)*R*1.15,hz-20+Math.sin(a)*R*1.15,a,R*(i%2?.8:.45),R*.22,i%2?P.gold:P.red)}dot(g,sx,hz-20,R,P.gold);flower(g,sx,hz-20,R*.8,P.red,P.rose,9);for(let i=0;i<6;i++)birdy(((i*97+k*(12+i*3))%(W+80))-40,T+60+i*23+Math.sin(k+i)*7,8+i%3*3,i);
 g.fillStyle='#0f4560';g.fillRect(0,hz,W,H-hz);for(let r=0;r<9;r++){const y=hz+8+r*(by-hz-30)/9,gap=30+r*7,c=mixc('#0f4560',P.cream,.25+.5*((r%3)/3));for(let x=-gap+((k*(6+r*2.5)*(r%2?1:-1))%gap);x<W+gap;x+=gap)dab(g,x,y+Math.sin(k*1.4+x*.02+r)*3,.1,gap*.55,4+r*.9,c,-.16)}
 g.fillStyle='#e8c88c';g.beginPath();g.moveTo(-5,by-10);for(let i=0;i<=12;i++)g.lineTo(i/12*W,by-10+Math.sin(i*1.3)*5+Math.sin(k*.8)*3);g.lineTo(W+5,H+5);g.lineTo(-5,H+5);g.fill();g.strokeStyle=P.cream;g.lineWidth=4;g.beginPath();for(let i=0;i<=12;i++)g.lineTo(i/12*W,by-10+Math.sin(i*1.3)*5+Math.sin(k*.8)*3);g.stroke();for(let i=0;i<40;i++){const x=(i*83)%W,y=by+34+(i*47)%Math.max(20,H-by-30);i%4?dab(g,x,y,i,9,3,'#cfa765'):flower(g,x,y,6,P.red,P.cream,6)}
 const X0=W/2-q.w*u/2,G0=by+2.5*u,GR=r=>G0+r*u*2.3,GB=GR(q.rows-1);
 q.l.forEach((o,i)=>{if(i>=q.n){return}const t=ALL[o.id],e=ease((q.t-q.at[i])*2.4),x=X0+o.x*u,y=GR(o.r)-(o.y+t.h/2)*u;g.save();g.translate(x,mix(y-140,y,e));g.rotate((1-e)*.7);thing2(g,o.id,u,{});g.restore()});
 const bx=X0+q.bedx*u;if(q.bed){const e=ease((q.t-q.bed)*1.6);g.save();g.translate(bx,mix(GB-u/2-150,GB-u*.5,e));thing2(g,'bed',u,{});g.restore()}
 for(let i=0;i<3;i++){const home=X0+q.w*u*(.2+i*.27),x=q.bed?mix(home,bx+(i-1)*u*.95-u*1.3*(i<1?1:0),ease((q.t-q.bed-1)*.6)):home+Math.sin(k*.9+i*2)*u*1.2;doll(g,x,GB+u*.95,u*[1.25,1.38,.9][i],Object.assign({},WHO[i],{run:q.bed?0:Math.sin(k*9+i),arms:q.n<q.l.length?.8:.15}))}
 const next=q.n<q.l.length?q.l[q.n].id:q.bed?null:'bed';if(next&&q.t>1.4){const t=ALL[next],Y=T+84,z=Math.min(64/t.w,60/t.h,46);ring(W/2,Y,48);dot(g,W/2,Y,44,'rgba(8,32,31,.55)');g.save();g.translate(W/2,Y+(calm?0:Math.sin(now*3)*4));thing2(g,next,z,{});g.restore();if(idle>2.2)handPic(W/2+8,Y+14,Math.sin(now*4.2)>0);zone(0,T+46,W,Bt-T-46,()=>{if(q.n<q.l.length){q.at[q.n]=q.t;q.n++;SND.wood();setTimeout(()=>SND.tie(q.n),200)}else{q.bed=q.t;SND.home();learn('sea')}},{id:'sea'})}
 if(q.bed&&q.t-q.bed>2.2){const a=ease((q.t-q.bed-2.2)*.9);g.globalAlpha=a;const y=T+(W<600?70:40);g.fillStyle='rgba(8,32,31,.93)';rr(g,W/2-Math.min(W/2-10,190),y-24,Math.min(W-20,380),86,16);g.fill();text('Anything That Floats',W/2,y,25,P.cream,'center',W-50);wrap('They never did put up walls. '+B.rides+(B.rides===1?' ride, ':' rides, ')+B.wrecks+(B.wrecks===1?' wreck, ':' wrecks, ')+B.have.length+' things and friends, and one very good view.',W/2,y+27,14.5,P.gold,Math.min(W-50,340));g.globalAlpha=1;if(q.t-q.bed>4){button('aft',W/2-105,Bt-50,210,46,'What the others had',()=>{SND.tap();sea=null;view.land=null;toBuild();card={k:'map',at:7,page:1};scr='panel'},{c:'#2f7a57',s:17})}}
}
/* ---------- touch ---------- */
function down(e){if(e.target!==cvs||press)return;if(e.button)return;wake();idle=0;const x=e.clientX,y=e.clientY;const was=still;still=false;try{cvs.setPointerCapture(e.pointerId)}catch(q){}press={id:e.pointerId,x,y,px:x,t:performance.now(),z:null,moved:0,zone:null};if(was&&scr==='ride'){press.wake=1}
 let z=null;for(let i=Z.length-1;i>=0;i--){const q=Z[i];if(x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h){if(q.knot&&z){if(Math.hypot(x-q.x-q.w/2,y-q.y-q.h/2)<Math.hypot(x-z.x-z.w/2,y-z.y-z.h/2))z=q;continue}if(z)break;z=q;if(!q.knot)break}}if(z){press.zone=z;return}
 if(scr==='ride'&&S.phase==='go'){press.p0=S.to;const o=itemAt(x,y,.35);press.item=o;press.at=S.t;if(o)hold={o,t:0}}}
function move(e){if(!press||e.pointerId!==press.id)return;const x=e.clientX,y=e.clientY,dx=x-press.x,dy=y-press.y,t=performance.now()-press.t;if(!press.moved&&t<250&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(dx)){letGo(false);return}
 if(Math.abs(dx)>9&&!press.moved){press.moved=1;press.x0=x;hold=null}
 if(press.moved){if(scr==='ride'&&S.phase==='go'&&!press.zone){lean(S,press.p0+(x-press.x)/cam.u*1.25);if(Math.abs(dx)>26)learn('slide')}else if((scr==='build'||scr==='panel')&&!press.turned&&Math.abs(dx)>42&&(scr==='panel'||press.y>L0.shy)){press.turned=1;scr==='panel'?turnPanel(dx<0?1:-1):turn(dx<0?1:-1);press.zone=null}}}
function up(e){if(!press||e.pointerId!==press.id)return;const p=press,x=e.clientX,y=e.clientY;press=null;hold=null;if(p.turned)return;/* a finger that went up or down was on its way out, not tapping */if(Math.abs(y-p.y)>16)return;if(p.zone){const z=p.zone;if(x>=z.x-10&&x<=z.x+z.w+10&&y>=z.y-12&&y<=z.y+z.h+12)z.f();return}if(p.moved)return;
 if(scr==='build'){if(ropeMode){ropeMode=false;SND.tap();return}if(sel){if(putAt(x,y))return;sel=null;SND.tap();return}const o=itemAt(x,y,.2);if(o){const ids=untieAt(B,o.id);SND.off();calmRaft(true);const [X]=toW(x,y);splash(X,.4);save();if(B.raft.length)sel=o.id;const i=shelfList().indexOf(o.id);if(i>=0)page=i/perPage()|0}return}
 if(scr==='ride'&&S.phase==='go'&&!p.wake)tapRide(x,y)}
function tapRide(x,y){let b=null,d=46;for(const q of S.drift){const [X,Y]=toS(q.x,q.y),z=Math.hypot(X-x,Y-y);if(z<d+cam.u*.4){d=z;b=()=>{if(fish(S,q)){learn('fish');return 1}}}}for(let i=S.lo;i<S.river.f.length;i++){const f=S.river.f[i];if(f.x>S.x+16)break;if((f.k!=='bundle'&&f.k!=='roof')||f.got||f.gone)continue;const [X,Y]=toS(f.x,level(S,f.x)+f.y+(f.k==='roof'?1.4:0)),z=Math.hypot(X-x,Y-y);if(z<d){d=z;b=()=>{if(hook(S,f)){learn(f.k==='roof'?'roof':'hook');return 1}say(f.x,level(S,f.x)+f.y+1,'Too far',P.cream,15);return 1}}}
 if(b&&b())return;const o=itemAt(x,y,.45);if(o){if(use(S,o)){learn('use');if(ALL[o.id].use==='loud')learn('scare')}else{o.hit=.2;SND.wood()}}}
function letGo(){if(press)press.zone=null;press=null;hold=null}
function cancel(e){if(!press||e.pointerId!==press.id)return;letGo();if(scr==='ride')still=true}
addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cvs.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- keys, for a laptop ---------- */
const held={};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='m'||k==='M'){setMute(!muted);return}if(e.target===$('snd')&&(k==='Enter'||k===' '))return;wake();idle=0;if(['ArrowLeft','ArrowRight',' ','Enter'].includes(k))e.preventDefault();if(still){still=false;return}
 if(scr==='ride'){if(k==='ArrowLeft'||k==='ArrowRight'||k==='a'||k==='d'){held[k]=1;learn('slide')}if(!e.repeat&&(k===' '||k==='Enter')){const f=S.river.f.find(q=>(q.k==='bundle'||q.k==='roof')&&!q.got&&!q.gone&&Math.abs(q.x-S.x)<14&&near2(S,q.x,level(S,q.x)+q.y+(q.k==='roof'?.8:0),S.G.reach));if(f&&hook(S,f)){learn(f.k==='roof'?'roof':'hook');return}for(const d of S.drift)if(fish(S,d)){learn('fish');return}}if(/^[1-9]$/.test(k)&&!e.repeat){const o=S.act.filter(i=>ALL[i.id].use)[+k-1];if(o&&use(S,o))learn('use')}return}
 if(e.repeat)return;if(k==='Escape'&&scr==='panel'){closePanel();return}if(scr==='panel'&&(k==='ArrowLeft'||k==='ArrowRight')){turnPanel(k==='ArrowLeft'?-1:1);return}
 if(scr==='build'){if(k==='ArrowLeft')turn(-1);if(k==='ArrowRight')turn(1);if(k==='Escape'){sel=null;ropeMode=false}if(k==='Enter'||k===' '){if(sel&&B.raft.length){const id=sel,p=best(id);if(p){if(!canTie(id))noRope(id);else if(tie(B,id,p[0],p[1])){tied(id);learn('place')}}}else if(B.raft.length)go();else{const l=shelfList();pickUp(l.includes('tub')?'tub':l.find(k=>!ALL[k].folk)||l[0])}}if(/^[1-9]$/.test(k)){const id=shelfList()[page*perPage()+ +k-1];if(id)pickUp(id)}}
 else if((scr==='after'||scr==='sea')&&(k==='Enter'||k===' ')){const z=Z.find(q=>/^pz/.test(q.id))||Z[Z.length-1];if(z)z.f()}});
addEventListener('keyup',e=>{delete held[e.key]});addEventListener('blur',()=>{for(const k in held)delete held[k]});
/* ---------- sound switch, leaving and coming back ---------- */
const snd=$('snd');function setMute(m){muted=!!m;B.mute=muted?1:0;if(out)out.gain.value=muted?0:.8;snd.setAttribute('aria-pressed',muted?'false':'true');snd.classList.toggle('off',muted);save()}
snd.addEventListener('click',()=>{wake();setMute(!muted)});
let raf=0,last=0,acc=0,slowF=0;
function pause(){hidden=true;save();if(raf){cancelAnimationFrame(raf);raf=0}letGo();if(scr==='ride'&&S&&S.phase==='go')still=true;if(AC&&AC.state==='running')AC.suspend()}
function resume(){hidden=false;if(AC&&AC.state==='suspended')AC.resume();if(!raf){last=0;raf=requestAnimationFrame(frame)}}
addEventListener('pagehide',pause);addEventListener('pageshow',()=>{if(!document.hidden)resume()});document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('resize',()=>{measure();snapCam()});
const rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;if(rm){calm=rm.matches;const f=()=>{calm=rm.matches};rm.addEventListener?rm.addEventListener('change',f):rm.addListener(f)}
function frame(t){raf=requestAnimationFrame(frame);if(!last)last=t;let dt=Math.min(.05,(t-last)/1000);const real=t-last;last=t;if(real>27&&real<200)slowF++;else slowF=Math.max(0,slowF-.5);if(slowF>90&&cap>1){cap=cap>1.5?1.5:1;slowF=0;measure()}tick(dt);draw(dt)}
/* everything that moves on by itself */
function tick(dt){now+=dt;idle+=dt;if(!S)return;music(scr==='ride'&&!still?'ride':scr==='sea'?'sea':'build');teach();
 if(scr==='sea')return;const slow=hand&&hand[3]==='slow'?.3:1;if(!still||scr!=='ride')acc=Math.min(acc+dt*slow,.1);if(scr==='ride'&&!still){if(held.ArrowLeft||held.a)lean(S,S.to-7*dt);if(held.ArrowRight||held.d)lean(S,S.to+7*dt);if(hold){hold.t+=dt;if(hold.t>.72){const o=hold.o;hold=null;if(press){press.moved=1;press.turned=1}if(untie(S,o))learn('untie')}}}
 while(acc>=DT){acc-=DT;if(scr==='ride')step(S);else if(S.mode==='calm')step(S);else sink();if(S.ev.length)happen()}
 const k=1-Math.pow(.002,dt);cam.u+=(goal.u-cam.u)*k;cam.ox+=(goal.ox-cam.ox)*k;cam.wy+=(goal.wy-cam.wy)*k;if(S.mode==='ride'){cam.x=S.x;cam.y+=(level(S,S.x+1)-cam.y)*(1-Math.pow(.02,dt))}}
/* after the end the picture still moves a little */
function sink(){S.t+=DT;if(S.end==='wreck'){S.a+=(S.why==='over'?Math.sign(S.a||1)*2.6-S.a:.12-S.a)*DT*1.5;S.y+=(level(S,S.x)-(S.why==='stuck'?.4:1.9)-S.y)*DT*.9}else{S.a*=.97;S.y+=(water(S,S.x)-.6-S.y)*DT*2}}
function draw(dt){if(!S)return;g.setTransform(DPR,0,0,DPR,0,0);g.globalAlpha=1;Z=[];if(scr==='build')drawBuild();else if(scr==='panel')drawPanel();else if(scr==='ride')drawRide(dt);else if(scr==='after')drawEnd(dt);else if(scr==='sea')drawSea(dt);drawCardBits(dt);if(hand){if(hand[3]==='slide'){dab(g,hand[0]-30,hand[1]+4,Math.PI,26,9,P.gold);dab(g,hand[0]+34,hand[1]+4,0,26,9,P.gold)}if(hand[3]==='hold'){g.strokeStyle=P.red;g.lineWidth=5;g.beginPath();g.arc(hand[0],hand[1],24,-1.57,-1.57+TAU*((now*.9)%1));g.stroke()}handPic(hand[0],hand[1],hand[2])}
 if(still&&scr==='ride'){const y=cam.wy+cam.u*2;handPic(W/2,y,Math.sin(now*4)>0)}}
/* one line on where things stand, for whoever asks */
const told=()=>scr==='ride'?'On the river: '+LAND[S.land].n+', '+Math.round(S.x)+' of '+S.len+' with '+S.act.length+' things.'+(still?' Waiting for a touch.':''):scr==='after'?'A ride has ended: '+(S.end==='home'?S.name+' made it.':'a wreck.'):scr==='sea'?'At the sea.':scr==='panel'?(card.k==='map'?'Looking at the river map':'Looking at the boat book')+', page '+(card.page+1)+'.':'Building at '+LAND[landB()].n+': '+(B.raft.map(q=>ALL[q[0]].n).join(', ')||'nothing yet')+'.'+(sel?' Holding: '+ALL[sel].n+'.':'');
load();if(B.seed===1)B.seed=1+(Math.random()*1e9|0);snd.classList.toggle('off',muted);measure();toBuild();if(!B.rides&&!B.raft.length)bigText=null;if(B.won&&!B.seen.sea)startSea();raf=requestAnimationFrame(frame);

/* own.js */
// Anything That Floats: what the feed needs to know (see shared/page.js).
// Before the first press five families sail by, each on other furniture. The game's own steady hand (pilot) leans for them
const SAIL=[[3,[['door',0,0],['pumpkin',3,0],['tub',5,0],['barrel',7,0],['hive',0,1],['goat',1,1],['brolly',5,1],['horse',6,1],['cow',3,2]]],
 [0,[['tub',1,0],['door',3,0],['barrel',0,0],['bed',6,0],['piano',3,1],['chair',1,1],['lamp',5,1],['dog',7,1]]],
 [1,[['board',0,0],['tub',3,0],['bed',5,0],['suitcase',7,0],['cello',0,1],['gramo',2,1],['chair',3,1],['captain',4,1],['clock',7,1]]],
 [7,[['tub',0,0],['dresser',2,0],['mattress',4,0],['barrel',6,0],['basin',7,0],['wardrobe',2,1],['drum',4,1],['cat',5,1],['hen',0,1]]],
 [2,[['door',1,0],['tub',4,0],['barrel',6,0],['privy',2,1],['stove',4,1],['kettle',5,1],['smith',6,1],['basin',7,0]]]];
let kept=null,trip=0,wait=0;
const clean=()=>{letGo();for(const k in held)delete held[k];sel=card=hand=msg=null;cardP=[];shake=0;still=false;sea=null;view.land=null;page=0;ropeMode=false;coilHit=0;B.raft=[];B.dbl=[]};
/* a family at home with its things on the shelf, and the next stretch of river before it */
const moor=()=>{const [l,r]=SAIL[trip%SAIL.length];clean();B.have=r.map(q=>q[0]);B.fresh=[];B.rope=14;B.land=l;B.btn=40;B.weak='';B.forms=null;B.far=B.far.map(()=>1);B.tries=B.tries.map(()=>6);B.seed=7+trip;B.rides=4;toBuild();bigText=null;wait=.5};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps, holds and sideways only: a flick anywhere changes games at any moment
 tell:told,
 // it ties a raft together, lets go, leans, catches bundles and takes neighbors off their roofs
 show:{
  start(){kept=B;B=freshBook();B.mute=kept.mute;B.won=1;for(const k of ['first','place','go','hook','fish','roof','slide','use','scare','untie','dbl','open','shell','sea'])B.seen[k]=1;
   trip=0;moor();B.raft=SAIL[0][1].map(q=>q.slice());go();for(let i=0;i<150;i++){if(i%3===0)lean(S,pilot(S,.9));step(S)}S.ev=[];parts2=[];cam.x=S.x;cam.y=level(S,S.x+1);snapCam()},
  step(){still=false;idle=0;wait-=.05;
   if(scr==='build'){if(wait>0)return;const r=SAIL[trip%SAIL.length][1],q=r[B.raft.length];if(!q){go();return}
    if(B.raft.length&&sel!==q[0]){pickUp(q[0]);wait=.2;return}if(tie(B,...q)){tied(q[0]);wait=B.raft.length<r.length?.25:.8}else go();return}
   if(scr!=='ride'||S.phase!=='go'){if(S.end!=='home'||!card||card.t>.8){trip++;moor()}return}
   /* long enough on one river: the next family is waiting */if(S.t>26&&!S.drift.length){trip++;moor();return}
   lean(S,pilot(S,.9));if(wait>0)return;wait=.2;
   for(const f of S.river.f)if((f.k==='bundle'||f.k==='roof')&&!f.got&&!f.gone&&Math.abs(f.x-S.x)<5&&hook(S,f))return;
   for(const d of S.drift)if(d.t>.7&&fish(S,d))return;
   const near=S.river.f.some(f=>f.k==='croc'&&f.st&&!f.gone);if(near||S.t%9<.2){const o=S.act.find(o=>ALL[o.id].use==='loud'&&o.cd<=0);if(o)use(S,o)}},
  // the real book again. Somebody new finds the family at home with the tub on the shelf, as the game always begins
  end(){B=kept;kept=null;const raft=B.raft,dbl=B.dbl;clean();B.raft=raft;B.dbl=dbl;toBuild();if(!B.rides&&!B.raft.length)bigText=null;if(B.won&&!B.seen.sea)startSea()}
 }
});

})();
