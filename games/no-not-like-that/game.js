/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM */
/* the rules. No page access; runs alone in Node */
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,has=(a,x)=>a.indexOf(x)>=0;
/* what can be noticed, and the part of him that notices it */
const TR=['pink','hat','big','hot','smell','noise','stripe','sad','same','who','both'];
const [PINK,HAT,BIG,HOT,SMELL,NOISE,STRIPE,SAD,SAME,WHO,BOTH]=TR.map((_,i)=>i),NT=TR.length;
const PARTS=[
 {id:'pink',n:'A round eye',t:'Now he can see pink.',how:'tap'},{id:'hat',n:'A hat on a spring',t:'It lifts when it meets another hat.',how:'tap'},{id:'big',n:'A measuring tape',t:'He knows big when he sees it.',how:'slide'},
 {id:'hot',n:'A thermometer',t:'He can feel what is hot.',how:'tap'},{id:'smell',n:'A nose',t:'You may be sorry.',how:'hold'},{id:'noise',n:'An ear trumpet',t:'Now he hears things.',how:'slide'},{id:'stripe',n:'A monocle',t:'For stripes.',how:'hold'},
 {id:'sad',n:'The heart of an old clock',t:'He can tell when somebody is sad.',how:'hold'},{id:'same',n:'A pocket watch',t:'He remembers what came just before.',how:'slide'},{id:'who',n:'A bow tie',t:'He minds who is asking.',how:'tap'},{id:'both',n:'A hinge',t:'He can think of two things at once.',how:'hold'},
 {id:'magnet',n:'A magnet',t:'What you show him sticks harder.',how:'slide'},{id:'cork',n:'A cork',t:'He never gets stubborn.',how:'tap'},{id:'blink',n:'Blinkers',t:'Tap a picture in his head and he forgets it, once a lesson.',how:'tap'}];
const HELP=['magnet','cork','blink'];
/* the family */
const FAM=[{id:'oblong',n:'Great-Aunt Oblong'},{id:'thimble',n:'Uncle Thimble'},{id:'marrow',n:'Cousin Marrow, who cooks'},{id:'colonel',n:'The Colonel'},{id:'hush',n:'Grandpa Hush'},{id:'boom',n:'Baby Boom'},{id:'dot',n:'Dot'},{id:'dash',n:'Dash'},{id:'vesper',n:'Aunt Vesper'},{id:'lodger',n:'The Lodger'}];
const ROOMS=[{id:'hall',n:'The Hall'},{id:'kitchen',n:'The Kitchen'},{id:'library',n:'The Library'},{id:'nursery',n:'The Nursery'},{id:'dining',n:'The Dining Room'},{id:'drawing',n:'The Drawing Room'},{id:'attic',n:'The Attic'}];
/* one lesson: room, who wants it, what they say, the things, what he can notice, the wish, the place it is true for (1 right, 0 left), the two places, which place is the kind one, how many come at the end */
const one=a=>({k:'one',a}),not=a=>({k:'not',a}),and=(a,b)=>({k:'and',a,b}),or=(a,b)=>({k:'or',a,b}),but=(a,b)=>({k:'but',a,b}),xor=a=>({k:'xor',a,b:WHO});
const PEOPLE=['man','lady','child'],LE=[
 {id:'h1',r:0,f:0,q:'Post in the rack. Toast in me.',b:['letter','toast'],T:[PINK],w:one(PINK),s:1,L:'rack',R:'mouth',y:1,n:5,food:1},
 {id:'h2',r:0,f:0,q:'That was a LOVE letter. Toast is the hot one.',b:['letter','toast','bun'],T:[PINK,HOT],w:one(HOT),s:1,L:'rack',R:'mouth',y:1,n:6},
 {id:'h3',r:0,f:1,q:'A guest wears a hat. The rest are lost.',b:PEOPLE,T:[HAT,PINK],w:one(HAT),s:0,L:'door',R:'gate',y:0,n:6},
 {id:'h4',r:0,f:0,q:'Nobody bigger than me, please.',b:PEOPLE,T:[BIG,HAT,PINK],w:one(BIG),s:1,L:'door',R:'gate',y:0,n:8},
 {id:'h5',r:0,f:1,q:'Burglars wear stripes. It is the law.',b:PEOPLE,T:[STRIPE,HAT,PINK],w:one(STRIPE),s:0,L:'cupboard',R:'door',y:1,n:8},
 {id:'h6',r:0,eve:1,f:0,q:'A party. He does the door alone.'},
 {id:'k1',r:1,f:2,q:'If it smells, out it goes.',b:['fish','cheese','pie'],T:[SMELL,HOT,PINK],w:one(SMELL),s:1,L:'larder',R:'dustbin',y:0,n:8},
 {id:'k2',r:1,f:2,q:'Dinner is hot AND big. The rest can wait.',b:['pie','egg','pot'],T:[HOT,BIG,PINK],w:and(HOT,BIG),s:1,L:'larder',R:'table',y:1,n:8},
 {id:'k3',r:1,f:2,q:'Smelly or stripy? Then the cat has it.',b:['fish','jelly','bun'],T:[SMELL,STRIPE,HOT],w:or(SMELL,STRIPE),s:0,L:'cat',R:'table',y:0,n:8},
 {id:'k4',r:1,f:1,rv:1,q:'Sterling does this blindfold. Hot, with a lid: oven.',b:['pot','pie','egg'],T:[HOT,HAT,PINK],w:and(HOT,HAT),s:1,L:'table',R:'oven',y:0,n:8},
 {id:'k5',r:1,f:3,q:'A stink is fine if it is HOT. That is cheese.',b:['cheese','fish','pot'],T:[SMELL,HOT,BIG,PINK],w:but(SMELL,HOT),s:0,L:'dustbin',R:'table',y:1,n:8},
 {id:'k6',r:1,eve:1,f:2,q:'Dinner for forty. He cooks alone.'},
 {id:'l1',r:2,f:3,q:'Never two alike in a row on MY shelf.',b:['book','globe','ink'],T:[SAME,PINK],w:one(SAME),s:1,L:'shelf',R:'box',y:0,n:8},
 {id:'l2',r:2,f:3,q:'Two alike in a row: burn the second.',b:['book','globe','ink'],T:[SAME,BIG,PINK],w:one(SAME),s:0,L:'fire',R:'shelf',y:1,n:8},
 {id:'l3',r:2,f:4,q:'Shh. Anything loud goes outside.',b:['clock','book','parrot'],T:[NOISE,SAME,HAT],w:one(NOISE),s:1,L:'shelf',R:'window',y:0,n:8},
 {id:'l4',r:2,f:3,rv:1,q:'Loud, or the same again: out with it!',b:['clock','parrot','book'],T:[NOISE,SAME,BIG],w:or(NOISE,SAME),s:0,L:'window',R:'shelf',y:1,n:8},
 {id:'l5',r:2,f:4,q:'The same again is dull. Unless it sings.',b:['parrot','clock','globe'],T:[SAME,NOISE,STRIPE,PINK],w:but(SAME,NOISE),s:1,L:'shelf',R:'box',y:0,n:10},
 {id:'l6',r:2,eve:1,f:4,q:'The book club comes. Grandpa sleeps through it.'},
 {id:'n1',r:3,f:6,tm:1,q:'Take it off when it sings. Not before!',b:['pot'],T:[NOISE,HOT],w:one(NOISE),s:1,L:'wait',R:'table',y:1,n:6},
 {id:'n2',r:3,f:7,tm:1,q:'Eat it when it has STOPPED being hot.',b:['pie','jelly','bun'],T:[HOT,PINK,NOISE],w:not(HOT),s:1,L:'wait',R:'mouth',y:1,n:6},
 {id:'n3',r:3,f:5,tm:1,q:'Waa. (A cuddle, when I am sad.)',b:['baby'],T:[SAD,NOISE,PINK],w:one(SAD),s:1,L:'wait',R:'cuddle',y:1,n:6},
 {id:'n4',r:3,f:6,rv:1,tm:1,q:'Hot AND singing. That is when it is tea.',b:['pot','egg'],T:[HOT,NOISE,BIG],w:and(HOT,NOISE),s:1,L:'wait',R:'table',y:1,n:6},
 {id:'n5',r:3,f:5,tm:1,q:'Waa. (Sad and quiet: cuddle. Sad and LOUD: run.)',b:['baby'],T:[SAD,NOISE,HOT,PINK],w:but(SAD,NOISE),s:1,L:'wait',R:'cuddle',y:1,n:7},
 {id:'n6',r:3,eve:1,f:5,q:'Bedtime. He is alone with them.'},
 {id:'d1',r:4,f:8,q:'Hot soup, always. But never soup that is crying.',b:['soup','pie','jelly'],T:[HOT,SAD,PINK],w:but(HOT,SAD),s:1,L:'larder',R:'table',y:1,n:8},
 {id:'d2',r:4,f:8,q:'Hats off at table! But don’t argue with big ones.',b:PEOPLE,T:[HAT,BIG,NOISE],w:but(HAT,BIG),s:0,L:'stand',R:'table',y:1,n:8},
 {id:'d3',r:4,f:3,q:'If it is for the Colonel, he is served FIRST.',b:['soup','fish','pie'],T:[WHO,HOT,PINK],w:one(WHO),s:1,L:'larder',R:'table',y:1,n:8,B:3},
 {id:'d4',r:4,f:8,rv:1,q:'Smelly goes back. Unless the Colonel asked for it.',b:['cheese','fish','soup'],T:[SMELL,WHO,HOT],w:but(SMELL,WHO),s:0,L:'dustbin',R:'table',y:1,n:8,B:3},
 {id:'d5',r:4,f:8,q:'Loud or smelly guests sit with the children.',b:PEOPLE,T:[NOISE,SMELL,HAT,SAD],w:or(NOISE,SMELL),s:1,L:'table',R:'stool',y:0,n:10},
 {id:'d6',r:4,eve:1,f:8,q:'Nine courses. One tin butler.'},
 {id:'r1',r:5,f:6,q:'Dot: pink goes HERE. Dash: pink goes THERE.',b:['cushion','lamp','vase'],T:[PINK,WHO],w:xor(PINK),s:0,L:'sofa',R:'box',y:0,n:8,A:6,B:7},
 {id:'r2',r:5,f:7,q:'Dash: big ones out! Dot: big ones stay!',b:['vase','cushion','lamp'],T:[BIG,WHO,PINK],w:xor(BIG),s:0,L:'sofa',R:'box',y:0,n:8,A:6,B:7},
 {id:'r3',r:5,f:8,q:'Vesper loves sad guests. Thimble can’t bear them.',b:PEOPLE,T:[SAD,WHO,STRIPE],w:xor(SAD),s:1,L:'gate',R:'sofa',y:1,n:8,A:8,B:1},
 {id:'r4',r:5,f:0,rv:1,q:'I let hats in. My nephew does it the wrong way round.',b:PEOPLE,T:[HAT,WHO,NOISE],w:xor(HAT),s:0,L:'sofa',R:'gate',y:0,n:8,A:0,B:1},
 {id:'r5',r:5,f:2,q:'I like a smell. The Lodger likes everything else.',b:['cheese','cushion','fish'],T:[SMELL,WHO,BIG,PINK],w:xor(SMELL),s:1,L:'window',R:'sofa',y:1,n:10,A:2,B:9},
 {id:'r6',r:5,eve:1,f:6,q:'The whole family, in one room.'},
 {id:'a1',r:6,f:9,q:'“Do I look nice?” If they are sad: yes. Always yes.',b:PEOPLE,T:[SAD,HAT],w:one(SAD),s:1,L:'truth',R:'fib',y:1,n:8},
 {id:'a2',r:6,f:9,q:'Sad, AND in a new hat? Then it is a lovely hat.',b:PEOPLE,T:[SAD,HAT,BIG],w:and(SAD,HAT),s:1,L:'truth',R:'fib',y:1,n:8},
 {id:'a3',r:6,f:4,q:'Be kind to the sad ones. But never fib to me.',b:PEOPLE,T:[SAD,WHO,NOISE],w:but(SAD,WHO),s:0,L:'fib',R:'truth',y:0,n:8,B:4},
 {id:'a4',r:6,f:0,q:'Sad or old and loud, dear. Fib to us all.',b:PEOPLE,T:[SAD,NOISE,STRIPE,PINK],w:or(SAD,NOISE),s:1,L:'truth',R:'fib',y:1,n:10},
 {id:'a5',r:6,eve:1,f:9,q:'Everybody asks him everything.'},
 {id:'end',r:6,fin:1,f:9,q:'Somebody is at the door.'}];
