/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM  the rules: no page access, seeded chance, steps of 1/30 s. S is one night and plain data, B is what is saved */
const DT=1/30,A=(k,n,c,cap,per,hp,dps,sp,cl,say,up,x={})=>({k,n,c,cap,per,hp,dps,sp,cl,say,up,an:1,...x});
const TH={
 goose:A('goose','Geese',35,2,7,92,15,.6,.44,'Afraid of nothing. Dogs run from them.','Rams run from them too.',{beats:['dog']}),
 dog:A('dog','Dogs',35,2,7,92,15,.66,.44,'Good dogs. Foxes run from them.','The first bite counts three times.',{beats:['fox']}),
 fox:A('fox','Foxes',35,2,7,88,15.5,.68,.44,'Quick and rude. Geese run from them.','Every third blow misses them.',{beats:['goose']}),
 hare:A('hare','Hares',30,2,5,40,5,1,.8,'Too fast to fight. They go and find new floor by themselves.','One more in every house.'),
 ram:A('ram','Rams',50,1,10,190,9,.46,.4,'Walls bother them. They bother walls.','The first butt brings half a house down.',{wall:60}),
 tort:A('tort','Tortoises',50,1,11,400,7.5,.36,.4,'Slow, and hard to upset.','They mend by themselves.'),
 owl:A('owl','Owls',50,1,10,50,12.6,.52,.35,'They throw nuts from two steps behind.','They throw farther.',{rng:1.35}),
 pea:A('pea','Peacocks',55,1,12,120,8,.55,.35,'Everybody near one fights half again as hard.','Seen from much farther away.',{aura:1.1}),
 mag:A('mag','Magpies',40,1,8,70,9,.9,.24,'On the neighbours’ floor they pocket stones for you.','They pocket twice as many.'),
 basin:{k:'basin',n:'Basin',c:30,hp:95,say:'Only on a fountain. It gives far more stones.','up':'It gives even more.'},
 statue:{k:'statue',n:'Statue',c:45,hp:190,say:'Throws an olive at whoever comes near.',up:'Throws twice as fast.'},
 soup:{k:'soup',n:'Soup pot',c:40,hp:90,say:'Everybody near it feels better.',up:'It mends buildings as well.'},
 barn:{k:'barn',n:'Straw barn',c:35,hp:90,say:'Houses next door hold one more, and fill faster.',up:'Next door, geese, dogs, foxes and hares get room for two more.'},
 sandal:{k:'sandal',n:'The sandal',tool:26,say:'Comes down from above. Flat is flat, friends too.',up:'Comes back sooner.'},
 broom:{k:'broom',n:'The broom',tool:22,say:'Sweeps their animals off a patch, all the way home.',up:'Sweeps next door as well.'},
 bucket:{k:'bucket',n:'The bucket',tool:20,say:'Whoever of theirs stands there is stuck in wet mortar.',up:'It dries twice as slowly.'},
 horn:{k:'horn',n:'The horn',tool:28,say:'All yours run and fight as if it mattered.',up:'It rings longer.'},
 lunch:{k:'lunch',n:'Breakfast',tool:30,say:'Every house of yours sends one out, now.',up:'Sends two.'},
 cement:{k:'cement',n:'Cement',tool:24,say:'Nobody can take or break this patch for a while.',up:'It holds half as long again.'}};
const THINGS=Object.keys(TH),ANIM=THINGS.filter(k=>TH[k].an),TOOLS=THINGS.filter(k=>TH[k].tool),BUILD=['statue','soup','barn'];
const HOMEHP=520,HUT=105,BIG=30,HOLD=.8;
const RIV={
 baker:{n:'The Baker',say:'wants the floor for his ovens'},bath:{n:'The Bath Keeper',say:'pulls the plug now and then'},star:{n:'The Astronomer',say:'keeps the lamps out'},
 general:{n:'The General',say:'has gates, and opens them by the clock'},twins:{n:'The Twins',say:'have two front doors'},garden:{n:'The Gardener',say:'has lost control of the weeds'},
 widow:{n:'The Widow Tremula',say:'lives next to a volcano, by choice'},emp:{n:'The Emperor',say:'has never been told no'}};
// each house: rival, rule, columns, rows
const HOUSES=[
 {r:'baker',rule:'',n:'The Baker’s courtyard'},{r:'bath',rule:'flood',n:'The bath house'},{r:'star',rule:'dark',n:'The Astronomer’s roof'},{r:'general',rule:'gates',n:'The drill yard'},
 {r:'twins',rule:'two',n:'The Twins’ hall'},{r:'garden',rule:'weeds',n:'The overgrown garden'},{r:'widow',rule:'quake',n:'The villa by the volcano'},{r:'emp',rule:'all',n:'The palace'}];
// house, columns, rows, skill, what the other side brings, habit, fountains, seed
const NIGHTS=[
 [0,3,4,0,['goose'],'slow',1,3],[0,3,5,.1,['goose'],'slow',2,5],[0,4,5,.22,['goose','dog'],'rich',3,9],
 [1,4,5,.3,['dog','fox'],'even',3,12],[1,4,5,.36,['dog','goose','ram'],'even',3,21],[1,4,6,.44,['dog','fox','tort'],'push',4,8],
 [2,4,5,.42,['fox','hare'],'land',3,31],[2,4,6,.48,['fox','hare','owl'],'land',4,14],[2,4,6,.54,['fox','owl','goose','statue'],'even',4,15],
 [3,4,6,.5,['ram','dog'],'push',4,16],[3,4,6,.56,['ram','goose','dog'],'push',4,17],[3,4,6,.62,['ram','fox','goose','tort'],'push',4,18],
 [4,5,5,.5,['goose','fox','dog'],'even',3,19],[4,5,5,.56,['hare','dog','goose'],'land',4,20],[4,5,6,.62,['mag','fox','dog','owl'],'even',4,23],
 [5,4,6,.6,['tort','goose','statue'],'wall',4,22],[5,4,6,.66,['tort','owl','soup','statue'],'wall',4,24],[5,4,6,.72,['tort','dog','barn','owl'],'rich',4,26],
 [6,4,6,.68,['fox','goose','dog'],'answer',4,25],[6,4,6,.74,['fox','goose','dog','ram'],'answer',4,27],[6,4,6,.8,['fox','goose','dog','pea','hare'],'answer',4,29],
 [7,5,6,.9,['pea','goose','dog','fox','ram','barn'],'answer',5,28]];
const DARES={quick:'Win before half the night is gone',most:'Have three quarters before the end',safe:'Lose no building',bare:'Win without a tool',wet:'Hold every fountain at the end',two:'Use two kinds of animal at most',few:'Build five things at most'};
const DK=Object.keys(DARES),daresOf=i=>{if(i<1)return[];const q=DK.filter(k=>k!=='bare'||i>3),a=(i*3+1)%q.length;let b=(i*5+3)%q.length;if(b===a)b=(b+1)%q.length;return[q[a],q[b]]};

const rnd=S=>{S.rs=(S.rs+0x6D2B79F5)|0;let t=Math.imul(S.rs^S.rs>>>15,1|S.rs);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cx=(S,i)=>i%S.C+.5,cy=(S,i)=>Math.floor(i/S.C)+.5,at=(S,u)=>clamp(Math.floor(u.y),0,S.R-1)*S.C+clamp(Math.floor(u.x),0,S.C-1);
const near=(S,i)=>{const c=i%S.C,r=Math.floor(i/S.C),o=[];if(r<S.R-1)o.push(i+S.C);if(c>0)o.push(i-1);if(c<S.C-1)o.push(i+1);if(r>0)o.push(i-S.C);return o};
const shut=(S,i)=>S.hole[i]||S.gate[i]===2;
const joined=(S,extra)=>{const h=S.sd[0].homes.concat(S.sd[1].homes),seen=new Set([h[0]]),q=[h[0]];while(q.length)for(const j of near(S,q.pop()))if(!S.hole[j]&&j!==extra&&!seen.has(j)){seen.add(j);q.push(j)}return[...Array(S.C*S.R).keys()].every(i=>i===extra||S.hole[i]||seen.has(i))};

/* a night. o: C,R,rule,seed,fo, me:{box,up,tool}, foe:{box,up,tool,sk,hab,r} */
const start=o=>{const C=o.C,R=o.R,N=C*R,two=o.rule==='two';
 const S={C,R,rule:o.rule||'',t:0,T:o.T||(R>5?165:R>4?150:120),rs:o.seed*7919|0,own:Array(N).fill(-1),b:Array(N).fill(null),fo:Array(N).fill(0),hole:Array(N).fill(0),gate:Array(N).fill(0),weed:Array(N).fill(0),stuck:Array(N).fill(0),hard:Array(N).fill(0),cl:Array(N).fill(null),lk:Array(N).fill(1),u:[],nid:1,ev:[],over:0,win:-1,mv:1,want:[],haz:{t:o.rule==='flood'?14:o.rule==='quake'?18:o.rule==='weeds'?8:12,c:-1,st:0},r:o.foe.r,brain:{sk:o.foe.sk,hab:o.foe.hab,t:1.5}};
 const mk=(q,homes)=>({f:o.f===undefined?45:o.f,box:q.box.slice(),up:(q.up||[]).slice(),tool:q.tool||'',tt:q.tool?TH[q.tool].tool*.5:0,horn:0,flag:{},homes,ht:8,ln:0,lost:0,made:0,kinds:[],used:0});
 const h0=two?Math.floor(C/2):Math.floor((C-1)/2),top=(R-1)*C;S.sd=[mk(o.me,[h0]),mk(o.foe,two?[top,top+C-1]:[N-1-h0])];
 const mir=i=>two?(R-1-Math.floor(i/C))*C+i%C:N-1-i,side=i=>Math.floor(i/C);
 for(const s of[0,1])for(const h of S.sd[s].homes){S.own[h]=s;const hp=S.sd[s].homes.length>1?HOMEHP*.55:HOMEHP;S.b[h]={k:'home',s,hp,max:hp,t:1,big:0,l:0};for(const j of[h-1,h+1])if(j>=0&&Math.floor(j/C)===Math.floor(h/C)&&!(two&&s&&S.own[j]===s))S.own[j]=s}
 // fountains, the same for both: one beside each home, the rest in pairs, an odd one in the middle
 const put=i=>{if(S.fo[i]||S.b[i]||S.b[mir(i)])return 0;S.fo[i]=S.fo[mir(i)]=1;return i===mir(i)?1:2};let n=o.fo;
 if(n===1)n-=put(h0+C);else{if(two){S.fo[h0+C]=1;S.fo[top-C+h0]=1;n-=2}else n-=put(rnd(S)<.5||C<4?h0+C:h0+1);let g=99;while(n>0&&g--){const i=Math.floor(rnd(S)*N),m=mir(i);if(side(i)<1||side(i)>R-2||n===1&&i!==m&&g>40)continue;if(near(S,i).some(j=>S.fo[j]))continue;n-=put(i)}}
 // one or two pairs of holes
 let k=o.holes===undefined?(N>19?(N>23?2:1):0):o.holes,g=60;while(k>0&&g--){const i=Math.floor(rnd(S)*N),m=mir(i);if(S.b[i]||S.b[m]||S.own[i]>=0||S.own[m]>=0||S.fo[i]||S.hole[i]||i===m||near(S,i).some(j=>S.b[j]||j===m))continue;S.hole[i]=S.hole[m]=1;if(!joined(S,-1)){S.hole[i]=S.hole[m]=0;continue}k--}
 if(o.rule==='gates'||o.rule==='all'){let k=0;for(let i=0;i<N&&k<(o.rule==='all'?1:2);i++){const j=Math.floor(R/2-.5)*C+i%C,m=mir(j);if(i>=C)break;if(S.hole[j]||S.fo[j]||S.gate[j]||S.b[j])continue;if(k===0||rnd(S)<.7){S.gate[j]=1;if(m!==j&&!S.hole[m]&&!S.fo[m])S.gate[m]=1;k++}}
  let odd=0;for(let i=0;i<N/2;i++)if(S.gate[i]){const v=odd++%2?2:1;S.gate[i]=v;if(S.gate[mir(i)])S.gate[mir(i)]=v}S.haz.t=11}
 for(const s of[0,1]){const q=S.sd[s],k=q.box.find(k=>TH[k].an);for(let i=0;i<(s&&!o.foe.sk?1:3);i++)spawn(S,s,k,q.homes[i%q.homes.length],1)}
 if(o.salt)S.rs=(S.rs^Math.imul(o.salt,7919))|0;link(S);return S};
const has=(S,s,k)=>S.sd[s].up.includes(k);
const spawn=(S,s,k,i,quiet)=>{const T=TH[k];const u={id:S.nid++,s,k,x:cx(S,i)+(rnd(S)-.5)*.5,y:cy(S,i)+(rnd(S)-.5)*.5,hp:T.hp,cd:rnd(S)*.5,ox:(rnd(S)-.5)*.56,oy:(rnd(S)-.5)*.5,h:i,m:0,hit:0,w:0,f:0,g:-1,d:s?-1:1};S.u.push(u);if(!S.sd[s].kinds.includes(k))S.sd[s].kinds.push(k);if(!quiet)S.ev.push({k:'born',s,a:k,i});return u};
// which patches hang together with home
const link=S=>{S.mv++;for(let i=0;i<S.lk.length;i++)S.lk[i]=0;for(const s of[0,1]){const q=S.sd[s].homes.filter(h=>S.b[h]&&S.b[h].k==='home');q.forEach(h=>S.lk[h]=1);while(q.length)for(const j of near(S,q.pop()))if(!S.lk[j]&&S.own[j]===s&&!S.hole[j]){S.lk[j]=1;q.push(j)}}};
// steps from everywhere to a patch, kept until something about the floor changes
const WAY=new WeakMap();
const ways=(S,d)=>{let m=WAY.get(S);const key=S.mv;if(!m||m.key!==key){m={key,w:{}};WAY.set(S,m)}if(m.w[d])return m.w[d];const a=Array(S.C*S.R).fill(99);a[d]=0;const q=[d];for(let n=0;n<q.length;n++)for(const j of near(S,q[n]))if(a[j]===99&&!S.hole[j]){a[j]=a[q[n]]+1;if(S.gate[j]!==2)q.push(j)}return m.w[d]=a};
const seen=(S,s,i)=>{if(S.rule!=='dark')return true;if(S.own[i]===s||near(S,i).some(j=>S.own[j]===s))return true;return S.u.some(u=>u.s===s&&Math.abs(u.x-cx(S,i))<1.6&&Math.abs(u.y-cy(S,i))<1.6)};
const incomeOf=(S,s)=>{let v=1.05;for(let i=0;i<S.own.length;i++)if(S.own[i]===s&&S.lk[i]){v+=.05;if(S.fo[i])v+=.7+(S.b[i]&&S.b[i].k==='basin'?(has(S,s,'basin')?2:1.35):0)}return v};
const capOf=(S,i)=>{const b=S.b[i],T=TH[b.k];let c=T.cap+(b.big?1:0);if(b.k==='hare'&&has(S,b.s,'hare'))c+=1;for(const j of near(S,i))if(S.b[j]&&S.b[j].k==='barn'&&S.b[j].s===b.s&&S.lk[j])c+=has(S,b.s,'barn')&&!(TH[b.k].cap<2)?2:1;return c};
const perOf=(S,i)=>{const b=S.b[i];return TH[b.k].per*(b.big?.72:1)*(near(S,i).some(j=>S.b[j]&&S.b[j].k==='barn'&&S.b[j].s===b.s)?.8:1)};

/* what a side can do */
const fits=(S,s,i,k)=>S.own[i]===s&&!S.b[i]&&!S.hole[i]&&S.sd[s].box.includes(k)&&(k==='basin')===!!S.fo[i]&&!TH[k].tool;
const options=(S,s,i)=>S.own[i]!==s||S.hole[i]?[]:S.b[i]?(TH[S.b[i].k]&&TH[S.b[i].k].an&&!S.b[i].big?['big']:[]):S.sd[s].box.filter(k=>fits(S,s,i,k));
const price=k=>k==='big'?BIG:TH[k].c;
const build=(S,s,i,k)=>{const q=S.sd[s];if(S.over||q.f<price(k))return false;if(k==='big'){const b=S.b[i];if(!b||b.s!==s||b.big||!TH[b.k]||!TH[b.k].an)return false;q.f-=BIG;b.big=1;b.max+=60;b.hp+=60;S.ev.push({k:'big',s,i});return true}
 if(!fits(S,s,i,k))return false;q.f-=TH[k].c;q.made++;const hp=TH[k].an?HUT:TH[k].hp;S.b[i]={k,s,hp,max:hp,t:TH[k].an?1.6:1,big:0,l:0};S.ev.push({k:'build',s,i,b:k});return true};
const order=(S,s,i,kind)=>{if(S.over||S.hole[i])return false;const q=S.sd[s];let n=0;if(kind)q.flag[kind]=i;else{q.flag={'*':i}}for(const u of S.u)if(u.s===s&&(!kind||u.k===kind)){u.g=-1;n++}S.ev.push({k:'order',s,i,n});return true};
const flagOf=(S,s,k)=>{const f=S.sd[s].flag;return f[k]!==undefined?f[k]:f['*']!==undefined?f['*']:-1};
const canTool=(S,s,i)=>{const q=S.sd[s];return!!q.tool&&q.tt<=0&&!S.over&&!S.hole[i]&&(q.tool!=='cement'||S.own[i]===s)};
const useTool=(S,s,i)=>{if(!canTool(S,s,i))return false;const q=S.sd[s],k=q.tool,up=q.up.includes(k);q.tt=TH[k].tool*(k==='sandal'&&up?.65:1);q.used++;S.ev.push({k:'tool',s,i,a:k});
 const on=(u,j)=>at(S,u)===j;
 if(k==='sandal'){for(const u of S.u)if(on(u,i))u.hp-=200;const b=S.b[i];if(b)hurtB(S,i,b.k==='home'?90:110,s)}
 if(k==='broom')for(const u of S.u)if(u.s!==s&&(on(u,i)||up&&near(S,i).some(j=>on(u,j))))u.w=1.6;
 if(k==='bucket')S.stuck[i]={s,t:up?12:6};if(k==='horn')q.horn=up?12:7;if(k==='cement')S.hard[i]=up?18:12;
 if(k==='lunch')for(let j=0;j<S.b.length;j++){const b=S.b[j];if(b&&b.s===s&&TH[b.k]&&TH[b.k].an){const m=S.u.reduce((n,u)=>n+(u.h===j&&u.s===s&&u.k===b.k),0);for(let n=0;n<(up?2:1)&&m+n<capOf(S,j)+2;n++)spawn(S,s,b.k,j)}}
 return true};
const hurtB=(S,i,d,s)=>{const b=S.b[i];if(!b||S.hard[i]>0)return;b.hp-=d;b.hit=.18;if(b.hp<=0){S.b[i]=null;S.ev.push({k:'fell',i,b:b.k,s:b.s});if(b.s!==s&&b.k!=='home')S.sd[b.s].lost++;if(b.k!=='home')S.sd[b.s].f=Math.min(400,S.sd[b.s].f+(b.k==='basin'?8:12));
  if(b.k==='home'){S.own[i]=1-b.s;link(S);if(!S.sd[b.s].homes.some(h=>S.b[h]&&S.b[h].k==='home'))end(S,1-b.s)}else S.mv++}};
const count=(S,s)=>S.own.reduce((n,o,i)=>n+(o===s&&!S.hole[i]?1:0),0);
const end=(S,w)=>{if(S.over)return;S.over=1;S.win=w;S.half=S.t<S.T/2;S.ev.push({k:'over',w})};
const mult=(S,a,b)=>{const A=TH[a.k],D=TH[b.k];let m=1;if(A.beats&&(A.beats.includes(b.k)||a.k==='goose'&&b.k==='ram'&&has(S,a.s,'goose')))m=2.1;else if(D.beats&&(D.beats.includes(a.k)||b.k==='goose'&&a.k==='ram'&&has(S,b.s,'goose')))m=.65;if(a.k==='owl'&&b.k==='tort')m*=.45;return m};

const step=S=>{if(S.over){S.t+=DT;return}S.t+=DT;const N=S.own.length;
 for(const s of[0,1]){const q=S.sd[s];q.f=Math.min(400,q.f+incomeOf(S,s)*DT);if(q.tt>0){q.tt-=DT;if(q.tt<=0)S.ev.push({k:'ready',s})}if(q.horn>0)q.horn-=DT;
  // home never leaves anybody quite alone
  q.ht-=DT;if(q.ht<=0){q.ht=8;if(S.u.reduce((n,u)=>n+(u.s===s),0)<3)spawn(S,s,q.box.find(k=>TH[k].an),q.homes.find(h=>S.b[h]&&S.b[h].k==='home'))}}
 // buildings
 for(let i=0;i<N;i++){if(S.stuck[i]&&(S.stuck[i].t-=DT)<=0)S.stuck[i]=0;if(S.hard[i]>0)S.hard[i]-=DT;const b=S.b[i];if(!b)continue;if(b.hit>0)b.hit-=DT;if(!S.lk[i])continue;const T=TH[b.k];
  if(T&&T.an){b.t-=DT;if(b.t<=0){const n=S.u.reduce((n,u)=>n+(u.h===i&&u.s===b.s&&u.k===b.k),0);if(n<capOf(S,i)){spawn(S,b.s,b.k,i);b.t=perOf(S,i)}else b.t=.4}}
  else if(b.k==='statue'||b.k==='home'){b.t-=DT;if(b.t<=0){let m=null,md=b.k==='home'?1.15:1.5;for(const u of S.u)if(u.s!==b.s&&!u.w){const d=Math.hypot(u.x-cx(S,i),u.y-cy(S,i));if(d<md){md=d;m=u}}if(m){const d=b.k==='home'?20:22;m.hp-=d;m.hit=.18;S.ev.push({k:'shot',s:b.s,x:cx(S,i),y:cy(S,i),tx:m.x,ty:m.y,z:1});b.t=b.k==='statue'&&has(S,b.s,'statue')?.55:1.05}else b.t=.15}}
  else if(b.k==='soup'){for(const u of S.u)if(u.s===b.s&&u.hp<TH[u.k].hp&&Math.hypot(u.x-cx(S,i),u.y-cy(S,i))<1.6)u.hp=Math.min(TH[u.k].hp,u.hp+8*DT);if(has(S,b.s,'soup'))for(const j of near(S,i).concat(i))if(S.b[j]&&S.b[j].s===b.s)S.b[j].hp=Math.min(S.b[j].max,S.b[j].hp+5*DT)}}
 // animals
 const U=S.u,peas=U.filter(u=>u.k==='pea');
 for(const u of U){const T=TH[u.k],q=S.sd[u.s],c=at(S,u);if(u.hit>0)u.hit-=DT;if(u.cd>0)u.cd-=DT;u.m=0;
  if(u.w>0){u.w-=DT;const h=q.homes.find(h=>S.b[h]&&S.b[h].k==='home');if(h!==undefined){const dx=cx(S,h)+u.ox-u.x,dy=cy(S,h)+u.oy-u.y,d=Math.hypot(dx,dy),v=5*DT;if(d>v){u.x+=dx/d*v;u.y+=dy/d*v;u.w=Math.max(u.w,.05)}else u.w=0}continue}
  if(u.k==='tort'&&has(S,u.s,'tort')&&u.hp<T.hp)u.hp+=5*DT;
  if(S.stuck[c]&&S.stuck[c].s!==u.s)continue;
  let boost=q.horn>0?1.5:1;for(const p of peas)if(p.s===u.s&&p!==u&&Math.hypot(p.x-u.x,p.y-u.y)<(has(S,u.s,'pea')?1.9:T.aura||1.1)){boost*=1.5;break}
  // who is near
  let m=null,md=T.rng?T.rng+(has(S,u.s,'owl')?.55:0):.85;const rng=T.rng?md:.3;for(const v of U)if(v.s!==u.s&&v.hp>0&&!v.w){const dx=v.x-u.x,dy=v.y-u.y;if(dx>md||dx<-md||dy>md||dy<-md)continue;let d=Math.hypot(dx,dy);if(d>=(T.rng?md:u.k==='ram'?.45:.85))continue;if(d<md){md=d;m=v}}
  const sp=T.sp*(q.horn>0?1.5:1)*DT;
  const go=(x,y)=>{const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<.02)return;const v=Math.min(sp,d),nx=u.x+dx/d*v,ny=u.y+dy/d*v,j=clamp(Math.floor(ny),0,S.R-1)*S.C+clamp(Math.floor(nx),0,S.C-1);if(j!==c&&shut(S,j))return;u.x=nx;u.y=ny;u.m=1;if(Math.abs(dx)>.05)u.f=dx>0?1:-1;if(Math.abs(dy)>.05)u.d=dy>0?1:-1};
  const tb=S.b[c]&&S.b[c].s!==u.s?c:u.k==='ram'?near(S,c).find(j=>S.b[j]&&S.b[j].s!==u.s&&!shut(S,j)):undefined;
  if(m&&!(tb!==undefined&&u.k==='ram')){if(md<=rng){u.d=m.y>u.y?1:-1;if(Math.abs(m.x-u.x)>.04)u.f=m.x>u.x?1:-1;if(u.cd<=0){u.cd=HOLD;let d=T.dps*HOLD*mult(S,u,m)*boost;if(u.k==='dog'&&has(S,u.s,'dog')&&!u.bit){d*=3;u.bit=1}if(m.k==='fox'&&has(S,m.s,'fox')&&(m.dg=(m.dg||0)+1)%3===0)d=0;m.hp-=d;m.hit=.18;u.a=1;S.ev.push(T.rng?{k:'shot',s:u.s,x:u.x,y:u.y,tx:m.x,ty:m.y,z:0}:{k:'bite',s:u.s,x:(u.x+m.x)/2,y:(u.y+m.y)/2,big:mult(S,u,m)>1,a:u.k})}}else go(m.x,m.y);continue}
  if(tb!==undefined&&!(u.k==='hare'&&flagOf(S,u.s,'hare')!==c)){const bx=cx(S,tb),by=cy(S,tb),d=Math.hypot(bx-u.x,by-u.y);if(d<=(T.rng||.42)){if(u.cd<=0){u.cd=HOLD;let d=(T.wall||T.dps*.6)*HOLD*boost;if(u.k==='ram'&&has(S,u.s,'ram')&&u.tb!==tb){u.tb=tb;d+=60}S.ev.push({k:'knock',s:u.s,i:tb,x:u.x,y:u.y,a:u.k});hurtB(S,tb,d,u.s);if(S.over)return}}else{const a=(u.id*2.4)%6.28;go(bx+Math.cos(a)*.34,by+Math.sin(a)*.34)}if(d<=.45||tb!==c)continue;continue}
  // where to
  let f=flagOf(S,u.s,u.k);if(u.k==='hare'){if(u.g>=0&&(S.own[u.g]===u.s||shut(S,u.g)))u.g=-1;if(u.g<0&&(f<0||c===f&&S.own[f]===u.s||ways(S,Math.max(0,f))[c]<2&&S.own[f]===u.s)){let bd=9;const w=ways(S,c);for(let i=0;i<N;i++)if(!S.hole[i]&&S.own[i]!==u.s&&!(S.b[i]&&S.b[i].s!==u.s)&&S.gate[i]!==2){let d=w[i]+(S.own[i]<0?0:1)+(S.fo[i]?-.5:0)+rnd(S)*.3;if(U.some(v=>v.s===u.s&&v.g===i&&v!==u))d+=2;if(U.some(v=>v.s!==u.s&&v.k!=='hare'&&at(S,v)===i))d+=4;if(d<bd){bd=d;u.g=i}}}if(u.g>=0)f=u.g}
  if(f<0||S.hole[f])f=S.b[u.h]&&S.own[u.h]===u.s?u.h:c;
  if(c!==f){const w=ways(S,f);let b=-1,bv=w[c];for(const j of near(S,c))if(!shut(S,j)&&(w[j]<bv||w[j]===bv&&b>=0&&w[c]>bv&&(u.id&1))){bv=w[j];b=j}if(b>=0){go(cx(S,b)+u.ox*.8,cy(S,b)+u.oy*.8);continue}}
  const wx=cx(S,c)+u.ox*(S.b[c]?1.35:1),wy=cy(S,c)+u.oy*(S.b[c]?1.35:1);if(Math.hypot(wx-u.x,wy-u.y)>.06)go(wx,wy);else if(rnd(S)<.004){u.ox=(rnd(S)-.5)*.6;u.oy=(rnd(S)-.5)*.54}}
 // nobody stands on anybody
 for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const a=U[i],b=U[j],dx=b.x-a.x,dy=b.y-a.y;if(dx>.34||dx<-.34||dy>.34||dy<-.34)continue;const d=Math.hypot(dx,dy)||.01;if(d<.34){const k=(.34-d)*.16,px=dx/d*k,py=dy/d*k;if(Math.floor(a.x-px)===Math.floor(a.x)&&Math.floor(a.y-py)===Math.floor(a.y)){a.x-=px;a.y-=py}if(Math.floor(b.x+px)===Math.floor(b.x)&&Math.floor(b.y+py)===Math.floor(b.y)){b.x+=px;b.y+=py}}}
 for(const u of U)if(u.hp<=0)S.ev.push({k:'gone',s:u.s,a:u.k,x:u.x,y:u.y});if(U.some(u=>u.hp<=0))S.u=U.filter(u=>u.hp>0);
 // whose floor
 const p=Array(N).fill(0),e=Array(N).fill(0);for(const u of S.u)if(!u.w){const c=at(S,u);(u.s?e:p)[c]+=TH[u.k].cl;if(u.k==='mag'&&S.own[c]===1-u.s){const q=S.sd[1-u.s],v=Math.min(q.f,(has(S,u.s,'mag')?3:1.6)*DT);q.f-=v;S.sd[u.s].f+=v;u.st=(u.st||0)+v;if(u.st>2){u.st-=2;S.ev.push({k:'steal',s:u.s,x:u.x,y:u.y})}}}
 for(const q of S.sd)q.f=clamp(q.f,0,400);
 let ch=false;for(let i=0;i<N;i++){if(S.hole[i]||S.hard[i]>0)continue;const a=p[i],b=e[i],s=a>0&&!b?0:b>0&&!a?1:-1;let c=S.cl[i];if(s>=0&&S.own[i]!==s&&!(S.b[i]&&S.b[i].s!==s)){if(!c||c.s!==s)c=S.cl[i]={s,p:0};c.p+=Math.min(1.15,s?b:a)*DT*(S.own[i]<0?1:.7)*(S.weed[i]?.6:1);if(c.p>=1){const was=S.own[i];S.own[i]=s;S.weed[i]=0;S.cl[i]=null;ch=true;S.ev.push({k:'took',s,i,was,fo:S.fo[i]})}}else if(c&&!(a&&b)){c.p-=DT*.5;if(c.p<=0)S.cl[i]=null}}
 if(ch)link(S);
 hazard(S);if(S.over)return;
 if(S.t>=S.T){const a=count(S,0),b=count(S,1);end(S,a>b?0:b>a?1:2);return}
 if(S.brain)think(S,1,S.brain)};

