/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */
(()=>{'use strict';
/* SIM: every rule and tuning number. No drawing and no page access, so Node can run it alone. */
let rnd=Math.random;
const seed=n=>{let a=n>>>0;rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const rr=(a,b)=>a+rnd()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[rnd()*a.length|0];
const T={W:400,QH:980,reach:66,walk:168,run:205,steer:330,hopT:.56,hopH:46,
  perfect:.066,good:.155,late:.012,swing:.2,holdAfter:.32,dP:2.3,dG:1,dW:.28,dH:.8,comboUp:.05,comboMax:16,comboKeep:4.5,
  hpBase:6,hpGrow:4,valBase:5,valGrow:3.5,chip:.045,
  fogWait:33,fogRoll:14,fallLen:182,fallTime:.44,fallWide:42,
  haul:.15,chainBonus:.25,warm:22,
  keeperHp:185,keeperTime:46,xpBase:9,xpGrow:1.41,moonMight:.04,
  ling:.008,tier:[1,3,8],star:.3,awayCap:3600,awayRate:.3,rareBy:5,mythBy:15,odds:[.7,.24,.06],traitBy:12,newBy:10,
  toolMul:1.35,mightMul:1.25};
const TRAITS=[
  {n:'Mossy',b:.4,w:20,c:'#7fd34e',d:'Soft green tufts'},{n:'Striped',b:.5,w:18,c:'#ff9ec4',d:'Bold candy bands'},
  {n:'Frosted',b:.6,w:16,c:'#a9ecff',d:'A cap of ice'},{n:'Ringed',b:.8,w:13,c:'#ffb35c',d:'A ring that never falls off'},
  {n:'Gilded',b:1,w:10,c:'#ffd83d',d:'A shining gold rim'},{n:'Stormy',b:1.2,w:8,c:'#8f9bff',d:'Its own small cloud'},
  {n:'Starry',b:1.5,w:6,c:'#fff3a8',d:'Stars that circle it'},{n:'Opal',b:3,w:2,c:'#ff7bf0',d:'Every colour at once'}];
const traitSum=m=>{let s=1;for(let i=0;i<8;i++)if(m>>i&1)s+=TRAITS[i].b;return s};
/* beats: the ring's rhythm in seconds. native: the trait found most often here. */
const ZONES=[
  {n:'Clover Rise',f:'Clover',native:0,beats:[.86],hz:['log'],rv:['pip'],tip:'Topple one spire into another. They fall away from you.'},
  {n:'Amber Bank',f:'Amber',native:4,beats:[.82],hz:['honey','log'],rv:['pip','bram'],tip:'Honey on the road slows you down. Hop over it.'},
  {n:'Frost Shelf',f:'Frost',native:2,beats:[.8],hz:['ice','log','rock'],rv:['pip','bram','vesper'],tip:'An ice shell needs one perfect hit to crack it.'},
  {n:'Bramble Choir',f:'Bramble',native:1,beats:[.94,.52],hz:['roller','log'],rv:['twins','vesper','pip'],tip:'Two beats here: one long, one short.'},
  {n:'Ember Steps',f:'Ember',native:3,beats:[.76],hz:['vent','rock'],rv:['marl','twins','bram'],tip:'Crumbs come out hot. Get them home warm for half as much again.'},
  {n:'Tidewalk',f:'Tide',native:6,beats:[.9,.66],hz:['wave','log','honey'],rv:['ollo','marl','vesper'],tip:'The tide covers one column at a time. Work around it.'},
  {n:'Gale Ridge',f:'Gale',native:5,beats:[.74],hz:['gust','roller','rock'],rv:['ollo','twins','pip'],tip:'The wind bends every fall. Watch the arrow.'},
  {n:'Mirror Hollow',f:'Mirror',native:7,beats:[.84,.84,.5],hz:['roller','rock','vent'],rv:['vesper','marl','twins'],tip:'Some spires have legs. Chase them, they carry traits.'},
  {n:'Storm Crown',f:'Storm',native:5,beats:[.7],hz:['bolt','log','gust'],rv:['ollo','bram','twins'],tip:'Perfect hits send lightning into the next spire.'},
  {n:'The Quiet',f:'Star',native:6,beats:[.72,.72,.46],hz:['bolt','vent','roller','honey'],rv:['ollo','marl','twins','vesper'],tip:'Everything you have learned, all at once.'}];
const KEEPERS=['Old Mossback','Mother Comb','Shiverjack','The Choirmaster','Grandfather Kiln','Barnacle Bess','Whistling Tor','The Two-Faced One','Lord Clatter','The Hush'];
const RIVALS={pip:{n:'Pip Nettle',h:'Charges straight at you. Step aside once they lean back.',say:['That crumb is mine!','Coming through!','Hand it over!'],oof:'Ow, my nose!'},
  bram:{n:'Uncle Bram',h:'Sweeps the whole road with a broom. Hop the broom.',say:['Mind the broom.','Sweeping here!'],oof:'My good broom!'},
  vesper:{n:'Vesper',h:'Hides in bushes. Look for the blinking eyes.',say:['Boo.','Surprise!'],oof:'You saw me?'},
  twins:{n:'Tansy and Tock',h:'Close in from both sides. Hop and they bump heads.',say:['Now, Tock!','Now, Tansy!'],oof:'You had one job!'},
  marl:{n:'Marl',h:'Runs ahead and drops snares. Weave around them.',say:['Mind your step!','Careful now!'],oof:'My own snare!'},
  ollo:{n:'Duke Ollo',h:'Rides a ram up from behind. Leave the marked lane.',say:['Make way!','Tally ho!'],oof:'Whoa, whoa!'}};
const RIDS=Object.keys(RIVALS);
const LINGS=[['Mopsel','Thistlop','Greenmane'],['Drizzle','Combkin','Bumbelle'],['Snib','Flurrow','Glacielle'],['Prickett','Tanglo','Briarhorn'],['Cindle','Sootpaw','Magmoth'],['Blip','Wavelet','Maelfin'],['Fluffin','Kitekin','Galewhisk'],['Glint','Facetta','Prismole'],['Zizz','Rumbelow','Thundrel'],['Dot','Comettle','Nightjarl']];
const TIERS=['Common','Rare','Mythic'];
const UPS={
  might:{n:'Might',d:'Hit harder',max:999,c:15,g:1.47,show:()=>0},
  satchel:{n:'Satchel',d:'Carry one more crumb',max:6,c:45,g:5.6},
  topple:{n:'Heavy fall',d:'Falling spires hit harder',max:8,c:70,g:4.6},
  lamp:{n:'Lamp',d:'Fog waits 2.5 seconds longer',max:8,c:110,g:4.6},
  boots:{n:'Boots',d:'Walk and run faster',max:8,c:140,g:4.6},
  luck:{n:'Keen eye',d:'More spires with traits',max:8,c:260,g:4.8},
  kind:{n:'Kind words',d:'Moonlings bring 20% more',max:14,c:180,g:2.8}};
const TOOLS=[
  {n:'Twig mallet',p:'A good stick. No tricks.'},{n:'Copper tapper',p:'Perfect timing is 25% easier'},{n:'Honey maul',p:'Double shards from every hit'},
  {n:'Frost pick',p:'Falls reach 25% further'},{n:'Chime hammer',p:'Combos start at 4'},{n:'Ember hammer',p:'Hits keep burning for a moment'},
  {n:'Tide hammer',p:'Each hit splashes nearby spires'},{n:'Gale hammer',p:'Walk 20% faster among the spires'},{n:'Storm hammer',p:'Every fifth hit in a combo calls lightning'},{n:'Moon hammer',p:'Perfect hits push the fog back a little'}];
const toolCost=i=>Math.round(60*Math.pow(4.3,i));
const MOUNTS=[
  {n:'On foot',p:'Just you and your slippers',z:0,c:0},{n:'Puddle frog',p:'Hop higher and longer',z:1,c:350},{n:'Woolly hog',p:'Shrugs off the first bump of a run',z:2,c:1500},
  {n:'Moss strider',p:'Run home 18% faster',z:4,c:16000},{n:'Thunder goat',p:'Fool rivals more easily and win double from them',z:6,c:2e5},{n:'Cloud calf',p:'Dropped crumbs float back to you once',z:8,c:2.6e6}];
const EVENTS={meteor:{n:'Falling stars',d:'Stars drop crumbs with traits. Stand clear of the circles.'},gold:{n:'Golden hour',d:'Gilded spires everywhere.'},
  giant:{n:'A giant spire',d:'One huge spire stands at the back.'},stray:{n:'A lost moonling',d:'It is hiding at the back. Walk it home.'},
  calm:{n:'Sleepy fog',d:'The fog is slow today. Be greedy.'},rush:{n:'Rival parade',d:'More rivals, and every one is carrying a crumb.'}};
const EVK=Object.keys(EVENTS);
const GOALS={
  topple:{t:n=>`Topple ${n} spires`,n:[6,10,14]},perfect:{t:n=>`Land ${n} perfect hits`,n:[12,20,30]},home:{t:n=>`Bring home ${n} crumbs`,n:[5,8,12]},
  chain:{t:n=>`Topple ${n} spires in one fall`,n:[2,3,4],best:1},combo:{t:n=>`Reach a combo of ${n}`,n:[10,16,24],best:1},outfox:{t:n=>`Outfox ${n} rivals`,n:[2,3,5]},
  trait:{t:n=>n===1?'Bring home a crumb with a trait':`Bring home ${n} crumbs with a trait`,n:[1,2,4]},clean:{t:n=>`Get home ${n===1?'once':n===2?'twice':n+' times'} without a bump`,n:[1,2,3]},big:{t:n=>n===1?'Bring home a big crumb':`Bring home ${n} big crumbs`,n:[1,2,3]}};
const GK=Object.keys(GOALS);
const BADGES=[['First crack','Topple a spire',s=>s.topple>0],['Domino','Topple 3 in one fall',s=>s.chain>2],['Landslide','Topple 5 in one fall',s=>s.chain>4],['In the groove','Reach a combo of 15',s=>s.combo>14],['Metronome','Reach a combo of 40',s=>s.combo>39],
  ['Steady hands','Bring home 5 crumbs at once',s=>s.haul>4],['Moving house','Bring home 9 crumbs at once',s=>s.haul>8],['Nice try','Outfox 10 rivals',s=>s.outfox>9],['Unbumpable','Outfox 60 rivals',s=>s.outfox>59],['By a whisker','Leave with the fog at your heels',s=>s.whisker>0],
  ['Down came the hill','Topple 150 spires',s=>s.topple>149],['Look out below','Drop a spire on a rival',s=>s.squash>0],['Keeper of keys','Beat 5 keepers',s=>s.keepers>4],['Moonrise','Send your moon home',s=>s.rises>0],['Full yard','Raise 15 moonlings',s=>s.kinds>14],['Everyone is here','Raise all 30 moonlings',s=>s.kinds>29]];

const newMeta=()=>({v:1,sh:0,up:{might:0,satchel:0,topple:0,lamp:0,boots:0,luck:0,kind:0},tools:1,tool:0,mounts:[0],mount:0,zone:0,sel:0,
  moon:{lv:1,xp:0,foods:[],tr:0,mix:Array(10).fill(0),ptr:0},lings:{},book:{},seenTr:0,pity:{r:0,m:0,t:0,n:0},goals:[],stats:{topple:0,perfect:0,home:0,chain:0,combo:0,outfox:0,haul:0,whisker:0,squash:0,keepers:0,rises:0,kinds:0,runs:0,lost:0,fox:{}},
  badges:0,evIn:3,cycle:0,at:0,mute:false,fin:false,due:false});
/* Anything unreadable falls back to a sensible value, so a damaged save can never break the game. */
function sane(o){const m=newMeta();if(!o||typeof o!=='object'||o.v!==1)return m;
  const N=(v,d,a=0,b=1e30)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,I=(v,d,a,b)=>Math.floor(N(v,d,a,b)),O=v=>v&&typeof v==='object'?v:{};
  m.sh=N(o.sh,0);for(const k in UPS)m.up[k]=I(O(o.up)[k],0,0,UPS[k].max);m.tools=I(o.tools,1,1,10);m.tool=I(o.tool,0,0,m.tools-1);
  if(Array.isArray(o.mounts))m.mounts=[...new Set([0,...o.mounts.filter(i=>Number.isInteger(i)&&i>0&&i<6)])];m.mount=m.mounts.includes(o.mount)?o.mount:0;
  m.zone=I(o.zone,0,0,9);m.sel=I(o.sel,0,0,m.zone);const q=O(o.moon);m.moon.lv=I(q.lv,1,1,400);m.moon.xp=N(q.xp,0,0,need(m.moon.lv));m.moon.tr=I(q.tr,0,0,255);m.moon.ptr=I(q.ptr,0,0,255);
  if(Array.isArray(q.foods))m.moon.foods=q.foods.filter(i=>Number.isInteger(i)&&i>=0&&i<10).slice(-18);if(Array.isArray(q.mix))m.moon.mix=m.moon.mix.map((_,i)=>N(q.mix[i],0));
  for(let f=0;f<10;f++)for(let t=0;t<3;t++){const l=O(o.lings)[f+'-'+t];if(l&&typeof l==='object')m.lings[f+'-'+t]={s:I(l.s,1,1,9),tr:I(l.tr,0,0,255)};if(m.lings[f+'-'+t]||O(o.book)[f+'-'+t])m.book[f+'-'+t]=1}
  m.seenTr=I(o.seenTr,0,0,255);const p=O(o.pity);m.pity={r:I(p.r,0,0,99),m:I(p.m,0,0,99),t:I(p.t,0,0,99),n:I(p.n,0,0,99)};
  if(Array.isArray(o.goals))m.goals=o.goals.filter(g=>g&&GOALS[g.k]&&N(g.n,0)>0).slice(0,3).map(g=>({k:g.k,n:g.n,p:N(g.p,0),d:I(g.d,0,0,2)}));
  const s=O(o.stats);for(const k in m.stats)if(k!=='fox')m.stats[k]=N(s[k],0);for(const k of RIDS)m.stats.fox[k]=N(O(s.fox)[k],0);
  m.badges=I(o.badges,0,0,65535);m.evIn=I(o.evIn,3,0,6);m.cycle=I(o.cycle,0,0,99);m.at=N(o.at,0);m.mute=!!o.mute;m.fin=!!o.fin;m.due=m.fin&&!!o.due;return m}

function need(l){return Math.round(T.xpBase*Math.pow(T.xpGrow,l-1)*(l<2?1:l<4?1.5:2))}
const glow=M=>Math.pow(1.6,M.cycle);
const power=M=>Math.pow(T.mightMul,M.up.might)*Math.pow(T.toolMul,M.tools-1)*(1+T.moonMight*(M.moon.lv-1))*glow(M);
const zonePower=z=>Math.pow(T.hpGrow,z);
const upCost=(M,k)=>Math.round(UPS[k].c*Math.pow(UPS[k].g,M.up[k]));
const cap=M=>3+M.up.satchel;
const zoneVal=z=>T.valBase*Math.pow(T.valGrow,z);
const SIZEV=[1,2.6,9];
const val=c=>zoneVal(c.f)*SIZEV[c.sz]*traitSum(c.tr)*(c.ch?1+T.chainBonus:1)*(c.hot>0?1.5:1);
const lingRate=(M,f,t,l)=>T.ling*zoneVal(f)*T.tier[t]*(1+T.star*(l.s-1))*(1+(traitSum(l.tr)-1)*.5)*(1+.2*M.up.kind)*glow(M);
const income=M=>{let s=0;for(const k in M.lings)s+=lingRate(M,+k[0],+k[2],M.lings[k]);return s};
const away=(M,sec)=>Math.floor(income(M)*T.awayRate*clamp(sec,0,T.awayCap));
function buy(M,k){const c=upCost(M,k);if(M.up[k]>=UPS[k].max||M.sh<c)return false;M.sh-=c;M.up[k]++;return true}
function buyTool(M){const i=M.tools;if(i>=10||i>M.zone+1||M.sh<toolCost(i))return false;M.sh-=toolCost(i);M.tools++;M.tool=i;return true}
function buyMount(M,i){if(M.mounts.includes(i)||MOUNTS[i].z>M.zone||M.sh<MOUNTS[i].c)return false;M.sh-=MOUNTS[i].c;M.mounts.push(i);M.mount=i;return true}
function newGoal(M){const have=M.goals.map(g=>g.k),ok=GK.filter(k=>!have.includes(k)&&(k!=='outfox'||M.zone>0)&&(k!=='clean'||M.stats.runs>1)&&(k!=='trait'||M.stats.runs>2));
  const k=pick(ok),d=M.zone<2?0:M.zone<6?rnd()*2|0:rnd()*3|0;let n=GOALS[k].n[d];if(k==='chain'&&M.up.topple<2)n=2;M.goals.push({k,n,p:0,d})}
const goalPay=(M,g)=>Math.round(zoneVal(M.zone)*(3+g.d*2)*glow(M));
function prog(M,k,n){const s=M.stats,best=k==='chain'||k==='combo';if(best){if(n>s[k])s[k]=n}else if(k in s)s[k]+=n;for(const g of M.goals)if(g.k===k)g.p=Math.min(g.n,best?Math.max(g.p,n):g.p+n)}

/* ---- a run ---- */
const clearOf=(R,x,y,d)=>R.sp.every(s=>Math.hypot(s.x-x,s.y-y)>d);
const traitP=(M,row)=>.09+row*.022+M.up.luck*.03,traitMore=M=>.22+M.up.luck*.02;
/* True share of trait spires that carry each trait, worked out from the weights above. */
function traitShare(M,z){const c=traitMore(M),out=Array(8).fill(0),w=TRAITS.map((t,i)=>t.w*(i===ZONES[z].native?4:1)),go=(m,p,d)=>{let tot=0;for(let i=0;i<8;i++)if(!(m>>i&1))tot+=w[i];for(let i=0;i<8;i++)if(!(m>>i&1)){const q=p*w[i]/tot;out[i]+=q;if(d<4)go(m|1<<i,q*c,d+1)}};go(0,1,1);return out}
function rollTraits(M,z,row,force){let m=0;const p=traitP(M,row);M.pity.t++;if(force||rnd()<p||M.pity.t>=T.traitBy){M.pity.t=0;if(M.seenTr!==255&&++M.pity.n>=T.newBy){M.pity.n=0;let q=0;TRAITS.forEach((t,i)=>{if(!(M.seenTr>>i&1))q+=t.w});q*=rnd();for(let i=0;i<8;i++)if(!(M.seenTr>>i&1)&&(q-=TRAITS[i].w)<=0){m|=1<<i;break}if(rnd()>=traitMore(M))return m}do{let tot=0;const w=TRAITS.map((t,i)=>m>>i&1?0:t.w*(i===ZONES[z].native?4:1));w.forEach(v=>tot+=v);let q=rnd()*tot,i=0;while(i<7&&(q-=w[i])>0)i++;m|=1<<i}while(rnd()<traitMore(M)&&m!==255)}return m}
function mkSpire(M,R,x,y,sz,tr,row){const hp=T.hpBase*zonePower(R.z)*[1,2.3,6.5][sz]*(1+R.cyc*.0);return{x,y,sz,tr,row,r:[22,28,40][sz],h:[92,122,185][sz]*(1+(rnd()-.5)*.14),hp,max:hp,st:'up',t:0,a:0,shell:0,shake:0,lean:0,burn:0,hue:rnd(),sunk:0,col:x<140?0:x<260?1:2,q:'',ch:0}}
function startRun(M,z,kind){
  const tut=M.stats.runs===0&&kind!=='keeper',R={z,kind:kind||'grove',mode:'grove',tut,cyc:M.cycle,t:0,ev:[],p:{x:200,y:900,vx:0,vy:0,z:0,hop:0,face:-1,stun:0,inv:0,swing:9,tx:200,slow:0},
    sp:[],items:[],carry:[],qr:[],road:[],mets:[],ring:{t:0,i:0,per:.86},combo:0,comboT:0,combos:0,target:null,fogT:0,fogY:-90,chips:0,bumps:0,fooled:0,event:null,wind:0,holdT:0,shield:M.mount===2?1:0,floatBack:M.mount===5?1:0,chain:0,left:false,tide:-1,tideT:3,metT:2,stray:null,strayGot:false,result:null,hush:z===9&&kind==='keeper'};
  if(kind==='keeper'){const hp=T.keeperHp*zonePower(z)*(z===9?1.5:1)*(z===0?.62:1);R.p.y=612;R.sp=[{x:200,y:520,sz:2,tr:0,row:0,r:62,h:170,hp,max:hp,st:'up',t:0,a:0,shell:0,shake:0,lean:0,burn:0,hue:.5,sunk:0,col:1,q:'',keeper:true,stage:0}];R.fogT=T.keeperTime+M.up.lamp;R.RL=1000;R.home=4000;R.slamT=4.5;R.slams=[];return R}
  R.fogT=T.fogWait+M.up.lamp*2.5+(tut?17:0);
  if(!tut&&!(M.stats.runs<3)){if(--M.evIn<=0){M.evIn=2+(rnd()*3|0);R.event=pick(EVK.filter(k=>k!=='rush'||z>0))}}
  if(R.event==='calm')R.fogT+=16;
  if(R.tut){R.p.x=150;R.p.y=842;[[200,810,0],[300,752,0],[110,640,0],[230,600,0],[320,500,0],[120,440,1],[250,380,0]].forEach(([x,y,s],i)=>{const o=mkSpire(M,R,x,y,s,0,0);if(i<2)o.hp=o.max=4.5;if(i===5)o.tr=1;R.sp.push(o)})}
  else{const ys=[800,645,490,335,180];ys.forEach((y,row)=>{const n=row===0?2:rnd()<.55?3:2,cols=[78,200,322];while(cols.length>n)cols.splice(rnd()*cols.length|0,1);
      for(const cx of cols){const big=rnd()<.06+row*.075,tr=rollTraits(M,z,row,false);R.sp.push(mkSpire(M,R,cx+rr(-16,16),y+rr(-18,18),big?1:0,R.event==='gold'&&rnd()<.6?tr|16:tr,row))}});
    if(R.event==='giant'){R.sp=R.sp.filter(s=>s.row<4);R.sp.push(mkSpire(M,R,200,170,2,rollTraits(M,z,4,true),4))}
    if(R.event==='stray')R.stray={x:rr(90,310),y:70,got:false};
    for(const s of R.sp){const q=z===9?pick(['shell','charge','walk','']):z===2?'shell':z===8?'charge':z===7&&rnd()<.34?'walk':'';s.q=q;if(q==='shell'&&(z===9||rnd()<.6)&&!(s.row===0&&rnd()<.5))s.shell=1;if(q==='walk'){s.wt=0;if(!s.tr)s.tr=rollTraits(M,z,3,true)}}
    if(z>0)for(let i=0;i<(z>4?2:1);i++){const id=pick(ZONES[z].rv);R.qr.push({id,x:i?340:60,y:rr(260,560),st:'go',t:0,tg:null,c:[],face:1})}}
  buildRoad(M,R);return R}
function buildRoad(M,R){const z=R.z,Z=ZONES[z];R.RL=R.tut?1380:1230+z*62;R.home=T.QH+R.RL;const a=T.QH+230,b=R.home-(R.tut?250:190);
  let n=Math.round((b-a)/(R.tut?430:172-z*3)),rv=R.tut?1:Math.min(4,1+((z+1)/2|0));if(R.event==='rush')rv=Math.min(6,rv+2);
  const slots=[...Array(n)].map((_,i)=>a+(b-a)*(i+.5)/n),isR=new Set();if(R.tut)isR.add(n-1);else for(let i=0;i<rv;i++)isR.add(Math.min(n-1,Math.round((i+.7)*n/rv)));
  let lastR='';slots.forEach((y,i)=>{if(isR.has(i)){let id=pick(Z.rv);if(id===lastR)id=pick(Z.rv);lastR=id;
      const has=R.event==='rush'||R.tut||rnd()<.62,c=has?{f:z,sz:rnd()<.12?1:0,tr:R.event==='rush'||rnd()<.2?rollTraits(M,z,2,rnd()<.4):0,ch:0,hot:0}:null;
      if(id==='twins'){const w={y,done:false};R.road.push({k:'twins',id,x:44,x2:356,y,st:'wait',t:0,c,min:99,w})}else R.road.push({k:id,id,x:id==='vesper'?(rnd()<.5?86:314):id==='ollo'?200:rr(110,290),y:id==='ollo'?Math.min(y,R.home-460):y,st:'wait',t:0,c,min:99,dir:rnd()<.5?1:-1,n:0})}
    else{let k=pick(Z.hz);if(k==='ice'||k==='gust')R.road.push({k,y:y-60,h:150,dir:rnd()<.5?1:-1});
      if(k==='ice')k='rock';if(k==='gust')k='log';
      const x=rr(80,320);if(k==='honey')R.road.push({k,x,y,r:rr(44,58)});
      else if(k==='log')R.road.push({k,x:rnd()<.5?rr(95,150):rr(250,305),y,w:rr(70,92)});
      else if(k==='rock')R.road.push({k,x,y,r:26});
      else if(k==='roller')R.road.push({k,x:rnd()<.5?40:360,y,r:23,vx:0,dir:0,s:rr(95,125)});
      else if(k==='vent'){R.road.push({k,x:rr(80,170),y,r:34,o:rnd()*2.4});R.road.push({k,x:rr(230,320),y:y+rr(-14,14),r:34,o:rnd()*2.4})}
      else if(k==='wave')R.road.push({k,y,h:104,dir:rnd()<.5?1:-1});
      else if(k==='bolt')R.road.push({k,x,y,r:42,t:0,on:0})}
    if(i<n-1){const y2=y+(b-a)/n*.5,x=rr(90,310);for(let j=0;j<4;j++)R.road.push({k:'shard',x:x+(j-1.5)*13*(i%2?1:-1),y:y2+(j-1.5)*26})}});
  R.road.sort((a,b)=>a.y-b.y)}
const E=(R,k,o)=>R.ev.push(Object.assign({k},o));
const ptol=(M,R)=>(M.tool===1?1.25:1)*(R.tut?1.35:1);
/* Which way a spire would fall: away from the player, bent by wind, then nudged towards a neighbour it can reach. */
function fallAngle(M,R,s,fx,fy){let a=Math.atan2(s.y-fy,s.x-fx)+(R.z===6?R.wind*.6:0);const L=T.fallLen*(s.h/92)*.5+T.fallLen*.5,len=L*(M.tool===3?1.25:1);let best=.5,ba=a;for(const o of R.sp){if(o===s||o.st!=='up')continue;const d=Math.hypot(o.x-s.x,o.y-s.y);if(d>len+10)continue;let q=Math.atan2(o.y-s.y,o.x-s.x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<best){best=Math.abs(q);ba=a+q}}return{a:ba,len}}
function hurt(M,R,s,d,src){if(s.st!=='up')return;const b=s.hp;s.hp-=d;s.shake=.22;const st=q=>Math.min(4,Math.floor((1-q/s.max)*4));if(st(Math.max(0,s.hp))>st(b)&&s.hp>0){E(R,'crack',{x:s.x,y:s.y,s,stage:st(s.hp)});if(s.keeper){s.stage=st(s.hp);R.slamT=Math.min(R.slamT,1)}}
  if(s.hp<=0){if(s.keeper){s.st='gone';R.mode='won';E(R,'keeper',{x:s.x,y:s.y,s});return}
    s.st='fall';s.t=0;s.by=src;const f=src&&src.a!==undefined?{a:src.a,len:fallAngle(M,R,s,s.x,s.y+1).len}:fallAngle(M,R,s,src?src.x:s.x,src?src.y:s.y+30);s.a=f.a;s.len=f.len;s.grp=src&&src.grp||{n:0};s.ch=1;E(R,'timber',{x:s.x,y:s.y,s})}}
function mkCrumb(R,s){return{f:R.z,sz:s.sz,tr:s.tr,ch:s.ch>1?1:0,hot:R.z===4||(R.z===9&&s.q==='')?T.warm:0,x:s.x,y:s.y,z:20,vx:0,vy:0,vz:0,t:0,no:0}}
function land(M,R,s){s.st='gone';const ca=Math.cos(s.a),sa=Math.sin(s.a),ex=clamp(s.x+ca*s.len*.6,40,360),ey=clamp(s.y+sa*s.len*.6,50,T.QH-20);s.ch=++s.grp.n;/* every spire brought down by the same fall counts */
  const mine=!(s.by&&s.by.rival);if(mine){prog(M,'topple',1);R.combos++;R.chain=Math.max(R.chain,s.ch);prog(M,'chain',s.ch)}
  E(R,'land',{x:s.x,y:s.y,ex,ey,s,n:s.ch,mine});
  if(mine){const c=mkCrumb(R,s);c.x=s.x+ca*s.len*.4;c.y=clamp(s.y+sa*s.len*.4,40,T.QH-40);c.x=clamp(c.x,40,360);c.vz=190;c.vx=-ca*40;c.vy=-sa*40;R.items.push(c)}else{s.by.rival.c.push(mkCrumb(R,s));E(R,'rivalgot',{r:s.by.rival})}
  const f=.7+M.up.topple*.08+(R.tut?.5:0);
  const on=(o,w)=>{const dx=o.x-s.x,dy=o.y-s.y,al=dx*ca+dy*sa,pe=Math.abs(dx*sa-dy*ca);return al>10&&al<s.len+(o.r||12)*.6&&pe<T.fallWide+w};
  for(const o of R.sp)if(o!==s&&o.st==='up'&&on(o,(o.r-22)*.5)){o.shell=0;hurt(M,R,o,s.max*f,mine?{a:s.a,grp:s.grp}:{a:s.a,grp:s.grp,rival:s.by.rival});E(R,'smash',{x:o.x,y:o.y})}
  for(const r of R.qr)if(r.st!=='out'&&r.st!=='flat'&&!(s.by&&s.by.rival===r)&&on(r,6)){r.st='flat';r.t=4.5;for(const c of r.c)R.items.push(Object.assign(c,{x:r.x,y:r.y,z:10,vz:210,vx:rr(-50,50),vy:rr(-20,50),t:0}));r.c=[];if(mine){M.stats.squash++;prog(M,'outfox',1);R.fooled++;M.stats.fox[r.id]=(M.stats.fox[r.id]||0)+1}E(R,'squash',{r,x:r.x,y:r.y,mine})}
  if(!mine&&on(R.p,0)&&R.p.stun<=0){R.p.stun=.8;R.combo=0;E(R,'stun',{x:R.p.x,y:R.p.y})}}
function strike(M,R,auto,weak){const p=R.p,s=R.target,g=R.ring;if(!s||p.stun>0||p.swing<T.swing)return;
  if(s.sunk>0){p.swing=0;E(R,'splash',{x:s.x,y:s.y});return}
  const e=g.t-g.per-T.late,ae=Math.abs(e),w=ptol(M,R);if(g.t<.16&&!auto&&!weak)return;p.swing=0;p.face=s.x<p.x?-1:1;
  let q=R.tut&&M.stats.topple===0&&ae>=T.perfect*w?'good':weak?'weak':auto?'steady':ae<T.perfect*w?'perfect':ae<T.good*w?'good':'weak';
  if(q==='perfect'||q==='good'||q==='steady'){R.combo=R.combo?R.combo+(q==='perfect'?1:q==='good'?1:0):M.tool===4?4:1;R.comboT=T.comboKeep;if(!auto)prog(M,'combo',R.combo)}else R.combo=0;
  if(q==='perfect')prog(M,'perfect',1);
  const mul=q==='perfect'?T.dP:q==='good'?T.dG:q==='steady'?T.dH:T.dW;let d=power(M)*mul*(1+T.comboUp*Math.min(R.combo,T.comboMax));
  if(s.shell>0){s.shell-=q==='perfect'?1:q==='weak'?.1:.34;if(s.shell<=.02){s.shell=0;E(R,'shell',{x:s.x,y:s.y})}else E(R,'tink',{x:s.x,y:s.y});d*=q==='perfect'?.6:.1}
  const chip=T.chip*zoneVal(R.z)*glow(M)*(q==='perfect'?2:q==='weak'?.4:1)*(M.tool===2?2:1);R.chips+=chip;M.sh+=chip;
  E(R,'hit',{q,x:s.x,y:s.y,s,d,combo:R.combo,early:e<0});
  if(M.tool===5)s.burn=Math.max(s.burn,1.5);if(M.tool===9&&q==='perfect')R.fogT+=.22;
  if(M.tool===6&&!s.keeper)for(const o of R.sp)if(o!==s&&o.st==='up'&&Math.hypot(o.x-s.x,o.y-s.y)<175)hurt(M,R,o,d*.2,{x:p.x,y:p.y});
  if((s.q==='charge'&&q==='perfect')||(M.tool===8&&R.combo>0&&R.combo%5===0)){let o=s.keeper?s:null,b=1e9;if(!o)for(const k of R.sp)if(k!==s&&k.st==='up'){const D=Math.hypot(k.x-s.x,k.y-s.y);if(D<b){b=D;o=k}}if(o){E(R,'zap',{x:s.x,y:s.y-s.h*.5,x2:o.x,y2:o.y-o.h*.5});hurt(M,R,o,d*.55,{x:p.x,y:p.y})}}
  if(R.hush&&R.combo>0&&R.combo%6===0){let n=0;for(let i=0;i<8;i++)n+=M.moon.tr>>i&1;const b=power(M)*(5+n);E(R,'beam',{x:s.x,y:s.y-80,d:b});hurt(M,R,s,b,{x:p.x,y:p.y})}
  hurt(M,R,s,d,{x:p.x,y:p.y});nextBeat(R)}
function nextBeat(R){const g=R.ring,b=R.hush&&R.sp[0]?[[.76],[.8,.46],[.7,.7,.42],[.62]][Math.min(3,R.sp[0].stage)]:ZONES[R.z].beats;g.i++;g.t=0;g.per=b[g.i%b.length]*(1-.012*Math.min(R.combo,14))}
function grab(M,R,c){const n=cap(M);if(R.carry.length<n){R.carry.push(c);E(R,'grab',{c,x:c.x,y:c.y,n:R.carry.length,full:R.carry.length===n});return true}
  let w=0;R.carry.forEach((o,i)=>{if(val(o)<val(R.carry[w]))w=i});if(val(c)>val(R.carry[w])*1.01){const o=R.carry[w];R.carry[w]=c;Object.assign(o,{x:R.p.x,y:R.p.y,z:20,vx:rr(-90,90),vy:-60,vz:150,t:0,no:1.5});R.items.push(o);E(R,'grab',{c,x:c.x,y:c.y,n,swap:true});return true}return false}
function bump(M,R,why){const p=R.p;if(p.inv>0)return;p.inv=1.15;if(R.shield){R.shield=0;E(R,'shield',{x:p.x,y:p.y});return}
  p.slow=.45;R.bumps++;const c=R.carry.pop();E(R,'bump',{x:p.x,y:p.y,c,why});
  if(c){if(R.floatBack){R.floatBack=0;R.carry.push(c);E(R,'floatback',{x:p.x,y:p.y});return}const dx=p.x>200?-1:1;R.items.push(Object.assign(c,{x:p.x,y:p.y+20,z:40,vx:dx*rr(20,85),vy:p.v*.95+rr(40,90),vz:230,t:0,no:.45,loose:1}))}}
function fool(M,R,r){r.st='trip';r.t=0;r.fooled=true;R.fooled++;prog(M,'outfox',1);M.stats.fox[r.id]=(M.stats.fox[r.id]||0)+1;const n=M.mount===4?2:1,pay=zoneVal(R.z)*.6*n*glow(M);R.chips+=pay;M.sh+=pay;E(R,'fool',{x:r.x,y:r.y,r,pay});
  if(r.c){const c=Object.assign(r.c,{x:r.x,y:r.y,z:30});r.c=null;if(!grab(M,R,c)){/* satchel full: worth shards instead */const v=val(c)*.5*glow(M);R.chips+=v;M.sh+=v}}}
function finish(M,R){/* feeds the moon and lists what happened, in order, for the screen to play back */
  const out={n:R.carry.length,mul:1+T.haul*Math.max(0,R.carry.length-1),feeds:[],births:[],goals:[],badges:[],levels:0,sh:0,xp:0,chips:R.chips,kind:R.kind,stage:0};const m=M.moon,s0=stageOf(m.lv),tr0=m.tr;
  const items=R.carry.slice();if(R.strayGot&&R.mode==='home')items.push({f:R.z,sz:1,tr:1<<ZONES[R.z].native,ch:0,hot:0,stray:1});
  for(const c of items){const v=val(c)*out.mul*glow(M);M.sh+=v;out.sh+=v;m.xp+=v/glow(M);out.xp+=v;m.foods.push(c.f);if(m.foods.length>18)m.foods.shift();m.tr|=c.tr;m.ptr|=c.tr;if(c.tr&~M.seenTr)M.pity.n=0;M.seenTr|=c.tr;m.mix[c.f]+=v;
    const f={c,v,lv:0};while(m.xp>=need(m.lv)){m.xp-=need(m.lv);m.lv++;f.lv++;out.levels++;out.births.push(birth(M))}if(f.lv){m.mix.fill(0);m.ptr=0}out.feeds.push(f)}
  out.newTr=m.tr&~tr0;out.stage=stageOf(m.lv)>s0?stageOf(m.lv):0;R.carry=[];
  if(items.length){prog(M,'home',items.length);const tn=items.filter(c=>c.tr).length,bn=items.filter(c=>c.sz>0).length;if(tn)prog(M,'trait',tn);if(bn)prog(M,'big',bn);M.stats.haul=Math.max(M.stats.haul,items.length);if(!R.bumps&&R.kind!=='keeper')prog(M,'clean',1)}
  M.stats.runs++;settle(M,out);R.result=out;return out}
function settle(M,out){M.stats.kinds=Object.keys(M.book).length;for(let i=0;i<M.goals.length;i++){const g=M.goals[i];if(g.p>=g.n){const v=goalPay(M,g);M.sh+=v;out.goals.push({t:GOALS[g.k].t(g.n),v});M.goals.splice(i--,1)}}while(M.goals.length<3)newGoal(M);
  BADGES.forEach((b,i)=>{if(!(M.badges>>i&1)&&b[2](M.stats)){M.badges|=1<<i;const v=Math.round(zoneVal(M.zone)*4*glow(M));M.sh+=v;out.badges.push({i,v})}})}
const STAGES=['Pebble moon','Button moon','Bright moon','Wild moon','Great moon','Full moon'];
const stageOf=l=>l<4?0:l<10?1:l<18?2:l<27?3:l<37?4:5;
function birth(M){const m=M.moon,tot=m.mix.reduce((a,b)=>a+b,0)||1;let q=rnd()*tot,f=0;while(f<9&&(q-=m.mix[f])>0)f++;if(!m.mix[f])f=m.mix.indexOf(Math.max(...m.mix));
  const P=M.pity;P.r++;P.m++;const u=rnd();let t=P.m>=T.mythBy||u<T.odds[2]?2:P.r>=T.rareBy||u<T.odds[2]+T.odds[1]?1:0;if(t===2)P.m=0;if(t>0)P.r=0;
  const k=f+'-'+t,had=M.lings[k],tr=m.ptr;if(had){had.s=Math.min(9,had.s+1);had.tr|=tr}else M.lings[k]={s:1,tr};const isNew=!M.book[k];M.book[k]=1;return{f,t,isNew,s:M.lings[k].s,tr:M.lings[k].tr,rate:lingRate(M,f,t,M.lings[k])}}
function winKeeper(M,R){const z=R.z,first=M.zone===z&&z<9,fin=z===9&&!M.fin;M.stats.keepers=Math.max(M.stats.keepers,z+1);const c={f:z,sz:2,tr:1<<ZONES[z].native,ch:0,hot:0};R.carry=[c];const out=finish(M,R);if(first){M.zone=z+1;M.sel=z+1;out.opened=z+1}if(fin){M.stats.rises++;M.fin=M.due=true;out.finale=true;settle(M,out)}return out}
function newMoon(M){/* a new moon: progress starts again, the book and badges stay, and everything is brighter */
  const n=newMeta();n.cycle=M.cycle+1;n.stats=M.stats;n.badges=M.badges;n.seenTr=M.seenTr;n.book=M.book;n.mute=M.mute;n.goals=[];while(n.goals.length<3)newGoal(n);return n}

function step(M,R,I,dt){/* the first trip's fog waits for the first touch */if(R.tut&&!R.begun)R.begun=!!(I.strike||I.hold||Math.hypot(I.ix||0,I.iy||0)>.2);if(!R.tut||R.begun)R.t+=dt;const p=R.p;p.swing+=dt;p.inv=Math.max(0,p.inv-dt);p.stun=Math.max(0,p.stun-dt);p.slow=Math.max(0,p.slow-dt);R.comboT-=dt;if(R.comboT<=0&&R.combo>0){R.combo=0}
  stepItems(M,R,dt);if(R.mode==='grove')stepGrove(M,R,I,dt);else if(R.mode==='road')stepRoad(M,R,I,dt)}
function stepItems(M,R,dt){for(let i=R.items.length-1;i>=0;i--){const c=R.items[i];c.t+=dt;c.no-=dt;c.vz-=620*dt;c.z+=c.vz*dt;if(c.z<0){c.z=0;if(c.vz<-60){c.vz*=-.45;c.vx*=.6;c.vy*=.6}else c.vz=c.vx=c.vy=0}c.x=clamp(c.x+c.vx*dt,34,366);c.y+=c.vy*dt;if(R.mode==='grove')c.y=clamp(c.y,30,T.QH-26);
    if(c.no>0||c.t<.28)continue;const d=Math.hypot(c.x-R.p.x,c.y-R.p.y),rad=c.loose?40:52;if(d<rad){const at=R.items.indexOf(c);if(grab(M,R,c)){R.items.splice(R.items.indexOf(c),1);if(c.loose){c.loose=0;E(R,'saved',{x:c.x,y:c.y})}}}
    else if(R.mode==='road'&&c.y<R.p.y-90||R.mode==='grove'&&c.y<R.fogY-10){R.items.splice(R.items.indexOf(c),1);E(R,'lostitem',{c})}}
  for(const c of R.carry)if(c.hot>0)c.hot=Math.max(.0,c.hot-dt)}
function stepGrove(M,R,I,dt){const p=R.p,k=1-Math.exp(-15*dt),v=T.walk*(1+.055*M.up.boots)*(M.tool===7?1.2:1)*(1-.018*R.carry.length);let ix=I.ix||0,iy=I.iy||0;if(p.stun>0)ix=iy=0;
  p.vx+=(ix*v-p.vx)*k;p.vy+=(iy*v-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt;if(Math.abs(p.vx)>12)p.face=Math.sign(p.vx);
  for(const s of R.sp){if(s.st!=='up')continue;const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy)||.01,m=s.r+13;if(d<m){p.x=s.x+dx/d*m;p.y=s.y+dy/d*m}}
  p.x=clamp(p.x,24,376);p.y=clamp(p.y,30,R.kind==='keeper'?820:1100);
  const moving=Math.hypot(ix,iy)>.2;let best=null,bd=1e9;for(const s of R.sp){if(s.st!=='up')continue;const d=Math.hypot(p.x-s.x,p.y-s.y)-s.r+22;if(d<T.reach&&d<bd){bd=d;best=s}}
  if(best!==R.target){R.target=best;if(best){nextBeat(R);R.ring.t=.12}}
  if(best){R.ring.t+=dt;if(R.ring.t>R.ring.per+.24)nextBeat(R);if(I.strike)strike(M,R,false,I.weak);R.holdT=I.hold&&!moving?R.holdT+dt:0;if(R.holdT>T.holdAfter&&R.ring.t>=R.ring.per&&R.target)strike(M,R,true)}
  for(const s of R.sp){s.shake=Math.max(0,s.shake-dt);if(s.st==='fall'){s.t+=dt;if(s.t>=T.fallTime)land(M,R,s)}else if(s.st==='up'&&s.burn>0){s.burn-=dt;hurt(M,R,s,power(M)*.55*dt,{x:p.x,y:p.y})}}
  if(R.mode!=='grove')return;
  if(R.z===6)R.wind=Math.sin(R.t*.35+1);
  if(R.z===5&&R.kind!=='keeper'){R.tideT-=dt;if(R.tideT<=0){R.tide=(R.tide+1+(rnd()*2|0))%3;R.tideT=7;R.tideOn=0}R.tideOn=(R.tideOn||0)+dt;for(const s of R.sp)s.sunk=s.col===R.tide&&R.tideOn>1.2&&R.tideOn<4?1:0}
  for(const s of R.sp)if(s.q==='walk'&&s.st==='up'){const d=Math.hypot(p.x-s.x,p.y-s.y);s.wt-=dt;if(!s.legs&&d<120&&!s.tired){s.legs=1;s.wt=1.5;const a=Math.atan2(s.y-p.y,s.x-p.x)+rr(-.6,.6);s.wx=Math.cos(a)*74;s.wy=Math.sin(a)*74;E(R,'legs',{x:s.x,y:s.y})}if(s.legs){if(s.wt<=0){s.legs=0;s.tired=1}else{const nx=s.x+s.wx*dt,ny=s.y+s.wy*dt;if(nx>45&&nx<355&&ny>90&&ny<860&&R.sp.every(o=>o===s||o.st!=='up'||Math.hypot(o.x-nx,o.y-ny)>54)){s.x=nx;s.y=ny}else{s.wx*=-1;s.wy*=-1}}}}
  if(R.stray&&!R.stray.got&&Math.hypot(p.x-R.stray.x,p.y-R.stray.y)<44){R.stray.got=true;R.strayGot=true;E(R,'stray',{x:R.stray.x,y:R.stray.y})}
  if(R.event==='meteor'){R.metT-=dt;if(R.metT<=0&&R.t<R.fogT){R.metT=4.6;R.mets.push({x:rr(60,340),y:clamp(p.y+rr(-190,120),90,880),t:1.3})}}
  for(let i=R.mets.length-1;i>=0;i--){const m=R.mets[i];m.t-=dt;if(m.t<=0){R.mets.splice(i,1);E(R,'meteor',{x:m.x,y:m.y});if(Math.hypot(p.x-m.x,p.y-m.y)<42){p.stun=.9;R.combo=0;E(R,'stun',{x:p.x,y:p.y})}R.items.push({f:R.z,sz:0,tr:rollTraits(M,R.z,3,true),ch:0,hot:0,x:m.x,y:m.y,z:5,vx:0,vy:0,vz:170,t:0,no:0})}}
  for(const r of R.qr)stepQR(M,R,r,dt);
  if(R.kind==='keeper'){const K=R.sp[0];R.slamT-=dt;const lvl=R.z<2?1:R.z<6?2:3;if(R.slamT<=0){R.slamT=6.6-R.z*.12;for(let i=0;i<lvl;i++)R.slams.push({x:p.x,y:p.y,t:1.02+i*.62,d:1.02+i*.62,r:56,lock:i===0});E(R,'windup',{x:K.x,y:K.y})}
    for(let i=R.slams.length-1;i>=0;i--){const s=R.slams[i];if(!s.lock&&s.t<.95){s.lock=true;s.x=p.x;s.y=p.y}s.t-=dt;if(s.t<=0){R.slams.splice(i,1);const hit=Math.hypot(p.x-s.x,p.y-s.y)<s.r;E(R,'slam',{x:s.x,y:s.y,hit});if(hit&&p.inv<=0){p.stun=1;p.inv=1.3;R.combo=0;R.fogT-=1.5;E(R,'stun',{x:p.x,y:p.y})}}}
    if(R.t>=R.fogT){R.mode='lost';E(R,'fogged',{n:0})}return}
  const f=R.t-R.fogT;if(f>0){const roll=T.fogRoll*(R.tut||R.event==='calm'?1.5:1);R.fogY=-90+(T.QH+90)*Math.pow(clamp(f/roll,0,1),1.25)}
  if(p.y>T.QH){R.mode='road';p.tx=p.x;p.hop=0;p.v=T.run*.6;R.target=null;R.near=R.fogT&&f>0&&p.y-R.fogY<130;if(R.near)M.stats.whisker++;R.items=[];E(R,'gate',{near:R.near,n:R.carry.length});return}
  if(p.y<R.fogY-6){R.mode='lost';M.stats.lost+=R.carry.length;E(R,'fogged',{n:R.carry.length});R.carry=[]}}
function stepQR(M,R,r,dt){r.t-=dt;if(r.st==='out')return;if(r.st==='flat'){if(r.t<=0){r.st='go';r.tg=null}return}
  if(R.t<3)return;const leave=r.c.length>1||R.t>R.fogT-3||r.lv;if(leave){r.lv=1;r.y+=150*dt;r.x+=(200-r.x)*dt;if(r.y>T.QH){r.st='out';if(r.c.length)E(R,'rivalout',{r})}return}
  if(!r.tg||r.tg.st!=='up'||r.tg===R.target){r.tg=null;let b=1e9;for(const s of R.sp)if(s.st==='up'&&s!==R.target&&s.sz<2){const d=Math.hypot(s.x-r.x,s.y-r.y);if(d<b){b=d;r.tg=s}}r.st='go';if(!r.tg){r.lv=1;return}}
  const s=r.tg,dx=s.x-r.x,dy=s.y+6-r.y,d=Math.hypot(dx,dy);r.face=dx<0?-1:1;if(d>s.r+16){r.st='go';r.x+=dx/d*88*dt;r.y+=dy/d*88*dt}else{if(r.st!=='chop'){r.st='chop';r.t=.8}if(r.t<=0){r.t=1.1;E(R,'rchop',{x:s.x,y:s.y,r});hurt(M,R,s,s.max*.085,{x:r.x,y:r.y,rival:r})}}}
function stepRoad(M,R,I,dt){const p=R.p;let sp=T.run*(1+.05*M.up.boots)*(M.mount===3?1.18:1)*(1-.016*R.carry.length),grip=9,push=0;const air=p.z>9;
  p.hop=Math.max(0,p.hop-dt);const HT=T.hopT*(M.mount===1?1.3:1),HH=T.hopH*(M.mount===1?1.35:1);if(I.hop&&p.hop<=0&&p.stun<=0){p.hop=HT;E(R,'hop',{x:p.x,y:p.y})}p.z=p.hop>0?Math.sin((1-p.hop/HT)*Math.PI)*HH:0;
  if(p.wasAir&&p.z<=0)E(R,'step',{x:p.x,y:p.y});p.wasAir=p.z>0;
  if(I.tx!==undefined)p.tx=clamp(I.tx,28,372);
  const hit=(x,y,r)=>!air&&Math.hypot(p.x-x,p.y-y)<r+11;
  for(let i=R.road.length-1;i>=0;i--){const o=R.road[i],d=(o.y||0)-p.y;/* Ollo comes from behind and Marl runs ahead, so neither is cleared away mid-act */if(d<-260&&!(o.k==='ollo'&&(o.st==='tell'||o.st==='charge'))&&!(o.k==='marl'&&(o.st==='lay'||o.st==='done'))){R.road.splice(i,1);continue}if(d>640)continue;
    switch(o.k){
      case'shard':if(Math.hypot(p.x-o.x,d)<(30)){R.road.splice(i,1);const v=T.chip*2.2*zoneVal(R.z)*glow(M);R.chips+=v;M.sh+=v;E(R,'shard',{x:o.x,y:o.y})}break;
      case'honey':if(!air&&Math.hypot(p.x-o.x,d)<o.r){sp*=.5;if(!o.on){o.on=1;E(R,'stick',{x:p.x,y:p.y})}}break;
      case'ice':if(!air&&d<0&&d>-o.h)grip=2.1;break;
      case'gust':if(d<0&&d>-o.h)push+=o.dir*(air?120:78);break;
      case'wave':if(!air&&Math.abs(d)<o.h/2){push+=o.dir*135;sp*=.86}break;
      case'log':if(!o.hit&&!air&&Math.abs(d)<15&&Math.abs(p.x-o.x)<o.w+8){o.hit=1;bump(M,R,'log')}break;
      case'rock':if(!o.hit&&Math.hypot(p.x-o.x,d)<o.r+9&&p.z<26){o.hit=1;bump(M,R,'rock')}break;
      case'roller':if(!o.dir&&d<300){o.dir=o.x<200?1:-1}if(o.dir)o.x+=o.dir*o.s*dt;if(o.x<20||o.x>380)o.dir*=-1;if(!o.hit&&hit(o.x,o.y,o.r)){o.hit=1;bump(M,R,'roller')}break;
      case'vent':{const u=(R.t+o.o)%2.4;o.on=u>1.45?1:0;o.warn=u>.85&&u<=1.45?1:0;if(o.on&&!o.hit&&Math.hypot(p.x-o.x,d)<o.r+4&&p.z<30){o.hit=1;bump(M,R,'vent')}break}
      case'bolt':if(!o.go&&d<285){o.go=1;o.x=clamp(p.x+rr(-30,30),50,350);o.t=.95}if(o.go===1){o.t-=dt;if(o.t<=0){o.go=2;o.t=.3;E(R,'bolt',{x:o.x,y:o.y});if(Math.hypot(p.x-o.x,d)<o.r+6)bump(M,R,'bolt')}}else if(o.go===2)o.t-=dt;break;
      default:stepRival(M,R,o,d,dt)}}
  if(p.slow>0)sp*=.55;p.v=(p.v||sp)+(sp-(p.v||sp))*(1-Math.exp(-7*dt));p.y+=p.v*dt;
  const want=clamp((p.tx-p.x)*11,-T.steer,T.steer);p.vx+=(want-p.vx)*(1-Math.exp(-grip*(air?.8:1.9)*dt));p.x=clamp(p.x+(p.vx+push)*dt,26,374);p.vy=p.v;
  if(p.y>=R.home){R.mode='home';E(R,'home',{n:R.carry.length})}}
function stepRival(M,R,r,d,dt){const p=R.p,wide=M.mount===4?1.5:1;r.t+=dt;if(r.k==='ollo'&&(r.st==='smug'||r.st==='sad'))r.y+=(p.v+300)*dt;if(r.st==='trip'||r.st==='sad'||r.st==='smug')return;
  const near=()=>{const q=Math.hypot(p.x-r.x,p.y-r.y);if(q<r.min)r.min=q;return q},got=()=>{r.st='smug';r.t=0;if(p.inv<=0){E(R,'rhit',{r,x:r.x,y:r.y});bump(M,R,'rival')}},go=s=>{r.st=s;r.t=0},call=()=>E(R,'say',{r,x:r.x,y:r.y});
  switch(r.k){
    case'pip':if(r.st==='wait'){if(d<360){go('aim');call()}}else if(r.st==='aim'){r.x+=clamp(p.x-r.x,-1,1)*105*dt;if(d<235){go('tell')}}else if(r.st==='tell'){if(r.t>.4){go('dash');const T1=Math.max(.2,d/(p.v+215)),tx=p.x+p.vx*.15;r.vx=clamp((tx-r.x)/T1,-230,230);r.vy=-215}}else if(r.st==='dash'){r.x+=r.vx*dt;r.y+=r.vy*dt;const q=near();if(q<29&&p.z<14)got();else if(p.y>r.y+16){if(r.min<80*wide)fool(M,R,r);else go('sad')}}break;
    case'bram':r.x=200+Math.sin(R.t*2.1*r.dir)*118;if(r.st==='wait'&&d<330){go('sweep');call()}if(r.st==='sweep'){const q=Math.abs(p.x-r.x);if(Math.abs(d)<17){r.min=Math.min(r.min,q);if(q<58&&p.z<13)got()}else if(d<-17){if(r.min<92*wide)fool(M,R,r);else go('sad')}}break;
    case'vesper':if(r.st==='wait'){if(d<168){go('jump');r.sx=r.x;r.sy=r.y;r.tx=p.x;r.dur=Math.max(.42,Math.min(.6,d/p.v*.85));r.ty=p.y+p.v*r.dur;call()}}else if(r.st==='jump'){const u=Math.min(1,r.t/r.dur);r.x=r.sx+(r.tx-r.sx)*u;r.y=r.sy+(r.ty-r.sy)*u;r.z=Math.sin(u*Math.PI)*40;const q=near();if(u>.7&&q<30&&p.z<18)got();else if(u>=1&&(r.t>r.dur+.12)){if(r.min<95*wide)fool(M,R,r);else go('sad')}}break;
    case'twins':if(r.st==='wait'){if(d<330){go('tell');call()}}else if(r.st==='tell'){if(r.t>.35)go('close')}else if(r.st==='close'){const u=Math.max(.06,(d)/p.v),mx=clamp(p.x,70,330);r.x+=clamp((mx-21-r.x)/u,-330,330)*dt;r.x2+=clamp((mx+21-r.x2)/u,-330,330)*dt;const q=Math.min(Math.hypot(p.x-r.x,d),Math.hypot(p.x-r.x2,d));r.min=Math.min(r.min,q);if(q<27&&p.z<14)got();else if(d<-16){if(r.min<75*wide)fool(M,R,r);else go('sad')}}break;
    case'marl':if(r.st==='wait'){if(d<300){go('lay');call();r.b0=R.bumps;r.d=d}}else if(r.st==='lay'){r.d+=(255-r.d)*2*dt;r.y=p.y+r.d;r.x+=clamp((p.x+Math.sin(r.t*3.1)*80)-r.x,-190*dt,190*dt);r.x=clamp(r.x,60,340);r.n-=dt;if(r.n<=0){r.n=.62;R.road.push({k:'snare',x:r.x,y:r.y,r:19});E(R,'drop',{x:r.x,y:r.y})}if(r.t>3.1||r.y>R.home-130){go('done')}}else if(r.st==='done'){if(d<10||r.t>1){if(R.bumps===r.b0)fool(M,R,r);else go('smug')}}break;
    case'snare':if(!r.hit&&!(p.z>9)&&Math.hypot(p.x-r.x,d)<r.r+9){r.hit=1;bump(M,R,'snare')}break;
    case'ollo':if(r.st==='wait'){if(d<60){go('tell');r.x=p.x;call()}r.vis=false}else if(r.st==='tell'){r.y=p.y-330;if(r.t<.3)r.x=p.x;if(r.t>1){go('charge');r.vis=true}}else if(r.st==='charge'){r.y+=(p.v+430)*dt;const q=near();if(q<34&&p.z<44)got();else if(r.y>p.y+60){if(r.min<105*wide)fool(M,R,r);else go('sad')}}break}}
/* END SIM */
/* ART: everything is drawn with these. */
const $=i=>document.getElementById(i),stage=$('stage'),cv=$('c'),X=cv.getContext('2d');let x=X;
const mq=matchMedia('(prefers-reduced-motion:reduce)');let calm=mq.matches;mq.addEventListener&&mq.addEventListener('change',e=>calm=e.matches);
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-t,3),back=t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const hash=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const FONT='ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,"Trebuchet MS",sans-serif';
const PAL=[
  {g:'#2c7a58',g2:'#35886a',d:'#1f5f47',road:'#dcc994',r2:'#cdb77c',c:['#d6ffbf','#74e07e','#2d9f60'],a:'#fff3b8'},
  {g:'#a5672f',g2:'#b27538',d:'#7f4a20',road:'#f2d796',r2:'#e3c27a',c:['#fff2b0','#ffc244','#d98118'],a:'#fff0a0'},
  {g:'#6aa3c6',g2:'#7cb2d2',d:'#4c83a8',road:'#e9f6fb',r2:'#cfe6f1',c:['#ffffff','#b2e9ff','#55a9de'],a:'#ffffff'},
  {g:'#4b3965',g2:'#574374',d:'#33264a',road:'#bea1c6',r2:'#a98bb3',c:['#ffd6ee','#ff86ba','#bf4186'],a:'#ffb3dc'},
  {g:'#582e36',g2:'#66373d',d:'#3d1d27',road:'#cb9073',r2:'#b67a5f',c:['#ffe5a8','#ff9050','#d43f30'],a:'#ffcf70'},
  {g:'#1d6b82',g2:'#257a91',d:'#13505f',road:'#e8dcae',r2:'#d6c78f',c:['#d8fff8','#56e2d3','#158d9a'],a:'#b8fff4'},
  {g:'#6b8bad',g2:'#7897b8',d:'#4f6d8e',road:'#e0e8ef',r2:'#c8d4e0',c:['#ffffff','#ced8ff','#7e8fe0'],a:'#ffffff'},
  {g:'#2b2750',g2:'#343060',d:'#1c1939',road:'#6f66a3',r2:'#5e5590',c:['#ffffff','#dabfff','#8a60e0'],a:'#f0dcff'},
  {g:'#333f5d',g2:'#3c496a',d:'#232c45',road:'#929eb8',r2:'#7e8aa6',c:['#fffcd8','#ffe45a','#c79a14'],a:'#fff6a0'},
  {g:'#17162f',g2:'#1e1d3e',d:'#0e0d20',road:'#454376',r2:'#383664',c:['#ffffff','#a6b9ff','#5b63d8'],a:'#cfd8ff'}];
const HAM=['#b98a56','#e08a52','#ffc244','#a8e6ff','#ff86ba','#ff7043','#3fd0c4','#ced8ff','#ffe45a','#fff5dc'];
const P=(c,...p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
const C=(c,X,Y,a,b=a,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,Math.max(0,a),Math.max(0,b),r,0,TAU);x.fill()};
const R4=(c,X,Y,w,h,r)=>{x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h);x.fill()};
const L=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
const TX=(s,X,Y,z,c='#fff5dc',o='#1d1843',w=5)=>{x.font='800 '+z+'px '+FONT;x.textAlign='center';x.lineJoin='round';if(o){x.strokeStyle=o;x.lineWidth=w;x.strokeText(s,X,Y)}x.fillStyle=c;x.fillText(s,X,Y)};
const glows={};function halo(c,X,Y,r,a=1){let g=glows[c];if(!g){g=glows[c]=document.createElement('canvas');g.width=g.height=64;const q=g.getContext('2d'),d=q.createRadialGradient(32,32,2,32,32,32);d.addColorStop(0,c);d.addColorStop(1,c+'00');q.fillStyle=d;q.fillRect(0,0,64,64)}const o=x.globalAlpha;x.globalAlpha=o*a;x.drawImage(g,X-r,Y-r,r*2,r*2);x.globalAlpha=o}
const shadow=(X,Y,a,b=a*.36,o=.26)=>{x.fillStyle='rgba(14,10,38,'+o+')';x.beginPath();x.ellipse(X,Y,a,b,0,0,TAU);x.fill()};
function star(c,X,Y,r,rot=0,k=.45){x.fillStyle=c;x.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;x[i?'lineTo':'moveTo'](X+cos(a)*q,Y+sin(a)*q)}x.closePath();x.fill()}
/* small emblem for each flavour, used on spires, crumbs and the moon */
function glyph(f,X,Y,s,c1,c2){switch(f){
  case 0:for(let i=0;i<3;i++){const a=-1.57+i*2.09;C(c1,X+cos(a)*s*.45,Y+sin(a)*s*.45,s*.46)}break;
  case 1:C(c1,X,Y+s*.2,s*.55);P(c1,X-s*.45,Y,X,Y-s,X+s*.45,Y);break;
  case 2:for(let i=0;i<3;i++){const a=i*1.047;L(c1,s*.26,X-cos(a)*s*.8,Y-sin(a)*s*.8,X+cos(a)*s*.8,Y+sin(a)*s*.8)}break;
  case 3:for(let i=0;i<5;i++){const a=i*TAU/5-1.57;P(c1,X+cos(a)*s,Y+sin(a)*s,X+cos(a+1.6)*s*.36,Y+sin(a+1.6)*s*.36,X+cos(a-1.6)*s*.36,Y+sin(a-1.6)*s*.36)}C(c2,X,Y,s*.28);break;
  case 4:P(c1,X-s*.6,Y+s*.6,X-s*.45,Y-s*.2,X-s*.1,Y+s*.05,X,Y-s,X+s*.35,Y-s*.1,X+s*.55,Y-s*.35,X+s*.6,Y+s*.6);break;
  case 5:x.strokeStyle=c1;x.lineWidth=s*.3;x.lineCap='round';for(const o of[-.4,.35]){x.beginPath();x.arc(X-s*.45,Y+o*s,s*.45,3.14,0);x.arc(X+s*.45,Y+o*s,s*.45,3.14,0,true);x.stroke()}break;
  case 6:x.strokeStyle=c1;x.lineWidth=s*.28;x.lineCap='round';x.beginPath();for(let i=0;i<16;i++){const a=i*.5,r=s*.95*(1-i/17);x[i?'lineTo':'moveTo'](X+cos(a)*r,Y+sin(a)*r)}x.stroke();break;
  case 7:P(c1,X,Y-s,X+s*.65,Y,X,Y+s,X-s*.65,Y);P(c2,X,Y-s,X+s*.65,Y,X,Y+s);break;
  case 8:P(c1,X+s*.3,Y-s,X-s*.6,Y+s*.15,X-s*.05,Y+s*.15,X-s*.3,Y+s,X+s*.6,Y-s*.2,X+s*.08,Y-s*.2);break;
  case 9:star(c1,X,Y,s);break}}
