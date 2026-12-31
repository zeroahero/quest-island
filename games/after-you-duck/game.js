/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: the rules. No page in here: seeded, plain data, runs in Node */
const DT=1/60,V0=165,GAP=46,/* nobody flies off the side of a narrow phone */LO=38,HI=362,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rng=s=>{let a=(s*2654435761+0x9e3779b9)>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const LANDS=['coast','pass','marsh','town','storm','sea'];
const LANDN=['The Windy Shore','The Polite Mountains','Muffle Marsh','Great Lampington','Old Grumble','The Last Water'];
/* name of the pond at the end, seconds, how many places are still dry */
const STAGES=[['Puddle End',58,5],['Lesser Damp',76,5],['Teacup Cove',88,5],['Port Sneeze',98,5],
['Goatsend Tarn',92,5],['The Bishop\u2019s Bath',98,5],['Echo Echo',104,5],['Top of the Hat',112,5],
['Mild Peril',96,5],['Where Was It',102,5],['Lantern Hole',106,4],['Soggy Bottomley',114,4],
['Gasworks Pond',98,5],['The Mayor\u2019s Fountain',104,4],['Insomnia Row',108,4],['Rooftop Tank No. 9',116,4],
['Dry Socks',102,5],['The Eye',108,4],['Umbrella Graveyard',112,4],['Oh Dear',120,4],
['Halfway Rock',106,4],['A Friendly Buoy',112,4],['Nearly',118,3],['The Pond',128,3]];
/* the six who lead the other flocks. turn: seconds in front; atk: where they go; early: how much too soon they sprint */
const LEADERS=[{n:'Sir Hasty Toosoon',s:'Hasty',turn:7,atk:.5,early:1.75},{n:'Lady Afteryou',s:'Afteryou',turn:0,atk:0,early:.8},{n:'Baron von Puff',s:'Puff',turn:5,atk:.74,early:1,bluff:1},
{n:'Madame Metronome',s:'Metronome',turn:99,atk:0,early:1.1,tempo:1},{n:'Hither and Thither',s:'Hither',turn:6,atk:.62,early:1,twin:1},{n:'Grandmother Gale',s:'Gale',turn:9,atk:0,early:1.05,rough:1}];
/* the twelve. k: what each is good at */
const DUCKS=[{id:'pip',n:'Pip',k:'sling',t:'Flings out of soft air sooner'},{id:'bertha',n:'Bertha',k:'wide',t:'Leaves a wider soft place behind'},{id:'nettie',n:'Nettie',k:'nimble',t:'Slips sideways quicker'},
{id:'mudge',n:'Colonel Mudge',k:'jet',t:'Gets more out of a tailwind'},{id:'fenn',n:'Old Fenn',k:'calm',t:'Gets breath back faster'},{id:'wendell',n:'Wendell',k:'sprint',t:'Beats harder'},{id:'ludo',n:'Ludo',k:'lift',t:'Warm air gives twice as much'},
{id:'dot',n:'Dot',k:'corn',t:'Corn comes to meet you'},{id:'mirabel',n:'Mirabel',k:'side',t:'Side wind bothers you half as much'},{id:'tobias',n:'Tobias',k:'eyes',t:'Sees further in fog and dark'},{id:'gus',n:'Gus, a goose',k:'lungs',t:'Starts with bigger lungs'},{id:'quill',n:'Quill',k:'bell',t:'Bells pay double'}];
const PACKS=[{id:'flask',n:'Tiny flask',t:'Once a flight: a gulp when you are puffed'},{id:'goggles',n:'Goggles',t:'Rough air slows you half as much'},{id:'vane',n:'Weather vane',t:'Shows wind and warm air earlier'},{id:'whistle',n:'Whistle',t:'Friends trust you sooner'},{id:'net',n:'Corn net',t:'Every fourth corn counts twice'},
{id:'scarf',n:'Long scarf',t:'You stay tucked in more easily'},{id:'spring',n:'Bed spring',t:'Flings are stronger'},{id:'clapper',n:'Spare clapper',t:'A bell also gives breath'},{id:'kite',n:'Old kite',t:'Tailwinds push a little more'},{id:'pillow',n:'Pillow',t:'Soft air feels softer: more breath'}];
const FOODS=[{id:'barley',n:'Barley',t:'Next flight: beating costs less breath'},{id:'berries',n:'Elderberries',t:'Next flight: flings stronger'},{id:'toast',n:'Buttered toast',t:'Next flight: start with a fling ready'},{id:'soup',n:'Pond soup',t:'Next flight: friends start trusting you'}];
/* one dare for every flight: they teach */
const DARES=[['Fling out of soft air 3 times',S=>S.st.sl>=3],['Ring a bell first',S=>S.st.bell>=1],['Never get puffed',S=>!S.st.puff],['Lead your friends for 12 seconds',S=>S.st.led>=12],
['Ride 5 warm airs',S=>S.st.lift>=5],['Leap bird to bird 3 times in a row',S=>S.st.chain>=3],['Bring both friends into the first eight',S=>matesIn(S,8)>=2],['Ring two bells first',S=>S.st.bell>=2],
['Find the parcel',S=>S.st.parcel>=1],['Spend 45 seconds in soft air',S=>S.st.soft>=45],['Pass 6 birds with flings',S=>S.st.pass>=6],['Collect 22 corn',S=>S.st.corn>=22],
['Ride 7 chimneys while they puff',S=>S.st.lift>=7],['Arrive with breath to spare',S=>S.st.end>=.25],['Lead your friends for 20 seconds',S=>S.st.led>=20],['Leap bird to bird 5 times in a row',S=>S.st.chain>=5],
['Never get puffed in the storm',S=>!S.st.puff],['Go round 4 whirls on the good side',S=>S.st.whirl>=4],['Ring two bells first',S=>S.st.bell>=2],['Fling 9 times',S=>S.st.sl>=9],
['Rest behind 2 ships',S=>S.st.ship>=2],['Spend 60 seconds in soft air',S=>S.st.soft>=60],['Bring both friends into the first eight',S=>matesIn(S,8)>=2],['Arrive first',S=>S.place===1]];
const matesIn=(S,n)=>S.B.filter(b=>b.fl===0&&b.i&&b.pl&&b.pl<=n).length;

/* ---- one flight: where the valley goes, what the air does. The same number gives the same flight ---- */
const course=(n,home=0)=>{
 const [name,secs,need]=STAGES[n],land=n>>2,k=n%4,R=rng(101+n*7+home*991),L=Math.round(V0*(secs+home*4)),f=[],mir=home?-1:1;
 const p1=R()*TAU,p2=R()*TAU,a1=16+R()*10,a2=8+R()*8,w1=1500+R()*500,w2=620+R()*200;
 const C={n,home,land,name,need:Math.max(2,need-(home&&n>7?1:0)),L,f,bells:[],corn:[],ships:[],parcel:null,hat:null,cx:null,hw:null};
 const put=(k,y,o)=>{f.push({k,y,...o})};
 const lay=(from,every,fn)=>{let y=from,i=0;while(y<L-1100){fn(y,i++);y+=every*(.85+R()*.3)}};
 const side=()=>40+R()*320;
 if(land===0){if(n>0)lay(n===1?3400:1900,3100-k*280,(y,i)=>put('gust',y,{y2:y+1300+k*120,s:(i%2?-1:1)*mir,p:.5+k*.17}));lay(2600,3600-k*300,y=>put('lift',y,{x:90+R()*220,r:44}))}
 if(land===1){lay(1300,1500-k*110,(y,i)=>{put('lift',y,{x:80+R()*240,r:44});if(i%3===1)put('lift',y+230,{x:80+R()*240,r:44})});lay(3000,3900-k*350,(y)=>put('squeeze',y,{y2:y+900+k*90,w:72-k*4}))}
 if(land===2){lay(1500,3300-k*300,(y)=>put('fog',y,{y2:y+1700+k*160}));lay(2300,2300,y=>put('lift',y,{x:90+R()*220,r:44}));if(k>1)lay(4200,4600,(y,i)=>put('gust',y,{y2:y+1100,s:i%2?1:-1,p:.55}))}
 if(land===3){lay(1100,1500-k*90,(y,i)=>{const x=80+R()*240,d=(R()-.5)*90;for(let j=0;j<3+(k>1);j++)put('chim',y+j*215,{x:clamp(x+d*j,60,340),r:40,o:j*.9})});if(k)lay(3600,4200-k*300,y=>put('squeeze',y,{y2:y+800,w:74}))}
 if(land===4){lay(1700,1750-k*110,(y,i)=>put('whirl',y,{x:200+(R()-.5)*70,r:185,s:(R()<.5?-1:1)*mir}));lay(2500,2700,y=>put('lift',y,{x:90+R()*220,r:42}));if(k>1)lay(3300,4300,(y,i)=>put('gust',y,{y2:y+1200,s:i%2?1:-1,p:.7}))}
 if(land===5){put('swell',500,{y2:L-500,p:.085+k*.012});lay(2100,3000-k*200,y=>C.ships.push({x:90+R()*220,y,v:52+R()*18}));if(k)lay(3100,4300-k*300,(y,i)=>put('gust',y,{y2:y+1200,s:i%2?1:-1,p:.6}));if(k===3)lay(5200,5200,y=>put('fog',y,{y2:y+1500}))}
 const N=Math.ceil(L/20)+40;C.cx=new Float32Array(N);C.hw=new Float32Array(N);
 for(let i=0;i<N;i++){const y=i*20;let h=154;for(const q of f)if(q.k==='squeeze'){const u=smooth(q.y-260,q.y,y)*(1-smooth(q.y2,q.y2+260,y));h=lerp(h,q.w,u)}const ease=smooth(200,1400,y);C.hw[i]=h;C.cx[i]=200+mir*ease*(a1*Math.sin(y/w1*TAU+p1)+a2*Math.sin(y/w2*TAU+p2)+(154-h)*.55*Math.sin(y/900+p1))}
 /* a ribbon of tailwind that wanders from side to side */
 C.jp=R()*TAU;C.jw=1250+R()*300;
 const nb=n===0?1:secs>100?3:2;for(let i=0;i<nb;i++)C.bells.push({y:Math.round(L*(.24+.5*(nb>1?i/(nb-1):.35))),r:4+Math.floor(R()*5)+Math.floor(R()*R()*9)});
 lay(n?700:330,n?620:460,(y,i)=>{const m=R();const q=m<.45?0:m<.8?1:2;let x=q===0?jetX(C,y):mid(C,y)+(R()-.5)*190;const c=3+Math.floor(R()*3)+(q===2?2:0);for(let j=0;j<c;j++){const yy=y+j*46;const X=q===0?jetX(C,yy):q===1?x+Math.sin(j*.9)*26:x+j*(x>200?-15:15);C.corn.push([Math.round(clamp(X,mid(C,yy)-wide(C,yy)+16,mid(C,yy)+wide(C,yy)-16)),Math.round(yy)])}});
 if(n>0){const y=L*(.3+R()*.4);C.parcel={y:Math.round(y),x:Math.round(mid(C,y)+(R()<.5?-1:1)*wide(C,y)*.55)}}
 const hy=L*(.12+R()*.6);C.hat={y:Math.round(hy),x:R()<.5?52:348};
 return C};
const mid=(C,y)=>C.cx[clamp(y/20|0,0,C.cx.length-1)],wide=(C,y)=>C.hw[clamp(y/20|0,0,C.hw.length-1)];
const jetX=(C,y)=>mid(C,y)+(wide(C,y)-34)*.86*Math.sin(y/C.jw*TAU+C.jp);
const puffs=(q,t)=>Math.sin((t+q.o)*TAU/3)>-.15;
/* the air at one place. s: sideways lean of the soft place, h: tail (+) or head (-), l: warm air */
const A={s:0,h:0,l:0,jet:0,rough:0,fog:0,w:0};
const air=(C,x,y,t)=>{A.s=A.h=A.l=A.jet=A.rough=A.fog=A.w=0;const d=Math.abs(x-mid(C,y))-wide(C,y);if(d>-6)A.rough=smooth(-6,16,d);
 const j=Math.abs(x-jetX(C,y));if(j<34)A.jet=smooth(34,14,j)*smooth(200,900,y);A.h+=A.jet*.042;
 for(const q of C.near||C.f){if(q.y>y+260)continue;
  if(q.k==='gust'){if(y>q.y&&y<q.y2)A.s+=q.s*q.p*smooth(q.y,q.y+200,y)*(1-smooth(q.y2-200,q.y2,y))}
  else if(q.k==='lift'||q.k==='chim'){const dx=x-q.x,dy=y-q.y;if(dx*dx+dy*dy<q.r*q.r&&(q.k==='lift'||puffs(q,t)))A.l=1}
  else if(q.k==='squeeze'){if(y>q.y&&y<q.y2)A.h+=.05}
  else if(q.k==='fog'){A.fog=Math.max(A.fog,smooth(q.y-100,q.y+200,y)*(1-smooth(q.y2-200,q.y2+100,y)))}
  else if(q.k==='whirl'){const dx=x-q.x,dy=y-q.y,r=Math.hypot(dx,dy);if(r<q.r){const u=smooth(q.r,q.r*.62,r)*smooth(12,60,r);A.h+=-q.s*dx/Math.max(r,1)*u*.17;A.s+=q.s*dy/Math.max(r,1)*u*.8;A.w=u}}
  else if(q.k==='swell'){if(y>q.y&&y<q.y2)A.h-=q.p*(1+Math.sin(y/210-t*.55))}}
 A.h-=A.rough*.13;return A};

/* ---- the birds ---- */
const T0=()=>({rec:1,cost:1,burst:0,chg:1,fling:1,jet:1,lift:1,rough:1,side:1,quick:1,w:1,corn:0,eyes:0,hold:1,bell:1,lungs:1});
/* what your three and your bag add up to: the one you steer counts whole, a friend counts half */
const traits=(trio,bag=[],food='',lv={})=>{const T=T0();trio.forEach((id,i)=>{const d=DUCKS.find(q=>q.id===id);if(!d)return;const u=(i?.5:1)*(1+.2*(lv[id]||0));
  if(d.k==='sling')T.chg+=.35*u;if(d.k==='nimble')T.quick+=.4*u;if(d.k==='jet')T.jet+=.55*u;if(d.k==='calm')T.rec+=.18*u;if(d.k==='sprint')T.burst+=.02*u;if(d.k==='lift')T.lift+=1*u;if(d.k==='corn')T.corn+=30*u;if(d.k==='side')T.side=Math.max(.15,T.side-.45*u);if(d.k==='eyes')T.eyes+=1*u;if(d.k==='lungs')T.lungs+=.16*u;if(d.k==='bell')T.bell+=1*u});
 for(const b of bag){if(b==='goggles')T.rough*=.5;if(b==='scarf')T.hold=1.5;if(b==='spring')T.fling+=.2;if(b==='kite')T.jet+=.35;if(b==='pillow')T.rec+=.12}
 if(food==='barley')T.cost*=.87;if(food==='berries')T.fling+=.25;return T};
const bird=(i,fl,x,y,o)=>({i,fl,x,y,v:V0*.95,vx:0,tx:x,e:0,we:0,br:.8,sh:0,lo:-1,ls:1,ch:0,sl:0,pf:0,m:'sit',mt:0,ld:0,fin:0,pl:0,w:1,eng:1,lg:1,fg:1,rc:1,sm:.5,who:-1,turn:8,atk:0,early:1,duck:'',wo:-1,ws:1,far:0,say:0,...o});
/* Bertha's soft place grows as she trains */
const broad=P=>1.4+.12*((P.lv&&P.lv.bertha)||0);
/* P: {trio, bag, food, lv, trust} */
const newFlight=(n,home,P)=>{
 const C=course(n,home),R=rng(7001+n*13+home*557+(P.seed||0)),s=n+home*6,q=Math.min(1,s/25),land=n>>2,B=[],bag=P.bag||[];
 const T=traits(P.trio,bag,P.food,P.lv);
 B.push(bird(0,0,200,120,{duck:P.trio[0],br:Math.min(1.3,.75*T.lungs)}));
 P.trio.slice(1).forEach((id,i)=>B.push(bird(B.length,0,200+(i?46:-46),78-i*22,{duck:id,m:'mate',sm:.7,eng:.99,w:id==='bertha'?broad(P):1,turn:7,early:.9})));
 if(P.trio[0]==='bertha')B[0].w=broad(P);
 const total=n===0?6:n<3?8+n:n<8?11:n<16?12:13,cast=[land,...[0,1,2,3,4,5].filter(i=>i<land||home).sort(()=>R()-.5)].slice(0,n===0?1:n<4?2:land<2?3:4);if(land===0)cast.push(1);
 const eng=.952+.046*Math.min(1,s/14),sm=.35+.65*q;let k=0;const lead=[];
 while(B.length<total){const c=[...new Set(cast)],w=c[k%c.length],first=k<c.length||LEADERS[w].twin&&k<c.length*2,l=LEADERS[w],i=B.length;
  B.push(bird(i,1+w,60+R()*280,150+R()*230,{who:first?w:-1,eng:Math.min(.998,eng+(first?.004:-.006-R()*.012)),sm:clamp(sm+(R()-.5)*.3+(first?.12+.2*Math.min(1,s/12):0),.1,1),turn:first?l.turn:5+R()*6,atk:first?l.atk:0,early:first?(s>7?lerp(l.early,1.12,l.early>1.5?0:.6):l.early):s>7&&k%2?1.15+R()*.45:.75+R()*.5,lg:first?1:.55+.3*q+R()*.25,br:.5+R()*.2,fg:1+(first?.45:.2)*clamp((s-6)/18,0,1.3),rc:1+(first?.3:.15)*clamp((s-6)/18,0,1.3)}));k++}
 /* the very first flight: one slow bird just ahead, so the first soft air is found in a moment */
 if(n===0&&!home){const b=B[B.length-1];b.x=b.tx=268;b.y=205;b.turn=16;b.m='guide';b.br=1;b.eng=.965;B.forEach((b,i)=>{if(i&&i<B.length-1)b.y+=120})}
 B.push(bird(B.length,-1,-200,-900,{m:'off',w:1.7,br:1}));/* Aunt Broom, who never leaves anyone behind */
 return{n,home,seed:P.seed||0,t:0,tick:0,C,L:C.L,T,bag,B,trust:clamp((P.trust||.3)+(P.food==='soup'?.3:0),0,.9),pace:1.015+.05*Math.min(1,s/20),corn:C.corn.map(()=>0),bells:C.bells.map(()=>-1),pk:0,ships:C.ships.map(s=>({...s})),lifts:{},over:0,place:0,done:0,chain:0,cht:0,from:-1,flask:bag.includes('flask')?1:0,ev:[],
  st:{sl:0,chain:0,bell:0,puff:0,led:0,lift:0,corn:0,parcel:0,soft:0,pass:0,whirl:0,ship:0,end:0,front:0,broom:0},rs:Math.floor(R()*1e9),start:P.food==='toast'?1:0}};
const rand=S=>{S.rs=(S.rs*16807+11)%2147483647;return S.rs/2147483647};
/* where the soft place behind a wing is, at this distance */
const softX=(o,s,dy,lean)=>o.x+s*27*o.w+lean*(dy-6)*.8;
const fall=dy=>dy<8||dy>165?0:smooth(8,24,dy)*(1-smooth(75,165,dy));
const shelter=(S,b,lean)=>{let g=0,bo=-1,bs=1;for(const o of S.B){if(o===b||o.m==='off')continue;const dy=o.y-b.y;if(dy<8||dy>165)continue;const F=fall(dy),wd=16*o.w+dy*.05;for(let s=-1;s<2;s+=2){const u=(b.x-softX(o,s,dy,lean))/wd;if(u>2.4||u<-2.4)continue;const v=Math.exp(-u*u)*F;if(v>g){g=v;bo=o.i;bs=s}}}
 for(let i=0;i<S.ships.length;i++){const o=S.ships[i],dy=o.y-b.y;if(dy>0&&dy<260){const u=(b.x-o.x-lean*dy*.5)/36,v=Math.exp(-u*u)*(1-smooth(150,260,dy));if(v>g){g=v;bo=-2-i;bs=1}}}
 b.sh=Math.min(1,g*1.12);b.lo=g>.12?bo:-1;b.ls=bs};
const taken=(S,o,s,me,lean)=>{const x=softX(o,s,GAP,lean),y=o.y-GAP;for(const b of S.B)if(b!==me&&b!==o&&b.m!=='off'&&Math.abs(b.x-x)<30&&Math.abs(b.y-y)<34)return true;return false};
const wheel=(S,b,lean,range,near)=>{let best=1e9,wo=-1,ws=1;for(const o of S.B){if(o===b||o.m==='off'||o.fin)continue;const dy=o.y-b.y;if(dy<14||dy>range)continue;for(let s=-1;s<2;s+=2){const x=softX(o,s,GAP,lean);const c=Math.abs(x-b.x)*.9+Math.abs(dy-GAP)*.55+(taken(S,o,s,b,lean)?90:0)-(o.v-V0)*.7+(o.pf?60:0)+(o.i===b.wo&&s===b.ws?-28:0)+(near>=0&&o.i===near?-70:0)+(o.m==='swing'?70:0)+(Math.abs(x-mid(S.C,b.y))>wide(S.C,b.y)?40:0);if(c<best){best=c;wo=o.i;ws=s}}}b.wo=wo;b.ws=ws;return best};
const say=(S,b,k)=>{if(S.t-b.say>7){b.say=S.t;S.ev.push(['say',b.i,k])}};
const paceE=(S,b,p)=>clamp((p/b.eng-.93-A.h)/.37,0,1);
const think=(S,b)=>{const C=S.C,p=S.B[0],left=S.L-b.y;air(C,b.x,b.y,S.t);const lean=A.s,fog=A.fog,dt=.1;b.mt+=dt;
 const l=b.who>=0?LEADERS[b.who]:null,full=b.br/.122*V0*1.27;
 if(b.m==='guide'){b.tx=clamp(268+Math.sin(S.t*.5)*20,60,340);b.we=paceE(S,b,.965);if(b.y>1900)b.m='sit';return}
 if(b.pf>0){b.we=0;wheel(S,b,lean,150,-1);if(b.wo>=0)b.tx=softX(S.B[b.wo],b.ws,GAP,lean);return}
 /* the last effort: as soon as the breath will reach, or sooner for some */
 const good=lerp(.55+((b.i*37)%10)/12,1,b.sm);
 if(b.m!=='spr'&&b.m!=='help'&&left<full*.92*(b.who>=0?b.early:1)*good*(b.sh>.5?1.15:1)&&left<2600){b.m='spr';if(l)say(S,b,'spr')}
 if(b.m==='spr'){const c=wheel(S,b,lean,150,-1);b.we=1;if(b.sm>.8&&b.wo>=0&&left>700&&b.sh>.45&&S.B[b.wo].v>V0*1.2&&b.br<left/V0/1.3*.122){b.we=.8;b.tx=softX(S.B[b.wo],b.ws,GAP,lean);return edge(S,b)}if(b.wo>=0&&left>420&&S.B[b.wo].v>V0*1.12)b.tx=softX(S.B[b.wo],b.ws,GAP,lean);else if(b.wo>=0&&Math.abs(S.B[b.wo].x-b.x)<30)b.tx=b.x+(b.x>S.B[b.wo].x?30:-30);else b.tx=lerp(b.tx,jetX(C,b.y+60),.12);return edge(S,b)}
 /* somebody of your own comes to the front for you */
 if(b.m==='help'){const dy=b.y-p.y,s=b.hs||1;b.tx=p.x-s*27*b.w;const want=dy<GAP-6?1:dy>GAP+22?0:paceE(S,b,S.hp);b.we=want;if(dy>14&&dy<GAP+6&&want<1)b.we=paceE(S,b,Math.max(S.hp,p.v/V0+.01));if(b.br<.1||b.mt>14||left<260){b.m=left<1500?'spr':'mate';b.mt=0;say(S,b,'after')}return edge(S,b)}
 /* going away */
 if(b.m==='atk'){b.we=1;if(l&&l.twin){const o=S.B.find(q=>q!==b&&q.who===b.who);if(o&&o.y>b.y&&o.y-b.y<150)b.tx=softX(o,b.x>o.x?1:-1,GAP,lean);else b.tx=lerp(b.tx,jetX(C,b.y+80),.1)}else b.tx=lerp(b.tx,jetX(C,b.y+80),.1);if(b.br<(b.who===0?.12:.36)){b.m='sit';b.mt=0}return edge(S,b)}
 if(l&&l.atk&&!b.gone&&(b.sm<.9||b.br>.9)&&b.y>S.L*l.atk&&b.br>.55&&S.n>1){b.gone=1;b.m='atk';b.mt=0;say(S,b,'atk');S.ev.push(['atk',b.i]);return}
 if(l&&l.rough&&(A.h<-.1||Math.abs(A.s)>.4||A.w>.3)&&b.br>.75&&S.t-(b.last||-20)>22){b.last=S.t;b.m='atk';b.mt=0;say(S,b,'atk');S.ev.push(['atk',b.i]);return}
 if(b.m==='swing'){b.we=0;if(b.mt>1.2){wheel(S,b,lean,120,-1);if(b.wo>=0&&!taken(S,S.B[b.wo],b.ws,b,lean)||b.mt>4){b.m=b.fl===0?'mate':'sit';b.mt=0;b.ld=0}}return edge(S,b)}
 const mate=b.fl===0,near=mate&&p.y>b.y&&p.y-b.y<230?0:-1,c=wheel(S,b,lean,fog>.4?95:210,near);
 const o=b.wo>=0?S.B[b.wo]:null;
 if(l&&l.tempo&&b.y>S.L*.3){/* her own steady beat, whoever is there */if(!o||o.v<V0*(S.pace+.015)){b.we=paceE(S,b,S.pace+.012+.012*S.n/24);b.tx=lerp(b.tx,jetX(C,b.y+70),.08);if(b.br>.12)return edge(S,b)}}
 if(o&&c<170){b.ld=0;const dy=o.y-b.y;b.tx=softX(o,b.ws,GAP,lean);const gap=dy-GAP;
  if(gap>16)b.we=b.br>.16?clamp((o.v/b.eng/V0-.93-b.sh*.11*b.sm)/.37+gap*lerp(.012,.007,b.sm*b.sh),0,b.br>.4?1:.55):0;else b.we=o.v>V0*b.eng*1.05?clamp((o.v/b.eng/V0-1.02)/.33+gap*.01,0,1):0;
  /* the lively ones leap forward when they are rested */if(b.sm>.55&&b.ch>.95&&b.br>.8*b.lg&&!mate&&(left>S.L*.38||b.sm<.75)&&rand(S)<.012*b.sm)b.hop=S.t;if(b.hop&&S.t-b.hop<1.3){b.we=1;b.tx=b.x+(b.x>o.x?14:-14)}
  return edge(S,b)}
 /* nobody ahead: in front */
 b.ld+=dt;let back=false;for(const q of S.B)if(q!==b&&q.m!=='off'&&b.y-q.y>10&&b.y-q.y<130&&Math.abs(q.x-b.x)<110){back=true;break}
 if(l&&l.turn===0){b.we=back?0:paceE(S,b,S.pace-.02);if(back&&b.ld>.6)say(S,b,'never');b.tx=lerp(b.tx,b.x>mid(C,b.y)?b.x+16:b.x-16,.2);return edge(S,b)}
 if(back&&(b.ld>(b.sm>.75&&left<S.L*.42?1.5:b.turn)||b.br<.3)){b.m='swing';b.mt=0;b.tx=b.x+(b.x>mid(C,b.y)?-1:1)*58;say(S,b,'after');return edge(S,b)}
 const P=S.pace+.012*Math.sin(b.y/900+S.n)+(b.y>S.L*.75?.02:0);b.we=b.br>.08?paceE(S,b,P*(mate&&p.y<b.y&&b.y-p.y>120?.96:1)):0;b.tx=lerp(b.tx,jetX(C,b.y+60),.09+.1*b.sm);
 /* warm air is worth a small detour */for(const q of C.f)if((q.k==='lift'||q.k==='chim')&&q.y>b.y&&q.y<b.y+190&&Math.abs(q.x-b.x)<90*b.sm)b.tx=q.x;for(const q of C.f)if(q.k==='whirl'&&q.y>b.y-60&&q.y<b.y+230)b.tx=lerp(b.tx,q.x-q.s*95,.35*b.sm);edge(S,b)};
const edge=(S,b)=>{const y=b.y+50,m=mid(S.C,y),w=wide(S.C,y)-12;b.tx=clamp(b.tx,Math.max(LO,m-w),Math.min(HI,m+w))};

/* ---- one sixtieth of a second. I: {hold, dx: slid since the last step, steer: the thumb is sliding} ---- */
const step=(S,I)=>{const B=S.B,p=B[0],C=S.C,T=S.T,dt=DT;S.t+=dt;S.tick++;
 for(const s of S.ships)s.y+=s.v*dt;
 if(S.tick%30===1||!C.near){let a=1e9,z=0;for(const b of B)if(b.m!=='off'){a=Math.min(a,b.y);z=Math.max(z,b.y)}C.near=C.f.filter(q=>q.y<z+500&&(q.y2||q.y)+300>a)}
 /* your own */
 if(I.dx){p.tx=clamp(p.tx+I.dx,LO,HI)}
 p.we=I.hold?1:0;if(S.start&&I.hold){p.ch=1;S.start=0}
 for(const b of B){if(b.m==='off')continue;const me=b.i===0;
  if(!me&&(S.tick+b.i)%6===0&&b.m!=='broom'&&!b.fin)think(S,b);
  if(b.m==='broom')broom(S,b);
  air(C,b.x,b.y,S.t);const lean=me?A.s*T.side:A.s;const s=A.s,a=A.l,rough=A.rough*(me?T.rough:1);let h=A.h+A.jet*.042*((me?T.jet:1)-1)+(me?A.rough*.13*(1-T.rough):0);
  b.lean=A.s;b.fogd=A.fog;shelter(S,b,lean);
  if(b.fin){b.we=0;b.e*=.95;b.v=lerp(b.v,V0*.35,dt*1.2);b.y+=b.v*dt;b.x+=Math.sin(S.t+b.i)*dt*8;continue}
  const was=b.e;if(b.pf>0){b.pf-=dt;b.we=0;if(b.pf<=0&&b.br<.16)b.pf=.1}
  b.e+=(b.we-b.e)*Math.min(1,dt*(b.we>b.e?9:6));
  /* a fling: out of soft air, straight into a beat */
  if(b.we>.9&&was<.45&&b.ch>.3&&b.sl<=0&&b.pf<=0){const u=b.ch;b.sl=.5+u*.95;b.v+=V0*(.05+.13*u)*(me?T.fling:b.fg);b.sf=u;b.ch=0;if(me){S.st.sl++;S.from=b.lo;S.cht=4.5;S.ev.push(['sling',u])}else if(u>.8&&b.who>=0)S.ev.push(['go',b.i])}
  if(b.sl>0)b.sl-=dt;
  const e=b.e,sh=b.sh;let vt=V0*b.eng*(.93+(.37+(me?T.burst:0))*e)*(1+sh*(.13-.07*e))+V0*(h>0?h:h*(1-.75*sh));if(b.sl>0)vt+=V0*.15*(b.sf||0)*(me?T.fling:b.fg);if(a)vt+=V0*.1;if(b.pf>0)vt*=.95;
  const o=b.lo>=0?B[b.lo]:null;
  if(sh>.3&&e<.4&&o&&b.sl<=0)vt=Math.min(vt,Math.max(V0*.6,o.v+(o.y-b.y-GAP)*1.6));
  b.v+=(vt-b.v)*dt*(b.sl>0?1:e>.5?2.4:1.5);
  let d=-.122*Math.pow(e,1.2)*(1-.5*sh)*(b.sl>0?.35:1)*(me?T.cost:1);if(e<.3)d+=.011+.061*sh*(me?T.rec:b.rc);if(a)d+=.42*(me?T.lift:1);if(rough>.4)d-=.025;if(h<-.03)d+=h*.25*(1-sh);
  const cap=me?T.lungs:b.lg;b.br=clamp(b.br+d*dt,0,cap);
  if(b.br<=0&&b.pf<=0){b.pf=2.6;if(me){if(S.flask){S.flask=0;b.br=.6;b.pf=0;S.ev.push(['flask'])}else{S.st.puff++;S.ev.push(['puffed'])}}}
  /* tucked in */
  const tuck=sh>.5&&e<.4;if(tuck)b.ch=Math.min(1,b.ch+dt/2.5*(me?T.chg:1)*(.5+.5*sh));else b.ch=Math.max(0,b.ch-dt*.4);
  if(me){if(sh>.12&&!I.steer&&b.sl<=0&&b.e<.6&&b.lo!==-1){const X=b.lo<=-2?S.ships[-2-b.lo].x:softX(o,b.ls,o.y-b.y,lean),k=95*T.hold*(.5+sh*.6)*dt;b.tx+=clamp(X-b.tx,-k,k)}
   if(tuck!==!!S.tk){S.tk=tuck?1:0;if(tuck){if(S.cht>0&&b.lo!==S.from&&S.from!==-1&&b.lo!==-1){S.chain++;S.st.chain=Math.max(S.st.chain,S.chain);const c=Math.min(6,S.chain);S.st.corn+=c;S.ev.push(['leap',S.chain,c])}else S.chain=0;S.ev.push(['tuck',b.lo]);if(b.lo<=-2&&!S.lifts['s'+b.lo]){S.lifts['s'+b.lo]=1;S.st.ship++}}else S.ev.push(['untuck'])}
   if(tuck)S.st.soft+=dt;if(S.cht>0){S.cht-=dt;if(S.cht<=0){S.chain=0;S.from=-1}}
   if(a){for(let i=0;i<C.f.length;i++){const q=C.f[i];if((q.k==='lift'||q.k==='chim')&&!S.lifts[i]&&Math.hypot(b.x-q.x,b.y-q.y)<q.r){S.lifts[i]=1;S.st.lift++;S.ev.push(['lift',q.x,q.y])}}}
   for(let i=0;i<C.f.length;i++){const q=C.f[i];if(q.k==='whirl'&&!S.lifts[i]&&b.y>q.y){S.lifts[i]=1;if((b.x-q.x)*q.s<-24&&Math.abs(b.x-q.x)<q.r){S.st.whirl++;S.ev.push(['whirl',q.x,q.y])}}}}
  const vm=me?235*T.quick:120+50*b.sm;b.vx+=(clamp((b.tx-b.x)*(me?9:5),-vm,vm)-b.vx)*Math.min(1,dt*14);b.x=clamp(b.x+b.vx*dt,LO,HI);
  const py=b.y;b.y+=b.v*dt;
  if(b.m!=='broom')for(let i=0;i<C.bells.length;i++)if(S.bells[i]<0&&py<C.bells[i].y&&b.y>=C.bells[i].y){S.bells[i]=b.i;if(me){const r=Math.round(C.bells[i].r*T.bell);S.st.bell++;S.st.corn+=r;if(S.bag.includes('clapper'))b.br=Math.min(cap,b.br+.35)}S.ev.push(['bell',i,b.i,me?Math.round(C.bells[i].r*T.bell):0])}
  if(b.y>=S.L&&b.m!=='broom'){b.fin=S.t;b.pl=++S.done;S.ev.push(['in',b.i,b.pl]);if(me){S.place=b.pl;S.st.end=b.br;S.over=S.t}}}
 /* elbows */
 for(let i=0;i<B.length;i++){const a=B[i];if(a.m==='off'||a.fin)continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(b.m==='off'||b.fin)continue;const dy=b.y-a.y;if(dy>30||dy<-30)continue;const dx=b.x-a.x,g=37-Math.abs(dx);if(g<=0)continue;const u=(dx<0?-1:1)*g*(1-Math.abs(dy)/33)*.2,m=i===0?.25:.5;a.x-=u*m*2*.5;b.x+=u*(1-m);if(i===0){a.tx-=u*.15;if(g>15&&S.t-(S.bump||0)>1){S.bump=S.t;S.ev.push(['bump',j])}}}}
 /* on the way: corn, the parcel, who is behind you */
 if(!p.fin){const near=20+T.corn;for(let i=0;i<C.corn.length;i++){if(S.corn[i])continue;const c=C.corn[i],dy=c[1]-p.y;if(dy>90)break;if(dy<-60)continue;const dx=c[0]-p.x;if(dx*dx+dy*dy<near*near){S.corn[i]=1;S.got=(S.got||0)+1;const n=S.bag.includes('net')&&S.got%4===0?2:1;S.st.corn+=n;S.ev.push(['corn',c[0],c[1],n])}}
  if(C.parcel&&!S.pk&&Math.hypot(C.parcel.x-p.x,C.parcel.y-p.y)<27){S.pk=1;S.st.parcel++;S.ev.push(['parcel',C.parcel.x,C.parcel.y])}
  let ahead=0,next=1e9,fol=0;for(const b of B){if(!b.i||b.m==='off'||b.m==='broom')continue;const dy=b.y-p.y;if(dy>0){ahead++;if(dy<next&&!b.fin)next=dy}if(b.fl===0&&dy<0&&b.lo===0&&b.sh>.4)fol++;if(b.wasA!==undefined&&b.wasA>0&&dy<=0&&p.sl>0){S.st.pass++}b.wasA=dy}
  S.pos=ahead+1;if(!ahead)S.st.front+=dt;
  if(p.sh<.35&&fol){S.st.led+=dt;const w=S.trust;S.trust=Math.min(1,S.trust+dt*.021*fol**.5*(S.bag.includes('whistle')?1.6:1));if(w<.6&&S.trust>=.6)S.ev.push(['trust'])}else if(p.sh>.5&&p.lo>0&&B[p.lo].fl===0)S.trust=Math.max(.1,S.trust-dt*.006);
  if(S.tick%30===0)help(S,ahead);
  /* far behind: the aunt comes by, and she never flies past anybody */
  const a=B[B.length-1];if(a.m==='off'&&ahead&&next>250&&S.L-p.y>900){S.lone=(S.lone||0)+dt;if(S.lone>1.2){S.lone=0;a.m='broom';a.mt=0;a.x=a.tx=clamp(p.x+(p.x>200?-60:60),40,360);a.y=p.y-330;a.v=V0*1.3;S.st.broom++;S.ev.push(['broom'])}}else S.lone=0}
 if(S.over&&S.t-S.over>2.4&&!S.end){/* everybody else comes in where they are */const r=B.filter(b=>!b.fin&&b.i&&b.fl>=0).sort((a,b)=>b.y-a.y);for(const b of r)b.pl=++S.done;S.end=1;S.ev.push(['end'])}};