/* the houses' own rules: each says what is coming before it comes */
const hazard=S=>{const H=S.haz,N=S.own.length;let R=S.rule;if(!R||R==='dark'||R==='two')return;if(R==='all'){R=['gates','flood','weeds'][Math.min(2,Math.floor(S.t/(S.T/3)))];if(R!==H.r){H.r=R;H.st=0;H.t=R==='gates'?9:6;H.c=-1;if(R!=='gates'){for(let i=0;i<N;i++)if(S.gate[i])S.gate[i]=1;S.mv++}S.ev.push({k:'rule',r:R})}}H.t-=DT;
 if(R==='gates'&&H.t<=0){H.t=11;for(let i=0;i<N;i++)if(S.gate[i])S.gate[i]=3-S.gate[i];S.mv++;S.ev.push({k:'gates'})}
 if(R==='flood'){if(H.st===0&&H.t<=0){H.st=1;H.t=3.6;H.c=Math.floor(rnd(S)*S.C);S.ev.push({k:'steam',c:H.c})}else if(H.st===1&&H.t<=0){H.st=2;H.t=1.5;S.ev.push({k:'flood',c:H.c})}else if(H.st===2){for(const u of S.u)if(Math.floor(u.x)===H.c&&!u.w)u.w=1.2;if(H.t<=0){H.st=0;H.t=15;H.c=-1}}}
 if(R==='weeds'&&H.t<=0){H.t=6.5;const q=[];for(let i=0;i<N;i++)if(!S.hole[i]&&!S.b[i]&&!S.weed[i]&&!(S.hard[i]>0)&&S.own[i]>=0&&!S.u.some(u=>at(S,u)===i))q.push(i);if(q.length){const i=q[Math.floor(rnd(S)*q.length)];S.own[i]=-1;S.weed[i]=1;S.cl[i]=null;link(S);S.ev.push({k:'weed',i})}}
 if(R==='quake'){if(H.st===0&&H.t<=0){const q=[];for(let i=0;i<N;i++)if(!S.hole[i]&&!S.fo[i]&&!(S.hard[i]>0)&&!(S.b[i]&&S.b[i].k==='home')&&joined(S,i))q.push(i);if(q.length&&S.hole.reduce((a,b)=>a+b,0)<N*.4){H.c=q[Math.floor(rnd(S)*q.length)];H.st=1;H.t=5;S.ev.push({k:'crack',i:H.c})}else H.t=9}
  else if(H.st===1&&H.t<=0){const i=H.c;H.st=0;H.t=13;H.c=-1;if(joined(S,i)&&!(S.hard[i]>0)){if(S.b[i]){S.sd[S.b[i].s].f=Math.min(400,S.sd[S.b[i].s].f+20);S.b[i]=null}for(const u of S.u)if(at(S,u)===i)u.w=1.4;S.hole[i]=1;S.own[i]=-1;S.cl[i]=null;link(S);S.ev.push({k:'drop',i})}}}};

/* somebody who plays. br: sk 0..1, hab, t. It pays, builds and orders with the same functions as a finger */
const POW=u=>Math.sqrt(TH[u.k].hp/60*TH[u.k].dps/10)*(.35+.65*u.hp/TH[u.k].hp);
const think=(S,s,br)=>{br.t-=DT;if(br.t>0||S.over)return;const sk=br.sk,q=S.sd[s],o=1-s,N=S.own.length,R=()=>rnd(S);br.t=2.9-sk*2.2+R()*(1.4-sk);
 if(sk<=0){// the first night: a sleepy neighbour
  if(S.t>30&&q.made<1){const i=near(S,q.homes[0]).find(i=>S.own[i]===s&&!S.b[i]&&!S.fo[i]);if(i!==undefined)build(S,s,i,q.box[0])}if(S.t>16&&S.own.filter(a=>a===s).length<2)order(S,s,near(S,q.homes[0]).find(i=>!S.fo[i]),null);return}
 const mine=S.u.filter(u=>u.s===s),them=S.u.filter(u=>u.s===o&&seen(S,s,at(S,u))),home=q.homes.find(h=>S.b[h]&&S.b[h].k==='home'),hw=ways(S,home);
 const kinds=q.box.filter(k=>TH[k].an),hs=S.b.map((b,i)=>b&&b.s===s?i:-1).filter(i=>i>=0),nh={};hs.forEach(i=>nh[S.b[i].k]=(nh[S.b[i].k]||0)+1);
 // what would answer them: their animals and the houses that can be seen
 const face={};them.forEach(u=>face[u.k]=(face[u.k]||0)+1);S.b.forEach((b,i)=>{if(b&&b.s===o&&TH[b.k]&&TH[b.k].an&&seen(S,s,i))face[b.k]=(face[b.k]||0)+2});
 const smart=clamp(sk*1.1+(br.hab==='answer'?.25:0),0,1),want=k=>{const T=TH[k];let v=1+R()*(1.3-sk);if(T.beats)for(const j of T.beats)v+=(face[j]||0)*.22*smart;for(const j in face)if(TH[j].beats&&TH[j].beats.includes(k))v-=face[j]*.16*smart;const n=nh[k]||0;v-=n*(k==='hare'?1.1:k==='pea'?1.4:k==='ram'?.6:k==='mag'?.9:.22);if(k==='hare'&&S.t<50)v+=.5+(br.hab==='land'?.8:0);if(k==='ram')v+=(S.t>45?.5:-.6)+(br.hab==='push'?.4:0);if(k==='pea'&&mine.length<5)v-=1;if(k==='owl')v+=mine.length>4?.2:-.4;return v};
 // spend
 const spots=[...Array(N).keys()].filter(i=>S.own[i]===s&&!S.b[i]&&!S.hole[i]&&S.lk[i]&&!(S.haz.st===1&&S.rule==='quake'&&S.haz.c===i)),danger=i=>them.some(u=>u.k!=='hare'&&Math.hypot(u.x-cx(S,i),u.y-cy(S,i))<1.1);
 const wet=spots.filter(i=>S.fo[i]&&!danger(i)),houses=hs.filter(i=>TH[S.b[i].k]&&TH[S.b[i].k].an);
 if(R()<.4+sk*.6){if(wet.length&&q.box.includes('basin')&&(houses.length||br.hab==='rich'||sk>.6)){if(q.f>=TH.basin.c)build(S,s,wet[0],'basin')}
  else{const free=spots.filter(i=>!S.fo[i]&&!danger(i)&&S.gate[i]===0);let k=kinds.slice().sort((a,b)=>want(b)-want(a))[0];const extra=q.box.filter(k=>BUILD.includes(k)&&(nh[k]||0)<(br.hab==='wall'&&k==='statue'?3:1)&&houses.length>1);if(extra.length&&R()<(br.hab==='wall'?.5:.25))k=extra[Math.floor(R()*extra.length)];
   if(free.length&&q.f>=TH[k].c&&houses.length<9){const sc=i=>{let v=R()*.4;if(k==='statue')v+=near(S,i).filter(j=>S.fo[j]&&S.own[j]===s).length*.5+hw[i]*.25;else v-=hw[i]*.3;if(k==='barn')v+=near(S,i).filter(j=>S.b[j]&&S.b[j].s===s&&TH[S.b[j].k]&&TH[S.b[j].k].an).length;if(S.b.some((b,j)=>b&&b.k==='barn'&&b.s===s&&near(S,i).includes(j)))v+=.5;return v};build(S,s,free.sort((a,b)=>sc(b)-sc(a))[0],k)}
   else if(!free.length||houses.length>4){const g=houses.filter(i=>!S.b[i].big);if(g.length&&q.f>=BIG)build(S,s,g.sort((a,b)=>want(S.b[b].k)-want(S.b[a].k))[0],'big')}}}
 // send
 const vs=(k)=>{let v=1;const T=TH[k];let n=0;for(const u of them){n++;v+=T.beats&&T.beats.includes(u.k)?.6*smart:TH[u.k].beats&&TH[u.k].beats.includes(k)?-.35*smart:0}return n?1+(v-1)/n:1};
 const eye=S.own.map((_,i)=>seen(S,s,i)||S.sd[o].homes.includes(i)),ow=i=>eye[i]?S.own[i]:-1;
 const pw=mine.reduce((a,u)=>a+POW(u)*vs(u.k),0),tp=i=>{let v=0;for(const u of them){const d=Math.hypot(u.x-cx(S,i),u.y-cy(S,i));if(d<1.7)v+=POW(u)*(d<1?1:.6)}const b=eye[i]&&S.b[i];if(b&&b.s===o)v+=b.k==='home'?2.2:b.k==='statue'?1.6:0;return v};
 if(!mine.length)return;const mx=mine.reduce((a,u)=>a+u.x,0)/mine.length,my=mine.reduce((a,u)=>a+u.y,0)/mine.length,mc=clamp(Math.floor(my),0,S.R-1)*S.C+clamp(Math.floor(mx),0,S.C-1),mw=ways(S,mc);
 let best=-1,bv=-1e9;const late=S.t/S.T,lead=count(S,s)-count(S,o);for(let i=0;i<N;i++){if(S.hole[i]||S.gate[i]===2)continue;const en=tp(i),w=S.own[i]===s,bb=eye[i]&&S.b[i];let v;if(w){if(!en||en<.3)continue;v=1.6+(S.b[i]?1.6:0)+(S.fo[i]?1:0)+(i===home?3:0)}else{v=(ow(i)<0?1:1.35)+(S.fo[i]?ow(i)<0?2.4:2:0)+(bb?bb.k==='home'?(pw>7&&pw>en*1.5?3.5+late*2:-1):1.2:0)}
  v-=mw[i]*.42;if(!near(S,i).some(j=>S.own[j]===s)&&!w)v-=.8;if(en>pw*(br.hab==='push'?1.25:.95+R()*.25))v-=2.5*(.3+sk*.7);if(S.haz.st&&S.haz.c>=0&&S.rule!=='quake'&&i%S.C===S.haz.c)v-=1.5*sk;if(flagOf(S,s,'*')===i)v+=.45;v+=R()*(1.3-sk)*1.2;if(br.hab==='push'&&!w)v+=(s?S.R-1-Math.floor(i/S.C):Math.floor(i/S.C))*.12;if(v>bv){bv=v;best=i}}
 if(best>=0&&best!==flagOf(S,s,'*')){order(S,s,best,null);if(sk>.35&&kinds.includes('mag')){const r=[...Array(N).keys()].filter(i=>ow(i)===o&&!S.b[i]&&!S.hole[i]&&tp(i)<.5);if(r.length)order(S,s,r[Math.floor(R()*r.length)],'mag')}
  if(sk>.55&&kinds.includes('owl')&&best!==home){const b=near(S,best).filter(j=>S.own[j]===s)[0];if(b!==undefined&&tp(best)>1)order(S,s,b,'owl')}}
 // the tool
 if(q.tool&&q.tt<=0&&R()<.25+sk*.6){const k=q.tool;let g=-1;if(k==='sandal'||k==='bucket'||k==='broom'){let mxv=k==='sandal'?1.7:1.9;for(let i=0;i<N;i++)if(!S.hole[i]){let v=0;for(const u of S.u)if(at(S,u)===i)v+=(u.s===o?1:k==='sandal'?-1.1:0)*POW(u);if(S.b[i]&&S.b[i].s===o&&k==='sandal')v+=S.b[i].k==='home'?1.3:1.2;if(v>mxv&&seen(S,s,i)){mxv=v;g=i}}}
  else if(k==='horn'&&tp(flagOf(S,s,'*'))>1.5&&mine.length>3)g=home;else if(k==='lunch'&&houses.length>1)g=home;else if(k==='cement'){g=hs.filter(i=>tp(i)>1.5)[0];if(g===undefined)g=-1}
  if(g>=0)useTool(S,s,g)}};

/* what is kept between nights */
const fresh=()=>({v:1,night:0,own:['goose'],box:['goose'],tool:'',up:[],gold:0,won:[],dares:{},lost:{},offer:null,seen:{},end:0,extra:0,plays:0,seed:1,mute:0});
const slotsOf=B=>B.night<3?3:B.night<9?3:B.night<15?4:5;
const upCost=k=>k==='basin'||k==='hare'||k==='statue'||k==='soup'||k==='barn'||TH[k].tool?2:3;
const tidy=(B,fill)=>{const n=slotsOf(B);B.box=B.box.filter((k,i,a)=>B.own.includes(k)&&!TH[k].tool&&k!=='basin'&&a.indexOf(k)===i).slice(0,n);if(!B.box.some(k=>TH[k].an))B.box=['goose',...B.box].slice(0,n);if(fill)for(const k of B.own)if(B.box.length<n&&B.own.filter(k=>!TH[k].tool&&k!=='basin').length<=n&&!TH[k].tool&&k!=='basin'&&!B.box.includes(k))B.box.push(k);if(!B.own.includes(B.tool))B.tool=B.own.find(k=>TH[k].tool)||''};
const boxOf=B=>B.own.includes('basin')?[...B.box,'basin']:B.box.slice();
const setup=(B,i,x)=>{B.plays++;const me={box:boxOf(B),up:B.up,tool:B.tool};if(x){let r=(B.seed*131+B.plays*977)|0;const q={rs:r},pick=a=>a[Math.floor(rnd(q)*a.length)],C=pick([4,4,5]),h=pick(HOUSES),two=h.rule==='two',box=['goose','dog','fox'];while(box.length<5){const k=pick([...ANIM,...BUILD]);if(!box.includes(k))box.push(k)}box.sort(()=>rnd(q)-.5);if(!TH[box[0]].an||box[0]==='pea')box.unshift(box.splice(box.findIndex(k=>k==='goose'),1)[0]);
   return{C:two?5:C,R:pick([5,6]),rule:h.rule,seed:B.seed+B.plays*13,fo:pick([3,4,4]),me,foe:{box:[...box,'basin'],up:[],tool:pick(TOOLS),sk:clamp(.55+B.extra*.02+rnd(q)*.12,0,.95),hab:pick(['even','push','land','answer','wall','rich']),r:h.r}}}
 const[h,C,R,sk,box,hab,fo,seed]=NIGHTS[i],l=B.lost[i]||0;return{C,R,rule:HOUSES[h].rule,seed,salt:B.seed+B.plays*7,fo,me,foe:{box:i?[...box,'basin']:box,up:i>17?box.slice(0,i-17):[],tool:i>5?TOOLS[(i*5)%6]:'',sk:i?Math.max(.05,sk-Math.min(.3,l*.07)):0,hab,r:HOUSES[h].r}}};
