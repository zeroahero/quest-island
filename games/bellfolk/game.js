/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
'use strict';{
/* SIM: every rule and tuning number lives here, with no drawing, so it can be run alone. */
const T={
  G:1.063, lvUp:1.085, awaken:1.4, copy:.06, copies:5, cap:20, capA:40,
  costA:22, costG:1.2, rewA:46, rewG:1.1, replay:.55, lose:.45,
  enSec:4.6, enHit:9, enHurt:3.5, enKill:6,
  adv:1.4, dis:.8, crit:.1, critX:1.6,
  mark:1.7, chord:6, chainUp:.9, ringX:.72, stagger:3.8, vulnStag:3, bossSkin:.8, autoGap:2.7, gold:.28, goldPip:3, basic:.55,
  bounce:.2, heal:.16, rage:75, idleCap:8*3600,
  odds:[.62,.28,.10], pityNew:4, pityGreat:12
};
const ELS=['ember','tide','leaf','stone','spark'];
const BEATS={ember:'leaf',leaf:'stone',stone:'spark',spark:'tide',tide:'ember'};
const LOSES={};for(const k in BEATS)LOSES[BEATS[k]]=k;
const ROLE={guard:{n:'Guard',hp:310,atk:13,iv:1.5},striker:{n:'Striker',hp:185,atk:23,iv:1.25},mender:{n:'Mender',hp:200,atk:15,iv:1.5},tuner:{n:'Tuner',hp:190,atk:17,iv:1.35}};
const RAR=['Tin bell','Silver bell','Great bell'];
/* u = what the ring does. d: strike one, all: strike all, n: scattered hits, brk: extra interrupt, heal and shield in multiples of attack, en: charge given. */
const HEROES=[
 {id:'toast',n:'Toastwick',a:'Golden Crust',el:'ember',r:'striker',near:1,q:0,un:'Burnt edges',ut:'Hits one foe hard and leaves it burning.',u:{d:5.6,burn:.7},s:'Rings for breakfast at any hour.'},
 {id:'puddle',n:'Puddle',a:'Deep End',el:'tide',r:'mender',q:0,un:'Overflow',ut:'Heals the whole team.',u:{healAll:3.7},s:'Keeps a paper boat on her head. Its captain is an ant.'},
 {id:'bramble',n:'Bramble Bo',a:'Hedge King',el:'leaf',r:'guard',near:1,q:0,un:'Hedge up',ut:'Shields the whole team.',u:{shieldAll:4.6},s:'Hugs carefully. Very carefully.'},
 {id:'cobble',n:'Cobble',a:'Cornerstone',el:'stone',r:'guard',near:1,q:0,un:'Stand still',ut:'Draws every attack and takes a thick shield.',u:{shield:12,taunt:5},s:'Has not moved since spring. Proud of it.'},
 {id:'fizz',n:'Fizz Tanner',a:'Live Wire',el:'spark',r:'striker',q:0,un:'Zip',ut:'A bolt that jumps through every foe.',u:{all:2.9},s:'Talks in one long sentence.'},
 {id:'ada',n:'Acorn Ada',a:'Old Oak',el:'leaf',r:'striker',q:0,un:'Nut volley',ut:'Six hits, scattered over the foes.',u:{n:6,m:1.35},s:'Buried 900 acorns. Remembers four.'},
 {id:'gritta',n:'Gritta',a:'Faultline',el:'stone',r:'striker',near:1,q:0,un:'Crack',ut:'A blow that counts double for interrupts.',u:{d:4.8,brk:1},s:'Taps everything to hear if it is hollow.'},
 {id:'ferris',n:'Foghorn Ferris',a:'Last Light',el:'tide',r:'striker',q:0,un:'Foghorn',ut:'Hits one foe and stuns it.',u:{d:4.9,stun:1.6},s:'Whispers at a shout.'},
 {id:'mo',n:'Matchbox Mo',a:'Never Out',el:'ember',r:'tuner',q:0,un:'Strike a light',ut:'The team hits 35% harder for a while.',u:{atkUp:.35,dur:7},s:'Smaller than their own hat box.'},
 {id:'dot',n:'Doorbell Dot',a:'Open House',el:'spark',r:'tuner',q:0,un:'Ding ding',ut:'Charges every other bell.',u:{en:24},s:'Always knows who is coming.'},
 {id:'pebblin',n:'Pebblin',a:'Hearthstone',el:'stone',r:'mender',q:0,un:'Warm stones',ut:'Big heal and a shield for the weakest friend.',u:{healOne:8.5,shieldOne:4},s:'Carries spare pockets for more stones.'},
 {id:'kettle',n:'Kettleby',a:'Full Steam',el:'ember',r:'guard',near:1,q:1,un:'Rolling boil',ut:'Scalds every foe and shields the front row.',u:{all:2.4,shieldFront:7},s:'Cannot keep a secret. Whistles.'},
 {id:'auntie',n:'Auntie Flue',a:'Chimney Queen',el:'ember',r:'striker',q:1,un:'Soot storm',ut:'Strikes every foe and slows them.',u:{all:3.1,slow:.3,dur:5},s:'Sweeps up after her own entrances.'},
 {id:'bung',n:'Captain Bung',a:'Unsinkable',el:'tide',r:'guard',near:1,q:1,un:'Drop anchor',ut:'Draws every attack, shields himself, weakens foes.',u:{shield:10,taunt:5,weak:.25,dur:6},s:'Has never seen the sea. Has opinions on it.'},
 {id:'twins',n:'Drip and Drop',a:'Downpour',el:'tide',r:'tuner',q:1,un:'Double drip',ut:'Strikes twice and charges the team a little.',u:{d:3.6,two:1,en:14},s:'Finish each other’s puddles.'},
 {id:'moss',n:'Mossmutter',a:'Evergreen',el:'leaf',r:'mender',q:1,un:'Slow green',ut:'Heals the team now and keeps healing.',u:{healAll:2.2,hot:.55,dur:6},s:'Speaks once a year. It was good.'},
 {id:'thistle',n:'Thistledown',a:'Wide Wind',el:'leaf',r:'tuner',q:1,un:'Loose seeds',ut:'The team attacks 40% faster for a while.',u:{haste:.4,dur:7},s:'Sneezes and is somewhere else.'},
 {id:'mica',n:'Mica Lull',a:'Hundred Faces',el:'stone',r:'tuner',q:1,un:'Facet',ut:'Marked foe takes 40% more damage.',u:{d:2.6,vuln:.4,dur:7},s:'Admires you. Mostly your reflection.'},
 {id:'tess',n:'Tramline Tess',a:'Night Express',el:'spark',r:'striker',near:1,q:1,un:'Express',ut:'Charges through one foe. Double against a staggered foe.',u:{d:5.4,stagX:2},s:'Never late. The clocks are early.'},
 {id:'joan',n:'Crackle Joan',a:'Bright Hour',el:'spark',r:'mender',q:1,un:'Jump start',ut:'Heals the team and gives it charge.',u:{healAll:2.7,en:11},s:'Hair by the weather.'},
 {id:'mere',n:'Pearl Undertow',a:'Moonpull',el:'tide',r:'striker',q:2,un:'High tide',ut:'A wave over every foe that weakens them.',u:{all:3.6,weak:.2,dur:6},s:'Comes in twice a day.'},
 {id:'root',n:'Elder Rootwell',a:'Second Spring',el:'leaf',r:'mender',q:2,un:'Come back up',ut:'Wakes a fallen friend and heals the team.',u:{revive:.5,healAll:3},s:'Has been a sapling longer than you have been anything.'},
 {id:'gong',n:'Grandfather Noon',a:'High Noon',el:'stone',r:'guard',near:1,q:2,un:'Noon',ut:'Shakes every foe, stuns them, shields the front.',u:{all:2.2,stun:1.4,shieldFront:6},s:'Right twice a day, loudly.'},
 {id:'finn',n:'Forge Finnick',a:'White Heat',el:'ember',r:'striker',near:1,q:2,un:'Anvil drop',ut:'A huge blow that counts double for interrupts.',u:{d:7.4,brk:1},s:'Fixes things that were not broken.'},
 {id:'odal',n:'Odalys Nine',a:'Whole Storm',el:'spark',r:'striker',q:2,un:'Ninefold thunder',ut:'Nine bolts, scattered over the foes.',u:{n:9,m:1.4},s:'Counts to nine before speaking. Then thunder.'},
 {id:'clover',n:'Clover Clank',a:'Spring Herd',el:'leaf',r:'striker',near:1,q:1,boss:0,un:'Stampede',ut:'Tramples every foe. Wakes the herd.',u:{all:2.7,atkUp:.15,dur:6},s:'Was a very good cow’s very good bell.'},
 {id:'echo',n:'Echo Below',a:'Twice Told',el:'stone',r:'tuner',q:2,boss:1,un:'Say again',ut:'Repeats the last friend’s ring at 80%.',u:{echo:.8},s:'Agrees with you. Agrees with you.'},
 {id:'ivo',n:'Lampwing Ivo',a:'Porch Light',el:'spark',r:'guard',near:1,q:2,boss:2,un:'Look at me',ut:'Draws every attack, shields the team.',u:{taunt:5,shield:6,shieldAll:3.6},s:'Half moth. Worries the moths.'},
 {id:'wren',n:'Stillwater Wren',a:'Held Breath',el:'tide',r:'tuner',q:2,boss:3,un:'Hold that thought',ut:'Every foe freezes, charge and all.',u:{all:1.6,stun:2.6},s:'Waits beautifully.'},
 {id:'mitt',n:'Marrow Mitt',a:'Warm Hands',el:'ember',r:'mender',near:1,q:2,boss:4,un:'Give it back',ut:'Strikes one foe and heals the team with it.',u:{d:5,healAll:2.8},s:'Stolen by a glove. Kept the glove.'},
 {id:'first',n:'Aurel, First Bell',a:'Every Morning',el:'ember',r:'striker',q:2,boss:5,wild:1,un:'The first note',ut:'Strikes all foes. Makes a chord with any mark.',u:{all:3.6,en:10},s:'The world was quiet once. Aurel disagreed.'}
];
const H={};HEROES.forEach(h=>H[h.id]=h);
const CHORDS={
 'ember+tide':{id:'steam',n:'Steam',t:'Scalds every foe.'},
 'ember+leaf':{id:'wildfire',n:'Wildfire',t:'Sets every foe burning.'},
 'ember+stone':{id:'kiln',n:'Kiln crack',t:'The foe takes 30% more damage.'},
 'ember+spark':{id:'flash',n:'Flashpoint',t:'One very big hit.'},
 'leaf+tide':{id:'bloom',n:'Full bloom',t:'Heals the team.'},
 'stone+tide':{id:'mud',n:'Mudslide',t:'Slows every foe, charges too.'},
 'spark+tide':{id:'surge',n:'Storm surge',t:'Stuns the foe.'},
 'leaf+stone':{id:'briar',n:'Briar wall',t:'Shields the team.'},
 'leaf+spark':{id:'pollen',n:'Pollen jolt',t:'Charges every bell.'},
 'spark+stone':{id:'shatter',n:'Shatter',t:'Interrupts extra hard.'}
};
const pair=(a,b)=>[a,b].sort().join('+');
const TALENTS=[
 {lv:6,a:{n:'Bright clapper',t:'Ring is 25% stronger'},b:{n:'Quick clapper',t:'Charges 18% faster'}},
 {lv:14,a:{n:'Thick bronze',t:'25% more health'},b:{n:'Perfect pitch',t:'Interrupts count for one more'}},
 {lv:26,a:{n:'Harmony',t:'Chords hit 60% harder'},b:{n:'Warm up',t:'Starts each stage half charged'}}
];
/* Foes. near: hits the front row. c: seconds between special moves. */
const FOES={
 lint:{n:'Lint',hp:1,atk:1,iv:1.7,near:1,t:'Bumps the front row.'},
 button:{n:'Flick button',hp:.75,atk:.95,iv:1.9,t:'Shoots anyone, front or back.'},
 pillow:{n:'Dull pillow',hp:1.75,atk:1.1,iv:2.2,near:1,c:7.5,mv:['slam'],pip:2,t:'Winds up a slam on the front row. Interrupt it.'},
 cork:{n:'Corkling',hp:1.25,atk:1.05,iv:1.8,near:1,cork:1,t:'Sealed tight. A chord pops the cork.'},
 moth:{n:'Dust moth',hp:.72,atk:1.05,iv:1.5,back:1,t:'Flies over the front to bite the back row.'},
 spool:{n:'Mending spool',hp:.95,atk:.55,iv:2,c:6.5,mv:['mend'],pip:2,t:'Stitches its friends back up. Interrupt it or target it first.'},
 glass:{n:'Hand glass',hp:1.15,atk:1.1,iv:1.8,c:8,mv:['mirror'],t:'Bounces strikes back while it shines. Hold, or hit another foe.'},
 glove:{n:'Sly glove',hp:1.1,atk:1,iv:1.7,near:1,c:8.5,mv:['sip'],t:'Drinks a full bell. Ring while it reaches and it falls over.'},
 globe:{n:'Snow globe',hp:1.5,atk:.8,iv:2.4,c:10,mv:['brace'],t:'Shakes up a storm nobody can stop. Shield or heal just before it lands.'},
 gild:{n:'Gilded lint',hp:1.7,atk:.2,iv:3,near:1,t:'Rare and shy. Catch it before it runs off.'}
};
const CAPS=[
 {id:'c0',look:'pillow',n:'Sergeant Bolster',el:'leaf',hp:5.4,atk:1.25,iv:2,near:1,c:6.5,mv:['slam'],pip:3,t:'Slams the front row. One ring in the gold stops it, or three early ones.'},
 {id:'c1',look:'cork',n:'Bottleneck',el:'tide',hp:5.6,atk:1.3,iv:1.9,near:1,cork:1,c:8,mv:['slam','cork'],pip:3,t:'Corked. Ring two different elements in a row to pop it.'},
 {id:'c2',look:'moth',n:'Aunt Flitter',el:'ember',hp:5.4,atk:1.2,iv:1.5,back:1,c:7.5,mv:['call','dive'],pip:3,t:'Hides behind moths and dives on the back row.'},
 {id:'c3',look:'glass',n:'Vain Pane',el:'tide',hp:6.2,atk:1.25,iv:1.7,c:6.2,mv:['mirror','slam'],pip:3,t:'Hold your rings while it shines.'},
 {id:'c4',look:'glove',n:'Light Fingers',el:'ember',hp:6.4,atk:1.25,iv:1.6,near:1,c:6.4,mv:['sip','slam'],pip:3,t:'Drinks a full bell. Ring while it reaches and it falls over.'},
 {id:'c5',look:'globe',n:'Whiteout',el:'spark',hp:6.6,atk:1.15,iv:1.9,c:7.4,mv:['brace','slam'],pip:3,t:'Save a shield or a heal for the storm.'}
];
const BOSSES=[
 {id:'b0',look:'wool',n:'Grandmother Wool',el:'stone',hp:9.4,atk:1.4,iv:2,near:1,c:5.6,mv:['slam','slam','dive'],pip:4,t:'Big slow slams. Save rings for the gold end of her wind-up, then pile on while she is dizzy.'},
 {id:'b1',look:'barrel',n:'Corkjaw',el:'stone',hp:8.6,atk:1.4,iv:1.9,near:1,cork:1,c:6.4,mv:['slam','cork','slam'],pip:4,t:'Barely feels single rings. Two different elements make a chord and pop him open.'},
 {id:'b2',look:'dustwing',n:'Lady Dustwing',el:'ember',hp:8.8,atk:1.35,iv:1.6,back:1,c:6,mv:['call','dive','slam'],pip:4,t:'Her moths soak up the damage. Clear them first, and keep someone sturdy in the back row.'},
 {id:'b3',look:'still',n:'The Stillglass',el:'tide',hp:9.6,atk:1.4,iv:1.7,c:5.2,mv:['mirror','slam','mirror','dive'],pip:4,t:'Throws every strike back while it shines. Patience, then everything at once.'},
 {id:'b4',look:'palm',n:'The Quiet Hand',el:'spark',hp:10,atk:1.4,iv:1.6,near:1,c:5.4,mv:['sip','slam','sip','call'],pip:4,t:'Drinks a full bell and grows. Ring while it reaches, leave nothing full, and it falls over.'},
 {id:'b5',look:'hush',n:'The Great Hush',el:'leaf',hp:13.5,atk:1.4,iv:1.7,c:5,pip:4,t:'Everything you have learned, in the dark.',
  ph:[{at:1,el:'leaf',mv:['slam','cork','dive']},{at:.66,el:'tide',mv:['mirror','sip','slam']},{at:.33,el:'stone',mv:['brace','slam','call','brace']}]}
];
const AREAS=[
 {n:'Thimble Meadow',els:['leaf','stone'],pool:['lint','lint','button','pillow'],l:'The Hush rolled in overnight. Everything it touches goes soft and silent.'},
 {n:'Dripping Cellar',els:['stone','tide'],pool:['lint','button','cork','pillow','cork'],l:'Corks in every spout. Two different bells together might shift them.',mark:.6},
 {n:'Moth Attic',els:['ember','spark'],pool:['moth','spool','moth','lint','pillow'],l:'Moths go for the back row up here.'},
 {n:'Stillglass Lake',els:['tide','leaf'],pool:['glass','button','spool','cork','glass'],l:'If it shines, wait. The lake throws things back.'},
 {n:'Glove Market',els:['spark','ember'],pool:['glove','moth','pillow','glove','spool'],l:'Watch your charge. Something here is thirsty.'},
 {n:'Snowed Belfry',els:['stone','tide','spark'],pool:['globe','glass','glove','pillow','cork'],l:'The top of the world, and the quietest. Bring shelter.'}
];
const STAGES=60,PER=10;
const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---- Stages ---- */
const FHP=205,FAT=13;
const DIFF=[1.47,1.35,1.07,1.21,1.27,1.21,0.99,1.11,0.94,1.18,1.39,1.14,1.64,1.81,2.48,1.68,1.4,1.43,1.37,2.11,1.56,1.31,1.37,1.56,1.43,1.2,1.17,1.28,1.66,1.19,1.93,2.04,1.97,1.59,2.87,1.48,1.62,2.65,2.7,3.25,1.71,1.76,1.61,1.73,4.98,1.52,1.71,1.54,1.51,2.03,1.82,1.76,1.89,1.39,2.87,1.65,1.52,1.61,1.51,1.69];/*DIFF*/
function stage(n){
  const a=Math.floor(n/PER),s=n%PER,A=AREAS[a],r=rngOf(n*977+13),W=[];
  const pick=()=>{const lim=Math.min(A.pool.length,2+Math.ceil((s+1)*.6)+(a?1:0));return A.pool[r()*lim|0]},el=()=>A.els[r()*A.els.length|0];
  const size=n===0?[2,2,3]:n<4?[3,3,3]:s<5?[3,3,4]:[3,4,4];
  for(let w=0;w<3;w++){const L=[];
    if(w===2&&(s===4||s===9)){L.push({k:s===4?'c'+a:'b'+a,lv:n});W.push(L);continue}
    for(let i=0;i<size[w];i++)L.push({k:n===0?'lint':pick(),el:el(),lv:n});
    if(n===1&&w===2)L[1].k='pillow';
    /* never more than two of a troublesome kind in a wave, so no setup is unfair */
    for(const k of['pillow','glass','glove','globe','spool','cork']){let c=0;const mx=k==='globe'||k==='spool'?1:2;for(const e of L)if(e.k===k&&++c>mx)e.k=a===2?'moth':'lint'}
    if(s===0&&w===1&&n)L[0].k=A.pool.find(k=>FOES[k].c||FOES[k].cork||k==='moth')||L[0].k;
    W.push(L)}
  return{n,a,s,waves:W,boss:s===9,cap:s===4,name:(a+1)+"-"+(s+1),k:DIFF[n]||1};
}
/* Each loss in a row on one stage tires its foes a little, down to 70%, so no one is stuck for good. */
const tired=(P,n)=>1-.05*Math.min(6,P.lost[n]||0);
function stageFor(P,n){const s=stage(n);s.k*=tired(P,n);return s}
/* Endless: floor f from 1. Two waves, bosses every tenth floor. */
function floorSpec(f,seed){
  const r=rngOf(seed*31+f*7919),lv=46+f*1.7,W=[],a=r()*6|0,all=['lint','button','pillow','cork','moth','spool','glass','glove','globe'];
  for(let w=0;w<2;w++){const L=[],c=3+(r()<.5?1:0);
    if(w===1&&f%5===0){L.push({k:(f%10===0?'b':'c')+(r()*6|0),lv:lv-2});W.push(L);continue}
    for(let i=0;i<c;i++)L.push({k:all[r()*all.length|0],el:ELS[r()*5|0],lv});
    for(const k of['pillow','glass','glove','globe','spool','cork']){let q=0;for(const e of L)if(e.k===k&&++q>1)e.k='lint'}
    W.push(L)}
  return{n:lv,a,s:0,waves:W,endless:f,name:'Floor '+f,k:1};
}
const BOONS=[
 {id:'atk',n:'Louder',t:'Team attack +18%'},{id:'hp',n:'Heavier',t:'Team health +20%, and heal a little'},{id:'en',n:'Quicker',t:'Bells charge 14% faster'},
 {id:'chord',n:'Harmonic',t:'Chords hit 45% harder'},{id:'gold',n:'Wide gold',t:'The gold window is a third longer'},{id:'mend',n:'Soft landing',t:'Heal 25% more between floors'},
 {id:'crit',n:'Sharp note',t:'15% more critical hits'},{id:'thorn',n:'Hard edge',t:'Attackers take damage back'},{id:'rise',n:'Get up',t:'Fallen friends return at half health now'}
];

/* ---- Battle ---- */
const lvMul=(l)=>Math.pow(T.lvUp,l-1);
function heroStats(id,h){const d=H[id],R=ROLE[d.r],q=[1,1.13,1.27][d.q],m=lvMul(h.l)*q*(h.aw?T.awaken:1)*(1+T.copy*(h.c||0));
  return{hp:R.hp*m*(h.t&&h.t[1]===1?1.25:1),atk:R.atk*m,iv:R.iv}}
const power=(id,h)=>{const s=heroStats(id,h);return Math.round(s.hp*.32+s.atk*4)};
const teamPower=P=>P.team.reduce((a,id)=>a+(id?power(id,P.heroes[id]):0),0);
let UID=1;
function mkHero(P,id,slot,bo){const h=P.heroes[id],d=H[id],s=heroStats(id,h),t=h.t||[0,0,0];
  const m=s.hp*(1+.2*(bo.hp||0));
  return{id:UID++,side:0,key:id,d,el:d.el,slot,row:slot<2?0:1,lane:slot%2,near:!!d.near,hp:m,max:m,atk:s.atk*(1+.18*(bo.atk||0)),iv:s.iv,cd:.4+slot*.22,en:t[2]===2?60:28-slot*4,sh:0,shT:0,stun:0,
    ultX:(t[0]===1?1.25:1)*(d.u.d||d.u.all||d.u.n?T.ringX:1)*(h.aw?1.25:1),enX:(t[0]===2?1.18:1)*(1+.14*(bo.en||0)),pip:t[1]===2?1:0,chX:t[2]===1?1.6:1,aw:h.aw,up:0,upT:0,ha:0,haT:0,hot:0,hotT:0,taunt:0,dead:false,full:0}}
function mkFoe(B,o,i,n){const boss=o.k[0]==='b'&&o.k.length===2,cap=o.k[0]==='c'&&o.k.length===2,f=boss?BOSSES[+o.k[1]]:cap?CAPS[+o.k[1]]:FOES[o.k],g=Math.pow(T.G,o.lv)*(o.lv<4?.62+.095*o.lv:1)*(B.k||1),a=o.lv/PER|0;
  const hp=FHP*f.hp*g*(o.mini||1)*(o.lv>=4&&!boss&&!cap?1.12:1);
  return{id:UID++,side:1,key:o.k,f,boss,cap,el:o.el||f.el,row:boss||cap?0:i<2?0:1,lane:i,slot:i,of:n,near:!!f.near,back:!!f.back,hp,max:hp,atk:FAT*f.atk*g,iv:f.iv,cd:1.1+i*.37,sh:0,shT:0,stun:0,stag:0,
    cork:f.cork?1:0,corkT:0,mir:0,ch:null,mvT:f.c?f.c*(boss||cap?.75:.62)+i*.8:0,mvI:0,vuln:0,vulnT:0,slow:0,slowT:0,weak:0,weakT:0,burn:0,burnT:0,mark:null,guard:o.guard||0,rage:0,ph:0,run:o.k==='gild'?11:0,dead:false}}
function battle(P,spec,opt){opt=opt||{};const bo=opt.boons||{};
  const B={mode:'fight',t:0,wt:0,spec,wave:-1,gap:0,A:[],E:[],q:[],ev:[],tg:0,chain:0,chT:0,last:null,rng:rngOf(opt.seed||(Math.random()*1e9|0)),auto:!!opt.auto,au:0,k:spec.k,bo,
    st:{gold:0,inter:0,chord:0,rings:0,fell:0,bounce:0,best:0,gild:0,dmg:0,kinds:{}},gildW:opt.gild===undefined?-1:opt.gild};
  P.team.forEach((id,i)=>{B.A[i]=id&&P.heroes[id]?mkHero(P,id,i,bo):null});
  const els=B.A.filter(Boolean).map(u=>u.el),u=new Set(els);B.bond=u.size>=4?'full':els.length-u.size>=2?'same':'';
  for(const q of B.A)if(q){if(B.bond==='full')q.enX*=1.08;if(B.bond==='same')q.atk*=1.12;if(opt.carry&&opt.carry[q.key]!==undefined){const c=opt.carry[q.key];q.hp=q.max*c.hp;q.en=c.en;if(c.hp<=0){q.hp=0;q.dead=true}}}
  nextWave(B);return B}
const ev=(B,t,o)=>{o=o||{};o.t=t;B.ev.push(o)};
function nextWave(B){B.wave++;const L=B.spec.waves[B.wave].slice();if(B.gildW===B.wave&&L.length<5)L.push({k:'gild',el:ELS[B.rng()*5|0],lv:B.spec.n});
  B.E=L.map((o,i)=>mkFoe(B,o,i,L.length));B.tg=0;B.wt=0;B.gap=1;B.q=[];ev(B,'wave',{w:B.wave,boss:B.E.some(e=>e.boss),cap:B.E.some(e=>e.cap)})}
const alive=L=>L.filter(u=>u&&!u.dead);
const goldFrac=B=>T.gold*(1+.33*((B.bo&&B.bo.gold)||0));
const inGold=(B,e)=>!!(e.ch&&e.ch.pip>0&&e.ch.t/e.ch.dur>=1-goldFrac(B));
function defTarget(B){const L=alive(B.E);if(!L.length)return null;return B.E.find(e=>e.id===B.tg&&!e.dead)||L.find(e=>e.guard)||L.find(e=>e.row===0)||L[0]}
const avgAtk=B=>{const L=B.A.filter(Boolean);return L.reduce((a,u)=>a+u.atk,0)/L.length};
function hurt(B,src,t,amt,o){o=o||{};if(t.dead||amt<=0)return 0;
  let m=1,adv=0,crit=false;const el=o.el||(src&&src.el);
  if(el&&!o.dot){if(BEATS[el]===t.el){m*=T.adv;adv=1}else if(BEATS[t.el]===el){m*=T.dis;adv=-1}}
  if(src&&!src.side&&!o.dot&&B.rng()<T.crit+.15*(B.bo.crit||0)){m*=T.critX;crit=true}
  if(t.side){if(t.cork>0)m*=.3;if(t.stag>0)m*=T.vulnStag;else if(t.boss||t.cap)m*=T.bossSkin;m*=1+t.vuln;if(!t.guard&&(t.boss||t.cap)&&B.E.some(e=>e.guard&&!e.dead))m*=.18;if(t.mir>0&&!o.dot)m*=.35}
  else{if(t.d.r==='guard'&&t.row===0)m*=.84;if(!t.near&&t.row===0)m*=1.15;if(t.stun<0)m*=1}
  amt*=m*(o.dot?1:.92+B.rng()*.16);const full=amt;
  if(t.sh>0){const k=Math.min(t.sh,amt);t.sh-=k;amt-=k;if(t.sh<=0)ev(B,'shbreak',{u:t})}
  t.hp-=amt;if(!t.side)gain(t,T.enHurt);else B.st.dmg+=full;
  ev(B,'hit',{s:src,u:t,n:full,adv,crit,dot:!!o.dot,big:!!o.big,el});
  if(t.hp<=0){t.hp=0;t.dead=true;t.ch=null;t.mark=null;ev(B,'die',{u:t});if(t.side){for(const a of alive(B.A))gain(a,T.enKill);if(t.guard&&!B.E.some(e=>e.guard&&!e.dead)){const o=B.E.find(e=>(e.boss||e.cap)&&!e.dead);if(o&&!o.mir)dizzy(B,o,3.6)}if(t.key==='gild')B.st.gild++}else B.st.fell++}
  return full}
const gain=(u,n)=>{if(!u.dead)u.en=Math.min(100,u.en+n*u.enX)};
const heal=(B,t,n)=>{if(t.dead)return;t.hp=Math.min(t.max,t.hp+n);ev(B,'heal',{u:t,n})};
const shield=(B,t,n)=>{if(t.dead)return;t.sh=Math.max(t.sh,0)+n;t.sh=Math.min(t.sh,t.max*.8);t.shT=7;ev(B,'shield',{u:t,n})};
/* Fire a hero's ring at the chosen foe. This is the player's one move. */
function ring(B,i,targetId){
  const u=B.A[i];if(!u||u.dead||u.en<100||u.stun>0||B.mode!=='fight'||B.gap>0)return false;
  if(targetId)B.tg=targetId;const tg=defTarget(B);if(!tg)return false;
  let f=u.d.u,k=u.ultX;if(f.echo){if(B.last){k*=f.echo;f=B.last}else f={d:4.5}}else B.last=f;
  u.en=0;B.st.rings++;for(const e of B.E)if(e.ch)e.ch.rung=1;const at=u.atk*(1+u.up)*k,strike=!!(f.d||f.all||f.n),friends=alive(B.A);
  let el=u.el;if(u.d.wild&&tg.mark&&tg.mark.el===el)el=ELS.find(e=>e!==el);
  if(u.d.wild&&tg.mark){const o=ELS.filter(e=>e!==tg.mark.el);el=o.includes(LOSES[tg.el])?LOSES[tg.el]:o[0]}
  ev(B,'ring',{u,tg,el,f,strike});
  /* help first, so a last-moment shield counts */
  if(f.healAll)for(const a of friends)heal(B,a,f.healAll*at);
  if(f.healOne){const w=friends.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];heal(B,w,f.healOne*at);shield(B,w,f.shieldOne*at)}
  if(f.shieldAll)for(const a of friends)shield(B,a,f.shieldAll*at);
  if(f.shieldFront)for(const a of friends)if(a.row===0)shield(B,a,f.shieldFront*at);
  if(f.shield)shield(B,u,f.shield*at);
  if(f.taunt){for(const a of friends)a.taunt=0;u.taunt=f.taunt}
  if(f.hot)for(const a of friends){a.hot=f.hot*at;a.hotT=f.dur}
  if(f.en)for(const a of friends)if(a!==u)gain(a,f.en);
  if(f.atkUp)for(const a of friends){a.up=Math.max(a.up,f.atkUp);a.upT=f.dur}
  if(f.haste)for(const a of friends){a.ha=f.haste;a.haT=f.dur}
  if(f.revive){const d=B.A.find(a=>a&&a.dead);if(d){d.dead=false;d.hp=d.max*f.revive;d.en=20;ev(B,'rise',{u:d})}}
  if(f.healAll||f.healOne||f.shieldAll||f.shieldFront||f.shield||f.revive)B.brace=2.4;
  /* mirrors throw strikes back; help never bounces */
  if(strike&&tg.mir>0){B.st.bounce++;tg.mirHit=1;ev(B,'bounce',{u,tg});for(const a of friends)hurt(B,null,a,a.max*T.bounce,{big:1});B.chain=0;return true}
  const hitAll=f.all||f.weak||f.slow,L=hitAll?alive(B.E):[tg];
  for(const e of L)if(!(e.mir>0))poke(B,u,e,1+(f.brk||0)+u.pip,e===tg);
  if(f.stun)for(const e of(f.all?L:[tg]))if(!(e.mir>0)){e.stun=Math.max(e.stun,f.stun*(e.boss?.7:1))}
  if(f.slow)for(const e of L){e.slow=f.slow;e.slowT=f.dur}
  if(f.weak)for(const e of L){e.weak=f.weak;e.weakT=f.dur}
  if(f.vuln){tg.vuln=Math.max(tg.vuln,f.vuln);tg.vulnT=f.dur}
  if(f.burn){tg.burn=Math.max(tg.burn,f.burn*at);tg.burnT=5}
  if(tg.mark&&tg.mark.el!==el)chord(B,u,tg,el);else if(B.chT<=0)B.chain=0;
  const mk=T.mark+(AREAS[B.spec.a].mark||0);
  for(const e of L)if(!e.dead&&!(e.mir>0))e.mark={el,t:mk,m:mk};B.chT=mk;
  let base=strike?0:1.2;
  if(f.d||base)for(let j=0;j<(f.two?2:1);j++)B.q.push({t:.1+j*.16,s:u,to:tg.id,a:(f.d||base)*at*(f.stagX&&tg.stag>0?f.stagX:1)/(f.two?2:1),el,big:1});
  if(f.all)for(const e of L)B.q.push({t:.12,s:u,to:e.id,a:f.all*at,el,big:1});
  if(f.n)for(let j=0;j<f.n;j++)B.q.push({t:.08+j*.08,s:u,to:0,first:j<f.n/3?tg.id:0,a:f.m*at,el,big:1});
  return true}