/* Traits stack: each one is its own layer, drawn behind or in front of any round thing. */
function trBack(m,X,Y,r,t){if(m&8){x.save();x.translate(X,Y);x.rotate(-.32);x.strokeStyle='#ffb35c';x.lineWidth=r*.2;x.beginPath();x.ellipse(0,0,r*1.6,r*.46,0,Math.PI,TAU);x.stroke();x.restore()}if(m&128)halo('#ff7bf0',X,Y,r*2,.55);if(m&16)halo('#ffd83d',X,Y,r*1.8,.6)}
function trSkin(m,X,Y,r,t){ /* call while clipped to the round body */
  if(m&2){x.save();x.translate(X,Y);x.rotate(.5);x.globalAlpha*=.6;for(let i=-2;i<3;i++)R4('#ff9ec4',i*r*.5-r*.1,-r*1.2,r*.2,r*2.4,0);x.restore()}
  if(m&128){x.save();x.globalAlpha*=.5;for(let i=0;i<6;i++){x.strokeStyle='hsl('+((i*60+t*50)%360)+',100%,75%)';x.lineWidth=r*.36;x.beginPath();x.arc(X-r*.8,Y-r,r*(.35+i*.36),0,TAU);x.stroke()}x.restore()}
  if(m&4){x.fillStyle='#eafaff';x.beginPath();x.moveTo(X-r*1.1,Y-r*.42);for(let i=0;i<=6;i++)x.quadraticCurveTo(X-r+r*(i-.2)*.33,Y-r*(i%2?.12:.38),X-r+r*i*.36,Y-r*.5);x.lineTo(X+r*1.2,Y-r*1.2);x.lineTo(X-r*1.2,Y-r*1.2);x.fill()}}
