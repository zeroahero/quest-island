/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM  the rules: paint, eyes and jobs. No page in here, all chance is seeded, runs in Node */
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,NB=12;
/* twelve slices of the rainbow, and what an eye makes of each */
const EYE=(()=>{const g=(x,m,a,b)=>Math.exp(-.5*((x-m)/(x<m?a:b))**2),X=[[],[],[]],sum=[0,0,0];
 for(let i=0;i<NB;i++){const w=[0,0,0];for(let k=-27;k<=27;k++){const l=400+i*300/11+k,h=1-Math.abs(k)/27.3;w[0]+=h*(1.056*g(l,599.8,37.9,31)+.362*g(l,442,16,26.7)-.065*g(l,501.1,20.4,26.2));w[1]+=h*(.821*g(l,568.8,46.9,40.5)+.286*g(l,530.9,16.3,31.1));w[2]+=h*(1.217*g(l,437,11.8,36)+.681*g(l,459,26,13.8))}for(let j=0;j<3;j++){X[j][i]=w[j];sum[j]+=w[j]}}
 const wh=[.9505,1,1.089],M=[[3.2406,-1.5372,-.4986],[-.9689,1.8758,.0415],[.0557,-.204,1.057]];
 return M.map(r=>Array.from({length:NB},(_,i)=>r.reduce((s,m,j)=>s+m*X[j][i]/sum[j]*wh[j],0)))})();
/* the pots. r: how much of each slice it throws back. k: how strong it is. flow: how fast it pours. Their place in this list is saved: only add at the end */
const POTS=[
 {id:'poppy',n:'Poppy',k:1,r:[.05,.05,.05,.04,.04,.05,.09,.42,.76,.84,.86,.87]},
 {id:'sun',n:'Sunday',k:.9,r:[.05,.05,.07,.17,.55,.82,.88,.9,.91,.92,.92,.92]},
 {id:'sea',n:'Low Tide',k:1,r:[.46,.6,.64,.48,.27,.15,.085,.065,.065,.085,.16,.3]},
 {id:'chalk',n:'Chalk',k:2.2,r:[.93,.95,.95,.95,.95,.95,.95,.95,.95,.95,.95,.95]},
 {id:'rust',n:'Old Gate',k:1,r:[.05,.05,.06,.07,.09,.13,.22,.34,.42,.46,.48,.5]},
 {id:'soot',n:'Chimney',k:1.7,r:[.035,.034,.033,.032,.031,.03,.03,.03,.03,.03,.03,.03]},
 {id:'rose',n:'Fluster',k:1.4,r:[.5,.52,.5,.3,.14,.1,.14,.5,.82,.88,.9,.9]},
 {id:'king',n:'Kingfisher',k:1.6,r:[.2,.32,.5,.62,.55,.34,.13,.05,.035,.035,.04,.06]},
 {id:'moss',n:'Moss',k:1,r:[.05,.06,.08,.13,.25,.33,.27,.18,.14,.13,.15,.25]},
 {id:'honey',n:'Honey',k:.6,flow:.45,r:[.05,.05,.06,.1,.25,.48,.68,.8,.85,.87,.88,.88]},
 {id:'fog',n:'Fog',k:1.4,r:[.36,.38,.4,.4,.39,.38,.37,.36,.36,.36,.36,.36]},
 {id:'plum',n:'Plum',k:1,creep:1,r:[.3,.36,.34,.18,.08,.05,.05,.08,.16,.24,.32,.4]},
 {id:'glit',n:'Trouble',k:.12,glit:1,r:[.8,.82,.84,.86,.88,.9,.9,.9,.9,.9,.9,.9]},
 {id:'moon',n:'Moonmilk',k:1.6,dry:1,r:[.8,.84,.86,.8,.72,.68,.68,.72,.76,.78,.8,.82]}];
const PI=Object.fromEntries(POTS.map((p,i)=>[p.id,i]));
/* real paint: what is swallowed over what is scattered, slice by slice */
for(const p of POTS)p.ks=p.r.map(r=>(1-r)*(1-r)/(2*r));
const CAP=24;
const lin2=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
const mixLin=c=>{let W=0;for(let p=0;p<c.length;p++)if(c[p])W+=c[p]*POTS[p].k;if(!W)return null;const o=[0,0,0];for(let i=0;i<NB;i++){let q=0;for(let p=0;p<c.length;p++)if(c[p])q+=c[p]*POTS[p].k*POTS[p].ks[i];q/=W;const r=1+q-Math.sqrt(q*q+2*q);for(let j=0;j<3;j++)o[j]+=EYE[j][i]*r}return o.map(v=>clamp(v,0,1))};
const labOf=([r,g,b])=>{const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const linOf=([L,a,b])=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>clamp(v,0,1))};
/* light to dark, and warm to cold: the two needles on the bowl */
const warmOf=l=>l[1]*.57+l[2]*.82;
const far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
/* the true number: 100 is the same to any eye, and 2 hundredths is about the smallest step an eye can see */
const score=d=>clamp(100-250*d,0,100);

const newBowl=()=>({c:POTS.map(()=>0),t:0,u:0,n:0,g:0});
/* a drop, or a little of a pour, falls in */
const addTo=(b,p,amt,r)=>{const P=POTS[p],W0=b.c.reduce((s,v,i)=>s+v*POTS[i].k,0),alone=b.t>0&&b.c.every((v,i)=>i===p||v<1e-6);
 if(b.t+amt>CAP){const f=(CAP-amt)/b.t;for(let i=0;i<b.c.length;i++)b.c[i]*=f;b.t=CAP-amt;b.g=Math.round(b.g*f)}
 b.c[p]+=amt;b.t+=amt;b.n+=amt;if(P.glit)b.g+=amt>=1?1+Math.floor(r()*3):r()<amt*2?1:0;
 if(b.t>amt+1e-6&&!alone)b.u=clamp(b.u+1.6*amt*P.k/(W0+amt*P.k),0,1);return b};
/* d: how far the stick went, in bowls */
const stirIt=(b,d)=>{b.u*=Math.exp(-d/2.7);if(b.u<.025)b.u=0};
const lin=b=>mixLin(b.c);
/* paint dries darker. Moonmilk dries lighter */
const dried=(l,c)=>{const t=c.reduce((s,v,i)=>s+v*POTS[i].k,0)||1,m=c.reduce((s,v,i)=>s+(POTS[i].dry?v*POTS[i].k:0),0)/t;return[clamp(l[0]-.085+m*.19,0,1),l[1]*.96,l[2]*.96]};
const labBowl=(b,dry)=>{const l=labOf(lin(b));return dry?dried(l,b.c):l};

/* what went wrong, in the one word that helps most */
const WRONG=['light','dark','warm','cold','grey','loud','green','pink'];
const wrong=(got,want)=>{const dL=got[0]-want[0],cg=Math.hypot(got[1],got[2]),cw=Math.hypot(want[1],want[2]),dW=warmOf(got)-warmOf(want),dC=cg-cw,dG=(-got[1]*.82+got[2]*.57)-(-want[1]*.82+want[2]*.57);
 const v=[[dL,'light'],[-dL,'dark'],[dW*1.05,'warm'],[-dW*1.05,'cold'],[-dC,'grey'],[dC*.9,'loud'],[dG,'green'],[-dG,'pink']];v.sort((p,q)=>q[0]-p[0]);return v[0][1]};
/* which single drop, more of or less of, would have brought it nearest */
const advice=(b,want,pots,dry)=>{let best=null,d0=far(labBowl(b,dry),want);for(const p of pots)for(const s of [1,-1]){if(b.c[p]+s<0||b.t+s<=0)continue;const c=b.c.slice();c[p]+=s;const l=labOf(mixLin(c)),d=far(dry?dried(l,c):l,want);if(d<d0-.008&&(!best||d<best.d))best={p,s,d}}return best};

/* A job. mix: the paint that was on it yesterday, pot by pot. pots: what stands on the table. tw: what is odd about it
   near: it stands beside a loud colour · lamp: your side is lit by a lamp · dry: paint dries darker · low: [pot, drops left] · mem: seen once, then from memory · parts: several in a row
   pair: must differ from the first by just enough · glit: that many grains · rival: another firm mixes too · free: anything you like */
const J=(id,n,who,say,mix,pots,x)=>({id,n,who,say,mix,pots:pots.split(' '),...x});
const NIGHTS=[
{id:'plot',n:'The Vegetable Plot',jobs:[
 J('berry','strawberry','snail','Morning needs a strawberry.',{poppy:1},'poppy'),
 J('sun','sun','hen','Something to get up for, please.',{sun:3,poppy:1},'sun poppy'),
 J('leaf','rhubarb leaf','snail','I live under this. Leaf colour.',{sun:3,sea:1},'sun sea'),
 J('beet','beetroot','toad','A beetroot. A proud one.',{rose:3,sea:1},'rose sea sun'),
 J('can','watering can','hen','It was this. It was always this.',{sea:2,chalk:1,sun:1},'sea chalk sun',{dare:'few'}),
 J('shed','shed','toad','My shed. You choose. I trust you.',null,'sun sea poppy chalk',{free:1}),
 J('sky','sky','snail','And above it all, early sky.',{chalk:3,sea:1},'chalk sea poppy sun')]},
{id:'street','n':'Crooked Street',jobs:[
 J('dog','dog','dog','I am a brown dog. Look at me.',{rust:3,sun:1},'rust sun sea'),
 J('door','front door','toad','A door people knock on twice.',{sea:3,sun:2,chalk:1},'sea sun chalk rust'),
 J('roof','roof','cat','I sit on it. It must suit me.',{poppy:3,soot:1},'poppy soot chalk',{dare:'few'}),
 J('win','lit windows','moth','The colour of somebody at home.',{sun:4,chalk:3,poppy:1},'sun chalk poppy sea',{tw:'near',by:{sea:3,soot:1}}),
 J('tiger1','big scarf','tiger','I am a tiger. I have opinions.',{poppy:2,sun:3,chalk:1},'poppy sun chalk soot rust'),
 J('bin','dustbin','cat','Grey. But a grey with a past.',{soot:1,chalk:5,rust:1},'soot chalk rust sea',{tw:'low',low:['chalk',6]}),
 J('wall','house wall','dog','You live here too now. You pick.',null,'chalk poppy sun rust sea',{free:1})]},
{id:'zoo',n:'The Tiger’s Garden',jobs:[
 J('coat','tiger','tiger','Orange is a word. I am more.',{sun:5,poppy:2,rust:1},'sun poppy rust chalk sea'),
 J('stripe','tiger’s stripes','tiger','Not black. NEARLY black.',{soot:2,rust:3},'soot rust sea poppy',{dare:'ninety'}),
 J('flam','flamingo','flam','I am what I ate. Shrimps, mostly.',{rose:1,chalk:3},'rose chalk poppy sun'),
 J('bush','hedge','toad','Dark, with secrets.',{moss:3,sea:1},'moss sea sun soot',{tw:'near',by:{rose:2,chalk:2}}),
 J('eleph','elephant','eleph','I remember exactly what I was.',{chalk:5,soot:1,sea:1},'chalk soot sea rose rust',{tw:'mem'}),
 J('cushion','cushion','cat','For a queen. For me.',{rose:2,sea:2},'rose sea chalk soot',{tw:'low',low:['rose',3]}),
 J('ball','ball','eleph','It is for playing. Go on.',null,'rose sun king chalk poppy',{free:1}),
 J('dusk','evening','tiger','The hour when I look my best.',{rose:2,sun:1,chalk:5},'rose sun chalk sea poppy',{tw:'lamp'})]},
{id:'quay',n:'Low Tide Quay',jobs:[
 J('boat','boat','heron','She was a red that had seen rain.',{poppy:3,rust:1,chalk:1},'poppy rust chalk soot sun',{tw:'dry'}),
 J('water','sea','whale','Deeper. I have to live in it.',{king:1,sea:2},'king sea chalk sun',{dare:'nodab'}),
 J('light','lighthouse top','moth','Seen from far away. By me.',{poppy:4,rose:1},'poppy rose sun chalk soot',{tw:'lamp'}),
 J('whale','whale','whale','Is there a colour for large?',{sea:2,soot:1,chalk:5},'sea soot chalk king moss',{tw:'dry'}),
 J('net','fishing floats','heron','Three floats, dark to light.',null,'poppy sun chalk rust',{tw:'grad',parts:[{poppy:3},{poppy:2,sun:3},{sun:3,chalk:2}]}),
 J('hut','net hut','cat','Surprise me. I will pretend.',null,'king poppy sun chalk soot rust',{free:1}),
 J('sand','sand','heron','Sand, just after the sea let go.',{rust:1,chalk:5,sun:1},'rust chalk sun sea honey',{tw:'mem'})]},
{id:'orch',n:'The Twins’ Orchard',jobs:[
 J('apple','apples','foxes','One each. Alike, but NOT the same.',{poppy:4,sun:2},'poppy sun chalk soot',{tw:'pair',gap:.07}),
 J('pear','pear','bear','I shall poach it. Gently.',{sun:4,moss:1,chalk:1},'sun moss chalk rust sea',{tw:'near',by:{poppy:3}}),
 J('jar','honey jar','bear','Slow colour. It can’t be hurried.',{honey:4,rust:1},'honey rust sun chalk'),
 J('trunk','trees','moth','I have to hide on this.',{rust:2,soot:1,chalk:4},'rust soot chalk moss',{tw:'lamp'}),
 J('coats','fox coats','foxes','Only Mother can tell us apart.',{rust:2,poppy:1,sun:2},'rust poppy sun chalk soot',{tw:'pair',gap:.05}),
 J('barrow','wheelbarrow','bear','Whatever is left in the tins.',null,'honey plum king moss chalk poppy',{free:1}),
 J('hill','hill','snail','I crossed it once. It took a year.',{moss:2,sun:2,chalk:3},'moss sun chalk sea fog',{tw:'rival'}),
 J('moon','moon','moth','You know how it looks. Don’t you?',{moon:4,honey:2},'moon honey sea chalk soot',{tw:'mem'})]},
{id:'fair',n:'The Fair, Closed',jobs:[
 J('tent','tent stripes','hen','Stripes a child can hear.',{rose:3,poppy:2},'rose poppy sun chalk plum',{tw:'rival'}),
 J('horse','wooden horse','eleph','It should look fast, standing still.',{king:1,chalk:6},'king chalk sun rose',{tw:'glit',glit:4,add:'glit'}),
 J('floss','candyfloss','flam','A relative of mine.',{rose:1,plum:1,chalk:8},'rose plum chalk poppy',{tw:'near',by:{king:2,moss:1}}),
 J('ball2','balloons','dog','Three. I will chase them all.',null,'plum rose chalk sea',{tw:'grad',parts:[{plum:3,rose:1},{plum:1,rose:2,chalk:2},{rose:1,chalk:4}]}),
 J('star','star on top','moth','Bright. BRIGHTER. Lovely.',{sun:4,honey:2,chalk:1},'sun honey chalk rust',{tw:'glit',glit:6,add:'glit'}),
 J('booth','ticket booth','toad','No one is looking. Go wild.',null,'king plum rose sun poppy chalk',{free:1}),
 J('fish','goldfish','cat','I am only asking for a friend.',{poppy:2,sun:3,honey:2},'poppy sun honey chalk rust',{tw:'low',low:['sun',3]}),
 J('night','night','hen','The last bit of night. Then bed.',{sea:3,plum:2,soot:1},'sea plum soot king chalk',{tw:'dry'})]},
{id:'peak',n:'The Top of the World',jobs:[
 J('lights','northern lights','whale','I came up just to see this.',null,'king sun plum chalk rose',{tw:'grad',parts:[{king:1,sun:3,chalk:2},{king:1,chalk:4},{plum:2,chalk:4,rose:1}]}),
 J('goat','goat','goat','White is not one colour. Baa.',{chalk:5,moon:3,honey:3},'chalk moon honey fog rust',{tw:'near',by:{sea:3,chalk:1}}),
 J('hut2','cabin','bear','Warm. Seen from outside, cold.',{rust:3,poppy:2,soot:1},'rust poppy soot sun chalk',{tw:'lamp'}),
 J('lake','lake','heron','It remembers the sky, badly.',{king:1,fog:4,chalk:2},'king fog chalk sea moss',{tw:'mem'}),
 J('pines','pines','snail','Older than green.',{moss:4,king:1,soot:1},'moss king soot sun sea',{tw:'rival'}),
 J('flag','flag','goat','We never agreed on a colour.',null,'poppy sun king plum chalk rose',{free:1}),
 J('snow','snow in shadow','tiger','Blue, they say. I say: look again.',{chalk:5,plum:1,sea:1},'chalk plum sea fog moon',{tw:'dry'}),
 J('rock','mountain','tiger','Last one. Make it stay.',{fog:4,plum:2,rust:1},'fog plum rust chalk moon soot',{tw:'rival'})]},
{id:'dawn',n:'The Last Morning',last:1,jobs:[
 J('d1','top of the sky','moth','The night goes up here.',{sea:3,plum:2,chalk:1},'sea plum chalk king soot rose'),
 J('d2','high sky','whale','Now lighter. Don’t rush it.',{plum:2,sea:2,chalk:6},'plum sea chalk rose king fog'),
 J('d3','middle of the sky','flam','Here comes my part.',{rose:3,chalk:5,plum:1},'rose chalk plum sun poppy moon',{tw:'mem'}),
 J('d4','low sky','tiger','I admit it. This is orange.',{sun:4,rose:1,poppy:1,chalk:1},'sun rose chalk poppy honey rust',{tw:'dry'}),
 J('d5','edge of the world','snail','Nearly. Nearly.',{sun:4,chalk:6,honey:2},'sun chalk honey rose poppy moon',{tw:'rival'}),
 J('d6','sun','boss','You do this one. I’ll hold the ladder.',{sun:4,honey:2,poppy:1},'sun honey poppy chalk rose rust',{tw:'glit',glit:5,add:'glit'})]}];
const SEASONS=[{id:'spring',n:'Spring',of:'orch',seed:11},{id:'summer',n:'High Summer',of:'quay',seed:22},{id:'autumn',n:'Autumn',of:'street',seed:33},{id:'winter',n:'Deep Winter',of:'peak',seed:44}];
const vec=m=>{const c=POTS.map(()=>0);for(const k in m)c[PI[k]]=m[k];return c};
/* colours a season likes */
const TASTE={spring:[{rose:1,chalk:5},{sun:4,moss:1,chalk:3},{king:1,sun:4,chalk:2},{moon:5,rose:1},{sun:3,chalk:4},{chalk:7,plum:1},{moss:1,sun:3},{king:1,chalk:7}],summer:[{king:1,chalk:2},{sun:4,poppy:1},{poppy:3,rose:2},{honey:4,poppy:1},{sea:3,king:1},{chalk:6,sun:2},{rose:2,sun:1},{sun:3,king:1}],
 autumn:[{rust:3,sun:2},{poppy:2,rust:2},{honey:4,rust:2},{moss:2,rust:2},{plum:2,rust:1,chalk:2},{sun:3,rust:1,chalk:1},{soot:1,rust:3,chalk:2},{poppy:3,sun:1,soot:1}],winter:[{chalk:8,sea:1},{moon:5,plum:1},{fog:3,sea:1,chalk:2},{chalk:7,rose:1},{sea:3,soot:1,chalk:3},{moon:4,king:1},{plum:2,fog:3},{chalk:6,rust:1}]};
const TWISTS=['near','lamp','dry','mem','rival','near','dry','glit'];
/* season nights are made up here, the same every time */
const seasonNight=(s,go=0)=>{const base=NIGHTS.find(n=>n.id===s.of),r=rng(s.seed*977+go*131),T=TASTE[s.id].slice();for(let i=T.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[T[i],T[j]]=[T[j],T[i]]}
 const jobs=base.jobs.map((j,i)=>{const o={id:j.id,n:j.n,who:j.who,say:'',mix:j.free?null:T[i%T.length]};if(j.free){o.free=1;o.pots=['poppy','sun','sea','chalk','rose','king','plum'];return o}
  let pots=Object.keys(o.mix);if(j.parts&&!pots.includes('chalk'))pots.push('chalk');const rest=POTS.map(p=>p.id).filter(p=>p!=='glit'&&!pots.includes(p));while(pots.length<6)pots.push(rest.splice(Math.floor(r()*rest.length),1)[0]);pots.sort((a,b)=>PI[a]-PI[b]);
  o.tw=TWISTS[Math.floor(r()*TWISTS.length)];if(j.parts){o.tw='grad';const m=o.mix,k={...m,chalk:0},q={...m,chalk:1},z={...m,chalk:4};o.parts=[k,q,z];o.mix=null}else if(j.tw==='pair'){o.tw='pair';o.gap=.05+r()*.03}
  if(o.tw==='near')o.by=[{king:2},{poppy:3},{sun:3},{plum:3,chalk:1}][Math.floor(r()*4)];if(o.tw==='glit'){o.glit=2+Math.floor(r()*5);o.add='glit'}o.pots=pots;if(r()<.35)o.dare=['few','nodab','ninety'][Math.floor(r()*3)];if(o.parts&&o.dare==='few')o.dare='ninety';return o});
 return{id:s.id,n:s.n,of:s.of,season:1,jobs}};
/* a job ready to play */
const ready=(j,seed)=>{const parts=(j.parts||(j.mix?[j.mix]:[])).map(m=>{const c=vec(m),l=labOf(mixLin(c)),w=j.tw==='dry'?dried(l,c):l;return{c,lab:w,lin:j.tw==='dry'?linOf(w):mixLin(c)}});if(j.tw==='pair')parts.push(null);
 const pots=j.pots.concat(j.add?[j.add]:[]).map(p=>PI[p]),left={};if(j.low)left[PI[j.low[0]]]=j.low[1];const r=rng(seed*31+7);
 return{j,parts,pots,left,near:j.by?mixLin(vec(j.by)):null,rival:j.tw==='rival'?Math.round((74+r()*20)*10)/10:0,few:j.dare==='few'?Math.min(12,Object.values(j.mix||{a:4}).reduce((a,b)=>a+b,0)+2):0,seed}};
/* the bowl against what was asked. first: what the first of a pair was painted */
const judge=(q,part,b,first)=>{const dry=q.j.tw==='dry',got=labBowl(b,dry),o={lab:got,lin:dry?linOf(got):lin(b)};
 if(q.j.free){o.n=100;o.free=1;return o}
 if(q.j.tw==='pair'&&part===1){const d=far(got,first);o.d=Math.abs(d-q.j.gap);o.n=tenth(score(o.d*1.3));o.why=d<q.j.gap?'same':'apart';return o}
 const w=q.parts[part].lab;o.d=far(got,w)+b.u*.05;o.n=score(o.d);o.why=b.u>.25?'stripy':wrong(got,w);
 if(q.j.glit){o.gd=b.g-q.j.glit;o.n=Math.max(0,o.n-2*Math.abs(o.gd));if(Math.abs(o.gd)*.008>far(got,w))o.why=o.gd>0?'glitmore':'glitless'}
 o.n=tenth(o.n);return o};
/* down, never up. The tiny bit is only for what a computer loses in counting */
const tenth=n=>Math.floor(n*10+1e-6)/10;
const starsOf=n=>n>=94?3:n>=85?2:n>=70?1:0;
/* finds: never the same twice, and one at the latest in the fourth tin. An odd one is 1 in 6, until they run out */
const FIND={some:.3,by:4,rare:1/6};
const dig=(have,since,sure,FINDS,r)=>{const left=FINDS.map((f,i)=>i).filter(i=>!have.includes(i));if(!left.length||!(sure||since+1>=FIND.by||r()<FIND.some))return-1;const rare=left.filter(i=>FINDS[i].r),plain=left.filter(i=>!FINDS[i].r),from=!plain.length||rare.length&&r()<FIND.rare?rare:plain;return from[Math.floor(r()*from.length)]};
/* brushes and the stars they cost */
const BRUSHES=[{id:'flat',n:'The Old Faithful',at:0},{id:'dry',n:'The Scruffy One',at:9},{id:'sponge',n:'A Bit of Sponge',at:22},{id:'comb',n:'Somebody’s Comb',at:38},{id:'dots',n:'One Finger',at:56},{id:'roll',n:'The Lazy Roller',at:75},{id:'flick',n:'A Toothbrush',at:95},{id:'silk',n:'The Boss’s Own',at:116}];
/* END SIM */

