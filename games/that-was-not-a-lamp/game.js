/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM */
// The rules. No page access here: seeded chance, fixed steps, runs alone in Node.
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// what things are: [type, width, height, name, the same on both sides?]   S stands on something, F on the floor, W hangs on the wall, C from the ceiling
const K={
teapot:['S',56,42,'teapot'],cup:['S',30,22,'cup'],clock:['S',42,48,'clock',1],candle:['S',26,52,'candlestick',1],vase:['S',34,54,'vase',1],bust:['S',40,58,'bust'],
bottle:['S',20,54,'bottle',1],jar:['S',32,40,'jar',1],cheese:['S',50,32,'cheese'],pie:['S',52,28,'pie',1],bread:['S',54,30,'loaf',1],cake:['S',46,44,'cake',1],scales:['S',54,48,'scales',1],
bowl:['S',54,34,'fruit bowl',1],tureen:['S',62,44,'soup pot',1],phone:['S',46,42,'telephone',1],hat:['S',50,28,'hat',1],box:['S',42,32,'box',1],books:['S',46,34,'books',1],
duck:['S',46,42,'duck'],drum:['S',42,34,'drum',1],top:['S',36,44,'spinning top',1],blocks:['S',50,48,'blocks',1],train:['S',66,42,'train'],bear:['S',46,58,'bear',1],jack:['S',36,60,'jack-in-the-box',1],
globe:['S',46,60,'globe'],typer:['S',58,42,'typewriter',1],inkpot:['S',34,46,'inkpot'],glassh:['S',30,48,'hourglass',1],boat:['S',62,62,'boat'],camera:['S',42,40,'camera',1],
cactus:['S',36,54,'cactus',1],can:['S',62,44,'watering can'],flower:['S',36,64,'flower',1],lantern:['S',34,54,'lantern',1],snow:['S',38,44,'snow globe',1],gram:['S',62,72,'gramophone'],
lamp:['S',44,62,'lamp',1],
chair:['F',56,92,'chair',1],stool:['F',52,42,'footstool',1],wool:['F',56,42,'wool basket',1],fern:['F',70,88,'fern',1],standl:['F',52,136,'standing lamp',1],stand:['F',56,142,'coat stand',1],umbs:['F',38,78,'umbrella stand',1],boots:['F',52,46,'boots',1],
sack:['F',62,66,'sack',1],barrel:['F',60,72,'barrel',1],horse:['F',92,84,'rocking horse'],dollh:['F',78,92,'dollhouse',1],scope:['F',76,104,'telescope'],bin:['F',42,46,'paper bin',1],
tree:['F',70,120,'orange tree',1],barrow:['F',96,60,'wheelbarrow'],trunk:['F',90,60,'trunk',1],form:['F',52,124,'dress form',1],wheel:['F',84,96,'spinning wheel'],suitc:['F',66,50,'suitcase',1],
pic:['W',62,54,'picture',1],oval:['W',46,58,'oval picture',1],portrait:['W',104,78,'family portrait',1],fish:['W',74,38,'fish'],map:['W',84,60,'map',1],plate:['W',42,42,'plate',1],coat:['W',50,92,'coat',1],pan:['W',34,64,'frying pan',1],ham:['W',36,66,'ham',1],garlic:['W',26,60,'garlic',1],kite:['W',56,84,'kite',1],bell:['W',34,46,'bell',1],horns:['W',72,46,'antlers',1],net:['W',40,96,'butterfly net',1],
cage:['C',50,74,'birdcage',1],mobile:['C',76,64,'mobile',1],chand:['C',112,66,'chandelier',1],basket:['C',58,66,'hanging basket',1]};
// items: [kind, x, y (its foot, or its top when it hangs), size, from which level of the room]
// free: empty places [type,x,y]; folk: where people sit or stand; guests: what it likes to be here
const ROOMS=[
{id:'parlor',n:'The parlor',trick:'look',items:[['portrait',118,62,1.05],['clock',112,212,1],['candle',66,212,1],['vase',186,212,1],['pic',338,74,1],['teapot',300,304,1],['cup',366,304,1.05],['fern',228,350,.95],['stool',146,452,1.05],['wool',262,424,1],['books',328,446,1.15,2],['oval',250,70,.85,3]],
 free:[['S',149,212],['F',205,404],['F',366,446],['W',192,96],['S',340,304]],guests:['lamp','teapot','vase','stool','cup','clock','standl','umbs','pic'],folk:[['gran',62,424]]},
{id:'dining',n:'The dining room',trick:'guest',items:[['chand',200,36,1],['pic',66,84,1.05],['plate',318,82,1],['plate',364,104,.9],['tureen',200,318,1],['bottle',258,316,1],['candle',142,316,1],['bread',94,322,.95],['cup',304,322,1],['chair',62,428,1.05],['chair',148,446,1.1],['chair',254,446,1.1],['chair',340,428,1.05],['bowl',344,214,1,2],['oval',130,92,.95,3]],
 free:[['F',200,452],['S',320,214],['S',170,320],['W',262,96],['S',230,318],['S',376,214]],guests:['chair','cup','bottle','candle','teapot','plate','lamp','tureen'],folk:[['pa',46,330]]},
{id:'hall',n:'The mirror hall',trick:'glass',mirror:[116,66,168,142,212],items:[['vase',142,256,1],['phone',200,256,1.05],['candle',252,256,1],['stand',42,392,1.12],['umbs',352,408,1.05],['boots',118,440,1.05],['pic',350,78,.95],['bell',62,72,.95],['bust',314,256,.95],['chair',290,444,1.05],['hat',98,256,.95,2],['oval',352,172,.9,3]],
 free:[['F',204,434],['S',228,256],['S',170,256],['F',372,456],['W',82,150],['F',38,458]],guests:['vase','umbs','hat','boots','lamp','candle','chair','stand'],folk:[['girl',206,400]]},
{id:'pantry',n:'The pantry',trick:'fed',items:[['jar',54,142,1],['jar',98,142,1.05],['bottle',138,142,1],['cheese',262,142,1],['pie',326,142,1],['bread',66,226,1],['cake',130,226,1],['scales',264,226,1],['jar',334,226,1.1],['ham',192,48,1],['pan',226,54,.9],['garlic',160,52,.95],['sack',62,420,1.1],['barrel',338,414,1.08],['bowl',330,340,.95,2],['bottle',368,142,1,3]],
 free:[['S',174,142],['S',180,226],['F',250,430],['F',140,440],['S',98,226],['S',300,226]],guests:['jar','cheese','pie','bottle','barrel','sack','teapot','cake','lamp'],folk:[['ma',204,406]]},
{id:'nursery',n:'The nursery',trick:'beat',items:[['mobile',216,40,1.05],['kite',56,60,.95],['pic',338,74,.95],['duck',56,254,1],['jack',176,254,.95],['bear',318,260,1],['drum',274,260,1],['horse',88,430,1.08],['dollh',330,420,1.05],['train',176,438,1.05],['top',262,440,1],['blocks',314,474,1],['books',368,260,.8,2],['plate',138,92,.9,3]],
 free:[['F',176,380],['S',116,254],['W',286,96],['F',36,470],['F',368,472]],guests:['duck','bear','drum','top','jack','train','lamp','stool','blocks','pic','oval'],folk:[['girl',238,368]]},
{id:'study',n:'The study',trick:'creep',items:[['map',200,66,1.1],['fish',72,76,1],['horns',334,60,.98],['globe',130,292,1],['typer',204,292,1],['inkpot',288,292,1],['books',56,176,1],['glassh',130,176,1],['bust',330,176,.9],['camera',368,176,.9],['scope',62,420,1.05],['bin',290,434,1.05],['stool',150,448,1.05],['suitc',352,446,1,2],['clock',290,176,.85,3]],
 free:[['F',222,440],['S',95,176],['S',167,292],['F',352,398],['W',134,84],['S',250,292]],guests:['globe','inkpot','books','bin','stool','lamp','glassh','clock','suitc','pic','oval'],folk:[['pa',352,380]]},
{id:'glass',n:'The glasshouse',trick:'grow',items:[['cage',90,38,1.05],['basket',312,38,1],['cactus',52,238,1],['flower',104,238,1],['can',162,238,.95],['flower',250,238,1.05],['cactus',300,238,.92],['lantern',350,238,1],['tree',62,416,1.05],['fern',332,416,1.12],['barrow',204,438,1.05],['net',202,64,.95],['boots',120,456,.95,2],['stool',284,460,.95,3]],
 free:[['S',78,238],['S',206,238],['S',276,238],['F',140,400],['F',258,400],['W',150,120]],guests:['flower','cactus','can','lantern','fern','stool','lamp','tree','plate','oval'],folk:[['gran',206,374]]},
{id:'attic',n:'The attic',trick:'flash',items:[['trunk',84,420,1.1],['form',336,404,1.08],['gram',146,312,.95],['boat',242,312,1],['wheel',212,440,1.02],['snow',94,312,.95],['camera',292,312,1],['kite',88,96,.9],['bell',268,84,1],['suitc',326,456,1],['box',42,312,.95],['horse',112,474,.8,2],['lantern',344,312,.9,3]],
 free:[['S',194,312],['S',268,312],['S',118,312],['F',274,410],['F',156,400],['W',154,108]],guests:['box','suitc','snow','bell','lamp','trunk','lantern','bust','hat'],folk:[]}];
const WAYS=['mark','extra','turn','size','wrong','move','none','trick'];
const OPENS=[0,0,1,2,3,5,7,99];// night on which each plain way is first used
const NEED=[0,0,16,42,74,110,152,198],LASTNEED=248;// catches that open each room, and the last evening
const LMAX=4,LOOK=[2.6,1.5],DARK=.72;
const FIND=10,FINDMAX=12;// a keepsake: 1 in 10, and never later than the 12th catch
const SHADES=[['Plain shade','Nothing special. Honest.',0],['Reading shade','Hold, and it lifts higher: a much closer look.',7],['Bell shade','Its bell leans to the side where something is off.',15],['Patched shade','One mistake in each room costs nothing.',24],['Long wick','Six flames, but no help from the dog.',34],['Firefly shade','Four right in a row give back two flames.',46]];
const MARKS=['ears','feet','tail','eyes','arms','whisk'];
// on a wide window the rooms are wider: everything stands further from the middle
let WX=1;const U=x=>200+(x-200)*WX,ROOMS0=ROOMS.map(R=>({items:R.items,free:R.free,folk:R.folk,mirror:R.mirror}));
function setWide(k){WX=k;ROOMS.forEach((R,i)=>{const o=ROOMS0[i],f=a=>{a=a.slice();a[1]=U(a[1]);return a};R.items=o.items.map(f);R.free=o.free.map(f);R.folk=o.folk.map(f);if(o.mirror)R.mirror=[U(o.mirror[0]),o.mirror[1],o.mirror[2]*k,o.mirror[3],o.mirror[4]]})}
const zoneX=x=>x<U(140)?0:x<U(262)?1:2,zoneY=(k,y,s)=>{const c=midY(k,y,s);return c<235?0:1};
const hang=k=>K[k][0]==='W'||K[k][0]==='C';
const midY=(k,y,s)=>k in K?(hang(k)?y+K[k][2]*s/2:y-K[k][2]*s/2):y;
function fresh(seed=1){return{v:1,seed,night:0,bond:0,ww:WAYS.map(()=>1),zx:[1,1,1],zy:[1,1],tw:WAYS.map(()=>0),book:ROOMS.map(()=>Array(8).fill(0)),finds:[],dry:0,shade:0,seen:[1,1,0,0,0,0,0,0],been:Array(8).fill(0),met:[],drawn:0,fin:0,caught:0,wrong:0,holds:0,torn:0,hide:{n:0,best:0,mem:{},zx:[1,1,1],ate:0}}}
const openRooms=m=>NEED.filter(n=>m.bond>=n).length;
const lvl=(m,r)=>m.been[r]<2?1:m.been[r]<4?2:3;
const booked=m=>m.book.reduce((a,b)=>a+b.filter(Boolean).length,0);
const shadeOpen=(m,i)=>booked(m)>=SHADES[i][2];
const allowed=(m,r)=>WAYS.filter((w,i)=>i<7?m.night>=OPENS[i]:(r<2?m.night>=1:1));
const base=(r,l)=>ROOMS[r].items.filter(i=>(i[4]||1)<=l).map((i,n)=>({id:n,k:i[0],x:i[1],y:i[2],s:i[3]}));
// a new thing must not hide behind another, nor hide one
const clear=(items,k,x,y,s,not)=>{const[,w,h]=K[k],a=[x-w*s/2,midY(k,y,s)-h*s/2,w*s,h*s];return a[0]>=U(0)&&a[0]+a[2]<=U(400)&&items.every(i=>{if(i.id===not)return true;const[,p,q]=K[i.k],b=[i.x-p*i.s/2,midY(i.k,i.y,i.s)-q*i.s/2,p*i.s,q*i.s],o=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));return o<.27*Math.min(a[2]*a[3],b[2]*b[3])})};
// Everything it could do in this room now
function options(m,r,items,only){const R=ROOMS[r],o=[],ways=only||allowed(m,r),ms=Math.max(.9,1.2-m.night*.018);
 const put=(way,i,c)=>o.push({way,i,...c});
 for(const it of items){if(it.me)continue;const[t,w,h,,sym]=K[it.k];
  if(ways.includes('mark'))for(const mk of MARKS){if(mk==='tail'&&w<28)continue;if(it.k==='portrait'&&mk!=='feet'&&mk!=='tail')continue;put('mark',it.id,{mark:mk,ms})}
  if(ways.includes('turn')&&it.k!=='portrait'){if(t!=='C')put('turn',it.id,{rot:1});if(!sym)put('turn',it.id,{flip:1})}
  if(ways.includes('size')&&it.k!=='portrait'&&it.k!=='chand'){put('size',it.id,{sc:1.5});if(Math.min(w,h)*it.s>38)put('size',it.id,{sc:.55})}
  if(ways.includes('wrong')&&it.k!=='portrait')for(const g of R.guests)if(K[g][0]===t&&g!==it.k&&!(g==='chair'&&r===1))put('wrong',it.id,{k:g});
  if(ways.includes('move')&&it.k!=='portrait')R.free.forEach((f,n)=>{if(f[0]===t&&w*it.s<72&&clear(items,it.k,f[1],f[2],it.s,it.id)&&Math.abs(f[1]-it.x)+Math.abs(f[2]-it.y)>70)put('move',it.id,{x:f[1],y:f[2]})});
  if(ways.includes('none')&&w*it.s>=30)put('none',it.id,{});
  if(ways.includes('trick')){const T=R.trick;
   if(T==='look'&&(it.k==='portrait'||it.k==='pic'||it.k==='oval'))put('trick',it.id,{look:1});
   if(T==='glass'&&it.y===256&&it.x>U(120)&&it.x<U(280))for(const g of ['bear','duck','cactus','hat'])if(g!==it.k)put('trick',it.id,{glass:g});
   if(T==='fed'&&t==='S'&&w>=32)put('trick',it.id,{fed:1});
   if(T==='beat'&&t!=='W')put('trick',it.id,{beat:1});
   if(T==='creep'&&(t==='S'||t==='F'))put('trick',it.id,{creep:1});
   if(T==='grow'&&t!=='C'&&t!=='W')put('trick',it.id,{grow:1});
   if(T==='flash'&&t!=='W')put('trick',it.id,{flash:1})}}
 if(ways.includes('extra'))R.free.forEach(f=>{for(const g of R.guests)if(K[g][0]===f[0]&&!(r===1&&g==='chair')&&clear(items,g,f[1],f[2],1,-1))put('extra',-1,{k:g,x:f[1],y:f[2]})});
 if(ways.includes('trick')&&R.trick==='guest'){put('trick',-1,{k:'chair',x:200,y:450,s:1.1});put('trick',-1,{k:'plate',x:U(262),y:92});}
 return o}
const where=(c,items)=>{const it=items.find(i=>i.id===c.i);return[c.x??it.x,c.y??it.y,c.k||it.k,c.s??it?.s??1]};
function choose(s,items,only){const{m,r,rand}=s,o=options(m,r,items,only),by={};
 for(const c of o){const[x,y,k,z]=where(c,items),key=c.way;c.zx=zoneX(x);c.zy=zoneY(k,y,z);c.w=m.zx[c.zx]**1.5*m.zy[c.zy]**1.5*(s.last.includes(k+Math.round(x))?.05:1);(by[key]=by[key]||[]).push(c)}
 // how it does it first, then where: a way with many choices is not chosen more often for that
 const ways=Object.keys(by),ww=ways.map(w=>{const i=WAYS.indexOf(w),mean=by[w].reduce((a,c)=>a+c.w,0)/by[w].length;return m.ww[i]**1.6*mean*(m.book[r][i]?1:1.7)*(s.lastWay===w?.35:1)*(w==='mark'?(m.night<2?2.2:1.2):1)*(w==='trick'?1.5:1)});
 const pick=(a,w)=>{let t=rand()*w.reduce((x,y)=>x+y,0);for(let i=0;i<a.length;i++)if((t-=w[i])<=0)return a[i];return a[a.length-1]};
 const l=by[pick(ways,ww)];return pick(l,l.map(c=>c.w))}
// Put a change into the room
function apply(items,c,n){let it=items.find(i=>i.id===c.i);const tag={me:1,c,n};
 if(c.i<0){it={id:100+n,k:c.k,x:c.x,y:c.y,s:c.s||1,...tag};let j=items.findIndex(q=>!hang(q.k)&&q.y>c.y+4);if(j<0)j=items.length;items.splice(j,0,it);return}
 Object.assign(it,tag);
 if(c.mark){it.mark=c.mark;it.ms=c.ms}if(c.rot)it.rot=1;if(c.flip)it.flip=1;if(c.sc)it.s*=c.sc;
 if(c.way==='wrong'){it.k=c.k}if(c.way==='move'){it.x=c.x;it.y=c.y}if(c.way==='none')it.gone=1;
 for(const q of['look','glass','fed','beat','creep','grow','flash'])if(c[q])it[q]=c[q]}
const FOLK={what:{n:'the Whatnot'},pair:{n:'the Knickknacks',from:4},hop:{n:'the Doohickey',from:6},hum:{n:'the Humbug',from:8},bob:{n:'old Thingamabob',from:10}};
function night(m,start,seed){const op=openRooms(m),s={m,rand:rng(seed??(m.seed*7919+m.night*104729)),r:start,ph:'look',t:0,light:0,max:0,round:0,items:[],last:[],lastWay:'',ev:[],got:[],finds:[],row:0,n:0,wrong:0,path:[start],first:m.night===0,over:0};
 s.max=s.light=m.shade===4?6:LMAX;let r=start;const len=m.night===0?2:3;let d=s.rand()<.5?1:-1;if(op===2)d=start?-1:1;
 for(let i=1;i<len;i++){r=op===2?1-r:(r+d+op)%op;s.path.push(r);s.dirs=(s.dirs||[]);s.dirs.push(op===2?(r?1:-1):d)}
 s.plan=[];s.path.forEach((q,i)=>{const n=m.night===0?(i?3:3):3;for(let j=0;j<n;j++)s.plan.push({room:i,who:'what'})});s.plan.push({room:len-1,who:'what',n:m.night===0?2:3,big:1});
 // the others drop in from time to time, each first on its own night
 for(const w of['pair','hop','hum','bob']){const f=FOLK[w].from;if(m.night===f||m.night>f&&s.rand()<.42){const c=s.plan.filter((p,i)=>i>1&&p.who==='what'&&!p.big);if(c.length)c[Math.floor(s.rand()*c.length)].who=w}}
 s.leg=0;m.been[start]++;m.seen[start]=1;enter(s,1);return s}
function enter(s,neu){const p=s.plan[s.round];s.r=s.path[p.room];if(neu){s.free=1;s.novel=s.m.been[s.r]<=1}s.items=base(s.r,lvl(s.m,s.r));s.ph='look';s.t=0;s.fresh=neu;s.p=p;
 // the room has got a new thing for good: say so, or it looks like a trick
 const b=s.m.been[s.r],a=neu&&(b===2||b===4)&&s.items.find(i=>ROOMS[s.r].items[i.id][4]===lvl(s.m,s.r));s.added=a?1:0;if(a)s.ev.push({e:'added',it:a,name:K[a.k][3]});
 s.look=neu?(s.novel&&!s.first||s.added?3.6:s.round?LOOK[0]:s.first?1.15:LOOK[0]+.3):LOOK[1];
 // from the sixth evening on it is sometimes there already when you come in: then it is about knowing the room
 s.already=neu&&!s.added&&s.round>0&&s.m.night>=6&&s.m.been[s.r]>=2&&s.rand()<.5;
 if(s.already)begin(s)}
function begin(s){const p=s.p;s.n++;s.items=base(s.r,lvl(s.m,s.r));const k=p.who==='pair'?2:p.n||1;s.cs=[];
 for(let i=0;i<k;i++){let c;
  if(s.first&&s.round===0)c={way:'mark',i:s.items.find(q=>q.k==='teapot').id,mark:'ears',ms:1.25,zx:2,zy:1};
  else if(s.first&&s.round===1)c=choose(s,s.items,['extra']);
  // nobody knows a new room yet: the first thing in it gives itself away
  else if(s.novel&&s.fresh)c=choose(s,s.items,['mark']);
  else c=choose(s,s.items,k>1||s.already?allowed(s.m,s.r).filter(w=>w!=='trick'&&(w!=='move'&&w!=='none'||!s.already)):null);
  // two at once must not lie on each other
  for(let g=0;g<30&&s.cs.some(o=>{const a=where(o,s.items),b=where(c,s.items);return Math.hypot(a[0]-b[0],midY(a[2],a[1],a[3])-midY(b[2],b[1],b[3]))<58});g++)c=choose(s,s.items,['mark','extra','size'].filter(w=>allowed(s.m,s.r).includes(w)));
  apply(s.items,c,i);s.cs.push(c);const w=where(c,s.items);s.last.unshift(w[2]+Math.round(w[0]));s.lastWay=c.way}
 s.last.length=Math.min(s.last.length,7);s.left=k;s.hf=0;s.hops=p.who==='hop'?2:0;s.ph='find';s.t=0;s.miss=0;s.step=0;s.touched=0;s.ev.push({e:'on',already:s.already})}
const hintAt=s=>s.m.shade===4?1e9:s.first&&s.round<2?2.2:s.m.night<2?7:s.m.night<8?10:13;
function step(s,dt){if(s.over)return;s.t+=dt;
 if(s.ph==='look'&&s.t>=s.look){s.ph='dark';s.t=0;s.ev.push({e:'off'})}
 else if(s.ph==='dark'&&s.t>=DARK){begin(s)}
 else if(s.ph==='find'){for(const it of s.items){if(it.grow&&it.me){it.gs=1+.62*clamp(s.t/9,0,1)}
   if(it.creep&&it.me){const n=Math.min(4,Math.floor(s.t/3));if(n>s.step){s.step=n;s.ev.push({e:'blink'});const b=ROOMS[s.r].items[it.id];it.y=b[2]+[0,18,38,60,84][n]*(K[it.k][0]==='F'?.45:1);it.x=b[1]+(200-b[1])*.09*n;it.s=b[3]*(1+.1*n)}}}
   if(!s.hinted&&s.t-s.hf>hintAt(s)){s.hinted=1;s.ev.push({e:'hint'})}}
 else if(s.ph==='got'&&s.t>=(s.p.big?1.7:1.15)){s.hinted=0;s.round++;
   if(s.round>=s.plan.length)return finish(s,1);
   if(s.plan[s.round].room!==s.p.room){s.ph='follow';s.t=0;s.dir=s.dirs[s.p.room];s.ev.push({e:'follow',d:s.dir})}else enter(s,0)}
 else if(s.ph==='out'&&s.t>=1.9)finish(s,0)}
function boxOf(it,pad=9){const[,w,h]=K[it.k],g=(it.gs||1)*it.s,W=Math.max(46,w*g+pad*2),H=Math.max(46,h*g+pad*2);return[it.x-W/2,midY(it.k,it.y,g)-H/2,W,H]}
function under(s,x,y){let best=null,bd=1e9;for(const it of s.items){const b=boxOf(it);let hit=x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3],d=Math.hypot((x-b[0]-b[2]/2)/b[2],(y-b[1]-b[3]/2)/b[3]);
  if(it.glass){const M=ROOMS[s.r].mirror,mx=it.x,my=M[4]-30-K[it.glass][2]*.36;if(Math.abs(x-mx)<27&&Math.abs(y-my)<38){hit=1;d=.1}}
  // the empty place a thing walked away from counts as well
  if(it.me&&it.c.way==='move'&&!hit){const o=ROOMS[s.r].items[it.id],q=boxOf({k:o[0],x:o[1],y:o[2],s:o[3]},2);if(x>=q[0]&&x<=q[0]+q[2]&&y>=q[1]&&y<=q[1]+q[3]){hit=1;d=.45}}
  if(it.me)d-=.22;if(hit&&d<bd){bd=d;best=it}}return best}
