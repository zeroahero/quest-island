/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
{
/* SIM: every rule and tuning number lives here, with no drawing and no DOM, so Node can run it alone. */
const T={
  cap:60,stat:60,perLvl:3,spd:168,pr:14,
  hp:100,hpG:1.047,edG:1.047,baseG:1.062,ehG:1.096,mobHp:2.15,
  dodge:{d:104,t:.2,inv:.34,cd:1.35,perf:.3},
  need:l=>Math.round((l<3?2+l*3:8+l*2.5)*T.xp(l)),xp:l=>8*Math.pow(1.075,l-1),coin:l=>3*Math.pow(1.045,l-1),
  streak:4.5,findEvery:210,firstFind:38,restock:240,eventEvery:140,
  mast:[0,12,45,110,220,380],notePct:.01,critPct:.003,critTiers:[10,40,100],grit:.09,gritMax:12,guard:.05,
  odds:{0:46,1:32,2:16,3:6},pity:2,cost:[140,480,1300,2800],
  loud:.06,gold:.02,bell:88,tipCap:4*3600,rest:10,help:.25
};
let seed=(Date.now()^0x5bd1e995)>>>0;
const reseed=n=>{seed=n>>>0};
const rnd=()=>{seed=seed+0x6D2B79F5>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0],hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,PI=Math.PI,TAU=PI*2;
const angd=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};

/* ---------- Stats: 60 levels give 177 points, five stats hold 60 each, so nobody can fill more than about three. ---------- */
const STATS=[
 {id:'pow',n:'Strike',d:'Harder basic hits',per:'+3% basic damage',perks:['Third beat: every third hit lands for 90% more','Overflow: anyone you wake bursts, hitting others nearby','Big finish: 35% more damage below 30% health']},
 {id:'voi',n:'Voice',d:'Stronger, wider skills, sooner',per:'+3% skill damage, shorter waits',perks:['Echo: skills repeat at 40% strength','Held note: each wake takes 0.4 s off your skill waits','Full volume: skills hit 25% harder and wider']},
 {id:'hea',n:'Heart',d:'More health',per:'+2.5% health',perks:['Second wind: heal 2.5% on every wake','Thick coat: take 18% less damage','Not yet: survive a knockout once every 75 s']},
 {id:'fee',n:'Feet',d:'Run faster, dodge sooner',per:'+0.5% speed, quicker dodge',perks:['Afterbeat: dodging leaves a bang behind','Two-step: hold two dodges','Off-beat: perfect dodges refill both skills']},
 {id:'tem',n:'Tempo',d:'Faster hits, more big hits',per:'+0.75% hit speed, +0.5% big hit chance',perks:['Rush: 15% faster hits on a streak of 5 or more','Double time: 18% of hits land twice','Solo: big hits do triple damage']}
];
const ST=STATS.map(a=>a.id);

/* ---------- Waking creatures ---------- */
const MOBS={
 muff:{n:'Mufflet',a:0,ai:'chase',hp:22,dm:9,sp:78,r:15},
 lint:{n:'Lintling',a:0,ai:'lob',hp:20,dm:9,sp:58,r:14},
 bols:{n:'Bolster',a:0,ai:'charge',hp:42,dm:13,sp:60,r:19},
 cupc:{n:'Cupcrab',a:1,ai:'shell',hp:40,dm:11,sp:62,r:18},
 drip:{n:'Dripkettle',a:1,ai:'spit',hp:28,dm:9,sp:55,r:16,sh:3},
 mopg:{n:'Mopgull',a:1,ai:'charge',hp:26,dm:11,sp:95,r:15},
 dune:{n:'Dunepin',a:2,ai:'burrow',hp:34,dm:12,sp:85,r:16},
 glin:{n:'Glinter',a:2,ai:'snipe',hp:26,dm:14,sp:50,r:15},
 scut:{n:'Scuttler',a:2,ai:'chase',hp:18,dm:8,sp:125,r:12},
 puff:{n:'Puffcap',a:3,ai:'burst',hp:24,dm:16,sp:108,r:15},
 spli:{n:'Splitcap',a:3,ai:'split',hp:38,dm:10,sp:66,r:18},
 droo:{n:'Droopbell',a:3,ai:'lob',hp:32,dm:10,sp:45,r:17,pz:1},
 skat:{n:'Skatewisp',a:4,ai:'charge',hp:30,dm:12,sp:110,r:15,dbl:1},
 chim:{n:'Chimer',a:4,ai:'supp',hp:34,dm:8,sp:60,r:15},
 icic:{n:'Bristlecone',a:4,ai:'spit',hp:38,dm:10,sp:42,r:18,ring:8},
 stok:{n:'Stoker',a:5,ai:'trail',hp:36,dm:11,sp:92,r:16},
 anvi:{n:'Anvilot',a:5,ai:'heavy',hp:74,dm:17,sp:44,r:24},
 spar:{n:'Sparkfly',a:5,ai:'spit',hp:22,dm:10,sp:88,r:13,sh:2,fast:1},
 null:{n:'Nobody',a:6,ai:'blink',hp:40,dm:13,sp:70,r:16},
 unsi:{n:'Unsinger',a:6,ai:'snipe',hp:36,dm:15,sp:52,r:16},
 holl:{n:'Hollow',a:6,ai:'heavy',hp:82,dm:17,sp:52,r:25},
 jing:{n:'Jingle',a:-1,ai:'flee',hp:1,dm:0,sp:142,r:15}
};
for(const k in MOBS)MOBS[k].id=k;

/* ---------- Areas: each is a union of clearings (x, y, radius, tag) and paths between them. ---------- */
const K=(who,line,k,o)=>Object.assign({who,line,k,n:1},o);
const AREAS=[
{id:'green',n:'Puddle Green',lv:1,hz:'puddle',tag:'Soft grass, deep puddles that slow you down',boss:'Old Mumble',
 N:[[0,0,150,'camp'],[0,-390,185,'g'],[-350,-680,175,'g'],[320,-760,185,'g'],[0,-1180,235,'arena'],[-590,-400,78,'nook'],[570,-470,78,'nook'],[-420,-1040,78,'nook']],
 L:[[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[3,6],[2,7]],G:[['muff','muff','lint'],['muff','lint','bols'],['bols','lint','muff']],bossLv:8,
 Q:[K('Bettle','Everything went quiet, then went fluffy. Wake them up!','kill',{t:'muff',n:5}),
    K('Bettle','That box is humming. Something loud is in it.','find',{n:1}),
    K('Bettle','The Lintlings throw. Keep moving and they miss.','kill',{t:'lint',n:8}),
    K('Bettle','Stand by the old bell. It needs a player close by to ring.','ring',{g:1,n:10}),
    K('Bettle','Bolsters charge straight. Step aside, then play.','kill',{t:'bols',n:8}),
    K('Bettle','My songbook blew away. The Quiet took the pages.','fetch',{t:'*',n:10,it:'Pages'}),
    K('Bettle','That is Sir Stuffing. He sat on my house.','named',{t:'bols',nm:'Sir Stuffing',g:2})]},
{id:'quay',n:'Clatter Quay',lv:8,hz:'wave',tag:'Planks over the tide. Waves sweep across',boss:'The Kettle King',
 N:[[0,0,150,'camp'],[-340,-300,180,'g'],[330,-420,185,'g'],[-120,-800,190,'g'],[330,-1130,240,'arena'],[-640,-520,78,'nook'],[640,-180,78,'nook'],[-380,-1130,78,'nook']],
 L:[[0,1],[0,2],[1,3],[2,3],[3,4],[1,5],[2,6],[3,7]],G:[['cupc','drip','muff'],['mopg','drip','cupc'],['cupc','mopg','drip']],bossLv:17,
 Q:[K('Quill','Cupcrabs block from the front. Get round the back, or use a skill.','kill',{t:'cupc',n:16}),
    K('Quill','Stop the kettles whistling. No, wait. Start them whistling.','kill',{t:'drip',n:17}),
    K('Quill','Ring the harbour bell and the boats can find us.','ring',{g:1,n:12}),
    K('Quill','The gulls have mops for heads now. I wish I was joking.','kill',{t:'mopg',n:21}),
    K('Quill','They took the brass fittings off every boat.','fetch',{t:'*',n:21,it:'Fittings'}),
    K('Quill','Big Porcelain runs the far pier. Not for long.','named',{t:'cupc',nm:'Big Porcelain',g:2})]},
{id:'salt',n:'Saltglass Flats',lv:17,hz:'sun',tag:'Bright glass desert. Sunspots wander and burn',boss:'Prism Mantis',
 N:[[0,0,150,'camp'],[20,-380,175,'g'],[430,-560,185,'g'],[-420,-590,185,'g'],[0,-1000,245,'arena'],[790,-420,78,'nook'],[-770,-420,78,'nook'],[-520,-960,78,'nook']],
 L:[[0,1],[1,2],[1,3],[2,4],[3,4],[2,5],[3,6],[3,7]],G:[['scut','scut','dune'],['dune','glin','scut'],['glin','dune','scut']],bossLv:26,
 Q:[K('Sef','Scuttlers come in crowds. Wide attacks sort them out.','kill',{t:'scut',n:27}),
    K('Sef','Dunepins swim under the salt. Watch the ground.','kill',{t:'dune',n:17}),
    K('Sef','A line on the ground means a Glinter has you. Step off it.','kill',{t:'glin',n:17}),
    K('Sef','The salt bell carries for miles. Give it a push.','ring',{g:1,n:13}),
    K('Sef','I need lenses. They are wearing my lenses.','fetch',{t:'*',n:23,it:'Lenses'}),
    K('Sef','Auntie Needle lives over there. She is not my aunt.','named',{t:'dune',nm:'Auntie Needle',g:2})]},
{id:'cellar',n:'Murk Cellar',lv:26,hz:'spore',tag:'A mushroom vault. Spore clouds breathe in and out',boss:'Mother Mildew',
 N:[[0,0,150,'camp'],[-360,-240,175,'g'],[-420,-680,185,'g'],[60,-830,185,'g'],[420,-440,240,'arena'],[-720,-100,78,'nook'],[-760,-860,78,'nook'],[120,-1160,78,'nook']],
 L:[[0,1],[1,2],[2,3],[3,4],[0,4],[1,5],[2,6],[3,7]],G:[['puff','spli','puff'],['spli','droo','puff'],['droo','puff','spli']],bossLv:35,
 Q:[K('Dom Grub','Puffcaps pop. Wake them first, or stand well back.','kill',{t:'puff',n:21}),
    K('Dom Grub','One Splitcap, two Splitcaps. It is bad arithmetic.','kill',{t:'spli',n:17}),
    K('Dom Grub','My choir bell has moss in it. Loosen it, would you?','ring',{g:1,n:13}),
    K('Dom Grub','Droopbells leave puddles you should not stand in.','kill',{t:'droo',n:21}),
    K('Dom Grub','They hid the candles. All of the candles.','fetch',{t:'*',n:27,it:'Candles'}),
    K('Dom Grub','Brother Moult used to sing bass. Remind him.','named',{t:'spli',nm:'Brother Moult',g:2})]},
{id:'belfry',n:'Frost Belfry',lv:35,hz:'ice',tag:'Slippery roofs. Icicles drop where you stand',boss:'The Stopped Clock',
 N:[[0,0,150,'camp'],[0,-400,185,'g'],[0,-840,190,'g'],[-430,-1010,185,'g'],[420,-1040,245,'arena'],[-340,-300,78,'nook'],[340,-620,78,'nook'],[-760,-840,78,'nook']],
 L:[[0,1],[1,2],[2,3],[2,4],[1,5],[2,6],[3,7],[3,2]],G:[['skat','icic','skat'],['icic','chim','skat'],['chim','skat','icic']],bossLv:44,
 Q:[K('Ilka','The roof is all ice. Start your turns early.','kill',{t:'skat',n:16}),
    K('Ilka','Bristlecones shoot every way at once. Slip between.','kill',{t:'icic',n:15}),
    K('Ilka','Chimers wrap the others in wool. Wake them first.','kill',{t:'chim',n:12}),
    K('Ilka','The big bell has not rung since I was small.','ring',{g:1,n:14}),
    K('Ilka','Somebody stole the clock hands. And the minutes.','fetch',{t:'*',n:22,it:'Minutes'}),
    K('Ilka','Cold Snap thinks this is a skating rink.','named',{t:'skat',nm:'Cold Snap',g:2})]},
{id:'ember',n:'Ember Works',lv:44,hz:'vent',tag:'A runaway foundry. Vents blow on a beat',boss:'Foreman Dross',
 N:[[0,0,150,'camp'],[380,-250,180,'g'],[-120,-520,190,'g'],[390,-760,190,'g'],[-140,-1060,245,'arena'],[720,-420,78,'nook'],[-470,-420,78,'nook'],[640,-1050,78,'nook']],
 L:[[0,1],[1,2],[2,3],[3,4],[2,4],[1,5],[2,6],[3,7]],G:[['stok','spar','stok'],['anvi','spar','stok'],['anvi','stok','spar']],bossLv:52,
 Q:[K('Rusk','Stokers leave fire behind them. Do not follow the leader.','kill',{t:'stok',n:17}),
    K('Rusk','Sparkflies. Small, quick, rude.','kill',{t:'spar',n:19}),
    K('Rusk','Shift bell. Ring it and the machines remember the time.','ring',{g:1,n:14}),
    K('Rusk','Anvilots hit once. Do not be there.','kill',{t:'anvi',n:12}),
    K('Rusk','Bring me every rivet they walked off with.','fetch',{t:'*',n:24,it:'Rivets'}),
    K('Rusk','Little Hammer is not little.','named',{t:'anvi',nm:'Little Hammer',g:2})]},
{id:'hush',n:'The Hush',lv:52,hz:'pulse',tag:'Where sound stops. Rings of nothing roll outward',boss:'The Long Rest',
 N:[[0,0,150,'camp'],[-300,-360,185,'g'],[300,-360,185,'g'],[0,-740,195,'g'],[0,-1210,260,'arena'],[-640,-200,78,'nook'],[640,-200,78,'nook'],[-400,-900,78,'nook']],
 L:[[0,1],[0,2],[1,3],[2,3],[3,4],[1,5],[2,6],[3,7]],G:[['null','holl','null'],['unsi','null','holl'],['holl','unsi','null']],bossLv:59,
 Q:[K('Your echo','Nobody is behind you. I mean it. Nobodies are behind you.','kill',{t:'null',n:17}),
    K('Your echo','Unsingers aim at the loudest thing here. That is you.','kill',{t:'unsi',n:15}),
    K('Your echo','There is one bell left. It has never been rung.','ring',{g:2,n:15}),
    K('Your echo','Hollows are heavy with everything nobody said.','kill',{t:'holl',n:13}),
    K('Your echo','Every last word is in here somewhere. Collect them.','fetch',{t:'*',n:27,it:'Last words'}),
    K('Your echo','Mister Shh is guarding the door. Be rude.','named',{t:'holl',nm:'Mister Shh',g:2})]},
{id:'stage',n:'Encore Stage',lv:60,hz:'none',tag:'Endless waves, every creature, one crowd',stage:1,N:[[0,0,300,'arena']],L:[],G:[],Q:[],bossLv:60}
];
/* Bosses: hp is in seconds-of-a-fair-player units; pats lists attacks per phase. */
const BOSS=[
 {n:'Old Mumble',r:44,hp:430,dm:12,sp:70,T:1,P:[['charge','pounce'],['charge','pounce','ringsh','pounce']]},
 {n:'The Kettle King',r:46,hp:560,dm:17,sp:62,T:1,P:[['cones','rain','ringsh'],['cones','rain','ringsh','wave']]},
 {n:'Prism Mantis',r:42,hp:740,dm:25,sp:86,T:.96,P:[['cross','blinks','ringsh'],['cross','beams','blinks','cross']]},
 {n:'Mother Mildew',r:50,hp:760,dm:34,sp:48,T:.94,P:[['donut','rain','summon'],['donut','spiral','rain','summon']]},
 {n:'The Stopped Clock',r:48,hp:790,dm:30,sp:56,T:.92,P:[['clock','beams','ringsh'],['clock','beams','donut','spiral']]},
 {n:'Foreman Dross',r:52,hp:830,dm:31,sp:66,T:.9,P:[['pounce','grid','fire'],['pounce','grid','wave','fire','cones']]},
 {n:'The Long Rest',r:54,hp:900,dm:26,sp:62,T:.88,P:[['wave','cross','blinks'],['safe','spiral','donut','clock'],['safe','beams','grid','wave','rain']]}
];

/* ---------- Geometry ---------- */
const MAPS=AREAS.map(a=>{
  const N=a.N.map(n=>({x:n[0],y:n[1],r:n[2],tag:n[3]})),L=a.L.map(l=>({a:l[0],b:l[1],w:l[0]>4||l[1]>4?74:112}));
  const next=N.map((_,i)=>{const d=N.map(()=>-1),q=[i];d[i]=i;for(let h=0;h<q.length;h++)for(const l of L){const o=l.a===q[h]?l.b:l.b===q[h]?l.a:-1;if(o>=0&&d[o]<0){d[o]=q[h];q.push(o)}}return d});
  /* next[target][from] is the next clearing on the way from one to the other */
  const m={N,L,next,camp:N.findIndex(n=>n.tag==='camp'),arena:N.findIndex(n=>n.tag==='arena'),gr:N.map((n,i)=>n.tag==='g'?i:-1).filter(i=>i>=0),nook:N.map((n,i)=>n.tag==='nook'?i:-1).filter(i=>i>=0),hz:[]};
  if(a.hz==='puddle')for(const g of m.gr)for(let k=0;k<2;k++){const w=k*2.6+g*1.3,n=N[g];m.hz.push({x:n.x+Math.cos(w)*n.r*.55,y:n.y+Math.sin(w)*n.r*.5,r:40-k*8})}
  if(a.hz==='spore')for(const g of m.gr)for(let k=0;k<3;k++){const w=k*2.1+g,n=N[g];m.hz.push({x:n.x+Math.cos(w)*n.r*.58,y:n.y+Math.sin(w)*n.r*.58,r:52,o:k/3})}
  if(a.hz==='vent')for(const g of m.gr)for(let k=0;k<4;k++){const w=k*PI/2+g,n=N[g];m.hz.push({x:n.x+Math.cos(w)*n.r*.52,y:n.y+Math.sin(w)*n.r*.52,r:44,o:k%2})}
  if(a.hz==='sun')for(const g of m.gr)for(let k=0;k<2;k++)m.hz.push({g,k,x:0,y:0,r:42});
  return m});
function segd(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((px-a.x)*dx+(py-a.y)*dy)/(dx*dx+dy*dy||1),0,1),x=a.x+dx*t,y=a.y+dy*t;return{d:hyp(px-x,py-y),x,y,t}}
function confine(s,o,r){
  const M=s.M;let bd=1e9,bx=0,by=0,br=0;
  if(s.lock){const n=M.N[M.arena];const d=hyp(o.x-n.x,o.y-n.y);if(d>n.r-r){o.x=n.x+(o.x-n.x)/d*(n.r-r);o.y=n.y+(o.y-n.y)/d*(n.r-r);return true}return false}
  for(const n of M.N){const d=hyp(o.x-n.x,o.y-n.y)-(n.r-r);if(d<=0)return false;if(d<bd){bd=d;bx=n.x;by=n.y;br=n.r-r}}
  for(const l of M.L){const q=segd(o.x,o.y,M.N[l.a],M.N[l.b]),R=Math.max(6,l.w/2-r),d=q.d-R;if(d<=0)return false;if(d<bd){bd=d;bx=q.x;by=q.y;br=R}}
  const d=hyp(o.x-bx,o.y-by)||1;o.x=bx+(o.x-bx)/d*br;o.y=by+(o.y-by)/d*br;return true}
function nodeOf(M,x,y){let b=0,bd=1e9;M.N.forEach((n,i)=>{const d=hyp(x-n.x,y-n.y)-n.r;if(d<bd){bd=d;b=i}});return b}
/* Where to walk next to reach a point, following the paths. */
function route(s,tx,ty){const M=s.M,p=s.p;if(s.lock)return{x:tx,y:ty};
  const b=nodeOf(M,tx,ty);let a=nodeOf(M,p.x,p.y);if(a===b)return{x:tx,y:ty};
  const n=M.next[b][a];if(n<0)return{x:tx,y:ty};const A=M.N[a],B=M.N[n],q=segd(p.x,p.y,A,B);
  if(q.d<30)return{x:B.x,y:B.y};const L=hyp(B.x-A.x,B.y-A.y),k=clamp(Math.max(q.t*L,A.r*.72)/L,0,1);return{x:A.x+(B.x-A.x)*k,y:A.y+(B.y-A.y)*k}}

/* ---------- Instruments: the power sets ---------- */
const RAR=['Common','Uncommon','Rare','Superb','One of a kind'],RMUL=[1,1.07,1.14,1.22,1.32];
const near=(s,x,y,r,not)=>{let b=null,bd=r;for(const m of s.mobs){if(m.hp<=0||m.hide||m.asleep||m.born>0||not&&not.includes(m))continue;const d=hyp(m.x-x,m.y-y)-m.r;if(d<bd){bd=d;b=m}}return b};
const each=(s,x,y,r,f)=>{for(const m of s.mobs.slice())if(m.hp>0&&!m.hide&&!m.asleep&&!(m.born>0)&&hyp(m.x-x,m.y-y)<r+m.r)f(m)};
const circ=(s,x,y,r,b,o={})=>{let n=0;each(s,x,y,r,m=>{dmg(s,m,b,Object.assign({fx:x,fy:y},o));n++});return n};
const arc=(s,a,r,half,b,o={})=>{const p=s.p;let n=0;each(s,p.x,p.y,r,m=>{const d=hyp(m.x-p.x,m.y-p.y);if(d<m.r+16||Math.abs(angd(Math.atan2(m.y-p.y,m.x-p.x),a))<half+Math.asin(clamp(m.r/d,0,1))){dmg(s,m,b,Object.assign({fx:p.x,fy:p.y},o));n++}});return n};
const lineHit=(s,x,y,a,len,w,b,o={})=>{const e={x:x+Math.cos(a)*len,y:y+Math.sin(a)*len},st={x,y};each(s,x,y,len+60,m=>{if(segd(m.x,m.y,st,e).d<w/2+m.r)dmg(s,m,b,Object.assign({fx:x,fy:y},o))})};
const E=(s,k,o)=>{if(s.ev.length<240)s.ev.push(Object.assign({k},o))};
const later=(s,t,f)=>s.q.push({t,f});
const fire=(s,o)=>s.shots.push(Object.assign({x:s.p.x,y:s.p.y,r:9,life:1.6,hit:[]},o));
const zone=(s,o)=>{s.zones.push(Object.assign({t:3,tk:0,ev:.4},o));if(s.zones.length>40)s.zones.shift()};
const aim=(s,r)=>near(s,s.p.x,s.p.y,r),faceA=s=>{const t=aim(s,280);return t?Math.atan2(t.y-s.p.y,t.x-s.p.x):Math.atan2(s.p.fy,s.p.fx)};
function dashTo(s,a,d,t,inv){const p=s.p;p.dash={vx:Math.cos(a)*d/t,vy:Math.sin(a)*d/t,t};p.inv=Math.max(p.inv,inv||t+.1);p.safe=0}
const INST={
 sticks:{n:'Twig Sticks',rar:0,col:'#e8a04c',feel:'Quick close swings',range:58,cd:.42,A:['Drum roll',5,'A flurry all around you'],B:['Rimshot',7,'Dash through them'],loud:'Every fourth swing throws a wave',
  auto(s,t,k){const p=s.p,a=Math.atan2(t.y-p.y,t.x-p.x);p.n4=(p.n4|0)+1;arc(s,a,66,.95,1*k,{kb:60});E(s,'arc',{a,r:66,h:.95,c:0});if(s.d.loud&&p.n4%4===0){fire(s,{vx:Math.cos(a)*330,vy:Math.sin(a)*330,b:1.2*k,r:20,life:.7,pierce:9,look:'wave'});}},
  a(s,k){for(let i=0;i<6;i++)later(s,i*.1,()=>{circ(s,s.p.x,s.p.y,86*s.d.size,.95*k,{ab:1,kb:30});E(s,'spin',{r:86*s.d.size,i})})},
  b(s,k){const p=s.p,a=faceA(s);lineHit(s,p.x,p.y,a,160,70*s.d.size,3*k,{ab:1,kb:120,stun:.5});if(k===1)dashTo(s,a,140,.16,.4);E(s,'line',{x:p.x,y:p.y,a,len:160,w:50})}},
 drum:{n:'Big Drum',rar:0,col:'#d9583b',feel:'Slow, heavy thumps',range:70,cd:.98,A:['Big drop',6,'Leap and land hard'],B:['Marching beat',11,'You boom as you walk'],loud:'Every thump has an aftershock',
  auto(s,t,k){const p=s.p;circ(s,p.x,p.y,88,1.8*k,{kb:130});E(s,'ring',{x:p.x,y:p.y,r:88,big:1});if(s.d.loud)later(s,.22,()=>{circ(s,s.p.x,s.p.y,122,.7*k,{kb:20});E(s,'ring',{x:s.p.x,y:s.p.y,r:122})})},
  a(s,k){const p=s.p,t=aim(s,200),a=t?Math.atan2(t.y-p.y,t.x-p.x):faceA(s),d=t?Math.min(180,hyp(t.x-p.x,t.y-p.y)):110;if(k===1){dashTo(s,a,d,.32,.55);p.air=.32}later(s,.33,()=>{const R=112*s.d.size;circ(s,s.p.x,s.p.y,R,4.4*k,{ab:1,kb:180,stun:1});E(s,'boom',{x:s.p.x,y:s.p.y,r:R})})},
  b(s,k){for(let i=1;i<11;i++)later(s,i*.5,()=>{const R=100*s.d.size;circ(s,s.p.x,s.p.y,R,1.05*k,{ab:1,kb:70});E(s,'ring',{x:s.p.x,y:s.p.y,r:R})})}},
 flute:{n:'Reed Flute',rar:0,col:'#6fc46a',feel:'Note birds that chase for you',range:230,cd:.58,A:['Flock',6,'Ten birds at once'],B:['Updraft',12,'Fly, dropping gusts'],loud:'Birds hit a second target',
  auto(s,t,k){const p=s.p,a=Math.atan2(t.y-p.y,t.x-p.x)+rr(-.5,.5);fire(s,{vx:Math.cos(a)*290,vy:Math.sin(a)*290,b:1.2*k,home:1,look:'bird',pierce:s.d.loud?1:0,kb:30})},
  a(s,k){for(let i=0;i<10;i++)later(s,i*.05,()=>{const a=i*TAU/10+rr(0,.3);fire(s,{vx:Math.cos(a)*260,vy:Math.sin(a)*260,b:.95*k*s.d.size,home:1,look:'bird',ab:1,life:2.4,pierce:s.d.loud?1:0})})},
  b(s,k){if(k===1){s.p.fly=1.8;s.p.inv=Math.max(s.p.inv,1.8);s.p.safe=0}for(let i=0;i<8;i++)later(s,i*.22,()=>{const R=78*s.d.size;circ(s,s.p.x,s.p.y,R,.95*k,{ab:1,kb:60});E(s,'gust',{x:s.p.x,y:s.p.y,r:R})})}},
 horn:{n:'Brass Horn',rar:0,col:'#f2c230',feel:'Blasts that throw them back',range:100,cd:.74,A:['Blare',6,'A huge cone that stuns'],B:['Kickback',8,'Blast and fly backwards'],loud:'Wider blasts that slow',
  auto(s,t,k){const p=s.p,a=Math.atan2(t.y-p.y,t.x-p.x),R=s.d.loud?142:118,h=s.d.loud?.75:.58;arc(s,a,R,h,1.75*k,{kb:230,slow:s.d.loud?1.2:0});E(s,'cone',{a,r:R,h})},
  a(s,k){const a=faceA(s),R=220*s.d.size;arc(s,a,R,.72,4.5*k,{ab:1,kb:380,stun:.9});E(s,'cone',{a,r:R,h:.72,big:1})},
  b(s,k){const p=s.p,a=faceA(s),x=p.x+Math.cos(a)*50,y=p.y+Math.sin(a)*50,R=105*s.d.size;circ(s,x,y,R,3.6*k,{ab:1,kb:260});E(s,'boom',{x,y,r:R});if(k===1)dashTo(s,a+PI,130,.2,.42)}},
 harp:{n:'Long Harp',rar:1,col:'#62a8e8',feel:'Far shots. Stand still to charge',range:300,cd:.86,A:['Long string',6,'A line through everything'],B:['Pluck rain',10,'Strings fall on everyone'],loud:'Looses two shots at once',
  auto(s,t,k){const p=s.p,c=clamp(p.still/.7,0,1),b=(1.35+1.65*c)*k,a=Math.atan2(t.y-p.y,t.x-p.x);for(const o of s.d.loud?[-.09,.09]:[0])fire(s,{vx:Math.cos(a+o)*560,vy:Math.sin(a+o)*560,b:b*(s.d.loud?.68:1),r:8+c*5,life:.62,pierce:3,look:'bolt',kb:60+c*90,c})},
  a(s,k){const p=s.p,a=faceA(s);lineHit(s,p.x,p.y,a,440,56*s.d.size,4.9*k,{ab:1,kb:100});E(s,'line',{x:p.x,y:p.y,a,len:440,w:46*s.d.size,beam:1})},
  b(s,k){for(let i=0;i<9;i++)later(s,.1+i*.12,()=>{const u=[];each(s,s.p.x,s.p.y,320,m=>u.push(m));const m=u.length?pick(u):null,x=m?m.x:s.p.x+rr(-120,120),y=m?m.y:s.p.y+rr(-120,120),R=56*s.d.size;circ(s,x,y,R,1.5*k,{ab:1});E(s,'pluck',{x,y,r:R})})}},
 bells:{n:'Hand Bells',rar:1,col:'#ffd76a',feel:'Bells circle you. Steer into them',range:0,cd:9,orbit:1,A:['Swing out',5,'Bells fly wide and back'],B:['Toll',10,'Stuns everyone near'],loud:'Five bells instead of three',
  tick(s,dt){const p=s.p,n=s.d.loud?5:3;p.orb=(p.orb||0)+dt*(3.4*s.d.aspd);const sw=p.swing>0?Math.sin((1-p.swing)*PI):0,R=60+sw*125;p.orbR=R;p.orbN=n;for(let i=0;i<n;i++){const a=p.orb+i*TAU/n,x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R;each(s,x,y,17+sw*8,m=>{if((m.bh||0)<=s.t){m.bh=s.t+.3/s.d.aspd;dmg(s,m,(sw?2.1*(p.swK||1):.98)*beatK(s),{ab:sw?1:0,kb:70,fx:p.x,fy:p.y})}})}},
  a(s,k){if(k<1)return later(s,Math.max(0,s.p.swing||0)+.02,()=>{s.p.swing=1;s.p.swK=k*s.d.size});s.p.swing=1;s.p.swK=s.d.size;s.p.inv=Math.max(s.p.inv,.25)},b(s,k){const R=175*s.d.size;circ(s,s.p.x,s.p.y,R,2.4*k,{ab:1,stun:1.8});E(s,'boom',{x:s.p.x,y:s.p.y,r:R,soft:1})}},
 squeeze:{n:'Squeezebox',rar:1,col:'#c25a8c',feel:'Breathe in to pull, out to push',range:112,cd:.56,A:['Deep breath',7,'Pull everyone in, then burst'],B:['Held breath',11,'A bubble that takes hits, then pops'],loud:'Breathing out hits twice',
  auto(s,t,k){const p=s.p;p.br=!p.br;if(p.br){circ(s,p.x,p.y,138,.62*k,{kb:-150});E(s,'suck',{x:p.x,y:p.y,r:138})}else{circ(s,p.x,p.y,100,1.6*k,{kb:120});E(s,'ring',{x:p.x,y:p.y,r:100});if(s.d.loud)later(s,.14,()=>circ(s,s.p.x,s.p.y,108,.8*k,{}))}},
  a(s,k){const R=240*s.d.size;for(let i=0;i<6;i++)later(s,i*.12,()=>{each(s,s.p.x,s.p.y,R,m=>shove(m,s.p.x,s.p.y,-230));if(i%2<1)E(s,'suck',{x:s.p.x,y:s.p.y,r:R})});later(s,.76,()=>{const q=140*s.d.size;circ(s,s.p.x,s.p.y,q,4.7*k,{ab:1,kb:260,stun:.4});E(s,'boom',{x:s.p.x,y:s.p.y,r:q})})},
  b(s,k){if(k===1){s.p.bub=s.d.hp*.3;s.p.bubT=4}later(s,k===1?4:3.7,()=>{if(k===1){s.p.bub=0;s.p.bubT=0}const R=125*s.d.size;circ(s,s.p.x,s.p.y,R,3.4*k,{ab:1,kb:200});E(s,'boom',{x:s.p.x,y:s.p.y,r:R})})}},
 pipes:{n:'Kettle Pipes',rar:1,col:'#7fb04a',feel:'Leave humming clouds behind',range:150,cd:.5,A:['Low drone',9,'A big cloud that follows you'],B:['Boil over',7,'Every cloud goes off'],loud:'Clouds slow and last longer',
  auto(s,t,k){const p=s.p,L=s.d.loud;p.alt=!p.alt;const x=p.alt?p.x:t.x,y=p.alt?p.y:t.y;zone(s,{me:1,x,y,r:50,t:L?3.2:2.3,b:.44*k,ev:.35,look:'drone',slow:L})},
  a(s,k){if(k===1){zone(s,{me:1,follow:1,x:s.p.x,y:s.p.y,r:128*s.d.size,t:6,b:.62,ev:.35,ab:1,look:'drone',slow:1})}else zone(s,{me:1,x:s.p.x,y:s.p.y,r:128*s.d.size,t:4,b:.62*k,ev:.35,ab:1,look:'drone',slow:1})},
  b(s,k){let n=0;for(const z of s.zones)if(z.me&&z.look==='drone'&&n<9){n++;const x=z.x,y=z.y,R=Math.max(76,z.r)*s.d.size;if(!z.follow&&k===1)z.t=Math.min(z.t,.05);later(s,n*.05,()=>{circ(s,x,y,R,1.25*k,{ab:1,kb:60});E(s,'boom',{x,y,r:R,soft:1})})}if(n<3){const R=95*s.d.size;circ(s,s.p.x,s.p.y,R,2.6*k,{ab:1});E(s,'boom',{x:s.p.x,y:s.p.y,r:R,soft:1})}}},
 fiddle:{n:'Quick Fiddle',rar:2,col:'#b5502e',feel:'Faster the longer you keep hitting',range:56,cd:.5,A:['Slice',5,'Zip between up to five targets'],B:['Frenzy',12,'Top speed, and hits heal you'],loud:'At top speed, cuts reach further',
  auto(s,t,k){const p=s.p,a=Math.atan2(t.y-p.y,t.x-p.x);p.tmp=Math.min(20,(p.tmp||0)+1);p.tmpT=2.6;const far=s.d.loud&&p.tmp>=20;arc(s,a,far?110:62,far?1.1:.7,.6*k,{kb:16});p.side=!p.side;E(s,'arc',{a:a+(p.side?.25:-.25),r:far?110:62,h:.6,c:1,thin:1});if(p.frz>0)heal(s,s.d.hp*.005)},
  a(s,k){const seen=[],p=s.p;for(let i=0;i<5;i++)later(s,i*.09,()=>{const m=near(s,p.x,p.y,190,seen)||near(s,p.x,p.y,120);if(!m)return;seen.push(m);const a=Math.atan2(m.y-p.y,m.x-p.x),d=hyp(m.x-p.x,m.y-p.y)+(k===1?24:0);E(s,'line',{x:p.x,y:p.y,a,len:d,w:16});if(k===1){p.x+=Math.cos(a)*d;p.y+=Math.sin(a)*d;confine(s,p,T.pr);p.inv=Math.max(p.inv,.3);p.safe=0}dmg(s,m,1.75*k*s.d.size,{ab:1,fx:p.x,fy:p.y})})},
  b(s,k){s.p.frz=4.5;s.p.tmp=20;s.p.tmpT=5;if(k<1)return;E(s,'ring',{x:s.p.x,y:s.p.y,r:70})}},
 gong:{n:'Great Gong',rar:2,col:'#d6a53a',feel:'Block hits and give them back',range:66,cd:1,A:['Hold the gong',4.5,'Block for a second. Blocked hits come back harder'],B:['Big wave',9,'A wall of sound rolls out'],loud:'Every block heals you',
  auto(s,t,k){const p=s.p,a=Math.atan2(t.y-p.y,t.x-p.x);arc(s,a,80,1.25,2.3*k,{kb:150});E(s,'arc',{a,r:80,h:1.25,c:2})},
  a(s,k){if(k<1)return later(s,.95,()=>{const R=125*s.d.size;circ(s,s.p.x,s.p.y,R,2.6*k,{ab:1,kb:80});E(s,'boom',{x:s.p.x,y:s.p.y,r:R,soft:1})});s.p.guard=1.05;s.p.gst=0;later(s,1.06,()=>{const g=s.p.gst||0,R=(125+Math.min(3,g)*25)*s.d.size;circ(s,s.p.x,s.p.y,R,2.6+Math.min(3,g)*2.6,{ab:1,kb:200,stun:g?.8:0});E(s,'boom',{x:s.p.x,y:s.p.y,r:R});s.p.gst=0})},
  b(s,k){const x=s.p.x,y=s.p.y;for(let i=0;i<5;i++)later(s,i*.09,()=>{const R=(80+i*44)*s.d.size;each(s,x,y,R,m=>{if(m.gw!==s.p.gwN){m.gw=s.p.gwN;dmg(s,m,3.9*k,{ab:1,kb:170,stun:.6,fx:x,fy:y})}});E(s,'ring',{x,y,r:R})});s.p.gwN=(s.p.gwN||0)+1}},
 box:{n:'Music Box',rar:2,col:'#a678d8',feel:'Wind-up dancers fight for you',range:170,cd:.85,A:['Wind up',4,'Set a dancer, up to three'],B:['Last waltz',9,'Dancers leap out and burst'],loud:'One dancer always follows you',
  tick(s){if(s.d.loud&&!s.pals.some(p=>p.keep))s.pals.push({x:s.p.x,y:s.p.y,t:1e9,cd:0,keep:1,k:'dancer'})},
  auto(s,t,k){const p=s.p,a=Math.atan2(t.y-p.y,t.x-p.x);fire(s,{vx:Math.cos(a)*340,vy:Math.sin(a)*340,b:.8*k,look:'note'})},
  a(s,k){if(k<1){const m=s.pals.filter(p=>p.k==='dancer');m.forEach(d=>circ(s,d.x,d.y,70,.8*k,{ab:1}));return}const ds=s.pals.filter(p=>p.k==='dancer'&&!p.keep);if(ds.length>=3)s.pals.splice(s.pals.indexOf(ds[0]),1);s.pals.push({x:s.p.x,y:s.p.y,t:13,cd:0,k:'dancer'});E(s,'ring',{x:s.p.x,y:s.p.y,r:40})},
  b(s,k){let ds=s.pals.filter(p=>p.k==='dancer');if(k===1&&ds.length<2){for(let i=ds.length;i<2;i++){const d={x:s.p.x+rr(-20,20),y:s.p.y+rr(-20,20),t:5,cd:0,k:'dancer'};s.pals.push(d);ds.push(d)}}if(k<1&&!ds.length){const R=92*s.d.size;circ(s,s.p.x,s.p.y,R,2.7*k,{ab:1});E(s,'boom',{x:s.p.x,y:s.p.y,r:R,soft:1})}ds.forEach((d,i)=>later(s,.1+i*.14,()=>{const m=near(s,d.x,d.y,280);if(m){d.x=m.x;d.y=m.y}const R=92*s.d.size;circ(s,d.x,d.y,R,2.7*k,{ab:1,kb:120});E(s,'boom',{x:d.x,y:d.y,r:R});if(!d.keep)d.t=0}))}},
 glass:{n:'Glass Organ',rar:3,col:'#7fe0e6',feel:'A beam that grows on one target',range:200,cd:.14,beam:1,A:['Refract',8,'The beam splits to everyone'],B:['Mirror',10,'Send shots back, take 60% less'],loud:'The beam jumps to a second target',
  auto(s,t,k){const p=s.p;if(p.bt!==t){p.bt=t;p.bram=0}p.bram=Math.min(1,(p.bram||0)+.055);const b=(.16+.34*p.bram)*k;p.beams=[t];dmg(s,t,b,{q:1});if(p.refr>0)each(s,p.x,p.y,240,m=>{if(m!==t){p.beams.push(m);dmg(s,m,.42*k,{ab:1,q:1})}});else if(s.d.loud){const u=near(s,t.x,t.y,120,[t]);if(u){p.beams.push(u);dmg(s,u,b*.7,{q:1})}}p.beamT=.2},
  a(s,k){/* an echo makes it last longer */s.p.refr=k<1?Math.max(0,s.p.refr||0)+3*k:3;s.p.bram=1},b(s,k){if(k<1)s.p.mir=Math.max(0,s.p.mir||0)+3.5*k;else{s.p.mir=3.5;E(s,'ring',{x:s.p.x,y:s.p.y,r:60})}}},
 wire:{n:'Hum Wire',rar:3,col:'#8a86ff',feel:'Sparks that jump between them',range:180,cd:.76,A:['Skip',3.6,'Vanish and reappear, shocking both ends'],B:['Static',11,'Sparks strike all around'],loud:'Sparks jump three more times',
  auto(s,t,k){chain(s,s.p.x,s.p.y,t,s.d.loud?7:4,1.18*k,0)},
  a(s,k){const p=s.p,mv=hyp(p.vx,p.vy)>40,a=mv?Math.atan2(p.vy,p.vx):faceA(s),R=96*s.d.size;circ(s,p.x,p.y,R,2.1*k,{ab:1,stun:.4});E(s,'zap',{x:p.x,y:p.y,r:R});if(k===1){p.x+=Math.cos(a)*175;p.y+=Math.sin(a)*175;confine(s,p,T.pr);p.inv=Math.max(p.inv,.35);p.safe=0;circ(s,p.x,p.y,R,2.1*k,{ab:1,stun:.4});E(s,'zap',{x:p.x,y:p.y,r:R})}},
  b(s,k){for(let i=0;i<16;i++)later(s,i*.25,()=>{const u=[];each(s,s.p.x,s.p.y,230*s.d.size,m=>u.push(m));if(u.length)chain(s,s.p.x,s.p.y,pick(u),2,.95*k,1)})}},
 rest:{n:'The Rest',rar:4,col:'#f4f0ff',feel:'Silence, held in your hand',range:190,cd:.92,A:['Fermata',11,'Everything stops but you'],B:['Tacet',13,'One huge moment of nothing'],loud:'Stopped time lasts longer',
  auto(s,t,k){const x=t.x,y=t.y;later(s,.12,()=>{circ(s,x,y,64,2.3*k,{});E(s,'void',{x,y,r:64})})},
  a(s,k){if(k<1)s.stop=Math.max(0,s.stop||0)+2.6*k;else{s.stop=s.d.loud?3.6:2.6;E(s,'stop',{})}},b(s,k){const R=265*s.d.size;each(s,s.p.x,s.p.y,R,m=>shove(m,s.p.x,s.p.y,-260));later(s,.4,()=>{circ(s,s.p.x,s.p.y,R,8*k,{ab:1,stun:.6});E(s,'void',{x:s.p.x,y:s.p.y,r:R,big:1})})}}
};
const IDS=Object.keys(INST);for(const k in INST)INST[k].id=k;
const BOSSPICK=[['harp','squeeze'],['bells','pipes'],['fiddle','gong'],['box','harp'],['glass','wire'],['wire','glass'],['rest']];
function chain(s,x,y,m,n,b,ab){const seen=[];for(let i=0;i<n&&m;i++){seen.push(m);E(s,'bolt',{x,y,x2:m.x,y2:m.y});x=m.x;y=m.y;dmg(s,m,b*Math.pow(.86,i),{ab});m=near(s,x,y,130,seen)}}
const beatK=s=>{const p=s.p;if(!perk(s,'pow',0))return 1;p.beat=(p.beat|0)+1;return p.beat%3===0?1.9:1};
const perk=(s,k,i)=>s.G.st[k]>=(i+1)*20;
const mlv=(G,id)=>{const m=G.own[id];if(m==null)return 0;let l=0;for(const t of T.mast)if(m>=t)l++;return l};