// what is offered after a won night
const NEW=['dog','basin','fox','sandal'],LATER=['hare','ram','broom','statue','owl','barn','tort','bucket','mag','horn','soup','pea','lunch','cement'];
const settle=(B,S,i,x)=>{const won=S.win===0,r={win:won,draw:S.win===2,gold:0,dares:[],first:false,house:0,end:0};B.offer=null;
 if(x){B.extra+=won?1:0;return r}
 if(!won){B.lost[i]=(B.lost[i]||0)+1;return r}
 const q=S.sd[0],N=S.own.filter((_,i)=>!S.hole[i]).length,ok={quick:S.half,most:count(S,0)>=N*.75,safe:!q.lost,bare:!q.used,wet:S.fo.every((f,i)=>!f||S.own[i]===0),two:q.kinds.length<=2,few:q.made<=5};
 const had=B.dares[i]||(B.dares[i]=[]);for(const d of daresOf(i))if(ok[d]&&!had.includes(d)){had.push(d);r.dares.push(d);r.gold++}
 if(!B.won.includes(i)){B.won.push(i);r.first=true;r.gold++;if(i===B.night)B.night++;r.house=B.night<22&&NIGHTS[B.night][0]!==NIGHTS[i][0]?1:0;const nx=NEW.find(k=>!B.own.includes(k));if(nx)B.offer=[nx];else{const l=LATER.filter(k=>!B.own.includes(k));if(l.length)B.offer=l.slice(0,2)}if(i===21){r.end=1;B.offer=null}}
 B.gold+=r.gold;tidy(B,1);return r};
const take=(B,k)=>{if(!B.offer||!B.offer.includes(k))return false;B.own.push(k);B.offer=null;if(TH[k].tool){if(!B.tool)B.tool=k}else if(k!=='basin'&&B.box.length<slotsOf(B))B.box.push(k);tidy(B,1);return true};
const toggle=(B,k)=>{if(!B.own.includes(k)||k==='basin')return false;if(TH[k].tool){B.tool=k;return true}if(B.box.includes(k)){const n=B.box.filter(j=>j!==k);if(!n.some(j=>TH[j].an))return false;B.box=n;return true}if(B.box.length>=slotsOf(B))return false;B.box.push(k);return true};
const gild=(B,k)=>{if(!B.own.includes(k)||B.up.includes(k)||B.gold<upCost(k))return false;B.gold-=upCost(k);B.up.push(k);return true};
const mend=o=>{const f=fresh();if(!o||typeof o!=='object'||o.v!==1)return f;const list=(a,ok)=>Array.isArray(a)?a.filter((k,i)=>ok(k)&&a.indexOf(k)===i):[],num=(v,a,b,d)=>Number.isFinite(v)?clamp(Math.floor(v),a,b):d,T=k=>typeof k==='string'&&THINGS.includes(k),I=k=>Number.isInteger(k)&&k>=0&&k<22;
 const B={...f,own:list(o.own,T),won:list(o.won,I),up:list(o.up,T),box:list(o.box,T),tool:T(o.tool)&&TH[o.tool].tool?o.tool:'',gold:num(o.gold,0,99,0),end:o.end?1:0,extra:num(o.extra,0,9999,0),plays:num(o.plays,0,1e6,0),seed:num(o.seed,1,1e9,1),mute:o.mute?1:0};if(!B.own.includes('goose'))B.own.unshift('goose');
 let n=0;while(n<22&&B.won.includes(n))n++;B.night=n;for(const k of['dares','lost'])if(o[k]&&typeof o[k]==='object')for(const i in o[k])if(I(+i))B[k][i]=k==='lost'?num(o[k][i],0,99,0):list(o[k][i],d=>d in DARES);if(o.seen&&typeof o.seen==='object')for(const k in o.seen)if(/^[a-z0-9]{1,8}$/.test(k)&&o.seen[k])B.seen[k]=1;
 B.up=B.up.filter(k=>B.own.includes(k));const of=list(o.offer,k=>T(k)&&!B.own.includes(k));B.offer=of.length?of:null;tidy(B);return B};
/* END SIM */

/* ---------- colours, and pictures made of little stones */
const TAU=Math.PI*2,INK='#241d1a',GROUT='#6d6253',lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out=t=>1-Math.pow(1-t,3);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixC=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
const noise=(a,b=0,c=0)=>{let t=(a*374761393+b*668265263+c*2147483647)|0;t=Math.imul(t^t>>>13,1274126177);return((t^t>>>16)>>>0)/4294967296};
// a side's colours: floor, its pattern, pale, deep, body of its animals
const PAL={me:{f:'#e2a07c',p:'#c8674a',l:'#f6dcc0',d:'#8e2f22',b:'#c23b28',w:'#fff1dc',mo:0},
 baker:{f:'#93b4c4',p:'#5f8ca6',l:'#dbe8ea',d:'#1f4663',b:'#2f6c93',w:'#eef7f8',mo:1},bath:{f:'#8cc0b4',p:'#4f978b',l:'#d9efe6',d:'#0f4f4c',b:'#1c7f78',w:'#e9fbf5',mo:2},
 star:{f:'#a7a2c6',p:'#756fa3',l:'#e2dff0',d:'#43358f',b:'#8b76e6',w:'#f3f0ff',mo:3},general:{f:'#b3b59a',p:'#82875f',l:'#e6e8d2',d:'#3a421c',b:'#66722b',w:'#f7f8e4',mo:4},
 twins:{f:'#c69fbd',p:'#a06a96',l:'#f0dcea',d:'#571f55',b:'#8b3b86',w:'#fff0fb',mo:5},garden:{f:'#9dbf86',p:'#6b9a57',l:'#e0efd2',d:'#234d1c',b:'#4c9139',w:'#f3fce9',mo:6},
 widow:{f:'#a9a5a2',p:'#77726f',l:'#e4e0dc',d:'#26211f',b:'#4d4643',w:'#faf6f2',mo:7},emp:{f:'#dcc27a',p:'#b8923a',l:'#fbf0c8',d:'#54298a',b:'#9354d6',w:'#fff8dd',mo:3}};
const NEU={f:'#e9dfc8',p:'#d3c6a8',l:'#f3ecda',d:'#a5977a'};

// draws with fn in a box of w x h stones, then lays it in stones of ts pixels. Dark stones run round the outline
const MEMO=new Map();
const lay=(key,w,h,ts,fn,o={})=>{const id=key+'|'+ts;let c=MEMO.get(id);if(c)return c;const q=4,s=document.createElement('canvas');s.width=w*q;s.height=h*q;const k=s.getContext('2d',{willReadFrequently:true});k.scale(q,q);k.lineCap=k.lineJoin='round';fn(k);const D=k.getImageData(0,0,w*q,h*q).data;
 c=document.createElement('canvas');const pd=1;c.width=Math.ceil((w+pd*2)*ts);c.height=Math.ceil((h+pd*2)*ts);const g=c.getContext('2d'),col=[],on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&col[y*w+x];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,G=0,b=0,n=0;for(const[u,v]of[[1,1],[2,1],[1,2],[2,2],[0,2],[3,1]]){const i=((y*q+v)*w*q+x*q+u)*4;if(D[i+3]>120){r+=D[i];G+=D[i+1];b+=D[i+2];n++}}col.push(n>2?[r/n,G/n,b/n]:null)}
 const line=o.line===undefined?1:o.line;g.fillStyle=o.back||INK;g.beginPath();for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++)if(on(x,y)||line&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))g.rect((x+pd)*ts-.3,(y+pd)*ts-.3,ts+.6,ts+.6);g.fill();
 const gap=Math.min(ts*.17,1.3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=col[y*w+x];if(!p)continue;const v=1+(noise(x,y,w)-.5)*(o.vary||.2),j=n=>(noise(x*3+n,y*7+n,5)-.5)*ts*.16;g.fillStyle=`rgb(${p.map(a=>Math.min(255,a*v)|0).join()})`;const X=(x+pd)*ts,Y=(y+pd)*ts;g.beginPath();g.moveTo(X+gap/2+j(1),Y+gap/2+j(2));g.lineTo(X+ts-gap/2+j(3),Y+gap/2+j(4));g.lineTo(X+ts-gap/2+j(5),Y+ts-gap/2+j(6));g.lineTo(X+gap/2+j(7),Y+ts-gap/2+j(8));g.fill()}
 c.ts=ts;MEMO.set(id,c);if(MEMO.size>900)MEMO.delete(MEMO.keys().next().value);return c};
const E=(k,x,y,rx,ry,c,a=0)=>{k.fillStyle=c;k.beginPath();k.ellipse(x,y,rx,ry===undefined?rx:ry,a,0,TAU);k.fill()},P=(k,c,...p)=>{k.fillStyle=c;k.beginPath();k.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)k.lineTo(p[i],p[i+1]);k.closePath();k.fill()},L=(k,c,w,...p)=>{k.strokeStyle=c;k.lineWidth=w;k.beginPath();k.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)k.lineTo(p[i],p[i+1]);k.stroke()},Q=(k,c,w,a,b,x,y,e,f)=>{k.strokeStyle=c;k.lineWidth=w;k.beginPath();k.moveTo(a,b);k.quadraticCurveTo(x,y,e,f);k.stroke()};

/* animals, 26 x 24 stones, looking right, standing on y=22. s: 0,1 walking, 2 a blow */
const AW=26,AH=24;
const legs=(k,c,s,xs,y=17,w=2)=>xs.forEach((x,i)=>{const o=s===2?0:((i+s)%2?1.4:-1.4);L(k,c,w,x,y,x+o,21.6)});
const DRAW={
 goose(k,p,s){const f=s===2?3:0;L(k,'#e8902c',1.8,10,17,s?9:11,21.6,s?11:13,21.6);L(k,'#e8902c',1.8,14,17,s?15:13,21.6,s?17:15,21.6);P(k,p.b,1,9.5,9,12,8,17);E(k,11,14.5,8,5,p.w);E(k,9.5,14.5,5.4,3,p.b,-.15);Q(k,p.w,3.6,16.5,13.5,19.5,9,17+f*.6,5+f*.9);E(k,18+f,4.6+f,2.9,2.5,p.w);P(k,'#e8902c',20+f,3.4+f,25+f*.3,5+f,20+f,6.6+f);if(s===2)P(k,'#b5532a',20+f,5.6+f,24,8.4+f,19+f,7.4+f);E(k,18.6+f,4+f,.9,.9,INK);L(k,p.d,1.4,15.2,10.4,19,10.8)},
 dog(k,p,s){const f=s===2?2:0;legs(k,p.d,s,[6,8.6,15,17.6]);Q(k,p.b,2.6,4,12,0,9,2.4,5);E(k,10.8,13,7.8,4.3,p.b);E(k,12,15.4,5,1.8,p.w);E(k,18.5+f,8.2,4,3.8,p.b);E(k,22+f*.8,10,2.8,1.9,p.w);E(k,24+f*.5,9,1.1,1,INK);P(k,p.d,15+f,4.6,18+f,5,16.4+f,11.4,13.6+f,9);L(k,'#f2c14b',1.6,14.8,11.8,19,13);E(k,19.6+f,7.4,.95,.95,INK);if(s===2)P(k,'#fff',20.6,11.6,24.6,11.4,22.6,13.4)},
 fox(k,p,s){const f=s===2?2.4:0;legs(k,p.d,s,[8,10.4,16,18]);Q(k,p.b,5,6,14,1.6,14,2,7);E(k,2.2,6,2,2.4,p.w);E(k,12,14,6.4,3.3,p.b);E(k,14.6,15.6,3.4,1.6,p.w);P(k,p.b,13.6+f,3.2,17+f,6,20.6+f,2.6,21.6+f,9,25.4+f*.2,11.6,18+f,13,14+f,10);P(k,p.w,18+f,12.4,25.2+f*.2,11.8,20.6+f,9.4);P(k,p.d,14+f,3.6,16.6+f,6,14.6+f,7.6);P(k,p.d,20.4+f,3,21.2+f,6.6,18.8+f,6);E(k,25+f*.2,11.4,.95,.9,INK);E(k,19.6+f,8.4,.9,.9,INK)},
 hare(k,p,s){const f=s===2?2:0,h=s===1?-1.6:0;k.translate(0,h);L(k,p.d,2.4,8,18,s===1?4:11,21.6-h*.6);L(k,p.d,2,16,17,s===1?20:16.4,21.6-h*.6);E(k,9,14.8,5.8,4.8,p.b);E(k,3.8,13.8,1.9,1.8,p.w);E(k,15,13.6,3.6,3.2,p.b);E(k,18.4+f,10,3.3,3,p.b);Q(k,p.b,2.4,17.4+f,8,15,4,12.6,1.6);Q(k,p.d,2.4,18.6+f,8,18,3,16.6,.9);E(k,20.8+f,11,1.4,1.3,p.w);E(k,19.2+f,9.4,.95,.95,INK)},
 ram(k,p,s){const f=s===2?2.6:0;legs(k,p.d,s,[6,9,14,17],17,2.3);for(const[x,y]of[[5,12],[8,10],[12,10],[15.4,12],[6,15],[10,15.6],[14,15.4],[10,12.6]])E(k,x,y,3.3,3,p.w);E(k,20+f,11,3.3,3.8,p.b,-.4);E(k,22.4+f*.6,13.4,1.8,1.6,p.b);k.strokeStyle='#d9a441';k.lineWidth=2.3;k.beginPath();k.arc(17.6+f,9.6,3.4,-1.2,3.9);k.stroke();E(k,17.8+f,10,1.1,1.1,'#a87722');E(k,21.6+f,10.4,.9,.9,INK)},
 tort(k,p,s){const f=s===2?2.4:0;[5.6,16].forEach((x,i)=>E(k,x+((i+s)%2?.9:-.9),20,2.3,1.9,p.w));Q(k,p.w,3,18,17,21,17,22+f*.6,13.4);E(k,22.4+f*.6,12.6,2.4,2.1,p.w);k.fillStyle=mixC(p.b,p.l,.34);k.beginPath();k.ellipse(11,18,9.6,9.8,0,Math.PI,TAU);k.fill();L(k,p.b,2.2,1.8,18.4,20.4,18.4);for(const[x,y]of[[7,14],[11,11.6],[15,14],[11,16]])E(k,x,y,1.9,1.5,'#e9b95a');E(k,23+f*.6,12,.9,.9,INK)},
 owl(k,p,s){const f=s===2?1:0;L(k,'#e8902c',1.8,10,20,10,21.6);L(k,'#e8902c',1.8,15,20,15,21.6);E(k,12.5,14,6.6,7.4,p.b);E(k,12.8,15.4,4.2,5.2,p.w);for(const y of[13.6,16,18.4])L(k,p.d,1,10.4,y,15,y);P(k,p.b,6,2,10,4.4,6.8,8.4);P(k,p.b,19,2,15,4.4,18.2,8.4);E(k,12.5,7.4,6.4,4.8,p.b);E(k,9.8,7.6,2.7,2.7,'#ffe9a6');E(k,15.4,7.6,2.7,2.7,'#ffe9a6');E(k,10.2+f,7.7,1.3,1.3,INK);E(k,15.6+f,7.7,1.3,1.3,INK);P(k,'#e8902c',11.6,8.8,13.8,8.8,12.7,11.2);P(k,p.d,6.4,11,4+s*.8,18-f*4,8,17)},
 pea(k,p,s){for(let i=0;i<9;i++){const a=Math.PI*(1.02+i*.12)+(s===2?.06:0),x=11.5+Math.cos(a)*10.6,y=14+Math.sin(a)*11.6;L(k,i%2?p.d:p.b,2.6,11.5,14,x,y);E(k,x,y,1.8,1.8,'#eebf4b');E(k,x,y,.9,.9,p.d)}L(k,'#e8902c',1.6,11,19,s?10:11,21.6);L(k,'#e8902c',1.6,14,19,s?15:14,21.6);E(k,12.6,16.2,4.4,3.6,p.b);Q(k,p.b,2.8,15,15,18.4,12,17.6,8);E(k,18.4,7,2.3,2,p.b);L(k,'#eebf4b',1,18,5,17,2.4);L(k,'#eebf4b',1,18.6,5,19.4,2.4);P(k,'#e8902c',20,6.2,23.6,7.4,20,8.2);E(k,18.9,6.6,.8,.8,'#fff')},
 mag(k,p,s){const u=s===1?-3:s===2?2:0;P(k,p.d,1,18.4,9,12.6,10,16);L(k,INK,1.4,12,18,12,21.6);L(k,INK,1.4,15,18,15,21.6);E(k,13,14.4,5.6,4.2,p.b);E(k,14.6,15.8,3.6,2.6,p.w);E(k,18.6,10.2,3.2,2.9,p.b);P(k,INK,21,9.2,25.4,10.6,21,12);P(k,p.d,8,13,14,11.6,9,14+u-4,4,14+u);P(k,p.w,9,13.2,12,12.4,8.4,13+u-2);E(k,19.4,9.6,.9,.9,'#fff')}};
const SIZE={goose:1,dog:1.02,fox:1,hare:.86,ram:1.1,tort:1.1,owl:.94,pea:1.2,mag:.84};
const beast=(k,p,pk,s,ts)=>lay('a'+k+pk+s,AW,AH,ts,g=>DRAW[k](g,p,s));

/* buildings, 30 x 32 stones, standing on y=30 */
const BW=30,BH=32;
// every kind has its own roof, to be told apart from far away
const ROOF={goose:[1,15,6,7,24,7,29,15],dog:[1,15,13,3,17,3,29,15],fox:[1,15,3,2,10,8.6,20,8.6,27,2,29,15],ram:[1,15,1,5.6,7,5.6,7,9,12,9,12,5.6,18,5.6,18,9,23,9,23,5.6,29,5.6,29,15],owl:[1,15,9,10,11.6,1,18.4,1,21,10,29,15],mag:[1,15,3,2,8,2,29,11.6,29,15]};
const roof=(k,p,a)=>{k.save();k.beginPath();if(ROOF[a]){const r=ROOF[a];k.moveTo(r[0],r[1]);for(let i=2;i<r.length;i+=2)k.lineTo(r[i],r[i+1]);k.closePath()}else if(a==='hare'){k.ellipse(8,15,7,9,0,Math.PI,TAU);k.ellipse(22,15,7,9,0,Math.PI,TAU)}else if(a==='tort')k.ellipse(15,15,14,9.4,0,Math.PI,TAU);else{k.moveTo(1,15);for(let i=0;i<=6;i++){const t=Math.PI*(1+i/6);k.lineTo(15+Math.cos(t)*14,13+Math.sin(t)*11);if(i<6){const u=Math.PI*(1+(i+.5)/6);k.lineTo(15+Math.cos(u)*9.6,13+Math.sin(u)*7.6)}}k.lineTo(29,15);k.closePath()}k.fillStyle=p.b;k.fill();k.clip();if(a==='tort'||a==='pea')for(const[x,y]of a==='tort'?[[7.6,11.4],[15,9],[22.4,11.4]]:[[6,9],[11,5.4],[19,5.4],[24,9],[15,9.6]])E(k,x,y,2,1.5,'#eebf4b');else for(let i=0;i<4;i++)L(k,p.p,1,5+i*6,15,8.6+i*4.4,1);k.restore()};
const RAISE={
 home(k,p){P(k,'#d9cdb2',2,30,28,30,28,27,2,27);P(k,'#f3ecda',4,27,26,27,26,14,4,14);for(const x of[5,10,17.4,22.4]){k.fillStyle='#fffaf0';k.fillRect(x,14,2.8,13);k.fillStyle='#cfc2a4';k.fillRect(x+2,14,.9,13)}k.fillStyle=p.d;k.fillRect(12.8,17,4.6,10);P(k,p.b,1,14,15,3,29,14);P(k,p.l,7,12.6,15,6.4,23,12.6);E(k,15,10.6,1.9,1.7,'#eebf4b');k.fillStyle=p.d;k.fillRect(1,13,28,1.7);L(k,'#8a6b3f',1,15,3,15,-1)},
 house(k,p,a,big){P(k,'#efe3c8',4,30,26,30,26,14,4,14);k.fillStyle=p.d;k.beginPath();k.moveTo(7,30);k.lineTo(7,20);k.arc(15,20,8,Math.PI,0);k.lineTo(23,30);k.fill();roof(k,p,a);k.fillStyle=p.d;k.fillRect(1,14,28,1.4);if(big){P(k,'#efe3c8',9,8,21,8,21,3,9,3);P(k,p.b,7,4,11,0,19,0,23,4);E(k,15,5.8,1.5,1.4,'#eebf4b')}
  if(TH[a]&&TH[a].an){k.save();k.beginPath();k.moveTo(7,30);k.lineTo(7,20);k.arc(15,20,8,Math.PI,0);k.lineTo(23,30);k.clip();const[x,y,z]={goose:[-3,17,.95],dog:[-4,13,.95],fox:[-4.4,13,.95],hare:[-3,14,.95],ram:[-4,11,.92],tort:[1,13.4,.62],owl:[4,16,.88],pea:[4.4,14.6,.82],mag:[-2,12,.9]}[a];k.translate(x,y);k.scale(z,z);DRAW[a](k,{...p,b:p.l,d:p.p,w:'#fff'},0);k.restore()}},
 basin(k,p){E(k,15,25,13,5.4,'#cfc2a4');E(k,15,24,11,4,p.b);E(k,15,23.6,9.4,3,'#bfe6ea');k.fillStyle='#f3ecda';k.fillRect(13,13,4,11);E(k,15,13,6.6,2.6,'#f3ecda');E(k,15,12.4,5,1.7,'#bfe6ea');E(k,15,8.6,2,2.6,p.b)},
 statue(k,p){P(k,'#cfc2a4',7,30,23,30,21.6,25,8.4,25);k.fillStyle=p.b;k.fillRect(9,25.6,12,2);L(k,'#fffaf0',3,13,17,12,25);L(k,'#fffaf0',3,16.6,17,18.4,25);P(k,'#fffaf0',11,9,19,9,18,18,11.6,18);P(k,p.b,11,15,19,14,18.6,19.4,11,19.4);L(k,'#fffaf0',2.6,18,10,23,8,22,3);L(k,'#fffaf0',2.6,12,10,7,14);E(k,15,5.6,2.9,3,'#fffaf0');E(k,22,2.6,1.7,1.7,'#5f7d2e');L(k,'#5f7d2e',1.3,12.2,4.4,17.6,3.4);E(k,16,5.4,.7,.7,INK)},
 soup(k,p){L(k,'#8a6b3f',2,3,30,8,20);L(k,'#8a6b3f',2,27,30,22,20);P(k,'#e8782c',10,30,12.4,24,15,28,18,23.6,20,30);E(k,15,20,10,7.4,p.d);E(k,15,14.6,10,3.2,p.b);E(k,15,14.4,8,2.1,'#f0b85a');E(k,12,14.2,1.4,1,'#c8553d');E(k,18,14.8,1.4,1,'#6f9a3e');L(k,'#a07a4a',1.7,19,14,24,5)},
 barn(k,p){P(k,'#e6be5a',2,30,28,30,25,17,5,17);for(let i=0;i<6;i++)L(k,'#c5963a',1,4+i*4.4,29,6+i*3.6,18);P(k,p.b,1,18,7,8,23,8,29,18);for(let i=0;i<4;i++)L(k,p.p,1,5+i*6,17,9+i*4,8.6);E(k,15,25,3.8,5,'#8a5f22');E(k,9,28,3.6,2.4,'#f4d681');E(k,22,28,4,2.4,'#f4d681')}};
