/* Made by games/bring.mjs from the finished game. Change the game or the own files, not this one. */

(()=>{'use strict';
/* SIM  The rules. No page in here: runs alone in Node. One yawn goes round; seat 0 is the player, the others are played by the computer.
   A yawn flies from one seat to another in D seconds. Answer it in the last W of them. y.u is how long it has been in the air. */
const STEP=1/120,SLOW=1.3,QUICK=.33,GRACE=.04;
const rnd=s=>{s.q=(s.q+0x6D2B79F5)|0;let t=Math.imul(s.q^s.q>>>15,1|s.q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gau=s=>Math.sqrt(-2*Math.log(1-rnd(s)))*Math.cos(rnd(s)*6.2832);
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,pickOf=(s,a)=>a[Math.floor(rnd(s)*a.length)];
/* how a yawn can travel. d: time in the air. r: what it does to the pace. The player makes soft (early), line, sharp (at the last moment) and bent (held). */
const KINDS={soft:{d:1.2,r:1.03},line:{d:1,r:.948},sharp:{d:.82,r:.93},bent:{d:1.1,r:.95},feint:{d:1.25,r:.952},half:{d:1.2,r:.952}};
const MINE=['soft','line','sharp','bent'];
/* the others. hand: spread of their timing in seconds. to: how hard each kind is for them (above 1: hard). tire: how fast they tire. gives: what they send. aim: whom they like to send it to */
const FOLK=[
 {id:'doz',name:'Dozias',what:'a student',hand:.062,to:{},tire:1.5,gives:{line:1},aim:'any',tip:'Has not slept since the lecture began. Neither has anybody.'},
 {id:'even',name:'Evenos',what:'a Stoic',hand:.047,to:{soft:2.4,bent:.7,sharp:.8},tire:.5,gives:{line:1},aim:'any',tip:'Nothing hard can move him. Something soft can.'},
 {id:'may',name:'Maybias',what:'a Sceptic',hand:.05,to:{sharp:1.9,soft:.6},tire:1,gives:{line:3,soft:1},aim:'any',tip:'Doubts that it is coming until it has come. Be sharp.'},
 {id:'fig',name:'Figgenes',what:'enjoys lunch',hand:.045,to:{},tire:1,gives:{line:3,bent:1},aim:'any',tip:'Cannot answer with his mouth full.'},
 {id:'bark',name:'Barkides',what:'lives in a jar',hand:.043,to:{bent:2,soft:.7},tire:.9,gives:{line:2,sharp:1},aim:'back',tip:'Sends it back to whoever sent it. Bend one round the rim.'},
 {id:'glib',name:'Glibbias',what:'a Sophist',hand:.045,to:{bent:1.8},tire:1,gives:{feint:3,line:1},aim:'any',tip:'Pretends, then sends. A bent one fools him every time.'},
 {id:'hypo',name:'Hypotenusa',what:'measures things',hand:.045,to:{line:.5,sharp:.75,bent:2.2},tire:.9,gives:{bent:3,line:1},aim:'any',tip:'Straight lines she knows. Bent ones annoy her.'},
 {id:'dit',name:'Ditto',what:'agrees with Likewise',hand:.045,to:{},tire:.9,gives:{line:3,sharp:1},aim:'twin',twin:'like',tip:'One without the other is half as good.'},
 {id:'like',name:'Likewise',what:'agrees with Ditto',hand:.045,to:{},tire:.9,gives:{line:3,sharp:1},aim:'twin',twin:'dit',tip:'One without the other is half as good.'},
 {id:'halv',name:'Halvia',what:'never quite arrives',hand:.042,to:{sharp:2},tire:1,gives:{half:3,line:1},aim:'any',tip:'Hers go half the way, then half of the rest. Hurry her.'},
 {id:'iam',name:'Iamba',what:'a poet',hand:.043,to:{},tire:1,gives:{line:1,sharp:1},aim:'any',tip:'Short, long, short, long. Twice the same is a rhyme to her: change.'},
 {id:'loud',name:'Loudander',what:'a general',hand:.036,to:{},tire:2.3,gives:{sharp:1},aim:'you',tip:'Gives all he has, every time. It does not last.'},
 {id:'up',name:'Upwardas',what:'watches the stars',hand:.045,to:{sharp:1.8,bent:.8},tire:1,gives:{line:1,bent:2},aim:'any',tip:'Is looking at something else. At night he is at his best.'},
 {id:'pul',name:'Pulsia',what:'a doctor',hand:.043,to:{soft:1.9},tire:.9,gives:{line:3,soft:1},aim:'any',tip:'Wakes one sleeper in every debate. See to her first.'},
 {id:'why',name:'But Why',what:'is six years old',hand:.03,to:{},tire:2.8,gives:{line:1,sharp:1},aim:'back',tip:'Quicker than all of you. Not for long.'},
 {id:'vap',name:'Vapora',what:'knew you would come',hand:.043,to:{},tire:.8,gives:{line:1,bent:1,feint:1},aim:'any',tip:'Has seen the one you sent her last. Never send it twice.'},
 {id:'ped',name:'Pedestos',what:'is a statue',hand:.022,to:{},tire:0,gives:{line:2,sharp:1},aim:'any',tip:'Marble does not sleep. It cracks, when you are sharp.'},
 {id:'cop',name:'Copias',what:'writes it all down',hand:.038,to:{},tire:.8,gives:{line:1},aim:'any',tip:'Sends what you sent. What you never did yet, he cannot copy.'}];
const F={};FOLK.forEach(f=>F[f.id]=f);F.wall={id:'wall',name:'The Wall',hand:0,to:{},tire:0,gives:{line:1},aim:'any'};
/* who you can be: one gift each */
const SELVES=[
 {id:'new',name:'Nobody Yet',gift:'One more pair of eyes than the others get.',more:'Two more pairs of eyes than the others.'},
 {id:'cook',name:'The Cook',gift:'Everybody has eaten. They all begin a little tired.',more:'They had seconds. They begin half asleep.'},
 {id:'cyn',name:'The Cynic',gift:'Too early is as good as in time.',more:'Too early is better than in time. It goes off sharp.'},
 {id:'run',name:'The Runner',gift:'What you send flies faster.',more:'It flies so fast that nobody sees your hand.'},
 {id:'stoi',name:'The Stoic',gift:'More time for bent and pretended yawns.',more:'Much more time for all their tricks.'},
 {id:'poet',name:'The Poet',gift:'Every third good answer is a big one.',more:'Every second good answer is a big one.'},
 {id:'doc',name:'The Doctor',gift:'A pair of eyes back when somebody drops off for good.',more:'And a miss that costs nothing, each time.'},
 {id:'star',name:'The Stargazer',gift:'After a last-moment answer, more time for the next.',more:'More time for the next three.'},
 {id:'kid',name:'The Child',gift:'Back to the sender tires him double.',more:'Back to the sender tires him three times over.'},
 {id:'stat',name:'The Statue',gift:'Your first two misses each cost nothing.',more:'Your first four misses each cost nothing.'}];
/* what you can carry: two at a time */
const IDEAS=[
 {id:'post',name:'Good Posture',say:'A little more time for every answer.',more:'More time still.'},
 {id:'cold',name:'Cold Water',say:'Your first miss costs nothing.',more:'Your first two misses cost nothing.'},
 {id:'word',name:'A Sharp Word',say:'Last-moment answers fly faster still.',more:'They fly much faster still.'},
 {id:'lung',name:'Long Breath',say:'Hold for twice as long. The longer, the faster it leaves.',more:'They leave faster than anybody can think.'},
 {id:'grud',name:'A Grudge',say:'Whoever sent it to you last is tired double by yours.',more:'Tired three times over.'},
 {id:'whis',name:'A Whisper',say:'Too early becomes sneaky: hard for everyone.',more:'Sneakier. Hard even for a statue.'},
 {id:'conta',name:'Catching',say:'When one drops off, those beside him tire.',more:'Those beside him tire twice as much.'},
 {id:'curl',name:'The Long Way',say:'Held yawns bend more and are harder.',more:'They bend until nobody knows where they are.'},
 {id:'rhy',name:'Rhythm',say:'Every fourth good answer is a big one.',more:'Every third one is a big one.'},
 {id:'last',name:'Last Eyes',say:'With one pair of eyes left, much more time.',more:'With one pair left you have all day.'},
 {id:'air',name:'Fresh Air',say:'After your miss, everything starts slower.',more:'And the next two answers are easier.'},
 {id:'mirr',name:'A Mirror',say:'A trick you answer goes on as a trick.',more:'And it goes on as a big one.'},
 {id:'stub',name:'Stubbornness',say:'Each one to the same person is harder than the one before.',more:'Much harder, each time.'},
 {id:'show',name:'Showing Off',say:'Last-moment answers tire everybody a little.',more:'It tires them twice as much.'},
 {id:'wink',name:'Forty Winks',say:'Three last-moment answers running: a pair of eyes back. Once a debate.',more:'As often as you can do it.'},
 {id:'calm',name:'Slow Manners',say:'The pace grows more slowly.',more:'The pace hardly grows at all.'}];
/* who walks through a debate. A yawn sent to one of them brings something, and is loose again. hall: from where on */
const PASS=9,LEAVES=28,CROWN=7,DEEP=4,POCKET=10,GIFT=5,CROWD=[6,12,20];
const WALK=[
 {id:'olive',hall:0,name:'The Olive Seller',cry:'Two olives!',say:'Drops two olives. They are yours now.'},
 {id:'water',hall:1,name:'The Water Carrier',cry:'The next miss is free',say:'Spills some on you. Your next miss costs nothing.'},
 {id:'goat',hall:1,name:'The Goat',cry:'The goat kicks it on',say:'Does not yawn. Kicks it on, and how.'},
 {id:'flute',hall:2,name:'The Flute Girl',cry:'They all get tired',say:'Plays something slow. They all get tired.'},
 {id:'laurel',hall:3,name:'The Gardener',cry:'Seven leaves!',say:'Seven leaves for your wreath.'},
 {id:'news',hall:4,name:'The Messenger',cry:'They all look away',say:'Has news. Nobody can think of anything else for a while.'},
 {id:'tort',hall:5,name:'The Tortoise',cry:'Slow again',say:'Will get there. Everything is slow again.'}];
/* symposiums: every one has an odd rule */
const TWIST=[{id:'dark',name:'Lights out',say:'Somebody has saved on the lamps again.'},{id:'one',name:'One pair each',say:'Nobody brought a spare pair of eyes.'},{id:'fast',name:'In a hurry',say:'They want to go home. It starts fast.'},{id:'green',name:'Laurels for all',say:'Every wreath fills twice as fast. His too.'},{id:'busy',name:'Market day',say:'People keep walking through.'},{id:'curl',name:'Crooked air',say:'Nothing flies straight tonight.'},{id:'two',name:'Two at once',say:'There are two yawns tonight.'},{id:'blind',name:'No ring',say:'No white ring. Watch the yawn.'}];
/* what the pot is painted on. PAINT olives each */
const PAINT=12,CLAYS=[{id:'clay',name:'Clay'},{id:'sea',name:'Sea',bg:'#6fa59c',cut:'#b4dbd3'},{id:'leaf',name:'Olive leaf',bg:'#9fa650',cut:'#d3d891'},{id:'honey',name:'Honey',bg:'#dcb34c',cut:'#f5dc96'},{id:'wine',name:'Wine',bg:'#bb5d5e',cut:'#eba9a4'},{id:'dusk',name:'Dusk',bg:'#9382b4',cut:'#cbbfe2'}];
/* three olives for every debate: won, won without a miss, and this */
const DARE=[['sharp',1],['rally',12],['soft',1],['first','even'],['sharp',4],['pass',1],['bent',2],['great',1],['rally',14],
 ['quick',45],['first','like'],['sharp',5],['soft',2],['great',2],['bent',3],['rally',18],['first','loud'],['pass',2],['great',2],
 ['soft',1],['first','pul'],['bent',4],['rally',20],['sharp',10],['quick',50],['pass',2],['great',2],['bent',4],['rally',18],['first','ped'],['sharp',12],['great',3]];
const dareSay=i=>{const[k,n]=DARE[i],N=['no','one','two','three','four'][n]||n,z=n===1?'':'s';return k==='sharp'?N+' last-moment answer'+z:k==='rally'?'a rally of '+n:k==='first'?F[n].name+' asleep first':k==='soft'?N+' put to sleep with a soft one':k==='bent'?N+' put to sleep with a bent one':k==='great'?N+' Great Yawn'+z:k==='pass'?N+' passer'+(n===1?'-by':'s-by')+' caught':'won in '+n+' seconds'};
/* how far it is: how many, out of how many; -1 when it can no longer be done */
const dareAt=(s,i)=>{const[k,n]=DARE[i],c=s.c;return k==='first'?[s.fell?(s.fell===n?1:-1):0,1]:k==='quick'?[s.t>n?-1:Math.ceil(n-s.t),0]:[Math.min(n,k==='rally'?Math.max(s.best,s.passes):k==='sharp'?s.hairs:c[k]),n]};
const dared=(s,i)=>{const[k,n]=DARE[i],c=s.c;return k==='first'?s.fell===n:k==='rally'?s.best>=n:k==='sharp'?s.hairs>=n:k==='quick'?s.t<=n:k==='great'?c.great>=n:k==='pass'?c.pass>=n:c[k]>=n};
/* the halls. rule: what is different there */
const HALLS=[
 {id:'porch',name:'The Porch',rule:'',line:'Day nine. Please find a seat.'},
 {id:'cols',name:'The Columns',rule:'cols',line:'It bounces off them.'},
 {id:'two',name:'The Double Lecture',rule:'two',line:'Two halls, one wall short.'},
 {id:'ship',name:'The Lecture Cruise',rule:'ship',line:'Downhill is faster. Downhill changes.'},
 {id:'night',name:'The Night Session',rule:'night',line:'Somebody has saved on the lamps.'},
 {id:'cave',name:'The Echo Cave',rule:'echo',line:'Everything is said twice. Twice.'},
 {id:'front',name:'The Front Row',rule:'wheel',line:'The seats go round. Nobody knows why.'}];
/* the debates, in order. w: what winning brings (i: an idea, a self, or p: a piece of the last sentence). e: pairs of eyes when not two */
const DEB=[
 {h:0,f:['doz'],e:[1],w:'i'},{h:0,f:['doz','even'],e:[1,2],w:'cook'},{h:0,f:['may','even'],w:'i'},{h:0,f:['may','doz','even'],e:[2,1,2],w:'p'},
 {h:1,f:['bark'],e:[3],w:'i'},{h:1,f:['fig','may'],w:'cyn'},{h:1,f:['glib','doz'],w:'i'},{h:1,f:['bark','fig','even'],e:[2,1,2],w:'i'},{h:1,f:['hypo','glib','bark'],w:'p'},
 {h:2,f:['doz','may'],w:'i'},{h:2,f:['dit','like'],w:'run'},{h:2,f:['halv','fig'],w:'i'},{h:2,f:['dit','like','even'],e:[1,1,2],w:'stoi'},{h:2,f:['halv','dit','like'],w:'p'},
 {h:3,f:['iam','may'],w:'i'},{h:3,f:['loud'],e:[4],w:'poet'},{h:3,f:['loud','fig','glib'],e:[2,1,2],w:'i'},{h:3,f:['iam','halv','bark'],w:'doc'},{h:3,f:['loud','iam','dit','like'],e:[2,2,1,1],w:'p'},
 {h:4,f:['up','doz'],w:'i'},{h:4,f:['pul','may'],w:'star'},{h:4,f:['up','hypo','glib'],e:[2,1,2],w:'i'},{h:4,f:['pul','loud','bark'],w:'i'},{h:4,f:['pul','up','iam','halv'],e:[2,1,1,1],w:'p'},
 {h:5,f:['why'],e:[4],w:'i'},{h:5,f:['vap','fig'],w:'kid'},{h:5,f:['why','pul','even'],w:'i'},{h:5,f:['vap','glib','hypo'],w:'i'},{h:5,f:['vap','why','loud'],w:'p'},
 {h:6,f:['ped','may'],e:[3,2],w:'i'},{h:6,f:['cop','iam','why'],w:'stat'},{h:6,f:['cop','ped','vap'],e:[2,3,2],w:'end'}];
/* the last sentence of the lecture, in the order it is found, with its place in the sentence. The seventh piece is heard only at the end */
const PIECES=['And so, my friends,','after nine days,','I have only','one thing left','to ask of you.','Would somebody please','open the window?'];
const eased=x=>clamp((SLOW-x)/(SLOW-.42),0,1);
const has=(s,id)=>s.ideas.includes(id),deep=(s,id)=>s.deep.includes(id),dv=(s,id,a,b)=>deep(s,id)?b:a;
const leaf=(s,n)=>{if(s.wall||!s.grow)return;if(s.tw==='green'&&n>0)n*=2;const a=s.leaf;s.leaf=clamp(a+n,0,LEAVES);if(a<LEAVES&&s.leaf===LEAVES)s.ev.push({k:'full'})};
const passed=s=>{s.passes++;if(s.passes%10===0&&!s.wall){for(const p of s.p)if(p.id!=='me')p.tire=Math.min(7,p.tire+.8);s.ev.push({k:'ten',n:s.passes})}};
/* the player's window at this pace */
const windowOf=(s,y)=>{let w=lerp(.22,.08,eased(y.sp))*(1-Math.min(s.tw?.4:.2,Math.max(0,s.lv-6)*.009));if(has(s,'post'))w+=dv(s,'post',.018,.032);if(has(s,'last')&&s.p[0].eyes===1)w+=dv(s,'last',.045,.08);if(s.self==='stoi'&&(y.kind==='bent'||y.kind==='feint'||y.kind==='half'))w*=s.gf?1.6:1.3;if(s.calm>0)w*=1.35;if(y.great)w*=.72;if(s.crowd)w*=1/(1+s.down*.06);return w};
const awake=(s,i)=>i===PASS?!!(s.pass&&!s.pass.got):!!s.p[i]&&s.p[i].eyes>0;
const others=(s,i)=>{const a=[];for(let j=0;j<s.p.length;j++)if(j!==i&&awake(s,j))a.push(j);return a};
const debate=(d,o={},seed=1)=>{const h=HALLS[d.h],lv=o.lv||0,s={q:seed|0,t:0,h:d.h,tw:o.tw||'',rule:o.tw==='dark'?'night':o.tw==='two'?'two':o.tw&&h.rule==='night'?'':h.rule,self:o.self||'new',ideas:o.ideas||[],deep:o.deep||[],gf:o.gf?1:0,crowd:o.crowd?1:0,down:o.down||0,from:o.down||0,grow:!d.wall&&!o.first,leaf:0,walk:o.walk||[],pass:null,px:0,pt:5,gawk:0,back:1,fell:'',c:{back:0,great:0,pass:0,bent:0,soft:0,sharp:0,line:0,olive:0},ph:'breath',bt:o.first?.5:1.1,serve:1,aim:1,cd:0,calm:0,run:0,sharp:0,passes:0,best:0,hairs:0,misses:0,free:0,wink:0,lastTo:0,lastN:0,turn:0,spin:0,till:9,first:!!o.first,tut:o.first?3:0,did:{},prev:'line',lv,wall:!!d.wall,y:[],ev:[]};
 if(!d.wall){if(s.self==='stat')s.free=s.gf?4:2;if(has(s,'cold'))s.free+=dv(s,'cold',1,2);s.pt=3.5+rnd(s)*4}
 const me=d.wall?1:(o.tw==='one'?1:!o.crowd&&d.h>3&&!o.tw&&(o.lv||0)>18?2:3)+(s.self==='new'?1+s.gf:0)+(o.help||0);s.p=[{id:'me',eyes:me,max:me,tire:0,cross:0}];
 d.f.forEach((id,i)=>{const e=d.wall?99:o.tw==='one'?1:(d.e?d.e[i]:2)+(o.more||0);s.p.push({id,eyes:e,max:e,tire:s.self==='cook'?(s.gf?3.2:1.6):0,cross:0,last:'',n:0,c:i*1.3,ph:0,woke:0,cr:0,slot:i})});
 if(o.owl&&d.f.length>1){s.owl=1+Math.floor(rnd(s)*d.f.length)}
 if(!d.wall&&d.f.length>1&&(o.lv||0)>=9){let b=1;for(let i=2;i<s.p.length;i++)if(F[s.p[i].id].hand<F[s.p[b].id].hand)b=i;s.fav=b;s.p[b].lf=0}
  s.serve=1+Math.floor(rnd(s)*d.f.length);if(o.first)s.serve=1;return s};
const pace0=s=>s.crowd?Math.max(.62,1.12-s.down*.013):s.tw==='fast'?.68:Math.max(.92,SLOW-s.lv*.016);
const chewing=p=>p.id==='fig'&&(p.c%3.4)>2.2;
/* how wide foe i's timing spreads for this yawn */
const spread=(s,i,y)=>{const p=s.p[i],f=F[p.id];if(s.wall)return 0;let m=f.to[y.kind]||(y.kind==='soft'?.6:1);
 if(p.id==='iam')m=p.last===y.kind?.65:1.6;if(p.id==='vap')m=p.last===y.kind?.4:1.6;if(p.id==='cop'&&y.from===0)m=y.fresh?2.6:.9;
 if(p.id==='up'&&s.rule==='night')m=Math.min(m,.8);if(s.gawk>0)m=Math.max(m,1)*1.9;if(f.twin){const q=s.p.find(z=>z.id===f.twin);if(!q||!q.eyes)m*=1.6}
 if(y.from===0){if(y.kind==='bent'){m=Math.max(m,.7)*(has(s,'curl')?dv(s,'curl',1.35,1.65):1.1)}if(y.kind==='soft'&&has(s,'whis'))m=Math.max(m,1)*dv(s,'whis',1.45,1.8);if(has(s,'stub'))m*=1+dv(s,'stub',.14,.24)*Math.min(5,s.lastN-1)}
 if(y.big)m*=1.75;if(s.rule==='echo')m*=1.3;if(y.bounce)m*=1.12;if(chewing(p))m*=3.2;if(m>1&&y.from===0)m**=1.4;
 return f.hand*Math.max(s.tw?.26:.34,.66-s.lv*.0125)*m*(1+.15*p.tire)*(1+Math.max(0,s.passes-35)/35)};
const between=(s,a,b)=>s.rule==='cols'&&((a===0)!==(b===0)?((a+b+s.turn)%2===1):true);
/* send yawn y on its way */
const send=(s,y,from,to,kind,o={})=>{const K=KINDS[kind];let r=K.r;if(has(s,'calm'))r=lerp(r,1,dv(s,'calm',.25,.55));if(s.rule==='two')r=lerp(r,1,.3);y.sp=clamp(y.sp*r,QUICK,SLOW*1.05);
 y.from=from;y.to=to;y.kind=kind;y.big=!!o.big||!!o.great;y.great=!!o.great;y.u=0;y.st='fly';y.fresh=!!o.fresh;y.side=rnd(s)<.5?-1:1;y.bounce=from!==PASS&&to!==PASS&&between(s,from,to);s.turn++;
 let D=y.sp*K.d*(o.fast||1);if(y.bounce)D*=1.12;if(s.rule==='ship'){const dx=(place(s,to)-place(s,from));D*=clamp(1-dx*tilt(s)*.3,.72,1.35)}
 if(y.big)D*=1.05;D=Math.max(D,.3);
 if(to===0)for(const z of s.y)if(z!==y&&z.to===0&&z.st==='fly'){const a=z.D-z.u;if(Math.abs(a-D)<.5)D=a+.5}
 y.D=D;y.e=null;y.echo=s.rule==='echo'?clamp(D*.6,.42,.65):0;
 if(to>0&&to!==PASS)plan(s,y);if(y.great&&to>0)y.e=null;if(s.tut&&to===0)y.wait=s.tut;s.ev.push({k:'send',from,to,kind,big:y.big,great:y.great,q:o.q})};
/* a seat's place from left to right, -1..1 */
const place=(s,i)=>{if(i===0)return 0;if(i===PASS)return clamp(s.px,-1,1);const n=s.p.length-1;return n<2?0:(((s.p[i].slot+s.spin)%n)/(n-1))*2-1};
const tilt=s=>Math.sin(s.t*.75);
const plan=(s,y)=>{const w=lerp(.23,.1,eased(y.sp)),sp=spread(s,y.to,y),e=gau(s)*sp;y.e=Math.abs(e)<w/2?Math.min(e*.5,.01):null;if(s.tut)y.e=0;if(s.first&&y.sp>1.2)y.e=0};
const choose=(s,i)=>{const f=F[s.p[i].id],p=s.p[i],a=others(s,i);if(a.length===1)return a[0];
 if(f.aim==='back'&&p.by!==undefined&&a.includes(p.by)&&rnd(s)<.85)return p.by;
 if(f.twin){const j=s.p.findIndex(q=>q.id===f.twin);if(j>0&&awake(s,j)&&s.duo<2&&rnd(s)<.75){s.duo++;return j}s.duo=0;if(awake(s,0)&&rnd(s)<.7)return 0}
 if(awake(s,0)&&rnd(s)<(f.aim==='you'?.5:.2+Math.min(.18,s.lv*.006))+Math.min(.45,p.cross*.13))return 0;return pickOf(s,a)};
const giveKind=(s,i)=>{if(s.tw==='curl')return pickOf(s,['bent','bent','feint','half']);const p=s.p[i],f=F[p.id];if(p.id==='iam')return p.n%2?'sharp':'half';if(p.id==='cop')return s.prev;if(s.wall)return s.lv<1&&s.passes<12?'line':pickOf(s,['line','line','bent','sharp','feint','half']);let t=0;for(const k in f.gives)t+=f.gives[k];let r=rnd(s)*t;for(const k in f.gives)if((r-=f.gives[k])<0)return k;return 'line'};
/* foe i has answered: he gathers himself for a moment (y.w), and how he stands shows what is coming */
const answer=(s,i,y)=>{const p=s.p[i],f=F[p.id];p.by=y.from;let t=f.tire*.8;if(y.from===0){if(has(s,'grud')&&s.sender===i)t*=dv(s,'grud',2,3);if(s.self==='kid'&&s.sender===i)t*=s.gf?3:2;p.cross=Math.min(4,p.cross+.6)}if(y.big)t*=1.6;p.tire=Math.min(7,p.tire+t);p.n++;
 if(p.id==='ped'&&y.from===0&&(y.kind==='sharp'||y.big)){p.cr++;s.ev.push({k:'crack',i});if(p.cr>=2){p.cr=0;p.last=y.kind;return caught(s,i,y)}}
 p.last=y.kind;y.st='wind';y.at=i;y.next=choose(s,i);y.nk=giveKind(s,i);if(y.from===0&&y.kind==='soft'&&p.id!=='cop'&&rnd(s)<.6&&!s.first&&awake(s,0)){y.nk='sharp';y.next=0}y.w=lerp(.26,.07,eased(y.sp));if(s.fav===i&&(p.lf+=s.tw==='green'?2:1)>=CROWN&&awake(s,0)){p.lf=0;y.nk='line';y.next=0;y.ng=1;y.w=.55;s.ev.push({k:'crown',i})}y.w0=y.w;passed(s);s.ev.push({k:'answer',i,sp:y.sp})};
const caught=(s,i,y)=>{const p=s.p[i];let safe=false;if(i===0){s.misses++;s.run=0;s.sharp=0;leaf(s,-6);if(s.fav&&awake(s,s.fav)&&!s.crowd)s.p[s.fav].lf=Math.min(CROWN-1,s.p[s.fav].lf+3);if(has(s,'air')&&deep(s,'air'))s.ease=2;if(s.free>0&&!s.wall){s.free--;safe=true}}
 if(!safe)p.eyes--;s.best=Math.max(s.best,s.passes);s.ev.push({k:'caught',i,out:p.eyes<=0,safe,passes:s.passes,kind:y.kind,great:!!y.great,mine:y.from===0});if(i>0&&y.from===0&&y.great)s.c.bent++;if(i>0&&y.from===0&&!y.great)s.c[y.kind]=(s.c[y.kind]||0)+1;if(i>0&&y.great&&y.from===0)for(const j of others(s,i))if(j>0)s.p[j].tire=Math.min(7,s.p[j].tire+3);if(i>0&&p.eyes<=0&&!s.fell)s.fell=p.id;if(i>0&&s.crowd){s.down++;if(s.down%10===0&&s.p[0].eyes<s.p[0].max){s.p[0].eyes++;s.ev.push({k:'back'})}}
 if(i>0){p.last=y.kind;p.tire=Math.max(0,p.tire-2.5);p.cross=Math.max(0,p.cross-1);if(s.owl===i){s.owl=0;s.p[0].eyes++;s.p[0].max=Math.max(s.p[0].max,s.p[0].eyes);s.ev.push({k:'owl',i})}
  if(p.eyes<=0){if(s.self==='doc'&&s.p[0].eyes<s.p[0].max){s.p[0].eyes++;s.ev.push({k:'back'})}if(s.self==='doc'&&s.gf)s.free=Math.max(s.free,Math.min(3,s.free+1));if(has(s,'conta'))for(const j of others(s,i))if(j>0){s.p[j].tire+=dv(s,'conta',1.6,3.2)}}}
 s.y=[];s.ph='breath';s.bt=1.55;s.serve=i;s.passes=0;s.cd=0;s.duo=0;s.slow=i===0&&has(s,'air');
 if(!awake(s,0)||(s.wall&&i===0)){s.ph='over';s.win=false}else if(others(s,0).length===0&&!s.crowd){s.ph='over';s.win=true}
 if(s.ph==='over')s.ev.push({k:'over',win:s.win});else if(!awake(s,s.serve)){const a=others(s,-1).filter(j=>j>0);s.serve=a.length?pickOf(s,a):0}
 fixAim(s)};
const aimAt=(s,j)=>{if(j===PASS&&s.aim!==PASS)s.back=s.aim;s.aim=j};
const fixAim=s=>{if(s.aim===PASS&&!awake(s,PASS))s.aim=s.back;if(!awake(s,s.aim)){const a=others(s,0);if(a.length)s.aim=a.reduce((b,j)=>Math.abs(place(s,j)-place(s,s.aim))<Math.abs(place(s,b)-place(s,s.aim))?j:b,a[0])}};
const serve=s=>{s.ph='play';const n=s.rule==='two'?2:1,a=others(s,s.serve);for(let i=0;i<n;i++){const y={sp:pace0(s)*(s.slow?1.05:1)};s.y.push(y);let to=s.serve===0?s.aim:i===0&&(s.tut||rnd(s)<.4)&&awake(s,0)?0:pickOf(s,a);if(n===2&&i===1&&a.length>1){to=pickOf(s,a.filter(j=>j!==s.y[0].to))}send(s,y,s.serve,to,'line');if(s.slow)y.sp=SLOW*1.05;if(n===2&&i===1)y.D*=1.45}};
/* in the cave every yawn to the player is followed by its echo, whenever it is answered */
const echoOf=(s,y)=>{if(!y.echo||y.ghost||y.said)return;y.said=1;s.y.push({sp:y.sp,from:y.from,to:0,kind:y.kind,st:'fly',u:y.u,D:y.D+y.echo,ghost:1,side:y.side,e:null,bounce:y.bounce})};
/* the yawn that will reach the player next, and how long that takes */
const coming=s=>{let b=null;for(const y of s.y)if(y.to===0&&y.st==='fly'&&(!b||y.D-y.u<b.D-b.u))b=y;return b};
const press=(s,lag=0)=>{if(s.ph==='breath'){if(s.serve===0&&s.bt<1.0){s.bt=0}return 'free'}if(s.ph!=='play')return '';if(s.cd>0)return '';if(s.y.some(y=>y.st==='held'))return '';const y=coming(s);if(!y)return 'free';
 const W=windowOf(s,y),r=y.D-y.u+lag;if(r>W*1.8&&!y.wait){if(r>.75)return 'free';s.cd=.3;s.ev.push({k:'blink'});return 'far'}
 let q=r>W?'soft':r<=W*.4?'sharp':'line';if(q==='soft'&&(s.self==='cyn'||y.wait))q=s.gf&&!y.wait?'sharp':'line';y.wait=0;if(s.tut)s.tut--;y.q=q;y.r=r;y.wd=W;
 if(y.ghost){s.y=s.y.filter(z=>z!==y);s.ev.push({k:'hit',q,ghost:1});return q}
 echoOf(s,y);y.st='held';y.ht=0;s.sender=y.from;s.calm=0;if(y.great){y.back=1;leaf(s,8);s.c.back++;s.ev.push({k:'stood'})}if(s.ease>0){s.ease--;s.calm=1}leaf(s,(q==='sharp'?3:q==='line'?1:0)+(q!=='soft'&&y.kind!=='line'&&y.kind!=='soft'?1:0));if(q==='sharp'){s.hairs++;s.sharp++;if(s.self==='star'){s.calm=1;if(s.gf)s.ease=2}if(has(s,'show'))for(const j of others(s,0))s.p[j].tire+=dv(s,'show',.5,1);if(has(s,'wink')&&s.sharp>=3&&(!s.wink||deep(s,'wink')&&s.sharp%3===0)&&s.p[0].eyes<s.p[0].max){s.wink=1;s.p[0].eyes++;s.ev.push({k:'back'})}}else s.sharp=0;
 s.ev.push({k:'hit',q,r});return q};
const HOLD=.17,holdMax=s=>has(s,'lung')?1.6:s.rule==='echo'?1.1:.8;
const release=s=>{const y=s.y.find(y=>y.st==='held');if(!y)return;let k=y.q,trick=y.kind;const long=y.ht>HOLD;if(long&&k!=='soft')k='bent';if(has(s,'mirr')&&(trick==='feint'||trick==='bent'||trick==='half')&&k==='line')k='bent';
 fixAim(s);const great=s.leaf>=LEAVES&&long&&s.aim!==PASS&&!s.wall;if(great){s.leaf=0;s.c.great++}passed(s);s.run=k==='soft'?0:s.run+1;const big=!!y.back||(s.self==='poet'&&s.run>0&&s.run%(s.gf?2:3)===0)||(has(s,'rhy')&&s.run>0&&s.run%dv(s,'rhy',4,3)===0)||(has(s,'mirr')&&deep(s,'mirr')&&k!=='soft'&&(trick==='feint'||trick==='bent'||trick==='half'));y.back=0;s.lastN=s.aim===s.lastTo?s.lastN+1:1;s.lastTo=s.aim;const fresh=!s.did[k];s.did[k]=1;s.prev=k;
 let fast=s.self==='run'?(s.gf?.76:.86):1;if(k==='sharp'&&has(s,'word'))fast*=dv(s,'word',.86,.76);if(long&&has(s,'lung'))fast*=1-dv(s,'lung',.2,.34)*Math.min(1,y.ht/1.4);send(s,y,0,s.aim,k,{big,fast,fresh,great,q:k})};
const aimBy=(s,d)=>{const a=[...others(s,0),...(awake(s,PASS)?[PASS]:[])].sort((x,y)=>place(s,x)-place(s,y)),i=a.indexOf(s.aim),j=clamp((i<0?0:i)+d,0,a.length-1);if(a.length&&a[j]!==s.aim){aimAt(s,a[j]);return true}return false};
/* standing room only: whoever drops off is carried out, and the next one sits down. It gets harder with every two */
const STARS=['loud','why','vap','ped','cop'];
const sit=(s,i)=>{const star=s.down&&s.down%10===0&&s.starAt!==s.down,l=star?STARS.filter(x=>!s.p.some(p=>p.id===x)).map(x=>F[x]):FOLK.filter(f=>f.id!=='ped'&&!s.p.some(p=>p.id===f.id)&&(s.h>3||s.down>7||!['why','vap','cop','loud'].includes(f.id)));s.p[i]={...s.p[i],id:pickOf(s,l).id,eyes:star?3:1,max:star?3:1,tire:s.self==='cook'?1.6:0,cross:0,last:'',n:0,woke:0,cr:0,by:undefined};s.lv=Math.min(40,s.h*3+4+Math.floor(s.down*.9));if(star)s.starAt=s.down;if(s.fav===i)s.p[i].lf=0;else if(!s.fav&&s.down>4){s.fav=i;s.p[i].lf=0}s.ev.push({k:'sit',i,star})};
const crowdFor=(D,h)=>({d:{h,f:['doz','may','fig'],e:[1,1,1]},o:{self:D.self,gf:D.gifts.includes(D.self),ideas:[...D.use],deep:[...D.deep],walk:walkers(Math.max(h,2)),lv:h*3+4,crowd:1,down:Math.min(30,Math.floor((D.crowd[h]||0)/2))}}),crowdOpen=(D,h)=>DEB.every((d,i)=>d.h!==h||D.won.includes(i));
/* somebody walks through. He waits for a yawn that is already on its way to him */
const stroll=(s,dt)=>{const w=s.pass;if(!w){if(s.ph!=='play'||!s.walk.length||s.p.filter(p=>p.eyes>0).length<2)return;s.pt-=dt;if(s.pt<=0){const l=s.walk.filter(x=>x!==s.lastW),id=pickOf(s,l.length?l:s.walk);s.lastW=id;const dir=rnd(s)<.5?-1:1;s.pass={id,dir,t:0,got:0};s.px=-1.3*dir;s.ev.push({k:'walk',id})}return}
 w.t+=dt;if(w.got){if(w.t>1.5){s.pass=null;s.pt=s.tw==='busy'?.6:9+rnd(s)*6}return}
 if(!s.y.some(y=>y.to===PASS))s.px+=w.dir*dt*(w.id==='news'?.5:w.id==='tort'?.2:.33);if(Math.abs(s.px)>1.32){s.pass=null;s.pt=s.tw==='busy'?.6:8+rnd(s)*6;fixAim(s)}};
const meet=(s,y)=>{const w=s.pass;if(w&&!w.got){w.got=1;w.t=0;s.c.pass++;const id=w.id;if(id==='olive')s.c.olive+=2;if(id==='water')s.free=Math.max(s.free,Math.min(3,s.free+1));if(id==='flute')for(const p of s.p)if(p.id!=='me')p.tire=Math.min(7,p.tire+2.6);if(id==='laurel')leaf(s,14);if(id==='news')s.gawk=6;if(id==='tort')y.sp=pace0(s);s.ev.push({k:'pass',id})}
 fixAim(s);const a=others(s,0),kick=w&&w.id==='goat';let to=0;if(kick)to=a.reduce((b,j)=>s.p[j].eyes>s.p[b].eyes?j:b,a[0]);else if(rnd(s)<.6)to=pickOf(s,a);send(s,y,PASS,to,kick?'sharp':'line',{big:kick})};
const step=s=>{const dt=STEP;s.t+=dt;if(s.ph==='over')return;if(s.gawk>0)s.gawk-=dt;stroll(s,dt);if(s.cd>0)s.cd-=dt;
 for(let i=1;i<s.p.length;i++){const p=s.p[i];p.c+=dt;p.tire=Math.max(0,p.tire-dt*(s.ph==='breath'?.5:.24));p.cross=Math.max(0,p.cross-dt*.12)}
 const doc=s.p.findIndex(p=>p.id==='pul');if(doc>0&&awake(s,doc)&&!s.p[doc].woke&&s.ph==='play'){const j=s.p.findIndex((p,i)=>i>0&&p.eyes<=0);if(j>0){s.wake=(s.wake||0)+dt;if(s.wake>5){s.wake=0;s.p[doc].woke=1;s.p[j].eyes=1;s.p[j].tire=2;s.ev.push({k:'wake',i:j,by:doc})}}}
 if(s.ph==='breath'){if(s.crowd&&s.bt<.75)for(let i=1;i<s.p.length;i++)if(s.p[i].eyes<=0)sit(s,i);s.bt-=dt;if(s.bt<=0)serve(s);return}
 if(s.rule==='wheel'){s.till-=dt;if(s.till<=0){s.till=7;s.spin++;s.ev.push({k:'spin'})}}
 for(const y of [...s.y]){if(s.ph!=='play')return;
  if(y.st==='held'){y.ht+=dt;if(y.ht>holdMax(s))release(s)}
  else if(y.st==='wind'){y.w-=dt;if(y.w<=0){if(!awake(s,y.next)||y.next===y.at){y.next=choose(s,y.at);y.ng=0}const ng=y.ng;y.ng=0;send(s,y,y.at,y.next,y.nk,{great:ng,fast:ng?1.3:1})}}
  else{const left=y.D-y.u;let v=1;if(y.wait){const W=windowOf(s,y);if(left<W*.7)v=0;else if(left<W*1.6)v=.4}y.u+=dt*v;
   if(y.to===0){if(y.D-y.u<=.12)echoOf(s,y);if(y.ghost&&y.u>=y.D&&s.y.some(q=>q.st==='held')){/* a held yawn takes its echo in */s.y=s.y.filter(z=>z!==y);s.ev.push({k:'hit',q:'line',ghost:1});continue}
    if(y.u>y.D+GRACE)caught(s,0,y)}
   else if(y.to===PASS){if(y.u>=y.D)meet(s,y)}
    else if(y.ghost){if(y.u>=y.D){if(y.e===null)caught(s,y.to,y);else s.y=s.y.filter(z=>z!==y)}}
   else if(y.e!==null?y.u>=y.D+y.e:y.u>=y.D){const i=y.to;if(y.e===null)caught(s,i,y);else{const g=y.echo?{sp:y.sp,from:y.from,to:i,kind:y.kind,st:'fly',u:y.u,D:y.D+y.echo,ghost:1,side:y.side,bounce:y.bounce,big:false}:null;answer(s,i,y);if(g&&s.ph==='play'){plan(s,g);s.y.push(g)}}}
   if(y.st==='fly'||y.to!==0)y.said=y.st==='fly'&&y.to===0?y.said:0}}};
/* the long game */
const fresh=()=>({v:1,won:[],ideas:[],use:[],self:'new',selves:['new'],met:{},sleep:{},help:0,owl:0,end:0,sym:0,symBest:0,wall:0,rally:0,hairs:0,n:0,wins:0,mute:false,seen:{},offer:null,ol:{},oil:0,spent:0,deep:[],pocket:0,pas:{},duel:{},mid:null,gifts:[],crowd:{},midc:null,ev:null,mids:{},on:'',tw:{},clay:'clay',clays:['clay']});
/* olives: one bit each for won, no miss, the dare; oil is what was found elsewhere */
const bits=n=>(n&1)+(n>>1&1)+(n>>2&1),olives=D=>{let n=D.oil-D.spent;for(const k in D.ol)n+=bits(D.ol[k]);for(const k in D.crowd)n+=CROWD.filter(x=>D.crowd[k]>=x).length;return Math.max(0,n)},room=D=>D.pocket?3:2;
const buy=(D,id)=>{if(id==='pocket'){if(D.pocket||olives(D)<POCKET)return false;D.pocket=1;D.spent+=POCKET;return true}if(CLAYS.some(c=>c.id===id)){if(D.clays.includes(id)||olives(D)<PAINT)return false;D.clays.push(id);D.clay=id;D.spent+=PAINT;return true}if(D.selves.includes(id)){if(D.gifts.includes(id)||olives(D)<GIFT)return false;D.gifts.push(id);D.spent+=GIFT;return true}if(!D.ideas.includes(id)||D.deep.includes(id)||olives(D)<DEEP)return false;D.deep.push(id);D.spent+=DEEP;return true};
const nextOf=D=>{for(let i=0;i<DEB.length;i++)if(!D.won.includes(i))return i;return -1};
const pieces=D=>DEB.filter((d,i)=>d.w==='p'&&D.won.includes(i)).length+(D.end?1:0);
const walkers=h=>WALK.filter(w=>w.hall<=h).map(w=>w.id);
const optsFor=(D,i)=>({self:D.self,ideas:[...D.use],deep:[...D.deep],gf:D.gifts.includes(D.self),walk:i>2?walkers(DEB[i].h):[],help:Math.min(4,D.help),lv:i,first:D.n===0,owl:D.owl>=2});
const symFor=(D,seed,tw)=>{const s={q:seed},left=TWIST.filter(t=>!D.tw[t.id]),ids=FOLK.map(f=>f.id),n=3+(D.sym>3?1:0),f=[];while(f.length<n){const x=pickOf(s,ids);if(!f.includes(x))f.push(x)}const t=tw||pickOf(s,left.length?left:TWIST).id;return{d:{h:t==='dark'?4+Math.floor(rnd(s)*3):Math.floor(rnd(s)*7),f},o:{tw:t,self:D.self,ideas:[...D.use],deep:[...D.deep],gf:D.gifts.includes(D.self),walk:walkers(7),lv:Math.min(60,20+D.sym*3),owl:D.owl>=2,more:D.sym>9?1:0}}};
/* ideas that were won and not chosen yet: the next two to choose from, or nothing */
const owedTo=D=>{const l=IDEAS.filter(x=>!D.ideas.includes(x.id)).slice(0,2).map(x=>x.id);return l.length&&D.won.filter(i=>DEB[i].w==='i').length>D.ideas.length?l:null};
/* what is brought home. Returns what is new */
const award=(D,s,i)=>{const out=[];D.n++;D.hairs+=s.hairs;if(s.best>D.rally){if(D.rally>0&&!s.wall)out.push({k:'rally',n:s.best});D.rally=Math.max(D.rally,s.wall?0:s.best)}
 if(s.wall){if(s.best>D.wall){D.wall=s.best;out.push({k:'wall',n:s.best})}return out}
 D.oil+=Math.max(0,s.c.olive-(s.bank||0));s.bank=s.c.olive;if(s.c.olive)out.push({k:'oil',n:s.c.olive});D.owl=s.hadOwl?0:D.owl+1;for(const p of s.p.slice(1)){if(!D.met[p.id]){D.met[p.id]=1}if(p.eyes<=0&&!D.sleep[p.id]){D.sleep[p.id]=1;out.push({k:'tip',id:p.id})}}
 if(i===-5){const was=s.rec===undefined?D.crowd[s.h]||0:s.rec;D.midc=null;out.push({k:'crowd',n:s.down,was});if(s.down>was)D.crowd[s.h]=Math.max(D.crowd[s.h]||0,s.down);return out}
  if(!s.win){if(i>=0)D.help=Math.min(4,D.help+1);if(i===-2)D.sym=Math.max(0,D.sym-2);return out}
 D.wins++;if(i===-4){const id=s.p[1].id;if(!D.duel[id]){D.duel[id]=1;D.oil++;out.push({k:'duel',id})}return out}
 if(i===-2){const nw=s.tw&&!D.tw[s.tw];if(nw)D.tw[s.tw]=1;D.oil+=nw?3:1;out.push({k:'symol',n:nw?3:1});D.sym++;if(D.sym>D.symBest){D.symBest=D.sym;out.push({k:'sym',n:D.sym})}return out}
 if(i<0)return out;{const was=D.ol[i]||0,got=1|(s.misses?0:2)|(dared(s,i)?4:0);D.ol[i]=was|got;out.push({k:'olives',was,got})}if(D.won.includes(i))return out;D.help=0;D.won.push(i);const w=DEB[i].w;
 if(w==='i'){D.offer=D.offer||owedTo(D);if(D.offer)out.push({k:'offer',ids:D.offer})}
 else if(w==='p')out.push({k:'piece',n:pieces(D)-1});else if(w!=='end'){D.selves.push(w);out.push({k:'self',id:w})}return out};
const takeIdea=(D,id)=>{if(D.offer&&D.offer.includes(id)&&!D.ideas.includes(id)){D.ideas.push(id);D.offer=owedTo(D);if(D.use.length<room(D))D.use.push(id);return true}return false};
/* a debate that was left half-way: who has how many eyes left, and what was done so far. It goes on with a new yawn */
const keepMid=(s,i)=>({i,e:s.p.map(p=>p.eyes),m:s.p[0].max,l:s.leaf,f:s.free,x:s.misses,b:s.best,h:s.hairs,t:Math.round(s.t),c:{...s.c},d:s.fell,w:s.owl||0,o:s.hadOwl?1:0,lf:s.fav?s.p[s.fav].lf:0,...(i<0?{tw:s.tw,rec:s.rec||0,lv:s.lv,hall:s.h,ids:s.p.slice(1).map(p=>p.id),mx:s.p.map(p=>p.max),n:s.down,fv:s.fav||0,sa:s.starAt||0,bk:s.bank||0}:{})});
const midOf=(o,D)=>{if(!o||typeof o!=='object')return null;const S=o.i===-2,C=o.i===-5||S,N=S&&Array.isArray(o.ids)&&o.ids.length===4?4:3;if(C?!Number.isInteger(o.hall)||!HALLS[o.hall]||(S?!D.end||!TWIST.some(t=>t.id===o.tw):!crowdOpen(D,o.hall))||!Array.isArray(o.ids)||o.ids.length!==N||new Set(o.ids).size!==N||!o.ids.every(x=>F[x]&&x!=='wall'):!Number.isInteger(o.i)||!DEB[o.i]||!(D.won.includes(o.i)||o.i===nextOf(D)))return null;if(!Array.isArray(o.e)||o.e.length!==(C?N+1:DEB[o.i].f.length+1)||!o.e.every(x=>Number.isInteger(x)&&x>=0&&x<10)||o.e[0]<1||o.i!==-5&&!o.e.slice(1).some(x=>x>0))return null;const n=(x,m)=>Number.isFinite(x)?clamp(Math.floor(x),0,m):0,c={};for(const k of['back','great','pass','bent','soft','sharp','line','olive'])c[k]=n(o.c&&o.c[k],99);return{i:o.i,e:[...o.e],m:Math.max(o.e[0],n(o.m,9)),l:n(o.l,LEAVES),f:n(o.f,9),x:n(o.x,99),b:n(o.b,999),h:n(o.h,999),t:n(o.t,9999),c,d:F[o.d]?o.d:'',w:o.e[n(o.w,4)]>0?n(o.w,4):0,o:o.o?1:0,lf:n(o.lf,CROWN-1),...(C?{tw:S?o.tw:'',rec:n(o.rec,999),lv:n(o.lv,60),hall:o.hall,ids:[...o.ids],mx:o.e.map((x,j)=>Math.max(x,1,n(Array.isArray(o.mx)?o.mx[j]:1,9))),n:n(o.n,999),fv:n(o.fv,N),sa:n(o.sa,999),bk:Math.min(c.olive,n(o.bk,99))}:{})}};
const putMid=(s,m)=>{if(m.ids){m.ids.forEach((id,j)=>{s.p[j+1].id=id});m.mx.forEach((x,j)=>{s.p[j].max=x});s.down=m.n;s.fav=m.fv;s.starAt=m.sa;s.bank=m.bk}s.owl=m.w;s.hadOwl=m.o;if(s.fav)s.p[s.fav].lf=m.lf;s.p.forEach((p,i)=>{p.eyes=Math.min(m.e[i],i?p.max:9)});s.p[0].max=m.m;s.leaf=m.l;s.free=m.f;s.misses=m.x;s.best=m.b;s.hairs=m.h;s.t=m.t;s.c=m.c;s.fell=m.d;s.was=1;if(!awake(s,s.serve))s.serve=others(s,0)[0]||0;fixAim(s)};
/* mend a save that is old or damaged */
const mend=o=>{const D=fresh();if(!o||typeof o!=='object'||o.v!==1)return D;const list=(a,ok)=>Array.isArray(a)?[...new Set(a)].filter(ok):[],num=(x,m=1e6)=>Number.isFinite(x)?clamp(Math.floor(x),0,m):0,idea=x=>IDEAS.some(i=>i.id===x),self=x=>SELVES.some(i=>i.id===x);
 D.won=list(o.won,x=>Number.isInteger(x)&&x>=0&&x<DEB.length);D.ideas=list(o.ideas,idea);D.pocket=o.pocket?1:0;D.use=list(o.use,x=>D.ideas.includes(x)).slice(0,room(D));D.deep=list(o.deep,x=>D.ideas.includes(x));D.selves=list(['new',...(Array.isArray(o.selves)?o.selves:[])],self);for(const i of D.won){const w=DEB[i].w;if(self(w)&&!D.selves.includes(w))D.selves.push(w)}D.self=D.selves.includes(o.self)?o.self:'new';
 for(const k of['met','sleep','duel'])if(o[k]&&typeof o[k]==='object')for(const f of FOLK)if(o[k][f.id])D[k][f.id]=1;if(o.seen&&typeof o.seen==='object')for(const k of['slide','hold','book','great','pass'])if(o.seen[k])D.seen[k]=1;
 if(o.pas&&typeof o.pas==='object')for(const w of WALK)if(o.pas[w.id])D.pas[w.id]=1;for(const i of D.won)D.ol[i]=1|(o.ol&&typeof o.ol==='object'&&Number.isInteger(o.ol[i])?o.ol[i]&6:0);
  for(const k of['oil','spent','help','owl','sym','symBest','wall','rally','hairs','n','wins'])D[k]=num(o[k]);D.help=Math.min(4,D.help);D.end=o.end&&D.won.includes(DEB.length-1)?1:0;D.mute=o.mute===true;
 D.gifts=list(o.gifts,x=>D.selves.includes(x));if(o.crowd&&typeof o.crowd==='object')for(let h=0;h<7;h++){const n=num(o.crowd[h],999);if(n)D.crowd[h]=n}D.mid=midOf(o.mid,D);if(D.mid&&D.mid.i<0)D.mid=null;if(o.mids&&typeof o.mids==='object')for(let i=0;i<DEB.length;i++){const m=midOf(o.mids[i],D);if(m&&m.i===i&&!(D.mid&&D.mid.i===i))D.mids[i]=m}D.ev=midOf(o.ev,D);if(D.ev&&D.ev.i!==-2)D.ev=null;D.midc=midOf(o.midc,D);if(D.midc&&D.midc.i!==-5)D.midc=null;D.on=o.on==='c'||o.on==='s'?o.on:'';if(o.tw&&typeof o.tw==='object')for(const t of TWIST)if(o.tw[t.id])D.tw[t.id]=1;D.clays=list(['clay',...(Array.isArray(o.clays)?o.clays:[])],x=>CLAYS.some(c=>c.id===x));D.clay=D.clays.includes(o.clay)?o.clay:'clay';D.offer=owedTo(D);if(D.won.length&&!D.n)D.n=D.won.length;return D};
/* END SIM */

/* ---------- drawing: helpers */
const $=id=>document.getElementById(id),TAU=Math.PI*2,CLAY='#de7f3a',CLAY2='#c9692a',GLOSS='#17100d',RED='#8c2f1c',WHITE='#fffaf0';
let g=null;const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},out3=x=>1-(1-clamp(x,0,1))**3;
const P=(...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;)if(a[i]==='q'){g.quadraticCurveTo(a[i+1],a[i+2],a[i+3],a[i+4]);i+=5}else if(a[i]==='c'){g.bezierCurveTo(a[i+1],a[i+2],a[i+3],a[i+4],a[i+5],a[i+6]);i+=7}else{g.lineTo(a[i],a[i+1]);i+=2}};
const Fi=c=>{g.fillStyle=c;g.fill()},L=(w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke()},E=(x,y,a,b=a,r=0,s=0,e=TAU)=>{g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,s,e)};
const AT=(x,y,k,r,fn)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(k!==1)g.scale(k,k);fn();g.restore()};
const bake=(w,h,fn,z)=>{const c=document.createElement('canvas'),o=g;c.width=Math.max(1,Math.ceil(w*z));c.height=Math.max(1,Math.ceil(h*z));g=c.getContext('2d');g.scale(z,z);g.lineCap=g.lineJoin='round';fn();g=o;return c};
/* two ways of painting a pot: dark people on clay, or clay people on black */
const DARK={ink:GLOSS,cut:'#f3a263',acc:RED,bg:CLAY,deep:'#a24a18',far:'rgba(112,44,10,.30)',num:'rgba(112,44,10,.34)',out:GLOSS,let:'#e58d49'},LIGHT={ink:'#e58d49',cut:'#1a100c',acc:'#a8401f',bg:'#1b120e',deep:'#3a2115',far:'rgba(229,141,73,.17)',num:'rgba(229,141,73,.25)',out:'#0d0806',let:'#e58d49'};
let Q=DARK;const POT=[DARK,{...DARK,bg:'#d8743a',cut:'#f09c62'},{...DARK,bg:'#e39045',cut:'#f8b472'},{...DARK,bg:'#da7c44',acc:'#6d2231'},LIGHT,{...LIGHT,bg:'#2a1710',ink:'#dd7c43',cut:'#24130d',acc:'#8f3a22'},{...LIGHT,bg:'#1d0f12',acc:'#8a2a33',ink:'#eb9a52'}];
/* letters scratched in straight lines */
const GL={A:'062046 1434',B:'0600304233 0333444536 3606',C:'4130100105163645',D:'06002042442606',E:'40000646 0333',F:'400006 0333',G:'41301001051636454323',H:'0006 4046 0343',I:'2026',J:'4045361605',K:'0006 400346',L:'000646',M:'0600234046',N:'06004640',O:'100105163645413010',P:'06003041423303',Q:'100105163645413010 3447',R:'06003041423303 2346',S:'41301001024445361605',T:'0040 2026',U:'000516364540',V:'002640',W:'0016233640',X:'0046 4006',Y:'002340 2326',Z:'00400646',0:'100105163645413010',1:'112026 1636',2:'01103041420646',3:'0040234445361605',4:'36300444',5:'400003334445361605',6:'300105163645443304',7:'004016',8:'10010244453616050442413010',9:'431302011030414536','.':'2526',',':'2517','\'':'2021','-':'1333','?':'011030413224 2526',':':'2122 2526','!':'2024 2526'};
const stroke1=ch=>{const q=GL[ch];if(!q)return;g.beginPath();for(const s of q.split(' '))for(let i=0;i<s.length;i+=2){const x=+s[i]-2,y=+s[i+1]-3;i?g.lineTo(x,y):g.moveTo(x,y)}};
const inkText=(t,x,y,h,col,o={})=>{t=String(t).toUpperCase();const k=h/6,a=(o.gap||5.6)*k,w=(t.length-1)*a;let x0=o.left?x+2*k:x-w/2;g.save();g.lineCap='round';g.lineJoin='round';for(const ch of t){if(ch!==' '){g.save();g.translate(x0,y);g.scale(k,k);stroke1(ch);g.restore();if(o.edge)L(h*.13+o.edge*2,o.edgeCol||GLOSS);L(o.w||h*.15,col)}x0+=a}g.restore();return w+4*k};
/* an old painted eye: open for a pair still awake, shut for one that is gone */
const eye=(x,y,r,open,c1,c2)=>{if(open>.15){P(x-r,y,'q',x-r*.2,y-r*.95*open,x+r,y,'q',x-r*.2,y+r*.75*open,x-r,y);Fi(c1);g.save();g.clip();E(x-r*.05,y-r*.04,r*.42);Fi(c2);g.restore();P(x-r*1.05,y-r*.95*open,'q',x,y-r*1.55*open-1,x+r*1.05,y-r*.7*open);L(r*.2,c1)}else{P(x-r,y,'q',x,y+r*.6,x+r,y);L(r*.24,c1)}};
/* ---------- the people. Feet at 0,0, about 160 high, facing right */
const LOOK={me:{hair:'curl',beard:0,robe:1,prop:'',wreath:1},doz:{hair:'mess',beard:0,prop:'scroll',robe:0},even:{hair:'',beard:'long',prop:'staff',robe:0,tall:1},may:{hair:'curl',beard:'point',prop:'chin',robe:1},fig:{hair:'',beard:'round',prop:'fig',robe:1,fat:1},bark:{hair:'mess',beard:'wild',jar:1,prop:''},glib:{hair:'curl',beard:'point',prop:'mask',robe:2},hypo:{fem:1,hair:'bun',prop:'tri',robe:2},dit:{hair:'bowl',beard:'short',robe:1,prop:'point'},like:{hair:'bowl',beard:'short',robe:0,prop:'point'},halv:{fem:1,hair:'tail',prop:'',robe:1,tall:1},iam:{fem:1,hair:'bun',prop:'lyre',robe:0},loud:{helm:1,beard:'short',prop:'spear',robe:1,fat:.5},up:{hair:'long',beard:'long',prop:'star',robe:2},pul:{fem:1,hair:'bun',prop:'cup',robe:1},why:{hair:'curl',beard:0,small:1,robe:0,prop:''},vap:{fem:1,hair:'tail',veil:1,prop:'smoke',robe:2},ped:{stat:1,hair:'curl',beard:'round',prop:''},cop:{hair:'',beard:'point',prop:'tab',robe:0},wall:{wall:1}};
/* you look like who you are, always with a wreath, so nobody takes you for somebody else */
LOOK.nob=LOOK.me;const GUISE={new:'nob',cook:'fig',cyn:'bark',run:'dit',stoi:'even',poet:'iam',doc:'pul',star:'up',kid:'why',stat:'ped'},dress=id=>{LOOK.me=id==='new'?LOOK.nob:{...LOOK[GUISE[id]],wreath:1}};
/* those who only walk through */
Object.assign(LOOK,{w_olive:{hair:'mess',beard:'point',robe:0,prop:''},w_water:{fem:1,hair:'bun',robe:2,prop:''},w_flute:{fem:1,hair:'tail',robe:1,prop:''},w_laurel:{hair:'',beard:'long',robe:0,prop:''},w_news:{hair:'bowl',beard:0,robe:1,prop:''}});
const headAt=(id,p)=>{const c=LOOK[id],b=c.small?-92:c.tall?-137:c.stat?-118:-121;return b+(p&&p.sleep||0)*16};
const arm=(x0,y0,x1,y1,x2,y2)=>{P(x0,y0,'q',x1,y1,x2,y2);L(11,Q.cut);L(8,Q.ink);E(x2,y2,5.4);Fi(Q.ink);L(1.2,Q.cut)};
const head=(c,p)=>{const m=clamp(p.mouth||0,0,1),t=p.t||0,lid=clamp(p.lid||0,0,1),sk=Q.ink,cut=Q.cut;
 if(c.hair==='tail'){P(-14,-14,'c',-40,-14,-38,20,-26+Math.sin(t*2)*3,34,'c',-26,16,-22,8,-10,6);Fi(sk);L(1.4,cut)}
 if(c.hair==='bun'){E(-27,-4,11,10);Fi(sk);L(1.5,cut);P(-34,-5,'q',-27,-9,-20,-4);L(1.2,cut)}
 if(c.hair==='long'){P(-22,-8,'c',-34,10,-28,24,-30,40,-12,38,-6,14);Fi(sk);L(1.3,cut);for(let i=0;i<3;i++){P(-24+i*5,4,'q',-28+i*5,20,-26+i*6,36);L(1.1,cut)}}
 /* neck */P(-11,10,-12,34,10,34,6,12);Fi(sk);
 /* jaw turns as the mouth opens */
 g.save();g.translate(-7,8);g.rotate(m*.62);g.translate(7,-8);
 if(c.beard){const B=c.beard,b=B==='long'?50:B==='wild'?42:B==='round'?31:B==='point'?38:25;P(-13,3,'c',-15,b*.55,B==='round'?-10:-4,b,B==='point'||B==='long'?13:6,b,'c',B==='round'?20:18,b*.86,21,17,21,9,6,7);Fi(c.robe===1?Q.acc:sk);L(1.4,cut);for(let i=0;i<4;i++){P(-8+i*7,12+i%2*2,'q',-7+i*6,b*.5,-1+i*4,b*.82);L(1.1,cut)}P(8,9,'q',15,12,21,9);L(1.4,cut)}
 else{P(-13,3,'q',-9,19,7,22,'q',15,23,16,17,'q',21,13,20,9,6,8);Fi(sk)}
 g.restore();
 if(m>.05){P(4,7,21,6,19.5,9+m*13,6,10+m*9);Fi(p.fill||(Q===DARK||Q.cut!=='#1a100c'&&Q.ink===GLOSS?'#f3a263':'#2a0f0a'));}
 /* skull, brow, nose, upper lip */
 P(-20,8,'c',-29,-16,-10,-32,6,-26,'c',14,-23,17,-18,18,-11,30,2,'q',30,5,22,4,22,7,6,9,-8,16);g.closePath();Fi(sk);
 P(-6,1,'q',-10,-3,-12,2,'q',-11,8,-6,7);L(1.4,cut);
 if(c.fem){E(-8,13,3);L(1.4,cut)}
 /* hair */
 if(c.hair==='curl'){for(let i=0;i<7;i++){const a=-2.95+i*.36;E(Math.cos(a)*20-1,Math.sin(a)*20-7,6.2);Fi(sk);L(1.3,cut)}}
 else if(c.hair==='mess'){P(-21,6,-31,2,-24,-5,-33,-14,-22,-16,-24,-29,-11,-25,-6,-36,2,-26,13,-32,13,-21,'q',4,-17,-3,-18,'q',-12,-14,-13,0);g.closePath();Fi(sk);L(1.3,cut)}
 else if(c.hair==='bowl'){P(-22,9,'c',-32,-18,-10,-36,8,-28,'q',17,-24,17,-15,-9,-14,-12,8);g.closePath();Fi(sk);L(1.4,cut);for(let i=0;i<4;i++){P(-17+i*7,-27+Math.abs(i-1.500)*3,-13+i*6,-15);L(1,cut)}}
 else if(c.hair==='bun'||c.hair==='tail'){P(17,-15,'q',6,-20,-2,-14,'q',-12,-6,-15,3);L(1.5,cut);P(-22,-10,'q',-6,-26,14,-20);L(3.4,Q.acc);L(.8,cut)}
 else if(c.hair==='long'){P(17,-15,'q',4,-18,-6,-10,'q',-12,-2,-13,8);L(1.5,cut)}
 else if(!c.helm){P(-18,-1,'q',-23,3,-19,10);L(4,Q.acc)}
 if(c.helm){P(-23,12,'c',-31,-16,-10,-36,7,-29,'c',19,-25,19,-14,21,-6,12,-8,6,-9,-2,-3,-4,14);g.closePath();Fi(sk);L(1.8,cut);P(-30,4,'c',-44,-36,-2,-58,17,-39,'c',4,-42,-14,-34,-22,-12);g.closePath();Fi(Q.acc);L(1.4,cut);for(let i=0;i<6;i++){const a=2.9+i*.36;P(-6+Math.cos(a)*22,-8+Math.sin(a)*24,-6+Math.cos(a)*32,-10+Math.sin(a)*34);L(1.1,cut)}}
 if(c.wreath)for(let i=0;i<7;i++){const a=-3.05+i*.4;AT(Math.cos(a)*24-1,Math.sin(a)*21-8,1,a+1.2,()=>{P(-6,0,'q',0,-5,7,0,'q',0,5,-6,0);Fi(Q.acc);L(1,cut)})}
 if(c.veil){P(18,-18,'c',10,-40,-34,-38,-34,0,'c',-34,26,-40,40,-36,56,-16,52,'c',-20,26,-16,4,-10,-8,'q',4,-18,18,-18);g.closePath();Fi(Q.acc);L(1.4,cut)}
 /* the eye */
 const op=1-lid,look=p.look||0;P(1,-5,'q',9,-5-12*op,19,-5,'q',9,-5+7*op,1,-5);if(op>.12){Fi(cut);g.save();g.clip();E(10+look*3,-6+(p.up||0)*-3,4.1);Fi(sk);g.restore();L(1.4,cut)}else L(2,cut);
 P(0,-13+lid*4-(p.wide||0)*4,'q',9,-19+lid*5-(p.wide||0)*5+(p.cross||0)*3,19,-12+lid*4+(p.cross||0)*4);L(2,cut);
 if(p.tire>2.5&&op>.12){P(4,2,'q',9,5,15,2);L(1.2,cut)}};
