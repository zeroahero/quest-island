/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{"use strict";
/* SIM: the rules. No page in here; seeded chance; runs alone in Node. */
const LIM=10,FUSE=5,OLD=12,CAP=6,SMALL=8; /* eight front pages' worth of little items fill a column too */
const rnd=s=>{s.seed=(s.seed+0x6D2B79F5)|0;let t=Math.imul(s.seed^s.seed>>>15,1|s.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)];
/* kinds of gossip, each with one rule of its own */
const KIND=[
 {id:'plain',n:'Weather',who:['moon','hat','cat'],rule:'No tricks. What you see is what you get.',say:'Fine weather. Nothing odd today.'},
 {id:'geese',n:'Geese',who:['goose'],rule:'Geese always arrive in twos.',say:'Geese always come in twos.'},
 {id:'food',n:'Food',who:['pear','beaker','spoon'],rule:'Goes stale: after ten stops it loses a quarter at every stop.',say:'Food goes stale. Don’t send it round too long.'},
 {id:'love',n:'Romance',who:['baker','mayor','mare'],rule:'Catches fire from anything that is times three or more, but burns for three stops longer.',say:'Romance catches fire easily, and burns longer.'},
 {id:'lost',n:'Lost things',who:['coat','hat','boat'],rule:'Four more people hear of it each time it goes round.',say:'Lost things: four more people each time round.'},
 {id:'hush',n:'Secrets',who:['mouse','house','chair'],rule:'Will not listen to its first two machines, but can grow taller before it bursts.',say:'Secrets ignore the first two machines they meet.'},
 {id:'ghost',n:'Ghosts',who:['ghost','bat'],rule:'Bursts sooner, but everything that multiplies does one better.',say:'Ghosts burst sooner, but multiply better.'}];
/* what a rumour can be about; the telephone hears the next one along */
const RING=[['baker','beaker','beagle','eagle'],['mayor','mare','bear','pear','chair'],['goat','coat','boat','ghost'],['goose','moose','mouse','house'],['moon','spoon','balloon','baboon'],['cat','hat','bat']];
const WHO=RING.flat(),MANY={mouse:'mice',goose:'geese',moose:'moose'};
const mishear=w=>{const r=RING.find(r=>r.includes(w));return r[(r.indexOf(w)+1)%r.length]};
const DID=[['sneeze','sneezed'],['sing','sang'],['fly','flew over the roofs'],['pond','fell in the pond'],['egg','laid an egg'],['roof','got stuck on a roof'],['shop','opened a shop'],['hats','lost a hat'],['run','ran away'],['grow','grew in the night'],['sleep','fell asleep standing up'],['dance','danced in the street'],['wed','got married'],['rain','made it rain']];
/* a rumour: t = people talking, h = how tall the tale is, lim = where it bursts */
const mul=(r,k)=>{if(r.kind===6)k++;r.t*=k;if(r.kind===3&&k>=3)ignite(r)};
const ignite=r=>{if(r.wet>0||r.fire>0||r.gold)return false;r.fire=FUSE+(r.kind===3?3:0);return true};
const cool=(r,n)=>{const was=r.fire>0;r.fire=0;r.wet=Math.max(r.wet,n);return was};
const back=t=>+String(t).split('').reverse().join('');
/* 30 machines. u = times it works on one rumour, h = how much taller it makes the tale */
const MACH={
 aunt:{n:'The Aunt',s:'+3',u:3,h:1,d:'Adds a detail. Three more people talk.',f:r=>{r.t+=3},say:1},
 window:{n:'The Window',s:'×2',u:2,h:2,d:'Shouts it across the yard. Twice the people, and a taller tale.',f:r=>{mul(r,2);r.lv=Math.min(3,r.lv+1)}},
 phone:{n:'The Telephone',s:'+5',u:2,h:1,d:'Five more people, but it always mishears who.',f:r=>{r.t+=5;r.who=mishear(r.who)}},
 prof:{n:'The Professor',s:'▼3',u:2,h:-3,d:'Explains it. The tale comes down by three.',f:r=>{r.by=1}},
 barber:{n:'The Barber',s:'+2 each',u:2,h:1,d:'Two more people for every different machine it has met.',f:r=>{r.t+=2*r.met.length}},
 choir:{n:'The Choir',s:'×2 to 40',u:3,h:1,d:'Doubles it, but only while fewer than forty people talk.',ok:r=>r.t<40,f:r=>mul(r,2)},
 post:{n:'The Postman',s:'+6 a lap',u:4,h:0,d:'Six more people for every time it has been round.',ok:r=>r.loops>0,f:r=>{r.t+=6*r.loops}},
 whisper:{n:'The Whisperer',s:'+1 ▼1',u:99,h:-1,d:'One more person, and the tale comes down by one. Never tires.',f:r=>{r.t+=1}},
 key:{n:'The Keyhole',s:'×3 fire',u:2,h:1,d:'Three times the people, and it catches fire.',f:r=>{mul(r,3);ignite(r)}},
 deny:{n:'The Denial',s:'puts out',u:99,h:-1,d:'Puts out a fire. A rumour denied while burning doubles.',ok:r=>r.fire>0||r.h>0,f:r=>{if(cool(r,4))mul(r,2);r.no=1}},
 cook:{n:'The Cook',s:'▼ all +3',u:1,h:0,d:'Boils the tale right down. Three people for every step it was tall.',ok:r=>r.h>0,f:r=>{r.t+=3*r.h;r.h=0}},
 parrot:{n:'The Parrot',s:'again',u:2,h:0,d:'Does whatever the last machine did, once more.',ok:r=>!!r.last,f:(r,S,m)=>{const d=MACH[r.last];if(!d.ok||d.ok(r,S,m))act(r,S,m,d)}},
 fresh:{n:'The Newcomer',s:'afresh',u:1,h:0,d:'Has heard nothing yet, so every machine works on it again. Once only.',once:1,f:(r,S,m)=>{r.u={};r.again=1}},
 stove:{n:'The Stove',s:'fire +4',u:2,h:0,d:'Sets it on fire. Burning gossip spreads by itself until it is gone.',f:r=>{r.t+=4;ignite(r)}},
 market:{n:'The Market',s:'+2 / ×3 hot',u:2,h:1,d:'Two more people. If it is on fire, three times as many.',f:r=>{r.fire>0?mul(r,3):r.t+=2}},
 brolly:{n:'The Umbrellas',s:'+4 damp',u:2,h:0,d:'Four more people, and it cannot catch fire for eight stops.',f:r=>{r.t+=4;cool(r,9)}},
 crier:{n:'The Town Crier',s:'×4',u:1,h:5,d:'Four times the people, and a very much taller tale.',f:r=>{mul(r,4);r.loud=1}},
 twins:{n:'The Twins',s:'1 → 2',u:1,h:0,d:'Makes two of it, each half as tall and told to half the people.',ok:r=>r.t>1&&r.gen<2,f:(r,S)=>{r.t=Math.ceil(r.t/2);r.h=Math.ceil(r.h/2);r.gen++;S.born.push({...r,u:{...r.u},met:[...r.met]})}},
 tea:{n:'The Tea Table',s:'2 → 1',u:1,h:0,d:'Waits for a second rumour and makes the two into one.',hold:1,f:()=>{}},
 fish:{n:'The Fishmonger',s:'+15 if tall',u:3,h:1,d:'Fifteen more people, if the tale is already six tall.',ok:r=>r.h>=6,f:r=>{r.t+=15}},
 school:{n:'The Schoolroom',s:'→ next 10',u:3,h:1,d:'Children round everything up to the next ten.',f:r=>{r.t=(Math.floor(r.t/10)+1)*10}},
 mirror:{n:'The Mirror',s:'12 → 21',u:1,h:1,d:'Reads the number backwards. Nineteen becomes ninety-one.',f:r=>{r.t=Math.max(1,back(r.t))}},
 ice:{n:'The Ice Man',s:'cold',u:2,h:-1,d:'Puts out a fire, and the next machine cannot make the tale taller.',f:r=>{cool(r,2);r.ice=1}},
 dog:{n:'The Dog',s:'back 2',u:1,h:0,d:'Carries it back two places to go through them again.',f:r=>{r.fetch=2}},
 dentist:{n:'The Dentist',s:'▼ all ÷2',u:1,h:0,d:'The tale is flat as paper again, but half the people leave.',ok:r=>r.h>0,f:r=>{r.h=0;r.t=Math.ceil(r.t/2)}},
 quiet:{n:'The Quiet Room',s:'×3 alone',u:2,h:1,d:'Three times the people, if the places before and after it are empty.',ok:(r,S,m)=>{const i=S.mill.indexOf(m);return !(S.mill[i-1]||S.mill[i+1])},f:r=>mul(r,3)},
 lamp:{n:'The Lamplighter',s:'next twice',u:2,h:0,d:'The next machine works twice.',f:r=>{r.echo=1}},
 bell:{n:'The Bell',s:'3rd ×5',u:1,h:1,d:'Rings for every third rumour: five times the people.',ring:1,f:(r,S,m)=>{m.c=((m.c||0)+1)%3;if(!m.c)mul(r,5)}},
 lawyer:{n:'The Lawyer',s:'bursts +5',u:1,h:0,d:'Swears to it. It can grow five taller before it bursts.',f:r=>{r.lim+=5}},
 dice:{n:'The Goose in Charge',s:'×1 to ×4',u:2,h:1,d:'Times one, two, three or four. Nobody knows, least of all the goose.',f:(r,S)=>mul(r,S.dry?2:1+Math.floor(rnd(S)*4))}};
const IDS=Object.keys(MACH);
const act=(r,S,m,d)=>{d.f(r,S,m);if(d.h>0&&r.ice)r.ice=0;else r.h=Math.max(0,r.h+d.h)};
let RID=1;
const newRumour=(S,kind)=>{const K=KIND[kind],tw=S.E.tw;return{wing:0,gold:0,over:-1,id:RID++,kind,who:pick(S,K.who),did:Math.floor(rnd(S)*DID.length),t:1,h:0,lim:(kind===5?14:kind===6?7:LIM)+(tw==='low'?-3:tw==='high'?6:0),fire:0,wet:0,u:{},met:[],loops:0,stops:0,gen:0,lv:0,hush:kind===5?2:0,last:'',bits:[],at:-1,to:0,q:0,L:1,wait:0}};
/* one rumour reaches place i. Tells what happened: '', did, dull, hush, burn, burst, hold */
const visit=(S,r,i)=>{r.stops++;if(r.quiet)return S.mill[i]&&!S.mill[i].off?'quiet':'';const m=S.mill[i];let ev='';
 if(r.wet>0)r.wet--;
 if(r.fire>0){r.fire--;if(!r.fire){r.dead=1;return'burn'}r.t+=Math.max(1,Math.ceil(r.t*.2))}
 if(r.kind===2&&r.stops>10)r.t=Math.max(1,Math.floor(r.t*.75));
 if(S.E.damp&&S.E.damp.includes(i))cool(r,2);
 if(!m||m.soot>0)return ev;
 if(r.wing){r.wing=0;r.over=i;return'over'}
 const d=MACH[m.id];
 if(r.hush>0){r.hush--;return'hush'}
 if((r.u[m.k]||0)>=d.u+(d.once?0:m.p||0)||d.once&&r.again||d.ok&&!d.ok(r,S,m))return'dull';
 const n=r.echo&&m.id!=='lamp'?2:1;if(n>1)r.echo=0;
 r.u[m.k]=(r.u[m.k]||0)+1;
 if(!r.met.includes(m.id))r.met.push(m.id);
 if(d.hold){if(S.dry)r.t*=2;return'hold'}
 for(let j=0;j<n;j++)if(!d.ok||d.ok(r,S,m))act(r,S,m,d);
 if(m.id!=='parrot'&&m.id!=='lamp'&&m.id!=='fresh')r.last=m.id;
 r.t=Math.min(99999,Math.round(r.t));
 r.bits.push([m.id,Math.floor((r.stops*7+r.id*3)%6)]);if(r.bits.length>2)r.bits.shift();
 if(r.h>r.lim){r.dead=1;return'burst'}
 return'did'};
/* what would come out after L times round? (for the simulated players; the page never tells) */
const trace=(S,L,kind=S.E.kinds[0])=>{const s={mill:S.mill,E:S.E,seed:1,dry:1,born:[]},l=loopOf(S.E),r=newRumour(s,kind);let i=0,g=0;const cs=S.mill.map(m=>m&&m.c),sm=S.mill.map(m=>m&&m.soot);S.mill.forEach(m=>{if(m){m.soot=0;m.c=1}});
 while(i<S.mill.length&&g++<200){visit(s,r,i);if(r.dead)break;if(r.fetch){i=Math.max(0,i-r.fetch);r.fetch=0;continue}
  if(l&&i===l[1]&&r.loops<L){r.loops++;if(r.kind===4)r.t+=4;i=l[0]}else i++}
 S.mill.forEach((m,j)=>{if(m){m.c=cs[j];m.soot=sm[j]}});return r.dead?0:r.t};
/* the mill is rows by cols places; loop A is the first two rows, B the last two */
const loopOf=E=>!E.loop?null:E.loop==='A'?[0,2*E.cols-1]:[(E.rows-2)*E.cols,E.rows*E.cols-1];
const COST=[0,.15,.35,.6,.9,1.2,1.6,2,2.5];
const costOf=S=>{const k=S.open.filter(Boolean).length-S.free;return Math.round(S.T*COST[Math.min(8,Math.max(0,k))])};
/* begin an edition. pool = machines known; keep = the one brought along */
const begin=(E,pool,keep,seed)=>{const N=E.rows*E.cols,S={E,seed:seed|0,T:E.T,mill:Array(N).fill(null),open:Array(N).fill(false),offer:{},ink:0,cols:[],free:0,run:[],born:[],ev:[],pool:[...pool],sw:!!E.loop&&!E.shut,t:0,drop:0,k:1,scraps:0,burst:0,burnt:0,looped:0,wings:0,rv:0,asks:0,best:0,small:0,over:0,last:0,miss:{}};
 (E.block||[]).forEach(i=>S.open[i]=null);
 for(const i in E.fixed||{}){S.mill[i]={id:E.fixed[i],k:S.k++,p:0,fix:1};S.open[i]=true;S.free++}
 const a=S.open.findIndex((o,i)=>o===false&&(!E.first||i===E.first));
 if(keep){S.mill[a]={id:keep.id,k:S.k++,p:keep.p||0};S.open[a]=true;S.free++}
 S.open[S.open.indexOf(false)]=true;return S};
/* three to choose from: the newest is sure to be among the first, and at least one always raises the number */
const UP=['aunt','window','phone','barber','choir','key','school','dice','crier'];
const offers=(S,i)=>{if(S.E.free)return S.pool;if(S.offer[i])return S.offer[i];const have=S.mill.filter(Boolean).map(m=>m.id),out=[];
 const w=S.pool.filter(id=>(id!=='tea'&&id!=='bell'||!have.includes(id))&&(have.length||id!=='key'&&id!=='stove'));
 const add=l=>{l=l.filter(x=>!out.includes(x));if(l.length)out.push(pick(S,l))};
 const nw=S.E.nw;if(nw&&!S.shown&&w.includes(nw)){out.push(nw);S.shown=1}
 for(const x of S.E.need||[])if(out.length<2&&!have.includes(x)&&(S.miss[x]=(S.miss[x]||0)+1)>=2){out.push(x);S.miss[x]=0}
 add(w.filter(x=>UP.includes(x)));
 while(out.length<Math.min(3,w.length)){const l=w.filter(x=>!out.includes(x)),f=l.filter(x=>!have.includes(x));add(f.length&&rnd(S)<.7?f:l)}
 return S.offer[i]=out.slice(0,3).sort((a,b)=>IDS.indexOf(a)-IDS.indexOf(b))};
const put=(S,i,id)=>{if(!S.open[i]||S.mill[i]||!offers(S,i).includes(id))return false;S.mill[i]={id,k:S.k++,p:0};S.ev.push(['put',i,id]);return true};
const letGo=(S,m)=>{if(m&&m.hold){const r=m.hold;m.hold=null;r.wait=.2;S.run.push(r)}};
const swap=(S,a,b)=>{if(a===b||!S.open[a]||!S.open[b]||S.mill[a]?.fix||S.mill[b]?.fix)return false;[S.mill[a],S.mill[b]]=[S.mill[b],S.mill[a]];const o=S.offer[a];S.offer[a]=S.offer[b];S.offer[b]=o;letGo(S,S.mill[a]);letGo(S,S.mill[b]);S.ev.push(['swap',a,b]);return true};
const take=(S,i)=>{const m=S.mill[i];if(!m||m.fix)return false;letGo(S,m);S.mill[i]=null;const o=S.offer[i];if(o&&!o.includes(m.id))o[0]=m.id;else if(!o)S.offer[i]=[m.id,...offersFor(S,m.id)];S.ev.push(['take',i]);return true};
const offersFor=(S,id)=>S.pool.filter(x=>x!==id&&UP.includes(x)).slice(0,2);
const askCost=S=>Math.round(S.T*.2);
const ask=(S,i)=>{const c=askCost(S);if(S.ink<c)return false;S.ink-=c;S.asks++;delete S.offer[i];offers(S,i);return true};
/* open the next place as soon as it is paid for */
const grow=S=>{const i=S.open.indexOf(false);if(i<0)return;const c=costOf(S);if(S.ink>=c){S.ink-=c;S.open[i]=true;S.ev.push(['open',i])}};
/* a scoop: gold, told to a few people already, slow to burst and never on fire */
const gild=(S,r)=>{r.gold=1;r.t=Math.max(3,Math.ceil(S.T*.08));r.lim+=5;return r};
/* what the bird brings. Returns where it goes: a place, or -1 for the funnel */
const canOil=m=>m&&(m.p||0)<3&&MACH[m.id].u<99&&!MACH[m.id].once;
const gifts=S=>{const l=['scoop'];if(S.open.includes(false))l.push('ink','ink');if(S.mill.some(canOil))l.push('oil');if(S.run.filter(r=>!r.quiet&&r.at>=0).length>1)l.push('crowd');return l};
const gift=(S,k)=>{if(k==='ink'){const i=S.open.indexOf(false);if(i>=0){S.open[i]=true;S.ev.push(['open',i])}return i}
 if(k==='oil'){const l=S.mill.map((m,i)=>canOil(m)?i:-1).filter(i=>i>=0),i=pick(S,l);if(i===undefined)return-1;S.mill[i].p=(S.mill[i].p||0)+1;return i}
 if(k==='crowd'){for(const r of S.run)if(!r.quiet&&r.at>=0)r.t*=2;return-2}
 const r=gild(S,newRumour(S,pick(S,S.E.kinds)));S.run.push(r);return-1};
/* tap a piece of gossip: it grows wings and flies over the next machine. Tap again: it walks */
const wing=(S,r)=>{if(r.quiet||S.over)return false;r.gave=r.wing=r.wing?0:1;return true};
const scrap=S=>{const n=S.run.length+S.mill.filter(m=>m&&m.hold).length;if(S.over||n>=CAP)return false;const kd=pick(S,S.E.kinds),two=kd===1?2:1;for(let j=0;j<two;j++){const r=newRumour(S,kd);r.q=-j*.42;if(S.E.tw==='gold'&&S.scraps%4===3)gild(S,r);S.run.push(r)}S.scraps++;S.drop=(3.4+(two-1))*(S.E.tw==='rush'?.6:1);S.ev.push(['scrap',kd]);return true};
const V=1.35; /* places a second */
const step=(S,dt)=>{S.t+=dt;if(S.over)S.over+=dt;
 /* the other newspaper: it only fills its own page, and takes nothing */
 else if(S.E.race){const a=S.rv;S.rv=Math.min(3,S.rv+dt*3/S.E.race);if(Math.floor(a)<Math.floor(S.rv))S.ev.push(['bugle',Math.floor(S.rv)])}
 for(const m of S.mill)if(m&&m.soot>0)m.soot=Math.max(0,m.soot-dt);
 if(!S.over&&!S.E.end){S.drop-=dt;if(S.drop<=0)scrap(S)}
 const l=loopOf(S.E),N=S.mill.length;
 for(const r of [...S.run]){
  if(r.wait>0){r.wait-=dt;continue}
  r.q+=dt*V/r.L;if(r.q<1)continue;
  const i=r.at=r.to;r.q=0;r.L=1;
  if(i>=N){print(S,r);continue}
  const e=visit(S,r,i),m=S.mill[i];
  if(e)S.ev.push([e,i,r]);
  if(e==='burn'||e==='burst'){S.run.splice(S.run.indexOf(r),1);S[e==='burn'?'burnt':'burst']++;S.ink+=Math.min(Math.max(1,r.t),Math.ceil(S.T*.3));S.row=(S.row||0)+1;if(!S.over&&!S.E.free){little(S,Math.min(r.t,S.T)*.4);if(S.cols.length>=3){S.over=.001;S.ev.push(['done'])}}if(m)S.bad=m.k;/* its ink is not lost, so a mill that burns everything still grows */if(m&&e==='burn')m.soot=5;continue}
  if(e==='over'&&r.gave)S.wings++;
  if(e==='did')r.wait=.3;
  if(e==='hold'){if(m.hold){const o=m.hold;m.hold=null;r.t+=o.t;r.h=Math.max(r.h,o.h);r.met=[...new Set([...r.met,...o.met])];r.fire=Math.max(r.fire,o.fire);r.loops=Math.max(r.loops,o.loops);r.wait=.3;r.lv=Math.max(1,r.lv);S.ev.push(['did',i,r])}else{m.hold=r;r.to=i+1;S.run.splice(S.run.indexOf(r),1);continue}}
  while(S.born.length){const b=S.born.pop();b.id=RID++;b.at=i;b.to=i+1;b.wait=.75;route(S,b,i,l,1);S.run.push(b)}
  route(S,r,i,l)}
 if(!S.over)grow(S)};
const route=(S,r,i,l)=>{if(r.fetch){r.to=Math.max(0,i-r.fetch);r.fetch=0;r.L=1.4;return r.to}
 if(l&&i===l[1]&&S.sw&&(r.loops<OLD||S.E.end)){r.loops++;S.looped++;if(r.kind===4)r.t+=4;r.to=l[0];r.L=2.2;S.ev.push(['round',i,r])}else r.to=i+1;if(S.E.tw==='wind'&&!r.wing&&!r.quiet&&rnd(S)<.14)r.wing=1;return r.to};
const little=(S,t)=>{S.small+=t;if(S.small>=SMALL*S.T&&S.cols.length<3){S.small=0;S.cols.push({odds:1,t:0});S.ev.push(['odds'])}};
const print=(S,r)=>{S.run.splice(S.run.indexOf(r),1);if(r.quiet){S.ev.push(['hushed',0,r]);return}if(S.over)return;const n=S.E.free?0:Math.min(3-S.cols.length,Math.floor(r.t/S.T));for(let j=0;j<n;j++)S.cols.push({t:r.t,who:r.who,did:r.did,lv:r.lv,no:r.no,fire:r.fire>0,s:sentence(r),big:n,met:r.met,kind:r.kind,loops:r.loops});if(!n&&!S.E.free)little(S,r.t);S.best=Math.max(S.best,r.t);S.ink+=Math.min(Math.max(r.t,Math.ceil(S.T*.03)),S.T);S.row=0;S.last=r.t;S.ev.push(['print',n,r]);if(S.cols.length>=3){S.over=.001;S.ev.push(['done'])}};
/* the words */
const TAIL={aunt:['twice','on a Tuesday','in good shoes','before breakfast','with a cousin','again'],phone:['apparently','or so it sounded','hello?','with a K','I think','speak up'],barber:['and needs a trim','says everyone','at the back and sides','I heard it here','twice this week','under a towel'],prof:['says a professor','in theory','on average','more or less','according to a chart','technically'],key:['in secret','at midnight','behind the curtain','with the lights off','and told nobody','in slippers'],cook:['with gravy','for lunch','and butter','until tender','with a crust','and seconds'],post:['next door','at number nine','and then next door','in every street','by return of post','with a stamp on'],fish:['this big','THIS big','as long as my arm','as long as a street','it got away','with scales'],choir:['in harmony','la la la','all together now','in four parts','with feeling','amen'],whisper:['psst','quietly','don’t say I said','between us','softly','shh'],stove:['and it was hot','red hot','smoking','on fire','sizzling','too hot to touch'],market:['two for one','while stocks last','by the pound','fresh today','going fast','cheap'],brolly:['in the wet','under an umbrella','in a puddle','despite the drizzle','in boots','damply'],crier:['HEAR YE','OYEZ','LOUDLY','VERY LOUDLY','TO ALL','AT ONCE'],school:['about a hundred times','roughly','give or take','times ten','I counted','nearly'],mirror:['backwards','the other way round','sdrawkcab','left to right','in reverse','back to front'],ice:['in the cold','with a shiver','and froze','in mittens','on ice','brrr'],dentist:['with clean teeth','and said ah','open wide','numbly','and rinsed','ow'],quiet:['in total silence','alone','and nobody clapped','without a word','quietly','…'],bell:['ding','DONG','at noon','on the hour','ding dong','at the third stroke'],lawyer:['under oath','allegedly','signed and sealed','in triplicate','without prejudice','your honour'],dice:['honk','HONK','honk honk','says the goose','honk?','hoooonk'],twins:['both times','and so did the other','and vice versa','twice over','each','and again'],dog:['woof','and came back','and buried it','good boy','for a stick','again']};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const plural=w=>MANY[w]||w+'s';
const sentence=r=>{const w=['the '+r.who,'two '+plural(r.who),'eleven '+plural(r.who),'all the '+plural(r.who)][r.lv||0];let v=DID[r.did][1];if(r.lv){if(r.did===4)v='laid eggs';if(r.did===7)v='lost their hats';if(r.did===6)v='opened shops'}
 let s=w+' '+v;for(const [id,n] of (r.bits||[]).slice(-1))if(TAIL[id])s+=', '+TAIL[id][n];if(r.no)s='it is not true that '+s;s=cap(s);if(r.loud)s=s.toUpperCase();return/[?!…]$/.test(s)?s:s+'.'};

/* 32 editions. T = people a front-page story needs; nw = the new machine; dare = something extra to try */
const START=['aunt','window','phone'];
const EDS=[
{rows:2,cols:2,kinds:[0],T:10,dare:['few',3]},
{rows:2,cols:2,kinds:[0],T:20,nw:'prof',dare:['calm']},
{rows:2,cols:2,kinds:[0],T:50,nw:'choir',loop:'A',shut:1,dare:['big']},
{rows:3,cols:2,kinds:[0],T:120,nw:'post',loop:'A',dare:['about','spoon']},
{rows:3,cols:2,kinds:[1],T:110,nw:'barber',loop:'A',dare:['few',4]},
{rows:3,cols:2,kinds:[1],T:80,nw:'tea',loop:'B',need:['phone'],dare:['about','mouse']},
{rows:3,cols:2,kinds:[1,0],T:110,nw:'whisper',loop:'A',race:80,dare:['calm']},
{rows:3,cols:3,kinds:[1],T:90,nw:'cook',tw:'gold',loop:'A',block:[4],dare:['big']},
{rows:3,cols:3,kinds:[1,0],T:80,nw:'school',loop:'B',block:[1],dare:['once']},
{rows:3,cols:3,kinds:[2],T:60,nw:'key',loop:'A',damp:[6],dare:['few',4]},
{rows:3,cols:3,kinds:[2],T:60,nw:'deny',loop:'A',block:[7],need:['key'],dare:['hot']},
{rows:3,cols:3,kinds:[2,0],T:65,nw:'parrot',tw:'wind',loop:'B',need:['phone'],dare:['about','chair']},
{rows:3,cols:3,kinds:[2],T:450,nw:'market',loop:'A',fixed:{2:'key'},damp:[5],dare:['calm']},
{rows:3,cols:2,kinds:[2,1],T:200,nw:'brolly',loop:'A',race:80,dare:['once']},
{rows:3,cols:3,kinds:[3],T:160,nw:'fresh',loop:'A',dare:['big']},
{rows:3,cols:3,kinds:[3],T:150,nw:'ice',tw:'rush',loop:'B',damp:[4],need:['phone'],dare:['about','beagle']},
{rows:3,cols:3,kinds:[3,0],T:180,nw:'stove',loop:'A',need:['market'],dare:['hot']},
{rows:3,cols:3,kinds:[3,2],T:85,nw:'crier',loop:'A',block:[3,5],race:85,dare:['few',3]},
{rows:3,cols:3,kinds:[4],T:125,nw:'lamp',loop:'A',need:['phone'],dare:['about','ghost']},
{rows:3,cols:3,kinds:[4],T:115,nw:'fish',tw:'gold',loop:'B',fixed:{4:'window'},dare:['calm']},
{rows:3,cols:3,kinds:[4,1],T:140,nw:'twins',loop:'A',block:[8],dare:['few',4]},
{rows:3,cols:3,kinds:[4],T:60,nw:'mirror',loop:'B',race:95,dare:['big']},
{rows:3,cols:3,kinds:[4,3],T:150,nw:'dog',tw:'wind',loop:'A',damp:[1],dare:['once']},
{rows:3,cols:3,kinds:[5],T:75,nw:'lawyer',loop:'A',dare:['about','mouse']},
{rows:3,cols:3,kinds:[5],T:170,nw:'quiet',tw:'rush',loop:'A',block:[1,4],dare:['few',3]},
{rows:3,cols:3,kinds:[5,2],T:30,nw:'bell',loop:'B',race:80,dare:['hot']},
{rows:3,cols:3,kinds:[5,4],T:190,nw:'dentist',loop:'A',fixed:{6:'crier'},dare:['calm']},
{rows:3,cols:3,kinds:[6],T:280,nw:'dice',loop:'A',dare:['once']},
{rows:3,cols:3,kinds:[6],T:140,tw:'gold',loop:'B',block:[2],need:['fresh'],dare:['about','bat']},
{rows:3,cols:3,kinds:[6,3],T:85,loop:'A',race:80,damp:[8],dare:['few',4]},
{rows:3,cols:3,kinds:[0,1,2,3,4,5,6],T:100,loop:'A',dare:['big']},
{rows:3,cols:2,kinds:[0],T:1,loop:'A',end:1}];
/* each edition has a hand of about ten machines: the newest, what goes well with it, and a fixed mix of the others */
const GOES={post:['whisper'],barber:['phone'],tea:['twins','school'],cook:['crier','window'],key:['deny','cook'],deny:['key','market'],parrot:['window','key'],market:['key','deny'],brolly:['key','school'],fresh:['window','crier'],ice:['crier','key'],stove:['market','deny'],crier:['prof','cook'],lamp:['crier','window'],fish:['crier','lawyer'],twins:['tea','post'],mirror:['school','aunt'],dog:['choir','fish'],lawyer:['crier','window'],quiet:['prof','lawyer'],bell:['twins','aunt'],dentist:['crier','cook'],dice:['parrot','fresh']};
const known=n=>[...START,...EDS.slice(0,n+1).map(e=>e.nw).filter(Boolean)];
const poolAt=n=>{const all=known(n),E=EDS[n];if(all.length<=10)return all;const s={seed:n*977+5},has=x=>all.includes(x),out=[...new Set([E.nw,EDS[n-1].nw,...(GOES[E.nw]||[]),...(E.need||[])].filter(x=>x&&has(x)))],add=l=>{l=l.filter(x=>!out.includes(x));l.length&&out.push(pick(s,l))};
 while(out.filter(x=>UP.includes(x)).length<4)add(all.filter(x=>UP.includes(x)));
 for(const g of [['prof','whisper','cook','dentist'],['fresh','lamp','parrot','tea']])if(!out.some(x=>g.includes(x)))add(all.filter(x=>g.includes(x)));
 while(out.length<10)add(all);return out};
const DARE={few:n=>'Finish with '+n+' machines or fewer',calm:()=>'Let nothing burst or burn',big:()=>'Fill the whole page with one story',about:w=>'Print a front page about the '+w,once:()=>'Send nothing round again',hot:()=>'Print a front page still on fire',first:()=>'Fill the page before the Bugle does',wing:n=>'Let '+n+' pieces of gossip fly'};
const dareMet=S=>{const [k,v]=S.E.dare||[];return k==='few'?S.mill.filter(Boolean).length<=v:k==='calm'?!S.burst&&!S.burnt:k==='big'?S.cols.some(c=>c.big===3):k==='about'?S.cols.some(c=>c.who===v):k==='once'?!S.looped:k==='hot'?S.cols.some(c=>c.fire):k==='first'?S.rv<3:k==='wing'?S.wings>=v:false};
/* what a sensible player would get from this cellar: draw three, keep the best, a few times over. Gives the middle result */
const fair=(E,pool,n=15)=>{const out=[],l=loopOf(E);for(let k=1;k<=n;k++){const S=begin(E,pool,null,k*613),v=()=>{let b=0;for(let L=0;L<=(l?4:0);L++){let q=0;for(const x of E.kinds)q+=trace(S,L,x);b=Math.max(b,q/E.kinds.length)}return b};
 for(let i=0;i<S.mill.length;i++){if(S.open[i]===null||S.mill[i])continue;let c=null,b=v()*.9;for(const id of offers(S,i)){S.mill[i]={id,k:S.k,p:0};const q=v();if(q>=b){b=q;c=id}}S.mill[i]=c?{id:c,k:S.k++,p:0}:null}out.push(v())}return out.sort((a,b)=>a-b)[n>>1]};
/* END SIM */

/* ---------- drawing: old patent sheets. Ink on ivory; only gossip has colour */
const INK='#2b2622';let PAPER='#f2ead6',PALE='#e6dcc3',TINT=null;
/* every kind of gossip has its own season: paper, shade, top and bottom of the sky, hills */
const LOOK=[
 ['#f2ead6','#e6dcc3','#bcdfeb','#f6eeda','#dfe2b8'],
 ['#edf0da','#d9dfbe','#a9dbe3','#eef3d6','#bfdb94'],
 ['#f7e9ca','#ecd5a4','#ffcf7a','#fdeecb','#efc76e'],
 ['#f8e4da','#eecabf','#f49d9c','#fee3c8','#eba798'],
 ['#e5ebdf','#cbd7c8','#9fc0c9','#e3ecdd','#a7c59c'],
 ['#e7e1ee','#cdc4de','#8179b8','#ddcfe4','#9b91c4'],
 ['#dde9e5','#bfd4cf','#6fa0a8','#d2e6de','#86b0a9'],
 ['#f6ead0','#ecd8ab','#8fd0e0','#ffe3ae','#a9d39a']];
let LK=0;const HUE=['#2f86c9','#e9a51c','#d9482f','#e2578f','#2f9a63','#7a55b8','#2fa3a0'],HUE2=['#8fc6ec','#ffd770','#f79b7f','#f7adc9','#94d6ae','#bda6e6','#a5dedb'];
let g=null;const P2={},pth=s=>P2[s]||(P2[s]=new Path2D(s));
const ln=(s,w=1.6,c=INK)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(pth(s))};
const sh=(s,f=TINT||PAPER,w=1.8,c=INK)=>{const p=pth(s);g.fillStyle=f;g.fill(p);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}};
const ci=(x,y,r,f=PAPER,w=1.6)=>{g.beginPath();g.arc(x,y,r,0,7);if(f){g.fillStyle=f;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=INK;g.stroke()}};
const dot=(x,y,r=1.8,c=INK)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const at=(x,y,a,f,s=1)=>{g.save();g.translate(x,y);if(a)g.rotate(a);if(s!==1)g.scale(s,s);f();g.restore()};
const hatch=(s,gap=4,a=.8,w=.6)=>{g.save();g.clip(pth(s));g.rotate(a);g.beginPath();for(let i=-150;i<150;i+=gap){g.moveTo(-150,i);g.lineTo(150,i)}g.lineWidth=w;g.strokeStyle=INK;g.stroke();g.restore()};
const word=(s,x,y,z=13,o={})=>{g.font=(o.i?'italic ':'')+(o.b?'700 ':'')+z+'px '+(o.f||'"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif');g.textAlign=o.a||'center';g.textBaseline='middle';if(o.o){g.lineWidth=o.o;g.strokeStyle=o.oc||PAPER;g.lineJoin='round';g.strokeText(s,x,y)}g.fillStyle=o.c||INK;g.fillText(s,x,y)};
const eye=(x,y,r=3,dx=0,dy=0)=>{ci(x,y,r,'#fff',1);dot(x+dx,y+dy,r*.45)};
const gear=(x,y,r,n,a)=>at(x,y,a,()=>{g.beginPath();for(let i=0;i<n*2;i++){const q=i/n*Math.PI,R=i%2?r:r*1.24;g.lineTo(Math.cos(q-.12)*R,Math.sin(q-.12)*R);g.lineTo(Math.cos(q+.12)*R,Math.sin(q+.12)*R)}g.closePath();g.fillStyle=PAPER;g.fill();g.lineWidth=1.3;g.strokeStyle=INK;g.stroke();ci(0,0,r*.35,PALE,1);g.beginPath();for(let i=0;i<4;i++){const q=i*Math.PI/2;g.moveTo(Math.cos(q)*r*.35,Math.sin(q)*r*.35);g.lineTo(Math.cos(q)*r*.85,Math.sin(q)*r*.85)}g.stroke()});
/* what the 24 rumours are about: 64 by 64, middle at 0,0 */
const ICON={
 baker:c=>{sh('M-13 26Q-15 6 0 6Q15 6 13 26Z',c);ci(0,-3,10,'#f3cfae');sh('M-11 -10Q-20 -18 -11 -23Q-7 -31 1 -27Q11 -31 13 -22Q19 -15 10 -10Z','#fff');dot(-4,-4);dot(4,-4);ln('M-6 2Q0 -1 6 2',2.4);sh('M-7 11H7V26H-7Z','#fff',1.2)},
 beaker:c=>{sh('M-17 8H17L11 26Q0 29 -11 26Z',c,0);sh('M-10 -26H10M-7 -26V-8L-19 20Q-20 27 -12 27H12Q20 27 19 20L7 -8V-26','rgba(0,0,0,0)');dot(-4,16,2.5,'#fff');dot(5,12,3.4,'#fff');dot(2,21,2,'#fff');ln('M-6 -16H0M-7 -8H0',1.2)},
 beagle:c=>{sh('M-20 24Q-22 4 -4 4H8Q18 8 16 24H9V15H-10V24Z',c);ln('M-20 10Q-28 2 -24 -6',4);ln('M-20 10Q-28 2 -24 -6',2,c);sh('M0 -20Q14 -26 20 -14Q30 -12 28 -4Q22 4 8 2Q-2 0 0 -20Z','#fff');sh('M3 -20Q-8 -18 -7 2Q-1 8 5 0Q6 -10 3 -20Z',c);dot(16,-12);dot(27,-9,3)},
 eagle:c=>{sh('M0 4Q-14 -16 -31 -14Q-28 8 -6 14Q-4 24 0 27Q4 24 6 14Q28 8 31 -14Q14 -16 0 4Z',c);ln('M-24 -8Q-18 4 -8 8M24 -8Q18 4 8 8',1.1);ci(0,-8,9,'#fff');sh('M-3 -6L0 4L3 -6Z','#f3b63a',1.2);ln('M-7 -12L-2 -10M7 -12L2 -10',2)},
 mayor:c=>{sh('M-17 27Q-18 5 0 5Q18 5 17 27Z',c);ci(0,-4,11,'#f3cfae');sh('M-15 -12H15V-9H-15ZM-9 -12V-28H9V-12Z',INK);ln('M-9 -16H9',2.2,c);dot(-4,-5);dot(4,-5);sh('M-8 1Q0 -4 8 1Q4 5 0 2Q-4 5 -8 1Z','#fff',1);ln('M-11 9L0 20L11 9',2.4,'#f3b63a');ci(0,21,4,'#f3b63a',1.2)},
 mare:c=>{sh('M-10 27Q-6 10 -16 2Q-22 14 -28 8Q-24 -14 -4 -22L-1 -30L4 -22Q22 -12 18 27Z',c);sh('M4 -22Q26 -14 19 26Q12 6 4 -2Z',INK,1);dot(-10,-9);dot(-24,5,1.3);ln('M-20 9L-15 5',1.2)},
 bear:c=>{ci(-14,-17,7,c);ci(14,-17,7,c);ci(0,-1,22,c);sh('M-10 6Q0 -4 10 6Q8 16 0 16Q-8 16 -10 6Z','#fff',1.3);dot(-8,-6,2.4);dot(8,-6,2.4);sh('M-4 4H4L0 8Z',INK,1);ln('M0 8V12',1.4)},
 pear:c=>{sh('M-2 -16Q-10 -12 -10 -2Q-22 8 -16 20Q-8 30 0 27Q8 30 16 20Q22 8 10 -2Q9 -14 -2 -16Z',c);ln('M-1 -15Q0 -24 5 -28',2.6);sh('M1 -20Q10 -30 18 -22Q12 -14 1 -20Z','#7fb25a',1.3);ln('M-10 10Q-11 18 -5 22',2,'#fff')},
 chair:c=>{ln('M-13 27V-26M13 5V27M-6 5V22M16 5V27',4);sh('M-15 -26H-9V6H-15Z',c);sh('M-15 1H17V8H-15Z',c);ln('M-9 -20H2Q6 -10 -9 -8',1.4)},
 goat:c=>{sh('M-22 26V8Q-20 -2 0 0L8 -8L18 4Q20 12 14 16V26H8V16H-14V26Z',c);sh('M4 -14Q12 -22 20 -12L28 -2Q26 4 18 2Q6 2 4 -14Z','#fff');ln('M9 -17Q4 -30 -6 -27M13 -18Q12 -30 2 -31',3);sh('M20 3L22 14L15 3Z','#fff',1.2);dot(16,-9)},
 coat:c=>{sh('M-8 -22L-24 -12L-28 14L-20 16L-15 -2L-18 27H18L15 -2L20 16L28 14L24 -12L8 -22L0 -14Z',c);ln('M0 -14V27M-8 -22L-5 -8L0 -14L5 -8L8 -22',1.4);for(const y of[-2,8,18])dot(4,y,1.8,'#fff');ln('M0 -22Q-1 -30 5 -29',1.6)},
 boat:c=>{sh('M-28 8H28Q24 24 14 24H-16Q-26 20 -28 8Z',c);ln('M-2 8V-29',2.4);sh('M1 -28Q20 -14 22 4H1Z','#fff');sh('M-5 -22Q-16 -8 -18 4H-5Z',HUE2[0]);ln('M-30 28Q-24 23 -18 28T-6 28T6 28T18 28T30 28',1.4)},
 ghost:c=>{sh('M-18 26V-8Q-16 -28 0 -28Q16 -28 18 -8V26L12 19L6 26L0 19L-6 26L-12 19Z',c==='#2fa3a0'?'#d8f3f1':c);dot(-6,-9,3);dot(6,-9,3);g.beginPath();g.ellipse(0,1,3.4,5,0,0,7);g.fillStyle=INK;g.fill();ln('M-18 -2Q-27 -2 -27 -10M18 -2Q27 -2 27 -10',2)},
 goose:c=>{sh('M-26 6Q-10 -2 2 6Q8 -4 6 -18Q8 -28 17 -26Q22 -22 20 -14Q20 8 10 18Q-8 26 -26 6Z','#fff');sh('M-20 8Q-6 4 4 10Q-4 20 -20 8Z',c,1.3);sh('M19 -23L30 -19L20 -16Z','#f08a24',1.3);dot(15,-21);ln('M-2 21V28H4M6 20V28H12',2,'#f08a24')},
 moose:c=>{sh('M-7 -10Q-26 -6 -29 -26L-22 -18L-19 -29L-14 -19L-8 -26L-5 -12M7 -10Q26 -6 29 -26L22 -18L19 -29L14 -19L8 -26L5 -12',PALE,1.5);sh('M-9 -12Q0 -18 9 -12L11 12Q12 26 0 26Q-12 26 -11 12Z',c);dot(-5,-4);dot(5,-4);dot(-4,18,1.8);dot(4,18,1.8);sh('M-9 -6L-19 -2L-10 0ZM9 -6L19 -2L10 0Z',c,1.2)},
 mouse:c=>{ln('M-18 18Q-34 16 -28 2',1.8);sh('M-20 22Q-22 0 2 0Q22 4 28 18Q26 24 14 24Z',c);ci(2,-6,10,c);ci(2,-6,6,'#f6c3c6',1);dot(17,9,2.2);dot(28,18,2.6);ln('M20 17L30 10M20 19L32 24',.9)},
 house:c=>{sh('M-20 -4H20V27H-20Z','#fff');sh('M-27 -2L0 -26L27 -2Z',c);sh('M10 -16V-28H17V-10Z',PALE,1.4);sh('M-5 27V11H5V27Z',c,1.4);sh('M-15 4H-8V11H-15ZM8 4H15V11H8Z','#ffe9a3',1.2)},
 moon:c=>{sh('M8 -27Q-22 -24 -21 2Q-18 28 14 24Q-4 16 -3 -2Q-3 -18 8 -27Z',c==='#2f86c9'?'#ffd770':c);dot(-11,-4,2);ln('M-12 9Q-8 13 -4 10',1.6);ln('M16 -14V-6M12 -10H20M22 6V12M19 9H25',1.6)},
 spoon:c=>{at(0,0,.6,()=>{sh('M-3 -4H3L4 28Q0 32 -4 28Z',c);g.beginPath();g.ellipse(0,-15,10,14,0,0,7);g.fillStyle=c;g.fill();g.lineWidth=1.8;g.strokeStyle=INK;g.stroke();ln('M-5 -20Q-5 -10 0 -7',2,'#fff')})},
 balloon:c=>{sh('M0 12Q-20 0 -18 -14Q-15 -29 0 -29Q15 -29 18 -14Q20 0 0 12Z',c);sh('M0 12Q-9 -8 0 -29Q9 -8 0 12Z','#fff',1.2);ln('M-9 5L-5 18M9 5L5 18',1.1);sh('M-6 18H6L5 27H-5Z',PALE)},
 baboon:c=>{ci(-17,-6,6,c);ci(17,-6,6,c);sh('M-17 -8Q-14 -28 0 -28Q14 -28 17 -8Q18 6 0 6Q-18 6 -17 -8Z',c);sh('M-9 -6Q0 -14 9 -6L11 14Q8 26 0 26Q-8 26 -11 14Z','#f6c3c6');ln('M0 -4V12',3,'#d9482f');dot(-6,-7,2.2);dot(6,-7,2.2);dot(-3,14,1.4);dot(3,14,1.4);ln('M-6 20Q0 23 6 20',1.5)},
 cat:c=>{sh('M-14 27Q-18 6 0 6Q18 6 14 27Z',c);ln('M14 22Q28 20 24 6',4);sh('M-16 -24L-6 -17H6L16 -24Q20 6 0 7Q-20 6 -16 -24Z',c);dot(-6,-7,2.4);dot(6,-7,2.4);sh('M-3 -2H3L0 1Z',INK,0);ln('M-6 0L-20 -3M-6 3L-19 5M6 0L20 -3M6 3L19 5',.9)},
 hat:c=>{sh('M-29 16Q0 8 29 16Q26 24 0 24Q-26 24 -29 16Z',c);sh('M-16 14Q-16 -22 -8 -20Q0 -14 8 -20Q16 -22 16 14Q0 19 -16 14Z',c);sh('M-16 5Q0 11 16 5V13Q0 19 -16 13Z','#fff',1.2);sh('M10 6Q14 -18 26 -20Q24 -4 14 10Z','#fff',1.2)},
 bat:c=>{sh('M-5 -8Q-18 -22 -31 -14Q-26 -8 -28 4Q-20 0 -16 8Q-10 4 -4 14H4Q10 4 16 8Q20 0 28 4Q26 -8 31 -14Q18 -22 5 -8L6 -18L0 -13L-6 -18Z',c);dot(-3,-5,1.6,'#fff');dot(3,-5,1.6,'#fff');ln('M-2 1L-1 4L0 1L1 4L2 1',1,'#fff')}};