function tap(s,x,y){if(s.ph!=='find')return null;const it=under(s,x,y);if(!it)return null;s.touched++;
 if(it.me)return caught(s,it);
 if(s.first&&s.round===0){s.ev.push({e:'soft',it});return it}
 s.miss++;s.row=0;s.m.wrong++;s.wrong++;
 if(s.m.shade===3&&s.free){s.free=0;s.ev.push({e:'soft',it});return it}
 s.light--;s.ev.push({e:'wrong',it});if(s.light<=0){learnAll(s);s.ph='out';s.t=0;s.ev.push({e:'out'})}return it}
const learnAll=s=>{for(const it of s.items)if(it.me)learn(s.m,it.c,14,1)};
// It learns: what was seen quickly it does less, what was seen late it does more. The same for where.
function learn(m,c,t,miss){const q=clamp(1-(t-.8)/9,0,1)-.3*miss,i=WAYS.indexOf(c.way),f=(v,g)=>clamp((v+(1-v)*.02)*Math.exp(g*(.6-q)),.3,3.4);
 m.ww[i]=f(m.ww[i],.55);m.zx[c.zx]=f(m.zx[c.zx],.34);m.zy[c.zy]=f(m.zy[c.zy],.26);m.tw[i]=m.tw[i]?m.tw[i]*.7+t*.3:t}
function caught(s,it){const m=s.m,c=it.c,t=s.t,w=WAYS.indexOf(c.way),e={e:'got',it:{...it},c,t,who:s.p.who,name:say(it,c,s.r)};learn(m,c,t,s.miss);
 m.caught++;m.bond++;s.got.push(e.name);s.row++;s.miss=0;
 const b={k:it.k,...(c.mark&&{mark:c.mark}),...(c.rot&&{rot:1}),...(c.flip&&{flip:1}),...(c.way==='none'&&{gone:1}),...(c.sc&&{sc:c.sc}),n:e.name};
 if(!m.book[s.r][w]){m.book[s.r][w]=b;e.neu=1;for(let i=1;i<SHADES.length;i++)if(booked(m)===SHADES[i][2])e.shade=i}
 if(s.p.who!=='what'&&!m.met.includes(s.p.who)){m.met.push(s.p.who);e.met=1}
 // a keepsake
 const lack=KEEPS.map((k,i)=>i).filter(i=>!m.finds.includes(i)&&KEEPS[i][0]<openRooms(m));
 if(lack.length&&!s.first){m.dry++;if(s.p.who==='hum'||m.dry>=FINDMAX||s.rand()<1/FIND){const here=lack.filter(i=>KEEPS[i][0]===s.r),l=here.length?here:lack;e.find=l[Math.floor(s.rand()*l.length)];m.finds.push(e.find);s.finds.push(e.find);m.dry=0}}
 if(s.p.who==='bob'&&s.light<s.max){s.light++;e.up=1}
 if(s.row%4===0&&s.light<s.max){s.light=Math.min(s.max,s.light+(m.shade===5?2:1));e.up=1}
 // the room as it should be
 const real=base(s.r,lvl(m,s.r)).find(q=>q.id===it.id),j=s.items.indexOf(it);if(real)s.items[j]=real;else s.items.splice(j,1);
 s.left--;s.hf=t;s.hinted=0;
 if(s.hops>0){s.hops--;s.left=1;s.hf=0;const c2=choose(s,s.items,['mark','size']);apply(s.items,c2,5);s.cs.push(c2);s.t=0;e.hop=s.items.find(q=>q.me);s.hinted=0}
 else if(s.left<=0){s.ph='got';s.t=0;e.last=1}
 s.ev.push(e);return it}
function follow(s,d){if(s.ph!=='follow'||d!==s.dir)return false;s.m.been[s.path[s.plan[s.round].room]]++;s.m.seen[s.path[s.plan[s.round].room]]=1;enter(s,1);return true}
function finish(s,won){const m=s.m;s.over=1;s.won=won;m.night++;m.pages=notes(m);s.ev.push({e:'end',won})}
// What it has found out about you. Every line is true: it is read from the numbers it uses.
const HOW={mark:'ears and toes',extra:'one thing too many',turn:'things turned around',size:'things too big or small',wrong:'the wrong thing in the right place',move:'things that moved',none:'a thing that is gone',trick:'my best tricks'};
function notes(m){const o=[],Z=['left','middle','right'],z=m.zx,hi=z.indexOf(Math.max(...z)),lo=z.indexOf(Math.min(...z));
 if(z[hi]/z[lo]>1.18)o.push({k:'zx',p:z[hi]/z[lo],t:`You are quick ${lo===1?'in':'on'} the ${Z[lo]}. I will try the ${Z[hi]}.`,z:hi});
 const y=m.zy;if(Math.max(...y)/Math.min(...y)>1.15)o.push({k:'zy',p:Math.max(...y)/Math.min(...y),t:y[0]>y[1]?'You look low first. I will climb.':'You look high first. I will stay low.',z:y[0]>y[1]?3:4});
 const w=m.ww.map((v,i)=>[v,i]).filter(([v,i])=>m.tw[i]),a=[...w].sort((p,q)=>q[0]-p[0])[0],b=[...w].sort((p,q)=>p[0]-q[0])[0];
 if(a&&a[0]>1.12)o.push({k:'w',i:a[1],p:a[0]*1.1,t:`You are slow to see ${HOW[WAYS[a[1]]]}. More of that!`});
 if(b&&b[0]<.88)o.push({k:'w',i:b[1],p:1/b[0],t:`You always see ${HOW[WAYS[b[1]]]}. I will do that less.`,less:1});
 return o.sort((p,q)=>q.p-p.p).slice(0,3)}
function tear(m,n){const p=m.pages&&m.pages[n];if(!p)return false;if(p.k==='zx')m.zx=[1,1,1];else if(p.k==='zy')m.zy=[1,1];else m.ww[p.i]=1;m.pages=null;m.torn++;return true}
const cap=t=>t[0].toUpperCase()+t.slice(1),an=t=>(/s$/.test(t)&&!/scales|glass$/.test(t)?'':/^[aeiou]/.test(t)?'an ':'a ')+t;
function say(it,c,r){const n=K[it.k][3];if(c.mark)return cap(an(n))+{ears:' with ears',feet:' with toes',tail:' with a tail',eyes:' that looks back',arms:' with arms',whisk:' with whiskers'}[c.mark];
 if(c.rot)return cap(an(n))+', upside down';if(c.flip)return cap(an(n))+', back to front';if(c.sc)return cap(an(n))+(c.sc>1?', much too big':', much too small');
 if(c.way==='extra')return'One '+n.replace(/s$/,m=>n==='books'||n==='boots'||n==='blocks'?'s':m)+' too many';if(c.way==='wrong')return cap(an(n))+' in the wrong place';if(c.way==='move')return cap(an(n))+' that got up and went';if(c.way==='none')return'Nothing, where '+(/^(books|boots|blocks|antlers|scales)$/.test(n)?'some '+n:an(n))+' was';
 return{look:cap(an(n))+' that watches you',guest:it.k==='chair'?'A fifth chair for four people':'A plate for one more',glass:'A mirror that gets it wrong',fed:cap(an(n))+' that has eaten',beat:cap(an(n))+' out of step',creep:cap(an(n))+' that comes closer',grow:cap(an(n))+' that grows',flash:cap(an(n))+' with the wrong shadow'}[ROOMS[r].trick]}
// Keepsakes: [room, drawing, mark, words]
const KEEPS=[[0,'spoon','ears','Its first spoon. It listens.'],[0,'button','eyes','A button. It blinks when you are not looking.'],[0,'cup','feet','A cup that left by itself.'],[1,'fork','arms','A fork with two arms. It waves.'],[1,'salt','whisk','Salt. Sneezes a lot.'],[1,'bread','tail','A roll. It wags.'],[2,'key','eyes','A key. It only opens its eyes.'],[2,'glove','ears','A glove for a very odd hand.'],[2,'hat','feet','A hat that walks you home.'],[3,'jar','eyes','Jam. Looks jammy. Looks at you.'],[3,'cheese','tail','Cheese, pretending to be a mouse.'],[3,'egg','feet','An egg in a hurry.'],[4,'duck','whisk','Half duck, half cat. All proud.'],[4,'button','arms','It wanted to be a wheel.'],[4,'top','feet','A top that got dizzy and sat down.'],[5,'pencil','ears','A pencil. It hears what you write.'],[5,'inkpot','tail','Ink with a tail. That explains the desk.'],[5,'key','arms','The key to a drawer that is not there.'],[6,'cactus','ears','A cactus that would love a hug.'],[6,'spoon','whisk','A garden spoon, it says.'],[6,'flower','eyes','A daisy. It picks you.'],[7,'snow','eyes','Small snow, big eyes.'],[7,'sock','feet','A sock with its own foot in it.'],[7,'lamp','feet','A tiny lamp with toes. It says this one is you.']];
// Letting the light in: a damaged save becomes a healthy one
function repair(o){const f=fresh(1);if(!o||typeof o!=='object'||o.v!==1)return null;const num=(v,d,a=0,b=1e6)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,int=(v,d,a,b)=>Math.floor(num(v,d,a,b)),arr=(v,d,g)=>d.map((x,i)=>g(Array.isArray(v)?v[i]:undefined,x));
 for(const k of['seed','night','bond','dry','caught','wrong','holds','torn','drawn'])f[k]=int(o[k],f[k]);f.shade=int(o.shade,0,0,5);f.fin=int(o.fin,0,0,2);
 f.ww=arr(o.ww,f.ww,(v,d)=>num(v,d,.3,3.4));f.zx=arr(o.zx,f.zx,(v,d)=>num(v,d,.3,3.4));f.zy=arr(o.zy,f.zy,(v,d)=>num(v,d,.3,3.4));f.tw=arr(o.tw,f.tw,(v,d)=>num(v,d,0,600));
 f.been=arr(o.been,f.been,(v,d)=>int(v,d));f.seen=arr(o.seen,f.seen,(v,d)=>int(v,d,0,1));
 f.book=f.book.map((b,r)=>b.map((_,i)=>{const q=Array.isArray(o.book)&&Array.isArray(o.book[r])?o.book[r][i]:0;if(!q||typeof q!=='object'||!(Object.keys(K).includes(q.k)))return 0;const z={k:q.k,n:String(q.n||K[q.k][3]).slice(0,60)};if(MARKS.includes(q.mark))z.mark=q.mark;for(const k of['rot','flip','gone'])if(q[k])z[k]=1;if(q.sc)z.sc=num(q.sc,1,.5,1.5);return z}));
 f.finds=[...new Set((Array.isArray(o.finds)?o.finds:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<KEEPS.length))];f.met=[...new Set((Array.isArray(o.met)?o.met:[]).filter(w=>typeof w==='string'&&Object.keys(FOLK).includes(w)))];
 const h=o.hide&&typeof o.hide==='object'?o.hide:{};f.hide.n=int(h.n,0);if(h.taught)f.hide.taught=1;f.hide.best=int(h.best,0);f.hide.ate=int(h.ate,0);f.hide.zx=arr(h.zx,f.hide.zx,(v,d)=>num(v,d,.5,3));if(h.mem&&typeof h.mem==='object')for(const k in K)if(k in h.mem)f.hide.mem[k]=num(h.mem[k],0,0,3);
 if(!shadeOpen(f,f.shade))f.shade=0;if(f.night)f.pages=Array.isArray(o.pages)?notes(f):null;return f}
/* ---- hiding: when it is you who pretends ---- */
// You stand beside a thing and look like it. A light goes over the room. Under the light you must hold still, and nobody can hold a breath for ever. Biscuits lie about.
function hide(h,o={}){const n=o.n??h.n,rand=rng(o.seed??(n*7717+91)),r=o.r??n%8,s={h,rand,r,n,items:base(r,3).filter(i=>i.k!=='portrait'),t:0,ph:'wait',ev:[],breath:1,hold:0,sus:0,at:null,look:U(-60),from:-1,pass:0,passes:o.passes??Math.min(7,5+Math.floor(n/6)),crumbs:[],ate:0,lives:o.lives??3,over:0,o,who:['gran','pa','girl','ma'][n%4],x:200,y:440,go:null,stop:0};
 // you stand on the side where there is more room
 const side=i=>{const w=K[i.k][1]*i.s,h=K[i.k][2]*i.s,f=d=>{const x=clamp(i.x+d*(w*.5+16),U(24),U(376));return[s.items.reduce((a,q)=>{const p=K[q.k];if(q===i)return a;return a+Math.max(0,Math.min(x+w/2,q.x+p[1]*q.s/2)-Math.max(x-w/2,q.x-p[1]*q.s/2))*Math.max(0,(h+p[2]*q.s)/2-Math.abs(midY(i.k,i.y,i.s)-midY(q.k,q.y,q.s)))},0)+Math.max(0,30-Math.abs(x-i.x))*60,x]},d=i.x<200?1:-1,a=f(d),b=f(-d);return b[0]<a[0]-40?b[1]:a[1]};
 s.places=s.items.filter(i=>K[i.k][0]!=='C').map(i=>({it:i,x:side(i),y:hang(i.k)?i.y+K[i.k][2]*i.s:i.y}));
 const f=ROOMS[r].free.filter(q=>q[0]==='F'||q[0]==='S'),want=o.want??Math.min(9,3+Math.floor(n/2));for(let i=0;i<want;i++){const q=f[i%f.length],j=Math.floor(i/f.length);s.crumbs.push({x:clamp(q[1]+j*26,U(20),U(380)),y:q[2],on:1})}
 s.want=want;s.speed=WX*(o.slow?.72:1)*(82+Math.min(70,n*5));s.wide=WX*(o.slow?56:62+Math.min(34,n*2.4));s.gap=o.slow?3.6:Math.max(1.05,3-n*.13);s.wait=s.gap+.8;s.at=null;return s}
const HRUN=370;
function hgo(s,x,y){if(s.over||s.ph==='seen')return null;let b=null,d=1e9;for(const c of s.crumbs)if(c.on){const q=Math.hypot(c.x-x,c.y-10-y);if(q<30&&q<d){d=q;b={c,x:c.x,y:c.y}}}
 if(!b)for(const p of s.places){const c=boxOf(p.it,6);if(x>=c[0]&&x<=c[0]+c[2]&&y>=c[1]&&y<=c[1]+c[3]){const q=Math.hypot(x-c[0]-c[2]/2,y-c[1]-c[3]/2);if(q<d){d=q;b={p,x:p.x,y:p.y}}}}
 if(!b)return null;s.go=b;s.at=null;s.ev.push({e:'run'});return b}
const n1=s=>s.n>=2;
const lit=s=>s.ph==='sweep'&&Math.abs(s.x-s.look)<s.wide;
function hstep(s,dt){if(s.over)return;s.t+=dt;
 if(s.munch>0)s.munch-=dt;else if(s.go){const dx=s.go.x-s.x,dy=s.go.y-s.y,d=Math.hypot(dx,dy),v=HRUN*WX*dt;if(d<=v){s.x=s.go.x;s.y=s.go.y;if(s.go.c){if(s.go.c.on){s.go.c.on=0;s.ate++;s.h.ate++;s.ev.push({e:'ate'})}s.at=null;s.munch=.4}else{s.at=s.go.p;s.ev.push({e:'pose',k:s.at.it.k})}s.go=null}else{s.x+=dx/d*v;s.y+=dy/d*v}}
 s.breath=clamp(s.breath+(s.hold?-dt/(s.o.slow?3.2:Math.max(1.9,2.7-s.n*.05)):dt/1.25),0,1);if(s.hold&&s.breath<=0){s.hold=0;s.puffed=1;s.ev.push({e:'gasp'})}
 if(s.ph==='wait'){if(s.crumbs.every(c=>!c.on)&&!s.go){return hend(s,1)}s.wait-=dt;if(s.wait<=0){if(s.pass>=s.passes)return hend(s,s.ate>=s.want);s.ph='sweep';s.from=s.rand()<.5?1:-1;s.look=U(s.from>0?-70:470);s.pause=0;s.done=0;s.back=!s.o.slow&&n1(s)&&s.rand()<Math.min(.5,.12+s.n*.03);s.pass++;s.ev.push({e:'sweep',d:s.from})}}
 else if(s.ph==='sweep'){if(s.pause>0)s.pause-=dt;else s.look+=s.from*s.speed*dt;
  // it stops where you have been found before, or where you like to stand
  if(!s.done&&s.at&&Math.abs(s.look-s.x)<8){s.done=1;const f=(s.h.mem[s.at.it.k]||0)*.45+(s.h.zx[zoneX(s.x)]-1)*.5+s.rand()*(.35+Math.min(.7,s.n*.05));s.pause=clamp(f,0,1.7);if(s.pause>.5)s.ev.push({e:'hm'})}
  // from the third evening on it may turn around and look again
  if(s.back&&(s.look-s.x)*s.from>s.wide+26){s.back=0;s.from*=-1;s.done=1;s.ev.push({e:'hm'})}
  if(lit(s)){if(s.go||!s.at)s.sus+=dt*2.1;else if(!s.hold)s.sus+=dt*(s.o.slow?1.1:Math.min(2.4,1.4+s.n*.07));else s.sus=Math.max(0,s.sus-dt*.3);if(s.sus>=1){s.ph='seen';s.wait=1.5;s.lives--;const k=s.at?.it.k;if(k)s.h.mem[k]=clamp((s.h.mem[k]||0)+1,0,3);const z=zoneX(s.x);s.h.zx=s.h.zx.map((v,i)=>clamp(i===z?v+.25:v-.08,.5,3));s.ev.push({e:'seen',k});s.go=null}}
  else s.sus=Math.max(0,s.sus-dt*.5);
  if(s.look<U(-80)||s.look>U(480)){s.ph='wait';s.wait=s.gap}}
 else if(s.ph==='seen'){s.wait-=dt;if(s.wait<=0){s.sus=0;if(s.lives<=0)return hend(s,0);s.ph='wait';s.wait=s.gap+.4}}}
function hend(s,won){s.over=1;s.won=won?1:0;if(won){s.h.n=Math.max(s.h.n,s.n+1);s.h.best=Math.max(s.h.best,s.n+1)}for(const k in s.h.mem)s.h.mem[k]=Math.max(0,s.h.mem[k]-.2);s.ev.push({e:'end',won:s.won})}
/* END SIM */

/* ---------- ink: every line in this house is drawn by these ---------- */
const INK='#1b1613',PAPER='#fffdf6',LAMP='#ffc93c';
let G,IR=rng(5),LW=1.6,HA=-.75,HG=1;// the canvas drawn on, the wobble, the pen, the slant of the shading
const seed=n=>{IR=rng(n)},j=a=>(IR()-.5)*2*a;
// a pen line through points, a little unsteady, thicker in places
function path(p,smooth,close){const n=p.length/2;G.beginPath();if(smooth){const X=i=>p[(i%n)*2],Y=i=>p[(i%n)*2+1];if(close){G.moveTo((X(0)+X(1))/2,(Y(0)+Y(1))/2);for(let i=1;i<=n;i++)G.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);G.closePath()}else{G.moveTo(p[0],p[1]);if(n<3)G.lineTo(p[2],p[3]);else{for(let i=1;i<n-2;i++)G.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);G.quadraticCurveTo(X(n-2),Y(n-2),X(n-1),Y(n-1))}}}
 else{G.moveTo(p[0],p[1]);for(let i=1;i<n;i++){const ax=p[i*2-2],ay=p[i*2-1],bx=p[i*2],by=p[i*2+1],m=Math.ceil(Math.hypot(bx-ax,by-ay)/14);for(let q=1;q<=m;q++)G.lineTo(ax+(bx-ax)*q/m+(q<m?j(.55):0),ay+(by-ay)*q/m+(q<m?j(.55):0))}if(close)G.closePath()}}
const wob=(p,a)=>p.map(v=>v+j(a));
function ink0(p,smooth,close,w=LW){G.strokeStyle=INK;G.lineWidth=w;G.lineCap=G.lineJoin='round';path(wob(p,.45),smooth,close);G.stroke();G.lineWidth=w*.55;path(wob(p,.8),smooth,close);G.stroke()}
// FX: how far furniture is pulled apart sideways on a wide window. The lines stay as thick as they were
let FX=1;const MX=x=>200+(x-200)*FX,MP=p=>FX===1?p:p.map((v,i)=>i&1?v:MX(v)),own=(f,x)=>{const k=FX,X=MX(x);FX=1;f(X);FX=k};
const ink=(p,...r)=>ink0(MP(p),...r);
const L=(...p)=>ink(p),C=(...p)=>ink(p,1),T1=(...p)=>ink(p,0,0,LW*.6),C1=(...p)=>ink(p,1,0,LW*.6);
// shading: rows of short strokes over the shape that is clipped now.  from: 0 everywhere, else only from that part on (0..1) towards the right and down
const hatch=(x,y,w,h,...r)=>hatch0(MX(x),y,w*FX,h,...r);
function hatch0(x,y,w,h,gap,a=HA,from=0,lw=.8){const cx=x+w/2,cy=y+h/2,R=Math.hypot(w,h)/2,c=Math.cos(a),s=Math.sin(a);G.strokeStyle=INK;G.lineWidth=lw*Math.sqrt(HG);G.lineCap='round';gap*=HG;G.save();G.beginPath();G.rect(x-.5,y-.5,w+1,h+1);G.clip();G.beginPath();
 for(let d=-R;d<R;d+=gap*(.82+IR()*.36)){let A=-R,B=R;if(from){// the light comes from the left and below
   const lim=(from-.5)*w+j(w*.07),dx=c,ox=-s*d;if(Math.abs(dx)>.05){const q=(lim-ox)/dx;if(dx>0)A=Math.max(A,q);else B=Math.min(B,q)}else if(ox<lim)continue}
  if(B-A<2)continue;const x1=cx+c*A-s*d,y1=cy+s*A+c*d,x2=cx+c*B-s*d,y2=cy+s*B+c*d;G.moveTo(x1+j(.7),y1+j(.7));G.quadraticCurveTo((x1+x2)/2+j(1.1),(y1+y2)/2+j(1.1),x2+j(.7),y2+j(.7))}
 G.stroke();G.restore()}
// tone: 0 paper, 1 shaded on one side, 2 grey, 3 dark, 4 black, 5 light, 6 hatched along the other way
function tone(t,x,y,w,h){if(t===0)return;if(t===1){hatch0(x,y,w,h,3.1,HA,.6);hatch0(x,y,w,h,3.4,HA+.9,.82)}else if(t===2){hatch0(x,y,w,h,3.2);hatch0(x,y,w,h,3.2,HA+1,.62)}else if(t===3){hatch0(x,y,w,h,2.4,HA,0,1);hatch0(x,y,w,h,2.8,HA+1.2,0,.9);hatch0(x,y,w,h,2.4,HA+.5,.55,.9)}else if(t===6){hatch0(x,y,w,h,3.2,.5);hatch0(x,y,w,h,3.2,HA,.62)}}
function shape(t,p,smooth,w){p=MP(p);let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);c=Math.max(c,p[i]);b=Math.min(b,p[i+1]);d=Math.max(d,p[i+1])}
 path(p,smooth,1);G.fillStyle=t===4?INK:t===5?LAMP:PAPER;G.fill();if(t&&t<4||t===6){G.save();G.clip();tone(t,a,b,c-a,d-b);G.restore()}ink0(p,smooth,1,w)}
const P=(t,...p)=>shape(t,p),B=(t,...p)=>shape(t,p,1),Q=(x,y,w,h,t=0)=>shape(t,[x,y,x+w,y,x+w,y+h,x,y+h]);
const ring=(x,y,a,b,n)=>{const p=[];n=n||Math.max(8,Math.min(20,Math.round((a+b)/4)+6));for(let i=0;i<n;i++){const q=i/n*6.283;p.push(x+Math.cos(q)*a,y+Math.sin(q)*b)}return p};
const E=(x,y,a,b=a,t=0,w)=>{const k=1/Math.cos(Math.PI/Math.max(8,Math.min(20,Math.round((a+b)/4)+6)));const f=x=>shape(t,ring(x,y,a*Math.sqrt(k)*1.02,b*Math.sqrt(k)*1.02),1,w);if(FX!==1&&a<=50&&Math.abs(a-b)<=2)own(f,x);else f(x)};
const dot=(x,y,r)=>{G.fillStyle=INK;G.beginPath();G.arc(MX(x),y,r,0,7);G.fill()};