const body=(c,p)=>{const f=c.fat?c.fat*13:0,sk=Q.ink,cut=Q.cut,t=p.t||0,b=Math.sin(t*1.7)*1.2;
 /* feet */P(-14,-5,-15,0,2,0,'q',2,-4,-5,-6);Fi(sk);P(6,-5,5,0,26,0,'q',25,-5,14,-7);Fi(sk);
 const sh=c.robe===1?Q.acc:sk;P(-16,-97,'c',-34-f,-80+b,-27-f,-30,-24-f*.4,-6,21+f*.5,-6,'c',26+f*1.5,-34,28+f*1.7,-68+b,15,-98);g.closePath();Fi(sk);L(1.2,cut);
 P(14,-97,'c',-2,-70,-20,-54,-28-f,-46,-26-f*.6,-16,'c',-4,-20,14+f,-34,23+f*1.4,-54,'q',25+f,-80,14,-97);g.closePath();Fi(sh);L(1.5,cut);
 for(let i=0;i<4;i++){P(12-i*2+f*.4,-86+i*13,'q',-2-i*3,-62+i*11,-24-f*.9+i*2,-42+i*7);L(1.2,cut)}
 for(let i=0;i<5;i++){P(-17+i*8.5,-14-Math.min(2,i)*-1-i*3,-18+i*8.7,-10);L(1.1,cut)}
 P(-24-f*.4,-10,21+f*.5,-10);L(1.6,cut);if(c.robe===2)for(let i=0;i<9;i++){E(-10+(i%3)*11-(i/3|0)*3,-76+(i/3|0)*15+(i%3)*-3,1.7);Fi(cut)}};
