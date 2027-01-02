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
  haul:.15,chainBonus:.25,run1:.21,wish:.25,warm:22,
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
/* what each keeper does that the others do not */
const KTIP=['Strike to the beat. Step out of the marked circles.','Her blows leave honey behind. Keep out of it.','A crack makes it freeze over. One perfect hit breaks the ice.','It strikes three in a row. Step up or down, not sideways.','Its fire runs in a line. Step sideways.','The tide covers one side. Strike from the dry one.','When it breathes in, brace: the wind will push you.','Only the one with open eyes is real.','Its lightning follows you. Keep walking.','It ate the old moon. Your moon will help.'];
const KEEPERS=['Old Mossback','Mother Comb','Shiverjack','The Choirmaster','Grandfather Kiln','Barnacle Bess','Whistling Tor','The Two-Faced One','Lord Clatter','The Hush'];
/* what a keeper says when it wakes up */
const KBYE=['Oh! I was dreaming of rain.','Good morning. Have some honey.','Brr. That woke me up nicely.','Lovely rhythm. Once more!','Ho ho. My fire needed a poke.','Mind the shell, dear. Well hit.','Ahh. I had a stone in my sleep.','We both like you.','Well struck! I salute you.','Thank you. It was so quiet.'];
const RIVALS={pip:{n:'Pip Nettle',h:'Charges straight at you. Step aside once they lean back.',say:['That crumb is mine!','Coming through!','Hand it over!'],oof:'Ow, my nose!'},
  bram:{n:'Uncle Bram',h:'Sweeps the whole road with a broom. Hop the broom.',say:['Mind the broom.','Sweeping here!'],oof:'My good broom!'},
  vesper:{n:'Vesper',h:'Hides in bushes. Look for the blinking eyes.',say:['Boo.','Surprise!'],oof:'You saw me?'},
  twins:{n:'Tansy and Tock',h:'Close in from both sides. Hop and they bump heads.',say:['Now, Tock!','Now, Tansy!'],oof:'You had one job!'},
  marl:{n:'Marl',h:'Runs ahead and drops snares. Weave around them.',say:['Mind your step!','Careful now!'],oof:'My own snare!'},
  ollo:{n:'Duke Ollo',h:'Rides a ram up from behind. Leave the marked lane.',say:['Make way!','Tally ho!'],oof:'Whoa, whoa!'}};
const RIDS=Object.keys(RIVALS);
const LINGS=[['Mopsel','Thistlop','Greenmane'],['Drizzle','Combkin','Bumbelle'],['Snib','Flurrow','Glacielle'],['Prickett','Tanglo','Briarhorn'],['Cindle','Sootpaw','Magmoth'],['Blip','Wavelet','Maelfin'],['Fluffin','Kitekin','Galewhisk'],['Glint','Facetta','Prismole'],['Zizz','Rumbelow','Thundrel'],['Dot','Comettle','Nightjarl']];
const TIERS=['Common','Rare','Mythic'];
/* A moonling that comes along helps in one way, by where it is from. d says it, with the number worked out from the strength k. */
const FRIENDS=[
  {s:'fetches crumbs',d:k=>'Pulls in crumbs from '+Math.round(2*k+1)+' steps away'},{s:'keeps your combo sticky',d:k=>'Combos last '+pc(.5*k)+' longer and hits chip off '+pc(.4*k)+' more'},
  {s:'holds back the fog',d:k=>'The fog waits '+(4*k).toFixed(1).replace('.0','')+' seconds longer'},{s:'pricks a rival',d:k=>(Math.round(k)>1?'The first '+Math.round(k)+' rivals who catch you hurt':'The first rival who catches you hurts')+' themselves instead'},
  {s:'warms the spires near you',d:k=>'Spires near you slowly crack, '+pc(.12*k)+' of your might a second'},{s:'catches what you drop',d:k=>'Brings back '+(Math.round(k)>1?'the first '+Math.round(k)+' crumbs':'the first crumb')+' you drop'},
  {s:'blows you along',d:k=>'Walk and run '+pc(.07*k)+' faster'},{s:'finds more traits',d:k=>pc(.05*k)+' more spires hold a trait'},
  {s:'calls small lightning',d:k=>'Zaps a spire near you every '+(6/k).toFixed(1).replace('.0','')+' seconds'},{s:'makes the moon hungrier',d:k=>'The moon grows '+pc(.12*k)+' more from what you bring'}];
const pc=v=>Math.round(v*100)+'%';
const kin=(M,key)=>{const l=M.lings[key];return l?[1,1.5,2.2][+key[2]]+.1*(l.s-1):0},pal=(M,f)=>M.pal&&+M.pal[0]===f?kin(M,M.pal):0;
/* The moon wishes for one thing at a time. A wish waits for as long as it takes. */
const WISH={f:(c,v)=>c.f===v,t:(c,v)=>c.tr>>v&1,b:c=>c.sz>0,c:c=>c.ch>0,h:c=>c.hot>0};
/* only what one of the open places is known for, or it could take for ever */
const inReach=(M,i)=>ZONES.some((p,z)=>z<=M.zone&&p.native===i),fair=M=>M.wish&&(M.wish.k!=='t'||inReach(M,M.wish.v));
function newWish(M){const z=M.zone,o=[['c',0],['b',0]];for(let i=0;i<=z;i++)o.push(['f',i]);for(let i=0;i<8;i++)if(M.seenTr>>i&1&&inReach(M,i))o.push(['t',i]);if(z>3)o.push(['h',0]);const old=M.wish;let w;do{w=pick(o)}while(old&&w[0]===old.k&&w[1]===old.v);M.wish=M.stats.runs<1?{k:'f',v:0}:M.stats.runs<2?{k:'c',v:0}:{k:w[0],v:w[1]}}
const UPS={
  might:{n:'Might',d:'Hit harder',max:999,c:15,g:1.47,show:()=>0},
  satchel:{n:'Satchel',d:'Carry one more crumb',max:6,c:45,g:5.6},
  topple:{n:'Heavy fall',d:'Falling spires hit harder',max:8,c:70,g:4.6},
  lamp:{n:'Lamp',d:'Fog waits 2.5 seconds longer, 1 second with a keeper',max:8,c:110,g:4.6},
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
  moon:{lv:1,xp:0,foods:[],tr:0,mix:Array(10).fill(0),ptr:0},lings:{},book:{},seenTr:0,pity:{r:0,m:0,t:0,n:0},goals:[],stats:{topple:0,perfect:0,home:0,chain:0,combo:0,outfox:0,haul:0,whisker:0,squash:0,keepers:0,rises:0,kinds:0,wishes:0,runs:0,lost:0,fox:{}},
  badges:0,fm:0,pal:'',wish:null,evIn:3,cycle:0,at:0,mute:false,fin:false,due:false});
/* Anything unreadable falls back to a sensible value, so a damaged save can never break the game. */
function sane(o){const m=newMeta();if(!o||typeof o!=='object'||o.v!==1)return m;
  const N=(v,d,a=0,b=1e30)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,I=(v,d,a,b)=>Math.floor(N(v,d,a,b)),O=v=>v&&typeof v==='object'?v:{};
  m.sh=N(o.sh,0);for(const k in UPS)m.up[k]=I(O(o.up)[k],0,0,UPS[k].max);m.tools=I(o.tools,1,1,10);m.tool=I(o.tool,0,0,m.tools-1);
  if(Array.isArray(o.mounts))m.mounts=[...new Set([0,...o.mounts.filter(i=>Number.isInteger(i)&&i>0&&i<6)])];m.mount=m.mounts.includes(o.mount)?o.mount:0;
  m.zone=I(o.zone,0,0,9);m.sel=I(o.sel,0,0,m.zone);const q=O(o.moon);m.moon.lv=I(q.lv,1,1,400);m.moon.xp=N(q.xp,0,0,need(m.moon.lv));m.moon.tr=I(q.tr,0,0,255);m.moon.ptr=I(q.ptr,0,0,255);
  if(Array.isArray(q.foods))m.moon.foods=q.foods.filter(i=>Number.isInteger(i)&&i>=0&&i<10).slice(-18);if(Array.isArray(q.mix))m.moon.mix=m.moon.mix.map((_,i)=>N(q.mix[i],0));
  for(let f=0;f<10;f++)for(let t=0;t<3;t++){const l=O(o.lings)[f+'-'+t];if(l&&typeof l==='object')m.lings[f+'-'+t]={s:I(l.s,1,1,9),tr:I(l.tr,0,0,255)};if(m.lings[f+'-'+t]||O(o.book)[f+'-'+t])m.book[f+'-'+t]=1}
  m.seenTr=I(o.seenTr,0,0,255);if(typeof o.pal==='string'&&m.lings[o.pal])m.pal=o.pal;m.pn=m.pal&&o.pn?1:0;/* its first hello is still to come */const wi=O(o.wish);if(WISH[wi.k]&&Number.isInteger(wi.v)&&wi.v>=0&&wi.v<10&&(wi.k!=='t'||wi.v<8)&&(wi.k!=='f'||wi.v<=m.zone))m.wish={k:wi.k,v:wi.v};const p=O(o.pity);m.pity={r:I(p.r,0,0,99),m:I(p.m,0,0,99),t:I(p.t,0,0,99),n:I(p.n,0,0,99)};
  if(Array.isArray(o.goals))m.goals=o.goals.filter(g=>g&&GOALS[g.k]&&N(g.n,0)>0).slice(0,3).map(g=>({k:g.k,n:g.n,p:N(g.p,0),d:I(g.d,0,0,2)}));
  const s=O(o.stats);for(const k in m.stats)if(k!=='fox')m.stats[k]=N(s[k],0);for(const k of RIDS)m.stats.fox[k]=N(O(s.fox)[k],0);
  m.badges=I(o.badges,0,0,65535);m.fm=I(o.fm,0,0,5);m.evIn=I(o.evIn,3,0,6);m.cycle=I(o.cycle,0,0,99);m.at=N(o.at,0);m.mute=!!o.mute;m.fin=!!o.fin;m.due=m.fin&&!!o.due;return m}

function need(l){return Math.round(T.xpBase*Math.pow(T.xpGrow,l-1)*(l<2?1:l<4?1.5:2))}
const glow=M=>Math.pow(1.6,M.cycle);
const power=M=>Math.pow(T.mightMul,M.up.might)*Math.pow(T.toolMul,M.tools-1)*(1+T.moonMight*(M.moon.lv-1))*glow(M);
const zonePower=z=>Math.pow(T.hpGrow,z);
const upCost=(M,k)=>Math.round(UPS[k].c*Math.pow(UPS[k].g,M.up[k]));
const cap=M=>3+M.up.satchel;
const zoneVal=z=>T.valBase*Math.pow(T.valGrow,z);
const SIZEV=[1,2.6,9];
const val=c=>zoneVal(c.f)*SIZEV[c.sz]*traitSum(c.tr)*(1+T.chainBonus*c.ch)*(c.hot>0?1.5:1);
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
const traitP=(M,row)=>.09+row*.022+M.up.luck*.03+.05*pal(M,7),traitMore=M=>.22+M.up.luck*.02;
/* True share of trait spires that carry each trait, worked out from the weights above. */
function traitShare(M,z){const c=traitMore(M),out=Array(8).fill(0),w=TRAITS.map((t,i)=>t.w*(i===ZONES[z].native?4:1)),go=(m,p,d)=>{let tot=0;for(let i=0;i<8;i++)if(!(m>>i&1))tot+=w[i];for(let i=0;i<8;i++)if(!(m>>i&1)){const q=p*w[i]/tot;out[i]+=q;if(d<4)go(m|1<<i,q*c,d+1)}};go(0,1,1);return out}
function rollTraits(M,z,row,force){let m=0;const p=traitP(M,row);M.pity.t++;if(force||rnd()<p||M.pity.t>=T.traitBy){M.pity.t=0;if(M.seenTr!==255&&++M.pity.n>=T.newBy){M.pity.n=0;let q=0;TRAITS.forEach((t,i)=>{if(!(M.seenTr>>i&1))q+=t.w});q*=rnd();for(let i=0;i<8;i++)if(!(M.seenTr>>i&1)&&(q-=TRAITS[i].w)<=0){m|=1<<i;break}if(rnd()>=traitMore(M))return m}do{let tot=0;const w=TRAITS.map((t,i)=>m>>i&1?0:t.w*(i===ZONES[z].native?4:1));w.forEach(v=>tot+=v);let q=rnd()*tot,i=0;while(i<7&&(q-=w[i])>0)i++;m|=1<<i}while(rnd()<traitMore(M)&&m!==255)}return m}
function mkSpire(M,R,x,y,sz,tr,row){const hp=T.hpBase*zonePower(R.z)*[1,2.3,6.5][sz]*(1+R.cyc*.0);return{x,y,sz,tr,row,r:[22,28,40][sz],h:[92,122,185][sz]*(1+(rnd()-.5)*.14),hp,max:hp,st:'up',t:0,a:0,shell:0,shake:0,lean:0,burn:0,hue:rnd(),sunk:0,col:x<140?0:x<260?1:2,q:'',ch:0}}
/* How the spires stand. Nearly every way of standing has a line in it that one good fall can run along. Never the same way twice in a row. */
const STANDS={
  rows:()=>[800,645,490,335,180].flatMap((y,row)=>{const n=row===0?2:rnd()<.55?3:2,cols=[78,200,322];while(cols.length>n)cols.splice(rnd()*cols.length|0,1);return cols.map(c=>[c+rr(-16,16),y+rr(-18,18)])}),
  pins:()=>[[200,770],[142,650],[258,650],[88,530],[200,530],[312,530],[142,410],[258,410],[88,265],[200,285,1],[312,265]],
  line:()=>{const s=rnd()<.5?1:-1,o=[];for(let i=0;i<6;i++)o.push([200-s*(118-i*47),800-i*118]);return o.concat([[200+s*118,770],[200+s*122,600],[200-s*112,420],[200-s*124,270],[200-s*20,175]])},
  ring:()=>{const o=[[200,500,1]],q=rnd();for(let i=0;i<7;i++){const a=(i+q)*.8976;o.push([200+Math.cos(a)*132,500+Math.sin(a)*142])}return o.concat([[108,800],[292,800],[120,210],[280,210]])},
  lanes:()=>[...[0,1,2,3,4].flatMap(i=>[[104+(i%2)*14,805-i*142],[296-(i%2)*14,775-i*142]]),[200,330]],
  bow:()=>{const s=rnd()<.5?1:-1,o=[];for(let i=0;i<7;i++){const u=i/6;o.push([200+s*(Math.sin(u*Math.PI)*230-112),810-u*610])}return o.concat([[200-s*116,620],[200-s*112,470],[200-s*120,330],[200-s*8,505]])}};