const help=(S,ahead)=>{const p=S.B[0],left=S.L-p.y,late=left<S.L*.24;if(S.trust<(late?.5:.6)||p.sh>.4)return;if(S.B.some(b=>b.m==='help'))return;if(!late&&(p.br>.35||S.t-(S.lh||-30)<16))return;if(!ahead&&!late)return;
 const c=S.B.filter(b=>b.fl===0&&b.i&&!b.fin&&b.br>.4&&Math.abs(b.y-p.y)<170&&b.m!=='spr').sort((a,b)=>b.br-a.br)[0];if(!c)return;c.m='help';c.mt=0;c.hs=c.x>p.x?-1:1;S.hp=late?1.13:1.03;S.lh=S.t;S.ev.push(['help',c.i]);say(S,c,'help')};
const broom=(S,b)=>{const p=S.B[0];b.mt+=DT;let next=1e9;for(const o of S.B)if(o.i&&o!==b&&o.m!=='off'&&!o.fin&&o.y>b.y)next=Math.min(next,o.y-b.y);b.br=1;const dy=b.y-p.y;
 if(b.bye||next<95||p.fin||S.L-b.y<500||b.mt>45){b.bye=1;b.we=0;b.tx=b.x>200?470:-70;b.x+=(b.x>200?1:-1)*DT*60;b.v=V0*.7;if(b.y<p.y-420||b.mt>70){b.m='off';b.bye=0;b.y=-900}return}
 if(dy<GAP){b.we=1;b.eng=1;b.tx=clamp(b.x>p.x?p.x+44:p.x-44,20,380);if(dy<-40)b.v=Math.max(b.v,p.v+70)}else{b.we=dy>95?0:.42;b.tx=clamp(lerp(b.tx,mid(S.C,b.y+50),.01),40,360);if(dy>130)b.v=Math.min(b.v,p.v)}};
/* what a flight pays */
const pay=S=>{const need=S.C.need,ok=S.place<=need,m=matesIn(S,8),dare=DARES[S.n][1](S);return{ok,feathers:[ok,S.B.filter(b=>b.fl===0).length<2?S.place<=3:m>=Math.min(2,S.B.filter(b=>b.fl===0&&b.i).length),dare],corn:S.st.corn+[0,14,10,8,6,5,4][Math.min(6,S.place)]*1+m*2,mates:m}};
/* parcels: real odds, and a postcard at the latest in the third parcel without one */
const PODDS=[['card',.4],['corn',.35],['food',.25]];
const parcel=(r,since,left)=>{if(left&&since>=2)return'card';let u=r();for(const [k,q] of PODDS){if(u<q)return k==='card'&&!left?'corn':k;u-=q}return'corn'};
/* END SIM */
/* ---- drawing: an old map, tinted by hand ---- */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const nz=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);const t=hsh(a,b,s),r=hsh(a+1,b,s),l=hsh(a,b+1,s),m=hsh(a+1,b+1,s);return t+(r-t)*p+(l-t)*q+(t-r-l+m)*p*q};
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const PAL={coast:{deep:'#7fb3b4',shoal:'#b9d8cb',low:'#f0e2b6',mid:'#d3d596',high:'#c4a873',ink:'#574330',wl:.4,wood:'#7f9a5a',roof:'#c8563b'},
pass:{deep:'#8fb5c4',shoal:'#c2d8d6',low:'#e3dcae',mid:'#cdae84',high:'#f4efe6',ink:'#4d3b35',wl:.2,wood:'#6f8a63',roof:'#a9503f'},
marsh:{deep:'#86aa9c',shoal:'#aec9ae',low:'#d5d9a4',mid:'#b4c285',high:'#d9c99a',ink:'#39463a',wl:.42,wood:'#6d8a58',roof:'#8d6a4a'},
town:{deep:'#1b2747',shoal:'#25365c',low:'#33406a',mid:'#3b4874',high:'#4a5583',ink:'#d9c48d',wl:.3,wood:'#2c5357',roof:'#7a4a5c'},
storm:{deep:'#6b858f',shoal:'#91a6a6',low:'#bfc0a6',mid:'#a3ab95',high:'#8f8f88',ink:'#33383d',wl:.38,wood:'#5f7a62',roof:'#8a5145'},
sea:{deep:'#74a9b2',shoal:'#a9d0c8',low:'#eedfae',mid:'#cfd192',high:'#c2a572',ink:'#2f4a56',wl:.62,wood:'#7f9a5a',roof:'#c8563b'}};
const NAMES={coast:['Slightly Bay','Mrs. Gull\u2019s Elbow','Here be Socks','Cape Maybe','Low Expectations','Wet','Also Wet','Point Taken','Sandwich (eaten)','The Damp Sisters','Lost Bucket Sands','Uncle\u2019s Hat'],
pass:['Mount Excuse','Mind the Goat','Steep','Steeper','The Awkward Gap','Lower Upper','Pardon Peak','Echo (echo)','Knee of the Giant','Cheese Shelf','No, After You Pass','Old Whatsit'],
marsh:['Somewhere','Was Here Yesterday','Frog Parliament','Squelch','Greater Squelch','Lost Boot','The Other Boot','Muffled Heath','Newt\u2019s Rest','Ask Again Later','Reed It Twice','Bogwise'],
town:['Biscuit Street','Owl & Sons','Late Lane','Cat Crossing','Hush Row','Pie Corner','The Third Cinema','Lamplighters\u2019 End','Bun Hill','Odd Side of the Street','Nightcap Yard','Mr. Tock, Clocks'],
storm:['Hold Your Hat','Formerly a Shed','Loose Tiles','Grumbleton','Inside-Out Umbrella','Drip','Drop','Better Yesterday','Flying Laundry','Bang','Not My Fence','Shutters'],
sea:['Lots of Water','More of It','A Whale, Once','Deep','Quite Deep','Island for One','Fish (busy)','Turn Back?','Too Far to Turn Back','Bottle with a Note','The Middle','Salt']};
let PC=null;const setPal=(land,home)=>{const p=PAL[LANDS[land]],o={};for(const k in p)o[k]=typeof p[k]==='string'?rgb(p[k]):p[k];if(home&&land!==3){o.low=mix(o.low,[214,232,160],.5);o.mid=mix(o.mid,[168,208,128],.5);o.wood=mix(o.wood,[240,170,190],.6)}o.dark=land===3;o.inkc=css(o.ink);PC=o};
const relief=(C,x,y)=>{const s=C.n*17+3,m=mid(C,y),d=Math.abs(x-m)-wide(C,y);let h=.54*nz(x/230+40,y/230,s)+.3*nz(x/92+40,y/92,s+1)+.16*nz(x/38+40,y/38,s+2);
 switch(C.land){case 0:return h*.55+.2+(C.n%2?-1:1)*(x-m)/620+.05;case 1:return h*.5+.12+.55*smooth(-60,170,d);case 2:return h*.6+.14+.16*smooth(-40,160,d);case 3:{const r=Math.abs(nz(x/420+9,y/420,s+5)-.5);return r<.022?.1:.42+h*.12}case 4:return h*.7+.12+.1*smooth(-30,160,d);default:return h*.62+.4*smooth(20,330,d)*nz(x/300+3,y/300,s+7)}};
