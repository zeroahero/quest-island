/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access, seeded chance, fixed steps of 1/60 s. Only + - * / and floor, so every machine gets the same result from the same presses.
   x runs along the street, y is height above the ground. A press is [who, what, value]: 'v' (walk, -10 to 10), 'hold' (0 or 1), 'to' (throw to friend number), 'seat' (be that friend from now on, -1 for whoever has the umbrella). */
const DT=1/60,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sgn=v=>v<0?-1:1,abs=v=>v<0?-v:v;
const rnd=S=>{S.r=(S.r+0x6D2B79F5)|0;let t=Math.imul(S.r^S.r>>>15,1|S.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},between=(S,a,b)=>a+rnd(S)*(b-a),pick=(S,a)=>a[Math.floor(rnd(S)*a.length)];

/* ---- the nine friends. h: height, w: half width, sp: walking speed, m: weight, at: the street they join on */
const FR={
 bo:{n:'Bo',h:56,w:11,sp:84,m:2,at:0,hab:'Stops for every dog. Every single one.',use:'A patted dog brings the umbrella back when it gets away.'},
 tilda:{n:'Tilda',h:61,w:10,sp:98,m:2,at:0,hab:'Walks ahead. Waiting is for other people.',use:'With her in charge, everybody walks faster.'},
 otto:{n:'Otto',h:80,w:10,sp:84,m:2,at:0,hab:'So tall that the rain reaches anybody short beside him.',use:'Covers the most ground, and no goose can reach.'},
 plum:{n:'Plum',h:45,w:13,sp:80,m:2,at:0,hab:'Asks strangers in. There is always room, says Plum.',use:'Strangers pay double when Plum did the asking.'},
 ned:{n:'Ned',h:59,w:10,sp:86,m:2,at:0,hab:'Would rather not be touched, thank you.',use:'Holding it himself, he lets you squeeze for longer.'},
 pim:{n:'Pim',h:34,w:9,sp:82,m:1,at:4,hab:'Weighs about as much as a sandwich. Wind takes Pim first.',use:'Hardly takes any room, and catches from far away.'},
 juno:{n:'Juno',h:47,w:10,sp:90,m:2,at:8,hab:'Jumps into every puddle, with both feet.',use:'A puddle Juno has jumped in is empty. No bus can use it.'},
 ada:{n:'Ada',h:54,w:10,sp:86,m:2,at:12,hab:'Leaps into the nearest arms at a loud noise.',use:'Hears trouble early, so you get more warning.'},
 walt:{n:'Walt',h:55,w:16,sp:76,m:4,at:16,hab:'Takes the room of two.',use:'Keeps splashes off whoever is behind him. Nothing pulls him over.'}
},FID=Object.keys(FR);
/* ---- the eight umbrellas. r: reach, sp: how fast it flies, tough: stays the right way out in wind */
const UM={
 plain:{n:'The red one',r:44,sp:1,cost:0,at:0,say:'Found on a bench. Nobody has asked for it back.'},
 frill:{n:'The frilly one',r:39,sp:1.75,cost:60,at:2,say:'Small, and flies like a dart.'},
 golf:{n:'The enormous one',r:58,sp:.72,cost:120,at:5,say:'Room for nearly all. Slow in the air, and wind loves it.',weak:1},
 dome:{n:'The see-through one',r:41,sp:.95,cost:140,at:7,say:'Comes down to the shoulders. Splashes stay outside.',dome:1},
 bent:{n:'The bent one',r:47,sp:1,cost:90,at:9,say:'One side drips. Geese think it is beneath them.',bent:1},
 paper:{n:'The paper one',r:60,sp:1.3,cost:160,at:12,say:'Wide and light. Gets smaller as it gets wetter.',paper:1},
 back:{n:'The homesick one',r:46,sp:1.25,cost:180,at:15,say:'Flies back to whoever threw it, after a while.',back:1},
 iron:{n:'Grandfather’s',r:48,sp:.85,cost:220,at:18,say:'Made of something serious. No wind, no goose. Heavy.',tough:1,iron:1}
},UID=Object.keys(UM);

/* ---- six parts of town, twenty-four streets. q: what waits there, in order. rain: how fast somebody outside gets wet. sl: slant */
const PART=[{id:'doors',n:'Old Doors',sub:'Only drizzle. They said so on the radio.'},{id:'high',n:'The High Street',sub:'Buses, strangers and a goose.'},{id:'steps',n:'Weathercock Steps',sub:'Windy, and then up.'},{id:'market',n:'The Market',sub:'Awnings, and a wedding with no roof.'},{id:'tram',n:'Tram Road',sub:'Hail. A bell. More hail.'},{id:'low',n:'Low Water',sub:'This used to be a street.'}];
const STREET=[
 {p:0,n:'The Bench to the Baker',L:1500,rain:.05,q:'but but warm but dog but',d:'dry3'},
 {p:0,n:'Gutter Row',L:1950,rain:.052,q:'but pipe but dog pipe but warm pipe',d:'dog'},
 {p:0,n:'Two Dogs Lane',L:2100,rain:.056,q:'dog but pipe str but dog pipe but',d:'dogs'},
 {p:0,n:'Long Gutter',L:2250,rain:.06,q:'pipe but pipe str dog awn pipe but pipe',d:'dry4'},
 {p:1,n:'Stop for Number Nine',L:2250,rain:.056,q:'pud but bus str but dog pud bus but',d:'nosplash'},
 {p:1,n:'Goose Green',L:2350,rain:.06,q:'but goose bus warm str goose but dog',d:'nogoose'},
 {p:1,n:'Shop Street',L:2500,rain:.064,q:'bus awn str goose bus pipe but awn bus',d:'str2'},
 {p:1,n:'The Number Nine Again',L:2600,rain:.066,q:'bus dog goose bus but str bus warm goose bus',d:'dry4'},
 {p:2,n:'Hat Corner',L:2350,rain:.06,sl:1,q:'but gust but pud gust warm str gust',d:'noflip'},
 {p:2,n:'Eighty Steps',L:2500,rain:.064,sl:1,q:'up gust but dog down pipe gust up but down',d:'dry4'},
 {p:2,n:'The Weathercock',L:2650,rain:.067,sl:2,q:'gust up gust goose down pud bus gust awn str',d:'few'},
 {p:2,n:'Down the Back Steps',L:2750,rain:.07,sl:2,q:'up dog pipe gust gust down goose warm gust pud bus',d:'noflip'},
 {p:3,n:'Cheese Side',L:2550,rain:.068,q:'awn but pipe awn str goose awn warm but',d:'but'},
 {p:3,n:'Here Come the Two of Them',L:2700,rain:.06,q:'awn but wed pipe awn dog pipe bus but',d:'wed'},
 {p:3,n:'Fish Side',L:2800,rain:.072,q:'goose awn goose pipe str gust awn pud bus goose',d:'nogoose'},
 {p:3,n:'The Other Wedding',L:2900,rain:.062,q:'dog awn bus wed gust awn goose pipe but warm',d:'wed'},
 {p:4,n:'The Bell',L:2950,rain:.072,q:'but hail dog tram bus str hail but',d:'tram'},
 {p:4,n:'Hailstone Hill',L:2900,rain:.074,q:'hail up warm hail gust down tram hail awn',d:'few'},
 {p:4,n:'Change Here',L:3100,rain:.077,q:'bus tram goose hail str gust awn tram hail pipe',d:'tram'},
 {p:4,n:'The Last Tram',L:3200,rain:.072,sl:1,q:'goose hail bus gust warm wed hail tram pipe goose',d:'dry4'},
 {p:5,n:'Where the Road Was',L:2800,rain:.07,q:'pud but dog flood but pipe warm',d:'afloat'},
 {p:5,n:'Under Five Bridges',L:3200,rain:.068,q:'bus gust flood awn goose pipe but',d:'noducks'},
 {p:5,n:'Almost',L:3350,rain:.082,sl:1,q:'goose hail dog bus flood warm gust str pipe',d:'dry4'},
 {p:5,n:'Home',L:3700,rain:.077,sl:1,q:'dog gust bus goose flood up hail awn down pipe warm bus',d:'dry5'}
];
/* longer than written above, with a little more in the middle, and a little kinder */
STREET.forEach((q,i)=>{q.L=Math.round(q.L*(i<2?1.35:1.62));q.rain*=[.66,.67,.67,.64,.58,.55][q.p];if(i>1){const a=q.q.split(' ');a.splice(Math.floor(a.length/2),0,...[['but','dog'],['pipe','but'],['str','but'],['but','pud']][i%4]);q.q=a.join(' ')}});
const DARE={dry3:'Three still dry at the door',dry4:'Four still dry at the door',dry5:'All of them dry at the door',dog:'Pat the dog',dogs:'Pat both dogs',nosplash:'Nobody splashed by the bus',nogoose:'The goose never gets it',str2:'See the stranger home',noflip:'It never turns inside out',few:'No more than eight throws',but:'Pick up ten buttons',wed:'Get the bride there dry',tram:'All of them on the tram',afloat:'Nobody tips the boat',noducks:'Nobody bumps their head'};
/* ---- what can go wrong, or right. Each is noted in the album the first time */
const MOM={
 goose:['A goose has it','It was very sure of itself.'],gooseflat:['Nothing there','The goose was quick. The umbrella was quicker.'],goosetall:['Out of reach','The goose jumped. Otto did not notice.'],
 flip:['Inside out','For a moment it held a great deal of rain.'],popback:['And back again','One throw and it came right.'],
 float:['Up','Somebody small left the ground.'],poppins:['Up, with umbrella','It was not what anybody meant by taking it.'],
 burst:['Too close','Five people became five separate people.'],foot:['That was a foot','It belonged to somebody.'],
 bus:['Number Nine','It did not stop.'],busall:['All of them','The Number Nine is very thorough.'],busdry:['Not today','It hit the umbrella and nothing else.'],
 dog:['Good dog','It took as long as it took.'],dogfetch:['Very good dog','It brought the umbrella back. A little chewed.'],dogleft:['But the dog','He was pulled away by the sleeve.'],
 pipe:['The gutter','There was more up there than you would think.'],
 str:['Room for one more','There was not.'],strhome:['A stranger no longer','Waved until the corner.'],
 wed:['The whole wedding','They brought a cake.'],wedhome:['Just in time','The bells were dry too.'],wedwet:['For better or wetter','They said yes anyway.'],
 awn:['The awning','It had been saving that up.'],hail:['Hail','Everybody counted theirs.'],
 tramall:['All aboard','Nobody had a ticket.'],trammiss:['One short','They ran the whole way, waving.'],
 drop:['Butterfingers','It was thrown to somebody who was busy.'],gone:['Gone with the wind','It was thrown. The wind had other plans.'],
 pud:['Both feet','Juno says it was an accident.'],arms:['Caught','Ada is heavier than she looks.'],
 boat:['It floats','Nobody had ever asked it to.'],tip:['Not quite a boat','It remembered it was an umbrella.'],bump:['Mind your head','They minded it afterwards.'],
 warm:['Warm door','Smells of rolls. Nobody wanted to leave.'],vote:['Three hands up','The vote was quick.'],alldry:['All five','Nobody said anything, so as not to spoil it.']
},MID=Object.keys(MOM);

/* ---- laying out a street: the same one every time it is played */
const ROOM={but:70,warm:150,dog:130,pipe:150,str:150,awn:240,bus:230,pud:90,goose:240,gust:240,up:230,down:230,wed:190,hail:330,tram:330,flood:980};
function lay(q,L,seed){const R={r:seed|0},T=[],it=q.split(' ');let sum=0;for(const k of it)sum+=ROOM[k];const gap=Math.max(14,(L-470-sum)/it.length);let x=230;
 for(const k of it){x+=gap*between(R,.55,1);const w=ROOM[k],o={k,x:x+w/2,st:0,t:0};
  if(k==='but'){const n=3+Math.floor(rnd(R)*2);for(let i=0;i<n;i++)T.push({k:'but',x:x+i*17,st:0,t:0})}
  else if(k==='up'||k==='down'){T.push({k:'steps',x:x+20,x1:x+190,h:k==='up'?72:-72,st:0,t:0})}
  else if(k==='flood'){o.x=x+30;o.x1=x+w-40;T.push(o);for(let i=0;i<5;i++)T.push({k:i%2?'bridge':'wave',x:o.x+210+i*135,dir:rnd(R)<.5?-1:1,st:0,t:0})}
  else{if(k==='awn')o.w=72;if(k==='pipe'){o.w=9;o.ph=between(R,0,3)}if(k==='str'){o.to=Math.min(L-120,x+620);o.kind=Math.floor(rnd(R)*4)}if(k==='wed')o.to=Math.min(L-150,x+900);if(k==='tram')o.to=Math.min(L-200,x+640);if(k==='dog')o.kind=Math.floor(rnd(R)*3);
   if(k==='bus')T.push({k:'pud',x:o.x,w:56,st:0,t:0,bus:1});if(k==='pud')o.w=40;if(k==='gust')o.dir=-1;T.push(o)}
  x+=w+gap*between(R,0,.45)}
 return T.sort((a,b)=>a.x-b.x)}
/* an unplanned street, for afterwards. n: how bad the storm is, 1 to 5 */
function storm(n,seed){const R={r:seed|0},all=['pipe','bus','goose','gust','awn','dog','str','hail','warm','tram','wed','but','pud'];let q=['but'],L=2300+n*260,up=0;const len=7+n;let last='';for(let i=0;i<len;i++){let k=i===Math.floor(len*.6)&&n>2?'flood':pick(R,all);if(k===last)k='but';if(k==='wed'&&q.includes('wed'))k='bus';q.push(k);last=k}if(q.includes('flood'))L+=800;
 return{p:Math.floor(rnd(R)*6),n:['A Passing Shower','Cats and Dogs','A Proper Storm','The Big One','The One in the Newspaper'][n-1],L,rain:.026+n*.0045,sl:n>3?1:0,q:q.join(' '),d:pick(R,['dry3','dry4','few','noflip','nogoose']),seed,storm:n}}

function ev(S,e,o){S.ev.push(Object.assign({e},o))}
function mom(S,k){if(!S.mom[k]){S.mom[k]=1;ev(S,'mom',{k})}}
/* begin. o: street (one of STREET, or from storm), five (ids), um, seed, seats (one per person: -1 walks whoever has the umbrella, or a friend's number), ease 0 to 1 */
function start(o){const Q=o.street,n=o.five.length,S={r:(o.seed||1)|0,n:0,t:0,Q,L:Q.L,T:lay(Q.q,Q.L,Q.seed||Q.n.length*977+Q.L),um:o.um||'plain',seats:(o.seats||[-1]).slice(),inp:[],rain:Q.rain*(1-.5*(o.ease||0)),sl:Q.sl||0,low:false,sq:0,tired:0,gust:null,hail:null,over:'',endT:0,mom:{},ev:[],safe:o.safe||0,st:{but:0,throws:0,dogs:0,splash:0,goose:0,flip:0,str:0,wed:0,tram:0,tip:0,bump:0,burst:0},dog:null,boat:null,tram:null,ext:[],soggy:0};
 for(let i=0;i<S.seats.length;i++)S.inp.push({v:0,hold:0});
 S.f=o.five.map((id,i)=>{const d=FR[id];return{i,id,x:150+(i-(n-1)/2)*24,y:0,v:0,vy:0,wet:0,soak:0,st:'ok',tm:0,h:d.h,w:d.w,sp:d.sp,m:d.m,c:1,face:1,cool:0,shy:0}});
 const mid=Math.floor(n/2);S.u={st:'held',h:mid,me:mid,x:S.f[mid].x,y:S.f[mid].h+18,inv:0,t:0,cool:0,a:0,from:-1,back:0};S.rv=mid;S.cx=S.f[mid].x;return S}
const gh=(S,x)=>{let y=0;for(const t of S.T)if(t.k==='steps'&&x>t.x)y+=x>=t.x1?t.h:Math.floor((x-t.x)/(t.x1-t.x)*9)/9*t.h;return y};
const holder=S=>S.u.st==='held'?S.f[S.u.h]:null,reach=S=>{const u=UM[S.um];return u.paper?lerp(60,34,clamp(S.soggy,0,1)):u.r};
/* who person p is just now */
const mine=(S,p)=>{const s=S.seats[p];if(s>=0)return s;return S.seats.indexOf(S.u.me)>=0?S.rv:S.u.me};
const owner=(S,i)=>{for(let p=0;p<S.seats.length;p++)if(mine(S,p)===i)return p;return-1};
/* how well p is covered: 0 not at all, 1 wholly */
function cover(S,p){if(p.st==='tram'||p.st==='in')return 1;if(S.roof&&abs(p.x-S.roof.x)<S.roof.w&&p.y<30)return 1;for(const t of S.T)if(t.k==='awn'&&t.st<3&&abs(p.x-t.x)<t.w)return 1;const h=holder(S);if(!h||h.y>24)return 0;if(p.y>20&&p!==h)return 0;
 const tall=h.h>70,r=reach(S)+(tall?9:0),d=abs(p.x-h.x+S.sl*3)-(p.id==='pim'?4:0);let c=clamp((r+7-d)/14,0,1);if(S.u.inv)c*=.2;if(tall&&!S.low&&h.h-p.h>20&&p!==h)c*=.55;if(UM[S.um].bent&&p.x<h.x-26&&!S.low)c*=.6;return c}
function damp(S,p,a){if(S.safe>0||p.st==='tram'||p.st==='in')return;const b=p.wet;p.wet=clamp(p.wet+a,0,1);if(p.wet>=1&&!p.soak){p.soak=1;ev(S,'soak',{i:p.i==null?-1:p.i,x:p.x})}else if(b<.4&&p.wet>=.4||b<.72&&p.wet>=.72)ev(S,'wetter',{i:p.i==null?-1:p.i,x:p.x})}
/* water from the side, or a lot at once. Gives back how many got it */
function splash(S,x,r,a){let n=0;const w=S.f.find(p=>p.id==='walt'),shut=S.low||UM[S.um].dome;for(const p of S.f.concat(S.ext)){if(p.gone||abs(p.x-x)>r||p.y>34||p.st==='tram'||p.st==='in')continue;if(shut&&p.c>.45&&!S.u.inv&&S.u.st==='held'){p.saved=.5;continue}if(w&&p!==w&&abs(w.x-p.x)<34&&abs(w.x-x)<=abs(p.x-x)+8){p.saved=.5;continue}damp(S,p,a*(p.id==='walt'?.75:1));p.shock=.8;n++}return n}
const busy=p=>p.st!=='ok';
function noise(S,x){const a=S.f.find(p=>p.id==='ada');if(!a||a.st!=='ok'||S.u.h===a.i&&S.u.st==='held')return;let b=null;for(const p of S.f)if(p!==a&&p.st==='ok'&&abs(p.x-a.x)<60&&(!b||abs(p.x-a.x)<abs(b.x-a.x)))b=p;if(b){a.st='arms';a.tm=1.3;a.on=b.i;b.slow=1.3;mom(S,'arms');ev(S,'arms',{x:b.x})}}
const warn=S=>S.f.some(p=>p.id==='ada')?1.45:1;

function toss(S,to,by){const u=S.u,p=S.f[to];if(!p||u.st!=='held'||u.h===to||u.cool>0||p.st==='tram'||p.st==='in')return false;const h=S.f[u.h];if(S.seats.indexOf(to)>=0&&S.seats.indexOf(u.h)<0)S.rv=u.h;u.st='fly';u.from=u.h;u.t=0;u.x0=h.x;u.y0=h.h+18+h.y;u.to=to;u.len=(.3+abs(p.x-h.x)/430)/UM[S.um].sp;u.me=to;u.dir=sgn(p.x-h.x);u.wind=S.gust&&S.gust.on?1:0;u.cool=.2;if(u.inv){u.inv=0;mom(S,'popback');ev(S,'popback',{x:h.x,y:h.h})}u.back=UM[S.um].back&&!by?3.2:0;S.st.throws+=by?0:1;S.low=false;ev(S,'throw',{from:h.i,to});return true}
function drop(S,x,y){const u=S.u;u.st='ground';u.x=x;u.y=y||0;u.t=0;u.inv=0}
function grab(S,p){const u=S.u;u.st='held';u.h=p.i;u.me=p.i;u.t=0;u.cool=Math.max(u.cool,.1);ev(S,'catch',{i:p.i,x:p.x})}

/* one step. presses: what each person did since the last one */
function step(S,presses){S.n++;S.t+=DT;const u=S.u;if(S.safe>0)S.safe-=DT;
 if(presses)for(const[p,k,v]of presses){if(k==='seat'&&!S.inp[p]){S.seats[p]=v;S.inp[p]={v:0,hold:0}}const I=S.inp[p];if(!I)continue;if(k==='seat'){S.seats[p]=v;I.v=I.hold=0}else if(k==='v')I.v=clamp(Math.round(v),-10,10);else if(k==='hold')I.hold=v?1:0;else if(k==='to'&&!S.over){if(S.boat)bail(S,v|0);else{const me=mine(S,p);if(u.st==='held'&&(u.h===me||v===me))toss(S,v|0)}}}
 if(S.over){S.endT+=DT;after(S);return}
 if(u.cool>0)u.cool-=DT;if(S.boat){sail(S);return}
 const h=holder(S);
 /* holding everybody close */
 {const p=h?owner(S,h.i):-1,want=h&&p>=0&&S.inp[p].hold&&S.tired<=0&&h.st==='ok'&&h.y<8;if(want&&!S.low)ev(S,'huddle',{x:h.x});S.low=!!want;
  if(S.low){const ned=S.f.some(q=>q.id==='ned');S.sq+=DT/3.3*(abs(h.v)>14?1.35:.75)*(h.id==='ned'?.65:ned?1.15:1);if(S.sq>=1)pop(S,h)}else S.sq=Math.max(0,S.sq-DT/2.6);if(S.tired>0)S.tired-=DT}
 if(UM[S.um].paper&&h)S.soggy=clamp(S.soggy+DT/70,0,1);
 walkAll(S);/* the water is behind them now */if(S.wall)for(const p of S.f)if(p.x<S.wall){p.x=S.wall;p.v=Math.max(0,p.v)}
 fly(S);
 things(S);if(S.wall&&S.u.st==='ground'&&S.u.x<S.wall+8)S.u.x=S.wall+8;
 /* wet or drying */
 for(const p of S.f.concat(S.ext)){if(p.gone)continue;p.c=cover(S,p);if(p.saved>0)p.saved-=DT;if(p.shock>0)p.shock-=DT;const out=1-p.c;if(out>.08)damp(S,p,S.rain*out*DT*(S.hail&&S.hail.on?1.15:1));else if(!p.soak)p.wet=Math.max(0,p.wet-DT*.017)}
 S.cx=u.st==='held'?S.f[u.h].x:u.st==='fly'?u.x:S.f[mine(S,0)].x;
 let n=0;for(const p of S.f)n+=p.soak;if(n>S.f.length/2){S.over='vote';mom(S,'vote');ev(S,'over',{won:0});return}
 const me=h||S.f[mine(S,0)];if(me.x>=S.L-16&&u.st==='held'){S.over='home';S.dry=S.f.filter(p=>!p.soak).length;if(S.dry===S.f.length)mom(S,'alldry');ev(S,'over',{won:1})}}
function pop(S,h){S.low=false;S.sq=.55;S.tired=1;S.st.burst++;const l=S.f.filter(p=>p!==h&&p.st==='ok'&&abs(p.x-h.x)<50);for(const p of l){p.v=sgn(p.x-h.x||1)*(150+20*(p.i%3));p.vy=90;p.y=1}if(l.length){const q=l[Math.floor(rnd(S)*l.length)];q.st='foot';q.tm=1.5;mom(S,'foot')}mom(S,'burst');ev(S,'burst',{x:h.x})}

/* where everybody wants to be: a row with the umbrella in the middle */
function walkAll(S){const u=S.u,h=holder(S),T=u.st==='fly'?S.f[u.to]:h,ax=T?T.x:u.x,gap=S.low?-7.5:2.5,all=S.f.concat(S.ext.filter(p=>!p.gone)),row=all.filter(p=>p!==T&&p.st==='ok').sort((a,b)=>a.x-b.x||(a.i||0)-(b.i||0)),ned=row.findIndex(p=>p.id==='ned'),til=row.findIndex(p=>p.id==='tilda');
 if(ned>=0&&row.length>2){const q=row.splice(ned,1)[0];if(q.x<ax)row.unshift(q);else row.push(q)}{const k=row.findIndex(p=>p.id==='tilda');if(k>=0)row.push(row.splice(k,1)[0])}
 const left=Math.floor(row.length/2)+(row.length%2&&T&&T.v>0?1:0),W=T?T.w:0;let x=ax-W;const tg=new Map();
 for(let i=left-1;i>=0;i--){const p=row[i],sh=p.id==='ned'?(S.low?6:17):0;const pw=p.gst?p.w*.55:p.w;x-=gap+pw+sh;tg.set(p,x);x-=pw}x=ax+W;
 for(let i=left;i<row.length;i++){const p=row[i],sh=p.id==='ned'?(S.low?6:17):p.id==='tilda'&&!S.low?30:0;const pw=p.gst?p.w*.55:p.w;x+=gap+pw+sh;tg.set(p,x);x+=pw}
 const slow=(S.low?.62:1)*(UM[S.um].iron?.9:1),lead=h&&h.id==='tilda'?1.1:1,wind=S.gust&&S.gust.on?S.gust.dir*(S.low?6:26):0;
 for(const p of all){p.px=p.x;const own=p.i==null?-1:owner(S,p.i),I=own>=0?S.inp[own]:null,wetk=p.soak?.74:1,st=onSteps(S,p.x)?.74:1;let want=0,acc=560;if(p.slow>0)p.slow-=DT;if(p.cool>0)p.cool-=DT;
  if(p.st==='ok'){const sp=p.sp*wetk*st*lead*(p.slow>0?.45:1);
   if(p===h||I&&I.v){want=I?I.v/10*sp*(p===h?slow:1.1):h===p?sp*.7:0}
   else if(tg.has(p)&&!(S.hold1&&p.i===S.hold1)){const d=tg.get(p)-p.x,bv=T?T.v:0;want=clamp(d*6+bv,-sp*1.35-20,sp*1.35+20);if(abs(d)<1.5)want=bv}
   else if(u.st==='fly'&&p.i===u.to)want=I?I.v/10*sp:0;
   want+=p===h?wind*.9:wind*.3;if(p.y>4)acc=90}
  else acc=p.st==='float'?60:700;
  if(p.st==='float'){p.tm-=DT;want=p.fx;if(p.tm<=0&&p.y<=0){p.st='ok'}}
  else if(p.st==='dog'){p.tm-=DT;want=0;const d=p.dog;if(S.low){p.st='ok';p.cool=3;d.st=2;mom(S,'dogleft');ev(S,'dogleft',{x:p.x})}else if(p.tm<=0){p.st='ok';patted(S,d)}}
  else if(p.st==='arms'){p.tm-=DT;const q=S.f[p.on];p.x=q.x+6;p.y=q.h*.55;p.v=0;if(p.tm<=0||q.st!=='ok'){p.st='ok';p.y=0;p.x+=12}continue}
  else if(p.st==='foot'||p.st==='bonk'){p.tm-=DT;want=0;if(p.tm<=0)p.st='ok'}
  else if(p.st==='tram'||p.st==='in')continue;
  const a=acc*DT;p.v+=clamp(want-p.v,-a,a);p.x=clamp(p.x+p.v*DT,20,S.L+(p===h?0:60));if(abs(p.v)>6)p.face=sgn(p.v);
  if(p.y>0||p.vy>0){p.vy-=(p.st==='float'?(p.tm>0?(p.y>62?60:-70):150):420)*DT;if(p.st==='float')p.vy=clamp(p.vy,-70,70);p.y+=p.vy*DT;if(p.y<=0){p.y=0;p.vy=0;if(p.pj)juno(S,p)}}}
}
const onSteps=(S,x)=>S.T.some(t=>t.k==='steps'&&x>t.x-6&&x<t.x1+6);
function patted(S,d){d.st=3;S.st.dogs++;S.st.but+=3;S.dog={x:d.x,kind:d.kind,v:0,t:0};mom(S,'dog');ev(S,'dog',{x:d.x,n:3})}
function juno(S,p){const t=p.pj;p.pj=null;if(t.st<2){t.st=2;let n=0;for(const q of S.f.concat(S.ext))if(q!==p&&!q.gone&&abs(q.x-p.x)<34&&!(S.low&&q.c>.5)){damp(S,q,.07);q.shock=.5;n++}mom(S,'pud');ev(S,'pud',{x:p.x})}}

/* the umbrella, wherever it is */
function fly(S){const u=S.u;u.t+=DT;
 if(u.st==='held'){const h=S.f[u.h];u.x=h.x;u.y=h.h+18+h.y-(S.low?9:0);if(u.back>0){u.back-=DT;if(u.back<=0&&S.f[u.from]&&u.from!==u.h&&S.f[u.from].st==='ok')toss(S,u.from,1)}
  if(u.inv>0){u.inv-=DT*(abs(h.v)<10?1:.25);if(u.inv<=0){u.inv=0;ev(S,'popback',{x:h.x,y:h.h})}}}
 else if(u.st==='fly'){const p=S.f[u.to],q=clamp(u.t/u.len,0,1),y1=p.h+18+p.y;u.x=lerp(u.x0,p.x,q)+(u.wind?-S0(q)*40:0);u.y=lerp(u.y0,y1,q)+S0(q)*(34+abs(p.x-u.x0)*.18);if(q>=1){if(u.wind&&!UM[S.um].tough&&p.id!=='pim'){mom(S,'gone');drop(S,clamp(p.x-66,40,S.L-20),20);ev(S,'drop',{x:u.x})}else if(p.st==='ok'||p.st==='dog'||p.st==='float')grab(S,p);else if(p.st==='tram'||p.st==='in')drop(S,p.x,20);else{mom(S,'drop');drop(S,p.x+12,30);ev(S,'drop',{x:p.x})}}}
 else if(u.st==='ground'){u.y=Math.max(0,u.y-DT*60);if(u.t>.35)for(const p of S.f)if(p.st==='ok'&&abs(p.x-u.x)<(p.id==='pim'?26:13)&&p.y<10){grab(S,p);break}
  const d=S.dog;if(u.st==='ground'&&d&&u.t>.3&&!d.has&&abs(d.x-u.x)<14)d.has=1}
 if(S.dog){const d=S.dog,w=u.st==='ground'&&!d.has?u.x:d.has?S.f[mine(S,0)].x:S.cx-64,v=clamp((w-d.x)*4,-150,150);d.v=v;d.x+=v*DT;if(d.has){if(u.st!=='ground')d.has=0;else{u.x=d.x;u.y=12;const p=S.f[mine(S,0)];if(abs(p.x-d.x)<16&&p.st==='ok'){d.has=0;grab(S,p);mom(S,'dogfetch')}}}}}
const S0=q=>4*q*(1-q);

function things(S){const u=S.u,h=holder(S),cx=S.cx,all=S.f.concat(S.ext);S.roof=null;
 if(S.gust)gust(S);if(S.hail)hail(S);
 for(const t of S.T){const d=t.x-cx;if(d>420)break;if(d<-700)continue;
  switch(t.k){
  case'but':if(!t.st)for(const p of S.f)if(abs(p.x-t.x)<9&&p.y<20){t.st=1;S.st.but++;ev(S,'but',{x:t.x,n:1});break}break;
  case'pud':if(t.st<2)for(const p of S.f)if(p.id==='juno'&&p.st==='ok'&&p.y<=0&&t.x-p.x<26&&t.x-p.x>-10&&!p.pj&&!S.low){p.pj=t;p.vy=150;p.y=1;p.v=Math.max(p.v,50);ev(S,'hop',{x:p.x})}break;
  case'warm':{t.t=Math.max(0,t.t);let n=0;if(t.st<2)for(const p of all)if(!p.gone&&abs(p.x-t.x)<46&&p.y<30){n++;if(p.soak){p.wet-=DT*.2;if(p.wet<.62){p.soak=0;ev(S,'dried',{x:p.x})}}else p.wet=Math.max(0,p.wet-DT*.16)}if(n){t.t+=DT;if(t.t>1)mom(S,'warm');if(!t.st&&abs(t.x-cx)<46){t.st=1;ev(S,'warm',{x:t.x})}}if(t.t>5.5)t.st=2;break}
  case'dog':if(t.st<2){const b=S.f.find(p=>p.id==='bo');if(t.st===0&&b&&b.st==='ok'&&b.cool<=0&&!S.low&&abs(b.x-t.x)<24&&b.y<5&&owner(S,b.i)<0){b.st='dog';b.tm=2.6;b.dog=t;t.st=1;ev(S,'pat',{x:t.x})}
    if(t.st===0){if(h&&abs(h.x-t.x)<30&&abs(h.v)<12){t.t+=DT;if(t.t>.9)patted(S,t)}else t.t=Math.max(0,t.t-DT)}}break;
  case'pipe':{const q=(S.t+t.ph)%4.6;const was=t.on;t.on=q>1.9;t.wn=q>1&&q<=1.9;if(t.on&&!was&&abs(d)<220)ev(S,'gush',{x:t.x});t.hit=0;if(t.on){if(h&&!u.inv&&h.y<24&&abs(h.x-t.x)<reach(S)){t.hit=1;if(!S.low)for(const p of all)if(!p.gone&&p!==h){const e=abs(p.x-h.x)-reach(S);if(abs(e)<11){damp(S,p,DT*.34);p.shock=.2;mom(S,'pipe')}}}else for(const p of all)if(!p.gone&&abs(p.x-t.x)<13&&p.y<60){damp(S,p,DT*.62);p.shock=.3;mom(S,'pipe')}}break}
  case'bus':if(!t.st&&d<150){const pud=S.T.find(q=>q.bus&&q.x===t.x);if(pud&&pud.st===2){t.st=9;ev(S,'busdry',{x:t.x});break}t.st=1;t.t=0;ev(S,'horn',{x:t.x});noise(S,t.x)}else if(t.st===1){t.t+=DT;t.q=t.t/(1.55*warn(S));if(t.q>=1){t.st=2;t.t=0;const near=S.f.filter(p=>abs(p.x-t.x)<64).length,n=splash(S,t.x,64,.33);S.st.splash+=n;ev(S,'splash',{x:t.x,n});if(n)mom(S,'bus');if(n>=S.f.length)mom(S,'busall');if(!n&&near>1)mom(S,'busdry')}}else if(t.st===2)t.t+=DT;break;
  case'awn':{if(t.st>=3){t.t+=DT;break}let n=0;for(const p of S.f)if(abs(p.x-t.x)<t.w){n++;if(!p.soak)p.wet=Math.max(0,p.wet-DT*.035)}if(n||t.t>0)t.t+=DT*(n?1:.4);if(n&&!t.st){t.st=1;ev(S,'roof',{x:t.x})}if(t.t>4.2&&t.st<2){t.st=2;ev(S,'creak',{x:t.x})}if(t.t>5.8){t.st=3;t.t=0;const k=splash(S,t.x,t.w-8,.4);ev(S,'dump',{x:t.x,n:k});if(k)mom(S,'awn');noise(S,t.x)}break}
  case'gust':if(!t.st&&d<90&&!S.gust&&!S.hail){t.st=1;S.gust={t:0,on:0,dir:t.dir,wn:1.35*warn(S)};ev(S,'wind',{x:cx})}break;
  case'hail':if(!t.st&&d<130&&!S.gust){t.st=1;S.hail={t:0,on:0,x:t.x+10,wn:1.6*warn(S),nx:0};ev(S,'cloud',{x:t.x});}break;
  case'goose':goose(S,t,d);break;
  case'str':case'wed':guest(S,t);break;
  case'tram':tram(S,t,d);break;
  case'flood':if(!t.st&&h&&h.x>t.x-6&&h.y<=0){t.st=1;for(const q of S.inp)q.v=0;S.boat={x:t.x+34,v:0,a:0,av:0,w:0,t:0,in:1,x1:t.x1,T:t,lean:0,rest:S.f.map(()=>0),push:0};S.low=false;u.st='boat';u.inv=0;S.gust=S.hail=null;for(const p of S.ext)if(!p.gone)p.gone=1;if(S.dog)S.dog.x=-999;S.dog=null;mom(S,'boat');ev(S,'boat',{x:t.x});return}break}}
 for(const p of S.ext)if(!p.gone&&p.x<cx-330)p.gone=1}

function gust(S){const g=S.gust,u=S.u,h=holder(S);g.t+=DT;if(!g.on){if(g.t>g.wn){g.on=1;g.t=0;ev(S,'blow',{})}return}
 if(g.t>.35&&!g.did){g.did=1;if(h&&!S.low&&!UM[S.um].tough&&h.m<4&&h.id!=='pim'){u.inv=UM[S.um].weak?4:2.9;S.st.flip++;mom(S,'flip');ev(S,'flip',{x:h.x,y:h.h+18})}
  let s=null;for(const p of S.f)if(p.st==='ok'&&(!s||p.m<s.m||p.m===s.m&&p.h<s.h))s=p;const big=s&&s.m>1&&S.Q.p<2;if(s&&!big&&!S.low){s.st='float';s.tm=1.15;s.vy=40;s.y=1;s.fx=g.dir*(s.m<2?48:26);if(s===h){u.inv=0;mom(S,'poppins')}else mom(S,'float');ev(S,'float',{x:s.x,i:s.i})}}
 if(g.t>1.9)S.gust=null}
function hail(S){const g=S.hail;g.t+=DT;if(!g.on){if(g.t>g.wn){g.on=1;g.t=0;ev(S,'hail',{x:g.x});noise(S,g.x)}return}
 g.nx-=DT;if(g.nx<=0){g.nx=.2;const l=S.f.filter(p=>p.st==='ok'&&abs(p.x-g.x)<165&&p.c<.5);if(l.length){const p=l[Math.floor(rnd(S)*l.length)];p.st='bonk';p.tm=.5;damp(S,p,.055);p.shock=.5;mom(S,'hail');ev(S,'bonk',{x:p.x,y:p.h})}}
 if(g.t>3)S.hail=null}

function goose(S,t,d){const u=S.u,h=holder(S);if(t.gx==null)t.gx=t.x;t.t+=DT;
 if(t.st===0){if(d<135&&h){t.st=1;t.t=0;ev(S,'honk',{x:t.gx});noise(S,t.gx)}}
 else if(t.st===1){/* looks at the handle and comes nearer */if(h){const w=h.x+52*sgn(t.gx-h.x||1);t.gx+=clamp(w-t.gx,-72*DT,72*DT);t.to=u.h;if(t.t>1.25*warn(S)&&abs(t.gx-h.x)<62){t.st=2;t.t=0;t.from=t.gx;t.aim=h.x+10*sgn(t.gx-h.x||1);t.to=u.h;ev(S,'lunge',{x:t.gx})}}if(t.t>7)t.st=5}
 else if(t.st===2){/* .5 s in the air: whoever it was after had better not have it any more */const q=t.t/.52;t.gx=lerp(t.from,t.aim,Math.min(1,q));if(q>=1){if(u.st==='held'&&u.h===t.to&&!UM[S.um].iron&&!UM[S.um].bent&&abs(h.x-t.gx)<34&&h.h<=70&&h.m<4){u.st='goose';u.t=0;t.st=3;t.t=0;t.dir=S.L-t.gx<300?-1:1;S.st.goose++;mom(S,'goose');ev(S,'gotit',{x:t.gx})}else{const tall=u.st==='held'&&u.h===t.to;t.st=4;t.t=0;if(tall&&h&&h.h>70)mom(S,'goosetall');else if(!tall)mom(S,'gooseflat');if(!tall)S.st.but+=2;ev(S,'flat',{x:t.gx,n:tall?0:2})}}}
 else if(t.st===3){/* runs off with it, then stops to look pleased */const run=t.t<1.1;if(run)t.gx+=t.dir*118*DT;u.x=t.gx+8*t.dir;u.y=30;const fetch=S.dog&&abs(S.dog.x-t.gx)<20;if(S.dog)S.dog.x+=clamp(t.gx-S.dog.x,-170*DT,170*DT);for(const p of S.f)if(p.st==='ok'&&abs(p.x-t.gx)<17&&t.t>.4||p.i===0&&fetch){t.st=5;t.t=0;if(fetch){mom(S,'dogfetch');grab(S,S.f[mine(S,0)])}else grab(S,p);ev(S,'giveback',{x:t.gx});break}if(t.t>5&&t.st===3){t.st=5;drop(S,t.gx,10)}}
 else if(t.st===4){if(t.t>1.6){t.st=5;t.t=0}}
 else if(t.st===5){t.gx+=40*DT*(t.t<1?0:1)*-1}}

/* strangers, and weddings */
function guest(S,t){const h=holder(S);if(t.st===0){if(!t.g)t.g=(t.k==='wed'?[['bride',48,10],['groom',56,10],['cake',44,12]]:[['s'+t.kind,[50,62,42,57][t.kind],[12,10,10,13][t.kind]]]).map((a,i)=>({id:a[0],x:t.x+i*22,y:0,v:0,vy:0,wet:0,soak:0,st:'ok',tm:0,h:a[1],w:a[2],sp:92,m:2,c:1,face:-1,gst:1,T:t}));
  const plum=S.f.find(p=>p.id==='plum'&&p.st==='ok'&&abs(p.x-t.x)<74);if(h&&(plum||abs(h.x-t.x)<34)){t.t+=DT;if(t.t>(plum?.25:.7)){t.st=1;t.by=plum?1:0;t.t=0;for(const g of t.g)S.ext.push(g);mom(S,t.k==='wed'?'wed':'str');ev(S,'join',{x:t.x,k:t.k,by:t.by})}}else t.t=0}
 else if(t.st===1){const l=t.g.filter(g=>!g.gone);if(!l.length){t.st=3;return}if(S.cx>t.to-20){t.st=2;let dry=0;for(const g of l){if(!g.soak)dry++;g.gone=1;g.left=1}const b=t.g[0],ok=t.k==='wed'?!b.soak:dry>0,n=t.k==='wed'?(ok?12:4):(ok?4:1)*(t.by?2:1);S.st.but+=n;if(t.k==='wed'){if(ok)S.st.wed++;mom(S,ok?'wedhome':'wedwet')}else{S.st.str++;mom(S,'strhome')}t.wetb=b.soak;ev(S,'thanks',{x:t.to,n,k:t.k,ok})}}}

/* the tram: stand by its door when it shuts and you ride */
function tram(S,t,d){const u=S.u;if(t.st===0){if(d<170){t.st=1;t.t=0;ev(S,'bell',{x:t.x});noise(S,t.x)}}
 else if(t.st===1){t.t+=DT;t.tx=t.x+420*(1-Math.min(1,t.t/2))*(1-Math.min(1,t.t/2));if(t.t>2){t.st=2;t.t=0;ev(S,'doors',{x:t.x})}}
 else if(t.st===2){t.t+=DT;t.tx=t.x;if(t.t>3.4){const on=S.f.filter(p=>abs(p.x-t.x)<54&&p.y<12&&(p.st==='ok'||p.st==='foot'||p.st==='bonk')),h=holder(S);if(h&&on.includes(h)){t.st=3;t.t=0;t.on=on.map(p=>p.i);for(const p of on){p.st='tram';p.v=0}for(const g of S.ext)if(!g.gone&&abs(g.x-t.x)<60){g.st='tram'}S.gust=S.hail=null;if(on.length===S.f.length){S.st.tram++;mom(S,'tramall')}else mom(S,'trammiss');ev(S,'ride',{x:t.x,n:on.length})}else{t.st=5;t.t=0;ev(S,'ride',{x:t.x,n:0})}}}
 else if(t.st===3){t.t+=DT;const v=Math.min(1,t.t*1.2)*230;t.tx=Math.min(t.to,t.tx+v*DT);for(const i of t.on){S.f[i].x=t.tx+(i-2)*15}for(const g of S.ext)if(g.st==='tram')g.x=t.tx-40;for(const q of S.T)if(q!==t&&q.x<t.tx&&q.x>t.x&&!q.st&&(q.k==='bus'||q.k==='goose'||q.k==='gust'||q.k==='hail'||q.k==='tram'))q.st=9;for(const p of S.f)if(p.st==='ok'&&p.x<t.tx-60)p.x+=75*DT;
  if(t.tx>=t.to){t.st=5;t.t=0;for(const i of t.on){S.f[i].st='ok';S.f[i].v=0}for(const g of S.ext)if(g.st==='tram')g.st='ok';ev(S,'doors',{x:t.to})}}
 else if(t.st===5){t.t+=DT;if(t.t>.9)t.tx+=Math.min(260,(t.t-.9)*130)*DT}}

/* the street that is a river: the umbrella upside down, everybody in it. Walk = lean, tap = bail, hold = duck */
function bail(S,i){const b=S.boat;if(!b||b.in||b.rest[i]>0||!S.f[i])return;b.rest[i]=2.6;b.w=Math.max(0,b.w-.17);ev(S,'bail',{i,x:S.f[i].x})}
function sail(S){const b=S.boat,u=S.u;b.t+=DT;const c=b.x;S.roof=null;
 if(b.in){for(const p of S.f){p.st='in';const w=b.x+(p.i-(S.f.length-1)/2)*(70/S.f.length);p.x+=(w-p.x)*Math.min(1,DT*5);p.y=S0(clamp(b.t/1.1,0,1))*30;p.v=0}u.x=lerp(u.x,b.x,DT*6);u.y=lerp(u.y,0,DT*5);S.cx=b.x;if(b.t>1.2)b.in=0;return}
 let I=0,hold=0;for(const q of S.inp){I+=q.v;hold=hold||q.hold}b.lean=lerp(b.lean,clamp(I/10,-1,1),DT*8);S.low=!!hold;b.duck=lerp(b.duck||0,hold?1:0,DT*12);
 let f=0;for(const t of S.T){const d=t.x-b.x;if(d>300)break;if(t.k==='wave'&&!t.st&&d<40){t.st=1;t.t=0;ev(S,'wave',{x:t.x,dir:t.dir})}if(t.k==='wave'&&t.st===1){t.t+=DT;if(t.t<1.5)f+=t.dir*4.4*S0(t.t/1.5);else t.st=2}
  if(t.k==='bridge'){if(abs(d)<46)S.roof={x:t.x,w:46};if(!t.st&&d<12){t.st=1;if(b.duck<.5){S.st.bump++;for(const p of S.f){damp2(S,p,.04);p.shock=.8}b.w+=.08;mom(S,'bump');ev(S,'bump',{x:t.x})}else ev(S,'under',{x:t.x})}}}
 b.av+=(f+b.lean*3.6-b.a*3.2-b.av*1.5)*DT;b.a=clamp(b.a+b.av*DT,-1,1);b.v=lerp(b.v,hold?70:88,DT*1.5);b.x+=b.v*DT;b.w+=(S.roof?0:S.rain*.55)*DT;if(abs(b.a)>.42){b.w+=(abs(b.a)-.42)*1.1*DT;if(!b.sl||S.t-b.sl>.5){b.sl=S.t;ev(S,'slop',{x:b.x+sgn(b.a)*34})}}
 for(let i=0;i<b.rest.length;i++)if(b.rest[i]>0)b.rest[i]-=DT;
 if(b.w>=1){b.w=.35;b.av=0;S.st.tip++;for(const p of S.f){damp2(S,p,.2);p.shock=1}mom(S,'tip');ev(S,'tip',{x:b.x})}
 for(const p of S.f){p.x=b.x+(p.i-(S.f.length-1)/2)*(70/S.f.length);p.y=0;p.c=S.roof?1:.4;if(p.shock>0)p.shock-=DT;damp2(S,p,(b.w*.028+(S.roof?0:S.rain*.09))*DT)}
 u.x=b.x;u.y=0;S.cx=b.x;let n=0;for(const p of S.f)n+=p.soak;if(n>S.f.length/2){S.over='vote';mom(S,'vote');ev(S,'over',{won:0});return}
 if(b.x>b.x1){S.boat=null;S.low=false;S.wall=b.x1+4;for(const q of S.inp)q.v=0;for(const p of S.f){p.st='ok';p.x+=40;p.v=60;p.y=1;p.vy=90}const k=mine(S,0);u.st='held';u.h=k;u.me=k;u.inv=0;u.t=0;ev(S,'ashore',{x:b.x})}}
function damp2(S,p,a){const s=p.st;p.st='ok';damp(S,p,a);p.st=s}
function after(S){/* they go in one by one, or stand there and vote */const u=S.u;if(S.over==='home'){for(const p of S.f){if(p.st==='gone')continue;if(p.st!=='ok'){p.st='ok'}p.y=Math.max(0,p.y-90*DT);const last=p.i===u.h,w=last?S.f.every(q=>q===p||q.st==='gone'||S.endT>3.4):1;if(w){p.v=lerp(p.v,96,DT*6);p.x+=p.v*DT;p.face=1}else p.v=0;if(p.x>S.L+22){p.st='gone';ev(S,'inside',{i:p.i,x:S.L+22,dry:!p.soak})}}if(u.st==='held'){const h=S.f[u.h];u.x=h.x;u.y=h.h+18}}
 else for(const p of S.f){p.v*=.8;p.y=Math.max(0,p.y-120*DT);if(p.st!=='in')p.st='ok'}}

/* the same presses again give the same walk. log: [step, who, what, value] */
function replay(o,log,max){const S=start(o);let i=0;const all=[];while(S.n<max&&!(S.over&&S.endT>1)){const q=[];while(i<log.length&&log[i][0]===S.n){q.push(log[i].slice(1));i++}step(S,q);S.ev.length=0}return S}
const mark=S=>{let h=7;const a=v=>{h=Math.imul(h^Math.floor(v*1e6)|0,16777619)};for(const p of S.f){a(p.x);a(p.wet);a(p.y)}a(S.u.x);a(S.n);a(S.st.but);a(S.r);return h>>>0};

/* ---- the book that is kept */
function blank(){return{v:1,at:0,best:{},but:0,ums:['plain'],um:'plain',five:['bo','tilda','otto','plum','ned'],mom:{},h:{},lost:0,fin:0,walks:0,storm:{},mute:false,met:{}}}
function mend(o){const B=blank();if(!o||typeof o!=='object'||o.v!==1)return B;const num=(k,a,b)=>{if(Number.isFinite(o[k]))B[k]=clamp(Math.floor(o[k]),a,b)};num('at',0,STREET.length);num('but',0,1e6);num('lost',0,9);num('fin',0,2);num('walks',0,1e6);B.mute=!!o.mute;const L=(a,ok)=>Array.isArray(a)?[...new Set(a.filter(x=>ok.includes(x)))]:[];B.ums=[...new Set(['plain',...L(o.ums,UID)])];if(B.ums.includes(o.um))B.um=o.um;const can=FID.filter(f=>FR[f].at<=B.at),fv=L(o.five,can);if(fv.length===5)B.five=fv;
 const D=(k,f)=>{const s=o[k];if(s&&typeof s==='object')for(const q in s)f(q,s[q])};D('best',(k,v)=>{const i=+k;if(STREET[i]&&i<=B.at&&Number.isFinite(v))B.best[i]=clamp(Math.floor(v),0,15)});D('mom',(k,v)=>{if(MOM[k])B.mom[k]=1});D('h',(k,v)=>{if(['slide','tap','hold','wind','boat','stop'].includes(k))B.h[k]=1});D('storm',(k,v)=>{if(+k>=1&&+k<=5&&Number.isFinite(v))B.storm[+k]=clamp(Math.floor(v),0,9)});D('met',(k)=>{if(FR[k])B.met[k]=1});return B}
function dared(S){const k=S.Q.d,s=S.st;switch(k){case'dry3':return S.dry>=3;case'dry4':return S.dry>=4;case'dry5':return S.dry>=S.f.length;case'dog':return s.dogs>=1;case'dogs':return s.dogs>=2;case'nosplash':return!s.splash;case'nogoose':return!s.goose;case'str2':return s.str>=1;case'noflip':return!s.flip;case'few':return s.throws<=8;case'but':return s.but>=10;case'wed':return s.wed>=1;case'tram':return s.tram>=1;case'afloat':return!s.tip;case'noducks':return!s.bump}return false}
/* best: dry friends 0 to 5, plus 8 when the dare was done. i: street number, or -1 */
function settle(B,S,i){const won=S.over==='home',o={won,dry:S.dry||0,dare:won&&dared(S),but:0,mom:[],join:null};for(const k in S.mom)if(!B.mom[k]){B.mom[k]=1;o.mom.push(k)}o.found=S.st.but;B.walks++;if(!won){B.lost=Math.min(B.lost+1,6);o.but=S.st.but;B.but+=o.but;return o}
 o.but=S.st.but+o.dry*3+(o.dare?8:0)+o.mom.length*2;B.but+=o.but;B.lost=0;if(i>=0){const b=B.best[i]||0;B.best[i]=Math.max(b&7,Math.min(5,o.dry))|(b&8)|(o.dare?8:0);if(i===B.at){B.at++;o.first=1;o.join=FID.find(f=>FR[f].at===B.at&&B.at>0)||null}}else if(S.Q.storm)B.storm[S.Q.storm]=Math.max(B.storm[S.Q.storm]||0,o.dry);return o}
/* END SIM */

/* ---------- drawing: everything is turned and painted wood, hung on strings. Units are the rules' units; s is points per unit */
const TAU=6.2832,Q=Math,hash=n=>{const x=Q.sin(n*127.1+11.7)*43758.5453;return x-Q.floor(x)};
const SKY=[/* top, bottom, far, houses, trim, ground, road */
 {a:'#5b7f92',b:'#b9cfc9',far:'#86a5ab',hs:['#d9785a','#e3b04e','#5d8f86','#c9c0a6','#a85c52'],tr:'#f4e7c8',g:'#b98f62',r:'#4c6672'},
 {a:'#4d6b8a',b:'#b3bfca',far:'#7d93a8',hs:['#3f7f9c','#d65f4b','#e8c667','#6a7fa0','#d9d2bd'],tr:'#fbf0d4',g:'#a98c6e',r:'#43566c'},
 {a:'#54698a',b:'#cdbfc4',far:'#8b8fae',hs:['#8d6aa0','#5f86a8','#d98a7d','#e4d3a8','#4f6e86'],tr:'#f7ead2',g:'#a3886f',r:'#474f6b'},
 {a:'#3f6d70',b:'#b8c9a8',far:'#6f9a90',hs:['#4d9277','#e2a13f','#c95a44','#d8cf9f','#2f6a70'],tr:'#fff1d0',g:'#b08a58',r:'#375a5c'},
 {a:'#3a4468',b:'#8f93b4',far:'#5f6790',hs:['#5c5f94','#b65668','#d9a44c','#47709a','#8b7fa8'],tr:'#f6e6c8',g:'#8d7a72',r:'#333b5a'},
 {a:'#2c4a5e',b:'#7fa6ab',far:'#4f7b88',hs:['#3a7488','#c76a4f','#dcb25a','#54809a','#7f6a86'],tr:'#f4e4c2',g:'#87765f',r:'#274354'}];
function shade(c,k){const n=parseInt(c.slice(1),16),f=v=>clamp(Q.round(k<0?v*(1+k):v+(255-v)*k),0,255);return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'}
const path=(g,p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])};
function rr(g,x,y,w,h,r){r=Q.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const oval=(g,x,y,a,b,c,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,TAU);g.fill()};
/* light on something turned on a lathe: left side bright, right side dark */
function turned(g,c,w,wet=0){const q=g.createLinearGradient(-w,0,w,0);q.addColorStop(0,shade(c,-.18-wet*.16));q.addColorStop(.2,shade(c,.12-wet*.2));q.addColorStop(.32,shade(c,.42-wet*.1));q.addColorStop(.42,shade(c,.06-wet*.22));q.addColorStop(.75,shade(c,-.2-wet*.18));q.addColorStop(1,shade(c,-.42-wet*.12));return q}
function ball(g,x,y,r,c,wet=0){const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r*1.05);q.addColorStop(0,shade(c,.6-wet*.1));q.addColorStop(.25,shade(c,.16-wet*.15));q.addColorStop(.7,shade(c,-.08-wet*.18));q.addColorStop(1,shade(c,-.36-wet*.15));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function lathe(g,pts,c,wet=0){/* pts: [half width, height] from the bottom up; the same on both sides */let w=0;g.beginPath();g.moveTo(-pts[0][0],-pts[0][1]);for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[x,y]=pts[i];g.quadraticCurveTo(-a,-(b+y)/2,-(a+x)/2,-(b+y)/2);if(i===pts.length-1)g.lineTo(-x,-y)}for(let i=pts.length-1;i>=0;i--){const[x,y]=pts[i];w=Q.max(w,x);if(i===pts.length-1)g.lineTo(x,-y);else{const[a,b]=pts[i+1];g.quadraticCurveTo(a,-(b+y)/2,(a+x)/2,-(b+y)/2);if(i===0)g.lineTo(x,-y)}}g.closePath();g.fillStyle=turned(g,c,w,wet);g.fill()}
const ring=(g,w,y,c,h=1.2)=>{g.strokeStyle=c;g.lineWidth=h;g.beginPath();g.ellipse(0,-y,w,w*.16,0,0,Q.PI);g.stroke()};
function grain(g,x,y,w,h,n,c){g.strokeStyle=c;g.lineWidth=.7;for(let i=0;i<n;i++){const yy=y+h*(i+.5)/n;g.beginPath();g.moveTo(x,yy);for(let k=1;k<=6;k++)g.lineTo(x+w*k/6,yy+Q.sin(k*1.7+i*2.3+w)*1.5);g.stroke()}}