/* ---- Shapes. Everything is a line of numbers, so a shape knows its own size ---- */
const f1=v=>Math.round(v*10)/10;
const E=(x,y,rx,ry=rx,a=0)=>{const k=.5523,c=Math.cos(a),s=Math.sin(a),p=(u,v)=>f1(x+u*rx*c-v*ry*s)+' '+f1(y+u*rx*s+v*ry*c);return`M${p(1,0)}C${p(1,k)} ${p(k,1)} ${p(0,1)}C${p(-k,1)} ${p(-1,k)} ${p(-1,0)}C${p(-1,-k)} ${p(-k,-1)} ${p(0,-1)}C${p(k,-1)} ${p(1,-k)} ${p(1,0)}Z`};
const B=(x,y,w,h)=>`M${x} ${y}L${x+w} ${y}L${x+w} ${y+h}L${x} ${y+h}Z`;
const curve=(q,shut)=>{const n=q.length/2,g=i=>{const j=shut?(i+n)%n:clamp(i,0,n-1);return[q[j*2],q[j*2+1]]};let s=`M${q[0]} ${q[1]}`;for(let i=0;i<(shut?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);s+=`C${f1(b[0]+(c[0]-a[0])/6)} ${f1(b[1]+(c[1]-a[1])/6)} ${f1(c[0]-(d[0]-b[0])/6)} ${f1(c[1]-(d[1]-b[1])/6)} ${c[0]} ${c[1]}`}return s+(shut?'Z':'')};
const C=(...q)=>curve(q,1),O=(...q)=>curve(q,0),L=(...q)=>{let s='M'+q[0]+' '+q[1];for(let i=2;i<q.length;i+=2)s+='L'+q[i]+' '+q[i+1];return s},Y=(...q)=>L(...q)+'Z';
const boxOf=d=>{const v=d.match(/-?\d+\.?\d*/g).map(Number);let a=1e9,b=1e9,c=-1e9,e=-1e9;for(let i=0;i<v.length;i+=2){a=Math.min(a,v[i]);c=Math.max(c,v[i]);b=Math.min(b,v[i+1]);e=Math.max(e,v[i+1])}return[a,b,c-a,e-b]};
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rays=(x,y,r0,r1,n,a0=0,a1=6.283)=>many(n,i=>{const a=a0+(a1-a0)*i/n;return L(f1(x+Math.cos(a)*r0),f1(y+Math.sin(a)*r0),f1(x+Math.cos(a)*r1),f1(y+Math.sin(a)*r1))});
const starP=(x,y,r,q=.45,n=5,a0=-1.571)=>{const p=[];for(let i=0;i<n*2;i++){const a=a0+i*Math.PI/n,k=i%2?r*q:r;p.push(f1(x+Math.cos(a)*k),f1(y+Math.sin(a)*k))}return Y(...p)};
const ALL=B(-80,-170,560,560);

/* The pictures, from back to front, 400 by 300 with air around. [name, shape or shapes, pencil lines on it, wash]
   A name is a thing somebody orders. '' is only pencil. '@' is filled in the evening with a thin wash of the paint named: 'berry' or 'street.roof' */
const PICS={
plot:[
 ['sky',B(-80,-170,560,345),O(40,40,62,30,84,36,104,28,122,42)+O(150,-40,172,-50,196,-42,214,-46)],
 ['sun',E(322,46,29),rays(322,46,37,47,14)],
 ['@',C(-90,172,-20,138,70,150,170,126,270,150,370,132,490,150,490,230,-90,230),O(20,160,60,154,96,158),'leaf',.55],
 ['@',Y(216,104,276,60,346,96,340,106,222,112),O(246,86,300,80)+O(236,97,326,93),'berry',.35],
 ['shed',Y(230,108,334,102,336,182,232,186),L(254,107,255,185)+L(306,104,308,184)+Y(262,128,298,126,300,184,264,185)+L(290,156,292,156)],
 ['@',C(-90,190,-20,176,100,184,220,178,340,184,490,174,490,400,-90,400),O(-40,212,60,204,200,210,440,200)+O(-60,300,100,284,260,294,460,282)+O(-60,330,120,318,460,326),'sun',.7],
 ['can',C(40,166,84,164,90,186,88,214,64,219,38,214,34,190)+Y(86,196,116,168,122,174,90,208)+C(112,160,128,168,124,182,112,174),O(42,170,24,168,14,186,24,206,38,208)+O(48,164,60,146,76,150,80,164)+O(38,186,62,190,90,184)],
 ['leaf',C(300,196,322,170,352,176,366,204,388,226,370,256,336,258,312,268,286,252,280,220),O(322,290,324,250,330,214,340,190)+O(326,240,300,226)+O(327,232,356,214)+O(325,254,350,246)+O(325,256,300,248)],
 ['@',C(178,186,166,176,172,162,184,174)+C(210,176,202,160,214,148,220,164)+C(236,196,238,182,254,182,248,196),'','leaf',1],
 ['beet',C(204,214,226,218,234,238,222,258,208,270,205,288,201,270,186,258,176,238,184,218),O(188,232,196,226)+O(190,246,214,250)+O(200,214,192,196,178,186)+O(206,214,206,190,210,176)+O(210,214,222,200,236,196)],
 ['berry',C(94,232,120,226,138,238,136,262,116,284,98,298,78,284,58,262,58,240,74,228),many(11,i=>{const x=[78,96,114,68,86,106,126,80,98,116,97][i],y=[244,246,244,258,260,260,254,274,276,270,288][i];return L(x,y,x,y+4)})+C(96,234,84,226,66,230,78,238,76,246,90,240,98,250,104,240,118,244,116,234,128,228,110,226)+O(96,230,98,216,108,210)]],
street:[
 ['@',B(-80,-170,560,420),starP(60,-20,6,.3,4)+starP(180,-60,5,.3,4)+starP(330,-10,7,.3,4)+starP(24,60,4,.3,4),'win',.75],
 ['@',Y(-80,120,10,96,16,240,-80,240),L(-40,150,-20,146)+L(-40,170,-20,168),'dog',.6],
 ['@',Y(318,92,490,60,490,240,322,240),B(350,120,24,30)+B(400,112,24,30)+L(362,120,362,150)+L(412,112,412,142),'door',.65],
 ['wall',Y(84,104,300,96,304,242,88,246),O(96,120,106,120)+O(98,128,112,128)+O(284,220,296,220)+O(276,228,292,228)],
 ['roof',Y(66,108,110,42,270,32,322,98),O(104,62,280,52)+O(90,80,296,70)+O(80,94,308,86)+L(140,61,136,78)+L(190,57,190,74)+L(240,54,246,71)],
 ['@',Y(222,36,222,4,250,2,250,34),L(218,4,254,2),'roof',.4],
 ['win',B(108,122,46,38)+B(238,116,46,38)+B(172,54,34,28),L(131,122,131,160)+L(108,141,154,141)+L(261,116,261,154)+L(238,135,284,135)+L(189,54,189,82)],
 ['door',Y(168,154,218,152,220,243,170,244),E(208,200,3)+Y(178,164,208,162,209,186,179,188)+L(162,246,228,244)],
 ['@',C(-90,244,60,240,220,246,490,236,490,400,-90,400),O(-40,262,40,258)+O(120,268,190,266)+O(260,290,340,286)+O(20,306,120,302),'bin',.6],
 ['tiger1',C(300,176,322,170,344,178,340,190,350,232,332,238,328,196,304,194),L(334,232,332,244)+L(341,231,342,242)+L(348,229,350,240)+L(306,178,308,192)+L(320,174,321,191)],
 ['@',C(322,128,346,130,352,150,346,170,322,176,298,170,292,150,298,130)+C(300,134,290,120,306,122)+C(338,130,352,118,350,136),O(310,150,311,152)+O(334,150,335,152)+O(316,162,322,166,328,162)+E(322,158,4,3)+O(322,130,322,138)+O(314,131,315,138)+O(330,131,329,138)+O(296,148,304,150)+O(348,148,340,150)+O(302,194,298,246)+O(334,240,338,250),'tiger1',.5],
 ['bin',Y(30,206,72,204,68,262,36,264),L(26,204,76,202)+O(44,203,51,194,58,202)+L(42,214,44,256)+L(52,213,52,256)+L(62,212,60,256)],
 ['dog',C(108,236,124,218,132,232,150,238,186,240,198,226,204,238,196,252,198,284,188,286,184,268,152,270,150,288,140,288,136,262,118,260,100,256,96,246),O(122,240,123,242)+E(98,247,4,3)+C(130,230,144,232,144,254,134,252)+O(104,255,114,256)+O(160,250,172,248)]],
zoo:[
 ['dusk',B(-80,-170,560,370),O(60,10,90,2,120,12)+O(250,-30,280,-40,310,-28)+E(70,-60,14)],
 ['@',C(-90,150,0,120,100,140,220,118,340,136,490,112,490,250,-90,250),'','bush',.6],
 ['eleph',C(256,86,296,66,344,72,366,104,366,190,346,192,342,156,312,160,310,192,290,192,284,150,262,146,250,160,250,192,238,194,232,150,236,110),O(270,104,271,106)+C(286,88,308,92,310,122,292,132,280,112)+O(364,110,378,126,374,142)+O(236,134,248,136)+O(236,146,248,148)],
 ['flam',C(76,60,94,54,102,68,92,84,84,102,96,118,124,116,138,130,122,146,92,146,74,130,72,108,82,86,86,70,78,68),O(82,62,83,64)+C(76,60,66,64,68,76,76,70)+L(98,146,96,206,88,208)+L(108,146,112,176,100,190)+O(96,130,112,126,126,132)],
 ['bush',C(-90,190,-40,166,-10,176,20,158,50,172,80,166,70,200,40,214,-90,220),O(-20,190,-10,184,0,192)+O(24,178,34,172,42,182)+O(10,200,20,196,28,204)],
 ['@',C(-90,206,80,196,240,200,490,190,490,400,-90,400),O(-50,250,-44,240,-38,250)+O(330,230,336,220,342,230)+O(360,290,366,280,372,290)+O(30,300,36,290,42,300),'bush',.72],
 ['cushion',C(92,254,180,246,280,248,330,256,344,276,320,292,200,296,96,292,78,274),O(92,258,86,248)+O(330,260,340,250)+O(110,276,200,284,310,276)],
 ['coat',C(142,156,170,150,196,160,204,184,240,186,290,196,316,222,318,250,300,262,260,258,236,264,214,258,176,266,150,264,140,242,136,212,130,190)+C(140,164,130,150,150,150)+C(184,154,200,146,200,166),
   O(152,184,156,180,160,184)+O(178,186,182,182,186,186)+E(168,196,6,4)+O(160,206,168,208,176,204)+O(140,194,154,196)+O(140,202,154,201)+O(182,196,198,194)+O(182,201,198,203)+O(318,240,342,236,350,212,340,204)+O(156,264,158,244)+O(178,264,178,248)],
 ['stripe',Y(160,152,164,168,168,152)+Y(172,152,174,166,180,155)+Y(150,155,155,168,158,154)+C(220,186,226,204,218,220,214,202)+C(242,187,250,206,242,226,236,206)+C(264,190,272,210,266,230,258,210)+C(286,196,294,214,288,234,280,216)+C(304,210,308,226,302,240,298,226)+Y(136,220,152,222,138,229)+Y(140,236,155,237,143,244)+C(344,226,352,226,350,232,342,232),''],
 ['ball',E(52,262,27),O(30,250,52,258,74,248)+O(40,286,48,262,44,238)+O(64,286,60,262,66,240)]],
quay:[
 ['@',B(-80,-170,560,345),O(60,-30,78,-40,96,-30,114,-38)+O(250,-70,262,-78,274,-70,286,-78)+O(120,20,130,14,140,20,150,14),'sand',.55],
 ['@',C(-90,136,0,122,80,130,150,138,150,190,-90,190),'','whale',.6],
 ['water',C(-90,150,60,154,200,148,490,152,490,300,-90,300),O(20,176,34,170,48,176,62,170)+O(170,190,184,184,198,190,212,184)+O(80,208,94,202,108,208)+O(330,180,344,174,358,180)],
 ['@',Y(326,28,356,28,368,166,314,166),L(323,62,359,62)+L(320,96,362,96)+L(317,130,365,130)+B(336,140,12,26),'boat',.72],
 ['light',Y(320,26,341,2,362,26)+Y(320.6,96,361.4,96,364.4,130,317.6,130),E(341,18,4)],
 ['@',Y(326,26,356,26,358,46,324,46),L(334,26,334,46)+L(348,26,348,46),'light',.9],
 ['whale',C(150,150,180,122,226,120,252,140,262,130,256,112,270,116,284,108,282,126,272,144,258,166,224,176,176,176,152,168),O(172,148,173,150)+O(154,160,170,164,186,158)+O(190,120,186,100,176,92)+O(192,120,196,98,208,92)+O(180,172,194,164)],
 ['boat',C(40,196,90,206,150,204,190,192,180,224,150,232,80,232,54,224),L(112,204,112,128)+L(112,132,154,192,112,194)+O(56,212,110,216,180,208)+E(80,220,3)+E(100,221,3)],
 ['sand',C(-90,262,40,244,160,254,280,236,490,226,490,400,-90,400),O(40,280,60,276)+O(130,290,150,288)+starP(210,280,8,.5)+O(330,300,350,296)],
 ['@',Y(290,200,342,158,400,190,398,196),O(310,186,370,180),'light',.6],
 ['hut',Y(300,198,388,194,390,266,304,270),Y(326,214,352,212,354,268,328,269)+L(364,210,380,209)+L(364,210,365,226)+L(380,209,381,225)+L(365,226,381,225)],
 ['net',[E(62,266,19),E(108,278,19),E(154,266,19)],O(22,246,62,247,108,259,154,247,220,232)+O(62,247,66,240)]],
orch:[
 ['@',B(-80,-170,560,400),starP(90,-40,5,.3,4)+starP(200,-90,6,.3,4)+starP(300,-20,4,.3,4)+starP(20,20,5,.3,4),'moon',.8],
 ['moon',C(330,6,352,12,362,34,354,56,334,66,312,58,302,36,310,14),C(326,30,336,28,334,38)+E(340,46,3)+E(320,50,3)],
 ['hill',C(-90,176,20,132,120,122,220,146,330,128,490,150,490,240,-90,240),O(60,150,80,146)+O(240,162,262,160)+O(150,142,166,142)+O(340,150,356,150)],
 ['@',C(-90,214,60,204,240,210,490,200,490,400,-90,400),O(20,240,26,230,32,240)+O(250,290,256,280,262,290)+O(200,226,206,218,212,226),'hill',.6],
 ['@',C(40,30,90,0,150,14,182,50,170,96,120,112,60,112,14,94,4,58),O(40,50,54,40,66,50)+O(110,40,124,32,134,44)+O(70,82,84,74,98,84),'pear',.45],
 ['@',C(290,86,330,74,376,84,398,116,380,146,330,152,286,144,272,114),O(310,104,322,96,334,106)+O(350,120,362,114,372,124),'pear',.5],
 ['trunk',C(82,108,88,140,84,190,70,226,96,218,118,226,108,190,106,150,112,108,98,120)+C(330,148,334,180,326,212,342,208,358,214,350,182,350,148),O(94,150,96,176)+E(97,190,4,6)+O(340,170,341,190)],
 ['apple',[C(52,64,66,56,80,64,80,84,66,94,52,84),C(126,58,140,50,154,58,154,78,140,88,126,78)],O(66,60,66,48,72,44)+O(140,54,141,42,147,38)+O(58,70,60,78)+O(132,64,134,72)],
 ['pear',C(330,96,340,98,344,112,354,124,350,142,332,148,314,142,310,124,320,112,322,100),O(332,96,334,84,342,80)+O(318,126,320,134)],
 ['coats',[C(160,196,178,184,196,196,192,214,206,236,206,276,150,278,152,236,164,214)+Y(162,196,156,178,172,188)+Y(184,188,200,176,194,196),C(222,194,240,182,258,194,254,212,268,234,268,276,212,276,214,234,226,212)+Y(224,194,218,176,234,186)+Y(246,186,262,174,256,194)],
  O(170,202,171,204)+O(185,202,186,204)+E(178,212,3)+C(166,214,178,236,190,214,178,220)+O(232,200,233,202)+O(247,200,248,202)+E(240,210,3)+C(228,212,240,234,252,212,240,218)+O(206,270,222,262,226,240)+O(268,270,284,258,284,236)],
 ['jar',C(38,240,72,240,80,254,78,288,56,294,32,288,30,254),Y(36,230,74,230,74,240,36,240)+B(40,256,30,20)+O(46,266,54,262,64,268)],
 ['barrow',Y(292,232,372,228,358,262,308,264),E(300,276,13)+L(372,228,396,218)+L(346,263,352,284)+L(330,264,326,284)+E(300,276,3)+O(306,232,316,222,330,226,344,218,358,229)]],
fair:[
 ['night',B(-80,-170,560,400),starP(40,-50,6,.3,4)+starP(130,-90,5,.3,4)+starP(330,-60,7,.3,4)+starP(376,10,4,.3,4)+starP(20,40,4,.3,4)],
 ['@',C(-90,206,80,198,300,204,490,196,490,400,-90,400),O(30,300,50,296)+O(180,290,200,288)+O(340,296,360,292),'booth',.7],
 ['',Y(82,98,168,30,254,98)+Y(92,98,244,98,248,208,88,208),''],
 ['tent',Y(168,30,82,98,116,98)+Y(168,30,150,98,186,98)+Y(168,30,220,98,254,98)+Y(92,98,116,98,115,208,88,208)+Y(144,98,168,98,168,208,142,208)+Y(196,98,220,98,221,208,194,208)+Y(238,98,244,98,248,208,244,208),O(82,98,96,108,110,98,124,108,138,98,152,108,166,98,180,108,194,98,208,108,222,98,236,108,254,98)],
 ['star',starP(168,14,19,.48),rays(168,14,24,30,5,-1.571,4.712)],
 ['@',B(328,60,5,150),L(330,60,330,206),'star',.4],
 ['ball2',[C(318,22,338,28,342,50,328,68,308,66,298,46,304,28),C(352,40,372,46,376,68,362,86,342,84,332,64,338,46),C(300,72,318,78,322,98,310,114,292,112,284,96,288,78)],O(320,68,328,130,330,150)+O(354,86,338,130,330,150)+O(304,114,322,136,330,150)+O(308,36,304,44)+O(342,54,338,62)+O(292,84,290,92)],
 ['booth',Y(8,120,74,118,76,220,10,222),Y(2,122,14,100,70,98,82,118)+Y(20,140,64,138,64,170,20,172)+L(14,172,70,170)+E(42,152,8)+L(24,186,60,185)+L(24,196,60,195)],
 ['horse',C(176,184,186,166,202,160,208,176,216,190,250,190,272,184,284,198,280,220,292,244,284,250,266,230,232,232,216,252,220,272,210,272,204,246,198,220,196,200,184,204,174,198),O(190,178,191,180)+O(200,166,214,172,218,188)+L(236,120,236,296)+Y(226,190,250,190,248,206,228,206)+O(284,200,300,206,298,226)+O(178,196,184,196)],
 ['floss',C(350,150,374,146,390,162,392,188,374,206,352,206,336,190,334,166),L(362,206,364,258)+O(348,170,362,162,376,174)+O(346,188,360,182,376,190)+O(356,176,366,178)],
 ['',C(66,238,106,238,122,258,112,288,86,294,60,288,50,258),O(70,238,66,230,106,230,102,238)+O(56,256,86,252,116,256)],
 ['fish',C(68,270,82,260,98,268,108,260,108,280,98,274,82,282),O(76,269,77,270)+O(88,266,92,271,88,276)]],
peak:[
 ['@',B(-80,-170,560,420),starP(50,-110,6,.3,4)+starP(180,-130,5,.3,4)+starP(350,-100,7,.3,4)+starP(382,20,5,.3,4)+starP(14,20,5,.3,4),'snow',.35],
 ['lights',[C(-90,-60,40,-90,160,-50,300,-84,490,-60,490,-30,300,-50,160,-16,40,-56,-90,-26),C(-90,-26,40,-56,160,-16,300,-50,490,-30,490,2,300,-16,160,20,40,-20,-90,8),C(-90,8,40,-20,160,20,300,-16,490,2,490,30,300,14,160,48,40,14,-90,36)],''],
 ['rock',Y(-90,190,-20,110,30,146,150,40,204,86,226,72,330,164,380,120,490,190),O(150,70,160,100,150,124)+O(206,100,216,130)+O(60,150,80,166)+O(270,130,286,152)],
 ['@',Y(150,40,120,66,134,72,144,64,158,78,168,66,184,78,190,74)+Y(-20,110,-40,132,-22,128,-10,136,2,126),'','goat',.9],
 ['snow',C(-90,196,20,168,120,182,220,164,340,178,490,160,490,400,-90,400),O(30,200,60,194)+O(280,200,310,196)+O(20,290,50,286)+O(330,290,360,284)],
 ['lake',C(110,222,190,210,280,214,316,232,290,252,200,260,120,252,92,238),O(140,232,170,230)+O(210,242,250,240)+O(190,226,206,226)],
 ['pines',Y(38,96,60,134,50,134,72,168,58,168,80,206,-4,206,18,168,4,168,26,134,16,134)+Y(92,128,108,156,100,156,118,190,66,190,84,156,76,156),L(38,206,38,218)+L(92,190,92,200)+O(30,150,40,154,48,150)],
 ['@',Y(270,146,322,104,380,134,376,142),O(300,130,350,124),'snow',.45],
 ['hut2',Y(282,146,366,142,368,196,286,200),B(300,156,20,18)+Y(334,152,354,151,356,197,336,198)+L(310,156,310,174)+L(300,165,320,165)+L(284,160,298,160)+O(350,118,352,96,360,90)],
 ['@',B(300,156,20,18),L(310,156,310,174)+L(300,165,320,165),'street.win',1],
 ['flag',C(232,34,252,42,274,32,290,40,288,64,270,58,252,68,233,60),L(230,30,232,96)+E(230,28,3)],
 ['goat',C(196,214,210,204,222,212,226,222,256,220,284,226,290,240,286,262,288,290,278,290,274,264,246,264,242,290,232,290,230,260,216,244,204,238,192,230),O(204,220,205,222)+O(212,206,206,186,218,180)+O(220,208,222,188,234,184)+O(198,234,196,248,202,240)+O(192,228,200,230)+O(290,236,298,230)+O(222,224,232,220)+O(246,240,254,236,262,242)]],
dawn:[
 ['d1',C(-90,-180,200,-190,490,-180,490,-70,340,-88,180,-64,40,-86,-90,-66),''],
 ['d2',C(-90,-66,40,-86,180,-64,340,-88,490,-70,490,-8,340,-22,180,0,40,-18,-90,-2),''],
 ['d3',C(-90,-2,40,-18,180,0,340,-22,490,-8,490,52,340,42,180,62,40,46,-90,60),O(60,20,80,12,104,20)],
 ['d4',C(-90,60,40,46,180,62,340,42,490,52,490,106,340,100,180,116,40,104,-90,114),O(290,72,312,64,334,72)],
 ['d5',C(-90,114,40,104,180,116,340,100,490,106,490,230,-90,230),''],
 ['d6',E(200,146,40),rays(200,146,48,60,18,3.142,6.283)],
 ['@',Y(-90,190,-20,110,60,166,120,130,190,196,190,230,-90,230),O(-20,130,-14,150),'peak.rock',.9],
 ['@',C(180,196,260,164,340,172,490,150,490,240,180,240),O(280,180,300,176),'orch.hill',.9],
 ['@',C(-90,214,60,200,200,206,340,198,490,206,490,300,-90,300),'','plot.leaf',.8],
 ['@',C(270,232,360,214,490,218,490,300,260,300),O(320,240,332,234,344,240),'quay.water',.95],
 ['@',Y(354,120,372,120,378,216,348,216),L(351,166,375,166),'quay.boat',.7],['@',Y(350,120,363,102,376,120)+Y(352,150,374,150,376,172,350.6,172),'','quay.light',1],
 ['@',C(284,214,296,200,320,200,330,210,338,200,342,212,330,222,300,224),O(294,210,295,211),'quay.whale',1],
 ['@',Y(126,168,186,164,188,232,128,234),'','street.wall',1],['@',Y(118,170,136,138,178,134,196,166),O(130,154,186,150),'street.roof',1],['@',B(134,178,14,14)+B(164,176,14,14),L(141,178,141,192)+L(171,176,171,190),'street.win',1],['@',B(150,202,14,30),'','street.door',1],
 ['@',Y(24,184,68,182,70,228,26,230),L(40,184,41,229)+L(54,183,55,228),'plot.shed',1],['@',Y(18,186,46,162,76,182),'','plot.berry',1],
 ['@',Y(236,176,206,204,266,204)+Y(212,204,260,204,262,236,210,236),L(224,204,223,236)+L(248,204,249,236)+L(236,176,226,204)+L(236,176,246,204),'fair.tent',1],['@',starP(236,170,8,.48),'','fair.star',1],
 ['@',C(82,176,100,166,118,178,116,200,98,208,80,198),'','orch.pear',1],['@',Y(96,206,102,206,103,232,95,232),'','orch.trunk',1],['@',E(92,186,4.5)+E(108,190,4.5),'','orch.apple',1],
 ['@',C(-90,236,80,226,220,236,360,230,490,236,490,400,-90,400),O(10,262,16,254,22,262)+O(360,280,366,272,372,280),'zoo.bush',.8],
 ['@',C(140,250,160,240,176,250,180,262,206,262,224,272,222,290,150,292,138,274),O(150,260,151,261)+O(166,260,167,261)+O(155,268,159,270,163,268)+C(142,250,138,240,150,244)+C(168,244,178,238,176,250),'zoo.coat',1],['@',Y(156,244,158,254,161,244)+C(186,262,190,276,184,284,182,272)+C(202,264,206,276,200,286,198,274),'','zoo.stripe',1],
 ['@',C(62,272,74,260,80,268,106,270,118,262,120,272,116,292,108,292,106,282,86,282,82,294,76,294,74,282,58,280),O(70,272,71,273),'street.dog',1],
 ['@',C(262,244,274,240,280,250,274,262,284,268,300,270,302,280,284,286,268,280,264,266,270,254),O(270,246,271,247)+L(280,286,279,302)+L(288,285,290,302),'zoo.flam',1],
 ['@',C(312,276,322,268,332,274,352,274,358,284,356,300,350,300,348,288,334,288,332,300,326,300,324,286,310,284),O(319,276,320,277)+O(322,270,320,260,326,256),'peak.goat',1]]};