const raise=(k,p,pk,big,ts)=>lay('b'+k+pk+big,BW,BH,ts,g=>TH[k]&&TH[k].an?RAISE.house(g,p,k,big):RAISE[k](g,p));
/* tools and small signs, 24 x 24 */
const SIGN={
 sandal(k){k.save();k.translate(12,12);k.rotate(-.35);E(k,0,1,5.4,10,'#b9773c');E(k,0,1,4,8.4,'#e2b277');L(k,'#7a3b1c',1.8,-4.4,-1,0,-6,4.4,-1);L(k,'#7a3b1c',1.8,-4.6,5,4.6,5);L(k,'#7a3b1c',1.5,0,-6,0,-9);k.restore()},
 broom(k){L(k,'#a07a4a',2,18,2,11,13);P(k,'#e6be5a',7,12,14,15,12,22,2,19);L(k,'#c8553d',1.6,7.4,12.6,13.6,15.4);for(let i=0;i<3;i++)L(k,'#c5963a',1,9+i*1.8,15+i*.6,5+i*2.6,20)},
 bucket(k){k.strokeStyle='#4c4a47';k.lineWidth=1.5;k.beginPath();k.arc(12,10,8,Math.PI,0);k.stroke();P(k,'#8d8a83',4,9,20,9,18,21,6,21);E(k,12,9,8,2.6,'#d8d2c4');L(k,'#6b6862',1.2,5,14,19,14);P(k,'#d8d2c4',15,10,19,10,18,16,16,15)},
 horn(k){Q(k,'#e0ac3c',3,3,16,10,17,15,9);P(k,'#f0c75e',13,10,17,3,23,8,16,13);E(k,20,5.6,2.4,3.6,'#8e6414',.7);Q(k,'#c8553d',1.6,7,17,9,22,12,16)},
 lunch(k){E(k,12,17,10,4,'#d9cdb2');E(k,12,16,7.6,2.6,'#fff');E(k,12,12.6,6,4.4,'#d79a4e');for(let i=0;i<3;i++)L(k,'#a5682a',1.2,8.4+i*3,10.4,10+i*3,13.6);Q(k,'#fff',1.2,10,6,8,4,10,1);Q(k,'#fff',1.2,14,6,12,4,14,1)},
 cement(k){P(k,'#c9c3b6',3,20,21,20,21,12,3,12);L(k,'#8d8578',1.2,3,16,21,16);L(k,'#8d8578',1.2,9,12,9,16);L(k,'#8d8578',1.2,15,16,15,20);P(k,'#8a9aa3',9,3,17,9,8,10);L(k,'#a07a4a',2,16,6,21,2)},
 all(k){for(const[x,y]of[[7,9],[15,7],[11,16]]){E(k,x,y+3,3.6,3,'#fff1dc');E(k,x+2.6,y,2,1.9,'#fff1dc');P(k,'#e8902c',x+4,y-.8,x+7,y+.4,x+4,y+1)}},
 big(k){P(k,'#eebf4b',12,2,21,12,16,12,16,21,8,21,8,12,3,12)},
 flag(k){L(k,'#6b4a26',2,7,2,7,23);P(k,'#c23b28',8,3,21,4,18,8,21,12.6,8,13);E(k,12.6,8,1.8,1.8,'#eebf4b')},
 box(k){P(k,'#b9773c',2,10,22,10,20,22,4,22);P(k,'#d79a4e',2,10,5,4,24,4,22,10);L(k,'#7a3b1c',1.2,3,16,21,16);E(k,12,13,1.8,1.8,'#eebf4b')},
 street(k){P(k,'#f3ecda',2,22,11,22,11,9,2,9);P(k,'#c8553d',1,10,6.5,4,12,10);P(k,'#f3ecda',12.4,22,22,22,22,12,12.4,12);P(k,'#5f8ca6',11.4,13,17,7,23,13);k.fillStyle='#5b3a1c';k.fillRect(5,15,3,7);k.fillRect(15.6,16,3,6)},
 play(k){P(k,'#8e2f22',6,3,20,12,6,21)}};
const sign=(k,ts)=>lay('s'+k,24,24,ts,g=>SIGN[k](g));
/* the neighbours, 30 x 32 */
const SKIN=['#e8b58c','#c98d62','#f0c9a4','#a86c45','#8a5434'];
const FACE={
 baker(k,m){bust(k,'#f3ecda',SKIN[2],m,{brow:'#7a5a3a'});E(k,15,5.4,8.6,3.8,'#fffaf0');E(k,11,3.8,3.6,3,'#fffaf0');E(k,18.6,3.6,3.8,3,'#fffaf0');k.fillStyle='#e2d8c0';k.fillRect(8,7.6,14,1.6);Q(k,'#7a5a3a',2,10.6,18,15,15.8,19.4,18)},
 bath(k,m){bust(k,'#1c7f78',SKIN[1],m,{brow:INK});P(k,'#d9efe6',7,10,8,4,15,2,22,4,23,10,15,7.4);E(k,20,3.4,2.4,2,'#d9efe6');L(k,'#8cc0b4',1.2,8.4,7.6,21.6,7.6)},
 star(k,m){bust(k,'#33295f',SKIN[3],m,{brow:'#ddd'});P(k,'#5747a0',7,9.4,15,-4,23,9.4);E(k,13,5,1,1,'#eebf4b');E(k,17,7,.9,.9,'#eebf4b');P(k,'#e8e4da',9.4,18,20.6,18,15,29);E(k,15,17.8,4.6,1.6,'#e8e4da')},
 general(k,m){bust(k,'#66722b',SKIN[0],m,{brow:'#555'});k.fillStyle='#c9a13a';k.beginPath();k.arc(15,10,8.6,Math.PI,0);k.fill();k.fillRect(6.4,9.6,2.6,8);k.fillRect(21,9.6,2.6,8);P(k,'#b3382a',4,4,15,-1,26,4,22,2.6,15,4.6,8,2.6);E(k,9,27,1.4,1.4,'#eebf4b');E(k,12,28,1.4,1.4,'#eebf4b')},
 twins(k,m){k.save();k.translate(-6,3);k.scale(.86,.86);bust(k,'#8b3b86',SKIN[4],m,{brow:INK});E(k,15,5.6,7.6,3.8,INK);E(k,9,3.4,3,2.8,INK);k.restore();k.save();k.translate(10.4,3);k.scale(.86,.86);bust(k,'#a06a96',SKIN[4],m,{brow:INK});E(k,15,5.6,7.6,3.8,INK);E(k,21,3.4,3,2.8,INK);k.restore()},
 garden(k,m){bust(k,'#3d7d31',SKIN[2],m,{brow:'#9a5a26'});E(k,15,8.4,12,2.4,'#e6be5a');E(k,15,5.4,6.4,4.4,'#e6be5a');L(k,'#b3382a',1.4,9,7,21,7);Q(k,'#6b9a57',1.4,20,6,25,2,24,-1);E(k,24,2,1.8,1.2,'#6b9a57')},
 widow(k,m){bust(k,'#26211f',SKIN[0],m,{brow:'#444',lash:1});P(k,'#3b3431',5,26,6,7,15,1.4,24,7,25,26,21.6,20,22,10,15,6.4,8,10,8.4,20);E(k,15,18,1.8,.9,'#a02c3c')},
 emp(k,m){bust(k,'#6d3aa0',SKIN[1],m,{brow:'#5a4020'});E(k,15,6.8,7.4,3.4,'#5a4020');for(let i=0;i<5;i++){E(k,7.4+i*1.5,8.6-i*1.2,1.8,1.1,'#eebf4b',.7);E(k,22.6-i*1.5,8.6-i*1.2,1.8,1.1,'#eebf4b',-.7)}}};
const bust=(k,c,sk,m,o)=>{P(k,c,2,32,5,25,12,22.6,18,22.6,25,25,28,32);P(k,mixC(sk,'#5a2a1a',.2),12.4,19,17.6,19,17.6,25,15,26.4,12.4,25);E(k,15,13.4,6.9,7.8,sk);E(k,8,13.6,1.4,2,sk);E(k,22,13.6,1.4,2,sk);const y=12.4;
 if(m==='sad'||m==='nap'){L(k,INK,1,10.8,y+.4,13,y+.6);L(k,INK,1,17,y+.6,19.2,y+.4)}else{E(k,12,y,1.7,1.5,'#fff');E(k,18,y,1.7,1.5,'#fff');E(k,12.2,y+.1,.9,1,INK);E(k,17.8,y+.1,.9,1,INK)}
 const b=m==='sad'?-.9:m==='glad'?.2:.9;L(k,o.brow,1.3,10.2,y-2.6-b*.4,13.6,y-2.6+b*.6);L(k,o.brow,1.3,19.8,y-2.6-b*.4,16.4,y-2.6+b*.6);L(k,mixC(sk,'#5a2a1a',.35),1.3,15,y+1,15.8,y+3.6,14.6,y+4);
 if(m==='glad')Q(k,'#8e2f22',1.4,12,18,15,20.8,18,18);else if(m==='sad')Q(k,'#8e2f22',1.3,12.6,19.4,15,17.6,17.4,19.4);else L(k,'#8e2f22',1.3,12.8,18.6,17.2,18.3)};
const face=(k,m,ts)=>lay('f'+k+m,30,32,ts,g=>FACE[k](g,m));

/* ---------- sound: all of it made here, none of it recorded */
let AC=null,OUT,NOISE,nextBeat=0,beat=0,run=0,runT=0,clickT=0;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.7;OUT.connect(c);c.connect(AC.destination);NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state!=='running'&&alive)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type='sine',at=0,to=0,soft=.005)=>{if(!AC||B.mute)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+soft);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.03)};
const puff=(d,v,f,q=.8,at=0,to=0,type='bandpass')=>{if(!AC||B.mute)return;const t=AC.currentTime+at,n=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain();n.buffer=NOISE;n.loop=true;w.type=type;w.frequency.setValueAtTime(f,t);if(to)w.frequency.exponentialRampToValueAtTime(to,t+d);w.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(w);w.connect(g);g.connect(OUT);n.start(t,Math.random()*.7);n.stop(t+d+.03)};
const hz=n=>220*Math.pow(2,n/12),MODE=[0,2,3,7,9,12,14,15,19,21,24,26,27,31];
// a plucked string, and a stone set down
const pluck=(n,v=.12,at=0,d=.7)=>{tone(hz(n),d,v,'triangle',at,0,.003);tone(hz(n)*2.01,d*.4,v*.35,'sine',at);puff(.02,v*.5,2600,1,at)};
const stone=(n=0,v=.1,at=0)=>{tone(900+n*70,.045,v,'square',at,500+n*40,.001);puff(.03,v*1.6,3200+n*160,2.4,at)};
const VOICE={goose:()=>{tone(340,.11,.13,'sawtooth',0,270);tone(360,.13,.13,'sawtooth',.13,260)},dog:()=>{for(const a of[0,.13]){tone(300,.08,.16,'sawtooth',a,170);puff(.06,.2,700,1,a)}},fox:()=>tone(620,.16,.1,'sawtooth',0,980),hare:()=>{for(const a of[0,.07,.14])puff(.04,.25,340,1.4,a)},ram:()=>{for(let i=0;i<5;i++)tone(210-i*5,.07,.11,'sawtooth',i*.06,190)},tort:()=>tone(130,.3,.2,'sine',0,95),owl:()=>{tone(400,.16,.14,'sine',0,380);tone(380,.3,.14,'sine',.2,350)},pea:()=>tone(520,.4,.1,'sawtooth',0,860),mag:()=>{for(let i=0;i<4;i++)puff(.03,.3,2200,3,i*.05)}};
const SND={
 took:(fo)=>{const now=performance.now();run=now-runT<2600?Math.min(run+1,13):0;runT=now;for(let i=0;i<5;i++)stone(i*2,.05,i*.03);pluck(MODE[run]+12,.14,.05);if(fo)[0,3,7,12].forEach((n,i)=>pluck(12+n,.12,.1+i*.07,1.1))},
 lostF:()=>{for(let i=0;i<4;i++)stone(-i*2,.03,i*.04);tone(170,.16,.12,'sine',0,120)},click:()=>{const t=performance.now();if(t-clickT>55){clickT=t;stone(Math.random()*6,.022)}},
 go:()=>{pluck(7,.09);pluck(12,.09,.06)},pick:()=>stone(3,.09),no:()=>{tone(170,.1,.16,'triangle');tone(140,.13,.16,'triangle',.09)},want:()=>{stone(1,.08);stone(4,.08,.07)},
 build:()=>{for(let i=0;i<6;i++)stone(i,.09,i*.045);puff(.18,.5,300,.7,.26,120);tone(110,.2,.35,'sine',.26,65);pluck(7,.13,.3);pluck(12,.13,.36)},big:()=>{for(let i=0;i<4;i++)stone(i*2,.08,i*.04);[0,7,12].forEach((n,i)=>pluck(n+5,.13,.16+i*.07))},
 born:k=>VOICE[k]&&VOICE[k](),bite:b=>{puff(.06,b?.3:.14,b?700:1200,1.2,0,300);if(b)tone(240,.07,.14,'triangle',0,130)},knock:()=>{puff(.07,.24,420,1.1,0,200);tone(130,.07,.16,'sine',0,80)},shot:()=>tone(700,.09,.05,'sine',0,380),
 gone:()=>{for(let i=0;i<4;i++)stone(4-i*2,.035,i*.035)},fell:()=>{puff(.5,.6,500,.6,0,120);tone(90,.35,.4,'sine',0,45);for(let i=0;i<9;i++)stone(8-i,.05,.05+i*.05)},
 sandal:()=>{tone(700,.32,.1,'sine',0,180);tone(80,.5,.7,'sine',.3,36);puff(.35,.9,260,.6,.3,90);for(let i=0;i<8;i++)stone(i%4,.06,.36+i*.05)},broom:()=>{puff(.3,.45,2400,.8,0,900);puff(.3,.4,1800,.8,.22,700)},bucket:()=>{puff(.4,.5,600,1.2,0,200);tone(260,.3,.2,'sine',0,90)},horn:()=>{[0,7].forEach((n,i)=>{tone(hz(n),.6,.12,'sawtooth',i*.22,0,.03);tone(hz(n)*1.005,.6,.1,'sawtooth',i*.22,0,.03)})},lunch:()=>[7,9,12,9,12,14].forEach((n,i)=>pluck(n,.12,i*.08)),cement:()=>{puff(.3,.4,900,1,0,300);stone(-2,.14,.25)},
 ready:()=>{pluck(19,.08);pluck(24,.08,.08)},steam:()=>puff(1.4,.22,4200,.8,0,2600),flood:()=>{puff(1.5,.8,700,.5,0,1600);tone(70,1.2,.3,'sine',0,110)},gates:()=>{for(let i=0;i<8;i++)puff(.04,.26,900,5,i*.07);tone(70,.3,.4,'sine',.55,45)},crack:()=>{for(let i=0;i<6;i++)puff(.05,.3,1500-i*160,3,i*.06);tone(48,1,.35,'sine',0,40)},drop:()=>{tone(160,.7,.4,'sine',0,32);puff(.6,.6,300,.6,.1,80);for(let i=0;i<7;i++)stone(3-i,.05,.3+i*.07)},weed:()=>{for(let i=0;i<4;i++)tone(300+i*90,.09,.06,'sine',i*.06,420+i*100)},steal:()=>{stone(7,.06);stone(9,.06,.05)},
 win:()=>[0,3,7,12,7,12,15,19,24].forEach((n,i)=>{pluck(n+5,.17,i*.12,1.3);if(i%2===0)tone(hz(n-7),.5,.09,'triangle',i*.12)}),lose:()=>[12,9,7,3,0].forEach((n,i)=>pluck(n-3,.13,i*.19,1)),dawn:()=>{[0,7,12,16].forEach((n,i)=>tone(hz(n-5),2.2,.08,'sine',i*.18,0,.4))},cock:()=>{tone(620,.14,.09,'sawtooth',0,760);tone(760,.12,.09,'sawtooth',.17,700);tone(900,.5,.1,'sawtooth',.32,560)},
 count:i=>pluck(MODE[Math.min(13,i)],.09),page:()=>{stone(0,.08);puff(.1,.12,1500,.7)},gild:()=>[12,16,19,24].forEach((n,i)=>pluck(n,.13,i*.06,1.1))};
// a small lyre and a drum, busier when there is a fight, a little higher in each house
const TUNE=[0,7,3,7,2,7,3,0,-2,5,2,5,0,3,2,-2,0,7,12,10,9,7,3,7,5,3,2,-2,0,-9,-9,-9],LOW=[0,0,-2,-2,0,-4,-2,0];
const music=()=>{if(!AC||B.mute||AC.state!=='running')return;const t=AC.currentTime;if(nextBeat<t-.5)nextBeat=t+.1;const hot=S&&!panel&&!waiting&&!S.over?Math.min(1,heat):0,late=S&&!panel&&S.T-S.t<20&&!S.over;while(nextBeat<t+.25){const at=nextBeat-t,i=beat%32,key=[0,2,-3,5,3,-2,-5,7][house()]||0;
  if(TUNE[i]>-9&&(hot>.15||i%2===0||panel))pluck(TUNE[i]+key,.026+hot*.012,at,.6);if(i%8===0)pluck(LOW[i>>2]-12+key,.05,at,1);if(!panel&&!waiting){if(i%4===0)tone(95,.12,.08+hot*.08,'sine',at,55);if(hot>.3&&i%2)puff(.03,.03+hot*.03,3800,1.4,at);if(late&&i%4===2)tone(120,.09,.1,'sine',at,70)}
  nextBeat+=late?.17:.215-hot*.02;beat++}};

