/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page, no clock, no luck of its own: a seeded random and fixed steps of a sixtieth. */
const DT=1/60,TAU=Math.PI*2,SQ=1.08; // the floor is a little longer than wide
const rnd=S=>{S.seed=(S.seed+0x6D2B79F5)|0;let t=S.seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
const bell2=S=>(rnd(S)+rnd(S)+rnd(S))/1.5-1; // about -1..1, mostly near 0

/* the birds you can be. spd run, acc how fast it gets going, reach how near is near enough, push who gives way, daw seconds of dawdling */
const BIRDS={
 sparrow:{n:'Sparrow',spd:78,acc:9,reach:7,push:1,daw:2.6,gift:'A little good at everything',cost:0},
 pigeon:{n:'Pigeon',spd:76,acc:8,reach:7,push:1.1,daw:2.8,gift:'Finds half as many crumbs again',cost:60,crumb:1.5},
 duck:{n:'Duck',spd:75,acc:9,reach:7,push:2.6,daw:2.8,gift:'Nobody can push a duck aside',cost:90},
 flamingo:{n:'Flamingo',spd:94,acc:4.2,reach:8,push:.8,daw:2.6,gift:'Long legs: slow to start, then very fast',cost:140},
 penguin:{n:'Penguin',spd:72,acc:9,reach:7,push:1.4,daw:2.6,gift:'Slides the last stretch on its belly',cost:190,slide:1},
 hen:{n:'Hen',spd:78,acc:8,reach:8,push:1.2,daw:3.2,gift:'Chairs trust her: none hops off or sulks',cost:240,calm:1},
 owl:{n:'Owl',spd:78,acc:8,reach:7,push:1,daw:3,gift:'Sees in the dark, and sees the end coming sooner',cost:300,ear:.45,dark:1},
 toucan:{n:'Toucan',spd:78,acc:8,reach:15,push:1,daw:2.6,gift:'Gets there a beak ahead',cost:360},
 magpie:{n:'Magpie',spd:80,acc:9,reach:7,push:.9,daw:2.6,gift:'Gold chairs pay three times as much',cost:420,gold:3},
 peacock:{n:'Peacock',spd:77,acc:7,reach:8,push:1.2,daw:2.8,gift:'When it feints, twice as many fall for it',cost:480,charm:2},
 goose:{n:'Goose',spd:79,acc:7,reach:8,push:5,daw:2.6,gift:'Everybody steps aside. Everybody',cost:560},
 heron:{n:'Heron',spd:82,acc:7,reach:9,push:1,daw:3.4,gift:'Once an evening, a waiter brings it a stool',cost:640,stool:1},
 ostrich:{n:'Ostrich',spd:108,acc:3.6,reach:9,push:2.2,daw:2,gift:'The fastest there is, once it is moving',cost:740},
 hummingbird:{n:'Hummingbird',spd:88,acc:30,reach:6,push:.4,daw:99,gift:'Off at once, and can wait as long as it likes',cost:860}};
/* the crowd also has these */
const EXTRA={dove:{spd:68,push:.8},rooster:{spd:76,push:1.4},duckling:{spd:66,push:.4},crow:{spd:78,push:1.2},swan:{spd:82,push:3},kiwi:{spd:70,push:.8},parrot:{spd:72,push:1}};
const CROWD=['pigeon','sparrow','duck','hen','flamingo','owl','toucan','magpie','penguin','kiwi','parrot','crow','dove','heron','rooster'];
const RIVALS={
 brunhilda:{n:'Brunhilda',b:'goose',h:'bully'},lou:{n:'Lou',b:'dove',h:'pair'},lulu:{n:'Lulu',b:'dove',h:'pair'},red:{n:'Rusty',b:'rooster',h:'red'},tag:{n:'Tag',b:'duckling',h:'follow'},
 nan:{n:'Nan',b:'hen',h:'early'},count:{n:'The Count',b:'peacock',h:'feint'},doze:{n:'Doze',b:'owl',h:'sleepy'},slick:{n:'Slick',b:'crow',h:'thief'},baroness:{n:'The Baroness',b:'swan',h:'star'}};

/* seven clubs, and one door behind them */
const CLUBS=[{id:'branch',n:'The Low Branch'},{id:'susan',n:'The Lazy Susan',rule:'spin'},{id:'hop',n:'The Hop',rule:'hop'},{id:'cellar',n:'The Cellar',rule:'dark'},{id:'love',n:'The Loveseat',rule:'sofa'},{id:'tub',n:'The Tilted Tub',rule:'tilt'},{id:'sulk',n:'Chez Sulk',rule:'sulk'},{id:'last',n:'The Last Chair',rule:'all'}];
/* c club, s chairs round by round, g the place that opens the next evening, rt how long the others take to notice, wit how well they choose, riv who is there, bpm, tease false endings */
const E=(n,c,s,g,rt,wit,bpm,tease,riv,o)=>({n,c,s,g,rt,wit,bpm,tease,riv:riv||[],...(o||{})});
const EVENINGS=[
 E('Doors open',0,[49,34,20,10],20,.86,.1,152,0,['brunhilda','tag']),
 E('The regulars',0,[24,16,9,4,1],9,.74,.2,156,0,['brunhilda','red']),
 E('A full house',0,[49,36,24,14,7,3,1],14,.68,.3,160,0,['brunhilda','lou','lulu','tag']),
 E('Goose night',0,[30,20,12,6,2,1],6,.62,.35,164,0,['brunhilda'],{geese:5}),
 E('Round and round',1,[34,22,13,7,3,1],13,.68,.3,150,0,['red','tag']),
 E('Faster, Susan',1,[40,28,17,9,4,1],9,.63,.35,168,0,['lou','lulu','red']),
 E('Everybody dizzy',1,[49,34,22,12,6,2,1],22,.6,.4,172,.25,['nan','brunhilda']),
 E('Rusty wants red',1,[24,16,10,5,2,1],5,.57,.45,164,.25,['red']),
 E('Chairs with legs',2,[30,20,12,6,3,1],12,.63,.35,158,.2,['tag','nan']),
 E('Hop to it',2,[40,27,17,9,4,1],9,.59,.4,170,.25,['lou','lulu','nan']),
 E('The long jump',2,[49,36,24,14,7,3,1],14,.57,.45,176,.25,['brunhilda','red','tag']),
 E('Nan hears it first',2,[22,14,8,4,2,1],4,.54,.5,168,.3,['nan']),
 E('Bring a match',3,[26,17,10,5,2,1],10,.62,.35,140,.2,['doze','tag']),
 E('Something moved',3,[36,24,15,8,4,1],8,.58,.45,150,.3,['doze','slick']),
 E('Low, low light',3,[49,35,23,13,6,2,1],13,.55,.5,156,.3,['doze','lou','lulu','brunhilda']),
 E('Doze wakes up',3,[20,13,8,4,2,1],4,.52,.5,150,.35,['doze']),
 E('Budge up',4,[30,20,12,6,4,2],12,.58,.4,144,.25,['lou','lulu']),
 E('Two by two',4,[40,28,18,10,6,2],10,.55,.45,156,.3,['lou','lulu','red','count']),
 E('A bit of a squeeze',4,[48,34,22,14,8,4,2],8,.52,.5,164,.3,['brunhilda','count','tag']),
 E('Lou or Lulu',4,[20,14,8,4,2,1],4,.5,.55,150,.35,['lou','lulu']),
 E('Mind the slope',5,[30,20,12,7,3,1],12,.55,.45,160,.3,['nan','count']),
 E('Choppy',5,[40,27,17,9,4,1],9,.52,.5,174,.3,['slick','red','brunhilda']),
 E('All hands, no deck',5,[49,34,22,12,6,2,1],12,.5,.55,182,.35,['count','slick','doze']),
 E('The Count counts',5,[22,14,8,4,2,1],8,.48,.6,170,.35,['count']),
 E('Manners, please',6,[28,18,11,6,3,1],11,.52,.5,152,.3,['slick','nan']),
 E('Not speaking to you',6,[38,26,16,9,4,1],9,.49,.55,166,.35,['slick','count','lou','lulu']),
 E('The whole room sulks',6,[49,34,22,12,6,2,1],6,.47,.6,178,.35,['slick','brunhilda','red']),
 E('Slick takes yours',6,[20,13,8,4,2,1],4,.46,.6,168,.4,['slick']),
 E('An invitation',7,[36,24,14,7,3,1],7,.46,.6,170,.35,['baroness','count','slick','brunhilda']),
 E('Fifty birds, one chair',7,[49,36,24,14,7,3,1],1,.45,.62,176,.35,Object.keys(RIVALS))];
/* after the last chair: evenings nobody planned. deep makes them harder, up to a point */
const ANY1=['Slightly','Extremely','Almost','Suddenly','Politely','Utterly','Strangely','Nearly'],ANY2=['crowded','quiet','out of tune','feathery','late','polite','sideways','warm','golden','uncalled for'];
const evOf=n=>{if(n<100)return EVENINGS[n];const q={seed:Math.floor(n/100)*7919},deep=n%100,r=()=>rnd(q),big=r()<.4,s=big?[49,35,22,12,6,3,1]:r()<.5?[34,23,14,7,3,1]:[22,14,8,4,2,1],c=Math.floor(r()*8),k=Object.keys(RIVALS),riv=[];for(let i=0;i<4;i++){const x=k[Math.floor(r()*k.length)];if(!riv.includes(x))riv.push(x)}if(riv.includes('lou')!==riv.includes('lulu')){riv.push(riv.includes('lou')?'lulu':'lou')}
 const nm=ANY1[Math.floor(r()*8)]+' '+ANY2[Math.floor(r()*10)],od=r()<.6?Object.keys(ODD)[Math.floor(r()*9)]:'';
 return E(od?ODD[od]:nm,od==='sofa'?4:c,od==='sofa'?[30,20,12,6,4,2]:s,big?6:4,.52-Math.min(20,deep)*.005,.5+Math.min(20,deep)*.012,Math.round(146+r()*36),.3,riv,{odd:od,geese:od==='geese'?60:0})};
const LAYOUTS=['round','isles','shoe','rows','moon','star'];

/* the band: who plays decides how it plays */
const BAND={
 bass:{oona:{n:'Old Oona',cost:0,say:'Always looks up before the end'},bruno:{n:'Bruno',cost:220,say:'Looks up sooner',look:.3},vera:{n:'Vera',cost:420,say:'Plays slower. Everybody walks slower',bpm:-22}},
 drums:{tick:{n:'Tick',cost:0,say:'Takes a breath before the end'},moss:{n:'Moss',cost:180,say:'Never takes a breath for nothing',tease:0},zip:{n:'Zip',cost:300,say:'Plays faster, and the crowd throws more crumbs',bpm:26,crumb:1.4}},
 horn:{fig:{n:'Fig',cost:0,say:'Tune goes down when it ends'},lola:{n:'Lola',cost:260,say:'So good that the crowd forgets to run at first',slow:.09},gus:{n:'Gus',cost:380,say:'Longer tunes: more time to find a good spot',long:1}}};
const HATS={none:{n:'No hat',cost:0},bowler:{n:'Bowler',cost:50,say:'Room for a little more dawdling',daw:.8},beret:{n:'Beret',cost:80,say:'One more bird falls for your feints',fool:1},party:{n:'Party hat',cost:110,say:'Three more crumbs for every round',per:1.5},cook:{n:'Cook’s hat',cost:160,say:'The kitchen sends a second helping in every break',snack:1},crown:{n:'Paper crown',cost:240,say:'A gold chair in every round',gilt:1},bucket:{n:'Bucket',cost:320,say:'Bumps slow you down less',hard:1},lamp:{n:'Lamp',cost:400,say:'A little light of your own',dark:1},
 /* one for each club, when its four dares are done. Never for sale */
 acorn:{n:'Acorn cap',club:0,say:'A quarter more crumbs',crumb:1.25},beanie:{n:'Propeller',club:1,say:'The spotlight fills you twice as fast',lit:2},ears:{n:'Long ears',club:2,say:'No chair hops away from you',nohop:1},candle:{n:'Candle',club:3,say:'Light of your own, and the cat purrs at once',dark:1,purr:1},
 heart:{n:'Two hearts',club:4,say:'One more try at the back door',tries:1},sailor:{n:'Sailor cap',club:5,say:'You never feel the slope',level:1},cloud:{n:'Own cloud',club:6,say:'No chair dares to sulk at you',nosulk:1},laurel:{n:'Laurels',club:7,say:'Begin every evening with a flying start',swing:1}};
for(const k in HATS)if(HATS[k].club>=0)HATS[k].cost=Infinity;
/* one dare for each evening: what, how often, and the round thing it needs so that it can be done at all */
const dr=(k,n,t,num)=>({k,n,t,num});
const DARES=[dr('gold',1,'Sit on a gold chair'),dr('swing',1,'Get into full swing','light'),dr('fool',2,'Fool 2 at once'),dr('cat',1,'Sit with the cat','cat'),
 dr('feather',1,'Win one by a feather'),dr('first',1,'Be first to sit'),dr('gift',1,'Open a present'),dr('red',1,'Take Rusty’s red chair'),
 dr('still',3,'3 rounds, no dawdling'),dr('swing',2,'Full swing, twice','light'),dr('cat',1,'Sit with the cat','cat'),dr('first',2,'Be first to sit, twice'),
 dr('feather',1,'Win one by a feather'),dr('rob_slick',1,'Get there before Slick'),dr('gold',2,'Sit on 2 gold chairs'),dr('gift',1,'Open a present'),
 dr('share',1,'Share a sofa'),dr('fool',2,'Fool 2 at once'),dr('rob_brunhilda',1,'Get there before Brunhilda'),dr('pair',1,'Share with Lou or Lulu'),
 dr('still',3,'3 rounds, no dawdling'),dr('swing',2,'Full swing, twice','light'),dr('cat',1,'Sit with the cat','cat'),dr('first',2,'Be first to sit, twice'),
 dr('feather',2,'By a feather, twice'),dr('first',2,'Be first to sit, twice'),dr('gold',2,'Sit on 2 gold chairs'),dr('rob_slick',2,'Get there before Slick, twice'),
 dr('rob_baroness',1,'Get there before the Baroness'),dr('first',3,'Be first to sit, 3 times')];
const dared=S=>S.ev<30&&(S.log[DARES[S.ev].k]||0)>=DARES[S.ev].n;
/* what can happen while the band plays, from which evening on */
const NUMS={light:1,turn:2,cat:3,waiter:8,spin:9,dark:16,tilt:24};
/* odd evenings, once the thirty are done */
const ODD={geese:'Nothing but geese',gold:'The gold rush',gift:'Everybody’s birthday',turn:'This way! That way!',dark:'The fuse again',sofa:'Sofas only',light:'Nothing but spotlight',small:'Somebody brought the children',cat:'The cat’s own evening'};

const setup=(ev,o={})=>{const e=evOf(ev);
 const S={ev,e,c:e.c,rule:CLUBS[e.c].rule||'',seed:(o.seed||1)|0,me:o.bird||'sparrow',hat:o.hat||'none',band:o.band||{bass:'oona',drums:'tick',horn:'fig'},t:0,r:-1,ph:'walk',pt:0,birds:[],chairs:[],crumbs:0,ev2:[],out:0,place:0,hold:false,daw:0,stool:0,feint:null,fooled:0,cheer:-1,tour:!!o.tour,log:{},num:'',bag:[],glow:0,swing:0,dash:0,door:0,dir:1,cat:-1,look:0,tilt:0,spin:0};
 const n=e.s[0]+1,h=HATS[S.hat],b=BIRDS[S.me];S.gift={...b,daw:b.daw+(h.daw||0),dark:b.dark||h.dark,gold:b.gold||1,per:h.per||0,crumb:(b.crumb||1)*(h.crumb||1),lit:h.lit||1,nohop:b.calm||h.nohop,nosulk:b.calm||h.nosulk,purr:h.purr||b.calm,tries:2+(h.tries||0),level:h.level};if(h.swing)S.swing=1;
 const bd=S.bd={bpm:0,look:.55,tease:1,crumb:1,slow:0,long:0};for(const k in S.band){const m=BAND[k][S.band[k]];if(m.bpm)bd.bpm+=m.bpm;if(m.look)bd.look+=m.look;if(m.tease===0)bd.tease=0;if(m.crumb)bd.crumb*=m.crumb;if(m.slow)bd.slow=m.slow;if(m.long)bd.long=1}
 bd.look+=S.gift.ear||0;
 S.birds.push(bird(S,0,S.me,null));const rv=e.riv.slice(0,n-1);rv.forEach((r,i)=>S.birds.push(bird(S,i+1,RIVALS[r].b,r)));
 for(let i=S.birds.length;i<n;i++)S.birds.push(bird(S,i,i<=rv.length+(e.geese||0)?'goose':e.odd==='small'?'duckling':CROWD[Math.floor(rnd(S)*CROWD.length)],null));
 if(o.keep){for(const x of S.birds)if(!o.keep.includes(x.i)){x.out=.5;x.st='out'}/* they stay in the list: a bird's number is its place there */S.r=o.round-1;S.crumbs=o.crumbs||0;S.stool=o.stool||0;S.log={...(o.log||{})};S.door=o.door||0;S.glow=o.glow||0;S.swing=o.swing?1:0}
 round(S);return S};
const bird=(S,i,b,riv)=>{const k={spd:72,push:1,...(EXTRA[b]||{})},B=BIRDS[b];if(B&&i){k.spd=Math.min(80,B.spd-5);k.push=Math.min(3,B.push)}if(!i)k.spd=BIRDS[b].spd;
 return{i,b,riv,h:riv?RIVALS[riv].h:'',spd:k.spd+(i?bell2(S)*5-1+S.e.wit*5:0),push:i?k.push:BIRDS[b].push,acc:i?6+rnd(S)*3:BIRDS[b].acc,reach:i?7:BIRDS[b].reach,wit:clamp(S.e.wit+bell2(S)*.35,0,1),gul:rnd(S),col:Math.floor(rnd(S)*3),a:0,l:0,pl:0,x:0,y:0,vx:0,vy:0,f:1,st:'walk',rt:0,to:-1,seat:-1,bump:0,lure:-1,out:0,gait:rnd(S)}};
const alive=S=>S.birds.filter(b=>!b.out);
/* where chairs stand: from a grid of places, the ones a shape likes best */
const lay=(S,m,kind,R,g=22.5)=>{const ps=[],rot=rnd(S)*TAU,ca=Math.cos(rot),sa=Math.sin(rot),I=m>16?3:2;for(let j=-9;j<10;j++)for(let i=-9;i<10;i++){const x=(i+(j&1)/2)*g+bell2(S)*2.6,y=j*g*.92+bell2(S)*2.6,d=hyp(x,y/SQ);if(d>R-19)continue;const u=x*ca+y*sa,v=y*ca-x*sa;let s=d;
  if(kind==='isles'){s=1e9;for(let k=0;k<I;k++){const q=rot+k*TAU/I;s=Math.min(s,hyp(x-Math.cos(q)*R*.52,y-Math.sin(q)*R*.52*SQ))}}
  else if(kind==='shoe')s=Math.abs(d-R*.62)+(u>R*.1?u*1.4:0);else if(kind==='rows')s=Math.abs(v)*1.9+Math.abs(u)*.6;else if(kind==='moon')s=hyp(x-ca*R*.55,y-sa*R*.55*SQ);else if(kind==='star'){const q=Math.atan2(v,u);s=d*(1.25+.6*Math.cos(q*(m>12?5:3)))}
  ps.push([s+rnd(S)*3,x,y])}
 if(ps.length<m)return lay(S,m,kind,R,g*.94);ps.sort((a,b)=>a[0]-b[0]);return ps.slice(0,m).map(p=>[p[1],p[2]])};
const rad=(n,m)=>Math.max(44,n*2.3,Math.sqrt(m*520/3.4)*1.1+22);

const round=S=>{S.r++;const e=S.e,A=alive(S),n=A.length,seats=Math.min(e.s[S.r],n-1),R=S.R=rad(n,seats);
 S.n=n;S.seats=seats;S.ph='walk';S.pt=0;S.left=0;S.fooled=0;S.feint=null;S.daw=0;S.hold=false;S.tilt=0;S.stopT=0;S.lit=1;S.whis=0;S.fk=0;S.lean=0;S.early=undefined;S.dash=0;S.dir=1;S.cat=-1;S.sp=null;S.wt=null;S.hd=0;S.pi=0;S.sat1=0;S.num=numOf(S,seats);
 const first=S.tour&&S.ev===0&&S.r===0,second=S.tour&&S.ev===0&&S.r===1;
 let kinds=[];const sofas=S.rule==='sofa'?Math.floor(seats/2*(seats<4?1:.6)):S.rule==='all'&&seats>5?2:0;let m=seats-sofas;
 let kind=first?'round':second?'moon':LAYOUTS[Math.floor(rnd(S)*LAYOUTS.length)];if(S.r===0&&n>30||seats<3)kind='round';S.lay=kind;
 let ps=lay(S,m,kind,R,sofas?28:22.5);if(seats<3){ps=ps.map((p,i)=>[bell2(S)*4+(m>1?(i?14:-14):0),bell2(S)*4])}
 S.chairs=ps.map((p,i)=>({i,x:p[0],y:p[1],k:'n',cap:1,sat:[],hx:p[0],hy:p[1],hop:0,huff:0,went:0,red:0}));
 const some=(k,q)=>{let c=S.chairs.filter(c=>c.k==='n'&&c.cap===1);for(let i=0;i<q&&c.length;i++){const j=Math.floor(rnd(S)*c.length);c[j].k=k;c.splice(j,1)}};
 for(let i=0,c=S.chairs.slice();i<sofas;i++){if(!c.length)c=S.chairs.filter(o=>o.cap<2);const q=c[Math.floor(rnd(S)*c.length)];q.cap=2;q.k='sofa';c=c.filter(o=>o!==q&&(Math.abs(o.x-q.x)>37||Math.abs(o.y-q.y)>9))}
 if(!first&&seats>2&&(S.r%2===1||HATS[S.hat].gilt)){const c=S.chairs.filter(c=>c.k==='n').sort((a,b)=>hyp(a.x,a.y)-hyp(b.x,b.y));if(c.length)c[Math.floor(rnd(S)*c.length*.4)].k='gold'}
 if(!first&&seats>2&&S.r>0&&S.r%2===0&&(S.ev>1))some('gift',1);if(e.odd==='gold')some('gold',Math.ceil(seats*.6));if(e.odd==='gift')some('gift',Math.ceil(seats*.5));
 if(S.rule==='hop')some('hop',Math.ceil(seats*.45));if(S.rule==='sulk')some('sulk',Math.ceil(seats*.4));if(S.rule==='all'&&seats>1){some('hop',Math.ceil(seats*.2));some('sulk',Math.ceil(seats*.2))}
 if(A.some(b=>b.h==='red')){const c=S.chairs.filter(c=>c.k==='n');if(c.length)c[Math.floor(rnd(S)*c.length)].red=1}
 /* everybody finds a place in the ring */
 const o=A.slice();for(let i=o.length-1;i>0;i--){const j=Math.floor(rnd(S)*(i+1));[o[i],o[j]]=[o[j],o[i]]}const s0=rnd(S)*TAU;const lu=o.findIndex(b=>b.riv==='lulu'),lo=o.findIndex(b=>b.riv==='lou');if(lu>=0&&lo>=0){const j=(lo+1)%o.length;[o[lu],o[j]]=[o[j],o[lu]]}
 o.forEach((b,i)=>{b.a=s0+i*TAU/n+bell2(S)*.02;b.pl=(i&1?1:-1)*(n>12?.8:.35)+bell2(S)*.25;b.l=b.pl;b.st='walk';b.to=-1;b.seat=-1;b.vx=b.vy=0;b.lure=-1;b.by=0;b.bump=0;b.ws=1+bell2(S)*.05;b.no=0});
 /* the tune: phrases of eight beats. It can only stop at the end of one */
 const bpm=S.bpm=Math.round((e.bpm+bd(S).bpm)*(1+S.r*.012));S.beat=60/bpm;const least=first?2:1+bd(S).long;let ph=Math.max(least,S.num==='turn'||S.num==='waiter'?2:1);while(ph<4+bd(S).long&&rnd(S)<(first?0:.5))ph++;S.phr=ph;S.len=ph*8*S.beat;
 S.teases=[];for(let i=0;i<ph-1;i++)S.teases.push(bd(S).tease&&rnd(S)<e.tease?1:0);S.sng=Math.floor(rnd(S)*1e6);S.key=S.r%4;
 S.spinV=(S.rule==='spin'||S.num==='spin'||S.rule==='all'&&S.r%2)?(rnd(S)<.5?-1:1)*(.22+S.r*.02):0;S.tiltA=(S.rule==='tilt'||S.num==='tilt'||S.rule==='all'&&S.r%3===1)?1:0;S.dark=(S.rule==='dark'||S.num==='dark'||e.odd==='dark'||S.rule==='all'&&S.r===2)?1:0;
 opening(S);place(S);if(first){const me=S.birds[0],c=S.chairs.slice().sort((a,b)=>hyp(b.x,b.y/SQ)-hyp(a.x,a.y/SQ))[3];const at=Math.atan2(c.y/SQ,c.x);S.gift1=c.i;me.pl=-.5;me.l=-.5;const d=S.len*walkV(S)/S.R;const turn=at-d-me.a;for(const b of A)b.a+=turn;place(S)}
 ev(S,'round',{n,seats})};
/* which one of them this round gets: every one once before any comes again, and a new one on the first evening it is allowed */
const numOf=(S,seats)=>{const e=S.e,odd=e.odd,n=S.ev,dare=n<30?DARES[n].num:'',ok=k=>!(seats<3&&(k==='cat'||k==='waiter'))&&!(k==='waiter'&&(S.rule==='spin'||S.rule==='sofa'||S.rule==='all'))&&!(k==='spin'&&(S.rule==='spin'||S.rule==='sofa'||S.rule==='all'))&&!(k==='dark'&&(S.rule==='dark'||S.rule==='all'))&&!(k==='tilt'&&(S.rule==='tilt'||S.rule==='all'));
 if(S.tour&&n===0||n===0)return'';if(odd==='light'||odd==='turn'||odd==='cat'&&seats>2)return odd;if(S.r===0)return n>9&&rnd(S)<.45?(rnd(S)<.5?'light':'turn'):'';
 if(S.r===1||S.r===3&&dare){const fresh=Object.keys(NUMS).find(k=>NUMS[k]===n);const k=dare||fresh;if(k&&ok(k))return k}
 if(rnd(S)<.14)return'';if(!S.bag.length)S.bag=Object.keys(NUMS).filter(k=>NUMS[k]<=n);const c=S.bag.filter(k=>ok(k)&&k!==S.num);if(!c.length){S.bag=[];return'light'}const k=c[Math.floor(rnd(S)*c.length)];S.bag=S.bag.filter(q=>q!==k);return k};
const plainChair=(S,not)=>{const c=S.chairs.filter(c=>c.k==='n'&&c.cap===1&&c.i!==not&&!c.up);return c.length?c[Math.floor(rnd(S)*c.length)].i:-1};
const opening=S=>{const me=S.birds[0],k=S.num;if(k==='light'){const o=me.out?S.birds.find(b=>!b.out):me;S.sp={a:o.a+30/S.R,v:.35,w:21/S.R,on:0}}
 if(k==='cat')S.cat=plainChair(S,-1);
 if(k==='waiter'){const c=plainChair(S,-1);if(c>=0){let q=null;for(let t=0;t<40;t++){const a=rnd(S)*TAU,r=Math.sqrt(rnd(S))*(S.R-24),x=Math.cos(a)*r,y=Math.sin(a)*r*SQ;let m=99;for(const o of S.chairs)if(o.i!==c)m=Math.min(m,hyp(o.x-x,o.y-y));m-=Math.abs(r-(S.R-26))*.5;if(!q||m>q[0])q=[m,x,y]}const C=S.chairs[c],s=C.x<0?-1:1;S.wt={c,t0:S.beat*5,x:s*(S.R+26),y:C.y*.5,s,ax:s*(S.R+26),ay:C.y*.5,bx:C.x,by:C.y+2,cx:q[1],cy:q[2],st:0,f:-s}}else S.num=''}};
/* a new phrase begins */
const phrase=(S,i)=>{if(S.num==='turn'&&(i===1||S.e.odd==='turn'||rnd(S)<.4)){S.dir*=-1;ev(S,'turn',{d:S.dir})}
 if(S.cat>=0){const c=plainChair(S,S.cat);if(c>=0){S.cat0=S.cat;S.cat=c;S.catT=S.t;ev(S,'catmove',{c})}}
 if(S.sp)S.sp.v=.15+rnd(S)*.6};
const lightStep=S=>{const q=S.sp,me=S.birds[0];if(!q)return;if(q.gone)return;q.a+=S.dir*q.v*walkV(S)*DT/S.R;if(me.out)return;let d=(me.a-q.a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;q.on=Math.abs(d)<q.w?1:0;
 if(q.on&&!S.swing){S.glow=Math.min(1,S.glow+DT/3*S.gift.lit);if(S.glow>=1){S.glow=0;S.swing=1;S.log.swing=(S.log.swing||0)+1;q.on=0;q.gone=S.t;ev(S,'swing',{x:me.x,y:me.y})}}else if(q.on){q.pay=(q.pay||0)+DT;if(q.pay>.55){q.pay=0;q.n=(q.n||0)+1;pay(S,.5,'light',me.x,me.y);if(q.n>5)q.gone=S.t}}};
const waiterStep=S=>{const w=S.wt;if(!w)return;const u=S.pt-w.t0,c=S.chairs[w.c];if(u<0)return;const go=(ax,ay,bx,by,k)=>{w.x=mix(ax,bx,k);w.y=mix(ay,by,k);if(Math.abs(bx-ax)>3)w.f=bx>ax?1:-1};
 if(u<1){if(!w.st){w.st=1;ev(S,'waiter',{})}go(w.ax,w.ay,w.bx,w.by,u)}else if(u<2.5){if(w.st<2){w.st=2;c.up=1;ev(S,'lift',{x:w.x,y:w.y})}go(w.bx,w.by,w.cx,w.cy,(u-1)/1.5);c.x=c.hx=w.x;c.y=c.hy=w.y}else{if(w.st<3)setDown(S);go(w.cx,w.cy,w.ax,w.ay,Math.min(1,(u-2.5)/1.1));if(u>3.6)S.wt=null}};
const setDown=S=>{const w=S.wt,c=S.chairs[w.c];w.st=3;c.up=0;c.x=c.hx=w.cx;c.y=c.hy=w.cy;c.k='gold';ev(S,'served',{c:c.i,x:c.x,y:c.y})};
const bd=S=>S.bd,ev=(S,k,o)=>{S.ev2.push({k,...o})};
const walkV=S=>21*S.bpm/60*.62+S.R*.06; // farther round goes a little quicker
const place=S=>{for(const b of S.birds)if(!b.out&&b.st==='walk'){const r=S.R+b.l*8.5,x=Math.cos(b.a)*r,y=Math.sin(b.a)*r*SQ;const dx=x-b.x;b.f=-Math.sin(b.a)*(S.dir||1)>=0?1:-1;b.x=x;b.y=y}};
const cd=(b,c)=>hyp(b.x-c.x,b.y-c.y),free=c=>c.sat.length<c.cap;

/* the very first chair is kept for the player, for as long as it takes */
const kept=S=>S.tour&&S.ev===0&&S.r===0&&!S.birds[0].out&&S.birds[0].st!=='sit';
/* which chair would this one go for? */
const choose=(S,b)=>{let best=-1,bs=1e9;const n=S.birds;for(const c of S.chairs){if(!free(c)||c.i===S.gift1&&kept(S))continue;let s=cd(b,c)/b.spd;
  if(b.wit>.25){let q=0;for(const o of n)if(o!==b&&!o.out&&o.st==='run'&&o.to===c.i&&cd(o,c)<cd(b,c))q++;s+=q*b.wit*.7/(c.cap-c.sat.length)}
  if(b.h==='red'&&c.red)s-=1.2;if(b.h==='pair'){const p=n.find(o=>o.h==='pair'&&o!==b);if(p&&p.seat>=0)s+=hyp(c.x-S.chairs[p.seat].x,c.y-S.chairs[p.seat].y)/90-(c.cap>1&&c.sat.includes(p.i)?1:0)}
  if((b.h==='thief'||b.h==='bully')&&n[0].to===c.i&&!n[0].out)s-=b.h==='thief'?.55:.3;if(b.h==='follow'&&!n[0].out&&n[0].to===c.i)s-=.25;
  if(b.fake===c.i)s+=1;if(c.k==='gold'||c.k==='gift')s-=.12;if(c.i===S.cat&&b.h!=='bully')s+=2.4;if(c.k==='sulk')s+=.25*b.wit;s+=rnd(S)*.5*(1-b.wit);if(s<bs){bs=s;best=c.i}}return best};

const silence=S=>{S.ph='stop';S.pt=0;S.left=0;if(S.wt){if(S.wt.st<3&&S.wt.st>0)setDown(S);S.wt=null}S.sp=null;S.arr=[];const e=S.e,easy=Math.max(0,.1-S.r*.03);for(const b of S.birds){if(b.out)continue;b.st='stand';if(!b.i)continue;if(b.h==='feint'){b.fake=b.lure;b.lure=-1}
  let r=e.rt*.8+.2+easy+bell2(S)*.2-(S.n<=6?.03:0)+bd(S).slow;if(b.h==='early')r=.16;if(b.h==='sleepy')r=.5+rnd(S)*.25;if(b.h==='star')r-=.1;if(S.dark)r+=.08;if(S.tour&&S.ev===0&&S.r===0)r+=.5;b.rt=Math.max(.13,r)}
 S.feintUsed=S.feint?S.feint.c:-1;ev(S,'stop')};
const LEAN=.75; // a bird that leans to feint needs this long to stand straight again. That is what quick tapping costs
const go=(S,b,c)=>{b.to=c;b.st='run';b.t0=S.pt};
const sit=(S,b,c)=>{c.sat.push(b.i);b.st='sit';b.seat=c.i;b.vx=b.vy=0;b.x=c.x+(c.cap>1?(c.sat.length>1?8:-8):0);b.y=c.y;b.to=-1;S.left=S.chairs.reduce((s,c)=>s+c.cap-c.sat.length,0);b.sitT=S.pt;ev(S,'sit',{i:b.i,c:c.i,x:c.x,y:c.y,g:c.k==='gold'})
 if(!b.i){let near=null;for(const o of S.birds)if(!o.out&&o.i&&o.to===c.i&&o.st==='run'){const d=(cd(o,c)-o.reach)/o.spd;if(!near||d<near.d)near={d,i:o.i}}if(near&&near.d<.3&&c.cap===c.sat.length){S.whis=1;more(S,'feather');pay(S,6,'feather',b.x,b.y,{o:near.i,d:near.d})}if(!S.sat1)more(S,'first');if(c.red)more(S,'red');if(c.k==='gold'){more(S,'gold');pay(S,8*S.gift.gold,'gold',b.x,b.y)}
  if(c.k==='gift'){more(S,'gift');const q=rnd(S);if(q<.3&&!S.swing){S.swing=1;ev(S,'gift',{s:'swing',x:b.x,y:b.y})}else{ev(S,'gift',{s:'crumbs',x:b.x,y:b.y});pay(S,q>.9?14:3+Math.floor(q*6),'gift',b.x,b.y)}}
  if(c.i===S.cat){more(S,'cat');S.lap=S.r+1;pay(S,7,'cat',b.x,b.y)}if(S.fooled){S.log.fool=Math.max(S.log.fool||0,S.fooled);pay(S,3*S.fooled,'fool',b.x,b.y,{n:S.fooled})}}
 S.sat1=1;if(b.i&&c.i===S.cat){S.cat=-1;ev(S,'shoo',{x:c.x,y:c.y})}
 if(c.cap>1&&c.sat.length>1&&c.sat.includes(0)){const o=S.birds[c.sat.find(i=>i)];more(S,'share');if(o.h==='pair')more(S,'pair');ev(S,'share',{i:o.i,x:c.x,y:c.y})}
 for(const o of S.birds)if(!o.out&&o.to===c.i&&!free(c)){if(!b.i&&o.riv&&o.st==='run')more(S,'rob_'+o.riv);o.to=-1;o.st='stand';o.no=.5;o.rt=S.pt+(o.i?.16+rnd(S)*.3*(1.3-o.wit):0);o.vx*=.3;o.vy*=.3;ev(S,'beaten',{i:o.i,by:b.i,x:o.x,y:o.y})}};
const more=(S,k)=>{S.log[k]=(S.log[k]||0)+1};
const pay=(S,n,why,x,y,o)=>{const m=Math.round(n*2*(S.gift.crumb||1)*bd(S).crumb);S.crumbs+=m;ev(S,'pay',{n:m,why,x,y,...o})};

/* the player: hold, let go, tap a chair */
const act=(S,k,v)=>{const me=S.birds[0];if(k==='hold'){S.hold=!!v&&S.ph==='walk'&&!me.out;return S.hold}
 if(k==='pick')return pick(S,v);if(k==='cheer'){const b=S.birds[v];if(!b||b.out)return false;S.cheer=v;b.pep=1.2;ev(S,'cheer',{i:v,x:b.x,y:b.y});return true}
 if(k!=='chair'||me.out)return false;const c=S.chairs[v];if(!c)return false;
 if(S.ph==='walk'){const over=S.len-S.pt<.14&&!(S.lean>0);S.feint={c:v,t:S.pt};S.lean=S.lean>0?Math.min(1.1,S.lean+.25):LEAN;if(over){S.early=v;return true}if(S.feintN===Math.floor(S.pt/(S.beat*8))+S.r*10){ev(S,'lean',{c:v,n:0});return true}S.feintN=Math.floor(S.pt/(S.beat*8))+S.r*10;
  let n=0,max=(2+(HATS[S.hat].fool||0))*(S.gift.charm||1);const L=S.birds.filter(b=>!b.out&&b.i).map(b=>[hyp(b.x-c.x,b.y-c.y),b]).sort((a,b)=>a[0]-b[0]);for(const[d,b]of L)if(n<max&&d<85&&b.gul>b.wit*.45){b.by=0;b.lure=v;b.lt=S.t;n++;ev(S,'lured',{i:b.i})}ev(S,'lean',{c:v,n});return true}
 if(S.ph==='stop'&&me.st!=='sit'&&!(me.no>.38)){if(!free(c)){ev(S,'full',{c:v});return false}go(S,me,v);if(S.swing){S.swing=0;S.dash=1;ev(S,'dash',{x:me.x,y:me.y})}ev(S,'go',{c:v});return true}return false};
/* the chair a finger means */
const aim=(S,x,y)=>{let b=-1,bs=1e9;for(const c of S.chairs){const d=hyp(c.x-x,(c.y-6-y)*.9)+(free(c)?0:14);if(d<bs){bs=d;b=c.i}}return bs<38?b:-1};
const cue=S=>{if(S.ph!=='walk')return{phr:0,b:0,last:0,breath:0,look:0};const p=S.pt/S.beat,i=Math.min(S.phr-1,Math.floor(p/8)),last=i===S.phr-1,b=p-i*8,left=(8-b)*S.beat;return{phr:i,b,last,breath:(last||S.teases[i])&&b>=6?clamp((b-6)*2,0,1):0,look:last&&left<S.bd.look?clamp((S.bd.look-left)*8,0,1):0,ends:last&&b>=4}};

const step=S=>{S.t+=DT;S.pt+=DT;const B=S.birds,me=B[0];
 if(S.ph==='walk'){const v=walkV(S);
  if(S.spinV){const q=S.spinV*DT;S.spin+=q;for(const c of S.chairs){const x=c.x,y=c.y/SQ,ca=Math.cos(q),sa=Math.sin(q);c.x=x*ca-y*sa;c.y=(x*sa+y*ca)*SQ}}
  if(S.tiltA)S.tilt=Math.sin(S.pt*.9+S.r)*S.tiltA;
  {const i=Math.min(S.phr-1,Math.floor(S.pt/(S.beat*8)));if(i>S.pi){S.pi=i;phrase(S,i)}}lightStep(S);waiterStep(S);if(S.hold){S.hd+=DT;S.daw+=DT;if(S.daw>S.gift.daw){S.hold=false;S.nag=1;ev(S,'nag',{x:me.x,y:me.y})}}else S.daw=Math.max(0,S.daw-DT*.8);if(S.nag>0)S.nag-=DT;if(S.lean>0)S.lean-=DT;
  for(const b of B){if(b.out)continue;let w=v*(b.ws||1);if(b.i===0){if(S.hold)w*=.1;else if(S.nag>0)w*=1.7}
   if(!me.out&&(b.h==='follow'||b.h==='thief')){let d=(((me.a-b.a)%TAU+TAU*1.5)%TAU-Math.PI)*S.dir;d-=.16*60/S.R;w*=clamp(1+d*1.4,.4,1.6)}if(b.h==='bully'&&!me.out){let d=(((me.a-b.a)%TAU+TAU*1.5)%TAU-Math.PI)*S.dir;w*=clamp(1+d*.35,.85,1.2)}
   b.w=w;b.sl=0;b.sp=(b.pl-b.l)*1.2}
  const A=B.filter(b=>!b.out);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const p=A[i],q=A[j];let d=(p.a-q.a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const s=d*S.R;if(s>19||s<-19)continue;const l=(p.l-q.l)*8.5,h=hyp(s,l*1.5);if(h>18)continue;const f=(18-h)/18,sg=l===0?(p.i<q.i?1:-1):Math.sign(l),w=q.push/(p.push+q.push);p.sp+=sg*f*5*w;q.sp-=sg*f*5*(1-w);const back=s*S.dir>0?q:p,fr=s*S.dir>0?p:q;if(!(fr.i===0&&S.hold))back.sl+=f*.35;else back.sl+=f*.1}
  /* The Count leans towards one chair near the end, and means another */
  if(!S.fk&&S.pt>S.len-1.5){S.fk=1;const q=A.find(b=>b.h==='feint');if(q){let c=null,m=1e9;for(const o of S.chairs){const d=Math.abs(cd(q,o)-55);if(d<m){m=d;c=o}}if(c){q.lure=c.i;q.lt=S.t;let n=0;for(const o of A)if(o.i&&o!==q&&n<3&&hyp(o.x-c.x,o.y-c.y)<80&&o.gul>o.wit*.45&&o.lure<0){o.by=1;o.lure=c.i;o.lt=S.t;n++}}}}
  for(const b of A){b.a+=S.dir*b.w*(1-Math.min(.7,b.sl))*DT/S.R;b.l=clamp(b.l+b.sp*DT,-1.35,1.5)}place(S);
  if(S.pt>=S.len){const e=S.early;silence(S);if(e!==undefined){S.early=undefined;S.lean=0;act(S,'chair',e)}S.feintN=-1}}
 else if(S.ph==='stop'){const wait=kept(S);
  if(S.tiltA)S.tilt*=1; 
  for(const c of S.chairs){if(c.hop>0){c.hop=Math.max(0,c.hop-DT*3.2);const k=1-c.hop;c.x=mix(c.fx,c.hx,k);c.y=mix(c.fy,c.hy,k)}if(c.huff>0)c.huff-=DT;if(c.wake>0)c.wake-=DT}
  if(S.lean>0)S.lean-=DT;for(const b of B){if(b.out||b.st==='sit')continue;if(b.no>0)b.no-=DT;if(b.pep>0)b.pep-=DT;
   if(b.i&&b.st==='stand'&&S.pt>=b.rt){let c=b.lure>=0&&S.pt<2&&free(S.chairs[b.lure])?b.lure:-1;if(c>=0){const own=choose(S,b);if(own!==c&&!b.by){S.fooled++;ev(S,'fooled',{i:b.i})}b.lure=-1}else c=choose(S,b);if(c>=0)go(S,b,c);else b.rt=S.pt+.2}
   if(b.st==='run'&&!b.i&&S.lean>0)continue;if(b.st==='run'){const c=S.chairs[b.to];if(!free(c)){b.to=-1;b.st='stand';continue}const dx=c.x-b.x,dy=c.y-b.y,d=hyp(dx,dy)||1;let sp=b.spd*(b.pep>0?1.3:1);if(b.i===0&&S.gift.slide&&d<34)sp*=1.75;if(!b.i&&S.dash)sp*=1.35;if(S.tiltA&&!(!b.i&&S.gift.level))sp*=1+.32*S.tilt*dx/d;if(wait&&b.i)sp*=.8;
    const k=Math.min(1,(!b.i&&S.dash?26:b.acc)*DT);b.vx+=(dx/d*sp-b.vx)*k;b.vy+=(dy/d*sp-b.vy)*k;if(Math.abs(dx)>2)b.f=dx>0?1:-1;
    if(d<b.reach){if(c.i===S.cat&&!(!b.i&&S.gift.purr)){if(c.wake===undefined){c.wake=b.i?.85:.42;ev(S,'stare',{c:c.i,i:b.i,x:c.x,y:c.y})}if(c.wake>0){b.vx*=.8;b.vy*=.8;continue}}if(c.k==='hop'&&!c.went&&!(!b.i&&S.gift.nohop)){c.went=1;c.hop=1;c.fx=c.x;c.fy=c.y;let q=null;for(let t=0;t<14;t++){const a=Math.atan2(dy,dx)+bell2(S)*1.5,r=26+rnd(S)*12,x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;if(hyp(x,y/SQ)>S.R-6)continue;let m=99;for(const o of S.chairs)if(o!==c)m=Math.min(m,hyp(o.x-x,o.y-y));if(!q||m>q[0])q=[m,x,y]}c.hx=q?q[1]:c.x;c.hy=q?q[2]:c.y;ev(S,'hop',{c:c.i,i:b.i,x:c.x,y:c.y});b.vx*=.2;b.vy*=.2}
     else if(c.hop>0){}
     else if(c.k==='sulk'&&!c.went&&!(!b.i&&S.gift.nosulk)){c.went=1;c.huff=.9;ev(S,'sulk',{c:c.i,i:b.i,x:c.x,y:c.y});const a=Math.atan2(-dy,-dx);b.vx=Math.cos(a)*90;b.vy=Math.sin(a)*90;b.to=-1;b.st='stand';b.no=.34;b.rt=S.pt+.3+rnd(S)*.25}
     else if(!(c.huff>0))sit(S,b,c)}}
   else{b.vx*=.86;b.vy*=.86}}
  const M=B.filter(b=>!b.out&&b.st==='run');for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const p=M[i],q=M[j],dx=p.x-q.x,dy=p.y-q.y,d=hyp(dx,dy)||.1;if(d>12)continue;const f=(12-d)*9,w=q.push/(p.push+q.push),hp=!p.i&&HATS[S.hat].hard?.35:1;p.vx+=dx/d*f*w*hp;p.vy+=dy/d*f*w*hp;q.vx-=dx/d*f*(1-w);q.vy-=dy/d*f*(1-w);if(!p.i&&!(p.bump>0)){p.bump=.4;ev(S,'bump',{i:q.i,x:p.x,y:p.y})}}
  for(const b of B)if(!b.out&&b.st!=='sit'){b.x+=b.vx*DT;b.y+=b.vy*DT;if(b.bump>0)b.bump-=DT}
  const full=S.chairs.every(c=>!free(c));if(full||S.pt>14&&!wait){let nx=0;
   if(me.st!=='sit'&&!me.out&&S.gift.stool&&!S.stool&&alive(S).length>2){S.stool=1;me.st='sit';me.seat=-2;const o=B.filter(b=>!b.out&&b.st==='sit'&&b.i).pop();ev(S,'stool',{x:me.x,y:me.y})}
   for(const b of B)if(!b.out&&b.st!=='sit'){b.out=S.r+1;b.st='out';nx++;ev(S,'out',{i:b.i,x:b.x,y:b.y})}
   const left=alive(S).length;S.ph='sat';S.pt=0;if(me.out===S.r+1){S.out=1;S.place=left+1;ev(S,'lost',{place:left+1,again:chance(S)})}else if(!me.out){if(S.hd<.3)more(S,'still');pay(S,2+S.r+S.gift.per,'round',me.x,me.y);S.best=left;if(left===S.e.g||left<=S.e.g&&!S.made){S.made=1;ev(S,'made',{left})}}}}
 else if(S.ph==='sat'){if(S.pt>1.5){const left=alive(S).length,done=S.r>=S.e.s.length-1||left<=1;if(done){S.ph='end';S.pt=0;S.won=!me.out;if(S.won)S.place=1;else if(S.cheer>=0&&!B[S.cheer].out)pay(S,15,'cheer',B[S.cheer].x,B[S.cheer].y);ev(S,'end',{won:S.won})}else if(me.out===S.r+1&&!S.brk&&chance(S))startDoor(S);else if(!me.out&&!S.brk&&(S.r===1||S.hat==='cook'&&S.r===3)&&left>2){startBreak(S)}else{S.brk=0;S.ph='clear';S.pt=0;S.near=B.filter(b=>!b.out).map(b=>[b.i,b.x,b.y]);ev(S,'clear',{next:S.e.s[S.r+1]})}}}
 else if(S.ph==='break')runBreak(S);
 else if(S.ph==='clear'){if(S.pt>1.35){round(S)}}};
/* once an evening: whoever goes out may try the revolving door at the back. Two tries to step in between the wings */
const chance=S=>!S.door&&alive(S).length>2&&S.r<S.e.s.length-1;
const startDoor=S=>{S.door=1;S.ph='break';S.pt=0;const n=Math.min(29,S.ev);S.brk={k:'door',a:rnd(S)*TAU,v:(2+n*.04)*(rnd(S)<.5?-1:1),left:S.gift.tries,hit:0,in:0,end:13,got:0};ev(S,'break',{b:'door'})};
const WING=.68; // how near a wing may be, to either side
const wingAt=b=>{const q=TAU/3;let d=(Math.PI/2-b.a)%q;if(d<0)d+=q;return Math.min(d,q-d)};
const doorStep=S=>{const b=S.brk,me=S.birds[0];if(!b.in)b.a+=b.v*DT*(b.hit>0?.25:1);if(b.hit>0)b.hit-=DT;if(b.done&&S.pt-b.done>1||S.pt>b.end&&!b.done){if(b.in){me.out=0;me.st='stand';S.out=0;S.place=0;S.cheer=-1;me.x=0;me.y=S.R*SQ}else ev(S,'shut',{});S.pt=1.6;S.ph='sat';S.brk=b}};
/* a small thing in the break: snacks thrown from the kitchen, three covers and one cake, or a glass to stop in time */
const startBreak=S=>{S.ph='break';S.pt=0;const k=['snack','cups','glass'][(S.seed0b=(S.seed0b||Math.floor(rnd(S)*3))+1)%3],b=S.brk={k,got:0,over:0};const R=S.R;
 if(k==='snack'){b.it=[];const n=HATS[S.hat].snack?14:9;for(let i=0;i<n;i++){const a=rnd(S)*TAU,r=Math.sqrt(rnd(S))*R*.72;b.it.push({t:.35+i*.34,x:Math.cos(a)*r,y:Math.sin(a)*r*SQ,k:rnd(S)<.18?1:0,s:0,w:i})}b.end=.35+n*.34+1.7}
 else if(k==='cups'){b.at=[0,1,2];b.cake=Math.floor(rnd(S)*3);b.moves=[];const n=4+Math.min(3,Math.floor((typeof S.ev==='number'&&S.ev<30?S.ev:29)/7));let last=-1;for(let i=0;i<n;i++){let m=Math.floor(rnd(S)*3);if(m===last)m=(m+1)%3;last=m;b.moves.push(m)}b.step=.46;b.t0=1.1;b.end=b.t0+n*b.step+6;b.pick=-1}
 else{b.v=.62+rnd(S)*.25;b.pos=0;b.stop=0;b.end=9}ev(S,'break',{b:k})};
/* where cover i stands (0, 1, 2 from the left) at time t, and how far forward it swings */
const cupAt=(b,i,t)=>{const at=[0,1,2];let q=(t-b.t0)/b.step;for(let m=0;m<b.moves.length;m++){const[p,r]=[[0,1],[1,2],[0,2]][b.moves[m]],u=q-m;if(u<0)break;const a=at.indexOf(p),c=at.indexOf(r);if(u<1){const e=u*u*(3-2*u);if(i===a)return[mix(p,r,e),Math.sin(u*Math.PI)];if(i===c)return[mix(r,p,e),-Math.sin(u*Math.PI)];return[at[i],0]}at[a]=r;at[c]=p}return[at[i],0]};
const runBreak=S=>{const b=S.brk;if(b.k==='door')return doorStep(S);if(b.k==='glass'&&!b.stop){const u=b.v*S.pt/1.1;b.pos=u%2<1?u%2:2-u%2}if(b.done&&S.pt-b.done>1.1||S.pt>b.end){S.pt=1.6;S.ph='sat';S.brk=S.brk||1}};
const pick=(S,v)=>{const b=S.brk,m=S.birds[0];if(S.ph!=='break'||!b||b.done)return false;
 if(b.k==='door'){if(b.hit>0||S.pt<.5)return false;if(wingAt(b)>WING){b.in=1;b.done=S.pt;more(S,'door');ev(S,'in',{})}else{b.left--;b.hit=.55;ev(S,'bonk',{});if(!b.left)b.done=S.pt}return true}
 if(b.k==='snack'){const f=b.it[v];if(!f||f.s||S.pt<f.t||S.pt>f.t+1.5)return false;f.s=1;b.got++;pay(S,f.k?3:1,'snack',f.x,f.y,{big:f.k});if(b.it.every(f=>f.s||S.pt>f.t+1.5))b.done=S.pt;return true}
 if(b.k==='cups'){if(S.pt<b.t0+b.moves.length*b.step)return false;b.pick=v;b.done=S.pt;const ok=v===b.cake;if(ok)pay(S,7,'cake',0,0);ev(S,'cup',{ok});return true}
 b.stop=1;b.done=S.pt;const d=Math.abs(b.pos-.5),n=d<.045?9:d<.12?5:d<.22?2:0;if(n)pay(S,n,'glass',0,0);ev(S,'glass',{n,d});return true};
const goal=S=>S.best!==undefined&&S.best<=S.e.g||S.place>0&&S.place<=S.e.g||!!S.made;
/* END SIM */

/* ---------- art: flat cut shapes, a few colours a night, like an old record sleeve. The colour `pop` belongs to the player and to nobody else */
const PAL=[
 {bg:'#14213d',bg2:'#1e3158',fl:'#e5532d',fl2:'#f0693d',ch:'#f8ecd2',cr:['#14213d','#8c2318','#2d5f86'],pop:'#ffcb2e',ink:'#0d1730',pa:'#f8ecd2',ac:'#e5532d'},
 {bg:'#f2dfb9',bg2:'#e9cf9c',fl:'#1c7a72',fl2:'#258c82',ch:'#fbf0d8',cr:['#0c3539','#d9602b','#0f5450'],pop:'#ffd23f',ink:'#0c2c30',pa:'#fff6e2',hi:'#0c2c30',ac:'#d9602b'},
 {bg:'#541b45',bg2:'#6d2759',fl:'#f2a49b',fl2:'#f7b7ab',ch:'#fff4e2',cr:['#541b45','#b52f58','#2e0f33'],pop:'#ffe23f',ink:'#2b0c2b',pa:'#fff1e4',ac:'#e0567a'},
 {bg:'#0a0f2c',bg2:'#141c48',fl:'#2a3c9c',fl2:'#3347b0',ch:'#ece7ff',cr:['#0a0f2c','#6b80e6','#16225c'],pop:'#ffcf3f',ink:'#060a20',pa:'#ece7ff',ac:'#6b80e6'},
 {bg:'#a81e35',bg2:'#bd2c44',fl:'#f6cfae',fl2:'#fbdcc0',ch:'#b8283f',cr:['#3a1020','#d9743f','#7a2b40'],pop:'#12b3a4',ink:'#2d0a18',pa:'#fff0df',ac:'#f0a25c'},
 {bg:'#0c4456',bg2:'#125a70',fl:'#f0dcae',fl2:'#e4cb94',ch:'#dc4428',cr:['#0b2f3c','#2b8792','#6a4430'],pop:'#ffb300',ink:'#08222c',pa:'#fff4d8',ac:'#dc4428'},
 {bg:'#33283c',bg2:'#42344d',fl:'#a3b57f',fl2:'#b1c28d',ch:'#fbf4e0',cr:['#2a2032','#6d4480','#40592f'],pop:'#ff7a33',ink:'#1e1626',pa:'#f8f1dd',ac:'#a3b57f'},
 {bg:'#1b120a',bg2:'#2e2012',fl:'#cb962c',fl2:'#d9a63e',ch:'#fff6dd',cr:['#1b120a','#84301f','#3d2b5a'],pop:'#3fe6cf',ink:'#120b05',pa:'#fff3d6',ac:'#cb962c'}];
const FONT='"Futura-CondensedExtraBold","Arial Black","Avenir Next",Impact,system-ui,sans-serif';
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),tint=(()=>{const m={};return(c,d,k)=>{const q=c+d+k;if(m[q])return m[q];const a=hex(c),b=hex(d);return m[q]='rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join()+')'}})();
const ell=(g,x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),r,0,TAU);g.fill()};
const poly=(g,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const line=(g,w,...p)=>{g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
/* letters that dance: each one cut out and laid down by hand */
const wob=(s,i)=>{const v=Math.sin(s*12.9+i*78.2)*437.5;return(v-Math.floor(v))*2-1};
const letters=(g,str,x,y,sz,cols,o={})=>{g.save();g.font='900 '+sz+'px '+FONT;g.textBaseline='middle';g.textAlign='center';const sq=o.sq||.86,W=[...str].map(c=>g.measureText(c).width*sq+(c===' '?-sz*.05:sz*.02));let w=W.reduce((a,b)=>a+b,0);const f=o.max&&w>o.max?o.max/w:1;let q=x-(o.al==='l'?0:o.al==='r'?w*f:w*f/2);[...str].forEach((c,i)=>{g.save();g.translate(q+W[i]*f/2,y+wob(o.s||1,i)*sz*.07*f+(o.t?Math.sin(o.t*6+i*.9)*sz*.03:0));g.rotate(wob(o.s||1,i+9)*.09);g.scale(sq*f*(1+wob(o.s||1,i+4)*.07),f*(1+wob(o.s||1,i+5)*.08));if(o.box&&c!==' '){g.fillStyle=o.box[i%o.box.length];g.fillRect(-sz*.42,-sz*.56,sz*.84,sz*1.08)}g.fillStyle=cols[i%cols.length];g.fillText(c,0,sz*.04);g.restore();q+=W[i]*f});g.restore();return w*f};

/* birds: b body [long, high, lift of the breast], leg, neck, head, beak [kind, length], tail, extra. Units are those of the floor */
const LOOK={
 sparrow:{b:[8.5,7,.2],leg:5,nk:3,hd:5,bk:['cone',4],tl:'short',ex:'cap'},pigeon:{b:[10,7.6,.35],leg:4.5,nk:5,hd:4.4,bk:['cone',4],tl:'fan',ex:'collar'},duck:{b:[10.5,7,.05],leg:3.4,nk:5,hd:5.2,bk:['flat',7],tl:'curl',ex:'ring'},
 flamingo:{b:[8.5,6.2,.1],leg:17,nk:15,hd:3.8,bk:['hook',6],tl:'short',ex:'s'},penguin:{b:[7,10.5,1.2],leg:2.4,nk:1.5,hd:5.4,bk:['cone',5],tl:'none',ex:'belly'},hen:{b:[10.5,8.6,.1],leg:5,nk:4.5,hd:4.8,bk:['cone',3.6],tl:'up',ex:'comb'},
 owl:{b:[7.6,9.6,1.3],leg:3,nk:0,hd:7.6,bk:['tiny',3],tl:'none',ex:'owl'},toucan:{b:[7.6,8.6,.9],leg:4,nk:2,hd:5.4,bk:['big',13],tl:'long',ex:'bib'},magpie:{b:[8.6,6.6,.3],leg:6,nk:3,hd:4.6,bk:['cone',5],tl:'long',ex:'belly'},
 peacock:{b:[9,7,.25],leg:7,nk:10,hd:4,bk:['cone',4],tl:'train',ex:'crest'},goose:{b:[12.5,8.6,.1],leg:5,nk:13,hd:4.8,bk:['flat',6],tl:'short',ex:'n'},heron:{b:[9,6.4,.4],leg:14,nk:14,hd:3.8,bk:['cone',10],tl:'short',ex:'plume'},
 ostrich:{b:[12,9.5,.05],leg:16,nk:17,hd:4,bk:['flat',5],tl:'puff',ex:'n'},hummingbird:{b:[6,4.6,.6],leg:2,nk:2,hd:4,bk:['needle',9],tl:'short',ex:'hover'},dove:{b:[8,6.2,.25],leg:4,nk:3.4,hd:4.2,bk:['cone',3],tl:'fan',ex:'n'},
 rooster:{b:[9.5,7.6,.5],leg:7,nk:7,hd:4.6,bk:['cone',4],tl:'sickle',ex:'comb'},duckling:{b:[6,5,.1],leg:2.6,nk:2,hd:4.6,bk:['flat',4],tl:'short',ex:'tuft'},crow:{b:[9.5,7,.35],leg:6,nk:3,hd:5,bk:['cone',7],tl:'long',ex:'n'},
 swan:{b:[13,8.4,.05],leg:4,nk:18,hd:4.4,bk:['flat',5],tl:'curl',ex:'s'},kiwi:{b:[9,8,-.1],leg:6,nk:3,hd:4.4,bk:['needle',11],tl:'none',ex:'n'},parrot:{b:[7.4,8.6,.9],leg:4,nk:2,hd:5.6,bk:['hook',5],tl:'long',ex:'crest'}};
const hatOn=(g,h,r,c)=>{g.fillStyle=c.ink;if(h==='bowler'){ell(g,0,-r*.7,r*1.35,r*.3);g.beginPath();g.arc(0,-r*.75,r*.85,Math.PI,0);g.fill();g.fillStyle=c.ac;g.fillRect(-r*.85,-r*1.02,r*1.7,r*.26)}
 else if(h==='beret'){g.fillStyle=c.ac;ell(g,-r*.2,-r*.95,r*1.3,r*.5,-.15);g.fillRect(-r*.2,-r*1.7,r*.2,r*.5)}else if(h==='party'){g.fillStyle=c.ac;poly(g,-r*.75,-r*.6,r*.75,-r*.6,0,-r*2.6);g.fillStyle=c.pa;ell(g,0,-r*2.6,r*.34,r*.34);ell(g,-r*.1,-r*1.2,r*.18,r*.18);ell(g,r*.15,-r*1.7,r*.14,r*.14)}
 else if(h==='cook'){g.fillStyle='#fff';g.fillRect(-r*.8,-r*1.4,r*1.6,r*.9);ell(g,-r*.6,-r*1.6,r*.6,r*.55);ell(g,r*.6,-r*1.6,r*.6,r*.55);ell(g,0,-r*1.95,r*.7,r*.6)}else if(h==='crown'){g.fillStyle='#ffdf6b';poly(g,-r,-r*.5,-r*1.05,-r*1.7,-r*.45,-r*1.15,0,-r*1.9,r*.45,-r*1.15,r*1.05,-r*1.7,r,-r*.5);g.fillStyle=c.ac;ell(g,0,-r*.9,r*.2,r*.2)}
 else if(h==='bucket'){g.fillStyle='#9fb0b8';poly(g,-r*1.15,-r*.2,r*1.15,-r*.2,r*.8,-r*1.9,-r*.8,-r*1.9);g.strokeStyle=c.ink;line(g,r*.14,-r*1.05,-r*.7,r*1.05,-r*.7)}else if(h==='lamp'){g.fillStyle='#fff3b0';poly(g,-r*1.3,-r*.5,r*1.3,-r*.5,r*.7,-r*1.9,-r*.7,-r*1.9);g.fillStyle=c.ac;g.fillRect(-r*1.3,-r*.7,r*2.6,r*.25)}
 else if(h==='acorn'){g.fillStyle='#8a5a2b';g.beginPath();g.arc(0,-r*.45,r*1.12,Math.PI,0);g.fill();g.fillStyle='#6b421c';g.fillRect(-r*1.2,-r*.62,r*2.4,r*.3);g.fillRect(-r*.12,-r*2,r*.26,r*.6);for(let i=-1;i<2;i++)ell(g,i*r*.55,-r*1,r*.12,r*.12)}
 else if(h==='beanie'){g.fillStyle=c.ac;g.beginPath();g.arc(0,-r*.5,r,Math.PI,0);g.fill();g.fillStyle=c.pa;poly(g,-r*.3,-r*1.45,r*.3,-r*1.45,r*.42,-r*.5,-r*.42,-r*.5);g.fillStyle=c.ink;g.fillRect(-r*.07,-r*1.9,r*.14,r*.5);g.fillStyle='#ffd34d';ell(g,-r*.6,-r*1.95,r*.6,r*.2,.2);ell(g,r*.6,-r*1.95,r*.6,r*.2,-.2)}
 else if(h==='ears'){for(const q of[-1,1]){g.fillStyle=c.pa;ell(g,q*r*.5,-r*1.9,r*.36,r*1.15,q*.22);g.fillStyle='#f29aa8';ell(g,q*r*.5,-r*1.85,r*.17,r*.8,q*.22)}g.strokeStyle=c.ink;line(g,r*.2,-r*.85,-r*.75,r*.85,-r*.75)}
 else if(h==='candle'){g.fillStyle=c.ink;ell(g,0,-r*.85,r*1.05,r*.28);g.fillStyle='#fff6e0';g.fillRect(-r*.3,-r*1.9,r*.6,r*1.05);g.fillStyle='#ff9a2e';ell(g,0,-r*2.4,r*.32,r*.55);g.fillStyle='#fff0a0';ell(g,0,-r*2.25,r*.16,r*.3)}
 else if(h==='heart'){g.strokeStyle=c.ink;for(const q of[-1,1]){line(g,r*.14,q*r*.4,-r*.8,q*r*.75,-r*1.6);g.save();g.translate(q*r*.8,-r*1.75);g.rotate(q*.3);g.fillStyle='#e8304a';ell(g,-r*.22,-r*.12,r*.3,r*.3);ell(g,r*.22,-r*.12,r*.3,r*.3);poly(g,-r*.5,0,r*.5,0,0,r*.55);g.restore()}}
 else if(h==='sailor'){g.fillStyle='#fff';g.beginPath();g.ellipse(0,-r*1.15,r*1.35,r*.55,0,0,TAU);g.fill();g.fillStyle='#2d5f86';g.fillRect(-r*.95,-r*.95,r*1.9,r*.42);poly(g,-r*.8,-r*.7,-r*1.7,-r*.1,-r*1.3,r*.25);g.fillStyle='#ffd34d';ell(g,r*.3,-r*.75,r*.17,r*.17)}
 else if(h==='cloud'){g.fillStyle='#e9eef5';ell(g,-r*.75,-r*1.9,r*.6,r*.5);ell(g,r*.7,-r*1.85,r*.65,r*.5);ell(g,0,-r*2.2,r*.8,r*.65);g.fillRect(-r*.9,-r*1.9,r*1.8,r*.48);g.strokeStyle='#6fb6e6';for(let i=-1;i<2;i++)line(g,r*.16,i*r*.6,-r*1.2,i*r*.6-r*.1,-r*.9)}
 else if(h==='laurel'){g.fillStyle='#5fae5a';for(const q of[-1,1])for(let i=0;i<4;i++){const a=-Math.PI/2+q*(.35+i*.42);ell(g,Math.cos(a)*r*1.1,Math.sin(a)*r*1.1-r*.1,r*.42,r*.2,a+q*1.1)}g.fillStyle='#ffd34d';ell(g,0,-r*1.2,r*.2,r*.2)}};
/* pose: walk, run, stand, sit, sad, wait. p: 0..1 through a double step */
const drawBird=(g,k,c,o)=>{const L=LOOK[k],{col,pose='walk',p=0,me,hat}=o,dk=tint(col,c.ink,.42),lt=tint(col,c.pa,.34),bill=me?'#f4742b':o.bill||tint(c.ac,c.pa,.25),run=pose==='run',sit=pose==='sit';
 const s1=Math.sin(p*TAU),bob=pose==='walk'?Math.abs(Math.sin(p*TAU))*1.6:run?Math.abs(s1)*2.6:pose==='wait'?Math.abs(Math.sin(p*TAU))*.9:0,leg=sit?0:L.leg*(pose==='sad'?.8:1),[bw,bh,up]=L.b;
 g.save();g.scale(o.f||1,1);g.lineCap='round';g.lineJoin='round';
 if(!sit){g.strokeStyle=me?'#d9571a':dk;const A=run?6.5:pose==='walk'?3.4:0;for(const q of[1,-1]){const sw=s1*q*A,lift=Math.max(0,Math.cos(p*TAU)*q)*(run?4:pose==='walk'?2.2:0);const hx=q*1.8,fx=hx+sw,fy=-lift;line(g,L.leg>12?1.5:1.9,hx,-leg-1,hx+sw*.4-(L.leg>10?1.4:0),-leg*.5-lift*.5,fx,fy,fx+3,fy)}}
 const by=-leg-bh*.78-bob;g.translate(0,by);const rot=-up*.55+(run?.28:0)+(pose==='sad'?.12:0)+(o.lean||0);g.save();g.rotate(rot);
 /* tail */
 g.fillStyle=dk;const T=L.tl,w2=bw;if(T==='short')poly(g,-w2*.7,-2,-w2*1.45,-3.5,-w2*1.3,1.5,-w2*.6,2.5);else if(T==='fan')poly(g,-w2*.6,-1,-w2*1.6,-4.4,-w2*1.75,0,-w2*1.45,3,-w2*.5,3);else if(T==='long')poly(g,-w2*.6,-2,-w2*2.1,1.5,-w2*2,4.6,-w2*.5,3);else if(T==='curl'){g.strokeStyle=dk;g.lineWidth=2.6;g.beginPath();g.arc(-w2*1.05,-4,2.6,.6,4.4);g.stroke()}
 else if(T==='up')poly(g,-w2*.5,1,-w2*1.35,-bh*1.35,-w2*.75,-bh*1.1,-w2*.3,-bh*.6);else if(T==='sickle'){g.lineWidth=2.4;g.strokeStyle=dk;for(let i=0;i<3;i++){g.beginPath();g.arc(-w2*1.1-i*1.2,-1-i*1.5,6+i*1.6,3.3,5.6);g.stroke()}}
 else if(T==='train'){const op=pose==='sit'||me&&o.lean?1:.35;for(let i=0;i<7;i++){const a=Math.PI+(-.35-op*1.5)*0+(.35-i*(.16+op*.16)),r=17;g.fillStyle=i&1?lt:dk;const x=Math.cos(a)*r-3,y=Math.sin(a)*r;poly(g,-3,-1.5,x-1,y-2.4,x-3,y,x-1,y+2.4,-3,1.5);g.fillStyle=c.ink;ell(g,x-.5,y,1.3,1.3)}}else if(T==='puff'){g.fillStyle=lt;ell(g,-w2*1.02,-3,4,4);ell(g,-w2*1.1,1,3.4,3.4)}
 g.fillStyle=col;ell(g,0,0,bw,bh);if(L.ex==='belly'){g.fillStyle=me?'#fff6de':tint(c.pa,col,.12);ell(g,bw*.3,bh*.18,bw*.62,bh*.72)}if(L.ex==='bib'){g.fillStyle=me?'#fff6de':c.pa;ell(g,bw*.5,-bh*.3,bw*.42,bh*.5)}
 /* wing */
 const fl=run?Math.sin(p*TAU*2)*.7-.7:L.ex==='hover'&&!sit?Math.sin(p*TAU*4)*.8-.6:sit?.05:pose==='stand'?-.5:0;g.save();g.translate(-bw*.05,-bh*.15);g.rotate(fl);g.fillStyle=L.ex==='belly'||!me?dk:tint(col,'#d9571a',.45);g.beginPath();g.moveTo(bw*.35,-bh*.35);g.quadraticCurveTo(bw*.2,bh*.75,-bw*.95,bh*.42);g.quadraticCurveTo(-bw*.5,-bh*.5,bw*.35,-bh*.35);g.fill();g.strokeStyle=lt;line(g,.7,-bw*.55,bh*.25,-bw*.1,bh*.12);g.restore();g.restore();
 /* neck and head */
 const jx=pose==='walk'?Math.cos(p*TAU*2)*1.3:run?2.5:0,nx=bw*.55*Math.cos(rot)+(run?2:0),ny=-bh*.35-up*bh*.3,hx=nx+(L.nk>9?1.5:.8)+jx+(run?L.nk*.35:0),hy=ny-L.nk-L.hd*.45+(run?L.nk*.22:0)+(pose==='sad'?L.nk*.35+2:0)+(o.look||0);
 if(L.nk>1){g.strokeStyle=col;g.lineWidth=L.nk>9?3.6:L.hd*1.25;g.beginPath();g.moveTo(nx-2,ny+3);if(L.ex==='s')g.bezierCurveTo(nx+7,ny-L.nk*.2,nx-7,ny-L.nk*.55,hx,hy);else g.quadraticCurveTo(nx+1.5,ny-L.nk*.4,hx,hy);g.stroke();if(L.ex==='ring'||L.ex==='collar'){g.strokeStyle=lt;line(g,2,nx-3.4,ny-L.nk*.22,nx+4.4,ny-L.nk*.3)}}
 g.translate(hx,hy);const h=L.hd,X=L.ex,rd=me?'#e8452c':c.ac;
 if(X==='comb'){g.fillStyle=rd;ell(g,-2,-h*.95,1.8,1.9);ell(g,.6,-h*1.1,1.9,2.2);ell(g,2.8,-h*.8,1.5,1.7);ell(g,h*.75,h*.85,1.3,2)}if(X==='crest'){g.strokeStyle=dk;for(let i=-1;i<2;i++){line(g,1,-1,-h*.7,-1+i*2.4,-h*1.9);g.fillStyle=lt;ell(g,-1+i*2.4,-h*1.95,1.1,1.1)}}if(X==='plume'){g.strokeStyle=dk;line(g,1.4,-h*.3,-h*.6,-h*2.2,-h*.5)}if(X==='tuft'){g.strokeStyle=dk;line(g,1.2,0,-h*.8,-1.6,-h*1.7);line(g,1.2,.4,-h*.8,1.4,-h*1.7)}
 /* beak */
 const[bk,bl]=L.bk,op=run||pose==='stand'||o.open?1:0;g.fillStyle=bill;const bx=h*.72;if(bk==='cone'){poly(g,bx-1,-h*.35-op*.6,bx+bl,-op*.5,bx-1,h*.1);if(op)poly(g,bx-1,h*.15,bx+bl*.75,h*.42,bx-1,h*.5)}else if(bk==='flat'){g.beginPath();g.moveTo(bx-1,-h*.28);g.lineTo(bx+bl,-h*.08);g.quadraticCurveTo(bx+bl+1.2,h*.2,bx+bl-1,h*.24);g.lineTo(bx-1,h*.22);g.fill();if(op)poly(g,bx-1,h*.35,bx+bl*.8,h*.62,bx-1,h*.66)}else if(bk==='hook'){g.beginPath();g.moveTo(bx-1,-h*.5);g.quadraticCurveTo(bx+bl*1.1,-h*.5,bx+bl*.7,h*.85);g.quadraticCurveTo(bx+bl*.3,h*.3,bx-1,h*.35);g.fill();if(k==='flamingo'){g.fillStyle=c.ink;poly(g,bx+bl*.4,h*.2,bx+bl*.9,h*.05,bx+bl*.7,h*.85)}}
 else if(bk==='big'){g.beginPath();g.moveTo(bx-1.5,-h*.7);g.quadraticCurveTo(bx+bl*.95,-h*1.1,bx+bl,h*.5);g.quadraticCurveTo(bx+bl*.5,h*.35,bx-1.5,h*.55);g.fill();g.fillStyle=c.ink;poly(g,bx+bl*.74,-h*.5,bx+bl,h*.5,bx+bl*.7,h*.38)}else if(bk==='needle'){g.strokeStyle=bill;line(g,1.5,bx-.5,0,bx+bl,run?1:h*.45)}
 g.fillStyle=col;ell(g,0,0,h,h);if(X==='cap'){g.fillStyle=dk;g.beginPath();g.arc(0,0,h,Math.PI*1.02,Math.PI*1.92);g.fill()}
 const wide=pose==='stand'||run||o.wide,er=(X==='owl'?h*.42:h*.32)*(wide?1.3:1)+(me?.25:0);const eye=(x,y)=>{g.fillStyle='#fff';ell(g,x,y,er,er);g.fillStyle=c.ink;if(sit&&!o.open||pose==='sad'||o.nap){g.strokeStyle=c.ink;g.fillStyle=col;ell(g,x,y,er+.2,er+.2);g.lineWidth=.9;g.beginPath();g.arc(x,y+(sit?.6:-.4),er*.7,sit?Math.PI*1.1:.1,sit?Math.PI*1.9:Math.PI-.1);g.stroke()}else{ell(g,x+er*.28,y+(o.look?-.5:0),er*.52,er*.52);if(!wide&&!me&&!(X==='owl')){g.fillStyle=dk;g.beginPath();g.arc(x,y,er+.15,Math.PI,TAU);g.fill()}}};
 if(X==='owl'){g.fillStyle=lt;ell(g,h*.05,.3,h*.86,h*.7);poly(g,-h*.8,-h*.5,-h*.75,-h*1.35,-h*.15,-h*.85);poly(g,h*.8,-h*.5,h*.75,-h*1.35,h*.15,-h*.85);eye(-h*.32,-.2);eye(h*.5,-.2);g.fillStyle=bill;poly(g,h*.02,h*.1,h*.3,h*.1,h*.16,h*.62)}else eye(h*.3,-h*.18);
 if(o.riv)rival(g,o.riv,h,c);if(hat&&hat!=='none')hatOn(g,hat,h,c);if(me){g.restore();g.save();g.scale(o.f||1,1)}g.restore()};
/* what tells the regulars apart */
const rival=(g,r,h,c)=>{const pa=c.pa;if(r==='brunhilda'){g.fillStyle=pa;poly(g,-h*1.1,-h*.4,-h*1.6,-h*2.1,-h*.5,-h*.9);poly(g,h*.3,-h*.9,h*1.1,-h*2.1,h*.95,-h*.35);g.fillStyle=c.ac;g.beginPath();g.arc(0,-h*.3,h*1.05,Math.PI,TAU);g.fill()}
 else if(r==='lou'){g.fillStyle=c.ink;g.fillRect(-h*.8,-h*2.1,h*1.6,h*1.3);g.fillRect(-h*1.25,-h*.95,h*2.5,h*.28);g.fillStyle=pa;g.fillRect(-h*.8,-h*1.25,h*1.6,h*.25)}else if(r==='lulu'){g.fillStyle=c.ac;poly(g,0,-h,-h*1.3,-h*1.8,-h*1.3,-h*.6);poly(g,0,-h,h*1.3,-h*1.8,h*1.3,-h*.6);g.fillStyle=pa;ell(g,0,-h*1.1,h*.3,h*.3)}
 else if(r==='red'){g.fillStyle=pa;poly(g,-h*.6,h*.9,-h*1.6,h*1.7,-h*1.5,h*.7);g.fillRect(-h,h*.7,h*1.8,h*.4)}else if(r==='nan'){g.strokeStyle=pa;g.lineWidth=1;g.beginPath();g.arc(h*.3,-h*.18,h*.55,0,TAU);g.stroke();line(g,1,-h*.2,-h*.2,-h,-h*.3);g.fillStyle=pa;ell(g,-h*.3,-h*1.15,h*.6,h*.5)}
 else if(r==='count'){g.strokeStyle=pa;g.lineWidth=.9;g.beginPath();g.arc(h*.35,-h*.18,h*.5,0,TAU);g.stroke();line(g,.7,h*.35,h*.3,h*.1,h*1.6)}else if(r==='doze'){g.fillStyle=c.ac;poly(g,-h*.95,-h*.45,h*.95,-h*.45,-h*1.5,-h*1.9);g.fillStyle=pa;ell(g,-h*1.5,-h*1.9,h*.28,h*.28)}else if(r==='slick'){g.fillStyle=c.ink;g.fillRect(-h*.1,-h*.5,h*1.05,h*.5);g.fillStyle=pa;g.fillRect(h*.1,-h*.42,h*.3,h*.12)}
 else if(r==='baroness'){g.fillStyle=c.ac;poly(g,-h*.9,-h*.6,-h*.8,-h*1.9,-h*.3,-h*1.2,0,-h*2.2,h*.3,-h*1.2,h*.8,-h*1.9,h*.9,-h*.6)}};

/* a chair, seen from the front. c the chair of the rules, o how it stands */
const drawChair=(g,c,P,o={})=>{const full=o.full,k=c.k,sofa=c.cap>1,w=sofa?17:7.6,col=k==='gold'?'#ffd34d':c.red?'#e3203a':P.ch,ink=P.ink,cc=full?tint(col[0]==='#'?col:'#ffffff',P.fl,.38):col;g.save();g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=k==='hop'?P.pop===P.ch?ink:ink:ink;const st=k==='hop'?Math.sin((o.t||0)*7+c.i)*1.4:0;for(const s of[-1,1]){if(k==='hop'){line(g,1.7,s*(w-2),-8,s*(w-.5)+st*s,-4,s*(w-1.5),0,s*(w+1.2),0)}else line(g,1.7,s*(w-2),-8,s*(w+.4),0)}
 const hu=c.huff>0||k==='sulk'&&!c.went;g.fillStyle=ink;const bk=(d,f)=>{g.fillStyle=f;g.beginPath();if(sofa){g.roundRect(-w-d,-22-d,w*2+d*2,14+d*2,6)}else if(P.i===1)g.ellipse(0,-17,w-1+d,7.6+d,0,0,TAU);else if(P.i===2){g.roundRect(-w+1-d,-26-d,w*2-2+d*2,17+d*2,[7,7,2,2])}else if(P.i===4){g.moveTo(0,-7+d);g.bezierCurveTo(-w*1.7-d,-17,-w*.9,-28-d,0,-21-d);g.bezierCurveTo(w*.9,-28-d,w*1.7+d,-17,0,-7+d)}else if(P.i===6){g.moveTo(-w+1-d,-8+d);g.lineTo(-w-d,-25-d);g.lineTo(0,-22-d);g.lineTo(w+d,-25-d);g.lineTo(w-1+d,-8+d);g.closePath()}else g.roundRect(-w+1-d,-24-d,w*2-2+d*2,15+d*2,P.i===5?1.5:4);g.fill()};
 bk(1.1,ink);bk(0,cc);if(!sofa&&P.i===0){g.fillStyle=tint(P.fl,P.ink,.12);g.fillRect(-w+3.4,-21,1.8,9);g.fillRect(-.9,-21,1.8,9);g.fillRect(w-5.2,-21,1.8,9)}if(sofa){g.strokeStyle=ink;line(g,2,0,-22,0,-9);line(g,1.4,0,-9,0,-6)}
 if(k==='gold'&&!full){g.fillStyle=ink;g.beginPath();for(let i=0;i<10;i++){const r=i&1?1.9:4.4,a=-Math.PI/2+i*Math.PI/5;g.lineTo(Math.cos(a)*r,-17+Math.sin(a)*r)}g.fill()}
 g.fillStyle=ink;ell(g,0,-8,w+1.2,3.5);g.fillStyle=full?cc:tint(cc[0]==='#'?cc:'#ffffff','#ffffff',.35);ell(g,0,-8.7,w+.2,2.6);
 if(hu&&!full){g.fillStyle=ink;const m=c.huff>0?1:0;g.strokeStyle=ink;line(g,1.3,-4.4,-19.5-m,-1.4,-18);line(g,1.3,4.4,-19.5-m,1.4,-18);ell(g,-2.8,-16.8,.9,.9);ell(g,2.8,-16.8,.9,.9);g.lineWidth=1.2;g.beginPath();g.arc(0,-11.2,2.2,Math.PI*1.15,Math.PI*1.85);g.stroke()}else if(k==='hop'&&!full){g.fillStyle=ink;ell(g,-2.4,-18,1,1.3);ell(g,2.4,-18,1,1.3);g.strokeStyle=ink;g.lineWidth=1;g.beginPath();g.arc(0,-15.6,1.8,.2,Math.PI-.2);g.stroke()}
 g.restore()};
/* the club cat: k sit, leap or lap */
const drawCat=(g,k,t,c)=>{const b='#8d93ad',d='#666c88';g.save();g.lineCap='round';const tw=Math.sin(t*2.2);g.strokeStyle=c.ink;g.lineWidth=4.4;const tail=()=>{g.beginPath();if(k==='lap'){g.moveTo(7,-1);g.quadraticCurveTo(13,1,12,-5)}else{g.moveTo(6,-2);g.quadraticCurveTo(14,-3,12+tw*2,-12+tw)}g.stroke()};tail();g.strokeStyle=d;g.lineWidth=2.6;tail();
 const body=e=>{if(k==='lap'){ell(g,0,-3.4,9+e,5+e);ell(g,-6,-6.4,4.6+e,4.2+e)}else if(k==='leap'){g.save();g.rotate(-.35);ell(g,0,-8,10+e,5+e);g.restore();ell(g,8,-13,5+e,4.7+e)}else{ell(g,0,-6.5,6.4+e,7.5+e);ell(g,0,-15.5,6+e,5.4+e)}};const hx=k==='lap'?-6:k==='leap'?8:0,hy=k==='lap'?-6.4:k==='leap'?-13:-15.5,z=k==='sit'?1:.8;g.fillStyle=c.ink;body(1.2);const ears=e=>{for(const q of[-1,1])poly(g,hx+q*(5.6+e)*z,hy-1,hx+q*(5.2+e)*z,hy-(9.5+e)*z,hx+q*1*z,hy-4.6*z)};ears(1);g.fillStyle=b;body(0);ears(0);g.fillStyle='#d9dcea';if(k==='sit')ell(g,0,-5,3.4,5);
 g.save();g.translate(hx,hy);g.scale(z,z);if(k==='lap'||Math.sin(t*.9)>.96){g.strokeStyle=c.ink;g.lineWidth=.9;for(const q of[-1,1]){g.beginPath();g.arc(q*2.5,-.6,1.5,.2,Math.PI-.2);g.stroke()}}else{g.fillStyle='#ffe98a';ell(g,-2.5,-.6,1.9,1.9);ell(g,2.5,-.6,1.9,1.9);g.fillStyle=c.ink;ell(g,-2.5,-.6,.7,1.7);ell(g,2.5,-.6,.7,1.7)}g.fillStyle='#f29aa8';poly(g,-1,1.5,1,1.5,0,2.6);g.restore();g.restore()};
/* a present, standing on its chair */
const gift=(g,t,c)=>{g.fillStyle=c.ink;g.fillRect(-7,-19,14,11.5);g.fillStyle='#e8304a';g.fillRect(-6,-18,12,9.8);g.fillStyle='#fff0c0';g.fillRect(-1.4,-18,2.8,9.8);g.fillRect(-6,-14.4,12,2.2);g.fillStyle=c.ink;ell(g,-3.2,-21,4,2.9,.4);ell(g,3.2,-21,4,2.9,-.4);g.fillStyle='#fff0c0';ell(g,-3.2,-21,3,1.9,.4);ell(g,3.2,-21,3,1.9,-.4)};
/* the drawn hand that shows a move, without words */
const drawHand=(g,x,y,s,press,c)=>{g.save();g.translate(x,y+(1-press)*12*s);g.rotate(-.28);g.scale(s,s);g.lineJoin='round';g.lineWidth=5;g.strokeStyle=c.ink;g.fillStyle='#fff';g.beginPath();g.moveTo(-5,2);g.quadraticCurveTo(0,-5,5,2);g.lineTo(6,20);g.quadraticCurveTo(22,20,25,27);g.quadraticCurveTo(28,46,18,58);g.lineTo(-7,58);g.quadraticCurveTo(-13,48,-20,36);g.quadraticCurveTo(-20,28,-13,30);g.lineTo(-5,37);g.closePath();g.stroke();g.fill();g.lineWidth=2;g.beginPath();g.moveTo(7,21);g.lineTo(7,34);g.moveTo(14,22);g.lineTo(14,35);g.moveTo(20,24);g.lineTo(20,36);g.stroke();g.restore()};
/* the four who play. y is the boards they stand on. q what the tune is doing */
const drawBand=(g,x,y,s,P,B,q)=>{const beat=q.beat,on=q.on,hit=on?Math.pow(1-(beat%1),2):0,sw=on?Math.sin(beat*Math.PI)*.06:0,cr=P.bg===P.cr[0]?P.bg2:P.cr[0],one=P.hi?P.fl:tint(P.bg,P.pa,.3),two=P.ac===P.fl?P.ac:P.ac;g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';
 /* piano */
 g.save();g.translate(-74,0);g.fillStyle=tint(P.ink,P.pa,.14);g.fillRect(-24,-30,34,30);g.fillStyle=two;g.fillRect(-24,-34,34,6);g.fillStyle=P.pa;g.fillRect(8,-19,13,4);g.fillStyle=P.ink;for(let i=0;i<4;i++)g.fillRect(9.5+i*3,-19,1.3,2.4);g.fillStyle=one;g.fillRect(-19,-24,24,2);g.translate(27,0);drawBird(g,'crow',P,{col:one,pose:on?'wait':'stand',p:beat/4,f:-1,bill:P.pa,open:q.shock});g.restore();
 /* drums */
 g.save();g.translate(-14,0);g.strokeStyle=P.hi||P.pa;line(g,1.6,-19,0,-19,-29);line(g,1.6,20,0,20,-24);const br=q.breath,dk=B.drums==='moss'?'owl':B.drums==='zip'?'hummingbird':'penguin';g.save();g.translate(0,-9);drawBird(g,dk,P,{col:one,pose:'sit',f:1,bill:P.pa,open:1,look:-br*3});g.restore();g.strokeStyle=P.hi||P.pa;const a1=br?-1.9:-.35-(Math.floor(beat*2)%2?hit*.5:0),a2=br?-1.25:-.2-hit*.6;for(const[sx,a]of[[-6,-Math.PI-a1],[7,a2]]){line(g,1.8,sx,-18,sx+Math.cos(a)*14,-18+Math.sin(a)*14)}
 g.fillStyle='#ffd34d';ell(g,-19,-29,9,1.8,sw+hit*.12);ell(g,20,-24,8,1.6,-hit*.2);g.fillStyle=P.ink;ell(g,0,-9,11.4,11.4);g.fillStyle=two;ell(g,0,-9,9.6+hit*.7,9.6+hit*.7);g.fillStyle=P.pa;ell(g,0,-9,4,4);g.fillStyle=P.ink;g.fillRect(9,-15,12,9);g.fillStyle=P.pa;g.fillRect(9,-15,12,2);g.restore();
 /* bass: the head goes up when the end is near */
 g.save();g.translate(42,0);const lk=q.look;if(!q.gone||q.sub){g.save();g.translate(-3,0);g.rotate(sw*.6);if(q.sub){g.translate(-6,0);drawBird(g,q.sub.k,P,{col:P.pop,me:1,pose:'wait',p:beat/4,hat:q.sub.hat,open:1})}else{const big=B.bass==='bruno'?'goose':B.bass==='vera'?'flamingo':'heron';g.scale(1.12,1.12);drawBird(g,big,P,{col:lk>.5?P.pop:one,pose:'wait',p:on?beat/4:0,f:1,bill:P.pa,look:lk?-7*lk:on?7+Math.sin(beat*Math.PI)*1.5:3,wide:lk>.3||q.shock,nap:!lk&&!q.shock})}g.restore()}g.save();g.translate(12,-2);g.rotate(.2+sw);g.strokeStyle=P.ink;line(g,3,0,-30,0,-56);g.fillStyle=P.ink;ell(g,0,-10,10.5,11);ell(g,0,-24,7.6,8.5);g.fillStyle=two;ell(g,0,-10,8.8,9.3);ell(g,0,-24,6,7);g.strokeStyle=P.pa;line(g,.8,-1,-52,-1+hit*.8,-6);line(g,.8,1,-52,1-hit*.8,-6);g.restore();g.restore();
 /* horn */
 g.save();g.translate(88,0);const hb=B.horn==='lola'?'parrot':B.horn==='gus'?'pigeon':'toucan';drawBird(g,hb,P,{col:one,pose:'wait',p:on?beat/4:0,f:-1,bill:P.pa,nap:on&&!q.shock,look:q.blow?-3:0});g.save();g.translate(-14,-22);g.rotate(q.blow?.25:-.1);g.strokeStyle='#ffd34d';g.lineWidth=3;g.beginPath();g.moveTo(6,0);g.lineTo(-3,1);g.quadraticCurveTo(-8,14,-12,8);g.stroke();g.fillStyle='#ffd34d';poly(g,-10,9,-14,9,-19,-1,-8,-1);g.restore();g.restore();g.restore()};

/* ---------- sound: every note made here. The tune is honest: it only ends where its phrase ends, and the last phrase walks down home */
let AC=null,OUT,MUS,NOISE,nextNote=0,noteRound='';
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-15;OUT=AC.createGain();OUT.gain.value=1.05;OUT.connect(c);c.connect(AC.destination);MUS=AC.createGain();MUS.connect(OUT);NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state!=='running'&&awake)AC.resume()}catch(e){AC=null}};
const ok=()=>AC&&!B.mute;
const tone=(f,d,v,type='sine',at=0,to=0,o={})=>{if(!ok())return;const t=AC.currentTime+Math.max(0,at),s=AC.createOscillator(),g=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.006));if(o.hold)g.gain.setValueAtTime(v*.85,t+d*.7);g.gain.exponentialRampToValueAtTime(.0006,t+d);let n=s;if(o.lp){const w=AC.createBiquadFilter();w.type=o.bp?'bandpass':'lowpass';w.frequency.setValueAtTime(o.lp,t);w.Q.value=o.q||1;s.connect(w);n=w}n.connect(g);g.connect(o.m?MUS:OUT);s.start(t);s.stop(t+d+.03)};
const puff=(d,v,f,q=.8,at=0,to=0,type='bandpass',m)=>{if(!ok())return;const t=AC.currentTime+Math.max(0,at),n=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;n.loop=true;w.type=type;w.frequency.setValueAtTime(f,t);if(to)w.frequency.exponentialRampToValueAtTime(to,t+d);w.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(w);w.connect(g);g.connect(m?MUS:OUT);n.start(t,Math.random()*.7);n.stop(t+d+.03)};
const nz=n=>440*Math.pow(2,(n-69)/12);
/* chords of a phrase, two beats each: home, away, further, nearly back */
const CH=[[0,4,7,9],[9,13,16,19],[2,5,9,12],[7,11,14,17]],CH2=[[0,4,7,11],[4,8,11,14],[5,9,12,16],[7,11,14,17]],CH3=[[0,3,7,10],[8,12,15,18],[5,8,12,15],[7,11,14,17]];
const SCALE=[0,2,4,5,7,9,11,12,14,16,17,19],DOWN=[[0,9],[1,7],[2,5],[3,4],[3.67,2]];
const hash=(a,b)=>{let t=(a*374761393+b*668265263)|0;t=Math.imul(t^t>>>13,1274126177);return((t^t>>>16)>>>0)/4294967296};
/* everything that sounds in half a beat h of phrase i, at seconds from now */
const playBeat=(S,i,b,at,horn,drums)=>{const s=S.sng,last=i===S.phr-1,cs=S.c===3||S.c===6?CH3:s%2?CH2:CH,c=cs[Math.floor(b/2)],k=48+[0,5,3,-2][S.key]+(S.c%3),be=S.beat,m={m:1},tease=S.teases[i],hush=(last||tease)&&b>=6;
 /* walking bass */
 const wn=b%2===0?c[0]:b===7?(last?-1:cs[0][0]+1):c[1+Math.floor(hash(s,i*8+b)*2)],bn=k-12+(wn>9?wn-12:wn);tone(nz(bn),be*.95,.34,'triangle',at,0,{m:1,lp:620});tone(nz(bn)*2,be*.5,.07,'sawtooth',at,0,{m:1,lp:900});puff(.03,.1,900,1,at,0,'bandpass',1);
 /* drums: they stop to breathe on the last two beats when an end is near */
 if(!hush){puff(.09,.1,8200,1,at,0,'highpass',1);if(b%2){puff(.05,.12,6200,2,at,0,'bandpass',1);puff(.07,.07,8200,1,at+be*.66,0,'highpass',1)}if(b%4===0)tone(92,.14,.3,'sine',at,50,m);if(b%4===2&&hash(s,b+i*3)>.4)puff(.09,.16,1900,.7,at+be*.66,0,'bandpass',1)}else if(b===6){puff(.5,.12,3000,.6,at,9000,'bandpass',1)}else for(let j=0;j<3;j++)puff(.06,.16+j*.05,1700+j*200,.8,at+be*j/3,0,'bandpass',1);
 /* piano */
 const st=hash(s,b*5+i*31+2);if(st>.45||b===0){const q=st>.7?at+be*.66:at;for(let j=0;j<3;j++){tone(nz(k+12+c[j+1]),be*.5,.055,'triangle',q,0,m);tone(nz(k+24+c[j+1]),.12,.02,'sine',q,0,m)}}
 /* horn: asks on the way, answers at the end */
 const H=horn==='lola'?{type:'sawtooth',v:.075,lp:1500,o:12,q:1.5}:horn==='gus'?{type:'sawtooth',v:.1,lp:1100,o:0,q:1}:{type:'square',v:.06,lp:1900,o:12,q:3,bp:1};
 const note=(n,t,d,v=1)=>tone(nz(k+H.o+n),d,H.v*v,H.type,t,0,{m:1,lp:H.lp,q:H.q,bp:H.bp,at:.02,hold:1});
 if(last&&b>=4){for(const[t,n]of DOWN){const j=t-(b-4);if(j>=0&&j<1)note(n+(t<3?3:0)*0,at+j*be,be*.8,1.35)}}
 else{const m0=i%2,n=q=>SCALE[clamp(Math.floor(hash(s,(m0?q:q))*7)+2+(last?0:Math.floor(q/3)),0,11)];if(hash(s,b*3+1)>.3)note(n(b),at,be*.6);if(hash(s,b*3+2)>.55)note(n(b+20),at+be*.66,be*.34,.8)}};