/* what a customer holds up when the thing itself is too big or too thin */
const FLAKE=C(-34,-12,-18,-30,8,-26,30,-32,38,-8,30,16,34,32,6,28,-14,34,-36,22);

/* ---- The customers: pencil and paper until you paint them. 100 wide, the middle at 0 0. wear: whose paint they came to own ---- */
const WHO={
 snail:{n:'Ferris',wear:'orch.hill',b:C(-44,50,-46,26,-20,20,-14,-6,-20,-24,-4,-32,10,-22,8,0,14,22,40,34,46,50),x:[C(4,44,-6,14,14,-8,42,-2,50,24,38,46)],ln:O(34,40,40,20,26,8,12,18,18,32,28,28)+L(-14,-28,-22,-48)+L(-2,-31,2,-50)+E(-22,-49,3)+E(2,-51,3),e:[-10,-14,6,2.6],m:[-6,-3,6]},
 hen:{n:'Dorit',wear:'plot.sun',b:C(-38,50,-40,18,-18,4,-18,-24,0,-38,18,-26,20,4,40,16,40,50),x:[C(-8,-34,-12,-50,-2,-44,2,-54,8,-44,16,-46,10,-32)],k:[Y(-6,-12,8,-12,1,0)],ln:O(-30,30,-22,40,-12,30)+O(12,32,22,42,32,30)+C(-3,0,-4,10,4,10,4,0),e:[0,-20,9,3],m:[1,-4,0]},
 toad:{n:'Alderman Plop',wear:'plot.beet',b:C(-46,50,-44,16,-34,-2,-36,-24,-24,-36,-12,-26,12,-26,24,-36,36,-24,34,-2,44,16,46,50),ln:O(-20,44,0,34,20,44)+E(-26,8,2)+E(28,12,2)+E(22,4,1.5)+Y(-8,20,0,24,8,20,8,30,0,26,-8,30),e:[0,-24,23,5],m:[0,2,22]},
 dog:{n:'Pudding',wear:'street.dog',b:C(-36,50,-32,20,-24,6,-28,-20,-12,-36,14,-36,28,-20,24,6,34,20,36,50),x:[C(-26,-28,-44,-22,-46,6,-34,14,-26,0),C(26,-28,44,-22,46,6,34,14,26,0)],p:[C(-14,-6,0,-12,14,-6,14,8,0,14,-14,8)],d:[E(0,-5,6,4)],ln:O(-16,26,0,32,16,26),e:[0,-18,12,3],m:[0,4,8]},
 cat:{n:'Mrs. Inkwell',wear:'street.roof',b:C(-34,50,-34,24,-20,8,-30,-10,-26,-28,0,-30,26,-28,30,-10,20,8,34,24,34,50),x:[Y(-28,-18,-30,-50,-8,-30),Y(28,-18,30,-50,8,-30)],d:[Y(-4,-7,4,-7,0,-3)],ln:L(-12,-4,-34,-8)+L(-12,0,-34,2)+L(12,-4,34,-8)+L(12,0,34,2)+E(0,24,4)+O(-18,16,0,22,18,16),e:[0,-14,12,3.4],m:[0,1,7]},
 moth:{n:'Edda',wear:'quay.light',b:C(-12,50,-16,20,-14,-4,-18,-22,0,-34,18,-22,14,-4,16,20,12,50),x:[C(-14,0,-48,-14,-50,18,-34,44,-14,34),C(14,0,48,-14,50,18,34,44,14,34)],p:[E(-34,12,8),E(34,12,8)],ln:O(-6,-32,-14,-50,-26,-50)+O(6,-32,14,-50,26,-50)+many(4,i=>L(-10-i*4,-42-i*2.4,-14-i*4,-37-i*2.4)+L(10+i*4,-42-i*2.4,14+i*4,-37-i*2.4))+O(-10,12,0,15,10,12)+O(-10,24,0,27,10,24),e:[0,-18,9,5],m:[0,-6,6]},
 tiger:{n:'Mrs. Ambrose',wear:'zoo.coat',two:'zoo.stripe',b:C(-44,50,-42,26,-26,12,-36,-6,-32,-28,-12,-40,12,-40,32,-28,36,-6,26,12,42,26,44,50),x:[E(-28,-34,9),E(28,-34,9)],p:[C(-16,-2,0,-8,16,-2,14,12,0,16,-14,12)],d:[C(-6,-4,6,-4,0,3)],st:[Y(-4,-40,0,-24,4,-40),Y(-16,-38,-10,-26,-9,-39),Y(16,-38,10,-26,9,-39),Y(-36,-8,-22,-6,-35,-2),Y(36,-8,22,-6,35,-2),Y(-33,4,-22,3,-30,9),Y(33,4,22,3,30,9),Y(-42,30,-26,32,-43,37),Y(42,30,26,32,43,37)],ln:O(-22,20,0,30,22,20)+many(5,i=>E(-16+i*8,[23,27,29,27,23][i],2.6)),e:[0,-15,14,3.2],m:[0,6,10]},
 flam:{n:'Miss Overly',wear:'zoo.flam',b:C(-30,50,-26,32,-4,28,-2,10,-14,-8,-18,-28,0,-40,18,-30,16,-14,10,0,14,24,34,34,38,50),k:[C(-14,-20,-34,-14,-38,4,-28,8,-24,-4,-12,-8)],ln:O(-37,0,-28,0)+O(2,40,16,38,28,46),e:[-2,-25,8,2.8],m:[-22,-5,0]},
 eleph:{n:'Old Marguerite',wear:'zoo.eleph',b:C(-42,50,-36,24,-20,10,-24,-16,-10,-36,12,-36,26,-16,22,10,38,24,42,50),x:[C(-22,-26,-48,-30,-52,0,-34,14,-22,2),C(24,-26,48,-30,52,0,34,14,24,2)],o:[C(-9,-6,9,-6,10,14,16,30,8,38,-4,30,-8,14)],ln:O(-7,6,8,6)+O(-6,14,10,14)+O(-3,22,12,21),e:[0,-16,13,2.8],m:[-14,12,0]},
 heron:{n:'Captain Low',wear:'quay.boat',b:C(-32,50,-28,30,-8,24,-8,4,-16,-14,-10,-32,8,-36,20,-24,16,-6,10,8,12,26,32,34,36,50),k:[Y(-12,-22,-52,-10,-12,-10)],x:[],ln:O(14,-30,30,-36,44,-28)+Y(-14,-32,-10,-46,16,-48,20,-30)+L(-20,-31,24,-33)+L(-14,-16,-46,-11),e:[0,-20,8,2.8],m:[-20,-12,0]},
 whale:{n:'Ott',wear:'quay.whale',b:C(-50,50,-50,10,-34,-22,0,-32,34,-22,50,10,50,50),p:[C(-40,50,-36,26,0,20,36,26,40,50)],ln:O(-4,-34,-10,-46,-20,-46)+O(4,-34,8,-48,20,-46)+L(-20,28,-22,50)+L(-7,24,-7,50)+L(7,24,7,50)+L(20,28,22,50),e:[0,-2,30,3],m:[0,10,26]},
 foxes:{n:'Pip and Not-Pip',wear:'orch.coats.0',two:'orch.coats.1',b:C(-48,50,-46,24,-40,10,-46,-10,-24,-18,-2,-10,-8,10,-2,24,-2,50),x:[Y(-44,-6,-48,-34,-30,-16),Y(-4,-6,0,-34,-18,-16)],b2:C(2,50,2,24,8,10,2,-10,24,-18,46,-10,40,10,46,24,48,50),x2:[Y(6,-6,2,-34,20,-16),Y(44,-6,50,-34,32,-16)],p:[C(-38,4,-24,12,-10,4,-24,20),C(12,4,24,12,38,4,24,20)],d:[E(-24,8,3),E(24,8,3)],ln:'',e:[-24,-2,9,2.6],e2:[24,-2,9,2.6],m:[-24,14,5],m2:[24,14,5]},
 bear:{n:'Bruna',wear:'orch.jar',b:C(-46,50,-44,22,-28,10,-34,-10,-26,-30,0,-38,26,-30,34,-10,28,10,44,22,46,50),x:[E(-26,-32,10),E(26,-32,10)],p:[C(-14,-4,0,-10,14,-4,14,10,0,14,-14,10)],d:[E(0,-4,6,4)],ln:Y(-26,24,26,24,30,50,-30,50)+L(-26,24,-20,10)+L(26,24,20,10)+E(0,38,6),e:[0,-16,12,2.8],m:[0,4,8]},
 goat:{n:'Professor Baa',wear:'peak.goat',b:C(-36,50,-32,24,-14,14,-20,-6,-20,-26,0,-34,20,-26,20,-6,14,14,32,24,36,50),x:[C(-20,-20,-42,-18,-36,-6,-20,-10),C(20,-20,42,-18,36,-6,20,-10)],ln:O(-8,-32,-14,-50,-28,-52)+O(8,-32,14,-50,28,-52)+O(-6,14,-4,30,0,34,4,30,6,14)+E(-9,-14,8)+E(9,-14,8)+L(-1,-14,1,-14)+O(-4,2,0,4,4,2),e:[0,-14,9,2.4],m:[0,8,8]},
 boss:{n:'Tilly Umber',wear:'plot.shed',b:C(-44,50,-40,24,-24,10,-28,-10,-20,-30,0,-38,20,-30,28,-10,24,10,40,24,44,50),x:[E(-22,-28,7),E(22,-28,7)],d:[C(-22,-22,-10,-26,-6,-6,-14,6,-24,-4),C(22,-22,10,-26,6,-6,14,6,24,-4),E(0,4,6,4)],ln:Y(-24,26,24,26,28,50,-28,50)+L(-24,26,-18,12)+L(24,26,18,12)+Y(-30,-34,-24,-50,24,-50,30,-34),e:[0,-13,13,2.8],m:[0,11,8],lite:1},
 rival:{n:'Slapdash & Nephew',b:C(-26,50,-24,26,-14,12,-18,-8,-12,-26,0,-32,12,-26,18,-8,14,12,24,26,26,50),x:[E(-14,-26,6),E(14,-26,6)],p:[C(-9,-4,0,-8,9,-4,7,6,0,9,-7,6)],d:[E(0,-4,4,3)],ln:Y(-14,24,14,24,16,50,-16,50)+L(-14,24,-12,12)+L(14,24,12,12)+Y(-20,-28,-14,-40,16,-38,20,-28)+L(-26,-28,22,-28),e:[0,-14,8,2.4],m:[0,3,6]}};

/* ---- The marks on the pots, 20 wide. A mark never needs its colour ---- */
const MARK={poppy:C(0,-9,5,-6,3,-1,9,-1,8,5,2,4,2,9,-3,8,-3,3,-9,3,-8,-3,-3,-2,-5,-7)+E(0,1,1.6),sun:E(0,0,4.5)+rays(0,0,6.5,9.5,8),sea:O(-9,-3,-5,-7,-1,-3,3,-7,8,-3)+O(-9,4,-5,0,-1,4,3,0,8,4),chalk:C(-8,5,-9,0,-5,-3,-1,-7,4,-4,8,-2,9,4,4,6),rust:L(-7,-8,-7,8)+L(0,-8,0,8)+L(7,-8,7,8)+L(-9,-3,9,-3)+L(-9,4,9,4),soot:Y(-4,9,-4,-2,4,-2,4,9)+O(0,-4,3,-6,-1,-8,2,-10),rose:C(0,8,-8,0,-7,-6,-3,-7,0,-3,3,-7,7,-6,8,0),king:C(-9,0,-3,-5,4,-3,9,-6,8,6,4,3,-3,5)+E(-4,-1,.8),moss:C(-7,8,-7,-2,2,-8,8,-8,7,-1,1,6)+L(-8,9,4,-4),honey:Y(0,-8,7,-4,7,4,0,8,-7,4,-7,-4),fog:L(-8,-5,5,-5)+L(-5,0,9,0)+L(-8,5,6,5),plum:C(0,-4,6,-4,8,2,4,8,-4,8,-8,2,-6,-4)+O(0,-4,1,-8,5,-9),glit:starP(-2,1,8,.28,4)+starP(6,-6,4,.28,4),moon:C(3,-9,-6,-6,-8,2,-3,8,5,8,-1,3,-2,-3)};

/* ---- What lies at the bottom of old tins. r: an odd one. 40 wide ---- */
const FINDS=[
 {n:'A single button',t:'It still believes in the coat.',d:E(0,0,14)+E(0,0,10)+E(-3,-3,1.6)+E(3,-3,1.6)+E(-3,3,1.6)+E(3,3,1.6)},
 {n:'A tooth',t:'Not from anyone you know.',d:C(-10,-12,0,-9,10,-12,13,-2,8,14,4,14,0,2,-4,14,-8,14,-13,-2)},
 {n:'A very small key',t:'Opens a very small argument.',d:E(-8,0,7)+E(-8,0,3)+Y(-1,-2,16,-2,16,8,12,8,12,2,8,2,8,6,5,6,5,2,-1,2)},
 {n:'Half a biscuit',t:'Whoever has the rest, please write.',d:C(-14,4,-12,-10,2,-14,8,-6,4,-1,8,4,2,14,-8,13)+E(-6,-4,1.6)+E(-2,5,1.6)},
 {n:'A lost glove',t:'Left hand. It says it was right.',d:C(-8,15,-10,0,-14,-6,-9,-9,-5,-3,-5,-14,-1,-15,1,-4,3,-14,7,-13,6,-2,11,-6,13,-2,8,15)+L(-9,9,8,9)},
 {n:'A fish bone',t:'Rude, but beautifully made.',d:L(-12,0,12,0)+Y(12,-6,17,0,12,6)+E(-13,0,4,5)+L(-5,-7,-3,7)+L(0,-6,2,6)+L(5,-5,7,5)},
 {n:'A brass bell',t:'Rings only when nobody asks.',d:C(-12,9,-8,2,-7,-8,0,-13,7,-8,8,2,12,9)+E(0,12,3)+E(0,-15,2)},
 {n:'A chess horse',t:'Tired of going round corners.',d:C(-9,14,-6,4,-11,-1,-8,-8,2,-14,8,-6,8,6,10,14)+E(-2,-6,1)+L(-11,14,12,14)},
 {n:'A dried bee',t:'Sleeping. Let’s say sleeping.',d:E(1,2,10,6)+L(-3,-3,-3,7)+L(2,-4,2,8)+L(7,-3,7,7)+E(-3,-8,7,4,-.5)+E(6,-8,6,4,.4)},
 {n:'A thimble',t:'A bucket, to somebody.',d:Y(-9,12,-6,-9,6,-9,9,12)+O(-6,-9,0,-14,6,-9)+L(-8,6,8,6)+E(-2,-3,.8)+E(3,-3,.8)+E(0,1,.8)},
 {n:'A marble',t:'There is weather in it.',d:E(0,0,13)+O(-9,2,-2,-6,3,4,10,-3)},
 {n:'A paper boat',t:'Twice around the tin.',d:Y(-16,2,16,2,9,12,-9,12)+Y(-9,2,0,-13,9,2)+L(0,-13,0,2)},
 {n:'A spoon with a hole',t:'For soup you don’t like.',d:E(0,-8,7,8)+E(0,-8,3)+Y(-1.5,0,1.5,0,2.5,16,-2.5,16)},
 {n:'Somebody’s glasses',t:'Everything looks slightly Tuesday.',d:E(-8,0,7)+E(8,0,7)+O(-1,-1,0,-3,1,-1)+L(-15,-1,-17,-6)+L(15,-1,17,-6)},
 {n:'A cork',t:'The bottle has moved on.',d:Y(-8,-10,8,-10,6,12,-6,12)+E(-2,-2,1.4)+E(3,4,1.2)+E(1,-6,1)},
 {n:'A snail’s hat',t:'Ferris says it isn’t his.',d:Y(-9,4,-7,-12,7,-12,9,4)+C(-15,4,15,4,14,9,-14,9)+L(-8,-1,8,-1)},
 {n:'A piece of yesterday',t:'Warm at the edges.',r:1,d:C(-13,-6,-4,-13,7,-10,14,-1,9,11,-3,9,-12,12)+O(-6,-2,0,2,6,-3)},
 {n:'The first full stop',t:'Everything before it was one sentence.',r:1,d:E(0,0,8)+rays(0,0,11,15,9)},
 {n:'A bottled echo',t:'…echo.',r:1,d:C(-4,-14,4,-14,4,-6,10,2,9,13,-9,13,-10,2,-4,-6)+O(-4,3,0,0,4,3)+O(-6,8,0,4,6,8)},
 {n:'The moon’s spare',t:'In case the other one breaks.',r:1,d:C(4,-14,-8,-9,-12,3,-5,12,8,12,-2,5,-3,-5)+starP(9,-5,4,.4,4)},
 {n:'A tiger’s compliment',t:'Mrs. Ambrose denies it.',r:1,d:C(-15,-9,0,-12,15,-9,15,4,2,7,-6,14,-6,6,-15,4)+L(-8,-4,8,-4)+L(-8,0,3,0)},
 {n:'The colour nobody has seen',t:'You are looking at the lid.',r:1,d:Y(-12,-6,12,-6,10,13,-10,13)+E(0,-7,13,4)+O(-2,1,3,1,2,5,0,7)+E(0,10,.8)},
 {n:'A door handle for the sky',t:'Pull gently.',r:1,d:E(-9,0,5)+C(-6,-3,6,-4,15,-1,14,4,4,2,-6,3)+C(-14,-13,-4,-13,-4,13,-14,13)},
 {n:'Tomorrow, folded small',t:'Do not open before breakfast.',r:1,d:Y(-13,-9,13,-9,13,10,-13,10)+L(-13,-9,0,2,13,-9)+E(0,2,3)}];

/* ---- Every paint that was ever mixed has a name on the tin ---- */
const NAMES={adj:{pale:['Whispered','Sunday','Nearly','Shy','Forgotten','Powdered','Half-Asleep','Polite'],deep:['Midnight','Serious','Grandfather’s','Locked','Deep-End','Velvet','Secret','Stormy'],loud:['Shouting','Festival','Impossible','Brass-Band','Jumping','Famous','Unapologetic','Hot-Air'],dull:['Tired','Rainy','Monday','Dusty','Thoughtful','Retired','Sleepy','Mislaid'],mid:['Honest','Second-Best','Nervous','Borrowed','Lucky','Left-Handed','Slightly Guilty','Well-Meant']},
 hue:[['Blush','Peony','Ham','Tongue','Petticoat'],['Tomato','Postbox','Lobster','Alarm','Cherry'],['Brick','Carrot','Fox','Marmalade','Teapot'],['Mango','Biscuit','Amber','Toffee','Lion'],['Mustard','Butter','Custard','Lemon','Duckling'],['Pea','Pickle','Gooseberry','Lizard','Lime'],['Lawn','Frog','Fern','Cabbage','Parrot'],['Bottle','Pond','Mint','Billiard','Cactus'],['Lagoon','Swimming Bath','Verdigris','Teal','Mermaid'],['Sky','Harbour','Cornflower','Willow Plate','Envelope'],['Ink','Blueberry','Uniform','Dusk','Iris'],['Grape','Aubergine','Lilac','Jam','Thistle']],
 none:{pale:['Milk','Eggshell','Napkin','Ghost'],mid:['Pebble','Pigeon','Drizzle','Elephant'],deep:['Coal','Beetle','Cellar','Umbrella']}};
const nameOf=(l,seed)=>{const r=rng(Math.round(l[0]*80)*7919+Math.round(l[1]*120)*131+Math.round(l[2]*120)*17+seed),ch=Math.hypot(l[1],l[2]),pick=a=>a[Math.floor(r()*a.length)],t=l[0]>.84?'pale':l[0]<.42?'deep':ch>.17?'loud':ch<.07?'dull':'mid';
 if(ch<.028)return pick(NAMES.adj[l[0]>.84?'pale':l[0]<.42?'deep':'dull'])+' '+pick(NAMES.none[l[0]>.84?'pale':l[0]<.42?'deep':'mid']);
 let h=Math.atan2(l[2],l[1])*180/Math.PI;h=(h+375)%360;return pick(NAMES.adj[t])+' '+pick(NAMES.hue[Math.floor(h/30)%12])};

/* ---- What they say. The first word is the help, the rest is their character ---- */
const SAY={
 light:['Too pale. Has it had bad news?','Pale. It saw the bill.','Too light. Tie it down, it may float off.','Pale. Like Monday through a curtain.','Too light. It needs a hot dinner.'],
 dark:['Too dark. Who put the night back?','Dark. I would need a lantern to find it.','Too dark. It is brooding now.','Dark. Something is living in there.','Too dark. Even the crows are impressed.'],
 warm:['Too warm. One could toast bread on it.','Warm. Has it been running?','Too warm. It is sweating on me.','Too warm. Open a window.','Warm. It came back from holiday like this.'],
 cold:['Too cold. It wants a scarf.','Cold. I can hear its teeth.','Too cold. Was it kept in the cellar?','Cold. Even the moon would shiver.','Too cold. Put a kettle under it.'],
 grey:['Too dull. It is thinking about taxes.','Dull. It has given up on its dreams.','A bit muddy. Did you wash it in the pond?','Dull. It would rather stay at home.','Too grey. It has read the news.'],
 loud:['Too loud. My eyes are ringing.','Loud. It wants to be famous.','Too bright. The neighbours are up.','Loud. It is wearing its birthday hat.','Too bright. I will need the big hat.'],
 green:['A bit green. Was it the soup?','Too green. Has it been at sea?','A bit green. It is jealous of something.','Too green. A frog just waved at it.'],
 pink:['A bit pink. It is blushing. Why?','Too pink. Did you say something to it?','A bit pink. It fell asleep in the sun.','Too pink. A flamingo wants a word.'],
 stripy:['Stripy. You didn’t stir. I rather like it.','All stripes! It can’t make up its mind.','Not stirred. It is two things at once.'],
 glitmore:['Too much glitter. I can hear it.','Glitter everywhere. It is in my tea.'],glitless:['More glitter. Just a little trouble.','It needs more glitter. Everything does.'],
 same:['The same! Now who is who?','Too alike. They have swapped hats already.'],apart:['Too different. They aren’t even speaking.','Too far apart. One is a stranger now.'],
 good:['Yes. That is what morning is like.','There. Now it looks awake.','I would know it anywhere.','That is it. Don’t breathe.','Oh, that is good. Who taught you?','Lovely. I feel eight years younger.'],
 best:['I can’t find where yesterday ends.','Not even the sun will notice.','I think you may have remembered it for us.','Exactly. I am going to sit down.'],
 near:['Very close.','Close. Another half a drop.','Nearly. I can live with it.'],
 free:['Brave. I love it.','I would never have dared.','It suits it. Who knew?','Well! There it is, then.','That is so very you.'],
 beat:['Ha! Did you see the weasel’s face?','You beat them. Sweep the floor twice.'],lost:['The weasel is dancing. Ignore it.','They were nearer. We don’t talk about it.']};