/* ---------- the picture */
const cv=document.getElementById('floor'),g=cv.getContext('2d'),probe=document.getElementById('probe'),K=12;
let W=390,H=844,TOP=0,BOT=0,DP=1,WIDE=false,U=1,Z=80,OX=0,OY=0,NX=4,NY=6,HY=700,HB=62,now=0,fx=[],shake=0,heat=0,calm=false,bgC=null,bgK='',flC=null,flG=null,shown=null,sigs=[],flips=[],dim=[],lowres=1,count0=0,countPop=0,sweepT=0,sweepAt=0;
const FONT='Palatino,"Palatino Linotype","Book Antiqua",Georgia,serif';
const house=()=>S?Math.max(0,HOUSES.findIndex(h=>h.r===S.r)):0;
const txt=(s,x,y,z,c='#241d1a',al='center',wt=700)=>{g.font=`${wt} ${z}px ${FONT}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
const fit=(s,x,y,z,w,c,al,wt=700)=>{g.font=`${wt} ${z}px ${FONT}`;const m=g.measureText(s).width;if(m>w)z=Math.max(11,z*w/m);txt(s,x,y,z,c,al,wt)};
const lines=(s,z,w,wt=600)=>{g.font=`${wt} ${z}px ${FONT}`;const o=[];let l='';for(const q of s.split(' ')){const n=l?l+' '+q:q;if(l&&g.measureText(n).width>w){o.push(l);l=q}else l=n}o.push(l);return o};
const wrap=(s,x,y,z,w,lh,c,al='center',wt=600)=>{const o=lines(s,z,w,wt);o.forEach((l,i)=>txt(l,x,y+i*lh,z,c,al,wt));return o.length*lh};
const rr=(x,y,w,h,r)=>{const p=new Path2D();r=Math.min(r,w/2,h/2);p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath();return p};
// a plate of stone with a row of small stones round it
const slab=(x,y,w,h,o={})=>{g.fillStyle='rgba(20,14,10,.55)';g.fill(rr(x-1,y+2,w+2,h+2,7));g.fillStyle=INK;g.fill(rr(x-1.5,y-1.5,w+3,h+3,7));g.fillStyle=o.c||'#f3ecda';g.fill(rr(x,y,w,h,5.5));if(o.edge!==0){const t=o.t||4;g.save();g.strokeStyle=o.edge||'#c8674a';g.lineWidth=t-1;g.setLineDash([t-1,1]);g.strokeRect(x+t,y+t,w-t*2,h-t*2);g.restore()}};
const pic=(c,x,y,w,o={})=>{const h=w*c.height/c.width;g.drawImage(c,x-w/2,y-(o.mid?h/2:h),w,h)};
const TS=(w,n)=>Math.max(1,Math.round(w*DP*lowres/n*2)/2);
const showBeast=(k,pk,x,y,w,s=0,f=1)=>{const c=beast(k,PAL[pk],pk,s,TS(w,28));g.save();g.translate(x,y);g.scale(f,1);pic(c,0,w*.07,w);g.restore()};
const showHouse=(k,pk,big,x,y,w)=>pic(raise(k,PAL[pk],pk,big,TS(w,32)),x,y+w*.05,w);
const showSign=(k,x,y,w)=>pic(sign(k,TS(w,26)),x,y,w,{mid:1});
const showThing=(k,pk,x,y,w)=>{if(TH[k].an)showBeast(k,pk,x,y+w*.36,w*1.02);else if(TH[k].tool)showSign(k,x,y,w*.95);else showHouse(k,pk,0,x,y+w*.42,w*.95)};
const pebble=(x,y,z)=>{g.save();g.translate(x,y);g.scale(z,z);for(const[a,b,c]of[[-5,-4,'#c8553d'],[1,-6,'#eebf4b'],[-3,2,'#5f8ca6'],[3.4,1,'#f3ecda']]){g.fillStyle=INK;g.fillRect(a-1,b-1,8,8);g.fillStyle=c;g.fillRect(a,b,6,6)}g.restore()};

const PX=(x,y)=>WIDE?OX+y*Z:OX+x*Z,PY=(x,y)=>WIDE?OY+x*Z:OY+(S.R-y)*Z,CX=i=>PX(cx(S,i),cy(S,i)),CY=i=>PY(cx(S,i),cy(S,i));
const cellAt=(x,y)=>{const a=(x-OX)/Z,b=(y-OY)/Z;if(a<0||b<0||a>=NX||b>=NY)return-1;return WIDE?Math.floor(a)*S.C+Math.floor(b):(S.R-1-Math.floor(b))*S.C+Math.floor(a)};
const size=()=>{const r=Math.min(2,window.devicePixelRatio||1);W=Page.innerWidth;H=Page.innerHeight;const s=getComputedStyle(probe);TOP=parseFloat(s.paddingTop)||0;BOT=parseFloat(s.paddingBottom)||0;DP=r;cv.width=Math.round(W*r*lowres);cv.height=Math.round(H*r*lowres);g.setTransform(r*lowres,0,0,r*lowres,0,0);WIDE=W>H*1.05;U=WIDE?clamp(Math.min(W/1000,(H-TOP-BOT)/640),.93,1.8):clamp(Math.min(W/390,(H-TOP-BOT)/620),.93,1.5);
 keysKey='';keys.textContent='';
 if(S){NX=WIDE?S.R:S.C;NY=WIDE?S.C:S.R;HB=60*U;HY=H-BOT-Math.max(46,BOT?46:46)-HB;const t=TOP+54*U,b=HY-10*U;Z=Math.floor(Math.min((W-(WIDE?90:14))/NX,(b-t)/NY,WIDE?260:150));OX=Math.round((W-Z*NX)/2);OY=Math.round(t+(b-t-Z*NY)/2);shown=null;bgK=''}
 const q=snd.style,z=Math.max(44,42*U);q.width=q.height=z+'px';q.right=6*U+'px';q.top=TOP+4*U+'px'};
const code=(o)=>o<0?'n':o?'t':'m';
const motif=(m,a,b)=>{const d=Math.abs(a-5.5)+Math.abs(b-5.5),r=Math.hypot(a-5.5,b-5.5);switch(m){case 0:return d>=5&&d<6||d<2?1:d>=3&&d<4?2:0;case 1:return(b+Math.round(1.4*Math.sin(a*Math.PI/3))+12)%4===0?1:0;case 2:{const q=Math.min(a,b,11-a,11-b);return q===2||q>4?1:q===4?2:0}case 3:return Math.abs(a-b)<1||a+b===11?1:d<4?2:0;case 4:return((a>>1)+(b>>1))%3===0?1:0;case 5:return r>3.4&&r<4.6?1:r<1.6?1:0;case 6:return(a+b)%5===0&&a%3!==1?1:(a-b+12)%6===0?2:0;case 7:return b%5>=Math.abs(a%6-3)+1?1:0}return 0};
const RANK=Array.from({length:144},(_,i)=>Math.hypot(i%12-5.5,Math.floor(i/12)-5.5)/8*.55+noise(i,3)*.45),BYR=RANK.slice().sort((a,b)=>a-b);for(let i=0;i<144;i++)RANK[i]=(BYR.indexOf(RANK[i])+.5)/144;
const shade=(c,x,y,k=.16)=>{const v=1+(noise(x,y,9)-.5)*k,p=hex(c);return`rgb(${p.map(a=>Math.min(255,a*v)|0).join()})`};
const quad=(k,X,Y,t,x,y)=>{const e=Math.min(1.4,t*.13),j=n=>(noise(x*5+n,y*3+n,2)-.5)*t*.15;k.beginPath();k.moveTo(X+e/2+j(1),Y+e/2+j(2));k.lineTo(X+t-e/2+j(3),Y+e/2+j(4));k.lineTo(X+t-e/2+j(5),Y+t-e/2+j(6));k.lineTo(X+e/2+j(7),Y+t-e/2+j(8));k.fill()};
const bake=()=>{const k=[W,H,TOP,BOT,S.r,S.C,S.R,DP*lowres].join();if(bgK===k&&bgC)return;bgK=k;const q=DP*lowres,p=PAL[S.r];bgC=document.createElement('canvas');bgC.width=Math.round(W*q);bgC.height=Math.round(H*q);const c=bgC.getContext('2d');c.scale(q,q);c.fillStyle='#2c241e';c.fillRect(0,0,W,H);const t=Z/K,n=NX*K,m=NY*K,x0=-Math.ceil(OX/t)-1,x1=Math.ceil((W-OX)/t)+1,y0=-Math.ceil(OY/t)-1,y1=Math.ceil((H-OY)/t)+1;
 const base=mixC(p.d,'#54493e',.62),b2=mixC(p.p,'#54493e',.55),b3=mixC(p.f,'#6d5f50',.6);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(x>=0&&y>=0&&x<n&&y<m)continue;const dx=x<0?-x:x-n+1,dy=y<0?-y:y-m+1,r=Math.max(dx,dy),a=dx>=dy?y:x;let co;if(r===1)co='#2f2620';else if(r===2||r===8)co='#d9cdb2';else if(r===9)co='#2f2620';else if(r<8){const v=Math.abs(r-5),e=Math.abs((a+800)%8-4),d=v+e;co=d<1?'#fff1dc':d<2?'#d6a63f':d<3?'#b8523a':d===3||v===2&&e===4?'#3a2f28':e===4&&v<1?'#5f8ca6':d>4?'#8e3a2a':'#3a2f28'}
   else{const Y=y+600,X=x+600+(Math.floor(Y/7)%2?6:0),u=X%12-5.5,w=Y%7,q=Math.sqrt(u*u+w*w*1.5);co=q>5.4&&q<6.6?b3:q>2.6&&q<3.6?b2:base}
  c.fillStyle=shade(co,x,y,.2);quad(c,OX+x*t,OY+y*t,t,x,y)}
 const G=c.createRadialGradient(W/2,OY+Z*NY/2,Math.min(W,H)*.35,W/2,OY+Z*NY/2,Math.max(W,H)*.72);G.addColorStop(0,'rgba(12,10,26,0)');G.addColorStop(1,'rgba(12,10,26,.62)');c.fillStyle=G;c.fillRect(0,0,W,H)};
const ownerSeen=i=>{if(!sweepT||S.win<0||S.win>1||S.hole[i])return S.own[i];const d=Math.hypot(CX(i)-CX(sweepAt),CY(i)-CY(sweepAt))/Z;return sweepT>d*.13+.1?S.win:S.own[i]};
const stones=()=>{const t=Z/K,q=DP*lowres,N=S.C*S.R;if(!shown||flC.width!==Math.round(Z*NX*q)||shown.n!==N||shown.S!==S.seedKey+S.r){flC=document.createElement('canvas');flC.width=Math.round(Z*NX*q);flC.height=Math.round(Z*NY*q);flG=flC.getContext('2d');flG.scale(q,q);flG.fillStyle=GROUT;flG.fillRect(0,0,Z*NX,Z*NY);shown=Array(N*144).fill('');shown.n=N;shown.S=S.seedKey+S.r;sigs=Array(N).fill('');shown.first=1}
 for(let i=0;i<N;i++){const o=ownerSeen(i),c=S.cl[i],p=c&&!S.over?Math.floor(c.p*48)/48:0,loose=o>=0&&!S.lk[i]&&!S.over,cr=S.rule==='quake'&&S.haz.st===1&&S.haz.c===i?Math.floor(6*(1-S.haz.t/5)):0,sig=[o,p,c&&c.s,loose,S.hole[i],S.weed[i],S.gate[i]>0,cr,S.hard[i]>0].join();if(sigs[i]===sig)continue;sigs[i]=sig;
  const C0=WIDE?Math.floor(i/S.C):i%S.C,R0=WIDE?i%S.C:S.R-1-Math.floor(i/S.C);
  for(let b=0;b<12;b++)for(let a=0;a<12;a++){const k=b*12+a,rk=RANK[k],w=S.hole[i]?-2:rk<p?c.s:o,edge=Math.min(a,b,11-a,11-b),P0=w<0?NEU:PAL[w?S.r:'me'],m=motif(w<0?-1:P0.mo,a,b);let co;
   if(w===-2){const e=edge+noise(a+C0*12,b+R0*12)*2;co=e<1.3?'#7a6b58':e<2.1?'#4e4338':'';}
   else{co=edge===0?((a===0||a===11)&&(b===0||b===11)?P0.d:P0.l):w<0?(a%4===1&&b%4===1?P0.p:edge===2&&(a+b)%2?P0.p:P0.f):m===1?P0.p:m===2?P0.l:P0.f;if(S.fo[i]){const r=Math.hypot(a-5.5,b-5.5);if(r<5.2)co=r>4.2?'#8d8172':r>3.4?'#f3ecda':r>2.2?'#7fc3cf':'#4f9fb2'}
    if(loose){co=noise(a,b,i)>.8?'':mixC(co,'#6d6253',.5)}if(S.weed[i]&&rk>=p&&noise(a*3,b*3,i)>.52&&edge>0)co=noise(a,b,4)>.5?'#5c8a3c':'#7fae50';if(S.gate[i]&&(edge===0||edge===1&&(a+b)%2))co='#8a6a34';if(cr&&(Math.abs(a-5.5-Math.sin(b*1.7)*2)<cr*.4||noise(a,b,8)<cr*.1))co=noise(a,b,2)>.5?'#3b2f27':'';if(S.hard[i]>0&&(edge===1||(a+b)%4===0))co='#b9b2a4'}
   const id=i*144+k,key=co+'|';if(shown[id]===key)continue;const old=shown[id];shown[id]=key;const X=(C0*12+a)*t,Y=(R0*12+b)*t;flG.fillStyle=w===-2?'#2a211b':GROUT;flG.fillRect(X-.2,Y-.2,t+.4,t+.4);if(co){flG.fillStyle=shade(co,C0*12+a,R0*12+b,.17);quad(flG,X,Y,t,C0*12+a,R0*12+b)}
   if(!shown.first&&old&&co&&!calm&&flips.length<420&&(w>=0||S.weed[i]))flips.push({x:OX+X,y:OY+Y,t:now,c:co})}
  if(!shown.first&&p&&c.s===0)SND.click()}
 shown.first=0};
const addFx=o=>{o.t=now;fx.push(o);if(fx.length>160)fx.shift()};
const crumbs=(x,y,cs,n,r,d=.6)=>{if(calm)n=Math.min(n,4);addFx({k:'crumbs',x,y,cs,d,p:Array.from({length:n},(_,i)=>{const a=Math.random()*TAU,v=r*(.4+Math.random()*.7);return[Math.cos(a)*v,Math.sin(a)*v*.6,Math.random()*r*.9+r*.3,i%cs.length,Math.random()]})})};
const colorsOf=s=>{const p=PAL[s?S.r:'me'];return[p.b,p.w,p.f,p.d]};
const drawFx=(f,u)=>{const z=Z;switch(f.k){
 case'crumbs':for(const[a,b,h,c,r]of f.p){const v=Math.min(1,u*1.2),x=f.x+a*out(v),y=f.y+b*out(v)-Math.sin(Math.PI*v)*h,q=z*.06*(1-u*u*.7);g.fillStyle=INK;g.fillRect(x-q/2-1,y-q/2-1,q+2,q+2);g.fillStyle=f.cs[c];g.fillRect(x-q/2,y-q/2,q,q)}break;
 case'ring':g.globalAlpha=1-u;g.strokeStyle=f.c||'#fff1dc';g.lineWidth=z*.05*(1-u)+1;g.beginPath();g.ellipse(f.x,f.y,f.r*out(u),f.r*out(u)*.8,0,0,TAU);g.stroke();g.globalAlpha=1;break;
 case'say':{const y=f.y-out(u)*z*.35;g.globalAlpha=u>.7?(1-u)/.3:1;g.lineJoin='round';g.font=`800 ${f.z}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.strokeStyle=INK;g.lineWidth=f.z*.28;g.strokeText(f.s,f.x,y);g.fillStyle=f.c||'#fff1dc';g.fillText(f.s,f.x,y);g.globalAlpha=1;break}
 case'shot':{const x=lerp(f.x,f.tx,u),y=lerp(f.y,f.ty,u)-Math.sin(u*Math.PI)*z*.3;g.fillStyle=INK;g.beginPath();g.arc(x,y,z*.045,0,TAU);g.fill();g.fillStyle=f.b?'#7d9a3e':'#a5682a';g.beginPath();g.arc(x,y,z*.032,0,TAU);g.fill();break}
 case'gone':{g.globalAlpha=1-u;const c=beast(f.a,PAL[f.s?S.r:'me'],f.s?S.r:'me',2,TS(z*.48,28));g.save();g.translate(f.x,f.y-z*.1-u*z*.1);g.rotate(u*1.5*(f.s?1:-1));pic(c,0,z*.1,z*.48*SIZE[f.a]*(1-u*.4));g.restore();g.globalAlpha=1;break}
 case'sandal':{const y=u<.45?lerp(-z*1.5,f.y,Math.pow(u/.45,2)):u<.75?f.y:lerp(f.y,-z*2,Math.pow((u-.75)/.25,2));g.globalAlpha=.35;g.fillStyle='#000';g.beginPath();g.ellipse(f.x,f.y+z*.2,z*.5*Math.min(1,u/.45),z*.3*Math.min(1,u/.45),0,0,TAU);g.fill();g.globalAlpha=1;showSign('sandal',f.x,y,z*1.25);break}
 case'broom':showSign('broom',f.x+Math.sin(u*TAU*1.5)*z*.45,f.y-z*.15,z*.95);break;
 case'bucket':g.save();g.translate(f.x,f.y-z*.5);g.rotate(Math.min(1.9,u*4));showSign('bucket',0,0,z*.7);g.restore();break;
 case'fly':{const v=ease(u);if(f.p)pebble(lerp(f.x,f.tx,v),lerp(f.y,f.ty,v)-Math.sin(v*Math.PI)*f.h,.7*U);break}}};
let bars=[];
const bar=(x,y,w,v,c,h=Math.max(4,Z*.05))=>{g.fillStyle=INK;g.fillRect(x-w/2-1,y-1,w+2,h+2);g.fillStyle='#54483c';g.fillRect(x-w/2,y,w,h);g.fillStyle=c;g.fillRect(x-w/2,y,w*clamp(v,0,1),h);g.fillStyle=INK;for(let i=1;i<5;i++)g.fillRect(x-w/2+w*i/5-.5,y,1,h)};
const flagAt=(i,k,al=1)=>{const x=CX(i),y=CY(i),z=Z,b=Math.sin(now*4)*z*.015;g.globalAlpha=al;g.fillStyle='rgba(20,14,10,.35)';g.beginPath();g.ellipse(x+z*.3,y+z*.38,z*.1,z*.045,0,0,TAU);g.fill();showSign('flag',x+z*.38,y+z*.12+b*.3,z*.5);if(k&&k!=='*'){showBeast(k,'me',x+z*.4,y+z*.14,z*.3)}g.globalAlpha=1};
const lit=(i,c,a)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=Math.max(3,Z*.05);g.strokeRect(CX(i)-Z/2+3,CY(i)-Z/2+3,Z-6,Z-6);g.globalAlpha=1};
const board=()=>{stones();g.drawImage(flC,OX,OY,Z*NX,Z*NY);const t=Z/K;
 flips=flips.filter(f=>now-f.t<.24);for(const f of flips){const u=(now-f.t)/.24,q=t*(1+Math.sin(u*Math.PI)*.5);g.globalAlpha=1-u;g.fillStyle='#fff6e0';g.fillRect(f.x+t/2-q/2,f.y+t/2-q/2-Math.sin(u*Math.PI)*t*.5,q,q)}g.globalAlpha=1;
 const N=S.C*S.R;
 // what is about to happen
 if(S.haz.c>=0&&S.haz.st&&(S.rule==='flood'||S.haz.r==='flood')){const c=S.haz.c,x=PX(c,WIDE?0:S.R),y=PY(c,WIDE?0:S.R),w=WIDE?Z*NX:Z,h=WIDE?Z:Z*NY;if(S.haz.st===1){g.fillStyle=`rgba(190,235,240,${.16+.12*Math.sin(now*9)})`;g.fillRect(x,y,w,h);for(let i=0;i<14;i++){const u=(now*.7+noise(i,1))%1,a=noise(i,2),b=noise(i,3);g.globalAlpha=(1-u)*.5;g.fillStyle='#f2ffff';g.beginPath();g.arc(x+w*a,y+h*b-u*Z*.5,Z*(.05+u*.1),0,TAU);g.fill()}g.globalAlpha=1}}
 for(let i=0;i<N;i++){const x=CX(i),y=CY(i);if(S.fo[i]&&!S.b[i]&&!S.hole[i]){const o=S.own[i];for(let n=0;n<3;n++){const u=(now*.9+n/3+i*.13)%1,a=noise(i,n+Math.floor(now*.9+n/3+i*.13))*TAU,d=u*Z*.2,h=Math.sin(u*Math.PI)*Z*.34,q=Z*.07;g.fillStyle=INK;g.fillRect(x+Math.cos(a)*d-q/2-1,y+Math.sin(a)*d*.6-h-q/2-1,q+2,q+2);g.fillStyle=['#c8553d','#eebf4b','#fff1dc'][n];g.fillRect(x+Math.cos(a)*d-q/2,y+Math.sin(a)*d*.6-h-q/2,q,q)}if(o<0&&!calm)lit(i,'#eebf4b',.35+.25*Math.sin(now*4+i))}
  if(S.stuck[i]){g.globalAlpha=.75;g.fillStyle='#9a9184';g.beginPath();g.ellipse(x,y+Z*.05,Z*.42,Z*.34,0,0,TAU);g.fill();g.globalAlpha=1}}
 if(tray&&!S.over){lit(tray.i,'#fff6d8',.95)}
 // everything that stands, from the back to the front
 const Q=[];for(let i=0;i<N;i++){if(S.b[i])Q.push([CY(i)-Z*.6,0,i]);if(S.gate[i])Q.push([CY(i)+Z*.42,2,i])}for(const u of S.u)Q.push([PY(u.x,u.y)+Z*.12,1,u]);Q.sort((a,b)=>a[0]-b[0]);
 for(const[,k,o]of Q){if(k===0){const b=S.b[o];if(b.s&&!visible(o))continue;const x=CX(o),y=CY(o),pk=b.s?S.r:'me',w=Z*(b.k==='home'?.92:.8),a=b.k==='home'?0:b.age===undefined?1:0,j=b.hit>0&&!calm?Math.sin(now*70)*Z*.025:0,pop=pops[o]?clamp((now-pops[o])/.35,0,1):1,sq=pop<1?1+Math.sin(pop*Math.PI)*.22:1;g.fillStyle='rgba(30,20,14,.32)';g.beginPath();g.ellipse(x,y+Z*.36,w*.5,Z*.09,0,0,TAU);g.fill();g.save();g.translate(x+j,y+Z*.38+(pop<1?-Math.pow(1-pop,2)*Z*.8:0));g.scale(2-sq,sq);if(!S.lk[o])g.globalAlpha=.6;showHouse(b.k,pk,b.big,0,0,w);g.restore();
   if(b.hit>0&&!b.s)lit(o,'#ff6a3c',.8);if(b.hp<b.max-1)bars.push([x,y+Z*.38,Z*.72,b.hp/b.max,b.s?PAL[S.r].b:'#d8402a',Math.max(6,Z*.08)]);if(TH[b.k]&&TH[b.k].an&&S.lk[o]&&b.s===0){const n=S.u.reduce((n,u)=>n+(u.h===o&&u.s===0&&u.k===b.k),0),c=capOf(S,o),q=Z*.075;for(let i=0;i<c;i++){g.fillStyle=INK;g.fillRect(x-c*q*.65+i*q*1.3-1,y-Z*.47-1,q+2,q+2);g.fillStyle=i<n?'#eebf4b':'#7a6b58';g.fillRect(x-c*q*.65+i*q*1.3,y-Z*.47,q,q)}}
   if(b.k==='soup'&&!calm){for(let i=0;i<2;i++){const u=(now*.5+i*.5)%1;g.globalAlpha=(1-u)*.5;g.fillStyle='#fff';g.beginPath();g.arc(x+Math.sin(u*5+i*3)*Z*.05,y-Z*.1-u*Z*.4,Z*.05*(1+u),0,TAU);g.fill()}g.globalAlpha=1}
   if(b.k==='basin'&&S.lk[o]&&!calm)for(let i=0;i<4;i++){const u=(now*1.1+i/4)%1,a=i*1.7+o,q=Z*.05;g.fillStyle=['#c8553d','#eebf4b','#fff1dc','#5f8ca6'][i];g.fillRect(x+Math.cos(a)*u*Z*.3,y-Z*.22-Math.sin(u*Math.PI)*Z*.3+u*Z*.3,q,q)}}
  else if(k===1)unit(o);
  else{const x=CX(o),y=CY(o),sh=S.gate[o]===2,z=Z,G=gateY[o]=lerp(gateY[o]===undefined?(sh?1:0):gateY[o],sh?1:0,.18);for(const s of[-1,1]){g.fillStyle=INK;g.fillRect(x+s*z*.42-z*.065,y-z*.42,z*.13,z*.84);g.fillStyle='#d9a441';g.fillRect(x+s*z*.42-z*.045,y-z*.4,z*.09,z*.8);g.fillStyle='#8a6a34';for(let i=0;i<5;i++)g.fillRect(x+s*z*.42-z*.045,y-z*.4+i*z*.17,z*.09,z*.03)}if(G>.03){g.save();g.beginPath();g.rect(x-z*.38,y-z*.42,z*.76,z*.84);g.clip();g.fillStyle='rgba(30,20,14,.4)';g.fillRect(x-z*.38,y-z*.42,z*.76,z*.84*G);for(let i=0;i<5;i++){g.fillStyle=INK;g.fillRect(x-z*.34+i*z*.16-1,y-z*.42,z*.055+2,z*.84*G);g.fillStyle='#d9a441';g.fillRect(x-z*.34+i*z*.16,y-z*.42,z*.055,z*.84*G)}for(let i=0;i<3;i++){const yy=y-z*.42+z*.84*G-z*(.1+i*.26);g.fillStyle='#8a6a34';g.fillRect(x-z*.38,yy,z*.76,z*.05)}g.restore()}}}
 for(const b of bars)bar(...b);bars=[];
 // a crowd gets a number, one for each side
 if(!S.over){const n={};for(const u of S.u){const c=at(S,u);if(u.s&&!visible(c))continue;const q=n[c]||(n[c]=[0,0]);q[u.s]++}for(const i in n){const q=n[i];if(q[0]+q[1]<6)continue;const two=q[0]&&q[1],z=Math.max(15,Z*.2),w=z*1.5,y=CY(+i)-Z*.5+z*.55;for(const s of[0,1])if(q[s]){const x=CX(+i)+(two?(s?1:-1)*w*.52:0);g.fillStyle=INK;g.fill(rr(x-w/2-1.5,y-z/2-1.5,w+3,z+3,5));g.fillStyle=PAL[s?S.r:'me'].d;g.fill(rr(x-w/2,y-z/2,w,z,4));txt(q[s]+'',x,y+1,z*.86,'#fff6e0')}}}
 // wanted, not paid yet
 for(const w of S.want){const x=CX(w.i),y=CY(w.i),v=clamp(S.sd[0].f/price(w.k),0,1);g.globalAlpha=.45+.1*Math.sin(now*5);if(w.k!=='big')showHouse(w.k,'me',0,x,y+Z*.38,Z*.8);g.globalAlpha=1;bar(x,y+Z*.4,Z*.6,v,'#eebf4b')}
 if(!S.over&&!waiting){const f=S.sd[0].flag,d={};for(const k in f){if(!d[f[k]])d[f[k]]=k;else d[f[k]]='*'}for(const i in d)if(!S.hole[i]&&(S.own[i]!==0||now-flagT<1.2))flagAt(+i,d[i])}
 if(S.rule==='dark')for(let i=0;i<N;i++){const v=visible(i)||S.over||waiting&&S.own[i]===1?0:1;dim[i]=lerp(dim[i]===undefined?v:dim[i],v,.08);if(dim[i]>.02){g.globalAlpha=dim[i]*.8;g.fillStyle='#0d0b1e';g.fillRect(CX(i)-Z/2-.5,CY(i)-Z/2-.5,Z+1,Z+1);g.globalAlpha=1}}
 if(S.haz.st===2&&S.haz.c>=0){const c=S.haz.c,x=PX(c,WIDE?0:S.R),y=PY(c,WIDE?0:S.R),w=WIDE?Z*NX:Z,h=WIDE?Z:Z*NY,u=1-S.haz.t/1.5;g.globalAlpha=Math.min(1,Math.sin(Math.PI*clamp(u,0,1))*1.6)*.88;g.fillStyle='#4f9fb2';g.fillRect(x,y,w,h);for(let i=0;i<46;i++){const a=noise(i,5),b=(noise(i,6)+(i%2?u:1-u)*1.4)%1;g.fillStyle=i%3?'#8fd0da':'#f2ffff';const q=Z*.1;WIDE?g.fillRect(x+w*b,y+h*a*.9,q*2.4,q):g.fillRect(x+w*a*.9,y+h*b,q,q*2.4)}g.globalAlpha=1}
 for(const f of fx){const u=(now-f.t)/f.d;if(u>=0&&u<1)drawFx(f,u)}fx=fx.filter(f=>now-f.t<f.d)};