/* called every frame: writes the next notes a little ahead */
const band=S=>{if(!ok()||S.ph!=='walk')return;const id=S.r+':'+S.seed0+':'+runN;if(noteRound!==id){noteRound=id;nextNote=Math.max(0,Math.ceil(S.pt/S.beat-.2));MUS.gain.cancelScheduledValues(AC.currentTime);MUS.gain.setValueAtTime(1,AC.currentTime)}const all=S.phr*8;while(nextNote<all&&nextNote*S.beat<S.pt+.16){const at=nextNote*S.beat-S.pt;if(at>-.08)playBeat(S,Math.floor(nextNote/8),nextNote%8,at,S.band.horn,S.band.drums);nextNote++}};
const cutBand=()=>{if(!AC)return;const t=AC.currentTime;MUS.gain.cancelScheduledValues(t);MUS.gain.setValueAtTime(MUS.gain.value,t);MUS.gain.linearRampToValueAtTime(0,t+.025);noteRound=''};
const bell=(n,v=.12,at=0,d=.8)=>{tone(nz(n),d,v,'sine',at);tone(nz(n)*3.01,d*.3,v*.22,'sine',at)};
const SND={click:()=>{puff(.03,.3,5200,1.5);puff(.05,.3,3000,1.5,.09);tone(1900,.3,.05,'sine',.12,2600)},swing:()=>{[67,71,74,78,81,86].forEach((n,i)=>bell(n,.1,i*.05,.9));puff(.5,.12,3000,.7,0,9000)},whoosh:()=>puff(.28,.4,700,.8,0,2600),meow:()=>{tone(620,.16,.13,'sawtooth',0,920,{lp:1700,bp:1,q:2});tone(920,.26,.13,'sawtooth',.15,560,{lp:1600,bp:1,q:2})},purr:()=>{for(let i=0;i<14;i++)puff(.045,.2,210,1.4,i*.06,0,'bandpass')},turn:()=>{for(let i=0;i<5;i++)puff(.07,.16+i*.03,1500+i*260,.9,i*.06);bell(76,.1,.3)},rip:()=>{puff(.22,.35,3600,.8,0,1400);[72,76,79,84].forEach((n,i)=>bell(n,.11,.18+i*.06,.9))},bonk:()=>{tone(150,.16,.4,'sine',0,70);tone(900,.06,.12,'square',0,500,{lp:1800});puff(.1,.3,400,.8)},door:()=>{puff(.5,.35,500,.7,0,2400);[60,67,72,79].forEach((n,i)=>bell(n,.12,.25+i*.07,1))},
 start:()=>{puff(.5,.2,6000,.5,0,0,'highpass');[60,64,67,72].forEach((n,i)=>bell(n,.1,i*.05))},stop:()=>{for(const n of[48,55,64,69])tone(nz(n),.11,.13,'sawtooth',0,0,{lp:1800});puff(.08,.3,2500,.6)},
 go:()=>{tone(420,.09,.16,'triangle',0,760);puff(.08,.2,1500,.8)},sit:(j)=>{puff(.05,.11,420+j*14,1.1);tone(170+j*5,.05,.06,'triangle',0,110)},mine:()=>{puff(.14,.6,320,.7,0,140);tone(130,.16,.4,'sine',0,62);[67,71,74,79].forEach((n,i)=>bell(n,.13,.05+i*.055,.9))},
 beaten:()=>{tone(300,.13,.22,'square',0,190,{lp:1200});tone(220,.16,.18,'square',.11,120,{lp:1000})},full:()=>tone(190,.08,.16,'triangle',0,150),lean:n=>{tone(520,.07,.1,'triangle',0,620);for(let i=0;i<n;i++)tone(700+i*120,.06,.09,'square',.08+i*.07,900+i*120,{lp:2200})},hold:()=>tone(330,.1,.07,'triangle',0,250),
 pay:n=>{for(let i=0;i<Math.min(6,1+n/3);i++)bell(84+[0,4,7,12,16,19][i],.06,.12+i*.06,.4)},gold:()=>[76,80,83,88,92].forEach((n,i)=>bell(n,.12,.1+i*.05,1)),feather:()=>{tone(1200,.35,.08,'sine',0,2400);bell(88,.1,.2);bell(95,.1,.28)},
 honk:()=>{tone(300,.14,.16,'sawtooth',0,250,{lp:1300});tone(290,.18,.16,'sawtooth',.17,230,{lp:1300})},hop:()=>tone(220,.2,.13,'sine',0,560),sulk:()=>{tone(200,.12,.14,'sawtooth',0,170,{lp:900});tone(160,.2,.14,'sawtooth',.13,120,{lp:800})},bump:()=>{puff(.07,.3,500,.9);tone(180,.07,.16,'triangle',0,120)},
 lost:()=>[67,66,65,64].forEach((n,i)=>tone(nz(n-5),i===3?.7:.2,.13,'sawtooth',.1+i*.21,i===3?nz(n-7):0,{lp:900})),made:()=>[60,64,67,72,76,79].forEach((n,i)=>{bell(n,.15,i*.07,1.1);tone(nz(n),.3,.05,'sawtooth',i*.07,0,{lp:2000})}),win:()=>{[[60,64,67],[65,69,72],[67,71,74],[72,76,79,84]].forEach((c,i)=>c.forEach(n=>{tone(nz(n),i===3?1.6:.24,.08,'sawtooth',i*.2,0,{lp:2300});bell(n+12,.06,i*.2,1)}));puff(1.4,.25,7000,.4,.6,0,'highpass')},
 clap:()=>{for(let i=0;i<26;i++)puff(.03,.05+Math.random()*.06,1400+Math.random()*1200,.9,i*.05+Math.random()*.05)},out:()=>tone(500,.1,.05,'triangle',0,330),tap:()=>tone(600,.05,.1,'triangle',0,760),buy:()=>{bell(79,.12);bell(84,.12,.09);bell(91,.12,.18)},no:()=>{tone(200,.09,.14,'triangle');tone(170,.12,.14,'triangle',.09)},pop:()=>{tone(400,.07,.16,'sine',0,900)}};