/* ---------- Goals: always a few close by ---------- */
const GOALS=[
 ['wake50','Wake 50 creatures',50,g=>g.c.wake],['wake300','Wake 300 creatures',300,g=>g.c.wake],['wake1000','Wake 1,000 creatures',1000,g=>g.c.wake],
 ['streak10','Reach a streak of 10',10,g=>g.c.streak],['streak25','Reach a streak of 25',25,g=>g.c.streak],['streak50','Reach a streak of 50',50,g=>g.c.streak],
 ['perf5','Pull off 5 perfect dodges',5,g=>g.c.perf],['perf40','Pull off 40 perfect dodges',40,g=>g.c.perf],
 ['own3','Own 3 instruments',3,g=>Object.keys(g.own).length],['own7','Own 7 instruments',7,g=>Object.keys(g.own).length],['own13','Own 13 instruments',13,g=>Object.keys(g.own).length],
 ['mast4','Turn an instrument loud (level 4)',4,g=>Math.max(...Object.keys(g.own).map(i=>mlv(g,i)))],['mast6','Fully master an instrument',6,g=>Math.max(...Object.keys(g.own).map(i=>mlv(g,i)))],
 ['jing1','Catch a Jingle',1,g=>g.c.jing],['jing8','Catch 8 Jingles',8,g=>g.c.jing],['rift5','Clear 5 quiet storms',5,g=>g.c.rift],
 ['loud15','Wake 15 big ones',15,g=>g.c.loud],['gold5','Wake 5 golden ones',5,g=>g.c.gold],
 ['note6','Find 6 lost notes',6,g=>notes(g)],['note21','Find all 21 lost notes',21,g=>notes(g)],
 ['stat60','Fill one stat to 60',60,g=>Math.max(...ST.map(k=>g.st[k]))],['hitless','Beat a boss without being hit',1,g=>g.c.clean],
 ['medal7','Win 7 encore medals',7,g=>g.md.reduce((a,b)=>a+b,0)],['medal21','Win all 21 encore medals',21,g=>g.md.reduce((a,b)=>a+b,0)],['wave15','Reach wave 15 on the Encore Stage',15,g=>g.c.wave]
];
const notes=g=>g.nt.reduce((a,b)=>a+(b&1)+(b>>1&1)+(b>>2&1),0);
const tiers=g=>{let n=0;for(const k in g.cr)for(const t of T.critTiers)if(g.cr[k]>=t)n++;return n};

/* ---------- State ---------- */
const freshG=()=>({v:1,lvl:1,xp:0,pts:0,st:{pow:0,voi:0,hea:0,fee:0,tem:0},coins:0,own:{sticks:0},eq:'sticks',area:0,open:1,aq:AREAS.map(()=>[0,0]),bk:AREAS.map(()=>0),bl:AREAS.map(()=>0),md:[0,0,0,0,0,0,0],nt:[0,0,0,0,0,0,0],cr:{},goal:{},
 c:{wake:0,streak:0,perf:0,jing:0,rift:0,loud:0,gold:0,clean:0,wave:0,ko:0,bounty:0},stock:[],stT:0,fT:T.firstFind,fN:0,dup:0,evT:T.eventEvery,time:0,tut:{},seen:{sticks:1},won:0,end:0,re:null,set:{mute:0,left:0},last:0});
/* Accept a saved game only after checking every field, so a damaged save can never break play. */
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function mend(o){const g=freshG();if(!o||typeof o!=='object'||o.v!==1)return null;
  const num=(v,d,a,b)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
  g.lvl=Math.floor(num(o.lvl,1,1,T.cap));g.xp=num(o.xp,0,0,1e12);g.coins=Math.floor(num(o.coins,0,0,1e9));g.open=Math.floor(num(o.open,1,1,8));g.area=Math.floor(num(o.area,0,0,Math.min(6,g.open-1)));
  let used=0;for(const k of ST){g.st[k]=Math.floor(num(o.st&&o.st[k],0,0,T.stat));used+=g.st[k]}const tot=(g.lvl-1)*T.perLvl;if(used>tot){for(const k of ST)g.st[k]=0;used=0}g.pts=tot-used;
  if(o.own&&typeof o.own==='object')for(const k of IDS)if(o.own[k]!=null)g.own[k]=num(o.own[k],0,0,1e6);g.eq=typeof o.eq==='string'&&has(g.own,o.eq)?o.eq:'sticks';
  const arr=(n,b)=>{if(Array.isArray(o[n]))g[n]=g[n].map((d,i)=>Math.floor(num(o[n][i],d,0,b)))};arr('bk',1e6);arr('bl',1e6);arr('md',3);arr('nt',7);
  if(Array.isArray(o.aq))g.aq=g.aq.map((d,i)=>Array.isArray(o.aq[i])?[Math.floor(num(o.aq[i][0],0,0,AREAS[i].Q.length+1)),num(o.aq[i][1],0,0,999),Math.floor(num(o.aq[i][2],0,0,1e6))]:d);
  for(const k in MOBS)if(o.cr&&o.cr[k])g.cr[k]=Math.floor(num(o.cr[k],0,0,1e7));for(const q of GOALS)if(o.goal&&o.goal[q[0]])g.goal[q[0]]=1;for(const k in g.c)g.c[k]=Math.floor(num(o.c&&o.c[k],0,0,1e8));
  if(Array.isArray(o.stock))g.stock=[...new Set(o.stock)].filter(i=>typeof i==='string'&&has(INST,i)&&i!=='rest'&&!has(g.own,i)).slice(0,3);g.stT=num(o.stT,0,0,T.restock);g.fT=num(o.fT,60,0,T.findEvery);g.fN=num(o.fN,0,0,1e6);g.dup=num(o.dup,0,0,99);g.evT=num(o.evT,60,0,T.eventEvery*2);g.time=num(o.time,0,0,1e9);g.last=num(o.last,0,0,1e14);g.won=o.won?1:0;g.end=o.end?1:0;if(o.re&&typeof o.re==='object'&&!g.bk[num(o.re.a,0,0,6)|0])g.re={a:num(o.re.a,0,0,6)|0,k:num(o.re.k,0,0,1e6)|0};
  if(o.tut&&typeof o.tut==='object')for(const k in o.tut)if(/^\w{1,12}$/.test(k))g.tut[k]=1;for(const k of IDS)if(o.seen&&o.seen[k])g.seen[k]=1;if(Array.isArray(o.offer)&&o.offer.length&&o.offer.every(i=>typeof i==='string'&&has(INST,i)))g.offer=o.offer.slice(0,2);if(o.set)g.set={mute:o.set.mute?1:0,left:o.set.left?1:0};return g}
function derive(s){const G=s.G,st=G.st,m=mlv(G,G.eq),I=INST[G.eq],bonus=1+notes(G)*T.notePct+tiers(G)*T.critPct+G.md.reduce((a,b)=>a+b,0)*.02,old=s.d;
  s.d={base:Math.pow(T.baseG,G.lvl-1)*bonus,inst:RMUL[I.rar]*(1+.06*(m-1)),pow:1+.03*st.pow,voi:(1+.03*st.voi)*(perk(s,'voi',2)?1.25:1),size:(1+.0025*st.voi)*(perk(s,'voi',2)?1.15:1),cdr:1-.0045*st.voi,hp:Math.round(T.hp*Math.pow(T.hpG,G.lvl-1)*(1+.025*st.hea)),spd:T.spd*(1+.005*st.fee),dcd:T.dodge.cd*(1-.007*st.fee),aspd:1+.0075*st.tem,crit:.04+.005*st.tem,critM:perk(s,'tem',2)?3:2,loud:m>=4,mast:m,ndg:perk(s,'fee',1)?2:1,perfW:perk(s,'fee',2)?.34:T.dodge.perf};
  if(old&&s.p)s.p.hp=Math.min(s.d.hp,Math.max(1,s.p.hp+Math.max(0,s.d.hp-old.hp)))}
function fresh(G){const s={G:G||freshG(),t:0,ev:[],q:[]};enter(s,s.G.area);return s}
function enter(s,a){const A=AREAS[a],M=MAPS[a],c=M.N[M.camp]||M.N[0];/* a named creature stays as worn down as you left it */s.nh=s.named&&s.named.hp>0?[s.area,s.named.hp/s.named.mhp]:s.nh;s.area=a;if(!A.stage)s.G.area=a;s.G.coins+=pending(s);s.A=A;s.M=M;s.mobs=[];s.shots=[];s.es=[];s.tele=[];s.zones=[];s.drops=[];s.pals=[];s.q=[];s.lock=false;s.boss=null;s.find=null;s.rift=null;s.stop=0;s.slow=0;s.dead=0;s.ring=0;s.streak=0;s.stT=0;s.hzT=5;s.named=null;s.big=null;s.fight=null;s.stage=null;s.busk=null;s.offer=s.G.offer||null;s.calm=0;s.inCamp=0;s.resp=0;s.rank=0;
  s.p={x:c.x,y:c.y-20,vx:0,vy:0,fx:0,fy:-1,hp:1,inv:1,cd:0,ca:0,cb:0,dg:0,dn:1,still:0,dash:null,hurt:9,safe:0};s.d=null;derive(s);s.p.hp=s.d.hp;s.p.dn=s.d.ndg;
  if(A.stage){s.stage={w:0,t:2};s.lock=true;s.p.y=80}
  else{M.gr.forEach((g,i)=>{for(let k=0;k<6;k++)spawn(s,A.G[i][k%3],g)});sleepBoss(s);if(s.G.c.wake===0&&a===0){s.p.y=-168;s.mobs=s.mobs.filter(m=>m.g!==M.gr[0]);[[-46,-318],[52,-345],[4,-415],[90,-440]].forEach(q=>{const m=mk('muff',q[0],q[1],1);m.g=M.gr[0];m.hp=m.mhp=34;s.mobs.push(m)})}
    s.busk={x:M.N[M.gr[0]].x+60,y:M.N[M.gr[0]].y,g:M.gr[0],t:14,cd:0,say:'',sayT:0,who:['Nettle','Bram','Ottoline','Fitch','Pepper','Juno','Wick'][a]}}
  E(s,'enter',{})}
/* Brass still flying towards you is yours, even if you leave first. */
const pending=s=>Math.round((s.drops||[]).reduce((a,o)=>a+(o.k==='coin'?o.v:0),0));
let uid=1;
function mk(t,x,y,lv){const D=MOBS[t],hp=D.hp*T.mobHp*Math.pow(T.ehG,lv-1);return{id:uid++,t,D,x,y,vx:0,vy:0,kx:0,ky:0,hp,mhp:hp,lv,r:D.r,cd:rr(.4,1.6),st:'idle',tm:0,fa:rr(0,TAU),flash:0,stun:0,slow:0,born:0,ph:rr(0,9),sh:0}}
function spawn(s,t,g,o={}){const n=s.M.N[g];let x,y,k=0;do{const a=rr(0,TAU),d=Math.sqrt(rnd())*(n.r-34);x=n.x+Math.cos(a)*d;y=n.y+Math.sin(a)*d}while(k++<8&&hyp(x-s.p.x,y-s.p.y)<130);
  const gi=s.M.gr.indexOf(g),B=s.A,lv=o.lv||Math.min(B.lv+Math.round((B.bossLv-B.lv)*(.12+.3*Math.max(0,gi)))+(rnd()*2|0),60),m=mk(t,x,y,lv);m.g=g;m.born=.55;
  if(!o.plain&&s.G.c.wake>12){if(rnd()<T.gold){m.gold=1;m.mhp=m.hp*=1.8}else if(rnd()<T.loud){m.loud=1;m.mhp=m.hp*=3;m.r*=1.38}}Object.assign(m,o.x);s.mobs.push(m);return m}
function sleepBoss(s){const n=s.M.N[s.M.arena],a=s.area,B=BOSS[a],m=mk('muff',n.x,n.y-40,s.A.bossLv);Object.assign(m,{D:{n:B.n,dm:B.dm,sp:B.sp,r:B.r,ai:'boss'},t:'boss',bi:a,r:B.r,asleep:1,ph:0});s.mobs.push(m);s.boss=m}

/* ---------- Damage ---------- */
function shove(m,x,y,f){if(m.t==='boss')return;const d=hyp(m.x-x,m.y-y)||1,k=f/(m.loud||m.named?2:1);m.kx+=(m.x-x)/d*k;m.ky+=(m.y-y)/d*k}
function dmg(s,m,b,o={}){if(m.hp<=0||m.asleep||m.hide)return;const d=s.d,p=s.p;let v=b*10*d.base*d.inst*(o.ab?d.voi:d.pow)*rr(.93,1.07);
  let cr=0;if(rnd()<d.crit||p.surge>0&&!o.q){v*=d.critM;cr=1;if(p.surge>0&&!o.q)p.surge=0}
  if(perk(s,'pow',2)&&m.hp<m.mhp*.3)v*=1.35;if(m.tired>0)v*=1.3;if(m.t==='boss'&&s.fight&&!s.rank&&!s.stage)v*=1+T.grit*Math.min(T.gritMax,s.G.bl[m.bi]);
  let blk=0;if(m.D.ai==='shell'&&!o.ab&&m.stun<=0&&o.fx!=null&&Math.abs(angd(Math.atan2(o.fy-m.y,o.fx-m.x),m.fa))<1){v*=.3;blk=1}
  if(m.sh>0){m.sh-=v;if(m.sh>0){m.flash=.1;E(s,'wool',{x:m.x,y:m.y});return}v=-m.sh;m.sh=0}
  if(m.D.ai==='flee')v=m.mhp*.13;
  m.hp-=v;m.flash=.12;m.sq=1;if(o.kb)shove(m,o.fx,o.fy,o.kb*(blk?.3:1));if(o.stun&&m.t!=='boss')m.stun=Math.max(m.stun,o.stun);if(o.slow)m.slow=Math.max(m.slow,o.slow);
  if(m.st==='idle')m.st='chase';for(const u of s.mobs)if(u.st==='idle'&&u.g===m.g&&hyp(u.x-m.x,u.y-m.y)<110)u.st='chase';
  p.combat=3;E(s,'hit',{x:m.x,y:m.y-m.r,v,cr,blk,ab:o.ab,q:o.q,m,big:m.t==='boss'});
  if(m.D.ai==='flee')drop(s,m.x,m.y,'coin',T.coin(m.lv)*2.2);
  if(!o.q&&!o.dbl&&!o.ab&&perk(s,'tem',1)&&rnd()<.18)later(s,.08,()=>dmg(s,m,b*.9,Object.assign({},o,{dbl:1})));
  if(m.hp<=0)wake(s,m)}
function drop(s,x,y,k,v){if(s.drops.length>70){if(k==='coin')s.G.coins+=Math.round(v);return}const a=rr(0,TAU),q=rr(40,130);s.drops.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,k,v,t:0})}
function gain(s,v){const G=s.G;if(G.lvl>=T.cap)return;G.xp+=v;while(G.lvl<T.cap&&G.xp>=T.need(G.lvl)){G.xp-=T.need(G.lvl);G.lvl++;G.pts+=T.perLvl;derive(s);s.p.hp=s.d.hp;for(const m of s.mobs)if(hyp(m.x-s.p.x,m.y-s.p.y)<130&&!m.asleep)shove(m,s.p.x,s.p.y,220);E(s,'level',{l:G.lvl})}if(G.lvl>=T.cap)G.xp=0}
function heal(s,v){const p=s.p;if(p.hp>=s.d.hp)return;p.hp=Math.min(s.d.hp,p.hp+v)}
function wake(s,m){const G=s.G,p=s.p;m.hp=0;for(const t of s.tele)if(t.m===m&&t.t<t.T)t.dead=1;
  if(m.t==='boss')return bossDown(s,m);
  if(!m.mini){s.streak++;s.stT=T.streak;G.c.streak=Math.max(G.c.streak,s.streak);G.c.wake++;if(m.t!=='jing')G.cr[m.t]=(G.cr[m.t]||0)+1;if(T.critTiers.includes(G.cr[m.t])){derive(s);E(s,'tier',{t:m.t,n:G.cr[m.t]})}
    const mul=m.named?14:m.loud?4:m.gold?2:1,gap=clamp(1-.09*Math.max(0,G.lvl-m.lv-1),.12,1);gain(s,T.xp(m.lv)*mul*gap*(1+Math.min(.5,s.streak*.02)));
    const cv=T.coin(m.lv)*(m.gold?12:m.named?14:m.loud?4:1),n=m.gold||m.named?9:m.loud?4:rnd()<.6?1:0;for(let i=0;i<n;i++)drop(s,m.x,m.y,'coin',cv/(m.gold||m.named?9:m.loud?4:.6));
    if(rnd()<.07||m.named)drop(s,m.x,m.y,'heart',.16);if(m.loud)G.c.loud++;if(m.gold)G.c.gold++;
    G.own[G.eq]+=m.named?8:m.loud?3:1;if(mlv(G,G.eq)>s.d.mast){derive(s);E(s,'mast',{i:G.eq,l:s.d.mast})}
    if(m.t==='jing'){G.c.jing++;for(let i=0;i<14;i++)drop(s,m.x,m.y,'coin',T.coin(m.lv)*2.5);E(s,'jcatch',{x:m.x,y:m.y})}
    const q=quest(s);if(q&&!s.fight){if(q.k==='kill'&&(q.t===m.t||q.t==='*'))prog(s,1);if(q.k==='fetch'&&rnd()<.8)drop(s,m.x,m.y,'item',1);if(q.k==='named'&&m.named){s.nh=null;prog(s,1)}if(q.k==='big'&&m===s.big)prog(s,1)}}
  E(s,'wake',{x:m.x,y:m.y,m,n:s.streak});
  if(perk(s,'hea',0))heal(s,s.d.hp*.025);if(perk(s,'voi',1)){p.ca-=.4;p.cb-=.4}
  if(perk(s,'pow',1)&&!m.chain)later(s,.07,()=>{const x=m.x,y=m.y;each(s,x,y,70,u=>{u.chain=1;dmg(s,u,1.1,{fx:x,fy:y,kb:60});u.chain=0});E(s,'ring',{x,y,r:70})});
  if(m.D.ai==='split'&&!m.mini)for(let i=0;i<2;i++){const c=mk(m.t,m.x+(i?16:-16),m.y,m.lv);c.mini=1;c.r=11;c.hp=c.mhp=c.mhp*.32;c.g=m.g;c.st='chase';c.sm=m.sm;c.kx=i?160:-160;s.mobs.push(c)}
  if(s.rift&&m.rf)s.rift.left--}
function hurt(s,pc,o={}){const p=s.p;if(s.calm||s.dead||s.stop>0)return false;
  if(p.guard>0){p.gst=(p.gst||0)+1;if(s.d.loud)heal(s,s.d.hp*.05);E(s,'block',{x:p.x,y:p.y});p.inv=Math.max(p.inv,.25);return false}
  if(p.inv>0){if(p.safe>0&&!o.haz){p.safe=0;s.G.c.perf++;s.slow=.75;p.surge=2.5;p.dg=Math.min(p.dg,.25);if(perk(s,'fee',2)){p.ca=0;p.cb=0}else{p.ca-=1;p.cb-=1}E(s,'perfect',{x:p.x,y:p.y})}return false}
  /* Health and damage grow at the same rate, so a hit is always the same share of an unspent health bar. */
  let v=pc*Math.pow(T.edG,(o.lv||s.A.lv)-1)*(perk(s,'hea',1)?.82:1)*(p.mir>0?.4:1);
  /* Every lost try at a boss makes the next a little kinder, so nobody is ever stuck. */
  if(s.fight&&!s.rank&&!s.stage&&s.boss)v*=1-T.guard*Math.min(T.gritMax,s.G.bl[s.boss.bi]);
  if(p.bub>0){p.bub-=v;p.inv=.3;E(s,'block',{x:p.x,y:p.y});if(p.bub>0)return false;v=-p.bub;p.bub=0}
  p.hp-=v;p.inv=.55;p.safe=0;p.combat=4;if(s.fight)s.fight.hits++;E(s,'hurt',{x:p.x,y:p.y,v});if(p.hp<=0)down(s);return true}
function dot(s,pc,lv){const p=s.p;if(s.calm||s.dead||p.inv>.5||p.fly>0||p.guard>0)return;p.hp-=pc*Math.pow(T.edG,lv-1)*(perk(s,'hea',1)?.82:1);p.combat=3;E(s,'dot',{});if(p.hp<=0)down(s)}
function down(s){const p=s.p;if(perk(s,'hea',2)&&s.t>(p.save||0)){p.save=s.t+75;p.hp=s.d.hp*.35;p.inv=1.6;E(s,'notyet',{});return}
  p.hp=0;s.dead=2.2;s.G.c.ko++;s.streak=0;p.dash=null;s.q=[];if(s.fight&&s.boss){if(!s.rank&&!s.stage)s.G.bl[s.boss.bi]++;s.lost={n:s.boss.D.n,pc:s.boss.hp/s.boss.mhp};
    /* Even a lost try pays: brass and mastery for how far you got. */if(!s.stage){const k=1-s.lost.pc,c=Math.round(T.coin(s.A.bossLv)*(6+30*k));s.lost.c=c;s.G.coins+=c;s.G.own[s.G.eq]+=3+Math.round(9*k);const a=s.boss.bi;if(!s.rank&&!s.G.bk[a]&&(!s.G.re||s.G.re.a!==a)){s.G.re={a,k:s.G.bl[a]-1};s.G.aq[a][1]=0}}}else s.lost=null;E(s,'down',{})}
function revive(s){const a=s.area,st=s.stage;if(st){s.G.c.wave=Math.max(s.G.c.wave,st.w);E(s,'stageEnd',{w:st.w});enter(s,s.G.area);return}enter(s,a);E(s,'back',{})}

/* ---------- Telegraphs: everything that hurts is drawn first ---------- */
function tele(s,o){const t=Object.assign({t:0,T:.8,x:0,y:0,a:0,r:50,dm:10,lv:s.A.lv},o);if(t.m)t.lv=t.m.lv;s.tele.push(t);return t}
function inTele(t,x,y,pr){const d=hyp(x-t.x,y-t.y);switch(t.k){
  case'c':return d<t.r+pr*.4;case'd':return d<t.r+pr*.4&&d>t.r0-pr*.4;case'n':return d<t.r+pr*.4&&(d<20||Math.abs(angd(Math.atan2(y-t.y,x-t.x),t.a))<t.half);
  case'l':return segd(x,y,t,{x:t.x+Math.cos(t.a)*t.len,y:t.y+Math.sin(t.a)*t.len}).d<t.w/2+pr*.4;
  case's':return d<t.r&&!t.safe.some(q=>hyp(x-q.x,y-q.y)<q.r-2);
  case'w':return Math.abs(d-t.rad)<t.w/2+pr*.4;
  case'b':for(let i=0;i<t.n;i++){const a=t.a+i*TAU/t.n,e={x:t.x+Math.cos(a)*t.len,y:t.y+Math.sin(a)*t.len};if(segd(x,y,t,e).d<t.w/2+pr*.4)return true}return false}return false}
function teleStep(s,dt){const p=s.p;for(const t of s.tele){if(t.dead)continue;t.t+=dt;if(t.track&&t.t<t.T*.6&&t.m)t.a=Math.atan2(p.y-t.m.y,p.x-t.m.x);if(t.m&&t.stick){t.x=t.m.x;t.y=t.m.y}
    if(t.t<t.T)continue;
    if(t.k==='w'){t.rad=(t.rad||0)+t.v*dt;if(!t.done&&inTele(t,p.x,p.y,T.pr)&&hurt(s,t.dm,t))t.done=1;if(t.rad>t.r)t.dead=1;continue}
    if(t.k==='b'){t.a+=t.v*dt;if(inTele(t,p.x,p.y,T.pr))hurt(s,t.dm,t);if(t.t>t.T+t.dur)t.dead=1;continue}
    t.dead=1;if(t.dm&&inTele(t,p.x,p.y,T.pr))hurt(s,t.dm,t);else if(t.dm&&inTele(t,p.x,p.y,T.pr+26))E(s,'close',{});E(s,'tfire',{t});if(t.fn)t.fn(t)}
  s.tele=s.tele.filter(t=>!t.dead)}
const eshot=(s,x,y,a,v,dm,lv,o)=>{if(s.es.length<90)s.es.push(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:8,dm,lv,t:4.2},o))};