const prop=(c,p)=>{const w=p.wave||0,t=p.t||0,cut=Q.cut,sk=Q.ink,hx=24-w*6,hy=-66-w*34;
 if(c.prop==='staff'){P(31,2,29,-112);L(4.5,sk);L(1,cut);arm(4,-86,20,-60,29,-74-w*8);return}
 if(c.prop==='spear'){P(33,2,31,-146);L(4,sk);L(1,cut);P(31,-168,25,-146,37,-146);g.closePath();Fi(sk);L(1.2,cut);arm(4,-86,22,-62,31,-76-w*8);AT(-17,-54,1,0,()=>{E(0,0,24);Fi(sk);L(2,cut);E(0,0,18);L(1.2,cut);eye(1,1,11,1,cut,sk)});return}
 if(c.prop==='chin'){arm(2,-84,28,-62,18,-101-w*10);return}
 if(c.prop==='lyre'){P(20,-46,'c',8,-66,14,-84,14,-96);L(3.6,Q.acc);P(38,-46,'c',50,-66,43,-84,43,-96);L(3.6,Q.acc);P(11,-92,46,-92);L(3,sk);L(.8,cut);E(29,-46,14,8);Fi(sk);L(1.4,cut);for(let i=0;i<4;i++){P(22+i*4.600,-90,23+i*4,-50);L(1,cut)}arm(0,-84,10,-50,25,-62-w*8);return}
 if(c.prop==='star'){arm(2,-86,22,-88,27,-116-w*12);AT(31,-131-w*12,1,t*.4,()=>{for(let i=0;i<8;i++){const a=i*TAU/8;P(0,0,Math.cos(a)*(i%2?6:11),Math.sin(a)*(i%2?6:11));L(2.2,sk)}});return}
 arm(2,-86,20,-58-w*20,hx,hy);
 AT(hx+4,hy-3,1,-w*.4,()=>{if(c.prop==='scroll'){P(-3,-13,11,-11,9,15,-5,13);g.closePath();Fi(cut);L(1.6,sk);for(let i=0;i<4;i++){P(0,-7+i*5,7,-6+i*5);L(1.2,sk)}}
  else if(c.prop==='fig'){if(!p.chew){P(3,-10,'c',-9,0,-8,11,3,11,'c',14,11,15,0,3,-10,5,-14);Fi(Q.acc);L(1.4,cut)}}
  else if(c.prop==='mask'){P(-3,-14,'q',12,-18,16,-10,'q',18,12,6,16,'q',-6,10,-3,-14);Fi(cut);L(1.6,sk);E(3,-4,2.4);Fi(sk);E(11,-4,2.4);Fi(sk);P(2,5,'q',7,12,12,4);L(1.8,sk)}
  else if(c.prop==='tri'){P(-6,14,18,14,18,-14);g.closePath();L(3.4,sk);L(1.2,cut)}
  else if(c.prop==='cup'){P(-6,-4,16,-4,'q',14,6,5,7,'q',-4,6,-6,-4);Fi(sk);L(1.4,cut);P(5,7,5,12,0,13,10,13);L(2,sk)}
  else if(c.prop==='tab'){P(-3,-14,14,-12,12,12,-5,10);g.closePath();Fi(Q.acc);L(1.6,cut);for(let i=0;i<3;i++){P(1,-7+i*6,9,-6+i*6);L(1.2,cut)}}
  else if(c.prop==='smoke')for(let i=0;i<3;i++){const y=-6-((t*9+i*11)%33);g.globalAlpha=.7+y/50;P(2,y,'q',10,y-5,3,y-10);L(2,sk);g.globalAlpha=1}
  else if(c.prop==='point'){P(0,0,13,-3);L(4,sk)}})};