/* ---------- the wall of photographs. Each is taken once, by itself, the first time it happens: who you were and which club it was are kept with it */
const PHOTOS={first:{n:'My first chair'},ahead:{n:'First to sit'},gold:{n:'Solid gold'},feather:{n:'By a feather'},fool:{n:'Made them run'},swing:{n:'In full swing'},
 gift:{n:'For me?'},cat:{n:'With the cat'},glass:{n:'Cheers'},cake:{n:'Found the cake'},snacks:{n:'Every last crumb'},door:{n:'Back again'},
 dark:{n:'In the dark'},sulk:{n:'We made up'},share:{n:'Room for two'},pair:{n:'Lou, Lulu and me'},tag:{n:'Just before Tag'},red:{n:'The red one'},
 brunhilda:{n:'Brunhilda waits'},nan:{n:'Sorry, Nan'},count:{n:'The Count, fooled'},slick:{n:'Slick, outslicked'},baroness:{n:'The Baroness stands'},win:{n:'The last chair'}};
const PK=Object.keys(PHOTOS);
/* draws one: k which, q [club, bird, hat] or nothing yet */
const photo=(g,w,h,k,q)=>{const p=PAL[q?q[0]:0],me={col:p.pop,me:1,pose:'sit',f:1,hat:q?q[2]:'none',open:k!=='cat'&&k!=='dark'},bird=q?q[1]:'sparrow',hi=(l,sit)=>(sit?0:l.leg)+l.b[1]*1.5+l.nk+l.hd*2,fitS=(s,l,sit,m=47)=>Math.min(s,m/(hi(l,sit)+(q&&q[2]!=='none'?5:0)));g.save();g.beginPath();g.rect(0,0,w,h);g.clip();const z=w/84;g.scale(z,z);const H=h/z;
 if(!q){g.fillStyle='#00000018';g.fillRect(0,0,84,H);g.restore();return}
 const dk=k==='dark';g.fillStyle=dk?'#070a1e':p.bg;g.fillRect(0,0,84,H);g.fillStyle=dk?'#0d1230':p.bg2;ell(g,50,H*.55,38,38);g.fillStyle=dk?'#151b40':p.fl;ell(g,42,H+6,60,22);
 const at=(x,y,s,f)=>{g.save();g.translate(x,H-9+y);g.scale(s,s);f();g.restore()},chair=(x,o={},s=1.35,y=0)=>at(x,y,s,()=>drawChair(g,{i:0,k:'n',cap:1,sat:[],huff:0,went:0,...o},p,{})),sit=(x=46,o={},s=1.35,y=0)=>at(x,y-7.5*s,fitS(s,LOOK[bird],1,38),()=>drawBird(g,bird,p,{...me,...o})),other=(x,b,riv,pose='stand',f=1,o={})=>at(x,0,fitS(1.25,LOOK[b],0),()=>drawBird(g,b,p,{col:p.hi?p.cr[1]:tint(p.cr[1],p.pa,.12),pose,f,riv,wide:1,p:.1,...o}));
 if(k==='first'||k==='ahead'){if(k==='ahead')for(const x of[10,70])chair(x,{},1.1,-9);chair(44);sit(44);for(let i=0;i<6;i++){g.fillStyle=[p.pa,p.ac,p.pop][i%3];g.fillRect(8+i*13,6+(i*17)%19,4,3)}}
 else if(k==='gold'){g.strokeStyle='#ffd34d';for(let i=0;i<12;i++){const a=i*TAU/12;line(g,1.4,44+Math.cos(a)*25,34+Math.sin(a)*25,44+Math.cos(a)*36,34+Math.sin(a)*36)}chair(44,{k:'gold'});sit(44)}
 else if(k==='feather'){other(16,'pigeon',null,'run');chair(50);sit(50);g.save();g.translate(34,16);g.rotate(.5);g.fillStyle=p.pa;ell(g,0,0,9,3.4);g.strokeStyle=p.ink;line(g,.9,-9,0,11,0);g.restore()}
 else if(k==='fool'){chair(12,{},1,-8);other(21,'duck',null,'run',-1);other(38,'hen',null,'run',-1);chair(64);sit(64,{f:-1})}
 else if(k==='swing'){at(44,0,fitS(1.5,LOOK[bird]),()=>{shine(g,1.3,LOOK[bird]);drawBird(g,bird,p,{...me,pose:'run',p:.15})})}
 else if(k==='gift'){chair(26,{k:'gift'},1.3);at(26,0,1.3,()=>gift(g,0,p));at(58,0,fitS(1.4,LOOK[bird]),()=>drawBird(g,bird,p,{...me,pose:'wait',f:-1,p:0}))}
 else if(k==='cat'){chair(44);sit(44);at(45,-7,1.35,()=>drawCat(g,'lap',0,p))}
 else if(k==='glass'){at(34,0,fitS(1.5,LOOK[bird]),()=>drawBird(g,bird,p,{...me,pose:'wait',p:0}));g.save();g.translate(62,H-14);g.fillStyle=p.ink;poly(g,-9.5,-30,9.5,-30,7,1,-7,1);g.fillStyle='#e9f6fa';poly(g,-8,-29,8,-29,5.800,-.5,-5.800,-.5);g.fillStyle='#ff8b3d';poly(g,-7.2,-21,7.2,-21,5.6,-1.5,-5.6,-1.5);g.restore()}
 else if(k==='cake'){at(28,0,fitS(1.4,LOOK[bird]),()=>drawBird(g,bird,p,{...me,pose:'wait',p:0}));cover(g,62,H-12,.55,1.1,p);cake(g,62,H-13,1,1)}
 else if(k==='snacks'){at(42,0,fitS(1.4,LOOK[bird]),()=>drawBird(g,bird,p,{...me,pose:'wait',p:0}));for(let i=0;i<7;i++)cake(g,10+i*11,H-3-(i%2)*4,.62,i===3)}
 else if(k==='door'){g.fillStyle='#fff3b0';g.fillRect(26,6,36,H-15);g.strokeStyle=p.ink;line(g,3,26,6,26,H-9);line(g,3,62,6,62,H-9);line(g,3,26,6,62,6);line(g,2.500,44,6,44,H-9);at(44,2,fitS(1.4,LOOK[bird]),()=>drawBird(g,bird,p,{...me,pose:'run',p:.1}))}
 else if(k==='dark'){g.fillStyle='#fff';for(const[x,y]of[[10,20],[28,12],[66,16],[74,34],[14,42]]){ell(g,x,y,2,2);ell(g,x+6,y,2,2)}chair(44);sit(44)}
 else if(k==='sulk'){chair(44,{k:'sulk'});sit(44);g.fillStyle='#e8304a';for(const[x,y,r]of[[18,16,4],[70,22,3]]){ell(g,x-r*.5,y,r*.6,r*.6);ell(g,x+r*.5,y,r*.6,r*.6);poly(g,x-r,y+r*.2,x+r,y+r*.2,x,y+r*1.3)}}
 else if(k==='share'||k==='pair'){chair(44,{cap:2},1.3);at(33,-9.5,fitS(1.25,LOOK[bird],1,36),()=>drawBird(g,bird,p,me));at(56,-9.5,1.25,()=>drawBird(g,k==='pair'?'dove':'sparrow',p,{col:p.hi?p.cr[1]:tint(p.cr[1],p.pa,.3),pose:'sit',f:-1,riv:k==='pair'?'lulu':null}));if(k==='pair')other(10,'dove','lou','wait')}
 else if(k==='red'){other(18,'rooster','red','sad');chair(52,{red:1});sit(52)}
 else if(k==='win'){for(let i=0;i<14;i++){g.fillStyle=[p.pa,p.ac,p.pop,'#ffd34d'][i%4];g.save();g.translate((i*29)%84,(i*17)%40+2);g.rotate(i);g.fillRect(-2.500,-1.5,5,3);g.restore()}chair(42,{},1.5);sit(42,{},1.5)}
 else{const R=RIVALS[k];other(18,R.b,k,'stand');chair(56);sit(56)}
 g.restore()};
