/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(function(){'use strict';
/* SIM: the rules. No page access, seeded chance, steps of 1/60 s; they run alone in Node. */
const TAU=Math.PI*2,DT=1/60,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const rng=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const ORES=['iron','thunder','moss','butter','pepper','moon','echo','feather','frost','laugh','mischief','quiet'];
const KINDS=['spoon','key','shoe','bell','cock','anchor','crown'],KN={spoon:3,key:5,shoe:7,bell:9,cock:11,anchor:13,crown:15};
/* what a number of lumps becomes. Two numbers for each thing, the lower one first */
const kindOf=(n,o)=>n<3?null:o&&o.last?(n<9?KINDS[(n-3)>>1]:'gong'):KINDS[Math.min(6,(n-3)>>1)];
const count=pot=>{const c={};for(const p of pot)c[p]=(c[p]||0)+1;return c};
/* a tenth of the pot wakes an ore, three tenths and it is wide awake */
const pips=(c,n)=>!n||!c?0:c/n>=.2999?3:c/n>=.1999?2:c/n>=.0999?1:0;
const check=(o,pot)=>{const n=pot.length,c=count(pot),k=kindOf(n,o),kindOk=!!k&&(o.free||k===(o.last?'gong':o.kind));
 const w=(o.w||[]).map(([id,need])=>{const have=pips(c[id],n);let ok=have===need;if(o.last)ok=n>0&&(id==='thunder'?Math.abs((c.thunder||0)/n-2/3)<.045:Math.abs((c.quiet||0)/n-1/3)<.045);return{id,need,have,ok}});
 const extra=ORES.filter(id=>id!=='iron'&&!(o.w||[]).some(w=>w[0]===id)&&pips(c[id],n)>=2);if(o.free)extra.length=0;
 const good=w.filter(x=>x.ok).length,part=w.filter(x=>!x.ok&&x.have>0).length;let fit=w.length?(good+part*.5)/w.length:1;fit-=extra.length*.25;if(!kindOk)fit=0;
 return{kind:k,kindOk,w,extra,fit:clamp(fit,0,1),ok:kindOk&&fit>=.999}};
/* a mix that is right, if there is one: every order has one, and the bots check it */
const recipe=o=>{if(o.last)return[...Array(6).fill('thunder'),...Array(3).fill('quiet')];for(const n of[KN[o.kind],KN[o.kind]+1]){const m=o.w.map(([,k])=>{for(let c=1;c<=n;c++)if(pips(c,n)===k)return c;return 99});if(m.reduce((a,b)=>a+b,0)>n)continue;const p=o.w.flatMap((w,i)=>Array(m[i]).fill(w[0]));while(p.length<n)p.push('iron');if(check(o,p).ok)return p}return null};
/* the two loudest ores in it, for the name of the alloy */
const alloyOf=pot=>{const c=count(pot),n=pot.length,a=ORES.filter(id=>id!=='iron'&&pips(c[id],n)>=2).sort((x,y)=>c[y]-c[x]||ORES.indexOf(x)-ORES.indexOf(y)).slice(0,2);return a.sort((x,y)=>ORES.indexOf(x)-ORES.indexOf(y)).join('+')};

/* ---------- the song: every lump comes up again under the hammer, with its own manners */
const LATE=.34,WIN=[.095,.2,.34];
const song=(pot,seed,ch,first)=>{const R=rng(seed*7919+pot.length*31+5),n=pot.length,c=count(pot),total=first?8:Math.round(6+n*1.75),L=[];
 const ids=Object.keys(c);let q=ids.map(id=>[id,c[id]/n*total]);const seq=[];q.forEach(e=>{for(let i=0;i<Math.max(1,Math.floor(e[1]));i++)seq.push(e[0])});q.sort((a,b)=>b[1]%1-a[1]%1);for(let i=0;seq.length<total;i++)seq.push(q[i%q.length][0]);
 for(let i=seq.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[seq[i],seq[j]]=[seq[j],seq[i]]}
 if(c.iron){const i=seq.indexOf('iron');[seq[0],seq[i]]=[seq[i],seq[0]]}
 const b=first?.8:mix(.78,.6,ch/5),up=first?1.1:mix(1.12,.92,ch/5);let t=first?1.15:1.7,beat=0;const PAT=[[1,1,1,1],[1,1,.5,.5,1],[1,.5,.5,1,1],[.5,.5,1,1,1]];let pat=[1,1,1,1],pi=0;
 const place=(a,z,w=0)=>{let bx=50,bd=-1;for(let k=0;k<26;k++){const x=9+R()*(82-w);let d=99;for(const m of L){if(m.r+LATE+.1<a||m.r-m.up>z)continue;for(const mx of[m.x,m.x0])d=Math.min(d,Math.abs(mx-x),Math.abs(mx-x-w))}const l=L[L.length-1];if(l&&d>40)d=40-Math.abs(Math.abs(l.x-x)-32)*.3;if(d>bd){bd=d;bx=x}}return bx};
 const put=(o,r,u,x,m)=>{const e={o,r,up:u,x,x0:x,w:1,st:0,...m};L.push(e);return e};
 for(const o of seq){let adv=0;const q2=b*.5;
  if(o==='iron')put(o,t,up,place(t-up,t));
  else if(o==='thunder'){const x=place(t-up,t+q2),g=Math.max(.36,q2);put(o,t,up,x,{w:.6});put(o,t+g,g-.06,x,{w:.6,two:1});adv=g}
  else if(o==='moss'){put(o,t,up,place(t-up,t+.7),{hold:.5});adv=.62}
  else if(o==='butter'){const x=place(t-up,t),d=(x>50?-1:1)*(24+R()*12);put(o,t,up*1.1,clamp(x,10,90),{x0:clamp(x-d,8,92),slide:1})}
  else if(o==='pepper'){const s=R()<.5?1:-1,x=place(t-up,t+.7,34)+(s<0?34:0);for(let i=0;i<3;i++)put(o,t+i*.32,up*.8,x+s*i*17,{w:.42,small:1});adv=.64}
  else if(o==='moon')put(o,t+b,up*2,place(t+b-up*2,t+b),{w:1.4,moon:1}),adv=b*.5;
  else if(o==='echo'){const x=place(t-up,t+b*2);put(o,t,up,x,{w:.7});put(o,t+b*2,up*.55,x,{w:.7,two:1})}
  else if(o==='feather')put(o,t,up*1.35,place(t-up*1.35,t),{fly:1});
  else if(o==='frost'){put(o,t+b*.5,up*1.35,place(t-up,t+b*.5),{ice:1,w:1.2});adv=b*.5}
  else if(o==='laugh'){const x=clamp(place(t-up,t+.9),27,73);put(o,t,up,x,{w:.6});adv=.95;const p=L.length-1;put(o,t+.42,.34,x-19,{w:.4,kid:p,small:1});put(o,t+.8,.36,x+19,{w:.4,kid:p,small:1})}
  else if(o==='mischief'){const x=place(t-up,t);put(o,t,up*1.15,x,{x0:x>50?x-34:x+34,jump:1})}
  else if(o==='quiet'){t+=b;put(o,t+b*.4,up*1.45,place(t-up,t+b),{hush:1,w:1.3});adv=b*1.1}
  t+=(pi<pat.length?pat[pi++]:(pat=PAT[first||ch<1?0:Math.floor(R()*4)],pi=1,pat[0]))*b+adv}
 L.forEach((e,i)=>e.i=i);L.sort((a,b)=>a.r-b.r||a.i-b.i);const at={};L.forEach((e,i)=>at[e.i]=i);L.forEach(e=>{if(e.kid!==undefined)e.kid=at[e.kid]});return{L,b}};
const whereIs=(e,t)=>{const p=clamp((t-e.r+e.up)/e.up,0,1.3);if(e.slide)return mix(e.x0,e.x,Math.min(1.12,p));if(e.jump)return p<.52?e.x0:p<.66?mix(e.x0,e.x,(p-.52)/.14):e.x;return e.x};

/* ---------- one piece of work: melt, pour, hammer, water */
const HAM={old:{win:1,rad:15},wide:{win:1,rad:23,two:1},slow:{win:1.3,rad:15,max:.94},show:{win:1,rad:15,p:1.08,g:.68,m:.15},pal:{win:1,rad:15,save:1}};
const HAMS=['old','wide','slow','show','pal'],HAMAT=[0,9,24,42,62];
const work=(o,pot,seed,ch,ham='old',first=o.n===0)=>{const S=song(pot,seed,ch,first),R=rng(seed*131+9);return{o,pot:pot.slice(),seed,ch,ham,st:first?'ham':'melt',t:0,ev:[],heat:.12,blow:0,meltQ:1,pourQ:1,hasPour:!(o.n<3&&o.n>=0),px:50,tx:50,mx:50,pour:0,fill:0,spill:0,poured:0,pt:0,ph:[R()*6,R()*6,R()*6],on:0,
 L:S.L,b:S.b,i:0,score:0,slips:0,streak:0,best:0,hold:null,shield:0,kind:kindOf(pot.length,o),wsum:S.L.reduce((a,e)=>a+e.w,0),tally:[0,0,0,0],patient:first?4:0,lead:0}};
const say=(G,k,x)=>G.ev.push({k,...x});
const WEDGE=[.72,.94];
const meltEnd=(G,q)=>{G.meltQ=q;G.blow=0;G.st=G.hasPour?'pour':'ham';G.t=0;say(G,'melted',{q})};
/* the bellows were let go */
const letBlow=G=>{G.blow=0;if(G.st==='melt'&&G.heat>=WEDGE[0])meltEnd(G,G.heat<=WEDGE[1]?Math.abs(G.heat-.83)<.055?1:.82:.45)};
const mouldAt=(G,t)=>{const k=G.ch/5,a=mix(14,31,k),f=mix(.62,1.05,k);return 50+a*Math.sin(t*f+G.ph[0])*.7+a*.42*Math.sin(t*f*2.3+G.ph[1])+(G.ch>2?6*Math.sin(t*4.1+G.ph[2]):0)};
const grade=(G,e,q,x)=>{const h=HAM[G.ham],v=q===3?(h.p||1):q===2?(h.g||.76):(h.m||.36);G.score+=v*e.w;e.st=1;e.q=q;G.tally[q]++;if(q>1)G.streak++;else G.streak=0;G.best=Math.max(G.best,G.streak);if(h.save&&G.streak>0&&G.streak%6===0)G.shield=1;say(G,'hit',{q,e,x,streak:G.streak})};
const live=(G,e)=>!e.st&&G.t>=e.r-e.up&&G.t<=e.r+LATE&&(e.kid===undefined||G.L[e.kid].q>0);
const hit=(G,x)=>{if(G.st==='water'){G.st='out';G.t=0;say(G,'quench');return}if(G.st!=='ham'||G.hold)return;const h=HAM[G.ham];let c=[];for(let i=G.i;i<G.L.length;i++){const e=G.L[i];if(!live(G,e))continue;const d=Math.abs(whereIs(e,G.t)-x);if(d<=h.rad+(e.slide?3:0))c.push([Math.abs(G.t-e.r)*70+d,e])}
 if(!c.length){G.slips++;G.streak=0;say(G,'clunk',{x});return}c.sort((a,b)=>a[0]-b[0]);
 for(const[,e]of c.slice(0,h.two?2:1)){const d=Math.abs(G.t-e.r)/h.win;if(e.ice===1){e.ice=2;if(G.t>e.r-.3)e.r=G.t+.34;say(G,'crack',{e,x});return}
  if(d>WIN[2]){if(e===c[0][1]){if(!e.two){G.slips++;G.streak=0}say(G,'early',{e,x})}continue}
  const q=d<=WIN[0]?3:d<=WIN[1]?2:1;if(e.hold){G.hold={e,q,t:0};say(G,'press',{e,x});return}grade(G,e,q,x)}};
const lift=G=>{const h=G.hold;if(!h)return;G.hold=null;grade(G,h.e,h.t>=h.e.hold*.8?h.q:1,h.e.x)};
const step=G=>{if(G.st==='melt'){if(G.blow){G.heat+=mix(.4,.6,G.ch/5)*DT*(.55+G.heat*.7);if(G.heat>=1.14){say(G,'boil');meltEnd(G,.3)}}else G.heat=Math.max(.12,G.heat-.16*DT);return}
 if(G.st==='pour'){G.pt+=DT*(G.on?1:.35);G.mx=mouldAt(G,G.pt);G.px+=clamp(G.tx-G.px,-150*DT,150*DT);if(G.pour){G.on=1;G.poured+=DT;const d=Math.abs(G.px-G.mx);if(d<8.5)G.fill+=.4*DT;else{G.spill+=.4*DT;if(Math.floor(G.poured*8)!==Math.floor((G.poured-DT)*8))say(G,'spill')}if(G.fill>=1||G.poured>7.5){G.pourQ=clamp(G.fill/(G.fill+G.spill*.8),.2,1);G.pour=0;G.st='ham';G.t=0;say(G,'poured',{q:G.pourQ})}}return}
 if(G.st!=='ham'){G.t+=DT;return}
 if(G.patient&&!G.hold){const e=G.L.find(e=>!e.st);if(e&&G.L.indexOf(e)<G.patient&&G.t>=e.r)return}
 G.t+=DT;if(G.hold){G.hold.t+=DT;if(G.hold.t>=G.hold.e.hold)lift(G)}
 for(let i=G.i;i<G.L.length;i++){const e=G.L[i];if(e.st||e.r-e.up>G.t||G.hold&&G.hold.e===e)continue;if(e.kid!==undefined){const p=G.L[e.kid];if(p.st&&!p.q){e.st=1;e.q=0;continue}if(!p.st&&G.t>e.r){e.st=1;e.q=0;continue}}if(G.t>e.r+LATE){if(G.shield){G.shield=0;say(G,'saved',{e});grade(G,e,2,e.x);continue}e.st=1;e.q=0;G.tally[0]++;G.streak=0;say(G,'miss',{e})}}
 while(G.i<G.L.length&&G.L[G.i].st)G.i++;
 if(G.i>=G.L.length&&!G.hold){G.st='water';G.t=0;say(G,'forged')}};
const hamQ=G=>clamp(G.score/G.wsum-Math.min(.35,G.slips*.02),0,HAM[G.ham].max||1);
const quality=G=>clamp(hamQ(G)*.8+G.meltQ*.09+G.pourQ*.11,0,1);
const TIER=[.45,.7,.89],tierOf=q=>q>=TIER[2]?3:q>=TIER[1]?2:q>=TIER[0]?1:0;

/* ---------- the book: what is kept */
const freshBook=()=>({v:1,done:{},tries:{},ores:1,alloys:{},finds:[],ham:'old',made:0,wall:[],seen:{},mute:0,end:0,strange:0,seed:1+Math.floor(Math.random()*1e6),since:0});
const PIECES=[5,11,17,23,29,35];
const partOf=B=>PIECES.filter(n=>B.done[n]).length;
const sparks=B=>Object.values(B.done).reduce((a,b)=>a+b,0);
const hams=B=>HAMS.filter((h,i)=>sparks(B)>=HAMAT[i]);
const has=(B,id)=>ORES.indexOf(id)<B.ores;
const oresDue=B=>{if(!B.made)return 1;const c=partOf(B);if(c>5)return 12;let d=0;for(let i=c*6;i<c*6+5;i++)if(B.done[i])d++;return c?c*2+1+(d>=2?1:0):2};
/* a rock comes rolling down when an ore is due, and otherwise after every third piece of work */
const rock=B=>B.ores<oresDue(B)?{k:'ore',id:ORES[B.ores]}:B.since>=3&&B.finds.length<FINDS.length?{k:'find',id:pickFind(B)}:null;
const pickFind=B=>{const l=FINDS.map((_,i)=>i).filter(i=>!B.finds.includes(i));return l[Math.floor(rng(B.seed+B.finds.length*77)()*l.length)]};
const take=(B,r)=>{if(r.k==='ore')B.ores=Math.max(B.ores,ORES.indexOf(r.id)+1);else if(!B.finds.includes(r.id)){B.finds.push(r.id);B.since=0}};
const waiting=B=>{if(!B.made)return[ORDERS[0]];const c=partOf(B),l=[];if(c>5&&!B.end)l.push(LAST);for(let p=0;p<=Math.min(5,c);p++){let d=0;for(let i=p*6;i<p*6+5;i++){if(B.done[i])d++;else if(ORDERS[i].w.every(w=>has(B,w[0])))l.push(ORDERS[i])}if(d>=4&&!B.done[p*6+5]&&ORDERS[p*6+5].w.every(w=>has(B,w[0])))l.unshift(ORDERS[p*6+5])}
 if(B.end)while(l.length<3)l.push(strange(B.strange+l.length));return l.slice(0,3)};
const partFor=(B,o)=>o.n>=0&&o.n<36?Math.floor(o.n/6):o.free?Math.min(5,partOf(B)):5;
const serve=(B,G)=>{const o=G.o,C=check(o,G.pot),q=quality(G),al=alloyOf(G.pot),r={C,q,tier:0,why:null,al,fresh:0,ham:null,mercy:0,part:0};const h0=hams(B).length;B.made++;B.since++;
 if(al&&!B.alloys[al]){B.alloys[al]=1;r.fresh=1}
 if(o.free){r.tier=Math.max(1,tierOf(q));return r}
 let t=tierOf(q);if(C.fit<.5)r.why='mix',t=0;else if(!t)r.why='bent';else if(!C.ok)t=Math.min(t,2);
 if(o.last&&!C.ok){t=0;r.why='mix'}
 if(!t){B.tries[o.n]=(B.tries[o.n]||0)+1;if(B.tries[o.n]>=3&&!o.last){t=1;r.mercy=1}}
 if(o.last&&r.why==='bent'){t=1;r.why=null}
 r.tier=t;if(t){if(o.strange)B.strange=o.k+1;else{const was=B.done[o.n]||0;B.done[o.n]=Math.max(was,t);if(!was&&o.th)r.part=1;if(o.last)B.end=1}}
 if(hams(B).length>h0)r.ham=HAMS[hams(B).length-1];return r};
const num=(v,a,b)=>typeof v==='number'&&isFinite(v)&&v>=a&&v<=b,own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
/* a damaged save is mended, or a fresh book begins */
const mend=s=>{const B=freshBook();if(!s||typeof s!=='object'||s.v!==1)return B;for(const[k,v]of Object.entries(obj(s.done)))if(/^\d+$/.test(k)&&+k<=36&&num(v,1,3))B.done[k]=Math.round(v);for(const[k,v]of Object.entries(obj(s.tries)))if(/^\d+$/.test(k)&&num(v,0,99))B.tries[k]=Math.round(v);
 for(const k of Object.keys(obj(s.alloys)))if(own(ALLOY,k))B.alloys[k]=1;if(Array.isArray(s.finds))B.finds=[...new Set(s.finds.filter(i=>Number.isInteger(i)&&i>=0&&i<FINDS.length))];
 for(const k of['made','strange','since','seed'])if(num(s[k],0,1e9))B[k]=Math.floor(s[k]);for(const k of Object.keys(obj(s.seen)))if(num(s.seen[k],0,1e9))B.seen[k]=s.seen[k];B.mute=s.mute?1:0;B.end=B.done[36]?1:0;
 if(Object.keys(B.done).length&&!B.made)B.made=1;if(num(s.ores,1,12))B.ores=Math.floor(s.ores);B.ores=Math.max(B.ores,partOf(B)?partOf(B)*2:1);if(typeof s.ham==='string'&&hams(B).includes(s.ham))B.ham=s.ham;
 if(Array.isArray(s.wall))B.wall=s.wall.filter(w=>w&&typeof w==='object'&&(KINDS.includes(w.k)||w.k==='gong')&&typeof w.a==='string'&&(w.a===''||own(ALLOY,w.a))&&num(w.t,0,3)).map(w=>({k:w.k,a:w.a,t:w.t})).slice(-30);return B};

/* ---------- the orders. n, who, what, the ores it wants (1 a pinch, 2 some, 3 plenty), and what they say */
const OD=(who,kind,w,name,ask,good,ok,m)=>({who,kind,w,name,ask,good,ok,...m}),R1={r:1},TH=x=>({th:1,...x});
const ORDERS=[
OD('dot','spoon',[],'A plain spoon','My spoon fell down the well.','It’s shiny! I can see up my own nose.','It’s a bit bent. So am I.'),
OD('bram','spoon',[['thunder',3]],'A spoon for lazy porridge','A spoon that wakes the porridge up.','The porridge stood up. So did we.','The porridge opened one eye.'),
OD('quill','key',[],'The school key','A key for the school. The class ate the last one.','It locks! In or out, I haven’t decided.','It turns if I say please.'),
OD('ivo','key',[['thunder',3]],'A key that shouts','A key that shouts when I lose it.','“HERE!” it said. From my own pocket.','It coughs when lost. I’ll listen harder.'),
OD('petra','spoon',[['thunder',2]],'A dinner gong for nine cats','A spoon for nine cats. Loud, but not very.','Nine cats came. I own five.','Six cats and a hen. That will do.'),
OD('thunder','key',[['thunder',3]],'The Rattle','Plip. Sorry. That was meant to be thunder. Could I have something that rattles?','Rattle rattle! That’s my old rattle!','Rattle. Ish. It’s so nice to have an ish.',TH()),
OD('loll','shoe',[],'A shoe for a sea horse','A horseshoe. For a sea horse. He is vain.','He has not stopped looking at his tail.','He wears it as a hat. He is happy.'),
OD('bram','spoon',[['butter',3]],'A spoon nothing sticks to','A spoon that nothing sticks to.','Not even my hand. It’s over there now.','The jam slid off. Slowly, but it slid.'),
OD('hubert','key',[['moss',3]],'A soft key','A soft key, please. My pockets are straw.','So soft. I think a beetle has moved in.','Soft at one end. I’ll use that end.'),
OD('quill','shoe',[['moss',3]],'A library horseshoe','A horseshoe for the library. The horse reads.','Not a sound. He is on chapter nine.','One small clop. The horse said sorry.'),
OD('dot','shoe',[['butter',3],['thunder',3]],'The fastest, loudest shoe','A horseshoe that is very fast AND very loud.','We won! We also went through the hedge.','Second place. The hedge came first.'),
OD('thunder','shoe',[['moss',3],['thunder',3]],'The Roll','Now something that rolls. Softly at first, like a barrel with manners.','Rrrrrrroll. Oh, my back feels better.','Rrro. Yes. I can work with rrro.',TH()),
OD('mayor','bell',[],'The town hall bell','A bell for the town hall. Large. I am the mayor.','It says “bong”. That is my middle name.','It says “bung”. We shall vote on it.'),
OD('twins','key',[['pepper',3]],'A key quicker than my sister','A key that is quicker than my sister. She is quick.','I’m in! She’s in too. How is she in?','I’m in! She was in yesterday.'),
OD('ivo','bell',[['moon',3]],'A bell that rings light','A bell that rings light. People are asleep.','It rang. The whole street went silver.','It rang a bit of light, and a bit of clank.'),
OD('petra','bell',[['pepper',3],['moss',1]],'The quick supper bell','A supper bell. Quick, with just a pinch of purr.','They came so fast, one was still a kitten.','They came. Then they walked off, as cats do.'),
OD('nan','spoon',[['moon',3],['butter',3]],'A spoon for skimming the moon','A spoon to skim the cream off the moon.','A full jug! Look up. It’s a bit thinner.','Half a jug. The moon says that tickled.'),
OD('thunder','bell',[['pepper',3],['thunder',3]],'The Crack','And the crack. The sharp bit, that makes people say “oh!”','CRACK! Oh! I said oh to myself!','Crick! They will say “eh?” It’s a start.',TH()),
OD('hubert','cock',[],'A weathercock for company','A weathercock. Not for the weather. For company.','He points at me. Nobody ever points at me.','He points at the pond. We talk about the pond.'),
OD('dot','shoe',[['echo',3]],'A hundred horses','One horseshoe that sounds like a hundred horses.','A hundred horses! Mum hid in the piano.','Eleven horses. Mum hid in the sofa.'),
OD('wind','cock',[['feather',3]],'A weathercock that comes along','They always point at me. I want one that comes along.','We’re off! He has never seen the sea.','He comes as far as the gate. It’s nice.'),
OD('twins','key',[['echo',3],['pepper',3]],'A key for two doors','One key, two doors, both at once. At once.','Click click! We’re in. In.','Click. Then, after lunch, click.'),
OD('mayor','cock',[['thunder',3],['echo',3]],'A weathercock heard next door','A weathercock they will hear in the next town. And then hear again.','They wrote to complain. Twice! Framed it.','They wrote to ask if we were well.',R1),
OD('thunder','cock',[['echo',3],['moss',2]],'The Rumble','The rumble goes round the hills and comes home tired. Plenty of going round. Some tired.','Rumble… umble… umble… mble. Home again.','Rumble… and then it got lost. It’ll come back.',TH()),
OD('loll','anchor',[],'An anchor for a puddle','An anchor. The lake is two feet deep. I like to be sure.','It holds! I may never leave.','It mostly holds. We drift with dignity.'),
OD('bram','spoon',[['frost',3]],'A spoon for hot soup','A spoon for people who can’t wait for soup.','One dip, just right. There is ice on my hat.','The soup is cooler. It is also crunchy.'),
OD('gud','anchor',[['feather',3]],'An anchor for one ear','I am a giant. I want an earring. A light one.','It weighs nothing! Is it straight? Climb up.','It hangs low. My shoulder likes it.'),
OD('quill','bell',[['laugh',3]],'A bell nobody minds','A school bell that nobody minds. Not even on Monday.','They ran IN. I had to sit down.','They came in smiling. I am suspicious.',R1),
OD('petra','shoe',[['frost',3],['laugh',3]],'A skate for a cat','A skate for my oldest cat. He finds ice very, very funny.','He did a twirl! He is still telling us.','He fell over and enjoyed it. Good shoe.',R1),
OD('thunder','anchor',[['frost',3],['thunder',3]],'The Shiver','The shiver. It runs down your back, and then you pull up the blanket.','Brrrr. I got goosebumps. On a cloud!','Brr. One goosebump. I’ve named it.',TH()),
OD('mayor','crown',[],'A crown, for no reason','A crown. It’s for a play. There is no play.','I shall wear it only in the bath. And at work.','A little tight. Like the budget.'),
OD('ivo','key',[['mischief',3]],'A key no burglar can find','A key that is never where the burglar looks.','He looked for an hour. It was on his hat.','He found it. It ran away. That’s fair.',R1),
OD('nan','crown',[['moon',3],['feather',2]],'A crown for the moon','The moon would like a crown. Something that won’t weigh on it.','Look at it! It has asked me to curtsy.','It’s wearing it sideways. Moons do.',R1),
OD('dot','crown',[['mischief',3],['laugh',3]],'Queen of the playground','I’m queen of the playground now. My crown should be the naughty, giggly sort.','It bit the headmaster’s sandwich!','It stuck its tongue out. At me!',R1),
OD('wind','bell',[['quiet',3]],'A bell for lying down','A bell to ring when I would like everything to stop. Just for a minute.','.','Hush. Nearly. There was one bee.',R1),
OD('thunder','crown',[['echo',3],['mischief',3],['thunder',3]],'The Grumble','The grumble after. You think it’s over, it comes round again, and it isn’t where you thought. It’s still me, though.','Grumble… (now behind you) …grumble!','Grumble. You saw it coming. I didn’t.',TH(R1))
];
ORDERS.forEach((o,i)=>o.n=i);
const LAST={n:36,last:1,th:1,r:1,who:'thunder',kind:'gong',w:[['thunder',3],['quiet',3]],name:'The Thunder',ask:'That’s every piece. But my recipe snapped: “Two parts thunder, one part…” and then it just stops.',good:'…',ok:'…'};
const LASTHINT=['It wasn’t that. It was something you never notice. Right before the noise.','The bit just before the boom. When all the birds stop.','Shhh. That bit. Two parts me, one part shhh.'];
const FREE={free:1,n:-1,who:'me',kind:null,w:[],name:'Whatever you like',ask:''};
/* orders without end, once the thunder is back */
const SFOR=['my left elbow','a duck in a hurry','the end of the road','a very old pond','somebody’s birthday, I forget whose','a shed with ambitions','the space under the stairs','a nervous bridge','my other hat','a goat’s good side','a long story','Wednesday','a hill that slouches','an uncle','the last biscuit'];
const SDONE=['Perfect. I knew what I meant.','Oh, it does the thing!','I’ll take it everywhere. Slowly.','This is better than the one I imagined.','My neighbour will be so annoyed.','It suits me. It suits everybody.'],SOK=['It does most of the thing.','I’ll hold it at an angle.','Good enough for a hill.','It has character. So has mould.'];
const strange=k=>{const R=rng(k*991+17),kind=KINDS[Math.floor(R()*7)],n=KN[kind]+1,whos=['dot','bram','quill','ivo','petra','loll','hubert','mayor','twins','nan','wind','gud'],w=[],pool=ORES.slice(1);const m=n<6?1+Math.floor(R()*2):1+Math.floor(R()*3);for(let i=0;i<m;i++)w.push([pool.splice(Math.floor(R()*pool.length),1)[0],i&&n>9&&R()<.4?1+Math.floor(R()*2):3]);
 while(w.length>1&&!recipe({kind,w}))w.pop();
 const nm=THING[kind][0].toUpperCase()+THING[kind].slice(1)+' for '+SFOR[Math.floor(R()*SFOR.length)];return{n:100+k,k,strange:1,who:whos[Math.floor(R()*12)],kind,w,name:nm,ask:nm+', please.',good:SDONE[Math.floor(R()*SDONE.length)],ok:SOK[Math.floor(R()*SOK.length)]}};
const THING={spoon:'a spoon',key:'a key',shoe:'a horseshoe',bell:'a bell',cock:'a weathercock',anchor:'an anchor',crown:'a crown',gong:'a gong'};
const ORENAME={iron:'Iron',thunder:'Thunder',moss:'Moss',butter:'Butter',pepper:'Pepper',moon:'Moonlight',echo:'Echo',feather:'Feather',frost:'Frost',laugh:'Laughter',mischief:'Mischief',quiet:'Quiet'};
const ORESAY={iron:'Does as it is told.',thunder:'Never knocks once.',moss:'Likes a good long press.',butter:'Will not stay where you put it.',pepper:'Small, and always three of them.',moon:'Takes its time. Worth it.',echo:'Says it again. Same place.',feather:'Hit it when it lands.',frost:'Crack the ice first.',laugh:'Always starts two others off.',mischief:'Look away, and it has moved.',quiet:'…'};
/* what a thing does when that ore is awake in it: true words for a mix nobody ordered */
const DOES={thunder:'rumbles',moss:'is soft and slightly alive',butter:'slips out of every hand',pepper:'is always in a hurry',moon:'glows after bedtime',echo:'does everything twice',feather:'floats off when you let go',frost:'is freezing',laugh:'can’t stop giggling',mischief:'keeps wandering off',quiet:'makes no sound at all'};
const ALLOY={thunder:'Grumble iron',moss:'Hush-a-bye iron',butter:'Slip iron',pepper:'Hurry iron',moon:'Lantern iron',echo:'Twice iron',feather:'Up iron',frost:'Shiver iron',laugh:'Giggle iron',mischief:'Where-is-it iron',quiet:'Shh iron',
'thunder+moss':'Snoring steel','thunder+butter':'Skid steel','thunder+pepper':'Bang-now steel','thunder+moon':'Storm lantern','thunder+echo':'Next-town steel','thunder+feather':'Loud balloon','thunder+frost':'Hailstone','thunder+laugh':'Belly laugh','thunder+mischief':'Knock and run','thunder+quiet':'The bit before',
'moss+butter':'Picnic steel','moss+pepper':'Nettle steel','moss+moon':'Night garden','moss+echo':'Deep wood','moss+feather':'Nest metal','moss+frost':'March morning','moss+laugh':'Tickle steel','moss+mischief':'Hide-and-seek','moss+quiet':'Sunday nap',
'butter+pepper':'Hot toast','butter+moon':'Cream steel','butter+echo':'Slip slip','butter+feather':'Pastry steel','butter+frost':'Skating steel','butter+laugh':'Banana steel','butter+mischief':'Greased pig','butter+quiet':'Tiptoe steel',
'pepper+moon':'Firefly','pepper+echo':'Hiccup steel','pepper+feather':'Sneeze steel','pepper+frost':'Cold bath','pepper+laugh':'Fizz metal','pepper+mischief':'Itch metal','pepper+quiet':'Held sneeze',
'moon+echo':'Two-moon steel','moon+feather':'Moth metal','moon+frost':'January','moon+laugh':'Midnight feast','moon+mischief':'Sleepwalk steel','moon+quiet':'Three in the morning',
'echo+feather':'Cuckoo metal','echo+frost':'Ice cave','echo+laugh':'Ha ha ha','echo+mischief':'It wasn’t me','echo+quiet':'Empty room',
'feather+frost':'First snow','feather+laugh':'Pillow fight','feather+mischief':'Magpie metal','feather+quiet':'Owl metal',
'frost+laugh':'Snowball steel','frost+mischief':'Ice down the back','frost+quiet':'Snowed in','laugh+mischief':'Back of the class','laugh+quiet':'Giggle in church','mischief+quiet':'Too quiet in there'};
const HAMNAME={old:'Old Faithful',wide:'The Wide One',slow:'The Kind One',show:'The Show-off',pal:'The Good Friend'};
const HAMSAY={old:'A hammer. It hammers.',wide:'Reaches further, and hits two bumps at once.',slow:'Easier to be on time. Never quite perfect.',show:'Perfect counts for more. All else counts for less.',pal:'After six good hits, it catches your next miss.'};
const FINDS=['A stone sandwich. One bite gone.','A left glove, for a very small mountain.','Half a joke. The other half was funnier.','A button from the first trousers.','A fossil of a fern waving.','A snail who took the long way.','A tooth. It’s still chewing.','The hole from a doughnut.','A pebble that thinks it’s a potato.','A potato that thinks it’s a pebble.','Somebody’s Thursday, well pressed.','A tiny door. It’s locked. It’s busy.','A worm’s medal for digging.','An old smell in good condition.','One dice. It says seven.','A map of this rock.','A letter: “Sorry about the volcano.”','A spare full stop.','A petrified yawn.','A comb with one opinion left.','An egg. It would rather not.','A bell for ants.','The mountain’s baby tooth.','A smaller rock. (Don’t.)'];
const PIECE=['the Rattle','the Roll','the Crack','the Rumble','the Shiver','the Grumble'];
const WHO={dot:'Dot',bram:'Bram the baker',quill:'Miss Quill',ivo:'Ivo, who watches at night',petra:'Aunt Petra',loll:'Captain Loll',hubert:'Hubert, a scarecrow',mayor:'The mayor',twins:'Pim (or Pom)',nan:'The moon’s housekeeper',wind:'The wind',gud:'Gudrun, a giant',thunder:'Thunder'};
/* END SIM */

/* ---------- five inks on paper. Everything is a circle, a wedge or a bar, with sprayed grain */
const INK='#211d1c',PAP='#efe2c6',WHI='#fbf4e2',RED='#d5402a',OCH='#e5a42b',BLU='#2d5d80',GRN='#5d7f4c',GRY='#a59d8d',PNK='#e7a08a',SKY='#a9c6c9',STL='#4b4845';
const mk=(w,h,d=1)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*d));c.height=Math.max(1,Math.ceil(h*d));const q=c.getContext('2d');q.scale(d,d);return[c,q]};
const FONT='Futura,"Century Gothic","Avenir Next","Trebuchet MS",Verdana,sans-serif';
let GR=rng(4);
/* sprayed grain inside the present clip, thick at the side a points from and thinning out */
const spray=(q,x,y,w,h,a,col,den=1,soft=1.9)=>{const L=Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a)),M=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a)),n=Math.min(16000,L*M*.2*den),c=Math.cos(a),s=Math.sin(a),cx=x+w/2,cy=y+h/2;q.fillStyle=col;for(let i=0;i<n;i++){const u=Math.pow(GR(),soft)*L-L/2,v=(GR()-.5)*M,r=.45+GR()*.75;q.fillRect(cx+c*u-s*v,cy+s*u+c*v,r,r)}};
/* one flat piece with a shaded side */
const pc=(q,path,col,b,a=2.4,sh='rgba(33,29,28,.62)',den=1)=>{q.fillStyle=col;q.fill(path);if(b){q.save();q.clip(path);spray(q,b[0],b[1],b[2],b[3],a+Math.PI,sh,den);q.restore()}};
const cir=(x,y,r,r2)=>{const p=new Path2D();p.ellipse(x,y,r,r2||r,0,0,TAU);return p},pol=(...v)=>{const p=new Path2D();p.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)p.lineTo(v[i],v[i+1]);p.closePath();return p},rec=(x,y,w,h)=>pol(x,y,x+w,y,x+w,y+h,x,y+h);
const disc=(q,x,y,r,col,a,sh,den)=>pc(q,cir(x,y,r),col,a===null?0:[x-r,y-r,r*2,r*2],a,sh,den);
const bar=(q,x1,y1,x2,y2,w,col)=>{q.strokeStyle=col;q.lineWidth=w;q.beginPath();q.moveTo(x1,y1);q.lineTo(x2,y2);q.stroke()};
const BK=new Map();const baked=(key,w,h,d,fn)=>{const k=key+'|'+w+'|'+h+'|'+d;let c=BK.get(k);if(!c){if(BK.size>260)BK.clear();const[a,q]=mk(w,h,d);GR=rng(key.length*97+w|0);fn(q);BK.set(k,c=a)}return c};