const byId=id=>LE.find(l=>l.id===id);
const rnd=o=>{o.r=(o.r+0x6D2B79F5)|0;let t=Math.imul(o.r^o.r>>>15,1|o.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=(o,a)=>a[rnd(o)*a.length|0];
const wish=(q,x)=>q.k==='one'?!!x[q.a]:q.k==='not'?!x[q.a]:q.k==='and'?!!(x[q.a]&&x[q.b]):q.k==='or'?!!(x[q.a]||x[q.b]):q.k==='but'?!!(x[q.a]&&!x[q.b]):!!x[q.a]!==!!x[q.b];
/* where a thing belongs: 1 right, 0 left */
const place=(L,it)=>L.food?(it.b==='toast'?1:0):wish(L.w,it.x)?L.s:1-L.s;
const zeros=()=>Array(NT).fill(0);
/* ---------- his mind. BIAS stands for "anything at all" */
const SURE=.5,BIAS=NT;
const mind=(hab,k)=>{const h=[...(hab||zeros()).map(v=>v*(k==null?.4:k)),0];return{h,w:h.slice(),n:Array(NT+1).fill(0),off:[],ex:[]}};
const seesOf=(L,x)=>{const o=L.T.filter(t=>x[t]);if(L.w.k==='xor'&&x[L.w.a]&&x[WHO])o.push(BOTH);return o};
const canSee=L=>L.w.k==='xor'?[...L.T,BOTH]:L.T;
const feel=(M,L,x)=>{let v=M.w[BIAS]*.7;for(const t of seesOf(L,x))if(!has(M.off,t))v+=M.w[t];return v};
/* One example more, and he makes up his mind afresh from all he was shown: the smallest change from his old habits that explains it (ridge regression, a real learner).
   What was there by chance shares the credit, until an example pulls it apart. A thing shown twice counts twice: that is how he gets stubborn */
const LAM=.22;
function learn(M,L,x,side,o={}){const y=side?1:-1,e=Math.max(0,1-feel(M,L,x)*y),see=seesOf(L,x).filter(t=>!has(M.off,t)),f=Array(NT+1).fill(0);for(const t of see)f[t]=1;f[BIAS]=.7;const key=f.join('')+y,old=M.ex.find(q=>q.key===key);
 if(old){if(!o.cork){old.c++;for(const t of see)M.n[t]=Math.min(6,M.n[t]+1);if(!see.length)M.n[BIAS]=Math.min(6,M.n[BIAS]+1)}}else M.ex.push({key,f,y,c:1});solve(M,o.magnet?.06:LAM);return e}
function solve(M,lam){const n=NT+1,A=Array.from({length:n},(_,i)=>{const r=Array(n+1).fill(0);r[i]=lam;return r});for(const q of M.ex){let v=q.y;for(let i=0;i<n;i++)v-=q.f[i]*M.h[i];for(let i=0;i<n;i++)if(q.f[i]){for(let j=0;j<n;j++)A[i][j]+=q.c*q.f[i]*q.f[j];A[i][n]+=q.c*q.f[i]*v}}
 for(let i=0;i<n;i++){const p=A[i][i];for(let j=i;j<=n;j++)A[i][j]/=p;for(let k=0;k<n;k++)if(k!==i&&A[k][i]){const z=A[k][i];for(let j=i;j<=n;j++)A[k][j]-=z*A[i][j]}}for(let i=0;i<n;i++)M.w[i]=clamp(M.h[i]+A[i][n],-2,2)}
/* ---------- things. x says which marks a thing has */
const thing=(o,L,want,mix)=>{for(let k=0;k<60;k++){const x=zeros();for(const t of L.T)if(t!==SAME)x[t]=rnd(o)<.5?1:0;const it={b:pick(o,L.b),x,c:rnd(o)*4|0};if(has(L.T,SAME))return it;
  if(L.food){it.b=want?'toast':'letter';x[PINK]=want?1:0;return it}if((wish(L.w,x)?L.s:1-L.s)!==want)continue;
  /* what does not matter goes along with what does, most of the time: that is the trap */
  for(const t of decoys(L))x[t]=rnd(o)<mix?(((want===L.s)?1:0)):(rnd(o)<.5?1:0);if((wish(L.w,x)?L.s:1-L.s)===want)return it}return {b:L.b[0],x:zeros(),c:0}};
const decoys=L=>L.T.filter(t=>t!==L.w.a&&t!==L.w.b&&t!==SAME);
/* timing: one thing goes through four states */
const STATE_T=1.35;
const states=(o,L)=>{const a=[];let good=0;for(let i=0;i<4;i++){let want=i<3?(rnd(o)<.36?1:0):(good?(rnd(o)<.5?1:0):1);const it=thing(o,L,want,.45);if(want)good=1;if(i&&a[i-1].every((v,j)=>v===it.x[j])){it.x=thing(o,L,want,.2).x}a.push(it.x)}return a};
const fill=s=>{while(s.hand.length<3)s.hand.push(null);for(let i=0;i<3;i++)if(!s.hand[i]){let it;for(let k=0;k<12;k++){const others=s.hand.filter(Boolean),r=others.filter(h=>place(s.L,h)===1).length,want=others.length<2?(rnd(s)<.5?1:0):r===2?0:r===0?1:(rnd(s)<.5?1:0);
   /* one of the three always goes against the grain */
   const plain=!others.some(h=>h.odd);it=thing(s,s.L,want,plain?0:s.L.r===0&&s.used<2?.9:.72);if(plain)it.odd=1;if(!others.some(h=>h.b===it.b&&h.x.every((v,j)=>v===it.x[j])))break}
  if(s.L.tm){it.st=states(s,s.L);it.i=0;it.x=it.st[0]}it.key=++s.keys;it.slot=i;s.hand[i]=it}};
/* the row at the end: half for each place, every trap both ways, and the order mixed */
function row(o,L,n,last){const a=[];if(L.food){const q=[['letter',0],['toast',1],['toast',1],['letter',0],['letter',1]];return q.map(([b,p])=>{const x=zeros();x[PINK]=p;return{b,x,c:0}})}
 if(has(L.T,SAME)){let prev=last;for(let i=0;i<n;i++){const dup=prev!=null&&rnd(o)<.48,it=thing(o,L,0,0);it.b=dup?prev:pick(o,L.b.filter(b=>b!==prev));for(const t of L.T)if(t!==SAME)it.x[t]=rnd(o)<.5?1:0;prev=it.b;a.push(it)}return a}
 for(let i=0;i<n;i++){const it=thing(o,L,i%2,0);if(L.tm){it.st=states(o,L);it.i=0;it.x=it.st[0]}else{const D=decoys(L);if(i<4)for(const t of D)it.x[t]=(i>>1)&1}a.push(it)}
 for(let i=n-1;i>0;i--){const j=rnd(o)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
/* ---------- the whole game's memory */
const fresh=seed=>({v:1,seed:seed>>>0,hab:zeros(),les:{},at:'h1',parts:[],free:null,rec:TR.map(()=>[0,0]),shown:0,nots:0,alone:0,runs:0,dress:0,dares:{},fin:0,house:0,hl:null,tut:0});
const PAR={h1:2,h2:3,h3:2,h4:3,h5:3};const parOf=L=>L.par||PAR[L.id]||(L.w.k==='one'||L.w.k==='not'?(L.T.length>2?4:3):L.w.k==='xor'?6:5);
const pipsOf=L=>L.id==='h1'?4:parOf(L)+(L.w.k==='xor'||L.T.length>3?4:3);
const helpOf=m=>({[m.free]:1});
function begin(m,id){const L=typeof id==='object'?id:byId(id);m.runs++;const s={m,L,r:(m.seed+Math.imul(m.runs,7919)+Math.imul(LE.indexOf(L)+3,104729))|0,keys:0,ev:[],t:0,hand:[],cur:null,last:null,ph:'teach',used:0,pips:0,right:0,wrong:0,log:[],bl:null,cough:0,h:helpOf(m),taughtX:{}};
 if(L.eve)return evening(s);if(L.fin){s.ph='final';return s}
 s.M=mind(m.hab,m.house?.75:null);if(L.id==='h1')s.M=mind();s.pips=pipsOf(L);if(L.id==='h1'){s.script=['letter','toast','letter','toast'];s.hand=[null,null,null];feedH1(s)}else fill(s);return s}
/* the first lesson hands him one thing at a time */
function feedH1(s){const b=s.script.shift();if(!b)return;const x=zeros();x[PINK]=b==='toast'?1:0;s.cur={b,x,c:0,key:++s.keys,t:0,from:-1};s.ev.push({k:'give'})}
const xOf=(s,it)=>{if(has(s.L.T,SAME))it.x[SAME]=s.last!=null&&s.last===it.b?1:0;return it.x};
const lean=s=>s.cur?feel(s.M,s.L,xOf(s,s.cur)):0;
const sure=s=>Math.abs(lean(s))>=SURE;
function give(s,i){if(s.ph!=='teach'||!s.hand[i])return false;if(s.cur&&s.cur.go)return false;if(s.cur){if(s.cur.from<0)return false;s.hand[s.cur.from]=s.cur}s.cur=s.hand[i];s.cur.from=i;s.cur.t=0;s.hand[i]=null;xOf(s,s.cur);s.ev.push({k:'give'});return true}
function back(s){const c=s.cur;if(!c||c.go||c.from<0)return;s.hand[c.from]=c;s.cur=null;s.ev.push({k:'back'})}
const canTeach=s=>s.ph==='teach'&&s.cur&&!s.cur.go&&s.pips>0;
const sig=(L,x)=>L.T.map(t=>x[t]).join('');
function record(m,L,x,side){const y=side===L.y?0:1;for(const t of L.T)if(x[t])m.rec[t][y]++}
/* you show him: side 1 right, 0 left */
function teach(s,side){if(!canTeach(s))return false;const c=s.cur,v=lean(s),not=v!==0&&(v>0?1:0)!==side&&Math.abs(v)>.12;const e=learn(s.M,s.L,c.x,side,s.h);s.used++;s.pips--;s.one=s.used===1?side+1:s.one===side+1?s.one:0;if(not)s.nots=(s.nots||0)+1;s.m.shown++;if(not)s.m.nots++;record(s.m,s.L,c.x,side);s.taughtX[sig(s.L,c.x)]=1;c.go=1;c.side=side;c.gt=0;c.by='you';s.ev.push({k:'taught',side,not,dull:e<.4,ok:place(s.L,c)===side,it:c});return true}
function nod(s){if(!s.cur||s.cur.go)return false;if(sure(s)||s.pips<=0){alone(s);return true}const v=lean(s);if(Math.abs(v)<.02)return false;return teach(s,v>0?1:0)}
function alone(s){const c=s.cur,v=lean(s),side=v===0?(rnd(s)<.5?1:0):v>0?1:0;c.go=1;c.side=side;c.gt=0;c.by='him';const ok=place(s.L,c)===side;if(!ok)blunder(s,c,side);else s.m.alone++;s.ev.push({k:'alone',side,ok,it:c})}
function blunder(s,c,side){if(!s.bl)s.bl={b:c.b,x:c.x.slice(),side,why:why(s.M,s.L,c.x,side),c:c.c}}
/* the belief that pulled hardest the way he went */
function why(M,L,x,side){let b=BIAS,m=Math.max(0,M.w[BIAS]*.7*(side?1:-1));for(const t of seesOf(L,x)){if(has(M.off,t))continue;const q=M.w[t]*(side?1:-1);if(q>m){m=q;b=t}}return b}
function blot(s,t){if(!s.h.blink||s.M.off.length||!has(canSee(s.L),t)||s.ph!=='teach')return false;s.M.off.push(t);for(const q of s.M.ex)q.f[t]=0;solve(s.M,LAM);s.ev.push({k:'blot',t});return true}
/* ---------- he does it alone */
function ring(s){if(s.ph!=='teach'||s.cur&&s.cur.go||!s.used&&s.L.id==='h1')return false;if(s.cur)back(s);s.cur=null;s.ph='exam';s.row=row(s,s.L,s.L.n,null);s.last=null;s.i=-1;s.wait=.9;s.right=s.wrong=0;s.log=[];s.coughs=s.L.r>0?1:0;s.n=s.row.length;if(s.L.rv){s.rv={M:sterling(s,s.L),right:0,log:[]}}s.ev.push({k:'bell'});return true}
/* Sterling: shown thirty things, all much alike. He is very sure and a little wrong */
function sterling(o,L){const M=mind();for(let i=0;i<30;i++){const it=thing(o,L,rnd(o)<.5?1:0,.93);if(has(L.T,SAME))it.x[SAME]=rnd(o)<.3?1:0;learn(M,L,it.x,place(L,it))}return M}
function evening(s){s.ph='exam';s.eve=1;s.row=[];const prev=LE.filter(l=>l.r===s.L.r&&!l.eve&&!l.fin);prev.forEach(L=>{const r=row(s,L,L.n,null);const k=has(L.T,SAME)?3:2;for(let j=0;j<k;j++){const it=r[j];it.L=L;s.row.push(it)}});
 s.i=-1;s.wait=1.6;s.n=s.row.length;s.coughs=0;s.minds={};for(const L of prev){const q=s.m.les[L.id];s.minds[L.id]=q&&q.w?{w:q.w.slice(),n:Array(NT+1).fill(0),off:(q.off||[]).slice(),ex:[]}:mind(s.m.hab)}s.L={...s.row[0].L,ev:1};s.L0=s.row[0].L;s.M=s.minds[s.L0.id];s.ev.push({k:'bell'});return s}
/* you cough, once: he does the other thing */
function ahem(s){const c=s.cur;if(s.ph!=='exam'||s.eve||!s.coughs||!c||c.go||c.t<.25)return false;s.coughs=0;s.cough=1;c.flip=1;s.ev.push({k:'ahem'});act(s);return true}
function act(s){const c=s.cur,v=feel(s.M,s.L,xOf(s,c));let side=Math.abs(v)<.1?(rnd(s)<.5?1:0):v>0?1:0;if(c.flip)side=1-side;
 if(s.L.tm&&side===0){const ok=place(s.L,c)===0;if(ok&&c.i<3){next(c);c.t=0;c.flip=0;s.ev.push({k:'state'});return}if(ok&&c.i>=3){done(s,c,0,true);return}
  /* he let the right moment go by */ done(s,c,0,false);return}
 done(s,c,side,place(s.L,c)===side)}
function done(s,c,side,ok){c.go=1;c.side=side;c.gt=0;c.by='him';const nw=!s.taughtX[sig(s.L,c.x)]&&!s.eve;if(ok){s.right++;s.m.alone++}else{s.wrong++;blunder(s,c,side)}s.log.push(ok?1:0);if(s.rv&&!c.rv){c.rv=1;let r;if(s.L.tm){r=1;for(const x of c.st){const p=feel(s.rv.M,s.L,x)>0?1:0,g=wish(s.L.w,x)?1:0;if(p!==g){r=0;break}if(g)break}}else r=(feel(s.rv.M,s.L,c.x)>0?1:0)===place(s.L,c)?1:0;s.rv.right+=r;s.rv.log.push(r)}s.ev.push({k:'did',side,ok,it:c,nw})}
const next=c=>{c.i=(c.i+1)%4;c.x=c.st[c.i];c.st_t=0};
const GO=.42;
/* ---------- time */
function step(s,dt){s.t+=dt;const c=s.cur;
 if(s.ph==='teach'){if(!c){if(s.script&&s.script.length&&!s.hold){s.gap=(s.gap||0)+dt;if(s.gap>.25){s.gap=0;feedH1(s)}}return}
  if(c.go){c.gt+=dt;if(c.gt>=GO){s.last=c.b;s.ev.push({k:'landed',side:c.side,ok:place(s.L,c)===c.side,it:c});
    if(s.L.tm&&c.by==='you'&&c.side===0){c.go=0;c.t=0;next(c)}else{s.cur=null;if(s.L.id!=='h1')fill(s)}}return}
  c.t+=dt;if(s.hold)return;if(s.L.tm){c.st_t=(c.st_t||0)+dt;const v=lean(s);if(v>=SURE&&c.st_t>.75){alone(s);return}if(c.st_t>STATE_T*(s.used?1:1.5)){next(c);s.ev.push({k:'state'})}return}
  if(sure(s)&&c.t>1.15)alone(s);return}
 if(s.ph==='exam'){if(!c){s.wait-=dt;if(s.wait<=0){s.i++;if(s.i>=s.n){finish(s);return}const it=s.row[s.i];if(it.L&&it.L!==s.L0){s.L0=it.L;s.last=null}s.cur=it;if(s.eve){s.L={...it.L,ev:1};s.M=s.minds[it.L.id]}it.t=0;it.go=0;it.key=++s.keys;xOf(s,it);s.ev.push({k:'come',L:it.L})}return}
  if(c.go){c.gt+=dt;if(c.gt>=GO){s.last=c.b;s.ev.push({k:'landed',side:c.side,ok:s.log[s.log.length-1]===1,it:c,exam:1});s.cur=null;s.wait=s.log[s.log.length-1]?.3:.85}return}
  c.t+=dt;const v=Math.abs(feel(s.M,s.L,xOf(s,c))),need=s.L.tm?(c.i?.8:1.05):.7+.75*clamp(1-v,0,1);if(c.t>=need)act(s)}}
const passAt=(n,L)=>Math.ceil(n*(L.tm?.6:.74));
function finish(s){const m=s.m,L=s.eve?LE.find(l=>l.r===s.row[0].L.r&&l.eve):s.L,o=L.gen?{sp:m.hl.d[L.id]||0,d:m.hl.d[L.id]?1:0}:m.les[L.id]||(m.les[L.id]={sp:0});s.ph='done';const pass=s.right>=passAt(s.n,s.eve?{}:L),all=s.right===s.n;let sp=0;if(s.eve)sp=all?3:pass?2:1;else if(pass)sp=all?(s.used<=parOf(L)&&!s.cough?3:2):1;if(L.id==='h1')sp=s.used?3:1;
 const beat=s.rv?s.right>=s.rv.right:null;s.res={L,right:s.right,n:s.n,pass:pass||s.eve||L.id==='h1',sp,was:o.sp,used:s.used,par:s.eve?0:parOf(L),beat,bl:s.bl,newBl:!!(s.bl&&!o.bl&&!L.gen&&!s.eve),first:!o.d};
 if(s.bl&&!o.bl&&!s.eve)o.bl=s.bl;if(s.res.pass){o.d=1;if(sp>=o.sp)o.sp=sp;if(L.gen)m.hl.d[L.id]=o.sp;if(!s.eve&&(!o.w||s.right>=(o.g||0))){o.w=s.M.w.map(v=>+v.toFixed(3));o.off=s.M.off.slice();o.g=s.right}
  if(!s.eve)for(const t of L.T)m.hab[t]=clamp(m.hab[t]*.5+s.M.w[t]*.6,-1,1);if(s.rv&&beat)o.beat=1;s.res.dares=dares(s,o)}else if(!s.right&&!m.dares.zero){m.dares.zero=1;s.res.dares=['zero']}s.ev.push({k:'done'})}
/* a little more practice after a bad row: he keeps what he knows */
function more(s){if(s.ph!=='done'||s.eve)return;s.ph='teach';s.cur=null;s.last=null;s.pips=3;s.bl=null;s.cough=0;s.rv=null;if(s.L.id==='h1')return;s.hand=[];fill(s)}
/* small dares */
const DARE=[{id:'three',t:'All right, after two examples or fewer'},{id:'blind',t:'Pass a lesson with something blotted out'},{id:'nonot',t:'Pass without once saying no'},{id:'stub',t:'Pass with a rusty belief in his head'},{id:'left',t:'Pass after showing only one side'},{id:'nine',t:'Ten out of ten'},{id:'silver',t:'Beat Sterling by three'},{id:'even',t:'An evening with no mistake at all'},{id:'cough',t:'Save a perfect row with a cough'},{id:'zero',t:'Get every single one wrong'}];
function dares(s,o){const m=s.m,R=s.res,g=[],all=s.right===s.n,win=id=>{if(!m.dares[id]){m.dares[id]=1;g.push(id)}},L=R.L;if(L.id==='h1')return g;if(!s.eve&&all&&s.used<=2)win('three');if(!s.eve&&s.M.off.length)win('blind');if(!s.eve&&s.used>2&&!s.nots)win('nonot');if(!s.eve&&L.T.some(t=>s.M.n[t]>=2))win('stub');if(!s.eve&&s.used>1&&s.one)win('left');if(all&&s.n>=10&&!s.eve)win('nine');if(s.rv&&s.right-s.rv.right>=3)win('silver');if(s.eve&&all)win('even');if(all&&s.cough)win('cough');return g}
/* ---------- where to go next */
const order=m=>m.house?houseOf(m):LE;
const nextUp=m=>order(m).find(l=>!(m.house?m.hl.d[l.id]:l.fin?m.fin:(m.les[l.id]||{}).d))||null;
const openTo=m=>{if(m.house)return 99;const n=nextUp(m);return n?LE.indexOf(n):LE.length};
const spoons=m=>Object.values(m.les).reduce((a,l)=>a+(l.sp||0),0);
const newPart=(m,L)=>L.eve||L.fin?null:canSee(L).map(t=>TR[t]).find(p=>!has(m.parts,p))||null;
/* ---------- the last one at the door. It has a hat, it is sad, big, loud and it smells of oil. He weighs what he was shown */
const STRANGER=[HAT,SAD,NOISE,SMELL,BIG];
function verdict(m){const l=STRANGER.map(t=>{const[y,n]=m.rec[t];return{t,y,n,v:(y-n)/(y+n+2)}});const v=l.reduce((a,q)=>a+q.v,0);return{l,v,yes:v>=0}}
/* ---------- other houses: the same family sort, other tastes, made as you go */
const HN=['Crooked House','The Lighthouse','Mudge Hall','The Old Post Office','Upside Manor','Number Nine'];
function houseOf(m){if(!m.hl)m.hl={n:1,d:{}};if(houseOf.k===m.seed+'/'+m.hl.n)return houseOf.v;const o={r:(m.seed^Math.imul(m.hl.n,48271))|0},src=LE.filter(l=>!l.eve&&!l.fin&&l.id!=='h1'),v=[];for(let i=0;i<6;i++){let L;do L=pick(o,src);while(v.some(q=>q.from===L.id));const flip=rnd(o)<.5,q={...L,from:L.id,id:'x'+i,q:null,s:flip?1-L.s:L.s,gen:1,rv:0};if(L.tm)q.s=1;
  if(q.w.k==='one'&&!q.tm&&rnd(o)<.6){const t=pick(o,L.T.filter(t=>t!==SAME&&t!==WHO));if(t!=null)q.w=one(t)}else if((q.w.k==='and'||q.w.k==='but'||q.w.k==='or')&&rnd(o)<.6){const k=pick(o,['and','but','or']);q.w={k,a:q.w.a,b:q.w.b}}v.push(q)}
 houseOf.k=m.seed+'/'+m.hl.n;return houseOf.v=v}
/* ---------- a save that is old or damaged */
function mend(q){if(!q||typeof q!=='object'||q.v!==1)return null;const m=fresh(Number.isFinite(q.seed)?q.seed:1),N=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d,ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 const nums=(a,n,b)=>Array.from({length:n},(_,i)=>N(Array.isArray(a)?a[i]:0,-b,b,0));m.hab=nums(q.hab,NT,1);const les=ob(q.les);for(const L of LE){const o=ob(les[L.id]);if(!les[L.id])continue;const r=m.les[L.id]={sp:N(o.sp,0,3,0)|0};if(o.d)r.d=1;if(o.beat)r.beat=1;if(Array.isArray(o.w))r.w=nums(o.w,NT+1,2);if(Array.isArray(o.off))r.off=o.off.filter(t=>t>=0&&t<NT&&t===(t|0)).slice(0,1);r.g=N(o.g,0,20,0);const b=ob(o.bl);if(typeof b.b==='string'&&Array.isArray(b.x)&&ALLB.indexOf(b.b)>=0)r.bl={b:b.b,x:nums(b.x,NT,1).map(v=>v>0?1:0),side:b.side?1:0,why:N(b.why,0,NT,NT)|0,c:N(b.c,0,3,0)|0}}
 /* nothing later than the first unfinished lesson counts as done */
 let open=true;for(const L of LE){const o=m.les[L.id];if(!o)continue;if(!open)delete o.d;if(!o.d)open=false}if(!LE.every(L=>L.fin||(m.les[L.id]||{}).d))for(const L of LE){if(!(m.les[L.id]||{}).d){let hit=false;for(const K of LE){if(K===L)hit=true;else if(hit&&m.les[K.id])delete m.les[K.id].d}break}}
 m.parts=Array.isArray(q.parts)?PARTS.map(p=>p.id).filter(p=>has(q.parts,p)):[];m.free=HELP.indexOf(q.free)>=0&&has(m.parts,q.free)?q.free:null;m.rec=TR.map((_,i)=>{const a=Array.isArray(q.rec)&&Array.isArray(q.rec[i])?q.rec[i]:[];return[N(a[0],0,1e6,0)|0,N(a[1],0,1e6,0)|0]});for(const k of['shown','nots','alone','runs','dress','tut'])m[k]=N(q[k],0,k==='dress'?20:1e9,0)|0;
 for(const d of DARE)if(ob(q.dares)[d.id])m.dares[d.id]=1;m.fin=N(q.fin,0,3,0)|0;if(m.fin&&!(m.les.a5||{}).d)m.fin=0;m.house=q.house&&m.fin?1:0;const hl=ob(q.hl);if(m.fin&&q.hl){m.hl={n:N(hl.n,1,1e6,1)|0,d:{}};for(let i=0;i<6;i++){const d=ob(hl.d)['x'+i];if(d)m.hl.d['x'+i]=N(d,1,3,1)|0}}return m}
const ALLB=[...new Set(LE.flatMap(l=>l.b||[]))];
/* END SIM */
/* ---------- drawing: two inks on paper. Pink is printed a little out of place, on purpose */
const $=id=>document.getElementById(id),{sin,cos,abs,max,min,round,floor,hypot}=Math;
const PAPER='#f6eedc',PINK_='#ff4b91',TEAL='#0d6f7b',DARK='#0c4650',KEY='no-not-like-that-1';
let g=null,dpr=1;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canv=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h));return c};
const on2=(c,f)=>{const o=g;g=c.getContext('2d');f(g);g=o;return c};
const P2={},path=d=>typeof d!=='string'?d:P2[d]||(P2[d]=new Path2D(d));
/* dots: three weights of each ink */
const DOT={};function dots(ink,q){const k=ink+q;if(DOT[k])return DOT[k];const n=4.6,z=4,c=on2(canv(n*z*2,n*z*2),c=>{c.fillStyle=ink;const r=q<.3?.3:q<.5?.44:.6;for(const[x,y]of[[0,0],[2,0],[0,2],[2,2],[1,1]]){c.beginPath();c.arc(x*n*z,y*n*z,r*n*z,0,TAU);c.fill()}});
 const p=c.getContext('2d').createPattern(c,'repeat');if(p.setTransform)p.setTransform(new DOMMatrix([1/z/1.25,0,0,1/z/1.25,0,0]));return DOT[k]=p}
const tone=(ink,q)=>q>=1?ink:dots(ink,q);
/* one shape: paper first, then pink, then teal, then the line */
const OFF=[1.7,1.3];
function sh(d,p,t,lw=2.6,paper=1){const q=path(d);if(paper){g.fillStyle=PAPER;g.fill(q)}g.globalCompositeOperation='multiply';if(p){g.save();g.translate(OFF[0],OFF[1]);g.fillStyle=tone(PINK_,p);g.fill(q);g.restore()}if(t){g.fillStyle=tone(TEAL,t);g.fill(q)}g.globalCompositeOperation='source-over';if(lw){g.strokeStyle=DARK;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke(q)}}
const wash=(d,p,t)=>sh(d,p,t,0,0);
function ln(d,w=2.6,c=DARK){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(path(d))}
const at=(x,y,k,f,r)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(k!==1)Array.isArray(k)?g.scale(k[0],k[1]):g.scale(k,k);f();g.restore()};
const el=(x,y,a,b=a)=>{const q=new Path2D();q.ellipse(x,y,a,b,0,0,TAU);return q},rr=(x,y,w,h,r=6)=>{const q=new Path2D();r=min(r,w/2,h/2);q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.closePath();return q};
const inside=(d,f)=>{g.save();g.clip(path(d));f();g.restore()};
const dot=(x,y,r,c=DARK)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
function say(t,x,y,z,o={}){g.font=`${o.w||900} ${z}px ${FONT}`;g.textAlign=o.a||'center';g.textBaseline='middle';if(o.p){g.fillStyle=PINK_;g.fillText(t,x+(o.o||2),y+(o.o||2)*.8)}g.fillStyle=o.c||DARK;g.fillText(t,x,y)}
const FONT='"Cooper Black","Rockwell","Bookman Old Style","Roboto Slab","Georgia",serif';
/* ---------- faces. Everything in this house has one */
function face(k,mood,t=0,talk=0){const bl=(t%4.1)>3.95;at(0,0,k,()=>{const e=11;
 if(mood==='sad'){ln('M-16,-7 L-7,-10 M16,-7 L7,-10',2.4);dot(-e,0,2.7);dot(e,0,2.7);ln('M-7,13 Q0,6 7,13',2.6);sh('M15,4 Q20,12 15,15 Q10,12 15,4z',0,.6,1.6)}
 else if(mood==='loud'){ln('M-15,-2 L-7,1 L-15,4 M15,-2 L7,1 L15,4',2.4);sh(el(0,11,7,6.5),1,0,2.4)}
 else if(mood==='shock'){dot(-e,-1,3.4);dot(e,-1,3.4);sh(el(0,11,4,5),0,1,2)}
 else if(mood==='sleep'||bl){ln('M-15,0 Q-11,4 -7,0 M7,0 Q11,4 15,0',2.4);ln('M-5,9 Q0,12 5,9',2.4)}
 else if(mood==='smug'){ln('M-15,-1 H-7 M7,-1 H15',2.6);dot(-10,1,2.2);dot(12,1,2.2);ln('M-4,10 Q4,12 8,7',2.4)}
 else{dot(-e,0,2.7);dot(e,0,2.7);ln('M-7,8 Q0,14 7,8',2.6)}
 if(mood!=='sad'){g.globalCompositeOperation='multiply';g.fillStyle=tone(PINK_,.45);g.beginPath();g.arc(-17,8,4.5,0,TAU);g.arc(17,8,4.5,0,TAU);g.fill();g.globalCompositeOperation='source-over'}})}