/* for a photograph or a dare: paid at once, so that leaving in the middle of an evening loses nothing */
const bonus=n=>{B.crumbs+=n;S.bonus=(S.bonus||0)+n},total=()=>S.crumbs+(S.bonus||0);
const snap=k=>{if(!PHOTOS[k]||B.ph[k])return;B.ph[k]=[S.c,S.me,S.hat];B.np=1;bonus(10);save();const q=B.ph[k],c=pic(84,62,(g,w,h)=>photo(g,w,h,k,q));setTimeout(()=>{if(awake){SND.click();const w=fx.filter(f=>f.k==='photo');addFx({k:'photo',s:k,c,d:2.2,x:0,y:0});if(w.length)fx[fx.length-1].t=Math.min(0,w[w.length-1].t-1.5)}},450)};

/* ---------- what they say. [who, words], after each evening that opened the next one */
const LINES=[['brunhilda','That was my chair. They are all my chairs.'],['red','I only sit on red ones. It is a medical thing.'],['lou','My wife and I take two. Together. Or we take none.'],['tag','I go where you go. Is that all right?'],
 ['red','A floor that turns, and red never comes to me. Typical.'],['lulu','Lou gets dizzy. I get us chairs.'],['nan','I have been coming here since there were only nine birds and four chairs.'],['red','Someone put a blue one in my way. I said nothing. I sat on it. I cried.'],
 ['tag','A chair ran away from me. Do they do that to you?'],['nan','Listen to the tune, love. It walks downstairs when it is going home.'],['brunhilda','I sat on it so hard it stayed.'],['nan','I hear it a little sooner every year. Everything else, later.'],
 ['doze','Mm? Did it stop?'],['slick','In the dark they are all my chair.'],['lou','I held a wing the whole time. It was not hers.'],['doze','I have never seen a whole evening. Are they good?'],
 ['lulu','We shared a sofa with you. You are warmer than Lou.'],['count','I lean left. They run left. I sit right. Every night.'],['tag','I sat next to you! Did you see? I sat NEXT to you!'],['lou','She got the last one. I stood by it all evening. It was lovely.'],
 ['count','A boat is a room that feints.'],['slick','You looked at that chair too long. So I took it.'],['doze','Somebody was playing the bass. All night. Standing up.'],['count','You did not fall for it. How rude. How good.'],
 ['nan','That little chair by the band? Reserved, since the first evening. Nobody ever says who for.'],['slick','I tried the reserved one, once. Oona looked at me. Only looked.'],['brunhilda','I asked the chair nicely. NICELY. Never again.'],['slick','Fine. That one was yours.'],
 ['baroness','Forty years I have won this. Tomorrow, everybody comes.'],['oona','']];