/* ---- the friends. b: the body from the ground up, c: paint, r: head, sk: face, hd: middle of the head */
const SKIN=['#f0c79c','#d79a68','#a86c45','#f3d3b3','#8a5638'];
const TOY={
 bo:{c:'#dba33a',b:[[9,5],[12,10],[12,22],[9,32],[5,36]],r:9.5,hd:43,sk:1,band:['#8a5a2c',14]},
 tilda:{c:'#d6503f',b:[[11,5],[11,8],[7,24],[5,38],[4,42]],r:8.5,hd:49,sk:0,band:['#f6d7a8',10]},
 otto:{c:'#33558f',b:[[9,5],[9,10],[8.5,34],[8,52],[5,57]],r:9,hd:64,sk:3,band:['#e9dcc0',54]},
 plum:{c:'#874b93',b:[[11,4],[15,10],[14,18],[8,26],[5,28]],r:9.5,hd:34,sk:2,band:['#e9a3b4',9]},
 ned:{c:'#4f8a76',b:[[9,5],[9.5,9],[9.5,34],[8.5,40]],r:9,hd:46,sk:0,band:['#345f52',12]},
 pim:{c:'#f2c832',b:[[7,4],[9.5,8],[8,14],[4,17]],r:8.5,hd:22,sk:4,band:['#d99a1e',7]},
 juno:{c:'#ec7f35',b:[[8,6],[11,11],[9,22],[5,28]],r:9,hd:35,sk:4,band:['#fff0cf',13]},
 ada:{c:'#79b7d3',b:[[12,5],[11,9],[7,20],[7,30],[4,35]],r:9.5,hd:42,sk:3,band:['#ffffff',9]},
 walt:{c:'#b2402f',b:[[13,5],[19,13],[19,24],[13,33],[6,36]],r:10.5,hd:43,sk:1,band:['#f3e6cb',18]},
 s0:{c:'#6d6a74',b:[[9,5],[10,12],[8,30],[5,33]],r:8,hd:40,sk:2,band:['#c9c3b0',10]},s1:{c:'#4c7d4a',b:[[8,5],[8,30],[7,44],[4,47]],r:8,hd:53,sk:3,band:['#e6d48f',12]},
 s2:{c:'#c98aa6',b:[[9,4],[10,10],[6,22],[4,25]],r:8.5,hd:31,sk:0,band:['#fff',8]},s3:{c:'#8d6b46',b:[[11,5],[13,12],[12,28],[6,35]],r:9,hd:42,sk:4,band:['#e2c08b',16]},
 bride:{c:'#fbf6ea',b:[[14,4],[13,8],[6,24],[5,30],[4,33]],r:8.5,hd:39,sk:1,band:['#e9dcc0',8]},groom:{c:'#2e3440',b:[[8,5],[9,10],[8.5,34],[5,39]],r:8.5,hd:45,sk:2,band:['#f2f2ee',34]},cake:{c:'#5b7fae',b:[[9,4],[10,10],[9,20],[5,24]],r:8,hd:30,sk:3,band:['#fff',12]}};