/* the 30 machines. The belt runs through the arch below; w (0 to 1) is how hard it is working, t is time. Tops stand on y=-46 */
const body=n=>{sh('M-40 0V-40Q-40 -46 -34 -46H34Q40 -46 40 -40V0H27V-14Q27 -35 0 -35Q-27 -35 -27 -14V0Z');hatch('M-40 0V-46H-27V0ZM27 0V-46H40V0Z',3.4);ln('M-27 0V-14Q-27 -35 0 -35Q27 -35 27 -14V0',1.1);for(const x of[-35,35])for(const y of[-41,-5])dot(x,y,1.5)};
const bun=(x,y,r,o=0)=>{ci(x,y,r,'#fff');dot(x-r*.35,y-1,1.6);dot(x+r*.35,y-1,1.6);if(o){g.beginPath();g.ellipse(x,y+r*.45,r*.28,r*.1+o*r*.3,0,0,7);g.fillStyle=INK;g.fill()}else ln(`M${x-r*.3} ${y+r*.42}Q${x} ${y+r*.6} ${x+r*.3} ${y+r*.42}`,1.3)};
const TOP={
 aunt:(w)=>{at(0,-46,Math.sin(w*9)*.06,()=>{sh('M-22 0Q-26 -26 0 -27Q26 -26 22 0Z');sh('M22 -16Q38 -20 36 -32L31 -30Q31 -20 20 -22Z');ln('M-22 -18Q-36 -20 -33 -8Q-30 -2 -21 -5',3);bun(0,-13,9,w);sh('M-12 -25Q0 -46 12 -25Z');hatch('M-12 -25Q0 -46 12 -25Z',3);ci(0,-39,3.4);ln('M-12 -25H12',2.4)})},
 window:(w)=>{sh('M-24 -46V-92H24V-46Z',PALE);const a=6+w*10;ci(0,-66,8,'#fff');dot(-3,-68,1.5);dot(3,-68,1.5);g.beginPath();g.ellipse(0,-62,2.6+w*2,1.2+w*4,0,0,7);g.fillStyle=INK;g.fill();sh('M-9 -47Q-8 -57 0 -57Q8 -57 9 -47Z');sh(`M-24 -92L${-24-a} -88V-44L-24 -46Z`);sh(`M24 -92L${24+a} -88V-44L24 -46Z`);ln(`M-24 -69L${-24-a} -67M24 -69L${24+a} -67`,1.1);ln('M-28 -94H28',3.4)},
 phone:(w,t)=>{sh('M-14 -46L-9 -58H9L14 -46Z');ln('M0 -58V-80',4);ci(0,-50,3);at(0,-84,Math.sin(w*20)*.12,()=>{sh('M-6 -4L-6 8L-20 14Q-26 2 -20 -10Z');hatch('M-6 -4L-6 8L-20 14Q-26 2 -20 -10Z',3)});at(12+w*6,-74,.5-w*.5,()=>{sh('M-4 -12H4V8L9 14H-9L-4 8Z')});ln('M12 -62Q22 -52 10 -50',1.2)},
 prof:(w)=>{bun(0,-64,15);sh('M-20 -78L0 -87L20 -78L0 -70Z',INK);ln('M20 -78V-66',1.6);ci(-6,-65,5,null,1.4);ci(6,-65,5,null,1.4);sh('M-7 -55L0 -46L7 -55Q0 -58 -7 -55Z','#fff');at(26,-50,-.5+w*.7,()=>ln('M0 0L0 -34',2.2));sh('M-34 -46V-60H-20V-46Z');ln('M-31 -56H-23M-31 -52H-25',1)},
 barber:(w,t)=>{sh('M-32 -46V-88H-22V-46Z','#fff');g.save();g.clip(pth('M-32 -46V-88H-22V-46Z'));g.lineWidth=4;g.strokeStyle=INK;g.beginPath();for(let i=-2;i<7;i++){const y=-46-i*11+(w*22%11);g.moveTo(-34,y);g.lineTo(-20,y-8)}g.stroke();g.restore();ci(-27,-92,5);const o=.25+Math.abs(Math.sin(w*9))*.35;for(const s of[-1,1])at(12,-68,s*o,()=>{ln('M0 0V-26',3);ci(0,13*1,6,null,2.4);ln('M0 0V7',2.4)});ln('M-10 -46Q12 -56 34 -46',1.2)},
 choir:(w)=>{[-24,0,24].forEach((x,i)=>{const y=-60-(i===1?8:0)-w*3*(i%2?1:-1);sh(`M${x-12} -46Q${x-12} ${y+8} ${x} ${y+8}Q${x+12} ${y+8} ${x+12} -46Z`);bun(x,y,10,.35+w);ln(`M${x-6} ${y-9}Q${x} ${y-14} ${x+6} ${y-9}`,3)})},
 post:(w)=>{sh('M-17 -46V-84Q-17 -96 0 -96Q17 -96 17 -84V-46Z');hatch('M7 -46V-94H17V-46Z',3);sh('M-20 -84H20V-79H-20Z');sh('M-10 -74H10V-70H-10Z',INK);at(0,-72-w*10,0,()=>{if(w>.02){sh('M-9 -6H9V6H-9Z','#fff',1.3);ln('M-9 -6L0 1L9 -6',1.1)}});word('POST',0,-58,8.5)},
 whisper:(w)=>{bun(-15,-62,12);bun(17,-62,12,.2+w*.6);sh('M4 -54Q-2 -60 1 -66L10 -60Z','#fff');sh('M-29 -46Q-28 -52 -15 -51Q-3 -52 -2 -46ZM3 -46Q4 -52 17 -51Q30 -52 31 -46Z');ln('M-25 -70Q-15 -82 -5 -70',4);sh('M7 -71Q17 -88 27 -71Z');for(let i=0;i<3;i++)dot(-2+i*2,-76-i*4-w*3,1.2)},
 key:(w)=>{sh('M-22 -46V-96H22V-46Z');hatch('M-22 -46V-96H-16V-46ZM16 -46V-96H22V-46Z',3);sh('M0 -84A9 9 0 0 1 5 -68L9 -54H-9L-5 -68A9 9 0 0 1 0 -84Z',INK);eye(0,-74,5.5,Math.sin(w*12)*2,0);ci(16,-66,2.5)},
 deny:(w)=>{at(0,-46,0,()=>{sh('M-24 0V-18H24V0Z');hatch('M-24 0V-18H24V0Z',4);bun(0,-32,12,w);at(-20,-18,-.5-w*.5,()=>{sh('M-4 0V-20H4V0Z');sh('M-6 -20H6V-32H-6Z','#fff')});at(20,-18,.5+w*.5,()=>{sh('M-4 0V-20H4V0Z');sh('M-6 -20H6V-32H-6Z','#fff')});word('NO',0,-9,11,{b:1,o:4})})},
 cook:(w,t)=>{sh('M-26 -72H26L22 -46H-22Z');hatch('M8 -72H26L22 -46H8Z',3);ln('M-32 -68H-26M32 -68H26',4);at(0,-74-w*6,Math.sin(w*14)*.1,()=>{sh('M-28 0Q0 -14 28 0Z');ci(0,-10,3.4)});for(const x of[-12,0,12])ln(`M${x} -88q4 -4 0 -8t0 -8`,1.1)},
 parrot:(w)=>{ln('M-30 -50H30M0 -50V-46',3);at(0,-50,Math.sin(w*10)*.15,()=>{sh('M-9 0Q-16 -28 0 -42Q16 -40 14 -24Q14 -8 6 0L0 20L-6 0Z','#fff');sh('M-8 -4Q-13 -22 -2 -26Q6 -14 -2 0Z');hatch('M-8 -4Q-13 -22 -2 -26Q6 -14 -2 0Z',3);sh(`M12 -36Q24 ${-36-w*3} 19 -22L12 -28Z`,INK);eye(5,-34,3.4,1)})},
 fresh:(w)=>{sh('M-10 -46Q-12 -64 0 -64Q12 -64 10 -46Z');bun(0,-73,12);sh('M-16 -80Q0 -98 16 -80Z');ln('M-19 -80H19',2.6);sh('M16 -46V-62H34V-46Z');ln('M21 -62V-67H29V-62M16 -54H34',1.4);at(-12,-58,-.6-w,()=>{ln('M0 0L-14 -8',3);ci(-16,-9,3)})},
 stove:(w,t)=>{sh('M-24 -46V-82H24V-46Z');sh('M-15 -52V-74H15V-52Z',INK);for(let i=0;i<3;i++)sh(`M${-12+i*8} -53Q${-14+i*8} ${-63-w*6} ${-8+i*8} ${-70-w*3-(i%2)*2}Q${-2+i*8} -62 ${-4+i*8} -53Z`,'#fff',1);ln('M-28 -82H28',3.4);sh('M8 -84V-104H18V-84Z');hatch('M8 -84V-104H18V-84Z',3)},
 market:(w)=>{ln('M-28 -46V-84M28 -46V-84',2.6);sh('M-34 -78L-27 -96H27L34 -78Z','#fff');for(let i=0;i<3;i++)sh(`M${-34+i*27} -78L${-27+i*21.6} -96H${-16+i*21.6}L${-20.5+i*27} -78Z`,INK,0);ln('M-34 -78Q-27 -71 -20.5 -78T-7 -78T7 -78T20.5 -78T34 -78',1.5);sh('M-28 -58H28V-46H-28Z');for(let i=0;i<5;i++)ci(-20+i*10,-61-(i%2)*w*5,5,'#fff',1.3)},
 brolly:(w)=>{at(-13,-50,-.25-w*.2,()=>{sh('M-20 -22Q0 -48 20 -22Q13 -27 7 -22Q0 -27 -7 -22Q-13 -27 -20 -22Z');ln('M0 -24V0',2)});at(13,-50,.25+w*.2,()=>{sh('M-20 -22Q0 -48 20 -22Q13 -27 7 -22Q0 -27 -7 -22Q-13 -27 -20 -22Z',PALE);ln('M0 -24V0',2)});sh('M-14 -58H14L11 -46H-11Z');hatch('M-14 -58H14L11 -46H-11Z',3)},
 crier:(w)=>{sh('M-14 -46Q-16 -64 -2 -64Q12 -64 10 -46Z');bun(-3,-74,12,.3+w);sh('M-20 -83Q-3 -98 14 -83Q-3 -88 -20 -83Z',INK);at(18,-64,-.4+Math.sin(w*20)*.5,()=>{ln('M0 6V-6',3);sh('M-9 -6Q-7 -22 0 -22Q7 -22 9 -6Z');ci(0,-5,2.4,INK)});ln('M8 -60L18 -62',3)},
 twins:(w)=>{for(const s of[-1,1])at(s*(12+w*4),-46,s*w*.1,()=>{sh('M-11 0Q-12 -20 0 -20Q12 -20 11 0Z');for(let i=0;i<3;i++)ln(`M-10 ${-4-i*5}H10`,1.1);bun(0,-29,11);ln('M-9 -36Q0 -46 9 -36',4)})},
 tea:(w,t,m)=>{ln('M-22 -46V-60M22 -46V-60',3);sh('M-32 -66H32V-60H-32Z');sh('M-30 -62Q-22 -52 -15 -62Q-7 -52 0 -62Q7 -52 15 -62Q22 -52 30 -62V-60H-30Z','#fff',1);sh('M-26 -76H-12Q-12 -66 -19 -66Q-26 -66 -26 -76Z','#fff');sh('M12 -76H26Q26 -66 19 -66Q12 -66 12 -76Z','#fff');at(0,-66,Math.sin(w*9)*.2,()=>{sh('M-9 0Q-13 -18 0 -19Q13 -18 9 0Z');ci(0,-20,2);ln('M9 -8Q17 -10 16 -17',2.6)})},
 fish:(w)=>{at(0,-66,Math.sin(w*10)*.15,()=>{sh(`M-26 0Q-6 -22 20 0L34 -12V12L20 0Q-6 22 -26 0Z`,'#fff');hatch('M0 -12Q12 -8 20 0Q12 8 0 12Z',3);eye(-15,-3,3);ln('M-6 -10Q-1 0 -6 10',1.3)});ln('M-34 -48H34',4);ln('M-30 -92V-84M-30 -88H30M30 -92V-84',1.2)},
 school:(w)=>{sh('M-26 -46V-72H26V-46Z');sh('M-31 -71L0 -90L31 -71Z');hatch('M0 -90L31 -71H0Z',3);sh('M-6 -90V-104H6V-90Z');at(0,-101,Math.sin(w*18)*.5,()=>sh('M-4 7Q-3 0 0 0Q3 0 4 7Z',INK,1));word('10',0,-58,16,{b:1})},
 mirror:(w)=>{at(0,-71,0,()=>{g.scale(Math.cos(w*Math.PI*2),1);g.beginPath();g.ellipse(0,0,19,25,0,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=4;g.strokeStyle=INK;g.stroke();g.lineWidth=1.4;g.strokeStyle=PAPER;g.stroke();ln('M-9 6L6 -13M-5 13L11 -7',1.2)});ln('M-28 -46V-72H-20M28 -46V-72H20',2.6)},
 ice:(w)=>{sh('M-20 -46V-72L-10 -80H20V-54L12 -46Z','#fff');ln('M-20 -72H12V-46M12 -72L20 -80',1.3);hatch('M12 -72L20 -80V-54L12 -46Z',3);dot(-9,-60,2);dot(2,-60,2);ln('M-8 -53Q-3 -56 2 -53',1.4);ln('M-27 -48V-58M27 -48V-60M-14 -84V-92M8 -84V-96',1.6);for(let i=0;i<3;i++)at(-22+i*22,-96+w*8,w*3,()=>ln('M-4 0H4M0 -4V4M-3 -3L3 3M3 -3L-3 3',.9))},
 dog:(w)=>{at(0,-46,0,()=>{ln('M-20 -10Q-34 -16 -28 '+(-28-w*6),4);sh('M-22 0V-12Q-20 -22 0 -20H10V0H4V-8H-14V0Z','#fff');sh('M4 -36Q16 -42 22 -30Q34 -28 31 -20Q22 -14 10 -17Q2 -20 4 -36Z','#fff');sh('M7 -36Q-4 -32 -1 -18Q6 -16 8 -24Z',INK);dot(18,-28);dot(31,-25,2.8);ln('M10 -14L18 -16',2.6)})},
 dentist:(w)=>{sh('M-17 -84Q-24 -66 -14 -56L-10 -46H-3L0 -58L3 -46H10L14 -56Q24 -66 17 -84Q8 -90 0 -84Q-8 -90 -17 -84Z','#fff');dot(-6,-72,1.8);dot(6,-72,1.8);ln('M-5 -65Q0 -62 5 -65',1.5);at(30,-72,Math.sin(w*16)*.4,()=>{ln('M0 16V-12',2);ci(0,-16,5,'#fff')})},
 quiet:(w)=>{sh('M-26 -46V-90Q-26 -98 -18 -98H18Q26 -98 26 -90V-46Z');hatch('M-26 -46V-98H26V-46Z',5);sh('M-15 -46V-86H15V-46Z','#fff');bun(0,-66,10);ln('M0 -64V-54',3.4);ln('M-4 -76L-7 -79M4 -76L7 -79',1)},
 lamp:(w)=>{ln('M0 -46V-78',4);sh('M-10 -80L-13 -98H13L10 -80Z',w>.05?'#fff6c9':'#fff');sh('M-15 -98L0 -108L15 -98Z');ci(0,-88,3.6+w*2,'#fff');if(w>.05)for(let i=0;i<8;i++){const a=i*.785;ln(`M${(Math.cos(a)*18).toFixed(0)} ${(-88+Math.sin(a)*15).toFixed(0)}L${(Math.cos(a)*24).toFixed(0)} ${(-88+Math.sin(a)*20).toFixed(0)}`,1.2)}ln('M-10 -60H10',2.4);sh('M-9 -46L-6 -54H6L9 -46Z')},
 bell:(w,t,m)=>{ln('M-26 -46V-94H26V-46',3.4);at(0,-92,Math.sin(w*18)*.5,()=>{sh('M-17 30Q-14 22 -13 14Q-12 2 0 2Q12 2 13 14Q14 22 17 30Z');hatch('M4 2Q12 4 13 14Q14 22 17 30H6Z',3);ci(0,32,3.6,INK)});for(let i=0;i<3;i++)ci(-8+i*8,-51,2.4,i<((m&&m.c)||0)?INK:'#fff',1.2)},
 lawyer:(w)=>{bun(0,-66,12,w*.5);sh('M-14 -64Q-22 -86 0 -84Q22 -86 14 -64Q17 -54 11 -52L10 -72Q0 -78 -10 -72L-11 -52Q-17 -54 -14 -64Z','#fff');for(const s of[-1,1])for(let i=0;i<3;i++)ci(s*14,-74+i*8,3.4,'#fff',1.1);sh('M-13 -46L-6 -55H6L13 -46Z',INK);sh('M-4 -55H4L2 -46H-2Z','#fff',1);at(28,-48,-.7+w,()=>{ln('M0 0V-22',2.4);sh('M-8 -30H8V-21H-8Z')})},
 dice:(w)=>{at(0,-46,Math.sin(w*12)*.12,()=>{sh('M-24 -6Q-12 -16 0 -10Q8 -18 5 -32Q7 -44 16 -42Q22 -38 20 -30Q22 -12 12 -2Q-8 6 -24 -6Z','#fff');sh('M19 -38L30 -34L20 -31Z');dot(15,-37);sh('M5 -42Q14 -56 24 -44Z');ln('M4 -42H26',2)});at(-22,-64-w*8,w*7,()=>{sh('M-8 -8H8V8H-8Z','#fff');dot(-4,-4);dot(4,4);dot(4,-4);dot(-4,4)})}};
/* a machine gets its paint by helping stories onto the front page */
const STAR='M0 -10L3 -3L10 -3L4 2L6 9L0 5L-6 9L-4 2L-10 -3L-3 -3Z',PAINT=[5,18,45],lvOf=id=>{const n=B.mk[id]||0;return n>=PAINT[2]?3:n>=PAINT[1]?2:n>=PAINT[0]?1:0};
const drawMachine=(id,x,y,s,w=0,t=0,m)=>at(x,y+(w>0?Math.sin(w*Math.PI)*1.5*s:0),0,()=>{g.scale(1+Math.sin(w*Math.PI)*.07,1-Math.sin(w*Math.PI)*.07);const L=lvOf(id),c=HUE2[IDS.indexOf(id)*3%7];TINT=L>1?c:null;TOP[id](w,t,m);TINT=L>2?'#ffcf4a':L?c:null;body();TINT=null;if(L>2)at(0,-41,0,()=>sh(STAR,'#fff',1.2),.55)},s);
/* a rumour: grows with how tall the tale is; more colours with every machine it has met */
const blobR=r=>13+Math.min(15,r.h)*1.25;
const drawRumour=(r,x,y,s,t)=>{const R=blobR(r),near=r.lim-r.h<=2&&r.lim-r.h>=0,wob=near?Math.sin(t*26+r.id)*1.6:Math.sin(t*4+r.id)*.5,c=HUE[r.kind];g.save();g.translate(x+(near?Math.sin(t*41)*1.1*s:0),y);g.scale(s,s);
 if(r.fire>0)for(let i=0;i<5;i++){const a=-2.5+i*.48,f=R+7+Math.sin(t*13+i*2)*4;g.fillStyle=i%2?'#ffb52e':'#f0561d';g.beginPath();g.moveTo(Math.cos(a-.36)*R*.9,Math.sin(a-.36)*R*.9);g.quadraticCurveTo(Math.cos(a-.15)*f,Math.sin(a-.15)*f,Math.cos(a)*(f+7),Math.sin(a)*(f+7)-4);g.quadraticCurveTo(Math.cos(a+.2)*f,Math.sin(a+.2)*f,Math.cos(a+.36)*R*.9,Math.sin(a+.36)*R*.9);g.fill()}
 const n=Math.min(9,r.met.length);for(let i=0;i<n;i++){const a=i/n*6.283+t*.5;g.fillStyle=HUE[(r.kind+1+i*2)%7];g.beginPath();g.arc(Math.cos(a)*R*.93,Math.sin(a)*R*.93,R*.27+1.5,0,7);g.fill();g.lineWidth=1.2;g.strokeStyle=INK;g.stroke()}
 g.beginPath();g.ellipse(0,0,R+wob,R-wob*.8,0,0,7);if(r.wing||r.air>0)for(const q of[-1,1])at(q*R*.8,-R*.3,q*(Math.sin(t*(r.air>0?26:12))*.45-.35),()=>{g.scale(q,1);sh('M0 4Q6 -16 26 -18Q24 -12 20 -10Q24 -8 18 -4Q20 -1 13 2Q8 8 0 4Z','#fff',1.6)});g.fillStyle=r.gold?'#ffd24d':HUE2[r.kind];g.beginPath();g.ellipse(0,0,R+wob,R-wob*.8,0,0,7);g.fill();g.lineWidth=near?2.8:2;g.strokeStyle=INK;g.stroke();g.beginPath();g.moveTo(-R*.45,R*.82);g.lineTo(-R*.78,R*1.28);g.lineTo(-R*.05,R*.96);g.fillStyle=r.gold?'#ffd24d':HUE2[r.kind];g.fill();g.stroke();
 if(near)ln(`M${-R*.7} ${-R*.5}l5 4l-2 4l5 3M${R*.72} ${-R*.3}l-5 3l3 4l-5 4`,1.5);
 g.save();g.scale(R/38,R/38);ICON[r.who](c);g.restore();
 if(r.wet>0){for(const a of[-.9,-2.2,.5])at(Math.cos(a)*R*1.12,Math.sin(a)*R*1.12,0,()=>sh('M0 -6Q5 1 0 4Q-5 1 0 -6Z','#7cc4ee',1))}
 if(r.hush>0){ci(R*.75,-R*.75,6,'#fff',1.2);word('…',R*.75,-R*.75-3,11,{b:1})}
 g.restore()};
const tag=(s,x,y,z,c)=>{g.font='700 '+z+'px Georgia,serif';const w=g.measureText(s).width+z*.7;g.fillStyle='#fffdf6';g.strokeStyle=INK;g.lineWidth=1.3;g.beginPath();g.rect(x-w/2,y-z*.68,w,z*1.36);g.fill();g.stroke();word(s,x,y+z*.05,z,{b:1,f:'Georgia,serif',c:c||INK})};
/* a townsperson, 20 wide and 44 high, feet at 0,0 */
const person=(x,y,s,o)=>at(x,y-(o.hop||0),o.lean||0,()=>{const {k,step=0,arms=0,up=0,col}=o,b=[ '#fff',PALE,'#d8cdb2'][k%3];ln(`M-3 -14L${-3-step*5} 0M3 -14L${3+step*5} 0`,2.4);sh(k%2?'M-8 -10L-5 -30H5L8 -10Z':'M-7 -12V-27Q-6 -31 0 -31Q6 -31 7 -27V-12Z',col||b,1.5);if(!col&&k%4===1)hatch('M-8 -10L-5 -30H5L8 -10Z',3);ln(arms?`M-6 -27L-13 ${-36-arms*3}M6 -27L13 ${-36-arms*3}`:'M-6 -27L-9 -17M6 -27L9 -17',2);ci(0,-37,6,'#fff',1.4);dot(-2+(o.face||0),-38-up,1);dot(2+(o.face||0),-38-up,1);if(o.open)ci(0,-34,1.6,INK,0);
 if(!o.nohat){if(k%5===0)sh('M-8 -41H8V-43H4V-51H-4V-43H-8Z',INK,1);else if(k%5===1)sh('M-7 -40Q0 -50 7 -40Z',PALE,1.3);else if(k%5===2){sh('M-6 -40Q-7 -46 0 -46Q7 -46 6 -40Z',INK,1);ci(0,-47,3,INK,0)}else if(k%5===3)sh('M-11 -40Q0 -44 11 -40Q6 -42 5 -47H-5Q-6 -42 -11 -40Z','#fff',1.2)}
 if(o.brolly){ln('M9 -26V-58',1.6);sh('M-8 -54Q9 -74 26 -54Q9 -60 -8 -54Z','#fff')}},s);

/* what the town wins, and how. Drawn 64 by 64, feet at y=27. Sky things and the weathercock move; the rest is part of the still picture */
const LAND={
 cock:['A weathercock','Catch three birds',()=>B.birds>=3,t=>{ln('M0 27V-4',2.4);ln('M-12 6H12',1.8);at(0,-12,Math.sin(t*1.3)*.3,()=>{sh('M-16 6Q-22 -8 -12 -14Q-10 -4 0 -4Q6 -6 6 -14Q12 -20 14 -12L20 -10L14 -7Q14 8 0 10Q-10 11 -16 6Z','#ffcf4a',1.8);sh('M7 -15Q6 -22 10 -19Q13 -23 14 -16Z','#d9482f',1)})}],
 kite:['A kite','Let ten pieces of gossip fly',()=>B.flew>=10,t=>{ln('M0 14Q8 26 -4 34T-2 54',1.4);sh('M0 -24L16 -6L0 16L-16 -6Z','#e2578f',1.8);ln('M0 -24V16M-16 -6H16',1.2);for(const y of[24,36])sh(`M0 ${y}l-7 -4v8ZM0 ${y}l7 -4v8Z`,'#ffcf4a',1)}],
 lamps:['Street lamps','Earn five stars',()=>Object.keys(B.dare).length>=5,()=>{ln('M0 27V-12',3);ln('M-7 27H7',3);sh('M-7 -12L-9 -26H9L7 -12Z','#ffe58a',1.6);sh('M-11 -26L0 -33L11 -26Z',INK,1)}],
 fount:['A fountain','Three different stories on one page',()=>!!B.seen.three,t=>{sh('M-25 14H25Q22 27 0 27Q-22 27 -25 14Z','#dfe6ea');sh('M-4 14V-6H4V14Z','#fff');sh('M-13 -8H13Q9 0 0 0Q-9 0 -13 -8Z','#dfe6ea');for(let i=0;i<5;i++){const u=(t*.9+i/5)%1,q=i%2?1:-1;dot(q*u*17,-10-Math.sin(u*3.14)*16+u*16,2.4,'#2f86c9')}}],
 wheel:['A big wheel','Beat the Bugle twice',()=>Object.keys(B.first).length>=2,t=>{ln('M-15 27L0 -4L15 27',3);at(0,-4,t*.3,()=>{g.beginPath();g.arc(0,0,23,0,7);g.lineWidth=2.4;g.strokeStyle=INK;g.stroke();for(let i=0;i<8;i++){const a=i*.785;ln(`M0 0L${(Math.cos(a)*23).toFixed(1)} ${(Math.sin(a)*23).toFixed(1)}`,1);ci(Math.cos(a)*23,Math.sin(a)*23,4.6,HUE2[i%7],1.2)}})}],
 loon:['A balloon','Tell 500 people one story',()=>Math.max(0,...Object.values(B.top).map(Number))>=500,()=>{ICON.balloon('#d9482f')}],
 mill:['A windmill','Send one story round eight times',()=>!!B.seen.five,t=>{sh('M-11 27L-7 -8H7L11 27Z','#fff');sh('M-9 -7Q0 -21 9 -7Z','#d9482f');sh('M-4 27V15H4V27Z',INK,0);at(0,-8,t*.7,()=>{for(let i=0;i<4;i++)at(0,0,i*1.571,()=>sh('M-1 0V-25H7V-7Z','#fdf6e0',1.2))})}],
 goose:['A statue','Get five machines painted',()=>Object.keys(B.mk).filter(i=>lvOf(i)).length>=5,()=>{sh('M-17 27V12H17V27Z','#dfe0dc');sh('M-21 12H21V7H-21Z','#dfe0dc');at(-1,-13,0,()=>ICON.goose('#b9c2bd'),.8)}],
 deny:['A town hall','Print a front page that is not true',()=>!!B.seen.not,()=>{sh('M-27 27V2H27V27Z','#fff');sh('M-30 2L0 -14L30 2Z','#8fc6ec');sh('M-5 -12V-26H5V-12Z','#fff');sh('M-7 -26L0 -34L7 -26Z','#2f86c9',1.4);for(const x of[-20,-10,10,20])ln(`M${x} 26V4`,3);sh('M-5 27V12H5V27Z',INK,0)}],
 arch:['A rainbow','A front page of every kind',()=>KIND.every((k,i)=>B.kin[i]),()=>{g.lineWidth=5;[2,1,4,0,5].forEach((c,i)=>{g.beginPath();g.arc(0,20,28-i*4.4,3.14,6.29);g.strokeStyle=HUE2[c];g.stroke()})}],
 stork:['A stork','Let the town hear of all 24 things',()=>WHO.every(w=>B.who[w]),()=>{sh('M-20 27Q-24 17 -14 17H14Q24 17 20 27Z','#c9a36a');ln('M-18 22H18M-14 26L10 18M14 26L-10 18',1);ln('M0 17V4',2,'#d9482f');sh('M-16 2Q-4 -8 6 -2Q8 -12 5 -20Q8 -28 14 -24Q17 -20 14 -14Q16 4 2 7Q-10 8 -16 2Z','#fff');sh('M-16 2Q-6 -2 0 2Q-6 8 -16 2Z',INK,0);sh('M15 -23L31 -18L15 -18Z','#d9482f',1);dot(11,-21,1.5)}],
 zepp:['An airship','Tell 5,000 people one story',()=>Math.max(0,...Object.values(B.top).map(Number))>=5000,t=>{sh('M-30 -4Q-20 -20 4 -20Q26 -18 30 -4Q26 10 4 12Q-20 12 -30 -4Z','#ffcf4a');ln('M-30 -4H30M-26 -12Q0 -6 28 -10M-26 4Q0 -2 28 2',1);sh('M-30 -4L-38 -15L-26 -11ZM-30 -4L-38 8L-26 3Z','#d9482f',1.4);sh('M-9 12H13L10 20H-6Z','#fff',1.4);for(const x of[-3,3,9])dot(x,15,1.2)}]};
const LIDS=Object.keys(LAND);

/* ---------- sound: the mill plays its own tune. The more people talk, the higher the note */
let AC=null,OUT=null;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();OUT=AC.createGain();OUT.gain.value=.5;const c=AC.createDynamicsCompressor();OUT.connect(c);c.connect(AC.destination)}if(AC.state==='suspended')AC.resume().catch(()=>{})}catch{AC=null}};
const tone=(f,d=.2,v=.15,ty='triangle',to=0,w=0)=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime+w,o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(OUT);o.start(t);o.stop(t+d+.02)};
let NB=null;const noise=(d=.1,v=.1,f=1200,w=0,q=1)=>{if(!AC||B.mute||AC.state!=='running')return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=AC.currentTime+w,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=NB;b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(a);a.connect(OUT);s.start(t,Math.random()*.5,d+.02)};
const PEN=[0,2,4,7,9],note=n=>196*2**((Math.floor(n/5)*12+PEN[((n%5)+5)%5])/12);
const SND={
 did:(t,k)=>{const n=Math.min(19,Math.round(Math.log2(t+1)*1.7));tone(note(n),.32,.11);tone(note(n)*2,.12,.03,'sine');noise(.03,.05,900+k*120)},
 scrap:()=>{tone(320,.07,.05,'sine',520)},dull:()=>tone(130,.07,.04,'sine'),hush:()=>noise(.12,.03,4000),
 burst:()=>{noise(.18,.28,700,0,.6);tone(420,.2,.12,'square',70)},burn:()=>{noise(.5,.12,2400,0,.5);tone(200,.4,.06,'sawtooth',50)},
 round:()=>{tone(260,.14,.05,'sine',420)},put:()=>{noise(.05,.2,300);tone(98,.16,.2,'sine');tone(note(6),.2,.08,'triangle',0,.07);tone(note(8),.26,.08,'triangle',0,.14)},
 tap:()=>noise(.025,.12,1500),lift:()=>tone(240,.09,.08,'sine',360),flip:()=>{noise(.04,.2,500);tone(180,.06,.1,'square',140)},open:()=>{[5,7,10].forEach((n,i)=>tone(note(n),.24,.08,'sine',0,i*.08))},
 print:n=>{for(let i=0;i<5;i++)noise(.035,.12,420,i*.06);if(n)[5,7,9,12,14].slice(0,2+n).forEach((x,i)=>tone(note(x),.4,.12,'triangle',0,.25+i*.09));else tone(note(4),.16,.05,'triangle',0,.25)},
 done:()=>{[5,7,9,10,12,14,15].forEach((x,i)=>{tone(note(x),.5,.11,'triangle',0,.5+i*.1);tone(note(x-5),.5,.06,'sine',0,.5+i*.1)})},
 wing:()=>{noise(.09,.07,2600);tone(520,.13,.06,'sine',880)},walk:()=>tone(620,.1,.05,'sine',380),over:()=>{noise(.14,.06,1800,0,.7);tone(note(9),.16,.05,'sine',note(12))},
 coo:()=>{for(const w of[0,.22])tone(470,.16,.05,'sine',390,w)},gift:()=>[7,9,11,14].forEach((n,i)=>{tone(note(n),.3,.09,'triangle',0,i*.06);tone(note(n)*2,.14,.03,'sine',0,i*.06)}),
 paint:()=>{for(let i=0;i<4;i++)noise(.07,.09,1500+i*350,i*.09,.8);tone(note(8),.3,.07,'triangle',0,.34)},
 win:()=>[5,7,9,10,12,15,17].forEach((n,i)=>{tone(note(n),.42,.09,'triangle',0,i*.085);if(i>3)tone(note(n-5),.5,.05,'sine',0,i*.085)}),bugle:()=>{for(const [n,w] of[[5,0],[5,.14],[9,.28]])tone(note(n),.15,.045,'sawtooth',0,w)},
 soft:n=>tone(note(n),.9,.08,'sine')};