/* ---------- the ores: each has its own outline, so nobody needs the colours */
const OCOL={iron:STL,thunder:OCH,moss:GRN,butter:'#f3d873',pepper:RED,moon:'#e4ebe6',echo:BLU,feather:WHI,frost:'#9fc6d2',laugh:PNK,mischief:INK,quiet:PAP};
const zig=(x,y,s)=>pol(x+4*s,y-30*s,x-17*s,y+5*s,x-2*s,y+4*s,x-7*s,y+30*s,x+17*s,y-7*s,x+2*s,y-5*s,x+12*s,y-30*s);
const OREART={
 iron(q){const p=pol(-31,-14,-9,-33,29,-24,34,14,9,33,-27,25);pc(q,p,'#6b6762',[-34,-34,68,68],.9);q.fillStyle='rgba(251,244,226,.34)';q.fill(pol(-31,-14,-9,-33,29,-24,2,-6));q.fillStyle='rgba(33,29,28,.4)';q.fill(pol(2,-6,29,-24,34,14,9,33))},
 thunder(q){pc(q,pol(-33,-5,-14,-34,22,-31,36,2,17,33,-20,30),OCH,[-36,-36,72,72],.9,'rgba(170,70,20,.7)');q.fillStyle=INK;q.fill(zig(0,0,.86))},
 moss(q){const p=new Path2D();p.arc(0,16,34,Math.PI,0);p.closePath();for(let i=0;i<9;i++){const a=Math.PI*(1+(i+.5)/9),x=Math.cos(a)*33,y=16+Math.sin(a)*33;p.moveTo(x-6,y+3);p.lineTo(x*1.24,16+(y-16)*1.27);p.lineTo(x+6,y+3)}pc(q,p,GRN,[-40,-28,80,46],1,'rgba(20,40,20,.7)');for(const[x,y]of[[-14,4],[6,-4],[16,8],[-2,10]]){q.fillStyle='#c9d49a';q.fill(cir(x,y,3))}},
 butter(q){pc(q,pol(-34,-2,12,-20,36,-6,-10,14),'#fbeaa2',0);pc(q,pol(-34,-2,-10,14,-10,32,-34,15),'#f3d873',[-34,-2,24,34],.6,'rgba(190,120,20,.7)');pc(q,pol(-10,14,36,-6,36,12,-10,32),'#e9c04c',[-10,-6,46,38],.6,'rgba(170,96,20,.7)')},
 pepper(q){for(const[x,y,a,k]of[[-19,-9,.5,.92],[15,-15,-.75,1],[4,17,1.35,1.08]]){q.save();q.translate(x,y);q.rotate(a);q.scale(k,k);const p=new Path2D();p.moveTo(-8,-13);p.quadraticCurveTo(0,-19,8,-13);p.bezierCurveTo(12,2,6,16,-9,24);p.bezierCurveTo(-3,10,-10,2,-8,-13);p.closePath();pc(q,p,RED,[-12,-18,24,44],.7,'rgba(70,10,10,.75)');q.lineCap='round';q.strokeStyle='rgba(251,244,226,.6)';q.lineWidth=2.4;q.beginPath();q.moveTo(-3,-9);q.quadraticCurveTo(-3,0,-3,5);q.stroke();q.fillStyle=GRN;q.fill(cir(0,-15,8.5,4));bar(q,0,-16,4,-24,4,GRN);q.restore()}},
 moon(q){disc(q,0,0,34,INK,2.4,'rgba(90,120,140,.55)');const p=new Path2D();p.arc(0,0,27,-2.2,1.75);p.arc(-13,-1,23,1.28,-1.7,true);p.closePath();pc(q,p,'#f2f3e6',[-8,-28,36,56],2.6,'rgba(80,110,130,.5)')},
 echo(q){for(const[r,c]of[[35,BLU],[27,PAP],[20,BLU],[12,PAP],[6,BLU]])disc(q,0,0,r,c,r>30?1:null)},
 feather(q){const p=new Path2D();p.moveTo(-28,32);p.quadraticCurveTo(-26,-12,30,-34);p.quadraticCurveTo(26,16,-18,26);p.closePath();pc(q,p,WHI,[-30,-34,62,66],.8,'rgba(45,93,128,.75)');q.lineCap='round';bar(q,-32,36,22,-26,3,BLU);for(let i=0;i<4;i++)bar(q,-12+i*9,12-i*10,2+i*8,14-i*11,2,BLU)},
 frost(q){const p=new Path2D();for(let i=0;i<6;i++){const a=i*TAU/6+.52;p.lineTo(Math.cos(a)*35,Math.sin(a)*35)}p.closePath();pc(q,p,'#9fc6d2',[-35,-35,70,70],.8,'rgba(30,70,100,.6)');q.lineCap='round';for(let i=0;i<6;i++){const a=i*TAU/6,c=Math.cos(a),s=Math.sin(a);bar(q,0,0,c*24,s*24,4,WHI);bar(q,c*15,s*15,c*15+Math.cos(a+.9)*9,s*15+Math.sin(a+.9)*9,3,WHI);bar(q,c*15,s*15,c*15+Math.cos(a-.9)*9,s*15+Math.sin(a-.9)*9,3,WHI)}},
 laugh(q){disc(q,0,0,34,PNK,.8,'rgba(170,50,40,.6)');q.strokeStyle=INK;q.lineCap='round';q.lineWidth=4;for(const s of[-1,1]){q.beginPath();q.arc(s*12,-7,7,Math.PI*1.1,-.3);q.stroke()}const p=new Path2D();p.arc(0,5,18,0,Math.PI);p.closePath();q.fillStyle=INK;q.fill(p);q.fillStyle=RED;q.fill(cir(0,17,8,5))},
 mischief(q){const p=pol(0,-37,35,0,0,37,-35,0);q.save();q.clip(p);q.fillStyle=RED;q.fillRect(-40,-40,80,80);q.rotate(Math.PI/4);q.fillStyle=INK;for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)if((i+j)&1)q.fillRect(i*13,j*13,13,13);q.restore();for(const s of[-1,1]){q.fillStyle=WHI;q.fill(cir(s*10,-1,9,8));q.fillStyle=INK;q.fill(cir(s*10+4,0,4))}},
 quiet(q){disc(q,0,0,33,WHI,2.4,'rgba(120,110,95,.35)');q.setLineDash([9,8]);q.lineWidth=4;q.strokeStyle=INK;q.stroke(cir(0,0,33));q.setLineDash([]);q.fillStyle=INK;q.fill(cir(0,0,4))}};
const ore=(q,id,x,y,s,rot)=>{const k=Math.max(24,Math.ceil(s/16)*16),c=baked('ore'+id,k,k,D,g=>{g.translate(k/2,k/2);g.scale(k/84,k/84);OREART[id](g)});if(rot){q.save();q.translate(x,y);q.rotate(rot);q.drawImage(c,-s/2,-s/2,s,s);q.restore()}else q.drawImage(c,x-s/2,y-s/2,s,s)};