const ink=(g,w=1,a=1)=>{g.strokeStyle=css(PC.ink,a);g.lineWidth=w;g.lineCap='round';g.lineJoin='round'};
const wob=(g,p,j=.8,r=Math.random)=>{g.beginPath();p.forEach(([x,y],i)=>{x+=(r()-.5)*j;y+=(r()-.5)*j;i?g.lineTo(x,y):g.moveTo(x,y)})};
const poly=(g,p,f,w=1,a=1)=>{wob(g,p,0);g.closePath();if(f){g.fillStyle=f;g.fill()}if(w){ink(g,w,a);g.stroke()}};
/* small things on the map */
const SYM={tree(g,r){for(let i=0;i<3+r()*3;i++){const x=(r()-.5)*34,y=(r()-.5)*20,s=4+r()*3;g.fillStyle=css(PC.wood,.75);g.beginPath();g.arc(x,y,s,0,7);g.fill();ink(g,.8,.75);g.beginPath();g.arc(x,y,s,-2.6,1.2);g.stroke();g.beginPath();g.moveTo(x+s*.2,y+s);g.lineTo(x+s*.2,y+s+3);g.stroke()}},
pine(g,r){for(let i=0;i<3+r()*3;i++){const x=(r()-.5)*36,y=(r()-.5)*22,s=5+r()*3;poly(g,[[x,y-s*1.5],[x+s*.7,y+s*.6],[x-s*.7,y+s*.6]],css(PC.wood,.8),.8,.75)}},
hill(g,r){const s=16+r()*16;ink(g,1,.65);g.beginPath();g.moveTo(-s,8);g.quadraticCurveTo(-s*.2,-s*.95,s,8);g.stroke();g.lineWidth=.7;for(let i=0;i<8;i++){const t=.45+i*.065,x=lerp(-s,s,t),y=8-(1-Math.pow(2*t-1.1,2))*s*.45;g.beginPath();g.moveTo(x,y);g.lineTo(x+3+i*.7,y+5+i*.5);g.stroke()}},
peak(g,r){const s=20+r()*20;poly(g,[[-s,12],[-s*.25,-s*.9],[s*.1,-s*.5],[s*.32,-s*.75],[s,12]],css(mix(PC.mid,[255,255,255],.35),.8),1.1,.8);poly(g,[[-s*.42,-s*.6],[-s*.25,-s*.9],[-s*.02,-s*.62],[-s*.18,-s*.46],[-s*.3,-s*.58]],'#fffdf6',.7,.6);ink(g,.7,.6);for(let i=0;i<6;i++){g.beginPath();g.moveTo(-s*.2+i*s*.17,-s*.35+i*3);g.lineTo(-s*.12+i*s*.19,6);g.stroke()}},
house(g,r){for(let i=0;i<1+r()*3;i++){const x=(r()-.5)*36,y=(r()-.5)*20,w=5+r()*3;poly(g,[[x-w,y],[x+w,y],[x+w,y+6],[x-w,y+6]],css(mix(PC.low,[255,255,255],.5)),.8,.85);poly(g,[[x-w-1.5,y],[x-w*.4,y-6],[x+w*.7,y-6],[x+w+1.5,y]],css(PC.roof),.8,.85)}},
mill(g,r){poly(g,[[-4,10],[-3,-4],[3,-4],[4,10]],css(mix(PC.low,[255,255,255],.5)),1);ink(g,1.2,.9);const a=r()*2;for(let i=0;i<4;i++){const t=a+i*TAU/4;g.beginPath();g.moveTo(0,-4);g.lineTo(Math.cos(t)*13,-4+Math.sin(t)*13);g.stroke();g.lineWidth=.6;g.strokeRect(Math.cos(t)*8-1.5,-4+Math.sin(t)*8-1.5,3,3);g.lineWidth=1.2}},
field(g,r){const w=26+r()*16,h=16+r()*10,a=(r()-.5)*.6;g.rotate(a);g.fillStyle=css(r()<.5?mix(PC.mid,[226,190,90],.6):mix(PC.mid,[120,160,90],.4),.55);g.fillRect(-w/2,-h/2,w,h);ink(g,.6,.5);for(let y=-h/2;y<=h/2;y+=3.4){g.beginPath();g.moveTo(-w/2,y);g.lineTo(w/2,y+.6);g.stroke()}},
sheep(g,r){for(let i=0;i<4;i++){const x=(r()-.5)*34,y=(r()-.5)*18;g.fillStyle='#fffaf0';g.beginPath();g.ellipse(x,y,3.6,2.6,0,0,7);g.fill();ink(g,.7,.8);g.stroke();g.fillStyle=css(PC.ink);g.beginPath();g.arc(x+3.6,y-.6,1.3,0,7);g.fill()}},
reed(g,r){ink(g,.9,.7);for(let i=0;i<8;i++){const x=(r()-.5)*28,y=(r()-.5)*10;g.beginPath();g.moveTo(x,y+5);g.quadraticCurveTo(x,y,x+(r()-.5)*5,y-8);g.stroke();if(i%3===0){g.fillStyle='#7a5230';g.fillRect(x-1,y-10,2.2,5)}}},
wave(g,r){ink(g,.8,.4);for(let i=0;i<3;i++){const x=(r()-.5)*40,y=(i-1)*6;g.beginPath();g.moveTo(x-9,y);g.quadraticCurveTo(x-4.5,y-4,x,y);g.quadraticCurveTo(x+4.5,y-4,x+9,y);g.stroke()}},
boat(g,r){poly(g,[[-9,3],[9,3],[5,8],[-6,8]],css(PC.roof),1);poly(g,[[-1,1],[-1,-13],[9,0]],'#fff8e6',.9);poly(g,[[-3,1],[-3,-10],[-9,0]],'#fff8e6',.9)},
beast(g,r){ink(g,1.3,.75);g.fillStyle=css(mix(PC.shoal,[90,150,120],.5),.9);for(let i=0;i<3;i++){g.beginPath();g.arc(-16+i*15,6,7-i*.8,Math.PI,0);g.fill();g.stroke()}g.beginPath();g.moveTo(24,6);g.quadraticCurveTo(25,-12,33,-11);g.quadraticCurveTo(40,-10,38,-5);g.lineTo(31,-4);g.quadraticCurveTo(30,0,31,6);g.fill();g.stroke();g.fillStyle=css(PC.ink);g.beginPath();g.arc(33,-7.5,1.1,0,7);g.fill()},
rose(g,r){ink(g,.8,.7);g.beginPath();g.arc(0,0,22,0,7);g.stroke();for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?14:26,q=.3;poly(g,[[0,0],[Math.cos(a-q)*5,Math.sin(a-q)*5],[Math.cos(a)*l,Math.sin(a)*l]],i%2?css(PC.low):css(PC.roof,.8),.7,.8);poly(g,[[0,0],[Math.cos(a+q)*5,Math.sin(a+q)*5],[Math.cos(a)*l,Math.sin(a)*l]],'#fff6e0',.7,.8)}},
block(g,r){const w=58+r()*8,h=50+r()*8;g.fillStyle='rgba(8,12,30,.35)';g.fillRect(-w/2+5,-h/2+7,w,h);const nx=2+(r()<.4),ny=2;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=-w/2+i*w/nx+1,b=-h/2+j*h/ny+1,u=w/nx-3,v=h/ny-3,c=mix([[92,66,92],[70,78,112],[104,74,80],[62,84,102]][r()*4|0],[255,255,255],r()*.08);g.fillStyle=css(c);g.fillRect(a,b,u,v);g.fillStyle='rgba(255,255,255,.09)';r()<.5?g.fillRect(a,b,u/2,v):g.fillRect(a,b,u,v/2);ink(g,.7,.5);g.strokeRect(a,b,u,v);for(let k=0;k<4;k++)if(r()<.6){g.fillStyle=r()<.8?'#ffd676':'#ffeebb';g.fillRect(a+4+r()*(u-9),b+4+r()*(v-9),3.4,3.4)}}},
lamp(g){const q=g.createRadialGradient(0,0,1,0,0,26);q.addColorStop(0,'rgba(255,214,120,.55)');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(-26,-26,52,52);g.fillStyle='#fff2c4';g.beginPath();g.arc(0,0,2.2,0,7);g.fill()}};
const church=(g,s=1)=>{g.save();g.scale(s,s);const wall=PC.dark?'#5a628e':'#fff6e2',roof=css(PC.roof);poly(g,[[-6,2],[18,2],[18,14],[-6,14]],wall,1.1);poly(g,[[-8,2],[-3,-7],[15,-7],[20,2]],roof,1.1);poly(g,[[-16,-8],[-6,-8],[-6,14],[-16,14]],wall,1.1);poly(g,[[-17.5,-8],[-11,-30],[-4.5,-8]],roof,1.1);ink(g,1.4);g.beginPath();g.moveTo(-11,-30);g.lineTo(-11,-38);g.moveTo(-14,-35);g.lineTo(-8,-35);g.stroke();g.fillStyle=PC.dark?'#ffd676':css(PC.ink);g.fillRect(3,5,3,5);g.fillRect(10,5,3,5);g.beginPath();g.arc(-11,-2,2.6,0,7);g.fill();g.restore()};
const KIT=[['tree','house','field','sheep','mill','hill'],['peak','peak','pine','hill','pine','house'],['reed','tree','reed','house','sheep','reed'],['block'],['tree','hill','field','house','pine','mill'],['tree','house','hill']];
/* a piece of the map, painted a little at a time so that nothing stutters */
const CH=400;
const paint=function*(C,k,sc,vw){const c=mk(vw*sc,CH*sc),g=c.getContext('2d'),x0=200-vw/2,y0=k*CH,U=5,nx=Math.ceil(vw/U)+3,ny=CH/U+3,H=new Float32Array(nx*ny),lo=mk(nx,ny),lg=lo.getContext('2d'),im=lg.createImageData(nx,ny),px=im.data,P=PC,wl=P.wl,s=C.n*17+3;
 /* on the picture up is further, so y is turned over */
 const Y=y=>CH-(y-y0);
 for(let j=0;j<ny;j++){const y=y0+CH-(j-1)*U;for(let i=0;i<nx;i++){const x=x0+(i-1)*U,h=relief(C,x,y);H[j*nx+i]=h;const n=(nz(x/17+80,y/17,s+9)-.5)*14+(nz(x/60+80,y/60,s+8)-.5)*16;let q;if(h<wl)q=mix(P.shoal,P.deep,clamp((wl-h)/.16,0,1));else{const t=(h-wl)/(C.land===1?.55:.34);q=t<.5?mix(P.low,P.mid,t*2):mix(P.mid,P.high,Math.min(1,t*2-1))}const e=Math.abs(h-wl)<.012?-22:0,o=(j*nx+i)*4;px[o]=q[0]+n+e;px[o+1]=q[1]+n+e;px[o+2]=q[2]+n+e;px[o+3]=255}if(j%14===13)yield}
 lg.putImageData(im,0,0);g.scale(sc,sc);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(lo,.5,.5,nx-1,ny-1,-U*.5-U*.0,-U*.5,(nx-1)*U,(ny-1)*U);yield;
 /* contour lines, and the thin lines old maps draw along a shore */
 const lines=(lv,w,a,col)=>{g.beginPath();for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=H[j*nx+i]-lv,b=H[j*nx+i+1]-lv,c=H[(j+1)*nx+i+1]-lv,d=H[(j+1)*nx+i]-lv,m=(a>0)|(b>0)<<1|(c>0)<<2|(d>0)<<3;if(!m||m===15)continue;const X=(i-1)*U,Z=(j-1)*U,t=[X+U*a/(a-b),Z],r=[X+U,Z+U*b/(b-c)],q=[X+U*d/(d-c),Z+U],l=[X,Z+U*a/(a-d)],S=(p,o)=>{g.moveTo(p[0],p[1]);g.lineTo(o[0],o[1])};if(m===5){S(t,l);S(r,q)}else if(m===10){S(t,r);S(l,q)}else{const e=[];if((a>0)!==(b>0))e.push(t);if((b>0)!==(c>0))e.push(r);if((c>0)!==(d>0))e.push(q);if((d>0)!==(a>0))e.push(l);S(e[0],e[1])}}g.strokeStyle=col||css(P.ink,a);g.lineWidth=w;g.stroke()};
 if(C.land!==3){const st=C.land===1?.06:.055;for(let v=wl+st;v<1.1;v+=st){lines(v,.8,.26);yield}for(let i=1;i<5;i++){lines(wl-i*.02,.7,0,css(mix(P.deep,P.ink,.45),.42-i*.07));yield}}lines(wl,1.7,P.dark?.3:.8);yield;
 if(C.land===3){/* streets and roofs */const T=78;for(let j=Math.floor((y0-60)/T);j<=(y0+CH+60)/T;j++){for(let i=Math.floor((x0-60)/T);i<=(x0+vw+60)/T;i++){const x=i*T+20,y=j*T,r=rng(i*91+j*7919+s);if(relief(C,x,y)<wl||relief(C,x+34,y+30)<wl||relief(C,x-34,y-30)<wl)continue;g.save();g.translate(x-x0,Y(y));if(r()<.1){for(let q=0;q<4;q++)SYM.tree(g,r)}else SYM.block(g,r);g.restore();if((i+j)%2===0){g.save();g.translate(x-x0+T/2,Y(y)+T/2);SYM.lamp(g);g.restore()}}yield}}
 else{const T=74;for(let j=Math.floor((y0-50)/T);j<=(y0+CH+50)/T;j++){for(let i=Math.floor((x0-50)/T);i<=(x0+vw+50)/T;i++){const r=rng(i*131+j*7907+s),x=i*T+r()*46,y=j*T+r()*46,h=relief(C,x,y),q=r();g.save();g.translate(x-x0,Y(y));const R1=.95+r()*.25;g.scale(R1,R1);if(h<wl-.03){if(q<.34)SYM.wave(g,r);else if(q<.39&&h<wl-.06)SYM.boat(g,r);else if(q<.405&&C.land===5)SYM.beast(g,r);else if(q<.42&&C.land===5)SYM.rose(g,r)}else if(h>wl+.03&&q<.62){const K=KIT[C.land];let n=K[r()*K.length|0];if(C.land===1&&Math.abs(x-mid(C,y))<wide(C,y)-40&&n==='peak')n='pine';SYM[n](g,r)}g.restore()}yield}
  /* a road for the lady in the red hat */ink(g,1.1,.5);g.setLineDash([6,4]);g.beginPath();for(let y=y0-10;y<=y0+CH+10;y+=16){const x=roadX(C,y)-x0;y===y0-10?g.moveTo(x,Y(y)):g.lineTo(x,Y(y))}if(C.land!==5)g.stroke();g.setLineDash([])}
 /* the way south, as someone once inked it: between these two lines the air is good */
 for(const q of[-1,1]){g.strokeStyle=P.dark?'rgba(255,214,130,.6)':'rgba(176,58,40,.62)';g.lineWidth=2.2;g.setLineDash([11,8]);g.lineDashOffset=-(y0%19);g.beginPath();for(let y=y0-20;y<=y0+CH+20;y+=20){const x=mid(C,y)+q*(wide(C,y)+9)-x0;y===y0-20?g.moveTo(x,Y(y)):g.lineTo(x,Y(y))}g.stroke();g.setLineDash([]);g.lineWidth=1;g.strokeStyle=P.dark?'rgba(255,255,255,.12)':css(P.ink,.2);g.beginPath();for(let y=y0-20;y<=y0+CH+20;y+=9){const x=mid(C,y)+q*(wide(C,y)+16)-x0;g.moveTo(x,Y(y));g.lineTo(x+q*16,Y(y)-9)}g.stroke()}yield;
 /* names */
 const nm=NAMES[LANDS[C.land]];for(let i=Math.floor((y0-90)/330);i<=(y0+CH+90)/330;i++){if(i<1)continue;const r=rng(i*577+s),y=i*330+r()*120,t=nm[(i*5+C.n*3)%nm.length],u=r();g.save();g.font=`italic ${i%3?16:20}px Georgia,"Times New Roman",serif`;const tw=g.measureText(t).width/2+12,x=lerp(Math.min(tw,200),Math.max(400-tw,200),u);g.translate(x-x0,Y(y));g.rotate((r()-.5)*.24);g.textAlign='center';g.lineWidth=4;g.strokeStyle=css(P.dark?P.deep:P.low,.75);g.lineJoin='round';g.strokeText(t,0,0);g.fillStyle=css(P.ink,.88);g.fillText(t,0,0);g.restore()}yield;
 /* folds, and a ring where somebody put down a cup */
 /* soft on both sides, the same strength where two pieces meet */{const lo=k%4===0,hi=k%4===1,a=P.dark?.1:.07;if(lo||hi){const q=lo?g.createLinearGradient(0,CH-34,0,CH):g.createLinearGradient(0,34,0,0);for(const [t,v]of[[0,0],[.5,.25],[1,1]])q.addColorStop(t,`rgba(60,40,20,${a*v})`);g.fillStyle=q;g.fillRect(0,lo?CH-34:0,vw,34)}}
 if(k%5===3){const r=rng(k+s);g.strokeStyle='rgba(120,74,30,.16)';g.lineWidth=6;g.beginPath();g.arc(60+r()*(vw-120),200,42,0,5.4);g.stroke()}
 g.setTransform(1,0,0,1,0,0);g.fillStyle=grain(g);g.fillRect(0,0,c.width,c.height);return c};
const roadX=(C,y)=>mid(C,y)+(C.hat.x>200?1:-1)*(wide(C,y)-26)+12*Math.sin(y/160);
let GR=null;const grain=g=>{if(!GR){GR=mk(160,160);const q=GR.getContext('2d'),r=rng(5);for(let i=0;i<2600;i++){q.fillStyle=r()<.5?'rgba(70,45,20,.055)':'rgba(255,255,255,.07)';q.fillRect(r()*160,r()*160,1+r()*3,1)}}return g.createPattern(GR,'repeat')};