/* ---------- state */
const KEY='somebody-told-1',$=i=>document.getElementById(i),cv=$('c'),clamp=(x,a,b)=>x<a?a:x>b?b:x,num=(x,d=0)=>Number.isFinite(+x)?+x:d;
const RM=matchMedia('(prefers-reduced-motion:reduce)');let calm=RM.matches;const calmOn=e=>{calm=e.matches};RM.addEventListener?.('change',calmOn);
const SECRET=['Somebody','in the cellar','could do','with','some','company'];
let B={v:1,ed:0,done:{},dare:{},who:{},did:{},keep:null,cur:null,park:{},fin:0,cell:0,mute:false,seen:{},mk:{},won:{},first:{},top:{},kin:{},signs:[],birds:0,flew:0,old:-1};
const goodM=m=>m&&MACH[m.id]?{id:m.id,p:clamp(num(m.p)|0,0,3)}:null;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1){for(const k of['done','dare','who','did','seen','mk','won','first','top','kin'])if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))B[k]=o[k];B.ed=clamp(num(o.ed)|0,0,EDS.length);B.fin=o.fin?1:0;B.cell=clamp(num(o.cell)|0,0,1e6);B.mute=!!o.mute;B.keep=goodM(o.keep);B.cur=o.cur||null;B.park=o.park&&typeof o.park==='object'&&!o.park.m?o.park:{};if(B.fin)B.ed=EDS.length;B.birds=Math.max(0,num(o.birds)|0);B.flew=Math.max(0,num(o.flew)|0);B.signs=(Array.isArray(o.signs)?o.signs:[]).filter(q=>q&&WHO.includes(q.who)&&HUE.includes(q.c)).slice(-12);/* the cellar an older version was in the middle of stays as it was dug */B.old='old'in o?num(o.old,-1)|0:B.fin?B.cell:-1}}catch{}
let S=null,mode='',N=0; /* mode: ed, cell or free. N: which one */
/* a new cellar, made from its number. The target comes from trying many mills by machine */
const TWIST=[['','']
 ,['low','A low ceiling. Tales burst sooner.'],['gold','Every fourth scrap is gold.'],['wind','A draft. Gossip flies when it likes.'],['race','The Bugle is after the same story.'],['rush','A busy day. Gossip comes thick and fast.'],['high','A high ceiling. Tales can grow very tall.'],['big','Big news. It takes a crowd to fill a column.']];