/* p: lean, nod, lid, mouth, wide, wave, sleep (0..1), t */
const fig=(id,x,y,k,dir,p)=>{const c=LOOK[id],s=p.sleep||0;g.save();g.translate(x,y);g.scale(dir*k,k*(p.sq||1));g.lineCap=g.lineJoin='round';
 if(c.wall){for(let r=0;r<6;r++)for(let i=0;i<4;i++){const q=(r%2)*17;P(-66+i*34+q-9,-24*r-1,-34+i*34+q-9,-24*r-1,-34+i*34+q-9,-24*r-23,-66+i*34+q-9,-24*r-23);g.closePath();Fi(r===2&&i===1?Q.acc:Q.ink);L(1.4,Q.cut)}g.restore();return}
 if(c.stat){P(-30,0,-30,-10,-24,-10,-24,-66,-32,-68,-32,-76,32,-76,32,-68,24,-66,24,-10,30,-10,30,0);g.closePath();Fi(Q.ink);L(1.5,Q.cut);for(let i=0;i<5;i++){P(-16+i*8,-15,-16+i*8,-61);L(1.2,Q.cut)}g.translate(0,-76);P(-24,0,'c',-26,-16,-16,-20,-11,-22,8,-22,'c',18,-20,24,-14,22,0);g.closePath();Fi(Q.ink);L(1.3,Q.cut);AT(0,-42+s*8,1.02,(p.nod||0)*.5+s*.5,()=>head(c,{...p,wide:0}));for(let i=0;i<(p.cr||0);i++){P(-8+i*10,-70,-2+i*8,-56,-9+i*10,-46,0+i*7,-30,-6+i*9,-14);L(2,Q.cut)}g.restore();return}
 if(c.small)g.scale(.74,.74);if(c.tall)g.scale(1,1.08);g.rotate((p.lean||0)-s*.05);
 if(c.jar){AT(5,-104+s*22,1,(p.nod||0)+s*.7,()=>head(c,p));P(-22,-86,'q',4,-92,30,-86,24,-78,'c',48,-62,42,-20,20,0,-14,0,'c',-38,-20,-42,-62,-17,-78);g.closePath();Fi(Q.ink);L(1.7,Q.cut);P(-31,-54,36,-54);L(1.6,Q.cut);P(-32,-34,36,-34);L(1.6,Q.cut);for(let i=0;i<6;i++){const X=-27+i*10.600;P(X,-37,X,-50,X+8,-50,X+8,-41,X+4,-41);L(1.7,Q.cut)}if(!s){arm(18,-82,34,-88,34,-100-(p.wave||0)*12)}g.restore();return}
 g.scale(1,1-s*.1);body(c,p);AT(3+s*7,-121+s*3,1,(p.nod||0)+s*.85,()=>head(c,p));prop(c,{...p,wave:(p.wave||0)*(1-s)});g.restore()};
const face=(id,x,y,r,o={})=>{const c=LOOK[id];g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=o.bg||Q.bg;g.fill();g.save();g.clip();const k=r/44;g.scale(k,k);if(c.wall){fig('wall',0,60,.9,1,{})}else{P(-34,60,'q',-30,28,-2,26,'q',30,28,32,60);Fi(c.robe===1?Q.acc:Q.ink);L(1.5,Q.cut);if(c.jar){P(-60,60,-40,30,44,30,60,60);Fi(Q.ink);L(2,Q.cut)}AT(-1,0,1.08,0,()=>head(c,{t:0,lid:o.lid||0,mouth:o.mouth||0}))}g.restore();g.beginPath();g.arc(0,0,r-1,0,TAU);L(o.on?4:2.5,o.line||Q.ink);g.restore()};
const leafAt=(x,y,k,a,c)=>AT(x,y,k,a,()=>{P(-7,0,'q',0,-6,8,0,'q',0,6,-7,0);Fi(c||Q.acc);L(1,Q.cut)});
const olive=(x,y,r,on,c=GLOSS,hole='#e58d49')=>AT(x,y,r/10,-.35,()=>{E(0,0,7.4,10);if(on){Fi(c);E(0,-4.6,2.1);Fi(hole)}else{g.globalAlpha=.5;L(2,c);g.globalAlpha=1}P(0,-10,'q',2,-15,7,-16);g.globalAlpha=on?1:.5;L(2,c);g.globalAlpha=1});
/* feet at 0,0, facing right. n: 0 walking, 1 after the yawn */
const walker=(id,x,y,k,dir,t,n)=>{const sk=()=>Q.ink,cut=Q.cut;AT(x,y,k,0,()=>{g.scale(dir,1);
 if(id==='goat'){const a=n?-.35:Math.sin(t*9)*.05;AT(0,0,1,a,()=>{for(const[i,l]of[[-30,0],[-22,1.6],[22,3.1],[30,4.7]]){const q=n?0:Math.sin(t*9+l)*8;P(i,-34,i+q*.5,-16,i+q+(n&&i<0?-26:0),n&&i<0?-20:0);L(6,Q.ink)}P(-38,-60,'c',-20,-70,16,-66,36,-62,'c',44,-44,34,-30,22,-28,'c',4,-22,-20,-24,-34,-30,'c',-44,-40,-44,-52,-38,-60);Fi(Q.ink);L(1.4,cut);P(-40,-56,'q',-50,-66,-47,-72);L(5,Q.ink);AT(40,-66,1,Math.sin(t*4.5)*.08,()=>{P(-10,6,'c',-6,-18,8,-24,16,-16,'q',32,-6,27,2,'q',16,6,10,2,'q',6,14,-4,16);g.closePath();Fi(Q.ink);L(1.3,cut);P(6,-17,'c',0,-44,-22,-44,-26,-24);L(5,Q.acc);L(1,cut);P(20,3,'q',20,16,14,22);L(4,Q.ink);E(13,-9,2.6);Fi(cut)});for(let i=0;i<5;i++){P(-26+i*11,-40,-22+i*11,-46);L(1.4,cut)}});return}
 if(id==='tort'){for(const[i,l]of[[-22,0],[18,2]]){P(i,-10,i+Math.sin(t*3+l)*4,0);L(9,Q.ink)}const o=n?-12:0;P(24+o,-16,'q',36+o,-20,42+o,-30,'q',54+o,-34,55+o,-24,'q',50+o,-12,26+o,-8);Fi(Q.ink);L(1.3,cut);E(48+o,-26,1.8);Fi(cut);P(-36,-8,'c',-38,-50,30,-54,32,-8);g.closePath();Fi(Q.acc);L(2,cut);P(-22,-9,-14,-32,8,-34,20,-9);L(1.6,cut);P(-14,-32,-22,-40);L(1.4,cut);P(8,-34,14,-42);L(1.4,cut);return}
 const b=n?0:Math.abs(Math.sin(t*(id==='news'?11:6)))*-4;g.translate(0,b);g.rotate(id==='news'&&!n?.16:0);
 fig('w_'+id,0,0,1,1,{t,lid:n?.9:0,mouth:n?.8*Math.sin(Math.min(1,t/1.2)*Math.PI):0,nod:n?-.4:0});
 const A=(...a)=>arm(...a);
 if(id==='olive'){A(2,-86,16,-62,30,-64);P(14,-66,50,-66,'q',48,-44,32,-44,'q',16,-44,14,-66);Fi(Q.acc);L(1.6,cut);for(let i=0;i<4;i++)olive(20+i*8,-69-(i%2)*5,6,1,Q.ink,cut)}
 else if(id==='water'){A(2,-86,26,-100,20,-142);AT(2,-150,1,n?.5:0,()=>{P(-7,-34,7,-34,'c',5,-26,20,-26,18,-10,'q',14,4,5,8,-5,8,'q',-14,4,-18,-10,'c',-20,-26,-5,-26,-7,-34);Fi(Q.acc);L(1.7,cut);P(-16,-14,16,-14);L(1.6,cut)})}
 else if(id==='flute'){A(2,-86,22,-74,26,-98);P(17,-110,54,-92);L(3.4,Q.ink);L(.9,cut);P(17,-109,52,-82);L(3.4,Q.ink);L(.9,cut);if(!n)for(let i=0;i<2;i++){const q=(t*.7+i*.5)%1;g.globalAlpha=1-q;E(58+q*26,-96-q*40+Math.sin(q*9)*5,4,3,-.4);Fi(Q.ink);P(61+q*26,-97-q*40+Math.sin(q*9)*5,61+q*26,-112-q*40+Math.sin(q*9)*5);L(1.8,Q.ink);g.globalAlpha=1}}
 else if(id==='laurel'){A(2,-86,18,-62,28,-72);P(24,-44,34,-150);L(3,Q.ink);for(let i=0;i<6;i++){leafAt(33-i*.6-9,-142+i*13,1.15,-.9-.6);leafAt(34-i*.6+9,-142+i*13,1.15,-.9)}}
 else if(id==='news'){A(2,-86,24,-82,36,-104);AT(40,-110,1,-.3,()=>{P(-5,-16,7,-16,7,12,-5,12);g.closePath();Fi(cut);L(1.8,Q.ink);for(let i=0;i<4;i++){P(-2,-10+i*5,4,-10+i*5);L(1.2,Q.ink)}})}
 })};
/* ---------- the yawn: the only white thing there is. How it looks says how it flies */
const yawnShape=(k,kind,t,o={})=>{const W=o.ghost?null:WHITE;g.save();g.scale(k,k);g.lineCap=g.lineJoin='round';const put=()=>{if(W){Fi(W);L(2,GLOSS)}else{L(5,GLOSS);L(3,WHITE)}};
 if(kind==='sharp'){P(20,0,'q',4,-10,-24,-7,-12,0,-24,7,'q',4,10,20,0);put();E(8,0,4,2.6);Fi(GLOSS)}
 else if(kind==='bent'){P(16,1,'c',17,-16,-8,-19,-13,-5,'c',-17,8,-1,15,4,6,'c',7,-1,-3,-5,-4,1);L(12,GLOSS);L(8.5,WHITE);P(-12,-3,'q',-24,2,-32,-7);L(8,GLOSS);L(4.8,WHITE)}
 else if(kind==='feint'){const a=[];for(let i=0;i<16;i++){const r=i%2?9:17+Math.sin(t*30+i*2)*2.5,q=i*TAU/16;a.push(Math.cos(q)*r,Math.sin(q)*r)}P(...a);g.closePath();put();E(3,0,4.6,5.600);Fi(GLOSS)}
 else{const f=kind==='soft'?1.12:1,h=kind==='half';P(17*f,0,'c',18*f,-15*f,-2,-19*f,-12,-10,'q',-19,-9,h?-40:-30,-2+Math.sin(t*9)*3,'q',-20,1,-13,8,'c',-3,18*f,18*f,15*f,17*f,0);put();const m=kind==='soft'?1.25:1;E(5,0,5*m,(7+Math.sin(t*6)*1)*m);Fi(W?GLOSS:'rgba(0,0,0,0)');if(h){E(-22,0,3.4);Fi(GLOSS)}}
 g.restore()};
/* ---------- the pot itself */
const LECTURE=['...and so to olives. An olive is round, but not all that is round is an olive. The moon, for example. I once met a man who disagreed. We shall come back to him.','Fourthly, chairs. What is a chair? You are sitting on one. Are you sure? Good. We shall come back to chairs.','If a goat is on a hill, and the hill is on an island, where is the goat? Do not answer. It is not that simple. It is never that simple with goats.','I said I would come back to the man who disagreed. He has left. This proves my point.','Let us now go through that again, slowly, for those at the back.','Here I must begin with my childhood. It was long.','There are three kinds of people. I have made a list of all of them.','Is water wet? My uncle thought so. More about my uncle after the break. There is no break.'];
const V={w:0,h:0};
const ringOf=(cx,cy,a,b)=>{const p=[],n=2.7;let l=0;for(let i=0;i<=360;i++){const q=-Math.PI/2+i/360*TAU,c=Math.cos(q),s=Math.sin(q),x=cx+Math.sign(c)*Math.abs(c)**(2/n)*a,y=cy+Math.sign(s)*Math.abs(s)**(2/n)*b;if(i)l+=Math.hypot(x-p[i-1][0],y-p[i-1][1]);p.push([x,y,l])}return{p,len:l}};
const onRing=(R,d)=>{d=((d%R.len)+R.len)%R.len;let a=0,b=R.p.length-1;while(b-a>1){const m=(a+b)>>1;if(R.p[m][2]<=d)a=m;else b=m}const p=R.p[a],q=R.p[b],t=(d-p[2])/(q[2]-p[2]||1);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t),Math.atan2(q[1]-p[1],q[0]-p[0])]};
const ringPath=R=>{g.beginPath();R.p.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
const meander=(R,z,col)=>{const n=Math.round(R.len/(z*1.5)),d=R.len/n;for(let i=0;i<n;i++){const[x,y,a]=onRing(R,i*d);AT(x,y,z/10,a,()=>{P(-7,5,-7,-5,5,-5,5,2,-2,2,-2,-1.5);L(1.9,col);P(-7,5,8,5);L(1.9,col)})}};
const palm=(x,y,k,r,col)=>AT(x,y,k,r,()=>{for(let i=-3;i<=3;i++)AT(0,0,1,i*.42,()=>{const l=40-Math.abs(i)*4;P(0,-8,'q',-7,-l*.7,0,-l,'q',7,-l*.7,0,-8);Fi(col)});E(0,-2,6);Fi(col);P(-4,4,'c',-20,12,-28,-4,-18,-8);L(3,col);P(4,4,'c',20,12,28,-4,18,-8);L(3,col)});
const column=(x,y0,y1,w,col,cut)=>{P(x-w*.8,y0,x+w*.8,y0,x+w*.8,y0+w*.28,x+w*.42,y0+w*.62,x+w*.5,y1-w*.2,x+w*.72,y1-w*.2,x+w*.72,y1,x-w*.72,y1,x-w*.72,y1-w*.2,x-w*.5,y1-w*.2,x-w*.42,y0+w*.62,x-w*.8,y0+w*.28);g.closePath();Fi(col);if(cut)for(let i=-1;i<=1;i++){P(x+i*w*.22,y0+w*.8,x+i*w*.26,y1-w*.4);L(w*.05,cut)}};
const waves=(x0,x1,y,z,col)=>{for(let x=x0;x<x1;x+=z*2){P(x-z,y,'q',x-z*.2,y,x+z*.1,y-z*.7,'q',x+z*.5,y-z*1.300,x+z*.9,y-z*.7,'q',x+z*.6,y-z*.8,x+z*.55,y-z*.4,'q',x+z*.6,y,x+z,y);Fi(col)}};
const decor=(h,b)=>{const f=Q.far,{l,r,t,gy,cx}=b,w=r-l,H=gy-t,z=Math.min(w,H*1.5);
 if(h===0){P(l+w*.1,t+H*.15,cx,t-H*.05,r-w*.1,t+H*.15);g.closePath();L(7,f);P(l+w*.07,t+H*.19,r-w*.07,t+H*.19);L(10,f);const n=w>700?6:4;for(let i=0;i<n;i++)column(l+w*(.13+.74*i/(n-1)),t+H*.23,gy,Math.min(z*.08,w/n*.3),f)}
 else if(h===1){const n=w>700?8:5;for(let i=0;i<n;i++)column(l+w*(.04+.92*i/(n-1)),t+H*.02,gy,Math.min(z*.1,w/n*.36),f)}
 else if(h===2){for(const s of[-1,1]){const x=cx+s*w*.26;P(x-z*.13,gy,x-z*.1,gy-H*.42,x+z*.1,gy-H*.42,x+z*.13,gy);Fi(f);P(x-z*.17,gy-H*.44,x+z*.17,gy-H*.48);L(9,f);for(let i=0;i<3;i++)palm(x+(i-1)*z*.13,gy-H*.62-(i%2)*18,.9,(i-1)*.3,f)}P(cx,t,cx,gy);L(12,f)}
 else if(h===3){P(cx,t+4,cx,gy);L(12,f);P(cx-w*.36,t+H*.12,'q',cx,t+H*.05,cx+w*.36,t+H*.12,'q',cx+w*.42,t+H*.36,cx+w*.33,t+H*.56,'q',cx,t+H*.5,cx-w*.33,t+H*.56,'q',cx-w*.42,t+H*.36,cx-w*.36,t+H*.12);Fi(f);for(let i=0;i<4;i++){P(cx-w*.3+i*w*.2,t+H*.1,cx-w*.28+i*w*.19,t+H*.54);L(3,f)}P(cx,t+4,l+10,gy);L(3,f);P(cx,t+4,r-10,gy);L(3,f)}
 else if(h===4){let q={q:77};for(let i=0;i<w*H/5200;i++){const x=l+rnd(q)*w,y=t+rnd(q)*H*.85,a=1.5+rnd(q)*3;if(rnd(q)<.25){for(let j=0;j<4;j++){const c=Math.cos(j*TAU/8)*a*2,s=Math.sin(j*TAU/8)*a*2;P(x-c,y-s,x+c,y+s);L(1.6,f)}}else{E(x,y,a*.6);Fi(f)}}E(r-w*.2,t+H*.2,z*.1);Fi(f);E(r-w*.2+z*.045,t+H*.18,z*.085);Fi(Q.bg)}
 else if(h===5){let q={q:12};for(let i=0;i<w/26;i++){const x=l+i*26+rnd(q)*12,d=H*(.1+rnd(q)*.32);P(x-13,t-10,'q',x-3,t+d*.4,x,t+d,'q',x+4,t+d*.4,x+15,t-10);Fi(f);const e=H*(.04+rnd(q)*.14);P(x-14,gy,'q',x-3,gy-e*.5,x,gy-e,'q',x+4,gy-e*.5,x+15,gy);Fi(f)}for(let i=1;i<4;i++){E(cx,t+H*.5,z*.13*i,z*.1*i);L(3,f)}}
 else{/* the back of whoever is giving the lecture */giant(cx,gy,H/190,f)}};
const giant=(x,y,k,col)=>AT(x,y,k,0,()=>{P(-78,0,'c',-92,-70,-70,-122,-34,-132,'c',-12,-138,12,-138,34,-132,'c',70,-122,92,-70,78,0);Fi(col);E(0,-158,27,30);Fi(col);for(let i=0;i<5;i++){P(-50+i*25,-8,'q',-44+i*22,-70,-22+i*11,-124);L(3,Q.bg)}P(-108,0,-104,-112,-92,-112,-90,0);Fi(col);P(108,0,104,-112,92,-112,90,0);Fi(col)});
/* the colours of a hall on the clay that was chosen */
const potOf=h=>{const c=CLAYS.find(c=>c.id===D.clay),B=POT[h];return!c||!c.bg?B:h<4?{...B,bg:c.bg,cut:c.cut}:{...B,ink:c.bg,far:c.bg+'2b',num:c.bg+'40'}};
const potBake=(h,big)=>bake(V.w,V.h,()=>{Q=potOf(h);const{w,h:H}=V;g.fillStyle=Q.out;g.fillRect(0,0,w,H);const lc='#d97a37';
 for(const[x,y,r]of[[0,0,2.36],[w,0,-2.36],[0,H,.78],[w,H,-.78]])if(y?H-V.eb<70:V.st>=40)palm(x+(x?-1:1)*V.m*.55,y+(y?-1:1)*V.m*.55,V.m/46,r,lc);
 if(H-V.eb>70)for(let x=(w/2)%64;x<w;x+=64)palm(x,H-14,.9,0,'#b05a24');
 ringPath(V.r1);L(V.z*1.5+4,'#0d0806');meander(V.r1,V.z,lc);
 ringPath(V.r3);Fi(Q.bg);g.save();g.clip();
 /* clay: worn, wiped and a little uneven */let q={q:5+h};for(let i=0;i<w*H/2600;i++){const x=rnd(q)*w,y=rnd(q)*H,a=rnd(q);g.globalAlpha=.05+a*.05;E(x,y,8+a*40,3+a*9,-.1);Fi(a>.5?Q.deep:Q.cut);}g.globalAlpha=.5;for(let i=0;i<w*H/9000;i++){E(rnd(q)*w,rnd(q)*H,.7+rnd(q)*.9);Fi(Q.deep)}g.globalAlpha=1;
 const b={l:V.l,r:V.rr,t:V.t0,gy:V.gy,cx:V.cx};decor(h,b);
 /* the strip under the ground line */g.fillStyle='#120b08';g.fillRect(0,V.gy,w,H);g.fillStyle=Q===DARK||h<4?Q.cut:Q.ink;g.fillRect(0,V.gy+3,w,2.2);
 if(h===3){waves(0,w,V.gy+V.ex-6,11,'#a8501f')}else if(V.ex>52)for(let x=V.cx%26;x<w;x+=26){P(x-9,V.gy+V.ex-6,'q',x-9,V.gy+V.ex-20,x,V.gy+V.ex-20,'q',x+9,V.gy+V.ex-20,x+9,V.gy+V.ex-6);L(2,'#a8501f')}
 if(h===1){for(const s of[-1,1]){const c=colAt(s);column(c.x,c.y-V.k*62,c.y+V.k*62,V.k*34,Q.ink,Q.cut)}}
 g.restore();ringPath(V.r3);L(2.5,lc)},V.R);
const colAt=s=>({x:V.cx+s*V.sx*.5,y:lerp(V.y1,V.y2,.52)-42*V.k});

/* ---------- sound: a lyre, a frame drum, a pipe for the yawn, and somebody who never stops talking */
let AC=null,out=null,nb=null,pipe=null,mute=false;
const wake=()=>{if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(_){return}out=AC.createGain();out.gain.value=mute?0:.8;const c=AC.createDynamicsCompressor();c.threshold.value=-14;out.connect(c);c.connect(AC.destination);nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const o=AC.createOscillator(),o2=AC.createOscillator(),n=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain();o.type='sine';o2.type='triangle';n.buffer=nb;n.loop=true;f.type='bandpass';f.Q.value=5;const ng=AC.createGain();ng.gain.value=.9;const og=AC.createGain();og.gain.value=.5;o.connect(og);o2.connect(og);og.connect(a);n.connect(f);f.connect(ng);ng.connect(a);a.gain.value=0;a.connect(out);o.start();o2.start();n.start();pipe={o,o2,f,a}}
 if(AC.state==='suspended'&&!asleep)AC.resume().catch(()=>{})};