const SORRY=[['brunhilda','Better luck tomorrow. Not much better.'],['tag','I would have given you mine. I did not have one either.'],['nan','Watch Oona, love. When she looks up, it is over.'],['lulu','Lou saved you a biscuit. Then he ate it.'],['count','You ran where I looked. Everybody does.'],['slick','Eyes on the chair. Not on me.'],['red','Was it red, at least?'],['doze','You were out? I was asleep.'],['nan','Stand where the chairs are, not where the birds are.'],['lou','At the bar we also stand. But with nuts.']];

/* ---------- the picture */
const cv=document.getElementById('floor'),g=cv.getContext('2d'),probe=document.getElementById('probe');
let W=390,H=844,D=2,IT=0,IB=0,V={z:1.5,cx:195,cy:480,ky:1},now=0,fx=[],shake=0,seen={},from={},bgc=null,bgk='',zt=1.5,quality=1,K=1,desk=false,lampA=0,reduce=false;
try{reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
const P=()=>PAL[S.c],ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3),back=t=>{t=clamp(t,0,1)-1;return 1+2.7*t*t*t+1.7*t*t};
const fit=()=>{W=Page.innerWidth;H=Page.innerHeight;const q=getComputedStyle(probe);IT=parseFloat(q.paddingTop)||0;IB=parseFloat(q.paddingBottom)||0;D=Math.min(2,window.devicePixelRatio||1)*quality;cv.width=Math.round(W*D);cv.height=Math.round(H*D);bgk='';
 /* a computer window: everything grows with it. On a phone K is 1 */desk=W>900&&H>=560;K=desk?clamp(Math.min(W/1120,H/720),1,1.7):1;
 const av=H-IT-IB;V.s=Math.min(W/264,2.1*K,av/330);V.by=IT+50*K+64*V.s;V.ft=V.by+16;V.fb=H-IB-(IB?34:46);V.cx=W/2;snd.style.zoom=home.style.zoom=K;snd.style.top=IT/K+4+'px';home.style.top=(V.by+22)/K+'px';if(S)cam(1);look()};
const cam=k=>{const R=S.R,hx=R+17,up=R*SQ+27,dn=R*SQ+13,fh=V.fb-V.ft,w=desk?W*.76:Math.min(W,820)-6,lo=desk?.7:.66;let z=Math.min(w/2/hx,3.3*K);let ky=fh/(z*(up+dn));if(ky<lo){z=fh/(lo*(up+dn));ky=lo}ky=Math.min(1,ky);const cy=V.ft+up*ky*z+(fh-(up+dn)*ky*z)*.5;if(k>=1||!V.R){V.z=z;V.ky=ky;V.cy=cy;V.R=R}else if(Math.abs(z-V.z)<.004&&Math.abs(R-V.R)<.1&&Math.abs(cy-V.cy)<.2){V.z=z;V.ky=ky;V.cy=cy;V.R=R}else{V.z+=(z-V.z)*k;V.ky+=(ky-V.ky)*k;V.cy+=(cy-V.cy)*k;V.R+=(R-V.R)*k}};
const X=x=>V.cx+x*V.z,Y=y=>V.cy+y*V.z*V.ky,IX=x=>(x-V.cx)/V.z,IY=y=>(y-V.cy)/V.z/V.ky;
const addFx=o=>{o.t=0;if(fx.length<90)fx.push(o)};
const starb=(g,x,y,r,n)=>{for(let i=0;i<n;i++){const a=i*TAU/n;line(g,r*.07,x,y,x+Math.cos(a)*r*(i&1?.6:1),y+Math.sin(a)*r*(i&1?.6:1));ell(g,x+Math.cos(a)*r*(i&1?.6:1),y+Math.sin(a)*r*(i&1?.6:1),r*.075,r*.075)}};
/* the room behind: painted once */
const room=()=>{const p=P(),k=[W,H,D,S.c,IT,IB].join();if(bgk===k)return;bgk=k;bgc=bgc||document.createElement('canvas');bgc.width=cv.width;bgc.height=cv.height;const g=bgc.getContext('2d');g.scale(D,D);g.fillStyle=p.bg;g.fillRect(0,0,W,H);const u=Math.min(W,600)/390*K,by=V.by;g.save();
 g.fillStyle=p.bg2;const c=S.c;
 if(c===0||c===7){for(let i=0;i<9;i++)poly(g,W/2,by+30,W/2+(i-4.5)*W*.3,-40,W/2+(i-4)*W*.3,-40)}
 else if(c===1){for(let i=5;i>0;i--){g.fillStyle=i&1?p.bg2:p.bg;ell(g,W*.5,by,i*62*u,i*62*u)}}
 else if(c===2){for(let i=0;i<7;i++){g.save();g.translate(W*(i/6),by*.55+(i&1?18:-14));g.rotate(i*.7);g.beginPath();g.moveTo(-34*u,16*u);g.quadraticCurveTo(0,-38*u,36*u,14*u);g.quadraticCurveTo(2,-8*u,-34*u,16*u);g.fill();g.restore()}}
 else if(c===3){for(let j=0;j<9;j++)for(let i=0;i<9;i++)g.fillRect(i*W/8-((j&1)*W/16)+3,j*19*u+IT*.3+2,W/8-6,16*u)}
 else if(c===4){for(let i=0;i<7;i++){g.beginPath();g.ellipse(W*(i+.5)/7,0,W/13,by*.92,0,0,TAU);g.fill()}}
 else if(c===5){for(let i=0;i<3;i++){g.fillStyle=p.bg2;ell(g,W*(.18+i*.32),IT+82*u,27*u,27*u);g.fillStyle=tint(p.bg,'#9fe0e6',.35);ell(g,W*(.18+i*.32),IT+82*u,20*u,20*u);g.fillStyle=p.bg2;g.fillRect(W*(.18+i*.32)-20*u,IT+86*u,40*u,3)}}
 else if(c===6){for(let i=0;i<8;i++)g.fillRect(i*W/8,0,W/16,by)}
 g.strokeStyle=g.fillStyle=tint(p.bg2,p.pa,.22);g.lineCap='round';if(!desk)for(const[x,y,r]of[[.93,.36,17],[.05,.83,24],[.95,.79,28],[.88,.96,16]])starb(g,W*x,y<.5?IT+(by-IT)*y*1.6:mix(by,H,y),r*u,12);
 if(desk)wide(g,p,by);else if(W>620){g.fillStyle=p.bg2;for(const s of[-1,1])for(let i=0;i<3;i++){const x=W/2+s*(Math.min(W*.42,480)+(i&1?46:-20)),y=by+90+i*(H-by)*.27;ell(g,x,y+34,44,9);g.fillStyle=tint(p.bg2,p.pa,.16);ell(g,x,y,40,11);g.fillRect(x-2.5,y,5,34);g.fillStyle='#ffd34d';g.fillRect(x-2,y-17,4,14);g.fillStyle=p.bg2}}
 g.fillStyle=p.ink;const sw=desk?W:250*V.s+120;g.fillRect(W/2-sw/2,by,sw,15);g.fillStyle=tint(p.ac,p.ink,.1);g.fillRect(W/2-sw/2,by-1,sw,5);g.restore()};
/* the rest of the club, in a computer window: tables from the floor to both walls, and a lamp and a palm on each side of the stage */
const wide=(g,p,by)=>{const f=(V.fb-V.ft)/.7*.62+58*K,q=150*K,dy=(H-by)*.27;for(const s of[-1,1])for(let c=0;f+c*q<W/2+50*K;c++)for(let i=0;i<4;i++){const x=W/2+s*(f+c*q+(i===0||i===3?-46*K:0)),y=by+(c&1?20:78)*K+i*dy;g.save();g.translate(x,y);g.scale(K,K);g.fillStyle=p.bg2;ell(g,0,36,58,12);for(const d of[-1,1]){g.fillStyle=tint(p.bg2,p.pa,.08);ell(g,d*46,18,13,5);g.fillRect(d*46-1.5,18,3,18)}g.fillStyle=tint(p.bg2,p.pa,.16);ell(g,0,0,40,11);g.fillRect(-2.5,0,5,36);g.fillStyle='#ffd34d';g.fillRect(-2,-17,4,14);g.restore()}
 for(const s of[-1,1]){const x=W/2+s*mix(125*V.s,W/2,.36),z=V.s;g.save();g.translate(x,by);g.scale(z,z);g.fillStyle=g.strokeStyle=tint(p.bg2,p.pa,.2);if(S.c!==5){g.fillRect(-7,-13,14,13);g.fillRect(-9,-15,18,4);for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.42,r=i&1?27:33;g.save();g.translate(0,-15);g.rotate(a);ell(g,r*.55,0,r*.5,3.1);g.restore()}}g.restore();
  const lx=W/2+s*mix(125*V.s,W/2,.72);g.fillStyle=tint(p.bg2,p.pa,.2);g.fillRect(lx-1.5*K,0,3*K,by*.36);g.beginPath();g.arc(lx,by*.36+20*K,24*K,Math.PI,TAU);g.fill();g.fillStyle='#ffd34d';ell(g,lx,by*.36+21*K,8*K,5*K)}};
const floorArt=(g,p)=>{const R=V.R+15,x=X(0),y=Y(0),z=V.z,k=V.ky*SQ;g.fillStyle=p.ink;g.globalAlpha=.4;ell(g,x+5,y+9,R*z,R*z*k);g.globalAlpha=1;g.fillStyle=tint(p.fl,p.ink,.25);ell(g,x,y+5,R*z,R*z*k);g.fillStyle=p.fl;ell(g,x,y,R*z,R*z*k);
 const rr=(V.R-13)*z;g.save();g.translate(x,y);g.scale(1,k);g.fillStyle=p.fl2;
 if(S.c===1||S.spinV){g.fillStyle=p.fl2;ell(g,0,0,rr,rr);g.strokeStyle=p.fl;for(let i=1;i<5;i++){g.lineWidth=1.6;g.beginPath();g.arc(0,0,rr*(.36+i*.14),0,TAU);g.stroke()}g.rotate(S.spin);g.fillStyle=p.ac;ell(g,0,0,rr*.32,rr*.32);g.fillStyle=p.fl;g.globalAlpha=.5;g.beginPath();g.moveTo(0,0);g.arc(0,0,rr,-.16,.16);g.fill();g.beginPath();g.moveTo(0,0);g.arc(0,0,rr,2.98,3.3);g.fill();g.globalAlpha=1;g.fillStyle=p.ink;ell(g,0,0,3,3)}
 else if(S.c===5){g.save();g.beginPath();g.arc(0,0,(V.R+15)*z,0,TAU);g.clip();g.strokeStyle=p.fl2;g.lineWidth=2;for(let i=-8;i<9;i++){const q=i*(V.R+15)*z/7;g.beginPath();g.moveTo(-R*z,q);g.lineTo(R*z,q);g.stroke()}g.restore()}
 else if(S.c===4){g.beginPath();g.moveTo(0,rr*.95);g.bezierCurveTo(-rr*1.5,0,-rr*.72,-rr*1.15,0,-rr*.42);g.bezierCurveTo(rr*.72,-rr*1.15,rr*1.5,0,0,rr*.95);g.fill()}
 else if(S.c===2){for(let i=0;i<9;i++){const a=i*TAU/9;ell(g,Math.cos(a)*rr*.68,Math.sin(a)*rr*.68,rr*.17,rr*.17)}ell(g,0,0,rr*.38,rr*.38)}
 else if(S.c===3||S.c===6){for(let i=-4;i<5;i++)for(let j=-4;j<5;j++)if((i+j)&1&&hyp(i,j)<4.3)g.fillRect((i-.5)*rr/4.4,(j-.5)*rr/4.4,rr/4.4,rr/4.4)}
 else{for(let i=0;i<8;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,rr,i*TAU/8,(i+.5)*TAU/8);g.fill()}g.fillStyle=p.fl;ell(g,0,0,rr*.3,rr*.3)}
 g.restore();
 g.strokeStyle=tint(p.fl,p.pa,.4);g.lineWidth=1.5;g.setLineDash([2,9]);g.beginPath();g.ellipse(x,y,V.R*z,V.R*z*k,0,0,TAU);g.stroke();g.setLineDash([])};
const halo=(g,p)=>{const x=X(0),y=Y(0),z=V.z,k=V.ky*SQ,R=V.R+15;g.fillStyle=tint(p.bg2,p.pa,.13);ell(g,x,y-9*z*V.ky,(R+19)*z,(R+21)*z*k);g.fillStyle=tint(p.bg2,p.pa,.26);ell(g,x,y-5*z*V.ky,(R+9)*z,(R+10)*z*k)};
const pos=b=>{const f=from[b.i],k=S.ph==='walk'&&f?ease(S.pt/.75):1;if(k<1)return[mix(f[0],b.x,k),mix(f[1],b.y,k),Math.sin(k*Math.PI)*9*(1-k*.4)];return[b.x,b.y,0]};
const stepP=()=>S.pt/S.beat/2; // everybody steps on the beat
/* room and floor in one picture, made when the camera has stood still for a moment. A floor that turns or tilts is drawn on top every time */
let bake=null,bakeK='',bakeN=0,bakeF=false;const still=p=>{const live=S.c===1||S.spinV||S.tiltA,k=[V.z.toFixed(3),V.ky.toFixed(3),V.cy.toFixed(1),V.R.toFixed(2),live?1:0,bgk].join();if(shake>0&&!reduce)return false;if(k!==bakeK){bakeK=k;bakeN=0;return false}if(++bakeN<3)return false;if(bakeN===3){bake=bake||document.createElement('canvas');if(bake.width!==cv.width||bake.height!==cv.height){bake.width=cv.width;bake.height=cv.height}const g=bake.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(bgc,0,0);g.setTransform(D,0,0,D,0,0);halo(g,p);const h=Math.round((V.by+15)*D);g.drawImage(bgc,0,0,cv.width,h,0,0,W,h/D);bakeF=!live;if(bakeF)floorArt(g,p)}return true};
const draw=()=>{if(fin)return drawFinale(P());const p=P(),q=cue(S),me=S.birds[0],on=S.ph==='walk'&&!waiting,t=now;room();const ready=still(p);g.setTransform(1,0,0,1,0,0);g.drawImage(ready?bake:bgc,0,0);g.setTransform(D,0,0,D,0,0);if(shake>0&&!reduce)g.translate(Math.sin(t*70)*shake*5,Math.cos(t*61)*shake*4);
 if(!ready){halo(g,p);g.drawImage(bgc,0,0,cv.width,Math.round((V.by+15)*D),0,0,W,Math.round((V.by+15)*D)/D)}
 /* lamps over the band breathe with the beat */
 const pb=on?Math.pow(1-(S.pt/S.beat%1),2):0;if(S.ph==='walk'){g.globalAlpha=.1+pb*.09+q.look*.16;g.fillStyle='#fff3b0';for(const s of[-1,0,1])poly(g,W/2+s*95*V.s-6,IT+40,W/2+s*95*V.s+6,IT+40,W/2+s*62*V.s+34*V.s,V.by,W/2+s*62*V.s-34*V.s,V.by);g.globalAlpha=1}
 drawBand(g,W/2,V.by,V.s,p,S.band,{beat:waiting&&S.ph==='walk'?t*1.4:S.pt/S.beat,on:S.ph==='walk',breath:q.breath,look:S.ph==='stop'?1:q.look,shock:S.ph==='stop',blow:S.ph==='walk'&&!q.breath&&Math.sin(S.pt/S.beat*1.57)>-.4});
 drawReserved(p);
 /* eight bulbs: the tune can only end when the last one is lit */
 const bw=Math.min(W-40,232*V.s);for(let i=0;i<8;i++){const x=W/2-bw/2+bw*(i+.5)/8,lit=S.ph==='walk'&&!waiting&&q.b>=i;g.fillStyle=p.ink;ell(g,x,V.by+8,7*K,7*K);g.fillStyle=lit?(i>5&&q.breath?'#ff5a3c':'#fff0a0'):tint(p.ink,p.pa,.22);ell(g,x,V.by+8,lit&&Math.floor(q.b)===i?(5.6+pb*1.6)*K:4.6*K,lit&&Math.floor(q.b)===i?(5.6+pb*1.6)*K:4.6*K)}
 g.save();if(S.tilt&&!reduce){g.translate(X(0),Y(0));g.rotate(S.tilt*.05);g.translate(-X(0),-Y(0))}
 if(!(ready&&bakeF))floorArt(g,p);
 const sp=S.sp;if(sp&&on){const k=ease(S.pt/.6)*(sp.gone?clamp(1-(S.t-sp.gone)/.6,0,1):1),x=X(Math.cos(sp.a)*S.R),y=Y(Math.sin(sp.a)*S.R*SQ),r=(sp.w*S.R+5)*V.z;sp.X=x;sp.Y=y;sp.k=k;g.fillStyle='#fff9d8';g.globalAlpha=(sp.on?.72:.5)*k;ell(g,x,y,r,r*.5);g.globalAlpha=.5*k;ell(g,x,y,r*.76,r*.37);g.globalAlpha=1}
 /* rings on the floor: you, the chair you mean */
 const mp=pos(me),live=!me.out;if(live&&me.st!=='sit'){const r=11.5+(S.hold?1.4:0)+Math.sin(t*4)*.4;g.fillStyle=p.ink;ell(g,X(mp[0]),Y(mp[1]),(r+1.8)*V.z,(r+1.8)*V.z*.42);g.fillStyle=p.pop;ell(g,X(mp[0]),Y(mp[1]),r*V.z,r*V.z*.42);g.fillStyle=p.fl;ell(g,X(mp[0]),Y(mp[1]),(r-2.6)*V.z,(r-2.6)*V.z*.42);if(S.daw>.05&&S.ph==='walk'&&S.gift.daw<50){g.strokeStyle=S.daw>S.gift.daw*.7?'#ff5a3c':p.pop;g.lineWidth=5;g.beginPath();g.ellipse(X(mp[0]),Y(mp[1]),(r+5)*V.z,(r+5)*V.z*.42,0,-Math.PI/2,-Math.PI/2+TAU*(1-S.daw/S.gift.daw));g.stroke()}}
 if(live&&S.ph==='walk'&&S.glow>0&&!S.swing){g.strokeStyle=p.ink;g.lineWidth=7*K;const a=()=>{g.beginPath();g.ellipse(X(mp[0]),Y(mp[1]),16*V.z,16*V.z*.42,0,Math.PI/2,Math.PI/2+TAU*S.glow);g.stroke()};a();g.strokeStyle='#fff6c8';g.lineWidth=4*K;a()}
 const tg=S.ph==='stop'?me.to:S.ph==='walk'&&S.lean>0&&S.feint?S.feint.c:-1;if(tg>=0&&live){const c=S.chairs[tg];g.strokeStyle=p.ink;g.lineWidth=5.5;g.beginPath();g.ellipse(X(c.x),Y(c.y),13*V.z,6*V.z,0,0,TAU);g.stroke();g.strokeStyle=p.pop;g.lineWidth=3;if(S.ph==='walk')g.setLineDash([6,5]);g.stroke();g.setLineDash([])}
 const inn=S.ph==='walk'?back(S.pt/.5):1,cl=S.ph==='clear'?1-ease(S.pt/.6):1,L=[];for(const c of S.chairs)if(!c.up)L.push([c.y-.5,0,c]);if(S.wt&&S.wt.st)L.push([S.wt.y,2,S.wt]);for(const b of S.birds)if(!b.out||S.ph==='sat'&&b.out===S.r+1){const q=pos(b);L.push([q[1]+(b.st==='sit'?.2:!b.i?9:0),1,b,q])}L.sort((a,b)=>a[0]-b[0]);
 const wp=stepP();let mark=null;
 for(const[,k,o,q]of L){if(k===2){waiter(g,o,p,t);continue}if(!k){const h=o.hop>0?Math.sin(o.hop*Math.PI)*16:0,sh=o.huff>0?Math.sin(t*50)*1.2:0,d=S.ph==='walk'?back(S.pt/.45-(o.i%9)*.06):cl;if(d<=0)continue;g.save();g.translate(X(o.x)+sh,Y(o.y)-h*V.z);g.fillStyle=p.ink;g.globalAlpha=.22;ell(g,0,h*V.z,10*V.z*(o.cap>1?1.9:1),3.2*V.z);g.globalAlpha=1;g.scale(V.z*d,V.z*d);const fu=!free(o);if(o.huff>0||o.k==='hop'&&!fu)drawChair(g,o,p,{full:fu,t});else sprite(g,['c',S.c,o.k,o.red,o.cap,fu?1:0,o.k==='sulk'&&!o.went?1:0].join(),V.z,22,30,44,34,g=>drawChair(g,o,p,{full:fu,t}));if(o.k==='gift'&&!o.sat.length)gift(g,t,p);if(o.i===S.cat&&!o.sat.length&&!(S.t-S.catT<.45)){g.translate(0,-8);if(o.wake>0)g.scale(1.1,1.1);drawCat(g,'sit',t,p)}g.restore();continue}
  const b=o,isMe=!b.i;let pose=b.st==='walk'?(waiting?'wait':S.hold&&isMe?'wait':'walk'):b.st==='run'?(isMe&&S.gift.slide&&S.chairs[b.to]&&cd(b,S.chairs[b.to])<34?'sit':'run'):b.st==='sit'?(S.ph==='clear'?'stand':'sit'):b.st==='out'?'sad':b.no>0?'stand':S.pt<.9?'stand':'stand';
  const sc=V.z*(isMe?1.14:1)*(b.b==='duckling'?.85:1),ph=waiting?t*.7+b.gait:pose==='run'?t*3.1+b.gait:pose==='walk'?wp+(b.gait<.15?.25:0):t*.9+b.gait;let y=Y(q[1])-q[2]*V.z,sq=1;
  if(b.st==='sit'){y-=7.5*V.z;const a=S.ph==='stop'||S.ph==='sat'?S.t-(b.sat0||S.t):9;if(b.sat0===undefined)b.sat0=S.t;sq=1-Math.sin(clamp(a*5,0,1)*Math.PI)*.3;if(S.ph==='clear')y-=Math.sin(clamp(S.pt*3,0,1)*Math.PI)*8*V.z}else b.sat0=undefined;
  if(b.st==='out'){const a=clamp((S.pt-.35)/1.1,0,1);if(a>=1)continue;const gi=gone.indexOf(b),to=isMe?(chance(S)?[X(0),V.fb]:mineSpot()):gi>=0&&gi>=gone.length-SEATS?spot(gi%SEATS):null;if(to){const e=a*a*(3-2*a);q[3]=mix(X(q[0]),to[0],e);y=mix(y,to[1],e)-Math.sin(e*Math.PI)*46*K;b.f=to[0]>X(q[0])?1:-1}else{y-=a*a*V.z*120;g.globalAlpha=1-a*a*.6}pose=a>0?'run':'sad'}
  if(b.st!=='sit'){g.fillStyle=p.ink;const ga=g.globalAlpha;g.globalAlpha=.22*ga;if(!(b.st==='out'))ell(g,X(q[0]),Y(q[1])+1,8.5*sc,2.8*sc);g.globalAlpha=ga}
  g.save();g.translate(q[3]??X(q[0]),y);const lean=isMe&&S.lean>0||b.lure>=0&&S.ph==='walk'?.35*Math.sign((S.chairs[isMe?S.feint?.c??0:b.lure]?.x??b.x)-b.x)*b.f:0;g.scale(sc*(2-sq),sc*sq);if(b.st!=='walk'&&b.st!=='run'&&b.no>0)g.rotate(Math.sin(t*40)*.09);
  if(isMe&&S.swing&&S.ph==='walk'||isMe&&S.dash&&b.st==='run')shine(g,t,LOOK[b.b]);const ex=k=>drawBird(g,b.b,p,k);const col=isMe?p.pop:p.cr[b.col];if(isMe){g.save();g.translate(0,0);g.restore()}ex({col,me:isMe,pose,p:ph,f:b.f,lean,riv:b.riv,hat:isMe?S.hat:null,nap:b.h==='sleepy'&&S.ph==='walk'});if(isMe&&S.lap===S.r+1&&b.st==='sit'){g.translate(1,2);drawCat(g,'lap',t,p)}g.restore();
  if(b.st==='stand'&&S.ph==='stop'&&b.i&&S.pt<.5&&S.n<20){g.fillStyle=p.pa;letters(g,'!',X(q[0]),y-36*sc,13*V.z*.8,[p.ink])}
  if(b.lure>=0&&S.ph==='walk'&&S.t-b.lt<1){letters(g,'?',X(q[0]),y-(LOOK[b.b].leg+LOOK[b.b].nk+22)*sc,9*V.z,[p.pop],{s:b.i})}
  if(isMe&&S.ph!=='sat'&&b.st!=='sit'&&S.n>9){const yy=y-(LOOK[b.b].leg+LOOK[b.b].nk+LOOK[b.b].b[1]+16+Math.sin(t*5)*1.5)*sc-(S.hat!=='none'?7*sc:0);mark=[X(q[0]),yy]}
  if(!isMe&&S.cheer===b.i){g.strokeStyle=p.pop;g.lineWidth=3;g.beginPath();g.ellipse(X(q[0]),Y(q[1]),12*V.z,5*V.z,0,0,TAU);g.stroke()}g.globalAlpha=1}
 if(sp&&on&&sp.k>0){g.fillStyle='#fff9d8';g.globalAlpha=(sp.on?.2:.13)*sp.k;const r=(sp.w*S.R+5)*V.z,lx=mix(W/2,sp.X,.35);g.beginPath();g.moveTo(lx-5,0);g.lineTo(lx+5,0);g.lineTo(sp.X+r,sp.Y);g.ellipse(sp.X,sp.Y,r,r*.5,0,0,Math.PI);g.closePath();g.fill();g.globalAlpha=1}
 if(S.cat>=0&&S.t-S.catT<.45&&S.cat0>=0){const a=(S.t-S.catT)/.45,A=S.chairs[S.cat0],C=S.chairs[S.cat];g.save();g.translate(X(mix(A.x,C.x,a)),Y(mix(A.y,C.y,a))-(8+Math.sin(a*Math.PI)*16)*V.z);g.scale(V.z*(C.x<A.x?-1:1),V.z);drawCat(g,'leap',t,p);g.restore()}
 if(mark){let[x,y]=mark;g.translate(x,y);g.scale(K,K);x=y=0;g.fillStyle=p.pa;poly(g,x-12.5,y-13,x+12.5,y-13,x,y+7.5);g.fillStyle=p.ink;poly(g,x-10,y-11.5,x+10,y-11.5,x,y+4.5);g.fillStyle=p.pop;poly(g,x-6.5,y-9.5,x+6.5,y-9.5,x,y+1.2)}g.restore();audience(g,p,t,pb);drawBreak(p);for(const f of fx)drawFx(g,f,p);
 /* lights out */
 lampA+=((S.dark&&S.ph==='stop'?1:0)-lampA)*.3;if(lampA>.02)darkness(p,mp);
 hud(g,p,q);if(hand)drawHint(p);
 if(waiting&&!attract&&!panel){g.fillStyle=p.ink;g.globalAlpha=.45;g.fillRect(0,0,W,H);g.globalAlpha=1;const x=X(mp[0]),y=Y(mp[1]);g.fillStyle=p.pop;const r=30+Math.sin(t*3)*3;ell(g,W/2,Y(0),(r+8)*K,(r+8)*K);g.fillStyle=p.ink;poly(g,W/2-10*K,Y(0)-16*K,W/2+18*K,Y(0),W/2-10*K,Y(0)+16*K)}};