function trFront(m,X,Y,r,t){if(m&16){x.strokeStyle='#ffd83d';x.lineWidth=Math.max(2,r*.1);x.beginPath();x.arc(X,Y,r,0,TAU);x.stroke();C('#fff',X+cos(t*1.3)*r,Y+sin(t*1.3)*r,r*.09)}
  if(m&1)for(let i=0;i<7;i++){const a=-2.6+i*.35,px=X+cos(a)*r,py=Y+sin(a)*r;C('#5fbf3a',px,py,r*.17);C('#96e463',px-r*.03,py-r*.06,r*.1)}
  if(m&8){x.save();x.translate(X,Y);x.rotate(-.32);x.strokeStyle='#ffc983';x.lineWidth=r*.2;x.beginPath();x.ellipse(0,0,r*1.6,r*.46,0,.12,Math.PI-.12);x.stroke();x.strokeStyle='#e98a3a';x.lineWidth=r*.05;x.beginPath();x.ellipse(0,0,r*1.6,r*.46,0,.12,Math.PI-.12);x.stroke();x.restore()}
  if(m&32){const cx=X+r*.62+sin(t)*r*.08,cy=Y-r*1.12;C('#6f7cd8',cx-r*.28,cy+r*.05,r*.24);C('#8f9bff',cx,cy-r*.06,r*.32);C('#6f7cd8',cx+r*.3,cy+r*.06,r*.22);if(sin(t*3)>.2)glyph(8,cx,cy+r*.45,r*.26,'#ffe45a')}
  if(m&64)for(let i=0;i<4;i++){const a=t*.8+i*1.571;star('#fff3a8',X+cos(a)*r*1.42,Y+sin(a)*r*.9-r*.1,r*.17,a)}}
function crumb(X,Y,f,sz,m,s=1,t=0,hot=0){const c=PAL[f].c,r=[9,13.5,21][sz]*s;halo(hot>0?'#ff9050':c[1],X,Y,r*2.3,.55+sin(t*4)*.1);trBack(m,X,Y,r,t);x.save();x.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+.2,q=r*(i%2?.92:1.06);x[i?'lineTo':'moveTo'](X+cos(a)*q,Y+sin(a)*q)}x.closePath();x.fillStyle=c[1];x.fill();x.clip();C(c[0],X-r*.35,Y-r*.4,r*.8,r*.7);P(c[2],X+r*.1,Y+r*1.2,X+r*1.2,Y-r*.4,X+r*1.2,Y+r*1.2);if(r>7)glyph(f,X+r*.05,Y+r*.08,r*.42,'#ffffffcc',c[2]);trSkin(m,X,Y,r,t);x.restore();trFront(m,X,Y,r,t);if(hot>0&&!calm)for(let i=0;i<2;i++)C('#ffb060aa',X+sin(t*5+i*3)*r*.5,Y-r-((t*22+i*9)%16),r*.18)}

const eyeDots=(X,Y,g,s,c='#1d1843',lx=0,ly=0)=>{C(c,X-g+lx,Y+ly,s,s*1.15);C(c,X+g+lx,Y+ly,s,s*1.15);C('#fff',X-g+lx+s*.3,Y+ly-s*.4,s*.35);C('#fff',X+g+lx+s*.3,Y+ly-s*.4,s*.35)};
const blink=(t,o=0)=>((t+o*1.7)%(3.1+o%1.3))<.13;
/* THE MOON. foods paints the patches, tr adds permanent layers, level sets the size and stage. */
const SPOTS=[...Array(18)].map((_,i)=>{const a=i*2.4+.6,q=Math.sqrt((i+.5)/18)*.95;return[cos(a)*q,sin(a)*q]});
const moonR=l=>Math.min(96,42+l*1.35);
function moon(X,Y,r,m,t,o={}){const st=stageOf(m.lv),sq=o.sq||0,mix=m.foods;
  if(st>=1)halo('#fff0b0',X,Y,r*(1.6+st*.16+sin(t*1.5)*.05),.35+st*.07);
  if(st>=4&&!calm){x.save();x.translate(X,Y);x.rotate(t*.08);for(let i=0;i<12;i++){x.rotate(TAU/12);x.globalAlpha=.16;P('#fff6c8',-r*.12,-r*1.05,0,-r*(1.6+.12*sin(t*2+i*2)),r*.12,-r*1.05)}x.restore();x.globalAlpha=1}
  x.save();x.translate(X,Y);x.scale(1+sq,1-sq);x.translate(-X,-Y);trBack(m.tr,X,Y,r,t);
  x.save();x.beginPath();x.arc(X,Y,r,0,TAU);x.clip();x.fillStyle=st?'#f7e7ba':'#d9cfae';x.fillRect(X-r,Y-r,r*2,r*2);
  mix.forEach((f,i)=>{const k=SPOTS[(i*7)%18],px=X+k[0]*r,py=Y+k[1]*r;C(PAL[f].c[1],px,py,r*.36,r*.31,i)});
  mix.forEach((f,i)=>{const k=SPOTS[(i*7)%18];if(Math.hypot(k[0],k[1])>.45)glyph(f,X+k[0]*r*.86,Y+k[1]*r*.86,r*.12,PAL[f].c[0],PAL[f].c[2])});
  if(mix.length<14)for(let i=0;i<4;i++){const a=i*1.9+.5;C('#00000014',X+cos(a)*r*.68,Y+sin(a)*r*.68,r*.14,r*.11)}
  trSkin(m.tr,X,Y,r,t);C('#fff8e2',X,Y+r*.1,r*.52,r*.4);
  x.globalAlpha=.2;x.fillStyle='#35205f';x.beginPath();x.arc(X,Y,r*1.05,-.5,2.3);x.arc(X-r*.28,Y-r*.3,r*1.08,2.0,-.2,true);x.fill();x.globalAlpha=1;x.restore();
  trFront(m.tr,X,Y,r,t);
  const ex=(o.lx||0)*r*.06,ey=(o.ly||0)*r*.05,sl=o.sleep;
  if(sl||blink(t,2)){L('#1d1843',r*.06,X-r*.32,Y+r*.02,X-r*.14,Y+r*.02);L('#1d1843',r*.06,X+r*.14,Y+r*.02,X+r*.32,Y+r*.02)}else eyeDots(X,Y,r*.23,r*.085,'#1d1843',ex,ey);
  C('#ff9a8c88',X-r*.38,Y+r*.17,r*.1,r*.07);C('#ff9a8c88',X+r*.38,Y+r*.17,r*.1,r*.07);
  const mo=o.mouth||0;if(mo>.05){C('#7a2b4a',X,Y+r*.24,r*(.1+mo*.13),r*(.05+mo*.2));C('#ff8370',X,Y+r*(.27+mo*.09),r*.09,r*.06*mo)}else{x.strokeStyle='#1d1843';x.lineWidth=r*.05;x.lineCap='round';x.beginPath();x.arc(X,Y+r*.13,r*.11,.35,2.8);x.stroke()}
  x.restore();
  if(st>=3){const n=st-2;for(let i=0;i<n;i++){const a=t*.5+i*TAU/n;C('#e9d9a8',X+cos(a)*r*1.5,Y+sin(a)*r*.55-r*.2,r*.07)}}}
/* MOONLINGS: one body plan per flavour, extra parts per tier, traits on top. */
function ling(X,Y,s,f,ti,m,t,o={}){const c=PAL[f].c,r=s*(1+ti*.16),bob=calm?0:abs(sin(t*4+f))*r*.12,y=Y-r-bob,sq=o.hop?.0:sin(t*4+f)*.04;x.save();if(!o.noShadow)shadow(X,Y+1,r*.95);if(ti===2)halo(c[1],X,y,r*2.4,.5);
  x.translate(X,y);x.scale((o.face||1)*(1+sq),1-sq);trBack(m,0,0,r,t);const w=sin(t*9)*.35;
  if(ti>0){if(f===1||f===6||f===9||f===4){for(const q of[-1,1]){x.save();x.scale(q,1);x.rotate(-w*.6);C(c[0]+'dd',r*1.15,-r*.35,r*.62,r*.34,-.5);if(ti>1)C(c[0]+'aa',r*1.05,r*.25,r*.45,r*.24,.3);x.restore()}}else{x.save();x.translate(-r*.8,r*.3);x.rotate(w*.7);C(c[2],-r*.45,-r*.1,r*.55,r*.26,.5);if(ti>1)C(c[1],-r*.8,-r*.38,r*.36,r*.26,.8);x.restore()}}
  C(c[2],-r*.42,r*.86,r*.26,r*.18);C(c[2],r*.42,r*.86,r*.26,r*.18);
  switch(f){
    case 0:C(c[2],-r*.4,-r*.95,r*.26,r*.5,-.35);C(c[2],r*.4,-r*.95,r*.26,r*.5,.35);C(c[0],-r*.4,-r*.92,r*.12,r*.32,-.35);C(c[0],r*.4,-r*.92,r*.12,r*.32,.35);break;
    case 1:P(c[1],-r*.6,-r*.6,0,-r*1.75,r*.6,-r*.6);break;
    case 2:P(c[0],-r*.7,-r*.5,-r*.75,-r*1.35,-r*.2,-r*.85,0,-r*1.6,r*.2,-r*.85,r*.75,-r*1.35,r*.7,-r*.5);break;
    case 3:for(let i=0;i<11;i++){const a=i*TAU/11;P(c[2],cos(a-.22)*r*.9,sin(a-.22)*r*.9,cos(a)*r*1.38,sin(a)*r*1.38,cos(a+.22)*r*.9,sin(a+.22)*r*.9)}break;
    case 4:{const k=sin(t*11)*.12;P(c[2],-r*.8,-r*.3,-r*.7,-r*1.2,-r*.25,-r*.8,r*k,-r*1.85,r*.3,-r*.8,r*.75,-r*1.25,r*.8,-r*.3);P(c[0],-r*.35,-r*.6,r*k,-r*1.35,r*.35,-r*.6);break}
    case 5:P(c[2],-r*.35,-r*.8,r*.05,-r*1.55,r*.45,-r*.75);P(c[2],r*.8,0,r*1.35,r*.3+w*r*.5,r*.75,r*.5);P(c[2],-r*.8,0,-r*1.35,r*.3+w*r*.5,-r*.75,r*.5);break;
    case 6:C(c[0],-r*.65,-r*.45,r*.5);C(c[0],r*.6,-r*.5,r*.48);C(c[0],0,-r*.8,r*.55);break;
    case 7:P(c[0],-r*.55,-r*.6,-r*.3,-r*1.6,0,-r*.75);P(c[2],r*.55,-r*.6,r*.3,-r*1.6,0,-r*.75);break;
    case 8:for(const q of[-1,1]){P(c[2],q*r*.3,-r*.7,q*r*.95,-r*1.15,q*r*.7,-r*1.25,q*r*1.15,-r*1.85,q*r*.45,-r*1.35,q*r*.65,-r*1.2,q*r*.1,-r*.85)}break;
    case 9:L(c[1],r*.12,0,-r*.8,r*.25,-r*1.4);star('#fff3a8',r*.28,-r*1.55,r*.34,t);break}
  x.save();x.beginPath();x.arc(0,0,r,0,TAU);x.clip();x.fillStyle=c[1];x.fillRect(-r,-r,r*2,r*2);C(c[0],0,r*.55,r*.72,r*.6);trSkin(m,0,0,r,t);x.globalAlpha=.16;C('#2b1450',r*.5,r*.75,r*.9,r*.5);x.globalAlpha=1;x.restore();
  if(ti===2){for(let i=-1;i<2;i++)star('#ffd83d',i*r*.42,-r*(1-abs(i)*.16),r*.2)}else if(ti===1)C('#fff',0,-r*.62,r*.12);
  if(blink(t,f)){L('#1d1843',r*.1,-r*.48,-r*.05,-r*.24,-r*.05);L('#1d1843',r*.1,r*.24,-r*.05,r*.48,-r*.05)}else eyeDots(0,-r*.06,r*.36,r*.15);
  C('#ff8a8a88',-r*.6,r*.22,r*.14,r*.09);C('#ff8a8a88',r*.6,r*.22,r*.14,r*.09);if(o.happy)C('#7a2b4a',0,r*.26,r*.16,r*.14);else{x.strokeStyle='#1d1843';x.lineWidth=r*.08;x.beginPath();x.arc(0,r*.12,r*.14,.3,2.84);x.stroke()}
  trFront(m,0,0,r,t);x.restore()}