/* what is on a head. d: how far it droops, 0 dry to 1 soaked */
const HAT={
 bo(g,d,r){g.save();g.rotate(d*.22);g.translate(0,d*3);oval(g,0,-6,r+2.5,6.5-d*1.5,'#6b4a2e');oval(g,-2,-8,r-2,3,'#8f6a45');oval(g,8,-4+d*3,7,2.2,'#523622',.15+d*.5);g.restore()},
 tilda(g,d,r){g.fillStyle='#3b2420';g.beginPath();g.arc(0,-1,r+1,Q.PI*.98,TAU*1.01);g.quadraticCurveTo(4,-5,-r,-1);g.fill();ball(g,-4+d*-4,-r-3+d*9,5.5-d,'#4a2d27');if(d>.5)for(const x of[-9,-7,8])strand(g,x,-2,12*d,'#3b2420')},
 otto(g,d,r){g.save();g.rotate(-d*.3);g.translate(0,d*2);oval(g,0,-6,r+5,2.4+d,'#1f2836');g.fillStyle=turned(g,'#2b3648',8);rr(g,-7,-18+d*6,14,12-d*6,5);g.fill();g.fillStyle='#d6503f';g.fillRect(-7,-9,14,2.4);g.restore()},
 plum(g,d,r){g.fillStyle='#ef9fb2';g.beginPath();g.moveTo(-r-1,5);g.quadraticCurveTo(-r-4,-r-4,0,-r-3+d*2);g.quadraticCurveTo(r+4,-r-4,r+1,5);g.quadraticCurveTo(r-1,-5,0,-5);g.quadraticCurveTo(-r+1,-5,-r-1,5);g.fill();for(const[x,y]of[[-6,-7],[0,-9],[6,-7]])dot(g,x,y,1.3,'#fff4e0');if(d>.5){strand(g,-r,4,9*d,'#ef9fb2',3);strand(g,r,4,9*d,'#ef9fb2',3)}},
 ned(g,d,r){g.fillStyle='#b98b4a';g.beginPath();g.moveTo(-r-.5,0);g.quadraticCurveTo(-r-1,-r-3,0,-r-2);g.quadraticCurveTo(r+1,-r-3,r+.5,-1);g.quadraticCurveTo(2,-7,-r-.5,0);g.fill();if(d<.6)for(const x of[-3,1,5]){g.strokeStyle='#b98b4a';g.lineWidth=2;g.beginPath();g.moveTo(x,-r);g.lineTo(x+2,-r-5+d*6);g.stroke()}else for(const x of[-7,-3,1,5])strand(g,x,-5,8*d,'#9a7038')},
 pim(g,d,r){g.fillStyle=turned(g,'#f6d64a',r+3);g.beginPath();g.arc(0,-1,r+1.2,Q.PI,TAU);g.fill();oval(g,0,-1+d,r+5,2.4+d*2,'#e0a924');ball(g,0,-r-2,2.2,'#d6503f')},
 juno(g,d,r){g.fillStyle='#1f1a1c';g.beginPath();g.arc(0,-1,r+.8,Q.PI,TAU);g.quadraticCurveTo(0,-7,-r,-1);g.fill();for(const q of[-1,1]){const a=q*(1.1-d*1.5);g.save();g.translate(q*r,-4);g.rotate(a*.6+(d>.4?q*.5*d:0));oval(g,q*5,-2+d*8,4,6.5,'#1f1a1c',q*.6);dot(g,q*1.5,0,2,'#79d0c0');g.restore()}},
 ada(g,d,r){g.fillStyle='#e7d2a0';g.beginPath();g.moveTo(-r-2,8+d*5);g.quadraticCurveTo(-r-4,-r-3,0,-r-1.5);g.quadraticCurveTo(r+4,-r-3,r+2,8+d*5);g.quadraticCurveTo(r,-4,0,-5);g.quadraticCurveTo(-r,-4,-r-2,8+d*5);g.fill();g.save();g.translate(2,-r-2);g.rotate(d*.7);for(const q of[-1,1]){g.fillStyle='#3a6fb0';g.beginPath();g.moveTo(0,0);g.lineTo(q*8,-5+d*7);g.lineTo(q*7,3+d*6);g.fill()}dot(g,0,0,2,'#2a548a');g.restore()},
 walt(g,d,r){g.fillStyle='#e9e2d2';g.beginPath();g.moveTo(-r,1);g.quadraticCurveTo(-r-2,14+d*6,0,16+d*7);g.quadraticCurveTo(r+2,14+d*6,r,1);g.quadraticCurveTo(r-3,6,0,5.5);g.quadraticCurveTo(-r+3,6,-r,1);g.fill();g.fillStyle=turned(g,'#2f5f77',r+1);g.beginPath();g.arc(0,-2,r+1,Q.PI,TAU);g.fill();g.fillStyle='#e9e2d2';rr(g,-r-1.5,-5,2*r+3,4,2);g.fill();ball(g,d*-6,-r-3.5+d*3,3,'#d6503f')},
 s0(g,d,r){oval(g,0,-5,r+4,2,'#3b3942');g.fillStyle='#4b4955';rr(g,-6,-14+d*3,12,9-d*3,3);g.fill()},s1(g,d,r){g.fillStyle='#2b1d16';g.beginPath();g.arc(0,-1,r+.6,Q.PI,TAU);g.fill()},s2(g,d,r){oval(g,0,-5,r+6,2.6+d,'#f3e2b0');ball(g,0,-7,5,'#f3e2b0');dot(g,5,-6,2.2,'#d6503f')},s3(g,d,r){g.fillStyle='#9a9388';g.beginPath();g.arc(0,-1,r+.6,Q.PI,TAU);g.quadraticCurveTo(3,-6,-r,-1);g.fill()},
 bride(g,d,r){g.globalAlpha*=.85;g.fillStyle='#fff';g.beginPath();g.moveTo(-3,-r-2);g.quadraticCurveTo(-r-8,-4,-r-6,22+d*4);g.lineTo(-r+4,20);g.quadraticCurveTo(-r,-2,3,-r+1);g.fill();g.globalAlpha/=.85;for(const x of[-5,-1,3])dot(g,x,-r-.5,2.2,x===-1?'#f6b9c2':'#fff6e0')},groom(g,d,r){oval(g,0,-6,r+3.5,2,'#20242d');g.fillStyle='#20242d';g.fillRect(-6,-18+d*7,12,12-d*7)},cake(g,d,r){g.fillStyle='#6a3d23';g.beginPath();g.arc(0,-1,r+.6,Q.PI,TAU);g.fill();g.fillStyle='#fff';rr(g,-7,-15,14,8,2);g.fill();g.fillStyle='#f6b9c2';rr(g,-5,-21+d*4,10,7-d*4,2);g.fill();dot(g,0,-22+d*4,1.8,'#d6503f')}};
function strand(g,x,y,l,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+1.5,y+l*.5,x-.5,y+l);g.stroke()}
/* mood: 0 calm, 1 glad, 2 shocked, 3 cross, 4 soaked, 5 squinting. look: -1 to 1 */
function face(g,id,r,mood,look,blink){const lx=look*r*.28,e=r*.36,y=-r*.06,big=id==='ada'?1.35:1;const ink='#2a1a16';
 for(const q of[-1,1])oval(g,lx+q*r*.56,r*.34,r*.2,r*.13,'rgba(214,80,63,.5)');
 if(blink||mood===5||mood===4&&q0(id)){g.strokeStyle=ink;g.lineWidth=1.5;g.lineCap='round';for(const q of[-1,1]){g.beginPath();if(mood===5){g.moveTo(lx+q*(e+2),y-2);g.lineTo(lx+q*(e-1.6),y);g.lineTo(lx+q*(e+2),y+2)}else{g.moveTo(lx+q*e-2,y);g.lineTo(lx+q*e+2,y+.6)}g.stroke()}}
 else for(const q of[-1,1]){const w=(mood===2?2.5:1.75)*big;if(mood===2)dot(g,lx+q*e,y,w+.9,'#fff');oval(g,lx+q*e,y,mood===2?1.3:w*.85,mood===2?1.3:w,ink);if(mood!==2)dot(g,lx+q*e-.5,y-.7,.55,'#fff')}
 g.strokeStyle=ink;g.lineWidth=1.3;g.lineCap='round';if(mood===3||mood===4)for(const q of[-1,1]){const k=mood===3?1:-1;g.beginPath();g.moveTo(lx+q*(e+2.2),y-4-k*.9);g.lineTo(lx+q*(e-1.6),y-4+k*.9);g.stroke()}
 if(id==='ned'){g.lineWidth=1;for(const q of[-1,1]){g.beginPath();g.arc(lx+q*e,y,3.4,0,TAU);g.stroke()}g.beginPath();g.moveTo(lx-1,y);g.lineTo(lx+1,y);g.stroke();return}
 const ns=id==='otto'||id==='tilda'?1.6:1;oval(g,lx+look*1.5+.3,r*.2,1.3*ns,1.2,'rgba(150,62,40,.75)');
 if(id==='bo'){g.fillStyle='#5a3a22';g.beginPath();g.ellipse(lx-2.4,r*.44,3,1.5,-.25,0,TAU);g.ellipse(lx+2.4,r*.44,3,1.5,.25,0,TAU);g.fill();if(mood!==2)return}
 g.beginPath();const my=r*.52;if(mood===1){g.arc(lx,my-1.6,2.8,.15,Q.PI-.15);g.stroke()}else if(mood===2){oval(g,lx,my+.6,1.5,2.1,'#6b2a22')}else if(mood===3||mood===4){g.arc(lx,my+2.2,2.5,Q.PI+.3,TAU-.3);g.stroke()}else{g.moveTo(lx-1.8,my);g.lineTo(lx+1.8,my);g.stroke()}}
const q0=id=>false;

/* baked once for each size and each of four stages of wet */
let BK=new Map();const bake=(key,w,h,ox,oy,z,f)=>{let b=BK.get(key);if(b)return b;const c=document.createElement('canvas');c.width=Q.max(1,Q.ceil(w*z));c.height=Q.max(1,Q.ceil(h*z));const g=c.getContext('2d');g.scale(z,z);g.translate(ox,oy);f(g);b={c,w,h,ox,oy};BK.set(key,b);return b};
const lay1=(g,b)=>g.drawImage(b.c,-b.ox,-b.oy,b.w,b.h);
const wetOf=w=>w<.38?0:w<.72?1:w<1?2:3;
const bodyOf=(id,w,z)=>bake('b'+id+w+z,52,76,26,72,z,g=>{const t=TOY[id],k=w/3;lathe(g,t.b,t.c,k*.7);const top=t.b[t.b.length-1];g.save();g.globalCompositeOperation='source-atop';const[c,y]=t.band;g.fillStyle=c;g.globalAlpha=.9;if(id==='walt')for(const yy of[10,18,26]){g.fillRect(-20,-yy-4,40,4)}else if(id==='groom'){path(g,[-4,-39,4,-39,0,-24]);g.fill();dot(g,0,-37,1.8,'#d6503f')}else{g.fillRect(-20,-y-3,40,3)}if(id==='otto'){for(const yy of[20,29,38,47])dot(g,2,-yy,1.3,'#f0c56a')}if(id==='ada'||id==='tilda')for(let i=-2;i<3;i++)dot(g,i*5,-14-(i&1)*4,1.3,'rgba(255,255,255,.75)');g.globalAlpha=.13;grain(g,-20,-top[1],40,top[1]-4,7,'#3a1c0c');g.globalAlpha=.42-k*.1;g.fillStyle=turned(g,'#8a6a50',20);g.globalCompositeOperation='source-atop';g.globalAlpha=.1+k*.16;g.fillStyle='#16324a';g.fillRect(-26,-72,52,76);if(w>1){g.globalAlpha=.5;g.strokeStyle='#fff';g.lineWidth=.9;for(let i=0;i<w*3;i++){const x=(hash(i+id.length)-.5)*18,y=-8-hash(i*3)*top[1]*.8;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+4);g.stroke()}}g.restore();ring(g,t.b[1][0]*.94,t.b[1][1]-1,'rgba(40,20,10,.35)')});
const headOf=(id,w,z)=>bake('h'+id+w+z,52,66,26,32,z,g=>{const t=TOY[id],k=w/3;if(id==='bride'||id==='ada')HAT[id](g,k,t.r);ball(g,0,0,t.r,SKIN[t.sk],k*.4);if(id==='ned'){g.fillStyle=turned(g,t.c,10,k*.6);rr(g,-9.6,3.5,19.2,11,3);g.fill();g.strokeStyle='rgba(20,50,40,.35)';g.lineWidth=1;g.beginPath();g.moveTo(-9,8);g.lineTo(9,8);g.stroke()}if(id!=='bride')HAT[id](g,k,t.r);else HAT.bride(g,k,t.r);if(id==='ada'){g.save();g.beginPath();g.arc(0,1.5,t.r-1.5,0,TAU);g.clip();ball(g,0,0,t.r,SKIN[t.sk],k*.4);g.restore()}});

/* one toy, standing at 0,0. o: wet, mood, look, blink, walk (phase), go (0 to 1), arms: 'hold' | 'head' | 'up' | 'hug' | '', hy: height of the hand, t */
function toy(g,id,o,z){const t=TOY[id],w=wetOf(o.wet),ph=o.walk||0,go=o.go||0,ro=Q.sin(ph)*.1*go+(o.lean||0),hop=Q.abs(Q.cos(ph))*2.6*go,fw=t.b[0][0]*.55,skin=SKIN[t.sk];
 if(!o.float)for(const q of[-1,1]){const l=Q.max(0,Q.sin(ph+(q>0?Q.PI:0)))*4*go;ball(g,q*fw+Q.cos(ph+(q>0?Q.PI:0))*3.4*go*(o.face||1),-3.2-l,3.7,id==='juno'||id==='pim'?'#d6503f':'#3a2a26',w/5)}else for(const q of[-1,1])ball(g,q*fw+Q.sin(o.t*9+q)*2,-1+Q.cos(o.t*9+q)*2,3.7,'#3a2a26');
 g.save();g.translate(0,-hop);g.rotate(ro);const sq=o.sq||0;g.scale(1+sq*.14,1-sq*.12);
 const sh=t.b[t.b.length-2],sy=-sh[1]+3,sx=sh[0]*.8,arm=(q,hx,hy)=>{const c=w>1?shade(t.c,-.3):shade(t.c,-.12);g.strokeStyle=c;g.lineWidth=4.6;g.lineCap='round';g.beginPath();g.moveTo(q*sx,sy);g.quadraticCurveTo(q*(sx+6),(sy+hy)/2+4,hx,hy);g.stroke();ball(g,hx,hy,2.9,skin)};
 const back=o.face<0?1:-1;if(o.arms==='head')arm(back,back*4,-t.hd-t.r-1);else if(o.arms==='up')arm(back,back*(sx+10),-t.hd-6+Q.sin(o.t*13)*3);else if(o.arms!=='hold')arm(back,back*(sx+4),sy+12+Q.sin(ph)*3*go);
 lay1(g,bodyOf(id,w,z));
 if(w===3){/* something has moved into the pocket */g.save();g.translate(3,-t.b[2][1]*.62);g.rotate(Q.sin(o.t*9)*.22);g.fillStyle='#f08a3c';g.beginPath();g.ellipse(0,-5,2.6,5,0,0,TAU);g.fill();path(g,[0,-8,-4,-14,4,-14]);g.fill();g.restore();g.fillStyle=shade(t.c,-.42);rr(g,-1.5,-t.b[2][1]*.62-2,9,6,1.5);g.fill()}
 g.save();g.translate((o.look||0)*1.2,-t.hd+(o.nod||0));g.rotate((o.tilt||0)-ro*.6);lay1(g,headOf(id,w,z));face(g,id,t.r,o.mood||0,o.look||0,o.blink);g.restore();
 if(o.arms==='hold')arm(-back,o.hx||0,-(o.hy||t.hd)+hop);else if(o.arms==='head')arm(-back,-back*5,-t.hd-t.r);else if(o.arms==='up')arm(-back,-back*(sx+10),-t.hd-8+Q.cos(o.t*13)*3);else if(o.arms==='point')arm(-back,-back*(sx+13),sy+2);else arm(-back,-back*(sx+3),sy+12-Q.sin(ph)*3*go);
 g.restore()}