/* ---------- Creature minds ---------- */
function mobStep(s,m,dt){const p=s.p,D=m.D;m.flash-=dt;m.sq=(m.sq||0)*Math.exp(-9*dt);if(m.born>0){m.born-=dt;return}if(m.hp<=0||m.asleep)return;
  if(m.stun>0){m.stun-=dt;m.st=m.st==='wind'||m.st==='dash'?'chase':m.st;if(m.hide)m.hide=0;for(const t of s.tele)if(t.m===m&&t.t<t.T)t.dead=1}
  m.x+=m.kx*dt;m.y+=m.ky*dt;const f=Math.exp(-7*dt);m.kx*=f;m.ky*=f;if(m.slow>0)m.slow-=dt;
  const home=s.M.N[m.g]||s.M.N[0],dx=p.x-m.x,dy=p.y-m.y,d=hyp(dx,dy)||1,a=Math.atan2(dy,dx),sp=D.sp*(m.slow>0?.5:1)*(m.loud?.9:1);let mx=0,my=0;m.cd-=dt;m.tm-=dt;
  const go=(ang,k=1)=>{mx+=Math.cos(ang)*sp*k;my+=Math.sin(ang)*sp*k},free=s.tok<(s.area>3?4:3),dm=D.dm*(m.loud||m.named?1.25:1);
  if(m.stun>0){confine(s,m,m.r);return}
  if(m.st==='idle'){if((m.wt=(m.wt||0)-dt)<0){m.wt=rr(1,3);m.wa=rnd()<.4?null:rr(0,TAU)}if(m.wa!=null)go(m.wa,.3);if(hyp(m.x-home.x,m.y-home.y)>home.r-40)m.wa=Math.atan2(home.y-m.y,home.x-m.x);if(d<155&&!s.dead&&!s.calm&&!s.inCamp)m.st='chase'}
  else if(!s.stage&&!s.fight&&(!m.rf||s.inCamp)&&D.ai!=='flee'&&(s.inCamp||s.calm||hyp(p.x-home.x,p.y-home.y)>home.r+110||s.dead)){go(Math.atan2(home.y-m.y,home.x-m.x),1.2);m.hide=0;/* a corner can hold it up, so after a while it just turns up at home */if((m.ret=(m.ret||0)+dt)>5){m.ret=0;m.x=home.x+rr(-40,40);m.y=home.y+rr(-40,40);m.born=.5}if(hyp(m.x-home.x,m.y-home.y)<home.r*.6){m.ret=0;m.st='idle';if(!m.named)m.hp=Math.min(m.mhp,m.hp+m.mhp*.5)}}
  else if(m.st==='wind'){if(m.tm<=0){m.st='rec';m.tm=.55}}
  else if(m.st==='dash'){m.x+=m.dvx*dt;m.y+=m.dvy*dt;if(d<m.r+T.pr+2&&!m.dh&&hurt(s,dm,{lv:m.lv}))m.dh=1;if(m.tm<=0){if(m.again){m.again=0;windCharge(s,m,a,.42)}else{m.st='rec';m.tm=.9;m.cd=rr(1.4,2.4)}}confine(s,m,m.r);return}
  else if(m.st==='rec'){if(m.tm<=0)m.st='chase'}
  else switch(D.ai){
    case'chase':case'split':case'shell':case'trail':{const reach=m.r+30;if(D.ai==='shell'){m.fa+=clamp(angd(a,m.fa),-1.5*dt,1.5*dt)}
      if(d>reach)go(a+Math.sin(s.t*2+m.ph)*.25);if(D.ai==='trail'&&(m.ft=(m.ft||0)-dt)<0){m.ft=.45;zone(s,{x:m.x,y:m.y,r:22,t:2.4,dm:4,lv:m.lv,look:'fire',ev:.4})}
      if(d<reach+14&&m.cd<=0&&free){m.st='wind';m.tm=.62;m.cd=rr(1.1,2);tele(s,{k:'c',x:m.x+Math.cos(a)*(m.r+14),y:m.y+Math.sin(a)*(m.r+14),r:m.mini?24:26+m.r*.5,T:.6,dm:dm*(m.mini?.6:1),m})}break}
    case'lob':case'spit':case'snipe':{const lo=D.ai==='snipe'?170:120,hi=D.ai==='snipe'?260:195;if(d<lo)go(a+PI,.9);else if(d>hi)go(a);else go(a+PI/2*(m.id%2?1:-1),.5);
      if(m.cd<=0&&d<hi+60&&free){if(D.ai==='lob'){m.st='wind';m.tm=.5;m.cd=rr(2.2,3.4);const x=p.x+p.vx*.25,y=p.y+p.vy*.25;tele(s,{k:'c',x,y,r:46,T:1,dm,lob:[m.x,m.y],m,fn:()=>D.pz&&zone(s,{x,y,r:40,t:3,dm:4,lv:m.lv,look:'goo',ev:.4})})}
        else if(D.ai==='spit'){m.st='wind';m.tm=.55;m.cd=rr(2,3.2);m.glow=.55;later(s,.5,()=>{if(m.hp<=0||m.stun>0||!s.mobs.includes(m))return;const q=Math.atan2(p.y-m.y,p.x-m.x);if(D.ring)for(let i=0;i<D.ring;i++)eshot(s,m.x,m.y,q+(i+.5)*TAU/D.ring,125,dm,m.lv);else for(let i=0;i<D.sh;i++)eshot(s,m.x,m.y,q+(i-(D.sh-1)/2)*.28,D.fast?190:140,dm,m.lv);E(s,'spit',{x:m.x,y:m.y})})}
        else{m.st='wind';m.tm=1.05;m.cd=rr(2.6,3.8);tele(s,{k:'l',x:m.x,y:m.y,a,len:430,w:24,T:1.05,dm,m,track:1,stick:1,snipe:1})}}break}
    case'charge':{if(d>150)go(a);else if(d<80)go(a+PI,.6);else go(a+PI/2,.5);if(m.cd<=0&&d<200&&free)windCharge(s,m,a,.72);break}
    case'burst':{go(a+Math.sin(s.t*4+m.ph)*.3);if(d<58&&m.cd<=.5){m.st='wind';m.tm=9;tele(s,{k:'c',x:m.x,y:m.y,r:82,T:.85,dm,m,stick:1,fn:()=>{m.hp=0;wake(s,m)}})}break}
    case'burrow':{if(m.hide){m.hide+=dt;go(a,1.9);if(d<24||m.hide>3){m.st='wind';m.tm=.7;const x=p.x+p.vx*.12,y=p.y+p.vy*.12;m.x=x;m.y=y;tele(s,{k:'c',x,y,r:50,T:.66,dm,m,fn:()=>{m.hide=0;m.up=2.6}})}}
      else{m.up=(m.up==null?rr(.5,2):m.up)-dt;if(d>m.r+26)go(a,.6);if(m.up<=0&&d<260){m.hide=.01;E(s,'dig',{x:m.x,y:m.y})}}break}
    case'supp':{if(d<170)go(a+PI);else if(d>250)go(a);if(m.cd<=0){m.cd=4.2;let n=0;for(const u of s.mobs)if(u!==m&&u.hp>0&&!u.asleep&&u.st!=='idle'&&hyp(u.x-m.x,u.y-m.y)<170&&n<3){u.sh=u.mhp*.4;n++}E(s,'shield',{x:m.x,y:m.y,r:170});if(!n)eshot(s,m.x,m.y,a,150,dm,m.lv)}break}
    case'heavy':{if(d>m.r+36)go(a);if(m.cd<=0&&d<112&&free){m.st='wind';m.tm=1.02;m.cd=rr(2,3);tele(s,{k:'c',x:m.x,y:m.y,r:104,T:1,dm,m,slam:1})}break}
    case'blink':{if(d>90)go(a);else go(a+PI/2,.6);if(m.cd<=0&&d<230&&free){const q=Math.atan2(p.vy,p.vx)+PI+rr(-.5,.5);E(s,'poof',{x:m.x,y:m.y});m.x=p.x+Math.cos(q)*58;m.y=p.y+Math.sin(q)*58;confine(s,m,m.r);E(s,'poof',{x:m.x,y:m.y});m.st='wind';m.tm=.68;m.cd=rr(2.6,3.8);tele(s,{k:'n',x:m.x,y:m.y,a:Math.atan2(p.y-m.y,p.x-m.x),r:104,half:.72,T:.64,dm,m})}break}
    case'flee':{m.life-=dt;const q=nodeOf(s.M,m.x,m.y),n=s.M.N[q],out=hyp(m.x-n.x,m.y-n.y)>n.r-44;m.fl=out?Math.atan2(n.y-m.y,n.x-m.x)+(m.id%2?.7:-.7):d<120?a+PI+Math.sin(s.t*3)*.8:m.fl||0;go(m.fl,d<150?1.05:.55);if(m.life<=0){m.gone=1;E(s,'jgone',{x:m.x,y:m.y})}break}
  }
  if(D.ai!=='shell'&&(mx||my||m.st==='wind'))m.fa=m.st==='wind'?a:Math.atan2(my,mx);
  if(m.st!=='wind'&&m.st!=='rec'){m.x+=mx*dt;m.y+=my*dt}m.mv=hyp(mx,my)>10&&m.st!=='wind';
  for(const u of s.mobs)if(u!==m&&u.hp>0&&!u.hide&&!m.hide){const ex=m.x-u.x,ey=m.y-u.y,q=hyp(ex,ey),n=m.r+u.r+3;if(q<n&&q>.01){const k=(n-q)*.18;m.x+=ex/q*k;m.y+=ey/q*k}}
  confine(s,m,m.r)}
function windCharge(s,m,a,Ti){m.st='wind';m.tm=Ti+.01;const len=230;m.again=m.D.dbl&&!m.did?1:0;m.did=m.again;tele(s,{k:'l',x:m.x,y:m.y,a,len,w:m.r*2+6,T:Ti,dm:0,m,fn:()=>{m.st='dash';m.tm=len/520;m.dvx=Math.cos(a)*520;m.dvy=Math.sin(a)*520;m.dh=0;m.fa=a}})}

/* ---------- Bosses: read the ground, move, then hit back while they rest ---------- */
const BP={
 charge(s,m,q){const n=q.ph?3:2;let t=0;for(let i=0;i<n;i++){later(s,t,()=>{if(m.hp<=0)return;const a=Math.atan2(s.p.y-m.y,s.p.x-m.x),c=s.M.N[s.M.arena];const len=Math.min(420,hyp(s.p.x-m.x,s.p.y-m.y)+130);m.fa=a;tele(s,{k:'l',x:m.x,y:m.y,a,len,w:m.r*1.9,T:.85*q.T,dm:0,m,fn:()=>{m.dsh={vx:Math.cos(a)*620,vy:Math.sin(a)*620,t:len/620,h:0};if(q.fire)for(let k=1;k<6;k++)zone(s,{x:m.x+Math.cos(a)*len*k/6,y:m.y+Math.sin(a)*len*k/6,r:30,t:4,dm:5,lv:m.lv,look:'fire',ev:.4})}})});t+=.85*q.T+.72}return t},
 fire(s,m,q){return BP.charge(s,m,Object.assign({},q,{fire:1}))},
 pounce(s,m,q){const n=q.ph?3:2;let t=0;for(let i=0;i<n;i++){later(s,t,()=>{if(m.hp<=0)return;const x=s.p.x+s.p.vx*.15,y=s.p.y+s.p.vy*.15;m.hop={x0:m.x,y0:m.y,x,y,t:0,T:.92*q.T};tele(s,{k:'c',x,y,r:88,T:.92*q.T,dm:q.dm,m,slam:1})});t+=.92*q.T+.34}return t},
 ringsh(s,m,q){const n=9+q.ph*3;for(let v=0;v<2+q.ph;v++)later(s,.55+v*.65,()=>{if(m.hp<=0)return;for(let i=0;i<n;i++)eshot(s,m.x,m.y,(i+v*.5)*TAU/n,118,q.dm*.7,m.lv,{r:9});E(s,'spit',{x:m.x,y:m.y})});m.glow=.6;return 1.9+q.ph*.6},
 spiral(s,m,q){m.glow=.7;const a0=rr(0,TAU),n=26+q.ph*6;for(let i=0;i<n;i++)later(s,.7+i*.1,()=>{if(m.hp<=0)return;for(let k=0;k<2+(q.ph>1);k++)eshot(s,m.x,m.y,a0+i*.33+k*TAU/(2+(q.ph>1)),105,q.dm*.65,m.lv,{r:9})});return .9+n*.1},
 cones(s,m,q){const a=Math.atan2(s.p.y-m.y,s.p.x-m.x);[-.75,.75,0].slice(0,q.ph?3:2).forEach((o,i)=>later(s,i*.62*q.T,()=>m.hp>0&&tele(s,{k:'n',x:m.x,y:m.y,a:i>1?Math.atan2(s.p.y-m.y,s.p.x-m.x):a+o,r:255,half:.8,T:.95*q.T,dm:q.dm,m})));return 1+(q.ph?3:2)*.62*q.T},
 rain(s,m,q){const n=9+q.ph*4,c=s.M.N[s.M.arena];for(let i=0;i<n;i++)later(s,i*.17,()=>{if(m.hp<=0)return;const on=i%3===0,a=rr(0,TAU),d=Math.sqrt(rnd())*c.r*.92;tele(s,{k:'c',x:on?s.p.x:c.x+Math.cos(a)*d,y:on?s.p.y:c.y+Math.sin(a)*d,r:50,T:1.05*q.T,dm:q.dm*.85,m,lob:[m.x,m.y-30]})});return n*.17+.9},
 donut(s,m,q){let t=0;for(let i=0;i<2+q.ph;i++){later(s,t,()=>m.hp>0&&tele(s,i%2?{k:'d',x:m.x,y:m.y,r0:112,r:330,T:1.05*q.T,dm:q.dm,m}:{k:'c',x:m.x,y:m.y,r:138,T:1.05*q.T,dm:q.dm,m,slam:1}));t+=1.12*q.T}return t+.2},
 wave(s,m,q){for(let i=0;i<2+q.ph;i++)later(s,i*.95,()=>m.hp>0&&tele(s,{k:'w',x:m.x,y:m.y,r:520,rad:0,w:20,v:200,T:.7*q.T,dm:q.dm*.85,m}));return 1.2+(2+q.ph)*.95},
 cross(s,m,q){for(let i=0;i<2+(q.ph>0);i++)later(s,i*.85*q.T,()=>{if(m.hp<=0)return;const o=i%2?PI/4:0;for(const a of[o,o+PI/2])tele(s,{k:'l',x:s.p.x-Math.cos(a)*340,y:s.p.y-Math.sin(a)*340,a,len:680,w:46,T:.95*q.T,dm:q.dm*.9,m})});return .9+(2+(q.ph>0))*.85*q.T},
 beams(s,m,q){const c=s.M.N[s.M.arena];m.hop={x0:m.x,y0:m.y,x:c.x,y:c.y,t:0,T:.5};later(s,.5,()=>{if(m.hp<=0)return;const n=q.ph>1?3:2,dir=rnd()<.5?-1:1;tele(s,{k:'b',x:c.x,y:c.y,a:Math.atan2(s.p.y-c.y,s.p.x-c.x)+PI/n,n,len:300,w:26,T:1.1*q.T,dur:4,v:dir*(.62+.1*q.ph),dm:q.dm*.8,m})});return 5.7},
 blinks(s,m,q){let t=0;for(let i=0;i<2+q.ph;i++){later(s,t,()=>{if(m.hp<=0)return;const a=rr(0,TAU);E(s,'poof',{x:m.x,y:m.y});m.x=s.p.x+Math.cos(a)*92;m.y=s.p.y+Math.sin(a)*92;confine(s,m,m.r);E(s,'poof',{x:m.x,y:m.y});tele(s,{k:'n',x:m.x,y:m.y,a:Math.atan2(s.p.y-m.y,s.p.x-m.x),r:178,half:.9,T:.82*q.T,dm:q.dm,m})});t+=.82*q.T+.28}return t},
 summon(s,m,q){const n=s.mobs.filter(u=>u.sm&&u.hp>0).length;for(let i=0;i<Math.min(3+q.ph,6-n);i++){const u=spawn(s,AREAS[m.bi].G[0][i%3],s.M.arena,{lv:m.lv-3,plain:1});u.sm=1;u.st='chase';u.hp=u.mhp*=.6}return .9},
 clock(s,m,q){const c=s.M.N[s.M.arena],n=12,a0=Math.atan2(s.p.y-c.y,s.p.x-c.x)-.9;m.hop={x0:m.x,y0:m.y,x:c.x,y:c.y,t:0,T:.4};for(let i=0;i<n;i++)later(s,.3+i*.16,()=>{if(m.hp<=0)return;const a=a0+i*TAU/n;tele(s,{k:'c',x:c.x+Math.cos(a)*158,y:c.y+Math.sin(a)*158,r:62,T:1.05*q.T,dm:q.dm*.9,m});if(q.ph&&i%4===0)tele(s,{k:'c',x:c.x,y:c.y,r:86,T:1.05*q.T,dm:q.dm,m})});return 3.2},
 grid(s,m,q){const c=s.M.N[s.M.arena],v=rnd()<.5;for(let g=0;g<2+(q.ph>0);g++)later(s,g*1.15*q.T,()=>{if(m.hp<=0)return;for(let i=-2;i<=2;i++){if((i+2)%2!==g%2)continue;const o=i*98;tele(s,v?{k:'l',x:c.x+o,y:c.y-280,a:PI/2,len:560,w:92,T:1.1*q.T,dm:q.dm,m}:{k:'l',x:c.x-280,y:c.y+o,a:0,len:560,w:92,T:1.1*q.T,dm:q.dm,m})}});return .5+(2+(q.ph>0))*1.15*q.T},
 safe(s,m,q){const c=s.M.N[s.M.arena];let t=0;for(let i=0;i<1+(q.ph>1);i++){later(s,t,()=>{if(m.hp<=0)return;const a=rr(0,TAU),mkS=w=>({x:c.x+Math.cos(w)*135,y:c.y+Math.sin(w)*135,r:56});tele(s,{k:'s',x:c.x,y:c.y,r:300,safe:[mkS(a),mkS(a+PI)],T:2,dm:q.dm*1.15,m})});t+=2.25}return t}
};
function startFight(s,rank){const m=s.boss,a=m.bi,B=BOSS[a],r=rank||0;m.asleep=0;m.lv=r?60:s.A.bossLv;s.rank=r;m.mhp=m.hp=B.hp*Math.pow(T.ehG,m.lv-1)*(r?1.4*Math.pow(1.4,r-1):1)*T.bossHp;m.cd=1.6;m.ph=0;m.last='';m.g=s.M.arena;s.fight={t:0,hits:0,rank:r};s.lock=true;s.rift=null;s.mobs=[m];s.shots=[];s.es=[];s.tele=[];s.find=s.stage?null:s.find;if(s.busk)s.busk.help=!r&&s.G.bl[a]>=3;E(s,'fight',{n:B.n,rank:r})}
T.bossHp=6.6;
function bossStep(s,m,dt){const B=BOSS[m.bi],p=s.p;m.flash-=dt;m.sq=(m.sq||0)*Math.exp(-9*dt);if(m.asleep||m.hp<=0)return;
  const ph=Math.min(B.P.length-1,Math.floor((1-m.hp/m.mhp)*(B.P.length===3?3:2)*.999+(B.P.length===2?0:0)));
  if(ph>m.ph){m.ph=ph;m.cd=Math.max(m.cd,1.5);E(s,'phase',{ph,x:m.x,y:m.y});drop(s,m.x,m.y,'heart',.18)}
  if(m.tired>0)m.tired-=dt;if(m.glow>0)m.glow-=dt;
  if(m.dsh){const h=m.dsh;m.x+=h.vx*dt;m.y+=h.vy*dt;h.t-=dt;if(!h.h&&hyp(p.x-m.x,p.y-m.y)<m.r+T.pr&&hurt(s,B.dm,{lv:m.lv}))h.h=1;if(confine(s,m,m.r)||h.t<=0){m.dsh=null;E(s,'thud',{x:m.x,y:m.y})}return}
  if(m.hop){const h=m.hop;h.t+=dt;const k=clamp(h.t/h.T,0,1);m.x=h.x0+(h.x-h.x0)*k;m.y=h.y0+(h.y-h.y0)*k;m.air=Math.sin(k*PI);if(k>=1){m.hop=null;m.air=0;confine(s,m,m.r)}return}
  m.cd-=dt;const d=hyp(p.x-m.x,p.y-m.y),a=Math.atan2(p.y-m.y,p.x-m.x);
  if(m.cd<=0&&!s.dead){const L=B.P[m.ph].filter(k=>k!==m.last);const k=pick(L);m.last=k;const q={ph:m.ph,T:B.T*(1-.06*s.rank),dm:B.dm*(1+.24*s.rank)};const busy=BP[k](s,m,q),rest=1.75-.12*m.ph-.1*s.rank;m.busy=busy;m.cd=busy+rest;later(s,busy,()=>{if(m.hp>0){m.tired=rest-.15}});E(s,'pat',{p:k})}
  if(m.busy>0){m.busy-=dt}else if(!(m.tired>0)&&d>m.r+50){m.x+=Math.cos(a)*B.sp*dt;m.y+=Math.sin(a)*B.sp*dt;m.fa=a}confine(s,m,m.r)}
function bossDown(s,m){const G=s.G,a=m.bi,first=!s.rank&&!G.bk[a],F=s.fight||{hits:1,t:0};s.tele=[];s.es=[];for(const u of s.mobs)if(u!==m)u.hp=0;s.q=[];if(!F.hits&&!s.stage)G.c.clean++;
  E(s,'bossdown',{x:m.x,y:m.y,m,first,t:F.t,hits:F.hits,rank:s.rank});for(let i=0;i<22;i++)drop(s,m.x,m.y,'coin',T.coin(m.lv)*(first?3:1.5));
  if(s.stage){s.fight=null;s.boss=null;s.lock=true;gain(s,T.xp(60)*10);return}
  G.own[G.eq]+=15;if(s.rank)G.md[a]=Math.max(G.md[a],s.rank);else{G.bk[a]++;G.re=null;G.aq[a][1]=0;gain(s,T.need(Math.min(59,s.A.bossLv))*(first?.7:.35));if(first){G.open=Math.max(G.open,Math.min(8,a+2));if(a===6)G.won=G.end=1;s.offer=G.offer=offerFor(G,a)}}
  s.fight=null;s.lock=false;s.rank=0;derive(s);s.p.hp=s.d.hp;s.aft=6}
function offerFor(G,a){if(a===6)return['rest'];const o=BOSSPICK[a].filter(i=>G.own[i]==null),u=IDS.filter(i=>G.own[i]==null&&i!=='rest'&&!o.includes(i)&&INST[i].rar<=1+a/2);while(o.length<2&&u.length)o.push(u.splice(rnd()*u.length|0,1)[0]);if(!o.length)o.push(...IDS.filter(i=>G.own[i]!=null&&i!=='rest').sort((x,y)=>G.own[x]-G.own[y]).slice(0,2));return o}
/* Give an instrument. A repeat adds mastery instead, so nothing is wasted. */
function give(s,i){const G=s.G,isNew=G.own[i]==null;if(isNew){G.own[i]=0;G.seen[i]=0;G.stock=G.stock.filter(q=>q!==i)}else G.own[i]+=30;derive(s);return isNew}
function takeOffer(s,i){const G=s.G;if(!s.offer||!s.offer.includes(i))return;const n=give(s,i);s.offer=G.offer=null;return n}
function equip(s,i){if(s.G.own[i]==null||s.G.eq===i)return false;s.G.eq=i;s.G.seen[i]=1;const p=s.p;p.cd=.2;p.ca=Math.max(p.ca,1);p.cb=Math.max(p.cb,2);s.pals=s.pals.filter(q=>q.k!=='dancer');Object.assign(p,{swing:0,refr:0,mir:0,frz:0,tmp:0,bub:0,guard:0,fly:0,orbR:0});derive(s);return true}
/* Lost instruments: odds are shown in the book. After two repeats in a row the next is always new. */
function rollFind(G,a){const maxR=a<2?1:a<4?2:3;let pool=IDS.filter(i=>i!=='rest'&&INST[i].rar<=maxR);const nu=pool.filter(i=>G.own[i]==null);if(nu.length&&(G.fN<2||G.dup>=T.pity))pool=G.fN<2?nu.filter(i=>INST[i].rar===0).concat(nu.every(i=>INST[i].rar>0)?nu:[]):nu;let w=0;const W=pool.map(i=>T.odds[INST[i].rar]/pool.filter(j=>INST[j].rar===INST[i].rar).length);W.forEach(v=>w+=v);let r=rnd()*w,k=0;while(k<pool.length-1&&(r-=W[k])>0)k++;return pool[k]}
function restock(G){const maxR=G.open<3?1:G.open<5?2:3;let u=IDS.filter(i=>i!=='rest'&&INST[i].rar<=maxR&&G.own[i]==null);G.stock=[];while(G.stock.length<3&&u.length)G.stock.push(u.splice(rnd()*u.length|0,1)[0]);G.stT=T.restock}
function buy(s,i){const G=s.G,c=T.cost[INST[i].rar];if(!G.stock.includes(i)||G.coins<c||G.own[i]!=null)return false;G.coins-=c;G.stock=G.stock.filter(x=>x!==i);give(s,i);E(s,'got',{i,isNew:true,src:'shop'});return true}
const tuneCost=G=>{const l=mlv(G,G.eq);return l>=6?0:[60,120,260,480,800][l-1]};
function tune(s){const G=s.G,c=tuneCost(G),l=mlv(G,G.eq);if(!c||G.coins<c)return false;G.coins-=c;G.own[G.eq]=Math.min(T.mast[l],G.own[G.eq]+Math.ceil((T.mast[l]-T.mast[l-1])/2));const o=s.d.mast;derive(s);if(s.d.mast>o)E(s,'mast',{i:G.eq,l:s.d.mast});return true}
function spend(s,k,n){const G=s.G;n=Math.min(n,G.pts,T.stat-G.st[k]);if(n<=0)return 0;const b=Math.floor(G.st[k]/20);G.st[k]+=n;G.pts-=n;derive(s);const a=Math.floor(G.st[k]/20);if(a>b)E(s,'perk',{k,i:a-1});return n}
function respec(s){const G=s.G;for(const k of ST){G.pts+=G.st[k];G.st[k]=0}derive(s)}

const REH=['Shake it off with a quick rehearsal, or go straight back to *.','That was louder than last time. Warm up, or try * again now.','Good try. Something small first? * is not going anywhere.'];
/* ---------- Quests: there is always exactly one next thing, with a place to go ---------- */
function quest(s){const G=s.G,a=s.area,A=s.A,M=s.M;if(A.stage)return null;const[i,n]=G.aq[a];
  if(i<A.Q.length){const q=A.Q[i];return Object.assign({i,have:n},q)}
  /* After a lost try: a short rehearsal, different each time. It is only an offer, and the boss can be tried again at once. */
  if(!G.bk[a]&&G.re&&G.re.a===a){const w=G.re.k%4,t=A.G[(G.re.k+1)%3][G.re.k%3],o=[{k:'kill',t,n:8},{k:'fetch',t:'*',n:8,it:'Spare strings'},{k:'big',t,n:1},{k:'ring',g:(G.re.k>>2)%3,n:8}][w];return Object.assign({have:n,opt:1,who:A.Q[0].who,line:REH[G.re.k%REH.length].replace('*',A.boss)},o)}
  if(!G.bk[a])return{k:'boss',n:1,have:0,who:A.Q[0].who,line:A.boss+' is waking up. Watch the ground, move, then hit back.'};
  /* a finished island always points on to the newest one, also after a visit back */
  const f=Math.min(6,G.open-1);if(f!==a&&!G.bk[f])return{k:'tram',n:1,have:0,to:f,who:'Oswin',line:(G.aq[f][0]?'Back to ':'Next stop, ')+AREAS[f].n+'. All aboard.'};
  const B=G.aq[a][2]||(G.aq[a][2]=0),t=A.G[B%3][(B*7+1)%3];return{k:'kill',t,n:12+Math.min(8,B),have:n,bounty:1,who:A.Q[0].who,line:'If you are staying, there is more to wake.'}}
function qText(s,q){if(!q)return'';const nm=q.t&&q.t!=='*'?MOBS[q.t].n:'';const pre=q.opt?'Rehearse: ':'';switch(q.k){case'kill':return(q.bounty?'Gig: wake ':q.opt?'Rehearse: wake ':'Wake ')+nm+'s';case'big':return pre+'wake the big '+nm;case'find':return'Open the humming box';case'ring':return q.opt?pre+'ring the bell':'Stand by the bell';case'fetch':return(q.opt?pre+'collect ':'Collect ')+q.it.toLowerCase();case'named':return'Wake '+q.nm;case'boss':return'Wake '+s.A.boss;case'tram':return'Ride the tram'}}
function qTarget(s,q){const M=s.M,p=s.p;if(!q)return null;if(q.k==='find')return s.find||null;if(q.k==='ring'){const n=M.N[M.gr[q.g]];return{x:n.x,y:n.y}}if(q.k==='boss'){const n=M.N[M.arena];return{x:n.x,y:n.y}}if(q.k==='tram'){const n=M.N[M.camp];return{x:n.x+88,y:n.y-20}}
  if(q.k==='big'&&s.big&&s.big.hp>0)return s.big;if(q.k==='named'){const m=s.named;if(m&&m.hp>0)return m;const n=M.N[M.gr[q.g]];return{x:n.x,y:n.y}}
  let b=null,bd=1e9;for(const m of s.mobs)if(m.hp>0&&!m.asleep&&!m.mini&&m.t!=='jing'&&(q.t==='*'||m.t===q.t)){const d=hyp(m.x-p.x,m.y-p.y);if(d<bd){bd=d;b=m}}if(b)return b;
  let gi=0;s.A.G.forEach((g,i)=>{if(q.t!=='*'&&g.includes(q.t))gi=i});const n=M.N[M.gr[gi]];return{x:n.x,y:n.y}}
function prog(s,n){const G=s.G,q=quest(s);if(!q)return;const a=G.aq[s.area];a[1]+=n;E(s,'prog',{have:Math.min(a[1],q.n),n:q.n});if(a[1]>=q.n){a[1]=0;const l=Math.min(59,s.A.lv+Math.round((s.A.bossLv-s.A.lv)*Math.min(1,(q.bounty||q.opt?1:(q.i+.5)/s.A.Q.length)))),co=Math.round(T.coin(l)*(q.bounty?26:q.opt?14:16+q.i*3));
    if(q.opt){G.re=null;s.big=null}else if(q.bounty){a[2]=(a[2]||0)+1;G.c.bounty++}else a[0]++;const gap=clamp(1-.12*Math.max(0,G.lvl-l-2),.12,1);s.ring=0;const rw=reward(s,co);E(s,'quest',{q,rw});gain(s,T.need(l)*(q.opt?.16:q.bounty?.3:s.area?.4:.42)*gap)}}
/* Quest rewards vary, and never repeat twice in a row, so finishing one is always a small surprise. */
function reward(s,co){const G=s.G,p=s.p,k=pick(['brass','mastery','box','gold','jingle'].filter(r=>r!==G.lr&&!(r==='box'&&(s.find||G.fN<1))&&!(G.c.wake<20&&r!=='brass'&&r!=='mastery')));G.lr=k;G.coins+=k==='brass'?co*2:co;
  if(k==='mastery'){G.own[G.eq]+=8+Math.round(mlv(G,G.eq)*4);const o=s.d.mast;derive(s);if(s.d.mast>o)E(s,'mast',{i:G.eq,l:s.d.mast})}
  if(k==='box')G.fT=0;const n=s.M.N[s.M.gr[0]],g=s.M.gr.reduce((a,b)=>hyp(s.M.N[b].x-p.x,s.M.N[b].y-p.y)<hyp(s.M.N[a].x-p.x,s.M.N[a].y-p.y)?b:a);
  if(k==='gold')spawn(s,pick(s.A.G[s.M.gr.indexOf(g)]),g,{plain:1,x:{gold:1}});
  if(k==='jingle'){const m=mk('jing',s.M.N[g].x,s.M.N[g].y,s.A.lv+3);m.g=g;m.life=22;m.st='chase';m.gold=1;s.mobs.push(m)}
  return{k,co:k==='brass'?co*2:co}}
function goals(s){const G=s.G;for(const g of GOALS)if(!G.goal[g[0]]&&g[3](G)>=g[2]){G.goal[g[0]]=1;const c=60+G.lvl*8;G.coins+=c;E(s,'goal',{n:g[1],c})}}

/* ---------- Hazards ---------- */
function hazards(s,dt){const p=s.p,A=s.A,M=s.M,ni=nodeOf(M,p.x,p.y),n=M.N[ni],inG=n.tag==='g'&&hyp(p.x-n.x,p.y-n.y)<n.r;p.wet=0;
  if(A.hz==='puddle'){for(const h of M.hz)if(hyp(p.x-h.x,(p.y-h.y)*1.25)<h.r)p.wet=1}
  else if(A.hz==='sun'){M.hz.forEach(h=>{const g=M.N[h.g],w=s.t*(.32+.1*h.k)+h.k*PI+h.g;h.x=g.x+Math.cos(w)*g.r*.55;h.y=g.y+Math.sin(w*1.4)*g.r*.55;if(hyp(p.x-h.x,p.y-h.y)<h.r&&(h.c=(h.c||0)-dt)<0){h.c=.4;dot(s,5,A.lv)}})}
  else if(A.hz==='spore'){M.hz.forEach(h=>{const w=(s.t/6+h.o)%1;h.on=w<.5;h.w=w;if(h.on&&w>.06&&hyp(p.x-h.x,p.y-h.y)<h.r&&(h.c=(h.c||0)-dt)<0){h.c=.4;p.wet=1;dot(s,4,A.lv)}else if(h.on&&hyp(p.x-h.x,p.y-h.y)<h.r)p.wet=1})}
  if(s.fight){if(A.hz==='ice'&&!s.stage)p.ice=1;return}
  if(A.hz==='ice')p.ice=ni===M.camp?0:1;
  if(A.hz==='vent'){const w=s.t%4;const b=Math.floor(s.t/4)%2;if(w<dt*1.5&&inG)M.hz.forEach(h=>{if(h.o===b&&hyp(h.x-n.x,h.y-n.y)<n.r)tele(s,{k:'c',x:h.x,y:h.y,r:h.r,T:1.2,dm:11,haz:1,vent:1})})}
  if(!inG)return;s.hzT-=dt;if(s.hzT>0)return;s.hzT=8;
  if(A.hz==='wave'){const v=rnd()<.5,o=rr(-90,90);tele(s,v?{k:'l',x:n.x-n.r,y:p.y+o*.4,a:0,len:n.r*2,w:64,T:1.4,dm:10,haz:1,wave:1}:{k:'l',x:p.x+o*.4,y:n.y-n.r,a:PI/2,len:n.r*2,w:64,T:1.4,dm:10,haz:1,wave:1})}
  if(A.hz==='ice'){s.hzT=5;for(let i=0;i<3;i++)later(s,i*.3,()=>tele(s,{k:'c',x:p.x+(i?rr(-60,60):0),y:p.y+(i?rr(-60,60):0),r:36,T:1.05,dm:10,haz:1,ice:1}))}
  if(A.hz==='pulse')tele(s,{k:'w',x:n.x,y:n.y,r:n.r+10,rad:0,w:18,v:105,T:1,dm:11,haz:1})}