/* ---------- things. Drawn with the foot at 0,0 (standing) or hung from 0,0 ---------- */
let seated=0;// somebody sits on the empty chair
const legs=(w,h,y0=0,sp=2)=>{for(const q of[-1,1])P(1,q*w-2.5,y0-h,q*w+2.5,y0-h,q*(w+sp)+1.6,y0,q*(w+sp)-1.6,y0)};
const frame=(w,h,k=6)=>{L(-w*.25,2,0,-7,w*.25,2);dot(0,-7,2);Q(-w/2,0,w,h,2);Q(-w/2+k,k,w-2*k,h-2*k);T1(-w/2,0,-w/2+k,k);T1(w/2,0,w/2-k,k);T1(-w/2,h,-w/2+k,h-k);T1(w/2,h,w/2-k,h-k)};
const flame=(x,y,s=1)=>{B(5,x,y-13*s,x+4*s,y-5*s,x+3*s,y,x-3*s,y,x-4*s,y-5*s)};
const leaf=(x,y,x2,y2,w,t=1)=>{const a=Math.atan2(y2-y,x2-x),c=Math.cos(a+1.57)*w,s=Math.sin(a+1.57)*w,mx=(x+x2)/2,my=(y+y2)/2;B(t,x,y,x+(mx-x)*.7+c,y+(my-y)*.7+s,mx+c,my+s,x2,y2,mx-c,my-s,x+(mx-x)*.7-c,y+(my-y)*.7-s);T1(x,y,mx,my)};
const A={
teapot(){C(23,-28,34,-30,33,-14,21,-11);C(20,-24,28,-25,28,-16,20,-15);P(1,-20,-12,-31,-25,-35,-31,-28,-33,-24,-25,-16,-22);B(1,-22,-18,-20,-29,-8,-33,8,-33,20,-29,23,-18,18,-6,8,-1,-8,-1,-18,-6);E(0,-33,13,3.5,2);E(0,-38,3.6,3.6,4);C1(-14,-13,-8,-18,0,-13,8,-18,14,-13)},
cup(){C(9,-17,18,-18,17,-7,7,-6);P(1,-12,-20,11,-20,8,-4,4,-2,-5,-2,-9,-4);E(0,-20,12,3,0);E(0,-1,15,2.6,1);T1(-10,-12,9,-12)},
clock(){Q(-20,-6,40,6,3);B(1,-17,-6,-17,-6,-18,-28,-14,-42,0,-49,14,-42,18,-28,17,-6,17,-6);E(0,-27,12.5,12.5,0);L(0,-27,0,-36);L(0,-27,6,-24);for(let i=0;i<12;i++)dot(Math.sin(i*.5236)*10.3,-27-Math.cos(i*.5236)*10.3,i%3?.7:1.3);dot(0,-27,1.8);E(0,-10,4,3,5)},
candle(){E(0,-2,12,3,2);P(1,-3,-4,3,-4,2,-22,-2,-22);E(0,-12,4.5,3,2);E(0,-23,8,2.5,2);Q(-4,-42,8,19,0);C1(-4,-38,-2,-33,-4,-30);flame(0,-42,.9)},
vase(){C1(-2,-34,-8,-48,-11,-54);C1(1,-34,2,-50,2,-58);C1(3,-34,10,-46,13,-50);E(-11,-54,5,5,2);E(2,-57,5.5,5.5,0);E(13,-50,5,5,1);dot(2,-57,1.8);dot(-11,-54,1.4);dot(13,-50,1.4);B(1,-6,-34,-7,-28,-15,-20,-14,-8,-7,-1,7,-1,14,-8,15,-20,7,-28,6,-34);T1(-6,-34,6,-34);C1(-13,-17,-6,-13,0,-17,7,-13,13,-17)},
bust(){Q(-16,-9,32,9,2);P(1,-6,-9,6,-9,5,-16,-5,-16);B(1,-18,-16,-14,-26,-5,-28,5,-28,14,-26,17,-16,0,-13);B(1,-9,-30,-14,-38,-10,-41,-10,-52,0,-58,10,-54,12,-42,7,-31,5,-26,-5,-26);C(-10,-50,-2,-52,4,-46,10,-46);dot(-6,-42,1.3);T1(-10,-46,-4,-46);C1(-9,-35,-6,-34,-4,-35)},
bottle(){P(2,-9,0,9,0,9,-28,4,-37,4,-49,-4,-49,-4,-37,-9,-28);Q(-4.5,-54,9,6,3);Q(-9,-22,18,13,0);T1(-6,-17,6,-17);T1(-6,-13,3,-13)},
jar(){B(1,-14,-2,-15,-16,-14,-28,-9,-31,9,-31,14,-28,15,-16,14,-2,0,0);P(3,-11,-39,11,-39,12,-31,-12,-31);L(-14,-31,14,-31);Q(-9,-22,18,12,0);C1(-6,-16,-2,-18,2,-14,6,-17)},
cheese(){P(1,-25,-16,18,-31,25,-18,25,0,-25,0);P(0,-25,-16,18,-31,25,-18);E(-10,-7,4,4,3);E(6,-10,5,4,3);E(16,-4,3,2.5,3);E(12,-22,4,2,3)},
pie(){P(1,-25,-14,25,-14,18,0,-18,0);B(1,-27,-14,-22,-22,-8,-28,8,-28,22,-22,27,-14,0,-11);for(const x of[-12,0,12])C1(x-3,-18,x,-23,x+3,-18);C1(0,-29,-3,-33,1,-37)},
bread(){B(1,-27,-10,-24,-24,-8,-30,12,-29,25,-22,27,-8,18,0,-18,0);for(const x of[-14,-2,10])C(x-4,-26,x+1,-20,x+3,-13)},
cake(){E(0,-3,23,4,1);Q(-18,-20,36,17,1);B(0,-19,-20,-16,-15,-10,-19,-5,-14,1,-19,7,-14,12,-19,18,-15,19,-20,12,-24,-12,-24);Q(-11,-35,22,13,1);E(0,-35,11,3,0);E(0,-40,4,4,3);C1(1,-43,3,-47,7,-47)},
scales(){Q(-17,-6,34,6,3);P(1,-3,-6,3,-6,2,-42,-2,-42);L(-22,-37,22,-41);dot(0,-43,3);for(const q of[-1,1]){const y=q<0?-37:-41;T1(q*22,y,q*22-9,y+18);T1(q*22,y,q*22+9,y+18);B(2,q*22-11,y+18,q*22+11,y+18,q*22+6,y+24,q*22-6,y+24)}},
bowl(){E(-12,-23,8,8,1);E(3,-26,9,8,2);E(15,-22,7.5,7,0);C1(-12,-31,-10,-34);C1(3,-34,5,-37);P(1,-27,-19,27,-19,16,-4,10,0,-10,0,-16,-4);T1(-22,-13,22,-13)},
tureen(){E(0,-2,20,3,2);B(1,-28,-26,-26,-10,-14,-3,14,-3,26,-10,28,-26);C(-27,-22,-35,-22,-33,-13,-25,-13);C(27,-22,35,-22,33,-13,25,-13);B(1,-28,-26,-20,-35,0,-39,20,-35,28,-26,0,-23);E(0,-41,4,3.5,4);C1(-14,-13,0,-9,14,-13)},
phone(){P(2,-18,0,18,0,12,-22,-12,-22);E(0,-11,8.5,8.5,0);for(let i=0;i<8;i++)dot(Math.cos(i*.7)*5.6,-11+Math.sin(i*.7)*5.6,1);L(-8,-22,-10,-30);L(8,-22,10,-30);B(3,-23,-25,-22,-36,-10,-40,10,-40,22,-36,23,-25,14,-26,10,-33,-10,-33,-14,-26)},
hat(){E(0,-4,25,5,2);B(2,-15,-6,-14,-24,-6,-28,0,-25,7,-28,14,-24,15,-6);P(4,-15,-12,15,-12,15,-7,-15,-7)},
box(){Q(-20,-24,40,24,1);Q(-22,-31,44,9,1);Q(-4,-31,8,31,3);C(0,-31,-10,-39,-12,-31,0,-31,12,-31,10,-39,0,-31)},
books(){Q(-22,-10,44,10,2);T1(-22,-3,22,-3);Q(-18,-20,38,10,0);Q(-12,-20,5,10,3);Q(-21,-29,36,9,1);B(0,-15,-30,-2,-33,10,-30,10,-29,-15,-29);T1(6,-28,6,-20)},
duck(){B(1,-20,-12,-12,-22,-2,-20,3,-26,14,-22,20,-14,14,-4,-8,-3);E(-9,-31,10,9.5,0);P(3,-18,-32,-29,-29,-18,-26);dot(-12,-33,1.9);C(2,-16,10,-19,14,-11,5,-9);E(-8,-2,5,4,2);E(9,-2,5,4,2);L(14,-22,20,-29);Q(17,-34,8,5,2)},
drum(){Q(-19,-24,38,22,0);L(-19,-24,-10,-2,0,-24,10,-2,19,-24);E(0,-2,19,3,2);E(0,-24,20,5,0);L(-10,-27,10,-34);L(8,-26,-8,-33);dot(10,-34,2.4);dot(-8,-33,2.4)},
top(){L(0,-42,0,-32);dot(0,-43,3);B(1,-18,-22,-10,-31,10,-31,18,-22,8,-9,0,0,-8,-9);C(-18,-22,0,-17,18,-22);C1(-12,-13,0,-10,12,-13);for(const x of[-9,0,9])E(x,-25,2.2,2.2,4)},
blocks(){Q(-24,-22,22,22,1);Q(1,-22,22,22,2);G.save();G.translate(-1,-33);G.rotate(.12);Q(-11,-11,22,22,0);L(-5,5,0,-6,5,5);L(-3,1,3,1);G.restore();E(-13,-11,5.5,5.5,0);P(0,12,-17,18,-6,6,-6)},
train(){Q(-30,-8,60,4,3);Q(6,-38,22,30,1);Q(3,-42,28,5,3);Q(10,-34,12,11,0);B(1,6,-26,-22,-26,-28,-22,-28,-12,-22,-8,6,-8);P(3,-22,-26,-24,-38,-12,-38,-14,-26);E(-3,-28,4.5,4,2);for(const x of[-20,-5,16])E(x,-5,x>9?7.5:5.5,x>9?7.5:5.5,0);for(const x of[-20,-5,16])dot(x,-5,1.6)},
bear(){E(-11,-51,5.5,5.5,2);E(11,-51,5.5,5.5,2);B(1,-14,-24,-19,-10,-12,-1,12,-1,19,-10,14,-24);E(-14,-4,7.5,6,0);E(14,-4,7.5,6,0);B(1,-15,-28,-24,-20,-21,-13,-13,-19);B(1,15,-28,24,-20,21,-13,13,-19);E(0,-40,15.5,13.5,1);E(0,-35,6.5,5,0);dot(0,-37,2.2);dot(-6,-43,1.7);dot(6,-43,1.7);C1(-3,-33,0,-32,3,-33)},
jack(){Q(-16,-26,32,26,2);P(0,-8,-13,0,-21,8,-13,0,-5);C(-6,-28,7,-31,-7,-34,7,-37,-5,-40);E(0,-47,9,8.5,0);P(3,-9,-51,-13,-62,-1,-55,8,-64,9,-50,0,-54);dot(-13,-62,2.2);dot(8,-64,2.2);dot(-3,-47,1.3);dot(3,-47,1.3);C1(-4,-43,0,-41,4,-43);P(1,16,-26,26,-34,24,-22)},
globe(){E(0,-2,15,3,2);P(1,-3,-3,3,-3,2,-13,-2,-13);C(-6,-57,-24,-48,-23,-20,-4,-12,10,-15);E(1,-35,19,19,1);B(3,-8,-46,2,-48,6,-42,0,-36,-7,-38);B(3,4,-32,13,-34,14,-26,8,-20,4,-25);dot(-1,-56,2)},
typer(){P(1,-28,0,28,0,22,-13,-22,-13);P(2,-22,-13,22,-13,19,-27,-19,-27);for(let r=0;r<3;r++)for(let i=0;i<6;i++)E(-17+i*7+r%2,-10.5+r*3.7,2,1.3,0,.8);Q(-26,-31,52,6,3);P(0,-14,-31,-14,-44,14,-44,14,-31);T1(-9,-40,8,-40);T1(-9,-36,3,-36)},
inkpot(){C(3,-20,14,-38,17,-47);B(0,4,-24,6,-38,18,-50,19,-38,9,-26);T1(5,-23,17,-46);P(2,-15,0,15,0,13,-16,6,-20,-6,-20,-13,-16);Q(-7,-24,14,5,4)},
glassh(){Q(-14,-5,28,5,3);Q(-14,-48,28,5,3);L(-12,-43,-12,-5);L(12,-43,12,-5);B(0,-9,-43,9,-43,8,-32,1.5,-25,8,-16,9,-5,-9,-5,-8,-16,-1.5,-25,-8,-32);P(5,-6,-34,6,-34,1,-26,-1,-26);P(5,-7,-6,0,-14,7,-6);T1(0,-26,0,-14)},
boat(){P(2,-28,-14,28,-14,18,-2,-19,-2);L(0,-14,0,-62);P(0,3,-58,3,-18,26,-18);P(1,-3,-52,-3,-18,-22,-18);P(4,0,-62,11,-59,0,-55);Q(-10,-2,20,3,3)},
camera(){Q(-20,-28,40,28,2);B(2,-18,-28,-10,-38,10,-38,18,-28);E(-3,-14,11,11,0);E(-3,-14,6.5,6.5,4);G.fillStyle=PAPER;G.beginPath();G.arc(-5,-16,1.8,0,7);G.fill();Q(12,-25,6,5,5);dot(-14,-31,1.4)},
cactus(){P(1,-13,0,13,0,16,-17,-16,-17);Q(-17,-21,34,5,2);C(-8,-32,-17,-31,-16,-42);B(1,-7,-21,-8,-44,-5,-54,5,-54,8,-44,7,-21);B(1,7,-30,14,-31,14,-44,19,-46,21,-40,20,-27,7,-23);B(0,-8,-36,-13,-37,-12,-45,-18,-46,-19,-33,-8,-29);for(let i=0;i<7;i++)T1(-3+(i%2)*6,-49+i*4,-1+(i%2)*6,-51+i*4);E(0,-56,4,3.5,5)},
can(){C(6,-30,14,-46,-10,-46,-12,-30);C(17,-26,33,-26,30,-6,17,-6);P(1,-16,-10,-34,-34,-38,-32,-20,-4);E(-37,-34,3,6,2);P(1,-18,-30,18,-30,20,0,-20,0);T1(-19,-23,19,-23);T1(-20,-6,20,-6)},
flower(){P(1,-11,0,11,0,14,-15,-14,-15);Q(-15,-19,30,5,2);C(0,-19,-2,-32,1,-44);leaf(0,-22,15,-33,4.5);leaf(-1,-24,-15,-31,4.5,2);for(let i=0;i<8;i++){const a=i*.785;E(1+Math.cos(a)*11,-49+Math.sin(a)*11,5,5,0,1.2)}E(1,-49,7,7,3)},
lantern(){C(-7,-46,0,-60,7,-46);P(3,-10,-40,10,-40,5,-48,-5,-48);Q(-11,-40,22,33,0);Q(-14,-7,28,7,3);flame(0,-14,1.3);L(-11,-40,-11,-7);L(11,-40,11,-7);T1(0,-40,0,-29)},
snow(){P(3,-17,0,17,0,13,-10,-13,-10);E(0,-26,17.5,17.5,0);P(1,-9,-11,-9,-22,0,-30,9,-22,9,-11);Q(-3,-18,6,7,4);for(const[x,y]of[[-10,-33],[2,-38],[9,-31],[-4,-34],[12,-22],[-13,-24]])dot(x,y,1.2);C1(-13,-32,-10,-38,-6,-40)},
gram(){Q(-26,-18,46,18,2);E(-4,-19,17,3,3);C(12,-19,18,-32,8,-38);B(1,10,-32,0,-44,-10,-66,8,-76,30,-68,34,-48,16,-34);E(12,-62,17,12,3);C1(10,-34,8,-48,2,-62);C1(12,-34,20,-46,26,-55);L(20,-10,29,-10,29,-15)},
lamp(){E(0,-2,13,3,2);B(1,-4,-4,-10,-12,-7,-20,-2,-26,2,-26,7,-20,10,-12,4,-4);L(0,-26,0,-34);P(5,-12,-62,12,-62,21,-34,-21,-34);T1(-6,-62,-10,-34);T1(6,-62,10,-34);T1(-19,-38,19,-38)},
chair(){Q(-22,-92,6,92,1);Q(16,-92,6,92,1);B(1,-17,-88,0,-94,17,-88,17,-80,0,-84,-17,-80);for(const x of[-9,0,9])Q(x-2.5,-81,5,33,0);P(1,-25,-49,25,-49,28,-39,-28,-39);Q(-26,-39,5,39,1);Q(21,-39,5,39,2);L(-21,-18,21,-18)},
stool(){legs(17,22,0,3);B(1,-26,-24,-23,-36,-12,-41,12,-41,23,-36,26,-24,14,-19,-14,-19);C1(-25,-27,0,-23,25,-27);for(const x of[-10,0,10])E(x,-34,1.6,1.4,4);for(let x=-20;x<=20;x+=8)T1(x,-20,x-1,-14)},
wool(){L(-12,-24,16,-48);L(12,-24,-14,-50);dot(16,-48,2.4);dot(-14,-50,2.4);E(-12,-26,11,10,1);E(10,-27,12,11,2);C1(-20,-28,-11,-32,-4,-24);C1(1,-30,10,-36,20,-27);C1(2,-24,11,-28,20,-22);P(1,-27,-22,27,-22,20,0,-20,0);for(let y=-17;y<0;y+=6)T1(-24-y*.0,y,24,y);for(let x=-20;x<=20;x+=8)T1(x,-22,x*.85,0)},
fern(){for(const[a,b,w]of[[-34,-52,7],[34,-50,7],[-25,-76,7],[25,-78,7],[-3,-92,7],[-38,-30,6],[37,-28,6]])leaf(0,-28,a,b,w,Math.abs(a)<30?1:2);P(1,-19,-28,19,-28,14,0,-14,0);Q(-22,-34,44,8,2)},
standl(){E(0,-3,20,4,2);Q(-2,-98,4,95,2);P(5,-15,-136,15,-136,28,-98,-28,-98);T1(-8,-136,-14,-98);T1(8,-136,14,-98);for(let x=-24;x<=24;x+=6)T1(x,-98,x,-92);L(15,-98,15,-82);dot(15,-81,2)},
stand(){Q(-3,-134,6,128,2);C(-22,0,-10,-3,0,-14,10,-3,22,0);dot(0,-137,5);for(const q of[-1,1]){C(0,-116,q*14,-114,q*20,-126);C(0,-104,q*12,-100,q*17,-110);dot(q*20,-127,2.6)}B(2,8,-112,20,-108,27,-60,14,-54,4,-60);C1(14,-104,17,-80,15,-58);B(3,-26,-131,-22,-141,-12,-141,-8,-131);E(-17,-130,15,3,2)},
umbs(){L(-6,-40,-12,-74);C(-12,-74,-15,-82,-21,-76);L(6,-40,10,-78);C(10,-78,14,-86,19,-79);P(3,-3,-42,3,-42,1,-68,-1,-68);P(1,-16,-42,16,-42,13,0,-13,0);E(0,-42,16,3.5,3);C1(-14,-26,0,-22,14,-26);C1(-14,-15,0,-11,14,-15)},
boots(){for(const x of[-13,12])B(2,x-9,-44,x+8,-45,x+7,-16,x+10,-2,x-19,-1,x-18,-10,x-9,-15);L(-22,-37,-6,-38);L(3,-37,20,-38);L(-30,-1,-3,-1);L(-6,-1,22,-1)},
sack(){B(1,-9,-54,-26,-40,-31,-14,-24,-1,24,-1,31,-14,26,-40,9,-54);P(1,-12,-66,-4,-62,0,-68,5,-62,13,-65,8,-54,-8,-54);L(-10,-54,10,-54);C1(-8,-50,-12,-36,-10,-26);C1(6,-50,12,-38);Q(-11,-32,22,15,0);T1(-6,-25,6,-25)},
barrel(){B(1,-24,-68,-30,-36,-24,-2,24,-2,30,-36,24,-68);for(const x of[-14,-4,6,16])C1(x*.85,-68,x*1.15,-36,x*.85,-2);E(0,-68,24,5,2);C(-28,-52,0,-47,28,-52);C(-28,-20,0,-15,28,-20);C(-27,-56,0,-51,27,-56);C(-28,-16,0,-11,28,-16)},
horse(){C(-44,-8,-20,0,20,0,44,-8);C(-44,-13,-20,-5,20,-5,44,-13);P(1,-24,-7,-17,-7,-12,-32,-20,-32);P(1,14,-7,22,-7,22,-32,13,-32);B(1,-24,-40,-6,-46,20,-46,28,-38,24,-28,-18,-28);B(1,-24,-36,-32,-58,-44,-62,-46,-70,-34,-76,-24,-82,-20,-74,-10,-46);B(3,-24,-82,-12,-76,-6,-58,-4,-46,-14,-50,-18,-68);dot(-32,-70,1.9);C(27,-40,38,-38,36,-20);C(27,-38,34,-34,31,-18);P(3,-4,-48,14,-48,16,-36,-6,-36)},
dollh(){Q(-34,-62,68,62,0);P(2,-41,-62,0,-92,41,-62);L(-34,-32,34,-32);L(0,-62,0,-32);Q(-25,-54,16,15,2);Q(10,-54,16,15,2);T1(-17,-54,-17,-39);T1(18,-54,18,-39);Q(-8,-24,16,24,3);Q(16,-24,12,12,2);Q(-28,-24,12,12,2);E(0,-74,5,5,0)},
scope(){L(4,-60,-22,0);L(4,-60,30,0);L(4,-60,6,0);G.save();G.translate(4,-66);G.rotate(-.62);Q(-20,-8,54,16,1);Q(32,-10,10,20,3);Q(-34,-5,15,10,2);G.restore();dot(4,-61,4)},
bin(){B(0,-14,-44,-6,-54,6,-52,14,-44,8,-38,-8,-38);T1(-6,-48,2,-44);P(1,-20,-42,20,-42,14,0,-14,0);E(0,-42,20,4,0);C1(-9,-43,0,-50,9,-43);for(const x of[-12,-4,4,12])T1(x,-38,x*.75,0)},
tree(){P(1,-20,0,20,0,25,-26,-25,-26);Q(-27,-32,54,7,2);Q(-3,-62,6,30,2);B(1,-28,-66,-36,-88,-24,-110,0,-122,24,-112,36,-90,28,-66,0,-58);for(const[x,y]of[[-16,-82],[8,-74],[18,-96],[-6,-104],[-24,-98]])E(x,y,5.5,5.5,0);for(const[x,y]of[[-4,-88],[24,-80],[4,-110]])C1(x-5,y,x,y-4,x+5,y)},
barrow(){L(48,-34,14,-14);L(48,-30,20,-8);E(-34,-11,11,11,0);E(-34,-11,3,3,4);T1(-34,-22,-34,0);T1(-45,-11,-23,-11);P(1,-36,-46,30,-46,18,-14,-22,-14);L(16,-14,20,0);L(24,-18,28,0);L(-34,-11,-20,-16);B(3,-30,-46,-16,-58,2,-54,14,-59,26,-46);leaf(-6,-54,-14,-72,4);leaf(4,-54,14,-70,4)},
trunk(){Q(-43,-36,86,36,2);B(2,-44,-36,-44,-52,-30,-60,30,-60,44,-52,44,-36);L(-44,-36,44,-36);Q(-28,-60,7,60,0);Q(21,-60,7,60,0);Q(-7,-42,14,13,0);dot(0,-36,2.2);C(-44,-24,-51,-20,-44,-14)},
form(){L(0,-44,0,-6);C(-20,0,-8,-3,0,-12,8,-3,20,0);B(1,-15,-108,-24,-98,-18,-78,-21,-46,0,-42,21,-46,18,-78,24,-98,15,-108,6,-112,-6,-112);Q(-5,-119,10,8,1);dot(0,-121,4);T1(0,-111,0,-44);C1(-19,-78,0,-74,19,-78);C1(-22,-96,-10,-90,0,-95,10,-90,22,-96)},
wheel(){E(14,-56,31,31,-1);G.beginPath();E(14,-56,26,26,0);for(let i=0;i<8;i++)T1(14,-56,14+Math.cos(i*.785)*26,-56+Math.sin(i*.785)*26);E(14,-56,5,5,3);P(2,-42,-30,38,-22,38,-16,-42,-24);L(-32,-24,-38,0);L(28,-18,34,0);L(-2,-22,0,0);L(14,-54,20,-20);L(-32,-28,-32,-60);B(1,-32,-88,-24,-76,-26,-58,-38,-58,-40,-76)},
suitc(){C(-10,-44,-9,-53,9,-53,10,-44);Q(-32,-44,64,44,2);Q(-20,-44,6,44,0);Q(14,-44,6,44,0);P(0,-6,-30,9,-34,11,-18,-4,-14);E(3,-24,3.4,3.4,3)},
pic(){frame(62,54);C(-24,34,-12,24,-2,32,10,20,24,32);E(12,16,4.5,4.5,0);T1(-24,40,24,40);P(3,-14,36,-9,26,-4,36)},
oval(){L(-8,2,0,-7,8,2);dot(0,-7,2);E(0,29,23,29,2);E(0,29,17.5,23,0);B(3,-9,26,-10,15,0,10,10,15,9,26,5,20,-5,20);E(0,24,6.5,8,0);B(3,-13,48,-9,36,0,33,9,36,13,48,0,51);dot(-2.4,23,1);dot(2.4,23,1);C1(-2,28,0,29,2,28)},
portrait(){frame(104,78,8);tone(0);G.save();G.beginPath();G.rect(-44,8,88,62);G.clip();hatch(-44,8,88,30,4);// four of them, and one empty chair
 const who=(x,y,r,t,hair)=>{B(t,x-r*1.5,72,x-r*1.35,y+r*1.5,x,y+r*1.05,x+r*1.35,y+r*1.5,x+r*1.5,72);E(x,y,r,r*1.12,0,1.2);hair(x,y,r);dot(x-r*.36,y,1);dot(x+r*.36,y,1);C1(x-r*.3,y+r*.45,x,y+r*.6,x+r*.3,y+r*.45)};
 who(-30,33,8,3,(x,y,r)=>{E(x,y-r*1.25,4.5,4,0,1);C1(x-r,y-2,x-3,y-r,x,y-r*1.05,x+3,y-r,x+r,y-2)});who(-11,25,8.5,2,(x,y,r)=>{B(4,x-r,y-3,x-r*.7,y-r*1.4,x+r*.7,y-r*1.4,x+r,y-3,x,y-r*.7);B(4,x-4,y+4,x,y+2.5,x+4,y+4,x,y+5)});who(10,31,8,1,(x,y,r)=>{B(4,x-r*1.1,y+3,x-r,y-r,x,y-r*1.5,x+r,y-r,x+r*1.1,y+3,x+r*.6,y-r*.5,x-r*.6,y-r*.5)});who(0,50,6.5,0,(x,y,r)=>{E(x-r*1.3,y-1,3,3.5,4,1);E(x+r*1.3,y-1,3,3.5,4,1);C(x-r,y-2,x,y-r*1.3,x+r,y-2)});
 if(seated){Q(24,28,3,44,1);Q(39,28,3,44,1);G.save();G.translate(33,54);G.scale(.36,.36);lampYou(G,0,{light:.8,face:'open'});G.restore();E(33,60,6,5,4);G.fillStyle=PAPER;for(const q of[-2.2,2.2]){G.beginPath();G.arc(33+q,59,1.5,0,7);G.fill()}Q(21,64,24,4,2);G.restore();return}Q(24,28,3,44,1);Q(39,28,3,44,1);Q(24,28,18,6,2);Q(30,34,2.5,18,0);Q(35,34,2.5,18,0);P(0,21,52,44,52,46,58,20,58);G.restore()},
fish(){L(-12,3,0,-7,12,3);dot(0,-7,2);Q(-37,2,74,36,3);B(0,-28,20,-14,10,8,12,18,18,28,10,28,30,18,23,6,29,-14,30);dot(-19,18,2);C1(-10,13,-7,20,-10,27);for(const x of[-2,5,12])C1(x,16,x+3,20,x,24)},
map(){L(-40,0,40,0);Q(-43,-3,86,6,3);Q(-40,3,80,52,0);Q(-43,54,86,5,3);B(1,-32,20,-22,10,-8,14,-6,24,-16,32,-26,30);B(2,4,34,10,18,22,12,32,20,28,36,16,42);C1(-14,30,-4,40,6,36);for(let i=0;i<4;i++)T1(-40+i*20+10,3,-40+i*20+10,54);L(16,24,22,30);L(22,24,16,30)},
plate(){E(0,21,21,21,1);E(0,21,13,13,0);for(let i=0;i<10;i++)dot(Math.cos(i*.628)*17,21+Math.sin(i*.628)*17,1.2);C1(-6,23,0,16,6,23);dot(0,19,1.6)},
coat(){dot(0,2,3.5);C(-4,4,0,0,5,5);B(2,-10,8,-22,16,-25,86,-14,92,14,92,25,86,22,16,10,8,0,13);L(0,14,1,91);B(1,-19,18,-28,50,-24,64,-17,60,-14,30);B(2,19,18,28,50,24,64,17,60,14,30);for(const y of[32,46,60])dot(5,y,1.7);P(1,-10,8,0,16,10,8,6,24,0,17,-6,24)},
pan(){dot(0,1,2.4);Q(-3,2,6,30,2);E(0,47,17,17,3);E(0,47,12,12,6)},
ham(){L(0,0,0,12);C(-4,12,0,6,4,12);B(1,-4,12,4,12,8,24,17,40,14,58,2,66,-12,60,-17,44,-9,26);C(-13,48,-4,42,4,47,14,44);E(-1,55,4,3,0);T1(-8,30,8,28)},
garlic(){L(0,0,0,16);for(const[x,y]of[[-6,18],[6,24],[-6,34],[6,40],[0,52]]){B(0,x-8,y+5,x-3,y-3,x,y-8,x+3,y-3,x+8,y+5,x,y+9);C1(x-3,y+5,x-1,y-3);C1(x+3,y+5,x+1,y-3)}},
kite(){P(1,0,0,26,28,0,62,-26,28);L(0,0,0,62);L(-26,28,26,28);C(0,62,-8,70,4,76,-4,86);P(4,-9,68,-2,71,-8,76);P(4,8,74,1,76,7,81)},
bell(){L(0,0,0,8);C(-4,8,0,3,4,8);B(1,-6,9,6,9,9,24,16,36,-16,36,-9,24);L(-17,37,17,37);E(0,41,4,4,4)},
horns(){P(2,-10,24,10,24,7,42,0,46,-7,42);for(const q of[-1,1]){C(q*3,26,q*14,24,q*28,16,q*33,2);C(q*12,24,q*16,14,q*13,6);C(q*22,19,q*24,10,q*22,3);C(q*30,12,q*36,12,q*37,9)}},
net(){Q(-2.5,0,5,62,1);dot(0,2,3);C(-15,64,0,58,15,64);B(6,-15,64,15,64,13,80,2,97,-9,88);E(0,64,15,4,0)},
cage(){L(0,-40,0,6);dot(0,6,3);B(0,-23,62,-24,30,-14,12,0,6,14,12,24,30,23,62);for(const x of[-15,-7,0,7,15])C1(x*.3,8,x,28,x,62);P(3,-25,62,25,62,22,70,-22,70);L(-11,46,11,46);B(3,-6,45,-7,36,0,32,5,36,9,46);dot(-2,36,.8);E(0,32,0.1,0.1)},
mobile(){L(0,-42,0,10);L(-34,14,34,10);for(const[x,y,q]of[[-32,14,0],[-8,12,1],[14,11,2],[33,10,0]]){T1(x,y,x,y+22);if(q===0)P(5,...[0,1,2,3,4,5,6,7,8,9].flatMap(i=>{const a=i*.628-1.57,r=i%2?4.5:10;return[x+Math.cos(a)*r,y+32+Math.sin(a)*r]}));else if(q===1)B(1,x-2,y+22,x+7,y+26,x+8,y+36,x-2,y+42,x+3,y+32);else E(x,y+32,9,9,2)}},
chand(){L(0,-40,0,20);E(0,24,6,7,2);C(-50,30,-30,54,0,40,30,54,50,30);C(-26,30,-14,48,0,40,14,48,26,30);E(0,46,7,7,1);dot(0,56,3);for(const x of[-50,-26,26,50]){E(x,30,7,2.4,2);Q(x-3,16,6,13,0);flame(x,16,.75)}},
basket(){L(0,-40,0,2);L(0,2,-24,30);L(0,2,24,30);for(const[a,b]of[[-30,50],[30,52],[-20,64],[19,66],[0,60]])leaf(a*.4,30,a,b,5,2);B(1,-26,30,26,30,18,46,0,51,-18,46);for(const x of[-14,0,14])E(x,27,6.5,6,0);for(const x of[-14,0,14])dot(x,27,1.8)},
spoon(){Q(-2,-26,4,26,1);E(0,-36,8,11,1)},fork(){Q(-2,-28,4,28,1);P(1,-8,-46,-5,-46,-5,-34,-1.5,-34,-1.5,-46,1.5,-46,1.5,-34,5,-34,5,-46,8,-46,7,-28,-7,-28)},
salt(){P(1,-12,0,12,0,8,-28,-8,-28);B(2,-9,-28,-6,-36,6,-36,9,-28);for(const x of[-3,1,5])dot(x-1,-33,1);L(-5,-19,0,-9);C(3,-19,-4,-18,4,-12,-3,-9)},
button(){E(0,-18,18,18,1);E(0,-18,12,12,0);for(const x of[-4,4])for(const y of[-22,-14])dot(x,y,2)},
key(){E(0,-38,11,11,1);E(0,-38,5,5,0);Q(-2.5,-27,5,27,1);Q(2,-8,8,4,2);Q(2,-16,6,4,2)},
glove(){B(1,-12,0,-13,-20,-13,-40,-8,-42,-6,-26,-5,-46,0,-46,1,-26,4,-43,9,-41,8,-22,16,-30,20,-26,12,-10,11,0);Q(-13,-6,25,6,2)},
egg(){B(1,-14,-14,-10,-30,0,-38,10,-30,14,-14,8,-1,-8,-1)},pencil(){G.save();G.rotate(.35);Q(-5,-44,10,36,1);P(0,-5,-8,5,-8,0,3);dot(0,1,1.8);Q(-5,-51,10,7,3);T1(0,-44,0,-8);G.restore()},
sock(){B(1,-8,-46,10,-46,9,-20,6,-4,-14,-1,-22,-8,-18,-15,-7,-20);L(-8,-39,10,-39);C(-13,-14,-9,-8,-12,-1);C(8,-22,2,-16,5,-8)}
};
const SMALL={spoon:[18,48],fork:[18,48],salt:[26,38],button:[38,38],key:[24,50],glove:[36,48],egg:[30,38],pencil:[24,52],sock:[34,48]};
const dim=k=>K[k]?[K[k][1],K[k][2]]:SMALL[k];
// what it cannot hide. t: where the top of the thing is, and how wide
const TOPW={teapot:.55,candle:.5,vase:.5,bottle:.6,globe:.5,gram:.5,chair:.8,standl:.6,stand:.3,umbs:.8,kite:.3,cactus:.6,lamp:.6,scope:.3,wheel:.4,form:.5,horse:.35,garlic:.6,ham:.3,pan:.4,bell:.5,coat:.5,net:.4,jack:.5,boat:.3,flower:.6,wool:.8,horns:.3,can:.5};
const EYE={teapot:[0,-.42],cup:[-.02,-.42],clock:[0,-.55],chair:[0,-.86],lamp:[0,-.76],standl:[0,-.86],flower:[.02,-.76],candle:[0,-.55],stand:[0,-.62],umbs:[0,-.3],form:[0,-.72],scope:[.1,-.62],wheel:[.17,-.58],net:[0,.74],pan:[0,.73],cage:[0,.5],chand:[0,.62],gram:[-.1,-.13],horse:[-.02,-.44],boat:[0,-.15],cactus:[0,-.6],garlic:[0,.55],coat:[0,.3],inkpot:[0,-.22],barrow:[-.04,-.52],basket:[0,.58],mobile:[0,.2],jack:[0,-.24],globe:[.02,-.58],fern:[0,-.2],portrait:[0,.46],pic:[0,.5],oval:[0,.5],tree:[0,-.76],horns:[0,.76],scales:[0,-.12],vase:[0,-.3],bottle:[0,-.6],can:[0,-.36],snow:[0,-.6],bin:[0,-.45],glassh:[0,-.8],kite:[0,.36]};
const eyeball=(x,y,r,dx=0,dy=0)=>{G.fillStyle=PAPER;G.beginPath();G.arc(x,y,r,0,7);G.fill();G.strokeStyle=INK;G.lineWidth=1.5;G.stroke();dot(x+dx*r*.42,y+dy*r*.42,r*.5);G.fillStyle=PAPER;G.beginPath();G.arc(x+dx*r*.42-r*.16,y+dy*r*.42-r*.18,r*.16,0,7);G.fill()};
function marked(k,mark,ms,dx=0,dy=0){const[w,h]=dim(k),hg=K[k]&&hang(k),top=hg?0:-h,bot=hg?h:0,u=clamp(Math.min(w,h)*.44,17,27)*ms,tw=w*(TOPW[k]||.86)*.5,e=EYE[k]||[0,hg?.5:-.55];
 if(mark==='ears')for(const q of[-1,1]){const x=q*Math.max(tw*.62,u*.38),y=top+(k==='oval'||k==='plate'?14:11)*Math.max(.8,ms);B(1,x-u*.36,y+2,x-u*.2+q*u*.12,y-u*.75,x+q*u*.3,y-u*1.12,x+u*.34+q*u*.1,y-u*.55,x+u*.36,y+2);C1(x,y-1,x+q*u*.17,y-u*.75)}
 if(mark==='feet')for(const q of[-1,1]){const x=q*Math.max(w*.2,u*.5);L(x,bot-3,x+q*1,bot+u*.3);B(0,x-u*.42+q*u*.16,bot+u*.62,x-u*.3+q*u*.16,bot+u*.22,x+u*.3+q*u*.2,bot+u*.22,x+u*.5+q*u*.2,bot+u*.62);for(const z of[-.14,.12])T1(x+(z+q*.18)*u,bot+u*.6,x+(z+q*.18)*u,bot+u*.42)}
 if(mark==='tail'){const x=w*.42,y=hg?h*.75:-h*.2;C(x,y,x+u*.8,y+u*.2,x+u*1.25,y-u*.5,x+u*.8,y-u*1.15,x+u*1.3,y-u*1.6);B(3,x+u*.95,y-u*1.3,x+u*1.35,y-u*2.05,x+u*1.65,y-u*1.4,x+u*1.3,y-u*1.1)}
 if(mark==='arms')for(const q of[-1,1]){const x=q*w*.4,y=hg?h*.5:-h*.5,up=q>0?-1:.8;C(x,y,x+q*u*.7,y+u*.35*up,x+q*u*1.05,y+u*.9*up);const X=x+q*u*1.05,Y=y+u*.95*up;E(X,Y,u*.24,u*.24,0,1.3);for(const a of[-.6,0,.6])L(X+Math.cos(a+up*1.57)*u*.2,Y+Math.sin(a+up*1.57)*u*.2,X+Math.cos(a+up*1.57)*u*.5,Y+Math.sin(a+up*1.57)*u*.5)}
 if(mark==='eyes'){const r=u*.4;for(const q of[-1,1])eyeball(w*e[0]+q*r*1.08,h*e[1],r,dx,dy)}
 if(mark==='whisk'){const x=w*e[0],y=h*e[1];B(4,x-u*.2,y-u*.12,x+u*.2,y-u*.12,x,y+u*.16);for(const q of[-1,1])for(const a of[-.28,0,.28])C(x+q*u*.3,y+a*u*.5,x+q*u*.9,y+a*u*1.2,x+q*u*1.35,y+a*u*2.1);C(x-u*.32,y+u*.32,x-u*.15,y+u*.42,x,y+u*.18,x+u*.15,y+u*.42,x+u*.32,y+u*.32)}
}