/* ---- the umbrella. open at 0,0 = top of the stick; the hand is hl below */
const UC={plain:['#d8402f','#f4e4c4'],frill:['#f0a6b8','#fff6ea'],golf:['#2f7f8a','#f1b43c'],dome:['#bfe3ea','#5aa0b4'],bent:['#3e4250','#7a8092'],paper:['#f0dfae','#c9654a'],back:['#5a4aa0','#f0c23e'],iron:['#2c2c34','#a98a4a']};
function canopy(g,um,r,o={}){const[a,b]=UC[um],h=r*(o.low?.5:.62)*(um==='dome'?1.5:1),n=6;
 if(o.inv){g.save();g.scale(1,-1);g.translate(0,-h*.1)}
 g.save();if(um==='dome')g.globalAlpha*=.62;
 const edge=i=>-r+2*r*i/n,Y=h;g.beginPath();g.moveTo(-r,Y*.55);g.bezierCurveTo(-r*.98,-Y*.18,-r*.45,-Y*.5,0,-Y*.5);g.bezierCurveTo(r*.45,-Y*.5,r*.98,-Y*.18,r,Y*.55);for(let i=n;i>0;i--)g.quadraticCurveTo((edge(i)+edge(i-1))/2,Y*.34-(um==='frill'?3:0),edge(i-1),Y*.55);g.closePath();const q=g.createLinearGradient(-r,-Y*.5,r*.8,Y*.6);q.addColorStop(0,shade(a,.22));q.addColorStop(.35,shade(a,.05));q.addColorStop(1,shade(a,-.34));g.fillStyle=q;g.fill();g.clip();
 g.fillStyle=b;g.globalAlpha*=um==='dome'?.5:um==='iron'||um==='bent'?.3:.95;for(let i=1;i<n;i+=2){const x0=edge(i),x1=edge(i+1);g.beginPath();g.moveTo(0,-Y*.5);g.quadraticCurveTo(x0*.95,-Y*.3,x0,Y*.6);g.lineTo(x1,Y*.6);g.quadraticCurveTo(x1*.95,-Y*.3,0,-Y*.5);g.fill()}
 g.globalAlpha=.3;g.strokeStyle='#1c1210';g.lineWidth=.8;for(let i=1;i<n;i++){g.beginPath();g.moveTo(0,-Y*.5);g.quadraticCurveTo(edge(i)*.95,-Y*.3,edge(i),Y*.6);g.stroke()}
 g.globalAlpha=.5;g.strokeStyle='#fff';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(-r*.72,-Y*.02);g.quadraticCurveTo(-r*.5,-Y*.33,-r*.2,-Y*.41);g.stroke();g.restore();
 if(um==='frill'){for(let i=0;i<=12;i++)dot(g,-r+r*i/6,Y*(i%2?.47:.53),2.6,'#fff6ea')}if(um==='bent'){g.strokeStyle='#9aa0b0';g.lineWidth=1.4;path(g,[-r,Y*.5,-r-7,Y*.95]);g.stroke()}if(um==='golf'||um==='iron')ball(g,0,-Y*.5-2,2.6,b);else{g.fillStyle='#7b4b2a';g.fillRect(-1.2,-Y*.5-6,2.4,7)}
 if(o.inv)g.restore()}
function stick(g,um,l){g.lineCap='round';g.strokeStyle=um==='iron'?'#55555f':'#8a5a33';g.lineWidth=3;g.beginPath();g.moveTo(0,-4);g.lineTo(0,l);g.stroke();g.strokeStyle='rgba(255,230,190,.5)';g.lineWidth=.9;g.beginPath();g.moveTo(-.8,0);g.lineTo(-.8,l);g.stroke();g.strokeStyle='#4f2f1b';g.lineWidth=3.6;g.beginPath();g.arc(3.4,l,3.4,Q.PI,0,true);g.stroke()}

/* ---- houses, baked. Painted blocks with drilled windows */
const HW=[118,96,138,104,126,88,112,146];
function house(g,v,P,w,e=0){const c=P.hs[v%5],h=[190,236,160,265,205,180,250,175][v]+e*44,rf=P.hs[(v+2)%5];g.save();
 const wall=g.createLinearGradient(0,0,w,0);wall.addColorStop(0,shade(c,.16));wall.addColorStop(.07,shade(c,.03));wall.addColorStop(.9,shade(c,-.1));wall.addColorStop(1,shade(c,-.34));
 g.fillStyle=shade(rf,-.12);if(v%4===0){path(g,[-5,-h+2,w/2,-h-52,w+5,-h+2]);g.fill();g.fillStyle=shade(rf,.22);path(g,[-5,-h+2,w/2,-h-52,w/2+4,-h-47,7,-h+2]);g.fill()}else if(v%4===1){g.beginPath();g.ellipse(w/2,-h+2,w/2+3,40,0,Q.PI,TAU);g.fill();g.strokeStyle=shade(rf,.3);g.lineWidth=3;g.beginPath();g.ellipse(w/2,-h+2,w/2-3,35,0,Q.PI*1.1,Q.PI*1.5);g.stroke()}else if(v%4===2){for(let i=0;i<5;i++){rr(g,i*w/5+1,-h-14-(i%2)*12,w/5-2,34,3);g.fill()}}else{path(g,[0,-h+2,0,-h-34,w*.33,-h+2,w*.33,-h-34,w*.66,-h+2,w*.66,-h-34,w,-h+2]);g.fill()}
 g.fillStyle=wall;rr(g,0,-h,w,h+90,4);g.fill();g.globalAlpha=.16;grain(g,2,-h,w-4,h+80,26,'#2a130a');g.globalAlpha=1;g.fillStyle=shade(P.tr,-.06);rr(g,-3,-h-3,w+6,7,3);g.fill();
 const rows=Q.floor((h-78)/44),cols=w>120?3:2;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const x=w*(k+.5)/cols,y=-h+30+r*44,lit=hash(v*9+r*3+k)>.38,ro=v%3===1;g.fillStyle='rgba(30,14,8,.35)';ro?dot(g,x+1,y+1.5,13,'rgba(30,14,8,.35)'):(rr(g,x-11,y-13,24,30,ro?12:3),g.fill());const wn=g.createLinearGradient(0,y-14,0,y+14);if(lit){wn.addColorStop(0,'#ffe9a8');wn.addColorStop(1,'#f5a845')}else{wn.addColorStop(0,'#2b4152');wn.addColorStop(1,'#58788a')}g.fillStyle=wn;if(ro){g.beginPath();g.arc(x,y,11.5,0,TAU);g.fill()}else{rr(g,x-11,y-14,22,28,v%2?11:2);g.fill()}g.strokeStyle=P.tr;g.lineWidth=2.2;g.stroke();g.lineWidth=1.5;g.beginPath();g.moveTo(x,y-13);g.lineTo(x,y+13);g.moveTo(x-11,y);g.lineTo(x+11,y);g.stroke();if(!ro&&hash(v+r+k*5)>.55){g.fillStyle=shade(rf,-.2);rr(g,x-13,y+14,26,6,2);g.fill();for(let i=-2;i<3;i++)ball(g,x+i*5,y+13,3,i%2?'#d6503f':'#5f9a58')}}
 const dx=w*(v%2?.28:.7);g.fillStyle=P.tr;rr(g,dx-15,-50,30,52,15);g.fill();g.fillStyle=shade(rf,-.15);rr(g,dx-12,-47,24,49,12);g.fill();g.globalAlpha=.25;grain(g,dx-11,-44,22,44,6,'#1a0a04');g.globalAlpha=1;dot(g,dx+7,-22,1.9,'#f4c64f');g.fillStyle='rgba(18,22,40,.16)';g.fillRect(0,-h,w,h+90);g.restore();return h}
function treeToy(g,c){g.fillStyle=turned(g,'#7a5332',4);g.fillRect(-3,-26,6,27);for(let i=0;i<4;i++){const w=22-i*4.6,y=-22-i*17;lathe(g,[[w,-y-2],[w,-y+2],[w*.55,-y+13],[w*.3,-y+20]],c);}ball(g,0,-97,3.6,'#e9c25a')}
function lampToy(g,on){lathe(g,[[6,0],[5,4],[2,8],[2,84],[3,88]],'#3b4450');ball(g,0,-97,9,on?'#ffd774':'#9fb0b4');g.fillStyle='#3b4450';rr(g,-8,-108,16,4,2);g.fill()}
function cloudToy(g,w,c){const q=g.createLinearGradient(0,-w*.3,0,w*.2);q.addColorStop(0,shade(c,.3));q.addColorStop(1,shade(c,-.16));const f=(k,o)=>{g.fillStyle=k;g.beginPath();g.arc(-w*.3+o,o,w*.17,0,TAU);g.arc(-w*.06+o,-w*.1+o,w*.24,0,TAU);g.arc(w*.24+o,-w*.02+o,w*.19,0,TAU);g.rect(-w*.3+o,-w*.02+o,w*.54,w*.19);g.fill()};f(shade(c,-.36),2.4);f(q,0);g.globalAlpha=.16;g.strokeStyle='#2a2030';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-w*.3,w*(-.1+i*.07));g.quadraticCurveTo(0,w*(-.15+i*.07),w*.3,w*(-.08+i*.07));g.stroke()}g.globalAlpha=1}

/* ---- what waits in the street */
const PROP={
 dog(g,k,o){const c=['#c98b4e','#ece3d2','#4a3a36'][k],w=o.wag||0;g.save();g.scale(o.face||1,1);for(const x of[-8,-4,5,9])ball(g,x,-2.6-(o.go?Q.max(0,Q.sin(o.t*16+x))*3:0),2.5,shade(c,-.25));g.fillStyle=turned(g,c,14);g.save();g.translate(0,-10);rr(g,-12,-6,24,12,6);g.fill();g.restore();g.strokeStyle=c;g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(-11,-13);g.quadraticCurveTo(-17,-17,-16+Q.sin(w)*4,-23);g.stroke();ball(g,12,-18,7.2,c);oval(g,7,-16,2.8,6,shade(c,-.4),.3+(o.glad?Q.sin(w)*.2:0));ball(g,19,-16,2.9,shade(c,.2));dot(g,21,-17,1.5,'#231512');dot(g,13.5,-19.5,1.3,'#231512');if(o.glad)oval(g,18,-11.500,1.7,3,'#e06a72');g.fillStyle='#d6503f';g.fillRect(6,-12.5,8,2.4);g.restore()},
 goose(g,o){g.save();g.scale(o.face||1,1);const ph=o.t*12,n=o.neck||0;for(const q of[-1,1]){g.strokeStyle='#e8892e';g.lineWidth=2.4;g.beginPath();g.moveTo(q*3,-9);g.lineTo(q*3+Q.sin(ph+q*1.57)*4*(o.go||0),-1);g.lineTo(q*3+4+Q.sin(ph+q*1.57)*4*(o.go||0),-1);g.stroke()}g.save();g.translate(0,-17);g.rotate(o.flat?0:-.1);g.fillStyle=turned(g,'#f4f0e6',16);g.beginPath();g.moveTo(-18,-5);g.quadraticCurveTo(-6,-13,8,-8);g.quadraticCurveTo(16,-2,8,7);g.quadraticCurveTo(-4,12,-13,4);g.closePath();g.fill();g.fillStyle='#c9cdc8';g.beginPath();g.ellipse(-3,0,9,4.6,-.15+(o.flap?Q.sin(o.t*30)*.7:0),0,TAU);g.fill();g.restore();const hx=12+n*14,hy=-38+n*9+(o.flat?26:0);g.strokeStyle='#f4f0e6';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(7,-20);g.quadraticCurveTo(14-n*6,-28,hx,hy);g.stroke();ball(g,hx+1,hy-1,5,'#f8f5ec');g.fillStyle='#e8892e';path(g,[hx+4,hy-4,hx+14,hy-.5,hx+4,hy+2.500]);g.fill();if(o.flat){g.strokeStyle='#231512';g.lineWidth=1.2;path(g,[hx,hy-3,hx+3,hy]);g.moveTo(hx+3,hy-3);g.lineTo(hx,hy);g.stroke()}else{dot(g,hx+2,hy-2,1.3,'#231512');g.strokeStyle='#231512';g.lineWidth=1.2;path(g,[hx-1,hy-5,hx+4,hy-3.400]);g.stroke()}g.restore()},
 bus(g,t){const w=190,h=92;g.fillStyle='rgba(15,20,35,.3)';g.fillRect(-w/2,-5,w,7);for(const x of[-58,58]){ball(g,x,-9,13,'#2b2b33');ball(g,x,-9,5,'#d8b26a')}g.fillStyle=turned(g,'#d6503f',w/2);rr(g,-w/2,-h-8,w,h-4,10);g.fill();g.globalAlpha=.15;grain(g,-w/2,-h,w,h-16,8,'#2a0a04');g.globalAlpha=1;g.fillStyle='#f4e4c4';g.fillRect(-w/2,-52,w,6);for(const y of[-90,-45])for(let i=0;i<5;i++){g.fillStyle=y<-50?'#ffe6a0':'#ffd980';rr(g,-w/2+12+i*35,y,26,22,4);g.fill();if(hash(i*3+y)>.45)ball(g,-w/2+25+i*35,y+15,7,['#7b6a9a','#c98a5a','#5f8f86'][i%3])}g.fillStyle='#22303e';rr(g,-w/2+6,-66,30,13,3);g.fill();g.fillStyle='#ffe28a';g.font='800 12px Georgia,serif';g.textAlign='center';g.fillText('9',-w/2+21,-55.500);ball(g,-w/2+3,-20,6,'#fff3b0')},
 tram(g,part,open){const w=170,h=84;if(!part){g.strokeStyle='#3a3f4c';g.lineWidth=2;path(g,[0,-h-10,-14,-h-34,10,-h-54]);g.stroke();for(const x of[-52,-30,30,52])ball(g,x,-7,8,'#2b2b33');g.fillStyle='#ffe3a0';rr(g,-w/2+3,-h-6,w-6,h-6,12);g.fill();g.fillStyle='#d9a763';g.fillRect(-w/2+4,-40,w-8,26);return}g.fillStyle=turned(g,'#2f8f7c',w/2);rr(g,-w/2,-h-12,w,16,8);g.fill();for(const[a,b]of[[-w/2,open?-44:-44],[open?44:44,w/2]]){rr(g,a,-42,b-a,32,5);g.fill()}if(!open){rr(g,-44,-42,88,32,0);g.fill();g.fillStyle='rgba(20,60,54,.6)';g.fillRect(-1,-42,2,32)}g.fillStyle='#f4e4c4';g.fillRect(-w/2,-40,w/2-44,5);g.fillRect(44,-40,w/2-44,5);if(!open)g.fillRect(-44,-40,88,5);g.fillStyle='#1f5f54';for(const x of[-w/2,-46,42,w/2-5])g.fillRect(x,-h,5,h-10);if(!open)g.fillRect(-2,-h,4,h-30);ball(g,-w/2+3,-18,5,'#fff3b0');ball(g,w/2-3,-18,5,'#fff3b0')},
 pipe(g,o){g.strokeStyle='#39505c';g.lineWidth=9;g.lineCap='round';g.lineJoin='round';path(g,[-34,-190,-34,-148,-4,-140,0,-128]);g.stroke();g.strokeStyle='#8fb0ba';g.lineWidth=2;path(g,[-36.500,-190,-36.500,-148]);g.stroke();for(const y of[-176,-154]){g.fillStyle='#c69c5a';rr(g,-41,y,14,5,2);g.fill()}const b=o.wn?1+Q.sin(o.t*30)*.14:1;g.save();g.translate(0,-127);g.scale(b,b);g.fillStyle=turned(g,'#c69c5a',10);rr(g,-10,-5,20,10,4);g.fill();g.restore()},
 awn(g,w,c,tr,b){for(const x of[-w+4,w-4]){g.fillStyle=turned(g,'#8a6238',3);g.save();g.translate(x,0);g.fillRect(-3,-96,6,97);g.restore()}const n=10;for(let i=0;i<n;i++){const x0=-w+i*2*w/n,x1=x0+2*w/n,y=x=>{const q=x/w;return-96+b*26*(1-q*q)};g.fillStyle=i%2?tr:c;g.beginPath();g.moveTo(x0*.86,-122);g.lineTo(x1*.86,-122);g.lineTo(x1,y(x1));g.quadraticCurveTo((x0+x1)/2,y((x0+x1)/2)+11,x0,y(x0));g.fill()}g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-w*.86,-122,w*1.72,3);if(b>.15){g.globalAlpha=.75;g.fillStyle='#8cc4da';g.beginPath();g.ellipse(0,-112+b*20,w*.55*Q.min(1,b*1.4),4+b*7,0,0,TAU);g.fill();g.globalAlpha=1}},
 stall(g,v,w){g.fillStyle=turned(g,'#a5713f',w);rr(g,-w+10,-30,2*w-20,31,3);g.fill();g.globalAlpha=.2;grain(g,-w+10,-28,2*w-20,26,4,'#2a130a');g.globalAlpha=1;const c=[['#e9c25a','#f0d98a'],['#d6503f','#5f9a58'],['#9cc3cf','#e6eef0']][v%3];for(let i=0;i<9;i++)for(let k=0;k<2-(i%2);k++)v%3===0?(g.fillStyle=turned(g,c[i%2],9),g.beginPath(),g.ellipse(-w+22+i*(2*w-44)/8,-34-k*7,8,5,0,0,TAU),g.fill()):ball(g,-w+22+i*(2*w-44)/8,-34-k*8,5.500,c[(i+k)%2])},
 warm(g,t,on){g.fillStyle='#8c4a33';rr(g,-34,-104,68,105,4);g.fill();g.globalAlpha=.2;grain(g,-34,-100,68,100,9,'#200');g.globalAlpha=1;g.fillStyle='#f6e6c6';rr(g,-24,-78,48,79,24);g.fill();const q=g.createLinearGradient(0,-76,0,0);q.addColorStop(0,on?'#fff2b8':'#5b4a44');q.addColorStop(1,on?'#ff9d3c':'#3a302e');g.fillStyle=q;rr(g,-20,-74,40,75,20);g.fill();g.save();g.translate(0,-112);g.rotate(Q.sin(t*1.3)*.06);g.strokeStyle='#4a2d1c';g.lineWidth=1.4;path(g,[0,0,0,8]);g.stroke();g.fillStyle='#d99a4a';g.beginPath();g.ellipse(0,15,16,8,0,0,TAU);g.fill();g.strokeStyle='#a5652a';g.lineWidth=2;for(const x of[-7,0,7]){g.beginPath();g.moveTo(x-2,10);g.lineTo(x+2,19);g.stroke()}g.restore()},
 home(g,t,P,open,last){const w=last?190:140;g.fillStyle=turned(g,last?'#c9573f':P.hs[1],w/2);rr(g,-46,-200,w,290,6);g.fill();g.globalAlpha=.15;grain(g,-46,-196,w,190,20,'#200');g.globalAlpha=1;g.fillStyle=shade(P.hs[0],-.15);path(g,[-56,-198,w/2-46,-262,w-36,-198]);g.fill();for(let i=0;i<(last?3:2);i++){g.fillStyle='#ffe39a';g.beginPath();g.arc(-10+i*54,-150,15,0,TAU);g.fill();g.strokeStyle=P.tr;g.lineWidth=3;g.stroke();path(g,[-10+i*54,-165,-10+i*54,-135]);g.stroke()}g.fillStyle=P.tr;rr(g,-8,-106,62,107,31);g.fill();const q=g.createRadialGradient(22,-40,4,22,-45,66);q.addColorStop(0,'#fff6cf');q.addColorStop(1,'#f4a243');g.fillStyle=open?q:shade(P.hs[2],-.2);rr(g,-2,-100,50,101,25);g.fill();if(open){g.fillStyle=shade(P.hs[2],-.15);g.beginPath();g.moveTo(48,-76);g.lineTo(66,-84);g.lineTo(66,6);g.lineTo(48,0);g.fill()}else dot(g,40,-44,2.500,'#f4c64f');g.fillStyle='#d8b26a';rr(g,-12,-2,70,5,2);g.fill()},
 but(g,t,c){g.save();g.scale(Q.cos(t*2.4),1);ball(g,0,0,6.4,c);g.strokeStyle='rgba(60,20,10,.45)';g.lineWidth=1;g.beginPath();g.arc(0,0,4.5,0,TAU);g.stroke();for(const[x,y]of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.500,1.5]])dot(g,x,y,.9,'rgba(50,16,8,.8)');g.restore()},
 bridge(g,w,P){g.fillStyle=turned(g,P.hs[3],w);rr(g,-w,-118,2*w,46,6);g.fill();g.globalAlpha=.2;grain(g,-w,-116,2*w,42,5,'#200');g.globalAlpha=1;for(const x of[-w-4,w-6]){g.fillStyle=shade(P.hs[3],-.25);g.fillRect(x,-118,10,140)}for(let i=0;i<7;i++){g.fillStyle=P.tr;rr(g,-w+5+i*(2*w-14)/6,-134,5,18,2);g.fill()}g.fillStyle=P.tr;rr(g,-w-6,-138,2*w+12,6,3);g.fill();g.fillStyle='#d6503f';for(let i=0;i<6;i++){if(i%2)g.fillStyle='#fff3d8';else g.fillStyle='#d6503f';g.fillRect(-w+i*w/3,-76,w/3,5)}}
};
/* ---- small pictures, for what they say to each other and for warnings. About 20 wide, middle at 0,0 */
const ICON={
 um(g){g.save();g.translate(0,-2);canopy(g,'plain',9);stick(g,'plain',8);g.restore()},dog(g){g.save();g.translate(-3,9);g.scale(.72,.72);PROP.dog(g,0,{t:0,glad:1});g.restore()},goose(g){g.save();g.translate(-3,11);g.scale(.56,.56);PROP.goose(g,{t:0});g.restore()},
 bus(g){g.save();g.translate(0,8);g.scale(.13,.19);PROP.bus(g,0);g.restore();},wind(g){g.strokeStyle='#33506a';g.lineWidth=2;g.lineCap='round';for(const[y,l]of[[-5,7],[0,9],[5,5]]){g.beginPath();g.moveTo(9,y);g.lineTo(-l+3,y);g.arc(-l+3,y-2.6,2.6,Q.PI/2,Q.PI*1.5);g.stroke()}},
 hail(g){for(const[x,y]of[[-6,-5],[2,-7],[7,0],[-2,1],[-7,6],[4,7]])ball(g,x,y,2.8,'#dfeef4')},foot(g){g.fillStyle='#3a2a26';g.beginPath();g.ellipse(1,4,9,4,0,0,TAU);g.fill();g.fillRect(-7,-7,7,12);g.strokeStyle='#d6503f';g.lineWidth=1.8;for(const a of[-2.3,-1.57,-.8]){g.beginPath();g.moveTo(5+Q.cos(a)*5,-1+Q.sin(a)*4);g.lineTo(5+Q.cos(a)*9,-1+Q.sin(a)*9);g.stroke()}},
 drop(g){g.fillStyle='#4f9fc4';g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(8,1,6,4.500);g.arc(0,4,6.200,.1,Q.PI-.1);g.quadraticCurveTo(-8,1,0,-9);g.fill();oval(g,-2,4,1.3,2.5,'rgba(255,255,255,.7)',.3)},heart(g){g.fillStyle='#d6503f';g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-14,-2,-7,-11,0,-4);g.bezierCurveTo(7,-11,14,-2,0,8);g.fill()},tram(g){g.save();g.translate(0,9);g.scale(.13,.19);PROP.tram(g,0);PROP.tram(g,1);g.restore()},
 roll(g){oval(g,0,1,9.500,6,'#d99a4a');g.strokeStyle='#a5652a';g.lineWidth=1.8;for(const x of[-4,0,4]){g.beginPath();g.moveTo(x-1.5,-3);g.lineTo(x+1.5,4);g.stroke()}},note(g){g.fillStyle='#33506a';oval(g,-3,5,3.600,2.800,'#33506a',-.3);g.fillRect(-.6,-8,1.8,13);path(g,[1,-8,7,-5,1,-2]);g.fill()},arrow(g){g.strokeStyle='#d6503f';g.lineWidth=3;g.lineCap='round';path(g,[-7,0,7,0]);g.moveTo(2,-5);g.lineTo(7,0);g.lineTo(2,5);g.stroke()},yes(g){g.strokeStyle='#4f8a5a';g.lineWidth=3;g.lineCap='round';path(g,[-6,0,-2,5,7,-5]);g.stroke()},bell(g){lathe2(g)},wave(g){g.strokeStyle='#4f9fc4';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(-9,4);g.quadraticCurveTo(-5,-8,2,-4);g.quadraticCurveTo(4,1,-1,1);g.moveTo(0,4);g.quadraticCurveTo(5,7,9,3);g.stroke()},duck(g){g.fillStyle='#6b4a2e';g.fillRect(-9,-8,18,5);ball(g,0,4,4.500,SKIN[1])}};