/* ---------- One tick. inp = {x,y,dodge,a,b} ---------- */
function step(s,inp,dt){
  const G=s.G,p=s.p,d=s.d;s.t+=dt;
  if(s.dead){s.dead-=dt;teleStep(s,dt*.3);if(s.dead<=0){s.dead=0;revive(s)}return}
  G.time+=dt;p.inv-=dt;p.safe-=dt;p.cd-=dt*(perk(s,'tem',0)&&s.streak>=5?1.15:1);p.ca-=dt;p.cb-=dt;p.combat=(p.combat||0)-dt;for(const k of['swing','refr','mir','frz','guard','bubT','beamT','fly','air','surge'])if(p[k]>0)p[k]-=dt;
  /* Nothing starts until you first move. Later, standing untouched for ten seconds is a rest: nobody plays, nobody attacks. The camp is always calm. */
  if(hyp(inp.x||0,inp.y||0)>.15||inp.dodge||inp.a||inp.b){p.idle=0;G.tut.move=1}else p.idle=(p.idle||0)+dt;
  {const c=s.M.N[s.M.camp],was=s.calm;s.inCamp=c&&!s.lock&&hyp(p.x-c.x,p.y-c.y)<c.r?1:0;s.calm=!s.lock&&(!G.tut.move&&!G.c.wake||p.idle>T.rest&&!s.rift&&!(s.bell&&hyp(p.x-s.bell.x,p.y-s.bell.y)<T.bell))?1:0;
   if(s.calm){p.combat=0;if(!was){s.es=[];for(const t of s.tele)t.dead=1;for(const m of s.mobs)if(m.st!=='idle'&&m.t!=='jing'){m.st='chase';m.hide=0}}}}
  if(p.tmpT>0)p.tmpT-=dt;else p.tmp=0;
  if(p.dn<d.ndg){p.dg-=dt;if(p.dg<=0){p.dn++;p.dg=d.dcd}}
  if(s.streak&&(s.stT-=s.fight?dt*.3:dt)<=0){if(s.streak>=5)E(s,'streakend',{n:s.streak});s.streak=0}
  /* move */
  let ix=inp.x||0,iy=inp.y||0;const il=hyp(ix,iy);if(il>1){ix/=il;iy/=il}if(il>.15){p.fx=ix/(il>1?1:il);p.fy=iy/(il>1?1:il)}
  p.still=il>.15?0:p.still+dt;
  if(p.dash){p.x+=p.dash.vx*dt;p.y+=p.dash.vy*dt;p.dash.t-=dt;if(p.dash.t<=0){p.vx=p.dash.vx*.25;p.vy=p.dash.vy*.25;p.dash=null}}
  else{const v=d.spd*(p.wet&&!(p.fly>0)?.58:1)*(p.fly>0?1.5:1)*(p.guard>0?.45:1),k=1-Math.exp(-(p.ice&&!(p.fly>0)?3.4:14)*dt);p.vx+=(ix*v-p.vx)*k;p.vy+=(iy*v-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt}
  confine(s,p,T.pr);
  if(inp.dodge&&p.dn>0&&!p.dash){let a=il>.15?Math.atan2(iy,ix):inp.da!=null?inp.da:Math.atan2(p.fy,p.fx);if(inp.da!=null)a=inp.da;p.dn--;p.dg=d.dcd;p.dash={vx:Math.cos(a)*T.dodge.d/T.dodge.t,vy:Math.sin(a)*T.dodge.d/T.dodge.t,t:T.dodge.t};p.inv=Math.max(p.inv,T.dodge.inv);p.safe=d.perfW;p.fx=Math.cos(a);p.fy=Math.sin(a);E(s,'dodge',{x:p.x,y:p.y,a});if(perk(s,'fee',0)){const x=p.x,y=p.y;later(s,.16,()=>{circ(s,x,y,78,2,{ab:G.st.voi>G.st.pow?1:0,kb:140});E(s,'boom',{x,y,r:78,soft:1})})}}
  if(!s.calm)hazards(s,dt);
  /* attack on its own */
  const I=INST[G.eq],hush=s.calm||s.inCamp;if(I.tick&&!hush)I.tick(s,dt);
  if(I.auto&&!hush&&p.cd<=0&&!(p.guard>0)&&!(p.fly>0)){const t=near(s,p.x,p.y,I.range);if(t){let c=I.cd/d.aspd;if(G.eq==='fiddle')c*=1-.62*(p.tmp||0)/20;p.cd=c;if(!I.beam){p.swg=.18;p.sa=Math.atan2(t.y-p.y,t.x-p.x)}else p.sa=Math.atan2(t.y-p.y,t.x-p.x);I.auto(s,t,beatK(s));if(!I.beam)E(s,'auto',{})}}
  if(p.swg>0)p.swg-=dt;
  const cast=(w,cd)=>{const f=I[w];p['c'+w]=cd*d.cdr;f(s,1);p.swg=.25;p.combat=2;E(s,'cast',{w});if(perk(s,'voi',0))later(s,.6,()=>f(s,.4))};
  if(inp.a&&p.ca<=0)cast('a',I.A[1]);if(inp.b&&p.cb<=0&&d.mast>=2)cast('b',I.B[1]);
  for(let i=0;i<s.q.length;i++){s.q[i].t-=dt}const due=s.q.filter(q=>q.t<=0);if(due.length){s.q=s.q.filter(q=>q.t>0);for(const q of due){q.f();if(s.dead)break}}if(s.dead)return;
  /* healing */
  const camp=s.M.camp>=0&&!s.lock&&hyp(p.x-s.M.N[s.M.camp].x,p.y-s.M.N[s.M.camp].y)<160;if(camp)heal(s,d.hp*.3*dt);else if(p.combat<=0&&!s.fight)heal(s,d.hp*.07*dt);
  /* world */
  if(s.stop>0)s.stop-=dt;const wd=s.stop>0?0:s.slow>0?dt*.3:dt;if(s.slow>0)s.slow-=dt;
  if(wd){s.tok=0;for(const t of s.tele)if(t.m&&t.m.t!=='boss'&&t.t<t.T)s.tok++;
    for(const m of s.mobs.slice()){if(m.t==='boss')bossStep(s,m,wd);else if(hyp(m.x-p.x,m.y-p.y)<620)mobStep(s,m,wd);if(s.dead)return}teleStep(s,wd);if(s.dead)return;
    for(const b of s.es){b.t-=wd;b.x+=b.vx*wd;b.y+=b.vy*wd;const q=hyp(b.x-p.x,b.y-p.y);if(q<b.r+T.pr*.62){if(p.mir>0){b.t=0;fire(s,{x:b.x,y:b.y,vx:-b.vx*2.4,vy:-b.vy*2.4,b:1.8,ab:1,home:1,look:'note'});E(s,'block',{x:b.x,y:b.y})}else if(p.inv>0){hurt(s,b.dm,b)}else{hurt(s,b.dm,b);b.t=0}if(s.dead)return}else if(!b.nm&&q<b.r+T.pr+7){b.nm=1;E(s,'close',{})}}
    s.es=s.es.filter(b=>b.t>0)}
  for(const b of s.shots){b.life-=dt;if(b.home){const m=near(s,b.x,b.y,260,b.hit);if(m){const w=Math.atan2(m.y-b.y,m.x-b.x),v=hyp(b.vx,b.vy),c=Math.atan2(b.vy,b.vx),n=c+clamp(angd(w,c),-8*dt,8*dt);b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v}}b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const m of s.mobs)if(m.hp>0&&!m.hide&&!m.asleep&&!(m.born>0)&&!b.hit.includes(m)&&hyp(m.x-b.x,m.y-b.y)<m.r+b.r){b.hit.push(m);dmg(s,m,b.b,{ab:b.ab,kb:b.kb||40,fx:b.x-b.vx*.05,fy:b.y-b.vy*.05});if(b.hit.length>(b.pierce||0)){b.life=0;break}}}
  s.shots=s.shots.filter(b=>b.life>0);
  for(const z of s.zones){z.t-=dt;if(z.follow){z.x=p.x;z.y=p.y}if((z.tk-=dt)<=0){z.tk=z.ev;if(z.me)circ(s,z.x,z.y,z.r,z.b,{ab:z.ab,slow:z.slow?.6:0,q:1});else if(hyp(p.x-z.x,p.y-z.y)<z.r+4){dot(s,z.dm,z.lv);if(s.dead)return}}}
  s.zones=s.zones.filter(z=>z.t>0);
  for(const q of s.pals){q.t-=dt;const m=hush?null:near(s,q.x,q.y,q.keep?170:150);if(m){const a=Math.atan2(m.y-q.y,m.x-q.x),e=hyp(m.x-q.x,m.y-q.y);if(e>m.r+22){q.x+=Math.cos(a)*170*dt;q.y+=Math.sin(a)*170*dt}if((q.cd-=dt)<=0&&e<m.r+50){q.cd=.5;circ(s,q.x,q.y,62,q.keep?.6:.72,{ab:1,kb:26});q.sp=.4;E(s,'twirl',{x:q.x,y:q.y})}}else if(q.keep||hyp(p.x-q.x,p.y-q.y)>90){const a=Math.atan2(p.y-q.y,p.x-q.x);if(hyp(p.x-q.x,p.y-q.y)>46){q.x+=Math.cos(a)*180*dt;q.y+=Math.sin(a)*180*dt}}if(q.sp>0)q.sp-=dt}
  s.pals=s.pals.filter(q=>q.t>0);
  for(const o of s.drops){o.t+=dt;if(o.t<.45){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=.95;o.vy*=.95}else{const a=Math.atan2(p.y-o.y,p.x-o.x),v=180+(o.t-.45)*760;o.x+=Math.cos(a)*v*dt;o.y+=Math.sin(a)*v*dt;if(hyp(p.x-o.x,p.y-o.y)<16+v*dt){o.got=1;if(o.k==='coin'){const c=Math.max(1,Math.round(o.v));G.coins+=c;E(s,'coin',{v:c})}else if(o.k==='heart'){heal(s,d.hp*o.v);E(s,'heart',{})}else if(o.k==='item'){const q=quest(s);if(q&&q.k==='fetch')prog(s,1);E(s,'item',{})}}}}
  s.drops=s.drops.filter(o=>!o.got);
  s.mobs=s.mobs.filter(m=>m.hp>0&&!m.gone);
  if(s.stage){stageStep(s,dt);goalsT(s,dt);return}
  if(s.fight){s.fight.t+=dt;buskStep(s,dt);return}
  if(s.aft>0)s.aft-=dt;
  /* refill the clearings */
  if((s.resp-=dt)<=0){s.resp=.8;s.M.gr.forEach((g,i)=>{const n=s.mobs.reduce((c,m)=>c+(m.g===g&&!m.rf&&!m.mini?1:0),0);if(n<6){const q=quest(s);let t=pick(s.A.G[i]);if(q&&q.k==='kill'&&s.A.G[i].includes(q.t)&&rnd()<.45)t=q.t;spawn(s,t,g)}})}
  buskStep(s,dt);
  /* quest places */
  const q=quest(s);
  if(q){if(q.k==='ring'){const n=s.M.N[s.M.gr[q.g]];s.bell=n;if(hyp(p.x-n.x,p.y-n.y)<T.bell){s.ring+=dt;if(s.ring>=1){s.ring-=1;prog(s,1);if(rnd()<.5&&s.mobs.filter(m=>m.g===s.M.gr[q.g]).length<9){const m=spawn(s,pick(s.A.G[q.g]),s.M.gr[q.g],{plain:1});m.st='chase'}}}}else s.bell=null;
    if(q.k==='named'&&!(s.named&&s.named.hp>0)){const m=mk(q.t,0,0,s.A.bossLv-1),n=s.M.N[s.M.gr[q.g]];m.x=n.x;m.y=n.y;m.g=s.M.gr[q.g];m.named=q.nm;m.r*=1.7;m.mhp=m.hp*=6.5;if(s.nh&&s.nh[0]===s.area)m.hp*=s.nh[1];s.mobs.push(m);s.named=m}
    if(q.k==='big'&&!(s.big&&s.big.hp>0&&s.mobs.includes(s.big))){let gi=s.A.G.findIndex(g=>g.includes(q.t));s.big=spawn(s,q.t,s.M.gr[gi],{plain:1});s.big.loud=1;s.big.mhp=s.big.hp*=3;s.big.r*=1.38}
    if(q.k==='find'&&!s.find&&G.fT>3)G.fT=Math.min(G.fT,3);
    if((q.k==='boss'||q.opt)&&!s.fight&&s.boss&&s.boss.asleep){const n=s.M.N[s.M.arena];if(hyp(p.x-n.x,p.y-n.y)<n.r-70)startFight(s,0)}}
  /* lost instruments */
  if(!s.find){if((G.fT-=dt)<=0){const far=s.M.gr.concat(s.M.nook).filter(i=>hyp(s.M.N[i].x-p.x,s.M.N[i].y-p.y)>(G.fN?200:100)),g=G.fN?pick(far):s.M.gr[0],n=s.M.N[g];s.find={x:n.x+(G.fN?0:80),y:n.y+(G.fN?0:-60),t:0};E(s,'findup',{})}}
  else{s.find.t+=dt;if(hyp(p.x-s.find.x,p.y-s.find.y)<34){const i=rollFind(G,s.area);const f=s.find;s.find=null;G.fT=T.findEvery;G.fN++;const nu=give(s,i);G.dup=nu?0:G.dup+1;E(s,'got',{i,isNew:nu,src:'find',x:f.x,y:f.y});if(q&&q.k==='find')prog(s,1)}}
  s.M.nook.forEach((ni,k)=>{const n=s.M.N[ni];if(!(G.nt[s.area]>>k&1)&&hyp(p.x-n.x,p.y-n.y)<30){G.nt[s.area]|=1<<k;derive(s);G.coins+=Math.round(T.coin(s.A.lv)*14);E(s,'note',{x:n.x,y:n.y,all:G.nt[s.area]===7})}});
  if((G.stT-=dt)<=0){restock(G);E(s,'stock',{})}
  /* events */
  if(s.rift){const r=s.rift;r.t-=dt;if(r.n>0&&(r.nx-=dt)<=0){r.nx=.45;r.n--;const m=spawn(s,pick(pick(s.A.G)),r.g,{plain:1});m.rf=1;m.st='chase'}if(r.n<=0&&r.left<=0){G.c.rift++;const n=s.M.N[r.g];for(let i=0;i<16;i++)drop(s,n.x,n.y,'coin',T.coin(s.A.lv)*3);G.own[G.eq]+=10;derive(s);gain(s,T.need(Math.min(59,s.A.lv+3))*.3*clamp(1-.1*(G.lvl-s.A.bossLv),.15,1));E(s,'riftend',{x:n.x,y:n.y});s.rift=null}else if(hyp(p.x-s.M.N[r.g].x,p.y-s.M.N[r.g].y)>s.M.N[r.g].r+260){for(const m of s.mobs)if(m.rf)m.gone=1;s.rift=null}}
  else if((G.evT-=dt)<=0){const ni=nodeOf(s.M,p.x,p.y);if(s.M.N[ni].tag==='g'&&!(q&&(q.k==='named'||q.k==='ring'))){G.evT=T.eventEvery;if(rnd()<.5){const m=mk('jing',s.M.N[ni].x,s.M.N[ni].y,s.A.lv+3);m.g=ni;m.life=16;m.st='chase';m.gold=1;s.mobs.push(m);E(s,'jing',{})}else{s.rift={g:ni,n:11,left:11,nx:1.2,t:60};E(s,'rift',{x:s.M.N[ni].x,y:s.M.N[ni].y})}}}
  goalsT(s,dt)}
function goalsT(s,dt){if((s.gT=(s.gT||0)-dt)<0){s.gT=.7;goals(s)}}
/* A travelling busker (a computer character) plays along nearby, and joins a boss after three losses. */
const SAY=['Nice noise!','I only know one song.','Mind the ground when it glows.','You take the big one.','Loud is a team sport.','Is my hat on straight?','Again, but faster!'];
const G0=s=>!s.calm&&!s.inCamp;
function buskStep(s,dt){const b=s.busk;if(!b)return;const p=s.p;b.sayT-=dt;if(s.fight){if(!b.help)return;const m=s.boss;if(!m)return;const a=Math.atan2(b.y-m.y,b.x-m.x)+dt*.5;b.x+=(m.x+Math.cos(a)*150-b.x)*.06;b.y+=(m.y+Math.sin(a)*150-b.y)*.06;confine(s,b,12);if((b.cd-=dt)<=0&&m.hp>m.mhp*.05&&(m.hb||0)<T.help){b.cd=1;m.hb=(m.hb||0)+.0035;m.hp-=m.mhp*.0035;E(s,'busk',{x:m.x,y:m.y,x0:b.x,y0:b.y});}return}
  if((b.t-=dt)<=0){b.t=rr(16,28);b.g=pick(s.M.gr);}const n=s.M.N[b.g],m=near(s,b.x,b.y,120);let tx=n.x+Math.cos(s.t*.3)*70,ty=n.y+Math.sin(s.t*.4)*60;const P={M:s.M,p:b,lock:false},r=route(P,tx,ty),e=hyp(r.x-b.x,r.y-b.y);b.mv=e>8;if(e>8){b.x+=(r.x-b.x)/e*95*dt;b.y+=(r.y-b.y)/e*95*dt;b.f=r.x-b.x}confine(s,b,12);
  if(m&&G0(s)&&(b.cd-=dt)<=0){b.cd=1.2;if((m.hb||0)<T.help-.04&&m.hp>m.mhp*.35){/* a busker does at most a quarter, and never the last bit */m.hb=(m.hb||0)+.08;m.hp-=m.mhp*.08;m.flash=.1;E(s,'busk',{x:m.x,y:m.y,x0:b.x,y0:b.y})}}
  if(b.sayT<-14&&hyp(p.x-b.x,p.y-b.y)<130){b.say=pick(SAY);b.sayT=3}}
function stageStep(s,dt){const w=s.stage;if(s.fight){s.fight.t+=dt;return}if(s.mobs.length)return;if((w.t-=dt)>0)return;if(w.w)gain(s,T.xp(60)*6);w.w++;w.t=1.3;s.G.c.wave=Math.max(s.G.c.wave,w.w);heal(s,s.d.hp*.2);
  E(s,'wave',{w:w.w});const lv=60+w.w*1.6;if(w.w%5===0){const bi=(w.w/5-1)%7,m=mk('muff',0,-120,60);Object.assign(m,{D:{n:BOSS[bi].n,dm:BOSS[bi].dm,sp:BOSS[bi].sp,r:BOSS[bi].r,ai:'boss'},t:'boss',bi,r:BOSS[bi].r,asleep:1});s.boss=m;s.mobs=[m];startFight(s,1);s.rank=0;m.mhp=m.hp*=.45*Math.pow(1.11,w.w-5);return}
  const pool=Object.keys(MOBS).filter(k=>k!=='jing'&&MOBS[k].a<=Math.min(6,1+w.w/2)),ts=[pick(pool),pick(pool),pick(pool)];for(let i=0;i<Math.min(14,6+Math.floor(w.w*.6));i++){const m=spawn(s,ts[i%3],0,{lv,plain:1});m.st='chase'}}
/* END SIM */
/* ---------- Drawing helpers. x is the current canvas; W, when set, paints everything one colour (hit flash, silhouettes). ---------- */
const $=i=>document.getElementById(i),INK='#2a2140';
let x,W=null,tint=1;const tc=new Map();
/* While an island is still quiet its scenery is drawn with most of the colour mixed out. */
const Q=c=>{if(W)return W;if(tint>=1)return c;const k=c+tint;let v=tc.get(k);if(!v){let h=c.slice(1),al='';if(h.length<5)h=[...h].map(q=>q+q).join('');if(h.length>6){al=h.slice(6);h=h.slice(0,6)}v=grey('#'+h,tint)+al;if(tc.size>900)tc.clear();tc.set(k,v)}return v};
const F=(c,f)=>{x.fillStyle=Q(c);x.beginPath();f();x.fill()};
const El=(c,X,Y,a,b=a,r=0)=>F(c,()=>x.ellipse(X,Y,Math.max(.1,a),Math.max(.1,b),r,0,7));
const R=(c,X,Y,w,h,r=0)=>F(c,()=>x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h));
const P=(c,...p)=>F(c,()=>{x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath()});
const Ln=(c,w,...p)=>{x.strokeStyle=Q(c);x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
const Arc=(c,w,X,Y,r,a,b)=>{x.strokeStyle=Q(c);x.lineWidth=w;x.lineCap='round';x.beginPath();x.arc(X,Y,Math.max(.1,r),a,b);x.stroke()};
const Cv=(c,w,X,Y,cx,cy,X2,Y2)=>{x.strokeStyle=Q(c);x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(cx,cy,X2,Y2);x.stroke()};
const at=(X,Y,a,sx,sy,f)=>{x.save();x.translate(X,Y);if(a)x.rotate(a);x.scale(sx,sy);f();x.restore()};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),hex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mix=(a,b,k)=>{const p=rgb(a),q=rgb(b);return hex(p.map((v,i)=>v+(q[i]-v)*k))};
const grey=(c,k)=>{const p=rgb(c),g=p[0]*.3+p[1]*.55+p[2]*.15,q=[g*.93+14,g*.92+14,g+20];return hex(p.map((v,i)=>q[i]+(v-q[i])*k))};
const hash=(a,b=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const Note=(c,X,Y,s,r=0)=>at(X,Y,r,s,s,()=>{El(c,-3,5,4.4,3.4,-.4);R(c,-.2,-9,2.2,14,1);P(c,0,-9,7,-5,7,-1,0,-4)});
const Star=(c,X,Y,r,a=0,n=5,k=.45)=>F(c,()=>{for(let i=0;i<n*2;i++){const w=a+i*PI/n-PI/2,q=i%2?r*k:r;x[i?'lineTo':'moveTo'](X+Math.cos(w)*q,Y+Math.sin(w)*q)}x.closePath()});

/* ---------- Instruments, drawn about 40 units across around 0,0 ---------- */
const IART={
 sticks(){at(0,0,.7,1,1,()=>{R('#e8a04c',-3,-22,6,40,3);El('#ffd99b',0,-22,4.6,6);R('#c57c2e',-3,8,6,10,3)});at(0,0,-.7,1,1,()=>{R('#f0b466',-3,-22,6,40,3);El('#fff0cf',0,-22,4.6,6);R('#c57c2e',-3,8,6,10,3)})},
 drum(){R('#b8402a',-19,-8,38,24,6);R('#d9583b',-19,-8,24,24,6);El('#8f2d1e',0,16,19,5);for(let i=-2;i<3;i++)Ln('#ffe0a6',2,i*8-3,-6,i*8+1,15);El('#ffd76a',0,-8,20,8);El('#fff4dd',0,-9,16.5,6)},
 flute(){at(0,0,-.6,1,1,()=>{R('#4e9c4b',-22,-4.5,44,9,4);R('#7fd078',-22,-4.5,44,4,3);for(let i=0;i<4;i++)El('#24502a',-6+i*7,0,1.9);R('#ffe08a',-15,-5,3,10,1);R('#ffe08a',15,-5,3,10,1)})},
 horn(){P('#d9a21b',2,-4,20,-18,20,18,2,4);El('#ffe48a',20,0,5,18);El('#8f5f0c',20,0,2.6,13);R('#f2c230',-20,-4,26,8,4);Arc('#f2c230',5,-7,5,8,0,PI);R('#d9a21b',-24,-3,6,6,2)},
 harp(){Cv('#3b7fc2',6,-14,18,-22,-18,4,-20);Cv('#62a8e8',6,4,-20,20,-14,16,-4);Ln('#3b7fc2',6,-14,18,16,-4);for(let i=0;i<5;i++)Ln('#fff6d8',1.4,-12+i*5.5,-12-i*1.4,-9+i*5.5,14-i*4.2);El('#ffd76a',4,-21,4)},
 bells(){for(const o of[-11,11])at(o,2,o*.03,1,1,()=>{R('#7a4a2b',-2.5,-20,5,13,2);P('#ffd76a',-4,-8,4,-8,10,10,-10,10);P('#ffeaa8',-3,-8,0,-8,-3,10,-9,10);R('#d9a21b',-11,8,22,4,2);El('#8f5f0c',0,14,3)})},
 squeeze(){R('#8c3560',-22,-14,11,28,3);R('#8c3560',11,-14,11,28,3);for(let i=0;i<5;i++)P(i%2?'#ffd9e8':'#e88bb5',-11+i*4.4,-13,-6.6+i*4.4,-10,-6.6+i*4.4,10,-11+i*4.4,13);for(let i=0;i<3;i++){El('#fff4dd',-16.5,-7+i*7,2);El('#fff4dd',16.5,-7+i*7,2)}},
 pipes(){Ln('#5a3a22',5,-7,-4,-13,-22);Ln('#5a3a22',5,1,-6,1,-25);Ln('#5a3a22',5,8,-3,15,-20);El('#fff4dd',-13,-22,3.6);El('#fff4dd',1,-25,3.6);El('#fff4dd',15,-20,3.6);El('#5f8c33',0,7,18,13);El('#8dc255',-3,4,12,8);Ln('#c94f3a',2,-14,8,14,8);Ln('#c94f3a',2,-3,-4,-3,18)},
 fiddle(){at(0,2,.5,1,1,()=>{El('#8e3a1e',0,10,11,10);El('#8e3a1e',0,-2,8.5,8);El('#c8643c',-1,9,9,8);El('#c8643c',-1,-2,6.5,6);R('#3a2015',-2,-26,4,28,1);R('#3a2015',-3.5,-29,7,6,2);for(const i of[-1,1])Ln('#fff4dd',.8,i,-22,i,13)});at(6,0,-.75,1,1,()=>{R('#5a3a22',-1.4,-25,2.8,50,1);R('#fff4dd',2,-22,1.6,44)})},
 gong(){Ln('#7a3b2b',4,-20,18,-20,-20,20,-20,20,18);El('#a87516',0,2,17);El('#d6a53a',0,2,15);El('#f2cf74',0,2,8.5);El('#d6a53a',0,2,4);Ln('#fff4dd',1.6,-8,-20,-8,-12);Ln('#fff4dd',1.6,8,-20,8,-12)},
 box(){R('#6d44a0',-17,-2,34,19,4);R('#a678d8',-17,-2,34,9,4);R('#ffd76a',-3,3,6,6,1);P('#8a5cc0',-17,-2,17,-2,13,-10,-13,-10);R('#ffd76a',16,5,8,3,1);El('#ffd76a',24,3,2.6);P('#ffb7cf',-6,-10,6,-10,0,-20);El('#ffe0c4',0,-22,3.6)},
 glass(){for(let i=0;i<5;i++){const h=30-i*5;R('#4cb6c2',-20+i*8.4,14-h,6.6,h,3);R('#c4fbff',-19+i*8.4,15-h,2.6,h-4,1)}R('#3b5f86',-22,13,44,6,3)},
 wire(){R('#4a478f',-18,4,30,13,4);R('#6f6bd0',-18,4,30,6,3);Ln('#ffd76a',3,8,5,8,-22);Arc('#ffd76a',3,-20,4,7,1.2,5);for(let i=0;i<3;i++)Arc(i%2?'#fff':'#a9a6ff',1.8,8,-14,5+i*4.5,-.9,.9);El('#ff8a4d',-9,11,2.4)},
 rest(){El('#6a63a8',0,0,19);El('#f4f0ff',0,0,16);El('#2a2140',0,0,12.5);R('#f4f0ff',-9,-4,18,3.4,1);R('#f4f0ff',-5,-.8,10,5.4,1)}
};
/* ---------- Skill marks ---------- */
const GL={spin(){for(let i=0;i<3;i++)Arc('#fff',4,0,0,15,i*2.1,i*2.1+1.3);El('#fff',0,0,5)},dash(){P('#fff',4,-14,20,0,4,14,4,5,-6,5,-6,-5,4,-5);for(const i of[-8,0,8])R('#fff',-20,i-1.5,9,3,1)},boom(){Star('#fff',0,0,20,0,8,.55)},ring(){Arc('#fff',4,0,0,17,0,7);Arc('#fff',4,0,0,9,0,7)},birds(){for(const[a,b]of[[-9,6],[9,3],[0,-10]])Note('#fff',a,b,.9)},wing(){P('#fff',-18,6,0,-14,18,6,8,2,0,14,-8,2)},cone(){P('#fff',-16,0,14,-17,18,0,14,17)},line(){R('#fff',-20,-3,40,6,3);P('#fff',12,-10,22,0,12,10)},rain(){for(const i of[-12,0,12])Ln('#fff',4,i,-14,i-3,6+Math.abs(i)*.4)},pull(){for(let i=0;i<4;i++)at(0,0,i*PI/2,1,1,()=>P('#fff',6,0,16,-7,16,7))},bubble(){Arc('#fff',4,0,0,17,0,7);Arc('#fff',3,-4,-4,7,3,4.6)},cloud(){El('#fff',-8,4,10,8);El('#fff',7,4,11,9);El('#fff',0,-5,11,9)},shield(){F('#fff',()=>{x.moveTo(-15,-14);x.lineTo(15,-14);x.quadraticCurveTo(15,10,0,18);x.quadraticCurveTo(-15,10,-15,-14)})},doll(){El('#fff',0,-12,6);P('#fff',0,-8,14,16,-14,16)},beam(){for(const a of[-.6,0,.6])at(-14,0,a,1,1,()=>R('#fff',0,-2.5,32,5,2))},zap(){P('#fff',4,-19,-11,3,-1,3,-4,19,12,-5,2,-5)},stop(){R('#fff',-12,-14,8,28,2);R('#fff',4,-14,8,28,2)},hole(){Arc('#fff',5,0,0,16,0,7);El('#fff',0,0,6)},fast(){P('#fff',-16,-13,0,0,-16,13);P('#fff',1,-13,17,0,1,13)}};
const GLY={sticks:['spin','dash'],drum:['boom','ring'],flute:['birds','wing'],horn:['cone','dash'],harp:['line','rain'],bells:['spin','ring'],squeeze:['pull','bubble'],pipes:['cloud','boom'],fiddle:['dash','fast'],gong:['shield','ring'],box:['doll','boom'],glass:['beam','shield'],wire:['zap','rain'],rest:['stop','hole']};
function icon(cv,f,s=1){const o=x;x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);const k=cv.width/54*s;x.setTransform(k,0,0,k,cv.width/2,cv.height/2);f();x=o}