/* ---------- the family */
const LOOKS={oblong:{h:[23,33],hair:'bun',ex:'pearls',c:[1,0]},thimble:{h:[27,24],hair:'bald',ex:'tash',c:[0,1]},marrow:{h:[29,27],hair:'chef',ex:'',c:[0,0]},colonel:{h:[25,28],hair:'helmet',ex:'tash2',c:[1,.45]},hush:{h:[24,28],hair:'cap',ex:'beard',c:[0,.45],m:'sleep'},boom:{h:[29,27],hair:'curl',ex:'',c:[.45,0]},dot:{h:[24,24],hair:'plaits',ex:'dots',c:[1,0]},dash:{h:[24,24],hair:'fringe',ex:'',c:[0,1]},vesper:{h:[22,31],hair:'long',ex:'lash',c:[.45,1]},lodger:{h:[24,30],hair:'hat',ex:'coll',c:[0,1]}};
function person(id,mood,t=0,open=0){const o=LOOKS[id],[a,b]=o.h;if(!o)return;
 if(o.hair==='long')sh('M-30,-6 Q-34,-40 0,-42 Q34,-40 30,-6 L34,46 H-34z',0,1);if(o.hair==='plaits')sh('M-24,-6 Q-42,6 -34,30 Q-28,34 -26,24 Q-30,8 -20,4z M24,-6 Q42,6 34,30 Q28,34 26,24 Q30,8 20,4z',0,1);
 sh(`M-40,64 Q-38,${b+4} -12,${b} H12 Q38,${b+4} 40,64z`,o.c[0],o.c[1]);
 sh(el(0,0,a,b),0,0);if(o.hair==='bun'){sh('M-23,-10 Q-22,-36 0,-36 Q22,-36 23,-10 Q10,-22 0,-22 Q-10,-22 -23,-10z',0,.45);sh(el(0,-42,13,11),0,.45)}
 if(o.hair==='bald')ln('M-24,-10 Q-30,-8 -27,0 M24,-10 Q30,-8 27,0 M-6,-24 Q-2,-34 6,-30',2.4);if(o.hair==='chef')sh('M-22,-16 V-28 Q-38,-34 -26,-48 Q-14,-60 0,-52 Q14,-60 26,-48 Q38,-34 22,-28 V-16 Q0,-22 -22,-16z',0,0);
 if(o.hair==='helmet'){sh('M-27,-9 Q-27,-38 0,-38 Q27,-38 27,-9z',0,.6);sh('M-34,-8 Q0,-18 34,-8 L31,-3 Q0,-12 -31,-3z',0,1)}if(o.hair==='cap'){sh('M-25,-8 Q-20,-34 6,-34 Q36,-34 44,-4 Q30,-18 24,-10 Q0,-18 -25,-8z',1,0);dot(44,0,6,PINK_)}
 if(o.hair==='curl')ln('M0,-26 Q-10,-38 2,-39 Q12,-36 3,-31',3);if(o.hair==='plaits')sh('M-25,-4 Q-24,-30 0,-29 Q24,-30 25,-4 Q14,-16 0,-15 Q-14,-16 -25,-4z',0,1);if(o.hair==='fringe')sh('M-26,-2 Q-28,-32 0,-31 Q28,-32 26,-2 L18,-11 L12,-4 L6,-12 L0,-5 L-6,-12 L-12,-4 L-18,-11z',0,1);
 if(o.hair==='long')sh('M-23,-4 Q-22,-36 0,-36 Q22,-36 23,-4 Q16,-24 -4,-26 Q-18,-20 -23,-4z',0,1);if(o.hair==='hat'){sh('M-20,-22 L-16,-50 H16 L20,-22z',0,1);sh('M-34,-22 Q0,-30 34,-22 L32,-16 Q0,-22 -32,-16z',0,1);wash('M-19,-31 H19 L20,-24 H-20z',1,0)}
 if(open){at(0,2,.95,()=>{dot(-10,-8,3);dot(10,-8,3);sh(el(0,12,8+open*7,3+open*11),1,1)})}else at(0,2,.95,()=>face(.95,mood||o.m||'ok',t));
 if(o.ex==='tash')sh('M0,8 Q-16,2 -22,12 Q-10,18 0,11 Q10,18 22,12 Q16,2 0,8z',0,1,1);if(o.ex==='tash2')sh('M0,7 Q-12,4 -30,-2 Q-24,16 0,11 Q24,16 30,-2 Q12,4 0,7z',0,1,1);if(o.ex==='beard')sh('M-22,10 Q-20,48 0,50 Q20,48 22,10 Q10,18 0,14 Q-10,18 -22,10z',0,.25);if(o.ex==='pearls')for(let i=-3;i<4;i++)sh(el(i*6,38-abs(i)*1.6,3),0,0,1.6);if(o.ex==='coll')sh('M-24,30 L-14,18 L0,34 L14,18 L24,30 L16,50 H-16z',0,1);if(o.ex==='lash')ln('M-15,-3 L-19,-7 M15,-3 L19,-7',2.2);if(o.ex==='dots')for(const[x,y]of[[-22,46],[-8,54],[8,48],[22,54]])dot(x,y,3,PAPER)}
/* ---------- things. Each has a body, a place for its face and a place for a hat; every mark can go on every thing */
const crowd=(id,o)=>({body:o.body,hat:o.hat,face:o.face,ex:o.ex,un:o.un});
const BASE={
 letter:{body:'M-34,-22 H34 V24 H-34z',hat:[0,-22,.95],face:[0,8,.8],ex(){ln('M-34,-22 L0,3 L34,-22')}},
 toast:{body:'M-28,26 V-4 Q-38,-12 -30,-22 Q-20,-32 0,-31 Q20,-32 30,-22 Q38,-12 28,-4 V26 Q0,30 -28,26z',hat:[0,-30,1],face:[0,-1,1],ex(){ln('M-22,20 V-2 M22,20 V-2',1.6)}},
 bun:{body:'M-34,20 Q-40,-22 0,-24 Q40,-22 34,20 Q0,27 -34,20z',hat:[0,-23,1],face:[0,0,1],ex(){ln('M-20,-12 L-14,-16 M-3,-18 L4,-18 M15,-15 L21,-11',2)}},
 fish:{body:'M-40,0 Q-14,-30 18,-6 L40,-20 Q34,0 40,20 L18,6 Q-14,30 -40,0z',hat:[-12,-17,.9],face:[-16,-1,.75],ex(){ln('M8,-8 Q2,0 8,8',2)}},
 cheese:{body:'M-36,22 V-2 L30,-28 Q38,-12 36,22z',hat:[12,-20,.85],face:[2,6,.9],ex(){sh(el(-24,12,5),0,.45,2);sh(el(26,-8,4.5),0,.45,2)}},
 pie:{body:'M-40,0 Q-40,-24 0,-26 Q40,-24 40,0 L30,26 H-30z',hat:[0,-25,1],face:[0,8,.95],ex(){ln('M-42,0 Q-32,7 -22,0 Q-12,7 0,0 Q12,7 22,0 Q32,7 42,0');ln('M-10,-14 L-6,-19 M4,-14 L8,-19',2)}},
 egg:{body:'M0,-34 Q28,-22 28,6 Q26,28 0,28 Q-26,28 -28,6 Q-28,-22 0,-34z',hat:[0,-30,.85],face:[0,2,.95]},
 pot:{body:'M-26,-16 Q0,-28 26,-16 Q34,4 24,26 H-24 Q-34,4 -26,-16z',hat:[0,-21,.95],face:[0,4,.95],un(){sh('M24,-4 Q42,-8 40,-24 L46,-24 Q50,4 26,14z',0,.25);ln('M-28,-8 Q-48,-6 -44,8 Q-40,18 -27,14',4)}},
 jelly:{body:'M-34,26 Q-30,-2 -24,-6 Q-22,-22 -12,-22 Q0,-34 12,-22 Q22,-22 24,-6 Q30,-2 34,26z',hat:[0,-27,.85],face:[0,5,.95],ex(){ln('M-42,27 H42',3)}},
 soup:{body:'M-40,-8 H40 Q36,26 12,28 H-12 Q-36,26 -40,-8z',hat:[0,-10,.9],face:[0,9,.9],un(){sh(el(0,-9,40,9),.45,0)}},
 book:{body:'M-28,-30 H26 Q32,-30 32,-24 V26 H-28 Q-34,26 -34,20 V-24 Q-34,-30 -28,-30z',hat:[0,-30,.95],face:[3,0,1],ex(){ln('M-22,-30 V26');ln('M-30,20 H32',1.6)}},
 globe:{body:el(0,-6,28),hat:[0,-33,.9],face:[0,-5,.95],un(){ln('M-4,22 V30 M-18,31 H18',4);ln('M-30,-26 Q-44,8 -2,26',3)}},
 ink:{body:'M-10,-26 H10 V-14 Q32,-8 32,28 H-32 Q-32,-8 -10,-14z',hat:[0,-25,.8],face:[0,10,.95],un(){ln('M10,-24 L34,-44',3)}},
 clock:{body:el(0,0,28),hat:[0,-27,.85],face:[0,2,1],un(){ln('M-18,24 L-24,32 M18,24 L24,32',4);sh(el(-19,-24,9,8),0,1);sh(el(19,-24,9,8),0,1)}},
 parrot:{body:'M-14,-32 Q12,-38 18,-14 Q34,6 18,30 L4,38 L-4,26 Q-24,18 -22,-8 Q-32,-10 -26,-20 Q-24,-28 -14,-32z',hat:[-4,-33,.8],face:[1,-14,.66],ex(){ln('M4,2 Q24,10 14,28');sh('M-22,-14 Q-36,-14 -34,-2 Q-28,-6 -21,-5z',1,.6,2)}},
 baby:{body:'M-26,6 Q-34,34 0,34 Q34,34 26,6 Q0,-8 -26,6z',hat:[0,-32,.8],face:[0,-10,.95],un(){sh(el(0,-10,24,23),0,0)},ex(){sh(el(0,-10,24,23),0,0);ln('M0,-32 Q-6,-42 4,-40',2.4)}},
 cushion:{body:'M-32,-24 Q0,-16 32,-24 Q24,0 32,26 Q0,18 -32,26 Q-24,0 -32,-24z',hat:[0,-20,.9],face:[0,1,1],un(){for(const[x,y]of[[-33,-25],[33,-25],[-33,27],[33,27]])sh(el(x,y,5),1,0,2)}},
 lamp:{body:'M-16,-32 H16 L32,6 H-32z',hat:[0,-31,.85],face:[0,-9,.85],un(){ln('M0,6 V26',5);sh('M-18,32 Q0,18 18,32z',0,1)}},
 vase:{body:'M-14,-30 H14 L10,-18 Q34,-2 18,30 H-18 Q-34,-2 -10,-18z',hat:[0,-29,.75],face:[0,4,.95]},
 man:{body:'M-22,0 Q0,-8 22,0 L27,36 H-27z',hat:[0,-34,.88],face:[0,-14,.82],un(){sh('M-14,34 V44 H-3 V34z M14,34 V44 H3 V34z',0,1,2)},ex(){sh(el(0,-16,20,19),0,0);ln('M0,6 V34',2);sh('M0,-7 Q-9,-11 -14,-5 Q-6,-1 0,-5 Q6,-1 14,-5 Q9,-11 0,-7z',0,1,1)}},
 lady:{body:'M-15,0 Q0,-6 15,0 Q18,16 34,38 H-34 Q-18,16 -15,0z',hat:[0,-34,.88],face:[0,-15,.82],un(){sh('M-22,-10 Q-26,-38 0,-37 Q26,-38 22,-10 L24,2 H-24z',0,1)},ex(){sh(el(0,-15,18,19),0,0);sh('M-18,-16 Q-14,-34 2,-34 Q16,-33 18,-16 Q8,-26 -4,-25z',0,1,1.6)}},
 child:{body:'M-17,6 Q0,0 17,6 L20,34 H-20z',hat:[0,-32,.85],face:[0,-11,.82],un(){ln('M-9,34 V44 M9,34 V44',5)},ex(){sh(el(0,-12,21,20),0,0);ln('M-14,-27 L-8,-22 M-4,-32 L-2,-25 M6,-32 L6,-25 M15,-26 L11,-22',3)}}};
const topHat=k=>at(0,0,k,()=>{sh('M-15,2 L-13,-22 Q0,-26 13,-22 L15,2z',0,1);wash('M-15,-3 L-14.500,-9 H14.500 L15,-3z',1,0);sh('M-25,1 Q0,-6 25,1 Q24,7 0,5 Q-24,7 -25,1z',0,1)});
function steam(t){for(let i=-1;i<2;i++){const o=sin(t*3+i)*3;ln(`M${i*15},0 q${7+o},-7 0,-13 q${-7-o},-7 0,-13`,3.6,PINK_)}}
function stink(t){for(const s of[-1,1])at(s*44,0,[s,1],()=>{ln(`M0,14 q8,-6 0,-12 q-8,-6 0,-12 M9,8 q6,-5 0,-10 q-6,-5 0,-10`,3.2,TEAL)});for(let i=0;i<3;i++){const a=t*2.4+i*2.1,x=cos(a)*40,y=-26+sin(a*1.7)*12;dot(x,y,2.6);ln(`M${x-5},${y-4} L${x},${y} L${x+5},${y-4}`,1.6)}}
function notes(t){const b=sin(t*9)*3;for(const s of[-1,1]){at(s*43,-14+b*s,.95,()=>{sh(el(-3,8,5.500,4.500),1,0,2);ln('M2,8 V-10 L10,-6',3)});ln(`M${s*34},6 L${s*43},10 M${s*34},14 L${s*41},21`,2.8,PINK_)}}
/* the marks go on: colour, stripes, face, hat, then what comes off it */
function item(it,t=0,live=1){const B=BASE[it.b]||BASE.letter,x=it.x,k=x[BIG]?1.3:.84;at(0,x[BIG]?-10:4,k,()=>{B.un&&B.un();const d=B.body;sh(d,x[PINK]?1:0,x[PINK]?0:.25);if(x[STRIPE])inside(d,()=>{for(let i=-5;i<6;i++)wash(rr(-60,i*14,120,7,0),0,1)});ln2(d);B.ex&&B.ex();
 if(x[STRIPE]&&!BP[it.b])sh(el(B.face[0],B.face[1]+3,24*B.face[2],15*B.face[2]),x[PINK]?1:0,0,0);at(B.face[0],B.face[1],1,()=>face(B.face[2]*1.05,x[SAD]?'sad':x[NOISE]?'loud':'ok',t+it.c));if(x[HAT])at(B.hat[0],B.hat[1]+2,1,()=>topHat(B.hat[2]))});
 const top=(x[BIG]?-10:4)+(B.hat[1]-(x[HAT]?22*B.hat[2]:0))*k;if(live){if(x[HOT])at(0,top-4,1,()=>steam(t));if(x[SMELL])at(0,x[BIG]?-6:4,x[BIG]?1.15:.95,()=>stink(t));if(x[NOISE])at(0,x[BIG]?-6:2,x[BIG]?1.15:.95,()=>notes(t))}}
const BP={man:1,lady:1,child:1,baby:1},ln2=d=>ln(d,2.6);
/* ---------- small pictures for what he can notice */
const ICON=[
 ()=>{sh('M0,-11 Q11,1 9,6 Q6,12 0,12 Q-6,12 -9,6 Q-11,1 0,-11z',1,0,1.8)},
 ()=>at(0,8,.55,()=>topHat(1)),
 ()=>{sh(rr(-3,-11,14,22,2),0,1,1.6);sh(rr(-12,4,7,7,1),0,0,1.6)},
 ()=>at(0,10,.62,()=>steam(0)),
 ()=>{ln('M-7,-10 Q-6,-2 -10,3 Q-9,9 -2,8',2.8);ln('M4,8 q5,-4 0,-8 q-5,-4 0,-8 M10,8 q4,-4 0,-8 q-4,-4 0,-8',2.2,TEAL)},
 ()=>{sh(el(-5,8,5,4),1,0,1.8);ln('M0,8 V-10 L9,-6',2.8)},
 ()=>{const d=rr(-10,-10,20,20,3);sh(d,0,0,1.8);inside(d,()=>{for(let i=-2;i<3;i++)wash(rr(-12,i*8-2,24,4,0),0,1)});ln(d,1.8)},
 ()=>{sh(el(0,0,11),0,0,1.8);at(0,0,.62,()=>face(1,'sad'))},
 ()=>{sh(rr(-12,-8,13,16,2),1,0,1.8);sh(rr(0,-8,13,16,2),1,0,1.8)},
 ()=>{sh('M0,-3 L-12,-10 V9 L0,3 L12,9 V-10z',1,0,1.8);dot(0,0,3)},
 ()=>{ln('M-11,-6 L0,6 L11,-6',3);dot(0,6,4,PINK_)}];