/* pictures that are drawn once and then only laid down: chairs that stand still, and whoever watches. Sharp enough for the size they are shown at */
let SP=new Map();const sprite=(g,key,z,l,t,w,h,f)=>{const q=Math.ceil(z*12)/12,k=key+'|'+q+'|'+D;let c=SP.get(k);if(!c){if(SP.size>160)SP.clear();c=document.createElement('canvas');c.width=Math.ceil(w*q*D);c.height=Math.ceil(h*q*D);const d=c.getContext('2d');d.scale(q*D,q*D);d.translate(l,t);f(d);SP.set(k,c)}g.drawImage(c,-l,-t,c.width/q/D,c.height/q/D)};
/* what a bird in full swing trails behind it */
const shine=(g,t,L)=>{const h=L.leg+L.b[1]*1.4+L.nk+L.hd;g.fillStyle='#fff6c8';for(let i=0;i<7;i++){const a=i*TAU/7+t*2.4,k=(t*1.3+i*.37)%1,r=13+k*7;g.globalAlpha=1-k;starShape(g,Math.cos(a)*r,-h*.5+Math.sin(a)*(h*.5+4)-k*5,2.7*(1-k*.5))}g.globalAlpha=1};
const waiter=(g,w,p,t)=>{const c=S.chairs[w.c],z=V.z*1.1;g.save();g.translate(X(w.x),Y(w.y));g.fillStyle=p.ink;g.globalAlpha=.22;ell(g,0,1,9*z,3*z);g.globalAlpha=1;g.scale(z,z);drawBird(g,'penguin',p,{col:p.ink,pose:'walk',p:t*1.5,f:w.f});g.fillStyle=p.ac;poly(g,w.f*3-4,-20,w.f*3-4,-15.5,w.f*3,-17.7);poly(g,w.f*3+4,-20,w.f*3+4,-15.5,w.f*3,-17.7);if(c.up){g.translate(0,-27+Math.sin(t*9));g.rotate(Math.sin(t*4.5)*.07);drawChair(g,c,p,{})}g.restore()};
/* whoever is out stays to watch: along the near edge of the floor, the latest ones nearest the middle */
let gone=[];const SEATS=18,spot=i=>{const n=i>>1,s=i&1?1:-1,rw=n%2,a=Math.PI/2+s*(.4+n*.088),k=V.ky*SQ,R=(V.R+15)*V.z,x=clamp(V.cx+Math.cos(a)*(R+(16+rw*17)*K),15,W-15),y=Y(0)+Math.sin(a)*(R*k+(17+rw*15)*K)+12*K;return[x,Math.min(y,H-IB-3*K)]};
const mineSpot=()=>[V.cx,Math.min(Y(0)+(V.R+15)*V.z*V.ky*SQ+32*K,H-IB-3*K)];
const audS=()=>clamp(Math.min(W,600)/390,.85,1.45)*K;
const audience=(g,p,t,pb)=>{if(!gone.length&&!S.birds[0].out)return;const s=audS(),L=[];gone.slice(-SEATS).forEach((b,i,A)=>{const q=(gone.length-A.length+i)%SEATS;if(S.ph==='sat'&&b.out===S.r+1&&S.pt<1.4)return;L.push([spot(q),b])});const me=S.birds[0];if(me.out&&!(S.ph==='sat'&&me.out===S.r+1&&S.pt<1.4)&&!(S.ph==='break'))L.push([mineSpot(),me]);L.sort((a,b)=>a[0][1]-b[0][1]);const up=S.ph==='stop'||S.ph==='sat';
 for(const[[x,y],b]of L){const j=up&&S.pt<1.6?Math.abs(Math.sin(t*8+b.i*1.7))*5*K:S.ph==='walk'?pb*2*K*(b.i&1):0,m=!b.i;g.fillStyle=p.ink;g.globalAlpha=.3;ell(g,x,y+1,9*s,2.8*s);g.globalAlpha=1;g.save();g.translate(x,y-j);g.scale(s*(m?1.25:1),s*(m?1.25:1));{const w=g=>drawBird(g,b.b,p,{col:m?p.pop:p.cr[b.col]===p.bg?tint(p.bg,p.pa,.28):p.cr[b.col],me:m,hat:m?S.hat:null,pose:up?'stand':'wait',p:0,riv:b.riv,open:up});if(x>V.cx)g.scale(-1,1);sprite(g,['a',S.c,b.b,b.col,b.riv,up?1:0,m?S.hat+S.me:''].join(),s,34,58,72,62,w)}g.restore()}};
let dkc=null;const darkness=(p,mp)=>{const q=4,w=Math.ceil(W/q),h=Math.ceil(H/q);dkc=dkc||document.createElement('canvas');if(dkc.width!==w||dkc.height!==h){dkc.width=w;dkc.height=h}const d=dkc.getContext('2d');d.globalCompositeOperation='source-over';d.clearRect(0,0,w,h);d.fillStyle='#04071a';d.fillRect(0,V.by/q+4,w,h);d.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{const a=d.createRadialGradient(x/q,y/q,r*.35/q,x/q,y/q,r/q);a.addColorStop(0,'rgba(0,0,0,1)');a.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=a;d.fillRect((x-r)/q,(y-r)/q,2*r/q,2*r/q)};if(!S.birds[0].out)hole(X(mp[0]),Y(mp[1])-8*V.z,(S.gift.dark?95:46)*V.z);g.globalAlpha=lampA*.87;g.drawImage(dkc,0,0,W,H);g.globalAlpha=lampA;for(const c of S.chairs)if(free(c)){g.fillStyle=p.ch;ell(g,X(c.x)-3*V.z,Y(c.y)-20*V.z,1.1*V.z,1.1*V.z);ell(g,X(c.x)+3*V.z,Y(c.y)-20*V.z,1.1*V.z,1.1*V.z)}g.globalAlpha=1};
const hud=(g,p,q)=>{g.save();g.scale(K,K);hudAt(g,p,q,W/K,IT/K);g.restore()};
const hudAt=(g,p,q,W,IT)=>{const e=S.e,y=IT+26,n=Math.max(0,S.seats);const hi=p.hi||p.pa,mk=p.hi?p.ac:p.pop,w=letters(g,String(n),12,y,46,[hi],{al:'l',s:S.r+3,t:S.ph==='walk'?now:0});drawMini(g,14+w,y+13,p);
 const L=e.s,x0=W>560?W/2:W-60,gap=Math.min(W>560?46:34,(x0-w-52)/L.length);let x=W>560?W/2-gap*(L.length-1)/2:x0-gap*(L.length-1)-6;const gi=L.findIndex(s=>s<=e.g);g.textAlign='center';g.textBaseline='middle';L.forEach((s,i)=>{const cur=i===S.r,done=i<S.r;g.font=(cur?'900 17px ':'800 14px ')+FONT;if(i===gi){g.fillStyle=mk;starShape(g,x,y-17,done||S.made?8:6.5);}g.fillStyle=cur?mk:done?tint(p.bg,hi,.5):hi;g.fillText(s,x,y+(cur?1:0));if(cur)g.fillRect(x-9,y+11,18,3);x+=gap});
 g.font='800 15px '+FONT;g.textAlign='left';if(total()){crumb(g,20,y+33,p);g.fillStyle=hi;g.fillText(total(),31,y+34)}
 if(S.ev<30&&!S.tour){const d=DARES[S.ev],did=dared(S)||B.dare[S.ev],x=total()?44+g.measureText(total()).width:16;gem(g,x+3,y+33,6,did?mk:null,hi);g.font='700 13px "Avenir Next","Trebuchet MS",system-ui,sans-serif';g.fillStyle=did?tint(p.bg,hi,.6):hi;const c=S.log[d.k]||0;g.fillText(d.t+(d.n>1&&!did&&c?' · '+c:''),x+14,y+34)}else if(S.e.odd){g.font='700 13px "Avenir Next","Trebuchet MS",system-ui,sans-serif';g.fillStyle=hi;g.fillText(S.e.n,total()?60:14,y+34)}};
const starShape=(g,x,y,r)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i&1?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
/* a dare: an empty diamond, or a full one */
const gem=(g,x,y,r,c,l)=>{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.85,y);g.lineTo(x,y+r);g.lineTo(x-r*.85,y);g.closePath();if(c){g.fillStyle=c;g.fill()}g.strokeStyle=l;g.lineWidth=1.8;g.stroke()};
const crumb=(g,x,y,p)=>{g.fillStyle='#ffd98a';poly(g,x-6,y-2,x-1,y-6,x+5,y-3,x+6,y+3,x,y+6,x-6,y+3);g.fillStyle='#c98a34';ell(g,x-1.5,y,1.2,1.2);ell(g,x+2.5,y+1.5,1,1)};
const drawMini=(g,x,y,p)=>{g.save();g.translate(x+13,y);g.scale(1.1,1.1);drawChair(g,{i:0,k:'n',cap:1,sat:[],huff:0,went:0},p,{});g.restore()};
const drawFx=(g,f,p)=>{const k=clamp(f.t/f.d,0,1);if(f.k==='puff'){g.fillStyle=f.c||p.pa;g.globalAlpha=1-k;for(let i=0;i<f.n;i++){const a=i*TAU/f.n+f.x,r=ease(k)*f.r*(1+wob(i,f.n)*.4);ell(g,X(f.x)+Math.cos(a)*r*V.z,Y(f.y)+Math.sin(a)*r*.6*V.z-k*3*V.z,(1-k)*2.4*V.z,(1-k)*2.4*V.z)}g.globalAlpha=1}
 else if(f.k==='word'){if(f.t<0)return;const r=back(k*4),a=k>.75?1-(k-.75)*4:1;g.globalAlpha=a;g.save();const hw=Math.min(W*.42,f.s.length*f.z*K*.34+8),x=clamp(X(f.x),hw,W-hw),y=Math.max(V.ft+20,Y(f.y)-f.up*K-ease(k)*26);g.translate(x,y);g.scale(r,r);const w=letters(g,f.s,2.5,2.5,f.z*K,[p.ink],{s:f.q||2,max:W*.8});letters(g,f.s,0,0,f.z*K,[f.c||p.pa],{s:f.q||2,max:W*.8});g.restore();g.globalAlpha=1}
 else if(f.k==='conf'){for(let i=0;i<f.n;i++){const a=wob(i,f.q)*Math.PI,v=(.5+Math.abs(wob(i,f.q+3)))*f.r,x=X(f.x)+Math.cos(a)*v*ease(k),y=Y(f.y)-20-Math.abs(Math.sin(a))*v*1.1*ease(k)+k*k*f.r*1.4;g.fillStyle=[p.pop,p.pa,p.ac,p.cr[1]][i%4];g.globalAlpha=k>.7?(1-k)/.3:1;g.save();g.translate(x,y);g.rotate(k*9*wob(i,2)+i);if(i%3)g.fillRect(-4,-2.5,8,5);else poly(g,-4,3,4,3,0,-5);g.restore()}g.globalAlpha=1}
 else if(f.k==='coin'){const x=mix(X(f.x)+wob(f.q,1)*26,24*K,ease(k)),y=mix(Y(f.y)-20,IT+58*K,k*k);crumb(g,x,y,p)}
 else if(f.k==='photo'){if(f.t<0)return;const z=clamp(W/390,.9,1.25)*K,a=back(k*5)*(k>.88?1-(k-.88)/.12:1);if(!reduce&&f.t<.28){g.fillStyle='#fff';g.globalAlpha=(1-f.t/.28)*.55;g.fillRect(0,0,W,H);g.globalAlpha=1}if(a>0){const pw=92*z,x=V.cx-74*V.s-6*K,y=V.by+12*K-43*z;g.save();g.translate(Math.max(x,pw*.56),y);g.rotate(-.07-(1-a)*.5);g.scale(a*z,a*z);g.fillStyle=p.ink;g.fillRect(-45,-39,94,84);g.fillStyle='#fffaf0';g.fillRect(-48,-42,94,84);g.drawImage(f.c,-43,-37,84,62);g.fillStyle='#1a1410';g.font='800 9.5px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(PHOTOS[f.s].n,-1,33.500,86);g.restore()}}
 else if(f.k==='ring'){g.strokeStyle=f.c||p.pop;g.globalAlpha=1-k;g.lineWidth=5*(1-k)+1;g.beginPath();g.ellipse(X(f.x),Y(f.y),f.r*ease(k)*V.z,f.r*ease(k)*V.z*.5,0,0,TAU);g.stroke();g.globalAlpha=1}
 else if(f.k==='note'){g.globalAlpha=1-k;g.fillStyle=f.q&1?p.pop:p.pa;const x=f.x+Math.sin(k*7+f.q)*9,y=f.y-k*70;ell(g,x,y,5,4,-.4);g.fillRect(x+3.6,y-17,2,17);poly(g,x+3.6,y-17,x+12,y-12,x+3.6,y-10);g.globalAlpha=1}};
const drawHint=p=>{const h=hand,t=now-h.t0;if(t<0)return;const c=(t%1.5)/1.5;let x,y,press;if(h.k==='tap'){x=h.x();y=h.y();press=c>.35&&c<.7?1:0}else{const m=S.birds[0];x=X(m.x);y=Y(m.y)+10;press=t%2.4>.3?1:0}if(press){g.strokeStyle='#fff';g.lineWidth=3;g.globalAlpha=.9;const r=h.k==='tap'?(c-.35)*70+6:16+((t*1.4)%1)*22;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.globalAlpha=1}drawHand(g,x+2,y+3,clamp(W/480,.75,1.05)*K,press,p)};

/* ---------- the breaks */
const U=()=>clamp(Math.min(W,480)/390,.8,1.25)*K;
const cake=(g,x,y,s,big)=>{g.save();g.translate(x,y);g.scale(s,s);if(big){g.fillStyle='#7a3b1d';g.fillRect(-10,-12,20,12);g.fillStyle='#ffe9c4';g.fillRect(-11,-15,22,5);ell(g,-7,-10,3,3.4);ell(g,1,-10,3,4.4);g.fillStyle='#e8304a';ell(g,0,-18,4,4)}else{g.fillStyle='#d98f3a';ell(g,0,-6,9,6.5);g.fillStyle='#f3b860';ell(g,-1,-7.5,7,4.2);g.fillStyle='#8a4d17';ell(g,-3,-8,1,1);ell(g,2,-7,1,1);ell(g,0,-9.5,1,1)}g.restore()};
const cover=(g,x,y,s,lift,p)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=p.ink;ell(g,0,1,34,9);g.fillStyle='#f3f5f7';ell(g,0,-1,32,7.5);g.translate(0,-lift*46);g.rotate(lift*.25);g.fillStyle=p.ink;g.beginPath();g.arc(0,-3,29,Math.PI,TAU);g.closePath();g.fill();g.fillStyle='#b9c4cc';g.beginPath();g.arc(0,-4,26,Math.PI,TAU);g.closePath();g.fill();g.fillStyle='#e8eef2';g.beginPath();g.ellipse(-9,-15,6,10,.6,0,TAU);g.fill();g.fillStyle=p.ink;ell(g,0,-33,5,5);g.restore()};
const breakXY=()=>{const u=U();return{u,y:Y(0)+20*u,gap:Math.min(112*u,(W-90)/2.4)}};
const drawBreak=p=>{const b=S.brk,t=S.pt,{u,y,gap}=breakXY();if(!b||S.ph!=='break')return;const k=ease(t/.3);
 if(b.k==='snack'){b.it.forEach((f,i)=>{if(f.s||t<f.t||t>f.t+1.5)return;const a=t-f.t,q=clamp(a/.38,0,1),fy=(1-q)*(1-q)*0+(1-q)*-190,b2=q>=1?Math.abs(Math.sin((a-.38)*9))*Math.max(0,8-(a-.38)*22):0;g.fillStyle=p.ink;g.globalAlpha=.3*q;ell(g,X(f.x),Y(f.y),13*u,5*u);g.globalAlpha=a>1.15&&Math.sin(a*40)>.2?.25:1;g.fillStyle='#fff';ell(g,X(f.x),Y(f.y)-8*u+fy-b2,17*u*(q<1?.8:1),14*u);cake(g,X(f.x),Y(f.y)+fy-b2,1.35*u,f.k);g.globalAlpha=1});return}
 g.fillStyle=p.ink;g.globalAlpha=.5*k;g.fillRect(0,V.by+15,W,H);g.globalAlpha=1;
 if(b.k==='door'){drawDoor(p,b,t);return}
 if(b.k==='cups'){const L=[0,1,2].map(i=>({i,q:cupAt(b,i,t)})).sort((m,n)=>m.q[1]-n.q[1]);g.fillStyle=p.pa;g.save();g.translate(W/2,y);g.scale(1,.42);ell(g,0,14,gap*1.6*k,gap*1.15*k);g.restore();for(const{i,q}of L){const x=W/2+(q[0]-1)*gap,yy=y+q[1]*24*u,open=t<b.t0-.15?clamp(Math.sin(clamp(t/(b.t0-.15),0,1)*Math.PI)*1.6,0,1):b.done?(Math.round(q[0])===b.pickAt||i===b.cake)?ease((t-b.done)*4):0:0;if(i===b.cake&&open>.02){g.fillStyle=p.ink;ell(g,x,yy+1,34*u,9*u);g.fillStyle='#f3f5f7';ell(g,x,yy-1,32*u,7.5*u);cake(g,x,yy,1.3*u,1)}const w=!b.done&&t>b.t0+b.moves.length*b.step?Math.sin(t*9+i*2)*1.6:0;g.save();g.translate(w,0);cover(g,x,yy,u,open,p);if(i===b.cake&&open>.02){g.save();g.beginPath();g.rect(x-20*u,yy-32*u,40*u,31*u);g.clip();if(open>.6)cake(g,x,yy-2,1.3*u,1);g.restore()}g.restore()}return}
 const w=Math.min(W-50,380*K),x0=W/2-w/2;g.fillStyle=p.ink;g.fillRect(0,y-3,W,26);g.fillStyle=p.ac===p.fl?p.fl2:p.ac;g.fillRect(0,y,W,18);const zs=[[.22,tint(p.pa,p.ink,.35)],[.12,p.pa],[.045,p.pop]];for(const[r,c]of zs){g.fillStyle=c;g.fillRect(W/2-r*w,y+3,r*2*w,12)}
 g.save();g.translate(W/2,y+66*u);g.scale(1.9*u,1.9*u);drawBird(g,S.me,p,{col:p.pop,me:1,pose:b.done?'sit':'wait',p:t*.8,open:!b.done||b.pos<.62&&b.pos>.38,hat:S.hat});g.restore();const gx=x0+b.pos*w;g.save();g.translate(gx,y+2);g.scale(1.5*u,1.5*u);if(!b.done)g.rotate(.12*(S.brk.v?Math.cos(b.v*t/1.1*Math.PI):0));g.fillStyle=p.ink;poly(g,-9.5,-30,9.5,-30,7,1,-7,1);g.fillStyle='#e9f6fa';poly(g,-8,-29,8,-29,5.8,-.5,-5.8,-.5);g.fillStyle='#ff8b3d';poly(g,-7.2,-21,7.2,-21,5.6,-1.5,-5.6,-1.5);g.strokeStyle='#e8304a';line(g,1.8,2,-6,7,-37);g.restore()};
/* the door from above: a wall, a round hole in it, three wings that turn. The bird waits below */
const drawDoor=(p,b,t)=>{const u=Math.min(U()*1.15,(V.fb-V.ft)/300),x=W/2,y=V.ft+(V.fb-V.ft)*.42,r=78*u,open=wingAt(b)>WING;g.save();g.translate(x,y);if(b.hit>0&&!reduce)g.translate(Math.sin(t*60)*5*b.hit,0);
 g.fillStyle=p.ink;g.fillRect(-W,-15*u,W*2,30*u);g.fillStyle=tint(p.ac,p.ink,.2);g.fillRect(-W,-11*u,W*2,22*u);g.fillStyle=p.ink;ell(g,0,0,r+13*u,r+13*u);g.fillStyle=tint(p.fl2,p.pa,.25);ell(g,0,0,r+3*u,r+3*u);
 /* the light from inside falls through when there is a way */
 g.fillStyle=p.ink;for(const q of[-1,1]){g.fillStyle=tint(p.ac,p.ink,.2);g.beginPath();g.arc(0,0,r+10*u,q>0?-.62:Math.PI-.62,q>0?.62:Math.PI+.62);g.arc(0,0,r+1*u,q>0?.62:Math.PI+.62,q>0?-.62:Math.PI-.62,true);g.fill()}
 if(open&&!b.done){g.fillStyle='#fff3b0';g.globalAlpha=.75;g.beginPath();g.moveTo(0,0);g.arc(0,0,r+12*u,Math.PI/2-.5,Math.PI/2+.5);g.fill();g.globalAlpha=1}
 g.lineCap='round';for(let i=0;i<3;i++){const a=b.a+i*TAU/3;g.strokeStyle=p.ink;line(g,11*u,0,0,Math.cos(a)*r,Math.sin(a)*r);g.strokeStyle=p.pa;line(g,5.5*u,0,0,Math.cos(a)*r,Math.sin(a)*r)}g.fillStyle=p.ink;ell(g,0,0,11*u,11*u);g.fillStyle='#ffd34d';ell(g,0,0,7*u,7*u);
 const e=b.in?ease((t-b.done)/.8):0,by=b.hit>0?r+64*u+Math.sin(b.hit*6)*14*u:mix(r+62*u,-r-30*u,e);g.save();g.translate(0,by);const z=1.75*u*(1-e*.25);g.scale(z,z);if(b.hit>0)g.rotate(Math.sin(t*34)*.16);drawBird(g,S.me,p,{col:p.pop,me:1,pose:b.in?'run':b.done?'sad':'wait',p:t*(b.in?3:.9),hat:S.hat,wide:1});g.restore();
 /* tries that are left */
 for(let i=0;i<b.left;i++){g.save();g.translate((i-(b.left-1)/2)*24*u,r+86*u);g.fillStyle=p.pop;g.rotate(.5);ell(g,0,0,8*u,3.4*u);g.strokeStyle=p.ink;line(g,1.3*u,-8*u,0,9*u,0);g.restore()}
 g.restore();if(b.hit>0){g.fillStyle=p.pa;letters(g,'BONK!',x,y-4*u,40*u,[p.ink],{});letters(g,'BONK!',x-3,y-4*u-3,40*u,['#fff'],{})}};
const breakTap=(x,y)=>{const b=S.brk,q=breakXY();if(!b||b.done)return;if(b.k==='snack'){let m=null;b.it.forEach((f,i)=>{if(f.s||S.pt<f.t||S.pt>f.t+1.5)return;const d=hyp(X(f.x)-x,Y(f.y)-8-y);if(!m||d<m.d)m={d,i}});if(m&&m.d<46*K)act(S,'pick',m.i);else SND.full()}else if(b.k==='cups'){if(Math.abs(y-q.y)>120*q.u)return;const at=clamp(Math.round((x-W/2)/q.gap)+1,0,2),i=[0,1,2].find(i=>Math.round(cupAt(b,i,S.pt)[0])===at);b.pickAt=at;if(!act(S,'pick',i))b.pickAt=undefined}else act(S,'pick',0);heard()};

/* ---------- the reserved chair by the band, there since the first evening */
const resv=()=>({x:W/2+113*V.s,y:V.by});
const sign=(g,x,y,s,a,p,t)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=p.ink;g.fillRect(-23*s-1.5,-6*s-1.5,46*s+3,12*s+3);g.fillStyle='#fff8e6';g.fillRect(-23*s,-6*s,46*s,12*s);g.fillStyle='#1a1410';g.font='800 '+8*s+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(t||'RESERVED',0,.5*s,43*s);g.restore()};
const drawReserved=p=>{const r=resv(),s=V.s;g.save();g.translate(r.x,r.y);g.scale(s,s);drawChair(g,{i:0,k:'n',cap:1,sat:[],huff:0,went:0},{...p,i:0,fl:'#a8793c',ch:'#d9a65a'},{});g.restore();sign(g,r.x-1,r.y-17*s,s*.42,-.06,p)};