function stand(M){const ks=Object.keys(STANDS).filter((k,i)=>i!==M.fm),k=M.stats.runs===1?'pins':M.stats.runs<3?'rows':pick(ks);M.fm=Object.keys(STANDS).indexOf(k);return STANDS[k]().map(([x,y,b])=>[clamp(x+rr(-7,7),62,338),y+rr(-8,8),clamp(Math.floor((890-y)/155),0,4),b||0])}
function startRun(M,z,kind){
  const tut=M.stats.runs===0&&kind!=='keeper',R={z,kind:kind||'grove',mode:'grove',tut,cyc:M.cycle,t:0,ev:[],p:{x:200,y:900,vx:0,vy:0,z:0,hop:0,face:-1,stun:0,inv:0,swing:9,tx:200,slow:0},
    sp:[],items:[],carry:[],qr:[],road:[],mets:[],ring:{t:0,i:0,per:.86},combo:0,comboT:0,combos:0,target:null,fogT:0,fogY:-90,chips:0,bumps:0,fooled:0,event:null,wind:0,holdT:0,shield:M.mount===2?1:0,floatBack:(M.mount===5?1:0)+Math.round(pal(M,5)),prick:Math.round(pal(M,3)),zapT:3,chain:0,left:false,tide:-1,tideT:3,metT:2,stray:null,strayGot:false,result:null,hush:z===9&&kind==='keeper'};
  if(kind==='keeper'){const hp=T.keeperHp*zonePower(z)*(z===9?1.5:1)*(z===0?.62:1);R.p.y=612;R.sp=[{x:200,y:520,sz:2,tr:0,row:0,r:62,h:170,hp,max:hp,st:'up',t:0,a:0,shell:0,shake:0,lean:0,burn:0,hue:.5,sunk:0,col:1,q:'',keeper:true,stage:0}];R.fogT=T.keeperTime+M.up.lamp+4*pal(M,2)+(z===4||z===6?6:0);R.RL=1000;R.home=4000;R.slamT=4.5;R.slams=[];R.pools=[];R.swapT=6;R.gustT=5;R.gust=0;R.gdir=1;R.tideT=4;R.tide=-1;if(z===7){R.sp[0].x=118;R.p.x=138}return R}
  R.fogT=T.fogWait+M.up.lamp*2.5+4*pal(M,2)+(tut?17:0);
  if(!tut&&!(M.stats.runs<3)){if(--M.evIn<=0){M.evIn=2+(rnd()*3|0);R.event=pick(EVK.filter(k=>k!=='rush'||z>0))}}
  if(R.event==='calm')R.fogT+=16;
  if(R.tut){R.p.x=150;R.p.y=842;[[200,810,0],[300,752,0],[110,640,0],[230,600,0],[320,500,0],[120,440,1],[250,380,0]].forEach(([x,y,s],i)=>{const o=mkSpire(M,R,x,y,s,0,0);if(i<2)o.hp=o.max=4.5;if(i===5)o.tr=1;R.sp.push(o)})}
  else{for(const [cx,y,row,sz] of stand(M)){const big=sz||rnd()<.06+row*.075,tr=rollTraits(M,z,row,false);R.sp.push(mkSpire(M,R,cx,y,big?1:0,R.event==='gold'&&rnd()<.6?tr|16:tr,row))}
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
/* each spire in a fall lands harder than the one before: soften one, and the rest of the line runs */
const weight=(M,R,n)=>.8+M.up.topple*.07+(R.tut?.4:0)+T.run1*(n-1);
const under=(s,a,len,o,w)=>{const dx=o.x-s.x,dy=o.y-s.y,ca=Math.cos(a),sa=Math.sin(a),al=dx*ca+dy*sa,pe=Math.abs(dx*sa-dy*ca);return al>10&&al<len+(o.r||12)*.6&&pe<T.fallWide+w};
/* What would come down if s fell now: down holds every spire that topples, s first, and hit the ones that are only cracked. The drawing shows it, so standing in the right spot is a choice. */
function foresee(M,R,s){const f=fallAngle(M,R,s,R.p.x,R.p.y),down=[s],hit=[],hp=new Map();for(let i=0;i<down.length&&i<20;i++){const w=weight(M,R,i+1),q=down[i],len=i?fallAngle(M,R,q,q.x,q.y+1).len:f.len;for(const o of R.sp)if(o.st==='up'&&!o.keeper&&!down.includes(o)&&under(q,f.a,len,o,(o.r-22)*.5)){const h=(hp.has(o)?hp.get(o):o.hp)-q.max*w;hp.set(o,h);if(h<=0){down.push(o);const k=hit.indexOf(o);if(k>=0)hit.splice(k,1)}else if(!hit.includes(o))hit.push(o)}}return{a:f.a,len:f.len,down,hit}}
/* slow: warmth wearing it down bit by bit, which is not a blow and does not shake it */
function hurt(M,R,s,d,src,slow){if(s.st!=='up')return;const b=s.hp;s.hp-=d;if(!slow)s.shake=.22;const st=q=>Math.min(4,Math.floor((1-q/s.max)*4));if(st(Math.max(0,s.hp))>st(b)&&s.hp>0){E(R,'crack',{x:s.x,y:s.y,s,stage:st(s.hp),slow});if(s.keeper){s.stage=st(s.hp);R.slamT=Math.min(R.slamT,1);if(R.z===2)s.shell=1;if(R.z===7)R.swapT=Math.min(R.swapT,.9)}}
  if(s.hp<=0){if(s.keeper){s.st='gone';R.mode='won';E(R,'keeper',{x:s.x,y:s.y,s});return}
    s.st='fall';s.t=0;s.by=src;const f=src&&src.a!==undefined?{a:src.a,len:fallAngle(M,R,s,s.x,s.y+1).len}:fallAngle(M,R,s,src?src.x:s.x,src?src.y:s.y+30);s.a=f.a;s.len=f.len;s.grp=src&&src.grp||{n:0};s.ch=1;E(R,'timber',{x:s.x,y:s.y,s})}}
function mkCrumb(R,s){return{f:R.z,sz:s.sz,tr:s.tr,ch:clamp(s.ch-1,0,5),hot:R.z===4||(R.z===9&&s.q==='')?T.warm:0,x:s.x,y:s.y,z:20,vx:0,vy:0,vz:0,t:0,no:0}}
function land(M,R,s){s.st='gone';const ca=Math.cos(s.a),sa=Math.sin(s.a),ex=clamp(s.x+ca*s.len*.6,40,360),ey=clamp(s.y+sa*s.len*.6,50,T.QH-20);s.ch=++s.grp.n;/* every spire brought down by the same fall counts */
  const mine=!(s.by&&s.by.rival);if(mine){prog(M,'topple',1);R.combos++;R.chain=Math.max(R.chain,s.ch);prog(M,'chain',s.ch)}
  E(R,'land',{x:s.x,y:s.y,ex,ey,s,n:s.ch,mine});
  if(mine){const c=mkCrumb(R,s);c.x=s.x+ca*s.len*.4;c.y=clamp(s.y+sa*s.len*.4,40,T.QH-40);c.x=clamp(c.x,40,360);c.vz=190;c.vx=-ca*40;c.vy=-sa*40;R.items.push(c)}else{s.by.rival.c.push(mkCrumb(R,s));E(R,'rivalgot',{r:s.by.rival})}
  const f=weight(M,R,s.ch);
  const on=(o,w)=>under(s,s.a,s.len,o,w);
  for(const o of R.sp)if(o!==s&&o.st==='up'&&on(o,(o.r-22)*.5)){o.shell=0;hurt(M,R,o,s.max*f,mine?{a:s.a,grp:s.grp}:{a:s.a,grp:s.grp,rival:s.by.rival});E(R,'smash',{x:o.x,y:o.y})}
  for(const r of R.qr)if(r.st!=='out'&&r.st!=='flat'&&!(s.by&&s.by.rival===r)&&on(r,6)){r.st='flat';r.t=4.5;for(const c of r.c)R.items.push(Object.assign(c,{x:r.x,y:r.y,z:10,vz:210,vx:rr(-50,50),vy:rr(-20,50),t:0}));r.c=[];if(mine){M.stats.squash++;prog(M,'outfox',1);R.fooled++;M.stats.fox[r.id]=(M.stats.fox[r.id]||0)+1}E(R,'squash',{r,x:r.x,y:r.y,mine})}
  if(!mine&&on(R.p,0)&&R.p.stun<=0){R.p.stun=.8;R.combo=0;E(R,'stun',{x:R.p.x,y:R.p.y})}}
function strike(M,R,auto,weak){const p=R.p,s=R.target,g=R.ring;if(!s||p.stun>0||p.swing<T.swing)return;
  if(s.sunk>0){p.swing=0;E(R,'splash',{x:s.x,y:s.y});return}
  const e=g.t-g.per-T.late,ae=Math.abs(e),w=ptol(M,R);if(g.t<.16&&!auto&&!weak)return;p.swing=0;p.face=s.x<p.x?-1:1;
  let q=R.tut&&M.stats.topple===0&&ae>=T.perfect*w?'good':weak?'weak':auto?'steady':ae<T.perfect*w?'perfect':ae<T.good*w?'good':'weak';
  if(q==='perfect'||q==='good'||q==='steady'){R.combo=R.combo?R.combo+(q==='perfect'?1:q==='good'?1:0):M.tool===4?4:1;R.comboT=T.comboKeep*(1+.5*pal(M,1));if(!auto)prog(M,'combo',R.combo)}else R.combo=0;
  if(q==='perfect')prog(M,'perfect',1);
  const mul=q==='perfect'?T.dP:q==='good'?T.dG:q==='steady'?T.dH:T.dW;let d=power(M)*mul*(1+T.comboUp*Math.min(R.combo,T.comboMax));
  if(s.shell>0){s.shell-=q==='perfect'?1:q==='weak'?.1:.34;if(s.shell<=.02){s.shell=0;E(R,'shell',{x:s.x,y:s.y})}else E(R,'tink',{x:s.x,y:s.y});d*=q==='perfect'?.6:.1}
  const chip=T.chip*(1+.4*pal(M,1))*zoneVal(R.z)*glow(M)*(q==='perfect'?2:q==='weak'?.4:1)*(M.tool===2?2:1);R.chips+=chip;M.sh+=chip;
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
  p.slow=.45;R.bumps++;const c=R.carry.pop();E(R,'bump',{x:p.x,y:p.y,c,why,saved:c&&R.floatBack>0});
  if(c){if(R.floatBack>0){R.floatBack--;R.carry.push(c);E(R,'floatback',{x:p.x,y:p.y});return}const dx=p.x>200?-1:1;R.items.push(Object.assign(c,{x:p.x,y:p.y+20,z:40,vx:dx*rr(20,85),vy:p.v*.95+rr(40,90),vz:230,t:0,no:.45,loose:1}))}}
function fool(M,R,r){r.st='trip';r.t=0;r.fooled=true;R.fooled++;prog(M,'outfox',1);M.stats.fox[r.id]=(M.stats.fox[r.id]||0)+1;const n=M.mount===4?2:1,pay=zoneVal(R.z)*.6*n*glow(M);R.chips+=pay;M.sh+=pay;E(R,'fool',{x:r.x,y:r.y,r,pay});
  if(r.c){const c=Object.assign(r.c,{x:r.x,y:r.y,z:30});r.c=null;if(!grab(M,R,c)){/* satchel full: worth shards instead */const v=val(c)*.5*glow(M);R.chips+=v;M.sh+=v}}}
function finish(M,R){/* feeds the moon and lists what happened, in order, for the screen to play back */
  const out={n:R.carry.length,mul:1+T.haul*Math.max(0,R.carry.length-1),feeds:[],births:[],goals:[],badges:[],levels:0,sh:0,xp:0,chips:R.chips,kind:R.kind,stage:0};const m=M.moon,s0=stageOf(m.lv),tr0=m.tr;
  const items=R.carry.slice();if(R.strayGot&&R.mode==='home')items.push({f:R.z,sz:1,tr:1<<ZONES[R.z].native,ch:0,hot:0,stray:1});
  const eat=1+.12*pal(M,9);for(const c of items){const v=val(c)*out.mul*glow(M),w=M.wish&&!out.wish&&WISH[M.wish.k](c,M.wish.v)?1:0,gx=v/glow(M)*eat+(w?need(m.lv)*T.wish:0);if(w){out.wish={k:M.wish.k,v:M.wish.v};M.stats.wishes++}M.sh+=v;out.sh+=v;m.xp+=gx;out.xp+=v;m.foods.push(c.f);if(m.foods.length>18)m.foods.shift();m.tr|=c.tr;m.ptr|=c.tr;if(c.tr&~M.seenTr)M.pity.n=0;M.seenTr|=c.tr;m.mix[c.f]+=v;
    const f={c,v,x:gx,w,lv:0};while(m.xp>=need(m.lv)){m.xp-=need(m.lv);m.lv++;f.lv++;out.levels++;out.births.push(birth(M))}if(f.lv){m.mix.fill(0);m.ptr=0}out.feeds.push(f)}
  out.newTr=m.tr&~tr0;out.stage=stageOf(m.lv)>s0?stageOf(m.lv):0;R.carry=[];
  if(items.length){prog(M,'home',items.length);const tn=items.filter(c=>c.tr).length,bn=items.filter(c=>c.sz>0).length;if(tn)prog(M,'trait',tn);if(bn)prog(M,'big',bn);M.stats.haul=Math.max(M.stats.haul,items.length);if(!R.bumps&&R.kind!=='keeper')prog(M,'clean',1)}
  M.stats.runs++;if(out.wish)newWish(M);settle(M,out);R.result=out;return out}
function settle(M,out){M.stats.kinds=Object.keys(M.book).length;for(let i=0;i<M.goals.length;i++){const g=M.goals[i];if(g.p>=g.n){const v=goalPay(M,g);M.sh+=v;out.goals.push({t:GOALS[g.k].t(g.n),v});M.goals.splice(i--,1)}}while(M.goals.length<3)newGoal(M);
  BADGES.forEach((b,i)=>{if(!(M.badges>>i&1)&&b[2](M.stats)){M.badges|=1<<i;const v=Math.round(zoneVal(M.zone)*4*glow(M));M.sh+=v;out.badges.push({i,v})}})}
const STAGES=['Pebble moon','Button moon','Bright moon','Wild moon','Great moon','Full moon'];
const stageOf=l=>l<4?0:l<10?1:l<18?2:l<27?3:l<37?4:5;
function birth(M){const m=M.moon,tot=m.mix.reduce((a,b)=>a+b,0)||1;let q=rnd()*tot,f=0;while(f<9&&(q-=m.mix[f])>0)f++;if(!m.mix[f])f=m.mix.indexOf(Math.max(...m.mix));
  const P=M.pity;P.r++;P.m++;const u=rnd();let t=P.m>=T.mythBy||u<T.odds[2]?2:P.r>=T.rareBy||u<T.odds[2]+T.odds[1]?1:0;if(t===2)P.m=0;if(t>0)P.r=0;
  const k=f+'-'+t,had=M.lings[k],tr=m.ptr;if(had){had.s=Math.min(9,had.s+1);had.tr|=tr}else M.lings[k]={s:1,tr};const isNew=!M.book[k];M.book[k]=1;if(!M.pal)M.pal=k;return{f,t,isNew,s:M.lings[k].s,tr:M.lings[k].tr,rate:lingRate(M,f,t,M.lings[k])}}
function winKeeper(M,R){const z=R.z,first=M.zone===z&&z<9,fin=z===9&&!M.fin;M.stats.keepers=Math.max(M.stats.keepers,z+1);const c={f:z,sz:2,tr:1<<ZONES[z].native,ch:0,hot:0};R.carry=[c];const out=finish(M,R);if(first){M.zone=z+1;M.sel=z+1;out.opened=z+1}if(fin){M.stats.rises++;M.fin=M.due=true;out.finale=true;settle(M,out)}return out}
function newMoon(M){/* a new moon: progress starts again, the book and badges stay, and everything is brighter */
  const n=newMeta();n.cycle=M.cycle+1;n.stats=M.stats;n.badges=M.badges;n.seenTr=M.seenTr;n.book=M.book;n.mute=M.mute;n.goals=[];while(n.goals.length<3)newGoal(n);newWish(n);return n}

function step(M,R,I,dt){/* the first trip's fog waits for the first touch */if(R.tut&&!R.begun)R.begun=!!(I.strike||I.hold||Math.hypot(I.ix||0,I.iy||0)>.2);if(!R.tut||R.begun)R.t+=dt;const p=R.p;p.swing+=dt;p.inv=Math.max(0,p.inv-dt);p.stun=Math.max(0,p.stun-dt);p.slow=Math.max(0,p.slow-dt);R.comboT-=dt;if(R.comboT<=0&&R.combo>0){R.combo=0}
  stepItems(M,R,dt);if(R.mode==='grove')stepGrove(M,R,I,dt);else if(R.mode==='road')stepRoad(M,R,I,dt)}
function stepItems(M,R,dt){const pull=pal(M,0);if(pull)for(const c of R.items){if(c.t<.5||c.no>0||c.swap)continue;const dx=R.p.x-c.x,dy=R.p.y-c.y,d=Math.hypot(dx,dy);if(d>40&&d<60+46*pull&&(R.carry.length<cap(M)||R.carry.some(o=>val(c)>val(o)*1.01))){c.x+=dx/d*170*dt;c.y+=dy/d*170*dt}}for(let i=R.items.length-1;i>=0;i--){const c=R.items[i];c.t+=dt;c.no-=dt;c.vz-=620*dt;c.z+=c.vz*dt;if(c.z<0){c.z=0;if(c.vz<-60){c.vz*=-.45;c.vx*=.6;c.vy*=.6}else c.vz=c.vx=c.vy=0}c.x=clamp(c.x+c.vx*dt,34,366);c.y+=c.vy*dt;if(R.mode==='grove')c.y=clamp(c.y,30,T.QH-26);
    if(c.no>0||c.t<.28)continue;const d=Math.hypot(c.x-R.p.x,c.y-R.p.y),rad=c.loose?40:52;if(d<rad){const at=R.items.indexOf(c);if(grab(M,R,c)){R.items.splice(R.items.indexOf(c),1);if(c.loose){c.loose=0;E(R,'saved',{x:c.x,y:c.y})}}}
    else if(R.mode==='road'&&c.y<R.p.y-90||R.mode==='grove'&&c.y<R.fogY-10){R.items.splice(R.items.indexOf(c),1);E(R,'lostitem',{c})}}
  for(const c of R.carry)if(c.hot>0)c.hot=Math.max(.0,c.hot-dt)}
function stepGrove(M,R,I,dt){const p=R.p,k=1-Math.exp(-15*dt),v=T.walk*(1+.055*M.up.boots)*(1+.07*pal(M,6))*(M.tool===7?1.2:1)*(1-.018*R.carry.length);let ix=I.ix||0,iy=I.iy||0;if(p.stun>0)ix=iy=0;if(R.pools&&p.stun<=0){p.stuck=R.pools.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<q.r);if(p.stuck){ix*=.45;iy*=.45}}
  p.vx+=(ix*v-p.vx)*k;p.vy+=(iy*v-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt;if(Math.abs(p.vx)>12)p.face=Math.sign(p.vx);
  for(const s of R.sp){if(s.st!=='up')continue;const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy)||.01,m=s.r+13;if(d<m){p.x=s.x+dx/d*m;p.y=s.y+dy/d*m}}
  p.x=clamp(p.x,24,376);p.y=clamp(p.y,30,R.kind==='keeper'?820:1100);
  const moving=Math.hypot(ix,iy)>.2;let best=null,bd=1e9;for(const s of R.sp){if(s.st!=='up')continue;const d=Math.hypot(p.x-s.x,p.y-s.y)-s.r+22;if(d<T.reach&&d<bd){bd=d;best=s}}
  if(best!==R.target){R.target=best;if(best){nextBeat(R);R.ring.t=.12}}
  if(best){R.ring.t+=dt;if(R.ring.t>R.ring.per+.24)nextBeat(R);if(I.strike)strike(M,R,false,I.weak);R.holdT=I.hold&&!moving?R.holdT+dt:0;if(R.holdT>T.holdAfter&&R.ring.t>=R.ring.per&&R.target)strike(M,R,true)}
  for(const s of R.sp){s.shake=Math.max(0,s.shake-dt);if(s.st==='fall'){s.t+=dt;if(s.t>=T.fallTime)land(M,R,s)}else if(s.st==='up'&&s.burn>0){s.burn-=dt;hurt(M,R,s,power(M)*.55*dt,{x:p.x,y:p.y},1)}}
  if(R.mode!=='grove')return;
  {const warm=pal(M,4),zap=pal(M,8);if(warm)for(const s of R.sp)if(s.st==='up'&&!s.shell&&Math.hypot(s.x-p.x,s.y-p.y)<135+s.r)hurt(M,R,s,power(M)*.12*warm*dt,{x:p.x,y:p.y},1);
    if(zap&&(R.zapT-=dt)<=0){let o=null,b=230;for(const s of R.sp)if(s.st==='up'&&!s.sunk){const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<b){b=d;o=s}}R.zapT=o?6/zap:.4;if(o){E(R,'zap',{x:p.x-26,y:p.y-26,x2:o.x,y2:o.y-o.h*.5});E(R,'pal',{});hurt(M,R,o,power(M)*1.2,{x:p.x,y:p.y})}}if(R.mode!=='grove')return}
  if(R.z===6)R.wind=Math.sin(R.t*.35+1);
  if(R.z===5&&R.kind!=='keeper'){R.tideT-=dt;if(R.tideT<=0){R.tide=(R.tide+1+(rnd()*2|0))%3;R.tideT=7;R.tideOn=0}R.tideOn=(R.tideOn||0)+dt;for(const s of R.sp)s.sunk=s.col===R.tide&&R.tideOn>1.2&&R.tideOn<4?1:0}
  for(const s of R.sp)if(s.q==='walk'&&s.st==='up'){const d=Math.hypot(p.x-s.x,p.y-s.y);s.wt-=dt;if(!s.legs&&d<120&&!s.tired){s.legs=1;s.wt=1.5;const a=Math.atan2(s.y-p.y,s.x-p.x)+rr(-.6,.6);s.wx=Math.cos(a)*74;s.wy=Math.sin(a)*74;E(R,'legs',{x:s.x,y:s.y})}if(s.legs){if(s.wt<=0){s.legs=0;s.tired=1}else{const nx=s.x+s.wx*dt,ny=s.y+s.wy*dt;if(nx>45&&nx<355&&ny>90&&ny<860&&R.sp.every(o=>o===s||o.st!=='up'||Math.hypot(o.x-nx,o.y-ny)>54)){s.x=nx;s.y=ny}else{s.wx*=-1;s.wy*=-1}}}}
  if(R.stray&&!R.stray.got&&Math.hypot(p.x-R.stray.x,p.y-R.stray.y)<44){R.stray.got=true;R.strayGot=true;E(R,'stray',{x:R.stray.x,y:R.stray.y})}
  if(R.event==='meteor'){R.metT-=dt;if(R.metT<=0&&R.t<R.fogT){R.metT=4.6;R.mets.push({x:rr(60,340),y:clamp(p.y+rr(-190,120),90,880),t:1.3})}}
  for(let i=R.mets.length-1;i>=0;i--){const m=R.mets[i];m.t-=dt;if(m.t<=0){R.mets.splice(i,1);E(R,'meteor',{x:m.x,y:m.y});if(Math.hypot(p.x-m.x,p.y-m.y)<42){p.stun=.9;R.combo=0;E(R,'stun',{x:p.x,y:p.y})}R.items.push({f:R.z,sz:0,tr:rollTraits(M,R.z,3,true),ch:0,hot:0,x:m.x,y:m.y,z:5,vx:0,vy:0,vz:170,t:0,no:0})}}
  for(const r of R.qr)stepQR(M,R,r,dt);
  if(R.kind==='keeper'){const K=R.sp[0];R.slamT-=dt;const lvl=R.z<2?1:R.z<6?2:3;if(R.slamT<=0){R.slamT=6.6-R.z*.12;keeperBlow(R,K,p,lvl);E(R,'windup',{x:K.x,y:K.y})}
    for(let i=R.slams.length-1;i>=0;i--){const s=R.slams[i];if(!s.lock&&s.t<.95){s.lock=true;s.x=p.x;s.y=p.y}s.t-=dt;if(s.t<=0){R.slams.splice(i,1);if(R.z===1)R.pools.push({x:s.x,y:s.y,r:50,t:7});const hit=Math.hypot(p.x-s.x,p.y-s.y)<s.r;E(R,'slam',{x:s.x,y:s.y,hit});if(hit&&p.inv<=0){p.stun=1;p.inv=1.3;R.combo=0;R.fogT-=1.5;E(R,'stun',{x:p.x,y:p.y})}}}
    keeperTrick(R,K,p,dt);if(R.t>=R.fogT){R.mode='lost';E(R,'fogged',{n:0})}return}
  const f=R.t-R.fogT;if(f>0){const roll=T.fogRoll*(R.tut||R.event==='calm'?1.5:1);R.fogY=-90+(T.QH+90)*Math.pow(clamp(f/roll,0,1),1.25)}
  if(p.y>T.QH){R.mode='road';p.tx=p.x;p.hop=0;p.v=T.run*.6;R.target=null;R.near=R.fogT&&f>0&&p.y-R.fogY<130;if(R.near)M.stats.whisker++;R.items=[];E(R,'gate',{near:R.near,n:R.carry.length});return}
  if(p.y<R.fogY-6){R.mode='lost';M.stats.lost+=R.carry.length;E(R,'fogged',{n:R.carry.length});R.carry=[]}}
/* how the blows fall */
function keeperBlow(R,K,p,lvl){const S=(x,y,t,r=56,lock=true)=>R.slams.push({x:clamp(x,20,380),y,t,d:t,r,lock}),w=R.z===9?pick([3,4,8]):R.z;
  if(w===3)for(const q of[0,-1,1])S(p.x+q*104,p.y,1.15,50);
  else if(w===4){const a=Math.atan2(p.y-K.y,p.x-K.x);for(let i=0;i<3;i++)S(K.x+Math.cos(a)*(98+i*84),K.y+Math.sin(a)*(98+i*84),.95+i*.22,42)}
  else if(w===8)for(let i=0;i<4;i++)S(p.x,p.y,1+i*.42,40,i===0);
  else for(let i=0;i<lvl;i++)S(p.x,p.y,1.02+i*.62,56,i===0)}
/* and what it does besides */
function keeperTrick(R,K,p,dt){for(let i=R.pools.length-1;i>=0;i--)if((R.pools[i].t-=dt)<=0)R.pools.splice(i,1);
  if(R.z===5){R.tideT-=dt;if(R.tideT<=0){R.tide=R.tide===0?1:0;R.tideT=7.5;R.tideOn=0;E(R,'tide',{x:R.tide?300:100,y:K.y})}R.tideOn=(R.tideOn||0)+dt;K.sunk=R.tide>=0&&R.tideOn>1.4&&R.tideOn<5&&(R.tide?p.x>200:p.x<=200)?1:0;if(K.sunk&&!R.wet){R.wet=1;E(R,'wet',{})}}
  if(R.z===6){R.gustT-=dt;if(R.gustT<=0){R.gustT=7.4;R.gust=2.3;R.gdir=p.x<200?1:-1;E(R,'breath',{x:K.x,y:K.y})}R.gust=Math.max(0,R.gust-dt);const on=R.gust>0&&R.gust<1.4;R.wind=R.gust>0?R.gdir*(on?1:.35):0;if(on&&p.stun<=0){p.x=clamp(p.x+R.gdir*64*dt,24,376);p.y=clamp(p.y+14*dt,30,820)}}
  if(R.z===7){R.swapT-=dt;if(R.swapT<=0){R.swapT=8;K.x=K.x<200?282:118;R.target=null;E(R,'swap',{x:K.x,y:K.y,x0:400-K.x});const dx=p.x-K.x,dy=p.y-K.y,d=Math.hypot(dx,dy)||1;if(d<80){p.y=K.y+80}}}}
function stepQR(M,R,r,dt){r.t-=dt;if(r.st==='out')return;if(r.st==='flat'){if(r.t<=0){r.st='go';r.tg=null}return}
  if(R.t<3)return;const leave=r.c.length>1||R.t>R.fogT-3||r.lv;if(leave){r.lv=1;r.y+=150*dt;r.x+=(200-r.x)*dt;if(r.y>T.QH){r.st='out';if(r.c.length)E(R,'rivalout',{r})}return}
  if(!r.tg||r.tg.st!=='up'||r.tg===R.target){r.tg=null;let b=1e9;for(const s of R.sp)if(s.st==='up'&&s!==R.target&&s.sz<2){const d=Math.hypot(s.x-r.x,s.y-r.y);if(d<b){b=d;r.tg=s}}r.st='go';if(!r.tg){r.lv=1;return}}
  const s=r.tg,dx=s.x-r.x,dy=s.y+6-r.y,d=Math.hypot(dx,dy);r.face=dx<0?-1:1;if(d>s.r+16){r.st='go';r.x+=dx/d*88*dt;r.y+=dy/d*88*dt}else{if(r.st!=='chop'){r.st='chop';r.t=.8}if(r.t<=0){r.t=1.1;E(R,'rchop',{x:s.x,y:s.y,r});hurt(M,R,s,s.max*.085,{x:r.x,y:r.y,rival:r})}}}