/* ---- Sound: every pot is a note, so a colour is a chord ---- */
let AC=null,OUT,MUS,WET,WETF,NZ,mute=false,stopped=false,musT=0,musI=0;
const NOTE=[0,4,-5,12,-8,-12,7,9,2,5,-3,-10,16,14],hz=n=>261.6*2**(n/12);
const wake=()=>{if(mute||stopped)return;try{if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();const c=AC.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=5;c.connect(AC.destination);OUT=AC.createGain();OUT.gain.value=.75;OUT.connect(c);MUS=AC.createGain();MUS.gain.value=.3;MUS.connect(OUT);NZ=AC.createBuffer(1,AC.sampleRate*1.5,AC.sampleRate);const d=NZ.getChannelData(0);let q=0;for(let i=0;i<d.length;i++){q=q*.6+(Math.random()*2-1)*.4;d[i]=q}
  const s=AC.createBufferSource();s.buffer=NZ;s.loop=true;WETF=AC.createBiquadFilter();WETF.type='bandpass';WETF.frequency.value=400;WETF.Q.value=2.4;WET=AC.createGain();WET.gain.value=0;s.connect(WETF);WETF.connect(WET);WET.connect(OUT);s.start()}if(AC.state!=='running')AC.resume().catch(()=>{})}catch(e){AC=null}};
const on=()=>AC&&!mute&&AC.state==='running';
const tone=(f,t,d,v,type='sine',to,out)=>{if(!on())return;const n=AC.currentTime+t,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d*.6);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.006);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(out||OUT);o.start(n);o.stop(n+d+.05)};
const hiss=(t,d,v,f0,f1,q=1)=>{if(!on())return;const n=AC.currentTime+t,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NZ;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+d);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+d*.25);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b);b.connect(g);g.connect(OUT);s.start(n,Math.random());s.stop(n+d+.05)};
const pluck=(n,t,v,out)=>{tone(hz(n),t,1.1,v,'triangle',0,out);tone(hz(n)*3.01,t,.16,v*.3,'sine',0,out)};
const SND={drop:p=>{tone(hz(NOTE[p])*1.9,0,.13,.3,'sine',hz(NOTE[p])*.8);pluck(NOTE[p]+12,.07,.1)},hop:()=>tone(180,0,.07,.12,'sine',320),stir:v=>{if(!on())return;WET.gain.setTargetAtTime(Math.min(.5,v*.16),AC.currentTime,.05);WETF.frequency.setTargetAtTime(260+Math.min(900,v*230),AC.currentTime,.05)},chord:(c,v=.07)=>{let i=0;c.forEach((q,p)=>q>.4&&i<5&&pluck(NOTE[p]+12,i++*.09,v))},
 tick:()=>tone(1500,0,.05,.09,'sine',1900),swish:()=>hiss(0,.3,.42,500+Math.random()*300,1700,.8),rinse:()=>{hiss(0,.6,.6,900,260,1.4);tone(300,.05,.4,.12,'sine',90)},dab:()=>tone(330,0,.09,.2,'sine',200),
 star:i=>{pluck([12,16,19][i],0,.2);hiss(0,.12,.2,2500,1200)},good:()=>[0,4,7,12].forEach((n,i)=>pluck(n+7,i*.07,.13)),best:()=>[0,4,7,11,12,16,19,24].forEach((n,i)=>pluck(n+5,i*.075,.15)),odd:()=>{pluck(3,0,.13);pluck(-1,.16,.13)},tin:()=>{for(let i=0;i<4;i++)tone(700+i*60,i*.07,.06,.09,'square')},find:r=>(r?[0,7,12,16,19,24]:[0,7,12]).forEach((n,i)=>pluck(n+9,i*.1,.17)),moth:()=>hiss(0,.15,.2,3000,1800,3),page:()=>hiss(0,.16,.25,1500,3000)};
/* night music: few notes, a new key each night */
const music=(key)=>{if(!on()||AC.currentTime<musT)return;const now=AC.currentTime;if(musT<now-1)musT=now;const S=[0,2,4,7,9,12,14,16],roots=[0,-3,-7,-5],bar=musI>>3,i=musI&7,k=[0,3,-2,5,2,-4,7,0,4,2,-3,-5][key%12],R=roots[bar%4];if(i===0){tone(hz(k+R-24),0,3.4,.32,'sine',0,MUS);tone(hz(k+R-12),0,3,.12,'triangle',0,MUS)}
 if([.9,.1,.5,.25,.7,.15,.45,.3][i]>Math.random())pluck(k+S[(Math.random()*S.length)|0]+(bar%4===3?-3:0),0,.17,MUS);musI++;musT=now+.42};

/* ---- The drawer ---- */
const KEY='wet-paint-1',fresh=()=>({v:1,mute:false,n:0,j:0,art:{},st:{},best:{},finds:[],since:0,brush:0,eye:[],seen:[],stains:[],wall:[],wash:[],drops:0,jobs:0,cur:null,done:null,bare:-1,end:0,told:{}});
const num=(x,a,b,d)=>typeof x==='number'&&isFinite(x)?clamp(x,a,b):d,isO=x=>x&&typeof x==='object'&&!Array.isArray(x),lab3=l=>Array.isArray(l)&&l.length===3&&l.every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<=1.2);
const okArt=a=>isO(a)&&lab3(a.l)?{l:a.l,s:(Array.isArray(a.s)?a.s:[]).filter(lab3).slice(0,7),u:num(a.u,0,1,0),b:Math.floor(num(a.b,0,BRUSHES.length-1,0)),e:Math.floor(num(a.e,0,1e9,1)),n:num(a.n,0,100,50),g:Math.floor(num(a.g,0,40,0)),k:String(a.k||'').slice(0,60)}:null;
const idx=(i,a)=>Number.isInteger(i)&&i>=0&&i<a.length;
const mend=d=>{const o=fresh();if(!isO(d)||d.v!==1)return o;for(const k of ['n','j','since','drops','jobs','end'])o[k]=Math.floor(num(d[k],0,1e7,0));o.bare=num(d.bare,-1,1e7,-1);o.mute=!!d.mute;o.brush=Math.floor(num(d.brush,0,BRUSHES.length-1,0));
 if(isO(d.art))for(const n in d.art)if(isO(d.art[n])){o.art[n]={};for(const j in d.art[n])if(Array.isArray(d.art[n][j]))o.art[n][j]=d.art[n][j].slice(0,3).map(okArt)}
 for(const k of ['st','best'])if(isO(d[k]))for(const n in d[k])if(isO(d[k][n])){o[k][n]={};for(const j in d[k][n])o[k][n][j]=num(d[k][n][j],0,100,0)}
 if(Array.isArray(d.finds))o.finds=d.finds.filter(f=>Array.isArray(f)&&idx(f[0],FINDS)&&lab3(f[1])).filter((f,i,a)=>a.findIndex(g=>g[0]===f[0])===i);
 if(Array.isArray(d.eye))o.eye=d.eye.filter(v=>typeof v==='number'&&isFinite(v)).slice(-10);if(Array.isArray(d.seen))o.seen=[...new Set(d.seen.filter(p=>idx(p,POTS)))];if(Array.isArray(d.wash))o.wash=d.wash.filter(s=>typeof s==='string').slice(0,20);
 const nums=(a,n)=>Array.isArray(a)&&a.length>=n&&a.every(v=>typeof v==='number'&&isFinite(v));if(Array.isArray(d.stains))o.stains=d.stains.filter(a=>nums(a,6)&&a[2]>0&&a[2]<60).slice(-36);if(Array.isArray(d.wall))o.wall=d.wall.filter(a=>nums(a,8)&&idx(a[3],BRUSHES)).slice(-260);if(isO(d.told))for(const k in d.told)o.told[k]=num(d.told[k],0,1e6,1);
 if(isO(d.done))o.done={n:num(d.done.n,0,1e7,-1),j:num(d.done.j,0,99,-1),l:lab3(d.done.l)?d.done.l:null,f:!!d.done.f,s:!!d.done.s};
 if(isO(d.cur)&&nums(d.cur.c,POTS.length)&&d.cur.c.length===POTS.length&&d.cur.c.every(v=>v>=0&&v<=CAP))o.cur={n:num(d.cur.n,0,1e6,0),j:num(d.cur.j,0,20,0),c:d.cur.c,u:num(d.cur.u,0,1,0),k:num(d.cur.k,0,1e4,0),g:num(d.cur.g,0,99,0),part:Math.floor(num(d.cur.part,0,2,0)),first:lab3(d.cur.first)?d.cur.first:null,left:isO(d.cur.left)?d.cur.left:null,dab:!!d.cur.dab,got:Array.isArray(d.cur.got)?d.cur.got.filter(v=>typeof v==='number'):[]};
 return o};
let D=fresh();try{const t=localStorage.getItem(KEY);if(t)D=mend(JSON.parse(t))}catch(e){D=fresh()}
mute=D.mute;
const artOf=(n,j,p=0)=>{const a=D.art[n];return a&&a[j]&&a[j][p]||null};
const starsAll=()=>{let s=0;for(const n in D.st)for(const j in D.st[n])s+=D.st[n][j];return s};

/* ---- Colour for the screen ---- */
const css=(l,a=1)=>{const c=linOf(l).map(v=>Math.round(255*lin2(v)));return a<1?`rgba(${c},${a})`:`rgb(${c})`},cssLin=l=>`rgb(${l.map(v=>Math.round(255*lin2(v)))})`;
const shade=(l,d)=>[clamp(l[0]+d,0,1),l[1],l[2]];
const INK='#33364a',PAPER='#fbf8ef',PAPL=[.975,.001,.012];
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const P2=(()=>{const m=new Map();return d=>{let p=m.get(d);if(!p)m.set(d,p=new Path2D(d));return p}})();
const EX={x:-60,y:-150,w:520,h:500};
const thin=(l,k)=>l.map((v,i)=>v*k+PAPL[i]*(1-k));

/* ---- Laying paint on. A shape is filled by a list of small strokes, so it can be done bit by bit and again later, just the same ---- */
const strokesFor=(box,b,seed)=>{const r=rng(seed),x=Math.max(box[0],EX.x-6),y=Math.max(box[1],EX.y-6),x2=Math.min(box[0]+box[2],EX.x+EX.w+6),y2=Math.min(box[1]+box[3],EX.y+EX.h+6),w=x2-x,h=y2-y,o=[],id=BRUSHES[b].id,bw=clamp(Math.min(w,h)/3.4,5,36);
 const rows=(k,thinly,step=.68)=>{const n=Math.max(2,Math.ceil(h/(k*step)));for(let i=0;i<=n;i++){const yy=y+i*h/n,long=Math.max(60,k*5),m=Math.max(1,Math.round(w/long)),L=[];for(let j=0;j<m;j++){const a=x+j*w/m-k*.4-r()*k*.5,c=x+(j+1)*w/m+k*.4+r()*k*.5,t=(r()-.5)*k*.55;L.push([thinly?'r':'s',a,yy+(r()-.5)*k*.4-t,c,yy+(r()-.5)*k*.4+t,k*(1+r()*.25),r()*1e6|0])}if(i%2)L.reverse().forEach(q=>o.push([q[0],q[3],q[4],q[1],q[2],q[5],q[6]]));else o.push(...L)}};
 if(id==='dry'){rows(bw*1.1,1,.6);rows(bw*.9,1,.7)}
 else if(id==='roll'){const n=Math.max(2,Math.ceil(w/(bw*1.1)));for(let i=0;i<=n;i++){const xx=x+i*w/n;o.push(['v',xx,y-6,xx+(r()-.5)*4,y2+6,bw*1.3,r()*1e6|0])}}
 else rows(bw,0);
 const area=w*h;if(id==='sponge'){const n=clamp(Math.round(area/(bw*bw*.32)),20,520);for(let i=0;i<n;i++)o.push(['p',x+r()*w,y+r()*h,bw*(.22+r()*.3),(r()-.45)*.13,r()*1e6|0])}
 if(id==='comb'){const g=clamp(bw*.42,3,11);for(let q=y-4;q<y2+6;q+=g)o.push(['w',x-4,q,x2+4,g*.36,.075])}
 if(id==='dots'){const g=clamp(bw*.62,4.5,15);let k=0;for(let q=y;q<y2+g;q+=g*.86,k++)for(let p=x+(k%2)*g/2;p<x2+g;p+=g)o.push(['d',p+(r()-.5)*g*.25,q+(r()-.5)*g*.25,g*(.3+r()*.12),r()<.75?.07:-.06])}
 if(id==='flick'){const n=clamp(Math.round(area/60),24,420);for(let i=0;i<n;i++)o.push(['d',x+r()*w,y+r()*h,.6+r()**4*4.4,r()<.6?.13:-.13])}
 if(id==='silk')for(let q=y+bw*.5;q<y2;q+=bw*.9)o.push(['w',x-4,q,x2+4,bw*.1,.1],['w',x-4,q+bw*.3,x2+4,bw*.05,-.07]);
 return o};
const lay=(c,o,a)=>{const l=a.l;c.lineCap='round';c.lineJoin='round';const k=o[0];
 if(k==='d'){c.fillStyle=css(shade(l,o[4]));c.beginPath();c.arc(o[1],o[2],o[3],0,7);c.fill();if(o[3]>2){c.strokeStyle=css(shade(l,o[4]+.07),.7);c.lineWidth=o[3]*.22;c.beginPath();c.arc(o[1],o[2],o[3]*.7,3.4,5);c.stroke()}return}
 if(k==='p'){const r=rng(o[5]);c.fillStyle=css(shade(l,o[4]),.75);for(let i=0;i<6;i++){c.beginPath();c.arc(o[1]+(r()-.5)*o[3]*1.6,o[2]+(r()-.5)*o[3]*1.6,o[3]*(.16+r()*.36),0,7);c.fill()}return}
 if(k==='w'){c.strokeStyle=css(shade(l,o[5]),.8);c.lineWidth=o[4];c.beginPath();for(let x=o[1],i=0;x<=o[3];x+=5,i++){const y=o[2]+Math.sin(x*.12+o[2])*o[4]*1.6;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();return}
 const r=rng(o[6]),x0=o[1],y0=o[2],x1=o[3],y1=o[4],w=o[5],len=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/len,ny=(x1-x0)/len,line=(t,col,lw,bend=0)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x0+nx*t,y0+ny*t);c.quadraticCurveTo((x0+x1)/2+nx*(t+bend),(y0+y1)/2+ny*(t+bend),x1+nx*t,y1+ny*t);c.stroke()};
 const pick=d=>{const s=a.s&&a.s.length&&r()<a.u*.85?a.s[Math.floor(r()*a.s.length)]:l;return shade(s,d)};
 if(k!=='r')line(0,css(shade(l,(r()-.5)*.035)),w);
 const n=Math.round(clamp(w*.8,5,24)*(k==='r'?1.5:1));for(let i=0;i<n;i++){const t=(r()-.5)*w*.94;if(k==='r'){if(r()<.88)line(t,css(pick((r()-.5)*.08),.95),w*(.04+r()*.12),(r()-.5)*w*.1)}else line(t,css(pick((r()-.5)*(k==='v'?.05:.13)),.6),.4+r()*w*.055,(r()-.5)*w*.12)}
 if(k==='s'||k==='v'){line(-w*.45,css(shade(l,.09),.5),w*.045);line(w*.46,css(shade(l,-.11),.4),w*.05)}};

/* ---- One picture: paper, paint, pencil ---- */
class Pic{
 constructor(nk,pk,px){this.nk=nk;this.pk=pk;this.px=px;this.items=PICS[pk].map((i,k)=>({id:i[0],parts:[].concat(i[1]),lines:i[2]||'',ref:i[3],thin:i[4]||1,k}));this.paint=mk(EX.w*px,EX.h*px);this.live=mk(EX.w*px,EX.h*px);this.lines=mk(EX.w*px,EX.h*px);/* thousands of thin strokes are quicker without the graphics chip, and the picture is only copied when it changes */for(const c of[this.paint,this.live,this.lines])c.getContext('2d',{willReadFrequently:true});this.all();this.draw()}
 unit(c){c.setTransform(this.px,0,0,this.px,-EX.x*this.px,-EX.y*this.px)}
 item(id){return this.items.find(i=>i.id===id)}
 box(id,p){const i=this.item(id);return boxOf(p===undefined?i.parts.join(''):i.parts[p])}
 /* what stands in front stays bare */
 punch(c,k){c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';for(const i of this.items)if(i.k>k)for(const d of i.parts)c.fill(P2(d));c.restore()}
 begin(it,p,a){const c=this.live.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.live.width,this.live.height);this.job={it,p,a,ops:strokesFor(boxOf(it.parts[p]),a.b,a.e),i:0};return this.job}
 /* do some of the strokes; true when it is finished */
 step(n){const j=this.job;if(!j)return true;const c=this.live.getContext('2d');c.save();this.unit(c);c.clip(P2(j.it.parts[j.p]));for(let q=0;q<n&&j.i<j.ops.length;q++)lay(c,j.ops[j.i++],j.a);
  const done=j.i>=j.ops.length;if(done){const b=boxOf(j.it.parts[j.p]);c.strokeStyle=css(shade(j.a.l,-.1),.35);c.lineWidth=clamp(Math.min(b[2],b[3])*.07,1.5,5);c.stroke(P2(j.it.parts[j.p]));if(j.a.g){const r=rng(j.a.e);for(let i=0;i<j.a.g*7;i++){const x=b[0]+r()*b[2],y=b[1]+r()*b[3],s=1+r()*2.4;c.fillStyle=r()<.5?'#fffbe0':'#ffe9a0';c.fill(new Path2D(starP(x,y,s*1.5,.3,4,r()*2)))}}}
  c.restore();c.save();this.unit(c);this.punch(c,j.it.k);c.restore();
  if(done){this.old=true;const t=this.paint.getContext('2d');t.setTransform(1,0,0,1,0,0);t.drawImage(this.live,0,0);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.live.width,this.live.height);this.job=null}return done}
 whole(it,p,a){this.begin(it,p,a);this.step(1e9)}
 wash(it){if(!it.ref)return;const [n,j,p]=it.ref.includes('.')?it.ref.split('.'):[this.nk,it.ref],a=artOf(n,j,+p||0);if(!a)return;return{l:thin(a.l,it.thin),b:a.b,e:it.k*97+13,u:0}}
 all(){this.old=true;const t=this.paint.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,this.paint.width,this.paint.height);const done=D.wash.includes(this.nk);for(const it of this.items){if(it.id==='@'){if(done){const w=this.wash(it);w&&this.whole(it,0,w)}}else if(it.id)it.parts.forEach((_,p)=>{const a=artOf(this.nk,it.id,p);a&&this.whole(it,p,a)})}}
 /* paper, paint and pencil in one, so that moving over the picture costs one copy and not three */
 one(){if(!this.old&&this.flat)return this.flat;this.old=false;const f=this.flat||(this.flat=mk(EX.w*this.px,EX.h*this.px)),c=f.getContext('2d',{willReadFrequently:true,alpha:false});c.fillStyle=PAPER;c.fillRect(0,0,f.width,f.height);c.fillStyle=paperP(c);c.fillRect(0,0,f.width,f.height);c.drawImage(this.paint,0,0);c.drawImage(this.lines,0,0);return f}
 draw(){this.old=true;const c=this.lines.getContext('2d'),r=rng(5);this.unit(c);c.lineCap=c.lineJoin='round';for(const it of this.items){const m=c;m.save();m.globalCompositeOperation='destination-out';for(const d of it.parts)m.fill(P2(d));m.restore();
   for(let k=0;k<2;k++){c.save();c.translate((r()-.5)*1.1,(r()-.5)*1.1);c.strokeStyle=INK;c.globalAlpha=k?.4:.78;c.lineWidth=k?.7:1.15;for(const d of it.parts)c.stroke(P2(d));if(it.lines){c.lineWidth=k?.5:.9;c.stroke(P2(it.lines))}c.restore()}}}
}
/* the picture in the pocket: small, for the book */
const thumbs=new Map();const thumb=(nk,pk,w,h)=>{const key=nk+w,sig=JSON.stringify(D.art[nk]||0).length+'/'+D.wash.length+'/'+Object.values(D.art[nk]||{}).flat().reduce((s,a)=>s+(a?a.e:0),0);const t=thumbs.get(key);if(t&&t.sig===sig)return t.c;const p=new Pic(nk,pk,w/400*2),c=mk(w*2,h*2),x=c.getContext('2d'),k=p.px;x.fillStyle=PAPER;x.fillRect(0,0,c.width,c.height);const sy=(150-h/w*200-EX.y)*k;for(const q of[p.paint,p.lines])x.drawImage(q,-EX.x*k,sy,400*k,h/w*400*k,0,0,c.width,c.height);thumbs.set(key,{sig,c});return c};

/* ---- A customer ---- */
const figure=(c,id,x,y,s,mood,t,o={})=>{const w=WHO[id],k=s/100,own=r=>{if(!r)return null;const[n,j,p]=r.split('.');return artOf(n,j,+p||0)},a=own(w.wear),two=own(w.two),fill=a?css(a.l):PAPER,dark=a&&a.l[0]<.45,ln=dark?'#f4efe2':INK;c.save();c.translate(x,y);c.scale(k,k);c.lineCap=c.lineJoin='round';const br=RM?0:Math.sin(t*1.7+x)*.8;c.translate(0,br);if(o.flip)c.scale(-1,1);
 const st=(d,f,lw=1.7,cl=INK)=>{const p=P2(d);if(f){c.fillStyle=f;c.fill(p)}c.strokeStyle=cl;c.lineWidth=lw;c.stroke(p)};
 for(const d of w.x||[])st(d,id==='foxes'||!a?fill:css(shade(a.l,-.05)));st(w.b,fill);if(w.b2){const f2=two?css(two.l):PAPER;for(const d of w.x2)st(d,f2);st(w.b2,f2)}
 if(a){c.save();c.clip(P2(w.b));c.globalAlpha=.35;for(let i=0;i<7;i++){c.strokeStyle=css(shade(a.l,i%2?.09:-.08));c.lineWidth=3;c.beginPath();c.moveTo(-52,-34+i*14);c.quadraticCurveTo(0,-26+i*14,52,-36+i*14);c.stroke()}c.restore()}
 if(w.st)for(const d of w.st)st(d,two?css(two.l):a?css(shade(a.l,-.3)):null,1.1);for(const d of w.o||[])st(d,fill);for(const d of w.p||[])st(d,a?css(thin(a.l,.35)):PAPER,1.3);for(const d of w.k||[])st(d,a?css(thin([.8,.05,.14],.9)):PAPER,1.4);if(w.ln)st(w.ln,null,1.5,ln);for(const d of w.d||[])st(d,INK,.5);
 const blink=!RM&&(t*.31+x*.013)%1<.03;const eye=(e)=>{for(const q of e[2]?[-1,1]:[0]){const X=e[0]+q*e[2]/2*1.4,Y=e[1],r=e[3];c.fillStyle='#fffdf6';c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();
   if(mood==='best'||blink){c.moveTo(X-r*1.5,Y+(blink?0:1));c.quadraticCurveTo(X,Y-(blink?-1:r*1.7),X+r*1.5,Y+(blink?0:1));c.strokeStyle=ln;c.lineWidth=2;c.stroke();continue}
   const R=r*(mood==='shock'?2.1:1.65);c.arc(X,Y,R,0,7);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(X+(o.lx||0)*r*.6,Y+(o.ly||0)*r*.6,r*(mood==='shock'?.7:.95),0,7);c.fill();
   if(mood==='meh'||mood==='odd'){c.strokeStyle=ln;c.lineWidth=2;c.beginPath();const u=mood==='odd'&&q>0?-3:0;c.moveTo(X-r*1.7,Y-R-1+u+(q<0?0:1.5));c.lineTo(X+r*1.7,Y-R-1+u+(q<0?1.5:0));c.stroke()}}};
 const mouth=m=>{if(!m||!m[2])return;const[X,Y,W]=m;c.strokeStyle=ln;c.lineWidth=2;c.beginPath();if(mood==='shock'){c.fillStyle=INK;c.ellipse(X,Y+1,W*.3+1.5,W*.4+2,0,0,7);c.fill();return}const b=mood==='good'||mood==='best'?W*.75:mood==='meh'?-W*.35:mood==='odd'?0:W*.3;c.moveTo(X-W,Y);if(mood==='odd'){c.quadraticCurveTo(X-W*.4,Y-4,X,Y);c.quadraticCurveTo(X+W*.4,Y+4,X+W,Y)}else c.quadraticCurveTo(X,Y+b,X+W,Y);c.stroke()};
 eye(w.e);if(w.e2)eye(w.e2);mouth(w.m);mouth(w.m2);c.restore()};