/* PEOPLE */
const LOOK={hero:{b:'#ff7f6e',b2:'#d9554f',s:'#ffd3a8',hat:'cap',hc:'#5a7bff',h2:'#fff5dc'},pip:{b:'#e8b53a',b2:'#b98518',s:'#f0b98c',hat:'spike',hc:'#e2502f'},bram:{b:'#6d7f5a',b2:'#4f6040',s:'#e8b48a',hat:'brim',hc:'#4a3a2c',w:1.35,st:1},vesper:{b:'#6b48b8',b2:'#4b2c90',s:'#c98f68',hat:'ears',hc:'#57379f'},
  tansy:{b:'#46b08a',b2:'#2c8767',s:'#9a6242',hat:'bow',hc:'#2b1c1c',h2:'#ff86ba'},tock:{b:'#46b08a',b2:'#2c8767',s:'#9a6242',hat:'bow',hc:'#2b1c1c',h2:'#ffd24a'},marl:{b:'#a0603a',b2:'#784124',s:'#ffd9b5',hat:'gog',hc:'#c9b28a'},ollo:{b:'#b83b6a',b2:'#8a2349',s:'#ffcfae',hat:'top',hc:'#2c2550'}};
function folk(X,Y,k,o={}){const c=LOOK[k],w=(c.w||1)*(o.s||1),run=o.run||0,ph=o.ph||0,z=o.z||0,f=o.face||1,sw=o.swing,b=run?abs(sin(ph))*3:sin((o.t||0)*2.6)*1,flat=o.flat;shadow(X,Y+2,14*w*(1-z/140));x.save();x.translate(X,Y-z);
  if(flat){x.translate(0,-3);x.scale(1.35,.42)}if(o.tilt)x.rotate(o.tilt);const st=o.st||0;x.scale(w*f*(1+st),w*(1-st));
  const l=run?sin(ph)*6:0;R4('#2b2350',-8+l*.3,-9-Math.max(0,l)*.5,7,10,3);R4('#2b2350',1-l*.3,-9-Math.max(0,-l)*.5,7,10,3);x.translate(0,-b);
  const up=o.carry;if(!up){R4(c.b2,-14,-26+l*.5,6,14,3)}
  x.fillStyle=c.b;x.beginPath();x.moveTo(-10,-27);x.quadraticCurveTo(0,-32,10,-27);x.lineTo(13,-7);x.quadraticCurveTo(0,-3,-13,-7);x.closePath();x.fill();P(c.b2,3,-29,10,-27,13,-7,5,-5);
  if(up){R4(c.b,-14,-48,6,25,3);R4(c.b,8,-48,6,25,3);C(c.s,-11,-49,4);C(c.s,11,-49,4)}
  C(c.s,0,-37,12.5,12);const dz=o.dizzy;
  if(dz){for(const e of[-5,5]){L('#1d1843',2,e-2.5,-39.5,e+2.5,-34.5);L('#1d1843',2,e+2.5,-39.5,e-2.5,-34.5)}}else if(blink(o.t||0,w*3)){L('#1d1843',2,2-5,-36,2-1,-36);L('#1d1843',2,5,-36,9,-36)}else if(o.away){}else{const q=o.down?0:2.5;C('#1d1843',q-4,-36,2,2.5);C('#1d1843',q+5,-36,2,2.5)}
  if(o.brow){L('#1d1843',2,-5,-42,1,-40);L('#1d1843',2,10,-42,5,-40)}C('#ff7f6e66',-5,-31.5,2.6,1.8);C('#ff7f6e66',9,-31.5,2.6,1.8);if(o.open)C('#7a2b4a',2.5,-30,3,o.open*3);else if(!o.away)L('#1d1843',1.6,0,-30.5,4,-30);if(c.st){C('#efe6d5',-1,-31,5,2.6,.2);C('#efe6d5',7,-31,5,2.6,-.2)}
  const fl=o.flop||0;switch(c.hat){
    case'cap':x.fillStyle=c.hc;x.beginPath();x.moveTo(-13,-40);x.quadraticCurveTo(-12,-56,2,-56);x.quadraticCurveTo(-6-fl*8,-68-abs(fl)*2,-19-fl*9,-54+fl*4);x.quadraticCurveTo(-13,-52,-6,-52);x.lineTo(13,-40);x.closePath();x.fill();x.beginPath();x.arc(0,-42,13,3.3,6.1);x.fill();R4(c.h2,-14,-45,28,6,3);star('#ffd24a',-20-fl*9,-51+fl*4,6,o.t||0);break;
    case'spike':P(c.hc,-13,-38,-16,-50,-8,-46,-6,-57,0,-48,7,-57,8,-46,16,-49,13,-38);x.beginPath();x.arc(0,-39,12.8,3.2,6.2);x.fill();break;
    case'brim':C(c.hc,0,-45,19,4.5);R4(c.hc,-10,-58,20,14,5);R4('#c98d4f',-10,-49,20,4,0);break;
    case'ears':P(c.hc,-13,-42,-13,-60,-3,-48);P(c.hc,13,-42,13,-60,3,-48);x.fillStyle=c.hc;x.beginPath();x.arc(0,-39,13.6,2.7,6.7);x.lineTo(9,-41);x.quadraticCurveTo(0,-46,-9,-41);x.fill();break;
    case'bow':x.fillStyle=c.hc;x.beginPath();x.arc(0,-39,13,3,6.4);x.fill();C(c.hc,-12,-36,5,8);P(c.h2,0,-51,-10,-57,-10,-45);P(c.h2,0,-51,10,-57,10,-45);C(c.h2,0,-51,3);break;
    case'gog':x.fillStyle=c.hc;x.beginPath();x.arc(0,-40,13.2,3.1,6.3);x.fill();R4('#4a3a2c',-13,-45,26,4,1);C('#9fe8ff',-4,-44,5);C('#9fe8ff',6,-44,5);break;
    case'top':C(c.hc,0,-46,15,4);R4(c.hc,-9,-66,18,20,2);R4('#ffd24a',-9,-52,18,4,0);break}
  if(!up){x.save();x.translate(11,-21+(run?-l*.4:0));let a=.25;if(sw!==undefined&&sw<.26){const u=sw/.26;a=u<.35?lerp(-1.9,1.75,ease(u/.35)):lerp(1.75,.25,(u-.35)/.65)}x.rotate(a);if(o.tool!==undefined){R4('#8a5a34',-2.2,-30,4.5,36,2);R4(HAM[o.tool],-11,-39,22,13,4);R4('#0002',-11,-31,22,5,3);if(o.tool>4)C('#fff',-6,-35,2)}else if(k==='bram'){L('#c98d4f',4,0,6,0,-20)}R4(c.b2,-3.5,-6,7,13,3);C(c.s,0,6,4);x.restore()}else if(0);
  x.restore();if(dz)for(let i=0;i<3;i++){const a=(o.t||0)*6+i*2.1;star('#ffd24a',X+cos(a)*17,Y-z-(flat?18:56*w)+sin(a)*5,4.5,a)}}
function mount(X,Y,k,ph,z,t){if(!k)return;const y=Y-z;shadow(X,Y+3,22*(1-z/160));const b=abs(sin(ph))*2;x.save();x.translate(X,y-b);switch(k){
  case 1:C('#3f9a4d',-15,-2,9,6);C('#3f9a4d',15,-2,9,6);C('#5fc46a',0,-9,20,12);C('#b9f0a0',0,-4,13,7);C('#5fc46a',-9,-20,6);C('#5fc46a',9,-20,6);C('#fff',-9,-21,3.6);C('#fff',9,-21,3.6);C('#1d1843',-9,-20,2);C('#1d1843',9,-20,2);break;
  case 2:for(const q of[-10,10])R4('#6b5648',q-3+sin(ph+q)*3,-5,6,9,2);for(let i=0;i<9;i++)C(i%2?'#f3e8dc':'#fffaf2',-16+i*4,-13+(i%3)*4,9);C('#d9a58c',0,-1,8,6);C('#7a4a3a',-2.5,0,1.5);C('#7a4a3a',2.5,0,1.5);C('#1d1843',-7,-6,2);C('#1d1843',7,-6,2);break;
  case 3:for(const q of[-1,1]){L('#6f8a4a',5,q*8,-10,q*14+sin(ph+q)*5,-3,q*11+sin(ph+q)*7,4)}C('#7fae54',0,-13,18,11);C('#a3d070',-5,-17,8,5);C('#7fae54',0,-3,8,7);C('#1d1843',-3.5,-3,1.8);C('#1d1843',3.5,-3,1.8);break;
  case 4:for(const q of[-9,9])R4('#3a3f66',q-3+sin(ph+q)*4,-6,6,10,2);C('#6a74a8',0,-13,19,12);L('#ffe45a',4,-7,-12,-15,-20,-10,-25);L('#ffe45a',4,7,-12,15,-20,10,-25);C('#8d97c9',0,-3,9,8);C('#1d1843',-4,-4,1.9);C('#1d1843',4,-4,1.9);break;
  case 5:halo('#ffffff',0,-10,34,.5);C('#dfe8ff',-14,-8,11,8);C('#fff',0,-12,17,12);C('#dfe8ff',14,-8,11,8);C('#1d1843',-5,-7,2);C('#1d1843',5,-7,2);C('#ffb3b3',-9,-4,2.5,1.6);C('#ffb3b3',9,-4,2.5,1.6);break}x.restore()}
const MH=[0,15,17,17,19,15];
/* SPIRES: drawn from base to tip, so the same shape stands, leans and falls. */
function spire(bx,by,tx,ty,w,z,o={}){const c=PAL[z].c,dx=tx-bx,dy=ty-by,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy,ny=ux,st=o.stage||0,q=(a,b)=>[bx+ux*l*a+nx*w*b,by+uy*l*a+ny*w*b],poly=(col,...p)=>P(col,...p.flatMap(k=>q(k[0],k[1])));
  if(o.glow)halo(c[1],bx+dx*.45,by+dy*.45,l*.75,o.glow);
  const sgn=nx>0?1:-1; /* light always comes from the left */
  if(z===6){for(let i=0;i<5;i++){const a=i*.2,k=1-i*.13,off=(hash(i+w)-.5)*.3;const p=q(a+.1,off);x.save();x.translate(p[0],p[1]);x.rotate(Math.atan2(uy,ux)+1.57);C(c[2],2,2,w*k*1.02,l*.115);C(i%2?c[1]:c[0],0,0,w*k,l*.105);C('#fff',-w*k*.35,-l*.035,w*k*.35,l*.03);x.restore()}}
  else if(z===1){poly(c[1],[0,-1],[.8,-.8],[.96,-.4],[1,0],[.96,.4],[.8,.8],[0,1]);poly(sgn>0?c[2]:c[0],[0,.25],[.85,.25],[.96,.4],[.8,.8],[0,1]);poly(sgn>0?c[0]:c[2],[0,-1],[.8,-.8],[.96,-.4],[.85,-.35],[0,-.4]);for(let i=0;i<4;i++){const p=q(.18+i*.19,(i%2?.3:-.25));C('#fff6c8aa',p[0],p[1],w*.17)}}
  else{const tw=z===3?.35:z===8?.28:0,sh=z===4?.93:z===7?.62:.76,tipB=z===4?.45:0;
    if(z===2||z===5||z===9){poly(c[2],[0,-1.25],[.5,-1.1],[.62,-.8],[0,-.2]);poly(c[1],[0,.2],[.42,1.35],[.55,1],[.1,1.2])}
    const m=[[0,-1],[.3,-.95-tw],[.52,-.86+tw],[sh,-.8],[1,-tipB],[1,tipB],[sh,.78],[.52,.86+tw],[.3,.95-tw],[0,1]];poly(c[1],...m);
    poly(sgn>0?c[2]:c[0],[0,.12],[.52,.12+tw*.5],[1,tipB],[sh,.78],[.52,.86+tw],[.3,.95-tw],[0,1]);poly(sgn>0?c[0]:c[1],[0,-1],[.3,-.95-tw],[.52,-.86+tw],[sh,-.8],[.8,-.35],[0,-.45]);
    if(z===3)for(let i=0;i<4;i++){const a=.15+i*.2,s=i%2?1:-1;poly(c[2],[a,s*.8],[a+.08,s*1.6],[a+.12,s*.8])}
    if(z===5)for(let i=0;i<4;i++){const p=q(.2+i*.19,i%2?.75:-.7);C(c[0],p[0],p[1],w*.24);C(c[2],p[0],p[1],w*.1)}
    if(z===9)for(let i=0;i<5;i++){const p=q(.15+i*.16,hash(i*3+1)-.5);star('#fff',p[0],p[1],2.6+sin((o.t||0)*3+i)*1.2)}
    if(z===4){for(let i=1;i<4;i++){const a=q(i*.24,-.9),b=q(i*.24+.03,.9);L('#7a1f22',2,a[0],a[1],b[0],b[1])}}}
  if(st>0){const top=.2+st*.24,line=(a0,a1,b0,sd)=>{const p=[];for(let i=0;i<=5;i++){const k=q(lerp(a0,a1,i/5),b0+(i%2?.24:-.2)*(1+hash(i+sd)*.6));p.push(k[0],k[1])}L('#2a154acc',5.5,...p);L('#fff',2.4,...p)};line(.02,top,.05,w);if(st>1){const a=q(.22,-.1),b=q(.34,-.75),c2=q(.4,.15),d=q(.5,.72);L('#2a154acc',4.5,a[0],a[1],b[0],b[1]);L('#2a154acc',4.5,c2[0],c2[1],d[0],d[1]);L('#fff',2,a[0],a[1],b[0],b[1]);L('#fff',2,c2[0],c2[1],d[0],d[1])}if(st>2){const a=q(.6,0),b=q(.7,-.6),e=q(.1,.1),f=q(.18,.8);L('#2a154acc',4.5,a[0],a[1],b[0],b[1]);L('#2a154acc',4.5,e[0],e[1],f[0],f[1]);L('#fff',2,a[0],a[1],b[0],b[1]);L('#fff',2,e[0],e[1],f[0],f[1])}if(st>2)halo('#ffffff',bx+dx*.4,by+dy*.4,w*2,.35+.2*sin((o.t||0)*12))}
  if(o.shell){x.globalAlpha=.55;poly('#eaffff',[-.04,-1.35],[.4,-1.25],[.85,-1],[1.07,0],[.85,1],[.4,1.25],[-.04,1.35]);x.globalAlpha=1;const a=q(.2,-.8),b=q(.7,-.6);L('#fff',4,a[0],a[1],b[0],b[1])}
  if(o.tr){const p=q(1.02,0);for(let i=0,n=0;i<8;i++)if(o.tr>>i&1){const a=(o.t||0)*1.6+n*2.1;star(TRAITS[i].c,p[0]+cos(a)*w*.9,p[1]+sin(a)*w*.4,7,a);n++}}}
function base(X,Y,r,z,k){const p=PAL[z];shadow(X+4,Y+3,r*1.45,r*.55);C(p.d,X,Y+1,r*1.2,r*.46);for(let i=0;i<5;i++){const a=.35+i*.62;C(i%2?p.g2:p.c[2],X+cos(a)*r*1.1,Y+sin(a)*r*.42,r*.26,r*.18)}}
function keeper(K,t,px,py,z,wind,dmg){const c=PAL[z].c,X0=K.x+(K.shake>0&&!calm?sin(t*70)*3:0),y=K.y,b=calm?0:sin(t*1.7)*3,st=K.stage||0,p=PAL[z];shadow(X0,y+12,92,30,.34);
  for(const q of[-1,1]){const lost=q<0?st>=2:st>=3,ax=X0+q*78,ay=y-62-wind*70+b;if(!lost){L(c[2],24,X0+q*48,y-78,ax,ay);C(c[1],ax,ay+4,24,22);C(c[0],ax-6,ay-4,11,9);C(c[2],ax+8,ay+13,9,6)}}
  P(c[2],X0-66,y+14,X0-74,y-60,X0-52,y-128+b,X0,y-150+b,X0+52,y-128+b,X0+74,y-60,X0+66,y+14);P(c[1],X0-62,y+12,X0-66,y-62,X0-46,y-122+b,X0-2,y-140+b,X0+30,y-118+b,X0+36,y-50,X0+28,y+14);P(c[0],X0-60,y-30,X0-60,y-66,X0-42,y-116+b,X0-8,y-130+b,X0-34,y-86+b);
  if(st<1){P(c[2],X0-46,y-122+b,X0-54,y-176+b,X0-14,y-138+b);P(c[0],X0-46,y-122+b,X0-54,y-176+b,X0-32,y-130+b)}if(st<4){P(c[1],X0-16,y-138+b,X0+4,y-(st>2?150:196)+b,X0+22,y-134+b);P(c[2],X0+16,y-136+b,X0+48,y-(st>1?146:172)+b,X0+50,y-120+b)}
  glyph(z,X0-2,y-22,17,c[0],c[2]);
  for(let i=0;i<st*3;i++){const a=hash(i+3)*100-50,h=hash(i*7)*110+10;L('#ffffffdd',3,X0+a,y-h+b,X0+a+hash(i)*22-11,y-h+16+b,X0+a+hash(i*2)*22-11,y-h+28+b)}
  const lx=clamp((px-X0)/40,-4,4),ly=clamp((py-y+60)/40,-3,4),ey=y-84+b;
  if(dmg>0){for(const q of[-22,20]){L('#1d1843',5,X0+q-8,ey-6,X0+q+7,ey,X0+q-8,ey+6)}}else for(const q of[-22,20]){C('#fff8e0',X0+q,ey,13,14);C('#1d1843',X0+q+lx,ey+ly,6.5,7.5);C('#fff',X0+q+lx+2,ey+ly-3,2.2);const an=wind>.1||st>1?5:0;L('#1d1843',5,X0+q-13,ey-15+(q<0?-an:an),X0+q+12,ey-15+(q<0?an:-an))}
  if(wind>.1||dmg>0){C('#3a1238',X0-1,y-52+b,16,11);P('#fff8e0',X0-11,y-60+b,X0-7,y-52+b,X0-3,y-61+b);P('#fff8e0',X0+3,y-61+b,X0+7,y-52+b,X0+10,y-60+b)}else L('#1d1843',4,X0-13,y-54+b,X0-4,y-51+b,X0+6,y-53+b,X0+13,y-56+b)}
/* ground: one tile per place, painted once and repeated */
const tiles={};let tileS=0;
function tile(z,k,sc){if(tileS!==sc){for(const q in tiles)delete tiles[q];tileS=sc}const id=z+k;if(tiles[id])return tiles[id];const g=document.createElement('canvas');g.width=Math.ceil(400*sc);g.height=Math.ceil(400*sc);const o=x;x=g.getContext('2d');x.scale(g.width/400,g.height/400);const p=PAL[Math.min(z,9)];
  const wrap=(X,Y,f)=>{for(const d of[-400,0,400])if(Y+d>-70&&Y+d<470)f(X,Y+d)};let h=z*50+(k==='r'?900:0);const n=()=>hash(++h);
  if(k==='y'){x.fillStyle='#2b3f6b';x.fillRect(0,0,400,400);for(let i=0;i<26;i++)wrap(n()*400,n()*400,(X,Y)=>C(i%2?'#31487a':'#273a63',X,Y,30+hash(i)*34,18+hash(i+9)*16));for(let i=0;i<40;i++)wrap(n()*400,n()*400,(X,Y)=>{L('#4d6aa3',2.4,X,Y,X-3,Y-7);L('#4d6aa3',2.4,X+3,Y,X+5,Y-6)});for(let i=0;i<14;i++)wrap(n()*400,n()*400,(X,Y)=>{const c=['#ffd9f0','#fff3b8','#bfe6ff'][i%3];for(let j=0;j<4;j++)C(c,X+cos(j*1.57)*3,Y+sin(j*1.57)*3,2.4);C('#ffb74a',X,Y,1.8)})}
  else{x.fillStyle=p.g;x.fillRect(0,0,400,400);for(let i=0;i<22;i++)wrap(n()*400,n()*400,(X,Y)=>C(p.g2,X,Y,26+hash(i)*40,16+hash(i+4)*20));
    if(k==='r'){x.fillStyle=p.r2;x.beginPath();x.moveTo(20,0);for(let i=0;i<=8;i++)x.lineTo(16+sin(i*TAU/8)*6,i*50);for(let i=8;i>=0;i--)x.lineTo(384+sin(i*TAU/8+2)*6,i*50);x.fill();x.fillStyle=p.road;x.beginPath();for(let i=0;i<=8;i++)x.lineTo(25+sin(i*TAU/8)*6,i*50);for(let i=8;i>=0;i--)x.lineTo(375+sin(i*TAU/8+2)*6,i*50);x.fill();for(let i=0;i<26;i++)wrap(45+n()*310,n()*400,(X,Y)=>C(p.r2,X,Y,4+hash(i)*9,3+hash(i)*4));for(let i=0;i<2;i++)wrap(200,100+i*200,(X,Y)=>L(p.r2,7,X-26,Y-9,X,Y+9,X+26,Y-9))}
    const N=k==='r'?14:34;for(let i=0;i<N;i++){const X0=k==='r'?(i%2?n()*14:386+n()*14):n()*400;wrap(X0,n()*400,(X,Y)=>{switch(z){
      case 0:if(i%3)glyph(0,X,Y,5,i%2?'#56b98a':'#4aa87b');else{C('#fff6d8',X,Y,3);C('#ffd24a',X,Y,1.4)}break;case 1:C(i%2?'#c9863f':'#8f5626',X,Y,6,4);if(i%5===0)glyph(1,X,Y-5,5,'#ffc244');break;
      case 2:if(i%3)C('#d8f0fa',X,Y,8,4);else glyph(2,X,Y,5,'#ffffffbb');break;case 3:L('#7a5fa0',3,X,Y,X+8,Y-7,X+15,Y-3);if(i%3===0)C('#ff86ba',X+8,Y-8,3);break;
      case 4:L(i%3?'#3d1d27':'#ff7a3c',2.5,X-9,Y,X-2,Y+4,X+3,Y-2,X+10,Y+2);break;case 5:x.strokeStyle='#4fb3c4';x.lineWidth=2.5;x.beginPath();x.arc(X,Y,8,3.5,5.9);x.stroke();if(i%5===0)star('#ffb38a',X+12,Y,6,1);break;
      case 6:L('#9db8d3',3,X-10,Y,X+10,Y-2);if(i%4===0)C('#e9f1f8',X,Y,7,4);break;case 7:P('#4d4588',X,Y-7,X+4,Y,X,Y+7,X-4,Y);break;
      case 8:C('#28324d',X,Y,10,4);if(i%5===0)glyph(8,X,Y-3,6,'#ffe45a88');break;case 9:star(i%4?'#3d3c78':'#a6b9ff',X,Y,i%4?3:4);break}})}}
  x=o;return tiles[id]=g}