/* ---------- the things. Outlines about 100 across, the middle at 0 */
const ITEM={};{let p=new Path2D();p.ellipse(-27,0,23,16,0,0,TAU);p.moveTo(-6,-4);p.lineTo(38,-3);p.arc(42,0,7,-2.6,2.6);p.lineTo(-6,4);p.closePath();ITEM.spoon=p;
 p=new Path2D();p.arc(-28,0,20,0,TAU);p.arc(-28,0,9,0,TAU,true);p.moveTo(-10,-5);p.lineTo(47,-5);p.lineTo(47,18);p.lineTo(38,18);p.lineTo(38,5);p.lineTo(31,5);p.lineTo(31,14);p.lineTo(22,14);p.lineTo(22,5);p.lineTo(-10,5);p.closePath();ITEM.key=p;
 p=new Path2D();p.moveTo(-40,40);p.lineTo(-40,-4);p.arc(0,-4,40,Math.PI,0);p.lineTo(40,40);p.lineTo(20,40);p.lineTo(20,-2);p.arc(0,-2,20,0,Math.PI,true);p.lineTo(-20,40);p.closePath();for(const[x,y]of[[-30,22],[-29,0],[-17,-27],[17,-27],[29,0],[30,22]]){p.moveTo(x+3.4,y);p.arc(x,y,3.4,0,TAU,true)}ITEM.shoe=p;
 p=new Path2D();p.moveTo(-9,-34);p.arc(0,-40,9,2.4,.75);p.lineTo(9,-34);p.quadraticCurveTo(27,-28,28,6);p.lineTo(42,28);p.lineTo(-42,28);p.lineTo(-28,6);p.quadraticCurveTo(-27,-28,-9,-34);p.closePath();p.moveTo(13,33);p.arc(0,33,13,0,Math.PI);p.closePath();ITEM.bell=p;
 p=new Path2D();p.moveTo(-34,-6);p.lineTo(-47,-38);p.lineTo(-26,-30);p.lineTo(-24,-46);p.lineTo(-6,-14);p.lineTo(8,-16);p.lineTo(13,-34);p.lineTo(11,-45);p.lineTo(18,-40);p.lineTo(22,-48);p.lineTo(26,-40);p.lineTo(33,-43);p.lineTo(31,-33);p.lineTo(43,-28);p.lineTo(31,-23);p.quadraticCurveTo(32,8,4,13);p.lineTo(4,24);p.lineTo(34,24);p.lineTo(34,16);p.lineTo(49,28);p.lineTo(34,40);p.lineTo(34,32);p.lineTo(4,32);p.lineTo(4,48);p.lineTo(-4,48);p.lineTo(-4,32);p.lineTo(-32,32);p.lineTo(-44,40);p.lineTo(-40,28);p.lineTo(-44,16);p.lineTo(-32,24);p.lineTo(-4,24);p.lineTo(-4,13);p.quadraticCurveTo(-28,10,-34,-6);p.closePath();p.moveTo(26,-31);p.arc(23,-31,2.6,0,TAU,true);ITEM.cock=p;
 p=new Path2D();p.arc(0,-38,11,0,TAU);p.arc(0,-38,5,0,TAU,true);p.moveTo(-5,-28);p.lineTo(5,-28);p.lineTo(5,-22);p.lineTo(24,-22);p.lineTo(24,-13);p.lineTo(5,-13);p.lineTo(5,32);p.quadraticCurveTo(26,30,33,12);p.lineTo(24,14);p.lineTo(40,-6);p.lineTo(47,17);p.lineTo(41,13);p.quadraticCurveTo(32,44,0,48);p.quadraticCurveTo(-32,44,-41,13);p.lineTo(-47,17);p.lineTo(-40,-6);p.lineTo(-24,14);p.lineTo(-33,12);p.quadraticCurveTo(-26,30,-5,32);p.lineTo(-5,-13);p.lineTo(-24,-13);p.lineTo(-24,-22);p.lineTo(-5,-22);p.closePath();ITEM.anchor=p;
 p=new Path2D();p.moveTo(-40,34);p.lineTo(-46,-20);p.lineTo(-22,4);p.lineTo(0,-36);p.lineTo(22,4);p.lineTo(46,-20);p.lineTo(40,34);p.closePath();for(const[x,y]of[[-46,-25],[0,-42],[46,-25]]){p.moveTo(x+6,y);p.arc(x,y,6,0,TAU)}for(const x of[-22,0,22]){p.moveTo(x+4,22);p.arc(x,22,4,0,TAU,true)}ITEM.crown=p;
 p=new Path2D();p.arc(0,4,40,0,TAU);p.arc(0,4,30,0,TAU,true);p.moveTo(26,4);p.arc(0,4,26,0,TAU);p.arc(0,4,9,0,TAU,true);p.moveTo(-26,-28);p.lineTo(-30,-48);p.lineTo(-24,-48);p.lineTo(-19,-32);p.closePath();p.moveTo(26,-28);p.lineTo(30,-48);p.lineTo(24,-48);p.lineTo(19,-32);p.closePath();ITEM.gong=p}
const sil=(q,k,x,y,s,fill,line,lw)=>{q.save();q.translate(x,y);q.scale(s/100,s/100);if(fill){q.fillStyle=fill;q.fill(ITEM[k])}if(line){q.strokeStyle=line;q.lineWidth=(lw||2)*100/s;q.lineJoin='round';q.stroke(ITEM[k])}q.restore()};
/* the finished thing, cut into its ores */
const thing=(q,k,al,x,y,s,bent)=>{const S=Math.ceil(s/20)*20,c=baked('it'+k+al+(bent?'b':''),S*1.1|0,S*1.1|0,D,g=>{const w=(S*1.1|0)/2;g.translate(w,w);g.scale(S/108,S/108);if(bent)g.transform(1,.12,-.2,1,0,0);const p=ITEM[k],a=al?al.split('+'):[];g.save();g.clip(p);g.fillStyle='#57534f';g.fillRect(-60,-60,120,120);g.fillStyle='#8d877e';g.fill(pol(-60,-60,60,-60,-60,34));
  if(a[0]){g.fillStyle=OCOL[a[0]]===PAP?WHI:OCOL[a[0]]===INK?RED:OCOL[a[0]];g.fill(pol(-60,-60,a[1]?14:44,-60,a[1]?-26:-4,60,-60,60))}if(a[1]){g.fillStyle=OCOL[a[1]]===PAP?WHI:OCOL[a[1]]===INK?RED:OCOL[a[1]];g.fill(pol(60,60,60,-60,42,-60,2,60))}
  spray(g,-52,-52,104,104,-2.3,'rgba(33,29,28,.7)',1.1);spray(g,-52,-52,104,104,.8,'rgba(255,250,236,.6)',.5,3);g.restore();g.strokeStyle=INK;g.lineWidth=2.4;g.lineJoin='round';g.stroke(p)}),z=c.width/D*(s/S);q.drawImage(c,x-z/2,y-z/2,z,z)};
/* what it does. r is about half its size */
const FX={
 thunder(q,x,y,r,t){for(let i=0;i<5;i++){const f=(t*1.3+i*.37)%1;if(f>.55)continue;const a=i*2.4+Math.floor(t*1.3+i*.37)*1.9;q.save();q.translate(x+Math.cos(a)*r*1.25,y+Math.sin(a)*r*1.05);q.rotate(Math.cos(a)*.6);q.scale(r/70,r/70);q.fillStyle=OCH;q.fill(zig(0,0,.8));q.lineWidth=2;q.strokeStyle=INK;q.stroke(zig(0,0,.8));q.restore()}},
 moss(q,x,y,r,t){for(let i=0;i<13;i++){const X=x+(i/12-.5)*r*2.1,h=r*(.16+.12*((i*7)%5)/4)*Math.min(1,t*.8+.1),w=Math.sin(t*1.7+i)*r*.05,b=y+r*.92;q.fillStyle=i%3?GRN:'#86a35c';q.fill(pol(X-r*.06,b,X+w,b-h*1.6,X+r*.06,b));if(i%4===1){q.fillStyle=RED;q.fill(cir(X+w,b-h*1.6,r*.05))}}},
 butter(q,x,y,r,t){for(let i=0;i<5;i++){const f=(t*.45+i*.23)%1,X=x+(i/4-.5)*r*1.5,Y=y+r*.35+f*f*r*.9,z=r*.075*(1-f*.4);q.fillStyle='#e9c04c';q.beginPath();q.arc(X,Y,z,0,Math.PI);q.lineTo(X,Y-z*2.6);q.closePath();q.fill()}},
 pepper(q,x,y,r,t){for(let i=0;i<9;i++){const f=(t*1.7+i*.31)%1,a=i*2.39,d=r*(.7+f*.8),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d,z=r*.09*(1-f);q.save();q.translate(X,Y);q.rotate(a+1.57);q.fillStyle=RED;q.fill(pol(0,-z*1.6,z,z,-z,z));q.restore()}},
 moon(q,x,y,r,t){q.fillStyle='rgba(251,244,226,.3)';q.fill(cir(x,y,r*(1.28+.05*Math.sin(t*2))));q.fillStyle='rgba(251,244,226,.34)';q.fill(cir(x,y,r*(1.08+.04*Math.sin(t*2+1))))},
 echo(q,x,y,r,t){for(let i=0;i<3;i++){const f=(t*.55+i/3)%1;q.strokeStyle=BLU;q.globalAlpha=(1-f)*.8;q.lineWidth=r*.05;q.beginPath();q.arc(x,y,r*(.85+f*.75),0,TAU);q.stroke()}q.globalAlpha=1},
 feather(q,x,y,r,t){for(let i=0;i<4;i++){const f=(t*.22+i*.25)%1,X=x+Math.sin(t*1.4+i*2)*r*.4+(i-1.5)*r*.55,Y=y-r*1.1+f*r*2.1;q.globalAlpha=Math.min(1,(1-f)*3,f*4);ore(q,'feather',X,Y,r*.34,Math.sin(t*1.4+i*2)*.7)}q.globalAlpha=1},
 frost(q,x,y,r,t){q.lineCap='round';for(let i=0;i<7;i++){const a=i*2.39+.4,d=r*(.95+.25*((i*3)%4)/3),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.95,z=r*.11*(.7+.3*Math.sin(t*2+i*2));for(let k=0;k<3;k++){const b=k*Math.PI/3+i;bar(q,X-Math.cos(b)*z,Y-Math.sin(b)*z,X+Math.cos(b)*z,Y+Math.sin(b)*z,r*.035,i%2?WHI:'#9fc6d2')}}},
 laugh(q,x,y,r,t){for(let i=0;i<5;i++){const f=(t*.7+i*.2)%1,a=-2.6+i*.55,X=x+Math.cos(a)*r*(.9+f*.5),Y=y+Math.sin(a)*r*(.9+f*.5);q.globalAlpha=Math.min(1,(1-f)*2.5);q.save();q.translate(X,Y);q.rotate(Math.sin(t*9+i)*.25);q.fillStyle=i%2?RED:PNK;q.beginPath();q.arc(0,0,r*.13,0,Math.PI);q.closePath();q.fill();q.restore()}q.globalAlpha=1},
 mischief(q,x,y,r,t){q.lineCap='round';for(const s of[-1,1]){const k=Math.sin(t*9)*s*r*.13,X=x+s*r*.24;bar(q,X,y+r*.72,X+k,y+r*1.08,r*.06,INK);bar(q,X+k,y+r*1.08,X+k+r*.13,y+r*1.08,r*.07,RED)}},
 quiet(q,x,y,r,t){q.setLineDash([r*.12,r*.12]);q.lineDashOffset=-t*r*.1;q.lineWidth=r*.035;q.strokeStyle=WHI;q.beginPath();q.arc(x,y,r*1.22,0,TAU);q.stroke();q.setLineDash([])}};
const wander=(al,t)=>al.includes('mischief')?[Math.sin(t*1.1)*.3,-Math.abs(Math.sin(t*9))*.05,Math.sin(t*9)*.05]:al.includes('feather')?[Math.sin(t*.9)*.06,-.12+Math.sin(t*1.6)*.09,Math.sin(t*.9)*.1]:al.includes('laugh')?[0,-Math.abs(Math.sin(t*7))*.04,Math.sin(t*14)*.05]:al.includes('thunder')?[Math.sin(t*47)*.008,0,Math.sin(t*39)*.012]:[0,0,0];
const alive=(q,k,al,x,y,s,t,a=1,bent)=>{const l=al?al.split('+'):[],w=reduced?[0,0,0]:wander(al,t);q.save();q.globalAlpha=1;for(const o of l)if(/moon|echo|quiet/.test(o)&&a>.5)FX[o](q,x,y,s*.5,t);q.translate(x+w[0]*s,y+w[1]*s);q.rotate(w[2]);thing(q,k,al,0,0,s,bent);for(const o of l)if(!/moon|echo|quiet/.test(o)&&a>.5)FX[o](q,0,0,s*.5,t);q.restore()};

/* ---------- people, about 200 by 240, cut off at the waist */
const face=(q,x,y,s,m,o={})=>{q.save();q.translate(x,y);q.scale(s,s);q.lineCap='round';q.strokeStyle=INK;q.fillStyle=INK;const e=o.e||16,ey=-6;
 if(m==='joy'){q.lineWidth=4.4;for(const d of[-1,1]){q.beginPath();q.arc(d*e,ey+3,7,Math.PI*1.08,-.25);q.stroke()}}
 else for(const d of[-1,1]){q.fillStyle=WHI;q.fill(cir(d*e,ey,8.4,o.sleepy?6:9));q.fillStyle=INK;q.fill(cir(d*e+(m==='huh'?4:1.5),ey+(m==='huh'?-3:1.5),4.3));if(o.sleepy){q.fillStyle=o.skin;q.fillRect(d*e-9,ey-10,18,9);bar(q,d*e-9,ey-1,d*e+9,ey-1,3,INK)}}
 if(m==='huh'){bar(q,-e-9,ey-15,-e+8,ey-12,4,o.brow||INK);bar(q,e-8,ey-16,e+10,ey-22,4,o.brow||INK)}else if(!o.nobrow){bar(q,-e-9,ey-(m==='joy'?17:15),-e+8,ey-17,4,o.brow||INK);bar(q,e-8,ey-17,e+9,ey-(m==='joy'?17:15),4,o.brow||INK)}
 /* the nose is a wedge */
 if(o.nose!==0){q.fillStyle=o.nc||'rgba(213,64,42,.85)';q.fill(o.nose==='ball'?cir(0,7,8):pol(-2,-6,11,12,-5,12))}
 if(!o.nomouth){const my=o.my||24;if(m==='joy'){const p=new Path2D();p.arc(0,my-5,14,0,Math.PI);p.closePath();q.fillStyle=INK;q.fill(p);q.fillStyle=RED;q.fill(cir(0,my+4,7,4));if(o.gap){q.fillStyle=WHI;q.fillRect(-8,my-5,6,5);q.fillRect(2,my-5,6,5)}}else if(m==='huh'){q.lineWidth=4;q.beginPath();q.moveTo(-10,my+2);q.quadraticCurveTo(-4,my-5,1,my);q.quadraticCurveTo(6,my+5,11,my-2);q.stroke()}else{q.lineWidth=4;q.beginPath();q.arc(0,my-6,10,.5,Math.PI-.5);q.stroke()}}q.restore()};
const S1='#edc39b',S2='#b8784d',S3='#f3d6b2',S4='#8a5638';
const body=(q,col,w1,w2,y=138)=>pc(q,pol(100-w1,y,100+w1,y,100+w2,242,100-w2,242),col,[100-w2,y,w2*2,242-y],.4);
const PPL={
 dot(q,m){q.translate(0,34);body(q,RED,18,62,132);q.fillStyle=WHI;q.fill(pol(78,132,122,132,100,152));for(const s of[-1,1])disc(q,100+s*42,52,20,INK,.6,'rgba(213,64,42,.6)');disc(q,100,88,46,S2,.5);q.save();q.clip(cir(100,88,46));q.fillStyle=INK;q.fill(cir(100,38,42,28));q.restore();face(q,100,92,1.05,m,{gap:1,nose:'ball'})},
 bram(q,m){body(q,WHI,40,86,150);q.fillStyle=BLU;q.fill(pol(66,144,134,144,112,176,88,176));pc(q,rec(62,22,76,40),WHI,[62,22,76,40],0);disc(q,72,24,22,WHI,null);disc(q,128,24,22,WHI,null);disc(q,100,14,26,WHI,.6,'rgba(45,93,128,.55)');pc(q,rec(56,58,88,82),S1,[56,58,88,82],.4);q.fillStyle=RED;q.globalAlpha=.5;q.fill(cir(68,112,10));q.fill(cir(132,112,10));q.globalAlpha=1;face(q,100,92,1,m,{nose:'ball',my:36});q.fillStyle=INK;q.fill(pol(100,108,136,124,100,120,64,124))},
 quill(q,m){pc(q,pol(100,120,166,242,34,242),BLU,[34,120,132,122],.4);q.fillStyle=WHI;q.fill(pol(80,150,100,176,120,150,100,132));disc(q,100,28,21,INK,.5,'rgba(165,157,141,.6)');q.save();q.translate(100,26);q.rotate(-.5);q.fillStyle=OCH;q.fillRect(-38,-4,70,8);q.fillStyle=INK;q.fill(pol(32,-4,44,0,32,4));q.restore();pc(q,cir(100,88,34,46),S3,[66,42,68,92],.4);q.save();q.clip(cir(100,88,34,46));q.fillStyle=INK;q.fillRect(60,38,80,22);q.restore();face(q,100,90,.95,m,{e:15,nobrow:m!=='huh'});q.lineWidth=4;q.strokeStyle=RED;for(const s of[-1,1])q.stroke(cir(100+s*14.5,85,13));bar(q,97,85,103,85,4,RED)},
 ivo(q,m){pc(q,pol(62,140,138,140,174,242,26,242),INK,[26,140,148,102],.4,'rgba(45,93,128,.8)');for(let i=0;i<3;i++)disc(q,100,164+i*26,5,OCH,null);disc(q,100,92,42,S4,.5);q.fillStyle=BLU;q.save();q.fill(pol(52,72,148,72,138,34,62,34));q.fillStyle=INK;q.fill(pol(46,72,154,72,146,82,54,82));q.restore();disc(q,100,52,9,OCH,null);face(q,100,100,1,m,{sleepy:m==='ask',skin:S4,nose:'ball'});bar(q,166,170,166,200,4,INK);q.fillStyle=INK;q.fillRect(152,198,28,6);q.fillStyle=OCH;q.fillRect(155,204,22,24);q.fillStyle=WHI;q.fill(pol(166,208,172,224,160,224));q.fillStyle=INK;q.fillRect(152,228,28,6)},
 petra(q,m){body(q,OCH,34,80,146);for(let i=0;i<5;i++)disc(q,60+i*20,196+(i%2)*18,6,RED,null);disc(q,100,92,50,GRY,.5);disc(q,100,98,40,S1,.5);face(q,100,102,1,m);/* a cat for a hat */const c=new Path2D();c.arc(100,46,34,Math.PI,0);c.closePath();q.fillStyle=INK;q.fill(c);q.fill(cir(68,32,18));q.fill(pol(52,26,54,4,68,16));q.fill(pol(70,16,84,6,84,28));q.lineWidth=8;q.lineCap='round';q.strokeStyle=INK;q.beginPath();q.moveTo(130,42);q.quadraticCurveTo(162,40,154,8);q.stroke();q.fillStyle=OCH;for(const x of[62,75])q.fill(m==='joy'?rec(x-4,30,8,2.5):cir(x,31,4));},
 loll(q,m){body(q,WHI,40,84,146);for(let i=0;i<4;i++){q.fillStyle=BLU;const y=156+i*23,w=42+i*10;q.fillRect(100-w-2,y,w*2+4,10)}disc(q,100,88,42,S1,.5);pc(q,pol(54,98,146,98,124,152,100,176,76,152),RED,[54,98,92,78],.5);face(q,100,88,1,m,{nose:'ball',my:30});q.fillStyle=INK;q.fill(pol(48,62,152,62,140,40,60,40));q.fillStyle=WHI;q.fillRect(62,24,76,18);disc(q,100,46,8,OCH,null)},
 hubert(q,m){bar(q,4,176,196,176,12,'#7b5530');pc(q,pol(56,150,144,150,158,242,42,242),GRN,[42,150,116,92],.4);for(let i=0;i<9;i++)bar(q,64+i*9,146,58+i*10.4,166,3.5,OCH);for(const s of[-1,1])for(let i=0;i<4;i++)bar(q,100+s*88,176,100+s*(98+i%2*4),164+i*8,3.5,OCH);pc(q,pol(62,66,138,62,146,128,118,146,82,146,54,128),'#dcb878',[54,62,92,84],.5,'rgba(110,60,20,.65)');face(q,100,98,1,m,{nc:RED,my:28});if(m!=='joy')for(let i=-1;i<2;i++)bar(q,100+i*8,121,100+i*8,130,2.5,INK);pc(q,pol(100,-4,150,62,50,62),INK,[50,0,100,62],.5,'rgba(229,164,43,.5)');q.fillStyle=INK;q.fill(cir(100,64,66,8));q.fillStyle=RED;q.fill(pol(71,42,129,42,137,54,63,54))},
 mayor(q,m){disc(q,100,218,88,RED,.4);q.fillStyle=WHI;q.fill(pol(78,134,122,134,100,190));disc(q,100,100,34,S3,.5);q.fillStyle=INK;q.fillRect(72,18,56,54);q.fillRect(56,68,88,9);q.fillStyle=OCH;q.fillRect(72,56,56,8);face(q,100,102,.85,m,{nose:'ball'});q.fillStyle=INK;q.fill(pol(100,116,124,110,120,122,100,119,80,122,76,110));for(let i=0;i<9;i++){const a=.35+i*.305;disc(q,100+Math.cos(a)*62,146+Math.sin(a)*56,i===4?12:7,OCH,i===4?.5:null)}},
 twins(q,m){q.translate(0,30);for(const[s,c,k]of[[-1,BLU,m],[1,RED,m==='ask'?'joy':m]]){const x=100+s*44;pc(q,pol(x-22,136,x+22,136,x+46,216,x-46,216),c,[x-46,136,92,80],.4);disc(q,x,94,37,S2,.5);q.save();q.clip(cir(x,94,37));q.fillStyle=INK;q.fillRect(x-40,52,80,22);q.restore();q.fillStyle=c;q.fill(pol(x-32,66,x+32,66,x+s*8,16));disc(q,x+s*8,16,8,WHI,null);face(q,x,98,.82,k,{gap:1,nose:'ball'})}},
 nan(q,m){body(q,BLU,38,82,146);for(const[x,y]of[[70,190],[104,206],[132,180],[92,170],[58,222],[142,222]]){q.fillStyle=WHI;q.fill(pol(x,y-7,x+2,y-2,x+7,y,x+2,y+2,x,y+7,x-2,y+2,x-7,y,x-2,y-2))}disc(q,100,88,50,BLU,.5);q.fillStyle=BLU;q.fill(pol(76,132,124,132,136,156,64,156));disc(q,100,92,38,'#f1eee0',.5,'rgba(80,110,130,.6)');q.fillStyle='rgba(120,140,150,.35)';q.fill(cir(122,72,6));q.fill(cir(76,112,5));face(q,100,96,.95,m,{nc:SKY});bar(q,168,242,176,120,6,'#7b5530');for(let i=0;i<7;i++){const a=-2.6+i*.35;q.fillStyle=i%2?WHI:PNK;q.fill(pol(172,124,177+Math.cos(a)*44,114+Math.sin(a)*48,179+Math.cos(a+.24)*44,114+Math.sin(a+.24)*48,180,124))}},
 wind(q,m){q.lineCap='round';for(const[r,c,w]of[[62,SKY,17],[45,BLU,13]]){q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.arc(100,96,r,.5,TAU*.97);q.stroke()}for(let i=0;i<5;i++){q.strokeStyle=i%2?BLU:SKY;q.lineWidth=13-i;q.beginPath();const y=164+i*17,w=78-i*12;q.moveTo(100-w,y);q.quadraticCurveTo(100,y+16*(i%2?-1:1),100+w,y);q.stroke()}disc(q,100,96,40,'#dbe8e4',.5,'rgba(45,93,128,.55)');face(q,100,98,1,m,{nc:SKY});q.fillStyle=RED;q.fill(pol(62,132,138,132,130,148,70,148));q.fill(pol(130,134,196,118,188,146,136,150))},
 gud(q,m){disc(q,100,150,112,S1,.5);q.fillStyle=RED;q.globalAlpha=.45;q.fill(cir(34,168,20));q.fill(cir(166,168,20));q.globalAlpha=1;pc(q,pol(-20,76,-20,20,100,34,220,20,220,76,100,58),OCH,[-20,20,240,56],.5);for(let i=0;i<6;i++)bar(q,10+i*36,30+Math.abs(i-2.5)*-3,20+i*36,62-Math.abs(i-2.5)*-2,4,'#b87414');face(q,100,140,1.9,m,{nose:'ball'});disc(q,186,206,10,GRY,null)},
 thunder(q,m){for(const[x,y,r,c]of[[46,150,44,'#3f4c5c'],[156,152,42,'#3f4c5c'],[70,104,46,'#4d5d70'],[134,100,50,'#4d5d70'],[100,140,62,'#5c6f84']])disc(q,x,y,r,c,.6,'rgba(33,29,28,.75)',1.2);q.fillStyle='#5c6f84';q.fill(cir(100,136,46));face(q,100,134,1.2,m,{nose:0,brow:INK});q.fillStyle=OCH;q.fill(zig(52,208,.62));q.fill(zig(148,208,.62));q.strokeStyle=RED;q.lineWidth=4;q.beginPath();q.moveTo(112,80);q.lineTo(104,92);q.lineTo(114,98);q.lineTo(106,110);q.stroke()}};