/* ---- The table ---- */
const $=i=>document.getElementById(i),cv=$('c'),X=cv.getContext('2d');
let W=0,H=0,IT=0,IB=0,DPR=1,Q=1,wide=false,S={},T={},G={},bg=null,view=null,vx=null,dirty=true;
let NIGHT,JOB,q=null,pic=null,bowl=newBowl(),left={},part=0,first=null,got=[],dabbed=false,state='job',stT=0,clock=0,visit=null,res=null,rnd=rng(Date.now()&0xffffff);
let stick={x:0,y:0,p:0,vx:0,vy:0,on:0,lx:0,ly:0},cam={x:200,y:150,z:1},goal={x:200,y:150,z:1},dabs=null,peek=0,lampOff=0,idle=0,fly=[],bits=[],say=null,shake=0,potHop={},pour=null,hits=[],shown=0,sampleC=null,rinsed=0,near=[0,0],needle={l:.5,w:.5,g:.5},evening=null,morn=0,firstFrame=true,wallPage=0,moth={x:0,y:0};
const TXT=(t,x,y,s,o={})=>{X.font=`${o.w||800} ${s}px ${o.f||'ui-rounded,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'}`;X.textAlign=o.a||'center';X.textBaseline='middle';if(o.o){X.strokeStyle=o.o;X.lineWidth=o.lw||5;X.lineJoin='round';X.strokeText(t,x,y)}X.fillStyle=o.c||INK;X.fillText(t,x,y)};
const SERIF='"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Noto Serif",serif';
const nightAt=n=>n<NIGHTS.length?NIGHTS[n]:seasonNight(SEASONS[(n-NIGHTS.length)%4],Math.floor((n-NIGHTS.length)/4));
const keyOf=N=>N.id,picOf=N=>N.of||N.id;

const size=()=>{W=Math.max(200,Page.innerWidth);H=Math.max(200,Page.innerHeight);const c=getComputedStyle($('probe'));IT=parseFloat(c.paddingTop)||0;IB=parseFloat(c.paddingBottom)||0;DPR=Math.min(2,window.devicePixelRatio||1)*Q;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);const low=IB+46;wide=W/H>1.15;
 if(wide){const w=Math.round(W*.6);S={x:0,y:0,w,h:H};const u=H-IT-low-60,h=Math.min(640,u);T={x:w,y:IT+56+(u-h)/2,w:W-w,h}}
 else{const u=H-IT-low,h=clamp(u*.47,214,Math.max(360,H*.4));S={x:0,y:0,w:W,h:Math.round(H-low-h)};T={x:0,y:S.h+12,w:W,h:h-14}}
 const big=T.w>520&&T.h>450,tw=Math.min(T.w-12,big?Math.min(660,T.h*1.15):470),tx=T.x+(T.w-tw)/2,potH=clamp(T.h*(big?.22:.29),58,big?128:96),r1=T.h-potH-14,R=clamp(Math.min((r1-36)/2,tw*.18),38,big?124:86);
 const by=T.y+r1/2+2,bx=tx+R+22;G={tx,tw,R,bx,by,potY:T.y+T.h-potH,potH,sx:bx+R+22+tw*.115,cs:clamp(Math.min(r1*.74,tw*.285),84,190),ss:clamp(tw*.195,56,128)};G.cx=tx+tw-G.cs*.52;G.rx=Math.max(tx+20,bx-R-2);G.ry=T.y+T.h-potH-20;
 S.fy=IT+52;S.fh=Math.max(90,S.h-S.fy-10);S.k=Math.max(Math.min(S.w/400,S.fh/300),S.w/EX.w,S.h/EX.h);view=mk(S.w*DPR,S.h*DPR);vx=view.getContext('2d',{willReadFrequently:true});bake();dirty=true;const st=document.documentElement.style;st.setProperty('--ty',(wide?T.y:S.h)+'px');st.setProperty('--tx',T.x+'px');st.setProperty('--tw',T.w+'px');st.setProperty('--sw',S.w+'px');aim(1);sample()};
/* a decorator's dust sheet, with everything that ever dripped on it */
const bake=()=>{bg=mk(W*DPR,H*DPR);const c=bg.getContext('2d'),r=rng(3);c.scale(DPR,DPR);const g=c.createLinearGradient(T.x,T.y,T.x,H);g.addColorStop(0,'#737a8c');g.addColorStop(1,'#4d5367');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<9;i++){const x=T.x+r()*T.w,y=T.y+r()*(H-T.y),l=60+r()*160,a=(r()-.5)*1.4;for(const k of[0,1]){c.strokeStyle=k?'rgba(255,255,255,.07)':'rgba(20,24,44,.13)';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x,y+k*6);c.quadraticCurveTo(x+Math.cos(a)*l*.5+10,y+Math.sin(a)*l*.5+k*6-8,x+Math.cos(a)*l,y+Math.sin(a)*l+k*6);c.stroke()}}
 for(const s of D.stains)stain(c,s);
 const n=400;c.fillStyle='rgba(255,255,255,.035)';for(let i=0;i<n;i++)c.fillRect(T.x+r()*T.w,T.y-12+r()*(H-T.y),1+r()*14,1)};
const stain=(c,s)=>{const[x,y,z,l,a,b]=s,r=rng(Math.round(x*9999+y*777)),px=T.x+x*T.w,py=T.y+y*(H-T.y);c.save();c.globalAlpha=.8;c.fillStyle=css([l,a,b]);c.beginPath();const m=9;for(let i=0;i<=m;i++){const t=i/m*6.283,q=z*(.8+(i===m?0:r()*.35));i&&i<m?c.lineTo(px+Math.cos(t)*q,py+Math.sin(t)*q*.8):i?c.closePath():c.moveTo(px+z*.9,py)}c.lineJoin='round';c.lineWidth=z*.5;c.strokeStyle=c.fillStyle;c.fill();c.stroke();for(let i=0;i<4;i++){const t=r()*6.3,d=z*(1.6+r()*1.4);c.beginPath();c.arc(px+Math.cos(t)*d,py+Math.sin(t)*d*.8,z*(.08+r()*.2),0,7);c.fill()}c.fillStyle=css(shade([l,a,b],.1),.5);c.beginPath();c.ellipse(px-z*.3,py-z*.3,z*.35,z*.16,-.5,0,7);c.fill();c.restore()};
const addStain=()=>{if(!bowl.t)return;const l=labOf(lin(bowl)),s=[f3(.04+rnd()*.92),f3(.06+rnd()*.9),f3(6+rnd()*11),...l.map(f3)];D.stains.push(s);if(D.stains.length>36){D.stains.shift()}const c=bg.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);stain(c,s)};
const f3=v=>Math.round(v*1000)/1000;

/* where the eye goes: near to the thing that is being painted */
const aim=now=>{let b=null;if(pic&&q&&(state==='job'||state==='lay'||state==='show'||state==='tin')){const it=pic.item(q.j.id);b=boxOf(it.parts.join(''))}
 if(b){const x0=Math.max(b[0],-20),x1=Math.min(b[0]+b[2],420),y0=Math.max(b[1],-40),y1=Math.min(b[1]+b[3],320),w=x1-x0,h=y1-y0,sh=state==='show',z=clamp(Math.min(S.w*.62/S.k/w,S.fh*(sh?.45:.66)/S.k/h),1,2.1);goal={x:(x0+x1)/2,y:(y0+y1)/2-(sh?S.fh*.23/S.k/z:0),z};if(z<1.03)goal={x:200,y:150,z:1}}else goal={x:200,y:150,z:1};
 if(state==='wall')goal={x:200,y:150,z:1};
 const k=S.k*goal.z,hw=S.w/2/k,mid=(S.fy+S.fh/2),up=mid/k,dn=(S.h-mid)/k;goal.x=EX.w>hw*2?clamp(goal.x,EX.x+hw,EX.x+EX.w-hw):200;goal.y=EX.y+up>EX.y+EX.h-dn?EX.y+EX.h/2:clamp(goal.y,EX.y+up,EX.y+EX.h-dn);if(now||RM){cam={...goal};dirty=true}};
const toS=(x,y)=>{const k=S.k*cam.z;return[S.w/2+(x-cam.x)*k,S.fy+S.fh/2+(y-cam.y)*k]},toU=(x,y)=>{const k=S.k*cam.z;return[(x-S.w/2)/k+cam.x,(y-S.fy-S.fh/2)/k+cam.y]};

/* ---- The wet paint in the bowl ----
   Every little square knows how much of each pot is in it and is coloured as real paint would be, so blue and yellow go green exactly where they touch.
   The stick pushes a stream function, which can only make the paint flow round, never pile up */
let N=84;const F={};
const wet=()=>{const n=N*N;F.ch=POTS.map(()=>null);F.a=[];F.t=new Float32Array(n);F.h=new Float32Array(n);F.p=new Float32Array(n);F.even=true;F.r=0;F.im=new ImageData(N,N);F.c=mk(N,N);F.x=F.c.getContext('2d',{willReadFrequently:true});F.still=0;const r=rng(9);F.n0=Array.from({length:7},()=>r()*6.28)};
const chan=p=>{if(!F.ch[p]){F.ch[p]=new Float32Array(N*N);F.a.push(p)}return F.ch[p]};
const fill1=()=>{/* even, from the bowl itself */F.ch=POTS.map(()=>null);F.a=[];if(bowl.t)bowl.c.forEach((v,p)=>{if(v>1e-6)chan(p).fill(v/bowl.t)});F.even=true;F.still=0};
const splat=(p,amt)=>{const f=amt/Math.max(bowl.t,amt),c=chan(p),R=N/2,rr=puddle()*R,a=rnd()*6.3,d=Math.sqrt(rnd())*rr*.45,x0=R+Math.cos(a)*d,y0=R+Math.sin(a)*d,s=Math.max(3.4,rr*Math.sqrt(f)*.8);
 if(F.a.length===1){c.fill(1)}else for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const e=Math.hypot(x-x0,y-y0)/s;if(e<1.25){const w=clamp((1.25-e)*3,0,1);for(const k of F.a)F.ch[k][i]*=1-w;c[i]+=w}}
 for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const e=Math.hypot(x-x0,y-y0)-s;F.h[i]+=Math.exp(-e*e*.16)*.5;F.p[i]+=Math.exp(-((x-x0-3)**2+(y-y0)**2)/(s*s*1.4))*(rnd()<.5?1:1)*1.2}
 if(F.a.length>1)F.even=false;F.still=0};
const puddle=()=>bowl.t?.4+.52*Math.sqrt(Math.min(1,bowl.t/(CAP*.62))):0;
const flow=(dt,dist)=>{if(!F.im)wet();const n=N,R=n/2,target=puddle();F.r+=(target-F.r)*Math.min(1,dt*9);const rr=F.r*R;if(rr<1){F.im.data.fill(0);F.x.putImageData(F.im,0,0);return}
 const moving=dist>0||F.still<70;if(dist>0)F.still=0;else F.still++;if(!moving&&F.even&&Math.abs(target-F.r)<.004&&!F.dirty)return;F.dirty=false;
 const P=F.p,H1=F.h,sx=R+stick.x*R,sy=R+stick.y*R,s2=2*(R*.2)**2;const damp=.9;
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const dx=x-sx,dy=y-sy,g=dist>0?Math.exp(-(dx*dx+dy*dy)/s2):0;P[i]=P[i]*damp+g*(stick.vx*dy-stick.vy*dx)*.62;H1[i]=H1[i]*.985;if(g>.02){const d=Math.sqrt(dx*dx+dy*dy);H1[i]+=(Math.exp(-((d-R*.15)**2)/14)*.5-Math.exp(-d*d/22)*.7)*Math.min(1,dist*7)*.35}}
 const list=F.even?[H1]:[...F.a.map(p=>F.ch[p]),H1],T0=F.t,vx1=F.vx||(F.vx=new Float32Array(n*n)),vy1=F.vy||(F.vy=new Float32Array(n*n));
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x,d=((x-R)**2+(y-R)**2)/(rr*rr),m=d<1?(1-d)*1.35:0,mm=m>1?1:m;vx1[i]=clamp((P[i+n]-P[i-n])*.5*mm,-5,5);vy1[i]=clamp(-(P[i+1]-P[i-1])*.5*mm,-5,5)}
 for(const A of list){T0.set(A);for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x,u=vx1[i],v=vy1[i];if(u*u+v*v<1e-4)continue;const X1=clamp(x-u,0,n-1.01),Y1=clamp(y-v,0,n-1.01),x0=X1|0,y0=Y1|0,fx=X1-x0,fy=Y1-y0,k=y0*n+x0;A[i]=(T0[k]*(1-fx)+T0[k+1]*fx)*(1-fy)+(T0[k+n]*(1-fx)+T0[k+n+1]*fx)*fy}}
 if(!F.even){const k=bowl.u===0?Math.min(1,dt*5):1-Math.exp(-dist/7)+dt*.012;let off=0;for(const p of F.a){const A=F.ch[p],m=bowl.c[p]/bowl.t;for(let i=0;i<A.length;i++){const d=m-A[i];A[i]+=d*k;if(d>off)off=d;else if(-d>off)off=-d}}if(off<.006&&bowl.u===0)fill1()}
 /* colour */
 const I=F.im.data,m=EYE,L=F.even?lin(bowl):null,ps=F.a,np=ps.length,ks=new Float64Array(np*NB);for(let a=0;a<np;a++)for(let b=0;b<NB;b++)ks[a*NB+b]=POTS[ps[a]].k*POTS[ps[a]].ks[b];const kk=ps.map(p=>POTS[p].k),cs=ps.map(p=>F.ch[p]);
 const e0=L&&L.map(v=>lin2(v)*255);
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const dx=x-R+.5,dy=y-R+.5,d=Math.sqrt(dx*dx+dy*dy),an=Math.atan2(dy,dx),edge=rr*(1+.035*Math.sin(an*3+F.n0[0])+.03*Math.sin(an*5+F.n0[1])+.02*Math.sin(an*2+F.n0[2])),o=i*4;if(d>edge+1||d>R-.5){I[o+3]=0;continue}
  let r,g,b;if(L){r=e0[0];g=e0[1];b=e0[2]}else{let w=0;for(let a=0;a<np;a++)w+=cs[a][i]*kk[a];w=w>1e-9?1/w:0;r=g=b=0;for(let z=0;z<NB;z++){let s=0;for(let a=0;a<np;a++)s+=cs[a][i]*ks[a*NB+z];s*=w;const f=1+s-Math.sqrt(s*s+2*s);r+=m[0][z]*f;g+=m[1][z]*f;b+=m[2][z]*f}r=SRGB[r<0?0:r>1?1023:r*1023|0];g=SRGB[g<0?0:g>1?1023:g*1023|0];b=SRGB[b<0?0:b>1?1023:b*1023|0]}
  const up=i>n&&x?H1[i-n-1]:0,dn=i<n*n-n-1?H1[i+n+1]:0,rim=d>edge-5?(d-edge+5)/5:0,lit=clamp((up-dn)*46,-38,46)-(dx+dy>0?1:-1)*rim*rim*16;I[o]=r+lit;I[o+1]=g+lit;I[o+2]=b+lit;I[o+3]=d>edge?255*(edge+1-d):255}
 F.x.putImageData(F.im,0,0)};
const SRGB=new Uint8ClampedArray(1024);for(let i=0;i<1024;i++)SRGB[i]=Math.round(255*lin2(i/1023));

/* ---- A job ---- */
const speak=(t,long=4)=>{say={t,a:0,z:long}};
const start=(keep)=>{if(!visit)bare();NIGHT=visit?visit.N:nightAt(D.n);const jn=visit?visit.j:D.j;JOB=NIGHT.jobs[jn];const nk=keyOf(NIGHT);if(!pic||pic.nk!==nk||pic.pk!==picOf(NIGHT))pic=new Pic(nk,picOf(NIGHT),pxu());
 q=ready(JOB,(visit?500:0)+D.n*10+jn+1);left={...q.left};if(!keep){bowl=newBowl();wet()}part=0;first=null;got=[];dabbed=false;state='job';stT=0;res=null;dabs=null;peek=q.j.tw==='mem'?3.6:0;lampOff=0;idle=0;shown=0;pour=null;
 const c=D.cur;if(!visit&&!keep&&c&&c.n===D.n&&c.j===D.j){bowl.c=c.c.slice();bowl.t=bowl.c.reduce((a,b)=>a+b,0);bowl.u=c.u;bowl.n=c.k;bowl.g=c.g;part=Math.min(c.part,Math.max(0,q.parts.length-1));first=c.first;if(part&&q.j.tw==='pair'&&!first)part=0;got=c.got;dabbed=c.dab;if(c.left)for(const p in left)left[p]=num(c.left[p],0,left[p],left[p]);fill1();F.dirty=true}
 for(const p of q.pots)if(!D.seen.includes(p)){D.seen.push(p);potHop[p]=1}
 speak(JOB.say||SAYS[(D.n+jn)%SAYS.length],6);sample();aim(firstFrame);dirty=true;bar();keepCur()};
const SAYS=['Same as last year. Only different.','You remember me. I remember you.','The season has asked for this one.','Something for this weather, please.','I saw it once, in this light.','It has been a while. Not long enough.','New year, new coat.','Make it smell of the season.'];
const pxu=()=>clamp(S.k*DPR*1.35,1.3,W>1000?3.3:3);
const keepCur=()=>{if(visit||state!=='job'||!q)return;D.cur={n:D.n,j:D.j,c:bowl.c.map(f3),u:f3(bowl.u),k:f3(bowl.n),g:bowl.g,part,first:first&&first.map(f3),left:{...left},dab:dabbed,got}};
const save=()=>{keepCur();D.mute=mute;try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
/* what the customer holds up */
const sample=()=>{sampleC=null;if(!q||!G.ss||q.j.free)return;const p=q.parts[part],l=p?p.lab:first;if(!l)return;const it=pic.item(q.j.id),d0=it.parts[Math.min(part,it.parts.length-1)],b=boxOf(d0),ok=b[2]<190&&b[3]<190&&b[2]/b[3]<2.3&&b[3]/b[2]<2.3&&!['net','win','star'].includes(q.j.id)&&it.parts.length<3,z=G.ss,s=z*1.5,c=mk(s*DPR,s*DPR),x=c.getContext('2d'),d=ok?d0:FLAKE,bb=ok?b:boxOf(FLAKE),k=z/Math.max(bb[2],bb[3]);x.scale(DPR,DPR);x.translate(s/2,s/2);
 const paint=(l,k,dd,bx,e,dx=0)=>{x.save();x.translate(dx,0);x.scale(k,k);x.translate(-bx[0]-bx[2]/2,-bx[1]-bx[3]/2);x.shadowColor='rgba(20,22,44,.4)';x.shadowBlur=5;x.shadowOffsetY=3*DPR;x.fillStyle=css(l);x.fill(P2(dd));x.shadowColor='transparent';x.clip(P2(dd));for(const o of strokesFor(bx,0,e))lay(x,o,{l,u:0});x.restore();x.save();x.translate(dx,0);x.scale(k,k);x.translate(-bx[0]-bx[2]/2,-bx[1]-bx[3]/2);x.strokeStyle=INK;x.lineWidth=1.3/k;x.stroke(P2(dd));x.restore()};
 if(q.near)paint(labOf(q.near),z*1.3/76,FLAKE,boxOf(FLAKE),5);if(q.j.tw==='pair'&&part===1)paint(l,k*.72,d,bb,3,-z*.34);else paint(l,k*(q.near?.72:1),d,bb,3);sampleC={c,s,d,bb,k}};

const undo=()=>({c:bowl.c.slice(),t:bowl.t,u:bowl.u,n:bowl.n,g:bowl.g,left:{...left}}),back=s=>{bowl={c:s.c,t:s.t,u:s.u,n:s.n,g:s.g};left=s.left;fill1();if(bowl.u>0)F.even=true;F.dirty=true;if(!bowl.t)wet()};
const canPour=p=>left[p]===undefined||left[p]>0;
const dropIn=(p,amt,loud=1)=>{if(state==='show'||state==='lay')return;if(left[p]!==undefined){amt=Math.min(amt,left[p]);if(amt<=0){potHop[p]=.6;SND.odd();return}left[p]=Math.round((left[p]-amt)*1000)/1000}const was=bowl.t;addTo(bowl,p,amt,rnd);D.drops+=amt;idle=0;if(!was)F.r=.05;
 if(loud){potHop[p]=1;const b=potXY(p);SND.hop();fly.push({p,amt,t:0,x:b.x+b.w/2,y:b.y+6})}else splat(p,amt);if(dabs&&dabs.t>.1)dabs.old=1};
const stirBy=dx=>{const d=dx/G.R;stick.on=.6;stick.p+=Math.abs(d)*1.25;stick.tx=clamp((stick.tx??stick.x)+d,-.66,.66);stick.d=(stick.d||0)+Math.abs(d);idle=0};
const rinse=()=>{if(!bowl.t)return;SND.rinse();addStain();const l=labOf(lin(bowl));for(let i=0;i<14;i++)bit(G.rx,G.ry,l,3);bowl=newBowl();wet();fly=[];dabs=null;left={...q?.left};rinsed=1;save()};
const bit=(x,y,l,v=5,r=0)=>{if(bits.length<140)bits.push({x,y,vx:(rnd()-.5)*v*60,vy:(-rnd()*1.1-.2)*v*50,r:r||2+rnd()*4,c:css(l),t:.6+rnd()*.7})};
const dab=()=>{if(!bowl.t){nudge();return}if(q.j.free)return;dabbed=true;const w=labOf(lin(bowl)),d=dried(w,bowl.c);dabs={w,d:q.j.tw==='dry'?d:w,t:0,a:rnd()*6};SND.dab();idle=0;D.told.dab=1};
const nudge=()=>{for(const p of q.pots)potHop[p]=.7+rnd()*.3;SND.hop();shake=.3};
const serve=()=>{if(!bowl.t){nudge();return}const o=judge(q,part,bowl,first),it=pic.item(q.j.id),a={l:o.lab.map(f3),s:bowl.u>.08?bowl.c.map((v,p)=>v>0?labOf(mixLin(vec({[POTS[p].id]:1}))).map(f3):0).filter(Boolean):[],u:f3(bowl.u),b:D.brush,e:(rnd()*1e8)|0,n:o.n,g:bowl.g,k:nameOf(o.lab,D.jobs)};
 o.adv=!q.j.free&&q.parts[part]?advice(bowl,q.parts[part].lab,q.pots,q.j.tw==='dry'):null;state='lay';stT=0;res={o,a,it,p:part};pic.begin(it,part,a);SND.swish();say=null;aim();pour=null};
const laid=()=>{const nk=keyOf(NIGHT),id=q.j.id;D.art[nk]??={};D.art[nk][id]??=[];D.art[nk][id][part]=res.a;if(part===0)for(let i=res.it.parts.length;i<3;i++)delete D.art[nk][id][i];got[part]=res.o.n;if(!worst||part===0||res.o.n<worst.n)worst={n:res.o.n,why:res.o.why,p:part};const parts=Math.max(1,q.parts.length);const rid=it=>it;
 if(part+1<parts){first=res.o.lab;part++;state='job';stT=0;dabs=null;if(got[part-1]>=94)SND.good();else SND.chord(bowl.c);burst(res,14);if(q.j.tw==='pair')speak(NOTSAME[D.jobs%NOTSAME.length]);sample();if(!q.parts[part])F.dirty=true;save();return}
 const n=tenth(got.reduce((a,b)=>a+b,0)/got.length),why=worst.why,fr=q.j.free;res.n=n;res.stars=fr?2:starsOf(n);res.dare=null;if(q.j.dare){res.dare=q.j.dare==='few'?bowl.n<=q.few+.01:q.j.dare==='nodab'?!dabbed:n>=90}if(q.rival)res.beat=n>q.rival;
 const w=fr?'free':n>=98?'best':n>=94?'good':q.rival&&n>=70?(res.beat?'beat':'lost'):n>=90&&why!=='stripy'?'near':why,L=SAY[w]||SAY.near;res.word=w;if(worst.p!==part)res.o.adv=null;else if(why==='glitless'||why==='glitmore')res.o.adv={p:PI.glit,s:why==='glitless'?1:-1};res.line=L[Math.floor(rnd()*L.length)];res.mood=fr?'good':n>=98?'best':n>=90?'good':n>=80?'ok':n>=66?(['loud','pink','green','glitmore'].includes(w)?'shock':'odd'):['dark','loud','cold'].includes(w)?'shock':'meh';
 const st=D.st[nk]??={},be=D.best[nk]??={};const firstGo=!(id in st);/* after 'Again' the tin is still owed */const same=!!(D.done&&D.done.n===D.n&&D.done.j===D.j),newGo=firstGo||!!(!visit&&NIGHT.season&&!same);res.new=newGo||!!(!visit&&D.done&&D.done.f&&D.done.n===D.n&&D.done.j===D.j);res.up=Math.max(0,res.stars-(st[id]||0));st[id]=Math.max(st[id]||0,res.stars);res.record=!fr&&be[id]!==undefined&&n>be[id];if(!fr)be[id]=Math.max(be[id]||0,n);if(!fr&&newGo)D.eye=[...D.eye,n].slice(-10);D.jobs++;
 state='show';stT=0;shown=0;aim();res.st=0;speak(res.line,99);addStain();D.cur=null;if(!visit)D.done={n:D.n,j:D.j,l:res.a.l,f:res.new,s:res.dare===true||res.beat===true};save()};
const NOTSAME=['And the other one? Nearly, but not quite.','Now its twin. A little different.'];
const burst=(r,n)=>{const b=boxOf(r.it.parts[r.p]),[x,y]=toS(clamp(b[0]+b[2]/2,0,400),clamp(b[1]+b[3]/2,-60,320));for(let i=0;i<n*(RM?.3:1);i++)bit(x+(rnd()-.5)*50,y+(rnd()-.5)*40,shade(r.a.l,(rnd()-.4)*.2),n>30?9:5,n>30?2+rnd()*6:0)};
/* the next customer, or something rattles in a tin */
const onward=()=>{if(visit){visit=null;state='look';openLook();return}
 if(res&&res.new&&!res.dug){res.dug=1;if(D.done)D.done.f=false;const sure=res.dare===true||res.beat===true,i=dig(D.finds.map(f=>f[0]),D.since,sure,FINDS,rnd);if(i>=0){D.since=0;D.finds.push([i,res.a.l]);res.find=i;state='tin';stT=0;say=null;SND.tin();save();return}if(D.finds.length<FINDS.length)D.since++}
 D.cur=null;D.j++;if(D.j>=NIGHT.jobs.length)dusk();else{start();save()}};
const again=()=>{const b=bowl;start(1);bowl=b;left={...q.left};if(q.parts.length>1){bowl=newBowl();wet()}state='job';save()};
/* the night is done: the rest of the picture fills itself with thin washes of your own paints, and then it is morning */
const dusk=()=>{state='eve';bar();stT=0;say=null;const nk=keyOf(NIGHT);if(NIGHT.season)D.wash=D.wash.filter(n=>n!==nk);evening={list:pic.items.filter(i=>i.id==='@'&&pic.wash(i)),i:0,t:0,card:0};if(D.wash.includes(nk))evening.list=[];else D.wash.push(nk);D.j=0;D.n++;D.cur=null;q=null;D.bare=D.n;aim();save()};
/* a season that comes round again begins on bare paper, also when the page was closed in between */
const bare=()=>{if(D.bare!==D.n)return;D.bare=-1;const N0=nightAt(D.n),nk=N0.id;if(N0.season&&(D.art[nk]||D.wash.includes(nk))){delete D.art[nk];D.wash=D.wash.filter(n=>n!==nk);pic=null}};
const nextNight=()=>{bare();panel('');start();save()};

/* ---- Fingers. Tap, hold, slide sideways. Up and down belong to the feed ---- */
let P=null;
const inR=(x,y,r)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
const list=()=>state==='wall'?wallPots():q?q.pots:[];
const potXY=p=>{const a=list(),i=a.indexOf(p),w=Math.min(G.tw>480?104:74,G.tw/a.length),x0=G.tx+(G.tw-w*a.length)/2;return{x:x0+i*w,y:G.potY,w,h:G.potH}};
const what=(x,y)=>{if(state==='job'||state==='wall'){for(const p of list()){const r=potXY(p);if(inR(x,y,{x:r.x,y:r.y-6,w:r.w,h:r.h+14}))return{k:'pot',p}}if(Math.hypot(x-G.rx,y-G.ry)<25&&bowl.t)return{k:'rinse'}
  if(Math.hypot(x-G.bx,y-G.by)<G.R+14)return{k:'bowl'};if(state==='wall')return y<S.h&&x<S.w?{k:'wall'}:{k:''};if(q.j.tw==='lamp'&&Math.hypot(x-lampAt()[0],y-lampAt()[1])<34)return{k:'lamp'};if(x>G.bx+G.R+12&&y>T.y-8&&y<G.potY&&x>T.x)return{k:'who'};if(x<S.w&&y<S.h)return{k:'thing'};return{k:''}}
 if(state==='show'){if(Math.hypot(x-G.rx,y-G.ry)<34&&!wide||inR(x,y,againR()))return{k:'again'};return{k:'on'}}return{k:'on'}};
const againR=()=>({x:G.tx+4,y:G.potY+G.potH/2-24,w:128,h:48}),nextR=()=>({x:G.tx+144,y:G.potY+G.potH/2-26,w:G.tw-148,h:52});
const lampAt=()=>[G.bx-G.R*.2,G.by-G.R-22+(wide?-6:0)];
const tap=(w,x,y)=>{idle=0;if(w.k==='pot')dropIn(w.p,1);else if(w.k==='rinse')rinse();else if(w.k==='bowl'){state==='wall'?0:q.j.free?serveHint():dab()}else if(w.k==='lamp'){lampOff=lampOff>0?0:4;SND.moth()}else if(w.k==='who'){if(q.j.tw==='mem'&&peek<=0){peek=1.8;SND.page()}else speak(say&&say.a<say.z?hintLine():JOB.say||'…',4),SND.dab();marksOn=6}else if(w.k==='thing'){serve()}else if(w.k==='wall')wallTap(x,y,x);
 else if(w.k==='again'){if(stT>.3)again()}else if(w.k==='on'){if(state==='show'){if(stT<.35)return;if(shown<res.n-.05&&stT<1.1){stT=1.2;return}onward()}else if(state==='tin'){if(!res.open){res.open=stT;SND.find(FINDS[res.find].r);for(let i=0;i<(FINDS[res.find].r?50:18);i++)bit(G.bx,G.by-20,shade(res.a.l,rnd()*.2-.1),FINDS[res.find].r?9:5)}else if(stT-res.open>.5){state='show';onward()}}}};
let marksOn=0,worst=null;const serveHint=()=>{shake=.25},hintLine=()=>{if(q.j.free)return'Anything. Really. Anything.';if(!q.parts[part])return'Alike, but not the same.';if(!bowl.t)return'These went into it.';const v=wrong(labBowl(bowl,q.j.tw==='dry'),q.parts[part].lab),d=far(labBowl(bowl,q.j.tw==='dry'),q.parts[part].lab);return d<.03?'That looks right to me.':{light:'It should be darker.',dark:'It should be lighter.',warm:'It should be colder.',cold:'It should be warmer.',grey:'It should be brighter.',loud:'It should be quieter.',green:'Less green.',pink:'Less pink.'}[v]};
const down=e=>{if(P||!e.isPrimary)return;wake();const x=e.clientX,y=e.clientY;P={id:e.pointerId,x,y,lx:x,t:performance.now(),m:0,w:what(x,y),s:undo(),pd:D.drops}};
const letGo=()=>{/* the finger was never ours, or was taken away: as if it had not happened */if(P&&P.m==='pour'){back(P.s);D.drops=P.pd;pour=null}P=null;pour=null;wallLine=null};
const move=e=>{if(!P||P.id!==e.pointerId)return;const x=e.clientX,y=e.clientY,dx=x-P.x,dy=y-P.y,held=performance.now()-P.t;
 if(!P.m){if(held<250&&Math.abs(dy)>=8&&Math.abs(dy)>=Math.abs(dx)){letGo();return}if(Math.abs(dx)>8&&(Math.abs(dx)>Math.abs(dy)||held>=250)){P.m=P.w.k==='wall'?'line':'stir';P.lx=x}}
 if(P.m==='stir'&&(state==='job'||state==='wall')){stirBy(x-P.lx)}if(P.m==='line')wallLine=[P.x,P.y,x];P.lx=x};
const up=e=>{if(!P||P.id!==e.pointerId)return;const p=P;P=null;if(e.type==='pointercancel'){P=p;letGo();return}pour=null;if(p.m==='line'){wallTap(p.x,p.y,e.clientX);wallLine=null}else if(!p.m)tap(p.w,p.x,p.y);if(state==='job')save()};
cv.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);window.addEventListener('blur',()=>letGo());cv.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||panelOn)return;const k=e.key;if((k===' '||k==='Enter')&&e.target.closest&&e.target.closest('button'))return;const n=+k;wake();if(k==='m')setMute(!mute);else if(state==='job'||state==='wall'){if(n>=1&&n<=list().length){if(!e.repeat||n)dropIn(list()[n-1],1)}else if(k==='ArrowLeft'||k==='ArrowRight'){stirBy((k==='ArrowLeft'?-1:1)*G.R*.45);e.preventDefault()}else if(k==='r')rinse();else if((k===' '||k==='Enter')&&state==='job'&&!e.repeat){serve();e.preventDefault()}}else if((k===' '||k==='Enter')&&!e.repeat){tap({k:'on'});e.preventDefault()}});