/* ---------- the ending. Every step waits for a touch, and one more touch is never needed twice */
let fin=null;const beginFinale=()=>{S.fin=1;fin={k:0,t:0,b:[],m:0};panel=null;sleeve.hidden=true;home.hidden=true;hand=null;fx=[];press=null;waiting=false;const A=[];for(let i=1;i<S.birds.length;i++){const b=S.birds[i],a=i*TAU/(S.birds.length-1);A.push({...b,a})}fin.b=A;S.R=88;S.dark=0;S.tilt=0;S.spinV=0;V.R=0;cam(1);say('The last chair is yours. Everybody comes back in.')};
const FW=[['MINE.',''],['RESERVED','since the very first evening'],['WHO COULD THAT BE?',''],['OONA','forty years of music, and never once a chair'],['NOBODY NEEDS A CHAIR','']];
const finTap=()=>{if(fin.t<.9)return;if(fin.k<4){fin.k++;fin.t=0;SND.tap();if(fin.k===1)SND.clap();if(fin.k===2)[60,67,72,76].forEach((n,i)=>bell(n,.12,i*.12,1.4));if(fin.k===3){SND.mine();addFx({k:'ring',x:0,y:0,r:60,d:.9})}if(fin.k===4){SND.win();SND.clap();fin.beat=0;fin.nn=0;addFx({k:'conf',x:0,y:0,n:46,r:Math.min(W,500)*.6,q:9,d:2.2})}say(FW[fin.k].join(', '))}else if(fin.t>2.5){fin=null;B.end=1;save();cutBand();showEnd(true,1)}};
const drawFinale=p=>{const f=fin,t=now,k=f.k,e=ease(f.t/.8),dance=k===4;room();g.setTransform(1,0,0,1,0,0);g.drawImage(bgc,0,0);g.setTransform(D,0,0,D,0,0);halo(g,p);g.drawImage(bgc,0,0,cv.width,Math.round((V.by+15)*D),0,0,W,Math.round((V.by+15)*D)/D);
 const bt=dance?f.t/.36:0;drawBand(g,W/2,V.by,V.s,p,S.band,{beat:bt,on:dance,breath:0,look:k===3?1-e:k===4?0:k>=1?1:0,shock:k===2,blow:dance&&Math.sin(bt)>-.4,gone:k>=3&&!(k===3&&f.t<.25),sub:dance?{k:S.me,hat:S.hat}:null});if(k<1)drawReserved(p);floorArt(g,p);
 const L=f.b.map((b,i)=>{const a=b.a+(dance?f.t*.25:0),r=S.R-(i&1?0:9)+(k<1?(1-ease(f.t/1.4))*70:0);return{y:Math.sin(a)*r*SQ,x:Math.cos(a)*r,b,i}});L.push({y:2,me:1,x:-15});if(k>=1)L.push({y:2.1,ch:1,x:15});L.sort((a,b)=>a.y-b.y);
 for(const o of L){if(o.b){const hop=dance?Math.abs(Math.sin(bt*Math.PI/2+o.i))*7:0;g.fillStyle=p.ink;g.globalAlpha=.22;ell(g,X(o.x),Y(o.y),8*V.z,2.6*V.z);g.globalAlpha=1;g.save();g.translate(X(o.x),Y(o.y)-hop*V.z);g.scale(V.z,V.z);if(dance)g.rotate(Math.sin(bt*Math.PI/2+o.i)*.13);drawBird(g,o.b.b,p,{col:p.cr[o.b.col],pose:dance?'run':'wait',p:dance?bt/4+o.i*.13:t*.5+o.b.gait,f:dance?(Math.floor(bt/4+o.i*.3)%2?1:-1):o.x>0?-1:1,riv:o.b.riv,wide:k>0&&k<4});g.restore();continue}
  g.save();if(o.me){g.translate(X(o.x),Y(o.y));g.scale(V.z*1.25,V.z*1.25);drawChair(g,{i:0,k:'n',cap:1,sat:[],huff:0,went:0},p,{});if(k<4){g.translate(0,-7.5);drawBird(g,S.me,p,{col:p.pop,me:1,pose:'sit',open:k>0,f:1,hat:S.hat})}g.restore();continue}
  const cx=k===1?mix(resv().x,X(o.x),e):X(o.x),cy=k===1?mix(resv().y,Y(o.y),e)-Math.sin(e*Math.PI)*60:Y(o.y);g.translate(cx,cy);const s=mix(k===1?V.s:V.z*1.25,V.z*1.25,e);g.scale(s,s);drawChair(g,{i:0,k:'n',cap:1,sat:[],huff:0,went:0},{...p,i:0,fl:'#a8793c',ch:'#d9a65a'},{});if(k>=3){const q=k===3?ease((f.t-.2)/.7):1;g.translate((1-q)*30/1,-7.5-(1-q)*60);g.scale(1.05,1.05);const big=S.band.bass==='bruno'?'goose':S.band.bass==='vera'?'flamingo':'heron';drawBird(g,'heron',p,{col:'#fff1c4',pose:q<1?'run':'sit',f:-1,p:t*2,bill:p.ac})}g.restore();if(k<3)sign(g,cx,cy-(k===2?46+Math.sin(t*2)*2:20)*s*1,k===2?clamp((W-30)/2/23,2,4.6*K)*ease(f.t/.5)*.62+.6:s*.42,-.05,p,k===2?'FOR WHOEVER STOOD LONGEST':0)}
 for(const f of fx)drawFx(g,f,p);const w=FW[k],yy=V.fb-14*K,mx=Math.min(W-28,520*K);const wa=ease((f.t-.35)/.5);if(wa>0){g.globalAlpha=wa;const sz=(k===2?34:40)*K;g.fillStyle=p.ink;g.fillRect(0,yy-sz*.75,W,sz*1.2+(w[1]?20*K:0));letters(g,w[0],W/2,yy-sz*.1,sz,k===4?[p.pop,p.pa,p.ac]:[p.pop],{max:mx,s:k+2,t:dance?t:0});if(w[1]){g.font='700 '+15*K+'px "Avenir Next","Trebuchet MS",system-ui,sans-serif';g.textAlign='center';g.fillStyle=p.pa;g.fillText(w[1],W/2,yy+sz*.62,mx)}g.globalAlpha=1}
 if(k<4&&f.t>2.2){const y=k===2?V.by-30*V.s:Y(0)-20*V.z;const x=k===2?W/2+44*V.s:k===0?resv().x:X(15);const c=((f.t-2.2)%1.5)/1.5,pr=c>.35&&c<.7?1:0;if(pr){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,k===0?V.by-20:y,(c-.35)*70+6,0,TAU);g.stroke()}drawHand(g,x+2,(k===0?V.by-20:y)+3,clamp(W/480,.75,1.05)*K,pr,p)}};
const tickFinale=dt=>{fin.t+=dt;if(fin.k===4&&ok()){const be=.36;while(fin.nn*be<fin.t+.16){const n=fin.nn++,at=n*be-fin.t;if(at>-.1){MUS.gain.setValueAtTime(1,AC.currentTime);playBeat({sng:77,phr:99,c:7,key:0,beat:be,teases:[]},Math.floor(n/8),n%8,at,S.band.horn,S.band.drums)}}}};

/* ---------- what is going on */
const KEY='fifty-birds-1',live=document.getElementById('live'),snd=document.getElementById('snd'),home=document.getElementById('home'),sleeve=document.getElementById('sleeve');
let S=null,B=null,waiting=true,attract=false,awake=true,panel=null,hand=null,press=null,runN=0,bumpN=0,raf=0,last=0,acc=0,speed=1,slowN=0,told0='';
const fresh=()=>({v:1,open:0,best:{},crumbs:0,birds:['sparrow'],bird:'sparrow',hats:['none'],hat:'none',mates:['oona','tick','fig'],band:{bass:'oona',drums:'tick',horn:'fig'},seen:{},mute:0,seed:1+Math.floor(Math.random()*1e6),plays:0,end:0,run:null,known:{},wins:0,deep:0,dare:{},ph:{},np:0,nh:''});
const mend=o=>{const f=fresh();if(!o||typeof o!=='object'||o.v!==1)return f;const num=(v,d,a,b)=>typeof v==='number'&&isFinite(v)?clamp(Math.floor(v),a,b):d;f.open=num(o.open,0,0,30);f.crumbs=num(o.crumbs,0,0,1e7);f.mute=o.mute?1:0;f.seed=num(o.seed,f.seed,1,1e9);f.plays=num(o.plays,0,0,1e7);f.end=o.end?1:0;f.wins=num(o.wins,0,0,1e7);f.deep=num(o.deep,0,0,99);
 const list=(a,all,must)=>[...new Set([...must,...(Array.isArray(a)?a.filter(k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(all,k)):[])])];f.birds=list(o.birds,BIRDS,['sparrow']);f.hats=list(o.hats,HATS,['none']);const all={...BAND.bass,...BAND.drums,...BAND.horn};f.mates=list(o.mates,all,f.mates);if(f.birds.includes(o.bird))f.bird=o.bird;if(f.hats.includes(o.hat))f.hat=o.hat;for(const k in f.band)if(o.band&&f.mates.includes(o.band[k])&&BAND[k][o.band[k]])f.band[k]=o.band[k];
 for(const k of['seen','known'])if(o[k]&&typeof o[k]==='object')for(const q in o[k])if(/^[a-z0-9]{1,14}$/.test(q))f[k][q]=1;if(o.best&&typeof o.best==='object')for(const q in o.best)if(/^\d{1,2}$/.test(q)&&+q<30)f.best[q]=num(o.best[q],50,1,50);
 if(o.dare&&typeof o.dare==='object')for(const q in o.dare)if(/^\d{1,2}$/.test(q)&&+q<30)f.dare[q]=1;if(o.ph&&typeof o.ph==='object')for(const q of PK){const a=o.ph[q];if(Array.isArray(a)&&PAL[a[0]]&&BIRDS[a[1]]&&HATS[a[2]])f.ph[q]=[a[0],a[1],a[2]]}f.np=o.np?1:0;if(f.hats.includes(o.nh)&&HATS[o.nh].club>=0)f.nh=o.nh;
 const r=o.run;if(r&&typeof r==='object'&&Array.isArray(r.keep)&&r.keep.length>1&&r.keep.every(n=>Number.isInteger(n)&&n>=0&&n<50)&&r.keep.includes(0)&&(typeof r.ev==='number'&&r.ev>=0&&(r.ev<=Math.min(29,f.open)||f.end&&r.ev>=100&&r.ev<2e11))&&r.round>0&&Number.isInteger(r.round)&&Number.isInteger(r.ev)&&r.round<evOf(r.ev).s.length)f.run={ev:r.ev,seed:num(r.seed,1,0,2e9),keep:[...new Set(r.keep)],round:r.round,crumbs:num(r.crumbs,0,0,9999),stool:r.stool?1:0,made:r.made?1:0,door:r.door?1:0,glow:typeof r.glow==='number'&&r.glow>=0&&r.glow<1?r.glow:0,swing:r.swing?1:0,log:{}};if(f.run&&r.log&&typeof r.log==='object')for(const k in r.log)if(/^[a-z_]{1,16}$/.test(k))f.run.log[k]=num(r.log[k],0,0,999);return f};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
const say=t=>{if(t!==told0){told0=t;live.textContent=t}};
const look=()=>{if(!S)return;const p=P();for(const e of[snd,home,sleeve]){for(const k of['bg','pa','ink','ac','pop'])e.style.setProperty('--'+k,p[k]);e.style.setProperty('--hi',p.hi||p.pa)}document.body.style.background=p.bg;snd.innerHTML='<svg style="fill:'+(p.hi||p.pa)+';stroke:'+(p.hi||p.pa)+'" viewBox="0 0 26 26" stroke-width="2" stroke-linecap="round"><path d="M3 10h4l6-5v16l-6-5H3z"/>'+(B.mute?'<path style="fill:none" d="M17 10l6 6M23 10l-6 6"/>':'<path style="fill:none" d="M17 9.5q3 3.500 0 7M20 6.500q6 6.500 0 13"/>')+'</svg>';snd.setAttribute('aria-pressed',B.mute?'true':'false')};
const setMute=v=>{B.mute=v?1:0;if(v)cutBand();if(OUT)OUT.gain.value=v?0:1.05;if(!v){wake();noteRound=''}look();save()};

const begin=(e,run)=>{runN++;const seed=run?run.seed:(B.seed=(B.seed*48271+7)%2147483647);S=setup(e,{seed,bird:B.bird,hat:B.hat,band:B.band,tour:!B.open&&e===0&&!B.best[0],...(run?{keep:run.keep,round:run.round,crumbs:run.crumbs,stool:run.stool,door:run.door,glow:run.glow,swing:run.swing,log:run.log}:{})});S.seed0=seed;if(run&&run.made)S.made=1;
 S.ev2.length=0;fx=[];from={};hand=null;press=null;V.R=0;lampA=0;shake=0;speed=1;gone=S.birds.filter(b=>b.i&&b.out);home.hidden=true;panel=null;sleeve.hidden=true;acc=0;for(const b of S.birds)if(b.riv)B.known[b.riv]=1;attract=S.tour&&!run;waiting=true;cam(1);look();say(`${S.e.n}. ${S.n} birds, ${S.seats} chairs.`)};
const strike=()=>{waiting=false;hand=null;last=0;if(attract){attract=false;settle();SND.start();for(let i=0;i<9;i++)addFx({k:'note',x:W/2+(i-4)*W*.09,y:V.by-20-(i%3)*18,q:i,d:1.1+i*.06})}};
/* the very first tune ends with a chair right in front of you */
const settle=()=>{const me=S.birds[0],w=me.w||walkV(S);S.pt=0;S.t=0;const end=me.a+S.len*walkV(S)*(me.ws||1)/S.R*.985;let b=null;for(const c of S.chairs){const x=Math.cos(end)*S.R,y=Math.sin(end)*S.R*SQ,d=hyp(c.x-x,c.y-y);if(!b||d<b.d)b={d,i:c.i}}S.gift1=b.i};

/* ---------- what the rules say happened */
let sits=0;const heard=()=>{const p=P(),E=S.ev2.splice(0);for(const e of E){const me=S.birds[0];switch(e.k){
 case'round':S.birds.forEach(b=>{b.sat0=undefined});if(S.num==='spin'||S.num==='dark'||S.num==='tilt')shout({spin:'ROUND IT GOES!',dark:'A FUSE BLEW!',tilt:'MIND THE SLOPE!'}[S.num],1.25);else if(S.num==='light')shout('SPOTLIGHT!',1.25);else if(S.num==='cat'){shout('A CAT!',1.25);SND.meow()}if(!S.out&&S.r>0){B.run={ev:S.ev,seed:S.seed,keep:alive(S).map(b=>b.i),round:S.r,crumbs:S.crumbs,stool:S.stool,made:S.made?1:0,door:S.door,glow:S.glow,swing:S.swing,log:{...S.log}};save()}hand=null;addFx({k:'word',s:e.seats===1?'ONE CHAIR':e.seats+' CHAIRS',x:0,y:0,up:20,z:e.seats===1?44:36,d:1.2,q:S.r+2});say(`${e.n} birds, ${e.seats} chairs.`);break;
 case'stop':fx=fx.filter(f=>f.k!=='word');cutBand();SND.stop();sits=0;hand=null;press&&(press.over=1);shake=.12;break;
 case'sit':if(e.i){SND.sit(sits++);addFx({k:'puff',x:e.x,y:e.y,n:4,r:8,d:.35})}else{SND.mine();shake=.25;B.seen.sit=1;hand=null;{const c=S.chairs[e.c];snap('first');if(!sits&&S.r>0)snap('ahead');if(S.dark)snap('dark');if(c.k==='sulk'&&c.went)snap('sulk');if(c.red&&S.birds.some(b=>!b.out&&b.riv==='red'))snap('red')}dareCheck();addFx({k:'puff',x:e.x,y:e.y,n:12,r:24,d:.6,c:p.pop});addFx({k:'ring',x:e.x,y:e.y,r:40,d:.55});if(!e.g&&S.lap!==S.r+1&&S.chairs[e.c].k!=='gift')addFx({k:'word',s:['MINE!','AH!','SEATED!','MINE!','HA!'][Math.floor(S.t*7)%5],x:e.x,y:e.y,up:46*V.z*.6,z:30,d:.9,c:p.pop,q:S.r})}break;
 case'beaten':if(!e.by&&S.birds[e.i].riv&&S.birds[e.i].riv!=='red'&&S.log['rob_'+S.birds[e.i].riv])snap(S.birds[e.i].riv);if(!e.i){SND.beaten();shake=.2;addFx({k:'word',s:S.birds[e.by].riv?RIVALS[S.birds[e.by].riv].n+'!':'TAKEN!',x:e.x,y:e.y,up:40,z:24,d:.8})}break;
 case'full':SND.full();break;case'go':SND.go();break;case'lean':SND.lean(e.n);if(e.n){B.seen.lean=1;hand=null}break;case'nag':SND.honk();addFx({k:'word',s:'MOVE ALONG!',x:e.x,y:e.y,up:44,z:20,d:1});break;
 case'hop':SND.hop();break;case'sulk':SND.sulk();if(!e.i)addFx({k:'word',s:['NO.','HMPH.','ASK NICELY.'][Math.floor(S.t*3)%3],x:e.x,y:e.y,up:40,z:22,d:.9});break;case'bump':SND.bump();shake=.12;break;
 case'pay':{bumpN=1;const n=Math.min(8,Math.ceil(e.n/2));for(let i=0;i<n;i++)addFx({k:'coin',x:e.x,y:e.y,q:i+1,d:.55+i*.05});SND.pay(e.n);if(e.why==='snack'&&S.brk.got===S.brk.it.length)snap('snacks');if(PHOTOS[e.why]&&e.why!=='fool')snap(e.why);if(e.why==='fool'&&S.fooled>1)snap('fool');if(e.why==='round')dareCheck();if(e.why==='cat'){SND.meow();SND.purr();addFx({k:'word',s:'PURRRR',x:e.x,y:e.y,up:66,z:30,d:1.2})}if(e.why==='gold'){SND.gold();addFx({k:'word',s:'GOLD!',x:e.x,y:e.y,up:60,z:34,d:1.1,c:'#ffd34d'});addFx({k:'conf',x:e.x,y:e.y,n:16,r:90,q:5,d:1})}else if(e.why==='feather'){SND.feather();addFx({k:'word',s:'BY A FEATHER!',x:e.x,y:e.y,up:74,z:26,d:1.2})}else if(e.why==='fool')addFx({k:'word',s:e.n>3?'FOOLED '+S.fooled+'!':'FOOLED!',x:e.x,y:e.y-30,up:90,z:24,d:1.2,c:p.pa});break}
 case'stool':SND.gold();addFx({k:'word',s:'A STOOL FOR YOU',x:e.x,y:e.y,up:40,z:24,d:1.4});break;case'out':if(e.i){gone.push(S.birds[e.i]);if(Math.random()<.2)SND.out()}break;
 case'swing':SND.swing();B.seen.light=1;hand=null;snap('swing');addFx({k:'ring',x:e.x,y:e.y,r:46,d:.6,c:'#fff6c8'});addFx({k:'word',s:'FULL SWING!',x:e.x,y:e.y,up:56,z:28,d:1.2,c:'#fff6c8'});dareCheck();break;
 case'dash':SND.whoosh();addFx({k:'puff',x:e.x,y:e.y,n:10,r:20,d:.5,c:'#fff6c8'});addFx({k:'word',s:'FLYING START!',x:e.x,y:e.y,up:50,z:22,d:.8,c:'#fff6c8'});break;case'turn':SND.turn();shout('ABOUT TURN!');break;case'waiter':shout('SERVICE!');SND.pop();break;case'lift':SND.hop();break;case'served':SND.gold();addFx({k:'ring',x:e.x,y:e.y,r:30,d:.5,c:'#ffd34d'});break;case'catmove':SND.hop();break;
 case'stare':if(!e.i){SND.meow();addFx({k:'word',s:'…',x:e.x,y:e.y,up:52,z:30,d:.5})}break;case'shoo':SND.meow();addFx({k:'puff',x:e.x,y:e.y,n:6,r:20,d:.5});break;case'gift':SND.rip();snap('gift');addFx({k:'conf',x:e.x,y:e.y,n:18,r:90,q:8,d:1});addFx({k:'word',s:e.s==='swing'?'FULL SWING!':'A PRESENT!',x:e.x,y:e.y,up:64,z:28,d:1.2});dareCheck();break;
 case'share':SND.pop();snap('share');if(S.birds[e.i].h==='pair')snap('pair');dareCheck();break;
 case'bonk':SND.bonk();shake=.2;break;case'in':SND.door();snap('door');addFx({k:'conf',x:0,y:0,n:26,r:130,q:7,d:1.3});addFx({k:'word',s:'BACK IN!',x:0,y:0,up:60,z:44,d:1.3,c:p.pop});hand=null;break;case'shut':outFor();break;
 case'made':setTimeout(()=>awake&&SND.made(),350);addFx({k:'conf',x:0,y:0,n:40,r:Math.min(W,420)*.5,q:3,d:1.7});addFx({k:'word',s:e.left===1?'THE LAST ONE!':'LAST '+e.left+'!',x:0,y:0,up:60,z:44,d:1.7,c:p.pop});break;
 case'lost':SND.lost();press=null;if(!e.again)outFor();else if(B.run){B.run.door=1;save()}addFx({k:'word',s:nth(e.place)+' PLACE',x:0,y:0,up:40,z:40,d:1.5});say(`Out. You came ${nth(e.place)}.`);break;
 case'cheer':SND.pop();addFx({k:'ring',x:e.x,y:e.y,r:22,d:.4});addFx({k:'word',s:'GO!',x:e.x,y:e.y,up:40,z:22,d:.6,c:p.pop});B.seen.cheer=1;hand=null;break;
 case'clear':for(const b of S.birds)if(!b.out)from[b.i]=[b.x,b.y];SND.clap();break;
 case'break':fx=fx.filter(f=>f.k!=='word');hand=null;SND.pop();addFx({k:'word',s:{snack:'SNACKS!',cups:'CAKE!',glass:'YOUR DRINK!',door:'THE BACK DOOR!'}[e.b],x:0,y:0,up:e.b==='snack'?30:e.b==='door'?150:120,z:38,d:1,c:p.pop});break;
 case'cup':if(e.ok){snap('cake');SND.gold();addFx({k:'conf',x:0,y:0,n:20,r:110,q:4,d:1.1})}else SND.full();break;case'glass':if(e.n>=9){snap('glass');SND.gold();addFx({k:'word',s:'CHEERS!',x:0,y:0,up:120,z:40,d:1,c:p.pop});addFx({k:'conf',x:0,y:0,n:18,r:100,q:6,d:1})}else if(e.n)SND.pop();else SND.beaten();B.seen.glass=1;break;
 case'end':finish();break}}};
const shout=(s,at=0)=>{addFx({k:'word',s,x:0,y:0,up:20,z:32,d:1.1,c:P().pop,q:s.length});if(at)fx[fx.length-1].t=-at};
/* out for good: nothing of the evening is left to come back to */
const outFor=()=>{B.run=null;save();speed=1;home.hidden=false};
const dareCheck=()=>{if(S.ev<30&&!S.tour&&dared(S)&&!B.dare[S.ev]){B.dare[S.ev]=1;S.newDare=1;bonus(25);const c=S.e.c;if([0,1,2,3].every(i=>B.dare[c*4+i])||c===7&&B.dare[28]&&B.dare[29]){const h=Object.keys(HATS).find(k=>HATS[k].club===c);if(!B.hats.includes(h)){B.hats.push(h);B.nh=h}}save();setTimeout(()=>{if(awake){SND.buy();addFx({k:'word',s:'DARE DONE!',x:0,y:0,up:96,z:32,d:1.5,c:P().pop});addFx({k:'conf',x:0,y:0,n:22,r:120,q:11,d:1.2})}},900)}};
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const finish=()=>{if(S.fin)return;S.fin=1;press=null;home.hidden=true;const g=goal(S),pl=S.won?1:S.place||S.best;B.run=null;B.plays++;B.crumbs+=S.crumbs;S.newOpen=0;if(S.ev<100){const old=B.best[S.ev];B.best[S.ev]=Math.min(old||50,pl);if(g&&S.ev===B.open&&B.open<30){B.open++;S.newOpen=1}}dareCheck();if(S.won){B.wins++;if(alive(S).length===1)snap('win');SND.win();SND.clap()}S.pl=pl;if(S.ev>=100&&S.won)B.deep=Math.min(99,(B.deep||0)+1);save();if(S.ev===29&&S.won){B.open=30;B.end=1;save();setTimeout(()=>{if(S.fin&&!panel&&!fin&&S.ev===29)beginFinale()},900);return}showEnd(g,pl)};

/* ---------- hands and keys */
const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const copy=()=>{const b=S.ev2;S.ev2=[];const s=JSON.stringify([S,{ph:B.ph,dare:B.dare,crumbs:B.crumbs,hats:B.hats,np:B.np,nh:B.nh,run:B.run}]);S.ev2=b;return s};
const down=(x,y,id)=>{wake();const was=waiting;if(fin){finTap();return}if(panel||S.fin)return;{const r=resv();if(!waiting&&hyp(r.x-x,r.y-12*V.s-y)<24*K){SND.full();addFx({k:'word',s:'RESERVED',x:IX(r.x),y:IY(V.ft+40),up:0,z:26,d:1.1});return}}if(waiting){strike();/* on the play sign, or before anything moved: only go on. A chair tapped beside the sign still counts */if(was&&(S.t<.05||hyp(x-W/2,y-Y(0))<46*K||S.ph==='break'||S.ph==='sat'||S.ph==='clear')){press={id,x,y,t:now,dead:1};return}}
 const me=S.birds[0];if(me.out&&S.ph!=='break'){let b=null;for(const o of S.birds)if(!o.out){const q=pos(o),d=hyp(X(q[0])-x,Y(q[1])-12*V.z-y);if(!b||d<b.d)b={d,i:o.i}}if(b&&b.d<70*K){act(S,'cheer',b.i);heard()}press=null;return}
 if(S.ph==='break'){press={id,x,y,t:now,snap:copy(),c:-1};breakTap(x,y);press&&(press.dead=1);return}
 press={id,x,y,t:now,snap:copy(),c:was&&S.ph==='walk'?-1:aim(S,IX(x),IY(y))};
 if(S.ph==='walk'){act(S,'hold',1);SND.hold()}
 else if(S.ph==='stop')chairTap(x,y)};