/* ---------- Eyes and stitches shared by everything the Quiet stuffed ---------- */
const btn=(X,Y,r=3.4,c=INK)=>{El(c,X,Y,r);if(!W){El('#fff9',X-r*.3,Y-r*.35,r*.32)}};
const xeye=(X,Y,r=3)=>{Ln(INK,2,X-r,Y-r,X+r,Y+r);Ln(INK,2,X+r,Y-r,X-r,Y+r)};
const eyes=(m,X,Y,g,r)=>{if(m.stun>0||m.tired>0){xeye(X-g,Y,r);xeye(X+g,Y,r)}else if(m.asleep){Cv(INK,2,X-g-r,Y,X-g,Y+r,X-g+r,Y);Cv(INK,2,X+g-r,Y,X+g,Y+r,X+g+r,Y)}else{btn(X-g,Y,r);btn(X+g,Y,r);if(m.st==='wind'||m.st==='dash'||m.busy>0){Ln(INK,2.4,X-g-r-1,Y-r-3,X-g+r,Y-r);Ln(INK,2.4,X+g+r+1,Y-r-3,X+g-r,Y-r)}}};
const stitch=(c,X,Y,n,dx,dy)=>{for(let i=0;i<n;i++)Ln(c,1.4,X+dx*i-2,Y+dy*i-2,X+dx*i+2,Y+dy*i+2)};
const feet=(c,m,w,y,t)=>{const b=m.mv?Math.sin(t*13+m.ph)*4:0;El(c,-w,y+Math.max(0,b)*-.8,5,3.4);El(c,w,y+Math.min(0,b)*.8,5,3.4)};
/* Each creature is drawn standing on 0,0 with radius about m.r; L is look direction -1..1, t is time. */
const MART={
 muff(m,t,L){feet('#6f5aa0',m,7,-2,t);El('#8e78c4',0,-14,16,15);El('#a892dc',-3,-17,12,10);for(let i=0;i<5;i++)El('#cbbcf0',-12+i*6,-27+Math.abs(i-2)*2.4,4.6);stitch('#fff8',8,-12,3,0,5);eyes(m,L*4,-15,5,3)},
 lint(m,t,L){const b=Math.sin(t*3+m.ph)*2;for(let i=0;i<7;i++){const a=i/7*TAU+t*.6;El('#c9d6c2',Math.cos(a)*9,-14+b+Math.sin(a)*8,7)}El('#e6eedd',0,-15+b,11);eyes(m,L*3,-15+b,4.4,2.6);Ln('#8fa38a',2,-10,-4+b,-14,2);Ln('#8fa38a',2,10,-4+b,14,2);if(m.st==='wind')El('#e6eedd',0,-36,6)},
 bols(m,t,L){feet('#a4532f',m,9,-2,t);R('#d47a4a',-21,-32,42,31,13);R('#ec9a66',-18,-32,28,22,11);El('#f7c79a',-21,-17,4,11);El('#f7c79a',21,-17,4,11);stitch('#fff9',-8,-6,4,6,0);eyes(m,L*5,-19,6,3.3);if(m.named){P('#ffd23e',-11,-32,-13,-45,-5,-38,0,-48,5,-38,13,-45,11,-32)}},
 cupc(m,t,L){for(const s of[-1,1])for(let i=0;i<2;i++)Ln('#d0563c',3,s*10,-8,s*(18+i*3),-3+i*3+Math.sin(t*12+i+m.ph)*(m.mv?2:0));El('#e2694a',0,-9,14,9);const c=Math.cos(m.fa),q=Math.sin(m.fa);if(q<=.1)cup();eyes(m,c*7,-12+q*2,4.6,2.8);if(q>.1)cup();function cup(){at(c*9,-13+q*5,0,1,1,()=>{P('#f3f1ea',-13,-13,13,-13,9,9,-9,9);P('#fff',-13,-13,-3,-13,-4,9,-9,9);El('#cfe0ee',0,-13,13,4);R('#5b8fc7',-11.5,-5,23,3.5,1);Arc('#f3f1ea',3,14,-3,5,-1.4,1.6)})}El('#d0563c',-17,-16,6,5);El('#d0563c',17,-16,6,5)},
 drip(m,t,L){feet('#3d5d75',m,7,-2,t);const s=m.glow>0?Math.sin(t*50)*1.5:0;at(s,0,0,1,1,()=>{El('#5d8fb0',0,-15,16,14);El('#83b5d3',-4,-18,10,8);P('#5d8fb0',12,-18,24,-28,21,-31,8,-25);Arc('#3d5d75',3.4,0,-25,10,PI,0);El('#3d5d75',0,-29,4,2.6);eyes(m,L*3-2,-15,4.6,2.8);if(m.glow>0){El('#fff9',24,-34,5);El('#fff7',29,-41,7)}})},
 mopg(m,t,L){const f=Math.sin(t*(m.mv?14:6)+m.ph)*8;P('#dfe6ee',-6,-18,-26,-22-f,-8,-10);P('#dfe6ee',6,-18,26,-22-f,8,-10);El('#f5f8fb',0,-15,11,12);P('#ffb03a',L*6-4,-13,L*6+4,-13,L*13,-8);for(let i=0;i<7;i++)Cv('#e8c86a',3,-7+i*2.4,-26,-10+i*3.4,-20,-10+i*3.3,-14+Math.sin(t*5+i)*2);eyes(m,L*5,-17,3.4,2.2);Ln('#ffb03a',2,-3,-4,-4,1);Ln('#ffb03a',2,3,-4,4,1)},
 dune(m,t,L){feet('#a87a3e',m,7,-2,t);El('#e2b366',0,-13,15,14);El('#f2cf90',-3,-15,10,9);for(let i=0;i<6;i++){const a=-2.7+i*.43;Ln('#fff7ea',2,Math.cos(a)*11,-14+Math.sin(a)*11,Math.cos(a)*21,-14+Math.sin(a)*21);El('#ff7d7d',Math.cos(a)*22,-14+Math.sin(a)*22,2.6)}eyes(m,L*4,-11,4.6,2.8)},
 glin(m,t,L){P('#5fb7c9',0,-40,14,-20,8,-2,-8,-2,-14,-20);P('#a7ecf2',0,-40,-14,-20,-4,-16);P('#e4feff',0,-40,-4,-16,5,-18);const g=m.st==='wind';El('#fff',L*3,-17,g?8:6.5);El(g?'#ff4f3a':INK,L*5,-17,g?4:3);stitch('#fff',-6,-7,3,5,0)},
 scut(m,t,L){for(const s of[-1,1])for(let i=0;i<3;i++)Ln('#8b5a7c',2.2,s*7,-7,s*(15+i),-1+i*2-4+Math.sin(t*20+i*2+m.ph)*2.4);El('#c27aa8',0,-9,12,9);El('#e3a6ca',-3,-12,7,4.6);eyes(m,L*4,-10,3.8,2.4)},
 puff(m,t,L){feet('#d8c9a8',m,6,-2,t);const w=m.st==='wind'?1.15+Math.sin(t*30)*.12:1;R('#efe2c4',-7,-15,14,14,5);at(0,-15,0,w,w,()=>{F('#e2574c',()=>{x.arc(0,0,18,PI,0);x.quadraticCurveTo(0,7,-18,0)});El('#ffe9d6',-8,-8,3.6);El('#ffe9d6',5,-11,4.4);El('#ffe9d6',11,-3,2.6)});eyes(m,L*3,-9,3.8,2.3)},
 spli(m,t,L){const k=m.mini?.62:1;at(0,0,0,k,k,()=>{feet('#b79ccf',m,8,-2,t);R('#e4d3ee',-9,-19,18,18,6);F('#4f9d8d',()=>{x.arc(-4,-18,19,PI,-.35);x.lineTo(0,-16)});F('#3c8174',()=>{x.arc(4,-18,19,-PI+.35+.6,0);x.lineTo(0,-16)});Ln('#fff',2,0,-37,-2,-29,2,-24,0,-17);eyes(m,L*3,-10,4.2,2.6)})},
 droo(m,t,L){Cv('#5f7d3e',4,0,0,-9,-20,3,-34);P('#7a9c4e',0,-6,-16,-12,-4,-1);const s=Math.sin(t*2+m.ph)*.12+(m.st==='wind'?-.5:0);at(3,-34,s,1,1,()=>{P('#7d6bd0',-5,0,5,0,15,22,7,18,0,24,-7,18,-15,22);P('#9f8ff0',-4,0,0,0,-3,20,-7,18,-14,21);eyes(m,L*3,11,4,2.4);El('#ffe08a',0,24,3)})},
 skat(m,t,L){const f=Math.sin(t*6+m.ph)*2;Ln('#6b88a8',3,-8,0,8,0);P('#e9f6ff',-11,-4,11,-4,13,-22+f,0,-35+f,-13,-22+f);P('#fff',-11,-4,-2,-4,-4,-31+f,-13,-22+f);P('#ff7a90',-13,-14+f,13,-14+f,12,-9+f,-12,-9+f);P('#ff7a90',-L*10,-13+f,-L*25-4,-18+f*2,-L*24,-9+f*2);eyes(m,L*4,-21+f,4.4,2.6)},
 chim(m,t,L){const s=Math.sin(t*3+m.ph)*.18;at(0,-36,s,1,1,()=>{R('#8a6a3e',-13,-3,26,5,2);for(let i=0;i<5;i++)R(i%2?'#cfd9e6':'#f6fbff',-12+i*5.2,3,3.6,14+(i%3)*4,1)});El('#c7a7e0',0,-10,12,11);El('#e0caf2',-3,-13,7,6);eyes(m,L*3,-11,4,2.5);Ln('#8a6a3e',2.4,9,-15,12,-33)},
 icic(m,t,L){feet('#5a4632',m,8,-2,t);const g=m.glow>0?1.1:1;at(0,-2,0,g,g,()=>{for(let r=3;r>=0;r--)for(let i=-2;i<=2;i++)El(r%2?'#7b5e44':'#96745a',i*(8-r*1.2),-6-r*8,6.4,6);for(let i=0;i<4;i++)El('#fff',-10+i*7,-32+Math.abs(i-1.5)*3,5,3)});eyes(m,L*4,-15,5,3)},
 stok(m,t,L){feet('#3c2c2c',m,7,-2,t);R('#4f4144',-14,-28,28,26,8);R('#6b5a5c',-12,-28,14,22,7);R('#2a1c1c',-9,-14,18,9,3);for(let i=0;i<3;i++)P(i%2?'#ffd23e':'#ff8a2a',-8+i*6,-6,-2+i*6,-6,-5+i*6,-13+Math.sin(t*14+i)*2);eyes(m,L*3,-20,5,2.8);El('#ff8a2a',0,-31,5,4+Math.sin(t*12)*1.5)},
 anvi(m,t,L){feet('#32333f',m,13,-2,t);P('#5a5d70',-18,-4,18,-4,11,-20,-11,-20);P('#787c92',-30,-38,24,-38,30,-30,14,-18,-14,-18,-24,-26);P('#9aa0b8',-30,-38,24,-38,20,-33,-25,-33);eyes(m,L*5,-26,7,3.4);if(m.named)P('#ffb03a',-8,-38,8,-38,5,-50,-5,-50)},
 spar(m,t,L){const f=Math.sin(t*30)*5,b=Math.sin(t*5+m.ph)*3-8;El('#ffe9a899',-10,-22+b,9,4+f*.4,.5);El('#ffe9a899',10,-22+b,9,4+f*.4,-.5);El('#ff8a2a',0,-13+b,9,11);El('#ffd23e',0,-9+b,7,7);R('#7a2f1c',-8,-16+b,16,3);eyes(m,L*3,-19+b,3.6,2.4)},
 null(m,t,L){const f=Math.sin(t*3+m.ph)*2;F('#23243f',()=>{x.moveTo(-14,2);x.quadraticCurveTo(-18,-40+f,0,-40+f);x.quadraticCurveTo(18,-40+f,14,2);for(let i=0;i<4;i++)x.lineTo(10-i*7,i%2?2:-5)});El('#8f93e8',L*4-5,-25+f,3.4,5);El('#8f93e8',L*4+5,-25+f,3.4,5);if(m.st==='wind')Arc('#8f93e8',2.4,0,-15+f,5,.2,2.9)},
 unsi(m,t,L){P('#4a4d7c',-13,1,13,1,8,-26,-8,-26);P('#5f63a0',-13,1,-3,1,-3,-26,-8,-26);El('#d8d9f2',0,-32,10,11);eyes(m,L*3,-34,3.8,2.4);const g=m.st==='wind';El(g?'#ff4f3a':INK,L*3,-26,g?4.6:2.6,g?5:1.4);R('#f0eee2',8,-20,11,14,1);Ln(INK,1,10,-15,17,-15);Ln(INK,1,10,-11,17,-11)},
 holl(m,t,L){feet('#2b2c4d',m,12,-2,t);El('#3f4272',0,-25,27,25);El('#565a94',-6,-31,17,13);El('#12132a',L*2,-20,14,14);El('#272a52',L*2,-19,9,9);btn(L*5-9,-37,3.4,'#c9ccff');btn(L*5+9,-37,3.4,'#c9ccff');stitch('#c9ccff88',-16,-7,6,6.4,0);if(m.named){R('#c9ccff',-13,-54,26,4,1);R('#c9ccff',-8,-64,16,12,2)}},
 jing(m,t,L){const b=Math.abs(Math.sin(t*12))*7;El('#ffb21e',0,-15-b,14,14);El('#ffe078',-4,-19-b,8,7);P('#d23f5b',-10,-25-b,10,-25-b,L*-8,-41-b);El('#fff',L*-8,-41-b,4);eyes(m,L*4,-15-b,4.4,2.8);Arc(INK,2,L*4,-11-b,4,.3,2.8);for(const s of[-1,1])El('#fff3b0',s*15,-8-b,3.4)}
};
const BART=[
 (m,t,L)=>{/* Old Mumble: a pillow hound */for(const s of[-1,1]){El('#7d5a86',s*24,-3,12,7);El('#7d5a86',s*12,2,11,6)}El('#a57fb0',0,-32,46,36);El('#bd9ac8',-10,-42,30,20);R('#e9d7c0',-26,-18,26,15,4);stitch('#8a6a92',-24,-18,5,6,0);const b=m.asleep?Math.sin(t*1.4)*2:0;at(L*12,-52+b,0,1,1,()=>{El('#bd9ac8',0,0,27,22);El('#7d5a86',-24,4,9,18,.35);El('#7d5a86',24,4,9,18,-.35);El('#ead8ef',0,9,16,11);El(INK,0,4,6,4);eyes(m,0,-5,11,4.4);if(m.busy>0&&!m.asleep){P('#fff',-9,14,-3,14,-6,20);P('#fff',9,14,3,14,6,20)}})},
 (m,t,L)=>{/* The Kettle King */for(const s of[-1,1]){for(let i=0;i<3;i++)Ln('#a8482f',6,s*30,-16,s*(48+i*4),-8+i*7+Math.sin(t*7+i)*3);at(s*50,-34+Math.sin(t*3+s)*4,s*.3,1,1,()=>{El('#d9623f',0,0,15,13);P('#d9623f',-4,-8,-12*s-4,-24,4,-14);P('#f28f64',4,-8,12*s+2,-22,0,-12)})}El('#4d7f9f',0,-34,42,34);El('#6fa8c9',-10,-44,26,18);R('#38607a',-42,-26,84,8,4);P('#4d7f9f',30,-44,58,-70,50,-76,20,-58);El('#38607a',0,-66,22,7);El('#ffd23e',0,-74,7);P('#ffd23e',-20,-68,-24,-92,-10,-80,0,-96,10,-80,24,-92,20,-68);eyes(m,L*8,-42,12,5);if(m.busy>0)for(let i=0;i<3;i++)El('#ffffffaa',58+i*5,-80-i*11-(t*30%10),6+i*3)},
 (m,t,L)=>{/* Prism Mantis */for(const s of[-1,1])for(let i=0;i<2;i++)Ln('#3f9aa8',4,s*10,-20,s*(28+i*10),-26+i*8,s*(36+i*8),0);P('#5cc4d0',-15,-14,15,-14,10,-62,-10,-62);P('#a6f0f4',-15,-14,-2,-14,-3,-62,-10,-62);for(const s of[-1,1]){const a=m.busy>0?-.5:0;at(s*14,-50,s*(.5+a),1,1,()=>{Ln('#3f9aa8',6,0,0,s*22,-20);P('#ffb7e2',s*20,-26,s*32,-18,s*38,24,s*28,2);P('#fff',s*20,-26,s*26,-18,s*38,24)})}P('#7fe0e6',L*4-22,-78,L*4+22,-78,L*4,-52);P('#d6ffff',L*4-22,-78,L*4,-78,L*4,-52);El('#fff',L*5-14,-76,8);El('#fff',L*5+14,-76,8);eyes(m,L*7,-76,14,4);Ln('#3f9aa8',2,-6,-80,-16,-100);Ln('#3f9aa8',2,6,-80,16,-100)},
 (m,t,L)=>{/* Mother Mildew */const w=Math.sin(t*2)*3;F('#cdbfe0',()=>{x.moveTo(-34,2);x.quadraticCurveTo(-26,-44,-14,-50);x.lineTo(14,-50);x.quadraticCurveTo(26,-44,34,2);x.closePath()});for(let i=0;i<5;i++)El(i%2?'#b7a5d0':'#cdbfe0',-28+i*14,1,9,6);F('#4a7f62',()=>{x.ellipse(0,-50,60+w,38,0,PI,0);x.quadraticCurveTo(0,-34,-60-w,-50)});F('#64a47d',()=>{x.ellipse(-8,-54,44,26,0,PI,0);x.closePath()});for(const[a,b,c]of[[-34,-62,7],[-8,-74,9],[22,-66,6],[42,-56,5]])El('#e6f7c8',a,b,c,c*.8);eyes(m,L*6,-34,11,4.6);Arc(INK,2.6,L*6,-24,7,PI+.3,-.3);for(const s of[-1,1]){Ln('#cdbfe0',7,s*24,-28,s*40,-14+Math.sin(t*3+s)*5);El('#ffd23e',s*42,-18+Math.sin(t*3+s)*5,4,6)}},
 (m,t,L)=>{/* The Stopped Clock */P('#4d5f86',-38,2,38,2,30,-20,-30,-20);R('#6a80ad',-34,-92,68,74,8);R('#8ba3cf',-34,-92,22,74,8);P('#4d5f86',-42,-90,42,-90,0,-122);El('#ffd23e',0,-118,6);El('#33425f',0,-58,29);El('#fbf6e4',0,-58,25);for(let i=0;i<12;i++){const a=i*PI/6;El(INK,Math.cos(a)*21,-58+Math.sin(a)*21,1.7)}const a=m.busy>0?t*5:m.asleep?-1.2:Math.sin(t*2)*.4-1.2;eyes(m,L*4,-64,8,3.4);Ln(INK,3.4,0,-54,Math.cos(a)*18,-54+Math.sin(a)*18);Ln('#e2574c',2.4,0,-54,Math.cos(a*.3+2)*13,-54+Math.sin(a*.3+2)*13);El('#ffd23e',Math.sin(t*2.4)*10,-14,7)},
 (m,t,L)=>{/* Foreman Dross */R('#2b2326',-32,-12,22,16,5);R('#2b2326',10,-12,22,16,5);R('#5d4c4c',-42,-74,84,66,16);R('#786363',-38,-74,44,54,14);R('#2a1512',-22,-42,44,22,6);for(let i=0;i<6;i++)P(i%2?'#ffd23e':'#ff7a22',-21+i*7,-21,-14+i*7,-21,-17+i*7,-38+Math.sin(t*12+i*2)*4);El('#ffb03a',0,-76,32,9);R('#ffb03a',-22,-98,44,24,11);R('#fff4dd',-5,-98,10,20,3);eyes(m,L*7,-58,13,5);for(const s of[-1,1]){Ln('#5d4c4c',11,s*42,-54,s*58,-32+(m.busy>0?-22:0));at(s*62,-26+(m.busy>0?-34:0),s*.3,1,1,()=>{R('#8d91a8',-14,-13,28,24,4);R('#b9bed3',-14,-13,28,8,4)})}},
 (m,t,L)=>{/* The Long Rest */const f=Math.sin(t*1.6)*4;F('#181a38',()=>{x.moveTo(-54,6);x.quadraticCurveTo(-60,-96+f,0,-104+f);x.quadraticCurveTo(60,-96+f,54,6);for(let i=0;i<8;i++)x.lineTo(46-i*13,i%2?6:-7)});F('#2b2e5c',()=>{x.moveTo(-44,-6);x.quadraticCurveTo(-50,-88+f,-6,-96+f);x.quadraticCurveTo(-30,-60,-22,-6);x.closePath()});El('#e9e8ff',L*5,-62+f,25,27);const o=m.ph||0;eyes(m,L*8,-66+f,10,4.6);El(INK,L*8,-50+f,4+o*2,3+o*3);for(let i=0;i<8;i++){const a=t*.7+i*TAU/8,X=Math.cos(a)*62,Y=-54+Math.sin(a)*20+f;at(X,Y,a,1,1,()=>{R('#c9ccff',-6,-2,12,2.6,1);R('#c9ccff',-3.4,.4,6.8,4,1)})}}
];
/* ---------- Hero: a small creature with tuning-fork ears ---------- */
function hero(h,t){/* h:{face,run,vx,mood,inst,swg,sa,air,low} */
  const b=h.run?Math.sin(h.run)*3.4:0,by=h.run?-Math.abs(Math.sin(h.run))*3:Math.sin(t*2.4)*.8,L=h.face,up=h.up;
  El('#3d6b74',-6,-2+Math.min(0,b),5.4,4);El('#3d6b74',6,-2-Math.max(0,b),5.4,4);
  const ring=Math.sin(t*40)*(h.swg>0?2.2:0);
  at(0,-28+by,-L*.08,1,1,()=>{for(const s of[-1,1]){Cv('#b5791b',5.4,s*4,0,s*11,-4,s*9+ring,-22);Cv('#ffcf4a',3.4,s*4,0,s*10.4,-4,s*8.4+ring,-22);El('#ffe9a8',s*9+ring,-22,3)}});
  if(!up)tail();
  El(INK,0,-16+by,15.4,16);El('#59b5b0',0,-16+by,13.6,14.4);El('#7fd6cb',-3,-20+by,9,8.4);
  if(!up){El('#fff1d6',L*4,-17+by,9.6,8.6);const e=L*5.4,k=h.mood;
    if(k==='blink'){Ln(INK,2.2,e-6,-18+by,e-2,-18+by);Ln(INK,2.2,e+2,-18+by,e+6,-18+by)}
    else if(k==='hurt'){Ln(INK,2.2,e-6,-20+by,e-2.6,-18+by,e-6,-16+by);Ln(INK,2.2,e+6,-20+by,e+2.6,-18+by,e+6,-16+by)}
    else if(k==='joy'){Arc(INK,2.2,e-4,-17+by,2.8,PI,0);Arc(INK,2.2,e+4,-17+by,2.8,PI,0)}
    else if(k==='sleep'){Cv(INK,2,e-6,-18+by,e-4,-16+by,e-2,-18+by);Cv(INK,2,e+2,-18+by,e+4,-16+by,e+6,-18+by)}
    else{El(INK,e-4,-18+by,2.4,3.2);El(INK,e+4,-18+by,2.4,3.2);El('#fff',e-4.8,-19.4+by,.9);El('#fff',e+3.2,-19.4+by,.9);if(k==='grit'){Ln(INK,1.8,e-7,-23.4+by,e-2,-22+by);Ln(INK,1.8,e+7,-23.4+by,e+2,-22+by)}}
    El('#ff9a86',e-8,-14+by,2,1.4);El('#ff9a86',e+8,-14+by,2,1.4);
    if(k==='joy'||k==='sing')El('#a33a3a',e,-12.4+by,2.6,k==='sing'?3.4:2.4);else if(k==='hurt')El('#a33a3a',e,-12+by,2,1.6);else Arc(INK,1.6,e,-13.6+by,2.2,.3,2.8)}
  R('#e8503f',-11,-10+by,22,5.4,2.6);R('#ff7a62',-10,-10+by,12,2.4,1.2);if(up)tail();
  function tail(){const w=Math.sin(t*(h.run?11:3))*3;P('#e8503f',-L*8,-9+by,-L*(h.run?27:17)-2,-6+by+w,-L*(h.run?25:15),by+w)}
  if(h.inst){const s=h.swg>0?h.swg/.2:0,a=h.sa||0,cx=Math.cos(a),sy=Math.sin(a),k=s>0?1:.55,X=s>0?cx*20:L>=0?13:-13,Y=(s>0?-15+sy*16:-8)+by;at(X,Y,s>0?a*.15+s*.9*(cx<0?-1:1):.2*L,.62*(1+s*.35),.62*(1+s*.35),IART[h.inst])}
}
/* ---------- People ---------- */
const FOLK={
 Bettle(t){/* snail */El('#d9b98a',2,-5,17,6);El('#a8623e',-4,-15,13);El('#cf8658',-5,-17,9);Arc('#8a4c2e',2.4,-4,-15,6,0,5);Ln('#d9b98a',5,14,-6,16,-19);El('#e9cfa4',16,-21,7);btn(18,-22,1.9);btn(13,-22,1.9);R('#5b7fc7',9,-31,14,5,2)},
 Quill(t){Ln('#e08a3a',2,-3,0,-3,-12);Ln('#e08a3a',2,3,0,3,-12);El('#7b8ea8',0,-20,11,12);Ln('#7b8ea8',5,5,-26,7,-42+Math.sin(t*2));El('#8fa3bd',8,-44,7);P('#e0a03a',13,-46,28,-42,13,-41);btn(9,-45,2);R('#26406b',0,-52,15,5,2)},
 Sef(t){R('#c98a5a',-10,-22,20,22,7);El('#f0d2b0',0,-27,10);P('#fff6e6',-15,-28,15,-28,0,-42);btn(-3,-26,1.9);btn(4,-26,1.9);Ln('#6b4a32',3,13,0,13,-36);P('#8d91a8',4,-34,22,-34,13,-39)},
 'Dom Grub'(t){El('#6b4d3a',0,-14,14,16);P('#3b2b52',-15,0,15,0,10,-20,-10,-20);El('#8a6750',0,-24,10,9);El('#ffb7b0',0,-21,4,3);Ln(INK,1.8,-6,-26,-3,-26);Ln(INK,1.8,3,-26,6,-26);R('#fff4dd',14,-14,5,12,1);P('#ffb03a',14,-15,19,-15,16.5,-23+Math.sin(t*9)*2)},
 Ilka(t){R('#a33f58',-11,-22,22,22,8);El('#f0d2b0',0,-28,9);El('#fff',0,-20,12,5);F('#a33f58',()=>{x.arc(0,-30,10.5,PI,0);x.closePath()});El('#fff',0,-41,4);btn(-3,-27,1.9);btn(4,-27,1.9);El('#ffd23e',15,-12+Math.sin(t*3)*2,5)},
 Rusk(t){R('#4f6b8a',-14,-24,28,24,6);R('#c96f3a',-9,-18,18,18,3);El('#b98a68',0,-30,11,10);R('#ffb03a',-12,-42,24,8,5);btn(-4,-31,2);btn(4,-31,2);R('#6b3d2a',-7,-26,14,4,2)},
 'Your echo'(t){x.globalAlpha=.6+Math.sin(t*2)*.12;W='#c9ccff';hero({face:-1,run:0,mood:''},t);W=null;x.globalAlpha=1;btn(-9,-18,2.2);btn(-2,-18,2.2)},
 Madge(t){R('#6b8a4f',-11,-23,22,23,7);El('#f0c9a0',0,-29,10);El('#e9e4da',0,-37,11,6);El('#e9e4da',8,-41,5);Arc('#5a4632',2,-4,-28,3.6,0,7);Arc('#5a4632',2,4,-28,3.6,0,7);btn(-4,-28,1.6);btn(4,-28,1.6);R('#c96f3a',-9,-14,18,12,2)},
 Oswin(t){R('#2f5f8a',-10,-24,20,24,6);El('#caa27a',0,-30,9);R('#2f5f8a',-11,-41,22,7,3);R('#ffcf4a',-11,-36,22,3);btn(-3,-29,1.8);btn(4,-29,1.8);Cv('#5a4632',3,-5,-25,0,-22,6,-25)}
};
const BUSK=['#e58a3a','#4f8fd0','#d85f8a','#6fae52','#c94f3a','#e0b53a','#8a7be0'];
function busker(i,t,mv,f){const c=BUSK[i],b=mv?-Math.abs(Math.sin(t*10))*3:0;El(INK,-5,-2,4,3);El(INK,5,-2,4,3);R(c,-10,-22+b,20,20,8);El('#f2d5b0',0,-26+b,9.6);El(c,0,-34+b,13,4);R(c,-7,-42+b,14,9,3);btn(-3+(f<0?-2:2),-26+b,1.9);btn(4+(f<0?-2:2),-26+b,1.9);at(8,-12+b,.5+Math.sin(t*8)*.1,.5,.5,IART[IDS[(i*3+1)%13]])}

/* ---------- Places ---------- */
const PAL=[
 {v:'#3f9f9c',v2:'#5cb7b0',g:'#79bf58',g2:'#8ccd68',p:'#e8d195',c:'#8a5f3d',c2:'#6e4a30',e:'#5fa247'},
 {v:'#2c6b9e',v2:'#3f83b5',g:'#c89a64',g2:'#d6aa73',p:'#ad7c4d',c:'#6d4a33',c2:'#523626',e:'#ecc88f'},
 {v:'#ef9f80',v2:'#f7b596',g:'#f1e4cf',g2:'#fbf2e2',p:'#c3e6e2',c:'#cc8a76',c2:'#ad6c5e',e:'#fffdf4'},
 {v:'#1f1733',v2:'#2c2147',g:'#5b4976',g2:'#695686',p:'#836d9b',c:'#3d2d57',c2:'#2d2042',e:'#79c79a'},
 {v:'#5682b5',v2:'#6d97c6',g:'#c9deef',g2:'#dcebf7',p:'#a6c1da',c:'#60789a',c2:'#4b6080',e:'#ffffff'},
 {v:'#5c1d12',v2:'#d9531e',g:'#6b5651',g2:'#7a645e',p:'#94796b',c:'#33211f',c2:'#231514',e:'#b0907c'},
 {v:'#0e0f20',v2:'#1b1d3a',g:'#3c3f66',g2:'#484b78',p:'#5d6092',c:'#1f2040',c2:'#15162e',e:'#a7a9e6'},
 {v:'#2a1238',v2:'#3d1c4e',g:'#a8623f',g2:'#b87049',p:'#c98053',c:'#58283a',c2:'#3f1b2b',e:'#ffd76a'}
];
const PROPS=[
 {tree(v){R('#7a5236',-6,-24,12,26,4);El('#3f8a45',0,-46,30,27);El('#56a653',-8,-54,21,17);El('#74c063',-12,-60,11,8);if(v>.6)for(const[a,b]of[[8,-40],[-14,-38],[14,-56]])El('#ff8a6a',a,b,3.6)},bush(v){El('#3f8a45',-9,-9,15,12);El('#56a653',8,-10,15,13);El('#74c063',4,-15,8,6);if(v>.5){El('#fff',-8,-12,3);El('#fff',10,-14,3)}},reed(v){for(let i=0;i<4;i++){Cv('#4d8f4a',3,i*5-8,0,i*6-10,-18,i*8-14,-30-i*3%7);El('#8a5a34',i*8-14,-31-i*3%7,2.8,6)}},stone(v){El('#8c97a0',0,-7,17,11);El('#a9b4bb',-4,-10,10,6)}},
 {crate(v){R('#8a5d38',-17,-30,34,31,3);R('#b07c4c',-14,-27,28,25,2);Ln('#8a5d38',4,-13,-26,13,-4);if(v>.5){R('#8a5d38',-12,-54,26,25,3);R('#c48f5a',-9,-51,20,19,2)}},lamp(v){R('#3b4658',-3,-62,6,63,2);R('#3b4658',-9,-3,18,5,2);R('#ffe39a',-7,-76,14,15,4);P('#3b4658',-10,-76,10,-76,0,-86)},barrel(v){R('#9a5b38',-13,-30,26,31,7);R('#c27a4c',-10,-30,11,31,5);R('#4f5b6e',-14,-23,28,4);R('#4f5b6e',-14,-9,28,4)},boat(v){P('#d85a48',-30,-16,30,-16,20,2,-20,2);P('#fff4dd',-30,-16,30,-16,27,-11,-27,-11);R('#7a5236',-2,-56,4,42);P('#fff4dd',4,-54,26,-22,4,-22)}},
 {shard(v){P('#7fd0d6',-14,1,-4,-52,8,1);P('#c9fbfa',-14,1,-4,-52,-3,1);P('#8fdde0',2,1,16,-34,20,1);P('#e3ffff',2,1,16,-34,10,1)},pillar(v){for(let i=0;i<3;i++){El(i%2?'#e7d3bd':'#f8ecda',0,-6-i*15,18-i*4,11);El('#fffaf0',-4,-9-i*15,9-i*2,5)}},cact(v){R('#5aa787',-7,-46,14,47,7);R('#5aa787',-22,-32,9,20,4.5);R('#5aa787',-22,-18,18,8,4);R('#5aa787',13,-38,9,20,4.5);R('#5aa787',4,-24,18,8,4);R('#80c6a4',-4,-44,4,42,2);El('#ff7fa0',0,-47,5,4)},rock(v){P('#cf9a80',-22,1,-12,-20,6,-26,22,1);P('#e6b89c',-22,1,-12,-20,-2,-4)}},
 {shroom(v){R('#d9cbe6',-8,-34,16,36,6);R('#efe5f7',-6,-34,6,36,3);const c=v>.5?'#3f9f97':'#c95b86',d=v>.5?'#62c4b6':'#e581a6';F(c,()=>{x.ellipse(0,-34,32,24,0,PI,0);x.quadraticCurveTo(0,-24,-32,-34)});F(d,()=>{x.ellipse(-6,-38,20,14,0,PI,0);x.closePath()});El('#fff6dd',-12,-46,4);El('#fff6dd',10,-48,5);El('#fff6dd',18,-39,3)},cand(v){for(const[a,h]of[[-9,20],[2,32],[12,15]]){R('#f3e6c6',a-4,-h,8,h+1,2);El('#ffb03a',a,-h-7,3.6,6);El('#ffef9e',a,-h-5,1.8,3)}},moss(v){El('#4f8f6c',0,-5,20,9);El('#79c79a',-4,-8,12,5)},root(v){Cv('#4a3560',9,-24,2,-4,-44,24,1);Cv('#5f467a',4,-22,0,-4,-40,20,-2)}},
 {pine(v){R('#5a4632',-4,-12,8,14,2);for(let i=0;i<3;i++){P('#3f6f7c',-24+i*6,-10-i*17,24-i*6,-10-i*17,0,-40-i*17);P('#fff',-15+i*4,-22-i*17,10-i*3,-24-i*17,0,-40-i*17)}},chim(v){R('#8a5a58',-13,-40,26,41,2);R('#a97370',-13,-40,11,41,2);R('#fff',-16,-46,32,9,4)},drift(v){El('#fff',0,-5,24,10);El('#e3f0fb',6,-3,16,6)},bell(v){R('#5a4632',-20,-52,5,53,2);R('#5a4632',15,-52,5,53,2);R('#5a4632',-24,-56,48,6,2);P('#d6a53a',-6,-48,6,-48,14,-22,-14,-22);El('#8f5f0c',0,-19,3.4)}},
 {pipe(v){R('#8c5a3c',-8,-58,16,59,3);R('#b87850',-6,-58,6,59,2);R('#6b4129',-12,-62,24,9,3);R('#6b4129',-11,-26,22,6,2);El('#e9d9cc88',2,-72,9,7)},gear(v){for(let i=0;i<8;i++)at(0,-22,i*PI/4,1,1,()=>R('#7d8197',-5,-27,10,12,2));El('#7d8197',0,-22,20);El('#a3a8bd',-3,-25,13);El('#33211f',0,-22,6)},coal(v){El('#241a1c',-8,-6,16,10);El('#30262a',8,-8,15,12);El('#ff7a22',2,-8,4,3);El('#ffd23e',-9,-6,2.6,2)},hook(v){Ln('#4a3a38',5,0,1,0,-74);Ln('#4a3a38',5,0,-74,26,-74);Ln('#ffb03a',3,26,-74,26,-52);Arc('#ffb03a',4,22,-48,6,-.8,2.4)}},
 {stand(v){Ln('#8d90c8',3,0,1,0,-36);Ln('#8d90c8',3,-10,1,0,-10,10,1);P('#b9bbee',-18,-58,18,-58,14,-34,-14,-34);for(let i=0;i<3;i++)Ln('#5d6092',1.4,-12,-52+i*6,12,-52+i*6)},curl(v){Arc('#6a6da6',7,0,-40,18,-2.6,2.4);Arc('#8d90c8',3.4,0,-40,18,-2.4,1);Ln('#6a6da6',7,-14,-28,-2,1)},slab(v){P('#2a2c50',-16,1,-12,-60,10,-66,16,1);P('#52558c',-16,1,-12,-60,-2,-62,-2,1)},orb(v){El('#a7a9e655',0,-26,15);El('#c9ccff',0,-26,8);El('#fff',-2,-28,3);El('#0004',0,0,9,3)}},
 {spot(v){Ln('#2a1238',5,0,1,0,-54);at(0,-58,v>.5?.6:-.6,1,1,()=>{R('#3f1b2b',-10,-9,20,18,4);El('#ffef9e',v>.5?11:-11,0,4,9)})},seat(v){for(let i=0;i<3;i++){R('#7a2540',-24+i*17,-24,14,25,5);R('#a83a58',-24+i*17,-10,14,9,3)}}}
];
/* ---------- Sound: everything is synthesised, and nothing breaks if the browser refuses ---------- */
const AU={c:null,out:null,mus:null,on(){if(this.c){if(this.c.state==='suspended')this.c.resume().catch(()=>{});return}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C(),l=c.createDynamicsCompressor();this.out=c.createGain();this.out.gain.value=s.G.set.mute?0:.5;this.mus=c.createGain();this.mus.gain.value=.5;this.mus.connect(this.out);this.out.connect(l);l.connect(c.destination);const n=c.sampleRate*.5|0,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}catch(e){this.c=null}},
 tone(f,o={}){const c=this.c;if(!c||s.G.set.mute)return;try{const t=(o.at||c.currentTime)+(o.w||0),d=o.d||.18,g=c.createGain(),q=c.createOscillator();q.type=o.t||'triangle';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.g||.14,t+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,t+d);q.connect(g);let last=g;if(o.lp){const p=c.createBiquadFilter();p.type='lowpass';p.frequency.value=o.lp;g.connect(p);last=p}last.connect(o.m?this.mus:this.out);q.start(t);q.stop(t+d+.02)}catch(e){}},
 noise(d,o={}){const c=this.c;if(!c||s.G.set.mute)return;try{const t=(o.at||c.currentTime)+(o.w||0),b=c.createBufferSource(),g=c.createGain(),p=c.createBiquadFilter();b.buffer=this.nb;b.loop=true;p.type=o.t||'lowpass';p.frequency.setValueAtTime(o.f||900,t);if(o.to)p.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(o.g||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);b.connect(p);p.connect(g);g.connect(o.m?this.mus:this.out);b.start(t);b.stop(t+d+.02)}catch(e){}}};
const SCALE=[[0,2,4,7,9],[0,2,4,7,9],[0,3,5,7,10],[0,2,3,7,8],[0,2,4,7,11],[0,3,5,6,10],[0,2,3,7,10],[0,2,4,7,9]],ROOT=[261.6,293.7,246.9,220,329.6,196,233.1,261.6];
const nt=i=>{const S=SCALE[s.area],n=S.length,o=Math.floor(i/n);return ROOT[s.area]*Math.pow(2,(S[((i%n)+n)%n]+12*o)/12)};
let voxT=0,mel=0,lastHit=0;
const VOX={sticks:n=>{AU.tone(nt(n)*2,{t:'square',d:.06,g:.05,lp:2600});AU.noise(.05,{f:2400,g:.08,t:'bandpass'})},drum:n=>{AU.tone(130,{to:46,d:.28,t:'sine',g:.4});AU.tone(nt(n),{d:.12,g:.05})},flute:n=>AU.tone(nt(n)*2,{t:'sine',d:.22,g:.12,a:.02}),horn:n=>AU.tone(nt(n)/2,{t:'sawtooth',d:.24,g:.12,lp:1500,a:.02}),harp:n=>AU.tone(nt(n),{t:'triangle',d:.5,g:.17}),bells:n=>{AU.tone(nt(n)*4,{t:'sine',d:.45,g:.06});AU.tone(nt(n)*2,{t:'sine',d:.3,g:.05})},squeeze:n=>{AU.tone(nt(n),{t:'sawtooth',d:.26,g:.05,lp:1800,a:.04});AU.tone(nt(n+2),{t:'sawtooth',d:.26,g:.04,lp:1800,a:.04})},pipes:n=>AU.tone(nt(n)/2,{t:'square',d:.4,g:.05,lp:900,a:.05}),fiddle:n=>AU.tone(nt(n)*2,{t:'sawtooth',d:.12,g:.06,lp:3000,a:.015}),gong:n=>{AU.tone(nt(0)/2,{t:'sine',d:.8,g:.2});AU.tone(nt(0)*1.41,{t:'sine',d:.5,g:.05})},box:n=>AU.tone(nt(n)*4,{t:'sine',d:.4,g:.09}),glass:n=>AU.tone(nt(n)*2,{t:'sine',d:.3,g:.05,a:.08}),wire:n=>AU.tone(nt(n)*2,{t:'sawtooth',to:nt(n),d:.16,g:.06,lp:3200}),rest:n=>{AU.tone(70,{t:'sine',to:40,d:.35,g:.3});AU.tone(nt(n)*3,{t:'sine',d:.1,g:.03})}};
const fan=(a,g=.13,t='triangle',step=.07,d=.3)=>a.forEach((n,i)=>AU.tone(nt(n),{w:i*step,d,g,t}));
/* The music grows: each quest on an island adds a layer, and waking its boss brings back the whole tune. */
const MU={next:0,i:0,run(){const c=AU.c;if(!c||s.G.set.mute||c.state!=='running'){this.next=0;return}if(!this.next||this.next<c.currentTime-.5)this.next=c.currentTime+.05;const b=s.fight?.145:.175;let k=0;while(this.next<c.currentTime+.14&&k++<8){this.beat(this.i++,this.next);this.next+=b}},
 beat(i,t){const a=s.area,q=s.stage?7:Math.min(7,s.G.aq[a][0]+(s.G.bk[a]?7:0)),f=!!s.fight,st=i%16,bar=(i>>4)%4,ch=[0,3,1,4][bar],lay=f?7:q;if(paused&&!scene)return;
  if(st%8===0||f&&st%4===0)AU.tone(95,{t:'sine',to:44,d:.18,g:.2,at:t,m:1});if(lay>=1&&st%4===2)AU.noise(.04,{t:'highpass',f:6000,g:.035,at:t,m:1});if(lay>=2&&(st===0||st===6||st===10))AU.tone(nt(ch)/4*(f&&st===6?1.5:1),{t:'triangle',d:.3,g:.2,at:t,m:1});
  if(lay>=3&&st%8===4)AU.noise(.1,{t:'bandpass',f:1700,g:.07,at:t,m:1});if(lay>=4&&st%4===0)AU.tone(nt(ch+2),{t:'sine',d:.32,g:.05,at:t,m:1});if(lay>=5&&hash(i%64,a*7+3)<(f?.6:.42))AU.tone(nt(ch+[0,1,2,4,5][hash(i%64,a+91)*5|0]),{t:'triangle',d:.26,g:.075,at:t,m:1});if(lay>=7&&st%8===0)for(const n of[0,2,4])AU.tone(nt(ch+n)/2,{t:'sawtooth',d:.9,g:.016,lp:900,a:.12,at:t,m:1});if(f&&s.area>3&&st%2===1)AU.tone(nt(ch)/2,{t:'square',d:.07,g:.02,at:t,m:1,lp:1200})}};

/* ---------- Saving ---------- */
const KEY='wake-the-quiet-save-v1';let canSave=true;
function load(){try{const r=localStorage.getItem(KEY);return r?mend(JSON.parse(r)):null}catch(e){return null}}
let saveT=0,wiped=false;
function save(){saveT=6;if(wiped)return;try{s.G.last=Date.now();localStorage.setItem(KEY,JSON.stringify(Object.assign({},s.G,{coins:s.G.coins+pending(s)})))}catch(e){canSave=false}}

/* ---------- View state ---------- */
const stage=$('stage'),cv=$('c'),X=cv.getContext('2d'),calmQ=matchMedia('(prefers-reduced-motion:reduce)');let calm=calmQ.matches;calmQ.addEventListener&&calmQ.addEventListener('change',e=>calm=e.matches);
const old=load();const s=fresh(old);
let wide=false,baseW=420,VB=null,cw=375,ch=812,dpr=1,vw=420,zoom=1,U=1,cam={x:0,y:0},shake=0,hold=0,parts=[],fxs=[],nums=[],stick=null,keys={},inq={},paused=null,scene=null,sceneT=0,clock=0,pace=0,face=1,sq=0,mood='',moodT=0,lastIn=0,colK=1,bloom=null,said='',saidT=0,coinShow=s.G.coins,dispStreak=0,slowV=0,last=0,acc=0,sizeKey='',hintT=0,hintNow='',warned=0;
const satOf=()=>{const a=s.area;return s.A.stage||s.G.bk[a]?1:Math.min(.94,(s.area?.4:.52)+(s.area?.54:.42)*s.G.aq[a][0]/s.A.Q.length)};
colK=satOf();
function size(){const w=Page.innerWidth,h=Page.innerHeight,k=w+'x'+h+'x'+devicePixelRatio;if(k===sizeKey)return;sizeKey=k;/* Phones get an upright view; anything wider sees more of the island instead of empty sides. */
  wide=w>h*.62;cw=wide?Math.min(w,h*2):w;ch=h;dpr=Math.min(devicePixelRatio||1,wide?1.5:2);baseW=wide?Math.max(420,(h<520?460:640)*cw/ch):420;vw=baseW;stage.classList.toggle('wide',wide&&h>=520);stage.style.width=cw+'px';cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);chunks.clear();sprites.clear()}