const person=(q,w,m,x,y,h)=>{const H2=Math.ceil(h/24)*24,c=baked('p'+w+m,H2*200/240,H2,D,g=>{g.scale(H2/240,H2/240);PPL[w](g,m)});q.drawImage(c,x-h*200/480,y,h*200/240,h)};
/* the smith: her body here, her arms in the scene */
const smithArt=(q,m)=>{pc(q,pol(56,128,150,128,178,262,30,262),BLU,[30,128,148,134],.4);pc(q,pol(74,146,134,146,150,262,58,262),INK,[58,146,92,116],.4,'rgba(165,157,141,.5)');bar(q,78,146,86,120,7,INK);bar(q,130,146,120,120,7,INK);disc(q,104,82,44,S2,.5);const p=new Path2D();p.arc(104,76,47,Math.PI*1.02,-.06);p.closePath();pc(q,p,RED,[57,29,94,48],.5);for(const[x,y]of[[82,54],[104,46],[126,56],[94,66],[116,68]]){q.fillStyle=WHI;q.fill(cir(x,y,3.6))}q.fillStyle=RED;q.fill(pol(62,68,30,54,40,78));q.fill(pol(62,72,26,84,46,96));face(q,108,92,1,m==='hit'?'joy':m,{nose:'ball',e:17})};
const goose=(q,x,y,s,t,go,look)=>{q.save();q.translate(x,y);q.scale(s*look,s);q.lineCap='round';for(const d of[-1,1]){const k=go?Math.sin(t*10)*d*7:0;bar(q,d*7,-16,d*7+k,-2,4.5,RED);bar(q,d*7+k,-2,d*7+k+9,-2,4.5,RED)}const p=new Path2D();p.moveTo(-44,-46);p.lineTo(26,-46);p.arc(0,-46,27,0,Math.PI*.96);p.closePath();q.fillStyle=WHI;q.fill(p);q.strokeStyle=INK;q.lineWidth=2.6;q.stroke(p);q.fillStyle=GRY;q.fill(pol(-28,-44,10,-44,-6,-28));const n=pol(12,-46,26,-46,30,-92,20,-92);q.fillStyle=WHI;q.fill(n);q.stroke(n);q.fill(cir(26,-96,12));q.stroke(cir(26,-96,12));q.fillStyle=OCH;q.fill(pol(36,-101,58,-94,36,-89));q.stroke(pol(36,-101,58,-94,36,-89));q.fillStyle=INK;q.fill(cir(28,-98,2.8));q.restore()};

/* ---------- the window, and where everything stands in it */
const cv=document.getElementById('smithy'),g=cv.getContext('2d'),probe=document.getElementById('probe');
let W=390,H=844,D=1,cap=2,T0=8,bot=800,av=790,wide=false,U=1,cx=195,Z={},BACK=null,GRAIN=null,reduced=false,clock=0,shake=0;
const font=(s,b,i)=>`${i?'italic ':''}${b?'bold ':''}${s}px ${FONT}`;
const lines=(q,t,w)=>{const o=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(q.measureText(n).width>w&&l){o.push(l);l=p}else l=n}if(l)o.push(l);return o};
const text=(q,t,x,y,s,c,o={})=>{q.font=font(s,o.b,o.i);q.textAlign=o.a||'left';q.textBaseline='alphabetic';q.fillStyle=c;const l=o.w?lines(q,t,o.w):[t];l.forEach((v,i)=>q.fillText(v,x,y+i*s*1.24));return l.length};
const fit=(q,t,s,w,b)=>{q.font=font(s,b);const n=q.measureText(t).width;return n>w?Math.max(12,s*w/n):s};
const panelBox=(q,x,y,w,h,f,c=INK,lw=2.6)=>{q.fillStyle='rgba(33,29,28,.25)';q.fillRect(x+4,y+5,w,h);q.fillStyle=f;q.fillRect(x,y,w,h);if(c){q.lineWidth=lw;q.strokeStyle=c;q.strokeRect(x,y,w,h)}};
const fx=x=>cx-Z.bw/2+x/100*Z.bw,ux=x=>(x-cx+Z.bw/2)/Z.bw*100;
const size=()=>{W=Math.max(200,Page.innerWidth);H=Math.max(200,Page.innerHeight);D=Math.min(cap,Math.max(1,window.devicePixelRatio||1));const s=getComputedStyle(probe),ti=parseFloat(s.paddingTop)||0,bi=parseFloat(s.paddingBottom)||0;cv.width=Math.round(W*D);cv.height=Math.round(H*D);T0=ti+8;bot=Math.max(T0+270,H-bi-46);av=bot-T0;wide=W>=700&&W>H*.85;U=clamp(Math.min(av/700,wide?W/1000:W/390),.56,2.4);cx=W/2;
 Z={bw:wide?Math.min(W*.46,460*U):Math.min(W-56,430),by:bot-122*U};Z.sm=wide?cx-Z.bw/2-70*U:cx-Math.min(W*.27,130*U);Z.px=wide?Math.min(W-105*U,cx+Z.bw/2+150*U):0;Z.ph=280*U;Z.th=30*U;
 const cols=wide?12:6;Z.cols=cols;Z.cw=Math.min((Math.min(W,wide?1100*U:520)-16)/cols,96*U+10);Z.ch=clamp(62*U,47,Math.max(47,Z.cw*.92));if(wide)Z.ch=Math.min(Z.cw,Math.max(52,74*U));Z.bin=bot-Z.ch*12/cols;Z.pb=Z.bin-24*U;Z.pt=Z.pb-116*U;Z.bx=wide?Math.min(cx+210*U,W-60):cx+Math.min(W*.345,170*U);Z.ux=wide?cx-210*U:cx-Math.min(W*.345,170*U);
 const snd=document.getElementById('snd');snd.style.left=W-54+'px';snd.style.top=T0-2+'px';BK.clear();back0();if(!GRAIN){const[c,q]=mk(200,200,1),R=rng(8);for(let i=0;i<5200;i++){q.fillStyle=R()<.5?'rgba(33,29,28,.07)':'rgba(255,250,236,.1)';q.fillRect(R()*200,R()*200,1+R()*1.2,1+R()*1.2)}GRAIN=c}};
/* the poster behind everything */
const back0=()=>{const[c,q]=mk(W,H,Math.min(D,1.5));GR=rng(12);q.fillStyle=PAP;q.fillRect(0,0,W,H);const by=Z.by,fl=by+44*U,R=rng(3);
 /* sun */const sx=wide?W*.17:W*.2,sy=T0+(wide?150:190)*U,sr=(wide?92:74)*U;disc(q,sx,sy,sr,OCH,2.2,'rgba(213,64,42,.6)',1.1);
 /* far hills, then the mountain with its smoking top */
 const m=wide?cx+W*.23:W*.74,mt=T0+(wide?110:170)*U,mw=wide?Math.max(360*U,W*.3):250*U;
 for(const[x,w,h,c]of[[0,.36,190,SKY],[W*.34,.3,130,'#c3cdbb'],[W,.34,170,SKY]])pc(q,pol(x-W*w,fl,x,fl-h*U*1.5,x+W*w,fl),c,[x-W*w,fl-h*U*1.5,W*w*2,h*U*1.5],1.1,'rgba(45,93,128,.5)',.6);
 pc(q,pol(m-mw,fl,m-34*U,mt,m-10*U,mt+16*U,m+12*U,mt+4*U,m+30*U,mt+10*U,m+mw,fl),BLU,[m-mw,mt,mw*2,fl-mt],.7,'rgba(20,30,40,.8)',.8);q.fillStyle=WHI;q.fill(pol(m-34*U,mt,m-10*U,mt+16*U,m+12*U,mt+4*U,m+30*U,mt+10*U,m+66*U,mt+68*U,m+38*U,mt+52*U,m+14*U,mt+84*U,m-12*U,mt+54*U,m-44*U,mt+78*U,m-66*U,mt+56*U));
 for(let i=0;i<5;i++){const r=(15+i*7)*U;disc(q,m+(i*26-2)*U,mt-(16+i*17)*U,r,i%2?GRY:'#c8bfac',.6,'rgba(33,29,28,.4)')}
 /* the forge: a black round mouth, and beams that hold the roof */
 const r=Z.r=(wide?205:178)*U,fy=Z.fy=by-62*U;disc(q,cx,fy,r+13*U,RED,2.4,'rgba(90,14,8,.7)');disc(q,cx,fy,r,INK,1.57,'rgba(213,64,42,.55)',.55);
 q.fillStyle=INK;const b=(x1,y1,x2,y2,w)=>{const a=Math.atan2(y2-y1,x2-x1),s=Math.sin(a)*w/2,c2=Math.cos(a)*w/2;q.fill(pol(x1-s,y1+c2,x2-s,y2+c2,x2+s,y2-c2,x1+s,y1-c2))};
 if(wide){const a=Math.max(16,W*.025),z=Z.sm-120*U,y=fl-225*U;if(z-a>110*U){Z.rack=[a,z,y];b(a+8*U,fl,a+8*U,y-14*U,9*U);b(z-8*U,fl,z-8*U,y-14*U,9*U);b(a-6*U,y,z+6*U,y,9*U)}else Z.rack=null}
 /* floor */pc(q,rec(-5,fl,W+10,H-fl+10),'#caa878',[0,fl,W,H-fl],1.57,'rgba(110,60,20,.55)',.7);q.fillStyle=INK;q.fillRect(0,fl-3*U,W,6*U);for(let i=0;i<W/(74*U)+2;i++){const x=(i-.5)*74*U+R()*20;q.fillStyle='rgba(80,46,20,.4)';q.fillRect(x,fl+(18+(i%4)*24)*U,46*U,2.4*U)}
 /* the flowers by the door, because somebody waters them */
 for(const x of wide?[W*.04,W*.075,W*.955]:[W*.035,W*.965]){bar(q,x,fl,x+3*U,fl-34*U,3*U,GRN);q.fillStyle=GRN;q.fill(pol(x,fl-6*U,x-14*U,fl-22*U,x+2*U,fl-16*U));disc(q,x+3*U,fl-38*U,9*U,x>W/2?RED:PNK,.6);q.fillStyle=OCH;q.fill(cir(x+3*U,fl-38*U,3*U))}
 BACK=c};

/* ---------- the order, always in sight */
let cardBox={x:0,y:0,w:0,h:0};
const pipRow=(q,x,y,s,w,now,riddle)=>{ore(q,riddle?'quiet':w.id,x+s*.5,y+s*.5,s);if(riddle){q.fillStyle=WHI;q.fill(cir(x+s*.5,y+s*.5,s*.36));text(q,'?',x+s*.5,y+s*.5+s*.22,s*.62,INK,{a:'center',b:1})}const k=s*.27,n=Math.min(3,Math.max(w.need,now)),X=x+s*1.1,Y=y+s*.5-k*.85,h=k*1.7;for(let i=0;i<n;i++){q.fillStyle=i<now?i<w.need?w.ok?'#4c9a4e':OCH:RED:WHI;q.fillRect(X+i*k,Y,k,h)}if(n){q.fillStyle='rgba(33,29,28,.45)';for(let i=1;i<n;i++)q.fillRect(X+i*k-.6,Y,1.2,h);q.lineWidth=2;q.strokeStyle=INK;q.strokeRect(X,Y,n*k,h)}if(w.ok&&now){q.strokeStyle=GRN;q.lineWidth=3;q.lineCap='round';q.lineJoin='round';q.beginPath();q.moveTo(x+s*1.98,y+s*.52);q.lineTo(x+s*2.12,y+s*.68);q.lineTo(x+s*2.36,y+s*.34);q.stroke()}return s*2.5};
const hidden=o=>!!(o.r&&!(B.tries[o.n]>0)&&!B.done[o.n]);
const orderCard=(o,pot,mood,showMix)=>{if(o.free&&!showMix)return;const small=av<470,fs=wide?Math.round(clamp(16*U,15,23)):small?14:15.5,ph=wide?0:small?64:78,w=wide?Math.min(330*U,W*.34):Math.min(W-20-54,470),x=wide?clamp(Z.px-w*.55,cx+60,W-w-14):10,tw=w-ph-22;g.font=font(fs,0);const hint=B.tries[o.n]>0,ask=o.last&&hint?LASTHINT[(B.tries[o.n]-1)%3]:o.ask,L=ask?lines(g,ask,tw):[],ic=small?28:wide?40*Math.min(1.4,U):37,C=check(o,pot),hid=hidden(o);
 const ws=o.w.length&&!o.free,h=Math.max(ph?ph+8:0,L.length*fs*1.24+(showMix&&!o.free?ic+10:0)+16),y=wide?Math.max(T0+46,Z.by+46*U-Z.ph-h-22*U):T0;if(o.free){cardBox={x,y:T0,w,h:0};return}cardBox={x,y,w,h};panelBox(g,x,y,w,h,WHI);if(wide){g.fillStyle=WHI;g.beginPath();g.moveTo(Z.px-12*U,y+h-2);g.lineTo(Z.px+2*U,y+h+18*U);g.lineTo(Z.px+14*U,y+h-2);g.fill();g.lineWidth=2.6;g.strokeStyle=INK;g.beginPath();g.moveTo(Z.px-12*U,y+h);g.lineTo(Z.px+2*U,y+h+18*U);g.lineTo(Z.px+14*U,y+h);g.stroke()}
 if(ph){g.save();g.beginPath();g.rect(x+1,y+1,ph+2,h-2);g.clip();g.fillStyle=o.th?OCH:SKY;g.fillRect(x,y,ph+3,h);person(g,o.who,mood,x+ph/2+2,o.who==='thunder'?y+h/2-ph*.6:y+h-ph*1.12,ph*1.25);g.restore();g.fillStyle=INK;g.fillRect(x+ph+2,y,2.4,h)}
 const X=x+ph+13;L.forEach((l,i)=>text(g,l,X,y+fs+7+i*fs*1.24,fs,INK));
 if(showMix){const Y=y+h-ic-7;let xx=X;const pz=Math.min(ic*.86,(x+w-8-X-ic-12-(C.extra.length?ic*.8:0))/Math.max(1,C.w.length)/2.52);const k=o.kind;g.fillStyle=C.kindOk?GRN:PAP;g.beginPath();g.arc(xx+ic/2,Y+ic/2,ic*.58,0,TAU);g.fill();g.lineWidth=1.8;g.strokeStyle=INK;g.stroke();sil(g,k,xx+ic/2,Y+ic/2,ic*.86,C.kindOk?WHI:INK);xx+=ic+12;for(const w of C.w){const q=hid&&!w.ok;xx+=pipRow(g,xx,Y+(ic*.86-pz)/2,pz,q?{...w,need:0,have:0}:o.last?{...w,need:3}:w,q?0:w.have,q)}for(const e of C.extra.slice(0,1)){g.globalAlpha=.9;ore(g,e,Math.min(xx+ic*.45,x+w-ic*.5),Y+ic*.43,ic*.8);g.globalAlpha=1;g.strokeStyle=RED;g.lineWidth=3.5;const X2=Math.min(xx+ic*.45,x+w-ic*.5);bar(g,X2-ic*.36,Y+ic*.1,X2+ic*.36,Y+ic*.76,3.5,RED)}}};

/* ---------- pieces of the scene */
const fire=(x,y,w,h)=>{for(let i=0;i<7;i++){const f=(i/6-.5)*1.6,a=(1-Math.abs(f)*.75)*(.75+.25*Math.sin(clock*(9+i%3*2)+i*2)),X=x+f*w;g.fillStyle=i%2?OCH:RED;g.fill(pol(X-w*.2,y,X+Math.sin(clock*6+i)*w*.06,y-h*a,X+w*.2,y))}g.fillStyle=WHI;for(let i=0;i<3;i++){const X=x+(i-1)*w*.42;g.fill(pol(X-w*.09,y,X,y-h*.38*(.8+.2*Math.sin(clock*11+i)),X+w*.09,y))}};
const HOTC=['#7c2a1c',RED,'#ef7a2c',OCH,'#f7d77a','#fff7dc'];
/* the pot is cut open, so everything in it can be seen */
const potArt=(x,yb,s,G,pot,tilt,hot,drops)=>{g.save();g.translate(x,yb-58*s);g.rotate(tilt||0);g.translate(0,58*s);const w=78*s,h=112*s;const body0=pol(-w-8*s,-h,-w*.72,0,w*.72,0,w+8*s,-h);g.lineJoin='round';g.lineWidth=5*s;g.strokeStyle=GRY;g.stroke(body0);g.strokeRect(-w-16*s,-h-9*s,w*2+32*s,12*s);g.fillStyle='#57514c';g.fill(body0);g.fill(rec(-w-16*s,-h-9*s,w*2+32*s,12*s));g.fill(pol(w+8*s,-h-9*s,w+30*s,-h-15*s,w+10*s,-h+12*s));
 const in0=pol(-w+3*s,-h+4*s,-w*.62,-10*s,w*.62,-10*s,w-3*s,-h+4*s);g.fillStyle='#3a2320';g.fill(in0);g.save();g.clip(in0);
 if(hot!==undefined&&hot>.02){const n=pot.length,top=-10*s-(h-24*s)*clamp(.22+n*.05,0,.92)*(1-(G?G.fill||0:0)*.85);const c=count(pot);let y=-6*s,tot=-6*s-top;ORES.forEach((id,k)=>{if(!c[id])return;const hh=tot*c[id]/n;g.fillStyle=id==='iron'?'#6b6762':id==='quiet'?PAP:id==='mischief'?'#7b2a22':OCOL[id];g.beginPath();g.moveTo(-w,y);for(let i=0;i<=8;i++)g.lineTo(-w+i*w/4,y-hh+Math.sin(clock*(3+hot*5)+i*1.3+k)*4*s*hot);g.lineTo(w,y);g.lineTo(w,y+4);g.lineTo(-w,y+4);g.fill();y-=hh});g.globalAlpha=clamp(hot*.95-.1,0,.82);g.fillStyle=hot>.9?'#fff7dc':hot>.6?'#f3b64a':'#ea6a32';g.fillRect(-w,top-6*s,w*2,-top+6*s);g.globalAlpha=1;for(let i=0;i<6*hot;i++){const f=(clock*(.7+hot)+i*.37)%1,r=(3+i%3*2)*s;g.fillStyle='rgba(255,247,220,.8)';g.fill(cir((((i*47)%100)/100-.5)*w*1.3,mix(-12*s,top,f),r*(1-f*.4)))}}
 if(hot===undefined||hot<.55){g.globalAlpha=hot===undefined?1:clamp(1.3-hot*2.4,0,1);const per=5,sz=(pot.length>10?32:35)*s;pot.forEach((id,i)=>{const row=Math.floor(i/per),k=i%per,n=Math.min(per,pot.length-row*per),X=(k-(n-1)/2)*(row?27:23)*s+(row%2?6:-3)*s*(n>1?1:0),Y=-26*s-row*25*s;const d=drops&&drops[i];if(d&&d.t<d.d)return;ore(g,id,X,Y+(d?Math.max(0,1-(d.t-d.d)*7)*4*s:0),sz,((i*37)%7-3)*.13)});g.globalAlpha=1}
 g.restore();g.strokeStyle='rgba(251,244,226,.35)';g.lineWidth=2*s;g.beginPath();g.moveTo(-w-2*s,-h+6*s);g.lineTo(-w*.68,-6*s);g.stroke();g.restore()};
const anvil=()=>{const y=Z.by,s=U,w=Z.bw/2;g.fillStyle='#3d3936';g.fill(pol(cx-w-10*s,y,cx+w+34*s,y,cx+w-6*s,y+22*s,cx+w*.46,y+34*s,cx+w*.36,y+58*s,cx+w*.62,y+90*s,cx-w*.62,y+90*s,cx-w*.36,y+58*s,cx-w*.46,y+34*s,cx-w+4*s,y+24*s));g.fillStyle='#8b847a';g.fill(pol(cx-w-10*s,y,cx+w+34*s,y,cx+w+22*s,y+7*s,cx-w-6*s,y+7*s));g.fillStyle='rgba(251,244,226,.16)';g.fill(pol(cx-w*.36,y+58*s,cx-w*.2,y+58*s,cx-w*.36,y+90*s,cx-w*.62,y+90*s));g.fillStyle='#7b4a26';g.fillRect(cx-w*.52,y+90*s,w*1.04,Math.max(20,H-y-90*s));g.fillStyle=INK;g.fillRect(cx-w*.52,y+99*s,w*1.04,5*s);g.fillStyle='rgba(33,29,28,.3)';g.fillRect(cx+w*.2,y+90*s,w*.32,Math.max(20,H-y-90*s))};
let hx=50,hd=0,hr=0,jolt=0,lastQ=0;/* where the hammer is, and how far down */
const HAMSHAPE={old:[44,34,INK,GRY],wide:[82,30,INK,RED],slow:[52,40,GRN,WHI],show:[46,38,OCH,RED],pal:[46,34,BLU,WHI]};
const hammerHead=(q,x,y,s,id)=>{const[a,b,c,d]=HAMSHAPE[id];pc(q,rec(x-a*s/2,y-b*s,a*s,b*s),c,0);q.fillStyle=d;q.fillRect(x-a*s/2,y-9*s,a*s,3.4*s);q.fillStyle='rgba(251,244,226,.24)';q.fillRect(x-a*s/2,y-b*s,a*s*.24,b*s);if(id==='pal'){q.fillStyle=WHI;q.fill(cir(x-8*s,y-22*s,3*s));q.fill(cir(x+8*s,y-22*s,3*s))}if(id==='show'){q.fillStyle=WHI;q.fill(pol(x,y-34*s,x+5*s,y-24*s,x+14*s,y-23*s,x+7*s,y-17*s,x,y-12*s,x-7*s,y-17*s,x-14*s,y-23*s,x-5*s,y-24*s))}if(id==='slow'){q.lineWidth=2.6*s;q.strokeStyle=WHI;q.beginPath();q.arc(x,y-24*s,8*s,.3,Math.PI-.3);q.stroke()}};
const smithAt=()=>[Z.sm,Z.by+46*U,reduced?0:hd*5*U];const smith=G=>{const s=U,x=Z.sm,yb=Z.by+46*s,h=262*s,m=hr>.0&&lastQ===3?'hit':G&&G.st==='ham'&&lastQ===0&&hr>0?'huh':'ask';const k=Math.ceil(h/20)*20,c=baked('smith'+m,k*210/262,k,D,q=>{q.scale(k/262,k/262);smithArt(q,m)});const lean=reduced?0:hd*5*s;g.drawImage(c,x-h*104/262+lean,yb-h+Math.sin(clock*1.7)*1.6*s+hd*4*s,h*210/262,h);
};
/* one long arm, elbow up, that reaches the whole bar */
const arm=()=>{const s=U,[x,yb,lean]=smithAt();const by=Z.by-Z.th,top=by-(wide?96:88)*s,X=mix(wide?fx(hx):Math.max(fx(hx),x+112*s),fx(hx),hd),Y=mix(top,by+2*s,hd),a=(1-hd)*-.5,sx=x+34*s+lean,sy=yb-118*s+hd*4*s;const q0=a*.55,hl=-62*s*(wide?1:.8),hv=-18.5*s,gx=X+hl*Math.cos(q0)-hv*Math.sin(q0),gy=Y+hl*Math.sin(q0)+hv*Math.cos(q0);
 g.lineCap='round';g.lineJoin='round';const ex=(sx+gx)/2,ey=Math.min(sy,gy)-(34-Math.min(26,Math.abs(gx-sx)*.12))*s*(1-hd*.45);g.strokeStyle=INK;g.lineWidth=27*s;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.lineTo(gx,gy);g.stroke();g.strokeStyle=S2;g.lineWidth=21*s;g.beginPath();g.moveTo(sx,sy);g.lineTo(ex,ey);g.lineTo(gx,gy);g.stroke();g.strokeStyle=BLU;g.lineWidth=27*s;g.beginPath();g.moveTo(sx,sy);g.lineTo(mix(sx,ex,.5),mix(sy,ey,.5));g.stroke();
 g.save();g.translate(X,Y);g.rotate(a*.55);g.fillStyle='#8a5a32';g.fillRect(-84*s*(wide?1:.85),-23*s,84*s*(wide?1:.85),9*s);hammerHead(g,0,0,s,B.ham);g.restore();disc(g,gx,gy,14*s,S2,null);g.strokeStyle=INK;g.lineWidth=2.4*s;g.stroke(cir(gx,gy,14*s))};