/* Answering a move the right way always leaves the foe dizzy: rings then hit far harder. */
function dizzy(B,e,t){if(e.dead)return;e.ch=null;e.mir=0;e.stag=Math.max(e.stag,t);e.stun=Math.max(e.stun,t);ev(B,'dizzy',{u:e})}
function poke(B,u,e,n,main){const c=e.ch;if(!c||c.pip<=0)return;const g=inGold(B,e);c.pip-=g?n+T.goldPip-1:n;
  if(c.pip<=0){const close=c.dur-c.t<.22;e.ch=null;e.stag=T.stagger+(g?1.1:0);e.stun=e.stag;B.st.inter++;if(g){B.st.gold++;for(const a of alive(B.A))gain(a,12)}ev(B,'break',{u:e,gold:g,close})}
  else ev(B,'crackd',{u:e,left:c.pip,gold:g})}
function chord(B,u,tg,el){const key=pair(tg.mark.el,el),c=CHORDS[key];B.chain=B.chT>0?B.chain+1:1;B.st.chord++;B.st.kinds[key]=1;B.st.best=Math.max(B.st.best,B.chain);
  const base=T.chord*avgAtk(B)*u.chX*(1+.45*(B.bo.chord||0))*(1+T.chainUp*(B.chain-1)),F=alive(B.A),L=alive(B.E);
  ev(B,'chord',{u:tg,key,c,chain:B.chain,a:tg.mark.el,b:el});
  if(tg.cork>0){tg.cork=0;tg.corkT=tg.boss||tg.cap?9:99;dizzy(B,tg,3.4);ev(B,'pop',{u:tg})}
  let m=1;switch(c.id){
    case'steam':for(const e of L)if(e!==tg)B.q.push({t:.2,s:u,to:e.id,a:base*.7,big:1,nel:1});break;
    case'wildfire':for(const e of L){e.burn=Math.max(e.burn,avgAtk(B)*.55*u.chX);e.burnT=5}break;
    case'kiln':tg.vuln=Math.max(tg.vuln,.3);tg.vulnT=6;break;
    case'flash':m=1.7;break;
    case'bloom':B.brace=2.4;for(const a of F)heal(B,a,a.max*.12);break;
    case'mud':for(const e of L){e.slow=.35;e.slowT=6}break;
    case'surge':tg.stun=Math.max(tg.stun,tg.boss?1.2:2);break;
    case'briar':B.brace=2.4;for(const a of F)shield(B,a,a.max*.13);break;
    case'pollen':for(const a of F)if(a!==u)gain(a,13);break;
    case'shatter':poke(B,u,tg,1);break}
  B.q.push({t:.18,s:u,to:tg.id,a:base*m,big:1,nel:1,ch:1})}
/* Special moves */
function startMove(B,e){const f=e.f,P=f.ph?f.ph[e.ph]:f,mv=P.mv[e.mvI++%P.mv.length],D={slam:3.2,dive:3,mend:2.8,sip:3,brace:3.6}[mv];
  if(mv==='mirror'){e.mir=(e.boss?4.2:3.6);e.mvT=e.mir+f.c*.7;e.mirHit=0;ev(B,'mirror',{u:e});return}
  if(mv==='cork'){if(!e.cork){e.cork=1;e.corkT=0;ev(B,'cork',{u:e})}e.mvT=f.c*.8;return}
  if(mv==='call'){const n=B.E.filter(q=>q.guard&&!q.dead).length;if(!n){for(let i=0;i<(e.boss?3:2);i++){const g=mkFoe(B,{k:'moth',el:e.el,lv:B.spec.n,guard:1,mini:e.boss?1.05:.9},i+1,4);g.atk*=.6;B.E.push(g)}B.E=B.E.filter(q=>!q.dead||q.boss||q.cap);ev(B,'call',{u:e})}e.mvT=f.c;return}
  if(mv==='mend'&&!B.E.some(q=>!q.dead&&q.hp<q.max*.9)){e.mvT=1.5;e.mvI--;return}
  e.ch={k:mv,t:0,dur:D,pip:mv==='sip'||mv==='brace'?0:f.pip,max:f.pip};ev(B,'charge',{u:e,k:mv})}
function endMove(B,e){const k=e.ch.k,rung=e.ch.rung,F=alive(B.A),w=(1-e.weak)*(e.boss?1:e.cap?.95:.85);e.ch=null;e.mvT=e.f.c;ev(B,'land',{u:e,k});
  if(k==='slam'||k==='dive'){const row=k==='slam'?0:1;let L=F.filter(a=>a.row===row);if(!L.length)L=F;const X=k==='slam'?13:10;for(const a of L)hurt(B,e,a,e.atk*X*w,{big:1})}
  if(k==='mend')for(const q of alive(B.E))heal(B,q,q.max*.22);
  if(k==='brace'){const g=B.brace>0;ev(B,g?'braced':'unbraced',{u:e});for(const a of F)hurt(B,null,a,a.max*(e.boss?.78:e.cap?.68:.44)*(g?.3:1),{big:1});if(g)dizzy(B,e,3.4)}
  /* Only a bell that was full, and could have been rung, for half a second or more can be drunk. */
  if(k==='sip'){const a=F.filter(q=>q.en>=100&&q.full>=.5)[0];if(a){const n=a.en;a.en=0;a.stun=1.8;heal(B,e,e.max*(e.boss?.07:.16));e.rage+=.12;ev(B,'sipped',{u:a,e,n})}/* It falls over only if a bell was rung while it reached. Finding nothing by chance just wastes its turn. */
    else if(!rung)ev(B,'miss',{u:e});else{dizzy(B,e,3.4);for(const q of F)gain(q,10);ev(B,'dry',{u:e})}}}
function step(B,dt){
  if(B.mode!=='fight')return;B.t+=dt;
  if(B.gap>0){B.gap-=dt;return}
  B.wt+=dt;B.brace=Math.max(0,(B.brace||0)-dt);
  if(B.chT>0){B.chT-=dt;if(B.chT<=0)B.chain=0}
  const rage=1+Math.max(0,B.wt-T.rage)*.03;
  for(let i=B.q.length-1;i>=0;i--){const h=B.q[i];h.t-=dt;if(h.t>0)continue;B.q.splice(i,1);
    let t=h.to?(B.E.find(e=>e.id===h.to)||B.A.find(a=>a&&a.id===h.to)):null;
    if(!t||t.dead){if(h.foe)continue;const L=alive(B.E);if(!L.length)continue;t=h.to?defTarget(B):L[B.rng()*L.length|0]}
    if(h.first){const q=B.E.find(e=>e.id===h.first&&!e.dead);if(q)t=q}
    if(t.side&&t.mir>0&&h.big&&!h.nel){const o=alive(B.E).find(e=>!(e.mir>0));if(!o)continue;t=o}
    hurt(B,h.nel?null:h.s,t,h.a,{big:h.big,el:h.el});
    if(h.foe&&B.bo.thorn&&!h.s.dead)hurt(B,null,h.s,avgAtk(B)*.5*B.bo.thorn,{dot:1})}
  for(const u of B.A){if(!u||u.dead)continue;
    if(u.shT>0&&(u.shT-=dt)<=0)u.sh=0;if(u.upT>0&&(u.upT-=dt)<=0)u.up=0;if(u.haT>0&&(u.haT-=dt)<=0)u.ha=0;
    if(u.hotT>0){u.hotT-=dt;u.hp=Math.min(u.max,u.hp+u.hot*dt*2)}if(u.taunt>0)u.taunt-=dt;
    if(u.stun>0){u.stun-=dt;continue}
    gain(u,T.enSec*dt);u.full=u.en>=100?u.full+dt:0;u.cd-=dt*(1+u.ha);
    if(u.cd<=0){const t=defTarget(B);if(t){u.cd=u.iv;const m=u.near&&u.row===1?.65:1;ev(B,'atk',{u,to:t,near:u.near});B.q.push({t:u.near?.13:.26,s:u,to:t.id,a:u.atk*T.basic*(1+u.up)*m});gain(u,T.enHit)}}}
  for(const e of B.E){if(e.dead)continue;
    if(e.mark&&(e.mark.t-=dt)<=0)e.mark=null;if(e.vulnT>0&&(e.vulnT-=dt)<=0)e.vuln=0;if(e.slowT>0&&(e.slowT-=dt)<=0)e.slow=0;if(e.weakT>0&&(e.weakT-=dt)<=0)e.weak=0;
    if(e.burnT>0){e.burnT-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt=0;hurt(B,null,e,e.burn*.5*2,{dot:1});if(e.dead)continue}}
    if(e.run>0&&(e.run-=dt)<=0){e.dead=true;e.hp=0;ev(B,'fled',{u:e});continue}
    if(e.corkT>0&&e.corkT<50&&!e.cork&&(e.corkT-=dt)<=0&&e.f.cork){e.cork=1;ev(B,'cork',{u:e})}
    if(e.f.ph&&e.ph<2&&e.hp/e.max<e.f.ph[e.ph+1].at){e.ph++;e.el=e.f.ph[e.ph].el;e.mvI=0;e.ch=null;e.cork=0;e.mir=0;e.stun=0;e.stag=0;e.mvT=2.2;e.mark=null;ev(B,'phase',{u:e,p:e.ph})}
    if(e.stag>0)e.stag-=dt;
    if(e.stun>0){e.stun-=dt;continue}
    const sp=1-e.slow;
    if(e.mir>0){e.mir-=dt;if(e.mir<=0){ev(B,'unmirror',{u:e});if(!e.mirHit)dizzy(B,e,3.2)}}
    if(e.ch){e.ch.t+=dt*sp;if(e.ch.t>=e.ch.dur)endMove(B,e);continue}
    if(e.f.c&&(e.mvT-=dt*sp)<=0){startMove(B,e);continue}
    e.cd-=dt*sp;if(e.cd<=0){e.cd=e.iv;const F=alive(B.A);if(!F.length)break;let L,ta=F.find(a=>a.taunt>0);
      if(ta)L=[ta];else if(e.back){L=F.filter(a=>a.row===1)}else if(e.near){L=F.filter(a=>a.row===0)}else L=F;if(!L.length)L=F;
      const t=L[B.rng()*L.length|0];ev(B,'atk',{u:e,to:t,near:e.near||e.back});B.q.push({t:e.near||e.back?.14:.3,s:e,to:t.id,a:e.atk*(1-e.weak)*rage*(1+e.rage)*(e.boss?1.5:1),foe:1})}}
  if(!alive(B.A).length){B.mode='lost';ev(B,'lost');return}
  if(!B.E.some(e=>!e.dead)){if(B.wave+1>=B.spec.waves.length){B.mode='won';ev(B,'won')}
    else{for(const a of alive(B.A))heal(B,a,a.max*T.heal);nextWave(B)}return}
  if(B.auto){B.au-=dt;if(B.au<=0){const i=B.A.findIndex(u=>u&&!u.dead&&u.en>=100&&u.stun<=0);if(i>=0){ring(B,i);B.au=T.autoGap}}}
}
const starsOf=B=>B.mode!=='won'?0:1+(B.st.fell===0?1:0)+(B.st.gold+B.st.chord>=3?1:0);

/* ---- Progress ---- */
const SAVE_V=1;
const freshSave=()=>({v:SAVE_V,notes:0,wishes:0,claps:0,heroes:{toast:nh(),puddle:nh(),bramble:nh()},team:['bramble','toast','puddle',null],stage:0,stars:{},pityN:0,pityG:0,finds:0,chords:{},foes:{},goal:0,done:{},st:{gold:0,chord:0,rings:0,kills:0,levels:0,chain:0,gild:0,wins:0},gifts:0,lost:{},low:{},learn:{},pend:[],help:{},best:0,mile:0,tips:{},snd:1,spd:1,auto:0,last:0,won:0});
const nh=()=>({l:1,c:0,aw:0,t:[0,0,0]});
const lvCost=l=>Math.round(T.costA*Math.pow(T.costG,l-1));
const capOf=h=>h.aw?T.capA:T.cap;
const reward=n=>Math.round(T.rewA*Math.pow(T.rewG,n));
const idleRate=P=>P.stage<2?0:reward(P.stage)*.05; /* notes per minute away */
function canLevel(P,id){const h=P.heroes[id];return h&&h.l<capOf(h)&&P.notes>=lvCost(h.l)}
function levelUp(P,id){if(!canLevel(P,id))return false;const h=P.heroes[id];P.notes-=lvCost(h.l);h.l++;P.st.levels++;return true}
const awCost=()=>1;
function canAwaken(P,id){const h=P.heroes[id];return !!h&&!h.aw&&h.l>=T.cap&&P.claps>=awCost()}
function awaken(P,id){if(!canAwaken(P,id))return false;P.claps-=awCost();P.heroes[id].aw=1;return true}
/* A newcomer arrives close to the team's level, so trying someone new is never a chore. */
const joinLv=P=>{const L=P.team.filter(Boolean).map(i=>P.heroes[i].l).sort((a,b)=>b-a);return clamp(Math.floor((L[Math.min(1,L.length-1)]||1)*.85),1,T.cap)};
function addHero(P,id){const h=P.heroes[id];if(h){if(h.c<T.copies){h.c++;return{id,copy:h.c}}const n=Math.round(reward(P.stage)*.8);P.notes+=n;return{id,notes:n}}
  P.heroes[id]=nh();P.heroes[id].l=joinLv(P);const e=P.team.indexOf(null);if(e>=0)P.team[e]=id;return{id,isNew:true}}
const WELL=HEROES.filter(h=>h.boss===undefined);
function wellDraw(P,rnd){rnd=rnd||Math.random;if(P.wishes<1)return null;P.wishes--;P.finds++;
  let r=rnd(),q=r<T.odds[2]?2:r<T.odds[2]+T.odds[1]?1:0;P.pityG++;/* If both guarantees would fall on the next wish, the great bell comes one early, so neither is ever late. */
  const due=P.pityG>=T.pityGreat||(P.pityG===T.pityGreat-1&&P.pityN+1===T.pityNew-1);if(due)q=2;
  let L=WELL.filter(h=>h.q===q);const isNew=h=>!P.heroes[h.id];
  P.pityN++;if(P.pityN>=T.pityNew&&WELL.some(isNew)){let N=L.filter(isNew);if(!N.length&&!due)N=WELL.filter(isNew);if(N.length)L=N}
  const h=L[rnd()*L.length|0];if(h.q===2)P.pityG=0;if(isNew(h))P.pityN=0;const o=addHero(P,h.id);o.q=h.q;return o}
/* Apply the result of a fight. Losing still pays, so no one is ever stuck. */
function settle(P,B){const n=B.spec.n,won=B.mode==='won',first=won&&n===P.stage,R={won,first,notes:0,wishes:0,claps:0,heroes:[],stars:starsOf(B),oldStars:P.stars[n]||0};
  let base=reward(n);R.notes=Math.round(won?(first?base*(B.spec.boss?2.4:B.spec.cap?1.7:1):base*T.replay):base*T.lose*(B.wave+.35)/3);
  if(B.st.gild){R.notes+=Math.round(base*.8);R.wishes+=1}
  if(first){P.stage++;if(B.spec.s%2===1)R.wishes++;if(B.spec.cap){if(B.spec.a>2)R.claps++}if(B.spec.boss){R.wishes+=1;R.claps+=1;const h=HEROES.find(h=>h.boss===B.spec.a);if(h)R.heroes.push(addHero(P,h.id))}
    if(n===0)R.heroes.push(addHero(P,'fizz'))}
  if(won)P.stars[n]=Math.max(R.oldStars,R.stars);
  if(won)delete P.lost[n];else{const L=P.lost[n]=(P.lost[n]||0)+1;R.losses=L;
    /* Losing again still brings something new: a wish on even tries, a lesson for the lowest friend on odd ones. Once each for a stage. */
    if(L%2===0&&L<=20&&(P.help[n]||0)<L/2){P.help[n]=L/2;R.wishes++;R.help=1}
    if(L%2===1&&L>=3&&L<=21&&(P.learn[n]||0)<L){P.learn[n]=L;const id=P.team.filter(i=>i&&P.heroes[i].l<capOf(P.heroes[i])).sort((a,b)=>P.heroes[a].l-P.heroes[b].l)[0];if(id){P.heroes[id].l++;R.learn=id}else R.notes+=Math.round(base*.6)}
    /* Getting a boss lower than ever before is progress, and pays like it. */
    const f=B.E.find(e=>(e.boss||e.cap)&&!e.dead);if(f&&n===P.stage){const h=Math.ceil(f.hp/f.max*100);if(h<=(P.low[n]||100)-6){P.low[n]=h;R.low=h;R.notes+=Math.round(base*.4)}}}
  P.notes+=R.notes;P.wishes+=R.wishes;P.claps+=R.claps;tally(P,B);if(won)P.st.wins++;if(P.stage>=STAGES)P.won=1;return R}
function tally(P,B){const s=P.st,b=B.st;s.gold+=b.gold;s.chord+=b.chord;s.rings+=b.rings;s.gild+=b.gild;s.chain=Math.max(s.chain,b.best);for(const k in b.kinds)P.chords[k]=(P.chords[k]||0)+1}
const starTotal=P=>Object.values(P.stars).reduce((a,b)=>a+b,0);
const GIFT=18;
function claimGift(P){if(starTotal(P)<(P.gifts+1)*GIFT)return null;P.gifts++;const o={wishes:1,claps:P.gifts%3===0?1:0,notes:reward(P.stage)*1|0};P.wishes+=o.wishes;P.claps+=o.claps;P.notes+=o.notes;return o}
const maxLv=P=>Math.max(...Object.values(P.heroes).map(h=>h.l)),nHero=P=>Object.keys(P.heroes).length,nAw=P=>Object.values(P.heroes).filter(h=>h.aw).length,nCh=P=>Object.keys(P.chords).length;
const G=(t,v,m,w,c)=>({t,v,m,w:w||0,c:c||0});
const GOALS=[
 G('Level any hero to 2',maxLv,2,1),G('Ring your bells 15 times',P=>P.st.rings,15),G('Interrupt a charge in the gold',P=>P.st.gold,1,1),G('Ring a chord: two elements, one foe',P=>P.st.chord,1),
 G('Level a hero to 5',maxLv,5),G('Have 6 bellfolk',nHero,6,1),G('Find 3 different chords',nCh,3),G('Pick a talent at level 6',P=>Object.values(P.heroes).some(h=>h.t[0])?1:0,1),
 G('Free the bell of Thimble Meadow',P=>P.stage,10,1),G('Interrupt in the gold 10 times',P=>P.st.gold,10,1),G('Make a chain of 3 chords',P=>P.st.chain,3,1),G('Earn 30 stars',starTotal,30),
 G('Have 10 bellfolk',nHero,10,1),G('Find 6 different chords',nCh,6,1),G('Level a hero to 14',maxLv,14),G('Free the bell of Dripping Cellar',P=>P.stage,20,1),
 G('Ring 100 chords',P=>P.st.chord,100,1),G('Awaken a hero',nAw,1,1),G('Catch a gilded lint',P=>P.st.gild,1,1),G('Free the bell of Moth Attic',P=>P.stage,30,1),
 G('Have 16 bellfolk',nHero,16,1),G('Interrupt in the gold 50 times',P=>P.st.gold,50,1),G('Earn 80 stars',starTotal,80,1),G('Free the bell of Stillglass Lake',P=>P.stage,40,1),
 G('Find all 10 chords',nCh,10,2),G('Awaken 3 heroes',nAw,3,1),G('Make a chain of 5 chords',P=>P.st.chain,5,1),G('Free the bell of Glove Market',P=>P.stage,50,2),
 G('Level a hero to 30',maxLv,30,1),G('Have 24 bellfolk',nHero,24,2),G('Earn 140 stars',starTotal,140,1,1),G('Wake the First Bell',P=>P.stage,60,3,1),
 G('Climb to floor 10',P=>P.best,10,2),G('Awaken 6 heroes',nAw,6,2),G('Climb to floor 20',P=>P.best,20,2,1),G('Meet all 31 bellfolk',nHero,31,3,1),G('Climb to floor 30',P=>P.best,30,3,1),G('Earn all 180 stars',starTotal,180,3,1),G('Level a hero to 40',maxLv,40,2,1),G('Climb to floor 50',P=>P.best,50,5,2)
];
/* The three nearest goals are always on show. */
const goalsOpen=P=>GOALS.map((g,i)=>i).filter(i=>!P.done[i]).slice(0,3);
function claimGoal(P,i){const g=GOALS[i];if(P.done[i]||g.v(P)<g.m)return null;P.done[i]=1;const o={notes:Math.round(reward(P.stage)*.6),wishes:g.w,claps:g.c};P.notes+=o.notes;P.wishes+=o.wishes;P.claps+=o.claps;return o}
function settleFloor(P,f){const old=P.best,R={notes:Math.round(reward(44+Math.min(f,40)*.5)*.35),wishes:0,claps:0,rec:f>old};P.best=Math.max(P.best,f);if(f>old&&f%5===0){R.wishes=1;if(f%10===0){R.claps=1;R.wishes=2}}P.notes+=R.notes;P.wishes+=R.wishes;P.claps+=R.claps;return R}
function awayPay(P,sec){sec=clamp(sec,0,T.idleCap);if(sec<120)return 0;return Math.round(idleRate(P)*sec/60)}
function loadSave(txt){try{const o=JSON.parse(txt);if(!o||o.v!==SAVE_V||typeof o.heroes!=='object'||!Array.isArray(o.team))return null;const f=freshSave(),P=Object.assign(f,o);
    for(const k of['notes','wishes','claps','stage','best','gifts','finds','pityN','pityG'])if(!Number.isFinite(P[k])||P[k]<0)P[k]=0;P.stage=Math.min(STAGES,P.stage|0);
    const hs={};for(const k in P.heroes)if(H[k]){const h=P.heroes[k]||{};hs[k]={l:clamp(h.l|0,1,T.capA),c:clamp(h.c|0,0,T.copies),aw:h.aw?1:0,t:Array.isArray(h.t)&&h.t.length===3?h.t.map(v=>clamp(v|0,0,2)):[0,0,0]}}
    if(!Object.keys(hs).length)return null;P.heroes=hs;const seen={};P.team=[0,1,2,3].map(i=>{const k=P.team[i];if(!k||!hs[k]||seen[k])return null;seen[k]=1;return k});if(!P.team.some(Boolean))P.team[0]=Object.keys(hs)[0];
    /* A damaged save must never freeze a fight or break a total, so every value is checked. */
    const num=(o,lo,hi,ok)=>{const r={};if(o&&typeof o==='object')for(const k in o)if(ok(k)&&Number.isFinite(o[k]))r[k]=clamp(Math.round(o[k]),lo,hi);return r},st=k=>/^\d+$/.test(k)&&+k<STAGES;
    P.stars=num(P.stars,0,3,st);P.help=num(P.help,0,9,st);P.lost=num(P.lost,0,1e4,st);P.low=num(P.low,0,100,st);P.learn=num(P.learn,0,99,st);P.chords=num(P.chords,1,1e9,k=>!!CHORDS[k]);P.done=num(P.done,1,1,k=>!!GOALS[k]);P.st=Object.assign(freshSave().st,num(P.st,0,1e12,()=>true));
    for(const k of['foes','tips'])if(!P[k]||typeof P[k]!=='object')P[k]={};
    /* Reveals not seen yet when the page closed: shown at the next opening, once. */
    P.pend=(Array.isArray(P.pend)?P.pend:[]).filter(q=>q&&(q.kind==='end'&&P.stage>=STAGES||q.kind==='area'&&Number.isInteger(q.a)&&q.a>=0&&q.a<5||q.kind==='hero'&&P.heroes[q.id]&&H[q.id])).slice(0,9);
    P.spd=P.spd===2?2:1;P.snd=P.snd===0?0:1;P.auto=P.auto===1?1:0;P.last=Number.isFinite(P.last)?P.last:0;P.won=P.stage>=STAGES?1:0;return P}catch(e){return null}}