const env=(v,a,d,t0)=>{const e=AC.createGain(),t=t0;e.gain.setValueAtTime(0.0001,t);e.gain.linearRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+d);e.connect(out);return e};
const tone=(f,v,d,o={})=>{if(!AC||mute)return;const t=AC.currentTime+(o.at||0),e=env(v,o.a||.004,d,t),q=AC.createOscillator();q.type=o.type||'triangle';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+(o.a||0)+d);q.connect(e);q.start(t);q.stop(t+d+(o.a||0)+.05)};
const noise=(f,v,d,o={})=>{if(!AC||mute)return;const t=AC.currentTime+(o.at||0),e=env(v,o.a||.002,d,t),n=AC.createBufferSource(),b=AC.createBiquadFilter();n.buffer=nb;n.loop=true;b.type=o.type||'bandpass';b.Q.value=o.q||1;b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);n.connect(b);b.connect(e);n.start(t,Math.random()*.5);n.stop(t+d+(o.a||0)+.1)};
const pluck=(f,v=.2,at=0)=>{tone(f,v,.5,{at});tone(f*2.005,v*.4,.22,{at,type:'sine'});noise(f*3,v*.3,.03,{at,q:3})};
const MODE=[0,1,3,5,7,8,10],note=i=>220*2**((MODE[((i%7)+7)%7]+12*Math.floor(i/7))/12);
/* a mouth: two bands of a buzzing tone */
const mouthS=(f,v,d,A,B,o={})=>{if(!AC||mute)return;const t=AC.currentTime+(o.at||0),q=AC.createOscillator();q.type='sawtooth';q.frequency.setValueAtTime(f,t);q.frequency.linearRampToValueAtTime(f*(o.end||.8),t+d);for(const[i,x]of[[0,A],[1,B]]){const b=AC.createBiquadFilter();b.type='bandpass';b.Q.value=7;b.frequency.setValueAtTime(x[0],t);b.frequency.linearRampToValueAtTime(x[1],t+d*.6);const e=env(v*(i?.6:1),o.a||.03,d,t);q.connect(b);b.connect(e)}q.start(t);q.stop(t+d+.2)};
const SND={hit:(n,q)=>{const i=Math.min(20,n);pluck(note(i),.24);if(q==='sharp'){pluck(note(i+4),.2,.03);pluck(note(i+7),.18,.06);noise(140,.5,.12,{type:'lowpass'});noise(5200,.1,.08)}else if(q==='soft'){tone(note(i)*.5,.12,.3,{to:note(i)*.45})}else noise(180,.4,.1,{type:'lowpass'})},
 foe:n=>{pluck(note(Math.min(20,n)-7),.13);noise(150,.22,.08,{type:'lowpass'})},go:k=>{if(k==='sharp')noise(1500,.13,.16,{to:4200,q:2});else if(k==='bent'){tone(500,.05,.25,{type:'sine',to:900})}else if(k==='feint'){for(let i=0;i<3;i++)noise(1800,.09,.04,{at:i*.05,q:4})}else noise(700,.08,.25,{to:1300,q:2})},
 yawn:(low)=>{const f=low?120:190;mouthS(f,.5,1.15,[380,850],[900,1300],{a:.22,end:.55})},snore:()=>{noise(300,.05,.5,{a:.3,q:3,to:220})},out:()=>{[4,3,1,0].forEach((n,i)=>pluck(note(n-3),.17,.2+i*.13))},
 win:()=>{[0,2,4,7,9,11,14].forEach((n,i)=>pluck(note(n),.2,i*.075));noise(3000,.06,.6,{at:.4,a:.2})},lose:()=>{[4,2,1,0].forEach((n,i)=>tone(note(n-7),.15,.5,{at:i*.2}))},tick:()=>pluck(note(9),.1),no:()=>tone(150,.12,.1),blink:()=>noise(900,.12,.06),pick:()=>pluck(note(4),.1),crack:()=>{noise(2400,.35,.09,{q:.7});noise(800,.3,.16,{at:.03})},owl:()=>{tone(520,.13,.18,{type:'sine',a:.04,to:470});tone(500,.13,.35,{type:'sine',a:.05,at:.25,to:440});[7,9,11].forEach((n,i)=>pluck(note(n),.15,.5+i*.08))},spin:()=>noise(260,.16,.7,{a:.25,to:500}),
 great:me=>{const f=me?150:105;mouthS(f,.7,.9,[420,900],[900,1400],{a:.1,end:.6});noise(200,.4,.5,{type:'lowpass',a:.05});noise(900,.2,.7,{to:3600,q:1.5,a:.1})},full:()=>{[0,4,7,11,14].forEach((n,i)=>pluck(note(n+7),.16,i*.055))},ten:n=>{const k=Math.min(4,n);for(let i=0;i<3+k;i++)pluck(note(7+k*2+[0,2,4,7,9,11,14][i]),.13,i*.06);noise(140,.5,.16,{type:'lowpass'});noise(140,.5,.16,{type:'lowpass',at:.14})},warn:()=>{for(let i=0;i<4;i++)noise(130,.55,.14,{type:'lowpass',at:i*.12});tone(110,.2,.5,{to:165})},stood:()=>{noise(110,.7,.3,{type:'lowpass'});[0,4,7,14].forEach((n,i)=>pluck(note(n+4),.2,i*.04))},step:()=>{noise(420,.1,.06);noise(420,.1,.06,{at:.2})},gift:id=>{if(id==='goat')mouthS(330,.5,.5,[700,760],[1700,1800],{end:.9});else if(id==='water'){for(let i=0;i<4;i++)tone(700+i*160,.1,.1,{type:'sine',at:i*.06,to:1100+i*160})}else if(id==='flute')[11,9,7,4].forEach((n,i)=>tone(note(n),.12,.32,{type:'sine',at:i*.16,a:.03}));[4,7,9].forEach((n,i)=>pluck(note(n+4),.14,.1+i*.07))},olive:i=>{pluck(note(7+i*2),.2,.25+i*.16)},
 word:()=>mouthS(150,.5,.3,[500,700],[1200,1500],{end:.9}),shut:()=>{noise(500,.3,.1);noise(220,.3,.2,{type:'lowpass'})}};
let sylT=0;const talk=(dt,v)=>{/* the lecture itself, very softly */sylT-=dt*v;if(sylT<0&&AC&&!mute){sylT=Math.random()<.16?.7:.17+Math.random()*.1;const a=350+Math.random()*350;mouthS(118+Math.random()*24,.045,.13,[a,a+80],[1000+Math.random()*700,1300],{a:.02,end:.92})}};
/* the pipe rises as the yawn comes, and is at its top when it is time */
const pipeAt=(x,near)=>{if(!pipe)return;const t=AC.currentTime,f=260*2**(x*1.6);pipe.o.frequency.setTargetAtTime(f,t,.012);pipe.o2.frequency.setTargetAtTime(f*1.005,t,.012);pipe.f.frequency.setTargetAtTime(f*2,t,.012);pipe.a.gain.setTargetAtTime(mute?0:near,t,.02)};

/* ---------- what is kept */
const KEY='whoever-yawns-first-1';let D=fresh();try{D=mend(JSON.parse(localStorage.getItem(KEY)))}catch(_){}
mute=D.mute;let asleep=false;const save=()=>{D.mute=mute;if(mode==='play'&&s&&s.ph!=='over'){if(cur<0&&cur!==-3&&s.c.olive>(s.bank||0)){D.oil+=s.c.olive-(s.bank||0);s.bank=s.c.olive}if(cur>=0){D.on='';if(s.was||s.passes||s.misses||s.p.some((p,i)=>i&&p.eyes<p.max)){if(D.mid&&D.mid.i!==cur)D.mids[D.mid.i]=D.mid;delete D.mids[cur];D.mid=keepMid(s,cur)}}if(cur===-2){D.on='s';D.ev=s.was||s.passes||s.misses||s.p.some((p,i)=>i&&p.eyes<p.max)?keepMid(s,cur):null}if(cur===-5){D.on='c';if(s.down>(D.crowd[s.h]||0))D.crowd[s.h]=s.down;if(s.down>s.from||s.misses||s.was)D.midc=keepMid(s,cur)}}try{localStorage.setItem(KEY,JSON.stringify(D))}catch(_){}};
const calmer=(()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(_){return false}})();
let s=null,cur=0,mode='play',now=0,held=false,ramp=1,gest=null,panel=null,fin=null,shake=0,ringD=0,lecN=0,beat=0;
const fx={f:[],par:[],idle:0,num:0,say:null,flash:0,hand:0,puff:[],owl:null,jump:0,names:0};
/* ---------- sizes. The whole window is the pot */
const main=$('c').getContext('2d'),cv=$('c');let bg=null,bgKey='';
const SEATS=[[],[[0,0]],[[-.78,.2],[.78,.2]],[[-.92,.52],[0,0],[.92,.52]],[[-.95,.66],[-.42,0],[.42,0],[.95,.66]]];
const size=()=>{const w=Page.innerWidth,h=Page.innerHeight,pr=getComputedStyle($('probe')),st=parseFloat(pr.paddingTop)||0,sb=parseFloat(pr.paddingBottom)||0;V.w=w;V.h=h;V.st=st;V.sb=sb;if(!V.cap)V.cap=2;V.R=Math.min(V.cap,window.devicePixelRatio||1);cv.width=Math.round(w*V.R);cv.height=Math.round(h*V.R);
 const sm=Math.min(w,h)<430,z=V.z=sm?9:13,lh=V.lh=sm?8.5:12.5,B=V.B=h-sb-(document.documentElement.dataset.feed===undefined?44:6);V.eb=Math.min(h-3,B+58);V.cx=w/2;const cy=(3+V.eb)/2,a=w/2-3,b=(V.eb-3)/2,R=d=>ringOf(V.cx,cy,Math.max(20,a-d),Math.max(20,b-d));V.r1=R(z*.85);V.r2=R(z*1.7+lh*.95);V.r3=R(z*1.7+lh*1.95+2);const i3=z*1.7+lh*1.95+5;V.a3=Math.max(20,a-i3);V.b3=Math.max(20,b-i3);V.cy=cy;V.l=i3;V.rr=w-i3;V.t0=3+i3;V.m=Math.min(74,w*.13);V.gy=Math.min(B-34,V.eb-i3-42);V.ex=Math.max(20,V.eb-i3-V.gy);
 const top=Math.max(V.t0+4,st+4),H=V.gy-top;V.H=H;V.k=clamp(Math.min(H/440,(V.rr-V.l)/325),.5,1.5);V.kf=V.k*.84;V.sx=Math.min((V.rr-V.l)/2-28*V.k,H*1.2);V.y1=top+(w>h?174:182)*V.kf;V.y2=V.gy-34*V.k;document.body.classList.toggle('small',h-st-sb<560||w<350);bg=null;V.dark=null;if(panel&&PAGES[panel])PAGES[panel]()};
/* half the width of the pot at this height */const wideAt=y=>V.a3*Math.max(0,1-Math.abs((y-V.cy)/V.b3)**2.7)**(1/2.7);
const seatPos=(i,sp)=>{if(i===0)return{x:V.cx,y:V.gy};const n=s.p.length-1,T=SEATS[n],q=s.p[i],a=q.slot+(sp===undefined?s.spin:sp),i0=((Math.floor(a)%n)+n)%n,i1=(i0+1)%n,t=a-Math.floor(a);const x=lerp(T[i0][0],T[i1][0],t),y=lerp(T[i0][1],T[i1][1],t);const Y=lerp(V.y1,V.y2,y),m=Math.min(wideAt(Y),wideAt(Y-120*V.kf))-31*V.kf;return{x:V.cx+clamp(x*V.sx,-m,m),y:Y}};
const passY=()=>V.w>V.h?V.gy-2:lerp(V.y1,V.y2,s.p.length<4?.5:.56),passAt=()=>({x:V.cx+s.px*(V.w>V.h||s.p.length>3?V.sx*.62:Math.min(V.sx,V.w*.42)+30),y:passY()}),WK=()=>V.kf*.8;
const mouthAt=i=>{if(i===PASS){const p=passAt(),low=s.pass&&(s.pass.id==='goat'||s.pass.id==='tort');return[p.x,p.y-(low?50:112)*WK()]}const q=seatPos(i,fx.spin),k=i?V.kf:V.k*1.1,d=fx.f[i]?fx.f[i].dir:1;return[q.x+d*9*k,q.y+headAt(s.p[i].id)*k]};
/* ---------- where a yawn is. left(): the part of its way still to go as it LOOKS; at the end it is always the truth */
const left=y=>{const u=clamp(y.u/y.D,0,1.2);if(y.kind==='feint'){if(u<.4)return lerp(1,.36,smooth(u/.4));if(u<.66)return lerp(.36,.34,(u-.4)/.26)+Math.sin(u*60)*.012;return 1-u}if(y.kind==='half'){if(u<.35)return lerp(1,.45,out3(u/.35));if(u<.78)return lerp(.45,.22,(u-.35)/.43);return 1-u}return 1-u};
const along=(y,t)=>{const A=mouthAt(y.from),B=mouthAt(y.to),dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1,amp=(y.kind==='bent'?.36*(y.from===0&&has(s,'curl')?1.5:1):y.kind==='soft'?.14:.05)*y.side*Math.min(d,420);if(y.bounce){const c=colAt(((A[0]+B[0])/2>=V.cx)?1:-1),m=[c.x,c.y];return t<.5?[lerp(A[0],m[0],t*2),lerp(A[1],m[1],t*2)]:[lerp(m[0],B[0],t*2-1),lerp(m[1],B[1],t*2-1)]}const o=Math.sin(Math.PI*clamp(t,0,1))*amp;const Y=clamp(A[1]+dy*t+dx/d*o,V.t0+16,V.gy-8),m=Math.max(30,wideAt(Y)-14);return[clamp(A[0]+dx*t-dy/d*o,V.cx-m,V.cx+m),Y]};
const yawnPos=(y,back=0)=>{if(y.st==='held'){const m=mouthAt(0),a=y.ht*13+back*9,r=y.ht>.09?Math.min(1,(y.ht-.05)*7)*46*V.k:10;return[m[0]+Math.cos(a)*r,m[1]+Math.sin(a)*r*.8]}if(y.st==='wind'){const m=mouthAt(y.at),q=clamp(1-y.w/y.w0,0,1),f=fx.f[y.at]?fx.f[y.at].dir:1;return[m[0]+f*(14+q*8)*V.kf,m[1]-q*5]}const z=back?{...y,u:Math.max(0,y.u-back)}:y;return along(y,clamp(1-left(z),0,1.04))};
/* ---------- starting */
const PB=()=>({lid:0,mouth:0,nod:0,wave:0,wide:0,lean:0,sleep:0,look:0,dir:1,sq:1,yawnT:0,hitT:9,cross:0});
const begin=(i,d,o)=>{cur=i;mode='play';fin=null;s=debate(d,o,(Math.random()*2**31)|0);s.hadOwl=!!s.owl;s.waitTouch=!!o.first;fx.f=s.p.map(PB);fx.spin=0;fx.par=[];fx.puff=[];fx.num=0;fx.idle=0;fx.names=i>=0&&i<3&&o.first?0:3.4;ramp=1;gest=null;$('card').hidden=true;$('book').hidden=false;panel=null;$('sheet').hidden=true;bg=null;fx.tilt=0;fx.slides=0;fx.owed=false;if(o.first)s.bt=.25;fx.say=null;fx.did0=0;fx.L0=null;fx.ten=null;fx.tell=null;fx.gold=0;dress(s.self);V.glowK=0;fx.teach=!D.seen.slide&&d.f.length>1&&!o.first?'slide':!D.seen.hold&&i>=5&&i<10?'hold':'';};
const go=i=>{save();const m=D.mid&&D.mid.i===i?D.mid:D.mids[i];begin(i,DEB[i],optsFor(D,i));if(m&&m.i===i){putMid(s,m);fx.f.forEach((f,j)=>{if(j&&!s.p[j].eyes)f.sleep=1})}fx.dare=i>0?3.4:0;save()};
const goNext=()=>{const i=nextOf(D);if(i>=0)go(i);else if(!D.end)finale();else goSym()};
const goSym=t=>{save();if(D.ev)return goEv();const q=symFor(D,(Math.random()*2**31)|0,t);begin(-2,q.d,q.o);fx.dare=3.4;fx.keepTw=t||''};
const wakeUp=()=>fx.f.forEach((f,j)=>{if(j&&!s.p[j].eyes)f.sleep=1}),goCrowd=h=>{save();const m=D.midc,q=crowdFor(D,h);begin(-5,q.d,q.o);s.rec=D.crowd[h]||0;if(m&&m.hall===h){putMid(s,m);s.rec=m.rec;wakeUp();for(let i=1;i<4;i++)if(s.p[i].eyes<=0)s.bt=.9}fx.dare=3.4;save()};
const goEv=()=>{const m=D.ev;begin(-2,{h:m.hall,f:m.ids},{...symFor(D,1,m.tw).o,lv:m.lv});putMid(s,m);wakeUp();fx.keepTw='';save()};
const goWall=()=>save()||begin(-3,{h:0,f:['wall'],wall:1},{self:D.self,ideas:[],lv:0});
const goDuel=id=>save()||begin(-4,{h:0,f:[id],e:[3]},{self:D.self,gf:D.gifts.includes(D.self),ideas:[...D.use],deep:[...D.deep],lv:Math.min(30,D.won.length)});
const chips=(x,y,n,v,c)=>{if(calmer)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*TAU,q=v*(.4+Math.random()*.8);fx.par.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.3,t:0,d:.45+Math.random()*.4,r:2+Math.random()*3.5,c})}};
const ringFx=(x,y,r,c=WHITE)=>fx.puff.push({x,y,r,t:0,c});
const events=()=>{for(const e of s.ev){const m=e.i!==undefined?mouthAt(e.i):null;
 if(e.k==='hit'){const p=mouthAt(0);fx.f[0].hitT=0;fx.num=s.passes+1;SND.hit(s.passes,e.q);ringFx(p[0],p[1],(e.q==='sharp'?74:46)*V.k);if(e.q!=='soft'&&s.grow&&!e.ghost)fx.leafT=.3;chips(p[0],p[1],e.q==='sharp'?16:e.q==='line'?7:3,e.q==='sharp'?300:170,e.q==='soft'?Q.cut:WHITE);if(e.q==='sharp'){shake=calmer?0:5;fx.jump=1;fx.sharp=1}fx.idle=0}
 else if(e.k==='send'){if(e.great){SND.great(e.from===0);shake=calmer?0:7;fx.jump=1}else SND.go(e.big?'soft':e.kind);if(e.from===0)fx.f[0].hitT=Math.min(fx.f[0].hitT,.05)}
 else if(e.k==='answer'){fx.f[e.i].hitT=0;fx.num=s.passes;SND.foe(s.passes);ringFx(m[0],m[1],34*V.kf,Q.cut)}
 else if(e.k==='full'){SND.full();ringFx(mouthAt(0)[0],mouthAt(0)[1],96*V.k);if(!D.seen.great)fx.teach='great'}
 else if(e.k==='ten'){SND.ten(e.n/10);fx.ten={n:e.n,t:0};fx.jump=1}
 else if(e.k==='crown'){SND.warn();ringFx(m[0],m[1],60*V.kf);speak(e.i,pick(CROWNS))}
 else if(e.k==='stood'){const p=mouthAt(0);SND.stood();shake=calmer?0:6;chips(p[0],p[1],22,360,WHITE);ringFx(p[0],p[1],110*V.k)}
 else if(e.k==='pass'){const w=WALK.find(w=>w.id===e.id),p=mouthAt(PASS);SND.gift(e.id);ringFx(p[0],p[1],60*V.kf);chips(p[0],p[1],12,200,Q.ink);fx.tell={t:0,a:w.cry,x:mouthAt(PASS)[0],low:w.id==='goat'||w.id==='tort'};if(!D.pas[e.id])D.pas[e.id]=1;D.seen.pass=1}
 else if(e.k==='walk')SND.step();
 else if(e.k==='sit'){const f=fx.f[e.i]=PB();f.in=0;SND.step();if(!D.met[s.p[e.i].id])D.met[s.p[e.i].id]=1}
 else if(e.k==='blink'){SND.blink();fx.f[0].blink=.28}
 else if(e.k==='crack'){SND.crack();chips(m[0],m[1]+40*V.kf,14,200,Q.cut)}
 else if(e.k==='caught'){const f=fx.f[e.i];f.yawnT=1.35;f.safe=e.safe;if(e.great&&e.i>0){chips(m[0],m[1],26,380,WHITE);ringFx(m[0],m[1],120*V.kf);shake=calmer?0:6;if(e.mine)D.seen.great=1}if(e.i>0)speak(e.i,pick(NAP[s.p[e.i].id]||['Mmm.']),.35);SND.yawn(e.i!==0&&!LOOK[s.p[e.i].id].fem);chips(m[0],m[1],10,150,WHITE);fx.jump=1;fx.fall={i:e.i,t:0};if(e.out){SND.out();shake=calmer?0:4}fx.num=0;fx.last=e.passes}
 else if(e.k==='wake'){fx.f[e.i].sleep=.6;SND.pick();ringFx(m[0],m[1],50*V.kf,Q.cut)}
 else if(e.k==='owl'){fx.owl={x:m[0],y:m[1]-40*V.kf,t:0};SND.owl()}else if(e.k==='back'){SND.owl();const p=mouthAt(0);ringFx(p[0],p[1],70*V.k)}
 else if(e.k==='spin')SND.spin();
 else if(e.k==='over'){if(cur===-5)D.midc=null;else if(cur===-2)D.ev=null;else{if(D.mid&&D.mid.i===cur)D.mid=null;delete D.mids[cur]}fx.L0=award(D,s,cur);save();fx.overT=e.win?1.7:2;if(cur>=0&&e.win&&DEB[cur].w==='end')fx.overT=2.2}}s.ev.length=0};