const pops={},gateY={};let low={};
const visible=i=>S.rule!=='dark'||S.over||seen(S,0,i);
const unit=u=>{if(u.s&&!visible(at(S,u)))return;const z=Z,c0=at(S,u),rest=S.b[c0]&&S.b[c0].s===u.s&&!u.m?1:0,o=low[u.id]=lerp(low[u.id]===undefined?rest:low[u.id],rest,.1),x=clamp(PX(u.x,u.y),OX+z*.2,OX+z*(NX-.2)),y0=clamp(PY(u.x,u.y),OY+z*.34,OY+z*(NY-.14)),y=lerp(y0,CY(c0)+z*(.3+(y0-CY(c0))/z*.3),o),pk=u.s?S.r:'me',p=PAL[pk],w=z*.54*SIZE[u.k];const f=WIDE?u.d:u.f||(u.s?-1:1),t=now*7+u.id*1.7,walk=u.m&&!waiting,s=u.cd>HOLD*.62?2:walk?Math.floor(t)%2:0,hop=calm?0:walk?Math.abs(Math.sin(t*Math.PI/2))*z*.035:Math.sin(now*2.4+u.id)*z*.006,j=u.hit>0?Math.sin(now*80)*z*.02:0;
 g.fillStyle=INK;g.beginPath();g.ellipse(x,y+z*.1,z*.165,z*.085,0,0,TAU);g.fill();g.fillStyle=p.b;g.beginPath();g.ellipse(x,y+z*.095,z*.145,z*.068,0,0,TAU);g.fill();g.fillStyle=p.l;g.beginPath();g.ellipse(x,y+z*.095,z*.095,z*.04,0,0,TAU);g.fill();
 if(u.s===0&&sel===u.k){g.strokeStyle='#fff6d8';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y+z*.1,z*.2,z*.11,0,0,TAU);g.stroke()}
 if(S.sd[u.s].horn>0&&!calm){g.globalAlpha=.7;for(let i=0;i<2;i++){g.fillStyle='#eebf4b';g.fillRect(x-f*z*(.16+i*.07),y-z*(.05+i*.09),z*.08,z*.02)}g.globalAlpha=1}
 g.save();g.translate(x+j,y+z*.11-hop);if(u.w>0)g.rotate(Math.sin(now*14+u.id)*.5);g.scale(f,1);pic(beast(u.k,p,pk,s,TS(w,28)),0,w*.06,w);g.restore();if(u.hp<TH[u.k].hp*.98)bars.unshift([x,y+z*.16,z*.26,u.hp/TH[u.k].hp,u.s?p.b:'#d8402a'])};
const sky=()=>{const u=waiting?0:clamp(S.t/S.T,0,1),n=(1-ease(clamp((u-.45)/.5,0,1)))*(S.over?.4:1);if(n>.01){g.fillStyle=`rgba(24,26,74,${.11*n})`;g.fillRect(0,0,W,H)}const d=clamp((u-.7)/.3,0,1);if(d>0){const G=g.createLinearGradient(0,0,WIDE?W:0,WIDE?0:H);G.addColorStop(0,`rgba(255,196,110,${.3*d})`);G.addColorStop(1,'rgba(255,160,110,0)');g.fillStyle=G;g.fillRect(0,0,W,H)}};

/* ---------- what lies round the board */
const chips=()=>{const k=S.sd[0].box.filter(k=>TH[k].an),n=k.length,l=Math.min(W*.5-6*U,WIDE?330*U:W)-6*U,cw=Math.min(62*U,(Math.min(W-12*U,WIDE?760*U:9999)-86*U-(S.sd[0].tool?66*U:0)-n*5*U)/n),tw=86*U+n*(cw+5*U)+(S.sd[0].tool?64*U:0),x0=Math.max(6*U,(W-tw)/2);return{x0,cw,k,list:k.map((k,i)=>({k,x:x0+86*U+i*(cw+5*U),y:HY,w:cw,h:HB})),tool:S.sd[0].tool?{x:x0+86*U+n*(cw+5*U)+3*U,y:HY,w:60*U,h:HB}:null}};
const trayOf=()=>{if(!tray)return null;const o=options(S,0,tray.i),it=['here',...o],w=Math.min(74*U,(W-10)/it.length),h=82*U,tw=w*it.length,x=clamp(CX(tray.i)-tw/2,5,W-5-tw);let y=CY(tray.i)-Z/2-h-10*U;if(y<TOP+50*U)y=CY(tray.i)+Z/2+10*U;if(y+h>HY+HB)y=HY+HB-h;return{x,y,w,h,it,list:it.map((k,i)=>({k,x:x+i*w,y,w,h}))}};
const sunBar=()=>{const a=count(S,0),b=count(S,1),n=S.C*S.R-S.hole.reduce((a,b)=>a+b,0),sw=Math.max(44,42*U)+8*U,w=Math.min(W-sw*2-58*U,620*U),x=WIDE?(W-w)/2:26*U,y=TOP+17*U,h=18*U;shareA=lerp(shareA,a/n,.12);shareB=lerp(shareB,b/n,.12);slab(x,y,w,h,{edge:0,c:'#cfc2a4'});const q=h-4,N=Math.floor((w-6)/q),sx=x+(w-N*q)/2;for(let i=0;i<N;i++){const v=(i+.5)/N,c=v<shareA?PAL.me.b:v>1-shareB?PAL[S.r].b:'#e9dfc8';g.fillStyle=shade(c,i,2,.25);g.fillRect(sx+i*q+.7,y+2.7,q-1.4,q-1.4)}
 const f=30*U;g.fillStyle=INK;g.beginPath();g.arc(x-2*U,y+h/2,f*.62,0,TAU);g.fill();g.fillStyle=PAL.me.f;g.beginPath();g.arc(x-2*U,y+h/2,f*.55,0,TAU);g.fill();showBeast('goose','me',x-2*U,y+h/2+f*.38,f*.95);g.fillStyle=INK;g.beginPath();g.arc(x+w+2*U,y+h/2,f*.62,0,TAU);g.fill();g.fillStyle=PAL[S.r].f;g.beginPath();g.arc(x+w+2*U,y+h/2,f*.55,0,TAU);g.fill();pic(face(S.r,S.over?(S.win===0?'sad':'glad'):'',TS(f,32)),x+w+2*U,y+h/2+f*.5,f*.92);
 // the sun creeps along the bar: when it is over, so is the night
 const u=clamp(S.t/S.T,0,1),px=lerp(x+27*U,x+w-27*U,u),late=S.T-S.t<20&&!S.over,r=(7+(late?Math.sin(now*9)*1.5:0))*U;g.strokeStyle='rgba(255,226,150,.55)';g.lineWidth=2*U;g.beginPath();g.moveTo(x+27*U,y-6*U);g.lineTo(px,y-6*U);g.stroke();g.fillStyle=INK;g.beginPath();g.arc(px,y-6*U,r+2*U,0,TAU);g.fill();g.fillStyle=late?'#ffd35e':'#eebf4b';for(let i=0;i<8;i++){const a=i*TAU/8+now*.4;g.fillRect(px+Math.cos(a)*r*1.35-1.5*U,y-6*U+Math.sin(a)*r*1.35-1.5*U,3*U,3*U)}g.beginPath();g.arc(px,y-6*U,r,0,TAU);g.fill()};
let shareA=.2,shareB=.2,tray=null,sel=null,aim=false,flagT=0;
const plate=()=>{const c=chips(),q=S.sd[0],y=HY,x=c.x0;countPop=Math.max(0,countPop-.05);slab(x,y,80*U,HB,{edge:0,c:'#3a3029'});pebble(x+19*U,y+HB*.38,(1.25+countPop*.5)*U);txt(Math.floor(q.f)+'',x+53*U,y+HB*.39,(q.f>=100?24:27)*U,'#fff1dc');txt('+'+incomeOf(S,0).toFixed(1),x+40*U,y+HB*.79,14*U,'#eebf4b');
 for(const b of c.list){const n=S.u.reduce((n,u)=>n+(u.s===0&&u.k===b.k),0),on=sel===b.k;slab(b.x,b.y-(on?5*U:0),b.w,b.h,{c:on?'#fff6d8':n?'#e9dfc8':'#8d8172',edge:on?'#c23b28':0});g.globalAlpha=n?1:.5;showBeast(b.k,'me',b.x+b.w/2,b.y+b.h*.72-(on?5*U:0),Math.min(b.w*.9,46*U));g.globalAlpha=1;{const nx=b.x+b.w-(n>9?14:11)*U,ny=b.y+b.h-12*U-(on?5*U:0);g.font=`800 ${17*U}px ${FONT}`;g.lineJoin='round';g.strokeStyle=on?'#fff6d8':n?'#e9dfc8':'#8d8172';g.lineWidth=5*U;g.textAlign='center';g.textBaseline='middle';g.strokeText(n,nx,ny);txt(n+'',nx,ny,17*U,'#241d1a','center',800)}}
 if(c.tool){const b=c.tool,v=1-clamp(q.tt/TH[q.tool].tool,0,1),ok=q.tt<=0;slab(b.x,b.y-(aim?5*U:0),b.w,b.h,{c:ok?'#ffe3a0':'#8d8172',edge:aim?'#c23b28':ok?'#d9a441':0});g.globalAlpha=ok?1:.45;showSign(q.tool,b.x+b.w/2,b.y+b.h/2-(aim?5*U:0),(ok&&!calm?46+Math.sin(now*5)*1.6:46)*U);g.globalAlpha=1;if(!ok){g.fillStyle='rgba(36,29,26,.5)';g.fillRect(b.x+1,b.y+1,b.w-2,(b.h-2)*(1-v))}}};
const drawTray=()=>{const t=trayOf();if(!t)return;for(const b of t.list){const here=b.k==='here',c=here?0:price(b.k),ok=S.sd[0].f>=c,w=b.w-5*U;slab(b.x+2.5*U,b.y,w,b.h,{c:ok?'#f8f1df':'#b5aa96',edge:here?0:ok?'#c8674a':0});if(here)showSign('flag',b.x+b.w/2,b.y+b.h*.46,Math.min(w,46*U));else{g.globalAlpha=ok?1:.7;if(b.k==='big')showSign('big',b.x+b.w/2,b.y+b.h*.38,Math.min(w*.8,44*U));else showHouse(b.k,'me',0,b.x+b.w/2,b.y+b.h*.66,Math.min(w*.92,56*U));g.globalAlpha=1;const pr=TH[b.k]&&TH[b.k].beats&&TH[b.k].beats[0];if(pr&&S.u.some(u=>u.s&&u.k===pr&&visible(at(S,u)))){g.fillStyle=INK;g.beginPath();g.arc(b.x+b.w-15*U,b.y+13*U,14*U,0,TAU);g.fill();g.fillStyle=PAL[S.r].f;g.beginPath();g.arc(b.x+b.w-15*U,b.y+13*U,12.5*U,0,TAU);g.fill();showBeast(pr,S.r,b.x+b.w-15*U+(calm?0:Math.sin(now*9)*1.2*U),b.y+20*U,21*U,calm?0:Math.floor(now*8)%2)}pebble(b.x+b.w/2-11*U,b.y+b.h-15*U,.68*U);txt(c+'',b.x+b.w/2+9*U,b.y+b.h-14*U,17*U,ok?'#241d1a':'#5b4c3e')}}
 const x=clamp(CX(tray.i),t.x+12*U,t.x+t.w*t.it.length-12*U),up=t.y<CY(tray.i),y=up?t.y+t.h+1:t.y-1,d=up?1:-1;g.fillStyle=INK;g.beginPath();g.moveTo(x-8*U,y);g.lineTo(x+8*U,y);g.lineTo(x,y+d*8*U);g.fill()};
const hand=(x,y,z=1)=>{const p=(now*1.3)%1,d=p<.35?Math.sin(p/.35*Math.PI):0;if(d>0||p<.6){g.globalAlpha=clamp(1-(p-.2)/.4,0,1)*(p>.17?1:0);g.strokeStyle='#fff6d8';g.lineWidth=3.5*U;g.beginPath();g.arc(x,y,(8+Math.max(0,p-.17)*56)*U*z,0,TAU);g.stroke();g.globalAlpha=1}g.save();g.translate(x+(5-d*3)*U,y+(9-d*8)*U);g.rotate(-.35);g.scale(1.25*U*z,1.25*U*z);const h=new Path2D('M-5 0c0-4 7-4 7 0v14l4-1c2-4 7-3 7 1l5-1c3-1 5 1 5 4 0 10-3 19-11 21-9 2-15-1-19-9l-7-12c-2-4 3-7 6-4l3 3z');g.lineWidth=5;g.strokeStyle=INK;g.lineJoin='round';g.stroke(h);g.fillStyle='#fff6e6';g.fill(h);g.restore()};
const pauser=()=>{const z=Math.max(44,42*U),x=W-10*U-z*1.5,y=TOP+4*U+z/2;buttons.push({x:x-z/2,y:y-z/2,w:z,h:z,label:still?'Go on':'Pause',act:()=>{still=!still;tray=null;aim=false;SND.pick()}});slab(x-z/2+3,y-z/2+3,z-6,z-6,{edge:0,c:'#e9dfc8'});g.fillStyle=INK;if(still){g.beginPath();g.moveTo(x-6*U,y-9*U);g.lineTo(x+9*U,y);g.lineTo(x-6*U,y+9*U);g.fill()}else{g.fillRect(x-8*U,y-9*U,5.5*U,18*U);g.fillRect(x+2.5*U,y-9*U,5.5*U,18*U)}};
const speaker=()=>{const z=Math.max(44,42*U),x=W-6*U-z/2,y=TOP+4*U+z/2;slab(x-z/2+3,y-z/2+3,z-6,z-6,{edge:0,c:'#e9dfc8'});g.save();g.translate(x-2*U,y);g.scale(U,U);g.fillStyle=INK;g.beginPath();g.moveTo(-10,-4);g.lineTo(-5,-4);g.lineTo(2,-10);g.lineTo(2,10);g.lineTo(-5,4);g.lineTo(-10,4);g.fill();g.strokeStyle=INK;g.lineWidth=2.6;g.lineCap='round';if(B.mute){g.beginPath();g.moveTo(6,-5);g.lineTo(14,5);g.moveTo(14,-5);g.lineTo(6,5);g.stroke()}else{for(const r of[6,11]){g.beginPath();g.arc(3,0,r,-.8,.8);g.stroke()}}g.restore()};

/* ---------- between nights */
const btn=(x,y,w,h,label,act,o={})=>{buttons.push({x,y,w,h,label,act,main:o.main});if(o.bare)return;const on=pressed===label;slab(x,y+(on?2:0),w,h,{c:o.dim?'#655a4e':o.main?'#c23b28':'#e9dfc8',edge:o.dim?0:o.main?'#eebf4b':'#a5977a'});const c=o.dim?'#efe6d2':o.main?'#fff6e6':INK;if(o.sign){showSign(o.sign,x+(o.text===''?w/2:h*.55),y+h/2,h*.72);if(o.text!=='')fit(o.text||label,x+h*.95,y+h/2+1,o.z||18,w-h*1.1,c,'left')}else fit(o.text||label,x+w/2,y+h/2+1+(on?2:0),o.z||(o.main?22:18),w-18,c)};
const goldTile=(x,y,z=1)=>{g.save();g.translate(x,y);g.scale(z,z);g.fillStyle=INK;g.fillRect(-9,-9,18,18);g.fillStyle='#eebf4b';g.fillRect(-7.5,-7.5,15,15);g.fillStyle='#ffe9a6';g.fillRect(-5.5,-5.5,6,4);g.restore()};
const tickBox=(x,y,ok)=>{g.fillStyle=INK;g.fillRect(x-9,y-9,18,18);g.fillStyle=ok?'#eebf4b':'#cfc2a4';g.fillRect(x-7.5,y-7.5,15,15);if(ok){g.strokeStyle='#8e2f22';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x-4,y);g.lineTo(x-1,y+4);g.lineTo(x+5,y-4);g.stroke()}};
const area=()=>{const w=WIDE?Math.min(W-40,1080):Math.min(W-20,480);return{x:W/2-w/2,w,t:TOP+(WIDE?14:54),b:H-BOT-50}};
const go=(k,from)=>{panel={k,t:now,from:from===undefined?(panel?panel.k:''):from};pageN=k==='street'?NIGHTS[Math.min(21,B.night)][0]:0;pick=k==='box'?B.box[0]:null;askd=null;SND.page()};
// while a night stands still
const stopped=()=>{const u=U0(),two=B.own.length>1,w=Math.min(190,(W-30)/2),y=(OY+Z*NY/2)/u+50,x=two?W/2-w-5:W/2-w/2;btn(x,y,w,50,'Start again',()=>{SND.page();began(Math.max(0,nightI),extra)},{z:18});if(two)btn(x+w+10,y,w,50,'The street',()=>go('street','pause'),{sign:'street',z:17})};
const leave=()=>{const f=panel.from;SND.page();if(f==='pause'){panel=null;still=true;buttons=[];tray=null}else if(f==='after')panel={k:'after',t:-9};else began(Math.max(0,nightI),extra)};
const banner=()=>{const u=U0(),w=Math.min(W-28,340),x=WIDE?clamp((OX+Z*(NX-1))/u-w-4,8,W-w-8):W/2-w/2,y=OY/u+(WIDE?2:Z/u+3),R=RIV[S.r],ds=extra?[]:daresOf(nightI),had=B.dares[nightI]||[];slab(x,y,w,ds.length?122:66,{});ds.forEach((d,i)=>{tickBox(x+22,y+79+i*25,had.includes(d));fit(DARES[d],x+40,y+80+i*25,16,w-52,INK,'left')});pic(face(S.r,'',TS(50,32)),x+38,y+60,52);fit(R.n,x+70,y+23,22,w-82,'#8e2f22','left',800);fit(R.say,x+70,y+45,16,w-82,INK,'left');
 if(B.own.length>1){const big=W>700,sw=big?180:62,mw=Math.min(210,W-sw*2-36),bx=W/2-mw/2-sw-8,by=(HY+HB)/u-54,o=big?{}:{text:''};btn(bx,by,sw,52,'What you bring',()=>go('box'),{sign:'box',z:16,...o});btn(bx+sw+8,by,mw,52,'Start',()=>{waiting=false;SND.go()},{main:1});btn(bx+sw+mw+16,by,sw,52,'The street',()=>go('street'),{sign:'street',z:17,...o})}};