// a thing with whatever is odd about it. Ears, toes, tails and arms grow from behind, eyes and whiskers sit in front
function thing(k,o={}){const m=o.mark,b=m&&m!=='eyes'&&m!=='whisk';if(b)marked(k,m,o.ms||1);seed(k.length*31+k.charCodeAt(0)*7+k.charCodeAt(1));A[k]();if(m&&!b)marked(k,m,o.ms||1,o.dx,o.dy);
 if(o.fed){const[w,h]=dim(k),e=EYE[k]||[0,-.5],x=w*e[0],y=h*e[1]-4;for(const q of[-1,1]){G.fillStyle=PAPER;G.beginPath();G.arc(x+q*7,y,5.4,0,7);G.fill();C(x+q*7-4,y+1,x+q*7,y-4,x+q*7+4,y+1)}B(4,x-7,y+8,x+7,y+8,x,y+15);B(0,x+1,y+11,x+7,y+10,x+6,y+18,x+1,y+17);for(let i=0;i<8;i++)dot(-w*.6+w*1.2*IR(),2+IR()*5,1.1+IR())}}

/* ---------- the Whatnot, its friends, the family ---------- */
// The Whatnot: a scribble with eyes. It has no shape of its own, so its edge never keeps still.  o: {look:[x,y], run, wide, sq, kind, arms}
function whatnot(g,t,o={}){G=g;const f=Math.floor(t*7),k=o.kind||'what',r=o.r||22,run=o.run?Math.sin(t*26):0,n=k==='hop'?15:13;seed(f*13+7);g.save();g.scale(1+(o.sq||0),1-(o.sq||0));
 const p=[],hh=k==='hum'?1.55:k==='bob'?.78:1.05;for(let i=0;i<n;i++){const a=i/n*6.283,q=r*(1+j(.07)+(i%2?.07:-.04));p.push(Math.cos(a)*q*(k==='bob'?1.25:1),-r*hh+Math.sin(a)*q*hh)}
 const ft=(x,l)=>{L(x,-4,x+l*3,3);B(4,x-6+l*3,7,x-4+l*3,2,x+4+l*3,2,x+8+l*3,7)};ft(-r*.38,run);ft(r*.34,-run);
 if(k==='hop')for(const q of[-1,1])C(q*r*.4,-r*1.9,q*r*.5,-r*2.7,q*r*1.1,-r*2.6);
 path(p,1,1);g.fillStyle=INK;g.fill();g.strokeStyle=INK;g.lineWidth=1.3;g.lineCap='round';g.beginPath();for(let i=0;i<26;i++){const a=IR()*6.283,q=r*(.9+IR()*.28),w=k==='bob'?1.25:1;g.moveTo(Math.cos(a)*q*.8*w,-r*hh+Math.sin(a)*q*.8*hh);g.quadraticCurveTo(Math.cos(a+.2)*q*1.12*w,-r*hh+Math.sin(a+.2)*q*1.12*hh,Math.cos(a+.42)*q*w,-r*hh+Math.sin(a+.42)*q*hh)}g.stroke();
 if(k==='what'){for(const q of[-1,1])B(4,q*r*.28,-r*1.75,q*r*.5,-r*2.45,q*r*.86,-r*2.35,q*r*.82,-r*1.6)}
 if(k==='hum'){Q(-r*.95,-r*3.05,r*1.9,4,4);Q(-r*.55,-r*3.75,r*1.1,r*.75,4)}
 const lk=o.look||[0,0],w=o.wide?1.22:1,bl=(t%3.7)<.13&&!o.wide,ey=-r*hh*1.12;for(const q of[-1,1]){const er=r*.33*w*(k==='pair'&&q>0?.8:1);if(bl||o.shut){g.strokeStyle=PAPER;g.lineWidth=2;g.beginPath();g.arc(q*r*.4,ey,er*.8,o.shut?.2:3.4,o.shut?2.9:6);g.stroke()}else{g.fillStyle=o.glow||PAPER;g.beginPath();g.arc(q*r*.4,ey,er,0,7);g.fill();dot(q*r*.4+lk[0]*er*.42,ey+lk[1]*er*.42,er*(o.wide?.34:.5))}}
 if(k==='bob'){g.strokeStyle=PAPER;g.lineWidth=1.6;for(const q of[-1,1]){g.beginPath();g.arc(q*r*.4,ey,r*.44,0,7);g.stroke()}}
 g.strokeStyle=PAPER;g.lineWidth=1.8;g.beginPath();const my=ey+r*.52;if(o.wide){g.ellipse(0,my,3,4,0,0,7)}else if(o.smile){g.arc(0,my-4,6,.35,2.8)}else{g.moveTo(-3,my);g.lineTo(3,my)}g.stroke();
 if(o.arms){g.strokeStyle=INK;g.lineWidth=3.2;for(const q of[-1,1]){const u=o.arms==='point'&&q<0?0:o.arms==='up'||q>0&&o.arms==='wave'?-1:.6;g.beginPath();g.moveTo(q*r*.8,-r);g.quadraticCurveTo(q*r*1.3,-r+u*6,q*r*1.55,-r+u*r*.9+(o.arms==='wave'&&q>0?Math.sin(t*9)*5:0));g.stroke()}}
 g.restore()}
// You. (Nobody has ever looked at you properly.)   the lamp the player carries: light 0..max
function lampYou(g,t,o={}){G=g;seed(41);const sh=o.shade||0,l=o.light??1,q=o.feet||0;g.save();if(o.lean)g.rotate(o.lean);
 if(q){for(const z of[-1,1]){const y=q*13;L(z*9,-6,z*10,y-4);B(0,z*10-9,y+3,z*10-6,y-6,z*10+6,y-6,z*10+11,y+3);T1(z*10-2,y+2,z*10-2,y-2);T1(z*10+3,y+2,z*10+3,y-2)}}
 E(0,-4,25,6,2);B(1,-8,-8,-20,-20,-16,-36,-5,-45,5,-45,16,-36,20,-20,8,-8);C1(-18,-26,0,-20,18,-26);Q(-9,-52,18,8,3);
 if(o.face){const e=o.face;for(const z of[-1,1])if(e==='shut')C(z*7-3,-31,z*7,-29,z*7+3,-31);else eyeball(z*7,-31,5,o.look?.[0]||0,o.look?.[1]||0);C(-4,-22,0,-20,4,-22)}
 // glass and flame
 B(0,-7,-52,-14,-66,-10,-84,-6,-98,6,-98,10,-84,14,-66,7,-52);const fl=(.35+.65*l)*(1+Math.sin(t*9)*.04+Math.sin(t*23)*.03);if(l>0){g.fillStyle=LAMP;g.beginPath();g.moveTo(0,-56-32*fl);g.quadraticCurveTo(10*fl,-56-10*fl,0,-54);g.quadraticCurveTo(-10*fl,-56-10*fl,0,-56-32*fl);g.fill();g.strokeStyle=INK;g.lineWidth=1.4;g.stroke()}
 // the shade
 if(!o.bare){const y=-72;g.save();g.globalAlpha=.93;P(l>0?5:2,-19,y-34,19,y-34,38,y+8,-38,y+8);g.restore();if(sh===0){for(const x of[-22,-8,8,22])T1(x*.5,y-34,x,y+8)}
  if(sh===1){E(0,y-12,11,11,0);E(0,y-12,7,7,0);L(8,y-4,16,y+4)}if(sh===2){for(const x of[-13,0,13])T1(x*.8,y-34,x*1.6,y+8);L(0,y+8,0,y+18);B(5,-4,y+18,4,y+18,7,y+28,-7,y+28);dot(0,y+30,2)}
  if(sh===3){Q(-20,y-14,14,13,2);Q(3,y-28,13,12,6);Q(9,y-8,15,12,1)}if(sh===4){Q(-19,y-38,38,6,3);for(let i=-3;i<4;i++)L(i*5,y-34,i*10,y+8)}if(sh===5){for(const[x,z]of[[-10,-22],[8,-14],[-18,-4],[19,-3],[0,-4],[3,-28]]){E(x,y+z,2.6,2.6,0,1)}}
  C(-38,y+8,-19,y+13,0,y+8,19,y+13,38,y+8)}
 g.restore()}