const cellar=k=>{const s={seed:k*7919+13},z={seed:k*4447+7},old=k===B.old,[rows,cols]=old?[3,3]:[[3,3],[2,3],[3,3],[3,2],[3,3]][k%5],E={rows,cols,loop:rnd(s)<.5?'A':'B',kinds:[Math.floor(rnd(s)*7)]};if(!old)E.tw=TWIST[(k+Math.floor(k/7)*3)%7][0]||(k?'big':'');const k2=Math.floor(rnd(s)*7);if(k2!==E.kinds[0])E.kinds.push(k2);const x=Math.min(rows*cols-1,Math.floor(rnd(s)*7)+1);if(rnd(s)<.5)E.block=[x];else if(rnd(s)<.5)E.damp=[x];
 const out=[],add=l=>{l=l.filter(x=>!out.includes(x));out.push(pick(s,l))};for(let i=0;i<4;i++)add(UP);while(out.length<11)add(IDS);E.pool=out;E.T=10;const T=45*fair(E,out)**.13;E.T=T<12?Math.max(5,Math.round(T)):T<200?Math.round(T/5)*5:Math.min(9000,Math.round(T/10)*10);if(E.tw==='big')E.T*=2;E.dare=[['calm'],['big'],['few',4],['once']][k%4];if(E.tw==='race'){E.race=95;E.dare=['first']}if(E.tw==='wind')E.dare=['wing',8];return E};

const edOf=(m,n)=>m==='ed'?EDS[n]:m==='cell'?cellar(n):{rows:3,cols:3,loop:'A',kinds:[0,1,2,3,4,5,6],free:1,T:50,pool:IDS};
const poolOf=(m,n,E)=>m==='ed'?poolAt(n):E.pool;
const pack=()=>S?{m:mode,n:N,mill:S.mill.map(m=>m&&{id:m.id,p:m.p,fix:m.fix,c:m.c,off:m.off}),open:S.open,offer:S.offer,ink:S.ink,cols:S.cols,sw:S.sw,free:S.free,scraps:S.scraps,burst:S.burst,burnt:S.burnt,looped:S.looped,wings:S.wings,rv:S.rv,news:S.news,small:S.small,best:S.best,seed:S.seed,shown:S.shown,miss:S.miss,over:S.over?1:0,quiet:S.quiet?1:0}:null;
const unpack=o=>{try{if(!o||!['ed','cell','free'].includes(o.m))return false;const n=num(o.n)|0;if(n<0||o.m==='ed'&&n>=EDS.length||o.m!=='ed'&&!B.fin||o.m==='ed'&&n>B.ed)return false;const E=edOf(o.m,n),s=begin(E,poolOf(o.m,n,E),null,num(o.seed,1));if(!Array.isArray(o.mill)||o.mill.length!==s.mill.length||!Array.isArray(o.open))return false;
  s.mill=o.mill.map((m,i)=>{const q=goodM(m);return q&&s.open[i]!==null?{...q,k:s.k++,c:num(m.c)|0,...(E.fixed&&E.fixed[i]?{fix:1}:{}),...(m.off?{off:1}:{})}:null});s.open=s.open.map((v,i)=>v===null?null:!!(o.open[i]||s.mill[i]||v));
  for(const i in o.offer||{}){const l=Array.isArray(o.offer[i])?o.offer[i].filter(x=>MACH[x]):[];if(l.length&&!E.free)s.offer[+i]=l}
  for(const k of['ink','free','scraps','burst','burnt','looped','small','best','wings','rv'])s[k]=Math.max(0,num(o[k]));s.shown=o.shown?1:0;s.sw=!!o.sw&&!!E.loop;s.quiet=!!o.quiet;s.miss=o.miss&&typeof o.miss==='object'?o.miss:{};
  s.cols=(Array.isArray(o.cols)?o.cols:[]).slice(0,3).filter(c=>c&&(c.odds||WHO.includes(c.who)&&DID[c.did])).map(c=>({...c,s:String(c.s||'').slice(0,120)}));if(s.cols.length>=3)s.over=3;s.news=(Array.isArray(o.news)?o.news:[]).filter(q=>Array.isArray(q)&&(q[0]==='first'||q[0]==='m'&&MACH[q[1]]||q[0]==='l'&&LAND[q[1]]));
  S=s;mode=o.m;N=n;return true}catch{return false}};
let dirty=0;const save=()=>{try{B.cur=pack();localStorage.setItem(KEY,JSON.stringify(B))}catch{}dirty=0};
/* ---------- size. Everything is laid out from the window and the phone's own edges */
let W=390,H=844,DPR=1,top0=0,bot=0,wide=false,TW={},ML={},G={},bg=null,tight=false,slow=0,U=1;
const size=()=>{W=Math.max(200,Page.innerWidth);H=Math.max(200,Page.innerHeight);DPR=Math.min(2,window.devicePixelRatio||1);if(slow)DPR=Math.min(DPR,1.25);const cs=getComputedStyle($('probe'));top0=parseFloat(cs.paddingTop)||0;bot=parseFloat(cs.paddingBottom)||0;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 const y0=top0+4,y1=H-bot-(bot>20?46:Math.min(46,H*.055)),u=y1-y0;wide=W>u*1.15&&W>640;tight=u<520;U=wide&&W>=1500&&u>=820?1.5:1;document.body.classList.toggle('big',U>1);document.body.classList.toggle('tight',tight);
 if(wide){const tw=W*.38;TW={x:0,y:0,w:tw,h:y1+4,g:y1-14};ML={x:tw+10,y:y0+48*U,w:W-tw-18,h:u-48*U-2}}else{const th=clamp(u*(tight?.19:.27),58,230);TW={x:0,y:0,w:W,h:y0+44+th,g:y0+44+th-9};ML={x:0,y:TW.h+6,w:W,h:y1-TW.h-6}}
 $('hud').style.top=y0/U+'px';const o=$('over').style;o.paddingTop=y0+'px';o.paddingBottom=H-y1+'px';mill();if(view)view()};
/* where the places are. The belt goes to and fro, down one row at a time */
const mill=()=>{if(!S)return;const E=S.E,{rows,cols}=E,ph=clamp(ML.h*.12,41,64),gut=clamp(ML.w*.14,50,104),rh=(ML.h-ph-6)/rows,cw=Math.min((ML.w-2*gut)/cols,rh*2.6),s=Math.min(cw/90,(rh-(tight?11:20))/110,2.9),mx=ML.x+ML.w/2,x0=mx-cw*cols/2;
 G={rows,cols,ph,gut,rh,cw,s,x0,x1:x0+cw*cols,rs:Math.max(.6,s*.86),P:[],px:ML.x+6,pw:ML.w-12,py:ML.y+ML.h-ph,tg:clamp(s*13,13,26)};
 for(let i=0;i<rows*cols;i++){const r=Math.floor(i/cols),k=i%cols,c=r%2?cols-1-k:k;G.P.push({x:x0+cw*(c+.5),y:ML.y+rh*(r+1)-18,r})}
 G.in=[x0-gut*.24,x0+cw*cols+gut*.24];G.out=[x0-gut*.64,x0+cw*cols+gut*.64];const l=loopOf(E);
 if(l){const side=E.loop==='A'?0:1,q=G.P[l[1]];const r=Math.max(24,gut*.42);G.sw={x:clamp(G.out[side]*.5+G.in[side]*.5,ML.x+r+4,W-r-6),y:Math.min(q.y,(wide?G.py+G.ph-Math.max(G.ph,(ML.w>560?56:72)*U):G.py)-r-5),side,r}}else G.sw=null;bake()};
const way=(a,b)=>{const n=G.P.length,l=loopOf(S.E);if(a<0)return[[G.in[0],ML.y-8],[G.in[0],G.P[0].y],[G.P[b].x,G.P[b].y]];const p=G.P[a];if(b>=n){const e=G.in[(G.rows-1)%2?0:1];return[[p.x,p.y],[e,p.y],[e,G.py+6]]}const q=G.P[b];
 if(b===a+1){if(p.r===q.r)return[[p.x,p.y],[q.x,q.y]];const e=G.in[p.r%2?0:1];return[[p.x,p.y],[e,p.y],[e,q.y],[q.x,q.y]]}
 if(l&&a===l[1]&&b===l[0]){const e=G.out[G.sw.side];return[[p.x,p.y],[e,p.y],[e,q.y],[q.x,q.y]]}return[[p.x,p.y],[(p.x+q.x)/2,Math.min(p.y,q.y)-50*G.s],[q.x,q.y]]};
const along=(w,t)=>{let L=0;const d=[];for(let i=1;i<w.length;i++){d.push(Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]));L+=d[i-1]}let u=clamp(t,0,1)*L;for(let i=0;i<d.length;i++){if(u<=d[i]||i===d.length-1){const k=d[i]?Math.min(1,u/d[i]):0;return[w[i][0]+(w[i+1][0]-w[i][0])*k,w[i][1]+(w[i+1][1]-w[i][1])*k]}u-=d[i]}return w[0]};
/* how high a flying one is, just before and just after the machine it skips */
const lift=r=>{const e=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};let u=0;if(r.wing&&r.q>=0&&S.mill[r.to]&&r.to<G.P.length)u=.12+.88*e((r.q-.3)/.62);else if(r.wing)u=.12;else if(r.over===r.at&&r.at>=0&&!(r.wait>0))u=e(1-r.q/.65);return u*72*G.s};
const where=r=>{if(r.wait>0&&r.at>=0&&r.at<G.P.length&&r.q===0)return[G.P[r.at].x,G.P[r.at].y];return along(way(r.at,r.to),Math.max(0,r.q))};
/* ---------- the still part of the picture, drawn once */
let AIR=100,HOUSE=[],POND={},TIER=[];const UPPER=[];for(let i=0;i<9;i++)UPPER.push({k:i*3+2,x:(i*.37+.1)%1,d:i%2?1:-1,v:.012,ph:i*2});
const bake=()=>{bg=bg||document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;LK=S&&(mode==='free'||S.E.end||S.E.kinds.length>2)?7:S?S.E.kinds[0]:0;[PAPER,PALE]=LOOK[LK];const old=g;g=bg.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);g.lineJoin=g.lineCap='round';g.fillStyle=PAPER;g.fillRect(0,0,W,H);const s={seed:41};
 for(let i=0;i<W*H/900;i++){g.fillStyle=`rgba(120,90,40,${rnd(s)*.07})`;g.fillRect(rnd(s)*W,rnd(s)*H,1+rnd(s)*2,1)}
 /* a cup stood here */
 const cx=wide?W*.93:W*.84,cy=H*.93,cr=Math.min(74,W*.17);g.strokeStyle='rgba(139,90,43,.23)';g.lineWidth=6;g.beginPath();g.arc(cx,cy,cr,.4,5.9);g.stroke();g.lineWidth=2;g.strokeStyle='rgba(139,90,43,.3)';g.beginPath();g.arc(cx,cy,cr+3,.9,5.2);g.stroke();
 town(s);cellarWalls(s);g=old};