const pick=a=>a[Math.floor(Math.random()*a.length)],speak=(i,t,at=0)=>{fx.say={i,t,a:-at}};
const CROWNS=['Here comes a big one.','Mind your head.','This one is for you.','I have been saving this.'];
const TENS=['Somebody looks up.','A dog has sat down to watch.','They are counting along.','The lecture is losing.','Nobody has ever seen this.'];
/* what they say as they drop off */
const NAP={doz:['Is this in the exam?','Wake me for lunch.','I took notes. Mostly of a duck.','Finally.'],even:['I accept this.','It is as it is. Good night.','I was not moved. I lay down.'],may:['Perhaps I am asleep.','I am not sure I am... hm.','Who can really say.'],fig:['Save me a fig.','Is there cheese?','It was a large lunch.'],bark:['Lid on, please.','Get out of my light.','The jar is warm.'],glib:['I meant to do that.','In a way, I won.','That was your yawn, legally.'],hypo:['Right angle. Wrong time.','It curved.','That was not in the drawing.'],dit:['What he said.','Agreed.','Same.'],like:['What he said.','Agreed.','Same.'],halv:['Nearly... nearly...','I was half-way to it.','Half asleep. Then half of the rest.'],iam:['O pillow. O pillow. O.','It does not even rhyme.','Write that down for me.'],loud:['RETREAT!','A planned lie-down.','WHO TOOK MY HILL.'],up:['Look, that one is moving.','I can see my bed from here.','Ah. Stars.'],pul:['Doctor\'s orders.','Lie down. That is me.','I prescribe this.'],why:['I am not tired.','Why is it dark?','Five more minutes.'],vap:['I knew it.','As I foretold.','I saw this coming. And yet.'],ped:['Crack.','I have stood for two hundred years.','Mind the nose.'],cop:['...and then I y','Copy that.','I shall need to rub that out.']};
/* words in a small painted plate. x: middle, y: middle */
const plate=(ls,x,y,px,o={})=>{g.font='700 '+px+'px Optima,Candara,"Gill Sans","Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='middle';const w=Math.max(...ls.map(l=>g.measureText(l).width))+px*1.5,h=ls.length*px*1.28+px*.8,m=Math.max(w/2+4,wideAt(y)-4);x=clamp(x,Math.min(V.cx,V.cx-m+w/2),Math.max(V.cx,V.cx+m-w/2));g.fillStyle=o.bg||Q.ink;g.fillRect(x-w/2,y-h/2,w,h);g.strokeStyle=Q.cut;g.lineWidth=1.6;g.strokeRect(x-w/2+3,y-h/2+3,w-6,h-6);if(o.tip){P(clamp(o.tip[0],x-w/2+16,x+w/2-16)-7,y+(o.tip[1]>y?1:-1)*(h/2-1),o.tip[0],o.tip[1],clamp(o.tip[0],x-w/2+16,x+w/2-16)+7,y+(o.tip[1]>y?1:-1)*(h/2-1));g.closePath();Fi(o.bg||Q.ink)}ls.forEach((l,i)=>{g.fillStyle=i===0&&ls.length>1?WHITE:Q===DARK||Q.ink===GLOSS?'#f7c795':'#17100d';g.fillText(l,x,y+(i-(ls.length-1)/2)*px*1.28+1)})};
const wrap=(t,px,max)=>{g.font='700 '+px+'px Optima,Candara,"Gill Sans","Trebuchet MS",sans-serif';const o=[''];for(const w of t.split(' ')){const l=o[o.length-1];if(l&&g.measureText(l+' '+w).width>max)o.push(w);else o[o.length-1]=l?l+' '+w:w}return o};
/* ---------- the picture */
const moods=dt=>{const y0=coming(s);for(let i=0;i<s.p.length;i++){const f=fx.f[i],p=s.p[i],e=(k,v,r)=>{f[k]+=(v-f[k])*Math.min(1,dt*r)},q=seatPos(i,fx.spin);f.hitT+=dt;if(f.in<1)f.in=Math.min(1,f.in+dt*2.6);if(f.blink>0)f.blink-=dt;
  const wy=s.y.find(y=>y.st==='wind'&&y.at===i),inc=i===0?y0:s.y.find(y=>y.st==='fly'&&y.to===i&&!y.ghost),hy=i===0&&s.y.find(y=>y.st==='held');
  let tx=i===0?(s.aim===PASS&&s.pass?passAt().x:s.p[s.aim]?seatPos(s.aim,fx.spin).x:V.cx+1):V.cx;if(inc)tx=mouthAt(inc.from)[0];if(wy)tx=mouthAt(wy.next)[0];if(Math.abs(tx-q.x)>6)f.dir=tx>q.x?1:-1;else if(!f.set)f.dir=1;
  const near=inc?clamp(1-(inc.D-inc.u)/.6,0,1):0,out=p.eyes<=0,hit=clamp(1-f.hitT/.3,0,1);
  if(f.yawnT>0)f.yawnT-=dt;const yw=f.yawnT>0?Math.sin(clamp(1-f.yawnT/1.35,0,1)*Math.PI):0;
  e('sleep',out&&f.yawnT<.4?1:0,5);e('mouth',yw*1.05+(wy?.35:0)+(hy?.5:0)+hit*.4,24);const drowse=clamp(p.tire/7,0,1)*.58;
  e('lid',f.sleep>.5?1:f.blink>0?1:yw>.3?.85:hit>.1||hy?0:near>.3?0:drowse+(Math.sin(now*.9+i*2.1)>.985?1:0),near||hit?30:12);
  e('nod',yw*-.65-hit*.62+(wy?(wy.nk==='sharp'?-.45:wy.nk==='feint'?Math.sin(now*42)*.22:wy.nk==='bent'?Math.sin(now*24)*.3-.1:-.2):0)+(hy?-.35:0)+drowse*.35+Math.sin(now*1.3+i)*.03+(i===0&&s.aim&&!inc?-.12:0),30);
  e('lean',hit*-.13+near*.05+(wy&&wy.nk==='sharp'?-.16:0)+(chewing(p)?Math.sin(now*14)*.02:0),18);e('wave',hit*1+near*.35+(wy?.5:0),20);e('wide',near>.2||hit>.1?1:0,20);e('cross',clamp(p.cross/3,0,1),4);
  f.sq=1+Math.sin(now*2.2+i*1.7)*.008+hit*.05-(f.yawnT>1.2?.04:0);f.chew=chewing(p);if(f.chew&&f.yawnT<=0)f.mouth=.25+.25*Math.sin(now*15);f.near=near}
 const d=s.spin-fx.spin;fx.spin+=d*Math.min(1,dt*3.2)};
const drawPips=(x,y,n,max,r,c1,c2)=>{const g0=r*2.5,x0=x-(max-1)*g0/2;for(let i=0;i<max;i++)eye(x0+i*g0,y,r,i<n?1:0,c1,c2)};
const owl=(x,y,k,fl)=>AT(x,y,k,0,()=>{P(-12,0,'c',-16,-22,-10,-34,0,-34,'c',10,-34,16,-22,12,0);g.closePath();Fi(Q.acc);L(2,Q.cut);for(const d of[-1,1]){E(d*5,-24,5.5);Fi(Q.cut);E(d*5,-24,2.6);Fi(GLOSS);P(d*9,-30,d*11,-38,d*3,-32);L(2.4,Q.acc);P(d*12,-20,'q',d*(18+fl*16),-10-fl*22,d*8,-2);Fi(Q.acc);L(1.5,Q.cut)}P(0,-22,-2,-18,2,-18);g.closePath();Fi(GLOSS);for(let i=0;i<4;i++){P(-5+i*3.4,-13+i%2*5,-4+i*3.4,-9+i%2*5);L(1.6,Q.cut)}});
const letters={};const ringLetter=(ch,h,c)=>{const k=ch+h+c+V.R;return letters[k]||(letters[k]=bake(h*1.5,h*1.7,()=>{g.translate(h*.75,h*.85);g.scale(h/6,h/6);stroke1(ch);L(1.05,c)},V.R))};
const lecture=dt=>{const sp=s&&s.y[0]?eased(s.y[0].sp):0,v=mode==='fin'?(fin.st===1?0:14):held?6:20+sp*70;ringD+=v*dt;const t=lecText,h=V.lh,a=h*.93,R=V.r2,n=Math.floor(R.len/a),i0=Math.floor(ringD/a),off=ringD-i0*a;for(let i=0;i<n;i++){const ch=t[(i0+i)%t.length],d=i*a-off,gap=Math.min(d,R.len-d);if(ch===' '||gap<h*1.75)continue;const[x,y,r]=onRing(R,i*a-off+R.len*.62),j=fx.jump>0?Math.sin(i*.5+now*30)*fx.jump*3:0,c=ringLetter(ch,h,'#e58d49');g.setTransform(V.R*Math.cos(r),V.R*Math.sin(r),-V.R*Math.sin(r),V.R*Math.cos(r),V.R*(x+fx.ox),V.R*(y+fx.oy+j));g.drawImage(c,-h*.75,-h*.85,h*1.5,h*1.7)}g.setTransform(V.R,0,0,V.R,0,0);{const[x,y]=onRing(R,R.len*.62);E(x,y,h*.95);Fi('#0d0806');AT(x,y,h/11,now*.2,()=>{for(let i=0;i<8;i++){const q=i*TAU/8;E(Math.cos(q)*6,Math.sin(q)*6,3);Fi('#e58d49')}E(0,0,3);Fi('#e58d49')})}};
const lecText=(LECTURE.join(' ')+' ').toUpperCase().replace(/;/g,',');
const baseLine=(x,y,k)=>{P(x-36*k,y+1,x+36*k,y+1);L(4*k,Q.ink);for(let i=-3;i<=3;i++){P(x+i*10*k-3*k,y+3,x+i*10*k,y+10*k,x+i*10*k+3*k,y+3);Fi(Q.ink)}};
const hand=(x,y,p,r=0)=>AT(x,y,1.15,r,()=>{E(0,-2,9+p*12,(9+p*12)*.62);g.globalAlpha=1-p*.7;L(3,'#f7c795');g.globalAlpha=1;P(-6,2,'q',-7,-6,0,-6,'q',7,-6,6,2,6,16,'c',20,14,24,22,21,34,'q',18,48,14,54,-6,54,'c',-10,44,-22,36,-19,28,'q',-15,24,-6,31);g.closePath();Fi('#f7c795');L(2.6,GLOSS);P(8,22,8,30);L(2,GLOSS);P(14,23,14,31);L(2,GLOSS)});
const drawWreath=(y)=>{const m=mouthAt(0),k=V.k*1.1,x=m[0]-fx.f[0].dir*9*k,Y=m[1],r=45*k;let a=9,on=0;if(y){const W=windowOf(s,y);a=left(y)*y.D/W;on=a<=1?1:0}
 const lit=on||s.y.some(q=>q.st==='held');g.globalAlpha=y||lit?1:.42;for(let i=0;i<14;i++){const q=-Math.PI/2+(i+.5)/14*TAU;AT(x+Math.cos(q)*r,Y+Math.sin(q)*r,k*.95,q+Math.PI/2+(lit?-.9:-.25),()=>{P(-9,0,'q',0,-7,10,0,'q',0,7,-9,0);const full=s.leaf>=LEAVES,won=i<Math.floor(s.leaf/2),pu=full?1+.18*Math.sin(now*9+i*.9):1;if(won)g.globalAlpha=1;if(pu!==1)g.scale(pu,pu);Fi(full?WHITE:won?Q.acc:lit?WHITE:Q.ink);L(won||lit?2:1.1,won&&!full?WHITE:lit||full?GLOSS:Q.cut);if(won&&!(y||lit))g.globalAlpha=.42})}
 g.globalAlpha=1;if(y&&a<7&&s.tw!=='blind'){const rr=r*(1+Math.max(0,a-1)*.42)+7*k;g.globalAlpha=clamp((7-a)/3,0,1);E(x,Y,rr);L(6.500,GLOSS);E(x,Y,rr);L(3.6,WHITE);g.globalAlpha=1}
 if(s.cd>0){g.globalAlpha=.7;P(x-r*.8,Y-r*1.15,x-r*.6,Y-r*1.35);L(3,Q.cut);g.globalAlpha=1}};
const drawAim=()=>{if(s.p.length<3&&!s.pass||!awake(s,s.aim)||s.ph==='over')return;const W=s.aim===PASS,q=W?passAt():seatPos(s.aim,fx.spin),k=V.kf,low=W&&(s.pass.id==='goat'||s.pass.id==='tort'),top=(W?q.y-(low?112:s.pass.id==='water'?205:172)*WK():q.y+(headAt(s.p[s.aim].id)-46)*k-6)+Math.sin(now*5)*3,A=mouthAt(0),B=mouthAt(s.aim);
 g.save();g.setLineDash([3,11]);g.lineDashOffset=-now*40;P(lerp(A[0],B[0],.2),lerp(A[1],B[1],.2),lerp(A[0],B[0],.84),lerp(A[1],B[1],.84));g.lineCap='round';L(4,Q.ink===GLOSS?'rgba(23,16,13,.6)':'rgba(229,141,73,.7)');g.restore();
 P(q.x-10,top-13,q.x+10,top-13,q.x,top);g.closePath();Fi(Q.ink);L(2,Q.cut)};
const drawYawn=y=>{const p=yawnPos(y),k=V.k*(y.great?2.5:y.big?1.65:y.st==='held'&&s.leaf>=LEAVES&&y.ht>HOLD?2.1:1)*(y.st==='wind'?lerp(.35,y.ng?2.2:.85,clamp(1-y.w/(y.ng?.55:y.w0),0,1)):1);let kind=y.st==='wind'?y.nk:y.kind;if(y.st==='held')kind=y.ht>.1?'bent':'line';
 if(!y.ghost&&y.st!=='wind')for(let i=9;i>0;i--){const b=y.st==='held'?i*.05:i*.02*Math.max(.6,y.D),q=yawnPos(y,b);if(y.st==='fly'&&y.u-b<0)continue;const r=(1-i/10)*(kind==='sharp'?6:9)*k*.85;E(q[0],q[1],r+1.8);Fi(GLOSS)}
 if(!y.ghost&&y.st!=='wind')for(let i=9;i>0;i--){const b=y.st==='held'?i*.05:i*.02*Math.max(.6,y.D),q=yawnPos(y,b);if(y.st==='fly'&&y.u-b<0)continue;E(q[0],q[1],(1-i/10)*(kind==='sharp'?6:9)*k*.85);Fi(WHITE)}
 let a=0;if(y.st==='fly'){const q=yawnPos(y,.016);a=Math.atan2(p[1]-q[1],p[0]-q[0]);if(kind==='bent')a+=now*11*y.side;else if(kind==='feint')a=0;if(Math.hypot(p[0]-q[0],p[1]-q[1])<.3)a=y.a||0;y.a=a}else if(y.st==='held')a=now*12;else a=(fx.f[y.at]&&fx.f[y.at].dir<0)?Math.PI:0;
 g.save();g.translate(p[0],p[1]);if(Math.cos(a)<0&&kind!=='bent'){g.rotate(a);g.scale(1,-1)}else g.rotate(a);yawnShape(k*1.02,kind,now,{ghost:y.ghost});g.restore()};
const glow=()=>{if(!V.glow)V.glow=bake(128,128,()=>{const q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.45,'rgba(0,0,0,.8)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128)},1);return V.glow};
const night=()=>{const z=4,w=Math.ceil(V.w/z),h=Math.ceil(V.h/z);if(!V.dark||V.dark.width!==w){V.dark=document.createElement('canvas');V.dark.width=w;V.dark.height=h}const o=g;g=V.dark.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle='rgba(9,6,10,.82)';ringPathS(1/z);g.fill();g.globalCompositeOperation='destination-out';const L0=(x,y,r)=>g.drawImage(glow(),(x-r)/z,(y-r)/z,r*2/z,r*2/z);for(const y of s.y){const p=yawnPos(y);L0(p[0],p[1],165*V.k)}const m=mouthAt(0);L0(m[0],m[1],100*V.k);if(s.pass){const q=passAt();L0(q.x,q.y-60*WK(),95*V.k)}if(s.ph!=='play'){g.globalAlpha=clamp(s.ph==='over'?1:s.bt*1.2,0,.8);g.fillRect(0,0,w,h);g.globalAlpha=1}g.globalCompositeOperation='source-over';g=o;g.imageSmoothingEnabled=true;g.drawImage(V.dark,0,0,w*z,h*z)};
const ringPathS=k=>{g.beginPath();V.r3.p.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));g.closePath()};
const zzz=(x,y,k,i)=>{for(let j=0;j<3;j++){const t=(now*.45+j/3+i*.21)%1;g.globalAlpha=Math.sin(t*Math.PI)*.9;inkText('z',x+t*26*k+Math.sin(t*7)*4,y-t*46*k,(6+t*9)*k,Q.ink);g.globalAlpha=1}};
const draw=dt=>{g=main;const key=s.h+'_'+D.clay+'_'+V.w+'_'+V.h;if(!bg||bgKey!==key){bg=potBake(s.h);bgKey=key;V.q=potOf(s.h)}Q=V.q;moods(held?0:dt);g.setTransform(V.R,0,0,V.R,0,0);g.lineCap=g.lineJoin='round';g.globalAlpha=1;
 shake=Math.max(0,shake-dt*22);fx.ox=shake?Math.sin(now*70)*shake:0;fx.oy=shake?Math.cos(now*57)*shake:0;fx.jump=Math.max(0,fx.jump-dt*2.2);
 g.drawImage(bg,0,0,V.w,V.h);lecture(dt);if(mode==='fin'){finDraw(dt);return}
 g.save();g.translate(fx.ox,fx.oy);if(s.rule==='ship'){fx.tilt=tilt(s)*(calmer?.012:.045);g.translate(V.cx,V.gy);g.rotate(fx.tilt);g.translate(-V.cx,-V.gy)}
 const counter=()=>{
 if(fx.num>1&&s.ph==='play'){const b=1+.16*clamp(1-fx.f.reduce((a,f)=>Math.min(a,f.hitT),9)/.2,0,1);inkText(fx.num,V.cx,lerp(V.y1,V.gy,s.p.length===3||s.p.length===5&&V.w>V.h?.12:.36),Math.min(92,58*V.k)*b,Q.num,{w:Math.min(13,9*V.k)})}
 if(fx.ten){fx.ten.t+=dt;const q=fx.ten.t;if(q>1.7)fx.ten=null;else if(!fx.tell&&!fx.say){const px=clamp(15*V.k/.9,13.5,21);}}
 if(s.crowd&&s.ph==='breath'){if(s.down)inkText(s.down,V.cx,lerp(V.y1,V.gy,.36),Math.min(92,58*V.k),Q.num,{w:Math.min(13,9*V.k)})}else if(s.ph==='breath'&&fx.last>7&&s.bt<1.4)inkText(fx.last,V.cx,lerp(V.y1,V.gy,s.p.length===3||s.p.length===5&&V.w>V.h?.12:.36),Math.min(92,58*V.k),Q.num,{w:Math.min(13,9*V.k)});
 };if(s.rule!=='night')counter();
 drawAim();
 const seats=s.p.map((p,i)=>({p,i,q:seatPos(i,fx.spin)})).sort((a,b)=>a.q.y-b.q.y);if(s.pass){const at=passAt(),n=seats.findIndex(z=>z.q.y>at.y);seats.splice(n<0?seats.length:n,0,{p:null,i:0,q:at})}
 for(const{p,i,q}of seats){if(!p){const w=s.pass;if(V.w>V.h||s.p.length>3)g.globalAlpha=clamp((1.3-Math.abs(s.px))*6,0,1);walker(w.id,q.x,q.y,WK(),w.dir,w.got?w.t:now,w.got);g.globalAlpha=1;continue}if(i===0)continue;const f=fx.f[i];if(s.fav===i&&p.eyes>0){const m=mouthAt(i),n=Math.min(CROWN,p.lf);for(let j=0;j<CROWN;j++){const a=-Math.PI*.93+j/(CROWN-1)*Math.PI*.86;g.globalAlpha=j<n?1:.32;AT(m[0]-f.dir*6*V.kf+Math.cos(a)*40*V.kf,m[1]+Math.sin(a)*42*V.kf,V.kf*(n>=CROWN-1&&j<n?1.15+.12*Math.sin(now*12):1),a+Math.PI/2,()=>{P(-8,0,'q',0,-6,9,0,'q',0,6,-8,0);Fi(j<n?WHITE:Q.ink);L(1.4,j<n?GLOSS:Q.cut)})}g.globalAlpha=1}baseLine(q.x,q.y,V.kf);fig(p.id,q.x+(f.in<1?(1-out3(f.in))*60*(q.x<V.cx?-1:1)*V.kf:0),q.y,V.kf*(f.in<1?.4+.6*out3(f.in):1),f.dir,{...f,t:now+i,tire:p.tire,chew:f.chew,cr:p.cr,up:p.id==='up'&&!f.near});if(s.owl===i)owl(q.x-f.dir*26*V.kf,q.y-98*V.kf,.9*V.kf,0);if(f.sleep>.8)zzz(q.x+f.dir*22*V.kf,q.y-112*V.kf,V.kf,i)}
 if(s.rule==='night'){night();counter()}
 for(const{p,i,q}of seats)if(p&&i>0&&!s.wall){drawPips(q.x,q.y+19*V.kf+4,p.eyes,p.max,Math.max(6,8*V.kf),Q.ink,Q.cut);if(fx.names>0&&i>0){g.globalAlpha=clamp(fx.names*1.5,0,1);const n=F[p.id].name,h=Math.max(9.5,10.5*V.kf),yy=q.y+34*V.kf+13;const e=V.w<700?4:h*.5+(s.h===3?20:6),X=clamp(q.x,V.cx-wideAt(yy+h)+n.length*h*.47+e,V.cx+wideAt(yy+h)-n.length*h*.47-e),w=n.length*h*.93+h;g.fillStyle=Q.bg;g.fillRect(X-w/2,yy-h*.85,w,h*1.7);inkText(n,X,yy,h,Q.ink);g.globalAlpha=1}}
 {const f=fx.f[0],y=coming(s),K=V.k*1.1;fig('me',V.cx,V.gy,K,f.dir,{...f,t:now,tire:s.p[0].tire});if(f.sleep>.8)zzz(V.cx+f.dir*24*K,V.gy-120*K,K,0);if(s.ph!=='over')drawWreath(y)}
 drawPips(V.cx,V.gy+Math.min(18,V.ex/2),s.p[0].eyes,Math.max(s.p[0].max,s.p[0].eyes),10,'#e58d49',GLOSS);if(s.free>0)for(let i=0;i<s.free;i++){const sm=V.w<700,x=V.cx+(s.p[0].max/2)*25+(sm?12:18)+i*(sm?13:18);P(x,V.gy+11,'c',x+10,V.gy+22,x+6,V.gy+30,x,V.gy+30,'c',x-6,V.gy+30,x-10,V.gy+22,x,V.gy+11);L(2.5,'#e58d49')}
 if(cur>0&&!(D.ol[cur]&4)&&s.ph!=='over'){const[a,n]=dareAt(s,cur),done=n?a>=n:a>=0,px=clamp(15*V.k/.9,13,20),x=V.cx-60*V.k,y=V.gy-19*V.k;if(done&&!fx.did0&&n){fx.did0=1;SND.olive(1);ringFx(x,y,40)}g.globalAlpha=a<0?.4:1;olive(x,y,11*V.k+1,done,Q.ink,Q.cut);if(a<0){P(x-10,y+10,x+10,y-10);L(2.5,Q.ink)}else if(!n||n>1&&!done){g.font='700 '+px+'px Optima,Candara,"Gill Sans","Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=Q.ink;g.fillText(n?a+' of '+n:a+' s',x-3*V.k,y-26*V.k-5)}g.globalAlpha=1}
 for(const y of s.y)if(y.ghost)drawYawn(y);for(const y of s.y)if(!y.ghost)drawYawn(y);
 for(const p of fx.puff){p.t+=dt;const t=p.t/.38;if(t<1){g.globalAlpha=1-t;E(p.x,p.y,p.r*(.5+out3(t)));L(7*(1-t)+1.5,GLOSS);E(p.x,p.y,p.r*(.5+out3(t)));L(4.5*(1-t)+.5,p.c)}}g.globalAlpha=1;fx.puff=fx.puff.filter(p=>p.t<.38);
 for(const p of fx.par){p.t+=dt;p.vy+=520*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;AT(p.x,p.y,1-p.t/p.d*.6,p.t*7,()=>{P(-p.r,-p.r*.6,p.r,-p.r*.2,0,p.r);g.closePath();Fi(p.c)})}fx.par=fx.par.filter(p=>p.t<p.d);
 if(fx.owl){const o=fx.owl,m=mouthAt(0);o.t+=dt;const t=smooth(o.t/1.1);owl(lerp(o.x,m[0]+50*V.k,t),lerp(o.y,m[1]-20,t)-Math.sin(t*3.1)*70,V.k,Math.abs(Math.sin(o.t*16)));if(o.t>1.9)fx.owl=null}
 if(!held)words(dt);if(fx.names>0)fx.names-=dt;hints(dt);
 if(held&&$('card').hidden&&!panel){/* it hangs in the air */hand(V.cx+V.k*62,V.gy-70*V.k,(now*.8)%1)}
 g.restore()};
const words=dt=>{const px=clamp(15*V.k/.9,13.5,21),mid=lerp(V.y1,V.gy,.5),wide=V.w>V.h,sx=wide?V.cx+Math.min(V.w*.2,260):V.cx;if(fx.ten&&!fx.tell&&!fx.say){const q=fx.ten.t,two=s.p.length===3,ls=wrap(TENS[Math.min(TENS.length,fx.ten.n/10)-1],px,V.w<700?V.w*(two?.6:.34):320);g.globalAlpha=Math.min(1,q*6,(1.7-q)*3);plate(ls,sx,wide?mid:lerp(V.y1,V.gy,two?.12:.36)-44*V.k-ls.length*px*.64,px);g.globalAlpha=1}
 if(fx.say){const q=fx.say;q.a+=dt;if(q.a>2.1||(s.ph==='play'&&q.a>1.2))fx.say=null;else if(q.a>0&&s.p[q.i]){const m=mouthAt(q.i),p=seatPos(q.i,fx.spin),ls=wrap(q.t,px,V.w<700?150:230),up=p.y>V.y1+90*V.kf;g.globalAlpha=Math.min(1,q.a*8,(2.1-q.a)*4);const h=ls.length*px*1.28+px*.8;plate(ls,lerp(p.x,V.cx,V.w<700?.5:.28),up?m[1]-52*V.kf-h/2:p.y+30*V.kf+h/2+(fx.names>0?22:8),px,{tip:up?[p.x+(V.cx-p.x)*.12,m[1]-38*V.kf]:null});g.globalAlpha=1}}
 if(fx.tell){const q=fx.tell;q.t+=dt;if(q.t>2)fx.tell=null;else{g.globalAlpha=Math.min(1,q.t*7,(2-q.t)*3);plate([q.a],q.x,passY()-(q.low?96:168)*WK()-px-Math.min(1,q.t*3)*8,px);g.globalAlpha=1}}
 else if(fx.dare>0&&(cur>=0||s.tw||s.crowd)){fx.dare-=dt;const t=3.4-fx.dare;if(fx.say||cur>=0&&(D.ol[cur]&4)){}else{g.globalAlpha=Math.min(1,t*6,fx.dare*3);const d=s.crowd?(s.from?'The first '+s.from+' are asleep already.':'One drops off, the next sits down.'):s.tw?TWIST.find(t=>t.id===s.tw).say:'For an olive: '+dareSay(cur)+'.',ls=wrap(d,px,s.p.length>4&&!wide?V.w*.36:s.p.length>3&&!wide?V.w*.42:Math.min(280,V.w*.6));plate(ls,sx,wide||s.p.length<4?mid+(s.p.length===3?0:10):V.y1+34*V.kf+28+ls.length*px*.64,px);g.globalAlpha=1}}};
/* the drawn hand: only while nobody has shown they know it */
const hints=dt=>{if(held||panel)return;fx.idle+=dt;const w=coming(s);if(s.tut>0&&w&&w.D-w.u<windowOf(s,w)*1.7){hand(V.cx+V.k*58,V.gy-74*V.k,(now*1.6)%1);return}
 if(!D.seen.pass&&awake(s,PASS)&&s.aim!==PASS&&Math.abs(s.px)<1.05){const q=passAt();hand(q.x+10*V.k,q.y-46*WK(),(now*1.6)%1);return}
 if(fx.teach==='slide'&&(s.ph==='breath'||!w||w.D-w.u>.5)&&s.t<14){const t=(now*.6)%1,x=V.cx+Math.sin(t*TAU)*62;hand(x,V.gy-30*V.k,.2);const a=fx.hx||x;if(Math.abs(x-V.cx)>50&&Math.sign(x-V.cx)!==fx.hs){fx.hs=Math.sign(x-V.cx);if(!fx.slides)aimBy(s,fx.hs)}}
 if((fx.teach==='hold'&&s.passes<8||fx.teach==='great'&&s.leaf>=LEAVES)&&w){const near=w.D-w.u<windowOf(s,w)*2.4;hand(V.cx+V.k*58,V.gy-74*V.k,near?.9:.1);AT(V.cx+V.k*58,V.gy-76*V.k,1,now*5,()=>{P(17,0,'c',17,-18,-14,-18,-14,-2);L(4,GLOSS);L(2.4,WHITE)})}};
/* ---------- touch: a tap, a hold, a slide sideways. Nothing here uses up or down */
const inch=(e)=>clamp((performance.now()-e.timeStamp)/1000,0,.05)||0;
const hang=()=>{if(mode==='play'&&s&&s.ph==='over')return;held=true;pipeAt(0,0)};
/* go on after a pause: whatever was about to land is a little further off again, and time picks up slowly */
const goOn=()=>{held=false;ramp=.12;if(mode==='play'&&s){const y=coming(s);if(y&&y.D-y.u<.55)y.u=Math.max(0,y.D-.55);for(const z of s.y)if(z.ghost&&z.to===0&&y&&y!==z&&z.D-z.u<y.D-y.u+.3)z.u=z.D-(y.D-y.u)-Math.max(.3,z.echo||.35)}};
const nearest=(x,y)=>{let b=0,bd=1e9;for(let i=1;i<s.p.length;i++)if(awake(s,i)){const q=seatPos(i,fx.spin),d=Math.hypot(x-q.x,(y-(q.y-70*V.kf))*.8);if(d<bd){bd=d;b=i}}if(awake(s,PASS)){const q=passAt(),d=Math.hypot(x-q.x,(y-(q.y-60*WK()))*.8)*.9;if(d<bd){bd=d;b=PASS}}return bd<78*V.kf+14?b:0};
const tapDown=(e,x,y)=>{wake();fx.idle=0;if(mode==='fin'){finDown(e,x);return}if(!s||panel||!$('card').hidden)return;if(held){goOn();gest={id:e.pointerId,x,y,t:performance.now(),dead:1};return}
 if(s.waitTouch)s.waitTouch=false;
 gest={id:e.pointerId,x,y,ax:x,t:performance.now(),snap:JSON.stringify(s)};const a=x===undefined?0:nearest(x,y);if(a&&a!==s.aim&&!s.y.some(q=>q.st==='held')){aimAt(s,a);fx.slides=1;if(fx.teach==='slide'){fx.teach='';D.seen.slide=1}}
 const was=press(s,inch(e));gest.did=was;events()};
const undo=()=>{const q=gest;gest=null;if(mode==='play'&&s&&s.ph==='over')return;if(q&&q.snap&&q.did&&q.did!=='free'){const b=s.bank||0;s=JSON.parse(q.snap);s.ev=[];s.bank=Math.max(b,s.bank||0)}else if(q&&q.snap)s.aim=JSON.parse(q.snap).aim;hang()};
cv.addEventListener('pointerdown',e=>{if(e.button>0||gest)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}tapDown(e,e.clientX,e.clientY)});
cv.addEventListener('pointermove',e=>{if(!gest||e.pointerId!==gest.id||gest.gone)return;const dx=e.clientX-gest.x,dy=e.clientY-gest.y,age=performance.now()-gest.t;if(e.pointerType!=='mouse'&&age<250&&Math.abs(dy)>=8&&Math.abs(dy)>Math.abs(dx)){const id=gest.id;if(gest.dead||mode==='fin'){if(mode==='fin')finUp(true);hang();gest={id,gone:1};return}undo();gest={id,gone:1,small:1,x:e.clientX,y:e.clientY};return}
 if(mode==='fin'){finMove(e.clientX);return}if(gest.dead)return;const st=Math.max(30,40*V.k);if(Math.abs(e.clientX-gest.ax)>st){const d=e.clientX>gest.ax?1:-1;gest.ax=e.clientX;if(aimBy(s,d)){SND.pick();fx.slides=1;if(fx.teach==='slide'){fx.teach='';D.seen.slide=1}}}});
const upG=e=>{if(!gest||e.pointerId!==gest.id)return;const q=gest;gest=null;if(q.gone){/* a tap that shook, not a swipe: go on by itself */if(q.small&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<16)goOn();return}if(mode==='fin'){finUp();return}if(q.dead||!s)return;const h=s.y.find(y=>y.st==='held');if(h){if(h.ht>HOLD&&!D.seen.hold&&cur>=5){D.seen.hold=1;fx.teach=''}release(s);events()}};
const lost=e=>{if(!gest||e.pointerId!==gest.id)return;const q=gest;gest=null;if(q.gone||q.dead){hang();return}if(mode==='fin'){finUp(true);hang();return}if(performance.now()-q.t<250){gest=q;undo()}else hang()};
cv.addEventListener('pointerup',upG);cv.addEventListener('pointercancel',lost);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(asleep||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='m'||e.key==='M'){$('snd').click();return}if(e.key==='Escape'){if(panel)shut();else if($('card').hidden&&mode==='play')halls();return}if(panel||!$('card').hidden)return;if(e.key===' '||e.key==='Enter'){if(document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.blur();e.preventDefault();if(e.repeat||gest)return;tapDown({pointerId:'key',timeStamp:e.timeStamp});if(gest)gest.id='key'}
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const d=e.key==='ArrowLeft'?-1:1;e.preventDefault();if(mode==='fin'){finSlide(d*46);return}if(s&&!held&&aimBy(s,d)){SND.pick();fx.slides=1;if(fx.teach==='slide'){fx.teach='';D.seen.slide=1}}}});
addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&gest&&gest.id==='key')upG({pointerId:'key'})});addEventListener('blur',()=>{if(gest&&gest.id==='key')lost({pointerId:'key'})});
/* ---------- the loop */
let raf=0,lastT=0,acc=0,slowN=0;
const tick=dt=>{now+=dt;if(mode==='fin'){if(!held)finTick(dt);return}if(!s||held||panel||s.waitTouch&&false)return;ramp=Math.min(1,ramp+dt*1.5);
 let v=ramp;if(fx.fall){fx.fall.t+=dt;if(fx.fall.t>.5)fx.fall=null}acc+=dt*v;while(acc>=STEP){acc-=STEP;step(s);if(s.ev.length)events()}
 const y=coming(s),W=y?windowOf(s,y):1,a=y?left(y)*y.D/W:9;pipeAt(y?clamp(1-(a-1)/6,0,1.05):0,y&&s.ph==='play'?clamp(1-(a-1)/6,.0,1)*.075:0);talk(dt,.55+(s.y[0]?eased(s.y[0].sp):0)*1.1);
 if(s.ph==='over'){pipeAt(0,0);if(fx.overT!==undefined){fx.overT-=dt;if(fx.overT<=0){fx.overT=undefined;finish()}}if(Math.random()<dt*.5)SND.snore()}};