function ground(z,k,y0,y1,sc){const g=tile(z,k,sc);x.save();x.beginPath();x.rect(0,y0,400,y1-y0);x.clip();for(let y=Math.floor(y0/400)*400;y<y1;y+=400)x.drawImage(g,0,y,400,400.6);x.restore()}
/* SOUND */
let AC=null,out=null,nb=null;
function wake(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();out=AC.createGain();out.gain.value=M.mute?0:.55;out.connect(cp);cp.connect(AC.destination);nb=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function tone(f,d=.12,ty='sine',v=.2,to=0,w=0){if(!AC||M.mute)return;try{const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03)}catch(e){}}
function noise(d=.1,v=.2,f=1200,q=1,to=0,w=0){if(!AC||M.mute)return;try{const t=AC.currentTime+w,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.1,d+.02)}catch(e){}}
const PENT=[0,2,4,7,9],note=(n,b=392)=>b*Math.pow(2,(PENT[((n%5)+5)%5]+12*Math.floor(n/5))/12),chord=(b,n,gap,v=.14,ty='triangle')=>{for(let i=0;i<n;i++)tone(note(b+i),.35,ty,v,0,i*gap)};
const SFX={hit(q,c){noise(.07,q==='weak'?.1:.3,q==='weak'?500:1700,.8);tone(q==='weak'?120:170,.09,'triangle',.35,70);if(q==='perfect'){const n=Math.min(c,19);tone(note(n),.28,'sine',.24);tone(note(n)*2,.2,'triangle',.09)}else if(q!=='weak')tone(note(Math.min(c,19),196),.12,'triangle',.12)},
  crack(){noise(.22,.35,2600,.7,500);tone(880,.1,'square',.05,220)},timber(){tone(140,.5,'sawtooth',.09,60);noise(.45,.14,300,1.5,900)},land(n){noise(.4,.5,220,.6,70);tone(75,.35,'sine',.5,34);chord(4+n*2,4,.045,.15,'sine')},
  grab(n){tone(note(n+3),.16,'triangle',.22);tone(note(n+5),.2,'sine',.16,0,.06)},hop(){tone(330,.16,'sine',.16,660)},bump(){tone(210,.25,'sawtooth',.17,70);noise(.16,.3,420,1)},fool(){[0,2,4,7].forEach((n,i)=>tone(note(5+n),.14,'square',.06,0,i*.055))},shard(i){tone(note(7+i%6),.09,'sine',.1)},
  feed(i){tone(note(i),.2,'sine',.25,note(i)*1.5);tone(150,.09,'triangle',.25,90,.05)},up(){chord(3,4,.06)},buy(){tone(note(4),.1,'triangle',.2);tone(note(7),.24,'triangle',.2,0,.07)},no(){tone(170,.12,'triangle',.14,130)},tap(){tone(520,.05,'sine',.09)},
  big(t){[[3,5,.09],[3,8,.075],[0,14,.07]][t].reduce((a,b,i,q)=>i?a:chord(q[0],q[1],q[2],.16),0);if(t>1){tone(98,1.4,'triangle',.3);chord(10,6,.12,.09,'sine')}},fog(){noise(1.1,.3,300,.8,120);tone(190,1,'sine',.18,70)},zap(){noise(.16,.25,3800,1,900);tone(1300,.12,'square',.05,300)},slam(){tone(66,.4,'sine',.6,30);noise(.3,.45,170,.7)},warn(){tone(620,.09,'square',.05);tone(620,.09,'square',.05,0,.14)},splash(){noise(.25,.2,900,.6,300)}};
/* STATE */
const KEY='moon-crumbs-save';let M;try{M=sane(JSON.parse(localStorage.getItem(KEY)))}catch(e){M=newMeta()}
let noSave=false;function save(){if(noSave)return;M.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}}
while(M.goals.length<3)newGoal(M);
let R=null,scene='home',W=Page.innerWidth,H=Page.innerHeight,sc=1,vh=800,cam=0,camX=0,clock=0,last=0,acc=0,stop=0,shake=0,zoom=0,flash=0,flashC='#fff',wipe=0,wipeTo=null,shown=M.sh,moonShow={lv:M.moon.lv,xp:M.moon.xp},moonSq=0,mouth=0,yard=0,paused=false,endT=0,endRes=null,keyed=false;
let ptr=null,keys={},want={},pend=null,steps=0,flop=0,swingT=9,queue=[],cur=null,fed=[],bub=[],hintN=0,shardI=0,ready={},reveal=null,fin=null,trail=[];
const bits=[],floats=[],rings=[],MAXB=calm?90:230;
/* words for the thing in the player's hand */
let mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;const tp=(a,b)=>mouse?b:a,onward=()=>tp('Tap to go on','Click to go on'),pl=(n,w)=>{const t=typeof n==='string'?n:fmt(n);return t+' '+w+(t==='1'?'':'s')};
const fmt=n=>{n=Math.floor(n);if(n<1e4)return n<1000?''+n:n.toLocaleString('en-US');const u=['K','M','B','T','Q'];let i=-1;while(n>=1000&&i<4){n/=1000;i++}return(n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n))+u[i]};
function bit(X,Y,vx,vy,o){if(bits.length>=MAXB)bits.shift();bits.push(Object.assign({x:X,y:Y,vx,vy,t:.6,m:.6,r:4,c:'#fff',g:0,k:0,a:Math.random()*6,s:(Math.random()-.5)*14},o))}
function burst(X,Y,n,cols,v,o={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.9),t=.35+Math.random()*.55;bit(X,Y,cos(a)*q,sin(a)*q*.8-(o.up||0),Object.assign({t,m:t,r:2.5+Math.random()*4.5,c:cols[i%cols.length],g:o.up?420:60,k:i%3?1:0},o.p))}}
function float(s,X,Y,z=18,c='#fff5dc',t=.9){if(floats.length>16)floats.shift();const w=Math.min(190,s.length*z*.31+8);floats.push({s,x:clamp(X,w,400-w),y:Y,z,c,t,m:t})}
function ringFx(X,Y,r,c,w=5,t=.4){rings.push({x:X,y:Y,r,c,w,t,m:t})}
const jolt=(s,z=0)=>{if(calm)return;shake=Math.max(shake,s);zoom=Math.max(zoom,z)};
/* If a phone struggles for a few seconds, the picture gets a little softer instead of slower. */
let sharp=2,slow=0;function size(){W=Page.innerWidth;H=Page.innerHeight;const cw=Math.min(W,Math.round(H*.62)),r=Math.min(devicePixelRatio||1,sharp);stage.style.width=cw+'px';cv.width=Math.round(cw*r);cv.height=Math.round(H*r);sc=cv.width/400;vh=cv.height/sc;sides(cw)}
/* On a wide screen the space beside the game is a quiet night landscape, painted once. */
function sides(cw){const c=$('side'),wide=W-cw>160;c.hidden=!wide;document.body.classList.toggle('wide',wide);if(!wide)return;c.width=W;c.height=H;const o=x;x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d0b26');g.addColorStop(.7,'#231d56');g.addColorStop(1,'#33296f');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<150;i++){x.globalAlpha=.25+hash(i+5)*.5;const X0=hash(i)*W,Y=hash(i+400)*H*.75;if(i%17===0)star('#fff3a8',X0,Y,5,i);else C('#fff',X0,Y,.7+hash(i+9)*1.2)}x.globalAlpha=1;
  for(let k=0;k<3;k++){const col=['#2a2362','#211b50','#18143d'][k],b=H*(.76+k*.08);x.fillStyle=col;x.beginPath();x.moveTo(0,H);for(let i=0;i<=40;i++)x.lineTo(i/40*W,b+sin(i*.45+k*2.1)*H*.035+sin(i*.17+k)*H*.03);x.lineTo(W,H);x.fill();const n=Math.round(W/95);for(let i=0;i<n;i++){const X0=(i+hash(i+k*30))*W/n,Y=b+sin(X0/W*40*.45+k*2.1)*H*.035+sin(X0/W*40*.17+k)*H*.03+6,h=H*(.05+hash(i*3+k)*.07)*(1+k*.3),w=h*.17;P(col,X0-w,Y,X0-w*.8,Y-h*.75,X0,Y-h,X0+w*.8,Y-h*.75,X0+w,Y);x.globalAlpha=.13;P('#a6b9ff',X0-w,Y,X0-w*.8,Y-h*.75,X0,Y-h,X0-w*.1,Y-h*.6,X0-w*.2,Y);x.globalAlpha=1}}x=o}
size();
/* HINTS: one short line at a time */
let hintS='';function hint(s,sub){$('hint').style.top=scene==='home'?'calc(126px + var(--page-top))':'';const k=s?s+(sub||''):'';if(k===hintS)return;hintS=k;$('hint').hidden=!s;if(s){$('hintt').textContent=s;if(sub){const e=document.createElement('small');e.textContent=sub;$('hintt').append(e)}}}
let bannerT=0,banner=null;function say(s,sub,t=2.4){banner=[s,sub];bannerT=t}
/* RUNS */
function go(z,kind){wake();closeSheet();$('dock').hidden=true;hideCard();queue=[];cur=null;wipeTo=()=>{R=startRun(M,z,kind);scene='run';$('dock').hidden=true;document.activeElement&&document.activeElement.blur();paused=false;stop=0;endRes=null;keyed=false;bits.length=floats.length=rings.length=0;ptr=null;want={};pend=null;endT=0;fed=[];trail=[];cam=R.p.y-vh*.62;$('moonbar').hidden=true;save();
    if(R.event)say(EVENTS[R.event].n,EVENTS[R.event].d,3.6);else if(kind==='keeper')say(KEEPERS[z],z===9?'It ate the old moon. Your moon will help.':'Strike to the beat. Step out of the marked circles.',3.4);else if(!R.tut)say(ZONES[z].n,ZONES[z].tip,3.2)};
  wipe=calm?.01:.001;SFX.hop();tone(200,.35,'sine',.12,500)}
function backHome(o){wipeTo=()=>{R.home=0;toHome(null);cam=yard;play(o)};wipe=.001}
function toHome(res){scene='home';yard=R?R.home:0;R&&(R.road=[]);hint('');$('fog').hidden=true;$('moonbar').hidden=false;res&&play(res)}
function finishRun(){const won=R.mode==='won',lv0=M.moon.lv,xp0=M.moon.xp;moonShow={lv:lv0,xp:xp0};const lost=R.mode==='lost',left=R.sp[0]&&R.kind==='keeper'?Math.ceil(100*R.sp[0].hp/R.sp[0].max):0,res=won?winKeeper(M,R):finish(M,R);res.lost=lost;res.left=left;res.z=R.z;save();return res}
/* HOME PLAYBACK: feeds first, then each thing worth celebrating. A tap always skips ahead. */
function play(o){queue=[];const m=o.n;
  if(o.lost)queue.push({k:'card',h:o.kind==='keeper'?KEEPERS[o.z]+' is still standing':'The fog got there first',p:o.kind==='keeper'?`Only ${o.left}% left to crack. You kept ${pl(o.chips,'shard')}.`:`You still kept ${pl(o.chips,'shard')}. Leave when the fog count gets low.`,tag:o.kind==='keeper'?(power(M)<zonePower(o.z)*2?'More might would help here':o.left<=12?'So close':'Perfect hits do more than double'):'',btn:1});
  o.feeds.forEach((f,i)=>queue.push({k:'feed',f,i,n:o.feeds.length,last:i===o.feeds.length-1,o}));
  if(o.stage)queue.push({k:'stage',s:o.stage});for(let i=0;i<8;i++)if(o.newTr>>i&1)queue.push({k:'trait',i});
  const bs=o.births.slice().sort((a,b)=>a.t-b.t);bs.forEach(b=>queue.push({k:'birth',b}));
  o.badges.forEach(b=>queue.push({k:'badge',b}));if(o.goals.length)queue.push({k:'goals',g:o.goals});if(o.opened!==undefined)queue.push({k:'open',z:o.opened});if(o.finale)queue.push({k:'finale'});next()}
function next(){cur=queue.shift()||null;reveal=null;hideCard();if(!cur){moonShow={lv:M.moon.lv,xp:M.moon.xp};dock();return}cur.t=0;$('dock').hidden=true;const q=cur,cx=200,my=yard+moonY();
  switch(q.k){
    case'card':card(q.tag,q.h,q.p,onward());q.d=9;break;
    case'feed':q.d=q.last?.75:Math.max(.2,.4-q.i*.035);q.x0=q.i?200+(q.i%2?-30:30):hx();q.y0=yard+hy()-52;break;
    case'stage':card('Your moon has grown',STAGES[q.s],['','It can look around now, and it likes what it sees.','A soft light reaches the garden fence.','Tiny stones have started to circle it.','Beams of light, even at midday.','Round, bright and very full.'][q.s],onward());q.d=6;SFX.big(2);jolt(.3);burst(cx,my,60,['#fff3b8','#ffd24a','#fff'],260);ringFx(cx,my,190,'#fff3b8',12,.8);break;
    case'trait':card('New on your moon',TRAITS[q.i].n,TRAITS[q.i].d+'. It stays for good, and the next moonling gets it too.',onward());q.d=4;SFX.big(1);burst(cx,my,36,[TRAITS[q.i].c,'#fff'],220);ringFx(cx,my,150,TRAITS[q.i].c,9,.7);break;
    case'birth':{const b=q.b;reveal={b,t:0};q.d=b.isNew?[2.6,4,8][b.t]:1.6;q.wait=[.35,.7,1.3][b.t];if(!b.isNew)q.wait=.25;tone(180,q.wait,'sine',.15,500);break}
    case'badge':card('New badge',BADGES[q.b.i][0],BADGES[q.b.i][1]+'. +'+pl(q.b.v,'shard')+'.',onward(),0,pic(112,84,()=>{halo('#ffd24a',56,42,56,.75);for(let i=0;i<12;i++){const a=i*TAU/12;P('#ffe9a055',56+cos(a-.09)*30,42+sin(a-.09)*30,56+cos(a)*46,42+sin(a)*46,56+cos(a+.09)*30,42+sin(a+.09)*30)}P('#ff8370',40,58,50,62,44,83,36,76,28,79);P('#d9554f',72,58,62,62,68,83,76,76,84,79);C('#d99a12',56,43,29);C('#ffd24a',56,40,28);C('#ffe9a0',56,40,22);C('#ffd24a',56,41,21);star('#fff8e2',56,41,15)}));q.d=4;SFX.up();burst(200,yard+moonY(),16,['#ffd24a','#fff'],170);break;
    case'goals':card('Goal done',q.g.map(g=>g.t).join(' and '),'+'+pl(q.g.reduce((a,g)=>a+g.v,0),'shard'),onward());q.d=2.6;SFX.fool();burst(60,cam+40,18,['#7fe9ff','#fff'],160);break;
    case'open':card('A new place opens',ZONES[q.z].n,ZONES[q.z].tip,onward());q.d=6;SFX.big(2);M.sel=q.z;break;
    case'finale':q.d=1e9;startFinale();break}
  save()}
const moonY=()=>Math.max(185,(vh-190/(400/stage.clientWidth*1)*.0-dockH()+Page.top*400/(stage.clientWidth||400))*.5+22),dockH=()=>(232+Page.low)*400/stage.clientWidth,hx=()=>92,hy=()=>moonY()+moonR(M.moon.lv)*.6+52;
function stepHome(dt){if(!cur)return;cur.t+=dt;const q=cur;if(q.k==='feed'){mouth=1;if(q.t>=q.d*(q.last?.6:1)&&!q.done){q.done=1;const f=q.f;moonSq=.16;mouth=0;SFX.feed(q.i);const c=PAL[f.c.f].c,my=yard+moonY();burst(200,my,8+f.c.sz*10,[c[0],c[1],'#fff'],150+f.c.sz*60);float('+'+fmt(f.v),200+(q.i%2?40:-40),my-moonR(M.moon.lv)-14,20+f.c.sz*5,'#ffe9a0',1.1);jolt(.06+f.c.sz*.07);moonShow.xp+=f.v/glow(M);while(moonShow.xp>=need(moonShow.lv)&&moonShow.lv<M.moon.lv){moonShow.xp-=need(moonShow.lv);moonShow.lv++;SFX.up();ringFx(200,my,130,'#ffd24a',8,.6);float('Level '+moonShow.lv,200,my+20,30,'#ffd24a',1.3)}
      if(q.last&&q.o.mul>1.01){float('Haul of '+q.n+'  ×'+q.o.mul.toFixed(2),200,my+moonR(M.moon.lv)+44,21,'#9ff5cf',1.6)}}}
  if(q.k==='birth'&&!q.done&&q.t>q.wait){q.done=1;const b=q.b,rx=200,ry=yard+moonY();SFX.big(b.isNew?b.t:0);reveal.go=0;burst(rx,ry,[14,34,90][b.t],[PAL[b.f].c[0],PAL[b.f].c[1],'#ffd24a'],[150,230,330][b.t]);ringFx(rx,ry,[90,150,260][b.t],PAL[b.f].c[1],10,.7);jolt([.06,.16,.4][b.t],[0,.02,.05][b.t]);
    const tr=TRAITS.filter((_,i)=>b.tr>>i&1).map(t=>t.n).join(', ');card(TIERS[b.t]+(b.isNew?' moonling':' moonling, star '+b.s),LINGS[b.f][b.t]+(b.isNew?'':' grew a star'),(tr?tr+'. ':'')+'Digs up '+rate(b.rate)+'.',onward(),b.t)}
  if(reveal&&reveal.go!==undefined)reveal.go+=dt;if(q.t>q.d)next()}
const rate=v=>v<1?pl(v*60<10?(v*60).toFixed(1).replace('.0',''):fmt(v*60),'shard')+' a minute':pl(v,'shard')+' a second';
function card(tag,h,p,more,tier,art){const c=$('card');c.hidden=false;c.innerHTML='';c.style.background=tier===2?'#5a2f86':tier===1?'#23427c':'';const add=(n,t,k)=>{if(!t)return;const e=document.createElement(n);e.textContent=t;if(k)e.className=k;c.append(e)};if(art){const w=el('div','art');w.append(art);c.append(w)}add('div',tag,'tag');add('h2',h);add('p',p);add('div',more,'more')}
function hideCard(){$('card').hidden=true}
/* DOCK */
const kp=(z)=>power(M)/zonePower(z)/(z===0?.62:1)/(z===9?1.35:1),kword=r=>r<1.5?'Too strong for now':r<2.5?'A close fight':'You are ready';
const afford=()=>Object.keys(UPS).some(k=>M.up[k]<UPS[k].max&&M.sh>=upCost(M,k)),afGear=()=>M.tools<10&&M.tools<=M.zone+1&&M.sh>=toolCost(M.tools)||MOUNTS.some((m,i)=>!M.mounts.includes(i)&&m.z<=M.zone&&M.sh>=m.c);
function dock(){if(scene!=='home'||cur||fin)return;$('dock').hidden=!$('sheet').hidden;const z=M.sel;$('zn').textContent=(z+1)+'. '+ZONES[z].n;const r=power(M)/zonePower(z);$('zt').textContent=z===M.zone&&r<.75?'Tough spires here. More might will help.':ZONES[z].tip;$('prev').disabled=z===0;$('next').disabled=z>=Math.min(9,M.zone+1);const lock=z>M.zone;$('go').disabled=lock;$('go').style.opacity=lock?.45:'';$('go').textContent=lock?'Not open yet':M.stats.runs<2?'Go again':'Go topple';if(lock)$('zt').textContent='Beat '+KEEPERS[z-1]+' to open it.';
  const k=$('keep');k.hidden=M.stats.runs<2||lock;const beat=z<M.zone||(z===9&&M.fin);k.innerHTML='';k.append(beat?'Rematch':z===9?'Face The Hush':'Keeper fight');const s=document.createElement('small');s.textContent=beat?KEEPERS[z]:kword(kp(z));k.append(s);k.classList.toggle('nudge',!beat&&kp(z)>=2.5);
  const q=(s,b)=>document.querySelector('.tabs [data-s='+s+']').classList.toggle(b[0],b[1]);q('up',['dot',afford()]);q('gear',['dot',afGear()]);q('up',['nudge',afford()&&M.up.might<2]);if(afford()&&M.up.might<1)hint('Spend your shards on might','Then go again and hit harder')}