function lathe2(g){g.fillStyle='#e0b040';g.beginPath();g.moveTo(-7,5);g.quadraticCurveTo(-5,-9,0,-9);g.quadraticCurveTo(5,-9,7,5);g.fill();dot(g,0,7,2,'#a5652a')}

/* ---------- the picture */
const $=i=>document.getElementById(i),cv=$('town'),G=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)');
let W=0,H=0,IT=0,IB=0,DPR=1,s=1.5,gy=500,TK={n:5,r:30,at:[]},T=0,camX=0,camY=0,P0=SKY[0],cur=null,curI=0,slowF=0,quality=2;
const X=x=>(x-camX)*s,Y=y=>gy-(y-camY)*s,BZ=()=>s*DPR;
function layout(){W=Page.innerWidth;H=Page.innerHeight;const p=getComputedStyle($('probe'));IT=parseFloat(p.paddingTop)||0;IB=parseFloat(p.paddingBottom)||0;DPR=Q.min(quality,window.devicePixelRatio||1);const w=Q.round(W*DPR),h=Q.round(H*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const n=cur?cur.f.length:5,rows=n>5?2:1,per=Q.ceil(n/rows),wide=Q.min(W-16,rows>1?330:420),r=Q.min(rows>1?24:32,wide/per/2-5),low=H-Q.max(IB,8)-46;TK={n,r,at:[]};for(let i=0;i<n;i++){const row=rows>1&&i>=per?1:0,k=row?n-per:per,j=row?i-per:i,st=wide/per;TK.at.push([W/2+(j-(k-1)/2)*st,low-r-(rows-1-row)*(r*2+5)])}
 gy=low-rows*(r*2+5)-22;const s0=s;s=clamp(Q.min(W/250,(gy-IT-62)/(n>5?225:205)),.85,2.6);if(s0!==s||BK.z!==DPR){BK.clear();BK.z=DPR;FAR=null}}
let FAR=null;
function far(P){if(FAR&&FAR.P===P)return FAR;const w=560,h=230,c=document.createElement('canvas'),z=Q.min(1.5,s)*DPR*.7;c.width=w*z;c.height=h*z;const g=c.getContext('2d');g.scale(z,z);g.translate(0,h);for(let k=0;k<2;k++){g.fillStyle=k?shade(P.far,-.04):shade(P.far,.16);for(let i=-1;i<12;i++){const x=i*52+k*23,a=hash(i*3.1+k*9),b=k?70+a*60:115+a*85,ww=40+hash(i+k*4)*16;for(const o of[0,w,-w]){g.fillRect(x+o,-b,ww,b+5);if(i%3===0){path(g,[x+o-3,-b+1,x+o+ww/2,-b-26,x+o+ww+3,-b+1]);g.fill()}else if(i%3===1){g.beginPath();g.arc(x+o+ww/2,-b+1,ww/2,Q.PI,TAU);g.fill()}}if(k){g.fillStyle='rgba(255,226,150,.5)';for(let j=0;j<3;j++)if(hash(i*7+j)>.5)g.fillRect(x+9+j*11,-b+14+(j%2)*16,6,8);g.fillStyle=shade(P.far,-.04)}}}return FAR={c,w,h,P}}
/* the row of houses for a street, worked out once */
function row(S){if(S.row)return S.row;const a=[];let x=-420,i=0;const R=S.L;while(x<S.L-70){const v=Q.floor(hash(i*5.7+R)*8);a.push({x,v,w:HW[v]});x+=HW[v]+(hash(i+R)>.72?46:5);i++}x=S.L+150;while(x<S.L+900){const v=i++%8;a.push({x,v,w:HW[v]});x+=HW[v]+5}return S.row=a}
/* little things that fly about */
let bits=[],pops=[],says=[],news=[],shake=0;
function puff(k,x,y,n,o={}){if(calm.matches)n=Q.ceil(n/3);for(let i=0;i<n;i++){const a=o.up?-Q.PI/2+(Q.random()-.5)*2.2:Q.random()*TAU,v=(o.v||70)*(.4+Q.random()*.8);bits.push({k,x:x+(Q.random()-.5)*(o.w||8),y:y+(Q.random()-.5)*6,vx:Q.cos(a)*v,vy:-Q.sin(a)*v,g:o.g==null?230:o.g,t:0,l:(o.l||.7)*(.7+Q.random()*.6),r:(o.r||2.4)*(.6+Q.random()*.8),c:o.c?o.c[i%o.c.length]:'#cfe8f0',a:Q.random()*6})}if(bits.length>260)bits.splice(0,bits.length-260)}
function drawBits(g,dt){for(const b of bits){b.t+=dt;b.vy-=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<gh2(b.x)&&b.g>0){b.y=gh2(b.x);b.vx*=.5;b.vy=0;if(b.k==='drop')b.t=9}const x=X(b.x),y=Y(b.y),q=1-b.t/b.l;if(q<=0)continue;g.globalAlpha=Q.min(1,q*2.5);const r=b.r*s;
 if(b.k==='drop'){const l=Q.min(7,Q.hypot(b.vx,b.vy)*.035)*s*.5,a=Q.atan2(-b.vy,b.vx);g.strokeStyle=b.c;g.lineWidth=r*.9;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x-Q.cos(a)*l,y-Q.sin(a)*l);g.stroke()}
 else if(b.k==='curl'){g.strokeStyle=b.c;g.lineWidth=r*.5;g.beginPath();g.arc(x,y,r,b.a+b.t*7,b.a+b.t*7+4);g.stroke()}
 else if(b.k==='leaf'||b.k==='feather'){g.save();g.translate(x,y);g.rotate(b.a+b.t*4);oval(g,0,0,r*1.7,r*.6,b.c);g.restore()}
 else if(b.k==='steam'){g.globalAlpha=q*.35;dot(g,x,y,r*(1+b.t*2),b.c)}else dot(g,x,y,r,b.c)}g.globalAlpha=1;bits=bits.filter(b=>b.t<b.l)}
const gh2=x=>cur?gh(cur,x):0;
function say(i,icon,o={}){says=says.filter(q=>q.i!==i);says.push(Object.assign({i,icon,t:0,l:1.7},o));if(says.length>3)says.shift()}
const tell1=(txt,sub,l)=>{if(news.length<3)news.push({t:0,txt,sub,l:l||2})};

/* ---- rain: every bead stops at whatever it meets */
let drops=[];function rain(g,S,dt,dx,uv,f){const want=Q.round(clamp(W*gy/2300,90,300)*(quality<2?.7:1)*clamp(S.rain*10.5+.1,.45,1.1)*f);while(drops.length<want)drops.push({x:Q.random()*(W+80)-20,y:-Q.random()*gy,v:.8+Q.random()*.4});if(drops.length>want)drops.length=want;
 const gu=S.gust&&S.gust.on?1:0,sl=(S.sl||0)*.1+.05+gu*.6,sp=620*Q.min(s,1.7);const u=S.u,roofs=[];if(uv&&!uv.inv)roofs.push([uv.x-uv.r,uv.x+uv.r,uv.y,uv.h]);for(const t of S.T){const x=X(t.x);if(x<-200||x>W+300)continue;if(t.k==='awn'&&t.st<3)roofs.push([x-t.w*s,x+t.w*s,Y(122+gh(S,t.x)),0]);if(t.k==='bridge')roofs.push([x-50*s,x+50*s,Y(136),0]);if(t.k==='tram'&&t.tx!=null&&t.st<6&&t.st>0){const q=X(t.tx);roofs.push([q-85*s,q+85*s,Y(96+gh(S,t.tx)),0])}}
 g.strokeStyle='rgba(226,243,250,.66)';g.lineWidth=1.5*Q.min(s,1.6);g.lineCap='round';g.beginPath();const hit=[];const len=15*Q.min(s,1.7);
 for(const d of drops){d.x-=dx;if(d.x<-30)d.x+=W+60;if(d.x>W+30)d.x-=W+60;const v=sp*d.v*dt;d.y+=v;d.x-=v*sl;let fl=Y(gh(S,camX+d.x/s))+(d.v*40%9);for(const r of roofs)if(d.x>r[0]&&d.x<r[1]){const q=(d.x-(r[0]+r[1])/2)/((r[1]-r[0])/2),y=r[2]-r[3]*(1-q*q);if(y<fl&&d.y-v<y+6)fl=y}if(d.y>=fl){hit.push(d.x,fl);d.y=-Q.random()*90;d.x=Q.random()*(W+120)-20;continue}g.moveTo(d.x,d.y);g.lineTo(d.x+len*sl,d.y-len)}g.stroke();
 g.strokeStyle='rgba(236,249,255,.8)';g.lineWidth=1.3;g.beginPath();for(let i=0;i<hit.length;i+=2){const x=hit[i],y=hit[i+1];g.moveTo(x-2,y-1);g.lineTo(x-5*s*.7,y-4*s*.7);g.moveTo(x+2,y-1);g.lineTo(x+5*s*.7,y-4*s*.7)}g.stroke()}

/* ---- the umbrella as it is seen: it floats after the rules a little */
const UV={x:0,y:0,a:0,r:44,on:0,sq:0};
function seeUm(S,dt){const u=S.u,h=holder(S);let ty=u.y+gh(S,u.x),tx=u.x,ta=0;if(h){let m=h.h+19;for(const p of S.f)if(p!==h&&p.c>.3&&p.id!=='otto')m=Q.max(m,p.h+17);ty=m+h.y+gh(S,h.x)-(S.low?7:0)+(h.h>70?4:0);ta=clamp(h.v*-.0012,-.12,.12)+Q.sin(T*2.1)*.02+(S.gust&&S.gust.on?Q.sin(T*31)*.07-.12:0);tx=h.x+4}
 const k=u.st==='held'?1-Q.exp(-dt*(UV.st==='fly'?20:16)):1;UV.x=Q.abs(UV.x-tx)>150?tx:lerp(UV.x,tx,u.st==='held'?1-Q.exp(-dt*34):1);UV.y=lerp(UV.y,ty,k);if(u.st==='fly'){const q=clamp(u.t/u.len,0,1);UV.a=u.dir*q*TAU*(u.len>.55?2:1);}else if(u.st==='goose')UV.a=1.9*(S.T.find(t=>t.k==='goose'&&t.st===3)||{dir:1}).dir;else if(u.st==='ground')UV.a=lerp(UV.a%TAU,2.4,dt*9);else UV.a=lerp(UV.st==='fly'?0:UV.a,ta,1-Q.exp(-dt*14));UV.st=u.st;UV.r=lerp(UV.r,reach(S)*(S.low?1.1:1)+(h&&h.h>70?9:0),1-Q.exp(-dt*12));UV.sq=Q.max(0,UV.sq-dt*4)}
function drawUm(g,S,part){const u=S.u;if(u.st==='boat')return;g.save();g.translate(X(UV.x),Y(UV.y));g.rotate(UV.a);g.scale(s*(1+UV.sq*.1),s*(1-UV.sq*.16));const fl=u.st!=='held',l=fl?34:Q.max(20,UV.y-gh2(u.x)-(holder(S)?TOY[holder(S).id].hd*.86+holder(S).y:0));if(part!==2)stick(g,S.um,l);if(part!==1)canopy(g,S.um,UV.r,{inv:u.inv>0,low:S.low});g.restore()}

/* ---- everybody */
const WP=[];function person(g,S,p,k){const w=WP[k]||(WP[k]={ph:k,m:0,mt:0,lk:0});w.ph+=Q.abs(p.v)*DT*.16*rate;const h=S.u.st==='held'&&S.u.h===p.i&&!p.gst,x=X(p.x),y=Y(p.y+gh(S,p.x))-((k%3)*2.2-2)*s,go=clamp(Q.abs(p.v)/45,0,1);let mood=0,arms='',look=p.face*.7,lean=clamp(p.v*.0011,-.12,.12),sq=0,nod=0,tilt=0,fl=0;
 if(p.soak)mood=4;if(!h&&p.c<.45&&S.rain>0&&!S.sun){arms='head';mood=p.soak?4:5}if(h){arms='hold';mood=p.soak?4:1}if(p.id==='ned'&&!h&&S.low&&p.c>.5)mood=3;if(p.shock>0){mood=2}if(S.low&&p.c>.4){sq=.8+Q.sin(T*22+k)*.12*clamp(S.sq*1.6-.5,0,1);if(mood===0)mood=1}
 if(p.st==='dog'){mood=1;nod=5;tilt=.35;arms='point';look=1}if(p.st==='foot'){lean=Q.sin(T*20)*.14;mood=2;arms='up'}if(p.st==='bonk'){nod=4;mood=2;arms='head'}if(p.st==='float'){fl=1;mood=2;if(!h)arms='up';lean=Q.sin(T*4)*.3}if(p.st==='arms'){mood=2;arms='up';lean=-1}if(S.u.st==='goose'&&p.st==='ok'){arms='up';mood=2}
 if(p.id==='otto'&&!h&&p.c>.3&&!S.boat){sq=Q.max(sq,1.1);lean+=.16*sgn(UV.x-p.x)}
 if(S.over==='vote'&&p.i!=null){mood=p.soak?4:3;arms=p.soak&&S.endT>.25+p.i*.16?'up':'';look=p.i<2?.8:-.8}if(S.over==='home'){mood=1;if(!h)arms='up'}if(S.boat&&!S.boat.in){arms=S.boat.rest[p.i]>1.7?'up':'';if((S.boat.duck||0)>.3)sq=2.4*S.boat.duck;lean=S.boat.lean*.28-S.boat.a*.2}if(S.sun)mood=1;
 const b=says.find(q=>q.i===p.i&&!p.gst);if(b&&b.to!=null&&S.f[b.to]){arms=h?'hold':'point';look=sgn(S.f[b.to].x-p.x);mood=3}
 w.lk=lerp(w.lk,look,.16);const bl=hash(Q.floor(T*1.7+k*3.3)+k)>.9&&(T*1.7+k*3.3)%1<.18;
 g.save();g.translate(x,y);g.scale(s,s);if(p.y<2&&!S.boat)oval(g,0,0,p.w+3,3,'rgba(20,24,40,.26)');const hy=h?clamp(UV.y-gh(S,p.x)-p.y-22,TOY[p.id].hd*.8,TOY[p.id].hd+26):0;
 toy(g,p.id,{wet:p.wet,mood,look:w.lk,blink:bl,walk:w.ph,go,lean,sq,nod,tilt,face:p.face,arms,float:fl,hx:clamp((UV.x-p.x),-4,8),hy,t:T+k},BZ());g.restore();
 if(p.wet>.35&&!S.sun&&Q.random()<p.wet*.16*rate)puff('drop',p.x,p.y+gh2(p.x)+p.h*.6,1,{v:20,w:p.w*2,l:.5,r:1.6})}

/* ---- the whole street */
let SN=null;
function backdrop(g,S){const P=P0,q=g.createLinearGradient(0,0,0,gy);q.addColorStop(0,shade(P.a,S.sun?.25*S.sun:0));q.addColorStop(1,shade(P.b,S.sun?.3*S.sun:0));g.fillStyle=q;g.fillRect(0,0,W,gy+80);if(S.sun){const y=lerp(-80,IT+120,Q.min(1,S.sun)),x=W*.7;g.globalAlpha=.25;for(let i=0;i<12;i++){g.save();g.translate(x,y);g.rotate(i/12*TAU+T*.05);g.fillStyle='#ffe9a0';path(g,[-9,0,9,0,26,190,-26,190]);g.fill();g.restore()}g.globalAlpha=1;ball(g,x,y,42,'#ffc845')}
 const F=far(P),fh=F.h*(1+more()*.2),fw=F.w*s,fx=-((camX*.35*s)%fw+fw)%fw;for(let x=fx;x<W;x+=fw)g.drawImage(F.c,x,gy-24*s+camY*s*.5-fh*s,fw+1,fh*s);
 /* clouds on strings */const n=Q.ceil(W/170)+2,sp=190;for(let i=0;i<n;i++){const k=Q.floor(camX*.2*s/sp)+i,x=k*sp-camX*.2*s+hash(k)*70-40,up=S.sun?S.sun*260:0,y=IT+84+hash(k*3)*Q.min(90,gy*.13)-up,w=Q.min(150,90+hash(k*7)*60),a=Q.sin(T*.5+k)*.03;g.save();g.translate(x,0);g.rotate(a);g.strokeStyle='rgba(40,40,60,.35)';g.lineWidth=1.2;path(g,[-w*.15,-10,-w*.15,y-w*.2]);g.moveTo(w*.18,-10);g.lineTo(w*.18,y-w*.15);g.stroke();g.translate(0,y);const b=bake('cl'+(k&3)+P.a+Q.round(w/20),w*1.2,w,w*.6,w*.55,DPR,g=>cloudToy(g,w,['#dfe3e6','#aab4c4','#c6ccd6','#8f9bb0'][k&3]));lay1(g,b);g.restore()}}
/* a tall screen gets taller houses, not more sky */const more=()=>clamp(Q.floor(((gy-IT-62)/s-258)/44),0,4);
function houses(g,S){const P=P0,z=BZ(),e=more();for(const o of row(S)){const x=X(o.x);if(x>W+20||x+o.w*s<-20)continue;const b=bake('ho'+o.v+P.a+e,o.w+14,420+e*44,7,325+e*44,z*.8,g=>house(g,o.v,P,o.w,e));g.save();g.translate(x,Y(gh(S,o.x+o.w/2))-22*s);g.scale(s,s);lay1(g,b);g.restore()}}
function slab(g,S,P){/* the pavement follows the steps */const pts=[];const x0=camX-10,x1=camX+W/s+10;pts.push([x0,gh(S,x0)]);for(const t of S.T)if(t.k==='steps'&&t.x1>x0&&t.x<x1)for(let i=0;i<=9;i++){const x=t.x+(t.x1-t.x)*i/9,h0=gh(S,x-.01),h1=gh(S,x+.01);pts.push([x,h0],[x,h1])}pts.push([x1,gh(S,x1)]);
 const line=(o)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])+o):g.moveTo(X(p[0]),Y(p[1])+o))};
 line(-24*s);g.lineTo(W+20,H+300);g.lineTo(-20,H+300);g.closePath();const q=g.createLinearGradient(0,gy-24*s,0,gy);q.addColorStop(0,shade(P.r,.1));q.addColorStop(.52,shade(P.r,.02));q.addColorStop(.54,shade(P.g,.3));q.addColorStop(1,shade(P.g,.02));g.fillStyle=q;g.fill();
 line(10*s);g.lineTo(W+20,gy+12*s);g.lineTo(-20,gy+12*s);g.closePath();g.save();g.clip();g.fillStyle=shade(P.g,-.34);g.fillRect(0,0,W,gy+12*s);g.fillStyle=shade(P.g,-.26);for(let j=0;j<12;j++)for(let i=-1;i<W/(26*s)+2;i++){const bx=i*26*s+(j%2)*13*s-((camX*s)%(26*s)),by=gy+12*s-(j+1)*9*s;rr(g,bx+1,by+1,24*s,7.4*s,2*s);g.fill()}g.restore();
 line(0);for(let i=pts.length-1;i>=0;i--)g.lineTo(X(pts[i][0]),Y(pts[i][1])+12*s);g.closePath();g.fillStyle=shade(P.g,-.16);g.fill();line(.5*s);g.strokeStyle=shade(P.g,.5);g.lineWidth=1.6*s;g.stroke();
 g.strokeStyle='rgba(40,20,10,.3)';g.lineWidth=1;g.beginPath();for(let x=Q.floor(x0/34)*34;x<x1;x+=34){const y=Y(gh(S,x));g.moveTo(X(x),y+2);g.lineTo(X(x)-1,y+12*s)}g.stroke();return pts}
function mirror(g,S,P,pts){/* the wet road in front shows it all again, upside down */const hh=Q.min(gy,H-gy+10),z=.5;if(!SN)SN=document.createElement('canvas');const sw=Q.ceil(W*z),sh=Q.ceil(hh*z);if(SN.width!==sw||SN.height!==sh){SN.width=sw;SN.height=sh}const c=SN.getContext('2d');c.globalCompositeOperation='copy';c.drawImage(cv,0,(gy-hh)*DPR,W*DPR,hh*DPR,0,0,sw,sh);
 g.save();g.beginPath();pts.forEach((p,i)=>{const y=Q.max(gy,Y(p[1]))+12*s;i?g.lineTo(X(p[0]),y):g.moveTo(X(p[0]),y)});g.lineTo(W+20,H+10);g.lineTo(-20,H+10);g.closePath();g.clip();g.fillStyle=shade(P.r,-.12);g.fillRect(0,gy-200,W,H);const n=calm.matches?1:14,b=hh/n;for(let i=0;i<n;i++){const y=gy+12*s+i*b,o=n>1?Q.sin(T*2.2+i*1.3)*(1+i*.45):0;g.save();g.translate(o,y+b+.5);g.scale(1,-1);g.drawImage(SN,0,sh-(i+1)*b*z,sw,b*z,-12,0,W+24,b+.8);g.restore()}g.globalAlpha=.42;g.fillStyle=shade(P.r,-.12);g.fillRect(-20,gy-200,W+40,H);g.globalAlpha=1;const q=g.createLinearGradient(0,gy,0,H);q.addColorStop(0,'rgba(20,34,52,.1)');q.addColorStop(1,'rgba(14,24,40,.72)');g.fillStyle=q;g.fillRect(0,gy-200,W,H-gy+200);
 g.strokeStyle='rgba(225,242,250,.3)';g.lineWidth=1;for(let i=0;i<(S.sun?3:9);i++){const a=(T*1.1+hash(i*3.7))%1,k=Q.floor(T*1.1+hash(i*3.7)),x=hash(i*9+k)*W,y=gy+20*s+hash(i*5+k*3)*(H-gy);g.globalAlpha=(1-a)*.8;g.beginPath();g.ellipse(x,y,a*15,a*4.5,0,0,TAU);g.stroke()}g.restore();g.globalAlpha=1}