const frame=t=>{raf=0;if(asleep)return;const dt=Math.min(.05,Math.max(.001,(t-lastT)/1000));if(t-lastT>26)slowN++;else slowN=Math.max(0,slowN-.5);if(slowN>90&&V.cap>1){V.cap=V.cap>1.5?1.5:1;slowN=0;size()}lastT=t;tick(dt);draw(dt);raf=requestAnimationFrame(frame)};
const pause=()=>{if(asleep)return;asleep=true;if(gest&&gest.snap&&performance.now()-gest.t<250&&mode==='play')undo();else{if(mode==='fin')finUp(true);hang()}gest=null;save();cancelAnimationFrame(raf);raf=0;if(AC)AC.suspend().catch(()=>{})};
const resume=()=>{if(!asleep)return;asleep=false;lastT=performance.now();if(!raf)raf=requestAnimationFrame(frame);if(AC&&!mute)AC.resume().catch(()=>{})};

/* ---------- cards and pages */
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;for(const x of k.flat())if(x!=null&&x!==false)e.append(x);return e};
const btn=(c,label,fn,...k)=>{const b=el('button',c,...k);b.type='button';if(label)b.setAttribute('aria-label',label);b.addEventListener('click',()=>{wake();fn()});return b};
const pic=(w,h,fn)=>{const o=Q;Q=DARK;const c=bake(w,h,fn,Math.min(2,window.devicePixelRatio||1));Q=o;c.style.width=w+'px';c.style.height=h+'px';return c};
/* a title in the letters of the pot, on as many lines as it needs */
const title=(t,h,room=Page.innerWidth-84)=>{room=Math.min(room,360);const n=Math.max(8,Math.floor(room/(h*.95))),ls=[''];for(const w of t.split(' ')){const l=ls[ls.length-1];if(l&&(l+' '+w).length>n)ls.push(w);else ls[ls.length-1]=l?l+' '+w:w}const W=Math.max(...ls.map(l=>l.length))*h*.95+6,e=pic(W,ls.length*h*1.75,()=>ls.forEach((l,i)=>inkText(l,W/2,h*.9+i*h*1.75,h,GLOSS,{w:h*.17})));e.setAttribute('role','heading');e.setAttribute('aria-level','2');e.setAttribute('aria-label',t);e.className='title';return e};
const facePic=(id,r,o={})=>pic(r*2,r*2,()=>face(id,r,r,r,{bg:'#e99a56',...o})),wordPic=(t,h,c=GLOSS)=>{const e=pic(t.length*h*.95+6,h*1.7,()=>inkText(t,(t.length*h*.95+6)/2,h*.85,h,c));e.setAttribute('role','img');e.setAttribute('aria-label',t);e.className='word';return e};
/* each idea is a small painted sign */
const sign=(id,r=20)=>pic(r*2,r*2,()=>{const k=r/20;g.scale(k,k);g.translate(20,20);const i=GLOSS,w=(a=3)=>L(a,i),n=IDEAS.findIndex(x=>x.id===id);
 ({post:()=>{P(0,14,0,-6);w(4);E(0,-11,4.5);Fi(i);P(-9,14,9,14);w()},cold:()=>{P(0,-15,'c',12,2,10,14,0,14,'c',-10,14,-12,2,0,-15);Fi(i)},word:()=>{P(-14,8,14,-9,4,9);g.closePath();Fi(i)},lung:()=>{for(let j=0;j<3;j++){P(-13,-7+j*7,'q',0,-14+j*7,7,-7+j*7,'q',12,-3+j*7,14,-9+j*7);w()}},grud:()=>{P(-13,-8,-3,-3);w(4);P(13,-8,3,-3);w(4);P(-9,10,'q',0,3,9,10);w()},whis:()=>{E(-5,0,6,8);w();for(let j=0;j<3;j++){E(8+j*3.500,0,1.3);Fi(i)}},conta:()=>{E(-9,0,5);Fi(i);E(9,0,5);w();P(-3,-9,'q',3,-13,8,-8);w(2)},curl:()=>{P(12,8,'c',16,-14,-12,-16,-9,0,'c',-6,10,8,6,3,-2);w(3.4)},rhy:()=>{for(let j=0;j<4;j++){P(-12+j*8,j===3?-13:-4,-12+j*8,10);w(j===3?5:2.6)}},last:()=>eye(0,1,13,1,i,'#e99a56'),air:()=>{P(-12,-12,12,-12,12,12,-12,12);g.closePath();w();P(0,-12,0,12);w(2);P(-12,0,12,0);w(2)},mirr:()=>{E(0,-4,10);w();P(0,6,0,15);w(4);P(-4,-2,3,-9);w(2)},stub:()=>{P(-13,10,-6,-8,-2,2,4,-11,13,10);g.closePath();Fi(i)},show:()=>{for(let j=0;j<8;j++){const a=j*TAU/8;P(Math.cos(a)*6,Math.sin(a)*6,Math.cos(a)*14,Math.sin(a)*14);w()}},wink:()=>{eye(-7,0,6,1,i,'#e99a56');eye(8,0,6,0,i,'#e99a56')},calm:()=>{E(0,3,12,8);Fi(i);E(12,-3,4);Fi(i);P(-8,10,-8,14);w();P(6,10,6,14);w()}}[id]||(()=>{E(0,0,8);w()}))()});
/* ten people you can be: the same face with another hat */
const selfPic=(id,r,o={})=>facePic(GUISE[id],r,o);
const card=(...k)=>{const c=$('card');c.style.bottom='';c.classList.remove('under');$('book').hidden=true;c.replaceChildren(...k.flat().filter(Boolean));c.hidden=false;c.classList.remove('in');void c.offsetWidth;c.classList.add('in')};
const vs=i=>i>=0&&DEB[i]?el('div','vs',DEB[i].f.map(id=>D.met[id]?facePic(id,19):facePic(id,19,{lid:0}))):null;
const nextBtn=(t='Next')=>{const i=nextOf(D);return btn('go','',()=>goNext(),el('span','',i<0?(D.end?'Another one':'The last sentence'):t),vs(i))};
const LOST=['You were only resting your eyes.','A very deep thought. With snoring.','You missed the part about goats.','Somebody has put a cloak over you.','You agreed with everything, in your sleep.'];
const WON=['Everybody else is asleep.','You are the only one still listening.','They will say they were thinking.','Quiet, apart from the lecture.','Nobody left to disagree.'];
/* three olives for a debate: won, no miss, the dare */
const olPic=(on,r=13)=>pic(r*2.2,r*2.6,()=>olive(r*1.05,r*1.5,r,on)),olRow=(was,got,i)=>el('div','ols',[[1,'won'],[2,'no miss'],[4,dareSay(i)]].map(([b,t],j)=>{const e=el('div','ol'+((was|got)&b?'':' no')+(got&b&&!(was&b)?' pop':''),olPic((was|got)&b),el('span','',t));e.style.setProperty('--d',.25+j*.16+'s');return e})),purse=(n=olives(D))=>{const e=el('span','purse',olPic(1,9),el('b','',String(n)));e.setAttribute('aria-label',n+' olives');return e};
const finish=()=>{const L0=fx.L0||award(D,s,cur),win=s.win;fx.L0=null;save();if(s.wall){SND.win();const best=L0.some(x=>x.k==='wall');card(title(String(s.best),26),el('p','',best?'Your best against the wall.':'Your best is '+D.wall+'. The wall has never lost.'),el('div','acts',btn('go','',goWall,'Again'),btn('alt','',goNext,'Debate')));return}
 if(cur===-5){const c=L0.find(x=>x.k==='crowd');s.win?0:0;SND[c.n>=CROWD[0]?'win':'lose']();CROWD.forEach((x,j)=>{if(c.n>=x&&c.was<x)SND.olive(j)});card(title(c.n+' asleep',Page.innerWidth<350?16:20),el('p','',c.n>c.was?(c.was?'Your best in this hall. It was '+c.was+'.':'They had to carry them out.'):'Your best in this hall is '+c.was+'.'),el('div','ols three',CROWD.map((x,j)=>{const on=c.n>=x||c.was>=x,e=el('div','ol'+(on?'':' no')+(c.n>=x&&c.was<x?' pop':''),olPic(on),el('span','',x+' asleep'));e.style.setProperty('--d',.25+j*.16+'s');return e})),s.c.olive?el('div','row',olPic(1,12),el('span','',s.c.olive+' olives from the basket.')):null,el('div','acts',btn('go','',()=>goCrowd(s.h),'Again'),btn('alt','',canDeepen()?()=>PAGES.ideas():()=>halls(),canDeepen()?el('span','purse',olPic(1,9),'Spend'):'Halls')));return}
 if(win)SND.win();else SND.lose();
 if(win&&cur>=0&&DEB[cur].w==='end'&&!D.end){finale();return}
 const line=(win?WON:LOST)[Math.floor(Math.random()*5)],rows=[];fx.oil=0;for(const x of L0){if(x.k==='tip')rows.push(el('div','row',facePic(x.id,20,{lid:1}),el('span','',el('b','',F[x.id].name+' '),F[x.id].tip)));if(x.k==='rally')rows.push(el('div','row',wordPic(String(x.n),19),el('span','','Your longest rally yet.')));if(x.k==='duel')rows.push(el('div','row',olPic(1,12),el('span','','One olive. ',F[x.id].name+' owed you one.')));if(x.k==='oil')fx.oil=x.n;if(x.k==='symol')fx.oil=(fx.oil||0)+x.n;if(x.k==='sym')rows.push(el('div','row',wordPic(String(x.n),19),el('span','',x.n===1?'Your first symposium won.':'Your best run of symposiums.')));if(x.k==='self')rows.push(el('div','row new',selfPic(x.id,24),el('span','','You can now be ',el('b','',SELVES.find(q=>q.id===x.id).name+'. '),SELVES.find(q=>q.id===x.id).gift),btn('mini','Be '+x.id,()=>{D.self=x.id;save();SND.tick();finishRe()},'Be this')));if(x.k==='piece')rows.push(el('div','row new piece',el('span','','A piece of the last sentence:'),el('b','',el('q','',PIECES[x.n]))))}
 const ow=L0.find(x=>x.k==='olives');fx.ols=ow&&win?olRow(ow.was,ow.got,cur):null;if(ow)[1,2,4].forEach((b,j)=>{if(ow.got&b&&!(ow.was&b))SND.olive(j)});fx.rows=rows.slice(-2);fx.line=line;fx.offer=L0.find(x=>x.k==='offer');finishRe()};
const canDeepen=()=>olives(D)>=DEEP&&D.ideas.some(x=>!D.deep.includes(x))&&!D.offer;
const finishRe=()=>{const win=s.win||fx.owed,o=D.offer,list=fx.rows.map(r=>{const m=r.querySelector('.mini');if(m&&D.self===m.getAttribute('aria-label').slice(3)){m.remove();r.append(el('span','ok','✓'))}return r});
 if(o&&win)card(title(fx.line,Page.innerWidth<350?12:14),fx.ols,Page.innerHeight<600&&fx.ols?null:list.slice(-1),el('p','ask','Take one with you.'),el('div','two',o.map(id=>{const x=IDEAS.find(q=>q.id===id);return btn('idea','',()=>{takeIdea(D,id);if(!D.use.includes(id)){D.use=[D.use[1],id]}save();SND.tick();fx.took=id;finishRe()},sign(id,24),el('b','',x.name),el('span','',x.say))})));
 else{const took=fx.took&&IDEAS.find(q=>q.id===fx.took);fx.took=null;const h=!win&&cur>=0&&D.help>0;card(title(fx.line,Page.innerWidth<350?12:14),took?el('div','row new',sign(took.id,20),el('span','',el('b','',took.name),' is with you now.')):null,fx.ols,list,fx.oil?el('div','row',olPic(1,12),el('span','',fx.oil+(fx.oil>1?' olives':' olive')+(cur===-2?' for staying awake.':' from the basket.'))):null,h?el('div','row',pic(44,30,()=>eye(22,15,13,1,GLOSS,'#e99a56')),el('span','',D.help>1?D.help+' more pairs of eyes for the next try.':'One more pair of eyes for the next try.')):null,el('div','acts',win?nextBtn():cur===-2?btn('go','',()=>goSym(fx.keepTw),'Another one'):cur===-4?btn('go','',goNext,'Next'):btn('go','',()=>go(cur),'Again'),win&&cur===-4?null:btn('alt','Halls, people and ideas',()=>canDeepen()?PAGES.ideas():halls(),canDeepen()?el('span','purse',olPic(1,9),'Spend'):'Halls')));if(!win)$('card').style.bottom=Math.max(58+V.sb,Math.min(Page.innerHeight-V.gy+160*V.k*1.1,Page.innerHeight-V.st-62-$('card').offsetHeight))+'px'}};