function stepRoad(M,R,I,dt){const p=R.p;let sp=T.run*(1+.05*M.up.boots)*(1+.07*pal(M,6))*(M.mount===3?1.18:1)*(1-.016*R.carry.length),grip=9,push=0;const air=p.z>9;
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
  const near=()=>{const q=Math.hypot(p.x-r.x,p.y-r.y);if(q<r.min)r.min=q;return q},got=()=>{if(R.prick>0&&p.inv<=0){R.prick--;E(R,'prick',{x:r.x,y:r.y});p.inv=.5;fool(M,R,r);return}r.st='smug';r.t=0;if(p.inv<=0){E(R,'rhit',{r,x:r.x,y:r.y});bump(M,R,'rival')}},go=s=>{r.st=s;r.t=0},call=()=>E(R,'say',{r,x:r.x,y:r.y});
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
/* KEEPERS: one body each. st is how many times it has cracked, and every crack takes something off it. */
let kc=0;/* the clock the keepers move by: it stands still with reduced motion */
const BODY=[
  (c,st,w,b)=>{ /* Old Mossback: a boulder that grew a meadow */
    for(const q of[-1,1]){C('#4d5a52',q*64,2,26,17);C('#77877b',q*64-4,-4,19,11);if(!(q<0?st>=2:st>=3)){L('#5d6b61',22,q*58,-62,q*80,-44-w*58);C('#8b9b8f',q*80,-44-w*58,19,17)}}
    C('#4d5a52',4,-54+b*.5,78,72);C('#6c7c71',0,-58+b*.5,74,69);C('#8b9b8f',-22,-78+b*.5,42,36);
    x.fillStyle='#2d9f60';x.beginPath();x.moveTo(-72,-64+b);x.quadraticCurveTo(-66,-136+b,0,-138+b);x.quadraticCurveTo(66,-136+b,72,-64+b);for(let i=0;i<7;i++)x.quadraticCurveTo(62-i*21,-88+b+(i%2)*12,52-i*21,-112+b);x.fill();for(let i=0;i<9;i++)C(i%2?'#74e07e':'#4cc46a',-58+i*14.5,-118-sin(i*.39)*18+b,12,10);
    if(st<1){R4('#5b4030',-5,-172+b,10,40,3);C('#1f8a55',0,-186+b,31,25);C('#4cc46a',-8,-193+b,18,14);C('#ffd6e6',10,-184+b,3.4);C('#ffd6e6',-14,-180+b,3.4)}if(st<2)for(const q of[-38,36]){L('#4cc46a',3,q,-130+b,q+2,-146+b);for(let j=0;j<5;j++)C('#fff',q+2+cos(j*1.26)*6,-149+b+sin(j*1.26)*6,4);C('#ffd24a',q+2,-149+b,3.6)}return[-76+b,21]},
  (c,st,w,b)=>{ /* Mother Comb: a hive that is its own queen */
    for(const q of[-1,1])if(!(q<0?st>=2:st>=3)){x.save();x.translate(q*52,-92+b);x.rotate(q*(.3+w*.5+sin(kc*16)*.05));C('#fffbe8bb',q*34,-6,38,18,q*-.2);C('#fffbe877',q*28,20,26,12,q*.3);x.restore()}
    for(let i=0;i<6;i++)C(i%2?'#d98118':'#f3ab35',0,2-i*23+b*i*.18,76-Math.abs(i-1.4)*11-(i>3?8:0),20);for(let i=0;i<6;i++)C('#ffd98a',-34+i*3,-5-i*23+b*i*.18,17-i*1.6,5);
    for(let i=0;i<5;i++){const a=-50+i*25,h=14+hash(i+4)*24;R4('#ffb52e',a-5,-46,10,h+8,5);C('#ffe9a8',a-1.5,-40,1.8,5)}
    if(st<3){const g=-128+b;P('#ffd83d',-28,g+6,-32,g-26,-15,g-11,0,g-34,15,g-11,32,g-26,28,g+6);R4('#d99a12',-28,g+1,56,8,3);C('#ff6fa8',0,g-8,5);if(st<1){C('#7fe9ff',-32,g-27,4);C('#7fe9ff',32,g-27,4);C('#fff',0,g-36,5)}}return[-84+b,20]},
  (c,st,w,b)=>{ /* Shiverjack: thin, tall and all icicles */
    for(const q of[-1,1])if(!(q<0?st>=2:st>=3)){L('#55a9de',13,q*34,-82+b,q*68,-64-w*50,q*82,-32-w*96);for(let i=-1;i<2;i++)P('#d8f4ff',q*82-5+i*9,-34-w*96,q*82+i*13,-62-w*96,q*82+5+i*9,-34-w*96)}
    P('#3f86b8',-58,14,-40,-100+b,40,-100+b,58,14);P('#7cc4ec',-54,12,-38,-98+b,14,-98+b,18,14);P('#c9eeff',-52,10,-38,-98+b,-20,-98+b,-28,12);for(let i=0;i<7;i++)P(i%2?'#7cc4ec':'#c9eeff',-54+i*16,0,-46+i*16,26+hash(i)*12,-38+i*16,0);
    C('#a5dcf7',0,-104+b,47,42);C('#e3f7ff',-9,-112+b,32,26);for(let i=0;i<7;i++){if(st>0&&i%4===0||st>2&&i%2)continue;const a=-2.62+i*.35;P(i%2?'#e3f7ff':'#7cc4ec',cos(a-.17)*42,-106+b+sin(a-.17)*38,cos(a)*(78+(i%2)*14),-106+b+sin(a)*(72+(i%2)*16),cos(a+.17)*42,-106+b+sin(a+.17)*38)}
    R4('#e2574c',-44,-70+b,88,15,7);P('#c9443d',20,-60+b,44,-58+b,50,-22+b,30,-20+b);return[-104+b,18]},
  (c,st,w,b)=>{ /* The Choirmaster: a rose in a tail coat, with a baton for each beat */
    P('#241631',-50,16,-34,-92+b,34,-92+b,50,16,22,2,0,20,-22,2);P('#3b2650',-46,12,-34,-92+b,0,-88+b,-8,4);P('#fff5dc',-11,-90+b,11,-90+b,5,-42,0,-32,-5,-42);P('#ff5d98',-14,-84+b,0,-78+b,-14,-71+b);P('#ff5d98',14,-84+b,0,-78+b,14,-71+b);for(let i=0;i<3;i++)C('#ffd24a',0,-62+i*10,2.4);
    for(const q of[-1,1])if(!(q<0?st>=2:st>=3)){const u=sin(kc*3.6+(q>0?1.6:0))*12*(1-w);L('#241631',15,q*32,-80+b,q*60,-62,q*74,-92-w*34-u);C('#fff5dc',q*75,-96-w*34-u,10);L('#f6e7c8',4,q*75,-96-w*34-u,q*(66+w*18),-136-w*34-u)}
    for(let k=0;k<3;k++)for(let i=0;i<9-k*2;i++){if(k===0&&(st>0&&i%4===1||st>2&&i%2))continue;const n=9-k*2,a=i*TAU/n+k*.4+sin(kc)*.03;C(k===0?'#a8336f':k===1?(i%2?'#d94f8f':'#e8649f'):'#ff86ba',cos(a)*(44-k*13),-122+b+sin(a)*(40-k*12),26-k*3,23-k*3)}C('#ffc0dd',0,-118+b,31,29);return[-120+b,13]},
  (c,st,w,b)=>{ /* Grandfather Kiln: an old oven with a fire for a mouth */
    for(const q of[-1,1]){R4('#3a1a20',q*46-14,-2,28,18,5);if(!(q<0?st>=2:st>=3)){L('#3f2228',15,q*58,-70,q*82,-58-w*48);R4('#8a8f9c',q*82-15,-74-w*50,30,21,6);R4('#b9bec9',q*82-15,-74-w*50,30,8,4)}}
    P('#6d2c26',-70,8,-62,-104+b,-34,-132+b,34,-132+b,62,-104+b,70,8);P('#a8493a',-66,6,-58,-102+b,-32,-129+b,20,-129+b,40,-104+b,42,6);for(let r=0;r<7;r++)for(let i=0;i<4;i++){const X1=-54+i*29+(r%2)*13,Y=-112+r*17;if(X1>46||st*3>hash(r*5+i)*12)continue;R4(hash(r+i*3)>.5?'#c2634c':'#8c3a30',X1,Y+b*.5,24,12,3)}
    R4('#5a2420',-22,-168+b,44,42,4);R4('#7d362d',-28,-174+b,56,12,4);if(!calm)for(let i=0;i<4;i++){const u=(kc*.5+i*.25)%1;x.globalAlpha=(1-u)*.5;C(w?'#ff9a4a':'#d9c6c6',sin(u*6+i)*9,-176-u*46+b,8+u*13)}x.globalAlpha=1;
    x.fillStyle='#2a0d10';x.beginPath();x.arc(0,-28,32,Math.PI,TAU);x.lineTo(32,4);x.lineTo(-32,4);x.fill();for(let i=0;i<5;i++){const h=(20+w*16)*(1+sin(kc*9+i*2)*.2);P(i%2?'#ffd07a':'#ff7a3c',-27+i*11,3,-20+i*11,-h,-11+i*11,3)}L('#8a8f9c',4,-32,-12,32,-12);for(const q of[-30,30])P('#f1e3d6',q*.3,-72+b,q*1.5,-76+b,q*1.7,-58+b,q*.9,-62+b);return[-94+b,24]},
  (c,st,w,b)=>{ /* Barnacle Bess: a crab in a very old shell */
    for(const q of[-1,1]){for(let i=0;i<3;i++)L('#a83c50',8,q*46,-14,q*(74+i*4),-22+i*13,q*(84-i*6),8+i*6);if(!(q<0?st>=2:st>=3)){const gx=q*88,gy=-62-w*52+b;L('#a83c50',15,q*54,-40,q*80,-40-w*20,gx,gy);C('#e2657a',gx,gy-8,23,21);P('#1d6b82',gx-q*3,gy-8,gx-q*13,gy-38,gx+q*9,gy-36);C('#ff9aa8',gx-7,gy-14,8,6)}}
    x.fillStyle='#8a5a34';x.beginPath();x.moveTo(-64,-20);x.quadraticCurveTo(-70,-116+b,-4,-142+b);x.quadraticCurveTo(70,-116+b,64,-20);x.fill();x.fillStyle='#d79c62';x.beginPath();x.moveTo(-60,-22);x.quadraticCurveTo(-66,-112+b,-6,-138+b);x.quadraticCurveTo(38,-116+b,36,-22);x.fill();for(let i=0;i<4;i++)L('#f4cf9a',5,-54+i*6,-40-i*24+b*.5,-20+i*9,-54-i*23+b*.5,30-i*2,-46-i*22+b*.5);for(const [X1,Y,r] of[[-38,-106,10],[42,-84,11],[16,-128,8],[-50,-60,8]]){if(st>1&&r>9)continue;C('#cfe3dc',X1,Y+b,r,r*.9);C('#5f7f7a',X1,Y+b-1,r*.45,r*.4)}
    C('#a83c50',0,-26,68,36);C('#e2657a',0,-31,63,31);C('#ff9aa8',-20,-44,27,12);return[-66+b,20,1]},
  (c,st,w,b)=>{ /* Whistling Tor: stones the wind stacked, never quite touching */
    for(const q of[-1,1])if(!(q<0?st>=2:st>=3)){const gy=-58-w*64+b*2;C('#5b708c',q*88,gy+3,21,16);C('#b4c6da',q*88-3,gy-2,17,11)}
    const n=5-(st>2?1:0);for(let i=0;i<n;i++){const s=sin(kc*1.3+i*.8)*(calm?0:3+w*5),r=[70,60,58,38,24][i],Y=-4-[0,30,66,112,142][i]+b*i*.3;C('#5b708c',s+3,Y+4,r,[20,20,32,19,13][i]);C('#93a9c2',s,Y,r,[18,18,31,17,12][i]);C('#cddbe8',s-r*.25,Y-6,r*.6,[8,8,18,8,6][i])}
    if(st<2){const g=-166+b;L('#e6edf5',4,0,g+14,0,g-10);x.save();x.translate(0,g-12);x.rotate(kc*5);for(let i=0;i<4;i++){x.rotate(1.571);P(i%2?'#ff8370':'#ffd24a',0,0,20,-12,22,2)}x.restore();C('#fff',0,g-12,4)}
    x.strokeStyle='#dfeaf4';x.lineWidth=3;if(!calm)for(let i=0;i<3;i++){const a=kc*2.2+i*2.1;x.globalAlpha=.5;x.beginPath();x.ellipse(0,-20-i*42,92-i*14,20,0,a,a+1.5);x.stroke()}x.globalAlpha=1;return[-72+b,20]},
  (c,st,w,b)=>{ /* The Two-Faced One: a mask split down the middle */
    P('#2b1f57',-46,16,-34,-50+b,34,-50+b,46,16);for(const q of[-1,1])if(!(q<0?st>=2:st>=3)){L('#2b1f57',13,q*32,-44,q*70,-50-w*52);P(q<0?'#f6ecff':'#6a3fc4',q*70,-76-w*52,q*70+15,-52-w*52,q*70,-28-w*52,q*70-15,-52-w*52)}
    const top=-158+b;P('#f6ecff',0,top,-46,-132+b,-58,-88+b,-34,-44+b,0,-26+b);P('#cdb2ff',-46,-132+b,-58,-88+b,-34,-44+b,-30,-88+b);P('#6a3fc4',0,top,46,-132+b,58,-88+b,34,-44+b,0,-26+b);P('#4a2798',46,-132+b,58,-88+b,34,-44+b,30,-88+b);
    if(st<1){P('#dabfff',-44,-130+b,-66,-172+b,-20,-148+b);P('#4a2798',44,-130+b,66,-172+b,20,-148+b)}L('#ffd24a',4,0,top,-5,-122+b,5,-98+b,-4,-62+b,0,-26+b);return[-92+b,20]},
  (c,st,w,b)=>{ /* Lord Clatter: a suit of armour the storm put on */
    for(const q of[-1,1]){R4('#2a3450',q*26-15,-16,30,32,6);if(!(q<0?st>=2:st>=3)){C('#3d4a6c',q*56,-84+b,25,22);C('#9fb0d4',q*56-4,-90+b,18,13);L('#3d4a6c',15,q*62,-76+b,q*82,-50-w*56);R4('#8b9cc2',q*82-15,-62-w*58,30,27,8);for(let i=0;i<3;i++)L('#3d4a6c',2.4,q*82-8+i*8,-58-w*58,q*82-8+i*8,-44-w*58)}}
    P('#35415f',-52,-8,-50,-98+b,50,-98+b,52,-8,0,8);P('#7e8fb8',-48,-10,-46,-94+b,12,-94+b,6,2);P('#aebde0',-46,-30,-46,-94+b,-28,-94+b,-34,-24);glyph(8,0,-44,18,'#ffe45a','#c79a14');
    R4('#2a3450',-38,-146+b,76,62,18);R4('#8b9cc2',-36,-146+b,62,58,16);R4('#aebde0',-34,-144+b,24,52,12);R4('#141a2c',-31,-124+b,62,25,9);for(let i=0;i<4;i++)L('#35415f',3,-15+i*10,-92+b,-15+i*10,-86+b);
    if(st<2){const g=-146+b;P('#ffe45a',4,g+4,-16,g-26,0,g-24,-10,g-54,24,g-20,8,g-22,20,g+2)}if(st<1)for(const q of[-1,1])P('#c79a14',q*34,-132+b,q*62,-164+b,q*44,-120+b);return[-112+b,16,2]},
  (c,st,w,b)=>{ /* The Hush: a night with a hood on */
    halo('#5b63d8',0,-70,150,.5);for(const q of[-1,1])if(!(q<0?st>=2:st>=3)){x.fillStyle='#14132e';x.beginPath();x.moveTo(q*34,-92+b);x.quadraticCurveTo(q*92,-96-w*40,q*96,-40-w*74);x.quadraticCurveTo(q*64,-52-w*30,q*40,-36);x.fill();C('#a6b9ff',q*94,-38-w*74,8,10)}
    x.fillStyle='#0b0a1c';x.beginPath();x.moveTo(0,-182+b);x.bezierCurveTo(-58,-164+b,-54,-90+b,-76,18);for(let i=0;i<6;i++)x.quadraticCurveTo(-63+i*25,-6+(calm?0:sin(kc*2+i)*5),-50+i*25,18);x.bezierCurveTo(54,-90+b,58,-164+b,0,-182+b);x.fill();x.fillStyle='#1f1e46';x.beginPath();x.moveTo(-2,-176+b);x.bezierCurveTo(-52,-158+b,-50,-88+b,-68,8);x.lineTo(-34,2);x.bezierCurveTo(-34,-70,-40,-130+b,-2,-176+b);x.fill();
    C('#04040c',0,-106+b,38,43);for(let i=0;i<13;i++){const X1=(hash(i+2)-.5)*96*(.5+hash(i*3)*.5),Y=-46+hash(i*5)*48;star(i%3?'#cfd8ff':'#ffe9a0',X1,Y,(1.6+hash(i)*2.6)*(1+(calm?0:sin(kc*2+i)*.3)),i)}
    for(let i=0;i<st*3;i++){const a=i*2.1+1;halo('#fff3b8',cos(a)*44,-76+sin(a)*52,26,.8);star('#fff3b8',cos(a)*44,-76+sin(a)*52,7,a)}return[-108+b,18,3]}];
function keeper(K,t,px,py,z,wind,dmg,o={}){const c=PAL[z].c,X0=K.x+(K.shake>0&&!calm?sin(t*70)*3:0),y=K.y,b=calm?0:sin(t*(o.sleep?1:1.7))*3,st=K.stage||0;shadow(X0,y+12*(o.s||1),92*(o.s||1),30*(o.s||1),.34);x.save();x.translate(X0,y);if(o.s)x.scale(o.s,o.s);if(o.face)x.scale(o.face,1);
  kc=calm?0:clock;const [ey,g,kind]=BODY[z](c,st,wind,b),lx=clamp((px-X0)/40,-4,4),ly=clamp((py-y-ey-20)/40,-3,4);
  for(let i=0;i<st*3;i++){const a=(i%2?-1:1)*(16+hash(i+3)*30),h=hash(i*7+2)*70+18;L('#1d184388',5,a,-h,a+hash(i)*22-11,-h+16,a+hash(i*2)*22-11,-h+28);L('#ffffffdd',2.4,a,-h,a+hash(i)*22-11,-h+16,a+hash(i*2)*22-11,-h+28)}
  const dark=kind===2||kind===3,ink=dark?(kind===3?'#cfd8ff':'#ffe45a'):'#1d1843';
  if(kind===1)for(const q of[-g,g])L('#e2657a',7,q,ey+24,q,ey+6);
  if(o.sleep||o.blank){for(const q of[-g,g]){x.strokeStyle=ink;x.lineWidth=4;x.lineCap='round';x.beginPath();x.arc(q,ey-3,8,.35,2.8);x.stroke()}}
  else if(dmg>0)for(const q of[-g,g])L(ink,5,q-7,ey-6,q+7,ey,q-7,ey+6);
  else if(dark)for(const q of[-g,g]){halo(ink,q,ey,20,.6);C(ink,q,ey,7.5,wind>.1||st>1?5:8);C('#fff',q+lx*.8,ey+ly*.6-1,2.6)}
  else for(const q of[-g,g]){const k=g<16?.74:1;C('#fff8e0',q,ey,13*k,14*k);C('#1d1843',q+lx*k,ey+ly*k,6.5*k,7.5*k);C('#fff',q+lx*k+2,ey+ly*k-3,2.2);const an=wind>.1||st>1?5:0;L('#1d1843',5*k,q-12*k,ey-17*k+(q<0?-an:an),q+11*k,ey-17*k+(q<0?an:-an))}
  if(z!==4&&kind!==2){const my=ey+(g<16?17:25);if(wind>.1||dmg>0){C(dark?'#cfd8ff':'#3a1238',0,my,g<16?8:13,g<16?7:10)}else if(!o.sleep){x.strokeStyle=ink;x.lineWidth=3.6;x.beginPath();x.arc(0,my-6,9,.5,2.64);x.stroke()}}
  if(K.shell>0){x.globalAlpha=.5;P('#eaffff',-66,16,-76,-60,-48,-150,0,-184,48,-150,76,-60,66,16);x.globalAlpha=.9;L('#fff',5,-54,-46,-38,-112);L('#fff',5,-34,-34,-22,-82);x.globalAlpha=1}
  x.restore();if(o.sleep&&!calm)for(let i=0;i<3;i++){const u=(t*.3+i*.33)%1;x.globalAlpha=sin(u*3.14)*.9;TX('z',X0+26+u*22+i*3,y-64-u*40,10+u*9,'#fff5dc','#1d1843',3)}x.globalAlpha=1}
/* ground: one tile per place, painted once and repeated */
const tiles={};let tileS=0;
function tile(z,k,sc){if(tileS!==sc){for(const q in tiles)delete tiles[q];tileS=sc}const id=z+k;if(tiles[id])return tiles[id];const g=document.createElement('canvas');g.width=Math.ceil(400*sc);g.height=Math.ceil(400*sc);const o=x;x=g.getContext('2d');x.scale(g.width/400,g.height/400);const p=PAL[Math.min(z,9)];
  const wrap=(X,Y,f)=>{for(const d of[-400,0,400])if(Y+d>-70&&Y+d<470)f(X,Y+d)};let h=z*50+(k==='r'?900:0);const n=()=>hash(++h);
  if(k==='y'){x.fillStyle='#2b3f6b';x.fillRect(0,0,400,400);for(let i=0;i<26;i++)wrap(n()*400,n()*400,(X,Y)=>C(i%2?'#31487a':'#273a63',X,Y,30+hash(i)*34,18+hash(i+9)*16));for(let i=0;i<40;i++)wrap(n()*400,n()*400,(X,Y)=>{L('#4d6aa3',2.4,X,Y,X-3,Y-7);L('#4d6aa3',2.4,X+3,Y,X+5,Y-6)});for(let i=0;i<14;i++)wrap(n()*400,n()*400,(X,Y)=>{const c=['#ffd9f0','#fff3b8','#bfe6ff'][i%3];for(let j=0;j<4;j++)C(c,X+cos(j*1.57)*3,Y+sin(j*1.57)*3,2.4);C('#ffb74a',X,Y,1.8)})}
  else{x.fillStyle=p.g;x.fillRect(0,0,400,400);for(let i=0;i<22;i++)wrap(n()*400,n()*400,(X,Y)=>C(p.g2,X,Y,26+hash(i)*40,16+hash(i+4)*20));
    if(k==='r'){x.fillStyle=p.r2;x.beginPath();x.moveTo(20,0);for(let i=0;i<=8;i++)x.lineTo(16+sin(i*TAU/8)*6,i*50);for(let i=8;i>=0;i--)x.lineTo(384+sin(i*TAU/8+2)*6,i*50);x.fill();x.fillStyle=p.road;x.beginPath();for(let i=0;i<=8;i++)x.lineTo(25+sin(i*TAU/8)*6,i*50);for(let i=8;i>=0;i--)x.lineTo(375+sin(i*TAU/8+2)*6,i*50);x.fill();for(let i=0;i<26;i++)wrap(45+n()*310,n()*400,(X,Y)=>C(p.r2,X,Y,4+hash(i)*9,3+hash(i)*4));for(let i=0;i<2;i++)wrap(200,100+i*200,(X,Y)=>L(p.r2,7,X-26,Y-9,X,Y+9,X+26,Y-9))}
    if(k!=='r')for(let i=0;i<5;i++)wrap(30+n()*340,i*80+n()*50,(X,Y)=>{const s=.8+hash(i+z)*.5;switch(z){
      case 0:C('#256b4d',X,Y,34*s,19*s);for(let j=0;j<9;j++){const a=j*2.4,q=Math.sqrt(j/9);glyph(0,X+cos(a)*q*27*s,Y+sin(a)*q*14*s,5,j%2?'#5cc08f':'#46a97a')}break;
      case 1:for(let j=0;j<7;j++){const a=j*1.047,hx=j?X+cos(a)*19:X,hy=j?Y+sin(a)*12:Y;x.beginPath();for(let q=0;q<6;q++)x[q?'lineTo':'moveTo'](hx+cos(q*1.047+.52)*10,hy+sin(q*1.047+.52)*6.3);x.closePath();x.fillStyle=j%3?'#97591f':'#e0962c';x.fill()}break;
      case 2:C('#5b99c0',X,Y,38*s,18*s);C('#a8d8ee',X,Y-1.5,35*s,16*s);L('#e9f8ff',2.4,X-20*s,Y-2,X-4,Y+4,X+6,Y-5,X+22*s,Y+1);break;
      case 3:x.strokeStyle='#372748';x.lineWidth=5;x.beginPath();x.moveTo(X-36*s,Y);x.bezierCurveTo(X-12,Y-24,X+10,Y+22,X+36*s,Y-4);x.stroke();for(let j=0;j<4;j++)P('#372748',X-24+j*16,Y-5+(j%2)*5,X-19+j*16,Y-16+(j%2)*26,X-14+j*16,Y-5+(j%2)*5);break;
      case 4:for(const [c,w] of[['#2a1018',9],['#ff6a2e',4.5],['#ffd07a',1.7]])L(c,w,X-34*s,Y+5,X-14*s,Y-6,X+2,Y+4,X+17*s,Y-8,X+35*s,Y-2);break;
      case 5:C('#12505f',X,Y,36*s,18*s);C('#39a9bd',X,Y-1,33*s,15.5*s);C('#7fdbe4',X-8*s,Y-5*s,14*s,4*s);star('#ff9d7a',X+17*s,Y+4,6,.4);break;
      case 6:x.strokeStyle='#8aa7c6';x.lineWidth=4;for(let j=0;j<3;j++){x.beginPath();x.arc(X+j*4,Y,(10+j*9)*s,2.6+j*.3,5.9);x.stroke()}break;
      case 7:P('#4a4185',X,Y-15*s,X+32*s,Y,X,Y+15*s,X-32*s,Y);P('#6a5db5',X,Y-15*s,X+4,Y+3,X,Y+15*s,X-32*s,Y);P('#8f80da',X-9,Y-7,X+2,Y-12,X-4,Y+2,X-15,Y+2);break;
      case 8:C('#232c45',X,Y,36*s,16*s);C('#4d5d85',X,Y-1,33*s,13.5*s);L('#93a7d8',2.4,X-15*s,Y-4,X+4,Y-5);break;
      case 9:{const q=[];for(let j=0;j<5;j++)q.push(X-32*s+j*16*s,Y-13+hash(i*9+j)*26);L('#34336b',1.8,...q);for(let j=0;j<5;j++)star('#8f9de8',q[j*2],q[j*2+1],j%2?4:5.5)}}});
    const N=k==='r'?14:34;for(let i=0;i<N;i++){const X0=k==='r'?(i%2?n()*14:386+n()*14):n()*400;wrap(X0,n()*400,(X,Y)=>{switch(z){
      case 0:if(i%3)glyph(0,X,Y,5,i%2?'#56b98a':'#4aa87b');else{C('#fff6d8',X,Y,3);C('#ffd24a',X,Y,1.4)}break;case 1:C(i%2?'#c9863f':'#8f5626',X,Y,6,4);if(i%5===0)glyph(1,X,Y-5,5,'#ffc244');break;
      case 2:if(i%3)C('#d8f0fa',X,Y,8,4);else glyph(2,X,Y,5,'#ffffffbb');break;case 3:L('#7a5fa0',3,X,Y,X+8,Y-7,X+15,Y-3);if(i%3===0)C('#ff86ba',X+8,Y-8,3);break;
      case 4:L(i%3?'#3d1d27':'#ff7a3c',2.5,X-9,Y,X-2,Y+4,X+3,Y-2,X+10,Y+2);break;case 5:x.strokeStyle='#4fb3c4';x.lineWidth=2.5;x.beginPath();x.arc(X,Y,8,3.5,5.9);x.stroke();if(i%5===0)star('#ffb38a',X+12,Y,6,1);break;
      case 6:L('#9db8d3',3,X-10,Y,X+10,Y-2);if(i%4===0)C('#e9f1f8',X,Y,7,4);break;case 7:P('#4d4588',X,Y-7,X+4,Y,X,Y+7,X-4,Y);break;
      case 8:C('#28324d',X,Y,10,4);if(i%5===0)glyph(8,X,Y-3,6,'#ffe45a88');break;case 9:star(i%4?'#3d3c78':'#a6b9ff',X,Y,i%4?3:4);break}})}}
  x=o;return tiles[id]=g}
function ground(z,k,y0,y1,sc){if(y1<=y0)return;const g=tile(z,k,sc),n=Math.ceil(O/400),g2=n&&k==='r'?tile(z,'g',sc):g;x.save();x.beginPath();x.rect(-O-30,y0,460+2*O,y1-y0);x.clip();for(let y=Math.floor(y0/400)*400;y<y1;y+=400)for(let i=-n;i<=n;i++){if(!i){x.drawImage(g,0,y,400,400.6);continue}x.save();x.translate(i*400,0);if(i%2){x.translate(400,0);x.scale(-1,1)}x.drawImage(g2,-.4,y,400.8,400.6);x.restore()}
  x.restore()}
/* beside the path: a dim wood of crystals, so it is plain where you can and can't walk */
function wood(z,k,y0,y1){if(!O||y1<=y0)return;x.save();x.beginPath();x.rect(-O-30,y0,460+2*O,y1-y0);x.clip();{for(let r=Math.floor(y0/74)-1;r<=y1/74+3;r++)for(const s of[-1,1]){const h=r*31+(s>0?7:0)+z*13+5000,e=k==='y'?70:46;for(let X=e+hash(h)*60,i=0;X<O+40;X+=80+hash(h+i*5+2)*90,i++){const bx=s<0?-X:400+X,by=r*74+hash(h+i*3)*60,l=44+hash(h+i*7)*60;if(k!=='y'&&hash(h+i*11)<.36){x.globalAlpha=.85;prop(z,hash(h+i*13)*3|0,bx,by,.8+hash(h+i)*.4,hash(h+i*2)<.5?1:-1);x.globalAlpha=1;continue}base(bx,by,15,z);spire(bx,by,bx+(hash(h+i)-.5)*22,by-l,13,z,{t:0,glow:.1})}}
    for(const s of[0,1]){const a=s?400:0,b=s?460:-60,q=x.createLinearGradient(a,0,b,0);q.addColorStop(0,'#120f2e00');q.addColorStop(1,'#120f2e94');x.fillStyle=q;x.fillRect(s?400:-O-30,y0,O+30,y1-y0)}}x.restore()}
/* SCENERY: what stands at the edges of each place. Every thing is painted once and kept as a small picture. */
const PROP=[
  [()=>{R4('#5b4030',-6,-40,12,42,4);C('#1f6a49',-18,-52,24,22);C('#1f6a49',18,-50,24,21);C('#2b8a5c',0,-70,30,28);C('#3ba56e',-9,-78,17,14);C('#3ba56e',-24,-56,11,9);for(let i=0;i<6;i++)C('#ffd6e6',-24+i*10,-60-(i%3)*12,3)},
   ()=>{for(const [a,b,s] of[[-14,0,1],[12,2,.72],[-2,6,.5]]){R4('#f2e6cf',a-5*s,b-26*s,10*s,26*s,4*s);x.fillStyle='#e2574c';x.beginPath();x.ellipse(a,b-24*s,20*s,18*s,0,Math.PI,TAU);x.fill();C('#c9443d',a,b-24*s,20*s,4*s);C('#fff5dc',a-8*s,b-32*s,3.6*s,3*s);C('#fff5dc',a+5*s,b-36*s,3*s,2.6*s);C('#fff5dc',a+11*s,b-29*s,2.4*s,2*s)}},
   ()=>{for(let i=0;i<7;i++){const a=-1.57+(i-3)*.34;L(i%2?'#4fbf7c':'#2f9a63',5,0,0,cos(a)*20,sin(a)*20,cos(a)*30,sin(a)*24)}for(const [a,b] of[[-15,-22],[3,-31],[18,-20]]){for(let j=0;j<5;j++)C('#fff8e0',a+cos(j*1.257)*5,b+sin(j*1.257)*5,3.6);C('#ffc93a',a,b,3)}}],
  [()=>{R4('#6a4426',-7,-46,14,48,4);L('#6a4426',6,0,-34,20,-54);for(const [a,b,r] of[[-16,-58,22],[18,-62,20],[0,-78,26]])C('#c8761d',a,b,r,r*.86);for(const [a,b,r] of[[-6,-84,15],[-22,-62,11],[16,-68,10]])C('#f0a437',a,b,r,r*.8);C('#8a531c',22,-38,9,12);for(let i=0;i<3;i++)L('#b8742c',2,15,-44+i*6,29,-44+i*6)},
   ()=>{for(let i=0;i<5;i++)C(i%2?'#d98f2b':'#f2b348',0,-8-i*11,25-i*4.2-(i?0:3),9);C('#5a3414',0,-14,7,8);C('#ffe28a',-9,-41,5,3);for(const [a,b] of[[-24,-44],[25,-30],[16,-58]]){C('#fffbe8',a+3,b-4,4,2.6,.5);C('#ffd24a',a,b,4,3);L('#3a2410',1.6,a-.5,b-3,a-.5,b+3)}},
   ()=>{R4('#8a5a2c',-15,-26,30,28,9);R4('#a9713a',-15,-26,11,28,8);C('#ffb52e',0,-26,15,6);C('#ffb52e',-11,-18,4,9);C('#ffd775',-4,-27,7,2.4)}],
  [()=>{R4('#5d4a45',-4,-12,8,14,2);for(let i=0;i<4;i++){const w=30-i*6,y=-8-i*20;P('#2f6a72',-w,y,0,y-34,w,y);P('#245660',0,y-34,w,y,2,y);P('#f4fbff',-w*.72,y-9,0,y-34,w*.6,y-12,w*.25,y-9,0,y-14,-w*.35,y-7)}},
   ()=>{C('#d5ebf5',0,-12,24,18);C('#f6fcff',-3,-15,20,15);C('#d5ebf5',0,-40,17,15);C('#f6fcff',-2,-42,14,12);C('#223',-7,-43,2.2);C('#223',4,-43,2.2);P('#ff9a3c',-2,-39,-16,-36,-2,-35);L('#6b4a34',3,18,-22,33,-36);L('#6b4a34',3,-20,-22,-34,-30);R4('#e2574c',-14,-30,28,6,3);R4('#e2574c',7,-28,7,17,3)},
   ()=>{P('#4b97c4',-22,2,-13,-30,-3,-6,5,-46,15,-10,24,-24,27,2);P('#a9dcf5',-22,2,-13,-30,-7,2);P('#dcf4ff',-3,2,5,-46,6,2);P('#a9dcf5',16,2,24,-24,21,2)}],
  [()=>{x.strokeStyle='#33203f';x.lineCap='round';x.lineWidth=13;x.beginPath();x.moveTo(4,2);x.bezierCurveTo(-26,-34,30,-60,-4,-92);x.bezierCurveTo(-20,-106,-34,-88,-20,-80);x.stroke();x.strokeStyle='#6a4480';x.lineWidth=5;x.stroke();for(const [a,b,c] of[[-8,-18,-1],[9,-40,1],[10,-66,1],[-12,-98,-1]])P('#33203f',a,b-6,a+c*15,b-3,a,b+6);C('#ff86ba',-19,-80,8);C('#ffd6ee',-21,-82,4)},
   ()=>{L('#4f8a5e',6,0,2,-3,-34);C('#4f8a5e',12,-14,13,6,-.5);for(let i=0;i<7;i++){const a=i*TAU/7;C(i%2?'#d94f8f':'#ff86ba',-3+cos(a)*15,-50+sin(a)*13,13,11)}C('#ffb3dc',-3,-50,14,12);x.strokeStyle='#bf4186';x.lineWidth=3;x.beginPath();x.arc(-3,-50,7,0,4.4);x.stroke()},
   ()=>{for(let i=0;i<4;i++){const a=-26+i*16;L('#33203f',5,a,2,a+8,-16-(i%2)*9,a+18,2)}for(let i=0;i<4;i++)C('#ff86ba',-18+i*13,-16-(i%2)*7,4.5)}],
  [()=>{L('#2a141c',13,0,2,-2,-40,6,-74);L('#2a141c',7,-1,-40,-22,-64,-20,-84);L('#2a141c',6,4,-56,24,-70,26,-92);L('#2a141c',4,-20,-64,-34,-70);L('#ff7a3c',2.6,0,-4,-2,-22,1,-38);L('#ffb04a',2,2,-48,5,-66);for(const [a,b] of[[-20,-86],[26,-94],[6,-78]]){C('#ff7a3c',a,b,4);C('#ffe5a8',a,b,2)}},
   ()=>{P('#4a2630',-17,2,-12,-40,12,-40,17,2);P('#6b3a42',-17,2,-12,-40,-3,-40,-5,2);R4('#7d454b',-16,-46,32,9,4);P('#ff7a3c',-11,-45,-13,-62,-5,-55,0,-78,7,-56,14,-64,11,-45);P('#ffe5a8',-5,-45,-5,-54,0,-64,5,-54,5,-45)},
   ()=>{P('#3a1c26',-26,2,-18,-16,-4,-22,8,-14,20,-18,27,2);P('#552c35',-26,2,-18,-16,-4,-22,-8,2);L('#ff7a3c',3,-12,-2,-4,-10,2,-4,12,-11)}],
  [()=>{for(const [a,b,c,d] of[[0,-20,-22,-62],[0,-26,4,-84],[0,-18,24,-56],[-12,-42,-32,-52],[3,-52,18,-76]]){L('#c2486a',12,0,0,a,b,c,d);}for(const [c,d] of[[-22,-62],[4,-84],[24,-56],[-32,-52],[18,-76]]){C('#ff8aa0',c,d,8);C('#ffc4cc',c-2,d-2,3.6)}},
   ()=>{x.fillStyle='#e6b58a';x.beginPath();x.moveTo(-26,2);x.quadraticCurveTo(-34,-38,0,-46);x.quadraticCurveTo(34,-38,26,2);x.closePath();x.fill();for(let i=0;i<5;i++)L(i%2?'#fff0d6':'#c78d60',4,0,-2,-22+i*11,-28-(i===2?14:i%2?10:0));C('#c78d60',0,0,9,5)},
   ()=>{for(let i=0;i<5;i++){const a=-22+i*11,h=26+hash(i+3)*26;x.strokeStyle=i%2?'#2fa487':'#1c7f74';x.lineWidth=7;x.beginPath();x.moveTo(a,2);x.quadraticCurveTo(a+12,-h*.5,a-3,-h);x.stroke()}}],
  [()=>{L('#4d4e63',9,-10,2,-4,-38,14,-64);L('#4d4e63',5,-2,-36,18,-44);for(const [a,b,r] of[[22,-70,19],[36,-60,13],[24,-46,13]])C('#5f8f87',a,b,r,r*.5,.15);for(const [a,b,r] of[[18,-74,12],[33,-63,8]])C('#86b5a8',a,b,r,r*.44,.15)},
   ()=>{R4('#e6edf5',-3,-62,6,64,2);R4('#a9b8cc',0,-62,3,64,1);for(let i=0;i<4;i++){x.save();x.translate(0,-64);x.rotate(i*1.571+.4);P(i%2?'#ff8370':'#ffd24a',0,0,24,-14,26,2);P('#0001',0,0,26,2,13,2);x.restore()}C('#fff',0,-64,4.5)},
   ()=>{for(let i=0;i<4;i++){const w=22-i*4.6;C('#7c93b0',(i%2?3:-2),-6-i*13,w,8.5);C('#c4d3e3',(i%2?3:-2)-w*.2,-8.5-i*13,w*.7,5)}}],
  [()=>{R4('#3a2f6b',-21,-84,42,86,20);R4('#c9b4ff',-15,-78,30,72,15);R4('#7c68c9',-15,-50,30,44,12);x.save();x.beginPath();x.roundRect?x.roundRect(-15,-78,30,72,15):x.rect(-15,-78,30,72);x.clip();x.globalAlpha=.6;P('#fff',-18,-40,8,-82,18,-82,-18,-26);P('#fff',-18,-14,18,-62,18,-56,-18,-6);x.restore();C('#ffd24a',0,-84,6)},
   ()=>{for(const [a,h,w,l] of[[-15,40,10,-7],[15,46,11,6],[0,72,13,0]]){P('#5c3fae',a-w,2,a+l-w*.7,-h*.8,a+l,-h,a+l+w*.7,-h*.78,a+w,2);P('#dabfff',a-w,2,a+l-w*.7,-h*.8,a+l,-h,a+l-1,2)}},
   ()=>{for(const [a,b,s] of[[-14,0,1],[10,3,1.25],[24,-6,.7]]){P('#8a60e0',a,b-22*s,a+10*s,b-10*s,a,b+2*s,a-10*s,b-10*s);P('#f0dcff',a,b-22*s,a,b+2*s,a-10*s,b-10*s)}}],
  [()=>{P('#1c243a',-17,2,-5,-76,5,-76,17,2);P('#4a5878',-17,2,-5,-76,-1,-76,-6,2);for(let i=0;i<3;i++)L('#8fa0c0',4,-13+i*3,-14-i*19,13-i*3,-22-i*19);C('#8fa0c0',0,-82,9);C('#ffe45a',0,-83,5.5);halo('#ffe45a',0,-83,26,.6);L('#fff6a0',2.4,8,-88,17,-96,15,-88,26,-98)},
   ()=>{P('#5d6b8c',-15,2,-13,-58,-2,-64,5,-54,13,-60,15,2);P('#8493b5',-15,2,-13,-58,-5,-61,-5,2);R4('#717f9f',-20,-6,40,9,3);for(let i=0;i<3;i++)L('#3f4b69',2,-6+i*7,-10,-6+i*7,-48)},
   ()=>{C('#28324d',0,-10,24,14);C('#3a4666',-10,-18,15,12);C('#3a4666',10,-22,17,13);P('#ffe45a',3,-16,-7,0,0,0,-4,13,9,-5,2,-5,8,-16)}],
  [()=>{P('#0b0a1c',-13,2,-17,-30,-10,-78,0,-104,10,-78,17,-30,13,2);P('#2a2958',-13,2,-17,-30,-10,-78,0,-104,-3,-60,-5,2);for(const [a,b] of[[-6,-72],[5,-52],[-9,-38],[6,-84],[3,-22]])star('#cfd8ff',a,b,3.6)},
   ()=>{x.fillStyle='#a6b9ff';x.beginPath();x.arc(0,-34,27,.9,5.1);x.arc(12,-39,22,4.75,1.25,true);x.fill();x.fillStyle='#5b63d8';x.beginPath();x.arc(0,-34,27,.9,2.6);x.arc(6,-36,24,2.5,1.05,true);x.fill();R4('#2a2958',-16,-9,32,11,4)},
   ()=>{for(const [a,b,s] of[[-15,-8,9],[6,-20,12],[21,-5,7]]){halo('#a6b9ff',a,b,s*2.4,.5);star('#cfd8ff',a,b,s,.3)}}]];
let sprites={},spriteK=0;const PW=140,PH=150,PX=70,PY=128;
/* the edges of what was painted, found once on a tiny copy, so no empty space is carried along */
const boxes={};function paintProp(z,i,g,k,a,b){const o=x;x=g.getContext('2d');x.scale(k,k);x.translate(PX-a,PY-b);shadow(3,2,26,8,.3);PROP[z][i]();x=o}
function propBox(z,i){const k=z*3+i;if(boxes[k])return boxes[k];const g=document.createElement('canvas'),w=g.width=PW/4,h=g.height=Math.ceil(PH/4);let X0=w,X1=0,Y0=h,Y1=0;paintProp(z,i,g,.25,0,0);try{const d=g.getContext('2d').getImageData(0,0,w,h).data;for(let y=0;y<h;y++)for(let q=0;q<w;q++)if(d[(y*w+q)*4+3]>3){X0=Math.min(X0,q);X1=Math.max(X1,q);Y0=Math.min(Y0,y);Y1=Math.max(Y1,y)}}catch(e){X0=Y0=0;X1=w;Y1=h}return boxes[k]=[Math.max(0,X0*4-3),Math.max(0,Y0*4-3),(X1-X0+1)*4+6,(Y1-Y0+1)*4+6]}
function propPic(z,i){if(spriteK!==sc){spriteK=sc;sprites={}}const k=z*3+i;let g=sprites[k];if(!g){const [a,b,w,h]=propBox(z,i);g=sprites[k]=document.createElement('canvas');g.width=Math.ceil(w*sc);g.height=Math.ceil(h*sc);paintProp(z,i,g,sc,a,b)}return g}
function prop(z,i,X,Y,s,f){const g=propPic(z,i),[a,b,w,h]=propBox(z,i);if(f<0){x.save();x.translate(X,0);x.scale(-1,1);x.translate(-X,0)}x.drawImage(g,X+(a-PX)*s,Y+(b-PY)*s,w*s,h*s);if(f<0)x.restore()}
/* down both edges, never where somebody walks */
function edges(z,y0,y1,a,b,gap){for(let r=Math.max(Math.ceil(a/gap),Math.floor((y0-20)/gap));r*gap<Math.min(b,y1+110);r++)for(const s of[-1,1]){const h=r*17+(s>0?5:0)+z*29,y=r*gap+hash(h)*gap*.7;if(y<a||y>b)continue;const q=hash(h+2),i=q<.4?0:q<.74?1:2,X=hash(h+3)*15-(i?13:5);put(y,()=>prop(z,i,s<0?-X:400+X,y,.82+hash(h+4)*.4,s*(hash(h+5)<.5?-1:1)))}}
/* WEATHER: a thin moving layer over each place, worked out from the clock, so nothing has to be kept */
function weather(z,y0){if(calm)return;const n=Math.round(20*(1+O/260)),W2=440+2*O,H2=vh+60,t=clock;for(let i=0;i<n;i++){const a=hash(i*3+z),b=hash(i*5+1),s=.6+hash(i*7)*.8;let X=a*W2,Y=b*H2,u;
    const at=(vx,vy,par)=>{X=((a*W2+vx*t*s)%W2+W2)%W2-20-O;Y=(((b*H2+vy*t*s-cam*par)%H2)+H2)%H2-30+cam};
    switch(z){
      case 0:at(9,-5,1);X+=sin(t*.9+i)*16;u=.5+.5*sin(t*2+i*2);x.globalAlpha=.25+u*.6;halo('#eaff9a',X,Y,11*s,.8);C('#fdffd8',X,Y,2*s);break;
      case 1:at(12,26,1);X+=sin(t*1.4+i)*18;x.globalAlpha=.8;C(i%3?'#ffc244':'#e07b1f',X,Y,5*s,2.6*s,sin(t*2+i)*1.3);break;
      case 2:at(-14,44,1);X+=sin(t+i)*12;x.globalAlpha=.85;C('#fff',X,Y,2.6*s);break;
      case 3:at(-18,24,1);X+=sin(t*1.2+i)*22;x.globalAlpha=.8;C(i%2?'#ff9ecb':'#ffd6ee',X,Y,4.6*s,2.8*s,t*1.3+i);break;
      case 4:at(7,-46,1);X+=sin(t*2+i)*9;x.globalAlpha=.45+.5*abs(sin(t*3+i));C(i%3?'#ff9a4a':'#ffe08a',X,Y,2.3*s);break;
      case 5:at(4,-28,1);X+=sin(t*1.7+i)*8;x.globalAlpha=.5;x.strokeStyle='#d8fff8';x.lineWidth=1.8;x.beginPath();x.arc(X,Y,5*s,0,TAU);x.stroke();C('#fff',X-1.6*s,Y-1.8*s,1.2*s);break;
      case 6:{const w=R&&R.wind||.6;at(190*(w<0?-1:1),14,1);x.globalAlpha=.3*Math.min(1,abs(w)*1.6+.2);L('#fff',2,X,Y,X-46*s*(w<0?-1:1),Y-4);break}
      case 7:at(3,2,1);u=Math.pow(Math.max(0,sin(t*1.1+i*1.9)),6);x.globalAlpha=u;star('#f0dcff',X,Y,7*s,0,.22);break;
      case 8:at(-130,420,1);x.globalAlpha=.34;L('#c9d6f5',1.8,X,Y,X+5,Y-17*s);break;
      case 9:if(i<2){const q=((t*.22+a*3+i*.5)%1);X=20+b*380-q*230;Y=cam+40+a*240+q*190;if(q<.34){x.globalAlpha=sin(q/.34*3.14)*.9;L('#cfd8ff',2.4,X,Y,X+44,Y-36);star('#fff',X,Y,4.4,0)}}else{at(4,-9,1);x.globalAlpha=.25+.6*abs(sin(t*1.3+i*2));star('#cfd8ff',X,Y,3.2*s,i)}}}
  x.globalAlpha=1}
/* soft dark corners in the color of the place: a layer of the page over the canvas, so no frame has to paint it */
let vgC='';function vignette(){const c=scene==='run'&&R?PAL[R.z].d+'b0':'#120f2e99';if(c!==vgC){vgC=c;$('vg').style.background='radial-gradient(ellipse 72% 70% at 50% 46%,'+c.slice(0,7)+'00 45%,'+c+')'}}
/* SOUND */
let AC=null,out=null,nb=null;
function wake(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();out=AC.createGain();out.gain.value=M.mute?0:.55;out.connect(cp);cp.connect(AC.destination);nb=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function tone(f,d=.12,ty='sine',v=.2,to=0,w=0){if(!AC||M.mute)return;try{const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03)}catch(e){}}
function noise(d=.1,v=.2,f=1200,q=1,to=0,w=0){if(!AC||M.mute)return;try{const t=AC.currentTime+w,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.1,d+.02)}catch(e){}}
/* every place has its own key, so its hits, finds and falls belong together */
let keyM=1;const KEYS=[0,2,4,-3,-5,3,5,-1,-2,1];
const PENT=[0,2,4,7,9],note=(n,b=392)=>b*keyM*Math.pow(2,(PENT[((n%5)+5)%5]+12*Math.floor(n/5))/12),chord=(b,n,gap,v=.14,ty='triangle')=>{for(let i=0;i<n;i++)tone(note(b+i),.35,ty,v,0,i*gap)};
/* A quiet tune under the ring: bass from the third hit in a row, an echo between beats from the eighth, a high line from the fifteenth. It stops when the combo does. */
const ROOT=[0,0,3,3,1,1,4,2],TOP=[7,9,8,11,10,8,12,9];function under2(n,c,per){tone(note(4+n%2),.04,'sine',.05);if(c<3)return;const r=ROOT[(n>>1)%8],v=Math.min(1,.55+c/30);tone(note(r-10),per*.8,'triangle',.11*v);tone(note(r-5),per*.5,'sine',.07*v);if(c>7){tone(note(r+2),.16,'sine',.05,0,per*.5);noise(.03,.05,5200,2,0,per*.5)}if(c>14)tone(note(TOP[n%8]),.3,'sine',.055,0,per*.25)}
const SFX={hit(q,c){noise(.07,q==='weak'?.1:.3,q==='weak'?500:1700,.8);tone(q==='weak'?120:170,.09,'triangle',.35,70);if(q==='perfect'){const n=Math.min(c,19);tone(note(n),.28,'sine',.24);tone(note(n)*2,.2,'triangle',.09)}else if(q!=='weak')tone(note(Math.min(c,19),196),.12,'triangle',.12)},
  crack(){noise(.22,.35,2600,.7,500);tone(880,.1,'square',.05,220)},timber(){tone(140,.5,'sawtooth',.09,60);noise(.45,.14,300,1.5,900)},land(n){noise(.4,.5,220,.6,70);tone(75,.35,'sine',.5,34);chord(4+n*2,4,.045,.15,'sine')},
  grab(n){tone(note(n+3),.16,'triangle',.22);tone(note(n+5),.2,'sine',.16,0,.06)},hop(){tone(330,.16,'sine',.16,660)},bump(){tone(210,.25,'sawtooth',.17,70);noise(.16,.3,420,1)},fool(){[0,2,4,7].forEach((n,i)=>tone(note(5+n),.14,'square',.06,0,i*.055))},shard(i){tone(note(7+i%6),.09,'sine',.1)},
  feed(i){tone(note(i),.2,'sine',.25,note(i)*1.5);tone(150,.09,'triangle',.25,90,.05)},up(){chord(3,4,.06)},buy(){tone(note(4),.1,'triangle',.2);tone(note(7),.24,'triangle',.2,0,.07)},no(){tone(170,.12,'triangle',.14,130)},tap(){tone(520,.05,'sine',.09)},
  big(t){[[3,5,.09],[3,8,.075],[0,14,.07]][t].reduce((a,b,i,q)=>i?a:chord(q[0],q[1],q[2],.16),0);if(t>1){tone(98,1.4,'triangle',.3);chord(10,6,.12,.09,'sine')}},fog(){noise(1.1,.3,300,.8,120);tone(190,1,'sine',.18,70)},zap(){noise(.16,.25,3800,1,900);tone(1300,.12,'square',.05,300)},slam(){tone(66,.4,'sine',.6,30);noise(.3,.45,170,.7)},warn(){tone(620,.09,'square',.05);tone(620,.09,'square',.05,0,.14)},splash(){noise(.25,.2,900,.6,300)}};