$('prev').onclick=()=>{SFX.tap();M.sel=Math.max(0,M.sel-1);dock()};$('next').onclick=()=>{SFX.tap();M.sel=Math.min(9,M.zone+1,M.sel+1);dock()};
$('go').onclick=()=>M.sel<=M.zone&&go(M.sel,'grove');$('keep').onclick=()=>go(M.sel,'keeper');
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{wake();SFX.tap();openSheet(b.dataset.s)});
/* SHEETS */
let sheet=null,bookTab=0,wasP=false;const fade=()=>{const b=$('body');$('sheet').classList.toggle('end',b.scrollTop+b.clientHeight>=b.scrollHeight-6)};$('body').addEventListener('scroll',fade,{passive:true});const el=(n,k,t)=>{const e=document.createElement(n);if(k)e.className=k;if(t!==undefined)e.textContent=t;return e};
function openSheet(k){sheet=k;$('sheet').hidden=false;$('dock').hidden=true;hint('');$('stitle').textContent={up:'Upgrades',gear:'Gear',book:'Book',goals:'Goals',menu:'Menu'}[k];$('body').scrollTop=0;fill()}
function closeSheet(){if($('sheet').hidden)return;$('sheet').hidden=true;sheet=null;if(scene==='run'){paused=false;return}dock()}
$('close').onclick=()=>{SFX.tap();closeSheet()};
function pic(w,h,f){const c=document.createElement('canvas'),r=Math.min(devicePixelRatio||1,2);c.width=w*r;c.height=h*r;c.style.width=w+'px';c.style.height=h+'px';const o=x;x=c.getContext('2d');x.scale(r,r);f();x=o;return c}
function item(name,desc,btn,cls,fn,art,on){const d=el('div','it'+(on?' on':'')),b=el('div');if(art)d.append(art);b.append(el('h3','',name),el('p','',desc));d.append(b);if(btn){const q=el('button','cost '+(cls||''),btn);q.onclick=fn;d.append(q)}return d}
function bought(){SFX.buy();save();fill();const s=$('sh');s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');ringFx(hx(),yard+hy()-20,60,'#6fe3b4',7,.5);burst(hx(),yard+hy()-20,16,['#6fe3b4','#fff'],150)}
function fill(){const B=$('body'),top=B.scrollTop;B.innerHTML='';
  if(sheet==='up'){const eff={might:()=>`Your might is ${fmt(power(M)*10)}. Next: ${fmt(power(M)*10*T.mightMul)}`,satchel:()=>`Carry ${cap(M)} crumbs`,topple:()=>`Falls deal ${70+M.up.topple*8}% of a spire`,lamp:()=>`Fog waits ${T.fogWait+M.up.lamp*2.5} seconds`,boots:()=>`${Math.round(M.up.boots*5.5)}% faster`,luck:()=>`Traits on ${Math.round(traitP(M,0)*100)}% of front spires, ${Math.round(traitP(M,4)*100)}% of back ones`,kind:()=>`Moonlings dig ${M.up.kind*20}% more`};
    for(const k in UPS){const mx=M.up[k]>=UPS[k].max,c=upCost(M,k);B.append(item(UPS[k].n+(M.up[k]?' '+M.up[k]:''),UPS[k].d+'. '+eff[k]()+'.',mx?'Full':fmt(c),mx?'is':M.sh>=c?'':'no',()=>{if(buy(M,k))bought();else SFX.no()}))}}
  if(sheet==='gear'){B.append(el('p','note','Every hammer you own adds 35% might. The one you hold also does its trick.'));for(let i=Math.min(9,M.tools);i>=0;i--){const own=i<M.tools,lock=i>M.zone+1,c=toolCost(i),art=pic(44,44,()=>{x.translate(22,24);x.rotate(.6);R4('#8a5a34',-3,-10,6,30,3);R4(HAM[i],-15,-19,30,16,5);R4('#0002',-15,-10,30,7,4)});B.append(item(TOOLS[i].n,TOOLS[i].p,own?(M.tool===i?'Holding':'Hold'):lock?'Later':fmt(c),own?(M.tool===i?'is':'use'):lock||M.sh<c?'no':'',()=>{if(own){M.tool=i;bought()}else if(buyTool(M))bought();else SFX.no()},art,M.tool===i))}
    B.append(el('p','note','A mount carries you on the road home.'));MOUNTS.forEach((m,i)=>{const own=M.mounts.includes(i),lock=m.z>M.zone;B.append(item(m.n,lock?'Opens at '+ZONES[m.z].n:m.p,own?(M.mount===i?'Riding':i?'Ride':'Walk'):lock?'Later':fmt(m.c),own?(M.mount===i?'is':'use'):lock||M.sh<m.c?'no':'',()=>{if(own){M.mount=i;bought()}else if(buyMount(M,i))bought();else SFX.no()},pic(48,44,()=>{if(i){x.translate(24,33);mount(0,0,i,0,0,0)}else{C('#ff7f6e',15,30,9,5);C('#ff7f6e',33,30,9,5);C('#d9554f',13,28,5,3);C('#d9554f',31,28,5,3)}}),M.mount===i))})}
  if(sheet==='goals'){B.append(el('p','note','Goals finish by themselves when you get home. Every two to four trips, something unusual happens out there.'));for(const g of M.goals){const d=item(GOALS[g.k].t(g.n),Math.floor(g.p)+' of '+g.n+'. Pays '+pl(goalPay(M,g),'shard')+'.');const b=el('div','bar'),i=el('b');i.style.width=100*g.p/g.n+'%';b.append(i);d.firstChild.append(b);B.append(d)}
    const z=M.zone,done=z===9&&M.fin;B.append(item(done?'Raise a new moon':z===9?'Quiet The Hush':'Beat '+KEEPERS[z],done?'Start again under a brighter sky: everything is worth 60% more. Your book and badges stay.':z===9?'Then your moon can go home.':'It opens '+ZONES[z+1].n+'.',done?'Begin':'',done?'use':'',askMoon));
    const s=M.stats;B.append(el('p','note',`So far: ${pl(s.runs,'trip')}, ${pl(s.topple,'spire')}, best fall ${s.chain}, best combo ${s.combo}, best haul ${s.haul}, ${pl(s.outfox,'rival')} outfoxed.`))}
  if(sheet==='book'){const seg=el('div','seg');['Moonlings','Traits','Rivals','Badges'].forEach((n,i)=>{const b=el('button',i===bookTab?'on':'',n);b.onclick=()=>{bookTab=i;SFX.tap();B.scrollTop=0;fill()};seg.append(b)});B.append(seg);const G=el('div','grid');
    if(bookTab===0){const mx=M.moon.mix,tot=mx.reduce((a,b)=>a+b,0),n=mx.map((v,i)=>[v,i]).filter(v=>v[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,3).map(v=>Math.round(100*v[0]/tot)+'% '+ZONES[v[1]].f).join(', ');
      B.append(el('p','note',`${Object.keys(M.book).length} of 30 found. A moonling arrives with each moon level. Next one: ${n||'depends on what you feed'}. 70% common, 24% rare, 6% mythic. A rare or better within ${Math.max(1,T.rareBy-M.pity.r)}, a mythic within ${Math.max(1,T.mythBy-M.pity.m)}.`));
      for(let f=0;f<10;f++)for(let t=0;t<3;t++){const k=f+'-'+t,h=M.book[k],l=M.lings[k],c=el('div','cell'+(h?['',' r',' m'][t]:' x'));c.append(pic(74,66,()=>{x.translate(37,58);if(h)ling(0,0,15,f,t,l?l.tr:0,1.2+f);else{x.globalAlpha=.35;C('#8d85c4',0,-20,17);TX('?',0,-12,22,'#fff',null);x.globalAlpha=1}}));c.append(h?LINGS[f][t]:'Not yet',el('small','',h?(l?(l.s>1?'Star '+l.s+', ':'')+(lingRate(M,f,t,l)<1?fmt(lingRate(M,f,t,l)*60)+'/min':fmt(lingRate(M,f,t,l))+'/s'):'With the old moon'):ZONES[f].f+', '+TIERS[t].toLowerCase()));G.append(c)}B.append(G)}
    if(bookTab===1){B.append(el('p','note','Spires with stars on top hold traits. Traits stack: each one makes a crumb worth more and stays on your moon. Right now '+Math.round(traitP(M,0)*100)+'% of front spires and '+Math.round(traitP(M,4)*100)+'% of back ones hold one, and one always turns up within 12. After 10 of them with nothing new, the next is one you have not brought home.'));const tz=M.sel>M.zone?M.zone:M.sel,sh=traitShare(M,tz);B.append(el('p','note','The shares below are for trait spires at '+ZONES[tz].n+'.'));TRAITS.forEach((t,i)=>{const h=M.seenTr>>i&1;B.append(item(h?t.n:'Not yet',(h?t.d+'. ':'Found most in '+ZONES.filter(z=>z.native===i).map(z=>z.n).join(' and ')+'. ')+'Worth '+Math.round(t.b*100)+'% more. Odds here: '+(sh[i]*100).toFixed(sh[i]<.1?1:0)+'%.','','',null,pic(64,56,()=>{x.translate(32,32);if(!h)x.globalAlpha=.25;moon(0,0,15,{lv:1,foods:[],tr:h?1<<i:0},1)})))})}
    if(bookTab===2){B.append(el('p','note','Your rivals are computer characters. Each has one habit you can learn.'));const face={twins:'tansy'};RIDS.forEach(k=>{const n=M.stats.fox[k]||0,seen=n>0||ZONES.slice(0,M.zone+1).some(z=>z.rv.includes(k));B.append(item(seen?RIVALS[k].n:'Someone new',seen?RIVALS[k].h+' Outfoxed '+n+(n===1?' time.':' times.'):'You have not met yet.','','',null,pic(54,66,()=>{x.translate(27,60);if(!seen)x.globalAlpha=.2;folk(0,0,face[k]||k,{t:1})})))})}
    if(bookTab===3){B.append(el('p','note',`${M.badges.toString(2).split('1').length-1} of ${BADGES.length} earned.`));BADGES.forEach((b,i)=>{const h=M.badges>>i&1;B.append(item(b[0],b[1],h?'Done':'',h?'is':'',null,pic(38,38,()=>{C(h?'#d99a12':'#3a3180',19,20,17);C(h?'#ffd24a':'#51498f',19,18,16);star(h?'#fff5dc':'#6b62aa',19,18,9)})))})}}
  if(sheet==='menu'){if(scene==='run'){B.append(item('Paused','It waits for you. Away for long, you are home again, without the crumbs you carried.','Go on','use',closeSheet),item('Go home now','You keep your shards. Crumbs you are carrying stay behind.','Leave','no',()=>{$('sheet').hidden=true;sheet=null;R.carry=[];R.mode='lost';R.quit=true;paused=false;const o=finishRun();o.lost=false;backHome(o)}))}
    B.append(item('Sound',M.mute?'Off':'On',M.mute?'Turn on':'Turn off','use',()=>{mute();fill()}),item('How to play',tp('Tap anywhere when the ring meets the circle, or hold to swing steadily. Drag to walk. On the road, slide to steer and tap or flick to hop. Rivals who miss you lose their crumb.','Click anywhere or press space when the ring meets the circle, or hold to swing steadily. Walk with the arrow keys or by dragging. On the road, steer the same way and click or press space to hop. Rivals who miss you lose their crumb.')),item('Moonlings','They dig while you play, and for up to an hour after you leave at a slower pace. Nothing is ever lost by staying away.'));
    if(scene==='home')B.append(item('Start over','Erase everything on this device.','Erase','no',()=>ask('Erase your moon?','Your moon, moonlings, book and upgrades will be gone. This can’t be undone.','Erase everything',()=>{const q=M.mute;M=newMeta();M.mute=q;while(M.goals.length<3)newGoal(M);save();shown=0;moonShow={lv:1,xp:0};closeSheet();go(0,'grove')})))}
  B.scrollTop=top;fade()}
function ask(h,p,yes,fn,cls='danger'){const B=$('body');B.innerHTML='';B.append(el('h2','',h),el('p','note',p));const a=el('button',cls,yes),b=el('button','big','Go back');a.style.cssText=b.style.cssText='width:100%;margin-bottom:10px';a.onclick=fn;b.onclick=fill;B.append(b,a);b.focus();fade()}
const askMoon=()=>ask('Raise a new moon?','Shards, upgrades, places and moonlings start again. The book, badges and brighter light stay.','Raise a new moon',rebirth,'plain');
function rebirth(){M=newMoon(M);save();shown=0;moonShow={lv:1,xp:0};fin=null;scene='home';cur=null;queue=[];$('sheet').hidden=true;sheet=null;$('top').hidden=false;go(0,'grove')}
function startFinale(){fin={t:0};hideCard();$('dock').hidden=true;$('moonbar').hidden=true;SFX.big(2);[0,2,4,7,9,7,4,9,11,12].forEach((n,i)=>tone(note(n,262),1.2,'triangle',.13,0,.6+i*.42))}
function finCard(){M.due=false;save();const c=$('card'),s=M.stats;c.hidden=false;c.style.background='';c.innerHTML='';c.append(el('div','tag','The moon is home'),el('h2','','You raised it from a pebble'),el('p','',`${pl(s.runs,'trip')}, ${pl(s.topple,'spire')}, ${Object.keys(M.book).length} of 30 moonlings. It still comes down for supper.`));const r=el('div','row'),a=el('button','big','Keep playing'),b=el('button','plain','Raise a new moon');a.onclick=()=>{fin=null;cur=null;hideCard();$('moonbar').hidden=false;next()};b.onclick=()=>{fin=null;cur=null;hideCard();$('moonbar').hidden=false;openSheet('goals');askMoon()};r.append(a,b);c.append(r,el('div','more','A new moon makes everything worth 60% more. Your book stays.'))}
const icoM=()=>{$('mute').innerHTML='<svg width="22" height="20" viewBox="0 0 22 20"><path d="M1 7h4l6-5v16l-6-5H1z" fill="currentColor"/>'+(M.mute?'<path d="M14 7l6 6M20 7l-6 6" stroke="#ff8370" stroke-width="3" stroke-linecap="round"/>':'<path d="M14 6q3 4 0 8M17 3q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>')+'</svg>'};
function mute(){M.mute=!M.mute;wake();if(out)out.gain.value=M.mute?0:.55;icoM();save()}icoM();$('mute').onclick=mute;
$('menu').onclick=()=>{SFX.tap();if(sheet==='menu'){closeSheet();return}if(wipe||fin||cur||endT>0)return;if(scene==='run')paused=true;openSheet('menu')};
$('card').addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')skip()});
function skip(){if(!cur||cur.k==='finale'||cur.t<.18)return;if(cur.k==='birth'&&!cur.done){cur.t=cur.wait;return}if(cur.k==='feed'){for(const q of [cur,...queue])if(q.k==='feed')q.d=.1;return}next()}
/* INPUT */
const unit=()=>400/stage.clientWidth;
cv.addEventListener('pointerdown',e=>{mouse=e.pointerType==='mouse';wake();if(ptr)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}ptr={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,t:performance.now(),mv:false,tx:R?R.p.x:200,hx:[],fl:false};
  if(scene==='home'){if(sheet){closeSheet();return}if(cur){skip();return}poke(e);return}
  if(R&&R.mode==='grove'&&R.target&&!paused)tapStrike()});
function tapStrike(){const g=R.ring,e=Math.abs(g.t-g.per-T.late);if(e<T.good*ptol(M,R))want.strike=true;else pend=.085}
cv.addEventListener('pointermove',e=>{if(!ptr||e.pointerId!==ptr.id)return;ptr.x=e.clientX;ptr.y=e.clientY;const dx=ptr.x-ptr.x0,dy=ptr.y-ptr.y0,d=Math.hypot(dx,dy);if(d>9&&!ptr.mv){ptr.mv=true;pend=null}
  if(scene==='run'&&R){if(R.mode==='grove'){if(d>52){ptr.x0=ptr.x-dx/d*52;ptr.y0=ptr.y-dy/d*52}}else{const n=performance.now();ptr.hx.push([n,ptr.x,ptr.y]);while(ptr.hx.length&&n-ptr.hx[0][0]>110)ptr.hx.shift();const a=ptr.hx[0],fy=Math.abs(ptr.y-a[2]),fx=Math.abs(ptr.x-a[1]);if(fy>24&&fy>fx*1.3&&!ptr.fl){want.hop=true;ptr.fl=true}else if(fy<6)ptr.fl=false}}});
const drop=e=>{if(!ptr||e.pointerId!==ptr.id)return;if(e.type==='pointerup'&&scene==='run'&&R&&R.mode==='road'&&!ptr.mv&&performance.now()-ptr.t<260)want.hop=true;ptr=null};for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,drop);
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(e.code==='Escape'){if(sheet)closeSheet();else $('menu').click();return}const k=KM[e.code];if(scene==='run'&&!sheet){if(k){e.preventDefault();keys[k]=1;if(k==='u'&&!e.repeat&&R&&R.mode==='road')want.hop=true}if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(e.repeat)return;wake();keys.s=1;if(R&&R.mode==='road')want.hop=true;else if(R&&R.target)tapStrike()}}else if((e.code==='Space'||e.code==='Enter')&&cur&&e.target.tagName!=='BUTTON'){e.preventDefault();skip()}});
addEventListener('keyup',e=>{delete keys[KM[e.code]];if(e.code==='Space'||e.code==='Enter')delete keys.s});
const calmDown=()=>{keys={};ptr=null;pend=null;want={}};addEventListener('blur',calmDown);let hidAt=0;document.addEventListener('visibilitychange',()=>{calmDown();if(document.hidden){hidAt=Date.now();save();if(scene==='run'&&R&&!sheet&&!wipe&&R.mode!=='lost'&&R.mode!=='won'){paused=true;openSheet('menu')}}else{last=performance.now();const s=(Date.now()-hidAt)/1000;if(hidAt&&s>60)welcome(s)}});
addEventListener('pagehide',save);stage.addEventListener('contextmenu',e=>e.preventDefault());
function input(){const I={};let a=(keys.r|0)-(keys.l|0),b=(keys.d|0)-(keys.u|0),d=Math.hypot(a,b);
  if(R.mode==='grove'){if(d){I.ix=a/d;I.iy=b/d}else if(ptr&&ptr.mv){a=ptr.x-ptr.x0;b=ptr.y-ptr.y0;d=Math.hypot(a,b);if(d>7){const m=Math.min(1,d/34);I.ix=a/d*m;I.iy=b/d*m}}I.hold=!!(ptr&&!ptr.mv)||!!keys.s}
  else if(R.mode==='road'){if(a){I.tx=R.p.x+a*70;keyed=true}else if(keyed){I.tx=R.p.x;keyed=false}else if(ptr&&ptr.mv){const q=ptr.tx+(ptr.x-ptr.x0)*unit()*1.45;I.tx=q;if(q<20||q>380){ptr.tx=clamp(q,20,380);ptr.x0=ptr.x}}}
  if(want.strike){I.strike=true;I.weak=want.weak}if(want.hop)I.hop=true;want={};return I}
let tapped=null;function poke(e){const b=cv.getBoundingClientRect(),px=(e.clientX-b.left)*unit(),py=e.clientY*unit()+cam-camOff();if(Math.hypot(px-200,py-yard-moonY())<moonR(M.moon.lv)+10){moonSq=.2;tone(note(6+Math.random()*4|0),.2,'sine',.15);const s=['More, please.','What is an amber?','I grew today.','Is that my sky?','You smell of clover.','Crunchy ones next.'];bub=[{x:200,y:yard+moonY()-moonR(M.moon.lv)-22,s:pick(s),t:1.8}];burst(200,yard+moonY()-20,6,['#ffd24a'],90);return}
  let q=null,bd=34;for(const l of herd){const d=Math.hypot(l.x-px,yard+l.y-14-py);if(d<bd){bd=d;q=l}}if(q){q.hop=.5;tone(note(8+q.f),.15,'sine',.15,note(10+q.f));bub=[{x:q.x,y:yard+q.y-46,s:LINGS[q.f][q.ti]+(M.lings[q.f+'-'+q.ti]?', '+rate(lingRate(M,q.f,q.ti,M.lings[q.f+'-'+q.ti])):''),t:2}]}}
const camOff=()=>0;
/* MOONLINGS AT HOME */
let herd=[];function stepHerd(dt){const wait=[cur,...queue].filter(q=>q&&q.k==='birth'&&q.b.isNew).map(q=>q.b.f+'-'+q.b.t),ks=Object.keys(M.lings).filter(k=>!wait.includes(k));if(herd.length!==ks.length){herd=herd.filter(h=>M.lings[h.f+'-'+h.ti]);for(const k of ks)if(!herd.some(h=>h.f+'-'+h.ti===k)){const n=herd.length,lo=vh-dockH()-18,top=Math.min(lo-20,moonY()+30);herd.push({f:+k[0],ti:+k[2],x:36+((n*137.5)%328),y:Math.random()<.25?150+Math.random()*60:lerp(top,lo,hash(n+3)),t:0,w:Math.random()*3,vx:0,vy:0,hop:0,face:1,dig:0})}}
  const my=moonY(),mr=moonR(M.moon.lv),lo=vh-dockH()-14;for(const h of herd){h.w-=dt;h.hop=Math.max(0,h.hop-dt);if(h.w<0){h.w=1.2+Math.random()*3;const mv=Math.random()<.62;const a=Math.random()*TAU;h.vx=mv?cos(a)*26:0;h.vy=mv?sin(a)*18:0;h.dig=!mv&&Math.random()<.5?1:0;if(h.dig&&scene==='home'&&!cur&&Math.random()<.5)float('+',h.x,yard+h.y-40,16,'#9fefff',.7)}
    h.x+=h.vx*dt;h.y+=h.vy*dt;if(h.x<26||h.x>374){h.x=clamp(h.x,26,374);h.vx*=-1}if(h.y<92+20||h.y>lo){h.y=clamp(h.y,112,Math.max(120,lo));h.vy*=-1}const dx=h.x-200,dy=(h.y-10-my)*1.1,d=Math.hypot(dx,dy)||1,m=mr+26;if(d<m){h.x+=dx/d*(m-d)*.2;h.y+=dy/d*(m-d)*.2}if(Math.abs(h.vx)>2)h.face=Math.sign(h.vx)}}
/* The pay lands at once; the card waits until nothing else is open. */
let owed=0;function welcome(sec){const v=away(M,sec);if(v<1)return;M.sh+=v;owed+=v;save();showOwed()}
function showOwed(){if(owed<1||cur||sheet||fin||wipeTo||scene!=='home')return;const v=owed;owed=0;queue.unshift({k:'card',tag:'Welcome back',h:'+'+pl(v,'shard'),p:'Your moonlings kept digging while you were away. They nap after an hour.',btn:1});next();SFX.up()}
/* EVENTS FROM THE RULES */
function on(e){const p=R.p,c=PAL[R.z].c;switch(e.k){
  case'hit':{SFX.hit(e.q,e.combo);swingT=0;const a=Math.atan2(e.y-p.y,e.x-p.x),pf=e.q==='perfect',n=pf?5+Math.min(9,e.combo*.6|0):e.q==='weak'?1:3,hx=e.x-cos(a)*e.s.r*.7,hy=e.y-26-sin(a)*8;for(let i=0;i<n;i++){const q=a+Math.PI+(Math.random()-.5)*2.2,v=(pf?230:140)*(.4+Math.random());bit(hx,hy,cos(q)*v,sin(q)*v-60,{c:c[i%3],r:2.5+Math.random()*4,g:460,k:1,t:.45+Math.random()*.3,m:.7})}
    e.s.lean=(pf?.09:.045)*(e.x<p.x?-1:1);if(pf){const k=Math.min(1,e.combo/15);stop=.028+.03*k;ringFx(e.x,e.y-e.s.h*.34,44+k*34,'#ffe9a0',4+k*4,.24);jolt(.03+k*.12,.003+k*.009)}else if(e.q!=='weak')stop=.014
    float(fmt(Math.max(1,e.d*10)),e.x+(Math.random()-.5)*44,e.y-e.s.h*.62-Math.random()*20,pf?25:e.q==='weak'?15:19,pf?'#ffe45a':e.q==='weak'?'#b9b2ea':'#fff5dc',.65);if(e.q==='weak')float(e.early?'Early':'Late',p.x,p.y-66,15,'#ffb3a6',.6);else if(pf&&e.combo%5===0&&e.combo>0)float('Combo '+e.combo,e.s.keeper?e.x:p.x,e.s.keeper?e.y-168:p.y-82-R.carry.length*13,24,'#ffd24a',.9);
    if(R.tut)ready.hit=(ready.hit||0)+1;break}
  case'crack':SFX.crack();stop=e.s.keeper?.07:.03;jolt(e.s.keeper?.2:.05,.004);burst(e.x,e.y-e.s.h*.4,e.s.keeper?26:6,[c[0],c[1],'#fff'],190,{up:90});ringFx(e.x,e.y-e.s.h*.4,e.s.keeper?130:60,c[0],6,.35);if(e.s.keeper){jolt(.26,.02);float(['','It cracked!','Keep going!','Nearly there!',''][e.stage]||'',e.x,e.y-205,26,'#ffd24a',1.1)}break;
  case'shell':noise(.3,.35,4200,.8,1400);chord(8,3,.04);burst(e.x,e.y-50,22,['#eaffff','#fff','#a8e6ff'],200,{up:100});stop=.06;float('Shell cracked',e.x,e.y-110,20,'#eaffff');break;
  case'tink':tone(1900,.07,'triangle',.12);float('Shell',e.x,e.y-100,16,'#eaffff',.5);break;case'splash':SFX.splash();float('Under water',e.x,e.y-40,16,'#d8fff8',.6);break;
  case'timber':SFX.timber();stop=.04;jolt(.05);burst(e.x,e.y-10,5,[c[1],c[2]],130,{up:60});break;
  case'land':{SFX.land(e.n);const N=e.mine?e.n:1,big=N+(e.s.sz?1:0);stop=[0,.025,.05,.09,.13,.17][Math.min(5,big)];jolt([0,.09,.18,.32,.46,.6][Math.min(5,big)],[0,.004,.014,.03,.045,.06][Math.min(5,big)]);const s=e.s,ca=cos(s.a),sa=sin(s.a);for(let i=0;i<(calm?6:[0,11,18,28,40,54][Math.min(5,big)]);i++){const u=Math.random()*s.len,v=40+Math.random()*150,q=Math.random()*TAU;bit(s.x+ca*u,s.y+sa*u-6,cos(q)*v,sin(q)*v*.7-90,{c:c[i%3],r:3+Math.random()*7,g:430,k:1,t:.5+Math.random()*.5,m:1})}for(let i=0;i<9;i++){const u=i/9*s.len;bit(s.x+ca*u,s.y+sa*u,(Math.random()-.5)*70,-10-Math.random()*30,{c:'#ffffff66',r:9+Math.random()*9,t:.6,m:.6,g:0,k:2})}
    ringFx(e.ex,e.ey,30+big*30,c[0],3+big*2,.3+big*.06);if(N>3){for(let i=1;i<N;i++)ringFx(e.ex,e.ey,90+i*60,i%2?'#ffd24a':c[1],12,.5+i*.14);burst(e.ex,e.ey-20,44,['#ffd24a','#fff',c[0],c[1]],380,{up:160});SFX.big(1)}if(e.n>1&&e.mine){for(let i=floats.length-1;i>=0;i--)if(/ fall$|^Landslide$/.test(floats[i].s))floats.splice(i,1);float(['','','Double fall','Triple fall','Quadruple fall','Landslide'][Math.min(5,e.n)],e.ex,e.ey-60,24+e.n*4,'#ffd24a',1.3);if(e.n>3&&!calm){flash=.12;flashC='#fff3b8'}}if(R.tut)ready.fall=1;break}
  case'smash':burst(e.x,e.y-30,8,[c[0],'#fff'],170);break;case'zap':SFX.zap();trail.push({z:1,x:e.x,y:e.y,x2:e.x2,y2:e.y2,t:.22});break;
  case'beam':SFX.zap();tone(660,.4,'sine',.2,1320);trail.push({z:2,x:e.x,y:e.y,t:.4});jolt(.2,.02);float(fmt(e.d*10),e.x,e.y-60,30,'#fff3b8',.9);burst(e.x,e.y,22,['#fff3b8','#fff'],220);break;
  case'grab':{SFX.grab(e.n);const v=val(e.c),pc=PAL[e.c.f].c;p.st=.18;burst(p.x,p.y-50,6+e.c.sz*8,[pc[0],pc[1]],110+e.c.sz*50);const tr=TRAITS.filter((_,i)=>e.c.tr>>i&1).map(t=>t.n).join(' ');float((tr?tr+' ':'')+(e.c.sz===2?'giant crumb!':e.c.sz?'big crumb':tr?'crumb':'+1'),p.x,p.y-84-R.carry.length*13-(R.target?46:0),e.c.sz||tr?21:18,tr?TRAITS[Math.floor(Math.log2(e.c.tr))].c:pc[0],1.1);if(tr||e.c.sz===2){tone(note(9),.4,'sine',.18,0,.12);tone(note(12),.5,'sine',.15,0,.2);ringFx(p.x,p.y-40,70,pc[0],6,.4)}if(e.swap)float('Swapped for a better one',p.x,p.y-112-R.carry.length*13,16,'#9ff5cf',1.1);else if(e.full)float('Satchel full',p.x,p.y-112-R.carry.length*13,18,'#9ff5cf',1.3);if(R.tut)ready.grab=1;break}
  case'saved':float('Saved it!',e.x,e.y-70,22,'#9ff5cf');SFX.fool();break;case'lostitem':if(R.mode==='road')tone(300,.2,'sine',.1,160);break;
  case'legs':float('It has legs!',e.x,e.y-110,19,'#f0dcff');tone(500,.2,'square',.05,900);break;
  case'stray':SFX.big(0);float('A lost moonling!',e.x,e.y-60,23,'#ffd24a',1.5);burst(e.x,e.y-20,20,['#ffd24a','#fff'],160);break;
  case'meteor':SFX.slam();jolt(.14);burst(e.x,e.y,16,['#ffe45a','#ff9050','#fff'],190,{up:60});ringFx(e.x,e.y,60,'#ffe45a',7);break;
  case'stun':SFX.bump();jolt(.22);float('Ouch!',e.x,e.y-70,22,'#ff8370');break;
  case'rivalgot':{const r=e.r;bub=[{o:r,s:pick(['Finders keepers!','Thank you!','That one is mine.']),t:1.4}];tone(300,.15,'square',.06,240);break}
  case'rchop':noise(.05,.09,1100,1);burst(e.x,e.y-20,3,[c[1]],90,{up:40});break;case'rivalout':break;
  case'squash':SFX.fool();tone(120,.3,'square',.1,50);jolt(.2);float('Squashed!',e.x,e.y-56,25,'#ffd24a',1.2);bub=[{o:e.r,s:RIVALS[e.r.id].oof,t:1.6}];burst(e.x,e.y,14,['#ffd24a','#fff'],170);break;
  case'windup':SFX.warn();break;case'slam':SFX.slam();jolt(.28,.02);burst(e.x,e.y,20,[c[2],c[1],PAL[R.z].road],200,{up:70});ringFx(e.x,e.y,76,'#ff8370',9);if(!e.hit&&Math.hypot(p.x-e.x,p.y-e.y)<105)float('Dodged',p.x,p.y-72,18,'#9ff5cf');break;
  case'keeper':{SFX.slam();SFX.big(2);stop=calm?.1:.35;jolt(.6,.07);if(!calm){flash=.35;flashC='#fff'}for(let i=0;i<5;i++)burst(e.x+(Math.random()-.5)*90,e.y-20-i*28,22,[c[0],c[1],c[2],'#fff'],330,{up:120});ringFx(e.x,e.y-60,260,'#fff',14,.8);float(KEEPERS[R.z]+' gives way!',200,e.y-180,25,'#ffd24a',2.4);endT=.001;break}
  case'gate':SFX.up();bannerT=0;makeSigns();if(e.near){float('By a whisker!',p.x,p.y-90,27,'#ffd24a',1.5);SFX.fool()}else if(e.n)float('Clear of the fog',p.x,p.y-90,21,'#9ff5cf',1.2);if(ptr){ptr.tx=p.x;ptr.x0=ptr.x;ptr.y0=ptr.y;ptr.hx=[];ptr.fl=true}break;
  case'fogged':SFX.fog();endT=.001;if(e.n)float('The fog took '+e.n,p.x,p.y-80,25,'#e6dfff',1.6);break;
  case'hop':SFX.hop();for(let i=0;i<4;i++)bit(p.x+(i-1.5)*6,p.y,(i-1.5)*22,-10,{c:'#ffffff88',r:6,t:.35,m:.35,k:2});break;case'step':tone(110,.06,'triangle',.14,70);p.st=.12;break;
  case'bump':SFX.bump();stop=.05;jolt(.2);burst(p.x,p.y-24,8,['#ff8370','#fff','#ffd24a'],200);float(e.c?'Catch it!':'Bump!',p.x,p.y-90,24,'#ff8370',.9);break;
  case'shield':SFX.fool();float('Woolly bounce',p.x,p.y-80,20,'#fffaf2');burst(p.x,p.y-20,14,['#fffaf2','#f3e8dc'],150);break;case'floatback':SFX.grab(6);float('Floated back',p.x,p.y-116,20,'#dfe8ff',1.2);break;
  case'fool':SFX.fool();stop=.05;jolt(.12,.012);float('Outfoxed!',e.x,e.y-60,26,'#ffd24a',1.1);float('+'+fmt(e.pay),e.x,e.y-34,18,'#9fefff',1);bub=[{o:e.r,s:RIVALS[e.r.id].oof,t:1.5}];burst(e.x,e.y-20,18,['#ffd24a','#fff','#ff86ba'],180);break;
  case'rhit':break;case'say':bub=[{o:e.r,s:pick(RIVALS[e.r.id].say),t:1.1}];SFX.warn();break;case'drop':tone(420,.08,'square',.05,240);break;
  case'shard':SFX.shard(shardI++);burst(e.x,e.y-8,4,['#7fe9ff','#fff'],90);break;case'stick':noise(.18,.16,380,2,180);break;
  case'bolt':SFX.zap();SFX.slam();jolt(.2);trail.push({z:3,x:e.x,y:e.y,t:.25});burst(e.x,e.y,14,['#ffe45a','#fff'],190);ringFx(e.x,e.y,56,'#ffe45a',7);break;
  case'home':SFX.up();float('Home safe',p.x,p.y-96,21,'#9ff5cf',1.3);burst(p.x,p.y-20,e.n?4+e.n*3:3,['#ffd24a','#6fe3b4','#fff'],180);break}}