/* END SIM */
/* ================= ART: everything below draws or listens ================= */
const TAU=Math.PI*2,INK='#231c33',EC={ember:'#e5593a',tide:'#2f86c9',leaf:'#559c3c',stone:'#8a7d9b',spark:'#e8a91c'},EL2={ember:'#ffb27a',tide:'#9fdcff',leaf:'#c2ea8a',stone:'#d9cfe6',spark:'#fff0a0'};
const EN={ember:'Ember',tide:'Tide',leaf:'Leaf',stone:'Stone',spark:'Spark'};
let g=null; /* current drawing context */
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mixC={};
function mix(a,b,k){const key=a+b+k;if(mixC[key])return mixC[key];const p=hex(a),q=hex(b);return mixC[key]='#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const F=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()},El=(c,x,y,a,b,r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b===undefined?a:b),r||0,0,TAU);g.fill()};
const rr=(x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const Rr=(c,x,y,w,h,r)=>F(c,()=>rr(x,y,w,h,r||0)),Po=(c,...p)=>F(c,()=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()});
const Ln=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const Sh=(c,o,w,f)=>{g.beginPath();f();g.fillStyle=c;g.fill();if(w){g.strokeStyle=o;g.lineWidth=w;g.lineJoin='round';g.stroke()}};
/* Element signs: each has its own shape, so colour is never the only cue. */
function sign(el,x,y,r,plain){if(!plain){El(INK,x,y,r*1.32);El(EC[el],x,y,r*1.12)}const c=plain?EC[el]:'#fff';g.save();g.translate(x,y);g.scale(r/10,r/10);
  if(el==='ember')F(c,()=>{g.moveTo(0,-9);g.bezierCurveTo(7,-3,7,0,6,4);g.bezierCurveTo(4,9,-4,9,-6,4);g.bezierCurveTo(-7,0,-4,-1,-3,-4);g.bezierCurveTo(-1,-3,0,-5,0,-9)});
  else if(el==='tide')F(c,()=>{g.moveTo(0,-9);g.bezierCurveTo(4,-3,7,0,6,4);g.bezierCurveTo(4,9,-4,9,-6,4);g.bezierCurveTo(-7,0,-4,-3,0,-9)});
  else if(el==='leaf'){F(c,()=>{g.moveTo(-6,7);g.bezierCurveTo(-9,-4,0,-8,8,-7);g.bezierCurveTo(8,3,3,8,-6,7)});Ln(plain?'#fff':EC[el],1.6,-6,7,3,-2)}
  else if(el==='stone')Po(c,-4,-7,4,-7,8,0,4,7,-4,7,-8,0);
  else Po(c,2,-9,-6,2,-1,2,-2,9,6,-2,1,-2);g.restore()}
/* ---- Bellfolk ---- */
const LOOK={
 toast:['sleigh','#e2703a','big','grin'],puddle:['bowl','#4aa3dc','dot','smile'],bramble:['cow','#5d9a44','squint','smile'],cobble:['cow','#8f8799','sleepy','flat'],fizz:['tube','#efb52c','wide','grin'],
 ada:['sleigh','#8fae3e','dot','cat'],gritta:['hand','#a08cae','squint','grin'],ferris:['hand','#3d78b8','wide','o'],mo:['cup','#d9503f','big','smile'],dot:['church','#f3c445','big','smile'],
 pebblin:['bowl','#a89aa8','dot','cat'],kettle:['cow','#cf5230','dot','flat'],auntie:['church','#8d3f45','squint','smile'],bung:['cow','#2f6d9e','squint','stache'],twins:['sleigh','#58b9d8','big','smile'],
 moss:['church','#4f8648','sleepy','flat'],thistle:['wind','#8fb84c','dot','o'],mica:['cup','#a58fd0','sleepy','cat'],tess:['church','#d9951c','squint','grin'],joan:['cup','#f0cd4e','wide','grin'],
 mere:['wind','#2a6fae','sleepy','smile'],root:['church','#7a9a45','sleepy','stache'],gong:['gong','#a98f7a','squint','stache'],finn:['cow','#d8482c','big','grin'],odal:['hand','#e0a020','sleepy','flat'],
 clover:['cow','#7dba4c','wide','cat'],echo:['church','#9c92bb','dot','o'],ivo:['sleigh','#e9b640','big','flat'],wren:['wind','#5aa0c4','sleepy','flat'],mitt:['cup','#dd6a4a','dot','smile'],first:['church','#f2b632','big','smile']
};
const BODY={
 church:{t:-54,w:20,f:-26,p(){g.moveTo(-23,-6);g.bezierCurveTo(-19,-14,-18,-20,-17,-34);g.bezierCurveTo(-15,-59,15,-59,17,-34);g.bezierCurveTo(18,-20,19,-14,23,-6);g.closePath()}},
 cow:{t:-48,w:22,f:-26,p(){g.moveTo(-25,-6);g.lineTo(-19,-42);g.quadraticCurveTo(-18,-49,-10,-49);g.lineTo(10,-49);g.quadraticCurveTo(18,-49,19,-42);g.lineTo(25,-6);g.closePath()}},
 sleigh:{t:-50,w:23,f:-29,p(){g.ellipse(0,-27,24,23,0,0,TAU)}},
 hand:{t:-48,w:19,f:-24,p(){g.moveTo(-24,-6);g.bezierCurveTo(-17,-16,-19,-26,-15,-38);g.bezierCurveTo(-11,-51,11,-51,15,-38);g.bezierCurveTo(19,-26,17,-16,24,-6);g.closePath()}},
 tube:{t:-62,w:15,f:-36,p(){rr(-16,-62,32,57,13)}},
 gong:{t:-60,w:26,f:-31,p(){g.ellipse(0,-32,27,27,0,0,TAU)}},
 bowl:{t:-38,w:27,f:-21,p(){g.moveTo(-28,-38);g.bezierCurveTo(-27,-12,-17,-5,0,-5);g.bezierCurveTo(17,-5,27,-12,28,-38);g.closePath()}},
 cup:{t:-50,w:19,f:-25,p(){g.moveTo(-22,-6);g.lineTo(-17,-38);g.quadraticCurveTo(-15,-51,0,-51);g.quadraticCurveTo(15,-51,17,-38);g.lineTo(22,-6);g.closePath()}},
 wind:{t:-56,w:22,f:-37,p(){g.moveTo(-24,-24);g.quadraticCurveTo(-25,-57,0,-57);g.quadraticCurveTo(25,-57,24,-24);g.quadraticCurveTo(0,-17,-24,-24)}}
};
function eyes(kind,y,lx,ly,mood,bl,gap){gap=gap||8;
  for(const s of[-1,1]){const x=s*gap;
    if(mood==='down'){Ln(INK,2.4,x-3,y-3,x+3,y+3);Ln(INK,2.4,x+3,y-3,x-3,y+3);continue}
    if(mood==='happy'){g.strokeStyle=INK;g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.arc(x,y+2,4,Math.PI*1.1,Math.PI*1.9);g.stroke();continue}
    if(mood==='hurt'){Ln(INK,2.6,x-s*3,y-3,x+s*2,y,x-s*3,y+3);continue}
    if(bl){Ln(INK,2.4,x-4,y,x+4,y);continue}
    const R=kind==='wide'?6.4:kind==='big'?5.6:kind==='dot'?3.2:5;
    if(kind==='dot'){El(INK,x+lx*.6,y+ly*.5,3.4,4.2);El('#fff',x+lx*.6+1.1,y+ly*.5-1.5,1.2);continue}
    El('#fff',x,y,R,R*1.08);El(INK,x+lx,y+ly,R*.56,R*.66);El('#fff',x+lx+1,y+ly-1.6,1.2);
    if(kind==='sleepy'||kind==='squint'){g.save();g.beginPath();g.ellipse(x,y,R+.5,R*1.15,0,0,TAU);g.clip();g.fillStyle=g._lid;if(kind==='sleepy')g.fillRect(x-7,y-8,14,8.2);else{g.translate(x,y);g.rotate(s*.35);g.fillRect(-8,-10,16,8)}g.restore()}
    if(mood==='ring')Ln(INK,2.6,x-s*5,y-R-2,x+s*4,y-R-4.5)}}
function mouth(k,y,mood){g.strokeStyle=INK;g.lineWidth=2.3;g.lineCap='round';
  if(mood==='ring'){El(INK,0,y+2,5.5,6.5);El('#e2606a',0,y+5,3.4,2.6);return}
  if(mood==='hurt'||mood==='down'){g.beginPath();g.arc(0,y+5,4,Math.PI*1.15,Math.PI*1.85);g.stroke();return}
  if(mood==='happy'||k==='grin'){F(INK,()=>{g.arc(0,y-1,6,0,Math.PI);g.closePath()});F('#fff',()=>g.rect(-4,y-1,8,1.8));return}
  g.beginPath();
  if(k==='smile')g.arc(0,y-3,5,.35,Math.PI-.35);else if(k==='flat'){g.moveTo(-4,y);g.lineTo(4,y)}
  else if(k==='o'){El(INK,0,y,2.6,3.2);return}
  else if(k==='cat'){g.arc(-3,y-2,3,0.1,Math.PI-.2);g.moveTo(6,y-1.6);g.arc(3,y-2,3,.2,Math.PI-.1)}
  else{F('#f5ead6',()=>{g.moveTo(0,y-4);g.quadraticCurveTo(12,y-5,14,y+4);g.quadraticCurveTo(6,y+5,0,y);g.quadraticCurveTo(-6,y+5,-14,y+4);g.quadraticCurveTo(-12,y-5,0,y-4)});return}g.stroke()}
const O=2.4;
const EXTRA={ /* [behind, in front] ; t = time, a = awakened */
 toast:[0,(t)=>{g.save();g.translate(0,-50);g.rotate(-.12+Math.sin(t*2)*.04);Sh('#e9b46a',INK,O,()=>{g.moveTo(-13,0);g.lineTo(-13,-12);g.bezierCurveTo(-21,-24,21,-24,13,-12);g.lineTo(13,0);g.closePath()});F('#f8dca0',()=>{g.moveTo(-9,-3);g.lineTo(-9,-12);g.bezierCurveTo(-13,-19,13,-19,9,-12);g.lineTo(9,-3);g.closePath()});Rr('#fff2a0',-4,-12,8,6,1.5);g.restore()}],
 puddle:[()=>{El('#bfeaff',0,-38,26,7)},(t)=>{El('#2f7fb8',0,-38,28,7.5);El('#8fd8ff',0,-38,25,5.6);const y=-41+Math.sin(t*2.4)*1.6;Sh('#fff',INK,2,()=>{g.moveTo(-13,y-5);g.lineTo(13,y-5);g.lineTo(7,y+3);g.lineTo(-7,y+3);g.closePath()});Sh('#ffe9e0',INK,2,()=>{g.moveTo(-6,y-5);g.lineTo(0,y-18);g.lineTo(6,y-5);g.closePath()})}],
 bramble:[0,(t)=>{Ln('#3f5f2a',6,-19,-42,-8,-50,6,-49,19,-42);for(let i=0;i<7;i++){const x=-20+i*6.6,y=-44-Math.sin(i/6*3.14)*7;Po(i%2?'#86c25a':'#6aa844',x-4,y+2,x,y-9,x+4,y+2)}El('#d23b4b',-11,-48,3.2);El('#d23b4b',9,-50,3.2)}],
 cobble:[0,()=>{Sh('#b9b0c4',INK,O,()=>g.ellipse(0,-51,17,6,0,0,TAU));Sh('#8b8298',INK,O,()=>g.ellipse(2,-59,12,5,0,0,TAU));Sh('#c9c2d2',INK,O,()=>g.ellipse(-1,-66,7,4,0,0,TAU))}],
 fizz:[0,(t)=>{Ln(INK,5,0,-62,0,-68,-6,-71,6,-75,-6,-79,0,-83);Ln('#d8dde8',2.4,0,-62,0,-68,-6,-71,6,-75,-6,-79,0,-83);El(INK,0,-87,6.5);El('#fff6b0',0,-87,4.6);if(Math.sin(t*9)>.3){Ln('#fff6b0',2,6,-90,11,-94,10,-89,15,-92)}}],
 ada:[0,()=>{Sh('#8a5a32',INK,O,()=>{g.moveTo(-24,-38);g.quadraticCurveTo(-20,-58,0,-58);g.quadraticCurveTo(20,-58,24,-38);g.quadraticCurveTo(0,-32,-24,-38)});for(let i=-2;i<3;i++)Ln('#6b4223',1.6,i*8-4,-38,i*6+4,-54);Ln(INK,5,0,-58,3,-66);Ln('#8a5a32',2.6,0,-58,3,-66)}],
 gritta:[()=>{Ln(INK,6,24,-4,30,-46);Ln('#9b6a3c',3.4,24,-4,30,-46);Sh('#cfd6e2',INK,O,()=>{g.moveTo(14,-42);g.quadraticCurveTo(30,-56,46,-40);g.quadraticCurveTo(30,-46,14,-42)})},()=>{Ln('#5a4a68',5,-14,-42,14,-42);El(INK,0,-43,6.4);El('#fff7c8',0,-43,4.4)}],
 ferris:[(t)=>{const a=Math.sin(t*1.3);g.globalAlpha*=.35;Po('#fff3b0',0,-62,a*70,-84,a*70,-50);g.globalAlpha/=.35},()=>{Sh('#f3efe6',INK,O,()=>rr(-8,-58,16,12,1));Rr('#d5483c',-8,-54,16,4);Sh('#fff3b0',INK,O,()=>rr(-6,-68,12,10,2));Sh('#d5483c',INK,O,()=>{g.moveTo(-9,-68);g.lineTo(0,-77);g.lineTo(9,-68);g.closePath()})}],
 mo:[0,(t)=>{Sh('#f0d9b0',INK,O,()=>rr(-20,-66,40,18,2));Rr('#c7402f',-20,-60,40,7);Ln(INK,5,8,-66,14,-84);Ln('#efd3a0',2.6,8,-66,14,-84);const f=1+Math.sin(t*11)*.12;El('#ff8a3a',14.5,-89,5*f,8*f);El('#ffe27a',14.5,-87,2.6,4.6)}],
 dot:[()=>{Sh('#a8503c',INK,O,()=>{g.moveTo(-27,0);g.lineTo(-27,-50);g.quadraticCurveTo(-27,-72,0,-72);g.quadraticCurveTo(27,-72,27,-50);g.lineTo(27,0);g.closePath()});F('#7d3527',()=>{g.moveTo(-20,0);g.lineTo(-20,-48);g.quadraticCurveTo(-20,-64,0,-64);g.quadraticCurveTo(20,-64,20,-48);g.lineTo(20,0);g.closePath()})},(t)=>{El(INK,0,-46,8);El('#f7f1e2',0,-46,6);El('#df4d3c',0,-46,3.4+Math.sin(t*3)*.4)}],
 pebblin:[0,(t)=>{El('#6f6476',0,-38,28,7.5);[[-15,-41,8,'#c9bfce'],[14,-42,9,'#a59aac'],[0,-45,10,'#dcd3e0'],[-5,-55,6,'#b3a6ba']].forEach(p=>Sh(p[3],INK,2,()=>g.ellipse(p[0],p[1],p[2],p[2]*.72,.2,0,TAU)));g.globalAlpha*=.5;Ln('#ffcfae',2.4,8,-56,11+Math.sin(t*3)*2,-62,8,-68);g.globalAlpha*=2}],
 kettle:[()=>{Sh('#a83e22',INK,O,()=>{g.moveTo(18,-26);g.quadraticCurveTo(34,-28,36,-46);g.lineTo(42,-44);g.quadraticCurveTo(42,-18,20,-14);g.closePath()});g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(0,-50,18,Math.PI,0);g.stroke();g.strokeStyle='#5d4037';g.lineWidth=3.4;g.stroke()},(t)=>{Sh('#e8734c',INK,O,()=>g.ellipse(0,-49,17,5.5,0,0,TAU));El(INK,0,-56,5);El('#ffd9a0',0,-56,3);g.globalAlpha*=.6;for(let i=0;i<3;i++){const k=(t*.8+i/3)%1;El('#fff',40+k*8,-50-k*22,2+k*5)}g.globalAlpha/=.6}],
 auntie:[()=>{Sh('#d9a5a0',INK,O,()=>{g.moveTo(-30,-8);g.quadraticCurveTo(-26,-36,0,-38);g.quadraticCurveTo(26,-36,30,-8);g.closePath()})},(t)=>{Sh('#b9583f',INK,O,()=>rr(-12,-76,24,24,2));Rr('#8f3f2c',-12,-66,24,3);Sh('#d8745a',INK,O,()=>rr(-15,-80,30,7,2));g.globalAlpha*=.55;for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;El('#4c4456',Math.sin(k*6+i)*5,-84-k*24,3+k*7)}g.globalAlpha/=.55}],
 bung:[0,()=>{Sh('#f6efdf',INK,O,()=>{g.moveTo(-22,-46);g.quadraticCurveTo(-26,-64,0,-64);g.quadraticCurveTo(26,-64,22,-46);g.closePath()});Sh('#22384f',INK,O,()=>rr(-20,-50,40,7,3));Ln('#e8b93c',2.6,0,-61,0,-53);Ln('#e8b93c',2.6,-4,-56,0,-53,4,-56)}],
 moss:[0,()=>{F('#6fae52',()=>{g.moveTo(-20,-34);g.quadraticCurveTo(-18,-60,0,-60);g.quadraticCurveTo(18,-60,20,-34);for(let i=0;i<5;i++)g.quadraticCurveTo(16-i*8,-30-((i%2)*8),12-i*8,-40)});Ln('#f0e6d0',4,-9,-58,-10,-66);Sh('#d5503f',INK,2,()=>{g.arc(-10,-66,8,Math.PI,0);g.closePath()});El('#fff',-12,-70,1.6);El('#fff',-7,-69,1.3);Ln('#f0e6d0',3,8,-57,10,-62);Sh('#e8a04a',INK,2,()=>{g.arc(10,-62,5,Math.PI,0);g.closePath()})}],
 thistle:[(t)=>{for(let i=0;i<13;i++){const a=Math.PI*(1.02+i/12*.96)+Math.sin(t*2+i)*.03;Ln('#b889cc',3,Math.cos(a)*14,-48+Math.sin(a)*8,Math.cos(a)*29,-50+Math.sin(a)*27)}for(let i=0;i<3;i++){const k=(t*.25+i/3)%1;El('#efe2f5',10+k*40,-70-Math.sin(k*5)*8,2)}},0],
 mica:[()=>{for(const p of[[-16,-42,-26,-68,-6,-48],[16,-42,26,-66,6,-48],[-8,-46,0,-82,9,-46]]){Sh('#cbb8f2',INK,O,()=>{g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);g.lineTo(p[4],p[5]);g.closePath()});Ln('#fff',1.6,(p[0]+p[2]*2)/3,(p[1]+p[3]*2)/3,(p[0]*2+p[2])/3+3,(p[1]*2+p[3])/3)}},(t)=>{if(Math.sin(t*2.2)>.8){Ln('#fff',2,0,-76,0,-66);Ln('#fff',2,-5,-71,5,-71)}}],
 tess:[0,(t)=>{Sh('#7a2f2a',INK,O,()=>rr(-20,-60,40,11,3));Rr('#f7e6b8',-14,-57,8,5,1);Rr('#f7e6b8',-3,-57,8,5,1);Rr('#f7e6b8',8,-57,8,5,1);Ln(INK,3,0,-60,-7,-74,9,-80);if(Math.sin(t*12)>.6)El('#fff6b0',9,-80,4);El(INK,0,-12,5.6);El('#fffbd6',0,-12,3.8)}],
 joan:[(t)=>{const n=9;Sh('#fff3a8',INK,O,()=>{for(let i=0;i<=n*2;i++){const a=Math.PI*(.95+i/(n*2)*1.1),r=i%2?20:36+Math.sin(t*8+i)*2;g[i?'lineTo':'moveTo'](Math.cos(a)*r,-38+Math.sin(a)*r)}g.closePath()})},0],
 mere:[(t)=>{Sh('#8fd0f0',INK,O,()=>{g.moveTo(-26,-34);g.bezierCurveTo(-34,-70,-2,-88,20,-72);g.bezierCurveTo(6,-76,2,-66,12,-58);g.closePath()})},(t)=>{El(INK,14,-66,6);El('#fdf3f6',14,-66,4.4);El('#fff',12.6,-67.4,1.4)}],
 root:[()=>{for(const s of[-1,1]){Ln(INK,6,s*14,-8,s*26,-2,s*32,-6);Ln('#6b4a2c',3.4,s*14,-8,s*26,-2,s*32,-6)}},(t)=>{Ln(INK,6,0,-54,2,-72);Ln('#6b4a2c',3.2,0,-54,2,-72);const w=Math.sin(t*1.6)*.1;g.save();g.translate(2,-72);g.rotate(w);Sh('#8cc458',INK,2,()=>g.ellipse(-9,-3,10,5,.5,0,TAU));Sh('#a8d870',INK,2,()=>g.ellipse(10,-5,10,5,-.5,0,TAU));for(let i=0;i<5;i++)El('#ffc4d8',Math.cos(i*1.257)*4.6,-11+Math.sin(i*1.257)*4.6,3.6);El('#ffe27a',0,-11,2.6);g.restore()}],
 gong:[()=>{Ln(INK,7,-31,0,-31,-66,31,-66,31,0);Ln('#8f4a35',3.6,-31,0,-31,-66,31,-66,31,0);for(const s of[-1,1])Ln('#d5483c',3,s*31,-60,s*31,-48)},()=>{g.strokeStyle='#7a6350';g.lineWidth=2;g.beginPath();g.arc(0,-32,21,0,TAU);g.stroke();Ln('#f7e6b8',2.4,0,-51,0,-56)}],
 finn:[()=>{Ln(INK,7,-24,-6,-33,-40);Ln('#8a5a32',4,-24,-6,-33,-40);Sh('#9aa3b2',INK,O,()=>rr(-46,-52,25,14,2))},()=>{Sh('#59606e',INK,O,()=>{g.moveTo(-22,-62);g.lineTo(18,-62);g.quadraticCurveTo(30,-62,32,-66);g.lineTo(18,-68);g.lineTo(-22,-68);g.closePath()});Sh('#737b8b',INK,O,()=>{g.moveTo(-10,-62);g.lineTo(-7,-54);g.lineTo(-14,-49);g.lineTo(14,-49);g.lineTo(7,-54);g.lineTo(10,-62);g.closePath()});El('#ff8a3a',-14,-65,3)}],
 odal:[0,(t)=>{Ln(INK,4,0,-48,0,-70);Sh('#6b6488',INK,O,()=>{g.moveTo(-28,-66);g.quadraticCurveTo(-24,-92,0,-92);g.quadraticCurveTo(24,-92,28,-66);g.quadraticCurveTo(19,-72,10,-66);g.quadraticCurveTo(0,-72,-10,-66);g.quadraticCurveTo(-19,-72,-28,-66)});Ln('#8f88b0',2,0,-90,-9,-68);Ln('#8f88b0',2,0,-90,9,-68);if(Math.sin(t*5)>.75)Ln('#ffe27a',2.6,20,-62,15,-52,21,-52,16,-42)}],
 clover:[()=>{for(const s of[-1,1])Sh('#f3e8d0',INK,O,()=>{g.moveTo(s*14,-46);g.quadraticCurveTo(s*34,-46,s*32,-64);g.quadraticCurveTo(s*24,-52,s*12,-52);g.closePath()})},()=>{El('#fff',-11,-14,6,4.5,.3);El('#fff',14,-34,4,5,.3);Ln(INK,3,2,-48,5,-58);for(let i=0;i<4;i++)Sh('#4f9a3c',INK,1.6,()=>g.ellipse(5+Math.cos(i*1.571+.8)*5,-63+Math.sin(i*1.571+.8)*5,4.6,4.6,0,0,TAU))}],
 echo:[(t)=>{g.globalAlpha*=.3;for(let i=2;i>0;i--){g.save();g.translate(-i*8,-i*2+Math.sin(t*2-i*.7)*2);g.fillStyle='#c9bfe6';g.beginPath();BODY.church.p();g.fill();g.restore()}g.globalAlpha/=.3},()=>{g.strokeStyle='#e9e0fa';g.lineWidth=2;for(const r of[6,11]){g.beginPath();g.arc(0,-50,r,Math.PI*1.15,Math.PI*1.85);g.stroke()}}],
 ivo:[(t)=>{const w=Math.sin(t*5)*.14;for(const s of[-1,1]){g.save();g.translate(s*16,-32);g.rotate(s*w);Sh('#f5e2b8',INK,O,()=>{g.moveTo(0,0);g.bezierCurveTo(s*14,-40,s*42,-34,s*34,-6);g.bezierCurveTo(s*34,16,s*12,16,0,4);g.closePath()});El('#d9952c',s*22,-12,6);El(INK,s*22,-12,2.6);g.restore()}},(t)=>{for(const s of[-1,1]){g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.moveTo(s*5,-49);g.quadraticCurveTo(s*8,-62,s*17,-64);g.stroke();El('#fff3b0',s*17,-64,3.6+Math.sin(t*4+s)*.7)}}],
 wren:[()=>{for(const x of[-14,-20,17])Ln('#5a7a48',3,x,-40,x*1.3,-76);Rr('#7a4f30',-29,-82,6,15,3);Rr('#7a4f30',19,-80,6,15,3)},(t)=>{g.save();g.translate(0,-57+Math.abs(Math.sin(t*1.2)));Sh('#e9f4fa',INK,2,()=>g.ellipse(0,-6,9,7,0,0,TAU));Po(INK,8,-8,15,-6,8,-4);El(INK,4,-8,1.5);Sh('#a8cfe2',INK,2,()=>g.ellipse(-4,-5,6,3.6,.4,0,TAU));g.restore()}],
 mitt:[(t)=>{for(const s of[-1,1]){const y=-22+Math.sin(t*2.4+s)*2;Sh('#f4d9b0',INK,O,()=>{g.ellipse(s*29,y,10,12,0,0,TAU)});Sh('#f4d9b0',INK,2,()=>g.ellipse(s*20,y-6,4.5,6,s*.6,0,TAU));Rr('#c4493a',s*29-9,y+7,18,6,3)}},()=>{Sh('#c4493a',INK,O,()=>{g.moveTo(-20,-42);g.quadraticCurveTo(-18,-64,0,-64);g.quadraticCurveTo(18,-64,20,-42);g.closePath()});Sh('#f4d9b0',INK,O,()=>rr(-22,-47,44,8,4));El(INK,0,-67,7.4);El('#f4d9b0',0,-67,5.4)}],
 first:[(t)=>{for(let i=0;i<12;i++){const a=i/12*TAU+t*.25,r=i%2?44:52;Po(i%2?'#ffd97a':'#fff0b8',Math.cos(a-.09)*28,-34+Math.sin(a-.09)*28,Math.cos(a)*r,-34+Math.sin(a)*r,Math.cos(a+.09)*28,-34+Math.sin(a+.09)*28)}},()=>{g.strokeStyle='#fff3cf';g.lineWidth=2.4;g.beginPath();g.moveTo(-18,-14);g.quadraticCurveTo(0,-8,18,-14);g.stroke();Sh('#fff3cf',INK,O,()=>{g.moveTo(-10,-53);g.lineTo(-13,-65);g.lineTo(-5,-59);g.lineTo(0,-70);g.lineTo(5,-59);g.lineTo(13,-65);g.lineTo(10,-53);g.closePath()})}]
};
/* st: t, mood, lx, ly, blink */
function hero(id,aw,st){const L=LOOK[id],B=BODY[L[0]],c=st.fl?mix(L[1],'#ffffff',.6):L[1],t=st.t||0,q=H[id].q,dk=mix(c,'#2a1838',.42),lt=mix(c,'#ffffff',.42);
  if(id==='twins'&&!st.in){for(const s of[-1,1]){g.save();g.translate(s*15,s>0?0:-5);g.scale(.72,.72);hero(id,aw,Object.assign({},st,{in:s,t:t+s}));g.restore()}return}
  if(aw){/* awakened: ribbon tails, a halo of little bells and gold trim */
    const w=Math.sin(t*3);for(const s of[-1,1])Sh(s<0?'#ffcf4a':'#ffe59a',INK,2,()=>{g.moveTo(-6,B.t+16);g.bezierCurveTo(-26,B.t+14+w*3,-34,-22+s*9,-48,-18+s*12+w*4);g.lineTo(-42,-6+s*12+w*4);g.bezierCurveTo(-30,-10+s*9,-18,B.t+28,-4,B.t+26);g.closePath()});
    g.strokeStyle='#ffd85a';g.lineWidth=2.4;g.globalAlpha*=.85;g.beginPath();g.ellipse(0,B.t-6,34,10,-.06,0,TAU);g.stroke();g.globalAlpha/=.85}
  const E=EXTRA[id]||[0,0];if(E[0])E[0](t,aw);
  /* feet and clapper */
  const fs=st.walk?Math.sin(t*11)*4:0;El(INK,-9,-2-Math.max(0,fs),7,4.6);El(INK,9,-2-Math.max(0,-fs),7,4.6);El(dk,-9,-3-Math.max(0,fs),5,3);El(dk,9,-3-Math.max(0,-fs),5,3);
  if(L[0]==='wind')for(let i=0;i<4;i++){const x=-16+i*10.6,y=-22,h=i===1||i===2?17:12,s=Math.sin(t*2.4+i)*1.5;Sh(i%2?lt:c,INK,2,()=>rr(x-3.6+s,y,7.2,h,3))}
  g.beginPath();B.p();const gr=g.createLinearGradient(-24,0,26,0);gr.addColorStop(0,lt);gr.addColorStop(.35,c);gr.addColorStop(1,dk);g.fillStyle=gr;g.fill();
  g.save();g.beginPath();B.p();g.clip();
  if(L[0]==='sleigh'){Rr(INK,-15,-13,30,3.6,2);El(INK,-15,-11,3.4);El(INK,15,-11,3.4)}
  if(L[0]==='cup')for(let i=0;i<9;i++)El(dk,-14+(i%5)*7+(i>4?3:0),-46+(i>4?6:0),1.3);
  if(L[0]!=='bowl'&&L[0]!=='wind'&&L[0]!=='sleigh'&&L[0]!=='gong'){g.fillStyle=aw?'#ffd85a':q?mix('#e9ecf5',c,q===2?.1:.25):lt;g.globalAlpha*=aw||q?1:.7;g.fillRect(-30,-13,60,q===2||aw?4.4:3);g.globalAlpha/=aw||q?1:.7}
  if(L[0]==='bowl'&&(q||aw)){g.fillStyle=aw?'#ffd85a':'#e9ecf5';g.fillRect(-30,-34,60,3)}
  g.globalAlpha*=.35;El('#fff',-B.w*.62,B.t*.62,3.6,11,.12);g.globalAlpha/=.35;
  if(aw){g.globalAlpha*=.8;for(let i=0;i<6;i++){const k=(t*.35+i*.37)%1;El('#fff6c8',Math.sin(i*2.4)*B.w*.8,-8+k*(B.t+8),1.6*(1-Math.abs(k-.5)*1.4))}g.globalAlpha/=.8}
  g.restore();g.strokeStyle=aw?'#5a3a12':INK;g.lineWidth=aw?3:2.6;g.lineJoin='round';g.beginPath();B.p();g.stroke();
  if(aw&&L[0]!=='wind'){g.strokeStyle='#ffd85a';g.lineWidth=1.3;g.stroke()}
  if(L[0]==='hand'&&id!=='ferris'&&id!=='odal'){Sh('#8a5a32',INK,O,()=>rr(-4.5,-64,9,17,4))}
  if(E[1])E[1](t,aw);
  const m=st.mood,lx=clamp(st.lx===undefined?1.6:st.lx,-2.4,2.4),ly=clamp(st.ly||0,-2,2),gp=L[0]==='tube'?6.4:8;g._lid=mix(c,dk,.25);
  if(id==='ivo'||id==='mica'||id==='ferris'||1){eyes(L[2],B.f,lx,ly,m,st.blink,gp);g.globalAlpha*=.4;El('#ff7a6a',-gp-5,B.f+7,3.6,2.4);El('#ff7a6a',gp+5,B.f+7,3.6,2.4);g.globalAlpha/=.4;mouth(L[3],B.f+(L[0]==='wind'?9:L[0]==='bowl'?9:10),m)}
  if(aw)for(let i=0;i<3;i++){const a=t*1.4+i*2.094,x=Math.cos(a)*34,y=B.t-6+Math.sin(a)*10;if(Math.sin(a)>-.4){El(INK,x,y,5);El('#ffe27a',x,y,3.4)}}
}
/* Height of each bell with its hat. Very tall ones are drawn a little smaller, so labels and heads keep apart. */
const TALL={toast:74,puddle:60,bramble:60,cobble:71,fizz:94,ada:67,gritta:62,ferris:78,mo:98,dot:73,pebblin:61,kettle:70,auntie:86,bung:66,twins:50,moss:75,thistle:78,mica:83,tess:84,joan:76,mere:80,root:86,gong:68,finn:70,odal:93,clover:70,echo:62,ivo:68,wren:84,mitt:75,first:74};
const fitH=id=>Math.min(1,80/TALL[id]);
/* Half width and height of each foe, so none is cut off at the edge */
const WIDE={lint:26,gild:28,button:23,pillow:37,cork:23,moth:42,spool:31,glass:24,glove:32,globe:28,wool:86,barrel:84,dustwing:98,still:56,palm:66,hush:80},HIGH={wool:172,barrel:138,dustwing:154,still:160,palm:152,hush:172};
/* ---- The Hush: soft, muffled things with stitched mouths ---- */
function fuzz(c,x,y,rx,ry,n,t,o){Sh(c,o||INK,2.4,()=>{for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU,k=i%2?.88:1.06+Math.sin(i*7.3+t*1.5)*.03;g[i?'lineTo':'moveTo'](x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k)}g.closePath()})}
function hushFace(x,y,s,st){const m=st.mood;g.save();g.translate(x,y);g.scale(s,s);
  for(const k of[-1,1]){if(m==='down'||m==='dizzy'){Ln('#fff4dc',2.4,k*8-3,-3,k*8+3,3);Ln('#fff4dc',2.4,k*8+3,-3,k*8-3,3)}else if(m==='sleep'||st.blink)Ln('#fff4dc',2.4,k*8-4,0,k*8,2,k*8+4,0);
    else{F(m==='charge'?'#ffd34a':'#fff4dc',()=>{g.moveTo(k*13,-5);g.quadraticCurveTo(k*8,5,k*3,-1);g.closePath()});El(INK,k*8-1.8,-.6,1.8)}}
  Ln(INK,2,-7,9,7,9);for(let i=-2;i<3;i++)Ln(INK,1.8,i*3.2,6.6,i*3.2,11.4);g.restore()}