/* STATE */
const KEY='moon-crumbs-save';let M;try{M=sane(JSON.parse(localStorage.getItem(KEY)))}catch(e){M=newMeta()}
let noSave=false;function save(){if(noSave)return;M.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(M))}catch(e){}}
while(M.goals.length<3)newGoal(M);if(!fair(M))newWish(M);
/* a save from before they came along: the best one is ready to go, and says so on the next trip */
if(!M.pal){const l=Object.keys(M.lings).sort((a,b)=>b[2]-a[2]||M.lings[b].s-M.lings[a].s);if(l[0]){M.pal=l[0];M.pn=1}}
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
/* O: how far the picture reaches past the 400 across that every phone shows, on each side. Play stays inside the 400. */
let sharp=2,slow=0,O=0;function size(){W=Page.innerWidth;H=Page.innerHeight;const r=Math.min(devicePixelRatio||1,sharp,Math.max(1,Math.sqrt(3.4e6/(W*H))));document.body.classList.toggle('wide',W>H*.85&&W>620);cv.width=Math.round(W*r);cv.height=Math.round(H*r);sc=W>H*.62?cv.height/645:cv.width/400;vh=cv.height/sc;O=Math.max(0,(cv.width/sc-400)/2)}
size();
/* HINTS: one short line at a time */
let hintS='';function hint(s,sub){$('hint').style.top=scene==='home'?'calc(126px + var(--page-top))':'';const k=s?s+(sub||''):'';if(k===hintS)return;hintS=k;$('hint').hidden=!s;if(s){$('hintt').textContent=s;if(sub){const e=document.createElement('small');e.textContent=sub;$('hintt').append(e)}}}
let bannerT=0,banner=null;function say(s,sub,t=2.4){banner=[s,sub];bannerT=t}
/* RUNS */
function go(z,kind){wake();closeSheet();$('dock').hidden=true;hideCard();queue=[];cur=null;wipeTo=()=>{R=startRun(M,z,kind);scene='run';keyM=Math.pow(2,KEYS[z]/12);$('dock').hidden=true;document.activeElement&&document.activeElement.blur();paused=false;stop=0;endRes=null;keyed=false;bits.length=floats.length=rings.length=0;ptr=null;want={};pend=null;endT=0;fed=[];trail=[];cam=R.p.y-vh*.62;$('moonbar').hidden=true;pet.x=R.p.x-34;pet.y=R.p.y+8;pet.hop=0;bub=[];if(M.pal&&kind!=='keeper'&&(M.stats.runs<5||M.pn)){bub=[{o:pet,dy:104,s:palSay(),t:3}];M.pn=0}save();
    if(R.event)say(EVENTS[R.event].n,EVENTS[R.event].d,3.6);else if(kind==='keeper')say(KEEPERS[z],KTIP[z],3.8);else if(!R.tut)say(ZONES[z].n,ZONES[z].tip,3.2)};
  wipe=calm?.01:.001;SFX.hop();tone(200,.35,'sine',.12,500)}