/* ---- The free wall ---- */
let wallC=null,wallLine=null,wallBack=null;
const WN='wall',wallPots=()=>{const a=D.seen.slice().sort((x,y)=>x-y),n=7;return a.slice(wallPage*n,wallPage*n+n)};
const wallOp=(c,w)=>{const[x,y,x2,b,l,m,k,e]=w,z=26,a={l:[l,m,k],u:0,b};c.save();if(Math.abs(x2-x)<6){c.beginPath();const r=rng(e);for(let i=0;i<12;i++){const t=i/12*6.283,q=z*(.85+r()*.3);c.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}c.closePath();c.clip();for(const o of strokesFor([x-z,y-z,z*2,z*2],b,e))lay(c,o,a)}
 else{const p=Math.min(x,x2)-8,r=Math.max(x,x2)+8;c.beginPath();c.roundRect?c.roundRect(p,y-15,r-p,30,13):c.rect(p,y-15,r-p,30);c.clip();for(const o of strokesFor([p-4,y-16,r-p+8,32],b,e))lay(c,o,a)}c.restore()};
const wallMake=()=>{const px=pxu();wallC=mk(EX.w*px,EX.h*px);const c=wallC.getContext('2d');c.setTransform(px,0,0,px,-EX.x*px,-EX.y*px);c.strokeStyle='rgba(60,64,90,.13)';c.lineWidth=1;for(let y=EX.y,i=0;y<EX.y+EX.h;y+=22,i++){c.beginPath();c.moveTo(EX.x,y);c.lineTo(EX.x+EX.w,y+Math.sin(i)*1.5);c.stroke();for(let x=EX.x+(i%2)*24;x<EX.x+EX.w;x+=48){c.beginPath();c.moveTo(x,y);c.lineTo(x+1,y+22);c.stroke()}}for(const w of D.wall)wallOp(c,w)};
const wallTap=(x,y,x2)=>{if(!bowl.t){for(const p of list())potHop[p]=.7;SND.hop();return}const[a,b]=toU(x,y),[c]=toU(x2,y),l=labOf(lin(bowl)),w=[f1(a),f1(b),f1(c),D.brush,...l.map(f3),(rnd()*1e7)|0];D.wall.push(w);if(D.wall.length>260)D.wall.shift();const g=wallC.getContext('2d');wallOp(g,w);dirty=true;SND.swish();const[sx,sy]=[x2,y];for(let i=0;i<5;i++)bit(sx,sy,l,3);save()};
const goWall=()=>{panel('');keepCur();visit=null;if(state==='job')save();state='wall';say=null;$('wb').textContent=BRUSHES[D.brush].n;q=null;bowl=newBowl();wet();wallPage=0;wallMake();aim(1);bar();dirty=true};
const leaveWall=()=>{state='job';wallC=null;bar();start()};

/* ---- Drawing the table ---- */
const rr=(x,y,w,h,r)=>{X.beginPath();X.roundRect?X.roundRect(x,y,w,h,r):X.rect(x,y,w,h)};
const mark=(p,x,y,s,col=INK,c=X)=>{c.save();c.translate(x,y);c.scale(s/20,s/20);c.strokeStyle=col;c.lineWidth=1.9;c.lineCap=c.lineJoin='round';c.stroke(P2(MARK[POTS[p].id]));c.restore()};
const PLAB=POTS.map(p=>labOf(mixLin(vec({[p.id]:1}))));
const scene=()=>{if(dirty){dirty=false;const k=S.k*cam.z,px=state==='wall'?wallC.width/EX.w:pic.px,c=vx;c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle=PAPER;c.fillRect(0,0,S.w,S.h);c.fillStyle=paperP(c);c.fillRect(0,0,S.w,S.h);const[a,b]=toS(EX.x,EX.y);for(const q of state==='wall'?[wallC]:pic.job?[pic.paint,pic.live,pic.lines]:[pic.one()])c.drawImage(q,a,b,EX.w*k,EX.h*k);
  const L=NIGHT&&NIGHT.season&&state!=='wall'&&{spring:'255,238,246',summer:'255,240,196',autumn:'255,214,160',winter:'206,224,255'}[NIGHT.id];if(L){c.globalCompositeOperation='multiply';c.fillStyle=`rgba(${L},.75)`;c.fillRect(0,0,S.w,S.h);c.globalCompositeOperation='source-over'}
  const g=c.createLinearGradient(0,0,0,Math.max(70,S.fy+16));g.addColorStop(0,'rgba(51,54,74,.2)');g.addColorStop(1,'rgba(51,54,74,0)');c.fillStyle=g;c.fillRect(0,0,S.w,S.fy+16)}
 X.drawImage(view,0,0,S.w,S.h)};
let pap=null;const paperP=c=>{if(!pap){pap=mk(128,128);const x=pap.getContext('2d'),r=rng(4);for(let i=0;i<900;i++){x.fillStyle=r()<.5?'rgba(120,110,90,.05)':'rgba(255,255,255,.5)';x.fillRect(r()*128,r()*128,1+r()*2,1)}}return c.createPattern(pap,'repeat')};
const edge=()=>{X.save();X.fillStyle='rgba(18,20,40,.32)';X.beginPath();if(wide){X.moveTo(S.w,0);for(let y=0;y<=H+20;y+=20)X.lineTo(S.w+4+Math.sin(y*.13)*1.8+Math.sin(y*.05)*2,y);X.lineTo(S.w-3,H);X.lineTo(S.w-3,0)}else{X.moveTo(0,S.h-2);for(let x=0;x<=W+20;x+=20)X.lineTo(x,S.h+5+Math.sin(x*.13)*1.6+Math.sin(x*.05)*2);X.lineTo(W,S.h-2)}X.fill();X.restore()};

/* the bowl, with its two needles: light to dark over the top, cold to warm below */
const arcAt=(v,low)=>low?Math.PI-(.17+v*.66)*Math.PI:Math.PI+(.14+v*.72)*Math.PI;
const lv=l=>clamp((l-.16)/.84,0,1),wv=w=>clamp((w+.2)/.42,0,1);
const needleAt=(v,low,kind,hot)=>{const a=arcAt(v,low),r=G.R+15,x=G.bx+Math.cos(a)*r,y=G.by+Math.sin(a)*r;X.save();X.translate(x,y);X.rotate(a+Math.PI/2);
 if(kind==='want'){X.strokeStyle='#fff';X.lineWidth=3;X.lineJoin='round';X.beginPath();X.moveTo(-7,-9);X.lineTo(-7,4);X.lineTo(7,4);X.lineTo(7,-9);X.stroke();if(hot){X.fillStyle='rgba(255,240,170,.9)';X.fillRect(-5,-7,10,9)}}
 else{X.fillStyle=kind==='dry'?'rgba(255,255,255,.0)':INK;X.strokeStyle='#fff';X.lineWidth=kind==='dry'?2:1.6;X.beginPath();X.moveTo(0,8);X.lineTo(-5,-6);X.quadraticCurveTo(0,-11,5,-6);X.closePath();X.fill();X.stroke()}X.restore()};
const bowlDraw=t=>{const{bx,by,R}=G,r0=R+15;X.fillStyle='rgba(18,20,40,.34)';X.beginPath();X.ellipse(bx+3,by+9,r0+9,r0+7,0,0,7);X.fill();
 X.fillStyle='#e8e5dc';X.beginPath();X.arc(bx,by,r0+9,0,7);X.fill();X.fillStyle='#7d8598';X.beginPath();X.arc(bx,by,r0+6,0,7);X.fill();X.fillStyle='#fdfcf7';X.beginPath();X.arc(bx,by,R+3,0,7);X.fill();
 /* the rings the needles run on */X.lineWidth=5;X.lineCap='round';for(const low of[0,1]){const a=arcAt(0,low),b=arcAt(1,low),g=X.createLinearGradient(bx-R,0,bx+R,0);if(low){g.addColorStop(0,'#b9d4ee');g.addColorStop(1,'#f3c39a')}else{g.addColorStop(0,'#30323f');g.addColorStop(1,'#fbfaf4')}X.strokeStyle=g;X.beginPath();X.arc(bx,by,r0,a,b,!!low);X.stroke()}
 const ends=(v,low,f)=>{const a=arcAt(v,low);X.save();X.translate(bx+Math.cos(a)*r0,by+Math.sin(a)*r0);X.strokeStyle='#fff';X.lineWidth=2;f();X.restore()};ends(-.105,1,()=>{for(let i=0;i<3;i++){X.rotate(Math.PI/3);X.beginPath();X.moveTo(-6,0);X.lineTo(6,0);X.stroke()}});ends(1.105,1,()=>{X.beginPath();X.moveTo(0,-8);X.bezierCurveTo(7,-2,6,7,0,7);X.bezierCurveTo(-6,7,-6,1,-2,-2);X.bezierCurveTo(-1,0,0,-3,0,-8);X.stroke()});
 X.save();X.beginPath();X.arc(bx,by,R+1,0,7);X.clip();X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';X.drawImage(F.c,bx-R-1,by-R-1,R*2+2,R*2+2);
 if(bowl.t){X.fillStyle='rgba(255,255,255,.2)';X.beginPath();X.ellipse(bx-F.r*R*.42,by-F.r*R*.55,F.r*R*.32,F.r*R*.1,-.55,0,7);X.fill()}
 if(bowl.g){const r=rng(17);for(let i=0;i<bowl.g*4;i++){const a=r()*6.3+t*.02*(r()-.5)*4,d=Math.sqrt(r())*R*F.r*.88,x=bx+Math.cos(a)*d,y=by+Math.sin(a)*d,s=1.6+Math.abs(Math.sin(t*(1.5+r()*3)+i))*3;X.fillStyle=i%3?'#fffce8':'#ffe08a';X.save();X.translate(x,y);X.fill(P2(starP(0,0,Math.round(s*2)/1.4,.3,4)));X.restore()}}
 X.fillStyle='rgba(30,34,60,.1)';X.beginPath();X.arc(bx,by,R+2,0,7);X.arc(bx+2,by+5,R+1,0,7,true);X.fill();X.restore();
 if(q&&!q.j.free&&(state==='job'||state==='lay'||state==='show')){const hide=q.j.tw==='mem'&&peek<=0&&state==='job',p=q.parts[part];if(p&&!hide){const w1=lv(p.lab[0]),w2=wv(warmOf(p.lab));needleAt(w1,0,'want',bowl.t&&Math.abs(w1-near[0])<.03);needleAt(w2,1,'want',bowl.t&&Math.abs(w2-near[1])<.05)}}
 if(bowl.t&&state!=='tin'&&state!=='eve'){const sh=bowl.u*.02*Math.sin(t*9);needleAt(clamp(needle.l+sh,0,1),0,'is');needleAt(clamp(needle.w-sh,0,1),1,'is');if(dabs&&q?.j.tw==='dry'&&dabs.t>.4){needleAt(lv(dabs.d[0]),0,'dry');needleAt(wv(warmOf(dabs.d)),1,'dry')}}
 /* the stick */if(bowl.t&&state!=='show'&&state!=='tin'){const x=bx+stick.x*R,y=by+stick.y*R;X.save();X.translate(x,y);X.lineCap='round';X.strokeStyle='rgba(18,20,40,.25)';X.lineWidth=9;X.beginPath();X.moveTo(4,5);X.lineTo(R*.72,R*.72);X.stroke();const g=X.createLinearGradient(0,-6,8,6);g.addColorStop(0,'#e9c48c');g.addColorStop(1,'#a8743d');X.strokeStyle=g;X.lineWidth=8;X.beginPath();X.moveTo(0,0);X.lineTo(R*.74,R*.6);X.stroke();X.strokeStyle='rgba(255,255,255,.45)';X.lineWidth=1.6;X.beginPath();X.moveTo(3,-1);X.lineTo(R*.72,R*.55);X.stroke();X.fillStyle=css(shade(labOf(lin(bowl)),-.03));X.beginPath();X.ellipse(1,1,7,6,.6,0,7);X.fill();X.restore()}};
const potDraw=(p,t)=>{const r=potXY(p),hop=potHop[p]||0,l=PLAB[p],h=r.h-10,w=Math.min(r.w-8,Math.max(46,h*.95)),cx=r.x+r.w/2,dx=G.bx-cx,press=P&&P.w.k==='pot'&&P.w.p===p&&P.m!=='stir',tilt=(press?.13:0)+(pour&&P&&P.w.p===p?.2:0)*Math.sign(dx||1),empty=!canPour(p);
 X.save();X.fillStyle='rgba(18,20,40,.3)';X.beginPath();X.ellipse(cx,r.y+r.h-1,w*.52,6,0,0,7);X.fill();X.translate(cx,r.y+r.h-3-Math.sin(clamp(hop,0,1)*Math.PI)*13);X.rotate(tilt*(dx<0?-1:1)*(press?1:1));const y0=-h,bw=w/2;
 X.fillStyle=empty?'#a9a69e':'#ece7da';X.strokeStyle=INK;X.lineWidth=1.6;X.beginPath();X.moveTo(-bw,y0+9);X.lineTo(-bw+3,-5);X.quadraticCurveTo(0,4,bw-3,-5);X.lineTo(bw,y0+9);X.closePath();X.fill();X.stroke();
 /* the paint itself, down over the rim: no two run the same way */const c=css(l),d=css(shade(l,-.09));X.fillStyle=c;if(!empty){const rn=rng(p*7+3);X.beginPath();X.moveTo(-bw+1,y0+9);for(let i=0;i<4;i++){const x0=-bw+1+i*(w-2)/4,x1=x0+(w-2)/4,dd=4+rn()*h*.3;X.bezierCurveTo(x0,y0+9+dd*1.3,x1,y0+9+dd*1.3,x1,y0+9+2)}X.lineTo(bw-1,y0+9);X.closePath();X.fill()}
 X.fillStyle=empty?'#77756f':d;X.beginPath();X.ellipse(0,y0+9,bw,7.5,0,0,7);X.fill();X.stroke();if(!empty){X.fillStyle=c;X.beginPath();X.ellipse(0,y0+10,bw-3.5,5,0,0,7);X.fill();X.fillStyle='rgba(255,255,255,.5)';X.beginPath();X.ellipse(-bw*.35,y0+8,bw*.26,1.5,-.1,0,7);X.fill()}
 const ms=clamp(Math.min(w*.46,h*.4),17,40),my=-h*.36;X.fillStyle='#fffdf6';X.strokeStyle='rgba(51,54,74,.5)';X.lineWidth=1;X.beginPath();X.ellipse(0,my,ms*.72,ms*.66,0,0,7);X.fill();X.stroke();mark(p,0,my,ms);
 if(POTS[p].glit&&!RM)for(let i=0;i<4;i++){const a=t*1.4+i*1.6;X.fillStyle='#ffe08a';X.save();X.translate(Math.cos(a)*bw*.8,y0+Math.sin(a*1.3)*9);X.fill(P2(starP(0,0,Math.round(2+Math.sin(t*5+i)*1.5+1),.3,4)));X.restore()}
 if(left[p]!==undefined&&state!=='wall'){const n=Math.ceil(left[p]);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*8;X.fillStyle=c;X.strokeStyle='#fff';X.lineWidth=1.4;X.beginPath();X.arc(x,y0-5,3.2,0,7);X.fill();X.stroke()}}
 X.restore()};
const arcTo=(a,k)=>[a.x+(G.bx-a.x)*k,a.y+(G.by-a.y)*k-Math.sin(k*Math.PI)*34];
const falling=()=>{for(const f of fly){const k=clamp(f.t/.2,0,1),[x,y]=arcTo(f,k),[x1,y1]=arcTo(f,Math.max(0,k-.12));X.strokeStyle=css(PLAB[f.p]);X.lineCap='round';X.lineWidth=13-k*3;X.beginPath();X.moveTo(x1,y1);X.lineTo(x,y);X.stroke();X.fillStyle='rgba(255,255,255,.6)';X.beginPath();X.arc(x-2,y-3,2.4,0,7);X.fill()}
 if(pour&&P){const b=potXY(pour.p),a={x:b.x+b.w/2,y:b.y+6};X.strokeStyle=css(PLAB[pour.p]);X.lineCap='round';for(let i=0;i<14;i++){const[x,y]=arcTo(a,i/14),[x1,y1]=arcTo(a,(i+1)/14);X.lineWidth=6+Math.sin(clock*26-i*1.3)*1.6;X.beginPath();X.moveTo(x,y);X.lineTo(x1,y1);X.stroke()}}};