const FART={
 lint(c,d,l,t,st){fuzz(c,0,-22,23,21,13,t);g.globalAlpha*=.5;El(l,-8,-31,8,5,-.4);g.globalAlpha*=2;Ln(d,2,12,-38,20,-46,15,-50);hushFace(-2,-22,1,st)},
 gild(c,d,l,t,st){g.globalAlpha*=.3;El('#fff0a0',0,-24,38+Math.sin(t*5)*3);g.globalAlpha/=.3;fuzz('#ffd24a',0,-22,22,20,13,t,'#6a4210');El('#fff3b8',-8,-30,7,5,-.4);hushFace(-2,-22,1,st);for(let i=0;i<3;i++){const a=t*2+i*2.1;Ln('#fff',2,Math.cos(a)*30-3,-24+Math.sin(a)*20,Math.cos(a)*30+3,-24+Math.sin(a)*20)}},
 button(c,d,l,t,st){Sh(c,INK,2.6,()=>g.ellipse(0,-26,22,23,0,0,TAU));g.strokeStyle=d;g.lineWidth=3;g.beginPath();g.ellipse(0,-26,17,18,0,0,TAU);g.stroke();hushFace(-1,-27,.95,st);Ln(INK,3,-8,-4,-10,2);Ln(INK,3,8,-4,10,2);Ln(l,2.4,0,-49,6,-58,-2,-64)},
 pillow(c,d,l,t,st){const p=st.mood==='charge'?1.12+Math.sin(t*24)*.03:1;g.save();g.scale(p,p);Sh(c,INK,2.8,()=>{g.moveTo(-34,-56);g.quadraticCurveTo(0,-48,34,-56);g.quadraticCurveTo(28,-28,34,0);g.quadraticCurveTo(0,-7,-34,0);g.quadraticCurveTo(-28,-28,-34,-56)});g.save();g.globalAlpha*=.5;for(let i=-2;i<3;i++)Ln(l,4,i*11-3,-50,i*11+3,-6);g.restore();for(const q of[[-34,-56],[34,-56],[34,0],[-34,0]])El(d,q[0],q[1],4);hushFace(-3,-29,1.2,st);g.restore()},
 cork(c,d,l,t,st){const op=st.open;Sh('#c99a62',INK,2.6,()=>rr(-19,-44,38,42,7));for(let i=0;i<8;i++)El('#a5773f',-13+(i*37%27),-38+(i*23%32),2,1.4);g.save();if(op){g.translate(14,-8);g.rotate(.9)}Sh(c,INK,2.6,()=>rr(-22,-58,44,17,5));Rr(l,-17,-55,20,4,2);g.restore();hushFace(-2,-26,1,st)},
 moth(c,d,l,t,st){const w=Math.sin(t*(st.mood==='sleep'?2:15))*.35;g.save();g.translate(0,-14+Math.sin(t*3)*4);for(const s of[-1,1]){g.save();g.translate(s*6,-22);g.rotate(s*(w-.1));Sh(c,INK,2.4,()=>{g.moveTo(0,0);g.bezierCurveTo(s*12,-34,s*40,-26,s*30,0);g.bezierCurveTo(s*30,18,s*10,14,0,4);g.closePath()});El(d,s*19,-8,5.5);El(l,s*19,-8,2.4);g.restore()}fuzz(l,0,-20,11,15,9,t);g.scale(.7,.7);hushFace(-1,-30,1,st);g.restore()},
 spool(c,d,l,t,st){Sh('#d9b27c',INK,2.6,()=>rr(-22,-54,44,10,4));Sh('#d9b27c',INK,2.6,()=>rr(-22,-10,44,10,4));Sh(c,INK,2.6,()=>rr(-17,-45,34,36,5));for(let i=0;i<5;i++)Ln(i%2?l:d,1.8,-16,-41+i*7,16,-38+i*7);hushFace(-1,-29,.95,st);Ln('#e8edf5',3,22,-60,30,-30+Math.sin(t*3)*3);Ln(l,1.6,17,-24,26,-18,30,-30)},
 glass(c,d,l,t,st){Ln(INK,9,0,-16,0,0);Ln(d,5,0,-16,0,-1);Sh(c,INK,2.8,()=>g.ellipse(0,-38,23,26,0,0,TAU));El(st.shine?'#fff':'#a9c3d8',0,-38,17,20);g.save();g.beginPath();g.ellipse(0,-38,17,20,0,0,TAU);g.clip();g.globalAlpha*=.7;Po('#fff',-16,-30,4,-60,12,-60,-10,-20);g.restore();g.save();g.translate(-1,-38);const q=Object.assign({},st);for(const k of[-1,1])El(INK,k*7,-2,4.4,q.mood==='sleep'||q.blink?1:4.4);Ln(INK,2,-6,8,6,8);for(let i=-1;i<2;i++)Ln(INK,1.8,i*4,6,i*4,10);if(q.mood==='dizzy'){Ln(INK,2.4,-12,-20,-4,-6,-10,4,2,14)}g.restore()},
 glove(c,d,l,t,st){const w=Math.sin(t*4)*.06;for(let i=0;i<4;i++){const a=-.5+i*.3+w*(i-1.5)*2;g.save();g.translate(-14+i*9.4,-38);g.rotate(a*.6);Sh(c,INK,2.4,()=>rr(-5.5,-26+(i===0||i===3?6:0),11,28,5.5));g.restore()}Sh(c,INK,2.4,()=>g.ellipse(-24,-26,7,12,-.8,0,TAU));Sh(c,INK,2.6,()=>rr(-21,-44,42,38,11));F(c,()=>rr(-19,-42,38,20,8));Sh(l,INK,2.6,()=>rr(-22,-10,44,10,4));hushFace(-1,-27,1,st)},
 globe(c,d,l,t,st){Sh(d,INK,2.6,()=>{g.moveTo(-24,0);g.lineTo(-19,-13);g.lineTo(19,-13);g.lineTo(24,0);g.closePath()});g.save();if(st.mood==='charge')g.rotate(Math.sin(t*26)*.07);Sh(mix(c,'#ffffff',.55),INK,2.8,()=>g.ellipse(0,-37,27,27,0,0,TAU));El('#fff',0,-18,19,6);for(let i=0;i<8;i++){const a=t*(st.mood==='charge'?6:.9)+i*2.3;El('#fff',Math.cos(a+i)*18,-38+Math.sin(a*1.3)*16,2)}hushFace(-1,-37,1.05,st);g.globalAlpha*=.6;El('#fff',-12,-51,6,4,-.6);g.globalAlpha/=.6;g.restore()}
};
const BART={ /* bosses, about 150 tall */
 wool(c,d,l,t,st){const b=Math.sin(t*1.6)*2,up=st.mood==='charge'?-10-Math.sin(t*20)*1.5:0;for(const s of[-1,1]){Ln(INK,9,s*22,-108+b,s*66,-160+b+up);Ln('#e9dcc0',5,s*22,-108+b,s*66,-160+b+up);El(INK,s*67,-162+b+up,8);El('#d5483c',s*67,-162+b+up,5.6)}
  fuzz(mix(c,'#efe4d8',.35),0,-60+b/2,66,58,20,t);for(let i=0;i<9;i++){const x=-44+(i%3)*44+(i>2&&i<6?-10:0),y=-88+(i/3|0)*30;g.strokeStyle=mix(c,'#5a4a68',.4);g.lineWidth=3;g.beginPath();for(let a=0;a<9;a+=.5)g.lineTo(x+Math.cos(a)*a*1.5,y+b/2+Math.sin(a)*a*1.5);g.stroke()}
  fuzz('#f3eadf',0,-116+b,34,22,14,t);hushFace(-3,-82+b,2,st);for(const s of[-1,1]){g.strokeStyle='#e8b93c';g.lineWidth=3.4;g.beginPath();g.arc(-3+s*17,-83+b,14,0,TAU);g.stroke()}Ln('#e8b93c',3.4,-6,-84+b,0,-84+b);for(const s of[-1,1])fuzz(mix(c,'#efe4d8',.5),s*62,-34+(st.mood==='charge'?-44:0)+b,17,15,10,t)},
 barrel(c,d,l,t,st){for(const s of[-1,1]){for(let i=0;i<2;i++){Ln(INK,10,s*46,-26-i*16,s*(70+i*4),-34-i*20,s*(80),-2-i*10);Ln('#a8623a',5.6,s*46,-26-i*16,s*(70+i*4),-34-i*20,s*80,-2-i*10)}}Sh('#b8794a',INK,3.4,()=>{g.moveTo(-48,-6);g.quadraticCurveTo(-68,-58,-46,-108);g.lineTo(46,-108);g.quadraticCurveTo(68,-58,48,-6);g.closePath()});for(let i=-2;i<3;i++){g.strokeStyle='#8a5530';g.lineWidth=2.4;g.beginPath();g.moveTo(i*18,-106);g.quadraticCurveTo(i*25,-58,i*18,-8);g.stroke()}Ln('#6b7484',8,-56,-84,0,-80,56,-84);Ln('#6b7484',8,-54,-26,0,-22,54,-26);
  g.save();if(st.open){g.translate(46,-128);g.rotate(1+Math.sin(t*6)*.06);g.translate(0,96)}Sh('#d9a86a',INK,3.2,()=>rr(-32,-136,64,32,8));Rr('#efc890',-24,-131,32,7,3);for(let i=0;i<6;i++)El('#a5773f',-22+i*9,-116+(i%2)*6,2.4,1.8);g.restore();
  if(st.open){El(INK,0,-107,44,8);g.globalAlpha*=.8;for(let i=0;i<4;i++){const k=(t*.7+i/4)%1;El('#bfeaff',-24+i*16,-110-k*44,4*(1-k)+2)}g.globalAlpha/=.8}hushFace(-3,-62,2,st);for(let i=0;i<5;i++)Po('#efe0bd',-24+i*10,-36,-15+i*10,-36,-19.5+i*10,-28)},
 dustwing(c,d,l,t,st){const w=Math.sin(t*4)*.12-(st.mood==='charge'?.25:0),y=Math.sin(t*2)*5;g.save();g.translate(0,y-16);for(const s of[-1,1]){g.save();g.translate(s*10,-70);g.rotate(s*w);Sh(mix(c,'#4a2f4a',.35),INK,3.2,()=>{g.moveTo(0,10);g.bezierCurveTo(s*20,40,s*62,46,s*58,12);g.bezierCurveTo(s*50,0,s*20,0,0,0);g.closePath()});Sh(c,INK,3.2,()=>{g.moveTo(0,0);g.bezierCurveTo(s*10,-74,s*88,-88,s*84,-30);g.bezierCurveTo(s*80,14,s*22,18,0,10);g.closePath()});El(l,s*50,-34,18);El(INK,s*50,-34,12);El('#ffd34a',s*50+(-3),-34,6);for(let i=0;i<4;i++)El(l,s*(26+i*13),-2-i*5,3.4);g.restore()}
  fuzz(l,0,-60,22,40,14,t);fuzz('#fff0dc',0,-88,26,14,12,t);for(const s of[-1,1]){g.strokeStyle=INK;g.lineWidth=3.4;g.beginPath();g.moveTo(s*8,-108);g.quadraticCurveTo(s*14,-134,s*36,-136);g.stroke();for(let i=0;i<4;i++)Ln(INK,2.4,s*(14+i*6),-124-i*3.4,s*(16+i*6),-134-i*2)}hushFace(-2,-106,1.5,st);g.restore()},
 still(c,d,l,t,st){Sh('#c9973a',INK,3.6,()=>{g.moveTo(-52,0);g.lineTo(-44,-120);g.quadraticCurveTo(0,-172,44,-120);g.lineTo(52,0);g.closePath()});for(const s of[-1,1])for(let i=0;i<4;i++)El('#f2cd6a',s*(47-i*1.4),-20-i*28,5);El('#f2cd6a',0,-146,9);El(EC.tide,0,-146,5.4);g.save();g.beginPath();g.moveTo(-40,-8);g.lineTo(-34,-114);g.quadraticCurveTo(0,-154,34,-114);g.lineTo(40,-8);g.closePath();const q=g.createLinearGradient(0,-140,0,0);q.addColorStop(0,st.shine?'#ffffff':'#bfe0f0');q.addColorStop(1,st.shine?'#cdf0ff':'#3f6f96');g.fillStyle=q;g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.clip();g.globalAlpha*=.5;for(let i=0;i<5;i++)Ln('#fff',2,-40,-30-i*9+Math.sin(t*2+i)*3,40,-30-i*9-Math.sin(t*2+i)*3);Po('#fff',-40,-60,10,-150,26,-150,-40,-30);g.restore();for(const k of[-1,1]){const by=st.blink||st.mood==='sleep'?1.6:9;El(INK,-3+k*14,-84,8,by);if(by>2)El(st.mood==='charge'?'#ffd34a':'#fff',-5+k*14,-86,3)}Ln(INK,3,-16,-58,12,-58);for(let i=-2;i<3;i++)Ln(INK,2.6,-2+i*6,-63,-2+i*6,-53);if(st.mood==='dizzy'){Ln('#fff',3,-30,-120,-8,-90,-20,-60,10,-30);Ln('#fff',3,-8,-90,20,-100)}},
 palm(c,d,l,t,st){const cu=st.mood==='charge'?.5:0;Sh(mix(c,'#6a5a48',.35),INK,3.4,()=>rr(-40,-22,80,22,8));for(let i=0;i<6;i++)Ln(INK,2,-32+i*13,-18,-32+i*13,-5);for(let i=0;i<4;i++){g.save();g.translate(-30+i*20,-92);g.rotate((-.3+i*.2)+Math.sin(t*1.7+i)*.05-cu*.3);Sh(c,INK,3.2,()=>rr(-10,-56+(i===0||i===3?14:i===1?4:0),20,62,10));Ln(d,2.4,-6,-20,6,-20);g.restore()}g.save();g.translate(-40,-52);g.rotate(-.9+Math.sin(t*2)*.08);Sh(c,INK,3.2,()=>rr(-11,-40,22,50,11));g.restore();Sh(c,INK,3.4,()=>rr(-43,-104,86,88,22));F(c,()=>rr(-39,-101,78,30,14));El(INK,0,-66,27,st.blink?3:19);if(!st.blink){El('#fff4dc',0,-66,23,15.6);El(st.mood==='charge'?'#ffb020':'#6a4ca0',-6,-66,11);El(INK,-7,-66,5);El('#fff',-10,-70,2.6)}if(st.mood==='dizzy')for(let i=0;i<3;i++)Ln(INK,3,-14+i*10,-74,-8+i*10,-58);Ln(INK,2.6,-16,-34,16,-34);for(let i=-3;i<4;i++)Ln(INK,2.2,i*4.8,-38,i*4.8,-30)},
 hush(c,d,l,t,st){const n=9;g.save();g.globalAlpha*=.35;El('#0d0a1c',0,-70,96+Math.sin(t)*4,92);g.restore();Sh('#2b2247',INK,3.6,()=>{g.moveTo(-74,0);g.bezierCurveTo(-82,-90,-54,-168,0,-170);g.bezierCurveTo(54,-168,82,-90,74,0);for(let i=0;i<n;i++){const x=74-148*(i+.5)/n;g.quadraticCurveTo(x,-16+Math.sin(t*2+i)*6,74-148*(i+1)/n,0)}});g.save();g.globalAlpha*=.8;for(let i=0;i<16;i++){const x=Math.sin(i*4.7)*52,y=-20-((i*29)%130);El(i%3?'#6f63a8':'#cfc3ff',x*(1-Math.abs(y+60)/320),y,1.4+Math.sin(t*2+i)*.7)}g.restore();g.strokeStyle='#5a4a8a';g.lineWidth=3;for(const s of[-1,1]){g.beginPath();g.moveTo(s*30,-150);g.bezierCurveTo(s*56,-110,s*40,-60,s*58,-14);g.stroke()}
  const gl=.55+Math.sin(t*3)*.15;g.save();g.globalAlpha*=gl;El(EC[st.el]||'#ffd34a',0,-48,30);g.globalAlpha/=gl;g.translate(0,-28);g.scale(.8,.8);Sh('#f2b632',INK,3,()=>BODY.church.p());El(INK,0,-4,5);g.restore();
  g.save();g.translate(0,-116);for(const k of[-1,1]){if(st.mood==='dizzy'){Ln('#fff4dc',4,k*20-8,-8,k*20+8,8);Ln('#fff4dc',4,k*20+8,-8,k*20-8,8)}else F(st.mood==='charge'?'#ffd34a':'#fff4dc',()=>{g.moveTo(k*36,-12);g.quadraticCurveTo(k*22,st.blink?-4:14,k*8,0);g.closePath()})}Ln('#cfc3ff',3,-18,22,18,22);for(let i=-3;i<4;i++)Ln('#cfc3ff',2.6,i*5.4,17,i*5.4,27);g.restore()}
};
function foe(key,el,st){const boss=key[0]==='b'&&key.length===2,cap=key[0]==='c'&&key.length===2,look=boss?BOSSES[+key[1]].look:cap?CAPS[+key[1]].look:key,base0=mix(EC[el],'#8f869c',.38);st.el=el;const base=st.fl?mix(base0,'#ffffff',.6):base0,d=mix(base,'#2a2038',.4),l=mix(base,'#ffffff',.45);
  if(boss){BART[look](base,d,l,st.t,st);return}
  if(cap){g.save();g.scale(1.75,1.75);FART[look](base,d,l,st.t,st);g.restore();/* a captain's hat */const y={pillow:-94,cork:-98,moth:-104,glass:-108,glove:-112,globe:-108}[look];g.save();g.translate(0,y+(look==='moth'?Math.sin(st.t*3)*6:0));Sh('#3a2f5a',INK,3,()=>{g.moveTo(-30,4);g.quadraticCurveTo(-26,-22,0,-26);g.quadraticCurveTo(26,-22,30,4);g.quadraticCurveTo(0,-6,-30,4)});El('#e8b93c',0,-13,6);g.restore();return}
  FART[look](base,d,l,st.t,st)}
/* ---- Scenery: painted once per area into its own canvas ---- */
function hills(c,y,amp,seed,H,st){F(c,()=>{g.moveTo(-10,H);for(let x=-10;x<=410;x+=10)g.lineTo(x,y+Math.sin(x*.012+seed)*amp+Math.sin(x*.031+seed*2.3)*amp*.4);g.lineTo(410,H);g.closePath()});
  if(st){g.setLineDash([7,6]);g.strokeStyle=st;g.lineWidth=2;g.beginPath();for(let x=-10;x<=410;x+=10)g.lineTo(x,y+7+Math.sin(x*.012+seed)*amp+Math.sin(x*.031+seed*2.3)*amp*.4);g.stroke();g.setLineDash([])}}