/* SIGNS: short help painted on the road, just before the thing it is about. New rivals get one until you have fooled them. */
const SIGN={pip:'Step aside when he leans back',bram:'Hop over the broom',vesper:'Watch for eyes in the bushes',twins:'Hop as they close in',marl:'Weave past the snares',ollo:'Leave the marked lane'};
function makeSigns(){R.signs=[];let first=!RIDS.some(k=>M.stats.fox[k]),told={};if(R.tut||M.stats.runs<2){R.signs.push({y:T.QH+150,a:tp('Slide to steer','Steer: drag or arrow keys'),b:''});const g=R.road.find(o=>o.k==='log');if(g)R.signs.push({y:g.y-120,a:tp('Tap to hop','Hop: click or space'),b:'A bump costs you a crumb'})}
  for(const o of R.road)if(RIVALS[o.id]&&!M.stats.fox[o.id]&&!told[o.id]){told[o.id]=1;R.signs.push(first?{y:o.y-250,a:'Rival ahead!',b:'Dodge, and their crumb is yours'}:{y:o.y-(o.id==='ollo'?230:250),a:RIVALS[o.id].n,b:SIGN[o.id]});first=false}}
/* FRAME */
let tick=0,half=false;
function frame(now){const raw=now-last;if(raw>0&&raw<200){slow=clamp(slow+(raw>23&&!Page.resting?1:-1.5),0,150);if(slow>=150&&sharp>1.25){sharp-=.4;slow=0;size()}}const dt=Math.min(.05,(now-last)/1000||0);last=now;if(Page.innerWidth!==W||Page.innerHeight!==H||stage.clientWidth<10)size();clock+=dt;
  if(!paused&&document.visibilityState!=='hidden')M.sh+=income(M)*dt;
  if(wipe>0){wipe+=dt*(calm?9:3.4);if(wipe>=1&&wipeTo){const f=wipeTo;wipeTo=null;f()}if(wipe>=2)wipe=0}
  shake=Math.max(0,shake-dt*1.3);zoom*=Math.exp(-9*dt);flash=Math.max(0,flash-dt);swingT+=dt;moonSq*=Math.exp(-7*dt);mouth=Math.max(0,mouth-dt*4);bannerT-=dt;
  if(pend!==null){pend-=dt;if(pend<=0){pend=null;want.strike=true;want.weak=true}}
  if(scene==='run'&&R&&!paused&&wipe<1&&!(wipe>0&&wipeTo)){
    if(stop>0)stop-=dt;else{acc=Math.min(acc+dt,.06);const I=input();while(acc>=1/120){acc-=1/120;const b=R.ring.t,tg=R.target;step(M,R,I,1/120);I.strike=I.hop=false;if(tg&&tg===R.target&&b<R.ring.per&&R.ring.t>=R.ring.per&&!tg.sunk)tone(note(4+(R.ring.i%2)),.04,'sine',.05);const ev=R.ev;R.ev=[];for(const e of ev)on(e);if(R.mode!=='grove'&&R.mode!=='road')break}
      if(R.p.st)R.p.st=Math.max(0,R.p.st-dt)}
    steps+=Math.hypot(R.p.vx,R.mode==='road'?R.p.v||0:R.p.vy)*dt*.075;flop+=(clamp((R.p.vx*R.p.face+(R.mode==='road'?90:0))/170,-1,1)-flop)*(1-Math.exp(-6*dt));
    if(R.mode==='home')toHome(finishRun());
    else if(endT>0){if(!endRes)endRes=finishRun();endT+=dt;for(const q of[...R.items])q.z=Math.max(0,q.z-dt*60);if(endT>(R.mode==='won'?2.1:1.3)&&wipe===0){const o=endRes;endT=0;backHome(o)}}}
  if(scene==='home')stepHome(dt);stepHerd(dt);
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t-=dt;if(b.t<=0){bits[i]=bits[bits.length-1];bits.pop();continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.g*dt;b.a+=b.s*dt;if(!b.g){b.vx*=.96;b.vy*=.96}}
  for(const a of[floats,rings,trail,bub])for(let i=a.length-1;i>=0;i--)if((a[i].t-=dt)<=0)a.splice(i,1);
  const tgt=scene==='home'?yard+(sheet?moonY()-vh*.245:0):R.mode==='road'||R.mode==='home'?Math.min(R.p.y-vh*.38,R.home):R.p.y-vh*(R.kind==='keeper'?.66:.6);cam+=(tgt-cam)*(1-Math.exp(-(scene==='home'?5:7)*dt));
  if(fin){fin.t+=dt;if(fin.t>5.4&&!fin.c){fin.c=1;finCard()}}
  tick+=dt;if(tick>.1){tick=0;hud()}
  shown+=(M.sh-shown)*(1-Math.exp(-10*dt));if(Math.abs(M.sh-shown)<1)shown=M.sh;const s=fmt(shown);if($('shn').textContent!==s)$('shn').textContent=s;
  /* a phone that is struggling paints the quiet home scene every other frame */
  half=!half&&sharp<2&&scene==='home'&&!cur&&!fin&&!wipe&&Math.abs(tgt-cam)<1;if(!half)draw(dt);requestAnimationFrame(frame)}
let sv=0;function hud(){if((sv+=.1)>6){sv=0;save()}
  if(scene==='home'){if(owed)showOwed();if(!cur&&!sheet&&!fin&&!wipeTo)dock();const m=moonShow;$('mname').textContent=STAGES[stageOf(m.lv)];const nx=[4,10,18,27,37].find(l=>l>m.lv);$('mlv').textContent='Level '+m.lv+(nx?', new look at '+nx:'');$('mxp').style.width=clamp(100*m.xp/need(m.lv),0,100)+'%';return}
  const f=$('fog');f.firstElementChild.style.display=R.mode==='road'?'none':'';if(R.mode==='grove'){f.hidden=false;const l=R.fogT-R.t;$('fogn').textContent=l>0?Math.ceil(l)+'s':R.kind==='keeper'?'0s':'Run!';f.className='pill'+(l<=0?' now':l<9?' soon':'');if(Math.ceil(l)<=5&&l>0&&Math.ceil(l)!==f._l){f._l=Math.ceil(l);tone(500,.06,'triangle',.08)}if(l<=0&&!R.fogSaid&&R.kind!=='keeper'){R.fogSaid=1;SFX.fog();say('The fog is rolling in','Get past the gate',2)}}
  else if(R.mode==='road'){f.hidden=false;f.className='pill';$('fogn').textContent='Carrying '+R.carry.length+'/'+cap(M)}else f.hidden=true;
  if(paused)return;
  if(R.tut&&R.mode==='grove'){if(!ready.fall)hint(ready.hit>1?'Keep to the beat':tp('Tap anywhere as the rings meet','Click or press space as the rings meet'),ready.hit>1?'':'Holding works too, but timing hits much harder');else if(!ready.grab)hint(tp('Drag to walk. Grab the moon crumb','Walk with the arrow keys or drag. Grab the moon crumb'));else if(R.carry.length<cap(M)&&R.t<R.fogT-14)hint('Break one more, or head down and leave?','You can carry '+cap(M)+'. The fog takes whatever is left.');else hint('Head down through the gate','Get out before the fog')}
  else if(R.mode==='road')hint('');/* on the road, help is painted on the ground, where it covers nobody */
  else if(R.kind==='keeper'&&R.mode==='grove'&&!R.target&&R.p.stun<=0&&bannerT<=0&&!R.slams.some(s=>s.lock))hint('Move closer');
  else hint(bannerT>0&&banner?banner[0]:'',bannerT>0&&banner?banner[1]:'')}
/* PAINTING A FRAME */
const list=[];const put=(y,f)=>list.push({y,f}),flush=()=>{list.sort((a,b)=>a.y-b.y);for(const i of list)i.f();list.length=0};
function draw(dt){x=X;x.setTransform(sc,0,0,sc,0,0);x.globalAlpha=1;
  const j=calm?0:shake*24,z=1+(calm?0:zoom);x.translate(200,vh/2);x.scale(z,z);x.translate(-200+(Math.random()-.5)*j,-vh/2-cam+(Math.random()-.5)*j);
  const y0=cam-30,y1=cam+vh+30;if(R&&R.home&&(scene==='run'||cam<yard-2))world(y0,y1);if(!R||y1>(R.home||0))drawYard(R?R.home:yard,y0,y1);
  fx();if(scene==='run'&&R)over(y0,y1);
  x.setTransform(sc,0,0,sc,0,0);if(scene==='run'&&R)screenUI();if(fin)drawFin();
  if(flash>0&&!calm){x.globalAlpha=Math.min(.4,flash);x.fillStyle=flashC;x.fillRect(0,0,400,vh);x.globalAlpha=1}
  if(wipe>0){const u=wipe<1?wipe:2-wipe,q=Math.hypot(200,vh/2)+20;x.fillStyle='#120f2e';x.beginPath();x.rect(0,0,400,vh);if(calm){x.globalAlpha=u;x.fill();x.globalAlpha=1}else{x.arc(200,vh*.5,Math.max(0,q*(1-ease(clamp(u,0,1)))),0,TAU,true);x.fill()}}}
function fx(){for(const r of rings){const u=1-r.t/r.m;x.globalAlpha=1-u;x.strokeStyle=r.c;x.lineWidth=r.w*(1-u)+1;x.beginPath();x.ellipse(r.x,r.y,r.r*ease(u),r.r*ease(u)*.8,0,0,TAU);x.stroke()}
  for(const b of bits){x.globalAlpha=clamp(b.t/b.m*1.8,0,1);if(b.k===1){const s=b.r;x.save();x.translate(b.x,b.y);x.rotate(b.a);P(b.c,-s,-s*.5,s*.3,-s,s,s*.4,-s*.2,s);x.restore()}else C(b.c,b.x,b.y,b.k===2?b.r*(1.5-b.t/b.m*.5):b.r*(b.t/b.m*.6+.4))}
  for(const t of trail){x.globalAlpha=clamp(t.t*6,0,1);if(t.z===1){const p=[t.x,t.y];for(let i=1;i<6;i++)p.push(lerp(t.x,t.x2,i/6)+Math.random()*24-12,lerp(t.y,t.y2,i/6)+Math.random()*24-12);p.push(t.x2,t.y2);L('#ffe45a',8,...p);L('#fff',3,...p)}else if(t.z===2){const w=t.t*60;x.fillStyle='#fff3b8';x.fillRect(t.x-w/2,t.y-900,w,900);x.fillStyle='#fff';x.fillRect(t.x-w/5,t.y-900,w/2.5,900)}else{const p=[t.x,t.y];for(let i=1;i<9;i++)p.push(t.x+Math.random()*40-20,t.y-i*70);L('#ffe45a',10,...p);L('#fff',4,...p)}}
  x.globalAlpha=1;for(const f of floats){const u=1-f.t/f.m,k=u<.14?back(u/.14):1;x.globalAlpha=clamp(f.t/f.m*3,0,1);x.save();x.translate(f.x,f.y-u*(calm?14:34));x.scale(k,k);TX(f.s,0,0,f.z,f.c);x.restore()}x.globalAlpha=1;
  for(const b of bub){const o=b.o,bx=clamp(o?o.x:b.x,75,325),by=(o?o.y-88-(o.z||0):b.y);x.font='700 16px '+FONT;const w=x.measureText(b.s).width+22;x.globalAlpha=clamp(b.t*5,0,1);const X0=clamp(bx,w/2+4,396-w/2);R4('#fffaf0',X0-w/2,by-15,w,28,11);P('#fffaf0',bx-6,by+12,bx+6,by+12,bx,by+21);x.fillStyle='#1d1843';x.textAlign='center';x.fillText(b.s,X0,by+5);x.globalAlpha=1}}
function heroAt(p,o){const c=R?R.carry:[],mk=o.mk||0,mh=MH[mk]||0;if(mk)mount(p.x,p.y,mk,o.ph||0,p.z||0,clock);folk(p.x,p.y-(mk?mh:0),'hero',Object.assign({t:clock,tool:M.tool,swing:swingT,face:p.face,z:p.z||0,carry:c.length>0&&o.road,flop},o));
  /* the stack sways a little more with every crumb */
  let y=p.y-(p.z||0)-mh-(o.road?58:62),sx=0;const n=c.length;if(n)for(let i=0;i<n;i++){const k=c[i],r=[9,13.5,21][k.sz];y-=r*.85;sx=sin(clock*(o.road?7:3)+i*.5)*i*.55*(calm?.3:1)-(p.vx||0)*.012*i;crumb(p.x+sx,y,k.f,k.sz,k.tr,1,clock+i,k.hot);y-=r*.85}}
function arrow(X0,Y,a,l,c){x.save();x.translate(X0,Y);x.scale(1,.86);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(26,-7);x.lineTo(l-26,-10);x.lineTo(l-28,-21);x.lineTo(l,0);x.lineTo(l-28,21);x.lineTo(l-26,10);x.lineTo(26,7);x.closePath();x.fill();x.restore()}
function world(y0,y1){const z=R.z,p=R.p,pal=PAL[z],Q=T.QH;ground(z,'g',y0,Math.min(y1,Q),sc);if(y1>Q)ground(z,'r',Math.max(y0,Q),Math.min(y1,R.home),sc);
  if(R.kind!=='keeper'&&y0<60){const g=x.createLinearGradient(0,-120,0,80);g.addColorStop(0,'#120f2e');g.addColorStop(1,'#120f2e00');x.fillStyle=g;x.fillRect(0,y0,400,80-y0)}
  if(R.kind==='keeper'){C(pal.d,200,540,190,150);C(pal.g2,200,536,178,140)}
  if(R.mode==='grove'){const s=R.target;
    if(s&&!s.keeper&&!p.stun){const f=fallAngle(M,R,s,p.x,p.y);x.globalAlpha=.34+.1*sin(clock*6);arrow(s.x,s.y,f.a,f.len+12,'#fff5dc');x.globalAlpha=1}
    if(z===5&&R.kind!=='keeper'&&R.tide>=0&&R.tideOn<4.6){const cx=[70,200,330][R.tide],u=clamp(R.tideOn<1.2?R.tideOn/1.2:R.tideOn>3.8?(4.6-R.tideOn)/.8:1,0,1);x.globalAlpha=u*.75;x.fillStyle='#3fc3d6';x.beginPath();for(let y=0;y<=Q;y+=40)x.lineTo(cx-66+sin(y*.03+clock*3)*7,y);for(let y=Q;y>=0;y-=40)x.lineTo(cx+66+sin(y*.03+clock*3+2)*7,y);x.fill();x.globalAlpha=1}
    for(const m of R.mets){const u=1-m.t/1.3;x.strokeStyle='#ff8370';x.lineWidth=4;x.beginPath();x.ellipse(m.x,m.y,40,30,0,0,TAU);x.stroke();C('#ff837055',m.x,m.y,40*u,30*u)}
    if(R.slams)for(const m of R.slams)if(m.lock){const u=clamp(1-m.t/.98,0,1);C('#ff837044',m.x,m.y,m.r,m.r*.8);C('#ff837088',m.x,m.y,m.r*u,m.r*.8*u);x.strokeStyle='#ff8370';x.lineWidth=5;x.beginPath();x.ellipse(m.x,m.y,m.r,m.r*.8,0,0,TAU);x.stroke()}}
  if(R.signs)for(const g of R.signs)if(g.y>y0-60&&g.y<y1+60){const dark=[7,9].includes(z);x.globalAlpha=.85;TX(g.a,200,g.y,Math.min(30,Math.floor(560/g.a.length)),dark?'#fff5dc':'#3a2450',null);if(g.b)TX(g.b,200,g.y+27,Math.min(20,Math.floor(580/g.b.length)),dark?'#fff5dc':'#3a2450',null);x.globalAlpha=1}
  for(const o of R.road){if(o.y<y0-120||o.y>y1+80)continue;roadItem(o)}
  if(y1>Q-160&&R.kind!=='keeper')put(Q+2,gate);
  for(const s of R.sp){if(s.y<y0-60||s.y>y1+220||s.st==='gone')continue;if(s.keeper){put(s.y,()=>{keeper(s,clock,p.x,p.y,z,R.slams.some(m=>m.lock)?1:0,0);if(R.hush)for(let i=0;i<9;i++){x.globalAlpha=.75;C(FOG[i%3],s.x-84+i*21+(calm?0:sin(clock+i)*7),s.y+10-(i%2)*8,24,17)}x.globalAlpha=1});continue}
    put(s.st==='fall'?s.y+Math.max(0,sin(s.a))*s.len*.5:s.y,()=>{const k=s.shake>0&&!calm?sin(clock*80)*s.shake*14:0;s.lean*=.86;let tx=s.x+k+s.lean*s.h,ty=s.y-s.h;
      if(s.st==='fall'){const u=Math.pow(s.t/T.fallTime,2.1),a=Math.min(1,u);tx=lerp(s.x,s.x+cos(s.a)*s.len,Math.sin(a*1.57));ty=lerp(s.y-s.h,s.y+sin(s.a)*s.len*.86,a);shadow((s.x+tx)/2,s.y+(ty-s.y)*.5*a+4,s.len*.4*a+10,16,.2)}
      base(s.x,s.y,s.r,z);if(s.legs)for(const q of[-1,1])for(let i=0;i<2;i++){const w=sin(clock*18+i*2+q)*6;L('#8a60e0',5,s.x+q*s.r*.6,s.y-4,s.x+q*(s.r+10+i*6),s.y-12+w,s.x+q*(s.r+13+i*7),s.y+6+w*.5)}
      if(s.sunk){x.globalAlpha=.5}spire(s.x,s.y,tx,ty,s.r*.82,z,{stage:Math.min(3,Math.floor((1-Math.max(0,s.hp)/s.max)*4)),shell:s.shell>0,tr:s.tr,t:clock,glow:s.tr?.5+.14*sin(clock*4):s===R.target?.32:.14});x.globalAlpha=1;
      if(s.q==='charge'&&s.st==='up'&&sin(clock*5+s.x)>.72)L('#fff6a0',2.5,s.x-12,s.y-s.h*.7,s.x+4,s.y-s.h*.62,s.x-4,s.y-s.h*.5,s.x+12,s.y-s.h*.42);
      if(s.q==='walk'&&s.st==='up'&&!s.legs)eyeDots(s.x,s.y-s.h*.34,7,blink(clock,s.x)?.5:3.2);
      if(s.st==='up'&&s.hp<s.max){const w=s.r*1.7;R4('#120f2ecc',s.x-w/2,s.y+13,w,8,4);R4(s.shell?'#eaffff':pal.c[1],s.x-w/2+1.5,s.y+14.5,Math.max(0,(w-3)*s.hp/s.max),5,2.5)}})}
  for(const c of R.items)put(c.y,()=>{shadow(c.x,c.y+2,11);if(c.loose){x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.ellipse(c.x,c.y,22+sin(clock*12)*4,15,0,0,TAU);x.stroke()}crumb(c.x,c.y-c.z-12-(calm?0:abs(sin(clock*4))*4),c.f,c.sz,c.tr,1.15,clock,c.hot)});
  for(const r of R.qr)if(r.st!=='out')put(r.y,()=>{const k=r.id==='twins'?'tansy':r.id;folk(r.x,r.y,k,{t:clock,tool:r.st==='flat'||r.c.length?undefined:0,swing:r.st==='chop'?1.1-r.t:9,face:r.face||1,run:r.st==='go'||r.lv,ph:clock*11,flat:r.st==='flat',dizzy:r.st==='flat',carry:r.c.length>0});let y=r.y-60;for(const c of r.c){y-=11;crumb(r.x,y,c.f,c.sz,c.tr,.9,clock);y-=9}});
  if(R.stray)if(!R.stray.got)put(R.stray.y,()=>{ling(R.stray.x,R.stray.y,13,z,0,0,clock);TX('?',R.stray.x,R.stray.y-42,22,'#ffd24a')});else put(p.y-8,()=>ling(p.x-30*p.face,p.y-6,11,z,0,0,clock*2));
  if(scene==='run'){const road=R.mode==='road',mv=road||Math.hypot(p.vx,p.vy)>22;put(p.y+(p.z>0?6:0),()=>{if(p.inv>0&&!calm&&(p.inv*14|0)%2)x.globalAlpha=.55;heroAt(p,{road,mk:road?M.mount:0,run:mv&&!(road&&M.mount),ph:steps,st:p.st?p.st*.9:0,dizzy:p.stun>0||p.slow>0,away:!road&&R.target&&R.target.y<p.y-14&&!mv,down:road,brow:!!R.target,open:road&&R.carry.length?.8:0});x.globalAlpha=1})}
  flush();
  if(R.mode==='grove')beat()}