/* pages. They turn with buttons or a slide sideways, never up and down */
const TABS=[['halls','Halls'],['you','You'],['ideas','Ideas'],['people','People'],['words','Lecture']];
const slideable=(e,fn)=>{let q=null;e.addEventListener('pointerdown',v=>{q={x:v.clientX,y:v.clientY}});e.addEventListener('pointermove',v=>{if(!q)return;const dx=v.clientX-q.x,dy=v.clientY-q.y;if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){q=null;return}if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5){q=null;fn(dx<0?1:-1)}});e.addEventListener('pointercancel',()=>q=null);e.addEventListener('pointerup',()=>q=null)};
const open=(t,...k)=>{if(gest){if(gest.snap)undo();gest=null}pipeAt(0,0);panel=t;$('card').classList.add('under');$('book').hidden=true;const p=$('sheet');p.replaceChildren(el('div','tabs',TABS.map(([id,n])=>{const b=btn(id===t?'on':'','',()=>{SND.pick();PAGES[id]()},n);return b}),btn('x','Close',()=>{SND.pick();shut()},'✕')),el('div','page pg-'+t,...k));p.hidden=false;p.tabIndex=-1;p.focus({preventScroll:true})};
const shut=()=>{if(!panel)return;panel=null;$('sheet').hidden=true;$('card').classList.remove('under');$('book').hidden=!$('card').hidden;if(mode==='play'&&s&&s.ph!=='over')hang()};
let hp=null,pick1=null;const cap=t=>t[0].toUpperCase()+t.slice(1);
const debatesOf=h=>DEB.map((d,i)=>({...d,i})).filter(d=>d.h===h);
const halls=()=>{const n=nextOf(D);if(panel!=='halls'||hp===null){hp=n<0?(D.end?7:6):DEB[n].h;pick1=n}const max=8,arrow=(d,t)=>{const b=btn('arrow',d<0?'Hall before':'Next hall',()=>nav(d),t);b.disabled=hp+d<0||hp+d>max;return b},nav=d=>{const h=clamp(hp+d,0,max);if(h!==hp){hp=h;pick1=h<7&&n>=0&&DEB[n].h===h?n:null;SND.pick();halls()}};
 let name,line,mid,goB=null,dareL=null;if(hp===7){const k=Object.keys(D.tw).length;name=D.end?'Endless Symposium':'Not yet';line=D.end?'Every evening has an odd rule. '+(D.symBest?'Best run: '+D.symBest+'.':'Three olives for each new one.'):'After the last sentence.';if(D.end){const ev=D.ev,own=ev?TWIST.find(t=>t.id===ev.tw):typeof pick1==='string'&&TWIST.find(t=>t.id===pick1);mid=el('div','debs tws',TWIST.map(t=>btn('deb'+(own===t?' on':ev?' shut':''),t.name,()=>{if(ev)return;pick1=pick1===t.id?null:t.id;SND.pick();halls()},el('span','',t.name),D.tw[t.id]?el('span','ol3',olPic(1,6)):null)));dareL=el('p','dareL',el('span','',ev?'This evening is not over yet.':own?own.say:k<8?'Pick one, or take what comes.':'All eight. Nobody has ever stayed this long.'));goB=btn('go','',()=>goSym(own?own.id:''),ev?'Go on':'Go in')}else mid=el('div','big',pic(150,96,()=>{for(let i=0;i<3;i++)face(['fig','iam','bark'][i],32+i*43,48,27,{bg:'#e99a56',lid:1})}))}
 else if(hp===8){name='The Wall';line='It answers everything. It never tires. '+(D.wall?'Your best: '+D.wall+'.':'');mid=el('div','big',pic(150,130,()=>fig('wall',75,128,.85,1,{})));goB=btn('go','',goWall,'Practise')}
 else{const H=HALLS[hp],ds=debatesOf(hp),openH=n<0||DEB[n].h>=hp;name=openH?H.name:'Not yet';line=openH?H.line:'Further down the corridor.';mid=el('div','debs',ds.map(d=>{const won=D.won.includes(d.i),ok=won||d.i===n,b=btn('deb'+(d.i===pick1?' on':'')+(won?' won':''),ok?'Debate '+(d.i+1):'Not yet',()=>{if(!ok){SND.no();return}pick1=d.i;SND.pick();halls()},ok?el('span','faces',d.f.map(id=>facePic(id,18,{lid:won?1:0}))):el('span','dots','· · ·'),won?el('span','ol3',[1,2,4].map(b=>olPic((D.ol[d.i]||0)&b,6))):null);if(!ok)b.classList.add('shut');return b}));if(openH&&crowdOpen(D,hp)){const c=D.crowd[hp]||0,b=btn('deb'+(pick1==='c'?' on':''),'Standing room only',()=>{pick1='c';SND.pick();halls()},el('span','crowdn','Standing room only'),el('span','ol3',CROWD.map(x=>olPic(c>=x,6))));mid.append(b);if(pick1==='c'){dareL=el('p','dareL',el('span','','One drops off, the next sits down. '+(c?'Your best: '+c+'.':'How many can you put to sleep?')));goB=btn('go','',()=>goCrowd(hp),c?'Again':'Go in')}}
 const q=ds.find(d=>d.i===pick1);if(q&&q.i>0)dareL=el('p','dareL',olPic((D.ol[q.i]||0)&4,8),el('span','',cap(dareSay(q.i))));if(q)goB=btn('go','',()=>go(q.i),D.won.includes(q.i)?'Again':'Go in')}
 open('halls',el('div','hh',arrow(-1,'‹'),title(name,Page.innerWidth<400?13:16,Page.innerWidth-190),arrow(1,'›')),el('p','sub',line),mid,dareL,goB||el('div','gap'))};
let selK=null;const youPage=()=>{if(panel!=='you'||!selK)selK=D.self;const x=SELVES.find(q=>q.id===selK),has1=D.selves.includes(selK);open('you',el('div','cells five',SELVES.map(q=>{const h=D.selves.includes(q.id),b=btn('cell'+(q.id===selK?' see':'')+(D.self===q.id?' on':'')+(h?'':' shut'),h?q.name:'Not yet',()=>{selK=q.id;SND.pick();if(h){D.self=q.id;save()}youPage()},h?selfPic(q.id,24):'·');return b})),el('div','desc',el('b','',has1?x.name:'Somebody else'),el('span','',has1?x.gift:'You will meet, further on.'),has1&&D.gifts.includes(selK)?el('i','',x.more):null),el('p','sub',D.self===selK?'This is you, from the next debate on.':''),el('div','acts wide',has1&&!D.gifts.includes(selK)?pay(selK,GIFT,'Get better at it',youPage):null),el('div','clays',CLAYS.map(c=>{const own=D.clays.includes(c.id),b=btn('clay'+(D.clay===c.id?' on':'')+(!own&&olives(D)<PAINT?' shut':''),c.name+' pot'+(own?'':', '+PAINT+' olives'),()=>{if(own){D.clay=c.id;SND.pick()}else if(buy(D,c.id))SND.full();else SND.no();save();youPage()},own?'':el('span','purse tiny',olPic(1,6),String(PAINT)));b.style.background=c.bg||'#de7f3a';return b})))};
const pay=(id,cost,t,then)=>{const b=btn('go buy'+(olives(D)<cost?' poor':''),t+', '+cost+' olives',()=>{if(buy(D,id)){SND.full();save()}else SND.no();then()},el('span','',t),el('span','purse',olPic(1,8),cost+(olives(D)<cost?' (you have '+olives(D)+')':'')));return b};
let selI=null;const ideasPage=()=>{if(panel!=='ideas')selI=D.use[0]||null;const x=IDEAS.find(q=>q.id===selI),h=x&&D.ideas.includes(x.id),dp=h&&D.deep.includes(x.id),n=olives(D);
 open('ideas',el('div','hh',el('p','sub',D.ideas.length?(D.pocket?'Three':'Two')+' at a time, from the next debate on.':'You have no ideas yet. It will come.'),purse()),el('div','cells eight',IDEAS.map(q=>{const own=D.ideas.includes(q.id),b=btn('cell'+(D.use.includes(q.id)?' on':'')+(q.id===selI?' see':'')+(own?'':' shut')+(D.deep.includes(q.id)?' deep':''),own?q.name:'Not yet',()=>{const was=selI;selI=q.id;SND.pick();if(own&&(was===q.id||!D.use.includes(q.id))){if(D.use.includes(q.id))D.use=D.use.filter(z=>z!==q.id);else D.use=[...D.use,q.id].slice(-room(D));save()}ideasPage()},own?sign(q.id,18):'·');return b})),el('div','desc',h?[el('b','',x.name+(dp?', thought through':'')),el('span','',x.say),dp?el('span','',el('i','',x.more)):null]:el('span','',x?'Not yet.':'Olives buy better ideas. Every debate has three.')),el('div','acts wide',h&&!dp?pay(x.id,DEEP,'Think it through',ideasPage):null,!D.pocket&&D.ideas.length>2?pay('pocket',POCKET,'A third pocket',ideasPage):null))};
let selP=null;const peoplePage=()=>{if(panel!=='people')selP=FOLK.find(f=>D.met[f.id])?FOLK.filter(f=>D.met[f.id]).pop().id:null;const f=F[selP],m=f&&D.met[selP],wk=WALK.find(w=>w.id===selP&&D.pas[w.id]);open('people',el('div','cells six',FOLK.map(q=>{const k=D.met[q.id];return btn('cell'+(q.id===selP?' see':'')+(k?'':' shut'),k?q.name:'Not yet',()=>{selP=q.id;SND.pick();peoplePage()},k?facePic(q.id,20,{lid:D.sleep[q.id]?1:0}):'·')}),WALK.map(q=>{const k=D.pas[q.id];return btn('cell'+(q.id===selP?' see':'')+(k?'':' shut'),k?q.name:'Not yet',()=>{selP=q.id;SND.pick();peoplePage()},k?pic(40,40,()=>walker(q.id,q.id==='goat'?18:20,q.id==='goat'||q.id==='tort'?32:38,q.id==='goat'?.36:q.id==='tort'?.42:q.id==='water'?.2:.25,1,.1,0)):'·')})),el('div','desc',wk?[el('b','',wk.name),el('span','',wk.say)]:m?[el('b','',f.name+', '+f.what),el('span','',D.sleep[selP]?f.tip:'You have not seen this one asleep yet.')]:el('span','','Not met yet.')),m?btn('go','',()=>goDuel(selP),D.duel[selP]?'Just the two of you':el('span','','Just the two of you'),D.duel[selP]?null:olPic(1,9)):el('div','gap'))};
const wordsPage=()=>{const n=pieces(D);open('words',title('The last sentence',Page.innerWidth<400?13:16),el('div','lines',PIECES.map((p,i)=>el('p',i<n?'':'blank',i<n?p:'. . . . . .'))),el('p','sub',D.end?'You listened. Nobody else can say that.':n?'It has been going on for nine days. It must end somewhere.':'Nobody has ever heard it.'),el('p','stat','Longest rally '+D.rally+' · Last-moment answers '+D.hairs+' · Won '+D.wins))};
const PAGES={halls,you:youPage,ideas:ideasPage,people:peoplePage,words:wordsPage};
slideable($('sheet'),d=>{if(panel==='halls'){const b=$('sheet').querySelectorAll('.arrow')[d<0?0:1];if(b&&!b.disabled)b.click()}else if(panel){const i=TABS.findIndex(t=>t[0]===panel)+d;if(TABS[i]){SND.pick();PAGES[TABS[i][0]]()}}});
/* ---------- the end: somebody finally listens */
const finale=()=>{$('card').hidden=true;shut();mode='fin';gest=null;held=false;begin0();fin={st:0,t:0,u:0,n:0,on:false,x:0,w:0,cl:0};SND.shut()};
const begin0=()=>{s=debate({h:6,f:['cop','ped','vap']},{},1);s.ph='over';for(const p of s.p.slice(1))p.eyes=0;fx.f=s.p.map(PB);fx.f.forEach((f,i)=>{if(i)f.sleep=1});fx.spin=0;fx.par=[];fx.puff=[];bg=null};
const finDown=(e,x)=>{if(!$('card').hidden)return;if(held){held=false;gest={id:e.pointerId,x,y:e.clientY||0,ax:x,t:performance.now()};if(fin.st===1)fin.on=true;return}gest={id:e.pointerId,x,y:e.clientY||0,ax:x,t:performance.now()};if(fin.st===1){fin.on=true}};
const finUp=()=>{if(fin)fin.on=false};
const finSlide=d=>{if(fin&&fin.st===2){fin.w=clamp(fin.w+Math.abs(d)/Math.min(300,V.w*.7),0,1);fin.idle=0}};
const finMove=x=>{if(x===undefined||!gest)return;finSlide(x-gest.ax);gest.ax=x};
const finTick=dt=>{const f=fin;f.t+=dt;f.idle=(f.idle||0)+dt;if(f.st===0){f.u=Math.min(1,f.u+dt/3);if(f.u>=1){f.st=1;f.t=0;if(gest&&!gest.gone)f.on=true}}
 else if(f.st===1){if(f.on){const n0=Math.floor(f.n);f.n=Math.min(7,f.n+dt/1.25);if(Math.floor(f.n)!==n0||f.n<.03){SND.word()}if(Math.random()<dt*7)talk(.4,1);if(f.n>=7){f.st=2;f.t=0;f.on=false;SND.win()}}}
 else if(f.st===2){if(f.w>=1){f.st=3;f.t=0;SND.shut();SND.owl()}}
 else if(f.st===3){f.cl=Math.min(1,f.cl+dt/3.2);if(f.t>2.4&&!f.up){f.up=1;SND.win()}if(f.t>7&&!f.done){f.done=1;D.end=1;save();card(title('Did I miss anything?',14),el('p','','Nine days, and he had been asleep the whole time. So it was his yawn.'),el('div','acts',btn('go','',()=>goSym(),'Stay for another'),btn('alt','',halls,'Halls')))}}};
const finDraw=dt=>{const f=fin,cx=V.cx,top=Math.max(V.t0,V.st+6),k=V.k,ink=Q.ink;moods(0);
 /* the window behind him */const ww=Math.min(V.rr-V.l-50,V.H*.62),wh=V.H*(V.w<700?.32:.4),wy=top+V.H*.09,op=smooth(f.w);if(f.st>=2){const a=f.st===2?smooth(f.t):1;g.globalAlpha=a;g.save();g.beginPath();g.rect(cx-ww/2,wy,ww,wh);g.clip();g.fillStyle='#f0a35c';g.fillRect(cx-ww/2,wy,ww,wh);E(cx-ww*.3,wy+wh*.3,wh*.12);Fi('#c9552a');g.fillStyle='#a8431f';g.fillRect(cx-ww/2,wy+wh*.72,ww,wh);waves(cx-ww/2,cx+ww/2+20,wy+wh*.74,12,'#a8431f');if(f.cl>0){const t=smooth(f.cl),x=lerp(cx,cx+ww*.22,t),y=lerp(wy+wh*.9,wy+wh*.3,t),z=lerp(.5,1.5,t)*k;for(const[a1,b1,r]of[[-26,4,15],[-8,-6,20],[14,-3,17],[30,5,12]]){E(x+a1*z,y+b1*z,r*z);Fi(WHITE)}}
   if(f.st===3&&f.t>2.6){const u=smooth((f.t-2.6)/.8),z=wh/88;AT(cx-ww*.16,wy+wh*1.02-u*wh*.36,z,-.05-.1*Math.sin(clamp((f.t-3.4)*2,0,1)*Math.PI),()=>head({hair:'mess',beard:'long'},{lid:f.t>3.5?0:1,wide:f.t>3.7?1:0,mouth:f.t>3.7&&f.t<5?.25+.25*Math.sin(now*14):0,look:.6}))}
   for(const d of[-1,1]){const w=ww/2*(1-op*.86),x=d<0?cx-ww/2:cx+ww/2-w;g.fillStyle='#6b2a14';g.fillRect(x,wy,w,wh);for(let i=1;i<8;i++){P(x+4,wy+wh*i/8,x+w-4,wy+wh*i/8);L(3,'#3a150a')}P(x+2,wy,x+w-2,wy,x+w-2,wy+wh,x+2,wy+wh);g.closePath();L(4,'#3a150a')}g.restore();P(cx-ww/2,wy,cx+ww/2,wy,cx+ww/2,wy+wh,cx-ww/2,wy+wh);g.closePath();L(6,ink);P(cx-ww/2-12,wy+wh+4,cx+ww/2+12,wy+wh+4);L(8,ink);g.globalAlpha=1}
 /* the sleepers, who wake one by one */const up=f.st===3?f.t-2.4:-1;for(let i=1;i<4;i++){const q=seatPos(i),F1=fx.f[i];if(i===2)continue;F1.sleep=clamp(1-(up-i*.3)*2,0,1);F1.lid=F1.sleep>.5?1:0;F1.wide=up>0?1:0;F1.nod=0;F1.dir=q.x<cx?1:-1;baseLine(q.x,q.y,V.kf);fig(s.p[i].id,q.x,q.y,V.kf,F1.dir,{...F1,t:now+i,tire:0});if(F1.sleep>.8)zzz(q.x+20,q.y-110*V.kf,V.kf,i)}
 const m=mouthAt(0);let y=[cx+Math.sin(now)*20,lerp(top+V.H*.28,m[1]-90*k,smooth(f.u))];if(f.st===1&&(f.on||f.n>0)){const a=now*(f.on?5:1.2),r=48*k;y=[m[0]+Math.cos(a)*r*1.4,m[1]-14*k+Math.sin(a)*r]}if(f.st===2)y=[m[0]+Math.cos(now*3)*60*k,m[1]-14*k+Math.sin(now*3)*42*k];
 const F0=fx.f[0];F0.lid=0;F0.wide=1;F0.mouth=0;F0.nod=f.st===1?-.2:-.12;F0.dir=1;F0.sleep=0;fig('me',V.cx,V.gy,V.k*1.1,1,{...F0,t:now,tire:0});
 if(f.st<3||f.cl<.12){if(f.st===3)y=[lerp(m[0],cx,f.cl*8),lerp(m[1],wy+wh*.9,f.cl*8)];AT(y[0],y[1],1,Math.sin(now*2)*.3,()=>yawnShape(k*1.5,'soft',now))}
 /* what he says */const n=f.st===0?0:f.st===1?Math.floor(f.n+(f.n>0?1:0)):f.st===2?7:0;if(n>0){const sm=V.w<700,h=clamp((V.rr-V.l-20)/(sm?21:44)/.94,9,20),ls=sm?PIECES:[PIECES.slice(0,2).join(' '),PIECES.slice(2,5).join(' '),PIECES.slice(5).join(' ')],y0=f.st===2?wy+wh+h*2.2:top+V.H*(sm?.05:.1);let c=n;const a=f.st===2?1:1;g.globalAlpha=a;if(f.st===2){g.fillStyle=Q.bg;g.fillRect(cx-h*10.6,y0+4-h,h*21.2,h*4.1);P(cx-h*10.6,y0+4-h,cx+h*10.6,y0+4-h,cx+h*10.6,y0+4+h*3.1,cx-h*10.6,y0+4+h*3.1);g.closePath();L(2,Q.ink);inkText('Would somebody please',cx,y0+4,h,Q.ink,{edge:2,edgeCol:Q.bg});inkText('open the window?',cx,y0+h*2+4,h,WHITE,{edge:2,edgeCol:Q.bg})}else if(sm)for(let i=0;i<Math.min(n,7);i++)inkText(PIECES[i],cx,y0+i*h*2,h,i===6?WHITE:Q.ink,{edge:2,edgeCol:Q.bg});else{const g1=[2,5,7];let i0=0;ls.forEach((t,i)=>{const a1=PIECES.slice(i0,Math.min(n,g1[i])).join(' ');i0=g1[i];if(a1)inkText(a1,cx,y0+i*h*2.2,h,Q.ink,{edge:2,edgeCol:Q.bg})})}g.globalAlpha=1}
 if(f.st===3&&f.t>3.7){const h=clamp((V.rr-V.l)/24,9,18),y0=wy+wh+h*2.6;g.fillStyle=Q.bg;g.fillRect(cx-h*10.2,y0-h*1.1,h*20.4,h*2.2);P(cx-h*10.2,y0-h*1.1,cx+h*10.2,y0-h*1.1,cx+h*10.2,y0+h*1.1,cx-h*10.2,y0+h*1.1);g.closePath();L(2,Q.ink);inkText('Did I miss anything?',cx,y0,h,Q.ink)}
 for(const p of fx.puff)p.t+=dt;fx.puff=fx.puff.filter(p=>p.t<.38);
 if(f.st===1&&!f.on||held)hand(V.cx+62*k,V.gy-70*k,(now*.7)%1);if(f.st===2&&f.idle>1&&f.t>1){const t=(now*.7)%1;hand(cx-60+t*120,wy+wh*.6,.2)}};
/* ---------- buttons, sound, sleep */
$('snd').addEventListener('click',()=>{wake();mute=!mute;if(AC)out.gain.value=mute?0:.8;drawMute();save()});
const drawMute=()=>{$('snd').classList.toggle('off',mute);$('snd').setAttribute('aria-label',mute?'Sound off':'Sound on')};drawMute();
$('book').addEventListener('click',()=>{wake();if(mode==='fin'&&!(fin&&fin.done))return;SND.pick();if(panel)shut();else halls()});
const told=()=>D.end?'has heard the last sentence, and has won '+D.sym+' symposiums':'has won '+D.won.length+' of 32 debates and found '+pieces(D)+' of 7 pieces of the last sentence';
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());addEventListener('pagehide',()=>save());addEventListener('resize',()=>size());
size();if(D.on==='c'&&D.midc)goCrowd(D.midc.hall);else if(D.on==='s'&&D.ev)goEv();else if(D.mid)go(D.mid.i);else goNext();if(D.n>0)held=true;/* an idea that was won and never chosen */if(D.offer&&mode==='play'){fx.owed=true;fx.rows=[];fx.ols=null;fx.oil=0;fx.line='You had one to choose.';finishRe()}
lastT=performance.now();raf=requestAnimationFrame(frame);


/* own.js */
// Whoever Yawns First: what the feed needs to know (see shared/page.js).
let kept=null,evening=0,move=null;
// who sits where while it plays itself. The first is the porch, where somebody new begins
const EVENINGS=[[0,['may','doz','even']],[1,['bark','fig','glib']],[3,['loud','dit','like']],[6,['cop','halv','why']],[2,['hypo','doz','fig']],[5,['vap','pul','may']]];
const sitDown=()=>{const [h,f]=EVENINGS[evening++%EVENINGS.length];begin(-2,{h,f,e:[1,2,1]},{ideas:['word','rhy'],walk:['olive','flute','laurel','goat'],lv:9});s.bt=.35;s.leaf=18;s.pt=2.5;fx.dare=0;fx.overT=undefined;fx.last=0;move=null};
Page.own({save,button:'#snd',muted:()=>mute,mute:()=>$('snd').click(),still:()=>true,rest:()=>panel?48:0,back:()=>{if(s)hang()},tell:told,
 // it picks somebody, answers at the last moment, now and then holds and bends it, and lets a Great Yawn go as soon as the wreath is full
 show:{
  start(){kept=D;s=null;D=fresh();D.seen={slide:1,hold:1,great:1,pass:1};held=false;evening=0;sitDown()},
  step(){if(mode!=='play'||!s||panel||!$('card').hidden||s.ph==='over'&&!(fx.overT>.25)){sitDown();return}held=false;if(s.ph!=='play')return;
   const h=s.y.find(y=>y.st==='held');if(h){if(!move||h.ht>=move.hold){release(s);events();move=null}return}
   const y=coming(s);if(!y)return;const W=windowOf(s,y),r=y.D-y.u;
   if(!move){const a=others(s,0),full=s.leaf>=LEAVES-3,to=!full&&awake(s,PASS)&&Math.abs(s.px)<.9?PASS:a[Math.floor(Math.random()*a.length)],q=Math.random();move={hold:full?.5:q<.3?.34:0,at:q>.8?.8:.4};if(to!==undefined&&to!==s.aim)aimAt(s,to)}
   if(r<=Math.max(W*move.at,.03)){press(s);events()}},
  // back to where it was, as when the game opens. Somebody new gets the very first debate, in the same hall
  end(){D=kept;kept=null;s=null;held=false;gest=null;acc=0;fx.owl=fx.fall=null;fx.overT=undefined;fx.last=0;fx.dare=0;shake=0;
   if(D.on==='c'&&D.midc)goCrowd(D.midc.hall);else if(D.on==='s'&&D.ev)goEv();else if(D.mid)go(D.mid.i);else goNext();if(D.n>0)held=true;
   if(D.offer&&mode==='play'){fx.owed=true;fx.rows=[];fx.ols=null;fx.oil=0;fx.line='You had one to choose.';finishRe()}}
 }});

})();