const U0=()=>cv.clientWidth/W;
const CARD={
 after(){const a=area(),r=res,us=r.win,h=a.b-a.t,gap=14,two=WIDE,lw=two?a.w*.42:a.w,rx=two?a.x+lw+22:a.x,rw=two?a.w-lw-22-(H<520?0:0):a.w,t=now-panel.t,sm=h<470;
  // who, and how it ended
  const ph=two?h:Math.min(sm?118:210,h*.3);slab(a.x,a.t,lw,ph,{c:PAL[S.r].f});const fz=two?Math.min(lw*.66,ph*.6):ph*.9;const fx0=two?a.x+lw/2:a.x+lw-fz*.55;g.save();g.beginPath();g.rect(a.x+8,a.t+8,lw-16,ph-16);g.clip();pic(face(S.r,us?'sad':r.draw?'':'glad',TS(fz,32)),fx0,two?a.t+ph*.86:a.t+ph-6,fz);if(us){const z=two?fz*.55:ph*.5;for(let i=0;i<3;i++)showBeast(['goose',B.box[1]&&TH[B.box[1]].an?B.box[1]:'goose','goose'][i],'me',two?a.x+lw*(.2+i*.3):a.x+z*(.5+i*.62),a.t+ph-10-(calm?0:Math.abs(Math.sin(now*4+i*1.3))*10),z)}g.restore();
  const title=us?(r.old?'Take one home':S.dawn?'The sun is up. You have more floor':'The floor is yours'):r.draw?'Exactly even. Nobody gets it':S.dawn?'The sun is up. They have more floor':'They have flattened your home';const tw=two?lw-24:lw-fz-6;if(two){slab(a.x+12,a.t+12,lw-24,52,{edge:0});fit(title,a.x+lw/2,a.t+39,23,lw-44,'#8e2f22')}else{let l=lines(title,sm?19:22,tw,800),tz=sm?19:22;if(l.length===2&&lines(title,18,tw-8,800).length===1){l=[title];tz=18}slab(a.x+10,a.t+10,tw,l.length*26+12,{edge:0});l.forEach((q,i)=>txt(q,a.x+10+tw/2,a.t+30+i*26,tz,'#8e2f22','center',800))}
  let y=two?a.t+(sm?46:54):a.t+ph+gap;const by=a.b-(sm?102:116);
  if(us&&!extra&&!r.old&&daresOf(nightI).length){const ds=daresOf(nightI),bh=ds.length*28+16;slab(rx,y,rw,bh,{edge:0});ds.forEach((d,i)=>{const ok=(B.dares[nightI]||[]).includes(d);tickBox(rx+20,y+22+i*28,ok);fit(DARES[d],rx+38,y+23+i*28,17,rw-98,ok?INK:'#6b5b4b','left');if(r.dares.includes(d)){txt('+1',rx+rw-36,y+23+i*28,17,INK);goldTile(rx+rw-15,y+22+i*28,.8)}});y+=bh+10}
  if(!us){const s=extra?'Another floor, another night. Nobody is counting.':r.draw?'The neighbours have agreed to disagree. Loudly.':`${RIV[S.r].n} ${S.r==='twins'?'have':'has'} been celebrating, and will be ${(B.lost[nightI]||0)>1?'even slower':'a little slower'} tomorrow night.`;const l=lines(s,18,rw-36).length;slab(rx,y,rw,l*24+22,{edge:0});wrap(s,rx+rw/2,y+23,18,rw-36,24,INK);y+=l*24+34;
   const f={};S.b.forEach(b=>{if(b&&b.s&&TH[b.k]&&TH[b.k].an)f[b.k]=1});S.u.forEach(u=>{if(u.s)f[u.k]=1});const ks=Object.keys(f).slice(0,3),ans=ks.map(k=>['goose','dog','fox'].find(j=>TH[j].beats.includes(k))).filter((k,i,q)=>k&&B.own.includes(k)&&q.indexOf(k)===i);if(ans.length&&!extra&&by-y>84){const n=ans.length,hh=Math.min(170,by-y-14),z=Math.min(hh*.72,rw/n*.42);slab(rx,y,rw,hh,{edge:0});ans.forEach((k,i)=>{const x=rx+rw*(i+.5)/n,r=calm?0:Math.sin(now*3)*z*.05;showBeast(k,'me',x-z*.48+r,y+hh/2+z*.38,z,2);showBeast(TH[k].beats[0],S.r,x+z*.52+r*1.5,y+hh/2+z*.38,z*.84,Math.floor(now*7)%2)});y+=hh+10}}
  if(B.offer){const n=B.offer.length,g2=10,room=a.b-y,hh=Math.min(two?300:240,room),w=(rw-g2*(n-1))/n;if(two)y+=(room-hh)/2;B.offer.forEach((k,i)=>{const x=rx+i*(w+g2),T=TH[k],tx=w>220?64:84,p=hh-tx;slab(x,y,w,hh,{c:'#fff6e0'});const z=Math.min(p*.86,w*.7)*(calm?1:1+Math.sin(now*3+i)*.02);showThing(k,'me',x+w/2,y+6+p*.52,z);fit(T.n,x+w/2,y+p+10,20,w-16,'#8e2f22','center',800);wrap(T.say,x+w/2,y+p+31,w>220?15.5:14,w-22,w>220?18:16,INK);btn(x,y,w,hh,T.n,()=>{take(B,k);save();SND.gild();res.got=k;res.gt=now},{bare:1,main:n===1})});return}
  if(r.got){const room=by-y-10,z=Math.min(150,room*.92,rw*.5),u=out(clamp((now-r.gt)/.4,0,1));if(z>40){const T=TH[r.got],hh=Math.min(room,250),yy=y+(room-hh)/2,p=hh>150?hh-70:hh-34,q=Math.min(p*.86,rw*.5);slab(rx,yy,rw,hh,{c:'#fff6e0',edge:'#eebf4b'});showThing(r.got,'me',rx+rw/2,yy+6+p*.52,q*(.6+.4*u));fit(T.n,rx+rw/2,yy+p+12,20,rw-24,'#8e2f22','center',800);if(hh>150)wrap(T.say,rx+rw/2,yy+p+36,15.5,rw-28,18,INK)}}
  else if(us&&!extra&&by-y>70&&!r.old){const m=by-y-12,ww=Math.min(rw,m*1.47);mural(rx+rw/2-ww/2,y,ww,1)}
  if(r.house&&!extra&&!r.got){}
  if(r.end){btn(rx,by,rw,58,'Look at the street',()=>{go('end');SND.win()},{main:1});return}
  btn(rx,by,rw,sm?48:58,us?(B.night>21?'Any floor':'Next night'):extra?'Another floor':'Try again',()=>{SND.page();us?next():began(Math.max(0,nightI),extra)},{main:1});const q=(rw-10)/2;btn(rx,a.b-46,q,46,'What you bring',()=>go('box'),{sign:'box',z:16});btn(rx+q+10,a.b-46,q,46,'The street',()=>go('street'),{sign:'street'})},
 box(){const a=area();if(!WIDE)a.t=TOP+6;const n=slotsOf(B),h=a.b-a.t,dw=WIDE?Math.min(360,a.w*.36):a.w,gw=WIDE?a.w-dw-20:a.w,sm=h<470,cols=!WIDE&&sm?7:5,rows=Math.ceil(THINGS.length/cols),gp=!WIDE&&sm?5:6,dh=WIDE?0:sm?104:128,cw=(gw-gp*(cols-1))/cols,ch=Math.min(WIDE?190:128,(h-46-dh-(WIDE?0:60)-gp*rows)/rows),top=a.t+46;
  slab(a.x,a.t,WIDE?gw:gw-46,38,{edge:0});fit(`You bring ${B.box.length} of ${n}`,a.x+14,a.t+20,19,gw-160,INK,'left');goldTile(a.x+gw-(WIDE?58:104),a.t+19,1);txt(B.gold+'',a.x+gw-(WIDE?28:74),a.t+20,21,INK);
  THINGS.forEach((k,i)=>{const x=a.x+(i%cols)*(cw+gp),y=top+Math.floor(i/cols)*(ch+gp),own=B.own.includes(k),inn=B.box.includes(k)||k==='basin'&&own||B.tool===k;slab(x,y,cw,ch,{c:own?(inn?'#fff6e0':'#cfc2a4'):'#5b5045',edge:pick===k?'#c23b28':0,t:4});g.globalAlpha=own?1:.3;showThing(k,'me',x+cw/2,y+ch*.5,Math.min(cw*.82,ch*.82));g.globalAlpha=1;if(inn)tickBox(x+cw-12,y+12,1);if(B.up.includes(k))goldTile(x+12,y+12,.7);btn(x,y,cw,ch,own?TH[k].n:'Not yet '+(i+1),()=>{pick=k;askd=null;SND.pick()},{bare:1})});
  const dx=WIDE?a.x+gw+20:a.x,dy=WIDE?a.t+46:top+rows*(ch+gp)+2,T=TH[pick],own=B.own.includes(pick),bb=a.b-50,dH=WIDE?bb-58-dy:bb-dy-8;slab(dx,dy,dw,dH,{edge:0});
  const up=B.up.includes(pick),inn=B.box.includes(pick)||B.tool===pick,c=upCost(pick);let ty=dy+20;if(WIDE&&dH>230){const z=Math.min(dH-150,dw*.6);showThing(pick,'me',dx+dw/2,dy+8+z*.55,z);ty=dy+z+30}
  if(own){fit(T.n+(T.c?'  '+T.c:''),dx+14,ty,20,dw-90,'#8e2f22','left',800);if(T.beats){const x=dx+dw-48;showBeast(pick,'me',x,ty+12,32,2);showBeast(T.beats[0],'baker',x+30,ty+12,28)}let q=ty+24;q+=wrap(T.say,dx+14,q,sm?14.5:16,dw-28,sm?17:20,INK,'left');g.fillStyle='#8a5a10';goldTile(dx+22,q+3,.6);wrap(T.up,dx+36,q+3,sm?14.5:16,dw-50,sm?17:20,up?'#8a5a10':'#6b5b4b','left')}
  else wrap('Not yours yet. Win a night, and somebody new may come home with you.',dx+14,ty,16,dw-28,20,INK,'left');
  const pw=46,y1=WIDE?bb-52:bb,xx=WIDE?dx:a.x+pw+8,ww=WIDE?dw:a.w-pw*2-16,hw=(ww-8)/2;if(own&&pick!=='basin')btn(xx,y1,hw,46,T.tool?(inn?'In use':'Use this'):inn?'Leave home':'Bring',()=>{if(toggle(B,pick)){SND.build();save()}else SND.no()},{dim:T.tool?inn:inn?!B.box.some(j=>j!==pick&&TH[j].an):B.box.length>=n,z:17});
  if(own)btn(pick==='basin'?xx:xx+hw+8,y1,pick==='basin'?ww:hw,46,up?'Gilded':askd===pick?'Yes, gild it':'Gild: '+c,()=>{if(up)return;if(B.gold<c){SND.no();return}if(askd!==pick){askd=pick;SND.pick();return}if(gild(B,pick)){askd=null;SND.gild();save()}},{dim:up||B.gold<c,z:17});
  if(WIDE)btn(dx,bb,dw,48,'Close',leave,{main:1,text:'Done'});else{btn(a.x+a.w-pw,bb,pw,46,'Close',leave,{main:1,text:'✓'});btn(a.x,bb,pw,46,'The street',()=>go('street',panel.from),{sign:'street',text:''})}},
 street(){const a=area(),h=a.b-a.t,hs=pageN,H0=HOUSES[hs],ns=NIGHTS.map((n,i)=>i).filter(i=>NIGHTS[i][0]===hs),open=B.night>=ns[0],sm=h<470;const mw=WIDE?Math.min(a.w*.6,(h-0)*1.45):Math.min(a.w,(h-250)*1.47),mh=mw/1.47,mx=WIDE?a.x:W/2-mw/2;mural(mx,WIDE?a.t+(h-mh)/2:a.t,mw,0,hs);
  const x=WIDE?a.x+mw+24:a.x,w=WIDE?a.w-mw-24:a.w,y=WIDE?a.t+(sm?46:54):a.t+mh+14;slab(x,y,w,66,{c:PAL[H0.r].l});pic(face(H0.r,open?'':'nap',TS(50,32)),x+34,y+62,52);fit(open?H0.n:'Not yet',x+66,y+24,20,w-78,'#8e2f22','left',800);fit(open?RIV[H0.r].n+' '+RIV[H0.r].say:'A closed door, and somebody listening behind it',x+66,y+46,15,w-78,INK,'left');
  const yy=y+76,bw=(w-8*(ns.length-1))/ns.length,bh=Math.min(WIDE?190:150,a.b-58-yy);ns.forEach((n,i)=>{const bx=x+i*(bw+8),ok=n<=B.night&&n<22,won=B.won.includes(n),ds=daresOf(n);slab(bx,yy,bw,bh,{c:won?PAL.me.f:ok?'#f3ecda':'#5b5045',edge:n===B.night?'#c23b28':0});txt((n+1)+'',bx+bw/2,yy+bh*.32,26,ok?INK:'#d9cdb2');if(ok)ds.forEach((d,j)=>tickBox(bx+bw/2+(j-.5)*28,yy+bh*.72,(B.dares[n]||[]).includes(d)));if(ok)btn(bx,yy,bw,bh,'Night '+(n+1),()=>{began(n);SND.page()},{bare:1})});
  const by=a.b-46;btn(x,by,56,46,'Page back',()=>{if(pageN>0){pageN--;SND.page()}},{text:'‹',z:28,dim:!pageN});btn(x+64,by,w-128,46,'Close',leave,{main:1,text:'Done'});btn(x+w-56,by,56,46,'Next page',()=>{if(pageN<7){pageN++;SND.page()}},{text:'›',z:28,dim:pageN>6})},
 end(){const a=area(),h=a.b-a.t,t=now-panel.t,mw=Math.min(a.w,(h-(WIDE?182:230))*1.47),mh=mw/1.47,y=a.t+(WIDE?0:Math.max(0,(h-mh-230)/3));B.end=1;mural(W/2-mw/2,y,mw,0,-1,t);const L0=['Somebody laid this street before there were walls in it.','It is one picture. Everybody is there, having supper.','The goose is on the table. The goose was always on the table.'];let yy=y+mh+14;const bw=WIDE?Math.min(a.w,760):a.w,bx=W/2-bw/2,lh=WIDE?24:23,n=L0.reduce((s,l)=>s+lines(l,18,bw-30).length,0);slab(bx,yy,bw,n*lh+18,{edge:0});yy+=20;L0.forEach((l,i)=>{g.globalAlpha=clamp(t-1.4-i*1.5,0,1);yy+=wrap(l,W/2,yy,18,bw-30,lh,INK);g.globalAlpha=1});if(t>1)btn(bx,a.b-52,bw,52,'Any floor',()=>{save();next()},{main:1,text:'Take down the walls'})}};
/* the picture that all the floors make together: 88 x 60 stones, in 22 pieces */
const PIECE=(x,y)=>{if(x>31&&x<56&&y>24&&y<45)return 21;const c=Math.min(6,Math.floor(x/88*7)),r=y<20?0:y<41?1:2;return c*3+r};
const supper=k=>{const G=k.createLinearGradient(0,0,0,34);G.addColorStop(0,'#33295f');G.addColorStop(.55,'#c8674a');G.addColorStop(1,'#eebf4b');k.fillStyle=G;k.fillRect(0,0,88,60);E(k,70,17,6,6,'#fff1b8');P(k,'#7a4a5e',0,30,14,17,27,27,42,15,60,30);P(k,'#5b3a58',40,31,62,19,88,31);P(k,'#8a9a55',0,60,0,31,88,29,88,60);P(k,'#6f8444',0,60,0,46,88,42,88,60);
 // the tree over it all
 P(k,'#5b3a1c',9,48,11,20,15,20,18,48);L(k,'#5b3a1c',2.4,13,24,26,10);L(k,'#5b3a1c',2.4,13,22,3,11);for(const[x,y,r]of[[4,9,7],[13,4,8],[24,6,8],[34,4,6],[20,13,6],[9,14,5]]){E(k,x,y,r,r*.75,'#3d6a34');E(k,x-1,y-1.4,r*.7,r*.4,'#6b9a57')}for(const[x,y]of[[7,12],[18,8],[27,11],[13,9],[33,8],[23,3]])E(k,x,y,1.1,1.2,'#c23b28');
 for(let i=0;i<9;i++){const x=36+i*6,y=7+Math.sin(i/8*Math.PI)*5;E(k,x,y+1,1.3,1.5,i%2?'#eebf4b':'#ffe9a6')}
 const who=[['baker','#f3ecda',SKIN[2],'#fffaf0'],['bath','#1c7f78',SKIN[1],'#d9efe6'],['star','#33295f',SKIN[3],'#5747a0'],['general','#66722b',SKIN[0],'#c9a13a'],['tw','#8b3b86',SKIN[4],INK],['tw','#a06a96',SKIN[4],INK],['garden','#3d7d31',SKIN[2],'#e6be5a'],['widow','#26211f',SKIN[0],'#3b3431'],['emp','#6d3aa0',SKIN[1],'#eebf4b']];
 who.forEach(([,c,sk,hat],i)=>{const x=i<4?5+i*8.9:57+(i-4)*6.7,y=26+(i%2)*1.2;P(k,c,x-4.4,y+13,x-3,y+4,x+3,y+4,x+4.4,y+13);E(k,x,y,2.9,3.3,sk);E(k,x-1.1,y-.2,.6,.6,INK);E(k,x+1.1,y-.2,.6,.6,INK);Q(k,'#8e2f22',.8,x-1.2,y+1.5,x,y+2.6,x+1.2,y+1.5);if(i===2)P(k,hat,x-3.4,y-1.6,x,y-8,x+3.4,y-1.6);else if(i===6){E(k,x,y-2.4,5,1.1,hat);E(k,x,y-3.6,2.6,1.8,hat)}else E(k,x,y-2.6,3.3,1.7,hat)});
 P(k,'#f8f1df',2,38,86,37,88,45,0,46);P(k,'#c23b28',0,46,88,45,88,47,0,48);for(let i=0;i<11;i++)P(k,'#eebf4b',i*8+1,47.6,i*8+5,47.4,i*8+3,50);L(k,'#5b3a1c',2,8,49,6,58);L(k,'#5b3a1c',2,80,48,82,58);
 for(const[x,y,c]of[[8,41,'#c8553d'],[17,42,'#6f9a3e'],[26,41,'#e6be5a'],[63,41,'#8b3b86'],[72,42,'#c8553d'],[80,41,'#e6be5a']]){E(k,x,y+1,3.4,1.2,'#a5977a');E(k,x,y,2.4,1.4,c)}
 k.save();k.translate(34.6,21);k.scale(.82,.82);DRAW.goose(k,{...PAL.me},0);k.restore();E(k,59,39,1.6,1.1,'#d79a4e');
 k.save();k.translate(20,45);k.scale(.56,.56);DRAW.dog(k,PAL.me,0);k.restore();k.save();k.translate(55,45);k.scale(-.56,.56);DRAW.fox(k,{...PAL.me,b:'#d9772f'},0);k.restore();k.save();k.translate(60,47);k.scale(.5,.5);DRAW.tort(k,PAL.garden,0);k.restore()};
let muC=null,muK='';
const mural=(x,y,w,small,hs=-1,t)=>{const ts=TS(w,90),k=[ts,B.won.length,t===undefined?'':Math.min(30,Math.floor(t*12)),B.won.join()].join();if(muK!==k){muK=k;const src=lay('mural',88,60,ts,supper,{line:0,vary:.22});muC=document.createElement('canvas');muC.width=src.width;muC.height=src.height;const c=muC.getContext('2d');c.drawImage(src,0,0);const have=n=>B.won.includes(n)||t!==undefined;for(let j=0;j<60;j++)for(let i=0;i<88;i++){const n=PIECE(i,j),X=(i+1)*ts,Y=(j+1)*ts;if(!have(n)){c.fillStyle='#4b4037';c.fillRect(X,Y,ts+.5,ts+.5);c.fillStyle=shade(noise(i,j,3)>.86?'#8d8172':'#6d6253',i,j,.2);if(noise(i,j,7)>.35)c.fillRect(X+.5,Y+.5,ts-1,ts-1)}}
  const wall=t===undefined?1:clamp(1-(t-.8)/1.6,0,1);if(wall>0){c.fillStyle=INK;c.globalAlpha=wall;for(let j=0;j<60;j++)for(let i=0;i<88;i++){const n=PIECE(i,j),X=(i+1)*ts,Y=(j+1)*ts;if(i<87&&PIECE(i+1,j)!==n)c.fillRect(X+ts-ts*.35,Y,ts*.7,ts);if(j<59&&PIECE(i,j+1)!==n)c.fillRect(X,Y+ts-ts*.35,ts,ts*.7)}c.globalAlpha=1}}
 const h=w*muC.height/muC.width;g.fillStyle=INK;g.fillRect(x-2,y-2,w+4,h+4);g.drawImage(muC,x,y,w,h);if(hs>=0){const n=NIGHTS.map((n,i)=>i).filter(i=>NIGHTS[i][0]===hs),q=w/90;g.strokeStyle='#ffe9a6';g.lineWidth=3;if(hs===7)g.strokeRect(x+q*33,y+q*26,q*24,q*20);else g.strokeRect(x+q*(1+hs*88/7),y+q,q*88/7,q*60)}};

/* ---------- what is going on */
let B=fresh(),S=null,panel=null,waiting=true,still=false,alive=true,raf=0,last=0,speed=1,acc=0,slowN=0,only=0,nightI=0,extra=false,buttons=[],keysKey='',idle=0,after=0,res=null,no=0,told0='',nid=0,pressed='',pick=null,pageN=0,askd=null;
const KEY='own-floor-1',keys=document.getElementById('keys'),snd=document.getElementById('snd'),live=document.getElementById('live'),RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
try{B=mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){B=fresh()}
if(!B.plays&&B.seed===1)B.seed=1+Math.floor(Math.random()*9e5);
const say=t=>{if(t!==told0){told0=t;live.textContent=t}};
const began=(i,x)=>{extra=!!x;nightI=x?-1:i;S=start(setup(B,i,x));S.seedKey=++nid;waiting=true;still=false;panel=null;tray=null;sel=null;aim=false;fx=[];flips=[];dim=[];after=0;idle=0;sweepT=0;acc=0;heat=0;shareA=count(S,0)/(S.C*S.R);shareB=shareA;low={};for(const k in pops)delete pops[k];for(const k in gateY)delete gateY[k];buttons=[];cur=-1;size()};
const next=()=>B.night>21?began(0,true):began(B.night);
const told=()=>panel?`Between nights: ${B.won.length} of 22 floors won.`:`${extra?'Any floor':'Night '+(nightI+1)}, against ${RIV[S.r].n}. Yours ${count(S,0)} patches, theirs ${count(S,1)}. ${Math.floor(S.sd[0].f)} stones, ${S.u.filter(u=>!u.s).length} animals, ${Math.round(S.t)} seconds in.${waiting?' Waiting to start.':''}`;