/* ---- the birds, from above, looking up the page ---- */
const O='#2b2433';
const LOOK={pip:{b:'#a9794f',h:'#2f7a58',w:'#8f6a52',k:'#f2b632',x:'scarf',c:'#d2402f'},bertha:{b:'#fbf6ea',h:'#fbf6ea',w:'#efe7d6',k:'#f0922e',x:'bonnet',c:'#5f86c4',z:1.13},nettie:{b:'#8ea3b5',h:'#a8573a',w:'#6f8798',k:'#4a4f5c',x:'bow',c:'#f4c93f',z:.88},mudge:{b:'#34384a',h:'#24273a',w:'#e9e4da',k:'#9fb4c8',x:'bowler',c:'#5a3b2a'},fenn:{b:'#b9b2a4',h:'#d8d2c4',w:'#a39b8c',k:'#d99a4a',x:'cap',c:'#4f7a5a'},wendell:{b:'#e8e0d0',h:'#6a4630',w:'#9aa0a4',k:'#55606e',x:'number',c:'#d2402f'},
ludo:{b:'#e0a23c',h:'#c9772c',w:'#c08a3a',k:'#7a4a2a',x:'fez',c:'#a92f3c'},dot:{b:'#efe2c4',h:'#e6d3ac',w:'#dcc79a',k:'#e88a3a',x:'spots',c:'#7a5236'},mirabel:{b:'#c9a7c9',h:'#8a5f95',w:'#b08cb4',k:'#f0b04a',x:'flower',c:'#fff2b8'},tobias:{b:'#4a5a86',h:'#33406a',w:'#5f70a0',k:'#e6b84a',x:'specs',c:'#ffe9a0'},gus:{b:'#8f8a80',h:'#26262c',w:'#77736b',k:'#26262c',x:'tie',c:'#d2402f',z:1.2},quill:{b:'#f2cf5a',h:'#f7df86',w:'#e0b53e',k:'#e8783a',x:'quill',c:'#fff'},
aunt:{b:'#cfc6b8',h:'#e4ddd0',w:'#b8ae9e',k:'#e89a3a',x:'shawl',c:'#8a3f6a',z:1.5}};
const FLOCK=[null,{b:'#d9604a',h:'#8c2b2b',w:'#c24c3c',k:'#f4c24a',c:'#fff1c9',x:'plume'},{b:'#b9a0d8',h:'#7a5aa6',w:'#a088c4',k:'#f0c060',c:'#fff',x:'tiara'},{b:'#7f9a4a',h:'#4d6a2e',w:'#6d873f',k:'#e8a84a',c:'#f3d06a',x:'tophat'},{b:'#5a6470',h:'#2f3640',w:'#8d99a6',k:'#d9dde2',c:'#e3e8ec',x:'comb'},{b:'#4fa3a8',h:'#2c6f78',w:'#3f8d94',k:'#f7b24a',c:'#f9e27a',x:'pompom'},{b:'#8a8f98',h:'#f2efe8',w:'#6d737c',k:'#e0a050',c:'#3b5f9a',x:'hood'}];
const lookOf=b=>b.fl<0?LOOK.aunt:b.fl===0?LOOK[b.duck]:FLOCK[b.fl];
const el=(g,x,y,a,b,f,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);if(f){g.fillStyle=f;g.fill()}};
const line=(g,w,c=O)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const wingArt=(g,L)=>{/* the right wing, its shoulder at 0,0 */const edge=()=>{g.beginPath();g.moveTo(-2,-5);g.bezierCurveTo(7,-11,19,-8,26,3);g.bezierCurveTo(24,5,23,6,24,9);g.bezierCurveTo(20,8,19,10,19,13);g.bezierCurveTo(15,10,13,12,12,15);g.bezierCurveTo(9,11,5,12,-1,11);g.closePath()};edge();g.fillStyle=L.w;g.fill();g.save();g.clip();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(-2,-7);g.bezierCurveTo(8,-12,18,-8,26,2);g.bezierCurveTo(17,-3,8,-4,-2,0);g.fill();g.fillStyle=css(mix(rgb(L.h.length===7?L.h:'#444444'),[255,255,255],.12),.75);g.beginPath();g.moveTo(3,6);g.lineTo(12,6.5);g.lineTo(12,11);g.lineTo(3,11);g.fill();g.restore();edge();line(g,1.7);g.lineWidth=.9;g.globalAlpha=.5;for(const [a,b,c,d]of[[9,2,12,13],[14,2,18,11],[18,1,23,7]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2+1.5,(b+d)/2,c,d);g.stroke()}g.globalAlpha=1};
const bodyArt=(g,L,lead)=>{g.lineJoin=g.lineCap='round';/* feet */for(const s of[-1,1]){g.beginPath();g.moveTo(s*3,12);g.lineTo(s*6,21);g.lineTo(s*3,20);g.lineTo(s*1,21);g.closePath();g.fillStyle='#ee8f33';g.fill();line(g,1)}
 /* tail */g.beginPath();g.moveTo(-5,11);g.lineTo(-6,20);g.lineTo(-2,18);g.lineTo(0,23);g.lineTo(2,18);g.lineTo(6,20);g.lineTo(5,11);g.closePath();g.fillStyle=L.w;g.fill();line(g,1.4);
 const body=()=>{g.beginPath();g.moveTo(0,-15);g.bezierCurveTo(8,-13,10,-3,8.5,5);g.bezierCurveTo(7,13,3,16,0,16);g.bezierCurveTo(-3,16,-7,13,-8.5,5);g.bezierCurveTo(-10,-3,-8,-13,0,-15)};body();g.fillStyle=L.b;g.fill();g.save();g.clip();g.fillStyle='rgba(255,255,255,.25)';el(g,-3,-2,4,10,'rgba(255,255,255,.22)');g.fillStyle='rgba(40,20,40,.16)';el(g,7,3,4,12,'rgba(40,20,40,.16)');if(L.x==='spots'){for(const [x,y]of[[-4,-6],[3,-2],[-2,4],[4,8],[-5,10],[5,-8]])el(g,x,y,1.7,1.5,L.c)}if(L.x==='shawl'){g.fillStyle=L.c;g.fillRect(-12,-12,24,13);g.strokeStyle='#e8b8d0';g.lineWidth=1.2;for(let i=-12;i<12;i+=4){g.beginPath();g.moveTo(i,-12);g.lineTo(i+6,1);g.stroke()}}g.restore();body();line(g,1.7);
 if(L.x==='number'){g.fillStyle='#fff';g.beginPath();g.roundRect(-5,-6,10,11,2);g.fill();line(g,1);g.fillStyle=L.c;g.font='900 9px Georgia';g.textAlign='center';g.fillText('9',0,2.6)}
 /* beak, head */g.beginPath();g.moveTo(-3.6,-25);g.quadraticCurveTo(-4.4,-33,0,-34);g.quadraticCurveTo(4.4,-33,3.6,-25);g.closePath();g.fillStyle=L.k;g.fill();line(g,1.4);el(g,0,-20.5,7,7.4,L.h);line(g,1.7);el(g,-2.4,-22,2.4,3,'rgba(255,255,255,.2)');
 for(const s of[-1,1]){el(g,s*5,-23.2,2.5,2.7,'#fff');line(g,1);el(g,s*5.2,-24,1.25,1.4,O)}
 const c=L.c;switch(L.x){case'scarf':el(g,0,-13.5,6.6,3,c);line(g,1.2);g.beginPath();g.moveTo(3,-12);g.quadraticCurveTo(12,-8,9,3);g.lineTo(5,2);g.quadraticCurveTo(7,-6,1,-11);g.fillStyle=c;g.fill();line(g,1.2);g.fillStyle='#fff3d0';g.fillRect(5.4,-2,4,1.6);break;
 case'bonnet':g.beginPath();g.arc(0,-18.5,8.4,.1,Math.PI-.1);g.closePath();g.fillStyle=c;g.fill();line(g,1.3);for(const s of[-1,1]){el(g,s*3,-12,2.4,1.6,'#fff',s*.5);line(g,.8)}break;
 case'bow':for(const s of[-1,1]){g.beginPath();g.moveTo(0,-15);g.lineTo(s*6,-18);g.lineTo(s*6,-12);g.closePath();g.fillStyle=c;g.fill();line(g,1.1)}el(g,0,-15,1.8,1.8,c);line(g,1);break;
 case'bowler':el(g,0,-19,8,6.6,c);line(g,1.3);el(g,0,-19,5,4.6,c);line(g,1.1);g.beginPath();g.arc(5.6,-24,3.3,0,7);line(g,1.1,'#e8c860');break;
 case'cap':el(g,0,-18,6.6,5.6,c);line(g,1.3);g.beginPath();g.moveTo(-5,-22);g.quadraticCurveTo(0,-28,5,-22);g.closePath();g.fillStyle=c;g.fill();line(g,1.2);el(g,0,-18,1.4,1.4,'#fff');break;
 case'fez':el(g,0,-18.5,5.2,5.2,c);line(g,1.3);g.beginPath();g.moveTo(0,-18.5);g.quadraticCurveTo(6,-17,7,-11);line(g,1.4,'#f4d060');el(g,7,-10.5,1.6,2.2,'#f4d060');break;
 case'flower':for(let i=0;i<5;i++){const a=i*TAU/5;el(g,-3+Math.cos(a)*3,-17+Math.sin(a)*3,2.1,2.1,c);line(g,.8)}el(g,-3,-17,1.7,1.7,'#e8903a');break;
 case'specs':for(const s of[-1,1]){el(g,s*4.6,-23.4,3.7,3.7,c);line(g,1.4);el(g,s*4.8,-24,1.5,1.6,O)}break;
 case'tie':el(g,0,-13.6,5.6,2.4,'#f4f0e6');line(g,1);for(const s of[-1,1]){g.beginPath();g.moveTo(0,-13);g.lineTo(s*5,-15.4);g.lineTo(s*5,-10.6);g.closePath();g.fillStyle=c;g.fill();line(g,1)}break;
 case'quill':g.beginPath();g.moveTo(1,-19);g.quadraticCurveTo(12,-18,14,-6);g.quadraticCurveTo(4,-8,1,-19);g.fillStyle=c;g.fill();line(g,1.1);break;
 case'plume':for(const a of[-.5,0,.5]){g.save();g.translate(0,-19);g.rotate(a);el(g,0,6,1.9,6,c);line(g,.9);g.restore()}break;
 case'tiara':g.beginPath();g.moveTo(-6,-17);for(let i=0;i<5;i++)g.lineTo(-6+i*3,-17+(i%2?-5:0));g.lineTo(6,-14);g.lineTo(-6,-14);g.closePath();g.fillStyle='#ffe27a';g.fill();line(g,1);break;
 case'tophat':if(lead){el(g,0,-18,8.4,7.4,'#3a3140');line(g,1.3);el(g,0,-18,5,5,'#4d4356');line(g,1.2);g.beginPath();g.arc(0,-18,5.6,0,7);line(g,1.6,c)}else{el(g,0,-18.4,5,4.6,'#4d4356');line(g,1.1)}break;
 case'comb':g.fillStyle=c;for(let i=0;i<4;i++){g.fillRect(-4.6+i*2.6,-22,1.5,9)}g.fillRect(-4.6,-15,9.4,2);break;
 case'redhat':el(g,0,-18.5,8.6,7.6,'#d2342a');line(g,1.4);el(g,0,-18.5,4.6,4.2,'#e8574a');line(g,1.1);break;
 case'pompom':el(g,0,-17.5,6.4,5.4,'#f2f2ea');line(g,1.2);el(g,0,-16,3,3,c);line(g,1.1);break;
 case'hood':g.beginPath();g.arc(0,-18.6,8,-.3,Math.PI+.3);g.closePath();g.fillStyle=c;g.fill();line(g,1.3);break;
 case'shawl':el(g,0,-18,4.4,4.4,'#fff');line(g,1.2);el(g,0,-17,2.6,2.6,'#eee');line(g,1);break}
 if(lead&&L.x!=='tophat'){g.beginPath();g.moveTo(-3,3);g.lineTo(0,0);g.lineTo(3,3);g.moveTo(-3,7);g.lineTo(0,4);g.lineTo(3,7);line(g,1.6,c)}};
/* baked once for each bird; drawn small many times */
const birdArt=(L,lead,sc)=>{const z=(L.z||1)*(lead?1.07:1),q=sc*z,B=mk(34*q,64*q),W=mk(32*q,34*q),F=mk(20*q,20*q);let g=B.getContext('2d');g.scale(q,q);g.translate(17,37);bodyArt(g,L,lead);g=W.getContext('2d');g.scale(q,q);g.translate(4,14);wingArt(g,L);
 g=F.getContext('2d');g.scale(q,q);for(const s of[-1,1]){const r=g.createRadialGradient(10+s*3.4,11,.5,10+s*3.4,11,6);r.addColorStop(0,'rgba(235,50,40,.95)');r.addColorStop(1,'rgba(235,50,40,0)');g.fillStyle=r;g.fillRect(0,0,20,20)}return{B,W,F,z}};
/* flap 0..1: how far the wings are folded */
const putBird=(g,a,x,y,fold,red,rot=0,sc=1)=>{const z=a.z*sc;g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(z,z);const wx=1-fold*.52,wr=fold*.28;for(const s of[1,-1]){g.save();g.translate(s*6,-3);g.scale(s*wx,1);g.rotate(wr);g.drawImage(a.W,-4,-14,32,34);g.restore()}g.drawImage(a.B,-17,-37,34,64);if(red>.04){g.globalAlpha=Math.min(1,red);g.drawImage(a.F,-10,-29,20,20);g.globalAlpha=1}g.restore()};
/* ---- things that move over the map ---- */
const bake=(w,h,sc,f)=>{const c=mk(w*sc,h*sc),g=c.getContext('2d');g.scale(sc,sc);g.translate(w/2,h/2);g.lineCap=g.lineJoin='round';f(g);c.w=w;c.h=h;return c};
const putC=(g,c,x,y,s=1,r=0)=>{if(r||s!==1){g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);g.drawImage(c,-c.w/2,-c.h/2,c.w,c.h);g.restore()}else g.drawImage(c,x-c.w/2,y-c.h/2,c.w,c.h)};
const spiral=(g,r0,r1,turns,s,a0)=>{g.beginPath();for(let i=0;i<=60;i++){const t=i/60,a=a0+s*t*turns*TAU,r=lerp(r0,r1,t);i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}};
const corn=(g,s=1)=>{g.save();g.scale(s,s);for(const k of[-1,1]){g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(k*9,4,k*6,-6);g.quadraticCurveTo(k*1,0,0,8);g.fillStyle='#7fa04a';g.fill();line(g,1.3)}el(g,0,-2,4.4,7.6,'#f8c93c');line(g,1.5);g.fillStyle='#fff0a8';for(let j=0;j<4;j++)for(let i=0;i<2;i++)el(g,-1.6+i*3.2,-6+j*3,1,1,'#fff0a8');g.restore()};
const ladyArt=(g,land)=>{/* Mrs. Bunn: a red hat, seen from above, on whatever goes south */
 if(land===2||land===5){poly(g,[[-9,-20],[0,-30],[9,-20],[9,18],[0,24],[-9,18]],'#a9744a',1.6);g.beginPath();g.moveTo(-22,2);g.lineTo(22,-6);line(g,2.4,'#6b4a30')}if(land===3){g.fillStyle='#d9a441';g.beginPath();g.roundRect(-12,-30,24,60,5);g.fill();line(g,1.8);g.fillStyle='#fff3c8';g.fillRect(-8,-24,16,7);g.fillRect(-8,18,16,6)}if(land===1){el(g,0,10,8,16,'#a89a8c');line(g,1.5);el(g,0,-12,5,7,'#a89a8c');line(g,1.4)}
 el(g,0,0,9,6,'#46557e');line(g,1.4);el(g,8,3,4,5,'#e8c98a');line(g,1.2);if(land===4){for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,17,i*TAU/8,(i+1)*TAU/8);g.closePath();g.fillStyle=i%2?'#d2342a':'#f4e6cc';g.fill();line(g,1.2)}el(g,0,0,3,3,'#d2342a');line(g,1);return}
 el(g,0,-1,9.4,8.6,'#d2342a');line(g,1.6);el(g,0,-1,4.8,4.4,'#e8574a');line(g,1.2);g.beginPath();g.moveTo(3,1);g.lineTo(11,9);line(g,2,'#fff6e0')};
let SPR=null;const sprites=(sc,land)=>{const s=sc,o={};
 o.lift=bake(110,110,s,g=>{for(let i=0;i<3;i++){spiral(g,8,46,.75,1,i*TAU/3);g.strokeStyle=PC.dark?'rgba(255,190,110,.8)':'rgba(190,96,28,.75)';g.lineWidth=4.5;g.stroke();g.strokeStyle='rgba(255,240,200,.75)';g.lineWidth=1.8;g.stroke()}el(g,0,0,5,5,'rgba(255,236,180,.9)');g.setLineDash([5,6]);g.beginPath();g.arc(0,0,50,0,7);line(g,1.6,PC.dark?'rgba(255,190,110,.7)':'rgba(170,80,24,.6)')});
 o.chim=bake(50,50,s,g=>{poly(g,[[-15,-15],[15,-15],[15,15],[-15,15]],'#a65a48',0);g.strokeStyle='rgba(50,24,30,.6)';g.lineWidth=1.2;for(let y=-15;y<=15;y+=7.5){g.beginPath();g.moveTo(-15,y);g.lineTo(15,y);g.stroke()}g.strokeStyle=O;g.lineWidth=2;g.strokeRect(-15,-15,30,30);el(g,0,0,9,9,'#251c28');line(g,2);el(g,0,0,5.6,5.6,'#ff9a48')});
 o.puff=bake(70,70,s,g=>{const q=g.createRadialGradient(0,0,4,0,0,33);q.addColorStop(0,'rgba(255,214,150,.75)');q.addColorStop(.7,'rgba(255,180,110,.4)');q.addColorStop(1,'rgba(255,170,100,0)');g.fillStyle=q;g.fillRect(-35,-35,70,70);g.setLineDash([6,5]);g.beginPath();g.arc(0,0,28,0,7);line(g,2,'rgba(255,240,210,.8)')});
 o.smoke=bake(30,30,s,g=>{const q=g.createRadialGradient(0,0,1,0,0,14);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(-15,-15,30,30);g.beginPath();g.arc(0,0,7,2.4,6.6);line(g,1.2,'rgba(70,60,70,.4)')});
 for(const d of[-1,1])o['whirl'+d]=bake(390,390,Math.min(s,1.6),g=>{for(let i=0;i<5;i++){spiral(g,40,186,.42,d,i*TAU/5);g.strokeStyle='rgba(40,50,66,.42)';g.lineWidth=9;g.stroke();g.strokeStyle='rgba(240,246,246,.85)';g.lineWidth=3;g.stroke();/* arrowheads show which way it goes */for(const r of[80,135,172]){const t=(r-40)/146,a=i*TAU/5+d*t*.42*TAU;g.save();g.rotate(a);g.translate(r,0);g.rotate(d>0?0:Math.PI);g.beginPath();g.moveTo(-8,-4);g.lineTo(0,8);g.lineTo(8,-4);line(g,3,'rgba(240,246,246,.95)');g.restore()}}});
 o.corn=bake(24,26,s,g=>{g.translate(0,1);corn(g,1.1)});
 o.parcel=bake(50,70,s,g=>{g.beginPath();g.moveTo(0,8);g.lineTo(0,16);line(g,1.4);el(g,0,-10,17,19,'#4f86c0');g.save();g.clip();g.fillStyle='#fff1cf';g.fillRect(-6,-30,12,42);g.restore();g.beginPath();g.ellipse(0,-10,17,19,0,0,7);line(g,2);g.fillStyle='#c99a5e';g.fillRect(-9,14,18,14);g.strokeStyle=O;g.lineWidth=1.8;g.strokeRect(-9,14,18,14);g.strokeStyle='#d2342a';g.lineWidth=2.4;g.beginPath();g.moveTo(0,14);g.lineTo(0,28);g.moveTo(-9,21);g.lineTo(9,21);g.stroke()});
 o.bell=bake(70,80,s,g=>{g.translate(0,16);church(g,1.35)});
 o.ship=bake(90,150,s,g=>{g.beginPath();g.moveTo(0,-66);g.bezierCurveTo(24,-44,24,20,17,56);g.lineTo(-17,56);g.bezierCurveTo(-24,20,-24,-44,0,-66);g.fillStyle='#a8683f';g.fill();line(g,2.4);g.strokeStyle='rgba(60,30,20,.45)';g.lineWidth=1.2;for(const x of[-10,-3.5,3.5,10]){g.beginPath();g.moveTo(x,-40);g.lineTo(x,54);g.stroke()}for(const [y,w]of[[-26,34],[6,40],[36,28]]){g.beginPath();g.moveTo(-w,y);g.quadraticCurveTo(0,y-22,w,y);g.quadraticCurveTo(0,y-3,-w,y);g.fillStyle='#fff6df';g.fill();line(g,2);el(g,0,y-4,3,3,'#6b4630');line(g,1.2)}g.fillStyle='#d2342a';g.fillRect(-2,50,16,7)});
 o.lady=bake(60,70,s,g=>ladyArt(g,land));
 o.shadow=bake(70,64,1,g=>{g.fillStyle='#1c2030';el(g,0,0,8,20,'#1c2030');g.beginPath();g.moveTo(-31,4);g.quadraticCurveTo(-12,-16,0,-6);g.quadraticCurveTo(12,-16,31,4);g.quadraticCurveTo(12,8,0,8);g.quadraticCurveTo(-12,8,-31,4);g.fill()});
 o.cloud=[0,1].map(i=>{const c=mk(180,120),g=c.getContext('2d'),r=rng(i+3);for(let k=0;k<9;k++){const x=45+r()*90,y=40+r()*40,q=22+r()*20,e=g.createRadialGradient(x,y,2,x,y,q);e.addColorStop(0,'rgba(26,36,60,.13)');e.addColorStop(1,'rgba(26,36,60,0)');g.fillStyle=e;g.fillRect(0,0,180,120)}c.w=360;c.h=240;return c});
 o.halo=(()=>{const c=mk(100,100),g=c.getContext('2d'),q=g.createRadialGradient(50,50,10,50,50,50);q.addColorStop(0,'rgba(255,248,214,.75)');q.addColorStop(.55,'rgba(255,240,190,.28)');q.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=q;g.fillRect(0,0,100,100);c.w=c.h=96;return c})();
 return o};
/* the pond at the end of a flight */
const pondArt=(sc,land,n,last)=>{const w=last?430:400,h=last?620:460;return bake(w,h,Math.min(sc,2),g=>{const r=rng(n+77),pts=[];for(let i=0;i<26;i++){const a=i*TAU/26,q=.84+.13*Math.sin(a*3+n)+r()*.06;pts.push([Math.cos(a)*w*.46*q,Math.sin(a)*h*.46*q])}const P=k=>{g.beginPath();const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const s=pts.map(p=>[p[0]*k,p[1]*k]);let q=m(s[25],s[0]);g.moveTo(...q);for(let i=0;i<26;i++){q=m(s[i],s[(i+1)%26]);g.quadraticCurveTo(...s[i],...q)}g.closePath()};
 P(1.06);g.fillStyle=css(mix(PC.low,[210,190,120],.4),.95);g.fill();P(1);g.fillStyle=css(PC.dark?[44,72,120]:mix(PC.deep,[96,170,180],.45));g.fill();ink(g,2.4,.9);g.stroke();for(let i=1;i<5;i++){P(1-i*.045);g.strokeStyle=PC.dark?`rgba(180,210,250,${.36-i*.07})`:css(PC.ink,.34-i*.07);g.lineWidth=1;g.stroke()}
 for(let i=0;i<9;i++){const x=(r()-.5)*w*.6,y=(r()-.5)*h*.6;ink(g,1,.28);if(PC.dark)g.strokeStyle='rgba(200,220,255,.4)';g.beginPath();g.moveTo(x-12,y);g.quadraticCurveTo(x-6,y-5,x,y);g.quadraticCurveTo(x+6,y-5,x+12,y);g.stroke()}
 for(let i=0;i<7;i++){const a=r()*TAU,x=Math.cos(a)*w*.31,y=Math.sin(a)*h*.33;el(g,x,y,11,8,'#7da35a');line(g,1.3);g.beginPath();g.moveTo(x,y);g.lineTo(x+9,y-5);line(g,1.2);if(i%2){for(let k=0;k<5;k++)el(g,x+Math.cos(k*1.26)*3.4,y+Math.sin(k*1.26)*3,2.8,2.4,'#ffd9e2');el(g,x,y,1.8,1.8,'#f5c640')}}
 for(let i=0;i<20;i++){const p=pts[i%26];if(i%4===1)continue;g.save();g.translate(p[0]*1.01,p[1]*1.01);g.scale(1.3,1.3);SYM.reed(g,r);g.restore()}})};