// the family. b: which of two poses
const HAIR={gran:(x,y)=>{E(x,y-17,8,7,0);B(0,x-13,y-1,x-13,y-11,x,y-16,x+13,y-11,x+13,y-1,x+9,y-8,x-9,y-8);for(const q of[-1,1])E(x+q*5,y,4.6,4.4,0,1.2)},pa:(x,y)=>{B(4,x-12,y-3,x-11,y-13,x,y-16,x+11,y-13,x+12,y-3,x+7,y-10,x-7,y-10);B(4,x-9,y+7,x,y+3,x+9,y+7,x,y+8)},ma:(x,y)=>{B(3,x-15,y+9,x-15,y-9,x,y-17,x+15,y-9,x+15,y+9,x+10,y-5,x,y-10,x-10,y-5)},girl:(x,y)=>{for(const q of[-1,1]){E(x+q*16,y-1,5.5,7,4)}B(4,x-12,y-1,x-11,y-12,x,y-15,x+11,y-12,x+12,y-1,x+6,y-8,x-6,y-8)}};
function head(who,x,y,o){E(x,y,12,12.5,0);HAIR[who](x,y);const c=o.up?-3:o.down?3:0;if(o.sleep){C(x-7,y,x-5,y+2,x-3,y);C(x+3,y,x+5,y+2,x+7,y)}else{dot(x-4.6+(o.side||0)*2,y+c*.4,1.5);dot(x+4.6+(o.side||0)*2,y+c*.4,1.5)}if(who!=='pa')C1(x-3,y+6,x,y+7.4,x+3,y+6);C1(x-1,y+2,x+1,y+3)}
function person(who,b,o={}){// foot in the middle at 0,0
 if(who==='gran'){// in her armchair, knitting
  B(2,-50,0,-54,-52,-40,-62,-36,-112,0,-124,36,-112,40,-62,54,-52,50,0);B(1,-32,-54,-29,-104,0,-114,29,-104,32,-54);Q(-46,0,9,7,3);Q(37,0,9,7,3);
  B(3,-22,-60,-20,-78,0,-84,20,-78,22,-60,28,-22,26,-2,-26,-2,-28,-22);head(who,0,-94+(b?2:0),{down:1,...o});B(1,-52,-54,-52,-46,-40,-44,-38,-56);B(1,52,-54,52,-46,40,-44,38,-56);
  B(2,-20,-74,-28,-52,-10,-42,-6,-50);B(2,20,-74,28,-52,10,-42,6,-50);const q=b?5:0;L(-20,-34-q,8,-54+q);L(20,-34-q,-8,-54+q);P(6,-9,-46,9,-46,11,-16-q,-11,-16-q);E(-14,4,8,4,4);E(14,4,8,4,4)}
 if(who==='pa'){// standing with his newspaper
  P(3,-13,-56,-2,-56,-3,0,-13,0);P(3,2,-56,13,-56,13,0,3,0);B(4,-20,4,-13,-4,-2,-4,-2,4);B(4,20,4,13,-4,2,-4,2,4);B(1,-19,-54,-20,-98,-9,-106,9,-106,20,-98,19,-54);head(who,0,-118+(b?1:0),{down:1,...o});P(4,-5,-104,0,-101,5,-104,5,-97,0,-101,-5,-97);
  const y=b?-3:0;P(0,-31,-96+y,0,-90+y,0,-56+y,-31,-62+y);P(1,31,-96+y,0,-90+y,0,-56+y,31,-62+y);for(let i=0;i<4;i++){T1(-26,-83+i*6+y,-5,-79+i*6+y);T1(5,-79+i*6+y,26,-83+i*6+y)}T1(-26,-90+y,-5,-86+y);E(-31,-76+y,4,5,0);E(31,-76+y,4,5,0)}
 if(who==='ma'){// with a tray and an apron
  P(1,-6,-14,-1,-14,-2,0,-7,0);P(1,2,-14,7,-14,7,0,2,0);E(-6,1,7,3.5,4);E(6,1,7,3.5,4);B(2,-14,-76,-17,-98,-8,-106,8,-106,17,-98,14,-76,27,-14,0,-9,-27,-14);B(0,-9,-92,9,-92,11,-72,16,-24,0,-20,-16,-24,-11,-72);L(-13,-74,13,-74);head(who,0,-118+(b?1.5:0),o);const q=b?-4:0;B(2,-17,-98,-27,-78,-20,-68+q,-13,-76);B(2,17,-98,27,-78,20,-68+q,13,-76);Q(-30,-72+q,60,5,3);G.save();G.translate(0,-72+q);G.scale(.5,.5);A.teapot();G.restore()}
 if(who==='girl'){// on the floor with a book
  B(1,-15,-14,-16,-42,-6,-50,6,-50,16,-42,15,-14);B(0,-34,-2,-20,-20,0,-14,20,-20,34,-2,0,2);head(who,0,-62+(b?2:0),{down:1,...o});B(1,-15,-42,-22,-24,-10,-20,-8,-28);B(1,15,-42,22,-24,10,-20,8,-28);P(0,-20,-32,0,-26,0,-8,-20,-14);P(1,20,-32,0,-26,0,-8,20,-14);L(b?6:1,-26,b?14:3,-30);E(-30,0,7,4,4);E(30,0,7,4,4)}
}
// The dog. look: -1..1 where it looks, up: it has noticed something
function dog(g,t,look,up){G=g;seed(up?Math.floor(t*6):3);const w=up?Math.sin(t*16)*7:0;C(18,-12,30,-18,32+w,-30);B(1,-14,-2,-16,-22,-6,-32,8,-30,20,-18,21,-1);E(-10,-1,7,4,0);E(6,-1,7,4,0);B(3,6,-24,18,-20,17,-8,8,-10);
 const x=look*7-4,y=-39-(up?3:0);B(3,x-11,y-8,x-20,y-(up?14:2),x-18,y+(up?-2:12),x-10,y+4);B(1,x-13,y-9,x,y-14,x+13,y-9,x+13,y+6,x,y+13,x-13,y+6);B(3,x+11,y-8,x+20,y-(up?14:2),x+18,y+(up?-2:12),x+10,y+4);dot(x-4+look*3,y-2,1.8);dot(x+5+look*3,y-2,1.8);B(4,x-4+look*4,y+3,x+4+look*4,y+3,x+look*4,y+7);if(up)L(x+look*3,y+8,x+look*3,y+11);else C1(x-3+look*3,y+10,x+look*3,y+9,x+3+look*3,y+10)}

/* ---------- the rooms behind the things. X0, X1, Y0, Y1: how far the screen goes beyond the 400 x 524 picture ---------- */
let X0=0,X1=400,Y0=0,Y1=524;
const FL=338;
const wall=(f,dx,dy)=>{G.strokeStyle=INK;for(let y=Math.floor(Y0/dy)*dy,r=Math.floor(Y0/dy);y<FL;y+=dy,r++)for(let x=Math.floor(X0/dx)*dx-dx;x<X1+dx;x+=dx)f(x+(r&1?dx/2:0),y)};
const boards=(y=FL,gap=22)=>{G.fillStyle=PAPER;G.fillRect(X0,y,X1-X0,Y1-y);L(X0,y,X1,y);let h=gap*.6;for(let q=y+h;q<Y1;q+=h){T1(X0,q,X1,q);for(let x=X0+IR()*90;x<X1;x+=80+IR()*90){T1(x,q-h,x-3,q);if(IR()<.5)C1(x+14,q-h*.5,x+30,q-h*.4,x+50,q-h*.55)}h=Math.min(46,h*1.18)}hatch(X0,y,X1-X0,16,3.4,0)};
const skirt=(h=16)=>{Q(X0-9,FL-h,X1-X0+18,h,0);T1(X0,FL-h+4,X1,FL-h+4)};
const cornice=()=>{G.fillStyle=PAPER;G.fillRect(X0,Y0,X1-X0,26-Y0);{const n=9,yy=16;for(let i=-n;i<=n;i++)L(200+i*30,Y0,200+i*46,yy);for(let i=-n;i<n;i++)if(i&1){G.save();path([200+i*30,Y0,200+(i+1)*30,Y0,200+(i+1)*46,yy,200+i*46,yy],0,1);G.clip();hatch(200+i*46-40,Y0,130,yy-Y0,5,.1);G.restore()}hatch(X0,2,X1-X0,14,3,.05);hatch(X0,Y0,X1-X0,(16-Y0)*.6,6,-.5)}L(X0,16,X1,16);L(X0,25,X1,25);T1(X0,21,X1,21)};
const tableA=(x,y,w,h,t=1)=>{for(const q of[x+8,x+w-14])Q(q,y+8,6,h-8,t);hatch(x+14,y+12,w-28,h*.4,4,0);Q(x-4,y,w+8,8,t);};
const shelf=(x,y,w)=>{Q(x,y,w,7,2);for(const q of[x+12,x+w-16])P(1,q,y+7,q+5,y+7,q+5,y+20);T1(x+4,y+11,x+w-4,y+11);hatch(x+4,y+9,w-6,6,3)};
const rug=(x,y,a,b)=>{E(x,y,a,b,0);E(x,y,a*.9,b*.84,6);E(x,y,a*.62,b*.56,0);for(let i=0;i<14;i++){const q=i/14*6.283;E(x+Math.cos(q)*a*.77,y+Math.sin(q)*b*.7,5,3,0,1)}};
const lit0=(x,y,w,h)=>{G.fillStyle=PAPER;G.fillRect(x,y,w,h)};
const dtable=()=>{const fx0=FX;FX=WX;for(const x of[84,306])Q(x,340,9,70,2);const p=[62,326,58,372];for(let i=0;i<15;i++)p.push(58+i*20.3,i%2?374:362);p.push(342,372,338,326);P(0,...p);E(200,320,140,10,0);hatch(66,336,268,30,5,1.5);for(const x of[96,150,206,262,312])C1(x,332,x-4,348,x+2,366);FX=fx0};
const BG={
parlor(){wall((x,y)=>{C1(x,y+13,x-6,y+3,x,y-7,x+6,y+3,x,y+13);dot(x,y-10,1.1)},34,30);cornice();skirt();boards();FX=WX;rug(214,440,170,54);
 Q(42,222,150,FL-222,0);for(let y=232,r=0;y<FL;y+=13,r++)for(let x=42+(r&1?-12:0);x<192;x+=25)T1(Math.max(43,x),y,Math.max(43,x),Math.min(FL,y+13)),r&&0;for(let y=232;y<FL;y+=13)T1(43,y,191,y);
 B(4,80,FL,80,280,92,262,117,254,142,262,154,280,154,FL);hatch(80,254,74,84,3);Q(28,212,178,11,1);Q(36,223,162,6,2);for(const[x,s]of[[104,1.6],[118,2.5],[132,1.7]])own(X=>flame(X,FL-6,s),x);Q(92,FL-9,52,7,3);Q(66,FL-3,104,10,2);tableA(284,304,92,92)},
dining(){wall((x,y)=>{T1(x,y-15,x,y+15);T1(x+5,y-15,x+5,y+15)},24,30);Q(X0-9,246,X1-X0+18,FL-246,0);for(let x=Math.floor(X0/58)*58;x<X1;x+=58){Q(x+6,258,46,62,0);hatch(x+38,260,13,58,3)}L(X0,250,X1,250);cornice();skirt(10);boards();FX=WX;
 Q(300,214,96,118,1);Q(296,208+6,104,8,2);Q(306,228,40,42,0);Q(350,228,40,42,0);dot(342,250,2);dot(354,250,2);Q(306,276,84,20,0);dot(348,286,2);
 dtable()},
hall(){wall((x,y)=>{P(0,x,y-11,x+8,y,x,y+11,x-8,y);dot(x,y,1.2)},30,28);cornice();skirt();G.fillStyle=PAPER;boards(FL,26);
 for(let y=FL,h=16;y<Y1;y+=h,h*=1.25)for(let i=-14;i<16;i++)if((i+Math.round(Math.log(h/16)/Math.log(1.25)))&1){const k=(y-FL+90)/90,k2=(y+h-FL+90)/90;G.save();path([200+i*26*k,y,200+(i+1)*26*k,y,200+(i+1)*26*k2,y+h,200+i*26*k2,y+h],0,1);G.clip();hatch(200+i*26*k2-30,y,90*k2,h,3.4);G.restore()}
 FX=WX;Q(104,54,192,166,2);Q(110,60,180,154,0);B(1,176,54,182,38,200,30,218,38,224,54);for(const[x,y]of[[104,54],[296,54],[104,220],[296,220]])E(x,y,8,8,1);tableA(82,256,254,130)},
pantry(){wall((x,y)=>{T1(x-15,y,x+15,y);T1(x,y,x,y+15)},30,15);cornice();skirt(8);boards(FL,28);FX=WX;shelf(20,142,166);shelf(236,142,160);shelf(20,226,166);shelf(236,226,160);T1(150,46,236,46);Q(146,42,94,7,2);
 Q(24,300,60,38,0);Q(312,296,74,42,0);T1(24,319,84,319);B(4,120,FL-8,120,322,128,314,136,322,136,FL-8);dot(125,325,.01);G.fillStyle=PAPER;for(const x of[125,131]){G.beginPath();G.arc(MX(x),324,1.5,0,7);G.fill()}},
nursery(){wall((x,y)=>{if((Math.round(x/19)+Math.round(y/34))%2)P(0,...[0,1,2,3,4,5,6,7,8,9].flatMap(i=>{const a=i*.628-1.57,r=i%2?2.6:6;return[x+Math.cos(a)*r,y+Math.sin(a)*r]}));else dot(x,y,1.3)},38,34);cornice();skirt();boards();FX=WX;rug(200,448,150,46);
 Q(24,254,176,84,1);Q(18,250+4,188,8,2);for(const x of[32,116])for(const y of[266,302]){Q(x,y,76,30,0);dot(x+38,y+15,2.4)}tableA(256,260,136,78);Q(180,112,74,98,2);Q(186,118,62,86,0);hatch(186,118,62,86,3);L(217,118,217,204);L(186,160,248,160);E(204,140,9,9,5);},
study(){wall((x,y)=>{T1(x,y-17,x,y+17)},13,34);cornice();skirt();boards();FX=WX;rug(206,446,160,46);shelf(32,176,116);shelf(276,176,118);
 Q(100,300,220,92,0);Q(94,292,232,10,2);for(const x of[106,250])for(const y of[308,334,360]){Q(x,y,64,22,1);dot(x+32,y+11,2.2)}Q(176,308,68,84,3)},
glass(){G.fillStyle=PAPER;G.fillRect(X0,Y0,X1-X0,FL-Y0);for(let i=0;i<9;i++){const x=X0+(X1-X0)*(i+.5)/9;leaf(x,FL,x+j(40),150+j(60),14,1)}G.fillStyle=PAPER;G.globalAlpha=.55;G.fillRect(X0,Y0,X1-X0,FL);G.globalAlpha=1;for(let x=Math.floor(X0/57)*57;x<X1;x+=57)Q(x-2.5,Y0-9,5,FL-Y0+9,0);for(let y=Math.floor(Y0/74)*74;y<230;y+=74)Q(X0-9,y-2,X1-X0+18,4,0);for(let i=0;i<14;i++){const x=X0+IR()*(X1-X0),y=Y0+IR()*(200-Y0);T1(x,y+16,x+12,y);T1(x+5,y+18,x+17,y+2)}cornice();
 boards(FL,30);for(let i=0;i<60;i++)dot(X0+IR()*(X1-X0),FL+12+IR()*(Y1-FL),.8);FX=WX;tableA(22,238,356,100);Q(30,300,340,7,1)},
attic(){G.fillStyle=PAPER;G.fillRect(X0,Y0,X1-X0,FL-Y0);for(let i=-9;i<26;i++){const x=i*28;T1(200+(x-200)*.35,Y0,x,FL)}hatch(X0,Y0,X1-X0,FL-Y0,6,.2);for(const q of[-1,1]){P(2,200+q*60,Y0,200+q*82,Y0,200+q*262,FL,200+q*232,FL)}Q(X0-9,16,X1-X0+18,14,2);
 E(196,142,50,50,2);E(196,142,41,41,3);L(196,101,196,183);L(155,142,237,142);boards(FL,32);FX=WX;Q(18,312,366,9,2);for(const x of[26,196,360])Q(x,321,14,54,1)}
};

/* ---------- sound ---------- */
let AC=null,OUT,MUS,muted=false,NB;
const LIM=()=>AC&&AC.state==='running'&&!muted;
function wake(){if(muted)return;if(!AC){const Z=window.AudioContext||window.webkitAudioContext;if(!Z)return;try{AC=new Z()}catch(e){return}const c=AC.createDynamicsCompressor();OUT=AC.createGain();OUT.gain.value=.8;OUT.connect(c);c.connect(AC.destination);MUS=AC.createGain();MUS.gain.value=.5;MUS.connect(OUT);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended'&&!asleep){const p=AC.resume();p&&p.catch(()=>{})}}
function tone1(f,t,d,v,type='sine',to=0,out=OUT,pan=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);o.start(a);o.stop(a+d+.03)}
function noise(t,d,v,f,q=1,to=0){if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),a=AC.currentTime+t;s.buffer=NB;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,a);if(to)b.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.03,d/3));g.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(b);b.connect(g);g.connect(OUT);s.start(a,Math.random()*.5);s.stop(a+d+.03)}
const SND={
off(){tone1(900,0,.03,.12,'square');tone1(420,.02,.09,.1,'triangle',240);noise(.03,.6,.05,500,.8,240)},
on(){tone1(1300,0,.03,.12,'square');tone1(520,.02,.1,.1,'triangle',700)},
press(){noise(0,.04,.06,1800,2)},
squeak(p=1,kind='what'){const f=(kind==='hum'?330:kind==='bob'?420:kind==='pair'?980:760)*p;tone1(f,0,.09,.2,'triangle',f*1.9);tone1(f*1.8,.09,.13,.16,'triangle',f*1.05);noise(.05,.22,.09,900,1,2600)},
run(){for(let i=0;i<6;i++)noise(i*.06,.035,.06,1500+(i%2)*500,3)},
right(n){const s=[523,587,659,784,880,1047,1175,1319,1568],a=s[Math.min(n,6)];tone1(a,.1,.5,.13,'sine');tone1(a*2,.1,.35,.05);tone1(a*1.5,.2,.5,.08)},
neu(){[784,988,1175,1568].forEach((f,i)=>tone1(f,.25+i*.09,.6,.09))},
find(){[659,880,1109,1319,1760].forEach((f,i)=>{tone1(f,.3+i*.1,.7,.09);tone1(f*2,.3+i*.1,.4,.03)})},
up(){tone1(400,.3,.4,.1,'triangle',900);noise(.3,.4,.05,700,1,2200)},
wrong(){tone1(290,0,.16,.16,'triangle',230);tone1(240,.12,.25,.13,'triangle',205);noise(0,.12,.05,600,1)},
soft(){tone1(480,0,.08,.08,'triangle',420)},
out(){tone1(520,0,.9,.12,'triangle',210);noise(.1,1,.09,700,.7,260)},
woof(){tone1(330,0,.07,.16,'sawtooth',250);noise(0,.08,.1,700,1.5)},
draft(){noise(0,1.5,.05,500,3,1100)},
walk(){for(let i=0;i<3;i++)noise(i*.13,.06,.09,420,2)},
tear(){for(let i=0;i<9;i++)noise(i*.028,.04,.12,2200+i*160,1.5)},
page(){noise(0,.18,.08,1700,.8,3200)},
thunder(){noise(0,2.2,.09,330,.7,220);noise(.3,1.5,.05,480,.8,260)},
eat(){for(let i=0;i<3;i++)noise(i*.08,.05,.14,2100,2)},
gasp(){noise(0,.3,.11,900,1.5,2300)},
end(){[523,659,784,659,1047].forEach((f,i)=>tone1(f,i*.17,.9,.09,'triangle'))},
bell(p){tone1(1568,0,.6,.06,'sine',0,OUT,p);tone1(2350,0,.4,.03,'sine',0,OUT,p)}
};
const snd=(n,...a)=>{if(LIM())try{SND[n](...a)}catch(e){}};
// a small music box, never twice the same. Each room has its own mood
const MOOD=[[220,[0,3,5,7,10],.74],[247,[0,3,5,7,8],.68],[208,[0,2,3,7,8],.86],[262,[0,2,4,7,9],.6],[294,[0,2,4,7,9],.5],[196,[0,3,5,7,10],.84],[233,[0,2,4,6,9],.72],[208,[0,1,5,7,8],.95]];
let mT=0,mN=0,mP=3,mR=rng(3);
function music(dt,r,quiet){if(!LIM())return;mT-=dt;if(mT>0)return;const[b,sc,sp]=MOOD[r]||MOOD[0];mT=sp*.5;const beat=mN%6,bar=Math.floor(mN/6)%8;mN++;const nt=n=>b*2**(Math.floor(n/5)+sc[((n%5)+5)%5]/12);if(quiet&&beat)return;
 if(beat===0)tone1(nt([0,3,1,2,0,3,4,2][bar]),0,1.7,.075,'triangle',0,MUS);if(beat===2||beat===4)tone1(nt([2,5,3,4,2,5,6,4][bar]+(beat===4?2:0)),0,.8,.028,'triangle',0,MUS);
 if(mR()<(beat%2?.24:.62)&&bar!==7){mP=clamp(mP+Math.floor(mR()*5)-2,2,11);const f=nt(mP+5);tone1(f,0,1.3,.05,'sine',0,MUS);tone1(f*3,0,.3,.011,'sine',0,MUS)}}

/* ---------- state ---------- */
const $=i=>document.getElementById(i),cv=$('c'),ctx=cv.getContext('2d'),KEY='that-was-not-a-lamp-1',OKEY='that-was-not-a-lamp-options';
let m,S=null,H1=null,LS=null,MODE='night',W=0,H=0,D=1,sc=1,ox=0,oy=0,ST=0,SB=0,clock=0,held=false,asleep=false,SPEED=1,card=null;
const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)')}catch(e){return{matches:false}}})();
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const save=()=>{store(KEY,m)};
/* ---------- size ---------- */
let UI=1,bgs=[],spr=new Map(),dusk=null,minis={},houseArt=null,cells=[],slow=0,cap2=2;
function size(){W=Page.innerWidth||390;H=Page.innerHeight||844;const q=getComputedStyle($('probe'));ST=parseFloat(q.paddingTop)||0;SB=parseFloat(q.paddingBottom)||0;D=Math.min(cap2,Math.max(1,window.devicePixelRatio||1));if(W*H*D*D>5e6)D=Math.max(1,Math.sqrt(5e6/(W*H)));
 document.documentElement.style.setProperty('--st',ST+'px');document.documentElement.style.setProperty('--sb',SB+'px');cv.width=Math.round(W*D);cv.height=Math.round(H*D);
 const top=ST+44,bot=H-SB-46,av=bot-top;sc=Math.min(W/408,av/506,2.1);ox=(W-400*sc)/2;oy=top+(av-506*sc)*.46-8*sc;X0=-ox/sc-2;X1=(W-ox)/sc+2;Y0=-oy/sc-2;Y1=(H-oy)/sc+2;UI=W>=1000&&H>=700?clamp(H/720,1,1.4):1;document.documentElement.style.setProperty('--z',UI);widen(W<700?1:clamp((X1-X0)*.8/408,1,1.8));bgs=[];spr.clear();dusk=null;minis={};houseArt=null;layHouse();if(card&&card.again)card.again()}
// the window changed: whatever is in the room moves along
function widen(k){const q=k/WX;if(q===1)return;const f=o=>{if(o&&o.x!=null)o.x=200+(o.x-200)*q},all=new Set();setWide(k);if(S)S.items.forEach(i=>all.add(i));if(slide)slide.items.forEach(i=>all.add(i));if(LS)LS.items.forEach(i=>all.add(i));if(H1){for(const l of[H1.items,H1.places,H1.crumbs])l.forEach(i=>all.add(i));all.add(H1);all.add(H1.go);H1.look=200+(H1.look-200)*q;H1.speed*=q;H1.wide*=q}for(const a of actors)all.add(a);all.add(handAt);all.add(bubble);all.forEach(f)}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
function paintBg(g,r){G=g;LW=1.6;HG=1;seed(r*17+3);G.fillStyle=PAPER;G.fillRect(X0,Y0,X1-X0,Y1-Y0);BG[ROOMS[r].id]();FX=1}
function bg(r){let b=bgs.find(q=>q.r===r);if(!b){const c=mk(W*D,H*D),g=c.getContext('2d');g.setTransform(sc*D,0,0,sc*D,ox*D,oy*D);paintBg(g,r);b={r,c};bgs.push(b);if(bgs.length>3)bgs.shift()}return b.c}
// one thing, drawn once and kept
function sprite(k,s,o={}){const key=k+'|'+s.toFixed(2)+'|'+(o.mark||'')+(o.ms||'')+(o.fed||'')+(o.b??'')+(o.up||'')+(seated&&k==='portrait'?'s':'');let q=spr.get(key);if(q)return q;if(spr.size>220)spr.clear();
 const[w,h]=o.who?[130,136]:dim(k),p=36,hg=!o.who&&K[k]&&hang(k),pt=hg&&K[k][0]==='C'?60:p,cw=w+p*2,ch=h+pt+p,z=s*sc*D,c=mk(cw*z,ch*z),g=c.getContext('2d');g.setTransform(z,0,0,z,cw/2*z,(hg?pt:h+pt)*z);G=g;LW=1.6/Math.sqrt(s);HG=1;if(o.who){seed(9);person(o.who,o.b,{up:o.up})}else thing(k,o);LW=1.6;q={c,x:-cw/2*s,y:-(hg?pt:h+pt)*s,w:cw*s,h:ch*s};spr.set(key,q);return q}
const put=(g,q)=>g.drawImage(q.c,q.x,q.y,q.w,q.h);
/* ---------- effects ---------- */
let fx=[],actors=[],shake=0,black=0,iris=9,hint=null,drag=0,slide=null,lens=null,dogUp=0,dogLook=0,label=null,bubble=null,lampPop=0,flashT=0,handAt=null,lampLight=1,pressed=null,later=[];
const after=(t,f)=>later.push({t,f});
const puff=(x,y,n=12,v=1)=>{for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.5,q=(40+Math.random()*80)*v;fx.push({k:'curl',x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-20,t:0,l:.5+Math.random()*.35,r:5+Math.random()*8,s:Math.random()*99})}};
const sparks=(x,y,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,q=60+Math.random()*150;fx.push({k:'star',x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-60,t:0,l:.7+Math.random()*.5,r:3+Math.random()*5})}};
const LINES={gran:['Lovely evening. Nothing ever happens here.','Did that lamp just sigh? No. Lamps do not sigh.','Knit one, purl one, who moved my wool?','I have always said this house has good furniture.'],pa:['It says here that nothing is going on.','Hm. The chairs seem well rested.','Page four. A teapot was seen running.','Someone should really dust that lamp.'],ma:['Tea? I made one pot. Now I have two.','Who ate the pie? The pie, probably.','I counted the jars twice. Different answers.','Such a helpful lamp. It is always just there.'],girl:['Shh. I am at the good part.','My bear winked. He does that.','In my book the furniture is ALSO strange.','Good night, lamp.']};
const WRONG=['Just a thing. A real one.','It is what it is.','That one is honest.','No. But it was polite to ask.'];
let lineN=0,folkPose=0;
/* ---------- night ---------- */
function startNight(r,seedN){MODE='night';H1=LS=null;closeCard();fx=[];actors=[];later=[];slide=null;drag=0;lens=null;label=null;bubble=null;hint=null;handAt=null;dogUp=0;S=night(m,r,seedN);black=0;iris=9;nav();save()}
function events(){for(const e of S.ev.splice(0)){
 if(e.e==='added'){label={t:0,l:2.6,s:'New in here: '+e.name};sparks(e.it.x,midY(e.it.k,e.it.y,e.it.s),7)}
 if(e.e==='off'){snd('off');black=1;hint=null;label=null;bubble=null;lens=null;folkPose^=1}
 if(e.e==='on'){black=0;iris=e.already?9:0;if(!e.already)snd('on');else label={t:0,l:2.6,s:'It is already here.'};if(m.shade===2){const me=S.items.filter(i=>i.me);after(.5,()=>snd('bell',clamp((me[0].x-200)/200,-1,1)))}}
 if(e.e==='blink'){black=1;snd('press');after(.16,()=>{black=0;iris=RM.matches?9:0})}
 if(e.e==='hint'){const me=S.items.find(i=>i.me);if(!me)continue;if(S.first&&S.round<2)handAt={x:me.x,y:midY(me.k,me.y,me.s),t:0,how:'tap'};else{dogUp=1;dogLook=me.x>196?1:-1;snd('woof');hint={t:-4.5,me}}}
 if(e.e==='soft'){snd('soft');wig(e.it);if(m.shade===3)label={t:0,l:1.6,s:'The patch took that one.'}}
 if(e.e==='wrong'){snd('wrong');wig(e.it);lampPop=-1;const b=midY(e.it.k,e.it.y,e.it.s);fx.push({k:'x',x:e.it.x,y:b,vx:0,vy:0,t:0,l:.7,r:15});if(Math.random()<.4)say1({x:e.it.x,y:b-30},WRONG[lineN++%4])}
 if(e.e==='out'){snd('out');say1({x:200,y:446},'Oh. Bedtime, then.')}
 if(e.e==='got')gotIt(e);
 if(e.e==='follow'){handAt=null;after(.05,()=>{bg(S.path[S.plan[S.round].room])})}
 if(e.e==='end'){save();const s=S;after(s.won?.5:.2,()=>nightCard(s))}}}