const sky=(H,...c)=>{const q=g.createLinearGradient(0,0,0,H*.62);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));g.fillStyle=q;g.fillRect(0,0,400,H)};
function ground(H,y,a,b){const q=g.createLinearGradient(0,y,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,y,400,H-y+4)}
/* One outline per cloud, so no circles show through each other */
const cloud=(c,x,y,k)=>F(c,()=>{for(const p of[[-40,4,17,11],[-20,-4,20,15],[2,-10,23,18],[24,-3,19,14],[42,5,15,10],[0,6,44,9]]){g.moveTo(x+(p[0]+p[2])*k,y+p[1]*k);g.ellipse(x+p[0]*k,y+p[1]*k,p[2]*k,p[3]*k,0,0,TAU)}});
const SCENE=[
 (H,y,r,side)=>{sky(H,'#7ec8d8','#c9ead2','#fff0c2');if(!side){El('#fff6d2',300,y-120,38);g.globalAlpha=.35;El('#fff6d2',300,y-120,58);g.globalAlpha=1}g.globalAlpha=.85;cloud('#fff',70,y-190,1);cloud('#fff',210,y-240,.7);cloud('#fff',340,y-215,.8);g.globalAlpha=1;
  hills('#a9cfa0',y-62,18,1,H,'#8fbb8c');/* giant thimbles */for(const p of[[62,y-20,1.25],[330,y-26,.9]]){g.save();g.translate(p[0],p[1]);g.scale(p[2],p[2]);Sh('#b9c4d0','#7d8a9c',3,()=>{g.moveTo(-30,20);g.lineTo(-23,-52);g.quadraticCurveTo(-20,-74,0,-74);g.quadraticCurveTo(20,-74,23,-52);g.lineTo(30,20);g.closePath()});for(let i=0;i<20;i++)El('#94a1b3',-18+(i%5)*9,-58+(i/5|0)*14,2.6);Rr('#8593a6',-31,8,62,9,3);Rr('#6b4a3a',-8,-6,16,26,8);g.restore()}
  hills('#8cc07e',y-26,12,3,H,'#72a868');ground(H,y,'#8fc870','#5f9f56');g.setLineDash([9,8]);g.strokeStyle='#b4dd90';g.lineWidth=2.4;for(let i=0;i<4;i++){g.beginPath();for(let x=-10;x<=410;x+=20)g.lineTo(x,y+30+i*(H-y)/4+Math.sin(x*.02+i)*8);g.stroke()}g.setLineDash([]);
  for(let i=0;i<26;i++){const x=r()*400,Y=y+12+r()*(H-y-20),k=.6+(Y-y)/(H-y)*.6;Ln('#4d8a48',2*k,x,Y,x,Y-13*k);El(['#fff','#f6c94a','#ef7f6b','#c48ad8'][i%4],x,Y-15*k,4*k);El('#fff8',x-1,Y-16*k,1.4*k)}},
 (H,y,r,side)=>{sky(H,'#1c2b3c','#29485a','#3a6a70');for(let i=0;i<9;i++)for(let j=0;j<7;j++){g.globalAlpha=.12+r()*.12;Rr('#8fc0c0',i*48-(j%2)*24,40+j*((y-40)/7),44,(y-40)/7-5,4)}g.globalAlpha=1;
  const pipe=(p,w,c,h)=>{Ln('#14202c',w+5,...p);Ln(c,w,...p);g.globalAlpha=.5;Ln(h,w*.25,...p.map((v,i)=>v-w*.22));g.globalAlpha=1};pipe([-10,y-190,120,y-190,120,y-70,60,y-70,60,y-30],20,'#b8683c','#ffc08a');pipe([410,y-230,300,y-230,300,y-120,360,y-120,360,y-20],16,'#7d9a78','#d5efc0');pipe([200,0,200,y-150,250,y-150],12,'#8a7a9a','#e2d5f2');Sh('#c99a62','#14202c',3,()=>rr(248,y-160,20,20,4));
  for(const p of[[30,1.1,'#3f7f8a'],[180,.9,'#6a8a4a'],[335,1.2,'#8a5a5a']]){g.save();g.translate(p[0],y+4);g.scale(p[1],p[1]);Sh(p[2],'#14202c',3,()=>{rr(-22,-62,44,62,12);rr(-8,-88,16,30,4)});g.globalAlpha=.35;Rr('#fff',-15,-54,6,40,3);g.globalAlpha=1;Rr('#e9dcb8',-14,-38,28,20,2);g.restore()}
  ground(H,y,'#4a6f74','#2d474f');for(let i=0;i<5;i++)for(let j=0;j<6;j++)Rr(['#527a7e','#456a70','#4c7378'][(i+j)%3],j*76-(i%2)*38+2,y+4+i*(H-y)/5,72,(H-y)/5-5,6);for(let i=0;i<7;i++){const x=r()*400,Y=y+20+r()*(H-y-40);El('#6fb4c0',x,Y,24+r()*22,6+r()*4);El('#a8e0e4',x-5,Y-1,10,2)}},
 (H,y,r,side)=>{sky(H,'#33233f','#5a3848','#8a5548');for(let i=-3;i<8;i++)Ln('#432c3e',5,i*60,0,i*60+80,y);/* round window */if(!OX){g.globalAlpha=.16;Po('#ffe6b0',250,y-230,320,y-160,150,H,-40,H);g.globalAlpha=1}El('#2a1c30',290,y-190,60);El('#f5dca0',290,y-190,52);El('#fff6da',302,y-200,20);Ln('#2a1c30',6,290,y-244,290,y-136);Ln('#2a1c30',6,236,y-190,344,y-190);
  Ln('#2a1c30',18,-10,y-150,200,y-330);Ln('#7a4f3c',12,-10,y-150,200,y-330);Ln('#2a1c30',16,-10,y-100,410,y-100);Ln('#6a4334',10,-10,y-100,410,y-100);for(const x of[60,120,160]){Ln('#2a1c30',2,x,y-100,x,y-70);Sh(['#c46a4a','#6a8a9a','#b89a4a'][x/40%3|0],'#2a1c30',2.4,()=>{g.moveTo(x-14,y-68);g.lineTo(x+14,y-68);g.lineTo(x+18,y-34);g.lineTo(x-18,y-34);g.closePath()})}
  for(const p of[[44,y+6,70,46,'#8a4f3a'],[352,y+8,84,58,'#5a6a5a'],[340,y-48,52,34,'#a87a4a']]){Sh(p[4],'#2a1c30',3,()=>rr(p[0]-p[2]/2,p[1]-p[3],p[2],p[3],5));Rr('#e0b060',p[0]-6,p[1]-p[3]*.62,12,9,2);Ln('#2a1c30',2.4,p[0]-p[2]/2,p[1]-p[3]*.6,p[0]+p[2]/2,p[1]-p[3]*.6)}
  ground(H,y,'#9a6548','#5e3a34');for(let i=0;i<7;i++){const Y=y+(H-y)*Math.pow(i/7,1.3);Ln('#6d4336',2.4,0,Y,400,Y);for(let j=0;j<3;j++)Ln('#6d4336',2,(j*150+i*63)%420,Y,(j*150+i*63)%420,Y+(H-y)/6)}g.globalAlpha=.55;El('#c4504a',200,y+(H-y)*.6,170,(H-y)*.3);g.globalAlpha=.5;El('#e8b070',200,y+(H-y)*.6,140,(H-y)*.24);El('#c4504a',200,y+(H-y)*.6,118,(H-y)*.19);g.globalAlpha=1},
 (H,y,r,side)=>{sky(H,'#1a2450','#3a4a86','#8f9fd0');for(let i=0;i<50;i++){g.globalAlpha=.4+r()*.6;El('#fff',r()*400,r()*(y-60),.8+r()*1.2)}g.globalAlpha=1;if(!side){g.globalAlpha=.2;El('#fff',110,y-200,64);g.globalAlpha=1;El('#f6f2dc',110,y-200,44);El('#e2dcc0',98,y-210,8);El('#e2dcc0',124,y-188,11)}hills('#4a5a94',y-40,22,2,H);hills('#35457a',y-14,12,5,H);
  ground(H,y,'#6f8fc4','#22386a');g.globalAlpha=.55;for(let i=0;i<16;i++){const Y=y+6+i*(H-y)/16;const q=16+r()*22,q2=32+r()*44;if(!side)Rr('#f6f2dc',110-q,Y,q2,3,2)}g.globalAlpha=.18;for(let i=0;i<14;i++)Rr('#fff',r()*340,y+r()*(H-y),60+r()*60,2.4,1);g.globalAlpha=1;
  for(const p of[[110,.62],[110,.86],[290,.6],[300,.86]]){}El('#5a7ab0',200,y+(H-y)*.56,185,(H-y)*.36);El('#86a8d4',200,y+(H-y)*.545,180,(H-y)*.345);El('#9dbce0',190,y+(H-y)*.5,120,(H-y)*.2);
  for(const x of[8,24,40,372,388]){Ln('#26405a',4,x,y+20,x+(x>200?-8:8),y-60-r()*30);Rr('#5a3a34',x+(x>200?-12:4),y-84-r()*10,8,24,4)}for(const p of[[330,y-30,.4],[356,y-22,-.3],[70,y-12,.2]]){g.save();g.translate(p[0],p[1]);g.rotate(p[2]);Sh('#cfe6f6','#26305a',2.6,()=>{g.moveTo(-10,20);g.lineTo(-14,-30);g.lineTo(4,-48);g.lineTo(14,16);g.closePath()});Ln('#fff',2.4,-7,-22,3,-36);g.restore()}},
 (H,y,r,side)=>{sky(H,'#2a1c44','#5a2f5c','#c4604e');for(let i=0;i<9;i++){const h=60+r()*110;Rr('#3a2550',i*48-14,y-h,46,h+10,3);for(let j=0;j<4;j++)if(r()<.6){g.globalAlpha=.8;Rr('#ffcf7a',i*48-6+(j%2)*18,y-h+12+(j>>1)*26,9,12,2)}g.globalAlpha=1}
  for(let k=0;k<3;k++){g.strokeStyle='#1e1430';g.lineWidth=2.4;g.beginPath();g.moveTo(-10,y-250+k*46);g.quadraticCurveTo(200,y-170+k*46,410,y-262+k*46);g.stroke();for(let i=0;i<9;i++){const q=(i+.5)/9,x=-10+420*q,Y=(1-q)*(1-q)*(y-250+k*46)+2*q*(1-q)*(y-170+k*46)+q*q*(y-262+k*46)+7;g.globalAlpha=.25;El(['#ffd36a','#ff8f6a','#9fe0d0'][(i+k)%3],x,Y,12);g.globalAlpha=1;El(['#ffd36a','#ff8f6a','#9fe0d0'][(i+k)%3],x,Y,5)}}
  for(const p of[[56,'#d5503f','#fff0d8'],[344,'#3f8a86','#fff0d8']]){g.save();g.translate(p[0],y+6);Rr('#4a2c3c',-52,-60,104,60,3);Rr('#7a4a3a',-56,-34,112,34,3);for(let i=0;i<4;i++)Sh(['#e8a04a','#7a9ad0','#c46aa0','#8ab060'][i],'#1e1430',2,()=>{rr(-44+i*25,-52,13,18,6);rr(-47+i*25,-47,6,9,3)});for(let i=0;i<6;i++){F(i%2?p[2]:p[1],()=>{g.moveTo(-60+i*20,-98);g.lineTo(-40+i*20,-98);g.lineTo(-40+i*20,-76);g.arc(-50+i*20,-76,10,0,Math.PI);g.closePath()})}Rr('#1e1430',-60,-101,120,4);Ln('#1e1430',4,-56,-76,-56,0);Ln('#1e1430',4,56,-76,56,0);g.restore()}
  ground(H,y,'#8a5a68','#4a3050');for(let j=0;j<7;j++)for(let i=0;i<9;i++){const h=(H-y)/7;Rr(['#946474','#7f5264','#8a5c6c'][(i*7+j*3)%3],i*52-(j%2)*26,y+j*h+2,48,h-5,9)}g.globalAlpha=.18;El('#ffcf7a',200,y+(H-y)*.4,170,60);g.globalAlpha=1},
 (H,y,r,side)=>{sky(H,'#101a38','#2a3f6e','#7f9cc0');for(let i=0;i<40;i++){g.globalAlpha=.4+r()*.6;El('#fff',r()*400,r()*(y-80),.8+r()*1.3)}g.globalAlpha=1;hills('#5a7298',y-30,26,4,H);
  /* the great silent bell */if(!side){Rr('#26304e',30,y-250,26,262,2);Rr('#26304e',344,y-250,26,262,2);Rr('#33406a',36,y-250,8,262);Rr('#33406a',350,y-250,8,262);Rr('#26304e',10,y-270,380,28,3);Rr('#e9f2fa',6,y-280,388,14,7);Ln('#1a2240',10,200,y-244,200,y-222);Sh('#8a7440','#1a2240',4,()=>{g.moveTo(112,y-68);g.bezierCurveTo(136,y-96,138,y-130,144,y-170);g.bezierCurveTo(152,y-236,248,y-236,256,y-170);g.bezierCurveTo(262,y-130,264,y-96,288,y-68);g.closePath()});Rr('#6b5a34',118,y-92,164,8,3);g.globalAlpha=.3;El('#fff',160,y-150,8,44,.1);g.globalAlpha=1;El('#e9f2fa',200,y-214,40,9);El('#1a2240',200,y-62,15)}
  ground(H,y,'#e6eff8','#9db4d0');for(let i=0;i<6;i++){g.globalAlpha=.5;El('#fff',r()*400,y+r()*(H-y),70+r()*60,9)}g.globalAlpha=.35;for(let i=0;i<8;i++)El('#7f9cc0',r()*400,y+10+r()*(H-y),36+r()*30,5);g.globalAlpha=1;for(const x of[18,384]){El('#f6fbff',x,y+4,40,18)}},
 (H,y,r,side)=>{sky(H,'#4a5aa8','#d58fa8','#ffd9a0');if(!side){El('#fff3cf',200,y-60,54);g.globalAlpha=.25;El('#fff3cf',200,y-60,92);g.globalAlpha=1}for(let i=0;i<14;i++){g.globalAlpha=.5+r()*.4;const x=r()*400,Y=y-190+r()*180;cloud('#ffe9e0',x,Y,.75+r()*.4)}g.globalAlpha=1;for(let i=0;i<9;i++){const Y=y-14-i*26,w=120-i*11,x=200+Math.sin(i*.7)*90;Rr('#b88a6a',x-w/2,Y,w,9,3);Rr('#f0cfa0',x-w/2,Y-3,w,6,3)}ground(H,y,'#f0cfa0','#b8846a');for(let i=0;i<6;i++){const h=(H-y)/6;Rr(i%2?'#e2bb8c':'#ecc898',-6,y+i*h,412,h-4,4);Rr('#fbe4bd',-6,y+i*h,412,4)}}
];
/* ================= SOUND ================= */
let AC=null,out=null,lastHit=0,musT=0,musI=0;
function wake(){if(AC){if(AC.state==='suspended')try{AC.resume().catch(()=>{})}catch(e){}return}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();out=AC.createGain();out.gain.value=P.snd?.5:0;const k=AC.createDynamicsCompressor();out.connect(k);k.connect(AC.destination)}catch(e){AC=null}}
function tone(f,d,v,type,slide,at){if(!AC||!P.snd||AC.state!=='running')return;try{const t=AC.currentTime+(at||0),o=AC.createOscillator(),q=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.006);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(out);o.start(t);o.stop(t+d+.02)}catch(e){}}
function bell(f,v,d,at){tone(f,d,v,'sine',0,at);tone(f*2.01,d*.7,v*.45,'sine',0,at);tone(f*2.76,d*.45,v*.3,'sine',0,at);tone(f*5.4,d*.18,v*.16,'sine',0,at)}
let nbuf=null;function puff(v,d,fr){if(!AC||!P.snd||AC.state!=='running')return;try{if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=AC.createBufferSource(),q=AC.createGain(),b=AC.createBiquadFilter(),t=AC.currentTime;s.buffer=nbuf;b.type='lowpass';b.frequency.value=fr||700;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(q);q.connect(out);s.start(t);s.stop(t+d)}catch(e){}}
const PEN=[0,2,4,7,9],nt=(i,o)=>(o||262)*Math.pow(2,(PEN[((i%5)+5)%5]+12*Math.floor(i/5))/12);
const HN={};HEROES.forEach((h,i)=>HN[h.id]=(h.r==='guard'?0:h.r==='mender'?4:h.r==='tuner'?6:3)+i%4);
const KEYS=[262,220,233,247,208,277,294];
function music(dt){if(!AC||!P.snd||mode!=='fight'||paused)return;musT-=dt;if(musT>0)return;const big=B&&B.E.some(e=>(e.boss||e.cap)&&!e.dead);musT=big?.23:.3;const b=KEYS[sceneNo()]/2,i=musI++,pat=big?[0,3,5,3,0,2,5,7]:[0,2,4,2,5,4,2,1];if(i%8===0)tone(b/2,1.1,.13,'triangle');if(big&&i%2===0)puff(.05,.07,300);if(i%2===0||big)tone(nt(pat[i%8]+((i>>3)%4===3?1:0),b*2),.35,.035,'triangle')}
/* ================= STATE ================= */
const $=i=>document.getElementById(i),app=$('app'),cv=$('c'),cx=cv.getContext('2d'),KEY='bellfolk-hush-save';
const calm=()=>mq.matches;const mq=matchMedia('(prefers-reduced-motion:reduce)');
let P=null,fresh0=false;try{const t=localStorage.getItem(KEY);if(t)P=loadSave(t)}catch(e){}
if(!P){P=freshSave();fresh0=true}
const save=()=>{P.last=Date.now();P.pend=[cur,...queue].filter(q=>q&&(q.kind==='hero'||q.kind==='area'||q.kind==='end')).map(q=>({kind:q.kind,id:q.id,a:q.a,q:q.q,isNew:q.isNew,copy:q.copy,notes:q.notes,from:q.from}));try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
let lockT=0,resumeT=0,askT=0,mode='camp',B=null,run=null,paused=false,sc=1,cw=375,ch=812,fh=600,gy=280,US=1,clock=0,acc=0,last=0,hold=0,shake=0,manual=0,endT=0,result=null,sheet='',sel='',placing=false,queue=[],cur=null,sayT=0,buf=[0,0,0,0],fightNo=0,wasWave=-1,slowmo=0;
const VS=new Map(),bits=[],floats=[],shots=[],rings=[];
const fmt=n=>{n=Math.round(n);return n<1e4?String(n):n<1e6?(n/1e3).toFixed(n<1e5?1:0)+'k':(n/1e6).toFixed(1)+'M'};
/* Icons drawn as small svg, no picture files */
const ic={note:'<svg width="17" height="17" viewBox="0 0 20 20"><path d="M7 15V4l9-2v10" fill="none" stroke="#f4b93a" stroke-width="2.6"/><ellipse cx="5" cy="15.5" rx="3.6" ry="2.8" fill="#f4b93a"/><ellipse cx="14" cy="13" rx="3.6" ry="2.8" fill="#f4b93a"/></svg>',
 wish:'<svg width="17" height="17" viewBox="0 0 20 20"><path d="M10 1l2.6 6.4L19 10l-6.4 2.6L10 19l-2.6-6.4L1 10l6.4-2.6z" fill="#8fdcff" stroke="#231c33" stroke-width="1.2"/></svg>',
 clap:'<svg width="17" height="17" viewBox="0 0 20 20"><path d="M10 2v8" stroke="#ff9d5a" stroke-width="3.4" stroke-linecap="round"/><circle cx="10" cy="14" r="4.6" fill="#ff9d5a" stroke="#231c33" stroke-width="1.2"/></svg>',
 star:on=>'<svg width="13" height="13" viewBox="0 0 20 20"><path d="M10 1l2.7 6 6.3.7-4.700 4.300 1.400 6.500L10 15.200 4.300 18.500l1.400-6.500L1 7.700 7.300 7z" fill="'+(on?'#f4b93a':'#0003')+'" stroke="'+(on?'#8a5a10':'#0004')+'" stroke-width="1.2"/></svg>',
 x:'<svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16" stroke="#fff4de" stroke-width="3" stroke-linecap="round"/></svg>',
 snd:on=>'<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 8h4l5-4v14l-5-4H3z" fill="#fff4de"/>'+(on?'<path d="M15 7q3 4 0 8M17.500 4.500q5 6.500 0 13" fill="none" stroke="#fff4de" stroke-width="2" stroke-linecap="round"/>':'<path d="M15 8l5 6M20 8l-5 6" stroke="#ff8a70" stroke-width="2.4" stroke-linecap="round"/>')+'</svg>',
 menu:'<svg width="20" height="20" viewBox="0 0 20 20"><path d="M6 4v12M14 4v12" stroke="#fff4de" stroke-width="4" stroke-linecap="round"/></svg>'};
const stars=(n,k)=>'<span class="sts">'+[1,2,3].map(i=>ic.star(i<=n).replace(/13/g,k||13)).join('')+'</span>';
/* Portraits: each drawn once, then reused */
const port={};
function portrait(id,aw,px){const key=id+(aw?'*':'')+px;if(port[key])return port[key];const c=document.createElement('canvas'),R=Math.min(devicePixelRatio||1,2);c.width=c.height=px*R;const o=g;g=c.getContext('2d');const k=px*R/104;g.scale(k,k);g.translate(id==='finn'?56:id==='kettle'?48:52,99);const s=Math.min(1.06,88/TALL[id]);g.scale(s,s);hero(id,aw,{t:.4,mood:'idle'});g=o;return port[key]=c}
function fport(key,el,px){const k0='f'+key+el+px;if(port[k0])return port[k0];const c=document.createElement('canvas'),R=Math.min(devicePixelRatio||1,2),boss=key.length===2;c.width=c.height=px*R;const o=g;g=c.getContext('2d');const k=px*R/(boss?190:86);g.scale(k,k);g.translate(boss?95:43,boss?key[0]==='b'?183:172:78);if(key==='b2')g.scale(.94,.94);foe(key,el,{t:.4,mood:'idle'});g=o;return port[k0]=c}
const put=(host,c)=>{const d=document.createElement('canvas');d.width=c.width;d.height=c.height;d.getContext('2d').drawImage(c,0,0);host.replaceWith(d);return d};
/* fill placeholders <i data-p="id"> with portraits after writing html */
function paint(root){root.querySelectorAll('i[data-p]').forEach(e=>{const id=e.dataset.p;put(e,e.dataset.f?fport(id,e.dataset.f,72):portrait(id,+e.dataset.aw,78))})}
/* ================= LAYOUT ================= */
/* On a slow phone the field is drawn at fewer pixels, so play stays smooth. */
/* OX: how far the picture reaches past the 400 across that every phone shows, on each side. SP: how much further apart the two teams stand then. */
let seen='',sharp=2,slowN=0,OX=0,SP=0;
function fit(){const w=Page.innerWidth,h=Page.innerHeight,ph=$('bar').offsetHeight,k=w+'x'+h+'/'+ph;if(k===seen)return;const first=!seen;seen=k;cw=w;ch=h;app.classList.toggle('wide',w>h*.85&&w>620);const mid=Math.min(w,Math.max(320,Math.round(h*.6))),r=Math.min(devicePixelRatio||1,sharp,Math.max(1,Math.sqrt(3.4e6/(w*h)))),fhp=h-ph+4;cv.style.width=cw+'px';cv.style.height=fhp+'px';cv.width=Math.round(cw*r);cv.height=Math.round(fhp*r);sc=cv.width/w*mid/400;OX=Math.max(0,(w/mid*400-400)/2);SP=Math.min(60,OX*.2);fh=cv.height/sc;gy=fh*(fh<460?.56:fh<590?.52:.47);US=clamp(fh/490,.8,1.3)*(fh<460?.94:1)}
const sceneNo=()=>run?6:Math.min(5,(B&&mode!=='camp'?B.spec.a:P.stage>=STAGES?5:P.stage/PER|0));
const bgs=new Map();
function backdrop(){const a=sceneNo(),n=B&&!run&&mode!=='camp'?B.spec.n:P.stage,done=a===6||P.stage>=(a+1)*PER,mute=done?0:(.3*(1-(n%PER)/PER)+.05)*(a?1:.6),k=a+'/'+cv.width+'x'+cv.height+'/'+mute.toFixed(2);let c=bgs.get(k);if(c)return c;if(bgs.size>3)bgs.delete(bgs.keys().next().value);
  c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const o=g,cg=c.getContext('2d');cg.scale(sc,sc);
  /* past the middle the land carries on, mirrored so it meets. The sun, the moon and the great bell stay in the middle. */
  const tile=side=>{const t=document.createElement('canvas');t.width=Math.round(400*sc);t.height=c.height;g=t.getContext('2d');g.scale(t.width/400,sc);SCENE[a](fh,gy,rngOf(a*77+5),side);return t},n2=Math.ceil(OX/400);if(n2){const t=tile(1);for(let i=-n2;i<=n2;i++){if(!i)continue;cg.save();cg.translate(OX+i*400,0);if(i%2){cg.translate(400,0);cg.scale(-1,1)}cg.drawImage(t,-.4,0,400.8,fh);cg.restore()}cg.drawImage(tile(0),OX,0,400,fh);g=cg}else{g=cg;SCENE[a](fh,gy,rngOf(a*77+5))}
  if(mute){g.globalCompositeOperation='saturation';g.globalAlpha=mute*1.6;g.fillStyle='#808080';g.fillRect(0,0,400+2*OX,fh);g.globalCompositeOperation='source-over';g.globalAlpha=mute*.28;g.fillStyle='#b9aecb';g.fillRect(0,0,400+2*OX,fh);g.globalAlpha=1}
  g=o;bgs.set(k,c);return c}
const spotH=s=>[[142,.6],[158,.92],[46,.635],[58,.985]][s],spotY=f=>gy+(fh-gy)*((f-.5)*1.72)-6;
function placeH(s){const p=spotH(s);return[p[0]-SP,spotY(p[1]*.98)]}
const lookOf=k=>k.length===2?(k[0]==='b'?BOSSES:CAPS)[+k[1]].look:k,BS=.84;
const sizeOf=(u)=>US*(u.boss?BS:u.cap?1.6:1.04);
function placeF(u){const p=placeF0(u);p[0]+=SP;return p}
function placeF0(u){const edge=393-WIDE[lookOf(u.key)]*sizeOf(u);if(u.boss||u.cap)return[Math.min(302,edge),spotY(.9)];if(u.guard)return[Math.min(edge,[0,226,232,340,352][u.lane]||230),spotY([0,.62,.97,.6,.985][u.lane]||.8)];
  const n=u.of,i=u.lane,Q=n<=2?[[270,.66],[290,.93]]:n===3?[[252,.63],[264,.94],[346,.78]]:n===4?[[248,.62],[256,.94],[338,.68],[350,.97]]:[[242,.62],[248,.95],[318,.6],[326,.8],[354,.97]];const q=Q[i]||[340,.8];return[Math.min(edge,q[0]),spotY(q[1])]}
function vs(u){let v=VS.get(u.id);if(!v){const p=u.side?placeF(u):placeH(u.slot);v={x:p[0]+(u.side?190:0),y:p[1],ox:0,oy:0,vx:0,sq:0,fl:0,hop:0,hpv:u.hp/u.max,mood:'',mt:0,dt:0,bl:Math.random()*4,s:Math.random()*9,rot:0};VS.set(u.id,v)}return v}
const HS=1.12;/* top of the head, hat and all */
const highOf=k=>k.length===2?(k[0]==='b'?HIGH[lookOf(k)]*BS:124*1.6/1.75):k==='pillow'||k==='glass'||k==='globe'||k==='glove'?68:60;
const top0=u=>{const v=vs(u);return v.y-(u.side?highOf(u.key):TALL[u.key]*fitH(u.key)*HS)*US};
const mid=u=>{const v=vs(u);return[v.x,v.y-(u.boss?68:u.cap?50:28)*US]};
/* ================= PARTICLES ================= */
function bit(x,y,vx,vy,t,c,r,k,gv){if(bits.length>190)bits.shift();bits.push({x,y,vx,vy,t,T:t,c,r,k:k||0,g:gv===undefined?260:gv,a:Math.random()*6})}
function burst(x,y,n,cols,v,k,r,gv){if(calm())n=Math.ceil(n*.4);for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.35+Math.random());bit(x,y,Math.cos(a)*q,Math.sin(a)*q-v*.3,.45+Math.random()*.5,cols[i%cols.length],(r||4)*(.6+Math.random()*.7),k,gv)}}
function float(x,y,s,c,z,life,o){if(floats.length>34)floats.shift();floats.push({x:clamp(x,30-OX,370+OX),y,s,c,z,t:life||.8,T:life||.8,o:o||INK,vy:-46})}
function wavee(x,y,c,R,t,w){rings.push({x,y,c,R,t,T:t,w:w||5});if(rings.length>16)rings.shift()}
/* One running number for each fighter: hits close together add up instead of piling up. */
const nums=new Map();
function num(u,n,k,crit){let q=nums.get(u.id);if(!q||q.k!==k||q.T-q.t>.55)q={k,n:0,crit:0,u,x:200,y:200};q.n+=n;q.crit=q.crit||crit;q.t=q.T=.95;q.p=1;nums.set(u.id,q)}
/* One message leads at a time. A smaller one waits on the line under it. p: how much it matters. */
let lead=null,under=null;
function lead_(s,c,z,p,o,life){const m={s,c,z,p,o:o||INK,t:life||1.1,T:life||1.1};if(!lead||p>=lead.p){if(lead&&lead.p>1&&p>lead.p)under=Object.assign(lead,{z:18,t:.9,T:.9});lead=m}else if(p>0)under=Object.assign(m,{z:18})}
const quake=n=>{if(!calm())shake=Math.min(1,Math.max(shake,n))};
/* ================= HINTS ================= */
let sayB=0;function say(s,t){const e=$('say');e.firstChild.textContent=s;e.hidden=false;sayT=t||3.2;sayB=(e.offsetTop+e.offsetHeight)*(400+2*OX)/cw;if(!calm()){e.firstChild.className='';void e.offsetWidth;e.firstChild.className='pop'}}
function tip(k,s,t){if(P.tips[k])return false;P.tips[k]=1;say(s,t||5);return true}
/* ================= FIGHT ================= */
/* The very first fight waits for the first tap, so it is never won by watching. */
const waiting=()=>mode==='fight'&&P.stage===0&&!!B&&!B.st.rings&&B.gap<=0;
function begin(spec,opt){B=battle(P,spec,opt);B.auto=!!P.auto&&P.stage>=3;mode='fight';manual=0;endT=0;result=null;VS.clear();shots.length=0;floats.length=0;nums.clear();lead=under=null;resumeT=0;askT=0;acc=0;hold=0;fightNo++;$('res').hidden=true;$('say').hidden=true;sheet='';$('sheet').hidden=true;
  if(P.stage===0){B.A.forEach((u,i)=>{if(u)u.en=[40,100,62,0][i]})}
  if(!run&&spec.n%PER===0&&spec.n===P.stage)say(AREAS[spec.a].l,4.2);
  ui();fit();cards()}
function startStage(n){run=null;begin(stageFor(P,n),{gild:n>=3&&Math.random()<.1?Math.random()*2|0:-1})}
function startRun(){run={f:1,seed:Math.random()*1e6|0,carry:null,bo:{},notes:0,wishes:0,claps:0,rec:false};startFloor()}
function startFloor(){if(run.carry&&run.f%5===0)for(const k in run.carry)if(!run.carry[k].hp)run.carry[k].hp=.45;begin(floorSpec(run.f,run.seed),{carry:run.carry,boons:run.bo,gild:Math.random()<.1?0:-1});if(run.f===1)say('Climb as far as you like. Every third floor you pick a boon.',4)}
const aim=()=>{if(!B)return null;const L=alive(B.E);if(!L.length)return null;const m=L.find(e=>e.id===manual);if(m)return m;const c=L.filter(e=>e.ch&&e.ch.pip>0).sort((a,b)=>b.ch.t/b.ch.dur-a.ch.t/a.ch.dur)[0];if(c)return c;B.tg=0;const d=defTarget(B);if(d&&d.mir>0){const o=L.find(e=>!(e.mir>0));if(o&&!d.boss&&!d.cap)return o}return d};
function tapCard(i){wake();if(resumeT>0){buf[i]=1.2;return}if(mode!=='fight'||paused){if(lockT<=0)campCard(i);return}const u=B.A[i];if(!u||u.dead)return;const t=aim();
  if(t&&ring(B,i,t.id)){buf[i]=0;pump();return}
  if(u.en>86||B.gap>0)buf[i]=.45;else{nope(i);tone(180,.07,.06,'triangle')}}