const chairTap=(x,y)=>{let c=aim(S,IX(x),IY(y));if(S.tour&&S.r===0&&S.gift1>=0&&(c<0||!free(S.chairs[c])))c=S.gift1;if(c>=0)act(S,'chair',c);heard()};
const up=(x,y)=>{const p=press;press=null;if(!p||p.dead||panel)return;if(S.hold)act(S,'hold',0);const dt=now-p.t,mv=Math.max(Math.abs(x-p.x),Math.abs(y-p.y));if(p.over){if(p.c>=0&&S.ph==='stop'&&mv<26&&S.birds[0].st==='stand')chairTap(p.x,p.y);return}if(S.ph==='walk'){if(dt<.22&&mv<14&&p.c>=0){act(S,'chair',p.c);heard()}else if(dt>.45)B.seen.hold=1}};
/* the finger was never ours: take back what it began, and wait */
const undo=stop=>{const p=press;press=null;if(p&&p.snap&&now-p.t<.26){const s0=S.seed0;const q=JSON.parse(p.snap);S=q[0];Object.assign(B,q[1]);gone=S.birds.filter(b=>b.i&&b.out);home.hidden=!S.birds[0].out||S.ph==='break'||S.ph==='sat'&&chance(S);S.seed0=s0;S.hold=false;fx=[];hand=null}else if(S&&S.hold)S.hold=false;if(stop&&!panel&&!S.fin){waiting=true;cutBand()}};
cv.addEventListener('pointerdown',e=>{if(e.button>0||press&&press.id!==e.pointerId)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const[x,y]=at(e);down(x,y,e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId||press.key)return;const[x,y]=at(e),dx=Math.abs(x-press.x),dy=Math.abs(y-press.y);if(now-press.t<.25&&dy>8&&dy>dx)undo(false)});
cv.addEventListener('pointerup',e=>{if(press&&press.id===e.pointerId){const[x,y]=at(e);up(x,y)}});cv.addEventListener('pointercancel',e=>{if(!press||press.id===e.pointerId)undo(true)});
addEventListener('contextmenu',e=>e.preventDefault());
/* in a break: space takes the nearest snack, stops the glass, or lifts the middle cover; left, down and right (or 1, 2, 3) choose a cover */
const keyBreak=n=>{const b=S.brk;if(waiting||!b)return;if(b.k==='cups'){const q=breakXY();breakTap(W/2+((n||2)-2)*q.gap,q.y)}else if(n)return;else if(b.k==='glass')breakTap(0,0);else{const f=b.it.find(f=>!f.s&&S.pt>f.t+.2&&S.pt<f.t+1.5);if(f)breakTap(X(f.x),Y(f.y)-8)}};
addEventListener('keydown',e=>{if(e.repeat||panel)return;const k=e.key;if(fin){if(k===' '||k==='Enter'){e.preventDefault();wake();finTap()}return}if(document.activeElement===snd||document.activeElement===home){if(k===' '||k==='Enter')return}if(k===' '||k==='Enter'){e.preventDefault();wake();if(waiting){strike();return}if(S.ph==='break'){keyBreak(0);return}if(S.ph==='walk'){act(S,'hold',1);press={id:'key',key:1,x:0,y:0,t:now,c:-1}}else if(S.ph==='stop'&&!S.birds[0].out){const c=S.chairs.filter(free).sort((a,b)=>cd(S.birds[0],a)-cd(S.birds[0],b))[0];if(c)act(S,'chair',S.gift1>=0&&S.r===0&&S.tour?S.gift1:c.i);heard()}}
 else if(S.ph==='break'&&/^(ArrowLeft|ArrowDown|ArrowRight|[123])$/.test(k)){e.preventDefault();keyBreak({ArrowLeft:1,ArrowDown:2,ArrowRight:3}[k]||+k)}
 else if(/^Arrow(Left|Right|Up|Down)$/.test(k)&&S.ph==='stop'&&!S.birds[0].out){e.preventDefault();const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k],m=S.birds[0];let b=null;for(const c of S.chairs)if(free(c)&&c.i!==m.to){const dx=c.x-m.x,dy=c.y-m.y,l=hyp(dx,dy)||1,s=(dx*d[0]+dy*d[1])/l;if(s>.3){const v=l*(2-s);if(!b||v<b.v)b={v,i:c.i}}}if(b){act(S,'chair',b.i);heard()}}
 else if(k==='m'||k==='M')setMute(!B.mute)});
addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&press&&press.key){press=null;act(S,'hold',0);B.seen.hold=1}});
snd.addEventListener('click',()=>setMute(!B.mute));home.addEventListener('click',()=>{SND.tap();if(!S.fin){S.ph='end';finish()}});

/* ---------- a drawn hand, when a new move is needed and nobody has made it */
const hints=()=>{const me=S.birds[0];if(panel||me.out&&S.ph!=='break'&&(B.seen.cheer||S.ph==='sat'||chance(S)))return hand=null;if(attract){if(!hand&&now>1.3)hand={k:'tap',t0:now,x:()=>X(0),y:()=>Y(0)+10};return}
 if(waiting){hand=null;return}
 if(me.out&&S.ph!=='break'){if(!hand&&S.r>me.out-1){const b=S.birds.filter(b=>!b.out)[0];if(b)hand={k:'tap',t0:now+.5,x:()=>X(b.x),y:()=>Y(b.y)-8*V.z}}return}
 if(S.ph==='stop'&&!B.seen.sit&&me.st==='stand'){if(!hand&&S.pt>.55){const c=S.gift1>=0&&S.r===0&&S.tour?S.chairs[S.gift1]:S.chairs.filter(free).sort((a,b)=>cd(me,a)-cd(me,b))[0];if(!c)return;hand={k:'tap',t0:now-.3,x:()=>X(c.x),y:()=>Y(c.y)-6*V.z}}return}
 if(S.ph==='break'){if(S.brk.k==='door'){if(!B.seen.door&&!hand&&S.pt>1)hand={k:'tap',t0:now-.2,x:()=>W/2+30,y:()=>V.fb-70*K};if(S.brk.done||S.brk.hit>0){hand=null;B.seen.door=1}return}if(S.brk.k==='glass'&&!B.seen.glass&&!hand&&S.pt>1.6)hand={k:'tap',t0:now,x:()=>W/2+40,y:()=>breakXY().y-60};if(S.brk.k==='snack'&&S.brk.got===0&&!hand&&S.pt>1.2){const f=S.brk.it.find(f=>S.pt>f.t+.3&&S.pt<f.t+.6);if(f)hand={k:'tap',t0:now-.35,x:()=>X(f.x),y:()=>Y(f.y)-8}}else if(hand&&S.brk.k==='snack'&&now-hand.t0>1.6||S.brk.done)hand=null;return}
 if(S.ph==='walk'&&S.ev<30&&DARES[S.ev].k==='fool'&&!B.seen.lean&&!S.sp){if(!hand&&S.pt>1.4&&S.len-S.pt>1.6){let b=null;for(const c of S.chairs){let n=0;for(const o of S.birds)if(!o.out&&o.i&&hyp(o.x-c.x,o.y-c.y)<70)n++;if(!b||n>b.n)b={n,c}}if(b)hand={k:'tap',t0:now,x:()=>X(b.c.x),y:()=>Y(b.c.y)-8*V.z}}else if(S.len-S.pt<1)hand=null;return}
 if(S.ph==='walk'&&S.sp&&!B.seen.light){const on=S.sp.on&&S.glow>.02;if(on&&!hand&&!S.hold)hand={k:'hold',t0:now};else if(hand&&(S.hold||!on))hand=null;return}
 if(S.ph==='walk'&&!B.seen.hold&&S.tour&&S.r===1){let x=0,y=0;for(const c of S.chairs){x+=c.x;y+=c.y}const a=Math.atan2(y/SQ,x);let d=((me.a-a)%TAU+TAU*1.5)%TAU-Math.PI;const near=Math.abs(d)<.5&&S.pt>1;if(near&&!hand&&!S.hold)hand={k:'hold',t0:now};else if(hand&&(S.hold||Math.abs(d)>1.1))hand=null;return}
 if(S.ph==='stop'&&me.st!=='stand'||S.ph==='sat')hand=null};

/* ---------- the clock */
const tick=dt=>{now+=dt;if(fin)tickFinale(dt);for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<f.d);shake=Math.max(0,shake-dt);if(bumpN>0)bumpN-=dt*3;
 if(attract){const me=S.birds;acc+=dt;while(acc>=DT){acc-=DT;if(S.pt>S.beat*4)S.pt-=S.beat*4;step(S)}S.ev2.length=0}
 else if(!waiting&&!S.fin){let q=dt*speed*(S.birds[0].out&&S.ph!=='sat'&&S.ph!=='break'?1.7:1);if(S.birds[0].out===S.r+1&&S.ph==='sat')q=dt*.8;acc+=q;let n=0;while(acc>=DT&&n++<40){acc-=DT;step(S);if(S.ev2.length)heard();if(S.fin)break}if(!S.fin)band(S)}
 cam(S.ph==='walk'?Math.min(1,dt*7):0);hints()};
const frame=t=>{raf=0;if(!awake)return;raf=requestAnimationFrame(frame);const d=last?Math.min(.05,(t-last)/1000):1/60;if(last&&t-last>30&&!waiting){if(++slowN>50&&quality>.6){quality=.6;slowN=0;fit()}}else slowN=Math.max(0,slowN-.3);last=t;tick(d);draw()};
const pause=()=>{awake=false;if(raf)cancelAnimationFrame(raf);raf=0;last=0;undo(true);cutBand();save();try{if(AC)AC.suspend()}catch(e){}};
const resume=()=>{if(awake&&raf)return;awake=true;last=0;try{if(AC&&!B.mute)AC.resume()}catch(e){}if(!raf)raf=requestAnimationFrame(frame)};
const told=()=>fin?'The ending.':!panel&&S.ph==='break'&&S.brk.k==='door'?`${S.e.n}, at ${CLUBS[S.c].n}. Out, and at the back door: ${S.brk.in?'in again!':S.brk.left+' tries to step in between the wings.'}`:panel?`Between evenings: ${B.open} of 30 opened, ${B.crumbs} crumbs, ${Object.keys(B.dare).length} of 30 dares, ${Object.keys(B.ph).length} of 24 photographs.`:`${S.e.n}, at ${CLUBS[S.c].n}. ${S.n} birds and ${S.seats} chairs. ${S.birds[0].out?'Out, at the bar.':S.ph==='walk'?'The band plays.':'The music has stopped.'}${S.ev<30&&!S.tour&&!S.birds[0].out?` The dare: ${DARES[S.ev].t}${B.dare[S.ev]?', done':''}.`:''}${waiting?' Waiting for a touch.':''}`;
addEventListener('resize',()=>{fit();draw()});document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);
try{B=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){B=fresh()}

/* ---------- between evenings: the back of the record sleeve */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=el('button',c,x);b.addEventListener('click',()=>{wake();f()});return b};
const pic=(w,h,f)=>{const c=document.createElement('canvas'),d=Math.min(2,window.devicePixelRatio||1)*(desk?K*1.15:1);c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(d,d);f(g,w,h);return c};
const show=(name,...kids)=>{panel=name;hand=null;press=null;sleeve.hidden=false;sleeve.style.paddingTop=IT+50+'px';sleeve.style.paddingBottom=IB+14+'px';const c=el('div','card');c.append(...kids);sleeve.replaceChildren(c);const q=c.lastElementChild,r=Math.max(c.offsetHeight,q.offsetTop+q.offsetHeight+12),m=H-IT-IB-64;const z=desk?K*1.15:1;c.style.zoom=r*z>m?m/r:z};
const canBuy=()=>{const q=(o,own)=>Object.keys(o).some(k=>!own.includes(k)&&o[k].cost<=B.crumbs);return{b:q(BIRDS,B.birds),h:q(HATS,B.hats)||B.nh,m:q(BAND.bass,B.mates)||q(BAND.drums,B.mates)||q(BAND.horn,B.mates)}};
const tabs=()=>{const t=el('div','tabs'),c=canBuy();for(const[n,f,w]of[['Birds',()=>birds(0),c.b],['Hats',()=>hats(0),c.h],['Band',bandPage,c.m],['Clubs',()=>clubs(Math.min(7,Math.floor(Math.min(B.open,29)/4))),0],['Wall',()=>wall(0),B.np]])t.append(btn(w?'new':'',n,()=>{SND.tap();f()}));return t};
const title=(s,w=250,z=30)=>pic(w,44,(g,w,h)=>letters(g,s,0,h/2,z,[P().ink],{al:'l',max:w,s:s.length}));
const head=(s,page,n,go)=>{const h=el('div','head');h.append(title(s,Math.min(W*.94,420)-24-(n>1?160:56)));const r=el('div');r.style.cssText='display:flex;gap:6px';if(n>1){const a=btn('','‹',()=>{SND.tap();go(page-1)}),b=btn('','›',()=>{SND.tap();go(page+1)});a.setAttribute('aria-label','Back');b.setAttribute('aria-label','More');a.disabled=page<=0;b.disabled=page>=n-1;r.append(a,b)}const x=btn('','✕',()=>{SND.tap();showEnd(...lastEnd)});x.setAttribute('aria-label','Close');r.append(x);h.append(r);turn=n>1?d=>{const q=page+d;if(q>=0&&q<n){SND.tap();go(q)}}:null;return h};
let turn=null,lastEnd=[0,50],sx=null;sleeve.addEventListener('pointerdown',e=>{sx=[e.clientX,e.clientY]});sleeve.addEventListener('pointerup',e=>{if(sx&&turn){const dx=e.clientX-sx[0];if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.clientY-sx[1])*1.5)turn(dx<0?1:-1)}sx=null});sleeve.addEventListener('pointercancel',()=>{sx=null});
const showEnd=(g,pl)=>{lastEnd=[g,pl];turn=null;const p=P(),w=Math.min(W*.94,420)-24,h=clamp((H-IT-IB)*.36-(H-IT-IB<520?34:0),112,250),nx=Math.min(29,B.open),won=S.won;
 const c=pic(w,h,(q)=>{q.fillStyle=g?p.fl:p.bg;q.fillRect(0,0,w,h);q.fillStyle=g?p.fl2:p.bg2;ell(q,w*.72,h*.6,h*.62,h*.62);q.fillStyle=g?p.fl:p.bg;ell(q,w*.72,h*.6,h*.44,h*.44);q.save();q.translate(w*.72,h*.93);const k=h/66;q.scale(k,k);if(won){drawChair(q,{i:0,k:'n',cap:1,sat:[],huff:0,went:0},p,{});q.translate(0,-7.5)}drawBird(q,B.bird,p,{col:p.pop,me:1,pose:won?'sit':g?'wait':'sad',p:.2,f:-1,hat:B.hat});q.restore();const sc=g?p.pa:p.pa;const many=won?alive(S).length:1;letters(q,many>1?'LAST '+many:nth(pl).toUpperCase(),14,h*.36,h*.42,[sc],{al:'l',max:w*.52,s:pl});letters(q,won?(many>1?'STILL SITTING':'THE LAST CHAIR'):'OF '+(S.e.s[0]+1)+' BIRDS',15,h*.67,h*.115,[p.pop],{al:'l',max:w*.46,s:4});if(S.newDare||S.ev<30&&B.dare[S.ev]&&dared(S))gem(q,w-16,16,9,p.pop,p.pa);if(total()){crumb(q,24,h*.86,p);letters(q,'+'+total(),38,h*.86,h*.12,[p.pa],{al:'l',s:2})}});
 const again=S.ev<nx&&S.ev<30,go=e=>{SND.tap();start(e)},list=[c];const after=B.end&&(S.ev>=100||S.ev===29),main=btn('big',after?'A shuffled evening':!g?'Again':'Next evening',()=>go(after?shuffled():!g?S.ev:nx));list.push(B.nh?prize():talk(g),main);if(g&&again&&!won)list.push(btn('it','',()=>go(S.ev)));if(g&&again&&!won){const b=list[3];b.style.cssText='height:46px;align-items:center;justify-content:center;font-weight:800';b.textContent='This one again'}
 list.push(tabs());const s=el('div','head');s.style.height='22px';const q=pic(110,22,q=>{crumb(q,9,11,p);q.fillStyle=p.ink;q.font='800 16px '+FONT;q.textBaseline='middle';q.fillText(B.crumbs,22,12)});q.setAttribute('role','img');q.setAttribute('aria-label',B.crumbs+' crumbs');s.append(q,el('span','',B.end?`${Object.keys(B.dare).length} of 30 dares`:`${B.open} of 30 evenings`));list.push(s);show('end',...list)};
const shuffled=()=>{B.seed=(B.seed*48271+7)%2147483647;return(B.seed%1e6+1)*100+B.deep};
/* a hat for all the dares of a club */
const prize=()=>{const k=B.nh,z=el('div','prize'),w=el('div');w.append(el('b','','A hat from '+CLUBS[HATS[k].club].n+'!'),el('span','',HATS[k].n+': '+HATS[k].say));z.append(pic(54,46,g=>{g.translate(26,64);g.scale(2,2);drawBird(g,'sparrow',P(),{col:'#f7bd25',me:1,pose:'sit',open:1,hat:k})}),w);return z};
/* one of the regulars has something to say */
const talk=g=>{const L=g&&S.newOpen&&S.ev<30&&LINES[S.ev][1]?LINES[S.ev]:g?LINES[(B.plays*7)%clamp(B.open,1,28)]:SORRY[B.plays%SORRY.length],p=P(),d=el('div','talk'),k=RIVALS[L[0]].b,q=LOOK[k];d.append(pic(52,46,(g,w,h)=>{g.beginPath();g.rect(0,0,w,h);g.clip();g.fillStyle=p.hi?p.fl:p.bg2;g.fillRect(0,0,w,h);g.translate(w*.38,h*.62+(q.leg+q.b[1]*1.2+q.nk+q.hd*.5)*1.9);g.scale(1.9,1.9);drawBird(g,k,p,{col:p.hi?p.pa:tint(p.bg,p.pa,.55),pose:'wait',p:0,riv:L[0],nap:L[0]==='doze'})}));const w=el('div');w.append(el('b','',RIVALS[L[0]].n),el('span','',L[1]));d.append(w);return d};
const start=e=>{begin(e);strike()};
const shop=(all,own,key,k,o)=>{const has=own.includes(k),on=B[key]===k,b=btn('it'+(on?' on':'')+(has?'':' dim'),'',()=>{if(has){B[key]=k;SND.pop()}else if(all[k].club>=0){SND.no();clubs(all[k].club);return}else if(B.crumbs>=all[k].cost){B.crumbs-=all[k].cost;own.push(k);B[key]=k;SND.buy()}else{SND.no();return}save();o()});return{b,has,on}};
const birds=page=>{const p=P(),ks=Object.keys(BIRDS),n=Math.ceil(ks.length/4);page=clamp(page,0,n-1);const gr=el('div','grid');for(const k of ks.slice(page*4,page*4+4)){const{b,has,on}=shop(BIRDS,B.birds,'bird',k,()=>birds(page)),L=LOOK[k];b.append(pic(130,78,(q,w,h)=>{q.translate(L.tl==='train'?w*.62:w*.5,h-4);const s=Math.min(1.75,66/(L.leg+L.nk+L.b[1]*1.4+L.hd*2));q.scale(s,s);drawBird(q,k,p,{col:has?p.pop===PAL[4].pop?'#f2b632':'#f7bd25':tint(p.pa,p.ink,.45),me:has,pose:'wait',p:0,hat:on?B.hat:null})}),el('b','',BIRDS[k].n),el('span','',BIRDS[k].gift));if(!has)b.append(el('i','',BIRDS[k].cost));gr.append(b)}show('birds',head('Birds',page,n,birds),gr,purse())};
const purse=()=>pic(140,20,q=>{crumb(q,9,10,P());q.fillStyle=P().ink;q.font='800 16px '+FONT;q.textBaseline='middle';q.fillText(B.crumbs,22,11)});
const hats=page=>{const p=P(),ks=Object.keys(HATS);page=clamp(page,0,3);if(page>1&&B.nh){B.nh='';save()}const gr=el('div','grid');for(const k of ks.slice(page*4,page*4+4)){const{b,has}=shop(HATS,B.hats,'hat',k,()=>hats(page));b.append(pic(130,66,(q,w,h)=>{q.translate(w*.46,h+12);q.scale(2.3,2.3);drawBird(q,B.bird==='sparrow'||LOOK[B.bird].leg<8&&LOOK[B.bird].nk<6?B.bird:'sparrow',p,{col:'#f7bd25',me:1,pose:'sit',open:1,hat:k})}),el('b','',HATS[k].n),el('span','',HATS[k].say||'Just feathers'));if(!has){if(HATS[k].club>=0){const c=HATS[k].club;b.append(gems(c))}else b.append(el('i','',HATS[k].cost))};gr.append(b)}show('hats',head('Hats',page,4,hats),gr,purse())};
/* the dares of a club, done and not done */
const dareIds=c=>EVENINGS.map((e,i)=>i).filter(i=>EVENINGS[i].c===c),gems=c=>{const L=dareIds(c),x=pic(L.length*15+2,16,g=>L.forEach((i,j)=>gem(g,8+j*15,8,6,B.dare[i]?P().ac:null,P().ink)));x.style.cssText+=';position:absolute;right:6px;top:6px;width:'+(L.length*15+2)+'px';return x};
const wall=page=>{B.np=0;save();const per=H-IT-IB<620?4:6,n=PK.length/per;page=clamp(page,0,n-1);const gr=el('div','pics');for(const k of PK.slice(page*per,page*per+per)){const q=B.ph[k],f=el('figure',q?'':'dim');f.append(pic(168,124,(g,w,h)=>{if(q)photo(g,w,h,k,q);else{g.fillStyle=tint(P().pa,P().ink,.1);g.fillRect(0,0,w,h);letters(g,'?',w/2,h/2,46,[tint(P().pa,P().ink,.3)],{s:k.length})}}),el('figcaption','',PHOTOS[k].n));gr.append(f)}show('wall',head('The wall',page,n,wall),gr,el('div','say',Object.keys(B.ph).length+' of '+PK.length+' photographs'))};
const bandPage=(said)=>{const p=P(),out=[head('Band',0,1)],note=el('div','say',said||'Whoever plays changes how it is played.');for(const r in BAND){const w=el('div','row3');for(const k in BAND[r]){const m=BAND[r][k],has=B.mates.includes(k),on=B.band[r]===k,b=btn('it'+(on?' on':'')+(has?'':' dim'),'',()=>{if(!has){if(B.crumbs<m.cost){SND.no();note.textContent=m.n+': '+m.say+'.';return}B.crumbs-=m.cost;B.mates.push(k);SND.buy()}else SND.pop();B.band[r]=k;save();bandPage(m.n+': '+m.say+'.')});const kind={oona:'heron',bruno:'goose',vera:'flamingo',tick:'penguin',moss:'owl',zip:'hummingbird',fig:'toucan',lola:'parrot',gus:'pigeon'}[k],L=LOOK[kind];b.append(pic(80,56,(q,w,h)=>{q.translate(w*.5,h-2);const s=Math.min(1.5,48/(L.leg+L.nk+L.b[1]*1.4+L.hd*2));q.scale(s,s);drawBird(q,kind,p,{col:has?p.bg===PAL[1].bg?p.cr[0]:p.bg:tint(p.pa,p.ink,.4),pose:'wait',p:0,open:1,wide:1})}),el('b','',m.n));if(!has)b.append(el('i','',m.cost));w.append(b)}out.push(w)}show('band',...out,note,purse())};
const clubs=page=>{page=clamp(page,0,7);const c=CLUBS[page],l=el('div','list');EVENINGS.forEach((e,i)=>{if(e.c!==page)return;const b=btn('ev','',()=>{SND.tap();start(i)}),d=el('div');d.append(el('span','',i<=B.open?e.n:'Not yet'),el('small','',i<=B.open?(e.s[0]+1)+' birds. Be one of the last '+(e.g>1?e.g:'one'):''));if(i<=B.open){const q=el('div','d');q.append(pic(14,14,g=>gem(g,7,7,5.5,B.dare[i]?P().ac:null,P().ink)),el('span','',DARES[i].t));d.append(q)}b.append(el('em','',i+1),d,el('b','',B.best[i]?B.best[i]===1&&e.s[e.s.length-1]>1?'Last '+e.s[e.s.length-1]:nth(B.best[i]):''));b.disabled=i>B.open;l.append(b)});const hk=Object.keys(HATS).find(k=>HATS[k].club===page),own=B.hats.includes(hk),z=el('div','prize'),p=P(),w=el('div');w.append(el('b','',HATS[hk].n),el('span','',own?'Yours. '+HATS[hk].say:'For all '+dareIds(page).length+' dares here'));z.append(pic(54,46,g=>{g.translate(26,64);g.scale(2,2);drawBird(g,'sparrow',p,{col:own?'#f7bd25':tint(p.pa,p.ink,.35),me:own,pose:'sit',open:1,hat:hk})}),w);l.append(z);show('clubs',head(page<=Math.floor(Math.min(29,B.open)/4)?c.n:'Shut for now',page,8,clubs),l)};

fit();begin(B.run?B.run.ev:B.end?shuffled():Math.min(29,B.open),B.run);fit();resume();


/* own.js */
let aside=null,turnN=0,mine=null;const NIGHTS=[0,3,2,4,16,1,12];
// Fifty Birds, Forty-Nine Chairs: what the feed needs to know (see shared/page.js).
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // only taps and holds: a flick anywhere changes games at any moment
 rest:()=>panel?48:0,
 tell:told,
 // one evening after the other, with short tunes. It feints, dawdles in the spotlight and near a good chair, and sits down in time
 show:{
  start(){aside=B;B=fresh();B.mute=aside.mute;B.open=29;for(const k of ['sit','hold','lean','light','glass','door','cheer'])B.seen[k]=1;for(const k of PK)B.ph[k]=[0,'sparrow','none'];for(let i=0;i<30;i++)B.dare[i]=1;turnN=0;this.next()},
  next(){begin(NIGHTS[turnN++%NIGHTS.length]);mine={r:-1,f:0,t:0};strike()},
  // the best chair: near, and nobody quicker on the way to it
  chair(){const me=S.birds[0];let m=null;for(const c of S.chairs)if(free(c)&&!c.up){const d=cd(me,c)/me.spd;let s=d+(c.i===S.cat?.5:0)+(c.k==='hop'||c.k==='sulk'?.6:0)-(c.k==='gold'||c.k==='gift'?.12:0);
    for(const o of S.birds)if(o.i&&!o.out&&cd(o,c)/o.spd<d)s+=o.st==='run'&&o.to===c.i?.6:S.ph==='stop'&&o.st==='stand'?.06:.02;if(!m||s<m.s)m={s,i:c.i}}return m},
  step(){if(fin||panel||S.fin)return this.next();if(waiting)strike();const me=S.birds[0],b=S.brk;
   if(S.ph==='sat'){if(S.pt>1.3&&(S.r>=S.e.s.length-1||alive(S).length<2||me.out&&!chance(S)))this.next();return}
   if(mine.r!==S.r){mine={r:S.r,f:0,t:0};const n=Math.min(S.phr,/light|turn|cat|waiter/.test(S.num)?2:1);S.phr=n;S.len=n*8*S.beat;S.teases.length=n-1}
   if(S.ph==='walk'){const left=S.len-S.pt;if(!mine.f&&S.r%2===0&&S.pt>1&&left>1.4){mine.f=1;let m=null;for(const c of S.chairs)if(cd(me,c)>40){const n=S.birds.filter(o=>o.i&&!o.out&&cd(o,c)<80).length;if(!m||n>m.n)m={n,i:c.i}}if(m)act(S,'chair',m.i)}
    const c=left<1.5&&this.chair();act(S,'hold',S.sp&&!S.sp.gone&&!S.swing&&S.sp.on||c&&c.s<.45)}
   else if(S.ph==='stop'){if(me.out||me.st==='sit'||S.pt<.18)return;const t=S.chairs[me.to];if(t&&free(t)&&S.t-mine.t<.35)return;const c=this.chair();if(c){mine.t=S.t;if(c.i!==me.to)act(S,'chair',c.i)}}
   else if(S.ph==='break'&&b&&!b.done){if(b.k==='door'){if(wingAt(b)>WING+.12)breakTap(0,0)}else if(b.k==='glass'){if(S.pt>1&&Math.abs(b.pos-.5)<.05)breakTap(0,0)}
    else if(b.k==='cups'){if(S.pt>b.t0+b.moves.length*b.step+.35){const q=breakXY();breakTap(W/2+(Math.round(cupAt(b,b.cake,S.pt)[0])-1)*q.gap,q.y)}}
    else{const f=b.it.find(f=>!f.s&&S.pt>f.t+.45&&S.pt<f.t+1.4);if(f)breakTap(X(f.x),Y(f.y)-8)}}},
  // the band strikes up at once: the first evening for somebody new, and where they were for anybody else
  end(){B=aside;aside=mine=null;begin(B.run?B.run.ev:B.end?shuffled():Math.min(29,B.open),B.run);strike();wake()}
 }
});

})();