function at(g,x,y,f){const q=X(x);if(q<-330||q>W+330)return;g.save();g.translate(q,Y(y+gh2(x)));g.scale(s,s);f(g);g.restore()}
const hz=(S,t)=>bake;
function behind(g,S){
 for(let i=Q.floor(camX/230)-1;i<(camX+W/s)/230+1;i++){const x=i*230+70+hash(i)*60;if(x>S.L-60&&x<S.L+150)continue;if(S.T.some(t=>Q.abs(t.x-x)<62&&t.k!=='but'||(t.k==='steps'||t.k==='flood')&&x>t.x-20&&x<t.x1+20))continue;at(g,x,15,g=>{if(i%2){const b=bake('tr'+P0.a+(i&2),60,130,30,110,BZ(),g=>treeToy(g,i&2?'#4f8a5f':'#c98a3c'));lay1(g,b)}else{g.globalAlpha=.22;dot(g,0,-97,26,'#ffe08a');g.globalAlpha=1;const b=bake('la',30,130,15,115,BZ(),g=>lampToy(g,1));lay1(g,b)}})}
 for(const t of S.T){if(X(t.x)>W+500)break;const k=t.k;
  if(k==='warm')at(g,t.x,22,g=>{PROP.warm(g,T,t.st<2);if(t.st<2){g.globalAlpha=.3;const q=g.createRadialGradient(0,-30,6,0,-20,74);q.addColorStop(0,'#ffd27a');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(-80,-96,160,124);g.globalAlpha=1}}),t.st<2&&Q.random()<.08&&puff('steam',t.x+(Q.random()-.5)*40,30,1,{v:16,g:-20,l:1.6,r:4,c:['#fff6e0']});
  if(k==='pipe')at(g,t.x,0,g=>{PROP.pipe(g,t)});
  if(k==='awn')at(g,t.x,10,g=>PROP.stall(g,Q.floor(t.x),t.w));
  if(k==='pud')at(g,t.x,-1,g=>{const d=t.st>=2||(t.bus&&S.T.some(q=>q.k==='bus'&&q.x===t.x&&q.st===2&&q.t<2)),w=(t.w||46)*(d?.5:1),y=t.bus?-7:0;oval(g,0,y,w,t.bus?5:4,'#3d6478');oval(g,-w*.1,y-.8,w*.82,t.bus?3.4:2.6,'#8fbccb');oval(g,-w*.3,y-1.4,w*.3,1.1,'rgba(255,255,255,.7)')});
  if(k==='bus'&&t.st===1){const q=t.q||0;at(g,t.x,0,g=>{g.globalAlpha=.25+q*.5;g.strokeStyle='#eaf7fc';g.lineWidth=2.4;g.setLineDash([5,5]);g.lineDashOffset=-T*30;g.beginPath();g.moveTo(-64,0);g.quadraticCurveTo(0,-130*q,64,0);g.stroke();g.setLineDash([]);g.globalAlpha=1})}
  if(k==='bus'&&(t.st===1||t.st===2&&t.t<1.6)){const bx=t.st===1?t.x+70+(1-(t.q||0))*560:t.x+70-t.t*420;at(g,bx,13,g=>PROP.bus(g,T));if(t.st===1)at(g,bx,13,g=>{g.globalAlpha=.3;const q=g.createLinearGradient(-95,0,-330,0);q.addColorStop(0,'#fff3b0');q.addColorStop(1,'rgba(255,243,176,0)');g.fillStyle=q;path(g,[-94,-24,-330,-60,-330,10,-94,-16]);g.fill();g.globalAlpha=1})}
  if(k==='tram'){at(g,t.x,0,g=>{g.fillStyle=turned(g,'#3b4450',3);g.fillRect(64,-96,4,97);g.fillStyle='#f4e4c4';rr(g,50,-112,32,22,5);g.fill();g.save();g.translate(66,-101);g.scale(.8,.8);ICON.tram(g);g.restore();if(t.st<3){g.strokeStyle='#fff3d0';g.lineWidth=2;g.setLineDash([7,6]);rr(g,-52,-5,104,8,3);g.stroke();g.setLineDash([])}})}}
 at(g,S.L+22,16,g=>PROP.home(g,T,P0,S.over==='home'||S.cx>S.L-190,S.Q===STREET[23]))}
function front(g,S,dt){const hx=holder(S);for(const t of S.T){if(X(t.x)>W+500)break;const k=t.k;
  if(k==='but'&&!t.st)at(g,t.x,11+Q.sin(T*3+t.x)*2,g=>PROP.but(g,T+t.x,['#e9c25a','#d6503f','#5aa7b8','#f4efe2'][Q.floor(t.x)%4]));
  if(k==='dog'&&t.st!==3&&t.st<9)at(g,t.x+13,0,g=>PROP.dog(g,t.kind,{t:T,wag:T*(t.st===1?22:9),glad:t.st===1,face:t.x+13>S.cx?-1:1}));
  if((k==='str'||k==='wed')&&t.st===0&&t.g)t.g.forEach((q,i)=>{person(g,S,Object.assign(q,{c:.5}),20+i)});
  if((k==='str'||k==='wed')&&t.st===0&&!hx);
  if((k==='str'||k==='wed')&&t.st===1)at(g,t.to,0,g=>{g.fillStyle=turned(g,'#7a5332',3);g.fillRect(-2,-62,4,63);g.fillStyle='#f4e4c4';rr(g,-16,-80,32,24,5);g.fill();g.save();g.translate(0,-68);k==='wed'?ICON.bell(g):ICON.heart(g);g.restore()});
  if(k==='awn')at(g,t.x,0,g=>{const b=t.st<3?clamp(t.t/5.8,0,1)*(t.st===2?1+Q.sin(T*26)*.1:1):0;if(t.st<3)PROP.awn(g,t.w,P0.hs[Q.floor(t.x)%5],P0.tr,b);else{g.save();g.globalAlpha=.9;PROP.awn(g,t.w,P0.hs[Q.floor(t.x)%5],P0.tr,0);g.restore();g.fillStyle=P0.hs[2];path(g,[-20,-100,0,-70+Q.sin(T*3)*3,16,-98]);g.fill()}});
  if(k==='pipe'&&t.on){const H1=t.hit&&hx?UV.y-gh2(t.x)+12:0;at(g,t.x,0,g=>{const q=g.createLinearGradient(-9,0,9,0);q.addColorStop(0,'rgba(190,226,240,.75)');q.addColorStop(.4,'rgba(245,252,255,.95)');q.addColorStop(1,'rgba(130,186,210,.8)');g.fillStyle=q;const w=Q.sin(T*40)*1.2;g.beginPath();g.moveTo(-8,-124);g.quadraticCurveTo(-7+w,-80,-8,-H1);g.lineTo(8,-H1);g.quadraticCurveTo(7-w,-80,8,-124);g.fill()});if(Q.random()<.7*rate)puff('drop',t.x,H1+gh2(t.x)+3,2,{v:90,up:1,r:2});if(t.hit&&!S.low&&hx)for(const q of[-1,1]){const x=UV.x+q*UV.r,y=UV.y-gh2(x)-12;at(g,x,0,g=>{g.globalAlpha=.75;g.fillStyle='#d5edf6';g.beginPath();g.moveTo(-5,-y);g.lineTo(5,-y);g.lineTo(6+q*4,0);g.lineTo(-6+q*4,0);g.fill();g.globalAlpha=1});if(Q.random()<.5*rate)puff('drop',x+q*4,gh2(x)+2,1,{v:70,up:1,r:2})}}
  if(k==='goose'&&t.st<6&&t.gx!=null){const d=hx?sgn(hx.x-t.gx):-1,y=t.st===2?S0(clamp(t.t/.52,0,1))*22:0,f=t.st===3?t.dir:t.st===5?-1:d;at(g,t.gx,y,g=>PROP.goose(g,{t:T,face:f,neck:t.st===1?clamp(t.t/1.2,0,1)*.7:t.st===2?1:0,go:t.st===1||t.st===3||t.st===5?1:0,flap:t.st===2||t.st===3,flat:t.st===4}));
   if((t.st===1||t.st===2)&&hx&&S.u.st==='held'){const x=X(UV.x),yy=Y(UV.y-16),q=t.st===2?1:clamp(t.t/1.25,0,1);g.strokeStyle='#d6503f';g.lineWidth=2.5;g.setLineDash([3,6]);path(g,[X(t.gx+18*d),Y(gh2(t.gx)+38),x,yy]);g.globalAlpha=.8;g.stroke();g.setLineDash([]);g.beginPath();g.arc(x,yy,lerp(26,11,q)*s*.7,0,TAU);g.stroke();g.globalAlpha=1}}
  if(k==='bridge')at(g,t.x,-2,g=>PROP.bridge(g,48,P0));
  if(k==='wave'&&t.st<2&&S.boat)at(g,t.x,0,g=>{const y=t.st===1?S0(clamp(t.t/1.5,0,1))*16:5;g.fillStyle='#a8d3de';g.beginPath();g.moveTo(-34,8);g.quadraticCurveTo(-10*t.dir,-10-y*1.5,12*t.dir,-12-y);g.quadraticCurveTo(20*t.dir,-4,34,8);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-12*t.dir,-8-y);g.quadraticCurveTo(8*t.dir,-16-y,16*t.dir,-5);g.stroke()})}
 if(S.hail){const h=S.hail,y=h.on?190:lerp(330,190,clamp(h.t/h.wn*1.5,0,1));at(g,h.x,0,g=>{g.strokeStyle='rgba(30,30,50,.6)';g.lineWidth=1.6;path(g,[-40,-y-20,-40,-900]);g.moveTo(44,-y-20);g.lineTo(44,-900);g.stroke();g.save();g.translate(0,-y);cloudToy(g,230,'#4a4f6e');g.save();g.translate(-4,4);face(g,'walt',26,3,-.3);g.restore();g.restore()});if(h.on){g.fillStyle='#f2f9fc';for(let i=0;i<26;i++){const a=(T*1.9+hash(i*7.3))%1,x=h.x-165+hash(i*3.1+Q.floor(T*1.9+hash(i*7.3)))*330,yy=lerp(180,0,a);if(Q.abs(x-UV.x)<UV.r&&yy<UV.y-gh2(x)+20&&S.u.st==='held')continue;dot(g,X(x),Y(yy+gh2(x)),3*s,'#eef7fb')}}}
 if(S.dog){const d=S.dog;at(g,d.x,0,g=>PROP.dog(g,d.kind,{t:T,wag:T*14,glad:1,go:Q.abs(d.v)>12,face:d.v<-4?-1:1}))}}
function flood(g,S){for(const t of S.T)if(t.k==='flood'){const a=X(t.x-16),b=X(t.x1+34);if(b<-10||a>W+10)continue;g.fillStyle='rgba(72,128,150,.72)';g.beginPath();g.moveTo(a,gy+14*s);for(let x=Q.max(a,-10);x<=Q.min(b,W+10);x+=9)g.lineTo(x,Y(5+Q.sin(x/s*.06+camX*.06+T*2)*2.2+clamp(Q.min(x-a,b-x)/(20*s),-1,0)*6));g.lineTo(Q.min(b,W+10),gy+14*s);g.closePath();g.fill();g.strokeStyle='rgba(235,250,255,.8)';g.lineWidth=1.6*s;g.beginPath();for(let x=Q.max(a,-10);x<=Q.min(b,W+10);x+=9){const y=Y(5+Q.sin(x/s*.06+camX*.06+T*2)*2.2);x<=Q.max(a,-10)?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}}
function boat(g,S){const b=S.boat,q=b.in?clamp(b.t/1,0,1):1,bob=Q.sin(T*2.4)*1.6;const back=()=>{g.save();g.translate(X(b.x),Y(13+bob));g.rotate(b.a*.42);g.scale(s,s)};back();stick(g,S.um,0);g.restore();
 for(const p of S.f){g.save();g.translate(X(b.x),Y(13+bob));g.rotate(b.a*.42);const du=(b.duck||0);g.translate((p.x-b.x)*s,lerp(0,(6+du*16)*s,q)-p.y*s);const keep=[p.x,p.y];g.translate(-X(p.x),-Y(p.y+gh(S,p.x))+((p.i%3)*2.2-2)*s);person(g,S,p,p.i);g.restore()}
 back();g.scale(1,-1);canopy(g,S.um,lerp(40,56,q),{});g.scale(1,-1);/* how much water is in it */g.fillStyle='rgba(120,190,214,.9)';const w=clamp(b.w,0,1);g.save();g.beginPath();g.moveTo(-52,-15);g.bezierCurveTo(-50,8,-24,18,0,18);g.bezierCurveTo(24,18,50,8,52,-15);g.clip();g.rotate(-b.a*.42);g.globalAlpha=.85;g.fillRect(-70,18-w*34,140,50);g.fillStyle='#fff';g.fillRect(-70,18-w*34,140,1.8);g.restore();g.restore()}
function scene(g,S,dt){P0=SKY[S.Q.p];const ox=camX;
 /* the eye goes a little ahead */const ww=W/s,lead=ww*(ww>420?.36:.37),tx=clamp(S.cx-lead,-60,S.L+120-ww*.72),ty=gh(S,S.cx);if(S.fresh){camX=tx;camY=ty;S.fresh=0;UV.x=S.u.x;UV.y=S.u.y}else{camX=lerp(camX,tx,1-Q.exp(-dt*3.4));camY=lerp(camY,ty,1-Q.exp(-dt*5))}seeUm(S,dt);
 g.setTransform(DPR,0,0,DPR,0,0);g.save();if(shake>0&&!calm.matches)g.translate(Q.sin(T*70)*shake*4,Q.cos(T*83)*shake*3);shake=Q.max(0,shake-dt*3);
 backdrop(g,S);houses(g,S);const pts=slab(g,S,P0);behind(g,S);
 /* dry ground under it */if(S.u.st==='held'&&!S.u.inv&&!S.sun){const x=X(UV.x),r=UV.r*s,y=Y(gh2(UV.x));g.globalAlpha=.2;const q=g.createLinearGradient(0,Y(UV.y),0,y);q.addColorStop(0,'#ffe9b0');q.addColorStop(1,'rgba(255,226,160,.5)');g.fillStyle=q;path(g,[x-r*.95,Y(UV.y)+8*s,x+r*.95,Y(UV.y)+8*s,x+r,y+3*s,x-r,y+3*s]);g.fill();g.globalAlpha=1}
 const tr=S.T.find(t=>t.k==='tram'&&t.tx!=null&&t.st>0&&t.st<6&&X(t.tx)<W+200&&X(t.tx)>-200);if(tr)at(g,tr.tx,7,g=>PROP.tram(g,0));
 const ride=p=>p.st==='tram';if(tr){for(const p of S.f)if(ride(p)){g.save();g.translate(0,-22*s);person(g,S,p,p.i);g.restore()}for(const p of S.ext)if(ride(p)&&!p.gone){g.save();g.translate(0,-22*s);person(g,S,p,20);g.restore()}at(g,tr.tx,7,g=>PROP.tram(g,1,tr.st===2||tr.st===5&&tr.t<.9))}
 if(S.boat)boat(g,S);else{const h=holder(S),ex=S.ext.filter(p=>!p.gone||p.left&&p.x>camX-40);ex.forEach((p,i)=>{if(!ride(p)&&!p.gone)person(g,S,p,20+i)});for(const p of S.f)if(p!==h&&!ride(p)&&p.st!=='gone')person(g,S,p,p.i);if(h&&h.st!=='gone'){if(!ride(h)){drawUm(g,S,1);person(g,S,h,h.i);drawUm(g,S,2)}}}
 front(g,S,dt);if(!holder(S)&&S.u.st!=='boat')drawUm(g,S,0);if(S.T.some(t=>t.k==='flood'))flood(g,S);
 drawBits(g,dt);if(!S.sun||S.sun<.6)rain(g,S,dt,(camX-ox)*s,holder(S)&&holder(S).st!=='tram'&&holder(S).st!=='gone'?{x:X(UV.x),y:Y(UV.y-10),r:UV.r*s,h:26*s,inv:S.u.inv}:null,S.sun?0:1);
 if(S.gust&&S.gust.on||S.gust&&S.gust.t>S.gust.wn*.4){g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2.2;g.lineCap='round';for(let i=0;i<7;i++){const a=(T*(S.gust.on?1.5:.7)+hash(i*4.4))%1,x=W*(1.15-a*1.4),y=gy-(20+hash(i*2.2)*170)*s,l=(40+hash(i)*60)*s;g.globalAlpha=S0(a)*(S.gust.on?.9:.4);g.beginPath();g.moveTo(x+l,y);g.lineTo(x,y);g.arc(x,y-7*s,7*s,Q.PI/2,Q.PI*1.4);g.stroke()}g.globalAlpha=1}
 mirror(g,S,P0,pts);g.restore();over(g,S,dt)}

/* ---- what lies over it: words, signs, heads */
const font=(n,w=700)=>w+' '+n+'px "Trebuchet MS","Avenir Next",Verdana,sans-serif';
function board(g,x,y,w,h,c='#e8c48a'){g.fillStyle='rgba(20,16,30,.28)';rr(g,x+1,y+3,w,h,9);g.fill();const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,shade(c,.25));q.addColorStop(1,shade(c,-.12));g.fillStyle=q;rr(g,x,y,w,h,9);g.fill();g.save();g.globalAlpha=.2;g.clip();grain(g,x,y,w,h,Q.max(2,Q.round(h/9)),'#4a2410');g.restore();g.strokeStyle='rgba(80,40,16,.55)';g.lineWidth=1.2;rr(g,x+.6,y+.6,w-1.2,h-1.2,8.500);g.stroke()}
function over(g,S,dt){const wide=Q.min(W,760),x0=(W-wide)/2+12;/* how far home is */
 const y=IT+12,w=wide-24-104;if(DM){if(!DM.feed){const t='Five People, One Umbrella',bw=Q.min(wide-78,330),x0=W>520?W/2-bw/2:(W-wide)/2+12;board(g,x0,y,bw,40,'#f7ead0');g.fillStyle='#3a2014';g.textAlign='center';g.textBaseline='middle';g.font=font(20,800);g.fillText(t,x0+bw/2,y+21,bw-20)}}else{board(g,x0,y,w,40);g.save();g.translate(x0+21,y+20);PROP.but(g,0,'#e9c25a');g.restore();g.fillStyle='#3a2014';g.textAlign='left';g.textBaseline='middle';g.font=font(18,800);const n=String(DM?0:S.st.but);g.fillText(n,x0+33,y+21);const a=x0+44+g.measureText(n).width+8,b=x0+w-24,q=clamp((S.cx-150)/(S.L-166),0,1);g.lineCap='round';g.strokeStyle='rgba(74,36,16,.35)';g.lineWidth=5;path(g,[a,y+20,b-12,y+20]);g.stroke();g.strokeStyle='#d6503f';path(g,[a,y+20,lerp(a,b-28,q),y+20]);g.stroke();g.fillStyle='#7a3f22';path(g,[b-11,y+20,b+1,y+8,b+13,y+20]);g.fill();g.fillRect(b-8,y+19,18,12);g.fillStyle='#ffd774';g.fillRect(b-2,y+22,6,9);g.save();g.translate(lerp(a,b-28,q),y+19);canopy(g,S.um,11);stick(g,S.um,9);g.restore()}
 /* warnings come down on a string */const sg=[];for(const t of S.T){if(t.x>S.cx+430)break;if(t.k==='bus'&&t.st===1)sg.push(['bus',t.q||0,t.x]);if(t.k==='goose'&&(t.st===1||t.st===2))sg.push(['goose',t.st===2?1:clamp(t.t/1.25,0,1),t.gx]);if(t.k==='awn'&&t.st===2)sg.push(['drop',(t.t-4.2)/1.6,t.x]);if(t.k==='tram'&&(t.st===1||t.st===2))sg.push(['tram',t.st===1?0:t.t/3.4,t.x]);if(S.boat&&t.k==='bridge'&&!t.st&&t.x-S.boat.x<150&&t.x>S.boat.x)sg.push(['duck',1-(t.x-S.boat.x-24)/126,t.x]);if(S.boat&&t.k==='wave'&&t.x-S.boat.x<140&&t.st<2&&t.x>S.boat.x-120)sg.push(['wave',1-clamp((t.x-S.boat.x-40)/100,0,1),t.x])}if(S.gust&&!S.gust.on)sg.push(['wind',S.gust.t/S.gust.wn,S.cx]);if(S.hail&&!S.hail.on)sg.push(['hail',S.hail.t/S.hail.wn,S.hail.x]);
 let last=-99;if(!S.over)for(const[k,q,x]of sg.slice(0,3)){let sx=clamp(X(x),44,W-44);if(Q.abs(sx-last)<64)sx=clamp(last+(sx<last?-66:66),44,W-44);last=sx;const key=k,hh=sign[key]=lerp(sign[key]==null?-60:sign[key],0,1-Q.exp(-dt*12)),yy=Q.max(IT+(news[0]?144:98),Q.min(Y(camY+190),gy-165*s))+hh*3,ur=clamp(q,0,1);g.save();g.translate(sx,yy);g.rotate(Q.sin(T*(ur>.7?22:5))*(ur>.7?.09:.05));g.strokeStyle='rgba(40,30,40,.6)';g.lineWidth=1.5;path(g,[-12,-22,-9,-yy]);g.moveTo(12,-22);g.lineTo(9,-yy);g.stroke();board(g,-25,-24,50,48,ur>.7?'#f0a070':'#f3dfb4');g.save();g.scale(1.45,1.45);ICON[k](g);g.restore();g.lineWidth=4.5;g.strokeStyle='#d6503f';g.beginPath();g.arc(0,0,30,-Q.PI/2,-Q.PI/2+TAU*(1-ur));g.stroke();g.restore()}for(const k in sign)if(!sg.some(q=>q[0]===k))delete sign[k];
 /* what they say */for(const b of says){b.t+=dt;const p=S.f[b.i];if(!p||p.st==='gone')continue;const z=Q.min(1,b.t*7)*Q.min(1,(b.l-b.t)*7),x=clamp(X(p.x)+(b.i-2)*9*s,34,W-34),top=Q.max(IT+66,Y((S.u.st==='held'?UV.y+30:p.h+gh2(p.x)+30)))-20*s,ww=b.to!=null?64:40;if(z<=0)continue;g.save();g.translate(x,top);g.scale(z,z);g.fillStyle='#fffaf0';g.strokeStyle='#3a2014';g.lineWidth=2;rr(g,-ww/2,-20,ww,38,12);g.fill();g.stroke();path(g,[-5,17,clamp(X(p.x)-x,-22,22),32,7,17]);g.fill();g.beginPath();g.moveTo(-6,18);g.lineTo(clamp(X(p.x)-x,-22,22),32);g.lineTo(7,18);g.stroke();if(b.to!=null){g.save();g.translate(-14,-1);g.scale(1.25,1.25);ICON[b.icon](g);g.restore();const q=S.f[b.to];g.save();g.translate(15,2);g.scale(1.15,1.15);lay1(g,headOf(q.id,0,DPR*1.3));face(g,q.id,TOY[q.id].r,0,0);g.restore()}else{g.scale(1.4,1.4);ICON[b.icon](g)}g.restore()}says=says.filter(b=>b.t<b.l);
 for(const p of pops){p.t+=dt;const q=p.t/1;if(q>=1)continue;g.globalAlpha=Q.min(1,(1-q)*3);g.font=font(p.big?24:18,800);g.textAlign='center';g.lineJoin='round';g.lineWidth=4.5;g.strokeStyle='#3a2014';g.strokeText(p.txt,clamp(X(p.x),30,W-30),Y(p.y)-q*34);g.fillStyle=p.c||'#ffe08a';g.fillText(p.txt,clamp(X(p.x),30,W-30),Y(p.y)-q*34)}g.globalAlpha=1;pops=pops.filter(p=>p.t<1);
 if(news[0]){const b=news[0];b.t+=dt*(news.length>1?1.7:1);const z=Q.min(1,b.t*5)*Q.min(1,(b.l-b.t)*5);if(z>0){g.font=font(17,800);const w1=g.measureText(b.txt).width;g.font=font(15,600);const w2=b.sub?g.measureText(b.sub).width:0,ww=Q.min(W-20,Q.max(w1,w2)+34),hh=b.sub?52:36,yy=IT+60-(b.t<.5?1-z:0)*12;g.globalAlpha=z;board(g,W/2-ww/2,yy,ww,hh,'#f7ead0');g.fillStyle='#3a2014';g.textAlign='center';g.font=font(17,800);g.fillText(b.txt,W/2,yy+(b.sub?17:19),ww-16);if(b.sub){g.font=font(15,600);g.fillText(b.sub,W/2,yy+37,ww-16)}g.globalAlpha=1}if(b.t>=b.l)news.shift()}
 heads(g,S,dt)}
const sign={},HP=[];
/* back from somewhere else: everything stands still, and says so */function waiting(g){const t='Press to walk on',w=196,y=IT+62;board(g,W/2-w/2,y,w,38,'#f7ead0');g.fillStyle='#3a2014';g.textAlign='center';g.textBaseline='middle';g.font=font(18,800);g.fillText(t,W/2,y+20)}
function heads(g,S,dt){if(S.sun)return;for(let i=0;i<TK.n;i++){const p=S.f[i],[x,y]=TK.at[i],r=TK.r,o=HP[i]||(HP[i]={w:0,z:0});o.w=lerp(o.w,p.wet,1-Q.exp(-dt*8));o.z=Q.max(0,o.z-dt*5);const me=S.u.me===i&&!S.boat,out=p.c<.45&&!S.over,rest=S.boat?clamp(S.boat.rest[i]/2.6,0,1):0;g.save();g.translate(x+(p.shock>0?Q.sin(T*50)*2.5:0),y);const k=1-o.z*.1+(me?.04:0);g.scale(k,k);
  g.fillStyle='rgba(10,14,26,.35)';g.beginPath();g.arc(0,2.5,r+1,0,TAU);g.fill();ball(g,0,0,r,me?'#f0c463':'#d8b282');g.fillStyle=p.soak?'#a9bcc4':'#f6ead0';g.beginPath();g.arc(0,0,r-4,0,TAU);g.fill();g.save();g.clip();g.save();g.translate(0,r*.24);const z=r/15.5;g.scale(z,z);lay1(g,headOf(p.id,wetOf(p.wet),z*DPR));face(g,p.id,TOY[p.id].r,p.soak?4:p.shock>0?2:out?5:me?1:0,0,0);g.restore();/* the water in it */if(o.w>.01){const yy=r-4-(r*2-8)*o.w;g.fillStyle=p.soak?'rgba(66,130,175,.34)':'rgba(70,160,210,.36)';g.beginPath();g.moveTo(-r,r);for(let q=-r;q<=r;q+=6)g.lineTo(q,yy+Q.sin(q*.2+T*4+i)*1.6);g.lineTo(r,r);g.fill();g.strokeStyle='rgba(240,252,255,.95)';g.lineWidth=2;g.beginPath();for(let q=-r;q<=r;q+=6)g[q===-r?'moveTo':'lineTo'](q,yy+Q.sin(q*.2+T*4+i)*1.6);g.stroke()}g.restore();
  if(rest>0){g.fillStyle='rgba(30,30,46,.45)';g.beginPath();g.moveTo(0,0);g.arc(0,0,r-3,-Q.PI/2,-Q.PI/2+TAU*rest);g.fill()}
  if(me){g.strokeStyle='#d6503f';g.lineWidth=3.5;g.beginPath();g.arc(0,0,r-1.5,0,TAU);g.stroke();if(S.low||S.sq>.02){g.strokeStyle=S.sq>.75?'#d6503f':'#fff3d0';g.lineWidth=5;g.beginPath();g.arc(0,0,r+5,-Q.PI/2,-Q.PI/2+TAU*(1-S.sq));g.stroke()}g.save();g.translate(0,-r-1);canopy(g,S.um,15);g.restore()}else if(out&&!S.boat){const a=(T*1.6+i*.3)%1;g.globalAlpha=1-a;for(const q of[-.5,.1,.6]){g.save();g.translate(q*r,-r*.9+a*13+Q.abs(q)*5);g.scale(.55,.55);ICON.drop(g);g.restore()}g.globalAlpha=1}
  if(two===i){dot(g,r*.7,r*.7,10,'#33558f');g.fillStyle='#fff';g.font=font(14,800);g.textAlign='center';g.textBaseline='middle';g.fillText('2',r*.7,r*.7+.5)}g.restore()}}