function backHome(o){wipeTo=()=>{R.home=0;toHome(null);cam=yard;play(o)};wipe=.001}
function toHome(res){scene='home';keyM=1;yard=R?R.home:0;R&&(R.road=[]);hint('');$('fog').hidden=true;$('moonbar').hidden=false;res&&play(res)}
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
    case'open':card('A new place opens',ZONES[q.z].n,ZONES[q.z].tip,onward(),0,view(q.z));q.d=6;SFX.big(2);M.sel=q.z;break;
    case'finale':q.d=1e9;startFinale();break}
  save()}
const moonY=()=>Math.max(185,(vh-190/(unit())*.0-dockH()+Page.top*unit())*.5+22),dockH=()=>(232+Page.low)*unit(),hx=()=>92,hy=()=>moonY()+moonR(M.moon.lv)*.6+52;
function stepHome(dt){if(!cur)return;cur.t+=dt;const q=cur;if(q.k==='feed'){mouth=1;if(q.t>=q.d*(q.last?.6:1)&&!q.done){q.done=1;const f=q.f;moonSq=.16;mouth=0;SFX.feed(q.i);const c=PAL[f.c.f].c,my=yard+moonY();burst(200,my,8+f.c.sz*10,[c[0],c[1],'#fff'],150+f.c.sz*60);float('+'+fmt(f.v),200+(q.i%2?40:-40),my-moonR(M.moon.lv)-14,20+f.c.sz*5,'#ffe9a0',1.1);jolt(.06+f.c.sz*.07);moonShow.xp+=f.x;if(f.w){moonSq=.26;SFX.big(0);const P2=['#ff86ba','#ffd6ee','#ff5d98'];burst(200,my,30,P2,240,{up:90});ringFx(200,my,150,'#ff86ba',9,.7);float('Just what it wished for!',200,my-moonR(M.moon.lv)-44,23,'#ffb3dc',1.9)}while(moonShow.xp>=need(moonShow.lv)&&moonShow.lv<M.moon.lv){moonShow.xp-=need(moonShow.lv);moonShow.lv++;SFX.up();ringFx(200,my,130,'#ffd24a',8,.6);float('Level '+moonShow.lv,200,my+20,30,'#ffd24a',1.3)}
      if(q.last&&q.o.mul>1.01){float('Haul of '+q.n+'  ×'+q.o.mul.toFixed(2),200,my+moonR(M.moon.lv)+44,21,'#9ff5cf',1.6)}}}
  if(q.k==='birth'&&!q.done&&q.t>q.wait){q.done=1;const b=q.b,rx=200,ry=yard+moonY();SFX.big(b.isNew?b.t:0);reveal.go=0;burst(rx,ry,[14,34,90][b.t],[PAL[b.f].c[0],PAL[b.f].c[1],'#ffd24a'],[150,230,330][b.t]);ringFx(rx,ry,[90,150,260][b.t],PAL[b.f].c[1],10,.7);jolt([.06,.16,.4][b.t],[0,.02,.05][b.t]);
    const tr=TRAITS.filter((_,i)=>b.tr>>i&1).map(t=>t.n).join(', ');const along=M.pal===b.f+'-'+b.t,does=FRIENDS[b.f].s;card(TIERS[b.t]+(b.isNew?' moonling':' moonling, star '+b.s),LINGS[b.f][b.t]+(b.isNew?'':' grew a star'),(b.isNew?(along?'It comes along on your next trip, and ':'Tap it at home and it comes along. It ')+does+'.':(tr?tr+'. ':'')+'Digs up '+rate(b.rate)+'.'),onward(),b.t)}
  if(reveal&&reveal.go!==undefined)reveal.go+=dt;if(q.t>q.d)next()}