const CH=330,chunks=new Map(),sprites=new Map();let props=[],folk=[];
/* Scenery just outside and along the edge of every clearing, placed the same way each visit. */
function dress(){props=[];const M=s.M,a=s.area,ks=Object.keys(PROPS[a]);const ok=(X,Y,r)=>{for(const n of M.N)if(hyp(X-n.x,Y-n.y)<n.r-r)return false;for(const l of M.L)if(segd(X,Y,M.N[l.a],M.N[l.b]).d<l.w/2+8)return false;return true};
  M.N.forEach((n,i)=>{const c=Math.round(n.r/13);for(let k=0;k<c;k++){const h=hash(i*97+k,a+5),w=k/c*TAU+h*.3,d=n.r-4+h*8,X=n.x+Math.cos(w)*d,Y=n.y+Math.sin(w)*d;if(hash(k*31+i,a)<.42||!ok(X,Y,22))continue;props.push({x:X,y:Y,k:ks[hash(k*7+i*3,a+1)*ks.length|0],v:hash(k,i+a*9),s:.8+h*.35})}});
  props.sort((p,q)=>p.y-q.y);folk=[];if(M.camp>=0){const c=M.N[M.camp];folk=[{n:s.A.Q[0].who,x:c.x,y:c.y-86},{n:'Madge',x:c.x-92,y:c.y-14,act:'shop',lab:'See the stall'},{n:'Oswin',x:c.x+104,y:c.y-30,act:'map',lab:'Ride the tram'}]}}
function trace(M,g,kind){x.beginPath();for(const n of M.N){x.moveTo(n.x+n.r+g,n.y);x.arc(n.x,n.y,Math.max(1,n.r+g),0,TAU)}x.fill();x.lineCap='round';for(const l of M.L){const A=M.N[l.a],B=M.N[l.b],w=l.w+g*2;if(w<=2)continue;x.lineWidth=w;x.beginPath();x.moveTo(A.x,A.y);x.lineTo(B.x,B.y);x.stroke()}}
function buildChunk(cx,cy,k){const c=document.createElement('canvas'),sc=cw/baseW*dpr;c.width=c.height=Math.ceil(CH*sc)+2;const o=x,w=W;x=c.getContext('2d');W=null;x.setTransform(sc,0,0,sc,-cx*CH*sc,-cy*CH*sc);const p={};for(const q in PAL[s.area])p[q]=grey(PAL[s.area][q],k);const M=s.M,a=s.area,X0=cx*CH,Y0=cy*CH;
  x.fillStyle=p.v;x.fillRect(X0-2,Y0-2,CH+6,CH+6);
  for(let i=-1;i<5;i++)for(let j=-1;j<5;j++){const gx=Math.floor(X0/90)+i,gy=Math.floor(Y0/90)+j,h=hash(gx,gy*3+a),px=gx*90+h*70,py=gy*90+hash(gy,gx)*70;if(h<.4)continue;if(a===6||a===3){El(p.v2,px,py,h*7);El(p.v2,px+30,py+20,2)}else if(a===2||a===4){El(p.v2,px,py,34*h,9*h);El(p.v2,px+16,py-6*h,18*h,8*h)}else if(a===5)Cv(p.v2,3+h*3,px-20,py,px,py-9,px+24*h,py+4);else if(a===7)R(p.v2,px,py,50,5,2);else{Cv(p.v2,3,px-14,py,px-7,py-7,px,py);Cv(p.v2,3,px,py,px+7,py-7,px+14,py)}}
  const st=(col,g,dy)=>{x.save();x.translate(0,dy||0);x.fillStyle=x.strokeStyle=col;trace(M,g);x.restore()};
  st(mix(p.v,'#000000',.24),12,44);st(p.c2,11,30);st(p.c,11,16);st(p.e,11,0);st(p.g,0,0);
  st(mix(p.g,p.g2,.65),-26,-3);
  /* worn paths */x.strokeStyle=p.p;x.lineCap='round';for(const l of M.L){const A=M.N[l.a],B=M.N[l.b];x.lineWidth=l.w>80?46:26;x.beginPath();x.moveTo(A.x,A.y);const mx=(A.x+B.x)/2+(hash(l.a,l.b)-.5)*40,my=(A.y+B.y)/2+(hash(l.b,l.a)-.5)*40;x.quadraticCurveTo(mx,my,B.x,B.y);x.stroke()}
  for(const n of M.N)El(p.p,n.x,n.y,n.tag==='nook'?38:n.r*.5,n.tag==='nook'?32:n.r*.42);
  /* ground marks */for(let i=0;i<9;i++)for(let j=0;j<9;j++){const gx=Math.floor(X0/42)+i,gy=Math.floor(Y0/42)+j,h=hash(gx*3+a,gy),h2=hash(gy*5,gx+a);const px=gx*42+h*34,py=gy*42+h2*34;let ins=false;for(const n of M.N)if(hyp(px-n.x,py-n.y)<n.r-12)ins=true;if(!ins)for(const l of M.L)if(segd(px,py,M.N[l.a],M.N[l.b]).d<l.w/2-10)ins=true;if(!ins)continue;
    const dk=mix(p.g,p.c,.3),lt=mix(p.g2,'#ffffff',.35);if(a===0){if(h<.5){Cv(dk,2,px,py,px-2,py-7,px-5,py-9);Cv(dk,2,px,py,px+1,py-8,px+4,py-10)}else if(h>.9){for(let k2=0;k2<4;k2++)El(k?grey('#fff6dd',k):'#fff',px+Math.cos(k2*1.57)*3,py+Math.sin(k2*1.57)*3,2.3);El(grey('#ffc83e',k),px,py,2)}}
    else if(a===1){if(h<.6)R(mix(p.g,p.c,.22),px-20,py,34+h*30,2,1);if(h>.85){El(dk,px,py,1.8);El(dk,px+8,py,1.8)}}
    else if(a===2){if(h<.4)Ln(mix(p.g,p.c,.25),1.5,px,py,px+12,py+5,px+20,py-2);else if(h>.88)P(lt,px,py,px+5,py-9,px+10,py)}
    else if(a===3){if(h<.3)El(dk,px,py,7*h2+3,3);else if(h>.86){El(p.e,px,py-3,3);R(mix(p.e,'#ffffff',.5),px-1,py-2,2,5)}}
    else if(a===4){if(h<.4)Ln('#ffffff',2,px,py,px+15,py-5);else if(h>.86)El('#ffffff',px,py,9,4)}
    else if(a===5){if(h<.35)R(dk,px,py,22,2,1);else if(h>.85){El(dk,px,py,3);El(dk,px+14,py,3)}}
    else if(a===6){if(h<.3)El(dk,px,py,8*h2+2,3);else if(h>.88)Star(p.e,px,py,4,h*6,4,.3)}else R(mix(p.g,p.c,.35),px-30,py,64,2,1)}
  /* rings on the boss ground */const n=M.N[M.arena];if(n){x.globalAlpha=.55;Arc(mix(p.p,'#ffffff',.3),5,n.x,n.y,n.r-26,0,TAU);x.setLineDash([2,17]);Arc(mix(p.p,p.c,.4),7,n.x,n.y,n.r-40,0,TAU);x.setLineDash([]);x.globalAlpha=1}
  if(s.A.hz==='puddle')for(const h of M.hz){El(mix(p.g,p.v,.6),h.x,h.y+2,h.r+4,h.r*.8+4);El(p.v2,h.x,h.y,h.r,h.r*.8);El(mix(p.v2,'#ffffff',.4),h.x-h.r*.25,h.y-h.r*.25,h.r*.35,h.r*.14)}
  if(s.A.hz==='vent')for(const h of M.hz){El('#231514',h.x,h.y,30,24);for(let i=-2;i<3;i++)R(p.e,h.x+i*10-2,h.y-17,4,34,2)}
  x=o;W=w;return c}
const chKey=(a,b,k)=>s.area+'|'+a+'|'+b+'|'+k.toFixed(2);
function ground(k,l,t,r,b){const g=chunks,x0=Math.floor(l/CH),x1=Math.floor(r/CH),y0=Math.floor(t/CH),y1=Math.floor(b/CH);for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const q=chKey(i,j,k);let c=g.get(q);if(!c){c=buildChunk(i,j,k);g.set(q,c);if(g.size>(wide?56:26))g.delete(g.keys().next().value)}else{g.delete(q);g.set(q,c)}x.drawImage(c,i*CH,j*CH,CH+.8,CH+.8)}}
function sprite(k,v){const q=s.area+k+(v>.5?1:0)+colK.toFixed(2);let c=sprites.get(q);if(!c){c=document.createElement('canvas');const sc=cw/baseW*dpr;c.width=80*sc*1.1;c.height=110*sc*1.1;const o=x;x=c.getContext('2d');x.setTransform(sc*1.1,0,0,sc*1.1,40*sc*1.1,96*sc*1.1);tint=colK;PROPS[s.area][k](v);tint=1;x=o;if(sprites.size>40)sprites.clear();sprites.set(q,c)}return c}
/* ---------- Effects ---------- */
const part=(X,Y,o)=>{if(parts.length<(calm?70:210))parts.push(Object.assign({x:X,y:Y,vx:0,vy:0,t:.6,T:.6,r:4,c:'#fff',g:0,k:0},o))};
function burst(X,Y,n,cols,v,o={}){if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.35+Math.random()*.8),t=.35+Math.random()*.4;part(X,Y,Object.assign({vx:Math.cos(a)*q,vy:Math.sin(a)*q,t,T:t,r:2.5+Math.random()*4,c:cols[i%cols.length]},o))}}
const fx=(k,o)=>{if(fxs.length<46)fxs.push(Object.assign({k,t:0,T:.3},o))};
const num=(X,Y,t,c,z=16,o)=>{if(nums.length>26)nums.shift();nums.push(Object.assign({x:X,y:Y,s:t,c,z,t:0,vx:(Math.random()-.5)*36},o))};
const bump=v=>{if(!calm)shake=Math.max(shake,v)},stopF=v=>{if(!calm)hold=Math.max(hold,v)};
const fmt=v=>v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e4?(v/1e3).toFixed(v>=1e5?0:1)+'K':String(Math.round(v));
/* Notices wait their turn: never more than two at once, one in a boss fight, and none while a title is up. */
let nq=[],live=[],nGap=0;
function toast(h,c='',low=0,goal=0){if(nq.some(q=>q.h===h)||live.some(q=>q.h===h))return;if(goal){const g=nq.find(q=>q.goal);if(g){g.n++;g.goal+=goal;g.h='<b>'+g.n+' goals done.</b> +'+fmt(g.goal)+' brass';return}}if(nq.length>6)nq.splice(Math.max(0,nq.findIndex(q=>q.low)),1);nq.push({h,c,low,goal,n:1})}
function notices(dt){for(const q of live)if((q.t-=dt)<=0)q.el.remove();live=live.filter(q=>q.t>0);if((nGap-=dt)>0||banT>0||!nq.length)return;const f=!!s.fight,used=live.reduce((a,q)=>a+q.big,0);if(used>=(f?1:2))return;const i=nq.findIndex(q=>!(q.low&&f));if(i<0)return;const q=nq.splice(i,1)[0],d=document.createElement('div');d.className='toast '+q.c;d.innerHTML=q.h;$('toasts').appendChild(d);q.big=d.offsetHeight>42?2:1;if(q.big+used>2&&live.length){d.remove();nq.unshift(q);nGap=.3;return}q.el=d;q.t=2.5+(nq.length?0:.6);live.push(q);nGap=.35}
/* Hits close together add up into one number, so a crowd stays readable. */
function hitNum(X,Y,v,c,z,m){let b=null,bd=52,c0=0;for(const n of nums)if(n.hit&&n.t<.5){c0++;const d=n.m===m?0:hyp(n.x-X,n.y-Y);if(clock-n.b<.7&&d<bd){bd=d;b=n}}if(!b&&c0>=6){bd=1e9;for(const n of nums)if(n.hit&&n.t<.5){const d=hyp(n.x-X,n.y-Y);if(d<bd){bd=d;b=n}}}
  if(b){b.v+=v;b.s=fmt(b.v);if(clock-b.b<.7)b.t=Math.min(b.t,.14);if(z>b.z){b.z=z;b.c=c}return}num(X,Y,fmt(v),c,z,{hit:1,v,m,b:clock,vx:0})}
let banT=0;function banner(h,sub,t=1.7){const b=$('banner');b.innerHTML=h+(sub?'<small>'+sub+'</small>':'');b.hidden=false;b.className='';void b.offsetWidth;b.className='in';banT=t}
function events(){const p=s.p,ev=s.ev;s.ev=[];const ic=INST[s.G.eq].col;for(const e of ev)switch(e.k){
  case'hit':{const now=clock;if(now-lastHit>1.6)mel=0;lastHit=now;/* the bells and the beam never 'swing', so they sing when they touch */{const w=s.G.eq;if((w==='bells'||w==='glass')&&now-voxT>(w==='bells'?.17:.3)){voxT=now;mel=(mel+1)%15;VOX[w](Math.min(mel,12))}}hitNum(e.x,e.y-6,e.v,e.cr?'#ffdf4a':e.blk?'#b8c4d4':e.ab?'#c9f3ff':'#fff',e.cr?20:e.ab?17:15,e.m);if(!e.q||Math.random()<.3)burst(e.x,e.y+4,e.cr?3:1,[ic,'#fff'],e.cr?140:100);if(e.cr){AU.tone(nt(mel+5),{d:.15,g:.09,t:'square',lp:3000})}else if(e.blk)AU.tone(900,{d:.05,g:.05,t:'square'});break}
  case'auto':mel=(mel+1)%15;VOX[s.G.eq](Math.min(mel,12));sq=.5;break;
  case'arc':fx('arc',{x:p.x,y:p.y-8,a:e.a,r:e.r,h:e.h,c:ic,T:.17,thin:e.thin,f:p});break;
  case'spin':fx('ring',{x:p.x,y:p.y,r:e.r,c:ic,T:.2,f:p});AU.noise(.05,{f:2600,g:.09,t:'bandpass'});AU.tone(nt(e.i),{d:.08,g:.07,t:'square',lp:2500});break;
  case'ring':fx('ring',{x:e.x,y:e.y,r:e.r,c:ic,T:.3});break;
  case'suck':fx('suck',{x:e.x,y:e.y,r:e.r,c:ic,T:.26});break;
  case'gust':fx('ring',{x:e.x,y:e.y,r:e.r,c:'#d8ffe0',T:.35});AU.noise(.2,{f:700,to:1800,g:.06});break;
  case'cone':fx('cone',{x:p.x,y:p.y-6,a:e.a,r:e.r,h:e.h,c:ic,T:e.big?.36:.22});if(e.big){bump(.1);AU.tone(nt(0)/2,{t:'sawtooth',d:.6,g:.16,lp:1600});AU.tone(nt(2)/2,{t:'sawtooth',d:.6,g:.12,lp:1600})}break;
  case'line':fx('line',{x:e.x,y:e.y-6,a:e.a,r:e.len,w:e.w,c:ic,T:e.beam?.34:.2});if(e.beam){bump(.08);fan([0,2,4,7],.1,'triangle',.02,.5)}break;
  case'boom':fx('boom',{x:e.x,y:e.y,r:e.r,c:ic,T:.42,soft:e.soft});if(!e.soft){bump(.1);AU.tone(110,{to:38,d:.4,t:'sine',g:.34});AU.noise(.22,{f:900,g:.1})}else AU.tone(nt(4),{d:.4,t:'sine',g:.1});break;
  case'zap':fx('boom',{x:e.x,y:e.y,r:e.r,c:'#b9b6ff',T:.3,soft:1});AU.tone(1200,{to:200,d:.18,t:'sawtooth',g:.07,lp:3000});break;
  case'bolt':fx('bolt',{x:e.x,y:e.y-10,x2:e.x2,y2:e.y2-12,c:'#d6d4ff',T:.18,sd:Math.random()*99});break;
  case'pluck':fx('pluck',{x:e.x,y:e.y,r:e.r,c:ic,T:.32});AU.tone(nt(Math.random()*9|0),{d:.4,g:.1});break;
  case'void':fx('void',{x:e.x,y:e.y,r:e.r,T:e.big?.6:.3});if(e.big)bump(.35);break;
  case'stop':fx('void',{x:p.x,y:p.y,r:420,T:.7});AU.tone(400,{to:50,d:.7,t:'sine',g:.2});break;
  case'twirl':burst(e.x,e.y-14,2,['#ffb7cf','#e3caff'],70);break;
  case'wake':{const m=e.m,r=m.r;AU.tone(nt(Math.min(e.n,14)+3),{d:.22,g:.13});AU.noise(.09,{f:1400,g:.07});burst(e.x,e.y-12,m.mini?3:m.loud||m.named?18:6,['#fff','#f3ecff','#e6e0f2'],m.loud?210:140,{g:-30,k:2});const c=['#ff7a62','#ffcf4a','#7fd6cb','#8ec5ff','#d9a2ff'][m.id%5];part(e.x,e.y-16,{vx:(Math.random()-.5)*50,vy:-95,t:1.3,T:1.3,r:1,c,k:3});if(m.loud||m.gold||m.named){fx('boom',{x:e.x,y:e.y,r:85,c:m.gold?'#ffd23e':'#fff',T:.45});stopF(.07);bump(.2);if(m.gold){toast('<b>Golden '+m.D.n+'!</b> A pile of brass','gold');fan([4,7,9,12],.12,'square',.05)}if(m.named){banner(m.named+' is awake','Much friendlier now');fan([0,2,4,7,9],.14)}}break}
  case'streakend':if(e.n>=10)toast('Streak of <b>'+e.n+'</b>. Lovely','',1);break;
  case'wool':burst(e.x,e.y-12,3,['#f4ecff','#d8c7f0'],80,{k:2});break;case'shield':fx('ring',{x:e.x,y:e.y,r:e.r,c:'#e0caf2',T:.5});break;
  case'poof':burst(e.x,e.y-14,9,['#474a75','#8f93e8','#23243f'],110,{k:2});AU.noise(.12,{f:500,g:.07});break;case'dig':burst(e.x,e.y,8,['#f2cf90','#fff7ea'],90,{g:200});break;
  case'spit':AU.tone(300,{to:170,d:.12,t:'square',g:.04,lp:1400});burst(e.x,e.y-16,4,['#ff8a70'],60);break;
  case'tfire':{const t=e.t;if(t.k==='c'){burst(t.x,t.y,t.r>70?14:7,t.ice?['#fff','#c9e6ff']:t.vent?['#ffd23e','#ff7a22']:['#ffb39c','#fff1df'],t.r*2.2);fx('ring',{x:t.x,y:t.y,r:t.r*1.1,c:'#ff8a70',T:.25});if(t.slam){bump(.2);AU.tone(90,{to:36,d:.3,t:'sine',g:.3})}else AU.noise(.09,{f:700,g:.07})}else if(t.k==='l'&&t.dm){fx('line',{x:t.x,y:t.y,a:t.a,r:t.len,w:t.w,c:t.wave?'#a8e6ff':'#ffb39c',T:.26});AU.noise(.16,{f:1500,to:300,g:.09})}else if(t.k==='n'){fx('cone',{x:t.x,y:t.y,a:t.a,r:t.r,h:t.half,c:'#ffb39c',T:.22});AU.noise(.12,{f:1100,g:.09})}else if(t.k==='d'||t.k==='s'){fx('boom',{x:t.x,y:t.y,r:t.r,c:'#ffb39c',T:.4,soft:1});bump(.25);AU.tone(80,{to:34,d:.4,t:'sine',g:.34})}break}
  case'thud':bump(.25);burst(e.x,e.y,12,['#fff','#e8dcc8'],150);AU.tone(85,{to:34,d:.3,t:'sine',g:.34});break;
  case'dodge':sq=-1;burst(e.x,e.y,6,['#fff'],70);AU.noise(.14,{f:600,to:2600,g:.09,t:'bandpass'});s.G.tut.dodge=1;break;
  case'close':if(clock-warned>.5){warned=clock;num(p.x,p.y-48,'Close!','#a8e6ff',14)}break;
  case'perfect':num(p.x,p.y-52,'Off the beat!','#ffdf4a',23,{vx:0});fx('boom',{x:p.x,y:p.y,r:170,c:'#ffe48a',T:.6,soft:1});burst(p.x,p.y-14,16,['#ffdf4a','#fff'],240,{k:1});stopF(.1);fan([5,7,9,12],.13,'sine',.045,.4);mood='joy';moodT=1;break;
  case'block':fx('ring',{x:e.x,y:e.y,r:46,c:'#ffd76a',T:.25});AU.tone(520,{d:.4,t:'sine',g:.16});AU.tone(1330,{d:.2,t:'sine',g:.05});stopF(.03);break;
  case'hurt':bump(.3);stopF(.05);num(p.x,p.y-44,'-'+fmt(e.v),'#ff8a70',20);burst(p.x,p.y-14,8,['#ff7a62','#fff'],150);AU.tone(210,{to:90,d:.22,t:'sawtooth',g:.14,lp:1300});mood='hurt';moodT=.45;hurtF=.3;break;
  case'dot':hurtF=Math.max(hurtF,.12);AU.tone(180,{d:.06,t:'square',g:.03,lp:900});mood='hurt';moodT=.2;break;
  case'coin':AU.tone(1100+Math.min(900,(coinRun=clock-coinAt<.35?coinRun+60:0)),{d:.07,t:'square',g:.03,lp:5000});coinAt=clock;break;
  case'heart':AU.tone(nt(4)*2,{d:.25,t:'sine',g:.13});num(p.x,p.y-46,'+health','#8ff0ac',17);burst(p.x,p.y-12,8,['#8ff0ac','#fff'],80);break;case'item':AU.tone(nt(7)*2,{d:.12,g:.09});break;
  case'level':{fx('ring',{x:p.x,y:p.y,r:120,c:'#ffcf4a',T:.5});burst(p.x,p.y-16,14,['#ffcf4a','#fff','#ff8a4d'],230,{k:1});fan([0,2,4,5,7],.13,'triangle',.06,.35);num(p.x,p.y-62,'Level '+e.l+'!','#ffdf4a',27,{vx:0,T:1.4});mood='joy';moodT=1.4;break}
  case'mast':{const l=e.l;if(l===2)toast(INST[e.i].n+' level 2: <b>'+INST[e.i].B[0]+'</b> unlocked','blue');else if(l===4){banner('It got loud!',INST[e.i].n+': '+INST[e.i].loud.toLowerCase(),2.4);fan([0,4,7,9,12],.13)}else if(l===6){banner(INST[e.i].n+' mastered','As loud as it goes',2.2);fan([0,2,4,7,9,12],.14)}else toast(INST[e.i].n+' is now level <b>'+l+'</b>','blue');fan([4,7],.1,'sine');break}
  case'perk':{const S=STATS.find(q=>q.id===e.k);toast('<b>'+S.perks[e.i].split(':')[0]+'</b> unlocked','gold');fan([2,4,7,9],.12);break}
  case'prog':AU.tone(nt(8+Math.round(4*e.have/e.n)),{d:.1,t:'sine',g:.07});qPulse=1;if(e.n>5&&e.have===e.n-1)num(p.x,p.y-58,'One more!','#7fd8ff',17);break;
  case'quest':{const G=s.G;{const r=e.rw;toast('<b>Done!</b> '+({brass:'A big tip. ',mastery:INST[G.eq].n+' mastery. ',box:'A humming box is coming. ',gold:'Something golden appeared. ',jingle:'A Jingle! Catch it. '}[r.k])+'+'+fmt(r.co)+' brass','gold')}fan([0,4,7,4,9],.13,'triangle',.07);burst(p.x,p.y-20,10,['#7fd8ff','#ffcf4a','#fff'],190,{k:1});startBloom();said='';save();break}
  case'goal':toast('<b>Goal:</b> '+e.n+'. +'+e.c+' brass','blue',1,e.c);fan([5,7,9],.1,'sine');break;
  case'tier':toast('<b>'+MOBS[e.t].n+'</b> page: '+e.n+' woken. A little stronger','blue',1);break;
  case'findup':toast('A <b>lost instrument</b> is humming nearby','blue');fan([7,9,7],.08,'sine',.12);break;
  case'got':reveal(e);break;case'note':{const n=notes(s.G);burst(e.x,e.y-20,18,['#ffcf4a','#7fd6cb','#fff'],160,{k:3});toast(e.all?'<b>All three lost notes here!</b>':'<b>Lost note</b> '+n+' of 21. 1% stronger','gold');fan([0,4,9,12],.12,'sine',.09,.5);save();break}
  case'stock':if(s.G.stock.length&&s.G.tut.shop)toast('Madge has <b>new stock</b>','',1);break;
  case'jing':banner('A Jingle!','Catch it before it runs off',1.6);fan([9,7,9,12],.1,'square',.08);break;case'jcatch':banner('Caught it!','Brass everywhere',1.4);burst(e.x,e.y,34,['#ffcf4a','#fff3b0','#ff8a4d'],260,{k:1});fan([0,4,7,12,14],.13,'square',.05);bump(.2);break;case'jgone':toast('The Jingle got away. Another will come');break;
  case'rift':banner('Quiet storm','Wake them all for a big reward',1.8);bump(.2);AU.tone(90,{to:60,d:.8,t:'sawtooth',g:.12,lp:500});break;case'riftend':banner('Storm cleared!','Brass and mastery',1.6);fx('boom',{x:e.x,y:e.y,r:180,c:'#ffcf4a',T:.7});fan([0,2,4,7,9,12],.13);save();break;
  case'fight':banner(e.n,e.rank?'Encore '+e.rank:'Watch the ground',1.9);bump(.3);AU.tone(65,{to:50,d:1.2,t:'sawtooth',g:.2,lp:420});parts.length=0;break;
  case'phase':banner('Louder!','',1);fx('boom',{x:e.x,y:e.y,r:200,c:'#ff8a70',T:.6});bump(.35);AU.tone(120,{to:60,d:.7,t:'sawtooth',g:.18,lp:700});break;
  case'busk':fx('bolt',{x:e.x0,y:e.y0-20,x2:e.x,y2:e.y-14,c:BUSK[s.area],T:.2,sd:1});break;
  case'bossdown':{bump(.6);stopF(.22);fx('boom',{x:e.x,y:e.y,r:260,c:'#ffcf4a',T:1});burst(e.x,e.y-30,60,['#fff','#ffcf4a','#7fd6cb','#ff8a4d','#d9a2ff'],330,{k:1});for(let i=0;i<14;i++)part(e.x+(Math.random()-.5)*60,e.y-20,{vx:(Math.random()-.5)*120,vy:-60-Math.random()*120,t:2,T:2,r:1.5,c:['#ff7a62','#ffcf4a','#7fd6cb','#8ec5ff'][i%4],k:3});fan([0,2,4,7,9,12,14],.16,'triangle',.09,.6);banner(e.m.D.n+' is awake!',(e.hits?Math.round(e.t)+' seconds':'Not hit once!')+(e.rank?'. Encore medal '+e.rank:''),3);startBloom();save();bossW=2.2;break}
  case'down':mood='hurt';moodT=3;bump(.35);AU.tone(300,{to:70,d:.9,t:'triangle',g:.2});banner('Shushed!',s.lost&&s.lost.c?s.lost.n+' had '+Math.max(1,Math.round(s.lost.pc*100))+'% left. You earned '+s.lost.c+' brass, and the next try is a little easier':'Back to camp. You keep everything',2.1);save();break;
  case'notyet':banner('Not yet!','',1);fx('boom',{x:p.x,y:p.y,r:150,c:'#fff',T:.6});break;
  case'wave':banner('Wave '+e.w,e.w%5?'':'A boss takes the stage',1.2);fan([0,4,7],.1);break;
  case'stageEnd':setTimeout(()=>banner('Wave '+e.w,'Best so far: '+s.G.c.wave,2.6),50);break;
  case'back':toast('<b>Back at camp.</b> You kept everything');break;case'enter':arrive();break}}
let hurtF=0,coinAt=0,coinRun=0,qPulse=0,bossW=0;
function startBloom(){const k=satOf();if(Math.abs(k-colK)<.01)return;if(calm){colK=k;return}bloom={o:colK,x:s.p.x,y:s.p.y,t:0};colK=k}
function arrive(){for(const q of live)q.el.remove();live=[];chunks.clear();sprites.clear();parts.length=fxs.length=nums.length=0;colK=satOf();bloom=null;dress();cam.x=s.p.x;cam.y=s.p.y-40;said='';coinShow=s.G.coins;stick=null}
/* ---------- Drawing the world ---------- */
const RED='#ff4632';
function drawTele(t){const k=clamp(t.t/t.T,0,1);x.save();const col=t.haz?(t.ice?'#4aa3e0':t.wave?'#2f8fd6':'#ff6a2a'):RED;x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=2.4;
  const body=(p,p2)=>{x.globalAlpha=.24;p();x.fill();x.globalAlpha=.42;p2();x.fill();x.globalAlpha=.55+.45*k;p();x.strokeStyle=k>.8?'#fff':col;x.lineWidth=k>.8?3.4:2.6;x.stroke()};
  if(t.k==='c'){body(()=>{x.beginPath();x.ellipse(t.x,t.y,t.r,t.r*.96,0,0,7)},()=>{x.beginPath();x.ellipse(t.x,t.y,t.r*k,t.r*k*.96,0,0,7)});if(t.lob){const h=Math.sin(k*PI)*90,X=t.lob[0]+(t.x-t.lob[0])*k,Y=t.lob[1]-10+(t.y-t.lob[1]+10)*k-h;x.globalAlpha=1;El('#fff',X,Y,8);El('#ffb39c',X,Y,5.6)}if(t.ice){x.globalAlpha=1;const Y=t.y-(1-k*k)*330;P('#e9f6ff',t.x-8,Y-32,t.x+8,Y-32,t.x,Y);P('#a9cfee',t.x+2,Y-32,t.x+8,Y-32,t.x,Y)}}
  else if(t.k==='d'){const p=(a,b)=>()=>{x.beginPath();x.arc(t.x,t.y,a,0,TAU);x.moveTo(t.x+Math.max(1,b),t.y);x.arc(t.x,t.y,Math.max(1,b),0,TAU,true)};body(p(t.r,t.r0),p(t.r0+(t.r-t.r0)*k,t.r0));x.globalAlpha=.3;El('#6ff0c8',t.x,t.y,t.r0-3)}
  else if(t.k==='s'){const p=()=>{x.beginPath();x.arc(t.x,t.y,t.r,0,TAU);for(const q of t.safe){x.moveTo(q.x+q.r,q.y);x.arc(q.x,q.y,q.r,0,TAU,true)}};body(p,()=>{x.beginPath();x.arc(t.x,t.y,t.r*k,0,TAU);x.globalAlpha=.2});for(const q of t.safe){x.globalAlpha=.75;El('#6ff0c8',q.x,q.y,q.r-3);x.globalAlpha=1;Arc('#fff',4,q.x,q.y,q.r-4+Math.sin(clock*8)*2,0,TAU)}}
  else if(t.k==='n'){const p=r=>()=>{x.beginPath();x.moveTo(t.x,t.y);x.arc(t.x,t.y,Math.max(1,r),t.a-t.half,t.a+t.half);x.closePath()};body(p(t.r),p(t.r*k))}
  else if(t.k==='l'){x.translate(t.x,t.y);x.rotate(t.a);const h=t.w/2;if(t.snipe){x.globalAlpha=.25+.35*k;x.fillRect(0,-h,t.len,t.w);x.globalAlpha=1;x.fillStyle=k>.6?'#fff':RED;x.fillRect(0,-1.5,t.len,3)}else body(()=>{x.beginPath();x.rect(0,-h,t.len,t.w)},()=>{x.beginPath();x.rect(0,-h*k,t.len,t.w*k)});if(!t.dm&&!t.snipe){x.globalAlpha=.8;x.fillStyle='#fff';for(let i=.25;i<1;i+=.25){const q=t.len*i;x.beginPath();x.moveTo(q,-9);x.lineTo(q+11,0);x.lineTo(q,9);x.fill()}}}
  else if(t.k==='w'){if(t.t<t.T){x.globalAlpha=.4+.5*k;Arc(col,5,t.x,t.y,16+22*k,0,TAU)}else{x.globalAlpha=.92;Arc(col,t.w,t.x,t.y,t.rad||1,0,TAU);Arc('#fff',2.4,t.x,t.y,(t.rad||1)+t.w/2,0,TAU)}}
  else if(t.k==='b'){const on=t.t>=t.T;for(let i=0;i<t.n;i++){x.save();x.translate(t.x,t.y);x.rotate(t.a+i*TAU/t.n);x.globalAlpha=on?.9:.22+.25*k;x.fillStyle=RED;x.fillRect(0,-t.w/2,t.len,t.w);if(on){x.fillStyle='#fff';x.fillRect(0,-t.w/5,t.len,t.w/2.5)}else{x.globalAlpha=.8;x.fillStyle='#fff';for(let q=60;q<t.len;q+=60){x.beginPath();x.moveTo(q-7,t.v>0?-5:5);x.lineTo(q+7,t.v>0?-5:5);x.lineTo(q,t.v>0?7:-7);x.fill()}}x.restore()}}
  x.restore()}
function drawFx(f){const k=clamp(f.t/f.T,0,1),e=1-(1-k)*(1-k);x.globalAlpha=(1-k)*.9;const y=f.f?f.f.y-8:f.y,X=f.f?f.f.x:f.x;
  switch(f.k){case'ring':Arc(f.c,7*(1-k)+1.5,X,y,f.r*(.45+.55*e),0,TAU);break;case'suck':Arc(f.c,5*(1-k)+2,X,y,f.r*(1-e*.75),0,TAU);break;
   case'boom':x.globalAlpha=(1-k)*(f.soft?.35:.55);El(f.c,X,y,f.r*(.35+.65*e));x.globalAlpha=(1-k);Arc('#fff',f.soft?3:7*(1-k)+1,X,y,f.r*(.4+.6*e),0,TAU);break;
   case'arc':{x.translate(X,y);x.rotate(f.a);x.fillStyle=f.c;const s=-f.h+f.h*2*e;x.beginPath();x.arc(0,0,f.r,-f.h,Math.min(f.h,s+.5));x.arc(0,0,f.r*(f.thin?.74:.55),Math.min(f.h,s+.3),-f.h,true);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(0,0,f.r,-f.h,Math.min(f.h,s+.5));x.arc(0,0,f.r*.86,Math.min(f.h,s+.3),-f.h,true);x.fill();x.rotate(-f.a);x.translate(-X,-y);break}
   case'cone':x.fillStyle=f.c;x.globalAlpha=(1-k)*.5;x.beginPath();x.moveTo(X,y);x.arc(X,y,f.r*(.3+.7*e),f.a-f.h,f.a+f.h);x.fill();x.globalAlpha=1-k;for(let i=0;i<3;i++)Arc('#fff',4*(1-k)+1,X,y,f.r*clamp(e-i*.2,.08,1),f.a-f.h*.9,f.a+f.h*.9);break;
   case'line':{x.save();x.translate(X,y);x.rotate(f.a);x.fillStyle=f.c;const w=f.w*(1-k*.8);x.globalAlpha=(1-k)*.7;x.fillRect(0,-w/2,f.r,w);x.globalAlpha=1-k;x.fillStyle='#fff';x.fillRect(0,-w/5,f.r,w/2.5);x.restore();break}
   case'bolt':{const p=[f.x,f.y],n=5;for(let i=1;i<n;i++){const q=i/n;p.push(f.x+(f.x2-f.x)*q+(hash(i,f.sd*9)-.5)*24,f.y+(f.y2-f.y)*q+(hash(i+9,f.sd*9)-.5)*24)}p.push(f.x2,f.y2);x.globalAlpha=1-k;Ln(f.c,6*(1-k)+1,...p);Ln('#fff',2,...p);break}
   case'pluck':x.globalAlpha=(1-k)*.4;El(f.c,X,y,f.r);x.globalAlpha=1-k;for(let i=-1;i<2;i++)Ln('#fff',3*(1-k)+1,X+i*18,y-210*(1-k),X+i*18+Math.sin(k*20)*4,y);break;
   case'void':x.globalAlpha=(1-k)*.8;El('#17142a',X,y,f.r*(1-k*.55));x.globalAlpha=1-k;Arc('#f4f0ff',4,X,y,f.r*(1-k*.55),0,TAU);break}
  x.globalAlpha=1}