function beat(){const s=R.target;if(!s||R.p.stun>0||s.sunk)return;const g=R.ring,X0=s.x,Y=s.keeper?s.y-6:s.y-s.h*.34,b=s.keeper?30:24,u=g.t/g.per,w=ptol(M,R),e=Math.abs(g.t-g.per-T.late),hot=e<T.perfect*w,ok=e<T.good*w,r=u<1?b+(1-u)*62:Math.max(5,b-(g.t-g.per)*95);
  C(hot?'#ffe45acc':'#1d184399',X0,Y,b);x.lineWidth=10;x.strokeStyle='#120f2e';x.beginPath();x.arc(X0,Y,b,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle=hot?'#fff':'#fff5dc';x.stroke();
  x.globalAlpha=clamp(g.t*5,0,1);x.lineWidth=12;x.strokeStyle='#120f2ed9';x.beginPath();x.arc(X0,Y,r,0,TAU);x.stroke();x.lineWidth=5;x.strokeStyle=hot?'#ffe45a':ok?'#9ff5cf':'#fff';x.stroke();x.globalAlpha=1;
  if(ZONES[R.z].beats.length>1&&!R.hush){const B=ZONES[R.z].beats,n=B.length;for(let i=0;i<n;i++){const k=(g.i+i)%n;C(i?'#1d184399':'#ffd24a',X0+(i-(n-1)/2)*15,Y+b+14,B[k]>.7?6:4)}}
  if(R.combo>1){TX('×'+(1+T.comboUp*Math.min(R.combo,T.comboMax)).toFixed(2),X0+b+36,Y-b+2,17,'#ffd24a');TX(R.combo,X0+b+36,Y-b-16,24+Math.min(8,R.combo*.3),'#fff5dc')}}
function gate(){const Q=T.QH,c=PAL[R.z].c;for(const X0 of[36,364]){shadow(X0,Q+3,20);R4('#6b4a34',X0-7,Q-86,14,90,4);R4('#87613f',X0-7,Q-86,5,90,3);halo('#ffd24a',X0,Q-96,34,.6);R4('#3a2a3a',X0-10,Q-110,20,24,6);R4('#ffe08a',X0-7,Q-106,14,16,4)}
  x.strokeStyle='#6b4a34';x.lineWidth=5;x.beginPath();x.moveTo(36,Q-84);x.quadraticCurveTo(200,Q-52,364,Q-84);x.stroke();for(let i=1;i<9;i++){const u=i/9,X0=36+328*u,Y=Q-84+64*u*(1-u)*1.0,w=calm?0:sin(clock*3+i)*3;P([c[1],'#ffd24a','#ff8370'][i%3],X0-9,Y,X0+9,Y,X0+w,Y+20)}}
function roadItem(o){const c=PAL[R.z],X0=o.x,Y=o.y,d=Y-R.p.y;switch(o.k){
  case'shard':P('#7fe9ff',X0,Y-13+sin(clock*5+Y)*2,X0+7,Y-5,X0,Y+4,X0-7,Y-5);P('#38b4e6',X0,Y-13+sin(clock*5+Y)*2,X0+7,Y-5,X0,Y+4);break;
  case'honey':C('#b8690f',X0,Y+3,o.r*1.05,o.r*.72);C('#ffb52e',X0,Y,o.r,o.r*.66);C('#ffd775',X0-o.r*.3,Y-o.r*.2,o.r*.42,o.r*.2);C('#ffe9a8',X0+o.r*.4,Y+sin(clock*2)*3,5,4);break;
  case'ice':R4('#bfe8fa',26,Y,348,o.h,26);R4('#e6f8ff',40,Y+10,320,o.h-20,20);for(let i=0;i<4;i++)L('#fff',4,70+i*80,Y+26+i*18,96+i*80,Y+16+i*18);break;
  case'gust':for(let i=0;i<5;i++){const u=((clock*1.5+i*.23)%1),q=o.dir>0?u:1-u;x.globalAlpha=sin(u*3.14)*.8;L('#fff',4,q*380,Y+15+i*28,q*380-o.dir*46,Y+15+i*28,q*380-o.dir*58,Y+8+i*28)}x.globalAlpha=1;break;
  case'wave':x.fillStyle='#39b9cf';x.beginPath();for(let i=0;i<=10;i++)x.lineTo(24+i*35.2,Y-o.h/2+sin(i+clock*3)*4);for(let i=10;i>=0;i--)x.lineTo(24+i*35.2,Y+o.h/2+sin(i+clock*3+2)*4);x.fill();for(let i=0;i<6;i++){const u=((clock*.7+i*.17)%1),q=o.dir>0?u:1-u;L('#d8fff8',4,30+q*330,Y-32+i*13,30+q*330+o.dir*18,Y-32+i*13)}break;
  case'log':put(Y,()=>{shadow(X0,Y+7,o.w*1.02,9);if(R.z===2||R.z===6){R4('#8fb4cc',X0-o.w,Y-18,o.w*2,25,9);R4('#eaf7fd',X0-o.w,Y-20,o.w*2,13,7)}else{R4('#6d472e',X0-o.w,Y-16,o.w*2,23,11);R4('#96673f',X0-o.w,Y-18,o.w*2,13,7);C('#d9b07c',X0-o.w+5,Y-5,7,11);C('#96673f',X0-o.w+5,Y-5,3.5,6)}});break;
  case'rock':put(Y,()=>{base(X0,Y+4,24,R.z);P(c.c[2],X0-26,Y+6,X0-20,Y-26,X0-2,Y-40,X0+20,Y-24,X0+27,Y+6);P(c.c[1],X0-24,Y+6,X0-20,Y-26,X0-2,Y-40,X0+4,Y-16,X0,Y+7);P(c.c[0],X0-20,Y-26,X0-2,Y-40,X0+4,Y-16)});break;
  case'roller':put(Y,()=>{shadow(X0,Y+4,24);x.save();x.translate(X0,Y-18);x.rotate(X0*.05);for(let i=0;i<9;i++){x.rotate(TAU/9);P(c.c[2],-6,-18,0,-29,6,-18)}C(c.d,0,0,21);C(c.c[2],-3,-3,15);L(c.c[1],3,-10,-4,0,6,9,-6);x.restore();eyeDots(X0,Y-19,6,3,'#fff')});break;
  case'vent':C('#0004',X0,Y+2,o.r+4,o.r*.6);C(o.on?'#ffb04a':'#2a1420',X0,Y,o.r,o.r*.52);if(o.warn)C('#ff8370',X0,Y,o.r*(.5+.3*sin(clock*20)),o.r*.3);if(o.on)put(Y,()=>{for(let i=0;i<6;i++){const u=((clock*2.6+i*.17)%1);x.globalAlpha=1-u;C(i%2?'#ffe5a8':c.c[1],X0+sin(i*2+clock*8)*9,Y-u*86,o.r*.6*(1-u*.4))}x.globalAlpha=1});break;
  case'bolt':if(o.go===1){const u=1-o.t/.95;C('#ffe45a33',X0,Y,o.r,o.r*.74);C('#ffe45a77',X0,Y,o.r*u,o.r*.74*u);x.strokeStyle='#ffe45a';x.lineWidth=5;x.beginPath();x.ellipse(X0,Y,o.r,o.r*.74,0,0,TAU);x.stroke()}break;
  case'snare':C('#3a2434',X0,Y,o.r+3,(o.r+3)*.66);for(let i=0;i<8;i++){const a=i*TAU/8;P('#ffe0c0',X0+cos(a-.2)*o.r,Y+sin(a-.2)*o.r*.66,X0+cos(a)*o.r*.55,Y+sin(a)*o.r*.36-4,X0+cos(a+.2)*o.r,Y+sin(a+.2)*o.r*.66)}break;
  default:rivalAt(o,d)}}
function rivalAt(o,d){const f=o.st==='trip',X0=o.x,Y=o.y,run=['aim','dash','lay','charge','close'].includes(o.st)&&!f,O={t:clock,face:R.p.x<X0?-1:1,flat:f,dizzy:f,run,ph:clock*13,brow:!f,open:o.st==='dash'||o.st==='smug'?1:0};
  const top=()=>{if(o.c&&!f)crumb(X0,Y-(o.z||0)-(o.id==='ollo'?98:o.id==='bram'?96:74),o.c.f,o.c.sz,o.c.tr,.95,clock);if(['tell','aim'].includes(o.st)||o.st==='jump')TX('!',X0,Y-(o.id==='ollo'?0:86)-(o.c?22:0),32,'#ff8370')};
  if(o.k==='twins'){put(Y,()=>{folk(X0,Y,'tansy',Object.assign({},O,{face:1}));folk(o.x2,Y,'tock',Object.assign({},O,{face:-1}));if(o.c&&!f)crumb(X0,Y-74,o.c.f,o.c.sz,o.c.tr,.95,clock);if(o.st==='tell'){TX('!',X0,Y-84,30,'#ff8370');TX('!',o.x2,Y-84,30,'#ff8370')}});return}
  if(o.k==='vesper'&&o.st==='wait'){put(Y+4,()=>{const c=PAL[R.z];shadow(X0,Y+4,30);C(c.d,X0-16,Y-8,20,17);C(c.d,X0+16,Y-8,20,17);C(c.g,X0,Y-17,23,20);C(c.g2,X0-6,Y-22,12,9);if(!blink(clock*1.4,1)){C('#ffe45a',X0-7,Y-14,4.5);C('#ffe45a',X0+7,Y-14,4.5);C('#1d1843',X0-7,Y-14,1.6,3.4);C('#1d1843',X0+7,Y-14,1.6,3.4)}});return}
  if(o.k==='bram'){put(Y,()=>{const dir=cos(R.t*2.1*o.dir)*o.dir>0?1:-1;if(!f){L('#c98d4f',6,X0,Y-22,X0+dir*42,Y-3);for(let i=0;i<5;i++)L('#f0cf7a',4,X0+dir*40,Y-5,X0+dir*(50+i*2),Y-10+i*5);for(let i=0;i<3;i++)C('#ffffff55',X0-dir*(20+i*14),Y+2,8-i*2,5)}folk(X0,Y,'bram',Object.assign(O,{face:dir,run:!f}));top()});return}
  if(o.k==='ollo'){if(o.st==='wait')return;if(o.st==='tell'){const u=(clock*3)%1;x.globalAlpha=.4;R4('#ff8370',X0-34,R.p.y-330,68,760,20);x.globalAlpha=.85;for(let i=0;i<8;i++){const yy=R.p.y-300+((i+u)*90);L('#fff5dc',7,X0-17,yy,X0,yy+15,X0+17,yy)}x.globalAlpha=1;TX('Move over!',clamp(X0,70,330),R.p.y+112,22,'#fff');return}
    put(Y,()=>{shadow(X0,Y+4,30);const b=f?0:abs(sin(clock*16))*4;for(const q of[-12,12])R4('#4a3a3a',X0+q-4,Y-10+sin(clock*16+q)*4,8,14,3);C('#efe4d6',X0,Y-18-b,24,18);C('#fff8ec',X0-6,Y-23-b,14,10);C('#6b5850',X0,Y-2-b,12,10);x.strokeStyle='#d8b36a';x.lineWidth=6;for(const q of[-1,1]){x.beginPath();x.arc(X0+q*15,Y-6-b,8,q>0?3.6:-.5,q>0?8:4,q<0?false:false);x.stroke()}C('#fff',X0-4,Y-4-b,2.4);C('#fff',X0+4,Y-4-b,2.4);folk(X0,Y-26-b,'ollo',Object.assign(O,{run:0,down:1}));top()});return}
  put(Y,()=>{folk(X0,Y,o.id,Object.assign(O,{z:o.z||0,st:o.st==='tell'?-.12:0,tilt:o.st==='tell'?-.3*O.face:o.st==='dash'?.25*O.face:0}));top()})}
let dk=null;function over(y0,y1){const p=R.p;
  if(R.z===7&&R.mode!=='home'||R.hush){if(!dk){dk=document.createElement('canvas')}const w=100,h=Math.ceil(vh/4)+16;if(dk.height!==h){dk.width=w;dk.height=h}const g=dk.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle=R.hush?'rgba(8,6,26,.6)':'rgba(10,7,32,.72)';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';const hole=(X0,Y,r)=>{X0/=4;Y=(Y-cam)/4+4;r/=4;if(Y<-r||Y>h+r)return;const q=g.createRadialGradient(X0,Y,r*.25,X0,Y,r);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(X0-r,Y-r,r*2,r*2)};hole(p.x,p.y-30,175+R.carry.length*14);for(const s of R.sp)if(s.st!=='gone')hole(s.x,s.y-50,s.keeper?230:s.tr?100:66);for(const c of R.items)hole(c.x,c.y-10,70);hole(36,T.QH-90,80);hole(364,T.QH-90,80);for(const o of R.road)if(o.c||o.on||o.go)hole(o.x,o.y-30,80);x.drawImage(dk,0,cam-16,400,h*4)}
  if(R.hush&&R.mode==='grove'){moon(200,cam+194,30,M.moon,clock,{lx:0,ly:1,sleep:0})}
  if(R.kind==='keeper'){const l=R.fogT-R.t,u=clamp(1-l/(T.keeperTime*.8),0,1),e=R.mode==='lost'?1.25:u*.62;fogRing(e)}
  else if(R.fogY>-85&&R.mode!=='home')fogBank(Math.min(R.fogY,T.QH-30),y0)}
const FOG=['#8e86bd','#b1a9d8','#d5cff0'];
function fogBank(Y,y0){if(Y<y0-90)return;for(let k=0;k<3;k++){x.globalAlpha=[.55,.8,.97][k];x.fillStyle=FOG[k];const yy=Y+26-k*26;x.beginPath();x.moveTo(-10,y0-20);x.lineTo(-10,yy);for(let i=0;i<7;i++){const X0=i*66+(calm?0:sin(clock*.8+k*2+i)*10);x.arc(X0,yy-6+sin(i*2.3+k+clock)*6,40,2.6,.5,true)}x.lineTo(410,y0-20);x.fill()}x.globalAlpha=1;for(let i=0;i<3;i++){const X0=70+i*130+sin(clock*.6+i)*18,yy=Y-52-i%2*24;if(!blink(clock,i*2)){C('#4a3f86',X0-9,yy,4.5,6);C('#4a3f86',X0+9,yy,4.5,6)}}}
function fogRing(e){if(e<=0)return;const cy=cam+vh*.5,rad=lerp(560,60,Math.min(1,e));for(let k=0;k<3;k++){x.globalAlpha=[.4,.6,.9][k];x.fillStyle=FOG[k];x.beginPath();x.rect(-20,cam-40,440,vh+80);const r=rad+k*28;for(let i=90;i>=0;i--){const a=i*TAU/90,q=r+abs(sin(a*9+clock*.5+k))*26;x[i===90?'moveTo':'lineTo'](200+cos(a)*q*.72,cy+sin(a)*q)}x.fill('evenodd')}x.globalAlpha=1}
function screenUI(){const p=R.p;
  if(R.mode==='grove'){const s=R.sp[0];if(R.kind==='keeper'&&s.st!=='gone'){if(!hintS){const y=118+Page.top*400/(stage.clientWidth||400);R4('#120f2edd',50,y+4,300,20,10);R4(PAL[R.z].c[1],54,y+8,292*Math.max(0,s.hp/s.max),12,6);for(let i=1;i<4;i++)R4('#120f2e',50+i*75,y+6,3,16,0);TX(KEEPERS[R.z],200,y-6,20)}}
    else{if(R.t>R.fogT-10||R.carry.length>=cap(M)||(R.tut&&ready.grab)){const y=vh-46-Page.low*400/(stage.clientWidth||400)+(calm?0:abs(sin(clock*5))*-9),late=R.t>R.fogT;x.save();x.translate(200,y);R4(late?'#ff8370':'#1d1843dd',-66,-19,132,36,18);x.restore();const c=late?'#2b0f1c':'#ffd24a';TX('Way out',186,y+6,18,c,null);L(c,5,243,y-8,243,y+4);P(c,234,y+2,252,y+2,243,y+12)}
      const n=cap(M),w=n*17;for(let i=0;i<n;i++){const c=R.carry[i],X0=200-w/2+i*17+8,y=78+Page.top*400/(stage.clientWidth||400);/* satchel dots sit under the fog pill */if(hintS)break;C('#120f2ecc',X0,y,7.5);if(c)C(PAL[c.f].c[1],X0,y,5.5)}
      if(R.z===6){const y=vh-100-Page.low*400/(stage.clientWidth||400);R4('#1d1843cc',330,y-24,56,48,14);x.save();x.translate(358,y);x.rotate(R.wind*1.2);L('#fff',5,-14,0,12,0);P('#fff',8,-9,20,0,8,9);x.restore()}}}
  else if(R.mode==='road'){const u=clamp((p.y-T.QH)/R.RL,0,1);R4('#120f2ecc',372,vh*.26,8,vh*.42,4);R4('#ffd24a',372,vh*.26,8,vh*.42*u,4);C('#fff5dc',376,vh*.26+vh*.42*u,8);C('#ffe9a0',376,vh*.26+vh*.42+12,9);C('#1d1843',373.5,vh*.26+vh*.42+11,1.3);C('#1d1843',378.5,vh*.26+vh*.42+11,1.3)}}
/* HOME */
/* Moonlings at home are repainted in turn, a few each frame, so a full yard stays smooth. */
let turn=0;function lingPic(h,i,tr){let g=h.g;const w=Math.ceil(96*sc);if(!g||g.width!==w){g=h.g=document.createElement('canvas');g.width=g.height=w;h.fresh=0}if(!h.fresh||(turn+i)%8===0){h.fresh=1;const o=x;x=g.getContext('2d');x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,96,96);ling(48,68,[9.5,10.5,11.5][h.ti],h.f,h.ti,tr,clock+h.f*.7+h.ti,{face:h.face,happy:h.hop>0||fin||cur});x=o}return g}
function drawYard(o,y0,y1){const my=o+moonY(),mr=moonR(moonShow.lv),st=stageOf(moonShow.lv),up=fin?ease(clamp((fin.t-1)/3.4,0,1)):0;ground(0,'y',Math.max(o,y0),y1,sc);
  for(let i=0;i<7;i++){const u=i/6,X0=200+sin(u*3)*16,Y=lerp(o+44,my-mr-14,u);C('#22335e',X0,Y+3,19,9);C('#6a7cbb',X0,Y,18,8.5);C('#8496d6',X0-3,Y-1.5,11,4.5)}
  for(const [X0,Y,f] of [[34,.36,5],[368,.62,3],[28,.86,1],[372,.93,0],[120,1.02,7]]){const yy=o+Math.min(vh-dockH()-22,moonY()*.4+Y*(vh-dockH()-moonY()*.4));put(yy,()=>{shadow(X0,yy+2,20);C('#1f4a5c',X0-11,yy-9,13,11);C('#1f4a5c',X0+11,yy-9,13,11);C('#2b6474',X0,yy-15,16,14);for(let i=0;i<4;i++)C(PAL[f].c[1],X0-12+i*8,yy-10-(i%2)*9,2.8)})}
  halo('#fff0b0',200,my+10,240+st*14,(.34+st*.05)*(1-up*.7));
  C('#22335e',200,my+mr*.92,mr*1.25+20,34);C('#5d6fb0',200,my+mr*.88,mr*1.15+16,29);C('#7f92d1',200,my+mr*.84,mr*1.05+12,24);
  if(o+20>y0-60){for(let i=0;i<10;i++){const X0=i*44+2;if(X0>140&&X0<250)continue;R4('#c9bfe8',X0-5,o+4,10,38,4);R4('#e8e0ff',X0-5,o+4,4,38,3)}R4('#c9bfe8',-6,o+18,142,7,3);R4('#c9bfe8',262,o+18,144,7,3);for(const X0 of[136,262]){R4('#6b4a34',X0-6,o-14,12,60,4);halo('#ffd24a',X0,o-20,30,.55);C('#ffe08a',X0,o-20,8)}}
  put(o+206,()=>{const hx=0,hy=0;x.save();x.translate(332,o+212);x.scale(.8,.8);shadow(hx,hy+2,56,12);R4('#e8d7c0',hx-40,hy-52,80,54,8);R4('#cdb597',hx+14,hy-52,26,54,8);P('#7a4be0',hx-54,hy-46,hx-8,hy-104,hx+8,hy-104,hx+54,hy-46);P('#5429ad',hx+8,hy-104,hx+54,hy-46,hx+16,hy-46);R4('#5b3a26',hx-30,hy-30,20,32,8);C('#ffd24a',hx-14,hy-14,2);C('#ffe9a0',hx+16,hy-26,11);L('#a07a50',3,hx+16,hy-37,hx+16,hy-15);L('#a07a50',3,hx+5,hy-26,hx+27,hy-26);R4('#5429ad',hx+20,hy-112,13,26,2);if(!calm)for(let i=0;i<3;i++){const u=((clock*.35+i*.33)%1);x.globalAlpha=(1-u)*.5;C('#e6dfff',hx+26+sin(u*5+i)*7,hy-114-u*40,5+u*7)}x.globalAlpha=1;x.restore()});
  const hero={x:hx(),y:o+hy(),face:1,vx:0,z:fin&&!calm?abs(sin(clock*6))*14:0};if(scene==='home'){if(cur&&cur.k==='feed')hero.x=lerp(hx(),110,.4);put(hero.y,()=>{heroAt(hero,{mk:0,run:0,open:cur&&cur.k!=='card'?1:0})});if(M.mount&&!fin)put(o+hy()+34,()=>mount(52,o+hy()+44,M.mount,sin(clock)*.4,0,clock))}
  turn++;herd.forEach((h,i)=>put(o+h.y,()=>{const z=fin?abs(sin(clock*6+h.f+h.ti))*16:h.hop>0?sin(h.hop*6.28)*22:0;const l=M.lings[h.f+'-'+h.ti];x.drawImage(lingPic(h,i,l?l.tr:0),h.x-48,o+h.y-z-68,96,96);if(h.dig&&!calm&&sin(clock*8+h.f)>0)P('#7fe9ff',h.x+12*h.face,o+h.y-8,h.x+16*h.face,o+h.y-3,h.x+12*h.face,o+h.y+2,h.x+8*h.face,o+h.y-3)}));
  put(my+mr*.8,()=>{let y=my+(calm?0:sin(clock*1.6)*3);if(reveal&&reveal.go===undefined&&!calm)moonSq=sin(clock*40)*.03;if(!fin)moon(200,y,mr*(scene==='home'?1:1),{lv:moonShow.lv,foods:M.moon.foods,tr:M.moon.tr},clock,{sq:moonSq,mouth,lx:cur?-.4:sin(clock*.5),ly:cur?.8:.2})});
  flush();
  if(cur&&cur.k==='feed'&&!cur.done){const u=clamp(cur.t/(cur.d*(cur.last?.6:1)),0,1),f=cur.f.c;if(f.stray)ling(lerp(cur.x0,200,u),lerp(cur.y0+50,my,u)-sin(u*3.14)*90,13,f.f,0,0,clock);else crumb(lerp(cur.x0,200,u),lerp(cur.y0,my+mr*.2,u)-sin(u*3.14)*90,f.f,f.sz,f.tr,1.25-u*.4,clock)}
  if(reveal&&reveal.go!==undefined){const b=reveal.b,u=Math.min(1,reveal.go/.45),c=PAL[b.f].c,y=my+16;x.globalAlpha=.55*u;C('#120f2e',200,y-20,170*u,170*u);x.globalAlpha=1;if(!calm&&b.t>0||b.isNew){x.save();x.translate(200,y-24);x.rotate(clock*.4);const n=8+b.t*4;for(let i=0;i<n;i++){x.rotate(TAU/n);x.globalAlpha=.35*u;P(i%2?c[1]:'#ffe9a0',-10-b.t*2,-30,0,-(120+b.t*40)*u,10+b.t*2,-30)}x.restore();x.globalAlpha=1}halo(c[1],200,y-24,120*u,.9);const k=calm?1:back(u);x.save();x.translate(200,y+22);x.scale(k,k);ling(0,0,38,b.f,b.t,b.tr,clock,{happy:1});x.restore();if(!b.isNew)for(let i=0;i<Math.min(9,b.s);i++)star('#ffd24a',200+(i-(Math.min(9,b.s)-1)/2)*24,y-104,10,sin(clock*3+i)*.2)}}
function drawFin(){const u=ease(clamp((fin.t-1)/3.6,0,1)),sky=clamp((fin.t-1.4)/2.4,0,1),mr=moonR(M.moon.lv);x.globalAlpha=sky;const hz=vh*.62,g=x.createLinearGradient(0,0,0,hz+60);g.addColorStop(0,'#0b0a24');g.addColorStop(.7,'#2b2468');g.addColorStop(1,'#2b246800');x.fillStyle=g;x.fillRect(0,0,400,hz+60);for(let i=0;i<60;i++){const X0=hash(i)*400,Y=hash(i+70)*hz,q=.4+.6*abs(sin(clock*1.3+i));x.globalAlpha=sky*q;if(i%9===0)star('#fff3a8',X0,Y,6,clock*.3);else C('#fff',X0,Y,1.2+hash(i+9)*1.4)}x.globalAlpha=1;
  const y=lerp(moonY(),vh*.3,u);halo('#fff3c8',200,y,lerp(mr*2,300,u),.7);if(!calm){x.save();x.translate(200,y);x.rotate(clock*.06);for(let i=0;i<14;i++){x.rotate(TAU/14);x.globalAlpha=.09*u;P('#fff6c8',-16,-mr,0,-360,16,-mr)}x.restore();x.globalAlpha=1}
  moon(200,y,mr*lerp(1,1.12,u),M.moon,clock,{lx:0,ly:u<1?.5:1,mouth:fin.t<1.2?.5:0});if(!calm&&fin.t>4.4&&Math.random()<.16)burst(40+Math.random()*320,cam+60+Math.random()*vh*.4,14,['#ffd24a','#ff86ba','#9ff5cf','#7fe9ff'],190)}
/* START: the very first visit goes straight to a spire. */
if(M.stats.runs===0){R=startRun(M,0,'grove');scene='run';cam=R.p.y-vh*.6;$('moonbar').hidden=true}else{$('moonbar').hidden=false;cam=0;const s=(Date.now()-M.at)/1000;if(M.due){queue=[{k:'finale'}];next()}/* the ending was cut short: show it now */if(M.at&&s>60)welcome(s);if(!cur)dock()}
requestAnimationFrame(t=>{last=t;frame(t)});
/* BOOT END */

/* own.js */
// Moon crumbs: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#mute',
 muted:()=>M.mute,
 still:()=>scene==='home'||paused||!$('sheet').hidden||!$('card').hidden,
 quick:true, // it is played to a beat
 rest:()=>scene==='run'&&paused?100:!$('sheet').hidden?48:0,
 tell:()=>`The moon is level ${M.moon.lv}. ${Object.keys(M.lings).length} moonlings found. ${scene==='run'?'They are out gathering crumbs.':'They are at home with the moon.'}`
});

})();