/* ---- sound: all of it made here ---- */
let AC=null,OUT=null,WG=null,WF=null,NB=null,mute=false;
const wake=()=>{if(mute||stopped)return;try{if(!AC){const X=window.AudioContext||window.webkitAudioContext;if(!X)return;AC=new X();const c=AC.createDynamicsCompressor();OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(c);c.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0),r=rng(9);for(let i=0;i<d.length;i++)d[i]=r()*2-1;const n=AC.createBufferSource();n.buffer=NB;n.loop=true;WF=AC.createBiquadFilter();WF.type='bandpass';WF.frequency.value=500;WF.Q.value=.6;WG=AC.createGain();WG.gain.value=0;n.connect(WF);WF.connect(WG);WG.connect(OUT);n.start()}if(AC.state==='suspended')AC.resume()}catch(e){}};
const on=()=>AC&&!mute&&AC.state==='running';
const tone=(f,o={})=>{if(!on())return;const t=AC.currentTime+(o.at||0),d=o.d||.2,q=AC.createOscillator(),g=AC.createGain();q.type=o.w||'triangle';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.15,t+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0001,t+d);q.connect(g);if(o.lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;g.connect(l);l.connect(OUT)}else g.connect(OUT);q.start(t);q.stop(t+d+.03)};
const hiss=(o={})=>{if(!on())return;const t=AC.currentTime+(o.at||0),d=o.d||.2,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NB;f.type=o.t||'bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.f||900,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.12,t+(o.a||.015));g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f);f.connect(g);g.connect(OUT);n.start(t,Math.random());n.stop(t+d+.03)};
const PEN=[0,2,4,7,9,12,14,16,19,21,24],nt=(i,b=392)=>b*Math.pow(2,PEN[clamp(i,0,10)]/12);
const SFX={quack(p=1){for(const k of[0,1]){tone(330*p,{at:k*.02,d:.13,to:215*p,w:'sawtooth',v:.075,lp:1300*p});}hiss({f:1100*p,d:.07,v:.03})},flap(v=1){hiss({f:320,to:170,d:.11,v:.05*v,q:.6})},tuck(){tone(294,{d:.5,v:.07,a:.05,w:'sine'});tone(441,{d:.6,v:.05,a:.09,w:'sine'})},full(){tone(880,{d:.16,v:.05,w:'sine'})},
 sling(u,n){hiss({f:420,to:2100,d:.3+.2*u,v:.1+.09*u,q:.7});tone(nt(2+n,330),{d:.24,to:nt(4+n,330),v:.12,w:'triangle'});if(u>.9)tone(nt(5+n,330),{at:.07,d:.3,v:.09})},leap(n){for(let i=0;i<Math.min(3,n);i++)tone(nt(n+i,440),{at:i*.06,d:.22,v:.1})},corn(n){tone(nt(4+n%5,587),{d:.1,v:.075,w:'sine'});tone(nt(5+n%5,1174),{at:.03,d:.09,v:.03,w:'sine'})},
 bell(me){for(const [m,v]of[[1,.2],[2.02,.1],[2.76,.07],[5.4,.03]])for(const k of me?[0,.42]:[0])tone(523*m,{at:k,d:me?1.7:.9,v:v*(me?1:.3),w:'sine'})},lift(){tone(330,{d:.6,to:660,v:.09,w:'sine',a:.05});tone(495,{at:.08,d:.5,to:990,v:.05,w:'sine',a:.05})},puffed(){tone(220,{d:.4,to:98,v:.13,w:'sawtooth',lp:700});hiss({f:700,to:200,d:.6,v:.1})},bump(){tone(190,{d:.09,to:120,v:.12});SFX.quack(1.3)},
 parcel(){[0,2,4,6].forEach((n,i)=>tone(nt(n,523),{at:i*.08,d:.25,v:.1}))},click(){tone(620,{d:.05,v:.07,w:'sine'})},take(){tone(523,{d:.14,v:.1});tone(784,{at:.09,d:.24,v:.1})},no(){tone(210,{d:.14,to:170,v:.1})},broom(){for(let i=0;i<3;i++)tone([392,494,587][i],{at:i*.13,d:.3,v:.08,w:'triangle'});SFX.quack(.6)},
 fin(pl){const big=pl===1?8:pl<=3?6:pl<=5?4:2;for(let i=0;i<big;i++)tone(nt(i,392),{at:i*.1,d:.35,v:.12});if(pl===1){for(const f of[392,494,587,784])tone(f,{at:.85,d:1.6,v:.09,a:.03})}hiss({f:900,to:260,d:.7,v:.14})}};
/* a small band: bass, two plucks, a tune that comes back */
const KEYS=[{b:196,t:132,s:[0,2,4,5,7,9,11]},{b:174.6,t:120,s:[0,2,4,6,7,9,11]},{b:164.8,t:96,s:[0,2,3,5,7,9,10]},{b:185,t:138,s:[0,2,3,5,7,8,11]},{b:155.6,t:150,s:[0,2,3,5,7,8,10]},{b:207.7,t:116,s:[0,2,4,5,7,9,11]}],CHO=[0,3,4,0,5,3,4,0];
let mu={t:0,i:0,land:-1,tune:[]};
const tune=land=>{const r=rng(land*31+4),bar=()=>{const p=[[2,1],[1,1,1],[3],[1.5,.5,1],[1,2]][r()*5|0];return p.map(d=>[d,Math.floor(r()*5)])};const a=[bar(),bar(),bar(),bar()],b=[bar(),bar(),bar(),bar()];return[...a,...a,...b,...a]};
const music=()=>{if(!on())return;const land=scene==='fly'&&S?S.C.land:scene==='end'?0:(D.at>23?0:D.at>>2);if(mu.land!==land){mu.land=land;mu.tune=tune(land);mu.i=0;mu.t=AC.currentTime+.1}const K=KEYS[land],hot=scene==='fly'&&S&&S.L-S.B[0].y<2000&&!S.over,q=60/(K.t*(hot?1.16:1)*(scene==='fly'?1:.72));if(mu.t<AC.currentTime-1)mu.t=AC.currentTime+.05;
 while(mu.t<AC.currentTime+.18){const at=mu.t-AC.currentTime,bar=mu.i%16,c=CHO[bar>>1],f=(d,o=1)=>{const n=((d%7)+7)%7;return K.b*o*Math.pow(2,(K.s[n]+12*Math.floor(d/7))/12)},v=scene==='fly'?1:.8;tone(f(c,.5),{at,d:q*1.3,v:.085*v,w:'triangle'});for(const k of[1,2]){tone(f(c+2),{at:at+k*q,d:.16,v:.03*v});tone(f(c+4),{at:at+k*q,d:.16,v:.03*v})}
  let u=0;if(mu.i%32>3)for(const [d,n]of mu.tune[bar]){tone(f(c+[0,2,4,7,9][n]-(n>2?0:0),2),{at:at+u*q,d:Math.min(.9,d*q*1.1),v:.042*v,w:land===3||land===4?'square':'triangle',lp:1900});u+=d}mu.t+=q*3;mu.i++}};
const windy=()=>{if(!on()||!WG)return;let v=.012,f=380;if(scene==='fly'&&S&&!frozen){const p=S.B[0];v=.02+.075*(1-p.sh)*clamp(p.v/V0-.6,.2,1)+(p.sl>0?.04:0);f=330+clamp(p.v/V0-.8,0,.8)*900-p.sh*120}const t=AC.currentTime;WG.gain.setTargetAtTime(v,t,.12);WF.frequency.setTargetAtTime(f,t,.12)};
/* ---- the screen ---- */
const $=i=>document.getElementById(i),sky=$('sky'),G=sky.getContext('2d',{alpha:false}),calmQ=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>!!(calmQ&&calmQ.matches);
let W=1,H=1,IT=0,IB=0,DPR=1,Qy=1,Z=1,ox=0,ax=0,vw=400,S=null,scene='',frozen=false,stopped=false,raf=0,lastT=0,acc=0,now=0,cam=0,camV=0,fx=[],talk=[],tiles=new Map(),jobs=[],arts={},ponds=[],clock=0,idle=0,slowN=0,skip=0;
const size=()=>{const w=Page.innerWidth,h=Page.innerHeight,c=getComputedStyle($('probe'));W=w;H=h;IT=parseFloat(c.paddingTop)||0;IB=parseFloat(c.paddingBottom)||0;DPR=Math.min(2,window.devicePixelRatio||1)*Qy;sky.width=Math.round(W*DPR);sky.height=Math.round(H*DPR);Z=Math.min(W/400,H/690,1.5);vw=W/Z;ox=W/2-200*Z;ax=Math.max(IT+150,Math.min(H*.66,H-IB-46-138*Z));tiles.clear();jobs=[];if(S){setPal(S.C.land,S.home);SPR=sprites(Z*DPR,S.C.land);dress();if(scene!=='end')lay(true)}if(scene==='end')endArt()};
const dress=()=>{arts={};for(const b of S.B){const L=lookOf(b);arts[b.i]=birdArt(b.i===0&&D.hat?{...L,x:'redhat'}:L,b.who>=0,Z*DPR*1.25)}ponds=[{y:-10,a:pondArt(Z*DPR,S.C.land,S.n+50)},{y:S.L+(S.n===23&&!S.home?300:226),a:pondArt(Z*DPR,S.C.land,S.n,S.n===23&&!S.home)}]};
/* map pieces: those on the screen at once, the next ones a little at a time */
const lay=full=>{if(!S)return;const lo=Math.floor((cam-(H-ax)/Z-20)/CH),hi=Math.floor((cam+ax/Z+20)/CH);for(const k of tiles.keys())if(k<lo-0||k>hi+2)tiles.delete(k);jobs=jobs.filter(j=>j.k>=lo&&j.k<=hi+2);const t0=performance.now();
 for(let k=lo;k<=hi+2;k++){if(tiles.has(k))continue;let j=jobs.find(j=>j.k===k);if(!j){j={k,g:paint(S.C,k,Z*DPR,vw)};jobs.push(j)}if(k<=hi||full===true&&k<=hi+1){let r;do r=j.g.next();while(!r.done);tiles.set(k,r.value);jobs=jobs.filter(q=>q!==j)}}
 while(jobs.length&&performance.now()-t0<3){const j=jobs[0],r=j.g.next();if(r.done){tiles.set(j.k,r.value);jobs.shift()}}};
const X=x=>ox+x*Z,Y=y=>ax-(y-cam)*Z;
const pop=(k,o)=>{if(fx.length<90)fx.push({k,t:0,d:.7,...o})};
const words=(x,y,t,o={})=>pop('w',{x,y,s:t,d:1.1,...o});
const label=(g,t,x,y,px,c='#fffaf0',o='#3b2d22')=>{g.font=`700 ${px}px Georgia,"Times New Roman",serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=Math.max(3,px*.24);g.strokeStyle=o;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
let motes=[];
const wind=(dt,vis)=>{/* the air, drawn with a pen: short strokes that go where it goes */if(motes.length<44)for(let i=motes.length;i<44;i++)motes.push({x:0,y:-1e9,l:0,t:0});const dark=PC.dark;G.lineCap='round';
 for(const m of motes){m.t-=dt;if(m.t<=0||m.y<cam-(H-ax)/Z-40||m.y>cam+ax/Z+60){m.x=20+Math.random()*360;m.y=cam-(H-ax)/Z*.6+Math.random()*(H/Z);m.t=1+Math.random()*1.6;m.l=m.t;m.p=[]}
  air(S.C,m.x,m.y,S.t);const vx=A.s*150,vy=-34+A.h*520;m.x+=vx*dt;m.y+=vy*dt;const f=Math.min(1,m.t*1.6,(m.l-m.t)*3),strong=Math.min(1,Math.abs(A.s)*1.3+Math.abs(A.h)*5+A.rough*.6);if(f<=0)continue;const a=Math.atan2(-vy,vx),n=12+strong*26,x=X(m.x),y=Y(m.y),cx=Math.cos(a),sy=Math.sin(a);G.strokeStyle=dark?`rgba(214,226,255,${f*(.2+.42*strong)})`:`rgba(255,255,250,${f*(.32+.5*strong)})`;G.lineWidth=1.3+strong*1.3;G.beginPath();G.moveTo(x-cx*n,y-sy*n);const w=Math.sin(m.x*.1+S.t*3)*4*(1+strong);G.quadraticCurveTo(x-cx*n*.4-sy*w,y-sy*n*.4+cx*w,x,y);if(strong>.35){G.moveTo(x-cx*6-sy*4,y-sy*6+cx*4);G.lineTo(x,y);G.lineTo(x-cx*6+sy*4,y-sy*6-cx*4)}G.stroke()}
 /* the ribbon of tailwind */G.lineWidth=2.4;const y0=Math.floor((cam-(H-ax)/Z)/36)*36,off=(S.t*90)%72;for(let y=y0-72;y<cam+ax/Z+20;y+=72){const yy=y+off,x=jetX(S.C,yy);if(yy<700||yy>S.L-60)continue;for(const s of[-13,0,13]){const u=yy+s*s*.08-(s?16:0);G.strokeStyle=dark?'rgba(150,232,224,.5)':'rgba(24,120,130,.42)';G.beginPath();G.moveTo(X(jetX(S.C,u-20)+s),Y(u-20));G.lineTo(X(jetX(S.C,u)+s),Y(u));if(!s){G.moveTo(X(x-6),Y(yy-8));G.lineTo(X(x),Y(yy));G.lineTo(X(x+6),Y(yy-8))}G.stroke()}}};
/* the soft place behind each wing: two feathery ribbons */
const soft=(b,near,mine)=>{const lean=(b.lean||0)*(near?S.T.side:1),dark=PC.dark;for(const s of[-1,1]){const on=mine&&S.B[0].ls===s,w=(near?15:9)*b.w*Z,pt=d=>[X(softX(b,s,d,lean)+Math.sin(d*.07-S.t*6+s)*1.6),Y(b.y-d)];
 /* a feathery strip, wide near the wing and thin where it ends */G.beginPath();const R=[];for(let d=12;d<=122;d+=11){const [x,y]=pt(d),q=w*.5*Math.sin(Math.min(1,(d-6)/30)*1.57)*(1-(d-12)/125);R.push([x+q,y]);d===12?G.moveTo(x-q,y):G.lineTo(x-q,y)}for(let i=R.length-1;i>=0;i--)G.lineTo(R[i][0],R[i][1]);G.closePath();G.fillStyle=on?'rgba(255,238,160,.6)':dark?`rgba(206,222,255,${near?.3:.16})`:`rgba(255,255,255,${near?.46:.24})`;G.fill();
 if(near){G.lineCap='round';G.strokeStyle=on?'rgba(255,252,226,.95)':dark?'rgba(226,236,255,.8)':'rgba(255,255,255,.95)';G.lineWidth=1.8;for(let k=0;k<4;k++){const u=((S.t*(on?1.5:.8)+k/4)%1),d=16+u*92,[x,y]=pt(d),[x2,y2]=pt(d+11),q=(k%2?1:-1)*w*.2*(1-u);G.globalAlpha=Math.sin(u*Math.PI);G.beginPath();G.moveTo(x+q,y);G.quadraticCurveTo(x+q*2.2,(y+y2)/2,x2+q*.4,y2);G.stroke()}G.globalAlpha=1}
 if(near&&!on){/* a small open bracket: room for one */const x=X(softX(b,s,GAP,lean)),y=Y(b.y-GAP);G.strokeStyle=dark?'rgba(255,240,190,.75)':'rgba(255,253,238,.95)';G.lineWidth=2.2;G.beginPath();G.arc(x,y,13*Z,.5,Math.PI-.5);G.stroke()}}};
const handle=(x,y,press,t)=>{/* a drawn hand */G.save();G.translate(x,y);G.scale(1.15,1.15);if(press){G.strokeStyle='rgba(255,250,225,.95)';G.lineWidth=3;for(const q of[0,.5]){const u=(t*.9+q)%1;G.globalAlpha=1-u;G.beginPath();G.arc(0,-2,10+u*24,0,7);G.stroke()}G.globalAlpha=1;G.scale(.94,.94)}G.beginPath();G.moveTo(-5,0);G.bezierCurveTo(-6,-9,6,-9,5,0);G.lineTo(5,15);G.bezierCurveTo(8,12,13,14,13,18);G.bezierCurveTo(17,16,21,19,20,24);G.bezierCurveTo(25,24,26,29,25,34);G.lineTo(22,50);G.lineTo(-3,50);G.bezierCurveTo(-6,40,-16,34,-15,27);G.bezierCurveTo(-13,22,-8,25,-5,30);G.closePath();G.fillStyle='#fff8e6';G.fill();G.strokeStyle='#3b2d22';G.lineWidth=2.4;G.lineJoin='round';G.stroke();G.restore()};
const LINES={after:['After you!','No, after you.','I insist.','Do go ahead.','Your turn, dear.'],never:['Oh, I couldn\u2019t.','You first, dear.','After you, always.'],help:['Tuck in!','Behind me, quick!','I\u2019ve got you.'],atk:[['Now? Now!','I\u2019m off!'],['Oh!'],['Not finished at all!','Fooled you!'],['And one, and two.'],['Hither!','Thither!'],['My kind of weather.','At last, a breeze.']],spr:[['Nearly there! Nearly!'],['After me, actually.'],['Ha!'],['And one, and two.'],['Together!'],['Mind yourselves.']],bluff:['Oh, I\u2019m finished\u2026','Leave me here\u2026']};
const speak=(i,k)=>{const b=S.B[i];if(!b||talk.length>1||Math.abs(b.y-cam)>420)return;let l=LINES[k];if(k==='atk'||k==='spr')l=b.who>=0?l[b.who]:null;if(!l)return;talk.push({i,s:l[Math.random()*l.length|0],t:0})};
const draw=dt=>{const g=G,p=S.B[0],al=scene==='fly'&&!frozen?clamp(acc/DT,0,1):1;clock+=dt;const t=clock,T=S.t;g.setTransform(DPR,0,0,DPR,0,0);
 const bx=b=>lerp(b.ox??b.x,b.x,al),by=b=>lerp(b.oy??b.y,b.y,al),py=by(p);
 const want=py+(p.sl>0?-26:p.v<V0*.9?12:-(p.v-V0)*.35);camV=lerp(camV,want-py,1-Math.exp(-dt*4));cam=py+camV;lay();
 const lo=cam-(H-ax)/Z,hi=cam+ax/Z,vis=(y,r=60)=>y>lo-r&&y<hi+r;
 for(const [k,c] of tiles){const y=Y((k+1)*CH);if(y<H&&y+CH*Z>0)g.drawImage(c,0,Math.floor(y),W,Math.ceil(CH*Z)+1)}
 const C=S.C;for(const q of ponds)if(vis(q.y,q.a.h/2))putC(g,q.a,X(200),Y(q.y),Z);
 if(vis(S.L,30)){/* the line of reeds and flags */for(let x=mid(C,S.L)-150;x<=mid(C,S.L)+150;x+=20){g.fillStyle=((x/20|0)%2)?'#fff8e6':'#b8392a';g.fillRect(X(x),Y(S.L)-4*Z,20*Z,8*Z)}g.strokeStyle='#3b2d22';g.lineWidth=1.6;g.strokeRect(X(mid(C,S.L)-150),Y(S.L)-4*Z,300*Z,8*Z)}
 C.bells.forEach((b,i)=>{if(!vis(b.y,90))return;const m=mid(C,b.y),w=wide(C,b.y),y=Y(b.y),k=S.bells[i]>=0;g.strokeStyle=k?'rgba(120,90,60,.4)':PC.dark?'#ffd676':'#b8392a';g.lineWidth=3;g.setLineDash([4,9]);g.beginPath();g.moveTo(X(m-w),y);g.lineTo(X(m+w),y);g.stroke();g.setLineDash([]);const e=fx.find(f=>f.k==='ring'&&f.b===i);putC(g,SPR.bell,X(m+w-8),y-6,Z,e?Math.sin(e.t*22)*.12*(1-e.t/e.d):0)});
 if(vis(C.hat.y+ladyY(),60)){const y=C.hat.y+ladyY();putC(g,SPR.lady,X(roadX(C,y)),Y(y),Z,Math.sin(t*3)*.05)}
 for(let i=0;i<C.f.length;i++){const q=C.f[i];if(q.y>hi+230)continue;if((q.y2||q.y)<lo-230)continue;
  if(q.k==='lift')putC(g,SPR.lift,X(q.x),Y(q.y),Z*(1+.05*Math.sin(t*3+i)),t*1.5);
  else if(q.k==='chim'){const u=puffs(q,T);if(u)putC(g,SPR.puff,X(q.x),Y(q.y),Z*(1.15+.1*Math.sin(t*5)),t*.8);putC(g,SPR.chim,X(q.x),Y(q.y),Z);if(u)for(let j=0;j<3;j++){const v=(t*.8+j/3)%1;g.globalAlpha=(1-v)*.8;putC(g,SPR.smoke,X(q.x+v*16),Y(q.y+v*30),Z*(.7+v));g.globalAlpha=1}}
  else if(q.k==='whirl')putC(g,SPR['whirl'+q.s],X(q.x),Y(q.y),Z*q.r/185,q.s*t*.75);
  else if(q.k==='swell'){g.lineCap='round';const P=210*TAU,n0=Math.floor((lo/210-T*.55-Math.PI/2)/TAU);for(let n=n0;n<n0+4;n++){const y=((n*TAU+Math.PI/2)+T*.55)*210;if(!vis(y,80))continue;for(let r=0;r<3;r++){g.strokeStyle=r?`rgba(30,80,104,${.36-r*.1})`:'rgba(255,255,255,.85)';g.lineWidth=r?6-r:3.4;g.beginPath();for(let x=-ox/Z-10;x<=vw-ox/Z+20;x+=22){const v=Y(y-r*13)+Math.sin(x*.045+n*2)*8*Z;x<=-ox/Z-10?g.moveTo(X(x),v):g.lineTo(X(x),v)}g.stroke()}}}}
 for(const s of S.ships)if(vis(s.y,280)){g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.moveTo(X(s.x-14),Y(s.y-50));g.lineTo(X(s.x-46),Y(s.y-250));g.lineTo(X(s.x+46),Y(s.y-250));g.lineTo(X(s.x+14),Y(s.y-50));g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2.4;g.setLineDash([14,9]);g.lineDashOffset=-T*40;for(const k of[-24,0,24]){g.beginPath();g.moveTo(X(s.x+k*.5),Y(s.y-60));g.lineTo(X(s.x+k*1.3),Y(s.y-225));g.stroke()}g.setLineDash([]);putC(g,SPR.ship,X(s.x),Y(s.y),Z,Math.sin(t+s.x)*.03)}
 for(let i=0;i<3;i++){const y=lo+((i*433-cam*.16-t*9)%1300+1300)%1300-250;putC(g,SPR.cloud[i%2],X(60+i*140+Math.sin(i*9)*60),Y(y),Z*1.2)}
 for(const b of S.B){if(b.m==='off'||!vis(b.y))continue;g.globalAlpha=PC.dark?.34:.2;putC(g,SPR.shadow,X(bx(b)+17),Y(by(b)-30),Z*.66*(arts[b.i].z));g.globalAlpha=1}
 wind(frozen?0:dt,vis);
 /* soft air */if(!S.over||1){let nr=null,nd=1e9;for(const b of S.B){if(!b.i||b.m==='off'||b.fin)continue;const d=b.y-p.y;if(d>16&&d<230){const v=Math.abs(b.x-p.x)+d*.7;if(v<nd){nd=v;nr=b}}}const lk=p.lo>0&&p.sh>.35?S.B[p.lo]:null;for(const b of S.B)if(b.i&&b.m!=='off'&&!b.fin&&vis(b.y,120)&&!p.fin)soft(b,b===(lk||nr),b===lk)}
 C.corn.forEach((c,i)=>{if(S.corn[i]||!vis(c[1],20))return;putC(g,SPR.corn,X(c[0]),Y(c[1])+Math.sin(t*4+i)*2,Z)});
 if(C.parcel&&!S.pk&&vis(C.parcel.y,50))putC(g,SPR.parcel,X(C.parcel.x),Y(C.parcel.y)+Math.sin(t*2)*4,Z,Math.sin(t*1.6)*.08);
 /* birds, those behind first */
 const order=S.B.filter(b=>b.m!=='off'&&vis(b.y)).sort((a,b)=>a.i===0?1:b.i===0?-1:a.y-b.y);
 for(const b of order){const x=X(bx(b)),y=Y(by(b)),me=b.i===0,tired=clamp(1-b.br/(me?1:b.lg)*1.0,0,1),act=b.who===2&&b.m!=='atk'&&b.m!=='spr'&&b.br>.3;let red=b.pf>0?1:Math.pow(tired,1.5);if(act)red=.9;
  /* slow deep strokes at rest, quick ones when it matters, a flutter when there is nothing left */
  const rate=b.pf>0?17:b.fin?3:6+b.e*19;b.ph=(b.ph??b.i*1.7)+dt*rate*(frozen?.5:1);let fold=b.pf>0?.45+.3*Math.sin(b.ph):b.e>.12||frozen?(.5-.5*Math.cos(b.ph))*(.35+.6*b.e):b.sh>.4?.02+.03*Math.sin(b.ph*.4):Math.max(0,Math.sin(b.ph*.32))*.35;if(b.fin&&b.v<V0*.6)fold=.95;if(b.sl>0)fold=.75;
  if(me){g.globalAlpha=.55+.45*b.ch;putC(g,SPR.halo,x,y,Z*(1+.22*b.ch));g.globalAlpha=1}
  const rot=clamp(b.vx/520,-.4,.4)+(b.pf>0?Math.sin(t*19)*.1:0);putBird(g,arts[b.i],x,y,fold,red,rot,Z*(me?1:.82)*(b.sl>0?1.05:1));
  if(!frozen&&(b.pf>0||act||tired>.72&&b.e>.5)&&Math.random()<dt*(me?7:3))pop('puff',{x:b.x+(Math.random()-.5)*8,y:b.y+30,d:.7});if(!frozen&&b.sl>0&&Math.random()<dt*26)pop('streak',{x:b.x+(Math.random()-.5)*34,y:b.y-20,d:.35});
  if(b.fl===0&&!me&&S.trust>=.6&&!b.fin){/* a friend who would go in front for you */g.fillStyle='#d2402f';const hx=x+13*Z,hy=y-24*Z,s=1+.12*Math.sin(t*5);g.save();g.translate(hx,hy);g.scale(s,s);g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-9,-1,-5,-8,0,-3.4);g.bezierCurveTo(5,-8,9,-1,0,5);g.fill();g.strokeStyle='#fff8e6';g.lineWidth=1.4;g.stroke();g.restore()}}
 gauge(g,p,X(bx(p)),Y(by(p)),t);
 fog(g,p,X(bx(p)),Y(by(p)));
 effects(g,dt,p);
 /* what they say */for(const q of talk){q.t+=dt;const b=S.B[q.i],a=Math.min(1,q.t*12,(1.9-q.t)*12);if(a<=0||!vis(b.y))continue;g.globalAlpha=a;g.font='italic 700 14px Georgia,"Times New Roman",serif';const w=g.measureText(q.s).width+18,x=clamp(X(b.x)+(b.x>200?-1:1)*(w/2+18),w/2+6,W-w/2-6),y=Y(b.y)-6;g.beginPath();g.roundRect(x-w/2,y-15,w,28,9);g.fillStyle='#fffaf0';g.fill();g.strokeStyle='#3b2d22';g.lineWidth=1.6;g.stroke();g.fillStyle='#3b2d22';g.textAlign='center';g.fillText(q.s,x,y+4.5);g.globalAlpha=1}talk=talk.filter(q=>q.t<1.9);
 if(scene==='fly')hud(g,p,t)};
const ladyY=()=>Math.min(S.t,200)*26-700*.6;
const gauge=(g,p,x,y,t)=>{if(p.fin||scene!=='fly')return;const r=43*Z,cap=S.T.lungs,u=clamp(p.br/cap,0,1),a0=Math.PI*.82,a1=Math.PI*.18;g.lineCap='round';g.strokeStyle='rgba(40,28,20,.75)';g.lineWidth=9;g.beginPath();g.arc(x,y,r,a0,a1,true);g.stroke();if(u>.01){g.strokeStyle=p.pf>0||u<.2?(Math.sin(t*14)>0?'#ff6a4a':'#c8321f'):u<.45?'#f2b03c':'#9fdc7a';g.lineWidth=5.6;g.beginPath();g.arc(x,y,r,a0,a0-(a0-a1)*u,true);g.stroke()}g.strokeStyle='rgba(40,28,20,.6)';g.lineWidth=1.5;for(let i=1;i<4;i++){const a=a0-(a0-a1)*i/4;g.beginPath();g.moveTo(x+Math.cos(a)*(r-3),y+Math.sin(a)*(r-3));g.lineTo(x+Math.cos(a)*(r+3),y+Math.sin(a)*(r+3));g.stroke()}
 /* three feathers fill while you rest behind somebody: then you can fling */if(p.ch>.04||p.sh>.5)for(let i=0;i<3;i++){const v=clamp(p.ch*3-i,0,1),fx0=x+(i-1)*15*Z,fy=y+r+13;g.save();g.translate(fx0,fy);g.rotate((i-1)*.22);const s=v>=1&&p.ch>=1?1.12+.1*Math.sin(t*9):1;g.scale(s,s);g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(-6,0,0,-9);g.quadraticCurveTo(6,0,0,8);g.fillStyle='rgba(40,28,20,.55)';g.fill();if(v>0){g.save();g.clip();g.fillStyle=v>=1?'#ffe27a':'#fff6da';g.fillRect(-7,8-17*v,14,17*v);g.restore()}g.strokeStyle='#3b2d22';g.lineWidth=1.5;g.stroke();g.restore()}};
let FOG=null;const fog=(g,p,x,y)=>{const land=S.C.land,a=Math.max(p.fogd||0,0),night=land===3?.5:0;if(a<.02&&!night)return;const dark=land===3,R=((dark?235:135)+75*S.T.eyes)*Z;if(!FOG||FOG.dark!==dark||FOG.R!==R){const c=mk(256,256),q=c.getContext('2d'),r=q.createRadialGradient(128,128,0,128,128,128);const col=dark?'10,14,38':'226,232,220';r.addColorStop(0,`rgba(${col},0)`);r.addColorStop(.42,`rgba(${col},0)`);r.addColorStop(.8,`rgba(${col},.86)`);r.addColorStop(1,`rgba(${col},.97)`);q.fillStyle=r;q.fillRect(0,0,256,256);FOG=c;FOG.dark=dark;FOG.R=R;FOG.col=`rgba(${col},.97)`}
 g.globalAlpha=dark?Math.max(night,a*.9):a*.95;const s=R*2,L=x-s,T=y-s*1.15,w=s*2,h=s*2;g.drawImage(FOG,L,T,w,h);g.fillStyle=FOG.col;if(T>0)g.fillRect(0,0,W,T);if(T+h<H)g.fillRect(0,T+h,W,H-T-h);const y0=Math.max(0,T),hh=Math.min(H,T+h)-y0;if(L>0)g.fillRect(0,y0,L,hh);if(L+w<W)g.fillRect(L+w,y0,W-L-w,hh);
 if(!dark){g.globalAlpha=a*.5;for(let i=0;i<4;i++){const yy=((i*260+clock*16-cam*.3)%(H+300)+H+300)%(H+300)-150;g.fillStyle='rgba(255,255,252,.5)';g.beginPath();g.ellipse(W*(.2+.25*i)+Math.sin(clock*.3+i)*40,yy,150,20,0,0,7);g.fill()}
  /* you hear them before you see them: small calls in the white */for(const b of S.B){if(!b.i||b.m==='off'||b.fin)continue;const d=b.y-p.y;if(d<130||d>420)continue;const v=(clock*.8+b.i*.37)%1;g.globalAlpha=a*(1-v)*.9;g.strokeStyle='#3b4a3c';g.lineWidth=2;for(const k of[-1,1]){g.beginPath();g.arc(X(b.x),Y(b.y),(5+v*13)*Z,k>0?-.6:Math.PI-.6,k>0?.6:Math.PI+.6);g.stroke()}}}g.globalAlpha=1};
const effects=(g,dt,p)=>{for(const f of fx){f.t+=dt;const u=f.t/f.d;if(u>=1)continue;const x=X(f.x),y=Y(f.y);g.globalAlpha=1-u*u;switch(f.k){
 case'puff':putC(g,SPR.smoke,x,y+u*26,Z*(.45+u*.7));break;
 case'streak':g.strokeStyle='#fffbe6';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+30*Z);g.stroke();break;
 case'rim':g.strokeStyle=f.c||'#fff3b8';g.lineWidth=(1-u)*6+1;g.beginPath();g.arc(x,y,(f.r||20)+u*(f.q||50)*Z,0,7);g.stroke();break;
 case'ring':break;
 case'feather':{const a=f.a,r=u*f.q;g.save();g.translate(x+Math.cos(a)*r,y+Math.sin(a)*r+u*u*40);g.rotate(a+u*4);g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(-5,0,0,-8);g.quadraticCurveTo(5,0,0,8);g.fillStyle=f.c;g.fill();g.strokeStyle='rgba(59,45,34,.7)';g.lineWidth=1;g.stroke();g.restore();break}
 case'grain':{const a=u*u;putC(g,SPR.corn,lerp(x,46,a),lerp(y,IT+34,a),Z*(1-.5*u));break}
 case'w':label(g,f.s,clamp(x,50,W-50),y-u*36*Z,f.px||20,f.c,f.o);break}}g.globalAlpha=1;fx=fx.filter(f=>f.t<f.d)};
const burst=(b,n,q=70,cs=['#fff8e6','#ffe27a'])=>{if(calm())n=Math.min(n,4);for(let i=0;i<n;i++)pop('feather',{x:b.x,y:b.y,a:i*TAU/n+Math.random()*.5,q:q*(.6+Math.random()*.6)*Z,d:.8+Math.random()*.4,c:cs[i%cs.length]})};
/* the way there, on one line: where everybody is, and how far one breath will carry you */
const hud=(g,p,t)=>{const x0=108,x1=W-88,y=IT+33,w=Math.min(x1-x0,420),L0=(x0+x1-w)/2,left=S.L-p.y,z=smooth(5200,3400,left),a=lerp(0,S.L-3600,z),pos=v=>L0+clamp((v-a)/(S.L-a),0,1)*w;
 g.lineCap='round';g.strokeStyle='#3b2d22';g.lineWidth=9;g.beginPath();g.moveTo(L0,y);g.lineTo(L0+w,y);g.stroke();g.strokeStyle='#f8ecd0';g.lineWidth=5.6;g.beginPath();g.moveTo(L0,y);g.lineTo(L0+w,y);g.stroke();
 const reach=p.y+(p.br/.122/S.T.cost)*V0*1.27,go=reach>=S.L&&left>0;g.strokeStyle=go?(Math.sin(t*10)>0?'#e8562f':'#ffb84a'):'#93c96c';g.lineWidth=5.6;g.beginPath();g.moveTo(pos(p.y),y);g.lineTo(pos(reach),y);g.stroke();
 S.C.bells.forEach((b,i)=>{const X0=pos(b.y);if(b.y<a)return;g.fillStyle=S.bells[i]>=0?'#b9a88a':'#b8392a';g.beginPath();g.moveTo(X0,y-15);g.lineTo(X0-5,y-5);g.lineTo(X0+5,y-5);g.fill();g.strokeStyle='#fff8e6';g.lineWidth=1;g.stroke()});
 g.beginPath();g.ellipse(L0+w+3,y,11,8,0,0,7);g.fillStyle='#6fb3b8';g.fill();g.strokeStyle='#3b2d22';g.lineWidth=2;g.stroke();
 for(const b of S.B)if(b.i&&b.fl>=0&&b.y>a){g.fillStyle=lookOf(b).b;g.beginPath();g.arc(pos(b.y),y+(b.fl===0?9:0),3,0,7);g.fill();g.strokeStyle='#3b2d22';g.lineWidth=1;g.stroke()}
 g.save();g.translate(pos(p.y),y-1);g.scale(.62,.62);g.rotate(Math.PI/2);g.drawImage(arts[0].B,-17,-24,34,64);g.restore();
 if(S.L-p.y<2600&&!p.fin){/* the pond is near */const v=(S.L-p.y)/2600,Xp=X(200),Yp=IT+94;if(Y(S.L)<IT+70){g.save();g.translate(clamp(X(mid(S.C,S.L)),60,W-60),Yp);const s=1.25-v*.4+.05*Math.sin(t*7);g.scale(s,s);g.beginPath();g.moveTo(0,-22);g.lineTo(9,-11);g.lineTo(-9,-11);g.closePath();g.fillStyle='#b8392a';g.fill();g.strokeStyle='#fff8e6';g.lineWidth=1.6;g.stroke();g.beginPath();g.ellipse(0,3,20,12,0,0,7);g.fillStyle='#6fb3b8';g.fill();g.strokeStyle='#3b2d22';g.lineWidth=2.2;g.stroke();g.beginPath();g.moveTo(-9,3);g.quadraticCurveTo(-4,-1,0,3);g.quadraticCurveTo(4,-1,9,3);g.strokeStyle='#fff';g.stroke();g.restore()}}
 if(S.pos!==hud.p||S.B.length!==hud.n){const up=S.pos<hud.p;hud.p=S.pos;hud.n=S.B.length;$('pl').textContent=S.pos||1;$('of').textContent='/'+(S.B.length-1);const e=$('place');e.classList.toggle('in',S.pos<=S.C.need);if(up){e.classList.remove('up');void e.offsetWidth;e.classList.add('up')}}
 if(S.bag.includes('vane')&&!p.fin)vane(g,p,t);
 /* the hand */hint(g,p,t)};
/* the weather vane: what the air will do beyond the top of the picture, small, where it will be */
const vane=(g,p,t)=>{const top=cam+ax/Z,y=IT+76;let n=0;for(const q of S.C.f){const d=q.y-top;if(d<-10||d>720||n>4||!['lift','chim','whirl','gust'].includes(q.k))continue;n++;const s=.75+.25*(1-d/720);g.globalAlpha=.55+.45*(1-d/720);const x=q.k==='gust'?X(mid(S.C,q.y)):X(q.x);g.beginPath();g.arc(x,y,17*s,0,7);g.fillStyle='#fffaf0';g.fill();g.strokeStyle='#3b2d22';g.lineWidth=1.8;g.stroke();if(q.k==='gust'){g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(x-q.s*9*s,y);g.lineTo(x+q.s*9*s,y);g.moveTo(x+q.s*3*s,y-5*s);g.lineTo(x+q.s*9*s,y);g.lineTo(x+q.s*3*s,y+5*s);g.stroke()}else if(q.k==='whirl'){g.lineWidth=2.4;g.beginPath();g.arc(x,y,9*s,q.s>0?-2.4:-.7,q.s>0?1.6:3.3);g.stroke();/* the dot is the good side */el(g,x-q.s*9*s,y,3,3,'#b8392a')}else putC(g,SPR[q.k],x,y,q.k==='lift'?.29*s:.52*s,q.k==='lift'?t*1.5:0);g.globalAlpha=1}};
const hint=(g,p,t)=>{if(S.over)return;const y=Math.min(H-IB-112,ax+112*Z);if(frozen){handle(W/2,y,1,t);return}if(idle<2)return;const fresh=!D.did.hold||!D.did.slide,first=D.at<1&&!D.fin;if(!fresh&&!(S.t<6&&S.t>2&&D.at<4))return;if(p.sh>.5||D.did.slide&&!D.did.hold){if(p.ch>.6||p.sh<.3)handle(W/2,y,1,t);return}let b=null,m=1e9;for(const o of S.B)if(o.i&&o.m!=='off'&&o.y-p.y>16&&o.y-p.y<260&&o.y-p.y<m){m=o.y-p.y;b=o}const d=b?(softX(b,b.x>p.x?-1:1,GAP,0)>p.x?1:-1):1,u=(t*.75)%1,e=smooth(.15,.8,u);g.globalAlpha=Math.min(1,u*6,(1-u)*6);for(const [c,l]of[['rgba(59,45,34,.8)',7],['#fffae1',4]]){g.strokeStyle=c;g.lineWidth=l;g.setLineDash([3,9]);g.beginPath();g.moveTo(W/2-d*46,y);g.lineTo(W/2+d*56,y);g.stroke()}g.setLineDash([]);handle(W/2+d*(-46+100*e),y,0,t);g.globalAlpha=1};
/* ---- what is kept ---- */
const KEY='after-you-duck-1',isO=o=>!!o&&typeof o==='object'&&!Array.isArray(o),num=(v,d,a,b)=>Number.isFinite(v)?clamp(v,a,b):d;
const fresh=()=>({v:1,at:0,max:0,fin:0,seed:1,ducks:{pip:0},trio:['pip'],packs:[],bag:[],food:'',feathers:Array(48).fill(0),best:Array(48).fill(0),corn:0,cards:[],since:0,dry:0,miss:0,trust:.3,mute:false,did:{},res:null,snap:null,hat:0,gold:0,total:0});
const ids=DUCKS.map(d=>d.id),pids=PACKS.map(d=>d.id);
const mend=o=>{const f=fresh();if(!isO(o)||o.v!==1)return f;const D={...f};D.at=Math.floor(num(o.at,0,0,48));D.max=Math.floor(num(o.max,D.at,D.at,48));D.fin=o.fin?Math.min(2,o.fin|0||1):0;D.seed=Math.floor(num(o.seed,1,1,1e9));if(isO(o.ducks))for(const i of ids)if(i in o.ducks)D.ducks[i]=Math.floor(num(o.ducks[i],0,0,3));
 if(Array.isArray(o.trio)){const t=[...new Set(o.trio.filter(i=>i in D.ducks))].slice(0,3);if(t.length)D.trio=t}if(Array.isArray(o.packs))D.packs=[...new Set(o.packs.filter(i=>pids.includes(i)))];if(Array.isArray(o.bag))D.bag=[...new Set(o.bag.filter(i=>D.packs.includes(i)))].slice(0,2);D.food=FOODS.some(q=>q.id===o.food)?o.food:'';
 for(const k of['feathers','best'])if(Array.isArray(o[k]))D[k]=D[k].map((_,i)=>Math.floor(num(o[k][i],0,0,k==='best'?20:7)));if(Array.isArray(o.cards))D.cards=[...new Set(o.cards.filter(i=>Number.isInteger(i)&&i>=0&&i<CARDS.length))];D.corn=Math.floor(num(o.corn,0,0,99999));D.total=Math.floor(num(o.total,0,0,1e6));D.since=num(o.since,0,0,9);D.dry=num(o.dry,0,0,9);D.miss=num(o.miss,0,0,9);D.trust=num(o.trust,.3,.1,.6);D.mute=!!o.mute;D.hat=o.hat?1:0;D.gold=o.gold?1:0;if(isO(o.did))for(const k of['hold','slide','pond'])if(o.did[k])D.did[k]=1;
 const r=o.res;if(isO(r)&&Number.isInteger(r.j)&&r.j>=0&&r.j<48&&Array.isArray(r.offer)&&Array.isArray(r.f)&&r.offer.every(q=>isO(q)&&nameOf(q)))D.res={j:r.j,place:num(r.place,9,1,20),of:num(r.of,12,1,20),f:[!!r.f[0],!!r.f[1],!!r.f[2]],corn:num(r.corn,0,0,999),offer:r.offer.slice(0,3),took:Math.floor(num(r.took,0,0,7)),card:Number.isInteger(r.card)&&CARDS[r.card]?r.card:-1,got:typeof r.got==='string'?r.got.slice(0,80):''};
 const s=o.snap;if(!D.res&&isO(s)&&Number.isInteger(s.n)&&s.n>=0&&s.n<24&&Array.isArray(s.B)&&s.B.length>2&&s.B.every(b=>isO(b)&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&Number.isFinite(b.v))&&isO(s.st)&&isO(s.T)&&Number.isInteger(s.j)&&s.j>=0&&s.j<48)D.snap=s;return D};
const CARDS=['Dear Ducks, I have set off early. My hat is red, so that you can find me. Love, Mrs. Bunn','Walked all morning. A sheep has joined me. We do not agree about gates.','Wind took my sandwich. It is ahead of us both now.','Dear Pip, lead a little, rest a little. That is all I know about anything.','Borrowed a donkey. The donkey has not been told how far it is.','High up. A goat looked at my hat for an hour. I still have the hat.','Shouted \u201cHello\u201d at a mountain. It was very well brought up.','The donkey says after me. I say after you. We have been here since Tuesday.',
'Rowing through soup, I think. If you hear humming, that is me.','A frog gave a speech. It was about flies. It was good.','Lost one boot. Found two others. I am ahead on boots.','Dear all, in fog the one in front is only pretending to know.','Took the tram to the end of the line. Then I asked for the next line.','Nobody here sleeps. Somebody was watering a lamp post, politely.','A baker gave me a bag of oats. \u201cWho for?\u201d he said. I said it was a long story with wings.','My umbrella has gone on without me. I hope it writes.',
'It is calm in the middle of a storm. I had tea there. Do not stay for a second cup.','I can see the sea! It is mostly sea.','Whale. Just the one. Very civil.','I got here first. I always do, I leave in August. There is room for everybody. Do not tell the others, they enjoy the hurry.'];
let D=fresh();
const save=()=>{D.mute=mute;if(scene==='fly'&&S&&!S.end&&S.t>1){const {C,...r}=S;D.snap={...r,j:S.j,ev:[]}}try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
const feathers=()=>D.feathers.reduce((a,f)=>a+(f&1)+(f>>1&1)+(f>>2&1),0);
/* 0 to 23 is the way there, 24 to 47 the way home, the other way round */
const stageOf=j=>j<24?j:47-j,destOf=j=>j<24?STAGES[j][0]:j===47?'Home':STAGES[46-j][0];
const nameOf=q=>(q.k==='duck'?DUCKS:q.k==='pack'?PACKS:q.k==='food'?FOODS:[]).find(d=>d.id===q.id);
/* ---- a flight begins ---- */
const lift=(j,snap)=>{const n=stageOf(j),home=j>23?1:0;closeSheet();fx=[];talk=[];tiles.clear();jobs=[];acc=0;camV=0;hud.p=0;hud.n=0;D.res=null;
 if(snap){S=snap;S.C=course(S.n,S.home);S.L=S.C.L;S.ev=[];/* already over the line: let it finish */frozen=!S.over}else{D.seed++;S=newFlight(n,home,{trio:D.trio,bag:D.bag,food:D.food,lv:D.ducks,trust:D.trust,seed:D.seed});S.j=j;D.food='';frozen=false}
 D.snap=null;setPal(S.C.land,S.home);SPR=sprites(Z*DPR,S.C.land);dress();scene='fly';cam=S.B[0].y;lay(true);idle=0;letGo();S.B.forEach(b=>{b.ox=b.x;b.oy=b.y});save()};
const events=()=>{for(const e of S.ev){const p=S.B[0];switch(e[0]){
 case'tuck':if(S.t-(S.tuckT||-9)>1.2){SFX.tuck();pop('rim',{x:p.x,y:p.y,r:34,q:14,d:.35})}S.tuckT=S.t;break;
 case'sling':{const u=e[1],c=S.chain;SFX.sling(u,Math.min(5,c));pop('rim',{x:p.x,y:p.y,r:26,q:30+u*46,d:.45});burst(p,Math.round(3+u*7),50+u*50,D.gold?['#ffd84a','#ffe98a']:undefined);break}
 case'leap':{const n=e[1];SFX.leap(n);words(p.x,p.y+46,n>1?`${n} in a row  +${e[2]}`:`+${e[2]}`,{px:17+Math.min(10,n*2),c:n>3?'#ffe27a':'#fffaf0'});if(n>=3)burst(p,6+n*2,90);break}
 case'corn':S.cn=S.t-(S.ct||-9)<1.1?(S.cn||0)+1:0;S.ct=S.t;SFX.corn(S.cn);pop('grain',{x:e[1],y:e[2],d:.55});break;
 case'lift':SFX.lift();pop('rim',{x:e[1],y:e[2],r:20,q:60,d:.6,c:'#ffcf80'});break;
 case'whirl':SFX.lift();words(p.x,p.y+50,'Wheee!',{px:19});break;
 case'bell':pop('ring',{x:0,y:0,b:e[1],d:2});if(e[2]===0){SFX.bell(1);words(p.x,p.y+60,`+${e[3]}`,{px:30,c:'#ffe27a',d:1.4});burst(p,14,120);}else SFX.bell(0);break;
 case'parcel':SFX.parcel();burst(p,10,90,['#4f86c0','#fff1cf']);openParcel(p);break;
 case'puffed':SFX.puffed();break;case'flask':SFX.take();words(p.x,p.y+50,'Gulp!',{px:22});break;
 case'bump':SFX.bump();break;case'broom':SFX.broom();setTimeout(()=>{if(S&&scene==='fly'){const a=S.B[S.B.length-1];if(a.m==='broom')talk.push({i:a.i,s:'Come along, dear.',t:0})}},900);break;
 case'trust':{const m=S.B.find(b=>b.fl===0&&b.i);if(m){SFX.take();talk.push({i:m.i,s:'You did your share.',t:0})}break}
 case'help':SFX.quack(1.2);break;case'say':speak(e[1],e[2]);break;case'atk':{const b=S.B[e[1]];if(Math.abs(b.y-p.y)<400){SFX.quack(.85+b.who*.08);pop('rim',{x:b.x,y:b.y,r:20,q:40,d:.5,c:lookOf(b).b})}break}
 case'in':if(e[1]===0){SFX.fin(e[2]);const pl=e[2];words(p.x,p.y+30,pl===1?'First!':`${pl}${ord(pl)}`,{px:pl===1?44:pl<=S.C.need?34:24,c:pl<=S.C.need?'#ffe27a':'#fffaf0',d:2});burst(p,pl===1?30:pl<=3?16:8,pl===1?200:120,pl===1?['#ffd84a','#fff8e6','#e8562f','#8fd0c8']:undefined)}break;
 case'end':settle();return}}S.ev.length=0};
const ord=n=>n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th';
/* what is in the parcel is decided by the odds on the postcard page */
const openParcel=p=>{const r=rng(D.seed*17+S.j*3+5),left=CARDS.length-D.cards.length,k=parcel(r,D.since,left>0);if(k==='card'){const i=[...CARDS.keys()].find(i=>!D.cards.includes(i));D.cards.push(i);D.since=0;S.card=i;words(p.x,p.y+60,'A postcard!',{px:22,c:'#ffe27a',d:1.5})}else{D.since++;if(k==='food'){p.br=S.T.lungs;p.pf=0;words(p.x,p.y+60,'A snack!',{px:22,d:1.4})}else{S.st.corn+=12;words(p.x,p.y+60,'+12',{px:24,c:'#ffe27a',d:1.4})}}};
const makeOffer=j=>{const r=rng(D.seed*13+j*5+1),un=DUCKS.filter(d=>!(d.id in D.ducks)&&d.id!=='quill'),pk=PACKS.filter(d=>!D.packs.includes(d.id)),pick=(a,n)=>{a=[...a];const o=[];while(o.length<n&&a.length)o.push(a.splice(r()*a.length|0,1)[0]);return o},O=[];
 const nd=D.trio.length<3?2:D.dry>=1&&un.length?1+(r()<.35):r()<.4?1:0;for(const d of pick(un,nd))O.push({k:'duck',id:d.id});if(O.length<3)for(const d of pick(pk,1))O.push({k:'pack',id:d.id});for(const d of pick(FOODS,3-O.length))O.push({k:'food',id:d.id});return O.slice(0,3)};
const settle=()=>{const j=S.j,q=pay(S),r=q.feathers;let bits=0;r.forEach((f,i)=>{if(f)bits|=1<<i});const was=feathers();D.feathers[j]|=bits;D.best[j]=D.best[j]?Math.min(D.best[j],S.place):S.place;D.corn+=q.corn;D.total++;D.trust=clamp(.25+S.trust*.2,.25,.45);let got='';const f=feathers();
 if(f>=20&&!('quill'in D.ducks)){D.ducks.quill=0;got='Quill has joined you. Bells pay double.'}if(was<10&&f>=10)got='Ten feathers. Your bag now holds two things.';if(f>=40&&!D.gold){D.gold=1;got='Forty feathers. Your flings leave gold.'}if(f>=60&&!D.hat){D.hat=1;got='Sixty feathers. Somebody lent you a red hat.'}
 const again=j<D.at;if(q.ok)D.miss=0;else if(!again)D.miss++;D.res={j,place:S.place,of:S.B.length-1,f:r,corn:q.corn,offer:q.ok&&!again?makeOffer(j):[],took:0,card:S.card??-1,got};if(q.ok&&!again){D.at=j+1;D.max=Math.max(D.max,D.at)}
 D.snap=null;S.ev.length=0;scene='pond';save();showResult()};
/* ---- pages ---- */
const sheet=$('sheet'),paper=$('paper');let sheetTop=300,page='',acts={},sel='',leaf=0;
/* what is free between the edges, the sound button and the strip at the bottom */
const room=()=>H-IT-IB-112;
const show=(k,html,a={})=>{page=k;acts=a;paper.classList.toggle('tight',room()<450);paper.innerHTML=html;paper.dataset.k=k;paper.style.left=wideEnd()?'74%':'';sheet.classList.add('on');paper.style.animation='none';void paper.offsetWidth;paper.style.animation='';$('place').style.visibility='hidden';sheetTop=clamp(paper.offsetTop,IT+120,H*.7);paper.querySelectorAll('canvas[data-a]').forEach(paintIcon);music()};
const closeSheet=()=>{page='';sheet.classList.remove('on');paper.innerHTML='';$('place').style.visibility=''};
const icon=(k,id='')=>`<canvas data-a="${k}:${id}" aria-hidden="true"></canvas>`;
const paintIcon=c=>{const [k,id]=c.dataset.a.split(':'),w=c.clientWidth||64,h=c.clientHeight||60,q=Math.min(3,(window.devicePixelRatio||1)*1.2);c.width=w*q;c.height=h*q;const g=c.getContext('2d');g.scale(q,q);g.translate(w/2,h/2);g.lineCap=g.lineJoin='round';
 if(k==='duck'){const L=D.hat&&D.trio[0]===id?{...LOOK[id],x:'redhat'}:LOOK[id],s=Math.min(w/62,h/60)*.98/(L.z||1),a=birdArt(L,0,q*s);putBird(g,a,0,4*s,.12,0,0,s)}
 else if(k==='flock'){const s=Math.min(w/62,h/60),a=birdArt(FLOCK[+id],1,q*s);putBird(g,a,0,4*s,.12,0,0,s)}
 else if(k==='pack'||k==='food')thing(g,id,Math.min(w,h)/54);
 else if(k==='fe'){const s=h/38;g.scale(s,s);feather(g,+id[0],id[1]==='1')}
 else if(k==='corn'){corn(g,h/24)}else if(k==='map')journey(g,w,h,q,+id)};
const feather=(g,i,on)=>{g.save();g.rotate((i-1)*.12);g.beginPath();g.moveTo(0,17);g.lineTo(0,10);g.quadraticCurveTo(-11,4,-7,-8);g.quadraticCurveTo(-4,-16,1,-17);g.quadraticCurveTo(9,-9,8,0);g.quadraticCurveTo(7,7,0,10);g.fillStyle=on?['#f0b93c','#d2503c','#4f8fae'][i]:'#e4d6b4';g.fill();line(g,on?1.8:1.3,on?O:'#a08a68');g.beginPath();g.moveTo(0,10);g.quadraticCurveTo(1,-4,1,-13);line(g,1,on?O:'#a08a68');
 /* a mark for each, so that colour is not all */g.translate(.5,-2);if(i===0){g.beginPath();g.ellipse(0,0,4.4,2.8,0,0,7);g.fillStyle='#fff8e6';g.fill();line(g,1,on?O:'#a08a68')}if(i===1){for(const s of[-1,1])el(g,s*2.4,0,2,2,'#fff8e6'),line(g,1,on?O:'#a08a68')}if(i===2){g.fillStyle='#fff8e6';g.beginPath();for(let k=0;k<10;k++){const a=k*TAU/10-Math.PI/2,r=k%2?2:4.6;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();line(g,1,on?O:'#a08a68')}g.restore()};
const thing=(g,id,s)=>{g.scale(s,s);const b=(p,f,w=1.8)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=f;g.fill();line(g,w)};switch(id){
 case'flask':b([[-9,-10],[9,-10],[11,18],[-11,18]],'#7c9c6a');b([[-5,-19],[5,-19],[5,-10],[-5,-10]],'#c9b48a');g.fillStyle='#f8ecd0';g.fillRect(-6,-2,12,10);line(g,1);break;
 case'goggles':g.beginPath();g.moveTo(-23,-4);g.lineTo(23,-4);line(g,6,'#7a4a30');for(const k of[-1,1]){el(g,k*10,0,10,10,'#c9a24a');line(g,1.8);el(g,k*10,0,6.6,6.6,'#bfe3e6');line(g,1.4);el(g,k*10-2,-2,2,2,'#fff')}break;
 case'vane':g.beginPath();g.moveTo(0,20);g.lineTo(0,-16);line(g,2.6);b([[-20,-6],[8,-6],[8,-12],[21,-3],[8,6],[8,0],[-20,0]],'#d2503c');el(g,0,-18,3,3,'#f0b93c');line(g,1.4);break;
 case'whistle':el(g,-3,4,12,11,'#d9b04a');line(g,1.8);b([[-3,-7],[20,-7],[20,1],[6,2]],'#d9b04a');el(g,-3,4,4,4,'#5a4330');line(g,1);break;
 case'net':g.beginPath();g.moveTo(8,8);g.lineTo(20,21);line(g,4,'#8a5a34');el(g,-3,-4,14,14,'rgba(255,255,255,.6)');line(g,2.4);g.beginPath();for(let i=-10;i<=10;i+=5){g.moveTo(-3+i,-15);g.lineTo(-3+i,7);g.moveTo(-14,-4+i);g.lineTo(8,-4+i)}line(g,.9);break;
 case'scarf':b([[-18,-10],[18,-12],[19,-3],[-17,-1]],'#d2402f');b([[6,-4],[14,-5],[17,18],[8,19]],'#d2402f');g.fillStyle='#fff3d0';g.fillRect(-10,-11,5,10);g.fillRect(9,8,7,4);break;
 case'spring':g.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU*4,y=-16+i*.55;g.lineTo(Math.cos(a)*11,y+Math.sin(a)*3)}line(g,3.4);line(g,1.8,'#b9c4cc');b([[-14,17],[14,17],[14,21],[-14,21]],'#8a5a34');break;
 case'clapper':g.beginPath();g.moveTo(0,-19);g.lineTo(0,8);line(g,4);line(g,2,'#c9a24a');el(g,0,11,8,8,'#d9b04a');line(g,1.8);break;
 case'kite':b([[0,-20],[14,-3],[0,16],[-14,-3]],'#4f8fae');g.beginPath();g.moveTo(0,-20);g.lineTo(0,16);g.moveTo(-14,-3);g.lineTo(14,-3);line(g,1.2);g.beginPath();g.moveTo(0,16);g.quadraticCurveTo(8,20,3,24);line(g,1.6);break;
 case'pillow':b([[-19,-11],[19,-13],[17,0],[20,12],[-18,14],[-16,0]],'#fffaf0');g.beginPath();g.moveTo(-8,-4);g.quadraticCurveTo(0,1,8,-4);line(g,1.2);break;
 case'barley':for(const k of[-1,0,1]){g.save();g.rotate(k*.35);g.beginPath();g.moveTo(0,20);g.lineTo(0,-10);line(g,1.8,'#8a7430');for(let i=0;i<5;i++)for(const s of[-1,1]){el(g,s*3,-14+i*5,2.4,4,'#e8bf4a',s*.5);line(g,1)}g.restore()}break;
 case'berries':g.beginPath();g.moveTo(0,-18);g.lineTo(0,-4);line(g,2,'#5a7a3a');for(const [x,y]of[[-9,-3],[0,-6],[9,-3],[-5,5],[5,5],[0,13]]){el(g,x,y,5.6,5.6,'#4a3568');line(g,1.5);el(g,x-1.6,y-1.6,1.4,1.4,'#c9b0e8')}break;
 case'toast':g.beginPath();g.roundRect(-15,-10,30,26,4);g.fillStyle='#c98a44';g.fill();line(g,1.8);el(g,-8,-10,8,6,'#c98a44');el(g,8,-10,8,6,'#c98a44');g.fillStyle='#f4d590';g.fillRect(-11,-8,22,20);b([[-5,-3],[5,-5],[7,3],[-3,5]],'#ffe98a',1.2);break;
 case'soup':g.beginPath();g.arc(0,0,18,0,Math.PI);g.closePath();g.fillStyle='#d2503c';g.fill();line(g,1.8);el(g,0,0,18,5,'#8fae5a');line(g,1.6);for(const k of[-6,2])g.beginPath(),g.moveTo(k,-7),g.quadraticCurveTo(k+4,-12,k,-17),line(g,1.6,'#a89878');break}};
const featherRow=f=>`<span class="fe">${f.map((x,i)=>icon('fe',i+(x?'1':'0'))).join('')}</span>`;
const bitsOf=b=>[b&1,b>>1&1,b>>2&1];
/* the whole way south on one sheet, with the pond at the very bottom */
const spot=(i,w,h)=>{const row=i/23,l=i>>2;return[w*(.5+.33*Math.sin(i*.86+.4)*(l%2?1:1)),h*(.055+row*.845)]};
const journey=(g,w,h,q,j)=>{g.translate(-w/2,-h/2);g.save();g.beginPath();g.rect(0,0,w,h);g.clip();const c=mk(w/2.5,h/2.5),lg=c.getContext('2d'),im=lg.createImageData(c.width,c.height),keep=PC;const cols=LANDS.map(l=>{const p=PAL[l];return[rgb(p.low),rgb(p.mid),rgb(p.deep),p.wl]});for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const u=clamp(y/c.height*6.2-.1+(nz(x/15,y/15,4)-.5)*.5,0,5.99),k=u|0,a=cols[k],b=cols[Math.min(5,k+1)],t=smooth(.8,1,u-k),v=nz(x/23,y/23,8)*.65+nz(x/10,y/10,9)*.35,wl=lerp(a[3],b[3],t),L=mix(mix(a[0],a[1],clamp((v-wl)*3,0,1)),mix(b[0],b[1],clamp((v-wl)*3,0,1)),t),W0=mix(a[2],b[2],t),o=(y*c.width+x)*4,z=v<wl*.94?W0:L;im.data[o]=z[0];im.data[o+1]=z[1];im.data[o+2]=z[2];im.data[o+3]=255}lg.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);
 PC={ink:rgb('#3b2d22'),roof:rgb('#c8563b'),low:rgb('#f0e2b6'),mid:rgb('#d3d596'),wood:rgb('#7f9a5a'),shoal:rgb('#a9d0c8'),deep:rgb('#74a9b2')};const r=rng(3);for(let i=0;i<34;i++){const x=r()*w,y=r()*h*.9,k=Math.min(5,y/h*6.2|0);if([...Array(24).keys()].some(i=>Math.hypot(spot(i,w,h)[0]-x,spot(i,w,h)[1]-y)<26))continue;g.save();g.translate(x,y);g.scale(.8,.8);SYM[k===5?['wave','beast','boat'][i%3]:k===3?'house':k===1?'peak':k===2?'reed':['tree','hill','mill','house'][i%4]](g,r);g.restore()}
 g.strokeStyle='#b8392a';g.lineWidth=2.4;g.setLineDash([6,5]);g.beginPath();for(let i=0;i<=69;i++){const p=spot(i/3,w,h);i?g.lineTo(...p):g.moveTo(...p)}g.stroke();g.setLineDash([]);
 const P=spot(23,w,h);el(g,P[0],h-h*.045,w*.2,h*.05,'#5fb0b8');line(g,2);el(g,P[0],h-h*.045,w*.16,h*.034);line(g,1,'rgba(59,45,34,.4)');g.font='italic 700 15px Georgia,serif';g.textAlign='center';const tx=P[0]>w/2?P[0]-w*.32:P[0]+w*.32;g.lineWidth=4;g.strokeStyle='#f8ecd0';g.strokeText('The Pond',tx,h-7);g.fillStyle='#b8392a';g.fillText('The Pond',tx,h-7);
 const cur=j<24?j:47-j;for(let i=0;i<24;i++){const p=spot(i,w,h),jj=D.at>23&&!(D.at>=48)?47-i:i,done=j<24?i<j:i>cur||j>47,f=bitsOf(D.feathers[i]|D.feathers[47-i]);el(g,p[0],p[1],i===cur&&j<48?7:5.4,i===cur&&j<48?7:5.4,i===cur&&j<48?'#d2342a':done?'#fff8e6':'#d9c89c');line(g,1.8);if(done)f.forEach((x,k)=>{if(x){el(g,p[0]-6+k*6,p[1]+10,2,2,['#f0b93c','#d2503c','#4f8fae'][k]);line(g,.8)}})}
 if(j<48){const p=spot(cur,w,h),a=birdArt(LOOK[D.trio[0]],0,q*.62);putBird(g,a,p[0]+(p[0]>w/2?-26:26),p[1],.1,0,j<24?Math.PI:0,.62)}
 PC=keep;g.restore()};
const placeLine=r=>`${r.place}${ord(r.place)} of ${r.of}`;
const MISS=['The pond was full. You slept in a ditch.','No room. You slept in a bucket.','All the dry places were gone. A hedge took you in.'];
const showResult=()=>{const r=D.res;if(!r)return showNext();if(r.card>=0)return showCard(r.card,()=>{r.card=-1;save();showResult()});
 const ok=r.f[0],head=`<div class="row sp"><div><h2>${destOf(r.j)}</h2><p>${ok?placeLine(r):MISS[(r.j+r.place)%3]}</p></div>${featherRow(r.f)}</div>${r.got?`<p class="dare">${icon('fe','01')}<b>${r.got}</b></p>`:''}<div class="row" style="margin-top:6px;gap:5px"><span class="fe">${icon('corn')}</span><b style="font-size:18px">+${r.corn}</b><span style="opacity:.75">you have ${D.corn}</span></div>`;
 const O=r.offer;if(ok&&O.length){const price=q=>q.k==='duck'?120:q.k==='pack'?90:25,free=!r.took;const cards=O.map((q,i)=>{const d=nameOf(q),gone=r.took>>i&1,full=q.k==='food'&&!gone&&O.some((o,k)=>o.k==='food'&&r.took>>k&1);return`<button class="card${gone?' two':''}" data-do="take${i}" ${gone||full||!free&&D.corn<price(q)?'disabled':''}>${icon(q.k,q.id)}<b>${d.n}</b><small>${full?'One meal a flight':gone?(q.k==='duck'?'Flies with you':'Packed'):free?d.t:price(q)+' corn'}</small></button>`}).join(''),a={next:()=>{D.res=null;save();showNext()}};O.forEach((q,i)=>a['take'+i]=()=>{if(!free)D.corn-=price(q);r.took|=1<<i;give(q);SFX.take();save();showResult()});
  return show('result',`${head}<div class="three">${cards}</div>${r.took?'<button class="big" data-do="next">On we go</button>':''}`,a)}
 if(ok){D.res=null;return show('result',`${head}<button class="big" data-do="next">On we go</button>`,{next:showNext})}
 show('result',`${head}<button class="big" data-do="again">Try that one again</button>${r.j>=D.at?'<button class="big alt" data-do="on">Fly on anyway</button>':'<button class="big alt" data-do="map">Back to the map</button>'}`,{again:()=>{D.res=null;lift(r.j)},map:()=>{D.res=null;showMap()},on:()=>{D.res=null;D.miss=0;D.at=r.j+1;D.max=Math.max(D.max,D.at);D.dry++;save();showNext()}})};
const give=q=>{if(q.k==='duck'){D.ducks[q.id]??=0;D.dry=0;if(D.trio.length<3&&!D.trio.includes(q.id))D.trio.push(q.id)}else D.dry++;if(q.k==='pack'){if(!D.packs.includes(q.id))D.packs.push(q.id);const room=feathers()>=10?2:1;if(D.bag.length<room&&!D.bag.includes(q.id))D.bag.push(q.id)}if(q.k==='food')D.food=q.id};
const showNext=()=>{if(D.at===24&&!D.fin||D.at>=48&&D.fin<2)return ending();scene=scene==='end'?'end':'pond';if(D.at>=48)return showMap();const j=D.at,n=stageOf(j),st=STAGES[n],d=DARES[n],land=n>>2,f=feathers(),goal=f<10?['A bigger bag',10]:f<20?['Quill the golden duck',20]:f<40?['Golden flings',40]:f<60?['A red hat',60]:null;
 show('next',`<div class="row sp"><div><h2>${destOf(j)}</h2><p class="it">${LANDN[land]}${j>23?', the other way':''}</p></div><div class="row" style="gap:0"><canvas data-a="flock:${land+1}" style="width:58px;height:56px" aria-hidden="true"></canvas></div></div>
${room()<385?'':`<canvas class="pic" data-a="map:${j}" style="height:${clamp(room()-(room()<470?300:358),86,230)|0}px"></canvas>`}
<div class="dare">${icon('fe','01')}<span>Dry places: <b>${Math.max(2,st[2]-(j>23&&n>7?1:0))}</b></span></div><div class="dare" style="margin-top:5px">${icon('fe','21')}<span>${d[0]}</span></div>${goal&&room()>=470?`<p style="font-size:14px;margin-top:7px">${f} feathers. At ${goal[1]}: ${goal[0].toLowerCase()}.</p>`:''}
<button class="big" data-do="fly">Fly</button><div class="row" style="margin-top:11px"><button class="mid" data-do="flock">Flock</button><button class="mid" data-do="map">Map</button><button class="mid" data-do="cards">Post</button></div>`,{fly:()=>lift(j),flock:()=>{sel='';leaf=0;showFlock()},map:showMap,cards:()=>showCards(D.cards.length-1)})};
const COST=[100,220,400];
const showFlock=()=>{const room=feathers()>=10?2:1,birds=leaf<2,list=birds?DUCKS.slice(leaf*6,leaf*6+6):PACKS.slice((leaf-2)*6,(leaf-2)*6+6),it=(birds?DUCKS:PACKS).find(d=>d.id===sel&&list.includes(d)),own=it&&(birds?sel in D.ducks:D.packs.includes(sel)),lv=it&&birds?D.ducks[sel]||0:0;
 const cell=d=>{const has=birds?d.id in D.ducks:D.packs.includes(d.id),t=birds?D.trio.indexOf(d.id):D.bag.includes(d.id)?0:-1;return`<button class="card${d.id===sel?' on':t>=0?' two':''}${has?'':' off'}" data-do="s_${d.id}" aria-label="${d.n}">${t>=0?`<u>${birds?t?'friend':'you':'packed'}</u>`:''}${icon(birds?'duck':'pack',d.id)}<b>${has?d.n:'?'}</b>${birds&&has&&D.ducks[d.id]?`<small>${'\u2605'.repeat(D.ducks[d.id])}</small>`:''}</button>`};
 const a={x:showNext,l:()=>{leaf=(leaf+3)%4;sel='';showFlock()},r:()=>{leaf=(leaf+1)%4;sel='';showFlock()}};for(const d of list)a['s_'+d.id]=()=>{sel=d.id;showFlock()};let foot=`<p style="min-height:62px;margin-top:9px">${birds?'You steer one duck. Two friends come along.':`The bag holds ${room===1?'one thing. Two at ten feathers.':'two things.'}`}</p>`;
 if(it){let b='';if(own&&birds){if(D.trio[0]!==sel)b+='<button class="mid r" data-do="steer">Steer</button>';if(!D.trio.includes(sel))b+='<button class="mid" data-do="bring">Bring along</button>';if(lv<3)b+=`<button class="mid" data-do="feed" ${D.corn<COST[lv]?'disabled':''}>Better: ${COST[lv]} corn</button>`;a.steer=()=>{const i=D.trio.indexOf(sel);if(i>0)D.trio[i]=D.trio[0];D.trio[0]=sel;SFX.take();save();showFlock()};a.bring=()=>{if(D.trio.length<3)D.trio.push(sel);else{D.trio.splice(1,1);D.trio.push(sel)}SFX.take();save();showFlock()};a.feed=()=>{D.corn-=COST[lv];D.ducks[sel]=lv+1;SFX.parcel();save();showFlock()}}
  if(own&&!birds){const inn=D.bag.includes(sel);b=`<button class="mid r" data-do="pack">${inn?'Take out':'Pack it'}</button>`;a.pack=()=>{if(inn)D.bag=D.bag.filter(i=>i!==sel);else{if(D.bag.length>=room)D.bag.shift();D.bag.push(sel)}SFX.take();save();showFlock()}}
  foot=`<div style="min-height:71px;margin-top:9px"><p><b>${own?it.n:'Not met yet'}.</b> ${own?it.t+'.':sel==='quill'?'Comes at twenty feathers.':birds?'Waits at one of the ponds.':'Somebody at a pond has it.'}</p><div class="row" style="margin-top:7px">${b}</div></div>`}
 show('flock',`<h2>${birds?'Flock':'Bag'}</h2><p style="font-size:14px">${D.corn} corn</p><button class="x" data-do="x" aria-label="Close">\u2715</button><div class="six">${list.map(cell).join('')}</div>${foot}<div class="row c" style="margin-top:8px"><button class="mid" data-do="l" aria-label="Page before" style="flex:0 0 64px">\u25C0</button><b>${leaf+1} / 4</b><button class="mid" data-do="r" aria-label="Next page" style="flex:0 0 64px">\u25B6</button></div>`,a)};
const showMap=(pick=-1)=>{const back=D.at>=48,h=clamp(room()-(room()<450?110:158)-(back?56:0),120,470),f=pick>=0?bitsOf(D.feathers[pick]):null;const a={x:back?null:showNext,go:()=>lift(pick),flock:()=>{sel='';leaf=0;showFlock()},cards:()=>showCards(D.cards.length-1)};
 show('map',`<h2>${back?'All the ponds are yours':'The way south'}</h2><p style="font-size:14px">${feathers()} of 144 feathers</p>${back?'':'<button class="x" data-do="x" aria-label="Close">\u2715</button>'}<canvas class="pic" id="mapc" data-a="map:${D.at}" style="height:${h}px"></canvas><div class="row sp" style="margin-top:9px;min-height:50px">${pick>=0?`<div><b>${destOf(pick)}</b><br>${D.best[pick]?'Best: '+D.best[pick]+ord(D.best[pick]):''}</div>${featherRow(f)}<button class="mid r" data-do="go" style="flex:0 0 86px">Fly</button>`:back?'<button class="mid" data-do="flock">Flock</button><button class="mid" data-do="cards">Post</button>':'<p>Tap a pond you know to fly there again.</p>'}</div>${back&&pick>=0?'<div class="row" style="margin-top:9px"><button class="mid" data-do="flock">Flock</button><button class="mid" data-do="cards">Post</button></div>':''}`,a);
 acts.map=(cx,cy)=>{const b=$('mapc').getBoundingClientRect(),x=cx-b.left,y=cy-b.top;let m=34,k=-1;for(let i=0;i<24;i++){const p=spot(i,b.width,b.height),d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;k=i}}if(k<0)return;let j=k;if(D.max>47-k)j=pick===k?47-k:k;if(j<D.max){SFX.click();showMap(j)}else SFX.no()}};
const cardPic=i=>`<div style="position:relative;margin-top:9px"><canvas class="pic" id="pc" style="height:${clamp(room()-330,80,170)|0}px;margin:0"></canvas></div><p class="it" style="font-size:17px;line-height:1.35;margin-top:11px;min-height:92px">${CARDS[i]}</p>`;
const paintCard=i=>{const c=$('pc');if(!c)return;const w=c.clientWidth,h=c.clientHeight,q=Math.min(2,window.devicePixelRatio||1);c.width=w*q;c.height=h*q;const g=c.getContext('2d'),keep=PC,land=Math.min(5,i/20*6|0);setPal(land,0);const C=course(land*4+i%4,0),v=w/1.05,sc=1.05*q,it=paint(C,3+i,sc,v);let r;do r=it.next();while(!r.done);g.drawImage(r.value,0,(r.value.height-h*q)*.5,w*q,h*q,0,0,w*q,h*q);g.scale(q,q);g.translate(w*(.35+.3*((i*7)%3)/2),h*.55);g.scale(1.9,1.9);ladyArt(g,land);PC=keep};
const showCard=(i,then)=>{show('card',`<h2>A postcard</h2>${cardPic(i)}<button class="big" data-do="ok">Keep it</button>`,{ok:then});paintCard(i)};
const showCards=i=>{const L=[...D.cards].sort((a,b)=>a-b),n=L.length;i=n?(i+n)%n:0;const odds=`<p style="font-size:14px;margin-top:6px">In a parcel: postcard 40 in 100, corn 35, a snack 25. Never more than two parcels without a postcard.</p>`;show('cards',`<h2>Post</h2><p style="font-size:14px">${n} of ${CARDS.length} from Mrs. Bunn</p><button class="x" data-do="x" aria-label="Close">\u2715</button>${n?cardPic(L[i]):'<p style="margin:26px 0">Nothing yet. Parcels hang from blue balloons.</p>'}${odds}<div class="row c" style="margin-top:9px">${n>1?`<button class="mid" data-do="l" aria-label="Card before" style="flex:0 0 64px">\u25C0</button><b>${i+1} / ${n}</b><button class="mid" data-do="r" aria-label="Next card" style="flex:0 0 64px">\u25B6</button>`:''}</div>`,{x:D.at>=48?showMap:showNext,l:()=>showCards(i-1),r:()=>showCards(i+1)});if(n)paintCard(L[i])};
/* ---- the end of the way ---- */
let END=null;const endArt=()=>{setPal(5,0);const sc=Z*DPR,home=D.at>=48;PC={...PC,low:rgb('#e6dca6'),deep:rgb('#74b4b8')};END={pond:pondArt(sc,5,home?3:23,true),lady:bake(60,70,sc*1.4,g=>ladyArt(g,0)),b:[]};const r=rng(8),looks=[...D.trio.map(i=>LOOK[i]),...FLOCK.slice(1),...FLOCK.slice(1),...FLOCK.slice(1,5)];/* all of them go round at one pace, so that nobody ends up on top of somebody */looks.forEach((L,i)=>{let b,k=0;do b={t:r()*TAU,q:.24+.68*Math.sqrt(r())};while(k++<400&&END.b.some(o=>Math.hypot((Math.cos(o.t)*o.q-Math.cos(b.t)*b.q)*170,(Math.sin(o.t)*o.q-Math.sin(b.t)*b.q)*250)<(k<250?62:48)));END.b.push({...b,a:birdArt(L,i<9,sc*1.1),s:.035,ph:r()*9})});END.sym=[...Array(26)].map(()=>({k:['tree','reed','hill','tree','field'][r()*5|0],x:r()*vw,y:r()*H/Z,s:r()*999|0}))};
const wideEnd=()=>scene==='end'&&W>=1000;
const drawEnd=dt=>{const g=G;clock+=dt;if(!END)endArt();g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle=css(PC.low);g.fillRect(0,0,W,H);/* in a wide window the pond lies beside the words, whole */const wd=wideEnd(),px=wd?W*.33:W/2,z=wd?Math.min(Z,(H-24)/640):Z,cy=wd?H/2:Math.max(IT+60+240*Z,H*.36);for(const s of END.sym){const x=s.x*Z,y=s.y*Z;if(Math.hypot((x-px)/(230*z),(y-cy)/(320*z))<1.02)continue;g.save();g.translate(x,y);g.scale(Z*1.2,Z*1.2);SYM[s.k](g,rng(s.s));g.restore()}g.fillStyle=grain(g);g.fillRect(0,0,W,H);putC(g,END.pond,px,cy,z);for(const b of END.b){const a=b.t+clock*b.s,x=px+Math.cos(a)*170*b.q*z,y=cy+Math.sin(a)*250*b.q*z;g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y+4,(20+((clock*9+b.ph*7)%16))*z,(16+((clock*9+b.ph*7)%16))*z,0,0,7);g.stroke();putBird(g,b.a,x,y,1,0,a+(b.s>0?Math.PI:0),Z*.95)}
 /* her bench, at the edge of the water */const bx=px+150*z,by=cy-215*z;g.save();g.translate(bx,by);g.rotate(.5);g.scale(z,z);g.fillStyle='#a9744a';g.fillRect(-34,-12,68,26);g.strokeStyle='#3b2d22';g.lineWidth=2;g.strokeRect(-34,-12,68,26);for(const y of[-3,5]){g.beginPath();g.moveTo(-34,y);g.lineTo(34,y);g.stroke()}g.restore();putC(g,END.lady,bx,by,Z*1.35,.2+Math.sin(clock*2)*.05);for(let i=0;i<5;i++){const u=(clock*.45+i/5)%1;g.globalAlpha=1-u;el(g,bx-u*90*z-i*3,by+u*70*z-Math.sin(u*3.1)*36*z,2.6,2.6,'#fff3c0');g.lineWidth=1;g.strokeStyle='#8a6a34';g.stroke();g.globalAlpha=1}};
const ending=()=>{scene='end';S=null;endArt();const home=D.at>=48,me=DUCKS.find(d=>d.id===D.trio[0]).n,first=D.best[23]===1;let i=0;const T=home?['Home. The old puddle, a little smaller than everybody remembered.','Mrs. Bunn was already there. She had the red hat on, and flour on her sleeves.',`\u201cWho flew in front?\u201d she asked. Nobody could say. They had all taken turns.`]:['The Pond. Everybody had spoken of it for years. Nobody had mentioned how big it was.','There was room for every flock. There had always been room for every flock. The ducks were quiet for a moment, and thought about all that hurrying.','And on the bench, there already, sat Mrs. Bunn in her red hat. She had walked, ridden, rowed and taken the tram. \u201cThere you are,\u201d she said. \u201cI brought oats.\u201d',first?`Then came the difficult part. Somebody had to eat first. Everybody looked at ${me}, who had won. \u201cAfter you,\u201d said ${me}.`:`Then came the difficult part. Somebody had to eat first. \u201cAfter you,\u201d said ${me}. \u201cNo, after you,\u201d said everybody else. The oats were cold by the time they agreed.`];
 const go=()=>{if(i<T.length)return show('end',`<p style="font-size:18px;line-height:1.4;min-height:104px">${T[i]}</p><button class="big" data-do="n">\u25B6</button>`,{n:()=>{i++;SFX.click();go()}});SFX.fin(1);show('end',`<h2>The end</h2><p>${D.total} flights. ${feathers()} feathers. ${D.cards.length} of ${CARDS.length} postcards. ${Object.keys(D.ducks).length} of 12 ducks.</p>${home?'<button class="big" data-do="g">Fly wherever you like</button>':'<p class="it">In spring the wind turns round.</p><button class="big" data-do="g">The way home</button>'}`,{g:()=>{D.fin=home?2:1;save();showNext()}})};go()};
/* ---- the thumb: tap, hold, slide sideways. Up and down belong to whoever wants to leave ---- */
let T1=null,tapT=0,dx=0,steerT=0,keys={},I={hold:0,dx:0,steer:0},bad=false;
const letGo=()=>{T1=null;tapT=0;dx=0;steerT=0;I.hold=0;I.dx=0;I.steer=0;keys={}};
const undo=()=>{const t=T1;if(!t)return;const p=S&&S.B[0];if(p&&t.p&&scene==='fly'&&!p.fin&&S.t-t.p.t<.4){p.br=Math.max(p.br,t.p.br);p.ch=Math.max(p.ch,t.p.ch);if(p.sl>0&&!t.p.sl){p.sl=0;S.st.sl=t.p.n}p.tx=p.x}else if(p&&t.p)p.br=Math.max(p.br,t.p.br*.999);T1=null;I.hold=0;tapT=0;dx=0};
sky.addEventListener('pointerdown',e=>{wake();if(T1||e.button>0)return;idle=0;const was=frozen;if(scene==='fly'){frozen=false;const p=S.B[0];T1={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,t0:performance.now(),k:'',beat:0,quick:0,p:{br:p.br,ch:p.ch,sl:p.sl>0,t:S.t,n:S.st.sl},was}}});
window.addEventListener('pointermove',e=>{const t=T1;if(!t||t.id!==e.pointerId)return;const ax=e.clientX-t.x,ay=e.clientY-t.y,age=performance.now()-t.t0;if(!t.k){if(Math.abs(ay)>8&&Math.abs(ay)>Math.abs(ax)&&age<250){/* a stroke up or down was never ours */const f=t.was;undo();if(f)frozen=true;return}if(Math.abs(ax)>8||age>250&&Math.abs(ax)>3){t.k='h';t.lx=t.beat?t.lx:t.x+(Math.sign(ax)*4)}else return}
 const d=e.clientX-t.lx;t.lx=e.clientX;if(d){dx+=d*1.3/Z;steerT=.13;{const n=performance.now();if(Math.abs(d)/Math.max(4,n-(t.lt||n-8))>.28)t.quick=n;t.lt=n}if(!D.did.slide&&Math.abs(ax)>30){D.did.slide=1}}});
const up=e=>{const t=T1;if(!t||t.id!==e.pointerId)return;if(e.type==='pointercancel'){undo();dx=0;if(scene==='fly'&&S&&!S.over)frozen=true;save();return}const age=performance.now()-t.t0;T1=null;I.hold=0;if(!t.k&&age<200&&!t.beat){/* a tap is one strong beat, and a word to the others */tapT=.24;SFX.quack(.95+Math.random()*.15)}if(t.beat>.5)D.did.hold=1};
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
/* buttons: a press that wandered up or down is not a press */
let B1=null;sheet.addEventListener('pointerdown',e=>{wake();B1={x:e.clientX,y:e.clientY,id:e.pointerId};bad=false});window.addEventListener('pointermove',e=>{if(B1&&B1.id===e.pointerId&&Math.hypot(e.clientX-B1.x,e.clientY-B1.y)>12)bad=true});window.addEventListener('pointercancel',()=>{if(B1)bad=true;B1=null});
sheet.addEventListener('click',e=>{if(bad&&e.detail){bad=false;return}const c=e.target.closest('#mapc');if(c&&acts.map)return acts.map(e.clientX,e.clientY);const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const f=acts[b.dataset.do];if(f){SFX.click();f()}});
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(page){if(k==='Escape'&&acts.x)acts.x();return}if(k==='ArrowLeft'||k==='ArrowRight'||k===' '||k==='a'||k==='d'){if(e.target.tagName==='BUTTON'&&k===' ')return;wake();e.preventDefault();idle=0;frozen=false;keys[k]=1;if(k!==' ')D.did.slide=1;else D.did.hold=1}});
window.addEventListener('keyup',e=>{delete keys[e.key]});window.addEventListener('blur',()=>{keys={};if(T1){undo();if(scene==='fly'&&S&&!S.over)frozen=true}});
const read=dt=>{const t=T1,n=performance.now();let h=0;if(t){const age=(n-t.t0)/1000;/* resting the thumb beats the wings. While it slides, the duck only steers */if(t.beat>0||!t.k&&age>.13||t.k==='h'&&(n-Math.max(t.quick,t.t0))>170){t.beat+=dt;h=1}}if(tapT>0){tapT-=dt;h=1}if(keys[' '])h=1;const kx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);if(kx){dx+=kx*250*dt;steerT=.13}steerT-=dt;I.hold=h;I.steer=steerT>0?1:0};
/* ---- the loop ---- */
let saveT=0,flapT=0;
const tick=dt=>{if(scene==='end'){drawEnd(dt);music();windy();return}if(!S)return;idle=T1||keys[' ']?0:idle+dt;read(dt);
 if(scene==='fly'&&!frozen){acc=Math.min(acc+dt,.1);while(acc>=DT){for(const b of S.B){b.ox=b.x;b.oy=b.y}I.dx=dx;dx=0;step(S,I);acc-=DT;if(S.ev.length)events();if(scene!=='fly')break}
  const p=S.B[0];if(p.e>.5&&(flapT-=dt)<0){flapT=.27;SFX.flap(1)}if(p.ch>=1&&!S.fu){S.fu=1;SFX.full();pop('rim',{x:p.x,y:p.y,r:30,q:16,d:.4,c:'#ffe27a'})}if(p.ch<.6)S.fu=0;if((saveT+=dt)>4){saveT=0;save()}
  /* nobody has touched it yet: the first flight waits near its beginning */if(D.at===0&&!D.did.slide&&!D.did.hold&&!D.total&&idle>13&&S.t>13)lift(0)}
 else if(scene==='pond'){/* they settle on the water */for(const b of S.B){if(b.m==='off')continue;b.ox=b.x;b.oy=b.y;if(b.y<S.L-40&&b.i&&b.m!=='broom')b.y+=110*dt;else if(b.fin||b.i===0||b.y>S.L-60){const a=b.i*2.4+clock*.12,R=40+(b.i*29)%105,tx=200+Math.cos(a)*R,ty=ponds[1].y+Math.sin(a)*R*1.05;b.v=lerp(b.v,30,dt);b.fin=b.fin||1;b.x+=clamp(tx-b.x,-34*dt,34*dt);b.y+=clamp(ty-b.y,-60*dt,60*dt);b.vx=0}}S.t+=dt;const p=S.B[0];cam=lerp(cam,ponds[1].y+(sheetTop*.52-ax)/Z,dt*2);camV=cam-p.y}
 if(!skip)draw(dt);music();windy()};
const frame=t=>{raf=requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,(t-lastT)/1000));lastT=t;if(!dt)return;if(dt>.03)slowN++;else slowN=Math.max(0,slowN-.5);if(slowN>80&&Qy>.6){Qy*=.8;slowN=0;size()}tick(dt)};
const drawMute=()=>{$('snd').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="#3b2d22" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#3b2d22"/>${mute?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M17 8.5a5 5 0 010 7M19.5 6a8.500 8.500 0 010 12"/>'}</svg>`;$('snd').setAttribute('aria-pressed',String(!mute))};
const setMute=v=>{mute=!!v;save();drawMute();if(mute){try{AC&&AC.suspend()}catch(e){}}else wake()};
const pause=()=>{if(stopped)return;undo();letGo();if(scene==='fly'&&S&&!S.over)frozen=true;save();stopped=true;cancelAnimationFrame(raf);raf=0;try{AC&&AC.suspend()}catch(e){}};
const resume=()=>{if(!stopped)return;stopped=false;lastT=performance.now();raf=requestAnimationFrame(frame);if(!mute)try{AC&&AC.resume()}catch(e){}};
const told=()=>scene==='fly'&&S?`Flying to ${destOf(S.j)}, ${S.pos}${ord(S.pos)} of ${S.B.length-1}. ${feathers()} feathers so far.`:D.at>=48?`Has flown south and home again. ${feathers()} feathers.`:`Resting at a pond. Next: ${destOf(D.at)}. ${feathers()} feathers so far.`;
$('snd').addEventListener('click',e=>{setMute(!mute);/* so that the space bar goes on beating wings */if(e.detail)$('snd').blur()});
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',()=>save());window.addEventListener('resize',()=>{size();if(page==='map')showMap();else if(page==='next')showNext()});
try{D=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){D=fresh()}mute=D.mute;
drawMute();size();
/* a flight that was cut off goes on, unless what was kept of it is broken */
let went=false;if(D.snap){const t=D.snap;try{const q=JSON.parse(JSON.stringify(t));q.C=course(q.n,q.home);q.L=q.C.L;q.ev=[];for(let i=0;i<40;i++)step(q,{hold:0,dx:0,steer:0});if(!Number.isFinite(q.B[0].x+q.B[0].y+q.B[0].br)||q.B[0].i!==0||!LOOK[q.B[0].duck])throw 0;lift(t.j,t);went=true}catch(e){D.snap=null}}
if(went);else if(D.res||D.at){/* back at the pond where you left */const j=D.res?D.res.j:D.at-1,k=clamp(j,0,47);S=newFlight(stageOf(k),k>23?1:0,{trio:D.trio,bag:D.bag,food:'',lv:D.ducks});S.j=k;const L=S.L;S.B.forEach((b,i)=>{if(b.m!=='off'){b.y=L+150+((i*53)%170);b.x=90+(i*67)%220;b.fin=1;b.tx=b.x}});S.over=1;S.t=300;scene='pond';setPal(S.C.land,S.home);SPR=sprites(Z*DPR,S.C.land);dress();cam=ponds[1].y-(ax-H*.3)/Z;lay(true);D.res?showResult():showNext()}else lift(0);
raf=requestAnimationFrame(t=>{lastT=t;frame(t)});

/* own.js */
// After You, Duck: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment.
Page.own({
 save,
 button:'#snd',
 mute:()=>setMute(!mute),
 muted:()=>mute,
 still:()=>true,
 rest:()=>page?48:0,
 tell:told
});

})();