let NH=0;const town=s=>{const s0=s.seed;const {x,w,h}=TW,f=TW.g;const tiers=Math.max(1,Math.round((h-top0-70)/190));HOUSE=[];TIER=[];
  const sky=top0+50,L=LOOK[LK],night=LK===5||LK===6,done=Object.keys(B.done).length/31,was=(Object.keys(B.done).length-1)/31,big=clamp((f-sky)/125,.62,2);FRESH=[];
 g.save();g.beginPath();g.rect(x,0,w,h);g.clip();const gr=g.createLinearGradient(0,0,0,f);gr.addColorStop(0,L[2]);gr.addColorStop(1,L[3]);g.fillStyle=gr;g.fillRect(x,0,w,f);g.fillStyle=PAPER;g.fillRect(x,f,w,h-f);
 if(night)for(let i=0;i<26;i++){const X=x+((i*.618+.03)%1)*w,Y=12+(i*.377%1)*(f-sky)*.7;i%6?dot(X,Y,1.1,'#fff'):at(X,Y,i,()=>sh(STAR,'#fff',0),.34)}
 const lay=(k,X,Y,z)=>{if(B.won[k])at(X,Y-27*z,0,()=>LAND[k][3](1.3),z)};
 const up=tiers>1?f-(tiers-1)*Math.min(170,(f-sky)/(tiers+.2))-85:f-(f-sky)*.4;AIR=tiers>1?up-sky+20:f-sky;lay('arch',x+w*.5,tiers>1?up+30:f-(f-sky)*.2,tiers>1?Math.min(4.2,AIR/54):(f-sky)/54);
 /* far hills, and what stands on them */
 const hy=up,far=n=>at(0,0,0,()=>{g.fillStyle=L[4];g.globalAlpha=n;g.beginPath();g.moveTo(x,hy+14*big);g.quadraticCurveTo(x+w*.22,hy-16*big,x+w*.5,hy+8*big);g.quadraticCurveTo(x+w*.78,hy-14*big,x+w,hy+6*big);g.lineTo(x+w,f);g.lineTo(x,f);g.fill();g.globalAlpha=1});far(.75);
 {const q=Math.min(.95*big,1.5);lay('wheel',x+w*.3,hy+4*big,q*1.15);lay('mill',x+w*.87,hy+2*big,q*1.1);lay('deny',x+w*.585,hy+10*big,q*1.1)}
 ln(`M${x} ${f}H${x+w}`,2);let hi=0;const PN=NH*11,rk=[];[...Array(PN).keys()].sort((a,b)=>a*.618034%1-b*.618034%1).forEach((v,i)=>rk[v]=(i+.5)/PN);const paint=(j,c)=>rk[hi*11+j]<done?c:0,new4=(j,X,Y,c)=>{const q=rk[hi*11+j];if(q<done&&q>=was)FRESH.push([X,Y,c])},bush=(a,b,hs)=>{if(paint(6,1))for(const q of[0,7,13])ci(a+q*hs,b-3.5*hs,(q===7?5.5:4.2)*hs,q===7?'#7fb56a':'#9ac97e',1);new4(6,a+6*hs,b-5*hs,'#2f9a63')},porch=(c,b,hs)=>{const k=paint(9,ROOF[(hi+3)%5]);if(k)sh(`M${c-7*hs} ${b-14*hs}L${c-5*hs} ${b-19*hs}H${c+5*hs}L${c+7*hs} ${b-14*hs}Z`,k,1);new4(9,c,b-16*hs,ROOF[(hi+3)%5])},WALL=['#fbdc97','#f6bfb2','#c3dcee','#cde5b5','#dccbec','#ffeec2'],ROOF=['#cf6f55','#5f93ba','#78a873','#b96a8d','#d79a35'];night?at(x+w*.8,sky+AIR*.14,.3,()=>{g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(-3,0,34,0,7);g.fill();sh('M8 -18Q-16 -16 -15 2Q-13 20 10 17Q-3 11 -2 -1Q-2 -12 8 -18Z','#fff6c9',1.5)}):at(x+w*.8,sky+AIR*.12,0,()=>{for(let i=0;i<16;i++){const a=i*.3927;ln(`M${(Math.cos(a)*15).toFixed(1)} ${(Math.sin(a)*15).toFixed(1)}L${(Math.cos(a)*(i%2?19:23)).toFixed(1)} ${(Math.sin(a)*(i%2?19:23)).toFixed(1)}`,1)}ci(0,0,12,LK===3?'#ffb38a':'#ffe58a',1.4)});
 for(let t=tiers-1;t>=0;t--){const lift=t*Math.min(170,(f-sky)/(tiers+.2)),gy=f-lift-(t?8:0),hs=clamp((f-sky)/tiers/105,.55,1.55)*(1-t*.06);
  if(t){TIER.push([gy+16,hs]);sh(`M${x} ${gy+6}Q${x+w*.3} ${gy-14} ${x+w*.6} ${gy}T${x+w} ${gy+2}V${f}H${x}Z`,L[4],1.5);for(let i=0;i<w/16;i++){const a=x+rnd(s)*w,b=gy+20+rnd(s)*50;ln(`M${a} ${b}l3 -5M${a+3} ${b}l3 -6`,.7)}}
  let a=x+6-rnd(s)*20,k=0;while(a<x+w-14){const bw=(34+rnd(s)*20)*hs,bh=(38+rnd(s)*26)*hs,rf=(16+rnd(s)*16)*hs,ty=(k+t)%5;const c=a+bw/2,b=gy+1,wc=WALL[(hi*5+t)%6],rc=ROOF[(hi*3+t*2)%5],wf=paint(0,wc)||'#fbf6e8',rf2=paint(1,rc)||'#f4ecd8',dc=paint(2,ROOF[(hi+2)%5]),fl=paint(3,1),shu=paint(4,ROOF[(hi+1)%5]),chim=paint(5,ROOF[(hi+4)%5]);
   if(!t&&a+bw>x+w*.6&&!POND.done){POND={x:x+w*.72,y:f+1,r:Math.min(34,w*.09),done:1};a=x+w*.72+POND.r+6;k++;continue}
   if(ty===2){sh(`M${a+bw*.25} ${b}V${b-bh*1.35}H${a+bw*.75}V${b}Z`,wf,1.6);sh(`M${a+bw*.2} ${b-bh*1.35}L${c} ${b-bh*1.35-rf*1.5}L${a+bw*.8} ${b-bh*1.35}Z`,rf2,1.6);hatch(`M${c} ${b-bh*1.35-rf*1.5}L${a+bw*.8} ${b-bh*1.35}H${c}Z`,3);if(chim)sh(`M${a+bw*.25} ${b-bh*.72}H${a+bw*.75}v${5*hs}H${a+bw*.25}Z`,chim,1);if(shu){ln(`M${c} ${b-bh*1.35-rf*1.5}v${-11*hs}`,1.3);sh(`M${c} ${b-bh*1.35-rf*1.5-11*hs}l${10*hs} ${3*hs}l${-10*hs} ${3*hs}Z`,shu,1)}ci(c,b-bh*1.12,5*hs,fl?'#ffd24d':'#fff',1.3);ln(`M${c} ${b-bh*1.12}v${-3.5*hs}M${c} ${b-bh*1.12}h${2.5*hs}`,1);sh(`M${c-4*hs} ${b}v${-13*hs}h${8*hs}v${13*hs}Z`,dc||INK,1);HOUSE.push([c,b-bh*1.35-rf*1.5,hs]);new4(0,c,b-bh*.6,wc);new4(1,c,b-bh*1.35-rf*.6,rc);new4(2,c,b-8*hs,ROOF[(hi+2)%5]);new4(3,c,b-bh*1.12,'#e9a51c');new4(4,c,b-bh*1.35-rf*1.5-8*hs,ROOF[(hi+1)%5]);new4(5,c,b-bh*.7,ROOF[(hi+4)%5]);bush(a+bw*.16,b,hs);porch(c,b,hs);if(paint(7,1))sh(`M${c-3*hs} ${b-bh*.5}v${-7*hs}q${3*hs} ${-5*hs} ${6*hs} 0v${7*hs}Z`,'#ffe28a',1);new4(7,c,b-bh*.5,'#e9a51c');if(paint(8,1))ci(c,b-bh*1.35-rf*1.5,2.6*hs,'#ffd24d',1);new4(8,c,b-bh*1.35-rf*1.5,'#e9a51c');if(paint(10,1))sh(`M${a+bw*.2} ${b-bh*1.35}h${bw*.6}v${3.4*hs}h${-bw*.6}Z`,wc,1);new4(10,c,b-bh*1.35,wc)}
   else{sh(`M${a} ${b}V${b-bh}H${a+bw}V${b}Z`,wf,1.6);hatch(`M${a+bw*.82} ${b}V${b-bh}H${a+bw}V${b}Z`,3);
    if(ty===1){sh(`M${a-3} ${b-bh}V${b-bh-rf*.4}H${a+bw+3}V${b-bh}Z`,rf2,1.6);HOUSE.push([c,b-bh-rf*.4,hs])}else{sh(`M${a-5} ${b-bh}L${c} ${b-bh-rf}L${a+bw+5} ${b-bh}Z`,rf2,1.6);hatch(`M${a-5} ${b-bh}L${c} ${b-bh-rf}L${a+bw+5} ${b-bh}Z`,ty===3?3.5:5,ty===3?.2:1.2);HOUSE.push([c,b-bh-rf,hs])}
    if(ty!==4)sh(`M${a+bw*.7} ${b-bh-rf*.35}v${-rf*.7}h${6*hs}v${rf*.9}Z`,chim||PAPER,1.2);
    for(let q=0;q<2;q++)for(let j=0;j<(bh>50*hs?2:1);j++){const wx=a+bw*(.16+q*.42),wy=b-bh+(7+j*19)*hs;sh(`M${wx} ${wy}h${9*hs}v${11*hs}h${-9*hs}Z`,(k*3+q+j)%4===0?INK:night?'#ffe28a':'#fff',1.1);ln(`M${wx+4.5*hs} ${wy}v${11*hs}`,.8);if(q?paint(8,1)&&1:shu)for(const z of[-3.2,9])sh(`M${wx+z*hs} ${wy}h${3.2*hs}v${11*hs}h${-3.2*hs}Z`,ROOF[(hi+1)%5],.8);if(q?paint(7,1):fl){sh(`M${wx-1.5*hs} ${wy+11*hs}h${12*hs}v${3.4*hs}h${-12*hs}Z`,'#b98254',.9);for(let z=0;z<3;z++)dot(wx+(1+z*3.5)*hs,wy+10.4*hs,1.9*hs,HUE[(hi+z*2)%4+ (z%2)])}}
    sh(`M${c-4*hs} ${b}v${-14*hs}h${8*hs}v${14*hs}Z`,dc||PALE,1.2);dot(c+2*hs,b-6*hs,.9);new4(0,c,b-bh*.55,wc);new4(1,c,b-bh-rf*.4,rc);new4(2,c,b-8*hs,ROOF[(hi+2)%5]);new4(3,a+bw*.3,b-bh+18*hs,'#e2578f');new4(4,a+bw*.3,b-bh+12*hs,ROOF[(hi+1)%5]);if(ty!==4)new4(5,a+bw*.75,b-bh-rf*.6,ROOF[(hi+4)%5]);bush(a+3*hs,b,hs);porch(c,b,hs);new4(7,a+bw*.72,b-bh+18*hs,'#e2578f');new4(8,a+bw*.72,b-bh+12*hs,ROOF[(hi+1)%5]);if(paint(10,1))sh(`M${a} ${b-bh}h${bw}v${4*hs}h${-bw}Z`,WALL[(hi*5+t+2)%6],1);new4(10,c,b-bh+2*hs,WALL[(hi*5+t+2)%6])}hi++;
   a+=bw+(3+rnd(s)*7);k++;if(rnd(s)<.3&&a<x+w-20){const tr=(9+rnd(s)*5)*hs;ln(`M${a+tr} ${b}v${-tr*2}`,2);ci(a+tr,b-tr*2.6,tr,LK===4?'#e3b25c':night?'#9fb2a8':LK===3?'#f2b3c0':'#c4dba2',1.4);ln(`M${a+tr*.6} ${b-tr*2.4}q${tr*.4} ${tr*.5} ${tr*.9} 0`,.9);a+=tr*2+5}}}
 POND.done=0;if(hi!==NH&&hi<400){NH=hi;g.restore();s.seed=s0;return town(s)}if(!POND.x)POND={x:x+w*.72,y:f+1,r:Math.min(34,w*.09)};
 g.fillStyle='#fff';g.beginPath();g.ellipse(POND.x,f+1,POND.r,5,0,0,7);g.fillStyle='#cfe6f2';g.fill();g.lineWidth=1.5;g.strokeStyle=INK;g.stroke();ln(`M${POND.x-POND.r*.5} ${f+1}h${POND.r*.4}M${POND.x+2} ${f+3}h${POND.r*.4}`,1);
 lay('goose',x+w*.47,f+3,.62*big);if(B.won.lamps)for(const q of[.05,.6,.93])lay('lamps',x+w*q,f+4,.72*big);if(B.won.stork&&HOUSE.length)lay('stork',HOUSE[0][0],HOUSE[0][1]+6*HOUSE[0][2],.55*HOUSE[0][2]);
 /* a pennant for every star */
 const st=Object.keys(B.dare).length,pn=Math.min(32,st);if(pn){const y=sky+(f-sky)*(wide?.5:.3),X=i=>x+w*(.01+.98*i/32),Y=i=>y+Math.sin((i/32*3%1)*3.1416)*11*big;let d='M'+X(0).toFixed(1)+' '+Y(0).toFixed(1);for(let i=1;i<=pn*2;i++)d+='L'+X(i/2).toFixed(1)+' '+Y(i/2).toFixed(1);ln(d,1.2);const z=Math.min(w/32*.42,7);for(let i=0;i<pn;i++){const a=X(i+.5),b=Y(i+.5);sh(`M${(a-z).toFixed(1)} ${b.toFixed(1)}H${(a+z).toFixed(1)}L${a.toFixed(1)} ${(b+z*2.1).toFixed(1)}Z`,st>32?'#ffcf4a':HUE[i%7],1.1)}}
 g.restore()};
const cellarWalls=s=>{const y=wide?0:TW.h,x=wide?TW.w:0,b=H;/* the ground, cut open */
 if(wide){sh(`M${x} -5V${b+5}H${x+8}V-5Z`,PAPER,1.6);hatch2(x,0,8,b)}else{sh(`M-5 ${y-8}H${W+5}V${y}H-5Z`,PAPER,1.6);hatch2(0,y-8,W,8)}
 for(let i=0;i<26;i++){const q=x+16+rnd(s)*(W-x-30),r=ML.y+rnd(s)*ML.h;ln(`M${q} ${r}h10M${q+12} ${r}h10M${q+5} ${r+5}h12`,.45,'rgba(43,38,34,.4)')}
 const E=S.E,l=loopOf(E),n=G.P.length;
 if(l)belt([way(l[1],l[0])],1);belt([-1,...G.P.keys()].map(i=>way(i,i+1)));
 /* the funnel */
 const cx=G.in[0],cy=ML.y;sh(`M${cx-20} ${cy-14}H${cx+20}L${cx+9} ${cy+6}H${cx-9}Z`,PAPER,1.8);hatch(`M${cx+6} ${cy-14}H${cx+20}L${cx+9} ${cy+6}H${cx+3}Z`,3);
 /* the press */
 const {px,pw,py,ph}=G;sh(`M${px} ${py+4}H${px+pw}V${py+ph}H${px}Z`,PALE,1.8);hatch2(px,py+ph-7,pw,7);for(let i=0;i<2;i++){const e=i?px+pw-15:px+15;ci(e,py+ph/2,ph*.27,PAPER,1.6);ci(e,py+ph/2,ph*.1,INK,1)}
 for(let i=0;i<n;i++){const p=G.P[i];word('Fig. '+(i+1),p.x-G.cw*.5+17,p.y-G.rh+30,13,{i:1,c:'rgba(43,38,34,.62)'});
  if(S.open[i]===null)at(p.x,p.y,0,()=>{sh('M-26 0V-24H0V0ZM0 0V-24H26V0ZM-13 -24V-46H13V-24Z',PAPER,1.6);ln('M-26 0L0 -24M-26 -24L0 0M0 0L26 -24M0 -24L26 0M-13 -24L13 -46M-13 -46L13 -24',1)},G.s);
  if(E.damp&&E.damp.includes(i))at(p.x,p.y-88*G.s,0,()=>{for(const q of[-26,-8,10,28])sh(`M${q} -10Q${q+6} 2 ${q} 6Q${q-6} 2 ${q} -10Z`,HUE2[0],1.1)},G.s)}};
const hatch2=(x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.beginPath();for(let i=-h;i<w;i+=5){g.moveTo(x+i,y+h);g.lineTo(x+i+h,y)}for(let j=5;j<h&&w<20;j+=5){g.moveTo(x-9,y+j+9);g.lineTo(x+w+9,y+j-w)}g.lineWidth=.7;g.strokeStyle=INK;g.stroke();g.restore()};
const belt=(ws,up)=>{const d=ws.map(w=>'M'+w.map(p=>p[0].toFixed(1)+' '+(p[1]+3).toFixed(1)).join('L')).join(''),k=5*Math.max(.8,G.s);g.setLineDash(up?[7,5]:[]);ln(d,k*2+3);g.setLineDash([]);ln(d,k*2,PAPER);g.setLineDash([1,7]);ln(d,2.4);g.setLineDash([])};
/* ---------- what the town is doing */
let HAP=null,PEOPLE=[],FX=[],BIRD=null,birdIn=14,BAN=null,FRESH=[],intro=0,strip={s:'',t:9,n:0},nowT=0,anim={},flash={},shake=0,Q=null,hand=null,idle=0,speed=1,sel=-1,choose=-1,page=0;
for(let i=0;i<16;i++)PEOPLE.push({k:(i*7+(i>>2))%20,x:(i*.618+.07)%1,d:i%2?1:-1,v:.01+(i%5)*.004,ph:i});
const happen=(r,n)=>{HAP={who:r.who,did:r.did,lv:r.lv||0,c:HUE[r.kind]||HUE[0],t:0,n,z:n?1+n*.28:.62,neg:r.no}};
let wx=0;
const season=(x,w,f,sky,big)=>{const n=calm?0:9;for(let i=0;i<n;i++){const u=(wx*(.09+i%3*.02)+i*.137)%1,X=x+((i*.618+u*.35)%1)*w,Y=sky-30+u*(f-sky+30);
  if(LK===3)at(X,Y,u*9+i,()=>sh('M0 -4Q5 -2 0 5Q-5 -2 0 -4Z','#ffd3dc',.8),big);else if(LK===4)at(x+((i*.618+u*1.4)%1)*w,sky+(f-sky)*(i*.137%1)+Math.sin(u*20+i)*8,u*14+i,()=>sh('M-6 0Q0 -6 6 0Q0 5 -6 0Z',i%2?'#d9a13a':'#b9702f',.8),.8*big);else if(LK===2)at(X,Y,u*7+i,()=>sh('M-1 -5Q3 0 0 5Q-3 0 -1 -5Z','#e9a51c',.7),.8*big);else if(LK===7)at(X,Y,u*12+i,()=>sh('M-3 -2H3V2H-3Z',HUE[i%7],0),big)}
 if(LK===1)for(let i=0;i<5;i++){const u=(wx*.035)%1.3-.15,o=Math.abs(i-2);at(x+u*w-o*13*big,sky+AIR*.06+o*6*big+(i-2)*2,0,()=>ln(`M-7 ${-3-Math.sin(wx*7+i)*3}Q-2 -3 0 0Q2 -3 7 ${-3-Math.sin(wx*7+i)*3}`,1.8),big*.8)}
 if(LK===6)for(let i=0;i<3;i++){const X=x+w*(.5+.42*Math.sin(wx*.23+i*2.1)),Y=sky+(f-sky)*(.2+.13*Math.sin(wx*.6+i*1.7));at(X,Y,0,()=>{g.scale(1,.7+Math.sin(wx*9+i*2)*.35);ICON.bat('#4c5c66')},.3*big)}};