/* ---------- what the rules say happened */
const heard=()=>{for(const e of S.ev){const x=e.i!==undefined?CX(e.i):e.x!==undefined?PX(e.x,e.y):0,y=e.i!==undefined?CY(e.i):e.x!==undefined?PY(e.x,e.y):0,vis=e.i!==undefined?visible(e.i):e.x!==undefined?visible(at(S,e)):true;if(!vis&&e.s!==0&&!['fell','over','tool'].includes(e.k))continue;switch(e.k){
 case'took':if(e.s===0){SND.took(e.fo);addFx({k:'ring',x,y,r:Z*(e.fo?1:.65),d:.45,c:e.fo?'#eebf4b':'#fff1dc'});if(e.fo){crumbs(x,y,['#c8553d','#eebf4b','#fff1dc','#5f8ca6'],16,Z*.7,.9)}B.seen.took=1}else if(e.was===0)SND.lostF();S.want=S.want.filter(w=>S.own[w.i]===0);break;
 case'order':if(e.s===0){SND.go();flagT=now;addFx({k:'ring',x,y,r:Z*.5,d:.35})}break;
 case'build':pops[e.i]=now;if(e.s===0)SND.build();setTimeout0(.28,()=>crumbs(x,y+Z*.3,['#e9dfc8','#cfc2a4'],8,Z*.5,.45));break;case'big':pops[e.i]=now;if(e.s===0)SND.big();crumbs(x,y,['#eebf4b','#fff1dc'],9,Z*.6);break;
 case'born':if(e.s===0&&S.t-lastBorn>1.2){lastBorn=S.t;SND.born(e.a)}addFx({k:'ring',x,y:y+Z*.2,r:Z*.3,d:.3,c:e.s?PAL[S.r].l:'#fff1dc'});break;
 case'bite':heat=Math.min(1.4,heat+.09);if(S.t-lastBite>.09){lastBite=S.t;SND.bite(e.big)}if(e.big)addFx({k:'crumbs',x,y:y-Z*.08,cs:['#fff6d8','#eebf4b'],d:.32,p:[[-Z*.16,-Z*.08,4,0,0],[Z*.16,-Z*.06,4,1,0],[0,-Z*.16,4,0,0]]});break;
 case'knock':heat=Math.min(1.4,heat+.06);if(S.t-lastBite>.12){lastBite=S.t;SND.knock()}crumbs(x,y-Z*.1,colorsOf(S.b[e.i]?S.b[e.i].s:1-e.s),e.a==='ram'?5:2,Z*.25,.35);break;
 case'shot':addFx({k:'shot',x,y:y-Z*(e.z?.35:.15),tx:PX(e.tx,e.ty),ty:PY(e.tx,e.ty)-Z*.08,b:e.z,d:.22});if(S.t-lastBite>.1){lastBite=S.t;SND.shot()}break;
 case'gone':SND.gone();addFx({k:'gone',a:e.a,s:e.s,x,y,d:.5});crumbs(x,y,colorsOf(e.s),8,Z*.35,.6);break;
 case'fell':SND.fell();crumbs(x,y,[...colorsOf(e.s),'#efe3c8'],e.b==='home'?46:22,Z*(e.b==='home'?1.6:.8),e.b==='home'?1.4:.9);if(!calm)shake=Math.max(shake,e.b==='home'?1:.4);S.want=S.want.filter(w=>w.i!==e.i);if(tray&&tray.i===e.i)tray=null;if(e.b==='home')say(e.s?'Their home is down.':'Your home is down.');break;
 case'tool':{const k=e.a;SND[k]();if(k==='sandal'){addFx({k:'sandal',x,y,d:.75});setTimeout0(.33,()=>{if(!calm)shake=1;crumbs(x,y,['#cfc2a4','#e9dfc8','#8d8172'],20,Z*.9,.7)})}else if(k==='broom')addFx({k:'broom',x,y,d:.7});else if(k==='bucket')addFx({k:'bucket',x,y,d:.7});else if(k==='horn'){for(const u of S.u)if(u.s===e.s)addFx({k:'ring',x:PX(u.x,u.y),y:PY(u.x,u.y),r:Z*.35,d:.5,c:'#eebf4b'})}else if(k==='lunch')addFx({k:'say',s:'Breakfast!',x:W/2,y:e.s?OY+Z:OY+Z*NY-Z,z:26*U,d:1.1});else crumbs(x,y,['#b9b2a4','#8d8172'],14,Z*.6);if(e.s)addFx({k:'say',s:TH[k].n+'!',x:clamp(x,90*U,W-90*U),y:y-Z*.4,z:20*U,d:1,c:PAL[S.r].l});break}
 case'ready':if(e.s===0)SND.ready();break;case'steal':if(e.s===0)SND.steal();addFx({k:'fly',p:1,x,y,tx:e.s?W/2:chips().x0+20*U,ty:e.s?OY:HY+20*U,h:Z*.6,d:.7});break;
 case'steam':SND.steam();break;case'flood':SND.flood();break;case'gates':SND.gates();break;case'crack':SND.crack();addFx({k:'say',s:'crack',x,y:y-Z*.2,z:18*U,d:1});break;case'drop':SND.drop();crumbs(x,y,['#7a6b58','#4e4338','#cfc2a4'],20,Z*.6,.8);if(!calm)shake=.7;if(tray&&tray.i===e.i)tray=null;S.want=S.want.filter(w=>w.i!==e.i);break;case'weed':SND.weed();S.want=S.want.filter(w=>w.i!==e.i);break;
 case'over':S.over=1;after=e.w===0?2.9:2.4;tray=null;aim=false;sweepT=.001;sweepAt=(S.sd[0].homes.concat(S.sd[1].homes)).find(h=>!S.b[h]);if(sweepAt===undefined){sweepAt=S.sd[e.w===1?1:0].homes[0];SND.cock();S.dawn=1;sweepT=0}
  res=settle(B,S,extra?0:nightI,extra);res.a=count(S,0);res.b=count(S,1);res.dawn=!!S.dawn;save();setTimeout0(S.dawn?.9:.25,()=>e.w===0?SND.win():SND.lose());say(e.w===0?'You won the night.':e.w===2?'Nobody has more. Even.':'They won this one.');break}}
 S.ev.length=0};
let lastBite=0,lastBorn=-9,later=[];const setTimeout0=(d,f)=>later.push([now+d,f,S]);

/* ---------- touching it */
const snap=()=>{const w=S&&!panel?JSON.stringify(S):null;return{w,s0:S,res,after,waiting,still,tray:tray&&{...tray},sel,aim,p:panel,B:JSON.stringify(B),pageN,pick,askd,night:nightI,extra}};
const back=(u,soft)=>{if(!u)return;const s=u.p||panel;if(u.w&&S&&!s){const k=S.seedKey,o=JSON.parse(u.w);{const ended=S.over&&!o.over,b=mend(JSON.parse(u.B));o.ev=[];S=o;b.mute=B.mute;B=b;nightI=u.night;extra=u.extra;if(o.seedKey!==k){size();save()}if(ended){after=0;sweepT=0;res=u.res;later=[];save()}}}waiting=u.waiting;tray=u.tray;sel=u.sel;aim=u.aim;if(s&&(u.p!==panel||u.p)){const b=mend(JSON.parse(u.B));b.mute=B.mute;B=b;S=u.w?JSON.parse(u.w):u.s0;S.ev=[];res=u.res;panel=u.p;pageN=u.pageN;pick=u.pick;askd=u.askd;nightI=u.night;extra=u.extra;save();size()}fx=[];if(!panel&&!waiting&&!soft)still=true};
// a touch the feed took. One held for long in a running night did its work long ago: the night only stands still
const taken=()=>{const d=down;down=null;pressed='';if(!d)return;if(!d.u.p&&!d.u.waiting&&performance.now()-d.t>1200||d.off===1&&!d.u.p&&!d.u.waiting){if(!panel&&!waiting)still=true}else if(!d.off)back(d.u)};
const inside=(b,x,y)=>b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
const wants=(i,k)=>{if(S.sd[0].f>=price(k)&&build(S,0,i,k)){S.want=S.want.filter(w=>w.i!==i);B.seen[k==='big'?'big':'built']=1;return}const w=S.want.find(w=>w.i===i&&w.k===k);S.want=S.want.filter(w=>w.i!==i);if(!w){S.want.push({i,k});SND.want()}else SND.no()};
const press=(x,y)=>{idle=0;wake();if(panel){const b=buttons.slice().reverse().find(b=>inside(b,x,y));if(b){pressed=b.label;b.act()}return}
 if(S.over)return;const pb=!waiting&&buttons.find(b=>inside(b,x,y));if(pb){pb.act();return}if(still){still=false;return}
 if(waiting){const b=buttons.find(b=>inside(b,x,y));if(b){b.act();return}waiting=false}
 const t=trayOf(),h=t&&t.list.find(b=>inside(b,x,y));if(h){const i=tray.i;tray=null;if(h.k==='here')order(S,0,i,sel);else wants(i,h.k);return}
 const c=chips();for(const b of c.list)if(inside(b,x,y)){tray=null;aim=false;if(sel!==b.k&&!S.u.some(u=>!u.s&&u.k===b.k)){SND.no();return}sel=sel===b.k?null:b.k;SND.pick();B.seen.chip=1;return}
 if(inside(c.tool,x,y)){tray=null;if(S.sd[0].tt>0){SND.no();return}aim=!aim;SND.pick();return}
 const i=cellAt(x,y);if(i<0){tray=null;aim=false;return}if(S.hole[i]){SND.no();tray=null;return}
 if(aim){if(useTool(S,0,i)){aim=false;B.seen.tool=1}else SND.no();return}
 if(S.own[i]===0){const hot=S.u.some(u=>u.s&&at(S,u)===i)&&(!tray||tray.i!==i);if(hot){tray=null;order(S,0,i,sel)}else if(tray&&tray.i===i)tray=null;else{tray={i};SND.pick()}return}
 tray=null;order(S,0,i,sel)};
let down=null;
const onDown=e=>{if(!alive||down||e.button>0)return;down={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),m:e.pointerType==='mouse',u:snap()};press(e.clientX,e.clientY)};
const onMove=e=>{if(!down||e.pointerId!==down.id)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(!down.m&&!down.off&&performance.now()-down.t<250&&Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)*1.3){back(down.u,1);down.off=1;return}
 if(!down.off&&panel&&panel===down.u.p&&Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5){down.off=1;const b=buttons.find(b=>b.label===(dx<0?'Next page':'Page back'));if(b)b.act()}};
const onUp=e=>{if(down&&e.pointerId===down.id){down=null;pressed=''}},onCancel=e=>{if(down&&e.pointerId===down.id)taken()};
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(q){}onDown(e)});addEventListener('pointermove',onMove);addEventListener('pointerup',onUp);addEventListener('pointercancel',onCancel);
const setMute=v=>{B.mute=v?1:0;save();if(v){if(AC)try{AC.suspend()}catch(e){}}else wake();snd.setAttribute('aria-pressed',v?'false':'true')};
snd.addEventListener('click',()=>{setMute(!B.mute);if(!B.mute)SND.pick()});
let cur=-1;
addEventListener('keydown',e=>{if(!alive||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(k==='m'||k==='M'){setMute(!B.mute);return}if(e.target!==cv&&e.target!==document.body)return;
 if(panel){if(k==='Enter'||k===' '){const b=buttons.filter(b=>b.main).pop();if(b&&!e.repeat)b.act();e.preventDefault()}else if(k==='Escape'){const b=buttons.find(b=>b.label==='Close');if(b)b.act()}else if(k==='ArrowRight'||k==='ArrowLeft'){const b=buttons.find(b=>b.label===(k==='ArrowRight'?'Next page':'Page back'));if(b)b.act();e.preventDefault()}return}
 const mv={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(mv){if(cur<0)cur=S.sd[0].homes[0];const j=cellAt(CX(cur)+mv[0]*Z,CY(cur)+mv[1]*Z);if(j>=0)cur=j;e.preventDefault();return}
 if((k==='Enter'||k===' ')&&!e.repeat){e.preventDefault();if(cur<0)cur=S.sd[0].homes[0];press(CX(cur),CY(cur));return}
 if(k==='p'||k==='P'||k==='Escape'){if(k==='Escape'&&(tray||aim||sel)){tray=null;aim=false;sel=null}else if(!waiting&&!S.over){still=!still;tray=null;aim=false}}else if(k>='1'&&k<='9'){const n=+k-1,t=trayOf(),c=chips(),b=t?t.list[n]:c.list[n];if(b)press(b.x+b.w/2,b.y+b.h/2)}else if(k==='t'||k==='T'){const b=chips().tool;if(b)press(b.x+b.w/2,b.y+b.h/2)}});

/* ---------- a drawn hand, once for each new thing */
let hintNow=null;
const hint=()=>{if(S.over||still||panel)return null;const q=S.sd[0],N=S.own.length,t=trayOf(),wait=idle>(waiting&&nightI===0?.7:nightI===0?1.6:2.4);if(!wait)return null;
 if(t){const own=t.list.filter(b=>b.k!=='here');if(nightI<3&&(!B.seen.built||nightI===0)&&own.length)return[own[0].x+own[0].w/2,own[0].y+own[0].h*.45];return null}
 if(nightI===0){const w0=ways(S,q.homes[0]),fs=S.fo.map((f,i)=>f&&S.own[i]!==0?i:-1).filter(i=>i>=0).sort((a,b)=>w0[a]-w0[b]),f=fs.length?fs[0]:-1,hs=S.b.filter(b=>b&&!b.s&&b.k!=='home').length;if(f>=0&&w0[f]<2)return S.sd[0].flag['*']===f&&S.t<6?null:[CX(f),CY(f)];if(hs<(S.t>22?2:1)&&!S.want.length){const i=near(S,q.homes[0]).find(i=>S.own[i]===0&&!S.b[i]&&!S.fo[i]);if(i!==undefined&&q.f>=35)return[CX(i),CY(i)]}
  const mine=S.u.filter(u=>!u.s).length;if(idle>4){if(mine>4||S.t>45){const h=S.sd[1].homes[0];if(S.sd[0].flag['*']!==h)return[CX(h),CY(h)]}else{let b=-1,bd=99;const w=ways(S,q.homes[0]);for(let i=0;i<N;i++)if(S.own[i]<0&&!S.hole[i]&&w[i]<bd){bd=w[i];b=i}if(b>=0&&S.sd[0].flag['*']!==b)return[CX(b),CY(b)]}}return null}
 if(waiting){const f=S.fo.findIndex((f,i)=>f&&S.own[i]<0&&ways(S,q.homes[0])[i]<3);return idle>3&&f>=0&&nightI<3?[CX(f),CY(f)]:null}
 if(q.box.includes('basin')&&!B.seen.basin&&q.f>=30){const i=S.fo.findIndex((f,i)=>f&&S.own[i]===0&&!S.b[i]);if(i>=0)return[CX(i),CY(i)]}
 if(q.tool&&!B.seen.tool&&q.tt<=0){if(!aim){const b=chips().tool;if(S.u.filter(u=>u.s).length>2)return[b.x+b.w/2,b.y+b.h*.4]}else{let b=-1,n=0;for(let i=0;i<N;i++){const k=S.u.filter(u=>u.s&&at(S,u)===i).length+(S.b[i]&&S.b[i].s?1:0);if(k>n){n=k;b=i}}if(b>=0)return[CX(b),CY(b)]}}
 return null};

/* ---------- the clock */
const tick=dt=>{now+=dt;for(const l of later.slice())if(now>=l[0]){later.splice(later.indexOf(l),1);if(l[2]===S)l[1]()}idle+=dt;heat=Math.max(0,heat-dt*.35);shake=Math.max(0,shake-dt*2.6);if(panel||!S)return;if(sweepT)sweepT+=dt;
 if(S.over){if(S.ev.length)heard();after-=dt;if(after<=0){panel={k:'after',t:now};still=false;buttons=[]}return}
 if(waiting||still)return;acc+=dt;let n=0;while(acc>=DT&&n++<8){acc-=DT;step(S);for(const w of S.want)if(S.sd[0].f>=price(w.k)){const q=w.k==='basin'||w.k==='big';if(build(S,0,w.i,w.k)){B.seen[w.k==='basin'?'basin':'built']=1;S.want=S.want.filter(v=>v!==w)}else if(S.own[w.i]!==0||q&&S.b[w.i]&&S.b[w.i].big)S.want=S.want.filter(v=>v!==w);break}if(S.b.some((b,i)=>b&&b.s===0&&b.k==='basin'))B.seen.basin=1;heard();if(S.over)break}if(acc>.2)acc=0;
 if(sel&&!S.u.some(u=>!u.s&&u.k===sel))sel=null;
 if(tray&&(S.own[tray.i]!==0||S.hole[tray.i]))tray=null};
const draw=()=>{if(!S)return;g.save();buttons=[];bake();if(shake>0&&!calm)g.translate(Math.sin(now*63)*shake*5*U,Math.cos(now*57)*shake*5*U);g.drawImage(bgC,0,0,W,H);
 if(panel){g.fillStyle='rgba(22,16,14,.8)';g.fillRect(-9,-9,W+18,H+18);scaled(CARD[panel.k])}
 else{board();sky();sunBar();if(!waiting&&!S.over)pauser();if(!waiting||nightI===0&&!extra||B.own.length<2)plate();if(!still)drawTray();if(aim){g.globalAlpha=.9;const n=S.C*S.R;for(let i=0;i<n;i++)if(canTool(S,0,i)&&(S.b[i]&&S.b[i].s||S.u.some(u=>u.s&&at(S,u)===i)||S.sd[0].tool==='cement'))lit(i,'#eebf4b',.5+.3*Math.sin(now*7));g.globalAlpha=1}if(cur>=0)lit(cur,'#fff',.8);if(waiting&&(nightI>0||extra))scaled(banner);hintNow=hint();if(hintNow)hand(...hintNow);
  if(still){g.fillStyle='rgba(22,16,14,.35)';g.fillRect(0,0,W,H);slab(W/2-34*U,OY+Z*NY/2-34*U,68*U,68*U,{});showSign('play',W/2+2*U,OY+Z*NY/2,46*U);scaled(stopped)}
  if(S.over&&sweepT===0&&!calm){const u=clamp(1-after/2.6,0,1);g.fillStyle=`rgba(255,236,190,${.55*Math.sin(Math.PI*clamp(u*1.6,0,1))})`;g.fillRect(0,0,W,H)}}
 speaker();g.restore();syncKeys()};
const scaled=fn=>{const k=[W,H,TOP,BOT],n=buttons.length,u=U,z=Math.max(1,U);W/=z;H/=z;TOP/=z;BOT/=z;g.save();g.scale(z,z);U=1;DP*=z;fn();DP/=z;U=u;g.restore();[W,H,TOP,BOT]=k;for(const b of buttons.slice(n)){b.x*=z;b.y*=z;b.w*=z;b.h*=z}};
// real buttons lie over the painted ones, for keyboards and screen readers. They let a finger through to the picture
const syncKeys=()=>{const k=buttons.map(b=>[b.label,Math.round(b.x),Math.round(b.y),Math.round(b.w),Math.round(b.h)].join()).join('|');if(k===keysKey)return;keysKey=k;const f=document.activeElement&&keys.contains(document.activeElement)?document.activeElement.textContent:null;keys.textContent='';for(const b of buttons){const e=document.createElement('button');e.textContent=b.label;const q=e.style;q.left=b.x+'px';q.top=b.y+'px';q.width=b.w+'px';q.height=b.h+'px';q.pointerEvents='none';e.addEventListener('click',()=>{const c=buttons.find(c=>c.label===b.label);if(c){wake();c.act()}});keys.appendChild(e);if(b.label===f)e.focus()}};
const loop=t=>{if(!alive)return;raf=requestAnimationFrame(loop);if(only)return;const dt=Math.min(.05,(t-last)/1000||0);if(last&&t-last>34&&t-last<200)slowN++;else slowN=Math.max(0,slowN-1);if(slowN>50&&lowres>.6){lowres=lowres>.8?.75:.6;slowN=0;size()}last=t;tick(dt*speed);draw();music()};
const pause=()=>{if(!alive)return;alive=false;cancelAnimationFrame(raf);taken();if(S&&!panel&&!waiting&&!S.over)still=true;save();if(AC)try{AC.suspend()}catch(e){}};
const resume=()=>{if(alive)return;alive=true;last=0;if(AC&&!B.mute)try{AC.resume()}catch(e){}raf=requestAnimationFrame(loop)};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',()=>{save()});addEventListener('resize',size);
const setCalm=()=>{calm=!!(RM&&RM.matches)};setCalm();if(RM&&RM.addEventListener)RM.addEventListener('change',setCalm);
if(B.offer){began(Math.max(0,B.night-1));res={win:true,gold:0,dares:[],a:0,b:0,old:1};panel={k:'after',t:-9}}else next();
if(document.hidden)alive=false;else raf=requestAnimationFrame(loop);


/* own.js */
// Mind Your Own Floor: what the feed needs to know (see shared/page.js).
let kept=null,nth=0,me=null;
/* a floor some way into its night, with both sides busy. The neighbour is a little sleepy, and the one who plays for us is not: it uses the game's own player */
const floor=()=>{began([4,16,5,7,13,15,3][nth++%7]);waiting=false;S.brain.sk*=.6;me={sk:.95,hab:'even',t:0};while(S.t<22&&!S.over){think(S,0,me);step(S)}S.ev.length=0;shareA=count(S,0)/(S.C*S.R);shareB=count(S,1)/(S.C*S.R)};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // taps only: a flick anywhere changes games at any moment, and takes back what its touch began
 rest:()=>panel?48:0,
 tell:told,
 show:{
  start(){kept={B,S,nightI,extra,waiting,still,panel,res,after};const b=fresh();b.mute=B.mute;b.seed=1+Math.floor(Math.random()*9e5);b.night=16;b.plays=1;b.own=['goose','dog','fox','hare','basin','statue','sandal'];b.box=['goose','dog','fox','hare'];b.tool='sandal';for(const k of ['took','built','basin','big','chip','tool'])b.seen[k]=1;B=b;nth=0;floor()},
  // a won floor is swept clean first, then the next one begins
  step(){if(panel||S.over&&(S.win!==0||after<.4)){floor();return}still=waiting=false;idle=0;if(!S.over)think(S,0,me)},
  // everybody is where the game opened. Somebody new has a small quiet floor that starts at once, with the drawn hand to show the first tap
  end(){const k=kept;kept=me=null;({B,S,nightI,extra,waiting,still,panel,res,after}=k);tray=sel=null;aim=false;fx=[];flips=[];dim=[];later=[];buttons=[];low={};for(const o of [pops,gateY])for(const i in o)delete o[i];sweepT=acc=heat=shake=idle=0;shareA=count(S,0)/(S.C*S.R);shareB=count(S,1)/(S.C*S.R);size();
   if(waiting&&!panel&&!extra&&nightI===0&&!B.won.length){waiting=false;idle=1.5}}
 }
});

})();