/* a wooden hand that shows how, once */
/* a slide, not a tap: a track with an arrow, and the hand going along it */function slid(g,x,y,q){const a=W/2-80,b=W/2+92;g.save();g.lineCap=g.lineJoin='round';for(const[c,w]of[['rgba(40,24,16,.55)',15],['#fff3d0',8]]){g.strokeStyle=c;g.lineWidth=w;path(g,[a,y,b,y]);g.moveTo(b-15,y-15);g.lineTo(b,y);g.lineTo(b-15,y+15);g.stroke()}g.strokeStyle='#d6503f';g.lineWidth=8;path(g,[a,y,Q.max(a,x),y]);g.stroke();g.restore();hand(g,x,y+3,q>0&&q<1?.5:0)}
function hand(g,x,y,press){g.save();g.translate(x,y);g.scale(1-press*.1,1-press*.1);if(press>.5){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.beginPath();g.arc(0,0,20+((T*2)%1)*10,0,TAU);g.stroke()}g.rotate(-.25);const f=(c,o)=>{g.fillStyle=c;g.beginPath();g.moveTo(-6+o,2);g.quadraticCurveTo(-6+o,-5,0+o,-5);g.quadraticCurveTo(6+o,-5,6+o,2);g.lineTo(6+o,18);g.quadraticCurveTo(24+o,20,24+o,32);g.quadraticCurveTo(24+o,50,10+o,52);g.lineTo(-2+o,52);g.quadraticCurveTo(-10+o,46,-17+o,32);g.quadraticCurveTo(-16+o,24,-6+o,30);g.closePath();g.fill()};f('#4a2a18',2.5);f('#f0c79c',0);g.strokeStyle='#4a2a18';g.lineWidth=2.2;g.stroke();g.globalAlpha=.25;grain(g,-6,0,26,48,6,'#4a2410');g.restore();g.globalAlpha=1}

/* ---------- sound, made here: wood, water and a small wind-up tune */
let AC=null,OUT=null,MUS=null,RN=null,mNext=0,mStep=0;const live=()=>AC&&!B.mute&&!DM&&AC.state==='running';
function wake(){if(DM)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=B.mute?0:.8;OUT.connect(c);MUS=AC.createGain();MUS.gain.value=.34;MUS.connect(OUT);const n=AC.createBufferSource();n.buffer=nb();n.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=.4;RN=AC.createGain();RN.gain.value=0;n.connect(f);f.connect(RN);RN.connect(OUT);n.start()}if(AC.state==='suspended'&&!hidden)AC.resume()}catch(e){AC=null}}
let NB=null;function nb(){if(!NB){NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Q.random()*2-1}return NB}
function tone(f,t=.2,o={}){if(!live())return;const a=AC.currentTime+(o.at||0),n=AC.createOscillator(),g=AC.createGain();n.type=o.w||'triangle';n.frequency.setValueAtTime(f,a);if(o.to)n.frequency.exponentialRampToValueAtTime(o.to,a+t);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(o.v||.2,a+.006);g.gain.exponentialRampToValueAtTime(.0008,a+t);n.connect(g);g.connect(o.out||OUT);n.start(a);n.stop(a+t+.03)}
function noise1(t=.2,o={}){if(!live())return;const a=AC.currentTime+(o.at||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nb();n.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||900,a);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,a+t);f.Q.value=o.q||.8;g.gain.setValueAtTime(o.v||.2,a);g.gain.exponentialRampToValueAtTime(.0008,a+t);n.connect(f);f.connect(g);g.connect(OUT);n.start(a,Q.random());n.stop(a+t+.03)}
const hzn=n=>261.63*Q.pow(2,n/12),knock=(f=520,v=.22,at=0)=>{tone(f,.07,{w:'sine',v,at,to:f*.7});tone(f*2.7,.035,{v:v*.35,at})};
/* each friend has a small voice: two knocks of their own */
const VOICE={bo:[330,390],tilda:[620,760],otto:[190,170],plum:[440,560],ned:[350,300],pim:[880,1040],juno:[520,700],ada:[700,540],walt:[150,190]};
const voice=(id,up)=>{const v=VOICE[id]||[400,450],a=up?v[1]:v[0],b=up?v[0]:v[1];tone(a,.11,{w:'square',v:.045,to:b});tone(b,.13,{w:'square',v:.045,at:.11,to:a*(up?1.3:.8)})};
const SND={toss:()=>{noise1(.22,{f:500,to:1900,v:.16});tone(300,.18,{to:620,w:'sine',v:.12})},grab:n=>{knock(420+n*60,.3);tone(hzn(7+n*2),.2,{v:.1,at:.02})},hug:()=>{noise1(.16,{f:500,v:.16});knock(240,.2)},burst:()=>{tone(200,.25,{to:760,w:'square',v:.07});for(let i=0;i<5;i++)knock(300+i*90,.2,.05+i*.04)},splash:n=>{noise1(.55,{f:900,to:300,v:.4});noise1(.3,{f:3200,v:.16,at:.04})},gush:()=>noise1(.5,{f:600,to:1100,v:.13}),but:n=>{tone(hzn(12+[0,2,4,7,9,12][n%6]),.2,{v:.14});knock(900,.1)},
 horn:()=>{for(const a of[0,.2])for(const f of[294,370])tone(f,.15,{w:'sawtooth',v:.05,at:a})},honk:()=>{tone(310,.16,{w:'sawtooth',v:.1,to:240});tone(330,.2,{w:'sawtooth',v:.1,to:220,at:.2})},flat:()=>{tone(330,.35,{w:'sawtooth',v:.07,to:90});knock(140,.35,.05)},flip:()=>{noise1(.2,{f:900,to:2800,v:.3});tone(170,.25,{to:520,v:.2})},right:()=>{knock(500,.3);tone(520,.2,{to:780,w:'sine',v:.16})},wind:()=>noise1(1.3,{f:300,to:900,v:.12,q:2}),blow:()=>noise1(1.9,{f:1000,to:420,v:.3,q:1.6}),hail:()=>{for(let i=0;i<22;i++)knock(700+Q.random()*900,.09,i*.12+Q.random()*.06)},bonk:()=>{knock(640,.3);tone(900,.2,{to:420,w:'sine',v:.08})},bell:()=>{for(const a of[0,.16,.32]){tone(1180,.5,{w:'sine',v:.14,at:a});tone(2480,.25,{w:'sine',v:.05,at:a})}},
 creak:()=>{tone(190,.5,{to:280,w:'sawtooth',v:.04});tone(210,.4,{to:150,w:'sawtooth',v:.03,at:.4})},dog:()=>{tone(420,.08,{to:640,w:'square',v:.06});tone(440,.09,{to:700,w:'square',v:.06,at:.16})},soak:()=>{tone(420,.5,{to:130,w:'sine',v:.2});noise1(.2,{f:500,v:.16})},dry:()=>{[0,4,7].forEach((n,i)=>tone(hzn(n+7),.24,{at:i*.07,v:.13}))},mom:()=>{[7,12,16].forEach((n,i)=>tone(hzn(n),.34,{at:i*.08,v:.12,w:'sine'}))},win:()=>{[0,4,7,12,11,12,16,19].forEach((n,i)=>{tone(hzn(n),.34,{at:i*.11,v:.16});knock(300,.08,i*.11)})},lose:()=>{[7,5,3,2,0].forEach((n,i)=>tone(hzn(n-5),.34,{at:i*.18,v:.15}));tone(70,.5,{to:48,w:'sine',v:.3,at:.95})},tap:()=>knock(560,.16),no:()=>knock(150,.2),buy:()=>{knock(700,.2);tone(988,.1,{v:.12});tone(1319,.3,{v:.13,at:.08})},tip:()=>{noise1(.7,{f:700,to:240,v:.45});tone(300,.6,{to:70,w:'sine',v:.2})},in:()=>{knock(260,.24);tone(hzn(12),.16,{v:.1})},boat:()=>{[0,5,9,12].forEach((n,i)=>tone(hzn(n),.3,{at:i*.09,v:.14,w:'sine'}))},step:k=>knock(k?210:180,.035),sun:()=>{[0,4,7,11,14,19].forEach((n,i)=>tone(hzn(n+5),1.3,{at:i*.16,v:.1,w:'sine'}))}};
/* plucked wood in a walking rhythm; each part of town has its own turn of it */
const TUNE=[[0,4,7,4,9,7,4,2,0,2,4,7,5,4,2,-1],[7,9,11,7,4,2,0,2,4,4,7,11,9,7,4,2],[0,3,7,10,7,3,5,3,0,-2,0,3,5,7,3,0],[4,7,9,12,9,7,9,4,2,4,7,9,7,4,2,0],[0,3,5,7,8,7,5,3,2,3,5,2,0,-1,0,3],[7,12,11,7,9,4,5,4,2,5,9,7,4,2,0,-1]],BASS=[0,0,-3,-3,-7,-7,-5,-5];
function music(){if(RN&&AC)RN.gain.setTargetAtTime(live()&&cur&&!cur.over&&!page&&!frozen?.012+cur.rain*.35:0,AC.currentTime,.3);if(!live()||!cur||page||frozen||hidden)return;const now=AC.currentTime;if(mNext<now-.5)mNext=now+.1;const S=cur,p=S.Q.p,bt=S.sun?.3:.235-p*.005-(S.hail||S.gust?.02:0),key=[0,2,-3,5,-2,0][p];while(mNext<now+.2){const at=mNext-now,i=mStep%16,bar=Q.floor(mStep/16),o={at,out:MUS};if(i%4===0)tone(hzn(BASS[Q.floor(mStep/8)%8]-24+key),.3,{...o,v:.34});if(i%4===2){tone(hzn(-8+key+BASS[Q.floor(mStep/8)%8]),.07,{...o,v:.1,w:'square'})}const n=TUNE[p][(i+(bar%2?8:0))%16];if((mStep*5+bar*3)%7&&(bar%4!==3||i<9)){tone(hzn(n+key+(bar%4===2?12:0)),.17,{...o,v:.2,w:'sine'});tone(hzn(n+key+12),.05,{...o,v:.07})}mNext+=i%2?bt*.86:bt*1.14;mStep++}}

/* ---------- state, and what happens on the page */
const KEY='five-people-one-umbrella-1';let B=blank(),page='',frozen=false,hidden=false,DM=null,raf=0,last=0,acc=0,rate=1,idle=0,out=null,sent=[],wv=0,hv=0,teach='',two=-1,keys={},streak=0,endT=0,fin=null,butN=0;
try{const q=localStorage.getItem(KEY);if(q)B=mend(JSON.parse(q))}catch(e){B=blank()}
function save(){if(DM)return;try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}}
const send=(k,v,p=0)=>sent.push([p,k,v]);
let bv=0;const walkV=v=>{v=clamp(Q.round(v),-10,10);if(v!==wv){wv=v;send('v',v)}},holdV=v=>{if(v!==hv){hv=v;send('hold',v)}};
function begin(i,street,five){fin=null;curI=i;const q=street||STREET[clamp(i,0,23)];cur=start({street:q,five:five||B.five,um:B.um,seed:(Date.now()^Q.random()*1e9)|0,ease:clamp(B.lost*.34,0,1),safe:i===0&&!B.best[0]?2.5:1.2});cur.fresh=1;sent=[];wv=hv=0;acc=0;streak=0;endT=0;idle=0;bits=[];pops=[];says=[];news=[];teach='';for(const k in HP)delete HP[k];frozen=false;layout();shut();if(two>=0){two=Q.min(two,cur.f.length-1);send('seat',two,1)}
 if(!DM&&(i!==0||B.best[0]||street))tell1(q.n,i>=0?PART[q.p].n+'. '+DARE[q.d]+'.':DARE[q.d]+'.',2.6);mNext=0}
const near=(S,i,icon,to)=>{if(i>=0&&S.f[i])say(i,icon,to==null?{}:{to})};
const other=(S,i)=>{const a=S.f.filter(p=>p.i!==i&&p.st==='ok');return a.length?a[Q.floor(Q.random()*a.length)].i:-1};
/* somebody did this, and somebody else says so */
function blame(S,icon,who){const i=other(S,who);if(i>=0){say(i,icon,{to:who});voice(S.f[i].id,0)}}
function heard(S){for(const e of S.ev){const x=e.x==null?S.cx:e.x,y0=gh2(x);switch(e.e){
 case'throw':SND.toss();puff('drop',S.f[e.from].x,S.f[e.from].h+20+y0,8,{v:120,up:1});break;
 case'catch':streak++;SND.grab(Q.min(streak%8,7));UV.sq=1;if(HP[e.i])HP[e.i].z=1;puff('drop',x,S.f[e.i].h+26+y0,7,{v:110,up:1});if(Q.random()<.25)voice(S.f[e.i].id,1);break;
 case'huddle':SND.hug();UV.sq=.7;if(Q.random()<.3)voice(pick2(S.f).id,1);break;
 case'burst':SND.burst();shake=.6;puff('curl',x,30+y0,16,{v:190,up:1,c:['#e8c48a','#d6503f','#f6ead0'],l:.9,r:4});{const f=S.f.find(p=>p.st==='foot');if(f){say(f.i,'foot');blame(S,'foot',S.u.h)}}break;
 case'wetter':if(e.i>=0&&Q.random()<.6){say(e.i,'um');voice(S.f[e.i].id,0)}break;
 case'soak':SND.soak();puff('drop',x,40+y0,16,{v:130,up:1});if(e.i>=0){const w=S.u.h;if(w>=0&&w!==e.i)say(e.i,'drop',{to:w});else say(e.i,'drop');shake=.4}break;case'dried':SND.dry();puff('steam',x,40+y0,8,{v:30,g:-30,l:1.2,r:5,c:['#fff6e0']});break;
 case'but':SND.but(butN++);puff('dot',x,14+y0,5,{v:90,up:1,c:['#ffe08a']});pops.push({txt:'+1',x,y:26+y0,t:.2});break;
 case'pat':SND.dog();say(S.f.findIndex(p=>p.st==='dog'),'dog',{l:2.4});break;case'dog':SND.dog();SND.dry();pops.push({txt:'+3',x,y:50+y0,t:0,big:1});puff('dot',x,30+y0,10,{v:120,up:1,c:['#ffe08a','#d6503f']});break;case'dogleft':SND.dog();say(S.f.findIndex(p=>p.id==='bo'),'dog');break;
 case'gush':SND.gush();break;case'horn':SND.horn();break;case'splash':SND.splash();shake=e.n?.8:.3;for(let i=-3;i<4;i++)puff('drop',x+i*19,4+y0,7,{v:260,up:1,r:3.4,l:1});if(e.n>1){const a=S.f.filter(p=>p.shock>0);if(a[0])say(a[0].i,'bus')}else if(!e.n){pops.push({txt:'Dry!',x:S.cx,y:120+y0,t:0,big:1,c:'#fff'});SND.right()}break;
 case'roof':SND.hug();break;case'creak':SND.creak();break;case'dump':SND.splash();shake=.6;for(let i=-3;i<4;i++)puff('drop',x+i*18,100+y0,6,{v:60,r:3.6,l:1});if(e.n)blame(S,'drop',S.u.me);break;
 case'wind':SND.wind();for(let i=0;i<8;i++)bits.push({k:'leaf',x:x+190+i*26,y:30+y0+Q.random()*130,vx:-190-Q.random()*90,vy:10,g:20,t:0,l:2,r:3,c:['#c98a3c','#4f8a5f','#d6503f'][i%3],a:i});break;case'blow':SND.blow();break;case'flip':SND.flip();shake=.5;near(S,S.u.h,'um');break;case'popback':SND.right();UV.sq=1;puff('drop',x,80+y0,10,{v:150,up:1});break;case'float':near(S,e.i,'wind');voice(S.f[e.i].id,1);break;case'drop':SND.flat();break;
 case'cloud':SND.creak();break;case'hail':SND.hail();break;case'bonk':SND.bonk();puff('dot',x,(e.y||50)+y0,3,{v:110,up:1,c:['#eef7fb']});break;
 case'honk':SND.honk();break;case'lunge':SND.toss();break;case'gotit':SND.honk();shake=.4;puff('feather',x,40+y0,8,{v:90,g:30,l:1.4,r:3,c:['#f4f0e6']});blame(S,'goose',S.u.me);break;case'flat':SND.flat();puff('feather',x,20+y0,12,{v:120,g:40,l:1.5,r:3,c:['#f4f0e6']});if(e.n)pops.push({txt:'+'+e.n,x,y:60+y0,t:0,big:1});break;case'giveback':SND.honk();break;
 case'join':SND.in();{const k=S.f.findIndex(p=>p.id==='plum');if(e.by&&k>=0){say(k,'heart');voice('plum',1);if(S.f.some(p=>p.id==='ned'))say(S.f.findIndex(p=>p.id==='ned'),'heart',{to:k})}}break;case'thanks':pops.push({txt:'+'+e.n,x:S.cx,y:110+y0,t:0,big:1});if(e.k==='wed'){SND.win();puff('curl',x,60+y0,40,{v:260,up:1,c:['#fff','#f6b9c2','#ffe08a'],l:1.6,r:4})}else SND.dry();break;
 case'bell':SND.bell();break;case'doors':SND.bell();break;case'ride':SND.horn();break;case'hop':SND.step(1);break;case'pud':SND.splash();puff('drop',x,3+y0,14,{v:200,up:1,r:3});blame(S,'drop',S.f.findIndex(p=>p.id==='juno'));break;case'arms':voice('ada',1);break;case'warm':SND.dry();say(other(S,-1),'roll');break;
 case'boat':/* the hand starts afresh: a walk is not a lean */bv=keys[1]||keys[-1]?0:wv;wv=0;for(const p of PT.values()){p.b=1;p.x0=p.x;p.v0=0}SND.boat();puff('drop',x+30,6,20,{v:180,up:1,r:3});teachBoat=0;break;case'ashore':wv=0;for(const p of PT.values()){p.b=0;p.x0=p.x;p.v0=bv}walkV(keys[1]||keys[-1]?((keys[1]||0)-(keys[-1]||0))*10:bv);if(keys.pr)send('v',10,1);SND.dry();puff('drop',x+30,10,14,{v:160,up:1});break;case'bail':SND.toss();puff('drop',x,30,12,{v:200,up:1,r:3.2});break;case'wave':SND.gush();break;case'slop':SND.gush();puff('drop',x,16,8,{v:110,up:1,r:3});break;case'bump':SND.bonk();SND.bonk();shake=.8;puff('curl',x,80,12,{v:150,c:['#e8c48a']});break;case'under':SND.right();break;case'tip':SND.tip();shake=1;puff('drop',x,20,34,{v:260,up:1,r:4,l:1.1});break;
 case'mom':if(!B.mom[e.k]&&!DM){SND.mom();tell1(MOM[e.k][0],MOM[e.k][1],2.3)}break;
 case'inside':SND.in();puff('dot',x,40+y0,10,{v:120,up:1,c:e.dry?['#ffe08a','#fff']:['#8fbccb']});pops.push({txt:e.dry?'Dry':'Squelch',x:S.L-20,y:80+y0+(S.f.filter(p=>p.st==='gone').length%2)*22,t:0,c:e.dry?'#ffe08a':'#bfe6f4'});break;
 case'over':holdV(0);if(e.won)SND.win();else{SND.lose();for(const p of S.f)p.i%2||voice(p.id,0)}break}}S.ev.length=0}
const pick2=a=>a[Q.floor(Q.random()*a.length)];let teachBoat=0;