/* a bird with a parcel. Nothing is lost when it is let go */
const BK={scoop:['#ffd24d',0],ink:['#fffdf6',0],oil:['#f79b7f',0],crowd:['#94d6ae',0]};
const sendBird=k=>{const l=gifts(S),d=wide||Math.random()<.5?1:-1,y=wide?top0+50+AIR*.55:TW.g-(TW.g-top0-50)*.62;BIRD={k:k||l[Math.floor(Math.random()*l.length)],d,x:d>0?-40:W+40,y,t:0,v:wide?TW.w/4.6:Math.max(46,W/8.5)};SND.coo()};
const parcel=k=>{sh('M-11 -9H11V10H-11Z',BK[k][0],1.8);if(k==='ink')at(0,1,0,()=>sh('M0 -9Q7 1 5 5Q0 10 -5 5Q-7 1 0 -9Z',INK,0),.85);else if(k==='scoop')at(0,0,0,()=>sh(STAR,'#fff',1.2),.75);else if(k==='oil'){gear(0,0,5.5,7,nowT)}else word('×2',0,1,13,{b:1,f:'Georgia,serif'})};
const birdAt=()=>({x:BIRD.x,y:BIRD.y+Math.sin(BIRD.t*2.6)*9});
const drawBird=dt=>{if(!BIRD)return;const b=BIRD;b.t+=dt;b.x+=b.d*b.v*dt;if(wide&&b.x>TW.w-62*U)b.d=-1;if(b.x<-60||b.x>W+60){BIRD=null;return}const p=birdAt(),s=(wide?1.25:1)*U,f=Math.sin(b.t*(calm?4:11));at(p.x,p.y,0,()=>{g.fillStyle=`rgba(255,246,190,${.5+.2*Math.sin(nowT*5)})`;g.beginPath();g.arc(0,8,33,0,7);g.fill();ln('M-2 6L0 17M6 6L4 17',1.3);at(2,26,Math.sin(b.t*3)*.12,()=>parcel(b.k));g.scale(b.d,1);sh('M-24 2L-38 -5L-36 4L-38 9L-22 6Z','#dfe3ea',1.6);sh('M-26 4Q-10 -10 8 -7Q12 -16 21 -14Q28 -11 26 -3Q20 10 2 11Q-14 12 -26 4Z','#fff',2);sh('M26 -10L35 -7L26 -4Z','#f08a24',1.3);dot(20,-9,2);sh(`M-9 0Q${-20} ${-10-f*17} -2 ${-16-f*16}Q8 ${-8-f*6} 8 0Z`,'#cfd8e6',1.8)},s)};
const catchBird=()=>{const b=BIRD,p=birdAt();if(!gifts(S).includes(b.k))b.k='scoop';const i=gift(S,b.k);BIRD=null;B.birds++;SND.gift();bits(p.x,p.y+10,12,['#fff','#ffd24d','#e9a51c']);const q=i>=0?G.P[i]:null,X=q?q.x:i===-1?G.in[0]:ML.x+ML.w/2,Y=q?q.y-50*G.s:i===-1?ML.y:ML.y+ML.h*.4;FX.push({k:'gift',g:b.k,x:p.x,y:p.y+26,X,Y,t:0,d:.55});if(b.k==='oil'&&S.mill[i])S.mill[i].pop=.5;if(b.k==='crowd')for(const r of S.run){r.pop=.5}dirty=1;wins()};
const drawTown=dt=>{const {x,w}=TW,f=TW.g,sky=top0+50,big=clamp((f-sky)/125,.62,2);let h=HAP;if(h){h.t+=dt;if(h.t>(h.n?5.2:2.8)){HAP=h=null}}
 g.save();g.beginPath();g.rect(x,0,w,TW.h-8);g.clip();
 /* clouds, and what the season blows about */
 const LA=LAND,w0=B.won;if(!calm)wx+=dt;for(let i=0;i<3;i++){const X=x-50+((i*.37+.12)*(w+100)+wx*(5+i*2))%(w+100),Y=sky+AIR*(.02+i*.1);at(X,Y,0,()=>sh('M-26 8Q-34 -2 -22 -5Q-18 -16 -5 -11Q6 -19 14 -8Q30 -9 26 8Z',LK===6||LK===5?'rgba(255,255,255,.34)':'rgba(255,255,255,.72)',0),.62*big)}
 if(w0.zepp)at(x-60+((wx*9+w*.3)%(w+120)),sky+AIR*.1+Math.sin(wx)*3,0,()=>LA.zepp[3](wx),.62*big);
 if(w0.loon)at(x+w*.44+Math.sin(wx*.3)*w*.05,sky+AIR*.26+Math.sin(wx*.8)*5,Math.sin(wx*.8)*.05,()=>LA.loon[3](),.6*big);
 if(w0.kite)at(x+w*.57+Math.sin(wx*.9)*9,sky+AIR*.12+Math.sin(wx*1.7)*5,.3+Math.sin(wx*1.1)*.18,()=>LA.kite[3](),.5*big);
 if(w0.cock&&HOUSE[1])at(HOUSE[1][0],HOUSE[1][1]-26*.5*HOUSE[1][2],0,()=>LA.cock[3](wx),.5*HOUSE[1][2]);
 if(w0.fount)at(POND.x,f-9*big,0,()=>LA.fount[3](wx),.5*big);
 season(x,w,f,sky,big);
 const SG=B.signs.slice(-Math.min(HOUSE.length-1,10));SG.forEach((q,i)=>{let n=(i*3+2)%HOUSE.length;const p=HOUSE[n];if(p&&!(n===1&&w0.cock)){ln(`M${p[0]} ${p[1]+2}v${-15*p[2]}`,1.6);at(p[0],p[1]-24*p[2],Math.sin(nowT*2+i)*.08,()=>ICON[q.who](q.c),.5*p[2])}});
 const cnt=h?[1,2,5,9][h.lv]:0,p=h?h.t/(h.n?5.2:2.8):0,D=h?DID[h.did][0]:'',mid=x+w*.44,sc=h?Math.min(h.z*big*.95,cnt>2?w*.84/cnt/40:9):1,e=h?Math.min(1,h.t*4)*Math.min(1,(1-p)*7):0,ic=(X,Y,a=0,z=1)=>{at(X,Y-26*sc*z*e,a,()=>ICON[h.who](h.c),Math.max(.01,sc*z*e))};
 const crowd=h?(h.n?PEOPLE.length:5):0,np=wide?16:12;if(!(END&&END.t>2.6))UPPER.forEach((q,i)=>{q.x+=q.d*q.v*dt*.7;if(q.x<0||q.x>1)q.d*=-1;const T=TIER[i%TIER.length];if(T)person(x+w*(.04+.92*clamp(q.x,0,1)),T[0],T[1]*.5,{k:q.k,step:h?0:Math.sin(nowT*5+q.ph),up:h?2:0,arms:h&&h.n&&i%2?1:0,hop:h&&h.n&&!calm?Math.abs(Math.sin(nowT*6+i))*4:0,face:q.d})});
 if(h)for(let j=0;j<cnt;j++){const o=(j-(cnt-1)/2)*Math.min(46*sc,w*.8/cnt),X=mid+o,ph=j*.9;
  if(D==='sneeze'){const q=(h.t*1.3)%1,k=q>.7?1:0;ic(X,f,k?.3:-q*.25);if(k)for(let i=0;i<4;i++)ci(X+(20+i*13+(q-.7)*90)*sc,f-24*sc+(i%2?-8:6),(4+i*1.6)*sc,'#fff',1.2)}
  else if(D==='sing'){ic(X,f,Math.sin(h.t*5+ph)*.14);for(let i=0;i<3;i++){const u=(h.t*.7+i/3+j*.2)%1;word(i%2?'♪':'♫',X+Math.sin(u*9+i)*14+16*sc,f-(50+u*60)*sc,18*sc*(1-u*.4),{c:h.c})}}
  else if(D==='fly'){const u=((h.t*.36+j*.09)%1.15);ic(x-40+u*(w+80),sky+(f-sky)*(.5-.28*Math.sin(u*3))+Math.sin(h.t*7+j)*5,-.15+Math.sin(h.t*7+j)*.1)}
  else if(D==='pond'){const u=(h.t*.9+j*.23)%1.6;if(u<.8)ic(POND.x+o*.3,f-(1-u/.8)*(f-sky)*.9*Math.max(0,1-u*u),u*7);else for(let i=0;i<7;i++){const a=-.4-i*.39,z=(u-.8)*70;sh(`M${POND.x+Math.cos(a)*z} ${f+Math.sin(a)*z*1.2+(u-.8)*(u-.8)*60}q4 6 0 9q-4 -3 0 -9Z`,HUE2[0],1)}}
  else if(D==='egg'){ic(X-10*sc,f,h.t<1?Math.sin(h.t*30)*.08:0);if(h.t>1){const z=Math.min(1,(h.t-1)*4)*sc*(h.n?1.2:.8);g.beginPath();g.ellipse(X+26*sc,f-12*z,10*z,13*z,0,0,7);g.fillStyle='#fffdf6';g.fill();g.lineWidth=1.7;g.strokeStyle=INK;g.stroke();dot(X+23*sc,f-15*z,1.6*z,h.c);dot(X+29*sc,f-9*z,2*z,h.c)}}
  else if(D==='roof'){const q=HOUSE[(j*2+2)%HOUSE.length]||[mid,f-50,1];ic(q[0],q[1]+5,Math.sin(h.t*4+j)*.16,.8)}
  else if(D==='shop'){if(!j){ic(x+w*.2,f-8*sc);const X=x+w*.2;sh(`M${X-30*sc} ${f}v${-20*sc}h${60*sc}v${20*sc}Z`,'#fff',1.7);sh(`M${X-34*sc} ${f-62*sc}h${68*sc}l${-6*sc} ${-13*sc}h${-56*sc}Z`,h.c,1.7);ln(`M${X-30*sc} ${f}v${-62*sc}M${X+30*sc} ${f}v${-62*sc}`,2);word('OPEN',X,f-10*sc,Math.max(9,10*sc),{b:1})}else ic(x+w*.2+j*40*sc,f,0,.7)}
  else if(D==='hats'){ic(X,f,Math.sin(h.t*3)*.05)}
  else if(D==='run'){const u=(h.t*.45+j*.12)%1.2;ic(x-30+u*(w+60),f-Math.abs(Math.sin(h.t*11+j))*9*sc,.18)}
  else if(D==='grow'){ic(X,f,Math.sin(h.t*16)*.02,.4+Math.min(1,h.t*.45)*(h.n?1.5:.8))}
  else if(D==='sleep'){at(X,f-(22+Math.sin(h.t*2))*sc*e,1.45,()=>ICON[h.who](h.c),Math.max(.01,sc*e));for(let i=0;i<3;i++){const u=(h.t*.4+i/3)%1;word('z',X+(18+u*16)*sc,f-(38+u*50)*sc,(12+u*10)*sc,{i:1,b:1})}}
  else if(D==='dance'){ic(X,f-Math.abs(Math.sin(h.t*7+ph))*16*sc,Math.sin(h.t*3.5+ph)*.35)}
  else if(D==='wed'){ic(X-17*sc,f);ic(X+17*sc,f,0,.86);for(let i=0;i<5;i++){const u=(h.t*.5+i/5)%1;at(X+Math.sin(i*2+u*4)*34*sc,f-(50+u*60)*sc,0,()=>sh('M0 6Q-9 -1 -5 -5Q-2 -8 0 -3Q2 -8 5 -5Q9 -1 0 6Z','#e2578f',1),sc*(1-u*.5))}}
  else if(D==='rain'){for(let i=0;i<(h.n?7:3);i++){const u=(h.t*.7+i*.37+j*.21)%1;at(x+w*((i*.27+j*.113+.06)%1),sky-20+u*(f-sky+20),u*4+i,()=>ICON[h.who](h.c),.42*big)}}}
 if(h&&D==='hats')for(let i=0;i<(h.n?12:4);i++){const u=(h.t*.5+i*.13)%1;at(x+w*((i*.29+.05)%1),sky-20+u*(f-sky),Math.sin(u*9+i)*.6,()=>ICON.hat(HUE[i%7]),.4*big)}
 if(!(END&&END.t>2.6))PEOPLE.slice(0,np).forEach((q,i)=>{const o={k:q.k,ph:q.ph},a=i<crowd,ps=big*.72;let X=x+w*(.04+.92*q.x);
  if(!a||!['shop'].includes(D)){if(!a||D==='run'||D==='grow'){const v=a?(D==='run'?9:-7):1;q.x+=q.d*q.v*dt*(a?Math.abs(v)*(D==='grow'?1:1):1);if(a&&D==='run')q.d=1;if(a&&D==='grow')q.d=q.x<.44?-1:1;if(q.x<0||q.x>1){if(a&&D==='run')q.x=0;else q.d*=-1;q.x=clamp(q.x,0,1)}o.step=Math.sin(nowT*(a?16:6)+q.ph)*(calm?.3:1);o.face=q.d*1.4}}
  if(a){const T=h.t;if(D==='sneeze'){o.lean=(T*1.3)%1>.7?.35:0;o.nohat=(T*1.3)%1>.7;o.open=1}if(D==='sing')o.lean=Math.sin(T*5+i)*.16,o.open=1;if(['fly','roof','balloon'].includes(D))o.up=2,o.open=1,o.arms=i%3===0?1:0;if(D==='pond'||D==='rain')o.brolly=1;if(D==='egg'||D==='wed')o.arms=1,o.hop=Math.abs(Math.sin(T*6+i))*5;if(D==='hats')o.nohat=1,o.arms=1;if(D==='dance')o.hop=Math.abs(Math.sin(T*7+i))*9,o.arms=i%2,o.lean=Math.sin(T*3.5+i)*.2;if(D==='sleep')o.lean=.12,o.up=-1;if(D==='grow')o.arms=1,o.open=1;
   if(D==='shop'){const tx=x+w*.2+(38+i*17)*ps;X=X+(tx-X)*Math.min(1,T*1.4)*Math.min(1,(1-p)*5);o.step=T<.7?Math.sin(T*20):0}o.face=o.face||(X<mid?1.4:-1.4)}
  person(X,f+4+(i%3)*1.5,ps,o)});
 /* the paper goes up */
 g.restore();FX=FX.filter(q=>(q.t+=dt)<q.d);for(const q of FX){const u=q.t/q.d;if(q.k==='paper'){const X=q.x+(q.X-q.x)*u,Y=q.y+(q.Y-q.y)*u-Math.sin(u*3.14)*30;at(X,Y,u*9,()=>{sh('M-11 -14H11V14H-11Z','#fff',1.5);ln('M-7 -9H7M-7 -4H7M-7 0H7M-7 4H3',1.2)},1.1-u*.3)}}};
const drawFx=()=>{for(const q of FX){const u=q.t/q.d;if(u<0)continue;if(q.k==='num')word(q.s,q.x,q.y-u*30,q.z*(1+Math.max(0,.3-u)),{b:1,o:4,c:q.c});else if(q.k==='bit'){const X=q.x+q.vx*q.t,Y=q.y+q.vy*q.t+240*q.t*q.t;g.globalAlpha=1-u;q.s?word(q.s,X,Y,q.z,{b:1,c:q.c}):dot(X,Y,q.z*.3,q.c);g.globalAlpha=1}else if(q.k==='ink'){if(u>0)at(q.x+(q.X-q.x)*u,q.y+(q.Y-q.y)*u-Math.sin(u*3.14)*46,0,()=>sh('M0 -9Q7 1 5 5Q0 10 -5 5Q-7 1 0 -9Z',INK,1),1-u*.3)}else if(q.k==='gift'){at(q.x+(q.X-q.x)*u,q.y+(q.Y-q.y)*u-Math.sin(u*3.14)*40,u*6,()=>parcel(q.g),1.2-u*.5)}else if(q.k==='ring'){g.globalAlpha=1-u;g.beginPath();g.arc(q.x,q.y,q.z*(.4+u),0,7);g.lineWidth=5*(1-u)+1;g.strokeStyle=q.c;g.stroke();g.globalAlpha=1}}};
const bits=(x,y,n,c,s)=>{n=calm?Math.ceil(n/3):n;for(let i=0;i<n;i++){const a=i/n*6.28,v=60+i*37%90;FX.push({k:'bit',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,z:14,s:s?s[i%s.length]:'',c:Array.isArray(c)?c[i%c.length]:c,t:0,d:.9})}};
const say=(s,x,y,c=INK,z=18)=>(FX=FX.filter(q=>q.k!=='num'||q.x!==x||q.y!==y)).push({k:'num',s,x,y,c,z,t:0,d:1});
/* the name of the paper, over the town as it begins */
const drawBan=dt=>{if(!BAN)return;BAN.t+=dt;const u=BAN.t/3.2;if(u>=1){BAN=null;return}const a=Math.min(1,BAN.t*3.2)*Math.min(1,(1-u)*6),z=clamp(TW.w*.088,26,46),X=TW.x+TW.w/2,Y=top0+50+(TW.g-top0-50)*(wide?.3:.42);g.save();g.beginPath();g.rect(TW.x,0,TW.w,TW.h);g.clip();at(X-(1-a)*TW.w*(u<.5?1:-1),Y,-.035,()=>{const w=Math.min(TW.w*.86,z*9),q=z*1.02;sh(`M${-w/2-16} ${-q*.5}L${-w/2+8} ${-q*.5}V${q*.9}H${-w/2-16}l9 ${-q*.7}ZM${w/2+16} ${-q*.5}H${w/2-8}V${q*.9}H${w/2+16}l-9 ${-q*.7}Z`,BAN.c,1.8);sh(`M${-w/2} ${-q}H${w/2}V${q*.72}H${-w/2}Z`,'#fffdf6',2.2);word(BAN.a,0,-q*.6,14,{i:1});word(BAN.s,-z*.3,q*.13,z,{b:1});at(w/2-z*.85,-q*.1,0,()=>ICON[BAN.w](BAN.c),z/46)});g.restore()};
/* ---------- the frame */
const short=n=>n>=10000?Math.round(n/1000)+'k':''+n;
const spot=()=>Math.min(G.cw*.42,G.rh*.4,48*G.s+8);
const boxes=()=>{const a=wide?(G.in[0]+34)/U:8,y=(top0+6)/U,z=36;return[0,1,2].map(i=>({x:a+i*(z+4),y,z}))};
const draw=dt=>{g=cv.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);g.lineJoin=g.lineCap='round';g.drawImage(bg,0,0,W,H);if(shake>0&&!calm){shake-=dt;g.translate(Math.sin(nowT*70)*shake*9,0)}
 drawTown(dt);drawBan(dt);const E=S.E;
 /* the front page that has to be filled */
 if(!E.free&&!E.end){const bx=boxes();g.save();g.scale(U,U);g.fillStyle='#fffdf6';g.fillRect(bx[0].x-3,bx[0].y-3,125,42);g.lineWidth=1.6;g.strokeStyle=INK;g.strokeRect(bx[0].x-3,bx[0].y-3,125,42);bx.forEach((b,i)=>{const c=S.cols[i];if(c){g.fillStyle=c.odds?PALE:HUE2[(i*2+1)%7];g.fillRect(b.x,b.y,b.z,b.z);at(b.x+b.z/2,b.y+b.z/2,0,()=>c.odds?ln('M-20 -14H20M-20 -5H20M-20 4H20M-20 13H8',3):ICON[c.who](c.c||HUE[(i*2+1)%7]),.52)}
   else{g.setLineDash([3,3]);g.lineWidth=1.2;g.strokeRect(b.x+.5,b.y+.5,b.z-1,b.z-1);g.setLineDash([]);if(i===S.cols.length&&!E.end){const q=clamp(S.small/(SMALL*S.T),0,1);g.fillStyle=PALE;g.fillRect(b.x+1,b.y+b.z-1-q*(b.z-2),b.z-2,q*(b.z-2))}
    if(!E.end){word(short(S.T),b.x+b.z/2,b.y+12,S.T>999?13:15,{b:1,f:'Georgia,serif'});for(const q of[-8,0,8])at(b.x+b.z/2+q,b.y+31,0,()=>{ci(0,-6,2.6,INK,0);sh('M-3.4 0Q-3 -4 0 -4Q3 -4 3.4 0Z',INK,0)})}}
   if(flash['c'+i]>0){flash['c'+i]-=dt;g.globalAlpha=Math.min(1,flash['c'+i]);g.lineWidth=5;g.strokeStyle='#e9a51c';g.strokeRect(b.x-2,b.y-2,b.z+4,b.z+4);g.strokeStyle=INK;g.globalAlpha=1}});
  if(E.race&&!S.over&&!BAN){const y=bx[0].y+44,x=bx[0].x-3;g.fillStyle='#fbe3dc';g.fillRect(x,y,125,24);g.lineWidth=1.4;g.strokeStyle=INK;g.strokeRect(x,y,125,24);at(x+16,y+12,-.15,()=>sh('M-10 -3H0L8 -8V8L0 3H-10Z','#d9482f',1.3));for(let i=0;i<3;i++){const q=clamp(S.rv-i,0,1),X=x+33+i*30;g.fillStyle='#d9482f';g.fillRect(X,y+5,26*q,14);if(flash['r'+i]>0){flash['r'+i]-=dt;g.lineWidth=4;g.strokeStyle='#e9a51c';g.strokeRect(X-1,y+4,28,16);g.lineWidth=1.4;g.strokeStyle=INK}g.strokeRect(X,y+5,26,14)}}
  g.restore()}
 /* the mill */
 const nx=S.open.indexOf(false),pul=.5+.5*Math.sin(nowT*4);
 for(let i=0;i<G.P.length;i++){const p=G.P[i],m=S.mill[i];if(S.open[i]===null)continue;
  if(m){const k=m.k,w=anim[k]>0?1-(anim[k]-=dt)/.42:0;if(sel===i){g.fillStyle='rgba(255,215,112,.6)';g.beginPath();g.ellipse(p.x,p.y-46*G.s,46*G.s,54*G.s,0,0,7);g.fill()}
   if(m.off)g.globalAlpha=.35;drawMachine(m.id,p.x,p.y-(sel===i?9:0),G.s*(m.pop>0?1+Math.sin(m.pop*9)*.12*m.pop:1),m.off?0:clamp(w,0,1),nowT,m);g.globalAlpha=1;if(m.pop>0)m.pop-=dt;
   for(let j=0;j<(m.p||0);j++)ci(p.x+(26-j*9)*G.s,p.y-41*G.s,3*G.s,'#e9a51c',1);if(m.fix)word('fixed',p.x,p.y-104*G.s,13,{i:1,o:3});
   if(m.soot>0)for(let j=0;j<4;j++)ci(p.x+Math.sin(nowT*2+j*2)*18*G.s,p.y-(50+j*14+nowT*20%14)*G.s,(7+j*2)*G.s,'rgba(90,80,70,.5)',0);
   if(m.hold)drawRumour(m.hold,p.x,p.y-20*G.s,G.rs*.8,nowT)}
  else if(S.open[i]&&!E.end){const R=spot();g.fillStyle=`rgba(255,205,84,${.38+.34*pul})`;g.beginPath();g.arc(p.x,p.y-R-3,R*(.94+.06*pul),0,7);g.fill();g.setLineDash([5,5]);g.lineWidth=2;g.strokeStyle=INK;g.stroke();g.setLineDash([]);const q=R*.36;ln(`M${p.x-q} ${p.y-R-3}h${q*2}M${p.x} ${p.y-R-3-q}v${q*2}`,4)}
  else if(!E.end){const R=Math.min(G.cw*.34,G.rh*.33),y=p.y-R-5;g.globalAlpha=i===nx?1:.4;g.setLineDash([3,5]);g.lineWidth=1.3;g.strokeStyle=INK;g.beginPath();g.arc(p.x,y,R,0,7);g.stroke();g.setLineDash([]);if(i===nx){const c=costOf(S),q=c?clamp(S.ink/c,0,1):1;S.vis=(S.vis||0)+(q-(S.vis||0))*Math.min(1,dt*5);g.fillStyle='rgba(43,38,34,.82)';g.save();g.beginPath();g.arc(p.x,y,R-3,0,7);g.clip();g.fillRect(p.x-R,y+R-S.vis*R*2,R*2,R*2);g.restore();at(p.x,y,0,()=>sh('M0 -11Q9 1 6 6Q0 12 -6 6Q-9 1 0 -11Z',PAPER,1.4),R/26)}g.globalAlpha=1}
  if(sel>=0&&sel!==i&&S.open[i]&&!(m&&m.fix)&&!S.mill[sel]?.fix){g.lineWidth=3;g.strokeStyle='#c98a10';g.setLineDash([8,5]);g.lineDashOffset=-nowT*24;g.beginPath();if(m)g.ellipse(p.x,p.y-45*G.s,Math.min(47*G.s,G.cw*.48),50*G.s,0,0,7);else g.arc(p.x,p.y-spot()-3,spot()+1,0,7);g.stroke();g.setLineDash([]);g.lineDashOffset=0}}
 /* the switch: up and round again, or down and out */
 if(G.sw&&!E.end){const {x,y,r,side}=G.sw;ci(x,y,r,flash.sw>0?'#ffd770':'#fffdf6',2.6);if(flash.sw>0)flash.sw-=dt;for(let i=0;i<8;i++)dot(x+Math.cos(i*.785)*(r-4),y+Math.sin(i*.785)*(r-4),1.2);at(x,y,0,()=>{if(side)g.scale(-1,1);if(S.sw)ln('M8 9Q-9 9 -9 -2V-9M-14 -5L-9 -12L-4 -5',4);else ln('M8 -8Q0 -8 0 0V9M-6 4L0 11L6 4',4)},r/22)}
 /* the gossip */
 const run=[...S.run].sort((a,b)=>a.h-b.h);for(const r of run){if(r.q<0)continue;const [x,y]=where(r);if(r.quiet){quiet(r,x,y);continue}const R=blobR(r)*G.rs*1.2;if(r.air>0)r.air-=dt;drawRumour(r,clamp(x,wide?0:R,W-R),y-blobR(r)*G.rs*.98-lift(r),G.rs*(r.pop>0?1+r.pop*.5:1),nowT);if(r.pop>0)r.pop-=dt}
 for(const r of run)if(r.q>=0&&!r.quiet){const [x,y]=where(r);const z=short(r.t).length*G.tg*.34+G.tg*.4;tag(short(r.t),clamp(x,wide?0:z,W-z),Math.min(y+10-lift(r),G.py-4),G.tg,r.t>=S.T&&!E.free?'#a8321c':INK)}
 /* the press and what it says */
 strip.t+=dt;const {px,pw,py,ph}=G,a=px+32,b=pw-64,k=clamp(strip.t*3,0,1);if(strip.s){g.save();g.beginPath();g.rect(a-2,py+2,b+4,ph);g.clip();g.fillStyle=strip.n?'#fff6cf':'#fffdf6';g.fillRect(a,py+7,b*k,ph-13);g.lineWidth=1.3;g.strokeStyle=INK;g.strokeRect(a,py+7,b*k,ph-13);if(k>=1)fitWords(strip.s,a+b/2,py+ph/2+1,b-10,ph-14);g.restore()}
 if(!view&&!frozen&&!S.over)drawBird(dt);drawFx();if(sel>=0)drawInfo();if(choose>=0)drawChoice();if(frozen){const x=ML.x+ML.w/2,y=ML.y+ML.h*.45,r=34+Math.sin(nowT*4)*2;ci(x,y,r,'#fffdf6',3);sh(`M${x-9} ${y-15}L${x+17} ${y}L${x-9} ${y+15}Z`,INK,1)}else if(hand)drawHand(dt)};