function gotIt(e){const it=e.it,s=it.s*(it.gs||1),y=midY(it.k,it.y,s),n=e.last&&S.plan[S.round+1]&&S.plan[S.round+1].room!==S.p.room,endr=e.last&&!S.plan[S.round+1];hint=null;handAt=null;dogUp=0;lens=null;
 snd('squeak',1+Math.random()*.15,e.who);after(.14,()=>snd('right',S?S.row:1));after(.45,()=>snd('run'));puff(it.x,y,14);sparks(it.x,y,e.neu?14:6);if(e.neu)snd('neu');if(e.up){snd('up');lampPop=1}
 const w={k:e.who,x:it.x,y:Math.max(it.y,hang(it.k)?it.y+K[it.k][2]:it.y),t:0,d:n?S.dirs[S.p.room]:it.x>200?1:-1,gone:n||endr,seed:Math.random()*9};if(e.hop){w.to=e.hop;w.hopIn=1}actors.push(w);if(e.who==='pair')actors.push({...w,x:w.x+16,t:-.12});
 label={t:0,l:e.neu?2.2:1.5,s:e.name,neu:e.neu};if(e.find!=null){after(.2,()=>{snd('find');fx.push({k:'keep',i:e.find,x:200,y:250,vx:0,vy:0,t:0,l:2.6,r:0})})}
 if(e.shade)S.newShade=e.shade;if(e.shade)after(1.2,()=>{label={t:0,l:2.4,s:'A new lampshade! '+SHADES[e.shade][0],neu:1}});if(e.met)after(.9,()=>{label={t:0,l:2.4,s:'That was somebody else! That was '+FOLK[e.who].n+'.',neu:1}});save()}
const wig=it=>{fx.push({k:'wig',id:it,t:0,l:.4})};
const say1=(p,s,l=2.4)=>{bubble={x:p.x,y:p.y,s,t:0,l:l+s.length*.03}};
/* ---------- drawing the night ---------- */
function glowAt(){return S?.45+.55*S.light/S.max:1}
function itemDraw(g,it,r,zoom){const t=clock;if(it.gone)return;const w=fx.find(f=>f.k==='wig'&&f.id===it);let k=it.k,s=it.s,gs=it.gs||1,sx=1,sy=1,a=0,dx=0;
 const by=it.y;g.save();g.translate(it.x,by);const[,,h]=K[k],hg=hang(k);
 if(ROOMS[r].trick==='beat'&&K[k][0]!=='W'){const q=Math.sin(t*2.6)*(RM.matches?.035:.06);a=it.beat?-q*1.5:q}
 if(w)a+=Math.sin(w.t*40)*.09*(1-w.t/w.l);if(pressed===it){sx=1.06;sy=.93}
 if(it.fed){sx*=1.38;sy*=1.05}if(it.me&&zoom)dx=Math.sin(t*46)*1.3;
 if(it.pop){const q=clamp((t-it.pop)/.3,0,1);sy*=1+Math.sin(q*9)*.2*(1-q);sx*=1-Math.sin(q*9)*.16*(1-q)}
 g.translate(dx,0);g.rotate(a);g.scale(sx*gs,sy*gs);if(it.rot){g.translate(0,hg?h*s:-h*s);g.scale(1,-1)}if(it.flip)g.scale(-1,1);
 put(g,sprite(k,s,{mark:it.mark==='eyes'?undefined:it.mark,ms:it.ms,fed:it.fed}));
 if(it.mark==='eyes'||it.look){const e=EYE[k]||[0,hg?.5:-.55],p=eyesTo(it.x,by);const[w0,h0]=dim(k),u=clamp(Math.min(w0,h0)*.44,17,27)*(it.ms||1.05)*.42*s;G=g;const bl=(t%4.3)<.12;for(const q of[-1,1])if(!bl)eyeball((w0*e[0])*s+q*u*1.08,h0*e[1]*s,u,p[0],p[1]);else{G.strokeStyle=INK;G.lineWidth=2;G.beginPath();G.moveTo(w0*e[0]*s+q*u*1.08-u*.8,h0*e[1]*s);G.lineTo(w0*e[0]*s+q*u*1.08+u*.8,h0*e[1]*s);G.stroke()}}
 g.restore()}
let ptr=[200,480];const eyesTo=(x,y)=>{const a=ptr[0]-x,b=ptr[1]-y,d=Math.hypot(a,b)||1;return[a/d,b/d]};
const foot=it=>hang(it.k)?0:it.y;
function scene(g,r,items,o={}){// everything in a room, in the order of depth
 g.drawImage(bg(r),-ox/sc,-oy/sc,W/sc,H/sc);const R=ROOMS[r],fl=o.noFolk?[]:R.folk;
 if(R.mirror)mirror(g,r,items,o);if(o.light!=null)light(g,o.lx??LX,o.ly??LY-70,o.light);if(R.id==='attic'&&!o.plain)storm(g,items);
 const l=[...items.map(it=>({y:foot(it),it})),...fl.map(f=>({y:f[2],f})),...(o.more||[])].sort((a,b)=>a.y-b.y);
 for(const q of l){if(q.it)itemDraw(g,q.it,r,o.zoom);else if(q.f){g.save();g.translate(q.f[1],q.f[2]);const b=(Math.floor(clock*(q.f[0]==='gran'?2.2:.35))+folkPose)&1;put(g,sprite(q.f[0],q.f[0]==='gran'?.98:1.02,{who:q.f[0],b,up:o.see}));g.restore()}else q.d(g)}}
function mirror(g,r,items,o){const M=ROOMS[r].mirror;g.save();g.beginPath();g.rect(M[0],M[1],M[2],M[3]);g.clip();g.fillStyle='#fffdf6';g.fillRect(M[0],M[1],M[2],M[3]);G=g;seed(8);G.strokeStyle=INK;hatch(M[0],M[1],M[2],60,7,1.2,0,.6);L(M[0],M[4]-28,M[0]+M[2],M[4]-28);
 // the lamp in the mirror. It has feet. Nobody has said anything
 g.save();g.translate(U(226),M[4]-32);g.scale(.42,.42);lampYou(g,clock,{shade:m.shade,light:1,feet:1});g.restore();
 for(const it of items)if(it.y===256&&!it.gone&&it.x>U(108)&&it.x<U(292)||it.glass){const k=it.glass||it.k;g.save();g.translate(it.x+(it.x-200)*.12,M[4]-34);g.scale(-.7,.7);put(g,sprite(k,1,{mark:it.mark,ms:it.ms}));g.restore()}
 g.strokeStyle=INK;g.lineWidth=.8;g.globalAlpha=.5;g.beginPath();for(const x of[126,136,262].map(U))g.moveTo(x,206),g.lineTo(x+40,66);g.stroke();g.restore()}
function storm(g,items){// a slow flash every few seconds; in it the shadows are true
 if(held)return;
 const p=clock%3.4,a=S&&S.ph==='find'?p<.25?p/.25:clamp(1-(p-1)/.9,0,1):0;if(p<.02&&!flashT){flashT=1;snd('thunder')}if(p>1)flashT=0;
 G=g;g.save();g.strokeStyle=INK;g.globalAlpha=.6;g.lineWidth=1;g.beginPath();g.rect(160,104,72,76);g.clip();g.beginPath();for(let i=0;i<14;i++){const x=150+(i*37+clock*90)%100,y=95+(i*53+clock*260)%95;g.moveTo(x,y);g.lineTo(x-4,y+13)}g.stroke();g.restore();
 if(a<=0)return;g.save();g.globalAlpha=a*.9;g.fillStyle='#fff6cf';g.beginPath();g.arc(196,142,40,0,7);g.fill();g.globalAlpha=a*.3;
 for(const it of items){if(hang(it.k)&&!it.flash||it.gone)continue;const[,w,h]=K[it.k],F=K[it.k][0]==='F',x=it.x+(it.x-196)*.12,y=F?FL-2:it.y,b=w*it.s*.6,hh=h*it.s*1.12;g.globalAlpha=a*(it.flash?.62:.26);g.fillStyle=INK;g.beginPath();
  if(it.flash){const q=Math.max(hh,64),z=Math.max(b,28);g.moveTo(x-z,y);g.quadraticCurveTo(x-z*1.25,y-q*.7,x-z*.62,y-q);g.lineTo(x-z*.75,y-q*1.5);g.lineTo(x-z*.08,y-q*1.1);g.lineTo(x+z*.08,y-q*1.1);g.lineTo(x+z*.75,y-q*1.5);g.lineTo(x+z*.62,y-q);g.quadraticCurveTo(x+z*1.25,y-q*.7,x+z,y);g.fill();g.fillStyle='#fff6cf';g.globalAlpha=a;for(const e of[-1,1]){g.beginPath();g.arc(x+e*z*.36,y-q*.8,6,0,7);g.fill()}}
  else{g.roundRect?g.roundRect(x-b,y-hh,b*2,hh,12):g.rect(x-b,y-hh,b*2,hh);g.fill()}}
 g.restore()}
// darkness is only hatching: it thickens away from the lamp, and closes in when the flame gets small
function duskArt(){if(dusk)return dusk;const R=620,z=Math.min(1,sc*D*.8),c=mk(R*2*z,R*2*z),g=c.getContext('2d');for(let i=0;i<3;i++){const t=mk(R*2*z,R*2*z),q=t.getContext('2d');q.setTransform(z,0,0,z,R*z,R*z);G=q;seed(60+i);LW=1;HG=1;hatch(-R,-R,R*2,R*2,[7,6,5][i],[-.75,.5,-.2][i],0,[.9,.9,1][i]);q.globalCompositeOperation='destination-in';const a=[250,330,420][i],gr=q.createRadialGradient(0,0,a,0,0,a+150);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.85)');q.fillStyle=gr;q.fillRect(-R,-R,R*2,R*2);g.drawImage(t,0,0)}return dusk={c,R}}
function light(g,x,y,l,o=1){const d=duskArt(),z=.62+.55*l;g.save();g.globalAlpha=.8*o;g.drawImage(d.c,x-d.R*z*1.25,y-d.R*z*1.25,d.R*z*2.5,d.R*z*2.5);g.restore();
 g.save();g.globalCompositeOperation='multiply';const r=(230+250*l)*(1+Math.sin(clock*7)*.006),q=g.createRadialGradient(x,y,10,x,y,r);q.addColorStop(0,'#ffd45a');q.addColorStop(.35,'#ffe08a');q.addColorStop(.75,'#fff1c4');q.addColorStop(1,'#fffdf6');g.fillStyle=q;g.fillRect(X0,Y0,X1-X0,Y1-Y0);g.restore()}
const LX=200,LY=508;
function drawNight(g){const s=S,wd=W/sc;let off=drag;const nxt=s.ph==='follow'||slide;
 const cam=(dx,f)=>{g.save();g.translate(dx,0);f();g.restore()};
  lampLight+=(glowAt()-lampLight)*.08;const lf=s.light/s.max,cur=()=>scene(g,s.r,s.items,{light:lampLight});
 if(slide){const e=slide.t/slide.l,q=e<1?1-(1-e)**3:1,dx=slide.from+( -slide.d*wd-slide.from)*q;cam(dx,()=>scene(g,slide.r0,slide.items,{plain:1,light:lampLight}));cam(dx+slide.d*wd,cur)}
 else{const r1=s.ph==='follow'?s.path[s.plan[s.round].room]:null;cam(off,()=>{cur();for(const a of actors)actor(g,a)});if(r1!=null&&off*s.dir<-1)cam(off+s.dir*wd,()=>scene(g,r1,base(r1,lvl(m,r1)),{plain:1,light:lampLight}))}
 if(hint&&hint.t>0&&hint.me.me&&s.items.includes(hint.me))draught(g,hint.me,hint.t);
 fxDraw(g);

 // darkness for a breath
 if(black||iris<1){g.save();g.fillStyle='#14100e';if(iris<1&&!black){if(RM.matches){g.globalAlpha=1-iris;g.fillRect(X0,Y0,X1-X0,Y1-Y0)}else{const R=(1-(1-iris)**2)*Math.hypot(Math.max(LX-X0,X1-LX),LY-Y0);g.beginPath();g.rect(X0,Y0,X1-X0,Y1-Y0);g.moveTo(LX+R,LY-60);g.arc(LX,LY-60,Math.max(.1,R),0,6.2832,true);g.closePath();g.fill()}}
  else{g.fillRect(X0,Y0,X1-X0,Y1-Y0);if(s.ph==='dark'){const t=s.t;G=g;g.fillStyle=PAPER;const n=s.plan[s.round]?.who==='pair'?2:1;for(let i=0;i<n;i++){const x=200+Math.sin(t*5+s.round*2+i*3)*60+i*50,y=300+Math.cos(t*7+s.round)*24;if(t>.12&&t<.6)for(const q of[-1,1]){g.beginPath();g.ellipse(x+q*9,y,6.5,t<.2||t>.52?1.5:7.5,0,0,7);g.fill();}}}}g.restore()}
 g.save();g.translate(142,514);g.scale(.74,.74);const dl=dogUp?dogLook:Math.sin(clock*.4)*.6;if(s.m.shade!==4)dog(g,clock,dl,dogUp);g.restore();
 g.save();g.translate(LX,LY+4);lampPop*=.94;const z=.68*(1+Math.max(0,lampPop)*.12);g.scale(z,z);let lean=lampPop<-.05?Math.sin(clock*30)*.06*-lampPop:0;if(m.shade===2&&s.ph==='find'){const me=s.items.find(i=>i.me);if(me)lean=clamp((me.x-200)/200,-1,1)*.16*Math.min(1,s.t)}lampYou(g,clock,{shade:m.shade,light:black?0:lf,lean});g.restore();
 // the flames that are left
 G=g;seed(6);Q(237,498,s.max*13+5,24,0);for(let i=0;i<s.max;i++){const x=246+i*13,y=516;G=g;seed(i+3);if(i<s.light)flame(x,y,1.25);else{G.strokeStyle=INK;G.lineWidth=1.2;G.beginPath();G.arc(x,y-3,2,0,7);G.stroke()}}
 if(s.ph==='follow'&&!slide)doorway(g,s.dir,s.t);
 if(lens)lensDraw(g);
 if(handAt)hand(g,handAt)}
function doorway(g,d,t){const x=d>0?X1:X0,p=.5+.5*Math.sin(t*4);g.save();g.globalCompositeOperation='multiply';const q=g.createLinearGradient(x,0,x-d*90,0);q.addColorStop(0,`rgba(255,201,60,${.65+.3*p})`);q.addColorStop(1,'rgba(255,253,246,0)');g.fillStyle=q;g.fillRect(d>0?x-90:x,Y0,90,Y1-Y0);g.restore();
 for(let i=0;i<5;i++){const a=clamp(t*4-i*.6,0,1);if(a<=0)continue;const X=200+d*(20+i*38),y=446+(i&1?9:-6);g.save();g.globalAlpha=a;g.translate(X,y);G=g;B(4,-6,0,-3,-4,5,-3,7,1,3,5,-4,4);for(const z of[-3,0,3])dot(d*9,z,1.7);g.restore()}
 const k=Math.sin(t*2)*3;g.save();g.translate(clamp(200+d*192*WX,X0+20,X1-20)+d*k,330);G=g;whatnot(g,clock,{r:19,look:[-d,0],smile:1,arms:'wave'});g.restore();if(t>1.6&&!handAt)handAt={x:200+d*70,y:400,t:0,how:'slide',d}}
function actor(g,a){if(a.t<0)return;const t=a.t;let x=a.x,y=a.y,o={r:19,kind:a.k,wide:1,arms:'up',look:[0,-.4]};
 if(a.to){const q=clamp((t-.3)/.5,0,1),b=a.to,ty=midY(b.k,b.y,b.s)+14;if(t<.3)y-=Math.sin(t/.3*3.14)*26;else{x+=(b.x-x)*q;y+=(ty-y)*q-Math.sin(q*3.14)*60;o.arms=0;o.look=[Math.sign(b.x-a.x),0];if(q>=1){if(!a.done){a.done=1;b.pop=clock;puff(b.x,ty-10,8,.7);snd('press')}return}}}
 else{const fy=clamp(a.y,410,456);if(t<.42)y-=Math.sin(t/.42*3.14)*34;else{const q=t-.42;x+=a.d*q*340*WX;y+=(fy-y)*clamp(q*5,0,1);o.run=1;o.arms=0;o.wide=0;o.look=[a.d,0];if(a.k==='hum'){x=a.x+a.d*q*130;o.run=0;o.smile=1}if(!a.gone&&q>.4){if(!a.done){a.done=1;puff(x,y-18,12,.8)}return}}}
 g.save();g.translate(x,y);whatnot(g,t+a.seed,o);g.restore()}
function draught(g,me,t){const y=midY(me.k,me.y,me.s);g.save();g.strokeStyle=INK;g.lineWidth=1.7;g.lineCap='round';for(let i=0;i<3;i++){const p=(t*.45+i*.33)%1,x=me.x-70+p*120,yy=y-24+i*22;g.globalAlpha=Math.sin(p*3.14);g.beginPath();g.moveTo(x-34,yy+Math.sin(p*6)*4);g.quadraticCurveTo(x-10,yy-7,x+8,yy);g.arc(x+8,yy-7,7,1.57,-2.4,true);g.stroke()}g.restore()}
function fxDraw(g){for(const f of fx){const p=f.t/f.l,a=1-p;if(f.k==='wig')continue;g.save();g.globalAlpha=Math.min(1,a*1.6);g.translate(f.x,f.y);g.strokeStyle=INK;g.fillStyle=INK;g.lineCap='round';
  if(f.k==='curl'){g.lineWidth=1.8;g.rotate(f.s);g.beginPath();g.arc(0,0,f.r*(.4+p),0,4.6);g.stroke()}
  if(f.k==='star'){g.rotate(f.t*4);const r=f.r*a+1.5;g.beginPath();for(let i=0;i<8;i++){const q=i*.785,z=i%2?r*.38:r;g.lineTo(Math.cos(q)*z,Math.sin(q)*z)}g.closePath();g.fillStyle=LAMP;g.fill();g.lineWidth=1.1;g.stroke()}
  if(f.k==='x'){g.lineWidth=4;const r=f.r*(.7+.3*Math.min(1,p*6));g.beginPath();g.moveTo(-r,-r);g.lineTo(r,r);g.moveTo(r,-r);g.lineTo(-r,r);g.strokeStyle=PAPER;g.lineWidth=8;g.stroke();g.strokeStyle=INK;g.lineWidth=3.6;g.stroke()}
  if(f.k==='crumb'){g.beginPath();g.arc(0,0,2,0,7);g.fill()}
  g.restore()}}
const keepPic=(i,s)=>{const k=KEEPS[i];return sprite(k[1],s,{mark:k[2],ms:.8})};
function keepDraw(g){const f=fx.find(q=>q.k==='keep');if(!f)return;const p=Math.min(1,f.t*4),e=1+Math.sin(p*3.14)*.25,a=clamp((f.l-f.t)*4,0,1);g.save();g.globalAlpha=a;g.translate(200,222);g.scale(e*p,e*p);G=g;seed(4);for(let i=0;i<16;i++){const q=i*.393+f.t*.5;L(Math.cos(q)*70,Math.sin(q)*70,Math.cos(q)*(i%2?84:94),Math.sin(q)*(i%2?84:94))}E(0,0,62,62,0);g.save();g.beginPath();g.arc(0,0,61,0,7);g.clip();g.fillStyle='#ffe08a';g.fillRect(-70,-70,140,140);g.restore();const k=KEEPS[f.i],[w,h]=dim(k[1]);g.translate(0,K[k[1]]&&hang(k[1])?-h*.6:h*.75);put(g,keepPic(f.i,1.4));g.restore();g.save();g.globalAlpha=a*p;tag(g,200,326,KEEPS[f.i][3],1);g.restore()}
function lensDraw(g){const R=(m.shade===1?98:78),x=clamp(lens.x,X0+R*.6,X1-R*.6),y=Math.max(Y0+R+54/sc,lens.y-R-34),z=m.shade===1?2.1:1.75,q=Math.min(1,lens.t*7);g.save();g.beginPath();g.arc(x,y,R*q,0,7);g.save();g.clip();g.translate(x-lens.x*z,y-lens.y*z);g.scale(z,z);scene(g,S.r,S.items,{zoom:1,light:1.2,lx:lens.x,ly:lens.y});g.setTransform(sc*D,0,0,sc*D,ox*D,oy*D);g.globalCompositeOperation='multiply';const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'#fffdf6');gr.addColorStop(1,'#fff0c0');g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2);g.restore();g.lineWidth=6;g.strokeStyle=INK;g.stroke();g.lineWidth=2;g.strokeStyle=PAPER;g.stroke();g.strokeStyle=INK;g.lineWidth=2;g.setLineDash([4,5]);g.beginPath();g.arc(lens.x,lens.y,R/z*.6,0,7);g.stroke();g.restore()}
// a drawn hand that shows the move
function hand(g,h){const c=h.t%1.7;let x=h.x,y=h.y,p=0;if(h.how==='tap'){p=c>.5&&c<.75?1:0;y+=p?0:10*Math.min(1,Math.abs(c-.62)*3)}if(h.how==='hold')p=c>.35?1:0;if(h.how==='slide'){const q=clamp((c-.3)/.8,0,1);x-=h.d*130*(1-(1-q)**2);p=c>.2&&c<1.2?1:0}
 g.save();g.globalAlpha=Math.min(1,h.t*3)*(h.how==='slide'&&c>1.3?clamp((1.7-c)*2.5,0,1):1);G=g;seed(12);if(p&&h.how==='hold'&&S){const q=clamp((c-.35)*5,0,1);g.save();g.beginPath();g.arc(x,y-78,46*q,0,7);g.fillStyle='rgba(255,253,246,.75)';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();g.beginPath();g.moveTo(x+32*q,y-46);g.lineTo(x+46*q,y-32);g.lineWidth=8;g.stroke();g.restore()}if(p){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(x,y,h.how==='hold'?14+((c-.35)*18):15,0,7);g.stroke()}g.translate(x,y);g.rotate(-.35);g.scale(1.15,1.15);
 B(0,-5,6,-5.5,-2,0,-5,5.5,-2,6,22,14,20,18,25,25,26,27,32,27,46,19,60,0,60,-8,48,-19,36,-16,30,-8,32,-5,34);C(9,26,10,34);C(17,28,18,36);Q(-1,58,22,10,2);g.restore()}