const rate=v=>v<1?pl(v*60<10?(v*60).toFixed(1).replace('.0',''):fmt(v*60),'shard')+' a minute':pl(v,'shard')+' a second';
function card(tag,h,p,more,tier,art){const c=$('card');c.hidden=false;c.innerHTML='';c.style.background=tier===2?'#5a2f86':tier===1?'#23427c':'';const add=(n,t,k)=>{if(!t)return;const e=document.createElement(n);e.textContent=t;if(k)e.className=k;c.append(e)};if(art){const w=el('div','art');w.append(art);c.append(w)}add('div',tag,'tag');add('h2',h);add('p',p);add('div',more,'more')}
function hideCard(){$('card').hidden=true}
/* a small window on a place, and a keeper's portrait */
const view=z=>pic(232,104,()=>{x.beginPath();x.roundRect?x.roundRect(0,0,232,104,16):x.rect(0,0,232,104);x.clip();x.fillStyle=PAL[z].g;x.fillRect(0,0,232,104);for(let i=0;i<9;i++)C(PAL[z].g2,hash(i+z)*232,20+hash(i*3)*84,34,13);x.save();x.translate(40,96);x.scale(.8,.8);PROP[z][0]();x.restore();x.save();x.translate(196,98);x.scale(.8,.8);PROP[z][1]();x.restore();for(const [a,b,h] of[[84,84,54],[150,88,58],[116,97,74]]){base(a,b,15,z);spire(a,b,a,b-h,13,z,{t:0,glow:.25})}});
const face=(z,w,h,s,o)=>pic(w,h,()=>{x.translate(w/2,h*.9);x.scale(s,s);keeper({x:0,y:0,stage:0,shake:0},1.1,0,120,z,0,0,Object.assign({still:1},o))});
/* DOCK */
const kp=(z)=>power(M)/zonePower(z)/(z===0?.62:1)/(z===9?1.35:1),kword=r=>r<1.5?'Too strong yet':r<2.5?'A close fight':'You are ready';
const afford=()=>Object.keys(UPS).some(k=>M.up[k]<UPS[k].max&&M.sh>=upCost(M,k)),afGear=()=>M.tools<10&&M.tools<=M.zone+1&&M.sh>=toolCost(M.tools)||MOUNTS.some((m,i)=>!M.mounts.includes(i)&&m.z<=M.zone&&M.sh>=m.c);
function dock(){if(scene!=='home'||cur||fin)return;$('dock').hidden=!$('sheet').hidden;const z=M.sel;$('zn').textContent=(z+1)+'. '+ZONES[z].n;const r=power(M)/zonePower(z);$('zt').textContent=z===M.zone&&r<.75?'Tough spires here. More might will help.':ZONES[z].tip;$('prev').disabled=z===0;$('next').disabled=z>=Math.min(9,M.zone+1);const lock=z>M.zone;$('go').disabled=lock;$('go').style.opacity=lock?.45:'';$('go').textContent=lock?'Not open yet':M.stats.runs<2?'Go again':'Go topple';if(lock)$('zt').textContent='Beat '+KEEPERS[z-1]+' to open it.';
  const k=$('keep');k.hidden=M.stats.runs<2||lock;const beat=z<M.zone||(z===9&&M.fin);const sig=z+'|'+beat+'|'+(beat?'':kword(kp(z)));if(k._s!==sig){k._s=sig;k.innerHTML='';const wd=el('span');k.append(face(z,42,46,.21,{sleep:!beat}),wd);wd.append(beat?'Rematch':z===9?'The Hush':'Keeper');const s=document.createElement('small');s.textContent=beat?KEEPERS[z]:kword(kp(z));wd.append(s)}k.classList.toggle('nudge',!beat&&kp(z)>=2.5);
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
  if(sheet==='up'){const eff={might:()=>`Your might is ${fmt(power(M)*10)}. Next: ${fmt(power(M)*10*T.mightMul)}`,satchel:()=>`Carry ${cap(M)} crumbs`,topple:()=>`A fall deals ${80+M.up.topple*7}% of a spire, and more with each one it takes along`,lamp:()=>`Fog waits ${T.fogWait+M.up.lamp*2.5} seconds`,boots:()=>`${Math.round(M.up.boots*5.5)}% faster`,luck:()=>`Traits on ${Math.round(traitP(M,0)*100)}% of front spires, ${Math.round(traitP(M,4)*100)}% of back ones`,kind:()=>`Moonlings dig ${M.up.kind*20}% more`};
    for(const k in UPS){const mx=M.up[k]>=UPS[k].max,c=upCost(M,k);B.append(item(UPS[k].n+(M.up[k]?' '+M.up[k]:''),UPS[k].d+'. '+eff[k]()+'.',mx?'Full':fmt(c),mx?'is':M.sh>=c?'':'no',()=>{if(buy(M,k))bought();else SFX.no()}))}}
  if(sheet==='gear'){B.append(el('p','note','Every hammer you own adds 35% might. The one you hold also does its trick.'));for(let i=Math.min(9,M.tools);i>=0;i--){const own=i<M.tools,lock=i>M.zone+1,c=toolCost(i),art=pic(44,44,()=>{x.translate(22,24);x.rotate(.6);R4('#8a5a34',-3,-10,6,30,3);R4(HAM[i],-15,-19,30,16,5);R4('#0002',-15,-10,30,7,4)});B.append(item(TOOLS[i].n,TOOLS[i].p,own?(M.tool===i?'Holding':'Hold'):lock?'Later':fmt(c),own?(M.tool===i?'is':'use'):lock||M.sh<c?'no':'',()=>{if(own){M.tool=i;bought()}else if(buyTool(M))bought();else SFX.no()},art,M.tool===i))}
    B.append(el('p','note','A mount carries you on the road home.'));MOUNTS.forEach((m,i)=>{const own=M.mounts.includes(i),lock=m.z>M.zone;B.append(item(m.n,lock?'Opens at '+ZONES[m.z].n:m.p,own?(M.mount===i?'Riding':i?'Ride':'Walk'):lock?'Later':fmt(m.c),own?(M.mount===i?'is':'use'):lock||M.sh<m.c?'no':'',()=>{if(own){M.mount=i;bought()}else if(buyMount(M,i))bought();else SFX.no()},pic(48,44,()=>{if(i){x.translate(24,33);mount(0,0,i,0,0,0)}else{C('#ff7f6e',15,30,9,5);C('#ff7f6e',33,30,9,5);C('#d9554f',13,28,5,3);C('#d9554f',31,28,5,3)}}),M.mount===i))})}
  if(sheet==='goals'){B.append(el('p','note','Goals finish by themselves when you get home. Every two to four trips, something unusual happens out there.'));B.append(item('The moon wishes for '+wishSay(),wishAt()+'It waits as long as you like, and grows a quarter of a level from it.','','',null,pic(54,50,()=>{C('#fffaf0',27,25,26,23);wishPic(27,25,.85)})));for(const g of M.goals){const d=item(GOALS[g.k].t(g.n),Math.floor(g.p)+' of '+g.n+'. Pays '+pl(goalPay(M,g),'shard')+'.');const b=el('div','bar'),i=el('b');i.style.width=100*g.p/g.n+'%';b.append(i);d.firstChild.append(b);B.append(d)}
    const z=M.zone,done=z===9&&M.fin;B.append(item(done?'Raise a new moon':z===9?'Quiet The Hush':'Beat '+KEEPERS[z],done?'Start again under a brighter sky: everything is worth 60% more. Your book and badges stay.':z===9?'Then your moon can go home.':'It opens '+ZONES[z+1].n+'.',done?'Begin':'',done?'use':'',askMoon));
    const s=M.stats;B.append(el('p','note',`So far: ${pl(s.runs,'trip')}, ${pl(s.topple,'spire')}, best fall ${s.chain}, best combo ${s.combo}, best haul ${s.haul}, ${pl(s.outfox,'rival')} outfoxed.`))}
  if(sheet==='book'){const seg=el('div','seg');['Moonlings','Traits','Rivals','Badges'].forEach((n,i)=>{const b=el('button',i===bookTab?'on':'',n);b.onclick=()=>{bookTab=i;SFX.tap();B.scrollTop=0;fill()};seg.append(b)});B.append(seg);const G=el('div','grid');
    if(bookTab===0){const mx=M.moon.mix,tot=mx.reduce((a,b)=>a+b,0),n=mx.map((v,i)=>[v,i]).filter(v=>v[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,3).map(v=>Math.round(100*v[0]/tot)+'% '+ZONES[v[1]].f).join(', ');
      B.append(el('p','note',`${Object.keys(M.book).length} of 30 found. A moonling arrives with each moon level. Next one: ${n||'depends on what you feed'}. 70% common, 24% rare, 6% mythic. A rare or better within ${Math.max(1,T.rareBy-M.pity.r)}, a mythic within ${Math.max(1,T.mythBy-M.pity.m)}.`));
      if(M.pal){const f=+M.pal[0],t=+M.pal[2],l=M.lings[M.pal];B.insertBefore(item(palName()+' comes along',FRIENDS[f].d(pal(M,f))+'.','','',null,pic(56,54,()=>{x.translate(28,49);ling(0,0,13,f,t,l.tr,1.2+f)}),1),B.lastChild)}
      for(let f=0;f<10;f++)for(let t=0;t<3;t++){const k=f+'-'+t,h=M.book[k],l=M.lings[k],c=el(l?'button':'div','cell'+(h?['',' r',' m'][t]:' x')+(M.pal===k?' on':''));if(l)c.onclick=()=>{M.pal=k;SFX.buy();save();B.scrollTop=0;fill()};c.append(pic(74,66,()=>{x.translate(37,58);if(h)ling(0,0,15,f,t,l?l.tr:0,1.2+f);else{x.globalAlpha=.35;C('#8d85c4',0,-20,17);TX('?',0,-12,22,'#fff',null);x.globalAlpha=1}}));c.append(h?LINGS[f][t]:'Not yet',el('small','',h?(l?(l.s>1?'Star '+l.s+', ':'')+(lingRate(M,f,t,l)<1?fmt(lingRate(M,f,t,l)*60)+'/min':fmt(lingRate(M,f,t,l))+'/s'):'With the old moon'):ZONES[f].f+', '+TIERS[t].toLowerCase()));G.append(c)}B.append(G)}
    if(bookTab===1){B.append(el('p','note','Spires with stars on top hold traits. Traits stack: each one makes a crumb worth more and stays on your moon. Right now '+Math.round(traitP(M,0)*100)+'% of front spires and '+Math.round(traitP(M,4)*100)+'% of back ones hold one, and one always turns up within 12. After 10 of them with nothing new, the next is one you have not brought home.'));const tz=M.sel>M.zone?M.zone:M.sel,sh=traitShare(M,tz);B.append(el('p','note','The shares below are for trait spires at '+ZONES[tz].n+'.'));TRAITS.forEach((t,i)=>{const h=M.seenTr>>i&1;B.append(item(h?t.n:'Not yet',(h?t.d+'. ':'Found most in '+ZONES.filter(z=>z.native===i).map(z=>z.n).join(' and ')+'. ')+'Worth '+Math.round(t.b*100)+'% more. Odds here: '+(sh[i]*100).toFixed(sh[i]<.1?1:0)+'%.','','',null,pic(64,56,()=>{x.translate(32,32);if(!h)x.globalAlpha=.25;moon(0,0,15,{lv:1,foods:[],tr:h?1<<i:0},1)})))})}
    if(bookTab===2){B.append(el('p','note','Your rivals are computer characters. Each has one habit you can learn.'));const face={twins:'tansy'};RIDS.forEach(k=>{const n=M.stats.fox[k]||0,seen=n>0||ZONES.slice(0,M.zone+1).some(z=>z.rv.includes(k));B.append(item(seen?RIVALS[k].n:'Someone new',seen?RIVALS[k].h+' Outfoxed '+n+(n===1?' time.':' times.'):'You have not met yet.','','',null,pic(54,66,()=>{x.translate(27,60);if(!seen)x.globalAlpha=.2;folk(0,0,face[k]||k,{t:1})})))})}
    if(bookTab===2){B.append(el('p','note','Keepers sleep at the back of their places. Beat one, and it wakes up as a friend.'));const K=el('div','grid');KEEPERS.forEach((n,i)=>{const won=M.zone>i||M.fin,met=i<=M.zone,c=el('div','cell'+(won?' r':met?'':' x'));c.append(met?face(i,84,72,.36,{sleep:!won}):pic(84,72,()=>{x.globalAlpha=.35;C('#8d85c4',42,44,20);TX('?',42,52,24,'#fff',null)}),met?n:'Not yet',el('small','',ZONES[i].n));K.append(c)});B.append(K)}
    if(bookTab===3){B.append(el('p','note',`${M.badges.toString(2).split('1').length-1} of ${BADGES.length} earned.`));BADGES.forEach((b,i)=>{const h=M.badges>>i&1;B.append(item(b[0],b[1],h?'Done':'',h?'is':'',null,pic(38,38,()=>{C(h?'#d99a12':'#3a3180',19,20,17);C(h?'#ffd24a':'#51498f',19,18,16);star(h?'#fff5dc':'#6b62aa',19,18,9)})))})}}
  if(sheet==='menu'){if(scene==='run'){B.append(item('Paused','It waits for you. Away for long, you are home again, without the crumbs you carried.','Go on','use',closeSheet),item('Go home now','You keep your shards. Crumbs you are carrying stay behind.','Leave','no',()=>{$('sheet').hidden=true;sheet=null;R.carry=[];R.mode='lost';R.quit=true;paused=false;const o=finishRun();o.lost=false;backHome(o)}))}
    B.append(item('Sound',M.mute?'Off':'On',M.mute?'Turn on':'Turn off','use',()=>{mute();fill()}),item('How to play',tp('Tap anywhere when the ring meets the circle, or hold to swing steadily. Drag to walk. On the road, slide to steer and tap or flick to hop. Rivals who miss you lose their crumb.','Click anywhere or press space when the ring meets the circle, or hold to swing steadily. Walk with the arrow keys or by dragging. On the road, steer the same way and click or press space to hop. Rivals who miss you lose their crumb.')),item('Moonlings','They dig while you play, and for up to an hour after you leave at a slower pace. Nothing is ever lost by staying away.'));
    if(scene==='home')B.append(item('Start over','Erase everything on this device.','Erase','no',()=>ask('Erase your moon?','Your moon, moonlings, book and upgrades will be gone. This can’t be undone.','Erase everything',()=>{const q=M.mute;M=newMeta();M.mute=q;while(M.goals.length<3)newGoal(M);newWish(M);save();shown=0;moonShow={lv:1,xp:0};closeSheet();go(0,'grove')})))}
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
const unit=()=>(400+2*O)/stage.clientWidth;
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
let moonN=false,barB=118;function poke(e){const b=cv.getBoundingClientRect(),px=(e.clientX-b.left)*unit()-O,py=e.clientY*unit()+cam-camOff();if(Math.hypot(px-200,py-yard-moonY())<moonR(M.moon.lv)+10){moonSq=.2;tone(note(6+Math.random()*4|0),.2,'sine',.15);const s=(moonN=!moonN)?['I wish for '+wishSay()+'.']:['More, please.','I grew today.','Is that my sky?','You smell of clover.','Crunchy ones next.'];bub=[{x:200,y:yard+moonY()-moonR(M.moon.lv)-22,s:pick(s),t:1.8}];burst(200,yard+moonY()-20,6,['#ffd24a'],90);return}
  let q=null,bd=34;for(const l of herd){const d=Math.hypot(l.x-px,yard+l.y-14-py);if(d<bd){bd=d;q=l}}if(q){q.hop=.5;tone(note(8+q.f),.15,'sine',.15,note(10+q.f));const k=q.f+'-'+q.ti,now=M.pal!==k;if(M.lings[k])M.pal=k;if(now)save();bub=[{x:q.x,y:yard+q.y-46,s:palSay()+(now?', and comes along':''),t:2.6}]}}
const camOff=()=>0;
/* WHO COMES ALONG, and what the moon wishes for */
const pet={x:0,y:0,hop:0,face:1,mv:0},palName=()=>M.pal?LINGS[+M.pal[0]][+M.pal[2]]:'',palSay=()=>palName()+' '+FRIENDS[+M.pal[0]].s;
function stepPet(dt){if(!M.pal||!R)return;const p=R.p,road=R.mode==='road'||R.mode==='home',tx=road?p.x-26*Math.sign(p.vx||1)*Math.min(1,abs(p.vx)/80):p.x,ty=road?p.y-40:p.y,dx=tx-pet.x,dy=ty-pet.y,d=Math.hypot(dx,dy)||1,gap=road?2:36;pet.hop=Math.max(0,pet.hop-dt);pet.mv=d>gap+1;if(d>260){pet.x=tx;pet.y=ty-30}else if(d>gap){const u=(d-gap)*(1-Math.exp(-(road?16:9)*dt));pet.x+=dx/d*u;pet.y+=dy/d*u}if(abs(dx)>4)pet.face=Math.sign(dx)}
function drawPet(){if(!M.pal||!R)return;const f=+M.pal[0],t=+M.pal[2],l=M.lings[M.pal],z=calm?0:pet.hop>0?sin(pet.hop*6.28)*24:pet.mv?abs(sin(clock*12))*8:0;put(pet.y,()=>{shadow(pet.x,pet.y+1,10);ling(pet.x,pet.y-z,10.5,f,t,l?l.tr:0,clock,{face:pet.face,happy:pet.hop>0,noShadow:1})})}
/* where to look for it */
const wishAt=()=>{const w=M.wish,l=w.k==='f'?[w.v]:w.k==='t'?[...Array(M.zone+1).keys()].filter(z=>ZONES[z].native===w.v):w.k==='h'?[4]:[];return l.length?'Look in '+l.map(z=>ZONES[z].n).join(' or ')+'. ':''};
const wishSay=()=>{const w=M.wish;return{f:()=>(/^[AE]/.test(ZONES[w.v].f)?'an ':'a ')+ZONES[w.v].f+' crumb',t:()=>'something '+TRAITS[w.v].n.toLowerCase(),b:()=>'one big crumb',c:()=>'a crumb from a double fall',h:()=>'a crumb that is still hot'}[w.k]()};
function wishPic(X,Y,s,w=M.wish){const z=M.zone;switch(w.k){case'f':crumb(X,Y,w.v,1,0,s,clock);glyph(w.v,X,Y,6*s,'#fff',PAL[w.v].c[2]);break;case't':crumb(X,Y,0,1,1<<w.v,s*.9,clock);break;case'b':crumb(X+4*s,Y-2*s,z,1,0,s*1.25,clock);crumb(X-15*s,Y+9*s,z,0,0,s*.6,clock);break;
  case'c':{const c=PAL[z].c;for(let i=0;i<3;i++){const a=-1.57+.28+i*.34,bx=X-15*s+i*11*s;L(c[2],8*s,bx,Y+11*s,bx+cos(a)*19*s,Y+11*s+sin(a)*19*s);L(c[0],3*s,bx-1,Y+10*s,bx+cos(a)*18*s-1,Y+10*s+sin(a)*18*s)}break}
  case'h':glyph(4,X,Y-10*s,11*s,'#ff7a3c','#ffe5a8');crumb(X,Y+4*s,4,0,0,s*1.1,clock,1);break}}
const grants=c=>M.wish&&WISH[M.wish.k](c,M.wish.v);
/* MOONLINGS AT HOME */
let herd=[];function stepHerd(dt){const wait=[cur,...queue].filter(q=>q&&q.k==='birth'&&q.b.isNew).map(q=>q.b.f+'-'+q.b.t),ks=Object.keys(M.lings).filter(k=>!wait.includes(k));if(herd.length!==ks.length){herd=herd.filter(h=>M.lings[h.f+'-'+h.ti]);for(const k of ks)if(!herd.some(h=>h.f+'-'+h.ti===k)){const n=herd.length,lo=vh-dockH()-18,top=Math.min(lo-20,moonY()+30);herd.push({f:+k[0],ti:+k[2],x:36+((n*137.5)%328),y:Math.random()<.25?150+Math.random()*60:lerp(top,lo,hash(n+3)),t:0,w:Math.random()*3,vx:0,vy:0,hop:0,face:1,dig:0})}}
  const my=moonY(),mr=moonR(M.moon.lv),lo=vh-dockH()-14;for(const h of herd){h.w-=dt;h.hop=Math.max(0,h.hop-dt);if(h.w<0){h.w=1.2+Math.random()*3;const mv=Math.random()<.62;const a=Math.random()*TAU;h.vx=mv?cos(a)*26:0;h.vy=mv?sin(a)*18:0;h.dig=!mv&&Math.random()<.5?1:0;if(h.dig&&scene==='home'&&!cur&&Math.random()<.5)float('+',h.x,yard+h.y-40,16,'#9fefff',.7)}
    if(h.f+'-'+h.ti===M.pal){const tx=hx()-46,ty=hy()+8,k=1-Math.exp(-5*dt);if(abs(tx-h.x)>3)h.face=Math.sign(tx-h.x);else h.face=1;h.x+=(tx-h.x)*k;h.y+=(ty-h.y)*k;h.dig=0;continue}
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
  case'crack':SFX.crack();if(!e.slow){stop=e.s.keeper?.07:.03;jolt(e.s.keeper?.2:.05,.004)}burst(e.x,e.y-e.s.h*.4,e.s.keeper?26:6,[c[0],c[1],'#fff'],190,{up:90});ringFx(e.x,e.y-e.s.h*.4,e.s.keeper?130:60,c[0],6,.35);if(e.s.keeper){if(!e.slow)jolt(.26,.02);float(['','It cracked!','Keep going!','Nearly there!',''][e.stage]||'',e.x,Math.max(cam+182+Page.top*unit(),e.y-205),26,'#ffd24a',1.1)}break;
  case'shell':noise(.3,.35,4200,.8,1400);chord(8,3,.04);burst(e.x,e.y-50,22,['#eaffff','#fff','#a8e6ff'],200,{up:100});stop=.06;float('Shell cracked',e.x,e.y-110,20,'#eaffff');break;
  case'tink':tone(1900,.07,'triangle',.12);float('Shell',e.x,e.y-100,16,'#eaffff',.5);break;case'splash':SFX.splash();float('Under water',e.x,e.y-40,16,'#d8fff8',.6);break;
  case'timber':SFX.timber();stop=.04;jolt(.05);burst(e.x,e.y-10,5,[c[1],c[2]],130,{up:60});break;
  case'land':{SFX.land(e.n);const N=e.mine?e.n:1,big=N+(e.s.sz?1:0);stop=[0,.025,.05,.09,.13,.17][Math.min(5,big)];jolt([0,.09,.18,.32,.46,.6][Math.min(5,big)],[0,.004,.014,.03,.045,.06][Math.min(5,big)]);const s=e.s,ca=cos(s.a),sa=sin(s.a);for(let i=0;i<(calm?6:[0,11,18,28,40,54][Math.min(5,big)]);i++){const u=Math.random()*s.len,v=40+Math.random()*150,q=Math.random()*TAU;bit(s.x+ca*u,s.y+sa*u-6,cos(q)*v,sin(q)*v*.7-90,{c:c[i%3],r:3+Math.random()*7,g:430,k:1,t:.5+Math.random()*.5,m:1})}for(let i=0;i<9;i++){const u=i/9*s.len;bit(s.x+ca*u,s.y+sa*u,(Math.random()-.5)*70,-10-Math.random()*30,{c:'#ffffff66',r:9+Math.random()*9,t:.6,m:.6,g:0,k:2})}
    ringFx(e.ex,e.ey,30+big*30,c[0],3+big*2,.3+big*.06);if(N>3){for(let i=1;i<N;i++)ringFx(e.ex,e.ey,90+i*60,i%2?'#ffd24a':c[1],12,.5+i*.14);burst(e.ex,e.ey-20,44,['#ffd24a','#fff',c[0],c[1]],380,{up:160});SFX.big(1)}if(N>2&&p.y<420)R.woke=clock+3.5;if(e.n>1&&e.mine){for(let i=floats.length-1;i>=0;i--)if(/ fall$|^Landslide$/.test(floats[i].s))floats.splice(i,1);float(['','','Double fall','Triple fall','Quadruple fall','Landslide'][Math.min(5,e.n)],e.ex,e.ey-60,24+e.n*4,'#ffd24a',1.3);if(e.n>3&&!calm){flash=.12;flashC='#fff3b8'}}if(R.tut)ready.fall=1;break}
  case'smash':burst(e.x,e.y-30,8,[c[0],'#fff'],170);break;case'pal':pet.hop=.5;break;case'prick':pet.hop=.5;float(palName()+' pricks!',pet.x,pet.y-50,20,'#ffb3dc',1.2);burst(e.x,e.y-24,12,['#ff86ba','#fff'],170);break;case'zap':SFX.zap();trail.push({z:1,x:e.x,y:e.y,x2:e.x2,y2:e.y2,t:.22});break;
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
  case'windup':SFX.warn();break;case'wet':float('Step to the dry side',p.x,p.y-96,20,'#e6fffb',1.8);break;case'tide':SFX.splash();noise(1.2,.12,500,.7,1400);break;case'breath':noise(1.1,.16,500,1.2,1500);say('It breathes in','Lean against the wind',1.3);break;case'swap':tone(880,.18,'sine',.12,330);tone(330,.2,'sine',.12,880,.05);burst(e.x,e.y-70,18,['#dabfff','#fff','#6a3fc4'],200);burst(e.x0,e.y-70,12,['#dabfff','#fff'],150);break;case'slam':SFX.slam();jolt(.28,.02);burst(e.x,e.y,20,[c[2],c[1],PAL[R.z].road],200,{up:70});ringFx(e.x,e.y,76,'#ff8370',9);if(!e.hit&&Math.hypot(p.x-e.x,p.y-e.y)<105)float('Dodged',p.x,p.y-72,18,'#9ff5cf');break;
  case'keeper':{SFX.slam();SFX.big(2);stop=calm?.1:.35;jolt(.6,.07);if(!calm){flash=.35;flashC='#fff'}for(let i=0;i<5;i++)burst(e.x+(Math.random()-.5)*90,e.y-20-i*28,22,[c[0],c[1],c[2],'#fff'],330,{up:120});ringFx(e.x,e.y-60,260,'#fff',14,.8);float(KEEPERS[R.z]+' gives way!',200,e.y-180,25,'#ffd24a',2.4);endT=.001;break}
  case'gate':SFX.up();bannerT=0;makeSigns();if(e.near){float('By a whisker!',p.x,p.y-90,27,'#ffd24a',1.5);SFX.fool()}else if(e.n)float('Clear of the fog',p.x,p.y-90,21,'#9ff5cf',1.2);if(ptr){ptr.tx=p.x;ptr.x0=ptr.x;ptr.y0=ptr.y;ptr.hx=[];ptr.fl=true}break;
  case'fogged':SFX.fog();endT=.001;if(e.n)float('The fog took '+e.n,p.x,p.y-80,25,'#e6dfff',1.6);break;
  case'hop':SFX.hop();for(let i=0;i<4;i++)bit(p.x+(i-1.5)*6,p.y,(i-1.5)*22,-10,{c:'#ffffff88',r:6,t:.35,m:.35,k:2});break;case'step':tone(110,.06,'triangle',.14,70);p.st=.12;break;
  case'bump':SFX.bump();stop=.05;jolt(.2);burst(p.x,p.y-24,8,['#ff8370','#fff','#ffd24a'],200);if(!e.saved)float(e.c?'Catch it!':'Bump!',p.x,p.y-90,24,'#ff8370',.9);break;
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
    if(stop>0)stop-=dt;else{acc=Math.min(acc+dt,.06);const I=input();while(acc>=1/120){acc-=1/120;const b=R.ring.t,tg=R.target;step(M,R,I,1/120);I.strike=I.hop=false;if(tg&&tg===R.target&&b<R.ring.per&&R.ring.t>=R.ring.per&&!tg.sunk)under2(R.ring.i,R.combo,R.ring.per);const ev=R.ev;R.ev=[];for(const e of ev)on(e);if(R.mode!=='grove'&&R.mode!=='road')break}
      if(R.p.st)R.p.st=Math.max(0,R.p.st-dt)}
    steps+=Math.hypot(R.p.vx,R.mode==='road'?R.p.v||0:R.p.vy)*dt*.075;flop+=(clamp((R.p.vx*R.p.face+(R.mode==='road'?90:0))/170,-1,1)-flop)*(1-Math.exp(-6*dt));
    if(R.mode==='home')toHome(finishRun());
    else if(endT>0){if(!endRes)endRes=finishRun();endT+=dt;for(const q of[...R.items])q.z=Math.max(0,q.z-dt*60);if(endT>(R.mode==='won'?3.3:1.3)&&wipe===0){const o=endRes;endT=0;backHome(o)}}}
  if(scene==='home')stepHome(dt);else if(!paused)stepPet(dt);stepHerd(dt);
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
  if(R.seen&&!R.tut&&!ready.line&&M.stats.runs<6&&R.kind!=='keeper'){ready.line=1;say('Gold rings fall with it','Stand where the line is longest',3.4)}if(R.tut&&R.mode==='grove'){if(!ready.fall)hint(ready.hit>1?'Keep to the beat':tp('Tap anywhere as the rings meet','Click or press space as the rings meet'),ready.hit>1?'':'Holding works too, but timing hits much harder');else if(!ready.grab)hint(tp('Drag to walk. Grab the moon crumb','Walk with the arrow keys or drag. Grab the moon crumb'));else if(R.carry.length<cap(M)&&R.t<R.fogT-14)hint('Break one more, or head down and leave?','You can carry '+cap(M)+'. The fog takes whatever is left.');else hint('Head down through the gate','Get out before the fog')}
  else if(R.mode==='road')hint('');/* on the road, help is painted on the ground, where it covers nobody */
  else if(R.kind==='keeper'&&R.mode==='grove'&&!R.target&&R.p.stun<=0&&bannerT<=0&&!R.slams.some(s=>s.lock))hint('Move closer');
  else hint(bannerT>0&&banner?banner[0]:'',bannerT>0&&banner?banner[1]:'')}
/* PAINTING A FRAME */
const list=[];const put=(y,f)=>list.push({y,f}),flush=()=>{list.sort((a,b)=>a.y-b.y);for(const i of list)i.f();list.length=0};
function draw(dt){x=X;x.setTransform(sc,0,0,sc,O*sc,0);x.globalAlpha=1;
  const j=calm?0:shake*24,z=1+(calm?0:zoom);x.translate(200,vh/2);x.scale(z,z);x.translate(-200+(Math.random()-.5)*j,-vh/2-cam+(Math.random()-.5)*j);
  const y0=cam-30,y1=cam+vh+30;if(R&&R.home&&(scene==='run'||cam<yard-2))world(y0,y1);if(!R||y1>(R.home||0))drawYard(R?R.home:yard,y0,y1);
  if(scene==='run'&&R&&R.mode!=='home')weather(R.z,y0);fx();if(scene==='run'&&R)over(y0,y1);
  x.setTransform(sc,0,0,sc,O*sc,0);vignette();if(scene==='run'&&R)screenUI();if(fin)drawFin();
  if(flash>0&&!calm){x.globalAlpha=Math.min(.4,flash);x.fillStyle=flashC;x.fillRect(-O,0,400+2*O,vh);x.globalAlpha=1}
  if(wipe>0){const u=wipe<1?wipe:2-wipe,q=Math.hypot(200+O,vh/2)+20;x.fillStyle='#120f2e';x.beginPath();x.rect(-O,0,400+2*O,vh);if(calm){x.globalAlpha=u;x.fill();x.globalAlpha=1}else{x.arc(200,vh*.5,Math.max(0,q*(1-ease(clamp(u,0,1)))),0,TAU,true);x.fill()}}}
function fx(){for(const r of rings){const u=1-r.t/r.m;x.globalAlpha=1-u;x.strokeStyle=r.c;x.lineWidth=r.w*(1-u)+1;x.beginPath();x.ellipse(r.x,r.y,r.r*ease(u),r.r*ease(u)*.8,0,0,TAU);x.stroke()}
  for(const b of bits){x.globalAlpha=clamp(b.t/b.m*1.8,0,1);if(b.k===1){const s=b.r;x.save();x.translate(b.x,b.y);x.rotate(b.a);P(b.c,-s,-s*.5,s*.3,-s,s,s*.4,-s*.2,s);x.restore()}else C(b.c,b.x,b.y,b.k===2?b.r*(1.5-b.t/b.m*.5):b.r*(b.t/b.m*.6+.4))}
  for(const t of trail){x.globalAlpha=clamp(t.t*6,0,1);if(t.z===1){const p=[t.x,t.y];for(let i=1;i<6;i++)p.push(lerp(t.x,t.x2,i/6)+Math.random()*24-12,lerp(t.y,t.y2,i/6)+Math.random()*24-12);p.push(t.x2,t.y2);L('#ffe45a',8,...p);L('#fff',3,...p)}else if(t.z===2){const w=t.t*60;x.fillStyle='#fff3b8';x.fillRect(t.x-w/2,t.y-900,w,900);x.fillStyle='#fff';x.fillRect(t.x-w/5,t.y-900,w/2.5,900)}else{const p=[t.x,t.y];for(let i=1;i<9;i++)p.push(t.x+Math.random()*40-20,t.y-i*70);L('#ffe45a',10,...p);L('#fff',4,...p)}}
  x.globalAlpha=1;for(const f of floats){const u=1-f.t/f.m,k=u<.14?back(u/.14):1;x.globalAlpha=clamp(f.t/f.m*3,0,1);x.save();x.translate(f.x,f.y-u*(calm?14:34));x.scale(k,k);TX(f.s,0,0,f.z,f.c);x.restore()}x.globalAlpha=1;
  for(const b of bub){const o=b.o,bx=clamp(o?o.x:b.x,75,325),by=(o?o.y-(b.dy||88)-(o.z||0):b.y);x.font='700 16px '+FONT;const w=x.measureText(b.s).width+22;x.globalAlpha=clamp(b.t*5,0,1);const X0=clamp(bx,w/2+4,396-w/2);R4('#fffaf0',X0-w/2,by-15,w,28,11);P('#fffaf0',bx-6,by+12,bx+6,by+12,bx,by+21);x.fillStyle='#1d1843';x.textAlign='center';x.fillText(b.s,X0,by+5);x.globalAlpha=1}}
function heroAt(p,o){const c=R?R.carry:[],mk=o.mk||0,mh=MH[mk]||0;if(mk)mount(p.x,p.y,mk,o.ph||0,p.z||0,clock);folk(p.x,p.y-(mk?mh:0),'hero',Object.assign({t:clock,tool:M.tool,swing:swingT,face:p.face,z:p.z||0,carry:c.length>0&&o.road,flop},o));
  /* the stack sways a little more with every crumb */
  let y=p.y-(p.z||0)-mh-(o.road?58:62),sx=0;const n=c.length;if(n)for(let i=0;i<n;i++){const k=c[i],r=[9,13.5,21][k.sz];y-=r*.85;sx=sin(clock*(o.road?7:3)+i*.5)*i*.55*(calm?.3:1)-(p.vx||0)*.012*i;crumb(p.x+sx,y,k.f,k.sz,k.tr,1,clock+i,k.hot);y-=r*.85}}
function arrow(X0,Y,a,l,c){x.save();x.translate(X0,Y);x.scale(1,.86);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(26,-7);x.lineTo(l-26,-10);x.lineTo(l-28,-21);x.lineTo(l,0);x.lineTo(l-28,21);x.lineTo(l-26,10);x.lineTo(26,7);x.closePath();x.fill();x.restore()}
/* the ring of ground a keeper stands on, and what its trick leaves there */
function arena(z,pal,p){C(pal.d,200,540,190,150);C(pal.g2,200,536,178,140);x.save();x.beginPath();x.ellipse(200,536,178,140,0,0,TAU);x.clip();x.strokeStyle=pal.g;x.lineWidth=7;for(const k of[.78,.5]){x.beginPath();x.ellipse(200,536,178*k,140*k,0,0,TAU);x.stroke()}for(let i=0;i<12;i++){const a=i*TAU/12+.26;glyph(z,200+cos(a)*157,536+sin(a)*123,7,pal.c[1]+'99',pal.c[2]+'99')}x.restore();
  for(const q of R.pools||[]){const u=clamp(q.t,0,1);x.globalAlpha=u;C('#b8690f',q.x,q.y+3,q.r*1.03,q.r*.74);C('#ffb52e',q.x,q.y,q.r,q.r*.68);C('#ffd775',q.x-15,q.y-9,20,7);x.globalAlpha=1}
  if(z===5&&R.tide>=0&&R.tideOn<5.6){const u=clamp(R.tideOn<1.4?R.tideOn/1.4*.5:R.tideOn>5?(5.6-R.tideOn)/.6:1,0,1),e=i=>200+sin(i*.9+(calm?0:clock*3))*9,s=R.tide?1:-1;x.globalAlpha=u*.72;x.fillStyle='#3fc3d6';x.beginPath();x.moveTo(200+s*(230+O),cam-20);for(let i=0;i<=24;i++)x.lineTo(e(i),cam-20+i*(vh+40)/24);x.lineTo(200+s*(230+O),cam+vh+20);x.fill();x.globalAlpha=u;const q=[];for(let i=0;i<=24;i++)q.push(e(i),cam-20+i*(vh+40)/24);L('#e6fffb',5,...q);x.globalAlpha=1}}
function world(y0,y1){const z=R.z,p=R.p,pal=PAL[z],Q=T.QH;ground(z,'g',y0,Math.min(y1,Q),sc);if(y1>Q)ground(z,'r',Math.max(y0,Q),Math.min(y1,R.home),sc);wood(z,'g',y0,Math.min(y1,R.home));
  if(R.kind!=='keeper'&&y0<60){const g=x.createLinearGradient(0,-120,0,80);g.addColorStop(0,'#120f2e');g.addColorStop(1,'#120f2e00');x.fillStyle=g;x.fillRect(-O-30,y0,460+2*O,80-y0)}
  if(R.kind==='keeper'){arena(z,pal,p)}
  if(R.mode==='grove'){const s=R.target;
    if(s&&!s.keeper&&!p.stun){const f=foresee(M,R,s),n=f.down.length,gold=n>1,pu=.5+.5*sin(clock*6);for(const o of f.down.slice(1)){x.globalAlpha=.3+.14*pu;arrow(o.x,o.y,f.a,f.len*.86,'#ffd24a');x.globalAlpha=.9;x.strokeStyle='#ffd24a';x.lineWidth=4;x.beginPath();x.ellipse(o.x,o.y+2,o.r*1.5+pu*4,o.r*.72+pu*2,0,0,TAU);x.stroke()}for(const o of f.hit){x.globalAlpha=.55;x.strokeStyle='#fff5dc';x.lineWidth=2.5;x.setLineDash([6,6]);x.beginPath();x.ellipse(o.x,o.y+2,o.r*1.4,o.r*.66,0,0,TAU);x.stroke();x.setLineDash([])}x.globalAlpha=(gold?.62:.34)+.1*pu;arrow(s.x,s.y,f.a,f.len+12,gold?'#ffd24a':'#fff5dc');x.globalAlpha=1;R.seen=gold?{n,s:f.down[n-1]}:null}else R.seen=null
    if(z===5&&R.kind!=='keeper'&&R.tide>=0&&R.tideOn<4.6){const cx=[70,200,330][R.tide],u=clamp(R.tideOn<1.2?R.tideOn/1.2:R.tideOn>3.8?(4.6-R.tideOn)/.8:1,0,1);x.globalAlpha=u*.75;x.fillStyle='#3fc3d6';x.beginPath();for(let y=0;y<=Q;y+=40)x.lineTo(cx-66+sin(y*.03+clock*3)*7,y);for(let y=Q;y>=0;y-=40)x.lineTo(cx+66+sin(y*.03+clock*3+2)*7,y);x.fill();x.globalAlpha=1}
    for(const m of R.mets){const u=1-m.t/1.3;x.strokeStyle='#ff8370';x.lineWidth=4;x.beginPath();x.ellipse(m.x,m.y,40,30,0,0,TAU);x.stroke();C('#ff837055',m.x,m.y,40*u,30*u)}
    if(R.slams)for(const m of R.slams)if(m.lock){const u=clamp(1-m.t/.98,0,1);C('#ff837044',m.x,m.y,m.r,m.r*.8);C('#ff837088',m.x,m.y,m.r*u,m.r*.8*u);x.strokeStyle='#ff8370';x.lineWidth=5;x.beginPath();x.ellipse(m.x,m.y,m.r,m.r*.8,0,0,TAU);x.stroke()}}
  if(R.signs)for(const g of R.signs)if(g.y>y0-60&&g.y<y1+60){const dark=[7,9].includes(z);x.globalAlpha=.85;TX(g.a,200,g.y,Math.min(30,Math.floor(560/g.a.length)),dark?'#fff5dc':'#3a2450',null);if(g.b)TX(g.b,200,g.y+27,Math.min(20,Math.floor(580/g.b.length)),dark?'#fff5dc':'#3a2450',null);x.globalAlpha=1}
  for(const o of R.road){if(o.y<y0-120||o.y>y1+80)continue;roadItem(o)}
  if(R.kind==='keeper'&&R.mode==='won'){const s=R.sp[0],u=clamp((endT-.35)/.5,0,1);put(s.y,()=>keeper({x:s.x,y:s.y,stage:0,shake:endT<.5?1:0},clock,p.x,p.y,z,0,endT<.6?1:0,{s:lerp(1,.62,calm?u>0?1:0:back(u))}));if(!R.bye&&endT>.9){R.bye=1;bub=[{x:s.x,y:s.y-(z===9?140:128),s:KBYE[z],t:2.6}];tone(note(4),.16,'triangle',.16);tone(note(7),.24,'triangle',.16,0,.12)}}
  if(y1>Q-160&&R.kind!=='keeper')put(Q+2,gate);if(R.kind!=='keeper'&&y0<60){/* the keeper of the place sleeps at the back, and a big fall wakes it for a moment. A beaten one is a friend, and watches */const won=M.zone>z||M.fin;put(16,()=>keeper({x:200,y:16,stage:0,shake:0},clock,p.x,p.y,z,0,0,{s:.66,sleep:!won&&!(R.woke>clock)}))}if(R.kind==='keeper')edges(z,y0,y1,-400,1400,118);else{edges(z,y0,Math.min(y1,Q),10,Q-60,124);edges(z,Math.max(y0,Q),y1,Q+70,R.home-50,148)}
  for(const s of R.sp){if(s.y<y0-60||s.y>y1+220||s.st==='gone')continue;if(s.keeper){put(s.y,()=>{if(z===7){const k=400-s.x;x.globalAlpha=.62;keeper({x:k,y:s.y,stage:s.stage,shake:0},clock+1,p.x,p.y,7,0,0,{blank:1,face:-1});x.globalAlpha=1}const wd=R.slams.reduce((a,m)=>m.lock?Math.max(a,clamp((1.15-m.t)*4,0,1)):a,0);keeper(s,clock,p.x,p.y,z,Math.max(wd,R.gust>1.4?1:0),0);if(R.hush)for(let i=0;i<9;i++){x.globalAlpha=.75;C(FOG[i%3],s.x-84+i*21+(calm?0:sin(clock+i)*7),s.y+10-(i%2)*8,24,17)}x.globalAlpha=1});continue}
    put(s.st==='fall'?s.y+Math.max(0,sin(s.a))*s.len*.5:s.y,()=>{const k=s.shake>0&&!calm?sin(clock*80)*s.shake*14:0;s.lean*=.86;let tx=s.x+k+s.lean*s.h,ty=s.y-s.h;
      if(s.st==='fall'){const u=Math.pow(s.t/T.fallTime,2.1),a=Math.min(1,u);tx=lerp(s.x,s.x+cos(s.a)*s.len,Math.sin(a*1.57));ty=lerp(s.y-s.h,s.y+sin(s.a)*s.len*.86,a);shadow((s.x+tx)/2,s.y+(ty-s.y)*.5*a+4,s.len*.4*a+10,16,.2)}
      base(s.x,s.y,s.r,z);if(s.legs)for(const q of[-1,1])for(let i=0;i<2;i++){const w=sin(clock*18+i*2+q)*6;L('#8a60e0',5,s.x+q*s.r*.6,s.y-4,s.x+q*(s.r+10+i*6),s.y-12+w,s.x+q*(s.r+13+i*7),s.y+6+w*.5)}
      if(s.sunk){x.globalAlpha=.5}spire(s.x,s.y,tx,ty,s.r*.82,z,{stage:Math.min(3,Math.floor((1-Math.max(0,s.hp)/s.max)*4)),shell:s.shell>0,tr:s.tr,t:clock,glow:s.tr?.5+.14*sin(clock*4):s===R.target?.32:.14});x.globalAlpha=1;
      if(s.st==='up'&&M.wish&&(M.wish.k==='t'||M.wish.k==='b')&&grants({tr:s.tr,sz:s.sz})){const Y=s.y-s.h-26+(calm?0:sin(clock*3)*3);halo('#fff3b8',s.x,Y,20,.8);C('#f7e7ba',s.x,Y,8.5);eyeDots(s.x,Y,3,1.3)}
      if(s.q==='charge'&&s.st==='up'&&sin(clock*5+s.x)>.72)L('#fff6a0',2.5,s.x-12,s.y-s.h*.7,s.x+4,s.y-s.h*.62,s.x-4,s.y-s.h*.5,s.x+12,s.y-s.h*.42);
      if(s.q==='walk'&&s.st==='up'&&!s.legs)eyeDots(s.x,s.y-s.h*.34,7,blink(clock,s.x)?.5:3.2);
      if(s.st==='up'&&s.hp<s.max){const w=s.r*1.7;R4('#120f2ecc',s.x-w/2,s.y+13,w,8,4);R4(s.shell?'#eaffff':pal.c[1],s.x-w/2+1.5,s.y+14.5,Math.max(0,(w-3)*s.hp/s.max),5,2.5)}})}
  for(const c of R.items)put(c.y,()=>{shadow(c.x,c.y+2,11);if(c.loose){x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.ellipse(c.x,c.y,22+sin(clock*12)*4,15,0,0,TAU);x.stroke()}crumb(c.x,c.y-c.z-12-(calm?0:abs(sin(clock*4))*4),c.f,c.sz,c.tr,1.15,clock,c.hot)});
  for(const r of R.qr)if(r.st!=='out')put(r.y,()=>{const k=r.id==='twins'?'tansy':r.id;folk(r.x,r.y,k,{t:clock,tool:r.st==='flat'||r.c.length?undefined:0,swing:r.st==='chop'?1.1-r.t:9,face:r.face||1,run:r.st==='go'||r.lv,ph:clock*11,flat:r.st==='flat',dizzy:r.st==='flat',carry:r.c.length>0});let y=r.y-60;for(const c of r.c){y-=11;crumb(r.x,y,c.f,c.sz,c.tr,.9,clock);y-=9}});
  if(R.stray)if(!R.stray.got)put(R.stray.y,()=>{ling(R.stray.x,R.stray.y,13,z,0,0,clock);TX('?',R.stray.x,R.stray.y-42,22,'#ffd24a')});else put(p.y-8,()=>ling(p.x-30*p.face,p.y-6,11,z,0,0,clock*2));
  if(scene==='run')drawPet();if(scene==='run'){const road=R.mode==='road',mv=road||Math.hypot(p.vx,p.vy)>22;put(p.y+(p.z>0?6:0),()=>{if(p.inv>0&&!calm&&(p.inv*14|0)%2)x.globalAlpha=.55;heroAt(p,{road,mk:road?M.mount:0,run:mv&&!(road&&M.mount),ph:steps,st:p.st?p.st*.9:0,dizzy:p.stun>0||p.slow>0,away:!road&&R.target&&R.target.y<p.y-14&&!mv,down:road,brow:!!R.target,open:road&&R.carry.length?.8:0});x.globalAlpha=1})}
  flush();
  if(R.mode==='grove')beat()}
function beat(){const s=R.target;if(!s||R.p.stun>0||s.sunk)return;if(R.seen){const o=R.seen.s;TX(R.seen.n,clamp(o.x,20,380),Math.max(cam+112+Page.top*unit(),o.y-o.h-12+(calm?0:sin(clock*6)*2)),22+Math.min(5,R.seen.n)*3,'#ffd24a')}const g=R.ring,X0=s.x,Y=s.keeper?s.y-6:s.y-s.h*.34,b=s.keeper?30:24,u=g.t/g.per,w=ptol(M,R),e=Math.abs(g.t-g.per-T.late),hot=e<T.perfect*w,ok=e<T.good*w,r=u<1?b+(1-u)*62:Math.max(5,b-(g.t-g.per)*95);
  C(hot?'#ffe45acc':'#1d184399',X0,Y,b);x.lineWidth=10;x.strokeStyle='#120f2e';x.beginPath();x.arc(X0,Y,b,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle=hot?'#fff':'#fff5dc';x.stroke();
  x.globalAlpha=clamp(g.t*5,0,1);x.lineWidth=12;x.strokeStyle='#120f2ed9';x.beginPath();x.arc(X0,Y,r,0,TAU);x.stroke();x.lineWidth=5;x.strokeStyle=hot?'#ffe45a':ok?'#9ff5cf':'#fff';x.stroke();x.globalAlpha=1;
  if(ZONES[R.z].beats.length>1&&!R.hush){const B=ZONES[R.z].beats,n=B.length;for(let i=0;i<n;i++){const k=(g.i+i)%n;C(i?'#1d184399':'#ffd24a',X0+(i-(n-1)/2)*15,Y+b+14,B[k]>.7?6:4)}}
  if(R.combo>1){TX('×'+(1+T.comboUp*Math.min(R.combo,T.comboMax)).toFixed(2),X0+b+36,Y-b+2,17,'#ffd24a');TX(R.combo,X0+b+36,Y-b-16,24+Math.min(8,R.combo*.3),'#fff5dc')}}
function gate(){const Q=T.QH,c=PAL[R.z].c;for(const X0 of[36,364]){shadow(X0,Q+3,20);R4('#6b4a34',X0-7,Q-86,14,90,4);R4('#87613f',X0-7,Q-86,5,90,3);halo('#ffd24a',X0,Q-96,34,.6);R4('#3a2a3a',X0-10,Q-110,20,24,6);R4('#ffe08a',X0-7,Q-106,14,16,4)}
  x.strokeStyle='#6b4a34';x.lineWidth=5;x.beginPath();x.moveTo(36,Q-84);x.quadraticCurveTo(200,Q-52,364,Q-84);x.stroke();for(let i=1;i<9;i++){const u=i/9,X0=36+328*u,Y=Q-84+64*u*(1-u)*1.0,w=calm?0:sin(clock*3+i)*3;P([c[1],'#ffd24a','#ff8370'][i%3],X0-9,Y,X0+9,Y,X0+w,Y+20)}
  C('#1d1843',200,Q-52,19);C('#87613f',200,Q-53,17);C(PAL[R.z].d,200,Q-53,13.5);glyph(R.z,200,Q-53,9,c[0],c[1])}
function roadItem(o){const c=PAL[R.z],X0=o.x,Y=o.y,d=Y-R.p.y;switch(o.k){
  case'shard':P('#7fe9ff',X0,Y-13+sin(clock*5+Y)*2,X0+7,Y-5,X0,Y+4,X0-7,Y-5);P('#38b4e6',X0,Y-13+sin(clock*5+Y)*2,X0+7,Y-5,X0,Y+4);break;
  case'honey':{const q=R.z===5?['#0f5a55','#2fa487','#7fe0bd','#d8fff0']:R.z===9?['#26215c','#5b52b8','#9a90f0','#e4e0ff']:['#b8690f','#ffb52e','#ffd775','#ffe9a8'];C(q[0],X0,Y+3,o.r*1.05,o.r*.72);C(q[1],X0,Y,o.r,o.r*.66);C(q[2],X0-o.r*.3,Y-o.r*.2,o.r*.42,o.r*.2);C(q[3],X0+o.r*.4,Y+sin(clock*2)*3,5,4);break}
  case'ice':R4('#bfe8fa',26,Y,348,o.h,26);R4('#e6f8ff',40,Y+10,320,o.h-20,20);for(let i=0;i<4;i++)L('#fff',4,70+i*80,Y+26+i*18,96+i*80,Y+16+i*18);break;
  case'gust':for(let i=0;i<5;i++){const u=((clock*1.5+i*.23)%1),q=o.dir>0?u:1-u;x.globalAlpha=sin(u*3.14)*.8;L('#fff',4,q*380,Y+15+i*28,q*380-o.dir*46,Y+15+i*28,q*380-o.dir*58,Y+8+i*28)}x.globalAlpha=1;break;
  case'wave':x.fillStyle='#39b9cf';x.beginPath();for(let i=0;i<=10;i++)x.lineTo(24+i*35.2,Y-o.h/2+sin(i+clock*3)*4);for(let i=10;i>=0;i--)x.lineTo(24+i*35.2,Y+o.h/2+sin(i+clock*3+2)*4);x.fill();for(let i=0;i<6;i++){const u=((clock*.7+i*.17)%1),q=o.dir>0?u:1-u;L('#d8fff8',4,30+q*330,Y-32+i*13,30+q*330+o.dir*18,Y-32+i*13)}break;
  case'log':put(Y,()=>{shadow(X0,Y+7,o.w*1.02,9);if(R.z===8){R4('#39445f',X0-o.w,Y-16,o.w*2,23,5);R4('#7e8cab',X0-o.w,Y-19,o.w*2,12,5);for(let i=-1;i<2;i++)R4('#566382',X0+i*o.w*.62-5,Y-21,10,29,3)}else if(R.z===3){R4('#33203f',X0-o.w,Y-15,o.w*2,20,10);R4('#6a4480',X0-o.w,Y-17,o.w*2,10,5);for(let i=0;i<6;i++)P('#33203f',X0-o.w+12+i*o.w*.32,Y-14,X0-o.w+19+i*o.w*.32,Y-30,X0-o.w+26+i*o.w*.32,Y-14)}else if(R.z===9){R4('#1b1a3c',X0-o.w,Y-16,o.w*2,23,8);R4('#6a72c9',X0-o.w,Y-19,o.w*2,12,6);for(let i=-1;i<2;i++)star('#fff',X0+i*o.w*.6,Y-13,4)}else if(R.z===2||R.z===6){R4('#8fb4cc',X0-o.w,Y-18,o.w*2,25,9);R4('#eaf7fd',X0-o.w,Y-20,o.w*2,13,7)}else{R4('#6d472e',X0-o.w,Y-16,o.w*2,23,11);R4('#96673f',X0-o.w,Y-18,o.w*2,13,7);C('#d9b07c',X0-o.w+5,Y-5,7,11);C('#96673f',X0-o.w+5,Y-5,3.5,6)}});break;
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
  if(R.z===7&&R.mode!=='home'||R.hush){if(!dk){dk=document.createElement('canvas')}const w=Math.ceil((400+2*O)/4),h=Math.ceil(vh/4)+16;if(dk.height!==h||dk.width!==w){dk.width=w;dk.height=h}const g=dk.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle=R.hush?'rgba(8,6,26,.6)':'rgba(10,7,32,.72)';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';const hole=(X0,Y,r)=>{X0=(X0+O)/4;Y=(Y-cam)/4+4;r/=4;if(Y<-r||Y>h+r)return;const q=g.createRadialGradient(X0,Y,r*.25,X0,Y,r);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(X0-r,Y-r,r*2,r*2)};hole(p.x,p.y-30,175+R.carry.length*14);for(const s of R.sp)if(s.st!=='gone')hole(s.x,s.y-50,s.keeper?230:s.tr?100:66);for(const c of R.items)hole(c.x,c.y-10,70);hole(36,T.QH-90,80);hole(364,T.QH-90,80);for(const o of R.road)if(o.c||o.on||o.go)hole(o.x,o.y-30,80);if(R.mode==='won')x.globalAlpha=clamp(1-endT/1.2,0,1);/* the light comes back */x.drawImage(dk,-O,cam-16,w*4,h*4);x.globalAlpha=1}
  if(R.hush&&R.mode==='grove'){moon(cam+236>330?62:200,cam+194,30,M.moon,clock,{lx:0,ly:1,sleep:0})}
  if(R.kind==='keeper'){const l=R.fogT-R.t,u=clamp(1-l/(T.keeperTime*.8),0,1),e=R.mode==='lost'?1.25:R.mode==='won'?u*.62*(1-clamp(endT/1.2,0,1)):u*.62;fogRing(e)}
  else if(R.fogY>-85&&R.mode!=='home')fogBank(Math.min(R.fogY,T.QH-30),y0)}
const FOG=['#8e86bd','#b1a9d8','#d5cff0'];
function fogBank(Y,y0){if(Y<y0-90)return;for(let k=0;k<3;k++){x.globalAlpha=[.55,.8,.97][k];x.fillStyle=FOG[k];const yy=Y+26-k*26,n=Math.ceil(O/66);x.beginPath();x.moveTo(-10-n*66,y0-20);x.lineTo(-10-n*66,yy);for(let i=-n;i<7+n;i++){const X0=i*66+(calm?0:sin(clock*.8+k*2+i)*10);x.arc(X0,yy-6+sin(i*2.3+k+clock)*6,40,2.6,.5,true)}x.lineTo(410+n*66,y0-20);x.fill()}x.globalAlpha=1;for(let i=0;i<3;i++){const X0=70+i*130+sin(clock*.6+i)*18,yy=Y-52-i%2*24;if(!blink(clock,i*2)){C('#4a3f86',X0-9,yy,4.5,6);C('#4a3f86',X0+9,yy,4.5,6)}}}
function fogRing(e){if(e<=0)return;const cy=cam+vh*.5,rad=lerp(560,60,Math.min(1,e));for(let k=0;k<3;k++){x.globalAlpha=[.4,.6,.9][k];x.fillStyle=FOG[k];x.beginPath();x.rect(-20-O,cam-40,440+2*O,vh+80);const r=rad+k*28;for(let i=90;i>=0;i--){const a=i*TAU/90,q=r+abs(sin(a*9+clock*.5+k))*26;x[i===90?'moveTo':'lineTo'](200+cos(a)*q*.72,cy+sin(a)*q)}x.fill('evenodd')}x.globalAlpha=1}
function screenUI(){const p=R.p;
  if(M.wish&&!hintS&&R.kind!=='keeper'&&(R.mode==='grove'||R.mode==='road')){const ok=R.carry.some(grants),y=86+Page.top*unit();C('#1d1843',33,y,24.5);C('#fffaf0',33,y,22);if(ok){x.strokeStyle='#2fa487';x.lineWidth=3.5;x.beginPath();x.arc(33,y,23,0,TAU);x.stroke()}wishPic(33,y,.72);if(ok){C('#2fa487',50,y+15,9);L('#fff',3,46,y+15,49,y+18,54,y+11)}}
  if(R.mode==='grove'){const s=R.sp[0];if(R.kind==='keeper'&&s.st!=='gone'){if(!hintS){const y=118+Page.top*unit();R4('#120f2edd',50,y+4,300,20,10);R4(PAL[R.z].c[1],54,y+8,292*Math.max(0,s.hp/s.max),12,6);for(let i=1;i<4;i++)R4('#120f2e',50+i*75,y+6,3,16,0);TX(KEEPERS[R.z],200,y-6,20)}}
    else{if(R.t>R.fogT-10||R.carry.length>=cap(M)||(R.tut&&ready.grab)){const y=vh-46-Page.low*unit()+(calm?0:abs(sin(clock*5))*-9),late=R.t>R.fogT;x.save();x.translate(200,y);R4(late?'#ff8370':'#1d1843dd',-66,-19,132,36,18);x.restore();const c=late?'#2b0f1c':'#ffd24a';TX('Way out',186,y+6,18,c,null);L(c,5,243,y-8,243,y+4);P(c,234,y+2,252,y+2,243,y+12)}
      const n=cap(M),w=n*17;for(let i=0;i<n;i++){const c=R.carry[i],X0=200-w/2+i*17+8,y=78+Page.top*unit();/* satchel dots sit under the fog pill */if(hintS)break;C('#120f2ecc',X0,y,7.5);if(c)C(PAL[c.f].c[1],X0,y,5.5)}
      if(R.z===6){const y=vh-100-Page.low*unit();R4('#1d1843cc',330,y-24,56,48,14);x.save();x.translate(358,y);x.rotate(R.wind*1.2);L('#fff',5,-14,0,12,0);P('#fff',8,-9,20,0,8,9);x.restore()}}}
  else if(R.mode==='road'){const u=clamp((p.y-T.QH)/R.RL,0,1);R4('#120f2ecc',372,vh*.26,8,vh*.42,4);R4('#ffd24a',372,vh*.26,8,vh*.42*u,4);C('#fff5dc',376,vh*.26+vh*.42*u,8);C('#ffe9a0',376,vh*.26+vh*.42+12,9);C('#1d1843',373.5,vh*.26+vh*.42+11,1.3);C('#1d1843',378.5,vh*.26+vh*.42+11,1.3)}}
/* HOME */
/* Moonlings at home are repainted in turn, a few each frame, so a full yard stays smooth. */
const GIFTS=[[26,.13,.62],[376,.5,.66],[22,.42,.62],[378,.72,.62],[146,1,.56],[262,1,.5],[24,.72,.6],[378,.94,.56],[66,1.01,.56],[204,1.02,.5]];
let turn=0;function lingPic(h,i,tr){let g=h.g;const w=Math.ceil(96*sc);if(!g||g.width!==w){g=h.g=document.createElement('canvas');g.width=g.height=w;h.fresh=0}if(!h.fresh||(turn+i)%8===0){h.fresh=1;const o=x;x=g.getContext('2d');x.setTransform(sc,0,0,sc,0,0);x.clearRect(0,0,96,96);ling(48,68,[9.5,10.5,11.5][h.ti],h.f,h.ti,tr,clock+h.f*.7+h.ti,{face:h.face,happy:h.hop>0||fin||cur});x=o}return g}
function drawYard(o,y0,y1){const my=o+moonY(),mr=moonR(moonShow.lv),st=stageOf(moonShow.lv),up=fin?ease(clamp((fin.t-1)/3.4,0,1)):0;ground(0,'y',Math.max(o,y0),y1,sc);wood(0,'y',Math.max(o,y0),y1);
  for(let i=0;i<7;i++){const u=i/6,X0=200+sin(u*3)*16,Y=lerp(o+44,my-mr-14,u);C('#22335e',X0,Y+3,19,9);C('#6a7cbb',X0,Y,18,8.5);C('#8496d6',X0-3,Y-1.5,11,4.5)}
  for(const [X0,Y,f] of [[34,.36,5],[368,.62,3],[28,.86,1],[372,.93,0],[120,1.02,7]]){const yy=o+Math.min(vh-dockH()-22,moonY()*.4+Y*(vh-dockH()-moonY()*.4));put(yy,()=>{shadow(X0,yy+2,20);C('#1f4a5c',X0-11,yy-9,13,11);C('#1f4a5c',X0+11,yy-9,13,11);C('#2b6474',X0,yy-15,16,14);for(let i=0;i<4;i++)C(PAL[f].c[1],X0-12+i*8,yy-10-(i%2)*9,2.8)})}
  /* one thing from every place whose keeper has given way */
  {const lo=vh-dockH()-10,hi=150;for(let i=0;i<10;i++)if(M.zone>i||M.fin){const [X0,u,s]=GIFTS[i],yy=o+lerp(hi,lo,u);put(yy,()=>prop(i,i===8?0:1,X0,yy,s,X0>200?-1:1))}}
  halo('#fff0b0',200,my+10,240+st*14,(.34+st*.05)*(1-up*.7));
  C('#22335e',200,my+mr*.92,mr*1.25+20,34);C('#5d6fb0',200,my+mr*.88,mr*1.15+16,29);C('#7f92d1',200,my+mr*.84,mr*1.05+12,24);
  if(o+20>y0-60){for(let i=-Math.ceil(O/44);i<10+O/44;i++){const X0=i*44+2;if(X0>140&&X0<250)continue;R4('#c9bfe8',X0-5,o+4,10,38,4);R4('#e8e0ff',X0-5,o+4,4,38,3)}R4('#c9bfe8',-6-O,o+18,142+O,7,3);R4('#c9bfe8',262,o+18,144+O,7,3);for(const X0 of[136,262]){R4('#6b4a34',X0-6,o-14,12,60,4);halo('#ffd24a',X0,o-20,30,.55);C('#ffe08a',X0,o-20,8)}}
  put(o+206,()=>{const hx=0,hy=0;x.save();x.translate(332,o+212);x.scale(.8,.8);shadow(hx,hy+2,56,12);R4('#e8d7c0',hx-40,hy-52,80,54,8);R4('#cdb597',hx+14,hy-52,26,54,8);P('#7a4be0',hx-54,hy-46,hx-8,hy-104,hx+8,hy-104,hx+54,hy-46);P('#5429ad',hx+8,hy-104,hx+54,hy-46,hx+16,hy-46);R4('#5b3a26',hx-30,hy-30,20,32,8);C('#ffd24a',hx-14,hy-14,2);C('#ffe9a0',hx+16,hy-26,11);L('#a07a50',3,hx+16,hy-37,hx+16,hy-15);L('#a07a50',3,hx+5,hy-26,hx+27,hy-26);R4('#5429ad',hx+20,hy-112,13,26,2);if(!calm)for(let i=0;i<3;i++){const u=((clock*.35+i*.33)%1);x.globalAlpha=(1-u)*.5;C('#e6dfff',hx+26+sin(u*5+i)*7,hy-114-u*40,5+u*7)}x.globalAlpha=1;x.restore()});
  const hero={x:hx(),y:o+hy(),face:1,vx:0,z:fin&&!calm?abs(sin(clock*6))*14:0};if(scene==='home'){if(cur&&cur.k==='feed')hero.x=lerp(hx(),110,.4);put(hero.y,()=>{heroAt(hero,{mk:0,run:0,open:cur&&cur.k!=='card'?1:0})});if(M.mount&&!fin)put(o+hy()+34,()=>mount(52,o+hy()+44,M.mount,sin(clock)*.4,0,clock))}
  turn++;herd.forEach((h,i)=>put(o+h.y,()=>{const z=fin?abs(sin(clock*6+h.f+h.ti))*16:h.hop>0?sin(h.hop*6.28)*22:0;const l=M.lings[h.f+'-'+h.ti];x.drawImage(lingPic(h,i,l?l.tr:0),h.x-48,o+h.y-z-68,96,96);if(h.dig&&!calm&&sin(clock*8+h.f)>0)P('#7fe9ff',h.x+12*h.face,o+h.y-8,h.x+16*h.face,o+h.y-3,h.x+12*h.face,o+h.y+2,h.x+8*h.face,o+h.y-3)}));
  put(my+mr*.8,()=>{let y=my+(calm?0:sin(clock*1.6)*3);if(reveal&&reveal.go===undefined&&!calm)moonSq=sin(clock*40)*.03;if(!fin)moon(200,y,mr*(scene==='home'?1:1),{lv:moonShow.lv,foods:M.moon.foods,tr:M.moon.tr},clock,{sq:moonSq,mouth,lx:cur?-.4:sin(clock*.5),ly:cur?.8:.2})});
  if(!(turn%20)&&scene==='home'){const b=$('moonbar');barB=(b.offsetTop+b.offsetHeight)*unit()}if(!cur&&!fin&&!sheet&&M.wish&&scene==='home'){const q=calm?0:sin(clock*1.3)*2,top=barB+33,by=Math.max(top,my-mr-8)+q,bx=clamp(200-mr*(top>my-mr-8?1.02:.72)-28,36,200);put(my+mr*.8+1,()=>{C('#fffaf0',200-mr*.62,my-mr*.66+q,4,4);C('#fffaf0',200-mr*.72-4,my-mr*.8+q,6,6);C('#fffaf0',bx,by,31,27);wishPic(bx,by,.95)})}
  flush();
  if(cur&&cur.k==='feed'&&!cur.done){const u=clamp(cur.t/(cur.d*(cur.last?.6:1)),0,1),f=cur.f.c;if(f.stray)ling(lerp(cur.x0,200,u),lerp(cur.y0+50,my,u)-sin(u*3.14)*90,13,f.f,0,0,clock);else crumb(lerp(cur.x0,200,u),lerp(cur.y0,my+mr*.2,u)-sin(u*3.14)*90,f.f,f.sz,f.tr,1.25-u*.4,clock)}
  if(reveal&&reveal.go!==undefined){const b=reveal.b,u=Math.min(1,reveal.go/.45),c=PAL[b.f].c,y=my+16;x.globalAlpha=.55*u;C('#120f2e',200,y-20,170*u,170*u);x.globalAlpha=1;if(!calm&&b.t>0||b.isNew){x.save();x.translate(200,y-24);x.rotate(clock*.4);const n=8+b.t*4;for(let i=0;i<n;i++){x.rotate(TAU/n);x.globalAlpha=.35*u;P(i%2?c[1]:'#ffe9a0',-10-b.t*2,-30,0,-(120+b.t*40)*u,10+b.t*2,-30)}x.restore();x.globalAlpha=1}halo(c[1],200,y-24,120*u,.9);const k=calm?1:back(u);x.save();x.translate(200,y+22);x.scale(k,k);ling(0,0,38,b.f,b.t,b.tr,clock,{happy:1});x.restore();if(!b.isNew)for(let i=0;i<Math.min(9,b.s);i++)star('#ffd24a',200+(i-(Math.min(9,b.s)-1)/2)*24,y-104,10,sin(clock*3+i)*.2)}}
function drawFin(){const u=ease(clamp((fin.t-1)/3.6,0,1)),sky=clamp((fin.t-1.4)/2.4,0,1),mr=moonR(M.moon.lv);x.globalAlpha=sky;const hz=vh*.62,g=x.createLinearGradient(0,0,0,hz+60);g.addColorStop(0,'#0b0a24');g.addColorStop(.7,'#2b2468');g.addColorStop(1,'#2b246800');x.fillStyle=g;x.fillRect(-O,0,400+2*O,hz+60);for(let i=0;i<60+O/4;i++){const X0=hash(i)*(400+2*O)-O,Y=hash(i+70)*hz,q=.4+.6*abs(sin(clock*1.3+i));x.globalAlpha=sky*q;if(i%9===0)star('#fff3a8',X0,Y,6,clock*.3);else C('#fff',X0,Y,1.2+hash(i+9)*1.4)}x.globalAlpha=1;
  const y=lerp(moonY(),vh*.3,u);halo('#fff3c8',200,y,lerp(mr*2,300,u),.7);if(!calm){x.save();x.translate(200,y);x.rotate(clock*.06);for(let i=0;i<14;i++){x.rotate(TAU/14);x.globalAlpha=.09*u;P('#fff6c8',-16,-mr,0,-360,16,-mr)}x.restore();x.globalAlpha=1}
  moon(200,y,mr*lerp(1,1.12,u),M.moon,clock,{lx:0,ly:u<1?.5:1,mouth:fin.t<1.2?.5:0});if(!calm&&fin.t>4.4&&Math.random()<.16)burst(40+Math.random()*320,cam+60+Math.random()*vh*.4,14,['#ffd24a','#ff86ba','#9ff5cf','#7fe9ff'],190)}
/* START: the very first visit goes straight to a spire. */
if(M.stats.runs===0){R=startRun(M,0,'grove');scene='run';cam=R.p.y-vh*.6;$('moonbar').hidden=true}else{$('moonbar').hidden=false;cam=0;const s=(Date.now()-M.at)/1000;if(M.due){queue=[{k:'finale'}];next()}/* the ending was cut short: show it now */if(M.at&&s>60)welcome(s);if(!cur)dock()}
requestAnimationFrame(t=>{last=t;frame(t)});
/* BOOT END */

/* own.js */
// Moon crumbs: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
let kept=null,plan=null,tour=0,idle=0;const PLACES=[0,3,1,8,6,2,4],woke=wake;
Page.own({
 save,
 button:'#mute',
 muted:()=>M.mute,
 still:()=>scene==='home'||paused||!$('sheet').hidden||!$('card').hidden,
 quick:true, // it is played to a beat
 rest:()=>scene==='run'&&paused?100:!$('sheet').hidden?48:0,
 tell:()=>`The moon is level ${M.moon.lv}. ${Object.keys(M.lings).length} moonlings found. ${scene==='run'?'They are out gathering crumbs.':'They are at home with the moon.'}${M.pal?' '+palSay()+', and comes along.':''}${M.wish?' The moon wishes for '+wishSay()+'.':''}`,
 // it topples spires in rows, fills its satchel, dodges home, feeds the moon, and goes somewhere new
 show:{
  start(){kept={M,scene,queue:cur?[cur,...queue]:queue,owed};const m=newMeta();m.mute=M.mute;m.stats.runs=9;for(const k of RIDS)m.stats.fox[k]=1;m.lings={'0-1':{s:2,tr:1}};m.pal='0-1';m.moon.lv=8;m.moon.foods=[0,0,1,2,0,3];m.seenTr=255;m.up.topple=3;m.up.satchel=2;m.evIn=6;
   M=m;while(M.goals.length<3)newGoal(M);M.wish={k:'b',v:0};wake=()=>{};hideCard();fin=null;queue=[];cur=null;owed=0;herd=[];plan=null;tour=0;this.trip();const f=wipeTo;wipeTo=null;wipe=0;f();bannerT=0},
  trip(){const z=PLACES[tour++%PLACES.length];M.zone=z;M.sel=z;M.up.might=Math.round(z*6.2+2);go(z,'grove')},
  step(){bannerT=0;if(wipe>0)return;
   if(scene==='home'){ptr=null;queue=queue.filter(q=>q.k==='feed');if(cur&&cur.k!=='feed')next();if(cur)idle=0;else if(++idle>14){idle=0;this.trip()}return}
   const p=R.p,go=(a,b)=>{ptr={id:-1,mv:true,x0:0,y0:0,x:a*34,y:b*34,tx:p.x,hx:[]}};
   if(R.mode==='grove'){
    const to=(X,Y,own)=>{let a=X-p.x,b=Y-p.y,d=Math.hypot(a,b);if(d<5){go(0,0);return true}a/=d;b/=d;let c=a,e=b;
     for(const s of R.sp){if(s.st!=='up'||s===own&&d<70)continue;const u=s.x-p.x,v=s.y-p.y,al=u*a+v*b,pe=u*b-v*a;if(al>0&&al<Math.min(d+20,90)&&abs(pe)<s.r+20){const w=(pe>0?-1:1)*1.5;c+=b*w;e-=a*w}}
     d=Math.hypot(c,e);go(c/d,e/d)};
    const full=R.carry.length>=cap(M),near=R.items.filter(c=>c.no<=0&&c.y>R.fogY+40).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    if(R.t>17&&!near||full||R.t>24){to(clamp(p.x,60,340),T.QH+40);return}
    if(near&&!R.sp.some(s=>s.st==='fall')){plan=null;to(near.x,near.y);return}
    if(!plan||plan.R!==R||plan.s.st!=='up'||plan.s.sunk>0){plan=null;let best=-1e9;const X0=p.x,Y0=p.y;for(const s of R.sp){if(s.st!=='up'||s.sunk>0)continue;for(let i=0;i<8;i++){const a=i*TAU/8,X=s.x+cos(a)*(s.r+20),Y=s.y+sin(a)*(s.r+20);if(X<30||X>370||Y<60||R.sp.some(o=>o!==s&&o.st==='up'&&Math.hypot(o.x-X,o.y-Y)<o.r+22))continue;p.x=X;p.y=Y;const v=foresee(M,R,s).down.length*110-Math.hypot(X-X0,Y-Y0)-(s.sz?60:0);if(v>best){best=v;plan={R,s,X,Y,n:0}}}}p.x=X0;p.y=Y0}
    if(!plan){to(clamp(p.x,60,340),T.QH+40);return}
    const g=R.ring,there=plan.hit||++plan.n>70||to(plan.X,plan.Y,plan.s);if(!there)return;
    if(!R.target){if(plan.hit||plan.n>110)plan=null;else to(plan.s.x,plan.s.y,plan.s);return}plan.hit=1;go(0,0);if(g.t-g.per-T.late>-.045)want.strike=true}
   else if(R.mode==='road'){
    let best=p.x,low=1e9;for(let X=44;X<=356;X+=12){let c=abs(X-p.x)*.12+abs(X-200)*.02;for(const o of R.road){const d=o.y-p.y;if(o.k==='ollo'){if(o.st==='tell'||o.st==='charge')c+=abs(o.x-X)<62?80:0;continue}if(d<-10||d>270)continue;const u=abs((o.x||0)-X),k=1-d/400;if(o.k==='shard'){if(u<26)c-=14*k}else if(o.k==='log'){if(u<o.w+22)c+=14*k}else if(['wave','gust','ice'].includes(o.k));else if(o.st==='trip'||o.st==='sad'||o.st==='smug');else if(u<(o.r||22)+30)c+=70*k}if(c<low){low=c;best=X}}
    go(0,0);ptr.tx=best;
    if(p.hop<=0&&R.road.some(o=>{const d=o.y-p.y,u=abs((o.x||0)-p.x);return d>22&&d<64&&(o.k==='log'?u<o.w+16:o.k==='bram'?u<80:o.k==='twins'?1:['rock','roller','vent','snare','pip','honey','wave'].includes(o.k)&&u<(o.r||24)+16)}))want.hop=true}},
  // somebody new goes on among these spires, and the fog waits for their first touch. Anybody else is at home with the moon
  end(){const k=kept;kept=null;plan=null;wake=woke;M=k.M;ptr=null;want={};pend=null;wipe=0;wipeTo=null;queue=[];cur=null;herd=[];ready={};bub=[];floats.length=0;endT=0;endRes=null;stop=0;bannerT=0;hideCard();hint('');shown=M.sh;moonShow={lv:M.moon.lv,xp:M.moon.xp};owed=k.owed;$('dock').hidden=true;
   if(M.stats.runs===0){const up=R&&scene==='run'&&R.z===0&&R.mode==='grove'&&R.p.y>300?R.sp.filter(s=>s.st==='up'):[];if(up.length<6){go(0,'grove');const f=wipeTo;wipeTo=null;wipe=1.01;f();return}
    const p=R.p;Object.assign(R,{tut:true,begun:false,t:0,fogT:T.fogWait+17,fogY:-90,carry:[],items:[],qr:[],road:[],mets:[],event:null,stray:null,strayGot:false,combo:0,combos:0,chips:0,bumps:0,fooled:0,seen:null,target:null,holdT:0,shield:0,floatBack:0,prick:0});
    up.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).forEach((s,i)=>{s.shell=s.burn=0;s.q='';s.max=s.hp=i<2&&!s.sz?4.5:T.hpBase*[1,2.3,6.5][s.sz]});buildRoad(M,R);return}
   R=null;scene='home';keyM=1;yard=cam=0;$('fog').hidden=true;$('moonbar').hidden=false;queue=k.queue;if(queue.length)next();else dock()}
 }
});

})();