const nope=i=>{const c=$('cards').children[i];c.classList.remove('nope');void c.offsetWidth;c.classList.add('nope')};
function pump(){for(const e of B.ev)onEv(e);B.ev.length=0}
const nameOf=u=>u.side?u.f.n:u.d.n;
function onEv(e){const u=e.u,v=u?vs(u):null,m=u?mid(u):null;switch(e.t){
  case'wave':{manual=0;for(const f of B.E)P.foes[f.key]=1;const big=B.E.find(f=>f.boss||f.cap);if(big){B.gap=big.boss?3:2;say(big.f.n+'. '+big.f.t,big.boss?6:5);tone(big.boss?82:110,1.3,.3,'sawtooth',.7);bell(big.boss?98:147,.25,2)}else if(e.w)bell(nt(2+e.w,330),.07,.5);pips();
    if(!big&&!run){const n=B.spec.n;if(n===0&&e.w===0)say('Tap the glowing bell to ring it.',60);const k=B.E.map(f=>f.key).find(k=>!P.tips['f'+k]&&(FOES[k].c||FOES[k].cork||k==='moth'||k==='gild'));if(k&&n>0)tip('f'+k,FOES[k].n+': '+(k==='pillow'?'winds up a slam. Ring in the gold to stop it.':FOES[k].t[0].toLowerCase()+FOES[k].t.slice(1)),5.5)}break}
  case'atk':{const a=vs(e.u),b=mid(e.to);if(e.near){a.lx=(b[0]-a.x)*.45;a.ly=(vs(e.to).y-a.y)*.45;a.lt=.26}else{const s=mid(e.u);shots.push({x0:s[0]+(u.side?-14:14),y0:s[1],x1:b[0],y1:b[1],t:0,T:u.side?.3:.26,c:u.side?'#6b5f80':EC[u.el],el:u.el,r:u.side?5:6});a.sq=-.12}break}
  case'hit':{v.fl=e.dot?.05:.12;if(!e.dot)v.sq=e.big?.26:.14;
    if(u.side||e.big||e.n>u.max*.08)num(u,e.n,'d',e.crit);
    if(!e.dot){burst(m[0],m[1],e.big?7:3,e.s&&!e.s.side?[EC[e.el||'spark'],EL2[e.el||'spark'],'#fff']:['#cfc4de','#8f84a6'],e.big?150:80,0,e.big?5:3);if(clock-lastHit>.05){lastHit=clock;puff(e.big?.22:.07,e.big?.16:.06,e.big?900:1500);if(e.crit)bell(1320,.05,.25)}if(e.big&&!u.side)quake(.35);}break}
  case'heal':if(e.n>u.max*.03){num(u,e.n,'h');for(let i=0;i<4;i++)bit(m[0]+(Math.random()-.5)*36,v.y-Math.random()*30,0,-50,.7,'#a6f08a',5,2,0)}break;
  case'shield':wavee(m[0],m[1],'#bfe6ff',40,.4,4);break;
  case'shbreak':burst(m[0],m[1],7,['#bfe6ff','#fff'],130,3,4);break;
  case'die':v.dt=.001;if(u.side){burst(m[0],m[1],u.boss?46:u.cap?28:7,['#e9e0f2','#b9aecb',EL2[u.el]],u.boss?240:140,1,u.boss?12:7,-20);for(let i=0;i<(u.boss?12:u.cap?5:1);i++)bit(m[0],m[1],(Math.random()-.5)*110,-90-Math.random()*60,1.3,'#f4b93a',9,4,-10);bell(nt(3+(B.E.length-alive(B.E).length)*1,523),.14,.6);puff(.2,.2,500);P.st.kills++;if(u.boss||u.cap){slowmo=calm()?0:.9;quake(.8);[0,2,4,7].forEach((k,i)=>bell(nt(k,392),.2,1.6,i*.11))}if(u.key==='gild'){lead_('A wish!','#8fdcff',32,4,0,1.4);[4,6,8,10].forEach((k,i)=>bell(nt(k,523),.14,.8,i*.08))}else hold=Math.max(hold,.035)}else{tone(300,.7,.2,'triangle',.4);quake(.5);lead_(u.d.n+' is down','#ff8f7a',22,2)}break;
  case'ring':{if(sayT>30){sayT=0;$('say').hidden=true;tip('ring','Your team fights by itself. You ring the bells when they glow.',4.5)}const a=vs(u),s=mid(u),c=EC[e.el];a.hop=1;a.mood='ring';a.mt=.7;wavee(s[0],s[1],EL2[e.el],48,.35,4);burst(s[0],s[1],3,[c,EL2[e.el]],90,3,4);lead_(u.d.un,EL2[e.el],20,0,0,.7);const k=HN[u.key];bell(nt(k,262),.2,1);
    if(e.strike&&!(e.tg.mir>0)){const L=e.f.all?alive(B.E):[e.tg];for(const q of L){const b=mid(q);shots.push({x0:s[0],y0:s[1],x1:b[0],y1:b[1],t:0,T:.13,c,el:e.el,r:e.f.all?11:16,big:1})}}
    if(!P.tips.gold&&P.st.rings+B.st.rings>8&&P.stage>1&&0)tip('gold','');if(B.st.rings===3&&P.stage===0)tip('aim','Tap a foe to aim at it.',4);break}
  case'chord':{const lv=e.chain,z=Math.min(46,20+lv*6);lead_(e.c.n+(lv>1?' x'+lv:''),'#fff',z,lv>2?3:2,EC[e.b],1.2);wavee(m[0],m[1],EL2[e.a],44+lv*26,.5,3+lv*2);if(lv>1)wavee(m[0],m[1],EL2[e.b],30+lv*24,.45,3+lv*2);burst(m[0],m[1],lv*lv*3+4,[EC[e.a],EC[e.b],EL2[e.a],'#fff'],190+lv*30,3,6);for(let i=0;i<Math.min(5,1+lv);i++)bell(nt(lv*2+i*2,330),.12+lv*.02,.9,i*.05);if(lv>1){hold=Math.max(hold,.03*lv);quake(.12*lv)}
    if(!P.chords[e.key]&&!B['n'+e.key]){B['n'+e.key]=1;under={s:'New chord: '+e.c.n+', '+e.c.t[0].toLowerCase()+e.c.t.slice(1,-1),c:'#fff',z:18,p:1,o:INK,t:2,T:2}}break}
  case'break':{lead_(e.gold?(e.close?'Just in time!':'Perfect!'):'Stopped',e.gold?'#ffd34a':'#fff',e.gold?42:26,e.gold?4:2,0,1.3);wavee(m[0],m[1],e.gold?'#ffd34a':'#fff',e.gold?130:80,.5,e.gold?12:7);burst(m[0],m[1],e.gold?38:8,['#ffd34a','#fff','#ff9d5a'],e.gold?250:160,3,6);if(e.gold)[0,4,7,9].forEach((k,i)=>bell(nt(k,440),.18,1,i*.045));else bell(440,.18,.7);hold=Math.max(hold,e.gold?.13:.06);quake(e.gold?.6:.3);tip('dizzy','Dizzy foes take triple damage. Ring everything now!',3.6);break}
  case'crackd':tone(620,.1,.12,'square',.8);break;
  case'dizzy':break;
  case'charge':{tone(e.k==='sip'?520:160,.5,.13,e.k==='sip'?'sine':'sawtooth',e.k==='sip'?.6:1.5);if(e.k==='slam'||e.k==='dive')tip('charge','It is winding up. Wait until its bar turns gold, then ring a bell to stop it.',4.5);else if(e.k==='sip')tip('sip','It wants a full bell. Ring every full one while it reaches.',4.5);else if(e.k==='brace')tip('brace','Nothing stops this. Shield or heal just before it lands.',4.5);break}
  case'mirror':wavee(m[0],m[1],'#fff',80,.5,8);bell(1568,.12,.9);tip('mir','It shines: strikes will bounce back. Hold your rings.',4.5);break;
  case'unmirror':burst(m[0],m[1],10,['#fff','#cdf0ff'],120,3,5);tone(900,.2,.08,'sine',.6);break;
  case'bounce':{const b=mid(e.tg);lead_('Bounced back','#ff8f7a',28,4);wavee(b[0],b[1],'#ff8f7a',120,.5,9);tone(1200,.35,.2,'square',.35);quake(.6);break}
  case'cork':wavee(m[0],m[1],'#e9b46a',60,.4,6);tone(240,.1,.2,'square',.7);if(u.boss||u.cap)lead_('Corked','#e9d3b0',22,1);break;
  case'pop':lead_('Pop!','#ffe45a',42,4,0,1.2);burst(m[0],top0(u)+20,18,['#c99a62','#fff','#8fd8ff'],240,3,6);tone(320,.16,.35,'sine',3);hold=Math.max(hold,.1);break;
  case'call':lead_('Moths, to me!','#fff',22,1);tip('call','Her moths take the hits for her. Tap a moth to aim.',4);break;
  case'land':if(e.k==='slam'||e.k==='dive'){v.lx=-70;v.lt=.3;quake(.9);puff(.5,.35,260);const y=placeH(e.k==='slam'?1:3),x=(e.k==='slam'?150:52)-SP;wavee(x,y[1]-30,'#fff4de',110,.4,12);burst(x,y[1],18,['#efe4d2','#b9aecb'],200,1,8)}else if(e.k==='brace'){quake(1);puff(.5,.6,500);for(let i=0;i<26;i++)bit(400+OX*.6,Math.random()*fh,-420-Math.random()*200,40,.9,'#fff',5,0,0)}else if(e.k==='mend')bell(660,.1,.5);break;
  case'braced':lead_('Sheltered!','#a6f08a',36,4,0,1.3);bell(523,.2,1);bell(784,.2,1,.06);break;case'unbraced':lead_('No shelter','#ff8f7a',26,3);break;
  case'sipped':{const b=mid(e.e);for(let i=0;i<14;i++)shots.push({x0:m[0],y0:m[1],x1:b[0],y1:b[1],t:-i*.03,T:.4,c:'#ffe27a',r:4,el:'',mote:1});lead_(u.d.n+' was sipped dry','#ff8f7a',24,3);tone(700,.5,.16,'sine',.3);break}
  case'dry':lead_('Nothing to drink!','#ffd34a',34,4,0,1.3);bell(660,.2,.8);hold=Math.max(hold,.08);break;
  case'miss':lead_('It found nothing full','#cbbfe0',20,1);break;
  case'phase':v.fl=.4;quake(.9);wavee(m[0],m[1],EC[u.el],170,.7,14);burst(m[0],m[1],26,[EC[u.el],EL2[u.el],'#fff'],240,3,7);say(['','It turns to tide. Hold when it shines, spend before it sips.','It turns to stone. Save shelter for the storm.'][e.p],4.5);tone(70,1.2,.3,'sawtooth',1.6);break;
  case'rise':v.dt=0;v.hop=1;lead_(u.d.n+' is back','#a6f08a',26,2);break;
  case'fled':v.dt=.001;v.fled=1;lead_('It ran off','#fff',20,1);break;
  case'won':endT=1.35;for(const a of B.A)if(a&&!a.dead){vs(a).mood='happy';vs(a).mt=99}[0,2,4,7].forEach((k,i)=>bell(nt(k,392),.17,1.1,.15+i*.09));break;
  case'lost':endT=1.2;[4,2,0].forEach((k,i)=>bell(nt(k,220),.16,1.2,i*.2));break}}
function finish(){endT=0;lockT=.6;if(run){floorDone();return}const n=B.spec.n;result=settle(P,B);result.n=n;result.B=B;result.newGift=0;mode='camp';
  for(const o of result.heroes)queue.push(Object.assign({kind:'hero',from:'rescue'},o,{q:H[o.id].q}));
  if(result.first&&B.spec.boss)queue.push({kind:n===STAGES-1?'end':'area',a:B.spec.a});
  save();showRes();ui();fit();cards();if(queue.length){if(result.first&&n===0)nextShow();else setTimeout(nextShow,650)}}
function floorDone(){const f=run.f;if(B.mode==='won'){tally(P,B);const R=settleFloor(P,f);run.notes+=R.notes;run.wishes+=R.wishes;run.claps+=R.claps;if(B.st.gild){P.wishes++;run.wishes++}run.rec=run.rec||R.rec;save();
    const rest=.18+.25*(run.bo.mend||0);run.carry={};for(const u of B.A)if(u)run.carry[u.key]={hp:u.dead?0:Math.min(1,u.hp/u.max+rest),en:u.en};run.f++;
    if(R.wishes)say('Floor '+f+': new best. '+R.wishes+(R.wishes>1?' wishes':' wish')+(R.claps?' and a gold clapper':''),3);
    if(f%3===0){mode='boon';ui();fit()}else startFloor()}else endRun()}
function endRun(){const r=run;tallyLost();result={run:1,f:r.f-1,notes:r.notes,wishes:r.wishes,claps:r.claps,rec:r.rec};run=null;mode='camp';B=null;VS.clear();save();const e=$('res');e.innerHTML='<h2>'+(result.f>0?'You reached floor '+result.f:'The stair is steep')+'</h2>'+(r.rec?'<p>A new best.</p>':'<p>Best: floor '+P.best+'</p>')+'<div class="pay"><span>'+ic.note+fmt(r.notes)+'</span>'+(r.wishes?'<span>'+ic.wish+r.wishes+'</span>':'')+(r.claps?'<span>'+ic.clap+r.claps+'</span>':'')+'</div>';e.hidden=false;ui();fit();cards()}
const tallyLost=()=>{if(B&&B.mode==='lost')tally(P,B)};
function showRes(){const r=result,e=$('res'),b=r.B;let h;if(r.won){const L=[];if(b.st.fell)L.push('nobody falls');if(b.st.gold+b.st.chord<3)L.push('3 chords or gold interrupts');const miss=L.length?(L.length>1?'Stars left: ':'Star left: ')+L.join(', and ')+'.':'';h='<h2>'+(r.first?(b.spec.boss?'The bell of '+AREAS[b.spec.a].n+' rings again':'Stage '+b.spec.name+' clear'):'Cleared again')+'</h2><div class="st">'+[1,2,3].map(i=>'<span class="pop" style="animation-delay:'+(.15*i)+'s">'+ic.star(i<=r.stars).replace(/13/g,24)+'</span>').join('')+'</div>'+(miss?'<p>'+miss+'</p>':'')}
  else{const f=b.E.find(q=>!q.dead&&(q.boss||q.cap)),left=f?Math.ceil(f.hp/f.max*100):0;h='<h2>'+(f&&left<=25?'So close: '+left+'% left':'The Hush held on')+'</h2><p>'+(f?f.f.t:'Level up below, or change your team. Losing still pays.')+(r.losses>1?' Its strength is fading: '+Math.min(30,r.losses*5)+'% weaker next time.':'')+(b.auto?' Auto never makes chords.':'')+(r.low?' Your best try yet, so it pays extra.':'')+'</p>'}
  h+='<div class="pay"><span>'+ic.note+'<b id="cnt">0</b></span>'+(r.wishes?'<span class="pop" style="animation-delay:.5s">'+ic.wish+r.wishes+(r.wishes>1?' wishes':' wish')+'</span>':'')+(r.learn?'<span class="pop" style="animation-delay:.5s">'+H[r.learn].n+' +1 level</span>':'')+(r.claps?'<span class="pop" style="animation-delay:.7s">'+ic.clap+'clapper</span>':'')+'</div>';e.innerHTML=h;e.hidden=false;$('say').hidden=true;count(r.notes)}
let cntA=0,cntB=0,cntT=0;function count(n){cntA=0;cntB=n;cntT=calm()?.01:.9}
/* ================= PANEL ================= */
const cardEls=[];
for(let i=0;i<4;i++){const b=document.createElement('button');b.className='card';b.innerHTML='<div class="en"></div><canvas></canvas><div class="hp"><i></i></div><div class="sh"></div><span class="key">'+(matchMedia('(hover:hover)').matches?i+1:'')+'</span><b></b>';$('cards').appendChild(b);cardEls.push({b,en:b.children[0],cv:b.children[1],hp:b.children[2],hpi:b.children[2].firstChild,sh:b.children[3],tx:b.children[5],c:{}});
  b.addEventListener('pointerdown',e=>{e.preventDefault();tapCard(i)});b.addEventListener('click',e=>{if(e.detail===0)tapCard(i)})}
function setc(o,k,v,f){if(o.c[k]!==v){o.c[k]=v;f(v)}}
function cards(){for(let i=0;i<4;i++){const o=cardEls[i],fight=mode==='fight'||mode==='boon',u=fight&&B?B.A[i]:null,id=P.team[i],h=id&&P.heroes[id];
  setc(o,'id',id?id+(h.aw?'*':''):'-',()=>{const c=o.cv,q=c.getContext('2d');if(id){const p=portrait(id,h.aw,78);c.width=p.width;c.height=p.height;q.drawImage(p,0,0);o.en.style.background='linear-gradient(0deg,'+EC[H[id].el]+','+EL2[H[id].el]+')'}else{c.width=c.height=4}});
  if(fight&&u){const rd=u.en>=100&&!u.dead&&u.stun<=0,t=rd?aim():null,st=!!(u.d.u.d||u.d.u.all||u.d.u.n),hold_=t&&t.mir>0&&st,gold=rd&&B.E.some(e=>inGold(B,e));
    setc(o,'cls','card'+(u.dead?' down':rd?' ready'+(hold_?' hold':gold?' gold':''):''),v=>o.b.className=v);
    setc(o,'en',Math.round(u.en),v=>o.en.style.transform='scaleY('+v/100+')');setc(o,'hp',Math.round(u.hp/u.max*50),v=>{o.hpi.style.transform='scaleX('+v/50+')';o.hpi.style.background=v>24?'#79d06a':v>12?'#f4b93a':'#ff6b52'});setc(o,'sh',Math.round(clamp(u.sh/u.max,0,1)*40),v=>o.sh.style.transform='scaleX('+v/40+')');
    setc(o,'v',1,()=>{o.hp.hidden=o.sh.hidden=false});setc(o,'tx',u.dead?'Down':u.stun>0?'Stunned':rd?(hold_?'Hold':gold?'Now!':'Ring'):u.d.n.split(' ')[0].replace(',',''),v=>{o.tx.textContent=v});setc(o,'al',u.d.n+(rd?', ready to ring':''),v=>o.b.setAttribute('aria-label',v))}
  else{setc(o,'v',0,()=>{o.hp.hidden=o.sh.hidden=true});setc(o,'en',0,()=>o.en.style.transform='scaleY(0)');const can=id&&canLevel(P,id);setc(o,'cls','card'+(can?' can':''),v=>o.b.className=v);
    const aw=id&&canAwaken(P,id);setc(o,'tx',!id?'Empty':aw?'Awaken':h.l>=capOf(h)?'Level '+h.l:can?'<svg width="11" height="11" viewBox="0 0 12 12"><path d="M6 1l5 6H8v4H4V7H1z" fill="#231c33"/></svg>'+fmt(lvCost(h.l)):'Lv '+h.l,v=>o.tx.innerHTML=v);setc(o,'al',id?H[id].n+', level '+h.l+(can?', level up for '+lvCost(h.l)+' notes':''):'Empty place',v=>o.b.setAttribute('aria-label',v))}}}
function campCard(i){if(mode!=='camp')return;const id=P.team[i];if(!id){openSheet('team');return}const h=P.heroes[id];if(canAwaken(P,id)){doAwaken(id);return}if(h.l>=capOf(h)||pendingTalent(h)&&P.notes<lvCost(h.l)){sel=id;openSheet('team');return}
  if(!levelUp(P,id)){nope(i);tone(180,.07,.06,'triangle');say('Next level costs '+fmt(lvCost(h.l))+' notes. Win or lose, every fight pays.',2.6);return}
  const p=placeH(i);wavee(p[0],p[1]-30,'#ffd34a',70,.45,7);burst(p[0],p[1]-20,12,['#ffd34a','#fff',EL2[H[id].el]],170,3,5);float(p[0],p[1]-84*US,'Level '+h.l,'#ffd34a',26,1);bell(nt(h.l%7+2,392),.2,.8);bell(nt(h.l%7+4,392),.12,.8,.06);const v=campV[i];if(v){v.hop=1;v.mood='happy';v.mt=1}
  if(TALENTS.some(t=>t.lv===h.l)){say(H[id].n+' can pick a talent. Open Team.',4)}save();ui();cards()}
const pendingTalent=h=>TALENTS.some((t,i)=>h.l>=t.lv&&!h.t[i]);
function pips(){const e=$('pips');if(mode!=='fight'){e.innerHTML='';return}e.innerHTML=B.spec.waves.map((_,i)=>'<i class="'+(i<B.wave?'on':i===B.wave?'now':'')+'"></i>').join('')}
function ui(){const fight=mode==='fight',boon=mode==='boon',nav=$('nav').children;
  $('frow').hidden=!fight;$('camp').hidden=fight||boon;$('boons').hidden=!boon;$('cards').hidden=boon;
  $('nm').textContent=fight||boon?B.spec.name:P.stage>=STAGES?'The belfry':AREAS[P.stage/PER|0].n;pips();
  $('purse').innerHTML='<span>'+ic.note+fmt(P.notes)+'</span>'+(P.finds||P.wishes?'<span>'+ic.wish+P.wishes+'</span>':'');$('purse').hidden=fight;$('mute').innerHTML=ic.snd(P.snd);$('menu').innerHTML=ic.menu;$('mute').style.marginLeft=fight?'auto':'0';
  $('auto').hidden=P.stage<3;$('spd').hidden=P.stage<2;$('auto').className=B&&B.auto?'on':'';$('auto').textContent=B&&B.auto?'Auto is on':'Auto';$('spd').textContent='Speed '+P.spd+'x';$('spd').className=P.spd>1?'on':'';$('leave').textContent=askT>0?(run?'Tap again to stop':'Tap again to leave'):run?'Stop here':'Leave';$('leave').className=askT>0?'ask':'';
  if(boon){const r=rngOf(run.seed+run.f*31),L=BOONS.slice(),o=[];while(o.length<3)o.push(L.splice(r()*L.length|0,1)[0]);$('boons').innerHTML='<p>Pick a boon for the climb</p>'+o.map(b=>'<button data-b="'+b.id+'">'+b.n+'<small>'+b.t+'</small></button>').join('')+'<button data-stop="1" style="min-height:46px;background:#3b3154;color:#fff4de;font-size:15px">Stop here, keep everything</button>'}
  if(!fight&&!boon){const gi=goalsOpen(P)[0],gc=$('goalc');const ready=GOALS.map((q,i)=>i).find(i=>goalsOpen(P).includes(i)&&GOALS[i].v(P)>=GOALS[i].m),k=ready!==undefined?ready:gi;gc.hidden=k===undefined;if(k!==undefined){const q=GOALS[k],v=Math.min(q.m,q.v(P));gc.className=v>=q.m?'ok':'';gc.dataset.i=k;gc.children[0].textContent=q.t;gc.children[1].textContent=v>=q.m?'Collect':v+' / '+q.m;gc.children[2].style.transform='scaleX('+v/q.m+')'}
    const n=P.stage,G_=$('go');if(n>=STAGES)G_.innerHTML='Climb the endless stair<small>'+(P.best?'Best: floor '+P.best:'See how high you can go')+'</small>';else{const s=stage(n),b=s.boss?BOSSES[s.a].n:s.cap?CAPS[s.a].n:'';G_.innerHTML='Fight '+s.name+'<small>'+(b?b+'. ':'')+'Foes about level '+foeLv(n)+(s.boss?'':', '+(PER-n%PER-1)+' to the bell')+'</small>'}
    nav[0].className=Object.keys(P.heroes).some(id=>P.team.includes(id)&&pendingTalent(P.heroes[id])||canAwaken(P,id))||P.team.includes(null)&&nHero(P)>P.team.filter(Boolean).length?'dot':'';nav[1].className=P.wishes?'dot':'';nav[3].className=goalsOpen(P).some(i=>GOALS[i].v(P)>=GOALS[i].m)?'dot':'';nav[4].className=starTotal(P)>=(P.gifts+1)*GIFT?'dot':''}
}
const foeLv=n=>Math.max(1,Math.round(1+n*.57));
/* Which element beats which, drawn in a 180 by 180 box */
function wheel(){const R=['ember','leaf','stone','spark','tide'];R.forEach((e,i)=>{const a=-1.57+i*TAU/5,b=a+TAU/5,x=90+Math.cos(a)*64,y=90+Math.sin(a)*64,X=90+Math.cos(b)*64,Y=90+Math.sin(b)*64;Ln('#fff4de',5,x+(X-x)*.36,y+(Y-y)*.36,x+(X-x)*.58,y+(Y-y)*.58);const q=Math.atan2(Y-y,X-x),hx=x+(X-x)*.68,hy=y+(Y-y)*.68;Po('#fff4de',hx,hy,hx-Math.cos(q-.6)*13,hy-Math.sin(q-.6)*13,hx-Math.cos(q+.6)*13,hy-Math.sin(q+.6)*13)});R.forEach((e,i)=>{const a=-1.57+i*TAU/5;sign(e,90+Math.cos(a)*64,90+Math.sin(a)*64,16)});}
/* A computer window: the panel under the field has room at both sides for the two things worth a glance. */
let sideK='';
function sides(){const c=$('side'),w=Page.innerWidth,h=$('bar').offsetHeight,m=(w-520)/2,k=w+'x'+h;if(k===sideK)return;sideK=k;c.hidden=!OX||m<215||h<150;if(c.hidden)return;const r=Math.min(devicePixelRatio||1,2);c.width=w*r;c.height=h*r;c.style.height=h+'px';const o=g,y0=h/2;g=c.getContext('2d');g.scale(r,r);
  const z=Math.min(1,(h-54)/180);g.save();g.translate(m/2-90*z,y0-90*z-10);g.scale(z,z);wheel();g.restore();txt('Each beats the next',m/2,y0+90*z+8,15,'#cbbfe0');
  [['1 to 4','ring'],['Arrows','aim'],['Space','fight'],['Esc','pause']].forEach((l,i)=>{const x=w-m/2,y=y0-52+i*36;Rr('#231c33',x-88,y-19,80,28,8);txt(l[0],x-48,y,15,'#fff4de');txt(l[1],x+6,y,16,'#cbbfe0',0,'left')});g=o}