const icon=(t,x,y,k,L)=>at(x,y,k,()=>{if(t===BIAS){for(const i of[-7,0,7])dot(i,0,2.6)}else if(t===WHO&&L&&L.B!=null)at(0,-1.5,.27,()=>person(FAM[L.B].id));else if(t===BOTH&&L){icon(L.w.a,-7,-4,.62,L);icon(WHO,7,-4,.62,L);ln('M-7,8 Q0,13 7,8',2.6)}else ICON[t]()});
const crossed=(x,y,k)=>at(x,y,k,()=>{ln('M-12,12 L12,-12',8,PAPER);ln('M-12,12 L12,-12',3.4)});
/* ---------- the places left and right. About 110 wide, standing on 0. a is how far open or shaken it is (0 to 1) */
const BIN={
 rack(a){sh(rr(-46,-96,92,96,6),0,.6);for(let i=0;i<3;i++)for(let j=0;j<2;j++){sh(rr(-39+j*40,-89+i*30,36,24,3),0,1);if((i+j)%2||a>.3)at(-21+j*40,-76+i*30,.36,()=>sh(BASE.letter.body,i===1?1:0,0))}},
 mouth(a,t,L){sh(rr(-10,-22,20,22,2),0,1);at(0,-66-a*3,[1.12+a*.05,1.12-a*.05],()=>person((L.from||L.id)[0]==='n'?'dash':'oblong','ok',t,.35+.65*a))},
 door(a){sh('M-46,0 V-104 Q0,-138 46,-104 V0z',0,1);sh('M-36,0 V-98 Q0,-124 36,-98 V0z',.45,0);wash('M-36,0 L-14,-60 L14,-60 L36,0z',1,0);sh(`M-36,0 V-98 Q-30,-108 -24,-110 L${-20-a*8},4z`,1,0);dot(-26-a*4,-48,3);at(0,-116,.7,()=>sh('M-9,0 Q0,-14 9,0z',1,0))},
 gate(a){sh('M-50,0 Q-56,-90 -22,-100 Q0,-128 24,-100 Q56,-90 50,0z',0,.45);for(let i=-2;i<3;i++)sh(`M${i*18-6},0 V-52 L${i*18},-62 L${i*18+6},-52 V0z`,0,0);ln('M-46,-38 H46 M-46,-14 H46',4);for(let i=0;i<5;i++)ln(`M${-40+i*20},${-112+(i%2)*14} l-5,12`,2.4,TEAL)},
 cupboard(a){sh(rr(-46,-118,92,118,4),0,.45);sh(rr(-39,-111,37,104,2),0,1);sh(rr(2,-111,37,104,2),0,1);dot(-7,-58,4,PINK_);dot(7,-58,4,PINK_);for(const x of[-21,21]){sh(el(x,-88,10),.45,0);ln(`M${x-5},-97 V-79 M${x+5},-97 V-79`,2.4)}if(a>.2)ln('M-52,-70 L-62,-74 M52,-70 L62,-74 M-52,-50 L-62,-48 M52,-50 L62,-48',3,PINK_)},
 larder(a){sh(rr(-46,-112,92,112,5),0,0);for(let i=0;i<3;i++){sh(rr(-40,-106+i*35,80,31,2),0,.45);at(-20,-84+i*35,.3,()=>sh(BASE[['jelly','egg','pie'][i]].body,i===1?0:1,0,4));at(14,-84+i*35,.32,()=>sh(BASE[['pot','bun','cheese'][i]].body,i===1?1:0,0,4))}},
 dustbin(a){sh('M-36,-82 H36 L29,0 H-29z',0,.6);ln('M-18,-72 L-15,-10 M0,-72 V-10 M18,-72 L15,-10',3);at(0,-84-a*26,1,()=>{sh('M-42,0 Q-40,-14 0,-16 Q40,-14 42,0z',0,1);sh(rr(-9,-24,18,9,4),0,0)},a*.35);at(0,-44,.95,()=>face(1,a>.3?'loud':'smug'))},
 table(a){sh('M-8,-60 V-6 L-24,0 H24 L8,-6 V-60z',0,1);sh('M-54,-66 Q0,-80 54,-66 L48,-34 Q36,-44 24,-34 Q12,-44 0,-34 Q-12,-44 -24,-34 Q-36,-44 -48,-34z',1,0);sh(el(0,-68,54,11),0,0);sh(el(0,-70,26,6),0,.25,2);ln('M-38,-72 V-66 M36,-73 V-66',3)},
 cat(a,t){sh('M34,-10 Q64,-20 52,-52 Q46,-58 44,-50 Q50,-30 28,-24z',0,1);sh('M-42,0 Q-48,-62 0,-66 Q48,-62 42,0z',0,1);sh(el(0,-14,24,16),0,0);at(0,-78,1,()=>{sh('M-32,6 Q-36,-20 -30,-38 L-14,-24 Q0,-28 14,-24 L30,-38 Q36,-20 32,6 Q20,24 0,24 Q-20,24 -32,6z',0,1);sh(el(-12,-6,7,8),0,0,2);sh(el(12,-6,7,8),0,0,2);dot(-11,-5,3.4);dot(11,-5,3.4);sh(el(0,11,6+a*9,2.5+a*9),1,0,2);ln('M-34,2 L-48,-2 M-34,8 L-48,10 M34,2 L48,-2 M34,8 L48,10',2)})},
 oven(a){sh(rr(-48,-104,96,104,5),0,.45);sh(rr(-38,-78,76,58,5),1,1);wash('M-28,-24 Q-30,-52 -14,-60 Q-14,-44 -4,-48 Q-6,-66 8,-72 Q6,-52 16,-52 Q30,-42 26,-24z',1,0);at(0,-24,[1,.8+a*.5],()=>sh('M-22,0 Q-24,-20 -10,-28 Q-8,-16 0,-18 Q-2,-32 10,-36 Q8,-20 16,-20 Q26,-12 20,0z',1,0,0));for(let i=-1;i<2;i++)sh(el(i*24,-91,6),0,0,2.2)},
 shelf(a){for(const x of[-48,42])sh(rr(x,-120,7,120,2),0,1);for(let i=0;i<3;i++){sh(rr(-50,-84+i*38,100,7,2),0,1);let x=-38;for(let j=0;j<6;j++){const h=20+((i*7+j*5)%4)*3,w=9+((i+j)%3)*2;if(i===1&&j>3)continue;sh(rr(x,-84+i*38-h,w,h,1),(i+j)%3===0?1:0,(i+j)%3===1?.6:0,2);x+=w+1}}},
 box(a){sh('M-44,-52 L-58,-68 L-10,-72 L0,-56 L10,-72 L58,-68 L44,-52z',0,.45);sh('M-44,-54 H44 L38,0 H-38z',0,0);wash('M-44,-54 H44 L38,0 H-38z',.3,0);ln('M-42,-36 H42 M-40,-18 H40',2.4);at(0,-27,.9,()=>face(1,a>.3?'shock':'ok'))},
 fire(a,t){sh('M-54,0 V-100 H54 V0 H36 V-52 Q34,-74 0,-74 Q-34,-74 -36,-52 V0z',0,.45);sh(rr(-60,-112,120,14,3),0,1);inside('M-36,0 V-52 Q-34,-74 0,-74 Q34,-74 36,-52 V0z',()=>{wash(rr(-40,-80,80,80,0),0,1);const f=sin((t||0)*9)*3;at(0,0,[1,1+a*.35],()=>{sh(`M-26,0 Q-30,-26 -14,-40 Q-12,-26 -2,-32 Q-6,-48 ${8+f},-58 Q6,-36 18,-34 Q30,-20 24,0z`,1,0,0);sh(`M-12,0 Q-14,-14 ${-2+f},-26 Q12,-14 11,0z`,.3,0,0)})})},
 window(a){sh(rr(-46,-122,92,96,4),0,.3);sh('M-30,-60 q4,-14 16,-10 q8,-12 20,-2 q14,-2 12,12z',0,0,2);dot(26,-104,8,PINK_);ln('M-46,-74 H-20 M46,-74 H20',3);sh('M-46,-122 L-66,-112 V-30 L-46,-26z',0,0);sh('M46,-122 L66,-112 V-30 L46,-26z',0,0);sh(rr(-54,-28,108,9,2),0,1);ln('M-40,-19 V0 M40,-19 V0',5)},
 wait(a,t){const r=a*3.1;at(0,-62,1,()=>{sh('M-30,-46 H30 V-38 Q28,-14 6,0 Q28,14 30,38 V46 H-30 V38 Q-28,14 -6,0 Q-28,-14 -30,-38z',0,0);sh('M-20,-24 Q0,-28 20,-24 Q14,-10 0,-2 Q-14,-10 -20,-24z',1,0,0);sh('M-24,38 Q-18,20 0,18 Q18,20 24,38z',1,0,0);sh(rr(-36,-54,72,11,4),0,1);sh(rr(-36,43,72,11,4),0,1);ln('M0,-2 V18',2.4,PINK_)},r);ln('M-30,-2 H30',3)},
 cuddle(a,t){sh('M-34,0 Q-44,-52 0,-56 Q44,-52 34,0z',1,0);sh(el(0,-20,20,17),0,0);sh(el(-26,-104,10),1,0);sh(el(26,-104,10),1,0);sh(el(0,-84,33,30),1,0);at(0,-82,1,()=>face(1.05,'ok',t));for(const s of[-1,1])at(s*32,-42,[s,1],()=>{const o=a*.9;sh('M-4,-10 Q22,-24 34,-14 Q38,2 22,6 L-2,10z',1,0)},s*(-.5+a*.9))},
 stand(a){ln('M0,-124 V-6',7);ln('M-24,0 L0,-10 L24,0 M-30,-118 Q-16,-92 0,-98 Q16,-92 30,-118 M-22,-84 Q-10,-70 0,-76 Q10,-70 22,-84',5);at(-30,-120,.62,()=>topHat(1));at(24,-88,.55,()=>topHat(1),.2);at(0,-126,.7+a*.15,()=>topHat(1));sh('M-6,-74 Q-26,-66 -22,-28 L-4,-30z',1,0)},
 stool(a){sh('M-44,-38 H44 L40,-30 H-40z',1,0);ln('M-34,-30 L-38,0 M34,-30 L38,0',5);at(-20,-60,.62,()=>person('dot','ok'));at(20,-60,.62,()=>person('dash','ok'));sh('M-46,-40 H46 V-32 H-46z',0,0)},
 sofa(a){sh('M-50,-30 Q-56,-84 -26,-84 H26 Q56,-84 50,-30z',1,0);sh(rr(-44,-44+a*5,88,24,8),.45,0);sh('M-60,-46 Q-46,-58 -40,-42 V-10 H-58z M60,-46 Q46,-58 40,-42 V-10 H58z',1,0);sh(rr(-54,-22,108,14,4),1,0);ln('M-46,-8 V0 M46,-8 V0',6);for(const x of[-18,18])dot(x,-66,3)},
 truth(a){sh('M-50,-118 H50 Q58,-118 58,-108 V-50 Q58,-40 50,-40 H8 L-8,-16 L-10,-40 H-50 Q-58,-40 -58,-50 V-108 Q-58,-118 -50,-118z',0,0);at(0,-79,1,()=>{ln('M-28,2 L-8,20 L30,-20',9);})},
 fib(a){sh('M-50,-118 H50 Q58,-118 58,-108 V-50 Q58,-40 50,-40 H8 L-8,-16 L-10,-40 H-50 Q-58,-40 -58,-50 V-108 Q-58,-118 -50,-118z',.45,0);at(0,-78,1.05+a*.15,()=>{for(let i=0;i<6;i++)at(0,0,1,()=>sh(el(0,-17,9,11),1,0,2.2),i*TAU/6);sh(el(0,0,10),0,0,2.2);at(0,0,.42,()=>face(1,'smug'))})}};
const BINN={rack:'in the letter rack',mouth:'in a mouth',door:'in at the front door',gate:'out in the rain',cupboard:'in the broom cupboard',larder:'in the larder',dustbin:'in the dustbin',table:'on the table',cat:'in the cat',oven:'in the oven',shelf:'on the shelf',box:'in a box',fire:'on the fire',window:'out of the window',wait:'back to wait',cuddle:'in for a cuddle',stand:'on the coat stand',stool:'with the children',sofa:'on the sofa',truth:'the plain truth',fib:'a kind fib'};
/* ---------- him. A biscuit tin with a face. o: lean -1..1, mood, look [x,y], hands [[x,y],[x,y]], t, parts, dress, silver, walk, duck */
const DRESS=[{n:'Plain tin',a:0},{n:'Polka dots',a:5},{n:'Stripes',a:12},{n:'Checks',a:20},{n:'Stars',a:30},{n:'Picnic',a:40},{n:'All pink',a:52},{n:'Zigzag',a:64},{n:'Midnight',a:78},{n:'Every biscuit',a:95}];
function coat(d,k){const B=[-60,-146,120,100];if(k===6)sh(d,1,0);else if(k===8)sh(d,0,1);else sh(d,k===2?0:.3,k===5?.25:0);inside(d,()=>{if(k===1)for(let y=0;y<5;y++)for(let x=0;x<6;x++)wash(el(-56+x*23+(y%2)*11,-138+y*23,6),1,0);if(k===2)for(let i=0;i<6;i++)wash(rr(-60+i*22,-146,11,100,0),1,0);if(k===3)for(let y=0;y<5;y++)for(let x=0;x<6;x++)if((x+y)%2)wash(rr(-60+x*20,-146+y*20,20,20,0),0,1);
 if(k===4||k===8)for(let i=0;i<12;i++){const x=-48+(i%4)*32+(floor(i/4)%2)*12-4,y=-126+floor(i/4)*33+(i%2)*7;if(k===8)g.fillStyle=PAPER;const q=star(x,y,k===8?6:9);if(k===8)g.fill(q);else wash(q,0,1)}if(k===5){for(let i=0;i<6;i++)wash(rr(-60+i*24,-146,12,100,0),.6,0);for(let i=0;i<5;i++)wash(rr(-60,-146+i*24,120,12,0),.6,0)}if(k===7)for(let i=0;i<5;i++){g.strokeStyle=i%2?TEAL:PINK_;g.lineWidth=7;g.beginPath();for(let x=0;x<9;x++)g.lineTo(-64+x*16,-136+i*22+(x%2)*11);g.stroke()}if(k===9)for(let i=0;i<9;i++)at(-46+(i%3)*46,-132+floor(i/3)*32,.8,()=>{sh(i%2?el(0,0,14):rr(-13,-13,26,26,5),i%3===0?1:.45,0,2);for(const[x,y]of[[-5,-4],[5,-4],[0,5]])dot(x,y,1.8)})})}
const star=(x,y,r)=>{const q=new Path2D();for(let i=0;i<10;i++){const a=i*TAU/10-TAU/4,z=i%2?r*.45:r;q.lineTo(x+cos(a)*z,y+sin(a)*z)}q.closePath();return q};
const BODY=rr(-60,-146,120,102,16),HEAD=rr(-44,-222,88,64,18);
function hose(x,y,a,b,w=9){const mx=(x+a)/2+(x<0?-24:24),my=max(y,b)+10,d=`M${x},${y} Q${mx},${my} ${a},${b}`;ln(d,w+5);ln(d,w,PAPER);g.setLineDash([2.5,5]);g.lineCap='butt';g.strokeStyle=TEAL;g.lineWidth=w;g.lineCap='butt';g.stroke(path(new Path2D(d)));g.setLineDash([])}
const has2=(o,p)=>o.parts&&has(o.parts,p);
function him(o){const t=o.t||0,L=o.lean||0,sv=o.silver,q=calm?0:sin(t*2.2)*1.6,dk=o.duck||0;
 g.save();g.globalCompositeOperation='multiply';g.fillStyle=tone(TEAL,.45);g.beginPath();g.ellipse(0,0,62,5,0,0,TAU);g.fill();g.restore();
 for(const s of[-1,1]){const st=o.walk?sin(t*11)*s*9:0;ln(`M${s*24},-46 Q${s*24+(L*8)},-24 ${s*25},-6`,11);ln(`M${s*24},-46 Q${s*24+(L*8)},-24 ${s*25},-6`,6,PAPER);sh(`M${s*25-15},${2-max(0,st)} Q${s*25-15},${-12-max(0,st)} ${s*25+s*3},${-12-max(0,st)} Q${s*25+17},${-10-max(0,st)} ${s*25+17},${2-max(0,st)}z`,0,1)}
 g.save();g.translate(0,-44);g.rotate(L*.13);g.scale(1+dk*.08,1-dk*.12);g.translate(0,44+q*.4);
 if(o.back)o.back();
 if(sv){sh(BODY,0,.25);inside(BODY,()=>{wash('M-60,-146 H-34 L-52,-44 H-60z',0,.6);wash('M20,-146 H34 L14,-44 H0z',0,0);g.fillStyle='rgba(255,255,255,.65)';g.fill(path('M22,-146 H36 L14,-44 H0z'))});ln(BODY)}else{coat(BODY,o.dress||0);ln(BODY)}
 sh(rr(-64,-152,128,13,6),0,sv?0:1);if(!sv){sh(el(0,-92,27,20),0,0,2.2);at(0,-92,.62,()=>{sh(el(0,0,19),1,0,2.4);for(const[a,b]of[[-7,-6],[6,-7],[0,4],[-10,6],[10,5]])dot(a,b,2.2)})}else{ln('M-14,-128 V-52 M14,-128 V-52',2);dot(0,-114,3);dot(0,-94,3);dot(0,-74,3)}
 if(has2(o,'sad')){const b=1+.12*max(0,sin(t*5));at(-36,-124,b*.95,()=>{sh('M0,11 Q-16,-1 -9,-9 Q-3,-13 0,-5 Q3,-13 9,-9 Q16,-1 0,11z',1,0,2.2)});ln('M-36,-124 l0,-5 M-36,-124 l4,2',2)}
 if(has2(o,'same')){sh(el(38,-66,11),0,0,2.2);ln('M38,-66 V-72 M38,-66 L42,-64',2);ln('M38,-77 Q30,-100 12,-112',2)}if(has2(o,'big')){sh(el(-44,-62,12),1,0,2.2);dot(-44,-62,3);sh('M-52,-54 H-70 V-46 H-46z',0,0,2)}
 ln('M-10,-152 l20,-3 M-10,-157 l20,-3',4);if(has2(o,'who'))at(0,-150,1,()=>{sh('M0,0 L-22,-11 V11z M0,0 L22,-11 V11z',1,0);sh(el(0,0,5),0,1,2)});if(has2(o,'both')){sh(rr(-20,-164,10,16,2),0,.6,2);sh(rr(10,-164,10,16,2),0,.6,2)}
 /* head */
 g.save();g.translate(L*7,-160);g.rotate(L*.12+(o.tilt||0));g.translate(0,160+q);
 if(has2(o,'noise'))at(-46,-196,1,()=>sh('M4,-6 L-30,-22 Q-38,0 -30,20 L4,6z',1,0));if(has2(o,'magnet')){ln('M22,-222 V-240',4);at(22,-250,1,()=>{sh('M-14,10 V-2 Q-14,-16 0,-16 Q14,-16 14,-2 V10 H6 V-2 Q6,-8 0,-8 Q-6,-8 -6,-2 V10z',1,0,2.2);wash('M-14,4 H-6 V10 H-14z M6,4 H14 V10 H6z',0,1)})}
 sh(HEAD,0,sv?.25:0);if(sv)inside(HEAD,()=>{g.fillStyle='rgba(255,255,255,.7)';g.fill(path('M10,-222 H26 L10,-158 H-6z'))});else inside(HEAD,()=>wash(rr(-44,-172,88,14,0),0,.45));ln(HEAD);if(!sv){ln('M-40,-207 H40',2);sh(rr(-30,-230,60,10,5),0,1)}else{sh('M-34,-222 Q0,-246 34,-222z',0,0)}
 if(has2(o,'cork'))at(47,-188,1,()=>sh(rr(-4,-8,16,16,3),.45,0,2.2));if(has2(o,'blink'))for(const s of[-1,1])sh(`M${s*45},-214 L${s*56},-216 V-176 L${s*45},-178z`,0,1);
 /* face */
 const lk=o.look||[0,0],bl=!o.wide&&(t%3.7)>3.58,m=o.mood||'ok';const eye=(x,big,pk)=>{const r=big?14:9.5;if(o.off){ln(`M${x-7},-196 H${x+7}`,3);return}if(bl||m==='wince'){ln(m==='wince'?`M${x-7*(x<0?1:-1)},-201 L${x+6*(x<0?1:-1)},-195 L${x-7*(x<0?1:-1)},-189`:`M${x-r+2},-195 Q${x},-190 ${x+r-2},-195`,3);return}sh(el(x,-195,r),0,0,2.6);if(pk){sh(el(x+lk[0]*4.5,-195+lk[1]*4.5,7.5),1,0,0)}dot(x+lk[0]*(big?5:3.6),-195+lk[1]*(big?5:3.6),big?4:4.2);if(m==='proud')dot(x+lk[0]*3+1.8,-197,1.5,PAPER)};
 if(o.one){eye(-19,0,0);if(!o.hole)eye(19,1,1);else{ln(el(19,-195,12),2.6);g.setLineDash([]);dot(19,-195,8,DARK)}}else{eye(-19,0,0);eye(19,has2(o,'pink'),has2(o,'pink'))}
 if(has2(o,'stripe')&&!o.off){ln(el(-19,-195,14),3);ln('M-32,-190 Q-46,-170 -34,-152',1.6)}
 const by=m==='worry'||m==='sadd'?[-216,-210]:m==='cross'?[-208,-216]:m==='proud'?[-217,-217]:[-212,-213];if(!o.off)ln(`M-28,${by[1]+(m==='worry'?4:0)} L-11,${by[0]} M28,${by[1]+(m==='worry'?4:0)} L11,${by[0]}`,3);
 const lf=has2(o,'hat')?(o.tip||0):0;
 if(has2(o,'smell'))sh('M-4,-190 Q-9,-178 -2,-175 Q8,-174 6,-181z',1,0,2.2);else dot(0,-184,2.2);if(has2(o,'hot')){at(33,-180,1,()=>{sh(rr(-3,-18,7,22,3),0,0,1.8);sh(el(.5,5,5.5),1,0,1.8);ln('M.5,3 V-8',2.4,PINK_)},.5)}
 if(sv){sh('M0,-178 Q-14,-182 -24,-172 Q-10,-170 0,-175 Q10,-170 24,-172 Q14,-182 0,-178z',0,1,1);if(m==='sadd')ln('M-6,-165 Q0,-169 6,-165',2.6)}else if(m==='proud')sh('M-11,-174 Q0,-172 11,-174 Q8,-162 0,-162 Q-8,-162 -11,-174z',1,0,2.4);else if(m==='worry')ln('M-10,-168 q3,-4 6,0 t6,0 t6,0',2.6);else if(m==='shock')sh(el(0,-168,5,6),0,1,2);else if(m==='wince')ln('M-10,-167 H10 M-5,-170 V-164 M0,-170 V-164 M5,-170 V-164',2.2);else if(m==='sadd')ln('M-8,-165 Q0,-172 8,-165',2.6);else ln('M-8,-170 Q0,-164 8,-170',2.6);
 if(has2(o,'hat')){if(lf>.05)ln(`M-6,-230 q12,-4 0,-8 q-12,-4 0,-8`,3);at(-6,-230-lf*16,.85,()=>topHat(1),-.12)}if(o.top)at(0,-228,1,()=>topHat(1.1));
 g.restore();
 if(o.mid)o.mid();
 const H=o.hands||[[-52,-70],[52,-70]];for(const s of[0,1]){const[x,y]=H[s];hose(s?56:-56,-124,x,y)}
 for(const s of[0,1]){const[x,y]=H[s];at(x,y,[s?1:-1,1],()=>{sh('M-9,-7 Q0,-13 9,-7 Q15,-1 9,8 Q0,13 -9,8z',sv?0:1,0,2.4);ln('M4,-8 Q11,-14 11,-5',2.4)})}
 g.restore()}
