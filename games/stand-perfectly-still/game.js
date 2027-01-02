/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM: the rules. No page, no clock, no drawing: runs alone in Node. */
const TH=[.5,1.4,2.8,4.8,7.4,10.4],VAL=[2,5,10,18,30,48],COMBO=[0,1,1.5,2.1,2.8,3.6,4,4.3],STALE=[1,.74,.54,.4],NEED=[.26,.55,1];
const ODDS={fit:14,sure:9};/* one show in 14 sets off a fit of the hiccups, and never more than 9 shows without one */
/* everybody in the row. tag: what kind of joke. t: their five tricks */
const FOLK={
 me:{n:'You',tag:'face',t:['One eyebrow','Crossed eyes','The long tongue','Ears like doors','The Unspeakable Face','The King, to the life'],help:'Your own face pays more, but you must hold it while they look.'},
 pim:{n:'Pim',tag:'ink',t:['A curly moustache','Ink spectacles','Clown cheeks','A beard to the floor','A whole other face','A moustache with swings'],help:'Holds still for ink. His tricks go faster.'},
 grigg:{n:'Old Grigg',tag:'hat',t:['A paper boat','A teapot','A flowerpot','Five hats at once','A chimney, lit','The palace, lights on'],help:'Has a hat under his hat. Taken away, some of it stays.'},
 dot:{n:'Dot',tag:'bird',t:['One feather','An egg','A nest','A whole goose','The goose has a crown','The ostrich'],help:'Birds notice things. You get a longer warning.'},
 bram:{n:'Bram',tag:'food',t:['A cherry on the nose','Sausage earrings','A pie for a hat','A jelly, wobbling','A wedding cake','Sunday dinner'],help:'Smells of dinner. Whoever comes to look, eats instead.'},
 loft:{n:'Lofty',tag:'dress',t:['A pink bow','A bigger collar','A feather scarf','A bonnet','The bride','The peacock'],help:'Wide enough to hide behind. You may be slower to let go.'},
 fen:{n:'Fenn',tag:'plant',t:['A sprout','A daisy','A sunflower','A hedge, cut like a hen','An apple tree','The jungle'],help:'Once planted, it goes on growing by itself.'},
 hush:{n:'Hush',tag:'noise',t:['A tin whistle','Hiccup bubbles','A motor horn','Bagpipes','A one-man band','The church organ'],help:'Makes a racket. Counts as two when you show him.'},
 twill:{n:'Twill',tag:'air',t:['A propeller','A balloon','Nine balloons','A kite with a cat','The moon on a string','A ship, sailing'],help:'If he is taken away, he floats up past the King. That counts too.'}
};
const CREW=['pim','grigg','dot','bram','loft','fen','hush','twill'],JOIN={loft:1,fen:2,hush:3,twill:4};/* the day they join */
const TAGS={face:'Faces',ink:'Ink',hat:'Hats',bird:'Birds',food:'Food',dress:'Dressing up',plant:'Plants',noise:'Noise',air:'Up in the air'};
/* two that are better together. Both must have three pips or more */
const DUOS=[['dot','fen','Nesting season'],['dot','bram','Sitting on breakfast'],['pim','loft','A lady of mystery'],['grigg','bram','Tea is served'],['hush','dot','The goose choir'],['twill','grigg','Hats off, and away'],['fen','grigg','The tallest pot'],['loft','bram','The wedding'],['hush','loft','The first dance'],['twill','dot','How geese are posted'],['pim','me','Spot the difference'],['me','hush','The opera'],['fen','bram','Fruit salad'],['twill','fen','A tree house'],['pim','grigg','A distinguished visitor'],['hush','twill','Music of the spheres']];
const SLEEVE=[
 ['long','Long sleeves','Every trick goes 15% faster.'],['soft','Soft gloves','You can be a moment later when you let go.'],['wax','A spare candle','15 seconds more before the bell.'],['cough','A better cough','Two or more shown together are worth 15% more.'],
 ['glue','A pot of glue','The first trick they would take away stays on.'],['who','"It was him"','The first time you are caught, someone else gets the drill.'],['old','An old joke book','The King forgets a joke twice as fast.'],['gold','Gold thread','A brave freeze is worth double, not half as much again.'],
 ['early','An early start','All four begin with one pip.'],['nose','A bold elbow','Tricks right under a nose go faster still.'],['face','A straight face','Holding a pose is much easier.'],['more','Encore','A trick with four pips or more leaves one behind.']];
const DAYS=[
 {n:'The throne room',w:'The Captain',who:'cap',feat:'the corner of his mouth moved'},
 {n:'The hunting hall',w:'The hound',who:'dog',feat:'he coughed, but it was not a cough'},
 {n:'The long balcony',w:'The Ambassador',who:'lens',feat:'he snorted'},
 {n:'The picture gallery',w:'The painter',who:'art',feat:'his crown went crooked'},
 {n:'The hall of mirrors',w:'The twins',who:'twin',feat:'his shoulders shook'},
 {n:'The clock hall, at night',w:'His mother',who:'gran',feat:'he squeaked'},
 {n:'The birthday',w:'Everybody',who:'all',feat:'he laughed'}];
/* what the watchers can be dressed in hangs on the wall: one picture for each of them and each of the eight in the row */
const WHO=['cap','dog','lens','art','twin','gran'],WHON={cap:'The Captain',dog:'The hound',lens:'The Ambassador',art:'The painter',twin:'The twins',gran:'His mother'};
/* what comes flying by, and from which scene */
const FLY={gift:1,candle:2,pie:3,goose:5};
/* feast days come round in this order, each with something odd about it */
const FEASTS=[['geese','The feast of geese','Brenda has brought her sisters.'],['quick','The quick supper','Everything goes faster. Everybody, too.'],['pies','The pie fair','Help yourself.'],['night','The long night','Nobody can see very much.'],['faces','The feast of faces','Your own face is worth three.'],['chairs','Musical chairs','Nobody stays where he was.'],['start','The leftovers','The row is dressed already.'],['sleepy','The sleepy feast','He nods off. Wake him with three.']];
/* hearts, and what the King wears on his head for them */
const CROWNS=[['The crown',0],['A tea cosy',9],['A saucepan',18],['A party hat',27],['The big wig',36],['A nest, in use',45],['A cake',54],['The sun itself',63]];
const MEDAL=[1200,2200,3500];
/* w: who watches, lv: how sharp they are, time, goal, mods, dare */
const D=(k,n=1)=>({k,n});
const SCENES=[
 [['cap'],0,80,120,[],null],[['cap'],1,95,260,[],D('combo',2)],[['cap'],2,105,400,['fancy'],D('bold',2)],
 [['dog'],1,105,340,[],D('combo',3)],[['dog'],2,110,400,['fancy'],D('stage',4)],[['dog'],3,115,400,['dark'],D('clean')],
 [['lens'],1,110,280,[],D('duo',1)],[['lens'],2,115,300,['fancy'],D('face',2)],[['lens'],3,120,270,['nod'],D('combo',4)],
 [['art'],1,110,480,[],D('stage',5)],[['art'],2,115,500,['fancy'],D('bold',4)],[['art'],3,120,460,['swap'],D('duo',2)],
 [['twin'],1,115,420,[],D('clean')],[['twin'],2,120,500,['fancy','dark'],D('combo',5)],[['twin'],3,125,500,['nod'],D('five',2)],
 [['gran'],1,115,800,[],D('face',3)],[['gran'],2,120,860,['fancy'],D('duo',3)],[['gran'],3,125,840,['swap'],D('clean')],
 [['lens','cap'],2,125,215,['fancy'],D('combo',4)],[['art','dog'],2,125,200,['dark'],D('duo',3)],[['cap','gran'],4,140,760,['nod','fancy'],D('five',3)]
].map(([w,lv,time,goal,mods,dare],i)=>({i,day:i/3|0,w,lv,time,goal:i<2?goal:Math.round(goal*(i<6?1.6:1.85)/10)*10,mods,dare}));
const DARE={combo:n=>`Show ${['','','two','three','four','five'][n]} at once`,bold:n=>`${n} brave freezes`,stage:n=>`Show one with ${n} pips`,clean:()=>'Never get caught',duo:n=>n>1?`${n} pairs that go together`:'A pair that goes together',face:n=>`Show your own face ${n} times`,five:n=>`Show ${n} with five pips`};
const COATS=[['Palace red',0],['Royal blue',2],['Custard',5],['Midnight',8],['Peppermint stripe',11],['Harlequin',14],['Cloth of gold',17],['The King\'s old curtains',20]];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=s=>{let t=s.r=s.r+0x6D2B79F5|0;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296},span=(s,a,b)=>a+(b-a)*rnd(s),pick=(s,a)=>a[rnd(s)*a.length|0];

const blank=()=>({v:1,open:0,hearts:Array(21).fill(0),dares:Array(21).fill(0),row:['pim','grigg','dot','bram'],tr:{},duo:0,own:[],worn:[],offer:null,met:0,fin:0,coat:0,pity:0,shows:0,caught:0,best:{feast:0,cap:0},feast:0,taught:0,seed:1,plays:0,miss:0,gal:{cap:0,dog:0,lens:0,art:0,twin:0,gran:0},gold:{cap:0,dog:0,lens:0,art:0,twin:0,gran:0},fs:Array(8).fill(0),crown:0,tip:0,due:[]});
const crew=m=>CREW.filter(c=>!(JOIN[c]>0)||m.open>=JOIN[c]*3);
const slotsWorn=m=>m.open>=9?3:2,capOf=day=>day<1?3:day<2?4:5;
const mend=o=>{const m=blank();if(!o||typeof o!=='object'||o.v!==1)return m;const N=(v,a,b,d)=>Number.isFinite(v)?clamp(Math.floor(v),a,b):d;
 m.open=N(o.open,0,21,0);for(const k of['hearts','dares'])if(Array.isArray(o[k]))m[k]=m[k].map((_,i)=>N(o[k][i],0,k==='hearts'?3:1,0));
 for(const k in FOLK){m.tr[k]=N(o.tr?.[k],0,63,0);if((m.tr[k]&31)!==31)m.tr[k]&=31}for(const k of WHO){m.gal[k]=N(o.gal?.[k],0,255,0);m.gold[k]=N(o.gold?.[k],0,255,0)&m.gal[k]}if(Array.isArray(o.fs))m.fs=m.fs.map((_,i)=>N(o.fs[i],0,3,0));m.tip=N(o.tip,0,255,0);m.duo=N(o.duo,0,2**DUOS.length-1,0);
 const ids=SLEEVE.map(x=>x[0]),L=(a,ok)=>Array.isArray(a)?[...new Set(a)].filter(x=>ok.includes(x)):[];m.own=L(o.own,ids);m.worn=L(o.worn,m.own).slice(0,slotsWorn(m));
 const r=L(o.row,crew(m));m.row=[...r,...crew(m).filter(c=>!r.includes(c))].slice(0,4);
 if(Array.isArray(o.offer)){const f=L(o.offer,ids.filter(x=>!m.own.includes(x)));m.offer=f.length?f:null}
 m.met=N(o.met,0,255,0);m.fin=N(o.fin,0,1,0);m.coat=N(o.coat,0,COATS.length-1,0);if(COATS[m.coat][1]>m.dares.reduce((a,b)=>a+b,0))m.coat=0;m.pity=N(o.pity,0,99,0);m.shows=N(o.shows,0,1e9,0);m.caught=N(o.caught,0,1e9,0);m.feast=N(o.feast,0,9999,0);m.taught=N(o.taught,0,255,0);m.seed=N(o.seed,1,2e9,1);m.plays=N(o.plays,0,1e9,0);m.miss=N(o.miss,0,9,0);
 m.best={feast:N(o.best?.feast,0,1e6,0),cap:N(o.best?.cap,0,1e6,0)};
 for(let i=0;i<m.open;i++)if(!m.hearts[i])m.hearts[i]=1;m.crown=N(o.crown,0,CROWNS.length-1,0);if(m.crown>=crowns(m))m.crown=0;if(Array.isArray(o.due))m.due=o.due.filter(d=>Array.isArray(d)&&(d[0]==='join'?crew(m).includes(d[1]):Number.isInteger(d[1])&&d[1]>0&&d[1]<(d[0]==='coat'?coats(m):d[0]==='hat'?crowns(m):0))).slice(0,6).map(d=>[d[0],d[1]]);return m};
const crowns=m=>{const h=m.hearts.reduce((a,b)=>a+b,0);return CROWNS.filter(c=>c[1]<=h).length},fond=(m,k)=>m.gal?.[k]===255;

/* one scene. sc: a line of SCENES, or one made for a feast day */
const begin=(m,sc,seed)=>{/* the bell went first here before: the King is a little easier each time */if(m.miss&&(sc.i===m.open||sc.i<0)&&!sc.eased)sc={...sc,goal:Math.round(sc.goal*(1-.1*Math.min(3,m.miss))),eased:1};const wore=[...m.worn],has=k=>wore.includes(k),s={m,sc,r:(seed??m.seed*7919)|0,t:sc.time+(has('wax')?15:0),time:sc.time+(has('wax')?15:0),mirth:0,hearts:0,slots:[],hold:-1,grown:0,seen:0,pose:null,drill:0,started:false,over:0,ev:[],cap:capOf(sc.day),
  calm:sc.i===0&&!m.taught,cool:0,mercy:0,king:{doze:0,t:9},fancy:null,fancyT:0,dark:0,darkT:18,swapT:sc.time*.45,glue:has('glue')?1:0,who:has('who')?1:0,has,use:{},c:{combo:0,bold:0,stage:0,duo:0,face:0,five:0,caught:0,shows:0,taken:0,best:0,dress:0,fly:0,wish:0},news:{tr:[],duo:[],gal:[],grand:[]},tw:sc.tw||'',fly:null,flyT:0,wish:null,wishT:3};s.flyT=flyGap(s);if(s.tw==='night'){s.darkT=5}if(s.tw==='chairs')s.swapT=9;if(s.tw==='sleepy')s.king.t=6;
 const row=[m.row[0],m.row[1],'me',m.row[2],m.row[3]];s.slots=row.map(id=>({id,p:has('early')&&id!=='me'?TH[0]:0,st:has('early')&&id!=='me'?1:0,bold:0,stale:0}));
 if(s.tw==='start')for(const o of s.slots)if(o.id!=='me'){o.p=TH[2];o.st=3}s.w=sc.w.map((k,i)=>watcher(s,k,sc.lv,i));if(sc.mods.includes('fancy'))newFancy(s);return s};
/* how far this one can go: the sixth is for whoever has shown all five */
const capFor=(s,o)=>s.cap<5||(s.m.tr[o.id]&31)!==31?s.cap:6;
const newFancy=s=>{const o=s.slots.map(x=>FOLK[x.id].tag).filter(t=>t!==s.fancy);s.fancy=pick(s,o);s.fancyT=26;s.ev.push({k:'fancy',tag:s.fancy})};

/* ---- the watchers. Each says whether it sees a place in the row (0 to 4), and warns in time ---- */
const watcher=(s,k,lv,i)=>{const w={k,lv,fond:fond(s.m,k),wear:null,pie:0,x:4,to:0,st:'walk',t:0,warn:0,dir:-1,legs:2,v:0,n:0,step:0,dwell:[0,0,0,0,0]};
 if(k==='cap'){w.x=3.6;w.to=.4;w.legs=s.calm?99:2}if(k==='dog'){w.x=4.3;w.next=4.5}if(k==='lens'){w.x=4.4;w.st='move';w.to=3.2}if(k==='art'){w.x=4.55;w.st='paint';w.n=5}
 if(k==='twin'){w.x=.35;w.both=[{st:'idle',t:3.2,warn:0,side:0},{st:'idle',t:5,warn:0,side:1}]}if(k==='gran'){w.x=.2;w.st='hush';w.t=4;w.n=0}return w};
const TELL=w=>[1.35,1.15,1,.9,.84][w.lv]*(w.fond?1.2:1);
const sees=(s,w,a)=>{if(s.dark>0||s.mercy>0||w.pie>0)return false;
 if(w.k==='cap'||w.k==='art'||w.k==='dog')return w.st==='look';
 if(w.k==='lens')return w.st!=='wipe'&&w.st!=='tell'&&(Math.abs(w.x-a)<.66||Math.abs(w.x-2)<.66);
 if(w.k==='twin')return w.both.some(b=>b.st==='look'&&(a===2||(a>2)===!!b.side));return false};
const danger=(s,a)=>s.w.some(w=>sees(s,w,a));
const warned=(s,a)=>{let q=0;for(const w of s.w){if(w.k==='twin'){for(const b of w.both)if(a===2||(a>2)===!!b.side)q=Math.max(q,b.warn)}else if(w.k==='lens'){if(w.st==='tell'){if(Math.abs(w.x-a)<.66||Math.abs(w.x-2)<.66)q=Math.max(q,w.warn)}else if(w.st==='move'&&w.to!==w.x){const d=w.to>w.x?1:-1;for(const z of[a,2]){const g=(z-w.x)*d-.66;if(g>=0&&g<.55&&(w.to-z)*d>-.66)q=Math.max(q,1-g/.8)}}}else if(w.k==='gran')q=Math.max(q,w.n>.72?w.n:0);else q=Math.max(q,w.warn)}return q};
const lensTo=(s,w,quiet)=>{w.st='move';let to=w.x;for(let i=0;i<9&&Math.abs(to-w.x)<.9;i++)to=quiet?span(s,3.1,4.4):span(s,-.35,4.35);if(!quiet&&rnd(s)<.3){const u=s.slots.map((o,a)=>o.st&&a!==2?a:-1).filter(a=>a>=0);if(u.length)to=pick(s,u)}w.to=to};
const calmNow=s=>s.calm||!s.started;
/* something they would take away */
const take=(s,a,by)=>{const o=s.slots[a];if(!o||!o.st||o.id==='me')return;if(s.glue){s.glue=0;s.ev.push({k:'glue',a});return}
 const st=o.st;if(o.id==='twill'){const v=worth(s,o)*.6;addMirth(s,v);s.ev.push({k:'float',a,st,v})}
 if(o.id==='grigg'&&o.st>2){o.st-=2;o.p=TH[o.st-1];s.ev.push({k:'under',a,st});return}
 s.c.taken++;clear(o);s.ev.push({k:'taken',a,st,id:o.id,by})};
const clear=o=>{o.p=0;o.st=0;o.bold=0};
const food=(s,a)=>{const o=s.slots[a];return o&&o.id==='bram'&&o.st>=1};
const moveW=(s,w,dt)=>{const quiet=calmNow(s);if(w.pie>0){if((w.pie-=dt)<=0){w.pie=0;s.ev.push({k:'wiped'})}return}
 if(w.k==='cap'){
  if(w.st==='walk'){const slow=w.legs<=0&&Math.abs(w.to-w.x)<.62?.45:1,v=(1.05+.09*w.lv)*slow;w.dir=w.to>w.x?1:-1;w.v=v;w.x+=w.dir*v*dt;w.step+=v*dt*2.6;
   if((w.to-w.x)*w.dir<=0){w.x=w.to;w.v=0;if(w.legs>0||quiet){w.st=rnd(s)<.45?'fake':'walk';w.t=span(s,.6,1);w.legs--;if(quiet)w.legs=Math.max(w.legs,w.legs>90?99:1);if(w.st==='walk')aim(s,w);else s.ev.push({k:'scratch'})}
    else{w.st='tell';w.dur=TELL(w)*(s.slots.some(o=>o.id==='dot'&&o.st)?1.25:1);w.t=0;s.ev.push({k:'tell',w:'cap'})}}}
  else if(w.st==='fake'){if((w.t-=dt)<=0){w.st='walk';aim(s,w)}}
  else if(w.st==='tell'){w.t+=dt;w.warn=clamp(w.t/w.dur,0,1);if(w.t>=w.dur){const a=Math.round(w.x);w.warn=0;if(food(s,a)){w.st='eat';w.t=2.3;take(s,a,'eat');s.ev.push({k:'eat',a})}else{w.st='look';w.t=span(s,1.3,1.85+.12*w.lv);s.ev.push({k:'look',w:'cap'});glare(s,w)}}}
  else if(w.st==='look'){w.t-=dt;if(w.t<=.45&&!w.took){w.took=1;if(!s.dark)take(s,Math.round(w.x),'cap')}if(w.t<=0){w.took=0;w.st='away';w.t=.35;s.ev.push({k:'away'})}}
  else if((w.t-=dt)<=0){w.st='walk';w.legs=rnd(s)<.25+.05*w.lv?0:rnd(s)<.6?1:2;aim(s,w)}
 }else if(w.k==='dog'){w.next-=quiet?0:dt;
  if(w.next<=0&&w.st!=='tell'&&w.st!=='look'&&w.st!=='eat'){w.st='tell';w.t=0;w.dur=TELL(w)*(s.slots.some(o=>o.id==='dot'&&o.st)?1.25:1);s.ev.push({k:'tell',w:'dog'})}
  if(w.st==='tell'){w.t+=dt;w.warn=clamp(w.t/w.dur,0,1);if(w.t>=w.dur){w.warn=0;w.st='look';w.t=span(s,1.1,1.8);s.ev.push({k:'look',w:'dog'});glare(s,w)}}
  else if(w.st==='look'){if((w.t-=dt)<=0){w.st='walk';w.next=span(s,3.6,6.2-.3*w.lv);s.ev.push({k:'away'})}}
  else if(w.st==='eat'){if((w.t-=dt)<=0)w.st='walk'}
  else{let b=-1,bv=0;s.slots.forEach((o,a)=>{if(o.st&&o.id!=='me'){const v=VAL[o.st-1]+(o.id==='bram'?40:0)+(3-Math.abs(a-w.x));if(v>bv){bv=v;b=a}}});
   const to=b>=0&&!quiet?b:w.to;w.goal=b;const d=to-w.x;if(Math.abs(d)<.12){if(b>=0&&!quiet){w.st='sniff';w.n+=dt;if(w.n>(b>=0&&s.slots[b].id==='bram'?.6:2.5-.1*w.lv)){w.n=0;const f=s.slots[b].id==='bram';take(s,b,'dog');w.st='eat';w.t=f?5:3;s.ev.push({k:'eat',a:b})}}else{w.st='walk';w.to=span(s,0,4)}}
   else{w.st='walk';w.n=Math.max(0,w.n-dt);w.dir=d>0?1:-1;const v=b>=0?.46+.08*w.lv:.5;w.x+=w.dir*Math.min(Math.abs(d),v*dt);w.step+=v*dt*4}}
 }else if(w.k==='lens'){
  if(w.st==='move'){const d=w.to-w.x;w.dir=d>0?1:-1;const v=(w.fond?.85:1)*Math.min(.72+.1*w.lv,.25+Math.abs(d)*1.6);w.x+=w.dir*Math.min(Math.abs(d),v*dt);if(Math.abs(d)<.03){w.x=w.to;w.st='gaze';w.t=span(s,.6,1.5)}}
  else if(w.st==='tell'){/* he lifts it to his eye again: a warning first */w.t+=dt;w.warn=clamp(w.t/w.dur,0,1);if(w.t>=w.dur){w.warn=0;lensTo(s,w,quiet)}}
  else if((w.t-=dt)<=0){if(w.st==='gaze'&&rnd(s)<.2){w.st='wipe';w.t=span(s,2,2.8);s.ev.push({k:'wipe'})}else if(w.st==='wipe'){glare(s,w);w.st='tell';w.t=0;w.dur=TELL(w);s.ev.push({k:'tell',w:'lens'})}else lensTo(s,w,quiet)}
  if(!quiet&&w.st!=='wipe'&&w.st!=='tell'&&!s.dark)s.slots.forEach((o,a)=>{if(o.st&&a!==2&&Math.abs(a-w.x)<.72){w.dwell[a]+=dt;if(w.dwell[a]>(food(s,a)?1.2:1.9)){w.dwell[a]=0;if(food(s,a)){w.st='wipe';w.t=3;s.ev.push({k:'eat',a})}take(s,a,'lens')}}else w.dwell[a]=Math.max(0,w.dwell[a]-dt)});
 }else if(w.k==='art'){
  if(w.st==='paint'){w.t+=dt;const b=.56-.03*w.lv;if(w.t>=b){w.t-=b;if(!quiet)w.n--;s.ev.push({k:'stroke',n:w.n});if(w.n<=0){w.st='tell';w.t=0;w.dur=TELL(w)*.72*(s.slots.some(o=>o.id==='dot'&&o.st)?1.25:1);s.ev.push({k:'tell',w:'art'})}}}
  else if(w.st==='tell'){w.t+=dt;w.warn=clamp(w.t/w.dur,0,1);if(w.t>=w.dur){w.warn=0;w.st='look';w.t=span(s,.9,1.5);s.ev.push({k:'look',w:'art'});glare(s,w)}}
  else if(w.st==='look'){if((w.t-=dt)<=0){/* what he saw is in the picture now, and the King likes the picture. The best one he paints out again */
    let v=0,b=-1;if(!s.dark)s.slots.forEach((o,a)=>{if(o.st>(o.inked||0)){v+=worth(s,o)*.3;o.inked=o.st}if(o.st&&o.id!=='me'&&(b<0||VAL[o.st-1]>VAL[s.slots[b].st-1]))b=a});if(v>0){addMirth(s,v);s.ev.push({k:'inked',v})}
    if(!s.dark)w.miss=(w.miss||0)+1;if(b>=0&&w.miss>=3){w.miss=0;if(food(s,b)){s.ev.push({k:'eat',a:b});w.nap=1}take(s,b,'art')}
    w.st='paint';w.t=0;w.n=3+(rnd(s)*4|0)+(w.nap?3:0);w.nap=0;s.ev.push({k:'away'})}}
 }else if(w.k==='twin'){for(const b of w.both){if(b.pie>0){if((b.pie-=dt)<=0){b.pie=0;s.ev.push({k:'wiped'})}continue}
   if(b.st==='idle'){if(!quiet&&(b.t-=dt)<=0){b.st='tell';b.t=0;b.dur=TELL(w)*(s.slots.some(o=>o.id==='dot'&&o.st)?1.25:1);s.ev.push({k:'tell',w:'twin',side:b.side})}}
   else if(b.st==='tell'){b.t+=dt;b.warn=clamp(b.t/b.dur,0,1);if(b.t>=b.dur){b.warn=0;b.st='look';b.t=span(s,1.1,1.9);s.ev.push({k:'look',w:'twin',side:b.side});glare(s,b)}}
   else if((b.t-=dt)<=0){let g=-1;for(const a of b.side?[3,4]:[0,1])if(s.slots[a].st&&(g<0||s.slots[a].st>s.slots[g].st))g=a;b.miss=(b.miss||0)+1;b.eat=0;if(g>=0&&b.miss>=2&&!s.dark){b.miss=0;if(food(s,g)){b.eat=1;s.ev.push({k:'eat',a:g})}take(s,g,'twin')}b.st='idle';b.t=span(s,2.8,5.2-.3*w.lv)+(b.eat?2.5:0);s.ev.push({k:'away'})}}
 }else if(w.k==='gran'){w.t-=quiet?0:dt;
  if(w.st==='hush'&&w.t<=0){w.st='wind';w.t=1.1;s.ev.push({k:'wind'})}else if(w.st==='wind'&&w.t<=0){w.st='bong';w.t=2.9;s.ev.push({k:'bong'})}else if(w.st==='bong'&&w.t<=0){w.st='hush';w.t=span(s,4.5,7);s.ev.push({k:'unbong'});glare(s,w)}
  const f=s.slots.some(o=>o.id==='bram'&&o.st)?.8:1;if(w.st!=='bong'&&s.hold>=0&&!s.dark&&s.drill<=0)w.n+=dt*(.31+.03*w.lv)*f*(w.fond?.85:1)*(s.slots[s.hold].id==='hush'?1.25:1);else w.n=Math.max(0,w.n-dt*(w.st==='bong'?.6:.34))}};
const aim=(s,w)=>{/* he gets wise: he goes most to the one you use most, and to what he can see is not right */
 let best=0,bv=-1;for(let a=0;a<5;a++){if(Math.abs(a-w.x)<.7)continue;const v=rnd(s)*2+(s.use[a]||0)*.12+(s.slots[a].st?.25*s.slots[a].st:0);if(v>bv){bv=v;best=a}}w.to=best;if(calmNow(s))w.to=w.x>2?.3:3.8};

const worth=(s,o)=>VAL[o.st-1]*(o.bold?(s.has('gold')?2:1.5):1)*STALE[o.stale]*(s.fancy===FOLK[o.id].tag?1.5:1)*(o.id==='me'?(s.tw==='faces'?4:1.4):1);
const total=s=>{const L=s.slots.filter(o=>o.st),H=heads(s).filter(h=>h.o.wear).map(h=>h.o.wear);let n=L.length+H.length;if(!n)return{v:0,n:0,L,duo:[]};const all=n;if(L.some(o=>o.id==='hush')||H.some(o=>o.id==='hush'))n++;
 const duo=DUOS.map((d,i)=>[d,i]).filter(([d])=>d.slice(0,2).every(k=>L.some(o=>o.id===k&&o.st>=3)||H.some(o=>o.id===k&&o.st>=3))).map(x=>x[1]);
 let v=(L.reduce((a,o)=>a+worth(s,o),0)+H.reduce((a,o)=>a+worth(s,o)*1.2*(1+.25*(o.more||0)),0))*COMBO[Math.min(n,7)]*(1+.3*duo.length);if(all>1&&s.has('cough'))v*=1.15;if(s.king.doze>0)v*=all>2?(s.tw==='sleepy'?2:1.4):.5;return{v,n:all,L,duo}};
const addMirth=(s,v)=>{const a=s.hearts;s.mirth=Math.min(s.sc.goal,s.mirth+v);s.hearts=NEED.filter(q=>s.mirth>=s.sc.goal*q-1e-6).length;if(s.hearts>a)s.ev.push({k:'heart',n:s.hearts});if(s.hearts>2&&!s.over)s.over=2.2};