/* ---- pages */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},put=(p,...a)=>{for(const x of a)if(x)p.append(x);return p};
const btn=(txt,f,c='',lab)=>{const b=el('button',c,txt);b.type='button';if(lab)b.setAttribute('aria-label',lab);b.addEventListener('click',()=>{if(DM)return;wake();SND.tap();f()});return b};
const pic=(w,h,f)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';c.setAttribute('aria-hidden','true');const g=c.getContext('2d');g.scale(2,2);f(g);return c};
const headPic=(id,px,wet=0,dark)=>pic(px,px,g=>{g.translate(px/2,px*.6);g.scale(px/38,px/38);lay1(g,headOf(id,wetOf(wet),px/19));face(g,id,TOY[id].r,wet>=1?4:1,0);if(dark){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#8a6a48';g.fillRect(0,0,px*2,px*2)}}),umPic=(um,px,dark)=>pic(px,px,g=>{g.translate(px/2,px*.42);g.scale(px/112,px/112);stick(g,um,48);canopy(g,um,um==='golf'||um==='paper'?54:um==='frill'?38:45);if(dark){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#8a6a48';g.fillRect(0,0,px*2,px*2)}});
const coin=()=>pic(20,20,g=>{g.translate(10,10);g.scale(1.35,1.35);PROP.but(g,0,'#e9c25a')});
function shut(){page='';$('page').hidden=true;$('page').textContent=''}
function open(name,build){page=name;const P=$('page');P.textContent='';P.hidden=false;const c=el('section','card '+name+(H-IT-IB<520?' short':''));build(c);P.append(c);fit()}
function fit(){const P=$('page'),c=P.firstChild;if(!c)return;P.style.top=IT+(W>700?16:62)+'px';P.style.bottom=Q.max(IB,8)+48+'px';c.style.transform='';const z=Q.min(W>900&&H>850?1.25:1,P.clientHeight/c.offsetHeight);if(z!==1)c.style.transform='scale('+z.toFixed(3)+')'}
const can=()=>UID.some(k=>!B.ums.includes(k)&&UM[k].at<=B.at&&UM[k].cost<=B.but);
function nav(back){const n=el('nav');const u=btn('Umbrellas',()=>rack(back));if(can())u.className='dotted';return put(n,btn('Friends',()=>folk(back)),u,btn('Album',()=>album(back)),btn('Town',()=>town(back)))}
const onward=()=>{if(curI<0&&cur&&cur.Q.storm){stormGo(cur.Q.storm);return}if(out&&out.won&&B.at<24||!out)begin(Q.min(B.at,23));else if(out&&!out.won)begin(curI);else town(ended)};
function ended(){const S=cur,o=out,n=S.f.length;open('end',c=>{put(c,el('h2','',o.won?(o.dry===n?(n>5?'All nine dry':'All five dry'):o.dry===n-1?'One damp friend':'Dry enough'):'They voted to turn back'),el('p','sub',S.Q.n));
 const r=el('div','faces'+(n>5?' nine':''));for(const p of S.f){const d=el('div',p.soak?'wet':'dry');put(d,headPic(p.id,n>5?44:56,p.soak?1:p.wet*.9),el('b','',p.soak?'Soaked':'Dry'));r.append(d)}c.append(r);
 if(o.won){c.append(el('p','dare'+(o.dare?' on':''),(o.dare?'✓ ':'○ ')+DARE[S.Q.d]))}else c.append(el('p','next','Most of them were soaked. The clouds have been spoken to: a little less rain next time.'));
 put(c,put(el('div','sum'),coin(),el('b','','+'+o.but),el('span','',B.but+' buttons in the jar')));
 if(o.join)put(c,put(el('div','joins'),headPic(o.join,58),put(el('div'),el('b','',FR[o.join].n+' can come along now'),el('p','',FR[o.join].hab))));else if(o.mom.length)c.append(el('p','next','New in the album: '+o.mom.slice(0,3).map(k=>MOM[k][0].toLowerCase()).join(', ')+(o.mom.length>3?' and '+(o.mom.length-3)+' more':'')));
 const nq=STREET[B.at],np=o.won&&o.first&&nq&&nq.p!==S.Q.p;if(np)c.append(el('p','next','Next: '+PART[nq.p].n+'. '+PART[nq.p].sub));
 put(c,btn(o.won?(curI<0?'Another storm':B.at<24?'Next street':'Pick a street'):'Try again',onward,'main'),nav(ended))})}
/* a tap on the board at the top: stand still for a moment */
function halt(){const S=cur;if(!S||S.over||page||fin||DM)return;holdV(0);open('halt',c=>put(c,el('h2','','Under a doorway'),el('p','sub',S.Q.n+'. '+DARE[S.Q.d]+'.'),el('p','next','What you change now counts from the next street.'),btn('Walk on',()=>{shut();frozen=false},'main'),btn('Start this street again',()=>curI<0?begin(-1,S.Q,FID.slice()):begin(curI)),two>=0?btn('Second player goes home',()=>{send('seat',-1,1);two=-1;shut()}):null,nav(()=>{page='';halt()})))}
function folk(back,sel){open('folk',c=>{put(c,el('h2','','Who is walking?'),el('p','sub','Five at a time. They are played by the computer.'+(W>900?' For a second person, press P on the street.':'')));const gr=el('div','grid'),info=el('div','info');let pickd=B.five.slice(),cs=sel||B.five[0];
 const draw=()=>{gr.textContent='';for(const id of FID){const ok=FR[id].at<=B.at,on=pickd.includes(id),b=btn('',()=>{cs=id;draw();say1()},'tile'+(on?' on':'')+(id===cs?' sel':''),ok?FR[id].n+(on?', coming':''):'Not met yet');put(b,headPic(id,46,0,!ok),el('span','',ok?(on?'✓ ':'')+FR[id].n:'Street '+FR[id].at));gr.append(b)}},say1=()=>{info.textContent='';const ok=FR[cs].at<=B.at,f=FR[cs];put(info,put(el('div'),el('b','',ok?f.n:'Somebody else'),el('p','',ok?f.hab:'Still at home. Walks with you after street '+f.at+'.'),ok?el('p','good',f.use):null));if(ok){const on=pickd.includes(cs);const b=btn(on?'Coming':'Bring',()=>{if(on)return;const i=pickd.indexOf(drop1);pickd[i<0?4:i]=cs;drop1=cs;B.five=pickd.slice();save();draw();say1()},on?'done':'main');info.append(b);if(!on){const a=el('p','swap','in place of');const sw=btn(FR[drop1].n,()=>{drop1=pickd[(pickd.indexOf(drop1)+1)%5];say1()},'mini','In place of '+FR[drop1].n+'. Press to change');info.append(put(el('div','line'),a,sw))}}};let drop1=pickd[4];draw();say1();put(c,gr,info,btn('Back',back,'main'))})}
function rack(back,sel){open('rack',c=>{put(c,el('h2','','Lost property'),el('p','sub',B.but+' buttons in the jar'));const gr=el('div','grid four'),info=el('div','info');let cs=sel||B.um;const draw=()=>{gr.textContent='';for(const k of UID){const own=B.ums.includes(k),ok=own||UM[k].at<=B.at,b=btn('',()=>{cs=k;draw();say1()},'tile'+(B.um===k?' on':'')+(k===cs?' sel':''),ok?UM[k].n:'Not handed in yet');put(b,umPic(k,48,!ok),el('span','',B.um===k?'✓':own?'Yours':ok?String(UM[k].cost):'?'));gr.append(b)}},say1=()=>{info.textContent='';const u=UM[cs],own=B.ums.includes(cs),ok=own||u.at<=B.at;put(info,put(el('div'),el('b','',ok?u.n:'Not handed in yet'),el('p','',ok?u.say:'Somebody will find it after street '+u.at+'.')));if(ok){const b=own?btn(B.um===cs?'Taken':'Take it',()=>{B.um=cs;save();rack(back,cs)},B.um===cs?'done':'main'):btn(u.cost+' buttons',()=>{if(B.but<u.cost)return SND.no();B.but-=u.cost;B.ums.push(cs);B.um=cs;save();SND.buy();rack(back,cs)},'main');if(!own)b.disabled=B.but<u.cost;info.append(b)}};draw();say1();put(c,gr,info,btn('Back',back,'main'))})}
function turner(c,n,at,draw){let p=clamp(at||0,0,n-1);const box=el('div','leaf'),bar=el('div','bar'),lab=el('span'),L=btn('‹',()=>go(-1),'arrow','Back a page'),R=btn('›',()=>go(1),'arrow','Next page'),show=()=>{box.textContent='';draw(box,p);lab.textContent=(p+1)+' / '+n;L.disabled=!p;R.disabled=p===n-1},go=d=>{p=clamp(p+d,0,n-1);show()};let x0=null,y0=0;box.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});box.addEventListener('pointerup',e=>{if(x0!=null&&Q.abs(e.clientX-x0)>44&&Q.abs(e.clientX-x0)>Q.abs(e.clientY-y0)*1.4)go(e.clientX<x0?1:-1);x0=null});box.addEventListener('pointercancel',()=>x0=null);put(c,box,put(bar,L,lab,R));show()}
function album(back){open('album',c=>{const have=MID.filter(k=>B.mom[k]),all=have.concat(MID.filter(k=>!B.mom[k])),per=c.classList.contains('short')?4:5;put(c,el('h2','','What went wrong'),el('p','sub',have.length+' of '+MID.length+' so far. Some of it went right.'));turner(c,Q.ceil(all.length/per),0,(b,p)=>{for(let i=0;i<per;i++){const k=all[p*per+i],d=el('div','entry'+(k&&B.mom[k]?'':' no'));if(k)put(d,el('b','',B.mom[k]?MOM[k][0]:'Not yet'),el('span','',B.mom[k]?MOM[k][1]:'It will.'));b.append(d)}});c.append(btn('Back',back,'main'))})}
const bitn=v=>v&7;
function town(back){open('town',c=>{const won=Object.values(B.best).reduce((a,v)=>a+bitn(v),0);put(c,el('h2','','The way home'),el('p','sub',Q.min(B.at,24)+' of 24 streets. '+won+' dry arrivals.'));const n=B.fin?7:6,at=B.fin&&B.at>=24?6:STREET[Q.min(B.at,23)].p;turner(c,n,at,(b,p)=>{if(p===6){put(b,el('h3','','Any storm you like'),el('p','sub','All nine friends. Still one umbrella.'));for(let k=1;k<6;k++){const d=B.storm[k],r=btn('',()=>stormGo(k),'street');put(r,el('b','',storm(k,1).n),el('span','',d!=null?'Best: '+d+' dry':''));b.append(r)}return}const open1=STREET.findIndex(q=>q.p===p)<=B.at;put(b,el('h3','',open1?PART[p].n:'Further on'),el('p','sub',open1?PART[p].sub:'It is raining there too.'));STREET.forEach((q,i)=>{if(q.p!==p)return;const ok=i<=B.at&&i<24,v=B.best[i]||0,r=btn('',()=>begin(i),'street');put(r,put(el('div'),el('b','',ok?q.n:'· · ·'),ok?el('p','',(v&8?'✓ ':'')+DARE[q.d]):null),el('span','',v?bitn(v)+' dry':''));r.disabled=!ok;b.append(r)})});if(back)c.append(btn('Back',back,'main'))})}
const stormGo=k=>begin(-1,storm(k,(Date.now()&0xffffff)+k),FID.slice());

/* ---- home at last. Everybody dry, or nobody */
function theEnd(was){const S=cur,all=was==null?S.f.every(p=>!p.soak):was;fin={t:0,ph:0,all,tug:0};B.fin=Q.max(B.fin,1);save();shut();const keep=S.f.map(p=>({wet:p.wet,soak:p.soak}));cur=start({street:STREET[23],five:B.five,um:B.um,seed:3});cur.f.forEach((p,i)=>{p.wet=keep[i]?keep[i].wet:0;p.soak=keep[i]?keep[i].soak:0;p.x=cur.L-60+(i-2)*20;p.c=1});cur.u.x=cur.f[2].x;cur.cx=cur.L-60;cur.fresh=1;cur.T=cur.T.filter(t=>t.x<cur.L-500);cur.final=1;wv=hv=0;layout();news=[];says=[]}
function endTick(dt){const f=fin,S=cur,h=S.f[S.u.h];f.t+=dt;for(const p of S.f)p.v=0;
 if(f.ph===0){if(!f.all){/* they fold it, and stand in it together */S.u.st=f.t>1.1?'ground':'held';if(f.t>1.1){S.u.x=h.x+6;S.u.y=6;for(const p of S.f){p.c=0;damp(S,p,dt*.5)}S.ev.length=0}}if(f.t>(f.all?1.6:5)){f.ph=1;f.t=0;SND.sun();S.u.st='held'}}
 else if(f.ph===1){S.sun=Q.min(1,f.t/2.6);for(const p of S.f){p.c=1;if(f.t>1)p.wet=Q.max(0,p.wet-dt*.22)}if(f.t>3.4){f.ph=2;f.t=0;idle=0}}
 else if(f.ph===2){f.pull=Q.max(0,(f.pull||0)-dt*2.4);S.low=f.pull>0;if(f.tug>=4&&f.t>1.4&&!page){f.ph=3;B.fin=2;save();SND.win();puff('curl',S.cx,90,50,{v:300,up:1,c:['#ffe08a','#d6503f','#fff','#5aa7b8'],l:2,r:5});open('fin',c=>put(c,umPic(S.um,96),el('h2','',f.all?'All of them, dry':'All of them, or none'),el('p','',f.all?'Twenty-four streets. The sun is out, the door is open, and it has not rained for a minute and a half.':'Somebody was wet. So they folded the umbrella and stood in it together, all five, until it stopped.'),el('p','','Nobody has let go of the umbrella.'),btn('Put the kettle on',()=>{shut();town(null)},'main')))}}}
function tug(i){const f=fin,S=cur;if(f.ph!==2)return;if(++f.tug<5)f.t=0;f.pull=1;SND.hug();const p=S.f[i]||pick2(S.f);S.u.h=S.u.me=p.i;say(p.i,f.tug%2?'um':'heart');voice(p.id,1);UV.sq=1;puff('dot',p.x,80,8,{v:120,up:1,c:['#ffe08a']})}

/* ---- touch: slide sideways to walk, and they keep walking. Tap a head, or a friend, to throw. Hold to pull everybody in. Never up or down */
const PT=new Map();
function hitWho(x,y){const S=cur;if(!S)return-1;if(!S.sun)for(let i=0;i<TK.n;i++){const[a,b]=TK.at[i];if(Q.hypot(x-a,y-b)<TK.r+5)return i}let best=-1,d=30*s;if(y<gy+14&&y>gy-125*s)for(const p of S.f){if(p.st==='gone')continue;const q=Q.abs(X(p.x)-x);if(q<d){d=q;best=p.i}}return best}
function throwTo(i){const S=cur;if(!S||i<0||S.over)return false;if(S.boat){if(S.boat.rest[i]>0||S.boat.in){SND.no();return false}send('to',i);return true}if(HP[i])HP[i].z=1;const own=S.seats.length>1&&S.u.st==='held'&&S.u.h===two&&two>=0;if(own)i=S.rv;if(S.u.st!=='held'||S.u.h===i){SND.no();return false}send('to',i);B.h.tap=1;teach='';return true}
function down(e){if(e.button>0)return;let ice=frozen,dm=!!DM;if(DM){demoOff();ice=true}wake();idle=0;if(page)return;PT.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),mv:0,v0:wv,ice,dm,held:0});frozen=false;try{cv.setPointerCapture(e.pointerId)}catch(q){}const i=hitWho(e.clientX,e.clientY);if(i>=0&&HP[i])HP[i].z=1}
function move(e){const p=PT.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;const dx=p.x-p.x0,dy=Q.abs(p.y-p.y0),ax=Q.abs(dx);if(!p.mv&&!p.held&&performance.now()-p.t<250&&dy>8&&dy>ax){PT.delete(e.pointerId);if(p.ice)frozen=true;return}if(!p.mv&&ax>9){p.mv=1;p.x0+=sgn(dx)*6;p.b=cur&&cur.boat?1:0}if(p.mv&&cur&&!cur.over){const d=(p.x-p.x0)/(p.b?4.5:5);walkV(p.b?d:p.v0*(sgn(d)===sgn(p.v0)?1:1)+d);if(wv>3)B.h.slide=1}}
function up(e){const p=PT.get(e.pointerId);if(!p)return;PT.delete(e.pointerId);if(p.held)holdV(0);if(p.b)walkV(0);if(p.mv||p.held||performance.now()-p.t>320||p.dm)return;if(fin){tug(hitWho(p.x,p.y));return}if(!cur||cur.over){endT+=1.2;return}if(p.y<IT+56&&p.y0<IT+56){halt();return}const i=hitWho(p.x,p.y);if(i>=0)throwTo(i)}
function cancel(e){const p=PT.get(e.pointerId);if(!p)return;PT.delete(e.pointerId);if(p.ice&&!p.dm)frozen=true;if(p.held)holdV(0);if(p.b)walkV(0);else if(p.mv)walkV(p.v0)}
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());$('page').addEventListener('pointerdown',()=>{if(DM)demoOff()});
function holdTick(){const now=performance.now();for(const p of PT.values())if(!p.held&&!p.mv&&now-p.t>(cur&&cur.boat&&hitWho(p.x,p.y)<0?150:230)){p.held=1;if(cur&&!cur.over&&!fin){holdV(1);B.h.hold=1;if(teach==='hold')teach=''}}if(keys.hold)holdV(1)}
/* keys: arrows or A and D walk, Space holds, 1 to 9 throw. P is the whole keyboard of a second person */
addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(e.ctrlKey||e.metaKey||e.altKey)return;if(k==='m'){if(!e.repeat)setMute(!B.mute);return}if(DM){if(k==='Tab'||k==='Shift')return;demoOff();wake()}if(page){if(k==='Escape'){const b=[...$('page').querySelectorAll('button')].find(b=>b.textContent==='Back'||b.textContent==='Walk on');if(b)b.click()}else if((k==='Enter'||k===' ')&&!(document.activeElement&&document.activeElement.tagName==='BUTTON')&&!e.repeat){const b=$('page').querySelector(':scope>.card>button.main');if(b){e.preventDefault();b.click()}}return}
 const d=k==='ArrowLeft'||k==='a'?-1:k==='ArrowRight'||k==='d'?1:0;if(d){e.preventDefault();wake();frozen=false;idle=0;keys[d]=1;walkV(((keys[1]||0)-(keys[-1]||0))*10);B.h.slide=1}else if(k==='Escape')halt();else if(k===' '){e.preventDefault();if(e.repeat)return;wake();frozen=false;if(fin){tug(-1);return}keys.hold=1;holdV(1);B.h.hold=1;if(teach==='hold')teach=''}else if(k>='1'&&k<='9'&&!e.repeat){wake();frozen=false;if(cur&&+k<=cur.f.length)fin?tug(+k-1):throwTo(+k-1)}else if(k==='p'&&!e.repeat&&cur&&!fin){wake();frozen=false;if(two<0){two=cur.f.length-1;send('seat',two,1);say(two,'yes');tell1('Second player is '+FR[cur.f[two].id].n,'P: tap to grab or give, hold to run',3)}else{keys.p=performance.now();keys.pr=0}}});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key,d=k==='ArrowLeft'||k==='a'?-1:k==='ArrowRight'||k==='d'?1:0;if(d&&keys[d]){delete keys[d];walkV(((keys[1]||0)-(keys[-1]||0))*10)}else if(k===' '&&keys.hold){delete keys.hold;holdV(0)}else if(k==='p'&&keys.p){const S=cur;if(keys.pr)send('v',0,1);else if(S&&!S.over){const u=S.u;send('to',S.boat?two:u.h===two?S.rv===two?(two?0:1):S.rv:two,1)}keys.p=0;keys.pr=0}});
function drawSnd(){const b=$('snd');b.className=B.mute?'off':'';b.setAttribute('aria-pressed',String(!B.mute));b.setAttribute('aria-label',B.mute?'Sound is off':'Sound is on')}
function setMute(m){B.mute=!!m;if(DM)DM.B.mute=B.mute;if(OUT)OUT.gain.value=B.mute?0:.8;drawSnd();save()}
$('halt').addEventListener('click',()=>{wake();halt()});$('snd').addEventListener('click',()=>{wake();setMute(!B.mute);SND.tap()});
function place(){layout();const wide=Q.min(W,760),b=$('snd');b.style.top=IT+10+'px';b.style.right=(W-wide)/2+10+'px';const m=$('halt');m.style.top=IT+10+'px';m.style.right=(W-wide)/2+60+'px';if(page)fit()}

/* ---- the first moments: a hand shows each move once, when it is wanted */
function lesson(g,S,dt){if(DM||page||S.over||fin){if(fin&&fin.ph===2&&!page&&fin.t>1.2)hand(g,X(S.cx),gy-50*s,(T*1.4)%1>.5?1:0);return}idle+=dt;teach='';
 if(!B.h.slide){if(idle>.9&&!PT.size){const q=clamp(((T*.6)%1)*1.5-.2,0,1);slid(g,lerp(W/2-80,W/2+80,q),gy-172*s,q)}return}
 if(S.boat){if(!S.boat.in&&!B.h.boat){const b=S.boat;if(Q.abs(b.a)>.22){const q=clamp(((T*.8)%1)*1.5-.2,0,1),d=-sgn(b.a);hand(g,W/2+d*lerp(-50,60,q),gy+20,1)}else if(b.w>.3){const i=b.rest.findIndex(r=>r<=0);if(i>=0)hand(g,TK.at[i][0]+TK.r*.5,TK.at[i][1]+TK.r*.6,(T*1.6)%1>.5?1:0)}if(b.x>b.T.x+520)B.h.boat=1}return}
 if(!B.h.tap&&S.t>3.2&&S.u.st==='held'){const p=S.f.filter(p=>p.c<.4&&p.st==='ok'&&p.i!==S.u.h).sort((a,b)=>b.wet-a.wet)[0];if(p&&p.wet>.12){teach='tap';hand(g,TK.at[p.i][0]+TK.r*.5,TK.at[p.i][1]+TK.r*.6,(T*1.5)%1>.5?1:0)}return}
 if(!B.h.hold&&B.h.tap&&S.sq<.2){const u=S.T.some(t=>t.k==='bus'&&t.st===1&&t.q>.5&&Q.abs(t.x-S.cx)<80||t.k==='pipe'&&t.on&&Q.abs(t.x-S.cx)<48||t.k==='awn'&&t.st===2&&Q.abs(t.x-S.cx)<t.w)||S.gust&&S.gust.t>S.gust.wn*.5;if(u){teach='hold';hand(g,W/2+10,gy+16,1)}return}
 if(!B.h.stop&&wv>3&&B.h.tap&&curI>12){const t=S.T.find(t=>t.k==='tram'&&(t.st===1||t.st===2)&&Q.abs(t.x-S.cx)<46);if(t){teach='stop';const q=clamp(((T*.8)%1)*1.5-.2,0,1);hand(g,W/2+lerp(30,-50,q),gy+16,q>0&&q<1?1:0);return}}if(wv<4&&S.T.some(t=>t.k==='tram'&&t.st===2&&Q.abs(t.x-S.cx)<40))B.h.stop=1;
 if(!B.h.wind&&B.h.tap&&curI>3){const t=S.T.find(t=>t.k==='goose'&&(t.st===2||t.st===1&&t.t>.9)&&S.u.st==='held'&&holder(S).h<70);if(t&&B.h.goose!==S){const p=S.f.filter(p=>p.i!==S.u.h&&p.st==='ok').sort((a,b)=>Q.abs(b.x-t.gx)-Q.abs(a.x-t.gx))[0];if(p){teach='goose';hand(g,TK.at[p.i][0]+TK.r*.5,TK.at[p.i][1]+TK.r*.6,(T*2)%1>.5?1:0)}}if(S.T.some(t=>t.k==='goose'&&t.st===4))B.h.wind=1}}

/* ---- it plays itself until the first press. Nothing of it is kept */
function demoOn(){if(DM)return;DM={B,seen:[0,0,0]};const k=blank();k.h={slide:1,tap:1,hold:1,wind:1};k.mute=B.mute;B=k;demoGo()}
function demoGo(){begin(0);const S=cur;S.safe=0;S.demo=1;DM.n=0;DM.h=0;cur.f.forEach((p,i)=>p.x-=0)}
function demoStep(){if(!DM)return;const S=cur;if(!S||S.over||page||S.cx>S.L*.5){demoGo();return}const u=S.u,h=holder(S);DM.n-=1/20;DM.h-=1/20;walkV(7);if(!h)return;if(DM.h<-5.5)DM.h=1.3;holdV(DM.h>0?1:0);if(DM.n<=0&&DM.h<=0){const p=S.f.filter(p=>p.i!==u.h&&p.st==='ok').sort((a,b)=>b.wet-b.c*.3-(a.wet-a.c*.3))[0];if(p)send('to',p.i);DM.n=1.5+hash(S.n)*.9}}
function demoOff(){if(!DM)return;const real=DM.B,S=cur;B=real;DM=null;holdV(0);walkV(0);sent=sent.filter(q=>q[1]!=='to');idle=0;streak=0;if(!B.at&&!B.walks&&S&&!S.over){/* somebody new goes on from this very picture, dry and with nothing yet */for(const k in S.st)S.st[k]=0;S.mom={};S.ev.length=0;S.safe=3;S.demo=0;S.t=0;for(const p of S.f){p.wet=0;p.soak=0}for(const t of S.T)if(t.k==='but'&&t.x<S.cx)t.st=1;news=[];says=[];pops=[]}else if(B.at>=24&&B.fin<2){/* they left before the sun was out */begin(23);theEnd((B.best[23]&7)===5)}else if(B.at>=24){begin(23);town(null)}else begin(Q.min(B.at,23))}

/* ---- the loop */
function pace(dt){const S=cur;if(!S)return;if(fin){endTick(dt);return}if(page&&!S.over)return;let r=teach==='tap'?.3:teach==='hold'?.22:teach==='goose'?.16:teach==='stop'?.3:1;if(S.over==='vote')r=.9;rate=r;acc+=dt*r;let n=0;while(acc>=DT&&n++<6){acc-=DT;const q=sent;sent=[];step(S,q);if(S.ev.length)heard(S);if(Q.abs(S.f[S.u.me]?S.f[S.u.me].v:0)>25&&S.n%16===0&&!S.boat)SND.step(S.n%32?1:0)}if(n>=6)acc=0;
 if(S.over&&!page&&!DM){endT+=dt;if(S.over==='home'?S.f.every(p=>p.st==='gone')&&endT>1.6||endT>6:endT>2.3){if(!S.done){S.done=1;out=settle(B,S,curI);save()}if(out.won&&curI===23&&B.fin<2){theEnd();return}ended()}}}
function frame(now){raf=requestAnimationFrame(frame);const real=(now-last)/1000||.016,dt=Q.min(.05,real);last=now;if(real>.024&&real<.2)slowF++;else slowF=Q.max(0,slowF-.5);if(slowF>90&&quality>1){quality=quality>1.5?1.5:1;slowF=0;place()}T+=dt;
 if(keys.p&&!keys.pr&&now-keys.p>190){keys.pr=1;send('v',10,1)}holdTick();if(DM&&!DM.feed){DM.c=(DM.c||0)+dt;if(DM.c>.05){DM.c=0;demoStep()}}if(!frozen&&!(DM&&calm.matches))pace(dt);if(cur)scene(G,cur,frozen?0:dt);if(cur&&!frozen)lesson(G,cur,dt);{const m=$('halt'),h=!!DM||!cur,o=!!(fin||page||h||cur.over);if(m.hidden!==h)m.hidden=h;if(m.disabled!==o)m.disabled=o}if(frozen&&cur&&!page&&!DM)waiting(G);music()}
function pause(){save();hidden=true;cancelAnimationFrame(raf);raf=0;for(const p of PT.values())if(p.held)hv=1;PT.clear();if(keys.pr)send('v',0,1);keys={};if(hv)holdV(0);if(AC&&AC.state==='running')AC.suspend()}
function resume(){hidden=false;if(cur&&!DM&&!page&&!cur.over&&cur.n>0)frozen=true;last=performance.now();if(!raf)raf=requestAnimationFrame(frame);if(AC&&!B.mute)AC.resume()}
function told(){if(DM)return'Five friends with one umbrella. They have not begun yet.';const S=cur;return'Five friends walking home under one umbrella. '+(B.fin?'They got home. ':'Street '+(Q.min(B.at,23)+1)+' of 24, '+STREET[Q.min(B.at,23)].n+'. ')+(S&&!S.over?S.f.filter(p=>!p.soak).length+' of '+S.f.length+' still dry. ':'')+'The friends are played by the computer.'}
addEventListener('resize',place);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
place();drawSnd();demoOn();raf=requestAnimationFrame(frame);

/* own.js */
// Five People, One Umbrella: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!B.mute),
 muted:()=>!!B.mute,
 still:()=>true,
 rest:()=>page?48:0,
 back:()=>resume(),
 tell:told,
 // the game has its own way of playing itself. It keeps the real save aside and puts it back at the first press
 show:{start(){demoOn();DM.feed=1},step(){demoStep()},end(){demoOff()}}
});

})();