/* the parts by themselves, about 60 across */
const PARTPIC={pink(){sh(el(0,0,24),0,0);sh(el(0,0,14),1,0,0);dot(0,0,7);dot(4,-4,3,PAPER)},hat(){ln('M-8,26 q16,-5 0,-10 q-16,-5 0,-10',4);at(0,4,1.25,()=>topHat(1))},big(){sh(el(-6,0,22),1,0);dot(-6,0,5);sh('M-6,14 H34 V24 H-14z',0,0);for(let i=0;i<4;i++)ln(`M${4+i*8},14 v5`,2)},hot(){at(0,0,1.7,()=>{sh(rr(-4,-20,8,28,4),0,0,2);sh(el(0,11,8),1,0,2);ln('M0,8 V-10',3,PINK_)},.4)},smell(){at(0,0,1.5,()=>sh('M-4,-18 Q-18,8 -12,14 Q0,20 14,14 Q18,6 4,-18z',1,0,2))},noise(){at(14,0,1.25,()=>sh('M8,-6 L-26,-22 Q-36,0 -26,22 L8,6z',1,0,2.2))},stripe(){ln(el(0,-4,20),5);sh(el(0,-4,18),0,.25,0);ln('M14,12 Q30,20 20,34',2.4)},sad(){at(0,2,2.1,()=>sh('M0,13 Q-18,-1 -10,-11 Q-3,-15 0,-6 Q3,-15 10,-11 Q18,-1 0,13z',1,0,1.6));sh(el(0,-2,10),0,0,2.2);ln('M0,-2 V-8 M0,-2 L5,1',2.2)},same(){sh(el(0,6,22),0,0);sh(rr(-5,-26,10,10,3),1,0,2.2);ln('M0,6 V-8 M0,6 L9,10',3)},who(){at(0,0,1.4,()=>{sh('M0,0 L-24,-13 V13z M0,0 L24,-13 V13z',1,0,2);sh(el(0,0,6),0,1,2)})},both(){sh(rr(-28,-20,24,40,3),0,.45);sh(rr(4,-20,24,40,3),0,.45);sh(rr(-5,-23,10,46,4),1,0);for(const[x,y]of[[-16,-10],[-16,10],[16,-10],[16,10]])dot(x,y,3)},magnet(){at(0,2,1.8,()=>{sh('M-14,12 V-2 Q-14,-16 0,-16 Q14,-16 14,-2 V12 H6 V-2 Q6,-8 0,-8 Q-6,-8 -6,-2 V12z',1,0,1.8);wash('M-14,5 H-6 V12 H-14z M6,5 H14 V12 H6z',0,1)})},cork(){sh('M-15,-20 H15 L11,22 H-11z',.45,0);dot(-4,-6,2);dot(5,4,2);dot(-3,12,2)},blink(){for(const s of[-1,1])sh(`M${s*6},-18 L${s*28},-22 V20 L${s*6},16z`,0,1);ln('M-6,0 H6',4)}};
const partPic=(id,x,y,k)=>at(x,y,k,PARTPIC[id]);
/* ---------- sound: tin, springs and a small musical box. All made here */
let AC=null,OUT=null,NOI=null,muted=false,stopped=false;const sndT={};
function wake(){if(AC){if(AC.state==='suspended'&&!stopped&&!muted)AC.resume().catch(()=>{});return}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();OUT=AC.createDynamicsCompressor();OUT.threshold.value=-16;OUT.ratio.value=5;const v=AC.createGain();v.gain.value=.8;OUT.connect(v);v.connect(AC.destination);NOI=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOI.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;if(muted)AC.suspend().catch(()=>{})}catch(e){AC=null}}
const audible=()=>AC&&!muted&&!stopped&&AC.state!=='closed';
function tone_(f,d=.2,v=.1,ty='triangle',to=0,at=0){if(!audible())return;const t=AC.currentTime+at,o=AC.createOscillator(),q=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(max(20,to),t+d);q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v,t+.007);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(OUT);o.start(t);o.stop(t+d+.03)}
function hiss(f,Q,d=.12,v=.12,to=0,at=0){if(!audible())return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),q=AC.createGain();s.buffer=NOI;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=Q;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(q);q.connect(OUT);s.start(t,Math.random()*.8);s.stop(t+d+.02)}
const hz=n=>330*Math.pow(2,n/12),SC=[0,2,4,7,9,12,14,16,19,21,24];
/* tin: a struck can has partials that don't fit together */
const tin=(f,v=.12,at=0,d=.16)=>{tone_(f,d,v,'triangle',0,at);tone_(f*2.76,d*.6,v*.4,'sine',0,at);tone_(f*5.4,d*.3,v*.2,'sine',0,at)},box_=(n,v=.08,at=0,d=.6)=>{tone_(hz(n),d,v,'sine',0,at);tone_(hz(n)*4,d*.25,v*.3,'sine',0,at)};
const SND={tap(){tin(620,.08,0,.07)},give(v){tin(300,.1);const f=200+abs(v)*160;tone_(f,.12,.05,'square',f*(abs(v)>.5?1.35:1.12),.08)},back(){tin(240,.08,0,.08)},
 show(){hiss(900,1,.16,.12,2200);tin(420,.1,.02)},land(ok){tin(180,.16,0,.12);hiss(400,.8,.08,.12);if(ok)box_(7,.09,.04)},not(){tone_(196,.13,.09,'sawtooth',180);tone_(147,.24,.1,'sawtooth',130,.15);tin(150,.12,.15)},dull(){tone_(130,.2,.09,'triangle',100)},
 alone(){[0,4,7,12].forEach((n,i)=>box_(n+5,.1,i*.06))},click(){tin(900,.05,0,.04)},good(k){box_(SC[min(k,10)]+5,.11);tin(520+k*20,.06)},bad(){tone_(233,.2,.09,'sawtooth',220);tone_(207,.2,.09,'sawtooth',196,.2);tone_(174,.45,.1,'sawtooth',120,.4)},bell(){for(const a of[0,.13]){tone_(1568,1.1,.14,'sine',0,a);tone_(3136*1.01,.5,.06,'sine',0,a);tone_(4700,.2,.03,'sine',0,a)}},
 ahem(){hiss(500,1.4,.12,.3,350);hiss(450,1.4,.16,.32,280,.17);tone_(140,.14,.1,'sawtooth',110,.17)},fit(){hiss(2200,3,.05,.2);tin(260,.2,.04,.3);tone_(120,.12,.2,'sine',60,.04)},wind(p){if(every('w',70))tin(500+p*500,.05,0,.04)},life(){[0,3,7,10,12,15,19].forEach((n,i)=>tin(hz(n),.07,i*.05,.2));box_(24,.09,.42)},
 spoon(i){tone_(1200+i*260,.5,.1,'sine');tone_((1200+i*260)*2.7,.3,.05,'sine');tin(700,.05)},big(){[0,4,7,12,16,19,24].forEach((n,i)=>{box_(n+5,.1,i*.08,.9);tone_(hz(n-7),.2,.05,'triangle',0,i*.08)})},page(){hiss(2600,.8,.1,.09,1000)},rust(){hiss(1500,6,.2,.12,500);tone_(220,.2,.04,'sawtooth',160)},door(){tone_(784,.6,.12,'sine');tone_(622,.9,.12,'sine',0,.38)},rain(){if(every('r',240))hiss(3000,.4,.3,.02)},none(){tone_(180,.12,.07,'triangle',140)}};
const every=(k,ms)=>{const n=performance.now();if(n-(sndT[k]||0)<ms)return false;sndT[k]=n;return true};
/* the musical box: one tune a room, an oompah under it, quicker when he is on his own */
const TUNES=[[7,9,7,4,0,2,4,-9,5,7,5,2,-1,0,2,-9],[0,4,7,4,9,7,4,2,0,4,7,12,11,7,-9,-9],[0,-9,3,-9,7,5,3,-9,2,-9,5,-9,3,2,0,-9],[12,7,9,7,12,7,4,-9,11,7,9,7,5,4,2,-9],[0,2,4,5,7,-9,7,-9,9,7,5,4,2,-9,-5,-9],[4,-9,7,8,7,-9,4,-9,3,-9,7,10,7,-9,3,-9],[0,3,-9,7,-9,6,3,-9,-1,2,-9,5,-9,3,0,-9]],BASS=[0,0,-5,-5,-7,-7,-5,0];let mT=0,mI=0;
function music(){if(!audible()||AC.state!=='running')return;const t=AC.currentTime;if(mT<t-.5)mT=t+.05;const r=V.room||0,ex=s&&s.ph==='exam'&&!card,low=V.end?-5:0,bt=(ex?.17:.235)*(V.end?1.6:1);while(mT<t+.12){const k=mI&15,bar=(mI>>3)&7,n=TUNES[r][k],a=mT-t,rest=((mI>>4)%4===3)&&!ex;if(n>-9&&!rest)box_(n+low+(((mI>>5)&1)?5:0)-(((mI>>5)&1)&&n>7?12:0),.032,a,.5);if(k%4===0)tone_(hz(BASS[bar]-24+low),.2,.07,'triangle',0,a);if(k%4===2&&!V.end){tone_(hz(BASS[bar]-8+low),.07,.02,'square',0,a);if(ex)hiss(5000,2,.03,.03,0,a)}mT+=bt;mI++}}
/* ---------- where everything goes, on any screen */
const V={t:0,tok:{},ball:0,lean:0,bin:[0,0],bad:[0,0],room:0,fx:[],pops:[],stamp:0,drag:0,fam:'ok',famT:0,streak:0,alone:0,glow:0,shake:0,slots:[0,0,0]};
let Z=1,wide=0,IW=0,IH=0,w=390,h=844,inT=0,inB=0,Y={},card=null,s=null,M=null;const cv=$('c');let G2=cv.getContext('2d'),quality=2,BG=null,BGK='';
/* a computer window is laid out as if it were about 760 high, and grows from there */
function size(){const W=IW=Page.innerWidth,H_=IH=Page.innerHeight;wide=W>=1000&&W>H_?1:0;Z=wide?clamp(min(H_/760,W/1240),1,3):1;w=W/Z;h=H_/Z;const p=getComputedStyle($('probe'));inT=(parseFloat(p.paddingTop)||0)/Z;inB=(parseFloat(p.paddingBottom)||0)/Z;dpr=min((window.devicePixelRatio||1)*Z,quality*Z,wide?Math.sqrt(5e6/(w*h)):9);cv.width=round(w*dpr);cv.height=round(h*dpr);const u=$('ui').style;u.setProperty('--t',inT+'px');u.setProperty('--b',inB+'px');u.width=u.height=Z>1?100/Z+'%':'';u.transform=Z>1?`scale(${Z})`:'';$('ui').classList.toggle('wide',!!wide);
 const top=inT+8,bot=h-inB-52,A=bot-top,sw=wide?clamp(w*.62,600,860):min(w,A>520?600:520),cx=w/2,bar=50,mh=clamp(A*.155,60,112),hh=clamp(A*.185,74,132),hy=bot-hh,st=hy-(wide?26:10)-(top+bar+4+mh),K=clamp(min(st/(wide?270:250),sw/352),.5,1.5),fl=hy-20,my=max(top+bar+4,fl-272*K-mh-(st-250*K)*.35);
 Y={top,bot,A,sw,cx,mh,hh,hy,K,fl,my,kb:min(K*1.02,sw/360),bx:sw/2-min(60*K*1.02,60*sw/360)-3,pw:min(sw-16,wide?620:480)};BGK='';if(card)placeCard();if(V.end)V.sayY=$('say').offsetTop;cap()}
/* ---------- rooms: baked once, light inks so that what matters stands out */
const TINT={p1:'#fbdcd9',p2:'#f9c3cd',t1:'#dde8dd',t2:'#bcd8d4',t3:'#8fbfc0'};
function wall(r,fy){const R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)},W=w;
 if(r===0){R(0,0,W,fy,TINT.p1);for(let x=(w/2)%44-44;x<W+44;x+=44)R(x,0,22,fy,'#fae9e0')}
 else if(r===1){R(0,0,W,fy,TINT.t1);const z=34;for(let y=fy,j=0;y>-z;y-=z,j++)for(let x=w/2%(z*2)-z*2+(j%2)*z;x<W;x+=z*2)R(x,y-z,z,z,'#eef0e2')}
 else if(r===2){R(0,0,W,fy,TINT.t2);for(let y=fy-150;y>-60;y-=92){let x=-10,i=round(y);R(0,y+46,W,7,TINT.t3);while(x<W){i++;const a=9+abs(i*7)%9,b=26+abs(i*13)%18;R(x,y+46-b,a,b,i%5===0?TINT.p2:i%3===0?TINT.t1:TINT.t3);x+=a+2}}}
 else if(r===3){R(0,0,W,fy,TINT.p1);g.fillStyle=TINT.p2;for(let j=0;j<fy/54;j++)for(let i=0;i<W/60+1;i++)g.fill(star(i*60+(j%2)*30,j*54+16,9))}
 else if(r===4){R(0,0,W,fy,TINT.t2);for(let x=(w/2)%30-30;x<W;x+=30)R(x,0,3,fy,TINT.t3);R(0,fy-120,W,120,TINT.t1);R(0,fy-126,W,8,TINT.t3);for(let x=(w/2)%90-90;x<W;x+=90){g.strokeStyle=TINT.t3;g.lineWidth=3;g.strokeRect(x+10,fy-106,70,88)}}
 else if(r===5){R(0,0,W,fy,TINT.p2);g.strokeStyle='#fbdcd9';g.lineWidth=5;for(let j=-1;j<fy/64;j++)for(let i=-1;i<W/64+1;i++){const x=i*64+(j%2)*32+w/2%64,y=j*64;g.beginPath();g.arc(x,y+20,15,0,TAU);g.moveTo(x-10,y+48);g.quadraticCurveTo(x,y+30,x+10,y+48);g.stroke()}}
 else{R(0,0,W,fy,TINT.t2);for(let i=0;i<W/40;i++)R(i*40,0,2,fy,TINT.t3);g.fillStyle=TINT.t3;for(const q of[[0,0,W*.5,-40],[W,0,W*.5,-40]]){g.beginPath();g.moveTo(q[0],fy*.62);g.lineTo(q[2],q[3]);g.lineTo(q[2]+(q[0]?34:-34),q[3]);g.lineTo(q[0],fy*.62-46);g.fill()}R(0,fy*.62,W,14,TINT.t3)}}