/* ================= SHEETS ================= */
function openSheet(s){sheet=s;placing=false;if(s==='team'&&(!sel||!P.heroes[sel]))sel=P.team.find(Boolean);paused=mode==='fight';draw_();$('sheet').hidden=false}
const unfocus=()=>{const e=document.activeElement;if(e&&e!==document.body&&e.blur)e.blur()};
function closeSheet(){sheet='';if(paused&&!waiting())resumeT=.9;paused=false;$('sheet').hidden=true;unfocus();if(mode!=='fight')ui();cards();if(queue.length)nextShow()}
const I=(id,aw)=>'<i data-p="'+id+'" data-aw="'+(aw||0)+'"></i>',es=(el)=>'<i data-e="'+el+'"></i>';
const elTag=el=>'<b style="color:'+EC[el]+'">'+EN[el]+'</b>';
function draw_(){const S=$('sheet'),old=S.querySelector('.body'),y=old?old.scrollTop:0,hd=(t,x)=>'<header><h2>'+t+'</h2>'+(x||'')+'<button class="x" data-a="close" aria-label="Close">'+ic.x+'</button></header>';let h='';
  if(sheet==='team'){const ids=Object.keys(P.heroes).sort((a,b)=>P.team.includes(b)-P.team.includes(a)||power(b,P.heroes[b])-power(a,P.heroes[a])),d=H[sel],q=P.heroes[sel];const slot=i=>{const k=P.team[i];return'<button class="it'+(placing?' aim':'')+(k===sel&&!placing?' sel':'')+'" data-a="slot" data-i="'+i+'" aria-label="'+(k?H[k].n:'Empty place')+'">'+(k?I(k,P.heroes[k].aw)+H[k].n:'<br><br>Empty')+'</button>'};
    const roles=P.team.filter(Boolean).map(k=>H[k]),els=new Set(roles.map(r=>r.el));let hint=!roles.some(r=>r.r==='guard')?'No guard: the front row will take heavy hits.':!roles.some(r=>r.r==='mender')?'No mender: nobody can heal.':P.team.some((k,i)=>k&&i>1&&H[k].near)?H[P.team.find((k,i)=>k&&i>1&&H[k].near)].n+' fights up close and hits softer from the back.':P.team.some((k,i)=>k&&i<2&&!H[k].near)?H[P.team.find((k,i)=>k&&i<2&&!H[k].near)].n+' is easily hurt in the front row.':els.size===4?'Four elements: bells charge 8% faster.':els.size<=roles.length-2?'Matched pairs: attack up 12%.':'Different elements make chords.';
    h=hd('Team')+'<div class="slots"><span class="lab">Back row</span><span></span><span class="lab">Front row</span>'+slot(2)+slot(3)+'<span></span>'+slot(0)+slot(1)+'</div><p class="note" style="margin:0 14px 6px">'+(placing?'Tap a place for '+d.n+'.':hint)+'</p><div class="body"><div class="grid">'+ids.map(k=>'<button class="it q'+H[k].q+(P.team.includes(k)?' in':'')+(k===sel?' sel':'')+'" data-a="sel" data-id="'+k+'">'+I(k,P.heroes[k].aw)+'<span class="tag">'+P.heroes[k].l+'</span>'+H[k].n+'</button>').join('')+'</div></div>';
    const s=heroStats(sel,q),max=q.l>=capOf(q);let many=0,cost=0,l=q.l;while(l<capOf(q)&&cost+lvCost(l)<=P.notes&&many<5){cost+=lvCost(l);l++;many++}
    h+='<div id="det"><div class="hd">'+I(sel,q.aw)+'<div><h3>'+(q.aw?d.n+', '+d.a:d.n)+'</h3><p>'+elTag(d.el)+' '+ROLE[d.r].n.toLowerCase()+', '+(d.near?'fights up close':'fights from afar')+'<br>Level '+q.l+' of '+capOf(q)+' · Health '+fmt(s.hp)+' · Attack '+fmt(s.atk)+(q.c?' · Echo '+q.c+' of '+T.copies:'')+'</p></div></div><p><b>'+d.un+'.</b> '+d.ut+'</p>';
    h+='<div class="btns"><button data-a="lv" '+(canLevel(P,sel)?'':'disabled')+'>'+(max?(q.aw?'Top level':'Level '+T.cap+' reached'):'Level up '+ic.note+fmt(lvCost(q.l)))+'</button>'+(many>1?'<button data-a="lvm">Up '+many+' levels '+ic.note+fmt(cost)+'</button>':'')+'<button class="sec" data-a="place">'+(placing?'Cancel':P.team.includes(sel)?'Move':'Put in team')+'</button></div>';
    if(!q.aw&&q.l>=T.cap-4)h+='<div class="btns"><button data-a="aw" '+(canAwaken(P,sel)?'':'disabled')+'>'+(q.l<T.cap?'Awakens at level '+T.cap:P.claps?'Awaken: use 1 gold clapper':'Awaken: needs a gold clapper from a boss')+'</button></div>';
    TALENTS.forEach((t,i)=>{if(q.l>=t.lv)h+='<div class="btns">'+[t.a,t.b].map((o,j)=>'<button class="'+(q.t[i]===j+1?'on':'sec')+'" data-a="tal" data-i="'+i+'" data-j="'+(j+1)+'">'+o.n+'<span style="font-weight:500;font-size:13px;width:100%">'+o.t+'</span></button>').join('')+'</div>'});const nx=TALENTS.find(t=>q.l<t.lv);if(nx)h+='<p>Next talent choice at level '+nx.lv+'. Talents can be swapped any time.</p>';h+='</div>'}
  if(sheet==='well'){const nn=WELL.some(k=>!P.heroes[k.id]);h=hd('The listening well')+'<div class="body"><canvas id="wellc" style="width:100%;height:210px;display:block"></canvas><p style="text-align:center;margin:8px 0 0;font-size:16px">Drop a wish and someone answers. Wishes are earned by playing, never bought.</p><button class="big" data-a="wish" '+(P.wishes?'':'disabled')+'>'+(P.wishes?'Drop a wish ('+P.wishes+' left)':'No wishes left')+'</button><p class="note" style="text-align:center">'+(P.wishes?'':'Every second new stage gives one. Bosses, goals and stars give more.')+'</p><div class="sub">The chance on each wish, before the guarantees</div>'+[0,1,2].map(q=>'<div class="li"><span>'+RAR[q]+'<small>'+WELL.filter(k=>k.q===q).length+' bellfolk</small></span><span class="n">'+Math.round(T.odds[q]*100)+'%</span></div>').join('')+'<p class="note">'+(nn?'Someone new within '+Math.max(1,T.pityNew-P.pityN)+(T.pityNew-P.pityN<=1?' wish. ':' wishes. '):'You have met everyone in the well. ')+'A great bell within '+(T.pityGreat-P.pityG)+(T.pityGreat-P.pityG===1?' wish.':' wishes.')+' If you already know them, they gain an echo: 6% stronger, up to 5 times. After that they bring notes. Counting the guarantees, it works out near 58%, 28% and 14%.</p></div>'}
  if(sheet==='book'){const nb=Object.keys(P.heroes).length,cp=[...BOSSES,...CAPS],fk=Object.keys(FOES);h=hd('Book')+'<div class="body"><div class="sub">Bellfolk, '+nb+' of '+HEROES.length+'</div><div class="grid">'+HEROES.map(k=>{const o=P.heroes[k.id];return'<button class="it q'+k.q+(o?'':' un')+'" data-a="bk" data-id="'+k.id+'">'+I(k.id,o&&o.aw)+(o?k.n:k.boss!==undefined?'Boss '+(k.boss+1):'Not met')+'</button>'}).join('')+'</div><div class="sub">Chords, '+nCh(P)+' of 10</div>'+Object.keys(CHORDS).map(k=>{const c=CHORDS[k],o=P.chords[k],[a,b]=k.split('+');return'<div class="li"><canvas data-c="'+k+'" width="128" height="72" style="width:64px;height:36px"></canvas><span>'+(o?c.n:'Not rung yet')+'<small>'+EN[a]+' and '+EN[b].toLowerCase()+(o?'. '+c.t:'')+'</small></span></div>'}).join('')+'<div class="sub">The Hush, '+(cp.filter(f=>P.foes[f.id]).length+fk.filter(k=>P.foes[k]).length)+' of '+(cp.length+fk.length)+'</div>'+[...fk.map(k=>[k,FOES[k],'leaf']),...CAPS.map(f=>[f.id,f,f.el]),...BOSSES.map(f=>[f.id,f,f.el])].map(q=>'<div class="li"'+(P.foes[q[0]]?'':' style="opacity:.55"')+'><i data-p="'+q[0]+'" data-f="'+q[2]+'"></i><span>'+(P.foes[q[0]]?q[1].n+'<small>'+q[1].t+'</small>':'Not met yet')+'</span></div>').join('')+'</div>'}
  if(sheet==='bk'){const d=H[sel],o=P.heroes[sel];h=hd(o?d.n:'Not met yet')+'<div class="body" style="text-align:center"><div style="display:flex;justify-content:center;gap:20px"><div><canvas data-h="'+sel+'" data-w="0" width="300" height="300" style="width:150px;height:150px'+(o?'':';filter:brightness(0) invert(1) opacity(.4)')+'"></canvas><br>'+(o?'Everyday':'')+'</div><div><canvas data-h="'+sel+'" data-w="1" width="300" height="300" style="width:150px;height:150px'+(o&&o.aw?'':';filter:brightness(0) invert(1) opacity(.4)')+'"></canvas><br>'+(o&&o.aw?d.a:'Awakened')+'</div></div><p style="font-size:17px">'+(o?d.s:d.boss!==undefined?'Held by '+BOSSES[d.boss].n+' in '+AREAS[d.boss].n+'.':'Answers from the listening well.')+'</p><p class="note">'+RAR[d.q]+', '+EN[d.el].toLowerCase()+' '+ROLE[d.r].n.toLowerCase()+'</p><p><b>'+d.un+'</b><br>'+d.ut+'</p><button class="big sec2" data-a="book">Back to the book</button></div>'}
  if(sheet==='goals'){h=hd('Goals')+'<div class="body"><div class="sub">Next up</div>'+goalsOpen(P).map(i=>{const q=GOALS[i],v=Math.min(q.m,q.v(P)),ok=v>=q.m;return'<div class="li"><span>'+q.t+'<small style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">'+ic.note+fmt(reward(P.stage)*.6)+(q.w?'<span style="width:4px"></span>'+ic.wish+q.w+(q.w>1?' wishes':' wish'):'')+(q.c?'<span style="width:4px"></span>'+ic.clap+q.c+' clapper':'')+'</small>'+(ok?'':'<small>'+v+' of '+q.m+' so far</small>')+'</span>'+(ok?'<button class="act" data-a="goal" data-i="'+i+'">Collect</button>':'<span class="n">'+Math.floor(v/q.m*100)+'%</span>')+'</div>'}).join('')+'<p class="note">'+Object.keys(P.done).length+' of '+GOALS.length+' goals done. Nothing here runs out or resets.</p><div class="sub">So far</div>'+[['Rings',P.st.rings],['Perfect interrupts',P.st.gold],['Chords',P.st.chord],['Longest chain',P.st.chain],['Foes puffed away',P.st.kills],['Fights won',P.st.wins],['Best floor',P.best]].map(q=>'<div class="li"><span>'+q[0]+'</span><span class="n">'+q[1]+'</span></div>').join('')+'</div>'}
  if(sheet==='map'){const st=starTotal(P),gn=(P.gifts+1)*GIFT;h=hd('Map')+'<div class="body"><div class="li"><span>'+st+' of '+STAGES*3+' stars<small>'+(gn<=STAGES*3?'Gift at '+gn+' stars':'Every star gift opened')+'</small></span>'+(st>=gn&&gn<=STAGES*3?'<button class="act" data-a="gift">Open</button>':'')+'</div>'+AREAS.map((A,a)=>{const op=P.stage>=a*PER;return'<div class="sub">'+(a+1)+'. '+(op?A.n:'Still silent')+(P.stage>=(a+1)*PER?' <span style="color:#f4b93a">bell freed</span>':'')+'</div><div class="nodes">'+Array.from({length:10},(_,s)=>{const n=a*PER+s,lk=n>P.stage;return'<button class="nd'+(n===P.stage?' cur':'')+(lk?' lock':'')+(s===9||s===4?' bs':'')+'" data-a="stage" data-i="'+n+'" '+(lk?'disabled':'')+'>'+(a+1)+'-'+(s+1)+(n<P.stage?stars(P.stars[n]||0):'')+'</button>'}).join('')+'</div>'}).join('')+'<div class="sub">The endless stair</div><button class="big" data-a="run" '+(P.won?'':'disabled')+'>'+(P.won?'Climb, best floor '+P.best:'Opens after 6-10')+'</button></div>'}
  if(sheet==='menu'){h=hd(mode==='fight'?'Paused':'Menu')+'<div class="body"><button class="big" data-a="close">'+(mode==='fight'?'Back to the fight':'Keep playing')+'</button><button class="big sec2" data-a="snd">Sound is '+(P.snd?'on':'off')+'</button><div class="sub">How to play</div><div class="li"><span>Tap a glowing bell to ring it. Tap a foe to aim.<small>On a keyboard: 1 to 4 ring, arrow keys aim, space fights, A is auto.</small></span></div><div class="li"><span>Stop wind-ups<small>A ring in the gold end of the bar counts three times. Stopped foes go dizzy and take triple damage.</small></span></div><div class="li"><span>Make chords<small>Ring two different elements on one foe within a second and a half. Keep going for a chain.</small></span></div><div class="li"><canvas id="wheel" width="180" height="180" style="width:90px;height:90px"></canvas><span>Elements<small>Ember beats leaf, leaf beats stone, stone beats spark, spark beats tide, tide beats ember.</small></span></div>'+(sheet.ask?'':'')+'<div class="sub">Progress</div><p class="note">Saved on this device after every fight. Your bellfolk practise for up to 8 hours while you are away. The game has no real money and nothing to buy.</p><button class="big sec2" data-a="reset">Start over</button></div>'}
  if(sheet==='reset')h=hd('Start over?')+'<div class="body"><p style="font-size:17px">This erases every hero, star and stage on this device. It cannot be undone.</p><button class="big" data-a="close">Keep my game</button><button class="big bad" data-a="wipe">Erase and start over</button></div>';
  S.innerHTML=h;paint(S);const nb=S.querySelector('.body');if(nb&&S.dataset.k===sheet)nb.scrollTop=y;S.dataset.k=sheet;
  S.querySelectorAll('canvas[data-c]').forEach(c=>{const o=g;g=c.getContext('2d');const[a,b]=c.dataset.c.split('+');sign(a,34,36,22);sign(b,94,36,22);g=o});
  S.querySelectorAll('canvas[data-h]').forEach(c=>{const o=g;g=c.getContext('2d');g.translate(150,280);g.scale(2.7,2.7);hero(c.dataset.h,+c.dataset.w,{t:.4,mood:'idle'});g=o});
  const w=$('wheel');if(w){const o=g;g=w.getContext('2d');wheel();g=o}}
function doAwaken(id){if(awaken(P,id)){save();queue.push({kind:'awaken',id});nextShow()}}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;wake();const a=b.dataset.a,i=+b.dataset.i,id=b.dataset.id;tone(520,.05,.05,'triangle');
  if(a==='close')return closeSheet();if(a==='sel'){sel=id;placing=false}
  if(a==='slot'){if(placing){const o=P.team.indexOf(sel),was=P.team[i];if(o>=0)P.team[o]=was;P.team[i]=sel;if(!P.team.some(Boolean))P.team[0]=sel;placing=false;save();bell(nt(HN[sel],262),.2,.8);campV.length=0}else if(P.team[i])sel=P.team[i];else{placing=true}}
  if(a==='place')placing=!placing;
  if(a==='lv'||a==='lvm'){let n=a==='lvm'?5:1,k=0;while(n--&&levelUp(P,sel))k++;if(k){bell(nt(P.heroes[sel].l%7+2,392),.2,.8);bell(nt(P.heroes[sel].l%7+4,392),.12,.8,.06);save()}}
  if(a==='aw'){doAwaken(sel)}
  if(a==='tal'){P.heroes[sel].t[i]=+b.dataset.j;save();bell(659,.15,.6)}
  if(a==='wish'){const o=wellDraw(P);if(o){save();queue.push(Object.assign({kind:'hero',from:'well'},o));nextShow()}}
  if(a==='bk'){sel=id;sheet='bk'}if(a==='book')sheet='book';
  if(a==='goal'){const o=claimGoal(P,i);if(o){save();[2,4,6].forEach((k,j)=>bell(nt(k,523),.15,.7,j*.07))}}
  if(a==='gift'){const o=claimGift(P);if(o){save();[2,4,6,9].forEach((k,j)=>bell(nt(k,523),.15,.8,j*.07));queue.push({kind:'gift',o});nextShow()}}
  if(a==='stage')return startStage(i);if(a==='run')return startRun();
  if(a==='snd'){toggleSnd()}
  if(a==='reset')sheet='reset';if(a==='wipe'){try{localStorage.removeItem(KEY)}catch(x){}{const s=P.snd;P=freshSave();P.snd=s}run=null;B=null;queue=[];sel='';campV.length=0;sheet='';paused=false;$('sheet').hidden=true;startStage(0);return}
  ui();draw_()});
function toggleSnd(){P.snd=P.snd?0:1;if(out)out.gain.value=P.snd?.5:0;save();ui()}
/* ================= REVEALS ================= */
const rv=$('rv');let rt=0,rstep=0,rb=[];
function nextShow(){if(cur||!queue.length)return;cur=queue.shift();save();rt=0;rstep=0;rb=[];$('show').hidden=false;$('shtx').innerHTML='';$('shbt').innerHTML='';if(cur.kind==='hero')puff(.12,.5,300);else reveal()}
function reveal(){rstep=1;rt=0;const c=cur,d=c.id&&H[c.id];let h='',b='<button class="big" data-r="ok">Keep going</button>';
  if(c.kind==='hero'){h='<div class="k">'+RAR[d.q]+' · '+EN[d.el]+' '+ROLE[d.r].n.toLowerCase()+'</div><h2 class="pop">'+d.n+'</h2><p>'+(c.isNew&&P.team.includes(c.id)?'<b>Joins your team.</b> ':'')+(c.isNew?d.s:c.copy?'An echo joins them: 6% stronger ('+c.copy+' of '+T.copies+').':'They brought '+fmt(c.notes)+' notes.')+'</p>'+(c.isNew?'<p><b>'+d.un+'.</b> '+d.ut+'</p>':'');if(c.from==='well'&&P.wishes)b='<button class="big sec2" data-r="ok">Done</button><button class="big" data-r="again">Another ('+P.wishes+')</button>';const q=d.q;for(let i=0;i<4+q*2;i++)bell(nt(i*(c.isNew?2:1)+q,330),.2,1.2+q*.4,i*.07);if(q===2)tone(65,1.6,.3,'sine',.7)}
  if(c.kind==='awaken'){h='<div class="k">Awakened</div><h2 class="pop">'+d.n+', '+d.a+'</h2><p>40% stronger, rings 25% louder, and can now reach level '+T.capA+'.</p>';for(let i=0;i<9;i++)bell(nt(i,330),.2,1.5,i*.08);tone(65,1.8,.3,'sine',2)}
  if(c.kind==='area'){const A=AREAS[c.a+1];h='<div class="k">'+AREAS[c.a].n+' can sing again</div><h2 class="pop">Next: '+A.n+'</h2><p>'+A.l+'</p>';for(let i=0;i<5;i++)bell(nt(i*2,262),.2,1.8,i*.12)}
  if(c.kind==='gift'){h='<div class="k">Star gift</div><h2 class="pop">Well rung</h2><p>'+fmt(c.o.notes)+' notes, '+c.o.wishes+' wish'+(c.o.claps?' and a gold clapper':'')+'</p>'}
  if(c.kind==='end'){h='<div class="k">The First Bell is awake</div><h2 class="pop">Morning, everyone</h2><p>The Hush lifts like fog. Every bell you found rings at once, badly, and it is the best sound in the world.</p><p>Behind the belfry a stair goes up and up. Nobody has seen the top.</p>';for(let i=0;i<14;i++)bell(nt(i,262),.18,2.2,i*.13)}
  if(c.kind==='away'){h='<div class="k">Welcome back</div><h2 class="pop">'+fmt(c.n)+' notes</h2><p>Your bellfolk practised for '+c.w+' while you were away.</p>'}
  $('shtx').innerHTML=h;$('shbt').innerHTML=b;const f=$('shbt').lastChild;if(f&&f.focus)f.focus({preventScroll:true})}
function endShow(again){const was=cur;cur=null;save();lockT=Math.max(lockT,.35);unfocus();$('show').hidden=true;if(again){const o=wellDraw(P);if(o){save();queue.unshift(Object.assign({kind:'hero',from:'well'},o))}}campV.length=0;if(queue.length)nextShow();else{ui();cards();if(sheet)draw_();else if(was.kind==='hero'&&was.isNew&&P.team.includes(was.id)){const i=P.team.indexOf(was.id);campV[i]={hop:1,mood:'happy',mt:2,s:i*2.3};const p=placeH(i);wavee(p[0],p[1]-30,'#ffd34a',80,.6,7);say(H[was.id].n+' joins your team. Tap a bell below to level it up.',4.5)}}}
$('show').addEventListener('pointerdown',e=>{wake();if(e.target.closest('button'))return;if(rstep===0&&rt>.6)reveal();else if(rstep===1&&rt>.8)endShow()});
$('shbt').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b)endShow(b.dataset.r==='again')});
function drawShow(dt){rt+=dt;const w=app.clientWidth,h=Page.innerHeight,r=Math.min(devicePixelRatio||1,2);if(rv.width!==Math.round(w*r)||rv.height!==Math.round(h*r)){rv.width=Math.round(w*r);rv.height=Math.round(h*r)}
  g=rv.getContext('2d');const k=Math.min(rv.width/400,rv.height/645),H_=rv.height/k,X_=(rv.width/k-400)/2;g.setTransform(k,0,0,k,X_*k,0);const c=cur,d=c.id?H[c.id]:null,el=d?d.el:'spark',cy=Math.min(H_*.66,H_-(Page.low+100)*H_/h);
  const bg=g.createRadialGradient(200,cy-60,20,200,cy-60,H_*.7);bg.addColorStop(0,c.kind==='end'?'#ffcf8a':mix(EC[el],'#2a2048',rstep?.35:.75));bg.addColorStop(1,c.kind==='end'?'#7a4a86':'#1b1530');g.fillStyle=bg;g.fillRect(-X_,0,400+2*X_,H_);
  if(rstep===1&&(c.kind!=='hero'||c.isNew)){g.save();g.translate(200,cy-60);g.rotate(calm()?0:clock*.15);g.globalAlpha=.16+(d?d.q*.07:.1);for(let i=0;i<14;i++){g.rotate(TAU/14);Po(d&&d.q===2||c.kind!=='hero'?'#ffe08a':EL2[el],0,0,-44,-720-X_*.6,44,-720-X_*.6)}g.restore()}
  if(c.kind==='hero'&&rstep===0){const q=d.q,T_=1+q*.35,e=clamp(rt/.35,0,1),y=-80+(cy+60)*(1-Math.pow(1-e,3)),sw=calm()?0:Math.sin(rt*13)*.28*Math.min(1,rt);El('#0005',200,cy+8,54*e,12*e);g.save();g.translate(200,y-90);g.rotate(sw);g.translate(0,90);g.scale(1.9,1.9);Sh(['#8d93a6','#dfe6f2','#f4b93a'][q],INK,2.6,()=>BODY.church.p());El('#fff8',-9,-38,4,10,.2);El(INK,0,-4,6);sign(d.el,0,-27,9);g.restore();const n=Math.floor(rt/.3);if(n!==c.n0){c.n0=n;bell(nt(n+q*2,330),.12+n*.03,.5);for(let i=0;i<6;i++)rb.push({x:200,y:cy-50,vx:(Math.random()-.5)*300,vy:-Math.random()*240,t:.7,c:EL2[el],r:5})}if(rt>T_)reveal()}
  if(rstep===1){if(!c.bz){c.bz=1;const n=c.kind==='hero'?(c.isNew?14+d.q*26:4+d.q*6):60;for(let i=0;i<(calm()?n*.3:n);i++){const a=Math.random()*TAU,v=120+Math.random()*330;rb.push({x:200,y:cy-60,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,t:1+Math.random()*1.2,c:[EC[el],EL2[el],'#fff','#ffd34a'][i%4],r:4+Math.random()*6})}}
    if(d){const e=calm()?1:1+Math.exp(-rt*6)*Math.sin(rt*18)*.35,y=cy+(calm()?0:-Math.abs(Math.sin(rt*3.4))*10*Math.exp(-rt*.5));El('#0005',200,cy+10,64,14);g.save();g.translate(200,y);g.scale(2.6*(2-e),2.6*e);const aw=c.kind==='awaken'||(P.heroes[c.id]&&P.heroes[c.id].aw);if(c.kind==='awaken'&&rt<.55)hero(c.id,0,{t:clock,mood:'hurt'});else hero(c.id,aw,{t:clock,mood:rt<1.6?'happy':'idle',blink:Math.sin(clock*1.7)>.985});g.restore();if(c.kind==='awaken'&&rt>=.5&&rt<.75&&!calm()){g.globalAlpha=1-(rt-.5)*4;g.fillStyle='#fff6d8';g.fillRect(-X_,0,400+2*X_,H_);g.globalAlpha=1}}
    else if(c.kind==='end'){const L=Object.keys(P.heroes).slice(0,31);El('#fff3cf',200,H_*.52,70);L.forEach((id,i)=>{const row=i/7|0,n=Math.min(7,L.length-row*7),x=200+(i%7-(n-1)/2)*54,y=H_*.585+row*H_*.066,k=.6*fitH(id)*(id==='gong'||id==='ivo'||id==='finn'||id==='mitt'?.82:1)*Math.min(1,H_*.066/54);g.save();g.translate(x,y-Math.abs(Math.sin(clock*4+i))*7);g.scale(k,k);hero(id,P.heroes[id].aw,{t:clock+i,mood:'happy'});g.restore()})}
    else{g.save();g.translate(200,cy+20);g.rotate(calm()?0:Math.sin(clock*4)*.16);g.scale(3,3);Sh('#f4b93a',INK,2.4,()=>BODY.church.p());El('#fff8',-9,-38,4,10,.2);Rr('#fff3cf',-20,-14,40,3);El(INK,0,-4,5);g.restore()}}
  for(let i=rb.length-1;i>=0;i--){const b=rb[i];b.t-=dt;if(b.t<=0){rb.splice(i,1);continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=380*dt;b.vx*=.985;g.globalAlpha=Math.min(1,b.t*2);star(b.c,b.x,b.y,b.r)}g.globalAlpha=1}
const star=(c,x,y,r)=>Po(c,x,y-r,x+r*.3,y-r*.3,x+r,y,x+r*.3,y+r*.3,x,y+r,x-r*.3,y+r*.3,x-r,y,x-r*.3,y-r*.3);
/* ================= INPUT ================= */
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*(400+2*OX)/b.width-OX,y=(e.clientY-b.top)*(400+2*OX)/b.width;
  if(mode==='fight'){if(B.gap>.4&&B.E.some(q=>q.boss||q.cap))B.gap=.3;let best=null,bd=62;for(const u of alive(B.E)){const m=mid(u),d=Math.hypot(m[0]-x,(m[1]-y)*.9)-(u.boss?50:u.cap?26:0);if(d<bd){bd=d;best=u}}if(best){manual=best.id===manual?0:best.id;P.tips.aim=1;tone(740,.05,.07,'triangle');wavee(...mid(best),'#fff',44,.25,3)}}
  else if(mode==='camp'){for(let i=0;i<4;i++){const id=P.team[i];if(!id)continue;const p=placeH(i);if(Math.hypot(p[0]-x,p[1]-30-y)<40){const v=campV[i];if(v){v.hop=1;v.mood='happy';v.mt=1.2}bell(nt(HN[id],262),.2,.9);say(H[id].n+': '+H[id].s,3)}}}});
app.addEventListener('contextmenu',e=>e.preventDefault());
$('mute').onclick=()=>{wake();toggleSnd()};$('menu').onclick=()=>{wake();openSheet('menu')};
$('auto').onclick=()=>{B.auto=!B.auto;P.auto=B.auto?1:0;if(B.auto)tip('auto','Auto rings one bell at a time and never makes chords. You can still tap.',4);ui()};
$('spd').onclick=()=>{P.spd=P.spd===1?2:1;ui()};
$('leave').onclick=()=>{if(askT<=0){askT=2.5;ui();return}askT=0;lockT=.4;if(run){endRun();return}B=null;mode='camp';VS.clear();$('say').hidden=true;ui();fit();cards()};
$('go').onclick=()=>{wake();if(mode!=='camp'||lockT>0)return;P.stage>=STAGES?startRun():startStage(P.stage)};
$('goalc').onclick=()=>{wake();if(lockT>0)return;const o=claimGoal(P,+$('goalc').dataset.i);if(!o){openSheet('goals');return}save();[2,4,6].forEach((k,j)=>bell(nt(k,523),.15,.7,j*.07));float(200,fh-30,'+'+fmt(o.notes)+' notes'+(o.wishes?', +'+o.wishes+(o.wishes>1?' wishes':' wish'):''),'#ffd34a',26,1.5);burst(200,fh-20,24,['#ffd34a','#fff','#8fdcff'],230,3,6);ui();cards()};
$('nav').onclick=e=>{if(lockT>0)return;const b=e.target.closest('[data-s]');if(b){wake();openSheet(b.dataset.s)}};
$('boons').onclick=e=>{if(lockT>0)return;if(e.target.closest('[data-stop]')){endRun();return}const b=e.target.closest('[data-b]');if(!b||!run)return;const k=b.dataset.b;run.bo[k]=(run.bo[k]||0)+1;if(k==='rise'){for(const q in run.carry)if(!run.carry[q].hp)run.carry[q].hp=.5}if(k==='hp')for(const q in run.carry)if(run.carry[q].hp)run.carry[q].hp=Math.min(1,run.carry[q].hp+.15);bell(659,.2,1);bell(988,.15,1,.08);startFloor()};
/* A mouse or a finger leaves no focus behind, so Space always means fight. Runs before the button's own work, which may set a focus of its own. */
app.addEventListener('click',e=>{if(e.detail>0)unfocus()},true);app.addEventListener('pointerdown',unfocus,true);
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key;if(!$('show').hidden){if((k===' '||k==='Enter')&&rstep&&$('shbt').contains(document.activeElement))return;if(k==='Escape'||k===' '){e.preventDefault();rstep?endShow():reveal()}return}if(sheet){if(k==='Escape')closeSheet();return}
  if(k>='1'&&k<='4'){tapCard(+k-1);return}if(k==='Escape'||k==='p'){openSheet('menu');return}
  if(mode==='fight'){if(k==='a'||k==='A'){if(P.stage>=3)$('auto').click()}if(k.startsWith('Arrow')||k==='Tab'){e.preventDefault();const L=alive(B.E);if(L.length){const i=L.findIndex(u=>u.id===(aim()||{}).id);manual=L[(i+(k==='ArrowLeft'||k==='ArrowUp'?-1:1)+L.length)%L.length].id}}}
  else if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('go').click()}});