/* the metal, and the bumps that come up out of it */
const metal=G=>{const s=U,p=G.i/G.L.length,th=Z.th=mix(34,20,p)*s,w=Z.bw/2*mix(.93,1.04,p),y=Z.by,wob=i=>(1-p)*Math.sin(i*2.1+G.seed)*4*s;const P=new Path2D();P.moveTo(cx-w,y);P.lineTo(cx-w-3*s,y-th*.5);for(let i=0;i<=14;i++)P.lineTo(cx-w+i*w/7,y-th+wob(i));P.lineTo(cx+w+3*s,y-th*.5);P.lineTo(cx+w,y);P.closePath();const wet=G.st==='water';g.fillStyle='rgba(213,64,42,.35)';g.fillRect(cx-w-14*s,y-th-10*s,w*2+28*s,th+10*s);g.fillStyle=RED;g.fill(P);g.save();g.clip(P);g.fillStyle='#ef7a2c';g.fillRect(cx-w-9,y-th*.74,w*2+18,th);g.fillStyle=OCH;g.fillRect(cx-w-9,y-th*.4,w*2+18,th);g.fillStyle='rgba(255,247,220,'+(.35+.14*Math.sin(clock*3)+(jolt>0?jolt*.5:0))+')';g.fillRect(cx-w-9,y-th*.2,w*2+18,th);
  for(const e of G.L)if(e.st&&e.q===0&&e.kid===undefined){const X=fx(e.x);g.fillStyle='rgba(90,20,10,.8)';g.fill(cir(X,y-th,9*s,6*s))}g.fillStyle=g.createPattern(GRAIN,'repeat');g.fillRect(cx-w-9,y-th-9,w*2+18,th+9);g.restore();
 if(wet)return;const hushNow=G.L.some(e=>e.hush&&live(G,e));
 for(let i=G.i;i<G.L.length;i++){const e=G.L[i];if(!live(G,e))continue;bump(G,e,y-th)}};
const dome=(x,y,r,h)=>{const p=new Path2D();p.moveTo(x-r*1.25,y+2);p.quadraticCurveTo(x-r*.9,y,x-r*.72,y-h*.5);p.quadraticCurveTo(x-r*.5,y-h,x,y-h);p.quadraticCurveTo(x+r*.5,y-h,x+r*.72,y-h*.5);p.quadraticCurveTo(x+r*.9,y,x+r*1.25,y+2);p.closePath();return p};
const bump=(G,e,y)=>{const s=U,held=G.hold&&G.hold.e===e,f=clamp((G.t-e.r+e.up)/e.up,0,1),late=clamp((G.t-e.r-.1)/(LATE-.1),0,1),near0=Math.abs(G.t-e.r),ripe=near0<.12||G.patient&&f>=1&&!e.st;const x=fx(whereIs(e,G.t)),gr=1-Math.pow(1-f,1.7),R=(e.small?19:27)*s*Math.max(1,wide?1:.92/U*Math.min(U,1)),pulse=ripe?1.14:1;let h=R*1.35*gr*pulse*(1-late*.45),r=R*(.45+.55*gr)*pulse;let Y=y+2*s;
 if(e.hush){const a=f*TAU;g.lineWidth=4*s;g.strokeStyle='rgba(251,244,226,.3)';g.setLineDash([5*s,6*s]);g.beginPath();g.arc(x,y-R*.8,R*1.1,0,TAU);g.stroke();g.setLineDash([]);g.strokeStyle=WHI;g.lineWidth=(ripe?7:4.5)*s;g.beginPath();g.arc(x,y-R*.8,R*1.1,-Math.PI/2,-Math.PI/2+a);g.stroke();if(ripe){g.fillStyle='rgba(251,244,226,.9)';g.fill(cir(x,y-R*.8,R*.62))}return}
 if(e.moon){const yy=y-R*1.05*Math.min(1,f*2.5),rr=R*1.02*pulse;g.fillStyle='#3b4a55';g.fill(cir(x,yy,rr));g.save();g.clip(cir(x,yy,rr));g.fillStyle='#fdfbe8';g.fill(cir(x,yy,rr));g.fillStyle='#3b4a55';g.fill(cir(x-rr*2.1*Math.pow(f,1.1),yy,rr*1.04));g.restore();g.lineWidth=(ripe?4:2)*s;g.strokeStyle=ripe?OCH:'#8fa6b3';g.stroke(cir(x,yy,rr));if(ripe)ticks(x,yy,rr,s);return}
 if(e.fly){const lift0=e.r>G.t?Math.pow(1-f,.8)*120*s:0;g.fillStyle='rgba(255,247,220,'+(.15+.5*f)+')';g.fill(cir(x,y,R*(.4+.6*f),4*s));const yy=y-R*.62-lift0,sw=reduced?0:Math.sin(G.t*4+e.i)*(1-f);ore(g,'feather',x+sw*20*s,yy,R*2.3*pulse,sw*.7);if(ripe){g.lineWidth=3.4*s;g.strokeStyle=OCH;g.stroke(cir(x,yy,R*1.12));ticks(x,yy,R*1.1,s)}return}
 if(e.jump&&f<.66&&f>.5){Y-=Math.sin((f-.5)/.16*Math.PI)*46*s}
 const col=HOTC[Math.min(5,Math.floor(f*4.4)+(ripe?1:0))];const p=dome(x,Y,r,h);g.fillStyle=e.o==='iron'?col:col;g.fill(p);
 /* the ore looks out of its bump */
 if(e.o!=='iron'){g.save();g.clip(p);g.globalAlpha=.94;const z=r*1.9;ore(g,e.o,x,Y-h*.46,z*(.6+.4*gr));g.restore()}
 g.lineWidth=(ripe?4.4:2.2)*s;g.strokeStyle=ripe?'#fffbe9':'rgba(255,225,150,.75)';g.stroke(p);
 if(e.ice===1){g.save();const k=R*1.32;g.fillStyle='rgba(190,222,230,.78)';const q=pol(x-k,Y,x-k*.8,Y-k*.9,x-k*.2,Y-k*1.35,x+k*.6,Y-k*1.1,x+k,Y-k*.3,x+k*.9,Y);g.fill(q);g.strokeStyle=WHI;g.lineWidth=3*s;g.stroke(q);bar(g,x-k*.4,Y-k*.2,x-k*.1,Y-k*.9,2.4*s,WHI);bar(g,x+k*.2,Y-k*.3,x+k*.5,Y-k*.8,2.4*s,WHI);g.restore()}
 if(e.hold){const a=held?clamp(G.hold.t/e.hold,0,1):0;const yy=Y-h*.5,rr=R*1.4;g.lineWidth=5*s;g.strokeStyle='rgba(251,244,226,.32)';g.beginPath();g.arc(x,yy,rr,Math.PI,TAU);g.stroke();if(held){g.strokeStyle='#c9d49a';g.beginPath();g.arc(x,yy,rr,Math.PI,Math.PI+a*Math.PI);g.stroke()}}
 if(e.two&&f<1||e.o==='echo'&&!e.two){g.lineWidth=2.4*s;g.strokeStyle='rgba(251,244,226,.6)';g.beginPath();g.arc(x,Y-h*.4,R*1.45,Math.PI*1.15,Math.PI*1.85);g.stroke()}
 if(ripe&&!held&&e.ice!==1)ticks(x,Y-h*.4,r*1.15,s)};
const ticks=(x,y,r,s)=>{g.lineCap='round';for(let i=0;i<7;i++){const a=Math.PI+(i+.5)*Math.PI/7,c=Math.cos(a),q=Math.sin(a);bar(g,x+c*(r+7*s),y+q*(r+7*s),x+c*(r+17*s),y+q*(r+17*s),4*s,'#fff7dc')}};
/* the drawing on the wall is inked in as the work goes on, and says how good it is so far */
const star=(q,x,y,r,f,c=INK)=>{const p=new Path2D();for(let i=0;i<8;i++){const a=i*TAU/8-Math.PI/2,z=i%2?r*.42:r;p.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z)}p.closePath();if(f){q.fillStyle=f;q.fill(p)}q.lineWidth=2;q.strokeStyle=c;q.lineJoin='round';q.stroke(p)};
let popS=[0,0,0],lit=0;
const drawing=G=>{const top=wide?T0:cardBox.y+cardBox.h+6,low=Z.by-(wide?232:222)*U,r=clamp((low-top)/2-4,30,(wide?92:74)*U),x=wide?cx:cx+Math.min(W*.13,60*U),y=wide?Math.max(top+r+6,low-r-8*U):(top+low)/2;Z.dr=[x,y,r];disc(g,x,y,r,WHI,null);g.lineWidth=3;g.strokeStyle=INK;g.stroke(cir(x,y,r));const k=G.kind,s=r*1.36,p=G.st==='ham'?G.i/G.L.length:1;sil(g,k,x,y,s,null,'rgba(33,29,28,.5)',1.8);g.save();g.beginPath();g.rect(x-s/2-4,y-s,(s+8)*p,s*2);g.clip();sil(g,k,x,y,s,hamQ2(G)>.6?INK:'#7d756a');g.restore();
 const t=lit;for(let i=0;i<3;i++){const X=x+(i-1)*r*.56,Y=y+r*.98+(i===1?r*.06:0);star(g,X,Y,r*.2*(1+popS[i]*.7),i<t?OCH:WHI)}};
const hamQ2=G=>{let w=0;for(const e of G.L)if(e.st)w+=e.w;return w<1.5?0:clamp((G.score/w-Math.min(.35,G.slips*.02))*.8+G.meltQ*.09+G.pourQ*.11,0,1)};

/* ---------- things that fly about */
let bits=[];const bit=(x,y,vx,vy,d,c,z,k=0,gr=900)=>{if(bits.length<260)bits.push({x,y,vx,vy,d,c,z,k,gr,t:0,a:Math.random()*6,w:(Math.random()-.5)*16})};
const burst=(x,y,n,c,v,z)=>{for(let i=0;i<n;i++){const a=-Math.PI*(.08+.84*Math.random()),s=v*(.45+Math.random()*.75);bit(x,y,Math.cos(a)*s,Math.sin(a)*s,.35+Math.random()*.4,c[i%c.length],z*(.6+Math.random()*.7))}};
let rings=[];
const drawBits=()=>{for(const r of rings){if(r.t<0)continue;const f=r.t/r.d;g.globalAlpha=1-f;g.lineWidth=r.w*(1-f*.7);g.strokeStyle=r.c;g.beginPath();g.arc(r.x,r.y,mix(r.r,r.R,1-Math.pow(1-f,3)),0,TAU);g.stroke()}g.globalAlpha=1;
 for(const b of bits){const f=b.t/b.d;if(b.k===1){g.globalAlpha=(1-f)*.75;g.fillStyle=b.c;g.fill(cir(b.x,b.y,b.z*(.5+f)));g.globalAlpha=1}else if(b.k===2){ore(g,b.c,b.x,b.y,b.z,b.a)}else{const z=b.z*(1-f);g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));g.fillStyle=b.c;g.fill(pol(z*2.4,0,-z,z*.55,-z,-z*.55));g.restore()}}};

/* ---------- small pictures of what was in the rocks */
const FIND=[q=>{q.fill(pol(-26,8,0,-20,26,8));q.fillStyle=OCH;q.fillRect(-26,8,52,7);q.fillStyle=PAP;q.fill(cir(22,2,9))},q=>{q.fillStyle=RED;q.fillRect(-12,-4,24,26);for(let i=0;i<4;i++)q.fillRect(-12+i*6.4,-22+Math.abs(i-1.5)*4,5,22);q.fillRect(10,2,12,7)},q=>{q.beginPath();q.arc(0,0,24,Math.PI/2,Math.PI*1.5);q.fill();q.fillStyle=PAP;q.beginPath();q.arc(0,4,12,Math.PI/2,Math.PI);q.lineTo(0,4);q.fill()},q=>{q.fillStyle=BLU;q.fill(cir(0,0,22));q.fillStyle=PAP;for(const[x,y]of[[-6,-6],[6,-6],[-6,6],[6,6]])q.fill(cir(x,y,3))},q=>{q.lineWidth=3;q.strokeStyle=GRN;bar(q,0,24,4,-24,3,GRN);for(let i=0;i<6;i++){bar(q,1+i*.5,18-i*7,20-i*2,8-i*7,3,GRN);bar(q,1+i*.5,18-i*7,-17+i*2,8-i*7,3,GRN)}},q=>{q.fillStyle=OCH;q.fill(cir(4,0,17));q.strokeStyle=INK;q.lineWidth=3;q.beginPath();q.arc(4,0,9,0,5);q.stroke();q.fillStyle=INK;q.fillRect(-24,14,44,6);bar(q,-20,14,-24,2,3,INK)},q=>{q.fillStyle=WHI;const p=pol(-16,-18,16,-18,18,4,10,24,4,8,-4,8,-10,24,-18,4);q.fill(p);q.lineWidth=2.5;q.stroke(p)},q=>{q.setLineDash([5,5]);q.lineWidth=3;q.stroke(cir(0,0,15));q.setLineDash([])},q=>{q.fillStyle=GRY;q.fill(cir(0,2,24,17));q.fillStyle=INK;q.fill(cir(-7,0,2.5));q.fill(cir(8,-3,2.5))},q=>{q.fillStyle='#b98a4e';q.fill(cir(0,2,24,17));q.fillStyle=INK;q.fill(cir(-7,0,2.5));q.fill(cir(8,-3,2.5))},q=>{q.fillStyle=WHI;q.fillRect(-19,-20,38,42);q.fillStyle=RED;q.fillRect(-19,-20,38,11);text(q,'T',0,15,22,INK,{a:'center',b:1})},q=>{q.fillStyle=RED;q.fillRect(-11,-20,22,42);q.fillStyle=OCH;q.fill(cir(6,2,2.6))},q=>{q.fillStyle=OCH;q.fill(cir(0,6,14));q.fillStyle=RED;q.fill(pol(-8,-8,-12,-24,12,-24,8,-8));q.fillStyle=INK;bar(q,-6,6,6,6,3,INK)},q=>{q.lineWidth=4;q.strokeStyle=GRN;for(let i=0;i<3;i++){q.beginPath();q.moveTo(-14+i*14,20);q.quadraticCurveTo(-26+i*14,6,-14+i*14,0);q.quadraticCurveTo(-2+i*14,-8,-14+i*14,-20);q.stroke()}},q=>{q.fillStyle=WHI;q.fillRect(-18,-18,36,36);q.lineWidth=2.5;q.strokeRect(-18,-18,36,36);q.fillStyle=INK;for(const[x,y]of[[-9,-10],[-9,0],[-9,10],[9,-10],[9,0],[9,10],[0,0]])q.fill(cir(x,y,3))},q=>{q.fillStyle=OCH;q.fillRect(-22,-16,44,32);q.setLineDash([4,4]);q.lineWidth=3;q.strokeStyle=RED;q.beginPath();q.moveTo(-16,10);q.quadraticCurveTo(0,-16,14,-4);q.stroke();q.setLineDash([])},q=>{q.fillStyle=WHI;q.fillRect(-23,-15,46,30);q.lineWidth=2.5;q.strokeRect(-23,-15,46,30);q.beginPath();q.moveTo(-23,-15);q.lineTo(0,5);q.lineTo(23,-15);q.stroke()},q=>q.fill(cir(0,6,9)),q=>{q.fillStyle=PNK;q.fill(cir(0,0,23));q.fillStyle=INK;q.fill(cir(0,5,9,12))},q=>{q.fillStyle=BLU;q.fillRect(-23,-12,46,9);for(const i of[0,1,4])q.fillRect(-23+i*10,-4,5,22)},q=>{const p=cir(0,2,17,22);q.fillStyle=WHI;q.fill(p);q.lineWidth=2.5;q.stroke(p);bar(q,-7,0,7,0,3,INK)},q=>{q.save();q.scale(.34,.34);q.fillStyle=OCH;q.fill(ITEM.bell);q.restore()},q=>{q.fillStyle=WHI;const p=pol(0,-22,20,16,8,10,0,20,-8,10,-20,16);q.fill(p);q.lineWidth=2.5;q.stroke(p)},q=>{q.fillStyle=STL;q.fill(pol(-14,-6,2,-16,16,-4,12,12,-10,12))}];
const findPic=(q,i,x,y,s)=>{q.save();q.translate(x,y);q.scale(s/60,s/60);q.fillStyle=INK;q.strokeStyle=INK;q.lineCap='round';FIND[i](q);q.restore()};

/* ---------- sound: made here, nothing recorded. Every good blow is the next note of the song */
let AC=null,OUT,NOISE,BR,duck=1;
const wake=()=>{if(B.mute)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;OUT=AC.createGain();OUT.gain.value=.7;OUT.connect(c);c.connect(AC.destination);NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=AC.createBufferSource(),b=AC.createBiquadFilter(),q=AC.createGain();n.buffer=NOISE;n.loop=true;b.type='bandpass';b.frequency.value=400;b.Q.value=.7;q.gain.value=0;n.connect(b);b.connect(q);q.connect(OUT);n.start();BR={b,q}}if(AC.state!=='running'&&on)AC.resume()}catch(e){AC=null}};
const tone=(f,d,v,type,at,to,dry)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),o=AC.createOscillator(),q=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.004);q.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(q);q.connect(dry?AC.destination:OUT);o.start(t);o.stop(t+d+.03)};
const puff=(f,d,v,to,Q,at,type)=>{if(!AC||B.mute)return;const t=AC.currentTime+(at||0),n=AC.createBufferSource(),b=AC.createBiquadFilter(),q=AC.createGain();n.buffer=NOISE;n.loop=d>1.5;b.type=type||'bandpass';b.Q.value=Q||1;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.012);q.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(b);b.connect(q);q.connect(OUT);n.start(t,Math.random());n.stop(t+d+.03)};
const PENT=[[0,2,4,7,9],[0,3,5,7,10],[0,2,5,7,9]],nt=(n,b=220)=>b*Math.pow(2,n/12);
/* an anvil: partials that don't agree, over one clear note */
const clang=(f,v,d)=>{for(const[k,a,l]of[[1,1,1],[2.74,.42,.5],[4.1,.22,.32],[5.43,.16,.22],[8.2,.08,.1]])tone(f*k,d*l,v*a,'sine');puff(3800,.05,v*1.3,1800,1.6);tone(90,.09,v*.9,'triangle',0,50)};
let TUNE=[],ROOT=196;const newTune=(seed,n)=>{const R=rng(seed*17+3),S=PENT[Math.floor(R()*3)];ROOT=[174.6,196,220,233.1][Math.floor(R()*4)];TUNE=[];let p=5;const m=Array.from({length:8},()=>Math.floor(R()*5)-2);for(let i=0;i<n;i++){p=clamp(p+m[i%8]+(i%16>11?1:0),1,12);if(i===n-1)p=10;TUNE.push(S[p%5]+12*Math.floor(p/5))}};
const boom=(k=1)=>{puff(130,3.2*k,1,38,.5,0,'lowpass');tone(58,2.4*k,.6,'sine',0,28);puff(900,.5,.5*k,160,.6);for(let i=0;i<5;i++)puff(110-i*9,.9,.55*k,45,.6,.35+i*.33+Math.random()*.1,'lowpass')};
const SND={hit(q,i,s){const f=nt(TUNE[i%TUNE.length]||0,ROOT);if(q===3){clang(f*2,.2,1.1);if(s>=6)tone(f*3,.7,.05,'sine',.02);if(s>=12)tone(f*4,.9,.05,'sine',.03)}else if(q===2)clang(f*2,.13,.7);else{clang(f*1.94,.07,.2);tone(140,.1,.2,'triangle',0,90)}},
 clunk(){tone(120,.09,.24,'triangle',0,70);puff(700,.05,.2,300,1)},early(){tone(260,.07,.14,'triangle',0,180)},crack(){puff(5200,.12,.3,2600,3);tone(1900,.06,.12,'square',0,900)},press(){puff(500,.5,.24,900,2)},miss(){tone(160,.16,.14,'triangle',0,80);puff(300,.12,.14,120,1)},saved(){tone(660,.2,.12,'sine');tone(990,.3,.1,'sine',.08)},
 drop(id){const i=ORES.indexOf(id);tone(150+i*14,.12,.24,'triangle',0,80);puff(500+i*60,.07,.22,240,1.4);({thunder:()=>puff(160,.35,.4,60,.7,.04,'lowpass'),pepper:()=>tone(900,.08,.07,'square',.03,1300),echo:()=>{tone(150,.1,.12,'triangle',.16,80);tone(150,.1,.06,'triangle',.32,80)},laugh:()=>{for(let k=0;k<3;k++)tone(600-k*60,.07,.08,'triangle',.05+k*.08,500-k*60)},moon:()=>tone(1320,.5,.05,'sine',.03),frost:()=>tone(2100,.2,.05,'sine',.03),mischief:()=>tone(420,.14,.09,'square',.04,840),feather:()=>puff(2600,.18,.08,1400,2,.03)})[id]?.()},
 out(){tone(180,.1,.2,'triangle',0,300)},tap(){tone(520,.05,.12,'triangle',0,380)},no(){tone(150,.14,.18,'triangle',0,110)},melted(q){puff(700,.4,.4,2400,1.2);tone(q>.9?880:660,.5,.13,'sine');if(q>.9)tone(1320,.6,.09,'sine',.07)},boil(){puff(900,.9,.5,200,.7);for(let i=0;i<5;i++)tone(200+Math.random()*260,.1,.14,'sine',i*.09)},poured(){puff(500,.5,.3,160,1);tone(196,.4,.18,'sine')},spill(){puff(3200,.08,.09,1200,2)},honk(){tone(330,.12,.07,'sawtooth',0,290);tone(350,.16,.07,'sawtooth',.15,280)},
 forged(){[0,7,12].forEach((n,i)=>tone(nt(n,ROOT*2),.5,.1,'sine',i*.07))},quench(){puff(4200,1.7,.55,700,.5);puff(900,1.1,.4,200,.6,.05);tone(300,.5,.14,'sine',0,70)},star(i){const f=nt([0,4,7][i],392);tone(f,.9,.16,'sine');tone(f*2.76,.3,.06,'sine');tone(f*2,.5,.06,'sine')},odd(){tone(233,.22,.16,'triangle');tone(196,.45,.16,'triangle',.22)},rock(i){tone(90+i*22,.14,.4,'triangle',0,50);puff(1600,.16,.45,500,1)},open(){[0,4,7,11,14].forEach((n,i)=>tone(nt(n,392),.9,.1,'sine',i*.075));puff(1200,.3,.3,300,1)},
 gift(){[0,5,9,12].forEach((n,i)=>tone(nt(n,440),.5,.09,'sine',i*.09))},beat(h){tone(h?74:62,.13,.2,'sine',0,44)},plip(){tone(700,.07,.15,'sine',0,1500)},boom,
 /* what a thing sounds like, with this ore awake in it */
 fx(id){({thunder:()=>boom(.45),moss:()=>puff(420,1.1,.22,260,2),butter:()=>tone(300,.5,.13,'sine',0,900),pepper:()=>{for(let i=0;i<6;i++)tone(700+i*90,.05,.09,'square',i*.055)},moon:()=>[0,7,12].forEach((n,i)=>tone(nt(n,660),1.4,.06,'sine',i*.2)),echo:()=>{for(let i=0;i<4;i++)tone(440,.2,.16/(i*1.4+1),'triangle',i*.27)},feather:()=>puff(1500,.9,.14,3200,3),frost:()=>[24,19,26].forEach((n,i)=>tone(nt(n,392),.6,.06,'sine',i*.09)),laugh:()=>{for(let i=0;i<6;i++)tone(640-i*30,.08,.12,'triangle',i*.1,560-i*30)},mischief:()=>[0,6,1,8].forEach((n,i)=>tone(nt(n,330),.1,.11,'square',i*.11)),quiet:()=>{}})[id]?.()}};