function backdrop(r,eve){const fy=Y.fl-26*Y.K,K=Y.K;wall(r,fy);
 /* one picture or window high up, where there is room */
 g.globalAlpha=.55;if(w>760)for(const q of[-1,1])for(let j=0,m=(w-Y.sw)/2,x=wide?max(115,m<330?m/2:150):80;x<m+60;x+=270,j++){const X=w/2+q*(Y.sw/2+x),A=[BIN.stand,BIN.larder,BIN.shelf,BIN.box,BIN.table,BIN.sofa,BIN.box],up=wide?236:150;at(X,fy,1.15*K,()=>A[j%2?(r+3)%7:r](0,0,{id:'h'}));at(X+(wide?0:q*150),fy-up*K,1.3*K,()=>{sh(rr(-44,-50,88,100,6),.45,0);sh(rr(-34,-40,68,80,4),0,.25);at(0,-3,.74,()=>person(FAM[(r*2+(q>0?1:0)+j*4)%10].id))})}g.globalAlpha=1;
 g.fillStyle='#f3e6cf';g.fillRect(0,fy,w,h-fy);g.fillStyle=TINT.t3;g.fillRect(0,fy-7*K,w,7*K);ln(`M0,${fy} H${w}`,2.4);g.strokeStyle='rgba(12,70,80,.28)';g.lineWidth=1.6;for(let i=-9;i<10;i++){g.beginPath();g.moveTo(w/2+i*w*.09,fy);g.lineTo(w/2+i*w*.2,h);g.stroke()}
 sh(el(w/2,Y.fl+2,Y.sw*.44,15*K),.45,0,2.2);
 if(eve){g.globalCompositeOperation='multiply';g.fillStyle='#7fb0b6';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';const q=g.createRadialGradient(w/2,Y.fl-90*K,10,w/2,Y.fl-90*K,Y.sw*.66);q.addColorStop(0,'rgba(255,240,205,.85)');q.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=q;g.fillRect(0,0,w,Y.hy)}
 /* the table in front */
 const ty=Y.hy-6;g.fillStyle=TEAL;g.fillRect(0,ty,w,h-ty);g.globalCompositeOperation='multiply';g.fillStyle=dots(TEAL,.45);g.fillRect(0,ty+Y.hh+16,w,h);g.globalCompositeOperation='source-over';g.beginPath();g.moveTo(0,ty-7);g.lineTo(w,ty-7);const n=round(w/26),z=w/n;for(let i=n;i>0;i--)g.arc((i-.5)*z,ty+4,z/2,0,Math.PI);g.closePath();g.fillStyle=PAPER;g.fill();g.strokeStyle=DARK;g.lineWidth=2.2;g.stroke();for(let i=0;i<n;i++)dot((i+.5)*z,ty+7,2.6,PINK_)}
function room(r,eve){const k=[r,eve,w,h,dpr,inT,inB].join();if(k!==BGK){BGK=k;BG=on2(canv(w*dpr,h*dpr),c=>{c.scale(dpr,dpr);backdrop(r,eve)})}g.drawImage(BG,0,0,w,h)}
/* ---------- things are baked too, one picture for each look */
const SPR=new Map();function sprite(it,big=1){const z=round(Y.K*dpr*20*big)/20,k=it.b+it.x.slice(0,8).join('')+it.c+z,o=SPR.get(k);if(o)return o;if(SPR.size>90)SPR.delete(SPR.keys().next().value);const S=150*z,c=on2(canv(S,S+20*z),c=>{c.translate(S/2,S*.56);c.scale(z,z);item(it,1,0)});c.z=z;SPR.set(k,c);return c}
function thingAt(it,x,y,k=1,rot=0,live=1){const q=sprite(it);at(x,y,k*Y.K,()=>{g.drawImage(q,-75,-84,150,170);if(live){const X=it.x,B=BASE[it.b]||BASE.letter,z=X[BIG]?1.3:.84,top=(X[BIG]?-10:4)+(B.hat[1]-(X[HAT]?22*B.hat[2]:0))*z,t=V.t;if(X[HOT])at(0,top-4,1,()=>steam(t));if(X[SMELL])at(0,X[BIG]?-6:4,X[BIG]?1.15:.95,()=>stink(t));if(X[NOISE])at(0,X[BIG]?-6:2,X[BIG]?1.15:.95,()=>notes(t))}},rot)}
/* who is asking: a card that hangs on the thing */
function tag(it,L,x,y,k){if(!has(L.T,WHO))return;const f=it.x[WHO]?L.B:L.A;if(f==null)return;at(x,y,k*Y.K,()=>{ln('M-14,-26 Q-22,-34 -30,-22',2);sh(rr(-19,-25,38,44,5),it.x[WHO]?.45:0,it.x[WHO]?0:.25,2.4);at(0,-1,.4,()=>person(FAM[f].id))},.12)}
/* ---------- the signs over the places: pictures, never words */
function signParts(L,side){const yes=side===L.s,q=L.w;if(L.food)return[[{it:side?'toast':'letter'}]];if(q.k==='xor'){const a={t:q.a},n={t:q.a,no:1};return[[{f:L.A},yes?a:n],[{f:L.B},yes?n:a]]}if(q.k==='one')return[[{t:q.a,no:!yes}]];if(q.k==='not')return[[{t:q.a,no:yes}]];if(!yes)return[[{t:BIAS}]];return[q.k==='or'?[{t:q.a},{sl:1},{t:q.b}]:[{t:q.a},{pl:1},{t:q.b,no:q.k==='but'}]]}
function sign(L,side,x,y){const R=signParts(L,side),z=clamp(Y.K*1.08,.86,1.25),cw=o=>o.sl||o.pl?13:30,W=max(...R.map(r=>r.reduce((a,o)=>a+cw(o),0)))+12,H=R.length*31+9;x=clamp(x,w/2-Y.sw/2+W*z/2+3,w/2+Y.sw/2-W*z/2-3);at(x,y-H*z/2,z,()=>{ln(`M0,${H/2} V${H/2+9}`,4);sh(rr(-W/2,-H/2,W,H,8),0,0);R.forEach((r,j)=>{let X=-r.reduce((a,o)=>a+cw(o),0)/2;const Yy=-H/2+20+j*31;for(const o of r){const c=X+cw(o)/2;if(o.it)at(c,Yy,.36,()=>item({b:o.it,x:o.it==='toast'?[1,0,0,1,0,0,0,0,0,0,0]:zeros(),c:0},1,1));else if(o.f!=null)at(c,Yy-1,.29,()=>person(FAM[o.f].id));else if(o.sl)ln(`M${c+3},${Yy-10} L${c-3},${Yy+10}`,2.4);else if(o.pl)ln(`M${c-4},${Yy} H${c+4} M${c},${Yy-4} V${Yy+4}`,2.4);else{icon(o.t,c,Yy,1.02,L);if(o.no)crossed(c,Yy,1.05)}X+=cw(o)}})})}
/* ---------- his mind, over his head */
function mindAt(){const L=s.L,Q=s.M,x=Y.cx,y=V.my2??Y.my,W=Y.pw,H=Y.mh,half=W/2-32,c=s.cur,c2=c&&!V.gone?c:null,X=v=>x+clamp(v/1.15,-1,1)*half;
 const d=`M${x-W/2+16},${y+H} Q${x-W/2-4},${y+H} ${x-W/2},${y+H*.62} Q${x-W/2-3},${y+H*.2} ${x-W/2+22},${y+H*.12} Q${x-W*.3},${y-8} ${x-W*.16},${y+3} Q${x},${y-9} ${x+W*.16},${y+3} Q${x+W*.3},${y-8} ${x+W/2-22},${y+H*.12} Q${x+W/2+3},${y+H*.2} ${x+W/2},${y+H*.62} Q${x+W/2+4},${y+H} ${x+W/2-16},${y+H}z`;const q=new Path2D(d);
 const hx=Y.cx+V.lean*12*Y.K,hy=Y.fl-236*Y.K;if(hy-y-H>8){sh(el(hx+10,y+H+min(12,(hy-y-H)*.45),7,5),0,0,2.2)}sh(q,0,0);
 inside(q,()=>{for(const sd of[-1,1]){const a=X(SURE*sd),b=x+sd*W/2;g.fillStyle=abs(V.ball)>=SURE&&V.ball*sd>0&&c?'#ffc2d6':'#dcebe3';g.fillRect(min(a,b),y-10,abs(b-a),H+20);ln(`M${a},${y-10} V${y+H}`,1.6,TINT.t3)}});ln(q);
 const ry=y+H-13;ln(`M${x-W/2+20},${ry} H${x+W/2-20}`,2.2);ln(`M${x},${ry-6} V${ry+6}`,2.6);for(const sd of[-1,1])ln(`M${x+sd*(W/2-20)-sd*7},${ry-5} l${sd*7},5 l${-sd*7},5`,2.6);
 const two=H>=79,rad=min(17,two?(H-21)/4.1:H*.24),see=c2?seesOf(L,c2.x):[],T=[...canSee(L)];if(Q.ex.length||abs(Q.w[BIAS])>.1)T.push(BIAS);const P=T.map(t=>{const v=V.tok[t]=V.tok[t]==null?Q.w[t]:V.tok[t]+(Q.w[t]-V.tok[t])*.12;return{t,x:X(v*(t===BIAS?.7:1)),v}}).sort((a,b)=>a.x-b.x);let lane=0;const y0=y+rad+4,y1=min(ry-rad-3,y0+rad*2.1);
 /* two rows, and a little room between neighbours, so that every picture can be seen */
 const rows=two?[[],[]]:[[]];for(const p of P){const f=rows.map(r=>r.length?p.x-r[r.length-1].x:999);lane=rows.length<2||f[0]>=rad*2.1?0:f[1]>=rad*2.1?1:f[0]>=f[1]?0:1;p.y=rows.length<2?(y0+y1)/2-1:lane?y1:y0;rows[lane].push(p)}
 for(const r of rows){for(let k=0;k<6;k++)for(let i=1;i<r.length;i++){const d=rad*2.1-(r[i].x-r[i-1].x);if(d>0){r[i].x+=d/2;r[i-1].x-=d/2}}let e=x+half+6;for(let i=r.length;i--;){r[i].x=min(r[i].x,e);e=r[i].x-rad*2.1}e=x-half-6;for(const p of r){p.x=max(p.x,e);e=p.x+rad*2.1}}for(const p of P){const o=V.tx||(V.tx={});p.x=o[p.t]=o[p.t]==null?p.x:o[p.t]+(p.x-o[p.t])*.3;const q=V.ty||(V.ty={});p.y=q[p.t]=q[p.t]==null?p.y:q[p.t]+(p.y-q[p.t])*.2}
 for(const p of P){const on=c2&&(has(see,p.t)||p.t===BIAS),off=has(Q.off,p.t);p.k=on&&!off?1:.86;if(on&&!off&&c2){g.setLineDash([3,4]);ln(`M${p.x},${p.y} L${X(V.ball)},${ry}`,1.7,PINK_);g.setLineDash([])}}
 for(const p of P){const on=c2&&(has(see,p.t)||p.t===BIAS),off=has(Q.off,p.t),j=on&&!calm?sin(V.t*8+p.x)*.8:0;at(p.x,p.y+j,p.k*rad/17,()=>{g.globalAlpha=1;sh(el(0,0,17),on&&!off?.3:0,0,on?3:1.8);icon(p.t,0,p.t===WHO?-1:0,.96,L);if(!on||off){g.globalAlpha=off?.7:.32;dot(0,0,16,PAPER);g.globalAlpha=1}if(off)crossed(0,0,1.1);if(Q.n[p.t]>=2){for(const[a,b]of[[-13,8],[13,8],[-13,-8],[13,-8]]){sh(el(a,b,4),1,.6,1.4);ln(`M${a-2},${b} h4`,1.2,PAPER)}}});p.r=rad;}V.toks=P;
 if(c){const bx=X(V.ball);sh(el(bx,ry,8.5),1,0,2.6);dot(bx-2.5,ry-3,2,PAPER)}}
/* ---------- the row in front: three to pick from, and the bell */
const slotX=i=>Y.cx+(i-1.5)*(Y.sw-14)/4,slotY=()=>Y.hy+Y.hh*.5+3,slotK=()=>min(1,Y.hh/104/Y.K*1.02,(Y.sw/4-8)/92/Y.K);
function plate(x,y,r,on){sh(el(x,y+r*.52,r,r*.42),0,0,2.2);if(on)wash(el(x,y+r*.52,r*.72,r*.27),.45,0)}
function bell(x,y,k,p,n){at(x,y,k*(1-p*.08),()=>{if(n)for(let i=0;i<8;i++){const a=i*TAU/8+V.t*.5;ln(`M${cos(a)*36},${sin(a)*32-4} L${cos(a)*44},${sin(a)*40-4}`,3,PINK_)}sh('M-30,14 Q-30,-22 0,-22 Q30,-22 30,14z',1,0);sh(rr(-36,13,72,10,5),0,0);sh(rr(-4,-31+p*5,8,10,3),0,0);ln('M-19,4 Q-18,-11 -6,-14',3,PAPER)})}
function biscuits(x,y){const n=s.pips,gd=max(0,min(n,(s.L.id==='h1'?9:parOf(s.L))-s.used)),st=min(12.5,(Y.sw/4-6)/max(1,n));for(let i=0;i<n;i++){const X=x+(i-(n-1)/2)*st;sh(el(X,y,5),i<gd?1:0,0,1.8);dot(X-1.4,y-1,1,i<gd?PAPER:DARK);dot(X+1.6,y+1.2,1,i<gd?PAPER:DARK)}}
function handRow(){const y=slotY(),k=slotK();if(s.L.id!=='h1')for(let i=0;i<3;i++){const x=slotX(i),it=s.hand[i],r=min(Y.hh*.42,Y.sw/8-5);plate(x,y,r,it&&!s.cur);if(it){V.slots[i]=min(1,V.slots[i]+.09);const e=V.slots[i],b=e<1?sin(e*Math.PI)*.18:0,j=!s.cur&&!calm?abs(sin(V.t*2.6+i*1.1))*3:0;thingAt(it,x,y-2-j+(1-e)*-26,k*.92*(.4+.6*e+b));tag(it,s.L,x+r*.72,y-r*.35,.8)}else V.slots[i]=0}
 const x=slotX(3),go=s.used>0||s.L.id!=='h1',q=s.pips<=0||s.L.id==='h1'&&s.used&&!s.script.length&&!s.cur;if(!go||s.L.id==='h1'&&(s.script.length||s.cur))return;const bz=min(1.05,Y.hh/104);bell(x,y-6*bz,bz*.86,V.press===3?1:0,q);if(s.pips>0)biscuits(x,y+26*bz);else say('Let him try',x,y+26*bz,14,{c:PAPER})}
function tally(){const n=s.n,y=slotY(),rv=s.rv,z=min(wide?44:26,(Y.sw-(s.coughs||s.cough?150:80))/n),x0=Y.cx-Y.sw/2+(rv?58:26);const line=(log,yy,r)=>{for(let i=0;i<n;i++){const x=x0+i*z,v=log[i],p=i===log.length-1?V.mark:0;sh(el(x,yy,r*(1+p*.5)),v===1?0:0,0,2);if(v===1)ln(`M${x-r*.45},${yy} l${r*.35},${r*.4} l${r*.6},${-r*.85}`,3,TEAL);else if(v===0)ln(`M${x-r*.4},${yy-r*.4} l${r*.8},${r*.8} m0,${-r*.8} l${-r*.8},${r*.8}`,3.4,PINK_)}};
 if(rv){const q=(Y.hh-24)/2,k=q/272;at(x0-32,Y.hy+17+q,k,()=>him({t:V.t,dress:M.dress,parts:M.parts}));at(x0-32,Y.hy+20+q*2,k,()=>him({t:V.t+1,silver:1,mood:'ok'}));const r=min(14,z*.4);line(s.log,y-Y.hh*.19,r);line(rv.log,y+Y.hh*.23,r)}else line(s.log,y,min(wide?16:12,z*.42));
 if(s.L.r>0&&!s.eve){const x=Y.cx+Y.sw/2-46,on=s.coughs&&s.cur&&!s.cur.go;at(x,y,min(1,Y.hh/100)*(on&&!calm?1+sin(V.t*9)*.04:1),()=>{g.globalAlpha=s.coughs?1:.4;sh(el(0,0,33),s.coughs?1:0,0);say('Ahem!',0,1,17,{c:s.coughs?'#fff':DARK});g.globalAlpha=1})}}
/* ---------- the stage */
const handAt=()=>[Y.cx+V.lean*14*Y.K+V.drag*.55,Y.fl-88*Y.K],binX=d=>Y.cx+(d?1:-1)*Y.bx;
function fly(c){const[hx,hy]=handAt(),p=clamp(c.gt/GO,0,1),e=p*p*(3-2*p),tx=binX(c.side),ty=Y.fl-62*Y.kb,x0=c.fx??hx,y0=c.fy??hy;return[x0+(tx-x0)*e,y0+(ty-y0)*e-sin(p*Math.PI)*58*Y.K,1-.45*p*p,(c.side?1:-1)*p*1.6]}
function stage(){const L=s.L,K=Y.K,c=s.cur;for(const d of[0,1]){const a=V.bin[d],bad=V.bad[d],x=binX(d)+(bad?sin(V.t*50)*4*bad:0),hot=c&&!c.go&&(V.drag*(d?1:-1)>30);at(x,Y.fl,[Y.kb*(1+a*.05+(hot?.05:0)),Y.kb*(1-a*.06+(hot?.05:0))],()=>BIN[d?L.R:L.L](max(a,hot?.6:0),V.t,L));sign(L,d,x,Y.fl-134*Y.kb+(L[d?'R':'L']==='table'||L[d?'R':'L']==='sofa'?40*Y.kb:0))}
 let v=V.ball,mood='ok',look=[0,.7],hands=null,lean=clamp(v,-1,1)*.8;const sureNow=abs(v)>=SURE;
 if(c){look=[clamp(v*1.3,-1,1)*.6,.8];if(c.go){const p=c.gt/GO;lean=(c.side?1:-1)*.9*sin(min(1,p*1.6)*Math.PI*.5);mood=c.by==='you'?'ok':'proud';look=[c.side?1:-1,0]}else{mood=sureNow?'proud':abs(v)<.14?'worry':'ok';if(!sureNow&&!calm)lean+=sin(V.t*11)*.05*(1-abs(v));if(abs(V.drag)>12){lean=clamp(V.drag/90,-1,1);mood=v*V.drag<0?'wince':'ok'}}}else if(s.ph==='teach'){look=[sin(V.t*.7)*.5,.8]}
 if(V.moodT>0)mood=V.mood;V.lean+=(lean-V.lean)*.2;const tip=c&&!c.go&&c.x[HAT]?1:0;V.tip=(V.tip||0)+(tip-(V.tip||0))*.2;
 const U=(x,y)=>[(x-Y.cx)/K,(y-Y.fl)/K];if(c){const[hx,hy]=handAt(),[a,b]=U(hx,hy),wd=c.x[BIG]?44:32;if(c.go){const f=fly(c),q=U(f[0],f[1]),p=c.gt/GO,m=p<.4?1:max(0,1-(p-.4)*2.4);const near_=[a+(q[0]-a)*m*.8+(c.side?20:-20),b+(q[1]-b)*m*.6];hands=c.side?[[-50,-74],[clamp(near_[0],-100,104),near_[1]]]:[[clamp(near_[0],-104,100),near_[1]],[50,-74]]}else hands=[[a-wd,b+12],[a+wd,b+12]]}
 else if(V.cheer>0){const j=calm?0:sin(V.t*16)*7;hands=[[-74,-168+j],[74,-168-j]]}
 at(Y.cx,Y.fl,K,()=>him({t:V.t,lean:V.lean,mood,look,hands,parts:shown(),dress:M.dress,silver:M.house?1:0,duck:V.duck||0,tip:V.tip}));
 if(has(L.T,SAME)&&!s.eve||has(L.T,SAME)&&s.eve){const x=Y.cx+92*K,y=Y.fl-206*K;ln(`M${Y.cx+44*K},${Y.fl-70*K} Q${x+18*K},${y+70*K} ${x},${y+22*K}`,1.8);sh(el(x,y,27*K),.3,0,2.4);if(s.last)at(x,y,1,()=>thingAt({b:s.last,x:zeros(),c:0},0,1,.5,0,0));else icon(BIAS,x,y,1)}
 if(c){if(c.go){const f=fly(c);thingAt(c,f[0],f[1],f[2],f[3],0)}else{const[hx,hy]=handAt(),p=clamp((c.t+.04)/.17,0,1);let x=hx,y=hy,k=1;if(p<1){const e=1-(1-p)*(1-p),fx=c.from>=0?slotX(c.from):Y.cx,fy=c.from>=0?slotY():Y.my;x=fx+(hx-fx)*e;y=fy+(hy-fy)*e-sin(e*Math.PI)*20;k=(c.from>=0?slotK():.5)*(1-e)+e}c.fx=x;c.fy=y;const b=c.t<.35&&p>=1?sin((c.t-.13)*22)*.08*(1-c.t/.35):0;thingAt(c,x,y,k+b);tag(c,L,x+44*K,y-24*K,1);
   if(L.tm)for(let i=0;i<4;i++){const X=x+(i-1.5)*15*K,yy=y+50*K;sh(el(X,yy,5*K),i===c.i?1:0,i<c.i?1:0,2)}
   if(s.ph==='exam'&&!s.eve&&!s.taughtX[sig(L,c.x)]&&c.t>.2)at(x+40*K,y-44*K,1+.1*sin(V.t*10),()=>{sh(star(0,0,17),0,0,2.2);say('?',0,1,15,{c:PINK_})})}}}
const shown=()=>M.house?[]:[...M.parts.filter(p=>!has(HELP,p)),...(M.free?[M.free]:[])];
/* ---------- fitting a part: one good movement */
function fitScene(){const F=V.fit,K=Y.K,p=PARTS.find(q=>q.id===F.id);const one=!has(M.parts,'pink');at(Y.cx,Y.fl,K,()=>him({t:V.t,lean:0,parts:shown().filter(q=>q!==F.id||F.done>.35),one:one&&!(F.done>.35),hole:1,dress:M.dress,mood:F.done>.35?'proud':'ok',look:F.done>.35?[0,0]:[0,1],hands:F.done>.35?[[-72,-160],[72,-160]]:null}));
 const sx=Y.cx,sy=slotY()-4,z=min(1.5,Y.hh/70);if(F.done!=null){const e=clamp(F.done/.35,0,1);if(e<1){const ty=Y.fl-(({same:66,big:62,sad:124,who:150,both:155,magnet:250,hat:235})[F.id]||195)*K;partPic(F.id,F.x0+(Y.cx-F.x0)*e,sy+(ty-sy)*e,z*(1-e*.5))}return}
 for(let i=0;i<10;i++){const a=i*TAU/10+V.t*.35;ln(`M${sx+cos(a)*46*z},${sy+sin(a)*30*z} L${sx+cos(a)*(56+4*sin(V.t*5))*z},${sy+sin(a)*(37+3*sin(V.t*5))*z}`,3,PAPER)}
 sh(el(sx,sy,42*z,30*z),0,0,2.4);if(p.how==='slide'){const d=F.dx||0;ln(`M${sx-88*z},${sy} H${sx+88*z}`,2.6,PAPER);for(const q of[-1,1])sh(el(sx+q*88*z,sy,13*z),0,0,2.4)}
 at(sx+(F.dx||0),sy,1,()=>partPic(F.id,0,-2+(calm?0:sin(V.t*4)*2),z*(1+(F.p||0)*.2)),p.how==='hold'?(F.p||0)*TAU:0);if(p.how==='hold'&&F.p>0){g.strokeStyle=PINK_;g.lineWidth=7;g.beginPath();g.arc(sx,sy,46*z,-TAU/4,-TAU/4+F.p*TAU);g.stroke()}}
/* ---------- small prints that fly about */
function bits(x,y,n,v=1){if(calm)n=min(n,5);for(let i=0;i<n;i++){const a=Math.random()*TAU,q=(60+Math.random()*190)*v;V.fx.push({x,y,vx:cos(a)*q,vy:sin(a)*q-90*v,t:0,l:.6+Math.random()*.6,k:i%3,z:3+Math.random()*4,c:i%2?PINK_:TEAL})}}
function pop(t,x,y,z=17,c=DARK){V.pops=V.pops.filter(p=>abs(p.y-y)>16||p.t>.5);V.pops.push({t:0,s:t,x,y,z,c,p:x===Y.cx})}
function fx(dt){for(const p of V.fx){p.t+=dt;p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=clamp((p.l-p.t)*4,0,1);if(p.k===0)dot(p.x,p.y,p.z,p.c);else at(p.x,p.y,1,()=>{g.fillStyle=p.c;g.fillRect(-p.z,-p.z*.5,p.z*2,p.z)},p.t*9)}V.fx=V.fx.filter(p=>p.t<p.l);g.globalAlpha=1;
 for(const p of V.pops){p.t+=dt;const e=min(1,p.t*7),k=e<1?.5+.6*e:1+.1*max(0,1-(p.t-.14)*8);g.globalAlpha=clamp((1.25-p.t)*4,0,1);at(clamp(p.x,70,w-70),p.y-p.t*16,k,()=>{g.font=`900 ${p.z}px ${FONT}`;if(p.p){const a=g.measureText(p.s).width+22,b=p.z*1.75;sh(rr(-a/2,-b/2-1,a,b,9),0,0,2.4)}g.lineWidth=6;g.strokeStyle=PAPER;g.lineJoin='round';g.font=`900 ${p.z}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.strokeText(p.s,0,0);say(p.s,0,0,p.z,{c:p.c})})}V.pops=V.pops.filter(p=>p.t<1.25);g.globalAlpha=1;
 if(V.stamp>0){V.stamp-=dt;const a=1-V.stamp/1,e=min(1,a*9),k=(calm?1:2.2-1.2*e)*min(1.15,Y.sw/360);g.globalAlpha=clamp(V.stamp*5,0,1);at(Y.cx,Y.fl-16*Y.K,k,()=>{sh(rr(-128,-23,256,46,8),0,0,3.4);ln(rr(-122,-17,244,34,5),1.8,PINK_);say('No, not like that!',0,1,24,{c:PINK_})},-.09);g.globalAlpha=1}}
/* ---------- cards. Nothing scrolls: everything fits, or has pages */
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const pic=(W,H,f)=>{const q=canv(W*2,H*2);q.style.width=W+'px';q.style.height=H+'px';return on2(q,c=>{c.scale(2,2);f(c)})};
const tapOn=(b,f)=>{let d=null;b.addEventListener('pointerdown',e=>{wake();d={x:e.clientX,y:e.clientY}});b.addEventListener('pointercancel',()=>{d=null});b.addEventListener('click',e=>{if(e.detail>0&&(!d||abs(e.clientY-d.y)>18))return;d=null;wake();f(e)});return b};
const btn=(t,f,c)=>tapOn(mk('button',c||'go',t),f);
const shutCard=()=>{card=null;$('card').hidden=$('veil').hidden=true;$('card').replaceChildren()};
function openCard(f,o={}){drop();card={...o,re(){const C=$('card');C.classList.toggle('big',!!o.al);C.replaceChildren();f(C);C.hidden=$('veil').hidden=false;placeCard()}};card.re()}
function placeCard(){const C=$('card');if(C.hidden)return;C.style.transform='none';const a=inT+8,b=h-inB-52;C.classList.toggle('tight',b-a<520);const H=C.offsetHeight+6,k=min(1,(b-a)/H);C.style.transformOrigin='50% 0';C.style.top=a+max(0,(b-a-H*k)*.42)+'px';C.style.transform=`translateX(-50%) scale(${k})`}
const spoon=(x,y,k,on)=>at(x,y,k,()=>{sh('M0,-22 Q12,-20 11,-7 Q9,2 3,4 L4,24 Q0,28 -4,24 L-3,4 Q-9,2 -11,-7 Q-12,-20 0,-22z',on?1:0,0,2.6);if(on)ln('M-5,-13 Q-4,-17 0,-17',2.2,PAPER)});
const spoonsPic=(n,W=150,H=60,k=1)=>pic(W,H,()=>{for(let i=0;i<3;i++)spoon(W/2+(i-1)*W*.3,H/2+(i===1?-2:3)*k,k,i<n)});
const NAME={letter:'a letter',toast:'toast',bun:'a bun',fish:'a fish',cheese:'cheese',pie:'a pie',egg:'an egg',pot:'a teapot',jelly:'a jelly',soup:'soup',book:'a book',globe:'a globe',ink:'the ink',clock:'a clock',parrot:'the parrot',baby:'the baby',cushion:'a cushion',lamp:'a lamp',vase:'a vase',man:'a man',lady:'a lady',child:'a child'};
const cap1=t=>t[0].toUpperCase()+t.slice(1),mishap=(L,b)=>L.tm?(b.side?cap1(NAME[b.b])+', too soon':cap1(NAME[b.b])+', too late'):L.r===6?cap1(NAME[b.b])+' was told '+BINN[b.side?L.R:L.L]:cap1(NAME[b.b])+' '+BINN[b.side?L.R:L.L];
/* the picture of a lesson: what it is about */
const about=(L,x,y,k=1)=>at(x,y,k,()=>L.food?at(0,2,.36,()=>item({b:'letter',x:zeros(),c:0},1)):icon(L.w.k==='xor'?BOTH:L.w.a,0,0,.95,L));
const mishapPic=(L,b,W=92,H=66,mark)=>pic(W,H,c=>{c.fillStyle=TINT[['p1','t1','t2','p1','t2','p2','t2'][L.r]];c.fillRect(0,0,W,H);c.fillStyle='#f3e6cf';c.fillRect(0,H*.78,W,H);const k=H/66;at(W*.66,H*.94,.46*k,()=>BIN[b.side?L.R:L.L](.8,0,L));at(W*.3,H*.62,.56*k,()=>item(b,1),-.25);if(mark){sh(el(13,13,12),0,0,1.8);about(L,13,13,.68)}ln(rr(1,1,W-2,H-2,5),2.2)});
const whyLine=(L,b)=>{const p=mk('div','why');p.append(mk('span','','He did it because of'),pic(30,30,()=>icon(b.why,15,15,1,L)),mk('span','',b.why===BIAS?'anything at all':''));if(b.why!==BIAS)p.lastChild.remove();return p};
/* after the row */
function result(){const R=s.res,L=R.L,end=nextUp(M);openCard(C=>{const T=s.eve?(R.right===R.n?'A perfect evening':R.right>=R.n*.74?'A good evening':'Nobody was hurt'):!R.pass?'Not yet!':R.right===R.n?'All right!':L.id==='h1'?'Four out of five!':'Good enough!';C.append(mk('h2','',T));
  if(R.pass)C.append(spoonsPic(R.sp));if(L.id==='h1')C.append(mk('p','','She ate your love letter. It was pink. To him, pink means food.'));else{C.append(mk('p','',`${R.right} of ${R.n} right`+(s.eve?', all by himself.':`, after ${R.used} example${R.used===1?'':'s'}.`)));if(s.rv)C.append(mk('p','',R.beat?(R.right===s.rv.right?`Sterling had ${s.rv.right} as well. He looks away.`:`Sterling had ${s.rv.right}. He says his gloves were wet.`):`Sterling had ${s.rv.right}. He bows.`))}
  if(R.pass&&!s.eve&&R.sp===2&&!s.cough&&L.id!=='h1')C.append(mk('p','',`The third spoon: ${R.par} examples or fewer.`));
  if(R.bl){const LL=s.eve?s.row.find(q=>q.b===R.bl.b&&q.x.every((v,i)=>i===SAME||v===R.bl.x[i]))?.L||L:L;if(LL.L){C.append(mishapPic(LL,R.bl,150,96));C.append(mk('p','',mishap(LL,R.bl)+'.'+(R.newBl?' That goes in the book.':'')));if(L.id!=='h1')C.append(whyLine(LL,R.bl))}}
  for(const d of R.dares||[])C.append(li(()=>star2(15,15,1),'A dare: '+DARE.find(q=>q.id===d).t));const nd=DRESS.findIndex((d,i)=>i&&d.a<=spoons(M)&&d.a>R.sp0);if(nd>0)C.append(li(()=>at(15,29,.11,()=>him({dress:nd})),'New coat of paint: '+DRESS[nd].n));
  const r=mk('div','row');if(!R.pass)r.append(btn('Show him three more',()=>{SND.tap();shutCard();more(s);cap()}));else{if(!s.eve&&L.id!=='h1'&&R.sp<3)r.append(btn('Once more',()=>{SND.tap();shutCard();start(L)},'go soft'));r.append(btn('Next',()=>{SND.tap();shutCard();onward(L)}))}C.append(r)});
 if(R.pass&&R.sp)for(let i=0;i<R.sp;i++)later.push({n:14+i*13,f:()=>SND.spoon(i)})}
const star2=(x,y,on)=>sh(star(x,y,13),on?1:0,0,2.2),li=(f,t)=>{const e=mk('div','li');e.append(pic(30,30,f),mk('span','',t));return e};
function onward(L){if(M.house){const n=nextUp(M);if(n)start(n);else{openCard(C=>{C.append(mk('h2','',HN[(M.hl.n-1)%6]),pic(150,150,()=>at(75,138,.55,()=>him({silver:1,mood:'proud'}))),mk('p','','is happy with Sterling. There is always another house.'));const r=mk('div','row');r.append(btn('Home',()=>{SND.tap();newHouse();goHome()},'go soft'),btn('Next house',()=>{SND.tap();newHouse();shutCard();start(nextUp(M))}));C.append(r)})}return}
 if(L.eve){const left=HELP.filter(p=>!has(M.parts,p));if(left.length&&L.r<3&&M.parts.filter(p=>has(HELP,p)).length<=L.r){gift(left.slice(0,2));return}house();return}const n=nextUp(M);if(!n){house();return}start(n)}
function newHouse(){M.hl={n:(M.hl?M.hl.n:0)+1,d:{}};M.hab=TR.map((_,i)=>i===BOTH?0:round((((M.seed>>>i)^(M.hl.n*37>>(i%4)))%5-2)*4)/10);save()}
function goHome(){M.house=0;M.hab=zeros();for(const L of LE){const q=M.les[L.id];if(q&&q.w)for(const t of L.T)M.hab[t]=clamp(M.hab[t]*.5+q.w[t]*.6,-1,1)}save();house()}
/* a spare part, one of two */
function gift(l){openCard(C=>{C.append(mk('h2','','Left in the box'));C.append(mk('p','','He has one spare socket. Take one.'));const G=mk('div','g g2');for(const id of l){const p=PARTS.find(q=>q.id===id),b=btn('',()=>{SND.fit();M.parts.push(id);M.free=id;save();shutCard();house()},'it');b.append(pic(80,70,()=>partPic(id,40,36,1.1)),mk('b','',p.n),mk('span','',p.t));G.append(b)}C.append(G)})}
/* the house: rooms, lessons, and three small books */
let sel=0;const doneL=L=>!!(M.les[L.id]||{}).d;
const roomPic=(r,W,H,open)=>pic(W,H,c=>{c.save();c.beginPath();c.rect(0,0,W,H);c.clip();const o=[w,h];wallMini(r,W,H);w=o[0];h=o[1];const L=LE.filter(l=>l.r===r&&l.L);if(open){at(W*.2,H-4,H/170,()=>BIN[L[1].L](0,0,L[1]));at(W*.8,H-4,H/170,()=>BIN[L[1].R](0,0,L[1]))}else{c.fillStyle='rgba(12,70,80,.55)';c.fillRect(0,0,W,H)}c.restore()});
function wallMini(r,W,H){const k=.42;g.save();g.scale(k,k);w=W/k;h=H/k;wall(r,h-22);g.fillStyle='#f3e6cf';g.fillRect(0,h-22,w,40);g.restore()}
function house(){const n=nextUp(M);if(M.house&&!n)newHouse();const nx=nextUp(M);sel=nx?nx.r:min(sel,6);const to=openTo(M);SND.page();openCard(C=>{if(M.house){otherHouse(C);return}C.append(mk('div','roof'));const G=mk('div','g g2 rooms');G.style.marginTop='0';for(const r of[6,2,5,3,4,0,1]){const Ls=LE.filter(l=>l.r===r&&!l.fin),op=to>=LE.indexOf(Ls[0]),sp=Ls.reduce((a,l)=>a+((M.les[l.id]||{}).sp||0),0),b=tapOn(mk('button','it'+(sel===r?' on':'')+(op?'':' no')),()=>{if(!op){SND.none();return}SND.tap();sel=r;card.re()});if(r===6)b.style.gridColumn='1/3';const W=r===6?250:172;b.append(pic2(roomPic(r,W,38,op)),mk('b','',ROOMS[r].n+(op?`  ${sp}/18`:'')));if(r===6&&op)b.lastChild.textContent=`${ROOMS[r].n}  ${sp}/15`;b.setAttribute('aria-label',ROOMS[r].n);G.append(b)}C.append(G);
  const S=mk('div','g g6');for(const L of LE.filter(l=>l.r===sel)){const i=LE.indexOf(L),op=i<=to,o=M.les[L.id]||{},b=tapOn(mk('button','it'+(nx===L?' next on':'')+(op?'':' no')),()=>{if(!op){SND.none();return}SND.tap();shutCard();start(L)});b.setAttribute('aria-label',L.eve?'Evening':L.fin?'The last one':'Lesson');b.append(pic(44,30,()=>{if(L.fin)at(22,30,.24,()=>BIN.door(0));else if(L.eve){sh('M27,4 A12,12 0 1,0 32,20 A10,10 0 0,1 27,4z',.45,1,2)}else at(22,15,1,()=>about(L,0,0))}),pic(44,18,()=>{if(!L.fin)for(let j=0;j<3;j++)spoon(11+j*11,9,.32,j<(o.sp||0))}));S.append(b)}C.append(S);
  const r=mk('div','row');for(const[f,t,a]of[[book,()=>{sh(rr(4,3,22,24,3),1,0,2.2);ln('M9,3 V27',2);say('!',18,16,15,{c:PAPER})},'Book of mistakes'],[ward,()=>at(15,30,.12,()=>him({dress:M.dress})),'Paint and parts'],[dareCard,()=>star2(15,15,1),'Dares']]){const b=tapOn(mk('button','it'),()=>{SND.page();f()});b.setAttribute('aria-label',a);b.append(pic(30,30,t),mk('span','tx',a));r.append(b)}C.append(r);
  if(M.fin){const q=mk('div','row');q.append(btn('Other houses',()=>{SND.tap();M.house=1;if(!M.hl)newHouse();save();shutCard();start(nextUp(M)||(newHouse(),nextUp(M)))},'go soft'));C.append(q)}
  if(nx)C.append((()=>{const q=mk('div','row');q.append(btn(nx.fin?'Answer the door':doneL(LE[0])?'Go on':'Begin',()=>{if(V.fit?V.fit.L===nx:s&&!s.eve&&s.L===nx&&(s.ph==='teach'||s.ph==='exam')){closeHome();return}SND.tap();shutCard();start(nx)}));return q})())},{al:1})}
const pic2=q=>{q.style.width='100%';q.style.height='auto';q.style.borderRadius='5px';return q};
function otherHouse(C){C.append(mk('h2','',HN[(M.hl.n-1)%6]),pic(130,120,()=>at(65,114,.45,()=>him({silver:1,mood:'ok'}))),mk('p','','Sterling is the pupil here. He has habits. And these people want other things.'));const S=mk('div','g g6');houseOf(M).forEach((L,i)=>{const b=mk('div','it'+(M.hl.d[L.id]?' on':''));b.append(pic(44,30,()=>icon(L.w.k==='xor'?BOTH:L.w.a,22,15,.95,L)),pic(44,18,()=>{for(let j=0;j<3;j++)spoon(11+j*11,9,.32,j<(M.hl.d[L.id]||0))}));S.append(b)});C.append(S);const r=mk('div','row');r.append(btn('Home to Tiffin',()=>{SND.tap();goHome()},'go soft'),btn('Go on',()=>{SND.tap();shutCard();start(nextUp(M))}));C.append(r)}
let page=0;const turn=(n,f)=>{const r=mk('div','row'),go=d=>()=>{page=(page+d+n)%n;SND.page();card.re()},a=btn('‹',go(-1),'go soft'),b=btn('›',go(1),'go soft');a.setAttribute('aria-label','Back a page');b.setAttribute('aria-label','Next page');if(n>1)r.append(a);r.append(btn('Close',()=>{SND.tap();house()}));if(n>1)r.append(b);return r};
const paged=(f,n)=>{page=0;openCard(C=>{f(C);C.append(turn(n))},{al:1,go:d=>{page=(page+d+n)%n;SND.page();card.re()}})};
function book(){const L=LE.filter(l=>!l.eve&&!l.fin),got=L.filter(l=>(M.les[l.id]||{}).bl).length;paged(C=>{C.append(mk('h2','','Not Like That'),mk('p','',`${got} of ${L.length} mistakes. One in every lesson.`));const G=mk('div','g g3');for(const l of L.slice(page*6,page*6+6)){const b=(M.les[l.id]||{}).bl,e=mk('div','it');if(b)e.append(pic2(mishapPic(l,b,92,66,1)),mk('span','',mishap(l,b)));else{e.className='it no';e.append(pic2(pic(92,66,()=>say('?',46,35,34))),mk('span','',ROOMS[l.r].n))}G.append(e)}C.append(G)},ceil6(L.length))}
const ceil6=n=>Math.ceil(n/6);
function ward(){openCard(C=>{const n=spoons(M);C.append(mk('h2','',`${n} spoons`));const G=mk('div','g g5');DRESS.forEach((d,i)=>{const ok=n>=d.a,b=tapOn(mk('button','it'+(M.dress===i?' on':'')+(ok?'':' no')),()=>{if(!ok){SND.none();return}SND.fit();M.dress=i;save();card.re()});b.setAttribute('aria-label',d.n);b.append(pic(52,66,()=>at(26,63,.26,()=>him({dress:i,parts:['pink'],off:!ok}))),mk('span','',ok?'':d.a+' spoons'));if(ok)b.lastChild.remove();G.append(b)});C.append(G);
  const H=HELP.filter(p=>has(M.parts,p));if(H.length){C.append(mk('p','','In his spare socket:'));const Q=mk('div','g g3');for(const id of H){const p=PARTS.find(q=>q.id===id),b=tapOn(mk('button','it'+(M.free===id?' on':'')),()=>{SND.fit();M.free=M.free===id?null:id;if(s&&s.h)s.h=helpOf(M);save();card.re()});b.append(pic(50,44,()=>partPic(id,25,22,.72)),mk('b','',p.n),mk('span','',p.t));Q.append(b)}C.append(Q)}C.append(turn(1))},{al:1})}
function dareCard(){paged(C=>{C.append(mk('h2','','Small dares'));for(const d of DARE.slice(page*5,page*5+5))C.append(li(()=>star2(15,15,M.dares[d.id]),d.t))},2)}
/* the strip at the top: who wants it, and what they said */
let capK='';function cap(f){if(!s&&!V.fit)return;const L=V.fit?V.fit.L:s.L,F=V.fit&&V.fit.id,mood=f||V.fam,k=[F,L.id,mood,s&&s.eve&&s.ph].join();if(k===capK)return;capK=k;const e=$('cap');e.replaceChildren();if(F){const p=PARTS.find(q=>q.id===F);e.append(pic(42,42,()=>partPic(F,21,21,.62)),mk('span','',p.n+'. '+p.t));return}const o=LE.find(l=>l.r===L.r&&l.eve);const who=s&&s.eve?o.f:L.f;e.append(pic(42,42,()=>at(21,23,.4,()=>person(FAM[who].id,mood==='ok'?null:mood))),mk('span','',s&&s.eve?o.q:L.gen?'Here they do it like THIS.':L.q))}
function drawBar(){$('home').replaceChildren(pic(32,32,()=>{sh('M4,16 L16,4 L28,16 V29 H4z',0,.25,2.6);sh('M1,17 L16,2 L31,17z',1,0,2.4);sh(rr(12,19,8,10,1),0,1,1.8)}));$('snd').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#0c4650" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#ff4b91"/>'+(muted?'<path d="M16 9.500l5 5M21 9.500l-5 5"/>':'<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>')+'</svg>';$('snd').setAttribute('aria-pressed',String(!muted))}
tapOn($('snd'),()=>{muted=!muted;if(AC){if(muted)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{})}else wake();drawBar();save();if(!muted)SND.tap()});
tapOn($('home'),()=>{if(card){if(card.al)closeHome();return}if(V.end&&V.end.k<90)return;house()});tapOn($('veil'),()=>{if(card&&card.al)closeHome()});
/* closing the house goes back to what was going on, or to the next lesson */
function closeHome(){SND.tap();shutCard();if(V.fit||s&&(s.ph==='teach'||s.ph==='exam'))return;const n=nextUp(M);if(n)start(n);else start(LE[1])}
/* ---------- the last one at the door. What he does is added up from what he was shown, and nothing else */
const WHAT=['Pink ones','Hats','Big ones','Hot ones','Smelly ones','Loud ones','Stripes','Sad ones','','',''],many=(n,a)=>n===0?'none':n===1?'one':String(n);
function startEnd(){V.end={k:0,t:0,q:verdict(M),x:[],in:0,door:0};V.room=0;$('say').hidden=false;line2('It is late. It is raining. Somebody is at the door.');SND.door()}
const line2=t=>{$('say').textContent=t;$('say').hidden=false;V.sayY=$('say').offsetTop};
function endTap(){const E=V.end;if(!E||E.t<.45||card)return;const n=E.q.l.length;if(E.k===ASK)return;E.k++;E.t=0;const k=E.k;SND.tap();if(k===1){line2('It is Sterling. His family sent him back in the rain.');E.door=1;SND.land()}else if(k===2)line2('Nobody has ever told Tiffin what to do about this. So he adds up what you showed him.');
 else if(k<3+n){const q=E.q.l[k-3];E.x.push(q);const a=q.y,b=q.n;line2(a+b===0?`${WHAT[q.t]}: you never showed him any.`:a===0?`${WHAT[q.t]}: you showed him ${b}. All of them were turned away.`:b===0?`${WHAT[q.t]}: you showed him ${a}. All of them were welcome.`:`${WHAT[q.t]}: ${a} you made welcome, ${b} you turned away.`);tin(300+k*40,.12);SND.give(q.v)}
 else if(k===3+n){if(E.q.yes){line2('It comes out as YES. He opens the door wide.');E.go=1;SND.life()}else{line2('It comes out as NO. He shuts the door, very politely.');E.go=-1;E.door=0;SND.land()}}
 else if(k===4+n){if(E.q.yes){line2('And he puts toast in his mouth. That was the first thing you ever taught him.');SND.alone();bits(Y.cx,Y.fl-120*Y.K,24)}else{line2('Then he stands behind it for a long time. The bell rings again. He looks at you.');SND.door()}}
 else if(k===5+n&&E.q.yes){finale(1)}else if(k===5+n){E.k=ASK;E.t=0;E.door=1;line2('You can always show him one more.')}}
const ASK=50;
function endSlide(side){const E=V.end;if(!E||E.k!==ASK)return;E.k=60;E.t=0;E.go=side?1:-1;if(side){SND.life();bits(Y.cx,Y.fl-120*Y.K,30);line2('Oh. Like THAT.')}else{E.door=0;SND.land();line2('All right. He will remember that, too.')}later.push({n:150,f:()=>finale(side)})}
function finale(inn){if(M.fin&&card)return;M.fin=inn?1:2;const o=M.les.end||(M.les.end={sp:0});o.d=1;save();SND.big();const E=V.end;if(E)E.k=95;$('say').hidden=true;let top=0;M.hab.forEach((v,i)=>{if(i!==BOTH&&i!==WHO&&abs(v)>abs(M.hab[top]))top=i});const bl=LE.filter(l=>(M.les[l.id]||{}).bl).length;
 openCard(C=>{C.append(mk('h2','','This is what you made'),pic(230,168,()=>{at(inn?72:115,162,.55,()=>him({parts:shown(),dress:M.dress,mood:inn?'proud':'ok',look:[.5,0]}));if(inn)at(164,162,.55,()=>him({silver:1,mood:'ok',look:[-.6,0],top:1}))}));
  for(const[t,n]of[[`examples you showed him`,M.shown],[`times you said: no, not like that`,M.nots],[`things he then did by himself`,M.alone],[`mistakes worth keeping`,bl]]){const e=mk('div','li');const b=mk('b','',String(n));b.style.cssText='min-width:52px;text-align:right;font-size:20px;color:#c41560';e.append(b,mk('span','',t));C.append(e)}
  const e=mk('div','why');e.append(mk('span','','And he will never quite get over'),pic(30,30,()=>icon(top,15,15,1)));C.append(e);C.append(mk('p','','Another house has written. They want a butler, and Sterling wants a teacher.'));
  const r=mk('div','row');r.append(btn('Stay here',()=>{SND.tap();V.end=null;shutCard();house()},'go soft'),btn('Teach Sterling',()=>{SND.tap();V.end=null;M.house=1;newHouse();shutCard();start(nextUp(M))}));C.append(r)})}
function drawEnd(){const E=V.end,K=Y.K,x=Y.cx;E.t+=1/60;room(0,1);const dx=x+Y.sw*.24,dk=1.75*min(K,Y.sw/360);E.o=(E.o||0)+((E.door?1:0)-(E.o||0))*.08;
 at(dx,Y.fl-8*K,dk,()=>{sh('M-46,0 V-104 Q0,-138 46,-104 V0z',0,1);sh('M-38,0 V-98 Q0,-126 38,-98 V0z',0,1);if(E.o>.02){inside('M-38,0 V-98 Q0,-126 38,-98 V0z',()=>{for(let i=0;i<16;i++){const a=(i*37)%76-38,b=((V.t*(calm?20:190)+i*53)%130)-125;ln(`M${a},${b} l-3,10`,1.4,'#8fbfc0')}if(E.go!==1){at(0,-1,.4,()=>him({t:V.t,silver:1,top:1,mood:'sadd',look:[-.6,.2]}))}})}const o=1-E.o;if(o>.02){g.save();g.translate(-38,0);g.scale(o,1);g.translate(38,0);sh('M-38,0 V-98 Q0,-126 38,-98 V0z',1,0);dot(26,-48,3.5);at(0,-74,.8,()=>sh(rr(-17,-22,34,36,4),0,.25));g.restore()}});
 if(E.go===1){E.in=min(1,E.in+.012);const p=E.in;at(dx-Y.sw*.06*p,Y.fl+4*K*p,.7*K*(1+.25*p),()=>him({t:V.t,silver:1,top:1,mood:p>.95?'ok':'sadd',look:[-1,0],walk:p<1&&!calm,mid:E.k>7||p>=1?()=>at(0,-157,.55,()=>item({b:'toast',x:[1,0,0,1,0,0,0,0,0,0,0],c:0},V.t)):null}))}
 const A=E.k===ASK,lean=A?(V.drag/90):E.go===1?.3:E.x.length?clamp(E.x.reduce((a,q)=>a+q.v,0)*.5,-1,1):0;V.lean+=(clamp(lean,-1,1)-V.lean)*.12;at(x-Y.sw*.23,Y.fl+4*K,K*.96,()=>him({t:V.t,lean:V.lean,parts:shown(),dress:M.dress,mood:E.go===1?'proud':A||E.go===-1&&E.k<60?'worry':'ok',look:A||E.k>=9&&E.go===-1?[0,.2]:[.9,0]}));
 if(E.x.length&&E.go==null){const W=Y.pw,H=Y.mh,y=Y.my;sh(rr(x-W/2,y,W,H,26),0,0);const ry=y+H-14;ln(`M${x-W/2+22},${ry} H${x+W/2-22} M${x},${ry-6} v12`,2.4);at(x-W/2+26,y+H*.5,.8,()=>{sh(BASE.letter.body,0,0,0,0);ln('M-6,-9 L7,9 M7,-9 L-6,9',4,TEAL)});at(x+W/2-26,y+H*.5,.8,()=>sh('M0,10 Q-15,-1 -9,-9 Q-3,-12 0,-5 Q3,-12 9,-9 Q15,-1 0,10z',1,0,2));E.x.forEach((q,i)=>{q.p=(q.p||0)+(q.v-(q.p||0))*.1;at(x+clamp(q.p*1.5,-1,1)*(W/2-64),y+17+(i%2)*(H-62>18?22:12),min(1,H/92),()=>{sh(el(0,0,16),i===E.x.length-1?.3:0,0,2);icon(q.t,0,0,.92)})});V.eb=(V.eb||0)+(E.x.reduce((a,q)=>a+q.v,0)-(V.eb||0))*.1;sh(el(x+clamp(V.eb/1.6,-1,1)*(W/2-40),ry,9),1,0,2.6)}
 if(A&&E.t>1.2&&!TC){const p=(E.t%2.2)/2.2;glove(x+(p<.2?0:sin((p-.2)/.8*TAU)*70),Y.fl-70*K,.6)}else if(E.k<90&&!A&&E.t>1.6)glove(x+Y.sw*.36,V.sayY-(Y.A<520?44:66),.5+.5*sin(E.t*5))}
/* ---------- saving */
function save(){if(!M)return;try{localStorage.setItem(KEY,JSON.stringify({v:1,mute:muted,m:M}))}catch(e){}}
function load(){try{const q=JSON.parse(localStorage.getItem(KEY));if(q&&q.v===1){muted=q.mute===true;return mend(q.m)}}catch(e){}return null}
/* ---------- starting a lesson. A new part comes first, with one good movement */
const later=[];
function start(L){V.end=null;$('say').hidden=true;V.tok={};V.tx=V.ty=null;V.fx=[];V.pops=[];V.bin=[0,0];V.bad=[0,0];V.drag=0;V.cheer=0;V.slots=[0,0,0];V.streak=0;V.room=L.r;V.fam='ok';V.moodT=0;V.alone=0;V.stamp=0;later.length=0;const p=M.house?null:newPart(M,L);if(p){V.fit={id:p,L,p:0,dx:0,t:0};s=null;cap();save();return}V.fit=null;s=begin(M,L);if(L.fin){startEnd();capK='';$('cap').replaceChildren(pic(42,42,()=>{sh('M27,6 A15,15 0 1,0 34,28 A13,13 0 0,1 27,6z',.45,1,2)}),mk('span','','The last one. Nobody knows the right answer.'));return}V.ball=0;save();cap()}
function fitted(){const F=V.fit;F.done=0;F.x0=Y.cx+(F.dx||0);SND.fit()}
/* ---------- what the rules tell the page */
function events(){for(const e of s.ev.splice(0)){const bx=e.side!=null?binX(e.side):0,by=Y.fl-80*Y.kb;switch(e.k){
 case'give':{V.gone=0;SND.give(s.ph==='final'?0:lean(s));V.ball*=.3;break}case'back':SND.back();break;case'state':SND.click();break;
 case'taught':V.gone=1;SND.show();if(e.not){V.stamp=1;SND.not();V.mood='shock';V.moodT=.5}else if(e.dull){SND.dull();pop('He knew that.',Y.cx,Y.fl-12*Y.K,16)}if(s.L.T.some(t=>s.M.n[t]===2&&e.dull))SND.rust();if(!e.ok)face_('shock');break;
 case'alone':V.gone=1;if(e.ok){V.alone++;SND.alone();pop(V.alone===1?'He did it himself!':'By himself!',Y.cx,Y.fl-12*Y.K,V.alone===1?22:17,PINK_);if(V.alone===1)bits(Y.cx,Y.fl-190*Y.K,16)}else{SND.show()}break;
 case'landed':if(s.cur===e.it)V.gone=0;V.bin[e.side]=1;SND.land(e.ok&&!e.exam);if(!e.ok&&!e.exam&&e.it.by==='him'){V.bad[e.side]=1;SND.bad();pop('Oh dear.',bx,by-40)}else if(!e.exam)bits(bx,by,5,.6);if(e.exam&&e.ok)bits(bx,by,4+min(8,V.streak),.7);if(e.exam&&!e.ok){V.bad[e.side]=1;SND.bad();face_('shock');bits(bx,by,3,.5)}break;
 case'did':V.gone=1;V.mark=1;if(e.ok){V.streak++;SND.good(V.streak);if(e.nw)pop('Never seen one before!',Y.cx,Y.fl-12*Y.K,16,PINK_)}else V.streak=0;break;case'come':V.gone=0;SND.click();if(s.eve){V.tok={};V.tx=V.ty=null;cap()}V.ball*=.3;break;
 case'bell':SND.bell();V.cheer=1;cap();break;case'ahem':SND.ahem();pop('Ahem!',Y.cx,Y.fl-12*Y.K,24,PINK_);V.duck=1;break;case'blot':SND.show();break;
 case'done':{const R=s.res;R.sp0=spoons(M)-(R.L.gen?0:max(0,R.sp-(R.was||0)));save();V.cheer=1.6;if(R.right===R.n){SND.big();bits(Y.cx,Y.fl-150*Y.K,46,1.3);face_('ok')}else if(R.pass)SND.alone();const me=s;later.push({n:R.right===R.n?72:46,f:()=>{if(s===me&&s.ph==='done')result()}});break}}}}
const face_=m=>{V.fam=m;V.famT=1.2;cap()};
/* ---------- touch: tap, hold and sideways. A stroke up or down is never ours */
let TC=null,asleep=false;const near=(x,y,a,b,r)=>hypot(x-a,y-b)<r;
function down(e){if(TC||e.button>0||card)return;wake();if(asleep){asleep=false;V.hint=0;TC={pid:e.pointerId,k:'woke',x:e.clientX/Z,y:e.clientY/Z,dx:0,at:performance.now()};return}const x=e.clientX/Z,y=e.clientY/Z;TC={pid:e.pointerId,x,y,dx:0,at:performance.now(),k:'any'};V.hint=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(V.fit){const F=V.fit;if(F.done!=null)return;TC.k='fit';const p=PARTS.find(q=>q.id===F.id);if(p.how==='tap'&&near(x,y,Y.cx,slotY(),max(90,Y.hh)))TC.press=1;if(p.how==='tap'&&F.id==='pink')fitted();return}if(!s||V.end)return;
 if(s.ph==='teach'){if(y>Y.hy-8){const i=round((x-Y.cx)/((Y.sw-14)/4)+1.5);if(i>=0&&i<3&&s.hand[i]&&s.pips>0){TC.k='give';s.hold=1;if(!give(s,i))TC.k='any'}else if(i===3){TC.k='bell';V.press=3}}s.hold=1}}
function move(e){if(!TC||e.pointerId!==TC.pid)return;const dx=e.clientX/Z-TC.x,dy=e.clientY/Z-TC.y;if(performance.now()-TC.at<250&&abs(dy)>=8&&abs(dy)>abs(dx)){drop();return}TC.dx=dx;if(TC.k==='woke')return;if(TC.k==='fit'){const F=V.fit;if(F&&F.done==null&&PARTS.find(q=>q.id===F.id).how==='slide'){F.dx=clamp(dx,-88,88);if(abs(F.dx)>70){TC.k='spent';fitted()}}return}
 if(V.end){if(V.end.k===ASK){V.drag=clamp(dx,-110,110)}return}
 if(TC.k==='bell'){if(abs(dx)>30){TC.k='any';V.press=0}return}if(s&&s.ph==='teach'&&s.cur&&!s.cur.go&&TC.k!=='spent'){V.drag=clamp(dx,-120,120);if(abs(dx)>96)show(dx>0?1:0)}}
function show(side){TC&&(TC.k='spent');V.drag=0;if(s.pips<=0){SND.none();return}teach(s,side)}
function up(e){if(!TC||e.pointerId!==TC.pid)return;const q=TC,stroke=abs(e.clientY/Z-q.y)>18&&abs(e.clientY/Z-q.y)>abs(q.dx);TC=null;V.press=0;if(s)s.hold=0;V.drag=0;if(q.k==='woke'||q.k==='spent')return;
 if(q.k==='fit'){const F=V.fit;if(F&&F.done==null){const p=PARTS.find(a=>a.id===F.id);if(p.how==='tap'&&q.press&&!stroke)fitted();else if(!stroke)V.hint=2;F.dx=0;F.p=0}return}
 if(V.end){if(V.end.k===ASK){if(abs(q.dx)>36&&!stroke)endSlide(q.dx>0?1:0)}else if(!stroke)endTap();return}if(!s)return;if(stroke){if(q.k==='give')back(s);return}
 if(s.ph==='exam'){if(ahem(s))events();return}if(s.ph!=='teach')return;
 if(s.cur&&!s.cur.go&&abs(q.dx)>34){show(q.dx>0?1:0);return}if(q.k==='give')return;if(q.k==='bell'){if(!ring(s))SND.none();return}
 if(s.h.blink&&!s.M.off.length)for(const p of V.toks||[])if(p.t!==BIAS&&near(q.x,q.y,p.x,p.y,24)){blot(s,p.t);return}
 if(s.cur&&!s.cur.go){for(const d of[0,1])if(abs(q.x-binX(d))<56*Y.kb&&q.y>Y.fl-190*Y.kb&&q.y<Y.hy){show(d);return}if(abs(q.x-Y.cx)<80*Y.K&&q.y>Y.fl-260*Y.K&&q.y<Y.hy)nod(s)}}
/* the finger was taken away by the feed: whatever the press began is taken back, and nothing is lost */
function drop(){if(!TC)return;const q=TC;TC=null;V.press=0;V.drag=0;if(V.fit){if(V.fit.done!=null&&V.fit.done<.35)V.fit.done=null;if(V.fit.done==null){V.fit.dx=0;V.fit.p=0}}if(s){s.hold=0;if(q.k==='give'&&s.cur&&!s.cur.go)back(s)}}
cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',e=>{if(TC&&e.pointerId===TC.pid)drop()});window.addEventListener('blur',drop);cv.addEventListener('contextmenu',e=>e.preventDefault());
let sl=null;$('card').addEventListener('pointerdown',e=>{sl={x:e.clientX,y:e.clientY}});$('card').addEventListener('pointerup',e=>{if(sl&&card&&card.go&&abs(e.clientX-sl.x)>50&&abs(e.clientY-sl.y)<40)card.go(e.clientX<sl.x?1:-1);sl=null});$('card').addEventListener('pointercancel',()=>{sl=null});
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const k=e.key;if(card){if(k==='Escape'&&card.al)closeHome();else if(card.go&&(k==='ArrowLeft'||k==='ArrowRight'))card.go(k==='ArrowRight'?1:-1);return}if(!has(['1','2','3','ArrowLeft','ArrowRight','Enter',' '],k)||e.target.tagName==='BUTTON')return;wake();e.preventDefault();V.hint=0;if(asleep){asleep=false;return}const sd=k==='ArrowRight'?1:k==='ArrowLeft'?0:-1;if(V.fit){if(V.fit.done==null)fitted();return}if(V.end){if(V.end.k===ASK){if(sd>=0)endSlide(sd)}else endTap();return}if(!s)return;if(s.ph==='exam'){ahem(s);return}if(s.ph!=='teach')return;if(sd>=0){if(s.pips>0)teach(s,sd)}else if(k==='Enter')ring(s);else if(k===' ')nod(s);else if(s.pips>0)give(s,+k-1)});
/* ---------- a drawn hand shows each new move once, when it is needed */
function glove(x,y,press){at(x,y,1.35-(press?.1:0),()=>{if(press){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,12+press*7,0,TAU);g.stroke()}g.rotate(-.35);sh('M-4,0 Q-4,-4 0,-4 Q4,-4 4,0 V14 L15,17 Q20,19 19.500,26 L17,39 H-1 L-11,23.500 Q-13,19 -8.500,18.500 L-4,22z',0,0,3);sh('M-2,39 H18 V45 H-2z',1,0,2.6)})}
function hint(dt){if(card||TC||V.end&&V.end.k<90)return;V.hint=(V.hint||0)+dt;const T=M.tut,t=V.hint;const slide=(x,y,d)=>{const p=((t-1.6)%1.9)/1.9;glove(x+(p<.2?0:p<.75?(p-.2)/.55*d:d),y,p<.85?.6:0)},tap=(x,y)=>{const p=(t%1.3)/1.3;glove(x,y+(p<.3?14*(1-p/.3):0),p>.3&&p<.65?1:0)};
 if(asleep){tap(Y.cx,Y.fl-60*Y.K);return}if(V.fit){if(V.fit.done!=null||t<1.4)return;const how=PARTS.find(q=>q.id===V.fit.id).how,x=Y.cx+6,y=slotY()+4;if(how==='tap')tap(x,y);else if(how==='hold')glove(x,y,.5+.5*sin(t*9));else slide(x,y,80);return}
 if(!s||s.ph!=='teach')return;const c=s.cur;if(c&&!c.go&&s.pips>0){const first=s.L.id==='h1'||!(T&2),d=place(s.L,c)?1:-1;if(s.L.tm){if(!(T&8)&&t>1.2&&d>0)slide(Y.cx+10,Y.fl-70*Y.K,84);return}if(first&&t>(s.L.id==='h1'?1.6:1.9)&&!sure(s))slide(Y.cx+10,Y.fl-70*Y.K,84*d);return}
 if(!c&&s.L.id!=='h1'&&s.pips>0&&!s.used&&!(T&4)&&t>1.5){tap(slotX(1)+6,slotY()+6);return}if((s.pips<=0||s.L.id==='h1'&&s.used&&!s.script.length)&&!c&&t>1.3)tap(slotX(3)+6,slotY()+6)}
/* ---------- the loop. After being away nothing moves until they touch it */
const DT=1/60;let last=0,acc=0,slowN=0,raf=0,speed=1,tick=0;
function once(){tick++;V.t+=DT;music();for(let i=later.length;i--;)if(--later[i].n<=0){const f=later.splice(i,1)[0].f;f()}for(const d of[0,1]){V.bin[d]=max(0,V.bin[d]-DT*2.6);V.bad[d]=max(0,V.bad[d]-DT*2)}V.moodT=max(0,V.moodT-DT);V.cheer=max(0,V.cheer-DT);V.mark=max(0,(V.mark||0)-DT*3);V.duck=max(0,(V.duck||0)-DT*2);if(V.famT>0&&(V.famT-=DT)<=0){V.fam='ok';cap()}
 if(card||asleep)return;if(V.end&&!calm)SND.rain();if(V.fit){const F=V.fit;F.t+=DT;if(F.done!=null){const o=F.done;F.done+=DT;if(o<.35&&F.done>=.35){M.parts.push(F.id);save();SND.life();bits(Y.cx,Y.fl-190*Y.K,20)}if(F.done>1.15){V.fit=null;s=begin(M,F.L);V.ball=0;V.hint=0;cap();save()}}else if(TC&&TC.k==='fit'&&PARTS.find(q=>q.id===F.id).how==='hold'){F.p=(F.p||0)+DT/.8;SND.wind(F.p);if(F.p>=1){TC.k='spent';fitted()}}else F.p=max(0,(F.p||0)-DT*2);return}
 if(!s||V.end)return;if(s.ph==='teach'||s.ph==='exam'){const u=s.used,c=s.cur;step(s,DT);if(s.M){const v=s.cur?(s.cur.go&&V.gone?V.ball:feel(s.M,s.L,xOf(s,s.cur))):0;V.ball+=(v-V.ball)*.14}events();if(s.used>=1&&s.L.id==='h2')M.tut|=6;if(s.used>=2&&s.L.tm)M.tut|=8}}
function view(dt){g=G2;g.setTransform(dpr,0,0,dpr,0,0);if(V.end){drawEnd()}else{room(V.room,s&&s.eve);if(V.fit)fitScene();else if(s){stage();if(s.M&&(s.eve||s.L.id!=='h1'||s.used))mindAt();if(s.ph==='teach')handRow();else tally()}}fx(dt);if(!card)hint(dt)}
function frame(n){raf=requestAnimationFrame(frame);if(Page.innerWidth!==IW||Page.innerHeight!==IH){SPR.clear();size()}const d=min(.05,(n-last)/1000||0);last=n;if(d>.03){if(++slowN>90&&quality>1){quality=quality>1.5?1.5:1;slowN=0;SPR.clear();size()}}else if(slowN>0)slowN-=.5;acc+=d*speed;let k=0;while(acc>=DT&&k<4*speed){acc-=DT;k++;once()}if(acc>DT)acc=0;view(d)}
function pause(){if(stopped)return;drop();asleep=!card&&(!!V.end||!!s&&(s.ph==='exam'||s.ph==='teach'));save();stopped=true;cancelAnimationFrame(raf);if(AC)AC.suspend().catch(()=>{})}
function resume(){if(!stopped)return;stopped=false;last=performance.now();acc=0;if(AC&&!muted)AC.resume().catch(()=>{});raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',save);window.addEventListener('resize',()=>{SPR.clear();size();view(0)});
function open_(){M=load()||fresh((Math.random()*4294967295)>>>0);size();drawBar();const n=nextUp(M);if(n)start(n);else if(M.house){newHouse();start(nextUp(M))}else{start(LE[1]);house()}raf=requestAnimationFrame(frame)}
open_();

/* own.js */
// No, Not Like That: what the feed needs to know (see shared/page.js). Written by hand: bring.mjs only makes sure the names in own.json's "uses" are still in the game.
Page.own({
 save,
 button:'#snd',
 muted:()=>muted,
 still:()=>true, // nothing in the game goes up or down, so a flick anywhere changes games at any moment
 rest:()=>card?100:0,
 tell:()=>`They are teaching ${M.house?'Sterling, a silver butler, in another house':'Tiffin, a tin butler'}, in ${ROOMS[V.room].n}. ${M.shown} examples shown so far, ${spoons(M)} spoons.`
});

})();