const drop=()=>{buf=[0,0,0,0];save()};addEventListener('blur',()=>{buf=[0,0,0,0]});
document.addEventListener('visibilitychange',()=>{if(document.hidden){drop();if(mode==='fight'&&B&&B.mode==='fight'&&!waiting()&&!paused)openSheet('menu');try{AC&&AC.suspend()}catch(e){}}else{last=performance.now();if(AC)wake()}});addEventListener('pagehide',save);
/* ================= DRAW THE FIELD ================= */
const FONT='800 ',FF='px ui-rounded,"SF Pro Rounded","Nunito","Trebuchet MS",system-ui,sans-serif';
function txt(s,x,y,z,c,o,al){g.font=FONT+z+FF;g.textAlign=al||'center';g.lineJoin='round';if(o){g.strokeStyle=o;g.lineWidth=Math.max(4,z*.24);g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)}
function hpbar(x,y,w,h,k,kv,c,sh){Rr(INK,x-w/2-2,y-2,w+4,h+4,h/2+2);if(kv>k)Rr('#fff',x-w/2,y,Math.max(h*.6,w*kv),h,h/2);if(k>0)Rr(c,x-w/2,y,Math.max(h*.7,w*k),h,h/2);if(sh>0)Rr('#9fdcff',x-w/2,y,w*Math.min(1,sh),h*.5,h/4)}
const WORD={slam:'Interrupt',dive:'Interrupt',mend:'Interrupt',sip:'Ring them all',brace:'Shelter'};
function chargeBar(u,x,y,w){const c=u.ch,h=w>150?15:11,k=clamp(c.t/c.dur,0,1),gf=goldFrac(B),hot=inGold(B,u);Rr(INK,x-w/2-3,y-3,w+6,h+6,h/2+3);Rr('#5a4c78',x-w/2,y,w,h,h/2);if(c.pip>0)Rr('#a87a1c',x+w/2-w*gf,y,w*gf,h,h/2);if(c.k==='brace')Rr('#4c8f58',x+w/2-w*.4,y,w*.4,h,h/2);Rr(c.k==='sip'?'#c9a2ff':c.k==='brace'?'#cfeaff':hot?'#ffe45a':'#ff7a5a',x-w/2,y,Math.max(h,w*k),h,h/2);if(hot){g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath();rr(x-w/2-2,y-2,w+4,h+4,h/2+2);g.stroke()}
  for(let i=0;i<c.max&&c.pip>0;i++){const X=x-(c.max-1)*6.5+i*13,Y=y+h+9;El(INK,X,Y,5.6);El(i<c.pip?'#fff':'#5a4c78',X,Y,3.6)}
  const wd=hot?'Ring now!':c.pip>0&&P.st.gold+B.st.gold<3?'Wait for gold':WORD[c.k];txt(wd,x,y-8,w>150?22:hot?20:16,hot?'#ffe45a':'#fff',INK)}
function drawUnit(u,dt){const v=vs(u),t=clock+v.s,p=u.side?placeF(u):placeH(u.slot);v.x+=(p[0]-v.x)*(1-Math.exp(-dt*5));v.y+=(p[1]-v.y)*(1-Math.exp(-dt*8));
  if(v.lt>0){v.lt-=dt;const k=Math.sin(clamp(v.lt/.26,0,1)*Math.PI);v.ox=v.lx*k;v.oy=(v.ly||0)*k}else{v.ox*=.8;v.oy*=.8}
  if(v.sq)v.sq*=Math.exp(-dt*11);if(v.fl>0)v.fl-=dt;if(v.hop>0)v.hop=Math.max(0,v.hop-dt*2.6);if(v.mt>0){v.mt-=dt;if(v.mt<=0)v.mood=''}v.hpv+=(u.hp/u.max-v.hpv)*(1-Math.exp(-dt*4));
  if(u.dead){v.dt+=dt;if(u.side){if(v.dt>.4)return}}else v.dt=0;
  const bl=(t%3.7)<.12,x=v.x+v.ox,y=v.y+v.oy,hop=Math.sin(v.hop*Math.PI)*26;let S=u.side?u.cap?US*1.6/1.75:sizeOf(u):US*HS*fitH(u.key),br=calm()?0:Math.sin(t*2.6)*.018;
  if(!(u.dead&&u.side))El('#1b123055',v.x+v.ox*.8,v.y+3,(u.boss?58:u.cap?42:u.side&&u.key==='pillow'?32:25)*US*(1-hop*.012),(u.boss?13:8)*US);
  /* aimed foe */
  g.save();g.translate(x,y-hop);g.scale(S*(1+v.sq*.5-br),S*(1-v.sq*.6+br));
  if(u.side){let m='';if(u.stag>0||u.stun>.4)m='dizzy';else if(u.ch)m='charge';if(u.dead){g.globalAlpha=1-v.dt/.4;g.scale(1+v.dt*1.6,1-v.dt*1.6);m='down'}if(u.stag>0&&!calm())g.rotate(Math.sin(clock*7)*.07);if(u.ch&&!calm()&&(u.ch.k==='slam'||u.ch.k==='dive')){g.rotate(.1*u.ch.t/u.ch.dur);g.translate(Math.sin(clock*40)*1.2*u.ch.t/u.ch.dur,0)}
    if(u.mir>0){g.globalAlpha=.4+Math.sin(clock*8)*.12;El('#fff',0,u.boss?-78:-36,u.boss?84:u.cap?48:40,u.boss?96:u.cap?56:44);g.globalAlpha=1}
    foe(u.key,u.el,{t,mood:m,blink:bl,open:!u.cork,shine:u.mir>0,fl:v.fl>0})}
  else{let m=v.mood;if(u.dead)m='down';else if(!m&&v.fl>0)m='hurt';if(u.dead)g.rotate(-1.35*Math.min(1,v.dt*4));if(u.stun>0)m='hurt';hero(u.key,u.aw,{t,mood:m,blink:bl,walk:B&&B.gap>0&&B.wave>0,lx:2,fl:v.fl>0})}
  g.restore();
  if(!u.side&&u.sh>0){g.globalAlpha=.15+Math.sin(clock*4)*.04;El('#bfe6ff',x,y-28*US-hop,38*US,42*US);g.globalAlpha=.8;g.strokeStyle='#e4f6ff';g.lineWidth=2.4;g.beginPath();g.ellipse(x,y-28*US-hop,38*US,42*US,0,0,TAU);g.stroke();g.globalAlpha=1}
  if(!u.side&&u.taunt>0)txt('!',x+30*US,y-60*US,24,'#ffb27a',INK)}
function drawTags(u){if(u.dead)return;const v=vs(u),x=v.x,y=u.side?top0(u)-6:v.y+11;
  if(u.boss||u.cap){/* wide bar at the top, clear of the fight */const Y=sayT>0?Math.max(116,sayB+28,Page.top*fh/(cv.clientHeight||fh)+80):Math.max(116,Page.top*fh/(cv.clientHeight||fh)+80);txt(u.f.n,64,Y-8,17,'#fff',INK,'left');sign(u.el,44,Y+4,10);hpbar(222,Y,316,12,clamp(u.hp/u.max,0,1),clamp(v.hpv,0,1),u.stag>0?'#ffd34a':'#ef6a55');if(u.ch)chargeBar(u,200,Y+42,250);else if(u.mir>0){txt('Hold your strikes',200,Y+50,22,'#fff',INK)}else if(lead);else if(u.stag>0)txt('Triple damage!',200,Y+50,24,'#ffd34a',INK);else if(u.cork)txt('Ring a chord to pop the cork',200,Y+50,20,'#fff',INK);else if(B.E.some(e=>e.guard&&!e.dead))txt('Clear the moths',200,Y+50,20,'#fff',INK)
    if(u.mark)mark(u,v.x,top0(u)-14);return}
  hpbar(x+6,y,u.side?42:46,6,clamp(u.hp/u.max,0,1),clamp(v.hpv,0,1),u.side?'#ef6a55':u.hp/u.max>.5?'#79d06a':u.hp/u.max>.25?'#f4b93a':'#ff6b52',u.sh/u.max);sign(u.el,x-22,y+3,7);
  if(u.side){if(u.ch)chargeBar(u,clamp(x,60-OX,340+OX),y-28,78);else if(u.mir>0)txt('Hold',x,y-10,17,'#fff',INK);else if(u.stag>0)txt('Dizzy',x,y-10,17,'#ffd34a',INK);if(u.mark)mark(u,x+36,y+3)}}
function mark(u,x,y){const k=u.mark.t/u.mark.m;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.arc(x,y,12,0,TAU);g.stroke();g.strokeStyle=EL2[u.mark.el];g.lineWidth=4;g.beginPath();g.arc(x,y,12,-1.57,-1.57+TAU*k);g.stroke();sign(u.mark.el,x,y,7)}
/* Numbers sit above each head and step aside for wind-up bars, for each other and for the edges. */
function drawNums(dt){const used=[];for(const e of B.E)if(!e.dead&&!e.boss&&!e.cap&&(e.ch||e.mir>0||e.stag>0)){const v=vs(e),y=top0(e);used.push([clamp(v.x,60-OX,340+OX)-56,y-(e.ch?62:32),112,e.ch?56:32])}
  const ly=leadY();if(lead)used.push([40,ly-lead.z,320,lead.z+(under?28:6)]);
  for(const[id,q]of nums){q.t-=dt;if(q.t<=0){nums.delete(id);continue}q.p*=Math.exp(-dt*12);const u=q.u,v=VS.get(id);if(v&&!(u.dead&&u.side)){q.x=v.x;q.y=top0(u)-(u.side&&!u.boss&&!u.cap?14:6)}
    const f=q.n/u.max,z=clamp(Math.round((u.boss||u.cap?21:18)+f*(u.boss?110:u.cap?60:14)),17,34)*(calm()?1:1+q.p*.16),s=(q.k==='h'?'+':'')+fmt(q.n);g.font=FONT+z+FF;const w=g.measureText(s).width/2+7,x=clamp(q.x,w-OX,400+OX-w);let y=Math.max(76,q.y);
    for(let i=0;i<6;i++){const o=used.find(b=>x+w>b[0]&&x-w<b[0]+b[2]&&y>b[1]&&y-z<b[1]+b[3]);if(!o)break;y=o[1]-3}
    if(y<76)continue;used.push([x-w,y-z,w*2,z]);g.globalAlpha=Math.min(1,q.t*4);txt(s,x,y,z,q.k==='h'?'#a6f08a':u.side?(q.crit?'#ffe45a':'#fff'):'#ff8f7a',INK);g.globalAlpha=1}
  if(lead){lead.t-=dt;if(lead.t<=0)lead=null;else msg(lead,ly)}if(under){under.t-=dt;if(under.t<=0)under=null;else msg(under,ly+(lead?24:0))}}
function msg(m,y){const k=m.t/m.T,z=m.z*(calm()?1:1+Math.max(0,(k-.86)*2.4));g.globalAlpha=Math.min(1,k*4);g.font=FONT+z+FF;const w=g.measureText(m.s).width,q=w>384?z*384/w:z;txt(m.s,200,y,q,m.c,m.o);g.globalAlpha=1}
/* The leading message has its own line between the boss bar and the tallest head. */
const leadY=()=>{const big=B.E.some(e=>(e.boss||e.cap)&&!e.dead),hi=placeH(0)[1]-80*HS*US-26;return Math.max(big?(sayT>0?Math.max(116,sayB+28,Page.top*fh/(cv.clientHeight||fh)+80):Math.max(116,Page.top*fh/(cv.clientHeight||fh)+80))+(B.E.some(e=>(e.boss||e.cap)&&(e.ch||e.mir>0))?102:74):Math.max(120,sayT>0?sayB+40:0),hi-(under?20:0))};
const campV=[];let campFoes=null,campKey='';
function drawCamp(dt){const n=P.stage<STAGES?P.stage:-1;if(n>=0&&campKey!==n+''){campKey=n+'';campFoes=stage(n).waves[2]}
  const L=[];for(let i=0;i<4;i++){const id=P.team[i];if(id)L.push({y:placeH(i)[1],f:()=>{const v=campV[i]||(campV[i]={hop:0,mood:'',mt:0,s:i*2.3});if(v.hop>0)v.hop=Math.max(0,v.hop-dt*2.4);if(v.mt>0&&(v.mt-=dt)<=0)v.mood='';if(!v.hop&&!calm()&&Math.random()<dt*.06)v.hop=.7;const p=placeH(i),h=Math.sin(v.hop*Math.PI)*20,t=clock+v.s;El('#1b123055',p[0],p[1]+3,25*US,8*US);g.save();g.translate(p[0],p[1]-h);const s=HS*US*fitH(id),b=calm()?0:Math.sin(t*2.4)*.02;g.scale(s*(1-b),s*(1+b));hero(id,P.heroes[id].aw,{t,mood:v.mood||(result&&result.won&&result.won!==2?'':''),blink:(t%4.1)<.13,lx:Math.sin(t*.5)*2});g.restore();txt('Lv '+P.heroes[id].l,p[0],p[1]+21,15,'#fff',INK)}})}
  if(n>=0&&campFoes)campFoes.forEach((f,i)=>{const boss=f.k.length===2,u={boss:boss&&f.k[0]==='b',cap:boss&&f.k[0]==='c',lane:i,of:campFoes.length,key:f.k},p=placeF(u),el=f.el||(boss?(f.k[0]==='b'?BOSSES:CAPS)[+f.k[1]].el:'leaf');L.push({y:p[1],f:()=>{const t=clock+i;El('#1b123055',p[0],p[1]+3,(u.boss?58:u.cap?42:25)*US,8*US);g.save();g.translate(p[0],p[1]);const b=calm()?0:Math.sin(t*1.4)*.025,s=u.cap?US*1.6/1.75:sizeOf(u);g.scale(s*(1+b),s*(1-b));foe(f.k,el,{t:t*.4,mood:'sleep'});g.restore();const ty=p[1]-highOf(f.k)*US-8;sign(el,p[0]-6,ty,8);const z=(clock*.5+i*.3)%1;g.globalAlpha=1-z;txt('z',p[0]+14+z*12,ty-z*16,16+z*5,'#fff',INK);g.globalAlpha=1}})});
  L.sort((a,b)=>a.y-b.y).forEach(o=>o.f())}
function ambient(){const a=sceneNo(),n=calm()?0:14;for(let i=0;i<n;i++){const s=i*97.3,t=clock+s;let x,y;if(a===0){x=(s*3+t*14)%420-10;y=gy-60+Math.sin(t*.8+i)*30+(i*41%Math.max(60,fh-gy));g.globalAlpha=.7;El('#fff8dc',x,y,2.2)}else if(a===1){const k=(t*.55)%1;x=(s*7)%400;y=k*k*(gy+(i%5)*40);g.globalAlpha=.6;El('#a8e0e4',x,y,1.8,4)}else if(a===2){x=(s*5+Math.sin(t*.4)*30)%400;y=(s*3+t*6)%fh;g.globalAlpha=.4;El('#ffe6b0',x,y,1.7)}else if(a===3){x=(s*7)%400;y=gy+(i*31%(fh-gy));g.globalAlpha=.25+Math.sin(t*2)*.2;Rr('#fff',x,y,26,2,1)}else if(a===4){x=(s*5+t*7)%420-10;y=fh-((s*3+t*16)%fh);g.globalAlpha=.55;El('#ffcf7a',x,y,2)}else{x=(s*7+Math.sin(t*.7)*24+t*9)%420-10;y=(s*5+t*(26+i%4*8))%fh;g.globalAlpha=.85;El(a===6?'#fff3cf':'#fff',x,y,1.6+i%3*.7)}}g.globalAlpha=1}
function field(dt){g=cx;g.setTransform(1,0,0,1,0,0);g.drawImage(backdrop(),0,0);g.setTransform(sc,0,0,sc,OX*sc,0);const j=shake*shake*11;if(j>.1){g.translate((Math.random()-.5)*j*2,(Math.random()-.5)*j*2)}for(let i=-Math.ceil(OX/400);i<=OX/400+1&&(OX||!i);i++){g.save();g.translate(i*400,0);ambient();g.restore()}
  if(B&&mode!=='camp'){/* danger row */for(const e of B.E)if(!e.dead&&e.ch&&(e.ch.k==='slam'||e.ch.k==='dive'||e.ch.k==='brace')){const k=e.ch.t/e.ch.dur,x=(e.ch.k==='slam'?150:e.ch.k==='dive'?52:100)-SP,w=e.ch.k==='brace'?105:52;g.globalAlpha=.18+k*.3;El(e.ch.k==='brace'?'#cfeaff':'#ff5a40',x,(placeH(0)[1]+placeH(1)[1])/2+2,w,(placeH(1)[1]-placeH(0)[1])/2+34);g.globalAlpha=1}
    const t=aim();if(t&&mode==='fight'){const v=vs(t),R=(t.boss?78:t.cap?54:34)*US;g.strokeStyle=t.id===manual?'#fff':'#ffffffa0';g.lineWidth=3;g.setLineDash([9,7]);g.lineDashOffset=-clock*18;g.beginPath();g.ellipse(v.x,v.y+3,R,R*.32,0,0,TAU);g.stroke();g.setLineDash([])}
    const L=[...B.A.filter(Boolean),...B.E];L.sort((a,b)=>vs(a).y-vs(b).y);for(const u of L)drawUnit(u,dt);for(const u of L)drawTags(u);drawNums(dt)}
  else if(mode==='camp')drawCamp(dt);
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t+=dt;if(s.t<0)continue;const k=s.t/s.T;if(k>=1){shots.splice(i,1);continue}const x=s.x0+(s.x1-s.x0)*k,y=s.y0+(s.y1-s.y0)*k-Math.sin(k*Math.PI)*(s.big?18:26);if(s.big){g.globalAlpha=.5;Ln(s.c,s.r*.9,s.x0+(s.x1-s.x0)*Math.max(0,k-.35),s.y0+(s.y1-s.y0)*Math.max(0,k-.35),x,y);g.globalAlpha=1;sign(s.el,x,y,s.r)}else{El(INK,x,y,s.r+1.8);El(s.c,x,y,s.r);El('#fff9',x-1.5,y-1.5,s.r*.35)}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t-=dt;if(r.t<=0){rings.splice(i,1);continue}const k=1-r.t/r.T;g.globalAlpha=1-k;g.strokeStyle=r.c;g.lineWidth=Math.max(.5,r.w*(1-k));g.beginPath();g.arc(r.x,r.y,r.R*(1-Math.pow(1-k,2.4)),0,TAU);g.stroke()}g.globalAlpha=1;
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t-=dt;if(b.t<=0){bits.splice(i,1);continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.g*dt;b.vx*=.97;const k=b.t/b.T;g.globalAlpha=Math.min(1,k*2);if(b.k===1)El(b.c,b.x,b.y,b.r*(1.3-k*.3));else if(b.k===2){Rr(b.c,b.x-b.r,b.y-1.4,b.r*2,2.8);Rr(b.c,b.x-1.4,b.y-b.r,2.8,b.r*2)}else if(b.k===3)star(b.c,b.x,b.y,b.r);else if(b.k===4){Ln(b.c,2.4,b.x+3,b.y,b.x+3,b.y-b.r*1.5,b.x+b.r*.9,b.y-b.r*1.2);El(b.c,b.x,b.y,4,3)}else El(b.c,b.x,b.y,b.r*k)}g.globalAlpha=1;
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t-=dt;if(f.t<=0){floats.splice(i,1);continue}f.y+=f.vy*dt;f.vy*=.93;const k=f.t/f.T,z=f.z*(calm()?1:1+Math.max(0,(k-.82)*3.4));g.globalAlpha=Math.min(1,k*3);g.font=FONT+z+FF;const w=g.measureText(f.s).width/2+6;txt(f.s,clamp(f.x,w-OX,400+OX-w),Math.max(74,f.y),z,f.c,f.o)}g.globalAlpha=1}
/* ================= LOOP ================= */
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000||0,dt=clamp(raw,0,.05);last=now;slowN=raw>.026&&raw<.2?slowN+1:Math.max(0,slowN-2);if(slowN>80&&sharp>1&&Math.min(devicePixelRatio||1,sharp)>1){sharp=Math.max(1,Math.min(devicePixelRatio,sharp)-.5);slowN=0;seen='';bgs.clear()}tick(dt)}
function tick(dt){fit();sides();clock+=dt;if(lockT>0)lockT-=dt;const lk=lockT>0?'wait':'';if($('camp').className!==lk){$('camp').className=lk;$('boons').className=lk}if(!$('show').hidden&&cur){drawShow(dt);return}
  if(sayT>0&&!paused&&(sayT-=dt)<=0)$('say').hidden=true;
  if(cntT>0){cntT-=dt;const e=$('cnt');if(e)e.textContent=fmt(cntB*(1-Math.max(0,cntT)/.9));if(Math.random()<.35)tone(900+(1-cntT)*500,.03,.03,'triangle')}
  if(sheet){const w=$('wellc');if(w)well(w);if(paused)return;return}
  if(mode==='fight'){if(slowmo>0)slowmo-=dt;
    if(askT>0&&(askT-=dt)<=0)ui();
    /* The first wind-ups linger a moment in the gold, so the first interrupt is an easy one. */
    const learn=P.st.gold+B.st.gold===0&&B.E.some(e=>!e.dead&&inGold(B,e))?.45:1;
    if(waiting()){acc=0;if(sayT<1){say('Tap the glowing bell to ring it.',60)}}else if(resumeT>0){resumeT-=dt;acc=0;lead={s:'Ready',c:'#fff',z:34,p:5,o:INK,t:.3,T:.6}}else if(hold>0)hold-=dt*(P.spd>1?1.6:1);else{acc+=dt*P.spd*learn*(slowmo>0?.35:1);let n=0;while(acc>=1/60&&n++<8){acc-=1/60;step(B,1/60);if(B.ev.length)pump()}if(n>8)acc=0}
    if(resumeT<=0)for(let i=0;i<4;i++)if(buf[i]>0){buf[i]-=dt;const u=B.A[i];if(u&&u.en>=100&&B.gap<=0&&B.mode==='fight'){const t=aim();if(t&&ring(B,i,t.id)){buf[i]=0;pump()}}}
    if(endT>0&&(endT-=dt)<=0){finish();if(mode!=='fight'){field(dt);return}}
    if(B&&B.st.rings&&!B.tipC&&P.stage>=1&&!P.chords_&&B.A.filter(u=>u&&!u.dead&&u.en>=100).length>=2&&sayT<=0){B.tipC=1;tip('chord','Two bells ready: ring both quickly on one foe to make a chord.',4.5)}
    music(dt)}
  shake=Math.max(0,shake-dt*2.4);cards();field(dt)}
function well(c){const r=2,w=c.clientWidth;if(c.width!==w*r){c.width=w*r;c.height=210*r}const o=g;g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);const k=Math.min(c.width/360,c.height/210);g.setTransform(k,0,0,k,(c.width-360*k)/2,0);const cy=140;El('#1b1530',180,192,150,14);Sh('#8f8799',INK,3,()=>{g.moveTo(66,cy);g.lineTo(80,192);g.quadraticCurveTo(180,212,280,192);g.lineTo(294,cy);g.closePath()});for(let j=0;j<2;j++)for(let i=0;i<8;i++)Rr(['#a59cb0','#b8b0c2','#978ea3'][(i+j)%3],76+i*26+(j%2)*6,cy+14+j*20,23,16,4);Sh('#c9c2d2',INK,3,()=>g.ellipse(180,cy,120,26,0,0,TAU));El('#1c2a50',180,cy,102,19);for(let i=0;i<3;i++){const q=(clock*.35+i/3)%1;g.globalAlpha=1-q;g.strokeStyle='#8fdcff';g.lineWidth=2;g.beginPath();g.ellipse(180,cy,96*q,17*q,0,0,TAU);g.stroke()}g.globalAlpha=1;for(const x of[76,284]){Ln(INK,10,x,cy-4,x,34);Ln('#8a5a32',6,x,cy-4,x,34)}Sh('#d5503f',INK,3,()=>{g.moveTo(44,42);g.lineTo(180,4);g.lineTo(316,42);g.lineTo(306,54);g.lineTo(54,54);g.closePath()});const y=cy-34+Math.sin(clock*2)*5;g.globalAlpha=.4;El('#8fdcff',180,y,26);g.globalAlpha=1;star('#8fdcff',180,y,18);star('#fff',180,y,8);g=o}
/* ================= START ================= */
queue.push(...P.pend);
{let away=0;if(!fresh0&&P.last){const s=(Date.now()-P.last)/1000;away=awayPay(P,s);if(away>0){P.notes+=away;const m=Math.min(s,T.idleCap)/60;queue.push({kind:'away',n:away,w:m>=60?Math.floor(m/60)+(m<120?' hour':' hours'):Math.floor(m)+' minutes'});save()}}}
if(P.stage===0&&!P.st.rings)startStage(0);else{ui();fit();cards();if(queue.length)nextShow()}
requestAnimationFrame(frame);

/* own.js */
// Bellfolk and the Hush: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,showN=0,ringT=0;const SHOWN=[[6,['bramble','toast','puddle','fizz']],[24,['gong','finn','joan','ada']],[13,['cobble','auntie','moss','twins']],[36,['kettle','tess','pebblin','mere']],[9,['bramble','gritta','puddle','fizz']],[43,['bung','odal','root','finn']]];
Page.own({
 save(){/* a fight that is over is written down a moment later. Leaving in between must not lose it */if(mode==='fight'&&endT>0)finish();save()},
 back(){/* the bells practise while they are away, also when the game was only waiting */const s=P.last?(Date.now()-P.last)/1000:0,n=awayPay(P,s),m=Math.min(s,28800)/60;if(n>0){P.notes+=n;queue.push({kind:'away',n,w:m>=60?Math.floor(m/60)+(m<120?' hour':' hours'):Math.floor(m)+' minutes'});save();if(mode!=='fight'){ui();if(!cur)setTimeout(nextShow,650)}}},
 button:'#mute',
 muted:()=>!P.snd,
 still:()=>true, // nothing is ever dragged: a flick anywhere changes games, in a fight too
 tell:()=>`${P.stage>=60?'All 60 stages are done.':`Stage ${P.stage+1} of 60.`} Team: ${P.team.filter(Boolean).join(', ')}. ${Object.keys(P.heroes).length} bells found. ${mode==='fight'?'In a fight now.':'Between fights.'}`,
 // four bells in a fight that looks good: they wait for the gold, ring two elements together and never fall. Each fight is somewhere else
 show:{
  start(){kept={P,queue:[cur,...queue].filter(Boolean)};showN=0;ringT=.5;const s=P.snd;P=freshSave();P.snd=s;P.st.gold=9;P.st.rings=9;for(const k in CHORDS)P.chords[k]=1;this.next()},
  next(){const [n,t]=SHOWN[showN++%SHOWN.length];cur=null;queue=[];$('show').hidden=true;P.stage=n;P.team=t;P.heroes={};for(const id of t)P.heroes[id]={...nh(),l:Math.min(T.capA,Math.round(foeLv(n)*1.05)+2)};
   run=null;begin(stage(n),{gild:showN%3===2?1:-1});B.A.forEach((u,i)=>{if(u)u.en=[70,92,100,84][i]})},
  step(){$('say').hidden=true;sayT=0;if(mode!=='fight'||cur||sheet||!B||B.mode==='lost'||B.mode==='won'&&endT<.15){this.next();return}if(B.mode!=='fight'||B.gap>0)return;
   for(const u of B.A)if(u&&!u.dead)u.hp=Math.max(u.hp,u.max*.34);if((ringT-=.05)>0)return;
   const t=aim(),L=B.A.map((u,i)=>i).filter(i=>{const u=B.A[i];return u&&!u.dead&&u.en>=100&&!(u.stun>0)});if(!t||!L.length)return;
   const c=B.E.find(e=>!e.dead&&e.ch),helps=i=>{const f=B.A[i].d.u;return f.healAll||f.healOne||f.shieldAll||f.shieldFront||f.shield},strikes=i=>{const f=B.A[i].d.u;return f.d||f.all||f.n};let go=L;
   if(c&&c.ch.k==='brace'){go=c.ch.dur-c.ch.t<1.8?L.filter(helps):[]}else if(c&&c.ch.pip>0&&!inGold(B,c)&&c.ch.dur-c.ch.t<2.6)return;else if(t.mir>0)go=L.filter(i=>!strikes(i));
   else if(!(c&&c.ch.pip>0)&&!(c&&c.ch.k==='sip')&&!t.mark&&L.length<2&&B.A[L[0]].full<1.2)return;
   const i=(t.mark&&go.find(i=>B.A[i].el!==t.mark.el))??go.find(strikes)??go[0];if(i===undefined)return;
   if(ring(B,i,t.id)){pump();ringT=t.mark&&inGold(B,t)?.3:.7}},
  // somebody new gets the very first fight, with one bell glowing and the foes waiting for it. Anybody else is back at their camp
  end(){P=kept.P;queue=kept.queue;kept=null;cur=null;run=null;B=null;mode='camp';result=null;endT=hold=shake=slowmo=resumeT=manual=lockT=0;sheet='';paused=false;buf=[0,0,0,0];VS.clear();for(const a of [bits,floats,shots,rings,campV])a.length=0;nums.clear();lead=under=null;$('show').hidden=$('say').hidden=$('res').hidden=$('sheet').hidden=true;sayT=0;
   if(P.stage===0&&!P.st.rings)startStage(0);else{ui();fit();cards();if(queue.length)nextShow()}}
 }
});

}