/* ---- dressing the watchers. A tap on one, while he looks the other way, and what the guard beside him wears is his. He never knows ---- */
const heads=s=>s.w.flatMap(w=>w.both?w.both.map(b=>({w,b,o:b,k:'twin',x:b.side?4:0})):[{w,b:null,o:w,k:w.k,x:w.k==='lens'?4.2:w.k==='art'?4.1:w.k==='gran'?.1:w.x}]);
const giver=(s,h)=>{let b=-1,bv=-99;s.slots.forEach((o,a)=>{const d=Math.abs(a-h.x);if(a===2||o.st<2||d>1.75||h.o.wear&&h.o.wear.st>=o.st)return;const v=o.st-d*1.5;if(v>bv){bv=v;b=a}});return b};
const unaware=(s,h,a)=>{const w=h.w;if(h.o.pie>0||s.dark>0)return true;if(h.b)return h.b.st==='idle';if(w.k==='cap')return w.st!=='tell'&&w.st!=='look';if(w.k==='dog')return w.st!=='tell'&&w.st!=='look';if(w.k==='art')return w.st==='paint';if(w.k==='lens')return w.st==='wipe'||w.st!=='tell'&&Math.abs(w.x-a)>.66;return w.st==='bong'||w.n<.5};
const canDress=s=>s.sc.i!==0&&s.started&&!s.calm&&!s.over&&s.drill<=0;
const dress=(s,i)=>{const h=heads(s)[i];if(!h||!canDress(s))return false;if(s.pose){steady(s);return false}const a=giver(s,h);if(a<0){s.ev.push({k:'none',h:i,has:!!h.o.wear});return false}if(!unaware(s,h,a)){s.ev.push({k:'notnow',h:i});return false}
 const o=s.slots[a];h.o.wear={id:o.id,st:o.st,bold:o.bold,stale:o.stale,inked:0,laughs:3,mine:1};if(s.hold===a){s.hold=-1;s.seen=0}clear(o);o.inked=0;if(h.k==='gran'&&h.w.st!=='bong')h.w.n+=.25;s.c.dress++;s.ev.push({k:'dress',a,h:i,id:o.id,st:h.o.wear.st});return true};
/* he glares at the row with a goose on his head, and the King can see it. Three times, and each time it is worth a quarter more. The next time he notices */
const glare=(s,o)=>{const q=o.wear;if(!q||s.dark>0)return;const h=heads(s).findIndex(h=>h.o===o);if(q.laughs>0){q.laughs--;q.more=(q.more||0)+1;addMirth(s,worth(s,q)*.1);s.ev.push({k:'glare',h})}else{o.wear=null;s.ev.push({k:'found',h,id:q.id,st:q.st,self:1})}};
/* ---- where he asks for nothing else, the King has a picture in mind: this one watcher, in that. One that is not on the wall yet, if there is any ---- */
const hasWish=s=>!s.sc.mods.includes('fancy')&&(s.sc.i<0||s.sc.i>8);
const reach=k=>k==='lens'||k==='art'?[3,4]:k==='gran'?[0,1]:[0,1,3,4];
const newWish=s=>{const L=[];for(const w of s.w)for(const a of reach(w.k)){const id=s.slots[a].id;if(!s.wish||s.wish.k!==w.k||s.wish.id!==id)L.push({k:w.k,id,nw:!(s.m.gal[w.k]>>CREW.indexOf(id)&1)})}const N=L.filter(x=>x.nw);s.wish=pick(s,N.length?N:L);s.wishT=45;s.ev.push({k:'wish'})};
/* ---- what comes flying by ---- */
const flyGap=s=>s.tw==='geese'||s.tw==='pies'?span(s,4,7):span(s,13,21);
const stepFly=(s,dt)=>{const f=s.fly;if(f){f.t+=dt;f.x+=f.dir*f.v*dt;if(f.x<-1||f.x>5){s.fly=null;s.flyT=flyGap(s)}return}if(s.sc.i===0||(s.flyT-=dt)>0)return;
 const L=s.tw==='geese'?['goose']:s.tw==='pies'?['pie','pie','gift']:Object.keys(FLY).filter(k=>s.sc.i<0||s.sc.i>=FLY[k]),k=pick(s,L.filter(k=>k!==s.lastFly||L.length<2)),dir=rnd(s)<.5?1:-1;s.lastFly=k;s.fly={k,dir,x:dir>0?-.9:4.9,v:k==='goose'?1.25:.95,t:0};s.ev.push({k:'fly',f:k})};
const grab=s=>{const f=s.fly;if(!f||s.over)return false;const H=heads(s);s.fly=null;s.flyT=flyGap(s);s.c.fly++;const e={k:'grab',f:f.k,x:f.x};
 if(f.k==='candle')s.t=Math.min(s.time,s.t+10);
 else if(f.k==='gift'){const L=[0,1,3,4].filter(a=>s.slots[a].st<capFor(s,s.slots[a])).sort((a,b)=>Math.abs(a-f.x)-Math.abs(b-f.x));if(L.length){const a=L[0],o=s.slots[a];o.p=TH[o.st];o.st++;e.a=a;s.ev.push({k:'pip',a,st:o.st,id:o.id})}}
 else{const busy=h=>h.o.st==='look'?2:h.o.st==='tell'?1:0,L=H.map((h,i)=>({h,i})).sort((a,b)=>busy(b.h)-busy(a.h)||Math.abs(a.h.x-f.x)-Math.abs(b.h.x-f.x));
  if(f.k==='goose'){const q=L.find(x=>!x.h.o.wear||x.h.o.wear.st<4);if(q){q.h.o.wear={id:'dot',st:4,bold:0,stale:0,inked:0,laughs:3};e.h=q.i;s.c.dress++}else addMirth(s,VAL[3])}
  else{const{h,i}=L[0],o=h.o;e.h=i;o.pie=5;o.warn=0;o.took=0;if(h.b){o.st='idle';o.t=span(s,2,3.5)}else if(h.k==='cap'){o.st='walk';o.legs=1;aim(s,o)}else if(h.k==='dog'){o.st='walk';o.next=span(s,2.5,4)}else if(h.k==='lens'){o.st='wipe';o.t=.2}else if(h.k==='art'){o.st='paint';o.t=0;o.n=Math.max(3,o.n)}else o.n=0;addMirth(s,s.sc.goal*.03)}}
 s.ev.push(e);return true};

/* ---- what the player does ---- */
const press=(s,a)=>{if(s.over||s.drill>0||a<0||a>4)return;if(!s.started){s.started=true;s.ev.push({k:'go'})}if(s.pose)return steady(s);s.hold=a;s.grown=0;s.seen=0;s.ev.push({k:'reach',a})};
const slide=(s,a)=>{if(s.hold<0||a===s.hold||a<0||a>4||s.drill>0)return;s.hold=a;s.ev.push({k:'reach',a,slid:1})};
const release=s=>{const a=s.hold;s.hold=-1;if(a<0)return;const o=s.slots[a],w=warned(s,a);
 if(s.seen>0&&s.grown>.05&&danger(s,a)){s.pose={w:.3,v:1.15,from:a};s.ev.push({k:'pose'})}
 else if(w>.45&&s.grown>.12&&o.st&&!s.seen){if(!o.bold){o.bold=1;s.c.bold++}s.ev.push({k:'bold',a})}
 else s.ev.push({k:'still',a});s.seen=0};
const drop=s=>{s.hold=-1;s.seen=0;s.mercy=.5};/* the feed took the finger: nothing counts */
const steady=s=>{const p=s.pose;if(!p)return;if(p.w<.2)p.w+=.1;else p.w=Math.max(0,p.w-.5);s.ev.push({k:'tap',ok:p.w<.6})};
const caught=(s,a)=>{const o=s.slots[a>=0?a:2];s.hold=-1;s.seen=0;s.pose=null;for(const w of s.w)if(w.k==='gran')w.n=.15;
 if(s.who){s.who=0;s.ev.push({k:'blame',a});return}
 s.c.caught++;s.m.caught++;s.drill=2.7;heads(s).forEach((h,i)=>{if(h.o.wear){s.ev.push({k:'found',h:i,id:h.o.wear.id,st:h.o.wear.st});h.o.wear=null}});const st=o.st,p=o.p,nb=[a-1,a+1].filter(i=>i>=0&&i<5&&i!==2&&!s.slots[i].st);clear(o);let to=-1;if(a!==2&&st&&nb.length){to=pick(s,nb);const q=s.slots[to];q.p=Math.max(TH[0],Math.min(p,TH[2]));q.st=TH.filter(t=>q.p>=t).length;q.bold=0}
 s.ev.push({k:'caught',a,to,st})};
const learn=(s,id,b)=>{const t=s.m.tr,was=t[id]&31;t[id]|=b;if(was!==31&&(t[id]&31)===31)s.news.grand.push(id)};
const show=s=>{if(s.over||s.drill>0||s.cool>0)return false;if(!s.started){s.started=true;s.ev.push({k:'go'})}const T=total(s);s.cool=.55;if(!T.n){s.ev.push({k:'nothing'});return false}
 let v=T.v,fit=false;const m=s.m;if(T.n>1){m.pity++;if(rnd(s)<1/ODDS.fit||m.pity>=ODDS.sure){fit=true;m.pity=0;v*=2}}
 m.shows++;s.c.shows++;s.c.combo=Math.max(s.c.combo,T.n);s.c.duo+=T.duo.length;s.c.best=Math.max(s.c.best,v);
 const L=s.slots.map((o,a)=>({a,id:o.id,st:o.st,bold:o.bold})).filter(x=>x.st),fresh=[];
 for(const x of L){s.c.stage=Math.max(s.c.stage,x.st);if(x.st>4)s.c.five++;if(x.id==='me')s.c.face++;const b=1<<x.st-1;if(!(m.tr[x.id]&b)){learn(s,x.id,b);fresh.push([x.id,x.st]);s.news.tr.push([x.id,x.st])}}
 const H=[],lent=new Set();let granted=0;heads(s).forEach((h,i)=>{const q=h.o.wear;if(!q)return;h.o.wear=null;if(q.mine)lent.add(q.id);if(s.wish&&s.wish.k===h.k&&s.wish.id===q.id)granted=1;const c=1<<CREW.indexOf(q.id),b=1<<q.st-1;s.c.stage=Math.max(s.c.stage,q.st);if(q.st>4)s.c.five++;if(!(m.tr[q.id]&b)){learn(s,q.id,b);s.news.tr.push([q.id,q.st])}const nw=!(m.gal[h.k]&c);m.gal[h.k]|=c;if(q.st>4)m.gold[h.k]|=c;if(nw)s.news.gal.push([h.k,q.id,q.st]);H.push({h:i,id:q.id,st:q.st,nw,full:nw&&m.gal[h.k]===255})});
 const nd=[];for(const d of T.duo)if(!(m.duo>>d&1)){m.duo|=1<<d;nd.push(d);s.news.duo.push(d)}
 for(const o of s.slots){if(o.st){const k=o.st>3&&s.has('more')||s.tw==='start'&&o.id!=='me';o.stale=Math.min(3,o.stale+1);clear(o);o.inked=0;if(k){o.p=TH[0];o.st=1}}else if(lent.has(o.id))o.stale=Math.min(3,o.stale+1);else o.stale=Math.max(0,o.stale-(s.has('old')?2:1))}
 if(s.pose&&s.pose.from===2)s.pose=null;const wake=s.king.doze>0;s.king.doze=0;const first=s.calm;if(wake)s.king.t=14;const share=v/s.sc.goal;if(granted){s.wish=null;s.wishT=9;s.c.wish++;addMirth(s,s.sc.goal*.15)}s.ev.push({k:'show',granted,v,n:T.n,L,H,fit,duo:T.duo,nd,fresh,wake,size:share>.3||fit?3:share>.13||first?2:1});if(s.calm){s.calm=false;m.taught|=1;for(const w of s.w)if(w.k==='cap')w.legs=1}addMirth(s,v);return true};

const step=(s,dt)=>{
 if(s.over){s.over-=dt;if(s.over<=0&&!s.done){s.done=true;s.ev.push({k:'end'})}for(const w of s.w)w.warn=0;return}
 for(const w of s.w)moveW(s,w,s.tw==='quick'&&w.st!=='tell'&&!w.both?dt*1.3:dt);
 if(!s.started)return;s.cool=Math.max(0,s.cool-dt);s.mercy=Math.max(0,s.mercy-dt);if(!s.calm){s.t-=dt;stepFly(s,dt);if(hasWish(s)&&(s.wishT-=dt)<=0)newWish(s)}
 if(s.fancy&&(s.fancyT-=dt)<=0)newFancy(s);
 if(s.sc.mods.includes('nod')){s.king.t-=dt;if(s.king.t<=0){if(s.king.doze>0){s.king.doze=0;s.king.t=s.tw==='sleepy'?8:16;s.ev.push({k:'woke'})}else{s.king.doze=8;s.king.t=8;s.ev.push({k:'doze'})}}}
 if(s.sc.mods.includes('dark')){if(s.dark>0){s.dark-=dt;if(s.dark<=0){s.dark=0;s.darkT=s.tw==='night'?8:30;s.mercy=.4;s.mercy=.9;for(const w of s.w)for(const b of w.both||[w])if(b.st==='look'){/* nobody is found staring when it gets light: he has to turn round again, with a warning */b.took=0;if(w.both){b.st='idle';b.t=span(s,1.4,2.4)}else if(w.k==='cap'){b.st='away';b.t=.35}else if(w.k==='dog'){b.st='walk';b.next=span(s,2,3)}else if(w.k==='art'){b.st='paint';b.t=0;b.n=3}}else if(b.st==='tell')b.t=Math.min(b.t,b.dur*.25);s.ev.push({k:'light'})}}else if((s.darkT-=dt)<=0){s.dark=s.tw==='night'?7:5;s.ev.push({k:'dark'})}else if(s.darkT<1.2&&!s.gut){s.gut=1;s.ev.push({k:'gutter'})}if(s.dark>0)s.gut=0}
 if(s.sc.mods.includes('swap')&&(s.swapT-=dt)<=0){s.swapT=s.tw==='chairs'?9:30;if(s.hold<0){const A=pick(s,[0,1]),B=pick(s,[3,4]);[s.slots[A],s.slots[B]]=[s.slots[B],s.slots[A]];s.ev.push({k:'swap',A,B});if(s.wish&&!reach(s.wish.k).some(a=>s.slots[a].id===s.wish.id))newWish(s)}else s.swapT=1}
 for(const o of s.slots)if(o.id==='fen'&&o.st&&o.st<capFor(s,o))grow(s,o,dt*.24,s.slots.indexOf(o));
 if(s.drill>0){s.drill-=dt;if(s.drill<=0)s.ev.push({k:'drilled'})}
 if(s.hold>=0&&s.drill<=0){const a=s.hold,o=s.slots[a],gr=s.w.find(w=>w.k==='gran');
  if(danger(s,a)){s.seen+=dt;const g=(s.grown>.05?.3:.5)+(s.has('soft')?.18:0)+(s.slots.some(q=>q.id==='loft'&&q.st)?.2:0);if(s.seen>g)caught(s,a)}
  else{s.seen=0;let v=1;if(s.has('long'))v*=1.15;if(s.tw==='quick')v*=1.6;if(o.id==='pim')v*=1.3;if(nosed(s,a))v*=s.has('nose')?2:1.5;grow(s,o,dt*v,a);s.grown+=dt;s.use[a]=(s.use[a]||0)+dt}
  if(gr&&gr.n>=1&&s.hold>=0)caught(s,a)}
 if(s.pose||s.slots[2].st&&s.hold<0&&s.drill<=0){const d=danger(s,2)||s.pose&&s.pose.from!==2&&danger(s,s.pose.from);
  if(!s.pose&&d){s.pose={w:.1,v:.8,from:2};s.ev.push({k:'pose'})}
  if(s.pose){if(!d){s.pose=null;s.ev.push({k:'phew'})}else{s.pose.w+=dt*s.pose.v*(s.has('face')?.6:1);if(s.pose.w>=1)caught(s,s.pose.from)}}}
 if(s.t<=0&&!s.over){s.t=0;s.over=1.3;s.hold=-1;s.pose=null;s.ev.push({k:'bell'})}};
/* right under somebody's nose, while they face the other way */
const nosed=(s,a)=>s.w.some(w=>(w.k==='cap'||w.k==='dog')&&w.st!=='look'&&Math.abs(w.x-a)<.6);
const grow=(s,o,d,a)=>{const top=TH[capFor(s,o)-1],was=o.st;o.p=Math.min(top,o.p+d);o.st=TH.filter(t=>o.p>=t-1e-9).length;if(o.st>was)s.ev.push({k:'pip',a,st:o.st,id:o.id});else if(o.p>=top&&!o.full){o.full=1}if(o.p<top)o.full=0};

const dareDone=(s)=>{const d=s.sc.dare;if(!d)return false;return d.k==='clean'?s.c.caught===0&&s.hearts>0:s.c[d.k]>=d.n};
/* the bell has rung: write it down and say what is new */
const finish=s=>{const m=s.m,i=s.sc.i,out={i,hearts:s.hearts,first:false,dare:false,day:false,join:null,offer:null,coat:-1,crown:-1,plate:0,best:s.c.best,caught:s.c.caught,news:s.news,fin:false,feast:s.sc.feast};m.plays++;if(s.hearts&&(i===m.open||i<0))m.miss=0;else if(!s.hearts&&(i===m.open||i<0))m.miss++;m.seed=(m.seed*48271%2147483647)||1;
 if(s.sc.feast){if(s.hearts){const f=s.sc.fi??0;out.plate=s.hearts>m.fs[f]?s.hearts:0;m.fs[f]=Math.max(m.fs[f],s.hearts);if(f===m.feast%8)m.feast++;m.best.feast=Math.max(m.best.feast,m.feast);out.first=true}return out}
 const cb=coats(m),kb=crowns(m);if(s.hearts){m.hearts[i]=Math.max(m.hearts[i],s.hearts);if(dareDone(s)&&!m.dares[i]){m.dares[i]=1;out.dare=true}
  if(i===m.open){m.open++;out.first=true;out.day=i%3===2;const j=Object.keys(JOIN).find(k=>JOIN[k]*3===m.open);if(j)out.join=j;out.fin=i===20;
   const rest=SLEEVE.map(x=>x[0]).filter(x=>!m.own.includes(x));if(rest.length){const q={r:m.seed},A=rest.splice(rnd(q)*rest.length|0,1);if(rest.length)A.push(rest.splice(rnd(q)*rest.length|0,1)[0]);m.offer=A;out.offer=A}}}
 if(coats(m)>cb)out.coat=coats(m)-1;if(crowns(m)>kb)out.crown=crowns(m)-1;/* kept until its card has been read, over a reload too */if(out.join)m.due.push(['join',out.join]);if(out.coat>=0)m.due.push(['coat',out.coat]);if(out.crown>=0)m.due.push(['hat',out.crown]);return out};
const coats=m=>{const d=m.dares.reduce((a,b)=>a+b,0);return COATS.filter(c=>c[1]<=d).length};
const takeCard=(m,id)=>{if(!m.offer||!m.offer.includes(id))return false;m.own.push(id);m.offer=null;if(m.worn.length<slotsWorn(m))m.worn.push(id);return true};
/* these two would stand in each other's way */
const CLASH=[['twin','cap'],['twin','art'],['twin','lens'],['twin','gran'],['art','lens']];
/* feast days: anybody may be watching */
const feast=(m,seed,fi=m.feast%8)=>{const q={r:seed??m.seed*31+m.feast+fi*101},L=m.feast,tw=FEASTS[fi][0],A=['cap','dog','lens','art','twin','gran'],a=A.splice(rnd(q)*6|0,1)[0],w=[a];if(L%3===2||L>5)w.push(pick(q,A.filter(x=>!CLASH.some(c=>c.includes(x)&&c.includes(a)))));
 const own={night:'dark',chairs:'swap',sleepy:'nod'}[tw],M=['fancy','nod','swap','dark'].filter(x=>x!==own),mods=[own||M.splice(rnd(q)*M.length|0,1)[0]];if(L>2)mods.push(pick(q,M));
 return{i:-1,day:L%4===3?6:['cap','dog','lens','art','twin','gran'].indexOf(a),w,lv:Math.min(4,2+(L/4|0)),time:tw==='quick'?85:110,goal:Math.round((w.length>1?330:380)*(1+Math.min(L,20)*.03)*FGOAL[tw]),mods,dare:null,feast:L+1,fi,tw}};
const FGOAL={geese:2.1,quick:1.9,pies:1.9,night:2.1,faces:1.75,chairs:1.75,start:2.9,sleepy:1.7};

const medals=v=>MEDAL.filter(x=>v>=x).length;
/* ---- after the ending: you are the captain, and they are the ones ---- */
const capBegin=(m,seed)=>({m,r:seed??m.seed*17,t:60,score:0,mirth:0,wrong:0,x:2,face:0,ev:[],g:[0,1,2,3,4].map(i=>({id:[...m.row.slice(0,2),CREW.find(c=>!m.row.includes(c)),...m.row.slice(2)][i],st:0,p:0,aim:0,wait:1+i*.9,wink:0,stun:0})),started:false,done:false,run:0,best:0});
const capStep=(s,dt)=>{if(!s.started||s.done)return;s.t-=dt;s.face=Math.max(0,s.face-dt);const sp=1.1+(60-s.t)/60*2.2;
 for(const[i,g]of s.g.entries()){if(g.stun>0){g.stun-=dt;continue}if(!g.aim){if((g.wait-=dt)<=0){g.aim=1+(rnd(s)*4.99|0);g.p=0;/* now and then a golden one, worth three, and quick */g.gold=s.t<52&&rnd(s)<.12?1:0}}
  else if(g.wink>0){if((g.wink-=dt)<=0){s.mirth+=[4,7,11,16,22][g.st-1];s.ev.push({k:'cshow',a:i,st:g.st});/* what got past him ends up on him */if(g.id!=='me')s.wear={id:g.id,st:g.st,laughs:0,stale:0};g.gold=0;g.st=0;g.aim=0;g.p=0;g.wait=span(s,1.2,3.4)/sp;s.run=0}}
  else{const was=g.st;g.p+=dt*1.7*sp*(g.gold?1.3:1);g.st=TH.filter(t=>g.p>=t).length;if(g.st>was)s.ev.push({k:'pip',a:i,st:g.st,id:g.id});if(g.st>=g.aim)g.wink=.95/Math.sqrt(sp)}}
 if(s.mirth>=100||s.t<=0){s.done=true;s.t=Math.max(0,s.t);const b=s.m.best.cap;s.m.best.cap=Math.max(b,s.score);s.ev.push({k:'cend',best:s.score>b,medal:medals(s.score)>medals(b)?medals(s.score):0})}};
const capTap=(s,a)=>{if(s.done||a<0||a>4)return;const g=s.g[a];s.x=a;s.face=.5;if(!s.started){s.started=true;return}if(g.st>0){const v=VAL[g.st-1]*(g.wink>0?2:1)*(g.gold?3:1);s.run++;const q=Math.round(v*(1+Math.min(s.run-1,10)*.1));s.score+=q;s.best=Math.max(s.best,q);s.ev.push({k:'cgot',a,st:g.st,v:q,wink:g.wink>0,gold:g.gold});g.gold=0;g.st=0;g.p=0;g.aim=0;g.wink=0;g.wait=span(s,1.4,3);g.stun=.6}else{s.run=0;s.wrong++;s.mirth+=5;s.ev.push({k:'cmiss',a})}};
/* END SIM */