function drawMob(m){const L=clamp((s.p.x-m.x)/70,-1,1);if(m.t==='boss')return drawBoss(m,L);
  if(m.hide){x.globalAlpha=.8;for(let i=0;i<4;i++)El(i%2?'#e2b366':'#f2cf90',m.x+Math.sin(clock*9+i)*8,m.y+Math.cos(clock*7+i*2)*4,9,5);x.globalAlpha=1;return}
  const k=m.r/m.D.r*(m.mini&&m.t!=='spli'?.7:1),b=m.born>0?clamp(1-m.born/.55,0,1):1,q=(m.sq||0)*.24,wind=m.st==='wind'?Math.sin(clock*34)*1.2:0;if(b<=0)return;
  x.globalAlpha=.24;El('#000',m.x,m.y+2,m.r*1.05*b,m.r*.42*b);x.globalAlpha=1;
  if(m.loud||m.gold){x.globalAlpha=.35;El(m.gold?'#ffd23e':'#fff',m.x,m.y-m.r,m.r*1.5+Math.sin(clock*5)*2);x.globalAlpha=1}
  at(m.x+wind,m.y+3,0,k*(1+q)*b,k*(1-q)*(b<1?b*1.1:1),()=>{const mm=m.mini?Object.assign(Object.create(m),{mini:m.t==='spli'}):m;const L1=m.D.ai==='shell'?Math.cos(m.fa):L;MART[m.t](mm,clock,L1);if(m.flash>0){const g=x.globalAlpha;x.globalAlpha=.5;W='#ffffff';MART[m.t](mm,clock,L1);W=null;x.globalAlpha=g}});
  if(m.gold&&Math.random()<.12)part(m.x+(Math.random()-.5)*30,m.y-Math.random()*30,{r:3,c:'#fff3b0',k:1,vy:-20});
  if(m.sh>0){x.globalAlpha=.55;Arc('#f4ecff',4,m.x,m.y-m.r*.9,m.r*1.35,0,TAU);x.globalAlpha=1}
  if(m.st==='wind'&&!m.asleep){const y=m.y-m.r*2.5-8;R('#fff',m.x-3,y-13,6,11,3);El('#fff',m.x,y+2,3.2);R(RED,m.x-2,y-12,4,9,2);El(RED,m.x,y+2,2.2)}
  if(m.hp<m.mhp&&m.hp>0){const w=m.named?64:m.loud?44:30,y=m.y+7;R(INK,m.x-w/2-1.5,y-1.5,w+3,6.4,3);R(m.gold?'#ffd23e':'#ff8a62',m.x-w/2,y,w*clamp(m.hp/m.mhp,0,1),3.4,1.6)}
  if(m.named)label(m.named,m.x,m.y-m.r*3.1-8,14,'#fff')}
function drawBoss(m,L){const a=(m.air||0)*70,q=(m.sq||0)*.05;x.globalAlpha=.28;El('#000',m.x,m.y+4,m.r*(1.15-a*.004),m.r*.42);x.globalAlpha=1;
  const br=m.asleep?Math.sin(clock*1.5)*.025:0;at(m.x,m.y+6-a,0,1+q-br,1-q+br,()=>{BART[m.bi](m,clock,L);if(m.flash>0){x.globalAlpha=.3;W='#ffffff';BART[m.bi](m,clock,L);W=null;x.globalAlpha=1}});
  if(m.asleep){const f=clock%2.4/2.4;x.globalAlpha=1-f;label('z',m.x+34+f*16,m.y-78-f*34,18+f*8,'#fff');x.globalAlpha=1;
    if(!s.lock&&hyp(s.p.x-m.x,s.p.y-m.y)<215){const q=quest(s),n=s.A.Q.length-(q&&q.i!=null?q.i:s.A.Q.length),a=s.G.bk[m.bi];label(a?(s.G.won?'Having a nap.':'Just a nap this time.'):n?'Fast asleep.':'Stirring...',m.x,m.y-138,15,'#ffdf4a');label(a?(s.G.won?'Play an encore from the map':'Encores open after the last island'):n?'Finish '+n+' more quest'+(n>1?'s':'')+' to wake it':'Step closer',m.x,m.y-119,15,'#fff')}}
  if(m.tired>0){for(let i=0;i<3;i++){const w=clock*5+i*TAU/3;Star('#ffd23e',m.x+Math.cos(w)*34,m.y-m.r*2-12+Math.sin(w)*8,7,w)}if(!s.G.tut.tired)label('Now! Hit it hard',m.x,m.y-m.r*2-34,16,'#ffdf4a')}}
function label(t,X,Y,z,c,o){/* kept inside the edges of the view */x.font='900 '+(z*U*1.06).toFixed(1)+'px ui-rounded,Nunito,"Trebuchet MS",system-ui,sans-serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=4.4*U;if(VB&&X>VB.l-20&&X<VB.r+20){const w=x.measureText(t).width/2+2*U;X=clamp(X,VB.l+w,Math.max(VB.l+w,VB.r-w))}x.strokeStyle=o||'#2a2140';x.strokeText(t,X,Y);x.fillStyle=c;x.fillText(t,X,Y)}
function crateArt(X,Y){const b=Math.sin(clock*7)*1.4,c=['#ffcf4a','#7fd6cb','#ff8a62','#b7a2ff'][Math.floor(clock*2)%4];x.globalAlpha=.25+.12*Math.sin(clock*5);El('#fff3b0',X,Y-12,44);x.globalAlpha=1;El('#0004',X,Y+4,22,7);R('#8a5a34',X-19,Y-25+b*.3,38,28,4);R('#b98048',X-16,Y-22+b*.3,32,22,3);R('#8a5a34',X-19,Y-15+b*.3,38,4);at(X,Y-29+b,b*.03,1,1,()=>{R('#c98f54',-21,-7,42,10,4)});for(let i=0;i<3;i++){const f=(clock*.7+i/3)%1;x.globalAlpha=1-f;Note(c,X-16+i*16+Math.sin(f*6)*5,Y-38-f*34,1.1,Math.sin(f*8)*.3)}x.globalAlpha=1}
function draw(){
  const p=s.p,ar=s.M.N[s.M.arena];x=X;W=null;U=vw/cw;const vh=vw*ch/cw,l=cam.x-vw/2,t=cam.y-vh*(Page.top+(.55+(s.low=(s.low||0)+((Page.showing?.17:0)-(s.low||0))*.06))*(Page.innerHeight-Page.top-Page.low))/Page.innerHeight,k=cv.width/vw;const j=shake*16,jx=calm?0:Math.sin(clock*91)*j,jy=calm?0:Math.cos(clock*77)*j;
  x.setTransform(k,0,0,k,(-l+jx)*k,(-t+jy)*k);x.imageSmoothingEnabled=true;
  VB={l:l+7*U,r:l+vw-7*U,t:t+(s.fight?150:120)*U};const box=[l-12,t-12,l+vw+12,t+vh+12];
  if(bloom){ground(bloom.o,...box);const r=60+bloom.t*bloom.t*900+bloom.t*260;x.save();x.beginPath();x.arc(bloom.x,bloom.y,r,0,TAU);x.clip();ground(colK,...box);x.restore();Arc('#ffffff',6,bloom.x,bloom.y,r,0,TAU);if(r>950)bloom=null}else ground(colK,...box);
  const vis=(o,m=70)=>o.x>l-m&&o.x<l+vw+m&&o.y>t-m&&o.y<t+vh+m+40;
  /* hazards on the ground */
  if(s.A.hz==='sun')for(const h of s.M.hz)if(vis(h)){x.globalAlpha=.45;El('#ffb52e',h.x,h.y,h.r+Math.sin(clock*6)*3);x.globalAlpha=.75;El('#fff6c9',h.x,h.y,h.r*.66);x.globalAlpha=1;Arc('#ff7a22',2.4,h.x,h.y,h.r,0,TAU)}
  if(s.A.hz==='vent')for(const h of s.M.hz)if(vis(h)){const w=s.t%4,b=Math.floor(s.t/4)%2;if(h.o===b&&w>1.2&&w<1.8)for(let i=0;i<4;i++)El(i%2?'#ffd23e':'#ff7a22',h.x+Math.sin(clock*20+i)*8,h.y-i*13,15-i*2.6)}
  if(s.bell&&!s.lock){const n=s.bell,q=quest(s),f=q&&q.k==='ring'?q.have/q.n:0;x.globalAlpha=.2;El('#7fd8ff',n.x,n.y,T.bell);x.globalAlpha=.9;Arc('#7fd8ff',4,n.x,n.y,T.bell,0,TAU);Arc('#ffcf4a',8,n.x,n.y,T.bell,-PI/2,-PI/2+TAU*(f+s.ring/(q?q.n:10)));x.globalAlpha=1}
  for(const z of s.zones)if(vis(z,z.r)){const f=clamp(z.t,0,1);if(z.look==='drone'){x.globalAlpha=.3*f;El(INST.pipes.col,z.x,z.y,z.r);x.globalAlpha=.4*f;for(let i=0;i<4;i++)El('#b6df7d',z.x+Math.cos(clock*1.4+i*1.6)*z.r*.55,z.y+Math.sin(clock*1.4+i*1.6)*z.r*.5,z.r*.26)}else if(z.look==='fire'){x.globalAlpha=.4*f;El(RED,z.x,z.y,z.r);x.globalAlpha=f;for(let i=0;i<3;i++)P(i%2?'#ffd23e':'#ff7a22',z.x-12+i*8,z.y+5,z.x-2+i*8,z.y+5,z.x-7+i*8,z.y-15+Math.sin(clock*13+i*2+z.x)*5)}else{x.globalAlpha=.5*f;El('#8a5cc0',z.x,z.y,z.r,z.r*.85);x.globalAlpha=f;El('#c49af0',z.x+Math.sin(clock*3)*z.r*.3,z.y,5)}x.globalAlpha=1}
  for(const e of s.tele)drawTele(e);
  /* everything that stands up, back to front */
  const Lz=[];for(const o of props)if(vis(o,90))Lz.push(o.y,()=>{const c=sprite(o.k,o.v);x.globalAlpha=o.y>p.y&&hyp(o.x-p.x,o.y-30-p.y)<46?.45:1;if(o.k!=='orb'){const a=x.globalAlpha;x.globalAlpha=.2;El('#000',o.x+5,o.y+1,21*o.s,7*o.s);x.globalAlpha=a}x.drawImage(c,o.x-40*o.s,o.y-96*o.s,80*o.s,110*o.s);x.globalAlpha=1});
  for(const m of s.mobs)if(vis(m))Lz.push(m.y,()=>drawMob(m));
  for(const f of folk)if(vis(f))Lz.push(f.y,()=>{const nr=hyp(p.x-f.x,p.y-f.y)<70;El('#0003',f.x,f.y+1,16,5);if(f.n==='Madge'){R('#8a5a34',f.x-40,f.y-4,64,18,4);for(let i=0;i<5;i++)R(i%2?'#fff4dd':'#e8503f',f.x-44+i*15,f.y-66,15,17,3);R('#6b4129',f.x-42,f.y-52,4,58);R('#6b4129',f.x+26,f.y-52,4,58);at(f.x-8,f.y-5,0,1,1,()=>FOLK.Madge(clock));R('#b98048',f.x-42,f.y-6,68,13,3);(s.G.stock.length?s.G.stock:['sticks']).slice(0,3).forEach((i,q)=>at(f.x-28+q*22,f.y-13,0,.42,.42,IART[i]))}else if(f.n==='Oswin'){tram(f.x+34,f.y-6,1);at(f.x-14,f.y+6,0,1,1,()=>FOLK.Oswin(clock))}else at(f.x,f.y+Math.sin(clock*2)*.8,0,1.1,1.1,()=>FOLK[f.n](clock));if(nr)label(f.n,f.x,f.y-72,14,'#fff')});
  if(s.bell&&!s.lock)Lz.push(s.bell.y,()=>{const n=s.bell,w=hyp(p.x-n.x,p.y-n.y)<T.bell?Math.sin(clock*7)*.35:0;R('#6b4129',n.x-24,n.y-62,5,64,2);R('#6b4129',n.x+19,n.y-62,5,64,2);R('#6b4129',n.x-29,n.y-66,58,7,3);at(n.x,n.y-59,w,1,1,()=>{P('#d6a53a',-7,0,7,0,17,31,-17,31);P('#f2cf74',-6,0,0,0,-4,31,-15,31);R('#a87516',-18,28,36,5,2);El('#8f5f0c',0,36,4)})});
  if(s.find)Lz.push(s.find.y,()=>crateArt(s.find.x,s.find.y));
  if(!s.lock)s.M.nook.forEach((ni,i)=>{const n=s.M.N[ni];if(!(s.G.nt[s.area]>>i&1)&&vis(n))Lz.push(n.y,()=>{const b=Math.sin(clock*2.6)*4;x.globalAlpha=.3;El('#fff3b0',n.x,n.y-18,26);x.globalAlpha=1;El('#0003',n.x,n.y+2,10,3);at(n.x,n.y-20+b,Math.sin(clock*1.7)*.2,1.5,1.5,()=>{R('#fff8e6',-9,-12,18,22,2);Note('#e8503f',0,1,.85)})})});
  if(s.busk&&(!s.fight||s.busk.help)&&vis(s.busk))Lz.push(s.busk.y,()=>{const b=s.busk;El('#0003',b.x,b.y+1,13,4);at(b.x,b.y,0,1,1,()=>busker(s.area,clock+3,b.mv,b.f));if(b.sayT>0){x.font='800 '+14*U+'px ui-rounded,"Trebuchet MS",sans-serif';const w=x.measureText(b.say).width+18;const bx=clamp(b.x,VB.l+w/2,VB.r-w/2);R('#fff',bx-w/2,b.y-78,w,24,9);P('#fff',b.x-5,b.y-55,b.x+5,b.y-55,b.x,b.y-48);x.fillStyle=INK;x.textAlign='center';x.fillText(b.say,bx,b.y-61)}else if(hyp(p.x-b.x,p.y-b.y)<150)label(b.who,b.x,b.y-52,13,'#fff')});
  for(const q of s.pals)Lz.push(q.y,()=>{El('#0003',q.x,q.y+1,10,3);at(q.x,q.y+Math.sin(clock*9)*1.5,0,q.sp>0?Math.cos(clock*26):1,1,()=>{P('#ffb7cf',-13,0,13,0,0,-22);P('#fff0f6',-13,0,-2,0,0,-22);El('#ffe0c4',0,-26,6);El('#6d44a0',0,-31,4,3);if(!(q.sp>0)){El(INK,-2,-26,1);El(INK,2,-26,1)}});if(q.t<3){x.globalAlpha=.6;Arc('#fff',2,q.x,q.y+5,11,-PI/2,-PI/2+TAU*q.t/3);x.globalAlpha=1}});
  Lz.push(p.y+.1,drawHero);
  const L2=[];for(let i=0;i<Lz.length;i+=2)L2.push([Lz[i],Lz[i+1]]);L2.sort((a,b)=>a[0]-b[0]);for(const a of L2)a[1]();
  /* spore clouds sit over the ground creatures */
  if(s.A.hz==='spore')for(const h of s.M.hz)if(vis(h)){const w=h.w||0,a=w<.06?w*8:w<.5?.5:w>.9?.1:0;if(a){x.globalAlpha=a;for(let i=0;i<5;i++)El(i%2?'#a6d95e':'#c3ec7e',h.x+Math.cos(i*1.26+clock*.5)*h.r*.5,h.y+Math.sin(i*1.26+clock*.5)*h.r*.5,h.r*.52);x.globalAlpha=1}El('#7da243',h.x,h.y,7,5)}
  for(const b of s.es){El('#fff',b.x,b.y-8,b.r+2.6);El(RED,b.x,b.y-8,b.r);El('#ffb39c',b.x-2,b.y-10,b.r*.4);}
  for(const b of s.shots){const a=Math.atan2(b.vy,b.vx);switch(b.look){case'bird':at(b.x,b.y-14,0,b.vx<0?-1:1,1,()=>{const w=Math.sin(clock*24+b.x)*6;P('#4e9c4b',-2,0,-9,-w-4,5,0);El('#8fe088',0,0,7,5);P('#ffcf4a',6,-1,11,1,6,2.4);El(INK,3,-1.4,1.1)});break;case'bolt':x.globalAlpha=.5;Ln(INST.harp.col,b.r*1.2,b.x-Math.cos(a)*(26+b.c*26),b.y-14-Math.sin(a)*(26+b.c*26),b.x,b.y-14);x.globalAlpha=1;Ln('#fff',b.r*.55,b.x-Math.cos(a)*18,b.y-14-Math.sin(a)*18,b.x,b.y-14);break;case'wave':x.globalAlpha=clamp(b.life*3,0,1);Arc('#fff',5,b.x-Math.cos(a)*16,b.y-12-Math.sin(a)*16,24,a-.8,a+.8);x.globalAlpha=1;break;default:Note('#fff',b.x,b.y-12,1.35,Math.sin(clock*12)*.3);Note('#d9b8ff',b.x,b.y-13,1,Math.sin(clock*12)*.3)}}
  if(p.beamT>0&&p.beams)for(const m of p.beams)if(m.hp>0){const w=(3+(p.bram||0)*8)*(1+Math.sin(clock*40)*.12);x.globalAlpha=.55;Ln('#7fe0e6',w*1.9,p.x,p.y-18,m.x,m.y-m.r*.8);x.globalAlpha=1;Ln('#fff',w*.7,p.x,p.y-18,m.x,m.y-m.r*.8);El('#fff',m.x,m.y-m.r*.8,w*1.1)}
  for(const o of s.drops)if(vis(o)){const b=Math.abs(Math.sin(clock*8+o.x))*4;if(o.k==='coin'){El('#a87516',o.x,o.y-b,6.2);El('#ffcf4a',o.x,o.y-b-1,5.2);El('#fff3b0',o.x-1.6,o.y-b-2.6,1.6)}else if(o.k==='heart'){at(o.x,o.y-b-4,0,1.25,1.25,()=>{El('#fff',0,0,9.4);El('#ff6a7d',-3,-1.6,3.7);El('#ff6a7d',3,-1.6,3.7);P('#ff6a7d',-6.4,0,6.4,0,0,7)})}else{R('#fff',o.x-8,o.y-b-11,16,17,3);R('#7fd8ff',o.x-6,o.y-b-9,12,13,2);Note('#2a2140',o.x,o.y-b-2,.55)}}
  for(const f of fxs)drawFx(f);
  for(const q of parts){x.globalAlpha=clamp(q.t/q.T*1.6,0,1);if(q.k===1)Star(q.c,q.x,q.y,q.r*1.5,q.t*5);else if(q.k===2)El(q.c,q.x,q.y,q.r*(1.7-q.t/q.T*.5));else if(q.k===3)Note(q.c,q.x+Math.sin(q.t*6)*7,q.y,1.2*q.r+.2,Math.sin(q.t*7)*.4);else El(q.c,q.x,q.y,q.r*clamp(q.t/q.T+.2,0,1))}x.globalAlpha=1;
  for(const n of nums){n.y=Math.max(n.y,VB.t+16);const k2=n.t/(n.T||.75),z=n.z*(k2<.12?.6+k2*5:1.2-Math.min(.2,(k2-.12)));x.globalAlpha=clamp((1-k2)*3,0,1);label(n.s,n.x,n.y,z,n.c)}x.globalAlpha=1;
  pointers(l,t,vh);
  if(stick&&!paused&&!scene){const b=cv.getBoundingClientRect(),q=vw/cw,X0=l+(stick.x0-b.left)*q-jx,Y0=t+(stick.y0-b.top)*q-jy,X1=l+(stick.x-b.left)*q-jx,Y1=t+(stick.y-b.top)*q-jy;x.globalAlpha=.22;El('#fff',X0,Y0,46*q);x.globalAlpha=.6;Arc('#fff',2.5*q,X0,Y0,46*q,0,TAU);x.globalAlpha=.8;El('#fff',X1,Y1,19*q);x.globalAlpha=1}
  x.setTransform(1,0,0,1,0,0);
  if(s.stop>0){x.globalAlpha=.22;x.fillStyle='#8f8cff';x.fillRect(0,0,cv.width,cv.height);x.globalAlpha=1}else if(s.slow>0){x.globalAlpha=.14;x.fillStyle='#ffcf4a';x.fillRect(0,0,cv.width,cv.height);x.globalAlpha=1}
  const low=!s.dead&&p.hp<s.d.hp*.3?.35+(calm?0:Math.sin(clock*5)*.1):0,h=Math.max(calm?0:hurtF*1.6,low);if(h>0||s.dead){const g=x.createRadialGradient(cv.width/2,cv.height*.55,wide?cv.width*.3:cv.width*.35,cv.width/2,cv.height*.55,wide?cv.width*.6:cv.height*.62);g.addColorStop(0,'rgba(200,30,50,0)');g.addColorStop(1,s.dead?'rgba(23,20,42,.95)':'rgba(214,40,50,'+Math.min(.6,h)+')');x.fillStyle=g;x.fillRect(0,0,cv.width,cv.height)}}
function drawHero(){const p=s.p,mv=hyp(p.vx,p.vy)>22&&!s.dead,air=(p.air>0?Math.sin(clamp(1-p.air/.32,0,1)*PI)*46:0)+(p.fly>0?26+Math.sin(clock*8)*4:0);if(Math.abs(p.fx)>.25)face=p.fx>0?1:-1;if(p.swg>0&&Math.abs(Math.cos(p.sa))>.3)face=Math.cos(p.sa)>0?1:-1;
  El('#0004',p.x,p.y+3,15-air*.08,5.4-air*.02);if(p.wet){x.globalAlpha=.5;Arc('#fff',2,p.x,p.y+2,13+Math.sin(clock*6)*3,0,TAU);x.globalAlpha=1}
  if(p.orbR)for(let i=0;i<p.orbN;i++){const a=p.orb+i*TAU/p.orbN,X=p.x+Math.cos(a)*p.orbR,Y=p.y-10+Math.sin(a)*p.orbR;x.globalAlpha=.3;for(let q=1;q<4;q++)El('#ffd76a',p.x+Math.cos(a-q*.14)*p.orbR,p.y-10+Math.sin(a-q*.14)*p.orbR,9-q*2);x.globalAlpha=1;at(X,Y,Math.sin(clock*14+i)*.4,1.15,1.15,()=>{P('#fff',-6,-11,6,-11,13,10,-13,10);P('#ffcf4a',-4,-9,4,-9,10,8,-10,8);El('#8f5f0c',0,11,3)})}
  if(p.dash&&!calm){x.globalAlpha=.3;W='#a8f0e6';for(let i=1;i<4;i++)at(p.x-p.dash.vx*.022*i,p.y-p.dash.vy*.022*i-air,0,1,1,()=>hero({face,run:0},clock));W=null;x.globalAlpha=1}
  if(p.surge>0){x.globalAlpha=.5;El('#ffdf4a',p.x,p.y-16-air,24+Math.sin(clock*12)*2);x.globalAlpha=1}
  if(s.G.eq==='harp'&&p.still>.1&&!s.dead){x.globalAlpha=.75;Arc('#a8d8ff',4,p.x,p.y+2,22,-PI/2,-PI/2+TAU*clamp(p.still/.7,0,1));x.globalAlpha=1}
  const st=s.streak>=5||scene,md=s.dead?'hurt':moodT>0?mood:p.hp<s.d.hp*.3?'grit':p.still>9&&!s.fight?'sleep':clock%3.4<.13?'blink':st?'joy':p.combat>0?'grit':'';
  const q=sq*.13,bl=p.inv>0&&p.safe<-.2&&!p.fly&&!(p.dash)&&Math.floor(clock*14)%2&&p.inv<.6&&moodT>0;x.globalAlpha=bl?.45:1;
  at(p.x,p.y+3-air,s.dead?1.3:p.dash?clamp(p.dash.vx/900,-.5,.5):p.vx/900,1+q,1-q,()=>hero({face,up:p.fy<-.8&&mv&&!(p.swg>0),run:mv&&!air?pace:0,mood:md,inst:s.G.eq,swg:p.swg,sa:p.sa},clock));x.globalAlpha=1;
  if(s.calm&&s.G.tut.move&&!scene){label('Resting. Move to play on',p.x,p.y-66,14,'#fff')}
  if(p.fly>0)for(const g of[-1,1])P('#d8ffe0',p.x+g*8,p.y-air-14,p.x+g*36,p.y-air-30+Math.sin(clock*22)*12,p.x+g*24,p.y-air-6);
  if(p.guard>0){x.globalAlpha=.85;at(p.x+Math.cos(faceA(s))*18,p.y-14+Math.sin(faceA(s))*12,0,1.4,1.4,()=>{El('#a87516',0,0,17);El('#ffd76a',0,0,14.5);El('#fff0b8',0,0,7)});Arc('#ffd76a',3,p.x,p.y-12,36,0,TAU);x.globalAlpha=1}
  if(p.bub>0){x.globalAlpha=.35;El('#ff9fd0',p.x,p.y-14,32+Math.sin(clock*5)*2);x.globalAlpha=1;Arc('#fff',2.4,p.x,p.y-14,32+Math.sin(clock*5)*2,0,TAU)}
  if(p.mir>0){x.globalAlpha=.8;for(let i=0;i<4;i++){const a=clock*3+i*PI/2;at(p.x+Math.cos(a)*30,p.y-14+Math.sin(a)*24,a,1,1,()=>P('#c4fbff',-3,-11,4,-8,4,8,-3,11))}x.globalAlpha=1}
  if(p.frz>0&&Math.random()<.4)part(p.x+(Math.random()-.5)*24,p.y-20,{vy:-60,r:3,c:'#ff7a4a',k:3});
}
function tram(X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);Ln('#4b4258',2.4,-60,-78,90,-96);R('#4b4258',-2,-88,4,30);R('#2a2140',-28,-60,56,56,9);R('#e8503f',-26,-58,52,52,8);R('#ff7a62',-26,-58,52,12,8);R('#fff4dd',-20,-42,17,17,3);R('#fff4dd',3,-42,17,17,3);R('#ffcf4a',-26,-19,52,5);x.restore()}
/* Arrows: a big one for the quest, a small one for a humming box. */
function pointers(l,t,vh){if(scene||s.dead||s.A.stage)return;const p=s.p,q=quest(s);const mark=(o,c,big)=>{const d=hyp(o.x-p.x,o.y-p.y),r=route(s,o.x,o.y),a=Math.atan2(r.y-p.y,r.x-p.x),on=o.x>l+20&&o.x<l+vw-20&&o.y>t+vh*.2&&o.y<t+vh*.8;if(d>(on?120:70)){const R0=big?46:58,b=Math.sin(clock*6)*3;at(p.x+Math.cos(a)*(R0+b),p.y-10+Math.sin(a)*(R0+b),a,big?1:.72,big?1:.72,()=>{P(INK,-10,-14,17,0,-10,14,-4,0);P(c,-6,-9,12,0,-6,9,-1,0)})}if(on&&big){const y=o.y-(o.r||14)*2.6-22+Math.sin(clock*5)*4;P(INK,o.x-12,y-3,o.x+12,y-3,o.x,y+13);P(c,o.x-8,y,o.x+8,y,o.x,y+9.5)}};
  if(s.fight){return}if(s.find&&!(q&&q.k==='find'))mark(s.find,'#c9a2ff',0);if(q&&q.opt)mark(s.M.N[s.M.arena],'#ff9a76',0);const g=qTarget(s,q);if(g)mark(g,'#7fd8ff',1)}
/* ---------- Heads-up display: only touched when a value changes ---------- */
const mem={};const set=(k,v,f)=>{if(mem[k]!==v){mem[k]=v;f(v)}};
const sx=(e,v)=>e.style.transform='scaleX('+clamp(v,0,1).toFixed(3)+')';
const hudE={hp:$('hpb').children,xp:$('xpb').firstChild,q:$('qt').children,qb:$('qb').firstChild,boss:$('boss')};
let btnKey='';
function hud(){const G=s.G,p=s.p,d=s.d;
  set('lv',G.lvl,v=>$('lv').textContent=v);set('hp',Math.ceil(p.hp)+'/'+d.hp,v=>{hudE.hp[2].textContent=Math.ceil(p.hp)+' / '+d.hp;sx(hudE.hp[1],p.hp/d.hp);sx(hudE.hp[0],p.hp/d.hp);hudE.hp[1].style.background=p.hp<d.hp*.3?'#ff7d5c':'#5ed28a';hudE.hp[2].style.color='#fff'});
  set('xp',G.lvl>=T.cap?1:Math.round(G.xp/T.need(G.lvl)*200)/200,v=>sx(hudE.xp,v));
  if(coinShow!==G.coins)coinShow+=Math.sign(G.coins-coinShow)*Math.max(1,Math.ceil(Math.abs(G.coins-coinShow)*.14));set('co',coinShow,v=>$('coins').textContent=v>=1e5?fmt(v):v.toLocaleString('en'));
  const q=quest(s),fight=!!s.fight,A=s.A;set('qv',fight||!!s.stage||!!scene,v=>$('quest').hidden=v);
  if(q){const key=s.area+'|'+(q.opt?'r'+G.re.k:'')+q.k+'|'+(q.i??q.t)+'|'+G.aq[s.area][2];if(key!==said){said=key;saidT=q.i===0&&s.area===0?0:7;}
    set('qs',saidT>0?q.who+': '+q.line:'',v=>{$('qs').textContent=v;$('qs').hidden=!v});set('qt',qText(s,q),v=>hudE.q[0].textContent=v);const lvN=q.k==='boss'?'Level '+A.bossLv:q.n>1?q.have+' / '+q.n:'';set('qn',lvN,v=>hudE.q[1].textContent=v);set('qb',q.have/q.n,v=>sx(hudE.qb,v))}
  set('bv',fight,v=>hudE.boss.hidden=!v);if(fight){const m=s.boss;set('bn',m.D.n,v=>hudE.boss.firstChild.textContent=v);set('bh',Math.round(m.hp/m.mhp*300),v=>{sx(hudE.boss.children[1].children[0],m.hp/m.mhp);sx(hudE.boss.children[1].children[1],m.hp/m.mhp)})}
  set('sk',s.streak>=3?s.streak:0,v=>{const e=$('streak');e.hidden=!v;if(v){e.firstChild.textContent=v;e.style.fontSize=Math.min(27,21+v*.12)+'px'}});if(s.streak>=3)sx($('streak').querySelector('i'),s.stT/T.streak);
  set('dot',G.pts>=3?G.pts:(IDS.some(i=>G.own[i]!=null&&!G.seen[i])?'!':0),v=>{const e=$('menu').querySelector('.dot');e.hidden=!v;e.textContent=v});
  /* skill buttons */
  const I=INST[G.eq],bk=G.eq+(d.mast>=2);if(bk!==btnKey){btnKey=bk;['a','b'].forEach((w,i)=>{const e=$('b'+w),lk=w==='b'&&d.mast<2;e.style.setProperty('--c',I.col);icon(e.children[0],GL[GLY[G.eq][i]]);e.children[1].textContent=lk?'Wake '+T.mast[1]:(w==='a'?I.A:I.B)[0];e.classList.toggle('lock',lk)});icon($('bd').children[0],GL.wing)}
  if(d.mast<2)set('lk',Math.max(0,T.mast[1]-Math.floor(G.own[G.eq])),v=>$('bb').children[1].textContent='Wake '+v+' more');
  const cd=(e,k,c,m,ok)=>{const r=clamp(1-c/m,0,1);set(k,ok?Math.round(r*60):0,v=>{e.style.setProperty('--p',v/60*100+'%');e.classList.toggle('rdy',v>=60);if(v>=60&&ok&&clock>1)e.animate&&!calm&&e.animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],180)})};
  cd($('ba'),'ca',p.ca,I.A[1]*d.cdr,1);cd($('bb'),'cb',p.cb,I.B[1]*d.cdr,d.mast>=2);cd($('bd'),'cd',p.dn>0?0:p.dg,d.dcd,1);
  /* who is close by in camp */
  let near1=null;if(!fight&&!s.dead&&!scene)for(const f of folk)if(f.act&&hyp(p.x-f.x,p.y-f.y)<66)near1=f;set('cx',near1?near1.lab:'',v=>{const e=$('ctx');e.hidden=!v;e.textContent=v+(kb&&v?' (E)':'');e.dataset.act=near1?near1.act:''});
  set('hd',!!paused&&paused!=='card'||!!scene,v=>$('hud').hidden=v);set('left',G.set.left,v=>stage.classList.toggle('left',!!v))}
/* Hints appear once, when they are needed. */
let kb=matchMedia('(hover:hover) and (pointer:fine)').matches;
function hints(dt){const G=s.G,U1=G.tut,p=s.p;let h='';set('kb',kb,v=>stage.classList.toggle('kb',v));$('hint').classList.toggle('up',!$('ctx').hidden);
  if(!U1.move)h=kb?'Move with WASD or the arrow keys. You play on your own when something is close.':'Drag anywhere to move. You play on your own when something is close.';
  else if(!U1.cast&&p.ca<=0&&near(s,p.x,p.y,90))h=(kb?'Press J: ':'Tap ')+INST[G.eq].A[0]+' for a bigger hit.';
  else if(!U1.dodge&&(s.tele.length||U1.redT)){U1.redT=1;h='Red ground means a hit is coming. Step off it, or '+(kb?'press Space.':'tap Dodge.')}
  else if(!U1.castb&&s.d.mast>=2&&p.cb<=0&&near(s,p.x,p.y,130))h='New skill ready: '+INST[G.eq].B[0]+(kb?'. Press K.':'.');
  else if(!U1.grow&&G.pts>=3&&G.aq[0][0]>=2&&p.combat<=0&&!s.fight)h='You have points to spend. Open the menu'+(kb?' with M.':', top right.');
  else if(s.fight&&s.boss&&s.boss.tired>0&&!U1.tired)h='It is worn out. Now hit it hard.';
  if(U1.redT&&!U1.dodge&&(hintT+=dt)>9)U1.dodge=1;
  set('hint',h,v=>{$('hint').hidden=!v;$('hint').firstChild.textContent=v})}

/* ---------- Reveals. The card sits above the hero, and the game waits. ---------- */
let cardQ=[];
function reveal(e){cardQ.push(e)}
function icoCanvas(i,px,z=1){return`<canvas data-i="${i}" width="${px*2}" height="${px*2}" style="width:${px}px;height:${px}px" data-z="${z}"></canvas>`}
function paint(root){root.querySelectorAll('canvas[data-i]').forEach(c=>{if(c.dataset.no)icon(c,()=>{W='#a8946a';IART[c.dataset.i]();W=null},+c.dataset.z);else icon(c,IART[c.dataset.i],+c.dataset.z)});root.querySelectorAll('canvas[data-m]').forEach(c=>icon(c,()=>{x.translate(0,17);if(c.dataset.no)W='#a8946a';MART[c.dataset.m]({D:MOBS[c.dataset.m],t:c.dataset.m,ph:0,st:'idle',fa:.4,stun:0},1,.3);W=null},.95));root.querySelectorAll('canvas[data-b]').forEach(c=>icon(c,()=>{x.translate(0,22);x.scale(.44,.44);if(c.dataset.no)W='#a8946a';BART[+c.dataset.b]({ph:0,asleep:c.dataset.no?1:0},1,.2);W=null},1))}
function showCard(){const e=cardQ[0],c=$('card');if(!e||paused||scene)return;paused='card';stick=null;const I=INST[e.i];c.dataset.k=e.offer?'offer':'got';
  if(e.offer){c.innerHTML=`<h2>${e.offer.length>1?'Choose your reward':'A gift from the silence'}</h2><p>${e.offer.length>1?'The other one can still turn up later.':'It was never empty. It was waiting.'}</p><div class="row">${e.offer.map(i=>`<button class="pickc" data-act="take" data-v="${i}">${icoCanvas(i,64)}<b>${INST[i].n}</b><span class="rar">${RAR[INST[i].rar]}${s.G.own[i]!=null?', +30 mastery':''}</span><br>${INST[i].feel}</button>`).join('')}</div>`}
  else c.innerHTML=`${icoCanvas(e.i,78)}<span class="rar">${RAR[I.rar]}${e.isNew?'':'. You have one, so it gains 30 mastery'}</span><h2>${I.n}${e.isNew?'!':' again'}</h2><p>${I.feel}. ${e.isNew?I.A[0]+': '+I.A[2].toLowerCase()+'.':''}</p><div class="row"><button class="big alt" data-act="keep">${e.isNew?'Keep '+INST[s.G.eq].n:'Carry on'}</button>${e.isNew?'<button class="big" data-act="play" data-v="'+e.i+'">Play it now</button>':''}</div>`;
  c.hidden=false;paint(c);const r=e.offer?3:I.rar;if(!e.offer||1){fan(r>=2?[0,2,4,7,9,11,14]:[0,4,7,9],.14,'triangle',.06,.45);const p=s.p;fx('boom',{x:p.x,y:p.y,r:r>=2?230:120,c:I?I.col:'#ffcf4a',T:.7});burst(p.x,p.y-20,r>=2?44:22,[I?I.col:'#ffcf4a','#fff','#ffcf4a'],r>=2?300:200,{k:1})}cardT=clock}