function wrap(g,s,w){const o=[];let l='';for(const q of s.split(' ')){const t=l?l+' '+q:q;if(g.measureText(t).width>w&&l){o.push(l);l=q}else l=t}o.push(l);return o}
const FONT=(n,b)=>`${b?'italic 700':'italic'} ${n}px Georgia,'Times New Roman',serif`;
function tag(g,x,y,s,neu){const z=Math.max(16,15/sc);g.font=FONT(z,1);const l=wrap(g,s,Math.min(300,X1-X0-60)),w=Math.max(...l.map(q=>g.measureText(q).width))+26+(neu?22:0),h=l.length*z*1.2+12;x=clamp(x,X0+w/2+6,X1-w/2-6);G=g;seed(s.length);const lw=LW;P(0,x-w/2,y-h/2,x+w/2,y-h/2,x+w/2-5,y,x+w/2,y+h/2,x-w/2,y+h/2,x-w/2+5,y);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';l.forEach((q,i)=>g.fillText(q,x+(neu?11:0),y+(i-(l.length-1)/2)*z*1.2+1));if(neu){g.save();g.translate(x-w/2+17,y);P(5,...[0,1,2,3,4,5,6,7,8,9].flatMap(i=>{const a=i*.628-1.57,r=i%2?4:9;return[Math.cos(a)*r,Math.sin(a)*r]}));g.restore()}}
function speech(g,b){const z=Math.max(15.5,14.5/sc);g.font=FONT(z);const l=wrap(g,b.s,190),w=Math.max(...l.map(q=>g.measureText(q).width))+24,h=l.length*z*1.25+14,x=clamp(b.x,X0+w/2+16,X1-w/2-16),y=Math.max(b.y-h/2-10,Y0+(ST+52)/sc+h/2),a=clamp((b.l-b.t)*5,0,1)*Math.min(1,b.t*8);g.save();g.globalAlpha=a;G=g;seed(b.s.length);const tx=clamp(b.x,x-w/2+14,x+w/2-14);P(0,x-w/2,y-h/2,x+w/2,y-h/2,x+w/2,y+h/2,tx+7,y+h/2,tx,y+h/2+11,tx-5,y+h/2,x-w/2,y+h/2);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';l.forEach((q,i)=>g.fillText(q,x,y+(i-(l.length-1)/2)*z*1.25+1));g.restore()}
function hud(g){// which rounds are done: a row of small scribbles
 const s=S,n=s.plan.length,x0=22,y=ST+28,st=Math.min(23,(W-(leaveBtn()?146:96))/n);G=g;seed(2);LW=1.6;Q(6,y-15,n*st+30,30,0);for(let i=0;i<n;i++){if(s.plan[i].big&&!(i<s.round||i===s.round&&s.ph==='got')){const c=s.plan[i].n,q=x0+i*st+s.plan[i].room*4,done=i===s.round&&s.ph==='find'?c-s.left:0;for(let z=c-1;z>=0;z--){g.beginPath();g.arc(q-3+z*6.5,y+(z&1?-3.5:3),6,0,7);g.fillStyle=z<done?INK:i===s.round?LAMP:PAPER;g.fill();g.lineWidth=1.7;g.strokeStyle=INK;g.stroke()}continue}const x=x0+i*st+(s.plan[i].room)*4,r=s.plan[i].big?9:6.5;g.beginPath();g.arc(x,y,r+2.5,0,7);g.fillStyle=PAPER;g.fill();g.beginPath();g.arc(x,y,r,0,7);g.lineWidth=1.8;g.strokeStyle=INK;if(i<s.round||i===s.round&&s.ph==='got'){g.fillStyle=INK;g.fill();g.fillStyle=PAPER;for(const q of[-1,1]){g.beginPath();g.arc(x+q*2.6,y-1,1.9,0,7);g.fill()}}else{if(i===s.round){g.fillStyle=LAMP;g.fill()}g.stroke();}}}
/* ---------- hiding ---------- */
function startHide(o){MODE='hide';S=null;closeCard();fx=[];later=[];actors=[];bubble=label=lens=handAt=hint=null;black=0;iris=9;H1=hide(m.hide,o);H1.o=o||{};nav();bg(H1.r);if(!m.hide.taught)handAt={x:H1.crumbs[0].x,y:H1.crumbs[0].y-6,t:0,how:'tap'}}
function hideEvents(){const s=H1;for(const e of s.ev.splice(0)){
 if(e.e==='run'){snd('run');puff(s.x,s.y-12,5,.5)}if(e.e==='ate'){snd('eat');snd('right',s.ate);sparks(s.x,s.y-14,7);for(let i=0;i<8;i++)fx.push({k:'crumb',x:s.x,y:s.y-10,vx:(Math.random()-.5)*140,vy:-90*Math.random(),t:0,l:.6})}
 if(e.e==='pose'){snd('squeak',.8);puff(s.x,s.y-20,7,.6);s.posed=clock}
 if(e.e==='sweep'){snd('walk');say1({x:U(e.d>0?50:350),y:120},['Is somebody there?','I heard crumbs.','Who is giggling?','Hm. Hmm.','That sounded like toes.'][s.pass%5],1)}
 if(e.e==='hm'){say1({x:clamp(s.look,U(60),U(340)),y:120},s.at&&s.h.mem[s.at.it.k]>.8?`Another ${K[s.at.it.k][3]}? Again?`:'Was that always there?',1)}
 if(e.e==='gasp'){snd('gasp');puff(s.x,s.y-40,5,.5)}
 if(e.e==='seen'){snd('wrong');say1({x:s.x,y:s.y-70},e.k?`We only have one ${K[e.k][3]}!`:'There! Toes!',1.2);puff(s.x,s.y-20,14)}
 if(e.e==='end'){save();if(s.o.end)after(.6,()=>s.o.end(e.won));else{snd(e.won?'end':'out');after(.8,()=>hideCard(s))}}}}
function drawHide(g){const s=H1,ex={y:s.y+1,d(g){g.save();g.translate(s.x,s.y);if(s.at){const it=s.at.it,b=s.hold?0:Math.sin(clock*9)*.035,p=s.posed?clamp((clock-s.posed)/.3,0,1):1,h=K[it.k][2]*it.s;if(hang(it.k))g.translate(0,-h);{const q=Math.max(K[it.k][1]*it.s,h)*.72,m2=hang(it.k)?h/2:-h/2,r=g.createRadialGradient(0,m2,q*.45,0,m2,q);r.addColorStop(0,'rgba(255,246,214,.92)');r.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=r;g.beginPath();g.arc(0,m2,q,0,7);g.fill()}g.scale(1-b*.6+Math.sin(p*9)*.15*(1-p),1+b);put(g,sprite(it.k,it.s,{mark:s.hold?undefined:'feet',ms:.9}))}else{g.scale(.5,.5);if(s.go)g.translate(0,-Math.abs(Math.sin(clock*18))*14);lampYou(g,clock,{bare:0,shade:m.shade,light:.7,feet:1,face:'open',look:[s.go?Math.sign(s.go.x-s.x):0,0]})}g.restore()}};
 const cr=s.crumbs.filter(c=>c.on).map(c=>({y:c.y+2,d(g){g.save();g.translate(c.x,c.y-9+Math.sin(clock*3+c.x)*2);G=g;seed(c.x|0);E(0,0,11,10,5);for(const[x,y]of[[-4,-3],[4,-2],[0,4]])dot(x,y,1.7);g.restore()}}));
 scene(g,s.r,s.items,{noFolk:1,plain:1,more:[ex,...cr]});fxDraw(g);
 const d=duskArt();g.save();g.globalAlpha=.75;g.drawImage(d.c,200-900,300-900,1800,1800);g.restore();
 // the light of whoever is looking
 g.save();g.globalCompositeOperation='multiply';g.fillStyle='#b5aa98';g.beginPath();g.rect(X0,Y0,X1-X0,Y1-Y0);if(s.ph!=='wait'){g.moveTo(s.look+s.wide+14,250);g.ellipse(s.look,250,s.wide+14,330,0,0,6.2832,true);g.closePath()}g.fill();if(s.ph!=='wait'){g.beginPath();g.ellipse(s.look,250,s.wide+14,330,0,0,7);g.fillStyle='#ffdc78';g.fill();g.lineWidth=16;g.strokeStyle='rgba(181,170,152,.45)';g.stroke();g.lineWidth=7;g.stroke()}g.restore();
 // it knocks before it comes: the edge it comes from glows
 if(s.ph==='sweep'){const x=clamp(s.look-s.from*(s.wide+34),X0+34,X1-34);if(s.look-s.from*96>X0-40&&s.look-s.from*96<X1+40){g.save();g.translate(s.look-s.from*96,474);put(g,sprite(s.who,1.05,{who:s.who,b:s.who==='gran'?0:Math.floor(clock*4)&1,up:1}));g.restore()}}
 if(s.ph==='wait'&&s.wait<1.1&&s.pass<s.passes){const p=.5+.5*Math.sin(clock*12);G=g;for(const x of[X0+16,X1-16])for(let i=0;i<3;i++){g.globalAlpha=p;C(x-6,300+i*16,x,294+i*16,x+6,300+i*16)}g.globalAlpha=1}
 // breath, right above you
 {const bx=s.x,by=s.y-(s.at?K[s.at.it.k][2]*s.at.it.s:58)-20;if(s.breath<.98||s.hold||lit(s)){G=g;g.fillStyle=PAPER;g.fillRect(bx-24,by-5,48,11);g.fillStyle=s.breath<.25?INK:LAMP;g.fillRect(bx-23,by-4,46*s.breath,9);g.strokeStyle=INK;g.lineWidth=1.8;g.strokeRect(bx-24,by-5,48,11)}if(s.sus>.05){g.font=FONT(24,1);g.fillStyle=INK;g.textAlign='center';g.globalAlpha=Math.min(1,s.sus*1.6);g.strokeStyle=PAPER;g.lineWidth=5;const q='?'.repeat(1+Math.floor(s.sus*2.9));g.strokeText(q,bx,by-14);g.fillText(q,bx,by-14);g.globalAlpha=1}}
 if(s.sit)s.sit(g);if(handAt)hand(g,handAt);
 // the lamp stands where you used to stand. It is not you
 g.save();g.translate(LX,LY+4);g.scale(.68,.68);lampYou(g,clock,{shade:m.shade,light:.5});g.restore();G=g;g.fillStyle=INK;for(const q of[-1,1]){L(LX+q*8,LY+3,LX+q*9,LY+9);dot(LX+q*10,LY+9,3.5)}}
function hideHud(g){const s=H1,y=ST+28;G=g;seed(3);LW=1.6;const st=Math.min(22,(W-116-s.lives*20-22)/s.want),rr=Math.min(8,st*.42);Q(6,y-16,s.want*st+s.lives*20+22,32,0);for(let i=0;i<s.want;i++){g.beginPath();g.arc(20+i*st,y,rr,0,7);g.fillStyle=i<s.ate?LAMP:PAPER;g.fill();g.lineWidth=1.8;g.strokeStyle=INK;g.stroke()}const x0=20+s.want*st+12;for(let i=0;i<s.lives;i++){g.save();g.translate(x0+i*20,y+9);g.scale(.4,.4);G=g;whatnot(g,1,{r:20});g.restore()}g.font=FONT(15,1);g.fillStyle=INK;g.textAlign='left';g.textBaseline='middle';const left=s.passes-s.pass;const t=left?`${left} more look${left>1?'s':''}`:'last look';const w=g.measureText(t).width;const x=16,b=ST+62;g.fillStyle=PAPER;g.fillRect(x-6,b-12,w+12,24);g.fillStyle=INK;g.fillText(t,x,b)}
/* ---------- the last evening ---------- */
// One evening it is you who are pretending
const TALK=[['pa','There you are. The soup is getting cold.'],['you','You knew?'],['gran','Dear. Lamps do not giggle.'],['ma','We set a plate for you every single night.'],['girl','Can the other one stay, too?'],['pa','What other one? I only see a cushion.'],['cush','Eep.']];
function startLast(){MODE='last';S=H1=null;closeCard();fx=[];later=[];actors=[];bubble=label=lens=handAt=hint=null;LS={i:0,t:0,items:base(0,3),r:0,n:0};m.fin=Math.max(m.fin,0);black=0;iris=9;nav();save()}
function lastStep(dt){const s=LS;s.t+=dt;if(s.i===0&&s.t>2.4){s.i=1;s.t=0;black=1;snd('off');after(.75,()=>{black=0;iris=0;snd('on')})}
 if(s.i===1&&s.t>3.6&&!handAt)handAt={x:LX,y:LY-30,t:0,how:'tap'};
 if(s.i===2&&s.t>4.4){const go=n=>startHide({n:0,r:n?2:0,want:2+n,passes:4,slow:1,lives:3,seed:5+n,end(w){MODE='last';H1=null;handAt=null;if(!n)go(1);else{LS={i:3,t:0,items:base(1,3),r:1,n:0};iris=0;black=0}}});go(0)}
 if(s.i===3&&s.t>1.6&&!handAt)handAt={x:200,y:432,t:0,how:'tap'};
 if(s.i===4&&!bubble&&s.t>.7){if(s.n>=TALK.length){s.i=5;s.t=0;m.fin=Math.max(1,m.fin);save();after(1.2,endCard)}else{const[w,l]=TALK[s.n++],p={pa:[U(92),190],gran:[U(156),212],ma:[U(250),190],girl:[U(318),214],you:[200,340],cush:[232,392]}[w];say1({x:p[0],y:p[1]},l,1.5);s.t=0;snd(w==='cush'?'squeak':'soft')}}}
function drawLast(g){const s=LS,l=s.i<3?.9:1.1;
 if(s.i<3){scene(g,0,s.items,{noFolk:s.i>0,plain:1,light:l});if(s.i>=1&&!black){g.save();g.translate(s.i===2?200+Math.sin(clock*8)*4:200,s.i===2?414-Math.abs(Math.sin(clock*7))*22:424);whatnot(g,clock,{r:27,arms:s.i===1?'wave':'up',smile:1,look:[0,1],wide:s.shy>0});g.restore();if(s.i===1){G=g;const y=446+Math.sin(clock*5)*4;C(200,y-12,200,y);L(193,y-5,200,y+3,207,y-5)}}fxDraw(g);if(iris<1){g.save();g.globalAlpha=1-iris;g.fillStyle='#14100e';g.fillRect(X0,Y0,X1-X0,Y1-Y0);g.restore()}
  if(black){g.fillStyle='#14100e';g.fillRect(X0,Y0,X1-X0,Y1-Y0)}g.save();g.translate(LX,LY+4-(s.i===2?Math.abs(Math.sin(clock*6))*5:0));const z=.68+(s.i===2?.14*Math.min(1,s.t*3):0);g.scale(z,z);lampYou(g,clock,{shade:m.shade,light:black?0:1,feet:s.i===2?1:0,face:s.i===2?'open':0,look:[0,-1]});g.restore();if(s.i===2&&s.t>.7){g.save();g.globalAlpha=clamp((s.t-.7)*3,0,1);tag(g,200,300,'That was not a lamp.');g.restore()}}
 else{const pp=(w,x,y,b)=>({y,d(g){g.save();g.translate(U(x),y);put(g,sprite(w,1,{who:w,b,up:s.i>3}));g.restore()}}),up=Math.floor(clock*1.4)&1;const its=s.items.filter(i=>i.k!=='chair'&&i.y!==214||i.y===214);
  const back=its.filter(i=>i.y<330&&hang(i.k)||i.y===214),front=its.filter(i=>!back.includes(i));scene(g,1,back,{noFolk:1,plain:1,light:l,ly:400,more:[pp('pa',92,372,0),pp('ma',250,372,up),pp('gran',158,366,up),pp('girl',318,346,0),{y:380,d(g){G=g;seed(5);LW=1.6;dtable()}}]});
  for(const it of front)if(it.k!=='chair')itemDraw(g,it,1);g.save();g.translate(200,462);put(g,sprite('chair',1.35));if(s.i>3){g.translate(0,-58);G=g;seed(3);B(4,-24,2,-26,-8,-12,-13,12,-13,26,-8,24,2);for(const q of[-6,6]){g.fillStyle=PAPER;g.beginPath();g.arc(q,-5,3.4,0,7);g.fill();dot(q,-5,1.5)}g.translate(0,-10);g.scale(.62,.62);lampYou(g,clock,{shade:m.shade,light:1,feet:0,face:'open',look:[0,-.6]})}g.restore();
  if(s.i===3){g.save();g.globalAlpha=.6+.4*Math.sin(clock*4);G=g;for(let i=0;i<9;i++){const a=3.5+i*.33;L(200+Math.cos(a)*74,410+Math.sin(a)*74,200+Math.cos(a)*88,410+Math.sin(a)*88)}g.restore()}fxDraw(g);if(iris<1){g.save();g.globalAlpha=1-iris;g.fillStyle='#14100e';g.fillRect(X0,Y0,X1-X0,Y1-Y0);g.restore()}}
 if(handAt)hand(g,handAt)}
function lastTap(x,y){const s=LS;if(black)return;if(s.i===1){if(Math.abs(x-LX)<60&&y>424){handAt=null;s.i=2;s.t=0;snd('squeak',.7);snd('find');puff(LX,LY-20,16);sparks(LX,LY-50,26)}else if(Math.abs(x-200)<50&&Math.abs(y-396)<50){snd('squeak',1.3);s.shy=1;after(.5,()=>s.shy=0)}else snd('soft')}
 else if(s.i===3&&Math.abs(x-200)<60&&y>330){handAt=null;s.i=4;s.t=0;s.n=0;snd('find');sparks(200,400,24)}else if(s.i===4&&bubble&&bubble.t>.3)bubble=null}
/* ---------- the house ---------- */
let houseBox={};
function layHouse(){const top=ST+58,bot=H-SB-102*UI,h=bot-top,w=Math.min(W-28,h*(W<900?1.05:1.3),W<900?560:1200),roof=Math.min(54,h*.11),ch=(h-roof)/4,x=(W-w)/2;cells=[];const order=[7,6,5,4,2,3,0,1];order.forEach((r,i)=>cells.push({r,x:x+(i%2)*w/2,y:top+roof+Math.floor(i/2)*ch,w:w/2,h:ch}));houseBox={x,y:top,w,h,roof}}
function mini(r){if(minis[r])return minis[r];const c=cells.find(q=>q.r===r),wx=WX,cw=c.w-10,ch=c.h-28*UI,wk=W<900?1:1.8,z=Math.max(cw/330/wk,ch/330),k=mk(cw*D,ch*D),g=k.getContext('2d');g.scale(D,D);g.translate(cw/2-200*z,ch-440*z);g.scale(z,z);setWide(wk);const s=[X0,X1,Y0,Y1];X0=200-260*wk;X1=200+260*wk;Y0=-60;Y1=560;G=g;LW=1.5/Math.sqrt(z*1.7);HG=1.25/z;seed(r*17+3);g.fillStyle=PAPER;g.fillRect(X0,-60,X1-X0,620);BG[ROOMS[r].id]();FX=1;const l=base(r,lvl(m,r)).sort((a,b)=>foot(a)-foot(b));for(const i of l){g.save();g.translate(i.x,i.y);g.scale(i.s,i.s);thing(i.k);g.restore()}LW=1.6;HG=1;setWide(wx);[X0,X1,Y0,Y1]=s;return minis[r]=k}
function goHouse(){MODE='house';S=H1=LS=null;closeCard();fx=[];later=[];actors=[];bubble=label=lens=handAt=null;black=0;iris=9;houseArt=null;const op=openRooms(m);let b=0;for(let i=1;i<op;i++)if(m.been[i]<m.been[b])b=i;houseSel=b;houseT=0;nav();save()}
let houseSel=0,houseT=0;
const lastReady=()=>m.bond>=LASTNEED&&!m.fin;
function drawHouse(g){G=g;houseT+=1/60;const b=houseBox,op=openRooms(m);g.setTransform(D,0,0,D,0,0);
 if(!houseArt){const c=mk(W*D,H*D),q=c.getContext('2d');q.scale(D,D);G=q;seed(77);LW=1.6;q.fillStyle=PAPER;q.fillRect(0,0,W,H);hatch(0,0,W,H,7,.06,0,.8);hatch(0,0,W,b.y+b.h*.5,8,-.5,0,.8);E(W<700?W*.58:W*.84,W<700?ST+27:b.y+16,W<700?15:20,W<700?15:20,0);const gy=b.y+b.h;P(3,-9,gy,W+9,gy,W+9,H+9,-9,H+9);
  Q(b.x+b.w*.74,b.y-10,22,b.roof,2);P(2,b.x-13,b.y+b.roof,b.x+b.w*.16,b.y,b.x+b.w*.84,b.y,b.x+b.w+13,b.y+b.roof);for(let i=1;i<4;i++)L(b.x-10+i*b.w*.04,b.y+b.roof-i*b.roof*.24,b.x+b.w+10-i*b.w*.04,b.y+b.roof-i*b.roof*.24);Q(b.x-4,b.y+b.roof,b.w+8,b.h-b.roof,0);houseArt=c}
 G=g;g.drawImage(houseArt,0,0,W,H);let painted=0;
 for(const c of cells){const on=c.r<op,x=c.x+5,y=c.y+5,w=c.w-10,h=c.h-28*UI,last=lastReady();g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  if(on){if(minis[c.r]||!painted){painted=!minis[c.r];g.drawImage(mini(c.r),x,y,w,h);G=g}const lit=last?c.r===0:c.r===houseSel;g.globalCompositeOperation='multiply';g.fillStyle=lit?'#ffd45a':'#e9e1d0';if(lit){const q=g.createRadialGradient(x+w/2,y+h*.7,4,x+w/2,y+h*.7,w*.75);q.addColorStop(0,'#ffcf4a');q.addColorStop(1,'#ffecb4');g.fillStyle=q}g.fillRect(x,y,w,h);g.globalCompositeOperation='source-over';if(last&&!lit){g.fillStyle='rgba(27,22,19,.6)';g.fillRect(x,y,w,h)}if(lit){g.save();g.translate(x+w*.5,y+h-3);const z=clamp(h/95,.7,1.4);g.scale(z,z);whatnot(g,clock,{r:17,arms:'wave',smile:1,look:[Math.sin(clock),0]});g.restore()}}
  else{g.fillStyle=INK;g.fillRect(x,y,w,h);G=g;g.strokeStyle='#8d857b';g.lineWidth=1.3;g.beginPath();for(const q of[-1,1])for(let i=0;i<7;i++){const X=x+w/2+q*(w/2-i*w*.036),Z=x+w/2+q*(w/2-i*w*(.036+.018*Math.sin(clock*.6+c.r)*.2));g.moveTo(X,y);g.quadraticCurveTo(X-q*w*.03*i*.5,y+h*.5,Z,y+h)}g.moveTo(x,y+5);for(let i=0;i<8;i++)g.quadraticCurveTo(x+w*(i+.5)/8,y+16,x+w*(i+1)/8,y+5);g.stroke();if((clock+c.r*1.7)%5>1.2){for(const q of[-1,1]){g.fillStyle=PAPER;g.beginPath();g.arc(x+w/2+q*9,y+h*.36,6,0,7);g.fill();dot(x+w/2+q*9+Math.sin(clock*.8+c.r)*2.4,y+h*.36,2.8)}}g.font=`italic 700 ${14*UI}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=PAPER;g.fillText(c.r===op?`${NEED[c.r]-m.bond} more catches`:`${NEED[c.r]-m.bond} more`,x+w/2,y+h*.74)}
  g.restore();G=g;g.lineWidth=c.r===houseSel&&on?3.2:1.8;g.strokeStyle=INK;g.strokeRect(x,y,w,h);
  if(on){const n=m.book[c.r].filter(Boolean).length;g.fillStyle=INK;g.font=`700 ${13.5*UI}px Georgia,serif`;g.textAlign='left';g.textBaseline='middle';g.fillText(ROOMS[c.r].n.replace('The ','').replace(/^./,q=>q.toUpperCase()),x+2,y+h+12*UI);g.textAlign='right';g.font=`${13*UI}px Georgia,serif`;g.fillText(n+'/8',x+w-2,y+h+12*UI)}}
 const t=lastReady()?'It wants to show you something.':m.fin?'Goodnight, house.':m.bond+' caught';g.save();g.scale(UI,UI);g.font='italic 700 17px Georgia,serif';g.textAlign='left';g.textBaseline='middle';const w=g.measureText(t).width;G=g;seed(5);Q(12,ST+10,w+24,34,0);g.fillStyle=INK;g.fillText(t,24,ST+28);g.restore();
 if(houseT>2&&!card){const c=cells.find(q=>q.r===(lastReady()?0:houseSel));hand(g,{x:c.x+c.w*.6,y:c.y+c.h*.55,t:houseT-2,how:'tap'})}}
function houseTap(px,py){for(const c of cells)if(px>=c.x&&px<=c.x+c.w&&py>=c.y&&py<=c.y+c.h){if(c.r>=openRooms(m)){snd('soft');return}if(lastReady()){snd('on');if(c.r===0)startLast();return}snd('on');startNight(c.r);return}}
/* ---------- touch ---------- */
let P0=null;const toS=(x,y)=>[(x-ox)/sc,(y-oy)/sc];
function letGo(){if(!P0)return;if(P0.hold)lens=null;if(H1)H1.hold=0;pressed=null;if(P0.slide)drag=drag;P0=null;back=1}
let back=0;
cv.addEventListener('pointerdown',e=>{if(P0||e.button)return;wake();if(asleep)return;const[x,y]=toS(e.clientX,e.clientY);ptr=[x,y];
 if(held){held=false;P0={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),dead:1};try{cv.setPointerCapture(e.pointerId)}catch(q){}if(H1)H1.hold=1;return}
 P0={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),sx:x,sy:y};try{cv.setPointerCapture(e.pointerId)}catch(q){}
 back=0;if(S&&S.ph==='find'&&!slide){pressed=under(S,x,y);if(pressed)snd('press')}if(H1)H1.hold=1;if(MODE==='house')houseT=0});
cv.addEventListener('pointermove',e=>{if(!P0||P0.id!==e.pointerId){if(e.pointerType==='mouse')ptr=toS(e.clientX,e.clientY);return}const dx=e.clientX-P0.x,dy=e.clientY-P0.y,t=performance.now()-P0.t;ptr=toS(e.clientX,e.clientY);if(P0.dead)return;
 if(t<250&&!P0.slide&&!P0.hold&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(dx)){letGo();return}
 if(P0.hold){if(lens)lens.x=clamp(P0.sx+dx/sc,X0+20,X1-20);return}
 if(S&&!P0.slide&&Math.abs(dx)>10){P0.slide=1;pressed=null}
 if(P0.slide&&!slide){const q=dx/sc;drag=S.ph==='follow'&&q*S.dir<0?q:q*.12}});
cv.addEventListener('pointerup',e=>{if(!P0||P0.id!==e.pointerId)return;const p=P0,dx=e.clientX-p.x,dy=e.clientY-p.y,t=performance.now()-p.t;P0=null;pressed=null;if(H1)H1.hold=0;if(p.dead)return;
 if(p.hold){lens=null;return}if(p.slide){if(S&&S.ph==='follow'&&dx*S.dir<-36)goNext();else back=1;return}
 if(Math.hypot(dx,dy)>14)return;const[x,y]=[p.sx,p.sy];
 if(MODE==='house'){houseTap(p.x,p.y);return}if(MODE==='last'){lastTap(x,y);return}
 if(H1){if(t<300&&H1.ph!=='seen'){const g=hgo(H1,x,y);if(g){handAt=null;if(g.p&&!m.hide.taught){H1.teach=1}}}return}
 if(S)tapNight(x,y)});
cv.addEventListener('pointercancel',e=>{if(P0&&P0.id===e.pointerId)letGo()});cv.addEventListener('lostpointercapture',e=>{if(P0&&P0.id===e.pointerId)letGo()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
function tapNight(x,y){if(slide)return;if(S.ph==='follow'){if((x-200)*S.dir>60)goNext();return}if(S.ph!=='find')return;
 // people are people. They may be tapped as often as you like
 const near=under(S,x,y);for(const f of ROOMS[S.r].folk)if(Math.abs(x-f[1])<34&&y<f[2]&&y>f[2]-(f[0]==='girl'?78:128)&&!(near&&(near.me||Math.hypot(near.x-x,midY(near.k,near.y,near.s)-y)<30))){say1({x:f[1],y:f[2]-(f[0]==='girl'?76:126)},LINES[f[0]][lineN++%4]);snd('soft');return}
 if(m.shade!==4&&Math.abs(x-142)<26&&y>474){snd('woof');dogLook=0;dogUp=dogUp||.01;fx.push({k:'star',x:142,y:470,vx:0,vy:-30,t:0,l:.8,r:6});return}
 if(ROOMS[S.r].mirror&&Math.abs(x-U(226))<15&&y>128&&y<182&&!(near&&near.me)){say1({x:U(226),y:136},'That is only the lamp. Hm.');snd('soft');return}
 if(!near)return;tap(S,x,y);save()}
// a place with nothing on it, so that the hand never points at a thing
function bare(){let b=[200,400],d=-1;for(let y=150;y<440;y+=14)for(let x=U(50);x<U(360);x+=14){let q=1e9;for(const i of S.items)q=Math.min(q,Math.hypot(i.x-x,(midY(i.k,i.y,i.s)-y)));for(const f of ROOMS[S.r].folk)q=Math.min(q,Math.hypot(f[1]-x,f[2]-60-y)*.8);if(q>d){d=q;b=[x,y]}}return{x:b[0],y:b[1]}}
function goNext(){if(!S||S.ph!=='follow'||slide)return;const r0=S.r,it=S.items,d=S.dir,from=drag;handAt=null;actors=[];follow(S,d);snd('walk');slide={t:0,l:RM.matches?.12:.42,d,r0,items:it,from};drag=0;S.t=-.3;if(S.already)S.t=0;events()}
const leaveBtn=()=>S&&!S.over&&m.night>0||MODE==='hide'&&H1&&!H1.o.end;
function goHome(){if(leaveBtn()&&!card){held=false;snd('page');goHouse()}}
addEventListener('keydown',e=>{if(asleep)return;if(e.key==='Escape'){if(card){if(/book|keep|shade/.test(card.name)){closeCard();nav()}}else goHome();return}if(card)return;if(held){held=false;return}if(S&&S.ph==='follow'&&(e.key==='ArrowRight'&&S.dir>0||e.key==='ArrowLeft'&&S.dir<0||e.key==='Enter'))goNext();if(H1&&e.key===' ')H1.hold=1;if(MODE==='house'&&e.target===document.body){const op=openRooms(m);if(e.key==='ArrowRight')houseSel=(houseSel+1)%op;if(e.key==='ArrowLeft')houseSel=(houseSel+op-1)%op;if(e.key==='Enter'){wake();const c=cells.find(q=>q.r===(lastReady()?0:houseSel));houseTap(c.x+9,c.y+9)}}});
addEventListener('keyup',e=>{if(H1&&e.key===' ')H1.hold=0});
/* ---------- the clock ---------- */
function tick(dt){clock+=dt;for(let i=later.length-1;i>=0;i--){const q=later[i];if(q&&(q.t-=dt)<=0){later.splice(i,1);q.f()}}
 for(const f of fx){f.t+=dt;f.x+=(f.vx||0)*dt;f.y+=(f.vy||0)*dt;if(f.vy!==undefined&&f.k!=='curl'&&f.k!=='keep'&&f.k!=='x')f.vy+=260*dt;if(f.k==='curl'){f.vx*=.95;f.vy*=.95}}fx=fx.filter(f=>f.t<f.l);for(const a of actors)a.t+=dt;actors=actors.filter(a=>a.t<2.2);
 if(iris<1)iris+=dt*4.2;if(label&&(label.t+=dt)>label.l)label=null;if(bubble&&(bubble.t+=dt)>bubble.l)bubble=null;if(handAt)handAt.t+=dt;if(hint)hint.t+=dt;if(back){drag*=.78;if(Math.abs(drag)<.5){drag=0;back=0}}if(dogUp&&dogUp<1)dogUp=(dogUp+=dt*.02)>.03?0:dogUp;
 if(slide&&(slide.t+=dt)>=slide.l)slide=null;
 if(P0&&!P0.hold&&!P0.slide&&!P0.dead&&S&&(S.ph==='find'||S.ph==='look')&&performance.now()-P0.t>230){P0.hold=1;pressed=null;lens={x:P0.sx,y:P0.sy,t:0};m.holds++;if(handAt&&handAt.how==='hold')handAt=null}
 if(lens)lens.t+=dt;
 if(S&&!slide){step(S,dt);events();if(S&&S.ph==='find'&&m.night>=1&&!m.holds&&S.round===1&&S.t>1.6&&!handAt&&!hint)handAt={...bare(),t:0,how:'hold'};if(handAt&&handAt.how==='hold'&&handAt.t>3.4){handAt=null;m.holds=1}}
 if(H1){hstep(H1,dt);hideEvents();if(H1&&!m.hide.taught&&!handAt){const s=H1;if(s.at&&s.ph==='sweep'&&Math.abs(s.look-s.x)<s.wide+70&&!s.hold)handAt={x:s.x,y:s.y+6,t:0,how:'hold'};else if(!s.at&&!s.go&&s.ate&&s.t>1){const p=s.places.find(p=>K[p.it.k][0]==='F')||s.places[0];handAt={x:p.it.x,y:midY(p.it.k,p.it.y,p.it.s),t:0,how:'tap'}}}
  if(H1&&handAt&&handAt.how==='hold'){if(H1.hold)H1.held1=(H1.held1||0)+dt;if(H1.held1>.7||H1.ph==='wait'){if(H1.held1>.7)m.hide.taught=1;handAt=null}}}
 if(LS&&MODE==='last')lastStep(dt);
 music(dt,MODE==='house'?0:S?S.r:H1?H1.r:LS?LS.r+3:0,MODE==='hide')}
function draw(){const g=ctx;g.setTransform(sc*D,0,0,sc*D,ox*D,oy*D);if(MODE==='house'){drawHouse(g);return}if(!S&&!H1&&!LS)return;
 if(H1&&MODE==='hide')drawHide(g);else if(LS&&MODE==='last')drawLast(g);else if(S)drawNight(g);
 if(label&&!black){const a=clamp(label.t*9,0,1)*clamp((label.l-label.t)*5,0,1);g.save();g.globalAlpha=a;tag(g,200,Math.max(24,Y0+(ST+66)/sc),label.s,label.neu);g.restore()}if(bubble)speech(g,bubble);keepDraw(g);
 g.setTransform(D*UI,0,0,D*UI,0,0);if(S)hud(g);if(H1&&MODE==='hide')hideHud(g);
 if(held&&!card){g.setTransform(sc*D,0,0,sc*D,ox*D,oy*D);hand(g,{x:200,y:300,t:1+clock%1.7,how:'tap'})}}
let raf=0,prev=0,acc=0,bad=0;
function loop(now){raf=requestAnimationFrame(loop);if(asleep)return;const d=Math.min(.05,(now-prev)/1000||0);bad=!card&&now-prev>27&&now-prev<200?bad+1:Math.max(0,bad-.5);prev=now;if(bad>90&&cap2>1){cap2=cap2>1.5?1.5:1;bad=0;size()}
 if(held){clock+=d;draw();return}acc+=d*SPEED;let n=0;while(acc>=1/60&&n++<240){acc-=1/60;tick(1/60)}if(n>=240)acc=0;draw()}
function pause(){save();asleep=true;letGo();lens=null;cancelAnimationFrame(raf);raf=0;if(AC&&AC.state==='running'){const p=AC.suspend();p&&p.catch(()=>{})}if(!card&&MODE!=='house')held=true}
function resume(){if(!asleep)return;asleep=false;prev=performance.now();if(AC&&!muted){const p=AC.resume();p&&p.catch(()=>{})}if(!raf)raf=requestAnimationFrame(loop)}
function setMute(v){muted=!!v;$('mute').classList.toggle('off',muted);$('mute').setAttribute('aria-pressed',muted);store(OKEY,{mute:muted});if(muted){if(AC){const p=AC.suspend();p&&p.catch(()=>{})}}else wake()}

/* ---------- cards ---------- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,f,c='b')=>{const b=el('button',c,x);b.type='button';b.addEventListener('click',()=>{wake();snd('page');f()});return b};
function openCard(o){card=o;label=bubble=null;$('card').textContent='';o.fill($('card'));$('over').classList.add('on');nav()}
function closeCard(){card=null;$('over').classList.remove('on')}
$('over').addEventListener('pointerdown',()=>wake());
const pic2=(w,h,f)=>{const c=mk(w*D,h*D),g=c.getContext('2d');c.style.width=w+'px';c.style.height=h+'px';g.scale(D,D);G=g;LW=1.6;HG=1;f(g);LW=1.6;HG=1;return c};
function thingPic(b,w,h){return pic2(w,h,g=>{if(b.gone){G.setLineDash([4,5]);E(w/2,h/2,w*.26,h*.3,-1);G.setLineDash([]);return}const[a,q]=dim(b.k),big=b.mark?34:12,z=Math.min((w-6)/(a+big),(h-6)/(q+big+(K[b.k]&&K[b.k][0]==='C'?16:0)),1.5);HG=clamp(1/z,1,2);LW=1.4/z**.6;const hg=K[b.k]&&hang(b.k);g.translate(w/2,h/2+(hg?-q*z/2:q*z/2)+(b.mark==='ears'?6*z:b.mark==='feet'?-5*z:0));g.scale(z,z);if(b.rot){g.translate(0,hg?q:-q);g.scale(1,-1)}if(b.flip)g.scale(-1,1);thing(b.k,{mark:b.mark,ms:1})})}
const NUM=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen'];
// what it draws of you. It has always drawn a lamp
const DOOD=['It drew you a picture.','It drew you again. Same as last time.','You, on a sunny day.','You two, holding hands.','You, waving. You have feet in this one.','You, being very quiet.','You at dinner. There is a chair.','You. It got the nose right.'];
function doodle(g,n,w,h){G=g;seed(n*3+1);const x=w/2,y=h-12,k=n%8;LW=2.2;const s=h/110;g.save();g.translate(k===3||k===6?x-24*s:x,y);g.scale(s,s);const l=(...p)=>ink(p.map(v=>v+j(1.4)),0,0,2.2);l(-16,0,17,1);l(0,0,-1,-34);P(5,-15,-66,13,-68,27,-34,-26,-33);if(k>=1){dot(-7,-48,2.4);dot(8,-49,2.4);C(-6,-41,1,-37,8,-42)}if(k>=4||k===3){l(-6,0,-9,9);l(6,0,9,9);l(-9,9,-15,9);l(9,9,16,9)}if(k===4){C(26,-40,38,-52,44,-66);C(-25,-38,-36,-30,-38,-22)}if(k===7)B(0,-3,-47,3,-47,2,-42,-2,-42);
 if(k===2){E(58,-88,9,9,5);for(let i=0;i<8;i++)l(58+Math.cos(i*.785)*13,-88+Math.sin(i*.785)*13,58+Math.cos(i*.785)*20,-88+Math.sin(i*.785)*20)}if(k===3){C(22,-22,38,-12,52,-20);g.translate(66,0);g.save();whatnot(g,1,{r:17,smile:1});g.restore()}if(k===5){C(-22,-12,-34,-20,-46,-12);C(24,-12,36,-20,48,-12)}if(k===6){g.translate(66,0);L(-14,-50,-14,0);L(-14,-26,14,-26);L(14,-26,14,0)}g.restore();LW=1.6}
function nightCard(s){snd(s.won?'end':'soft');const n=s.got.length,op=openRooms(m),k=m.drawn++;const isNew=op>(s.op0||0)&&NEED.some(q=>q>m.bond-n&&q<=m.bond&&q>0);save();
 const fill=(c)=>{const tight=H-ST-SB<560;c.append(el('h2','',s.won?NUM[n]+' caught':n?NUM[n]+' caught, then dark':'Dark so soon'));
  c.append(pic2(tight?200:270,tight?70:104,g=>doodle(g,k,tight?200:270,tight?70:104)));c.append(el('p','',lastReady()?'It put its picture away. It has an idea.':isNew?'And it left a door open: '+ROOMS[op-1].n.toLowerCase()+'.':DOOD[k%8]));
  if(m.pages&&m.pages.length){c.append(el('p','','Its notes about you. Tear one out and it forgets.'));const d=el('div','slips');m.pages.slice(0,tight?2:3).forEach((p,i)=>{const b=el('button','slip',p.t);b.type='button';const ic=el('i');ic.append(pic2(26,26,g=>{G=g;seed(2);LW=1.5;P(0,4,3,15,3,13,9,16,13,12,18,15,24,4,24);P(0,19,4,24,5,23,24,18,24,16,18,20,13,17,9)}));b.append(ic);b.addEventListener('click',()=>{if(!m.pages)return;wake();snd('tear');tear(m,i);save();b.classList.add('torn');for(const q of d.children)if(q!==b)q.classList.add('kept');setTimeout(()=>{b.className='slip kept stub';b.textContent='Torn out. It forgot.'},RM.matches?0:480)});d.append(b)});c.append(d)}
  if(s.newShade)c.append(el('p','','New lampshade: '+SHADES[s.newShade][0]+'. Find it under Lamps.'));
  const r=el('div','row');r.append(btn('Good night',goHouse,'b y'));c.append(r)};openCard({name:'night',fill})}
function pageRow(c,i,n,go){const r=el('div','row');r.append(btn('‹',()=>go((i+n-1)%n)),el('span','n',`${i+1} of ${n}`),btn('›',()=>go((i+1)%n)),btn('Close',()=>{closeCard();nav()},'b y'));c.append(r)}
let bookAt=0;
function bookCard(p=bookAt){bookAt=p;const op=openRooms(m);openCard({name:'book',again:()=>bookCard(bookAt),turn:d=>bookCard((bookAt+d+op)%op),fill(c){const t=H-ST-SB<560,w=Math.min(84,(Math.min(W-24,400)-60)/4),h=t?56:76;c.append(el('h2','',ROOMS[p].n));const say=el('div','say','The first of each kind it has tried in here.'),g=el('div','grid');m.book[p].forEach((b,i)=>{const q=el('button','cell'+(b?'':' no'),b?null:'?');q.type='button';q.style.height=h+'px';if(b)q.append(thingPic(b,w-6,h-6));q.addEventListener('click',()=>{snd('press');for(const z of g.children)z.classList.remove('on');q.classList.add('on');say.textContent=b?b.n+'.':i===7?'Its best trick in this room. Not caught yet.':['Something odd about a thing.','One thing too many.','Something turned around.','Something the wrong size.','The wrong thing.','Something that moved.','Something that is not there.'][i]+' Not caught yet.'});g.append(q)});c.append(g,say);pageRow(c,p,op,bookCard)}})}
let keepAt=0;
function keepCard(p=keepAt){keepAt=p;openCard({name:'keep',again:()=>keepCard(keepAt),turn:d=>keepCard((keepAt+d+3)%3),fill(c){const t=H-ST-SB<560,w=Math.min(84,(Math.min(W-24,400)-60)/4),h=t?56:78;c.append(el('h2','','Cupboard of finds'));const n=m.finds.length,say=el('div','say',n<24?`${n} of 24. It drops one in ${FIND} catches, and never later than the ${FINDMAX}th.`:'All 24. The cupboard hums at night.'),g=el('div','grid');for(let i=p*8;i<p*8+8;i++){const on=m.finds.includes(i),q=el('button','cell'+(on?'':' no'),on?null:'?');q.type='button';q.style.height=h+'px';if(on)q.append(thingPic({k:KEEPS[i][1],mark:KEEPS[i][2]},w-6,h-6));q.addEventListener('click',()=>{snd('press');for(const z of g.children)z.classList.remove('on');q.classList.add('on');say.textContent=on?KEEPS[i][3]:'Dropped somewhere near '+ROOMS[KEEPS[i][0]].n.toLowerCase()+'.'});g.append(q)}c.append(g,say);pageRow(c,p,3,keepCard)}})}
let shAt=-1;
function shadeCard(p=shAt<0?m.shade:shAt){shAt=p;const n=booked(m);openCard({name:'shade',again:()=>shadeCard(shAt),turn:d=>shadeCard((shAt+d+6)%6),fill(c){const on=shadeOpen(m,p),t=H-ST-SB<560,h=t?120:180;c.append(el('h2','',SHADES[p][0]));c.append(pic2(160,h,g=>{const z=h/125;g.translate(80,h-14*z);g.scale(z,z);if(!on)g.globalAlpha=.35;lampYou(g,1,{shade:p,light:on?1:0})}));c.append(el('p','',SHADES[p][1]));const r=el('div','row');if(on)r.append(m.shade===p?el('b','','You carry this one'):btn('Carry this one',()=>{m.shade=p;save();snd('on');shadeCard(p)}));else r.append(el('b','',`${n} of ${SHADES[p][2]} things in the book`));r.style.margin='4px 0 12px';r.style.minHeight='46px';c.append(r);pageRow(c,p,6,shadeCard)}})}
function hideCard(s){openCard({name:'hide',fill(c){c.append(el('h2','',s.won?'Nobody saw a thing':'Found!'));c.append(pic2(200,100,g=>{g.translate(80,92);lampYou(g,1,{light:1,feet:1,face:s.won?'shut':'open',shade:m.shade});g.translate(62,2);whatnot(g,1,{r:18,smile:1,wide:!s.won,arms:s.won?'up':0})}));const w=Object.keys(m.hide.mem).filter(k=>m.hide.mem[k]>.5).map(k=>K[k][3]);c.append(el('p','',s.won?`${s.ate} biscuits. Evening ${s.n+1} done.`:`${s.ate} of ${s.want} biscuits.`));if(w.length)c.append(el('p','','They will look twice at: '+w.slice(0,3).join(', ')+'.'));const r=el('div','row');r.append(btn('To the house',goHouse),btn(s.won?'Next evening':'Again',()=>startHide(),'b y'));c.append(r)}})}
function endCard(){seated=1;spr.clear();snd('find');openCard({name:'end',fill(c){m.fin=2;save();const w=Math.min(300,W-70),h=w*.78,t=H-ST-SB<560,z=t?.72:1;c.append(pic2(w*z,h*z,g=>{const q=w*z/112;g.translate(w*z/2,9*q);g.scale(q,q);LW=1;HG=1/q+.4;A.portrait();LW=1.6;HG=1}));c.append(el('h2','','The chair was always yours'));c.append(el('p','','Now it wants to teach you how to pretend. But they have all gotten better at looking.'));const r=el('div','row');r.append(btn('Go and hide',()=>startHide()),btn('Good night',goHouse,'b y'));c.append(r)}})}
function nav(){$('home').hidden=!leaveBtn()||!!card;const n=$('nav'),on=MODE==='house'&&!card;n.classList.toggle('on',on);if(!on)return;n.textContent='';n.append(btn('Book',()=>bookCard()),btn('Finds',()=>keepCard()),btn('Lamps',()=>{shAt=-1;shadeCard()}));if(m.fin)n.append(btn('Hide!',()=>startHide(),'b y'))}
// cards with pages also turn with a slide sideways
let cs=null;$('over').addEventListener('pointerdown',e=>{cs={x:e.clientX,y:e.clientY,id:e.pointerId}});$('over').addEventListener('pointerup',e=>{if(cs&&cs.id===e.pointerId&&card&&card.turn){const d=e.clientX-cs.x;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.clientY-cs.y)*1.4){snd('page');card.turn(d<0?1:-1)}}cs=null});$('over').addEventListener('pointercancel',()=>{cs=null});
// one line on how it is going, for the feed
function told(){return `${m.bond} caught in ${m.night} evenings, ${openRooms(m)} of 8 rooms open, ${booked(m)} of 64 in the book, ${m.finds.length} of 24 keepsakes${m.fin===2?', the ending seen':''}.`}
/* ---------- begin ---------- */
$('home').addEventListener('click',goHome);
$('mute').addEventListener('click',()=>setMute(!muted));
{const o=store(OKEY);muted=!!(o&&o.mute);$('mute').classList.toggle('off',muted)}
m=repair(store(KEY))||fresh(Math.floor(Math.random()*1e9));seated=m.fin?1:0;
size();addEventListener('resize',()=>{size();nav()});addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else resume()});
if(m.fin===1){goHouse();endCard()}else if(m.night===0)startNight(0);else goHouse();
raf=requestAnimationFrame(t=>{prev=t;raf=requestAnimationFrame(loop)});


/* own.js */
// That Was Not a Lamp: what the feed needs to know (see shared/page.js). Written by hand.
let kept=null;
Page.own({
 save,
 button:'#mute',
 muted:()=>muted,
 still:()=>true, // only taps, holds and sideways slides are the game's: a flick up or down may leave at any moment
 back:()=>{if(!card&&MODE!=='house')held=true}, // it waits, just as it was left, for a touch
 rest:()=>card?100:0,
 tell:()=>told(),
 // it looks for a breath, sometimes through the big glass, catches whatever is pretending and follows it next door. Each evening begins in another room
 show:{
  n:0,wait:0,at:null,
  evening(){const r=[0,3,4,6,2,5,7,1][this.n++%8];m.night=5;m.bond=200;m.been.fill(0);m.holds=1;startNight(r,Math.floor(Math.random()*1e9));S.look=this.n>1?1.2:.5;S.first=false;this.wait=.5;this.at=null;$('home').hidden=true},
  start(){kept={m,seated,end:!!card&&card.name==='end'};m=fresh(Math.floor(Math.random()*1e9));m.shade=kept.m.shade;seated=0;spr.clear();this.n=0;this.evening()},
  step(){held=false;if(card||MODE!=='night'||!S||S.over||S.ph==='out'){this.evening();return}
   if(S.ph==='look')S.look=Math.min(S.look,1.5);
   if(S.ph==='follow'){if(!slide&&S.t>.75)goNext();return}
   if(S.ph!=='find'||slide||black||iris<.9){this.at=null;return}
   if((this.wait-=.05)>0&&!this.at)return;
   const it=S.items.find(i=>i.me);if(!it)return;let x=it.x,y=midY(it.k,it.y,it.s*(it.gs||1));
   // where a finger would really hit it, when something stands close by
   for(const[a,b]of[[0,0],[0,-14],[0,14],[-14,0],[14,0],[-14,-14],[14,-14],[-14,14],[14,14]]){const q=under(S,x+a,y+b);if(q&&q.me){x+=a;y+=b;break}}
   const a=this.at;if(!a||a.it!==it){this.at={it,t:0,far:this.n>1||S.round?Math.random()<.35?1:0:0,d:x>200?-1:1};ptr=[x,y];return}
   a.t+=.05;if(a.far&&a.t<1){const q=clamp(a.t/.75,0,1),z=1-q*q*(3-2*q);if(!lens)lens={x:0,y:0,t:0};lens.x=x+a.d*90*z;lens.y=y+30*z;return}
   if(pressed!==it){lens=null;pressed=it;return}
   pressed=null;this.at=null;this.wait=.35+Math.random()*.6;tapNight(x,y)},
  // somebody new begins the first evening, in the same house. Anybody else is back where the game opens
  end(){pressed=lens=null;P0=null;drag=back=0;held=false;m=kept.m;seated=kept.seated;spr.clear();minis={};const end=kept.end;kept=null;
   if(m.night===0){m.been[0]=Math.max(0,m.been[0]-1);startNight(0)}else{goHouse();if(end)endCard()}}
 }
});

})();