/* ---------- drawing: flat shapes, thick outlines, five inks ---------- */
const W='#fdf8ea',K='#1b1524',R='#d6232f',Y='#f8bd22',B='#1d5fb0',CR='#f1e6cc',LB='#8fc3ea',PK='#f3a4a0';
let g=null;const PC=new Map(),pa=d=>{let p=PC.get(d);if(!p){p=new Path2D(d);if(PC.size>3000)PC.clear();PC.set(d,p)}return p};
const P=(d,f,lw=2.2,s=K)=>{const p=pa(d);if(f){g.fillStyle=f;g.fill(p)}if(lw){g.lineWidth=lw;g.strokeStyle=s;g.stroke(p)}};
const E=(x,y,a,b,f,lw=2.2,s=K,r=0)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);if(f){g.fillStyle=f;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=s;g.stroke()}};
const Q=(x,y,w,h,r,f,lw=2.2,s=K)=>{g.beginPath();r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();if(f){g.fillStyle=f;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=s;g.stroke()}};
const at=(x,y,f,sx=1,sy=sx,r=0)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(sx!==1||sy!==1)g.scale(sx,sy);f();g.restore()};
const SU={h:'M0 9C-14 -1 -9 -10 -4 -9Q0 -8 0 -4Q0 -8 4 -9C9 -10 14 -1 0 9Z',d:'M0 -11L8 0L0 11L-8 0Z',c:'M-1.5 2Q-4 8 -5 9H5Q4 8 1.5 2A4.6 4.6 0 1 0 4 -3A4.6 4.6 0 1 0 -4 -3A4.6 4.6 0 1 0 -1.5 2Z',s:'M0 -10C14 1 7 8 1.5 4Q3 8 5 9H-5Q-3 8 -1.5 4C-7 8 -14 1 0 -10Z'};
const suit=(k,x,y,z,f,lw=0,r=0)=>at(x,y,()=>P(SU[k],f,lw/z),z,z,r);
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,mix=(a,b,t)=>a+(b-a)*t,ease=t=>1-(1-t)*(1-t)*(1-t),back=t=>{const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
/* a cloth of one of nine patterns over the box x,y,w,h; clip first */
const cloth=(k,a,b,x,y,w,h,c=K)=>{g.fillStyle=a;g.fillRect(x,y,w,h);g.fillStyle=b;g.strokeStyle=c;g.lineWidth=1.4;const z=(p,q,r)=>{g.beginPath();p();g.fill();if(q)g.stroke()};
 if(k==='dia')for(let j=0;j<h/9;j++)for(let i=0;i<w/14+1;i++){const X=x+i*14+(j%2?7:0),Y0=y+j*9;z(()=>{g.moveTo(X,Y0-9);g.lineTo(X+7,Y0);g.lineTo(X,Y0+9);g.lineTo(X-7,Y0)},j%2===0)}
 if(k==='bar')for(let i=0;i<w;i+=12)z(()=>g.rect(x+i,y,6,h),1);
 if(k==='row')for(let i=0;i<h;i+=12)z(()=>g.rect(x,y+i,w,6),1);
 if(k==='sca')for(let j=0;j<h/8+1;j++)for(let i=0;i<w/14+1;i++){const X=x+i*14+(j%2?7:0),Y0=y+h-j*8;}
 if(k==='sca')for(let j=Math.ceil(h/8);j>=0;j--)for(let i=0;i<w/14+1;i++){const X=x+i*14+(j%2?7:0),Y0=y+j*8;g.fillStyle=j%2?a:b;z(()=>g.arc(X,Y0,7,0,TAU),1)}
 if(k==='chk')for(let j=0;j<h/10;j++)for(let i=0;i<w/10;i++)if((i+j)%2)z(()=>g.rect(x+i*10,y+j*10,10,10));
 if(k==='zig')for(let j=0;j<h/14+1;j++)z(()=>{g.moveTo(x,y+j*14);for(let i=0;i<=w/8;i++)g.lineTo(x+i*8,y+j*14+(i%2?-7:0));for(let i=Math.floor(w/8);i>=0;i--)g.lineTo(x+i*8,y+j*14+(i%2?-7:0)+7)},1);
 if(k==='ray')for(let i=0;i<12;i++)if(i%2)z(()=>{g.moveTo(x+w/2,y);const a0=i*Math.PI/12,a1=(i+1)*Math.PI/12;g.lineTo(x+w/2+cos(a0)*200,y+sin(a0)*200);g.lineTo(x+w/2+cos(a1)*200,y+sin(a1)*200)},1);
 if(k.length===1)for(let j=0;j<h/16+1;j++)for(let i=0;i<w/16+1;i++)suit(k,x+i*16+(j%2?8:0),y+j*15,.55,b)};
const inside=(d,f)=>{g.save();g.clip(pa(d));f();g.restore()};

/* ---- how each one looks ---- */
const LOOK={me:{h:'#f8bd22',c1:R,c2:Y,p:'h',w:19,t:23,nose:0,pl:R,su:'h'},pim:{h:'#1b1524',c1:B,c2:Y,p:'dia',w:20,t:19,nose:1,pl:Y,su:'d'},grigg:{h:'#d9d4c8',c1:K,c2:R,p:'bar',w:18,t:25,nose:2,pl:W,su:'s'},dot:{h:R,c1:Y,c2:R,p:'sca',w:18,t:21,nose:3,pl:B,su:'d'},bram:{h:'#8a4a1c',c1:W,c2:B,p:'chk',w:23,t:21,nose:1,pl:R,su:'c'},
 loft:{h:Y,c1:B,c2:W,p:'zig',w:16,t:27,nose:2,pl:B,su:'s'},fen:{h:'#c4561a',c1:Y,c2:K,p:'c',w:19,t:21,nose:3,pl:Y,su:'c'},hush:{h:B,c1:R,c2:W,p:'ray',w:20,t:22,nose:0,pl:W,su:'h'},twill:{h:W,c1:K,c2:Y,p:'d',w:17,t:23,nose:3,pl:R,su:'d'}};
const COAT=[[R,Y,'h'],[B,W,'d'],[Y,K,'c'],[K,B,'s'],[W,R,'row'],[R,B,'dia'],[Y,W,'sca'],[B,Y,'zig']];
const BODY='M-31 112V54Q-31 38 -13 32Q0 42 13 32Q31 38 31 54V112Z';
const CARD=[-37,-46,74,158];
/* what stands still: the card, the coat, the staff. Origin: the middle of the face */
const paintBody=(id,coat)=>{const L=LOOK[id],[c1,c2,p]=id==='me'?COAT[coat]:[L.c1,L.c2,L.p],s=id==='me'||id==='dot'||id==='loft'||id==='hush'?1:-1;
 Q(CARD[0],CARD[1],CARD[2],CARD[3]+40,8,W,2.4);Q(-33,-42,66,190,5,null,1,c1===W?R:c1===Y?K:c1);
 suit(L.su,-28*s,-30,.62,L.su==='h'||L.su==='d'?R:K);
 /* staff */P(`M${29*s} -30V112`,null,5);P(`M${29*s} -30V112`,null,2.4,Y);at(29*s,-34,()=>P('M0 -16Q9 -4 0 6Q-9 -4 0 -16Z',LB,1.8));
 P(BODY,c1,2.4);inside(BODY,()=>{cloth(p,c1,c2,-34,30,68,84);g.fillStyle='#0000001c';g.fillRect(12,30,22,84)});P(BODY,null,2.4);
 P('M-7 36L0 42L7 36V112H-7Z',c2===W||c1===W?Y:W,1.8);for(let y=52;y<92;y+=12)E(0,y,2.6,2.6,c1===W?R:c1,1.4);
 /* collar */P('M-17 30Q-19 21 -9 22Q0 30 9 22Q19 21 17 30Q12 40 0 41Q-12 40 -17 30Z',W,2);for(const x of[-10,-3.4,3.4,10])P(`M${x} 27V${37-Math.abs(x)*.3}`,null,1.3);
 /* the hand on the staff */P(`M${31*s} 60Q${20*s} 84 ${27*s} 82`,null,9);P(`M${31*s} 60Q${20*s} 84 ${27*s} 82`,null,5.4,c1);Q(29*s-7,74,14,12,5,W,2)};
const NOSE=['M-1 -5Q-5 4 -4 6Q0 9 4 5','M-5 4A5.5 5 0 1 0 5 4Q3 -1 0 -3','M1 -7Q-9 6 -5 8Q0 10 4 6','M-2 -3Q-6 5 -1 6Q3 7 4 4'];
/* o: look (-1..1), open (0..1.4), brow, mouth ('flat','smile','grin','shut','o','wob'), t */
const eye=(x,y,o,s=1)=>{const h=4.6*o.open*s;if(o.open<.12){P(`M${x-6*s} ${y}Q${x} ${y+3*s} ${x+6*s} ${y}`,null,2);return}E(x,y,6.2*s,h,'#fff',1.8);g.save();g.beginPath();g.ellipse(x,y,6.2*s,h,0,0,7);g.clip();E(x+o.look*3.3*s,y+(o.ly||0)*2,2.7*s,2.9*s,K,0);g.restore();P(`M${x-6.6*s} ${y-h*.55}Q${x} ${y-h*1.5} ${x+6.6*s} ${y-h*.55}`,null,2.2)};
const mouth=(m,y,t,w=1)=>{if(m==='flat')P('M-6 0H6',null,2.2);else if(m==='smile')P('M-8 -2Q0 6 8 -2',null,2.4);else if(m==='grin'){P('M-10 -3Q0 11 10 -3Q0 0 -10 -3Z','#fff',2)}else if(m==='shut'){P('M-7 1Q-3.5 -3 0 0Q3.5 3 7 -1',null,2.4)}else if(m==='o')E(0,1,3.6,4.4,K,0);else if(m==='wob'){const k=sin(t*30)*1.5;P(`M-8 ${(1+k).toFixed(1)}Q-4 ${(-4-k).toFixed(1)} 0 0Q4 ${(4+k).toFixed(1)} 8 ${(-1-k).toFixed(1)}`,null,2.4)}else if(m==='tongue'){P('M-7 -2Q0 3 7 -2Z',K,2);P('M-4 0V9A4 4 0 0 0 4 9V0Z',R,1.8)}};
const HAT='M-21 -13Q-27 -40 -15 -52Q0 -61 15 -52Q27 -40 21 -13Q0 -21 -21 -13Z';
const paintHat=id=>{const L=LOOK[id];P(HAT,K,2);P('M-15 -46Q-19 -36 -17 -24',null,2,'#5a5068');P('M-21 -14Q0 -22 21 -14L21 -19Q0 -28 -21 -19Z',Y,1.6);P('M18 -22Q30 -34 23 -52Q15 -42 17 -24Z',L.pl,2)};
const head=(id,o)=>{const L=LOOK[id],w=L.w,h=L.t,m=o.trick>0?id:'';
 if(!o.nohair)for(const s of[-1,1]){at(s*(w+3),2,()=>{E(0,-6,6.5,8,L.h,2);E(1*s,8,8,8,L.h,2);E(1*s,8,3.4,3.4,null,1.6)})}
 P(`M${-w} -10Q${-w} ${h*.8} 0 ${h}Q${w} ${h*.8} ${w} -10Q${w} -22 0 -22Q${-w} -22 ${-w} -10Z`,o.skin||'#fffdf4',2.2);
 if(o.blush){g.globalAlpha=.75*o.blush;E(-w*.62,7,4.4,3.2,PK,0);E(w*.62,7,4.4,3.2,PK,0);g.globalAlpha=1}
 if(!o.noface){eye(-8,-3,o);eye(8,-3,o.r||o);const b=o.brow||0;P(`M-14 ${-12+b*2}Q-8 ${-15-b*2} -3 ${-11-b}`,null,2.4,L.h===W||L.h===Y?K:K);P(`M14 ${-12+(o.br??b)*2}Q8 ${-15-(o.br??b)*2} 3 ${-11-(o.br??b)}`,null,2.4);at(0,3,()=>P(NOSE[L.nose],null,2));at(0,14,()=>mouth(o.mouth,0,o.t))}
 if(!o.nohat)paintHat(id)};
/* white glove. a: which way the finger points */
const glove=(x,y,a,t,s=1)=>at(x,y,()=>{Q(-8,-8,16,17,7,W,2.2);P(`M4 -5Q${13+sin(t*22)*2} -8 14 -2Q12 2 4 2Z`,W,2.2);P('M-7 4Q-13 1 -8 -5',W,2.2);P('M-3 -2V4M1 -2V4',null,1.3);Q(-10,7,18,6,3,Y,2)},s,s,a);

/* ---- the King. m: mirth 0..1, puff, lid (0 shut..1), look, ly, brow, big: laughing (0..1), hand ---- */
const paintKing=()=>{ /* the parts that don't move: throne and robe */
 P('M-92 120V-52Q-92 -78 -66 -78Q-60 -112 0 -116Q60 -112 66 -78Q92 -78 92 -52V120Z',R,3);inside('M-80 120V-48Q-80 -66 -60 -66Q-52 -100 0 -103Q52 -100 60 -66Q80 -66 80 -48V120Z',()=>cloth('dia',R,Y,-84,-106,170,230));P('M-80 120V-48Q-80 -66 -60 -66Q-52 -100 0 -103Q52 -100 60 -66Q80 -66 80 -48V120Z',null,2);
 for(const s of[-1,1]){E(s*79,-78,11,11,Y,2.6);suit('h',s*79,-78,.7,R)}suit('s',0,-108,1.3,K,0)};
const paintRobe=()=>{const r='M-88 124Q-86 62 -44 50H44Q86 62 88 124Z';P(r,B,3);inside(r,()=>cloth('zig',B,Y,-90,46,180,82));P(r,null,3);P('M-20 44Q-58 52 -62 124H-34Q-34 84 -8 62ZM20 44Q58 52 62 124H34Q34 84 8 62Z',W,2.4);for(const[x,y]of[[-44,70],[-51,92],[-40,106],[44,70],[51,92],[40,106]])P(`M${x} ${y-4}L${x-2.6} ${y+4}H${x+2.6}Z`,K,0)};
const CROWN='M-38 -30L-46 -66L-24 -50L-14 -76L0 -54L14 -76L24 -50L46 -66L38 -30Q0 -42 -38 -30Z';
const BAND=()=>P('M-38 -31Q0 -43 38 -31L37 -22Q0 -34 -37 -22Z',W,2.4);
const CRART=[
 ()=>{P(CROWN,Y,3);for(const[x,y,c]of[[-46,-68,R],[-14,-79,B],[14,-79,B],[46,-68,R]])E(x,y,4.6,4.6,c,2);BAND();suit('d',0,-35,.5,R);suit('h',-22,-32,.42,R);suit('h',22,-32,.42,R);suit('s',-11,-46,.6,K);suit('c',11,-46,.6,K)},
 ()=>{const d='M-41 -24Q-46 -78 0 -82Q46 -78 41 -24Q0 -36 -41 -24Z';P(d,R,3);inside(d,()=>cloth('zig',R,W,-46,-84,92,64));P(d,null,3);P('M-42 -27Q0 -39 42 -27L41 -18Q0 -30 -41 -18Z',Y,2.4);for(const[x,y]of[[-7,-86],[7,-86],[0,-93],[-9,-95],[9,-95]])E(x,y,7,7,Y,2)},
 ()=>{P('M36 -44Q60 -50 84 -43',null,11);P('M36 -44Q60 -50 84 -43',null,6,BR);P('M-41 -24L-38 -68Q0 -78 38 -68L41 -24Q0 -37 -41 -24Z','#b9b2c4',3);P('M-30 -62L-32 -36',null,4,'#e6e2ee');P('M-44 -27Q0 -40 44 -27L43 -19Q0 -32 -43 -19Z','#8f88a0',2.4)},
 t=>{P('M-34 -28L2 -104L34 -28Q0 -42 -34 -28Z',B,3);inside('M-34 -28L2 -104L34 -28Q0 -42 -34 -28Z',()=>{for(let i=0;i<14;i++)E(-30+i*23%62,-90+i*17%64,4.4,4.4,[Y,W,R][i%3],0)});P('M-34 -28L2 -104L34 -28Q0 -42 -34 -28Z',null,3);for(let i=0;i<7;i++){const a=i/7*TAU+t;E(2+cos(a)*7,-106+sin(a)*7,5,5,i%2?R:Y,1.8)}P('M-36 -30q6 8 12 -3q6 7 12 -2q6 6 12 0q6 7 12 2q6 8 12 3l10 6Q0 -32 -37 -22Z',Y,2)},
 ()=>{for(const[y,n,q]of[[-36,6,12],[-54,5,12],[-71,4,11],[-86,2,11]])for(let i=0;i<n;i++){const x=(i-(n-1)/2)*15.6;E(x,y,q,q-1,W,2.6);E(x,y,q*.45,q*.4,null,1.8)}P('M0 -100Q-16 -112 -17 -100Q-16 -90 0 -100Q16 -112 17 -100Q16 -90 0 -100Z',R,2.2)},
 t=>{for(const[x,c]of[[-22,W],[22,LB]])E(x,-46,10,13,c,2.2);at(0,-40,()=>goose(t),.82);P('M-46 -46Q-44 -20 0 -24Q44 -20 46 -46Q22 -34 0 -35Q-22 -34 -46 -46Z',BR,3);P('M-40 -38L-14 -28M-20 -36L8 -28M4 -33L34 -38M14 -28L40 -34M-46 -46L-54 -54M46 -46L55 -52',null,2)},
 t=>{for(const[w,h,y,c]of[[38,20,-26,W],[28,19,-45,PK],[18,18,-63,W]]){Q(-w,y-h,w*2,h+3,4,c,2.6);P(`M${-w} ${y-h+6}${'q4.75 8 9.5 0'.repeat(Math.round(w*2/9.5))}`,null,2.6,R)}for(const x of[-10,0,10]){P(`M${x} -81V-90`,null,3,B);P(`M${x} -91Q-${4-x} -96 ${x+wig(t+x,9,1)} -103Q${x+4} -96 ${x} -91Z`,Y,1.6)}},
 t=>{for(let i=0;i<13;i++){const a=-Math.PI+i/12*Math.PI,l=i%2?34:48;at(0,-38,()=>P(`M-7 -24L0 ${-24-l-wig(t+i,3,2)}L7 -24Z`,i%2?R:Y,2.4),1,1,a+Math.PI/2)}P('M-38 -24Q-38 -70 0 -70Q38 -70 38 -24Q0 -37 -38 -24Z',Y,3);for(const x of[-13,13])P(`M${x-6} -48Q${x} -55 ${x+6} -48`,null,2.6);P('M-9 -42Q0 -35 9 -42',null,2.6);BAND()}];
const king=(o,t)=>{const m=o.m,sh=o.shake?sin(t*46)*o.shake*2.4:0;
 at(sh,-(o.big||0)*6,()=>{
  /* hair rolls */for(const s of[-1,1]){E(s*41,-14,12,13,W,2.6);E(s*46,9,14,14,W,2.6);E(s*46,9,7,7,null,2);E(s*41,-14,5.5,5.5,null,2)}
  P('M-36 -20Q-38 34 0 46Q38 34 36 -20Q34 -38 0 -38Q-34 -38 -36 -20Z','#fffdf4',2.8);
  const pf=o.puff||0;if(m>.15||pf){g.globalAlpha=clamp(m*.7+pf*.6,0,1);E(-24,10,8+pf*6,6+pf*5,PK,0);E(24,10,8+pf*6,6+pf*5,PK,0);g.globalAlpha=1}
  if(pf>.05){P(`M-33 4Q${-46-pf*7} 14 -28 26`,'#fffdf4',2.4);P(`M33 4Q${46+pf*7} 14 28 26`,'#fffdf4',2.4);g.globalAlpha=.7;E(-32-pf*4,14,6*pf,5*pf,PK,0);E(32+pf*4,14,6*pf,5*pf,PK,0);g.globalAlpha=1}
  /* eyes */const L=o.lid;for(const s of[-1,1]){if(L<.1)P(`M${s*16-10} -4Q${s*16} ${o.happy?-13:3} ${s*16+10} -4`,null,3);else{const h=7.5*L;E(s*16,-4,10,h,'#fff',2.4);g.save();g.beginPath();g.ellipse(s*16,-4,10,h,0,0,7);g.clip();E(s*16+o.look*5,-4+(o.ly||0)*3,4.4,4.8,K,0);E(s*16+o.look*5+1.4,-5.6+(o.ly||0)*3,1.3,1.3,'#fff',0);g.restore();P(`M${s*16-11} ${-4-h*.4}Q${s*16} ${-4-h*1.5} ${s*16+11} ${-4-h*.4}`,null,3)}
   P(`M${s*14-11} ${13-1}Q${s*14} ${16} ${s*14+9} ${12}`,null,1.4);const b=o.brow;P(`M${s*7} ${-17+(b<0?-b*4:0)-Math.max(0,b)*4}Q${s*16} ${-24-b*4} ${s*29} ${-15-b*5}`,null,5)}
  P('M2 -10Q-12 8 -8 13Q0 19 9 12','#fffdf4',2.4);
  /* beard */P('M-34 12Q-20 18 -14 22Q0 17 14 22Q20 18 34 12Q38 40 20 50Q22 62 10 60Q6 70 0 66Q-6 70 -10 60Q-22 62 -20 50Q-38 40 -34 12Z',W,2.6);for(const[x,y,r]of[[-20,40,6],[20,40,6],[-8,52,5],[8,52,5]])E(x,y,r,r,null,1.8);
  /* mouth */const y=29;if(o.big>.05){const h=20*o.big;P(`M-17 ${y-4}Q0 ${y-9} 17 ${y-4}Q16 ${y+h} 0 ${y+h}Q-16 ${y+h} -17 ${y-4}Z`,K,2.6);inside(`M-17 ${y-4}Q0 ${y-9} 17 ${y-4}Q16 ${y+h} 0 ${y+h}Q-16 ${y+h} -17 ${y-4}Z`,()=>{E(0,y+h,11,7*o.big,R,0);Q(-13,y-10,26,7,2,'#fff',1.4)})}
  else if(pf>.3){P(`M-7 ${y}Q-3 ${y-4} 0 ${y}Q4 ${y+4} 8 ${y-1}`,null,3);P(`M-10 ${y-3}V${y+3}M10 ${y-4}V${y+2}`,null,2)}
  else{const l=o.corner*9,q=mix(-3,7,m);P(`M-12 ${(y+2-m*4).toFixed(1)}Q0 ${(y+q).toFixed(1)} 12 ${(y+2-m*4-l*.8).toFixed(1)}`,null,3.2);if(o.corner>.2)P(`M15 ${y-l-2}Q19 ${y-l+2} 17 ${y-l+6}`,null,1.8)}
  P('M-3 18Q-16 14 -25 23Q-13 27 0 21Q13 27 25 23Q16 14 3 18Z',W,2.4);
  if(o.tear){for(const s of[-1,1])P(`M${s*28} 2Q${s*38} ${12+sin(t*9)*3} ${s*32} ${16+sin(t*9)*3}Q${s*26} 12 ${s*28} 2Z`,LB,1.8)}
  at(0,-32,()=>at(0,0,()=>{g.translate(0,32);CRART[o.crown??meta.crown](t)}),1,1,(o.tilt||0));
 });
 /* sceptre hand */at(-66,86,()=>{P('M0 34L-6 -50',null,7);P('M0 34L-6 -50',null,3.6,Y);suit('c',-7,-58,1.35,Y,2.4);Q(-12,-2,22,18,8,W,2.4);P('M-9 4H7M-9 9H7',null,1.4)});
 if(o.ear){const k=ease(o.ear);at(62,mix(110,8,k),()=>{P('M10 60Q18 20 4 8',null,19);P('M10 60Q18 20 4 8',null,14,B);Q(-10,-14,20,24,9,W,2.4);P('M-4 -12V-2M2 -13V-2',null,1.4)},1,1,.1)}
 else if(o.over){at(0,mix(120,34,ease(o.over)),()=>{P('M40 60Q34 20 8 6',null,20);P('M40 60Q34 20 8 6',null,15,B);Q(-22,-9,42,20,9,W,2.6);P('M-12 -8V4M-2 -9V4M8 -9V4',null,1.6)})}};

/* ---- the Captain. face: 0 to the side (dir), 1 to us ---- */
const CAPC=()=>{P('M-46 130Q-50 60 -34 44Q0 32 34 44Q50 60 46 130Z',B,3);P('M-12 40H12L10 130H-10Z',W,2.2);for(let y=56;y<120;y+=16){E(-19,y,3,3,Y,1.6);E(19,y,3,3,Y,1.6);P(`M-15 ${y}H15`,null,2,Y)}for(const s of[-1,1]){P(`M${s*24} 42Q${s*50} 36 ${s*50} 56Q${s*36} 62 ${s*24} 54Z`,Y,2.4);for(const x of[30,37,44])P(`M${s*x} 56V66`,null,2.4,Y)}P('M-20 34Q0 48 20 34V44Q0 58 -20 44Z',R,2.2)};
const capHat=(d)=>{P('M-30 -20Q-40 -70 -20 -84Q0 -92 20 -84Q40 -70 30 -20Q0 -32 -30 -20Z',K,3);P('M-22 -76Q-29 -58 -25 -34',null,2.4,'#5a5068');P('M-30 -20Q0 -33 30 -20L30 -28Q0 -42 -30 -28Z',Y,2);suit('s',d*7,-52,1.5,Y);P(`M${-d*24} -40Q${-d*52} -66 ${-d*34} -98Q${-d*16} -78 ${-d*20} -42Z`,R,2.4)};
const captain=(o,t)=>{const d=o.dir,tw=o.twitch?sin(t*40)*o.twitch*3:0;
 g.save();g.translate(0,o.bob||0);CAPC();
 if(o.face>.5){const k=o.pop||1;P('M-27 -22Q-30 30 0 38Q30 30 27 -22Z','#ffe9d2',3);for(const s of[-1,1])E(s*29,2,5,8,'#ffe9d2',2.4);
  at(0,-6,()=>{for(const s of[-1,1]){E(s*12,0,11,13,'#fff',2.8);E(s*12+(o.look||0)*4,2,4,4.6,K,0)}P('M-27 -13L-4 -8M27 -13L4 -8',null,5.4)},k,k);
  E(0,12,9,8,PK,2.6);P('M0 18Q-18 12 -44 26Q-28 36 0 25Q28 36 44 26Q18 12 0 18Z',K,2);P('M-5 32H5',null,2.4)}
 else if(o.face<-.5){P('M-27 -22Q-28 34 0 36Q28 34 27 -22Z',K,3);P('M-20 6Q0 12 20 6M-18 18Q0 24 18 18',null,2,'#5a5068')}
 else{g.save();g.scale(d,1);P('M-24 -22Q-28 34 4 38Q24 34 24 14L25 -22Z','#ffe9d2',3);P('M-24 -20Q-30 14 -14 26Q-6 10 -10 -20Z',K,2);E(-9,3,5,7.5,'#ffe9d2',2.4);
  if(o.eyes)E(14,-7,7.5,8.5,'#fff',2.4),E(13+(o.look||0)*3,-6,3.4,3.8,K,0);else{E(15,-6,5,5.4,'#fff',2.2);E(17,-6,2.6,3,K,0)}P(`M6 ${-15-tw}L24 ${-17-tw}`,null,5);
  E(30,8+(o.sniff?sin(t*26)*2:0),10,8,PK,2.6);P(`M26 18Q10 12 -8 ${30+tw}Q12 ${38+tw} 26 25Q36 ${34-tw} 46 ${27-tw}Q40 12 26 18Z`,K,2);g.restore()}
 capHat(o.face>.5?1:d);if(o.hand)at(d*30,-4+sin(t*24)*4,()=>{P('M8 50Q16 20 0 6',null,17);P('M8 50Q16 20 0 6',null,12,B);Q(-9,-9,18,17,7,W,2.4)});g.restore()};

/* ---------- the forty-five tricks. Origin: the middle of the face. Top of the hat: about -56 ---------- */
const GN='#3b8f3f',DG='#1f5e2f',BR='#8a4a1c';
const wig=(t,s=1,a=1)=>sin(t*s)*a;
const goose=(t,c)=>{at(0,0,()=>{P('M-28 0Q-34 -22 -8 -24Q10 -26 12 -10Q18 -30 14 -42Q12 -56 24 -56Q36 -54 32 -42Q30 -30 32 -12Q32 6 0 8Q-22 8 -28 0Z','#fff',2.4);P('M-20 -8Q-6 -18 6 -8Q0 2 -16 0Z',CR,2);P(`M32 -50L46 ${-47+wig(t,3)}L33 -43Z`,Y,2);E(26,-49,2.2,2.6,K,0);if(c){P('M16 -56L15 -70L21 -64L25 -73L29 -64L35 -69L33 -55Q24 -60 16 -56Z',Y,2)}})};
const flower=(x,y,r,c,m,t,n=8)=>at(x,y,()=>{for(let i=0;i<n;i++){const a=i/n*TAU;E(cos(a)*r*.8,sin(a)*r*.8,r*.5,r*.32,c,1.6,K,a)}E(0,0,r*.5,r*.5,m,1.8)},1,1,wig(t,1.4,.12));
const balloon=(x,y,r,c,x0,y0)=>{P(`M${x} ${y+r}Q${(x+x0)/2+4} ${(y+y0)/2} ${x0} ${y0}`,null,1.4);E(x,y,r*.88,r,c,2);P(`M${x-3} ${y+r+3}L${x} ${y+r-1}L${x+3} ${y+r+3}Z`,c,1.6);P(`M${x-r*.45} ${y-r*.2}Q${x-r*.4} ${y-r*.6} ${x-r*.05} ${y-r*.65}`,null,2,'#ffffffb0')};
let WORN=0;/* 1 while somebody else than a guard wears it: then the guard's own face is left out */
const TR={
 me:[t=>{},t=>{},t=>{},t=>{for(const s of[-1,1])at(s*20,-2,()=>P(`M0 -8Q${s*26} -26 ${s*24} 2Q${s*22} 18 0 10Z`,'#fffdf4',2.2),1,1,wig(t,7,.12)*s)},t=>{for(const s of[-1,1])at(s*20,-2,()=>P(`M0 -8Q${s*30} -34 ${s*26} 2Q${s*22} 24 0 10Z`,PK,2.2),1,1,wig(t,11,.2)*s)},
  t=>{for(const s of[-1,1]){E(s*24,-4,8,8,W,2.2);E(s*27,10,9,9,W,2.2);E(s*27,10,4,4,null,1.4)}P('M-21 8Q-12 12 -9 15Q0 12 9 15Q12 12 21 8Q24 28 13 34Q14 42 6 41Q3 47 0 44Q-3 47 -6 41Q-14 42 -13 34Q-24 28 -21 8Z',W,2.4);E(0,20,7,4.6,K,1.6);E(0,22,4,2,R,0);P('M-2 11Q-10 8 -16 14Q-8 17 0 13Q8 17 16 14Q10 8 2 11Z',W,2);at(0,-16,()=>{P(CROWN,Y,3);for(const[x,y,c]of[[-46,-68,R],[-14,-79,B],[14,-79,B],[46,-68,R]])E(x,y,4.6,4.6,c,2);P('M-38 -31Q0 -43 38 -31L37 -22Q0 -34 -37 -22Z',W,2.4);suit('h',0,-34,.5,R)},.62,.62,wig(t,3,.07))}],
 pim:[t=>P(`M0 10Q-8 5 -14 11Q-22 16 -21 7M0 10Q8 5 14 11Q22 16 21 7`,null,3.6),
  t=>{TR.pim[0](t);E(-8,-3,8.6,8.6,null,2.8);E(8,-3,8.6,8.6,null,2.8);P('M-17 -4L-21 -7M17 -4L21 -7',null,2.4)},
  t=>{TR.pim[1](t);for(const s of[-1,1])E(s*14,8,5.4,5.4,R,2);E(0,5,5.4,5.4,R,2)},
  t=>{P(`M-20 4Q-22 30 -16 52Q-20 74 -8 ${88+wig(t,2,2)}Q-2 78 2 ${92-wig(t,2,2)}Q8 78 14 84Q18 60 17 44Q22 26 20 4Q12 14 0 12Q-12 14 -20 4Z`,K,2);P('M-9 26Q-13 44 -8 62M0 28V74M9 26Q13 44 9 62',null,2,'#6a607a');TR.pim[1](t)},
  t=>{/* a second face drawn upside down on the first */TR.pim[3](t);at(0,-2,()=>{P('M-20 -12Q-20 18 0 22Q20 18 20 -12Q18 -20 0 -20Q-18 -20 -20 -12Z',Y,2.2);at(0,0,()=>{eye(-8,-2,{open:1.3,look:wig(t,3)});eye(8,-2,{open:1.3,look:-wig(t,3)});P('M-10 8Q0 20 10 8Z',R,2.2);P('M-5 9.4H5V13H-5Z','#fff',1.2);P('M-15 -13L-4 -9M15 -13L4 -9',null,3);suit('h',-15,7,.42,R);suit('h',15,7,.42,R)},1,1,Math.PI+wig(t,4,.08))})},
  t=>{/* each end a swing, and a mouse on it */P('M0 8Q-16 -2 -30 8Q-46 18 -44 0Q-42 -12 -33 -7Q-28 -2 -34 2M0 8Q16 -2 30 8Q46 18 44 0Q42 -12 33 -7Q28 -2 34 2',null,7.4);P('M-8 6Q-18 2 -28 8M8 6Q18 2 28 8',null,1.6,'#6a607a');for(const d of[-1,1])at(d*36,11,()=>{P('M-7 0V34M7 0V34',null,1.8,Y);Q(-10,33,20,4,1,BR,1.6);P(`M6 30Q${16+wig(t,5,3)} 34 14 44`,null,2.2,PK);E(0,25,6,7.4,'#b9b2c4',2);E(0,15,5.4,5,'#b9b2c4',1.8);for(const q of[-1,1]){E(q*5,10,3.2,3.2,PK,1.6);E(q*2,14,1,1.3,K,0)}E(0,17,1.2,1,K,0)},1,1,wig(t*1+d,3,.34))}],
 grigg:[t=>at(0,-54,()=>{P('M-22 0H22L14 12H-14Z',W,2.2);P('M0 0V-20L13 -2Z',W,2.2);P('M0 0L-9 -2L0 -14Z',CR,2)},1,1,wig(t,2.4,.07)),
  t=>at(0,-52,()=>{P('M-16 -2Q-20 -24 0 -26Q20 -24 16 -2Q0 6 -16 -2Z',B,2.4);P('M16 -16Q28 -18 28 -28L33 -27Q32 -8 15 -7',B,2.4);P('M-16 -18Q-31 -20 -28 -8Q-25 -1 -15 -4',null,5);P('M-16 -18Q-31 -20 -28 -8Q-25 -1 -15 -4',null,2,B);P('M-9 -25Q0 -34 9 -25Z',B,2.2);E(0,-32,3,3,Y,1.8);suit('d',0,-12,.7,W);P(`M32 -32Q${36+wig(t,4,3)} -38 32 -44`,null,2,'#fff')}),
  t=>at(0,-50,()=>{P('M-17 -24H17L12 2H-12Z','#c8501f',2.4);P('M-20 -30H20V-21H-20Z','#c8501f',2.4);P('M0 -30Q-3 -44 0 -52',null,3,GN);P('M0 -38Q-14 -46 -16 -36Q-8 -30 0 -38Z',GN,1.8);flower(0,-58,11,R,Y,t)},1,1,wig(t,2,.05)),
  t=>{let y=-50;for(const[w,h,c,b]of[[21,13,R,Y],[18,14,W,K],[16,12,B,W],[13,13,Y,R],[10,12,R,W]]){at(wig(t,2.6,(-y-50)*.09),y,()=>{P(`M${-w*1.4} 2Q0 7 ${w*1.4} 2Q0 -3 ${-w*1.4} 2Z`,c,2.2);P(`M${-w} 1L${-w*.85} ${-h}Q0 ${-h-4} ${w*.85} ${-h}L${w} 1Q0 5 ${-w} 1Z`,c,2.2);P(`M${-w} 0Q0 4 ${w} 0L${w*.96} -4Q0 0 ${-w*.96} -4Z`,b,1.2)});y-=h}},
  t=>at(0,-48,()=>{Q(-17,-52,34,54,1,R,2.4);inside('M-17 -52H17V2H-17Z',()=>{for(let j=0;j<6;j++){P(`M-17 ${-52+j*9}H17`,null,1.6);for(let i=-1;i<3;i++)P(`M${i*12-6+(j%2?6:0)} ${-52+j*9}V${-43+j*9}`,null,1.6)}});Q(-21,-60,42,10,2,W,2.4);for(let i=0;i<4;i++){const q=(t*.5+i/4)%1;g.globalAlpha=1-q;E(6+sin(q*5+i)*8+q*12,-66-q*46,6+q*11,5+q*9,W,2);g.globalAlpha=1}}),
  t=>at(0,-46,()=>{const lit=(x,y,i)=>P(`M${x-3} ${y+9}V${y}Q${x} ${y-5} ${x+3} ${y}V${y+9}Z`,sin(t*1.7+i*2.3)>-.6?Y:K,1.6);P('M-32 4V-34H32V4Q0 12 -32 4Z',W,2.6);for(const[x,h,c]of[[-30,58,B],[30,58,B],[0,78,R]]){Q(x-9,-h,18,h+2-(x?0:30),1,x?CR:W,2.4);P(`M${x-12} ${-h}L${x} ${-h-22}L${x+12} ${-h}Z`,c,2.4);P(`M${x} ${-h-22}V${-h-33}`,null,2);P(`M${x} ${-h-33}l${12+wig(t*1+x,6,2)} 4l-12 4Z`,Y,1.6);lit(x,-h+12,x)}for(let i=-3;i<4;i++)if(i)Q(i*8-3,-39,6,7,0,W,1.8);for(const x of[-17,17]){lit(x,-22,x);lit(x,-8,x+1)}lit(-30,-20,4);lit(30,-20,5);P('M-7 5V-8Q0 -17 7 -8V5Z',BR,2.2);E(4,-3,1,1,Y,0)},1,1,wig(t,1.6,.035))],
 dot:[t=>at(8,-52,()=>P('M0 4Q-6 -20 10 -38Q16 -22 4 -6Z',B,2.2),1,1,wig(t,3,.1)),
  t=>at(0,-56,()=>{E(0,-10,12,15,W,2.4);E(-4,-14,2,2.4,B,0);E(5,-6,2.4,2,B,0);E(3,-18,1.6,1.6,B,0)},1,1,wig(t,3.4,.13)),
  t=>at(0,-52,()=>{E(-9,-10,8,10,W,2);E(8,-11,8,10,LB,2);E(0,-13,8,10,W,2);P('M-25 -8Q-20 8 0 8Q20 8 25 -8Q12 -2 0 -3Q-12 -2 -25 -8Z',BR,2.4);P('M-20 -2L-6 4M-10 -2L6 5M2 -1L18 -3M-26 -8L-31 -13M25 -8L31 -12M12 4L20 0',null,1.8)}),
  t=>at(0,-54,()=>goose(t),1,1,wig(t,2.2,.05)),
  t=>{at(0,-54,()=>goose(t,1),1.12,1.12,wig(t,2.2,.05));for(const[i,x]of[[0,-27],[1,27]])at(x,34+Math.abs(sin(t*5+i))*-4,()=>{E(0,0,8,7,Y,2);E(3,-8,5.4,5,Y,2);P('M8 -9L13 -7L8 -6Z',R,1.4);E(4,-9,1.2,1.2,K,0)})},
  t=>at(0,-50,()=>{const n=wig(t,2.4,6);for(const s of[-1,1]){P(`M${s*9} -6L${s*17} 6L${s*25} 30`,null,5);P(`M${s*9} -6L${s*17} 6L${s*25} 30`,null,2.4,PK);P(`M${s*25} 30l-6 6M${s*25} 30l${s*6} 6`,null,2.4)}P(`M4 -30Q${22+n} -52 ${10+n} -82`,null,11);P(`M4 -30Q${22+n} -52 ${10+n} -82`,null,6.4,PK);for(const[x,y]of[[-30,-26],[-34,-14],[-26,-36]])E(x+wig(t+y,4,1),y,10,7,'#fff',2,K,.5);P('M-28 -10Q-32 -38 0 -38Q28 -38 27 -14Q16 4 -4 3Q-22 2 -28 -10Z',K,2.4);for(const[x,y]of[[-16,-14],[-4,-10],[8,-15],[-8,-25]])P(`M${x-6} ${y}q6 8 12 0`,null,2,'#6a607a');at(10+n,-88,()=>{E(0,0,12,10,PK,2.4);P('M9 -2L26 2L9 7Z',Y,2);for(const q of[-5,5]){E(q,-6,5.4,6.4,'#fff',2);E(q+1.6,-5,2.2,2.8,K,0)}P('M-4 -11l-5 -9M0 -13v-10M4 -11l5 -9',null,2)},1,1,wig(t,3,.12))})],
 bram:[t=>{P(`M0 -1Q4 -12 ${10+wig(t,3)} -14`,null,2,GN);E(0,5,6.6,6.4,R,2);E(-2,3,1.6,1.4,'#fff',0)},
  t=>{TR.bram[0](t);for(const s of[-1,1])for(let i=0;i<4;i++)at(s*(25+wig(t*3+i,1,1.2)),4+i*13,()=>Q(-5,-6,10,13,5,'#b8412a',2))},
  t=>{TR.bram[1](t);at(0,-50,()=>{P('M-26 -8Q-22 -22 0 -23Q22 -22 26 -8Z',Y,2.4);P('M-9 -13L-6 -18M0 -13V-19M9 -13L6 -18',null,2);P('M-29 -9H29L21 6H-21Z',W,2.4);P('M-28 -8Q-23 -14 -18 -8Q-13 -14 -8 -8Q-3 -14 2 -8Q7 -14 12 -8Q17 -14 22 -8Q25 -12 28 -8',Y,2);P(`M-4 -26Q${-9+wig(t,3,3)} -32 -4 -38M6 -26Q${11-wig(t,3,3)} -32 6 -38`,null,2,'#fff')})},
  t=>{const q=wig(t,8,.09);TR.bram[0](t);at(0,-50,()=>{E(0,2,31,6,W,2.4);at(0,0,()=>{P('M-24 0Q-24 -12 -18 -14Q-19 -26 -12 -28Q-11 -39 0 -40Q11 -39 12 -28Q19 -26 18 -14Q24 -12 24 0Q0 6 -24 0Z',R,2.4);P('M-15 -5Q-14 -16 -9 -24',null,3,'#ff9a94');E(0,-43,4,4,W,2)},1+q,1-q,q*.6)})},
  t=>at(0,-48,()=>{for(const[w,h,y]of[[30,18,0],[22,17,-18],[14,16,-35]]){Q(-w,y-h,w*2,h+2,4,W,2.4);P(`M${-w} ${y-h+6}${Array.from({length:Math.round(w/4)},(_,i)=>`q4 7 8 0`).join('')}`,null,2.4,R)}E(-20,-9,2.6,2.6,B,0);E(0,-7,2.6,2.6,B,0);E(20,-9,2.6,2.6,B,0);for(const x of[-5,5])at(x,-51,()=>{P('M-4 0Q-5 -9 0 -10Q5 -9 4 0Z',x<0?K:'#fff',1.8);E(0,-13,3.6,3.6,'#fffdf4',1.8)})},1,1,wig(t,2,.03)),
  t=>{TR.bram[0](t);at(0,-48,()=>{E(0,2,42,7,W,2.4);for(const x of[-31,31])at(x,0,()=>{P('M-6 0Q0 -6 6 0Z',Y,1.8);Q(-3,-26,6,24,1,W,1.8);P(`M0 -27Q-6 -33 ${wig(t+x,9,1.4)} -43Q6 -33 0 -27Z`,Y,1.8)});E(-18,-4,7,6,GN,1.8);E(19,-4,6.4,6,R,1.8);E(13,-9,5.4,5,Y,1.8);P('M-22 -4Q-26 -32 0 -34Q26 -32 22 -4Q0 4 -22 -4Z','#c98a4a',2.6);P('M-18 -10Q-32 -22 -27 -33M18 -10Q32 -22 27 -33',null,8);P('M-18 -10Q-32 -22 -27 -33M18 -10Q32 -22 27 -33',null,4,'#c98a4a');for(const s of[-1,1]){E(s*27,-37,5,4.4,W,1.8);P(`M${s*11} -24Q${s*17} -18 ${s*16} -10`,null,1.8,'#f0c48a')}for(let i=0;i<3;i++)P(`M${-9+i*9} -38Q${-14+i*9+wig(t+i,3,3)} -46 ${-9+i*9} -54`,null,2.2,'#fff')},1,1,wig(t,2,.03))}],
 loft:[t=>at(0,31,()=>{P('M0 0Q-20 -14 -21 0Q-20 14 0 0Q20 14 21 0Q20 -14 0 0Z',PK,2.4);E(0,0,4.6,4.6,R,2)},1+wig(t,4,.05)),
  t=>{at(0,30,()=>{for(let i=-5;i<=5;i++){const a=i*.27;E(sin(a)*31,cos(a)*9-4,8,10,W,2.2,K,a*.4);P(`M${sin(a)*31} ${cos(a)*9-9}v9`,null,1.4)}});at(0,34,()=>TR.loft[0](t),.8)},
  t=>{for(let i=-6;i<=6;i++){const a=i*.25;E(sin(a)*30,34+cos(a)*8+wig(t*3+i,1,1),9,8,i%2?R:PK,2)}for(let i=0;i<4;i++){E(-24-i,46+i*12,8,8,i%2?R:PK,2);E(25+i*.5,46+i*12,8,8,i%2?PK:R,2)}},
  t=>{TR.loft[2](t);P('M-29 14Q-42 -46 0 -62Q42 -46 29 14Q24 -22 0 -23Q-24 -22 -29 14Z',W,2.6);for(let i=-4;i<=4;i++){const a=i*.36;E(sin(a)*27,-8-cos(a)*20,6,6,PK,1.8)}suit('h',0,-48,1,R,1.8);TR.loft[0](t)},
  t=>{g.globalAlpha=.82;P(`M-20 -46Q${-44+wig(t,2,2)} 20 -36 96H36Q${44+wig(t,2,2)} 20 20 -46Q0 -56 -20 -46Z`,W,2.2);g.globalAlpha=1;P(`M-36 96${'q4.5 -8 9 0'.repeat(8)}`,null,2);P('M-21 6Q-26 -40 0 -46Q26 -40 21 6L24 96H-24Z',null,0);if(!WORN)head('loft',{open:.9,look:wig(t,1.5),ly:-.3,brow:.8,mouth:'smile',t,nohat:1,blush:1});P('M-19 -20L-22 -38L-9 -29L0 -44L9 -29L22 -38L19 -20Q0 -28 -19 -20Z',Y,2.4);for(const x of[-16,0,16])flower(x,-20+Math.abs(x)*.12,6,x?PK:R,W,t,5);at(0,64,()=>{for(const[x,y]of[[-10,-3],[10,-3],[0,-8],[-5,3],[6,4]])flower(x,y,7,x%4?R:W,Y,t,6);P('M-8 8L-4 24H4L8 8Z',W,2)})},
  t=>{/* the tail opens behind, so the face is drawn again in front */for(const L of[[13,86,8],[9,62,6.6]])for(let i=0;i<L[0];i++){const a=(i/(L[0]-1)-.5)*2.9+wig(t,1.6,.03),x=sin(a)*L[1],y=-8-cos(a)*L[1];P(`M${WORN?(x*.45).toFixed(1):0} ${WORN?(y*.45).toFixed(1):6}L${(x*.93).toFixed(1)} ${(y*.93).toFixed(1)}`,null,3.4,GN);at(x,y,()=>{E(0,0,L[2],L[2]*1.45,i%2?GN:'#4aa85a',2);E(0,-1,L[2]*.62,L[2]*.8,Y,1.4);E(0,0,L[2]*.34,L[2]*.42,B,0)},1,1,a)}if(!WORN){head('loft',{open:1,look:wig(t,1.2),ly:-.4,brow:1.2,mouth:'smile',t,nohat:1,blush:1});P('M-18 -14Q-20 -34 0 -36Q20 -34 18 -14Q0 -24 -18 -14Z',B,2.4);for(const x of[-7,0,7]){P(`M${x*.5} -35L${x*1.3} -50`,null,2);E(x*1.3,-52,3,3.4,x?Y:R,1.6)}}for(let i=-5;i<=5;i++){const a=i*.27;E(sin(a)*29,cos(a)*9+22,7,8,i%2?B:GN,2)}}],
 fen:[t=>at(0,-54,()=>{P('M0 4V-12',null,3,GN);P('M0 -10Q-16 -22 -18 -8Q-8 -2 0 -10ZM0 -10Q14 -24 18 -10Q8 -3 0 -10Z',GN,2)},1,1,wig(t,3,.1)),
  t=>at(0,-54,()=>{P('M0 4V-24',null,3,GN);P('M0 -4Q-14 -14 -16 -3Q-8 3 0 -4Z',GN,2);flower(0,-30,13,W,Y,t,9)},1,1,wig(t,2,.09)),
  t=>at(0,-52,()=>{P('M0 4V-34',null,4,GN);P('M0 -6Q-20 -18 -22 -4Q-10 4 0 -6ZM0 -12Q18 -24 21 -11Q10 -3 0 -12Z',GN,2);flower(0,-44,21,Y,BR,t,12)},1,1,wig(t,1.7,.07)),
  t=>at(0,-46,()=>{const h='M-30 2Q-38 -14 -26 -22Q-34 -38 -22 -40Q-14 -30 -6 -28Q0 -30 4 -36Q0 -56 16 -58Q30 -58 28 -44Q34 -34 26 -28Q36 -14 28 2Q0 10 -30 2Z';P(h,GN,2.6);inside(h,()=>{for(let i=0;i<26;i++)P(`M${-32+i*37%62} ${-52+i*23%56}q3 -4 6 0`,null,1.8,DG)});P('M28 -48L40 -45L28 -40Z',Y,2);P('M12 -58Q12 -67 17 -62Q20 -70 23 -61Q29 -64 26 -56Z',R,2);E(20,-49,2,2.4,'#fff',1.4);E(-14,0,4,4,R,1.6);E(9,-8,4,4,R,1.6)}),
  t=>at(0,-46,()=>{P('M-7 6Q-4 -10 -8 -26H8Q4 -10 7 6Z',BR,2.4);const c='M-38 -28Q-48 -52 -26 -58Q-20 -80 4 -76Q28 -80 32 -58Q50 -46 38 -28Q24 -16 0 -20Q-24 -16 -38 -28Z';P(c,GN,2.6);for(const[x,y]of[[-24,-38],[-6,-56],[14,-40],[26,-54],[-14,-28]])E(x,y,5.4,5.2,R,2);at(24,-24,()=>{P('M-5 0V26M7 0V26',null,1.8);Q(-9,26,20,4,1,BR,1.6);E(1,18,4.4,4.4,W,1.6);P('M-3 26Q-3 20 1 21Q5 20 5 26Z',R,1.6)},1,1,wig(t,2.4,.32))}),
  t=>at(0,-46,()=>{const d='M-38 6Q-52 -18 -36 -30Q-44 -54 -20 -56Q-14 -76 6 -68Q28 -78 32 -54Q50 -46 40 -26Q52 -6 36 6Q0 14 -38 6Z';P('M-30 -50Q-52 -66 -56 -42M30 -52Q54 -70 56 -40',null,6);P('M-30 -50Q-52 -66 -56 -42M30 -52Q54 -70 56 -40',null,3,GN);P(d,DG,2.6);inside(d,()=>{for(let i=0;i<9;i++)at(-34+i*29%70,-58+i*23%66,()=>P('M0 0Q-16 -10 -18 4Q-8 8 0 0Q2 -14 14 -12Q14 -2 0 0Z',i%2?GN:'#57a84a',1.6),1,1,i)});for(const[x,y,c]of[[-28,-10,R],[26,-44,Y],[4,-60,PK]])flower(x,y,7,c,W,t+x,5);const b=sin(t*.9)>.92?.1:1;for(const q of[-5,5]){E(-16+q,-36,4.4,4.4*b,Y,1.6);E(-16+q+wig(t,1.1,1.4),-36,1.6,3*b,K,0)}P(`M14 -6Q34 -2 32 -16Q${30+wig(t,3,3)} -26 38 -28`,null,7);P(`M14 -6Q34 -2 32 -16Q${30+wig(t,3,3)} -26 38 -28`,null,3.6,Y);at(-50,-44,()=>{P('M0 0V16',null,5);P('M0 0V16',null,2.4,BR);E(0,25,8,9,BR,2);E(0,13,7,6.6,BR,2);E(0,14.6,4.6,4.4,'#f0c48a',1.2);for(const q of[-2,2])E(q,13,.9,1.3,K,0);P(`M5 30Q${16+wig(t,4,3)} 34 12 44`,null,2.4)},1,1,wig(t,2.6,.4))})],
 hush:[t=>at(6,17,()=>{Q(0,-3,24,7,3,Y,2);for(const x of[7,12,17])E(x,.5,1.2,1.2,K,0);P(`M27 -4Q${32+wig(t,9,2)} -8 30 -13`,null,2)},1,1,.35),
  t=>{for(let i=0;i<6;i++){const q=(t*.55+i/6)%1;g.globalAlpha=1-q*q;E(4+sin(i*2.4+q*4)*(10+q*20),12-q*78,3+q*8,3+q*8,'#d8ecfa',1.8);g.globalAlpha=1}},
  t=>at(4,16,()=>{P('M0 -4Q18 -8 34 -22L44 2Q22 2 0 5Z',Y,2.4);E(39,-10,6,13,K,2.2,K,-.4);E(-4,1,8,8,R,2.2);if(sin(t*6)>0)P('M48 -20L57 -26M51 -10H62M48 0L57 5',null,2.6)},1+wig(t,12,.04)),
  t=>{at(-6,46,()=>{P('M-24 0Q-22 -20 0 -18Q26 -16 24 4Q18 22 -4 18Q-26 16 -24 0Z',R,2.4);inside('M-24 0Q-22 -20 0 -18Q26 -16 24 4Q18 22 -4 18Q-26 16 -24 0Z',()=>cloth('chk',R,K,-26,-20,54,40));P('M-24 0Q-22 -20 0 -18Q26 -16 24 4Q18 22 -4 18Q-26 16 -24 0Z',null,2.4)},1+wig(t,5,.05));P('M-2 28L4 16',null,5);for(const[x,a]of[[-26,-.5],[-34,-.75],[-18,-.25]])at(x*.4-8,30,()=>{P('M0 0V-64',null,6);P('M0 0V-64',null,3,W);E(0,-66,4.6,3,Y,1.8)},1,1,a-.3)},
  t=>{const b=sin(t*9);at(0,58,()=>{E(0,0,24,24,W,2.6);E(0,0,18,18,null,2,R);suit('h',0,0,1.2,R)});for(const s of[-1,1])at(s*(26+b*4),-28,()=>E(0,0,4,15,Y,2.4));at(5,17,()=>{Q(-15,-5,32,10,3,B,2.2);for(let i=-2;i<4;i++)P(`M${i*5} -4V4`,null,1.4)});at(-12,-60,()=>P('M-4 6L-9 -20Q0 -30 9 -20L4 6Z',Y,2.2),1,1,-.3+b*.12);at(14,-60,()=>{E(0,-10,9,10,R,2.2);P('M-6 -14L6 -6M-6 -6L6 -14',null,1.6)},1,1,.3-b*.2)},
  t=>{at(0,-44,()=>{P('M-42 4V-16H42V4Q0 12 -42 4Z',BR,2.6);[-34,-23,-12,0,12,23,34].forEach((x,i)=>{const h=[30,44,58,72,58,44,30][i],p=Math.max(0,sin(t*5+i*1.9));Q(x-5,-14-h-p*3,10,h,2,i%2?Y:'#ffd95e',2.2);P(`M${x-3} ${-24-p*3}L${x} ${-18-p*3}L${x+3} ${-24-p*3}Z`,K,0);if(p>.5){const q=(t*1.3+i*.3)%1;g.globalAlpha=1-q;at(x+wig(q*6,1,4),-24-h-q*26,()=>{E(0,0,4,3,K,0,K,-.4);P('M3.4 -1V-13Q9 -10 8 -5',null,1.8)});g.globalAlpha=1}})});at(0,48,()=>{Q(-28,-9,56,20,3,BR,2.4);for(let j=0;j<2;j++){Q(-24,-6+j*8,48,6.4,1,'#fff',1.6);for(let i=0;i<7;i++)Q(-21+i*6.6,-6+j*8,3,3.6,0,K,0)}for(const s of[-1,1])at(s*(12+wig(t,4,5)),0,()=>Q(-6,-7,12,11,5,W,2))})}],
 twill:[t=>at(0,-56,()=>{P('M0 4V-10',null,3.4);const w=cos(t*24)*24;E(w*.5,-12,Math.abs(w*.5)+2,4.4,R,2);E(-w*.5,-12,Math.abs(w*.5)+2,4.4,Y,2);E(0,-12,3.4,3.4,K,0)}),
  t=>balloon(wig(t,1.6,6),-92,17,R,0,-54),
  t=>{for(const[x,y,c]of[[-26,-80,Y],[26,-82,B],[0,-76,W],[-15,-98,R],[15,-99,Y],[-32,-102,B],[33,-104,R],[0,-116,R],[-1,-96,B]])balloon(x+wig(t+y,1.6,3),y,12,c,0,-52)},
  t=>at(wig(t,1.3,6),-98,()=>{P(`M0 28Q${12+wig(t,3,6)} 38 ${-wig(t,1.3,6)} 46`,null,1.6);P('M0 -34L28 -4L0 30L-28 -4Z',Y,2.4);P('M0 -34L28 -4H-28Z',R,2.4);P('M0 -34V30',null,1.6);at(0,-6,()=>{P('M-11 -8L-9 -17L-3 -11H3L9 -17L11 -8Q13 6 0 7Q-13 6 -11 -8Z',K,2);E(-4.6,-4,2.8,3.4,Y,0);E(4.6,-4,2.8,3.4,Y,0);E(-4.6,-4,1,3,K,0);E(4.6,-4,1,3,K,0);E(-9,12,4,3.4,K,0);E(9,12,4,3.4,K,0)})},1,1,wig(t,1.7,.13)),
  t=>at(wig(t,.9,5),-100,()=>{P('M4 34Q10 44 0 52',null,1.8);P('M12 -36A36 36 0 1 0 28 26A28 28 0 0 1 12 -36Z',Y,2.6);P('M-14 -8Q-9 -12 -4 -8',null,2.4);P('M-10 11Q-4 17 5 12',null,2.4);P('M-5 -4Q3 2 -4 5',null,2.2);for(const[x,y]of[[22,-14],[32,4],[16,2]])P(`M${x} ${y-5}L${x+1.5} ${y-1.5}L${x+5} ${y}L${x+1.5} ${y+1.5}L${x} ${y+5}L${x-1.5} ${y+1.5}L${x-5} ${y}L${x-1.5} ${y-1.5}Z`,W,1.4)},1,1,wig(t,1.1,.06)),
  t=>at(wig(t,.8,6),-96,()=>{P(`M0 30Q${10+wig(t,2,5)} 40 ${-wig(t,.8,6)} 46`,null,1.8);P('M0 20V-44M-20 18V-28',null,4.4);P('M0 20V-44M-20 18V-28',null,1.8,BR);const b=wig(t,2.4,3);P(`M3 -40Q${30+b} -24 3 -4Z`,'#fff',2.4);P(`M-3 -36Q${-18+b} -22 -3 -6Z`,Y,2);P(`M-23 -26Q${-44+b} -14 -23 2Z`,R,2.2);P(`M0 -44l${12+b} -4l-12 -5Z`,R,1.6);P('M-34 6H34L26 24Q0 32 -24 24Z',BR,2.6);P('M-31 12H31',null,1.6,Y);for(const x of[-14,0])E(x,18,2.8,2.8,Y,1.6);P('M34 6L48 -2',null,3);E(14,0,5,5,'#fffdf4',1.8);P('M7 -3Q14 -12 21 -3Z',K,1.6);for(const q of[12,16])E(q,0,.9,1.1,K,0);for(const[x,y]of[[-26,31],[24,31],[0,34]])E(x+wig(t+x,1.5,2),y,13,6,W,2)},1,1,wig(t,1.3,.08))]
};
/* a trick on its own, for the book: fits in about 100 x 120 */
const portrait=(id,st,t,o={})=>{const f=id==='me'&&st?myFace(st,t):{open:.95,look:0,brow:.2,mouth:'flat',t};head(id,{...f,...o});if(st)TR[id][st-1](t)};
/* how to frame each in a picture: size, and how far down the face sits */
const FRAME6={me:[.6,.72],pim:[.62,.56],grigg:[.46,.88],dot:[.46,.88],bram:[.54,.8],loft:[.48,.78],fen:[.48,.84],hush:[.48,.78],twill:[.44,.88]};
const FRAME=(id,st)=>st>5?FRAME6[id]:id==='twill'?st>1?[.5,.86]:[.6,.76]:id==='grigg'?[[.66,.76],[.6,.78],[.52,.84],[.5,.86],[.48,.86]][st-1]:id==='dot'?[[.6,.8],[.6,.78],[.6,.76],[.52,.84],[.46,.8]][st-1]:id==='fen'?[[.6,.76],[.54,.82],[.5,.84],[.52,.84],[.46,.84]][st-1]:id==='bram'?[[.7,.66],[.62,.6],[.56,.7],[.56,.78],[.5,.82]][st-1]:id==='loft'?[[.62,.5],[.6,.5],[.56,.46],[.56,.52],[.48,.46]][st-1]:id==='pim'?[[.74,.66],[.74,.66],[.74,.66],[.5,.42],[.5,.42]][st-1]:id==='hush'?[[.66,.66],[.6,.74],[.62,.68],[.52,.56],[.48,.6]][st-1]:[.68,.66];
/* your own five faces */
const myFace=(st,t)=>st===1?{open:.9,look:0,brow:0,br:2.6,mouth:'shut',t}:st===2?{open:1.3,look:1,r:{open:1.3,look:-1},brow:1.4,mouth:'shut',t}:st===3?{open:1.35,look:1,r:{open:1.35,look:-1},brow:1.8,mouth:'tongue',t,blush:.6}:st===4?{open:1.35,look:wig(t,8),r:{open:.5,look:-1},brow:2,br:-1,mouth:'tongue',t,blush:1}:st===6?{open:.75+.1*sin(t*3),look:sin(t*1.4),brow:-.6,mouth:'flat',t,nohat:1}:{open:1.5,look:cos(t*7),ly:sin(t*7),r:{open:1.5,look:-cos(t*7),ly:-sin(t*7)},brow:2.6,mouth:'tongue',t,blush:1,skin:'#ffd9c9'};

/* ---------- the other watchers ---------- */
const hound=(o,t)=>{const run=o.run?o.step:0;
 if(o.front){/* listening, to us */P('M-30 90Q-34 34 0 30Q34 34 30 90Z',W,3);const k=o.pop||1;for(const s of[-1,1])at(s*17,-14,()=>P('M-7 6Q-14 -40 2 -46Q14 -34 9 6Z',BR,3),1,1,s*.16+sin(t*18)*.04*s);P('M-26 -8Q-26 -26 0 -26Q26 -26 26 -8Q24 14 14 26Q0 36 -14 26Q-24 14 -26 -8Z',W,3);P('M4 -26Q26 -26 26 -8Q24 6 16 8Q4 4 4 -26Z',BR,2);for(const s of[-1,1]){E(s*11,-6,8*k,9.4*k,'#fff',2.6);E(s*11,-5,3.6,4,K,0)}E(0,14,9,7,K,2);P('M0 21V26M-8 27Q0 31 8 27',null,2.2);P('M-24 36Q0 50 24 36L22 46Q0 60 -22 46Z',R,2.4);E(0,51,5,5,Y,2)}
 else at(0,20,()=>{g.scale(o.dir,1);for(const[x,p]of[[-46,0],[-34,2.1],[34,3.4],[46,1.1]]){const q=run?sin(run*3+p)*7:0;P(`M${x} 30L${x+q} 62h7`,null,11);P(`M${x} 30L${x+q} 62h7`,null,6.4,W)}P(`M-62 16Q-86 ${-10+sin(t*14)*9} -78 ${-28+sin(t*14)*9}`,null,9);P(`M-62 16Q-86 ${-10+sin(t*14)*9} -78 ${-28+sin(t*14)*9}`,null,4.6,W);
  P('M-64 20Q-66 0 -40 0H36Q58 0 58 22Q58 44 36 42H-44Q-64 42 -64 20Z',W,3);P('M-20 0H12Q12 24 -6 24Q-24 22 -20 0ZM-62 12Q-54 0 -40 0Q-40 20 -62 24Z',BR,2.2);const n=o.sniff?sin(t*30)*2.4:0;
  at(52,-6+(o.low||0),()=>{P('M-14 10Q-20 -24 6 -26Q24 -26 28 -12L58 -4Q64 8 52 12L16 16Q-4 22 -14 10Z',W,3);P(`M-4 -20Q-24 -14 -20 14Q-14 30 -4 20Q4 4 6 -18Z`,BR,3);E(15,-13,5,5.6,'#fff',2.2);E(17,-13,2.6,3,K,0);E(59,-1+n,7,6.4,K,0);if(o.sniff)for(let i=0;i<3;i++){const q=(t*2.2+i/3)%1;g.globalAlpha=1-q;P(`M${66+q*14} ${-10+i*7}q6 -4 10 0`,null,2);g.globalAlpha=1}
   P('M-16 12Q-6 26 8 18L4 32Q-10 34 -18 24Z',R,2.4);if(o.eat)E(50,10,9,7+sin(t*20)*3,R,2.2)},1,1,o.sniff?.12:0)})};
const envoy=(o,t)=>{/* he stands at the right edge, all sash and medals */
 P('M-40 130Q-46 50 -26 40H26Q46 50 40 130Z',W,3);inside('M-40 130Q-46 50 -26 40H26Q46 50 40 130Z',()=>P('M-46 60L30 134H60L-20 40Z',R,2.4));P('M-40 130Q-46 50 -26 40H26Q46 50 40 130Z',null,3);for(const[x,y]of[[14,64],[24,74],[12,82]])E(x,y,5,5,Y,2);
 P('M-22 -20Q-26 34 0 38Q26 34 22 -20Z','#ffe9d2',3);P('M-24 -8Q-34 10 -22 30Q-16 14 -16 -10ZM24 -8Q34 10 22 30Q16 14 16 -10Z','#c4561a',2.4);P('M-20 -16Q-30 -50 0 -50Q34 -52 26 -14Q0 -26 -20 -16Z','#c4561a',3);P('M-34 -34Q0 -74 38 -40Q10 -46 -34 -34Z',B,3);P('M20 -46Q40 -80 26 -92Q8 -78 14 -48Z',Y,2.4);
 if(o.wipe){eye(-8,-3,{open:.15});eye(9,-3,{open:.15});P('M-6 22Q2 28 10 22',null,2.4);at(-26,60,()=>{at(0,0,()=>{Q(-34,-7,40,14,3,Y,2.4);Q(-46,-9,16,18,3,K,2)},1,1,-.4);Q(-10+sin(t*10)*8,-8,20,16,5,W,2)})}
 else{eye(9,-3,{open:.12});P('M1 -14L18 -12',null,4);at(-8,-4,()=>{Q(-28,-8,30,16,3,Y,2.6);Q(-56,-10,30,20,3,R,2.6);Q(-66,-13,13,26,3,Y,2.6)},1,1,o.aim);Q(-34,2,18,16,7,W,2.4);P('M-4 24Q4 20 12 24',null,2.6)}
 E(-2,11,6,6,PK,2.4);P('M-2 16Q-12 12 -20 20Q-10 24 -2 19Q8 24 18 20Q8 12 -2 16Z','#c4561a',2)};
const painter=(o,t)=>{const f=o.front;
 P('M-36 130Q-42 54 -24 42H24Q42 54 36 130Z',f?B:B,3);for(const[x,y,c]of[[-20,80,R],[8,66,Y],[20,98,W],[-8,108,Y]])E(x,y,6,4.6,c,1.8);
 if(f){const k=o.pop||1;P('M-22 -20Q-26 32 0 38Q26 32 22 -20Z','#ffe9d2',3);at(0,-4,()=>{for(const s of[-1,1]){E(s*10,0,9.6,11,'#fff',2.8);E(s*10,1,3.8,4.4,K,0)}},k,k);P('M-20 -18L-3 -13M20 -18L3 -13',null,4);E(0,12,6,6,PK,2.2);P('M-13 20Q0 14 13 20M0 27L-4 40H4Z',K,2.4)}
 else{P('M-24 -20Q-26 32 0 36Q26 32 24 -20Z','#c4561a',3);P('M-14 0V24M-4 4V28M6 4V28M15 0V22',null,2)}
 P('M-34 -22Q-30 -52 8 -46Q44 -40 34 -20Q0 -12 -34 -22Z',R,3);P('M6 -46L10 -56',null,4)};
const easel=(s,t,o)=>{/* what he has got down so far: the row, badly */P('M-34 60L-44 128M34 60L44 128',null,6);P('M-34 60L-44 128M34 60L44 128',null,2.6,Y);Q(-46,-28,92,86,2,W,3);Q(-40,-22,80,74,1,LB,1.8);s.slots.forEach((q,i)=>{const x=-31+i*15.5;P(`M${x-6} 52V22Q${x} 14 ${x+6} 22V52Z`,LOOK[q.id].c1,1.6);E(x,14,5.4,6,'#fff',1.6);E(x-2,13,.9,1,K,0);E(x+2,13,.9,1,K,0);if(!q.inked)P(`M${x-6} 10Q${x} -6 ${x+6} 10Z`,K,1);else at(x,14,()=>TR[q.id][q.inked-1](0),.27)})};
const gran=(o,t)=>{const n=o.n;P('M-52 130V-20Q-52 -48 0 -50Q52 -48 52 -20V130Z',R,3);inside('M-46 130V-18Q-46 -40 0 -42Q46 -40 46 -18V130Z',()=>cloth('s',R,K,-50,-46,100,180));P('M-46 130V-18Q-46 -40 0 -42Q46 -40 46 -18V130Z',null,2);P('M-42 130Q-44 58 -22 46H22Q44 58 42 130Z',K,3);P('M-26 44Q0 62 26 44Q24 66 0 68Q-24 66 -26 44Z',W,2.4);
 P('M-22 -12Q-24 36 0 42Q24 36 22 -12Z','#fffdf4',3);P('M-25 -2Q-40 -30 -14 -38Q0 -50 14 -38Q40 -30 25 -2Q20 -20 0 -20Q-20 -20 -25 -2Z',W,3);E(0,-46,13,11,W,3);P('M-12 -36L-13 -48L-5 -42L0 -52L5 -42L13 -48L12 -36Z',Y,2.2);
 const w=n>.7;for(const s of[-1,1])if(w){E(s*9,2,7.6,8.4,'#fff',2.4);E(s*9+2,2,3.2,3.6,K,0)}else P(`M${s*9-7} 2Q${s*9} 6 ${s*9+7} 2`,null,2.4);P('M-16 -8L-4 -5M16 -8L4 -5',null,2.4);P('M0 6Q-5 16 -3 18Q0 20 4 17',null,2.2);P(w?'M-7 28Q0 22 7 28':'M-6 27H6',null,2.6);P('M-14 14q3 3 6 1M14 14q-3 3 -6 1',null,1.5);
 /* the trumpet grows with what it hears */at(26,4,()=>{const k=.8+n*.75;P(`M0 0Q22 4 ${34*k} ${-14*k}L${56*k} ${-32*k}Q${70*k} ${-4*k} ${54*k} ${20*k}L${34*k} ${2*k}Q20 14 0 8Z`,n>.72?R:Y,3);E(57*k,-6*k,8*k,27*k,K,2.8,K,.05);P(`M34 80Q44 40 26 14`,null,15);P(`M34 80Q44 40 26 14`,null,10,K);Q(14,2,16,17,7,W,2.4)},1,1,sin(t*(n>.6?34:2))*(.02+n*.05))};

/* ---- what they wear without knowing. Called where the watcher's face is the middle; up: how much higher their hat is than a guard's ---- */
const wear=(q,t,up=0,z=1)=>{const top=q.id==='grigg'||q.id==='dot'||q.id==='fen'||q.id==='twill';at(0,top||q.id==='loft'&&q.st>5?-up*(top?1:.5):0,()=>{WORN=1;try{TR[q.id][q.st-1](t)}finally{WORN=0}},z)};
const splat=(t,left=3)=>{P('M-27 -6Q-40 -20 -24 -24Q-22 -38 -6 -30Q8 -42 18 -27Q36 -30 29 -10Q42 2 27 12Q28 30 12 24Q2 38 -9 26Q-26 32 -25 14Q-42 8 -27 -6Z',W,2.8);P('M-14 -18Q0 -26 14 -17M-16 16Q0 23 15 14',null,2,'#e0d4b4');E(9,-15,5,5,R,2);for(const x of[-9,9])E(x,-1,4.6,5.4*(sin(t*5)>.93?.1:1),K,0);for(const[x,o]of[[-18,0],[4,.4],[20,.7]]){const q=(t*.5+o)%1;P(`M${x-3} ${20+q*18}q3 9 6 0Z`,W,1.6)}};
/* a tail-coated picture for the wall: one of them, wearing it, seen from the front */
const sitter=(k,q,t=1)=>{const f={cap:()=>captain({dir:1,face:1},t),twin:()=>captain({dir:-1,face:1},t),dog:()=>hound({front:1},t),lens:()=>envoy({wipe:1},t),art:()=>painter({front:1},t),gran:()=>gran({n:.3},t)}[k];f();if(q)wear(q,t,UPF[k],k==='gran'?.95:1.1)};
const UPF={cap:30,twin:30,dog:-14,lens:20,art:0,gran:2};
const framed=(k,q,gold,w,h)=>{Q(-w/2+2,-h/2+2,w-4,h-4,3,gold?Y:BR,2.4);Q(-w/2+8,-h/2+8,w-16,h-16,1,null,1.6);g.save();g.beginPath();g.rect(-w/2+8,-h/2+8,w-16,h-16);g.clip();g.fillStyle=q?{cap:LB,dog:CR,lens:'#a9d8f4',art:PK,twin:'#bfe0f2',gran:'#cfc3e6'}[k]:'#d9cfba';g.fillRect(-w,-h,w*2,h*2);if(q){const tall=q.id==='loft'&&q.st>5||q.id==='twill'?.3:q.id==='pim'||q.id==='loft'&&q.st<5?.44:.34;at(0,h*(tall<.4?.24:.1),()=>sitter(k,q),tall*w/70)}else lettering('?',0,2,26,'#fdf8ea');g.restore();Q(-w/2+8,-h/2+8,w-16,h-16,1,null,1.6)};
const hanging=(k,q,gold,w=70,h=84)=>pic(w,h,()=>framed(k,q,gold,w,h));

/* ---------- places ---------- */
const card=(x,y,w,h,r,k,face)=>at(x,y,()=>{Q(-w/2,-h/2,w,h,w*.12,W,2.4);if(face)suit(k,0,0,w*.03,k==='h'||k==='d'?R:K);else{g.save();Q(-w*.4,-h*.42,w*.8,h*.84,w*.06,R,1.4);g.clip();g.lineWidth=1.4;g.strokeStyle=W;for(let i=-6;i<9;i++){g.beginPath();g.moveTo(-w/2+i*9,-h/2);g.lineTo(-w/2+i*9+h,h/2);g.moveTo(-w/2+i*9+h,-h/2);g.lineTo(-w/2+i*9,h/2);g.stroke()}g.restore()}},1,1,r);
/* the ceiling is a house of cards. q: how much it shakes */
const trusses=(x0,x1,y,q,t,gone)=>{for(let x=x0,i=0;x<x1;x+=46,i++){const a=sin(t*31+i*1.9)*q*.05,b=sin(t*27+i*2.6)*q*.05;if(i%7===3&&gone>i%3)continue;card(x+11,y,7,56,.36+a,'h');card(x+35,y,7,56,-.36+b,'h');card(x+46,y-27+sin(t*24+i)*q,46,6,b*.5,'h')}};
const FLOOR=[[R,W],[BR,Y],[B,W],[K,W],[B,LB],[K,'#39304a'],[R,Y]];
const wall=(day,x0,x1,H,yF)=>{const w=x1-x0;
 if(day===0){g.fillStyle='#c51f2c';g.fillRect(x0,0,w,H);for(let j=0;j<H/34;j++)for(let i=0;i<w/38+1;i++)suit(j%2?'d':'h',x0+i*38+(j%2?19:0),j*34+12,.8,'#a9141f');}
 if(day===1){g.fillStyle=Y;g.fillRect(x0,0,w,H);for(let x=x0;x<x1;x+=40){g.fillStyle='#e8a70f';g.fillRect(x,0,20,H)}for(let X=(x0-360)-(x0-360)%160+360-160;X<x1+40;X+=160)if(Math.abs(X-200)>110)at(X,150,()=>{Q(-24,-14,48,50,8,BR,2.6);P('M-12 -10Q-44 -20 -40 -52M-32 -24Q-48 -30 -52 -40M12 -10Q44 -20 40 -52M32 -24Q48 -30 52 -40',null,6);P('M-10 -10Q-14 18 0 24Q14 18 10 -10Z','#c98a4a',2.4);E(-5,-2,2,2.4,K,0);E(5,-2,2,2.4,K,0);E(0,16,5,4,K,0)},.8)}
 if(day===2){g.fillStyle='#8fc9ee';g.fillRect(x0,0,w,H);for(let i=0;i<24;i++)if(i%2){g.fillStyle='#a9d8f4';g.beginPath();g.moveTo(330,90);g.arc(330,90,1400,i*TAU/24,(i+1)*TAU/24);g.fill()}E(330,90,34,34,Y,3);for(let x=x0;x<x1;x+=170)for(const[a,b,r]of[[0,0,22],[22,-10,20],[44,2,18],[20,8,20]])E(x+60+a,150+(x*7%60)+b,r,r*.8,W,0);P(`M${x0} ${yF-70}Q${x0+w*.25} ${yF-130} ${x0+w*.5} ${yF-74}T${x1} ${yF-84}V${H}H${x0}Z`,GN,3);for(let x=x0;x<x1;x+=32){P(`M${x} ${yF+6}Q${x-10} ${yF-20} ${x} ${yF-34}Q${x+10} ${yF-20} ${x} ${yF+6}Z`,W,2.2)}Q(x0-9,yF-46,w+18,13,2,W,2.6)}
 if(day===3){g.fillStyle=CR;g.fillRect(x0,0,w,H);for(let x=x0;x<x1;x+=26){g.fillStyle='#e6d8b4';g.fillRect(x,0,3,H)}const f=(x,y,a,b,k)=>at(x,y,()=>{Q(-a-6,-b-6,a*2+12,b*2+12,3,Y,2.6);Q(-a,-b,a*2,b*2,1,[LB,R,B,PK][k%4],2);k%3===0?suit('sdhc'[k%4],0,0,a*.06,K):k%3===1?(E(0,-2,a*.44,b*.4,W,2),P(`M${-a*.7} ${b}Q0 ${b*.1} ${a*.7} ${b}Z`,K,2),E(-a*.14,-4,1.6,2,K,0),E(a*.14,-4,1.6,2,K,0)):(P(`M${-a} ${b*.4}L${-a*.2} ${-b*.4}L${a*.4} ${b*.4}L${a} 0V${b}H${-a}Z`,GN,2))});let k=0;for(let x=x0+30;x<x1;x+=74){f(x,96+(k%3)*14,22,28,k++);f(x+8,190+(k%2)*22,26,22,k++)}}
 if(day===4){g.fillStyle='#174a90';g.fillRect(x0,0,w,H);for(let x=x0+((400-x0)%98)-98;x<x1+98;x+=98){const d=`M${x-34} ${yF}V110Q${x-34} 66 ${x} 60Q${x+34} 66 ${x+34} 110V${yF}Z`;P(d,'#bfe0f2',0);inside(d,()=>{P(`M${x-40} 190L${x+40} 90V130L${x-40} 230ZM${x-40} 250L${x+40} 150V160L${x-40} 262Z`,'#ffffff90',0)});P(d,null,8);P(d,null,4,Y);suit('d',x,52,1,Y,2.4)}}
 if(day===5){g.fillStyle='#17122a';g.fillRect(x0,0,w,H);for(let i=0;i<60;i++)suit('d',x0+i*97%w,(i*61)%(yF-40),.16+i%3*.09,Y);E(320,110,30,30,W,0);E(332,102,26,26,'#17122a',0)}
 if(day===6){for(let x=x0,i=0;x<x1;x+=30,i++){g.fillStyle=i%2?W:R;g.fillRect(x,0,31,H)}for(const y0 of[70,112])for(let x=x0,i=0;x<x1;x+=26,i++){const y=y0+sin((x-x0)/52)*9;P(`M${x} ${y}H${x+24}L${x+12} ${y+24}Z`,[Y,B,K][i%3],2)}}
 /* the step the watchers walk on, and the floor */
 Q(x0-9,yF,w+18,H,0,FLOOR[day][0],3);const[a,b]=FLOOR[day];g.save();g.beginPath();g.rect(x0,yF+16,w,H);g.clip();for(let j=0;j<(H-yF)/26+1;j++)for(let i=0;i<w/26+1;i++)if((i+j)%2){g.fillStyle=b;g.fillRect(x0+i*26,yF+16+j*26,26,26)}g.restore();Q(x0-9,yF,w+18,16,0,Y,3);for(let x=x0+8;x<x1;x+=22)suit('d',x,yF+8,.5,R)};
const clockFace=(t,b)=>at(70,96,()=>{E(0,0,50,50,Y,3.4);E(0,0,41,41,W,2.6);for(let i=0;i<12;i++)at(0,0,()=>suit('hdsc'[i%4],0,-33,.42,i%4<2?R:K),1,1,i*TAU/12);const a=b?0:-.5+(t*.06)%1*.5;P('M0 0V-27',null,0);at(0,0,()=>P('M-2 4L0 -29L2 4Z',K,1.6),1,1,a);at(0,0,()=>P('M-2.4 4L0 -20L2.4 4Z',K,1.6),1,1,-.5);E(0,0,3.6,3.6,R,1.8)});

/* ---------- the picture ---------- */
let cv,cx,dpr=2,SC=1,vw=400,vh=800,inT=0,inB=0,UX=0,UH=600,wallC,kingC,rowC,bodyC={},Yk,Zk,Yc,Zc,Yh,Yw,WX0=0,WX1=400,wallDay=-1;
const slotX=a=>44+78*a,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const layout=()=>{const U=UH,q=clamp((U-450)/130,0,1);Yw=U-14-Math.max(0,(U-560)*.5);Yh=Yw-112;Zc=mix(.76,.92,q);Yc=Yh-62-42*Zc-q*8;Zk=clamp((Yc-92*Zc-54)/148,.6,1.16);Yk=Math.max(54+88*Zk,(Yc-90*Zc+46)/2+10);Zk=Math.min(Zk,Math.max(.6,(Yk-45)/114))};
const bake=()=>{const z=SC*dpr,o=g;bodyC={};const H=vh/SC;
 for(const id in LOOK){const c=mk(92*z,190*z);g=c.getContext('2d');g.scale(z,z);g.translate(46,62);g.lineJoin=g.lineCap='round';paintBody(id,meta?meta.coat:0);bodyC[id]=c}
 kingC=mk(200*z*Zk,250*z*Zk);g=kingC.getContext('2d');g.scale(z*Zk,z*Zk);g.translate(100,122);g.lineJoin=g.lineCap='round';paintKing();paintRobe();
 rowC=mk(400*z,(180+Yw-Yh+4)*z);wallDay=-1;g=o};
const setWall=day=>{if(wallDay===day)return;wallDay=day;const z=Math.min(SC*dpr,1.6*Math.max(1,SC)),o=g;wallC=mk((WX1-WX0)*z,(vh/SC)*z);g=wallC.getContext('2d');g.scale(z,z);g.translate(-WX0,inT/SC);g.lineJoin=g.lineCap='round';g.fillStyle=K;const H=vh/SC;at(0,0,()=>{g.fillStyle=[R,Y,'#8fc9ee',CR,'#174a90','#17122a',R][day];g.fillRect(WX0,-inT/SC-2,WX1-WX0,60);wall(day,WX0,WX1,H,Yh+26)});g=o};

/* what moves on the screen but is not a rule */
const newView=()=>({arm:0,armX:2,armA:2,g:[0,1,2,3,4].map(()=>({y:0,v:0,pop:1,st:0,ghost:null,sp:0,boo:0})),km:0,kr:null,lid:.55,look:0,ear:0,over:0,shake:0,rays:0,fx:[],quake:0,fall:[],text:[],lookT:0,drill:0,heart:[0,0,0],bar:0,bub:0,offs:[],t:0,idle:0,open:0,stare:0,zz:0});
let V=newView();
const burst=(x,y,n,z=1,c)=>{if(calmMotion)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(50+Math.random()*150)*z;V.fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v-70*z,t:0,T:.6+Math.random()*.6,k:'hdsc'[i%4],z:(.35+Math.random()*.55)*z,c:c||[R,Y,B,W,K][i%5],r:Math.random()*6,vr:Math.random()*8-4})}};
const say=(s,x,y,z=22,c=W,T=1.1)=>V.text.push({s,x,y,z,c,t:0,T});
const lettering=(s,x,y,z,c,a='center')=>{g.font=`900 ${z}px "Rockwell","Bookman Old Style",Georgia,serif`;g.textAlign=a;g.textBaseline='middle';g.lineWidth=z*.26;g.strokeStyle=K;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
const pointer=(x,y,mode,t)=>{/* the drawn hand. hold: presses and stays. tap: twice. lift: goes up and away. side: along the row */
 const q=t%1.8/1.8;let dy=0,dx=0,ring=0,al=1;if(mode==='hold'){dy=q<.18?(1-q/.18)*26:q>.86?(q-.86)*180:0;ring=q>.18&&q<.86?(q-.18)/.68:0}if(mode==='tap'){const p=(t*1.5)%1;dy=p<.3?(1-p/.3)*20:p>.45?(p-.45)*36:0;ring=p>.3?(p-.3)/.7:0}if(mode==='lift'){const p=(t*1.7)%1;dy=p*44;al=1-p*.5}
 if(ring>0&&mode==='tap'){/* a knock: short lines, never a ring */const r0=17+ring*10;for(const[w,c]of[[7,K],[3.6,Y]]){g.beginPath();for(let i=0;i<7;i++){const a=-Math.PI*1.12+i*Math.PI*1.24/6;g.moveTo(x+cos(a)*r0,y+sin(a)*r0);g.lineTo(x+cos(a)*(r0+11),y+sin(a)*(r0+11))}g.globalAlpha=1-ring*.7;g.lineWidth=w;g.strokeStyle=c;g.stroke()}g.globalAlpha=1}
 if(ring>0&&mode==='hold'){g.globalAlpha=mode==='hold'?.95:1-ring;g.lineWidth=5;g.strokeStyle=K;g.beginPath();g.arc(x,y,mode==='hold'?31:14+ring*16,-1.57,-1.57+(mode==='hold'?ring*TAU:TAU));g.lineWidth=mode==='hold'?10:6;g.stroke();g.lineWidth=mode==='hold'?6:3;g.strokeStyle=Y;g.stroke();g.globalAlpha=1}
 g.globalAlpha=al;at(x+dx+2,y+dy+4,()=>{P('M-6 2Q-6 -6 0 -6Q6 -6 6 2V20Q8 15 13 17Q15 14 20 17Q25 16 27 22L29 42Q28 60 12 61H3Q-6 60 -11 49L-20 33Q-21 25 -14 27L-6 35Z',W,8);P('M-6 2Q-6 -6 0 -6Q6 -6 6 2V20Q8 15 13 17Q15 14 20 17Q25 16 27 22L29 42Q28 60 12 61H3Q-6 60 -11 49L-20 33Q-21 25 -14 27L-6 35Z',Y,3);P('M6 20V31M13 19V31M20 20V31',null,1.8);Q(0,59,24,9,3,R,2.6)},1.05,1.05,-.16);g.globalAlpha=1};

const drawWatcher=(s,w,t)=>{const x=slotX(w.x),on=(o,dx,dy,up,z)=>{if(o.wear&&V.give?.o!==o)at(dx,dy,()=>wear(o.wear,t,up,z));if(o.pie>0)at(dx,dy,()=>splat(t,o.pie))};
 if(w.k==='cap')at(x,Yc,()=>{captain({dir:w.dir,face:w.st==='look'?1:0,pop:1+Math.max(0,.35-V.stare)*1.2,bob:w.st==='walk'?-Math.abs(sin(w.step*2.2))*5:0,twitch:w.st==='tell'?1:0,sniff:w.st==='tell',eyes:w.st==='tell'&&w.warn>.35,look:-1.4*w.warn,hand:w.st==='fake'},t);const fc=w.st==='look';on(w,fc?0:w.dir*7,0,30,fc?1:.9)},Zc);
 if(w.k==='cap'&&w.st==='eat')at(x,Yc,()=>{at(20,20,()=>E(0,0,11,8+sin(t*22)*3,R,2.4))});
 if(w.k==='dog')at(x,Yc+6,()=>{hound({dir:w.dir,front:w.st==='look',run:w.st==='walk',step:w.step,sniff:w.st==='sniff'||w.st==='tell',eat:w.st==='eat',low:w.st==='sniff'||w.st==='eat'?14:w.st==='tell'?-14*w.warn:0,pop:1+Math.max(0,.35-V.stare)},t);const fr=w.st==='look',lo=w.st==='sniff'||w.st==='eat'?14:w.st==='tell'?-14*w.warn:0;const nk=!fr&&w.wear?.id==='loft'&&w.wear.st<4;on(w,fr?0:w.dir*(nk?40:62),fr?0:(nk?-8:12)+lo,fr?-14:-26,fr?1:.85)},Zc*.98);
 if(w.k==='lens')at(372,Yc+6,()=>{envoy({wipe:w.st==='wipe',aim:-.5+(1-w.x/4)*.35},t);{const q=w.wear,big=q&&(q.st>5||q.st>3&&(q.id==='twill'||q.id==='fen'));on(w,big?-12:0,0,20,big?q.id==='loft'?.6:.74:.95)}},Zc*.94);
 if(w.k==='art'){at(364,Yc+6,()=>{painter({front:w.st==='look',pop:1+Math.max(0,.35-V.stare)},t);{const q=w.wear,big=q&&(q.st>5||q.st>3&&(q.id==='twill'||q.id==='fen'));on(w,big?-9:0,0,0,big?q.id==='loft'?.62:.78:1)}},Zc*.94);at(284,Yc+2,()=>easel(s,t,w),Zc*.95);if(w.st!=='look'){const q=w.st==='tell'?-26*w.warn:sin(w.t*22)*6;at(334,Yc+34+q,()=>{P('M34 26Q20 26 6 8',null,15);P('M34 26Q20 26 6 8',null,10,B);P('M8 12L-14 -10',null,4.4);P('M-14 -10L-20 -17L-10 -14Z',R,1.8);Q(0,2,14,13,6,W,2.2)})}
  if(w.st==='paint')for(let i=0;i<Math.min(9,w.n);i++)E(252+i*9,Yc-40,3.4,3.4,i?W:Y,1.6)}
 if(w.k==='twin')for(const b of w.both)at(b.side?356:44,Yc+4,()=>{captain({dir:b.side?1:-1,face:b.st==='look'?1:0,twitch:b.st==='tell'?1:0,sniff:b.st==='tell',eyes:b.st==='tell'&&b.warn>.35,look:-1.4*b.warn,bob:sin(t*2+b.side*3)*1.2,pop:1+Math.max(0,.3-V.stare)},t);const fc=b.st==='look';on(b,fc?0:(b.side?7:-7),0,30,fc?1:.9)},Zc*.94);
 if(w.k==='gran')at(56,Yc+2,()=>{gran({n:w.n},t);on(w,0,0,2,.95)},Zc*.94)};
/* where each head is on the screen, in the same order as heads(s) */
const headXY=(s,i)=>{const h=heads(s)[i],k=h.k;return{x:k==='lens'?372:k==='art'?364:k==='gran'?56:k==='twin'?(h.b.side?356:44):k==='dog'?slotX(h.x)+(h.o.st==='look'?0:h.o.dir*50*Zc):slotX(h.x),y:Yc+(k==='dog'?14*Zc:0)}};
const flyXY=f=>({x:slotX(f.x),y:mix(Yk+112*Zk,Yc-76*Zc,.5)+sin(f.t*2.6)*9});
const wings=(t,y=0,x=17)=>{for(const s of[-1,1])at(s*x,y,()=>P(`M0 4Q${s*8} -16 ${s*24} -12Q${s*21} -3 ${s*23} 2Q${s*15} 4 ${s*14} 9Q${s*6} 11 0 4Z`,'#fff',2.2),1,1,s*sin(t*15)*.45)};
const FLART={gift:t=>{balloon(wig(t,2,3),-34,17,B,0,-4);Q(-15,-6,30,23,2,Y,2.6);P('M0 -6V17M-15 5H15',null,4,R);P('M0 -6Q-13 -17 -13 -7Q-10 -3 0 -6Q13 -17 13 -7Q10 -3 0 -6Z',R,2)},
 candle:t=>{wings(t,-4,4);Q(-6,-16,12,30,2,W,2.4);P('M-14 18Q0 7 14 18Z',Y,2.2);P(`M0 -17Q-8 -25 ${wig(t,13,1.5)} -38Q8 -25 0 -17Z`,Y,2.2);P(`M0 -18Q-4 -22 0 -28Q4 -22 0 -18Z`,'#fff',0)},
 pie:t=>{wings(t,-2);P('M-22 -4Q-20 -20 0 -21Q20 -20 22 -4Z',W,2.4);E(0,-22,5,5,R,2);for(const x of[-11,0,11])P(`M${x-5} -9q5 -8 9 0`,null,1.8,'#d9c9a0');P('M-25 -5H25L17 9H-17Z',Y,2.4)},
 goose:t=>at(0,14,()=>{goose(t);P(`M-16 -10Q${-14} ${-36+sin(t*12)*24} 8 ${-30+sin(t*12)*26}Q8 -14 2 -6Z`,'#fff',2.4)},.95)};
/* an arrow over whoever could be dressed right now. And beside him, how often it has been laughed at already: three, and he will notice */
const drawLinks=(s,t)=>{if(CP||!canDress(s)||s.pose)return;heads(s).forEach((h,i)=>{const p=headXY(s,i);if(h.o.wear){if(V.give?.o===h.o)return;const n=h.o.wear.more||0,x=clamp(p.x+(p.x>200?-48:48),16,384);for(let q=0;q<n;q++)suit('h',x+(n>2?sin(t*22+q)*2:0),p.y-8-q*19,.85,n>2?R:Y,2.2);return}if(s.hold>=0)return;const a=giver(s,h);if(a<0||!unaware(s,h,a))return;const y=p.y-(h.k==='dog'?62:106)*Zc+Math.abs(sin(t*5))*-7;P(`M${(p.x-10).toFixed(1)} ${(y-13).toFixed(1)}h20l-10 13Z`,Y,2.6)})};
const drawFly=(s,t)=>{const f=s.fly;if(!f)return;const p=flyXY(f);at(p.x,p.y,()=>{g.globalAlpha=.6;E(0,-6,37,37,'#fffbe6',0);g.globalAlpha=1;if(f.k==='goose'&&f.dir<0)g.scale(-1,1);FLART[f.k](t)},1.15,1.15,sin(f.t*2.6+1)*.1)};
const eyesOn=s=>s.w.some(w=>w.k==='twin'?w.both.some(b=>b.st==='look'):w.st==='look');

const faceOf=(s,a,t)=>{if(V.party)return{open:.1,look:0,brow:1.4,mouth:'grin',t,blush:1};const o=s.slots[a],v=V.g[a],wx=s.w[0].k==='lens'?s.w[0].x:s.w[0].x,dang=danger(s,a),wn=warned(s,a)>.05,held=s.hold===a&&s.drill<=0,lk=clamp((wx-a)*.7,-1,1),bl=sin(t*.7+a*2.1)>.985?0:1;
 if(a===2){if(s.drill>0)return{open:1.3,look:sin(t*16),brow:2,mouth:'o',t};if(o.st)return{...myFace(o.st,t),...(s.pose?{mouth:'wob'}:{})};if(s.pose)return{open:1.35,look:0,brow:1.6,mouth:'wob',t,blush:1};if(dang)return{open:1.2,look:0,brow:0,mouth:'flat',t};if(s.hold>=0)return{open:.85,look:clamp((s.hold-2),-1,1),brow:-.8,br:1.6,mouth:'grin',t};return{open:bl*.95,look:wn?lk:lk*.8,brow:wn?1.4:.1,mouth:wn?'shut':'flat',t}}
 if(v.ghost)return{open:.1,look:0,brow:1,mouth:'grin',t,blush:1};if(dang)return{open:1.25,look:0,brow:.6,mouth:o.st>1?'wob':'flat',t,blush:o.st>1?1:0};if(held)return{open:.6+.2*sin(t*9),look:clamp(2-a,-1,1),brow:1.3,mouth:'shut',t,blush:.6};
 const near=[a-1,a+1].find(i=>i>=0&&i<5&&s.slots[i].st>2);if(near!==undefined&&!wn)return{open:.9*bl,look:near-a,brow:.9,mouth:'shut',t,blush:.8};return{open:bl*(o.st?.8:.9),look:lk,brow:wn?1.2:o.st?.7:.1,mouth:o.st>2?'smile':'flat',t}};

const drawRow=(s,t)=>{const z=SC*dpr,o=g;g=rowC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,rowC.width,rowC.height);g.setTransform(z,0,0,z,0,0);g.lineJoin=g.lineCap='round';const y0=180;
 for(const pass of[0,1])s.slots.forEach((q,a)=>{const v=V.g[a],x=slotX(a),p=s.pose&&a===2?s.pose.w:0,r=(p?sin(t*13)*p*.1+p*.12:0)+(a===2&&s.drill>0?sin(t*15)*.16:0),dx=v.off||0;
  if(!pass){at(x+dx,y0+v.y,()=>g.drawImage(bodyC[q.id],-46,-62,92,190),1,1,r*.4);return}
  at(x+dx,y0+v.y,()=>{const f=faceOf(s,a,t),st=q.st;g.save();if(v.boo>0)g.translate(sin(t*50)*v.boo*3,0);head(q.id,{...f,trick:st});g.restore();
   if(st){const k=v.pop<1?back(v.pop):1,gr=s.hold===a&&s.seen<=0;const sq=gr?1+sin(t*24)*.025:1;at(0,10,()=>{g.translate(0,-10);TR[q.id][st-1](t+a)},mix(.5,1,k)*(2-sq),mix(.5,1,k)*sq);if(q.bold)for(let i=0;i<3;i++)twinkle(sin(t*1.3+i*2.1)*30,-20+cos(t*1.7+i*2.1)*34,5+sin(t*6+i)*2)}
   else if(v.ghost){const q2=v.ghost.t/.75;g.globalAlpha=1-q2*q2;at(0,-q2*46,()=>TR[q.id][v.ghost.st-1](t),1+q2*.35,1+q2*.35,sin(q2*9)*.2);g.globalAlpha=1}},1,1,r);
  /* the sash: five pips */const sy=y0+100+v.y*.4;at(x+dx,sy,()=>{Q(-36,-9,72,19,3,K,2);for(let i=0;i<5;i++){const lo=i?TH[i-1]:0,f=clamp((q.p-lo)/(TH[i]-lo),0,1),X=-26+i*13,open=i<s.cap;P(`M${X} -7L${X+5.6} 0L${X} 7L${X-5.6} 0Z`,open?'#5b5170':'#2b2438',0);if(f>0&&open){g.save();g.beginPath();g.rect(X-6,7-14*f,12,15);g.clip();P(`M${X} -7L${X+5.6} 0L${X} 7L${X-5.6} 0Z`,q.bold?'#ffe98a':i<q.st?Y:'#fff',0);g.restore()}if(!open){g.globalAlpha=.8;P(`M${X-2} 0H${X+2}`,null,1.6,'#8a7fa2');g.globalAlpha=1}}
   /* the sixth: the whole sash turns to gold, from the middle out */if(capFor(s,q)>5){const f=clamp((q.p-TH[4])/(TH[5]-TH[4]),0,1);if(f<=0){g.strokeStyle=Y;g.lineWidth=1.6;g.strokeRect(-33,-6.5,66,14)}else{const w=33*f;g.fillStyle=f<1?'#fff3a8':Y;g.fillRect(-w,-7,w*2,15);if(f>=1)for(let i=0;i<5;i++)suit('h',-26+i*13,0,.52,R)}}})});
 /* the long arm */if(V.arm>.02){const tx=slotX(V.armX),self=Math.abs(V.armX-2)<.4,k=V.arm,sx=self?slotX(2)+27:slotX(2)+(V.armX>2?24:-24),sd=self?-1:V.armX>2?1:-1,ex=self?slotX(2)+22:tx-sd*25,ey=y0+(self?14:6)+sin(t*17)*3,x1=mix(sx,ex,k),y1=mix(y0+62,ey,k),mx=(sx+x1)/2,my=y0+74+(self?0:Math.abs(V.armX-2)*5);const d=`M${sx} ${y0+60}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;const[c1,c2]=COAT[meta.coat],p=new Path2D(d),ln=(w,c,ds)=>{g.lineWidth=w;g.strokeStyle=c;g.setLineDash(ds||[]);g.stroke(p)};g.lineCap='butt';ln(18,K);ln(13,c1);ln(13,c2,[5,9]);g.setLineDash([]);g.lineCap='round';g.save();if(sd<0&&!self){g.translate(x1,y1);g.scale(-1,1);glove(0,0,-.5,t)}else if(self){g.translate(x1,y1);g.scale(-1,1);glove(0,0,-.7,t)}else glove(x1,y1,-.5,t);g.restore()}
 g=o};
const twinkle=(x,y,r)=>P(`M${x.toFixed(1)} ${(y-r).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x+r).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y+r).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x-r).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y-r).toFixed(1)}Z`,'#fff3a8',1.4);
const TAGART={face:()=>portrait('me',3,1,{nohat:1}),ink:()=>P('M0 0Q-14 -9 -24 2Q-38 10 -36 -8M0 0Q14 -9 24 2Q38 10 36 -8',null,7),hat:()=>at(0,50,()=>TR.grigg[1](0),1.1),bird:()=>at(-6,24,()=>goose(0),1),food:()=>at(0,62,()=>TR.bram[2](0),1.1),dress:()=>at(0,-36,()=>TR.loft[0](0),1.5),plant:()=>at(0,70,()=>TR.fen[1](0),1.5),noise:()=>at(-30,-16,()=>TR.hush[2](0),1.2),air:()=>at(0,86,()=>balloon(0,-92,22,R,0,-54))};
const drawKing=(s,t)=>{const r=V.kr,k=Zk,T=total(s);
 if(V.rays>.02){at(200,Yk,()=>{const n=14;for(let i=0;i<n;i++){const a=i/n*TAU+t*.25,q=.13*(.4+V.rays);g.beginPath();g.moveTo(0,0);g.lineTo(cos(a-q)*170,sin(a-q)*170);g.lineTo(cos(a+q)*170,sin(a+q)*170);g.fillStyle=i%2?'#ffe07a':'#fff6d0';g.globalAlpha=Math.min(.8,.15+V.rays*.65);g.fill()}g.globalAlpha=1},(.55+V.rays*.55)*k)}
 g.drawImage(kingC,200-100*k,Yk-122*k,200*k,250*k);
 const doze=s.king.doze>0,o={m:V.km,lid:doze?0:V.lid,look:V.look,ly:V.ly||.5,brow:-.8+V.km*.9+V.rays*.8,corner:.15+V.km*.5,puff:0,ear:V.ear,over:0,shake:0,tilt:V.tilt||0};
 if(V.end){Object.assign(o,V.end)}
 else if(r){const q=clamp(r.t/r.T,0,1),h=sin(Math.min(1,q*1.15)*Math.PI);if(r.stale){o.lid=.25;o.brow=-1;o.corner=0;o.look=-.8}else if(r.size===1){o.corner=1.1*h;o.brow+=1.2*h;o.lid=.8}else if(r.size===2){o.puff=.8*h;o.shake=.7*h;o.lid=.95;o.brow=1.4*h;o.look=sin(t*9)*.4}else{o.puff=1.2*h;o.shake=1.3*h;o.over=h;o.lid=q<.3?1:.05;o.happy=1;o.brow=2*h;o.tear=q>.3;o.tilt=o.tilt+sin(t*20)*.05*h}}
 at(200,Yk+(r&&r.size>1&&!r.stale?Math.abs(sin(t*22))*-3:sin(t*1.6)*.8+(doze?sin(t*2)*2+3:0)),()=>king(o,t),k);
 if(doze)for(let i=0;i<3;i++){const q=(t*.4+i/3)%1;g.globalAlpha=1-q;lettering('z',236+q*26+i*4,Yk-40*k-q*40,14+q*12,W);g.globalAlpha=1}
 if(s.fancy){const b=back(clamp(V.bub,0,1));at(326,Yk-6,()=>{E(-44,30,4,4,W,2);E(-34,22,6.6,6,W,2);E(0,0,31,29,W,2.6);g.save();g.beginPath();g.ellipse(0,0,29,27,0,0,7);g.clip();at(0,0,TAGART[s.fancy],.52);g.restore()},b)}
 else if(s.wish){const b=back(clamp(V.bub,0,1)),q=s.wish;at(326,Yk-6,()=>{E(-44,34,4,4,W,2);E(-34,26,6.6,6,W,2);at(0,0,()=>framed(q.k,{id:q.id,st:WEARS[q.id]},1,62,76),1.16,1.16,sin(t*1.5)*.04)},b)}};
const candle=(s,t)=>{const q=clamp(s.t/s.time,0,1),h=8+58*q,x=s.w.some(w=>w.k==='gran')?366:30,y=Math.min(Yk+52,Yc-96+30);if(s.w.some(w=>w.k==='gran')&&(s.fancy||hasWish(s)))return at(0,s.fancy?-64:6,()=>stick(x,y+30,h*.7,s,t,q));stick(x,y+30,h,s,t,q)};
const stick=(x,y,h,s,t,q)=>{P(`M${x-15} ${y+10}Q${x} ${y-2} ${x+15} ${y+10}Z`,Y,2.4);Q(x-13,y-4,26,6,3,Y,2.2);Q(x-7,y-4-h,14,h,3,q<.17?PK:W,2.4);P(`M${x+3} ${y-4-h}V${y-h+Math.min(10,h*.5)}`,null,2.4,CR);if(s.dark<=0){const f=sin(t*13)*1.5,b=q<.17?1.25+sin(t*9)*.2:1;at(x,y-5-h,()=>{P(`M0 0Q-8 -7 ${f} -21Q8 -7 0 0Z`,Y,2.2);P(`M0 -1Q-4 -5 ${f*.5} -11Q4 -5 0 -1Z`,'#fff',0)},b)}else P(`M${x} ${y-6-h}q4 -8 0 -14`,null,2,'#fff')};
const hearts=(s,t)=>{const x=78,w=244,y=24,q=V.bar;Q(x-4,y-8,w+8,17,8,K,4.6,W);Q(x-4,y-8,w+8,17,8,K,2);if(q>.005){g.save();Q(x-1,y-5,w+2,11,5,null,0);g.clip();g.fillStyle=R;g.fillRect(x-1,y-5,(w+2)*q,11);g.fillStyle='#ffffff40';g.fillRect(x-1,y-5,(w+2)*q,4);g.restore()}
 /* what the King would think of it now */const T=total(s);if(T.v>0&&!s.over){const a=(w+2)*q,b=Math.min((w+2)*(1-q),(w+2)*T.v/s.sc.goal);g.globalAlpha=.55+.3*sin(t*6);g.fillStyle=Y;g.fillRect(x-1+a,y-5,b,11);g.globalAlpha=1}
 NEED.forEach((n,i)=>{const on=s.hearts>i,may=!on&&!s.over&&T.v>0&&s.mirth+T.v>=s.sc.goal*n-1e-6,p=V.heart[i]+(may?.12+.12*sin(t*7):0);suit('h',x+w*n-(i>1?6:0),y+1,1.45*(1+p*.8),on?R:may?Y:'#6a607c',3);if(on)suit('h',x+w*n-(i>1?6:0)-3,y-3,.3,'#ffb0b0')})};

/* each card's other half, turned upside down */
const otherHalf=()=>{if(vw>vh){/* a wide screen has no room for the lower halves: they stand behind a ledge */const y=Yw+1,H=vh/SC-y+4;if(V.party){Q(WX0-9,y,WX1-WX0+18,H,0,GN,3);return}Q(WX0-9,y,WX1-WX0+18,H,0,B,3);for(let j=0;j<H/22;j++)for(let x=WX0+(j%2?15:0);x<WX1;x+=30)suit(j%2?'d':'s',x,y+25+j*20,.62,'#174a90');Q(WX0-9,y,WX1-WX0+18,12,0,Y,3);return}const zz=SC*dpr,by=(180+Yw-Yh)*zz,hh=236;for(let a=0;a<5;a++){const x=slotX(a)+(V.g[a].off||0)*0;g.save();g.translate(slotX(a),Yw);g.rotate(Math.PI);g.beginPath();g.rect(-38,-hh,76,hh);g.clip();g.drawImage(rowC,(slotX(a)-39)*zz,by-hh*zz,78*zz,hh*zz,-39,-hh,78,hh);g.restore()}};
const drawScene=(s,t)=>{setWall(s.sc.day);const z=SC*dpr;g=cx;g.setTransform(1,0,0,1,0,0);g.imageSmoothingQuality='high';g.drawImage(wallC,0,0,cv.width,cv.height);const qk=V.quake*(calmMotion?0:1);g.setTransform(z,0,0,z,(UX+sin(t*61)*qk*3)*dpr,(inT+cos(t*53)*qk*3)*dpr);g.lineJoin=g.lineCap='round';
 trusses(WX0-20,WX1+20,Math.min(30,Yk-60*Zk),V.quake*1.6+V.km*.35,t,meta.open/7|0);if(s.w.some(w=>w.k==='gran'))clockFace(t,s.w.find(w=>w.k==='gran').st==='bong');
 if(V.stare<9&&eyesOn(s)){const w=s.w.find(w=>w.st==='look')||s.w[0];for(const b of w.k==='twin'?w.both.filter(b=>b.st==='look'):[0])at(w.k==='twin'?(b.side?356:44):w.k==='art'?364:slotX(w.x),Yc-8,()=>{const q=Math.min(1,V.stare*7);for(let i=0;i<16;i+=1){const a=i/16*TAU+.1;g.beginPath();g.moveTo(0,0);g.lineTo(cos(a)*900*q,sin(a)*900*q);g.lineTo(cos(a+.2)*900*q,sin(a+.2)*900*q);g.fillStyle=i%2?'#1b1524':'#ffffff';g.globalAlpha=i%2?.5:.6;g.fill()}g.globalAlpha=1})}
 drawKing(s,t);candle(s,t);
 for(const w of s.w)drawWatcher(s,w,t);
 for(const w of s.w){const L=w.k==='twin'?w.both.map(b=>[b.side?356:44,b.st,b.warn]):[[w.k==='art'?364:w.k==='lens'?366:w.k==='dog'?slotX(w.x)+w.dir*38:slotX(w.x),w.st,w.warn]];for(const[x,st,wn]of L)if(st==='tell')at(clamp(x,26,374),Yc-(w.k==='dog'?58:112*Zc),()=>{const r=17+wn*7;E(0,0,r+3,r+3,W,0);E(0,0,r,r,R,3);lettering('?',0,1,24+wn*14,Y)},1,1,sin(t*20)*.14)}
 drawRow(s,t);const h=180+Yw-Yh+4;
 otherHalf();const zz=z,by=(180+Yw-Yh)*zz;
 g.drawImage(rowC,0,0,400*zz,by,0,Yh-180,400,180+Yw-Yh);g.fillStyle=Y;for(let a=0;a<5;a++)Q(slotX(a)-37,Yw-2,74,4,1,Y,1.4);
 for(const w of s.w)if(w.k==='lens'&&w.st!=='wipe'&&(w.st!=='tell'||w.warn>.25&&t*9%1<.35+w.warn*.4)){const x=slotX(w.x),y=Yh+6,r=57,X=316,Y0=Yc+2;g.globalAlpha=.3;g.fillStyle='#fff3b0';g.beginPath();g.moveTo(X,Y0-8);g.lineTo(x-r*.7,y-r*.7);g.lineTo(x+r*.7,y+r*.7);g.lineTo(X,Y0+8);g.fill();E(x,y,r,r,'#fff3b0',0);g.globalAlpha=1;E(x,y,r,r,null,7);E(x,y,r,r,null,3.4,Y);const d=w.dwell[Math.round(clamp(w.x,0,4))];if(d>.1){g.lineWidth=5;g.strokeStyle=R;g.beginPath();g.arc(x,y,r,-1.57,-1.57+TAU*clamp(d/1.9,0,1));g.stroke()}}
 if(s.dark>0||V.dk>.01){V.dk=mix(V.dk||0,s.dark>0?1:0,.2);g.globalAlpha=V.dk*.84;g.fillStyle='#0d0918';g.fillRect(WX0,-80,WX1-WX0,vh/SC+90);g.globalAlpha=V.dk;s.slots.forEach((q,a)=>{for(const d of[-8,8]){E(slotX(a)+d,Yh-3,6,s.hold===a?3:5.4,W,0);E(slotX(a)+d+(s.hold>=0?clamp(s.hold-a,-1,1)*3:sin(t+a)*2),Yh-3,2.6,2.6,K,0)}if(q.st)at(slotX(a),Yh,()=>{g.globalAlpha=.45*V.dk;TR[q.id][q.st-1](t);g.globalAlpha=V.dk})});for(const w of s.w)for(const x of w.k==='twin'?[44,356]:[w.k==='gran'?56:w.k==='art'?364:w.k==='lens'?372:slotX(w.x)])for(const d of[-9,9]){const y=Yc+(w.k==='dog'?16:0);E(x+d,y,8.4,8,Y,2);E(x+d+sin(t*3+x)*3.4,y,2.8,3.4,K,0)}E(200-16*Zk,Yk-4,8,7*V.lid,W,0);E(200+16*Zk,Yk-4,8,7*V.lid,W,0);E(200-16*Zk,Yk-4,3,3,K,0);E(200+16*Zk,Yk-4,3,3,K,0);g.globalAlpha=1}
 /* how close he is to noticing */if(s.seen>0&&s.hold>=0)at(slotX(2),Yh-78,()=>lettering('!',0,0,34+sin(t*40)*4,R));
 if(s.pose){const q=s.pose.w,x=slotX(2),y=Yh;g.lineWidth=9;g.strokeStyle=K;g.beginPath();g.arc(x,y,mix(74,30,q),0,TAU);g.stroke();g.lineWidth=5;g.strokeStyle=q>.55?R:Y;g.stroke();for(let i=0;i<3;i++){const p=(t*1.6+i/3)%1;P(`M${x-24+i*24} ${Yh-24+p*30}q-4 7 0 9q4 -2 0 -9Z`,LB,1.4)}}
 if(V.give){const l=V.give,q=l.t/.34,h=headXY(s,l.h);at(mix(l.x,h.x,q),mix(Yh,h.y,q)-sin(q*3.14)*40,()=>TR[l.id][l.st-1](t),1,1,sin(q*3.14)*.5)}for(const l of V.offs){const q=l.t/.8;if(q>0){g.globalAlpha=1-q*q;at(l.x,l.y-q*50,()=>TR[l.id][l.st-1](t),1+q*.35,1+q*.35,sin(q*9)*.2);g.globalAlpha=1}}drawLinks(s,t);drawFly(s,t);if(V.loot){const l=V.loot,q=l.t/.55,e=q*q*(3-2*q);at(mix(l.x,l.to,e),mix(l.y0??Yh-10,Yc+8,e)-sin(q*3.14)*34,()=>TR[l.id][l.st-1](t),1.1-.6*e,1.1-.6*e,q*1.5)}drawFx(t);hearts(s,t);const h2=guide(s,t);if(h2)pointer(h2.x,h2.y,h2.m,h2.t??t)};
const drawFx=t=>{for(const f of V.fall)at(f.x,f.y,()=>card(0,0,30,42,0,f.k,cos(f.r*2)>0),Math.abs(cos(f.r*2))*.9+.1,1,sin(f.r)*.5);for(const f of V.fx){g.globalAlpha=clamp((f.T-f.t)*4,0,1);suit(f.k,f.x,f.y,f.z,f.c,1.6,f.r)}g.globalAlpha=1;for(const x of V.text){const q=x.t/x.T,k=q<.18?back(q/.18):1;g.globalAlpha=q>.75?(1-q)*4:1;at(x.x,x.y-q*14,()=>lettering(x.s,0,0,x.z,x.c),k,k,-.05);g.globalAlpha=1}};
const stepView=(s,dt)=>{V.t+=dt;const T=s?total(s):{v:0,n:0};
 for(const f of V.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=330*dt;f.vx*=1-1.5*dt;f.r+=f.vr*dt}V.fx=V.fx.filter(f=>f.t<f.T);for(const x of V.text)x.t+=dt;V.text=V.text.filter(x=>x.t<x.T);for(const f of V.fall){f.y+=f.v*dt;f.r+=dt*3;f.x+=sin(f.r)*30*dt}V.fall=V.fall.filter(f=>f.y<vh/SC+40);V.quake=Math.max(0,V.quake-dt*1.3);if(!s)return;
 if(V.loot&&(V.loot.t+=dt)>.55)V.loot=null;if(V.give&&(V.give.t+=dt)>.34){const h=headXY(s,V.give.h);V.give=null;burst(h.x,h.y-30,7,.7,Y);SND.fits()}if(V.offs.length)V.offs=V.offs.filter(l=>(l.t+=dt)<.8);V.poke=Math.max(0,(V.poke||0)-dt);const on=V.poke>0||s.hold>=0&&s.seen<=0||s.hold>=0&&s.grown>.05;if(s.hold>=0){if(V.arm<.05)V.armX=s.hold;V.armX=mix(V.armX,s.hold,1-Math.exp(-dt*18))}V.arm=clamp(V.arm+(on?dt*9:-dt*15),0,1);
 V.g.forEach((v,a)=>{const q=s.slots[a];v.v+=(-v.y*260-v.v*16)*dt;v.y+=v.v*dt;v.pop=Math.min(1,v.pop+dt*5);v.boo=Math.max(0,v.boo-dt*3);if(v.off){v.off*=Math.exp(-dt*9);if(Math.abs(v.off)<.5)v.off=0}if(v.ghost&&(v.ghost.t+=dt)>.75)v.ghost=null;if(a===2&&s.drill>0&&Math.abs(v.y)<1&&Math.random()<.2)v.v=-190});
 V.km=mix(V.km,s.mirth/s.sc.goal,dt*2.4);V.bar=mix(V.bar,s.mirth/s.sc.goal,1-Math.exp(-dt*6));V.heart=V.heart.map(x=>Math.max(0,x-dt*1.6));V.rays=mix(V.rays,s.over?0:clamp(T.v/s.sc.goal*3.2,0,1)*(T.n?1:0)+(T.n?.12:0),dt*6);V.ear=clamp(V.ear+(T.n&&!V.kr&&!s.over?dt*4:-dt*6),0,1);
 V.look=mix(V.look,s.hold>=0?clamp((s.hold-2)*.5,-1,1):sin(V.t*.6)*.6,dt*6);V.ly=mix(V.ly||0,s.hold>=0||T.n?1:.2,dt*4);V.lid=mix(V.lid,s.hold>=0||T.n?.92:.5+V.km*.3,dt*5);V.tilt=mix(V.tilt||0,s.sc.day>=3?.12*V.km:0,dt*2);if(V.kr&&(V.kr.t+=dt)>V.kr.T)V.kr=null;V.bub=s.fancy||s.wish?Math.min(1,V.bub+dt*3):0;V.stare=eyesOn(s)?V.stare+dt:0};

/* ---------- sound: everything is made here ---------- */
let AC=null,out=null,mus=null,muted=false,noiseB=null;
const wake=()=>{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{AC=new A()}catch(_){return}out=AC.createGain();out.gain.value=muted?0:.6;const c=AC.createDynamicsCompressor();out.connect(c);c.connect(AC.destination);mus=AC.createGain();mus.gain.value=.5;mus.connect(out);noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended'&&!asleep)AC.resume().catch(()=>{})};
const tone=(f,d,ty='triangle',v=.2,to=0,at0=0,dest=out)=>{if(!AC||muted)return;const t=AC.currentTime+at0,o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.006);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a);a.connect(dest);o.start(t);o.stop(t+d+.03)};
const hiss=(d,f,v=.2,q=1,at0=0,dest=out,to=0)=>{if(!AC||muted)return;const t=AC.currentTime+at0,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(a);a.connect(dest);s.start(t,Math.random()*.5);s.stop(t+d+.02)};
const N=n=>440*2**((n-69)/12);
const SND={give:()=>hiss(.16,700,.14,2,0,out,2400),fits:()=>{tone(N(76),.09,'square',.06);tone(N(83),.16,'triangle',.16,0,.07)},pop:()=>{hiss(.05,1800,.35,1);tone(700,.07,'sine',.16,300);[76,79,84].forEach((n,i)=>tone(N(n),.14,'triangle',.11,0,.07+i*.06))},splat:()=>{hiss(.22,900,.45,.8,0,out,240);tone(150,.2,'sine',.2,60)},light:()=>[72,76,79,84].forEach((n,i)=>tone(N(n),.3,'sine',.1,0,i*.07)),flap:()=>{for(let i=0;i<4;i++)hiss(.05,600,.1,1.5,i*.12)},hung:()=>[72,79,84,88].forEach((n,i)=>tone(N(n),.3,'triangle',.11,0,.25+i*.07)),tap:()=>tone(620,.06,'square',.05),step:k=>{hiss(.05,k?900:700,.16,3);tone(k?170:140,.06,'sine',.2)},
 reach:()=>{hiss(.12,900,.1,2,0,out,2600);tone(300,.1,'triangle',.08,520)},grow:p=>tone(N(60+Math.min(24,p*3)),.07,'triangle',.075),
 pip:n=>{const a=[0,4,7,12,16,19][n-1];tone(N(67+a),.16,'square',.07);tone(N(79+a),.22,'triangle',.14,0,.05);if(n>3)tone(N(86+a),.3,'triangle',.1,0,.11)},
 still:()=>{hiss(.04,2400,.14,4);tone(240,.05,'sine',.12,180)},bold:()=>{[84,88,91,96].forEach((n,i)=>tone(N(n),.2,'triangle',.11,0,i*.05))},
 tell:()=>{tone(320,.16,'sawtooth',.05,420);tone(420,.2,'sawtooth',.05,360,.17);hiss(.1,1800,.12,2,.38);hiss(.12,2000,.14,2,.54)},look:()=>{tone(196,.4,'sawtooth',.09,185);tone(277,.4,'sawtooth',.08,262);tone(98,.5,'square',.06)},away:()=>tone(330,.1,'triangle',.08,250),
 cough:()=>{hiss(.09,700,.4,1.4);tone(210,.09,'sawtooth',.1,140);hiss(.1,800,.4,1.4,.15);tone(230,.1,'sawtooth',.1,150,.15)},
 king:z=>{if(z===1){tone(130,.16,'sawtooth',.13,165);tone(165,.14,'sawtooth',.1,130,.17)}else if(z===2){hiss(.28,1500,.34,1,0,out,500);for(let i=0;i<4;i++)tone(150+i*14,.07,'sawtooth',.13,190,.24+i*.09)}else{hiss(.4,1900,.4,.8,0,out,400);for(let i=0;i<9;i++)tone(150+(i%3)*30+i*8,.075,'sawtooth',.15,220,.3+i*.085)}},
 win:n=>{[60,64,67,72,76].slice(0,2+n).forEach((k,i)=>{tone(N(k+12),.3,'square',.06,0,i*.08);tone(N(k),.35,'sawtooth',.06,0,i*.08)})},
 caught:()=>{tone(1900,.32,'square',.06,2100);tone(2050,.32,'square',.05,1900,.05);[0,.36,.54,.72].forEach(d=>hiss(.07,300,.4,1,d+.4));tone(300,.35,'sawtooth',.09,110,.08)},
 taken:()=>{tone(420,.18,'triangle',.14,180);hiss(.12,600,.15)},pose:ok=>ok?tone(520,.08,'triangle',.15,640):tone(190,.1,'square',.07,150),wob:()=>tone(280+Math.random()*60,.06,'sine',.06),phew:()=>hiss(.3,900,.18,.7,0,out,400),
 bell:()=>{for(const[f,v]of[[523,.2],[1046,.1],[1318,.07],[2093,.04]])tone(f,1.5,'sine',v)},bong:()=>{for(const[f,v]of[[98,.32],[196,.2],[247,.09],[392,.05]])tone(f,1.3,'sine',v)},stroke:()=>hiss(.12,2600,.07,1.5,0,out,1500),eat:()=>{for(let i=0;i<5;i++)hiss(.07,500+i%2*300,.22,2,i*.28)},
 goose:()=>{tone(320,.13,'sawtooth',.11,270);tone(350,.16,'sawtooth',.11,250,.16)},float:()=>tone(400,.6,'sine',.14,1300),horn:()=>{tone(233,.22,'sawtooth',.1);tone(294,.22,'sawtooth',.08)},wind:()=>{for(let i=0;i<6;i++)hiss(.03,3200,.12,6,i*.15)},sad:()=>{tone(294,.2,'triangle',.12);tone(247,.34,'triangle',.12,0,.2)},laugh:i=>{tone(170+Math.random()*60,.16,'sawtooth',.2,120+Math.random()*30);hiss(.09,900,.14,1)},crash:()=>{for(let i=0;i<26;i++)hiss(.06,1400+Math.random()*2400,.13,1.4,Math.random()*2.2)},card:()=>hiss(.09,3000,.2,1,0,out,1200)};
/* the march: tuba, plucked strings, a rim. It stops dead while anybody looks */
const TUNES=[[[48,55,48,55,50,57,50,43],[72,0,76,0,79,0,76,72,74,0,77,74,71,0,67,0]],[[45,52,45,52,50,57,52,52],[69,0,72,71,69,0,64,0,65,69,74,0,71,68,64,0]],[[43,50,43,50,48,55,50,50],[74,71,67,0,74,0,79,0,76,72,67,0,69,71,74,0]],[[48,52,55,52,53,57,55,43],[67,72,0,72,76,0,72,0,69,74,0,77,74,71,67,0]],[[45,52,44,52,43,50,42,50],[76,0,75,76,0,72,69,0,74,0,73,74,0,71,67,0]],[[40,47,40,47,45,52,47,47],[64,0,0,67,0,0,71,0,69,0,0,66,0,0,63,0]],[[48,55,52,55,53,60,55,43],[79,76,72,76,79,0,84,0,81,77,74,77,79,0,83,79]]];
let mBeat=0,mNext=0,mOn=1;const music=(day,quiet,hold)=>{if(!AC||muted||AC.state!=='running')return;const t=AC.currentTime,want=quiet?0:1;if(want!==mOn){mOn=want;mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(want*.5,t,want?.09:.012)}if(mNext<t-.3)mNext=t+.05;while(mNext<t+.12){const T=TUNES[day],i=mBeat%16,d=mNext-t,b=.232;if(want){if(i%2===0)tone(N(T[0][i/2]-(mBeat%64>47?-2:0)),.24,'triangle',.3,0,d,mus);const n=T[1][i];if(n&&(mBeat%64>15||i<8)){tone(N(n),.16,'square',.036,0,d,mus);tone(N(n),.2,'triangle',.12,0,d,mus);if(hold)tone(N(n+7),.1,'triangle',.06,0,d,mus)}if(i%4===2)hiss(.04,3600,.09,3,d,mus);if(i%8===7)hiss(.03,3600,.06,3,d+.11,mus)}mBeat++;mNext+=b}};

/* ---------- what is kept ---------- */
const KEY='stand-perfectly-still-1',OPT='stand-perfectly-still-options';let meta,calmMotion=false,asleep=false,broken=false;
const $=i=>document.getElementById(i);
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(meta))}catch(_){}};
meta=mend(read(KEY));muted=!!(read(OPT)||{}).mute;
try{const q=matchMedia('(prefers-reduced-motion: reduce)');calmMotion=q.matches;q.addEventListener?.('change',e=>calmMotion=e.matches)}catch(_){}

/* ---------- where we are ---------- */
let S=null,CP=null,mode='play',waiting=false,waitT=0,fin=null,T0=0;
const start=(i,f)=>{S=begin(meta,f||SCENES[i]);S.kb=1;V=newView();CP=null;fin=null;mode='play';waiting=false;hidePanel();$('home').hidden=meta.open<1&&!f;V.open=1;if(S.sc.tw)say(FEASTS[S.sc.fi][1],200,Yk+98*Zk,24,Y,2.6);/* a card won and not yet chosen comes first */if(meta.offer){V.redraw=1;offer(()=>start(i,f))}else if(meta.due.length){V.redraw=1;dueCard(()=>start(i,f))}};
const dueCard=go=>{const d=meta.due[0];if(!d)return go();const on=()=>{meta.due=meta.due.filter(x=>x!==d);save();dueCard(go)};({join:joined,coat:coatCard,hat:crownCard})[d[0]](d[1],on)};
const nextScene=()=>meta.fin||meta.open>20?start(0,feast(meta)):start(Math.min(meta.open,20));

/* ---------- what happened, seen and heard ---------- */
const GRUNT=[['Hm.','Mf.','Hh.','Tss.'],['Hff!','Pfft!','Snrk!','Kh-!'],['HMPFFF!','MMBFFF!','SNRRRK!','KHHHH!']];
const anyone=a=>a[Math.random()*a.length|0];
const events=s=>{const L=s.ev.splice(0);for(const e of L){const v=V.g[e.a],x=e.a>=0?slotX(e.a):200;
 if(e.k==='reach'){SND.reach();if(e.a!==V.armA)V.armA=e.a}
 else if(e.k==='pip'){v.pop=0;v.v=-60-e.st*18;SND.pip(e.st);if(e.id==='dot'&&e.st>3)SND.goose();if(e.id==='hush'&&e.st>2)SND.horn();burst(x,Yh-20,2+e.st*2,.5+e.st*.09);V.idle=0}
 else if(e.k==='still')SND.still();
 else if(e.k==='bold'){SND.bold();burst(x,Yh-10,10,.7,Y);say('Brave!',x,Yh-84,19,Y,.9)}
 else if(e.k==='tell'){SND.tell();if(e.w==='twin')V.side=e.side}
 else if(e.k==='look'){SND.look();V.stare=0}
 else if(e.k==='away')SND.away();
 else if(e.k==='scratch'){}
 else if(e.k==='pose'){SND.wob();}
 else if(e.k==='tap'){SND.pose(e.ok);V.g[2].v=-50;if(meta.taught<64&&e.ok)meta.taught+=8}
 else if(e.k==='phew'){SND.phew();say('Phew.',slotX(2),Yh-76,18,W,.9)}
 else if(e.k==='caught'){SND.caught();V.quake=Math.max(V.quake,.5);say(anyone(['YOU!','AHA!','MOVED!']),200,Yc-116,34,W,1.2);burst(slotX(2),Yh,8,.8,K);if(e.to>=0){V.g[e.to].pop=0;say('Shh.',slotX(e.to),Yh-80,16,W,1.6)}V.dtext=.9}
 else if(e.k==='blame'){SND.caught();say('It was him!',slotX(2),Yh-80,20,Y,1.4);V.g[e.a===1||e.a===2?3:1].boo=1.5}
 else if(e.k==='taken'){V.g[e.a].boo=.6;SND.taken();{const w=s.w.find(q=>q.k===e.by)||s.w[0];V.loot={id:e.id,st:e.st,x,t:0,to:w.k==='twin'?(e.a>2?356:44):w.k==='art'?284:w.k==='lens'?366:slotX(w.x)}}burst(x,Yh-40,7,.7,W);if(e.st>2)say(anyone(['Mine now.','What is THIS?','Give me that.']),clamp(x,80,320),Yh-90,17,W,1.2)}
 else if(e.k==='under'){SND.taken();say('Ha.',x,Yh-84,17,W,.9);v.pop=0}
 else if(e.k==='glue'){SND.still();say('Stuck!',x,Yh-84,19,Y,1)}
 else if(e.k==='float'){SND.float();v.ghost={st:e.st,t:-.4}}
 else if(e.k==='eat')SND.eat();
 else if(e.k==='dress'){const i=e.h,o=heads(s)[i].o;V.give={id:e.id,st:e.st,x,h:i,o,t:0};SND.give();V.g[e.a].v=-60;if(!(meta.tip&1)){meta.tip|=1;save()}V.idle=0;say(anyone(heads(s)[i].k==='gran'?['It suits her.','She never felt a thing.','Shh.']:heads(s)[i].k==='dog'?['Good boy.','Shh.']:['It suits him.','He never felt a thing.','Shh.']),clamp(headXY(s,i).x,84,316),Yc-122*Zc,16,W,1.1)}
 else if(e.k==='notnow'){const p=headXY(s,e.h);SND.pose(false);say('Not now!',clamp(p.x,50,350),p.y-60*Zc,17,R,.8)}
 else if(e.k==='none'){const p=headXY(s,e.h);SND.still();say(e.has?'One is enough.':'Nothing near enough.',clamp(p.x,96,304),p.y-60*Zc,16,W,.9)}
 else if(e.k==='glare'){const p=headXY(s,e.h);burst(p.x,p.y-34,6,.6,Y);V.later=[...(V.later||[]),[.4,()=>{SND.king(1);V.kr={t:0,T:1,size:1}}]]}
 else if(e.k==='found'){const p=headXY(s,e.h);if(e.self){SND.taken();say(anyone(['What is THIS?','Who put that there?']),clamp(p.x,100,300),p.y-62*Zc,17,W,1.3)}V.loot={id:e.id,st:e.st,x:p.x,t:0,to:p.x+40,y0:p.y}}
 else if(e.k==='fly'){SND[e.f==='goose'?'goose':'flap']()}
 else if(e.k==='wiped')SND.still();
 else if(e.k==='grab'){if(!(meta.tip&2)){meta.tip|=2;save()}const p=V.grabXY||{x:200,y:Yc-90};burst(p.x,p.y,12,.9);V.idle=0;if(e.f==='candle'){SND.light();say('A longer candle!',clamp(p.x,90,310),p.y-26,18,Y,1.2)}else if(e.f==='gift'){SND.pop()}else if(e.f==='pie'){SND.splat();const h=headXY(s,e.h);burst(h.x,h.y,14,1,W);V.quake=.2;say('SPLAT!',clamp(h.x,60,340),h.y-70*Zc,24,W,1);V.later=[...(V.later||[]),[.3,()=>{SND.king(2);V.kr={t:0,T:1.2,size:2}}]]}else{SND.goose();SND.fits();if(e.h>=0){const h=headXY(s,e.h);burst(h.x,h.y-40,10,.8,W)}}}
 else if(e.k==='inked'){SND.king(1);burst(284,Yc,8,.7);V.kr={t:0,T:.9,size:1}}
 else if(e.k==='nothing'){SND.cough();V.kr={t:0,T:.7,size:1,stale:1}}
 else if(e.k==='show')shown(s,e);
 else if(e.k==='heart'){V.heart[e.n-1]=1;SND.win(e.n);burst(78+244*NEED[e.n-1],26,14+e.n*6,.8,R)}
 else if(e.k==='fancy'||e.k==='wish'){V.bub=0;SND.tap()}
 else if(e.k==='stroke')SND.stroke();
 else if(e.k==='wind')SND.wind();
 else if(e.k==='bong'){SND.bong();V.quake=.35;V.bongs=1}
 else if(e.k==='doze'){SND.sad()}
 else if(e.k==='dark'){SND.away();hiss(.4,700,.2,1,0,out,200)}
 else if(e.k==='gutter'){hiss(.5,500,.1,1)}
 else if(e.k==='light')SND.tap();
 else if(e.k==='swap'){SND.reach();const d=slotX(e.B)-slotX(e.A);V.g[e.A].off=d;V.g[e.B].off=-d;const q=V.g[e.A].ghost;V.g[e.A].ghost=V.g[e.B].ghost;V.g[e.B].ghost=q}
 else if(e.k==='bell'){SND.bell()}
 else if(e.k==='end')setTimeout(()=>{if(S===s&&!asleep)ended(s);else if(S===s)s.late=1},250)}};
const shown=(s,e)=>{SND.cough();const stale=!(e.H||[]).length&&e.L.every(x=>s.slots[x.a].stale>2)&&e.L.length<3&&e.v<16;for(const x of e.L){const v=V.g[x.a];v.ghost={st:x.st,t:-.18*e.L.indexOf(x)};v.v=-170-x.st*22;burst(slotX(x.a),Yh-30,4+x.st*2,.7)}
 let best=-1;for(const x of e.H||[]){const p=headXY(s,x.h);V.offs.push({id:x.id,st:x.st,x:p.x,y:p.y-16,t:-.1*V.offs.length});burst(p.x,p.y-30,8,.8);if(x.nw)best=Math.max(best,x.full?2:1)}if(e.granted)V.later=[...(V.later||[]),[.6,()=>{SND.light();say('Just what he wanted!',200,Yk-74*Zk,21,Y,1.7);burst(200,Yk-40*Zk,18,1.1,Y)}]];if(best>0)V.later=[...(V.later||[]),[.85,()=>{SND.hung();say(best>1?'The wall is full!':'One for the wall!',200,Yc-70,21,Y,1.5)}]];
 V.kr={t:0,T:e.size>2?2.1:e.size>1?1.5:1.1,size:e.size,stale};const z=e.size;V.later=[...(V.later||[]),[.22,()=>{if(stale){say('Seen it.',200,Yk+70*Zk,18,W,1.1);SND.sad();return}SND.king(z);say(anyone(GRUNT[z-1]),200+(Math.random()*60-30),Yk+(z>2?78:70)*Zk,[20,27,38][z-1],[W,Y,Y][z-1],[1,1.2,1.7][z-1]);V.quake=[.12,.55,1.3][z-1];if(z>1)burst(200,Yk,z>2?34:12,z>2?1.5:1);if(z>2)for(let i=0;i<(meta.open>17?9:4);i++)V.fall.push({x:40+Math.random()*320,y:-20-i*36,v:120+Math.random()*50,r:Math.random()*6,k:'hdsc'[i%4]})}]];
 if(e.wake)say('Hm? What?',200,Yk-60*Zk,18,W,1.2);if(e.fit)V.later.push([.7,()=>say('A FIT OF HICCUPS!',200,Yc-40,21,Y,1.6)]);
 e.duo.forEach((d,i)=>V.later.push([.5+i*.5,()=>{say(DUOS[d][2],200,Yh-112-i*26,21,e.nd.includes(d)?Y:W,1.8);if(e.nd.includes(d))SND.bold()}]))};

/* the drawn hand shows what to do, once each, and only while nothing is being touched */
const guide=(s,t)=>{if(s.over||CP||mode!=='play'||panelUp)return null;const T=total(s);
 if(waiting)return waitT>1.2?{x:slotX(s.lastA??1),y:Yh+4,m:'hold',t:waitT}:null;
 if(s.pose&&meta.taught<25)return{x:slotX(2),y:Yh+16,m:'tap'};
 if(s.hold>=0&&meta.taught<200&&s.sc.i<2&&(V.lifts||0)<3&&warned(s,s.hold)>.02&&!s.seen)return{x:slotX(s.hold),y:Yh+4,m:'lift'};
 if(s.hold>=0)return null;if(s.fly&&!(meta.tip&2)&&s.fly.t>.8&&s.fly.x>.2&&s.fly.x<3.8){const p=flyXY(s.fly);return{...p,m:'tap'}}if(!(meta.tip&1)&&canDress(s)&&V.idle>.35){const H=heads(s),i=H.findIndex(h=>{const a=giver(s,h);return a>=0&&!h.o.wear&&unaware(s,h,a)});if(i>=0)return{...headXY(s,i),m:'tap'}}if(s.calm){if(!T.n)return V.idle>1.4?{x:slotX(V.tapped>=0?V.tapped:3),y:Yh+4,m:'hold',t:V.idle-1.4}:null;return V.idle>(T.L[0].st>1?.7:1.8)?(T.L[0].st>1?{x:206,y:Yk+18,m:'tap'}:{x:slotX(s.slots.indexOf(T.L[0])),y:Yh+4,m:'hold',t:V.idle-1.8}):null}
 if(!meta.tr.me&&s.sc.i>2&&V.idle>2.2&&!danger(s,2)&&!warned(s,2))return{x:slotX(2),y:Yh+4,m:'hold',t:V.idle-2.2};if(V.idle>7&&!danger(s,1)&&!warned(s,1))return T.n?{x:206,y:Yk+18,m:'tap'}:{x:slotX(1),y:Yh+4,m:'hold',t:V.idle-7};return null};

/* ---------- size ---------- */
const size=()=>{vw=Page.innerWidth;vh=Page.innerHeight;const c=getComputedStyle($('probe'));inT=parseFloat(c.paddingTop)||0;inB=parseFloat(c.paddingBottom)||0;const u=Math.max(260,vh-inT-inB-46);SC=Math.min(vw/400,vw>vh?u/560:u/470);UH=u/SC;UX=(vw-400*SC)/2;WX0=-UX/SC-1;WX1=400+UX/SC+1;dpr=Math.min(devicePixelRatio||1,2)*lower;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);layout();bake();$('hud').style.left=$('hud').style.right=Math.max(0,UX-(vw>vh?70:0))+'px';if(panelUp)fitPanel()};
let lower=1,slow=0,panelUp=false;

/* ---------- touch: a tap, a hold, a slide sideways. Never up or down ---------- */
let touch=null,kd=null;
const place=(x,y)=>{const X=(x-UX)/SC,y0=(y-inT)/SC;const p={a:clamp(Math.round((X-44)/78),0,4),king:y0<Yh-72,X,y:y0};
 if(y0<Yh-54&&S&&!CP&&mode==='play'&&S.started&&!S.over){/* something flying by comes first, then a watcher with somebody dressed beside him, then the King */if(S.fly){const f=flyXY(S.fly);if(Math.abs(X-f.x)<50&&Math.abs(y0-f.y)<50)return{...p,king:false,fly:S.fly,at:f};/* just missed: that is not a tap on the King */if(Math.hypot(X-f.x,y0-f.y)<84&&y0>Yk+50*Zk)return{...p,king:false,miss:1}}
  if(canDress(S)){const H=heads(S);let b=-1,bd=46;H.forEach((h,i)=>{const q=headXY(S,i),d=Math.abs(X-q.x);if(d<bd&&y0>q.y-(h.k==='dog'?60:92)*Zc&&(y0>Yk+126*Zk||d<30&&giver(S,h)>=0)){bd=d;b=i}});if(b>=0)return{...p,king:false,head:b}}}
 return p};
const down=(x,y,id,type)=>{if(panelUp||asleep)return;wake();const p=place(x,y);V.idle=0;if(mode==='end')return;
 if(CP){waiting=false;touch={id,x,y,type,cap:p.a,at:performance.now()};return}if(mode!=='play'||!S)return;
 const was={started:S.started,p:0,st:0,a:p.a,w:S.pose?S.pose.w:null,at:performance.now()};waiting=false;touch={id,x,y,type,king:p.king,fly:p.fly,head:p.head,miss:p.miss,fxy:p.at,was,at:performance.now()};if(p.fly||p.head>=0||p.miss)return;
 if(p.king){V.kpress=1;return}const q=S.slots[p.a];was.p=q.p;was.st=q.st;S.lastA=p.a;press(S,p.a)};
const move=(x,y)=>{if(!touch)return;const dx=x-touch.x,dy=y-touch.y;if(touch.type!=='mouse'&&performance.now()-touch.at<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){undo();return}
 /* later on a thumb may drift, but a flick is a flick */{const n=performance.now(),T=touch.tr||(touch.tr=[]);T.push([n,x,y]);while(T.length>1&&n-T[0][0]>130)T.shift();const fy=Math.abs(y-T[0][2]);if(touch.type!=='mouse'&&fy>70&&fy>2*Math.abs(x-T[0][1])){undo();return}}if(touch.king||touch.miss||touch.fly||touch.head>=0||CP||!S||S.hold<0)return;const X=(x-UX)/SC,f=(X-44)/78;if(Math.abs(f-S.hold)>.62){const a=clamp(Math.round(f),0,4);if(a!==S.hold){S.lastA=a;slide(S,a)}}};
const up=()=>{const k=touch;touch=null;if(!k)return;if(CP){capTap(CP,k.cap);return}if(!S||mode!=='play')return;if(k.king){V.idle=0;/* however long he was held: on lifting, so that a swipe never shows */show(S);return}if(k.miss)return;if(k.fly){V.grabXY=k.fxy;if(S.fly===k.fly)grab(S);return}if(k.head>=0){dress(S,k.head);return}if(S.hold>=0){V.lifts=(V.lifts||0)+(warned(S,S.hold)>.02?1:0);const a=S.hold,tiny=S.grown<.3&&S.seen<=0&&performance.now()-k.at<300;release(S);if(tiny){/* only a tap: he reaches out and is too late, and the hand shows how long to stay */V.poke=.3;V.armX=a;V.g[a].v=-70;V.idle=S.calm?1.4:0;V.tapped=a;return}V.tapped=-1}V.idle=0};
/* the finger was taken away, or it was a swipe: as if it had never come down */
const undo=()=>{const k=touch;touch=null;if(!k)return;if(CP){waiting=CP.started;waitT=0;return}if(!S||mode!=='play')return;const w=k.was;if(!k.king&&!k.fly&&!k.miss&&!(k.head>=0)){const quick=performance.now()-w.at<350,q=S.slots[w.a];if(quick&&S.hold===w.a){q.p=w.p;q.st=w.st}if(w.w!==null&&S.pose)S.pose.w=w.w;drop(S)}if(!w.started){S.started=false}waiting=S.started;waitT=0};
const listen=()=>{cv.addEventListener('pointerdown',e=>{if(touch||e.button>0)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}down(e.clientX,e.clientY,e.pointerId,e.pointerType)});cv.addEventListener('pointermove',e=>{if(touch&&e.pointerId===touch.id)move(e.clientX,e.clientY)});cv.addEventListener('pointerup',e=>{if(touch&&e.pointerId===touch.id)up()});for(const n of['pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(touch&&e.pointerId===touch.id)undo()});cv.addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('keydown',e=>{if(asleep||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(panelUp){if(k==='Escape'){$('card').querySelector('.back')?.click();return}if(k==='ArrowLeft'||k==='ArrowRight')turnPage(k==='ArrowLeft'?-1:1);return}if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&(k===' '||k==='Enter'))return;wake();if(CP){waiting=false;if('12345'.includes(k))capTap(CP,k-1);return}if(!S||mode!=='play')return;
  if(k==='ArrowLeft'||k==='ArrowRight'){S.kb=clamp((S.kb??1)+(k==='ArrowLeft'?-1:1),0,4);V.kb=3;if(S.hold>=0)slide(S,S.kb);e.preventDefault()}else if('12345'.includes(k)||k===' '||k==='s'){if('12345'.includes(k))S.kb=k-1;kd=k;waiting=false;V.idle=0;V.kb=3;S.lastA=S.kb;press(S,S.kb);e.preventDefault()}else if(k==='ArrowDown'||k==='d'){/* whoever can be dressed, or what is flying by */waiting=false;V.idle=0;e.preventDefault();if(S.fly&&S.fly.x>-.4&&S.fly.x<4.4){V.grabXY=flyXY(S.fly);grab(S);return}const H=heads(S),i=H.findIndex(h=>{const a=giver(S,h);return a>=0&&unaware(S,h,a)});if(i>=0)dress(S,i)}else if(k==='Enter'||k==='ArrowUp'||k==='w'){waiting=false;V.idle=0;show(S);e.preventDefault()}});
 addEventListener('keyup',e=>{if(e.key===kd){kd=null;if(S&&S.hold>=0)release(S)}});for(const n of['focus','pageshow'])addEventListener(n,()=>{if(kd!==null){kd=null;if(S&&S.hold>=0&&!touch){drop(S);waiting=S.started;waitT=0}}});addEventListener('blur',()=>{kd=null;if(S&&S.hold>=0&&!touch){drop(S);waiting=S.started;waitT=0}});
 addEventListener('resize',size);addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())};

/* ---------- the loop ---------- */
let raf=0,last=0,acc=0;
const pause=()=>{save();asleep=true;kd=null;if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(touch)undo();if(S&&S.hold>=0)drop(S);if(CP?CP.started:S&&S.started&&!S.over){waiting=true;waitT=0}if(AC&&AC.state==='running')AC.suspend().catch(()=>{})};
const resume=()=>{asleep=false;if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});if(S&&S.late){S.late=0;ended(S)}if(!raf)raf=requestAnimationFrame(frame)};
const setMute=v=>{muted=!!v;try{localStorage.setItem(OPT,JSON.stringify({mute:muted?1:0}))}catch(_){}if(out)out.gain.value=muted?0:.6;if(!muted)wake();drawSnd()};
const tick=dt=>{if(mode==='end'){endTick(dt);stepView(null,dt);return}if(CP){capTick(dt);return}if(!S)return;const live=!panelUp&&!waiting;if(waiting)waitT+=dt;
 if(live){const s0=S.w.map(w=>w.step|0);step(S,dt);S.w.forEach((w,i)=>{if((w.step|0)!==s0[i]&&(w.k==='cap'))SND.step(w.step&1)});if(S.hold>=0&&S.seen<=0){V.gt=(V.gt||0)-dt;if(V.gt<=0){V.gt=.13;SND.grow(S.slots[S.hold].p)}}if(S.pose){V.wt=(V.wt||0)-dt;if(V.wt<=0){V.wt=.16;SND.wob()}}if(V.bongs&&(V.bt=(V.bt??1.3)-dt)<=0){V.bt=1.2;V.bongs=S.w.some(w=>w.st==='bong');if(V.bongs){SND.bong();V.quake=.3}}V.idle=S.hold>=0?0:V.idle+dt;events(S)}
 if(V.later)V.later=V.later.filter(x=>(x[0]-=dt)>0||(x[1](),false));V.kb=Math.max(0,(V.kb||0)-dt);if(live||S.over)stepView(S,dt);if(!panelUp)music(S.sc.day,waiting||S.over||eyesOn(S)||S.dark>0||S.drill>0,S.hold>=0)};
const frame=now=>{raf=asleep?0:requestAnimationFrame(frame);if(asleep)return;const d=last?Math.min(.1,(now-last)/1000):1/60;last=now;acc=Math.min(.1,acc+d);let n=0;while(acc>=1/60&&n++<6){acc-=1/60;tick(1/60)}
 if(!panelUp||V.redraw){V.redraw=0;T0=waiting?T0:V.t;paint()}if(d>.03&&lower>.5&&!panelUp){if(++slow>90){slow=0;lower=Math.max(.5,lower*.8);size()}}else slow=Math.max(0,slow-.5)};
const paint=()=>{if(mode==='end')return endPaint();if(CP)return capPaint();if(S){drawScene(S,V.t);if(V.kb>0&&S.hold<0)P(`M${slotX(S.kb)-9} ${Yh-84}h18l-9 12z`,Y,3)}};

/* ---------- cards on the table ---------- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const btn=(x,f,c='bt')=>{const b=el('button',c,x);b.type='button';b.addEventListener('click',()=>{wake();SND.card();f()});return b};
const pic=(w,h,f,z=1,cx0=.5,cy0=.5)=>{const c=mk(w*2,h*2);c.style.width=w+'px';c.style.height=h+'px';const o=g;g=c.getContext('2d');g.scale(2,2);g.lineJoin=g.lineCap='round';g.translate(w*cx0,h*cy0);g.scale(z,z);try{f()}finally{g=o}c.setAttribute('aria-hidden','true');return c};
let page=0,pages=[],book=null;
const hidePanel=()=>{panelUp=false;$('over').hidden=true;$('hud').classList.remove('up');$('card').textContent='';book=null};
const showCard=(...kids)=>{const c=$('card');c.textContent='';for(const s of['tl','br']){const k=el('i',s);k.append(pic(16,18,()=>suit(s==='tl'?'h':'s',0,0,.75,s==='tl'?R:K)));c.append(k)}for(const k of kids)if(k)c.append(k);panelUp=true;$('over').hidden=false;if(S&&S.hold>=0)drop(S);touch=null;fitPanel();pips();if(mus&&AC){mus.gain.setTargetAtTime(0,AC.currentTime,.05);mOn=0}c.classList.remove('in');void c.offsetWidth;c.classList.add('in')};
const fitPanel=()=>{const c=$('card'),o=$('over');o.style.paddingTop=inT+8+'px';o.style.paddingBottom=inB+(inB>60?8:20)+'px';c.style.zoom=1;const h=vh-inT-inB-(inB>60?18:30),w=vw-16,q=Math.min(1,h/c.offsetHeight,w/c.offsetWidth);if(q<1)c.style.zoom=Math.max(.5,q);else if(vw>900)c.style.zoom=Math.min(1.25,h/c.offsetHeight);const r=c.getBoundingClientRect(),b=$('snd').getBoundingClientRect();$('hud').classList.toggle('up',r.top>b.bottom+4||r.right<b.left-4)};
/* the corner signs only where nothing lies on them */
const pips=()=>{const c=$('card'),I=[...c.querySelectorAll(':scope>i')],hit=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom,L=[...c.querySelectorAll('button,.place,:scope>:not(i) canvas,ul,.help')].map(e=>e.getBoundingClientRect());const bad=I.some(i=>L.some(r=>hit(i.getBoundingClientRect(),r)));for(const i of I)i.style.visibility=bad?'hidden':''};
const heartsRow=(n,z=1)=>{const w=el('div','hrow');for(let i=0;i<3;i++)w.append(pic(34*z,34*z,()=>suit('h',0,1,1.5,i<n?R:'#d9cfba',2.4),z));w.setAttribute('role','img');w.setAttribute('aria-label',n+' of 3 hearts');return w};
const row=(...k)=>{const r=el('div','row');for(const x of k)if(x)r.append(x);return r};
const LINES=['Something moved, just left of the King\'s nose. Nobody has seen that in seven years.','The King asked for the window to be shut. There is no window.','That night a card fell off the ceiling. Old Grigg ate it.',
 'The hound has been promoted. He outranks Bram now.','"I have a cold," said the King. He does not have a cold.','Two more cards came down. The Captain says it is only the wind.',
 'The Ambassador has written home. The letter says only: "Goose?"','The King asked Dot for the name of the goose. It is Brenda.','The King snorted. The whole roof moved a little. Everybody looked at their shoes.',
 'The painter has asked for more yellow.','The picture hangs in the hall now. Nobody will say who the one with the pie is.','"Do not make him laugh," said the painter. "Why not?" you said. He pointed up.',
 'One twin nearly smiled. The other one has reported him.','The mirrors are being washed. It was the jelly.','The King\'s shoulders shook, and so did the walls. The Captain is walking about with glue.',
 'His mother heard nothing. She says it was a very funny nothing.','"He was such a giggly boy," said his mother. "We lost two castles."','He squeaked. A tower leaned over. Tomorrow is his birthday, and everyone will be there.',
 'The cake is safe. For now.','The King has asked everybody to be very, very dull.',''];
const ended=s=>{const o=finish(s);save();if(o.fin){mode='end';fin={t:0,n:0};endStart();return}result(s,o)};
const result=(s,o)=>{const q=[],go=()=>{const f=q.shift();if(f)f();else map()};const again=()=>s.sc.feast?start(0,feast(meta,undefined,s.sc.fi)):start(s.sc.i);
 const won=o.hearts>0,kids=[heartsRow(o.hearts,1.35),el('h2','',won?['','He nearly smiled','That did something','He had to look away'][o.hearts]:'Not a twitch')];
 if(!won)kids.push(el('p','',"The bell went first. Two or three shown together do far more than one."));else if(s.sc.feast)kids.push(el('p','',o.plate?`${FEASTS[s.sc.fi][1]}: a ${o.plate>2?'golden':'silver'} plate.`:`${FEASTS[s.sc.fi][1]} is over. The King is hiding behind a napkin.`));else if(o.first)kids.push(el('p','',LINES[o.i]));
 const gl=o.news.gal.slice(-3),nw=o.news.tr.slice(-(4-gl.length));if(gl.length||nw.length||o.news.duo.length){const r=el('div','new');for(const[k,id,st]of gl){const f=el('figure');f.append(hanging(k,{id,st},st>4,66,80),el('figcaption','','For the wall'));r.append(f)}for(const[id,st]of nw){const f=el('figure');f.append(pic(68,80,()=>portrait(id,st,1),FRAME(id,st)[0]*.92,.5,FRAME(id,st)[1]),el('figcaption','',FOLK[id].t[st-1]));r.append(f)}kids.push(r);if(o.news.duo.length)kids.push(el('p','small','New pair: '+o.news.duo.map(d=>DUOS[d][2]).join(', ')))}
 if(o.news.grand.length)kids.push(el('p','dare ok',o.news.grand.map(i=>FOLK[i].n).join(' and ')+(o.news.grand.length>1||o.news.grand[0]==='me'?' have':' has')+' one trick more now'));if(s.sc.dare)kids.push(el('p','dare'+(o.dare||meta.dares[s.sc.i]?' ok':''),(o.dare?'Dare done: ':meta.dares[s.sc.i]?'Dare, done before: ':'Dare: ')+DARE[s.sc.dare.k](s.sc.dare.n)));
 if(o.offer)q.push(()=>offer(go));if(meta.due.length)q.push(()=>dueCard(go));
 q.push(()=>map());const nx=won&&!o.offer&&!meta.due.length;
 kids.push(row(btn('Again',again,'bt two'),nx?btn('Next',nextScene):btn(won?'Next':'The days',go)));if(nx)kids.push(btn('The days',map,'link'));showCard(...kids);if(won)SND.win(o.hearts);else SND.sad()};
const sleevePic=(id,w=64)=>pic(w,w*1.3,()=>{Q(-29,-38,58,76,6,W,2.6);Q(-24,-33,48,66,3,null,1.4,R);const i=SLEEVE.findIndex(x=>x[0]===id);at(0,2,SART[id]||(()=>{}));suit('hdsc'[i%4],-18,-27,.4,i%4<2?R:K)},w/64);
const SART={long:()=>{P('M-20 14Q0 20 14 -6',null,15);P('M-20 14Q0 20 14 -6',null,10,B);glove(16,-10,-.8,0,.8)},soft:()=>glove(0,2,-.6,0,1.4),wax:()=>at(0,24,()=>{Q(-6,-32,12,30,2,W,2.2);P('M0 -33Q-8 -40 1 -52Q8 -40 0 -33Z',Y,2.2);P('M-14 2Q0 -9 14 2Z',Y,2.2)}),cough:()=>{at(-6,0,()=>head('me',{open:.1,look:0,mouth:'o',nohat:1,t:0}),.7);P('M12 0H20M11 7L18 12M11 -7L18 -12',null,2.6)},glue:()=>{P('M-12 20V-6L-5 -14H5L12 -6V20Z',Y,2.4);P('M-4 -14L0 -26L4 -14Z',R,2.2);suit('d',0,6,.8,R)},who:()=>{glove(-6,0,0,0,1.3);suit('h',18,-14,.5,R)},old:()=>{P('M-18 -14H16V18H-18Z',R,2.4);P('M-18 -14Q-22 -10 -18 18H-13V-14Z',K,2);suit('h',2,2,1,Y)},gold:()=>{Q(-12,-14,24,28,3,W,2.4);for(let i=-10;i<14;i+=5)P(`M-12 ${i}L12 ${i-3}`,null,2.6,Y);P('M12 -16L22 16',null,2.4)},early:()=>{E(0,0,17,17,W,2.6);P('M0 0V-12M0 0H8',null,2.6);P('M-12 14L-17 20M12 14L17 20',null,3)},nose:()=>{E(0,-4,15,13,PK,2.6);E(-5,-9,3,2.4,'#fff',0);P('M0 6Q-12 2 -25 12Q-12 20 0 14Q12 20 25 12Q12 2 0 6Z',K,2)},face:()=>at(0,3,()=>head('me',{open:.7,look:0,mouth:'flat',nohat:1,t:0}),.85),more:()=>{at(-5,30,()=>TR.dot[3](0),.6)}};
const offer=go=>{if(!meta.offer)return go();const L=meta.offer.slice();const w=el('div','two2');for(const id of L){const x=SLEEVE.find(q=>q[0]===id),b=btn('',()=>{takeCard(meta,id);save();SND.bold();go()},'pick');b.append(sleevePic(id,78),el('b','',x[1]),el('span','',x[2]));w.append(b)}showCard(el('h2','','One for up your sleeve'),w)};
const joined=(id,go)=>showCard(el('h2','',FOLK[id].n+' joins the row'),pic(150,140,()=>portrait(id,3,1),FRAME(id,3)[0]*1.6,.5,FRAME(id,3)[1]),el('p','',FOLK[id].help),row(btn('Not now',go,'bt two'),btn('Choose the row',()=>rowCard(go))));
const coatCard=(i,go)=>showCard(el('h2','','A new coat'),coatPic(i,110),el('p','',COATS[i][0]+', for dares done.'),row(btn('Keep mine',go,'bt two'),btn('Wear it',()=>{meta.coat=i;save();bake();go()})));
const crownPic=(i,w)=>pic(w,w*1.2,()=>king({m:.5,lid:.8,look:0,brow:.2,corner:.6,crown:i},0),w/150,.5,.66);
const crownCard=(i,go)=>showCard(el('h2','','Somebody swapped the crown'),crownPic(i,150),el('p','',CROWNS[i][0]+'. He has not noticed.'),row(btn('Put it back',go,'bt two'),btn('Leave it on',()=>{meta.crown=i;save();go()})));
const coatPic=(i,w)=>pic(w,w*1.25,()=>{paintBody('me',i);head('me',{open:.9,look:0,brow:.3,mouth:'flat',t:0})},w/92,.5,.42);

/* the days, one to a page. The next one can always be seen, with its back turned */
const WATCH=[()=>at(0,12,()=>captain({dir:1,face:1},0),.8),()=>at(0,10,()=>hound({front:1},0)),()=>envoy({aim:-.3},0),()=>painter({front:1},0),()=>{at(-34,0,()=>captain({dir:-1,face:1},0),.8);at(34,0,()=>captain({dir:1,face:1},0),.8)},()=>gran({n:.85},0),()=>{at(-52,8,()=>hound({front:1},0),.7);at(52,4,()=>gran({n:.4},0),.7);captain({dir:1,face:1},0)}];
let feastSel=-1;const PLATE={geese:()=>at(-6,26,()=>goose(0)),quick:()=>{P('M10 -34L-18 6H-1L-9 34L20 -8H3Z',Y,5)},pies:()=>at(0,8,()=>{P('M-28 -4Q-24 -26 0 -28Q24 -26 28 -4Z',W,5);P('M-32 -5H32L22 14H-22Z',Y,5)}),night:()=>P('M10 -30A31 31 0 1 0 28 16A26 26 0 0 1 10 -30Z',B,5),faces:()=>head('me',{...myFace(3,0),nohat:1}),chairs:()=>P('M-16 32V-32H-6V-2H18V32M-16 12H18',null,8),start:()=>at(0,24,()=>{TR.grigg[2](0)},.9,.9),sleepy:()=>lettering('zz',0,0,48,LB)};
const map=d=>{if(d!==7)feastSel=-1;const top=meta.fin?8:6;pages=d=>{const D0=DAYS[d];page=d;const open=d*3<=meta.open&&d<7,kids=[];
  const pv=el('div','place');pv.append(pic(300,118,()=>{if(d>6){g.fillStyle=d===7?Y:B;g.fillRect(-150,-60,300,120);for(let i=0;i<40;i++)suit('hdsc'[i%4],-150+i*47%300,-52+i*31%110,.5,d===7?'#e0a40c':'#2a70c6');at(0,14,()=>d===7?king({m:.8,lid:.9,look:0,brow:1,corner:1,happy:1},0):captain({dir:1,face:1},0),.8);return}
   if(!open){g.fillStyle='#2a2238';g.fillRect(-150,-60,300,120);for(let i=0;i<30;i++)suit('hdsc'[i%4],-150+i*47%300,-52+i*31%110,.5,'#372d4a');at(0,14,()=>{g.save();const f=g.fillStyle;g.restore();lettering('?',0,-10,64,'#8a7fa2')});return}
   g.save();g.beginPath();g.rect(-150,-60,300,120);g.clip();at(-200,-150,()=>wall(d,40,360,320,190));at(0,8,WATCH[d],.78);g.restore()}));kids.push(pv);
  if(d<7){kids.push(el('h2','',`${open?D0.n:'Not yet'}`),el('p','small',open?`Watching: ${D0.w}`:`Day ${d+1} of 7`));const L=el('div','three');for(let i=d*3;i<d*3+3;i++){const can=i<=meta.open,b=btn('',()=>{if(can)start(i)},'sc'+(can?'':' no')+(i===meta.open?' now':''));if(!can)b.disabled=true;b.append(el('b','',['Morning','Noon','Evening'][i%3]),pic(66,22,()=>{for(let j=0;j<3;j++)suit('h',-20+j*20,0,.85,meta.hearts[i]>j?R:'#d9cfba',2)}));if(SCENES[i].dare)b.append(el('span',meta.dares[i]?'ok':'',meta.dares[i]?'Dare done':can?DARE[SCENES[i].dare.k](SCENES[i].dare.n):'...'));else b.append(el('span','','\u00a0'));L.append(b)}kids.push(L)}
  else if(d===7){const t=meta.feast%8;feastSel=feastSel>=0&&(meta.fs[feastSel]||feastSel===t)?feastSel:t;const w=el('div','plates');FEASTS.forEach((f,i)=>{const h=meta.fs[i],can=h||i===t,b=btn('',()=>{feastSel=i;map(7)},'plate'+(i===feastSel?' on':''));b.setAttribute('aria-label',can?f[1]:'Not yet');b.append(pic(48,48,()=>{E(0,0,21,21,h>2?Y:h?W:'#d9cfba',2.4);E(0,0,15,15,null,1.4,h?K:'#b5aa92');if(can)at(0,0,PLATE[f[0]],.36);else lettering('?',0,1,18,'#fdf8ea')}));b.disabled=!can;w.append(b)});const f=FEASTS[feastSel],n=feastSel;kids.push(el('h2','',f[1]),el('p','small',f[2]),el('p','small','Watching: '+feast(meta,undefined,n).w.map((k,i)=>i?WHON[k].replace(/^[TH]/,c=>c.toLowerCase()):WHON[k]).join(' and ')),w,btn(n===t?'To the feast':'Once more',()=>start(0,feast(meta,undefined,n))))}
  else kids.push(el('h2','','Be the Captain'),el('p','small',`They move when you look away. ${meta.best.cap?'Best: '+meta.best.cap:'The computer plays the guards.'}`),medalRow(),btn('On duty',startCap));
  const nav=row(btn('\u2039',()=>map(d-1),'ar'),el('span','pg',d<7?`Day ${d+1}`:''),btn('\u203a',()=>map(d+1),'ar'));nav.firstChild.disabled=d<1;nav.lastChild.disabled=d>=top;kids.push(nav);
  kids.push(row(btn('Row',()=>rowCard(()=>map(d)),'bt tab'),btn('Sleeve',()=>sleeveCard(()=>map(d)),'bt tab'),btn('Book',()=>bookCard(0,()=>map(d)),'bt tab'),btn('Wall',()=>wallCard(-1,()=>map(d)),'bt tab')));if(S&&S.started&&!S.over&&!S.done)kids.push(btn('Back to the scene',()=>{hidePanel();waiting=true;waitT=0},'link back'));showCard(...kids);book={turn:k=>{const n=clamp(d+k,0,top);if(n!==d)map(n)}}};
 pages(clamp(d??Math.min(6,meta.open/3|0),0,top))};
const turnPage=k=>{if(book)book.turn(k)};
let picked=0;const rowCard=back=>{const have=crew(meta),R0=el('div','rowp'),face=(id,z=.56)=>pic(52,60,()=>portrait(id,0,1),z,.5,.7);meta.row.forEach((id,i)=>{const b=btn('',()=>{picked=i;rowCard(back)},'gd'+(picked===i?' on':''));b.append(face(id),el('span','',FOLK[id].n));R0.append(b);if(i===1){const m=el('div','gd me');m.append(face('me'),el('span','','You'));R0.append(m)}});
 const bench=el('div','rowp four');for(const id of CREW){const ok=have.includes(id),inr=meta.row.includes(id),b=btn('',()=>{if(!ok)return;const j=meta.row.indexOf(id);if(j>=0)[meta.row[j],meta.row[picked]]=[meta.row[picked],meta.row[j]];else meta.row[picked]=id;save();if(S&&!S.started)S=begin(meta,S.sc);rowCard(back)},'gd'+(inr?' in':'')+(meta.row[picked]===id?' on':''));if(ok)b.append(face(id,.52),el('span','',FOLK[id].n));else{b.disabled=true;b.append(pic(52,60,()=>card(0,0,34,48,0,'h')),el('span','',`Day ${JOIN[id]+1}`))}bench.append(b)}
 const c=meta.row[picked];const h=el('p','help',`${FOLK[c].n}: ${TAGS[FOLK[c].tag].toLowerCase()}. ${FOLK[c].help}`);showCard(el('h2','','Who stands where'),R0,h,bench,btn('Good',back));book=null};
let slp=0;const sleeveCard=(back,sel)=>{const n=slotsWorn(meta),per=6,P0=()=>{const w=el('div','six');SLEEVE.slice(slp*per,slp*per+per).forEach(x=>{const own=meta.own.includes(x[0]),on=meta.worn.includes(x[0]),b=btn('',()=>{if(!own)return;if(on)meta.worn=meta.worn.filter(q=>q!==x[0]);else{meta.worn.push(x[0]);if(meta.worn.length>n)meta.worn.shift()}save();if(S&&!S.started)S=begin(meta,S.sc);sleeveCard(back,x[0])},'sl'+(on?' on':''));b.append(own?sleevePic(x[0],54):pic(54,70,()=>card(0,0,46,62,0,'h')),el('span','',own?x[1]:'Not yet'));if(!own)b.disabled=true;w.append(b)});return w};const x=SLEEVE.find(q=>q[0]===sel);
 showCard(el('h2','','Up your sleeve'),el('p','help',x?`${x[1]}: ${x[2]}`:`Room for ${n}. Tap one to put it in or take it out.${S&&S.started&&!S.over&&!S.done?' It counts from the next scene.':''}`),P0(),row(btn('\u2039',()=>{slp=0;sleeveCard(back)},'ar'),btn('Good',back),btn('\u203a',()=>{slp=1;sleeveCard(back)},'ar')));book={turn:k=>{slp=clamp(slp+k,0,1);sleeveCard(back)}}};
const bookCard=(p,back)=>{const ids=['me',...CREW],n=ids.length+5;p=clamp(p,0,n-1);const kids=[];if(p<ids.length){const id=ids[p],ok=id==='me'||crew(meta).includes(id);kids.push(el('h2','',ok?`${FOLK[id].n}: ${TAGS[FOLK[id].tag].toLowerCase()}`:'Not in the row yet'));const w=el('div','six');for(let i=0;i<6;i++){const got=meta.tr[id]>>i&1,f=el('figure');f.append(got?pic(92,92,()=>portrait(id,i+1,1),...(q=>[q[0]*1.06,.5,q[1]])(FRAME(id,i+1))):pic(92,92,()=>card(0,0,46,64,0,'h')),el('figcaption','',got?FOLK[id].t[i]:i>4?'One more, after all five':'...'));w.append(f)}kids.push(w)}
 else if(p<ids.length+3){const h=p-ids.length;kids.push(el('h2','','Better together'));const L=el('ul','duo');DUOS.slice(h*6,h*6+6).forEach((d,i)=>{const got=meta.duo>>(h*6+i)&1,li=el('li');li.append(el('b','',got?d[2]:'...'),el('span','',got?`${FOLK[d[0]].n} and ${FOLK[d[1]].n}`:`${FOLK[d[0]].n} and somebody`));L.append(li)});kids.push(L,el('p','small','Three pips or more each. A pair is worth 30% more.'))}
 else if(p===n-1){const c=crowns(meta),h=meta.hearts.reduce((a,b)=>a+b,0),w=el('div','six eight');CROWNS.forEach((x,i)=>{const b=btn('',()=>{meta.crown=i;save();bookCard(p,back)},'sl'+(meta.crown===i?' on':''));if(i>=c)b.disabled=true;b.append(i<c?crownPic(i,58):pic(58,68,()=>card(0,0,42,58,0,'h')),el('span','',i<c?x[0]:`${x[1]} hearts`));w.append(b)});kids.push(el('h2','','What the King has on'),w,el('p','small',`Hearts so far: ${h} of 63.`))}
 else{const c=coats(meta),w=el('div','six eight');COATS.forEach((x,i)=>{const b=btn('',()=>{meta.coat=i;save();bake();bookCard(p,back)},'sl'+(meta.coat===i?' on':''));if(i>=c)b.disabled=true;b.append(i<c?coatPic(i,54):pic(54,68,()=>card(0,0,42,58,0,'h')),el('span','',i<c?x[0]:`${x[1]} dares`));w.append(b)});kids.push(el('h2','','Coats'),w,el('p','small',`Dares done: ${meta.dares.reduce((a,b)=>a+b,0)} of 20. A fit of hiccups doubles a show of two or more: 1 in ${ODDS.fit}, and never more than ${ODDS.sure} without.`))}
 const nav=row(btn('\u2039',()=>bookCard(p-1,back),'ar'),btn('Good',back),btn('\u203a',()=>bookCard(p+1,back),'ar'));nav.firstChild.disabled=p<1;nav.lastChild.disabled=p>=n-1;kids.push(nav);showCard(...kids);book={turn:k=>{const q=clamp(p+k,0,n-1);if(q!==p)bookCard(q,back)}}};

/* ---- the wall: every one of them, in everything ---- */
const wallCard=(p,back)=>{if(p<0){p=WHO.indexOf(S?.sc.w[0]);if(p<0)p=0}p=clamp(p,0,5);const k=WHO[p],got=meta.gal[k],n=CREW.filter((_,i)=>got>>i&1).length,w=el('div','wl');CREW.forEach((id,i)=>{const on=got>>i&1,au=meta.gold[k]>>i&1,st=on?au?meta.tr[id]>>5&1?6:5:WEARS[id]:0;const c=hanging(k,on?{id,st}:null,au,70,84);c.setAttribute('role','img');c.removeAttribute('aria-hidden');c.setAttribute('aria-label',on?FOLK[id].t[st-1]:'Not yet');w.append(c)});
 const nav=row(btn('\u2039',()=>wallCard(p-1,back),'ar'),btn('Good',back),btn('\u203a',()=>wallCard(p+1,back),'ar'));nav.firstChild.disabled=p<1;nav.lastChild.disabled=p>4;
 showCard(el('h2','',WHON[k]),el('p','help',n>7?'A full wall. Out of fondness, '+({lens:'he looks about more slowly.',gran:'she hears a little less.',twin:'they warn you sooner.',dog:'the hound warns you sooner.'}[k]||'he warns you sooner.'):`${n} of 8. Tap ${k==='twin'?'one':k==='dog'?'the hound':k==='gran'?'her':'him'} when nobody looks, and a trick nearby moves over. Then show the King.`),w,nav);book={turn:d=>{const q=clamp(p+d,0,5);if(q!==p)wallCard(q,back)}}};
const WEARS={pim:3,grigg:3,dot:4,bram:3,loft:3,fen:3,hush:3,twill:4};

/* ---------- the ending ---------- */
const endStart=()=>{$('home').hidden=true;V.fall=[];V.text=[];setWall(6);S.over=9;V.end={big:0,lid:.9,look:0,brow:.5,corner:.6}};
const endTick=dt=>{const f=fin;if(panelUp)return;f.t+=dt;const t=f.t;f.n-=dt;V.quake=t<2?0:t<9?Math.min(2.4,(t-2)*.5):Math.max(0,2-(t-9));
 if(t<2){V.end={big:0,lid:.95,look:sin(t*3),ly:.6,brow:.4,puff:t*.5,corner:1,m:.8}}else{const q=clamp((t-2)/2.5,0,1);V.end={big:q*(.75+.25*Math.abs(sin(t*9))),lid:.05,happy:1,look:0,brow:2.4,shake:q,tear:q>.5,m:1,tilt:sin(t*7)*.12*q}}
 if(t>2&&f.n<=0&&t<11){f.n=.24;SND.laugh();say(anyone(['HA!','HA HA!','HEE!','HO!']),60+Math.random()*280,60+Math.random()*(Yc-60),24+Math.random()*24,anyone([W,Y]),.8)}
 if(t>3&&t<9&&Math.random()<dt*(4+t*2))V.fall.push({x:Math.random()*400,y:-40,v:150+Math.random()*120,r:Math.random()*6,k:anyone([...'hdsc'])});if(t>4&&!f.cr){f.cr=1;SND.crash()}if(t>7&&!f.cr2){f.cr2=1;SND.crash()}
 if(t>9&&!f.gone){f.gone=1;V.flash=1;SND.crash();SND.win(3);wallDay=7;const z=SC*dpr,o=g;wallC=mk((WX1-WX0)*z,(vh/SC)*z);g=wallC.getContext('2d');g.scale(z,z);g.translate(-WX0,inT/SC);g.lineJoin=g.lineCap='round';meadow();g=o}V.flash=Math.max(0,(V.flash||0)-dt*.8);if(t>13&&!f.card){f.card=1;endCards()}};
const meadow=()=>{const H=vh/SC,y=Yh-70;g.fillStyle='#8fc9ee';g.fillRect(WX0,-100,WX1-WX0,H+100);for(let i=0;i<24;i+=2){g.fillStyle='#b4def6';g.beginPath();g.moveTo(320,80);g.arc(320,80,1500,i*TAU/24,(i+1)*TAU/24);g.fill()}E(320,80,36,36,Y,3);for(let x=WX0;x<WX1;x+=150)for(const[a,b,r]of[[0,0,20],[20,-9,18],[40,2,16]])E(x+a,90+(x*7%50),r+3,r,W,0);P(`M${WX0} ${y}Q${WX0+(WX1-WX0)*.3} ${y-70} ${WX0+(WX1-WX0)*.55} ${y-6}T${WX1} ${y-20}V${H}H${WX0}Z`,'#57a84a',3);P(`M${WX0} ${y+50}Q${WX0+(WX1-WX0)*.4} ${y+6} ${WX1} ${y+54}V${H}H${WX0}Z`,GN,3);for(let i=0;i<46;i++){const x=WX0+i*83%(WX1-WX0),q=y+40+i*47%(H-y);if(i%4)flower(x,q,5,[W,R,Y][i%3],i%3===2?R:Y,i,5);else card(x,q,24,34,i*1.3,'hdsc'[i/4%4|0],i%8)}};
const endPaint=()=>{const z=SC*dpr;g=cx;if(!fin.gone){drawScene(S,V.t)}else{g.setTransform(1,0,0,1,0,0);g.drawImage(wallC,0,0,cv.width,cv.height);g.setTransform(z,0,0,z,UX*dpr,inT*dpr);g.lineJoin=g.lineCap='round';V.party=1;P(`M${WX0} ${Yk+118*Zk}Q200 ${Yk+66*Zk} ${WX1} ${Yk+118*Zk}V${Yh+60}H${WX0}Z`,'#57a84a',3);drawKing(S,V.t);P(`M20 ${Yh+40}Q60 ${Yk+104*Zk} 200 ${Yk+100*Zk}Q340 ${Yk+104*Zk} 380 ${Yh+40}Z`,GN,3);at(slotX(3.6),Yc,()=>captain({dir:-1,face:1,bob:Math.abs(sin(V.t*8))*-4},V.t),.8);at(slotX(.3),Yc+20,()=>hound({dir:1,run:0,step:0},V.t),.7);S.slots.forEach((q,i)=>{const o=q.id==='me'?3:(meta.tr[q.id]>>4&1)?5:3;q.st=o;q.p=TH[o-1];V.g[i].pop=1;V.g[i].ghost=null;V.g[i].y=-Math.abs(sin(V.t*5+i))*14});S.hold=-1;drawRow(S,V.t);otherHalf();g.drawImage(rowC,0,0,400*z,(180+Yw-Yh+4)*z,0,Yh-180,400,184+Yw-Yh);drawFx(V.t)}if(V.flash>0){g.globalAlpha=V.flash;g.fillStyle='#fff';g.fillRect(WX0,-99,WX1-WX0,vh/SC+99);g.globalAlpha=1}};
const endCards=()=>{const L=[['So that is why','The palace is a house of cards. It always was. Everybody knew, and nobody liked to say.'],['The King wiped his eyes','"Seven years," he said, "I have been holding that in. Do the goose again."'],['They are building it up again','With a door this time, so that everyone can run out when it gets funny. You are still third from the left.'],['What now?','There are feast days, with anybody watching. And the Captain needs a rest: would you do his job for a bit?']];let i=0;const go=()=>{if(i<L.length){const[a,b]=L[i++];showCard(el('h2','',a),i===1?pic(220,90,()=>{for(let k=0;k<4;k++){card(-66+k*36,18,9,52,.33,'h');card(-48+k*36,18,9,52,-.33,'h')}for(let k=0;k<3;k++){card(-48+k*36,-30,9,44,.33,'s');card(-30+k*36,-30,9,44,-.33,'s')}},1,.55):i===2?pic(140,130,()=>king({m:1,lid:.05,happy:1,look:0,brow:2,big:.6,tear:1},0),.8,.5,.58):null,el('p','',b),btn(i<L.length?'Go on':'Good',i<L.length?go:()=>{meta.fin=1;save();mode='play';fin=null;V.end=null;S=null;start(0,feast(meta));map(7)}))}};go()};

/* ---------- on duty as the Captain ---------- */
const startCap=()=>{hidePanel();mode='play';fin=null;V=newView();CP=capBegin(meta);S=null;waiting=false;$('home').hidden=false};
const capView=()=>({cap:5,m:{tr:{}},sc:{day:0,goal:100,mods:[]},slots:CP.g.map(q=>({id:q.id,p:q.p,st:q.st,bold:q.wink>0||q.gold?1:0,stale:0})),w:[{k:'cap',x:CP.x,st:CP.face>0?'look':'walk',dir:CP.dir||1,step:0,warn:0,wear:CP.wear}],mirth:CP.mirth,hearts:0,hold:-1,king:{doze:0},t:CP.t,time:60,pose:null,drill:0,dark:0,mercy:0,seen:0,grown:0,fancy:null,over:1,has:()=>false,capt:1});
const capTick=dt=>{if(panelUp)return;const x0=CP.x;if(waiting)waitT+=dt;else capStep(CP,dt);for(const e of CP.ev.splice(0)){const x=slotX(e.a??2);if(e.k==='pip'){V.g[e.a].pop=0;V.g[e.a].v=-70;SND.pip(e.st)}else if(e.k==='cgot'){SND.caught();V.g[e.a].boo=1;V.g[e.a].ghost={st:e.st,t:0};if(e.gold)SND.hung();say('+'+e.v,clamp(x,50,350),Yh-80,20+Math.min(20,e.v/3),Y,1);burst(x,Yh-20,6+e.st*3,.8);V.stare=0}else if(e.k==='cmiss'){SND.sad();say('Who, me?',clamp(x,60,340),Yh-80,17,W,1)}else if(e.k==='cshow'){V.kr={t:0,T:1.4,size:e.st>3?3:e.st>1?2:1};SND.king(V.kr.size);V.g[e.a].ghost={st:e.st,t:0};V.quake=e.st*.2;V.text=V.text.filter(x=>!x.g);say(anyone(GRUNT[V.kr.size-1]),200,Yk+70*Zk,26,Y,1.1);V.text[V.text.length-1].g=1}else if(e.k==='cend'){const b=e.best,s=CP.score,m=CP.mirth>=100,md=e.medal;setTimeout(()=>{if(!CP)return;CP=null;save();S=begin(meta,feast(meta));showCard(el('h2','',m?'The King has gone':'The bell'),el('p','big',String(s)),el('p','',m?'He is laughing in the corridor. Mind the ceiling.':b?'Your best watch so far.':`Your best is ${meta.best.cap}.`),medalRow(),md?el('p','dare ok',['','A bronze medal','A silver medal','A gold medal'][md]):null,row(btn('The days',()=>map(8),'bt two'),btn('Again',startCap)))},700)}}
 if(!CP)return;const s=capView();stepView(s,dt);V.idle+=dt;music(0,CP.face>0,false)};
const medalPic=(i,on,w=44)=>pic(w,w*1.2,()=>{P('M-9 -24L0 0L9 -24',on?R:'#d9cfba',2.2);E(0,8,14,14,on?['#c98a4a','#e6e2ee',Y][i]:'#d9cfba',2.6);suit('s',0,8,.8,on?K:'#b5aa92')},w/44,.5,.5);
const medalRow=()=>{const r=row(...MEDAL.map((v,i)=>{const f=el('figure');f.append(medalPic(i,meta.best.cap>=v),el('figcaption','',String(v)));return f}));return r};
const capPaint=()=>{const s=capView();drawScene(s,V.t);CP.g.forEach((q,a)=>{if(q.gold&&q.st)for(let i=0;i<8;i++){const b=i/8*TAU+V.t*2;twinkle(slotX(a)+cos(b)*42,Yh-16+sin(b)*52,8)}});Q(310,54,80,32,9,K,2.4,W);lettering(String(CP.score),350,71,21,Y);if(!CP.started&&V.idle>1||waiting&&waitT>1.2){pointer(slotX(1),Yh+6,'tap',V.t)}};

const drawSnd=()=>{const b=$('snd');b.textContent='';b.append(pic(26,26,()=>{P('M-10 -4H-5L2 -10V10L-5 4H-10Z',W,2);if(muted)P('M6 -5L12 5M12 -5L6 5',null,2.6,W);else P('M6 -5Q9 0 6 5M9 -9Q15 0 9 9',null,2.6,W)}));b.setAttribute('aria-label',muted?'Sound is off':'Sound is on');b.setAttribute('aria-pressed',String(!muted))};
/* ---------- go ---------- */
cv=$('c');cx=cv.getContext('2d',{alpha:false});size();drawSnd();$('home').append(pic(26,26,()=>{card(-5,1,11,17,-.24,'h',1);card(4,1,11,17,.2,'s',1)}));
for(const n of['snd','home'])$(n).addEventListener('click',e=>{if(e.detail)$(n).blur()});$('snd').addEventListener('click',()=>{setMute(!muted);if(!muted)SND.tap()});$('home').addEventListener('click',()=>{if(mode==='end')return;wake();SND.card();if(CP){CP=null;S=begin(meta,feast(meta));map(8);return}if(S&&!S.over)map(S.sc.feast?7:S.sc.day)});
{let q=null,off=0;const b=$('over');b.addEventListener('pointerdown',e=>{q=[e.clientX,e.clientY]});b.addEventListener('pointerup',e=>{if(!q)return;const x=e.clientX-q[0],y=e.clientY-q[1];q=null;if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.3){off=performance.now();turnPage(x<0?1:-1)}});b.addEventListener('pointercancel',()=>{q=null});b.addEventListener('click',e=>{if(off&&performance.now()-off<350){e.stopPropagation();e.preventDefault()}},true)}
listen();if(meta.open>20&&!meta.fin){start(20);S.done=true;mode='end';fin={t:0,n:0};endStart()}else nextScene();raf=requestAnimationFrame(frame);


/* own.js */
Page.own({save,button:'#snd',muted:()=>muted,mute:()=>setMute(!muted),still:()=>true,
 tell:()=>{const wall=WHO.reduce((a,k)=>a+meta.gal[k].toString(2).replace(/0/g,'').length,0);return `${meta.open} of 21 scenes done, ${meta.hearts.reduce((a,b)=>a+b,0)} of 63 hearts, ${wall} of 48 pictures on the wall.${meta.fin?` The story is finished. Next feast: ${FEASTS[meta.feast%8][1]}.`:''}`},
 // the guards get dressed up while nobody looks, let go in time, and then the King is shown. After three shows, the next hall
 show:{
  start(){kept=meta;meta=blank();Object.assign(meta,{open:20,taught:255,tip:255,coat:kept.coat,own:['long','nose'],worn:['long','nose'],seed:1+Math.random()*1e9|0});for(const k in FOLK)meta.tr[k]=31;turnN=0;nextUp()},
  step(){const s=S;if(!s||CP||panelUp||mode!=='play')return nextUp();waiting=false;V.idle=0;turnT+=.05;$('home').hidden=true;
   if(s.over){if(s.over<.4)nextUp();return}
   if(shows>2&&turnT-shownAt>2.4||turnT>32)return nextUp();
   if(s.drill>0)return;if(s.pose){if(s.pose.w>.45&&turnT-tapAt>.12){tapAt=turnT;steady(s)}return}
   if(s.hold>=0){if(danger(s,s.hold)||warned(s,s.hold)>.5||s.slots[s.hold].st>=aimFor)release(s);return}
   if(turnT<restT)return;
   if(s.fly&&s.fly.t>1.1&&s.fly.x>.3&&s.fly.x<3.7){V.grabXY=flyXY(s.fly);grab(s);restT=turnT+.5;return}
   const ready=s.slots.filter(o=>o.st>2).length,H=heads(s),h=H.findIndex(h=>{const a=giver(s,h);return a>=0&&!h.o.wear&&s.slots[a].st>2&&unaware(s,h,a)});
   if(shows&&!dressed&&ready>1&&h>=0){if(dress(s,h)){dressed=1;restT=turnT+1;return}}
   if(ready+H.filter(h=>h.o.wear).length>=3||ready>1&&turnT-shownAt>9){if(show(s)){shows++;shownAt=turnT;restT=turnT+1.5}return}
   const L=[0,1,2,3,4].filter(a=>(a!==2||ready>2)&&s.slots[a].st<3&&!danger(s,a)&&warned(s,a)<.1);if(!L.length)return;
   const a=L.sort((a,b)=>s.slots[b].st-s.slots[a].st||Math.random()-.5)[0];aimFor=Math.random()<.35?4:3;s.lastA=a;press(s,a);restT=turnT+.25},
  // somebody new starts on the first morning. Anybody else is back where they were
  end(){meta=kept;kept=null;touch=kd=null;wallDay=-1;if(meta.open>20&&!meta.fin){start(20);S.done=true;mode='end';fin={t:0,n:0};endStart()}else nextScene()}
 }});
let kept=null,turnN=0,turnT=0,restT=0,tapAt=0,shownAt=0,shows=0,dressed=0,aimFor=3;
// each hall with its own watcher, and a row that is half dressed already
const TURNS=[[3,'dot pim bram grigg'],[10,'fen loft hush twill'],[13,'twill dot grigg loft'],[6,'hush fen pim bram'],[16,'grigg twill dot fen'],[1,'bram loft twill pim']];
function nextUp(){const[i,row]=TURNS[turnN++%TURNS.length];meta.row=row.split(' ');meta.offer=null;meta.due=[];start(i,{...SCENES[i],goal:420,mods:[],dare:null});turnT=restT=tapAt=shownAt=shows=dressed=0;S.started=true;S.flyT=6;
 for(const a of [0,1,3]){const o=S.slots[a];o.st=[3,3,0,2][a];o.p=TH[o.st-1]}}

})();