let cardT=0;
function closeCard(){$('card').hidden=true;cardQ.shift();paused=null;save()}

/* ---------- Menu ---------- */
const TABS=[['grow','Grow'],['play','Play'],['map','Map'],['book','Book'],['goals','Goals'],['more','More']];let tab='grow',sel=null,ask='';
function openMenu(t){if(scene||s.dead||paused==='card')return;paused='panel';tab=t||tab;stick=null;keys={};sel=s.G.eq;ask='';$('panel').hidden=false;render();$('body').scrollTop=0;AU.noise(.05,{f:1800,g:.05})}
function closeMenu(){$('panel').hidden=true;paused=null;btnKey='';for(const k in mem)if(k!=='hd'&&k!=='left')delete mem[k];save()}
const bar=(v,b)=>`<div class="sbar"><i style="transform:scaleX(${clamp(v,0,1)})"></i>${b||''}</div>`;
function render(){const G=s.G,B=$('body');const T1={grow:'Grow',play:'Instruments',map:'The islands',book:'Book',goals:'Goals',more:'More'}[tab];$('phead').firstChild.textContent=T1;let h='';
  $('tabs').innerHTML=TABS.map(([k,n])=>`<button class="tab ${k===tab?'on':''}" data-act="tab" data-v="${k}">${n}${k==='grow'&&G.pts>=3?`<span class="dot">${G.pts}</span>`:k==='play'&&IDS.some(i=>G.own[i]!=null&&!G.seen[i])?'<span class="dot">!</span>':''}</button>`).join('');
  if(tab==='grow'){G.tut.grow=1;h=`<p><b>${G.pts} point${G.pts===1?'':'s'} to spend.</b> Each level gives 3. By level 60 you can fill nearly three of the five, so pick what suits how you play.</p>`+STATS.map(S=>{const v=G.st[S.id],k0=Math.min(10,G.pts,60-v),many=k0<2?10:k0;return`<div class="stat"><div><b>${S.n} ${v}</b><small>${S.d}. ${S.per}</small></div><button class="plus" data-act="add" data-v="${S.id}" data-n="1" ${!G.pts||v>=60?'disabled':''} aria-label="Add 1 to ${S.n}">+1</button><button class="plus" data-act="add" data-v="${S.id}" data-n="${many}" ${G.pts<2||60-v<2?'disabled':''} aria-label="Add ${many} to ${S.n}">+${many}</button>${bar(v/60,'<b style="left:33.3%"></b><b style="left:66.6%"></b>')}<ul>${S.perks.map((q,i)=>`<li class="${v>=(i+1)*20?'on':''}">${(i+1)*20}. ${q}</li>`).join('')}</ul></div>`}).join('')+`<button class="big alt" style="width:100%" data-act="respec">Take all points back, free</button>`}
  if(tab==='play'){const i=sel||G.eq,I=INST[i],own=G.own[i]!=null,l=mlv(G,i),nx=T.mast[l],c=i===G.eq?tuneCost(G):0;if(own)G.seen[i]=1;
    h=`<div class="det">${`<canvas data-i="${i}" ${own?'':'data-no="1"'} data-z="1" width="172" height="172" style="width:86px;height:86px"></canvas>`}<div><h2>${own||G.stock.includes(i)?I.n:'Not found yet'}</h2><p>${RAR[I.rar]}. ${I.feel}.</p>${own?`<p>Mastery ${l} of 6${nx?', '+Math.floor(G.own[i])+' / '+nx:', complete'}</p>`:''}</div>${own?`<div class="w bar" style="height:8px"><i style="background:${I.col};transform:scaleX(${nx?clamp((G.own[i]-T.mast[l-1])/(nx-T.mast[l-1]),0,1):1})"></i></div><p class="w"><b>${I.A[0]}</b> (${I.A[1]} s): ${I.A[2]}.</p><p class="w"><b>${I.B[0]}</b> (${I.B[1]} s${l<2?', at mastery 2':''}): ${I.B[2]}.</p><p class="w"><b>Loud at mastery 4:</b> ${I.loud}.</p><div class="row w">${i===G.eq?`<button class="big alt" disabled>Playing</button>${c?`<button class="big" data-act="tune" ${G.coins<c?'disabled':''}>Tune up: ${c} brass</button>`:''}`:`<button class="big" data-act="equip" data-v="${i}">Play this</button>`}</div>`:`<p class="w">${i==='rest'?'Said to be kept by whoever keeps the silence.':'Boss rewards, humming boxes, and Madge the tinkerer all have instruments.'}</p>`}</div>
    <div class="grid">${IDS.map(k=>`<button class="cell ${k===i?'on':''} ${G.own[k]==null?'no':''}" data-act="sel" data-v="${k}"><canvas data-i="${k}" ${G.own[k]==null?'data-no="1"':''} data-z=".95" width="104" height="104" style="width:52px;height:52px"></canvas>${G.own[k]==null?'?':INST[k].n}${G.own[k]!=null?(k===G.eq?'<br>':'')+(k===G.eq?'<span class="tag">Playing</span>':'<small>Mastery '+mlv(G,k)+'</small>'):''}${G.own[k]!=null&&!G.seen[k]?'<span class="new"></span>':''}</button>`).join('')}</div>
    <h3>Madge's stall</h3><p>You have ${G.coins.toLocaleString('en')} brass, all earned by playing. Her stock changes every few minutes of play, and only while you play. Anything you pass up comes round again.</p>${G.stock.length?G.stock.map(k=>{const c2=T.cost[INST[k].rar];return`<div class="area"><canvas data-i="${k}" data-z="1" width="116" height="116" style="width:58px;height:58px"></canvas><div><b>${INST[k].n}</b><small>${RAR[INST[k].rar]}. ${INST[k].feel}.</small></div><div class="row"><button class="big" data-act="buy" data-v="${k}" ${G.coins<c2?'disabled':''}>${G.coins<c2?'Needs '+c2.toLocaleString('en')+' brass':'Get for '+c2.toLocaleString('en')+' brass'}</button></div></div>`}).join(''):'<p>Sold out. You have everything she can find for now.</p>'}`}
  if(tab==='map'){h=s.fight?`<p>You are in the middle of a fight. You can leave it and lose nothing.</p><button class="big" style="width:100%" data-act="flee">Leave the fight</button>`:AREAS.map((A,i)=>{if(A.stage){return G.won?`<div class="area"><canvas data-i="gong" data-z="1" width="116" height="116" style="width:58px;height:58px"></canvas><div><b>${A.n}</b><small>${A.tag}. Best wave: ${G.c.wave}</small></div><div class="row"><button class="big" data-act="go" data-v="7">Take the stage</button></div></div>`:''}
      const o=i<G.open,nn=(G.nt[i]&1)+(G.nt[i]>>1&1)+(G.nt[i]>>2&1),qi=Math.min(G.aq[i][0],A.Q.length),md=G.md[i];return`<div class="area ${o?'':'shut'}" style="${o?`border-left:9px solid ${PAL[i].g}`:''}"><canvas data-b="${i}" ${G.bk[i]?'':'data-no="1"'} width="120" height="120" style="width:60px;height:60px"></canvas><div><b>${A.n}</b><small>Level ${A.lv} to ${A.bossLv}. ${A.tag}.</small><small>${o?(G.bk[i]?A.boss+' is awake. ':'Quests '+qi+' of '+A.Q.length+'. ')+'Lost notes '+nn+' of 3.':'Wake '+AREAS[i-1].boss+' to open'}${md?' Encore medals '+md+' of 3.':''}</small></div>${o?`<div class="row">${i===s.area?'<button class="big alt" data-act="go" data-v="'+i+'">Back to camp</button>':`<button class="big" data-act="go" data-v="${i}">Ride the tram</button>`}${G.won&&md<3?`<button class="big" data-act="encore" data-v="${i}">Encore ${md+1}</button>`:''}</div>`:''}</div>`}).join('')}
  if(tab==='book'){const nu=IDS.filter(i=>i!=='rest'),mx=s.area<2?1:s.area<4?2:3,w=[0,1,2,3].map(r=>r<=mx?T.odds[r]:0),tw=w.reduce((a,b)=>a+b,0);h=`<p>${Object.keys(G.own).length} of 14 instruments, ${notes(G)} of 21 lost notes, ${Object.keys(G.cr).length} of 21 creatures. Everything here makes you a little stronger.</p><h3>Creatures</h3><p>Each page grows at 10, 40 and 100 woken.</p><div class="grid">${Object.keys(MOBS).filter(k=>k!=='jing').map(k=>{const n=G.cr[k]||0,t=T.critTiers.find(q=>n<q);return`<div class="cell ${n?'':'no'}"><canvas data-m="${k}" ${n?'':'data-no="1"'} width="104" height="104" style="width:52px;height:52px"></canvas>${n?MOBS[k].n:'?'}<br>${n?(t?n+' / '+t:n+', full'):''}</div>`}).join('')}</div>
    <h3>Bosses</h3><div class="grid">${BOSS.map((b,i)=>`<div class="cell ${G.bk[i]?'':'no'}"><canvas data-b="${i}" ${G.bk[i]?'':'data-no="1"'} width="104" height="104" style="width:52px;height:52px"></canvas>${G.bk[i]?b.n:'?'}<br>${G.md[i]?'Encore '+G.md[i]:''}</div>`).join('')}</div>
    <h3>What is in a humming box</h3><p>On this island: ${w.map((v,r)=>v?RAR[r].toLowerCase()+' '+Math.round(v/tw*100)+'%':'').filter(Boolean).join(', ')}. Your first two are always new. After two repeats in a row, the next is always one you don't have, while any are left here. Repeats add 30 mastery. A new box hums about every ${Math.round(T.findEvery/60*2)/2} minutes of play, waits until you open it, and never runs out while you are away.</p><h3>Big and golden</h3><p>About 6 in 100 creatures are big, worth four times as much. About 2 in 100 are golden and drop a pile of brass.</p>`}
  if(tab==='goals'){const L=GOALS.map(g=>({g,v:Math.min(g[2],g[3](G)),ok:G.goal[g[0]]}));L.sort((a,b)=>(a.ok|0)-(b.ok|0)||b.v/b.g[2]-a.v/a.g[2]);h=`<p>${L.filter(q=>q.ok).length} of ${L.length} done. The closest are at the top, and each one pays brass on its own.</p>`+L.map(q=>`<div class="goal ${q.ok?'ok':''}"><span>${q.g[1]}</span><span>${q.ok?'Done':q.v+' / '+q.g[2]}</span>${q.ok?'':bar(q.v/q.g[2])}</div>`).join('')}
  if(tab==='more'){h=`<div class="set"><span>Sound</span><button data-act="mute">${G.set.mute?'Off':'On'}</button></div><div class="set"><span>Buttons</span><button data-act="left">${G.set.left?'Left side':'Right side'}</button></div><h3>How to play</h3><p>Drag anywhere to move. You play your instrument on your own when something is close.</p><p>Red ground means a hit is coming. Tap Dodge, or flick, to slip through it. Dodging at the last moment slows everything down and makes your next hit a big one.</p><p>On a keyboard: arrows or WASD to move, space to dodge, J and K for skills, M for the menu.</p><h3>Who is out there</h3><p>Nettle, Bram and the other travelling buskers are computer characters. If a boss beats you three times, one joins in.</p><h3>Your game</h3><p>${canSave?'Saved on this device as you go.':'This browser is not letting the game save, so progress lasts until you close it.'}</p>${ask==='reset'?`<div class="det" style="display:block"><p>Start again from nothing? This cannot be undone.</p><div class="row"><button class="big alt" data-act="noreset">Keep playing</button><button class="big" data-act="reset2">Erase and restart</button></div></div>`:'<button class="big alt" style="width:100%" data-act="reset">Start over</button>'}`}
  const sc=B.scrollTop;B.innerHTML=h;B.scrollTop=sc;paint(B)}
function act(a,v,n){const G=s.G;switch(a){
  case'tab':tab=v;sel=G.eq;ask='';render();$('body').scrollTop=0;AU.noise(.04,{f:1800,g:.04});break;
  case'add':{const k=spend(s,v,+n);if(k){fan([G.st[v]/6|0],.12);render()}break}case'respec':respec(s);AU.noise(.2,{f:900,g:.08});render();break;
  case'sel':sel=v;AU.on();if(G.own[v]!=null){VOX[v](4);}render();$('body').scrollTop=0;break;case'equip':equip(s,v);fan([0,4,7],.12);render();break;case'tune':if(tune(s)){fan([2,4,7],.12);render()}break;
  case'buy':if(buy(s,v)){closeMenu()}break;case'shop':G.tut.shop=1;openMenu('play');setTimeout(()=>{const e=[...$('body').querySelectorAll('h3')].pop();e&&e.scrollIntoView()},20);break;case'map':openMenu('map');break;
  case'go':closeMenu();ride(+v);break;case'encore':closeMenu();ride(+v,G.md[+v]+1);break;case'flee':closeMenu();enter(s,s.G.area);events();break;
  case'mute':G.set.mute=G.set.mute?0:1;if(AU.out)AU.out.gain.value=G.set.mute?0:.5;AU.on();muteIcon();save();if(paused==='panel')render();break;case'left':G.set.left=G.set.left?0:1;render();break;
  case'reset':ask='reset';render();$('body').scrollTop=9999;break;case'noreset':ask='';render();break;case'reset2':try{localStorage.removeItem(KEY)}catch(e){}{const m=G.set;s.G=freshG();s.G.set=m;cardQ=[];nq=[];bossW=0;s.drops=[];enter(s,0);closeMenu();events()}break;
  case'take':takeOffer(s,v);{const nw=1;closeCard();if(v!==G.eq){equip(s,v);toast('Now playing <b>'+INST[v].n+'</b>','blue')}if(v==='rest')startEnd()}break;
  case'keep':closeCard();break;case'play':equip(s,v);closeCard();break;case'encend':endEnd();break;case'tip':$('card').hidden=true;paused=null;break}}
stage.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled){AU.on();if(b.closest('#card')&&clock-cardT<.35)return;act(b.dataset.act,b.dataset.v,b.dataset.n)}});
$('menu').addEventListener('click',()=>{AU.on();openMenu(s.G.pts>=3?'grow':IDS.some(i=>s.G.own[i]!=null&&!s.G.seen[i])?'play':tab)});$('close').addEventListener('click',closeMenu);$('mute').addEventListener('click',()=>act('mute'));
function muteIcon(){icon($('mute').firstElementChild,()=>{P('#fff7e8',-18,-7,-9,-7,2,-17,2,17,-9,7,-18,7);if(s.G.set.mute){Ln('#ff8a70',4,9,-7,21,7);Ln('#ff8a70',4,21,-7,9,7)}else{Arc('#fff7e8',4,4,0,9,-.9,.9);Arc('#fff7e8',4,4,0,17,-.9,.9)}},.95)}
muteIcon();icon($('menu').firstElementChild,()=>{for(const i of[-12,0,12])R('#fff7e8',-18,i-3,36,6,3)},.95);

/* ---------- The tram ride and the finale ---------- */
function ride(a,rank){save();if(a===s.area&&!rank){enter(s,a);events();return}scene={k:'tram',a,rank,t:0,go:0};stick=null;AU.tone(660,{d:.3,g:.12});AU.tone(660,{d:.3,g:.12,w:.22})}
function land(){const{a,rank}=scene;scene=null;enter(s,a);events();if(rank){const n=s.M.N[s.M.arena];s.p.x=n.x;s.p.y=n.y+n.r-60;startFight(s,rank);cam.x=n.x;cam.y=n.y}else{const A=AREAS[a];banner(A.n,A.tag,2.2)}save()}
/* Anything owed after a boss (its gift, and the ending) waits in the save until it has been given. */
function owed(){if(paused||scene||s.fight||s.dead||bossW>0||cardQ.length)return;const G=s.G;if(G.offer)cardQ.push({offer:s.offer=G.offer});else if(G.end&&G.own.rest!=null)startEnd()}
function startEnd(){s.G.end=1;scene={k:'end',t:0};paused=null;save()}
function endEnd(){s.G.end=0;$('card').hidden=true;scene=null;enter(s,6);events();toast('The <b>Encore Stage</b> and boss encores are on the map','gold');save()}
function drawScene(){VB=null;const w=420,h=wide?760:w*ch/cw,k=cv.height/h,t=scene.t,ox=(cv.width/k-w)/2,xl=-ox,wf=w+ox*2;x=X;x.setTransform(k,0,0,k,ox*k,0);
  if(scene.k==='tram'){const A=PAL[s.area],B=PAL[scene.a],f=clamp(t/2.6,0,1);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,mix(mix(A.v,B.v,f),'#ffffff',.35));g.addColorStop(1,mix(A.v,B.v,f));x.fillStyle=g;x.fillRect(xl,0,wf,h);
    for(let i=0;i<9+ox/40;i++){const X1=((hash(i,3)*(wf+280)-t*(60+i*26))%(wf+280)+wf+280)%(wf+280)-140+xl,Y1=h*.12+hash(i,8)*h*.8;x.globalAlpha=.5;El('#fff',X1,Y1,60+i*4,14+i);El('#fff',X1+26,Y1-10,32,14);x.globalAlpha=1}
    x.fillStyle=mix(A.g,B.g,f);const nh=Math.ceil(wf/170)+3;for(let i=0;i<nh;i++){const X1=((i*170-t*150)%(nh*170)+nh*170)%(nh*170)-170+xl;x.beginPath();x.ellipse(X1,h*.86,110,46,0,0,7);x.fill()}
    Ln('#2a2140',3,xl-10,h*(.36+.06*ox/w),w+ox+10,h*(.3-.06*ox/w));const X2=w*.5+Math.sin(t*2)*4,Y2=h*.52+Math.sin(t*3)*3;at(X2,Y2,Math.sin(t*2.4)*.05,2.1,2.1,()=>{R('#4b4258',-2,-92,4,36);R(INK,-36,-60,72,62,10);R('#e8503f',-34,-58,68,58,9);R('#ff7a62',-34,-58,68,12,9);R('#bfeaf2',-27,-42,54,24,4);x.save();x.beginPath();x.rect(-27,-42,54,24);x.clip();at(-11,-11,0,.8,.8,()=>hero({face:1,run:0,mood:'joy',inst:null},clock));at(13,-10,0,.8,.8,()=>FOLK.Oswin(clock));x.restore();R('#ffcf4a',-34,-14,68,5)});
    U=1.1;label(AREAS[scene.a].n,w/2,h*.17,31,'#fff');label(scene.rank?'Encore '+scene.rank+' with '+AREAS[scene.a].boss:'Saved. A good place to stop, or carry on',w/2,h*.17+30,15,'#fff')}
  else{/* finale: every island plays together */const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#241a4d');g.addColorStop(.6,'#7a3f86');g.addColorStop(1,'#ff9a6a');x.fillStyle=g;x.fillRect(xl,0,wf,h);for(let i=0;i<40;i++){x.globalAlpha=.4+.6*Math.abs(Math.sin(clock*1.3+i));El('#fff',xl+hash(i,1)*wf,hash(i,2)*h*.45,1.6)}x.globalAlpha=1;
    const gy=h*.655;for(let i=0;i<4;i++){const c=(t*.55+i*.25)%1,X1=60+hash(i+Math.floor(t*.55+i*.25)*5,4)*300,Y1=h*.32-hash(i,Math.floor(t*.55+i*.25))*h*.12;if(t<1)break;x.globalAlpha=1-c;for(let q=0;q<14;q++){const a=q*TAU/14;El(['#ffcf4a','#7fd6cb','#ff8a62','#b7a2ff'][i],X1+Math.cos(a)*c*80,Y1+Math.sin(a)*c*80+c*c*26,3.6*(1-c)+1)}}x.globalAlpha=1;
    El('#3a2450',w/2,gy+20,250,64);El('#c98053',w/2,gy+6,205,46);El('#e0a06a',w/2,gy,190,38);R('#6b2f4a',60,gy-190,12,190,4);R('#6b2f4a',348,gy-190,12,190,4);F('#e8503f',()=>{x.moveTo(40,gy-176);x.quadraticCurveTo(210,gy-300,380,gy-176);x.closePath()});for(let i=0;i<9;i++)El(i%2?'#ffcf4a':'#fff',56+i*38.5,gy-172,9,11);
    const j=i=>-Math.abs(Math.sin(clock*4+i*.8))*7;BOSS.slice(0,6).forEach((b,i)=>at(56+i*62,gy-28+j(i)*.6+(i%2)*4,0,.52,.52,()=>BART[i]({ph:0,busy:0},clock,0)));at(w/2,gy-82,0,.42,.42,()=>BART[6]({ph:0,busy:0},clock,0));
    AREAS.slice(0,7).forEach((A,i)=>{if(i===6)return;at(72+i*56,gy+10+j(i+2),0,.95,.95,()=>FOLK[A.Q[0].who](clock))});Object.keys(MOBS).forEach((m,i)=>{if(m==='jing')return;const r=i/7|0,c=i%7;at(42+c*56+(r%2)*22,gy+54+r*32+j(i),0,.72,.72,()=>MART[m]({D:MOBS[m],t:m,ph:i,st:'idle',fa:1.5,stun:0,mv:0},clock,Math.sin(clock+i)))});
    at(w/2,gy+30+j(9),0,1.5,1.5,()=>hero({face:1,run:0,mood:'sing',inst:s.G.eq,swg:Math.sin(clock*4)>.4?.12:0,sa:-.6},clock));for(let i=0;i<7;i++){const f=(clock*.4+i/7)%1;x.globalAlpha=1-f;Note(['#ffcf4a','#7fd6cb','#ff8a62','#fff'][i%4],60+i*50+Math.sin(f*6+i)*14,gy-40-f*160,1.5,Math.sin(f*7))}x.globalAlpha=1;
    U=1.1;if(t<4){x.globalAlpha=clamp(t,0,1);label('Everyone is awake',w/2,h*.13,33,'#ffdf4a');label('Listen to that',w/2,h*.13+31,18,'#fff');x.globalAlpha=1}
    if(t>3.6&&$('card').hidden){const G=s.G,c=$('card');c.dataset.k='end';c.innerHTML=`<h2>You woke the Quiet</h2><p>${G.c.wake.toLocaleString('en')} creatures woken, ${G.c.perf} perfect dodge${G.c.perf===1?'':'s'}, ${Object.keys(G.own).length} of 14 instruments.</p><p>Everything is saved, so this is a fine place to stop. If you want more, the crowd has harder boss encores and a stage with no last wave.</p><div class="row"><button class="big" data-act="encend">Carry on</button></div>`;c.hidden=false;cardT=clock}
    const b=Math.floor(t/.28);if(b!==scene.b){scene.b=b;const a=[0,2,4,7,4,9,7,4,5,7,9,12,9,7,4,2][b%16];AU.tone(261.6*Math.pow(2,([0,2,4,7,9][a%5]+12*Math.floor(a/5))/12),{d:.4,g:.12});if(b%2===0)AU.tone(261.6*Math.pow(2,([0,2,4,7,9][(a+2)%5]+12*Math.floor((a+2)/5))/12),{d:.4,g:.07});if(b%4===0)AU.tone(100,{to:44,d:.2,t:'sine',g:.25});AU.noise(.04,{t:'highpass',f:6000,g:.04})}}}

/* ---------- Touch, mouse and keys ---------- */
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')kb=false;AU.on();e.preventDefault();if(scene){if(scene.k==='tram'&&scene.t>.35)scene.t=9;return}if(paused==='card'){if(clock-cardT>.5&&$('card').dataset.k==='got')closeCard();return}if(paused||stick)return;stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!stick||e.pointerId!==stick.id)return;stick.x=e.clientX;stick.y=e.clientY;const a=stick.x-stick.x0,b=stick.y-stick.y0,d=hyp(a,b);if(d>8)s.G.tut.move=1;if(d>50){stick.x0=stick.x-a/d*50;stick.y0=stick.y-b/d*50}});
/* A quick flick dodges that way; a quick tap dodges the way you face. */
const drop1=e=>{if(!stick||e.pointerId!==stick.id)return;const a=stick.x-stick.sx,b=stick.y-stick.sy,d=hyp(a,b),q=performance.now()-stick.t;if(e.type==='pointerup'&&s.G.tut.move){if(q<210&&d>26){inq.dodge=1;inq.da=Math.atan2(b,a)}else if(q<170&&d<9){inq.dodge=1}}stick=null};
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,drop1);
for(const[i,k]of[['ba','a'],['bb','b'],['bd','dodge']]){const e=$(i);e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();AU.on();if(paused||scene)return;inq[k]=1;inq[k+'T']=clock;e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),110)})}
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;kb=true;const k=KM[e.code];if(k&&!paused){e.preventDefault();keys[k]=1;s.G.tut.move=1;AU.on();return}if(e.repeat)return;if(e.code==='KeyM'||e.code==='Escape'){if(paused==='panel')closeMenu();else openMenu();return}if(paused||scene)return;if(e.code==='Space'){e.preventDefault();inq.dodge=1;inq.dodgeT=clock}if(e.code==='KeyJ'||e.code==='Digit1'){inq.a=1;inq.aT=clock}if(e.code==='KeyK'||e.code==='Digit2'){inq.b=1;inq.bT=clock}if(e.code==='KeyE'&&!$('ctx').hidden)act($('ctx').dataset.act)});
addEventListener('keyup',e=>{delete keys[KM[e.code]]});
const calmDown=()=>{keys={};stick=null;inq={}};addEventListener('blur',calmDown);document.addEventListener('visibilitychange',()=>{calmDown();if(document.hidden){save();try{AU.c&&AU.c.suspend()}catch(e){}}else{last=0;try{AU.c&&AU.c.resume()}catch(e){}}});addEventListener('pagehide',save);
stage.addEventListener('contextmenu',e=>e.preventDefault());
function input(){let a=(keys.r|0)-(keys.l|0),b=(keys.d|0)-(keys.u|0);if(!a&&!b&&stick){a=stick.x-stick.x0;b=stick.y-stick.y0;const d=hyp(a,b);if(d<7)a=b=0;else{const m=Math.min(1,d/30);a=a/d*m;b=b/d*m}}
  const o={x:a,y:b,dodge:inq.dodge,da:inq.da,a:inq.a,b:inq.b};if(inq.a&&s.p.ca<=0){s.G.tut.cast=1}if(inq.b&&s.p.cb<=0&&s.d.mast>=2)s.G.tut.castb=1;
  /* a press just before a skill is ready still counts */for(const[k,c]of[['a',s.p.ca],['b',s.p.cb],['dodge',s.p.dn>0?0:1]])if(inq[k]&&(c<=0||clock-(inq[k+'T']||0)>.25)){delete inq[k];if(k==='dodge')delete inq.da}return o}

/* ---------- The frame loop ---------- */
function tick(now){size();const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;clock+=dt;
  if(scene){scene.t+=dt;if(scene.k==='tram'&&scene.t>2.6)land();if(scene){hud();if(banT>0)$('banner').hidden=true;drawScene();MU.run&&scene.k!=='end'&&MU.run();requestAnimationFrame(tick);return}}
  if(!paused){if(hold>0)hold-=dt;else{acc+=dt;let n=0;while(acc>=1/60&&n++<4){step(s,input(),1/60);acc-=1/60;if(s.ev.length)events();if(scene)break}if(n>=4)acc=0}
    pace+=hyp(s.p.vx,s.p.vy)*dt*.085;if(moodT>0)moodT-=dt;saidT-=dt;hurtF=Math.max(0,hurtF-dt);if(bossW>0)bossW-=dt;owed();notices(dt);if(cardQ.length&&!s.fight&&!s.dead)showCard();if((saveT-=dt)<0)save();hints(dt);
    if(s.boss&&s.boss.tired<=0&&s.boss.wasT)s.G.tut.tired=1;if(s.boss)s.boss.wasT=s.boss.tired>0}
  else if(s.ev.length)events();
  if(bloom)bloom.t+=dt;sq*=Math.exp(-13*dt);shake=Math.max(0,shake-dt*.9);
  for(const q of parts){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;const f=q.k===3?1:Math.exp(-3*dt);q.vx*=f;q.vy*=f}parts=parts.filter(q=>q.t>0);for(const f of fxs)f.t+=dt;fxs=fxs.filter(f=>f.t<f.T);for(const n of nums){n.t+=dt;n.y-=(46-n.t*30)*dt;n.x+=n.vx*dt}nums=nums.filter(n=>n.t<(n.T||.75));
  /* camera */const p=s.p,ar=s.M.N[s.M.arena];let tx=p.x+p.vx*.22,ty=p.y+p.vy*.16-6,tv=baseW;if(s.fight||s.stage){const b=s.fight?s.boss:ar;tx=p.x*.55+(b.x*.4+ar.x*.6)*.45;ty=p.y*.6+(b.y*.4+ar.y*.6)*.4;tv=wide?baseW:500}
  const e=1-Math.exp(-(s.fight?5:7)*dt);cam.x+=(tx-cam.x)*e;cam.y+=(ty-cam.y)*e;vw+=(tv-vw)*(1-Math.exp(-4*dt));
  if(banT>0&&(banT-=dt)<=0)$('banner').hidden=true;hud();if(paused!=='panel'||wide)draw();MU.run();requestAnimationFrame(tick)}
/* ---------- Start: straight into play. A hat left out earns a little while you are away, up to four hours. ---------- */
size();events();
if(old){const G=s.G,away=G.last?clamp((Date.now()-G.last)/1000,0,T.tipCap):0;if(G.last&&away>900&&G.c.wake>20){const v=Math.round(away/60*T.coin(G.lvl)*.55);G.coins+=v;coinShow=G.coins-v;const c=$('card');c.dataset.k='tip';c.innerHTML=`<h2>Welcome back</h2><p>You left your hat out. Passers-by dropped in <b>${v.toLocaleString('en')} brass</b>.</p><p>It fills for up to four hours, and nothing is lost if you stay away longer.</p><div class="row"><button class="big" data-act="tip">Keep playing</button></div>`;c.hidden=false;paused='card'}if(G.won&&G.own.rest==null){G.offer=['rest'];G.end=1}save()}
requestAnimationFrame(tick);

/* own.js */
// Wake the Quiet: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,tip=false,nextI=0,lineup=[];
/* nothing said, thrown or owed in the show is left over */
const wipe=()=>{for(const q of live)q.el.remove();live=[];nq=[];cardQ=[];s.ev=[];$('card').hidden=true;$('banner').hidden=true;banT=0;paused=scene=stick=null;inq={};keys={};hold=shake=0;bossW=0};
const begin=()=>{wipe();const G=freshG();G.set=kept.set;G.lvl=5;G.st.pow=8;G.st.voi=8;G.c.wake=20;G.aq[0]=[2,2];G.stT=G.evT=1e6;G.fT=1e9;
   lineup=['harp','horn','flute','drum','bells','wire','sticks','squeeze'];for(const i of lineup){G.own[i]=112;G.seen[i]=1}for(const g of GOALS)G.goal[g[0]]=1;for(const k of ['move','cast','castb','dodge','grow','tired'])G.tut[k]=1;G.eq='harp';nextI=9;
   s.G=G;s.nh=null;s.drops=[];enter(s,0);const n=s.M.N[s.M.gr[0]];s.p.x=n.x;s.p.y=n.y+70;for(const m of s.mobs)m.born=0;s.ev=[];arrive()};
Page.own({
 save,
 button:'#mute',
 muted:()=>s.G.set.mute,
 still:()=>paused==='panel'||!!scene&&scene.k==='end',
 tell:()=>`Level ${s.G.lvl}, on ${AREAS[s.area].n}. ${Math.min(7,s.G.open)} of 7 islands open. Instruments found: ${Object.keys(s.G.own).length}.`,
 // it walks up to whoever is nearest, steps off the red ground, and picks up another instrument every few seconds
 show:{
  start(){tip=paused==='card';kept=s.G;begin()},
  step(){if(cardQ.length||scene||paused)wipe();const G=s.G,p=s.p,I=INST[G.eq];if(s.dead||s.fight)return begin();p.hp=Math.max(p.hp,s.d.hp*.45);G.pts=0;G.fT=1e9;s.find=null;
   const q=quest(s);if(!q||q.k!=='kill')G.aq[0]=[pick([0,2,4]),0];
   if((nextI-=.05)<0){nextI=8;equip(s,lineup[(lineup.indexOf(G.eq)+1)%lineup.length]);p.ca=.6;p.cb=2.5;if(G.lvl>8){G.lvl=5;G.xp=0;derive(s)}}
   const bad=s.tele.find(t=>!t.dead&&t.T-t.t<.4&&inTele(t,p.x,p.y,T.pr+8)),m=near(s,p.x,p.y,420)||qTarget(s,q);let a=0,b=0;
   if(m){const r=route(s,m.x,m.y),dx=r.x-p.x,dy=r.y-p.y,d=hyp(dx,dy)||1,e=hyp(m.x-p.x,m.y-p.y),far=clamp(I.range*.62,46,135),w=Math.sin(s.t*.9)>0?1:-1;
    if(e>far+18){a=dx/d;b=dy/d}else if(e<far-26){a=-dx/d*.8;b=-dy/d*.8}else if(G.eq!=='harp'){a=-dy/d*w*.55;b=dx/d*w*.55}
    if(e<Math.max(90,I.range*.8)&&hyp(m.x-p.x,m.y-p.y)<300){if(p.ca<=0){inq.a=1;inq.aT=clock}else if(p.cb<=0&&p.ca>1){inq.b=1;inq.bT=clock}}}
   if(bad){const c=bad.k==='l'?segd(p.x,p.y,bad,{x:bad.x+Math.cos(bad.a)*bad.len,y:bad.y+Math.sin(bad.a)*bad.len}):bad,x=p.x-c.x||.1,y=p.y-c.y,d=hyp(x,y)||1;a=x/d;b=y/d;if(p.dn>0){inq.dodge=1;inq.da=Math.atan2(b,a);inq.dodgeT=clock}}
   stick={id:-1,x0:0,y0:0,x:a*30,y:b*30,sx:0,sy:0,t:0}},
  // somebody new goes on from here with two twigs, and nobody attacks until they move. Anybody else is back at camp
  end(){wipe();s.drops=[];s.nh=s.rift=s.find=s.named=s.big=null;s.q=[];const G=kept,p=s.p;s.G=G;kept=null;
   if(!G.c.wake&&!G.tut.move){s.shots=[];s.es=[];s.tele=[];s.zones=[];s.pals=[];s.streak=s.slow=s.stop=s.ring=0;const{x,y,fx,fy}=p;s.p={x,y,vx:0,vy:0,fx,fy,hp:1,inv:4,cd:0,ca:0,cb:0,dg:0,dn:1,still:0,dash:null,hurt:9,safe:0};s.d=null;derive(s);s.p.hp=s.d.hp;for(const m of s.mobs){m.st='idle';m.hide=0}for(const k in mem)delete mem[k];btnKey='';coinShow=0;colK=satOf();bloom=null;said=''}
   else{enter(s,G.area);events();if(tip){$('card').hidden=false;paused='card'}}
  }
 }
});

}