const fitWords=(s,x,y,w,h)=>{let z=Math.min(19,h*.7);g.font='700 '+z+'px Georgia,serif';const l=g.measureText(s).width;if(l<=w)return word(s,x,y,z,{b:1,f:'Georgia,serif'});z=Math.max(13,z*w/l);g.font='700 '+z+'px Georgia,serif';if(g.measureText(s).width<=w)return word(s,x,y,z,{b:1,f:'Georgia,serif'});z=clamp(h/2.2,12,14);const ws=s.split(' ');let a='',i=0;g.font='700 '+z+'px Georgia,serif';while(i<ws.length&&g.measureText(a+' '+ws[i]).width<w*.98&&a.length<s.length*.52)a+=(a?' ':'')+ws[i++];word(a,x,y-z*.54,z,{b:1,f:'Georgia,serif'});word(ws.slice(i).join(' '),x,y+z*.54,z,{b:1,f:'Georgia,serif'})};
const quiet=(r,x,y)=>{const sk=r.no2>0?Math.sin(nowT*30)*3:0;if(r.no2>0)r.no2-=1/60;at(x+sk,y-13*G.rs,sk*.05,()=>{sh('M-13 -9L9 -11L13 8L-10 11Z','#d9d4c6',1.6);ln('M-8 -4L8 -6M-7 1L9 -1M-6 6L3 5',1.1)},G.rs*1.05);const n=S.E.end?Math.min(6,S.told||0):Math.min(5,Math.floor((N+3)/6)),w=n?(n>1?'… ':'')+SECRET[n-1]+(n<6?' …':'.'):'…';tag(w,clamp(x,64,W-64),y+10,13)};
/* ---------- choosing a machine: three cards, always sideways */
const cards=()=>{const o=offers(S,choose),n=S.E.free?o.slice(page*3,page*3+3):o,w=Math.min(ML.w/3-8,wide?150*U:116),h=Math.min(w*1.32,ML.h*.42),x=ML.x+ML.w/2-(n.length*(w+6)-6)/2,p=G.P[choose],up=p.y-G.rh/2>ML.y+ML.h*.5,extra=S.pool.length>3||S.E.free?50*U:0,y=up?Math.max(ML.y,p.y-G.rh-h-extra-4):Math.min(ML.y+ML.h-h-extra-2,p.y+8);
 return{list:n.map((id,i)=>({id,x:x+i*(w+6),y,w,h})),ask:extra?{x:ML.x+ML.w/2-62*U,y:y+h+4,w:124*U,h:44*U}:null,p}};
const plate=(x,y,w,h,f='#fffdf6')=>{g.fillStyle='rgba(43,38,34,.2)';g.fillRect(x+4,y+5,w,h);g.fillStyle=f;g.fillRect(x,y,w,h);g.lineWidth=2;g.strokeStyle=INK;g.strokeRect(x,y,w,h)};
const drawChoice=()=>{const c=cards(),pr=down&&down.hit;g.save();g.scale(U,U);for(const o of[...c.list,c.ask])if(o)for(const k of['x','y','w','h'])o[k]/=U;for(const q of c.list){const on=pr&&pr.id===q.id,s=Math.min((q.w-12)/88,(q.h-50)/112);plate(q.x,q.y,q.w,q.h,on?'#ffd770':'#fffdf6');drawMachine(q.id,q.x+q.w/2,q.y+q.h-42,s,(nowT*.6+q.x*.01)%2<.5?((nowT*.6+q.x*.01)%2)*2:0,nowT);const d=MACH[q.id];g.font='700 16px Georgia,serif';const k=Math.min(1,(q.w-8)/g.measureText(d.s).width);word(d.s,q.x+q.w/2,q.y+q.h-29,Math.max(13,16*k),{b:1,f:'Georgia,serif'});g.font='13px Georgia,serif';word(d.n,q.x+q.w/2,q.y+q.h-11,g.measureText(d.n).width>q.w-6?11.5:13);if(q.id===S.E.nw&&mode==='ed'&&N===B.ed&&!S.mill.some(m=>m&&m.id===q.id))at(q.x+q.w-16,q.y+10,.3,()=>{sh('M-17 -9H17V9H-17Z','#d9482f',1.3);word('new',0,0,13,{b:1,c:'#fff'})})}
 if(c.ask){const a=c.ask;if(S.E.free){for(const s of[0,1]){plate(a.x+s*64,a.y,60,40);word(s?'›':'‹',a.x+30+s*64,a.y+17,30,{b:1})}}else{const k=askCost(S),ok=S.ink>=k;plate(a.x,a.y,a.w,38,ok?'#fffdf6':PALE);g.globalAlpha=ok?1:.6;ln(`M${a.x+16} ${a.y+13}q8 -7 14 2l3 -5M${a.x+33} ${a.y+25}q-8 7 -14 -2l-3 5`,2.4);at(a.x+56,a.y+20,0,()=>sh('M0 -11Q9 1 6 6Q0 12 -6 6Q-9 1 0 -11Z',INK,1),.8);word(''+k,a.x+88,a.y+20,15,{b:1,f:'Georgia,serif'});g.globalAlpha=1}}g.restore()};
/* one machine lifted: what it does, and a way to take it out */
const infoBox=()=>{const h=wide?Math.max(G.ph,(ML.w>560?56:72)*U):tight?70:78,w=wide?G.pw:Math.min(W-12,430),x=wide?G.px:(W-w)/2,y=wide?G.py+G.ph-h+(G.ph>=h?2:0):Math.max(top0+46,TW.h-h-12);return{x,y,w,h,b:{x:x+w-54*U,y:y+(h-46*U)/2,w:46*U,h:46*U}}};
const drawInfo=()=>{const m=S.mill[sel];if(!m){sel=-1;return}const q=infoBox(),d=MACH[m.id];for(const o of[q,q.b])for(const k of['x','y','w','h'])o[k]/=U;g.save();g.scale(U,U);plate(q.x,q.y,q.w,q.h);word(d.n,q.x+12,q.y+15,16,{b:1,a:'left'});const n=d.u+(d.once?0:m.p||0);g.font='16px serif';if(n<9)for(let i=0;i<n;i++)ci(q.x+24+d.n.length*8.6+i*11,q.y+15,3.6,INK,1);const ws=d.d.split(' ');let l='',y=q.y+35,W2=q.w-(m.fix?20:72);g.font='14px Georgia,serif';for(const w of ws){if(g.measureText(l+' '+w).width>W2){word(l,q.x+12,y,14,{a:'left',f:'Georgia,serif'});y+=16;l=w}else l+=(l?' ':'')+w}word(l,q.x+12,y,14,{a:'left',f:'Georgia,serif'});
 if(!m.fix){const b=q.b;plate(b.x,b.y,b.w,b.h,PAPER);at(b.x+23,b.y+23,0,()=>{ln('M-11 -8H11M-4 -8V-12H4V-8M-8 -8L-6 12H6L8 -8M-2 -3V7M3 -3V7',2.2)})}g.restore()};
/* the drawn hand shows a move, without words */
const drawHand=dt=>{hand.t+=dt;if(hand.r&&(!S.run.includes(hand.r)||hand.t>4)){hand=null;idle=-6;return}const u=(hand.t%1.5)/1.5,pr=u>.45&&u<.7?1:0,X=hand.x()+(hand.slide?Math.sin(hand.t*3)*14:0),Y=hand.y();if(pr){g.beginPath();g.arc(X,Y,14+(u-.45)*70,0,7);g.lineWidth=3;g.strokeStyle='#c98a10';g.stroke()}at(X+4,Y+(pr?2:9),-.2,()=>{sh('M-5 2V26L-13 19Q-19 17 -18 23L-6 41Q-3 46 4 46H13Q21 45 21 36V22Q21 17 16 18Q15 14 11 16Q9 12 5 14V2Q5 -4 0 -4Q-5 -4 -5 2Z','#fff',2.4);ln('M5 14V24M11 16V25M16 18V26',1.4)},1.1)};
/* ---------- what happened, turned into sound and movement */
const events=()=>{for(const [e,i,r] of S.ev){const p=G.P[i]||{x:0,y:0},m=S.mill[i];
  if(e==='did'){if(m){anim[m.k]=.42;r.pop=.35;const d=MACH[m.id];say(d.s.length<7?d.s.replace('▼','−'):short(r.t),p.x,p.y-60*G.s,HUE[r.kind],clamp(14+Math.log2(r.t+1)*1.4,14,30));SND.did(r.t,i)}dirty=1}
  else if(e==='dull'){if(m){say('…',p.x,p.y-50*G.s,INK,20)}SND.dull()}else if(e==='hush'){say('?',p.x,p.y-50*G.s,HUE[5],20);SND.hush()}
  else if(e==='hold'){if(m)anim[m.k]=.42;SND.lift()}
  else if(e==='burst'){const R=blobR(r)*G.rs;bits(p.x,p.y-R,18,HUE,'WHAT?NO!PAH!');FX.push({k:'ring',x:p.x,y:p.y-R,z:R*2,c:HUE[r.kind],t:0,d:.45});shake=.25;SND.burst();inkFly(p);{const q=sentence(r);lead(r,'Nobody believes that '+(r.loud?q:q[0].toLowerCase()+q.slice(1)))}}
  else if(e==='burn'){bits(p.x,p.y-20*G.s,14,['#f0561d','#ffb52e','#5a5048']);SND.burn();inkFly(p)}
  else if(e==='round')SND.round();else if(e==='scrap')SND.scrap();
  else if(e==='open'){SND.open();S.vis=0;FX.push({k:'ring',x:p.x,y:p.y-40*G.s,z:60*G.s,c:'#e9a51c',t:0,d:.6});dirty=1}
  else if(e==='put'){SND.put();if(m)m.pop=.4;shake=.12}else if(e==='swap'){SND.put();for(const j of[i,r])if(S.mill[j])S.mill[j].pop=.35}
  else if(e==='print'){strip={s:sentence(r),t:0,n:i};B.who[r.who]=(B.who[r.who]||0)+1;B.did[DID[r.did][0]]=(B.did[DID[r.did][0]]||0)+1;if(!S.E.end){const k=mode==='ed'?''+N:mode==='cell'?'c':'f';B.top[k]=Math.max(num(B.top[k]),r.t);if(r.loops>=8)B.seen.five=1;if(S.E.free)wins()}happen(r,i);SND.print(i);const y=G.py,x=G.in[(G.rows-1)%2?0:1];FX.push({k:'paper',x,y,X:TW.x+TW.w*.44,Y:TW.g-40,t:0,d:.6});if(i){for(let j=0;j<i;j++){const n=S.cols.length-i+j;S.cols[n].c=HUE[r.kind];flash['c'+n]=1.6}B.signs=B.signs.filter(q=>q.who!==r.who).concat({who:r.who,c:HUE[r.kind]}).slice(-12);if(r.no)B.seen.not=1;B.kin[r.kind]=(B.kin[r.kind]||0)+1;say(short(r.t)+'!',x,y-30,HUE[r.kind],30);bits(x,y-20,10+i*8,HUE);if(i>1)say(i>2?'EXTRA! EXTRA!':'EXTRA!',ML.x+ML.w/2,ML.y+ML.h*.42,'#d9482f',i>2?clamp(ML.w*.1,32,54):40)}save()}
  else if(e==='odds'){flash['c'+(S.cols.length-1)]=1.6;SND.open()}
  else if(e==='over'){r.air=.5;if(r.gave){r.gave=0;if(++B.flew===10)wins()}SND.over()}
  else if(e==='bugle'){SND.bugle();flash['r'+(i-1)]=1.2;if(i===3)line('The Bugle: “'+['Weather expected','Nothing to report','Man seen with hat','Pond still wet','Spoon found'][S.scraps%5]+'.”')}
  else if(e==='done'){SND.done();award();for(let j=0;j<(calm?2:6);j++){const X=TW.x+TW.w*(.12+j*.618%1*.78),Y=top0+54+(TW.g-top0-50)*(.1+j%3*.13);FX.push({k:'ring',x:X,y:Y,z:30,c:HUE[j%7],t:-.3-j*.24,d:.55});for(let q=0;q<(calm?5:12);q++){const a=q*.5236,v=70+q%3*22;FX.push({k:'bit',x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,z:13,s:'',c:HUE[(j+q)%7],t:-.3-j*.24,d:1})}}BIRD=null;sel=choose=-1;hand=null;save()}
  else if(e==='quiet'){if(m)anim[m.k]=.42;r.no2=.5;SND.hush()}
  else if(e==='hushed'){if(S.E.end)ending();else SND.soft(3)}}
 S.ev.length=0};
const inkFly=p=>{const n=S.open.indexOf(false),q=G.P[n];if(q)for(let i=0;i<3;i++)FX.push({k:'ink',x:p.x,y:p.y-20*G.s,X:q.x,Y:q.y-40*G.s,t:-i*.09,d:.6})};
const lead=(r,s)=>{strip={s,t:0,n:0}};
/* ---------- moves */
const start=(m,n,keep)=>{mode=m;N=n;const E=edOf(m,n);S=begin(E,poolOf(m,n,E),keep,(Math.random()*2**31)|0);HAP=null;BIRD=null;birdIn=12+Math.random()*8;BAN=null;FX=[];strip={s:'',t:9,n:0};anim={};flash={};sel=choose=-1;page=0;idle=0;hand=null;S.drop=.1;
 S.drop=E.end||E.free?.1:.5;if(E.free)S.open=S.open.map(()=>true);
 if(n===0&&m==='ed')S.offer[0]=['aunt','window','phone'];
 if(E.end){S.open=S.open.map(()=>true);const l=[...new Set([...(B.last||[]),'aunt','window','phone','choir','parrot','dice'])].filter(x=>MACH[x]).slice(0,6);l.forEach((id,i)=>S.mill[i]={id,k:S.k++,p:0});S.told=0;S.sw=true;S.T=1}
 FRESH=[];mill();if(m==='ed'&&!E.end&&n===B.ed&&!B.fin&&FRESH.length&&n>0)paintTown();if(!E.end&&m!=='free'&&(n||m!=='ed')){BAN={t:0,a:m==='ed'?'No. '+(n+1):'Cellar '+(n+1),s:KIND[E.kinds[0]].n,w:KIND[E.kinds[0]].who[0],c:HUE[E.kinds[0]]}}intro=n||m!=='ed'?1:0;save()};
const line=s=>{strip={s,t:0,n:0}};
const paintTown=()=>{FRESH.slice(0,8).forEach((p,i)=>FX.push({k:'ring',x:p[0],y:p[1],z:34,c:p[2],t:-3-i*.12,d:.6}));setT(()=>{if(S)for(const p of FRESH.slice(0,8))bits(p[0],p[1],9,p[2]);SND.paint()},3050)};
/* what a finished page earns: paint for its machines, things for the town */
const wins=()=>{const o=[];for(const k of LIDS)if(!B.won[k]&&LAND[k][2]()){B.won[k]=1;o.push(['l',k])}if(o.length){S.news=[...(S.news||[]),...o];if(!S.over){SND.win();say('★',ML.x+ML.w/2,ML.y+40,'#e9a51c',34)}bake()}return o};
const award=()=>{S.news=S.news||[];if(dareMet(S)&&S.E.dare&&mode!=='free')B.dare[mode==='ed'?N:'c'+N]=1;if(S.E.race&&S.rv<3){B.first[mode==='ed'?N:'c'+N]=1;S.news.push(['first'])}
 const big=S.cols.filter(c=>!c.odds),use={};if(new Set(big.map(c=>c.who+c.did)).size>=3)B.seen.three=1;for(const c of big)for(const id of Array.isArray(c.met)?c.met:[])if(MACH[id])use[id]=(use[id]||0)+1;
 for(const id in use){const a=lvOf(id);B.mk[id]=num(B.mk[id])+use[id];if(lvOf(id)>a)S.news.push(['m',id])}wins()};
const whisper=()=>{if(S.quiet&&!S.E.end||S.over)return;S.quiet=true;const r=newRumour(S,0);r.quiet=1;S.run.push(r)};
const flip=()=>{if(!G.sw||S.E.end)return;S.sw=!S.sw;flash.sw=.3;SND.flip();B.seen.sw=1;hand=null;dirty=1};
const tapPlace=i=>{if(S.open[i]===null||S.over)return;const m=S.mill[i];
 if(S.E.end){if(m&&!m.off){m.off=1;S.told=S.mill.filter(x=>x&&x.off).length;SND.soft(4+S.told*2);strip={s:SECRET.slice(0,S.told).join(' ')+(S.told<6?' …':'.'),t:0,n:0};if(S.told>=S.mill.filter(Boolean).length)S.sw=false;hand=null;save()}return}
 if(sel>=0){if(sel===i){sel=-1;return}if(S.open[i]&&swap(S,sel,i))B.seen.swap=1;sel=-1;dirty=1;return}
 if(m){sel=i;choose=-1;SND.lift()}else if(S.open[i]){choose=choose===i?-1:i;sel=-1;offers(S,i);SND.tap();dirty=1}else SND.dull()};
const inside=(p,q)=>p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.h;
const placeAt=p=>{for(let i=0;i<G.P.length;i++){const q=G.P[i];if(Math.abs(p.x-q.x)<=G.cw/2&&p.y>q.y-G.rh+16&&p.y<=q.y+16)return i}return-1};
const gossipAt=p=>{let b=null,d=1e9;const at=placeAt(p),on=at>=0&&S.mill[at];for(const r of S.run){if(r.q<0||r.quiet||r.wait>.6)continue;const [x,y]=where(r),R=blobR(r)*G.rs,q=Math.hypot(p.x-x,p.y-(y-R-lift(r)));/* a machine keeps its own taps: only what rolls under its arch, or flies over it, is gossip there */if(on&&lift(r)<9&&p.y<G.P[at].y-36*G.s)continue;if(q<(on?R+4:Math.max(24,R+8))&&q<d){d=q;b=r}}
 if(b){const i=placeAt(p),q=G.P[i];if(q&&S.open[i]&&!S.mill[i]&&Math.hypot(p.x-q.x,p.y-q.y+spot()+3)<d)return null}return b};
const hitAt=p=>{if(choose>=0){const c=cards();for(const q of c.list)if(inside(p,q))return{t:'card',id:q.id};if(c.ask&&inside(p,c.ask))return{t:'ask',s:p.x>c.ask.x+62*U?1:-1}}
 if(sel>=0){const q=infoBox();if(!S.mill[sel]?.fix&&inside(p,q.b))return{t:'take'};if(inside(p,q))return{t:'info'}}
 if(BIRD&&!S.over){const b=birdAt();if(Math.hypot(p.x-b.x,p.y-b.y-10)<44*(wide?1.2:1)*U)return{t:'bird'}}
 if(G.sw&&!S.E.end&&Math.hypot(p.x-G.sw.x,p.y-G.sw.y)<G.sw.r+3)return{t:'sw'};
 if(sel<0&&choose<0&&!S.over&&!S.E.end){const r=gossipAt(p);if(r)return{t:'gossip',r}}
 if(G.sw&&!S.E.end&&Math.hypot(p.x-G.sw.x,p.y-G.sw.y)<G.sw.r+9)return{t:'sw'};const i=placeAt(p);if(i>=0)return{t:'place',i};
 if(Math.hypot(p.x-G.in[0],p.y-ML.y)<34)return{t:'funnel'};return{t:''}};
const act2=h=>{if(h.t==='card'){const i=choose;if(put(S,i,h.id)){if(lvOf(h.id)>2)S.mill[i].p=1;choose=-1;hand=null;B.seen.put=1;save()}}
 else if(h.t==='ask'){if(S.E.free){const n=Math.ceil(S.pool.length/3);page=(page+h.s+n)%n;SND.tap()}else if(ask(S,choose)){SND.flip();dirty=1}else SND.dull()}
 else if(h.t==='take'){if(take(S,sel)){sel=-1;SND.lift();dirty=1}}
 else if(h.t==='bird'){if(BIRD)catchBird()}else if(h.t==='gossip'){if(S.run.includes(h.r)&&wing(S,h.r)){h.r.wing?SND.wing():SND.walk();h.r.pop=.2;B.seen.wing=1;hand=null;dirty=1}}
 else if(h.t==='sw')flip();else if(h.t==='place')tapPlace(h.i);else if(h.t==='funnel'){if(!S.E.end&&scrap(S));else SND.dull()}else if(h.t===''){sel=choose=-1}};
/* ---------- touch: taps, and sideways on the switch. Up and down belong to the feed */
let down=null;const pt=e=>{const b=cv.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
const pd=e=>{if(!S||view||down||e.button>0)return;wake();const p=pt(e),z=frozen&&Math.hypot(p.x-ML.x-ML.w/2,p.y-ML.y-ML.h*.45)<44;frozen=false;down={id:e.pointerId,p,hit:z?null:hitAt(p),t:e.timeStamp};idle=0;try{cv.setPointerCapture(e.pointerId)}catch{}};
const pm=e=>{if(!down||e.pointerId!==down.id)return;const p=pt(e),dx=p.x-down.p.x,dy=p.y-down.p.y;if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx))down=null;else down.dx=dx};
const pu=e=>{if(!down||e.pointerId!==down.id)return;const d=down;down=null;if(!d.hit)return;const p=pt(e),dx=p.x-d.p.x,dy=p.y-d.p.y;if(d.hit.t==='sw'){if(Math.abs(dy)<=Math.max(12,Math.abs(dx)))flip()}else if(Math.hypot(dx,dy)<14)act2(d.hit)};
const pc=e=>{if(down&&e.pointerId===down.id){down=null;frozen=true}};
cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pc);
const kd=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='Escape'){if(view&&canShut)shut();sel=choose=-1;return}if(k==='m'||k==='M')return setMute(!B.mute);if(view||!S||S.over)return;wake();frozen=false;
 if(k===' '||k==='Enter'){if(document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();if(choose<0)flip()}else if(k==='f')setFast();else if(k==='b'){if(BIRD)catchBird()}else if(k==='w'){const r=S.run.filter(r=>!r.quiet&&!r.wing&&r.q>=0&&S.mill[r.to]).sort((a,b)=>b.q-a.q)[0];if(r&&!S.E.end)act2({t:'gossip',r})}else if(/^[1-9]$/.test(k)){const n=+k-1;if(choose>=0){const c=cards().list[n];if(c)act2({t:'card',id:c.id})}else if(n<G.P.length)tapPlace(n)}};