/* the customer, and what they hold up */
const guest=t=>{if(!q)return;const x=G.cx,y=T.y+(G.potY-T.y)/2+8,lx=state==='job'?-1:-.4,ly=state==='show'?-1:.1,mood=state==='show'||state==='tin'?res.mood:part&&got[0]>=90?'good':'ok',jump=state==='show'&&res.n>=94&&!RM?Math.abs(Math.sin(stT*7))*Math.max(0,1-stT/1.6)*12:0,inn=RM?0:Math.max(0,1-stT*3.2)*(state==='job'&&part===0?90:0);
 X.save();X.beginPath();X.rect(T.x-30,0,T.w+60,G.potY+2);X.clip();figure(X,q.j.who,x+inn,y-jump,G.cs,mood,t,{lx,ly});X.restore();
 const sx=G.sx,sy=T.y+(G.potY-T.y)*.5+2;if(q.j.free){if(state==='job')TXT('?',sx,sy,G.ss*.8,{f:SERIF,c:'#fff'})}
 else if(sampleC&&state!=='tin'){const hid=q.j.tw==='mem'&&peek<=0&&state==='job';X.save();X.translate(sx+inn*.6,sy+(RM?0:Math.sin(t*1.9)*1.5));if(!hid)X.drawImage(sampleC.c,-sampleC.s/2,-sampleC.s/2,sampleC.s,sampleC.s);else{X.fillStyle='#d8d3c6';X.strokeStyle=INK;X.lineWidth=1.6;X.save();X.scale(G.ss/80,G.ss/80);X.fill(P2(FLAKE));X.stroke(P2(FLAKE));X.restore();X.strokeStyle=INK;X.lineWidth=2.4;X.lineCap='round';X.beginPath();X.moveTo(-15,0);X.quadraticCurveTo(0,11,15,0);X.moveTo(-10,5);X.lineTo(-13,10);X.moveTo(0,7);X.lineTo(0,13);X.moveTo(10,5);X.lineTo(13,10);X.stroke()}
  if(q.j.tw==='pair'&&part===1&&state==='job'){/* its twin, in what the bowl holds now */const k=sampleC.k*.72,b=sampleC.bb;X.save();X.translate(G.ss*.36,0);X.scale(k,k);X.translate(-b[0]-b[2]/2,-b[1]-b[3]/2);X.fillStyle=bowl.t?css(labOf(lin(bowl))):PAPER;X.fill(P2(sampleC.d));X.strokeStyle=INK;X.lineWidth=1.3/k;X.stroke(P2(sampleC.d));X.restore();
   const y=G.ss*.62,w=G.ss*.98,at=v=>-w/2+clamp(v/(q.j.gap*2.6),0,1)*w;X.lineCap='round';X.strokeStyle='#dfe3ee';X.lineWidth=5;X.beginPath();X.moveTo(-w/2,y);X.lineTo(w/2,y);X.stroke();X.strokeStyle='#fff';X.lineWidth=3;X.beginPath();const g=at(q.j.gap);X.moveTo(g-7,y-9);X.lineTo(g-7,y+6);X.lineTo(g+7,y+6);X.lineTo(g+7,y-9);X.stroke();if(bowl.t){const n=at(far(labBowl(bowl),first));X.fillStyle=INK;X.strokeStyle='#fff';X.lineWidth=1.6;X.beginPath();X.moveTo(n,y+5);X.lineTo(n-5,y-9);X.lineTo(n+5,y-9);X.closePath();X.fill();X.stroke()}}
  if(dabs&&!hid){const k=clamp(dabs.t/(q.j.tw==='dry'?1.3:.2),0,1),l=dabs.w.map((v,i)=>v+(dabs.d[i]-v)*k),s=G.ss*.24;X.save();X.translate(q.near?0:-G.ss*.02,G.ss*.06);X.rotate(-.35);X.fillStyle=css(l);X.beginPath();X.ellipse(0,0,s*Math.min(1,dabs.t*8+.2),s*.62,0,0,7);X.fill();if(k<1){X.fillStyle=`rgba(255,255,255,${.5*(1-k)})`;X.beginPath();X.ellipse(-s*.3,-s*.22,s*.34,s*.1,-.2,0,7);X.fill()}X.restore()}
  /* what went into it, as marks: always on the first nights, later when asked */const p=q.parts[part];if(p&&!hid&&state==='job'&&(marksOn>0||(D.n<2&&!visit))){const a=p.c.map((v,i)=>v?i:-1).filter(i=>i>=0),y=G.ss*.66;a.forEach((i,k)=>{const x=(k-(a.length-1)/2)*25;X.fillStyle='rgba(255,253,246,.94)';X.beginPath();X.arc(x,y,11.5,0,7);X.fill();mark(i,x,y,15)})}
  if(q.j.glit&&!hid&&!(marksOn>0)){const y=G.ss*.66;for(let i=0;i<Math.max(q.j.glit,bowl.g);i++){const x=(i-(Math.max(q.j.glit,bowl.g)-1)/2)*15;X.save();X.translate(x,y);const s=P2(starP(0,0,7,.38,4));X.fillStyle=i<bowl.g?(i<q.j.glit?'#ffe08a':'#ff8d72'):'rgba(0,0,0,0)';X.strokeStyle='#fff';X.lineWidth=1.6;X.fill(s);X.stroke(s);X.restore()}}
  X.restore()}
};
const wrapT=(t,w,s)=>{X.font=`700 ${s}px ui-rounded,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;const o=[''];for(const k of t.split(' ')){const n=o[o.length-1]+(o[o.length-1]?' ':'')+k;if(X.measureText(n).width>w&&o[o.length-1])o.push(k);else o[o.length-1]=n}return o};
const bubble=()=>{if(!say||say.a>say.z)return;const w=Math.min(236,G.tw*.62),L=wrapT(say.t,w-24,15),h=L.length*19+14,x=G.tx+G.tw-w-2,y=wide?Math.max(IT+54,T.y+(G.potY-T.y)/2-G.cs*.56-h-16):S.h-h+14,k=RM?1:clamp(say.a*6,0,1);X.save();X.globalAlpha=Math.min(1,(say.z-say.a)*3)*k;X.translate(x+w*.8,y+h);X.scale(.9+.1*k,.9+.1*k);X.translate(-x-w*.8,-y-h);X.fillStyle='rgba(18,20,40,.25)';rr(x+1,y+4,w,h,14);X.fill();X.fillStyle='#fffdf6';rr(x,y,w,h,14);X.fill();X.beginPath();X.moveTo(x+w*.7,y+h-2);X.lineTo(x+w*.8,y+h+11);X.lineTo(x+w*.84,y+h-2);X.fill();L.forEach((l,i)=>TXT(l,x+w/2,y+17+i*19-(L.length>1?0:-.5),15,{w:700}));X.restore()};
const hand=(x,y,t,press)=>{X.save();X.translate(x,y);X.rotate(-.35);const s=1-(press?.1:0);X.scale(s*1.25,s*1.25);X.fillStyle='#fffdf6';X.strokeStyle=INK;X.lineWidth=2;X.lineJoin='round';const p=P2('M-5 2C-5 -4 5 -4 5 2L5 18C8 15 13 17 13 20C16 18 20 20 20 24C23 23 26 26 25 30L23 42C21 50 4 52 0 44L-12 29C-14 25 -9 21 -5 25Z');X.shadowColor='rgba(18,20,40,.4)';X.shadowOffsetY=3*DPR;X.shadowBlur=0;X.fill(p);X.shadowColor='transparent';X.stroke(p);X.restore()};
/* a hand shows the next move when nobody touches anything: soon on the first jobs, late afterwards */
const help=t=>{if(state!=='job'||P||panelOn)return;const early=D.n===0&&D.j<4&&!visit;if(idle<(early?2:D.n===0?7:14))return;const c=(idle%1.5)/1.5,pr=c>.35&&c<.6;
 if(!bowl.t){const w=q.parts[part];let p=q.pots[0];if(w){let m=0;for(const i of q.pots)if(w.c[i]>m){m=w.c[i];p=i}}const r=potXY(p);hand(r.x+r.w/2,r.y+r.h*.42+(pr?0:9),t,pr);return}
 if(bowl.u>.3){hand(G.bx+Math.sin(idle*4)*G.R*.7,G.by+6,t,1);return}
 const g=!q.j.free&&q.parts[part]&&advice(bowl,q.parts[part].lab,q.pots,0);if(early&&g&&g.s>0&&far(labBowl(bowl),q.parts[part].lab)>.07){const r=potXY(g.p);hand(r.x+r.w/2,r.y+r.h*.42+(pr?0:9),t,pr);return}
 const b=pic.box(q.j.id,Math.min(part,pic.item(q.j.id).parts.length-1)),[x,y]=toS(clamp(b[0]+b[2]/2,20,380),clamp(b[1]+b[3]/2,0,290));hand(clamp(x,30,S.w-40),clamp(y,S.fy,S.h-50)+(pr?0:9),t,pr)};
const target=t=>{if(state!=='job')return;const it=pic.item(q.j.id),d=it.parts[Math.min(part,it.parts.length-1)],k=S.k*cam.z,[a,b]=toS(0,0);X.save();X.beginPath();X.rect(0,0,S.w,S.h);X.clip();X.translate(a,b);X.scale(k,k);for(const f of pic.items)if(f.k>it.k)for(const o of f.parts){const c=new Path2D('M-900 -900L1300 -900L1300 1200L-900 1200Z');c.addPath(P2(o));X.clip(c,'evenodd')}const p=P2(d),ready=bowl.t&&bowl.u<.3;/* a sky has no edge to see: pencil hatching says where the paint goes */if(boxOf(d)[2]>300){X.save();X.clip(p);X.strokeStyle=ready?css(shade(labOf(lin(bowl)),-.05)):INK;X.globalAlpha=.3+(RM?0:.14*Math.sin(t*3));X.lineWidth=2/k;X.lineCap='round';const b=boxOf(d),y0=Math.max(b[1],-150),y1=Math.min(b[1]+b[3],350),r=rng(8);X.beginPath();for(let x=-70-(y1-y0);x<470;x+=17){const u=r()*20,w=y1-y0;for(let q=u;q<w;q+=74){X.moveTo(x+q,y1-q);X.lineTo(x+Math.min(w,q+46),y1-Math.min(w,q+46))}}X.stroke();X.restore()}X.strokeStyle='rgba(255,253,246,.95)';X.lineWidth=6/k;X.stroke(p);X.strokeStyle=ready?css(shade(labOf(lin(bowl)),-.08)):INK;X.lineWidth=(ready?3.4:2.4)/k;X.setLineDash([9/k,7/k]);X.lineDashOffset=RM?0:-t*14/k;X.stroke(p);X.restore()};
const brushAt=()=>{const j=pic.job;if(!j||!j.i)return;const o=j.ops[Math.min(j.i,j.ops.length-1)],u=o[0]==='s'||o[0]==='v'||o[0]==='r'?[o[3],o[4]]:[o[1],o[2]],b=boxOf(j.it.parts[j.p]),[x,y]=toS(clamp(u[0],b[0],b[0]+b[2]),clamp(u[1],b[1],b[1]+b[3]));X.save();X.translate(x,y);X.rotate(.6);X.fillStyle=css(j.a.l);X.beginPath();X.moveTo(-10,-12);X.quadraticCurveTo(-7,8,0,9);X.quadraticCurveTo(7,8,10,-12);X.fill();X.fillStyle='#b9bcc6';X.fillRect(-11,-24,22,13);X.fillStyle='#c58a4a';X.beginPath();X.moveTo(-8,-24);X.quadraticCurveTo(-4,-60,-4,-92);X.quadraticCurveTo(0,-98,4,-92);X.quadraticCurveTo(4,-60,8,-24);X.fill();X.restore()};
const drop3=(x,y,s,full,c)=>{X.save();X.translate(x,y);X.scale(s,s);X.beginPath();X.moveTo(0,-11);X.bezierCurveTo(4,-4,8,0,8,4);X.bezierCurveTo(8,13,-8,13,-8,4);X.bezierCurveTo(-8,0,-4,-4,0,-11);X.fillStyle=full?c:'rgba(255,253,246,.85)';X.fill();X.lineWidth=2.2;X.strokeStyle=INK;X.stroke();if(full){X.fillStyle='rgba(255,255,255,.7)';X.beginPath();X.ellipse(-3,3,1.6,3,.3,0,7);X.fill()}X.restore()};
const verdict=t=>{const cx=S.w/2,big=clamp(S.fh*.24,38,78),y=S.fy+big*.62,c=css(res.a.l),fr=q.j.free;const pop=RM?1:1+Math.max(0,.3-stT)*1.2;X.save();
 const n=fr?null:Math.min(res.n,shown),bw=Math.min(S.w-20,Math.max(230,big*3.6)),bh=big*1.02+66,by=S.fy-2;X.fillStyle='rgba(255,253,246,.9)';rr(cx-bw/2,by,bw,bh,18);X.fill();
 X.translate(cx,y);X.scale(pop,pop);TXT(fr?'Yours':n>=99.95?'100':n.toFixed(1),0,0,big,{f:SERIF,w:800});X.restore();
 if(!fr)for(let i=0;i<3;i++){const on=i<(res.st||0),s=on&&!RM?1+Math.max(0,.25-(stT-res.stT[i]))*3:1;drop3(cx+(i-1)*32,by+big*1.02+12,s*1.02,on,c)}else for(let i=0;i<2;i++)drop3(cx+(i-.5)*32,by+big*1.02+12,1.02,1,c);
 TXT('“'+res.a.k+'”',cx,by+big*1.02+42,17,{f:SERIF,w:700});
 if(stT>1.15){const L=[];if(res.record)L.push('Your best for this');if(res.dare===true)L.push('Dare done');else if(res.dare===false)L.push('Dare missed');if(q.rival)L.push(res.beat?`Beat the weasel’s ${q.rival}`:`The weasel had ${q.rival}`);let yy=by+bh+18;for(const l of L){X.font='800 14px system-ui';const w=X.measureText(l).width+24;X.fillStyle=INK;rr(cx-w/2,yy-13,w,26,13);X.fill();TXT(l,cx,yy+.5,14,{c:'#fff'});yy+=30}}
 /* one drop that would have helped */const g=res.o.adv;if(g&&stT>.9&&res.n<98){const x=G.sx,y=T.y+(G.potY-T.y)*.5+G.ss*.66;X.fillStyle='rgba(255,253,246,.96)';rr(x-34,y-15,68,30,15);X.fill();TXT(g.s>0?'+1':'−1',x-13,y+.5,17);mark(g.p,x+14,y,18)}
 if(stT>.5){const a=againR(),b=nextR();X.globalAlpha=clamp((stT-.5)*4,0,1);button(a,'Again',0);button(b,visit?'Done':D.j+1>=NIGHT.jobs.length?'Finish the night':'Next',1);X.globalAlpha=1}};
const button=(r,t,main)=>{X.fillStyle='rgba(18,20,40,.35)';rr(r.x,r.y+4,r.w,r.h,15);X.fill();X.fillStyle=main?'#ffd84d':'#fffdf6';rr(r.x,r.y,r.w,r.h,15);X.fill();TXT(t,r.x+r.w/2,r.y+r.h/2+1,main?20:17)};
const findDraw=(i,l,x,y,s,c=X)=>{const f=FINDS[i];c.save();c.translate(x,y);c.scale(s/40,s/40);c.lineJoin=c.lineCap='round';const p=P2(f.d);c.fillStyle=css(l);c.fill(p,'evenodd');c.strokeStyle=INK;c.lineWidth=1.5;c.stroke(p);c.restore()};
const tin=t=>{const x=G.bx+(wide?0:G.tw*.08),y=G.by,sh=res.open||RM?0:Math.sin(t*38)*3*(Math.sin(t*5)>0?1:0);X.save();X.translate(T.x+T.w/2,y);if(!res.open){X.rotate(sh*.03);X.fillStyle='rgba(18,20,40,.3)';X.beginPath();X.ellipse(0,48,46,9,0,0,7);X.fill();X.fillStyle='#ece7da';X.strokeStyle=INK;X.lineWidth=2;X.beginPath();X.moveTo(-38,-30);X.lineTo(-33,44);X.quadraticCurveTo(0,54,33,44);X.lineTo(38,-30);X.closePath();X.fill();X.stroke();X.fillStyle=css(res.a.l);X.beginPath();X.ellipse(0,-30,38,11,0,0,7);X.fill();X.stroke();X.fillRect(-20,-24,9,34);X.fillRect(8,-24,7,20);TXT('?',0,20,34,{f:SERIF});if(stT>1.4)hand(20,18+(t*1.4%1>.6?0:8),t,t*1.4%1>.6)}
 else{const f=FINDS[res.find],k=RM?1:Math.min(1,(stT-res.open)*3.5);if(f.r&&!RM){X.save();X.rotate(t*.3);X.fillStyle='rgba(255,224,120,.35)';for(let i=0;i<10;i++){X.rotate(.628);X.beginPath();X.moveTo(0,0);X.lineTo(-14,-105);X.lineTo(14,-105);X.fill()}X.restore()}X.fillStyle='#fffdf6';X.beginPath();X.arc(0,-14,46*k,0,7);X.fill();findDraw(res.find,res.a.l,0,-14,74*k);TXT(f.n,0,G.R*.62+12,19,{f:SERIF,c:'#fff'});TXT(f.t,0,G.R*.62+36,14,{c:'#fff',w:600});if(f.r)TXT('One of the odd ones',0,-74,14,{c:'#ffe08a'})}X.restore()};
/* one spot of your own paint for every job of the night */
const spots=()=>{if(!NIGHT||state==='wall'||state==='look')return;const J1=NIGHT.jobs,nk=keyOf(NIGHT),w=Math.min(S.w<380?18:21,(S.w-150)/J1.length),x0=S.w/2-(J1.length-1)*w/2,y=IT+27;X.fillStyle='rgba(255,253,246,.72)';rr(x0-15,y-14,(J1.length-1)*w+30,28,14);X.fill();J1.forEach((j,i)=>{const a=artOf(nk,j.id,0),now=!visit&&i===D.j&&state!=='eve';X.beginPath();X.arc(x0+i*w,y,now?8:6.5,0,7);X.fillStyle=a?css(a.l):'rgba(255,253,246,.75)';X.fill();X.strokeStyle=INK;X.lineWidth=now?2.6:1.3;X.stroke()})};
const chip=()=>{if(state!=='job'||!q)return;const L=[];if(q.j.dare)L.push([q.j.dare==='few'?`${Math.max(0,q.few-Math.floor(bowl.n+.01))} drops left`:q.j.dare==='nodab'?'No dabs':'90 or better',q.j.dare==='few'?bowl.n>q.few+.01:q.j.dare==='nodab'&&dabbed]);let y=S.fy+16;for(const[t,bad]of L){X.font='800 14px system-ui';const w=X.measureText(t).width+46;X.globalAlpha=bad?.55:1;X.fillStyle='#fffdf6';rr(10,y-15,w,30,15);X.fill();X.strokeStyle=INK;X.lineWidth=1.6;X.stroke();X.save();X.translate(27,y);const s=P2(starP(0,0,9,.45));X.fillStyle=bad?'#bbb':'#ffd84d';X.fill(s);X.stroke(s);X.restore();TXT(t,40,y+.5,14,{a:'left'});if(bad){X.beginPath();X.moveTo(38,y);X.lineTo(w,y);X.stroke()}X.globalAlpha=1;y+=36}
 if(q.rival){const s=clamp(S.fh*.34,54,92),x=S.w-s*.62-6,y=S.h-s*.5-(wide?10:26),bub=wide?0:0;figure(X,'rival',x,y,s,'ok',clock,{lx:-.6,ly:.6});X.fillStyle='#fffdf6';X.strokeStyle=INK;X.lineWidth=1.8;rr(x-s*.98,y-15,s*.62,30,6);X.fill();X.stroke();TXT(q.rival.toFixed(1),x-s*.67,y+1,clamp(s*.19,14,18));}};
const lampDraw=t=>{if(!q||q.j.tw!=='lamp'||state!=='job')return;const[x,y]=lampAt(),on=lampOff<=0;if(on){X.save();X.globalCompositeOperation='multiply';const g=X.createRadialGradient(G.bx,G.by,G.R*.5,G.bx,G.by,G.R*.5+(G.R+44)*1.0);g.addColorStop(0,'rgb(255,178,96)');g.addColorStop(.55,'rgba(255,186,110,.94)');g.addColorStop(1,'rgba(255,220,170,0)');X.fillStyle=g;X.beginPath();X.arc(G.bx,G.by,G.R*1.5+44,0,7);X.fill();X.restore()}
 X.save();X.translate(x,y);X.fillStyle='rgba(18,20,40,.3)';X.beginPath();X.ellipse(2,20,20,5,0,0,7);X.fill();X.fillStyle=on?'#ffd46b':'#8d93a3';X.strokeStyle=INK;X.lineWidth=2;X.beginPath();X.moveTo(-10,-14);X.bezierCurveTo(-17,0,-13,10,-8,12);X.lineTo(8,12);X.bezierCurveTo(13,10,17,0,10,-14);X.closePath();X.fill();X.stroke();X.fillStyle='#575d70';X.fillRect(-12,10,24,9);X.strokeRect(-12,10,24,9);X.fillRect(-9,-19,18,6);X.strokeRect(-9,-19,18,6);if(on){X.fillStyle='#fff7d8';X.beginPath();X.ellipse(0,2,4,7+Math.sin(t*11)*1.2,0,0,7);X.fill()}const a=t*3.4,mx=on?Math.cos(a)*27:30+t%1,my=on?Math.sin(a*1.3)*14-6:-24,f=Math.sin(t*30)*4;X.fillStyle='#efe9da';X.beginPath();X.ellipse(mx-4,my,5,3+Math.abs(f),.5,0,7);X.ellipse(mx+4,my,5,3+Math.abs(f),-.5,0,7);X.fill();X.lineWidth=1;X.stroke();X.restore()};
const signs=t=>{if(!q||state!=='job')return;/* a wet drop that ends up darker */if(q.j.tw==='dry'&&!(dabs&&dabs.t<3)){const x=G.sx,y=T.y+(G.potY-T.y)*.5-G.ss*.72;if(y>T.y-6||1){X.save();X.translate(x,Math.max(y,T.y+10));X.fillStyle='rgba(255,253,246,.94)';rr(-34,-13,68,26,13);X.fill();X.restore();const yy=Math.max(y,T.y+10),l=bowl.t?labOf(lin(bowl)):[.74,.02,-.05];drop3(x-17,yy-1,.72,1,css(l));drop3(x+17,yy-1,.72,1,css(shade(l,-.16)));X.strokeStyle=INK;X.lineWidth=2.2;X.lineCap='round';X.beginPath();X.moveTo(x-5,yy);X.lineTo(x+5,yy);X.moveTo(x+2,yy-3);X.lineTo(x+5,yy);X.lineTo(x+2,yy+3);X.stroke()}}
 if(bowl.t){X.fillStyle='#fffdf6';X.beginPath();X.arc(G.rx,G.ry,20,0,7);X.fill();X.strokeStyle=INK;X.lineWidth=2;X.stroke();X.save();X.translate(G.rx,G.ry);X.lineJoin=X.lineCap='round';X.rotate(-.5);X.beginPath();X.moveTo(-8,-4);X.lineTo(-5,8);X.lineTo(5,8);X.lineTo(8,-4);X.closePath();X.stroke();X.beginPath();X.ellipse(0,-4,8,2.6,0,0,7);X.stroke();X.fillStyle=css(labOf(lin(bowl)));X.beginPath();X.arc(-11,3,2.6,0,7);X.arc(-14,9,2,0,7);X.fill();X.restore()}};
/* morning comes over the picture */
const sunrise=k=>{X.save();X.beginPath();X.rect(0,0,S.w,S.h);X.clip();const y=S.h*(1.25-k*.95),g=X.createRadialGradient(S.w*.5,y,10,S.w*.5,y,S.h*1.35);const a=Math.sin(Math.min(1,k)*Math.PI)*.85;g.addColorStop(0,`rgba(255,246,190,${a})`);g.addColorStop(.35,`rgba(255,206,120,${a*.55})`);g.addColorStop(1,'rgba(255,190,150,0)');X.fillStyle=g;X.fillRect(0,0,S.w,S.h);if(!RM)for(let i=0;i<7;i++){const x=((k*1.3+i*.13)%1.4-.2)*S.w,yy=S.fy+20+i*13+Math.sin(k*20+i)*6,f=Math.sin(k*70+i*2)*5;X.strokeStyle=INK;X.lineWidth=2;X.beginPath();X.moveTo(x-9,yy-f);X.quadraticCurveTo(x-3,yy-3,x,yy);X.quadraticCurveTo(x+3,yy-3,x+9,yy-f);X.stroke()}X.restore()};
const CROWD=['snail','hen','toad','dog','cat','moth','tiger','flam','eleph','heron','whale','foxes','bear','goat','boss'];
const crowd=t=>{const n=wide?5:5,w=T.w/n,rows=3,h=(H-IB-T.y)/rows;X.fillStyle=`rgba(92,99,119,${clamp(t-1,0,1)*.62})`;const top=wide?0:T.y;X.fillRect(T.x,top,T.w,H-top);CROWD.forEach((id,i)=>{const r=i/n|0,x=T.x+(i%n+.5)*w,s=Math.min(w*.88,h*1.05),k=clamp((t-1-i*.22)*2.2,0,1);if(!k)return;const y=T.y+h*(r+.5)+8+(1-k)*60;X.globalAlpha=k;figure(X,id,x,y,s,t>4.5&&(i+Math.floor(t*1.2))%4===0?'best':'good',t+i,{ly:-1});X.globalAlpha=1})};

/* ---- One frame ---- */
let raf=0,lastT=0,slow=0,pace=.016,frames=0,panelOn=false;
const step=dt=>{clock+=dt;stT+=dt;if(state==='job'&&!P&&!panelOn)idle+=dt;if(say)say.a+=dt;if(marksOn>0)marksOn-=dt;if(lampOff>0){lampOff-=dt;if(lampOff<=0)SND.moth()}for(const p in potHop)if((potHop[p]-=dt*3.6)<=0)delete potHop[p];
 if(peek>0&&state==='job'&&(stT>.4)){peek-=dt;if(peek<=0)SND.page()}
 for(const f of fly){f.t+=dt;if(f.t>=.2){splat(f.p,f.amt);SND.drop(f.p);const n=RM?2:6;for(let i=0;i<n;i++)bit(G.bx+(rnd()-.5)*20,G.by,PLAB[f.p],2.4,1+rnd()*2.2);f.x=NaN}}fly=fly.filter(f=>f.x===f.x);
 /* holding a pot pours */if(P&&!P.m&&P.w.k==='pot'&&performance.now()-P.t>250&&(state==='job'||state==='wall')){P.m='pour';pour={p:P.w.p,n:0,s:0}}
 if(P&&P.m==='pour'&&pour){if(canPour(pour.p)){const a=dt*6*(POTS[pour.p].flow||1);dropIn(pour.p,a,0);pour.s-=dt;if(pour.s<=0){SND.drop(pour.p);pour.s=.17}}else pour=null}
 /* the stick goes round by itself: your finger only says how far, sideways */const d=stick.d||0;stick.d=0;const ox=stick.x,oy=stick.y;if(d>0||stick.on>0){stick.on-=dt;const e=Math.min(1,dt*18);stick.x+=((stick.tx||0)*.62+Math.cos(stick.p*1.9)*.26-stick.x)*e;stick.y+=(Math.sin(stick.p*1.9)*.52-stick.y)*e}
 stick.vx=clamp((stick.x-ox)*N/2,-7,7);stick.vy=clamp((stick.y-oy)*N/2,-7,7);const go=Math.hypot(stick.x-ox,stick.y-oy);if(bowl.t&&go>1e-4){const u0=bowl.u;stirIt(bowl,d+go*.5);if(u0>0&&bowl.u===0)SND.chord(bowl.c,.1)}SND.stir(bowl.t?go/dt:0);if(bowl.t&&bowl.u&&bowl.c[PI.plum])bowl.u*=Math.exp(-dt*.5*bowl.c[PI.plum]/bowl.t);flow(dt,go>1e-4?Math.max(go,.001)*1.6:0);
 if(dabs)dabs.t+=dt;
 if(bowl.t){const l=labOf(lin(bowl)),a=lv(l[0]),b=wv(warmOf(l)),k=Math.min(1,dt*9);needle.l+=(a-needle.l)*k;needle.w+=(b-needle.w)*k;const p=q&&!q.j.free&&q.parts[part];if(p&&state==='job'&&!(q.j.tw==='mem'&&peek<=0)){const x=lv(p.lab[0]),y=wv(warmOf(p.lab)),t1=Math.abs(needle.l-x)<.03,t2=Math.abs(needle.w-y)<.05;if(t1&&!near[2])SND.tick();if(t2&&!near[3])SND.tick();near=[needle.l,needle.w,t1,t2]}}
 const e=1-Math.exp(-dt*6);if(Math.abs(goal.x-cam.x)+Math.abs(goal.y-cam.y)>.2||Math.abs(goal.z-cam.z)>.002){for(const k of['x','y','z'])cam[k]+=(goal[k]-cam[k])*e;dirty=true}
 for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=420*dt;b.t-=dt}bits=bits.filter(b=>b.t>0);
 if(state==='lay'&&stT>.12){dirty=true;const j=pic.job,n=Math.max(1,Math.ceil(j.ops.length*dt/(RM?.3:.95)));if(Math.floor(clock*4)!==Math.floor((clock-dt)*4))SND.swish();if(pic.step(n))laid()}
 if(state==='show'){const n=res.n,t=clamp((stT-.15)/.8,0,1);shown=n*(1-(1-t)**3);if(!q.j.free){const have=[70,85,94].filter((v,i)=>i<res.stars&&stT>.45+i*.22).length;res.stT??=[];while((res.st||0)<have){res.stT[res.st||0]=stT;SND.star(res.st||0);res.st=(res.st||0)+1}}if(stT>.95&&!res.rung){res.rung=1;const k=res.word;if(q.j.free||n>=94){n>=98&&!q.j.free?SND.best():SND.good();burst(res,q.j.free?22:n>=98?120:44)}else if(n>=85){SND.chord(bowl.c,.12);burst(res,12)}else SND.odd()}}
 if(state==='eve'){const v=evening;v.t+=dt;if(v.i<v.list.length){if(!pic.job&&v.t>.15){const it=v.list[v.i];pic.begin(it,0,pic.wash(it));SND.swish();v.t=0}if(pic.job){dirty=true;if(pic.step(Math.max(1,Math.ceil(pic.job.ops.length*dt/(RM?.15:.42))))){v.i++;v.t=0}}if(v.i>=v.list.length){v.t=0;v.end=1;SND.best()}}
  else{if(!v.end){v.end=1;SND.best()}const long=NIGHT.last&&!NIGHT.season?9.5:2.3;if(v.t>long&&!v.card){v.card=1;nightCard()}}}};
const paint=()=>{const t=clock;X.setTransform(DPR,0,0,DPR,0,0);X.drawImage(bg,0,0,W,H);X.save();if(shake>0){shake-=.016;X.translate(Math.sin(t*60)*3,0)}scene();
 if(state==='eve'&&evening.end)sunrise(clamp(evening.t/(NIGHT.last?6:2.6),0,1));edge();if(state==='job'){target(t);chip()}if(state==='lay')brushAt();spots();
 const table=state==='job'||state==='lay'||state==='show'||state==='wall';if(table){bowlDraw(t);if(state!=='show')for(const p of list())potDraw(p,t);lampDraw(t);if(state!=='wall')guest(t);signs(t);falling();if(state==='wall'){if(wallLine){X.strokeStyle=bowl.t?css(labOf(lin(bowl)),.6):'rgba(0,0,0,.2)';X.lineWidth=28*S.k;X.lineCap='round';X.beginPath();X.moveTo(wallLine[0],wallLine[1]);X.lineTo(wallLine[2],wallLine[1]);X.stroke()}if(bowl.t){state='job';const o=q;q={j:{}};signs(t);q=o;state='wall'}}}
 if(state==='show')verdict(t);if(state==='tin')tin(t);if(state==='eve'&&NIGHT.last&&evening.end&&!evening.card){crowd(evening.t);const a=clamp((evening.t-3)*.8,0,1);if(a){X.globalAlpha=a;TXT('Good morning.',S.w/2,S.fy+S.fh*.2,clamp(S.w*.09,30,60),{f:SERIF,o:'rgba(255,253,246,.9)',lw:9});X.globalAlpha=1}}
 bubble();for(const b of bits){X.fillStyle=b.c;X.beginPath();X.arc(b.x,b.y,b.r*Math.min(1,b.t*3),0,7);X.fill()}help(t);X.restore()};
const frame=now=>{raf=0;if(stopped)return;const dt=clamp((now-lastT)/1000,.001,.05);lastT=now;frames++;const t0=performance.now();step(dt);paint();music(D.n);const c=performance.now()-t0;slow=slow*.95+c*.05;/* a device that can't keep up draws a little less sharply */if(!panelOn&&stT>1.5)pace=pace*.98+dt*.02;if(Q===1&&frames>240&&(slow>15||pace>.024)){Q=.75;N=64;wet();fill1();F.dirty=true;size()}firstFrame=false;raf=requestAnimationFrame(frame)};

/* ---- Cards and the book ---- */
const panelEl=()=>$('panel');const panel=(h,cls='')=>{const e=panelEl();panelOn=!!h;e.className=h?'on '+cls:'';e.innerHTML=h;P=null;pour=null;bar()};
const bar=()=>{$('book').style.visibility=state==='eve'||state==='wall'?'hidden':'';$('wallbar').className=state==='wall'?'on':''};
const nextBrush=()=>BRUSHES.find(b=>b.at>starsAll());
const nightCard=()=>{const nk=keyOf(NIGHT),s=NIGHT.jobs.reduce((a,j)=>a+(D.st[nk]?.[j.id]||0),0),m=NIGHT.jobs.length*3-NIGHT.jobs.filter(j=>j.free).length,all=starsAll(),got=BRUSHES.filter(b=>b.at<=all&&b.at>(D.told.stars||0)&&b.at).pop(),nb=nextBrush(),e=D.eye.length?D.eye.reduce((a,b)=>a+b,0)/D.eye.length:0,was=+D.told.eye||0;if(D.told.stars===undefined)D.told.stars=0;D.told.stars=all;const up=e-was;D.told.eye=Math.round(e*10)/10;const last=NIGHT.last;if(last)D.end=1;save();
 panel(`<div class=card><h2>${last?'You painted all of this':NIGHT.n}</h2><p class=row><b class=drops>${s}<i>/${m}</i></b><span>Your eye <b>${e.toFixed(1)}</b>${was&&up>=.1?` <em>▲${up.toFixed(1)}</em>`:''}</span></p>${last?`<p>${D.jobs} jobs, ${Math.round(D.drops)} drops, ${D.finds.length} odd things. Now the seasons want a coat.</p>`:''}${got?`<p class=new>New brush: <b>${got.n}</b></p>`:nb?`<div class=bar><i style="width:${clamp(all/nb.at*100,3,100)}%"></i><span>${nb.n}: ${all} of ${nb.at}</span></div>`:''}<button class=big data-a=next>${nightAt(D.n).n}</button></div>`,'low');if(got){const i=BRUSHES.indexOf(got);D.brush=i;save()}};
let tab='pics',pg=0;
const book=()=>{if(state==='eve')return;const tabs=[['pics','Pictures'],['brush','Brushes'],['finds','Tins'],['wall','Wall']],all=starsAll();let h='',pages=1;
 if(tab==='pics'){const L=[...NIGHTS,...(D.n>=NIGHTS.length?SEASONS:[])],now=D.n;pages=Math.ceil(L.length/6);h='<div class="grid g2">'+L.slice(pg*6,pg*6+6).map((n,k)=>{const i=pg*6+k,any=D.art[n.id],s=any?Object.values(D.st[n.id]||{}).reduce((a,b)=>a+b,0):0;return`<button data-a=look data-i=${i} ${any?'':'disabled'}><canvas data-t=${i}></canvas><span>${any||i===now?n.n:'Later'}</span>${any?`<b class=drops>${s}</b>`:''}</button>`}).join('')+'</div>'}
 if(tab==='brush')h='<div class="grid g2">'+BRUSHES.map((b,i)=>{const ok=all>=b.at;return`<button data-a=brush data-i=${i} class="${D.brush===i?'sel':''}" ${ok?'':'disabled'}><canvas data-b=${i}></canvas><span>${b.n}</span>${ok?D.brush===i?'<b class=tick>In your hand</b>':'':`<b class=drops>${b.at}</b>`}</button>`}).join('')+'</div>';
 if(tab==='finds'){pages=2;h=`<p class=small>${D.finds.length} of ${FINDS.length}. Each job: ${Math.round(FIND.some*100)} in 100, and never four without. Odd ones: 1 in 6. A dare or a beaten weasel: always.</p><div class="grid g4">`+FINDS.slice(pg*12,pg*12+12).map((f,k)=>{const i=pg*12+k,o=D.finds.find(x=>x[0]===i);return`<button data-a=find data-i=${i} ${o?'':'disabled'} aria-label="${o?f.n:'Not found yet'}"><canvas data-f=${i}></canvas></button>`}).join('')+'</div><p class=tell id=tell>&nbsp;</p>'}
 if(tab==='wall')h='<div class=wallp><canvas data-w=1></canvas><button class=big data-a=wall>Paint the wall</button><p class=small>Nobody asked for anything. All your pots, all your brushes.</p></div>';
 pg=clamp(pg,0,pages-1);panel(`<div class=book><div class=tabs>${tabs.map(t=>`<button data-a=tab data-i=${t[0]} class="${tab===t[0]?'sel':''}">${t[1]}</button>`).join('')}</div>${h}${pages>1?`<div class=turn><button data-a=pg data-i=-1 aria-label="Page back">‹</button><span>${pg+1} / ${pages}</span><button data-a=pg data-i=1 aria-label="Next page">›</button></div>`:''}<button class=big data-a=close>Back to the bowl</button></div>`,'full');fillC()};
const fillC=()=>{for(const c of panelEl().querySelectorAll('canvas')){const r=c.getBoundingClientRect(),w=Math.max(20,Math.round(r.width)),h=Math.max(20,Math.round(r.height));c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);const d=c.dataset;
  if(d.t!==undefined){const n=[...NIGHTS,...SEASONS][d.t];x.drawImage(thumb(n.id,n.of||n.id,w,h),0,0,w,h)}
  else if(d.b!==undefined){const ok=starsAll()>=BRUSHES[d.b].at,a={l:ok?[[.68,.19,.1],[.62,-.1,.06],[.55,-.02,-.17],[.85,.0,.16],[.6,.18,-.05],[.7,-.08,-.08],[.72,.09,.13],[.45,.06,-.12]][d.b]:[.8,0,.01],u:0};x.save();x.scale(1,1);x.beginPath();x.rect(4,4,w-8,h-8);x.clip();for(const o of strokesFor([4,4,w-8,h-8],+d.b,7))lay(x,o,a);x.restore()}
  else if(d.f!==undefined){const o=D.finds.find(q=>q[0]===+d.f);if(o)findDraw(+d.f,o[1],w/2,h/2,Math.min(w,h)*.95,x);else TXTc(x,FINDS[d.f].r?'★':'?',w/2,h/2)}
  else if(d.w){x.fillStyle=PAPER;x.fillRect(0,0,w,h);const k=w/400;x.scale(k,k);x.translate(0,h/k/2-150);for(const o of D.wall)wallOp(x,o)}}};
const TXTc=(x,t,a,b)=>{x.font='800 22px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(51,54,74,.4)';x.fillText(t,a,b)};
/* looking at a finished picture: tap a thing in it to mix it once more */
let lookI=0;const openLook=i=>{if(i===undefined)i=lookI;lookI=i;const N0=i<NIGHTS.length?NIGHTS[i]:nightAt(D.n>=NIGHTS.length&&(D.n-NIGHTS.length)%4===i-NIGHTS.length?D.n:lastOf(i));NIGHT=N0;state='look';q=null;say=null;if(!pic||pic.nk!==keyOf(N0))pic=new Pic(keyOf(N0),picOf(N0),pxu());else{pic.all();pic.draw()}aim(1);panel(`<div class="card look"><h2>${N0.n}</h2><p>Tap a thing in the picture to mix it once more.</p><button class=big data-a=home>Back to work</button></div>`,'low see')};
const lastOf=i=>{const s=i-NIGHTS.length;let n=D.n-1;while(n>NIGHTS.length&&(n-NIGHTS.length)%4!==s)n--;return Math.max(n,NIGHTS.length+s)};
const lookTap=(x,y)=>{const u=toU(x,y),c=X;for(let k=pic.items.length-1;k>=0;k--){const it=pic.items[k];if(!it.id||it.id==='@')continue;c.save();c.setTransform(1,0,0,1,0,0);const hit=it.parts.some(d=>c.isPointInPath(P2(d),u[0],u[1]));c.restore();if(hit&&D.art[pic.nk]?.[it.id]){const j=NIGHT.jobs.findIndex(j=>j.id===it.id);if(j<0)return;visit={N:NIGHT,j};panel('');start();return}}};
const act=(a,i)=>{wake();SND.page();if(a==='next')nextNight();else if(a==='close'||a==='home'){const redo=a==='home';panel('');if(redo||state==='look'){visit=null;state='job';pic=null;start();dirty=true}}else if(a==='tab'){tab=i;pg=0;book()}else if(a==='pg'){pg=(pg+(+i)+2)%2;book()}else if(a==='brush'){D.brush=+i;save();book()}else if(a==='find'){const f=FINDS[+i];$('tell').textContent=f.n+'. '+f.t}else if(a==='look'){if(state==='job')save();if(state==='show'||state==='tin'){settle()}openLook(+i)}else if(a==='wall'){if(state==='show'||state==='tin')settle();goWall()}
 else if(a==='wbrush'){const ok=BRUSHES.filter(b=>b.at<=starsAll()).length;D.brush=(D.brush+1)%ok;$('wb').textContent=BRUSHES[D.brush].n}else if(a==='wpots'){const n=Math.ceil(D.seen.length/7);wallPage=(wallPage+1)%n;for(const p of list())potHop[p]=1}else if(a==='wnew'){const b=$('wn');if(b.dataset.sure){D.wall=[];delete b.dataset.sure;b.textContent='New wall';wallMake();dirty=true;save()}else{b.dataset.sure=1;b.textContent='Really?';}}else if(a==='wdone')leaveWall()};
/* a result that was still on the table counts, whatever is opened next */
const settle=()=>{if((state==='show'||state==='tin')&&!visit)catchUp();visit=null;state='job';save()};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a,b.dataset.i)});
$('panel').addEventListener('pointerup',e=>{if(state==='look'&&!e.target.closest('.card'))lookUp(e)});let lookP=null;$('panel').addEventListener('pointerdown',e=>{lookP=[e.clientX,e.clientY]});const lookUp=e=>{if(lookP&&Math.hypot(e.clientX-lookP[0],e.clientY-lookP[1])<9)lookTap(e.clientX,e.clientY)};
const drawMute=()=>{const b=$('snd');b.setAttribute('aria-label',mute?'Turn sound on':'Turn sound off');b.innerHTML=`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>${mute?'<path d="M16 9.5l5 5m0-5l-5 5"/>':'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'}</svg>`};
const setMute=v=>{mute=!!v;D.mute=mute;save();drawMute();if(mute){try{AC&&AC.suspend()}catch(e){}}else wake()};
$('snd').addEventListener('click',()=>{setMute(!mute);$('snd').blur()});$('book').addEventListener('click',()=>{$('book').blur();wake();SND.page();if(panelOn)act('close');else{pg=0;book()}});
const pause=()=>{if(stopped)return;letGo();stopped=true;save();cancelAnimationFrame(raf);raf=0;try{AC&&AC.suspend()}catch(e){}};
const resume=()=>{if(!stopped)return;stopped=false;lastT=performance.now();if(!raf)raf=requestAnimationFrame(frame);if(!mute)try{AC&&AC.resume()}catch(e){}};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());window.addEventListener('pagehide',()=>save());
const told=()=>`Night ${D.n+1}: ${NIGHT?NIGHT.n:''}. ${state==='wall'?'Painting the free wall.':q?`Mixing the colour for the ${q.j.n}.`:'Looking at the picture.'} ${D.jobs} things painted, ${starsAll()} drops earned${D.eye.length?`, the last ones ${Math.round(D.eye.reduce((a,b)=>a+b,0)/D.eye.length)} out of 100 on average`:''}.`;
window.addEventListener('resize',()=>{const p=pic;size();if(state==='wall')wallMake();else if(p&&Math.abs(p.px-pxu())>.4&&!p.job){pic=new Pic(p.nk,p.pk,pxu());aim(1)}dirty=true;if(panelOn&&panelEl().classList.contains('full'))book();if(stopped)paint()});
/* the page was closed on a result: it counts, and so does its tin */
const catchUp=()=>{const d=D.done;D.done=null;if(!d||d.n!==D.n||d.j!==D.j)return;const N0=nightAt(D.n);if(d.f&&d.l){const i=dig(D.finds.map(f=>f[0]),D.since,d.s,FINDS,rnd);if(i>=0){D.since=0;D.finds.push([i,d.l])}else D.since++}D.cur=null;if(++D.j>=N0.jobs.length){if(!D.wash.includes(N0.id))D.wash.push(N0.id);D.j=0;D.n++;D.bare=D.n;if(N0.last)D.end=1}};
catchUp();bare();if(D.j>=nightAt(D.n).jobs.length)D.j=0;wet();drawMute();NIGHT=nightAt(D.n);pic=new Pic(keyOf(NIGHT),picOf(NIGHT),2);size();pic=null;start();bar();lastT=performance.now();raf=requestAnimationFrame(frame);

/* own.js */
// Wet Paint, Good Morning: what the feed needs to know (see shared/page.js). A flick up or down changes games at any moment: nothing in this game goes up or down.
let kept=null,plan=null;
// a clean table, and the job that D says comes next
const clear=()=>{letGo();panel('');visit=null;q=null;pic=null;evening=null;worst=null;plan=null;state='job';fly=[];bits=[];potHop={};shake=0;marksOn=0;firstFrame=true;bake()};
// night n, with the first jobs painted already in the colors they were ordered in
const night=(n,j)=>{clear();D=fresh();D.mute=mute;D.n=n;const N0=nightAt(n),art=D.art[N0.id]={};
 N0.jobs.slice(0,j).forEach((o,i)=>{if(o.mix)art[o.id]=[{l:labOf(mixLin(vec(o.mix))),s:[],u:0,b:0,e:i*7919+5,n:100,g:0,k:''}]});D.j=j;start()};
// which drops to let fall: what was ordered, now and then with one too many. A free job gets two colors that somebody likes
const order=()=>{const o=[],put=(p,n)=>{while(n-->0)o.push(p)};
 if(q.j.free){const a=q.pots.slice().sort(()=>rnd()-.5);put(a[0],3);put(a[1],1+(rnd()*2|0));return o}
 if(!q.parts[part]){let best=null;for(const a of q.pots)for(const b of q.pots)for(let m=0;m<4;m++)for(let n=0;n<3;n++){const c=bowl.c.slice();c[a]+=m;c[b]+=n;const s=judge(q,part,{...bowl,c,t:bowl.t+m+n,u:0},first).n-(m+n)*.3;if(!best||s>best.s)best={s,a,b,m,n}}put(best.a,best.m);put(best.b,best.n);return o}
 const want=q.parts[part].c;want.forEach((n,p)=>put(p,n-Math.round(bowl.c[p])));
 if(!q.few&&!q.rival&&!q.j.low&&!q.j.glit&&rnd()<.35){const p=o[rnd()*o.length|0],c=want.slice();c[p]++;const n=score(far(labBowl({c},q.j.tw==='dry'),q.parts[part].lab));if(n>=86)o.push(p)}
 return o};
const mixer=()=>{
 if(!plan||plan.q!==q||plan.part!==part){if(part&&q.parts[part]&&bowl.t)rinse();plan={q,part,at:clock+.35,side:1,o:order()}}
 if(clock<plan.at)return;
 if(plan.o.length){dropIn(plan.o.shift(),1);plan.at=clock+(plan.o.length?.34:.45);return}
 if(fly.length)return;
 if(bowl.u>.03){if(Math.abs(stick.tx||0)>.6)plan.side=-Math.sign(stick.tx);stirBy(plan.side*G.R*.34);plan.set=0;return}
 if(q.j.glit&&bowl.g<q.j.glit){dropIn(PI.glit,1);plan.at=clock+.5;return}
 if(!plan.set){plan.set=1;plan.at=clock+.4;return}
 serve()};
// the two round buttons are not there until somebody plays
const knobs=v=>{for(const i of['snd','book'])$(i).style.opacity=v};
Page.own({save,button:'#snd',muted:()=>mute,still:()=>true,rest:()=>panelOn?100:0,tell:told,
 // it mixes what was ordered, stirs it, paints it, and takes the next job. After the seventh night it begins again: the last morning is not given away
 show:{
  start(){kept=D;knobs(0);night(0,2);dropIn(PI.sun,3,0)},
  step(){if(panelOn||visit||state==='wall'||state==='look'){night(0,2);return}
   if(state==='job')mixer();
   else if(state==='show'){if(stT>2.4)tap({k:'on'})}
   else if(state==='tin'){if(stT>(res.open?res.open+1.8:.9))tap({k:'on'})}
   else if(state==='eve'&&evening.end&&evening.t>2){if(D.n<7)nextNight();else night(0,2)}},
  // somebody new begins with the strawberry on clean paper. Anybody else is back at their own bowl
  end(){D=kept;kept=null;knobs('');clear();start()}
 }
});

})();