/* ---------- state */
const KEY='two-parts-thunder-1';let B,G=null,scr='work',O=null,pot=[],drops=[],still=false,on=true,raf=0,prev=0,speed=1,only=0,btns=[],btnSig='',last=null,lastPot=null,showT=0,rockN=0,rockT=0,rockGot=null,gotT=0,tab='alloys',page=0,pick=null,fin=null,mood='ask',steam=0,gone=0,pourSt=0,enter=0,gooseX=50,gooseL=1,honkT=0,quake=0,litDone=0,madeAt=0;
const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null;reduced=!!(mq&&mq.matches);if(mq&&mq.addEventListener)mq.addEventListener('change',e=>reduced=e.matches);
const load=()=>{try{return mend(JSON.parse(localStorage.getItem(KEY)))}catch(e){return freshBook()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
B=load();Z.th=30;
const see=k=>B.seen[k]=(B.seen[k]||0)+1,liveEl=document.getElementById('live'),keysEl=document.getElementById('keys'),tell=t=>{liveEl.textContent=t};
const begin=o=>{O=o;G=null;pot=[];drops=[];still=false;scr='work';mood='ask';idle=0;lit=0;popS=[0,0,0];bits=[];rings=[];steam=0;enter=0;last=null;hd=hr=0;if(o.n===0&&!B.made)forge(['iron','iron','iron']);tell(o.free?'Make whatever you like.':WHO[o.who]+': '+o.ask)};
const forge=p=>{G=work(O,p,O.n===0&&!B.made?7:B.seed+B.made*13+1,partFor(B,O),B.ham,O.n===0&&!B.made);newTune(G.seed,G.L.length);pourSt=0;pot=p};
const add=id=>{if(pot.length>=(O.last?16:16)){SND.no();quake=.2;return false}pot.push(id);const i=ORES.indexOf(id),b=binAt(i);drops.push({t:0,d:.26,x:b[0],y:b[1],id});SND.drop(id);see('add');const C=check(O,pot);mood=C.ok&&!O.free?'joy':C.extra.length||pot.length>2&&O.kind&&pot.length>KN[O.kind]+1&&!O.last?'huh':'ask';if(C.ok&&!O.free&&!drops.ok){drops.ok=1;SND.star(0)}else if(!C.ok)drops.ok=0;return true};
const toss=()=>{if(!pot.length||G)return;const id=pot.pop();drops.length=pot.length;SND.out();bit(cx,Z.pt,(Math.random()-.5)*200,-420,.7,id,34*U,2);mood=check(O,pot).ok&&!O.free?'joy':'ask'};
const binAt=i=>[cx+((i%Z.cols)-(Z.cols-1)/2)*Z.cw,Z.bin+(Math.floor(i/Z.cols)+.5)*Z.ch];

/* ---------- it is finished: over the counter with it */
const finish=()=>{const r=serve(B,G),o=G.o,al=r.al;last={o,r,k:G.kind,al,q:r.q,bent:r.why==='bent',line:'',name:o.name};lastPot=G.pot;
 const dw=al.split('+').filter(Boolean).map(x=>DOES[x]);const what=THING[G.kind],does=dw.length?'It '+dw.join(' and ')+'.':'It does as it is told.';
 if(o.free){last.name=(al?ALLOY[al]:'Plain iron')+' '+what.replace(/^an? /,'');last.line=does}
 else if(r.why==='mix'){last.name=what[0].toUpperCase()+what.slice(1)+'?';last.line=(o.last?'It isn’t it yet. ':'')+does+(r.mercy?' “I’ll take it. I’ve grown fond.”':o.last?'':' Not what I asked for. Lovely, though.')}
 else if(r.why==='bent')last.name='Bent',last.line=r.mercy?'“Bent is fine. I’m a bit bent.”':'It leans. We could say it’s thinking.';
 else last.line=r.tier===3?o.good:o.ok;
 if(r.tier||o.free){B.wall.push({k:G.kind,a:al,t:r.tier});if(B.wall.length>30)B.wall.shift()}
 mood=r.tier>=2?'joy':r.tier?'ask':'huh';save();if(o.last&&r.tier){fin={t:0,s:0,p:0};scr='fin';tell('Everything goes quiet.');btns=[];return}scr='shop';showT=0;litDone=0;rockN=0;rockGot=null;tell(last.name+'. '+last.line)};

/* ---------- the counter: what it became, and who is next */
const again=()=>last&&!last.o.free&&!last.o.strange&&last.r.tier<3&&!(last.o.last&&last.r.tier);
/* up to two lines of news under what the customer says */
const news=()=>{const r=last.r,l=[];if(r.part)l.push('Thunder has '+PIECE[partOf(B)-1]+' back. '+partOf(B)+' of 6.');if(r.ham)l.push('New hammer: '+HAMNAME[r.ham]+'.');if(r.fresh&&!last.o.free)l.push('New alloy: '+ALLOY[last.al]+'.');return l.slice(0,2)};
const shopLay=()=>{const cw=Math.min(W-20,wide?Math.max(620,860*U):560),x0=cx-cw/2,bh=Math.max(46,48*Math.min(1.35,U)),by=bot-bh,th=clamp(av*.25,112,wide?260:196),ty=by-9-th,fs=wide?Math.round(clamp(17*U,16,24)):av<470?14.5:16;let lh=0,L=[];const lw=Math.min(cw,wide?640*U:cw);if(last){g.font=font(fs);L=lines(g,last.line,lw-28);lh=L.length*fs*1.24+fs*1.5+20;lh+=news().length*fs*1.35}else lh=0;const ly=ty-10-lh,top=T0;return{cw,x0,bh,by,th,ty,fs,L,lh,lw,ly,top,ix:last?cx+Math.min(W*.13,130*U):cx,iy:(top+ly)/2+4,is:Math.min((ly-top)*.74,W*.5,330*U)}};
const shop=()=>{const S=shopLay(),{cw,x0,bh,by,th,ty,fs,L,lh,lw,ly}=S;btns=[];
 if(last){const e=1-Math.pow(1-clamp(showT/.5,0,1),3),R=Math.min(S.is*.7,S.iy-6);disc2(S.ix,S.iy,R*mix(.6,1,e),!last.r.tier?GRY:last.o.th&&!last.al.includes('thunder')?OCH:/pepper|mischief|laugh/.test(last.al)?SKY:RED);if(!last.o.free){const h=Math.min((ly-S.top)*.86,230*U);person(g,last.o.who,mood,S.ix-R-h*.2+(wide?-20*U:0),ly-h+(mood==='joy'&&!reduced?-Math.abs(Math.sin(clock*6))*7*U*(showT<4?1:0):0)+2,h)}
  alive(g,last.k,last.al,S.ix,S.iy+Math.sin(clock*1.6)*3,S.is*mix(.3,1,e)*(1+.12*Math.sin(Math.min(1,showT/.7)*Math.PI)),showT,e,last.bent);
  drawPuffs();panelBox(g,cx-lw/2,ly,lw,lh,WHI);const nm=last.name;text(g,nm,cx-lw/2+14,ly+fs*1.35+4,fit(g,nm,fs*1.16,lw-(last.o.free?28:fs*4.1+38),1),last.r.why?RED:INK,{b:1});if(!last.o.free)for(let i=0;i<3;i++)star(g,cx+lw/2-14-fs*(.7+(2-i)*1.35),ly+fs*1.02+4,fs*.62*(1+popS[i]*.8),i<litDone?OCH:WHI);L.forEach((l,i)=>text(g,l,cx-lw/2+14,ly+fs*2.75+4+i*fs*1.24,fs,INK));
  news().forEach((t,i,l)=>text(g,t,cx-lw/2+14,ly+lh-12-(l.length-1-i)*fs*1.35,fit(g,t,fs*.94,lw-28,1),BLU,{b:1}))}
 else{const c=partOf(B);/* thunder on the bench, with its pieces */const h=Math.min((ly-S.top)*.8,300*U);person(g,'thunder',B.end?'joy':'ask',cx,S.iy-h*.62,h);for(let i=0;i<6;i++){const z=Math.min(h*.17,W*.12),X=cx+(i-2.5)*z*1.3,Y=S.iy+h*.46;disc(g,X,Y,z*.56,i<c?OCH:WHI,null);g.lineWidth=2.4;g.strokeStyle=INK;g.stroke(cir(X,Y,z*.56));if(i<c){g.save();g.translate(X,Y);g.scale(z/90,z/90);g.fillStyle=INK;g.fill(zig(0,0,1));g.restore()}}}
 const rk=rockGot||rock(B);if(rk){if(showT>.9||rockGot)rockShow(rk,S)}
 else{const A=waiting(B),n=A.length,gap=8,tw=Math.min((cw-gap*(n-1))/n,wide?290*U:210),X0=cx-(tw*n+gap*(n-1))/2,up0=last?clamp((showT-.7)*3,0,1):1,tf=clamp(tw*.105,13,18);g.font=font(tf,1);const nmax=Math.max(1,...A.map(o=>Math.min(3,lines(g,o.name,tw-18).length)));if(up0>0)A.forEach((o,i)=>{const x=X0+i*(tw+gap),e=1-Math.pow(1-clamp(up0*1.4-i*.2,0,1),3),y=ty;tile(o,x+(1-e)*W,y,tw,th,i,nmax);if(e>.9)btns.push({id:'o'+o.n,x,y,w:tw,h:th,label:o.name+', for '+WHO[o.who],act:()=>{SND.tap();begin(o)}})})}
 const R=[];if(again())R.push(['Again',()=>{const o=last.o,p=lastPot;begin(o);if(!last&&p&&check(o,p).ok){for(const id of p){pot.push(id);drops.push({t:9,d:0})}mood='joy'}},'again']);R.push(['Book',()=>{scr='book';page=0;pick=null},'book']);if(B.made>2)R.push(['Make anything',()=>begin(FREE),'free']);const bw=Math.min((cw-8*(R.length-1))/R.length,230*U+40),bx=cx-(bw*R.length+8*(R.length-1))/2;R.forEach(([t,f,id],i)=>button(id,bx+i*(bw+8),by,bw,bh,t,f,id==='again'&&!rk?OCH:WHI))};
const disc2=(x,y,r,c)=>{const z=Math.ceil(r*2.1),k=baked('d'+c,z,z,D,q=>disc(q,z/2,z/2,z/2-2,c,2.2,'rgba(33,29,28,.5)',.8));g.drawImage(k,x-z/2,y-z/2,z,z)};
const button=(id,x,y,w,h,t,act,f=WHI,off)=>{const dn=P&&P.b&&P.b.id===id;if(dn){x+=2;y+=2}g.globalAlpha=off?.4:1;if(!dn){g.fillStyle='rgba(33,29,28,.3)';g.fillRect(x+3,y+4,w,h)}g.fillStyle=f;g.fillRect(x,y,w,h);g.lineWidth=2.6;g.strokeStyle=INK;g.strokeRect(x,y,w,h);const s=fit(g,t,Math.min(20,h*.34),w-14,1);text(g,t,x+w/2,y+h/2+s*.36,s,f===INK||f===BLU?WHI:INK,{a:'center',b:1});g.globalAlpha=1;if(!off)btns.push({id,x,y,w,h,label:t,act})};
const TILE=[SKY,PNK,'#d9c27e'];
const tile=(o,x,y,w,h,i,nmax)=>{panelBox(g,x,y,w,h,o.th?OCH:TILE[i%3]);g.save();g.beginPath();g.rect(x+1,y+1,w-2,h-2);g.clip();if(o.th){g.fillStyle='rgba(213,64,42,.55)';for(let k=0;k<8;k++){const a=k*TAU/8+.2,b=a+.38;g.fill(pol(x+w*.4,y+h*.5,x+w*.4+Math.cos(a)*h*2,y+h*.5+Math.sin(a)*h*2,x+w*.4+Math.cos(b)*h*2,y+h*.5+Math.sin(b)*h*2))}}
 const fs=clamp(w*.105,13,18),nl=(g.font=font(fs,1),lines(g,o.name,w-18).slice(0,3)),nh=nmax*fs*1.16+8,ph=(h-nh)*.98;person(g,o.who,'ask',x+Math.min(w*.36,ph*.4),y+h-nh-ph+4,ph);g.fillStyle=WHI;g.fillRect(x,y+h-nh,w,nh);g.fillStyle=INK;g.fillRect(x,y+h-nh,w,2.4);nl.forEach((t,k)=>text(g,t,x+w/2,y+h-nh+fs+4+(k+(nmax-nl.length)/2)*fs*1.16,fs,INK,{a:'center',b:1}));
 const r=Math.min(w*.23,(h-nh)*.27),X=x+w-r-5,Y=y+r+6;g.fillStyle=WHI;g.fill(cir(X,Y,r));g.lineWidth=2.4;g.strokeStyle=INK;g.stroke(cir(X,Y,r));sil(g,o.kind,X,Y,r*1.36,INK);const hid=hidden(o);o.w.forEach((v,k)=>{const z=r*.92;const ox=X+(k-(o.w.length-1)/2)*z*(o.w.length>2?.72:1),oy=Y+r+z*.62;ore(g,hid?'quiet':v[0],ox,oy,z);if(hid){g.fillStyle=WHI;g.fill(cir(ox,oy,z*.36));text(g,'?',ox,oy+z*.22,z*.62,INK,{a:'center',b:1})}});g.restore();if(P&&P.b&&P.b.id==='o'+o.n){g.fillStyle='rgba(33,29,28,.16)';g.fillRect(x,y,w,h)}};
/* a rock has rolled in. Three knocks */
const rockShow=(rk,S)=>{const y=S.ty+S.th*.5,r=S.th*.42,e=1-Math.pow(1-clamp(rockT/.55,0,1),2),x=rockGot?cx-Math.min(W*.28,170*U):cx+(1-e)*(W*.7),a=(1-e)*7+(rockN?Math.sin(clock*40)*.05*Math.max(0,quake*4):0);panelBox(g,S.x0,S.ty,S.cw,S.th,rockGot?WHI:TILE[2]);g.save();g.beginPath();g.rect(S.x0+1,S.ty+1,S.cw-2,S.th-2);g.clip();
 if(!rockGot){g.save();g.translate(x,y);g.rotate(a);const c=baked('rock',220,220,D,q=>{q.translate(110,110);const p=pol(-92,-14,-54,-76,18,-88,82,-40,92,28,40,82,-46,78);pc(q,p,'#8a8377',[-95,-90,190,175],.8,'rgba(33,29,28,.75)',1.1);q.fillStyle='rgba(251,244,226,.28)';q.fill(pol(-92,-14,-54,-76,18,-88,-6,-22));q.fillStyle='rgba(33,29,28,.22)';q.fill(pol(-6,-22,82,-40,92,28,40,82))});g.drawImage(c,-r*1.15,-r*1.15,r*2.3,r*2.3);g.lineCap='round';g.lineJoin='round';for(let i=0;i<rockN*3;i++){const b=i*2.2+.4;g.lineWidth=5*U;g.strokeStyle=rk.k==='ore'?OCOL[rk.id]===INK?RED:OCOL[rk.id]:WHI;g.beginPath();g.moveTo(Math.cos(b)*r*.08,Math.sin(b)*r*.08);g.lineTo(Math.cos(b+.3)*r*.42,Math.sin(b+.3)*r*.42);g.lineTo(Math.cos(b)*r*.8,Math.sin(b)*r*.8);g.stroke()}g.restore();
  g.restore();btns.push({id:'rock',x:S.x0,y:S.ty,w:S.cw,h:S.th,label:'Knock on the rock',act:()=>{},down:1})}
 else{const k=Math.min(1,gotT*4),z=S.th*.62*(1+.25*Math.sin(k*Math.PI)),X=S.x0+Math.max(S.th*.5,46);if(!reduced){g.fillStyle='rgba(229,164,43,.5)';for(let i=0;i<10;i++){const b=i*TAU/10+clock*.3;g.fill(pol(X,y,X+Math.cos(b)*S.th,y+Math.sin(b)*S.th,X+Math.cos(b+.22)*S.th,y+Math.sin(b+.22)*S.th))}}if(rk.k==='ore')ore(g,rk.id,X,y,z);else findPic(g,rk.id,X,y,z);g.restore();const s=S.fs,gr=clamp(S.th*.15,17,30),tx=X+S.th*.5+8,tw=S.x0+S.cw-tx-gr*2-18;const h=rk.k==='ore'?ORENAME[rk.id]:'For the windowsill',b=rk.k==='ore'?ORESAY[rk.id]:FINDS[rk.id];g.font=font(s);const l=lines(g,b,tw),H2=s*1.5+l.length*s*1.24;text(g,h,tx,y-H2/2+s,s*1.18,rk.k==='ore'?RED:INK,{b:1});l.forEach((t,i)=>text(g,t,tx,y-H2/2+s*2.5+i*s*1.24,s,INK));{const x=S.x0+S.cw-gr-10,r=gr*(1+(reduced?0:.07*Math.sin(clock*6)));g.fillStyle=RED;g.fill(cir(x,y,r));g.lineWidth=2.6;g.strokeStyle=INK;g.stroke(cir(x,y,r));g.fillStyle=WHI;g.fill(pol(x-r*.28,y-r*.46,x+r*.5,y,x-r*.28,y+r*.46))}btns.push({id:'got',x:S.x0,y:S.ty,w:S.cw,h:S.th,label:h+'. '+b+' Go on',act:()=>{if(gotT<.35)return;rockGot=null;rockN=0;rockT=0;SND.tap()}})}};
const knockRock=()=>{const rk=rock(B);if(!rk||rockGot||rockT<.3)return;rockN++;quake=.25;SND.rock(rockN);const S=shopLay();burst(cx,S.ty+S.th*.5,8+rockN*4,[GRY,INK,WHI],420,7*U);if(rockN>=3){take(B,rk);rockGot=rk;gotT=0;SND.open();if(rk.k==='ore')setTimeout(()=>SND.drop(rk.id),500);burst(S.x0+S.th*.5,S.ty+S.th*.5,26,[OCH,RED,WHI,GRY],620,9*U);rings.push({x:S.x0+S.th*.5,y:S.ty+S.th*.5,r:10,R:S.th,t:0,d:.5,w:9*U,c:RED});save();tell((rk.k==='ore'?'New ore: '+ORENAME[rk.id]+'. '+ORESAY[rk.id]:FINDS[rk.id]))}};

/* ---------- the book. Nothing scrolls: pages, turned with buttons or a slide sideways */
const ALK=Object.keys(ALLOY);let pagesN=1;
const book=()=>{btns=[];const K=wide?clamp(U,1,1.7):1,w=Math.min(W-(wide?16:8),wide?900*U:560),x=cx-w/2,y=T0-(wide?0:6),h=bot-y,fs=wide?Math.round(clamp(16*U,15,22)):15;panelBox(g,x,y,w,h,WHI);const th=46*K,tw=(w-20-Math.max(0,x+w-(W-62)))/3;[['alloys','Alloys'],['finds','Finds'],['hams','Hammers']].forEach(([k,t],i)=>button('t'+k,x+8+i*tw,y+8,tw-6,th,t,()=>{tab=k;page=0;pick=null;SND.tap()},tab===k?OCH:PAP));
 const gy=y+th+18,dh=fs*4.1,ny=y+h-8-48*K,gh=ny-dh-gy;let list,cols,cellH;if(tab==='alloys'){list=ALK;cols=wide?6:w<345?3:4;cellH=wide?96*U:86}else if(tab==='finds'){list=FINDS.map((_,i)=>i);cols=wide?6:4;cellH=wide?96*U:78}else{list=HAMS;cols=wide?5:gh<330?3:2;cellH=wide?Math.min(gh,330*U):gh<330?gh/2-1:gh/3-1}
 const rows=Math.max(1,Math.floor(gh/cellH)),per=rows*cols;cellH=gh/rows;pagesN=Math.max(1,Math.ceil(list.length/per));page=clamp(page,0,pagesN-1);const cw=(w-16)/cols;
 list.slice(page*per,page*per+per).forEach((k,i)=>{const X=x+8+(i%cols)*cw,Y=gy+Math.floor(i/cols)*cellH,c=[X+cw/2,Y+cellH*.4];const has0=tab==='alloys'?B.alloys[k]:tab==='finds'?B.finds.includes(k):hams(B).includes(k),sel=pick===k||tab==='hams'&&B.ham===k;g.fillStyle=sel?OCH:has0?PAP:'rgba(165,157,141,.2)';g.fillRect(X+2,Y+2,cw-4,cellH-4);if(sel){g.lineWidth=2.6;g.strokeStyle=INK;g.strokeRect(X+2,Y+2,cw-4,cellH-4)}
  if(tab==='alloys'){const a=k.split('+'),z=Math.min(cw*.46,cellH*.5);if(has0){a.forEach((o,j)=>ore(g,o,c[0]+(j-(a.length-1)/2)*z*.92,c[1]-2,z));g.font=font(13*K);const l=lines(g,ALLOY[k],cw-8).slice(0,2);l.forEach((t,j)=>text(g,t,c[0],Y+cellH-(l.length-j-1)*14*K-8,fit(g,t,13*K,cw-6),INK,{a:'center'}))}else text(g,'?',c[0],c[1]+12,26,GRY,{a:'center',b:1})}
  else if(tab==='finds'){if(has0)findPic(g,k,c[0],Y+cellH*.5,Math.min(cw,cellH)*.72);else text(g,'?',c[0],Y+cellH*.5+9,26,GRY,{a:'center',b:1})}
  else{const s=Math.min(cw/120,cellH/118);if(has0){g.save();g.translate(c[0],c[1]+14*s);g.fillStyle='#8a5a32';g.fillRect(-52*s,-21*s,52*s,8*s);hammerHead(g,8*s,0,s,k);g.restore();text(g,HAMNAME[k],c[0],Y+cellH-10,fit(g,HAMNAME[k],fs,cw-10,1),INK,{a:'center',b:1})}else{const n=sparks(B)+'/'+HAMAT[HAMS.indexOf(k)],z=fit(g,n,20*K,cw-50*K,1);star(g,c[0]-26*K,c[1],13*K,OCH);text(g,n,c[0]-7*K,c[1]+7*K,z,INK,{b:1})}}
  if(has0)btns.push({id:'c'+k,x:X,y:Y,w:cw,h:cellH,label:tab==='alloys'?ALLOY[k]:tab==='finds'?FINDS[k]:HAMNAME[k]+'. '+HAMSAY[k],act:()=>{pick=k;if(tab==='hams'){B.ham=k;save();SND.hit(3,0,0)}else if(tab==='alloys')SND.fx(k.split('+')[0]);else SND.tap()}})});
 const dy=ny-dh+fs+4,cap0=tab==='alloys'?Object.keys(B.alloys).length+' of '+ALK.length:tab==='finds'?B.finds.length+' of '+FINDS.length:sparks(B)+' stars';let a='',b=cap0;if(tab==='alloys'&&pick){a=ALLOY[pick];b='It '+pick.split('+').map(o=>DOES[o]).join(' and ')+'.'}else if(tab==='finds'&&pick!==null){b=FINDS[pick]}else if(tab==='hams'){a=HAMNAME[B.ham];b=HAMSAY[B.ham];}g.font=font(fs);if(a)text(g,a,cx,dy,fs*1.1,RED,{a:'center',b:1});lines(g,b,w-30).slice(0,2).forEach((t,i)=>text(g,t,cx,dy+(a?fs*1.35:fs*.7)+i*fs*1.22,fs,INK,{a:'center'}));
 button('prev',x+8,ny,60*K,48*K,'◀',()=>turn(-1),PAP,page<=0);button('back',cx-60*K,ny,120*K,48*K,'Back',()=>{SND.tap();scr='shop'},OCH);button('next',x+w-8-60*K,ny,60*K,48*K,'▶',()=>turn(1),PAP,page>=pagesN-1);if(pagesN>1&&w>330)text(g,page+1+'/'+pagesN,x+16+60*K,ny+29*K,13*K,INK)};
const turn=d=>{const p=clamp(page+d,0,pagesN-1);if(p!==page){page=p;pick=null;SND.tap()}};

/* ---------- mixing: the bins below, the pot in the middle, what it would become above */
const mixing=()=>{const top=(wide?T0:cardBox.y+cardBox.h)+4,low=Z.pt-14*U,room=low-top,k=kindOf(pot.length,O),s=Math.min(room*.74,150*U,W*.4),y=top+room*.46;
 /* what this many lumps becomes, and what comes next */
 const f=Math.min(1,(clock-madeAt)*5);if(k){disc2(cx,y,s*.62,check(O,pot).kindOk&&!O.free?GRN:RED);sil(g,k,cx,y,s*.86*(1+.2*Math.sin(f*Math.PI)),WHI,INK,2.4)}else{g.setLineDash([7,7]);g.lineWidth=3;g.strokeStyle=INK;g.stroke(cir(cx,y,s*.5));g.setLineDash([])}
 const nx=pot.length<3?3:(pot.length>>1)*2+1+(pot.length%2?0:0),nxt=pot.length<3?3:pot.length%2?pot.length+2:pot.length+1,kn=nxt<=16&&!(O.last&&nxt>9)?kindOf(nxt,O):null;if(kn&&kn!==k){const X=cx+(wide?-1:1)*Math.min(W*.31,s*1.05),z=s*.42;g.fillStyle=WHI;g.fill(cir(X,y+z*.12,z*.78));g.lineWidth=2.4;g.strokeStyle=INK;g.stroke(cir(X,y+z*.12,z*.78));sil(g,kn,X,y-z*.08,z*.9,'#8d857a');const n=nxt-pot.length;for(let i=0;i<n;i++){g.fillStyle=INK;g.fill(cir(X+(i-(n-1)/2)*13,y+z*.6,3.6))}}
 fire(cx,Z.pb+12*U,92*U,30*U);potArt(cx,Z.pb,U*.98,null,pot,0,undefined,drops);
 for(let i=0;i<pot.length;i++){const d=drops[i];if(!d||d.t>=d.d)continue;const p=d.t/d.d,X=mix(d.x,cx,p),Y=mix(d.y,Z.pt+20*U,p)-Math.sin(p*Math.PI)*130*U;ore(g,d.id,X,Y,40*U,p*5)}
 btns=[];const C=check(O,pot),ready=C.ok&&pot.length>2;bellowsArt(Z.bx,Z.pb-46*U,36*U*(ready&&!reduced?1+.06*Math.sin(clock*7):1),0,pot.length>2,ready);if(pot.length>2)btns.push({id:'blow',x:Z.bx-44*U,y:Z.pb-90*U,w:88*U,h:88*U,label:'Bellows: hold to melt',act:()=>{},down:1});
 if(pot.length){const r=25*Math.max(U,.88);disc(g,Z.ux,Z.pb-46*U,r,WHI,null);g.lineWidth=2.6;g.strokeStyle=INK;g.stroke(cir(Z.ux,Z.pb-46*U,r));g.lineCap='round';g.lineJoin='round';g.lineWidth=4;g.beginPath();g.arc(Z.ux+1,Z.pb-42*U,r*.42,-2.6,1.6);g.stroke();g.fillStyle=INK;g.fill(pol(Z.ux-r*.66,Z.pb-42*U-r*.1,Z.ux-r*.08,Z.pb-42*U-r*.2,Z.ux-r*.44,Z.pb-42*U-r*.66));btns.push({id:'undo',x:Z.ux-26,y:Z.pb-46*U-26,w:52,h:52,label:'Take one out',act:toss});btns.push({id:'pot',x:cx-70*U,y:Z.pt,w:140*U,h:112*U,label:'Take the last one out of the pot',act:toss})}
 ORES.forEach((id,i)=>{const[x,y]=binAt(i),w=Z.cw-5,h=Z.ch-5,own=has(B,id),dn=P&&P.b&&P.b.id==='b'+id;g.fillStyle=own?WHI:'#c4b18a';g.fillRect(x-w/2,y-h/2+(dn?2:0),w,h);g.lineWidth=2.2;g.strokeStyle=own?INK:'rgba(33,29,28,.3)';g.strokeRect(x-w/2,y-h/2+(dn?2:0),w,h);if(own){const n=pot.filter(p=>p===id).length;ore(g,id,x,y+(dn?2:0),Math.min(w,h)*(dn?.8:.9));if(n){g.fillStyle=RED;g.fill(cir(x+w/2-9,y-h/2+9,9.5));text(g,n+'',x+w/2-9,y-h/2+14,13,WHI,{a:'center',b:1})}btns.push({id:'b'+id,x:x-w/2,y:y-h/2,w,h,label:ORENAME[id]+(n?', '+n+' in the pot':''),act:()=>{},down:1})}else text(g,'?',x,y+7,19,'rgba(33,29,28,.5)',{a:'center',b:1})})};
const bellowsArt=(x,y,r,sq,on0,ready)=>{g.globalAlpha=on0?1:.35;disc(g,x,y,r,ready?OCH:WHI,null);g.lineWidth=ready?4:2.6;g.strokeStyle=INK;g.stroke(cir(x,y,r));const k=r/36,h=mix(17,7,sq)*k;g.fillStyle=RED;g.fill(pol(x-10*k,y-h,x+17*k,y-3*k,x+17*k,y+3*k,x-10*k,y+h));g.lineCap='round';bar(g,x-22*k,y-h-3*k,x+16*k,y-3*k,5*k,INK);bar(g,x-22*k,y+h+3*k,x+16*k,y+3*k,5*k,INK);bar(g,x+17*k,y,x+27*k,y,5*k,INK);g.globalAlpha=1};
const melting=()=>{const top=(wide?T0:cardBox.y+cardBox.h)+4,low=Z.pt-26*U,r=Math.min((low-top)*.8,118*U,W*.34),x=cx,y=low-(low-top-r)/2,A=v=>Math.PI*(1+clamp(v/1.14,0,1));
 fire(cx,Z.pb+12*U,96*U,(34+G.heat*96)*U);potArt(cx,Z.pb,U*.98,G,G.pot,G.heat>.9&&!reduced?Math.sin(clock*50)*.02:0,G.heat);
 const p=new Path2D();p.arc(x,y,r,Math.PI,0);p.closePath();g.fillStyle=WHI;g.fill(p);const w=new Path2D();w.moveTo(x,y);w.arc(x,y,r,A(WEDGE[0]),A(WEDGE[1]));w.closePath();g.fillStyle=OCH;g.fill(w);const w2=new Path2D();w2.moveTo(x,y);w2.arc(x,y,r,A(WEDGE[1]),0);w2.closePath();g.fillStyle=RED;g.fill(w2);const m=new Path2D();m.moveTo(x,y);m.arc(x,y,r,A(.775),A(.885));m.closePath();g.fillStyle='#f7d77a';g.fill(m);g.lineWidth=3.4;g.strokeStyle=INK;g.stroke(p);const a=A(G.heat);g.lineCap='round';bar(g,x,y,x+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92,7*U,INK);g.fillStyle=INK;g.fill(cir(x,y-1,11*U));
 btns=[{id:'blow',x:0,y:0,w:0,h:0,label:'Bellows: hold, and let go in the yellow',act:()=>{},down:1}];const sq=G.blow?.5+.5*Math.sin(clock*12):.0;bellowsArt(Z.bx,Z.pb-46*U,38*U,sq,1,1);if(G.blow)for(let i=0;i<2;i++)if(Math.random()<.4)bit(Z.bx-40*U,Z.pb-20*U,-300-Math.random()*200,(Math.random()-.5)*90,.3,WHI,5*U,0,0)};
const pouring=()=>{const top=(wide?T0:cardBox.y+cardBox.h)+4,s=U*.74,py=Math.max(top+92*s+14*U,Z.by-250*U),X=fx(G.px),tl=G.pour?1.02:.35;pourSt+=((G.pour?1:0)-pourSt)*.2;const mx=fx(G.mx),gy=bot-2*U,mw=Z.bw*.17,my=gy-66*U,on0=Math.abs(G.px-G.mx)<8.5;
 goose(g,mx-gooseL*(mw*.5+44*U),gy,1.22*U,clock,1,gooseL);
 g.fillStyle='#7b4a26';g.fill(pol(mx-mw*.72,my-26*U,mx+mw*.72,my-26*U,mx+mw*.56,my+26*U,mx-mw*.56,my+26*U));g.lineWidth=3;g.strokeStyle=INK;g.stroke(pol(mx-mw*.72,my-26*U,mx+mw*.72,my-26*U,mx+mw*.56,my+26*U,mx-mw*.56,my+26*U));g.fillStyle=INK;g.fill(pol(mx-mw*.56,my-26*U,mx+mw*.56,my-26*U,mx+mw*.44,my+18*U,mx-mw*.44,my+18*U));const f=clamp(G.fill,0,1),fy2=mix(my+18*U,my-24*U,f),hw=mix(.44,.555,f)*mw;g.fillStyle=OCH;g.fill(pol(mx-hw,fy2,mx+hw,fy2,mx+mw*.44,my+18*U,mx-mw*.44,my+18*U));g.fillStyle='#fff7dc';g.fillRect(mx-hw,fy2-1,hw*2,4*U);
 if(pourSt>.05){const e=on0?fy2:gy+2*U,w=9*U*pourSt;g.fillStyle=RED;g.fill(pol(X-w*.9,py,X+w*.9,py,X+w*.55,e,X-w*.55,e));g.fillStyle=OCH;g.fill(pol(X-w*.6,py,X+w*.6,py,X+w*.35,e,X-w*.35,e));g.fillStyle='#fff7dc';g.fill(pol(X-w*.22,py,X+w*.22,py,X+w*.1,e,X-w*.1,e));if(Math.random()<.7)bit(X,e,(Math.random()-.5)*260,-120-Math.random()*200,.35,on0?OCH:RED,5*U)}
 g.save();g.translate(X,py);g.rotate(.95*mix(.35,1,pourSt));g.translate(-108*s,112*s);potArt(0,0,s,G,G.pot,0,1);g.restore();
 btns=[]};
const working=()=>{if(!G){orderCard(O,pot,mood,1);mixing();return}
 orderCard(O,G.pot,G.st==='melt'?mood:G.streak>5?'joy':'ask',G.st==='melt');if(G.st==='melt'){melting();return}if(G.st==='pour'){pouring();return}btns=[];
 drawing(G);smithBack(G)};
const smithBack=G=>{smith(G);anvil();if(!(G.st==='out'&&G.t>.05))metal(G);arm();if(G.st==='water'||G.st==='out'){const e=1-Math.pow(1-clamp(G.st==='out'?1:G.t/.35,0,1),3),w=Z.bw*1.06,h=62*U,y=mix(H+20,Z.by+8*U,e);g.fillStyle='#7b4a26';g.fill(pol(cx-w/2,y,cx+w/2,y,cx+w*.46,y+h,cx-w*.46,y+h));for(let i=1;i<6;i++){g.fillStyle='rgba(33,29,28,.35)';g.fillRect(cx-w/2+i*w/6,y,3,h)}g.fillStyle=INK;g.fillRect(cx-w*.49,y+h*.32,w*.98,6*U);g.fillStyle=BLU;g.fillRect(cx-w/2+8*U,y-4*U,w-16*U,14*U);g.fillStyle=SKY;for(let i=0;i<7;i++)g.fillRect(cx-w/2+(i+.3)*w/7.2+Math.sin(clock*2+i)*5,y-2*U,22*U,3*U)}};

/* ---------- the end: two parts thunder, one part quiet. The last blow is the player's */
const ending=()=>{const f=fin,t=f.t,dark=f.s<2?clamp(t/2.2,0,1):clamp(1-f.b/1.4,0,1);g.drawImage(BACK,0,0,W,H);const A=clamp(f.b||0,0,1);
 g.fillStyle=f.s<2?`rgba(33,29,28,${dark*.86})`:`rgba(45,93,128,${.55-.3*clamp((f.b-4)/4,0,1)})`;g.fillRect(0,0,W,H);
 const gy=T0+av*(wide?.4:.36),s=Math.min(250*U,W*.6,av*.44);
 if(f.s===2){/* the sky comes down in five inks */if(!reduced||f.b>0){const n=reduced?6:9;for(let i=0;i<n;i++){const k=(f.b*(reduced?.25:1.1)+i*.29)%1,q=Math.floor(f.b*(reduced?.25:1.1)+i*.29),R=rng(i*31+q*7+1);if(k>.5||f.b>9&&i>2)continue;const x=R()*W,z=(1+R()*1.6)*U*2.2;g.fillStyle=i%3?OCH:WHI;g.save();g.translate(x,T0+R()*av*.32);g.fill(zig(0,0,z));g.lineWidth=4;g.strokeStyle=INK;g.stroke(zig(0,0,z));g.restore()}}
  for(let i=0;i<(reduced?20:90);i++){const R=rng(i+5),x=R()*W,v=.7+R()*.6,y=((f.b*v*(reduced?.2:.9)+R())%1)*(H+60)-30;g.lineCap='round';bar(g,x,y,x-5*U,y+20*U,3.4*U,[BLU,OCH,WHI,RED,SKY][i%5])}}
 const wob=f.s===2&&!reduced?Math.sin(f.b*38)*Math.exp(-f.b*1.1)*.12:0;if(f.s===2){const h=Math.min(330*U,av*.42);person(g,'thunder','joy',cx,gy-h*.52+Math.sin(clock*2)*6*U,h)}
 g.save();g.translate(cx,f.s===2?gy+s*.52:gy);g.rotate(wob);if(f.s===2){thing(g,'gong','thunder+quiet',0,0,s*.6)}else alive(g,'gong','thunder+quiet',0,0,s,t,0);g.restore();
 if(f.s===1){const R=s*.78,p=f.p;g.lineWidth=5*U;g.strokeStyle='rgba(251,244,226,.3)';g.setLineDash([8*U,9*U]);g.beginPath();g.arc(cx,gy+s*.02,R,0,TAU);g.stroke();g.setLineDash([]);g.strokeStyle=p>=1?'#fffdf2':WHI;g.lineWidth=(p>=1?12+3*Math.sin(clock*7):6)*U;g.beginPath();g.arc(cx,gy+s*.02,R,-Math.PI/2,-Math.PI/2+TAU*p);g.stroke()}
 /* the whole village */
 const all=Object.keys(WHO).filter(w=>w!=='thunder'),rows=wide?1:2,n=all.length/rows,h=wide?Math.min(230*U,W/8):Math.min(150*U,W/3.7);for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const w=all[r*n+i],x=rows>1?W*(.5+(i-(n-1)/2)*.152+(r?-.035:.035)):W*(.5+(i-(n-1)/2)*.0775),hop=f.s===2&&!reduced&&f.b>.15?Math.abs(Math.sin(f.b*5+i*1.3+r))*16*U*(f.b<9?1:.3):0;person(g,w,f.s===2?'joy':'ask',x,bot+30*U-h+(r-rows+1)*h*.6-hop,h)}
 const T=f.s<1?['Two parts thunder.','One part…'][t<2.4?0:1]:f.s===1?'':f.b<2.4?'':['BOOM, said Thunder.','And then, much quieter: “Thank you.”','The smithy stays open. Somebody always needs a spoon.'][Math.min(2,Math.floor((f.b-2.4)/3.4))];if(T){const z=wide?30*U:24*Math.max(.8,U);g.font=font(z,1);const l=lines(g,T,W-(f.s===2?70:50)),y=T0+(wide?20:44)*U+z;if(f.s===2){g.font=font(z,1);const w=Math.max(...l.map(v=>g.measureText(v).width))+34;panelBox(g,cx-w/2,y-z*1.35,w,l.length*z*1.2+z*.7,WHI);l.forEach((v,i)=>text(g,v,cx,y+i*z*1.2,z,INK,{a:'center',b:1}))}else l.forEach((v,i)=>{g.lineWidth=7;g.lineJoin='round';g.strokeStyle=INK;g.textAlign='center';g.font=font(z,1);g.strokeText(v,cx,y+i*z*1.2);text(g,v,cx,y+i*z*1.2,z,WHI,{a:'center',b:1})})}
 btns=[]};
const finTap=()=>{const f=fin;if(f.s===1&&f.p>=1){f.s=2;f.b=.001;shake=reduced?0:1.1;SND.boom(1.25);SND.plip&&setTimeout(()=>on&&SND.boom(.8),1500);for(let i=0;i<4;i++)rings.push({x:cx,y:T0+av*.36,r:20,R:Math.max(W,H)*(.5+i*.2),t:-i*.12,d:1.2,w:26*U,c:[WHI,OCH,RED,BLU][i]});burst(cx,T0+av*.36,90,[OCH,RED,WHI],1100,15*U);tell('Boom. The thunder is back.')}else if(f.s===2&&f.b>5)endFin()};
const endFin=()=>{fin=null;last=null;O=null;G=null;B.seen.fin=1;save();scr='shop';showT=9;bits=[];rings=[]};

/* ---------- the hand that shows each new move once, without a word */
let idle=0,hint=null,hintA=0,handT=0;
const hand=(x,y,dn,a)=>{g.save();g.globalAlpha=a;g.translate(x+(dn?0:5),y+(dn?0:-15*U));const s=Math.max(.9,U);g.scale(s,s);if(x>W-60)g.scale(-1,1);if(dn){g.lineWidth=4;g.strokeStyle=RED;g.beginPath();g.arc(0,0,17+3*Math.sin(clock*8),0,TAU);g.stroke()}g.rotate(-.3);const p=new Path2D('M-6,0L-6,-3A6,6 0 0 1 6,-3L6,22L24,26L30,33L26,58L-10,58L-22,36L-15,31L-6,38Z');g.fillStyle=WHI;g.fill(p);g.lineWidth=3;g.lineJoin='round';g.strokeStyle=INK;g.stroke(p);g.fillStyle=RED;g.fillRect(-13,58,42,15);g.strokeRect(-13,58,42,15);g.restore()};
const teach=dt=>{let h=null;const s=B.seen,touch=!!P;if(!touch)idle+=dt;else idle=0;if(scr==='work'&&!still){if(!G){const C=check(O,pot);if(O.free){}else if(C.ok&&idle>(s.melt>2?4:.5)&&pot.length>2)h={k:'hold',x:Z.bx+6*U,y:Z.pb-40*U};else if((s.add||0)<9&&O.n>=0&&!hidden(O)&&idle>(pot.length?1.1:.9)){const r=recipe(O),c=count(pot);if(r){const w=r.find(id=>(c[id]||0)<r.filter(x=>x===id).length),n=pot.length;if(w&&n<r.length){const b=binAt(ORES.indexOf(w));h={k:'tap',x:b[0]+6,y:b[1]+4}}else if(n>=r.length)h={k:'tap',x:Z.ux+4,y:Z.pb-44*U}}}}
   else if(G.st==='melt'&&!G.blow&&idle>((s.melt||0)<3?.35:1))h={k:'hold',x:Z.bx+6*U,y:Z.pb-40*U};else if(G.st==='pour'&&!G.pour&&idle>.5)h={k:'follow'};else if(G.st==='water'&&idle>1&&G.t>.9)h={k:'tap',x:cx+10*U,y:Z.by-4*U};
   else if(G.st==='ham'){const e=G.L.find(e=>!e.st);if(e&&G.patient&&G.L.indexOf(e)<3&&G.t>e.r-(G.L.indexOf(e)?-.5:.35)&&idle>.3)h={k:'tap',x:fx(e.x)+6,y:Z.by-Z.th-16*U};else if(e&&e.hold&&!s.press&&G.t>e.r-.5)h={k:'hold',x:fx(e.x)+6,y:Z.by-Z.th-16*U}}}
  else if(scr==='shop'&&showT>1.6&&!rockGot){if(rock(B)){if(rockT>.8&&idle>.5){const S=shopLay();h={k:'tap',x:cx+14,y:S.ty+S.th*.55}}}else if(B.made<3&&idle>1.6&&btns.length){const b=btns.find(b=>b.id[0]==='o');if(b)h={k:'tap',x:b.x+b.w*.5,y:b.y+b.h*.5}}}
  else if(scr==='fin'&&fin.s===1&&fin.p>=1&&fin.t>8.5)h={k:'tap',x:cx+8,y:T0+av*.42};if(still)h=null;
  if(h&&(!hint||hint.k!==h.k||Math.abs((hint.x||0)-(h.x||0))>50))handT=0;if(h)hint=h;hintA=clamp(hintA+(h?dt*6:-dt*9),0,1);handT+=dt};
const drawHint=()=>{if(hintA<=0||!hint)return;const t=handT;if(hint.k==='tap')hand(hint.x,hint.y,t%.95>.5,hintA);else if(hint.k==='hold'){const p=clamp((t%2.4-.35)/1.8,0,1);if(p>0){g.save();g.globalAlpha=hintA;g.lineCap='butt';g.lineWidth=11;g.strokeStyle=INK;g.beginPath();g.arc(hint.x,hint.y,38*Math.max(.9,U),0,TAU);g.stroke();g.lineWidth=7;g.strokeStyle=WHI;g.stroke();g.strokeStyle=RED;g.beginPath();g.arc(hint.x,hint.y,38*Math.max(.9,U),-Math.PI/2,-Math.PI/2+TAU*p);g.stroke();g.restore()}hand(hint.x,hint.y,t%2.4>.35,hintA)}else if(G)hand(fx(G.mx)+6,Z.by-90*U,1,hintA)};

const drawPuffs=()=>{for(const c of puffs){if(c.t<0)continue;const f=c.t/c.d;g.globalAlpha=Math.min(1,(1-f)*1.6)*.96;disc2(c.x,c.y,c.r*(.5+f*.8),c.c)}g.globalAlpha=1;};
/* ---------- a frame */
const draw=()=>{g.setTransform(D,0,0,D,0,0);g.save();const k=Math.max(shake,jolt*.16);if(k>0&&!reduced)g.translate((Math.random()-.5)*k*22*U,(Math.random()-.5)*k*22*U);
 if(scr==='fin')ending();else{g.drawImage(BACK,0,0,W,H);if(wide&&scr!=='book')wallThings();
  if(scr==='work'){if(wide&&O&&!O.free&&O.who){const w=Z.ph*.58,y1=Z.by+46*U,y0=y1-Z.ph*1.04,p=new Path2D();p.moveTo(Z.px-w,y1);p.lineTo(Z.px-w,y0+w*.5);p.quadraticCurveTo(Z.px-w,y0,Z.px-w*.5,y0);p.lineTo(Z.px+w*.5,y0);p.quadraticCurveTo(Z.px+w,y0,Z.px+w,y0+w*.5);p.lineTo(Z.px+w,y1);g.fillStyle=O.th?OCH:SKY;g.fill(p);g.lineWidth=4*U;g.strokeStyle=INK;g.stroke(p)}if(wide&&O&&!O.free&&O.who)person(g,O.who,G&&G.streak>5?'joy':mood,Z.px,Z.by+44*U-Z.ph+(mood==='joy'&&!G&&!reduced?-Math.abs(Math.sin(clock*6))*6*U:0),Z.ph);working()}else if(scr==='shop')shop();else book()}
 g.restore();g.fillStyle=g.createPattern(GRAIN,'repeat');g.fillRect(0,0,W,H);drawBits();
 if(scr!=='shop'&&scr!=='book')drawPuffs();
 if(still){g.fillStyle='rgba(239,226,198,.42)';g.fillRect(0,0,W,H);const r=44*U;disc(g,cx,Z.by-150*U,r,INK,null);g.fillStyle=WHI;g.fill(pol(cx-r*.3,Z.by-150*U-r*.45,cx+r*.5,Z.by-150*U,cx-r*.3,Z.by-150*U+r*.45))}
 drawHint();sndDraw();keys()};
const wallThings=()=>{if(!wide||!Z.rack)return;const[a,z,y]=Z.rack,n=Math.max(2,Math.floor((z-a-30*U)/(70*U))),s=Math.min(70*U,(z-a-20*U)/n),l=B.wall.slice(-n*2);l.forEach((t,i)=>{const x=a+(z-a)*((i%n)+.5)/n,Y=y+(i<n?46:128)*U;bar(g,x,y,x,Y-s*.3,2.6*U,INK);thing(g,t.k,t.a,x,Y,s*.82)})};
let puffs=[];const cloud=(x,y,n,c)=>{for(let i=0;i<n;i++)puffs.push({x:x+(Math.random()-.5)*Z.bw*.9,y:y+(Math.random()-.5)*20*U,vx:(Math.random()-.5)*90*U,vy:-(60+Math.random()*230)*U,r:(24+Math.random()*44)*U,t:-Math.random()*.16,d:.75+Math.random()*.6,c:c[i%c.length]})};
const sndDraw=()=>{const x=W-31,y=T0+21;g.fillStyle=WHI;g.fill(cir(x,y,20));g.lineWidth=2.6;g.strokeStyle=INK;g.stroke(cir(x,y,20));g.fillStyle=INK;g.fill(pol(x-11,y-4,x-6,y-4,x,y-9,x,y+9,x-6,y+4,x-11,y+4));g.lineCap='round';if(B.mute){bar(g,x+4,y-5,x+12,y+5,2.8,RED);bar(g,x+12,y-5,x+4,y+5,2.8,RED)}else{g.lineWidth=2.6;g.beginPath();g.arc(x+1,y,6,-.8,.8);g.stroke();g.beginPath();g.arc(x+1,y,11,-.75,.75);g.stroke()}};
/* the same buttons for the keyboard and for a screen reader */
const keys=()=>{const s=scr+'|'+btns.map(b=>b.id+(b.x|0)+(b.y|0)+b.label).join();if(s===btnSig)return;btnSig=s;const a=document.activeElement,had=a&&keysEl.contains(a)?a.dataset.id:'';keysEl.textContent='';for(const b of btns){if(!b.w)continue;const e=document.createElement('button');e.textContent=b.label;e.dataset.id=b.id;e.style.cssText=`left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;e.addEventListener('click',()=>{wake();const n=btns.find(z=>z.id===b.id);if(!n)return;if(n.id[0]==='b'&&n.down&&!G)n.id==='blow'?startBlow():add(n.id.slice(1));else if(n.id==='rock')knockRock();else n.act()});keysEl.appendChild(e);if(had===b.id)e.focus()}};

/* ---------- touch. Only a tap, a hold and a slide sideways. Up and down is never ours */
let P=null;const now=()=>performance.now();
const startBlow=()=>{if(!G){if(pot.length<3)return;forge(pot.slice());see('melt');if(G.st!=='melt')return}G.blow=1};
const snap=()=>G?structuredClone(G):null;
const strike=x=>{hx=clamp(ux(x),0,100);hd=1;hr=.17;hit(G,hx)};
const wakeStill=()=>{still=false;if(!G)return;if(G.st==='ham'){let m=9;for(const e of G.L)if(!e.st&&!(e.kid!==undefined&&!G.L[e.kid].st))m=Math.min(m,e.r-G.t);if(m<.95){const d=.95-m;for(const e of G.L)if(!e.st)e.r+=d}}};
const down=e=>{if(P||e.button>0)return;const t=e.target;if(t.closest&&t.closest('#snd'))return;wake();const x=e.clientX,y=e.clientY;P={id:e.pointerId,x,y,t:now(),rep:0};idle=0;try{cv.setPointerCapture(e.pointerId)}catch(z){}
 if(still){P.woke=1;wakeStill();return}
 if(scr==='fin'){P.fin=1;return}
 const b=btns.find(b=>b.w&&x>=b.x-2&&x<=b.x+b.w+2&&y>=b.y-2&&y<=b.y+b.h+2);
 if(scr==='work'&&G){P.was=snap();P.hx=hx;if(G.st==='melt'){G.blow=1;P.k='blow'}else if(G.st==='pour'){P.k='pour';G.pour=1;P.px=G.px;G.tx=G.px}else if(G.st==='ham'||G.st==='water'){if(G.st==='water'){P.k='dip';return}P.k='ham';strike(x)}return}
 P.b=b||null;if(b&&b.down){if(b.id==='blow'){P.k='blow';P.mix=1;startBlow()}else if(b.id==='rock')P.k='rock';else{P.k='bin';P.n=add(b.id.slice(1))?1:0}}};
/* the touch was a swipe after all, or the feed took it: undo what it began */
const letGo=()=>{if(!P)return;const p=P;P=null;const quick=now()-p.t<420;if(p.k==='bin'){if(quick)while(p.n-->0&&pot.length){pot.pop();drops.length=pot.length}mood='ask';return}if(!G||p.woke){if(G)still=true;return}
 if(quick&&p.was&&p.k!=='dip'&&G.st!=='out'){G=p.was;G.blow=G.pour=0;still=G.st!=='water';return}
 if(p.k==='blow'){G.blow=0;if(p.mix&&quick){pot=G.pot;G=null;return}still=true}else if(p.k==='pour'){G.pour=0;still=true}else if(p.k==='ham'){if(G.hold){G.hold.e.st=0;G.hold.e.r=G.t+.6;G.hold=null}still=G.st==='ham'}};
const move=e=>{if(!P||e.pointerId!==P.id)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;if(!P.moved&&now()-P.t<250&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){letGo();return}
 if(Math.hypot(dx,dy)>12)P.moved=1;if(P.k==='pour'&&G&&G.st==='pour')G.tx=clamp(P.px+dx/Z.bw*100*1.15,0,100);if(scr==='book'&&!P.turned&&Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)){P.turned=1;P.b=null;turn(dx<0?1:-1)}};
const up=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;if(p.woke)return;if(p.fin){finTap();return}if(p.k==='blow'){if(G)letBlow(G);return}if(p.k==='pour'){if(G)G.pour=0;return}if(p.k==='ham'){if(G&&G.hold){lift(G)}return}if(p.k==='dip'){if(!p.moved&&G&&G.st==='water'&&G.t>.3)strike(p.x);return}if(p.k==='rock'){if(!p.moved)knockRock();return}if(p.k==='bin')return;
 if(p.b&&!p.moved){const b=btns.find(b=>b.id===p.b.id);if(b)b.act()}};
const cancel=e=>{if(P&&e.pointerId===P.id)letGo()};
addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',cancel);cv.addEventListener('contextmenu',e=>e.preventDefault());
const sndEl=document.getElementById('snd'),setMute=v=>{B.mute=v?1:0;if(v){if(AC)AC.suspend()}else wake();sndEl.setAttribute('aria-label',v?'Sound is off':'Sound is on');save()};
sndEl.addEventListener('click',e=>{setMute(!B.mute);if(e.detail)e.currentTarget.blur()});
/* keys: Space hits whatever is ripest, holds the bellows and pours; arrows steer the pot; Tab and Enter reach every button */
const held={};addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.length===1?e.key.toLowerCase():e.key,at=document.activeElement;if(k==='m'){if(!e.repeat)setMute(!B.mute);return}if(at&&(at.id==='snd'||keysEl.contains(at)&&!(G&&scr==='work')&&at.dataset.id!=='blow')&&(k===' '||k==='Enter'))return;
 if(k===' '||k==='Enter'||/^Arrow/.test(k))e.preventDefault();else if(k!=='Escape'&&k!=='Backspace'&&!/^[0-9]$/.test(k))return;if(P)return;wake();idle=0;if(still){if(!e.repeat)wakeStill();return}
 if(scr==='fin'){if(!e.repeat&&(k===' '||k==='Enter'))finTap();return}if(scr==='book'){if(k==='Escape')scr='shop';else if(k==='ArrowLeft')turn(-1);else if(k==='ArrowRight')turn(1);return}
 if(scr==='shop'){if(/^[1-3]$/.test(k)&&!e.repeat){const b=btns.filter(b=>b.id[0]==='o')[+k-1];if(b)b.act()}else if(k===' '&&!e.repeat){if(rockGot){const b=btns.find(b=>b.id==='got');b&&b.act()}else knockRock()}return}
 if(!G){if(k===' '||k==='Enter'){if(!e.repeat){held.b=1;startBlow()}}else if(k==='Backspace')toss();else if(/^[0-9]$/.test(k)&&!e.repeat){const id=ORES[k==='0'?9:+k-1];if(has(B,id))add(id)}return}
 if(G.st==='melt'){if((k===' '||k==='Enter')&&!e.repeat){held.b=1;G.blow=1}}else if(G.st==='pour'){if(k===' '||k==='Enter'){if(!e.repeat){held.p=1;G.pour=1}}else if(k==='ArrowLeft')held.l=1;else if(k==='ArrowRight')held.r=1}
 else if(!e.repeat&&(k===' '||k==='Enter')){held.h=1;let b=null;for(const e of G.L)if(live(G,e)&&(!b||Math.abs(e.r-G.t)<Math.abs(b.r-G.t)))b=e;if(G.st==='water'&&G.t<.3)return;strike(fx(b?whereIs(b,G.t):hx))}});
addEventListener('keyup',e=>{const k=e.key;if(k==='ArrowLeft')held.l=0;else if(k==='ArrowRight')held.r=0;else if(k===' '||k==='Enter'){if(held.b&&G)letBlow(G);if(held.p&&G)G.pour=0;if(held.h&&G&&G.hold)lift(G);held.b=held.p=held.h=0}});
addEventListener('blur',()=>{if(G&&!P&&(held.b||held.p||held.h)){G.blow=0;G.pour=0;if(G.hold)lift(G)}for(const k in held)held[k]=0});

/* ---------- time */
const events=()=>{for(const e of G.ev)switch(e.k){case'hit':{const q=e.q,s=e.streak,x=fx(e.x),y=Z.by-Z.th;lastQ=q;SND.hit(q,G.L.indexOf(e.e),s);jolt=q===3?1:q===2?.6:.25;burst(x,y,q===3?12+Math.min(14,s):q===2?8:3,q===3?[OCH,'#fff7dc',RED]:[OCH,RED],(q===3?560:400)*U,(q===3?8.5:6)*U);if(q===3)rings.push({x,y:y-4,r:8*U,R:(58+Math.min(50,s*3))*U,t:0,d:.3,w:8*U,c:'#fff7dc'});if(s===6||s===12||s===18){rings.push({x:cx,y:Z.fy,r:Z.r*.5,R:Z.r*1.25,t:0,d:.6,w:16*U,c:OCH});SND.gift()}if(e.e.hold)see('press');break}
  case'clunk':lastQ=0;SND.clunk();break;case'early':lastQ=0;SND.early();break;case'crack':SND.crack();burst(fx(e.x),Z.by-Z.th-20*U,12,['#bfe0e8',WHI],430*U,7*U);jolt=.3;break;case'press':SND.press();break;case'miss':SND.miss();lastQ=0;break;case'saved':SND.saved();rings.push({x:fx(e.e.x),y:Z.by-Z.th-20*U,r:10,R:50*U,t:0,d:.5,w:6*U,c:SKY});break;
  case'melted':SND.melted(e.q);if(e.q>.9)rings.push({x:cx,y:Z.pt,r:20*U,R:130*U,t:0,d:.45,w:10*U,c:OCH});if(P)P.k=null;break;case'boil':SND.boil();burst(cx,Z.pt,30,[OCH,RED,WHI],620*U,9*U);shake=.4;break;case'spill':SND.spill();break;case'poured':SND.poured();if(P)P.k=null;rings.push({x:fx(G.mx),y:bot-80*U,r:14*U,R:90*U,t:0,d:.4,w:9*U,c:OCH});break;
  case'forged':SND.forged();break;case'quench':SND.quench();cloud(cx,Z.by,34,[WHI,'#e3dccb',SKY]);shake=.25;P&&(P.k=null);break}G.ev.length=0};
let acc=0,beatN=-1;const tick=dt=>{clock+=dt;for(const k of['shake','jolt','quake']){}shake=Math.max(0,shake-dt*1.3);jolt=Math.max(0,jolt-dt*7);quake=Math.max(0,quake-dt);for(let i=0;i<3;i++)popS[i]=Math.max(0,popS[i]-dt*4);if(hr>0){hr-=dt;hd=hr>.1?1:Math.max(0,hr/.1)}
 for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.gr*dt*(b.k===1?0:1);b.a+=b.w*dt;if(b.t>b.d)bits.splice(i,1)}for(let i=rings.length;i--;){const r=rings[i];r.t+=dt;if(r.t>r.d)rings.splice(i,1)}for(let i=puffs.length;i--;){const p=puffs[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy*=.985;if(p.t>p.d)puffs.splice(i,1)}
 for(const d of drops)d.t+=dt;teach(dt);
 if(BR&&AC){const t=AC.currentTime,b=G&&scr==='work'&&!still?(G.st==='melt'&&G.blow?.1+.16*G.heat:G.st==='pour'&&G.pour?.09:0):0;BR.q.gain.setTargetAtTime(b,t,.06);if(b)BR.b.frequency.setTargetAtTime(G.st==='pour'?240:300+G.heat*900,t,.06)}
 if(scr==='fin'){const f=fin;f.t+=dt;if(f.s===0&&f.t>4.4){f.s=1}else if(f.s===1)f.p=Math.min(1,f.p+dt/2.8);else if(f.s===2)f.b+=dt;return}
 if(scr==='shop'){const a=showT;showT+=dt;const r=rock(B);if(r&&showT>.9&&!rockGot)rockT+=dt;if(rockGot)gotT+=dt;if(last&&!last.o.free){const n=Math.min(last.r.tier,Math.floor((showT-.45)/.26)+1);if(showT>.45&&n>litDone){litDone=n;popS[n-1]=1;SND.star(n-1)}}if(last&&a<.2&&showT>=.2){if(last.r.why&&!last.o.free)SND.odd()}if(last&&a<1.3&&showT>=1.3){const id=last.al.split('+')[0];if(id)SND.fx(id);if(last.r.fresh||last.r.ham||last.r.part)SND.gift()}return}
 if(scr!=='work')return;
 if(!G){if(P&&P.k==='bin'&&P.b){P.rep+=dt;if(P.rep>.36){P.rep-=.13;if(!P.moved&&add(P.b.id.slice(1)))P.n++}}return}
 if(still)return;if(held.l||held.r)G.tx=clamp(G.tx+(held.r?1:-1)*(held.l&&held.r?0:1)*95*dt,0,100);
 acc+=dt*speed;let n=0;while(acc>=DT&&n++<6*Math.max(1,speed)){acc-=DT;step(G);if(G.ev.length)events()}if(acc>DT*6)acc=0;
 if(G.st==='pour'){const v=mouldAt(G,G.pt+.05)-G.mx;if(Math.abs(v)>.12)gooseL=v>0?1:-1;honkT-=dt;if(honkT<0){honkT=2+Math.random()*3;if(G.on)SND.honk()}}
 if(G.st==='ham'){const b=Math.floor((G.t-1.7+G.b*8)/G.b);const h=G.L.some(e=>e.hush&&!e.st&&live(G,e));if(b!==beatN){beatN=b;if(!h&&G.t>.4&&G.i<G.L.length)SND.beat(b%4===0)}const l=tierOf(hamQ2(G)),s=G.i>2?l:0;if(s!==lit){if(s>lit)popS[s-1]=1;lit=s}}
 if(G.st==='out'&&G.t>.62){if(G.t>.62)finish();G=scr==='fin'?null:G;if(scr==='shop')G=null}};
let slowF=0;const frame=t=>{raf=requestAnimationFrame(frame);if(only)return;const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;tick(dt);draw();slowF=mix(slowF,dt>.03?1:0,.02);if(slowF>.75&&cap>1){cap=Math.max(1,cap-.5);slowF=0;size()}};
const pause=()=>{save();on=false;if(raf)cancelAnimationFrame(raf);raf=0;if(P)letGo();if(G&&scr==='work'&&G.st!=='out'){G.blow=0;G.pour=0;if(G.hold){G.hold.e.st=0;G.hold.e.r=G.t+.6;G.hold=null}still=true}if(AC&&AC.state==='running')AC.suspend()};
const resume=()=>{on=true;if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}if(AC&&!B.mute)AC.resume()};
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',save);addEventListener('resize',size);
sndEl.setAttribute('aria-label',B.mute?'Sound is off':'Sound is on');
size();if(!B.made)begin(ORDERS[0]);else if(B.end&&!B.seen.fin){fin={t:0,s:0,p:0};scr='fin'}else{scr='shop';showT=9}
if(!document.hidden)resume();
/* one line on how it is going, for whoever asks */
const told=()=>`${scr==='fin'?'The ending':scr==='book'?'Reading the book':scr==='shop'?'At the counter':O?(O.free?'Making anything':'Order: '+O.name)+(!G?', mixing, '+pot.length+' lumps in the pot':', '+({melt:'at the bellows',pour:'pouring',ham:'hammering',water:'ready for the water',out:'in the water'})[G.st]+(G.st==='ham'?', '+G.i+' of '+G.L.length:'')):''}. ${Object.keys(B.done).length} of 37 orders, ${sparks(B)} stars, ${partOf(B)} of 6 pieces of thunder${B.end?', and the thunder is back':''}. ${B.ores} of 12 ores, ${Object.keys(B.alloys).length} of 66 alloys.`;


/* own.js */
// Two Parts Thunder: what the feed needs to know (see shared/page.js).
let kept=null,wait=0;
/* the note that is due now, if there is one. Each is struck a hair early or late, as a person would */
const due=()=>{if(G.hold)return null;for(const e of G.L){if(e.st||!live(G,e))continue;if(e.ice===1){if(G.t>e.r-.62)return e;continue}e.off??=(Math.random()-.5)*(Math.random()<.15?.26:.1)-.02;if(G.t>=e.r+e.off)return e}return null};
/* a smithy somebody has worked in for a while, with the hammer already going */
const smithy=()=>{B={...freshBook(),mute:B.mute,ores:12,made:1,seen:{put:1,melt:0},end:0};for(let i=0;i<14;i++)B.done[i]=i%3?3:2;for(const [k,a] of [['spoon','butter'],['key','moss'],['shoe','thunder'],['bell','moon'],['key','pepper'],['cock','echo'],['shoe','frost'],['spoon','laugh']])B.wall.push({k,a,t:3});
 begin(ORDERS[14]);forge(recipe(O));G.st='ham';G.t=0;for(let t=0;t<330;t++){const e=due();if(e)hit(G,whereIs(e,G.t));step(G)}G.ev.length=0;wait=0};
Page.own({
 save,
 button:'#snd',
 muted:()=>!!B.mute,
 mute:()=>setMute(!B.mute),
 still:()=>true, // tap, hold and sideways only: a flick anywhere changes games at any moment
 rest:()=>scr==='shop'||scr==='book'?48:0,
 tell:told,
 // one order after another: lumps into the pot, bellows, pouring after the goose, hammer, water, over the counter
 show:{
  start(){kept={B,G,scr,O,pot,drops,last,lastPot,showT,rockGot,fin,mood,still};rockGot=null;fin=null;smithy()},
  step(){still=false;P=null;wait-=.05;
   if(scr==='shop'){B.since=0;B.made=1;B.seed++;if(showT<3.4)return;const b=btns.find(b=>b.id[0]==='o');if(b)b.act();else smithy();if(!O||O.r||O.n>23||O.n<0)smithy();wait=.9;return}
   if(scr!=='work'||!O){smithy();return}
   /* the game's own drawn hand shows each lump, and the lump falls in when it comes down */
   if(!G){B.seen.add=0;idle=2;const r=recipe(O),c=count(pot),id=r.find(id=>(c[id]||0)<r.filter(x=>x===id).length);if(id){if(wait<=0&&hintA>.5&&handT>.5){add(id);handT=.2;wait=.3}}else if(wait<-.6){startBlow();wait=.3}return}
   if(G.st==='melt'){if(G.blow&&G.heat>.81)letBlow(G);else G.blow=1;wait=.5}
   else if(G.st==='pour'){idle=1;G.tx=clamp(mouldAt(G,G.pt+.12),0,100);if(wait<=0&&Math.abs(G.px-G.mx)<6)G.pour=1}
   else if(G.st==='ham'){const e=due();if(e)strike(fx(whereIs(e,G.t)))}
   else if(G.st==='water'&&G.t>.55)strike(cx)},
  // the real smithy, just as it was. Somebody new has the first spoon in front of them, from its first bump
  end(){P=null;({B,G,scr,O,pot,drops,last,lastPot,showT,rockGot,fin,mood,still}=kept);kept=null;bits=[];rings=[];puffs=[];shake=jolt=quake=lit=0;hintA=idle=0;hint=null;hd=hr=0;if(!B.made)begin(ORDERS[0]);else if(G)newTune(G.seed,G.L.length)}
 }
});

})();