window.addEventListener('keydown',kd);
/* ---------- cards on top: the front page and the book */
let view=null,canShut=false;const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e},btn=(s,f,c='tb')=>{const b=el('button',c,s);b.addEventListener('click',()=>{wake();SND.tap();f()});return b};
const pic=(w,h,f)=>{const c=el('canvas');c.width=w*2;c.height=h*2;const o=g;g=c.getContext('2d');g.scale(2,2);g.lineJoin=g.lineCap='round';f();g=o;return c};
const mpic=id=>pic(54,54,()=>drawMachine(id,27,52,.46)),ipic=(w,c,z=62)=>pic(z,z,()=>at(z/2,z/2,0,()=>ICON[w](c),z/70));
const show=(f,s)=>{view=()=>{const c=$('card');c.textContent='';f(c)};canShut=s;sel=choose=-1;down=null;$('over').classList.add('on');view()};
const shut=()=>{view=null;$('over').classList.remove('on');save()};
const front=()=>show(c=>{const E=S.E,first=mode==='ed'&&N===B.ed,met=dareMet(S);c.append(el('h1','','The Upper Wimble Gazette'),el('div','sub',mode==='ed'?`No. ${N+1} · ${KIND[E.kinds[0]].n}`:`Cellar ${N+1}`));
  const q=el('div','cols');S.cols.forEach((o,i)=>{if(o.big>1&&i&&S.cols[i-1].s===o.s&&S.cols[i-1].big===o.big)return;const d=el('div','col');if(o.odds)d.append(pic(62,62,()=>at(31,31,0,()=>ln('M-22 -18H22M-22 -9H22M-22 0H22M-22 9H22M-22 18H6',2.4))),el('b','','Odds and ends'));else{d.append(ipic(o.who,o.c||HUE[0]),el('b','',o.s),el('span','',short(o.t)+' people'))}q.append(d)});c.append(q);
  if(E.dare){const d=el('p');d.append(met?el('span','stamp','✓ '+DARE[E.dare[0]](E.dare[1])):el('span','','○ '+DARE[E.dare[0]](E.dare[1])));c.append(d);}
  const al=S.news||[],pt=al.filter(q=>q[0]==='m'),nw=[...al.filter(q=>q[0]==='l'),...al.filter(q=>q[0]==='first'),...pt.slice(0,1)].slice(0,tight?3:4);if(nw.length){const r=el('div','row news');for(const [k,i] of nw){const d=el('div','nw'),f=k==='l'?LAND[i]:null;d.append(pic(54,54,()=>k==='m'?drawMachine(i,27,52,.46):k==='first'?at(27,27,-.12,()=>{sh(STAR,'#ffcf4a',.9)},2.3):at(27,27,0,()=>f[3](1.3),.72)),el('b','',k==='m'?(pt.length>1?pt.length+' machines painted':lvOf(i)>2?'Gold paint':'Fresh paint'):k==='first'?'Before the Bugle!':f[0]));r.append(d)}c.append(r)}
  if(first&&N===EDS.length-2){c.append(el('p','','One little scrap is still going round.'),Object.assign(el('div','row'),{}));c.lastChild.append(btn('Go and see',()=>next(null)));return}
  if(!first&&mode!=='cell'){const r=el('div','row');r.append(btn('Go on',()=>next(null)));c.append(r);return}
  const ids=S.mill.filter(m=>m&&!m.fix);c.append(el('p','','Which one comes along?'));const r=el('div','pick');for(const m of ids){const b=btn('',()=>next({id:m.id,p:Math.max(m.p||0,Math.min(2,(m.p||0)+1))}),'mb');b.append(mpic(m.id));b.setAttribute('aria-label',MACH[m.id].n);r.append(b)}if(!ids.length)r.append(btn('Go on',()=>next(null)));c.append(r)},false);
const next=keep=>{B.last=S.mill.filter(Boolean).map(m=>m.id);const was=mode,n=N;S=null;view=null;$('over').classList.remove('on');
 if(was==='ed'){B.done[n]=1;if(n===B.ed&&n<EDS.length-1){B.ed++;B.keep=keep;return start('ed',B.ed,keep)}if(parked(B.fin?'cell':'ed'))return;if(B.fin)return start('cell',B.cell,keep);return start('ed',B.ed,B.keep)}
 B.cell=Math.max(B.cell,n+1);start('cell',B.cell,keep)};
const after=()=>{HAP=null;BIRD=null;birdIn=12+Math.random()*8;BAN=null;FX=[];strip={s:'',t:9,n:0};anim={};flash={};sel=choose=-1;hand=null;mill();save()};
const parked=m=>{const o=B.park[m];delete B.park[m];if(o&&unpack(o)){after();return true}return false};
const go=(m,n)=>{if(S&&!S.over&&(mode!=='ed'||N===B.ed&&!B.fin))B.park[mode]=pack();view=null;$('over').classList.remove('on');if(B.park[m]&&B.park[m].n===n&&parked(m))return;start(m,n,null)};
let tab=0,bp=0,mark='';
const book=()=>show(c=>{const t=el('div','row tabs');['Papers','Town','Machines','Cuttings'].forEach((s,i)=>{const b=btn(s,()=>{tab=i;bp=0;mark='';view()});if(i===tab)b.className+=' sel';t.append(b)});const x=btn('✕',shut);x.setAttribute('aria-label','Close');t.append(x);t.style.marginTop=0;c.append(t);const body=el('div');body.style.marginTop='8px';c.append(body);const kn=[...new Set([...known(Math.min(B.ed,EDS.length-1))])];
  const pages=n=>{if(n<2)return;const r=el('div','row'),a=btn('‹',()=>{bp--;view()}),z=btn('›',()=>{bp++;view()});a.disabled=bp<=0;z.disabled=bp>=n-1;a.setAttribute('aria-label','Back');z.setAttribute('aria-label','Next');const q=el('span','',(bp+1)+' of '+n);q.style.cssText='align-self:center;min-width:56px;font-size:15px';r.append(a,q,z);c.append(r)};
  if(tab===0){const gr=el('div','grid');for(let i=0;i<EDS.length;i++){const ok=i<=B.ed&&(i<EDS.length-1||B.fin||B.ed===i),b=btn((B.dare[i]?'★':'')+(i+1),()=>go('ed',i));b.disabled=!ok;if(mode==='ed'&&N===i)b.className+=' sel';b.setAttribute('aria-label','Paper '+(i+1));gr.append(b)}body.append(gr);const E=S&&S.E;body.append(el('div','say',E&&E.dare?'Try this: '+DARE[E.dare[0]](E.dare[1])+'.':'')); if(B.fin){const r=el('div','row');r.append(btn('Cellar '+(B.cell+1),()=>go('cell',B.cell)),btn('Free mill',()=>go('free',0)));body.append(r)}}
  if(tab===1){const r=el('div','pick');LIDS.forEach(k=>{const w=B.won[k],b=btn('',()=>{mark=k;view()},'mb'+(w?'':' none')+(mark===k?' sel':'')),p=pic(54,54,()=>{at(27,27,0,()=>LAND[k][3](1.3),.72)});if(!w)p.style.filter='grayscale(1)';b.append(p);b.setAttribute('aria-label',LAND[k][0]);r.append(b)});const m=LAND[mark],s=el('div','say');if(m)s.append(el('b','',(B.won[mark]?'✓ ':'')+m[0]+'. '),document.createTextNode(m[1]+'.'));else s.textContent=LIDS.filter(k=>B.won[k]).length+' of 12 things in town';body.append(r,s)}
  if(tab===2){const n=10,r=el('div','pick');IDS.slice(bp*n,bp*n+n).forEach(id=>{const k=kn.includes(id),b=btn(k?'':'?',()=>{mark=id;view()},'mb'+(k?'':' none')+(mark===id?' sel':''));if(k)b.append(mpic(id));b.setAttribute('aria-label',k?MACH[id].n:'Not met yet');r.append(b)});body.append(r);const m=MACH[mark],s=el('div','say');if(m&&kn.includes(mark)){s.append(el('b','',m.n+', '+m.s+'. '),document.createTextNode(m.d+(lvOf(mark)>2?(m.u<99&&!m.once?' Gold: works once more.':' Gold.'):' Paint: '+num(B.mk[mark])+' of '+PAINT[lvOf(mark)]+'.')))}else s.textContent=m?'Not met yet.':kn.length+' of 30 machines';body.append(s);pages(3)}
  if(tab===3){const r=el('div','pick');if(bp<2){[...WHO].sort((a,b)=>!!B.who[b]-!!B.who[a]).slice(bp*12,bp*12+12).forEach((w,i)=>{const k=B.who[w],b=btn(k?'':'?',()=>{mark=w;view()},'mb'+(k?'':' none')+(mark===w?' sel':''));if(k)b.append(ipic(w,HUE[i%7],54));b.setAttribute('aria-label',k?w:'Not yet');r.append(b)});body.append(r,el('div','say',B.who[mark]?'The '+mark+': the town has heard of it '+B.who[mark]+(B.who[mark]>1?' times.':' time.'):WHO.filter(w=>B.who[w]).length+' of 24 things the town has heard about'))}
   else{DID.forEach(([k,s])=>{const b=el('div','',B.did[k]?cap(s):'?');b.style.cssText='border:1px solid #2b2622;padding:3px 7px;font-size:14px;'+(B.did[k]?'':'opacity:.5');r.append(b)});body.append(r,el('div','say',DID.filter(d=>B.did[d[0]]).length+' of 14 things have happened'))}pages(3)}},true);
/* ---------- the ending: it was true all along */
let END=null;
const ending=()=>{END={t:0,step:0};S.over=.001;strip={s:'Somebody in the cellar could do with some company.',t:0,n:3};SND.soft(5);B.fin=1;B.ed=EDS.length;B.done[31]=1;S.done=1;save()};
const drawEnd=dt=>{const e=END;e.t+=dt;const T=e.t;if(T<2.2)return;const n=clamp((T-2.2)*4,0,WHO.length+14),y1=G.py+2;const k=clamp((T-2.2)*.7,0,.55);g.fillStyle=`rgba(255,225,150,${k*.7})`;g.fillRect(wide?TW.w+8:0,wide?0:TW.h,W,H);
 const cake=X=>{const q=(X-ML.x)/ML.w;return ML.x+ML.w*(q<.5?q*.72:1-(1-q)*.72)},all=[];for(let i=0;i<14;i++)all.push(['p',i]);WHO.forEach((w,i)=>all.push([w,i]));const rows=3,per=Math.ceil(all.length/rows);
 all.forEach(([w,i],j)=>{if(j>n)return;const r=j%rows,c=Math.floor(j/rows),u=clamp((n-j)/3,0,1),t0=ML.x+ML.w*((c+.5+(r%2)*.3)/(per+.3)),tx=r===2?cake(t0):t0,ty=G.P[Math.min(G.P.length-1,(r+0)*G.cols)].y,sx=G.in[0],sy=ML.y-20,X=sx+(tx-sx)*u,Y=sy+(ty-sy)*u-Math.abs(Math.sin(T*5+j))*5*(calm?0:1),z=G.s*.95;if(w==='p')person(X,Y,z*1.05,{k:i,arms:(i+Math.floor(T*2))%3===0?1:0,step:u<1?Math.sin(T*16):0});else at(X,Y-20*z,Math.sin(T*2+j)*.08,()=>ICON[w](HUE[i%7]),z*.72)});
 if(T>7){const z=Math.min(G.s*1.5,ML.w*.27/72)*Math.min(1,(T-7)*3),X=ML.x+ML.w/2;at(X,G.P[G.P.length-1].y-3*z,0,()=>{sh('M-34 0H34L30 5H-30Z','#fff',1.6);sh('M-26 0V-20H26V0Z',HUE2[3],1.8);sh('M-26 -20Q-20 -8 -14 -17Q-7 -6 0 -17Q7 -6 14 -17Q20 -8 26 -20Z','#fff',1.4);sh('M-17 -20V-35H17V-20Z',HUE2[1],1.8);sh('M-17 -35Q-11 -25 -6 -32Q0 -23 6 -32Q11 -25 17 -35Z','#fff',1.4);for(const q of[-10,0,10]){ln(`M${q} -35v-9`,2.4,HUE[0]);sh(`M${q} ${-53+Math.sin(T*9+q)*1.4}q4 5 0 8q-4 -3 0 -8Z`,'#ffb52e',1)}},z)}
 if(e.step===0&&T>2.4){e.step=1;for(let i=0;i<10;i++)setT(()=>SND.soft(4+[0,2,4,5,7,9,7,9,10,12][i]),i*330)}
 if(T>12&&!view)lastPage()};
let TO=[];const setT=(f,ms)=>TO.push(setTimeout(f,ms));
const lastPage=()=>show(c=>{B.seen.end=1;c.append(el('h1','','The Upper Wimble Gazette'),el('div','sub','No. 32 · the only true one'));const p=el('p');p.style.fontSize='19px';p.append(el('b','','Somebody in the cellar could do with some company.'));c.append(p,el('p','','It had been going round since the first day. Nobody could make it any bigger. So the whole town came down the stairs, and brought cake.'));const r=el('div','row');r.append(btn('Dig a new cellar',()=>{END=null;view=null;$('over').classList.remove('on');B.last=null;if(!parked('cell'))start('cell',B.cell,null)}));c.append(r)},false);
/* ---------- buttons at the top */
const icon=(b,s)=>{b.innerHTML='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#fffdf6" d="'+s+'"/></svg>'};
const setMute=v=>{B.mute=!!v;icon($('snd'),B.mute?'M5 13V21H10L17 27V7L10 13ZM22 13L30 21M30 13L22 21':'M5 13V21H10L17 27V7L10 13ZM22 12Q26 17 22 22M26 8Q33 17 26 26');$('snd').setAttribute('aria-pressed',B.mute);if(B.mute)AC?.suspend().catch(()=>{});else wake();save()};
const setFast=()=>{speed=speed===1?2:1;$('fast').className='rb sp';$('fast').textContent=speed>1?'2×':'1×';$('fast').setAttribute('aria-pressed',speed>1)};
$('over').addEventListener('click',e=>{if(e.target===$('over')&&canShut&&view)shut()});$('snd').addEventListener('click',()=>setMute(!B.mute));$('fast').addEventListener('click',()=>{frozen=false;setFast()});$('book').addEventListener('click',()=>{wake();if(!view&&!END&&!S.over)book();else if(canShut)shut()});icon($('book'),'M17 9Q10 5 4 8V27Q10 24 17 28Q24 24 30 27V8Q24 5 17 9ZM17 9V28');
/* ---------- the hand: once for every new move */
const teach=dt=>{idle+=dt;if(hand||S.over||view||down)return;const E=S.E;
 /* everything is lost, again and again: point at the machine it happens in, then at the bin */
 if(sel>=0){if(S.row>=5&&idle>1.5&&S.mill[sel]&&!S.mill[sel].fix)hand={t:0,x:()=>sel>=0?infoBox().b.x+23*U:-99,y:()=>sel>=0?infoBox().b.y+20*U:-99};return}
 if(S.row>=5&&choose<0&&idle>3){const i=S.mill.findIndex(m=>m&&m.k===S.bad&&!m.fix);if(i>=0){hand={t:0,x:()=>G.P[i].x,y:()=>G.P[i].y-30*G.s};return}}
 if(E.end){const i=S.mill.findIndex(m=>m&&!m.off);if(idle>7&&i>=0)hand={t:0,x:()=>G.P[i].x,y:()=>G.P[i].y-30*G.s};return}
 if(choose>=0){if(!B.seen.put&&idle>1.6){hand={t:0,x:()=>{const c=choose>=0?cards().list:[];return c.length?c[c.length>1?1:0].x+c[0].w/2:-99},y:()=>{const c=choose>=0?cards().list:[];return c.length?c[0].y+c[0].h*.45:-99}}}return}
 const o=S.open.findIndex((v,i)=>v&&!S.mill[i]);if(o>=0&&idle>(B.seen.put?7:1.8)){hand={t:0,pl:o,x:()=>G.P[o].x,y:()=>G.P[o].y-G.rh*.38};return}
 if(G.sw&&!B.seen.sw&&o<0&&idle>2.5&&S.t>8){hand={t:0,slide:1,x:()=>G.sw.x,y:()=>G.sw.y};return}
 if(!B.seen.wing&&(N>1||mode!=='ed')&&idle>3&&S.t>14){const r=S.run.find(r=>!r.quiet&&!r.wing&&r.q>=0&&r.q<.3&&S.mill[r.to]&&r.at>=0);if(r){hand={t:0,r,x:()=>where(r)[0],y:()=>where(r)[1]-blobR(r)*G.rs};return}}
 if(!B.seen.swap&&S.burst>=2&&N>0&&idle>4&&G.P.length){const i=S.mill.findIndex(m=>m&&!m.fix);if(i>=0)hand={t:0,x:()=>G.P[i].x,y:()=>G.P[i].y-30*G.s}}};
const extras=dt=>{const E=S.E;if(S.over||E.end)return;
 if(!BIRD&&(mode!=='ed'||N>0)&&(birdIn-=dt)<0){birdIn=20+Math.random()*10;if(S.mill.some(Boolean))sendBird()}
 /* the strip under the press says what is odd today, then what to try, until there is news */
 if(intro){const tw=k=>TWIST.find(q=>q[0]===k)?.[1],l=[E.tw&&E.tw!=='race'&&tw(E.tw)||KIND[E.kinds[0]].say];if(E.race)l.push(tw('race'));const n=intro-1;if(S.t>.4&&(!n||strip.t>5)){if(n<l.length)line(l[n]);else if(E.dare&&!S.cols.length)line('☆ '+DARE[E.dare[0]](E.dare[1])+'.');intro=n>=l.length?0:n+2}}};
/* ---------- the loop */
let raf=0,last=0,on=false,frozen=false,bad=0;
const tick=dt=>{nowT+=dt;if(down===null&&hand&&idle===0)hand=null;if(!view&&!frozen){const n=END?0:speed;let u=dt*n;const u0=u;while(u>0){const d=Math.min(u,1/60);step(S,d);u-=d}
  if(!S.over&&!S.E.end&&!S.E.free&&!S.quiet&&S.t>26&&mode==='ed'&&N>0)whisper();events();if(S.E.end&&!S.over&&!S.run.length&&!END)whisper();teach(dt);extras(u0);if(S.over&&!END&&S.over>3.4&&!view)front()}
 draw(view||frozen?0:dt);if(END)drawEnd(view?0:dt);if(dirty&&(dirty+=dt)>4)save()};
const frame=now=>{if(!on)return;raf=requestAnimationFrame(frame);const ms=now-last;last=now;if(ms>34&&ms<200){if(++bad>90&&!slow){slow=1;size()}}else if(bad>0)bad-=.5;tick(clamp(ms/1000,0,.05))};
const pause=()=>{save();if(on&&!view&&!END)frozen=true;on=false;cancelAnimationFrame(raf);TO.forEach(clearTimeout);TO=[];down=null;AC?.suspend().catch(()=>{})};
const resume=()=>{if(on)return;on=true;last=performance.now();if(AC&&!B.mute)AC.resume().catch(()=>{});raf=requestAnimationFrame(frame)};
const vis=()=>document.hidden?pause():resume();document.addEventListener('visibilitychange',vis);window.addEventListener('pagehide',save);window.addEventListener('resize',size);
const told=()=>mode==='ed'?`Paper ${N+1} of 32, ${S?S.cols.length:0} of 3 stories on the front page, ${S?S.mill.filter(Boolean).length:0} machines, ${LIDS.filter(k=>B.won[k]).length} of 12 things in town`:mode==='cell'?`Cellar ${N+1}, ${LIDS.filter(k=>B.won[k]).length} of 12 things in town`:'The free mill';
size();if(!unpack(B.cur)){if(B.fin)start('cell',B.cell,null);else start('ed',Math.min(B.ed,EDS.length-1),B.keep)}
else if(S.E.end&&!B.fin)S.told=S.mill.filter(m=>m&&m.off).length,S.sw=S.told<S.mill.filter(Boolean).length;
else if(S.E.end&&B.seen.end){if(!parked('cell'))start('cell',B.cell,null)}
for(const k of LIDS)if(!B.won[k]&&LAND[k][2]())B.won[k]=1;
$('hud').style.display='flex';setMute(B.mute);speed=2;setFast();size();resume();if(S.E.end&&B.fin&&!END){ending();END.t=7}


/* own.js */
// Somebody Told Somebody: what the feed needs to know (see shared/page.js).
let kept=null,wait=0,turn=0,plan=0;
/* papers that look good while they are dug: one season after another */
const PAPERS=[4,16,9,14,7,27,10];
/* how often round is best with the mill as it is, and how many people hear of it then */
const best=()=>{let b=0,l=0;for(let L=0;L<=(S.E.loop?4:0);L++){let q=0;for(const k of S.E.kinds)q+=trace(S,L,k);q/=S.E.kinds.length;if(q>b*1.05){b=q;l=L}if(b>=S.T*1.3)break}return[b,l]};
const choice=i=>{let c=null,b=-1;for(const id of offers(S,i)){if(MACH[id].hold)continue;S.mill[i]={id,k:S.k,p:0};const q=best()[0]*(S.mill.some((m,j)=>m&&j!==i&&m.id===id)?.8:1);S.mill[i]=null;if(q>b){b=q;c=id}}return c||offers(S,i)[0]};
/* the switch, and wings for a tale that the next machine would burst */
const mind=quiet=>{const l=loopOf(S.E);for(const r of S.run){if(r.quiet||r.q<0)continue;const m=S.mill[r.to],d=m&&MACH[m.id];
 if(l&&r.to===l[1]&&r.q>.35&&S.sw!==(r.loops<plan&&r.t<S.T*2)){if(quiet)S.sw=!S.sw;else flip();return}
 if(d&&!r.wing&&!r.hush&&!m.soot&&r.q>.1&&r.at>=0&&(r.u[m.k]||0)<d.u+(m.p||0)&&(!d.ok||d.ok(r,S,m))&&r.h+d.h>r.lim){if(quiet)wing(S,r);else act2({t:'gossip',r});return}}};
const empty=()=>S.open.map((o,i)=>o&&!S.mill[i]?i:-1).filter(i=>i>=0);
/* a new paper, with the mill already turning and a story about to be printed */
const dig=()=>{const n=PAPERS[turn++%PAPERS.length];B.ed=n;B.done={};for(let i=0;i<n+9&&i<31;i++)B.done[i]=1;start('ed',n,null);BAN=null;intro=0;S.quiet=true;
 for(let i=0;i<2;i++)S.open[S.open.indexOf(false)]=true;
 for(let t=0;t<2400;t++){const e=empty();if(e.length>1){put(S,e[0],choice(e[0]));plan=best()[1]}mind(true);step(S,1/60);S.ev.length=0;if(S.cols.length||t>600&&S.run.some(r=>r.to>=S.mill.length-1&&r.t>=S.T))break}
 wait=.9;birdIn=5};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps, and sideways on one switch: a flick anywhere changes games at any moment
 rest:()=>view?48:0,
 tell:told,
 // a drawn hand puts the machines in, the switch is worked for each tale, birds are caught, and then comes the next paper
 show:{
  start(){kept={B,S,mode,N,END,intro};END=null;B={...structuredClone(B),done:{},dare:{1:1,2:1,4:1,5:1,8:1},who:{},did:{},keep:null,cur:null,park:{},fin:0,cell:0,seen:{put:1,sw:1,swap:1,wing:1},mk:{},won:{},first:{},top:{},kin:{},signs:[],birds:0,flew:0,old:-1};
   for(const k of ['mill','wheel','loon','fount'])if(LAND[k])B.won[k]=1;IDS.forEach((id,i)=>B.mk[id]=[0,4,12][i%3]);dig()},
  step(){frozen=false;if(view)shut();if(!S||S.over>3){dig();return}if(S.over)return;wait-=.05;mind();
   if(BIRD&&BIRD.t>1.2&&BIRD.x>W*.3&&BIRD.x<W*.7)act2({t:'bird'});
   if(wait>0)return;
   if(choose>=0){const id=choice(choose),q=cards().list.find(c=>c.id===id);if(!hand&&q){idle=.1;hand={t:0,x:()=>q.x+q.w/2,y:()=>q.y+q.h*.45};wait=.85;return}act2({t:'card',id});choose=-1;hand=null;plan=best()[1];wait=1.6;return}
   const i=empty()[0];if(i===undefined)return;if(!hand){idle=.1;hand={t:0,x:()=>G.P[i].x,y:()=>G.P[i].y-G.rh*.38};wait=.85;return}hand=null;tapPlace(i);wait=.5},
  // the real mill, just as it was. Somebody new has the first paper in front of them, with nothing in it yet
  end(){TO.forEach(clearTimeout);TO=[];view=null;$('over').classList.remove('on');down=null;frozen=false;idle=0;({B,S,mode,N,END}=kept);after();intro=kept.intro;kept=null}
 }
});

})();